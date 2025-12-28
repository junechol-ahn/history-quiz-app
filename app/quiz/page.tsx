'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ArrowRight, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface Question {
  id: number;
  question: string;
  answer: 'O' | 'X';
  explanation: string | null;
}

export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export default function QuizPage() {
  const router = useRouter();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedAnswer, setSelectedAnswer] = useState<'O' | 'X' | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    fetch('/api/quiz')
      .then((res) => res.json())
      .then((data) => {
        setQuestions(data);
        setLoading(false);
      })
      .catch((err) => console.error(err));
  }, []);

  const handleAnswer = (answer: 'O' | 'X') => {
    if (showExplanation) return;

    setSelectedAnswer(answer);
    setShowExplanation(true);

    if (answer === questions[currentIndex].answer) {
      setScore((prev) => prev + 10);
    }
  };

  const handleNext = () => {
    if (currentIndex < 9) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      setFinished(true);
    }
  };

  const restartQuiz = () => {
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
      </div>
    );
  }

  if (finished) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-800 rounded-2xl p-8 shadow-2xl text-center space-y-6">
          <h2 className="text-3xl font-bold text-white">퀴즈 종료!</h2>
          <div className="py-8">
            <span className="text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500">
              {score}점
            </span>
          </div>
          <p className="text-slate-400">
            총 10문제 중 {score / 10}문제를 맞추셨습니다.
          </p>
          <div className="flex gap-4 justify-center pt-4">
            <button
              onClick={restartQuiz}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold transition"
            >
              다시 풀기
            </button>
            <button
              onClick={() => router.push('/')}
              className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-semibold transition"
            >
              홈으로
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  if (!currentQuestion) return null;

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="flex justify-between items-center mb-6 text-slate-400">
          <span className="text-lg font-medium">Question {currentIndex + 1}/10</span>
          <span className="text-sm font-medium bg-slate-800 px-3 py-1 rounded-full">{score}점</span>
        </div>

        <div className="bg-slate-800 rounded-2xl p-8 shadow-xl min-h-[300px] flex flex-col justify-between">
          <h2 className="text-2xl font-bold text-white leading-relaxed mb-8">
            {currentQuestion.question}
          </h2>

          {!showExplanation ? (

            <div className="grid grid-cols-2 gap-8">
              <button
                onClick={() => handleAnswer('O')}
                className="group flex flex-col items-center justify-center transition-transform hover:scale-110 active:scale-95 duration-300"
              >
                 <Image 
                   src="/images/o_button.png" 
                   alt="O Button" 
                   width={192}
                   height={192}
                   className="drop-shadow-2xl"
                 />
              </button>
              <button
                onClick={() => handleAnswer('X')}
                className="group flex flex-col items-center justify-center transition-transform hover:scale-110 active:scale-95 duration-300"
              >
                 <Image 
                   src="/images/x_button.png" 
                   alt="X Button" 
                   width={192}
                   height={192}
                   className="drop-shadow-2xl"
                 />
              </button>
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className={cn(
                "p-4 rounded-xl border-l-4",
                selectedAnswer === currentQuestion.answer 
                  ? "bg-teal-900/30 border-teal-500 text-teal-200" 
                  : "bg-red-900/30 border-red-500 text-red-200"
              )}>
                <div className="flex items-center gap-3 mb-2">
                  {selectedAnswer === currentQuestion.answer ? (
                    <CheckCircle className="w-6 h-6" />
                  ) : (
                    <XCircle className="w-6 h-6" />
                  )}
                  <span className="font-bold text-lg">
                    {selectedAnswer === currentQuestion.answer ? '정답입니다!' : '오답입니다.'}
                  </span>
                </div>
                <p>정답: <span className="font-bold">{currentQuestion.answer}</span></p>
                {currentQuestion.explanation && (
                  <p className="mt-2 text-sm opacity-90">{currentQuestion.explanation}</p>
                )}
              </div>

              <button
                onClick={handleNext}
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition"
              >
                {currentIndex === 9 ? '결과 보기' : '다음 문제'}
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
