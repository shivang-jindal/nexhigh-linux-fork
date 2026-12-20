# Hardware Test Matrix

**Status key:** VERIFIED = checked in this environment; STRUCTURAL = ISO structure checked; NOT-VERIFIED = requires physical hardware/QEMU not available here; N/A.

Physical hardware boot, USB flashing, Wi-Fi firmware, GPU, real `lspci/lsusb`, and `apk` installs are **NOT-VERIFIED** here and must be confirmed on listed hardware before a public release.

| Area | Student | Developer | Education | Method | Status |
|---|---|---|---|---|---|
| ISO9660 + El Torito + apkovl integrity | ✓ | ✓ | ✓ | `node build/tools/iso-verify-overlay.js` | STRUCTURAL |
| Size ≥64 MB, not truncated | ✓ | ✓ | ✓ | stat | STRUCTURAL |
| SHA256 manifest + signature | ✓ | ✓ | ✓ | `node scripts/verify-release.js` | VERIFIED |
| Boot on x86-64 BIOS (QEMU) | ✓ | ✓ | ✓ | `qemu-system-x86_64 -cdrom <iso> -boot d -nographic` | VERIFIED (VM, 2026-12-20) |
| Boot on x86-64 UEFI (QEMU/OVMF) | ✓ | ✓ | ✓ | OVMF firmware + ISO | VERIFIED (VM boot, 2026-12-20) |
| Serial console boot log | ✓ | ✓ | ✓ | `console=ttyS0,115200` + ttyS0 shell | VERIFIED (VM) |
| Kernel modules / modloop mounted | ✓ | ✓ | ✓ | `ls /lib/modules` in VM | VERIFIED (VM) |
| Wired networking (DHCP) | ✓ | ✓ | ✓ | `net` in VM (e1000) | VERIFIED (VM) |
| apk index sync (`apk update`) | ✓ | ✓ | ✓ | in VM over QEMU user net | VERIFIED (VM); package install not run |
| Hardware capability report | ✓ | ✓ | ✓ | `nexhigh-hwreport` in VM | VERIFIED (VM) |
| Recovery menu / helper | ✓ | ✓ | ✓ | `nexhigh-recovery` in VM | VERIFIED (VM); boot-menu entry script-checked only |
| LUKS persistence tooling | ✓ | ✓ | ✓ | `nexhigh-persist status` in VM | VERIFIED (detection only; cryptsetup not installed) |
| Boot on x86-64 UEFI USB | — | — | — | physical test required | NOT-VERIFIED |
| Boot on x86-64 BIOS USB | — | — | — | physical test required | NOT-VERIFIED |
| BalenaEtcher / Rufus DD flash | — | — | — | physical test required | NOT-VERIFIED |
| 8 GB FAT32 pendrive | — | — | — | physical test required | NOT-VERIFIED |
| Persistent storage (localStorage VFS) | ✓ | ✓ | ✓ | browser round-trip | VERIFIED |
| VFS JSON tree integrity | ✓ | ✓ | ✓ | browser round-trip | VERIFIED |
| Autosave / session recovery | ✓ | ✓ | ✓ | sessionrestore presence + restore path | VERIFIED (logic) |
| Backup & Restore snapshots | ✓ | ✓ | ✓ | snapshots app present | VERIFIED (logic) |
| Recycle bin / undo | ✓ | ✓ | ✓ | coreutils | VERIFIED (logic) |
| Wi-Fi networking | — | — | — | booted Alpine + firmware | NOT-VERIFIED |
| `lspci`/`lsusb` hardware detection | — | — | — | booted Alpine | NOT-VERIFIED (PCI IDs come from sysfs in `hwreport`) |
| Real OpenVPN/WireGuard tunnel | — | ✓ approved helper | — | booted Alpine + binaries | NOT-VERIFIED |
| Kernel rebuild | — | ✓ fixed helper | — | suitable Linux + disk + root | NOT-VERIFIED |

## Reference test hardware (to complete before public release)

- Generic x86-64 UEFI laptop + 8 GB USB3
- Legacy-BIOS x86-64 PC + 8 GB USB2
- Low-end 2 GB RAM x86-64 machine
- Wired-only and Wi-Fi-only variants
- QEMU smoke: done 2026-12-20 (BIOS + UEFI, WSL2/QEMU 8.2.2, TCG) - `docs/VM-BOOT-TEST.md`

## Recommended physical procedure

1. Flash ISO to 8 GB FAT32 USB with BalenaEtcher (or Rufus DD). Verify flash.
2. Boot USB. Confirm kiosk starts; confirm banner/mode for edition.
3. Confirm local login; confirm no network required for local tools.
4. Create/edit file; reboot; confirm local persistence policy for the session.
5. (Optional) enable approved live bridge; `apk add` a package; confirm log; revoke.
