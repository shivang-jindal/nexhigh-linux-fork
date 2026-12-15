# Tools 9 — Base-N Calculator, Statistics Lab, Units Converter

Three more real, locally-computed tools added inside **Utilities** (no dock growth).

## Base-N Calculator
Real arbitrary-base conversion (2–36) using BigInt, including fractional parts. Verified:
`255` → `11111111` (base 2), `FF` (base 16) → `255`. `nxsh: base <value> <from> <to>`

## Statistics Lab
Real sample statistics (n−1 variance), median by linear interpolation, modes, quartiles / IQR, and
least-squares linear regression with r and R². Verified against the textbook data set
`[2,4,4,4,5,5,7,9]` → standard deviation `2.1381`. `nxsh: stats <numbers...>`

## Units Converter
Real conversion factors for length, mass, data (decimal **and** binary units) and time, plus
temperature with absolute-zero validation. Verified: `212°F → 100°C`, `1 GiB → 1024 MiB`.
