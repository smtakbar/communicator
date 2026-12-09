export type PracticeMode =
  | 'hr_interview'
  | 'random_topic'
  | 'tyas_builder'
  | 'answer_rewrite'
  | 'script_reading'
  | 'daily_challenge'
  | 'stress_interview'
  | 'panel_interview'
  | 'group_discussion'
  | 'resume_feedback';

export type LanguageCode = 'en' | 'hinglish' | 'hi';

export interface TurnHistoryItem {
  question: string;
  answerTranscript?: string;
  speaker?: string;
}

export interface TurnRequest {
  code: string;
  mode: PracticeMode;
  language: LanguageCode;
  role?: string;
  resumeText?: string;
  history: TurnHistoryItem[];
  audioBase64?: string;
  mimeType?: string;
  textAnswer?: string;
  persona?: string;
  topic?: string;
  scriptText?: string;
  turnIndex?: number;
  followUpCount?: number;
}

export interface RubricScores {
  structure: number;
  relevance: number;
  specificity: number;
  clarity: number;
}

export interface TurnResponse {
  transcript: string;
  rubric: RubricScores;
  feedback: string;
  quotedPhrase: string;
  strengths: string[];
  improvements: string[];
  nextQuestion: string;
  nextQuestionType: 'followup' | 'new';
  targetQuote: string;
  speaker: string;
  reason: string;
  promptVersion: string;
  rewrittenAnswer?: string;
  resumeSummary?: {
    strengths: string[];
    weaknesses: string[];
    roleFit: string;
  };
}

export interface Env {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  INVITE_CODES?: string;
  DAILY_CODE_CAP?: string;
  GLOBAL_DAILY_CAP?: string;
  ALLOWED_ORIGINS?: string;
  MOCK_GEMINI?: string;
  QUOTA_KV?: {
    get(key: string): Promise<string | null>;
    put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  };
}
