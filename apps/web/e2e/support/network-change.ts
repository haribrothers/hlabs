// Opening a page while Docker changes this computer's network. On Linux, starting or removing an app's containers adds
// or removes a network interface, and Chromium then drops every request in flight (ERR_NETWORK_CHANGED). When those are
// the dashboard's own scripts, the page stays blank for good and a spec waits on it until it times out. A person would
// reload; so do the specs that run real containers.
import type { Page, Request } from '@playwright/test';

const DROPPED = 'net::ERR_NETWORK_CHANGED';
/** What the dashboard can't start without; its data requests are retried by the dashboard itself. */
const NEEDED = new Set(['document', 'script', 'stylesheet']);

export interface ReloadOptions {
  /** How long to keep loading it again: an app's start changes the network several times over a second or more. */
  giveUpMs?: number;
  /** The wait before each next load. */
  pauseMs?: number;
  /** How long a loaded page gets to render something. */
  renderMs?: number;
}

/**
 * Makes `page.goto` and `page.reload` load the page again when a network change dropped part of it, and only then: a
 * page that's blank for any other reason is left as it is, for the spec to fail on.
 */
export function reloadAfterNetworkChange(
  page: Page,
  { giveUpMs = 30_000, pauseMs = 250, renderMs = 10_000 }: ReloadOptions = {},
): void {
  async function load<T>(navigate: () => Promise<T>): Promise<T> {
    const giveUpAt = Date.now() + giveUpMs;
    for (;;) {
      let dropped = false;
      let noticed = () => {};
      const drop = new Promise<void>((resolve) => (noticed = resolve));
      const onFailed = (request: Request) => {
        if (request.failure()?.errorText !== DROPPED || !NEEDED.has(request.resourceType())) return;
        dropped = true;
        noticed();
      };
      page.on('requestfailed', onFailed);
      try {
        const result = await navigate();
        // Loaded: rendered, or a script was dropped. Neither in time is the spec's to report.
        if (!dropped) {
          const rendered = page.locator('#root > *').first().waitFor({ state: 'attached', timeout: renderMs });
          await Promise.race([rendered.catch(() => {}), drop]);
        }
        if (!dropped || Date.now() >= giveUpAt) return result;
      } catch (error) {
        // The page itself was dropped: goto and reload throw.
        if (!String(error).includes(DROPPED) || Date.now() >= giveUpAt) throw error;
      } finally {
        page.off('requestfailed', onFailed);
      }
      await new Promise((resolve) => setTimeout(resolve, pauseMs));
    }
  }

  const goto = page.goto.bind(page);
  const reload = page.reload.bind(page);
  page.goto = (url, options) => load(() => goto(url, options));
  page.reload = (options) => load(() => reload(options));
}
