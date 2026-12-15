# Tools 5 — PE Parser, Header Analyzer, Image Converter

## 📦 PE Parser
Real PE/COFF header parsing: DOS/PE signatures (raw-byte check), machine type, format (PE32/PE32+),
section table, entry point, image base, subsystem, characteristics and data directories. Static
structure only — no code execution. Verified against a synthetic x86-64 PE. `nxsh: peinfo <file>`

## 🛡 HTTP Header Analyzer
Real scoring of security headers: HSTS, CSP, X-Frame-Options, X-Content-Type-Options,
Referrer-Policy, Permissions-Policy, X-XSS-Protection, plus leaked server banners. Honest: scores
header presence/patterns, not runtime behavior.

## 🔄 Image Converter
Real canvas-based conversion between PNG, JPEG and WebP with adjustable quality. Fully local —
images are never uploaded.
