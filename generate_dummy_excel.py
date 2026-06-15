#!/usr/bin/env python3
"""
더미 데이터를 JSON에서 Excel로 변환하는 스크립트
사용법: python generate_dummy_excel.py
"""

import json
import os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from pathlib import Path

def load_json(filename):
    """JSON 파일 로드"""
    with open(filename, 'r', encoding='utf-8') as f:
        return json.load(f)

def create_jobs_excel(jobs_data, output_path='dummy_jobs.xlsx'):
    """직무 정보 Excel 파일 생성"""
    wb = Workbook()
    ws = wb.active
    ws.title = '직무정보'

    # 헤더
    headers = ['직무명', '담당 업무 및 세부 설명']
    ws.append(headers)

    # 헤더 스타일
    header_fill = PatternFill(start_color='003478', end_color='003478', fill_type='solid')
    header_font = Font(bold=True, color='FFFFFF', size=12)

    for cell in ws[1]:
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)

    # 데이터 입력
    for job in jobs_data:
        ws.append([job['name'], job['duties']])

    # 열 너비 설정
    ws.column_dimensions['A'].width = 20
    ws.column_dimensions['B'].width = 60

    # 모든 셀에 테두리 추가
    thin_border = Border(
        left=Side(style='thin'),
        right=Side(style='thin'),
        top=Side(style='thin'),
        bottom=Side(style='thin')
    )

    for row in ws.iter_rows(min_row=1, max_row=ws.max_row, min_col=1, max_col=2):
        for cell in row:
            cell.border = thin_border
            cell.alignment = Alignment(vertical='top', wrap_text=True)

    # 행 높이 설정
    ws.row_dimensions[1].height = 30
    for row in range(2, ws.max_row + 1):
        ws.row_dimensions[row].height = 40

    wb.save(output_path)
    print(f"✓ 직무 파일 생성 완료: {output_path}")

def create_courses_excel(courses_data, output_path='dummy_courses.xlsx'):
    """과정 풀 Excel 파일 생성"""
    wb = Workbook()
    ws = wb.active
    ws.title = '과정풀'

    # 헤더
    headers = [
        '과정ID',
        '과정명',
        '강사명',
        '카테고리',
        '난이도',
        '과정 개요',
        '핵심 키워드',
        '누가 좋아할지',
        'URL'
    ]
    ws.append(headers)

    # 헤더 스타일
    header_fill = PatternFill(start_color='003478', end_color='003478', fill_type='solid')
    header_font = Font(bold=True, color='FFFFFF', size=11)

    for cell in ws[1]:
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)

    # 난이도별 색상
    difficulty_colors = {
        'Beginner': 'D4EDDA',      # 녹색
        'Intermediate': 'FFF3CD',  # 노랑색
        'Advanced': 'F8D7DA'       # 빨간색
    }

    # 데이터 입력
    for course in courses_data:
        ws.append([
            course['course_id'],
            course['name'],
            course['instructor'],
            course['category'],
            course['difficulty'],
            course['description'],
            course['keywords'],
            course['target_audience'],
            f"https://udemy.com/course/{course['course_id'].lower()}/"
        ])

    # 열 너비 설정
    ws.column_dimensions['A'].width = 12
    ws.column_dimensions['B'].width = 30
    ws.column_dimensions['C'].width = 18
    ws.column_dimensions['D'].width = 15
    ws.column_dimensions['E'].width = 12
    ws.column_dimensions['F'].width = 35
    ws.column_dimensions['G'].width = 30
    ws.column_dimensions['H'].width = 25
    ws.column_dimensions['I'].width = 30

    # 모든 셀에 테두리 추가 및 난이도별 색상
    thin_border = Border(
        left=Side(style='thin'),
        right=Side(style='thin'),
        top=Side(style='thin'),
        bottom=Side(style='thin')
    )

    for row_idx, row in enumerate(ws.iter_rows(min_row=1, max_row=ws.max_row, min_col=1, max_col=9), start=1):
        for col_idx, cell in enumerate(row, start=1):
            cell.border = thin_border
            cell.alignment = Alignment(vertical='top', wrap_text=True)

            # 난이도 열에 색상 추가 (E 열)
            if col_idx == 5 and row_idx > 1:
                difficulty = cell.value
                if difficulty in difficulty_colors:
                    cell.fill = PatternFill(
                        start_color=difficulty_colors[difficulty],
                        end_color=difficulty_colors[difficulty],
                        fill_type='solid'
                    )
                    if difficulty == 'Advanced':
                        cell.font = Font(color='721C24', bold=True)
                    else:
                        cell.font = Font(bold=True)

    # 행 높이 설정
    ws.row_dimensions[1].height = 35
    for row in range(2, ws.max_row + 1):
        ws.row_dimensions[row].height = 50

    # 첫 번째 행 고정
    ws.freeze_panes = 'A2'

    wb.save(output_path)
    print(f"✓ 과정 파일 생성 완료: {output_path}")

def main():
    """메인 함수"""
    current_dir = Path(__file__).parent

    print("=" * 60)
    print("더미 데이터 Excel 변환 시작")
    print("=" * 60)

    try:
        # JSON 파일 로드
        jobs_file = current_dir / 'dummy_data_jobs.json'
        courses_file = current_dir / 'dummy_data_courses.json'

        if not jobs_file.exists():
            print(f"❌ 파일을 찾을 수 없습니다: {jobs_file}")
            return

        if not courses_file.exists():
            print(f"❌ 파일을 찾을 수 없습니다: {courses_file}")
            return

        print(f"\n📂 JSON 파일 로드 중...")
        jobs_data = load_json(jobs_file)
        courses_data = load_json(courses_file)

        print(f"   - 직무 데이터: {len(jobs_data)}개")
        print(f"   - 과정 데이터: {len(courses_data)}개")

        # Excel 파일 생성
        print(f"\n📝 Excel 파일 생성 중...")

        jobs_output = current_dir / 'dummy_jobs.xlsx'
        courses_output = current_dir / 'dummy_courses.xlsx'

        create_jobs_excel(jobs_data, jobs_output)
        create_courses_excel(courses_data, courses_output)

        print("\n" + "=" * 60)
        print("✅ 모든 파일이 성공적으로 생성되었습니다!")
        print("=" * 60)
        print(f"\n📁 생성된 파일:")
        print(f"   - {jobs_output}")
        print(f"   - {courses_output}")
        print(f"\n💡 팁: 이 파일들을 대시보드에 업로드하여 테스트할 수 있습니다.")

    except Exception as e:
        print(f"\n❌ 오류 발생: {e}")
        import traceback
        traceback.print_exc()

if __name__ == '__main__':
    main()
