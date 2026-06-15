'use client';

import { useState } from 'react';
import Button from './Button';

interface ResultsViewProps {
  data: any;
  onNewRequest: () => void;
}

export default function ResultsView({ data, onNewRequest }: ResultsViewProps) {
  const [loading, setLoading] = useState<{ [key: string]: boolean }>({});

  const handleDownload = async (type: 'excel' | 'html' | 'all-html') => {
    setLoading(prev => ({ ...prev, [type]: true }));
    try {
      const batchId = data?.batchId;
      if (!batchId) {
        alert('배치 ID가 없습니다');
        return;
      }

      let url = `/api/recommendations/export/${type === 'excel' ? 'excel' : 'html'}?batchId=${batchId}`;

      if (type === 'all-html') {
        url = `/api/recommendations/export/html?batchId=${batchId}&type=all`;
      } else if (type === 'html') {
        url = `/api/recommendations/export/html?batchId=${batchId}&type=email`;
      }

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('다운로드 실패');
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;

      // 파일명 설정
      const contentDisposition = response.headers.get('content-disposition');
      let filename = 'download';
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
