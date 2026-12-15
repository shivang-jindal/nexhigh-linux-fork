# User control, dev tools, downloads & storage — read this first

This document explains exactly what the shim can and cannot do. Nothing here is simulated.

## 1. One shape, one brand, one palette
- **Rectangular design:** `app/css/rect.css` forces square corners on every panel, button, tile and
  tab. There are no rounded/pill shapes.
- **Common logo:** a single square "N" brand mark (`NX.brandHTML()`) is used in the top bar, start
  menu, boot screen, login screen and favicon.
- **Common colour scheme:** all 87 app logos use the same phosphor-green tone on identical square
  tiles. Distinct glyphs remain for identification; colour no longer fragments the UI.

## 2. You decide what happens
`NX.decide()` shows an explicit modal with named choices. There is no default action, no
auto-confirm, and clicking the backdrop does not dismiss a decision.

Persisted policy (`NX.policy`, editable in **Settings**):

| Setting | Default | Meaning |
|---|---|---|
| Ask before every download | ON | You read the limits before any file is saved |
| Ask before running code / tools | ON | Nothing executes until you choose Proceed |
| Ask before sync or reset | ON | Export/import/reset always require confirmation |
| Allow sandboxed JS in Dev Studio | ON | Runs in a frame with no network and no page access |
| Allow Host Bridge | **OFF** | Only whitelisted host binaries, launched one at a time by you |

## 3. Dev Studio (VS Code-style)
`Utilities → Dev Studio` (also pinned in the dock):
- real VFS file tree (`/home`, `/etc`, `/tmp`, `/var/log/nx`)
- editor tabs, line numbers, syntax highlighting for JS/JSON/HTML/CSS
- **Save** writes back to the VFS; **New** creates a file under a chosen path
- **Download** saves a file through the consent flow
- **Run JS** executes your code in a `<iframe sandbox="allow-scripts">` — no network, no access to
  this page, no file access. Console output is captured to the panel.
- Honest caveat: a deliberate infinite loop can still stall the tab; press **Stop** (or close the
  tab) to recover. There is no true process-level timeout in a browser.

## 4. Downloads & execution limits (shown before every download)
- **Can run here:** JavaScript, HTML, CSS, JSON, text — inside this browser tab or Dev Studio's
  sandbox.
- **Cannot run here:** native Windows `.exe` files. A browser page cannot execute them; they are
  inert data. Downloading an `.exe` does not make it runnable in the shim.
- **Host binaries:** only through the optional Host Bridge, only from its explicit whitelist, only
  if you turn "Allow Host Bridge" ON, and only if you approve each individual launch.
- **Data that can sync:** only the NexHigh profile — settings, VFS files, notes, reports and account
  records stored in this browser. Sync happens only when you manually export/import a profile file.
- **Nothing** is uploaded automatically. No email, no telemetry, no background transmission.

## 5. Storage, pen-drive ejection & reset — the honest truth
A browser page **cannot** detect physical USB removal and **cannot** wipe a pen drive. Any UI that
claimed to do so would be lying. What actually exists:

- **Export profile** (Settings → Storage & Ejection): saves your whole NexHigh profile to a
  `.nxhprofile` file. Save it onto the boot drive yourself **while it is still mounted**, then eject
  normally. On the next boot, **Import** it.
- **Import profile**: you pick the file and explicitly approve replacement of matching keys.
- **Reset workspace to defaults**: requires typing `RESET`. It clears **only NexHigh localStorage
  keys in this browser**. It never touches the host OS, other browser profiles, or any pen drive.
- **Logout decision**: logging out shows Stop / Proceed / Export first / Reset… so you choose what
  happens. The top-right **user button** opens a password-protected account switcher.
- **Optional host helper** `scripts/nx-persist.js`: an operator can explicitly run
  `list`, `export` or `reset`. It refuses drive roots, requires `--confirm CLEAR-PROFILE`, only
  removes recognised profile files inside a named NexHigh/profile directory, never recurses into
  unknown subdirectories, and never runs automatically.

If storage is insufficient, export fails honestly with a browser quota message; nothing is silently
discarded. There is no automatic "wipe everything to default if sync fails" — that would be
destructive and dangerous, so it is intentionally not implemented.

## 6. Task Manager
`Utilities → Task Manager` shows **real browser-observable** data: open NexHigh windows, logical CPU
threads, device memory, JS heap, network state, session uptime and measured frame rate. "End task"
closes a window. There is no kernel process table in a browser, so no fake PIDs are invented.
