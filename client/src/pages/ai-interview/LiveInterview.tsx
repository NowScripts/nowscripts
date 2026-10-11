import { useEffect, useRef, useState } from 'react';
import { api, button, primary, Session, errorMessage } from './interviewApi';
import { InterviewMedia } from './useInterviewMedia';
import { CameraPreview, elapsedInterviewSeconds } from './CameraPreview';

export function LiveInterview({ session, media, onUpdate }: { session: Session; media: InterviewMedia; onUpdate: (s: Session) => void }) {
  const question = session.questions.find(q => !session.answers.some(a => a.questionId === q.questionId));
  const [answer, setAnswer] = useState(session.draft && session.draft.questionId === question?.questionId ? session.draft.text : '');
  const answerRef = useRef(answer), sessionRef = useRef(session);
  const [error, setError] = useState(''), [busy, setBusy] = useState(false), [saveState, setSaveState] = useState('Saved');
  const [confirmEnd, setConfirmEnd] = useState(false), [expired, setExpired] = useState(false);
  const offset = useRef(Date.parse(session.serverNow) - Date.now());
  const remaining = () => Math.max(0, Math.ceil((Date.parse(session.deadline!) - Date.now() - offset.current) / 1000));
  const [seconds, setSeconds] = useState(remaining);
  const timerClass = seconds <= 60 ? 'text-red-600' : seconds <= 180 ? 'text-amber-600' : 'text-gray-900';
  const pending = useRef(false), expiryStarted = useRef(false), mounted = useRef(true);
  const reconnectButton = useRef<HTMLButtonElement>(null);
  const cameraBlocked = !media.camera && !expired && session.status === 'in_progress';
  useEffect(() => {
    if (!cameraBlocked) return;
    media.stopListening(); media.stopPlayback();
    reconnectButton.current?.focus();
  }, [cameraBlocked]);
  const draftChain = useRef<Promise<any>>(Promise.resolve());
  sessionRef.current = session; answerRef.current = answer;
  const saveDraft = (questionId: string, text: string) => {
    const task = draftChain.current.catch(() => {}).then(() => api.draft(session.id, questionId, text));
    draftChain.current = task; return task;
  };
  const finish = async (atExpiry = false) => {
    if (pending.current) return;
    pending.current = true; setBusy(true); setError(''); media.stop();
    try {
      const currentQuestion = sessionRef.current.questions.find(q => !sessionRef.current.answers.some(a => a.questionId === q.questionId));
      if (!atExpiry && currentQuestion) await saveDraft(currentQuestion.questionId, answerRef.current);
      const result = await api.post<Session>(`/sessions/${session.id}/finish`, { questionId: currentQuestion?.questionId, text: answerRef.current });
      if (mounted.current) onUpdate(result);
    } catch (e) { if (mounted.current) setError(errorMessage(e)); }
    finally { pending.current = false; if (mounted.current) setBusy(false); }
  };
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; media.stop(); };
  }, []);
  useEffect(() => {
    media.stopListening(); media.stopPlayback();
    const draft = session.draft && session.draft.questionId === question?.questionId ? session.draft.text : '';
    setAnswer(draft); answerRef.current = draft;
  }, [question?.questionId]);
  useEffect(() => {
    if (!question || expired) return;
    setSaveState('Saving…');
    const timer = window.setTimeout(() => {
      saveDraft(question.questionId, answer).then(() => { if (mounted.current) setSaveState('Saved'); }).catch(() => { if (mounted.current) setSaveState('Not saved — reconnect to save your text'); });
    }, 400);
    return () => clearTimeout(timer);
  }, [answer, question?.questionId, expired]);
  useEffect(() => {
    const timer = window.setInterval(() => {
      const left = remaining(); setSeconds(left);
      if (left === 0 && !expiryStarted.current && !pending.current) {
        expiryStarted.current = true; setExpired(true); finish(true);
      }
    }, 250);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    const reconnect = async () => {
      if (pending.current) return;
      try {
        const current = await api.get<Session>(`/sessions/${session.id}`);
        if (!mounted.current) return;
        offset.current = Date.parse(current.serverNow) - Date.now();
        if (current.status !== 'in_progress' || current.answers.length > sessionRef.current.answers.length) onUpdate(current);
        else if (question && answerRef.current) await saveDraft(question.questionId, answerRef.current);
        setError('');
      } catch { if (mounted.current) setError('Reconnecting — the timer continues. Keep this page open to retain unsaved text.'); }
    };
    window.addEventListener('online', reconnect);
    const timer = window.setInterval(reconnect, 12000);
    return () => { clearInterval(timer); window.removeEventListener('online', reconnect); };
  }, [question?.questionId]);
  const submit = async (skipped: boolean) => {
    if (!question || pending.current || remaining() === 0 || !media.isCameraUsable()) return;
    pending.current = true; setBusy(true); setError(''); media.stopListening(); media.stopPlayback();
    try {
      await draftChain.current.catch(() => {});
      if (!media.isCameraUsable() || remaining() === 0) return;
      const current = await api.post<Session>(`/sessions/${session.id}/answers`, { questionId: question.questionId, text: skipped ? '' : answerRef.current, skipped });
      onUpdate(current);
    } catch (e) { setError(errorMessage(e)); }
    finally { pending.current = false; setBusy(false); }
  };
  return <div className="relative grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
    <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-4"><p className="text-sm text-gray-600">{session.moduleTitle} · {session.difficulty}</p><div className="flex items-center gap-2"><span aria-live="polite" className="text-xs font-semibold text-red-600">{seconds > 0 && seconds <= 10 ? 'Submitting soon' : ''}</span><time className={`text-xl font-bold tabular-nums ${timerClass}`} aria-label={`Time remaining${seconds <= 180 ? ', ending soon' : ''}`}>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</time></div></div>
      <p className="text-sm font-semibold text-now-primary">{question ? `Question ${session.answers.length + 1} of ${session.questions.length}` : 'All questions submitted'}</p>
      <progress className="w-full accent-now-primary" value={session.answers.length} max={session.questions.length} aria-label="Questions submitted" />
      <div className="sticky top-2 z-10 flex justify-end lg:hidden">
        <div className="w-28 overflow-hidden rounded-lg border-2 border-white bg-gray-900 shadow-md sm:w-36">
          <CameraPreview media={media} inProgress={session.status === 'in_progress' && !expired && remaining() > 0} elapsed={elapsedInterviewSeconds(session.deadline, session.duration, Date.now() + offset.current)} compact />
        </div>
      </div>
      {error && <p role="alert" className="p-3 bg-amber-50 text-amber-900 rounded-xl">{error}</p>}
      <div className={cameraBlocked ? 'relative min-h-[440px]' : 'relative'}>
      <fieldset disabled={cameraBlocked} className="min-w-0 space-y-5">
      {expired ? <div className="space-y-3"><h2 className="text-xl font-bold">Time is up</h2><p>The latest saved answer text is preserved. Unsaved text below is kept here for you to copy; late answers cannot be submitted.</p><textarea aria-label="Unsaved answer text" readOnly value={answer} className="w-full rounded-md border border-gray-300 p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-now-primary focus-visible:ring-offset-2" /><button className={primary} aria-busy={busy} disabled={busy} onClick={() => finish(true)}>{busy ? 'Finalizing…' : 'Retry finalizing'}</button></div> : question ? <>
        <h2 className="text-2xl font-semibold leading-relaxed">{question.question}</h2>
        <div className="flex flex-wrap gap-2"><button className={button} aria-busy={media.speaking} disabled={busy || cameraBlocked || media.speaking} onClick={() => media.readAloud(question.question)}>{media.speaking ? 'Reading question…' : 'Read question aloud'}</button><button className={button} aria-busy={media.speechState === 'Connecting'} aria-pressed={media.speechState === 'Listening'} disabled={busy || cameraBlocked || media.speaking || media.speechState === 'Listening' || !media.supported} onClick={() => media.listen(answerRef.current, setAnswer)}>{media.speechState === 'Connecting' ? 'Connecting microphone…' : media.speechState === 'Listening' ? 'Listening…' : 'Listen'}</button><button className={button} aria-pressed={false} disabled={busy || media.speechState !== 'Listening'} onClick={media.stopListening}>Stop listening</button></div>
        <p role="status" className="text-sm text-gray-600">{media.speaking ? 'Reading question — listening is paused. Select Listen when ready.' : media.speechState}</p>
        <p className="text-xs text-gray-500">Please use headphones or speakers so you can hear the questions clearly.</p>
        <label className="block font-semibold" htmlFor="interview-answer">Your answer <span className="font-normal text-gray-500">— review and correct before submitting</span></label>
        <textarea id="interview-answer" value={answer} maxLength={12000} disabled={busy || cameraBlocked} onFocus={media.stopListening} onChange={e => { if (media.isCameraUsable()) setAnswer(e.target.value); }} rows={5} className="h-36 w-full resize-y rounded-md border border-gray-300 p-3 leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-now-primary focus-visible:ring-offset-2 lg:h-28" placeholder="Type here or select Listen to speak…" />
        {media.interim && <div className="border-l-2 border-now-primary pl-3 text-gray-500 italic"><span className="text-xs block not-italic">Interim speech — not yet saved</span>{media.interim}</div>}
        <p className="text-xs text-gray-600">{saveState} · {answer.length}/12000 characters</p>
        <div className="sticky bottom-3 z-10 -mx-1 flex flex-wrap gap-3 border-t border-gray-200 bg-white/95 px-1 pt-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:pt-0 sm:backdrop-blur-0"><button className={primary + ' min-h-11 flex-1 sm:flex-none'} aria-busy={busy} disabled={busy || !answer.trim()} onClick={() => submit(false)}>{busy ? 'Submitting answer…' : 'Submit answer & Next'}</button><button className={button + ' min-h-11'} aria-busy={busy} disabled={busy} onClick={() => submit(true)}>{busy ? 'Saving…' : 'Skip'}</button></div>
      </> : <div className="space-y-4"><p>You have reached the end of your question set.</p><button className={primary} disabled={busy} onClick={() => finish()}>Finish and view report</button></div>}
      </fieldset>
      </div>
    </section>
    <aside className="min-w-0 space-y-3"><div className="hidden space-y-3 rounded-xl border border-gray-200 bg-white p-3 lg:block"><CameraPreview media={media} inProgress={session.status === 'in_progress' && !expired && remaining() > 0} elapsed={elapsedInterviewSeconds(session.deadline, session.duration, Date.now() + offset.current)} />{media.cameraError && !cameraBlocked && <p className="text-sm">{media.cameraError}</p>}</div>
      <p className="text-sm text-gray-600">The timer continues if you disconnect or leave. Submitted answers and saved drafts are restored when you return.</p>
      {!cameraBlocked && <button className={button + ' w-full'} disabled={busy || expired} onClick={() => setConfirmEnd(true)}>End interview</button>}
      {confirmEnd && <section role="alertdialog" aria-labelledby="end-title" className="space-y-3 rounded-md border border-amber-300 bg-white p-4"><h2 id="end-title" className="font-bold">End this interview early?</h2><p className="text-sm">Your current answer will be saved. Remaining questions will be marked Not answered.</p><div className="flex flex-col gap-2 sm:flex-row"><button className={primary + ' w-full sm:w-auto'} aria-busy={busy} disabled={busy} onClick={() => finish()}>{busy ? 'Saving interview…' : 'End and save'}</button><button className={button + ' w-full sm:w-auto'} disabled={busy} onClick={() => setConfirmEnd(false)}>Keep practicing</button></div></section>}
    </aside>
    {cameraBlocked && <div role="region" aria-labelledby="camera-reconnect-title" className="absolute inset-0 z-20 flex items-center justify-center rounded-2xl bg-white/95 p-4">
      <div className="w-full max-w-md space-y-3 rounded-xl border border-gray-300 bg-white p-5 shadow-lg">
        {confirmEnd ? <>
          <h2 id="end-title" className="text-lg font-semibold">End this interview early?</h2>
          <p className="text-sm leading-relaxed text-gray-700">Your current answer will be saved. Remaining questions will be marked Not answered.</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button className={primary + ' w-full sm:w-auto'} aria-busy={busy} disabled={busy} onClick={() => finish()}>{busy ? 'Saving interview…' : 'End and save'}</button>
            <button className={button + ' w-full sm:w-auto'} disabled={busy} onClick={() => setConfirmEnd(false)}>Keep practicing</button>
          </div>
        </> : <>
          <h2 id="camera-reconnect-title" className="text-lg font-semibold">Reconnect your camera to continue</h2>
          <p className="text-sm leading-relaxed text-gray-700">Your answer is preserved. The interview timer continues while your camera is unavailable.</p>
          {media.cameraError && <p role="status" className="text-sm leading-relaxed text-gray-700">{media.cameraError}</p>}
          <div className="flex flex-col gap-2 sm:flex-row">
            <button ref={reconnectButton} className={primary + ' w-full sm:w-auto'} disabled={busy || media.cameraState === 'starting'} onClick={media.toggleCamera}>{media.cameraState === 'starting' ? 'Connecting camera…' : 'Enable camera'}</button>
            <button className={button + ' w-full sm:w-auto'} disabled={busy} onClick={() => setConfirmEnd(true)}>End interview</button>
          </div>
        </>}
      </div>
    </div>}
  </div>;
}
