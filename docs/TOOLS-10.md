# Tools 10 — Checksum Verify, Geo Tools, Brand Palette Lab

Three more real tools, added into **Utilities** (`checkverify`, `brandpalette`) and **Network Lab**
(`geotools`).

## Checksum Verify (4 sub-tools)
Pure check-digit math, nothing stored or looked up online:
- **Luhn** — general ID checksums, with check-digit derivation (`nxsh: luhn`)
- **EAN-13** — barcode check digit (`5901234123457` valid)
- **ISBN-13** (`9780306406157` valid)
- **ISBN-10** (`0306406152` valid)

## Geo Tools
Real decimal-degree ↔ DMS conversion and great-circle distance by the haversine formula. London →
Paris = **343.6 km**. No geolocation, no tracking, no network.

## Brand Palette Lab
Generates tints and shades of the four approved hues (green, blue, purple, red) by real RGB
interpolation. Pink, amber, orange and brown cannot be produced by design.

## All 10 built-in selftests pass.
