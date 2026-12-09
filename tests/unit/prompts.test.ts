import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { assembleSystemPrompt } from '../../worker/src/prompts';

const PROMPT_FILES = [
  'interviewer.v1.txt',
  'evaluator-rubric.v1.txt',
  'topic-mode.v1.txt',
  'tyas-builder.v1.txt',
  'rewriter.v1.txt',
  'stress.v1.txt',
  'panel.v1.txt',
  'group-discussion.v1.txt',
  'resume-feedback.v1.txt',
  'language-variants.v1.txt',
];

describe('prompts/', () => {
  it('all prompt files exist, declare PROMPT_VERSION, and include key coaching rules', () => {
    for (const file of PROMPT_FILES) {
      const content = readFileSync(join(process.cwd(), 'prompts', file), 'utf8');
      expect(content).toMatch(/^PROMPT_VERSION:\s+\S+/);
    }

    const rubric = readFileSync(join(process.cwd(), 'prompts', 'evaluator-rubric.v1.txt'), 'utf8');
    expect(rubric).toContain('Example 1');
    expect(rubric).toContain('Example 2');
    expect(rubric).toContain('Example 3');

    const interviewer = readFileSync(join(process.cwd(), 'prompts', 'interviewer.v1.txt'), 'utf8');
    expect(interviewer).toMatch(/Never penalize Indian English accent/i);
  });

  it('assembles mode, rubric, and language prompts with promptVersion', () => {
    const assembled = assembleSystemPrompt('hr_interview', 'hinglish');
    expect(assembled.promptVersion).toContain('interviewer-v1.0');
    expect(assembled.systemInstruction).toContain('hinglish');
    expect(assembled.systemInstruction).toContain('Example 1');
  });
});
