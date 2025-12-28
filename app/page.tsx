import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-8">
        <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500 mb-2">
          한국사 퀴즈
        </h1>
        <p className="text-slate-400 text-lg">
          역사 지식을 테스트해보세요.<br />
          10개의 랜덤 문제가 출제됩니다.
        </p>

        <div className="pt-8">
          <Link 
            href="/quiz"
            className="inline-block w-full py-4 px-8 rounded-full bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-400 hover:to-blue-500 text-white font-bold text-xl shadow-lg transform transition hover:scale-105 active:scale-95"
          >
            퀴즈 시작하기
          </Link>
        </div>


      </div>
    </div>
  );
}
