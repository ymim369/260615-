import { NextRequest, NextResponse } from 'next/server';
import { generateEmailTemplate, generateDashboardHTML } from '@/lib/htmlGenerator';
import { supabase } from '@/lib/supabase';
import JSZip from 'jszip';

export async function GET(request: NextRequest) {
  try {
    const batchId = request.nextUrl.searchParams.get('batchId');
    const type = request.nextUrl.searchParams.get('type') || 'all'; // all, dashboard, email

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
        course: {
          name: rec.courses.name,
          instructor: rec.courses.instructor,
          category: rec.courses.category,
          difficulty: rec.courses.difficulty,
          description: rec.courses.description,
          target_audience: rec.courses.target_audience,
          url: rec.courses.url,
        },
        recommendation_reason: rec.recommendation_reason,
        match_score: rec.match_score,
      });
    });

    const jobsArray = Array.from(groupedByJob.entries()).map(([jobName, recs]) => ({
      jobName,
      recommendations: recs,
    }));

    // 요청 타입에 따른 처리
    if (type === 'dashboard') {
      // 대시보드 HTML
      const html = generateDashboardHTML(jobsArray, batchId);
      return new NextResponse(html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Disposition': 'inline; filename="dashboard.html"',
        },
      });
    } else if (type === 'email') {
      // 이메일 템플릿 (첫 번째 직무)
      const firstJob = jobsArray[0];
      if (!firstJob) {
        return NextResponse.json(
          { error: '직무 데이터가 없습니다' },
          { status: 404 }
        );
      }

      const html = generateEmailTemplate(firstJob.jobName, firstJob.recommendations);
      return new NextResponse(html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Disposition': `attachment; filename="${encodeURI(firstJob.jobName)}_학습경로.html"`,
        },
      });
    } else {
      // 모든 이메일 템플릿을 ZIP으로 묶기
      const zip = new JSZip();

      jobsArray.forEach(job => {
        const html = generateEmailTemplate(job.jobName, job.recommendations);
        const fileName = `${job.jobName}_학습경로.html`;
        zip.file(fileName, html);
      });

      // 대시보드도 포함
      const dashboardHtml = generateDashboardHTML(jobsArray, batchId);
      zip.file('대시보드.html', dashboardHtml);

      const zipBuffer = await zip.generateAsync({ type: 'arraybuffer' });

      return new NextResponse(zipBuffer as any, {
        status: 200,
        headers: {
          'Content-Type': 'application/zip',
          'Content-Disposition': 'attachment; filename="HTML_추천_결과.zip"',
        },
      });
    }
  } catch (error) {
    console.error('HTML generation error:', error);
    return NextResponse.json(
      { error: 'HTML 생성 실패' },
      { status: 500 }
    );
  }
}
