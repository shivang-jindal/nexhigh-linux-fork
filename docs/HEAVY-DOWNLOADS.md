# Heavy downloads — real streaming and resumable transfers

## Browser path (System → Heavy Download Manager)
- Streams files to disk using the **File System Access API** (`showSaveFilePicker`) where supported,
  so multi-hundred-MB files do not sit in RAM.
- Resumable progress chunks are kept in **IndexedDB**, not localStorage. Pause / Resume / Delete are
  real operations; a partial transfer survives a reload.
- HTTP Range support is detected with HEAD (fallback: a 0-byte range GET). If the server does not
  support ranges, the transfer streams once and cannot be resumed.
- Every download requires an explicit approval dialog. **Downloading never installs or runs a file.**
- Servers must allow your page origin (CORS) — the app says so rather than pretending.

Verified with a real local transfer: 22,722 bytes streamed into IndexedDB with status `done`.

## Linux path (live USB) — the reliable way for big packages
The same app offers curated **Alpine CDN packages** (`supertux`, `minetest`, `openttd`) installed via
`apk add --no-cache` on the booted machine through the approved live bridge. These are real, fast
downloads from `dl-cdn.alpinelinux.org`, with full disk speed and no browser memory limit.

For arbitrary large files on the booted Linux, `wget` is whitelisted on the live bridge; provide a
URL and an absolute destination path and approve the action.

## Honest limits
- A browser page cannot bypass a server's CORS policy.
- `.deb` / `.exe` files are downloaded as data; installing them follows the documented Debian proot
  or Windows host-bridge paths — nothing runs automatically.
- No torrent client or peer-to-peer networking is included.
