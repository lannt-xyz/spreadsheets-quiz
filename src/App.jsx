import React, { useEffect, useState } from 'react';
import Quiz from './components/Quiz';
import Flashcard from './components/Flashcard';
import { buildQuizQuestions, fetchVocabulary, shuffleArray } from './utils/dataFetcher';

const CSV_DATA_URL = '';
const TELEGRAM_BOT_TOKEN = import.meta.env.VITE_TELEGRAM_BOT_TOKEN || '';
const STORAGE_KEYS = {
  csvUrl: 'settings_csv_url',
  chatId: 'settings_parent_chat_id',
  quizCount: 'settings_quiz_count'
};

export default function App() {
  const [rawVocabulary, setRawVocabulary] = useState([]);
  const [vocabularyData, setVocabularyData] = useState([]);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mode, setMode] = useState('settings');
  const [learnView, setLearnView] = useState('flashcard');
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [isComplete, setIsComplete] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [csvUrl, setCsvUrl] = useState('');
  const [parentChatId, setParentChatId] = useState('');
  const [quizCount, setQuizCount] = useState(0);
  const [pendingCsvUrl, setPendingCsvUrl] = useState('');
  const [pendingChatId, setPendingChatId] = useState('');
  const [pendingQuizCount, setPendingQuizCount] = useState('');
  const [settingsNotice, setSettingsNotice] = useState('');
  const [quizResponses, setQuizResponses] = useState([]);
  const [reportStatus, setReportStatus] = useState({ state: 'idle', message: '' });
  const [hasAutoSent, setHasAutoSent] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [flashIndex, setFlashIndex] = useState(0);

  useEffect(() => {
    try {
      const storedCsv = localStorage.getItem(STORAGE_KEYS.csvUrl);
      const storedChat = localStorage.getItem(STORAGE_KEYS.chatId);
      const storedCount = localStorage.getItem(STORAGE_KEYS.quizCount);
      let initialQuizCount = 0;
      if (storedCsv) {
        setCsvUrl(storedCsv);
        setPendingCsvUrl(storedCsv);
      }
      if (storedChat) {
        setParentChatId(storedChat);
        setPendingChatId(storedChat);
      }
      if (storedCount) {
        const parsed = parseInt(storedCount, 10);
        if (!Number.isNaN(parsed) && parsed > 0) {
          initialQuizCount = parsed;
          setQuizCount(parsed);
          setPendingQuizCount(String(parsed));
        }
      }
      if (storedCsv && storedChat && initialQuizCount > 0) {
        setMode('learn');
        loadFromUrl(storedCsv, initialQuizCount);
        return;
      }
    } catch {
      // ignore storage errors
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!isComplete || mode !== 'test') return;
    if (!parentChatId || !TELEGRAM_BOT_TOKEN) return;
    if (hasAutoSent) return;
    sendReport(true);
  }, [isComplete, mode, parentChatId, hasAutoSent, quizResponses.length, TELEGRAM_BOT_TOKEN]);

  const loadFromUrl = (url, countOverride) => {
    if (!url) return;
    setIsLoading(true);
    setError(null);
    fetchVocabulary(url)
      .then(data => {
        setRawVocabulary(data);
        initializeSession(data, countOverride);
        setCsvUrl(url);
      })
      .catch(err => {
        setError(err.message || 'Không thể tải dữ liệu.');
      })
      .finally(() => setIsLoading(false));
  };

  const initializeSession = (data, countOverride) => {
    const reversedData = [...data].reverse();
    setVocabularyData(reversedData);
    const count = typeof countOverride === 'number' ? countOverride : quizCount;
    const quizSource = shuffleArray(data).slice(0, Math.min(count, data.length));
    setQuizQuestions(buildQuizQuestions(quizSource));
    setCurrentIndex(0);
    setFlashIndex(0);
    setScore(0);
    setFeedback(null);
    setIsComplete(false);
    setQuizResponses([]);
    setHasAutoSent(false);
    setReportStatus({ state: 'idle', message: '' });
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
    const total = quizQuestions.length;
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
    setQuizResponses(prev => ([
      ...prev,
      {
        question: current.question,
        selected: option,
        answer: current.answer,
        correct
      }
    ]));
    setTimeout(() => {
      setFeedback(null);
      goNext();
    }, 900);
  };

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setFeedback(null);
    if (nextMode === 'test') {
      setCurrentIndex(0);
      setIsComplete(false);
      setScore(0);
      setQuizResponses([]);
      setHasAutoSent(false);
      setReportStatus({ state: 'idle', message: '' });
    }
  };

  const goNextFlashcard = () => {
    if (!vocabularyData.length) return;
    const isLast = flashIndex >= vocabularyData.length - 1;
    const nextIndex = isLast ? 0 : flashIndex + 1;
    setIsTransitioning(true);
    setTimeout(() => {
      setFlashIndex(nextIndex);
    }, 180);
    setTimeout(() => {
      setIsTransitioning(false);
    }, 360);
  };

  const goPrevFlashcard = () => {
    if (!vocabularyData.length || flashIndex === 0) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setFlashIndex(flashIndex - 1);
    }, 180);
    setTimeout(() => {
      setIsTransitioning(false);
    }, 360);
  };

  const handleSaveSettings = () => {
    const trimmedCsv = pendingCsvUrl.trim();
    const trimmedChat = pendingChatId.trim();
    const parsedCount = parseInt(pendingQuizCount, 10);
    if (!trimmedCsv) {
      setSettingsNotice('Vui lòng nhập link CSV.');
      return;
    }
    if (!trimmedChat) {
      setSettingsNotice('Vui lòng nhập Telegram Chat ID.');
      return;
    }
    if (Number.isNaN(parsedCount) || parsedCount <= 0) {
      setSettingsNotice('Số câu hỏi phải là số dương.');
      return;
    }
    const normalizedCsv = normalizeCsvUrl(trimmedCsv);
    if (!normalizedCsv) {
      setSettingsNotice('Link CSV không hợp lệ. Vui lòng dùng link Google Sheets.');
      return;
    }
    if (normalizedCsv !== trimmedCsv) {
      setPendingCsvUrl(normalizedCsv);
      setSettingsNotice('Đã tự chuyển link sang CSV.');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.csvUrl, normalizedCsv);
      localStorage.setItem(STORAGE_KEYS.chatId, trimmedChat);
      localStorage.setItem(STORAGE_KEYS.quizCount, String(parsedCount));
    } catch {
      // ignore storage errors
    }
    setSettingsNotice('Đã lưu cài đặt.');
    setCsvUrl(normalizedCsv);
    setParentChatId(trimmedChat);
    setQuizCount(parsedCount);
    setMode('learn');
    loadFromUrl(normalizedCsv, parsedCount);
  };

  const normalizeCsvUrl = (url) => {
    if (!url) return '';
    if (url.includes('output=csv')) return url;
    if (url.includes('docs.google.com/spreadsheets')) {
      const gidMatch = url.match(/gid=(\d+)/);
      const gid = gidMatch ? gidMatch[1] : '';
      const idMatch = url.match(/\/d\/([^/]+)/);
      const sheetId = idMatch ? idMatch[1] : '';
      if (url.includes('/pub')) {
        const separator = url.includes('?') ? '&' : '?';
        return `${url}${separator}output=csv`;
      }
      if (sheetId) {
        const gidParam = gid ? `&gid=${gid}` : '';
        return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gidParam}`;
      }
    }
    return url;
  };

  const formatReportMessage = () => {
    const total = quizQuestions.length;
    const wrongCount = wrongAnswers.length;
    const rightCount = total - wrongCount;
    const lines = [
      `Kết quả bài kiểm tra: ${rightCount}/${total}`,
      `Sai ${wrongCount} câu`
    ];
    if (wrongCount > 0) {
      lines.push('Các câu sai:');
      wrongAnswers.forEach((item, index) => {
        lines.push(`${index + 1}. ${item.question} — Bạn chọn: ${item.selected} — Đúng: ${item.answer}`);
      });
    }
    return lines.join('\n');
  };

  const speakEnglish = (text) => {
    if (!text) return;
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      setSettingsNotice('Trình duyệt không hỗ trợ đọc to.');
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const sendReport = async (isAuto = false) => {
    if (!parentChatId) {
      setReportStatus({ state: 'error', message: 'Cần nhập Chat ID để gửi báo cáo.' });
      return;
    }
    if (!TELEGRAM_BOT_TOKEN) {
      setReportStatus({ state: 'error', message: 'Chưa cấu hình Telegram Bot Token.' });
      return;
    }
    setReportStatus({ state: 'sending', message: isAuto ? 'Đang tự động gửi báo cáo...' : 'Đang gửi báo cáo...' });
    try {
      const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: parentChatId,
          text: formatReportMessage()
        })
      });
      if (!response.ok) {
        throw new Error('Gửi báo cáo thất bại.');
      }
      setReportStatus({ state: 'success', message: 'Đã gửi báo cáo cho phụ huynh.' });
    } catch (err) {
      setReportStatus({ state: 'error', message: err.message || 'Gửi báo cáo thất bại.' });
    } finally {
      setHasAutoSent(true);
    }
  };

  const hasSettings = !!csvUrl && !!parentChatId && quizCount > 0;
  const showSettings = mode === 'settings' || !hasSettings;
  const totalQuestions = quizQuestions.length;
  const currentQuiz = quizQuestions[currentIndex];
  const wrongAnswers = quizResponses.filter(item => !item.correct);
  const currentFlashcard = vocabularyData[flashIndex];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-emerald-50 px-4 py-10 text-slate-900">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <header className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white/70 p-6 shadow-sm backdrop-blur">
          <div className="flex flex-col gap-2">
            <p className="text-xs uppercase tracking-[0.2em] text-emerald-500">Vocabulary Trainer</p>
            <h1 className="text-3xl font-bold tracking-tight">Học từ vựng từ Google Sheets</h1>
            <p className="text-sm text-slate-600">Tập trung, tối giản và mượt mà như một buổi học nhỏ.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-full border border-slate-200 bg-white p-1 shadow-inner">
              <button
                onClick={() => handleModeChange('learn')}
                disabled={!hasSettings}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${mode === 'learn' ? 'bg-emerald-500 text-white shadow' : 'text-slate-600 hover:text-slate-900'} ${!hasSettings ? 'cursor-not-allowed opacity-50' : ''}`}
              >
                Học
              </button>
              <button
                onClick={() => handleModeChange('test')}
                disabled={!hasSettings}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${mode === 'test' ? 'bg-emerald-500 text-white shadow' : 'text-slate-600 hover:text-slate-900'} ${!hasSettings ? 'cursor-not-allowed opacity-50' : ''}`}
              >
                Bài kiểm tra
              </button>
            </div>

            <button
              onClick={resetStudy}
              disabled={!hasSettings}
              className={`rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:-translate-y-0.5 hover:bg-emerald-100 ${!hasSettings ? 'cursor-not-allowed opacity-50' : ''}`}
            >
              Học từ mới
            </button>
            <button
              onClick={() => setMode('settings')}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:-translate-y-0.5 hover:text-slate-900"
            >
              Cài đặt
            </button>
          </div>
        </header>

        <main className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-lg backdrop-blur">
          {showSettings && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-semibold text-slate-900">Cài đặt</h2>
                  <button
                    type="button"
                    onClick={() => setIsHelpOpen(open => !open)}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-sm font-semibold text-slate-600 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:text-emerald-600"
                    aria-label="Hướng dẫn lấy link CSV và Chat ID"
                  >
                    i
                  </button>
                </div>
                {!hasSettings && (
                  <span className="text-xs font-semibold text-rose-600">Cần nhập đủ trước khi học</span>
                )}
              </div>

              {isHelpOpen && (
                <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 text-sm text-slate-700">
                  <p className="font-semibold text-emerald-700">Hướng dẫn nhanh</p>
                  <div className="mt-3 space-y-3">
                    <div>
                  <p className="font-semibold text-slate-800">Lấy link Google Sheets CSV</p>
                  <p className="mt-1 text-sm text-slate-600">
                        Bắt buộc dùng <strong className="font-semibold">Publish to web</strong> (không chỉ Share link).
                        Mở Google Sheets → File → Share → Publish to web → Chọn sheet → chọn CSV → Publish.
                        Link sẽ có dạng: <span className="font-mono text-xs">.../pub?output=csv</span>
                  </p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">Lấy Telegram Chat ID</p>
                      <p className="mt-1 text-sm text-slate-600">
                        Mở Telegram, nhắn tin cho bot của bạn → dùng bot như <span className="font-mono text-xs">@userinfobot</span>
                        hoặc <span className="font-mono text-xs">@get_id_bot</span> để lấy Chat ID.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid gap-4">
                <div>
                  <label className="text-sm font-semibold text-slate-700">CSV URL (Google Sheets)</label>
                  <input
                    value={pendingCsvUrl}
                    onChange={(e) => {
                      setPendingCsvUrl(e.target.value);
                      setSettingsNotice('');
                    }}
                    placeholder="https://docs.google.com/spreadsheets/d/.../pub?output=csv"
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm focus:border-emerald-300 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-700">Telegram Chat ID phụ huynh</label>
                  <input
                    value={pendingChatId}
                    onChange={(e) => {
                      setPendingChatId(e.target.value);
                      setSettingsNotice('');
                    }}
                    placeholder="Nhập Telegram Chat ID"
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm focus:border-emerald-300 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-700">Số câu hỏi mỗi bài kiểm tra</label>
                  <input
                    type="number"
                    min="1"
                    value={pendingQuizCount}
                    onChange={(e) => {
                      setPendingQuizCount(e.target.value);
                      setSettingsNotice('');
                    }}
                    placeholder="Ví dụ: 30"
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm focus:border-emerald-300 focus:outline-none"
                  />
                </div>
              </div>

              {settingsNotice && (
                <p className="text-sm text-emerald-600">{settingsNotice}</p>
              )}

              {!TELEGRAM_BOT_TOKEN && (
                <p className="text-xs font-semibold text-rose-600">Thiếu `VITE_TELEGRAM_BOT_TOKEN` trong .env</p>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleSaveSettings}
                  className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-emerald-600"
                >
                  Lưu cài đặt
                </button>
                {hasSettings && (
                  <button
                    onClick={() => setMode('learn')}
                    className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:-translate-y-0.5 hover:text-slate-900"
                  >
                    Quay lại học
                  </button>
                )}
              </div>
            </div>
          )}

          {!showSettings && isLoading && (
            <p className="text-center text-slate-500">Đang tải dữ liệu...</p>
          )}

          {!showSettings && !isLoading && error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 text-center">
              <p className="text-rose-600">{error}</p>
              <button
                onClick={() => {
                  setMode('settings');
                  setIsHelpOpen(true);
                }}
                className="mt-3 rounded-full border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-600 transition hover:-translate-y-0.5 hover:border-rose-300"
              >
                Xem hướng dẫn lấy link
              </button>
            </div>
          )}

          {!showSettings && !isLoading && !error && totalQuestions === 0 && mode === 'test' && (
            <p className="text-center text-slate-500">Chưa có dữ liệu từ vựng.</p>
          )}

          {!showSettings && !isLoading && !error && mode === 'learn' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
                <span>Tổng số từ: {vocabularyData.length}</span>
                <div className="flex rounded-full border border-slate-200 bg-white p-1 shadow-inner">
                  <button
                    onClick={() => setLearnView('flashcard')}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${learnView === 'flashcard' ? 'bg-emerald-500 text-white shadow' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    Flashcard
                  </button>
                  <button
                    onClick={() => setLearnView('list')}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${learnView === 'list' ? 'bg-emerald-500 text-white shadow' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    Danh sách
                  </button>
                </div>
              </div>

              {learnView === 'flashcard' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-400">
                    <span>Flashcard</span>
                    <span>
                      Thẻ {vocabularyData.length ? flashIndex + 1 : 0}/{vocabularyData.length}
                    </span>
                  </div>
                  {currentFlashcard ? (
                    <Flashcard
                      question={currentFlashcard.english}
                      answer={currentFlashcard.vietnamese}
                      onNext={goNextFlashcard}
                      onPrev={goPrevFlashcard}
                      hasPrev={flashIndex > 0}
                      isTransitioning={isTransitioning}
                      onSpeak={speakEnglish}
                    />
                  ) : (
                    <p className="text-center text-slate-500">Chưa có dữ liệu từ vựng.</p>
                  )}
                </div>
              )}

              {learnView === 'list' && (
                <div className="grid gap-3">
                  {vocabularyData.map((item, index) => (
                    <div key={`${item.english}-${index}`} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs uppercase tracking-widest text-emerald-500">English</p>
                          <p className="mt-1 text-lg font-semibold text-slate-900">{item.english}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakEnglish(item.english)}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-sm font-semibold text-slate-600 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:text-emerald-600"
                          aria-label="Đọc từ tiếng Anh"
                        >
                          🔊
                        </button>
                      </div>
                      <p className="mt-2 text-sm text-slate-600">{item.vietnamese}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {!showSettings && !isLoading && !error && !isComplete && totalQuestions > 0 && mode === 'test' && (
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
              onSpeak={speakEnglish}
            />
          )}

          {!showSettings && !isLoading && !error && isComplete && mode === 'test' && (
            <div className="flex flex-col items-center gap-4 text-center">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-500">Hoàn tất</p>
              <h2 className="text-2xl font-semibold">Bạn đã hoàn thành buổi học!</h2>
              <p className="text-slate-600">Điểm của bạn: {score}/{quizQuestions.length}</p>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => sendReport(false)}
                  disabled={!parentChatId || !TELEGRAM_BOT_TOKEN || reportStatus.state === 'sending'}
                  className="rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  Gửi kết quả cho phụ huynh
                </button>
                {!parentChatId && (
                  <p className="text-xs text-rose-600">Cần nhập Chat ID để gửi báo cáo.</p>
                )}
                {reportStatus.state !== 'idle' && (
                  <p className={`text-xs ${reportStatus.state === 'success' ? 'text-emerald-600' : reportStatus.state === 'error' ? 'text-rose-600' : 'text-slate-500'}`}>
                    {reportStatus.message}
                  </p>
                )}
              </div>
              <button
                onClick={resetStudy}
                className="rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-emerald-600"
              >
                Học lại
              </button>
            </div>
          )}

          {!showSettings && !isLoading && !error && isComplete && mode === 'test' && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900">Tổng kết đáp án sai</h3>
              {wrongAnswers.length === 0 ? (
                <p className="mt-3 text-sm text-emerald-600">Bạn đã trả lời đúng tất cả câu hỏi!</p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="text-xs uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="py-2 pr-4">Câu hỏi</th>
                        <th className="py-2 pr-4">Bạn chọn</th>
                        <th className="py-2">Đáp án đúng</th>
                      </tr>
                    </thead>
                    <tbody className="text-slate-700">
                      {wrongAnswers.map((item, index) => (
                        <tr key={`${item.question}-${index}`} className="border-t border-slate-100">
                          <td className="py-2 pr-4 font-medium">{item.question}</td>
                          <td className="py-2 pr-4 text-rose-600">{item.selected}</td>
                          <td className="py-2 text-emerald-700">{item.answer}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
