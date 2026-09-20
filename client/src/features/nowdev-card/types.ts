export interface CardData {
  points: number | null;
  keys: number | null;
  level: string | null;
  remainingPoints: number | null;
  remainingKeys: number | null;
  nextLevel: string | null;
  mainline: number | null;
  micro: number | null;
  accreditation: number | null;
  suite: number | null;
  badges: number | null;
  inprogress: number | null;
  completed: number | null;
  achievements: number | null;
}

export type JobState = 'starting' | 'opening' | 'signing_in' | 'waiting_for_user' | 'capturing' | 'complete' | 'partial' | 'error' | 'cancelled';
export interface CaptureJob {
  id: string;
  state: JobState;
  message: string;
  data: CardData | null;
  displayName: string | null;
  missing: string[];
  capturedAt: string | null;
}
export interface Credentials { email: string; password: string; consent: boolean }
export interface CardSnapshot {
  data: CardData;
  displayName: string | null;
  partial: boolean;
  capturedAt: string | null;
}
