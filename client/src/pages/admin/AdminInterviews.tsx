import { ButtonHTMLAttributes, useEffect, useRef, useState } from 'react';
import { useAuth } from '../../contexts/Auth';
import { httpRequest } from '../../interceptor/axiosInterceptor';
import { url } from '../../baseUrl';
import { bankFields, bankProblems } from '../../../../server/src/services/ai/interviewBankValidation';
import { interviewCatalog } from '../../../../server/src/services/ai/interviewCatalog';
import { importInterviewJson } from './interviewJsonImporter';
import { button as interviewButton, primary as interviewPrimary } from '../ai-interview/interviewApi';

import styles from './AdminInterviews.module.css';

const base = `${url.replace(/\/$/, '').replace(/\/api$/, '')}/api/ai/interview`;
const button = interviewButton;
function ActionButton({ children, pending, pendingLabel = 'Working...', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { pending?: boolean; pendingLabel?: string }) {
  return <button {...props} aria-busy={pending || undefined}><span className={styles.labels}><span style={{ visibility: pending ? 'hidden' : 'visible' }}>{children}</span><span aria-hidden={!pending} style={{ visibility: pending ? 'visible' : 'hidden' }}>{pendingLabel}</span></span></button>;
}
const input = 'mt-1 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50';
type Question = Record<string, any>;
type Voucher = { id: string; code: string; status: 'ACTIVE' | 'USED' | 'EXPIRED' | 'REVOKED'; createdAt: string; createdBy: string; usedBy?: string; usedAt?: string; expiresAt?: string; purpose?: string };
type Entry = { key: string; q: Question; selected: boolean; reviewed: boolean; dirty: boolean; result: string; problem?: boolean };
const empty = (): Question => ({ ...Object.fromEntries(bankFields.map(k => [k, ''])), requiredPoints: [], optionalPoints: [], misconceptions: [], estimatedSeconds: 120 });
const entry = (q: Question, dirty = true): Entry => ({ key: crypto.randomUUID(), q, selected: false, reviewed: false, dirty, result: dirty ? 'Imported locally — not saved' : q.status, problem: false });
const message = (e: any) => typeof e?.response?.data?.message === 'string' ? e.response.data.message : 'Request failed or timed out. Retry; saved revisions are retained.';

export default function AdminInterviews() {
  const { user, isAuthenticated } = useAuth();
  const allowed = isAuthenticated && ['Admin', 'Super Admin'].includes(user?.role || '');
  const [entries, setEntries] = useState<Entry[]>([]);
  const [operation, setOperation] = useState<'import' | 'save' | 'publish' | null>(null);
  const [filename, setFilename] = useState('No file selected');
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false), [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(''), [loadError, setLoadError] = useState('');
  const [offset, setOffset] = useState(0), [more, setMore] = useState(true);
  const [source, setSource] = useState<any>(null);
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [vouchers, setVouchers] = useState<Voucher[]>([]), [voucherBusy, setVoucherBusy] = useState(false), [voucherNotice, setVoucherNotice] = useState('');
  const [confirmPublish, setConfirmPublish] = useState(false);
  const controller = useRef(new AbortController()), running = useRef(false), mounted = useRef(true);
  useEffect(() => {
    mounted.current = true; controller.current = new AbortController();
    return () => { mounted.current = false; controller.current.abort(); };
  }, []);
  useEffect(() => {
    const preventLoss = (event: BeforeUnloadEvent) => { if (entries.some(e => e.dirty)) { event.preventDefault(); event.returnValue = ''; } };
    window.addEventListener('beforeunload', preventLoss);
    return () => window.removeEventListener('beforeunload', preventLoss);
  }, [entries]);
  const config = () => ({ signal: controller.current.signal, timeout: 45000 });
  const update = (key: string, patch: Partial<Entry>) => setEntries(list => list.map(e => e.key === key ? { ...e, ...patch } : e));
  async function load(start: number) {
    setLoading(true); setLoadError('');
    try {
      const { data } = await httpRequest.get<Question[]>(`${base}/bank?offset=${start}`, config());
      if (!mounted.current) return;
      setEntries(list => [...list, ...data.filter(q => !list.some(e => e.q._id === q._id)).map(q => entry(q, false))]);
      setOffset(start + data.length); setMore(data.length === 200);
    } catch (e) { if (mounted.current) setLoadError(message(e)); }
    finally { if (mounted.current) setLoading(false); }
  }
  async function loadVouchers() {
    try { const { data } = await httpRequest.get<{ vouchers: Voucher[] }>(`${base}/vouchers`, config()); setVouchers(data.vouchers); }
    catch (e) { setVoucherNotice(message(e)); }
  }
  async function generateVoucher() {
    setVoucherBusy(true); setVoucherNotice('');
    try { const { data } = await httpRequest.post<Voucher>(`${base}/vouchers`, {}, config()); setVouchers(list => [data, ...list]); setVoucherNotice(`Voucher generated: ${data.code}`); }
    catch (e) { setVoucherNotice(message(e)); }
    finally { setVoucherBusy(false); }
  }
  async function revokeVoucher(id: string) {
    setVoucherBusy(true); setVoucherNotice('');
    try { const { data } = await httpRequest.post<Voucher>(`${base}/vouchers/${id}/revoke`, {}, config()); setVouchers(list => list.map(item => item.id === id ? data : item)); }
    catch (e) { setVoucherNotice(message(e)); }
    finally { setVoucherBusy(false); }
  }
  useEffect(() => {
    if (!allowed) return;
    void load(0);
    httpRequest.get(`${base}/catalog`, config()).then(({ data }) => setFeedback(data.evaluatorReady === true)).catch(() => setFeedback(null));
    void loadVouchers();
  }, [allowed]);
  function edit(e: Entry, field: string, value: any) {
    update(e.key, { q: { ...e.q, [field]: value }, dirty: true, reviewed: false, result: 'Unsaved changes', problem: false });
    setConfirmPublish(false);
  }
  async function importFile(file: File) {
    if (running.current) return;
    running.current = true; setBusy(true); setOperation('import'); setFilename(file.name); setNotice(''); setConfirmPublish(false);
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error('Files must be 20 MB or smaller.');
      let document: any;
      if (/\.pdf$/i.test(file.name)) {
        document = (await httpRequest.post(`${base}/bank/import-pdf?name=${encodeURIComponent(file.name)}`, file, { ...config(), headers: { 'Content-Type': 'application/pdf' } })).data;
      } else if (/\.json$/i.test(file.name)) {
        try { document = JSON.parse(await file.text()); } catch { throw new Error('Invalid JSON. Upload an object containing a questions array.'); }
        const imported = importInterviewJson(document);
        document = { ...document, questions: imported.questions };
      } else throw new Error('Choose a reviewed JSON file or text-based PDF.');
      const imported = document.questions.map((item: any) => {
        const result = entry(item.question);
        if (item.problems.length) { result.result = `Import entry ${item.index + 1}: needs correction`; result.problem = true; }
        return result;
      });
      setEntries(list => [...imported, ...list]);
      setSource({ ...document, sourceDocument: typeof document.sourceDocument === 'string' ? document.sourceDocument : file.name,
        sourceVersion: typeof document.sourceVersion === 'string' ? document.sourceVersion : '' });
      setNotice(`${imported.length} entries imported locally; ${imported.filter((item: any) => item.problem).length} need correction. Nothing has been saved or published.`);
    } catch (e: any) { setNotice(e.response ? message(e) : e.message || 'Import failed.'); }
    finally { running.current = false; if (mounted.current) { setBusy(false); setOperation(null); } }
  }
  async function batch(publish: boolean) {
    if (running.current) return;
    running.current = true; setBusy(true); setOperation(publish ? 'publish' : 'save'); setConfirmPublish(false);
    const selected = entries.filter(e => e.selected); let passed = 0, failed = 0;
    for (const e of selected) {
      if (controller.current.signal.aborted) break;
      try {
        const errors = bankProblems(e.q);
        if (errors.length) throw new Error('Incomplete entry. Correct the highlighted fields.');
        if (publish) {
          if (e.dirty || !e.reviewed || !e.q._id || e.q.status !== 'draft') throw new Error('Save this draft and confirm its review before publishing.');
          await httpRequest.post(`${base}/bank/${e.q._id}/publish`, { reviewed: true, expectedUpdatedAt: e.q.updatedAt }, config());
          update(e.key, { q: { ...e.q, status: 'published' }, selected: false, reviewed: false, result: 'Published', problem: false });
        } else {
          const collision = entries.some(other => other.key !== e.key && other.q.questionId === e.q.questionId && other.q.version === e.q.version);
          if (collision) throw new Error('Duplicate question ID/version in this workspace. Use a new version or edit the existing draft.');
          const body = Object.fromEntries(bankFields.map(k => [k, e.q[k]]));
          const { data } = await httpRequest.post(`${base}/bank`, body, config());
          update(e.key, { q: data, dirty: false, reviewed: false, result: data.status === 'published' ? 'Already published (unchanged)' : 'Draft saved — review before publishing', problem: false });
        }
        passed++;
      } catch (error: any) { failed++; update(e.key, { result: error.response ? message(error) : error.message, problem: true }); }
    }
    setNotice(`${publish ? 'Publication' : 'Save'} results: ${passed} succeeded, ${failed} failed. Individual results appear on each entry.`);
    running.current = false; if (mounted.current) { setBusy(false); setOperation(null); }
  }
  if (!allowed) return <div className="p-6" role="alert">Admin access is required to manage interview questions.</div>;
  const selected = entries.filter(e => e.selected);
  const publishable = selected.length > 0 && selected.every(e => !e.dirty && e.reviewed && e.q.status === 'draft' && !bankProblems(e.q).length);
  return <div className={styles.page + " mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6"}>
    <header><h1 className="text-2xl font-bold text-slate-900">AI Interview question bank</h1><p className="mt-2 text-sm text-slate-600">Import, correct, save, review, then publish selected revisions. Reference answers are restricted to admins and server evaluation.</p></header>
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6" aria-labelledby="voucher-title">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 id="voucher-title" className="font-semibold">Second interview vouchers</h2><p className="mt-1 text-sm text-slate-600">Generate a single-use voucher that grants one additional interview for a normal user.</p></div><ActionButton className={button} pending={voucherBusy} pendingLabel="Generating..." disabled={voucherBusy} onClick={() => void generateVoucher()}>Generate voucher</ActionButton></div>
      {voucherNotice && <p className="text-sm text-slate-700" role="status">{voucherNotice}</p>}
      <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm"><thead className="border-b border-slate-200 text-xs uppercase text-slate-500"><tr><th className="px-2 py-2">Voucher</th><th className="px-2 py-2">Status</th><th className="px-2 py-2">Created</th><th className="px-2 py-2">Used</th><th className="px-2 py-2">Action</th></tr></thead><tbody>{vouchers.map(voucher => <tr key={voucher.id} className="border-b border-slate-100"><td className="px-2 py-3 font-mono font-semibold">{voucher.code}<button className="ml-2 text-xs text-slate-500 underline" onClick={() => void navigator.clipboard?.writeText(voucher.code)}>Copy</button></td><td className="px-2 py-3">{voucher.status}</td><td className="px-2 py-3">{new Date(voucher.createdAt).toLocaleString()}</td><td className="px-2 py-3">{voucher.usedAt ? new Date(voucher.usedAt).toLocaleString() : 'Not used'}</td><td className="px-2 py-3">{voucher.status === 'ACTIVE' && <button className="text-red-700 underline" disabled={voucherBusy} onClick={() => void revokeVoucher(voucher.id)}>Revoke</button>}</td></tr>)}</tbody></table></div>
      {!vouchers.length && <p className="text-sm text-slate-500">No vouchers generated yet.</p>}
    </section>
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
      <h2 className="font-semibold">Import questions</h2>
      <p className="text-sm text-slate-600">Reviewed JSON or text-based PDF • 20 MB maximum • PDF: 100 pages maximum. Use Q: and A: on separate lines. Scanned and encrypted PDFs are unsupported. Extraction never invents answers.</p>
      <input ref={fileInput} aria-label="Import questions file" className="sr-only" tabIndex={-1} type="file" accept=".json,.pdf" disabled={busy} onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; if (file) void importFile(file); }} />
      <div className={styles.actions}><ActionButton type="button" className={button} disabled={busy} pending={operation === 'import'} pendingLabel="Importing..." onClick={() => fileInput.current?.click()}>Choose PDF or JSON</ActionButton><span className="min-w-0 break-all text-sm text-slate-600">{filename}</span></div>
      <details className="text-sm"><summary className="cursor-pointer font-medium">JSON format and review requirements</summary><p className="my-2">Use {'{ "reviewRequired": true, "questions": [...] }'}. Each question requires all fields shown in the editor; points are string arrays. Question ID + version identifies a revision. Use source/page to identify the original material. Incomplete entries stay in this browser until corrected; leaving the page loses unsaved changes.</p><pre className="overflow-auto rounded-lg bg-slate-50 p-3 text-xs">{JSON.stringify({ reviewRequired: true, questions: [{ ...empty(), questionId: 'your-id', version: 'v1', moduleId: interviewCatalog[0].id, difficulty: 'Beginner' }] }, null, 2)}</pre></details>
      <p className="text-sm text-slate-600">{feedback === false ? 'AI feedback is unavailable: Sarvam configuration is missing or unsupported. Question management remains available.' : feedback === true ? 'AI evaluation is configured. Availability still depends on the provider.' : 'AI feedback availability has not been verified. Question management remains available.'}</p>
      {source && <details className="text-sm"><summary className="cursor-pointer font-medium">Extraction report and source pages</summary><ul className="my-3 list-inside list-disc text-amber-800">{(Array.isArray(source.warnings) ? source.warnings : []).map((w: any, i: number) => <li key={i}>{String(w)}</li>)}</ul>{Array.isArray(source.pages) && source.pages.map((p: any, i: number) => <details key={i} className="my-2"><summary>Page {String(p.page)}</summary><pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words bg-slate-50 p-3">{String(p.text || '')}</pre></details>)}</details>}
    </section>
    <section className="space-y-3" aria-label="Question actions">
      <div className={styles.actions}>
        <button className={button} disabled={busy} onClick={() => setEntries(list => [entry({ ...empty(), sourceDocument: source?.sourceDocument || '', sourceVersion: source?.sourceVersion || '', version: source?.sourceVersion?.slice(0,12) || '' }), ...list])}>Add draft</button>
        <ActionButton pending={operation === 'save'} pendingLabel="Saving drafts..." className={button} disabled={busy || !selected.length} onClick={() => void batch(false)}>Save selected drafts</ActionButton>
        <ActionButton pending={operation === 'publish'} pendingLabel="Publishing..." className={confirmPublish ? button : interviewPrimary} disabled={busy || !publishable} onClick={() => setConfirmPublish(true)}>Publish selected revisions</ActionButton>
        <span className="text-sm text-slate-600">{selected.length} selected{busy ? ' • Working…' : ''}</span>
      </div>
      <p className="text-sm text-slate-600" aria-live="polite">{busy ? 'Please wait for this operation to finish.' : !selected.length ? 'Select questions to save. Saved drafts remain private until published.' : !publishable ? 'Save changes and review every selected draft before publishing.' : 'Selected drafts are reviewed and ready to publish.'}</p>
      {confirmPublish && <div className="rounded-lg border border-amber-300 bg-amber-50 p-4" role="alert"><p>Publish {selected.length} reviewed revisions? They become immutable and available for new interviews at /ai-interview.</p><div className={styles.actions + " mt-3"}><button className={interviewPrimary} onClick={() => void batch(true)}>Confirm publication</button><button className={button} onClick={() => setConfirmPublish(false)}>Cancel</button></div></div>}
      {notice && <p role="status" className="rounded-lg bg-slate-100 p-3 text-sm">{notice}</p>}
      {loadError && <div role="alert" className="text-sm text-red-700">{loadError} <ActionButton pending={loading} pendingLabel="Loading..." className={button} disabled={loading} onClick={() => void load(offset)}>Retry loading bank</ActionButton></div>}
    </section>
    <div className="space-y-4">{entries.map((e, index) => {
      const locked = e.q.status === 'published' || e.q.status === 'retired'; const problems = bankProblems(e.q);
      return <article key={e.key} className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-6" aria-label={`Question ${index + 1}`}>
        <div className="flex flex-wrap items-center justify-between gap-3"><label className="flex min-w-0 items-center gap-3 font-semibold"><input type="checkbox" aria-label={`Select question ${index + 1}`} disabled={busy || locked} checked={e.selected} onChange={event => { update(e.key, { selected: event.target.checked }); setConfirmPublish(false); }} /><span className="break-all">{e.q.questionId || `Imported question ${index + 1}`} · {e.q.version || 'Version required'}</span></label><span className="rounded-full bg-slate-100 px-3 py-1 text-xs">{locked ? e.q.status : e.dirty ? 'Unsaved draft' : 'Saved draft'}</span></div>
        <p role="status" className={`mt-3 text-sm ${e.problem ? 'text-red-700' : 'text-slate-600'}`}>{e.result}</p>
        {problems.length > 0 && <details open className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900"><summary>{problems.length} corrections required</summary><ul className="mt-2 list-inside list-disc">{problems.map(p => <li key={p}>{p}</li>)}</ul></details>}
        <details className="mt-4" open={index === 0 || undefined}><summary className="cursor-pointer text-sm font-semibold">Edit / review question</summary>
          <fieldset disabled={busy || locked} className="mt-4 grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
            {(['questionId', 'version', 'topic', 'sourceDocument', 'sourceVersion', 'page'] as const).map(key => <label className="min-w-0 text-sm font-medium" key={key}>{({questionId:'Question ID',version:'Version',topic:'Topic',sourceDocument:'Source document',sourceVersion:'Source version',page:'Source page'})[key]}<input className={input} value={e.q[key]} maxLength={16000} onChange={event => edit(e,key,event.target.value)} /></label>)}
            <label className="text-sm font-medium">Module<select className={input} value={e.q.moduleId} onChange={event => edit(e,'moduleId',event.target.value)}><option value="">Choose module</option>{interviewCatalog.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}</select></label>
            <label className="text-sm font-medium">Difficulty<select className={input} value={e.q.difficulty} onChange={event => edit(e,'difficulty',event.target.value)}><option value="">Choose difficulty</option>{['Beginner','Medium','Hard'].map(d => <option key={d}>{d}</option>)}</select></label>
            <label className="text-sm font-medium">Estimated time (seconds)<input className={input} type="number" min={30} max={600} value={e.q.estimatedSeconds} onChange={event => edit(e,'estimatedSeconds',Number(event.target.value))} /></label>
            {(['question','referenceAnswer','requiredPoints','optionalPoints','misconceptions'] as const).map(key => <label key={key} className="min-w-0 text-sm font-medium sm:col-span-2">{({question:'Question',referenceAnswer:'Reference answer',requiredPoints:'Required points (one per line)',optionalPoints:'Optional points (one per line)',misconceptions:'Misconceptions (one per line)'})[key]}<textarea className={input} rows={key === 'referenceAnswer' ? 5 : 3} onBlur={() => { if (Array.isArray(e.q[key]) && e.q[key].some((v: string) => !v.trim())) edit(e,key,e.q[key].filter((v: string) => v.trim())); }} value={Array.isArray(e.q[key]) ? e.q[key].join('\n') : e.q[key]} onChange={event => edit(e,key,['requiredPoints','optionalPoints','misconceptions'].includes(key) ? event.target.value.split('\n') : event.target.value)} /></label>)}
          </fieldset>
          {!locked && <label className="mt-4 flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" disabled={busy || e.dirty || problems.length > 0} checked={e.reviewed} onChange={event => update(e.key,{reviewed:event.target.checked})} />I reviewed the saved question, source, answer and evaluation points. It is ready to publish.</label>}
          {locked && <button className={button + ' mt-4'} disabled={busy} onClick={() => setEntries(list => [entry({ ...Object.fromEntries(bankFields.map(k => [k,e.q[k]])), version: '' }), ...list])}>Create corrected version</button>}
          {!e.q._id && <button className={button + ' ' + styles.discard + ' mt-4'} disabled={busy} onClick={() => setEntries(list => list.filter(item => item.key !== e.key))}>Discard local entry</button>}
        </details>
      </article>;
    })}</div>
    {loading && <p role="status">Loading saved revisions…</p>}
    {!entries.length && !loading && <p className="text-sm text-slate-600">Import a file or add a draft to get started.</p>}
    {more && !loadError && <ActionButton pending={loading} pendingLabel="Loading revisions..." className={button} disabled={loading || busy} onClick={() => void load(offset)}>Load more revisions</ActionButton>}
  </div>;
}
