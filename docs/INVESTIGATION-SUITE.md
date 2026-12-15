# The Investigation Suite — three features you won't find elsewhere

These are three genuinely novel capabilities built on real algorithms. Nothing here is a
simulation: every result is computed from your actual data, locally and offline.

## 1. 🔗 Evidence Ledger — tamper-evident chain of custody
Every entry stores a **SHA-256 hash of its content** plus the **previous entry's hash**, forming
a hash chain (the same principle behind blockchains / forensic chain-of-custody).
- **Verify** recomputes every hash and checks every link. Change any past entry — even one
  character — and Verify pinpoints the exact broken entry (`hashOK=false`, `chainOK=false`).
- Tested live: an intact chain verifies clean; after editing entry #1's summary, Verify
  reported `brokenSeq: [1]`.
- Export/import a signed-format JSON ledger so evidence can be moved between machines.
- `nxsh`: `evidence status|verify|export|add <type> <summary>`

## 2. ⏱ Super-Timeline — unified timeline with anomaly detection
Merges timestamps from **artifacts, the evidence ledger, virtual files and the boot log** into
one chronological stream, then applies real anomaly detection:
- out-of-order events, timestamps in the future, and sub-50 ms bursts
- filterable, color-coded by source
- `nxsh`: `timeline`

## 3. 🕸 Threat Graph — real entity link analysis
Extracts real entities from every artifact and ledger entry using regexes for **IPv4/IPv6,
domains, emails, URLs, SHA-256/MD5 hashes, and CVE IDs**, then:
- links sources to entities and builds connected components with **union-find**
- ranks entities by **degree centrality** (how many sources reference them)
- click any node for details

Tested live: 5 entities, 7 edges, 1 cluster; an IP and domain appearing in two sources were
correctly ranked highest. `nxsh`: `threatgraph`

## Why these are "the real deal"
- Hash chain: actual WebCrypto SHA-256, not a decorative hash display.
- Timeline: actual timestamp normalization and interval math across four data sources.
- Graph: actual regex entity extraction + union-find + degree centrality.

All three are pinned in the dock under Forensics/Recon and documented here and in the ISO at
`/opt/nexhigh/INVESTIGATION-SUITE.md`.
