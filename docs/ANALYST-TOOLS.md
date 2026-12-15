# Analyst tools — 7 more real capabilities

All real algorithms and parsers, all local and offline. No simulation.

## 📜 Certificate Parser
Real ASN.1/DER decoding of a PEM/DER X.509 certificate — version, serial, signature algorithm,
subject/issuer DNs (real OID mapping), validity window with live VALID/EXPIRED verdict, and SAN
extension walk. Honest: signature verification requires a CA chain and is not claimed.
`nxsh: certparse2 <PEM>`

## 🌐 DNS Wire Decoder
Real byte-by-byte decoding of a DNS wire-format message: header (ID/flags/rcode), questions and
answers for A, AAAA, CNAME, TXT. Paste raw hex from a capture or Packet Forge. `nxsh: dnsdecode <hex>`

## 🔎 File Type Identifier
Real magic-byte signature matching (PNG, JPEG, GIF, PDF, ZIP, GZIP, ELF, PE, PCAP, RIFF, …) with a
UTF-8 text heuristic — never trusts the file extension.

## 🗃 TAR Archive Writer
Real POSIX USTAR archive with 512-byte headers, octal fields and checksums; extracts with
`tar` / 7-Zip.

## 📊 Randomness Test Suite
Real statistics: Shannon entropy, monobit z-score, chi-square goodness-of-fit, and bit-transition
(runs) counting. Honest heuristics, not a cryptographic proof.

## 📈 CSV Explorer
Real CSV parser handling quoted fields, escaped quotes and embedded newlines; renders a table.

## 📖 Protocol Reference
Well-known port names and MAC OUI vendor lookup from embedded offline reference tables
(443 → HTTPS, 00:15:5D → Microsoft, etc.).
