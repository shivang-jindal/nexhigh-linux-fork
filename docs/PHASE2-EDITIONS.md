# Phase 2 — Edition Consolidation

Three maintainable editions on a shared core. No duplicated applications; no unnecessary assets.

## Editions

| Edition | Mode | Kiosk | Scope |
|---|---|---|---|
| **Student** | `student` | yes | learning + everyday offline tools only; no host bridge, no developer, no offensive; Educational Lab |
| **Developer** | `developer` | no | full suite + bridges/packages + Educational Lab |
| **Education** | `education` | no | classroom teacher+student + offline learning lab; no host bridge / no offensive |

## Shared core
- `app/` shared by all editions.
- Single app registry; edition filtering in `app/js/edition.js`.
- 8 suites preserved; `tool` command preserved; compact dock.
- No app removed from source; edition filtering only hides inapplicable apps.

## Edition-specific configuration (separate)
- `app/js/edition-configs.js` — per-edition `mode`, `categories`, `allow`, `deny`, theme, wallpaper.
- `build/recipes/{student,developer,education}.json` — per-edition ISO metadata, hostname, banner, mode, motd, os-release.
- Original 7 recipes reduced to exactly these 3 in this fork.

## Duplicates removed
- `settings2` alias removed; `nexuslauncher` removed (replaced by Nexus host-bridge launch); edition `deny` lists; hub member filtering removes dangling references.
