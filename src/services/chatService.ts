import axios from 'axios';

export interface ChatRequest {
  prompt: string;
  conversationId: string;
}

export interface ChatResponse {
  message: string;
}

export const chatService = {
  sendMessage: async (request: ChatRequest): Promise<ChatResponse> => {
    const response = await axios.post<ChatResponse>('http://localhost:3000/api/chat', request);
    return response.data;
  }
};