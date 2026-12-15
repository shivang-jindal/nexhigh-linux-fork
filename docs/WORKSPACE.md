# Workspace — wallpapers, Settings, Run and shell features

## Wallpapers (10 built-in, offline SVG)
`Aurora`, `Grid`, `Sunset`, `Nebula`, `Forest`, `Mono`, `Circuit`, `Matrix`, `Violet`, `Crimson`. Stored in `app/assets/wallpapers/`, managed
by `NX.wallpapers`. Pick one in **Settings → Personalization** or **right-click desktop →
Personalize…**. The choice is saved in the profile via `--nx-wallpaper`. The old central "N"
watermark was removed from the Aurora wallpaper.

## Full Settings app
The dock's Settings icon now opens a Windows-style control panel with 8 sections:
**System, Personalization, Apps, Accounts, Privacy & security, Sound, Storage & ejection, About**.
It includes the wallpaper gallery, theme picker, launchable app list, consent toggles, shim volume,
account actions and honest storage limits.

## Desktop right-click
Refresh, Personalize…, Run…, Notification centre, Open terminal, Task Manager, Files, Dev Studio,
Switch user…, Log out….

## Run dialog (Alt+R)
Search all 97 shim apps by name and launch one. It also executes real shim executables:
- `.nxapp` — a JSON manifest in `/usr/bin` that launches a named shim app (8 are preinstalled)
- `.html` / `.js` — sandboxed iframe execution with explicit approval

**Native `.exe` files, Roblox and Steam games cannot run here.** A browser shim has no Windows
kernel, GPU driver stack or game runtime. The Run dialog states this before you execute anything;
nothing is downloaded or launched automatically.

## Notification centre
Mascot notices are recorded and can be reviewed or cleared from the panel or the desktop menu.

## Window snapping
`Alt + ←` / `Alt + →` snaps the focused window to the left or right half (toggle in Settings →
System). Double-click a title bar to maximise.
