import { useEffect, useRef, useState } from 'react';
import { api, button, primary, Session, errorMessage } from './interviewApi';
import { motion } from 'framer-motion';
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
  return <motion.div
    className="space-y-5"
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35 }}
  >
    <motion.section
      className="border border-emerald-200 bg-white p-5 shadow-sm sm:rounded-2xl sm:p-6"
      initial={{ scale: 0.98 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.3, delay: 0.1 }}
    ><div className="flex items-start gap-3"><span aria-hidden="true" className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">✓</span><div><h2 className="text-2xl font-bold">Your practice report</h2><p className="mt-2">{session.moduleTitle} · {session.difficulty} · {session.duration} minutes</p><p className="mt-2 text-gray-600">{session.status === 'completed' ? `Completed · ${session.completion}` : `Preparing feedback · ${session.feedback.length} of ${session.questions.length} ready`}</p><p className="mt-3 text-sm text-gray-500">Independent practice feedback grounded in reviewed reference answers.</p></div></div></motion.section>
    {error && <div role="alert" className="rounded-md border border-amber-200 bg-amber-50 p-4"><p>{error} Your answers are saved; you do not need to repeat the interview.</p><button className={primary + ' mt-3'} aria-busy={busy} disabled={busy} onClick={next}>{busy ? 'Retrying…' : 'Retry feedback'}</button></div>}
    {session.status === 'finalizing' && !error && <p role="status">{busy ? 'Reviewing your answer…' : 'Preparing the next answer…'}</p>}
    {session.questions.map((q, i) => {
      const answer = session.answers.find(a => a.questionId === q.questionId);
      const draft = session.draft?.questionId === q.questionId ? session.draft.text : '';
      const feedback = session.feedback.find(f => f.questionId === q.questionId);
      return <motion.article key={q.questionId} className="space-y-4 rounded-2xl border bg-white p-5 sm:p-7" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: Math.min(i * 0.06, 0.3) }}><h3 className="text-lg font-semibold">{i + 1}. {q.question}</h3><div><h4 className="mb-2 text-sm font-bold text-gray-500">Your answer</h4><p className="whitespace-pre-wrap break-words">{answer?.skipped ? 'Not answered' : answer?.text || draft || 'Not answered'}</p></div><div className="border-t pt-4"><h4 className="mb-2 text-sm font-bold text-now-primary">Feedback / How to improve</h4><p className="whitespace-pre-wrap">{feedback?.text || 'Feedback pending'}</p></div></motion.article>;
    })}
    {session.status === 'completed' && <button className={button} onClick={onNew}>Start another practice</button>}
  </motion.div>;
}
