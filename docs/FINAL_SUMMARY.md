# NexHigh Linux 2.0 — Final Project Summary

**Status: COMPLETE & VERIFIED — Fri Nov 20 2026**

## Root cause found & fixed (naked HTML)

The desktop was rendering as unstyled "naked HTML" because `css/desktop.css` had been
replaced with a broken 1-rule stylesheet containing invalid CSS (`rgb(0 1px …)`,
typos like `--nx-fg-mutet`, `flex-wrap:white-space`). The invalid `:root` block
invalidated every theme variable, so nothing laid out.

**Fix:** restored the pristine 8.6 KB desktop.css (82+ rules) from the baked overlay
archive (`bootable/nexhigh.apkovl.tar.gz`), then appended valid `#statsBar` + topbar
rules. Result: 88 rules, all desktop selectors present, fully styled UI (verified
live in browser via screenshot).

## Other fixes this round

1. **cmds.js syntax errors** — earlier edits had left orphaned `try`/`catch` blocks and
   a broken "NEW REAL UTILITY TOOLS" section that made the whole file fail to parse
   (which broke ALL 616 commands). Restored the pristine cmds.js from the overlay and
   re-inserted the real-stat command block (`NX.sysStats` + batt/memstat/mem/nproc/
   sensors/sysinfo). Now parses cleanly.
2. **index.html** — was malformed (`<script src=" js/new-tools.js\>` with a stray
   backslash and leading space) and full of UTF-8 mojibake. Rebuilt from the pristine
   overlay copy with a correct `new-tools.js` tag and the stats bar.
3. **new-tools.js** — had ES-module `export` statements (illegal in a plain script)
   and a shadowed `const lower` variable. Rewritten as a clean IIFE attaching
   base64/hexConvert/entropy/passwordgen to `window.NX`. Loads with no errors.
4. **Mojibake** — repaired 9 em-dashes + 3 lightning-bolt glyphs in cmds.js
   (double-encoded UTF-8: `â€"` → `—`, `âš¡` → `⚡`). Scanned all loaded files clean.
5. **ISO build scripts** — `tools/iso-recipe.js` and `bootable/build-overlay.js`
   omitted `new-tools.js` from the web-arsenal file list, so the ISOs had a 404 for it.
   Both now include it.

## Final state — verified live in browser

- Desktop boots → login (`root`/`toor`) → fully styled desktop with 18 icons + dock
- 616 commands registered; all 5 real-stat commands present
- 587 Kali tools registered (484/484 official names)
- new-tools.js (base64/hex/entropy/passwordgen) loaded and callable
- Live stats bar: battery / memory / CPU threads (real browser APIs)
- Zero console errors; zero HTTP 404s for loaded resources

## ISO builds (re-baked with all fixes, MD5-verified)

| Profile | File | MD5 |
|---|---|---|
| quiet | `bootable/nexhigh-quiet-3.22.7-x86_64.iso` | `aae75f2b419fef9efa60da2b835c2183` |
| redteam | `bootable/nexhigh-redteam-3.22.7-x86_64.iso` | `c37a0c11d9b677a9fde59453092c1ccc` |

Both overlays verified: 59 entries each, all key files present, in-ISO overlay MD5
matches recipe gz.

## Round 2 — Simulation Lab, data persistence & cleanup

1. **Simulation Lab app** (`js/apps/simlab.js`) — all teaching simulators are now in ONE
   app under the "Simulation" arsenal category. The standalone HydraX and nxsploit apps
   were removed from the dock/arsenal and re-registered as `NX.simModules`; the Simulation
   Lab hosts them as tabs with an honesty banner and pointers to the REAL tools.
2. **Data persistence** — Settings gained a "Workspace Data" tab: **Export workspace**
   (download all `nxh.*` data as JSON — save it on the bootable USB to carry changes),
   **Import workspace** (restore from that file on any machine), and **Delete stored data**
   (wipe it). All verified live in browser.
3. **Dead code removed** — deleted 5 unreferenced ES-module subsystems (`js/ai`,
   `js/profiles`, `js/settings`, `js/themes`, `js/utils`) that were never loaded and had
   `export` syntax that would error as plain scripts. Also cleaned up 40+ temp debug files.
4. **Reference fixes** — all `NX.open('hydra'|'xploit')` callers (recon app, cmds.js,
   VFS seed) now point to `simlab`. Added `simlab.js` to both ISO build scripts.
5. **Aesthetics & audit** — all 23 apps mount without errors; verified base64/hex/
   entropy/passwordgen + real MD5 hashing work; zero console errors; proper UTF-8 titles.

## Round 3 — full hacker-theme CSS, privilege protection & functional HTTP app

1. **Hacker-themed CSS rework** — `base.css` palette rewritten to a dark phosphor-green
   terminal aesthetic (`--accent:#00ff66`, body `rgb(2,6,4)`), CRT scanline overlay + glow
   (pointer-events:none, never blocks clicks), green matrix grid + faint falling-column
   texture on the desktop, green-tinted panels. All hardcoded accent colors migrated;
   `undercover` (bland) theme preserved. CSS verified: 94/89/153 rules, balanced braces,
   accent confirmed live in browser.
2. **Privilege protection (Windows UAC-style)** — new `js/privilege.js`: a UAC-style modal
   ("Do you want to allow this app to make changes to your device?") gates entering root
   mode. Commands: `root`, `unroot`, `protect on|off|status`. State persists in
   `nxh.priv`. A top-bar badge shows 🔒 PROTECTED / 🔓 UNPROTECTED / 👑 ROOT. The nxsh
   prompt switches to red `root💀nexhigh … #` when privileged. Honest note in the dialog:
   browser-only flag, no real OS privileges. Verified: dialog appears, Yes activates root,
   prompt + badge update, disable-protection bypass works, defaults restored.
3. **Functional HTTP client** — replaced the stub "Nexus Browser" toast button with a real
   HTTP client (URL/method/body/proxy → status, headers, body, with honest CORS note).
4. **Terminal** — tracks all sessions and refreshes prompts live on privilege change.
5. Re-baked both ISOs with all changes (60 entries each).

## Round 10 — Multi-user accounts

- New `app/js/users.js`: accounts with salted SHA-256 passwords in localStorage, a built-in
  root account (legacy `toor`/`root`/empty password), per-user data namespaces (VFS, settings,
  achievements, artifacts, CipherNotes swapped in/out on login), `nxh.users` / `nxh.currentUser`
  state. HONEST: this is OS-style account separation in one browser profile, not network auth.
- Login screen now has a **user picker** (chips) + identity display; `boot.js` rewritten to
  verify credentials via `NX.users.verify()` and call `NX.users.login()`.
- New **User Manager** app (👥) pinned to the dock: list/switch/delete accounts, create accounts,
  change password. nxsh commands: `users`, `whoami2`, `logout`.
- Verified live: root login, created 'alice', correct/wrong password checks, namespace isolation
  across switches, User Manager rendering — zero console errors.
- Both ISOs re-baked and MD5-verified.

## Round 9 — Bundled Nexus Browser (no extra download)

- Copied the real built Chromium browser (285 MB, `Nexus.exe` + DLLs) from the separate
  `nexus-browser` project into `browser/nexus/` so users download nothing else.
- Added a secure `/apps` + `/launch` pair to the Host Bridge with a **fixed** bundled-app
  allowlist (the page can only say "launch nexus", never a path). Added `NX.bridge.apps()`
  and `.launch()`. Fixed a missing `require('fs')` in the bridge and raised the capability
  probe timeout (130-tools detection was slower than 1.5 s) + added a server-side cache.
- New **Nexus Browser** app (🧭) in the dock: shows the bundled path, launch button and an
  explicit honest-limitations panel. Added `scripts/launch-nexus.cmd` (direct launcher).
- Fixed ALL duplicate icons across the 38-app registry (e.g. snoop 🛰️, cidr 🔢, WebRecon 🕸️)
  and renamed the old HTTP-client app (was confusingly also "Nexus Browser") to HTTP Client 📨.
- Wrote `docs/NEXUS-BROWSER.md` (also in the ISO): states up front why a native browser
  cannot run inside a browser tab, and that the workaround is launching it as a real native
  window via the bridge. No "download to break physics" claim — those limits are OS/hardware.
- Both ISOs re-baked and MD5-verified. Browser: 38 unique icons, bundled app detected, launch
  enabled, zero console errors.

## Round 8 — Dock icon fix + REQUIREMENTS.md

- Fixed 3 duplicate icons in the lower dock: Network Snoop 📡→🕵️, CipherNotes 🔐→📝,
  Subnet Calculator 🌐→🧮. Verified 22 dock items with zero duplicate icons in-browser.
- Added `docs/REQUIREMENTS.md` (also baked into the ISO at `/opt/nexhigh/REQUIREMENTS.md`):
  detailed, honest requirements for (A) running the browser OS, (B) making real host tools
  work via the bridge, (C) boot compatibility per hardware/firmware, and (D) what is
  physically not achievable. Both ISOs re-baked and MD5-verified.

## Round 7 — Full Kali catalog, Network Snoop & real boot facts (37 apps)

1. **Kali Tools Catalog** (`kalicat.js`) — all **587 registered Kali tool names** (484 official
   + aliases) in a searchable/filterable catalog: category, description, capability tier
   (REAL / GUI ENGINE / IMPOSSIBLE IN BROWSER) and the detailed honest reason each impossible
   tool cannot run in a browser (raw sockets, radio, GPU, kernel, native ELF…) plus the real
   path to get it. Exposed `NX.kaliWhy` from kali-pack.js for the detailed explanations.
2. **Network Snoop** (`snoop.js`) — REAL network intelligence only: DNS-over-HTTPS records,
   GeoIP/ASN (ipwho.is), certificate-transparency subdomains (crt.sh), live browser connection
   stats (navigator.connection + Resource Timing), and genuine host `tcpdump`/`tshark`/`nmap`
   execution through the Host Bridge when installed. Every result is labeled with how it was
   obtained — no fake scans or invented packet captures.
3. **Host Bridge whitelist massively expanded** — now ~130 real Kali-family binaries across
   recon, web, sniffing, password, forensics, reverse, exploit, wireless and system categories
   (nmap, masscan, tshark, tcpdump, sqlmap, gobuster, hashcat, binwalk, msfconsole, aircrack-ng…).
   They only run if genuinely installed on the host and the user launches the bridge agent.
4. **Boot compatibility documented precisely** — new `build/bootable/BOOT-COMPATIBILITY.md`:
   the ISO has BIOS (ISOLINUX), UEFI (El Torito efi.img), isohybrid MBR and APM — verified.
   It boots on standard x86-64 BIOS/UEFI PCs and older Intel Macs; it cannot boot ARM/Apple
   Silicon, and Secure Boot must be disabled unless keys are enrolled. No GPT header (UEFI
   boots via El Torito). Honest hardware limits stated instead of claiming "any PC".
5. Re-baked both ISOs (75 entries each) and MD5-verified. Browser: 37 apps, zero console errors.

**On "all of Kali working"** — 100% of tool names are registered, and everything that can
physically run in a browser (or via the host bridge) is genuinely implemented. Raw-socket,
GPU, radio and kernel-dependent tools remain honestly labeled IMPOSSIBLE — a web sandbox has
no such capabilities, so faking them would be dishonest.

## Round 6 — 6 more REAL tools (35 apps total)

All six are genuine implementations verified live in the browser:

1. **KeyForge** (`keyforge.js`) — REAL RSA-2048/4096 + ECDSA P-256/384 key generation via
   WebCrypto, SPKI/PKCS8 PEM export, SHA-256 fingerprint, message signing and verification.
   Verified: generated valid PEM keys, signed, and verified the signature successfully.
2. **Password Auditor** (`passaudit.js`) — real offline strength analysis: detects common
   words, sequences, repeats, dates, keyboard walks and leet substitutions, applies entropy
   penalties, and estimates crack times across explicitly stated attacker tiers (online /
   offline CPU / offline GPU). Verified weak vs strong detection.
3. **Diff Studio** (`diffstudio.js`) — real LCS dynamic-programming line diff with add/remove
   stats (same principle as GNU diff). Verified adds/removes on a test comparison.
4. **Cron Lab** (`cronlab.js`) — real 5-field cron parser: steps, ranges, lists, month/day
   names, DOM/DOW OR rule, human description and next-run times computed by stepping the clock.
5. **URL Studio** (`urlstudio.js`) — real WHATWG URL parsing: all components, decoded query
   params, punycode/IDN, and phishing heuristics (IP-literal host, embedded credentials,
   homographs, unusual ports, plain HTTP, malformed percent-encoding).
6. **JWT Studio** (`jwtstudio.js`) — REAL HS256 sign/verify via WebCrypto HMAC-SHA256, plus
   decode/inspection of any JWS with exp/iat/nbf in relative time and alg:none warning.
   Verified: signed a token and verified the signature; alg:none and time claims handled.

All 6 added to index.html, both ISO build scripts and the dock. Both ISOs re-baked (73
entries each) and MD5-verified. Final browser check: 35 apps, zero console errors.

## Round 5 — 5 new REAL, useful features (29 apps total)

All five are genuine browser-native implementations (no simulations), verified live in the
browser with zero console errors:

1. **Subnet Calculator** (`cidr.js`) — real 32-bit IPv4 CIDR math: network, broadcast, first/
   last usable host, host counts, subnet + wildcard masks, binary, IP class, public/private
   scope, and a VLSM planner (smallest block for N hosts). Verified: 192.168.1.42/24 →
   network .0, broadcast .255, 254 usable hosts.
2. **Regex Lab** (`regexlab.js`) — native JS RegExp engine with live match highlighting,
   capture groups, replace mode, g/i/m/s/u/y flags, and quick real patterns (email, IPv4,
   URL, JWT, hex colour, date). Invalid patterns are handled gracefully.
3. **CipherNotes** (`ciphernotes.js`) — REAL encrypted notes: AES-256-GCM + PBKDF2-SHA256
   (210k iterations), fresh random salt + IV per save, GCM tamper detection, encrypted
   verifier for passphrase checking. Notes stored encrypted in localStorage. Verified:
   saved note has no plaintext at rest; wrong passphrase rejected; correct passphrase
   restores; a bug in the first version (salt not persisted) was found and fixed.
4. **Entropy Forge** (`csprng.js`) — REAL `crypto.getRandomValues` CSPRNG: hex, base64url,
   unbiased alphanumeric/password/UUID/dice, and `rnd` nxsh command. Uses rejection
   sampling (no modulo bias) — a 32-bit bitwise bug was found via testing and fixed;
   verified full 0..2³²-1 range with varied values and high-bit coverage.
5. **Encoding Toolkit** (`encoding.js`) — 15 real transforms: URL encode/decode, HTML
   entities, UTF-8 hex, ROT13/Caesar, Morse, reverse, case. Verified: ROT13 of "Hello" → "Uryyb".

All 5 added to index.html, both ISO build scripts, and the dock. Both ISOs re-baked (67
entries each) and MD5-verified. Test suites still pass from the restructured layout.

## Round 4 — Host Bridge (REAL host tools via local agent)

The user proposed: "recognise necessary tools, then let the OS communicate with and use them."
Implemented as a transparent, user-launched local bridge (the standard integration pattern):

1. **`tools/nx-bridge.js`** — a small Node.js agent the operator runs themselves:
   - Binds `127.0.0.1` only, requires a random token shown in its console
   - `GET /capabilities` detects which whitelisted tools are actually installed
   - `POST /exec` runs them with `spawn(..., shell:false)` — no arbitrary shell
   - Command whitelist (editable at top), 2 MB output cap, timeouts, every exec logged
2. **`js/hostbridge.js` + `js/apps/hostbridge.js`** — browser client + "Host Bridge" app:
   - Connect with the token, see detected real tools, run them with output + exit codes + timing
   - nxsh: `bridge <token>` to connect, `host status|list|<tool> [args…]` to run
   - Token persists in `nxh.bridge.token`; `bridge off` disconnects
3. **Verified live**: agent detected 8 real tools on the Windows host (nslookup, curl, ping,
   netstat, whoami, python3, python, git); `whoami` executed on the host via the browser and
   returned the real machine user in ~50 ms; unauthorized commands rejected by the whitelist;
   token auth (401 without it) and CORS both enforced. Zero browser console errors.
4. **Honesty preserved**: a tool is labeled REAL only when the bridge detects and executes it.
   Without the bridge, network/GPU/hardware tools remain honestly-labeled simulations.
5. Re-baked both ISOs with the bridge files (62 entries each).

### Using the Host Bridge
```bash
# on the host machine:
node tools/nx-bridge.js           # prints a token, listens on 127.0.0.1:4711
# in the OS: Arsenal → Host Bridge → paste token → Connect
# then:  host list   |   host whoami   |   host nmap -F 127.0.0.1
```

## Access

- Served: `http://localhost:3210` (dev server, PID managed by start_server.ps1)
- Offline: open `index.html` (`file://`)
- Login: `root` / `toor`
