# NexHigh Classroom — Student and Teacher editions

Two distinct editions share the same core OS and the same functionality for
the tools they include. They differ in **visual layout, colour, wallpaper,
curated tool set and enforced policy**. Select with `?edition=student` or
`?edition=teacher` in the browser build, or build with
`build/recipes/student.json` / `build/recipes/teacher.json`.

An ISO built for a classroom edition is **locked to it**: `?edition=developer`
in the URL does not lift the policy (see `edition.js`). Removing the USB or
rebooting always ends the session — the kiosk is deliberately not a
bypass-proof OS lock.

## Editions at a glance

| Edition | Role | Focus | Host Bridge | Mode switch |
|---|---|---|---|---|
| `student` | Student | learning, notes, calculation, local AI | refused | refused |
| `teacher` | Teacher | classroom admin, reports, assessment, policy | refused | refused |
| `education` | Education | legacy combined classroom profile | refused | refused |
| `developer` | Developer | full workstation (security, dev suite, bridge) | available | available |
| root account in `developer` | Admin | full workstation + user management | available | available |

"Admin" is the root/admin account role inside the Developer edition, not a
separate download. An admin account does **not** silently turn a Student
kiosk into a workstation: classroom restrictions apply to the session, and
the way out is a bounded grant or leaving the edition.

## Student

- Palette: calm blue / cyan (`--accent:#38bdf8`), soft rounded cards, dark blue 3D "Obsidian" wallpaper.
- Default interface layout: `hacker` (still switchable in Settings).
- Tools: learning lab, question bank, academic tools (calculator/statistics/converter), notes, paint, calendar, character map, magnifier, on-screen keyboard, sticky notes, search, disk usage, media, local AI, AI plugins, local workspace, drive sync, units, statistics, markdown/text/CSV/JSON tools, epoch conversion, timeline, handbook, terminal, troubleshooter, Control Center and **Classroom Connection**.
- Focused dock: Classroom Connection, Notes, Calculator, Learning Lab, Question Bank, Files, Terminal, Control Center.
- Excluded: teacher console and reports, host bridge, VPN/Proton, download-install, developer IDEs, offensive/security tooling and all other unrelated apps.
- Restrictions are enforced by the OS code path (below), explained on screen ("Why?" in Classroom Connection), and reversible with a teacher access code.

## Teacher

- Palette: warm plum / amber (`--accent:#f0abfc`), structured panels with amber headers, light 3D "Clarity" glass wallpaper.
- Default interface layout: `professional` (still switchable in Settings).
- Tools: everything a student gets, plus teacher console, class reports, session errors, class report generation, settings, task manager, code check and memory guard.
- **Classroom Connection** adds the teacher view:
  - **Class roster** from the local classroom server (`scripts/nx-classroom.js`) or the last cached answer, clearly labelled. If the server is not running, no students are invented.
  - **Lesson launcher** for ready-made lessons (maths, science, reading, a 20-minute quiz from the local question bank).
  - **Assignment notes** written to the local VFS (`/home/nexhigh/assignments/`) with manual distribution. The classroom server reports status only; there is no push channel and the app does not pretend there is one.
  - **Policy controls** that mint bounded access codes for specific tools and minutes.
- Excluded: host bridge, VPN/Proton, download-install, developer IDEs, offensive/security tooling.

## How restrictions are enforced

The policy matrix lives in `app/js/edition-policy.js` and is checked at every
real entry point, never only in the UI:

1. **`NX.open`** — every app launch goes through it; a restricted app gets an
   explanation dialog with Request access / Enter access code.
2. **`nxsh` command dispatch** (`terminal.js runCmd`) — a hidden tool cannot be
   typed into the shell. Session-control commands (`mode`, `root`, `bridge`,
   `host`, …), curated-out apps and Kali security tool names are refused with
   the reason.
3. **Host Bridge** (`hostbridge.js`) — `setToken`, `probe`, `exec`,
   `downloadInstall`, `launch`, and the `host`/`bridge` commands refuse in
   classroom editions.
4. **Operating mode** (`modes.js`) — a classroom edition cannot switch to a
   less restricted mode.
5. **App registry** (`edition.js`) — curated-out apps are removed from
   `NX.apps` (the full registry is kept as `NX.appRegistrySnapshot` so the
   explanation and a grant can still find them).

## Bounded access codes

A teacher creates a code in Classroom Connection → Policy controls. The
student applies it in Classroom Connection → Access codes.

```
NXG1.<base64url payload>.<8-hex checksum>
payload = { v:1, items:["app:codeeditor","cmd:nmap","bridge:host"], label, by, iat, exp }
```

- Items are namespaced (`app:`, `cmd:`, `bridge:`, `mode:`), max 12.
- Grants expire automatically (5 minutes to 8 hours) and can be revoked.
- The checksum detects typos and damage. It is **not** a secret signature: a
  determined student with the source can forge one. This is a classroom
  management aid, not a security boundary, matching the honest kiosk limit.

## Classroom server (LAN only)

`node scripts/nx-classroom.js --code CLASS01 --port 4321`

- Endpoints: `/ping`, `/join`, `/event`, `/roster`, `/leave`.
- Reports consenting students' session status events only. No screen,
  keystroke or clipboard endpoints exist.
- Students see a banner while sharing and can leave at any time.
- Do not expose the plain HTTP port to the internet; put it behind your own
  TLS reverse proxy for remote classes.

## Control Center, dark mode and wallpaper

- Dark mode is the default professional theme in all editions. A **Theme**
  switch (Dark / Light) lives in **Control Center**, alongside high contrast,
  notification, layout, font size and density controls.
- `Monolith 3D` (`nexhigh-mono-3d.svg`) is a graphite/silver 3D wallpaper that
  suits both light and dark surfaces. It is the Developer default and is
  selectable in every edition.
- **Control Center** (`NX.apps.controlcenter`) is the professional settings
  workspace: header + version badge, labelled switches, notices, edition
  launcher, classroom connection status, service connections, privacy and
  permissions, data export/restore defaults, and an audit table. In a
  classroom edition the edition launcher explains that the edition is managed
  instead of silently switching.

## CSS wiring

`app/css/edition-layouts.css` supplies the palette and element treatment for
`html[data-edition="student|teacher"]`. `app/css/ui-refine.css` adds detailed
spacing, focus, table, scrollbar, responsive and print refinements. Both are
loaded before `typography.css`, so the single Apple-style system font remains
global while colours and element shapes stay edition-specific. Saved layout
preferences in Settings still win over the edition default for a session.

## Command line

The terminal is included in both classroom editions. Useful commands:
`clihelp`, `calc`, `stats`, `convert`, `uiprefs`, `aiplugin`, `edu`,
`qbank`, `classroom`, `sys-monitor`. Restricted commands print why they were
refused. Nothing executes silently.

## Local AI

- Preferred everyday model: `qwen2.5:3b` (~3 GB class), configured in
  `OLLAMA_MODEL` and preferred by the in-OS assistant, with honest fallback to
  any actually pulled model (the test host had `qwen3:4b`).
- Service: `scripts/nx-ai-assistant.js` on port 11435, Ollama API on 11434,
  RAM allocation default 3072 MB in `build/configs/ollama-env.sh`.
- Pulling `qwen2.5:3b` over this host's network did not complete in the test
  window; the model is a preference, not a claim that it is installed. Run
  `ollama pull qwen2.5:3b` on the Ollama host to install it.
- Plugins: `/calc`, `/stats`, `/convert`, `/code`, `/sys` — all local, no cloud.
  Small coding intelligence reports secrets, risky APIs, debug code, unused
  names and a health score; it is a heuristic, not a compiler.

## Developer integration — SaaS Projects

Developer edition includes **SaaS Projects** (`NX.apps.saasprojects`). The
verified web build of `E:/Downloads/SaaS projects/More/syspilot` is staged at
`app/saas/syspilot/index.html`, with its hashed assets copied to `app/assets`
so Vite's absolute `/assets/...` references resolve from the OS origin. The app
opens it in the real embedded browser and shows build details.

Honest limits: this is SysPilot's **static web build**. Native Tauri IPC
(database, OS APIs, elevated actions) is unavailable inside a browser tab, so
those features report errors. No Firebase account, cloud provider or default
credential is preconfigured. The external source path is host-only and is not
readable from the browser.

## Universal app frame

`app/js/app-frame.js` wraps standalone-mounted apps with a draggable header and
a working close button. Apps opened normally through `NX.open` keep the window
manager's titlebar and are not double-framed. This prevents full-screen test or
kiosk mounts from trapping the user.

## Proton VPN (standalone app)

Proton VPN is its **own app** (`NX.apps.protonvpn`) with three clean tabs:
Connect, Manual setup and Setup guide. It is **not** embedded in Nexus Console.
Proton CLI is not installed on the test host; `proton status|setup|detect`
reports the real detected state and official installation routes.

Manual setup accepts a profile name, protocol (WireGuard/OpenVPN), endpoint,
port, username, password, public key, private key, DNS, MTU and notes. It
generates and can download a `.conf`/`.ovpn` locally. Secrets stay in memory
only: they are never written to storage, never uploaded, never embedded in the
downloaded config (the password is not included), and are cleared by the Clear
Secrets button or when the app closes.

The browser cannot raise a tunnel; real connections require the official
client, a Proton account and user approval through the Host Bridge. No tunnel
or kill switch is faked.

## Verification

- `node scripts/nxh-cli.js check` runs the edition-matrix and edition-policy
  tests in `tests/app-editions.test.js` (matrix coverage, app/command/bridge/
  mode refusal, access-code round trip, expiry, tamper rejection, grant scope,
  dock/config consistency, baked-edition lock).
- `node scripts/browser-check.js --edition student|teacher|developer` boots
  the real shell in headless Chrome and checks the edition is applied, the
  restricted registry, nxsh/bridge refusal, the NX.open explanation and the
  Classroom Connection panel.
