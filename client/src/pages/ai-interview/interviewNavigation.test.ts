import { expect, test, vi } from 'vitest';
import { leaveInterview, navigateFromInterview } from './interviewNavigation';

test('goes back when history exists and falls back to learning for direct visits', () => {
  const navigate = vi.fn();
  navigateFromInterview(navigate, 3);
  expect(navigate).toHaveBeenCalledWith(-1);
  navigate.mockClear();
  navigateFromInterview(navigate, 1);
  expect(navigate).toHaveBeenCalledWith('/learn');
});

test('leaves a completed report for the interview hub without browser back', () => {
  const navigate = vi.fn();
  const resetReport = vi.fn();
  leaveInterview('completed', resetReport, navigate, 3);
  expect(resetReport).toHaveBeenCalledOnce();
  expect(navigate).not.toHaveBeenCalled();
});