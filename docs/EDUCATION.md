# Education Module — transparent, consent-based classroom mode

## What this is
An **Education Edition** ISO profile (`build/recipes/education.json`) plus a Student Mode and Teacher
Console inside the OS, and a small LAN server for the teacher's Windows laptop
(`scripts/nx-classroom.js`). It is designed for supervised classrooms with explicit consent.

## Safety boundaries (deliberate, not negotiable)
- **No covert monitoring.** A fixed, visible banner is shown for the whole session: "STUDENT SESSION",
  "MONITORED SESSION" or "EXAM MODE".
- **No keystrokes, screenshots, clipboard or camera/mic capture.** The protocol has no endpoints for
  them. Only session status events are shared: session start, tools opened, exam start/submit/end and
  error counts.
- **Explicit consent.** The student must approve joining a teacher session in a dialog that states
  exactly what is shared, and can choose "Do not join". They can **leave at any time** via the banner.
- **No bypass-proof lockdown.** Exam mode has an always-visible "End exam" control. The allowlist is a
  soft guide, not a trap. Building a system that traps students or hides monitoring is not something
  this project ships.
- **Nothing is transmitted until sharing is enabled.** If the teacher console is unreachable, events
  stay in the local log; there is no automatic retry or background upload.
- School policy, guardian notification and local law still apply. This tool does not replace them.

## Teacher setup (Windows laptop)
1. Install Node.js (only thing needed).
2. Run: `node scripts/nx-classroom.js --code CLASS01 --port 4321`
3. Find the laptop's LAN IP (e.g. `192.168.1.10`).
4. Students open **Education → Student Mode**, enter code `CLASS01` and URL
   `http://192.168.1.10:4321`, then approve the consent dialog.
5. Teacher opens **Education → Teacher Console**, sets the same URL/code and refreshes the roster.

The server binds to `0.0.0.0:4321` for LAN access but has **no internet exposure by design** — do not
port-forward it. Wrong class codes are rejected. Events are kept in memory only.

## Student mode
- Start a named session with an optional allowlist of app ids.
- Exam mode: timed exam with local questions/answers, submission, and status events.
- Session events and real runtime errors can be exported to a local JSON file by the student.

## Flashable Education Edition
`node build/tools/iso-recipe.js education` produces
`build/bootable/nexhigh-education-3.22.7-x86_64.iso`. It boots the same real Alpine Linux as the other
editions, with Student Mode preconfigured via `NX_RECIPE.studentMode`.

## Chromebook — the honest limitation
- You **cannot permanently flash ChromeOS into this OS**. ChromeOS uses verified boot; replacing it
  needs device-specific firmware, developer mode and a full wipe. Managed school Chromebooks usually
  block USB boot entirely.
- This x86-64 ISO will not boot on ARM Chromebooks at all.
- What *does* work on a Chromebook: open the NexHigh GUI in a normal Chrome tab (student mode, exam
  mode and consent-based LAN sharing all work there). That is the safe, supported path.
- Many schools already provide managed Chromebooks with their own admin console — use that for
  policy enforcement rather than trying to replace ChromeOS.

## Windows student laptops
The same shim runs in a browser via `START-HERE.cmd`; Student Mode works there too. It is not a
Windows app and cannot enforce OS-level policy.
