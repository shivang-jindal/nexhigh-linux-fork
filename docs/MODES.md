# Four operating modes / editions

| Mode | ISO recipe | What is available |
|---|---|---|
| **Normal** | `normal` | Everyday tools. Developer tools are hidden until a root-level policy upgrade is approved. Student/teacher tools hidden. |
| **Developer** | `developer` | All tools, NexHigh Code Editor, host bridges, package installers, live Linux bridges. |
| **Student** | `student` | Kiosk focus: only Education tools + basic Utilities. A visible banner says how to exit. |
| **Teacher** | `teacher` | Teacher Console, class reports and system tools; no student restrictions. |

Also available: `education` (student+teacher combined), `quiet` and `redteam`.

Switch with `nxsh: mode <name>` or edit the recipe. Changing to Developer from Normal requires an
explicit root policy approval dialog. Mode is stored per browser profile.

In a classroom edition (Student / Teacher / Education) the mode is fixed by the edition:
`mode <less-restricted>` is refused by the edition policy, and a baked classroom ISO ignores
`?edition=` overrides. See `docs/CLASSROOM-EDITIONS.md`.

## Student kiosk — honest boundary
The Student edition hides non-classroom apps and shows a persistent banner. **It is not a
bypass-proof OS lock.** Removing the USB drive or rebooting returns the machine to its normal OS —
that escape is intentional so nobody is trapped. Managed Chromebooks generally cannot be permanently
reflashed; use the shim in a Chrome tab there.

## Remote student ↔ teacher
`Education → Teacher Console` accepts any URL, including an `https://` address of a teacher-run
server. To connect from different locations, host `scripts/nx-classroom.js` behind your own TLS
reverse proxy and give students the URL + class code. There is no built-in public relay and no
automatic transmission; students explicitly consent and see a banner. Do not expose the plain HTTP
port to the internet.

## NexHigh Code Editor
`Developer Lab → NexHigh Code Editor` — a VS Code-style editor with activity bar, VFS explorer, tabs,
line numbers, syntax colours (green/blue/purple), a red Problems panel with real JS parse errors,
save/new/download, and sandboxed Run. No plugins. Black + phosphor-green theme.

## Session autosave / continue where you left off
ON by default. Every 20 seconds the OS saves mode, wallpaper, theme and open app ids locally; on next
load it restores them (sessions older than 30 days are ignored). Toggle with
`nxsh: session on|off`. Nothing is uploaded.

## Edition previews
Student Mode and Teacher Console each show a built-in SVG preview of their edition UI
(`app/assets/previews/student.svg`, `teacher.svg`) so you can see what differs before switching.
All application interiors use pure black backgrounds with phosphor-green text; the only non-black
area is external content inside the embedded browser iframe, which a page cannot restyle.
