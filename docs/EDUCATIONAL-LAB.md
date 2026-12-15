# Phase 3 — Educational Lab

A safe, **offline, isolated** learning environment. No network, no real targets, no offensive tooling,
no covert monitoring. Everything runs inside the browser profile.

## Included

- **Guided computing lessons** — real explanations + a local check question. Tracks: Computing, Network, Defensive security.
- **Defensive security concepts** — encryption, phishing/social engineering, evidence handling, least privilege. No attack instructions.
- **Synthetic investigation datasets** — clearly labelled `SYNTHETIC TRAINING DATA`, e.g. `synthetic-web.log`, `synthetic-phishing.eml`, `synthetic-incident.csv`, `synthetic-pcap.txt`. Not real users, not real targets.
- **Offline exercises** — graded locally against synthetic data; nothing is uploaded.
- **Explanations of results** — every exercise shows why the answer is right/wrong.
- **Progress tracking** — local `localStorage`, manual export only; never sent anywhere.
- **Teacher-controlled lesson configurations** — enable/disable lessons, set class name, export/import `lesson-config.json`. No hidden student tracking.

## Honest boundaries

- Not a bypass-proof kiosk. Student mode is a UI aid; removing USB / rebooting returns the machine to its normal OS.
- Not anti-cheat. No keystroke, screen, clipboard, or location capture. No covert reporting.
- Teacher roster/reporting in the broader Education suite is **consent-based**; this Lab itself sends nothing.
- Synthetic data is for learning; it is not real evidence and not a real investigation target.

See `docs/EDUCATION.md`, `docs/STUDENT.md`, `docs/TEACHER.md`.
