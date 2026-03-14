import type { ChatOptions } from '../../types/chat';

interface ParameterControlsProps {
  options: ChatOptions;
  onChange: (options: ChatOptions) => void;
  enableLogProbs: boolean;
  onEnableLogProbsChange: (enabled: boolean) => void;
  topLogProbsCount: number;
  onTopLogProbsCountChange: (count: number) => void;
}

export const ParameterControls = ({
  options,
  onChange,
  enableLogProbs,
  onEnableLogProbsChange,
  topLogProbsCount,
  onTopLogProbsCountChange,
}: ParameterControlsProps) => {
  return (
    <div className="parameter-controls">
      <div className="control-group">
        <label htmlFor="temperature">
          Temperature: {options.temperature.toFixed(2)}
        </label>
        <input
          id="temperature"
          type="range"
          min="0"
          max="2"
          step="0.1"
          value={options.temperature}
          onChange={(e) => onChange({ ...options, temperature: parseFloat(e.target.value) })}
        />
      </div>

      <div className="control-group">
        <label htmlFor="top_p">
          Top P: {options.top_p.toFixed(2)}
        </label>
        <input
          id="top_p"
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={options.top_p}
          onChange={(e) => onChange({ ...options, top_p: parseFloat(e.target.value) })}
        />
      </div>

      <div className="control-group">
        <label htmlFor="enable-logprobs">
          <input
            id="enable-logprobs"
            type="checkbox"
            checked={enableLogProbs}
            onChange={(e) => onEnableLogProbsChange(e.target.checked)}
          />
          Collect LogProbs
        </label>
      </div>

      {enableLogProbs && (
        <div className="control-group">
          <label htmlFor="top-logprobs-count">
            Top LogProbs Count: {topLogProbsCount}
          </label>
          <input
            id="top-logprobs-count"
            type="number"
            min="1"
            max="10"
            value={topLogProbsCount}
            onChange={(e) => onTopLogProbsCountChange(parseInt(e.target.value))}
          />
        </div>
      )}
    </div>
  );
};
