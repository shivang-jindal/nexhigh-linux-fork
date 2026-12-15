# Tools 3 — five more real capabilities

## 📂 ZIP Reader
Real ZIP parsing: finds the end-of-central-directory, walks entries, extracts (STORE + DEFLATE via
`DecompressionStream`). Reads ZIPs from Archive Builder or standard tools.

## ⏱ Hash Benchmark
Measures **actual hashes-per-second** of the built-in pure-JS MD5/SHA-256 engines. Honest browser
CPU tier — never claims GPU speeds.

## 🔤 IDN Converter
Real RFC3492 Punycode encode/decode, verified against the standard test vector
(`bücher` ↔ `xn--bcher-kva`). `nxsh: puny <domain>`

## 📊 Text Frequency Analysis
Real letter/bigram counting with chi-square vs English letter distribution — classic cryptanalysis
groundwork. `nxsh: freq <text>`

## 🎵 Audio Lab
Real Web Audio: generates tones (sine/square/sawtooth) and estimates microphone dominant frequency
via zero-crossing. Honest rough estimate, not a lab-grade analyser.
