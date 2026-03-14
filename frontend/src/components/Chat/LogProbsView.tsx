import { useState } from 'react';
import type { TokenLogProb } from '../../types/chat';

interface LogProbsViewProps {
  logprobs: TokenLogProb[] | undefined;
}

export const LogProbsView = ({ logprobs }: LogProbsViewProps) => {
  const [expanded, setExpanded] = useState(false);

  if (!logprobs || logprobs.length === 0) {
    return null;
  }

  // Calculate entropy for color coding
  const getTokenColor = (logprob: number): string => {
    const prob = Math.exp(logprob);
    if (prob > 0.8) return '#22c55e'; // green - high confidence
    if (prob > 0.5) return '#eab308'; // yellow - medium confidence
    return '#ef4444'; // red - low confidence
  };

  return (
    <div className="logprobs-view">
      <button className="logprobs-toggle" onClick={() => setExpanded(!expanded)}>
        {expanded ? 'Hide' : 'Show'} Token Probabilities ({logprobs.length} tokens)
      </button>

      {expanded && (
        <div className="logprobs-content">
          <div className="tokens-inline">
            {logprobs.map((token, idx) => (
              <span
                key={idx}
                className="token"
                style={{ backgroundColor: getTokenColor(token.logprob) }}
                title={`Prob: ${(Math.exp(token.logprob) * 100).toFixed(2)}%\nLogProb: ${token.logprob.toFixed(4)}`}
              >
                {token.token}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
