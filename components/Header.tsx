export default function Header() {
  return (
    <header className="bg-hyundai-blue text-white shadow-md">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">직무별 교육 과정 추천</h1>
            <p className="text-blue-100 mt-2">신입사원을 위한 맞춤형 학습 경로</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-blue-100">현대오토에버</div>
          </div>
        </div>
      </div>
    </header>
  );
}
