# Phase 5 — Release Verification Results

Run: `node scripts/release.js --skip-build && node scripts/verify-release.js`. The release version comes from `package.json` (currently 1.5.0).

**Current verification (NexHigh Fork 1.5.0):** four editions (student, teacher, developer, education); **33/33 release checks** (Ed25519 signature, metadata, SHA256SUMS, per-artifact size + SHA-256); `node scripts/nxh-cli.js check` → **37 tests passed, 0 failures**, all app/script JS parses, all index references resolve; headless Chrome shell checks → **25/25 default**, **31/31 student**, **34/34 teacher**, **29/29 developer** (`scripts/browser-check.js --edition …`). Phase 1 scan and the inherited `build/tools/test-*.js` suites are unchanged by this release. `make-deb --verify`, `ar`/`dpkg-deb` and an actual Debian/Ubuntu install are not available in this environment. Re-run after changes; counts are rechecked.

## Independent verification: **33/33 passed**

- Ed25519 signature valid against `release/PUBKEY.pem`
- `manifest.json` versioned; `arch=x86_64`; `alpine=3.22.7`; four editions (student/teacher/developer/education)
- `SHA256SUMS` present; per-artifact size + sha256 match
- artifacts present: 4 ISOs + 4 apkovl overlays

## Build reproducibility: **verified structurally**

`node scripts/check-reproducibility.js student` → two builds, identical SHA256. The recipe builder is deterministic for the same inputs; hashes change when any app/docs/helper input changes.

## SHA256 checksums

Authoritative per-build checksums are generated into `release/SHA256SUMS` and `build/bootable/SHA256SUMS`; verify with `node scripts/verify-release.js`. The published copies are the `SHA256SUMS` release asset and the digests GitHub shows for each asset.

A release document cannot list the final hash of an ISO that itself contains that document, so checksums live in the external manifest rather than being hand-copied into this page.

## Honest scope of verification
- Physical boot, USB flashing, real `apk`, and hardware detection are **NOT verified** here (see `HARDWARE-TEST-MATRIX.md`, `KNOWN-ISSUES.md`). QEMU is not installed in this environment, so no VM boot was re-run for 1.5.0; the earlier BIOS + UEFI boot record for the hybrid ISO is in `VM-BOOT-TEST.md`. A VM boot is not hardware verification in any case.
- Cross-platform `.exe`, `.msi`, `.deb`, `.AppImage`, `.Flatpak`, `.Snap`, `.apk`, app + game + media play aren't inferred from build outputs; no physical device + no code-signing trust is claimed.
- "Signed" = fork-local Ed25519 key, **not** a public trusted CA; no fabricated provenance.
