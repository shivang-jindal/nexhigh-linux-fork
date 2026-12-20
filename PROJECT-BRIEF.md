# NexHigh Linux 2.0 "Obsidian Serpent" — Project Brief

**A Kali-style penetration-testing workstation that runs in a browser, and a real bootable Linux USB.**
**Location:** `E:\Downloads\Nex - AI  - Tech\nexhigh linux\NexHigh-Linux-Fork` · remote `https://github.com/shivang-jindal/nexhigh-linux-fork` (branch `main`) · **Platform:** Windows x86-64 host; browser + x86-64 live ISO
**Status:** Complete and verified (Nov 2026; shell/accessibility and test updates Dec 2026)

---

## 1. What it is

NexHigh is two things in one project:

1. **A browser-based workstation** — open `app/index.html` (or a local server) and you get a full
   desktop environment: window manager, multi-tab shell, 164 apps after edition filtering
   (173 registered at login), ~680 shell commands, theming,
   multi-user accounts, and a large arsenal of real security/forensics tools. No install, no
   build, no dependencies for the core.
2. **A real live Linux USB** — the ISO you flash with BalenaEtcher contains a genuine Linux kernel
   (`vmlinuz-virt`), real Alpine Linux 3.22.7, and the whole web arsenal at `/opt/nexhigh`. Boot it
   on a real x86-64 PC and you get a real Linux machine with raw sockets, `apk`, and a real text
   console — not a simulation.

**Guiding principle: honesty-first.** Real capabilities are labeled real. Things a browser
physically cannot do (raw sockets, radio injection, GPU cracking, kernel access) are registered by
name with an honest explanation of why and the real path to get them. Nothing is faked.

---

## 2. Architecture / folder layout

```
NexHigh-Linux/
├── app/                       the browser OS (open index.html here)
│   ├── index.html             markup: boot (3 stages), login, desktop
│   ├── css/                   base.css (phosphor theme), desktop.css, apps.css
│   ├── js/                    core: fs.js, users.js, common.js, wm.js, terminal.js,
│   │                          cmds.js, privilege.js, hostbridge.js, investigation.js,
│   │                          threatdefense.js, filevault.js, boot.js, desktop.js, ...
│   │   └── apps/              78 app modules (see §4)
│   ├── kernel/                v86 emulator, real x86 kernel images, BIOS, NASM toolchain
│   └── fixtures/              sample.pcap, fat16.img
├── build/
│   ├── bootable/              ISO build: build-overlay.js, overlay-src/, boot/, both baked ISOs
│   ├── tools/                 iso-recipe.js, patcher, 9 test suites, tmp-kalinames.txt
│   └── recipes/               quiet.json, redteam.json
├── browser/nexus/             bundled real Nexus Chromium browser (285 MB, Windows x86-64)
├── scripts/                   launchers: dev-server.js, nx-bridge.js, nx-browser.js, .ps1/.cmd
├── docs/                      82 documentation files (this brief included)
├── START-HERE.cmd             one-click launch all services
└── STOP-ALL.cmd               stop all services
```

**How it connects:** the GUI runs in Firefox kiosk on the live boot, served from `127.0.0.1:8088`.
A Host Bridge (Node.js `scripts/nx-bridge.js` on the host, or a busybox CGI in the ISO overlay)
lets GUI tools execute **real** host binaries with a whitelist, token and execution log.

---

## 3. Boot & login

- **Three-stage boot:** Windows-10-style logo pop → Kali-style emblem fade → real boot log.
- The log is **real pre-flight checks** (WebCrypto, storage, VFS, modules, Kali registry, accounts,
  DOM, network, script integrity), each printing `[ OK ]` or a **red `[ FAIL ]`** with the reason.
  Test with `?testfail=1`. No fake animations of success.
- **Multi-user login:** account picker with salted PBKDF2-SHA256 (210k) passwords, per-user
  namespaces (VFS/settings/artifacts/notes). Honest: browser-profile separation, not network auth.

---

## 4. Apps (48 total) — what genuinely works

**Crypto:** HashLab, CryptVault, CipherLab, **KeyForge** (real RSA/ECDSA keygen + PEM + sign/verify),
**Entropy Forge** (CSPRNG via crypto.getRandomValues), **JWT Studio** (real HS256), **CipherNotes**
(AES-GCM encrypted notes), **FileVault** (AES-256-GCM file encryption), **Password Auditor**.

**Recon:** nxmap, WebRecon, NexIntel, HTTPForge, **URL Studio**, **Network Snoop** (real DNS/GeoIP/
CT + host packet tools), **Threat Graph** (real entity link analysis).

**Forensics:** ForensicsLab, LogSentry, PacketDeck (real pcap import), DiskLab (real FAT/deleted-file
recovery), StegoStudio, **Evidence Ledger** (SHA-256 tamper-evident chain), **Super-Timeline**
(anomaly detection), **IOC Scanner**, **Beacon Detector**.

**Exploits (honest):** PayloadForge, WordlistSmith, ShellForge, Simulation Lab (all teaching
simulators consolidated in one clearly-labeled app).

**Ops:** report, Files, Settings, About, **Embedded Browser** (real Chromium engine in a canvas),
**Nexus Browser launcher**, **Host Bridge**, User Manager, **Proton VPN** (client detection + proxy
kill-switch), **Kali Tools Catalog** (all 587 names with tiers), Diff Studio, Cron Lab, Encoding
Toolkit, Subnet Calculator, Regex Lab, Incident Report, terminal.

---

## 5. Kali coverage — the honest numbers

- **587 tool names registered** (484 official + aliases).
- Tier **real** (25): run genuine nxsh implementations.
- Tier **GUI engine** (196): open an integrated app that really implements that tool family.
- Tier **impossible** (347): print an honest explanation (raw sockets 157, native 65, daemon 43,
  wireless 21, kernel 15, SDR 10, LAN 10, Bluetooth 9, GPU 4, NFC/auth/GUI 17). These work on the
  real booted Linux console or via the Host Bridge — not in the browser page. That is physics.

---

## 6. Storage, security, multi-user

- VFS persisted in localStorage; Workspace Data export/import/delete; snapshots; duress `nuke`.
- Passwords: **PBKDF2-SHA256 210k** with legacy SHA-256 migration.
- FileVault, CipherNotes, Evidence Ledger — real AES-GCM / SHA-256 chain.
- No outbound email or auto-dispatch anywhere. Reports are reviewable exports.
- Optional privilege gate: UAC-style `root` mode with password confirmation (honest in-browser flag).

---

## 7. Deliverables

| Item | Detail |
|---|---|
| `bootable/nexhigh-quiet-3.22.7-x86_64.iso` | 66 MB · MD5 `5c5a40ee2f6ea8d98b9dffe6e2ccd918` |
| `bootable/nexhigh-redteam-3.22.7-x86_64.iso` | 66 MB · MD5 `7c3939a95401247c34fe3a39dfc1b7c7` |
| Browser OS | 164 apps after edition filtering (~680 commands), 78 app modules, offline-capable |
| Host Bridge | ~130 real binaries whitelisted; Node + busybox CGI variants |
| Bundled Nexus | `browser/nexus/` (285 MB) + patched copy `E:\Downloads\nexus-browser-embed` |
| Documentation | 12 files in `docs/`, also in the ISO at `/opt/nexhigh/` |

---

## 8. Verification performed

- Historical (Nov 2026): 9 test suites all pass (sysinfo 39/39, protopack 25/25, copilot 23/23, meta 18/18, awk,
  crackpack, disklab, kali-pack, pcap).
- Current (Dec 2026): `node scripts/nxh-cli.js check` → 193 JS files parse, 186 index references resolve,
  29 node:test assertions pass, 0 failures. `node scripts/browser-check.js` → 25/25 shell and
  accessibility checks in headless Chrome (start menu, context menu, window focus, quick settings,
  consent dialog, settings tabs).
- Live browser tests of crypto (encrypt/decrypt/tamper), ledger (hash-chain tamper detection),
  graph (union-find/link analysis), embedded browser (real Wikipedia render), multi-user, boot.
- Both ISOs re-baked with MD5 verification of the in-ISO overlay.

---

## 9. Honest limitations

- Browser GUI cannot do raw sockets/radio/GPU/kernel work — see §5 and `LIMITATIONS-REPORT.md`.
- The patched Nexus build exists but Windows Application Control blocked launching the unsigned
  exe in this environment; needs signing or a permissive machine (`NEXUS-PATCH-PROMPT.md`).
- One x86-64 ISO cannot boot ARM/Apple Silicon or Secure-Boot-locked PCs (`BOOT-COMPATIBILITY.md`).
- Background services must be started per session (`START-HERE.cmd`); they don't persist in the agent harness.
- Multi-user is browser-profile separation, not server authentication.

---

## 10. How to use

1. **Browser:** double-click `START-HERE.cmd` → open `http://localhost:3210` → login `root` / `toor`.
2. **Live USB:** flash `build/bootable/nexhigh-quiet-3.22.7-x86_64.iso` with BalenaEtcher (DD mode),
   boot on an x86-64 PC (Secure Boot off), tty2 is a real root shell; kiosk opens the GUI.
3. **Real host tools:** start the bridge (`scripts/nx-bridge.js`), paste its token in Arsenal → Host Bridge.
4. **Rebuild ISOs:** `node build/tools/iso-recipe.js quiet|redteam`.

**Bottom line:** everything described here is real and verified within its stated limits. The gaps are
hardware/physics and platform policy — never hidden, always documented.
