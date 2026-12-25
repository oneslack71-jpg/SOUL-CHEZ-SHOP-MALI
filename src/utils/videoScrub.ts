/**
 * Pure math helpers for scroll-driven cinematic video scrubbing.
 * Keeps video playback paused and maps scroll position [0, 1] smoothly
 * onto video.currentTime using frame-rate-independent exponential smoothing.
 */

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

/**
 * Maps a sticky wrapper's vertical geometry to normalized scroll progress [0, 1].
 * When the top of the wrapper reaches the top of the viewport, progress = 0.
 * When the bottom of the wrapper reaches the bottom of the viewport, progress = 1.
 */
export function computeScrollProgress(
  sectionTop: number,
  sectionHeight: number,
  viewportHeight: number
): number {
  const scrollableDistance = sectionHeight - viewportHeight;
  if (!Number.isFinite(scrollableDistance) || scrollableDistance <= 0) {
    return 0;
  }
  return clamp(-sectionTop / scrollableDistance, 0, 1);
}

/**
 * Exponential smoothing formula requested for cinematic video timeline scrubbing:
 * current += (target - current) * (1 - Math.exp(-dt * 8));
 */
export function stepSmoothTime(
  current: number,
  target: number,
  dtSeconds: number,
  rate = 8
): number {
  const dt = clamp(dtSeconds, 0, 0.1);
  if (!Number.isFinite(current)) return clamp(target, 0, Number.MAX_SAFE_INTEGER);
  if (!Number.isFinite(target)) return current;
  return current + (target - current) * (1 - Math.exp(-dt * rate));
}

export function mapProgressToVideoTime(progress: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  return clamp(progress, 0, 1) * duration;
}

export function shouldUpdateVideoTime(
  currentVideoTime: number,
  nextTime: number,
  epsilon = 0.008
): boolean {
  if (!Number.isFinite(nextTime)) return false;
  return Math.abs(currentVideoTime - nextTime) > epsilon;
}
