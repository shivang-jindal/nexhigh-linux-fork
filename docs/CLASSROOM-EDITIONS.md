# NexHigh Classroom — Student and Teacher editions

Two distinct editions share the same core OS and the same functionality for
the tools they include. They differ in **visual layout, colour, wallpaper and
curated tool set**. Select with `?edition=student` or `?edition=teacher`, or
build with `build/recipes/student.json` / `build/recipes/teacher.json`.

## Student

- Palette: calm blue / cyan (`--accent:#38bdf8`), soft rounded cards, dark blue 3D "Obsidian" wallpaper.
- Default interface layout: `hacker` (still switchable in Settings).
- Tools: learning lab, question bank, academic tools (calculator/statistics/converter), notes, paint, calendar, character map, magnifier, on-screen keyboard, sticky notes, search, disk usage, media, local AI, AI plugins, local workspace, drive sync, units, statistics, markdown/text/CSV/JSON tools, epoch conversion, timeline, handbook, terminal and troubleshooter.
- Excluded: teacher console and reports, host bridge, VPN/Proton, download-install, developer IDEs, offensive/security tooling and all other unrelated apps.

## Teacher

- Palette: warm plum / amber (`--accent:#f0abfc`), structured panels with amber headers, light 3D "Clarity" glass wallpaper.
- Default interface layout: `professional` (still switchable in Settings).
- Tools: everything a student gets, plus teacher console, class reports, session errors, class report generation, settings, task manager, code check and memory guard.
- Excluded: host bridge, VPN/Proton, download-install, developer IDEs, offensive/security tooling.

## Dark mode, wallpaper and Control Center

- Dark mode is the default professional theme in all editions. A **Theme**
  switch (Dark / Light) lives in **Control Center**, alongside high contrast,
  notification, layout, font size and density controls.
- `Monolith 3D` (`nexhigh-mono-3d.svg`) is a graphite/silver 3D wallpaper that
  suits both light and dark surfaces. It is the Developer default and is
  selectable in every edition.
- **Control Center** (`NX.apps.controlcenter`) is a new professional settings
  workspace inspired by SysPilot's clear card grid: header + version badge,
  labelled switches, notices, edition launcher (Student / Teacher /
  Developer), classroom connection status, service connections, privacy and
  permissions, data export/restore defaults, and an audit table. It is
  available in all three editions and opens from Settings → Control Center.

## CSS wiring

`app/css/edition-layouts.css` supplies the palette and element treatment for
`html[data-edition="student|teacher"]`. `app/css/ui-refine.css` adds detailed
spacing, focus, table, scrollbar, responsive and print refinements. Both are
loaded before `typography.css`, so the single Apple-style system font remains
global while colours and element shapes stay edition-specific. Saved layout
preferences in Settings still win over the edition default for a session.

## Command line

The terminal is included in both classroom editions. Useful commands:
`clihelp`, `calc`, `stats`, `convert`, `uiprefs`, `aiplugin`, `proton`,
`pkgget`, `edu`, `sys-monitor`. They run locally; nothing executes silently.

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
