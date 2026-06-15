import ExcelJS from 'exceljs';

interface RecommendationData {
  jobName: string;
  recommendations: {
    rank: number;
    courseName: string;
    instructor: string;
    category: string;
    difficulty: string;
    description: string;
    targetAudience: string;
    reason: string;
    score: number;
    url?: string;
  }[];
}

const BRAND_COLORS = {
  primary: '003478',
  accent: 'FF6B35',
  light: 'F5F5F5',
};

const DIFFICULTY_COLORS: Record<string, string> = {
  'Beginner': 'D4EDDA',
  'Intermediate': 'FFF3CD',
  'Advanced': 'F8D7DA',
};

// 엑셀 파일 생성
export async function generateExcelFile(
  allRecommendations: RecommendationData[]
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();

  // 요약 시트
  const summarySheet = workbook.addWorksheet('요약');
  summarySheet.columns = [
    { header: '직무명', key: 'jobName', width: 20 },
    { header: '추천 과정 수', key: 'courseCount', width: 15 },
    { header: '생성 일시', key: 'createdAt', width: 20 },
  ];

  // 헤더 스타일
  const headerRow = summarySheet.getRow(1);
  headerRow.fill = { type: 'solid', fgColor: { argb: BRAND_COLORS.primary } } as any;
  headerRow.font = { color: { argb: 'FFFFFFFF' }, bold: true, size: 11 } as any;
  headerRow.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true } as any;

  const now = new Date().toLocaleString('ko-KR');
  allRecommendations.forEach(rec => {
    summarySheet.addRow({
      jobName: rec.jobName,
      courseCount: rec.recommendations.length,
      createdAt: now,
    });
  });

  // 각 직무별 시트 생성
  allRecommendations.forEach((jobData, sheetIndex) => {
    const sanitizedJobName = jobData.jobName
      .replace(/[/\\?*\[\]]/g, '_')
      .substring(0, 31); // Excel 시트명 제한

    const sheet = workbook.addWorksheet(sanitizedJobName);

    sheet.columns = [
      { header: '순위', key: 'rank', width: 8 },
      { header: '과정명', key: 'courseName', width: 30 },
      { header: '강사', key: 'instructor', width: 18 },
      { header: '카테고리', key: 'category', width: 15 },
      { header: '난이도', key: 'difficulty', width: 12 },
      { header: '과정 개요', key: 'description', width: 40 },
      { header: '수강 권장', key: 'targetAudience', width: 30 },
      { header: '추천 이유', key: 'reason', width: 35 },
      { header: '일치도 (%)', key: 'score', width: 12 },
      { header: 'URL', key: 'url', width: 30 },
    ];

    // 헤더 스타일
    const sheetHeaderRow = sheet.getRow(1);
    sheetHeaderRow.fill = { type: 'solid', fgColor: { argb: BRAND_COLORS.primary } } as any;
    sheetHeaderRow.font = { color: { argb: 'FFFFFFFF' }, bold: true, size: 11 } as any;
    sheetHeaderRow.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true } as any;
    sheetHeaderRow.height = 30;

    // 데이터 추가
    jobData.recommendations.forEach((rec, rowIndex) => {
      const row = sheet.addRow({
        rank: rec.rank,
        courseName: rec.courseName,
        instructor: rec.instructor,
        category: rec.category,
        difficulty: rec.difficulty,
        description: rec.description,
        targetAudience: rec.targetAudience,
        reason: rec.reason,
        score: rec.score,
        url: rec.url || '',
      });

      // 난이도 컬러 적용
      const difficultyCell = row.getCell('difficulty');
      const bgColor = DIFFICULTY_COLORS[rec.difficulty];
      if (bgColor) {
        difficultyCell.fill = { type: 'solid', fgColor: { argb: bgColor } } as any;
      }

      // 점수에 따른 컬러
      const scoreCell = row.getCell('score');
      if (rec.score >= 70) {
        scoreCell.font = { color: { argb: '28a745' }, bold: true };
      } else if (rec.score >= 50) {
        scoreCell.font = { color: { argb: 'ffc107' }, bold: true };
      }

      // 텍스트 래핑
      row.eachCell({ includeEmpty: true }, (cell) => {
        cell.alignment = { vertical: 'top' as any, wrapText: true };
      });

      row.height = 60;
    });

    // URL 하이퍼링크 추가
    jobData.recommendations.forEach((rec, rowIndex) => {
      if (rec.url) {
        const cell = sheet.getCell(`J${rowIndex + 2}`);
        cell.value = {
          text: '수강하기',
          hyperlink: rec.url,
        };
        cell.font = { color: { argb: 'FF6B35' }, underline: true };
      }
    });

    // 열 너비 최적화
    sheet.columns.forEach(col => {
      if (col.width) {
        col.width = Math.min(col.width, 50);
      }
    });
  });

  // 버퍼로 변환
  const buffer = await workbook.xlsx.writeBuffer();
  return buffer as any;
}

// 다운로드용 파일명 생성
export function generateFileName(): string {
  const now = new Date();
  const dateStr = now
    .toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
    .replace(/\./g, '');

  return `추천과정_${dateStr}.xlsx`;
}
