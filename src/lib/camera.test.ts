import { describe, expect, it } from 'vitest';
import { cameraFor, coverSize, hotspotVisible, overviewFor, viewRectFor } from './camera';

// A 16:9 screen shows the whole artwork with nothing cropped.
const W = 1600;
const H = 900;

describe('coverSize', () => {
  it('matches the screen when it is exactly 16:9', () => {
    expect(coverSize(W, H)).toEqual({ worldW: 1600, worldH: 900 });
  });

  it('grows wider than a portrait screen so the artwork is cropped, not stretched', () => {
    const { worldW, worldH } = coverSize(400, 800);
    expect(worldH).toBeCloseTo(800);
    expect(worldW).toBeCloseTo(800 * (16 / 9));
  });

  it('grows taller than an ultra-wide screen', () => {
    const { worldW, worldH } = coverSize(2000, 600);
    expect(worldW).toBe(2000);
    expect(worldH).toBeCloseTo(1125);
  });
});

describe('overviewFor', () => {
  it('has no offset on a 16:9 screen', () => {
    expect(overviewFor(W, H)).toEqual({ x: 0, y: 0, scale: 1 });
  });

  it('keeps the chosen part of the artwork visible on a portrait screen', () => {
    const centre = overviewFor(400, 800, { x: 0.5, y: 0.5 });
    const left = overviewFor(400, 800, { x: 0, y: 0.5 });
    const right = overviewFor(400, 800, { x: 1, y: 0.5 });
    const { worldW } = coverSize(400, 800);
    expect(left.x).toBe(0);
    expect(centre.x).toBeCloseTo((400 - worldW) / 2);
    expect(right.x).toBeCloseTo(400 - worldW);
  });
});

describe('cameraFor', () => {
  it('centres the focus point at the requested zoom', () => {
    expect(cameraFor(0.5, 0.5, 2, W, H)).toEqual({ x: -800, y: -450, scale: 2 });
  });

  it('never shows empty space past the artwork edges', () => {
    const corner = cameraFor(0, 0, 3, W, H);
    expect(corner.x).toBe(0);
    expect(corner.y).toBe(0);
    const far = cameraFor(1, 1, 3, W, H);
    expect(far.x).toBe(-3200);
    expect(far.y).toBe(-1800);
  });

  it('treats a zoom below 1 as 1', () => {
    expect(cameraFor(0.5, 0.5, 0.2, W, H).scale).toBe(1);
  });

  it('keeps the artwork covering a portrait screen', () => {
    const { worldW } = coverSize(400, 800);
    const cam = cameraFor(0.9, 0.5, 2, 400, 800);
    expect(cam.x).toBeLessThanOrEqual(0);
    expect(cam.x).toBeGreaterThanOrEqual(400 - worldW * 2 - 0.001);
  });
});

describe('viewRectFor', () => {
  it('covers everything in the overview of a 16:9 screen', () => {
    expect(viewRectFor(overviewFor(W, H), W, H)).toEqual({
      left: 0,
      top: 0,
      width: 1,
      height: 1,
    });
  });

  it('shrinks with zoom', () => {
    const rect = viewRectFor(cameraFor(0.5, 0.5, 2, W, H), W, H);
    expect(rect).toEqual({ left: 0.25, top: 0.25, width: 0.5, height: 0.5 });
  });

  it('shows only a slice of the artwork on a portrait screen', () => {
    const rect = viewRectFor(overviewFor(400, 800), 400, 800);
    expect(rect.width).toBeLessThan(0.3);
    expect(rect.height).toBe(1);
  });

  it('falls back safely when the stage has no size yet', () => {
    expect(viewRectFor({ x: 0, y: 0, scale: 2 }, 0, 0).width).toBe(1);
  });
});

describe('hotspotVisible', () => {
  it('is visible on a 16:9 screen', () => {
    expect(hotspotVisible({ x: 0.5, y: 0.5 }, W, H, overviewFor(W, H))).toBe(true);
  });

  it('is hidden when a portrait screen crops it away', () => {
    const overview = overviewFor(400, 800, { x: 0.5, y: 0.5 });
    expect(hotspotVisible({ x: 0.1, y: 0.5 }, 400, 800, overview)).toBe(false);
    expect(hotspotVisible({ x: 0.5, y: 0.5 }, 400, 800, overview)).toBe(true);
  });
});
