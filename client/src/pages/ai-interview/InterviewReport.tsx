import { useEffect, useRef, useState } from 'react';
import { api, button, primary, Session, errorMessage } from './interviewApi';
export function InterviewReport({ session, onUpdate, onNew }: { session: Session; onUpdate: (s: Session) => void; onNew: () => void }) {
  const [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const pending = useRef(false), mounted = useRef(true);
  const next = async () => {
    if (pending.current) return;
    pending.current = true; setBusy(true); setError('');
    try { const result = await api.post<Session>(`/sessions/${session.id}/report`); if (mounted.current) onUpdate(result); }
    catch (e) { if (mounted.current) setError(errorMessage(e)); }
    finally { pending.current = false; if (mounted.current) setBusy(false); }
  };
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    if (session.status !== 'finalizing' || error || busy) return;
    const timer = setTimeout(next, 1500); return () => clearTimeout(timer);
  }, [session, error, busy]);
  return <div className="space-y-5">
    <section className="bg-white border rounded-2xl p-6"><h2 className="text-2xl font-bold mb-3">Your practice report</h2><p>{session.moduleTitle} · {session.difficulty} · {session.duration} minutes</p><p className="mt-2 text-gray-600">{session.status === 'completed' ? `Completed · ${session.completion}` : `Preparing feedback · ${session.feedback.length} of ${session.questions.length} ready`}</p><p className="text-sm text-gray-500 mt-3">Independent practice feedback grounded in reviewed reference answers.</p></section>
    {error && <div role="alert" className="rounded-md border border-amber-200 bg-amber-50 p-4"><p>{error} Your answers are saved; you do not need to repeat the interview.</p><button className={primary + ' mt-3'} aria-busy={busy} disabled={busy} onClick={next}>{busy ? 'Retrying…' : 'Retry feedback'}</button></div>}
    {session.status === 'finalizing' && !error && <p role="status">{busy ? 'Reviewing your answer…' : 'Preparing the next answer…'}</p>}
    {session.questions.map((q, i) => {
      const answer = session.answers.find(a => a.questionId === q.questionId);
      const draft = session.draft?.questionId === q.questionId ? session.draft.text : '';
      const feedback = session.feedback.find(f => f.questionId === q.questionId);
      return <article key={q.questionId} className="bg-white border rounded-2xl p-5 sm:p-7 space-y-4"><h3 className="text-lg font-semibold">{i + 1}. {q.question}</h3><div><h4 className="text-sm font-bold text-gray-500 mb-2">Your answer</h4><p className="whitespace-pre-wrap break-words">{answer?.skipped ? 'Not answered' : answer?.text || draft || 'Not answered'}</p></div><div className="border-t pt-4"><h4 className="text-sm font-bold text-now-primary mb-2">Feedback / How to improve</h4><p className="whitespace-pre-wrap">{feedback?.text || 'Feedback pending'}</p></div></article>;
    })}
    {session.status === 'completed' && <button className={button} onClick={onNew}>Start another practice</button>}
  </div>;
}
