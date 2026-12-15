# Design system — professional vector logos & sub-tools

## Vector icon system (no emoji)

NexHigh now uses a hand-crafted SVG icon library instead of emoji. Every application has its own
distinct mark and brand color, giving the desktop, dock, start menu, window title bars and suite
tabs a consistent professional look.

- **113 hand-drawn glyphs** in `app/js/icons.js` (24×24 viewBox, 1.7px stroke, `currentColor`).
- **87 app→logo mappings** — every registered app has a unique mark + brand color.
- **87 individual SVG logo files** generated into `app/icons/<app-id>.svg` by
  `node scripts/gen-icons.js`. Each is a 48×48 tile with a dark gradient background and a colored
  stroke mark — a real image asset, not a text glyph.
- Brand palette: green / cyan / violet / amber / rose / blue / orange / lime / white, stable across
  light, dark and undercover themes.
- Styles live in `app/css/icons.css`. Status-bar indicators (battery, memory, CPU, FPS) also use
  the same vector glyphs rather than emoji.

## Sub-tools inside tools

A tool can now contain several **sub-tools**. Each suite tool with sub-tools shows a small `N▾`
badge on its tab; opening it reveals a side rail of sub-tools with lazy-loaded panes.

The engine (`app/js/subtools.js`) is generic:
- `NX.subtoolBar(host, defs)` — renders the sub-tool rail and lazily mounts each pane.
- `NX.subtoolApp(id, name, cat, desc, glyph, defs)` — registers a container tool.

### Codec Lab (Security Lab) — 4 sub-tools
- **Base32** — real RFC4648 encode/decode (`nxsh: b32`)
- **Base58** — real Bitcoin-alphabet Base58 with BigInt arithmetic
- **Base64url** — URL-safe Base64 (`-` / `_`, no padding)
- **ROT-N** — real Caesar rotation

### Binary Workshop (Forensics Lab) — 4 sub-tools
- **XOR Brute** — tries all 256 single-byte keys, ranked by English letter-frequency likelihood
  (`nxsh: xorbrute`). Verified: recovers key `0x1a` from `HELLO THE WORLD`.
- **XOR Key** — repeating-key XOR, real and reversible
- **Hex ↔ ASCII** — real UTF-8 conversion
- **Bit Flip** — flip a bit at a byte offset

### Forensic Carving Kit (Forensics Lab) — 3 sub-tools
- **Strings** — printable ASCII runs with byte offsets
- **Signatures** — scans for PNG/JPEG/GIF/ZIP/PDF/ELF/PE/7z/RAR/GZIP/BMP magic bytes
- **Entropy map** — real Shannon entropy per 256-byte block (bits/byte)

## Visual refresh (latest)

- **Colourful common brand mark:** the shared square "N" brand mark now uses a cyan → violet → rose gradient (SVG `linearGradient`). It is used in the top bar, start menu, boot/login screens and favicon.
- **Nicer wallpaper:** `app/assets/wallpaper.svg` — a 1920×1080 angular aurora with violet, cyan, rose and amber facets, faint grid and a subtle central brand mark. Applied via `app/css/wallpaper.css`; fully offline.
- **Top-right cleanup:** the account button no longer inherits the browser default white `rgb(240,240,240)` background; all top-right chips now share one dark, square, bordered style. Privilege badge emoji were replaced with plain text and the brand mark.

## Quick settings tray & dino mascot notices

- **Top-bar tray:** a Windows-style quick-settings button on the right opens a flyout with Network, Bluetooth, Battery status, Brightness, Sound, Settings, Task Manager, Switch user and Log out.
- **Honest controls:** Network/Battery/Bluetooth capability come from real browser APIs (`navigator.onLine`, Battery Status, Web Bluetooth). Brightness and volume sliders affect **this shim only** — a web page cannot change physical display brightness or OS volume. The flyout says so.
- **Dino mascot:** a vector dino built from rectangular blocks in the same cyan → violet → rose palette animates in with a notice, bobs, then leaves. Each notice can be **pinned** (stays until unpinned/closed) or **dragged anywhere** on screen. Notices fire on boot, after downloads, and at the logout decision.

## Latest tools

See `TOOLS-8.md` for ELF Parser, Bencode Reader and Permissions Calculator.

## Official brand logo (user-supplied)

The shared brand mark is now the supplied **NexHigh Accounts** hexagonal knot SVG: a black
hexagonal field with a green outline, six interlocking green bands in 60° rotational symmetry,
and a black negative-space core. The exact SVG is stored at `app/assets/nexhigh-brand.svg` and
exposed as `NX.brandHTML()` / `NX.brandEl()`.

It is used in the top bar, start menu header, boot emblem, boot log, login avatar, UAC dialog and
as the browser favicon. App icons keep their individual colours and distinct glyphs — only the
shared system brand changed.

## Theme polish (latest)

- All search/filter inputs now inherit the dark theme. The cause of the white box was bare
  `<input>` elements without a `type` attribute, which never matched `input[type=text]`.
- Primary buttons and the top-bar ARSENAL button no longer use loud green→cyan gradients;
  they use dark fills with accent borders so they match the rest of the shell.
- The central "N" watermark was removed from the wallpaper SVG.

## Workspace shell (latest)

See `WORKSPACE.md` for the 6 wallpapers, full Settings control panel, Run dialog, notification centre and window snapping.

## Restricted palette (latest)

All decorative colours were limited to **green, blue, purple and red**. Pink, amber, orange,
brown, lime and cream tones were replaced across CSS, the SVG logo set, mascot gradients and
all 10 wallpapers. Brightness and volume sliders now use the phosphor-green accent so they match
the rest of the shell. Run `node scripts/gen-icons.js` and `node scripts/gen-wallpapers.js` to
regenerate the assets.
