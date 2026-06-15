import { NextRequest, NextResponse } from 'next/server';
import { parseJobsFile, parseCoursesFile, validateParsedData } from '@/lib/fileParser';
import { supabase } from '@/lib/supabase';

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

    // 추천 엔진은 별도 API에서 처리하도록 변경
    // 여기서는 배치 정보만 반환
    return NextResponse.json(
      {
        success: true,
        batchId,
        jobsCount: savedJobs?.length || 0,
        coursesCount: savedCourses?.length || 0,
        message: '데이터 저장 완료. 추천 엔진 처리 중...',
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
