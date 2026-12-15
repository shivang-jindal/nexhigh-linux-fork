# Detailed Limitations Report — NexHigh Linux 2.0

Audit date: Nov 2026. Scope: x86-64 Windows build. Based on actual source inspection.

## 1. Executive answer

**No — NexHigh does not make all of Kali's tools functional.** All 587 registered names exist,
but they split into three honest tiers:

| Tier | Count | Status |
|---|---|---|
| REAL nxsh implementation | 25 | ✅ Actually runs in this browser |
| GUI engine mapping | 196 | ⚠️ Opens an integrated app implementing that tool *family*, not the exact binary |
| Honest explainer | 347 | ❌ Does NOT run — prints why it cannot work in a browser |

39 apps are installed, 622 commands, and the real-stat commands work. Everything below is
why the remaining items do not, and what would be required.

## 2. The 347 tools that cannot work — grouped by hard limit

| Hard limit | Tools | Why it is impossible here |
|---|---|---|
| **Raw sockets** | 157 (dnsmap, arp-scan, zmap, hping3, unicornscan, dns2tcpc, masscan-style scans…) | Browsers can only use HTTP(S) `fetch`. No raw TCP/UDP/ICMP/ARP frames. Needs OS-level socket privileges. |
| **Native ELF binary** | 65 (mimikatz, pypykatz, lazagne, chntpw, gdb, edb, powercat, creddump7…) | WebAssembly cannot load native ELF/PE executables. Needs a real CPU/OS to run the binary. |
| **Daemon / service** | 43 (openvas, gvm, faraday-start, dnschef, miredo, defectdojo-*) | Needs a privileged background service with system rights; a page cannot spawn or own one. |
| **Wireless / 802.11** | 21 (reaver, wifite2, mdk3/mdk4, cowpatty, aircrack-family, eaphammer) | Needs monitor-mode radio frames and a Wi-Fi adapter. No radio hardware is exposed to JS. |
| **Kernel access** | 15 (hostapd, proxmark3, flashrom, ddrescue, ltrace, NFC tools) | Kernel modules / device nodes / hardware buses are unreachable from a sandbox. |
| **SDR hardware** | 10 (rtl_sdr, hackrf_*, gqrx, gnuradio, rfcat, sdrangel) | Needs USB SDR devices and drivers. |
| **LAN / MITM position** | 10 (responder, mitm6, ettercap-text-only, p0f, fragrouter) | Must sit on the local network segment to intercept traffic — a page cannot do ARP/route manipulation. |
| **Bluetooth** | 9 (btscanner, bluelog, ubertooth-*, bluesnarfer) | Needs a Bluetooth stack/adapter. |
| **GPU / OpenCL** | 4 (ophcrack, rainbowcrack, rcracki-mt, pyrit) | Needs OpenCL/GPU compute; WebGPU is not equivalent and is not exposed here. |
| **NFC / RFID** | 4 (mfterm, nfc-mfclassic, proxmark3 family) | Needs NFC hardware. |
| **External auth/AI** | 5 (instaloader, linkedin2username, gemini-cli, shell-gpt) | Needs provider credentials / external services with different auth models. |
| **GUI-only desktop apps** | 4 (code-oss, obsidian, owasp-mantra-ff, arsenal-ng) | Separate native desktop applications, not librarifiable into the page. |

## 3. Commands that are intentionally simulated (not real)

These run and print useful output, but the work is NOT real:

| Command/file | What it actually is |
|---|---|
| `apt` | simulated package manager (status messages, no real packages installed) |
| `sudo` | cosmetic — you are already root in the sandbox; no real privilege change |
| `msfconsole` | prints a framework banner; no real exploit execution |
| `chmod` | simulated permission change in the virtual FS |
| `systemctl` | prints a service list; no real services |
| `mount` | describes virtual mounts honestly |
| `crontab` / `at` | apt-style response; no real cron daemon |
| `useradd` / `passwd` | single-user sandbox store only |
| `nxsploit` app | teaching-exploit corpus + fake victim filesystem ("session sandbox") |
| HydraX app | brute-force lab simulator on a local fake target |
| BootLab simulated boots | honest walk-throughs of macOS/OpenCore, Windows BootMgr, GRUB, LILO, rEFInd (real v86 boots ARE real) |

## 4. Features that genuinely work (for contrast)

- All real-stat commands: `batt`, `memstat`, `nproc`, `sensors`, `sysinfo` (real browser APIs)
- 25 real Kali commands (dnsrecon, wpscan, searchsploit, cewl, hash-identifier, etc.)
- 196 GUI-engine mappings that open real implementations (HashLab, CryptVault, PacketDeck, DiskLab…)
- Real crypto: hashing, AES-GCM vault, JWT HS256, RSA/ECDSA keys (KeyForge), CSPRNG
- Real networking: DoH DNS, GeoIP, certificate transparency, URL parsing, subnet math
- Real forensics: pcap import/dissect, FAT/deleted-file recovery, EXIF/ZIP metadata
- **Embedded Browser**: a real headless Chromium/Edge engine rendering live pages into a canvas inside the OS (clicks/keys relayed over CDP)
- Host Bridge: ~130 real binaries execute on the host when installed (tcpdump, tshark, nmap, hashcat, sqlmap…)
- Persistence: Workspace Data export/import/delete; CipherNotes encrypted at rest

## 5. What limits the Embedded Browser specifically

- It currently drives Edge/Chromium, **not the Nexus UI**. Nexus's hardening blocks the CDP port needed to embed it (see NEXUS-PATCH-PROMPT.md).
- The frame stream is JPEG screenshots at ~8 fps, not a native compositor — fast motion may look soft.
- Requires the browser engine service (`scripts/nx-browser.js`) running on port 4722.
- Cross-origin site behavior is the real site's own behavior (CSP, logins, etc.) — nothing is bypassed.

## 6. Bottom line

The limits are **physics and browser security**, not missing code. The only way to close them is
the Host Bridge with real host-installed tools and operator rights. A kernel or more downloads
cannot change it. Use only on systems you are authorized to test.
