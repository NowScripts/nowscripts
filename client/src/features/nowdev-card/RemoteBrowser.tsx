import { useEffect, useRef, useState } from 'react';
import { RemoteFrame } from './useHostedCapture';

export function RemoteBrowser({ command, onCancel }: {
  command: (action: string, value?: unknown) => Promise<any>; onCancel: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const request = useRef(command);
  request.current = command;
  const [frame, setFrame] = useState<Omit<RemoteFrame, 'jpeg'> | null>(null);
  const [message, setMessage] = useState('Connecting to the ServiceNow browser...');
  const queue = useRef<unknown[]>([]);
  const sending = useRef(false);
  const alive = useRef(true);
  const dragging = useRef(false);
  useEffect(() => {
    alive.current = true;
    let timer: ReturnType<typeof setTimeout>, stopped = false;
    const poll = async () => {
      try {
        const response = await request.current('frame');
        if (stopped) return;
        const value = response?.value as RemoteFrame | null;
        if (value?.jpeg && value.jpeg.length < 4000000) {
          const image = new Image();
          image.onload = () => {
            if (!stopped) canvas.current?.getContext('2d')?.drawImage(image, 0, 0, 1280, 850);
            image.src = '';
          };
          image.src = 'data:image/jpeg;base64,' + value.jpeg;
          setFrame({ origin: value.origin, tabs: value.tabs, active: value.active });
          setMessage('Click the page to focus a field, then type. Complete MFA, CAPTCHA or company SSO here.');
        }
      } catch { if (!stopped) setMessage('Browser stream interrupted. Use Reconnect or cancel the capture.'); }
      if (!stopped) timer = setTimeout(poll, 250);
    };
    void poll();
    return () => {
      stopped = true; alive.current = false; clearTimeout(timer); queue.current = [];
      canvas.current?.getContext('2d')?.clearRect(0, 0, 1280, 850);
    };
  }, []);
  async function input(value: unknown) {
    if (queue.current.length >= 64) { setMessage('Typing is faster than the connection. Wait before continuing.'); return; }
    queue.current.push(value);
    if (sending.current) return;
    sending.current = true;
    try {
      while (alive.current && queue.current.length) {
        const response = await request.current('input', queue.current.shift());
        if (response?.value !== true) throw new Error();
      }
    } catch {
      queue.current = [];
      if (alive.current) setMessage('Input was interrupted. Check the focused field before continuing.');
    } finally { sending.current = false; }
  }
  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    return { x: Math.max(0, Math.min(1280, (event.clientX - bounds.left) * 1280 / bounds.width)),
      y: Math.max(0, Math.min(850, (event.clientY - bounds.top) * 850 / bounds.height)) };
  };
  return <section className="fixed inset-0 z-[100] overflow-auto bg-slate-950/95 p-3 sm:p-6" aria-label="Temporary ServiceNow browser">
    <div className="mx-auto max-w-6xl rounded-xl bg-white p-3 shadow-xl">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div><h2 className="font-bold text-gray-900">Your temporary ServiceNow browser</h2><p className="break-all text-xs text-gray-600">Page origin: {frame?.origin ?? 'Connecting...'}</p></div>
        <button type="button" onClick={onCancel} className="rounded-lg border px-3 py-2 text-sm font-bold text-red-700">Cancel &amp; close</button>
      </div>
      <p role="status" className="mb-2 text-xs text-gray-600">{message}</p>
      {frame && frame.tabs.length > 1 && <div className="mb-2 flex flex-wrap gap-2">{frame.tabs.map(tab => <button type="button" key={tab.id} className={`rounded border px-2 py-1 text-xs ${tab.id === frame.active ? 'bg-gray-200' : ''}`} onClick={() => void request.current('tab', tab.id).catch(() => setMessage('Could not switch browser tab.'))}>{tab.origin}</button>)}</div>}
      <canvas ref={canvas} width={1280} height={850} tabIndex={0} aria-label="Remote ServiceNow page. Click to focus, type to enter text, or use the typing control below."
        className="block w-full touch-none rounded border border-gray-300 bg-gray-100 focus:ring-2 focus:ring-now-primary"
        onPointerDown={event => { event.preventDefault(); event.currentTarget.focus(); event.currentTarget.setPointerCapture(event.pointerId); dragging.current = true; void input({ kind: 'down', ...point(event) }); }}
        onPointerMove={event => { if (dragging.current) void input({ kind: 'move', ...point(event) }); }}
        onPointerUp={event => { dragging.current = false; void input({ kind: 'up', ...point(event) }); }}
        onPointerCancel={event => { dragging.current = false; void input({ kind: 'up', ...point(event) }); }}
        onWheel={event => { void input({ kind: 'wheel', delta: Math.max(-1000, Math.min(1000, event.deltaY)) }); }}
        onKeyDown={event => {
          if (event.ctrlKey || event.metaKey) {
            if (event.key.toLowerCase() === 'a') { event.preventDefault(); void input({ kind: 'key', key: 'ControlOrMeta+A' }); }
            return;
          }
          event.preventDefault();
          if (event.key.length === 1) void input({ kind: 'text', text: event.key });
          else if (['Backspace', 'Delete', 'Tab', 'Enter', 'Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) void input({ kind: 'key', key: event.shiftKey && event.key === 'Tab' ? 'Shift+Tab' : event.key });
        }} />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label className="flex-1 text-xs text-gray-600">Mobile keyboard / paste into the focused ServiceNow field
          <input type="password" autoComplete="off" aria-label="Type directly into the focused ServiceNow field" className="mt-1 block w-full rounded border px-3 py-2 text-base"
            onChange={event => { const text = event.target.value; event.target.value = ''; if (text) void input({ kind: 'text', text }); }}
            onKeyDown={event => { if (event.key === 'Backspace' || event.key === 'Enter') { event.preventDefault(); void input({ kind: 'key', key: event.key }); } }} />
        </label>
        {['Tab', 'Backspace', 'Enter'].map(key => <button key={key} type="button" className="rounded border px-3 py-2 text-xs" onClick={() => void input({ kind: 'key', key })}>{key}</button>)}
        <button type="button" className="rounded border px-3 py-2 text-xs" onClick={() => void request.current('dashboard').catch(() => setMessage('Could not open dashboard.'))}>Open dashboard</button>
      </div>
      <p className="mt-2 text-xs text-gray-500">Live pixels and input are relayed for this session. No recording is saved. Check the page origin before entering credentials. Device-bound passkeys or company device policies may not support a hosted browser.</p>
    </div>
  </section>;
}
