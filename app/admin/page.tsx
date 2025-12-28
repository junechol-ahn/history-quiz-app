'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, Plus, Search, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Question } from '../types';

export default function AdminPage() {
  const router = useRouter();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // New Question Form State
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState<'O' | 'X'>('O');
  const [newExplanation, setNewExplanation] = useState('');

  const itemsPerPage = 10;

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const res = await fetch('/api/questions');
      const data = await res.json();
      setQuestions(data.reverse()); // Show newest first
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch questions');
      setLoading(false);
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: newQuestion,
          answer: newAnswer,
          explanation: newExplanation
        })
      });

      if (res.ok) {
        const added = await res.json();
        setQuestions([added, ...questions]);
        setNewQuestion('');
        setNewExplanation('');
        alert('문제가 추가되었습니다.');
      }
    } catch (error) {
      alert('추가 실패');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('정말 삭제하시겠습니까?')) return;

    try {
      const res = await fetch(`/api/questions?id=${id}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        setQuestions(questions.filter(q => q.id !== id));
      }
    } catch (error) {
      alert('삭제 실패');
    }
  };

  // Filter and Pagination
  const filteredQuestions = questions.filter(q => 
    q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (q.explanation && q.explanation.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalPages = Math.ceil(filteredQuestions.length / itemsPerPage);
  const currentQuestions = filteredQuestions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-500 w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800">문제 관리</h1>
          <button 
            onClick={() => router.push('/')}
            className="text-slate-600 hover:text-blue-600 font-medium"
          >
            ← 홈으로 돌아가기
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add Form */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 sticky top-8">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5" />
                새 문제 추가
              </h2>
              <form onSubmit={handleAddQuestion} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">질문 내용</label>
                  <textarea
                    required
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none h-32"
                    placeholder="질문을 입력하세요..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">정답</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="answer"
                        checked={newAnswer === 'O'}
                        onChange={() => setNewAnswer('O')}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span className="font-bold text-blue-600">O (맞음)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="answer"
                        checked={newAnswer === 'X'}
                        onChange={() => setNewAnswer('X')}
                        className="w-4 h-4 text-red-600"
                      />
                      <span className="font-bold text-red-600">X (틀림)</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">해설 (선택)</label>
                  <textarea
                    value={newExplanation}
                    onChange={(e) => setNewExplanation(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none h-24"
                    placeholder="해설을 입력하세요..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="animate-spin w-4 h-4" /> : '추가하기'}
                </button>
              </form>
            </div>
          </div>

          {/* List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center gap-2">
              <Search className="text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="질문 검색..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="w-full bg-transparent focus:outline-none"
              />
            </div>

            <div className="space-y-4">
              {currentQuestions.map((q) => (
                <div key={q.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-mono text-slate-400">ID: {q.id}</span>
                        <span className={clsx(
                          "px-2 py-0.5 rounded text-xs font-bold",
                          q.answer === 'O' ? "bg-blue-100 text-blue-700" : "bg-red-100 text-red-700"
                        )}>
                          {q.answer}
                        </span>
                      </div>
                      <h3 className="font-medium text-lg mb-2">{q.question}</h3>
                      {q.explanation && (
                        <p className="text-sm text-slate-500 bg-slate-50 p-3 rounded-lg">
                          💡 {q.explanation}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleDelete(q.id)}
                      className="text-slate-400 hover:text-red-500 transition p-2 hover:bg-red-50 rounded-full"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
              
              {currentQuestions.length === 0 && (
                <div className="text-center py-12 text-slate-500 bg-white rounded-xl border border-dashed border-slate-300">
                  검색 결과가 없습니다.
                </div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 py-4">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-full hover:bg-white disabled:opacity-50 transition"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-slate-600 font-medium">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-full hover:bg-white disabled:opacity-50 transition"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function clsx(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(' ');
}
