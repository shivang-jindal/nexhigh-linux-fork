# Linux packages

## Verified package output

NexHigh Fork **1.3.0** provides a pure-Node **Debian binary package** for **x86-64 (`amd64`)**. Both artifact names contain the same verified package:

- `nexhigh-fork_1.3.0_amd64.deb` — conventional Debian package name
- `NexHigh Fork-1.3.0-linux-amd64.deb` — NexHigh alias

The package contains `/usr/share/nexhigh-fork`, `/usr/bin/nexhigh-fork`, `/usr/share/applications/nexhigh-fork.desktop`, a scalable NexHigh icon, and `/usr/share/nexhigh-fork/chrome-sandbox`. `chrome-sandbox` is root-owned and `4755`; `postinst` applies `chown root:root` + `chmod 4755`. The launcher does not add `--no-sandbox`. Required runtime libraries are listed in `Depends`. The package `desktopName`, `StartupWMClass`, icon, launcher, version, architecture, description, maintainer, section, priority, homepage, and package name are explicit.

**Not ARM. Not x86-32. Not Alpine `.apk`. Not musl `.deb`. Not Windows `.exe`. Not `.msi`. Not Flatpak `.Flatpak`, `.Snap`, `.AppImage`, `.rpm`, `.zip`, `.tar`, Roblox `.deb`, or any invented Roblox package.** Booted NexHigh Alpine uses separate `.apk`; Alpine `.deb` inspection is inspection, not native `.deb` execution. Separate `debian-compat` uses `proot` Debian when explicitly prepared; it is not native musl `.deb` execution.

## Build from this checkout

Only on an **x86-64 Linux-package build environment** (or any environment able to run Node + electron-builder for `linux-unpacked`), with checkout dependencies already installed:

```sh
cd packaging/nexhigh-launcher
npx electron-builder --dir --linux --x64
cd ../..
node scripts/make-deb.js
```

Simpler:

```sh
cd packaging/nexhigh-launcher
npm run build:linux-deb
```

Inputs: `packaging/nexhigh-launcher/release/packages/linux-unpacked`.  
Outputs: `packaging/nexhigh-launcher/release/packages/`. The shipped ISO release itself does not silently run this packaging command.

No FPM, Wine, `ar`, `dpkg-deb`, `fpm`, downloaded installer, automatic `apt install`, or automatic app download is needed by `scripts/make-deb.js`. It writes `ar` + `control.tar.gz` + `data.tar.gz` + `debian-binary` itself, uses `root` numeric ownership, sorted entries, zeroed timestamps, correct modes, and gzip `mtime=0`. Source trust still matters: build only checkout code you trust.

Useful checks:

```sh
node scripts/make-deb.js --verify packaging/nexhigh-launcher/release/packages/nexhigh-fork_1.3.0_amd64.deb
sha256sum packaging/nexhigh-launcher/release/packages/nexhigh-fork_1.3.0_amd64.deb
# On Debian/Ubuntu:
ar t nexhigh-fork_1.3.0_amd64.deb
# Extract nested members first for tar checks, or use dpkg-deb on Debian/Ubuntu.
dpkg-deb -I nexhigh-fork_1.3.0_amd64.deb
dpkg-deb -c nexhigh-fork_1.3.0_amd64.deb
tar -tzf control.tar.gz
tar -tzf data.tar.gz
```

The included `verifyDeb` checks `ar`, `control.tar.gz`, `data.tar.gz`, `debian-binary`, control fields, app + `chrome-sandbox` + launcher modes, `postinst`, app `resources`, NexHigh web files, `nx-bridge.js`, `nx-browser.js`, `nx-nexus-embed.js`, desktop `app_id` / `WM_CLASS`, icon, launcher target, and sandbox `4755`. **Pure-Node checks are not a claimed `dpkg-deb`, Debian, Ubuntu, AppArmor, sandbox, hardware, Proton, Firebase, Ollama, Nexus, media, or app-play test.** If `ar` / `tar` / `dpkg-deb` are unavailable locally, report that limitation rather than claiming those checks ran.

## Optional `.AppImage`

The `.AppImage` route is separate + not shipped by this `.deb`. On Windows-hosted authoring it can hit `EPERM` creating `usr/share/icons/.../nexhigh-fork.png` symlinks; on Linux retry only when symlink permission allows it. No AppImage is claimed. `.Flatpak` + `.Snap` need their matching toolchains + sandbox permissions; `.apk` is native Alpine, not Debian. `.deb` + `.AppImage` + `.apk` + `.Flatpak` are recommendations for matching environments, not guarantees.
