import { Job, Course } from './types';
import { supabase } from './supabase';
import { generateRecommendations, formatRecommendationsForDB } from './recommendationEngine';

interface RecommendationBatch {
  batchId: string;
  totalJobs: number;
  totalCourses: number;
  recommendations: Map<string, any[]>;
}

export async function processRecommendations(
  batchId: string,
  jobsData: Job[],
  coursesData: Course[]
): Promise<RecommendationBatch> {
  try {
    // Supabase에서 저장된 데이터 조회
    const { data: savedJobs } = await supabase
      .from('jobs')
      .select('*')
      .in('name', jobsData.map(j => j.name));

    const { data: savedCourses } = await supabase
      .from('courses')
      .select('*')
      .in('course_id', coursesData.map(c => c.courseId));

    if (!savedJobs || !savedCourses) {
      throw new Error('데이터 조회 실패');
    }

    const recommendations = new Map<string, any[]>();
    const allRecommendations: any[] = [];

    // 각 직무별로 추천 생성
    for (const job of savedJobs) {
      // 키워드 기반 추천 생성
      const topCourses = generateRecommendations(
        {
          name: job.name,
          duties: job.duties,
          keywords: job.keywords ? JSON.parse(job.keywords) : undefined,
        },
        savedCourses.map(c => ({
          ...c,
          courseId: c.course_id,
          targetAudience: c.target_audience,
          description: c.description || '',
        })),
        10
      );

      // Supabase 형식으로 변환
      const jobRecommendations = topCourses.map((course, index) => ({
        batch_id: batchId,
        job_id: job.id,
        course_id: course.id,
        rank: index + 1,
        match_score: Math.round(course.score),
        recommendation_reason: course.reason,
        html_output: null,
      }));

      recommendations.set(job.name, topCourses);
      allRecommendations.push(...jobRecommendations);
    }

    // Supabase에 추천 저장
    if (allRecommendations.length > 0) {
      const { error } = await supabase
        .from('recommendations')
        .insert(allRecommendations);

      if (error) {
        console.error('Recommendations insert error:', error);
        // 에러가 있어도 계속 진행
      }
    }

    return {
      batchId,
      totalJobs: savedJobs.length,
      totalCourses: savedCourses.length,
      recommendations,
    };
  } catch (error) {
    console.error('Recommendation processing error:', error);
    throw error;
  }
}

// 배치 정보 조회
export async function getRecommendationBatch(batchId: string) {
  try {
    const { data: recommendations } = await supabase
      .from('recommendations')
      .select(
        `
        *,
        jobs(id, name, duties),
        courses(id, course_id, name, instructor, category, difficulty, description, keywords, target_audience, url)
      `
      )
      .eq('batch_id', batchId)
      .order('job_id')
      .order('rank');

    return recommendations;
  } catch (error) {
    console.error('Batch retrieval error:', error);
    return [];
  }
}

// 직무별 추천 조회
export async function getJobRecommendations(batchId: string, jobId: string) {
  try {
    const { data } = await supabase
      .from('recommendations')
      .select(
        `
        *,
        courses(id, course_id, name, instructor, category, difficulty, description, keywords, target_audience, url)
      `
      )
      .eq('batch_id', batchId)
      .eq('job_id', jobId)
      .order('rank');

    return data || [];
  } catch (error) {
    console.error('Job recommendations retrieval error:', error);
    return [];
  }
}
