export type SwipeDirection = 'left' | 'right' | null;

/**
 * Turns a pointer drag into a swipe. Mostly-vertical drags are ignored so
 * normal page gestures are never hijacked.
 */
export function detectSwipe(dx: number, dy: number, threshold = 60): SwipeDirection {
  if (Math.abs(dx) < threshold) return null;
  if (Math.abs(dx) < Math.abs(dy) * 1.5) return null;
  return dx < 0 ? 'left' : 'right';
}
