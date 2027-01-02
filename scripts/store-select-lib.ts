// Which built-in apps the store matrix installs (US-STORE-26, D-148), and what it reports, without the network:
// a pull request installs the apps it changes plus the smoke set; a change to the install path adds a sample of
// 10 apps that changes every day; the nightly run installs every app, a few to each runner.

/** Installed on every pull request the matrix runs for (D-071). */
export const SMOKE_SET = ['uptime-kuma', 'vaultwarden'] as const;

/** How many apps a pull request that changes the install path adds to the smoke set. */
export const DAILY_SAMPLE = 10;

/** Files whose change can break installing any app: the matrix then runs the smoke set and the daily sample. */
const INSTALL_PATH = [
  /^packages\/app-manifest\//,
  /^apps\/daemon\/src\/(apps|caddy|engine)\//,
  /^scripts\/store-(matrix|select|report)/,
  /^\.github\/workflows\/store\.yml$/,
];

/** The app ids a change touches: `store/apps/<id>/…`, for apps that still exist. */
export function appsTouched(changed: string[], all: string[]): string[] {
  const ids = new Set<string>();
  for (const file of changed) {
    const m = /^store\/apps\/([^/]+)\//.exec(file);
    if (m && all.includes(m[1]!)) ids.add(m[1]!);
  }
  return [...ids].sort();
}

export function touchesInstallPath(changed: string[]): boolean {
  return changed.some((file) => INSTALL_PATH.some((re) => re.test(file)));
}

/** FNV-1a: a small, stable hash, so the sample is the same all day on every runner. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/** `n` apps that change daily: the same for every run on one UTC day, never one of `except`. */
export function dailySample(all: string[], day: string, n = DAILY_SAMPLE, except: readonly string[] = []): string[] {
  return all
    .filter((id) => !except.includes(id))
    .map((id) => ({ id, key: hash(`${day}/${id}`) }))
    .sort((a, b) => a.key - b.key || a.id.localeCompare(b.id))
    .slice(0, n)
    .map((x) => x.id)
    .sort();
}

/** The apps a pull request installs. */
export function forPullRequest(changed: string[], all: string[], day: string): string[] {
  const smoke = SMOKE_SET.filter((id) => all.includes(id));
  const ids = new Set<string>([...smoke, ...appsTouched(changed, all)]);
  if (touchesInstallPath(changed)) for (const id of dailySample(all, day, DAILY_SAMPLE, [...ids])) ids.add(id);
  return [...ids].sort();
}

/** Splits apps across runners, `perRunner` to each, keeping the store's order. */
export function shards(ids: string[], perRunner: number): string[][] {
  const out: string[][] = [];
  for (let i = 0; i < ids.length; i += perRunner) out.push(ids.slice(i, i + perRunner));
  return out;
}

/** Added to a raw port below 1024 in the matrix's own copy of the store: DNS's 53 becomes 20053. */
export const LOW_PORT_OFFSET = 20_000;

/**
 * A manifest whose `ports` below 1024 are published on a high port instead. The matrix installs, opens, restarts and
 * uninstalls an app and never speaks its raw protocol, and what holds port 53 differs from one runner to the next
 * (Ubuntu's resolver, GitHub's own "dns-resolver"), so AdGuard Home and Pi-hole failed for reasons that weren't theirs.
 */
export function moveLowPorts(manifest: string): string {
  return manifest.replace(/^ports:.*\n(?:(?:[ \t#-].*)?\n)*/m, (block) =>
    block.replace(/\bhost: (\d+)/g, (line, port: string) =>
      Number(port) < 1024 ? `host: ${Number(port) + LOW_PORT_OFFSET}` : line,
    ),
  );
}

/** The waits before each new try after a pull fails: 15 minutes in all, as a registry's limits are per minute. */
export const PULL_WAITS_MS = [1, 2, 4, 8].map((minutes) => minutes * 60_000);

/**
 * Whether `docker pull` failed because the registry was busy or out of reach (worth another try, and not the app's
 * fault), rather than because the image isn't there or isn't public.
 */
export function isRegistryTrouble(message: string): boolean {
  return /too ?many ?requests|rate.?limit|retry-after|timed? ?-?out|deadline exceeded|connection (?:reset|refused)|no such host|failure in name resolution|\bEOF\b|service unavailable|bad gateway|internal server error|\bstatus\b.*\b(?:429|5\d\d)\b/i.test(
    message,
  );
}

/** One app's run, as `store-matrix.ts --results` writes it. */
export interface MatrixResult {
  id: string;
  /** What went wrong, or null when it installed, opened, restarted and uninstalled. */
  problem: string | null;
  /** `registry`: its images couldn't be downloaded, which says nothing about the app. */
  cause?: 'registry';
  seconds: number;
}

/** Whose fault a failure is: the app's, a registry's, or the runner's (it stopped before reporting). */
export type FailureCause = 'app' | 'registry' | 'runner';

export interface MatrixFailure {
  id: string;
  problem: string;
  cause: FailureCause;
}

export interface MatrixReport {
  planned: number;
  passed: string[];
  failed: MatrixFailure[];
  /** Passed ÷ planned, 0–1; the store's target is 0.98 (00 · Success metrics). */
  rate: number;
  markdown: string;
}

export const TARGET_RATE = 0.98;

/** Every planned app's result; one with no result (its runner failed before writing it) counts as failed. */
export function report(planned: string[], results: MatrixResult[]): MatrixReport {
  const byId = new Map(results.map((r) => [r.id, r]));
  const passed: string[] = [];
  const failed: MatrixFailure[] = [];
  for (const id of planned) {
    const r = byId.get(id);
    if (!r) failed.push({ id, problem: 'no result: its runner stopped before reporting', cause: 'runner' });
    else if (r.problem) failed.push({ id, problem: r.problem, cause: r.cause ?? 'app' });
    else passed.push(id);
  }
  const rate = planned.length ? passed.length / planned.length : 1;
  const pct = (rate * 100).toFixed(1);
  const lines = [
    '## Store matrix',
    '',
    `**Install rate: ${passed.length} of ${planned.length} apps (${pct} %)**, target ≥ ${TARGET_RATE * 100} %${rate >= TARGET_RATE ? ' ✓' : ' ✗'}`,
    '',
  ];
  if (failed.length) {
    lines.push('| App | What went wrong |', '| --- | --- |');
    for (const f of failed)
      lines.push(`| ${f.id} | ${f.problem.replace(/\|/g, '\\|').replace(/\n/g, ' ').slice(0, 300)} |`);
    lines.push('');
  }
  return { planned: planned.length, passed, failed, rate, markdown: lines.join('\n') };
}

export const ISSUE_LABEL = 'store-matrix';

export function issueTitle(id: string): string {
  return `Store matrix: ${id} doesn't install`;
}

export function issueBody(id: string, problem: string, day: string, runUrl: string): string {
  return [
    `The nightly store matrix couldn't install, open, restart or uninstall **${id}** on ${day}.`,
    '',
    '```',
    problem.slice(0, 2000),
    '```',
    '',
    `Run: ${runUrl}`,
    '',
    `Check it locally with \`node scripts/store-matrix.ts ${id}\`. If it can't be fixed soon, hold it in \`store/curation.yml\` (US-STORE-23). This issue closes by itself when a nightly run passes the app.`,
  ].join('\n');
}

/** Failures that aren't an app's fault get one issue between them, whichever apps they hit. */
export const SHARED_ISSUES: Record<Exclude<FailureCause, 'app'>, { title: string; what: string }> = {
  registry: {
    title: "Store matrix: a registry didn't serve some images",
    what: "couldn't download the images of these apps, after trying for about 15 minutes. That says nothing about the apps themselves",
  },
  runner: {
    title: 'Store matrix: a runner stopped before reporting',
    what: 'has no result for these apps, because their runner stopped first. That says nothing about the apps themselves',
  },
};

export function sharedIssueBody(
  cause: Exclude<FailureCause, 'app'>,
  failed: MatrixFailure[],
  day: string,
  runUrl: string,
): string {
  return [
    `The nightly store matrix on ${day} ${SHARED_ISSUES[cause].what}.`,
    '',
    ...failed.map((f) => `- **${f.id}**: ${f.problem.replace(/\s+/g, ' ').slice(0, 300)}`),
    '',
    `Run: ${runUrl}`,
    '',
    'This issue closes by itself after a nightly run without this problem.',
  ].join('\n');
}

/** What the report does to GitHub issues, through the `gh` CLI. */
export interface IssueApi {
  /** Open issues with the label: number and title. */
  listOpen(label: string): Array<{ number: number; title: string }>;
  create(title: string, body: string, label: string): void;
  comment(number: number, body: string): void;
  close(number: number, comment: string): void;
}

/**
 * After a nightly run: an issue for each app that failed, and one for each problem that isn't an app's, or a comment on
 * the one already open. Then closes the issues of the apps that passed, and of the problems that didn't come back.
 */
export function fileIssues(
  { passed, failed }: Pick<MatrixReport, 'passed' | 'failed'>,
  api: IssueApi,
  day: string,
  runUrl: string,
): string[] {
  const open = api.listOpen(ISSUE_LABEL);
  const done: string[] = [];
  const file = (title: string, body: string, name: string) => {
    const existing = open.find((i) => i.title === title);
    if (existing) {
      api.comment(existing.number, body);
      done.push(`#${existing.number} ${name} (updated)`);
    } else {
      api.create(title, body, ISSUE_LABEL);
      done.push(`${name} (opened)`);
    }
  };
  const close = (title: string, comment: string, name: string) => {
    for (const { number } of open.filter((i) => i.title === title)) {
      api.close(number, `${comment}\n\nRun: ${runUrl}`);
      done.push(`#${number} ${name} (closed)`);
    }
  };

  for (const f of failed) if (f.cause === 'app') file(issueTitle(f.id), issueBody(f.id, f.problem, day, runUrl), f.id);
  for (const id of passed) close(issueTitle(id), `The nightly store matrix passed **${id}** on ${day}.`, id);
  for (const cause of ['registry', 'runner'] as const) {
    const hit = failed.filter((f) => f.cause === cause);
    const { title } = SHARED_ISSUES[cause];
    if (hit.length) file(title, sharedIssueBody(cause, hit, day, runUrl), cause);
    else close(title, `It didn't happen in the nightly store matrix on ${day}.`, cause);
  }
  return done;
}
