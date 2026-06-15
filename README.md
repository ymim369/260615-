# 직무별 교육 과정 추천 대시보드

신입사원의 직무에 맞춘 유데미(Udemy) 교육 과정을 자동으로 큐레이션하는 대시보드입니다.

## 🎯 주요 기능

- **파일 업로드**: 직무 정보와 과정 풀 엑셀 파일 업로드
- **자동 추천**: 키워드 매칭 + AI 검증을 통한 지능형 추천
- **다중 출력 형식**: 
  - 📧 메일 템플릿 (HTML) - 메일 본문에 직접 붙여넣기 가능
  - 🖥️ 대시보드 뷰 - 웹 기반 인터랙티브 뷰
  - 📊 엑셀 파일 - 직무별 시트로 정렬된 다운로드 가능 파일
- **브랜드 디자인**: 현대오토에버 공식 색상 적용

## 🚀 빠른 시작

### 1. 환경 설정

```bash
# Supabase 설정
# SUPABASE_SETUP.md 파일 참고하여 테이블 생성

# 환경 변수 설정
cp .env.local.example .env.local
# .env.local 파일 수정:
# - NEXT_PUBLIC_SUPABASE_URL
# - NEXT_PUBLIC_SUPABASE_ANON_KEY
# - ANTHROPIC_API_KEY (선택사항)
```

### 2. 개발 서버 시작

```bash
npm install
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속

### 3. 테스트 데이터 생성

```bash
# 더미 데이터 생성
npm install openpyxl  # Python 환경에서
python generate_dummy_excel.py

# 또는 dummy_jobs.xlsx, dummy_courses.xlsx 파일 직접 생성
```

## 📂 프로젝트 구조

```
vibe/
├── app/
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Main page
│   └── api/
│       └── recommendations/
│           ├── create/         # 추천 생성 API
│           ├── route.ts        # 추천 조회 API
│           └── export/         # 다운로드 API
├── components/
│   ├── Header.tsx              # 헤더
│   ├── FileUploadForm.tsx       # 파일 업로드 폼
│   ├── FileInput.tsx           # 파일 입력 컴포넌트
│   ├── Button.tsx              # 버튼 컴포넌트
│   └── ResultsView.tsx         # 결과 뷰
├── lib/
│   ├── types.ts                # TypeScript 타입 정의
│   ├── fileParser.ts           # Excel 파일 파싱
│   ├── recommendationEngine.ts # 추천 엔진 로직
│   ├── recommendationService.ts# 추천 서비스
│   ├── claudeValidator.ts      # Claude API 연동
│   ├── htmlGenerator.ts        # HTML 템플릿 생성
│   ├── excelGenerator.ts       # Excel 파일 생성
│   └── supabase.ts             # Supabase 클라이언트
├── globals.css                 # 글로벌 스타일
├── tailwind.config.js          # Tailwind CSS 설정
├── next.config.js              # Next.js 설정
├── tsconfig.json               # TypeScript 설정
├── package.json                # 패키지 설정
├── SUPABASE_SETUP.md           # Supabase 설정 가이드
├── PRD_직무별교육과정추천대시보드.md # 제품 요구사항 정의서
└── README.md                   # 이 파일
```

## 📋 데이터 형식

### 직무 정보 파일 (jobs.xlsx)

| 직무명 | 담당 업무 및 세부 설명 |
|--------|---------------------|
| 백엔드 개발자 | Node.js, Express, PostgreSQL, RESTful API 설계 |
| 프론트엔드 개발자 | React, TypeScript, CSS, UI/UX 구현 |

### 과정 풀 파일 (courses.xlsx)

| 과정ID | 과정명 | 강사 | 카테고리 | 난이도 | 개요 | 키워드 | 대상 사용자 | URL |
|--------|--------|------|---------|--------|------|--------|-----------|-----|
| UDEMY001 | Node.js 완벽 가이드 | Max S. | Programming | Beginner | ... | Node.js, Express | ... | ... |

## 🔧 기술 스택

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **AI/ML**: Claude API (Anthropic)
- **File Processing**: XLSX, ExcelJS
- **Styling**: Tailwind CSS, Hyundai Brand Colors

## 🔐 보안

- 환경 변수로 API 키 관리
- Supabase RLS (Row Level Security) 정책 적용
- 클라이언트 측 입력 검증

## 📊 API 엔드포인트

### POST /api/recommendations/create
- **설명**: 파일 업로드 및 추천 생성
- **요청**: multipart/form-data (jobs, courses)
- **응답**: 배치 ID 및 처리 정보

### GET /api/recommendations
- **설명**: 추천 결과 조회
- **파라미터**: batchId
- **응답**: 직무별 추천 과정

### GET /api/recommendations/export/excel
- **설명**: 엑셀 파일 다운로드
- **파라미터**: batchId
- **응답**: Excel 파일

### GET /api/recommendations/export/html
- **설명**: HTML 다운로드 (메일 또는 대시보드)
- **파라미터**: batchId, type (all|dashboard|email)
- **응답**: HTML 또는 ZIP 파일

## 🎨 브랜드 색상

- **주색상**: `#003478` (짙은 파란색)
- **강조색**: `#FF6B35` (주황색)
- **배경**: `#F5F5F5` (밝은 회색)
- **텍스트**: `#333333` (짙은 회색)

## 📝 설정

### Supabase 설정

[SUPABASE_SETUP.md](./SUPABASE_SETUP.md) 파일을 참고하여 다음을 설정하세요:
1. 프로젝트 생성
2. 테이블 생성 (SQL 스크립트 실행)
3. 환경 변수 설정

### Claude API (선택사항)

AI 기반 추천 검증을 위해 Claude API를 설정할 수 있습니다:

1. [Anthropic 콘솔](https://console.anthropic.com)에서 API 키 발급
2. `.env.local`에 `ANTHROPIC_API_KEY` 추가
3. 재시작

## 🧪 테스트

### 더미 데이터 생성

```bash
python generate_dummy_excel.py
```

생성된 파일:
- `dummy_jobs.xlsx` - 10개 직무
- `dummy_courses.xlsx` - 60개 과정

### 수동 테스트

1. 더미 파일 업로드
2. 추천 결과 확인
3. 다운로드 기능 테스트 (Excel, HTML)

## 🚨 문제 해결

### "Supabase 연결 실패"
- `.env.local` 파일 확인
- SUPABASE_URL이 `https://`로 시작하는지 확인

### "파일 파싱 오류"
- 엑셀 파일의 시트명 확인 (첫 번째 시트 사용)
- 필수 열이 모두 포함되어 있는지 확인
- 데이터 형식 (특수 문자, 길이 등) 확인

### "Claude API 오류"
- API 키가 올바른지 확인
- 배치 처리로 인한 API 요청 수 초과 가능

## 📚 추가 자료

- [PRD (제품 요구사항 정의서)](./PRD_직무별교육과정추천대시보드.md)
- [Supabase 설정 가이드](./SUPABASE_SETUP.md)
- [Next.js 공식 문서](https://nextjs.org)
- [Supabase 공식 문서](https://supabase.com/docs)

## 🤝 기여

버그 리포트 및 기능 제안은 이슈 또는 풀 리퀘스트로 부탁드립니다.

## 📄 라이선스

이 프로젝트는 현대오토에버 내부용입니다.

---

**개발 완료 일자**: 2026년 6월 15일  
**최종 업데이트**: 2026년 6월 15일
