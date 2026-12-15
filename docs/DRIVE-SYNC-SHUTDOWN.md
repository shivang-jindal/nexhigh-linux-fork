# Drive Sync + Safe Shutdown

**Apps:** `Drive Sync`, `Shutdown`, existing `Storage, Export & Reset`, `Backup & Restore`.  
**Goal:** user-chosen persistence + explicit shutdown. **No hidden cloud sync. No USB eject/wipe.**

## What Drive Sync stores

You choose a folder or mounted drive with `Choose drive / folder`. Requires:

- Chromium-style **File System Access API**
- secure context
- write permission
- a writable mounted folder/drive (USB pen drive, internal drive, shared folder)
- browser/OS permissions
- enough space

File written:

```text
nexhigh-profile.nxhprofile
```

With **Create timestamped backup copy**, a second file `nexhigh-profile-<timestamp>.nxhprofile` is written. It contains local NexHigh `nxh.*` keys, including:

- settings
- VFS files/workspaces
- notes/reports
- accounts (local Firebase profile data + local users; **not Firebase cloud passwords**)
- your own local data

**Fat32** per-file size limit ~4 GB; NexHigh profiles are normally much smaller, but check. **FAT32** vs exFAT/NTFS/ext4 depends drive.

## Sync modes

- **Sync now** — explicit write.
- **Sync + backup copy** — explicit write + timestamped copy.
- **Restore from drive** — read `nexhigh-profile.nxhprofile`, confirm, merge keys, reload. Existing keys not in file are kept. No auto-restore.
- **Disconnect + disable**.
- **Enable Drive Sync**.
- **Auto-sync every minute** — separate explicit opt-in; no auto-sync at page load.
- **Sync on NexHigh shutdown button** — separate explicit opt-in; used only by `Shutdown`.
- **OnShutdown** sync happens when you use NexHigh `Sync + shutdown`; it cannot run if you force-close browser, remove USB, lose power, or kill process.
- Directory handles are remembered in browser IndexedDB where supported; permission must still be granted by browser/OS.

## Fallback

If File System Access API is unavailable:

1. **Storage, Export & Reset → Export profile**
2. copy `.nxhprofile` to your drive yourself
3. on next boot, **Import profile**

You can also `Sync data with drive` only in supported secure Chromium contexts. No hidden network upload.

## Shutdown

**Sync + shutdown NexHigh**

1. `FS.save()`
2. `DriveSync.shutdownSync()` if enabled + onShutdown
3. clear + render safe shutdown screen
4. attempt `window.close()`

Browser may refuse `window.close`. It cannot close tabs it didn't open. OS shutdown is separate.

**Sync + power off computer**

1. sync if enabled + onShutdown
2. `FS.save()`
3. require typed `SHUTDOWN`
4. require explicit `NX.runRequest`
5. call `NX.bridge.shutdownSystem()`

**Host Bridge** must be connected + user-approved.

### Bridge endpoint

`POST /shutdown` body `{ "confirm": "SHUTDOWN" }`, Bearer token, localhost only.

- Windows: `shutdown /s /t 0`
- non-Windows Host Bridge: `poweroff`
- Booted NexHigh live: `/cgi-bin/bridge.cgi?action=shutdown&args=SHUTDOWN`, `poweroff`
- No arbitrary shell, no disk wipe, no USB eject.
- Unsaved work in other programs is not protected.
- OS shutdown support varies; cannot verify physical power-off in this authoring environment.

## What cannot happen

- Physical USB removal detection
- drive format/wipe
- safe physical eject (use OS eject normally)
- copy data still held only in RAM
- sync after force-close / power loss / USB removal
- sync Firebase cloud accounts unless you separately sync Drive or Firebase
- sync data if permission revoked / drive disconnected / quota full
- guarantee sync for browser `beforeunload`; only NexHigh shutdown awaits sync

**Safe recommendation:** enable Drive Sync + sync-on-shutdown; press `Sync + shutdown`; verify `nexhigh-profile.nxhprofile` exists; use OS eject; do not pull USB until synced.
