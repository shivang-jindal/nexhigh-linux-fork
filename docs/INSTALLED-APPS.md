# Installed App Launcher — a real medium to run installed apps

## What works (Windows host)
When the shim runs inside Windows via `START-HERE.cmd`, the Host Bridge now has a persistent
allowlist of installed applications in `scripts/host-apps.json`:

- **Arsenal → Developer Lab → Installed App Launcher** lists bundled and registered apps.
- Register an app by giving a short key, a display name and an **absolute path to an existing `.exe`**.
  The bridge validates the key, the path and file existence before storing it.
- **Launch** starts the real Windows application with `shell:false`, no page-supplied arguments and
  a logged PID. Every launch requires an explicit approval dialog in the GUI.
- **Unregister** removes the allowlist entry; it never deletes the file.
- Unauthenticated requests are rejected; only the bridge token authorizes registration/launch.

Verified against a real local bridge: unauthenticated rejected, valid registration accepted, invalid
path rejected, app appears in `/apps`, unregister succeeds.

## What this is NOT
- It does **not** make `.exe` files runnable inside the Linux USB boot. Windows apps need a Windows
  kernel and run on the host machine, launched by the bridge.
- It does **not** auto-install or auto-launch anything. You register and approve each action.
- On the live Alpine USB this launcher reports "Windows host feature only"; use `apk` for real Linux
  software there.

## Path to use
```
Arsenal → Developer Lab → Installed App Launcher
```
Bridge command equivalent: `nxsh: host list` shows detected tools; the GUI handles app launching.
