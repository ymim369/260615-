import * as XLSX from 'xlsx';
import { Job, Course } from './types';

export interface ParsedJobsData {
  jobs: Job[];
  errors: string[];
}

export interface ParsedCoursesData {
  courses: Course[];
  errors: string[];
}

export async function parseJobsFile(file: File): Promise<ParsedJobsData> {
  const errors: string[] = [];
  const jobs: Job[] = [];

  try {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });

    if (!workbook.SheetNames.length) {
      errors.push('엑셀 파일에 시트가 없습니다');
      return { jobs, errors };
    }

    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(worksheet);

    if (!data.length) {
      errors.push('데이터가 없습니다');
      return { jobs, errors };
    }

    const seenNames = new Set<string>();

    data.forEach((row: any, index: number) => {
      const rowNum = index + 2; // 헤더 다음부터

      // 컬럼명 유연하게 처리
      const nameValue = row['직무명'] || row['Job'] || row['직무'] || Object.values(row)[0];
      const dutiesValue = row['담당 업무 및 세부 설명'] || row['Duties'] || row['업무'] || Object.values(row)[1];

      if (!nameValue) {
        errors.push(`${rowNum}번 행: 직무명이 없습니다`);
        return;
      }

      if (!dutiesValue) {
        errors.push(`${rowNum}번 행: 담당 업무가 없습니다`);
        return;
      }

      const name = String(nameValue).trim();
      const duties = String(dutiesValue).trim();

      // 중복 확인
      if (seenNames.has(name)) {
        errors.push(`${rowNum}번 행: 중복된 직무명입니다 (${name})`);
        return;
      }

      seenNames.add(name);

      // 데이터 유효성 검사
      if (name.length > 255) {
        errors.push(`${rowNum}번 행: 직무명이 너무 깁니다 (최대 255자)`);
        return;
      }

      // 키워드 추출 (공백과 쉼표로 분리)
      const keywords = duties
        .split(/[,\s]+/)
        .filter(k => k.length > 1)
        .slice(0, 20); // 최대 20개 키워드

      jobs.push({
        name,
        duties,
        keywords,
      });
    });

    if (jobs.length === 0 && errors.length === 0) {
      errors.push('유효한 데이터를 찾을 수 없습니다');
    }

    return { jobs, errors };
  } catch (error) {
    errors.push(`파일 파싱 오류: ${error instanceof Error ? error.message : 'Unknown error'}`);
    return { jobs, errors };
  }
}

export async function parseCoursesFile(file: File): Promise<ParsedCoursesData> {
  const errors: string[] = [];
  const courses: Course[] = [];

  try {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });

    if (!workbook.SheetNames.length) {
      errors.push('엑셀 파일에 시트가 없습니다');
      return { courses, errors };
    }

    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(worksheet);

    if (!data.length) {
      errors.push('데이터가 없습니다');
      return { courses, errors };
    }

    const validDifficulties = ['Beginner', 'Intermediate', 'Advanced'];

    data.forEach((row: any, index: number) => {
      const rowNum = index + 2;

      // 컬럼 매핑 (유연하게 처리)
      const courseId = String(row['과정ID'] || row['CourseID'] || row['ID'] || '').trim();
      const name = String(row['과정명'] || row['Course Name'] || row['Name'] || '').trim();
      const instructor = String(row['강사명'] || row['Instructor'] || '').trim();
      const category = String(row['카테고리'] || row['Category'] || '').trim();
      const difficulty = String(row['난이도'] || row['Difficulty'] || '').trim();
      const description = String(row['과정 개요'] || row['Description'] || '').trim();
      const keywords = String(row['핵심 키워드'] || row['Keywords'] || '').trim();
      const targetAudience = String(row['누가 좋아할지'] || row['Target Audience'] || '').trim();
      const url = String(row['URL'] || row['Url'] || '').trim();

      // 필수 필드 검증
      if (!name) {
        errors.push(`${rowNum}번 행: 과정명이 없습니다`);
        return;
      }

      if (!category) {
        errors.push(`${rowNum}번 행: 카테고리가 없습니다`);
        return;
      }

      if (!difficulty) {
        errors.push(`${rowNum}번 행: 난이도가 없습니다`);
        return;
      }

      // 난이도 유효성 검사
      if (!validDifficulties.includes(difficulty)) {
        errors.push(
          `${rowNum}번 행: 유효하지 않은 난이도입니다 (${difficulty}). 허용: ${validDifficulties.join(', ')}`
        );
        return;
      }

      // 길이 검증
      if (name.length > 255) {
        errors.push(`${rowNum}번 행: 과정명이 너무 깁니다`);
        return;
      }

      courses.push({
        courseId: courseId || `course_${Date.now()}_${index}`,
        name,
        instructor,
        category,
        difficulty: difficulty as 'Beginner' | 'Intermediate' | 'Advanced',
        description,
        keywords,
        targetAudience,
        url: url || undefined,
      });
    });

    if (courses.length === 0 && errors.length === 0) {
      errors.push('유효한 데이터를 찾을 수 없습니다');
    }

    // 최소 50개 과정 권장
    if (courses.length < 50) {
      errors.push(`경고: 과정이 ${courses.length}개만 있습니다. 최소 50개 이상 권장됩니다`);
    }

    return { courses, errors };
  } catch (error) {
    errors.push(`파일 파싱 오류: ${error instanceof Error ? error.message : 'Unknown error'}`);
    return { courses, errors };
  }
}

export function validateParsedData(
  jobsData: ParsedJobsData,
  coursesData: ParsedCoursesData
): { isValid: boolean; allErrors: string[] } {
  const allErrors = [...jobsData.errors, ...coursesData.errors];

  // 경고는 제외하고 실제 에러만 확인
  const criticalErrors = allErrors.filter(e => !e.startsWith('경고:'));

  return {
    isValid: criticalErrors.length === 0 && jobsData.jobs.length > 0 && coursesData.courses.length > 0,
    allErrors,
  };
}
