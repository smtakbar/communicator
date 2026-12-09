import { checkAndConsumeQuota, createMemoryQuotaStore, QuotaStore } from './limits';
import { Env, PracticeMode, TurnRequest, TurnResponse } from './types';

const MAX_BODY_BYTES = 6 * 1024 * 1024; // 6 MiB max payload
const VALID_MODES = new Set<PracticeMode>([
  'hr_interview',
  'random_topic',
  'tyas_builder',
  'answer_rewrite',
  'script_reading',
  'daily_challenge',
  'stress_interview',
  'panel_interview',
  'group_discussion',
  'resume_feedback',
]);

const memoryFallbackStore = createMemoryQuotaStore();

function getCorsHeaders(request: Request, env: Env): { headers: Record<string, string>; allowed: boolean } {
  const origin = request.headers.get('Origin');
  const allowedList = (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  if (!origin) {
    return {
      allowed: true,
      headers: {
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    };
  }

  const isAllowed = allowedList.includes(origin);
  return {
    allowed: isAllowed,
    headers: isAllowed
      ? {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          Vary: 'Origin',
        }
      : {
          Vary: 'Origin',
        },
  };
}

function jsonResponse(data: unknown, status: number, corsHeaders: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders,
    },
  });
}

function validateTurnPayload(body: unknown): { ok: true; data: TurnRequest } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }
  const obj = body as Record<string, unknown>;
  if (typeof obj.code !== 'string' || obj.code.trim().length === 0 || obj.code.length > 64) {
    return { ok: false, error: 'A valid invite code is required.' };
  }
  if (typeof obj.mode !== 'string' || !VALID_MODES.has(obj.mode as PracticeMode)) {
    return { ok: false, error: 'Unsupported practice mode.' };
  }
  if (obj.language !== 'en' && obj.language !== 'hinglish' && obj.language !== 'hi') {
    return { ok: false, error: 'Language must be en, hinglish, or hi.' };
  }
  if (!Array.isArray(obj.history)) {
    return { ok: false, error: 'History must be an array.' };
  }
  if (obj.audioBase64 !== undefined && typeof obj.audioBase64 !== 'string') {
    return { ok: false, error: 'audioBase64 must be a string.' };
  }
  if (typeof obj.resumeText === 'string' && obj.resumeText.length > 25000) {
    return { ok: false, error: 'Resume text exceeds maximum allowed length.' };
  }
  return { ok: true, data: obj as unknown as TurnRequest };
}

function buildMockTurnResponse(req: TurnRequest): TurnResponse {
  const turnCount = req.history.length;
  const transcript =
    req.textAnswer?.trim() ||
    'I worked on a college attendance tracker app using React and Node, um, where I built the backend API and reduced manual entry time by half.';

  const speakers =
    req.mode === 'panel_interview'
      ? ['HR Lead', 'Senior Engineer', 'Hiring Manager']
      : req.mode === 'group_discussion'
        ? ['Aarav', 'Priya', 'Rohan']
        : ['Interviewer'];
  const speaker = speakers[turnCount % speakers.length];

  if (req.mode === 'resume_feedback') {
    return {
      transcript: '',
      rubric: { structure: 4, relevance: 4, specificity: 3, clarity: 4 },
      feedback: 'Your resume highlights solid project work. Add measurable outcomes to stand out in campus shortlists.',
      quotedPhrase: '',
      strengths: ['Clear technical stack listed', 'Relevant project ownership'],
      improvements: [
        'Add one measurable impact metric per project (e.g., latency or users served).',
        'Move your strongest project above extracurriculars.',
        'Tailor the summary line to the target role.',
      ],
      nextQuestion: '',
      nextQuestionType: 'new',
      targetQuote: '',
      speaker: 'Resume Coach',
      reason: 'One-shot resume review completed.',
      promptVersion: 'resume-v1.0',
      resumeSummary: {
        strengths: ['Clear technical stack listed', 'Good academic foundation'],
        weaknesses: ['Missing quantifiable impact metrics', 'Generic objective statement'],
        roleFit: `Good fit for entry-level ${req.role || 'general fresher'} roles once project outcomes are quantified.`,
      },
    };
  }

  if (req.mode === 'answer_rewrite') {
    return {
      transcript,
      rubric: { structure: 3, relevance: 4, specificity: 3, clarity: 4 },
      feedback: 'Good concrete project choice. Tightening the Situation and Result makes your impact unmistakable.',
      quotedPhrase: 'reduced manual entry time by half',
      strengths: ['Concrete project example', 'Mentioned a measurable outcome'],
      improvements: ['State the team size and [your exact API endpoints]', 'Mention how you tested reliability'],
      nextQuestion: 'Try speaking this clearer version aloud, then we will compare your scores.',
      nextQuestionType: 'new',
      targetQuote: '',
      speaker: 'Coach',
      reason: 'Facts-only STAR rewrite generated.',
      promptVersion: 'rewriter-v1.0',
      rewrittenAnswer:
        'At college, our team needed a faster way to record attendance. I built the backend API in Node for our React attendance tracker for [number of students]. By replacing paper registers with this workflow, we cut manual entry time by half.',
    };
  }

  const nextQuestions: Record<PracticeMode, string[]> = {
    hr_interview: [
      'You mentioned you reduced manual entry time by half—how did you verify that improvement?',
      'Tell me about a time a teammate disagreed with your approach and how you handled it.',
      'Why do you want to start your career in this role right now?',
    ],
    random_topic: [
      'That was a clear opening point. What is one counter-argument someone might raise against it?',
    ],
    tyas_builder: [
      'What technical or academic project are you most proud of building so far?',
      'What is one challenge you solved recently that taught you something new?',
      'Where do you hope to grow in your first year after graduation?',
    ],
    answer_rewrite: ['Would you like to try another question?'],
    script_reading: ['Great reading. Focus on pausing briefly at each comma and full stop.'],
    daily_challenge: ['Strong effort on today’s challenge. What is one takeaway you would highlight in 10 seconds?'],
    stress_interview: [
      'Reducing entry time by half sounds convenient—what broke when 200 students used it at once?',
      'That still sounds vague. Give me one specific bug you fixed yourself.',
    ],
    panel_interview: [
      'From an engineering view, why did you pick Node over Python for that API?',
      'How would you explain this project’s value to a non-technical client?',
    ],
    group_discussion: [
      'Aarav: Automation saves time, but freshers still need fundamentals. What is your view on balancing AI tools with core skills?',
    ],
    resume_feedback: [''],
  };

  const pool = nextQuestions[req.mode];
  const nextQuestion = pool[turnCount % pool.length];
  const isFollowUp = req.mode === 'hr_interview' && turnCount === 0;

  return {
    transcript,
    rubric: {
      structure: 3,
      relevance: 4,
      specificity: 3,
      clarity: 4,
    },
    feedback:
      'You gave a real example ("reduced manual entry time by half"). Adding the team size and one technical trade-off will make it stronger.',
    quotedPhrase: 'reduced manual entry time by half',
    strengths: ['Used a concrete project example', 'Shared a clear outcome'],
    improvements: [
      'State your personal role before describing the tech stack.',
      'Explain one challenge you solved during the build.',
      'Trim filler words like "um" by pausing silently for half a second.',
    ],
    nextQuestion,
    nextQuestionType: isFollowUp ? 'followup' : 'new',
    targetQuote: isFollowUp ? 'reduced manual entry time by half' : '',
    speaker,
    reason: isFollowUp ? 'Student mentioned a metric without explaining how it was measured.' : 'Moving to next planned prompt.',
    promptVersion: `${req.mode}-v1.0-mock`,
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const cors = getCorsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      if (!cors.allowed) {
        return new Response(null, { status: 403 });
      }
      return new Response(null, { status: 204, headers: cors.headers });
    }

    if (!cors.allowed) {
      return jsonResponse({ error: 'Origin not allowed.' }, 403, cors.headers);
    }

    if (url.pathname === '/api/health' && request.method === 'GET') {
      return jsonResponse(
        {
          ok: true,
          mode: env.MOCK_GEMINI === 'true' ? 'mock' : 'live',
          model: env.GEMINI_MODEL || 'gemini-2.5-flash',
        },
        200,
        cors.headers
      );
    }

    if (url.pathname === '/api/turn' && request.method === 'POST') {
      const contentLength = Number(request.headers.get('Content-Length') || '0');
      if (contentLength > MAX_BODY_BYTES) {
        return jsonResponse({ error: 'Audio or request payload is too large (max 6 MB).' }, 413, cors.headers);
      }

      let rawText = '';
      try {
        rawText = await request.text();
      } catch {
        return jsonResponse({ error: 'Unable to read request body.' }, 400, cors.headers);
      }
      if (rawText.length > MAX_BODY_BYTES) {
        return jsonResponse({ error: 'Audio or request payload is too large (max 6 MB).' }, 413, cors.headers);
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        return jsonResponse({ error: 'Invalid JSON body.' }, 400, cors.headers);
      }

      const validated = validateTurnPayload(parsed);
      if (!validated.ok) {
        return jsonResponse({ error: validated.error }, 400, cors.headers);
      }

      const store: QuotaStore = env.QUOTA_KV ?? memoryFallbackStore;
      const quotaResult = await checkAndConsumeQuota(store, validated.data.code, {
        inviteCodesRaw: env.INVITE_CODES,
        dailyCodeCap: Number(env.DAILY_CODE_CAP || '25'),
        globalDailyCap: Number(env.GLOBAL_DAILY_CAP || '300'),
      });

      if (!quotaResult.allowed) {
        return jsonResponse(
          {
            error: quotaResult.message,
            reason: quotaResult.reason,
          },
          quotaResult.status,
          cors.headers
        );
      }

      if (env.MOCK_GEMINI === 'true') {
        return jsonResponse(buildMockTurnResponse(validated.data), 200, cors.headers);
      }

      if (!env.GEMINI_API_KEY) {
        return jsonResponse(
          {
            error: 'Server Gemini key is not configured yet. You can enter your own free Gemini key to practise right away.',
            reason: 'missing_server_key',
          },
          503,
          cors.headers
        );
      }

      // Live Gemini integration is implemented in Phase 2
      return jsonResponse(
        {
          error: 'Live Gemini integration pending Phase 2.',
        },
        501,
        cors.headers
      );
    }

    return jsonResponse({ error: 'Not found.' }, 404, cors.headers);
  },
};
