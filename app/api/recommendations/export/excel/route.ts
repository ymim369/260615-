import { NextRequest, NextResponse } from 'next/server';
import { generateExcelFile, generateFileName } from '@/lib/excelGenerator';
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
    const { data: recommendations } = await supabase
      .from('recommendations')
      .select(
        `
        *,
        jobs(id, name),
        courses(id, name, instructor, category, difficulty, description, target_audience, url)
      `
      )
      .eq('batch_id', batchId)
      .order('job_id')
      .order('rank');

    if (!recommendations || recommendations.length === 0) {
      return NextResponse.json(
        { error: '데이터를 찾을 수 없습니다' },
        { status: 404 }
      );
    }

    // 직무별로 그룹화
    const groupedByJob = new Map();
    recommendations.forEach((rec: any) => {
      const jobName = rec.jobs.name;
      if (!groupedByJob.has(jobName)) {
        groupedByJob.set(jobName, []);
      }
      groupedByJob.get(jobName).push({
        rank: rec.rank,
        courseName: rec.courses.name,
        instructor: rec.courses.instructor,
        category: rec.courses.category,
        difficulty: rec.courses.difficulty,
        description: rec.courses.description,
        targetAudience: rec.courses.target_audience,
        reason: rec.recommendation_reason,
        score: rec.match_score,
        url: rec.courses.url,
      });
    });

    // Excel 생성
    const excelData = Array.from(groupedByJob.entries()).map(([jobName, recs]) => ({
      jobName,
      recommendations: recs,
    }));

    const buffer = await generateExcelFile(excelData);
    const fileName = generateFileName();

    return new NextResponse(buffer as any, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${encodeURI(fileName)}"`,
      },
    });
  } catch (error) {
    console.error('Excel generation error:', error);
    return NextResponse.json(
      { error: '엑셀 파일 생성 실패' },
      { status: 500 }
    );
  }
}
