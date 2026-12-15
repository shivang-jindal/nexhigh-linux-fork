# Developer Platform — real Linux/npm tooling with honest privilege rules

A new **Developer Lab** suite (dock + start menu) with Dev Hub, DEB Inspector, Semver Lab, Dev Studio
and Host Bridge.

## What is genuinely real here
- **Live bridge:** when the GUI runs on the booted USB kiosk (`127.0.0.1:8088`), the Developer Hub can
  run **real whitelisted Linux commands on the booted Alpine system** through `/cgi-bin/bridge.cgi`.
  The whitelist now includes `apk`, `node`, `npm`, `npx`, `git`, `make`, `gcc`, `g++`. Every command
  requires your explicit approval, is rejected if it contains shell metacharacters, and is logged.
  Outside the kiosk origin the app honestly reports "not on live origin" — it never pretends.
- **Package Catalog:** exact commands such as `apk add nodejs npm`, `npm install -g typescript`,
  `git --version`. Copy them into the real root shell (Alt+F2) or approve them via the live bridge.
- **DEB Inspector:** real `ar` container parsing plus `control.tar.gz` extraction, showing Package,
  Version, Architecture, Depends and Description. `.xz`/`.zst` control archives are reported as
  unsupported — browsers cannot decompress them. **It does not install anything.**
- **Semver Lab:** real semantic-version parse/compare (including prerelease ordering) and
  `package.json` generation/validation.

## Privileges — the honest rule
**Typing a password into a web page does NOT grant OS root.** No fake privilege prompt is shipped.
On the booted USB you have two real options:
1. **Alt+F2** — a genuine root shell; run the command directly.
2. **Live bridge** — whitelisted binaries run as root on the booted machine, only after you approve.

## About `.deb` files
The booted system is **Alpine Linux (musl libc) and uses `apk`**, not Debian's `dpkg` (glibc).
`.deb` packages are not installable there. Debian/Ubuntu `.deb` files must be installed on a real
Debian-based system. This platform inspects their metadata locally and says so plainly.

Windows `.exe` files remain non-executable in this OS.
