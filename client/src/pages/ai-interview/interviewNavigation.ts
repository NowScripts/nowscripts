import type { NavigateFunction } from 'react-router-dom';

export function navigateFromInterview(navigate: NavigateFunction, historyLength: number) {
  navigate(historyLength > 1 ? -1 : '/learn');
}

export function leaveInterview(status: string | undefined, onCompletedReport: () => void, navigate: NavigateFunction, historyLength: number) {
  if (status === 'completed') {
    onCompletedReport();
    return;
  }
  navigateFromInterview(navigate, historyLength);
}