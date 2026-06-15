const XLSX = require('xlsx');
const fs = require('fs');

console.log('='.repeat(60));
console.log('더미 데이터 Excel 파일 생성 시작');
console.log('='.repeat(60));

try {
  // 직무 데이터
  const jobsData = [
    { '직무명': '백엔드 개발자', '담당 업무 및 세부 설명': 'Node.js, Express, PostgreSQL, RESTful API 설계, 데이터베이스 최적화, 서버 아키텍처' },
    { '직무명': '프론트엔드 개발자', '담당 업무 및 세부 설명': 'React, TypeScript, CSS, UI/UX 구현, 상태 관리, 성능 최적화' },
    { '직무명': '데이터 분석가', '담당 업무 및 세부 설명': 'Python, SQL, 데이터 시각화, 통계 분석, 대시보드 구축' },
    { '직무명': '마케팅 전문가', '담당 업무 및 세부 설명': '디지털 마케팅, 소셜 미디어, 콘텐츠 마케팅, SEO, 분석' },
    { '직무명': '프로젝트 관리자', '담당 업무 및 세부 설명': '프로젝트 계획, 팀 관리, 리스크 관리, 애자일, 스크럼' },
  ];

  // 과정 데이터 (샘플)
  const coursesData = [
    { '과정ID': 'UDEMY001', '과정명': 'Node.js 완벽 가이드', '강사명': 'Max Schwarzmuller', '카테고리': 'Programming', '난이도': 'Beginner', '과정 개요': 'Node.js와 Express를 처음부터 배우기', '핵심 키워드': 'Node.js, Express, Backend', '누가 좋아할지': '백엔드 개발을 시작하는 사람', 'URL': 'https://udemy.com/course/nodejs' },
    { '과정ID': 'UDEMY002', '과정명': 'React: 처음부터 배우기', '강사명': 'Maximilian Schwarzmüller', '카테고리': 'Programming', '난이도': 'Beginner', '과정 개요': 'React의 기초와 핵심 개념 학습', '핵심 키워드': 'React, JavaScript, Frontend', '누가 좋아할지': '프론트엔드를 시작하는 사람', 'URL': 'https://udemy.com/course/react' },
    { '과정ID': 'UDEMY003', '과정명': 'TypeScript 완전 가이드', '강사명': 'Stephen Grider', '카테고리': 'Programming', '난이도': 'Beginner', '과정 개요': 'TypeScript의 기본부터 고급까지', '핵심 키워드': 'TypeScript, Type System', '누가 좋아할지': 'JavaScript 경험이 있고 타입 안정성을 원하는 사람', 'URL': 'https://udemy.com/course/typescript' },
    { '과정ID': 'UDEMY004', '과정명': 'PostgreSQL 마스터', '강사명': 'Colt Steele', '카테고리': 'Programming', '난이도': 'Intermediate', '과정 개요': 'PostgreSQL의 고급 기능과 최적화', '핵심 키워드': 'PostgreSQL, SQL, Database', '누가 좋아할지': '데이터베이스 성능 개선에 관심있는 개발자', 'URL': 'https://udemy.com/course/postgresql' },
    { '과정ID': 'UDEMY005', '과정명': 'REST API 설계 및 구축', '강사명': 'Roy Derks', '카테고리': 'Programming', '난이도': 'Intermediate', '과정 개요': 'RESTful API 설계 원칙과 Best Practice', '핵심 키워드': 'REST, API, Backend', '누가 좋아할지': 'API 설계를 제대로 배우고 싶은 백엔드 개발자', 'URL': 'https://udemy.com/course/rest-api' },
    { '과정ID': 'UDEMY006', '과정명': 'Python 완벽 가이드', '강사명': 'Maximilian Schwarzmüller', '카테고리': 'Programming', '난이도': 'Beginner', '과정 개요': 'Python 기초부터 고급까지', '핵심 키워드': 'Python, Programming', '누가 좋아할지': '프로그래밍을 배우고 싶은 초보자', 'URL': 'https://udemy.com/course/python' },
    { '과정ID': 'UDEMY007', '과정명': 'Python으로 데이터 분석', '강사명': 'Jose Portilla', '카테고리': 'Data Science', '난이도': 'Intermediate', '과정 개요': 'Pandas, NumPy를 활용한 데이터 분석', '핵심 키워드': 'Python, Data Analysis, Pandas', '누가 좋아할지': '데이터 분석을 배우고 싶은 사람', 'URL': 'https://udemy.com/course/python-data' },
    { '과정ID': 'UDEMY008', '과정명': 'SQL 완벽 가이드', '강사명': 'Colt Steele', '카테고리': 'Programming', '난이도': 'Beginner', '과정 개요': 'SQL 쿼리 작성부터 고급 최적화까지', '핵심 키워드': 'SQL, Database', '누가 좋아할지': '데이터베이스 쿼리를 배우고 싶은 사람', 'URL': 'https://udemy.com/course/sql' },
    { '과정ID': 'UDEMY009', '과정명': 'Docker와 Kubernetes', '강사명': 'Stephen Grider', '카테고리': 'Programming', '난이도': 'Intermediate', '과정 개요': '컨테이너 기술과 오케스트레이션', '핵심 키워드': 'Docker, Kubernetes, DevOps', '누가 좋아할지': 'DevOps와 배포 자동화를 배우고 싶은 개발자', 'URL': 'https://udemy.com/course/docker' },
    { '과정ID': 'UDEMY010', '과정명': 'AWS 기초부터 심화까지', '강사명': 'Stephane Maarek', '카테고리': 'Programming', '난이도': 'Intermediate', '과정 개요': 'AWS 주요 서비스와 아키텍처', '핵심 키워드': 'AWS, Cloud, Infrastructure', '누가 좋아할지': '클라우드 인프라 구축을 배우고 싶은 사람', 'URL': 'https://udemy.com/course/aws' },
    { '과정ID': 'UDEMY011', '과정명': '디지털 마케팅 기초', '강사명': 'Neil Patel', '카테고리': 'Business', '난이도': 'Beginner', '과정 개요': '디지털 마케팅의 전반적 이해', '핵심 키워드': 'Digital Marketing, Social Media', '누가 좋아할지': '마케팅 기초를 배우고 싶은 사람', 'URL': 'https://udemy.com/course/digital-marketing' },
    { '과정ID': 'UDEMY012', '과정명': 'SEO 마스터', '강사명': 'Brian Dean', '카테고리': 'Business', '난이도': 'Intermediate', '과정 개요': '검색 엔진 최적화 전략', '핵심 키워드': 'SEO, Search Engine, Keywords', '누가 좋아할지': '검색 마케팅을 배우고 싶은 사람', 'URL': 'https://udemy.com/course/seo' },
    { '과정ID': 'UDEMY013', '과정명': 'Figma 완벽 가이드', '강사명': 'Daniel Walter Scott', '카테고리': 'Design', '난이도': 'Beginner', '과정 개요': 'Figma를 활용한 UI/UX 디자인', '핵심 키워드': 'Figma, Design, UI', '누가 좋아할지': '디자인 툴을 배우고 싶은 사람', 'URL': 'https://udemy.com/course/figma' },
    { '과정ID': 'UDEMY014', '과정명': 'UX 설계 기초', '강사명': 'David Travis', '카테고리': 'Design', '난이도': 'Beginner', '과정 개요': '사용자 경험 설계의 기본 원칙', '핵심 키워드': 'UX Design, User Research', '누가 좋아할지': '사용자 중심 디자인을 배우고 싶은 사람', 'URL': 'https://udemy.com/course/ux' },
    { '과정ID': 'UDEMY015', '과정명': 'CSS 마스터', '강사명': 'Wes Bos', '카테고리': 'Programming', '난이도': 'Beginner', '과정 개요': 'CSS 기초부터 고급까지', '핵심 키워드': 'CSS, HTML, Frontend', '누가 좋아할지': '웹 스타일링을 배우고 싶은 사람', 'URL': 'https://udemy.com/course/css' },
  ];

  // 직무 파일 생성
  const jobsWorkbook = XLSX.utils.book_new();
  const jobsSheet = XLSX.utils.json_to_sheet(jobsData);
  jobsSheet['!cols'] = [{ wch: 20 }, { wch: 60 }];
  XLSX.utils.book_append_sheet(jobsWorkbook, jobsSheet, '직무정보');
  XLSX.writeFile(jobsWorkbook, 'dummy_jobs.xlsx');
  console.log('✅ dummy_jobs.xlsx 생성 완료');

  // 과정 파일 생성
  const coursesWorkbook = XLSX.utils.book_new();
  const coursesSheet = XLSX.utils.json_to_sheet(coursesData);
  coursesSheet['!cols'] = [
    { wch: 12 }, { wch: 30 }, { wch: 18 }, { wch: 15 },
    { wch: 12 }, { wch: 35 }, { wch: 30 }, { wch: 25 }, { wch: 30 }
  ];
  XLSX.utils.book_append_sheet(coursesWorkbook, coursesSheet, '과정풀');
  XLSX.writeFile(coursesWorkbook, 'dummy_courses.xlsx');
  console.log('✅ dummy_courses.xlsx 생성 완료');

  console.log('='.repeat(60));
  console.log('✅ 모든 파일이 성공적으로 생성되었습니다!');
  console.log('='.repeat(60));
  console.log('\n📁 생성된 파일:');
  console.log('   - dummy_jobs.xlsx (5개 직무)');
  console.log('   - dummy_courses.xlsx (15개 과정)');
  console.log('\n💡 이 파일들을 대시보드에 업로드하여 테스트할 수 있습니다.');
  console.log('\n🌐 브라우저에서 http://localhost:3000 접속 후 사용하세요!');

} catch (error) {
  console.error('❌ 오류 발생:', error.message);
  process.exit(1);
}
