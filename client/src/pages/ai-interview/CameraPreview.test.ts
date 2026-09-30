import { expect, test } from 'vitest';
import { elapsedInterviewSeconds, formatElapsed } from './CameraPreview';

test('elapsed time comes from persisted session timing, including after refresh', () => {
  const start = Date.parse('2026-09-28T10:00:00Z');
  const deadline = new Date(start + 15 * 60000).toISOString();
  expect(elapsedInterviewSeconds(undefined, 15, start)).toBe(0);
  expect(elapsedInterviewSeconds(deadline, 15, start)).toBe(0);
  expect(elapsedInterviewSeconds(deadline, 15, start + 125999)).toBe(125);
  // A fresh component at the same server-corrected time has the same elapsed value.
  expect(elapsedInterviewSeconds(deadline, 15, start + 125999)).toBe(125);
  expect(elapsedInterviewSeconds(deadline, 15, start - 1000)).toBe(0);
  expect(formatElapsed(0)).toBe('00:00:00');
  expect(formatElapsed(125)).toBe('00:02:05');
  expect(formatElapsed(3661)).toBe('01:01:01');
});
