import { useEffect, useState } from 'react';
import { User } from '../../contexts/Auth';
import { api, button, errorMessage, primary, InterviewEligibility } from './interviewApi';

type Props = {
  eligibility: InterviewEligibility;
  user?: User;
  onChanged: () => void;
  onRedeemed: () => void;
};

function remaining(nextAvailableAt?: string) {
  if (!nextAvailableAt) return 0;
  return Math.max(0, new Date(nextAvailableAt).getTime() - Date.now());
}

function formatCountdown(milliseconds: number) {
  const totalSeconds = Math.ceil(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
  const minutes = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
  const seconds = (totalSeconds % 60).toString().padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

export function DailyInterviewLimit({ eligibility, user, onChanged, onRedeemed }: Props) {
  const [timeLeft, setTimeLeft] = useState(() => remaining(eligibility.nextAvailableAt));
  const [code, setCode] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setTimeLeft(remaining(eligibility.nextAvailableAt));
    const timer = window.setInterval(() => setTimeLeft(remaining(eligibility.nextAvailableAt)), 1000);
    return () => window.clearInterval(timer);
  }, [eligibility.nextAvailableAt]);

  useEffect(() => {
    if (timeLeft === 0) onChanged();
  }, [timeLeft, onChanged]);

  const subject = encodeURIComponent('Urgent Request for Second AI Interview');
  const body = encodeURIComponent(`Hello,\n\nI am requesting urgent access to a second AI interview today.\n\nName: ${user?.name || 'Not provided'}\nAccount email: ${user?.email || 'Not provided'}\nDate: ${new Date().toISOString().slice(0, 10)}\n\nThank you.`);

  async function redeem() {
    setRedeeming(true); setMessage('');
    try {
      await api.post('/vouchers/redeem', { code: code.trim() });
      setCode('');
      setMessage('Voucher redeemed successfully. You can start one additional interview today.');
      onRedeemed();
      onChanged();
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setRedeeming(false);
    }
  }

  return <section className="space-y-6 rounded-xl border border-amber-200 bg-white p-5 sm:p-8" aria-labelledby="daily-limit-title">
    <div className="text-center">
      <h2 id="daily-limit-title" className="text-2xl font-bold text-gray-950">Today's interview is already used</h2>
      <p className="mt-2 text-gray-600">You can start another interview when your daily limit resets.</p>
      <p className="mt-5 text-4xl font-semibold tabular-nums text-now-primary" aria-live="polite">{timeLeft ? formatCountdown(timeLeft) : 'Available now'}</p>
      <p className="mt-1 text-sm text-gray-500">Next interview available</p>
      {timeLeft === 0 && <button className={primary + ' mt-4'} onClick={onChanged}>Check availability</button>}
    </div>

    <div className="border-t border-gray-200 pt-6">
      <h3 className="font-semibold text-gray-950">Need another interview today?</h3>
      <p className="mt-2 text-sm text-gray-600">For urgent access, contact balunagulapalli22@gmail.com.</p>
      <a className={button + ' mt-3'} href={`mailto:balunagulapalli22@gmail.com?subject=${subject}&body=${body}`}>Request urgent access</a>
    </div>

    <div className="border-t border-gray-200 pt-6">
      <h3 className="font-semibold text-gray-950">Have a voucher?</h3>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <input className="min-h-10 flex-1 rounded-md border border-gray-300 px-3 py-2 font-mono text-sm tracking-wider" value={code} onChange={event => setCode(event.target.value)} placeholder="NSa1B2c3D4e" aria-label="Interview voucher code" maxLength={12} autoCapitalize="none" autoCorrect="off" spellCheck={false} />
        <button className={primary} disabled={redeeming || code.trim().length !== 12} onClick={() => void redeem()}>{redeeming ? 'Redeeming...' : 'Redeem voucher'}</button>
      </div>
      {message && <p className="mt-3 text-sm text-gray-700" role="status">{message}</p>}
    </div>
  </section>;
}
