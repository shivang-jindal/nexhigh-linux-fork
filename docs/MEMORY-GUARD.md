# Memory Guard — passive footprint reduction

**Honest limits first:** a browser page cannot force JavaScript garbage collection, cannot read the
host process table, and cannot free another tab's memory. This feature only reduces what NexHigh
itself retains, and it never deletes user files or artifact records passively.

## Passive behaviour (ON by default)
- **UI node caps** — toast notifications max 4, mascot notices max 3, notification history max 30.
  Verified: flooding 12 toasts leaves 4 nodes.
- **Cache caps** — bulky `nxh.store.*` cache keys are trimmed; the artifact store is capped at 40
  records (user-visible in the app). User VFS files are never touched.
- **Log trimming** — `/var/log/nx/sys` is kept to the last 200 lines when the tab becomes hidden.
- **Hidden-tab suspension** — adds `body.nx-idle`, which pauses all CSS animations while the tab is
  hidden, reducing paint work.
- **Heap watch** — samples real `performance.memory` every 5 s while visible. If usage passes 85% of
  the JS heap limit, it clears transient UI nodes and trims the log — never user data. If the API is
  unavailable, the app says so instead of inventing numbers.

## Controls
`Utilities → Memory Guard` shows real used/peak/limit heap, sample and prune counters, and toggles
for every passive behaviour. A manual **Prune now** action is confirmation-gated.

`Settings → System → Memory Guard` opens the same panel.
