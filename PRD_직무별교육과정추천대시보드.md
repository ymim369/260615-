# 직무별 교육 과정 추천 대시보드 - PRD

**버전**: 1.0  
**작성일**: 2026-06-15  
**상태**: 초안

---

## 1. 개요

### 1.1 제품명
직무별 교육 과정 추천 대시보드 (Job-Based Learning Path Recommendation Dashboard)

### 1.2 목표
신입사원의 직무에 맞춘 유데미(Udemy) 교육 과정을 자동으로 큐레이션하여 효율적인 온보딩 및 스킬 개발을 지원합니다.

### 1.3 핵심 가치
- **자동화**: 수백 개의 과정을 일일이 검토하지 않고도 최적의 교육 과정 추천
- **맞춤화**: 직무와 담당 업무에 기반한 개인화된 학습 경로 제공
- **확장성**: 직무와 과정 데이터를 계속 업데이트하며 추천 품질 개선

---

## 2. 문제 정의

### 2.1 현황
- 신입사원 교육에 사용할 유데미 과정이 매우 많음
- 직무별로 적절한 과정을 선택하는 작업이 매우 번거로움
- 각 직무의 특성에 맞는 추천이 일관되지 않음

### 2.2 목표 사용자
- **1차**: HR/교육팀 담당자 (과정 큐레이션 및 신입사원 관리)
- **2차**: 신입사원 (추천받은 과정으로 학습)

### 2.3 핵심 문제
"다양한 직무에 대해 대량의 과정 데이터를 신속하고 일관되게 분석하여 가장 적합한 기초 수준 과정 10개를 추천할 수 없다"

---

## 3. 솔루션 개요

### 3.1 핵심 기능
사용자가 엑셀 파일 2개를 업로드하면, 시스템이 다음을 자동으로 수행합니다:
1. 직무 정보 분석 (직무명, 담당 업무, 필요 스킬)
2. 과정 풀과의 키워드 매칭
3. AI를 통한 의미적 검증 및 순위 결정
4. 추천 과정 10개 선정 (기초 수준 우선)
5. HTML 및 엑셀 형식으로 결과 출력

### 3.2 기술 스택
- **Frontend**: Next.js 15+ (App Router)
- **Backend**: Next.js API Routes + Supabase Functions
- **Database**: Supabase (PostgreSQL)
- **AI/ML**: Claude API (키워드 검증 및 순위 매기기)
- **File Processing**: xlsx, papaparse (엑셀 파일 처리)
- **UI**: React, Tailwind CSS (현대오토에버 디자인 시스템 참고)
- **File Generation**: jszip, exceljs (엑셀 생성), html2pdf (선택사항)

---

## 4. 주요 기능 정의

### 4.1 파일 업로드
#### 4.1.1 직무 정보 파일 (jobs.xlsx)
```
열 구성:
- A: 직무명 (예: 소프트웨어 엔지니어, 마케팅 전문가)
- B: 담당 업무 및 세부 설명 (예: 백엔드 개발, API 설계, 데이터베이스 최적화)
```

**요구사항**:
- 최소 1개 직무 이상
- 한국어/영어 모두 지원
- 중복된 직무명 자동 제거

#### 4.1.2 과정 풀 파일 (courses.xlsx)
```
열 구성:
- A: 과정 ID (Udemy 코드 또는 고유 ID)
- B: 과정명 (한국어/영어)
- C: 카테고리 (예: Programming, Business, Design)
- D: 난이도 (Beginner, Intermediate, Advanced)
- E: 강사명
- F: 과정 개요 (한 문장, 100자 이내)
- G: 핵심 주제/키워드 (쉼표로 구분)
- H: 누가 수강하면 좋을지 (예: "데이터 처리가 부족한 사람에게 좋습니다")
- I: URL (선택사항)
```

**요구사항**:
- 최소 50개 과정 이상
- 같은 직무의 여러 과정 포함 가능
- 난이도별 분류 필수

### 4.2 과정 추천 엔진

#### 4.2.1 추천 알고리즘 (하이브리드)
**Step 1: 키워드 매칭**
- 직무의 담당 업무에서 핵심 키워드 추출
- 과정 데이터의 키워드 및 범주와 매칭
- 초기 후보 과정 선정 (20~30개)

**Step 2: AI 검증 및 순위 매기기**
- Claude API 활용
- 각 과정이 직무에 얼마나 적합한지 평가
- 기초 수준 과정 우선 (난이도: Beginner)
- 상위 10개 과정 최종 선정

**Step 3: 메타데이터 보강**
- 선택된 과정에 대해 다음 정보 추가:
  - 추천 이유 (2-3문장)
  - 수강 예상 시간
  - 실무 적용 팁

#### 4.2.2 추천 로직 상세
```python
# 의사 코드
final_recommendations = []
for job in jobs:
    # 1. 키워드 추출 및 초기 매칭
    keywords = extract_keywords(job.duties)
    candidates = keyword_match(keywords, courses, top_n=30)
    
    # 2. AI 검증 및 순위
    for course in candidates:
        score = ai_validate_and_rank(job, course, keywords)
    
    # 3. 기초 수준 우선 정렬
    candidates = filter_beginner_first(candidates)
    top_10 = candidates[:10]
    
    # 4. 결과 저장
    final_recommendations.append({
        'job': job.name,
        'recommendations': top_10
    })
```

### 4.3 출력 형식

#### 4.3.1 HTML 출력 (이중 용도)

**형식 A: 메일 템플릿**
- 각 직무별 독립적인 완성된 HTML 문서
- 메일 본문에 직접 붙여넣기 가능 (인라인 스타일)
- 반응형 디자인 (모바일/데스크톱)
- 현대오토에버 브랜드 컬러 사용
  - 주색: #003478 (짙은 파란색)
  - 강조색: #FF6B35 (주황색)
  - 배경: #F5F5F5

**구성요소**:
```html
- 헤더: 회사 로고, 직무명
- 소개 섹션: "○○ 직무자를 위한 맞춤형 학습 경로"
- 추천 과정 리스트 (테이블 형식):
  * 순위 (1-10)
  * 과정명
  * 강사명
  * 난이도 배지
  * 과정 개요 (1문장)
  * 추천 이유
  * "지금 수강하기" 버튼 (URL 링크)
- 푸터: 상담 연락처, 회사 정보
```

**형식 B: 대시보드 뷰**
- 모든 직무의 추천 과정을 한 페이지에서 조회
- 직무별 탭 또는 카드 형식
- 정렬/필터링 기능 (난이도, 카테고리)
- 과정 상세 정보 모달
- 인쇄 기능

#### 4.3.2 엑셀 출력

**형식**: 여러 시트로 구성
```
Sheet 1: 추천 결과 요약
- 직무명 | 추천 과정 수 | 생성일시

Sheet 2~: 직무별 상세 (각 직무마다 별도 시트)
- 순위 | 과정 ID | 과정명 | 강사 | 난이도 | 카테고리 | 개요 | 누가 좋아할지 | 추천 이유 | URL
```

**기능**:
- 셀 서식: 헤더 굵게, 난이도별 색상 구분
- 하이퍼링크: URL 자동 연결
- 다운로드 가능한 형식

---

## 5. 사용자 플로우

### 5.1 HR/교육팀 담당자 플로우
```
1. 대시보드 접속
2. "새 추천 생성" 버튼 클릭
3. 직무 정보 파일(jobs.xlsx) 업로드
4. 과정 풀 파일(courses.xlsx) 업로드
5. "추천 생성" 버튼 클릭
6. 진행률 표시 (10~30초 소요)
7. 결과 화면 표시
   - HTML 미리보기 (메일 템플릿)
   - 대시보드 뷰
8. 다운로드 옵션
   - 메일용 HTML (직무별 분리)
   - 대시보드 뷰용 HTML
   - 엑셀 파일
9. 결과 저장 (데이터베이스)
10. 신입사원에게 메일 발송 또는 대시보드 공유
```

### 5.2 신입사원 플로우
```
1. 메일에서 받은 학습 경로 확인
   또는 대시보드 링크 접속
2. 추천 과정 10개 조회
3. 과정 개요 및 추천 이유 검토
4. "지금 수강하기" 클릭하여 Udemy 이동
5. 과정 수강
```

---

## 6. 기술 요구사항

### 6.1 데이터 모델

#### Job (직무)
```sql
CREATE TABLE jobs (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,           -- 직무명
  duties TEXT NOT NULL,                 -- 담당 업무 (세부 설명)
  keywords TEXT,                        -- 추출된 키워드 (JSON 형식)
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

#### Course (과정)
```sql
CREATE TABLE courses (
  id UUID PRIMARY KEY,
  course_id VARCHAR(255),               -- Udemy 또는 고유 ID
  name VARCHAR(255) NOT NULL,           -- 과정명
  instructor VARCHAR(255),              -- 강사명
  category VARCHAR(100),                -- 카테고리
  difficulty VARCHAR(50),               -- Beginner, Intermediate, Advanced
  description TEXT,                     -- 과정 개요
  keywords TEXT,                        -- 핵심 키워드 (JSON)
  target_audience TEXT,                 -- "누가 좋아할지"
  url VARCHAR(500),                     -- 과정 URL
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

#### Recommendation (추천 결과)
```sql
CREATE TABLE recommendations (
  id UUID PRIMARY KEY,
  batch_id UUID,                        -- 같은 배치 추천들의 그룹
  job_id UUID REFERENCES jobs(id),
  course_id UUID REFERENCES courses(id),
  rank INT,                             -- 1-10
  match_score DECIMAL,                  -- 매칭 점수 (0-100)
  recommendation_reason TEXT,           -- 추천 이유
  html_output TEXT,                     -- 렌더링된 HTML (메일 템플릿)
  created_at TIMESTAMP
);
```

### 6.2 API 엔드포인트

#### POST /api/recommendations/create
- 직무 파일, 과정 파일 업로드
- 추천 생성 트리거
- 응답: batch_id, 추천 진행 상태

#### GET /api/recommendations/:batch_id
- 추천 결과 조회
- 응답: 모든 직무별 추천 과정

#### GET /api/recommendations/:batch_id/html/:job_id
- 특정 직무의 메일 템플릿 HTML 반환

#### GET /api/recommendations/:batch_id/export/excel
- 전체 추천 결과를 엑셀로 다운로드

#### GET /api/recommendations/:batch_id/export/html
- 모든 메일 템플릿 HTML 압축 다운로드

### 6.3 외부 API 통합

#### Claude API (Anthropic)
- **용도**: 키워드 검증, 과정-직무 매칭 평가, 추천 이유 생성
- **모델**: claude-3.5-sonnet
- **비용**: 추천당 약 0.05$ (예상)
- **처리**: 비동기 처리 (큐 기반)

---

## 7. 디자인 참고사항

### 7.1 브랜드 가이드라인 (현대오토에버 참고)
- **주색상**: #003478 (짙은 파란색)
- **보조색**: #FF6B35 (주황색)
- **배경**: #F5F5F5 또는 #FFFFFF
- **텍스트**: #333333
- **폰트**: 'Noto Sans KR', 'Segoe UI', sans-serif
- **간격**: 8px 단위 (8, 16, 24, 32, 48px)

### 7.2 UI 컴포넌트
- 깔끔하고 전문적인 레이아웃
- 과정 카드: 섬네일, 제목, 강사, 난이도 배지, 개요
- 버튼: 주색상, 호버 효과
- 진행률 표시: 프로그레스 바 또는 스피너
- 테이블: 호버 행 하이라이트, 정렬 가능

---

## 8. 성공 지표

### 8.1 기능 성공
- [ ] 직무 파일 업로드 → 파싱 성공률 100%
- [ ] 과정 파일 업로드 → 파싱 성공률 100%
- [ ] 추천 생성 완료율 100% (에러 없음)
- [ ] 추천 과정 10개 정확성 > 80% (HR 만족도)

### 8.2 성능 지표
- 추천 생성 시간: < 1분 (50개 과정, 10개 직무 기준)
- HTML 생성 시간: < 5초
- 엑셀 생성 시간: < 10초
- 웹 페이지 로딩 시간: < 2초

### 8.3 사용자 만족도
- HR 담당자 만족도: > 4/5
- 신입사원 추천 과정 만족도: > 4/5

---

## 9. 추가 기능 (향후 확장)

### Phase 2 고려사항
- 수강 완료 데이터 기반 피드백
- 개인 학습 스타일 분석 (퀴즈 기반)
- 직무 전환 시 재추천
- 과정 평점 시스템
- Slack 통합 (추천 알림)

---

## 10. 위험 요소 및 완화 방안

| 위험 요소 | 영향도 | 완화 방안 |
|---------|--------|---------|
| AI API 비용 증가 | 중 | 배치 처리, 캐싱 활용 |
| 키워드 매칭 정확도 | 높 | AI 검증 단계 강화, 사용자 피드백 |
| 파일 포맷 오류 | 중 | 상세한 에러 메시지, 템플릿 제공 |
| 과정 데이터 부실 | 중 | 필드 검증, 미리보기 기능 |

---

## 11. 구현 일정 (예상)

| Phase | 기간 | 마일스톤 |
|-------|------|---------|
| Phase 1 | 1주 | 프로젝트 셋업, 데이터 모델 설계 |
| Phase 2 | 1주 | 파일 업로드/파싱, 기본 UI |
| Phase 3 | 1주 | 추천 엔진 (키워드 매칭) |
| Phase 4 | 1주 | AI 통합, 순위 매기기 |
| Phase 5 | 1주 | HTML/엑셀 출력, 대시보드 |
| Phase 6 | 1주 | 디자인 개선, QA, 배포 |
| **Total** | **~6주** | |

---

## 12. 승인 정보

| 항목 | 내용 |
|------|------|
| 제품 오너 | HR/교육팀 |
| 개발 팀 | - |
| 디자인 | 현대오토에버 브랜드 가이드라인 참고 |
| 상태 | 초안 (승인 대기중) |

---

## 부록 A: 샘플 데이터 구조

### jobs.xlsx 샘플
```
| 직무명 | 담당 업무 및 세부 설명 |
|--------|---------------------|
| 백엔드 개발자 | Node.js, Express, PostgreSQL, RESTful API 설계, 데이터베이스 최적화, 서버 아키텍처 |
| 프론트엔드 개발자 | React, TypeScript, CSS, UI/UX 구현, 상태 관리, 성능 최적화 |
| 데이터 분석가 | Python, SQL, 데이터 시각화, 통계 분석, 대시보드 구축 |
```

### courses.xlsx 샘플
```
| Course ID | 과정명 | 카테고리 | 난이도 | 강사명 | 개요 | 키워드 | 누가 좋아할지 | URL |
|-----------|--------|---------|--------|--------|------|--------|-------------|-----|
| udemy_001 | Node.js 완벽 가이드 | Programming | Beginner | Max Schwarzmuller | Node.js와 Express를 처음부터 배운다 | Node.js, Express, Backend | 백엔드 개발을 시작하는 사람 | https://udemy.com/... |
| udemy_002 | Advanced Node.js | Programming | Advanced | Anthony Alicea | Node.js 고급 패턴과 최적화 | Node.js, Performance | 성능 개선이 필요한 개발자 | https://udemy.com/... |
```

---

**문서 버전 관리**
- v1.0 (2026-06-15): 초안 작성
