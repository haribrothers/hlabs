# Progress

Tick a story when its acceptance criteria pass and its tests are green. Claude Code updates this file at the end of each story.

## Phase 0 · Foundations

- [x] Phase 0 deliverables (see 10-phases)


## Phase 1 · Core, first run and sign in

- [x] US-ONB-01 · Open onboarding automatically on first run
- [x] US-ONB-02 · See the welcome screen and start setup
- [x] US-ONB-03 · Resume onboarding where I left off, and only until it's done
- [x] US-ONB-04 · Run the system check
- [x] US-ONB-05 · Install Colima automatically when no engine is found (macOS)
- [x] US-ONB-06 · Recover from a failed system check
- [x] US-ONB-07 · Get Docker Engine instructions on Linux, and choose start at login
- [x] US-ONB-08 · Create the admin account
- [x] US-ONB-09 · See what to fix when the account details are invalid
- [x] US-ONB-10 · Only allow one admin to be created through onboarding
- [x] US-ONB-11 · Turn on two-factor login
- [x] US-ONB-12 · Save recovery codes
- [x] US-ONB-13 · Skip two-factor for now
- [x] US-ONB-14 · Keep data on this computer
- [x] US-ONB-15 · Use an external drive
- [x] US-ONB-16 · Use network storage (NAS)
- [x] US-ONB-21 · See a summary when setup is done
- [x] US-ONB-22 · Finish onboarding and open the dashboard
- [x] US-AUTH-01 · Pick my account from the user list
- [x] US-AUTH-02 · Log in as another user or with the list hidden
- [x] US-AUTH-03 · Log in with username and password
- [x] US-AUTH-04 · See a clear error when login fails
- [x] US-AUTH-05 · Open the right login screen
- [x] US-AUTH-06 · Log back in as the remembered user
- [x] US-AUTH-07 · Switch to another account
- [x] US-AUTH-08 · Enter my two-factor code
- [x] US-AUTH-09 · Log in with a recovery code
- [x] US-AUTH-10 · Set up two-factor when an admin requires it (phase 1 part: `mustSetupTotp`, the redirect to setup and back to `next` after it; the policy switch is phase 3, `/auth/verify` phase 2)
- [x] US-AUTH-11 · Keep two-factor codes in step with the server clock
- [x] US-AUTH-12 · Pause logins after too many attempts
- [x] US-AUTH-13 · Tell the admin about repeated failed logins
- [x] US-AUTH-14 · Stay signed in, or not
- [x] US-AUTH-15 · Get signed out when my session is revoked
- [x] US-AUTH-16 · Log out
- [x] US-AUTH-18 · Return to the app I was opening after login
- [x] US-HOME-01 · See a greeting over my wallpaper
- [x] US-HOME-02 · Glance at system widgets
- [x] US-HOME-03 · Open my apps from the grid
- [x] US-HOME-04 · Move between sections with the Dock
- [x] US-HOME-05 · See badge counts on tabs
- [x] US-ACCT-01 · Settings sections depend on role
- [x] US-ACCT-02 · Moving around Settings on desktop, phone and keyboard
- [x] US-ACCT-03 · See and edit my profile
- [x] US-ACCT-04 · See the devices I am signed in on
- [x] US-ACCT-05 · Sign out a device, or log out
- [x] US-ACCT-06 · Change my password
- [x] US-ACCT-07 · Password change errors
- [x] US-ACCT-08 · See my two-factor and recovery code status
- [x] US-ACCT-09 · View, download and print recovery codes
- [x] US-ACCT-10 · Make new recovery codes
- [x] US-ACCT-11 · Move two-factor to a new phone
- [x] US-ACCT-12 · Turn two-factor on or off
- [x] US-SYS-17 · See the container engine
- [x] US-SYS-18 · Restart the container engine
- [x] US-SYS-19 · Set resources given to apps
- [x] US-SYS-20 · Control startup behaviour
- [x] US-STATE-04 · Serve a fallback page when the daemon is down
- [x] US-STATE-05 · Explain why hlabs can't be reached
- [x] US-STATE-06 · Retry on a countdown or on demand
- [x] US-STATE-11 · Confirm an action with the shared dialog
- [x] US-STATE-12 · Show progress and errors inside the confirm dialog
- [x] US-STATE-13 · Require a password or typed name for the riskiest actions
- [x] US-STATE-14 · Show toasts by severity
- [x] US-STATE-15 · Act on a toast
- [x] US-STATE-16 · Stack toasts and keep them in sync with notifications
- [x] US-STATE-17 · Map error codes to plain copy
- [x] US-STATE-18 · Reconnect the event stream
- [x] US-STATE-19 · Show an offline banner
- [x] US-STATE-20 · Send signed-out and forbidden requests to the right place (the `/auth/verify` 403 page lands with US-AUTH-17, D-070)

## Phase 2 · Apps

- [x] US-ONB-19 · Pick starter apps
- [x] US-ONB-20 · Skip starter apps (Home's empty state after it is US-HOME-15, phase 7)
- [x] US-HOME-06 · Recognise each app's state on its tile (the "Update" badge appears with the updates list in phase 7, D-036)
- [x] US-HOME-07 · Act on an app from its menu ("Edit Home" joins the menu with edit mode in phase 7, D-036)
- [x] US-HOME-08 · Recover a stopped or broken app from its tile (the "Update" badge comes with the updates list in phase 7, D-036)
- [x] US-HOME-09 · Open search from anywhere
- [x] US-HOME-10 · Find apps, actions, files, settings and store apps in one list (the Files group joins with Files in phase 5, D-036)
- [x] US-HOME-23 · See which apps are open in the Dock
- [x] US-STORE-01 · Browse the store home
- [x] US-STORE-02 · Navigate with the categories sidebar
- [x] US-STORE-03 · Search from the store home
- [x] US-STORE-06 · See an app's details before installing
- [x] US-STORE-07 · See requirements and what an app can access
- [x] US-STORE-08 · Choose folder access in the install sheet
- [x] US-STORE-09 · Review included services, address and login
- [x] US-STORE-10 · Fill in app settings and accept risky permissions
- [x] US-STORE-11 · Run an install as a job
- [x] US-STORE-12 · Watch install progress
- [x] US-STORE-13 · Understand why an install failed
- [x] US-STORE-14 · Retry or remove a failed install
- [x] US-STORE-17 · Roll back an update that doesn't start (the banner shows on the app's details page until the Updates page in phase 7; data restore from the pre-update backup and "Restore from backup" wait for backups in phase 5)
- [x] US-APP-01 · Open an app in a window
- [x] US-APP-02 · App window controls
- [x] US-APP-03 · Opening an app that isn't running
- [x] US-APP-04 · See an app's status and start, stop or restart it
- [x] US-APP-05 · App address and tailnet address
- [x] US-APP-06 · Behaviour switches ("Include in backups" is wired to the backup plan with backups in phase 5, where it appears; "Update automatically" appears in phase 7)
- [x] US-APP-07 · Storage, resources and version ("Uninstall…" with its dialog in US-APP-11; live CPU and memory in phase 4)
- [x] US-APP-08 · Follow an app's logs live
- [x] US-APP-09 · Filter logs
- [x] US-APP-10 · Download logs
- [x] US-APP-11 · Confirm uninstall and choose what happens to data
- [x] US-APP-12 · Uninstall runs and cleans up
- [x] US-STATE-08 · Grey out Home when the engine has stopped (the host widgets other than Storage arrive with their phases)
- [x] US-STATE-09 · Start the engine from the banner
- [x] US-STATE-10 · Recover automatically when the engine comes back
- [x] US-AUTH-17 · Protect every app with forward auth
- [x] US-AUTH-19 · See a "no access" page for apps not shared with me

## Phase 3 · Remote access and family

Shipped 2 Oct 2026 (`SHIPPED_PHASE = 3`). "Done when" checked by hand on macOS with standalone Tailscale and an iPad on the tailnet: a member invited by link logs in and opens only the apps shared with them, both on the tailnet (`https://<node>.<tailnet>.ts.net`, apps on their tailnet ports, D-110) and at home (`https://<host>.local`); an app not shared with them shows the "no access" page and opens straight away once shared. Also checked live: Pi-hole v6 on a Raspberry Pi as the local DNS server, `home.arpa` names, and the dashboard and apps at the LAN address (subnet router mode). Not checked live: AdGuard Home, Linux, the App Store build of Tailscale, Headscale (R-12).

- [x] US-ONB-17 · Connect Tailscale for remote access
- [x] US-ONB-18 · Set up remote access later
- [x] US-AUTH-23 · Open an invite link
- [x] US-AUTH-24 · Create my account from an invite
- [x] US-HOME-11 · See only my shared apps on a member Home (refusing a member's `home.saveLayout` with an app they can't open is tested when `home.saveLayout` is built with Home edit, phase 7)
- [x] US-HOME-12 · See my files and shared-apps summary ("Last photo backup from your phone" stays hidden until hlabs reads Immich's API; My files opens Files once it ships in phase 5)
- [x] US-ACCT-13 · See everyone who uses hlabs
- [x] US-ACCT-14 · Give a member a reset-password link (the /reset page that uses it is US-AUTH-22, phase 4; auth.resetPassword is built and tested here)
- [x] US-ACCT-15 · Change role, disable or enable someone
- [x] US-ACCT-16 · Delete someone (emptying the trash after 30 days comes with the Trash, phase 8; a kept Home folder is renamed, D-101)
- [x] US-ACCT-17 · Manage pending invites (a revoked link reads "This invite doesn't work anymore", US-AUTH-23's wording for that page, rather than "This invite is no longer valid")
- [x] US-ACCT-18 · Choose what the log-in screen shows (the "reachable over Tailscale" warning appears with network.status in US-SYS-02)
- [x] US-ACCT-19 · Require two-factor for everyone
- [x] US-ACCT-20 · Decide what members can do (the Usage tab and usage.* themselves ship in phase 4; members are refused there already)
- [x] US-ACCT-21 · Create an invite link
- [x] US-ACCT-22 · Choose the invitee's role and apps (copying the choices to the new account is tested with US-AUTH-24)
- [x] US-ACCT-23 · Preview the invite page
- [x] US-ACCT-24 · Choose which apps a member can open
- [x] US-ACCT-25 · Shared folder and live usage for a member (the switches are stored and `auth.me.canSeeUsage` follows them; Files hiding `/shared` comes with Files in phase 5, the Usage tab with phase 4)
- [x] US-ACCT-26 · Access changes apply straight away
- [x] US-ACCT-27 · Member sees a limited Settings (Appearance, Notifications and About join the sidebar in phases 7, 9 and 8; the note is above Account as the story says, not at the foot of the sidebar as drawn)
- [x] US-ACCT-28 · Member's account page (the Home folder size shows once Files ships in phase 5)
- [x] US-SYS-01 · See how hlabs is reached on the home network (Rename and Get certificate appear in phase 9; home.arpa names added, D-105)
- [x] US-SYS-02 · Connect remote access with Tailscale (checked live on macOS standalone Tailscale; the App Store variant and Linux are untested live, R-12)
- [x] US-SYS-03 · Disconnect remote access
- [x] US-SYS-04 · See each app's tailnet address (no built-in app uses HLABS_TAILNET_URL yet, so no restarts on connect or disconnect; the live check on macOS moved apps to their own tailnet ports, D-110)
- [x] US-SYS-05 · See and change web ports
- [x] US-SYS-06 · Use a local DNS server (checked live with Pi-hole v6 on a Raspberry Pi; AdGuard Home is tested against a stand-in that answers as its API does, not live yet; a changed LAN address is picked up by the 10-minute sync, a renamed server by its rename in phase 9)
- [x] US-SYS-41 · Reach hlabs through a subnet router (hlabs can't see the router, so the mode shows the addresses without a Connected status)

## Phase 4 · Menu-bar app, monitoring and updates

Shipped 3 Oct 2026 (`SHIPPED_PHASE = 4`). "Done when" checked by hand on macOS with built apps (`pnpm build:tray`): #1, the menu-bar app showed the right state through a daemon restart, an engine stop and start, and an update; #2, with the dev key (D-118) and a local server through `HLABS_UPDATE_ENDPOINT` (D-117), a signed 0.0.2 installed over 0.0.1 (the dashboard showed "Updating hlabs", reloaded and said it was up to date), a broken but signed 0.0.3 went back to 0.0.2 ("The update didn't install", `system.update_failed` in `audit_log`) and an 0.0.4 signed with another key was refused with nothing stopped; after either failure the menu went back to normal. Automated part of #1: `apps/daemon/test/phase-4-done-when-1.test.ts` drives `tray.status` through an engine stop, a daemon restart and an update. Not checked live: the headless Linux updater (phase 6 creates its layout), a signed and notarised release (phase 6). Known gap: when an update started from the dashboard can't be installed by the menu-bar app, the dashboard learns only when the job times out (10 minutes).

- [x] US-INST-01 · First launch installs the background service (the app bundle and `pnpm build:tray`, D-113; tested with a fake launchctl and login item and against the bundled daemon's /healthz; opening a built .app for real is part of the phase's manual check, since it installs the LaunchAgent and a production hlabs on the computer; the "Opening setup in your browser…" step and "Open setup" are US-INST-02; reusing kept data is the daemon's as before, and not reopening onboarding when it's complete is US-INST-02's)
- [x] US-INST-02 · First launch hands off to onboarding in the browser (the daemon now serves the dashboard's build, so the setup URL opens at http://127.0.0.1:7474 without Vite; the tray opens setup by itself once per launch whenever onboarding is incomplete, not only on a first launch, as "Open setup is shown again" needs; checked live with a built .app as part of the phase's manual check)
- [x] US-INST-05 · See status at a glance (the tray asks tray.status every 5 s while the menu is open and every 30 s while it's closed rather than listening to events; CPU and memory are read when asked until the sampler, US-USE-08, keeps them; following Reduce transparency in the tray is left with the reduceTransparency field until the tray has a solid look, which the design doesn't draw)
- [x] US-INST-06 · Open the dashboard and copy its address (the tray's Rust side opens the browser and writes the clipboard, so the window needs neither permission)
- [x] US-INST-07 · Back up now from the menu (hidden until backups ship in phase 5, D-036; the menu item was built in phase 5: "Last: 2h ago", "Backing up… 34%", "Last backup failed" with the red dot, the Backups page with no destination, "Busy, try later")
- [x] US-INST-08 · Pause and resume all apps (pause_all and resume_all jobs; settings.paused is written before stopping, so an install that finishes meanwhile is stopped and resumed with the others; waiting for a running backup comes with backups, phase 5)
- [x] US-INST-09 · Start at login (the tray reads the saved choice from tray.status, asked every 30 s while the menu is closed, rather than listening for startup.changeRequested, so a change in Settings reaches the OS within 30 s or when the tray next starts; in development the login item is pretended)
- [x] US-SYS-42 · See why hlabs can't serve its address (added 3 Oct 2026 after Tailscale Serve held 443 on Hari's Mac, D-122; `pnpm dev` no longer touches the real Tailscale, D-121)
- Developer docs (D-123, 3 Oct 2026): the site gains a Developers section beside Help (`apps/site/src/content/docs/developers`: overview, getting started, menu-bar app, building, updates and signing, troubleshooting) and a root `README.md`. Testing and How we work pages to come.
- [x] US-INST-10 · Quit hlabs (changed 3 Oct 2026 at Hari's request, D-120: quitting stops hlabs and every app after a warning, like OrbStack; the next start resumes them)
- [x] US-INST-11 · Starting state (the count follows tray.status, asked every 5 s while the menu is open, rather than app.stateChanged; "starting" means a reconcile is running or an app that should run is starting or restarting; the needs-attention dot on the icon is US-INST-14)
- [x] US-INST-12 · Container engine stopped (Start engine runs the dashboard's engine_start job, audited with via: tray; the menu moves on when tray.status says the engine runs; Troubleshoot… opens the dashboard's Home, where the engine-stopped banner and checklist are, US-STATE-08)
- [x] US-INST-13 · Can't reach hlabs (the red dot on the icon is US-INST-14; with a reason, Open Dashboard opens the last address hlabs gave, where Caddy shows the "Can't reach hlabs" page; the Linux restart and journal are for the Linux tray, phase 6)
- [x] US-INST-14 · Menu-bar icon reflects state (a dot can't be part of a macOS template image, so dotted icons are drawn in the menu bar's text colour with the dot cut out of the glyph; the dot colours are the danger-fill and accent-strong tokens; the accent dot for an update arrives with US-INST-19; VoiceOver reads the icon's tooltip)
- [x] US-INST-15 · Tray authenticates to the daemon with a local token (where the token lives per platform and how the daemon picks up a new one: D-112; the `audit_log` rows with `via: "tray"` are written and tested by each tray action as it's built: pause/resume US-INST-08, start engine US-INST-12, reset password US-INST-18, backup in phase 5, uninstall in phase 6)
- [x] US-INST-16 · Recover from a missing or mismatched tray token (the daemon also reads a regenerated token by itself within 5 s, D-112, so the restart is belt and braces; in development there is no LaunchAgent to restart. The tray's own diagnostics redact Bearer values: the tray client never prints its token and the daemon's log redacts `Authorization`; "Copy diagnostics" itself is US-INST-12)
- [x] US-INST-17 · Choose an account and a new password (its own window from the menu; the account picker is a native select, as in Settings; the primary button is white as the design system says, not violet as drawn)
- [x] US-INST-18 · Confirm with the OS and apply the reset (the macOS prompt itself can't run in automated tests; it's part of the phase's manual check; the Linux polkit prompt comes with the Linux tray, phase 6)
- [x] US-INST-19 · Check for hlabs updates (tauri-plugin-updater with the D-118 key; "Restart to update" does its work in US-INST-20)
- [x] US-INST-20 · Restart to update (the tray polls tray.status.updateRequested, D-119; the bundle replacement itself is checked by hand with the built .app, the signed test update, at phase end; the dashboard's updating screen is US-STATE-01)
- [x] US-AUTH-20 · Understand how to reset a forgotten password (the desktop option names the menu item as it reads, "Reset a password…", rather than the story's "Reset password…"; `hlabs reset-password` itself is the CLI's, phase 6)
- [x] US-AUTH-21 · Recovery codes never reset a password (tests: ForgotPassword has no recovery-code option, auth.resetPassword refuses anything but a live admin link and changes nothing, recovery codes still replace only the two-factor step)
- [x] US-AUTH-22 · Set a new password from an admin's reset link (with two-factor on they log in instead of being signed in, D-114; the design's "For @username" line isn't shown, since the story doesn't ask for a lookup of the link)
- [x] US-USE-01 · See host CPU, memory, storage and network at a glance (usage.overview gives the tiles' context under the same access as usage.*, since members may see host tiles but not storage.summary; memory reads in 1024-based GB like macOS and the menu bar, so a 16 GB Mac says 16 GB)
- [x] US-USE-02 · Tiles update live and respect who may see them (each usage.sample goes to admins whole and to each allowed member with only their apps; the Home Live usage widget, US-HOME-02's phase 4 part, uses the same live data)
- [x] US-USE-03 · Change the time range (the main chart shows CPU here; choosing another metric and the peak caption are US-USE-04)
- [x] US-USE-04 · Read a metric's history and its peak (memory by app is `usage.memoryByApp`; storage by use comes from `usage.overview.storage`, which members may see, rather than the admin-only `storage.summary`, split the same way; apps are counted (D-116), files from phase 5)
- [x] US-USE-05 · Use the charts with a keyboard and screen reader
- [x] US-USE-06 · Sort the per-app table (from `usage.current` and `apps.list`; `usage.topApps` stays unused and `pending`)
- [x] US-USE-07 · See stopped and failing apps in the table (every app not running sorts below the running ones, not only stopped ones; "Browse the App Store" shows to people who may install apps)
- [x] US-USE-08 · Sample host and app usage every 5 seconds (host CPU and memory from systeminformation; network from real interfaces only; an app's CPU is its share of the whole host; the CPU budget is checked against the fake engine, so it measures the sampler, not Docker)
- [x] US-USE-09 · Keep usage history at the right resolution (network and disk are stored as average bytes/s; the 1h point is written within a minute after its hour ends)
- [x] US-SYS-23 · Update hlabs (the daemon side and Settings card; the tray applying it is US-INST-19/20, the full-screen updating state and reload US-STATE-01/02, which the 'switches to SysUpdating' criterion is tested with; headless Linux is tested against a temp folder until install.sh creates /opt/hlabs in phase 6, D-118, R-13)
- [x] US-SYS-24 · Check for updates now (the manifest is the Tauri updater's `latest.json` on GitHub Releases, D-117; "syncs all enabled store sources" refreshes the built-in store until sources ship in phase 7)
- [x] US-SYS-25 · Update apps from Settings (store.listUpdates; "Update all" hidden until phase 7 with the updateAll flag; "Rolled back" links to the app's page, where US-STORE-17's banner is; the row buttons are secondary, one white primary per view)
- [x] US-SYS-26 · Choose automatic updates ("Back up app data before updating" stays hidden until backups ship in phase 5, and its snapshot with it)
- [x] US-STATE-01 · Show a full-screen updating state (the event reaches signed-in pages through SessionWatch's stream; signed-out ones see it from /healthz; 'Go to Home' is a link-style button, as the screen shows it)
- [x] US-STATE-02 · Reconnect automatically when the update finishes (the version the page loaded with comes from /healthz's 200 body)
- [x] US-STATE-03 · Handle a failed or stuck update (the danger toast is the admins' critical notification, so members never get it; a failing migration notes it in the update marker and the next start reports it)
- [x] US-STATE-07 · Show the daemon-down state in the tray (built with US-INST-13: one health watch in the tray's Rust side, /healthz every 5 s)

## Phase 4 follow-ups (before phase 5)

Added 15 Nov 2026 from Hari's feedback (D-124, D-125, D-126, D-127).

- [x] US-APP-08 · Back from Logs never loops with App settings (D-124; the history state `fromSettings` marks Logs opened from that app's settings, whose Back steps back; from anywhere else Back replaces Logs with the settings)
- [x] US-APP-26 · Know when an app stops working (every 10 s rather than Docker's event stream, D-127; the crash notification is read once the app runs again or is uninstalled; the logs card's title and reason say what happened, its Reinstall… comes with US-APP-24; checked for real with a stopped container in e2e)
- [x] US-APP-24 · Offer to reinstall a broken app (`apps.get.reinstall.blocked` also says `paused`, the only way the dashboard learns of a pause; the progress shows a percentage, not bytes; checked for real in e2e: a crash-demo app's containers and image removed by hand, noticed as broken and reinstalled from its Logs)
- [x] US-APP-25 · Reinstall runs and keeps the data (the compose file is written again from the store's entry of the installed version, else the project's own stays; images another app names are kept; the notices go to all admins; while paused it's refused; checked against the fake engine, the real-Docker check is with US-APP-24's e2e)
- [x] US-INST-28 · Install hlabs as an app on my computer (vite-plugin-pwa 2.0; the worker precaches only the shell; icons rendered from the app icon and committed; `account.get.tailnetUrl` for the tailnet row; installability, the manifest and the worker checked against a production build in the e2e `pwa` project; installing for real in Chrome and Safari is part of the follow-ups' manual check)
- [x] US-INST-29 · Use hlabs in its own window (offline, the saved shell shows AppOffline: a /healthz with no answer at all at start, while an error page from Caddy stays US-STATE-04; anything that answers loads the page; pages come from the network, so an update shows at once without the worker reloading; checked offline for real in the e2e `pwa` project)

## Phase 5 · Backups and Files

In builds since 0.7.0-beta.1 (`SHIPPED_PHASE = 7`, D-191), before "Done when" is checked by hand. Automated, 20 Nov 2026: #1 `apps/web/e2e/us-bkp-20.spec.ts` (real engine and restic: Vaultwarden and Paperless-ngx backed up to the pretend NAS, their data wiped, restored, both running again); #2 `apps/web/e2e/us-file-09.spec.ts` (an upload resumes after the connection drops). #3 (D-135) `apps/web/e2e/us-file-22.spec.ts` (renamed with F2, moved to another folder and back with Undo, moved to Trash and back with Undo, and restored from the Trash page, on the real daemon and disk), 20 Nov 2026. Still to check by hand: a real NAS and a cloud bucket as destinations, a restore after a real sleep/wake catch-up, the tray's "Back up now" (US-INST-07) with `pnpm dev:tray`.

- [x] US-FILE-01 · See my places in the sidebar
- [x] US-FILE-02 · Browse a folder in grid view
- [x] US-FILE-03 · Create a folder
- [x] US-FILE-04 · Search files
- [x] US-FILE-05 · Download files
- [x] US-FILE-06 · Preview a file
- [x] US-FILE-07 · Open a file with an app
- [x] US-FILE-08 · Upload files with progress
- [x] US-FILE-09 · Pause, resume and cancel uploads
- [x] US-FILE-10 · Handle name conflicts when uploading
- [x] US-FILE-11 · Connect an SMB or NFS drive
- [x] US-FILE-12 · Disconnect or recover a network drive
- [x] US-FILE-25 · Choose a folder for an app
- [x] US-FILE-24 · See skeletons while a folder loads (moved to phase 5, D-135; while loading, the breadcrumb is named from listings already fetched and the toolbar guesses read-only places by path)
- [x] US-FILE-19 · Switch to list view and sort (moved to phase 5, D-135)
- [x] US-FILE-20 · Select several items (moved to phase 5, D-135; the bar sits under the toolbar and a phone's Select mode, D-136; Move to… and Move to Trash join with US-FILE-22 and US-FILE-16)
- [x] US-FILE-23 · Rename a file or folder (moved to phase 5, D-135; F2 and FilePreview's "•••"; the right-click menu and the phone's "•••" come with US-FILE-21)
- [x] US-FILE-22 · Move items to another folder (moved to phase 5, D-135; from the selection bar, the preview's •••, and by dragging onto folders and sidebar places; the right-click menu's Move to… comes with US-FILE-21)
- [x] US-FILE-16 · Move items to Trash with undo (moved to phase 5, D-135; files.delete for network drives; the right-click menu's Move to Trash comes with US-FILE-21)
- [x] US-FILE-17 · Restore items from Trash (moved to phase 5, D-135)
- [x] US-FILE-18 · Empty Trash manually and automatically (moved to phase 5, D-135; everyone's Trash, `allUsers`, stays with US-SYS-14)
- [x] US-FILE-21 · Use the right-click menu (moved to phase 5, D-135; with the phone's "•••" sheet from US-PHONE-18; "Share…" on a folder waits for network shares, phase 8)
- [x] US-BKP-01 · See the last backup's status
- [x] US-BKP-02 · See destinations and the schedule summary
- [x] US-BKP-03 · Review recent runs and run history
- [x] US-BKP-04 · Back up now
- [x] US-BKP-05 · Run a backup
- [x] US-BKP-06 · Apply retention after each run
- [x] US-BKP-07 · Handle failed runs
- [x] US-BKP-08 · Choose a destination type and fill in its details
- [x] US-BKP-09 · Test the connection and add the destination
- [x] US-BKP-10 · See the encryption password once
- [x] US-BKP-11 · Edit or remove a destination
- [x] US-BKP-17 · Start a restore and pick a restore point
- [x] US-BKP-18 · Choose apps or folders and how to restore
- [x] US-BKP-19 · Confirm a restore with my password
- [x] US-BKP-20 · Watch a restore in progress
- [x] US-BKP-21 · Roll back automatically if a restore fails
- [x] US-BKP-22 · Cancel a restore only before swap-in
- [x] US-BKP-23 · Choose what's included in backups

## Phase 6 · Distribution

- [ ] US-INST-03 · Install hlabs from the disk image (built; waits for signing and notarizing by Apple, D-139; signed without an account until then, D-195)
- [x] US-INST-04 · Launching from outside Applications
- [x] US-INST-21 · Choose what to keep when uninstalling
- [x] US-INST-22 · Uninstall removes hlabs cleanly
- [x] US-INST-23 · Install hlabs on a Linux server with one command
- [x] US-INST-24 · Finish setup in the browser after the Linux install
- [x] US-INST-25 · Manage a headless install from the command line
- [x] US-INST-26 · Native tray menu on Linux desktops
- [x] US-INST-27 · First run on a Linux desktop
- [x] US-SITE-01 · Understand hlabs from the home page
- [ ] US-SITE-02 · Download the right build for my computer (built and tested; "shows it within 15 minutes" is checked once Cloudflare is set up and a release is published)
- [x] US-SITE-03 · Browse the app catalogue
- [x] US-SITE-04 · Read an app's page
- [ ] US-SITE-05 · Install on Linux with the command from the site (built and tested; checked on hlabs.h4loom.com once Cloudflare is set up)
- [x] US-SITE-06 · Follow a step-by-step install guide
- [x] US-SITE-07 · Find help for every part of hlabs
- [x] US-SITE-08 · Search the help
- [x] US-SITE-09 · Fix a problem from an error message
- [x] US-SITE-10 · Open the right help page from the dashboard
- [x] US-SITE-12 · Visit a private, accessible site
- [x] US-SITE-13 · Read release notes

## Phase 7 · v1.0 completeness

In builds since 0.7.0-beta.1 (`SHIPPED_PHASE = 7`, D-191); not done until the checks below are. "Done when", 26 Nov 2026:
- #1 Every story's tests pass: unit and integration (3,135), e2e (522; axe in 78 specs, glass and solid). Four e2e specs failed once in the full local run and passed alone (US-AUTH-02, US-AUTH-03, US-SYS-41, US-STATE-14). On PR #10 (27 Nov) every check passes on CI, including e2e on Linux in every project, after fixing tests that only failed there (US-SYS-28, US-ACCT-02, US-PHONE-03, US-PHONE-11, US-APP-24). Still to check by hand: the phone layouts on Android Chrome; iOS Safari's last fixes (the bottom band, switches, the tile menu, the tab bar with the keyboard).
- #2 The 100 approved apps are in `store/`. The first full matrix on `phase-7` (GitHub run 45868074399, Ubuntu 26.04, 26 Nov) installed 88 of 100: the waves had been checked on macOS, where Docker Desktop hides file ownership. Fixed by D-188 (who writes an app's data on Linux), D-189 (restart is stop, then up), wg-easy on nftables and port 53 for Pi-hole's runner; checked in an Ubuntu 26.04 VM and on macOS. The full matrix then installed **100 of 100** (run 45878192345, 27 Nov).
- #3 D-171 has the prototype's findings. Through the real Cloudflare on `h4sandbox.online`: the named tunnel, a public app's record, hlabs's login in front and HTTPS on every leg (Q-24). Still to check by hand: making an app private deletes its record with the sign-in credential, and a phone app behind the login.
- #4 Checked by hand on `h4sandbox.online`, 26 Nov 2026 (Q-25): Cloudflare's sign-in in front (with the Access token, D-187), live updates through the tunnel, and an upload over 100 MB. Still to note from outside the home network: two-factor sign-in, a home-only change refused, the app tiles, and turning it off.
- #5 The 1.0 release: not yet.

- [x] US-HOME-13 · Open the notifications panel (the bell shows the count as the story asks, not the dot drawn; checked at desktop and phone width)
- [x] US-HOME-14 · Act on and clear notifications (D-155; "Review" opens `/store/updates`, which arrives with US-STORE-15 in group 4)
- [x] US-HOME-15 · See a friendly empty Home (members allowed to install apps get the admin version)
- [x] US-HOME-16 · Enter and leave edit mode ("Wallpaper" shows once Appearance is built, group 8)
- [x] US-HOME-17 · Rearrange apps and widgets (dnd-kit; the pick-up announcement is followed at once by "<App>, position 1 of N")
- [x] US-HOME-18 · Remove an app or widget from Home
- [x] US-HOME-19 · Add a widget from the picker (with Remote access and Backups widgets, which were missing)
- [x] US-HOME-22 · Pin my favourite apps to the Dock
- [x] US-HOME-20 · Show app widgets with live data (D-157: fields and admins' API keys; widgets for Immich, Jellyfin and Paperless-ngx, not checked against live apps yet)
- [x] US-STORE-04 · Browse a category (Popular, New, A–Z remembered per browser; pages of 50; feature `storeBrowse`)
- [x] US-STORE-05 · Search results with filters (the daemon filters and counts; "Can't find an app?" shows with app sources, group 5)
- [x] US-STORE-15 · See and apply available updates (`apps.updateAll`; the Dock badge; Update all in Settings › Updates too)
- [x] US-STORE-16 · Check for updates and auto-update in the background (D-158: release dates, new access, the backup first, `app.updatesAvailable`)
- [x] US-STORE-18 · See and manage app sources (D-160: git sources over HTTPS raw files, folders under the storage root; feature `storeSources`)
- [x] US-STORE-19 · Add a source with a pinned signing key (minisign-format ed25519; "Trust this source?" shows the fingerprint)
- [x] US-STORE-23 · Find the apps people run on a home server (D-161, `store/APPS.md`; all four waves in: 23 media and book apps, 23 file and productivity apps, 21 AI, developer, finance, security and other apps, 19 home, network and monitoring apps (D-163 devices and capabilities); three screenshots each, except Plex and Tautulli (need a plex.tv account), Tailscale (sign-in only) and Ollama (no page), and one for DDNS Updater; "x86 only", the porting credit and the overlap note)
- [x] US-STORE-24 · Keep the built-in apps up to date (D-154; `pnpm store:updates` checked against the real registries for all 14 apps, `--pr` against a throwaway clone with a stand-in `gh`; store-updates.yml first runs once it's on `main`; its checks need the `STORE_UPDATES_TOKEN` secret)
- [x] US-STORE-25 · Port an app with the porting helper (D-153; checked for real: Vaultwarden drafted from Runtipi, its four TODOs resolved, then store:lint and store:matrix passed; Jellyfin drafted from CasaOS)
- [x] US-STORE-26 · Test only the apps a change touches (D-152; checked locally and by a run of store.yml on the phase-7 branch with Uptime Kuma; the nightly schedule runs from `main`, so shards of five and issues are first seen after the phase is merged)
- [x] US-STORE-27 · Start my own app library (`hlabs library init/add/check/index`; Mac admins and the CLI: Q-22)
- [x] US-STORE-28 · Sign my library (`hlabs library keygen/sign`, the key in hlabs's keychain)
- [x] US-STORE-29 · Copy a built-in app into my library (a git library's copy downloads as a zip)
- [x] US-APP-13 · Edit environment variables
- [x] US-APP-14 · Secrets are hidden and can be revealed by an admin
- [x] US-APP-15 · Change web address and port
- [x] US-APP-16 · Save configuration and restart
- [x] US-APP-17 · Folder access
- [x] US-APP-18 · Network access
- [x] US-APP-19 · Require hlabs login in front of an app
- [x] US-APP-20 · Resource use tiles and 24-hour chart
- [x] US-APP-21 · Per-container usage
- [x] US-APP-27 · Make an app public (D-179, D-180; the real tunnel and a name in a real zone are Q-24's hand checks)
- [x] US-APP-28 · Choose who gets into a public app (sign-in on the public address, D-178; e2e stands in for Caddy's public listener, its routing is the daemon's tests)
- [x] US-APP-29 · See who visits a public app (Visits in App settings, `?view=visits`, D-180)
- [x] US-ACCT-32 · Choose a wallpaper
- [x] US-ACCT-33 · Choose an accent colour
- [x] US-ACCT-34 · Home screen options
- [x] US-ACCT-35 · Reduce transparency and motion
- [x] US-SYS-11 · See what is using storage
- [x] US-SYS-12 · Manage data location and drives
- [x] US-SYS-13 · Free space from unused app images (D-168)
- [x] US-SYS-14 · Empty everyone's trash
- [x] US-SYS-27 · View hlabs logs (new lines every 2 s while open rather than on the event stream, D-169)
- [x] US-SYS-28 · Download a diagnostics bundle
- [x] US-SYS-29 · See what hlabs connects to (Cloudflare joins it with US-SYS-43, D-171)
- [x] US-SYS-30 · Opt in to beta updates
- [x] US-SYS-31 · Restart hlabs (exit 75 for launchd/systemd, D-169; under `pnpm dev` hlabsd isn't started again; the real LaunchAgent and unit are checked by hand at phase end)
- [x] US-SYS-37 · Confirm a factory reset (the story's hostname and password, not the screen's "Type RESET"; "stale session" read as D-170)
- [x] US-SYS-38 · Reset hlabs (the database is deleted at the next start, D-170; MCP tokens join with phase 8)
- [x] US-SYS-43 · Set up a way to make apps public (the pretend Cloudflare in e2e; Sign in to Cloudflare with a real domain is Q-24)
- [x] US-SYS-44 · See and stop everything that's public (the menu-bar app's "Turn off public access" after Touch ID or the password, as US-INST-18)
- [x] US-SYS-45 · Make the dashboard public (the menu-bar card reads "Public: the dashboard and 2 apps"; through Hari's domain by hand is Q-25)
- [x] US-SYS-46 · Sign in to the public dashboard (e2e through a stand-in for Caddy's public listener; through Cloudflare by hand is Q-25)
- [x] US-SYS-47 · Some changes only work at home (every home-only procedure refused with HOME_ONLY in e2e too; D-184, D-185)
- [x] US-SYS-48 · Add Cloudflare's sign-in in front of the dashboard (the pretend Cloudflare's Access apps; a real one by hand is Q-25)
- [x] US-PHONE-01 · Switch to the phone layout with a bottom tab bar (tab bar docked to the bottom with the soft highlight, "App Store" tab, D-172, D-173)
- [x] US-PHONE-02 · Touch targets, safe areas and phone-friendly inputs (44px hit areas, safe areas, 17px fields, keyboard hides the tab bar)
- [x] US-PHONE-03 · Bottom sheets with soft spring and drag to dismiss (BottomSheet in packages/ui; ModalDialog becomes one on phones)
- [x] US-PHONE-04 · Back navigation and resuming after the phone sleeps (back buttons named after the parent; resume refetch and reconnect)
- [x] US-PHONE-05 · Log in on a phone (PhoneLogin: the list with the password under it, "Remember this phone", "via Tailscale")
- [x] US-PHONE-06 · Two-factor, lockout and forgot password on phone (Login2FA, LoginLocked and ForgotPassword full screen)
- [x] US-PHONE-07 · Phone Home header and widgets (large title, greeting, widgets as a swipeable row with page dots)
- [x] US-PHONE-08 · App grid and opening apps on phone (60px tiles, long-press tile menu, App settings as a full-height sheet (D-166))
- [x] US-PHONE-09 · Search from Home on phone (full-screen Search with Cancel and inset grouped results)
- [x] US-PHONE-10 · Browse the App Store on phone (PhoneStore: Updates row, chips, Featured cards, rows with one pill; StoreCategory page)
- [x] US-PHONE-11 · App details on phone (PhoneAppDetails)
- [x] US-PHONE-12 · Install an app from the phone (InstallSheet as a sheet that changed input keeps; failures come back as a sheet)
- [x] US-PHONE-23 · Add hlabs to the home screen (apple-touch-icon, Apple meta tags, the one-time iOS hint)
- [x] US-PHONE-24 · Run as a standalone web app (standalone detection, "Remember this phone" on, offline shell, one reload onto a new version)
- [x] US-PHONE-25 · Files on the phone in the new design (D-174: the folder as an inset list with •••, the actions sheet, Select with its bar in the tab bar's place, Move to, Rename, Trash and the folder picker as sheets)
- [x] US-PHONE-26 · Backups on the phone in the new design (D-174: the last-backup card with run bars, inset rows, the empty state, Add destination and a running restore as sheets)
- [x] US-PHONE-27 · Live usage, notifications and updates on the phone in the new design (D-174: the range as a segmented control and tiles two to a row, Notifications as a sheet, the App Store's and Settings' Updates)
- [x] US-PHONE-28 · Settings pages on the phone in the new design (D-174: Account with Edit in the bar, Appearance, Users with a ••• sheet and Invite as a sheet, Network, Storage, Engine's state card, Advanced)
- [x] US-TAB-01 · Touch-sized controls on a tablet (D-175)
- [x] US-TAB-02 · Long-press for every right-click menu (D-175)
- [x] US-TAB-03 · Drag by touch (D-175)
- [x] US-TAB-04 · The Dock on a touch screen (D-175)
- [x] US-TAB-05 · iPad in portrait (D-175)
- [x] US-TAB-06 · The on-screen keyboard and the Home Screen app on a tablet (D-175)
- [x] US-SITE-11 · Keep screenshots in the docs current

## Phase 8 · Power features (P3)

- [ ] US-ONB-23 · Find a backup to restore from
- [ ] US-ONB-24 · Open the backup and continue to restore
- [ ] US-STORE-20 · Deploy a custom app from a compose file
- [ ] US-STORE-21 · Edit and redeploy a custom app
- [ ] US-APP-22 · Choose where to move an app's data
- [ ] US-APP-23 · Move job
- [ ] US-FILE-13 · Share a folder on the local network
- [ ] US-FILE-14 · Detect and browse an external drive
- [ ] US-FILE-15 · Eject an external drive
- [ ] US-BKP-15 · Understand why a backup failed
- [ ] US-BKP-16 · Download the log or try again
- [ ] US-SYS-32 · Turn on AI access
- [ ] US-SYS-33 · Choose what assistants may do
- [ ] US-SYS-34 · Create and revoke tokens
- [ ] US-SYS-35 · Assistants can't install or update apps
- [ ] US-SYS-36 · See recent assistant activity
- [ ] US-SYS-39 · See version and system information
- [ ] US-SYS-40 · See the project and licences
- [ ] US-STATE-21 · Show a page-not-found screen
- [ ] US-STATE-22 · Show not-found for unknown app addresses

## Phase 9 · Nice to have and polish

- [ ] US-HOME-21 · Use Home with Reduce transparency on
- [ ] US-STORE-22 · Show skeletons while the store loads
- [ ] US-BKP-12 · Choose how often backups run
- [ ] US-BKP-13 · Set how many restore points to keep
- [ ] US-BKP-14 · Pause apps briefly for a consistent copy
- [ ] US-USE-10 · Show a loading state before usage arrives
- [ ] US-USE-11 · Handle usage that can't be loaded
- [ ] US-ACCT-29 · Choose where notifications go
- [ ] US-ACCT-30 · Choose what to be told about
- [ ] US-ACCT-31 · Quiet hours
- [ ] US-SYS-07 · Pick a new server name
- [ ] US-SYS-08 · Apply a rename everywhere
- [ ] US-SYS-09 · Follow install steps for my device
- [ ] US-SYS-10 · Download the certificate on a computer or phone
- [ ] US-SYS-15 · Choose where to move all data
- [ ] US-SYS-16 · Move all data as a safe job
- [ ] US-SYS-21 · Review an engine switch
- [ ] US-SYS-22 · Switch engine with automatic fallback
- [ ] US-PHONE-13 · Open the app settings sheet
- [ ] US-PHONE-14 · Toggle app options in the sheet
- [ ] US-PHONE-15 · Share, configure and uninstall from the sheet
- [ ] US-PHONE-16 · Browse files on phone
- [ ] US-PHONE-17 · Upload from the phone
- [ ] US-PHONE-18 · Search and file actions on phone
- [ ] US-PHONE-19 · Settings list on phone
- [ ] US-PHONE-20 · Settings pages on phone
- [ ] US-PHONE-21 · Backup status and back up now on phone
- [ ] US-PHONE-22 · Schedule, restore and recent runs on phone
- [ ] US-SITE-14 · Suggest a change to the docs
