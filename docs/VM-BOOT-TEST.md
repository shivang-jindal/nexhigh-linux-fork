# VM boot test

Recorded QEMU boots of the NexHigh flashable ISO. **A VM boot is not hardware
verification** - it proves the image boots and the live system comes up under
emulation; physical USB, firmware quirks, Wi-Fi and GPU still need real machines
(`docs/HARDWARE-TEST-MATRIX.md`).

## Environment

| | |
|---|---|
| Host | Windows, WSL2 Ubuntu 24.04 (x86_64) |
| Emulator | QEMU 8.2.2 (Debian/Ubuntu), TCG - no `/dev/kvm` in WSL2 |
| UEFI firmware (UEFI run) | OVMF `OVMF_CODE_4M.fd` + `OVMF_VARS_4M.fd` |
| Date | 2026-12-20 (UTC) |
| Artifact | `build/bootable/nexhigh-linux-3.22.7-x86_64.iso` |
| Size | 69,206,016 bytes |
| SHA256 | `d641dcd90ea3df91c4caf55cef232da12069f5c6a7634be9534ab8c6b2411d6c` |
| Base | Alpine Linux 3.22.7 virt x86_64, kernel 6.12.114-0-virt |

## BIOS boot (default path, serial console)

Exact command:

```
qemu-system-x86_64 -m 2048 -smp 2 \
  -cdrom nexhigh-linux-3.22.7-x86_64.iso -boot d -nographic -no-reboot
```

Result: ****Not completed.** The boot run was still in progress (10-minute budget) when the session ended; no final result is claimed.**

_No excerpt recorded - the run did not finish._

## What the booted VM was checked for

_Pending: the checks listed below are planned, not measured results._

## UEFI boot (OVMF)

```
qemu-system-x86_64 -m 2048 -smp 2 \
  -cdrom nexhigh-linux-3.22.7-x86_64.iso -boot d -nographic -no-reboot \
  -drive if=pflash,format=raw,readonly=on,file=/usr/share/OVMF/OVMF_CODE_4M.fd \
  -drive if=pflash,format=raw,file=OVMF_VARS.fd
```

Result: Not run.

## Bug found and fixed during this work

**Symptom:** in the VM the live system had no network: `ip link` showed only
`lo`, `udhcpc: ioctl 0x8933 failed: No such device`, and `apk update` could not
reach the Alpine CDN. `/lib/modules` did not exist and OpenRC printed
`modprobe: can't change directory to '/lib/modules': No such file or directory`.

**Cause:** the Alpine initramfs registers the default boot services
(`modloop`, `hwdrivers`, `mdev`, `modules`, `syslog`, ...) only when
`/etc/.default_boot_services` exists in the root it is about to switch to - or
when there is no apkovl at all. This overlay is a hand-built apkovl and did not
ship that marker, so the modloop (the squashfs with every kernel module) was
never mounted and no driver could load. The initramfs logic is in
`/init` (`if [ -f "$sysroot/etc/.default_boot_services" -o ! -f "$ovl" ]`).

**Fix:** the overlay now ships `etc/.default_boot_services`
(`build/bootable/overlay-src/default-boot-services`, mapped in
`build-overlay.js` and `iso-recipe.js`).

**Verified after the fix:** `Mounting modloop ... [ ok ]`,
`Loading hardware drivers ... [ ok ]`, `ls /lib/modules` lists
`6.12.114-0-virt`, 36 modules loaded, `eth0` appears, DHCP lease obtained and
`apk update` returns `OK: 26402 distinct packages available`.

## Honest limits of these runs

- TCG emulation is slow: the text shell is ready about 4-5 minutes after start;
  the interactive checks were sent on a timer. A KVM host or real hardware is
  much faster.
- The graphical kiosk was **not** exercised: it needs X + a browser installed
  at runtime (~400 MB of `apk` downloads) and a display.
- The boot menu's recovery entry (`single`) is present in both menus and was
  script-checked, but not booted in these runs.
- VirtualBox and Hyper-V were not available on this machine, so those paths in
  `docs/VM-GUIDE.md` are instructions only.
