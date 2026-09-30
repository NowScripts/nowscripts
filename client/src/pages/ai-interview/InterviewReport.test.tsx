// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vitest';

const { post } = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock('./interviewApi', () => ({
  api: { post }, button: 'button', primary: 'button', errorMessage: () => 'Request failed',
}));
import { InterviewReport } from './InterviewReport';

test('requests feedback when a finished session is finalizing', async () => {
  post.mockResolvedValue({ status: 'completed', feedback: [] });
  vi.useFakeTimers();
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  const session = {
    id: 'session-1', moduleId: 'csa-certification', duration: 10, difficulty: 'Beginner' as const,
    moduleTitle: 'CSA', status: 'finalizing' as const, serverNow: new Date().toISOString(),
    questions: [{ questionId: 'q1', question: 'Question', version: 'v1' }], answers: [], feedback: [],
  };
  await act(async () => { root.render(<InterviewReport session={session} onUpdate={() => {}} onNew={() => {}} />); });
  await act(async () => { await vi.advanceTimersByTimeAsync(1500); });
  expect(post).toHaveBeenCalledWith('/sessions/session-1/report');
  root.unmount(); container.remove(); vi.useRealTimers();
});