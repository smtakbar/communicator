export interface CandidateTurn {
  nextQuestion: string;
  nextQuestionType: 'followup' | 'new';
  targetQuote?: string;
  rubric?: {
    structure: number;
    relevance: number;
    specificity: number;
    clarity: number;
  };
}

export interface FollowUpContext {
  transcript: string;
  previousQuestions: string[];
  currentRootFollowUps: number;
  maxFollowUps?: number;
}

export interface ValidationResult {
  valid: boolean;
  reason?: string;
  forceNewQuestion?: boolean;
}

function normalizeForMatch(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isSingleSentence(text: string): boolean {
  const cleaned = text
    .trim()
    .replace(/\b(e\.g|i\.e|vs|Mr|Ms|Dr|B\.Tech|M\.Tech|B\.Sc|B\.Com)\./gi, '$1');
  if (!cleaned) return false;
  const parts = cleaned
    .split(/[.!?]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.length === 1;
}

export function countQuestionWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function isSimilarQuestion(candidate: string, previousQuestions: string[]): boolean {
  const candNorm = normalizeForMatch(candidate);
  if (!candNorm) return false;
  const candTokens = new Set(candNorm.split(' ').filter((w) => w.length > 2));

  for (const prev of previousQuestions) {
    const prevNorm = normalizeForMatch(prev);
    if (!prevNorm) continue;
    if (candNorm === prevNorm) return true;

    const prevTokens = new Set(prevNorm.split(' ').filter((w) => w.length > 2));
    if (candTokens.size === 0 || prevTokens.size === 0) continue;

    let intersection = 0;
    for (const tok of candTokens) {
      if (prevTokens.has(tok)) intersection++;
    }
    const union = new Set([...candTokens, ...prevTokens]).size;
    if (union > 0 && intersection / union >= 0.72) {
      return true;
    }
  }

  return false;
}

export function isAnswerStrong(rubric?: CandidateTurn['rubric']): boolean {
  if (!rubric) return false;
  const avg = (rubric.structure + rubric.relevance + rubric.specificity + rubric.clarity) / 4;
  return avg >= 4.0 && rubric.specificity >= 4;
}

export function validateNextQuestion(
  candidate: CandidateTurn,
  context: FollowUpContext
): ValidationResult {
  const q = candidate.nextQuestion.trim();
  const maxFollowUps = context.maxFollowUps ?? 2;

  if (!q) {
    return { valid: false, reason: 'Next question is empty.' };
  }

  if (!isSingleSentence(q)) {
    return { valid: false, reason: 'Question must be a single sentence.' };
  }

  if (countQuestionWords(q) > 25) {
    return { valid: false, reason: 'Question exceeds 25 words.' };
  }

  if (isSimilarQuestion(q, context.previousQuestions)) {
    return { valid: false, reason: 'Question closely matches an earlier question.' };
  }

  if (candidate.nextQuestionType === 'followup') {
    if (context.currentRootFollowUps >= maxFollowUps) {
      return {
        valid: false,
        reason: `Maximum ${maxFollowUps} follow-ups already asked for this question.`,
        forceNewQuestion: true,
      };
    }

    if (isAnswerStrong(candidate.rubric)) {
      return {
        valid: false,
        reason: 'Answer was already strong; interviewer must move to a new question.',
        forceNewQuestion: true,
      };
    }

    const quote = normalizeForMatch(candidate.targetQuote || '');
    const transcriptNorm = normalizeForMatch(context.transcript);
    if (!quote || !transcriptNorm.includes(quote)) {
      return {
        valid: false,
        reason: 'targetQuote does not appear verbatim in the student transcript.',
      };
    }
  }

  return { valid: true };
}

export function pickFallbackQuestion(plannedQuestions: string[], askedQuestions: string[]): string {
  for (const q of plannedQuestions) {
    if (!isSimilarQuestion(q, askedQuestions)) {
      return q;
    }
  }
  return 'What is one recent project or experience that best shows how you solve problems?';
}
