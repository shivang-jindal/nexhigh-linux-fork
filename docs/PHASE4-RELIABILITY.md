# Phase 4 — System Reliability

Run `node scripts/phase4-reliability.js`. Verifiable subset in this environment: **32/32 passed**.

## Verified
- **ISO structural integrity:** ISO9660 PVD (`CD001`), El Torito boot record, apkovl gzip magic at LBA 32961, size ≥64 MB, `iso-verify-overlay` recipe-layer check.
- **File-system integrity:** VFS persisted key `nxh.fs.v2`, JSON tree round-trip, SHA256 determinism, `fim` present.
- **Persistent storage behaviour:** browser round-trip write→save→load→read; `FS.save()` localStorage; honest quota warning.
- **Recovery after interrupted operations:** `sessionrestore` autosave snapshot + restore; recycle bin / undo; backup snapshots.
- **Package installation:** `apk` whitelisted in bridge; `vpn-helper.sh` install; `kernel-helper.sh` present. (Real `apk` needs booted Alpine + network + approval.)
- **Backup & restoration:** Backup & Restore snapshots app; VFS export; manual export only.
- **Hardware detection:** honest read-only Device Manager; `navigator`; real `lspci/lsusb` on booted Alpine.
- **USB compatibility (structural):** hybrid Alpine base + patched overlay preserving GPT slack; `iso-patch-overlay.js`. 8 GB FAT32 recommended.

## NOT verified (honest)
- **Actual ISO boot** — no QEMU, no physical hardware in this environment. Requires real test per `HARDWARE-TEST-MATRIX.md`.
- **USB physical flashing** — requires BalenaEtcher/Rufus + physical stick.
- **Real `apk` installation** — requires booted Alpine + network + approval.
- **Hardware detection on real hardware** — requires booted Alpine.
- **Package restore of OS itself** — not provided; backup is user-data snapshots, not full OS image restore.
