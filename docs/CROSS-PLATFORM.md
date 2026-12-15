# Cross-platform packaging + shared NexHigh core

## One core, not duplicated apps

Student / Developer / Education are **editions** sharing NexHigh app modules + CSS + scripts + generated registration + real local tools, not three duplicated apps. **8 retained suites** + all reachable apps / `tool` / start menu remain. Platform packages package the same app; separate Windows x64 + Windows `ia32` + Linux x86-64 artifacts don't create separate NexHigh apps. No pink/amber/orange/brown; rectangular square-corner pure black + green + allowed blue/purple/red UI. Original pure source remains in `app`, `scripts`, `docs`, `build`, `render` + generated app modules, not separate platform apps. 

## Targets actually shipped / built here

| Target | Output | Status / matching requirement |
|---|---|---|
| **Alpine Linux x86-64 3.22.7** | `nexhigh-student-3.22.7-x86_64.iso`, `nexhigh-developer-3.22.7-x86_64.iso`, `nexhigh-education-3.22.7-x86_64.iso`, flashable ISOs | Rebuild + verify per release; **8 GB FAT32** recommended; **no ARM**; matching hardware + permissions + network + disk + source trust; no physical boot claimed without hardware/QEMU test. |
| **Windows x64** | `NexHigh Fork-1.3.0-windows-x64-portable.exe` | Portable `.exe`, Windows x86-64 on **AMD + Intel/non-AMD**; no separate vendor build; matching Windows + runtime + permissions + dependencies + disk. |
| **Windows `ia32`** | `NexHigh Fork-1.3.0-windows-ia32-portable.exe` | Portable `.exe`, **32-bit x86**, not separate x86-64; matching Windows WoW64/32-bit; no ARM. |
| **Windows installers** | no shipped NSIS `.exe` installer; no `.msi` | Known NSIS `spawn UNKNOWN`, `EBUSY`, Wine absence not called verified. |
| **Debian + Ubuntu `.deb`** | `nexhigh-fork_1.3.0_amd64.deb`, `NexHigh Fork-1.3.0-linux-amd64.deb`, package `nexhigh-fork`, `amd64` | Pure-Node package output; matching Debian/Ubuntu + runtime + libraries + Chromium sandbox + source + SHA256 + permissions + disk + explicit user install; no FPM; no claim actual Debian/Ubuntu test. |
| **Linux `.AppImage`** | no shipped verified `.AppImage` | Known `EPERM` symlink on Windows-hosted authoring; retry only when permission allows; matching runtime + permissions. |
| **Linux `.Flatpak` / `.Snap`** | no shipped `.Flatpak` / `.Snap` | Need matching toolchain + sandbox + runtime + permissions; no fake extension output. |
| **Alpine `.apk`** | real Alpine package installs inside matching booted NexHigh + `debian-compat` separate proot Debian `.deb` | `.apk` not `.deb`; Alpine musl vs Debian/Ubuntu glibc; `.deb` not native Alpine; matching source + trust + permissions + network + disk + approval. |
| **Portable OS** | separate packaged NexHigh Linux (Windows + Linux x86-64 outputs) | Doesn't change separate Alpine flashable ISO targets; `.exe`/`.msi` don't run inside Alpine. |

Other format inspection supports `.rpm`, `.zip`, `.tar`, `.tar.gz`, `.tar.xz`, `.tar.zst`, `.snap`, `.Flatpak`, `.flatpakref`, `.iso`, `.img`, `.run`, `.Appx`, `.AppImage`, `.deb`, `.apk`, `.exe`, `.msi`, `.mov`, `.mkv`, `.webm`, `.avi`, `.m4v`, `.mp4`, `.mp3`, `.wav`, `.ogg`, `.flac`, `.jpg`, `.png`, `.svg`, `DEP`, `.app`, `.Flatpak`, etc. as **inspection/download/guidance only** unless matching runtime + safe route + explicit approval exist. No fabricated native Windows, Roblox, Steam, anti-cheat, raw socket, GPU, physical USB, cloud, or offensive capability.

## Packaging source

`packaging/nexhigh-launcher`, Electron `38.8.6`, electron-builder `26.18.0`, `playwright-core`, `ELECTRON_RUN_AS_NODE`, `process.execPath`, `app.isPackaged`, `process.resourcesPath`, `extraResources`, `render` helpers; `desktopName`, `syncDesktopName`, icons, `app_id`, `WM_CLASS`, `postinst`, `chrome-sandbox`, `nx-browser`, `nx-bridge`, `nx-nexus-embed`, `nx-persist`, render screencast, Nexus `renderer`, Firebase, Proton, Ollama, DriveSync + safe Shutdown. `render` + generated docs + `proton-helper.sh` + `vpn-helper.sh` + Nexus helpers wired into OS `build/tools/iso-recipe.js` + `build/bootable/build-overlay.js`. Package `.deb` writer `scripts/make-deb.js`.

## Explicit app downloads + installation

Building NexHigh packages doesn't grant arbitrary app downloads. Real separate routes include matching Alpine `.apk`, HTML5 + sandboxed + offline games + optional Alpine game packages, user-chosen Nexus extensions + store apps, local media + embedded `render`, Nexus `render`, `render` outputs, Distro/Heavy **download-only** flows, separate `.deb` + `.exe`, matching Windows `.exe` + `.msi` `/apps/download-install` (Windows Host Bridge, explicit permission + trusted source + verified SHA256 + matching `x64`/`ia32`, no ARM; `.exe` launch / separate `msiexec`; no silent install), Windows Host Bridge registration + launch for *already matching + registered* `.exe`, Nexus `.deb` + Flatpak routes on matching Linux. **No arbitrary shell**; no automatic downloads; no silent app execution; no hidden paywall/CORS/DRM/auth/paywall bypass; no paywall bypass; no Roblox `.deb`. Source trust + licensing + matching runtime + checksum where implemented + explicit `NX.runRequest` / platform permission + matching package + network + disk + permissions are required. `/apps/download-install` isn't a blanket downloader + executor; other matching package formats need separate safe routes. See `docs/APP-DOWNLOADS.md`.

## Firebase + Proton + Nexus + Ollama + media + sync + shutdown

Firebase `nexhigh-linux`, `nexhigh-linux.firebaseapp.com`, real Google + Email + create + reset + state + diagnostics; Console provider + Authorized **hostname** + matching **origin scheme/hostname/port** + internet + actual user + login + 2FA + permission; no fake sign-in; no Analytics default. Proton current `protonvpn`, legacy `protonvpn-cli`, real OS tunnel + login + paid/provider + `tun` + network + permission + kill-switch; not a webpage-only VPN. Ollama local `127.0.0.1:11434`, explicit pull + real matching model + server + hardware + permissions + OS; no bundled weights + no auto-pull + no cloud. Nexus patched + signed + `NEXUS_EMBED` + `NEXUS_E2E` + renderer + CDP + provider + permission; stock Nexus + Windows Application Control not verified; no stock `render`. Media needs real container/codec + CORS + DRM + matching source. DriveSync optional explicit user-selected local folder/mounted drive; no USB cloud + no automatic dispatch. Safe Shutdown `SHUTDOWN` + sync flush; no forced GC + no physical USB eject/wipe + no guarantee on force-close/power-loss/USB removal. 
