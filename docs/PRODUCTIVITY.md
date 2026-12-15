# Productivity tools — Calculator Pro, Calendar & World Clock, Recycle Bin, Disk Usage

Four more real tools added inside **Utilities**.

## Calculator Pro
Safe expression evaluator built from a tokenizer + shunting-yard algorithm — **no `eval()`**.
Supports `+ - * / ^ %`, parentheses, constants `pi`/`e` and 17 functions (`sqrt`, `abs`, `sin`,
`cos`, `tan`, `log`, `ln`, `exp`, `round`, `floor`, `ceil`, `sign`, `pow`, `min`, `max`, `hypot`).
Unary minus is folded correctly, so `sqrt(16)+abs(-3)` = 7. `nxsh: calc <expression>`

## Calendar & World Clock
Real month grid (Monday-first) for any month, with per-day notes saved to `/home/nexhigh/calendar.json`
in the VFS. World clock uses `Intl.DateTimeFormat` for 7 real IANA time zones, updating live.

## Recycle Bin
Real VFS trash at `/home/nexhigh/.trash`. Move files in, restore them to the original home folder, or
delete permanently with confirmation. `nxsh: trash <file>`

## Disk Usage
Real recursive walk of the VFS with per-path byte sizes and proportional bars — reads the actual
stored data, not estimates.

## All 8 built-in selftests pass.
