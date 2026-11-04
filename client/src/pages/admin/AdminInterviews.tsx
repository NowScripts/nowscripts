import { ButtonHTMLAttributes, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/Auth';
import { httpRequest } from '../../interceptor/axiosInterceptor';
import { url } from '../../baseUrl';
import { bankFields, bankProblems } from '../../../../server/src/services/ai/interviewBankValidation';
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
type InterviewModule = { id: string; title: string; difficulties?: string[] };
type Entry = { key: string; q: Question; selected: boolean; reviewed: boolean; dirty: boolean; result: string; problem?: boolean };
const empty = (): Question => ({ ...Object.fromEntries(bankFields.map(k => [k, ''])), requiredPoints: [], optionalPoints: [], misconceptions: [], estimatedSeconds: 120 });
const entry = (q: Question, dirty = true): Entry => ({
  key: crypto.randomUUID(),
  q,
  selected: false,
  reviewed: false,
  dirty,
  result: dirty
    ? 'Imported locally — not saved'
    : q.active === false
      ? 'Inactive — excluded from new interviews'
      : q.status === 'published'
        ? 'Active — available for new interviews'
        : 'Draft — not available for new interviews',
  problem: false,
});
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
  const [modules, setModules] = useState<InterviewModule[]>([]);
  const [uploadModuleId, setUploadModuleId] = useState('');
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
  useEffect(() => {
    if (!allowed) return;
    void load(0);
    httpRequest.get<{ modules: InterviewModule[]; evaluatorReady: boolean }>(`${base}/catalog`, config())
      .then(({ data }) => {
        setFeedback(data.evaluatorReady === true);
        setModules(data.modules);
        setUploadModuleId(current => current || data.modules[0]?.id || '');
      })
      .catch(() => setFeedback(null));
  }, [allowed]);
  async function recordUpload(file: File, questionCount: number, uploadId: string) {
    await httpRequest.post(`${base}/uploads`, {
      fileName: file.name,
      fileType: /\.pdf$/i.test(file.name) ? 'pdf' : 'json',
      moduleId: uploadModuleId,
      questionCount,
      uploadId,
    }, config());
  }
  function edit(e: Entry, field: string, value: any) {
    update(e.key, { q: { ...e.q, [field]: value }, dirty: true, reviewed: false, result: 'Unsaved changes', problem: false });
    setConfirmPublish(false);
  }
  async function importFile(file: File) {
    if (running.current) return;
    running.current = true; setBusy(true); setOperation('import'); setFilename(file.name); setNotice(''); setConfirmPublish(false);
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error('Files must be 20 MB or smaller.');
      const fileType = /\.pdf$/i.test(file.name) ? 'pdf' : /\.json$/i.test(file.name) ? 'json' : '';
      if (!fileType) throw new Error('Choose a reviewed JSON file or text-based PDF.');
      const stored = await httpRequest.post<{ _id: string }>(
        `${base}/uploads/file?name=${encodeURIComponent(file.name)}&type=${fileType}&moduleId=${encodeURIComponent(uploadModuleId)}`,
        file,
        { ...config(), headers: { 'Content-Type': 'application/octet-stream' } },
      );
      let document: any;
      if (fileType === 'pdf') {
        document = (await httpRequest.post(`${base}/bank/import-pdf?name=${encodeURIComponent(file.name)}`, file, { ...config(), headers: { 'Content-Type': 'application/pdf' } })).data;
      } else {
        try { document = JSON.parse(await file.text()); } catch { throw new Error('Invalid JSON. Upload an object containing a questions array.'); }
        const imported = importInterviewJson(document);
        document = { ...document, questions: imported.questions };
      }
      const imported = document.questions.map((item: any) => {
        const result = entry({ ...item.question, moduleId: uploadModuleId });
        result.selected = true;
        if (item.problems.length) { result.result = `Import entry ${item.index + 1}: needs correction`; result.problem = true; }
        return result;
      });
      setEntries(list => [...imported, ...list]);
      await recordUpload(file, imported.length, stored.data._id);
      setSource({ ...document, sourceDocument: typeof document.sourceDocument === 'string' ? document.sourceDocument : file.name,
        sourceVersion: typeof document.sourceVersion === 'string' ? document.sourceVersion : '' });
      setNotice(`${imported.length} entries imported locally; ${imported.filter((item: any) => item.problem).length} need correction. Nothing has been saved or published.`);
    } catch (e: any) { setNotice(e.response ? message(e) : e.message || 'Import failed.'); }
    finally { running.current = false; if (mounted.current) { setBusy(false); setOperation(null); } }
  }
  async function batch(publish: boolean) {
    if (running.current) return;
    running.current = true; setBusy(true); setOperation(publish ? 'publish' : 'save'); setConfirmPublish(false);
    const selected = entries.filter(e => e.selected && (publish ? e.q.status === 'draft' : e.q.status !== 'published' && e.q.status !== 'retired')); let passed = 0, failed = 0;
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
  function markSelectedReviewed() {
    const marked = entries.filter(e => e.selected && !e.dirty && e.q.status === 'draft' && !bankProblems(e.q).length).length;
    setEntries(list => list.map(e => e.selected && !e.dirty && e.q.status === 'draft' && !bankProblems(e.q).length
      ? { ...e, reviewed: true, result: 'Reviewed — ready to publish' }
      : e));
    setNotice(marked ? `${marked} draft${marked === 1 ? '' : 's'} marked as reviewed.` : 'No valid saved drafts are selected.');
  }
  async function setActive(e: Entry) {
    if (!e.q._id || e.dirty) return;
    try {
      const { data } = await httpRequest.post<Question>(`${base}/bank/${e.q._id}/active`, { active: e.q.active === false }, config());
      update(e.key, { q: data, result: data.active === false ? 'Inactive — excluded from new interviews' : 'Active — available for new interviews' });
    } catch (error) {
      update(e.key, { result: message(error), problem: true });
    }
  }
  async function deleteQuestion(e: Entry) {
    if (!e.q._id || !window.confirm('Delete this interview question permanently?')) return;
    try {
      await httpRequest.delete(`${base}/bank/${e.q._id}`, config());
      setEntries(list => list.filter(item => item.key !== e.key));
      setNotice('Question deleted.');
    } catch (error) {
      update(e.key, { result: message(error), problem: true });
    }
  }
  if (!allowed) return <div className="p-6" role="alert">Admin access is required to manage interview questions.</div>;
  const selected = entries.filter(e => e.selected);
  const allSelected = entries.length > 0 && entries.every(e => e.selected);
  const publishable = selected.length > 0 && selected.every(e => !e.dirty && e.reviewed && e.q.status === 'draft' && !bankProblems(e.q).length);
  return <div className={styles.page + " mx-auto -mt-4 w-full max-w-6xl space-y-6 p-4 sm:-mt-6 sm:p-6 lg:-mt-8"}>
    <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4"><div><h1 className="text-xl font-bold text-slate-900 sm:text-2xl">AI Interview question bank</h1><p className="mt-2 text-sm text-slate-600">Import, correct, save, review, then publish selected revisions. Reference answers are restricted to admins and server evaluation.</p></div><div className="flex w-full flex-wrap gap-2 sm:w-auto"><Link className={`${button} flex-1 !px-3 !py-1.5 !text-xs sm:flex-none`} to="/admin/interview-modules">Create module</Link><Link className={`${button} flex-1 !px-3 !py-1.5 !text-xs sm:flex-none`} to="/admin/interview-uploads">Upload history</Link></div></header>
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
      <h2 className="font-semibold">Import questions</h2>
      <p className="text-sm text-slate-600">Reviewed JSON or text-based PDF • 20 MB maximum • PDF: 100 pages maximum. Use Q: and A: on separate lines. Scanned and encrypted PDFs are unsupported. Extraction never invents answers.</p>
      <label className="block max-w-xl text-sm font-medium">Upload questions for module<select className={input} value={uploadModuleId} onChange={event => setUploadModuleId(event.target.value)} disabled={busy}><option value="">Choose module</option>{modules.map(module => <option key={module.id} value={module.id}>{module.title}</option>)}</select></label>
      <input ref={fileInput} aria-label="Import questions file" className="sr-only" tabIndex={-1} type="file" accept=".json,.pdf" disabled={busy} onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; if (file) void importFile(file); }} />
      <div className={styles.actions + " flex-col items-stretch sm:flex-row sm:items-center"}><ActionButton type="button" className={button} disabled={busy || !uploadModuleId} pending={operation === 'import'} pendingLabel="Importing..." onClick={() => fileInput.current?.click()}>Choose PDF or JSON</ActionButton><span className="min-w-0 break-all text-sm text-slate-600">{filename}</span></div>
      <details className="text-sm"><summary className="cursor-pointer font-medium">JSON format and review requirements</summary><p className="my-2">Use {'{ "reviewRequired": true, "questions": [...] }'}. Each question requires all fields shown in the editor; points are string arrays. Question ID + version identifies a revision. Use source/page to identify the original material. Incomplete entries stay in this browser until corrected; leaving the page loses unsaved changes.</p><pre className="overflow-auto rounded-lg bg-slate-50 p-3 text-xs">{JSON.stringify({ reviewRequired: true, questions: [{ ...empty(), questionId: 'your-id', version: 'v1', moduleId: modules[0]?.id || 'csa-certification', difficulty: 'Beginner' }] }, null, 2)}</pre></details>
      <p className="text-sm text-slate-600">{feedback === false ? 'AI feedback is unavailable: Sarvam configuration is missing or unsupported. Question management remains available.' : feedback === true ? 'AI evaluation is configured. Availability still depends on the provider.' : 'AI feedback availability has not been verified. Question management remains available.'}</p>
      {source && <details className="text-sm"><summary className="cursor-pointer font-medium">Extraction report and source pages</summary><ul className="my-3 list-inside list-disc text-amber-800">{(Array.isArray(source.warnings) ? source.warnings : []).map((w: any, i: number) => <li key={i}>{String(w)}</li>)}</ul>{Array.isArray(source.pages) && source.pages.map((p: any, i: number) => <details key={i} className="my-2"><summary>Page {String(p.page)}</summary><pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words bg-slate-50 p-3">{String(p.text || '')}</pre></details>)}</details>}
    </section>
    <section className="space-y-3" aria-label="Question actions">
      <div className={styles.actions}>
        <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={allSelected} disabled={busy || !entries.length} onChange={event => { const checked = event.target.checked; setEntries(list => list.map(e => ({ ...e, selected: checked }))); setConfirmPublish(false); }} />Select all loaded</label>
        <button className={button} disabled={busy} onClick={() => setEntries(list => [entry({ ...empty(), sourceDocument: source?.sourceDocument || '', sourceVersion: source?.sourceVersion || '', version: source?.sourceVersion?.slice(0,12) || '' }), ...list])}>Add draft</button>
        <ActionButton pending={operation === 'save'} pendingLabel="Saving drafts..." className={button} disabled={busy || !selected.length} onClick={() => void batch(false)}>Save selected drafts</ActionButton>
        <button className={button} disabled={busy || !selected.length} onClick={markSelectedReviewed}>Mark selected reviewed</button>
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
        <div className="flex flex-wrap items-center justify-between gap-3"><label className="flex min-w-0 items-center gap-3 font-semibold"><input type="checkbox" aria-label={`Select question ${index + 1}`} disabled={busy} checked={e.selected} onChange={event => { update(e.key, { selected: event.target.checked }); setConfirmPublish(false); }} /><span className="break-all">{e.q.questionId || `Imported question ${index + 1}`} · {e.q.version || 'Version required'}</span></label><div className="flex items-center gap-2"><span className={`rounded-full px-3 py-1 text-xs ${e.q.active === false ? 'bg-slate-200 text-slate-600' : 'bg-emerald-100 text-emerald-800'}`}>{e.q.active === false ? 'Inactive' : locked ? e.q.status : e.dirty ? 'Unsaved draft' : 'Active'}</span>{e.q._id && <><button type="button" className="text-xs font-medium text-slate-700 underline" disabled={busy || e.dirty} onClick={() => void setActive(e)}>{e.q.active === false ? 'Enable' : 'Disable'}</button><button type="button" className="text-xs font-medium text-red-700 underline" disabled={busy} onClick={() => void deleteQuestion(e)}>Delete</button></>}</div></div>
        <p role="status" className={`mt-3 text-sm ${e.problem ? 'text-red-700' : 'text-slate-600'}`}>{e.result}</p>
        {problems.length > 0 && <details open className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900"><summary>{problems.length} corrections required</summary><ul className="mt-2 list-inside list-disc">{problems.map(p => <li key={p}>{p}</li>)}</ul></details>}
        <details className="mt-4" open={index === 0 || undefined}><summary className="cursor-pointer text-sm font-semibold">Edit / review question</summary>
          <fieldset disabled={busy || locked} className="mt-4 grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
            {(['questionId', 'version', 'topic', 'sourceDocument', 'sourceVersion', 'page'] as const).map(key => <label className="min-w-0 text-sm font-medium" key={key}>{({questionId:'Question ID',version:'Version',topic:'Topic',sourceDocument:'Source document',sourceVersion:'Source version',page:'Source page'})[key]}<input className={input} value={e.q[key]} maxLength={16000} onChange={event => edit(e,key,event.target.value)} /></label>)}
            <label className="text-sm font-medium">Module<select className={input} value={e.q.moduleId} onChange={event => edit(e,'moduleId',event.target.value)}><option value="">Choose module</option>{modules.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}</select></label>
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
