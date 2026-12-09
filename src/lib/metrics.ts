export interface FillerResult {
  total: number;
  counts: Record<string, number>;
  matches: Array<{ word: string; index: number }>;
  approximate: true;
}

export interface PauseSpan {
  startSec: number;
  endSec: number;
  durationSec: number;
}

export interface PauseAnalysis {
  pauseCount: number;
  longestPauseSec: number;
  spokenDurationSec: number;
  totalSpanSec: number;
  pauses: PauseSpan[];
}

export interface MetricAssessment {
  status: 'good' | 'needs_work';
  targetLabel: string;
}

const FILLER_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'you know', regex: /\byou\s+know\b/gi },
  { label: 'um', regex: /\bum+\b/gi },
  { label: 'uh', regex: /\buh+\b/gi },
  { label: 'like', regex: /\blike\b/gi },
  { label: 'basically', regex: /\bbasically\b/gi },
  { label: 'actually', regex: /\bactually\b/gi },
  { label: 'so', regex: /\bso\b/gi },
];

export function countWords(transcript: string): number {
  const trimmed = transcript.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function computeWpm(transcript: string, spokenDurationSec: number): number {
  const words = countWords(transcript);
  if (words === 0 || spokenDurationSec <= 0) return 0;
  return Math.round((words / spokenDurationSec) * 60);
}

export function detectFillers(transcript: string): FillerResult {
  const counts: Record<string, number> = {};
  const matches: Array<{ word: string; index: number }> = [];

  for (const { label, regex } of FILLER_PATTERNS) {
    regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(transcript)) !== null) {
      counts[label] = (counts[label] ?? 0) + 1;
      matches.push({ word: label, index: m.index });
    }
  }

  matches.sort((a, b) => a.index - b.index);

  return {
    total: matches.length,
    counts,
    matches,
    approximate: true,
  };
}

export function detectPausesFromSamples(
  samples: Float32Array,
  sampleRate: number,
  options?: {
    rmsThreshold?: number;
    minPauseSec?: number;
    windowMs?: number;
  }
): PauseAnalysis {
  const rmsThreshold = options?.rmsThreshold ?? 0.015;
  const minPauseSec = options?.minPauseSec ?? 1.5;
  const windowMs = options?.windowMs ?? 100;

  if (samples.length === 0 || sampleRate <= 0) {
    return {
      pauseCount: 0,
      longestPauseSec: 0,
      spokenDurationSec: 0,
      totalSpanSec: 0,
      pauses: [],
    };
  }

  const windowSamples = Math.max(1, Math.floor((sampleRate * windowMs) / 1000));
  const windowSec = windowSamples / sampleRate;
  const activeFlags: boolean[] = [];

  for (let offset = 0; offset < samples.length; offset += windowSamples) {
    const end = Math.min(samples.length, offset + windowSamples);
    let sumSq = 0;
    for (let i = offset; i < end; i++) {
      const s = samples[i];
      sumSq += s * s;
    }
    const rms = Math.sqrt(sumSq / (end - offset));
    activeFlags.push(rms >= rmsThreshold);
  }

  const firstActive = activeFlags.indexOf(true);
  const lastActive = activeFlags.lastIndexOf(true);

  if (firstActive === -1 || lastActive === -1) {
    return {
      pauseCount: 0,
      longestPauseSec: 0,
      spokenDurationSec: 0,
      totalSpanSec: 0,
      pauses: [],
    };
  }

  const pauses: PauseSpan[] = [];
  let silenceRunStart: number | null = null;

  for (let w = firstActive; w <= lastActive; w++) {
    if (!activeFlags[w]) {
      if (silenceRunStart === null) silenceRunStart = w;
    } else if (silenceRunStart !== null) {
      const durationSec = (w - silenceRunStart) * windowSec;
      if (durationSec > minPauseSec) {
        pauses.push({
          startSec: Number((silenceRunStart * windowSec).toFixed(2)),
          endSec: Number((w * windowSec).toFixed(2)),
          durationSec: Number(durationSec.toFixed(2)),
        });
      }
      silenceRunStart = null;
    }
  }

  const totalSpanSec = Number(((lastActive - firstActive + 1) * windowSec).toFixed(2));
  const longPauseSum = pauses.reduce((acc, p) => acc + p.durationSec, 0);
  const spokenDurationSec = Number(Math.max(0.5, totalSpanSec - longPauseSum).toFixed(2));
  const longestPauseSec = pauses.reduce((max, p) => Math.max(max, p.durationSec), 0);

  return {
    pauseCount: pauses.length,
    longestPauseSec: Number(longestPauseSec.toFixed(2)),
    spokenDurationSec,
    totalSpanSec,
    pauses,
  };
}

export function assessMetric(kind: 'wpm' | 'fillers' | 'pauses', value: number): MetricAssessment {
  if (kind === 'wpm') {
    return {
      status: value >= 110 && value <= 160 ? 'good' : 'needs_work',
      targetLabel: '110–160 WPM',
    };
  }
  if (kind === 'fillers') {
    return {
      status: value <= 3 ? 'good' : 'needs_work',
      targetLabel: '0–3 per answer',
    };
  }
  return {
    status: value <= 2 ? 'good' : 'needs_work',
    targetLabel: '0–2 (>1.5 s)',
  };
}
