import { marked } from 'marked';
import type { Message } from '../../types/chat';
import { LogProbsView } from './LogProbsView';

interface ChatMessageProps {
  message: Message;
  onSelectMessage?: () => void;
}

export const ChatMessage = ({ message, onSelectMessage }: ChatMessageProps) => {
  const html = marked.parse(message.content);

  const hasLogprobs = message.role === 'assistant' && message.logprobs && message.logprobs.length > 0;

  return (
    <div
      className={`message ${message.role}`}
      onClick={onSelectMessage}
      style={{ cursor: onSelectMessage ? 'pointer' : 'default' }}
    >
      <div className="message-content" dangerouslySetInnerHTML={{ __html: html }} />
      {hasLogprobs && (
        <LogProbsView logprobs={message.logprobs!} showTopLogProbs={true} />
      )}
    </div>
  );
};
