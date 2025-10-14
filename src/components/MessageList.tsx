import React from 'react';
import MessageBubble from './MessageBubble';
import type { Message } from '../hooks/useChat';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
}

const MessageList = ({
  messages,
  isLoading,
  messagesEndRef,
}: MessageListProps) => {
  return (
    <div className='flex-1 overflow-y-auto p-4 space-y-4'>
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}
      {isLoading && (
        <div className='flex justify-start'>
          <div className='max-w-xs lg:max-w-md px-4 py-2 rounded-lg bg-gray-200 text-gray-800'>
            Thinking...
          </div>
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;
