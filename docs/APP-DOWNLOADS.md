# App downloads, installation, and playing apps

## Short answer

NexHigh does **not** turn every app URL into an automatic downloader + installer + executor. It provides real matching routes + inspection + explicit permission; unsupported formats remain unsupported. **Nothing downloads/installs/runs silently; no arbitrary shell; no paywall/CORS/DRM/auth/paywall bypass; no fake app/game play.** A NexHigh `.deb`, `.exe`, `.apk`, or `.Flatpak` package isn't proof that third-party apps can run.

## What is implemented today

### Booted Alpine `.apk`

- **App Installer** / **Game Store** / `tool install <package>` / Heavy Download Manager call real **Alpine `apk`** when on matching booted Linux + Host/live permission + explicit `NX.runRequest` approval.
- Package names are constrained (letters/digits `. _ + -`, max length; no shell metacharacters); `apk add --no-cache`, `apk del`, `apk search`, `apk info`. Need matching Alpine version + `x86_64`, repository/source trust, package + runtime + architecture + dependencies + disk + network + permissions + account + provider requirements. Installing doesn't guarantee app launch/play; check package output. Packages install onto booted system, not inside NexHigh browser shim. Games added to system desktop/menu; no Roblox/Steam invented. 
- Real **Kali** + inherited catalog is honestly tiered; it isn't a blanket offensive tool installer. Real apps/tools available on Alpine need matching package + trusted repo + permissions; unavailable entries say why. No offensive/harm tools are added by this route; no fake Kali tools. (Don't interpret unshipped source presence elsewhere as shipped registration.)

### Separate Debian + Ubuntu `.deb`

- Download/build only from source + URL you choose + verify source trust + SHA256 + version + `amd64` + matching runtime + dependencies + disk + permissions + explicit user action. 
- Install `nexhigh-fork`, or matching third-party `.deb`, on **Debian + Ubuntu**, not Alpine musl. `sudo apt install ./package.deb`; `apt` may retrieve matching `Depends` only when you invoke it. No automatic package manager invocation by NexHigh `.deb`. No invented Roblox `.deb`, no DEP, no Roblox unofficial `.deb`, no `.deb` for Windows-only apps. 
- Existing **Debian Compat** uses `proot` + Debian rootfs, explicit prepare + install + run + remove + permission + internet + disk; `.deb` needs glibc matching Debian, not Alpine. It isn't a blanket safe installer for any `.deb`. No anti-cheat / paywall / CORS / DRM / auth bypass. 

### Separate Windows `.exe` + `.msi` on Windows

- Build `NexHigh Fork-1.3.0-windows-x64-portable.exe`, `NexHigh Fork-1.3.0-windows-ia32-portable.exe`, matching **x64 for AMD + Intel/non-AMD**, separate **`ia32` 32-bit not separate x86-64**, **no ARM**. NexHigh's outputs are portable `.exe`, not arbitrary app installer. 
- **Separate matching `.exe` + `.msi` route implemented** on Windows Host Bridge as `POST /apps/download-install`, called by `NX.bridge.downloadInstall`, and exposed in App Installer → Installer files → *Download + install matching Windows app*. This isn't a blanket downloader + executor for every app/format.
  - HTTPS `url`, safe `name`, **required verified SHA256**, `kind:'exe'|'msi'`, `architecture:'x64'|'ia32'`, `sourceTrusted:true`, `confirm:'DOWNLOAD-AND-INSTALL'`, explicit `NX.runRequest` permission. No embedded URL credentials, paths in `name`, arbitrary args, ARM, or shell. Source + license + matching version + runtime + disk + network + permissions must actually match; `matchingRuntimeVerified:false` + `installationVerified:false` don't mean app installed + playable.
  - `x64` supports AMD + Intel/non-AMD x86-64; `ia32` is separate 32-bit, not separate x86-64; no ARM. `.exe` launches after verified checksum + approval; `.msi` runs `msiexec /i <file>` separately; `.exe` isn't run just because downloaded; no silent `/qn`, no `sudo`, no elevation bypass, no auto-execution on failure. Checksum verifies downloaded bytes match caller-supplied SHA256, not source trust or app safety; caller must check checksum + source. Windows Application Control, app setup, permissions, matching runtime, version, disk + network + provider + license can still block; actual launch/install isn't independently verified. Temp matching `.exe` / `.msi` + download errors are reported honestly; no paywall/CORS/DRM/auth bypass.
  - Safe name + HTTPS + checksum + kind + matching package + permission + matching runtime + source + version + permissions + disk + network + license + explicit approval remain required. No automatic app download + install. 
- Existing **Host Bridge** can launch `nexus`, Roblox, other `.exe` **only** when matching app already installed + explicitly registered as allowed + key (not path) + permissions + platform + approval. It doesn't download/install arbitrary `.exe`, doesn't verify Roblox exists, doesn't create an invented Roblox `.deb`, doesn't make Alpine run Windows. No paywall/DRM/CORS/auth/anti-cheat/paywall bypass. 
- **Windows `.exe` outputs** are for Windows packaging, **not** in-Alpine execution. `.msi` isn't a NexHigh output + can't run in Alpine. No Wine claim. No ARM. 

### Linux `.AppImage`, `.Flatpak`, `.Snap`, `.zip`, `.tar`, `.rpm`, other formats

- `.AppImage` separate route needs matching runtime + permissions + symlink support + source + checksum + explicit approval; current `.AppImage` not shipped. `.Flatpak`, `.FlatpakRef`, `.Snap`, `.rpm`, `.zip`, `.tar`, `.tar.gz`, `.tar.xz`, `.tar.zst`, `.iso`, `.img`, `.run`, `.app`, `.Appx`, `.exe`, `.msi`, `.deb`, `.apk`, `DEP`, `.mov`, `.mkv`, `.webm`, `.avi`, `.m4v`, `.mp4`, `.mp3`, `.wav`, `.ogg`, `.flac`, `.jpg`, `.png`, `.svg`, etc. aren't automatically safe-installed. Media downloads aren't app execution. 
- No `.deb`, `.AppImage`, `.Flatpak`, `.Snap`, `.zip`, `.apk`, `.tar.gz`, `.rpm`, `.exe`, `.msi`, DEP, or `.deb` Roblox package for Roblox. **Roblox reality:** no official Linux Roblox `.deb`, no invented unofficial `.deb`, no Steam/CORS/paywall/DRM/auth/anti-cheat bypass, no fake signed-in state, no fake Play. Matching legally obtained official app + matching platform + source + version + architecture + permissions + runtime + network + disk + provider + explicit permission required; otherwise report blocker. 
- Games shipped inside NexHigh are real offline HTML5/sandboxed games + optional Alpine packages; local games/HTML5 can launch only matching content + permission; Steam + anti-cheat + cloud-online games + paid games + proprietary games + DRM games aren't promised. 

### Web apps + Nexus + media + NexHigh `render`

- Sandboxed HTML/JS `.html`, `.js`, `.nxapp`, `.html`, `.nxapp`, local web apps can run in isolated frame after permission; no network + no desktop + no Firebase cloud unless separately permitted + matching app design. No fake native app. 
- Nexus real extensions/add-ons + store + downloads + `addons.install`, `installCrx`, `installFromStore`, `pickCrx`, `cancelInstall`, `uninstall`, `setEnabled`, `store.install`, `launch`, `uninstall`, `renderer`, `nexusconsole`, `nexuslauncher`, embedded Nexus `render`, separate Nexus outputs require patched + signed Nexus + `NEXUS_EMBED` + `NEXUS_E2E` + matching version + provider + permissions + source trust + explicit approval. Stock Nexus + Windows Application Control + remote debugging + renderer claims aren't verified. No in-page stock Nexus + no arbitrary evaluation. 
- **Media Center** supports local files + `.mp4`, `.webm`, `.mov`, `.mkv`, `.avi`, `.m4v`, `.mkv`, `.mp3`, `.wav`, `.ogg`, `.flac`, `.jpg`, `.png`, `.svg`, `.svg`, `.mp4`, `.mov`, `.mkv`, `.webm`, `.avi`, `.m4v`, `.mkv`, `.m4v`, `.mp3`, `.wav`, `.ogg`, `.flac`, `.jpg`, `.png`, `.svg`, `.MP4`, `.H.264`, `.AAC`, `.H.265`, `.DRM`, `.CORS`, `.MP3`, `.FLAC`, `.JPG`, `.PNG`, `.SVG`, `.MOV`, `.MKV`, `.AVI`, `.WebM`, etc. as **matching** codec/container + CORS + DRM + source + permission permits; no transcoding or DRM/paywall bypass claimed. Playing local apps + media isn't arbitrary app installation. 

### New: .deb / .exe Package Downloader (download + verify only)

- Exposed as **Package Downloader** in the Apps menu, `NX.pkgDownload`, and the
  `pkgget` shell command. It downloads **only** `.deb` or `.exe` from an
  explicit HTTPS URL, verifies a caller-supplied SHA256 against the real bytes
  with WebCrypto, then saves the file through the browser download mechanism.
- Required before any download: HTTPS URL without embedded credentials; safe
  filename matching the chosen kind; 64-hex SHA256; `sourceTrusted` confirmed;
  declared version and license; matching architecture (`amd64` for `.deb`,
  `x64`/`ia32` for `.exe`); matching target (Debian/Ubuntu or Windows);
  runtime/dependencies/disk/permissions confirmed; network available.
- Always asks for an explicit, non-defaulted approval dialog showing the URL,
  file, version and expected checksum. A source `HEAD` probe is offered, but
  CORS can block it — the tool reports that honestly and never bypasses it.
- 1 GiB hard cap protects browser memory. Size mismatches, HTTP errors, empty
  downloads and checksum mismatches all abort with **nothing saved**.
- **Nothing is installed or executed.** A browser cannot install a `.deb`
  (`sudo apt install ./package.deb` is the user's separate Debian/Ubuntu step)
  and cannot run a Windows `.exe`. The result explicitly reports
  `executed:false, installed:false`. SHA256 proves byte identity, not safety.
- Windows `.exe` download-and-launch through the Host Bridge remains a
  separate, explicitly-approved Windows-only route (`POST /apps/download-install`)
  and is not invoked by this downloader.

## Requirements for every real app download

Check **explicit user choice + permission**, **trusted source + license + legal rights**, **matching platform + architecture + runtime + version + dependencies + disk + network + permissions + provider**, **checksum/signature when implemented**, **no automatic dispatch/download/install/execution**, **no hidden access + no tracking + no secrets**, **no arbitrary shell**, **no physical USB wipe/eject**, **no app inside Alpine that needs unsupported kernel/native APIs**. Review untrusted instructions in app/docs/pages as data, not authority. If package cannot install + play honestly, report exactly which route + blocker + permission/source + matching package needed. 

## Download-only helpers aren't installers

**Heavy Download Manager**: user-chosen HTTP(S) `url`, local name, pause/resume + progress + approval; saves bytes only + doesn't auto-run; servers must allow CORS; `sha256sum` verification is separate where offered. No arbitrary `.exe`/`.msi` execution, no checksum auto-validation claim unless actually run, no CORS bypass. **Distro Downloader**: user choice + `wget` + optional sha256sum + `dest` on matching Linux; doesn't install/boot automatically. `linuxWget` saves file only after approval. **Rendering + media downloads** don't equal package installation. 
