import { useEffect, useRef, useState } from 'react';
import { readJob, TERMINAL } from './cardModel';
import { CaptureJob, Credentials } from './types';

export interface CaptureView {
  connected: boolean;
  connecting: boolean;
  busy: boolean;
  interrupted: boolean;
  message: string;
  job: CaptureJob | null;
}
const initialView: CaptureView = { connected: false, connecting: false, busy: false, interrupted: false, message: 'Preparing browser capture…', job: null };

// Feature-local controller: no NowScripts tokens, interceptor, cookies, or storage.
export class CaptureClient {
  view: CaptureView = { ...initialView };
  private token = '';
  private base = '';
  private currentJob: string | null = null;
  private disposed = false;
  private starting = false;
  private generation = 0;
  private listeners = new Set<(view: CaptureView) => void>();
  private waitTimer: ReturnType<typeof setTimeout> | undefined;
  private wake: (() => void) | undefined;

  constructor(private request: typeof fetch = (...args) => fetch(...args), private pollMs = 1000, private backendUrl = 'http://localhost:5000') {}

  subscribe(listener: (view: CaptureView) => void) {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }
  private set(patch: Partial<CaptureView>) {
    if (this.disposed) return;
    this.view = { ...this.view, ...patch };
    this.listeners.forEach(listener => listener(this.view));
  }
  private stopPolling() {
    this.generation++;
    clearTimeout(this.waitTimer);
    this.wake?.(); this.wake = undefined;
  }
  private async api(path: string, init: RequestInit = {}, token = this.token): Promise<unknown> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await this.request(this.base + path, {
        ...init, credentials: 'omit', cache: 'no-store', signal: controller.signal,
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(init.body ? { 'Content-Type': 'application/json' } : {}) }
      });
      const result = await response.json();
      if (!response.ok) throw new Error(typeof result.error === 'string' ? result.error : 'The capture service could not complete the request.');
      return result;
    } finally { clearTimeout(timeout); }
  }
  async connect() {
    if (this.view.busy || this.view.connecting || this.disposed) return;
    this.token = '';
    try {
      const backend = new URL(this.backendUrl);
      if (backend.protocol !== 'http:' || !['localhost', '127.0.0.1'].includes(backend.hostname) || backend.username || backend.password || backend.search || backend.hash) throw new Error('Not a local backend.');
      this.base = backend.origin + backend.pathname.replace(/\/+$/, '') + '/api/nowdev-card';
    } catch {
      this.set({ connected: false, message: 'Browser capture requires the local NowScripts backend.' }); return;
    }
    this.set({ connected: false, connecting: true, message: 'Preparing browser capture…' });
    try {
      const result = await this.api('/config') as { apiToken?: unknown; mode?: unknown };
      if (typeof result.apiToken !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(result.apiToken) || result.mode !== 'local-browser') throw new Error('Unexpected capture response.');
      if (this.disposed) return;
      this.token = result.apiToken;
      this.set({ connected: true, message: 'Enter your learning account details to capture your achievements.' });
    } catch {
      this.set({ message: 'Capture is not available yet. Keep the normal NowScripts backend running; this page will retry automatically.' });
    } finally { this.set({ connecting: false }); }
  }
  disconnect() {
    if (this.view.busy || this.view.connecting) return;
    this.token = '';
    this.set({ connected: false, message: 'Preparing a fresh connection to the capture service.' });
  }
  async start(credentials: Credentials) {
    if (!this.view.connected || this.view.busy || this.disposed) {
      credentials.email = ''; credentials.password = ''; return;
    }
    this.stopPolling();
    this.starting = true;
    this.set({ busy: true, interrupted: false, job: null, message: 'Starting a temporary browser session…' });
    try {
      // Release the caller's credential references as soon as the request is constructed.
      const pending = this.api('/start', { method: 'POST', body: JSON.stringify(credentials) });
      credentials.email = ''; credentials.password = '';
      const job = readJob(await pending);
      if (this.disposed) { await this.cancelRemote(job.id); return; }
      this.currentJob = job.id;
      this.set({ job, message: job.message });
      void this.poll();
    } catch (error) {
      this.set({ busy: false, message: error instanceof Error && error.name !== 'AbortError' ? error.message : 'Start response interrupted. If Chromium opened, close it before retrying.' });
    } finally {
      credentials.email = ''; credentials.password = '';
      this.starting = false;
      if (this.disposed) this.token = '';
    }
  }
  private async poll() {
    this.stopPolling();
    const generation = this.generation;
    let failures = 0;
    this.set({ interrupted: false });
    while (this.currentJob && !this.disposed && generation === this.generation) {
      const id = this.currentJob;
      try {
        const job = readJob(await this.api('/jobs/' + id));
        if (this.disposed || generation !== this.generation || id !== this.currentJob) return;
        if (job.id !== id) throw new Error('Unexpected capture session.');
        failures = 0;
        this.set({ job, message: job.message });
        if (TERMINAL.has(job.state)) {
          this.currentJob = null;
          this.set({ busy: false }); return;
        }
      } catch {
        if (this.disposed || generation !== this.generation) return;
        failures++;
        this.set({ message: failures < 4 ? 'Connection interrupted. Retrying…' : 'Connection interrupted. Retry status or cancel. If the backend has stopped, close the ServiceNow window, then release this session.' });
        if (failures >= 4) { this.set({ interrupted: true }); return; }
      }
      await new Promise<void>(resolve => { this.wake = resolve; this.waitTimer = setTimeout(resolve, this.pollMs); });
    }
  }
  retryStatus() { if (this.currentJob && this.view.interrupted) void this.poll(); }
  async openDashboard() {
    if (!this.currentJob || this.disposed) return;
    try {
      await this.api(`/jobs/${this.currentJob}/dashboard`, { method: 'POST' });
      this.set({ message: 'Dashboard requested. Continue in the ServiceNow window.' });
    } catch { this.set({ message: 'Could not open the dashboard. Check the backend and the ServiceNow window.' }); }
  }
  private async cancelRemote(id: string, keepalive = false) {
    const response = await this.request(`${this.base}/jobs/${id}/cancel`, {
      method: 'POST', credentials: 'omit', cache: 'no-store', keepalive,
      headers: { Authorization: `Bearer ${this.token}` },
      signal: keepalive ? undefined : AbortSignal.timeout(8000)
    });
    if (!response.ok) throw new Error('Cancellation failed.');
  }
  async cancel() {
    if (!this.currentJob || this.disposed) return;
    const id = this.currentJob;
    this.stopPolling();
    try {
      await this.cancelRemote(id);
      this.currentJob = null;
      this.set({ busy: false, interrupted: false, job: null, message: 'Cancelled. The browser session and captured details have been cleared.' });
    } catch {
      this.set({ interrupted: true, message: 'Could not confirm cancellation. Close the ServiceNow window, then release this session, or retry cancellation.' });
    }
  }
  releaseSession() {
    if (!this.view.interrupted) return;
    this.stopPolling();
    if (this.currentJob) void this.cancelRemote(this.currentJob, true).catch(() => {});
    this.currentJob = null;
    this.token = '';
    this.set({ connected: false, busy: false, interrupted: false, job: null, message: 'Local tracking released. This does not confirm browser cancellation. Reconnect after closing the ServiceNow window.' });
  }
  cancelOnLeave() {
    if (this.currentJob) void this.cancelRemote(this.currentJob, true).catch(() => {});
  }
  dispose() {
    this.disposed = true;
    this.stopPolling();
    this.cancelOnLeave();
    this.listeners.clear();
    // Keep the token only until a pending start response can be cancelled.
    if (!this.starting) this.token = '';
  }
}

export function useCapture(backendUrl: string) {
  const clientRef = useRef<CaptureClient>();
  const [view, setView] = useState<CaptureView>({ ...initialView });
  useEffect(() => {
    const client = new CaptureClient(undefined, 1000, backendUrl);
    clientRef.current = client;
    const unsubscribe = client.subscribe(setView);
    const autoConnect = () => {
      if (['localhost', '127.0.0.1'].includes(window.location.hostname) && !client.view.connected && !client.view.connecting && !client.view.busy) {
        void client.connect();
      }
    };
    autoConnect();
    const connectionTimer = window.setInterval(autoConnect, 5000);
    const leave = () => client.cancelOnLeave();
    window.addEventListener('pagehide', leave);
    return () => { window.clearInterval(connectionTimer); window.removeEventListener('pagehide', leave); unsubscribe(); client.dispose(); };
  }, [backendUrl]);
  return {
    ...view,
    start: (credentials: Credentials) => clientRef.current?.start(credentials),
    cancel: () => clientRef.current?.cancel(),
    openDashboard: () => clientRef.current?.openDashboard(),
    retryStatus: () => clientRef.current?.retryStatus(),
    releaseSession: () => clientRef.current?.releaseSession()
  };
}
