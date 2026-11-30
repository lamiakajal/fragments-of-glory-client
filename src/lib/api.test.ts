import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pendingChapters, scenes as localScenes } from '@/data/scenes';
import { loadScenes } from './api';

const BASE = 'http://api.test';

function okResponse(body: unknown): Response {
  return { ok: true, status: 200, json: async () => body } as Response;
}

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('loadScenes', () => {
  it('uses local scenes without calling the network when no API URL is set', async () => {
    const fetchImpl = vi.fn();
    const result = await loadScenes({
      baseUrl: '',
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.source).toBe('local');
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('uses server scenes when the response is valid', async () => {
    const serverScenes = [{ ...localScenes[0]!, title: 'From the server' }];
    const fetchImpl = vi.fn().mockResolvedValue(okResponse({ data: serverScenes }));
    const result = await loadScenes({ baseUrl: `${BASE}/`, fetchImpl });
    expect(result.source).toBe('api');
    expect(result.scenes[0]?.title).toBe('From the server');
    expect(result.pending).toEqual([]);
    expect(fetchImpl.mock.calls[0]?.[0]).toBe(`${BASE}/api/v1/scenes`);
  });

  it('falls back to local scenes when the data is invalid', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(okResponse({ data: [{ id: '' }] }));
    const result = await loadScenes({ baseUrl: BASE, fetchImpl });
    expect(result).toEqual({
      scenes: localScenes,
      pending: pendingChapters,
      source: 'local',
    });
  });

  it('falls back when the server answers with an error status', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: false, status: 500 } as Response);
    expect((await loadScenes({ baseUrl: BASE, fetchImpl })).source).toBe('local');
  });

  it('falls back when the network fails', async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error('offline'));
    expect((await loadScenes({ baseUrl: BASE, fetchImpl })).source).toBe('local');
  });

  it('falls back when the server is too slow', async () => {
    const fetchImpl = vi.fn(
      (_url: string, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
        }),
    ) as unknown as typeof fetch;
    const result = await loadScenes({ baseUrl: BASE, fetchImpl, timeoutMs: 20 });
    expect(result.source).toBe('local');
  });

  it('rejects unsafe artwork sources from the server', async () => {
    const unsafe = [
      {
        ...localScenes[0]!,
        artwork: {
          ...localScenes[0]!.artwork,
          kind: 'image',
          src: 'javascript:alert(1)',
        },
      },
    ];
    const fetchImpl = vi.fn().mockResolvedValue(okResponse({ data: unsafe }));
    expect((await loadScenes({ baseUrl: BASE, fetchImpl })).source).toBe('local');
  });
});
