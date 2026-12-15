# Media Center + Package Formats

## Media Center

**App:** `Media Center`.

Real in-browser playback + user-approved downloads; no hidden uploads.

### Supported in-page inputs

- Local **video**, **audio**, **image**, other files where browser/OS supports.
- `.mp4`, `.webm`, `.mkv`, `.mov`, `.avi`, `.m4v`, `.mp3`, `.wav`, `.ogg`, `.flac`, `.jpg`, `.png`, `.svg`, etc. **Extension alone does not guarantee playback.**
- **MP4** playback usually requires correct container + codec (often H.264 + AAC); H.265, H.265/HEVC, AV1, VP9, MKV, AVI, MOV, AC3, DTS, subtitles, DRM vary by Chromium/OS codec packs.
- **Direct HTTP(S) URL** for video/movie/audio/image/file; requires reachable URL + correct file + permission + explicit approval.
- Browser **CORS** may block remote reading even if a normal browser can stream it. No CORS bypass. Use authorized proxy you operate, direct permitted URL, local file, external player, or approved Host Bridge.
- **DRM-protected** movies/videos, paid/paywalled content, copyrighted content you aren't allowed to access, DRM circumvention, piracy are not supported and aren't implied. Only download/play content you own or are authorized to access.
- **Download** uses `fetch`, not torrent, not scraping, not auth injection. File size/network/CORS/server restrictions apply. No automatic dispatch or cloud upload. `Download URL to device`, `Download + play`, `Play / download + play`, `Export chosen local file` require your click + approval.
- Saving URL content requires server CORS; otherwise use your normal browser/OS downloader or your own approved server. No bypass.
- Screenshots in Embedded Browser are separate.

## Great Linux package formats

| Format | Best for | Requirements |
|---|---|---|
| **AppImage** | Portable one-file Linux app | correct architecture; `chmod +x`; FUSE or `--appimage-extract`; glibc compatibility; app dependencies. **Alpine musl often incompatible.** |
| **Flatpak** | Sandboxed distro-independent apps | `flatpak`, runtime, trusted repo, permissions, disk, network. |
| **.flatpakref** | Flatpak repo reference | trusted remote; inspect repo + permissions. |
| **.snap** | Snap apps | `snapd`, kernel support; not typical Alpine. |
| **.deb** | Debian/Ubuntu packages | separate Debian/Ubuntu or **Debian Compat proot**; correct repo/package + dependencies + permission. **Not native Alpine.** |
| **.apk** | Native Alpine packages | matching Alpine repo + package + network + approval. **Best on this base.** |
| **.rpm** | Fedora/RHEL packages | separate RPM Linux; `dnf`; correct version + repo. |
| **.tar.gz / .tar.xz / .tar.zst** | Source/binary tarballs | read instructions; safe extraction; correct libc + build deps + runtime. No auto-execution. |
| **.zip** | Portable app/data | safe extract; correct runtime + directory. No auto-execution. |
| **.iso / .img** | Bootable/install images | correct image + x86-64 + hardware + flashing tool + verification; separate. |
| **.run / shell installer** | Vendor installer scripts | trusted source; inspect; correct OS; explicit execution; no auto-run. |

**Recommendation:** **AppImage** for portable apps, **Flatpak** for sandboxed apps, **.deb** for Debian/Ubuntu separate environment, **.apk** for native Alpine. No universal Linux `.exe`. **DEP files are not a verified Linux/Roblox package.** On Windows, a `.bat`, `.cmd`, `.ps1`, `.vbs`, `.msi`, `.exe`, `.Appx`, or DEP script isn't a Linux package.

## Real `.deb` route in this fork

- **DEB Inspector** inspects real `.deb`.
- **Debian Compat** uses separate `proot` Debian rootfs, not replacing Alpine.
- `debian-compat prepare`
- `debian-compat install /absolute/path/file.deb`
- `debian-compat run <binary>`
- Requires matching package for **amd64**, correct dependencies + repo + network + disk + explicit approval + package source trust.
- Cannot run Windows `.exe`, Roblox, Steam, anti-cheat, ARM packages, unsupported hardware.

## Roblox honesty

Roblox has **no official general Linux Roblox `.deb`.** A random `roblox.deb`, `roblox.exe`, `.msi`, `.AppImage`, `.flatpak`, `.snap`, `.zip`, `.apk`, `.tar.gz`, or **DEP file** found online isn't proof of official or safe Roblox. Native Windows `.exe`/`.msi` cannot run inside this Alpine Linux boot. No Roblox runtime, anti-cheat, Windows compatibility, pirated package, or unofficial third-party Linux client can be promised.

**Real route if you already legally own/use Roblox on Windows:**

1. Install Roblox officially on Windows yourself.
2. Find legally installed `RobloxPlayerLauncher.exe` (or appropriate Roblox `.exe`).
3. Connect **Host Bridge**.
4. `POST /apps/register` `{ key:"roblox", name:"Roblox", exe:"C:\\...\\RobloxPlayerLauncher.exe" }`, or use **Installed App Launcher** registration if available.
5. launch key `roblox`, or `NX.bridge.launch('roblox')`.
6. This runs **on Windows host**, not inside Alpine, only after permission + matching Host Bridge + registered existing `.exe` + whatever Roblox itself requires (network, GPU, anti-cheat, Windows version, account).

Supported official Roblox platforms or separate explicitly supported third-party compatibility (not bundled) are outside this OS. No claim that a `.deb`, DEP, `.exe`, `.msi`, or `.AppImage` makes Roblox run.
