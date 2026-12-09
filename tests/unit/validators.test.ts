import { describe, expect, it } from 'vitest';
import { pickFallbackQuestion, validateNextQuestion } from '../../src/lib/validators';

describe('src/lib/validators', () => {
  const baseTranscript =
    'I built a campus bus tracker in Flutter and reduced waiting confusion for 400 hostel students.';

  it('accepts a valid single-sentence follow-up quoting the transcript', () => {
    const res = validateNextQuestion(
      {
        nextQuestion: 'How did you verify that 400 hostel students used the bus tracker daily?',
        nextQuestionType: 'followup',
        targetQuote: '400 hostel students',
        rubric: { structure: 3, relevance: 4, specificity: 3, clarity: 4 },
      },
      {
        transcript: baseTranscript,
        previousQuestions: ['Tell me about your best project.'],
        currentRootFollowUps: 0,
      }
    );
    expect(res.valid).toBe(true);
  });

  it('rejects multi-sentence questions', () => {
    const res = validateNextQuestion(
      {
        nextQuestion: 'That sounds neat. How did you deploy it? Who tested it?',
        nextQuestionType: 'new',
      },
      {
        transcript: baseTranscript,
        previousQuestions: [],
        currentRootFollowUps: 0,
      }
    );
    expect(res.valid).toBe(false);
    expect(res.reason).toMatch(/single sentence/i);
  });

  it('rejects questions exceeding 25 words', () => {
    const longQ =
      'Can you walk me through every single architectural decision you made from day one until final production deployment across all backend microservices, caches, queues, and database tables?';
    const res = validateNextQuestion(
      { nextQuestion: longQ, nextQuestionType: 'new' },
      { transcript: baseTranscript, previousQuestions: [], currentRootFollowUps: 0 }
    );
    expect(res.valid).toBe(false);
    expect(res.reason).toMatch(/25 words/i);
  });

  it('rejects questions closely matching an earlier question', () => {
    const res = validateNextQuestion(
      {
        nextQuestion: 'Tell me about a time a teammate disagreed with your technical approach.',
        nextQuestionType: 'new',
      },
      {
        transcript: baseTranscript,
        previousQuestions: ['Tell me about a time a teammate disagreed with your approach.'],
        currentRootFollowUps: 0,
      }
    );
    expect(res.valid).toBe(false);
    expect(res.reason).toMatch(/closely matches/i);
  });

  it('rejects follow-up when targetQuote is absent from transcript', () => {
    const res = validateNextQuestion(
      {
        nextQuestion: 'Why did you choose PostgreSQL for caching?',
        nextQuestionType: 'followup',
        targetQuote: 'PostgreSQL caching',
        rubric: { structure: 3, relevance: 3, specificity: 3, clarity: 3 },
      },
      {
        transcript: baseTranscript,
        previousQuestions: [],
        currentRootFollowUps: 0,
      }
    );
    expect(res.valid).toBe(false);
    expect(res.reason).toMatch(/targetQuote/i);
  });

  it('rejects follow-up after 2 follow-ups and forces moving on', () => {
    const res = validateNextQuestion(
      {
        nextQuestion: 'What database did the Flutter app connect to?',
        nextQuestionType: 'followup',
        targetQuote: 'Flutter',
        rubric: { structure: 3, relevance: 3, specificity: 3, clarity: 3 },
      },
      {
        transcript: baseTranscript,
        previousQuestions: [],
        currentRootFollowUps: 2,
      }
    );
    expect(res.valid).toBe(false);
    expect(res.forceNewQuestion).toBe(true);
  });

  it('rejects follow-up when answer was already strong', () => {
    const res = validateNextQuestion(
      {
        nextQuestion: 'What color theme did you use in Flutter?',
        nextQuestionType: 'followup',
        targetQuote: 'Flutter',
        rubric: { structure: 4, relevance: 5, specificity: 4, clarity: 5 },
      },
      {
        transcript: baseTranscript,
        previousQuestions: [],
        currentRootFollowUps: 0,
      }
    );
    expect(res.valid).toBe(false);
    expect(res.forceNewQuestion).toBe(true);
  });

  it('picks an unasked fallback question', () => {
    const fallback = pickFallbackQuestion(
      ['Tell me about yourself.', 'Describe a team conflict you solved.'],
      ['Tell me about yourself.']
    );
    expect(fallback).toBe('Describe a team conflict you solved.');
  });
});
