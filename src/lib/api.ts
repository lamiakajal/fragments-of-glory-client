import { z } from 'zod';
import { pendingChapters as localPending, scenes as localScenes } from '@/data/scenes';
import {
  pendingChapterListSchema,
  sceneListSchema,
  type PendingChapter,
  type Scene,
} from './sceneSchema';
import { siteConfig } from './siteConfig';

const responseSchema = z.object({
  data: sceneListSchema,
  // Older servers may not send this yet, so it is optional.
  pending: pendingChapterListSchema.default([]),
});

export type SceneSource = 'api' | 'local';

export interface SceneBundle {
  scenes: Scene[];
  pending: PendingChapter[];
}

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
): Promise<SceneBundle> {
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
    const parsed = responseSchema.parse(json);
    return { scenes: parsed.data, pending: parsed.pending };
  } finally {
    clearTimeout(timer);
  }
}

/** Server scenes when possible, local scenes otherwise. Never throws. */
export async function loadScenes(
  options: FetchOptions & { baseUrl?: string } = {},
): Promise<SceneBundle & { source: SceneSource }> {
  const { baseUrl = siteConfig.apiBaseUrl, ...fetchOptions } = options;
  const local = { scenes: localScenes, pending: localPending, source: 'local' as const };
  if (!baseUrl) return local;

  try {
    return { ...(await fetchScenesFromApi(baseUrl, fetchOptions)), source: 'api' };
  } catch (error) {
    console.warn(
      'Scene API unavailable, using local scenes.',
      error instanceof Error ? error.message : error,
    );
    return local;
  }
}
