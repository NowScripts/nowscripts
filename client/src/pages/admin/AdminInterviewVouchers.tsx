import { ButtonHTMLAttributes, useEffect, useRef, useState } from 'react';
import { useAuth } from '../../contexts/Auth';
import { httpRequest } from '../../interceptor/axiosInterceptor';
import { url } from '../../baseUrl';
import { button as interviewButton } from '../ai-interview/interviewApi';
import styles from './AdminInterviews.module.css';

const base = `${url.replace(/\/$/, '').replace(/\/api$/, '')}/api/ai/interview`;
const button = interviewButton;
type Voucher = {
  id: string;
  code: string;
  status: 'ACTIVE' | 'USED' | 'EXPIRED' | 'REVOKED';
  createdAt: string;
  usedAt?: string;
};

function ActionButton({
  children,
  pending,
  pendingLabel = 'Working...',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { pending?: boolean; pendingLabel?: string }) {
  return (
    <button {...props} aria-busy={pending || undefined}>
      <span className={styles.labels}>
        <span style={{ visibility: pending ? 'hidden' : 'visible' }}>{children}</span>
        <span aria-hidden={!pending} style={{ visibility: pending ? 'visible' : 'hidden' }}>{pendingLabel}</span>
      </span>
    </button>
  );
}

const message = (error: any) =>
  typeof error?.response?.data?.message === 'string'
    ? error.response.data.message
    : 'Request failed or timed out. Retry.';

export default function AdminInterviewVouchers() {
  const { user, isAuthenticated } = useAuth();
  const allowed = isAuthenticated && ['Admin', 'Super Admin'].includes(user?.role || '');
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const controller = useRef(new AbortController());

  const config = () => ({ signal: controller.current.signal, timeout: 45000 });

  async function loadVouchers() {
    try {
      const { data } = await httpRequest.get<{ vouchers: Voucher[] }>(`${base}/vouchers`, config());
      setVouchers(data.vouchers);
    } catch (error) {
      setNotice(message(error));
    }
  }

  async function generateVoucher() {
    setBusy(true);
    setNotice('');
    try {
      const { data } = await httpRequest.post<Voucher>(`${base}/vouchers`, {}, config());
      setVouchers(list => [data, ...list]);
      setNotice(`Voucher generated: ${data.code}`);
    } catch (error) {
      setNotice(message(error));
    } finally {
      setBusy(false);
    }
  }

  async function revokeVoucher(id: string) {
    setBusy(true);
    setNotice('');
    try {
      const { data } = await httpRequest.post<Voucher>(`${base}/vouchers/${id}/revoke`, {}, config());
      setVouchers(list => list.map(item => item.id === id ? data : item));
    } catch (error) {
      setNotice(message(error));
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!allowed) return;
    void loadVouchers();
    return () => controller.current.abort();
  }, [allowed]);

  if (!allowed) {
    return <div className="p-6" role="alert">Admin access is required to manage interview vouchers.</div>;
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Interview Vouchers</h1>
        <p className="mt-2 text-sm text-slate-600">Generate and manage single-use vouchers that grant one additional interview for a normal user.</p>
      </header>
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6" aria-labelledby="voucher-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="voucher-title" className="font-semibold">Generate vouchers</h2>
            <p className="mt-1 text-sm text-slate-600">Create a voucher and share its code with the intended user.</p>
          </div>
          <ActionButton className={button + " w-full sm:w-auto"} pending={busy} pendingLabel="Generating..." disabled={busy} onClick={() => void generateVoucher()}>
            Generate voucher
          </ActionButton>
        </div>
        {notice && <p className="text-sm text-slate-700" role="status">{notice}</p>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr><th className="px-2 py-2">Voucher</th><th className="px-2 py-2">Status</th><th className="px-2 py-2">Created</th><th className="px-2 py-2">Used</th><th className="px-2 py-2">Action</th></tr>
            </thead>
            <tbody>
              {vouchers.map(voucher => (
                <tr key={voucher.id} className="border-b border-slate-100">
                  <td className="px-2 py-3 font-mono font-semibold">{voucher.code}<button className="ml-2 text-xs text-slate-500 underline" onClick={() => void navigator.clipboard?.writeText(voucher.code)}>Copy</button></td>
                  <td className="px-2 py-3">{voucher.status}</td>
                  <td className="px-2 py-3">{new Date(voucher.createdAt).toLocaleString()}</td>
                  <td className="px-2 py-3">{voucher.usedAt ? new Date(voucher.usedAt).toLocaleString() : 'Not used'}</td>
                  <td className="px-2 py-3">{voucher.status === 'ACTIVE' && <button className="text-red-700 underline" disabled={busy} onClick={() => void revokeVoucher(voucher.id)}>Revoke</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!vouchers.length && <p className="text-sm text-slate-500">No vouchers generated yet.</p>}
      </section>
    </div>
  );
}
