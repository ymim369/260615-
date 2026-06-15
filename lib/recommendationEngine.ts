import { Job, Course, Recommendation } from './types';

interface CourseWithScore extends Course {
  score: number;
  reason: string;
}

// 키워드 매칭 함수
export function extractKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[,\s\n]+/)
    .filter(k => k.length > 1 && k.length < 50)
    .filter((k, i, arr) => arr.indexOf(k) === i); // 중복 제거
}

// 간단한 키워드 기반 매칭 점수 계산
export function calculateKeywordMatchScore(
  jobKeywords: string[],
  courseKeywords: string,
  courseDescription: string
): number {
  const courseKeywordsList = extractKeywords(courseKeywords);
  const courseText = (courseDescription + ' ' + courseKeywords).toLowerCase();

  let matches = 0;
  let totalChecks = 0;

  jobKeywords.forEach(keyword => {
    totalChecks++;
    if (courseText.includes(keyword.toLowerCase())) {
      matches++;
    }
  });

  // 0-100 범위의 점수
  return totalChecks > 0 ? (matches / totalChecks) * 100 : 0;
}

// 코스 난이도를 숫자로 변환 (낮은 숫자가 더 나음)
export function getDifficultyScore(difficulty: string): number {
  const scores: Record<string, number> = {
    'Beginner': 0,
    'Intermediate': 50,
    'Advanced': 100,
  };
  return scores[difficulty] || 50;
}

// 추천 엔진 메인 함수
export function generateRecommendations(
  job: Job,
  courses: Course[],
  topN: number = 10
): CourseWithScore[] {
  const jobKeywords = job.keywords || extractKeywords(job.duties);

  // 1. 키워드 매칭으로 초기 점수 계산
  const coursesWithScores: CourseWithScore[] = courses.map(course => {
    const keywordScore = calculateKeywordMatchScore(
      jobKeywords,
      course.keywords,
      course.description
    );

    // 난이도 가중치 (Beginner를 우선)
    const difficultyBonus = (100 - getDifficultyScore(course.difficulty)) / 100 * 20;

    // 카테고리 매칭 (선택사항)
    const categoryBonus = 0; // 추후 직무와 카테고리 매핑 추가

    const totalScore = keywordScore + difficultyBonus + categoryBonus;

    return {
      ...course,
      score: totalScore,
      reason: `키워드 일치율: ${Math.round(keywordScore)}%`,
    };
  });

  // 2. 점수로 정렬 후 상위 N개 선택
  return coursesWithScores
    .sort((a, b) => b.score - a.score)
    .slice(0, topN);
}

// 모든 직무에 대한 추천 생성
export function generateAllRecommendations(
  jobs: Job[],
  courses: Course[],
  topN: number = 10
): Map<string, CourseWithScore[]> {
  const recommendations = new Map<string, CourseWithScore[]>();

  jobs.forEach(job => {
    const topRecommendations = generateRecommendations(job, courses, topN);
    recommendations.set(job.name, topRecommendations);
  });

  return recommendations;
}

// 추천 이유를 생성하는 헬퍼 함수
export function generateRecommendationReason(
  job: Job,
  course: Course,
  matchScore: number
): string {
  const scoreLevel = matchScore > 70 ? '매우 높음' : matchScore > 50 ? '높음' : '중간';

  const reasons = [
    `${job.name} 직무의 필수 기술인 "${extractKeywords(job.duties)[0]}"을(를) 배울 수 있습니다.`,
    `기초 수준의 과정으로 신입사원에게 적합합니다.`,
    `${course.description}`,
    `${course.targetAudience}`,
  ];

  return reasons
    .filter(r => r.trim())
    .slice(0, 2)
    .join(' ');
}

// 추천 결과를 Supabase 형식으로 변환
export function formatRecommendationsForDB(
  batchId: string,
  job: Job,
  courseRecommendations: CourseWithScore[],
  jobId: string
): any[] {
  return courseRecommendations.map((course, index) => ({
    batch_id: batchId,
    job_id: jobId,
    course_id: course.id,
    rank: index + 1,
    match_score: Math.round(course.score),
    recommendation_reason: generateRecommendationReason(job, course, course.score),
    html_output: null,
  }));
}
