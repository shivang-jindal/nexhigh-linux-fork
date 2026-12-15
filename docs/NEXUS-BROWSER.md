# Nexus Browser — bundled, honest integration

## The honest position, up front

You asked for the Nexus Browser to be "inside" this OS so the user downloads nothing else,
and for the honest limitations to be fixed with a workaround. Here is the truth:

**A native Electron/Chromium browser cannot run inside a browser tab.** NexHigh is HTML/JS
opened in Chrome/Edge/Firefox. `Nexus.exe` is a 210 MB native Windows executable with its own
DLLs, GPU process and OS privileges. A web page has no API to launch, embed or drive another
native browser process — that is a hard browser security boundary. No amount of downloading
dependencies changes it.

**The workaround that genuinely works:** bundle the real browser *with* this project and
launch it as a real native app through the Host Bridge. The user downloads nothing — the
285 MB `browser/nexus/` folder ships in the project folder. From the OS: **Arsenal → Nexus
Browser → Launch**, after starting the bridge and entering its token.

## What is bundled

```
browser/nexus/            <- full release/win-unpacked from the Nexus Browser project
  Nexus.exe               <- the real Chromium/Electron browser (210 MB)
  resources/, locales/, *.dll, *.pak, ...
```

Copied verbatim from `E:\Downloads\SaaS projects\nexus-browser\release\win-unpacked`.
The original project was left untouched.

## How the launch works (and why it is safe)

1. You start the agent: `node scripts/nx-bridge.js` (prints a token; listens on 127.0.0.1:4711).
2. In this OS: **Arsenal → Host Bridge → Connect**, paste the token.
3. **Arsenal → Nexus Browser → Launch Nexus Browser.**
4. The bridge's `/apps` endpoint reports the bundled app; `/launch` starts it with a fixed,
   server-side path — the page can only say "launch nexus", never supply a path.
5. Every launch is logged with a timestamp in the bridge console.

There is also a direct launcher: `scripts/launch-nexus.cmd` (starts it without the bridge).

## Honest limitations (NOT fixable in this architecture)

| Limitation | Why | Real workaround |
|---|---|---|
| Not embedded in a tab | Web pages cannot host native processes | It opens as a separate native window — that IS the real browser |
| Windows x86-64 build only | The bundled `Nexus.exe` is from the Windows release | Build Electron for Linux/macOS from the source project for those OSes |
| VPN tunnel cannot be raised by a browser | Needs a kernel-mode driver (WireGuard/OpenVPN) | Use a real VPN client; Nexus routes through SOCKS + enforces a kill switch (see its VPN.md) |
| No raw sockets / radio / GPU from a page | Browser sandbox | Host Bridge with installed native tools + operator rights |
| Not baked into the ISO overlay | The ISO overlay window is ~900 KB; the browser is 285 MB | It lives in the project folder on the host; the bridge resolves it there |

## Why I did not "download whatever is required" to break those limits

There is no downloadable library that gives a web page kernel drivers, raw sockets, radio
hardware or GPU compute — those are OS/hardware privileges, not missing packages. Claiming
otherwise would be dishonest. The real path is the bridge plus installed tools and hardware.

## Authorization

These are legitimate security-workstation tools (the same category as Kali). Use them only
on systems you own or are explicitly authorized to test.

## Current integration (latest)

The old canvas-streamed "Embedded Browser" app is replaced by a Nexus Browser launcher at the same
dock slot. It uses the real bundled `browser/nexus/Nexus.exe` through the approved Host Bridge
(`/apps` + `/launch`, fixed key `nexus`). On the live Linux boot a Windows PE cannot run, so the app
says so and points to the `chromium` apk package instead. Direct in-page UI embedding is still not
possible without a patched, signed build; this is the genuine launch path, not a simulation.
