# Libre Tools — games, Kali tools, Debian compatibility

## Linux games (Game Lab → Game Store)
Real Alpine packages installed with `apk add --no-cache <pkg>` on the booted machine via the approved
live bridge. Search and install require explicit approval; installs need internet the first time and
games appear in the **booted Linux desktop menu**, not inside the browser shim.

Curated packages: `supertux`, `openttd`, `minetest`, `dunelegacy`, `chromium` (for web games).

## Kali tools (Security Lab → Kali Live Tools)
Real binaries on the booted Alpine Linux via the live bridge: `nmap`, `tcpdump`, `tshark`, `hashcat`,
`aircrack-ng`, `dig`, `whois`, `openssl`, `strings`, `binwalk`, `apk`. Availability depends on what is
actually installed — use `apk add` first. Hardware-dependent tools need the right adapter/GPU.
Nothing runs without approval.

## Debian / Ubuntu `.deb` files (Developer Lab → Debian Compat)
**The honest problem:** Alpine Linux uses `musl` libc; Debian/Ubuntu `.deb` binaries need `glibc`.
You cannot simply `dpkg -i` them on Alpine.

**The real workaround shipped here:** an operator-run helper
`/opt/nexhigh/scripts/debian-compat.sh` uses `proot` + `debootstrap` to build a Debian rootfs under
`/opt/nexhigh/debian-root`, without replacing Alpine, changing partitions or touching your disk
layout. Commands:

```
debian-compat.sh status
debian-compat.sh prepare          # installs proot+debootstrap, bootstraps Debian (network + ~hundreds MB)
debian-compat.sh install <absolute-path.deb>
debian-compat.sh run <binary-name>
debian-compat.sh remove           # deletes only the Debian rootfs
```

Every action is approved in the GUI and logged. The helper rejects shell metacharacters and validates
binary names. The live bridge whitelist includes this single fixed helper — the page can never send
an arbitrary shell command.

## What still cannot run
- Windows `.exe` installers inside the Linux boot (use the Windows Host Bridge app launcher instead).
- Roblox / Steam / anti-cheat games — they need a native desktop OS and their own runtimes.
- This is not a Debian/Ubuntu OS; it is Alpine with an optional Debian userspace container.
