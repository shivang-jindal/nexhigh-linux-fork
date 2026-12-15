# New real tools — Archives, Packet Forge, File Integrity Monitor

Three more genuine capabilities added (all real algorithms, no simulation):

## 📦 Archive Builder
Builds a **standards-compliant ZIP** from your virtual files using a real CRC32 implementation and
DEFLATE compression (via `CompressionStream`, with STORE fallback). The downloaded `.zip` opens in
Windows Explorer, 7-Zip or `unzip`. Verified: output contains valid local-file-header (`PK\x03\x04`),
central-directory (`PK\x01\x02`) and end-of-central-directory (`PK\x05\x06`) records.
`nxsh`: `zip [filename]`

## ⚙ Packet Forge
Constructs **genuine Ethernet/IPv4/TCP/UDP/ICMP frames byte-by-byte** with correct one's-complement
checksums (IP, TCP, UDP, ICMP), then exports a classic **little-endian pcap** (magic `d4 c3 b2 a1`)
that Wireshark reads. Verified: 59-byte TCP frame with correct header bytes and a valid pcap.
`nxsh`: `forge [src] [dst] [tcp|udp|icmp]`

## 📋 File Integrity Monitor (FIM)
Takes a **SHA-256 baseline** of every VFS file, then detects added, modified and deleted files by
re-hashing and comparing — a real host-integrity control. Verified: 23 files checked, new file
detected. `nxsh`: `fim snap` / `fim check`

## Note
During this round I fixed a genuine underlying bug: four modules (archives, FIM, investigation,
threat-defense) walked the virtual filesystem using the wrong object property (`.entries` holds the
directory mode; children live in `.c`). After the fix, VFS file enumeration works correctly across
all of them. This is why the earlier ZIP was empty — a real bug caught and fixed by testing.
