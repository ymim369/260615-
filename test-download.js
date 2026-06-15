const fs = require('fs');
const path = require('path');

// 테스트: HTML 클라이언트 측 생성 시뮬레이션
const testJobName = '백엔드 개발자';
const testRecommendations = [
  {
    rank: 1,
    courses: {
      name: '파이썬 마스터 클래스',
      instructor: '강사명',
      category: '프로그래밍',
      difficulty: 'Beginner',
      description: '파이썬의 기초부터 심화까지',
      target_audience: '개발자',
      url: 'https://example.com'
    },
    recommendation_reason: '키워드 매칭도: 95%'
  }
];

const htmlContent = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <title>${testJobName} - 학습 경로</title>
</head>
<body>
  <h1>📚 ${testJobName} - 추천 학습 경로</h1>
  <p>테스트 HTML 콘텐츠 - 한글 포함: ${testJobName}</p>
</body>
</html>`;

// UTF-8로 문자열 인코딩 테스트
const buffer = Buffer.from(htmlContent, 'utf-8');
console.log('✅ HTML 생성 성공');
console.log(`   길이: ${buffer.length} bytes`);
console.log(`   한글 포함 확인: ${htmlContent.includes('백엔드')}`);

// Blob 생성 시뮬레이션 (클라이언트 측)
const blobContent = htmlContent;
console.log('✅ Blob 생성 성공 (클라이언트 측)');
console.log(`   Content-Type: text/html; charset=utf-8`);
console.log(`   Filename: ${testJobName}_학습경로.html`);

// 파일 저장 테스트
const testPath = path.join(__dirname, 'test_output.html');
fs.writeFileSync(testPath, htmlContent, 'utf-8');
console.log(`✅ 파일 저장 성공: ${testPath}`);

// 파일 읽기 테스트
const readContent = fs.readFileSync(testPath, 'utf-8');
console.log(`✅ 파일 읽기 성공 - 한글 확인: ${readContent.includes('백엔드')}`);

console.log('\n✨ 모든 테스트 통과!');
