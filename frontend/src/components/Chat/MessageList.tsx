import { useEffect, useRef } from 'react';
import type { Message } from '../../types/chat';
import { ChatMessage } from './ChatMessage';

interface MessageListProps {
  messages: Message[];
  onSelectMessage?: (message: Message) => void;
}

export const MessageList = ({ messages, onSelectMessage }: MessageListProps) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="message-list">
      {messages.map((message) => (
        <ChatMessage
          key={message.id}
          message={message}
          onSelectMessage={onSelectMessage ? () => onSelectMessage(message) : undefined}
        />
      ))}
      <div ref={bottomRef} />
    </div>
  );
};
