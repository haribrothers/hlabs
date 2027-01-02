// The serial specs' pages load again after a network change dropped part of them, and only then (network-change.ts).
import type { Page } from '@playwright/test';
import { describe, expect, it } from 'vitest';
import { reloadAfterNetworkChange } from './network-change';

type Load = { failed?: [type: string, error: string][]; late?: boolean; rendered?: boolean; throws?: string };

/** A page whose loads go as `loads` says, one after the other (the last one again after that). */
function fakePage(loads: Load[]) {
  const listeners = new Set<(r: unknown) => void>();
  const calls: string[] = [];
  let now: Load = {};
  const navigate = async (what: string) => {
    now = loads[Math.min(calls.length, loads.length - 1)]!;
    calls.push(what);
    const fail = () => {
      for (const [type, errorText] of now.failed ?? [])
        for (const l of [...listeners]) l({ resourceType: () => type, failure: () => ({ errorText }) });
    };
    if (now.late) setTimeout(fail, 5);
    else fail();
    if (now.throws) throw new Error(now.throws);
    return what;
  };
  const page = {
    goto: (url: string) => navigate(url),
    reload: () => navigate('reload'),
    on: (_: string, l: (r: unknown) => void) => void listeners.add(l),
    off: (_: string, l: (r: unknown) => void) => void listeners.delete(l),
    locator: () => ({
      first: () => ({
        waitFor: ({ timeout }: { timeout: number }) =>
          now.rendered
            ? Promise.resolve()
            : new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), timeout)),
      }),
    }),
  } as unknown as Page;
  reloadAfterNetworkChange(page, { giveUpMs: 100, pauseMs: 20, renderMs: 30 });
  return { page, calls, listeners };
}

const CHANGED = 'net::ERR_NETWORK_CHANGED';
const ok: Load = { rendered: true };

describe('reloadAfterNetworkChange', () => {
  it('opens a page once when nothing was dropped', async () => {
    const { page, calls, listeners } = fakePage([ok]);
    await page.goto('/files');
    expect(calls).toEqual(['/files']);
    expect(listeners.size).toBe(0);
  });

  it('opens it again when a network change dropped a script, before or after the page loaded', async () => {
    for (const late of [false, true]) {
      const { page, calls, listeners } = fakePage([{ failed: [['script', CHANGED]], late }, ok]);
      await page.goto('/files');
      expect(calls).toEqual(['/files', '/files']);
      expect(listeners.size).toBe(0);
    }
  });

  it('opens it again when the page itself was dropped, and reloads the same way', async () => {
    const { page, calls } = fakePage([{ throws: `page.reload: ${CHANGED}` }, ok]);
    await page.reload();
    expect(calls).toEqual(['reload', 'reload']);
  });

  it('leaves a page that is blank for another reason to the spec', async () => {
    const { page, calls } = fakePage([{ failed: [['script', 'net::ERR_ABORTED']] }]);
    await page.goto('/');
    expect(calls).toEqual(['/']);
  });

  it('leaves dropped data requests to the dashboard, which asks again', async () => {
    const { page, calls } = fakePage([{ failed: [['fetch', CHANGED]], rendered: true }]);
    await page.goto('/');
    expect(calls).toEqual(['/']);
  });

  it('passes other errors on, and gives up after a while', async () => {
    const other = fakePage([{ throws: 'net::ERR_CONNECTION_REFUSED' }]);
    await expect(other.page.goto('/')).rejects.toThrow('REFUSED');
    expect(other.calls).toHaveLength(1);
    const always = fakePage([{ throws: CHANGED }]);
    await expect(always.page.goto('/')).rejects.toThrow(CHANGED);
    expect(always.calls.length).toBeGreaterThan(1);
    expect(always.calls.length).toBeLessThan(8);
  });
});
