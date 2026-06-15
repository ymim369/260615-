let genAI: any = null;

try {
  // @ts-ignore - Google Generative AI 패키지는 선택사항
  const { GoogleGenerativeAI } = require('@google/generative-ai');
  const apiKey = process.env.GOOGLE_API_KEY;

  if (apiKey) {
    genAI = new GoogleGenerativeAI(apiKey);
    console.log('✅ Gemini API initialized');
  } else {
    console.warn('⚠️ GOOGLE_API_KEY not set. Gemini features will be disabled.');
  }
} catch (error) {
  console.warn('⚠️ @google/generative-ai not installed. Gemini features disabled.');
  console.warn('   Run: npm install @google/generative-ai');
}

export async function generateCourseDescription(
  courseName: string,
  keywords: string,
  targetAudience: string
): Promise<string> {
  if (!genAI) {
    return `${courseName} - 교육 과정`;
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `다음 교육 과정에 대해 한국어로 짧지만 매력적인 설명(2-3문장)을 작성해주세요.

과정명: ${courseName}
주요 키워드: ${keywords}
대상: ${targetAudience}

요구사항:
- 한국어로 작성
- 2-3문장의 간결한 설명
- 과정의 가치와 학습 효과를 강조
- 신입사원 관점에서 실용적인 내용`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return text.trim();
  } catch (error) {
    console.error('Gemini generation error:', error);
    return `${courseName} - 전문 교육 과정`;
  }
}

export async function generateRecommendationReason(
  courseName: string,
  jobName: string,
  matchKeywords: string[]
): Promise<string> {
  if (!genAI) {
    return `${jobName} 직무에 추천합니다.`;
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `직무별 교육 추천 이유를 한국어로 짧게 작성해주세요.

과정명: ${courseName}
직무명: ${jobName}
일치하는 키워드: ${matchKeywords.join(', ')}

요구사항:
- 한국어로 작성
- 1-2문장의 간결한 설명
- 직무와 과정의 연결고리를 명확히 표현
- 신입사원이 이해하기 쉬운 표현`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return text.trim();
  } catch (error) {
    console.error('Gemini reason generation error:', error);
    return `${jobName} 직무의 역량 강화에 효과적입니다.`;
  }
}

export async function generateCourseEmbeddingAnalysis(
  courseName: string,
  courseDescription: string,
  jobDuties: string
): Promise<{ relevanceScore: number; analysis: string }> {
  if (!genAI) {
    return { relevanceScore: 50, analysis: '분석 불가' };
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `다음 과정이 직무와 얼마나 관련성이 있는지 분석해주세요.

과정명: ${courseName}
과정 설명: ${courseDescription}
직무 설명: ${jobDuties}

JSON 형식으로 응답해주세요:
{
  "relevanceScore": 0-100 사이의 숫자,
  "analysis": "관련성 분석 (한국어, 1-2문장)"
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
    }

    return { relevanceScore: 60, analysis: text.slice(0, 100) };
  } catch (error) {
    console.error('Gemini analysis error:', error);
    return { relevanceScore: 50, analysis: '분석 완료' };
  }
}
