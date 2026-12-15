# Phase 5 — Release Verification Results

Run: `RELEASE_VERSION=1.3.0 node scripts/release.js && node scripts/verify-release.js`. (PowerShell: `$env:RELEASE_VERSION='1.3.0'; node scripts/release.js; node scripts/verify-release.js`.)

**Current incremental verification on NexHigh Fork 1.3.0:** full **student + developer + education** rebuild; **27/27 release checks**; **32/32 Phase 4 reliability checks**; Phase 1 scan `apps=160`, `parseFail=0`, `broken=0`, `kali=567`; inherited `build/tools/test-*.js`, generated checks, syntax scan, `make-deb --verify`; pure-Node `.deb` `ar` / `control.tar.gz` / `data.tar.gz` checks; `tar -tzf` nested payload checks where available; `ar` + `dpkg-deb` + actual Debian/Ubuntu install not available in this environment. Re-run after changes; counts are rechecked.

## Independent verification: **27/27 passed**

- Ed25519 signature valid against `release/PUBKEY.pem`
- `manifest.json` versioned; `arch=x86_64`; `alpine=3.22.7`; three editions (student/developer/education)
- `SHA256SUMS` present; per-artifact size + sha256 match
- artifacts present: 3 ISOs + 3 apkovl overlays

## Build reproducibility: **verified**

`node scripts/check-reproducibility.js student` → two builds, identical SHA256. Also re-running `release.js` reproduces identical artifact hashes with a preserved keypair.

## SHA256 checksums

Authoritative per-build checksums are generated into `release/SHA256SUMS`; verify with `node scripts/verify-release.js`.

A release document cannot list the final hash of an ISO that itself contains that document, so checksums live in the external signed release manifest rather than being hand-copied into this page.

Hashes change if any app/docs/helper input changes; re-run `release.js`. Independent re-verification does not require trusting this document - recompute SHA256 and check the Ed25519 signature.

## Honest scope of verification
- Physical boot, USB flashing, real `apk`, and hardware detection are **NOT verified** here (see `HARDWARE-TEST-MATRIX.md`, `KNOWN-ISSUES.md`). Cross-platform `.exe`, `.msi`, `.deb`, `.AppImage`, `.Flatpak`, `.Snap`, `.apk`, app + game + media play aren't inferred from build outputs; a Windows launch attempt was blocked by **Application Control policy**; `ar` + `dpkg-deb` + actual Debian/Ubuntu install weren't available; no physical device + no code-signing trust is claimed.
- "Signed" = fork-local Ed25519 key, **not** a public trusted CA; no fabricated provenance.
- Phase 1 + Phase 4 verifiable checks pass; no unverified security claims.
