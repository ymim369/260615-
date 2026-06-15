import { NextRequest, NextResponse } from 'next/server';
import { parseJobsFile, parseCoursesFile, validateParsedData } from '@/lib/fileParser';
import { supabase } from '@/lib/supabase';
import { generateRecommendationReason } from '@/lib/geminiGenerator';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const jobsFile = formData.get('jobs') as File;
    const coursesFile = formData.get('courses') as File;

    if (!jobsFile || !coursesFile) {
      return NextResponse.json(
        { error: '두 파일 모두 필요합니다' },
        { status: 400 }
      );
    }

    // 파일 파싱
    const jobsData = await parseJobsFile(jobsFile);
    const coursesData = await parseCoursesFile(coursesFile);

    // 데이터 검증
    const validation = validateParsedData(jobsData, coursesData);

    if (!validation.isValid) {
      return NextResponse.json(
        {
          error: '데이터 검증 실패',
          details: validation.allErrors,
        },
        { status: 400 }
      );
    }

    // Supabase에 데이터 저장
    const batchId = 'batch_' + Date.now();

    // 직무 저장
    const { data: savedJobs, error: jobsError } = await supabase
      .from('jobs')
      .insert(jobsData.jobs)
      .select();

    if (jobsError) {
      console.error('Jobs insert error:', jobsError);
      return NextResponse.json(
        { error: '직무 데이터 저장 실패' },
        { status: 500 }
      );
    }

    // 과정 저장 (필드명 변환: camelCase → snake_case)
    const coursesForDB = coursesData.courses.map(course => ({
      course_id: course.courseId,
      name: course.name,
      instructor: course.instructor,
      category: course.category,
      difficulty: course.difficulty,
      description: course.description,
      keywords: course.keywords,
      target_audience: course.targetAudience,
      url: course.url,
    }));

    const { data: savedCourses, error: coursesError } = await supabase
      .from('courses')
      .insert(coursesForDB)
      .select();

    if (coursesError) {
      console.error('Courses insert error:', coursesError);
      return NextResponse.json(
        { error: '과정 데이터 저장 실패' },
        { status: 500 }
      );
    }

    // 추천 생성 (간단한 매칭)
    if (savedJobs && savedCourses) {
      const recommendations: any[] = [];

      for (const job of savedJobs) {
        const jobKeywords = (job.keywords || job.duties || '').split(/[\s,]+/).filter((k: string) => k.length > 1);

        // 각 과정에 점수 계산
        const coursesWithScores = (savedCourses as any[]).map((course) => {
          const courseKeywords = (course.keywords || '').split(/[\s,]+/).filter((k: string) => k.length > 1);
          const courseText = `${course.name} ${course.description} ${course.keywords}`.toLowerCase();

          let matches = 0;
          jobKeywords.forEach((keyword: string) => {
            if (courseText.includes(keyword.toLowerCase())) matches++;
          });

          const score = jobKeywords.length > 0 ? (matches / jobKeywords.length) * 100 : 0;
          const difficultyBonus = course.difficulty === 'Beginner' ? 20 : course.difficulty === 'Intermediate' ? 10 : 0;

          return {
            ...course,
            score: Math.min(100, score + difficultyBonus),
          };
        });

        // 상위 10개 선택
        const topRecommendations = coursesWithScores
          .sort((a: any, b: any) => b.score - a.score)
          .slice(0, 10);

        // 추천 저장 (Gemini로 이유 생성)
        for (let index = 0; index < topRecommendations.length; index++) {
          const course = topRecommendations[index];

          // 매칭된 키워드 추출
          const matchedKeywords = jobKeywords.filter((keyword: string) => {
            const courseText = `${course.name} ${course.description} ${course.keywords}`.toLowerCase();
            return courseText.includes(keyword.toLowerCase());
          });

          // Gemini로 추천 이유 생성 (병렬 처리 사용 가능)
          const aiReason = await generateRecommendationReason(
            course.name,
            job.name,
            matchedKeywords.slice(0, 3)
          );

          recommendations.push({
            batch_id: batchId,
            job_id: job.id,
            course_id: course.id,
            rank: index + 1,
            match_score: Math.round(course.score),
            recommendation_reason: `${aiReason} (일치도: ${Math.round(course.score)}%)`,
            html_output: null,
          });
        }
      }

      // 추천 저장
      if (recommendations.length > 0) {
        const { error: recError } = await supabase
          .from('recommendations')
          .insert(recommendations);

        if (recError) {
          console.error('Recommendations insert error:', recError);
        }
      }
    }

    return NextResponse.json(
      {
        success: true,
        batchId,
        jobsCount: savedJobs?.length || 0,
        coursesCount: savedCourses?.length || 0,
        message: '데이터 저장 및 추천 생성 완료!',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}
