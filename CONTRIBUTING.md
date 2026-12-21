# Contributing to NexHigh Linux

NexHigh Linux is an honesty-first, offline-first x86-64 Alpine Linux fork with a
shared app core in `app/`, browser workstation code in `browser/`, build
recipes in `build/` and packaging in `packaging/`.

## Setup

- Node.js and npm
- `npm install`
- `npm start` (or `node scripts/nxh-cli.js serve`) - local UI on http://127.0.0.1:8088

## Checks

- `npm test` - the test suite (`node --test tests/*.test.js`)
- `node scripts/nxh-cli.js check` - JS/CSS/reference checks plus the test suites
- `node scripts/nxh-cli.js audit` - app registry / duplicate registration audit
- `node scripts/browser-check.js` - headless shell and accessibility check
- `node build/tools/iso-recipe.js student|developer|education` - build an edition

All checks must pass before a pull request is opened.

## Style

- Plain modern JavaScript, no build step for the app core
- Match the naming and structure of the surrounding files
- **Honesty-first**: never claim a capability that was not verified in this
  environment, and never label a simulation as real. Put unverified items in
  `docs/KNOWN-ISSUES.md` or the hardware matrix instead of claiming them.
- Keep everything offline-capable; no feature may require network access to work
- Never commit secrets, signing keys, or user data

## Proposing changes

1. Open an issue describing the bug or the feature.
2. Branch from `main` and keep the change focused.
3. Run the checks above, then open a pull request with the template and link the
   issue.

## Sign-off

Sign off your commits (`git commit -s`) to certify you wrote the change or have
the right to submit it, per the Developer Certificate of Origin 1.1.
Contributions are accepted under the repository's LICENSE.
