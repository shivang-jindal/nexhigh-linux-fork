# Detailed Requirements — NexHigh Linux 2.0

This document answers "what is needed to make this fully up and running?" at three levels:
(A) the browser OS as it exists, (B) making every tool genuinely functional, and (C) making
it boot on any PC. Each level states the honest gap and the concrete requirement to close it.

---

## A. Running the browser OS (what's already satisfied)

| Requirement | Status | Detail |
|---|---|---|
| Modern browser with WebCrypto | ✅ | Chrome / Edge / Firefox / Safari (current). Needs `crypto.subtle`, `crypto.getRandomValues`, WebAssembly. |
| Offline launch | ✅ | Open `app/index.html` via `file://` — no server, no build, no dependencies. |
| Served launch | ✅ | `powershell -ExecutionPolicy Bypass -File scripts/start_server.ps1` → `http://localhost:3210`. |
| Storage for persistence | ✅ | `localStorage` in the browser profile (VFS, settings, achievements, CipherNotes). |
| Internet (optional) | ⚠️ | Needed only for live recon (DoH DNS, GeoIP, crt.sh, HTTP client). All local tools work offline. |
| 37 apps / 622 commands | ✅ | Verified in-browser; zero console errors. |

---

## B. Making every Kali tool genuinely functional — the honest gap

**Reality:** 587 tool names are registered. They split into ~25 real nxsh implementations,
~196 GUI-engine mappings and ~347 honest explainers. A browser physically cannot run the
347. To make them real you need the **Host Bridge** plus actual host tools.

### B1. To run real host tools (the practical route)
1. **Node.js 18+** installed on the host machine.
2. Launch the agent: `node scripts/nx-bridge.js` (prints a random token; listens on
   `127.0.0.1:4711` only). Use `scripts/start_bridge.ps1` on Windows.
3. Paste the token into **Arsenal → Host Bridge → Connect** (or `bridge <token>` in nxsh).
4. **The actual tool must be installed on the host.** The whitelist in `scripts/nx-bridge.js`
   lists ~130 allowed binaries — install the ones you need (e.g. Kali packages via
   `apt install nmap tshark hashcat …`). Missing binary = clear error, no fake result.
5. For packet capture (`tcpdump`, `tshark`) the operator account needs capture rights
   (Linux: membership of the `pcap`/`wireshark` group or root; Windows: Npcap installed).
6. For wireless (`aircrack-ng`, `airodump-ng`) a compatible monitor-mode Wi-Fi adapter and
   host driver are required — this is hardware, not software.

**Legal/authorization requirement:** these are real offensive tools. Use only on systems
you own or have written permission to test. The agent logs every execution with a timestamp.

### B2. Why ~347 tools still cannot run even with the bridge
They need capabilities no browser agent exposes:
- Raw socket / packet injection (`nmap -sS`, `hping3`, `zmap`) — the bridge uses `spawn` of
  real binaries, so these DO work **if installed + privileged on the host**. The blocker is
  host installation and OS rights, not the web OS.
- GPU/OpenCL (`hashcat` GPU mode) — needs a host GPU + OpenCL/AMD-Catalyst/NVIDIA runtime.
- Radio/SDR (`aircrack-ng`, `kismet`, `sdrangel`) — needs physical adapters.
- Kernel modules / native ELF / privileged daemons — host-only, never in the page.

**Conclusion:** with Node + installed tools + operator rights, the bridge closes most of the
gap for network/password/forensics tools. Radio/GPU/kernel tools need dedicated hardware.

---

## C. Booting on any PC — hardware/firmware requirements

The flashable ISO is `build/bootable/nexhigh-linux-3.22.7-x86_64.iso` (66 MB).

### C1. Supported (verified boot mechanisms in the image)
| Mechanism | Present | Requirement |
|---|---|---|
| BIOS / Legacy (ISOLINUX 6.04) | ✅ | x86-64 PC with BIOS or CSM enabled |
| UEFI (El Torito `efi.img`, BOOTX64.EFI) | ✅ | x86-64 UEFI firmware; **Secure Boot disabled** (image is unsigned) |
| USB raw-write (isohybrid MBR) | ✅ | Flash with Rufus **DD mode** / balenaEtcher / `dd` |
| Older Intel Macs (APM) | ✅ | Hybrid image supports Apple Partition Map |

### C2. NOT supported (hard limits — need different builds)
- **ARM / ARM64** (Raspberry Pi, ARM Chromebooks, Snapdragon, phones) → need an `aarch64`
  Alpine build + device-specific boot (u-boot/UEFI for that board).
- **Apple Silicon (M1–M4)** → ARM64 + Apple secure boot chain; x86-64 images cannot run.
- **32-bit-only i386** → kernel is x86-64.
- **UEFI Secure Boot locked** → disable it or enroll a custom key.
- **Firmware that blocks USB boot** → firmware policy, change in setup.

### C3. To genuinely broaden boot coverage you would need
1. Build separate `aarch64` ISOs (Alpine `aarch64` + matching kernel + overlay) for ARM.
2. Obtain an Apple Developer/enterprise route or an ARM hypervisor for Apple Silicon.
3. Sign the UEFI bootloader with a key enrolled in Secure Boot, or ship a MOK workflow.
4. Device-specific initramfs/dtb for single-board computers.

These are substantial, separate engineering projects — not changes to this x86-64 image.

---

## D. What is honestly NOT achievable in this project
- Running native Kali ELF binaries *inside the browser tab* (WebAssembly cannot load ELF).
- Raw 802.11 injection, SDR, GPU cracking, kernel modules from a web page.
- A single ISO that boots every CPU architecture and locked firmware.
- "All of Kali fully working" without installed host tools, hardware and authorization.

---

## E. Quick-start checklist
```
[ ] Modern browser (Chrome/Edge/Firefox)
[ ] Open app/index.html  OR  run scripts/start_server.ps1 → localhost:3210
[ ] Login root / toor
[ ] (optional, for real host tools) Node 18+ → node scripts/nx-bridge.js → paste token
[ ] (optional, for live recon) internet access
[ ] (for bare-metal boot) x86-64 PC, Secure Boot off, ISO flashed in DD mode
[ ] (for tools) install desired binaries on the host + capture rights
[ ] USE ONLY ON AUTHORIZED SYSTEMS
```

All current requirements (level A) are satisfied and verified. Levels B and C are enabled
through the Host Bridge and correct flashing; the remaining limits are physical hardware and
firmware constraints, documented here rather than papered over.
