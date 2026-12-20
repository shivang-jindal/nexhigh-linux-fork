# Boot performance

The browser workstation loads **161 script files at startup** (about **1.47 MB** of decoded
JavaScript). This page records what was measured, what changed and what the honest limits are.

## What was measured

Method: headless Chrome driven over the DevTools protocol against the local dev server
(`node scripts/nxh-cli.js serve`) on the Windows authoring host. "login screen" is
`performance.now()` when the login screen became visible; `bootStartedAt` is marked when
`app/js/boot.js` runs (the point the boot animation timer starts). Two runs per variant,
cold profile each run.

| variant | boot.js at | login screen at | DOMContentLoaded |
|---|---|---|---|
| before (all scripts blocking) | 644 ms / 803 ms | 6028 ms / 5992 ms | 667 ms / 819 ms |
| after (95 modules deferred) | 537 ms / 393 ms | 5736 ms / 5601 ms | 552 ms / 413 ms |

- Parser-blocking scripts: **160 → 66** (95 now load off the critical path, plus the loader).
- `boot.js` starts on average ~260 ms earlier; the login screen appears ~340 ms earlier.
- A CDP CPU profile of the first 2.2 s showed **~41 ms of main-thread JavaScript** (297 ms of
  samples, 256 ms idle). Script *execution* is cheap; request count and the fixed boot
  animation dominate. That is why the end-to-end gain is hundreds of milliseconds, not seconds.
- `DOMContentLoaded` and resource durations were also recorded. Treat the sum of resource
  `duration` values as misleading: it includes HTTP queueing (160 requests over 6 connections),
  not script time.

## What changed

`app/index.html` marks app modules and the app-only tail as
`<script type="text/nx-arsenal" src="…">`. The browser does not execute or fetch those tags.
`app/js/arsenal-loader.js` (the last blocking script) inserts them with `async = false`:
downloads run in parallel, execution keeps the original document order.

The login hand-off in `app/js/boot.js` waits for `NX.arsenalReady`, so **every app is
registered before the desktop appears**. The eager and lazy registries were compared in a
headless browser session and are identical: 173 apps at login, 164 after edition filtering,
with the same metadata and mount wrappers. `NX.arsenal` exposes `{ total, loaded, failed,
ms }` for diagnostics and the boot log prints the result.

## Honest limits

- Timings are from one host (Windows, Chrome headless, local Node server). The live ISO serves
  files from disk, where request overhead is lower; slow machines benefit more from the split
  because the boot animation overlaps module loading.
- The boot animation itself (~5.2 s: 1.4 s logo + 1.9 s emblem + 11 real checks + hand-off) is
  unchanged and still dominates time to login. It is a designed part of the experience.
- If a module fails to load, the desktop still appears (degraded) and the boot log shows a
  warning; nothing is silently reported as OK.
