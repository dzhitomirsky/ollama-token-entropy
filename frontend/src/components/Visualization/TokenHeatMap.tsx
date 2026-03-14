import type { TokenLogProb } from '../../types/chat';

interface TokenHeatMapProps {
  logprobs: TokenLogProb[];
}

export const TokenHeatMap = ({ logprobs }: TokenHeatMapProps) => {
  // Convert logprob to probability (0-1)
  const getProb = (logprob: number) => Math.exp(logprob);

  // Map probability to color (red → yellow → green gradient)
  const getColor = (prob: number) => {
    // Use HSL for smooth gradient: 0 (red) → 60 (yellow) → 120 (green)
    const hue = prob * 120;
    return `hsl(${hue}, 70%, 50%)`;
  };

  return (
    <div className="token-heatmap">
      <div className="heatmap-legend">
        <span>Low probability</span>
        <div className="legend-gradient" />
        <span>High probability</span>
      </div>
      <div className="heatmap-tokens">
        {logprobs.map((token, index) => {
          const prob = getProb(token.logprob);
          return (
            <span
              key={index}
              className="heatmap-token"
              style={{ backgroundColor: getColor(prob) }}
              title={`"${token.token}" - ${(prob * 100).toFixed(1)}% (logprob: ${token.logprob.toFixed(3)})`}
            >
              {token.token}
            </span>
          );
        })}
      </div>
    </div>
  );
};
