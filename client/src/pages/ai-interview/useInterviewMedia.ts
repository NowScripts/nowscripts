import { useEffect, useRef, useState } from 'react';
import { recognitionText, speechConstructor } from './speech';

export function useInterviewMedia() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const recognition = useRef<any>(null);
  const generation = useRef(0), cameraGeneration = useRef(0);
  const playbackGeneration = useRef(0);
  const cameraListeners = useRef<() => void>(() => {});
  const mounted = useRef(true);
  const [cameraState, setCameraState] = useState<'off' | 'starting' | 'active' | 'interrupted' | 'unavailable'>('off');
  const camera = cameraState === 'active';
  const [cameraError, setCameraError] = useState('');
  const [mic, setMic] = useState('Not checked');
  const [speechState, setSpeechState] = useState('Stopped');
  const [interim, setInterim] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [checking, setChecking] = useState(false);
  const isCameraUsable = () => Boolean(stream.current?.active && stream.current.getVideoTracks().some(
    track => track.readyState === 'live' && track.enabled && !track.muted));
  const stopListening = () => {
    generation.current++;
    const r = recognition.current; recognition.current = null;
    if (r) { r.onresult = r.onend = r.onerror = r.onstart = null; r.abort(); }
    setInterim(''); setSpeechState('Stopped');
  };
  const stopCamera = () => {
    cameraGeneration.current++;
    cameraListeners.current(); cameraListeners.current = () => {};
    stream.current?.getTracks().forEach(t => t.stop()); stream.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraState('off');
  };
  const stopPlayback = () => { playbackGeneration.current++; window.speechSynthesis?.cancel(); setSpeaking(false); };
  const stop = () => { stopListening(); stopCamera(); stopPlayback(); };
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; stop(); };
  }, []);
  useEffect(() => { if (videoRef.current) videoRef.current.srcObject = stream.current; });
  const checkMicrophone = async () => {
    setChecking(true);
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      media.getTracks().forEach(t => t.stop());
      if (mounted.current) setMic('Ready');
    } catch { if (mounted.current) setMic('Unavailable — type your answers'); }
    finally { if (mounted.current) setChecking(false); }
  };
  const toggleCamera = async () => {
    if (cameraState === 'starting') return;
    if (stream.current && camera) return stopCamera();
    stopCamera();
    const token = ++cameraGeneration.current;
    setCameraError('');
    setCameraState('starting');
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: { width: 480, height: 360 }, audio: false });
      if (!mounted.current || token !== cameraGeneration.current) { media.getTracks().forEach(t => t.stop()); return; }
      stream.current = media;
      const tracks = media.getVideoTracks();
      const update = () => {
        if (!mounted.current || token !== cameraGeneration.current) return;
        const active = media.active && tracks.some(track => track.readyState === 'live' && track.enabled && !track.muted);
        if (!active) { stopListening(); stopPlayback(); }
        setCameraError(active ? '' : 'Camera interrupted. Check your device connection and try enabling it again.');
        setCameraState(active ? 'active' : 'interrupted');
      };
      const ended = () => {
        if (!mounted.current || token !== cameraGeneration.current) return;
        stopCamera(); setCameraState('unavailable');
        stopListening(); stopPlayback();
        setCameraError('Camera disconnected or permission was revoked. Check your connection and browser camera permission, then try again.');
      };
      for (const track of tracks) {
        track.addEventListener('ended', ended);
        track.addEventListener('mute', update);
        track.addEventListener('unmute', update);
      }
      media.addEventListener('inactive', ended);
      media.addEventListener('removetrack', ended);
      // Also detect a track disabled/stopped programmatically without an event.
      const check = window.setInterval(() => {
        if (!media.active || !tracks.some(track => track.readyState === 'live')) ended(); else update();
      }, 500);
      cameraListeners.current = () => {
        clearInterval(check);
        for (const track of tracks) {
          track.removeEventListener('ended', ended);
          track.removeEventListener('mute', update);
          track.removeEventListener('unmute', update);
        }
        media.removeEventListener('inactive', ended);
        media.removeEventListener('removetrack', ended);
      };
      if (!tracks.length || !media.active) ended(); else update();
    } catch (error) {
      if (mounted.current && token === cameraGeneration.current) {
        const name = error instanceof DOMException ? error.name : '';
        setCameraState('unavailable');
        setCameraError(name === 'NotAllowedError' || name === 'SecurityError'
          ? 'Camera permission denied. Allow camera access in your browser settings, then try again.'
          : name === 'NotFoundError' || name === 'DevicesNotFoundError'
            ? 'No camera found. Connect a camera, then try again.'
            : name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError'
              ? 'Camera is busy or could not start. Close other apps using it, then try again.'
              : 'Camera unavailable. Check your device and browser camera settings, then try again.');
      }
    }
  };
  const listen = (base: string, onFinal: (value: string) => void) => {
    stopListening(); stopPlayback();
    if (!isCameraUsable()) return;
    const Constructor = speechConstructor();
    if (!Constructor) { setSpeechState('Unavailable — type your answer'); return; }
    const r = new Constructor(); recognition.current = r;
    const token = generation.current;
    r.continuous = true; r.interimResults = true; r.lang = 'en-US';
    let failed = false;
    r.onstart = () => { if (token === generation.current) setSpeechState('Listening'); };
    r.onresult = (event: any) => {
      if (token !== generation.current || !isCameraUsable()) return;
      const result = recognitionText(event.results);
      onFinal([base.trim(), result.final].filter(Boolean).join(' ').slice(0, 12000));
      setInterim(result.interim);
    };
    r.onerror = (event: any) => {
      if (token !== generation.current) return;
      failed = true; setInterim('');
      setSpeechState(event.error === 'no-speech' ? 'Stopped — no speech detected. Try again or type.' : 'Error — speech unavailable. Try again or type.');
    };
    r.onend = () => { if (token === generation.current) { recognition.current = null; setInterim(''); if (!failed) setSpeechState('Stopped — select Listen to continue'); } };
    try { setSpeechState('Connecting'); r.start(); }
    catch { setSpeechState('Error — type your answer'); }
  };
  const readAloud = (question: string) => {
    stopListening(); stopPlayback();
    if (!isCameraUsable()) return;
    if (!window.speechSynthesis) return;
    const token = playbackGeneration.current;
    const utterance = new SpeechSynthesisUtterance(question);
    utterance.onend = utterance.onerror = () => { if (mounted.current && token === playbackGeneration.current) setSpeaking(false); };
    setSpeaking(true); window.speechSynthesis.speak(utterance);
  };
  return { videoRef, camera, cameraState, cameraError, mic, checking, speechState, interim, speaking,
    supported: Boolean(speechConstructor()), isCameraUsable, checkMicrophone, toggleCamera, stopListening, stopPlayback, stop, listen, readAloud };
}
export type InterviewMedia = ReturnType<typeof useInterviewMedia>;
