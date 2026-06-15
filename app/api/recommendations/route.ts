import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const batchId = request.nextUrl.searchParams.get('batchId');

    if (!batchId) {
      return NextResponse.json(
        { error: 'batchId is required' },
        { status: 400 }
      );
    }

    // 배치의 모든 추천 조회
    const { data: recommendations, error } = await supabase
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

    if (error) {
      console.error('Query error:', error);
      return NextResponse.json(
        { error: '데이터 조회 실패' },
        { status: 500 }
      );
    }

    // 직무별로 그룹화
    const groupedByJob = new Map();
    recommendations?.forEach((rec: any) => {
      const jobName = rec.jobs.name;
      if (!groupedByJob.has(jobName)) {
        groupedByJob.set(jobName, []);
      }
      groupedByJob.get(jobName).push(rec);
    });

    return NextResponse.json(
      {
        batchId,
        totalRecommendations: recommendations?.length || 0,
        jobCount: groupedByJob.size,
        jobs: Array.from(groupedByJob.entries()).map(([jobName, recs]) => ({
          jobName,
          recommendations: recs,
        })),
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
