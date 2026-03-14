import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { TokenLogProb } from '../../types/chat';

interface TokenEntropyChartProps {
  logprobs: TokenLogProb[];
}

// Calculate entropy from logprob
const calculateEntropy = (logprob: number, topLogProbs: Array<{ logprob: number }>): number => {
  // Simple entropy calculation based on top alternatives
  if (!topLogProbs || topLogProbs.length === 0) {
    return -logprob; // Use negative logprob as proxy for uncertainty
  }

  // Shannon entropy: -sum(p * log(p))
  const probs = [logprob, ...topLogProbs.map(t => t.logprob)];
  const entropy = -probs.reduce((sum, lp) => {
    const p = Math.exp(lp);
    return sum + (p > 0 ? p * lp : 0);
  }, 0);

  return entropy;
};

export const TokenEntropyChart = ({ logprobs }: TokenEntropyChartProps) => {
  const data = logprobs.map((token, index) => ({
    position: index,
    token: token.token,
    entropy: calculateEntropy(token.logprob, token.top_logprobs || []),
    probability: Math.exp(token.logprob) * 100,
  }));

  return (
    <div className="token-entropy-chart">
      <h3>Token Entropy Chart</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="position" label={{ value: 'Token Position', position: 'insideBottom', offset: -5 }} />
          <YAxis label={{ value: 'Entropy', angle: -90, position: 'insideLeft' }} />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const data = payload[0].payload;
                return (
                  <div className="custom-tooltip" style={{
                    background: 'white',
                    padding: '10px',
                    border: '1px solid #ccc',
                    borderRadius: '4px'
                  }}>
                    <p><strong>Token:</strong> {data.token}</p>
                    <p><strong>Position:</strong> {data.position}</p>
                    <p><strong>Entropy:</strong> {data.entropy.toFixed(4)}</p>
                    <p><strong>Probability:</strong> {data.probability.toFixed(2)}%</p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Line type="monotone" dataKey="entropy" stroke="#8884d8" strokeWidth={2} dot={{ r: 2 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
