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
| SHA256 | `7791324c76c9be582c94a52048d4d9c61016de491f0ebdc01b7824bb8cdb1deb` |
| Base | Alpine Linux 3.22.7 virt x86_64, kernel 6.12.114-0-virt |

## BIOS boot (default path, serial console)

Exact command:

```
qemu-system-x86_64 -m 2048 -smp 2 \
  -cdrom nexhigh-linux-3.22.7-x86_64.iso -boot d -nographic -no-reboot
```

Result: **PASSED** - booted to the NexHigh text shell on ttyS0 and powered off
cleanly (`reboot: Power down`) after the scripted checks. Total run 10:32:42 →
10:38:42 UTC; the shell was ready about 4.5 minutes after start (TCG emulation,
no KVM).

Key log lines (from `boot-05.log`):

```
[    0.000000] Linux version 6.12.114-0-virt (buildozer@build-3-22-x86_64) ... #1-Alpine SMP PREEMPT_DYNAMIC 2026-10-21 13:44:51
[    0.000000] Command line: BOOT_IMAGE=/boot/vmlinuz-virt modules=loop,squashfs,sd-mod,usb-storage console=tty0 console=ttyS0,115200 initrd=/boot/initramfs-virt
[   37.397812] Loading user settings from /media/sr0/nexhigh.apkovl.tar.gz...
 * Loading user settings from /media/sr0/nexhigh.apkovl.tar.gz: ok.
 * Mounting modloop  ... * Verifying modloop [ ok ]
 * Loading hardware drivers ... [ ok ]
 * Loading modules ... [ ok ]
[hw] x86_64 (64-bit) · 2 cores · 1978 MiB RAM · BIOS/CSM · virtual machine
[hw] net: eth0  pci: 8086:100e · gpu: card0  pci: 1234:1111 · serial: /dev/ttyS0
 * serving /opt/nexhigh on http://*:8088
 * Starting nexhigh ... [ ok ]
udhcpc: lease of 10.0.2.15 obtained from 10.0.2.2, lease time 86400
[+] network up: eth0 inet 10.0.2.15
v3.22.8-171-g7732e484bba [https://dl-cdn.alpinelinux.org/alpine/v3.22/main]
OK: 26402 distinct packages available
reboot: Power down
```

## What the booted VM was checked for

| Check | Command | Result |
|---|---|---|
| Kernel is the Alpine virt kernel | in boot log | 6.12.114-0-virt x86_64 |
| Modloop mounted | `ls /lib/modules` | `6.12.114-0-virt`, `firmware` |
| Drivers loaded | `lsmod \| wc -l` | 36 modules |
| NIC present | `ip link` | `eth0` (e1000, 8086:100e) |
| DHCP | `net` | lease 10.0.2.15 from 10.0.2.2 |
| Package index reachable | `apk update` | OK, 26,402 packages from v3.22 |
| Hardware report | `nexhigh-hwreport` | written to /var/log/nexhigh-hwreport.txt |
| Persistence check | `nexhigh-persist status` | honest "not found", cryptsetup MISSING |
| Recovery boot entry present | `grep -c recovery /media/cdrom/boot/syslinux/syslinux.cfg` | 2 |
| Clean shutdown | `poweroff` | ACPI power down, QEMU exit 0 |

Earlier scripted runs also verified the recovery menu (`nexhigh-recovery`:
status screen, then shell), the first-run welcome text, and the timestamped
`/var/log/nexhigh-boot.log`.

## UEFI boot (OVMF)

```
qemu-system-x86_64 -m 2048 -smp 2 \
  -cdrom nexhigh-linux-3.22.7-x86_64.iso -boot d -nographic -no-reboot \
  -drive if=pflash,format=raw,readonly=on,file=/usr/share/OVMF/OVMF_CODE_4M.fd \
  -drive if=pflash,format=raw,file=OVMF_VARS.fd
```

Result: **PASSED (boot only)** - OVMF → grub → kernel → overlay → modloop →
services → serial shell. The hardware report detects `UEFI` firmware, which
proves the UEFI path was actually taken. The run was stopped by the harness
timeout after reaching the shell (no input was sent to power it off):

```
[hw] x86_64 (64-bit) · 2 cores · 1972 MiB RAM · UEFI · virtual machine
[hw] net: eth0  pci: 8086:100e · gpu: card0  pci: 1234:1111 · serial: /dev/ttyS0
 * serving /opt/nexhigh on http://*:8088
 * Starting nexhigh ... [ ok ]
```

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
never mounted and no driver could load. The initramfs logic is in `/init`
(`if [ -f "$sysroot/etc/.default_boot_services" -o ! -f "$ovl" ]`).

**Fix:** the overlay now ships `etc/.default_boot_services`
(`build/bootable/overlay-src/default-boot-services`, mapped in
`build-overlay.js` and `iso-recipe.js`).

**Verified after the fix:** `Mounting modloop ... [ ok ]`,
`Loading hardware drivers ... [ ok ]`, 36 modules loaded, `eth0` appears, DHCP
lease obtained and `apk update` returns `OK: 26402 distinct packages available`.

## Honest limits of these runs

- TCG emulation is slow: the text shell is ready about 4-5 minutes after start
  (the UEFI run took a little longer). A KVM host or real hardware is much
  faster.
- The graphical kiosk was **not** exercised: it needs X + a browser installed
  at runtime (~400 MB of `apk` downloads) and a display.
- The boot menu's recovery entry (`single`) is present in both menus and was
  script-checked, but not booted in these runs.
- VirtualBox and Hyper-V were not available on this machine, so those paths in
  `docs/VM-GUIDE.md` are instructions only.
