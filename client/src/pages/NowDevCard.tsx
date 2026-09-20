import { CSSProperties, FormEvent, useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ArrowUpRight, CheckCircle2, KeyRound, Loader2, Monitor, ShieldCheck, X } from 'lucide-react';
import { SEO } from '../components/SEO';
import { EMPTY, FIELD_LABELS, levelNumber, levelText, nextCopy, numberText, progress, STATE_LABELS } from '../features/nowdev-card/cardModel';
import { downloadCard } from '../features/nowdev-card/renderCard';
import { useCapture } from '../features/nowdev-card/useCapture';
import { url as backendUrl } from '../baseUrl';

export default function NowDevCard() {
  const capture = useCapture(backendUrl);
  const formRef = useRef<HTMLFormElement>(null);
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState('');
  const [actionBusy, setActionBusy] = useState(false);
  const [generatedNotice, setGeneratedNotice] = useState(false);
  const [navbarMetrics, setNavbarMetrics] = useState({ height: 64, offset: 64 });
  useEffect(() => {
    const form = formRef.current;
    const clear = () => form?.reset();
    window.addEventListener('pagehide', clear);
    return () => { window.removeEventListener('pagehide', clear); clear(); };
  }, []);
  useEffect(() => {
    const measureNavbar = () => {
      const landing = document.getElementById('landing-navbar');
      const navbar = (landing?.closest('header') ?? document.getElementById('main-navbar')) as HTMLElement | null;
      if (!navbar) return;
      const height = Math.ceil(navbar.getBoundingClientRect().height);
      const offset = window.getComputedStyle(navbar).position === 'fixed' ? height : 0;
      setNavbarMetrics(current => current.height === height && current.offset === offset ? current : { height, offset });
    };
    measureNavbar();
    window.addEventListener('resize', measureNavbar);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measureNavbar);
    const landing = document.getElementById('landing-navbar');
    const navbar = (landing?.closest('header') ?? document.getElementById('main-navbar')) as HTMLElement | null;
    if (navbar) observer?.observe(navbar);
    return () => { window.removeEventListener('resize', measureNavbar); observer?.disconnect(); };
  }, []);
  const local = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  const result = capture.job && ['complete', 'partial'].includes(capture.job.state) ? capture.job : null;
  useEffect(() => {
    if (!result) return;
    setGeneratedNotice(true);
    const timer = window.setTimeout(() => setGeneratedNotice(false), 8000);
    return () => window.clearTimeout(timer);
  }, [result?.id, result?.state]);
  const data = result?.data ?? EMPTY;
  const percent = progress(data);
  const fieldClass = 'min-w-0 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-now-primary disabled:opacity-50';
  const buttonClass = 'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-now-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = form.elements.namedItem('learning-email') as HTMLInputElement;
    const password = form.elements.namedItem('learning-password') as HTMLInputElement;
    const consent = form.elements.namedItem('capture-consent') as HTMLInputElement;
    const credentials = { email: email.value.trim(), password: password.value, consent: consent.checked };
    email.value = ''; password.value = '';
    setExportMessage('');
    void capture.start(credentials);
  }
  async function act(action: () => Promise<void> | undefined) {
    setActionBusy(true);
    try { await action(); } finally { setActionBusy(false); }
  }
  async function exportPng() {
    if (!result?.data) return;
    setExporting(true); setExportMessage('');
    try {
      await downloadCard({ data: result.data, displayName: result.displayName, partial: result.state === 'partial', capturedAt: result.capturedAt });
      setExportMessage('PNG ready. Check your downloads.');
    } catch { setExportMessage('Could not export the PNG. Please try again in a browser with canvas support.'); }
    finally { setExporting(false); }
  }

  return (
    <main
      className="min-h-screen bg-now-background text-now-text font-sans lg:mt-[var(--nowdev-navbar-offset)] lg:h-[calc(100dvh-var(--nowdev-navbar-height))] lg:min-h-0"
      style={{ '--nowdev-navbar-height': `${navbarMetrics.height}px`, '--nowdev-navbar-offset': `${navbarMetrics.offset}px` } as CSSProperties}
    >
      <SEO title="NowDev Card | NowScripts" description="Capture your ServiceNow University learning achievements locally, preview your card, and download a PNG." canonicalUrl="https://www.nowscripts.in/nowdev-card" />
      {generatedNotice && result && (
        <div className="fixed right-4 top-24 z-50 w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-emerald-200 bg-white p-4 shadow-xl sm:right-6" role="status" aria-live="assertive">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 rounded-full bg-emerald-100 p-2 text-emerald-700"><CheckCircle2 size={20} /></span>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-gray-900">Your card has been generated</p>
              <p className="mt-1 text-sm leading-relaxed text-gray-600">{result.state === 'partial' ? 'Available achievements were captured. Missing values are marked clearly.' : 'Your latest achievements are ready to preview and download.'}</p>
              <button type="button" className="mt-3 text-sm font-bold text-now-primary hover:underline" onClick={() => { document.getElementById('achievement-card-preview')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); setGeneratedNotice(false); }}>View your card</button>
            </div>
            <button type="button" className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700" aria-label="Dismiss notification" onClick={() => setGeneratedNotice(false)}><X size={18} /></button>
          </div>
        </div>
      )}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:flex lg:h-full lg:flex-col lg:px-8 lg:py-2">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3 lg:mb-2 lg:shrink-0 lg:flex-nowrap lg:items-center">
          <div className="max-w-2xl lg:flex lg:max-w-none lg:items-baseline lg:gap-4">
            <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-now-primary lg:hidden">NowDev Card</p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:whitespace-nowrap lg:text-2xl">A little card. A lot of progress.</h1>
            <p className="mt-1 text-sm leading-relaxed text-gray-500 lg:mt-0">Your ServiceNow achievements, captured from your learning dashboard and ready to share.</p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-600"><Monitor size={15} /> Local browser capture</span>
        </div>
        {!local && <div role="status" className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-amber-900">Capture requires NowScripts running on your desktop. Open <strong>http://localhost:5173/nowdev-card</strong> with the normal backend running. This hosted page cannot start a ServiceNow login on your computer.</div>}
        <div className="grid items-start gap-7 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(290px,360px)_minmax(0,1fr)] lg:gap-6">
          <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-card sm:p-6 lg:h-full lg:overflow-y-auto" aria-label="Capture controls">
            <h2 className="text-lg font-bold">Connect your learning account</h2>
            <p className="mb-6 mt-2 text-sm leading-relaxed text-gray-500">A temporary browser opens on your computer. Complete any MFA, CAPTCHA, or company SSO there.</p>
            <form ref={formRef} onSubmit={start} autoComplete="off" className="space-y-4">
              <div>
                <label htmlFor="learning-email" className="mb-2 block text-sm font-semibold">Learning account email</label>
                <input id="learning-email" name="learning-email" type="email" maxLength={254} autoComplete="off" required placeholder="you@example.com" className={fieldClass} disabled={!capture.connected || capture.busy || !local} />
              </div>
              <div>
                <label htmlFor="learning-password" className="mb-2 block text-sm font-semibold">Learning account password</label>
                <input id="learning-password" name="learning-password" type="password" maxLength={1024} autoComplete="off" required className={fieldClass} disabled={!capture.connected || capture.busy || !local} />
              </div>
              <label className="flex items-start gap-3 text-xs leading-relaxed text-gray-600">
                <input name="capture-consent" type="checkbox" required className="mt-1 h-4 w-4 shrink-0 accent-[#FF5A5F]" disabled={!capture.connected || capture.busy || !local} />
                <span>This is my account. I authorize a one-time sign-in and achievement capture.</span>
              </label>
              <button type="submit" className={`${buttonClass} w-full bg-now-primary text-white hover:bg-now-accent`} disabled={!local || !capture.connected || capture.busy} aria-busy={capture.busy}>
                {capture.busy ? <Loader2 size={17} className="animate-spin" /> : <ArrowUpRight size={17} />}
                {capture.busy ? 'Capture in progress' : result ? 'Capture again' : 'Sign in & fetch achievements'}
              </button>
            </form>
            <div role="status" aria-live="polite" className={`mt-5 rounded-xl border p-4 text-sm leading-relaxed ${capture.interrupted || capture.job?.state === 'error' ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-gray-200 bg-gray-50 text-gray-600'}`}>
              <p className="font-bold text-gray-900">{capture.interrupted ? 'Capture needs attention' : capture.job ? STATE_LABELS[capture.job.state] : capture.connected ? 'Ready' : 'Capture service'}</p>
              <p className="mt-1">{capture.message}</p>
            </div>
            {capture.busy && capture.job && <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" disabled={actionBusy} className={`${buttonClass} border border-gray-200 hover:bg-gray-50`} onClick={() => void act(capture.openDashboard)}>Open dashboard <ArrowUpRight size={15} /></button>
              <button type="button" disabled={actionBusy} className={`${buttonClass} text-red-700 hover:bg-red-50`} onClick={() => { formRef.current?.reset(); void act(capture.cancel); }}><X size={15} /> Cancel</button>
            </div>}
            {capture.interrupted && <div className="mt-3 space-y-2">
              <button type="button" className={`${buttonClass} w-full border border-gray-200`} onClick={capture.retryStatus}>Retry status</button>
              <button type="button" className="w-full rounded-lg p-2 text-xs font-semibold text-gray-600 underline focus-visible:ring-2 focus-visible:ring-now-primary" onClick={() => { formRef.current?.reset(); capture.releaseSession(); }}>I closed the ServiceNow window — release session</button>
            </div>}
            <div className="mt-6 flex gap-3 border-t border-gray-100 pt-5 text-xs leading-relaxed text-gray-500">
              <ShieldCheck size={19} className="mt-0.5 shrink-0 text-now-primary" />
              <p>Credentials stay in memory and clear after use. No passwords or login sessions are saved by this feature. Each capture opens a fresh browser session.</p>
            </div>
          </section>
          <section id="achievement-card-preview" className="min-w-0 scroll-mt-24 lg:flex lg:h-full lg:min-h-0 lg:flex-col" aria-label="Achievement card preview">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-3 lg:mb-1 lg:shrink-0">
              <h2 className="text-base font-bold">Your achievement card</h2>
              <span className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs text-gray-500">{result ? result.state === 'partial' ? 'Partial capture' : 'Browser capture' : 'Awaiting capture'}</span>
            </div>
            <div className="aspect-[12/11] w-full overflow-hidden rounded-2xl bg-[#12343b] p-3 text-[#f4f8ee] shadow-xl sm:p-4 lg:mx-auto lg:h-full lg:min-h-0 lg:w-auto lg:max-w-full lg:p-4 2xl:h-auto 2xl:w-full 2xl:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[9px] text-[#afc4bd] sm:text-xs lg:text-[9px] 2xl:text-xs"><span className="text-base font-bold text-white sm:text-xl lg:text-base 2xl:text-xl">nowscripts<span className="text-now-primary">.</span></span><span>ServiceNow University</span></div>
              <div className="my-2 flex items-center gap-3 sm:my-4 lg:my-2 2xl:my-3">
                <div className="flex h-10 w-9 shrink-0 flex-col items-center justify-center rounded-lg rounded-br-2xl bg-[#c5f36b] text-[#12343b] sm:h-16 sm:w-12 lg:h-10 lg:w-9 2xl:h-14 2xl:w-12"><span className="text-[7px] font-bold tracking-widest sm:text-[9px] lg:text-[7px] 2xl:text-[8px]">LEVEL</span><strong className="text-base sm:text-2xl lg:text-base 2xl:text-xl">{levelNumber(data.level)}</strong></div>
                <div className="min-w-0"><p className="break-words text-[10px] text-[#afc4bd] sm:text-sm lg:text-[10px] 2xl:text-xs">{result ? result.displayName ?? 'Name unavailable' : 'Your account name will appear here'}</p><h3 className="break-words text-sm font-bold sm:mt-1 sm:text-xl lg:mt-0 lg:text-sm 2xl:mt-1 2xl:text-xl">{levelText(data.level)}</h3></div>
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
                <div className="min-w-0"><p className="break-all text-2xl font-bold tracking-tight sm:text-4xl lg:text-2xl 2xl:text-4xl" style={{ fontSize: numberText(data.points).length > 9 ? 'clamp(1.2rem, 4vw, 2.5rem)' : undefined }}>{numberText(data.points)}</p><p className="text-[9px] text-[#afc4bd] sm:mt-1 sm:text-xs lg:mt-0 lg:text-[9px] 2xl:mt-1 2xl:text-xs">Learning points</p></div>
                <div className="max-w-[150px] border-l border-[#35545a] pl-3 sm:pl-4 lg:pl-3 2xl:pl-4"><div className="flex items-center gap-1 sm:gap-2 lg:gap-1 2xl:gap-2"><KeyRound size={16} className="shrink-0 text-[#c5f36b]" /><strong className="break-all text-base sm:text-xl lg:text-base 2xl:text-xl">{numberText(data.keys)}</strong></div><p className="text-[9px] text-[#afc4bd] sm:mt-1 sm:text-xs lg:mt-0 lg:text-[9px] 2xl:mt-1 2xl:text-xs">Keys earned</p></div>
              </div>
              <div className="my-2 sm:my-4 lg:my-2 2xl:my-3">{percent != null && <div className="mb-1 h-1 overflow-hidden rounded-full bg-[#35545a] sm:mb-2 sm:h-1.5 lg:mb-1 lg:h-1 2xl:mb-2 2xl:h-1.5" aria-hidden="true"><div className="h-full bg-[#c5f36b]" style={{ width: `${percent}%` }} /></div>}<p className="text-[9px] leading-relaxed text-[#afc4bd] sm:text-xs lg:text-[9px] 2xl:text-xs">{nextCopy(data)}</p></div>
              <dl className="grid grid-cols-2 gap-1.5 sm:gap-2 lg:gap-1.5 2xl:gap-2">{(['mainline', 'micro', 'accreditation', 'suite'] as const).map(key => <div key={key} className="flex items-center gap-2 rounded-lg bg-[#26464d] px-2 py-1.5 sm:rounded-xl sm:px-3 sm:py-2 lg:rounded-lg lg:px-2 lg:py-1.5 2xl:rounded-xl 2xl:px-3 2xl:py-2"><dt className="order-2 text-[8px] leading-tight sm:text-xs sm:leading-relaxed lg:text-[8px] lg:leading-tight 2xl:text-xs 2xl:leading-relaxed">{FIELD_LABELS[key]}</dt><dd className="order-1 shrink-0 text-xs font-bold text-[#c5f36b] sm:text-base lg:text-xs 2xl:text-base">{numberText(data[key])}</dd></div>)}</dl>
              <p className="my-1.5 text-[9px] text-[#afc4bd] sm:my-2 sm:text-xs lg:my-1.5 lg:text-[9px] 2xl:my-2 2xl:text-xs">Badges earned: <strong className="text-[#f4f8ee]">{numberText(data.badges)}</strong></p>
              <dl className="grid grid-cols-3 gap-1 border-t border-[#35545a] pt-2 text-center sm:gap-2 sm:pt-3 lg:gap-1 lg:pt-2 2xl:gap-2 2xl:pt-3">{(['inprogress', 'completed', 'achievements'] as const).map(key => <div key={key} className="flex min-w-0 flex-col"><dt className="order-2 text-[8px] text-[#afc4bd] sm:mt-1 sm:text-xs lg:mt-0 lg:text-[8px] 2xl:mt-1 2xl:text-xs">{FIELD_LABELS[key]}</dt><dd className="order-1 break-all text-sm font-bold sm:text-xl lg:text-sm 2xl:text-xl">{numberText(data[key])}</dd></div>)}</dl>
              <div className="mt-2 flex flex-wrap justify-between gap-1 text-[7px] uppercase tracking-widest text-[#afc4bd] sm:mt-3 sm:gap-2 sm:text-[10px] lg:mt-2 lg:gap-1 lg:text-[7px] 2xl:mt-3 2xl:gap-2 2xl:text-[10px]"><span>Every milestone counts</span><span>{result ? result.state === 'partial' ? 'Partial browser capture' : 'Browser capture' : 'Awaiting capture'}</span></div>
            </div>
            <div className="mt-2 flex flex-wrap items-start justify-between gap-3 lg:shrink-0">
              <p className="max-w-sm text-xs leading-relaxed text-gray-500">{result ? 'Read from your ServiceNow browser session. Independent card, not an official verification.' : 'Captured statistics will replace the dashes. No sample totals are shown.'}{result?.capturedAt && <span className="mt-1 block">Captured {new Date(result.capturedAt).toLocaleString()}.</span>}</p>
              <button type="button" disabled={!result?.data || capture.busy || exporting} onClick={() => void exportPng()} className={`${buttonClass} bg-gray-900 text-white hover:bg-gray-700 lg:py-2`} aria-busy={exporting}>{exporting ? <Loader2 size={17} className="animate-spin" /> : <ArrowDownToLine size={17} />} Download PNG</button>
            </div>
            {result && <p className="mt-1 text-xs leading-relaxed text-gray-500 lg:shrink-0">{result.missing.length > 0 ? `Not captured: ${result.missing.map(key => FIELD_LABELS[key]).join(', ')}. ` : ''}A dash means the value was unavailable; zero means the dashboard reported zero.</p>}
            <p role="status" aria-live="polite" className="mt-1 text-sm text-gray-600 lg:shrink-0">{exportMessage}</p>
          </section>
        </div>
      </div>
    </main>
  );
}
