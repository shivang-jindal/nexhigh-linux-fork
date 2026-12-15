# Tools 6 — Epoch Converter, MAC Toolkit, Stream Compressor, UUID Studio

Four more real, locally-computed utilities. All are wired directly into the existing hub suites
(`Utilities`, `Network Lab`, `Forensics Lab`, `Security Lab`) — no new dock clutter.

## 🕰 Epoch Converter
Real Date math: Unix timestamp (seconds **or** milliseconds) ↔ UTC / ISO 8601 / local time.
`nxsh: epoch <timestamp|date>`

## 🔎 MAC Address Toolkit
Real MAC parsing with a small built-in offline OUI vendor table and I/G + U/L flag decoding from
the first octet. Honest: the OUI table is a curated sample, not exhaustive.
`nxsh: mac <address>`

## 🗜 Stream Compressor
Real gzip / deflate / deflate-raw via the browser `CompressionStream` API, with round-trip
decompression verification and copyable base64 output. No fake size claims.

## 🆔 UUID Studio
Real RFC 4122 v4 generation from `crypto.getRandomValues`, plus version/variant parsing for any
UUID. Verified: generated v4 parses back as `version 4, RFC 4122`. `nxsh: uuid [uuid]`
