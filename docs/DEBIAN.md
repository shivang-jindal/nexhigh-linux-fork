# NexHigh Fork on Debian

## Supported target

- **Debian 12+ (bookworm or newer)** recommended; other releases need matching Electron runtime libraries + Chromium sandbox policy.
- **x86-64 only**: `amd64`. **No ARM**, no `i386` claim, no Alpine musl `.deb`, no native Windows `.exe`/`.msi`.
- Package `nexhigh-fork`, version `1.3.0`, `Section: education`, `Priority: optional`, `Architecture: amd64`.
- `Maintainer`, `Description`, `Homepage`, `Depends`, `desktopName`, icon, launcher, `chrome-sandbox`, `postinst` are included. NexHigh itself makes no hidden package download or installation.

## Install — explicit user choice + permission

Build `nexhigh-fork_1.3.0_amd64.deb` (alias `NexHigh Fork-1.3.0-linux-amd64.deb`) per `docs/LINUX-PACKAGES.md`, verify **SHA256** + **source trust** + matching runtime + architecture + disk + network if package dependencies need retrieval, then run yourself:

```sh
sudo apt update
sudo apt install ./nexhigh-fork_1.3.0_amd64.deb
nexhigh-fork
```

`apt install ./...deb` can retrieve unmet `Depends` from configured repositories when you explicitly invoke it; NexHigh `postinst` downloads nothing. `sudo apt update` also contacts configured repositories. No app store, Firebase, Proton, Ollama, Nexus, media provider, Steam, Roblox, anti-cheat, or other app is silently installed. No app downloads are automatic.

A plain `sudo dpkg -i nexhigh-fork_1.3.0_amd64.deb` does not resolve `Depends`; it can leave a package needing `sudo apt --fix-broken install`, which itself needs your explicit command. Prefer `apt install ./...`. **Do not bypass failed sandbox or missing library checks.** Required libraries include GTK, NSS/NSPR, X11/XCB, ALSA (`libasound2t64` or `libasound2` alternative), D-Bus, ATK/AT-SPI, Cairo, Pango, CUPS, DRM, GBM, UUID, Secret, notify, XSS, XTST, `xdg-utils`, and Chromium dependencies. `Depends` has t64 alternatives for transitional Ubuntu naming; older Debian/Ubuntu may need exact package names from release documentation.

Remove with `sudo apt remove nexhigh-fork`. Keep unsaved work closed. **No physical USB wipe/eject**, no disk reformat, no data backup guarantee, no automatic update.

## Inspect

```sh
dpkg-deb -I nexhigh-fork_1.3.0_amd64.deb
dpkg-deb -c nexhigh-fork_1.3.0_amd64.deb
ar t nexhigh-fork_1.3.0_amd64.deb
sha256sum nexhigh-fork_1.3.0_amd64.deb
```

Pure-Node `verifyDeb` always runs during packaging; **`dpkg-deb`, `ar`, `tar`, actual Debian installation, Google/Firebase login, Proton VPN, Ollama, patched + signed Nexus, media playback, app installs, games, AppArmor, or hardware are not verified on this page.** Source + package checks are not runtime claims.

## `chrome-sandbox` + Debian sandbox policy

`postinst` runs `chown root:root` + `chmod 4755` on `/usr/share/nexhigh-fork/chrome-sandbox`, removes no AppArmor profile, and disables no sandbox. Chromium/Electron needs kernel namespace + permission or root-owned setuid sandbox support; restricted kernels or AppArmor need administrator review. Included `resources/apparmor-profile` is not automatically installed. See your Debian Chromium/Electron security documentation. **Do not run `nexhigh-fork --no-sandbox`, edit `--no-sandbox`, or disable AppArmor simply to hide an error.** NexHigh launcher itself doesn't add it.

## Real features aren't implied

The `.deb` packages NexHigh + local runtime, not Firebase Console changes, Google/Email accounts, Proton VPN + account + `tun` + network + kill-switch, Ollama + model weights + hardware, patched + signed Nexus + provider permissions, licensed apps/games, media codecs/DRM, or third-party repository source trust. Firebase hostname/origin + provider + domain + Security Rules + explicit login are still required. App downloads + installs are separate + permission-gated; see `docs/APP-DOWNLOADS.md`.
