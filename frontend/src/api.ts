import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  created_at?: number;
}

export interface ChatResponse {
  response: string;
  thread_id: string;
}

export interface ThreadResponse {
  thread_id: string;
}

export interface ThreadMessagesResponse {
  messages: Message[];
}

class ApiService {
  private axiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async sendMessage(message: string, threadId?: string): Promise<ChatResponse> {
    const response = await this.axiosInstance.post<ChatResponse>('/chat', {
      message,
      thread_id: threadId,
    });
    return response.data;
  }

  async createThread(): Promise<ThreadResponse> {
    const response = await this.axiosInstance.post<ThreadResponse>('/threads/new');
    return response.data;
  }

  async getThreadMessages(threadId: string, limit: number = 20): Promise<ThreadMessagesResponse> {
    const response = await this.axiosInstance.get<ThreadMessagesResponse>(
      `/threads/${threadId}/messages`,
      {
        params: { limit },
      }
    );
    return response.data;
  }

  async deleteThread(threadId: string): Promise<void> {
    await this.axiosInstance.delete(`/threads/${threadId}`);
  }
}

export const apiService = new ApiService();
