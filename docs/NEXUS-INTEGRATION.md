# Nexus inside NexHigh

**Goal:** operate real **Nexus** inside NexHigh, not just launch it externally, with Nexus's pre-installed tools.  
**Result in this fork:** `Nexus Console`, a real renderer screencast + keyboard/mouse relay inside NexHigh. `Nexus Browser`, a separate external launcher, remains. `Embedded Browser`, a real Chromium renderer, remains.

This is **not** claimed to run Nexus inside a browser page without support. It requires **patched + signed Nexus** built with remote debugging permitted, or explicit unsigned testing on a source checkout. It cannot run Windows Nexus inside Alpine Linux.

## Components

### NexHigh app

`app/js/apps/nexusconsole.js`

- `Nexus Console`
- full Nexus renderer screenshot streaming
- keyboard + mouse + wheel + right/middle click + scroll relay
- URL navigation
- Back / Forward / Reload
- Home / New tab
- Connect / Stop / Reconnect-style `Connect Nexus`
- Screenshot
- Fullscreen
- Zoom
- **Addons**
- **AI status**
- **VPN**
- **Workspaces / tools / status**
- **Tabs**
- console + navigation error reporting

### Local engine

`scripts/nx-nexus-embed.js`, port **4724**, token `nexus-token`, localhost only.

- Connects to Nexus Chromium **CDP port 4723**
- Finds actual Nexus renderer
- `/start`, `/stop`
- `/frame`
- `/state`
- `/navigate`
- `/input`
- `/back`, `/forward`, `/reload`
- `/new-tab`, `/tabs`
- `/addons`
- `/ai-status`
- `/vpn-status`
- `/status`
- Real renderer selection (`dist/renderer/index.html`, `nexus://newtab`, etc.)
- Viewport sizing
- Screenshot `JPEG`
- no arbitrary evaluation endpoint
- no shell, no arbitrary native execution added by this layer

### Launcher

`START-HERE.cmd` starts `nx-nexus-embed.js` in addition to web, Host Bridge, Embedded Browser.

Also run:

```bash
node scripts/nx-nexus-embed.js nexus-token
```

### Source checkout

```bash
cd /path/to/nexus-browser
npm install
npm run build
```

Then:

```bash
NEXUS_SOURCE_DIR=/path/to/nexus-browser node scripts/nx-nexus-embed.js nexus-token
```

or set `NEXUS_SOURCE_DIR`. Windows PowerShell:

```powershell
$env:NEXUS_SOURCE_DIR='E:\Downloads\SaaS projects\nexus-browser'
node scripts/nx-nexus-embed.js nexus-token
```

`nx-nexus-embed` **prefers explicit source checkout**, then packaged `browser/nexus`. Source checkout env includes `NEXUS_EMBED=1` + testing `NEXUS_E2E=1` when it launches Nexus. **Do not ship `NEXUS_E2E=1` / `NEXUS_EMBED=1` remote-debugging relaxation unless deliberately prepared; production needs patched + signed Nexus + OS policy.**

### Packaged Nexus

- Windows packaged `browser/nexus/Nexus.exe`
- Linux packaged `browser/nexus/nexus` or `browser/nexus/linux-x64/nexus`
- `browser/nexus/resources/app.asar`
- Nexus `NEXHIGH-BUNDLE-MANIFEST` verification via Nexus `nexhigh:verify`
- **Stock Nexus currently refuses `--remote-debugging-port`.** We added `NEXUS_EMBED=1` support to Nexus source `lockCommandLine`, but a packaged app must be **rebuilt + patched + code-signed + allowed by Windows Application Control**. In-page embedding cannot work with stock unsigned build.
- **Current machine test:** stock `Nexus.exe` launch was blocked by Windows Application Control. Source Electron + patched Nexus source was tested; full renderer screencast + Nexus addon listing + tabs + navigation APIs + Nexus typecheck + 25 unit tests passed in source testing.
- **Cannot verify** signed production package on stock machine unless Application Control allows it.

## Nexus pre-installed tools

If Nexus renders, its normal built-ins are operable through streamed UI + relayed input + Nexus APIs inside Nexus. We don't reimplement or claim them ourselves. Nexus has 350 declared + reachable IPC channels in source inventory. Conditional tools need their requirements.

Examples exposed by Nexus (subject to Nexus build/version + permissions):

- Tabs, windows, workspaces, profiles
- **Addons**: Dark Reader, Decookie, Tab Sorter, Nexus Annotator, Dark Sites, Media Keys, Quick Notes, Reader; `.crx`, store, enable/disable/uninstall/install if supported + approved
- **AI**: `local.ollama`, optional cloud providers; `providers`, `models`, `pullModel`, `setup`, `chat`, catalog. Local `Ollama`; no hidden cloud keys; separate NexHigh Ollama
- **VPN**: catalog, tools, `parseProfile`, `plan`, `connect`, `disconnect`, `configure`, `status`; actual tunnel needs provider + permissions; NexHigh separate **Proton VPN**
- Downloads, media keys, media/PiP where page provides; Nexus `videos`, `snapshot`, `capture`, `reading`, `archive`
- Bookmarks, history, search, reading, notes, reminders
- Backup, sync, export/import, profiles
- Themes, zoom, focus, shield, privacy, firewall, cookies
- Developer tools, classroom, sheets, workspace tools, etc. inside Nexus when present + permitted

Only use Nexus tools on content/accounts/targets you are authorized to access. No offensive additions made. No hidden telemetry added. No credentials stored by `nx-nexus-embed`. Nexus itself may store its normal app data after user action.

## Firebase sign-in vs Nexus sign-in

NexHigh Firebase login signs into NexHigh. Nexus Google accounts/logins are separate inside Nexus. No fake signed-in state. Real Firebase setup remains `docs/CLOUD-IDENTITY.md`. Real Nexus account requirements remain inside Nexus.
