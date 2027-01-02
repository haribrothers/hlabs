// US-STORE-26 · Test only the apps a change touches. Which apps store.yml installs (scripts/store-select-lib.ts), and
// what it reports after (the install rate, an issue per failing app, closed when it passes again). The installs themselves are store-matrix.ts's,
// run by store.yml with real Docker.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import {
  appsTouched,
  dailySample,
  fileIssues,
  forPullRequest,
  isRegistryTrouble,
  issueTitle,
  LOW_PORT_OFFSET,
  moveLowPorts,
  PULL_WAITS_MS,
  report,
  SHARED_ISSUES,
  shards,
  SMOKE_SET,
  touchesInstallPath,
  type IssueApi,
} from '../../../scripts/store-select-lib';

const ROOT = resolve(import.meta.dirname, '../../..');
const STORE = readdirSync(join(ROOT, 'store/apps'))
  .filter((id) => existsSync(join(ROOT, 'store/apps', id, 'hlabs-app.yml')))
  .sort();
/** A store the size phase 7 grows to (D-148). */
const HUNDRED = [...STORE, ...Array.from({ length: 100 - STORE.length }, (_, i) => `app-${i}`)].sort();
const DAY = '2026-11-22';

describe('US-STORE-26', () => {
  describe('a pull request installs the apps it changes plus the smoke set', () => {
    it('installs a changed app and the smoke set', () => {
      const ids = forPullRequest(
        ['store/apps/gitea/hlabs-app.yml', 'store/apps/gitea/docker-compose.yml', 'store/apps/immich/logo.svg'],
        HUNDRED,
        DAY,
      );
      expect(ids).toEqual(['gitea', 'immich', 'uptime-kuma', 'vaultwarden']);
    });

    it('leaves out an app the pull request removes', () => {
      expect(appsTouched(['store/apps/gone-app/hlabs-app.yml', 'store/apps/mealie/README.md'], HUNDRED)).toEqual([
        'mealie',
      ]);
    });

    it('installs only the smoke set when no app or install code changes', () => {
      expect(forPullRequest(['store/curation.yml', 'store/README.md'], HUNDRED, DAY)).toEqual([...SMOKE_SET]);
    });

    it('adds 10 apps that change daily when the install path changes', () => {
      for (const file of [
        'apps/daemon/src/apps/app-service.ts',
        'apps/daemon/src/caddy/config.ts',
        'apps/daemon/src/engine/compose.ts',
        'packages/app-manifest/src/compose.ts',
        'scripts/store-matrix.ts',
        '.github/workflows/store.yml',
      ]) {
        expect(touchesInstallPath([file]), file).toBe(true);
      }
      expect(touchesInstallPath(['apps/web/src/main.tsx', 'docs/progress.md'])).toBe(false);

      const ids = forPullRequest(['apps/daemon/src/apps/app-service.ts'], HUNDRED, DAY);
      expect(ids).toHaveLength(SMOKE_SET.length + 10);
      for (const id of SMOKE_SET) expect(ids).toContain(id);
      // The same all day, on every runner; another day, another sample.
      expect(forPullRequest(['apps/daemon/src/apps/app-service.ts'], HUNDRED, DAY)).toEqual(ids);
      expect(dailySample(HUNDRED, '2026-11-23')).not.toEqual(dailySample(HUNDRED, DAY));
      // A changed app isn't counted twice.
      const both = forPullRequest(['store/apps/gitea/hlabs-app.yml', 'packages/app-manifest/src/x.ts'], HUNDRED, DAY);
      expect(both).toContain('gitea');
      expect(new Set(both).size).toBe(both.length);
      expect(both.length).toBeGreaterThanOrEqual(SMOKE_SET.length + 10);
    });

    it('spreads the sample over the store', () => {
      const seen = new Set<string>();
      for (let d = 1; d <= 30; d++)
        for (const id of dailySample(HUNDRED, `2026-12-${String(d).padStart(2, '0')}`)) seen.add(id);
      expect(seen.size).toBeGreaterThan(80);
    });
  });

  describe('the nightly run installs every app, split across runners', () => {
    it('gives each runner up to five apps and leaves none out', () => {
      const groups = shards(HUNDRED, 5);
      expect(groups).toHaveLength(20);
      expect(groups.every((g) => g.length === 5)).toBe(true);
      expect(groups.flat()).toEqual(HUNDRED);
      expect(shards(STORE, 5).every((g) => g.length >= 1 && g.length <= 5)).toBe(true);
      expect(shards(STORE, 5)).toHaveLength(Math.ceil(STORE.length / 5));
    });

    it('is what store-select.ts prints for store.yml', () => {
      const run = (...args: string[]) =>
        spawnSync('node', [join(ROOT, 'scripts/store-select.ts'), ...args], { encoding: 'utf8' });
      const nightly = JSON.parse(run('nightly', '--per-runner', '5').stdout) as { planned: string[]; shards: string[] };
      expect(nightly.planned).toEqual(STORE);
      expect(nightly.shards.join(' ').split(' ')).toEqual(STORE);

      const some = JSON.parse(run('apps', 'gitea, immich').stdout) as { shards: string[] };
      expect(some.shards).toEqual(['gitea', 'immich']);
      const unknown = run('apps', 'not-an-app');
      expect(unknown.status).not.toBe(0);
      expect(unknown.stderr).toContain('not in store/apps: not-an-app');
    });

    it('reports the install rate, counting an app with no result as failed', () => {
      const r = report(
        ['gitea', 'immich', 'jellyfin', 'mealie'],
        [
          { id: 'gitea', problem: null, seconds: 80 },
          { id: 'immich', problem: 'install failed: {"step":"health"}', seconds: 600 },
          { id: 'jellyfin', problem: null, seconds: 90 },
        ],
      );
      expect(r.passed).toEqual(['gitea', 'jellyfin']);
      expect(r.failed.map((f) => f.id)).toEqual(['immich', 'mealie']);
      expect(r.failed[1]!.problem).toContain('no result');
      expect(r.failed.map((f) => f.cause)).toEqual(['app', 'runner']);
      expect(r.rate).toBe(0.5);
      expect(r.markdown).toContain('Install rate: 2 of 4 apps (50.0 %)**, target ≥ 98 % ✗');
      expect(r.markdown).toContain('| immich | install failed: {"step":"health"} |');

      const all = report(
        HUNDRED,
        // One of them fails, whichever ids the store has by then.
        HUNDRED.map((id) => ({ id, problem: id === HUNDRED[3] ? 'boom' : null, seconds: 1 })),
      );
      expect(all.markdown).toContain('99 of 100 apps (99.0 %)**, target ≥ 98 % ✓');
    });

    /** Issues as GitHub has them, and what was done to them. */
    function issues(...open: Array<{ number: number; title: string }>) {
      const calls: string[] = [];
      const bodies: string[] = [];
      const note = (call: string, body: string) => {
        calls.push(call);
        bodies.push(body);
      };
      const api: IssueApi = {
        listOpen: (label) => {
          expect(label).toBe('store-matrix');
          return open;
        },
        create: (title, body, label) => note(`create ${label} ${title}`, body),
        comment: (number, body) => note(`comment #${number}`, body),
        close: (number, comment) => note(`close #${number}`, comment),
      };
      return { api, calls, bodies };
    }
    const RUN = 'https://github.com/o/r/actions/runs/1';

    it('opens an issue naming a failing app, or updates the one already open', () => {
      const { api, calls, bodies } = issues(
        { number: 41, title: issueTitle('immich') },
        { number: 7, title: 'Something else' },
      );
      const done = fileIssues(
        {
          passed: [],
          failed: [
            { id: 'immich', problem: 'opened with 500', cause: 'app' },
            { id: 'mealie', problem: 'timed out: mealie installed', cause: 'app' },
          ],
        },
        api,
        DAY,
        RUN,
      );
      expect(calls).toEqual(['comment #41', "create store-matrix Store matrix: mealie doesn't install"]);
      expect(bodies[0]).toContain("couldn't install, open, restart or uninstall **immich** on 2026-11-22.");
      expect(bodies[1]).toContain('timed out: mealie installed');
      expect(bodies[1]).toContain(RUN);
      expect(done).toEqual(['#41 immich (updated)', 'mealie (opened)']);
    });

    it("closes an app's issue when a later run passes it, and no other", () => {
      const { api, calls, bodies } = issues(
        { number: 41, title: issueTitle('immich') },
        { number: 42, title: issueTitle('mealie') },
        { number: 43, title: issueTitle('not-in-this-run') },
        { number: 7, title: 'Something else' },
      );
      const done = fileIssues(
        { passed: ['gitea', 'immich'], failed: [{ id: 'mealie', problem: 'boom', cause: 'app' }] },
        api,
        DAY,
        RUN,
      );
      expect(calls).toEqual(['comment #42', 'close #41']);
      expect(bodies[1]).toBe(`The nightly store matrix passed **immich** on 2026-11-22.\n\nRun: ${RUN}`);
      expect(done).toEqual(['#42 mealie (updated)', '#41 immich (closed)']);
    });

    it("reports a registry or runner problem once, without blaming the apps, and closes it when it's gone", () => {
      const { failed, passed, rate } = report(
        ['emby', 'gitea', 'plex', 'tautulli'],
        [
          { id: 'emby', problem: 'images not downloaded: retry-after', cause: 'registry', seconds: 900 },
          { id: 'gitea', problem: null, seconds: 60 },
          { id: 'plex', problem: 'images not downloaded: TLS handshake timeout', cause: 'registry', seconds: 900 },
        ],
      );
      // They weren't tested, so they still count against the install rate.
      expect(rate).toBe(0.25);

      const first = issues({ number: 50, title: issueTitle('plex') });
      fileIssues({ passed, failed }, first.api, DAY, RUN);
      expect(first.calls).toEqual([
        `create store-matrix ${SHARED_ISSUES.registry.title}`,
        `create store-matrix ${SHARED_ISSUES.runner.title}`,
      ]);
      expect(first.bodies[0]).toContain('- **emby**: images not downloaded: retry-after');
      expect(first.bodies[0]).toContain('- **plex**: images not downloaded: TLS handshake timeout');
      expect(first.bodies[1]).toContain('- **tautulli**: no result');

      const next = issues(
        { number: 51, title: SHARED_ISSUES.registry.title },
        { number: 52, title: SHARED_ISSUES.runner.title },
      );
      fileIssues({ passed, failed: failed.filter((f) => f.cause === 'registry') }, next.api, DAY, RUN);
      expect(next.calls).toEqual(['comment #51', 'close #52']);
    });
  });

  describe("an app doesn't fail for what isn't its own", () => {
    it('waits longer each time a pull fails, for about 15 minutes', () => {
      expect(PULL_WAITS_MS).toEqual([...PULL_WAITS_MS].sort((a, b) => a - b));
      expect(PULL_WAITS_MS.reduce((a, b) => a + b)).toBe(15 * 60_000);
    });

    it('tells a registry that is busy or out of reach from an image that is not there', () => {
      for (const message of [
        'error from registry: retry-after: 515.166µs, allowed: 44000/minute',
        'toomanyrequests: You have reached your unauthenticated pull rate limit.',
        'Get "https://lscr.io/v2/": net/http: TLS handshake timeout',
        'Get "https://ghcr.io/v2/": context deadline exceeded (Client.Timeout exceeded while awaiting headers)',
        'dial tcp: lookup lscr.io on 127.0.0.53:53: no such host',
        'read tcp 10.1.0.4:5000->1.2.3.4:443: read: connection reset by peer',
        'failed to do request: Head "https://ghcr.io/v2/a/b/manifests/1": EOF',
        'received unexpected HTTP status: 502 Bad Gateway',
        'unexpected status from GET request to https://lscr.io/v2/: 520 <none>',
        'spawnSync docker ETIMEDOUT',
      ]) {
        expect(isRegistryTrouble(message), message).toBe(true);
      }
      for (const message of [
        'manifest for gitea/gitea:0.0.0 not found: manifest unknown: manifest unknown',
        'pull access denied for a/b, repository does not exist or may require docker login',
        'error from registry: unauthorized',
        'no matching manifest for linux/arm64/v8 in the manifest list entries',
        'unexpected status from HEAD request to https://ghcr.io/v2/a/b/manifests/1: 403 Forbidden',
      ]) {
        expect(isRegistryTrouble(message), message).toBe(false);
      }
    });

    it("moves the store's raw ports below 1024 up, and changes nothing else", () => {
      type Manifest = { ports?: Array<{ host?: number }> };
      const moved: string[] = [];
      for (const id of STORE) {
        const text = readFileSync(join(ROOT, 'store/apps', id, 'hlabs-app.yml'), 'utf8');
        const before = parse(text) as Manifest;
        const after = parse(moveLowPorts(text)) as Manifest;
        const expected = structuredClone(before);
        for (const port of expected.ports ?? []) if (port.host && port.host < 1024) port.host += LOW_PORT_OFFSET;
        expect(after, id).toEqual(expected);
        if (moveLowPorts(text) !== text) moved.push(id);
      }
      expect(moved).toEqual(expect.arrayContaining(['adguard-home', 'pi-hole']));
    });
  });

  it('store.yml chooses its apps this way and reports after them', () => {
    const text = readFileSync(join(ROOT, '.github/workflows/store.yml'), 'utf8');
    type Step = { id?: string; run?: string; env?: Record<string, string>; with?: Record<string, unknown> };
    type Job = { needs?: string[]; if?: string; steps: Step[]; permissions?: Record<string, string> } & Record<
      string,
      unknown
    >;
    const yml = parse(text) as {
      on: { pull_request: { paths: string[] }; schedule: unknown[]; workflow_dispatch: { inputs: { apps: unknown } } };
      jobs: Record<string, Job>;
    };
    const runs = (job: string) => yml.jobs[job]!.steps.map((s) => s.run ?? '').join('\n');

    expect(Object.keys(yml.jobs)).toEqual(['lint', 'apps', 'matrix', 'report']);
    expect(yml.on.workflow_dispatch.inputs.apps).toBeTruthy();
    expect(yml.on.schedule).toHaveLength(1);
    expect(yml.on.pull_request.paths).toEqual(
      expect.arrayContaining(['store/**', 'scripts/store-select*.ts', 'scripts/store-report.ts']),
    );
    expect(runs('lint')).toContain('pnpm store:lint');

    expect(yml.jobs.apps!.steps[0]!.with).toEqual({ 'fetch-depth': 0 });
    expect(runs('apps')).toContain('node scripts/store-select.ts pr --base "origin/$BASE"');
    expect(runs('apps')).toContain('node scripts/store-select.ts nightly --per-runner 5');

    expect(yml.jobs.matrix!.needs).toEqual(['lint', 'apps']);
    expect(yml.jobs.matrix!.strategy).toEqual({
      'fail-fast': false,
      matrix: { shard: '${{ fromJson(needs.apps.outputs.shards) }}' },
    });
    expect(runs('matrix')).toContain(
      'node scripts/store-matrix.ts --results .matrix-results/${{ strategy.job-index }}.json --prune-images ${{ matrix.shard }}',
    );

    // The matrix moves low ports itself: freeing port 53 on the runner failed all five of its apps when it couldn't.
    expect(runs('matrix')).not.toContain('systemd-resolved');

    const report = yml.jobs.report!;
    expect(report.needs).toEqual(['apps', 'matrix']);
    expect(report.if).toContain('always()');
    const upload = yml.jobs.matrix!.steps.find((st) =>
      (st as { uses?: string }).uses?.startsWith('actions/upload-artifact'),
    );
    // The results folder is hidden (.matrix-results), which upload-artifact skips unless told.
    expect(upload!.with).toMatchObject({ path: '.matrix-results/', 'include-hidden-files': true });
    expect(report.permissions).toEqual({ contents: 'read', issues: 'write' });
    expect(runs('report')).toContain(
      'node scripts/store-report.ts --planned "$PLANNED" --results .matrix-results $ISSUES',
    );
    expect(report.steps.at(-1)!.env!.ISSUES).toBe("${{ github.event_name == 'schedule' && '--issues' || '' }}");
  });
});
