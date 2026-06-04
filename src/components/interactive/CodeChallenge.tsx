/**
 * CodeChallenge Component — Editable code area with solution reveal
 */
import { useState } from 'react';

type CodeChallengeProps = {
  title: string;
  description: string;
  starterCode: string;
  solution: string;
  hint?: string;
};

export function CodeChallenge({ title, description, starterCode, solution, hint }: CodeChallengeProps) {
  const [code, setCode] = useState(starterCode);
  const [showSolution, setShowSolution] = useState(false);
  const [showHint, setShowHint] = useState(false);

  function handleReset() {
    setCode(starterCode);
    setShowSolution(false);
    setShowHint(false);
  }

  return (
    <div className="challenge-container">
      <div className="challenge-header">
        <span className="challenge-icon">⚡</span>
        <span className="challenge-label">Code Challenge</span>
      </div>

      <h4 className="challenge-title">{title}</h4>
      <p className="challenge-description">{description}</p>

      <div className="challenge-editor">
        <div className="editor-toolbar">
          <span className="toolbar-label">Your Code</span>
          <div className="toolbar-actions">
            {hint && (
              <button
                className="btn-hint"
                onClick={() => setShowHint(!showHint)}
              >
                {showHint ? 'Hide Hint' : '💡 Hint'}
              </button>
            )}
            <button className="btn-reset-code" onClick={handleReset}>
              ↺ Reset
            </button>
          </div>
        </div>

        {showHint && hint && (
          <div className="challenge-hint">
            <p>{hint}</p>
          </div>
        )}

        <textarea
          className="code-textarea"
          value={code}
          onChange={e => setCode(e.target.value)}
          spellCheck={false}
          rows={code.split('\n').length + 2}
        />
      </div>

      <div className="challenge-actions">
        <button
          className={`btn-solution ${showSolution ? 'active' : ''}`}
          onClick={() => setShowSolution(!showSolution)}
        >
          {showSolution ? '🙈 Hide Solution' : '👀 Show Solution'}
        </button>
      </div>

      {showSolution && (
        <div className="solution-panel">
          <div className="solution-header">
            <span>✅ Solution</span>
          </div>
          <pre className="solution-code">
            <code>{solution}</code>
          </pre>
          {code.trim() === solution.trim() && (
            <div className="solution-match">
              🎉 Your code matches the solution!
            </div>
          )}
        </div>
      )}
    </div>
  );
}
