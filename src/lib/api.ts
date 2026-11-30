import { z } from 'zod';
import { scenes as localScenes } from '@/data/scenes';
import { sceneListSchema, type Scene } from './sceneSchema';
import { siteConfig } from './siteConfig';

const responseSchema = z.object({ data: sceneListSchema });

export type SceneSource = 'api' | 'local';

interface FetchOptions {
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

/**
 * Asks the server for scenes. It throws on any problem (network, status code,
 * slow response, invalid data) so the caller can decide how to recover.
 */
export async function fetchScenesFromApi(
  baseUrl: string,
  { timeoutMs = 2500, fetchImpl = fetch }: FetchOptions = {},
): Promise<Scene[]> {
  const url = `${baseUrl.replace(/\/+$/, '')}/api/v1/scenes`;
  const controller = new AbortController();
  // Without a timeout, a hanging server would also hang the whole page.
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok)
      throw new Error(`Scene API responded with status ${response.status}`);
    const json: unknown = await response.json();
    // Never trust remote data: it must pass the same schema as local data.
    return responseSchema.parse(json).data;
  } finally {
    clearTimeout(timer);
  }
}

/** Server scenes when possible, local scenes otherwise. Never throws. */
export async function loadScenes(
  options: FetchOptions & { baseUrl?: string } = {},
): Promise<{ scenes: Scene[]; source: SceneSource }> {
  const { baseUrl = siteConfig.apiBaseUrl, ...fetchOptions } = options;
  if (!baseUrl) return { scenes: localScenes, source: 'local' };

  try {
    return { scenes: await fetchScenesFromApi(baseUrl, fetchOptions), source: 'api' };
  } catch (error) {
    console.warn(
      'Scene API unavailable, using local scenes.',
      error instanceof Error ? error.message : error,
    );
    return { scenes: localScenes, source: 'local' };
  }
}
