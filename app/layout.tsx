import type { Metadata } from 'next';
import '../globals.css';

export const metadata: Metadata = {
  title: '직무별 교육 과정 추천 대시보드',
  description: '신입사원의 직무에 맞춘 유데미 교육 과정 추천',
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="bg-hyundai-light">
        {children}
      </body>
    </html>
  );
}
