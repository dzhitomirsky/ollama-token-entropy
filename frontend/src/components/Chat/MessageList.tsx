import { useEffect, useRef } from 'react';
import type { Message } from '../../types/chat';
import { ChatMessage } from './ChatMessage';
import { TypingIndicator } from './TypingIndicator';

interface MessageListProps {
  messages: Message[];
  onSelectMessage?: (message: Message) => void;
  isLoading?: boolean;
}

export const MessageList = ({ messages, onSelectMessage, isLoading }: MessageListProps) => {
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
          onSelectMessage={onSelectMessage ? () => onSelectMessage(message) : undefined}
        />
      ))}
      {isLoading && <TypingIndicator />}
      <div ref={bottomRef} />
    </div>
  );
};
