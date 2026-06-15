import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

const XLSX = require('xlsx');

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
        '순위': rec.rank,
        '과정명': rec.courses.name,
        '강사': rec.courses.instructor,
        '카테고리': rec.courses.category,
        '난이도': rec.courses.difficulty,
        '개요': rec.courses.description,
        '수강 권장': rec.courses.target_audience,
        '추천 이유': rec.recommendation_reason,
        '일치도': rec.match_score,
        'URL': rec.courses.url || '',
      });
    });

    // Excel 파일 생성 (XLSX 사용)
    const workbook = XLSX.utils.book_new();

    // 요약 시트
    const summaryData = Array.from(groupedByJob.entries()).map(([jobName, recs]) => ({
      '직무명': jobName,
      '추천 과정 수': recs.length,
    }));
    const summarySheet = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, '요약');

    // 각 직무별 시트
    Array.from(groupedByJob.entries()).forEach(([jobName, recs]) => {
      const safeSheetName = jobName.substring(0, 31);
      const sheet = XLSX.utils.json_to_sheet(recs);
      XLSX.utils.book_append_sheet(workbook, sheet, safeSheetName);
    });

    // Buffer로 변환
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });

    const now = new Date();
    const dateStr = now
      .toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      })
      .replace(/\./g, '');

    const fileName = `추천과정_${dateStr}.xlsx`;

    return new NextResponse(excelBuffer, {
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
