interface Recommendation {
  rank: number;
  course: {
    name: string;
    instructor: string;
    category: string;
    difficulty: string;
    description: string;
    target_audience: string;
    url?: string;
  };
  recommendation_reason: string;
  match_score: number;
}

interface JobRecommendations {
  jobName: string;
  recommendations: Recommendation[];
}

const BRAND_COLORS = {
  primary: '#003478',
  accent: '#FF6B35',
  light: '#F5F5F5',
  text: '#333333',
  border: '#DDDDDD',
  success: '#28a745',
  warning: '#ffc107',
};

// 난이도별 배지 색상
function getDifficultyColor(difficulty: string): string {
  switch (difficulty) {
    case 'Beginner':
      return '#d4edda';
    case 'Intermediate':
      return '#fff3cd';
    case 'Advanced':
      return '#f8d7da';
    default:
      return '#e9ecef';
  }
}

function getDifficultyTextColor(difficulty: string): string {
  switch (difficulty) {
    case 'Beginner':
      return '#155724';
    case 'Intermediate':
      return '#856404';
    case 'Advanced':
      return '#721c24';
    default:
      return '#383d41';
  }
}

// 메일용 HTML 템플릿 생성
export function generateEmailTemplate(
  jobName: string,
  recommendations: Recommendation[],
  companyName: string = '현대오토에버'
): string {
  const recommendationRows = recommendations
    .map(
      (rec) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid ${BRAND_COLORS.border}; text-align: center; font-weight: bold; color: ${BRAND_COLORS.primary};">
        #${rec.rank}
      </td>
      <td style="padding: 12px; border-bottom: 1px solid ${BRAND_COLORS.border};">
        <strong style="font-size: 16px; color: ${BRAND_COLORS.text};">${rec.course.name}</strong>
        <div style="margin-top: 4px; font-size: 13px; color: #666;">
          강사: ${rec.course.instructor}
        </div>
      </td>
      <td style="padding: 12px; border-bottom: 1px solid ${BRAND_COLORS.border}; text-align: center;">
        <span style="display: inline-block; padding: 4px 8px; background-color: ${getDifficultyColor(
          rec.course.difficulty
        )}; color: ${getDifficultyTextColor(rec.course.difficulty)}; border-radius: 4px; font-size: 12px; font-weight: bold;">
          ${rec.course.difficulty}
        </span>
      </td>
    </tr>
    <tr>
      <td colspan="3" style="padding: 12px; background-color: #f9f9f9; border-bottom: 1px solid ${BRAND_COLORS.border};">
        <div style="margin-bottom: 8px;">
          <strong style="color: ${BRAND_COLORS.primary};">과정 개요</strong>
          <div style="margin-top: 4px; color: #666; font-size: 13px;">${rec.course.description}</div>
        </div>
        <div style="margin-bottom: 8px;">
          <strong style="color: ${BRAND_COLORS.primary};">수강 권장</strong>
          <div style="margin-top: 4px; color: #666; font-size: 13px;">${rec.course.target_audience}</div>
        </div>
        <div style="margin-bottom: 8px;">
          <strong style="color: ${BRAND_COLORS.primary};">추천 이유</strong>
          <div style="margin-top: 4px; color: #666; font-size: 13px;">${rec.recommendation_reason}</div>
        </div>
        <div style="margin-top: 12px;">
          <a href="${rec.course.url || '#'}" style="display: inline-block; padding: 8px 16px; background-color: ${BRAND_COLORS.accent}; color: white; text-decoration: none; border-radius: 4px; font-weight: bold; font-size: 13px;">
            지금 수강하기
          </a>
        </div>
      </td>
    </tr>
  `
    )
    .join('');

  return `
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${jobName} - 학습 경로</title>
</head>
<body style="font-family: 'Noto Sans KR', 'Segoe UI', sans-serif; line-height: 1.6; margin: 0; padding: 0; background-color: ${BRAND_COLORS.light};">
  <table width="100%" style="background-color: ${BRAND_COLORS.light}; padding: 20px 0;">
    <tr>
      <td align="center">
        <!-- 메인 컨테이너 -->
        <table width="600" style="max-width: 600px; background-color: white; border-collapse: collapse; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <!-- 헤더 -->
          <tr style="background-color: ${BRAND_COLORS.primary};">
            <td style="padding: 32px 24px; text-align: center; color: white;">
              <h1 style="margin: 0 0 8px 0; font-size: 28px; font-weight: bold;">${jobName}</h1>
              <p style="margin: 0; font-size: 14px; opacity: 0.9;">신입사원을 위한 맞춤형 학습 경로</p>
            </td>
          </tr>

          <!-- 소개 -->
          <tr>
            <td style="padding: 24px;">
              <p style="margin: 0 0 16px 0; font-size: 14px; color: ${BRAND_COLORS.text};">
                안녕하세요! 이 가이드는 <strong>${jobName}</strong> 직무에 필요한 핵심 기술을 빠르게 습득할 수 있도록 엄선된 유데미(Udemy) 과정 10개를 추천합니다.
              </p>
              <p style="margin: 0; font-size: 14px; color: ${BRAND_COLORS.text};">
                각 과정은 기초부터 시작하므로, 프로그래밍 경험이 없으신 분도 충분히 따라가실 수 있습니다. 모든 과정은 온디맨드 방식으로 자신의 속도에 맞춰 학습할 수 있습니다.
              </p>
            </td>
          </tr>

          <!-- 추천 목록 -->
          <tr>
            <td style="padding: 24px;">
              <h2 style="margin: 0 0 16px 0; font-size: 18px; color: ${BRAND_COLORS.primary}; border-bottom: 2px solid ${BRAND_COLORS.accent}; padding-bottom: 8px;">
                추천 과정 TOP 10
              </h2>
              <table width="100%" style="border-collapse: collapse;">
                ${recommendationRows}
              </table>
            </td>
          </tr>

          <!-- 푸터 -->
          <tr style="background-color: ${BRAND_COLORS.light};">
            <td style="padding: 24px; text-align: center; border-top: 1px solid ${BRAND_COLORS.border};">
              <p style="margin: 0 0 8px 0; font-size: 12px; color: #999;">
                <strong>현대오토에버</strong> · 신입사원 교육 프로그램
              </p>
              <p style="margin: 0; font-size: 12px; color: #999;">
                문의: HR팀 · education@hyundai.com
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

// 대시보드용 HTML 생성
export function generateDashboardHTML(
  allRecommendations: JobRecommendations[],
  batchId: string
): string {
  const tabs = allRecommendations
    .map(
      (job, idx) => `
    <div class="tab-pane fade ${idx === 0 ? 'show active' : ''}" id="job-${idx}" role="tabpanel">
      <div class="job-recommendations">
        ${job.recommendations
          .map(
            (rec) => `
          <div class="recommendation-card">
            <div class="card-header">
              <div class="rank-badge">#${rec.rank}</div>
              <div class="card-title">
                <h3>${rec.course.name}</h3>
                <p class="instructor">${rec.course.instructor}</p>
              </div>
              <div class="difficulty-badge" style="background-color: ${getDifficultyColor(rec.course.difficulty)}; color: ${getDifficultyTextColor(rec.course.difficulty)};">
                ${rec.course.difficulty}
              </div>
            </div>
            <div class="card-body">
              <div class="info-section">
                <label>과정 개요</label>
                <p>${rec.course.description}</p>
              </div>
              <div class="info-section">
                <label>수강 권장</label>
                <p>${rec.course.target_audience}</p>
              </div>
              <div class="info-section">
                <label>추천 이유</label>
                <p>${rec.recommendation_reason}</p>
              </div>
              <div class="match-score">일치도: ${rec.match_score}%</div>
            </div>
            <div class="card-footer">
              <a href="${rec.course.url || '#'}" target="_blank" class="btn-primary">수강하기</a>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `
    )
    .join('');

  const tabButtons = allRecommendations
    .map(
      (job, idx) => `
    <button class="nav-link ${idx === 0 ? 'active' : ''}" id="job-${idx}-tab" data-toggle="tab" href="#job-${idx}">
      ${job.jobName}
    </button>
  `
    )
    .join('');

  return `
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>직무별 교육 과정 추천 대시보드</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Noto Sans KR', sans-serif; background-color: #f5f5f5; padding: 20px; }
    .container { max-width: 1200px; margin: 0 auto; background-color: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); overflow: hidden; }
    .header { background: linear-gradient(135deg, #003478 0%, #002050 100%); color: white; padding: 40px 20px; text-align: center; }
    .header h1 { font-size: 32px; margin-bottom: 8px; }
    .header p { font-size: 16px; opacity: 0.9; }
    .tabs { display: flex; flex-wrap: wrap; border-bottom: 2px solid #ddd; }
    .nav-link { flex: 1; padding: 16px; border: none; background: none; cursor: pointer; font-size: 14px; color: #666; border-bottom: 3px solid transparent; transition: all 0.3s; }
    .nav-link.active { background-color: #f9f9f9; color: #003478; border-bottom-color: #FF6B35; font-weight: bold; }
    .tab-content { padding: 20px; }
    .recommendation-card { background: white; border: 1px solid #ddd; border-radius: 6px; margin-bottom: 16px; overflow: hidden; }
    .card-header { display: flex; align-items: center; padding: 16px; background-color: #f9f9f9; border-bottom: 1px solid #ddd; gap: 16px; }
    .rank-badge { background-color: #003478; color: white; padding: 8px 12px; border-radius: 4px; font-weight: bold; min-width: 40px; text-align: center; }
    .card-title h3 { margin: 0 0 4px 0; font-size: 18px; color: #333; }
    .instructor { margin: 0; font-size: 13px; color: #666; }
    .difficulty-badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
    .card-body { padding: 16px; }
    .info-section { margin-bottom: 12px; }
    .info-section label { display: block; font-weight: bold; color: #003478; margin-bottom: 4px; font-size: 12px; }
    .info-section p { margin: 0; color: #666; font-size: 13px; line-height: 1.5; }
    .match-score { margin-top: 12px; padding: 8px; background-color: #f0f0f0; border-radius: 4px; font-size: 12px; color: #333; }
    .card-footer { padding: 12px 16px; background-color: #f9f9f9; border-top: 1px solid #ddd; }
    .btn-primary { display: inline-block; padding: 8px 16px; background-color: #FF6B35; color: white; text-decoration: none; border-radius: 4px; font-weight: bold; font-size: 13px; transition: background-color 0.3s; }
    .btn-primary:hover { background-color: #e55a25; }
    .footer { text-align: center; padding: 20px; color: #999; font-size: 12px; border-top: 1px solid #ddd; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎓 직무별 교육 과정 추천</h1>
      <p>신입사원을 위한 맞춤형 학습 경로</p>
      <p style="margin-top: 12px; font-size: 12px; opacity: 0.8;">배치 ID: ${batchId}</p>
    </div>

    <div class="tabs">
      ${tabButtons}
    </div>

    <div class="tab-content">
      ${tabs}
    </div>

    <div class="footer">
      <p><strong>현대오토에버</strong> · 신입사원 교육 프로그램</p>
      <p>생성일시: ${new Date().toLocaleString('ko-KR')}</p>
    </div>
  </div>
</body>
</html>
  `.trim();
}
