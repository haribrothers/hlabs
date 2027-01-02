// `test` and `expect` for the serial project's specs, which start, stop and remove real containers: their `page` loads
// again when Docker's network change made Chromium drop part of it (support/network-change.ts). Import them from here,
// not from @playwright/test.
import { test as base } from '@playwright/test';
import { reloadAfterNetworkChange } from './support/network-change';

export { expect } from '@playwright/test';
export type { APIRequestContext, Page } from '@playwright/test';

export const test = base.extend({
  page: async ({ page }, use) => {
    reloadAfterNetworkChange(page);
    await use(page);
  },
});
