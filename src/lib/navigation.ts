export interface NavState {
  sceneCount: number;
  started: boolean;
  sceneIndex: number;
  hotspotId: string | null;
}

export type NavAction =
  | { type: 'begin' }
  | { type: 'goTo'; index: number }
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'focusHotspot'; id: string }
  | { type: 'clearFocus' };

export function initNav(sceneCount: number): NavState {
  return { sceneCount, started: false, sceneIndex: 0, hotspotId: null };
}

function moveTo(state: NavState, index: number): NavState {
  const last = Math.max(0, state.sceneCount - 1);
  const next = Math.min(last, Math.max(0, index));
  if (next === state.sceneIndex) return state;
  // Changing scene always zooms back out.
  return { ...state, sceneIndex: next, hotspotId: null };
}

export function navReducer(state: NavState, action: NavAction): NavState {
  switch (action.type) {
    case 'begin':
      return { ...state, started: true };
    case 'goTo':
      return state.started ? moveTo(state, action.index) : state;
    case 'next':
      return state.started ? moveTo(state, state.sceneIndex + 1) : state;
    case 'prev':
      return state.started ? moveTo(state, state.sceneIndex - 1) : state;
    case 'focusHotspot':
      return state.started ? { ...state, hotspotId: action.id } : state;
    case 'clearFocus':
      return state.hotspotId === null ? state : { ...state, hotspotId: null };
  }
}
