import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import ChatInput from './ChatInput';

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'bot';
}

const ChatBot = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationId, setConversationId] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (message: string) => {
    // Add user message
    const userMessage: Message = {
      id: Date.now(),
      text: message,
      sender: 'user',
    };

    setMessages((prev) => [...prev, userMessage]);

    // Generate a new conversation ID if one doesn't exist
    const currentConversationId = conversationId || generateConversationId();
    if (!conversationId) {
      setConversationId(currentConversationId);
    }

    // Set loading state
    setIsLoading(true);

    try {
      // Call the API
      const response = await axios.post('http://localhost:3000/api/chat', {
        prompt: message,
        conversationId: currentConversationId,
      });

      // Add bot response
      const botMessage: Message = {
        id: Date.now(),
        text: response.data.message,
        sender: 'bot',
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      // Handle error
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: Date.now(),
        text: 'Sorry, I encountered an error. Please try again.',
        sender: 'bot',
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const generateConversationId = (): string => {
    return crypto.randomUUID();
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
              <ReactMarkdown>{message.text}</ReactMarkdown>
            </div>
          </div>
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

      <ChatInput
        onSend={handleSend}
        placeholder='Type your message...'
        disabled={isLoading}
      />
    </div>
  );
};

export default ChatBot;
