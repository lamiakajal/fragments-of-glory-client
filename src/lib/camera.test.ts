import { describe, expect, it } from 'vitest';
import { cameraFor, OVERVIEW, viewRectFor } from './camera';

describe('cameraFor', () => {
  it('centres the focus point at the requested zoom', () => {
    const cam = cameraFor(0.5, 0.5, 2, 1000, 600);
    expect(cam).toEqual({ x: -500, y: -300, scale: 2 });
  });

  it('never shows empty space past the artwork edges', () => {
    const corner = cameraFor(0, 0, 3, 1000, 600);
    expect(corner.x).toBe(0);
    expect(corner.y).toBe(0);
    const far = cameraFor(1, 1, 3, 1000, 600);
    expect(far.x).toBe(-2000);
    expect(far.y).toBe(-1200);
  });

  it('treats a zoom below 1 as 1', () => {
    expect(cameraFor(0.5, 0.5, 0.2, 800, 400).scale).toBe(1);
  });
});

describe('viewRectFor', () => {
  it('covers everything in the overview', () => {
    expect(viewRectFor(OVERVIEW, 1000, 600)).toEqual({
      left: 0,
      top: 0,
      width: 1,
      height: 1,
    });
  });

  it('shrinks with zoom', () => {
    const rect = viewRectFor(cameraFor(0.5, 0.5, 2, 1000, 600), 1000, 600);
    expect(rect).toEqual({ left: 0.25, top: 0.25, width: 0.5, height: 0.5 });
  });

  it('falls back safely when the stage has no size yet', () => {
    expect(viewRectFor({ x: 0, y: 0, scale: 2 }, 0, 0).width).toBe(1);
  });
});
