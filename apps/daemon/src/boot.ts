// The daemon boot sequence (docs/prd/02-architecture.md §2.3). The HTTP server is already listening,
// so /healthz reports each step and, if the database can't be opened, why.
import { NotificationService } from './notifications/service';
import { noEngineControl, nodeEngineControl, type EngineControl } from './engine/control';
import { KeepAwake, processSleepBlocker, type SleepBlocker } from './platform/keep-awake';
import { eq } from 'drizzle-orm';
import { registerEngineRestart } from './engine/restart-job';
import { registerEngineStart } from './engine/start-job';
import { registerPause, resumeAfterQuit } from './apps/pause';
import { finishFactoryReset, RESET_INCOMPLETE_KIND, takeFactoryResetMarker } from './system/factory-reset';
import { requestRestart } from './system/lifecycle';
import { SystemService } from './system/service';
import { UninstallService } from './uninstall/service';
import { registerHomeFolderTrash } from './users/home-trash-job';
import { watchEngine } from './engine/watch';
import {
  apps,
  MigrationFailedError,
  openDb,
  SchemaTooNewError,
  getSetting,
  setSetting,
  storageLocations,
  users,
} from '@hlabs/db';
import { hlabsError } from '@hlabs/api';
import { nextOrigins } from '@hlabs/shared';
import { existsSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NoopProxyManager, type ProxyManager } from './caddy/index';
import { CaddyProxy } from './caddy/proxy';
import { notifyPortProblem, returnToPorts, tailscaleServeHolds } from './network/port-problem';
import { NetworkService, type PortProblem } from './network/service';
import type { DaemonConfig } from './config';
import type { InstallerHost } from './engine/colima-installer';
import { removeColimaInstall } from './engine/colima-installer';
import { engineDir, registerEngineInstall } from './engine/install-job';
import { nodeInstallerHost } from './engine/installer-host';
import { defaultCandidates, EngineService, type EngineServiceDeps } from './engine/service';
import { EventBus } from './events/bus';
import { CatalogService } from './store/catalog';
import { StoreService, type StoreHost } from './store/service';
import { InstallService } from './apps/install';
import { AppService } from './apps/service';
import { CliComposeRunner, type ComposeRunner } from './apps/compose';
import type { HealthProbes } from './apps/health';
import { JobRunner } from './jobs/runner';
import type { Logger } from './logger';
import { NoopMdnsPublisher, type MdnsPublisher } from './mdns/index';
import { ChildRegistry } from './platform/children';
import { createMdnsPublisher, lanAddress, lanAddresses } from './mdns/publisher';
import { DNS_RETRY_MS, DnsService } from './network/dns';
import { RemoteService } from './network/remote';
import { FakeTailscale } from './tailscale/fake';
import { CloudflareApi } from './cloudflare/api';
import { CloudflaredConnector } from './cloudflare/connector';
import { FakeCloudflare } from './cloudflare/fake';
import type { CloudflareClient, TunnelConnector } from './cloudflare/types';
import { PublicService } from './public/service';
import { CONTACT, recordContact } from './system/connections';
import { LocalApiTailscale } from './tailscale/localapi';
import type { TailscaleClient } from './tailscale/types';
import { AppDiskUsage } from './apps/disk';
import { HlabsUpdates } from './updates/service';
import { takeSwitchedBack, type HeadlessHost } from './updates/headless';
import { nodeHeadlessHost } from './updates/headless-host';
import { AUTO_UPDATED_KIND, AutoUpdates } from './updates/auto';
import { StoreUpdateWatch } from './store/update-watch';
import { SourcesService } from './store/sources';
import { rootLocation } from './apps/folders';
import { installedManifests, pendingUpdate } from './store/updates-list';
import {
  confirmHeadlessSwitch,
  registerSystemUpdate,
  reportFailedUpdate,
  startSystemUpdate,
  settleSystemUpdate,
  type SystemUpdateDeps,
} from './updates/install';
import { UPDATE_PUBLIC_KEY } from './updates/key';
import { clearUpdateMarker, markUpdateFailed, readUpdateMarker } from './updates/marker';
import { HttpUpdateSource, type UpdateSource } from './updates/source';
import { AppLogs } from './apps/logs';
import { UpdateService } from './apps/update';
import { SessionService } from './auth/sessions';
import { TotpService } from './auth/totp';
import { LoginService } from './auth/login';
import { OnboardingService } from './onboarding/service';
import { NodeDriveProbe, type DriveProbe } from './platform/drives';
import { LinuxNetworkMounter, MacNetworkMounter, type NetworkMounter } from './platform/network-mount';
import { FilesJanitor } from './files/janitor';
import { FakeNas } from './platform/fake-nas';
import { LinuxDiscovery, MacDiscovery, type NetworkDiscovery } from './platform/network-discovery';
import { Destinations } from './backups/destinations';
import { hostCaFile, ResticCli, type Restic } from './backups/restic';
import { HELPER_IMAGE } from './engine/helper-image';
import { BackupService } from './backups/runner';
import { PENDING_DB, RestoreService } from './backups/restore';
import { PlanSizes } from './backups/plan';
import { NetworkDrives } from './storage/drives';
import { ImagePruner } from './storage/images';
import { StorageSizes } from './storage/sizes';
import { FilesService } from './files/service';
import { Trash } from './files/trash';
import { FileMover } from './files/move';
import { FilesTrash } from './files/trash-actions';
import { Uploads } from './files/uploads';
import { NetworkStorage } from './storage/network';
import { SystemHostStats, type HostStats } from './platform/host-stats';
import { UsageHistory } from './usage/history';
import { UsageSampler } from './usage/sampler';
import { AppWatch } from './apps/app-watch';
import { ReinstallService } from './apps/reinstall';
import { AppConfigService } from './apps/config';
import { NodeSystemProbe, type SystemProbe } from './platform/system';
import { createSecretStore, type SecretStore } from './platform/secrets';
import { AppWidgets } from './home/app-widgets';
import { demoBootDeps } from './demo/fakes';
import type { Readiness } from './readiness';
import type { ServiceHolder, Services } from './services';

declare const __HLABS_BUNDLE__: boolean | undefined;

/** In the bundle, migrations are copied next to hlabsd.mjs; from source, @hlabs/db finds its own. */
export const bundledMigrationsDir =
  typeof __HLABS_BUNDLE__ !== 'undefined' ? fileURLToPath(new URL('./migrations', import.meta.url)) : undefined;

export interface BootDeps {
  config: DaemonConfig;
  logger: Logger;
  readiness: Readiness;
  holder: ServiceHolder;
  /** Overrides for tests (fake engine, etc.). */
  engine?: Partial<EngineServiceDeps>;
  proxy?: ProxyManager;
  mdns?: MdnsPublisher;
  /** The Tailscale on this computer (a fake in tests, and with HLABS_DEV_FAKE_TAILSCALE). */
  tailscale?: TailscaleClient;
  /** Cloudflare and the cloudflared connector (a fake in tests, and with HLABS_DEV_FAKE_CLOUDFLARE). */
  cloudflare?: CloudflareClient;
  connector?: TunnelConnector;
  secrets?: SecretStore;
  system?: SystemProbe;
  host?: HostStats;
  /** The computer's memory, for the usage samples (the docs screenshots' pretend Mac, D-177). */
  totalMemory?: () => number;
  /** Tests that drive the sampler themselves turn the 5 s timer off. */
  sampleUsage?: boolean;
  /** Tests that drive the app watch themselves turn its 10 s timer off (US-APP-26). */
  watchApps?: boolean;
  /** Where hlabs's update manifest comes from (US-SYS-24); tests pass a fake. */
  updateSource?: UpdateSource;
  /** How app sources are fetched (US-STORE-18); tests serve a library from disk. */
  sourceFetch?: (url: string, init: { signal: AbortSignal; redirect: 'follow' }) => Promise<Response>;
  /** Tests turn the 6-hour update check off. */
  checkUpdates?: boolean;
  /** Headless updates' downloads, tar and restart; tests pass a fake. */
  headlessHost?: HeadlessHost;
  /** How long the tray has to take an update over (tests make it short). */
  trayTakeoverMs?: number;
  /** How long a start after an update waits for apps (tests make it short). */
  updateHealthWaitMs?: number;
  drives?: DriveProbe;
  mounter?: NetworkMounter;
  /** Finds SMB and NFS servers (US-FILE-11). */
  discovery?: NetworkDiscovery;
  /** Starts hlabsd again: after a whole-system restore (US-BKP-18), Restart hlabs (US-SYS-31) and a factory reset
   * (US-SYS-38); tests pass a fake. */
  restartDaemon?: () => void;
  /** Run the backup schedule every minute and recover after a crash (off in most tests). */
  scheduleBackups?: boolean;
  /** restic for backups (D-133); tests pass a fake. */
  restic?: Restic;
  /** Check network drives every minute (off in most tests). */
  watchDrives?: boolean;
  /** Downloads, tar and colima for the engine install (US-ONB-05). */
  installer?: InstallerHost;
  /** Restarts the engine (US-SYS-18); tests pass a fake. */
  engineControl?: EngineControl;
  /** App stacks (compose CLI); tests pass a fake. */
  compose?: ComposeRunner;
  healthProbes?: HealthProbes;
  /** Whether a loopback port is free (app ports); tests pass a fake. */
  isPortFree?: (port: number) => Promise<boolean>;
  /** This computer, for platform checks; tests pass one. */
  storeHost?: StoreHost;
  /** Holds off sleep (US-SYS-20); tests pass a fake. */
  sleepBlocker?: SleepBlocker;
  /** The user's home (where ~/.colima lives). */
  home?: string;
  /** Where the setup URL is printed (stdout). */
  print?: (line: string) => void;
}

/** How long a start after an update waits for its apps before saying it's ready. */
export const UPDATE_HEALTH_WAIT_MS = 120_000;
const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms).unref());

export async function boot(bootDeps: BootDeps): Promise<Services | null> {
  const { config, logger, readiness, holder } = bootDeps;
  // The docs screenshots' instance (US-SITE-11, D-177): a pretend Mac, engine and apps, whatever this computer has.
  const deps: BootDeps = config.devDemo
    ? {
        ...demoBootDeps({ dataDir: config.paths.dataDir, composePrefix: config.composePrefix }),
        ...(Object.fromEntries(Object.entries(bootDeps).filter(([, v]) => v !== undefined)) as BootDeps),
      }
    : bootDeps;

  // 1. Config, database, migrations.
  readiness.step(0);
  // Starting after the tray replaced hlabs (US-STATE-01): /healthz says "updating", step 2 of 4, until ready.
  const updateMarker = readUpdateMarker(config.paths.dataDir);
  // The marker names the version being installed: this is it, or the update didn't take (US-STATE-03).
  const finishingUpdate = updateMarker !== null && updateMarker.toVersion === config.version;
  if (finishingUpdate) readiness.updating(2);
  try {
    mkdirSync(config.paths.dataDir, { recursive: true });
  } catch (err) {
    logger.fatal({ err, dataDir: config.paths.dataDir }, 'data directory is not writable');
    readiness.fail('storage_unavailable');
    return null;
  }
  // After a factory reset (US-SYS-38) the database goes before anything opens it: this start makes an empty one.
  const resetMarker = takeFactoryResetMarker(config.paths.dataDir, logger);
  // A whole-system restore left the restored database (US-BKP-18): it goes in before anything opens the old one.
  const pendingDb = join(config.paths.dataDir, PENDING_DB);
  if (existsSync(pendingDb)) {
    const current = join(config.paths.dataDir, 'hlabs.db');
    for (const suffix of ['', '-wal', '-shm']) rmSync(`${current}${suffix}.before-restore`, { force: true });
    for (const suffix of ['', '-wal', '-shm']) {
      if (existsSync(`${current}${suffix}`)) renameSync(`${current}${suffix}`, `${current}${suffix}.before-restore`);
    }
    renameSync(pendingDb, current);
    logger.info('put the restored database in place');
  }
  let db;
  try {
    db = openDb({ dataDir: config.paths.dataDir, migrationsDir: bundledMigrationsDir });
  } catch (err) {
    logger.fatal({ err }, err instanceof SchemaTooNewError ? 'database is newer than this hlabs' : 'migration failed');
    if (err instanceof MigrationFailedError || err instanceof SchemaTooNewError) readiness.fail('migration_failed');
    else readiness.fail('storage_unavailable');
    // A new version that can't start: the next start (the old one, after a rollback) reports it (US-STATE-03).
    if (updateMarker) markUpdateFailed(config.paths.dataDir, 'migration_failed');
    return null;
  }
  const bus = new EventBus();
  const jobs = new JobRunner(db, bus, logger);
  // An update that was under way finished if this is the version it was updating to (US-SYS-23).
  const settled = settleSystemUpdate(db, config.version);
  const updated = settled?.outcome === 'succeeded' ? settled.payload : null;
  if (updated) logger.info({ from: updated.fromVersion, to: updated.version }, 'hlabs updated');
  jobs.recover();
  if (config.dev || config.env === 'test') {
    jobs.register<{ steps?: number }>('noop', {
      cancellable: true,
      async run({ report, payload, signal }) {
        const steps = payload?.steps ?? 1;
        for (let i = 1; i <= steps && !signal.aborted; i++) report((i / steps) * 100);
      },
    });
  }

  // 2. Container engine (engine-stopped mode if missing; retries every 10 s).
  readiness.step(1);
  const engine = new EngineService({
    bus,
    logger,
    preferred: () => getSetting(db, 'engine').preferred,
    // Development only: behave like a Mac with no engine except hlabs's own Colima.
    ...(config.devIgnoreEngines
      ? { candidates: async () => (await defaultCandidates('auto')).filter((c) => c.managedByHlabs) }
      : {}),
    ...deps.engine,
  });
  const engineStatus = await engine.start();
  logger.info({ engine: engineStatus.state }, 'container engine checked');

  // 3. Caddy and mDNS names, from the database (D-006).
  readiness.step(2);
  const appService = new AppService({
    db,
    bus,
    logger,
    engine,
    compose:
      deps.compose ??
      new CliComposeRunner({
        binDir: config.resources.binDir,
        socketPath: () => (engine.status.state === 'running' ? engine.status.candidate.socketPath : null),
      }),
    projectsDir: join(config.paths.dataDir, 'apps'),
    projectPrefix: config.composePrefix,
    probes: deps.healthProbes,
  });
  // Caddy and the mDNS publishers a killed daemon left running go first (they'd hold port 443 and the names).
  const children = new ChildRegistry(join(config.paths.dataDir, 'run', 'children.json'));
  const reaped = children.reapStale();
  if (reaped) logger.warn({ reaped }, 'ended helper processes a previous daemon left running');
  // Remote access first: starting Caddy frees the web ports Tailscale Serve holds for hlabs (D-111).
  const fakeTailscale = !deps.tailscale && config.devFakeTailscale ? new FakeTailscale() : null;
  // "Connect" opens the pretend Tailscale's log-in page, where Approve finishes it (e2e sets its own link).
  if (fakeTailscale) fakeTailscale.authUrl = FakeTailscale.DEV_SIGN_IN_PATH;
  const tailscale = deps.tailscale ?? fakeTailscale ?? new LocalApiTailscale();
  const sessions = new SessionService(db, bus);
  const remote = new RemoteService({
    db,
    tailscale,
    sessions,
    logger,
    dashboardUpstream: config.dashboardUpstream,
    routes: () => appService.routes(),
  });
  const proxy =
    deps.proxy ??
    (config.proxy === 'caddy'
      ? new CaddyProxy({
          binary: join(config.resources.binDir, 'caddy'),
          dir: join(config.paths.dataDir, 'caddy'),
          webFallbackDir: config.resources.webFallbackDir,
          logger,
          children,
          aroundStart: (ports, start) => remote.whileReleased(ports, start),
        })
      : new NoopProxyManager());
  const mdns =
    deps.mdns ??
    (config.mdns
      ? createMdnsPublisher(logger, () => getSetting(db, 'network').ports.https, children)
      : new NoopMdnsPublisher());
  // Public apps (US-SYS-43): their listener comes from PublicService, made once notifications and sign-in exist.
  let publicApps: PublicService | null = null;
  // A port another program holds (US-SYS-42): told to admins once notifications exist (below).
  let onPortProblem: (problem: PortProblem | null) => void = () => {};
  const network = new NetworkService({
    db,
    proxy,
    mdns,
    logger,
    routes: () => appService.routes(),
    publicListener: () => publicApps?.listener() ?? null,
    dashboardUpstream: config.dashboardUpstream,
    daemon: `127.0.0.1:${config.port}`,
    heldBy: (port) => tailscaleServeHolds(port, { db, tailscale }),
    onPortProblem: (problem) => onPortProblem(problem),
  });
  // Moved off 443 because another program held it (US-SYS-42)? Back to it now if it's free.
  if (await returnToPorts({ db, portInUse: (port) => (deps.system ?? new NodeSystemProbe()).portInUse(port) })) {
    logger.info({ ports: getSetting(db, 'network').ports }, 'back on the usual web ports');
  }
  await network.sync();
  network.watch(bus);
  const secrets = deps.secrets ?? createSecretStore(config.secretStore, config.paths.dataDir);
  const dns = new DnsService({
    db,
    secrets,
    logger,
    lanAddress: () => lanAddress(),
  });
  // Apps installed or uninstalled get or lose their tailnet address (US-SYS-04) and DNS records (US-SYS-06).
  bus.on(({ event }) => {
    if (event.type !== 'app.stateChanged') return;
    void remote.reconcile();
    void dns.sync();
  });
  // At start too: a tailnet that changed while hlabs was off, or Serve entries from before D-110, are brought up to date.
  void remote.reconcile();
  // A DNS server that didn't answer, or a LAN address that changed, is caught up with regularly: the records, and
  // Caddy's certificates for the LAN address (sync applies only when something changed).
  const dnsTimer = setInterval(() => {
    void dns.sync();
    void network.sync();
  }, DNS_RETRY_MS);
  dnsTimer.unref();
  void dns.sync();

  // 4. The built-in store, then reconcile installed apps with the engine.
  readiness.step(3);
  const catalog = new CatalogService(db, config.resources.storeDir, logger, join(config.paths.dataDir, 'sources'));
  const { synced, skipped } = catalog.syncBuiltin();
  // Other app sources (US-STORE-18): read from their last copy now, synced again with the update check.
  const sources = new SourcesService({
    db,
    catalog,
    logger,
    dataDir: config.paths.dataDir,
    storageRoot: () => rootLocation(db)?.path ?? null,
    fetch: deps.sourceFetch,
  });
  logger.info({ apps: synced.length, skipped: skipped.length }, 'built-in store loaded');
  // Health waits take up to minutes, so apps come up in the background; /healthz doesn't wait for them.
  // How many reconciles are waiting or running: while any is, the tray says "Starting" (US-INST-11).
  let pendingReconciles = 1;
  const reconcileOnce = () =>
    appService
      .reconcile()
      .catch((err: unknown) => logger.error({ err }, 'reconciling apps failed'))
      .finally(() => pendingReconciles--);
  const reconciled = reconcileOnce();
  // Later reconciles (the engine came back, US-STATE-09, US-STATE-10) run one after another, after this one.
  let reconciling: Promise<void> = reconciled;
  const appsBack = () => {
    pendingReconciles++;
    return (reconciling = reconciling.then(reconcileOnce));
  };

  // After an update, apps get up to 2 minutes to come back before hlabs says it's ready (US-STATE-01, step 3).
  if (finishingUpdate) {
    readiness.updating(3);
    await Promise.race([reconciled, delay(deps.updateHealthWaitMs ?? UPDATE_HEALTH_WAIT_MS)]);
    readiness.updating(4);
  }

  // 5. Scheduler: backups, update checks, health probes, usage sampling (added by their phases).
  readiness.step(4);

  // First run: keep the setup token ready and print the setup URL (US-ONB-01, D-041).
  const probe = deps.system ?? new NodeSystemProbe();
  const host = deps.host ?? new SystemHostStats();
  const sampler = new UsageSampler({
    db,
    bus,
    engine,
    host,
    logger,
    composePrefix: config.composePrefix,
    ...(deps.totalMemory ? { totalMemory: deps.totalMemory } : {}),
  });
  registerEngineInstall({
    jobs,
    engine,
    probe,
    io: deps.installer ?? nodeInstallerHost(),
    dataDir: config.paths.dataDir,
    home: deps.home ?? homedir(),
    onDownload: () =>
      setSetting(db, 'connections', {
        ...getSetting(db, 'connections'),
        engineDownload: { lastContactAt: Date.now() },
      }),
  });
  const engineControl =
    deps.engineControl ??
    (config.devNoEngineControl
      ? noEngineControl({ onStart: () => engine.simulateStop(false) })
      : nodeEngineControl({ engineDir: engineDir(config.paths.dataDir), privHelper: config.privHelper }));
  registerEngineRestart({
    jobs,
    engine,
    db,
    control: engineControl,
    onResources: (resources) => setSetting(db, 'engine', { ...getSetting(db, 'engine'), resources }),
  });
  registerEngineStart({ jobs, engine, db, control: engineControl, appsBack });
  registerHomeFolderTrash({ jobs, db });
  registerPause({ jobs, db, apps: appService, logger });
  // Starting after "Quit hlabs" (D-120): once reconciled, the apps it stopped start again.
  void reconciled.then(() => resumeAfterQuit({ db, jobs }));
  const onboarding = new OnboardingService({
    db,
    secrets,
    dashboardUrl: config.dashboardUrl,
    jobs,
    bus,
    dataDir: config.paths.dataDir,
    engineInstallAllowed: !config.devNoEngineInstall,
    phase: config.phase,
    onCompleted: () => void network.sync(),
    onNetworkChanged: () => void network.sync(),
    systemCheck: {
      engine,
      probe,
      storageRoot: config.paths.storageRootDefault,
      headless: config.headless,
      // Caddy holds the saved web ports while it runs.
      ownPorts: () => {
        if (config.proxy !== 'caddy') return [];
        const { http, https } = getSetting(db, 'network').ports;
        return [http, https];
      },
    },
  });
  // The onboarding after a factory reset reuses the setup token the browser that asked for it was given.
  let resetLeft: { title: string; body: string } | null = null;
  if (resetMarker) await finishFactoryReset(db, secrets, resetMarker, (n) => (resetLeft = n));
  const setupUrl = await onboarding.prepareSetupToken();
  if (setupUrl) {
    logger.info({ setupUrl }, 'hlabs is not set up yet: open the setup URL to start');
    const print = deps.print ?? ((line: string) => void process.stdout.write(`${line}\n`));
    print(`\n  Set up hlabs: open ${setupUrl}\n`);
  }

  const totp = new TotpService(db, secrets);
  const notifications = new NotificationService(db, bus);
  onPortProblem = (problem) => notifyPortProblem({ db, notifications }, problem);
  if (network.portProblem()) onPortProblem(network.portProblem());
  watchEngine({
    bus,
    engine,
    notifications,
    appsBack,
    setUp: () => getSetting(db, 'onboarding').completedAt !== null,
  });
  const store = new StoreService(db, catalog, deps.storeHost, {
    engineMemoryBytes: () => (engine.status.state === 'running' ? engine.status.info.memoryBytes : null),
    appDataFreeBytes: () => probe.freeBytes(config.paths.appDataDir),
  });
  const disk = new AppDiskUsage({
    appDataDir: config.paths.appDataDir,
    engine,
    project: (appId) => appService.project(appId).name,
  });
  const installer = new InstallService({
    disk,
    db,
    bus,
    logger,
    jobs,
    catalog,
    apps: appService,
    engine,
    network,
    notifications,
    host: store.host,
    appDataDir: config.paths.appDataDir,
    appDataFreeBytes: () => probe.freeBytes(config.paths.appDataDir),
    isPortFree: deps.isPortFree,
    probes: deps.healthProbes,
    // Uninstalling a public app makes it private first (US-APP-27).
    makePrivate: (appId, by) => services.publicApps.makePrivateFor(appId, by),
  });
  installer.register();
  const updates = new UpdateService({
    db,
    logger,
    jobs,
    catalog,
    apps: appService,
    installer,
    engine,
    notifications,
    probes: deps.healthProbes,
    backups: () => services.backups,
  });
  updates.register();
  // App updates found by a store sync are announced once (US-STORE-16).
  const installedManifest = installedManifests(appService);
  const storeWatch = new StoreUpdateWatch({ db, bus, notifications, installed: installedManifest });
  const reinstalls = new ReinstallService({
    db,
    logger,
    jobs,
    catalog,
    apps: appService,
    installer,
    engine,
    network,
    notifications,
    disk,
    probes: deps.healthProbes,
  });
  reinstalls.register();
  const appConfig = new AppConfigService({
    db,
    logger,
    jobs,
    catalog,
    apps: appService,
    installer,
    engine,
    network,
    probes: deps.healthProbes,
    isPortFree: deps.isPortFree,
  });
  appConfig.register();
  const updateSource = deps.updateSource ?? new HttpUpdateSource();
  const hlabsUpdates = new HlabsUpdates({
    db,
    bus,
    logger,
    source: updateSource,
    version: config.version,
    syncStore: async () => {
      catalog.syncBuiltin();
      await sources.syncAll();
      storeWatch.afterSync();
    },
    blocker: () => jobs.blocker('system_update'),
  });
  const systemUpdate: SystemUpdateDeps = {
    db,
    bus,
    jobs,
    updates: hlabsUpdates,
    source: updateSource,
    version: config.version,
    mode: config.headless ? 'headless' : 'tray',
    headless: { root: config.installRoot, host: deps.headlessHost ?? nodeHeadlessHost(), publicKey: UPDATE_PUBLIC_KEY },
    trayTakeoverMs: deps.trayTakeoverMs,
  };
  registerSystemUpdate(systemUpdate);
  const autoUpdates = new AutoUpdates({
    db,
    bus,
    jobs,
    catalog,
    notifications,
    logger,
    hlabs: {
      available: () => hlabsUpdates.status().available?.version ?? null,
      install: () => void startSystemUpdate(systemUpdate, null),
    },
    updateApp: (appId) => updates.update({ userId: null }, appId).jobId,
    findUpdate: (appId) => {
      const app = db.select().from(apps).where(eq(apps.id, appId)).get();
      const u = app ? pendingUpdate(db, app, installedManifest) : null;
      return u ? { to: u.store.version, newAccess: u.newAccess !== null } : null;
    },
    backupsDue: (until) => services.backups.dueBefore(until),
  });
  // Network drives (US-FILE-11): the system's tools, or a pretend NAS in development (HLABS_DEV_FAKE_NAS).
  const fakeNas = config.devFakeNas ? new FakeNas(join(config.paths.dataDir, 'fake-nas')) : null;
  const mounter: NetworkMounter =
    deps.mounter ??
    fakeNas ??
    (process.platform === 'darwin'
      ? new MacNetworkMounter(config.netmountHelper)
      : new LinuxNetworkMounter(config.privHelper, join(config.paths.dataDir, 'tmp')));
  const discovery: NetworkDiscovery =
    deps.discovery ??
    fakeNas ??
    (process.platform === 'darwin' ? new MacDiscovery() : new LinuxDiscovery(join(config.paths.dataDir, 'tmp')));
  const mountsDir = join(config.paths.dataDir, 'mounts');
  const files = new FilesService({ db, appDataDir: config.paths.appDataDir });
  const trash = new Trash({ db });
  const uploads = new Uploads({ db, files, trash, freeBytes: (path) => probe.freeBytes(path) });
  const fileMover = new FileMover({ db, files, trash, jobs });
  const filesTrash = new FilesTrash({ db, files, trash, jobs });
  filesTrash.register();
  fileMover.register();
  const networkStorage = new NetworkStorage({ db, secrets, mounter, mountsDir });
  const networkDrives = new NetworkDrives({
    db,
    secrets,
    mounter,
    mountsDir,
    bus,
    logger,
    stopApp: (appId) => appService.stop(appId),
  });
  const storageSizes = new StorageSizes({
    dataDir: config.paths.dataDir,
    binDir: config.resources.binDir,
    appDataDir: config.paths.appDataDir,
    resticCacheDir: join(config.paths.dataDir, 'cache', 'restic'),
    mountsDir,
    storageRoot: () => {
      const root = db.select().from(storageLocations).where(eq(storageLocations.isRoot, true)).get();
      return root && (root.kind === 'local' || root.kind === 'external') ? root.path : null;
    },
  });
  const imagePruner = new ImagePruner({
    db,
    engine,
    jobs,
    logger,
    projectDir: (appId) => appService.project(appId).dir,
  });
  imagePruner.register();
  const drives = deps.drives ?? new NodeDriveProbe();
  // On Linux, apps keep files to themselves that hlabs's user can't read or give back their owners: restic handles an
  // app's data from a helper container there (D-190). As root, or on a Mac (Docker Desktop's sharing), it needn't.
  const uid = process.getuid?.() ?? 0;
  const restic: Restic =
    deps.restic ??
    new ResticCli(
      join(config.resources.binDir, 'restic'),
      join(config.paths.dataDir, 'cache', 'restic'),
      process.platform === 'linux' && uid !== 0
        ? { engine: () => engine.client, image: HELPER_IMAGE, uid, gid: process.getgid?.() ?? 0, caFile: hostCaFile() }
        : null,
    );
  const login = new LoginService(db, sessions, totp, bus, () =>
    nextOrigins({
      dashboardUrl: config.dashboardUrl,
      hostname: getSetting(db, 'hostname'),
      apps: db.select({ hostname: apps.hostname, port: apps.portFallback }).from(apps).all(),
      tailnet: getSetting(db, 'remote').tailnetName,
      tailnetNode: getSetting(db, 'remote').nodeName,
      tailnetDashboardPort: getSetting(db, 'remote').dashboardPort,
      lanAddresses: lanAddresses(),
      httpsPort: getSetting(db, 'network').ports.https,
    }),
  );
  const destinations = new Destinations({
    db,
    secrets,
    restic,
    network: networkStorage,
    networkDrives,
    drives,
    jobs,
    logger,
    dataDir: config.paths.dataDir,
    confirmPassword: async (userId, password, action, ip) => {
      const user = db.select().from(users).where(eq(users.id, userId)).get();
      if (!user) throw hlabsError('AUTH_REQUIRED');
      await login.confirmPassword({ user, password, action, ip });
    },
  });
  // Public apps through Cloudflare Tunnel (US-APP-27…29, US-SYS-43, 44): never the real Cloudflare in development or e2e.
  const fakeCloudflare = config.devFakeCloudflare ? new FakeCloudflare() : null;
  // "Sign in to Cloudflare" opens the pretend Cloudflare's page, where Approve finishes it (e2e sets its own link).
  if (fakeCloudflare) fakeCloudflare.signInUrl = FakeCloudflare.DEV_SIGN_IN_PATH;
  const cloudflareDir = join(config.paths.dataDir, 'cloudflare');
  const cloudflare: CloudflareClient =
    deps.cloudflare ??
    fakeCloudflare ??
    new CloudflareApi({
      binary: join(config.resources.binDir, 'cloudflared'),
      dir: cloudflareDir,
      onContact: () => recordContact(db, CONTACT.cloudflare),
    });
  const connector: TunnelConnector =
    deps.connector ??
    fakeCloudflare ??
    new CloudflaredConnector({
      binary: join(config.resources.binDir, 'cloudflared'),
      dir: cloudflareDir,
      logger,
      children,
    });
  publicApps = new PublicService({
    db,
    bus,
    jobs,
    logger,
    secrets,
    network,
    apps: appService,
    sessions,
    totp,
    cloudflare,
    connector,
    dataDir: config.paths.dataDir,
    publicPort: config.publicPort,
    confirmPassword: async (userId, password, action, ip) => {
      const user = db.select().from(users).where(eq(users.id, userId)).get();
      if (!user) throw hlabsError('AUTH_REQUIRED');
      await login.confirmPassword({ user, password, action, ip });
    },
  });
  publicApps.register();
  const services: Services = {
    appWidgets: new AppWidgets({ db, secrets }),
    config,
    logger,
    readiness,
    db,
    bus,
    jobs,
    engine,
    secrets,
    proxy,
    mdns,
    catalog,
    sources,
    store,
    installer,
    appDisk: disk,
    updates,
    reinstalls,
    appConfig,
    hlabsUpdates,
    systemUpdate,
    autoUpdates,
    logs: new AppLogs({ engine, project: (appId) => appService.project(appId).name }),
    routing: network,
    remote,
    tailscale,
    cloudflare,
    connector,
    publicApps,
    dns,
    apps: appService,
    reconciled,
    isReconciling: () => pendingReconciles > 0,
    onboarding,
    sessions,
    totp,
    login,
    notifications,
    drives,
    system: probe,
    host,
    usage: sampler,
    appWatch: new AppWatch({ db, apps: appService, engine, notifications, bus, logger }),
    usageHistory: new UsageHistory({ db, recent: () => sampler.recent(), logger }),
    keepAwake: new KeepAwake(deps.sleepBlocker ?? processSleepBlocker(), () => ({
      keepAwake: getSetting(db, 'startup').keepAwake,
      appsRunning: db.select({ id: apps.id }).from(apps).where(eq(apps.state, 'running')).all().length,
    })),
    network: networkStorage,
    discovery,
    networkDrives,
    storageSizes,
    imagePruner,
    files,
    fileMover,
    filesTrash,
    trash,
    uploads,
    filesJanitor: new FilesJanitor({ uploads, trash, logger }),
    restic,
    destinations,
    backups: new BackupService({
      db,
      bus,
      jobs,
      logger,
      notifications,
      destinations,
      restic,
      secrets,
      engine: () => engine.client,
      apps: appService,
      appDataDir: config.paths.appDataDir,
      dataDir: config.paths.dataDir,
    }),
    planSizes: new PlanSizes(),
    restores: new RestoreService({
      db,
      bus,
      jobs,
      logger,
      notifications,
      destinations,
      restic,
      secrets,
      apps: appService,
      freeBytes: (path) => probe.freeBytes(path),
      confirmPassword: async (userId, password, action, ip) => {
        const user = db.select().from(users).where(eq(users.id, userId)).get();
        if (!user) throw hlabsError('AUTH_REQUIRED');
        await login.confirmPassword({ user, password, action, ip });
      },
      appDataDir: config.paths.appDataDir,
      dataDir: config.paths.dataDir,
      // launchd and systemd start hlabsd again (D-133); the next start puts the restored database in place.
      restartDaemon: deps.restartDaemon ?? (() => process.exit(75)),
      removeAppFolder: (appId, folder) => installer.removeAppFolder(appId, folder),
    }),
    uninstall: new UninstallService({
      db,
      jobs,
      logger,
      dataDir: config.paths.dataDir,
      storageRootDefault: config.paths.storageRootDefault,
      apps: appService,
      engine: () => engine.client,
      colimaManaged: () => engine.lastCandidate?.kind === 'colima' && engine.lastCandidate.managedByHlabs,
      networkDrives,
      routing: network,
      mdns,
      proxy,
      removeColima: () =>
        removeColimaInstall({
          engineDir: engineDir(config.paths.dataDir),
          home: deps.home ?? homedir(),
          io: deps.installer ?? nodeInstallerHost(),
          appendLog: async (line) => logger.info({ line }, 'uninstall: colima'),
        }),
    }),
    // Made just below, from the services themselves.
    advanced: undefined as unknown as SystemService,
  };
  services.uninstall.register();
  services.advanced = new SystemService(services, {
    restart: deps.restartDaemon ?? requestRestart,
    // What shutdown stops on timers, so nothing brings an app back while a factory reset deletes.
    quiesce: () => {
      services.usage.stop();
      services.usageHistory.stop();
      services.appWatch.stop();
      services.filesJanitor.stop();
      services.networkDrives.stop();
      services.destinations.stop();
      services.backups.stop();
      services.hlabsUpdates.stop();
      services.autoUpdates.stop();
      services.routing.stop();
      services.login.stop();
      // Nothing public while everything is deleted: the connector stops.
      void services.publicApps.stop();
    },
  });
  services.advanced.register();
  if (resetLeft) {
    const n: { title: string; body: string } = resetLeft;
    services.notifications.create({
      userId: null,
      kind: RESET_INCOMPLETE_KIND,
      severity: 'warning',
      title: n.title,
      body: n.body,
    });
  }
  holder.set(services);
  // Keep awake follows the setting and whether any app runs.
  services.keepAwake.update();
  bus.on((entry) => {
    if (entry.event.type === 'app.stateChanged') services.keepAwake.update();
  });
  services.login.startPruning();
  // A tunnel set up before: its connector runs again, and the public listener comes back (US-SYS-43).
  void services.publicApps
    .start()
    .then(() => network.sync())
    .catch((err: unknown) => logger.error({ err }, 'public apps could not start'));

  // 6. Ready; usage sampling starts (US-USE-08).
  readiness.ready();
  if (deps.sampleUsage !== false) {
    services.usage.start();
    services.usageHistory.start();
  }
  if (deps.watchApps !== false) services.appWatch.start();
  services.filesJanitor.start();
  if (deps.watchDrives !== false) {
    services.networkDrives.start();
    services.destinations.start();
  }
  if (deps.scheduleBackups !== false) {
    services.backups.start();
    void services.restores.recover().catch((err) => logger.warn({ err }, 'restore recovery failed'));
  }
  if (deps.checkUpdates !== false) {
    try {
      storeWatch.afterSync();
    } catch (err) {
      logger.warn({ err }, 'looking for app updates failed');
    }
    services.hlabsUpdates.start();
    services.autoUpdates.start();
  }
  // An automatic hlabs update finished overnight: say so (US-SYS-26).
  if (updated && updated.userId === null) {
    services.notifications.create({
      userId: null,
      kind: AUTO_UPDATED_KIND,
      severity: 'success',
      title: `hlabs updated to ${updated.version} overnight`,
      body: `It was ${updated.fromVersion}.`,
      actions: [{ kind: 'navigate', to: '/settings/updates' }],
    });
  }
  // An update that didn't install (US-STATE-03): the marker names another version, the job didn't settle on its
  // version, or a headless switch was undone. Reported once, whichever says so.
  const switchedBack = config.headless ? takeSwitchedBack(config.installRoot) : null;
  const failure =
    updateMarker && !finishingUpdate
      ? { from: config.version, to: updateMarker.toVersion, reason: updateMarker.failedReason ?? null }
      : settled?.outcome === 'failed'
        ? { from: config.version, to: settled.payload.version, reason: null, userId: settled.payload.userId }
        : switchedBack
          ? { from: switchedBack.from, to: switchedBack.to, reason: 'not_ready' }
          : null;
  if (failure) {
    logger.warn(failure, "hlabs update didn't install");
    reportFailedUpdate(db, services.notifications, failure);
  }
  // The update is over either way: the next start is an ordinary one (US-STATE-01).
  if (updateMarker) clearUpdateMarker(config.paths.dataDir);
  // Headless: this version is ready, so its switch stays (the start check won't switch back, US-SYS-23).
  if (config.headless) {
    try {
      confirmHeadlessSwitch(config.installRoot, config.version);
    } catch (err) {
      logger.warn({ err }, "couldn't finish the switch to this version");
    }
  }
  bus.emit('system.status', { state: 'ready' });
  logger.info({ version: config.version, port: config.port }, 'hlabsd is ready');
  return services;
}

export async function shutdown(services: Services | null): Promise<void> {
  if (!services) return;
  services.engine.stop();
  services.usage.stop();
  services.usageHistory.stop();
  services.appWatch.stop();
  services.filesJanitor.stop();
  services.networkDrives.stop();
  services.destinations.stop();
  services.backups.stop();
  services.hlabsUpdates.stop();
  services.autoUpdates.stop();
  // The last finished minute is written before stopping, so a restart loses at most the minute in progress.
  try {
    services.usageHistory.flush();
  } catch {
    // Shutting down anyway.
  }
  services.routing.stop();
  services.login.stop();
  services.keepAwake.stop();
  await services.jobs.shutdown();
  await services.publicApps.stop().catch(() => {});
  await services.mdns.unpublishAll();
  await services.proxy.stop();
  services.db.$client.close();
}
