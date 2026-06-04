/**
 * RevealCard Component — Click to reveal the answer
 */
import { useState } from 'react';

type RevealCardProps = {
  question: string;
  answer: string;
  hint?: string;
};

export function RevealCard({ question, answer, hint }: RevealCardProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className={`reveal-card ${revealed ? 'revealed' : ''}`}>
      <div className="reveal-front">
        <span className="reveal-icon">🤔</span>
        <p className="reveal-question">{question}</p>
        {hint && <p className="reveal-hint">💡 Hint: {hint}</p>}
        <button className="btn-flip" onClick={() => setRevealed(true)}>
          Reveal Answer →
        </button>
      </div>

      {revealed && (
        <div className="reveal-back">
          <span className="reveal-icon">✅</span>
          <p className="reveal-answer">{answer}</p>
          <button className="btn-flip" onClick={() => setRevealed(false)}>
            ← Hide Answer
          </button>
        </div>
      )}
    </div>
  );
}
