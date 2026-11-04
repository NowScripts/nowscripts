import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/Auth';
import { httpRequest } from '../../interceptor/axiosInterceptor';
import { url } from '../../baseUrl';
import { button } from '../ai-interview/interviewApi';

const base = `${url.replace(/\/$/, '').replace(/\/api$/, '')}/api/ai/interview`;
type InterviewModule = { id: string; title: string };
type InterviewUpload = { _id: string; fileName: string; fileType: 'pdf' | 'json'; moduleId: string; questionCount: number; createdAt: string; legacy?: boolean; fileId?: string };

export default function AdminInterviewUploads() {
  const { user, isAuthenticated } = useAuth();
  const allowed = isAuthenticated && ['Admin', 'Super Admin'].includes(user?.role || '');
  const [uploads, setUploads] = useState<InterviewUpload[]>([]);
  const [modules, setModules] = useState<InterviewModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!allowed) return;
    Promise.all([
      httpRequest.get<{ uploads: InterviewUpload[] }>(`${base}/uploads`, { timeout: 45000 }),
      httpRequest.get<{ modules: InterviewModule[] }>(`${base}/catalog`, { timeout: 45000 }),
    ]).then(([uploadsResponse, modulesResponse]) => {
      setUploads(uploadsResponse.data.uploads);
      setModules(modulesResponse.data.modules);
    }).catch((requestError: any) => {
      setError(requestError?.response?.data?.message || 'Unable to load upload history.');
    }).finally(() => setLoading(false));
  }, [allowed]);

  if (!allowed) return <div className="p-6" role="alert">Admin access is required to view upload history.</div>;
  const pdfCount = uploads.filter(upload => upload.fileType === 'pdf').length;
  const jsonCount = uploads.filter(upload => upload.fileType === 'json').length;
  async function openUpload(upload: InterviewUpload) {
    try {
      const response = await httpRequest.get(`${base}/uploads/${upload._id}/file`, { responseType: 'blob', timeout: 45000 });
      const objectUrl = URL.createObjectURL(response.data);
      window.open(objectUrl, '_blank', 'noopener,noreferrer');
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Unable to open the original file.');
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div><Link to="/admin/interviews" className="text-sm font-medium text-slate-700 underline">Back to question bank</Link><h1 className="mt-3 text-2xl font-bold text-slate-900">Interview upload history</h1><p className="mt-2 text-sm text-slate-600">Review every PDF and JSON interview-question upload.</p></div>
        <div className="flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-slate-100 px-3 py-1">Total: {uploads.length}</span><span className="rounded-full bg-slate-100 px-3 py-1">PDF: {pdfCount}</span><span className="rounded-full bg-slate-100 px-3 py-1">JSON: {jsonCount}</span></div>
      </header>
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        {loading && <p className="text-sm text-slate-500" role="status">Loading upload history...</p>}
        {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
        {!loading && !error && !uploads.length && <p className="text-sm text-slate-500">No uploads recorded yet.</p>}
        {!loading && !error && !!uploads.length && <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm"><thead className="border-b border-slate-200 text-xs uppercase text-slate-500"><tr><th className="px-2 py-2">File</th><th className="px-2 py-2">Type</th><th className="px-2 py-2">Module</th><th className="px-2 py-2">Questions</th><th className="px-2 py-2">Uploaded</th></tr></thead><tbody>{uploads.map(upload => <tr key={upload._id} className="border-b border-slate-100"><td className="max-w-[240px] break-all px-2 py-3 font-medium">{upload.fileId ? <button type="button" className="text-left text-slate-700 underline" onClick={() => void openUpload(upload)}>{upload.fileName}</button> : upload.fileName}{upload.legacy && <span className="ml-2 text-xs font-normal text-slate-500">(from question bank)</span>}</td><td className="px-2 py-3 uppercase">{upload.fileType}</td><td className="px-2 py-3">{modules.find(module => module.id === upload.moduleId)?.title || upload.moduleId}</td><td className="px-2 py-3">{upload.questionCount}</td><td className="whitespace-nowrap px-2 py-3">{new Date(upload.createdAt).toLocaleString()}</td></tr>)}</tbody></table></div>}
      </section>
      <Link to="/admin/interviews" className={button}>Back to interviews</Link>
    </div>
  );
}
