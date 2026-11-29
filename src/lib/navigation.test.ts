import { describe, expect, it } from 'vitest';
import { initNav, navReducer } from './navigation';

const started = navReducer(initNav(3), { type: 'begin' });

describe('navReducer', () => {
  it('ignores navigation before the experience begins', () => {
    const state = initNav(3);
    expect(navReducer(state, { type: 'next' })).toBe(state);
  });

  it('moves between scenes and stops at the ends', () => {
    const second = navReducer(started, { type: 'next' });
    expect(second.sceneIndex).toBe(1);
    const last = navReducer(navReducer(second, { type: 'next' }), { type: 'next' });
    expect(last.sceneIndex).toBe(2);
    expect(navReducer(started, { type: 'prev' }).sceneIndex).toBe(0);
  });

  it('zooms back out when the scene changes', () => {
    const focused = navReducer(started, { type: 'focusHotspot', id: 'a' });
    expect(focused.hotspotId).toBe('a');
    expect(navReducer(focused, { type: 'next' }).hotspotId).toBeNull();
  });

  it('clears the focused hotspot', () => {
    const focused = navReducer(started, { type: 'focusHotspot', id: 'a' });
    expect(navReducer(focused, { type: 'clearFocus' }).hotspotId).toBeNull();
  });

  it('clamps goTo to valid scenes', () => {
    expect(navReducer(started, { type: 'goTo', index: 99 }).sceneIndex).toBe(2);
  });
});
