# Core OS utilities — File Explorer and system viewers

## File Explorer (dock / Utilities → File Explorer)
A real VFS explorer replacing the old basic Files app:
- Left folder tree, breadcrumb address bar, back / forward / up / refresh
- List and grid views, sortable by name / size / type
- Toolbar: new folder, new file, copy, cut, paste, delete, rename, properties, view toggle
- Multi-select with Ctrl+click, right-click context menu, double-click to open folders or the editor
- Status bar with item count and total size
- Fully offline, backed by the real VFS (localStorage)

Verified: 13 toolbar actions, 5 folder shortcuts, breadcrumbs, folder creation, navigation and cleanup.

## Event Viewer (Utilities)
Real boot errors, session notices and the VFS system log — no invented events.

## Device Manager (Utilities)
Real browser/hardware information: CPU threads, device memory, WebGPU, Web Bluetooth, WebAuthn,
speech synthesis, File System Access, screen size, timezone and language — only what the browser
actually exposes.

## System Properties (Utilities)
Build version, mode, registered app/suite counts, current user and live-kernel status.
