# Game Lab — offline games and the honest Roblox answer

## What actually runs here (real)
`Game Lab` is a new suite in the dock and home screen. It contains:

### Game Arcade (4 real games)
- **Snake** — canvas game, arrow keys / WASD, food, score, pause
- **2048** — real merge logic, score, spawn, lose detection, arrow keys / WASD
- **Minesweeper** — 9×9 field, 10 mines, right-click flags, flood reveal
- **Breakout** — canvas paddle/brick game, mouse or arrow keys

All are implemented locally with real game logic, no network, no emulation. Verified: a scripted
2048 session produced a real score of 180.

### Game Library
Imports HTML/JS game files into the shim VFS (`/home/nexhigh/games`) and launches them in a
sandboxed frame. Every import and launch requires your explicit approval.

## Roblox and native games — the honest answer
**Roblox, Steam titles and any `.exe` cannot run from this shim, on the pen drive or otherwise.**

Reasons:
- They need a Windows (or native Linux) kernel, a GPU driver stack and DirectX/OpenGL — a browser
  page has none of these.
- Roblox also needs its online servers and a full native client.
- The live ISO boots a browser-based environment; it is not Windows and cannot execute PE binaries.

Anything claiming to run Roblox here would be a simulation, which this project does not ship. The
Game Library says this explicitly in the UI before you import anything.

## What "games from the pen drive" actually means here
You can store browser-compatible HTML5 games in the VFS and launch them offline. If you want them
to persist across reboots, export your profile to the pen drive while it is mounted (Settings →
Storage & Ejection) and import it on the next boot. No files are downloaded or executed automatically.
