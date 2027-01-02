// `pnpm build:tray`: hlabs.app with hlabsd inside (D-113), signed with the Apple certificate or, without one, with a
// signature that needs no account (D-195). For the signed test update (phase 4, Done when #2) it can also build a
// version as an update, the way a release will be served (D-117, D-118):
//
//   pnpm build:tray --version 0.0.1                          the version to install and run
//   pnpm build:tray --version 0.0.2 --update                 a signed update: dist/updates/latest.json + its archive
//   pnpm build:tray --version 0.0.3 --update --broken        signed, but the archive won't install (it rolls back)
//   pnpm build:tray --version 0.0.4 --update --bad-signature signed with another key (it's refused)
//
//   pnpm build:tray --dmg                                    also the disk image: dist/hlabs-<v>-mac-<arch>.dmg (D-142)
//   pnpm build:tray (on Linux)                               dist/hlabs-<v>-linux-<arch>.{deb,rpm,AppImage} (D-145)
//   pnpm build:tray --release                                a release build (release.yml, D-146): https updates only;
//                                                            with TAURI_SIGNING_PRIVATE_KEY also the update archives,
//                                                            dist/hlabs-<v>-mac-<arch>.app.tar.gz on a Mac
//
// Updates are signed with the development key (~/.tauri/hlabs-dev.key, or TAURI_SIGNING_PRIVATE_KEY); the app only
// installs them with that key's public half in place of the release key (developers/updates-and-signing). Serve
// dist/updates (e.g. `python3 -m http.server 8090 -d dist/updates`) and start the app with
// HLABS_UPDATE_ENDPOINT=http://127.0.0.1:8090/latest.json; HLABS_UPDATE_BASE changes the archive's address. Builds
// from here may check over plain http (the Tauri updater refuses it otherwise in a release build).
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { macSigningIdentity } from './release-lib.ts';

const root = resolve(import.meta.dirname, '..');
const tray = join(root, 'apps/tray');
const say = (line: string) => void process.stdout.write(`${line}\n`);
const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const option = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

const version =
  option('--version') ??
  (JSON.parse(readFileSync(join(root, 'apps/daemon/package.json'), 'utf8')) as { version: string }).version;
const update = flag('--update');
/** A release (D-146): never plain-http updates; update archives when the release key is there. */
const release = flag('--release');
/** On Linux: the .deb, .rpm and AppImage (D-145) instead of hlabs.app. */
const linux = process.platform === 'linux';
const devKey = join(homedir(), '.tauri', 'hlabs-dev.key');
const env: NodeJS.ProcessEnv = {
  ...process.env,
  HLABS_BUILD_VERSION: version,
  // The AppImage tools are AppImages themselves; this runs them where FUSE isn't (containers, CI).
  ...(process.platform === 'linux' ? { APPIMAGE_EXTRACT_AND_RUN: '1' } : {}),
};
// An empty secret in CI is no key.
if (!env.TAURI_SIGNING_PRIVATE_KEY) delete env.TAURI_SIGNING_PRIVATE_KEY;
const identity = process.platform === 'darwin' ? macSigningIdentity(env) : undefined;
if (identity) env.APPLE_SIGNING_IDENTITY = identity;
const updaterArtifacts = update || (release && Boolean(env.TAURI_SIGNING_PRIVATE_KEY));
if (release) env.TAURI_SIGNING_PRIVATE_KEY_PASSWORD ??= '';
if (update) {
  env.TAURI_SIGNING_PRIVATE_KEY ??= existsSync(devKey) ? readFileSync(devKey, 'utf8') : undefined;
  env.TAURI_SIGNING_PRIVATE_KEY_PASSWORD ??= '';
  if (!env.TAURI_SIGNING_PRIVATE_KEY)
    throw new Error(`No signing key: create ${devKey} or set TAURI_SIGNING_PRIVATE_KEY`);
}
const run = (cmd: string, argv: string[], cwd = root) => execFileSync(cmd, argv, { cwd, stdio: 'inherit', env });

say(`Building hlabs ${version}${update ? ' as an update' : ''}…`);
run('node', [join(root, 'scripts/bundle-app.ts')]);
// Tauri copies resources next to the binary and into its bundle folders but never removes what has gone since, so a
// file dropped from the daemon bundle would ship anyway: start from clean ones.
for (const stale of ['target/release/daemon', 'target/release/bundle']) {
  rmSync(join(tray, 'src-tauri', stale), { recursive: true, force: true });
}
run(
  'pnpm',
  [
    'exec',
    'tauri',
    'build',
    '--config',
    'src-tauri/tauri.bundle.json',
    '--config',
    // Builds from here may check a local server over http; a release (D-146) never does. What either downloads must
    // be signed with the hlabs key.
    JSON.stringify({
      version,
      bundle: {
        createUpdaterArtifacts: updaterArtifacts,
        // The hardened runtime is for Apple's check; without an account it would only restrict the app.
        ...(identity === '-' ? { macOS: { hardenedRuntime: false } } : {}),
      },
      ...(release ? {} : { plugins: { updater: { dangerousInsecureTransportProtocol: true } } }),
    }),
    '--bundles',
    linux ? 'deb,rpm,appimage' : flag('--dmg') ? 'app,dmg' : 'app',
  ],
  tray,
);
if (linux) {
  // Tauri names them hlabs_<v>_amd64.deb, hlabs-<v>-1.x86_64.rpm, hlabs_<v>_amd64.AppImage; releases use
  // hlabs-<v>-linux-<arch>.<ext> (D-145).
  const arch = process.arch === 'arm64' ? 'aarch64' : 'x86_64';
  const bundles = join(tray, 'src-tauri/target/release/bundle');
  mkdirSync(join(root, 'dist'), { recursive: true });
  for (const [dir, ext] of [
    ['deb', 'deb'],
    ['rpm', 'rpm'],
    ['appimage', 'AppImage'],
  ] as const) {
    const built = readdirSync(join(bundles, dir)).find((f) => f.endsWith(`.${ext}`));
    if (!built) throw new Error(`No .${ext} in ${join(bundles, dir)}`);
    const dest = join(root, 'dist', `hlabs-${version}-linux-${arch}.${ext}`);
    copyFileSync(join(bundles, dir, built), dest);
    say(`${ext}: ${dest}`);
  }
  process.exit(0);
}
const bundleDir = join(tray, 'src-tauri/target/release/bundle/macos');
/** macOS calls a download "damaged", with no Open Anyway, unless the whole app is validly signed (D-195). */
const checkSignature = (app: string) => run('codesign', ['--verify', '--deep', '--strict', '--verbose=1', app]);
checkSignature(join(bundleDir, 'hlabs.app'));
say(`hlabs.app: ${join(bundleDir, 'hlabs.app')}`);
if (flag('--dmg')) {
  // Tauri names it hlabs_<v>_aarch64.dmg; releases use hlabs-<v>-mac-arm64.dmg (US-INST-03).
  const dmgDir = join(tray, 'src-tauri/target/release/bundle/dmg');
  const built = readdirSync(dmgDir).find((f) => f.endsWith('.dmg'));
  if (!built) throw new Error(`No disk image in ${dmgDir}`);
  const dmg = join(root, 'dist', `hlabs-${version}-mac-${process.arch === 'arm64' ? 'arm64' : 'x64'}.dmg`);
  mkdirSync(join(root, 'dist'), { recursive: true });
  copyFileSync(join(dmgDir, built), dmg);
  const volume = mkdtempSync(join(tmpdir(), 'hlabs-dmg-'));
  run('hdiutil', ['attach', dmg, '-readonly', '-nobrowse', '-noautoopen', '-quiet', '-mountpoint', volume]);
  try {
    checkSignature(join(volume, 'hlabs.app'));
  } finally {
    run('hdiutil', ['detach', volume, '-force', '-quiet']);
  }
  rmdirSync(volume);
  say(`Disk image: ${dmg}`);
}
if (release && updaterArtifacts) {
  // The update the Tauri updater downloads (release.yml signs it again with the others).
  const archive = join(root, 'dist', `hlabs-${version}-mac-${process.arch === 'arm64' ? 'arm64' : 'x64'}.app.tar.gz`);
  copyFileSync(join(bundleDir, 'hlabs.app.tar.gz'), archive);
  const unpacked = mkdtempSync(join(tmpdir(), 'hlabs-archive-'));
  run('tar', ['-xzf', archive, '-C', unpacked]);
  checkSignature(join(unpacked, 'hlabs.app'));
  rmSync(unpacked, { recursive: true, force: true });
  say(`Update archive: ${archive}`);
}
if (!update) process.exit(0);

// The update: its archive and signature, and the manifest that names them.
const served = join(root, 'dist/updates');
const dir = join(served, version);
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
const archive = join(dir, 'hlabs.app.tar.gz');
copyFileSync(join(bundleDir, 'hlabs.app.tar.gz'), archive);
let signature = readFileSync(join(bundleDir, 'hlabs.app.tar.gz.sig'), 'utf8');
const sign = (key: string) => {
  run('pnpm', ['exec', 'tauri', 'signer', 'sign', '-k', key, '-p', '', archive], tray);
  return readFileSync(`${archive}.sig`, 'utf8');
};
if (flag('--broken')) {
  // Properly signed, but not an app: the tray's install fails after the daemon stopped, so it goes back.
  writeFileSync(archive, 'this is not an hlabs bundle');
  signature = sign(env.TAURI_SIGNING_PRIVATE_KEY!);
  say('The archive is broken on purpose (signed with the hlabs key).');
}
if (flag('--bad-signature')) {
  const keyDir = mkdtempSync(join(tmpdir(), 'hlabs-other-key-'));
  run('pnpm', ['exec', 'tauri', 'signer', 'generate', '--ci', '-p', '', '-w', join(keyDir, 'other.key')], tray);
  signature = sign(readFileSync(join(keyDir, 'other.key'), 'utf8'));
  rmSync(keyDir, { recursive: true, force: true });
  say('Signed with another key on purpose: it must be refused.');
}
const base = (process.env.HLABS_UPDATE_BASE ?? 'http://127.0.0.1:8090').replace(/\/+$/, '');
const platform = `darwin-${process.arch === 'arm64' ? 'aarch64' : 'x86_64'}`;
writeFileSync(
  join(served, 'latest.json'),
  `${JSON.stringify(
    {
      version,
      notes: `- Test update ${version}`,
      pub_date: new Date().toISOString(),
      platforms: { [platform]: { signature, url: `${base}/${version}/hlabs.app.tar.gz` } },
    },
    null,
    2,
  )}\n`,
);
say(`Update manifest: ${join(served, 'latest.json')} (serve ${served} on ${base})`);
