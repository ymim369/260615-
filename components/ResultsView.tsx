'use client';

import { useState } from 'react';
import Button from './Button';

interface ResultsViewProps {
  data: any;
  onNewRequest: () => void;
}

export default function ResultsView({ data, onNewRequest }: ResultsViewProps) {
  const [loading, setLoading] = useState<{ [key: string]: boolean }>({});
  const [selectedJobIndex, setSelectedJobIndex] = useState(0);

  const handleDownload = async (type: 'excel' | 'html' | 'all-html') => {
    setLoading(prev => ({ ...prev, [type]: true }));
    try {
      const batchId = data?.batchId;
      if (!batchId) {
        alert('배치 ID가 없습니다');
        return;
      }

      if (type === 'html' || type === 'all-html') {
        // HTML은 클라이언트에서 생성해서 다운로드
        const selectedJob = data?.jobs?.[selectedJobIndex];
        if (!selectedJob) {
          alert('데이터가 없습니다');
          return;
        }

        // 간단한 HTML 생성
        const htmlContent = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${selectedJob.jobName} - 학습 경로</title>
  <style>
    body { font-family: 'Noto Sans KR', sans-serif; margin: 20px; background: #f5f5f5; }
    .container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    h1 { color: #003478; border-bottom: 3px solid #FF6B35; padding-bottom: 10px; }
    .course { background: #f9f9f9; border-left: 4px solid #003478; padding: 15px; margin: 15px 0; border-radius: 4px; }
    .course h3 { margin: 0 0 8px 0; color: #003478; }
    .course-info { font-size: 13px; color: #666; margin: 5px 0; }
    .badge { display: inline-block; padding: 4px 8px; background: #FF6B35; color: white; border-radius: 3px; font-size: 12px; margin: 5px 0; }
    a { color: #FF6B35; text-decoration: none; font-weight: bold; }
    a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="container">
    <h1>📚 ${selectedJob.jobName} - 추천 학습 경로</h1>
    <p>신입사원을 위한 맞춤형 유데미 과정 10개를 추천합니다.</p>

    <div>
      ${selectedJob.recommendations
        .map(
          (rec: any) => `
      <div class="course">
        <h3>#${rec.rank} ${rec.courses.name}</h3>
        <div class="course-info">
          <strong>강사:</strong> ${rec.courses.instructor}
        </div>
        <div class="course-info">
          <strong>카테고리:</strong> ${rec.courses.category}
          <span class="badge">${rec.courses.difficulty}</span>
        </div>
        <div class="course-info">
          <strong>개요:</strong> ${rec.courses.description}
        </div>
        <div class="course-info">
          <strong>추천 대상:</strong> ${rec.courses.target_audience}
        </div>
        <div class="course-info">
          <strong>추천 이유:</strong> ${rec.recommendation_reason}
        </div>
        <div style="margin-top: 10px;">
          <a href="${rec.courses.url || '#'}" target="_blank">🔗 지금 수강하기</a>
        </div>
      </div>
      `
        )
        .join('')}
    </div>

    <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #999;">
      <p>생성일: ${new Date().toLocaleString('ko-KR')}</p>
      <p>현대오토에버 신입사원 교육 프로그램</p>
    </div>
  </div>
</body>
</html>`;

        // Blob으로 변환해서 다운로드
        const blob = new Blob([htmlContent], { type: 'text/html; charset=utf-8' });
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.setAttribute('download', `${selectedJob.jobName}_학습경로.html`);
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(downloadUrl);
        document.body.removeChild(a);
      } else {
        // Excel은 기존 방식대로
        const url = `/api/recommendations/export/excel?batchId=${batchId}`;
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('다운로드 실패');
        }

        const blob = await response.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;

        const contentDisposition = response.headers.get('content-disposition');
        let filename = 'download.xlsx';
        if (contentDisposition) {
          const match = contentDisposition.match(/filename[^;=\n]*=(?:(["\']?)([^"\']*)\1|([^;\n]*);?)/);
          if (match) {
            filename = decodeURIComponent(match[2] || match[3]);
          }
        }

        a.setAttribute('download', filename);
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(downloadUrl);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Download error:', error);
      alert('다운로드 중 오류가 발생했습니다');
    } finally {
      setLoading(prev => ({ ...prev, [type]: false }));
    }
  };

  const handleViewDashboard = async () => {
    try {
      const batchId = data?.batchId;
      if (!batchId) {
        alert('배치 ID가 없습니다');
        return;
      }

      const url = `/api/recommendations/export/html?batchId=${batchId}&type=dashboard`;
      const response = await fetch(url);
      const html = await response.text();

      // 새 탭에서 열기
      const newTab = window.open();
      if (newTab) {
        newTab.document.write(html);
        newTab.document.close();
      }
    } catch (error) {
      console.error('View dashboard error:', error);
      alert('대시보드 보기 중 오류가 발생했습니다');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold text-hyundai-blue mb-6">
          ✅ 추천 결과
        </h2>

        <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-8">
          <p className="text-green-800 font-medium">
            직무별 추천 과정 생성이 완료되었습니다!
          </p>
          <p className="text-green-700 text-sm mt-2">
            직무: <strong>{data?.jobCount || 0}개</strong> | 추천 과정: <strong>{data?.totalRecommendations || 0}개</strong>
          </p>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            📌 직무 선택
          </label>
          <select
            value={selectedJobIndex}
            onChange={(e) => setSelectedJobIndex(parseInt(e.target.value))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-hyundai-blue"
          >
            {data?.jobs?.map((job: any, index: number) => (
              <option key={index} value={index}>
                {job.jobName} ({job.recommendations.length}개 과정)
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">📋 다운로드 옵션</h3>
            <div className="space-y-3">
              <Button
                variant="primary"
                onClick={() => handleDownload('excel')}
                disabled={loading['excel']}
              >
                {loading['excel'] ? '다운로드 중...' : '📊 엑셀 파일 다운로드'}
              </Button>

              <Button
                variant="primary"
                onClick={() => handleDownload('all-html')}
                disabled={loading['all-html']}
              >
                {loading['all-html'] ? '다운로드 중...' : '📧 메일 템플릿 (ZIP)'}
              </Button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">🎨 뷰 옵션</h3>
            <div className="space-y-3">
              <Button
                variant="secondary"
                onClick={handleViewDashboard}
              >
                🖥️ 대시보드 보기
              </Button>

              <Button
                variant="secondary"
                onClick={onNewRequest}
              >
                🔄 새로운 추천 생성
              </Button>
            </div>
          </div>
        </div>

        <div className="border-t pt-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">📌 배치 정보</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg font-mono text-sm">
            <div>
              <p className="text-gray-600">
                <strong>배치 ID:</strong>
              </p>
              <p className="text-gray-800 break-all">{data?.batchId || 'N/A'}</p>
            </div>
            <div>
              <p className="text-gray-600">
                <strong>생성 시간:</strong>
              </p>
              <p className="text-gray-800">{new Date().toLocaleString('ko-KR')}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-blue-800 text-sm">
            💡 <strong>팁:</strong> 엑셀 파일은 직무별로 별도 시트에 정렬되어 있으며, 메일 템플릿은 메일 본문에 직접 붙여넣을 수 있습니다.
          </p>
        </div>
      </div>
    </div>
  );
}
