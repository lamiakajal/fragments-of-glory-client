export interface CameraTarget {
  x: number;
  y: number;
  scale: number;
}

export interface ViewRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** All artwork is 16:9. */
export const ART_ASPECT = 16 / 9;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * The artwork is scaled like CSS `object-fit: cover`: it always fills the
 * screen, never stretches, and the extra part is cropped away.
 */
export function coverSize(
  stageW: number,
  stageH: number,
): { worldW: number; worldH: number } {
  const worldW = Math.max(stageW, stageH * ART_ASPECT);
  return { worldW, worldH: worldW / ART_ASPECT };
}

/**
 * The resting position with no zoom. `focus` (0–1) decides which part of the
 * artwork stays visible when the screen is narrower or wider than 16:9.
 * The "+ 0" turns a possible negative zero into a plain zero.
 */
export function overviewFor(
  stageW: number,
  stageH: number,
  focus: { x: number; y: number } = { x: 0.5, y: 0.5 },
): CameraTarget {
  const { worldW, worldH } = coverSize(stageW, stageH);
  return {
    x: (stageW - worldW) * focus.x + 0,
    y: (stageH - worldH) * focus.y + 0,
    scale: 1,
  };
}

/**
 * Works out where to move the artwork so the focus point (a fraction of the
 * artwork) sits in the middle of the screen at the requested zoom.
 *
 * The artwork uses `transform-origin: 0 0`, so a point p lands at `scale * p + translate`.
 * The result is clamped so the camera never shows empty space past the artwork edge.
 */
export function cameraFor(
  focusX: number,
  focusY: number,
  zoom: number,
  stageW: number,
  stageH: number,
): CameraTarget {
  const { worldW, worldH } = coverSize(stageW, stageH);
  const scale = Math.max(1, zoom);
  const x = clamp(stageW / 2 - focusX * worldW * scale, stageW - worldW * scale, 0);
  const y = clamp(stageH / 2 - focusY * worldH * scale, stageH - worldH * scale, 0);
  return { x, y, scale };
}

/** The visible part of the artwork as fractions (0–1), used by the minimap. */
export function viewRectFor(
  target: CameraTarget,
  stageW: number,
  stageH: number,
): ViewRect {
  if (stageW <= 0 || stageH <= 0) return { left: 0, top: 0, width: 1, height: 1 };
  const { worldW, worldH } = coverSize(stageW, stageH);
  const scaledW = worldW * target.scale;
  const scaledH = worldH * target.scale;
  return {
    // "0 - x" instead of "-x" avoids producing a negative zero when x is 0.
    left: (0 - target.x) / scaledW,
    top: (0 - target.y) / scaledH,
    width: Math.min(1, stageW / scaledW),
    height: Math.min(1, stageH / scaledH),
  };
}

/** Is a hotspot on screen at the resting position? (with a small edge margin) */
export function hotspotVisible(
  hotspot: { x: number; y: number },
  stageW: number,
  stageH: number,
  overview: CameraTarget,
  margin = 24,
): boolean {
  const { worldW, worldH } = coverSize(stageW, stageH);
  const px = overview.x + hotspot.x * worldW;
  const py = overview.y + hotspot.y * worldH;
  return px >= margin && px <= stageW - margin && py >= margin && py <= stageH - margin;
}
