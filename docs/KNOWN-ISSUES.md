# Known Issues

Honest limits; nothing here is presented as native capability.

## Verified in this environment
- Phase 1 matrix: 0 broken assets, 0 JS parse failures; 164 shim apps after edition filtering (173 registered at login), 680 shell commands, Kali 587 tool names.
- Phase 2: 3 editions + teacher recipe, shared core, separate configs, duplicates removed; 0 console errors.
- Phase 3: Educational Lab; synthetic data; local progress; teacher configs.
- Phase 4 verifiable subset: 32/32; browser VFS persistence + tree integrity; snapshots.
- Phase 5: signed manifest + SHA256 + reproducibility check (see RELEASE-VERIFICATION.md).
- 2026-12: `nxh-cli check` runs 29 node:test assertions with 0 failures; `scripts/browser-check.js` passes 25/25 shell + accessibility checks in headless Chrome.

## Limitations (not bugs; honest boundaries)
- **No actual boot verification** in this authoring environment (no QEMU, no physical USB). Structural ISO checks only.
- **No USB physical eject/wipe.** No `sync`-then-eject guarantee; use OS eject. No disk wiping.
- **No native `.exe`/`.msi`, Roblox, Steam, anti-cheat** inside Linux boot. `.exe`/`.msi` inspected, not executed. `.deb` not native on musl; proot `debian-compat.sh`. Windows GUI apps only via separate approved Windows Host Bridge.
- **No raw sockets / packet injection / GPU-OpenCL cracking / radio** in a browser. Real tools on booted Alpine need hardware + approval.
- **No forced browser GC.** Memory Guard is honest, not a guarantee.
- **No CORS bypass.** Heavy Download Manager honest about CORS/auth/file size.
- **No real passkeys without a server.** Local WebCrypto keys are not passkeys. Firebase sign-in needs user's own project + Authorized domains + provider + rules + network.
- **No bypass-proof kiosk.** Removing USB / rebooting returns to normal OS. No permanent Chromebook reflash; managed/ARM Chromebooks blocked.
- **No signed auto-update service.** Releases are signed manifests + SHA256 you verify manually; no over-the-air updater.
- **No offline-installed packages.** `apk` needs booted Alpine + network + approval.
- **Synthetic educational data is not real evidence.**

## Known technical notes
- PowerShell quoting in this Windows authoring env; build uses Node temp scripts.
- The original NexHigh project is untouched; this fork is separate.
- Git repository: `https://github.com/shivang-jindal/nexhigh-linux-fork`, branch `main`. The fork is committed and pushed there; the original project remains untouched.
