# Project Status — Communicator (AI Interview Practice Agent)

Last updated: Phase 1 complete (local metrics, follow-up validator, rate-limit logic, versioned prompts)

## Setup & Infrastructure
- GitHub repo & CI (secret check, lint/typecheck, Vitest, Playwright): DONE (Phase 0)
- Cloudflare Worker scaffold & mock mode: DONE (Phase 0)
- Design system tokens, shared components & mobile shell: DONE (Phase 0)
- Local metrics (WPM, fillers, RMS pauses), follow-up validator & /prompts/*.txt: DONE (Phase 1)

## P0 Core Loop
- 1. Voice conversation engine (MediaRecorder, ~2.5s silence auto-stop, SpeechSynthesis, Repeat/Skip): NOT STARTED
- 2. Mock HR interview (browser pdf.js resume extraction, role picker, TYAS, resume Qs, 2 follow-ups, 5/10m): NOT STARTED
- 3. Random-topic speaking (30 bundled topics, 1 or 2 min): NOT STARTED
- 4. Session report (WPM, fillers, pauses, rubric 1-5, quotes, top 3 fixes, transcript highlights, in-memory playback): NOT STARTED
- 5. Progress tracking (IndexedDB session scores & trends): NOT STARTED
- 6. Consent screen, invite codes with daily caps, global daily cap, BYOK 429 fallback: NOT STARTED
- 6a. Welcome screen, registry-driven guided tour, 5s mic test, Help page, tour Playwright test: NOT STARTED

## P1 Practice Features
- 7. "Tell me about yourself" builder: NOT STARTED
- 8. Answer rewriter (facts-only STAR rewrite + Try again before/after): NOT STARTED
- 9. Script reading (alignment, pace, punctuation pauses, experimental pitch/monotone): NOT STARTED
- 10. Question bank by role (15-20 Qs/role + sample outlines, labelled generic): NOT STARTED
- 11. Daily 2-minute speaking challenge & streak counter: NOT STARTED
- 12. PDF report (print CSS + Download PDF for session & history): NOT STARTED
- 13. Pilot instrumentation (anonymous events, thumbs, before/after ratings, friend-share, opt-in endpoint): NOT STARTED

## P2 Advanced Modes
- 14. Stress interview (pushback & timed fake interruptions): NOT STARTED
- 15. Panel interview (2-3 AI interviewers with distinct voices & speaker labels): NOT STARTED
- 16. Group discussion (3 AI participants + GD report metrics): NOT STARTED
- 17. Hinglish and Hindi practice (language toggle & voice fallback): NOT STARTED
- 18. Resume feedback (one Gemini call, nothing stored): NOT STARTED

## P3 Camera
- 19. In-browser camera feedback (self-hosted MediaPipe Face/Pose, eye contact % & posture steadiness, experimental): NOT STARTED

## P4 Testing & Docs
- 20. /eval/simulate.ts (5 student personas markdown report): NOT STARTED
- 21. /eval/golden.json + /eval/run.ts (5 placeholder examples): NOT STARTED
- 22. /eval/analyze-events.ts (Form CSV drop-off, gap >=4, return & friend-share rates): NOT STARTED
- 23. Docs (/README.md, /docs/college-pitch.md, /docs/tester-feedback-form.md, /docs/github-description.md): NOT STARTED
