# ChatBot Component Refactoring Plan

## Current Issues (Separation of Concerns Violations)

The current `ChatBot.tsx` component violates several separation of concerns principles:

1. **API Communication**: Direct axios calls mixed with UI logic
2. **State Management**: All state (messages, conversationId, loading) managed in one component
3. **Business Logic**: Message handling, conversation ID generation, and error handling mixed with rendering
4. **UI Rendering**: Complex message rendering logic mixed with business logic

## Proposed Refactoring Approach

### 1. Create API Service Layer
File: `src/services/chatService.ts`
```typescript
// Service to handle all API communications
interface ChatRequest {
  prompt: string;
  conversationId: string;
}

interface ChatResponse {
  message: string;
}

export const chatService = {
  sendMessage: async (request: ChatRequest): Promise<ChatResponse> => {
    const response = await axios.post<ChatResponse>('http://localhost:3000/api/chat', request);
    return response.data;
  }
};
```

### 2. Create Custom Hook for Business Logic
File: `src/hooks/useChat.ts`
```typescript
// Custom hook to encapsulate all chat-related business logic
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
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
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
```

### 3. Create Dedicated Message Components
File: `src/components/MessageBubble.tsx`
```typescript
// Component to render individual message bubbles
import React from 'react';
import ReactMarkdown from 'react-markdown';

export interface Message {
  id: number;
  text: string;
  sender: 'user' | 'bot';
}

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble = ({ message }: MessageBubbleProps) => {
  return (
    <div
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
  );
};

export default MessageBubble;
```

File: `src/components/MessageList.tsx`
```typescript
// Component to render the list of messages
import React from 'react';
import MessageBubble from './MessageBubble';
import { Message } from '../hooks/useChat';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
  messagesEndRef: React.RefObject<HTMLDivElement>;
}

const MessageList = ({ messages, isLoading, messagesEndRef }: MessageListProps) => {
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
```

### 4. Refactored ChatBot Component
File: `src/components/ChatBot.tsx`
```typescript
// Simplified component that delegates responsibilities
import React from 'react';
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
```

## Benefits of This Refactoring

1. **Separation of Concerns**:
   - API communication isolated in service layer
   - Business logic encapsulated in custom hook
   - UI rendering separated into dedicated components

2. **Reusability**:
   - Message components can be reused in other parts of the application
   - Chat service can be used by other components
   - Custom hook can be used to create similar chat interfaces

3. **Testability**:
   - Each layer can be tested independently
   - Business logic in the hook can be unit tested
   - Service layer can be mocked for testing

4. **Maintainability**:
   - Changes to API communication only affect the service layer
   - UI changes only affect the components
   - Business logic changes only affect the hook

## Implementation Steps

1. Create the chat service (`src/services/chatService.ts`)
2. Create the custom hook (`src/hooks/useChat.ts`)
3. Create the message components (`src/components/MessageBubble.tsx`, `src/components/MessageList.tsx`)
4. Refactor the ChatBot component to use the new hook and components
5. Test the functionality to ensure no regressions

## Mermaid Diagram

```mermaid
graph TD
    A[ChatBot Component] --> B[useChat Hook]
    A --> C[MessageList Component]
    A --> D[ChatInput Component]
    C --> E[MessageBubble Component]
    B --> F[chatService]
    B --> G[State Management]
    F --> H[API Communication]