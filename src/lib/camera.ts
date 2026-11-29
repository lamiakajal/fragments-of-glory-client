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

/** The whole artwork, no zoom. */
export const OVERVIEW: CameraTarget = { x: 0, y: 0, scale: 1 };

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Works out where to move the "world" layer so the focus point (a fraction of
 * the artwork) sits in the middle of the screen at the requested zoom.
 *
 * The world uses `transform-origin: 0 0`, so a point p lands at `scale * p + translate`.
 * The result is clamped so the camera never shows empty space past the artwork edge.
 */
export function cameraFor(
  focusX: number,
  focusY: number,
  zoom: number,
  width: number,
  height: number,
): CameraTarget {
  const scale = Math.max(1, zoom);
  const x = clamp(width / 2 - focusX * width * scale, width - width * scale, 0);
  const y = clamp(height / 2 - focusY * height * scale, height - height * scale, 0);
  return { x, y, scale };
}

/** The visible part of the artwork as fractions (0–1), used by the minimap. */
export function viewRectFor(
  target: CameraTarget,
  width: number,
  height: number,
): ViewRect {
  if (width <= 0 || height <= 0) return { left: 0, top: 0, width: 1, height: 1 };
  return {
    // "0 - x" instead of "-x" avoids producing a negative zero when x is 0.
    left: (0 - target.x) / (width * target.scale),
    top: (0 - target.y) / (height * target.scale),
    width: 1 / target.scale,
    height: 1 / target.scale,
  };
}
