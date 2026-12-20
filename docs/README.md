# 🐉 NexHigh Linux 2.0 — “Obsidian Serpent”

A **complete Kali Linux–style penetration testing workstation that boots inside your browser.**
No installation, no build step, no dependencies — open `index.html` and you're running a
Kali-inspired desktop OS environment with **21 arsenal tools**, a multi-tab Linux shell,
a boot sequence, login manager, window manager and dock.

> **Why this instead of a real OS?** A true OS needs a kernel, drivers and an installer.
> NexHigh takes the *usable core* of Kali — the tool workflow — and makes it instantly
> runnable, off-grid, and portable on any machine (it fits in a folder).

---

## 🚀 Launch

- **Option A (offline):** double-click `index.html` (Chromium/Edge/Firefox).
- **Option B (served):** `npx serve .` or any static server, then open the URL.
- **Login:** `root` / `toor` (press Enter — hint's on screen).
- **Keyboard:** `Alt+A` = arsenal menu · `Ctrl+Alt+T` = new shell · `Alt+W` / `Alt+M` / `Alt+Enter` = close / minimize / maximize the focused window · `Tab` = autocomplete · `↑/↓` = history · `Ctrl+R` = bash-style reverse-i-search over history (Enter runs the match, Esc keeps typing) · `|` pipes and `>` `>>` redirections work.

### 🔌 Host Bridge — use REAL tools installed on your machine
A browser page cannot execute host binaries on its own. But you can opt in to a small local
companion agent that lets this OS detect and run your real installed tools:

```bash
node tools/nx-bridge.js           # on the host — prints a token, listens on 127.0.0.1 only
```
Then open **Arsenal → Host Bridge**, paste the token, and Connect. In nxsh: `host list`,
`host <tool> [args]`, `bridge off`. The agent uses a token, a command whitelist (edit the
list at the top of the file), `spawn(shell:false)`, timeouts, and logs every execution.
Tools are labeled REAL only when the bridge actually detects and runs them; without it,
network/GPU/hardware tools stay honestly-labeled simulations. Nothing is hidden or auto-started.

---

## 🧰 The Arsenal (164 apps after edition filtering; 173 registered at login)

### Recon
| Tool | What it does | Real? |
|---|---|---|
| **nxmap** 📡 | TCP port probe (20 ports), DoH DNS recon (A/AAAA/MX/NS/TXT/SOA/CNAME/CAA), **live subdomain sweep** against a 90-entry candidate list | ✅ DNS is real (dns.google); TCP probes are honest browser-fetch probes |
| **WebRecon** 🌐 | Fetches a page (direct → CORS-proxy fallback), fingerprints 10 tech stacks, extracts links/forms, scans for sensitive patterns — plus **🎯 Path probe**: live dirb-lite check of `/robots.txt`, `/sitemap.xml`, `/.env`, `/.git/config`, `/admin`, `/wp-login.php`, `/backup` with status + snippet | ✅ |
| **NexIntel** 🕵️ | OSINT hub: **GeoIP locate** (ipwho.is — city/ISP/ASN/tz/coords), **cert-transparency subdomain harvest** (crt.sh CT logs), **urlscan.io scan-history search**, **robots.txt/sitemap.xml harvester** with Disallow-rule extraction | ✅ live public APIs |
| **HTTPForge** 🚀 | Raw HTTP request builder (editable request text) → status/latency/headers/body, **security-header grader** (HSTS · CSP · XFO · XCTO · Referrer-Policy · Permissions-Policy → % hardened score) | ✅ real fetches |
| **wafw00f** (`js/cmds.js`) | Terminal command — **passive WAF/CDN fingerprinting** from real response headers: Cloudflare (`cf-ray`), Sucuri, Incapsula/Imperva, Akamai, AWS WAF, NAXSI, StackPath, DDoS-Guard, F5 (TS= cookie); a 403 on a benign GET is itself reported as a block signature. Aliases: `waf`. Honest limit stated in output (header-matching only; no active probe paths in a browser) | ✅ passive header analysis |

### Crypto (everything here is textbook-real)
| Tool | What it does | Real? |
|---|---|---|
| **HashLab** 🔓 | MD5/SHA-1/SHA-256/SHA-512/FNV-1a, hash type identification, **dictionary cracker** (rockyou-lite + custom candidates, live progress) | ✅ (verified: md5('test') = canonical digest) |
| **CryptVault** 🔐 | **AES-256-GCM** + PBKDF2-SHA256 (up to 2,000,000 rounds) → portable `.nxvault` JSON containers. Tamper-proof via GCM auth | ✅ WebCrypto |
| **StegoStudio** 🖼️ | **Real LSB image steganography** — embeds an encrypted payload bit-by-bit into pixel R/G/B channels of a PNG you can re-open and extract | ✅ canvas bit-level |
| **CipherLab** 🧮 | Caesar, ROT13, Vigenère, Atbash, XOR, Base64, Morse + **χ² frequency attack auto-cracker** ranked across all 26 shifts | ✅ |

### Exploits (retired in this fork)

These modules still exist in the source tree but are **removed at startup** by `app/js/edition.js`
(`OFFENSIVE_REMOVED`); the teaching simulators were consolidated into the **Simulation Lab** app.
`app/js/apps/attack.js` and `app/js/apps/xploit.js` are intentionally not loaded.

| Tool | What it did |
|---|---|
| **PayloadForge** ⚗️ | Payload DB: XSS (incl. WAF-bypass variants), SQLi per-DB, command injection, path traversal, SSTI, XXE, NoSQL, JWT attacks — with encoding layers |
| **WordlistSmith** 📜 | Crunch-style generator (charset/length/leet/years/suffix), combinator mode, entropy stats, instant .txt export |
| **HydraX** 🔥 | Brute-force campaign *simulator* with real pacing (threads/delays/lockout theater) — legal local target |
| **ShellForge** 🐚 | Reverse/one-liner builder for bash, python, nc, php, perl, powershell, msfvenom + handler recipe |
| **nxsploit** 💥 | Module database (exploits + auxiliary, ranks/CVSS), **payload recipe generator**, and a **post-exploitation session sandbox** with a fake victim filesystem (`ls`, `cat`, `hashdump`, `screenshot`, `exit`) |

### Forensics
| Tool | What it does | Real? |
|---|---|---|
| **ForensicsLab** 🔬 | Drop any file → SHA-256, magic-byte identification, **paginated hexdump**, printable strings extract, per-4KB entropy map | ✅ |
| **LogSentry** 🧢 | Apache/nginx-style log analysis: top talkers, status-line stats, brute-force correlation, sensitive-path detection | ✅ |
| **PacketDeck** 📦 | **Imports real .pcap files** (Wireshark exports, LE/BE, micro & nano) → full Ethernet/IPv4/TCP/UDP/HTTP/DNS/TLS dissect, cleartext-credential flagging, **Follow TCP Stream**; plus the synthetic builder that exports a genuine Wireshark-readable .pcap | ✅ (import verified byte-for-byte) |
| **DiskLab** 🧲 | Real disk-image forensics: MBR + GPT partitions, FAT12/16/32 filesystems, **deleted-file (0xE5) recovery**, magic-byte carving (JPEG/PNG/GIF/PDF/ZIP) | ✅ |

### Ops
| Tool | What it does |
|---|---|
| **ReportForge** 📄 | Aggregates every tool's run artifacts into a **markdown pentest report** and downloads it |
| **Files** 🗂️ | Virtual filesystem browser (right-click → delete/open in editor) |
| **Settings** ⚙️ | Dark/light themes, achievements board, session export, factory reset |
| **nxsh Terminal** 🖥️ | Multi-tab shell — **200+ commands & aliases** (Kali-parity: real/probe/GUI/apt tiers — see `bootlab`, `bootx` below) |
| **BootLab** 🥾 | Boots **real systems in v86**: the embedded NexHigh x86 kernel (offline), download-and-boot **KolibriOS** & **FreeDOS 1.4** (SHA-256-pinned before the CPU starts), any local `.img`/`.iso` from disk — plus honest **simulated** macOS/OpenCore, Windows BootMgr, GRUB2, rEFInd and LILO screens. Terminal: `bootx kernel|kolibri|freedos|sim <name>|<url>` |

### Shell superpowers (beyond a normal toy shell)
- **Pipes `|` and redirection `>` `>>`** chain any command's real output
- **Environment variables** — `$HOME`, `$PWD`, `$RANDOM`, `export`, `printenv`, `env`
- **Globbing** — `ls *.txt`, `cat /etc/*` expand against the live filesystem
- **Real gzip** — CompressionStream-powered `gzip`/`gunzip` verified round-trip
- **Command timing** — `time <cmd>` prints real wall-clock/user/sys
- **Systemd-style ops** — `systemctl`, `journalctl`, `dmesg` (reads the actual boot log)

---

## ⚡ Improvements over stock Kali

1. **Zero-boot portability** — full workstation in a folder, boots in 2 seconds anywhere.
2. **Unified artifact store** — every scan, crack and capture flows into ReportForge automatically.
3. **Gamified learning** - 38 achievements ("Hash Killer", "Traffic Weaver", "Intelligence Tick"…) track your actual tool usage.
4. **Honesty labels** — real vs simulated capabilities are labeled inside the UI, in About, and here.
5. **Cross-tool chaining** — every tool that produces a next-step has one-click jumps (nxmap → WebRecon → PayloadForge → Report).
6. **Multi-tab terminal** with pipes, redirection, tab-completion, history — and a bash-style **Ctrl+R reverse-i-search** that greps real history, cycles matches, executes the accepted match (things stock Kali terminals don't do together out of the box).

## 📁 Layout
```
index.html          boot + desktop markup
css/                base · desktop (WM) · apps styles
js/fs.js            virtual filesystem (localStorage-persisted)
js/common.js        hashing, AES, encoders, net fetch, achievements
js/wm.js            window manager (drag/resize/minimize/maximize)
js/terminal.js      nxsh multi-tab shell
js/cmds.js          200+ shell commands & aliases (Kali-parity pack: real/probe/GUI/apt tiers)
js/kali-pack.js    FULL Kali command-space pack → 587 registered tool names (awk/sed engines, coreutils II, Kali registry, `kali` meta-command)
js/apps/bootlab.js  v86 Boot Lab (real Halcyon/KolibriOS/FreeDOS boots + honest bootloader sims)
js/apps/*.js        recon | crypto | forensics | osint | system … (78 app modules; attack.js/xploit.js are retired)
js/boot.js          boot sequence + login manager
js/desktop.js       icons, dock, start menu, context menus, hotkeys
js/init.js          bootstrap
js/arsenal-loader.js ordered, non-blocking loader for app modules
kernel/             REAL x86 kernel: boot.asm + built images + in-browser v86 emulator
build/bootable/     Alpine live-ISO: overlay builder + nexhigh.apkovl.tar.gz + boot README
```

## 💿 Bootable — three real paths

**A + C · One-file flashable ISO (the real deal)** — `bootable/nexhigh-linux-3.22.7-x86_64.iso` (~66 MB) is
the stock Alpine virt 3.22.7 **repacked with our overlay baked in** (`nexhigh.apkovl.tar.gz` at the ISO root,
mastered with xorriso using Alpine's own boot recipe: dual El Torito BIOS isolinux + UEFI `efi.img`,
isohybrid MBR + GPT/APM). Flash it raw to a USB stick with Rufus (DD mode) / balenaEtcher / `dd` and boot —
the same stick works on BIOS and UEFI. Boot-verified live in v86: SeaBIOS → `ISOLINUX 6.04` loads and
launches `vmlinuz-virt`. OpenRC runs our `nexhigh` service, `/opt/nexhigh` carries the whole web arsenal
served on `:8088`, and tty1 becomes a real Linux text shell. Full steps + repack recipe:
`bootable/README-BOOT.md`.

**A-alt · Keep-stick-FAT32 copy method** — extract the stock `bootable/alpine-virt-3.22.7-x86_64.iso`
contents to USB root and drop `bootable/nexhigh.apkovl.tar.gz` beside them; no raw write needed.

**C · Hybrid boot (built into the ISO)** — boot order is *text first, graphics second*: tty1 respawns
`/sbin/nexhigh-text`, a genuine Alpine tty with `net` / `install` / `kiosk`; it self-installs X +
firefox-esr on first boot and kiosk-launches the full graphical NexHigh desktop against the local httpd.

**B · From-scratch hobby kernel** — `kernel/boot.asm` is a genuine NASM-written MBR + 32-bit
protected-mode kernel with native VGA screen + PS/2 keyboard handling and a `nexsh` prompt
(`help clear echo ver about whoami uptime panic reboot halt`). Open `kernel/emulator.html` in any
browser to run the real image inside the bundled v86 x86 emulator — the `panic` command even takes
the CPU down with a true ring-0 divide fault, and `reboot` performs a real 8042 controller reset.

**BootLab — boot *other* real systems from inside the OS** — the **BootLab** app (`js/apps/bootlab.js`,
also on the flashable ISO via `/opt/nexhigh`) runs a v86 bench: it boots the embedded Halcyon kernel offline,
**downloads and boots real KolibriOS and FreeDOS 1.4 floppies** (pinned SHA-256; in-browser ZIP+deflate for the
FreeDOS zip), boots any local `.img`/`.iso` you pick from disk, and shows **honest simulations** of what it
physically cannot run (macOS/OpenCore, Windows BootMgr, GRUB2, rEFInd, LILO — the browser is an i686-class PC
with SeaBIOS; x86-64 kernels, AppleEFI and NT-loader never pretend otherwise in this build). Shell entry:
`bootx help`. The bench itself is live-workstation tooling: **Ctrl+Alt+Del** sends a real scancode-based
reset to the emulated PC, and **⤓ export boot log** writes `bootlab-<name>.txt` with the actual VGA text
screen of the running machine (or the full simulated walk-through) — plus SHA-256 progress bars on every
guest download and CRT-styled screens in the UI.

## ⭐ Special NexHigh Features of Note (Kali-parity, honesty-first)

| Kali feature | NexHigh equivalent | Honest status |
|---|---|---|
| **ISO customization** (metapackages, live-build recipes) | **`recipes/` profiles + `tools/iso-recipe.js`** — a JSON profile (hostname, MOTD, branding, boot theme, text-side file overrides) is baked into a custom overlay and patched into a *copy* of the flashable ISO with full MD5 verification: `node tools/iso-recipe.js quiet` → `bootable/nexhigh-quiet-3.22.7-x86_64.iso`. `recipe list` in nxsh explains it; the recipe layer (`js/recipe.js`) applies at boot. Starters included: `quiet` (bland workbench, boots into Undercover) and `redteam` (RTHQ opsec banner) | ✅ real (build scripts public, dependency-free) |
| **Live USB + persistence** | The same mechanism Alpine gives us: flash the ISO, and `nexhigh.apkovl.tar.gz` on the media is applied at every boot — settings and `/opt/nexhigh` customizations persist by design | ✅ real |
| **LUKS nuke option** | **`nuke`** nxsh command — one-stroke duress wipe of all browser-side state (VFS, snapshots, achievements, logs) behind a `--yes` confirm gate | ✅ real, with stated limits |
| **Kali Undercover** | **`undercover`** — instant bland corporate re-theme (`[data-theme="undercover"]` in `css/base.css`) while every tool stays live; toggle via nxsh, Settings (🥼 tile) or the desktop right-click menu | ✅ real (cosmetic disguise — nothing is hidden, and it says so) |
| **Kali Unkaputtbar** (Btrfs snapshots) | **`snapshot save|list|rollback|delete`** — full virtual-filesystem images in a ring of 8, instant rollback, all live-verified | ✅ real (browser-storage snapshots, not Btrfs — stated in output) |
| **Kali Everywhere** (ARM/cloud/containers/WSL) | Web OS (any browser, `file://` offline) + flashable x86_64 ISO + bootable text console; build scripts public for both media paths | ⚠️ honest scope: no ARM/Cloud/WSL prebuilds |
| **Win-KeX** | N/A — no WSL build | ❌ not applicable (honest) |
| **NetHunter** | N/A — no Android build | ❌ not applicable (honest) |
| **The Industry Standard** | ⚠️ **NexHigh is not that** — it is a honesty-first teaching/workbench clone. Kali earned its lineage from BackTrack; NexHigh cites it and stays in its lane | — |

`nuke` and `snapshot` land in nxsh with full help text; achievements `undercover` (🥼 Wallflower) and
`snapshooter` (💾 Time Agent) reward trying them.

## 🐍 Full Kali command-space (`js/kali-pack.js`)

Every command name that exists in the Kali distribution is registered in nxsh — **584 commands total**.
Three honesty tiers, exactly like Kali's own package system but browser-truthful:

| Tier | Count | Behavior |
|---|---|---|
| **real** | 288 | Actually runs — a real nxsh implementation (awk, sed, xargs, tee, nmap, gobuster, wafw00f…) or a direct alias onto one (`dnsutils`→`dig`, `feroxbuster`→`dirsearch`, `rahash2`→`sha256sum`) |
| **GUI-engine** | 148 | Opens the integrated GUI engine that really implements the tool family (`burpsuite`→HTTPForge, `hashcat`/`john`→HashLab, `volatility`→ForensicsLab, `maltego`/`theharvester`→NexIntel, `scapy`→PacketDeck…) |
| **honest** | 148 | Prints exactly **why it cannot run in a browser sandbox** (raw 802.11 frame injection, raw sockets, native ELF, GPU/OpenCL, kernel modules, Bluetooth/SDR hardware) + the real path (`apk add <pkg>` on the flashable ISO / a real Kali install) |

**Meta-command:** `kali count` · `kali list [category]` · `kali find <keyword>` · `kali info <tool>` —
introspects the whole registry (categories: Info Gathering, Vuln Analysis, Web Analysis, Password,
Wireless, Bluetooth, SDR, Hardware, Exploitation, Post-Exploit, Sniffing, Forensics, Reporting,
Stress, VoIP, RE, Shells…).

**Real data-analysis engines added** (all pipeline-aware, `a | b | c` tested):
- **awk** — working interpreter subset: BEGIN/END, `/re/` patterns, `$1..$NF`, NR/FNR/NF/FS/OFS,
  arrays with auto-vivification + `for (k in a)`, sub/gsub/match/split/index/substr/sprintf,
  if/while/for, arithmetic & compound assignment, safety-capped loops.
- **sed** — stream editor: `s///` with `g`/`i`/backrefs (`\1`, `&`), `d`, `p`, `q`, `y///`,
  line-number and regex addresses incl. ranges and `!` negation.
- **coreutils II** — `seq xargs tee nl tac rev comm paste join split column printf fold expand
  unexpand iconv od cmp cksum sum shred realpath readlink test/`[` true/false sleep yes
  md5deep sha256deep hashdeep unshadow more/less alias unalias export unset set eval source .`
- **shell upgrades**: bash-faithful **alias expansion** at invocation, quote-aware pipe/redirect
  splitting (`printf "a|b"` and `awk '{…$1…}'` no longer break), and `$VAR` expansion that
  respects single quotes (bash rules).
- **smarter not-found**: `airodumppp` → "closest command: airodump-ng"; every registered Kali
  tool answers by name.

   • **587** Kali tool names registered in NX.kaliTools (680 shell commands at runtime).

## 🔬 Real forensics & cracking engines (`js/crackpack.js`, `js/apps/disklab.js`)

Everything on the "can't do in a browser" list was re-audited and everything *buildable* was built:

**Real hash cracking (`crack`, `hashcat`)**
- Pure-JS **MD5 + SHA-256** (sync, verified against node:crypto on 8 vectors incl. unicode & 1000-char inputs);
  **SHA-1/384/512** via SubtleCrypto — all five algorithms, multi-hash files, `--algo auto` detection.
- **best64-lite mutation rules** (`--rules`): capitalization, upper/lower, reverse, leet-speak,
  years 1990–2026, digit/symbol suffixes.
- Word sources: built-in 110-password rockyou-lite + any VFS wordlist (`--file`) + cupp/crunch/mp output.
- **Honest, measured throughput**: every run prints its real H/s (browser CPU tier, typically
  10k–150k) and never pretends to be hashcat+GPU. Progress, time-cap, and candidate cap are stated.

**Real wordlist generators**
- `crunch MIN MAX CHARSET [-o file] [-t @,%^]` — true charset-product enumeration (pattern classes
  like real crunch), 200k-line honest cap.
- `mp` / `maskprocessor ?u?l?d?… [--increment] [-o file]` — maskprocessor syntax, ?h hex / ?b byte classes.
- `cupp --name x --pet y --year z …` — profile-based personal wordlists (caps, digits, years, cross-combos).

**Real packet analysis (PacketDeck)**
- **Imports classic `.pcap` files** (libpcap v2.4, little & big endian, micro & nano timestamps,
  Ethernet + VLAN) — get one from Wireshark (`File → Export → pcap`) or use `fixtures/sample.pcap`.
- Full dissect: Ethernet → IPv4 → TCP/UDP → **HTTP (method/path/status + cleartext credential
  extraction from POST bodies) → DNS (query names) → TLS** tagging.
- **Follow TCP Stream** — bidirectional reassembly of every TCP conversation.
- The old synthetic builder still works, and exports now carry a correct link-type (verified round-trip).

**Real disk-image forensics (DiskLab)**
- **MBR** parser (0x1BE partition table, bootable flag, LBA, 55AA signature) and **GPT**
  (EFI PART header + entry array, type-GUID naming).
- **FAT12/16/32**: BPB validation, cluster chains, FAT32 root-cluster walk, subdirectories,
  long-filename (LFN) entries, volume labels.
- **Deleted-file recovery**: 0xE5 directory entries get their 8.3 names reconstructed, and if the
  FAT chain wasn't zeroed on delete, the content is read back through the chain.
- **Magic-byte carving**: JPEG/PNG/GIF/PDF/ZIP located by header *and* end marker, saved as
  standalone files with hex/preview.
- Works on any `.img/.dd/.raw/.bin` you load — try `fixtures/fat16.img` (real FAT16 volume with a
  live file, an LFN-free layout, a deleted `FLAG.TXT` and a carvable JPEG).

Impossibilities stay honestly impossible: no GPU/OpenCL cracking (the UI says so and measures the
real CPU rate), no raw 802.11 injection, no ext4/NTFS *write* — ext4/NTFS *parsing* is future work,
and DiskLab says so instead of faking it.

## 🥇 Competitive analysis (web data, Nov 2026) — where NexHigh actually wins

Anchored on the **Kali Linux 2026.3 release** (Oct 26 2026 — build-scripts refresh, KDE Plasma 6.7,
new tools `dalfox`, `katana`, `qsreplace`, `rustscan`, `sdrangel`, `snaffler-ng`, 126 package
updates, and a strategic push toward **LLM-driven natural-language command input** via Ollama/5ire)
and on the SaaS/browser competitors (Pentest-Tools.com, HTB AttackBox, Parrot OS):

| Capability | Kali 2026.3 | Parrot / SaaS platforms | **NexHigh Linux** |
|---|---|---|---|
| Zero-install, zero-download start | ~4 GB ISO / 20+ GB install | cloud VM / paid subscription | **open one `index.html` — even from a flash drive, fully offline** |
| Natural-language → command | needs **Ollama + multi-GB model + GPU**, or a cloud LLM | none offline | **`ai <words>` — offline intent engine, no model, no GPU, no network, shows its mapping** |
| `.pcap` analysis | tshark/Wireshark (native) | cloud upload required | **real pcap import + dissect + Follow-TCP-Stream in-browser** |
| Disk-image forensics | Sleuth Kit (native) | — | **real MBR/GPT/FAT12-16-32 parse + 0xE5 deleted-file recovery + carving in-browser** |
| Hash cracking | hashcat + GPU (the gold standard) | cloud/GPU rental | **honest CPU tier: dictionary + best64-lite rules + mask/hybrid modes, measured H/s — never fakes GPU speed** |
| Wordlist generation | crunch/mp/cupp (native) | — | **same tools re-implemented natively in the shell** |
| XSS/param scanning | dalfox (native binary) | paid per-scan | **`dalfox` reflection scanner at the HTTP layer, honest about its limits** |
| Crawling | katana (native) | paid | **`katana` same-origin crawler, real fetches** |
| Honest impossible-tools policy | runs them natively (fine) | simulators unlabeled | **every impossible tool answers *why* + the real path — nothing pretends** |
| Price | free | $30–130/mo | free, no account, no telemetry |
| Bootable ISO | 4.4 GB | — | **69 MB flashable Alpine ISO with the whole arsenal baked in (2 flavor profiles)** |

**The trade we don't hide:** Kali wins wherever raw sockets, radio hardware, or native binaries
are required — that is physics, not effort. NexHigh wins on instant access, offline NL assistance,
real in-browser forensics/packet work, and honesty-first labeling. Both are true at once, which is
exactly the point.

## 📦 Round: real data corpus + protocol toolkits (Nov 2026)

- **Baked ISO profiles** via `tools/iso-recipe.js`:
  - `bootable/nexhigh-quiet-3.22.7-x86_64.iso` — MD5: **aae75f2b419fef9efa60da2b835c2183** (Undercover theme, workbench hostname, silent motd)
  - `bootable/nexhigh-redteam-3.22.7-x86_64.iso` — MD5: **c37a0c11d9b677a9fde59453092c1ccc** (dark theme, Red Team HQ hostname, OPSEC MOTD)
  - Both verified: in-ISO overlay MD5 matches recipe overlay gz

- **Embedded the real SecLists `darkweb2017_top-1000` corpus** (fetched live from
  danielmiessler/SecLists, MIT-licensed, deduplicated → 996 entries). The cracker's builtin
  dictionary went 110 → 1,106 candidates; HashLab picks it up automatically.
- **`jwt` — a real JWT toolkit**: decode + claim inspection (exp/iat/nbf with human-relative
  times), HS256 signature verification via WebCrypto HMAC, RS256/RS384/RS512/ES256 verification
  from a pasted PEM public key (SPKI via WebCrypto), `--tamper` alg:none forgery demo, and a
  `--crack` dictionary attack on the HS256 secret (found a `monkey`-grade secret live in <1 s).
- **`certparse` — a real ASN.1/DER X.509 parser**: TLV walker over PEM or base64 DER; version,
  serial, signature algorithm (real OID decoding), issuer/subject DN, validity with live
  expired/valid verdict, key algorithm + size, subjectAltName (dNSName/IP/URI), and the SHA-256
  fingerprint. `certparse --url host` states the honest browser limit (JS can't see server certs).
- **ForensicsLab deep metadata**: real EXIF parser (JPEG APP1 → TIFF IFD0/ExifIFD/GPS walk —
  camera Make/Model/Software, dates, ISO/exposure/f-number/focal length, GPS → decimal degrees +
  map link) and a real ZIP central-directory lister (EOCD scan → entries, compression method,
  sizes, CRC, encryption flag — surfaces `ENCRYPTED (flag 0x1)` for protected Office entries).
- **PacketDeck honesty fix**: imported packets now keep their real captured frame bytes, and the
  detail pane hexdumps the **actual** bytes (with decoded MACs/ethertype) instead of a rebuilt
  approximation — plus the magic-detector case bug that mislabeled JPEG files is fixed.
- New achievements: Token Wizard (`jwt`), Chain Reader (`certparse`). New suites:
  `tools/test-protopack.js` (25 checks), `tools/test-meta.js` (18 checks) — all green, verified
  live in the browser, and baked into both ISOs.

## ⚖️ Ethics
Network-facing tools are **probing/report tools or clearly-labeled simulators**.
Everything destructive is sandboxed. Do not use wordlists/payloads against systems you
don't have written permission to test — that's both illegal and unprofessional.
