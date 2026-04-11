import React from 'react';

const Quiz = ({
  question,
  options,
  answer,
  currentIndex,
  total,
  score,
  feedback,
  onSelect,
  disabled,
  isTransitioning,
  onSpeak
}) => {
  if (!question) {
    return <p className="text-slate-600">No quiz questions provided.</p>;
  }

  return (
    <div className={`w-full transition-all duration-300 ${isTransitioning ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'}`}>
      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>Câu {currentIndex + 1}/{total}</span>
        <span>Điểm: {score}</span>
      </div>

      <div className="mt-6 rounded-2xl bg-white/80 p-6 shadow-lg ring-1 ring-slate-200">
        <p className="text-xs uppercase tracking-widest text-emerald-500">English</p>
        <div className="mt-3 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold text-slate-900">{question}</h2>
          {onSpeak && (
            <button
              type="button"
              onClick={() => onSpeak(question)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-sm font-semibold text-slate-600 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:text-emerald-600"
              aria-label="Đọc từ tiếng Anh"
            >
              🔊
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {options.map((option, index) => {
          const isCorrect = option === answer;
          const isChosen = feedback && option === feedback.selected;
          const base = "w-full rounded-xl border px-4 py-3 text-left font-medium transition-all";
          const active = isChosen
            ? isCorrect
              ? "border-emerald-500 bg-emerald-50 text-emerald-700"
              : "border-rose-500 bg-rose-50 text-rose-700"
            : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm";
          return (
            <button
              key={index}
              onClick={() => onSelect(option)}
              disabled={disabled}
              className={`${base} ${active}`}
            >
              {option}
            </button>
          );
        })}
      </div>

      {feedback && (
        <p className={`mt-4 text-sm font-semibold ${feedback.correct ? 'text-emerald-600' : 'text-rose-600'}`}>
          {feedback.correct ? 'Đúng rồi!' : `Sai rồi. Đáp án đúng: ${answer}`}
        </p>
      )}
    </div>
  );
};

export default Quiz;
