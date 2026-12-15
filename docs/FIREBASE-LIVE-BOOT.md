# Firebase sign-in on live boot

## Scope

**Cloud Identity** + auth gate use **real Firebase Auth**. They do **not** create a fake local signed-in state. If Firebase/provider/domain/account requirements aren't met, sign-in fails honestly. Local NexHigh `root / toor` login is separate and does **not** satisfy Firebase sign-in.

Supported real providers implemented:

- **Google** `signInWithPopup`
- **Email/Password** `signInWithEmailAndPassword`
- **Email/Password create account** `createUserWithEmailAndPassword`
- **Password reset** `sendPasswordResetEmail`
- Sign out
- State restoration through Firebase `onAuthStateChanged`
- No Analytics unless separate explicit opt-in

## Firebase Console requirements

Project `nexhigh-linux`; authDomain `nexhigh-linux.firebaseapp.com`; current origin shown by diagnostics. Firebase web API key is public configuration, not a password. Real access control is **Firebase Security Rules** + server checks where applicable.

1. Firebase Console **Authentication → Sign-in method**
   - Enable **Google**
   - Enable **Email/Password**
   - No analytics needed
2. Firebase Console **Authentication → Settings → Authorized domains**
   - Add **hostname only**, not full `http://...:port` origin.
   - `localhost`
   - `127.0.0.1`
   - `nexhigh`
   - `nexhigh.local`
   - `nexhigh-linux`
   - actual live hostname
   - actual hosted domain
   - current `location.hostname`
   - Firebase `unauthorized-domain` means this entry is missing/wrong.
3. **Origin matching** means matching `location.origin` scheme + hostname + port; Authorized domains only lists hostname. Check **Cloud Identity → Run diagnostics**:
   - `origin`
   - `suggestedOrigins`
   - `suggestedDomains`
   - `hint`
   - `lastError`
   - `loaded`, `enabled`, `online`
   - `firebaseConsole`
   - `authDomain`, `projectId`
4. **Google OAuth** must allow Firebase `authDomain` handler; Firebase + Google provider handles it. If Google returns provider disabled, add Google provider. If `unauthorized-domain`, add current hostname. If popup blocked, allow popups; user must complete Google + 2FA.
5. **Email/Password** user must already have account or choose **Create email account**. Email verification / custom domains / password policy depends Firebase project. No passwords are stored by NexHigh; Firebase receives password only for its real auth call after explicit user action.
6. **Firebase Security Rules** protect any Firebase data. Sign-in alone doesn't make unprotected cloud data safe. No automatic cloud upload; Drive Sync is separate + user chosen. No Analytics default.

## NexHigh live USB origins

Alpine live kiosk serves on **port 8088**, kiosk URL `http://127.0.0.1:8088/index.html`. Live origin `http://127.0.0.1:8088`. Add `127.0.0.1`. The matching origin shown in diagnostics is `http://127.0.0.1:8088`; `127.0.0.1` alone is a hostname, not the origin with scheme + port. If another machine opens `http://<live-ip>:8088`, add `<live-ip>` hostname/IP + match `http://<live-ip>:8088`. If HTTPS reverse proxy serves it, add its hostname + match `https`. Dev preview uses `http://localhost:3210`, `http://127.0.0.1:3210`, origin `localhost`/`127.0.0.1`. 

**Internet live boot requirements:** internet; `https://www.gstatic.com` Firebase SDK; `https://nexhigh-linux.firebaseapp.com` Firebase handler; `https://accounts.google.com` Google; Firebase project provider + domain + user. If offline, no Firebase sign-in; use No hidden offline fallback to signed-in; **no silent fallback**. Current fork's auth gate offers no hidden bypass. Use `root` only for local NexHigh login, not Firebase tools, unless separately disabled in your fork.

## Verified in source + local testing

- Firebase SDK `13.4.0` loaded with internet.
- Config `configOK=true`.
- Google sign-in popup reached `accounts.google.com`; **actual Google login not completed** in automated test.
- Email check reached **provider disabled** until Email/Password is enabled in Firebase Console; then a valid account + correct password can work.
- Live USB **cannot verify Firebase Console provider + actual Google login + physical hardware** from this environment.
- `?testfail=1` tests boot failures, **not** Firebase login.
