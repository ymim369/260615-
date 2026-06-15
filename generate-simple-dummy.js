const XLSX = require('xlsx');

console.log('간단한 더미 데이터 생성 중...\n');

try {
  // 직무 데이터 (매우 간단함)
  const jobsData = [
    { '직무명': '백엔드 개발자', '담당 업무 및 세부 설명': 'Node.js Express PostgreSQL' },
    { '직무명': '프론트엔드 개발자', '담당 업무 및 세부 설명': 'React TypeScript CSS' },
    { '직무명': '데이터 분석가', '담당 업무 및 세부 설명': 'Python SQL 데이터 분석' },
  ];

  // 과정 데이터 (간단하게, 필수 열만)
  const coursesData = [
    {
      '과정ID': 'C001',
      '과정명': 'Node.js 기초',
      '강사명': 'John Doe',
      '카테고리': 'Programming',
      '난이도': 'Beginner',
      '과정 개요': 'Node.js 배우기',
      '핵심 키워드': 'nodejs backend',
      '누가 좋아할지': '백엔드 개발자',
      'URL': 'https://udemy.com/c001'
    },
    {
      '과정ID': 'C002',
      '과정명': 'React 기초',
      '강사명': 'Jane Smith',
      '카테고리': 'Programming',
      '난이도': 'Beginner',
      '과정 개요': 'React 배우기',
      '핵심 키워드': 'react frontend',
      '누가 좋아할지': '프론트엔드 개발자',
      'URL': 'https://udemy.com/c002'
    },
    {
      '과정ID': 'C003',
      '과정명': 'Python 데이터 분석',
      '강사명': 'Bob Johnson',
      '카테고리': 'Data Science',
      '난이도': 'Intermediate',
      '과정 개요': 'Python으로 데이터 분석',
      '핵심 키워드': 'python data analysis',
      '누가 좋아할지': '데이터 분석가',
      'URL': 'https://udemy.com/c003'
    },
    {
      '과정ID': 'C004',
      '과정명': 'SQL 기초',
      '강사명': 'Alice Brown',
      '카테고리': 'Programming',
      '난이도': 'Beginner',
      '과정 개요': 'SQL 쿼리 배우기',
      '핵심 키워드': 'sql database',
      '누가 좋아할지': '데이터 분석가',
      'URL': 'https://udemy.com/c004'
    },
    {
      '과정ID': 'C005',
      '과정명': 'TypeScript 입문',
      '강사명': 'Charlie Davis',
      '카테고리': 'Programming',
      '난이도': 'Intermediate',
      '과정 개요': 'TypeScript 기초 배우기',
      '핵심 키워드': 'typescript nodejs',
      '누가 좋아할지': '백엔드 개발자',
      'URL': 'https://udemy.com/c005'
    },
  ];

  // 직무 파일 생성
  const jobsWB = XLSX.utils.book_new();
  const jobsWS = XLSX.utils.json_to_sheet(jobsData);
  XLSX.utils.book_append_sheet(jobsWB, jobsWS, 'Sheet1');
  XLSX.writeFile(jobsWB, 'simple_jobs.xlsx');
  console.log('✅ simple_jobs.xlsx 생성 완료');

  // 과정 파일 생성
  const coursesWB = XLSX.utils.book_new();
  const coursesWS = XLSX.utils.json_to_sheet(coursesData);
  XLSX.utils.book_append_sheet(coursesWB, coursesWS, 'Sheet1');
  XLSX.writeFile(coursesWB, 'simple_courses.xlsx');
  console.log('✅ simple_courses.xlsx 생성 완료');

  console.log('\n' + '='.repeat(60));
  console.log('✅ 간단한 더미 데이터 생성 완료!');
  console.log('='.repeat(60));
  console.log('\n📁 생성된 파일:');
  console.log('   - simple_jobs.xlsx (3개 직무)');
  console.log('   - simple_courses.xlsx (5개 과정)');
  console.log('\n🚀 이 파일들로 다시 테스트하세요!');

} catch (error) {
  console.error('❌ 오류:', error.message);
  process.exit(1);
}
