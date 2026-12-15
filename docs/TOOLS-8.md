# Tools 8 — ELF Parser, Bencode Reader, Permissions Calculator

Three more real, locally-computed tools, added inside the existing suites (no dock growth).

## ELF Parser (Forensics Lab)
Real ELF32/ELF64 parsing: magic, class, endianness, type, machine, entry point, section table with
resolved names, and program headers. Static structure only — no code executes. Verified against a
synthetic x86-64 ELF. `nxsh: elfinfo <file>`

## Bencode Reader (Forensics Lab)
Real bencode decode/encode (integers, byte strings, lists, dictionaries) plus a BitTorrent
metainfo summary — name, piece length, pieces, file list and total size. Dict keys are correctly
converted from byte strings to text.

## Permissions Calculator (Utilities)
Real octal ↔ `rwx` conversion including setuid/setgid/sticky special bits.
`755` → `rwxr-xr-x`, `4755` → setuid. `nxsh: chmod <value>`
