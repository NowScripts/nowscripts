import type { NavigateFunction } from 'react-router-dom';

export function navigateFromInterview(navigate: NavigateFunction, historyLength: number) {
  if (historyLength > 1) {
    navigate(-1);
  } else {
    navigate('/learn');
  }
}

export function leaveInterview(status: string | undefined, onCompletedReport: () => void, navigate: NavigateFunction, historyLength: number) {
  if (status === 'completed') {
    onCompletedReport();
    return;
  }
  navigateFromInterview(navigate, historyLength);
}