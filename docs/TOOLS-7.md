# Tools 7 — JSON Beautifier, Line Ending Converter

Two more real text utilities, wired into the existing `Utilities` and `Forensics Lab` hubs — no new
dock entries.

## ✨ JSON Beautifier
Real `JSON.parse` + `JSON.stringify`: validates JSON, reports object type and key count, beautifies
with 2/4-space or tab indentation, and minifies. No regex shortcuts. `nxsh: jsonfix <json>`

## 🔄 Line Ending Converter
Real CRLF/LF/CR detection and conversion via a normalize-then-reemit pass. Shows counts and the
dominant style. Useful when moving scripts between Windows and Linux, where a wrong line ending can
break execution. `nxsh: le <file>` (counts a VFS file's line endings)
