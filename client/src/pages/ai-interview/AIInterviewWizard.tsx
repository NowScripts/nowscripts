import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/Auth';
import { InterviewSetup } from './InterviewSetup';
import { DeviceSetup } from './DeviceSetup';
import { LiveInterview } from './LiveInterview';
import { InterviewReport } from './InterviewReport';
import { useInterviewMedia } from './useInterviewMedia';
import { api, button, primary, Config, Module, Session, InterviewEligibility, errorMessage, useAuthenticatedInterview, cancelInterviewAccessCheck } from './interviewApi';
import { leaveInterview } from './interviewNavigation';
import { DailyInterviewLimit } from './DailyInterviewLimit';
import { AnimatePresence, motion } from 'framer-motion';

const localReportDate = (value?: string) => {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime())
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
    : 'Date unavailable';
};
const reportScore = (session: Session) => {
  const feedback = session.feedback.find(item => item.text.match(/\bScore:\s*(\d+)\s*\/\s*100\b/i));
  const score = feedback?.text.match(/\bScore:\s*(\d+)\s*\/\s*100\b/i)?.[1];
  return score ? `Score: ${score}/100` : 'Score pending';
};

export function AIInterviewWizard() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [access, setAccess] = useState<'checking' | 'authenticated' | 'login' | 'error'>('checking');
  const [accessRetry, setAccessRetry] = useState(0);
  const [modules, setModules] = useState<Module[]>([]), [evaluatorReady, setEvaluatorReady] = useState(false), [eligibility, setEligibility] = useState<InterviewEligibility | null>(null);
  const [session, setSession] = useState<Session | null>(null), [history, setHistory] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true), [busy, setBusy] = useState(false), [error, setError] = useState(''), [voucherNotice, setVoucherNotice] = useState('');
  const [starting, setStarting] = useState(false);
  const media = useInterviewMedia();
  const pending = useRef(false), requestId = useRef(crypto.randomUUID());
  const load = async (isCurrent: () => boolean = () => true) => {
    setLoading(true); setError('');
    try {
      const [catalog, saved, accessState] = await Promise.all([api.get<{ modules: Module[]; evaluatorReady: boolean }>('/catalog'), api.get<{ sessions: Session[] }>('/sessions'), api.get<InterviewEligibility>('/eligibility')]);
      if (!isCurrent()) return;
      setModules(catalog.modules); setEvaluatorReady(catalog.evaluatorReady); setHistory(saved.sessions); setEligibility(accessState);
      const active = saved.sessions.find(s => ['ready', 'in_progress', 'finalizing'].includes(s.status));
      if (active) {
        const restored = await api.get<Session>(`/sessions/${active.id}`);
        if (isCurrent()) setSession(restored);
      }
    } catch (e: any) { if (isCurrent()) { setError(errorMessage(e)); if (e?.response?.status === 429 && e.response.data) setEligibility(e.response.data); } }
    finally { if (isCurrent()) setLoading(false); }
  };
  useEffect(() => {
    if (isLoading) return;
    let active = true;
    setAccess('checking'); setSession(null); setHistory([]); setError('');
    useAuthenticatedInterview();
    const check = async () => {
      try {
        if (!active) return;
        setAccess(isAuthenticated ? 'authenticated' : 'login');
        if (isAuthenticated) await load(() => active);
      } catch (e) { if (active) { setError(errorMessage(e)); setAccess('error'); } }
    };
    void check();
    return () => { active = false; cancelInterviewAccessCheck(); };
  }, [isAuthenticated, isLoading, accessRetry]);
  const start = async (config?: Config) => {
    if (pending.current || !media.isCameraUsable()) return;
    pending.current = true; setBusy(true); setStarting(true); setError('');
    try {
      const ready = config ? await api.post<Session>('/sessions', { ...config, requestId: requestId.current }) : session!;
      setSession(ready);
      if (ready.status === 'ready' && media.isCameraUsable()) setSession(await api.post<Session>(`/sessions/${ready.id}/start`));
    } catch (e: any) {
      setStarting(false);
      if (e?.response?.status === 429) { setSession(null); setEligibility(e.response.data); setError(''); }
      else setError(errorMessage(e));
    }
    finally { pending.current = false; setBusy(false); setStarting(false); }
  };
  const cancel = async () => {
    setBusy(true);
    try { await api.post(`/sessions/${session!.id}/cancel`); media.stop(); setSession(null); requestId.current = crypto.randomUUID(); }
    catch (e) { setError(errorMessage(e)); }
    finally { setBusy(false); }
  };
  const backFromInterview = () => {
    leaveInterview(session?.status, () => {
      media.stop(); setSession(null); setError(''); requestId.current = crypto.randomUUID(); void load();
    }, navigate, window.history.length);
  };
  return <main className={`min-h-screen overflow-x-hidden bg-now-background px-3 pb-8 text-gray-900 sm:px-4 ${isAuthenticated ? 'pt-4 sm:pt-5' : 'pt-16 sm:pt-20'}`}><div className="mx-auto min-w-0 max-w-6xl">
    <header className="mb-5 sm:mb-6"><button type="button" className="rounded-sm text-sm text-gray-600 transition-colors duration-150 hover:text-gray-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-now-primary focus-visible:ring-offset-2 motion-reduce:transition-none" onClick={backFromInterview}>← Back</button><h1 className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl">ServiceNow AI Interview</h1><p className="mt-1 max-w-2xl text-sm leading-relaxed text-gray-600">Choose your practice session. Speak or type your answers.</p></header>
    {access === 'error' && <div role="alert" className="mb-5 rounded-xl border p-4">{error}<button className={button + ' ml-3'} onClick={() => setAccessRetry(value => value + 1)}>Retry access check</button></div>}
    {isLoading || access === 'checking' ? <p>Checking sign-in…</p> : (access === 'login' || access === 'error') ? <div className="bg-white border rounded-2xl p-6"><p className="mb-4">Sign in to save your interview and return to your report.</p><Link className={primary} to="/signin/in">Sign in</Link></div> : <>
      {voucherNotice && <div role="status" className="mb-5 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">{voucherNotice}</div>}
      {error && <div role="alert" className="mb-5 rounded-md border border-amber-200 bg-amber-50 p-4">{error} {!session && <button className={button + ' ml-3'} onClick={() => load()}>Retry connection</button>}</div>}
      <AnimatePresence>
        {starting && <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="mb-4 overflow-hidden rounded-xl border border-now-primary/20 bg-white text-sm text-gray-700 shadow-sm motion-reduce:transition-none"
        >
          <div className="flex flex-col sm:flex-row sm:items-stretch">
            <div className="relative h-40 shrink-0 overflow-hidden sm:h-auto sm:w-56">
              <img
                src="/images/developer_hero_bg.png"
                alt="Candidate preparing for a technical interview"
                className="h-full w-full object-cover"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-gray-950/45 to-transparent sm:bg-gradient-to-r" />
              <span aria-hidden="true" className="absolute bottom-3 left-3 h-6 w-6 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none" />
            </div>
            <div className="flex items-center gap-3 p-4 sm:p-5">
              <span aria-hidden="true" className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-now-primary/20 border-t-now-primary motion-reduce:animate-none" />
              <div>
                <p className="font-semibold text-gray-800">Preparing your interview…</p>
                <p className="mt-1 text-sm font-normal text-gray-600">Your timer starts when the first question is ready.</p>
              </div>
            </div>
          </div>
        </motion.div>}
      </AnimatePresence>
      {loading ? <p role="status">Loading saved interviews… A cold server may take a moment.</p> : session?.status === 'in_progress' ? <LiveInterview key={session.id} session={session} media={media} onUpdate={setSession} /> : session && ['finalizing', 'completed'].includes(session.status) ? <InterviewReport session={session} onUpdate={setSession} onNew={() => { setSession(null); requestId.current = crypto.randomUUID(); load(); }} /> : session?.status === 'ready' ? <section className="min-w-0 space-y-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6"><h2 className="text-xl font-bold">Your questions are ready</h2><p className="leading-relaxed text-gray-700">{session.moduleTitle} · {session.difficulty} · {session.duration} minutes. Your timer has not started.</p><div className="pt-1"><DeviceSetup media={media} /></div><div className="sticky bottom-3 z-10 -mx-1 flex flex-col gap-3 border-t border-gray-200 bg-white/95 px-1 pt-4 backdrop-blur sm:static sm:mx-0 sm:flex-row sm:border-0 sm:bg-transparent sm:px-0 sm:pt-0 sm:backdrop-blur-0"><button className={primary + ' w-full sm:w-auto'} aria-busy={busy} disabled={busy || !media.camera} onClick={() => start()}>{busy ? 'Starting interview…' : 'Start prepared interview'}</button><button className={button + ' w-full sm:w-auto'} disabled={busy} onClick={cancel}>{busy ? 'Cancelling…' : 'Cancel setup'}</button></div></section> : eligibility && !eligibility.allowed ? <DailyInterviewLimit eligibility={eligibility} user={user} onChanged={() => void load()} onRedeemed={() => setVoucherNotice('Voucher redeemed successfully. Your additional interview is ready.')} /> : <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm sm:p-5"><InterviewSetup modules={modules} evaluatorReady={evaluatorReady} media={media} onNext={start} busy={busy} /></section>}
      {!session && history.some(s => s.status === 'completed') && <section className="mt-8" aria-labelledby="recent-reports-title"><h2 id="recent-reports-title" className="mb-3">Recent reports</h2><div className="space-y-3">{history.filter(s => s.status === 'completed').map(s => <button key={s.id} className={button + ' w-full justify-between gap-3 text-left'} onClick={() => { media.stop(); setSession(s); }}><span className="min-w-0"><span className="block truncate text-gray-950">{s.moduleTitle}</span><span className="mt-1 block text-sm text-gray-600">{s.duration} minutes · {s.difficulty}</span></span><span className="shrink-0 text-right text-xs text-gray-500"><span className="block text-gray-700">{reportScore(s)}</span><span className="block capitalize">{s.status}</span><time className="block" dateTime={s.updatedAt}>{localReportDate(s.updatedAt)}</time></span></button>)}</div></section>}
    </>}
  </div></main>;
}
