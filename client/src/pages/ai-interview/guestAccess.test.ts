import { beforeEach, expect, test, vi } from 'vitest';

const clients = vi.hoisted(() => ({
  local: { get: vi.fn(), post: vi.fn(), put: vi.fn(), interceptors: { response: { use: vi.fn() } } },
  authenticated: { get: vi.fn(), post: vi.fn(), put: vi.fn() },
}));
vi.mock('axios', () => ({ default: { create: () => clients.local } }));
vi.mock('../../interceptor/axiosInterceptor', () => ({ httpRequest: clients.authenticated }));
import { api, prepareLocalGuest, useAuthenticatedInterview, cancelInterviewAccessCheck } from './interviewApi';

beforeEach(() => {
  useAuthenticatedInterview();
  for (const client of [clients.local, clients.authenticated]) {
    client.get.mockReset(); client.post.mockReset(); client.put.mockReset();
  }
  const storage = new Map<string, string>();
  vi.stubGlobal('sessionStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  });
});

test('backend approval is required before guest identity creation', async () => {
  clients.local.get.mockResolvedValue({ data: { localGuestEnabled: false } });
  expect(await prepareLocalGuest()).toBe(false);
  expect(clients.local.post).not.toHaveBeenCalled();
});

test('guest API requests use only scoped credentials; authenticated flow restores the existing client', async () => {
  const token = 'a'.repeat(64); // Transport fixture only, never a real credential.
  clients.local.get.mockResolvedValueOnce({ data: { localGuestEnabled: true } });
  clients.local.post.mockResolvedValueOnce({ data: { token, expiresAt: new Date(Date.now() + 60000).toISOString() } });
  expect(await prepareLocalGuest()).toBe(true);
  clients.local.get.mockResolvedValueOnce({ data: { sessions: [] } });
  await api.get('/sessions');
  expect(clients.local.get).toHaveBeenLastCalledWith(expect.stringContaining('/sessions'), expect.objectContaining({ headers: expect.objectContaining({ 'X-Interview-Guest': token }) }));
  expect(clients.authenticated.get).not.toHaveBeenCalled();
  cancelInterviewAccessCheck();
  clients.local.get.mockRejectedValueOnce({ response: { status: 401 } });
  await expect(api.get('/sessions')).rejects.toEqual({ response: { status: 401 } });
  expect(clients.authenticated.get).not.toHaveBeenCalled();
  useAuthenticatedInterview();
  clients.authenticated.get.mockResolvedValueOnce({ data: { sessions: [] } });
  await api.get('/sessions');
  expect(clients.authenticated.get).toHaveBeenCalledWith(expect.stringContaining('/sessions'), expect.objectContaining({ headers: expect.not.objectContaining({ 'X-Interview-Guest': token }) }));
});

test('an in-flight guest setup cannot override a switch to authenticated access', async () => {
  let resolve: (value: any) => void = () => {};
  clients.local.get.mockResolvedValueOnce({ data: { localGuestEnabled: true } });
  clients.local.post.mockImplementationOnce(() => new Promise(done => { resolve = done; }));
  const pending = prepareLocalGuest();
  await vi.waitFor(() => expect(clients.local.post).toHaveBeenCalled());
  useAuthenticatedInterview();
  resolve({ data: { token: 'b'.repeat(64), expiresAt: new Date(Date.now() + 60000).toISOString() } });
  expect(await pending).toBe(false);
  clients.authenticated.get.mockResolvedValueOnce({ data: {} });
  await api.get('/sessions');
  expect(clients.authenticated.get).toHaveBeenCalled();
});
