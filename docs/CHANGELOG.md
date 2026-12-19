# Changelog

## [Unreleased]

### Added

- Keyboard window controls in the shell: `Alt+W` closes, `Alt+M` minimizes and `Alt+Enter` maximizes/restores the focused window (`WM.focused()` picks the focused or topmost visible window; closing one hands focus to the next). Documented in `docs/DESKS.md` and `docs/README.md`.

### Fixed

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

