# Virtual desks, split screen and layout polish

## Virtual desks
Four desks are available. Windows belong to the desk they were created on and hide when you switch.
- `Alt+1` … `Alt+4` — go to a desk
- `Alt+`` ` `` — cycle desks
- Top-bar **D1** button — click to cycle
`NX.desks` exposes `switchTo`, `move`, `snap` and `split`.

## Split screen
Every window title bar now has **L**, **R** and **S** buttons:
- **L / R** — snap the window to the left or right half
- **S** — split the two most recent windows on the current desk left/right
Keyboard: `Alt+Left/Right/Up/Down` snap the focused window; `Alt+T` tiles two windows.
Window controls: `Alt+W` closes, `Alt+M` minimizes, `Alt+Enter` maximizes/restores the focused window.
Snapped windows show a green outline. Drag or resize still works normally.

## Layout polish
`css/layout.css` is loaded last and gives all apps consistent spacing, padding, typography, focus
rings, scrollbars, buttons, inputs, tabs and card borders while keeping pure-black backgrounds and
phosphor-green text. Square corners are preserved everywhere.
