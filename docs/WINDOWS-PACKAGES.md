# Windows packages

## Currently shipped outputs

Version `1.3.0`, **real `.exe` portable packages**, no `.msi`, no installer `.exe`, no silent app downloads, no automatic app installation, no hidden telemetry, no update checks, no tracking.

### Windows x64 — AMD + Intel/non-AMD + all other x86-64

- `NexHigh Fork-1.3.0-windows-x64-portable.exe`
- Windows **x86-64** (`x64`, `amd64`, `win32-x64`; inner `win-unpacked` app is PE32+ / `0x8664` `x86-64` when inspected; an outer portable self-extractor stub may itself be PE32) on **AMD Ryzen/AMD + Intel Core + other x86-64 CPUs**, Windows matching version + runtime + disk + permissions.
- **One shared x64 build runs on AMD + Intel/non-AMD; there is no separate AMD-vendor `.exe`, no separate Intel-vendor `.exe`, no separate AMD-vendor `.deb`, no separate Intel-vendor `.deb`, no AMD-only instruction set claim.** `npm run build:win-amd`, `npm run build:win-intel`, `build:win-x64`, `build:win-amd`, `build:win-intel`, `build:win-all`, `build:win-ia32`, `build:win-all` are convenience aliases; they don't create separate instruction-set binaries. `build:win-amd` + `build:win-intel` both invoke `electron-builder --win portable --x64`.
- **No ARM** `arm64`, no `arm`, no Apple Silicon, no separate AMD x86-64 + Intel x86-64 binaries. Separate `ia32` is not x86-64.

### Separate `ia32` output — 32-bit x86, not separate x86-64

- `NexHigh Fork-1.3.0-windows-ia32-portable.exe`
- Windows **32-bit x86** (`ia32`, `x86`, `win32-ia32`; PE32 when inspected). It runs only on matching 32-bit/WoW64 support; **it is not a separate x86-64 build, not for AMD + Intel x86-64-only machines, not for ARM.** Non-AMD means x86-64 Intel/non-AMD vs AMD, not ARM. **x86-64 Windows** should choose the x64 output. 
- `npm run build:win-ia32`, `build:win-ia32`; `npx electron-builder --win portable --ia32`. No app-level `ia32` runtime test is claimed.
- No native `.exe`, `.msi`, Roblox, Steam, anti-cheat, cloud, or app-store capability inside booted **Alpine Linux x86-64**. **Windows `.exe` outputs are for Windows packaging, not in-Alpine execution.** `.exe` + `.msi` need Windows matching architecture + version + permissions + dependencies + source trust + explicit approval. `.exe` inspection in NexHigh Alpine doesn't execute it. Wine/Proton aren't claimed. A Windows-compatible app may itself require AMD-specific instructions; check vendor requirements. 

## Build

From `packaging/nexhigh-launcher`, with checkout dependencies installed, **only trusted source**, no automatic downloads:

```powershell
npx electron-builder --win portable --x64
npx electron-builder --win portable --x64 --ia32
npx electron-builder --win portable --ia32
```

or `npm run build:win-x64`, `npm run build:win-amd`, `npm run build:win-intel`, `npm run build:win-ia32`, `npm run build:win-all`, `npm run build:all`. Outputs are **portable**, not NSIS installers. NSIS `.exe` + `.msi` aren't shipped; known `spawn UNKNOWN` / `EBUSY` NSIS attempts aren't called verified. Code signing isn't configured; no public CA or SmartScreen trust is claimed. Unsigned outputs require user judgment; don't disable Windows protections simply to run unknown files. Building outputs succeeded; an authoring-environment launch attempt was blocked by **Windows Application Control policy**, so actual Windows + `ia32` app-level playback + installation aren't verified. `.exe` outputs aren't physical-boot verified. No ARM targets. No hidden installer. 

## Using it

Download only from trusted source; verify SHA256 + version + `x64` vs `ia32`; close unsaved work; run on matching Windows. NexHigh `root / toor` local login isn't Firebase login. Real Firebase + Google/Email + Console + internet + hostname + provider + login + permissions are separate. Proton VPN + account + permission + OS `tun` + network + kill-switch are separate; Firebase + Proton aren't auto-connected. Ollama + patched + signed Nexus + models + permissions + provider + internet are separate. 

## App downloads + install + play

NexHigh existing app downloads + sandboxed web + matching `.apk` / separate Debian `.deb` / Windows `.exe` routes aren't a claim that arbitrary apps run. Third-party Windows apps need matching Windows architecture (x64 vs `ia32`, not ARM), version + runtime + source + SHA256 + permissions + disk + network + explicit approval. `.msi` needs `msiexec` + matching Windows Installer service; `.exe` can run only after explicit user approval + verified matching installer; no arbitrary shell, no paywall/CORS/DRM/auth bypass, no Roblox invented package. **Matching `.exe` + `.msi` `/apps/download-install`** on Windows Host Bridge requires explicit permission + trusted source + verified SHA256 + matching `x64`/`ia32`, `sourceTrusted`, `confirm`, safe name + no arbitrary args; `.exe` launches, `.msi` uses `msiexec`; no silent install + no blanket other-format executor. Media needs matching codec + source + CORS + DRM; DRM + paywall + anti-cheat can't be bypassed. Offline/sandboxed HTML5 + legal matching apps/games only where supported. See `docs/APP-DOWNLOADS.md`.
