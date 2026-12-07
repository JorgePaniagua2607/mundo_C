export type ChapterTab = 'theory' | 'solved' | 'practice';

export interface TheoryListItem {
  text: string;
  subitems?: string[];
  isWarning?: boolean;
}

export type TheoryBlock =
  | {
      type: 'heading';
      level: 2 | 3;
      text: string;
    }
  | {
      type: 'paragraph';
      text: string;
      isWarning?: boolean;
    }
  | {
      type: 'list';
      ordered?: boolean;
      items: TheoryListItem[];
    }
  | {
      type: 'code';
      language: 'c' | 'bash' | 'text';
      code: string;
    }
  | {
      type: 'table';
      headers: string[];
      rows: string[][];
    };

export interface LineExplanation {
  lineNumber: number;
  code: string;
  concept: string;
  explanation: string;
  effect: string;
}

export interface SolvedFile {
  name: string;
  label?: string;
  language: 'c' | 'h';
  content: string;
  explanations: LineExplanation[];
}

export interface SolvedExercise {
  introNote?: string;
  files: SolvedFile[];
  outputHeader?: string;
  expectedOutput: string;
}

export interface VirtualFile {
  name: string;
  content: string;
}

export interface PracticeRequirement {
  id: string;
  label: string;
}

export interface PracticeSpec {
  prompt: string;
  instructions: TheoryBlock[];
  requirements: PracticeRequirement[];
  starterFiles: VirtualFile[];
  solutionFiles: VirtualFile[];
}

export interface ChapterData {
  id: number;
  slug: string;
  numberLabel: string;
  title: string;
  theory: TheoryBlock[];
  solved: SolvedExercise;
  practice: PracticeSpec;
}

export interface CompileDiagnostic {
  file: string;
  line: number;
  column: number;
  severity: 'error' | 'warning' | 'note';
  message: string;
}

export interface RunCodeRequest {
  files: VirtualFile[];
}

export interface RunCodeResponse {
  compileSuccess: boolean;
  exitCode: number | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
  diagnostics: CompileDiagnostic[];
  executionTimeMs: number;
}

export interface ValidationRuleResult {
  requirementId: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface ValidationResult {
  passed: boolean;
  summary: string;
  rules: ValidationRuleResult[];
}
