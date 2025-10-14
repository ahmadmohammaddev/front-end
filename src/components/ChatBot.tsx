import ChatInput from './ChatInput';
import MessageList from './MessageList';
import { useChat } from '../hooks/useChat';

const ChatBot = () => {
  const { messages, isLoading, messagesEndRef, handleSend } = useChat();

  return (
    <div className='flex flex-col h-full'>
      <MessageList
        messages={messages}
        isLoading={isLoading}
        messagesEndRef={messagesEndRef}
      />
      <ChatInput
        onSend={handleSend}
        placeholder='Type your message...'
        disabled={isLoading}
      />
    </div>
  );
};

export default ChatBot;
