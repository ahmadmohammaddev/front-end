import { useState } from 'react';
import ChatInput from './ChatInput';

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'bot';
}

const ChatBot = () => {
  const [messages, setMessages] = useState<Message[]>([]);

  const handleSend = (message: string) => {
    // Add user message
    const userMessage: Message = {
      id: Date.now(),
      text: message,
      sender: 'user',
    };

    setMessages((prev) => [...prev, userMessage]);

    // Simulate bot response after a short delay
    setTimeout(() => {
      const botMessage: Message = {
        id: Date.now() + 1,
        text: `You said: "${message}"`,
        sender: 'bot',
      };

      setMessages((prev) => [...prev, botMessage]);
    }, 1000);
  };

  return (
    <div className='flex flex-col h-[500px] '>
      <div className='flex-1 overflow-y-auto p-4 space-y-4'>
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.sender === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                message.sender === 'user'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-800'
              }`}
            >
              {message.text}
            </div>
          </div>
        ))}
      </div>

      <ChatInput onSend={handleSend} placeholder='Type your message...' />
    </div>
  );
};

export default ChatBot;
