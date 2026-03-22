import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.example.com';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export const compilerApi = {
  async compile(code: string): Promise<ApiResponse<{ output: string; warnings: string[] }>> {
    try {
      const response = await axios.post(`${API_BASE_URL}/compiler/compile`, { code });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Compilation failed'
      };
    }
  },

  async execute(code: string, input?: string): Promise<ApiResponse<{ output: string }>> {
    try {
      const response = await axios.post(`${API_BASE_URL}/compiler/execute`, { code, input });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Execution failed'
      };
    }
  }
};

export default compilerApi;
