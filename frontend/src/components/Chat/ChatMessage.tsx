import { marked } from 'marked';
import type { Message } from '../../types/chat';
import { LogProbsView } from './LogProbsView';

interface ChatMessageProps {
  message: Message;
  onSelectMessage?: () => void;
}

export const ChatMessage = ({ message, onSelectMessage }: ChatMessageProps) => {
  const html = marked.parse(message.content);

  return (
    <div
      className={`message ${message.role}`}
      onClick={onSelectMessage}
      style={{ cursor: onSelectMessage ? 'pointer' : 'default' }}
    >
      <div className="message-content" dangerouslySetInnerHTML={{ __html: html }} />
      {message.role === 'assistant' && message.logprobs && message.logprobs.length > 0 && (
        <LogProbsView logprobs={message.logprobs} showTopLogProbs={true} />
      )}
    </div>
  );
};
