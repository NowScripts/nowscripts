import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { httpRequest } from '../../interceptor/axiosInterceptor';
import { readJob, TERMINAL } from './cardModel';
import { CaptureJob } from './types';

export interface RemoteFrame {
  jpeg: string;
  origin: string;
  tabs: { id: number; origin: string }[];
  active: number;
}
export interface HostedView {
  connected: boolean; connecting: boolean; busy: boolean; interrupted: boolean;
  message: string; job: CaptureJob | null;
}
const initial: HostedView = { connected: false, connecting: false, busy: false, interrupted: false,
  message: 'Sign in to NowScripts to connect a temporary browser.', job: null };

export class HostedCaptureClient {
  view = { ...initial };
  private socket?: Socket;
  private disposed = false;
  private epoch = 0;
  private listeners = new Set<(view: HostedView) => void>();
  constructor(private ticket: () => Promise<{ ticket: string; serviceUrl: string }>, private open: typeof io = io) {}
  subscribe(listener: (view: HostedView) => void) { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; }
  private set(patch: Partial<HostedView>) {
    if (this.disposed) return;
    this.view = { ...this.view, ...patch }; this.listeners.forEach(listener => listener(this.view));
  }
  async connect() {
    if (this.disposed || this.view.connecting || this.view.connected) return;
    const epoch = ++this.epoch;
    this.set({ connecting: true, message: 'Requesting a secure browser connection...' });
    try {
      const response = await this.ticket();
      if (this.disposed || epoch !== this.epoch) return;
      const origin = new URL(response.serviceUrl);
      if (origin.protocol !== 'https:' || origin.origin !== response.serviceUrl || typeof response.ticket !== 'string') throw new Error('Invalid capture configuration.');
      this.socket?.disconnect();
      const socket = this.open(response.serviceUrl, { path: '/nowdev-stream', transports: ['websocket'],
        auth: { ticket: response.ticket }, autoConnect: false, reconnection: false, timeout: 10000, forceNew: true });
      this.socket = socket;
      socket.on('connect', () => {
        socket.auth = {};
        this.set({ connected: true, connecting: false, interrupted: false, message: 'Connected. Start a capture and sign in directly on the ServiceNow page.' });
      });
      socket.on('state', input => {
        try {
          const job = readJob(input);
          this.set({ job, busy: !TERMINAL.has(job.state), interrupted: false, message: job.message });
        } catch {
          this.set({ busy: false, interrupted: true, job: null, message: 'Invalid capture results. No card was generated.' });
          socket.emit('cancel', {});
        }
      });
      socket.on('connect_error', () => {
        socket.auth = {};
        this.set({ connected: false, connecting: false, interrupted: true, message: 'Could not connect to the hosted browser service. Reconnect to request a fresh connection.' });
      });
      socket.on('disconnect', () => {
        this.set({ connected: false, connecting: false, interrupted: true,
          message: 'Browser connection ended. Reconnect to recover available results. Unattended captures stop after 15 seconds.' });
      });
      socket.connect();
    } catch (error) {
      if (epoch !== this.epoch) return;
      const unavailable = (error as { response?: { status?: number } })?.response?.status === 503;
      this.set({ connecting: false, connected: false, message: unavailable ? 'Hosted capture is not configured yet. Please try again after the service is available.' : 'Could not request a capture connection. Check your NowScripts sign-in and try again.' });
    }
  }
  async command(action: string, value: unknown = {}): Promise<any> {
    if (!this.socket?.connected) throw new Error('The browser is disconnected. Reconnect first.');
    return new Promise((resolve, reject) => this.socket!.timeout(7000).emit(action, value, (error: Error | null, response: any) => {
      if (error || response?.error) reject(new Error(response?.error || 'Connection interrupted. Reconnect to check the session.'));
      else resolve(response);
    }));
  }
  async start(consent: boolean) {
    if (this.view.busy) return;
    this.set({ busy: true, interrupted: false, job: null, message: 'Starting your temporary browser...' });
    try {
      const response = await this.command('start', { consent });
      const job = readJob(response.job);
      // A later stream event may already have completed this job.
      if (this.view.job?.id !== job.id) this.set({ job, message: job.message, busy: !TERMINAL.has(job.state) });
    } catch (error) {
      this.set({ busy: false, interrupted: true, message: (error as Error).message });
    }
  }
  async action(action: string) {
    try { await this.command(action); }
    catch (error) { this.set({ interrupted: true, message: (error as Error).message }); }
  }
  dispose() {
    this.disposed = true; this.epoch++;
    this.socket?.emit('cancel', {});
    this.socket?.disconnect(); this.listeners.clear();
  }
}

export function useHostedCapture(backendUrl: string, userId?: string) {
  const ref = useRef<HostedCaptureClient>();
  const [view, setView] = useState<HostedView>({ ...initial });
  useEffect(() => {
    setView({ ...initial });
    if (!userId) return;
    const client = new HostedCaptureClient(async () => {
      const backend = new URL(backendUrl);
      if (backend.protocol !== 'https:') throw new Error('Hosted capture requires an HTTPS API.');
      return (await httpRequest.post(`${backendUrl.replace(/\/+$/, '')}/api/nowdev-card/hosted/ticket`, {}, { timeout: 15000 })).data;
    });
    ref.current = client;
    const unsubscribe = client.subscribe(setView);
    void client.connect();
    const leave = () => client.dispose();
    window.addEventListener('pagehide', leave);
    return () => { window.removeEventListener('pagehide', leave); unsubscribe(); client.dispose(); ref.current = undefined; };
  }, [backendUrl, userId]);
  return { ...view, connect: () => ref.current?.connect(), start: (consent: boolean) => ref.current?.start(consent),
    cancel: () => ref.current?.action('cancel'), openDashboard: () => ref.current?.action('dashboard'),
    command: (action: string, value?: unknown) => ref.current?.command(action, value) ?? Promise.reject(new Error('Disconnected.')) };
}
