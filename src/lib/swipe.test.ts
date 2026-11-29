import { describe, expect, it } from 'vitest';
import { detectSwipe } from './swipe';

describe('detectSwipe', () => {
  it('detects left and right swipes', () => {
    expect(detectSwipe(-120, 10)).toBe('left');
    expect(detectSwipe(120, -10)).toBe('right');
  });

  it('ignores short drags and taps', () => {
    expect(detectSwipe(20, 0)).toBeNull();
    expect(detectSwipe(0, 0)).toBeNull();
  });

  it('ignores mostly vertical drags', () => {
    expect(detectSwipe(80, 200)).toBeNull();
  });
});
