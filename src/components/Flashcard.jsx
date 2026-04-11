import React, { useState } from 'react';

const Flashcard = ({ question, answer, onNext, isTransitioning }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  return (
    <div className={`w-full transition-all duration-300 ${isTransitioning ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'}`}>
      <div className="flashcard" onClick={handleFlip}>
        <div className={`flashcard-inner ${isFlipped ? 'is-flipped' : ''}`}>
          <div className="flashcard-face flashcard-front">
            <p className="text-xs uppercase tracking-widest text-emerald-500">English</p>
            <h2 className="mt-3 text-2xl font-semibold text-slate-900">{question}</h2>
            <p className="mt-4 text-sm text-slate-500">Click để lật thẻ</p>
          </div>

          <div className="flashcard-face flashcard-back">
            <p className="text-xs uppercase tracking-widest text-emerald-500">Vietnamese</p>
            <h2 className="mt-3 text-2xl font-semibold text-slate-900">{answer}</h2>
            <p className="mt-4 text-sm text-slate-500">Click để quay lại</p>
          </div>
        </div>
      </div>

      <button
        onClick={onNext}
        className="mt-5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm"
      >
        Tiếp theo
      </button>
    </div>
  );
};

export default Flashcard;
