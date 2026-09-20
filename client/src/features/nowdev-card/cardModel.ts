import { CardData, CaptureJob, JobState } from './types';

export const EMPTY: CardData = Object.freeze({ points: null, keys: null, level: null, remainingPoints: null, remainingKeys: null, nextLevel: null, mainline: null, micro: null, accreditation: null, suite: null, badges: null, inprogress: null, completed: null, achievements: null });
export const TERMINAL = new Set<JobState>(['complete', 'partial', 'error', 'cancelled']);
export const numberText = (value: number | null) => value == null ? '—' : new Intl.NumberFormat('en-US').format(value);
export const levelText = (value: string | null) => value ? value.replace(/\s+-\s+/g, ' · ') : 'Level unavailable';
export const levelNumber = (value: string | null) => value?.match(/\bLevel\s+(\d+)$/i)?.[1]?.padStart(2, '0') ?? '—';
export function progress(data: CardData): number | null {
  return data.points != null && data.remainingPoints != null && data.points + data.remainingPoints > 0
    ? Math.min(100, 100 * data.points / (data.points + data.remainingPoints)) : null;
}
export function nextCopy(data: CardData): string {
  if (data.remainingPoints == null && data.remainingKeys == null) return 'Next-level requirements unavailable';
  const parts: string[] = [];
  if (data.remainingPoints != null) parts.push(`${numberText(data.remainingPoints)} ${data.remainingPoints === 1 ? 'point' : 'points'}`);
  if (data.remainingKeys != null) parts.push(`${numberText(data.remainingKeys)} ${data.remainingKeys === 1 ? 'key' : 'keys'}`);
  return `${parts.join(' + ')} to ${data.nextLevel ? levelText(data.nextLevel) : 'the next level'}`;
}
export const FIELD_LABELS: Record<string, string> = {
  points: 'Learning points', keys: 'Keys', level: 'Level', remainingPoints: 'Remaining points', remainingKeys: 'Remaining keys', nextLevel: 'Next level',
  mainline: 'Mainline certifications', micro: 'Micro-certifications', accreditation: 'Accreditations', suite: 'Suite credentials', badges: 'Badges',
  inprogress: 'In progress', completed: 'Completed', achievements: 'Achievements', displayName: 'Account name'
};
export const STATE_LABELS: Record<JobState, string> = {
  starting: 'Starting capture', opening: 'Opening ServiceNow', signing_in: 'Signing in', waiting_for_user: 'Continue in the browser',
  capturing: 'Reading achievements', complete: 'Capture complete', partial: 'Partial capture', error: 'Capture needs attention', cancelled: 'Capture cancelled'
};

// Validate the companion boundary and copy only known fields. Never accept raw account objects.
export function readJob(input: unknown): CaptureJob {
  const value = input as Partial<CaptureJob> | null;
  if (!value || typeof value.id !== 'string' || !/^[A-Za-z0-9_-]{32}$/.test(value.id) || !value.state || !Object.prototype.hasOwnProperty.call(STATE_LABELS, value.state)) {
    throw new Error('The local companion returned an invalid capture response.');
  }
  let data: CardData | null = null;
  if (value.data && typeof value.data === 'object') {
    data = { ...EMPTY };
    for (const key of Object.keys(EMPTY) as (keyof CardData)[]) {
      const field = value.data[key];
      if (key === 'level' || key === 'nextLevel') {
        data[key] = typeof field === 'string' && field.trim() && field.length <= 100 ? field.trim() : null;
      } else {
        data[key] = typeof field === 'number' && Number.isSafeInteger(field) && field >= 0 && field <= 1_000_000_000 ? field : null;
      }
    }
  }
  if ((value.state === 'complete' || value.state === 'partial') && (!data || Object.values(data).every(field => field === null))) {
    throw new Error('The capture contained no usable statistics.');
  }
  return {
    id: value.id, state: value.state, data,
    message: typeof value.message === 'string' ? value.message : STATE_LABELS[value.state],
    displayName: typeof value.displayName === 'string' && value.displayName.trim() && value.displayName.length <= 200 ? value.displayName.trim() : null,
    missing: Array.isArray(value.missing) ? value.missing.filter(key => typeof key === 'string' && Object.prototype.hasOwnProperty.call(FIELD_LABELS, key)) : [],
    capturedAt: typeof value.capturedAt === 'string' && Number.isFinite(Date.parse(value.capturedAt)) ? value.capturedAt : null
  };
}
