import { safeVolume } from "./sceneAudio";
/** Returns cancellation so outdated transitions cannot restart previous scenes. */
export function fadeAudio(audio: HTMLAudioElement, target: number, duration = 1200, done?: () => void) {
  const from = audio.volume;
  const to = safeVolume(target);
  const start = performance.now();
  let frame = 0;
  const step = (now: number) => {
    const progress = Math.min(1, (now - start) / duration);
    audio.volume = safeVolume(from + (to - from) * progress);
    if (progress < 1) frame = requestAnimationFrame(step);
    else done?.();
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}
