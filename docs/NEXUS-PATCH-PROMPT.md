# Prompt to give another AI — patch the bundled Nexus for CDP embedding

**Scope: x86-64 Windows ONLY. Do not build ARM. Do not change boot targets.**

Copy/paste everything between the lines to the other AI:

---

You are working on the Nexus Browser (Electron/Chromium) source at:
`E:\Downloads\SaaS projects\nexus-browser`

A built copy is bundled at:
`E:\Downloads\NexHigh-Linux\browser\nexus`

GOAL: Allow the REAL Nexus UI to be rendered inside another application's canvas via the Chrome DevTools Protocol (CDP), by adding a clearly-labeled, explicit opt-in that opens a local remote-debugging port. This is the standard Playwright-over-CDP integration path.

BACKGROUND — what already exists:
- `packages/main/src/services/hardening.ts` has `lockCommandLine()`.
- It already returns early when `process.env.NEXUS_E2E === "1"` (a narrow test-harness hole).
- The compiled `app.asar` contains the same early return, but launching the packaged app with
  `NEXUS_E2E=1 --remote-debugging-port=9333` did NOT open port 9333 (verified: connection refused).
- `packages/main/src/index.ts` also contains a separate argv check that calls `app.exit(2)` when banned flags are seen.
- The built `dist/main/index.cjs` has its own stricter argv check with the message
  `[hardening] refusing to start: --remote-debugging-port would expose the main process`.

WHAT I NEED YOU TO DO:
1. Inspect all three hardening locations (source hardening.ts, source index.ts, built dist/main/index.cjs, and the app.asar copy) and make the opt-in UNIFORM and FUNCTIONAL.
2. Add a NEW explicit opt-in environment variable, e.g. `NEXHIGH_EMBED=1`, that:
   - is off by default (normal users are unaffected),
   - when set, returns early from ALL blocking checks in every location,
   - explicitly calls `app.commandLine.appendSwitch("remote-debugging-port", "<port>")` with the port read from `process.env.NEXHIGH_EMBED_PORT` (default 9333),
   - logs a loud, unmistakable warning: `[NexHigh embed] remote debugging ENABLED on 127.0.0.1:<port> — only do this in a trusted local environment`.
   - Binds the debug endpoint to loopback only (`--remote-debugging-address=127.0.0.1`).
3. Keep the existing `NEXUS_E2E` behavior intact — do not break the test suite.
4. Do NOT weaken any other hardening (vault key handling, webContents hardening, integrity checking, permission system). The ONLY change is the new opt-in debug port.
5. Update `npm run build` output so `electron-builder` repackages the app with the patched code.
6. VERIFY by:
   - launching `Nexus.exe` with `NEXHIGH_EMBED=1 NEXHIGH_EMBED_PORT=9333`,
   - confirming `http://127.0.0.1:9333/json/version` returns valid CDP JSON,
   - confirming a Playwright `chromium.connectOverCDP("http://127.0.0.1:9333")` can attach,
   - confirming `page.screenshot()` produces a real JPEG frame of the Nexus UI,
   - confirming that WITHOUT the env var the port is NOT open and normal launch is unchanged.
7. Tell me the exact commands/env needed to launch the patched build, and any caveat about whether the Nexus window renders correctly over CDP.

SECURITY CONTEXT (be honest in your reply): This opt-in deliberately weakens one protection. It is acceptable here because (a) it is user-initiated, (b) bound to loopback only, (c) logged loudly, (d) off by default. Note explicitly if you believe the built app still cannot be embedded cleanly even after the patch.

---

## Notes for you (not part of the prompt)
- I already have an Embedded Browser app working via Playwright + Edge; this patch is specifically to swap in the real Nexus UI.
- If the other AI reports that Electron windows cannot render into a foreign canvas over CDP, accept that as the honest limit — do not keep forcing it.
- The bridge file to drive it is `scripts/nx-browser.js`; it currently launches Edge. It can be changed to `connectOverCDP` once the port works.
