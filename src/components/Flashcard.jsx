import React, { useEffect, useState } from 'react';

const Flashcard = ({ question, answer, onNext, onPrev, hasPrev, isTransitioning, onSpeak }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    setIsFlipped(false);
  }, [question, answer]);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  return (
    <div className={`w-full transition-all duration-300 ${isTransitioning ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'}`}>
      <div className="flashcard" onClick={handleFlip}>
        <div className={`flashcard-inner ${isFlipped ? 'is-flipped' : ''}`}>
          <div className="flashcard-face flashcard-front">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-widest text-emerald-500">English</p>
                <h2 className="mt-3 text-2xl font-semibold text-slate-900">{question}</h2>
              </div>
              {onSpeak && (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onSpeak(question);
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-sm font-semibold text-slate-600 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:text-emerald-600"
                  aria-label="Đọc từ tiếng Anh"
                >
                  🔊
                </button>
              )}
            </div>
            <p className="mt-4 text-sm text-slate-500">Click để lật thẻ</p>
          </div>

          <div className="flashcard-face flashcard-back">
            <p className="text-xs uppercase tracking-widest text-emerald-500">Vietnamese</p>
            <h2 className="mt-3 text-2xl font-semibold text-slate-900">{answer}</h2>
            <p className="mt-4 text-sm text-slate-500">Click để quay lại</p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex gap-3">
        <button
          onClick={onPrev}
          disabled={!hasPrev}
          className={`w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700 transition ${!hasPrev ? 'opacity-50 cursor-not-allowed' : 'hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm'}`}
        >
          Quay lại
        </button>
        <button
          onClick={onNext}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm"
        >
          Tiếp theo
        </button>
      </div>
    </div>
  );
};

export default Flashcard;
