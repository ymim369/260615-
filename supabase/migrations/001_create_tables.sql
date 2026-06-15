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

-- Create indexes for better performance
CREATE INDEX idx_jobs_name ON jobs(name);
CREATE INDEX idx_courses_category ON courses(category);
CREATE INDEX idx_courses_difficulty ON courses(difficulty);
CREATE INDEX idx_recommendations_batch_id ON recommendations(batch_id);
CREATE INDEX idx_recommendations_job_id ON recommendations(job_id);
CREATE INDEX idx_recommendations_rank ON recommendations(rank);

-- Enable RLS (Row Level Security)
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;

-- Create RLS Policies (allow all for now, restrict later if needed)
CREATE POLICY "Allow all access to jobs" ON jobs FOR ALL USING (true);
CREATE POLICY "Allow all access to courses" ON courses FOR ALL USING (true);
CREATE POLICY "Allow all access to recommendations" ON recommendations FOR ALL USING (true);
