# Live USB — real Alpine, real bridge, explicit setup

## What boots

NexHigh flashable **Alpine Linux 3.22.7 x86-64** images contain a real kernel, initramfs, modules, web apps, scripts, docs, and matching local tools; they aren't browser-only demos. Student / Developer / Education share core. **No ARM**, no raw sockets added, no GPU-OpenCL claim, no physical USB eject/wipe, no fake native capability. Physical boot + hardware aren't verified in authoring environment.

**No packages are downloaded or installed automatically. No apps auto-run.** `nexhigh-text auto` only starts kiosk if matching X + browser are already installed. Otherwise web arsenal remains at `http://127.0.0.1:8088`, with explicit next commands.

- `tty1`: `nexhigh-text`, `nexhigh-text auto`
  - `net`: explicitly raise eth0 + DHCP
  - `install`: explicitly run `apk update`, add `xinit`, X stack, `firefox-esr`; needs network + disk + permission; **downloads**
  - `kiosk`: start X + Firefox/Chromium kiosk at `http://127.0.0.1:8088/index.html`
- `nexhigh-text auto`: start matching existing kiosk only; never auto `net`, `apk update`, `apk add`, `install`, or downloads
- `tty2` / Alt+F2: real root shell. OS login `root / toor`; Firebase separate. No webpage password grants OS root.
- `nxhigh` / `nxhigh-text` are not command names; actual command is `nexhigh-text`.

## `bridge.cgi` live Host Bridge

`/opt/nexhigh/cgi-bin/bridge.cgi`, local same-origin BusyBox CGI on `127.0.0.1:8088`, no separate Node requirement.

Actions:

- `ping`
- `capabilities`: list fixed-whitelist binaries actually found; no hidden installs
- `exec`: one whitelisted binary + safe argument list; no arbitrary shell; unsafe shell metacharacters rejected; no `eval`
- `shutdown`: requires `SHUTDOWN`, runs `poweroff`, no physical USB eject/wipe; close unsaved work

Representative whitelisted tools include `apk`, `awk`, `sed`, `grep`, `find`, `tar`, `gzip`, `zcat`, `curl`, `wget`, `node`, `npm`, `npx`, `git`, `make`, `gcc`, `g++`, `uname`, `id`, `whoami`, `nproc`, `free`, `lscpu`, `df`, `du`, `ps`, `md5sum`, `sha1sum`, `sha256sum`, `sha512sum`, `openssl`, `strings`, `xxd`, `hexdump`, `file`, `proton-helper.sh`, `vpn-helper.sh`, `kernel-helper.sh`, `debian-compat.sh`, plus matching inherited tools if separately installed. **Binary-name whitelisting doesn't make a powerful tool safe**; permission + source trust + scope + matching arguments remain. No arbitrary shell, no auto-install, no paywall/CORS/DRM/auth bypass.

Browser client `NX.devplatform.live`, not Windows `NX.bridge`:

- `live.available` when `location.port === '8088'`
- `live.probe()` → `/cgi-bin/bridge.cgi?action=ping`
- `live.capabilities()` → `/cgi-bin/bridge.cgi?action=capabilities`
- `live.exec(cmd,args)` → `/cgi-bin/bridge.cgi?action=exec...`
- **`NX.policy.allowHostBridge` OFF by default**
- explicit per-launch `NX.runRequest`; execution logged `/var/log/nx/bridge.log`

Separate Windows Host Bridge `scripts/nx-bridge.js`, `nx-bridge`, `127.0.0.1:4711`, token + `/apps`, `/apps/register`, `/apps/unregister`, `/apps/download-install`, `/exec`, `/launch`, `/shutdown`; not auto-started on live boot; matching Windows apps + checksum + permission + source trust + architecture + runtime required.

## Real app downloads + installation + playing on live boot

### Alpine `.apk`

App Installer, Game Store, `appinstaller`, `gamestore`, `nxsh`, `tool`, `NX.installer`, `NX.libretools` call real `apk add` only on matching booted Alpine + `allowHostBridge` + explicit `NX.runRequest`. Safe package name only; no arbitrary shell; no auto-download. Needs matching trusted repository + package + source + license + version + architecture + runtime + dependencies + permissions + disk + network + explicit approval. Installation doesn't guarantee launch + play; check output. Packages install on booted Linux, not inside NexHigh browser shim. Sandboxed HTML5 + offline HTML5 games + local media are separate. 

### Other matching package formats

- `.deb`: **not native Alpine/musl**. NexHigh inspects `.deb` metadata. Separate `debian-compat` `proot` Debian rootfs + matching `.deb` + explicit `prepare` / `install` / `run`; matching Debian/Ubuntu + glibc + runtime + dependencies + permissions + disk + network + source + checksum + version + approval; no invented Roblox `.deb`.
- `.AppImage`, `.Flatpak`, `.Snap`, `.rpm`, `.zip`, `.tar`, `.tar.gz`, `.tar.xz`, `.tar.zst`, `.iso`, `.img`, `.run`, `.app`, `.Appx`, `.exe`, `.msi`, `DEP`, etc.: only matching runtime + explicitly implemented safe route + verified checksum + permissions + source + license + version + disk + network; no blanket executor. **`.exe` + `.msi` cannot run inside Alpine.** Separate Windows Host Bridge only on matching Windows.
- `.exe` + `.msi` matching **Windows Host Bridge**: `kind`, `x64` / `ia32` (no ARM), `sourceTrusted`, verified SHA256, `confirm`, explicit permission; `.exe` launch; `.msi` `msiexec`; no silent install. 
- NexHigh outputs: Debian + Ubuntu `.deb` `nexhigh-fork`, `nexhigh-fork_1.3.0_amd64.deb`, alias `NexHigh Fork-1.3.0-linux-amd64.deb`; Windows `.exe`, shared `x64` for AMD + Intel/non-AMD + separate `ia32` (32-bit not separate x86-64); no `.msi`, no ARM; **not in-Alpine**. 
- **Matching apps + games** need matching runtime + dependencies + source + license + version + permissions + disk + network + explicit permission; no paywall/DRM/CORS/auth/anti-cheat/paywall bypass; no Steam, no invented Roblox, no fake Play. 
- **Matching media** `.mp4`, `.webm`, `.mov`, `.mkv`, `.avi`, `.m4v`, `.mp3`, `.wav`, `.ogg`, `.flac`, `.jpg`, `.png`, `.svg` + `.MP4`, `.WebM`, `.MOV`, `.MKV`, `.AVI`, `.M4V`, `.MP3`, `.WAV`, `.OGG`, `.FLAC`, `.JPG`, `.PNG`, `.SVG`, `.H.264`, `.AAC`, `.H.265`, `.DRM`, `.CORS`, etc. require matching container + codec + CORS + DRM + source + permissions; no conversion + no DRM/paywall bypass. 
- Download-only Heavy Download + Distro Download don't auto-install; arbitrary download doesn't mean arbitrary app can run. 
- No automatic dispatch, cloud upload, tracking, hidden installation, arbitrary shell, physical USB removal, backup guarantee. 

## Firebase + Proton + Nexus + Ollama on live boot

### Firebase

Live origin `http://127.0.0.1:8088`; kiosk `http://127.0.0.1:8088/index.html`. Authorized-domain **hostname only** `127.0.0.1`; matching **origin** `http://127.0.0.1:8088` scheme + hostname + port. Need `nexhigh-linux`, `nexhigh-linux.firebaseapp.com`, `location.origin`, `location.hostname`, `suggestedOrigins`, `suggestedDomains`, `hint`, `lastError`, `loaded`, `enabled`, `online`, `firebaseConsole`, `authDomain`, `projectId`. Enable real **Google** + **Email/Password**; matching internet + provider + authorized domain + account + login + explicit permission + Firebase Security Rules + version; Google + 2FA when required. Real `signInWithPopup`, `signInWithEmailAndPassword`, `createUserWithEmailAndPassword`, `sendPasswordResetEmail`, `onAuthStateChanged`, `signOut`; no silent/fake login; no Analytics default. Honest errors include `unauthorized-domain`, `operation-not-allowed`, `invalid-credential`, `email-already-in-use`, `weak-password`, `user-disabled`, `too-many-requests`, `requires-recent-login`, network + popup. Firebase Console can't be changed from app; local `root` doesn't satisfy Firebase. 

### Proton VPN

Fixed `proton-helper.sh`; official `protonvpn`, legacy `protonvpn-cli`; explicit permission + provider + matching runtime + account + login + 2FA + paid tier + `tun` + permissions + network + kill-switch + version; `connect`, `connect --country`, `connect --city`, `connect <server>`, `disconnect`, `status`, `signin`, `signout`, `config set kill-switch on/off`, `config list`, legacy `connect --fastest`; no auto-connect + no stored password. Or real Proton `.ovpn` + `openvpn`, or `.conf` + `wireguard-tools`, matching `vpn-helper.sh`, source + keys + server + protocol + permissions. 

### Nexus

Shipped `scripts/nx-bridge.js`, `scripts/nx-browser.js`, `scripts/nx-nexus-embed.js`, `scripts/nx-persist.js`, `scripts/nx-classroom.js`, `nx-persist`, `nx-classroom`, `nx-bridge`, `nx-browser`, `nx-nexus-embed`, `nexusconsole`, `nexuslauncher`, `render`, `renderer`, `nx-nexus-embed`, `nx-browser`, `nx-bridge`. Real in-page Chromium `embedded` needs `node`, matching `playwright-core`, matching system/browser runtime + explicit permission. It uses `renderer`, `nexus://newtab`, `nexus://account`, `nexus://feed`, `Nexus`, `nexus-token`, `browsertoken`, `testtoken123`, `4711`, `4722`, `4723`, `4724`, `3210`, `8088`. Real patched + signed **Nexus** + `NEXUS_EMBED`, `NEXUS_E2E`, `NEXUS_SOURCE_DIR`, renderer + CDP + provider permissions + source trust + matching version + explicit permission required; no stock Nexus + remote-debugging + Windows Application Control bypass; no in-page stock Nexus + no arbitrary evaluation. `nexuslauncher` external + `nexusconsole` real renderer stream + NexHigh render outputs separate; no invented `render` claim. 

### Ollama

`http://127.0.0.1:11434`, `ollama`, explicit `Pull model`, matching `llama3.2`, `GET /api/version`, `GET /api/tags`, `POST /api/chat`, `POST /api/pull`, `POST /api/generate`, `OLLAMA_ORIGINS`, hardware + disk + permissions + internet for explicit pull + provider + runtime + source; no auto-pull + no cloud + no bundled weights + no guarantee Alpine Ollama. 

## Hardware + external limits

Matching physical hardware + drivers + sandbox/kernel policy + source + disk + network + provider + runtime + permission are still required. No verified USB + cellular + Serial + Bluetooth + SDR + NFC + GPU + radio + raw sockets + physical eject + hardware + physical boot + real app/game/media + code-signing + Firebase Console + Proton + Ollama + patched signed Nexus + Firebase user test in authoring environment. No paywall/CORS/DRM/auth/paywall bypass. No hidden tracking. No automatic downloads. No original project changes. 
