export interface NavState {
  sceneCount: number;
  started: boolean;
  sceneIndex: number;
  hotspotId: string | null;
  /** True while the guided tour is moving the camera on its own. */
  touring: boolean;
}

export type NavAction =
  | { type: 'begin' }
  | { type: 'goTo'; index: number }
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'focusHotspot'; id: string }
  | { type: 'clearFocus' }
  | { type: 'startTour' }
  | { type: 'stopTour' }
  // These three are sent by the tour itself and keep it running.
  | { type: 'tourFocus'; id: string }
  | { type: 'tourNext' };

export function initNav(sceneCount: number): NavState {
  return { sceneCount, started: false, sceneIndex: 0, hotspotId: null, touring: false };
}

function moveTo(state: NavState, index: number): NavState {
  const last = Math.max(0, state.sceneCount - 1);
  const next = Math.min(last, Math.max(0, index));
  // Changing scene always zooms back out.
  return next === state.sceneIndex
    ? state
    : { ...state, sceneIndex: next, hotspotId: null };
}

/**
 * Any action from the visitor (keys, clicks, swipes) stops the tour, so the
 * visitor is always in control. Only the tour's own actions keep it going.
 */
export function navReducer(state: NavState, action: NavAction): NavState {
  switch (action.type) {
    case 'begin':
      return { ...state, started: true };
    case 'goTo':
      return state.started ? { ...moveTo(state, action.index), touring: false } : state;
    case 'next':
      return state.started
        ? { ...moveTo(state, state.sceneIndex + 1), touring: false }
        : state;
    case 'prev':
      return state.started
        ? { ...moveTo(state, state.sceneIndex - 1), touring: false }
        : state;
    case 'focusHotspot':
      return state.started ? { ...state, hotspotId: action.id, touring: false } : state;
    case 'clearFocus':
      return state.hotspotId === null && !state.touring
        ? state
        : { ...state, hotspotId: null, touring: false };
    case 'startTour':
      return state.started ? { ...state, touring: true, hotspotId: null } : state;
    case 'stopTour':
      return state.touring ? { ...state, touring: false } : state;
    case 'tourFocus':
      return state.touring ? { ...state, hotspotId: action.id } : state;
    case 'tourNext': {
      if (!state.touring) return state;
      if (state.sceneIndex >= state.sceneCount - 1) {
        // End of the story: zoom out and stop.
        return { ...state, hotspotId: null, touring: false };
      }
      return { ...state, sceneIndex: state.sceneIndex + 1, hotspotId: null };
    }
  }
}
