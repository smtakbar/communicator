import { describe, expect, it } from 'vitest';
import {
  assessMetric,
  computeWpm,
  countWords,
  detectFillers,
  detectPausesFromSamples,
} from '../../src/lib/metrics';

describe('src/lib/metrics', () => {
  it('computes word count and WPM from spoken duration', () => {
    const transcript = 'I built a React dashboard for our campus placement cell in three weeks';
    expect(countWords(transcript)).toBe(13);
    expect(computeWpm(transcript, 6)).toBe(130);
    expect(computeWpm('', 10)).toBe(0);
    expect(computeWpm(transcript, 0)).toBe(0);
  });

  it('detects approximate filler words and multi-word fillers', () => {
    const transcript = 'So, um, I basically built it like, you know, actually using Node and uh Express.';
    const res = detectFillers(transcript);
    expect(res.approximate).toBe(true);
    expect(res.counts['so']).toBe(1);
    expect(res.counts['um']).toBe(1);
    expect(res.counts['basically']).toBe(1);
    expect(res.counts['like']).toBe(1);
    expect(res.counts['you know']).toBe(1);
    expect(res.counts['actually']).toBe(1);
    expect(res.counts['uh']).toBe(1);
    expect(res.total).toBe(7);
  });

  it('detects pauses longer than 1.5s via RMS silence windows and excludes long pauses from spoken duration', () => {
    const sampleRate = 1000;
    const totalSec = 7;
    const samples = new Float32Array(sampleRate * totalSec);

    // 0.5s - 2.0s: speech (amplitude 0.1)
    for (let i = 500; i < 2000; i++) samples[i] = 0.1;
    // 2.0s - 4.0s: silence (2.0s > 1.5s pause!)
    // 4.0s - 5.0s: speech
    for (let i = 4000; i < 5000; i++) samples[i] = 0.12;
    // 5.0s - 6.0s: short 1.0s silence (<= 1.5s, not counted as long pause)
    // 6.0s - 6.5s: speech
    for (let i = 6000; i < 6500; i++) samples[i] = 0.08;

    const result = detectPausesFromSamples(samples, sampleRate, {
      rmsThreshold: 0.015,
      minPauseSec: 1.5,
      windowMs: 100,
    });

    expect(result.pauseCount).toBe(1);
    expect(result.longestPauseSec).toBeCloseTo(2.0, 1);
    expect(result.spokenDurationSec).toBeCloseTo(4.0, 1);
  });

  it('returns zero pauses and zero duration for silent audio', () => {
    const samples = new Float32Array(2000);
    const result = detectPausesFromSamples(samples, 1000);
    expect(result.pauseCount).toBe(0);
    expect(result.spokenDurationSec).toBe(0);
  });

  it('assesses metrics against target ranges', () => {
    expect(assessMetric('wpm', 135).status).toBe('good');
    expect(assessMetric('wpm', 80).status).toBe('needs_work');
    expect(assessMetric('fillers', 2).status).toBe('good');
    expect(assessMetric('fillers', 5).status).toBe('needs_work');
    expect(assessMetric('pauses', 1).status).toBe('good');
    expect(assessMetric('pauses', 4).status).toBe('needs_work');
  });
});
