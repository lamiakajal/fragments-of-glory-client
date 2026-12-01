import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { pendingChapterListSchema, sceneListSchema } from '@/lib/sceneSchema';
import { pendingChapters, scenes } from './scenes';

describe('local scene data', () => {
  it('passes schema validation', () => {
    expect(sceneListSchema.safeParse(scenes).success).toBe(true);
    expect(pendingChapterListSchema.safeParse(pendingChapters).success).toBe(true);
  });

  it('has the eight scenes that have final artwork, in story order', () => {
    expect(scenes.map((scene) => scene.id)).toEqual([
      'river-city',
      'hammurabi-court',
      'scribes-stars',
      'revival-city',
      'ishtar-gate',
      'royal-gardens',
      'city-walls-pressure',
      'ruins-legacy',
    ]);
  });

  it('keeps the unfinished chapter pending, without artwork', () => {
    expect(pendingChapters.map((item) => item.id)).toEqual(['political-transition']);
    const sceneIds = new Set(scenes.map((scene) => scene.id));
    for (const item of pendingChapters) expect(sceneIds.has(item.id)).toBe(false);
  });

  it('gives every chapter its own number, from 1 to 9 with no repeats', () => {
    const numbers = [...scenes, ...pendingChapters]
      .map((item) => item.chapterNumber)
      .sort((a, b) => a - b);
    expect(numbers).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('uses unique scene ids and unique hotspot ids', () => {
    const ids = scenes.map((scene) => scene.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const scene of scenes) {
      const hotspotIds = scene.hotspots.map((hotspot) => hotspot.id);
      expect(new Set(hotspotIds).size).toBe(hotspotIds.length);
    }
  });

  it('gives every scene real artwork and at least two hotspots', () => {
    for (const scene of scenes) {
      expect(scene.artwork.kind).toBe('image');
      expect(scene.hotspots.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('points to image files that exist in public/art', () => {
    for (const scene of scenes) {
      const files = [
        scene.artwork.src,
        ...(scene.artwork.sources ?? []).map((item) => item.src),
      ];
      for (const file of files) {
        expect(file, `${scene.id} has an image path`).toBeTruthy();
        const onDisk = path.join(process.cwd(), 'public', file as string);
        expect(existsSync(onDisk), `${file} exists`).toBe(true);
      }
    }
  });

  it('keeps hotspot positions inside the artwork', () => {
    for (const hotspot of scenes.flatMap((scene) => scene.hotspots)) {
      expect(hotspot.x).toBeGreaterThanOrEqual(0);
      expect(hotspot.x).toBeLessThanOrEqual(1);
      expect(hotspot.y).toBeGreaterThanOrEqual(0);
      expect(hotspot.y).toBeLessThanOrEqual(1);
    }
  });

  it('rejects invalid data', () => {
    expect(sceneListSchema.safeParse([{ id: '' }]).success).toBe(false);
  });
});
