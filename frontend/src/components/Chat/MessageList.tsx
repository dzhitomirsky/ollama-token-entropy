import { useEffect, useRef } from 'react';
import type { Message } from '../../types/chat';
import { ChatMessage } from './ChatMessage';
import { TypingIndicator } from './TypingIndicator';

interface MessageListProps {
  messages: Message[];
  selectedMessageId?: string;
  onToggleEntropyAnalysis?: (message: Message) => void;
  isLoading?: boolean;
}

export const MessageList = ({ messages, selectedMessageId, onToggleEntropyAnalysis, isLoading }: MessageListProps) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="message-list">
      {messages.map((message) => (
        <ChatMessage
          key={message.id}
          message={message}
          isEntropyAnalysisOpen={selectedMessageId === message.id}
          onToggleEntropyAnalysis={onToggleEntropyAnalysis ? () => onToggleEntropyAnalysis(message) : undefined}
        />
      ))}
      {isLoading && <TypingIndicator />}
      <div ref={bottomRef} />
    </div>
  );
};
