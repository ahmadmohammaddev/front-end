import { useState, useRef, useEffect } from 'react';
import { chatService } from '../services/chatService';

export interface Message {
  id: number;
  text: string;
  sender: 'user' | 'bot';
}

export const useChat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationId, setConversationId] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const generateConversationId = (): string => {
    return crypto.randomUUID();
  };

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
      const response = await chatService.sendMessage({
        prompt: message,
        conversationId: currentConversationId,
      });

      // Add bot response
      const botMessage: Message = {
        id: Date.now(),
        text: response.message,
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

  return {
    messages,
    isLoading,
    messagesEndRef,
    handleSend,
  };
};