/**
 * Quiz Component — Multiple-choice question with answer reveal
 */
import { useState } from 'react';

type QuizOption = {
  label: string;
  correct?: boolean;
};

type QuizProps = {
  question: string;
  options: QuizOption[];
  explanation: string;
};

export function Quiz({ question, options, explanation }: QuizProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const correctIndex = options.findIndex(o => o.correct);

  function handleSelect(idx: number) {
    if (revealed) return;
    setSelected(idx);
  }

  function handleReveal() {
    setRevealed(true);
  }

  function handleReset() {
    setSelected(null);
    setRevealed(false);
  }

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <span className="quiz-icon">❓</span>
        <span className="quiz-label">Quick Quiz</span>
      </div>
      <p className="quiz-question">{question}</p>

      <div className="quiz-options">
        {options.map((opt, idx) => {
          let className = 'quiz-option';
          if (selected === idx) className += ' selected';
          if (revealed && opt.correct) className += ' correct';
          if (revealed && selected === idx && !opt.correct) className += ' wrong';

          return (
            <button
              key={idx}
              className={className}
              onClick={() => handleSelect(idx)}
              disabled={revealed}
            >
              <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
              {opt.label}
              {revealed && opt.correct && <span className="check-mark">✓</span>}
              {revealed && selected === idx && !opt.correct && <span className="x-mark">✗</span>}
            </button>
          );
        })}
      </div>

      <div className="quiz-actions">
        {!revealed && (
          <button
            className="btn-reveal"
            onClick={handleReveal}
            disabled={selected === null}
          >
            Check Answer
          </button>
        )}
        {revealed && (
          <button className="btn-reset" onClick={handleReset}>
            Try Again
          </button>
        )}
      </div>

      {revealed && (
        <div className={`quiz-result ${selected === correctIndex ? 'success' : 'fail'}`}>
          <p className="result-status">
            {selected === correctIndex ? '🎉 Correct!' : '❌ Not quite!'}
          </p>
          <p className="result-explanation">{explanation}</p>
        </div>
      )}
    </div>
  );
}
