# Analyst tools 2 — Image Lab, Multi-Encoder, Cron Next, Encoding Detector

Four more real, local capabilities.

## 🖼 Image Lab
Real canvas pixel analysis: per-channel histogram (levels used) and LSB-plane balance. LSB balance
far from 50% can hint at steganography — reported honestly as a lead, never proof.

## 🔄 Multi-Encoder
Real textbook encodings in one pass: hex, binary, base64, percent-URL, ROT13 and Morse, each with
a copy button. `nxsh: encodeall <text>`

## ⏭ Cron Next-Run Calculator
Real field parser (steps, ranges, lists) plus minute-by-minute clock iteration to compute the next
run times for a 5-field cron expression. `nxsh: cronnext <fields>`

## 🔤 Encoding / BOM Detector
Real BOM signature detection (UTF-8/16/32), UTF-8 validity check, and line-ending counting
(CRLF/LF/CR) on any file you pick.
