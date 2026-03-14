import { useState } from 'react';
import type { TokenLogProb } from '../../types/chat';

interface LogProbsTableProps {
  logprobs: TokenLogProb[];
}

export const LogProbsTable = ({ logprobs }: LogProbsTableProps) => {
  const [sortBy, setSortBy] = useState<'position' | 'probability'>('position');
  const [copyFeedback, setCopyFeedback] = useState<number | null>(null);

  const sortedData = [...logprobs].map((token, index) => ({
    ...token,
    position: index,
    probability: Math.exp(token.logprob) * 100,
  }));

  if (sortBy === 'probability') {
    sortedData.sort((a, b) => a.probability - b.probability);
  }

  const copyRow = (data: string, index: number) => {
    navigator.clipboard.writeText(data);
    setCopyFeedback(index);
    setTimeout(() => setCopyFeedback(null), 2000);
  };

  return (
    <div className="logprobs-table">
      <h3>Token Probability Table</h3>
      <div className="table-controls">
        <button onClick={() => setSortBy('position')} disabled={sortBy === 'position'}>
          Sort by Position
        </button>
        <button onClick={() => setSortBy('probability')} disabled={sortBy === 'probability'}>
          Sort by Probability
        </button>
      </div>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Position</th>
              <th>Token</th>
              <th>LogProb</th>
              <th>Probability</th>
              <th>Top Alternatives</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((token, idx) => (
              <tr key={idx}>
                <td>{token.position}</td>
                <td><code>{token.token}</code></td>
                <td>{token.logprob.toFixed(4)}</td>
                <td>{token.probability.toFixed(2)}%</td>
                <td>
                  {token.top_logprobs && token.top_logprobs.length > 0 ? (
                    <div className="alternatives-cell">
                      {token.top_logprobs.slice(0, 3).map((alt, i) => (
                        <span key={i} className="alt-token">
                          {alt.token} ({(Math.exp(alt.logprob) * 100).toFixed(1)}%)
                        </span>
                      ))}
                    </div>
                  ) : (
                    '-'
                  )}
                </td>
                <td>
                  <button
                    onClick={() =>
                      copyRow(
                        `${token.position}\t${token.token}\t${token.logprob}\t${token.probability}`,
                        idx
                      )
                    }
                    className="copy-btn"
                  >
                    {copyFeedback === idx ? 'Copied!' : 'Copy'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
