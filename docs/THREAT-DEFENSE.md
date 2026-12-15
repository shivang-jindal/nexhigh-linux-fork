# Threat Defense — real, local, defensive analysis

Three new apps, all real algorithms, all offline. **Nothing is transmitted anywhere** — no email,
no network, no hidden recipients. You review every result and decide what to do.

## 🔎 IOC Scanner
Real signature/heuristic matching over your virtual files, artifacts and evidence ledger. The
local signature set detects: sensitive system path references, embedded credentials, long base64
blobs, high-risk TLDs, executable/script filenames, private IP literals and CVE references.
HONEST: these are **leads, not proof** — a human must validate every hit.
`nxsh`: `iocscan`

## 📶 Beacon Detector
Real interval math over event timestamps: buckets gaps to the nearest second and flags recurring
near-equal intervals (a classic command-and-control beaconing indicator). Legitimate scheduled
tasks also produce patterns — this is a lead, not a verdict. `nxsh`: `beacon`

## 📄 Incident Report
Builds a structured, reviewable report anchored to the Evidence Ledger's SHA-256 chain. It
includes IOC hits, beacon analysis, and chain integrity, plus an explicit handoff section:
> "This report is for operator review. Send through authorized channels only. Agency contact on
> file: tips@fbi.gov (verify before use — the FBI's published public tip line is the website
> tips.fbi.gov / 1-800-CALL-FBI). No automatic transmission is performed by this system."

Export as Markdown or JSON for you to review and send yourself. `nxsh`: `irreport`

## What I deliberately did NOT build
- Tools to track or harm people or systems.
- Automatic dispatch of data to any email address (the address `fbi@us.gov.in` supplied earlier
  is not an FBI contact — the FBI uses tips.fbi.gov). Automatically sending potentially sensitive
  data to an unverified recipient would be irresponsible.

These are defensive/forensic aids for authorized work only.
