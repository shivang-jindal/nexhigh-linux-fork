# Changelog

## [Unreleased]

### Added

- **Professional Student and Teacher editions.** A single edition policy
  (`app/js/edition-policy.js`) is enforced at the real entry points, not just
  the UI: `NX.open`, `nxsh` command dispatch, the Host Bridge API and command
  handlers, and operating-mode switching. Classroom editions refuse curated-out
  apps, security-tool commands, the host bridge and mode escalation with a
  plain-language reason.
- **Classroom Connection** (`app/js/apps/classroom-app.js`): student
  class-code/school join panel, a "what is restricted and why" view with access
  requests, and bounded teacher access codes; teacher roster (local classroom
  server or labelled cache only), lesson launcher, assignment notes saved to
  the VFS, and policy controls that mint time-limited grants.
- Bounded access codes (`NXG1.<payload>.<checksum>`): namespaced items
  (`app:`, `cmd:`, `bridge:`, `mode:`), automatic expiry (5 min–8 h), revoke,
  and an honest note that the checksum is integrity, not a secret signature.
- Focused classroom docks and desktops; `classroom` command; Classroom
  Connection opens without a Google account in classroom editions.
- Edition lock for baked classroom ISOs: `?edition=developer` cannot lift the
  policy of a Student/Teacher image.
- `browser-check.js --edition student|teacher|developer` edition smoke checks
  (headless Chrome) and edition-policy tests in `tests/app-editions.test.js`.
- VM / headless boot: the kernel command line now carries
  `console=tty0 console=ttyS0,115200`, a guarded serial console
  (`/sbin/nexhigh-serial`) runs the NexHigh text shell on ttyS0 when a UART
  exists, and the boot menu (isolinux + grub) has a **recovery shell** entry
  (`single`).
- New live helpers: `hwreport` (hardware capability report at boot →
  `/var/log/nexhigh-hwreport.txt`), `recover` (recovery menu: status, fsck,
  logs, persistence, shell), `persist` (LUKS-encrypted persistence for Alpine
  `lbu`), a first-run welcome, and a timestamped `/var/log/nexhigh-boot.log`.
- `docs/VM-GUIDE.md` (build + QEMU/VirtualBox/Hyper-V) and `docs/VM-GUIDE.md` (the exact QEMU commands to reproduce the boot).

### Fixed

- Live boot with the apkovl overlay skipped Alpine's default boot services
  because the overlay lacked `/etc/.default_boot_services`: the modloop was
  never mounted, `/lib/modules` did not exist, no NIC driver loaded and the
  network never came up in a VM. The overlay now ships the marker; observed in a QEMU boot during the build session (reproduce with docs/VM-GUIDE.md).

### Changed

- `build/bootable/` sources (overlay-src, build-overlay.js, README-BOOT.md)
  are tracked in git now; only ISOs, apkovl archives and the staged ISO tree
  stay ignored.
- `scripts/release.js` metadata names the real source repository instead of
  claiming "no git repo".

### Added

- Shell accessibility: the start menu and desktop icons are real buttons with ARIA state, the start
  menu supports Arrow/Home/End navigation and Escape returns focus to the launcher, context menus
  are `role=menu` with roving focus, the dock is a labelled navigation landmark, windows are
  labelled dialogs with focus moved in on open and handed back on close/minimize, quick settings
  and the consent/UAC dialogs are keyboard-operable dialogs with focus traps, and Settings is a
  proper tab list (including the extension panes). See `docs/NAVIGATION.md`.
- Settings → **AI & Ollama** pane using the same verified local Ollama API as Live Assistant
  (connect, refresh models, explicit pull, disconnect, clear chat memory; no request until a
  button is pressed).
- `tests/` node:test suites (29 assertions): shell crypto/encoders, Debian writer tar/ar/gzip,
  app registry and the four-edition matrix. `node scripts/nxh-cli.js check` runs them.
- `scripts/browser-check.js` headless shell + accessibility smoke check (skips honestly when no
  browser is installed).
- `scripts/release-manifest.js`: deterministic unsigned `manifest.json` + `SHA256SUMS` for built
  artifacts; npm scripts `deb`, `manifest` and `test`.
- `docs/BOOT-PERFORMANCE.md` with the recorded before/after timings.

### Changed

- Boot: 95 app modules now load through `js/arsenal-loader.js` with ordered, parallel downloads
  instead of 95 parser-blocking script tags. Login waits for `NX.arsenalReady`, so app
  registration is unchanged. Measured: blocking scripts 160 → 66, `boot.js` ~260 ms earlier,
  login screen ~340 ms earlier.

### Fixed

- `nxh-cli audit` reported 0 duplicate app registrations because its 600-character match window
  swallowed neighbouring entries; it now scans line by line and reports the real duplicates
  (`files`, `settings`, `settings2`).
- The context menu appended a second element with `id="ctxMenu"` (duplicate id, broken lookups);
  it now reuses the markup container.
- Keyboard window controls in the shell: `Alt+W` closes, `Alt+M` minimizes and `Alt+Enter` maximizes/restores the focused window (`WM.focused()` picks the focused or topmost visible window; closing one hands focus to the next). Documented in `docs/DESKS.md` and `docs/README.md`.
- The local static servers (`node scripts/nxh-cli.js serve` and `scripts/dev-server.js`) allowed path traversal: a request like `/../package.json` (or its `%2e%2e` form) escaped `app/` and served arbitrary files. Requests are now resolved and confined to the served root with a proper separator/case-aware check, malformed percent-encoding returns 400 instead of crashing the handler.
- Minimizing a window and restoring it within the 150 ms animation left it hidden: the delayed "hide" now checks the window is still minimized.

## [1.3.0] - Real Nexus inside NexHigh

### Cross-platform packages + explicit app downloads (incremental)

- Pure-Node reproducible **Debian + Ubuntu `.deb`** writer `scripts/make-deb.js`; `nexhigh-fork_1.3.0_amd64.deb`, `NexHigh Fork-1.3.0-linux-amd64.deb`, package `nexhigh-fork`, **x86-64 `amd64`**, root-owned `chrome-sandbox` `4755`, `postinst`, launcher, icon, desktop `desktopName`, runtime `Depends`, `ar` + `control.tar.gz` + `data.tar.gz` verification. No FPM.
- **Windows x64 portable `.exe`** shared by AMD + Intel/non-AMD; separate **`ia32` 32-bit** output; **no ARM**; portable not NSIS `.exe`, no `.msi`, no Windows app inside Alpine. 
- Safe matching **Windows `.exe` + `.msi`** app download + launch on Windows Host Bridge `/apps/download-install`; explicit permission + trusted source + verified SHA256 + safe name + `x64`/`ia32` + `sourceTrusted` + `confirm` + matching runtime + permissions + disk + network + license + version + source; `.exe`, `.msi` `msiexec`, no arbitrary shell/args, no auto-install, no blanket app format, no paywall/CORS/DRM/auth bypass, no Roblox invented package. 
- Docs `docs/DEBIAN.md`, `docs/UBUNTU.md`, `docs/LINUX-PACKAGES.md`, `docs/WINDOWS-PACKAGES.md`, `docs/CROSS-PLATFORM.md`, `docs/APP-DOWNLOADS.md`; packaging scripts use pure-Node `.deb`, only portable Windows `.exe`; matching other apps/games aren't promised. 
- `Nexus Console` full renderer screencast + keyboard/mouse + tabs + addons + AI + VPN + workspaces + tools.
- `nx-nexus-embed` local CDP screenshot/input server + navigation + status.
- `START-HERE` Nexus Embedded launcher.
- Nexus source `NEXUS_EMBED` patched remote-debugging switch.
- Honest patched + signed Nexus + OS policy requirements.

## [1.2.0] - Real Proton VPN + Ollama + Firebase + Drive Sync + Shutdown + Media + Packages

- Real Proton VPN CLI + Proton OpenVPN/WireGuard routes.
- Real local Ollama chat, pull, model refresh, retrieval.
- Firebase Google + Email + create account + reset + live diagnostics.
- User-chosen Drive Sync + backups + restore + auto + shutdown sync.
- Safe shutdown + approved poweroff.
- Media Center + MP4 + downloads + codec honesty.
- Package format guide + `.deb` route + Roblox reality.

## [1.1.0] — Local AI + Local Workspaces + Connectivity + Browser hardening

- Real inbuilt local models.
- Persistent local workspaces.
- User-approved connectivity.
- Embedded Browser reliability.

All notable changes to the NexHigh Linux Fork.

## [1.0.0] — Phase 1–5 complete

### Added
- **Phase 1 Distribution Audit:** `scripts/phase1-audit.js`, `docs/PHASE1-FUNCTIONALITY-MATRIX.md`; classification REAL / LIMITED / SIMULATED / UNAVAILABLE (no fabricated native capability).
- **Phase 2 Edition Consolidation:** three maintainable editions **Student**, **Developer**, **Education**; shared core `app/`; separate `app/js/edition-configs.js` + `build/recipes/*.json`; duplicate alias apps removed; `NX.modes.forceSet`; `docs/PHASE2-EDITIONS.md`.
- **Phase 3 Educational Lab:** `app/js/apps/learninglab.js`, `docs/EDUCATIONAL-LAB.md`; guided computing lessons; defensive-security concepts; clearly-labelled synthetic investigation datasets; offline graded exercises; result explanations; local progress tracking; teacher-controlled lesson configs. Offline + isolated + no offensive tooling + no covert monitoring.
- **Phase 4 System Reliability:** `scripts/phase4-reliability.js` (32/32 verifiable subset); `docs/PHASE4-RELIABILITY.md`, `docs/HARDWARE-COMPATIBILITY.md`, `docs/HARDWARE-TEST-MATRIX.md`, `docs/KNOWN-ISSUES.md`.
- **Phase 5 Release Engineering:** `scripts/release.js`, `scripts/verify-release.js`; Ed25519-signed `manifest.json`; `SHA256SUMS`; versioned `metadata.json`; reproducible build verified; `release/CHANGELOG.md`; `docs/RELEASE-ENGINEERING.md`, `docs/RELEASE-VERIFICATION.md`.

### Notes
- Original NexHigh project untouched; separate fork; no git repo; nothing committed/pushed.
- Honest limits preserved; no unverified security claims; physical boot/USB/hardware + real `apk` not verified in authoring environment.

