# Supabase 설정 가이드

## 1. Supabase 프로젝트 생성

1. [Supabase 대시보드](https://supabase.com/dashboard) 접속
2. "New Project" 클릭
3. 프로젝트 이름: `job-learning-dashboard`
4. 리전 선택 (서울 권장): `ap-southeast-1` 또는 `ap-northeast-1`
5. 데이터베이스 암호 설정
6. "Create new project" 클릭

## 2. 환경 변수 설정

프로젝트 생성 후:

1. Supabase 대시보드 → Settings → API
2. 다음 값들을 복사:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

`.env.local` 파일에 추가:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
ANTHROPIC_API_KEY=your-claude-api-key
```

## 3. 데이터베이스 테이블 생성

### 방법 1: SQL Editor 사용 (권장)

1. Supabase 대시보드 → SQL Editor
2. "New Query" 클릭
3. 아래 내용을 복사하여 붙여넣기:

```sql
-- Create jobs table
CREATE TABLE jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  duties TEXT NOT NULL,
  keywords TEXT,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create courses table
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id VARCHAR(255),
  name VARCHAR(255) NOT NULL,
  instructor VARCHAR(255),
  category VARCHAR(100),
  difficulty VARCHAR(50),
  description TEXT,
  keywords TEXT,
  target_audience TEXT,
  url VARCHAR(500),
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create recommendations table
CREATE TABLE recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID,
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  rank INT,
  match_score DECIMAL(5,2),
  recommendation_reason TEXT,
  html_output TEXT,
  created_at TIMESTAMP DEFAULT now()
);

-- Create indexes
CREATE INDEX idx_jobs_name ON jobs(name);
CREATE INDEX idx_courses_category ON courses(category);
CREATE INDEX idx_courses_difficulty ON courses(difficulty);
CREATE INDEX idx_recommendations_batch_id ON recommendations(batch_id);
CREATE INDEX idx_recommendations_job_id ON recommendations(job_id);
CREATE INDEX idx_recommendations_rank ON recommendations(rank);

-- Enable RLS
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;

-- Create RLS Policies
CREATE POLICY "Allow all access to jobs" ON jobs FOR ALL USING (true);
CREATE POLICY "Allow all access to courses" ON courses FOR ALL USING (true);
CREATE POLICY "Allow all access to recommendations" ON recommendations FOR ALL USING (true);
```

4. "Run" 클릭

### 방법 2: Supabase CLI 사용

```bash
supabase migration new create_tables
# supabase/migrations/001_create_tables.sql에 위의 SQL 붙여넣기
supabase migration up
```

## 4. 테스트

Supabase 대시보드 → Table Editor에서 다음 테이블이 생성되었는지 확인:
- ✓ jobs
- ✓ courses
- ✓ recommendations

## 5. API 키 보안 설정 (선택사항)

Supabase 대시보드 → Authentication → Policies에서 RLS 정책 검토

## 문제 해결

### "테이블이 보이지 않음"
- 브라우저 새로고침 (Cmd+Shift+R)
- Supabase 대시보드에서 로그아웃 후 다시 로그인

### "권한 오류"
- 데이터베이스 권한 확인
- RLS 정책 올바르게 설정되었는지 확인

### "연결 실패"
- `.env.local`에서 SUPABASE_URL, SUPABASE_ANON_KEY 확인
- URL에 `https://`로 시작하는지 확인
