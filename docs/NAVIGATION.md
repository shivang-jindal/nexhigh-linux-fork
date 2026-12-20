# Navigation — grouped suites

The individual tools are consolidated into **8 clearly-named suites**, so the dock and home
screen stay clean. Every tool is still reachable — nothing was removed.

## Dock (14 buttons)
`nxsh Terminal` · `Embedded Browser` · `Security Lab` · `Network Lab` · `Forensics Lab` ·
`Investigation Lab` · `Utilities` · `Developer Lab` · `Education` · `Game Lab` ·
`Dev Studio` · `Files` · `Settings` · `Show applications`

## The 8 suites

| Suite | Icon | What's inside |
|---|---|---|
| **Security Lab** | 🔐 | hashing, encryption, keys, passwords, encoding |
| **Network Lab** | 🌐 | recon, web, DNS, packets, risk analysis |
| **Forensics Lab** | 🔬 | files, disks, images, packets, binaries |
| **Investigation Lab** | 🕵️ | evidence, timelines, IOC, reports |
| **Education** | 🛡️ | student mode, teacher console, question bank, class reports, learning lab |
| **Developer Lab** | 💻 | dev hub, DEB inspector, semver, Dev Studio, host bridge, packages |
| **Game Lab** | 🎲 | offline games and the HTML5 game library |
| **Utilities** | 🛠️ | system, browser, files, reports, settings, media, storage |

The live member lists are in `app/js/hubs.js` (`NX.hubs`); hub tabs mount lazily, only when first opened.

## How to find a tool
1. **Dock / home screen** → click the suite whose name matches what you need (e.g. "Network Lab" for recon).
2. **Inside a suite** → tabs list every tool; type in the filter box to find one by name.
3. **Start menu** (Alt+A) → groups everything by original category for granular access.
4. **Terminal** → `tool <name>` or the specific commands (`nxmap`, `hashcat`, etc.).

## Keyboard and screen-reader navigation
- **Alt+A** opens the start menu; type to filter, **ArrowDown/ArrowUp** move through results,
  **Enter** opens, **Escape** closes and returns focus to the ARSENAL button.
- **Desktop icons** are buttons: **Tab** to them, **Enter/Space** opens, arrow keys move between icons.
- **Dock** buttons are labelled; **Tab** moves through them.
- **Context menus** (right-click or keyboard) support **ArrowUp/Down**, **Home/End**, **Enter** and
  **Escape** (which restores focus).
- **Windows** are labelled dialogs: focus moves into a window when it opens, and closing or
  minimizing it hands focus back to the opener or the next window. **Alt+W** closes,
  **Alt+M** minimizes, **Alt+Enter** maximizes/restores the focused window.
- **Quick settings** (tray button) is a dialog: **Escape** closes it and returns focus to the tray.
- **Settings** uses a tab list: **ArrowUp/Down** (and Home/End) switch sections.
