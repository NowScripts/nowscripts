import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/Auth';
import { httpRequest } from '../../interceptor/axiosInterceptor';
import { url } from '../../baseUrl';
import { button } from '../ai-interview/interviewApi';

const base = `${url.replace(/\/$/, '').replace(/\/api$/, '')}/api/ai/interview`;
type InterviewModule = { id: string; title: string };

export default function AdminInterviewModules() {
  const { user, isAuthenticated } = useAuth();
  const allowed = isAuthenticated && ['Admin', 'Super Admin'].includes(user?.role || '');
  const [title, setTitle] = useState('');
  const [id, setId] = useState('');
  const [modules, setModules] = useState<InterviewModule[]>([]);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function createModule(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setNotice('');
    try {
      const { data } = await httpRequest.post<InterviewModule>(`${base}/modules`, { id, title }, { timeout: 45000 });
      setModules(list => [...list, data]);
      setTitle('');
      setId('');
      setNotice(`Module "${data.title}" created.`);
    } catch (error: any) {
      setNotice(error?.response?.data?.message || 'Unable to create module. Please retry.');
    } finally {
      setBusy(false);
    }
  }

  if (!allowed) return <div className="p-6" role="alert">Admin access is required to manage interview modules.</div>;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-4 sm:p-6">
      <Link to="/admin/interviews" className="text-sm font-medium text-slate-700 underline">Back to question bank</Link>
      <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <header><h1 className="text-2xl font-bold text-slate-900">Create interview module</h1><p className="mt-2 text-sm text-slate-600">Create a module for organizing uploaded interview questions and making them available to users.</p></header>
        <form className="space-y-4" onSubmit={createModule}>
          <label className="block text-sm font-medium">Module name<input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={title} onChange={event => setTitle(event.target.value)} placeholder="e.g. ITOM Fundamentals" required maxLength={120} /></label>
          <label className="block text-sm font-medium">Module ID<input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={id} onChange={event => setId(event.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'))} placeholder="e.g. itom-fundamentals" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" /></label>
          <button className={button} disabled={busy}>{busy ? 'Creating...' : 'Create module'}</button>
        </form>
        {notice && <p className="text-sm text-slate-700" role="status">{notice}</p>}
        {!!modules.length && <div className="border-t border-slate-200 pt-4"><h2 className="font-semibold">Created in this session</h2><ul className="mt-2 list-inside list-disc text-sm text-slate-600">{modules.map(module => <li key={module.id}>{module.title} ({module.id})</li>)}</ul></div>}
      </section>
    </div>
  );
}
