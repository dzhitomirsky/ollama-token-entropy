import { marked } from 'marked';
import type { Message } from '../../types/chat';
import { LogProbsView } from './LogProbsView';

interface ChatMessageProps {
  message: Message;
  isEntropyAnalysisOpen?: boolean;
  onToggleEntropyAnalysis?: () => void;
}

export const ChatMessage = ({ message, isEntropyAnalysisOpen, onToggleEntropyAnalysis }: ChatMessageProps) => {
  const contentHtml = marked.parse(message.content);
  const thinkingHtml = message.thinking ? marked.parse(message.thinking) : null;

  const hasLogprobs = message.role === 'assistant' && message.logprobs && message.logprobs.length > 0;

  return (
    <div className={`message ${message.role}`}>
      {thinkingHtml && (
        <div className="thinking-content">
          <div className="thinking-label">Thinking</div>
          <div dangerouslySetInnerHTML={{ __html: thinkingHtml }} />
        </div>
      )}
      <div className="message-content" dangerouslySetInnerHTML={{ __html: contentHtml }} />
      {hasLogprobs && (
        <>
          <div className="message-actions">
            <button
              className="entropy-analysis-toggle"
              onClick={onToggleEntropyAnalysis}
            >
              {isEntropyAnalysisOpen ? 'Hide' : 'Show'} entropy analysis
            </button>
          </div>
          <LogProbsView logprobs={message.logprobs!} />
        </>
      )}
    </div>
  );
};
