# NexHigh Linux in a VM

How to build the bootable image, boot it under QEMU, VirtualBox or Hyper-V, where the
artifacts live, and what a VM boot does and does not prove.

**Honest scope:** the QEMU runs below are real boots of the real ISO, but a VM is not
hardware. Physical USB boot, firmware quirks, Wi-Fi and GPU behaviour still need real
machines (see `docs/HARDWARE-TEST-MATRIX.md`). VirtualBox and Hyper-V were **not**
exercised on this machine (their tooling is not installed) - those sections are
instructions, not verified claims.

## The image

| What | Value |
|---|---|
| Artifact | `build/bootable/nexhigh-linux-3.22.7-x86_64.iso` |
| Size | 69,206,016 bytes (33,792 sectors Ã— 2048) |
| Base | Alpine Linux 3.22.7 virt x86_64 (`alpine-virt-3.22.7-x86_64.iso`, kept beside it) |
| Overlay | `nexhigh.apkovl.tar.gz` - baked in at the ISO root, applied by the Alpine initramfs at boot |
| Boot | dual: BIOS (`isolinux`) + UEFI (`efi.img` / grub), isohybrid MBR + GPT/APM |
| SHA256 | `7791324c76c9be582c94a52048d4d9c61016de491f0ebdc01b7824bb8cdb1deb` |

The ISO is gitignored: it lives on E: at
`E:\Downloads\Nex - AI  - Tech\nexhigh linux\NexHigh-Linux-Fork\build\bootable\`,
copies go to `release/artifacts/` when `node scripts/release.js` runs.

## What boots

- Kernel `6.12.114-0-virt`, initramfs from the Alpine ISO.
- The overlay replaces `/etc/inittab`, adds `/etc/init.d/nexhigh` (busybox httpd on :8088
  serving `/opt/nexhigh`), the NexHigh text shell on tty1, the serial console on ttyS0,
  and helper commands (`net`, `install`, `kiosk`, `hwreport`, `recover`, `persist`).
- Boot menu: **NexHigh Linux (live)** (default) and **NexHigh Linux (recovery shell)**
  (`single`).
- Kernel command line: `console=tty0 console=ttyS0,115200` - serial output when a UART
  exists; tty0 remains the display. In a VM ttyS0 becomes `/dev/console`, so init and
  service logs land in the serial capture too.
- The graphical kiosk is **not** automatic: it needs X + a browser (~400 MB of `apk`
  downloads) and explicit consent (`net`, `install`, `kiosk`). A fresh VM therefore
  boots to the text shell, which is what "booted successfully" means here.

## Build

Requirements: Node 20+; for a full repack, `xorriso` (on Windows use the bundled copy
under `build/bootable/build/xorriso-pkg`, or WSL/Ubuntu where `xorriso` is a package).

Overlay-only refresh (web assets or boot scripts changed):

```
node build/bootable/build-overlay.js
node build/tools/iso-patch-overlay.js
node build/tools/iso-inventory.js        # apkovl extent/size must match
```

Full repack (boot menu, kernel params or any ISO filesystem change) - the exact
xorriso invocation is in `build/bootable/README-BOOT.md` ("Full-rebuild way"). In WSL:

```
xorriso -as mkisofs -quiet -R -J \
  -volid "nexhigh-linux 3.22.7 x86_64" \
  -isohybrid-mbr iso/boot/syslinux/isohdpfx.bin \
  -b boot/syslinux/isolinux.bin -c boot/syslinux/boot.cat \
  -no-emul-boot -boot-load-size 4 -boot-info-table \
  -eltorito-alt-boot -e boot/grub/efi.img -no-emul-boot \
  -isohybrid-gpt-basdat -isohybrid-apm-hfsplus \
  -o nexhigh-linux-3.22.7-x86_64.iso iso
```

The repack keeps the geometry: 33,792 sectors, overlay extent at LBA 32,961, so the
constants in `build/tools/iso-patch-overlay.js` and `iso-recipe.js` stay valid
(re-check with `iso-inventory.js` after any base-image change).

## QEMU

BIOS boot with a serial console (this is what `docs/VM-BOOT-TEST.md` records):

```
qemu-system-x86_64 -m 2048 -smp 2 \
  -cdrom nexhigh-linux-3.22.7-x86_64.iso -boot d -nographic
```

UEFI boot instead of the default BIOS:

```
qemu-system-x86_64 -m 2048 -smp 2 \
  -cdrom nexhigh-linux-3.22.7-x86_64.iso -boot d -nographic \
  -drive if=pflash,format=raw,readonly=on,file=/usr/share/OVMF/OVMF_CODE_4M.fd \
  -drive if=pflash,format=raw,file=OVMF_VARS.fd
```

Notes:

- `-nographic` multiplexes the serial console into your terminal; the boot menu also
  speaks over serial (`SERIAL 0 115200` in syslinux), so you can pick the recovery entry
  by typing `recovery` at the `boot:` prompt.
- No `/dev/kvm` in WSL2: QEMU falls back to TCG. It is slower but boots in well under a
  minute here. On a Linux host with KVM add `-accel kvm`.
- To test the graphical kiosk, drop `-nographic` and add `-display gtk` (or `-vnc :1`),
  then run `net`, `install`, `kiosk` inside the guest.
- To test persistence, give the VM a disk:
  `-drive file=nexhigh-test.qcow2,if=virtio,format=qcow2` (create with
  `qemu-img create -f qcow2 nexhigh-test.qcow2 2G`), then inside the guest
  `persist setup /dev/vda` - it is destructive and asks for confirmation.

## VirtualBox (instructions, not tested here)

1. New VM â†’ type Linux, version "Other Linux (64-bit)", 2 GB RAM, no disk needed.
2. Settings â†’ Storage â†’ attach the ISO to the optical drive.
3. Boot. BIOS is the default; enable EFI in Settings â†’ System â†’ Motherboard to test the
   UEFI path.
4. The console is the VGA window; tty1 shows the text shell. For a serial log on a BIOS
   VM: `VBoxManage modifyvm <vm> --uart1 0x3F8 4 --uartmode1 file C:\nexvm-serial.log`.

## Hyper-V (instructions, not tested here)

- Generation 1 = BIOS boot, Generation 2 = UEFI boot; both paths exist in the ISO.
- `New-VM -Name NexHigh -MemoryStartupBytes 2GB -Generation 1`, add a DVD drive with the
  ISO, start it, and watch it with `vmconnect` (the serial console is not exposed to the
  guest by default).
- Needs elevation / the Hyper-V feature, which was not available in this session.

## Copying to E:

The artifacts already live on E:; to move them elsewhere on the drive:

```
Copy-Item "E:\Downloads\Nex - AI  - Tech\nexhigh linux\NexHigh-Linux-Fork\build\bootable\nexhigh-linux-3.22.7-x86_64.iso" "E:\NexHigh\"
Get-FileHash "E:\NexHigh\nexhigh-linux-3.22.7-x86_64.iso" -Algorithm SHA256
```

Compare the hash against the table above before flashing. Never commit ISOs: they are
gitignored (`build/bootable/*.iso`, `release/`).

## Known limits

- QEMU boot is not hardware verification; USB flashing, firmware and real devices are
  still untested (`docs/HARDWARE-TEST-MATRIX.md`).
- The base is Alpine 3.22.7. Upstream has 3.22.8 (and 3.25 as latest-stable, Dec 2026);
  bumping the base means re-measuring the ISO layout constants and re-testing the boot.
- The graphical kiosk needs network + ~400 MB of downloads on first use.
- Serial capture only gets userspace output when ttyS0 exists (VM or real UART); on a
  machine without one, `console=ttyS0` fails harmlessly and tty0 keeps working.
- VirtualBox and Hyper-V paths are unverified here.
