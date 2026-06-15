'use client';

import { useState } from 'react';
import FileInput from './FileInput';
import Button from './Button';

interface FileUploadFormProps {
  onSubmit: (results: any) => void;
  onLoading: (loading: boolean) => void;
  isLoading: boolean;
}

export default function FileUploadForm({ onSubmit, onLoading, isLoading }: FileUploadFormProps) {
  const [jobsFile, setJobsFile] = useState<File | null>(null);
  const [coursesFile, setCoursesFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setErrorDetails([]);

    if (!jobsFile || !coursesFile) {
      setError('두 파일 모두 업로드해주세요');
      return;
    }

    onLoading(true);
    try {
      const formData = new FormData();
      formData.append('jobs', jobsFile);
      formData.append('courses', coursesFile);

      const response = await fetch('/api/recommendations/create', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || '추천 생성 실패');
        setErrorDetails(data.details || []);
        return;
      }

      // 성공한 경우
      const resultsResponse = await fetch(`/api/recommendations?batchId=${data.batchId}`);
      const results = await resultsResponse.json();

      onSubmit(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했습니다');
    } finally {
      onLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold text-hyundai-blue mb-2">
          📤 추천 데이터 업로드
        </h2>
        <p className="text-gray-600 text-sm mb-6">
          엑셀 파일 2개를 업로드하면 직무별 추천 과정을 자동으로 생성합니다.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="border-l-4 border-hyundai-blue pl-4 py-2">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">필수 파일</h3>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  1️⃣ 직무 정보 파일 (Excel)
                </label>
                <FileInput
                  accept=".xlsx,.xls"
                  onChange={setJobsFile}
                  placeholder={jobsFile ? jobsFile.name : 'jobs.xlsx'}
                  required
                />
                <p className="mt-2 text-sm text-gray-500">
                  필요한 열: <code className="bg-gray-100 px-1 rounded">직무명</code>, <code className="bg-gray-100 px-1 rounded">담당 업무 및 세부 설명</code>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  2️⃣ 과정 풀 파일 (Excel)
                </label>
                <FileInput
                  accept=".xlsx,.xls"
                  onChange={setCoursesFile}
                  placeholder={coursesFile ? coursesFile.name : 'courses.xlsx'}
                  required
                />
                <p className="mt-2 text-sm text-gray-500">
                  필요한 열: 과정ID, 과정명, 강사, 카테고리, 난이도, 개요, 키워드, 대상 사용자
                </p>
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
              <p className="text-red-800 font-semibold">❌ {error}</p>
              {errorDetails.length > 0 && (
                <ul className="mt-2 text-sm text-red-700 list-disc list-inside space-y-1">
                  {errorDetails.slice(0, 5).map((detail, i) => (
                    <li key={i}>{detail}</li>
                  ))}
                  {errorDetails.length > 5 && (
                    <li>... 외 {errorDetails.length - 5}개 오류</li>
                  )}
                </ul>
              )}
            </div>
          )}

          <Button
            type="submit"
            disabled={isLoading || !jobsFile || !coursesFile}
            loading={isLoading}
          >
            {isLoading ? '추천 생성 중...' : '✨ 추천 생성하기'}
          </Button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <p className="text-sm text-blue-800">
                <strong>💡 팁 1:</strong> 더미 데이터를 사용하여 테스트할 수 있습니다.
              </p>
              <p className="text-xs text-blue-700 mt-1">
                dummy_jobs.xlsx, dummy_courses.xlsx 파일을 확인하세요.
              </p>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-md p-4">
              <p className="text-sm text-green-800">
                <strong>✅ 팁 2:</strong> 최소 1개의 직무, 50개 이상의 과정을 권장합니다.
              </p>
              <p className="text-xs text-green-700 mt-1">
                더 많은 데이터일수록 더 정확한 추천이 됩니다.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
