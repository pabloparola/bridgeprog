import axios, { AxiosError } from 'axios';

const COMPILER_API_URL = import.meta.env.VITE_COMPILER_API_URL || 'https://api.compiler.example.com';

export interface CompilationResult {
  success: boolean;
  output?: string;
  error?: string;
  warnings?: string[];
}

type AxiosErrorBody = string | { error?: string; message?: string };

function errorMessageFromUnknown(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const ax = error as AxiosError<AxiosErrorBody>;
    if (ax.code === 'ERR_NETWORK' || ax.message === 'Network Error') {
      return 'Error de red: no se pudo contactar al servidor de compilación.';
    }
    const data = ax.response?.data;
    if (typeof data === 'string' && data.trim()) return data;
    if (data && typeof data === 'object') {
      if (typeof data.error === 'string' && data.error) return data.error;
      if (typeof data.message === 'string' && data.message) return data.message;
    }
    if (ax.response?.status) {
      return `Error HTTP ${ax.response.status}${ax.response.statusText ? `: ${ax.response.statusText}` : ''}`;
    }
    return ax.message || 'La solicitud falló';
  }
  if (error instanceof Error) return error.message;
  return 'Error desconocido';
}

export function useCompiler() {
  async function compile(code: string): Promise<CompilationResult> {
    try {
      const response = await axios.post<CompilationResult>(`${COMPILER_API_URL}/compile`, {
        code,
        language: 'c'
      });
      return response.data;
    } catch (error) {
      return {
        success: false,
        error: errorMessageFromUnknown(error)
      };
    }
  }

  async function execute(code: string, input?: string): Promise<CompilationResult> {
    try {
      const response = await axios.post<CompilationResult>(`${COMPILER_API_URL}/execute`, {
        code,
        input,
        language: 'c'
      });
      return response.data;
    } catch (error) {
      return {
        success: false,
        error: errorMessageFromUnknown(error)
      };
    }
  }

  function validateSyntax(code: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!code.includes('#include')) {
      errors.push('Missing #include directive');
    }
    if (!code.includes('int main()') && !code.includes('void main()')) {
      errors.push('Missing main function');
    }
    if (!code.includes('return') && !code.includes('exit')) {
      errors.push('main function should return a value');
    }

    return { valid: errors.length === 0, errors };
  }

  return {
    compile,
    execute,
    validateSyntax
  };
}
