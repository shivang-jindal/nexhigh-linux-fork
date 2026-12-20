# Boot compatibility — the honest, detailed answer

## What the flashable ISO actually is

`build/bootable/nexhigh-linux-3.22.7-x86_64.iso` (66 MB) is a **hybrid ISO** built from
Alpine Linux `virt` 3.22.7 with a custom `nexhigh.apkovl.tar.gz` overlay baked in.
Verified structure:

| Boot mechanism | Present | Works on |
|---|---|---|
| El Torito BIOS (`isolinux.bin`, ISOLINUX 6.04) | ✅ | Legacy BIOS and CSM-enabled UEFI PCs |
| El Torito UEFI (`efi.img`, `BOOTX64.EFI`) | ✅ | UEFI x86-64 PCs (the normal mode on modern machines) |
| isohybrid MBR (`55AA` + partition entries) | ✅ | Raw-write to USB; BIOS boots the stick directly |
| APM (Apple Partition Map) | ✅ | Older Intel Macs (via the hybrid image) |
| GPT header (`EFI PART`) | ❌ | Not present — UEFI here boots through El Torito, not GPT |

## What "boots on any PC" really means

**It boots on the overwhelming majority of x86-64 PCs**: any normal Intel/AMD laptop or
desktop with BIOS or UEFI (the two mechanisms above cover both), plus older Intel Macs.
It is a real Alpine Linux system — the desktop, terminal, tools and web arsenal run as a
real OS on the machine, not in a browser tab.

**It cannot boot on** (hard limits — no amount of work on this image changes them):
- **ARM devices** (Raspberry Pi, ARM Chromebooks, Snapdragon laptops, phones) — needs an
  `aarch64` build of Alpine + an ARM boot path; this is `x86_64` only.
- **Apple Silicon Macs (M1/M2/M3/M4)** — ARM64 and Apple's secure boot chain; x86-64 images
  cannot run natively (and Apple does not allow arbitrary hybrid ISO boot here).
- **UEFI with Secure Boot enabled and no enrolled key** — the image is not signed with a
  Microsoft/UEFI key; disable Secure Boot (or enroll a custom key) in firmware settings.
- **Machines with no x86-64 CPU** (32-bit-only legacy i386) — the kernel is x86-64.
- **Locked-down firmware that refuses USB/boot-menu overrides** — a firmware policy limit.

## Flash it correctly
- **Rufus:** select the ISO, choose **DD Image** mode (not ISO image mode) for the hybrid image.
- **balenaEtcher:** flash the `.iso` directly.
- **Linux/macOS:** `dd if=nexhigh-linux-3.22.7-x86_64.iso of=/dev/sdX bs=4M conv=fsync status=progress`.

Then use the firmware boot menu (F12/Esc/F8 depending on vendor) and select the USB device,
in **UEFI** mode on modern hardware.

## Persistence
Changes to the web OS (files, settings, achievements, CipherNotes) live in the browser's
localStorage on that machine. Use **Settings → Workspace Data → Export workspace** to save
them to a JSON file (put it on the USB stick), and **Import** on another machine. The Alpine
apkovl overlay itself is applied at every boot from the media.

## If it does not boot
1. Secure Boot → disable in firmware.
2. Boot mode → UEFI (or Legacy/CSM on older hardware).
3. Re-flash in DD/raw mode.
4. Try a different USB port (USB 2.0 ports are most compatible).
5. Verify the ISO MD5 against the value in `docs/FINAL_SUMMARY.md`.
