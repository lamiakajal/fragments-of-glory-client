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

describe('guided tour', () => {
  const touring = navReducer(started, { type: 'startTour' });

  it('cannot start before the experience begins', () => {
    expect(navReducer(initNav(3), { type: 'startTour' }).touring).toBe(false);
  });

  it('starts from the overview of the current scene', () => {
    const focused = navReducer(started, { type: 'focusHotspot', id: 'a' });
    const state = navReducer(focused, { type: 'startTour' });
    expect(state.touring).toBe(true);
    expect(state.hotspotId).toBeNull();
  });

  it('keeps going through the tour actions', () => {
    const focused = navReducer(touring, { type: 'tourFocus', id: 'a' });
    expect(focused).toMatchObject({ touring: true, hotspotId: 'a' });
    const next = navReducer(focused, { type: 'tourNext' });
    expect(next).toMatchObject({ touring: true, sceneIndex: 1, hotspotId: null });
  });

  it('stops as soon as the visitor does anything', () => {
    for (const action of [
      { type: 'next' },
      { type: 'prev' },
      { type: 'goTo', index: 2 },
      { type: 'focusHotspot', id: 'a' },
      { type: 'clearFocus' },
      { type: 'stopTour' },
    ] as const) {
      expect(navReducer(touring, action).touring, action.type).toBe(false);
    }
  });

  it('stops by itself after the last scene', () => {
    const lastScene = navReducer(started, { type: 'goTo', index: 2 });
    const tour = navReducer(lastScene, { type: 'startTour' });
    const end = navReducer(tour, { type: 'tourNext' });
    expect(end).toMatchObject({ touring: false, sceneIndex: 2, hotspotId: null });
  });

  it('ignores tour actions when no tour is running', () => {
    expect(navReducer(started, { type: 'tourFocus', id: 'a' })).toBe(started);
    expect(navReducer(started, { type: 'tourNext' })).toBe(started);
  });
});
