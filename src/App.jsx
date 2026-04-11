import React, { useEffect, useState } from 'react';
import Flashcard from './components/Flashcard';
import Quiz from './components/Quiz';
import { buildQuizQuestions, fetchVocabulary, shuffleArray } from './utils/dataFetcher';

const CSV_DATA_URL = import.meta.env.VITE_CSV_URL || import.meta.env.CSV_URL || '';

export default function App() {
  const [rawVocabulary, setRawVocabulary] = useState([]);
  const [vocabularyData, setVocabularyData] = useState([]);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mode, setMode] = useState('quiz');
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [isComplete, setIsComplete] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [csvUrl, setCsvUrl] = useState(CSV_DATA_URL);
  const [pendingUrl, setPendingUrl] = useState(CSV_DATA_URL);

  useEffect(() => {
    if (!CSV_DATA_URL) {
      setIsLoading(false);
      return;
    }
    loadFromUrl(CSV_DATA_URL);
  }, []);

  const loadFromUrl = (url) => {
    if (!url) return;
    setIsLoading(true);
    setError(null);
    fetchVocabulary(url)
      .then(data => {
        setRawVocabulary(data);
        initializeSession(data);
        setCsvUrl(url);
        setPendingUrl(url);
      })
      .catch(err => {
        setError(err.message || 'Không thể tải dữ liệu.');
      })
      .finally(() => setIsLoading(false));
  };

  const initializeSession = (data) => {
    const shuffled = shuffleArray(data);
    setVocabularyData(shuffled);
    setQuizQuestions(buildQuizQuestions(shuffled));
    setCurrentIndex(0);
    setScore(0);
    setFeedback(null);
    setIsComplete(false);
  };

  const resetStudy = () => {
    initializeSession(rawVocabulary.length ? rawVocabulary : vocabularyData);
  };

  const transitionToIndex = (nextIndex, onFinish) => {
    setIsTransitioning(true);
    setTimeout(() => {
      if (typeof onFinish === 'function') {
        onFinish();
      } else {
        setCurrentIndex(nextIndex);
      }
    }, 180);
    setTimeout(() => {
      setIsTransitioning(false);
    }, 360);
  };

  const goNext = () => {
    const total = mode === 'quiz' ? quizQuestions.length : vocabularyData.length;
    if (currentIndex >= total - 1) {
      transitionToIndex(currentIndex, () => setIsComplete(true));
      return;
    }
    transitionToIndex(currentIndex + 1);
  };

  const handleSelectOption = (option) => {
    if (feedback || isComplete) return;
    const current = quizQuestions[currentIndex];
    const correct = option === current.answer;
    setFeedback({ correct, selected: option });
    if (correct) {
      setScore(prev => prev + 1);
    }
    setTimeout(() => {
      setFeedback(null);
      goNext();
    }, 900);
  };

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setFeedback(null);
  };

  const handleLoadClick = () => {
    const trimmed = pendingUrl.trim();
    if (!trimmed) {
      setError('Vui lòng nhập link CSV của Google Sheets.');
      return;
    }
    loadFromUrl(trimmed);
  };

  const totalQuestions = mode === 'quiz' ? quizQuestions.length : vocabularyData.length;
  const currentQuiz = quizQuestions[currentIndex];
  const currentCard = vocabularyData[currentIndex];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-emerald-50 px-4 py-10 text-slate-900">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <header className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white/70 p-6 shadow-sm backdrop-blur">
          <div className="flex flex-col gap-2">
            <p className="text-xs uppercase tracking-[0.2em] text-emerald-500">Vocabulary Trainer</p>
            <h1 className="text-3xl font-bold tracking-tight">Học từ vựng từ Google Sheets</h1>
            <p className="text-sm text-slate-600">Tập trung, tối giản và mượt mà như một buổi học nhỏ.</p>
          </div>

          {!csvUrl && (
            <div className="flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
              <p className="text-sm font-semibold text-emerald-700">Nhập link CSV Google Sheets</p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  value={pendingUrl}
                  onChange={(e) => setPendingUrl(e.target.value)}
                  placeholder="https://docs.google.com/spreadsheets/d/.../pub?output=csv"
                  className="w-full rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm focus:border-emerald-300 focus:outline-none"
                />
                <button
                  onClick={handleLoadClick}
                  className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-emerald-600"
                >
                  Tải dữ liệu
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-full border border-slate-200 bg-white p-1 shadow-inner">
              <button
                onClick={() => handleModeChange('quiz')}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${mode === 'quiz' ? 'bg-emerald-500 text-white shadow' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Quiz
              </button>
              <button
                onClick={() => handleModeChange('flashcard')}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${mode === 'flashcard' ? 'bg-emerald-500 text-white shadow' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Flashcard
              </button>
            </div>

            <button
              onClick={resetStudy}
              className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:-translate-y-0.5 hover:bg-emerald-100"
            >
              Học từ mới
            </button>
          </div>
        </header>

        <main className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-lg backdrop-blur">
          {isLoading && (
            <p className="text-center text-slate-500">Đang tải dữ liệu...</p>
          )}

          {!isLoading && error && (
            <p className="text-center text-rose-500">{error}</p>
          )}

          {!isLoading && !error && totalQuestions === 0 && (
            <p className="text-center text-slate-500">Chưa có dữ liệu từ vựng.</p>
          )}

          {!isLoading && !error && !isComplete && totalQuestions > 0 && mode === 'quiz' && (
            <Quiz
              question={currentQuiz?.question}
              options={currentQuiz?.options || []}
              answer={currentQuiz?.answer}
              currentIndex={currentIndex}
              total={totalQuestions}
              score={score}
              feedback={feedback}
              onSelect={handleSelectOption}
              disabled={!!feedback}
              isTransitioning={isTransitioning}
            />
          )}

          {!isLoading && !error && !isComplete && totalQuestions > 0 && mode === 'flashcard' && (
            <Flashcard
              key={`${mode}-${currentIndex}`}
              question={currentCard?.english}
              answer={currentCard?.vietnamese}
              onNext={goNext}
              isTransitioning={isTransitioning}
            />
          )}

          {!isLoading && !error && isComplete && (
            <div className="flex flex-col items-center gap-4 text-center">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-500">Hoàn tất</p>
              <h2 className="text-2xl font-semibold">Bạn đã hoàn thành buổi học!</h2>
              {mode === 'quiz' && (
                <p className="text-slate-600">Điểm của bạn: {score}/{quizQuestions.length}</p>
              )}
              <button
                onClick={resetStudy}
                className="rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-emerald-600"
              >
                Học lại
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
