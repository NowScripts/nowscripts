import { InterviewMedia } from './useInterviewMedia';
import { setupControl } from './setupStyles';
import { CameraPreview } from './CameraPreview';
export function DeviceSetup({ media }: { media: InterviewMedia }) {
  return <div className="space-y-2">
    <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
      <button type="button" className={setupControl + ' !px-2'} onClick={media.checkMicrophone} disabled={media.checking}>{media.checking ? 'Checking…' : 'Check microphone'}</button>
      {!media.camera && <button type="button" className={setupControl + ' !px-2'} aria-busy={media.cameraState === 'starting'} disabled={media.cameraState === 'starting'} onClick={media.toggleCamera}>{media.cameraState === 'starting' ? 'Connecting camera…' : 'Enable camera'}</button>}
    </div>
    <p className="text-sm text-gray-700">Microphone: {media.mic}</p>
    <p className="text-sm text-gray-700">Transcription: {media.supported ? 'Browser speech available — select Listen during the interview.' : 'Unavailable in this browser — typed answers are supported.'}</p>
    {media.cameraState !== 'off' && <CameraPreview media={media} compact />}
    {media.cameraError && <p role="status" className="text-sm text-gray-700">{media.cameraError}</p>}
    {!media.camera && <p className="text-sm text-gray-700">Enable your camera to start the interview.</p>}
    <p className="text-sm text-gray-600">Check your microphone and position yourself clearly in the frame.</p>
    <details className="text-xs leading-relaxed text-gray-600">
      <summary className="min-h-[44px] w-fit cursor-pointer rounded-sm py-3 font-medium transition-colors duration-150 hover:text-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-now-primary motion-reduce:transition-none">Privacy details</summary>
      <div className="space-y-2 pb-2">
        <p>The camera stays in your browser as a live preview. NowScripts does not record or upload video or audio. Video is not stored.</p>
        <p>Browser speech recognition may send audio to its browser provider; availability and retention depend on that provider. You can type instead.</p>
        <p>Answer text is saved for session recovery. Answers and reviewed reference material are sent to Sarvam for feedback.</p>
      </div>
    </details>
  </div>;
}
