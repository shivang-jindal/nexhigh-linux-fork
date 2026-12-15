# Phase 5 — Release Engineering

## Signed release manifests
`node scripts/release.js` builds all 3 editions and emits `release/`:
- `manifest.json` — versioned metadata + artifact list (name, edition, kind, size, sha256)
- `manifest.json.sig` — **Ed25519** signature over `manifest.json`
- `PUBKEY.pem` — public key for independent verification
- `keys/ed25519-private.pem` — private key, **not** part of shipped artifacts; preserve securely for real releases
- `SHA256SUMS` — `sha256sum`-compatible
- `metadata.json`, `VERSION`, `CHANGELOG.md`, `artifacts/`

Signing uses Node `crypto.sign(null, …, 'ed25519')`. No external CA is claimed. A self-check runs at build; **independent** verification is `node scripts/verify-release.js`.

## SHA256 verification
- Per-artifact `sha256` in manifest; `SHA256SUMS`; verifier recomputes and compares.
- `node scripts/verify-release.js [release-dir]`.

## Versioned ISO metadata
`metadata.json` + per-artifact edition; `VERSION`; `name`, `version`, `arch=x86_64`, `alpine=3.22.7`, `editions`, `builtAt`, `format`, `reproducible`, `signed`.

## Build reproducibility
Verified: building `student` twice produces identical SHA256. Deterministic overlay; patched region only; base ISO unchanged. Re-verify with `node scripts/check-reproducibility.js`.

## Release changelogs
`docs/CHANGELOG.md` + `release/CHANGELOG.md`.

## Hardware compatibility + known issues
`docs/HARDWARE-COMPATIBILITY.md`, `docs/HARDWARE-TEST-MATRIX.md`, `docs/KNOWN-ISSUES.md`.

## Honest limits
- "Signed" = Ed25519 with a fork-local key, **not** a public trusted CA / not reproducible-by-third-party-from-source unless source + key are provided. No fabricated provenance.
- Physical boot, USB flashing, real `apk`, hardware detection **not** verified in this authoring environment; matrix marks NOT-VERIFIED.
- No signed auto-update service; manual verification.
