# App Installer — what can really be installed

## Linux apps: REAL
On the booted USB kiosk (`127.0.0.1:8088`), the **Host Bridge now auto-detects the live CGI bridge**
and uses it for `host` commands. The **App Installer → Linux packages** tab runs real `apk` commands
on the booted Alpine system:

- `apk search <term>`, `apk add --no-cache <pkg>`, `apk del <pkg>`, `apk info`
- Every command requires explicit approval, rejects unsafe package names (letters/digits/`. _ + -`,
  max 64 chars), and is logged by the bridge.
- The live CGI whitelist now includes `apk`, `node`, `npm`, `npx`, `git`, `make`, `gcc`, `g++`.

Installed packages are real Alpine packages running with full OS privileges on the booted machine.

## Windows / native installer files: INSPECTED, NOT EXECUTED
The Installer files tab reads signatures and reports honestly:
- **MSI** — OLE compound document magic `D0 CF 11 E0 A1 B1 1A E1`
- **Windows PE** — `MZ` + `PE` signature, with machine/format when present
- **ELF** — Linux binary magic

None of these can be run here. Windows installers need the Windows Installer service and a Windows
kernel; arbitrary downloaded ELF binaries are unsafe and are never auto-executed. Use the trusted
`apk` repository path above instead.

## Web apps: REAL (sandboxed)
`.html`, `.js` and `.nxapp` files can be imported into the VFS and launched in an isolated iframe —
no network, no desktop access, and only after you approve. These are the only "installers" that run
inside the browser shim itself.

## No fake privilege prompts
Re-entering a password in a web page cannot grant OS root. The only real privilege paths are the
**Alt+F2 root shell** and the **approved live bridge**.
