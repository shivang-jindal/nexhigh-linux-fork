# Access control and classroom web filtering

## Google sign-in gate
Using the Firebase web config already supplied for `nexhigh-linux`, ordinary tools require Google
sign-in. Attempting to launch one without a session shows exactly:

> **Google sign in is required to use this tool.**

The dialog offers "Sign in with Google" (with the Firebase SDK consent flow) or Cancel. There is no
fake signed-in state. For sign-in to work, add your page origin to Firebase Console → Authentication
→ Settings → Authorized domains and enable the Google provider. If the SDK cannot load, the message
explains why instead of pretending.

## Edition gating
- Student/Teacher tools (Education suite) are blocked in Normal and Developer modes with:
  "This tool is only available in the Student or Teacher edition."
- Live Assistant is gated to Developer and Teacher modes; elsewhere it says it is only enabled there.
- Student mode already hides non-classroom apps with a visible kiosk banner.
- **Classroom Connection** (`classroom`) is the one exception in classroom editions: it opens
  without a Google account so a student can join a class by code, read why a tool is restricted and
  request access. It is local-only and makes no cloud call. Every other app keeps the sign-in gate.
- Classroom editions also enforce the policy outside the UI: `NX.open`, `nxsh`, the Host Bridge and
  mode switching refuse restricted tools with an explanation. See `docs/CLASSROOM-EDITIONS.md`.

These are UI/policy gates, not a bypass-proof OS lock. Removing the USB/reboot exits the kiosk.

## Blocksi-style Web Filter (Education suite)
A real local filter, not an extension:
- Category classifier (adult, gambling, social, games, video, shopping, education, news)
- Teacher-editable allowlist / blocklist
- Daily minute budget and optional allowed-hours schedule
- **Blocked attempt log** and **student access request queue** with Approve/Deny
- URL checker with explicit reason for every decision

Verified: `youtube.com` → blocked (`category blocked: video`), `en.wikipedia.org` → allowed
(`education`). All rules and logs are local to this browser profile. Nothing is covertly captured;
students can see the filter app and their requests in Student mode.

## Honest boundary
Do not expose `scripts/nx-classroom.js` directly to the internet. For remote classes, put it behind
your own TLS reverse proxy and give students the HTTPS URL and class code. Consent and the visible
session banner still apply.

## Bot Shield (Security suite)
Honest anti-spam controls: sliding-window rate limits on Google/email sign-in, downloads, host
execution, classroom joins and WebSocket connections; a local proof-of-human math challenge after
bursts; honeypot fields; and a persistent event log with Approve/Deny visibility. No third-party
CAPTCHA or server is contacted. A determined bot cannot be fully stopped from a browser page — the
shield raises the cost and records attempts. Verified: 3 rapid actions triggered a challenge and the
correct answer restored access.

## Sign-in diagnostics
Cloud Identity → Run diagnostics shows origin, online state, SDK load state, config validity, WebCrypto
support, last friendly error and the exact Authorized-domains hint. Firebase errors are translated
into actionable messages (unauthorized domain, popup blocked, offline, provider disabled).
