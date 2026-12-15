# Tools 4 — Checksum Lab, IPv6 Toolkit, Binary Diff

## 🧮 Checksum Lab
Real Adler-32, FNV-1a (32 and 64-bit), djb2 and CRC-16/CCITT-FALSE algorithms, verified against
known vectors (Adler-32("abc")=0x024d0127, CRC16-CCITT-FALSE("abc")=0x514a). These are
non-cryptographic integrity checks — not secure hashes. `nxsh: checksums <text>`

## 🌐 IPv6 Toolkit
Real IPv6 expansion and RFC5952 compression (longest zero-run), handles IPv4-mapped addresses.
Example: `2001:0db8:0000:0000:0000:ff00:0042:8329` → `2001:0db8::ff00:0042:8329`.
`nxsh: ip6 <address>`

## 🔬 Binary Diff
Real byte-by-byte comparison of two hex blobs with zero-based offsets — useful for comparing
firmware/hexdumps from Packet Forge or ForensicsLab.
