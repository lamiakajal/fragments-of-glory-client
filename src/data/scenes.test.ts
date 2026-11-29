import { describe, expect, it } from 'vitest';
import { sceneListSchema } from '@/lib/sceneSchema';
import { scenes } from './scenes';

describe('local scene data', () => {
  it('passes schema validation', () => {
    expect(sceneListSchema.safeParse(scenes).success).toBe(true);
  });

  it('uses unique scene ids', () => {
    const ids = scenes.map((scene) => scene.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('keeps hotspot positions inside the artwork', () => {
    for (const hotspot of scenes.flatMap((scene) => scene.hotspots)) {
      expect(hotspot.x).toBeGreaterThanOrEqual(0);
      expect(hotspot.x).toBeLessThanOrEqual(1);
    }
  });

  it('rejects invalid data', () => {
    expect(sceneListSchema.safeParse([{ id: '' }]).success).toBe(false);
  });
});
