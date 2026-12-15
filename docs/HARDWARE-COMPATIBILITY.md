# Hardware Compatibility

## Minimum requirements

- **CPU:** x86-64 (amd64). **No ARM.** Alpine Linux 3.22.7 x86_64.
- **RAM:** 2 GB minimum; 4 GB recommended (live USB + browser shell).
- **Boot media:** 8 GB FAT32 removable USB stick recommended. **Etcher-safe: flashable with BalenaEtcher or Rufus DD mode.**
- **Firmware:** UEFI or legacy BIOS; disable Secure Boot if it blocks unsigned Alpine kernels (no secure-boot claim is made).
- **Boot device order:** boot the USB first. The system boots to a browser kiosk; it does not require installation to disk.

## Hardware detection

- In the browser shim, hardware info is read via `navigator` and a honest read-only Device Manager; nothing is claimed native.
- On the booted Alpine live USB, real detection uses standard `lspci`, `lsusb`, `lsblk`, `dmesg`, `/proc`, `/sys` through approved read-only bridges. Not verified on physical hardware in this environment.

## Networking

- Wired/wireless depends on Alpine firmware availability on the target machine. **No radio claims are made**; Wi-Fi needs firmware + credentials the user supplies.
- The shim itself is **offline-first**; network only for explicit, user-approved actions.

## GPU / graphics

- Browser rendering; no GPU-accelerated cracking/OpenCL claims. CPU-only. Square-corner kiosk UI.

## Known non-goals

- ARM, 32-bit x86, native `.exe`/Roblox/Steam, raw sockets, kernel-module loading, USB physical eject/wipe, forced browser GC, CORS bypass.

See `docs/KNOWN-ISSUES.md` and `docs/HARDWARE-TEST-MATRIX.md`.
