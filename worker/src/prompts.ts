import evaluatorRubric from '../../prompts/evaluator-rubric.v1.txt';
import groupDiscussion from '../../prompts/group-discussion.v1.txt';
import interviewer from '../../prompts/interviewer.v1.txt';
import languageVariants from '../../prompts/language-variants.v1.txt';
import panel from '../../prompts/panel.v1.txt';
import resumeFeedback from '../../prompts/resume-feedback.v1.txt';
import rewriter from '../../prompts/rewriter.v1.txt';
import stress from '../../prompts/stress.v1.txt';
import topicMode from '../../prompts/topic-mode.v1.txt';
import tyasBuilder from '../../prompts/tyas-builder.v1.txt';
import { LanguageCode, PracticeMode } from './types';

export const MODE_PROMPTS: Record<PracticeMode, { version: string; text: string }> = {
  hr_interview: { version: 'interviewer-v1.0', text: interviewer },
  random_topic: { version: 'topic-mode-v1.0', text: topicMode },
  tyas_builder: { version: 'tyas-builder-v1.0', text: tyasBuilder },
  answer_rewrite: { version: 'rewriter-v1.0', text: rewriter },
  script_reading: { version: 'topic-mode-v1.0', text: topicMode },
  daily_challenge: { version: 'topic-mode-v1.0', text: topicMode },
  stress_interview: { version: 'stress-v1.0', text: stress },
  panel_interview: { version: 'panel-v1.0', text: panel },
  group_discussion: { version: 'group-discussion-v1.0', text: groupDiscussion },
  resume_feedback: { version: 'resume-feedback-v1.0', text: resumeFeedback },
};

export function assembleSystemPrompt(mode: PracticeMode, language: LanguageCode): {
  promptVersion: string;
  systemInstruction: string;
} {
  const modePrompt = MODE_PROMPTS[mode];
  const parts = [modePrompt.text.trim(), evaluatorRubric.trim(), languageVariants.trim()];
  parts.push(`Active target language: ${language}. Follow the matching language rule strictly.`);
  return {
    promptVersion: `${modePrompt.version}+rubric-v1.0`,
    systemInstruction: parts.join('\n\n---\n\n'),
  };
}
