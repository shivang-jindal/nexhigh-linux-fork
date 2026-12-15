# NexHigh Linux Fork — NexHigh Linux 2.0 (Phases 1–5)

Separate fork. The original `E:\Downloads\NexHigh-Linux` is untouched. No git repo; nothing committed/pushed.
Honesty-first, offline-first, x86-64 Alpine Linux 3.22.7. No fabricated native capability; no simulations labeled real.

## Three editions (reproducible, signed, SHA256)

- **student** — kiosk classroom + Educational Lab
- **developer** — full developer workstation + Educational Lab
- **education** — teacher/student classroom + Educational Lab

Shared core `app/`; separate `app/js/edition-configs.js` + `build/recipes/*.json`.

## Build

```
node build/tools/iso-recipe.js student|developer|education
```

## Phase reports

1. `docs/PHASE1-FUNCTIONALITY-MATRIX.md` + `node scripts/phase1-audit.js`
2. `docs/PHASE2-EDITIONS.md`
3. `docs/EDUCATIONAL-LAB.md`
4. `docs/PHASE4-RELIABILITY.md` + `node scripts/phase4-reliability.js`
5. `docs/RELEASE-ENGINEERING.md`, `docs/RELEASE-VERIFICATION.md`, `docs/CHANGELOG.md`

## Release

```
node scripts/release.js            # build 3 editions + signed manifest + SHA256
node scripts/verify-release.js     # independent check (no network)
node scripts/check-reproducibility.js student
```

## Honest limits

`docs/KNOWN-ISSUES.md`, `docs/HARDWARE-COMPATIBILITY.md`, `docs/HARDWARE-TEST-MATRIX.md`.
Physical boot/USB/hardware + real `apk` not verified in this environment; no unverified security claims.
