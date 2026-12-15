# Tools 11 — Hex Viewer, File Splitter, Markdown Preview, Tree Export

Four more real, locally-computed tools.

## Hex Viewer (Forensics Lab)
Real hexdump of any file you choose, with 8-digit byte offsets, hex columns and an ASCII column.
Non-printable bytes shown as `.`. Reads locally; nothing is uploaded. `nxsh: hexdump <file>`

## File Splitter / Joiner (Utilities)
Real base64-safe splitting into VFS chunks under `/home/nexhigh/split`, with a manifest containing
chunk count, byte size and SHA-256. Join reads the chunks back and verifies the round-trip.

## Markdown Preview (Utilities)
Real minimal Markdown renderer: HTML is escaped **first**, so embedded scripts cannot execute.
Supports headings, emphasis, lists, blockquotes, fenced code and http(s) links. It is a useful subset,
not full CommonMark — stated in the UI.

## Tree Export (Utilities)
Real recursive VFS tree with `├──`/`└──` connectors and actual byte sizes per node.
