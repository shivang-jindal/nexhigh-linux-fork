# Cloud Identity — Firebase Auth, opt-in only

The supplied Firebase web config is wired into `app/js/cloudauth.js` for Google / email sign-in.
**Analytics is NOT enabled by default** — it sends usage data and is a separate, clearly-warned opt-in.

## Privacy rules
- Cloud identity is **OFF by default**. No SDK is fetched from `www.gstatic.com` until you click
  "Enable cloud sign-in" and approve the consent dialog.
- No analytics, telemetry or automatic upload. Profile files still sync only through manual
  export/import (Settings → Storage & Ejection).
- Sign-in opens a real Google popup only when you click it. Sign-out is explicit.
- The Firebase web API key is public by design. Real access control is done by Firebase Security
  Rules and Authorized domains, not by hiding the key.

## Firebase console setup (required for sign-in)
1. Firebase Console → Authentication → Sign-in method → enable **Google** and/or **Email/Password**.
2. Authentication → Settings → Authorized domains → add `localhost`, `127.0.0.1` and your real host.
3. Deploy Security Rules that scope each user to their own data. Nothing in this shim grants access
   by itself.

## Passkeys — honest answer
Real WebAuthn passkeys need an HTTPS relying-party domain, server-side challenge verification and
Firebase passkey provider configuration. A browser shim on `localhost`/`file://` cannot provide that.
**Passkey Lab** reports real WebAuthn support from your browser and clearly states why real passkeys
cannot work here. It can generate real ECDSA P-256 keys with WebCrypto for local experiments — these
are labelled **NOT passkeys**, are never synced, and cannot sign into Google.

Access: **Utilities → Cloud Identity** and **Utilities → Passkey Lab**; also `nxsh: cloud status|on|off`.
