import type { AST } from './ast';

export interface Exercise {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  hints: string[];
  solution?: {
    ast?: AST;
    pseudocode?: string;
    codeC?: string;
  };
}

export interface Program {
  id: string;
  userId?: string;
  title: string;
  description?: string;
  exerciseId?: string;
  createdAt: number;
  updatedAt: number;
  ast?: AST;
  pseudocode?: string;
  codeC?: string;
  metadata?: {
    lastActiveFrame: 'iconico' | 'intermedio' | 'simbolico';
    executionCount: number;
    lastExecutionAt?: number;
  };
  isPublic?: boolean;
}

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
}

export interface ExerciseWithTests extends Exercise {
  testCases: TestCase[];
  starterCode?: {
    pseudocode?: string;
    codeC?: string;
  };
}
