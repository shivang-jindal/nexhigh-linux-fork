# NexHigh Fork on Ubuntu

## Target + status

- **Ubuntu 22.04+ / 24.04+**, **x86-64 `amd64`**. Newer releases need matching Electron libraries + Chromium sandbox policy.
- **Ubuntu 24.04 `t64` library renaming**: `Depends` includes alternatives such as `libgtk-3-0t64 | libgtk-3-0`, `libasound2t64 | libasound2`, `libatk1.0-0t64 | libatk1.0-0`, `libatspi2.0-0t64 | libatspi2.0-0`, `libcups2t64 | libcups2`. `apt` chooses an available package. Older Ubuntu may use non-`t64` names.
- **No ARM**, no separate AMD-vendor or Intel-vendor Linux `.deb`, no `i386`, no Windows `.exe`/`.msi`, no Alpine `.apk`, no `.AppImage`, `.Flatpak`, `.Snap`, `.rpm`, `.zip`, `.tar`, Roblox `.deb`, Steam, anti-cheat, or native Windows claim.
- Source verification `verifyDeb` + pure-Node package checks are **not** a claimed Ubuntu installation + app/game test.

## Install

```sh
sudo apt update
sudo apt install ./nexhigh-fork_1.3.0_amd64.deb
nexhigh-fork
```

Or use alias `NexHigh Fork-1.3.0-linux-amd64.deb`. **Run this yourself after checking source + SHA256 + matching `amd64` + runtime + disk + network/permissions.** `apt` can download unmet dependencies from *your configured* repositories when explicitly instructed; NexHigh does not auto-download/install itself or apps. If `apt` reports `chrome-sandbox`, `libgtk`, `libasound`, `libnss`, `libxkbcommon`, `libgbm`, AppArmor, or `operation not permitted`, inspect actual error; don't silence it. `apt install` may need `sudo` for system packages; no blanket permissions granted. No code-signing certificate / Ubuntu CA trust is claimed.

Remove `sudo apt remove nexhigh-fork`. No hidden tracking, cloud sync, Firebase analytics, telemetry, updater, disk eject/wipe, backup guarantee, or silent app installation.

## Ubuntu 24.04 note

Ubuntu 24.04 renames several libraries with `t64`; it also restricts unprivileged user namespaces on some configurations. Package `chrome-sandbox` mode `4755` + root ownership from `postinst` helps only if kernel permits. System AppArmor profiles / administrator policy may still block Chromium. `postinst` includes + refreshes desktop/icon only; it doesn't weaken kernel security. Keep `StartupWMClass=nexhigh-fork`, `desktopName=nexhigh-fork`, `syncDesktopName`, icon, `Exec=nexhigh-fork`. 

## Apps + games

On Ubuntu, NexHigh itself runs natively; third-party apps aren't automatically playable. Real matching packages need compatible runtime + architecture + dependencies + source + permissions + network + disk + explicit approval. `.exe` + `.msi` are Windows files, **not** run inside Ubuntu. `.deb` can be installed on matching Debian/Ubuntu systems; `.apk` is Alpine; `.Flatpak` needs Flatpak; `.Snap` needs Snap + matching sandbox; `.AppImage` needs matching runtime + permissions + symlink support. Games need matching native packages or Flatpak/Snap/source + licensing, or NexHigh offline/sandboxed HTML5 games; **Roblox has no invented official Linux `.deb`, no Steam-style bypass, no anti-cheat bypass, no paywall/CORS/DRM/auth bypass.** Media needs real codecs + CORS + DRM permissions; playback isn't promised.
