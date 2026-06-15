import { Job, Course } from './types';

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

interface ValidationResult {
  score: number;
  reason: string;
  recommended: boolean;
}

export async function validateRecommendationWithClaude(
  job: Job,
  course: Course,
  initialScore: number
): Promise<ValidationResult> {
  if (!ANTHROPIC_API_KEY) {
    console.warn('ANTHROPIC_API_KEY not set, using initial score');
    return {
      score: initialScore,
      reason: '키워드 매칭 기반 추천',
      recommended: initialScore > 40,
    };
  }

  try {
    const prompt = `You are an expert in learning path recommendations.
Evaluate if the following course is suitable for someone in the given job role.

Job Role: ${job.name}
Job Responsibilities: ${job.duties}

Course Details:
- Title: ${course.name}
- Instructor: ${course.instructor}
- Category: ${course.category}
- Level: ${course.difficulty}
- Description: ${course.description}
- Keywords: ${course.keywords}
- Target Audience: ${course.targetAudience}

Please respond in JSON format with:
{
  "score": <number from 0-100>,
  "reason": "<brief reason in Korean, max 100 characters>",
  "recommended": <boolean>
}

Consider:
1. Relevance to the job role (40%)
2. Appropriate difficulty level for a beginner (30%)
3. Practical applicability (30%)

Respond ONLY with valid JSON, no additional text.`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 500,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Claude API error:', errorData);
      return {
        score: initialScore,
        reason: '검증 실패, 초기 점수 사용',
        recommended: initialScore > 40,
      };
    }

    const data = await response.json();
    const content = data.content[0]?.text || '';

    // JSON 파싱
    try {
      const result = JSON.parse(content);
      return {
        score: Math.min(100, Math.max(0, result.score || initialScore)),
        reason: result.reason || '검증 완료',
        recommended: result.recommended !== false,
      };
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      return {
        score: initialScore,
        reason: '파싱 오류, 초기 점수 사용',
        recommended: initialScore > 40,
      };
    }
  } catch (error) {
    console.error('Claude validation error:', error);
    return {
      score: initialScore,
      reason: '오류 발생, 초기 점수 사용',
      recommended: initialScore > 40,
    };
  }
}

// 배치 검증 (여러 추천을 한번에 검증)
export async function validateRecommendationsWithClaude(
  job: Job,
  courses: Course[],
  scores: number[]
): Promise<ValidationResult[]> {
  // API 요청 수를 제한하기 위해 상위 N개만 검증
  const topN = Math.min(10, courses.length);

  const validationPromises = courses.slice(0, topN).map((course, index) =>
    validateRecommendationWithClaude(job, course, scores[index])
  );

  const results = await Promise.all(validationPromises);

  // 나머지는 초기 점수 사용
  const remainingResults = courses.slice(topN).map((_, index) => ({
    score: scores[topN + index],
    reason: '키워드 매칭 기반',
    recommended: scores[topN + index] > 40,
  }));

  return [...results, ...remainingResults];
}
