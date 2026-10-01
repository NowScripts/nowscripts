import { httpRequest } from '../../interceptor/axiosInterceptor';
import { url } from '../../baseUrl';
import axios from 'axios';
export type Difficulty = 'Beginner' | 'Medium' | 'Hard';
export interface Config { moduleId: string; duration: number; difficulty: Difficulty }
export interface Session extends Config {
  id: string; moduleTitle: string; status: 'ready' | 'in_progress' | 'finalizing' | 'completed' | 'cancelled'; updatedAt?: string;
  deadline?: string; serverNow: string; completion?: string;
  questions: { questionId: string; question: string; version: string }[];
  answers: { questionId: string; text: string; skipped: boolean }[];
  draft?: { questionId: string; text: string };
  feedback: { questionId: string; text: string; status: string }[];
}
export interface Module { id: string; title: string; difficulties: Difficulty[] }
export interface InterviewEligibility {
  allowed: boolean;
  isAdmin: boolean;
  normalUsed: boolean;
  voucherCredits: number;
  reason?: 'DAILY_LIMIT_REACHED';
  nextAvailableAt?: string;
}
const base = `${(url || '').replace(/\/$/, '').replace(/\/api$/, '')}/api/ai/interview`;
// Guest 401s must never invoke the global login refresh/redirect interceptor.
const localClient = axios.create({ timeout: 25000 });
const guestStorageKey = 'nowscripts.ai-interview.local-guest';
let guestToken: string | null = null;
let accessGeneration = 0;
localClient.interceptors.response.use(response => response, error => {
  if (error.response?.status === 401) sessionStorage.removeItem(guestStorageKey);
  return Promise.reject(error);
});
export const useAuthenticatedInterview = () => { accessGeneration++; guestToken = null; };
// Leaving the page invalidates setup work without routing queued guest requests
// through the global login client.
export const cancelInterviewAccessCheck = () => { accessGeneration++; };
export async function prepareLocalGuest() {
  const generation = ++accessGeneration;
  let token: string | null = null;
  guestToken = null;
  const { data } = await localClient.get<{ localGuestEnabled: boolean }>(base + '/access');
  if (!data.localGuestEnabled) return false;
  const saved = sessionStorage.getItem(guestStorageKey);
  if (saved) {
    try {
      const value = JSON.parse(saved);
      if (typeof value.token === 'string' && /^[a-f0-9]{64}$/.test(value.token) && Date.parse(value.expiresAt) > Date.now()) token = value.token;
    } catch { sessionStorage.removeItem(guestStorageKey); }
  }
  if (!token) {
    const { data: identity } = await localClient.post<{ token: string; expiresAt: string }>(base + '/guest');
    if (generation !== accessGeneration) return false;
    token = identity.token;
    sessionStorage.setItem(guestStorageKey, JSON.stringify(identity));
  }
  if (generation !== accessGeneration) return false;
  guestToken = token;
  return true;
}
const transport = () => guestToken ? localClient : httpRequest;
const clientTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const headers = () => ({ ...(guestToken ? { 'X-Interview-Guest': guestToken } : {}), 'X-Client-Timezone': clientTimezone });
export const api = {
  get: async <T,>(path: string) => (await transport().get<T>(base + path, { timeout: 25000, headers: headers() })).data,
  post: async <T,>(path: string, body = {}) => (await transport().post<T>(base + path, body, { timeout: 45000, headers: headers() })).data,
  draft: async (id: string, questionId: string, text: string) => transport().put(base + `/sessions/${id}/draft`, { questionId, text }, { timeout: 15000, headers: headers() }),
};
export const errorMessage = (error: any) => error?.response?.data?.message || 'Connection interrupted. Your saved progress is retained. Please retry.';
export const button = 'inline-flex min-h-10 items-center justify-center rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-800 transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out hover:border-now-primary hover:bg-gray-50 hover:text-gray-950 hover:shadow-sm active:scale-[0.99] active:border-now-primary active:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-now-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transform-none motion-reduce:transition-none';
export const primary = button + ' !border-now-primary !bg-now-primary !text-white hover:!bg-now-accent hover:!text-white active:!bg-rose-700';
