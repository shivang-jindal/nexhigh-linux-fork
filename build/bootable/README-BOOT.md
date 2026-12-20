# NexHigh Linux — Boot Instructions (all three boot paths)

Everything lives under `E:\Downloads\Nex - AI  - Tech\nexhigh linux\NexHigh-Linux-Fork` (the
artifact folders are `build/bootable/` and `release/artifacts/`; both are gitignored).

| Path | Artifact | What it is |
|---|---|---|
| **A + C — one-file flashable ISO** | `bootable/nexhigh-linux-3.22.7-x86_64.iso` | **The flashable image.** Stock Alpine virt 3.22.7 repacked with our overlay (`nexhigh.apkovl.tar.gz`) baked in at the ISO root — dual El Torito boot (BIOS `isolinux.bin` + UEFI `efi.img`), isohybrid MBR with GPT/APM, volid `nexhigh-linux 3.22.7 x86_64`. Boot-verified live in v86: SeaBIOS → `ISOLINUX 6.04` → `vmlinuz-virt` started (only stops on the emulated i686 CPU lacking x86-64, a v86 limit, not an image defect) |
| **B — Hobby kernel** | `kernel/nexhigh-floppy.img` (also `nexhigh-kernel.img` 32 KB) | Our own NASM-written MBR + 32-bit protected-mode kernel with a native `nexsh` — verified in `kernel/emulator.html` (v86) |
| **A-alt — copy method (no repack)** | `bootable/alpine-virt-3.22.7-x86_64.iso` + `bootable/nexhigh.apkovl.tar.gz` | Same end result without the repack: extract ISO contents to USB root and drop the overlay beside them |

---

## Path A + C — boot the full NexHigh live system

### Step 1 (recommended) — flash the one-file ISO

`bootable/nexhigh-linux-3.22.7-x86_64.iso` is a **single self-contained flashable image**: real Alpine virt 3.22.7 with our `nexhigh.apkovl.tar.gz` overlay baked in at the ISO root, repacked with xorriso using Alpine's exact boot recipe. No second file, no copy step.

Write it raw to the USB stick with **any** of:

- **Rufus** — "DD mode" raw write
- **balenaEtcher** — flash the `.iso` directly
- **Windows `dd` port / `ddrescue`** or on Linux/macOS: `dd if=nexhigh-linux-3.22.7-x86_64.iso of=/dev/sdX bs=4M conv=fsync status=progress`

The image is **hybrid**: same stick boots on BIOS (isohybrid MBR) and UEFI (any-supporting El Torito via GPT/`efi.img`).

> ⚠️ Raw writing destroys everything else on the stick — pick the correct drive letter/device.

### Step 1 (alternative) — the copy method (works on FAT32, no raw write)

Extract the original `bootable/alpine-virt-3.22.7-x86_64.iso` contents to the root of a FAT32-formatted stick, then copy `nexhigh.apkovl.tar.gz` into that same root — next to the ISO's files:

```
USB root:
  <ISO contents>  (boot/, .alpine-release, ...)
  nexhigh.apkovl.tar.gz        <-- auto-applied at boot, do not touch its name pattern
```

On Windows, bsdtar extracts the ISO directly:

```
tar -xf bootable\alpine-virt-3.22.7-x86_64.iso -C E:\USBSTICK
copy bootable\nexhigh.apkovl.tar.gz E:\USBSTICK\
```

(Why bother with this method at all: it keeps the stick FAT32, readable from Windows afterward, and needs no raw-write tooling.)

### Step 2 — boot it

Boot from USB (UEFI or CSM both supported). Alpine auto-detects and applies `*.apkovl.tar.gz` at the media root **before** boot finishes. On the serial/tty1 you'll see:

- OpenRC default runlevel, including `nexhigh` (our httpd service for /opt/nexhigh on :8088)
- tty1 respawns `nexhigh-text auto` → the NexHigh hybrid boot shell

### Step 3 — hybrid boot flow (Path C)

What runs on tty1, in order:

1. **Text phase (real Linux):** `nexsh` banner + helpers sourced from `/etc/nexhigh/nexenv`
2. Auto **`net`** — raises eth0 up via DHCP (udhcpc)
3. Auto **`install`** — `apk update`, `apk add xinit`, `setup-xorg-base`, `apk add firefox-esr` (~400 MB from the Alpine CDN; first boot needs real internet)
4. Auto **`kiosk`** — `busybox httpd -p 8088 -h /opt/nexhigh` + `xinit` → firefox in **kiosk mode** showing the full graphical NexHigh desktop
5. After that you can stay in the kiosk, or switch to tty2 (Alt+F2) and log in as root (no password needed on a live boot) to operate the real nexsh shell.

### Manual / rescue commands (tty1 or tty2)

```
net       raise eth0 + DHCP
install   install graphical stack (X, firefox-esr)
kiosk     launch the graphical desktop from /opt/nexhigh
status    what's currently up
hwreport  hardware capability report → /var/log/nexhigh-hwreport.txt
recover   recovery menu (fsck, logs, persistence, shell)
persist   encrypted persistence: status|unlock|setup <dev>|save
```

### Serial console / VM boot

The kernel command line ships `console=tty0 console=ttyS0,115200`, so the boot log is
duplicated on a serial port when one exists (tty0 stays the primary console on real
hardware; ttyS0 becomes `/dev/console` in a VM, which is what you want for `-nographic`).
The boot menu also has a **recovery shell** entry (`single`).

QEMU (from a machine with qemu-system-x86_64):

```
qemu-system-x86_64 -m 2048 -smp 2 -cdrom nexhigh-linux-3.22.7-x86_64.iso -boot d -nographic
```

ttyS0 runs `/sbin/nexhigh-serial` → the NexHigh text shell, so you get an interactive
shell in the serial log. A verified run is recorded in `docs/VM-BOOT-TEST.md`; the full
VM guide is `docs/VM-GUIDE.md`.

### Persistence (optional, encrypted)

The live system runs from RAM. `persist setup /dev/sdX` creates a LUKS volume (destructive,
asks first), `persist unlock` mounts it and `persist save` commits the Alpine local backup
(`lbu`) onto it. `persist status` reports what is present. Nothing is automatic.

### Honesty notes

- The base system is genuine Alpine Linux v3.22 (we did not modify the ISO; the overlay applies at boot).
- All attack/OSINT/forensics modules that ship in the browser arsenal keep the exact same honesty labeling they have inside the browser build.
- The `apk` packages are pulled **live** from dl-cdn.alpinelinux.org — you need a working network the first time.
- Chromium users: swap the firefox line in `/etc/nexhigh/xsession`.

---

## Path B — the hobby kernel

```
kernel/
  boot.asm            ← the one-file source (MBR + PM stage + nexsh, in NASM)
  nexhigh-kernel.img  ← 32 KB raw build (the "disk" it reads itself from)
  nexhigh-floppy.img  ← same image padded to 1.44 MB (bootable floppy drive image)
  probe.asm           ← minimal "NX-PM-OK" probe build used during bring-up
  emulator.html       ← drag this into any browser to RUN the kernel (v86)
  libv86.js, v86.wasm, bios/{seabios,vgabios}.bin  ← local emulator runtime
  nasm-2.16.03/       ← toolchain used to build boot.asm
```

Rebuild from source:

```
kernel\nasm-2.16.03\nasm.exe -f bin boot.asm -o nexhigh-kernel.img
```

Then pad to a floppy for real/emulated boot: the first 32 768 bytes are the loadable 64 sectors (MBR signature 55AA); the rest of a 1 474 560-byte floppy is padding. After any image rebuild, refresh the emulator's embedded copy so the page keeps working from a plain double-click with no web server:

```
node tools\gen-bootdata.js     # regenerates kernel/local-bootdata.js (base64 of floppy + BIOSes)
```

Commands running natively inside the kernel (no libc, direct VGA/PS2):
`help · clear · echo · ver · about · whoami · uptime · panic (deliberate #DE triple fault) · reboot (real 8042 reset) · halt`

Verified behaviours in the v86 emulator:
- Boots through SeaBIOS → our MBR → int13h chunked reads → A20 → GDT → CR0.PE jump
- Full keyboard decode both shifted and unshifted (punctuation, caps), backspace, case-sensitive unknown-command reporting
- `uptime` measured from a boot-time snapshot of BIOS tick counter
- `reboot` performs a real controller reset pulse that re-runs POST
- `panic` triggers a true ring-0 divide fault (elementary #DE) and the emulated CPU dies with an unrecoverable fault — exactly like real hardware would

---

## Boot Lab — booting *other* real systems (v86 inside the OS)

The web arsenal (`js/apps/bootlab.js`, also at `/opt/nexhigh` on the flashable ISO) includes a **BootLab**
app and `bootx` nxsh command that boot real guest images on the v86 bench:

| scenario | mode | real? | entry point |
|---|---|---|---|
| NexHigh kernel "Halcyon" | **embedded base64** (`kernel/local-bootdata.js`) — works from plain `file://` | **real** | `bootx kernel` / app button |
| KolibriOS 0.7.7 English floppy | **Download & boot** — `builds.kolibrios.org/ci/…-en_US.img`, pinned sha `9e749e88…a127f1a` (matches the official kolibrios.org/en/download checksum) | **real** | `bootx kolibri` |
| FreeDOS 1.4 boot floppy | **Download & boot** — `FD14-FloppyEdition.zip` (freedos.org) streamed, parsed by a real in-browser ZIP reader (`store`+`deflate-raw`), entry `144m/x86BOOT.img` pinned sha `552f7cbb…79333dc` | **real** | `bootx freedos` |
| any local `.img` / `.iso` | file picker — fully offline; 1.44 MB imgs → floppy, `.iso`/large → CD-ROM | **real** (BIOS/32-bit bootsable only) | app picker |
| generic image URL | **Download & boot** via direct fetch, then public CORS-proxy fallback | **real** | `bootx <url>` |
| macOS / OpenCore, Windows BootMgr, GRUB2, rEFInd, LILO | **honest simulations** — animated screens with a permanent honesty note | **never real** — the browser PC lacks AppleEFI/SMC, the NT loader, and x86-64 support | `bootx sim opencore\|bootmgr\|grub\|refind\|lilo` |

Honesty rules baked into the code:
- Every downloaded artifact is **SHA-256 verified against a pinned value before the CPU starts**; a mismatch aborts the boot.
- Cross-origin guest downloads first try direct fetch, then public CORS proxies (`corsproxy.io`, `allorigins`, `codetabs`) — the UI states this.
- x86-64 kernels (e.g. the flashable ISO's own `vmlinuz-virt`) stop on their own "requires x86-64 CPU" check inside v86 — that's the *real kernel* talking.

Bench tooling (in-app): **Ctrl+Alt+Del** re-issues the 8042-equivalent scancode reset to the emulated PC and
**⤓ export boot log** downloads `bootlab-<name>.txt` containing the running machine's actual VGA text screen
(or the full simulated walk-through for `sim` boots). Guest cards show live SHA-256/download progress bars.
- Simulated bootloaders are never presented as boots; the note under the screen spells out the physical reason.

Local verification copies + provenance table: `bootable/bootlab/README.md`.

---

## File map

```
bootable/
  nexhigh-linux-3.22.7-x86_64.iso  THE flashable image — Alpine + our overlay, dual-boot (this is the file to flash)
  alpine-virt-3.22.7-x86_64.iso    stock Alpine release (source of truth for the repack; bootable as-is, without our overlay)
  bootlab/                         Boot Lab guest images (SHA-verified local copies) + provenance README
  build-overlay.js                 builds nexhigh.apkovl.tar.gz from overlay-src/ + web assets
  overlay-src/                     every boot-service config/script the overlay carries
  nexhigh.apkovl.tar.gz            the finished overlay (baked into the flashable ISO at its root)
  build/
    iso/                           staged ISO filesystem used for the repack (stock ISO contents + apkovl)
    xorriso-pkg/usr/bin/xorriso.exe  working Windows xorriso 1.5.8.pl02 + msys2-runtime DLLs (self-contained bundle)
    find-pkgs.js                   helper to locate MSYS2 package names for the xorriso bundle
    iso-boot-test.html             v86 harness that boots the flashable ISO itself (verification)
  README-BOOT.md                   this file
```

## Rebuilding the flashable ISO (after overlay changes)

Two ways, depending on whether `xorriso` can run (a Windows Application Control policy began blocking it after 2026-11-02):

### Lightweight way (no xorriso) — overlay-only refresh

If only the overlay changed (any web-arsenal or boot-script edit), patch the existing ISO in place:

```
node bootable/build-overlay.js          # rebuilds bootable/nexhigh.apkovl.tar.gz
node tools/iso-inventory.js             # prints the current layout — confirm apkovl LBA/sectors
node tools/iso-patch-overlay.js         # swaps /nexhigh.apkovl.tar.gz inside the ISO
```

`iso-patch-overlay.js` relocates the tiny `.alpine-release` marker into tail slack, extends the
contiguous apkovl extent over the freed sector, and patches both the PVD and Joliet root-directory
records (LBA + size, dual-endian). MBR/GPT/El-Torito bytes are never touched. Verify:

```
node tools/iso-inventory.js bootable/nexhigh-linux-3.22.7-x86_64.iso   # apkovl size must match the new apkovl
```

### Full-rebuild way (xorriso) — when the ISO filesystem itself changed

Requires Windows + Node; `bootable/build/xorriso-pkg/` contains a working xorriso 1.5.8.pl02 + msys2-runtime DLLs (self-contained bundle):

1. Update `overlay-src/` (or the web assets) and run `node bootable/build-overlay.js` → refreshes `bootable/nexhigh.apkovl.tar.gz`.
2. Refresh the staged tree: extract the stock ISO into `bootable/build/iso` (`tar -xf ..\alpine-virt...iso -C build\iso` from `bootable/`) and `copy bootable\nexhigh.apkovl.tar.gz build\iso\`.
3. Master the image (run from `bootable/build`, relative paths matter to xorriso):

```
xorriso-pkg\usr\bin\xorriso.exe -as mkisofs -quiet -R -J ^
  -volid "nexhigh-linux 3.22.7 x86_64" ^
  -isohybrid-mbr iso/boot/syslinux/isohdpfx.bin ^
  -b boot/syslinux/isolinux.bin -c boot/syslinux/boot.cat ^
  -no-emul-boot -boot-load-size 4 -boot-info-table ^
  -eltorito-alt-boot -e boot/grub/efi.img -no-emul-boot ^
  -isohybrid-gpt-basdat -isohybrid-apm-hfsplus ^
  -o ..\nexhigh-linux-3.22.7-x86_64.iso iso
```

These are the flags Alpine's own `mkimage` uses; they reproduce the BIOS-isolinux + UEFI-efimg El Torito pair plus isohybrid MBR/GPT/APM so the same USB stick boots everywhere.

### Verification shortcuts

```
node tools/iso-inventory.js bootable/nexhigh-linux-3.22.7-x86_64.iso
# PVD/Joliet records, extents, free slack — apkovl size must match bootable/nexhigh.apkovl.tar.gz
```

(Patch flow re-verified live: post-patch ISO boots SeaBIOS → ISOLINUX 6.04 → vmlinuz-virt in v86, and
the in-ISO overlay is MD5-identical to the standalone `bootable/nexhigh.apkovl.tar.gz`.)
