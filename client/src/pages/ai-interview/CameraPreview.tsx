import { InterviewMedia } from './useInterviewMedia';

export function elapsedInterviewSeconds(deadline: string | undefined, duration: number, now: number) {
  // The existing persisted deadline is start + selected duration. Never use mount time.
  const startedAt = Date.parse(deadline || '') - duration * 60000;
  return Number.isFinite(startedAt) ? Math.max(0, Math.floor((now - startedAt) / 1000)) : 0;
}

export function formatElapsed(seconds: number) {
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(value => String(value).padStart(2, '0')).join(':');
}

export function CameraPreview({ media, inProgress = false, elapsed = 0, compact = false }: {
  media: InterviewMedia; inProgress?: boolean; elapsed?: number; compact?: boolean;
}) {
  const live = inProgress && media.camera;
  const inactive = media.cameraState === 'starting' ? 'Connecting camera'
    : media.cameraState === 'interrupted' ? 'Camera interrupted'
    : media.cameraState === 'unavailable' ? 'Camera unavailable' : 'Camera off';
  return <div className={`relative w-full min-w-0 aspect-video overflow-hidden rounded-md bg-gray-900 ${compact ? 'max-w-[240px]' : ''}`}>
    <video ref={media.videoRef} autoPlay playsInline muted hidden={!media.camera}
      aria-label="Camera preview" className="h-full w-full rounded-md object-cover" />
    {!media.camera && <p className="absolute inset-0 flex items-center justify-center px-3 text-center text-xs text-gray-200">{inactive}</p>}
    <div aria-label={live ? `Live camera preview, ${formatElapsed(elapsed)} elapsed` : 'Camera preview'} className="absolute left-2 top-2 flex max-w-[calc(100%-1rem)] items-center gap-1.5 rounded bg-black/80 px-2 py-1 text-[11px] font-semibold leading-4 text-white">
      {live ? <>
        <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
        <span>LIVE</span>
        <time aria-label="Interview elapsed time" className="tabular-nums">{formatElapsed(elapsed)}</time>
      </> : <span>Camera preview</span>}
    </div>
  </div>;
}
