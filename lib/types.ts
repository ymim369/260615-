export interface Job {
  id?: string;
  name: string;
  duties: string;
  keywords?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Course {
  id?: string;
  courseId: string;
  name: string;
  instructor: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  keywords: string;
  targetAudience: string;
  url?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Recommendation {
  id?: string;
  batchId: string;
  jobId: string;
  courseId: string;
  rank: number;
  matchScore: number;
  recommendationReason: string;
  htmlOutput?: string;
  createdAt?: string;
}

export interface RecommendationResult {
  batchId: string;
  jobName: string;
  recommendations: (Recommendation & { course: Course })[];
}
