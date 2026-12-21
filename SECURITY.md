# Security Policy

## Supported versions

Only the latest release on `main` is supported with security fixes.

## Reporting a vulnerability

Please report vulnerabilities privately through GitHub Security Advisories:

1. Open https://github.com/shivang-jindal/nexhigh-linux-fork/security/advisories
2. Click **Report a vulnerability**
3. Include affected version/commit, impact, and reproduction steps

You should get an acknowledgement within a few days. Please give us time to
release a fix before publishing details.

## What never to post publicly

- Signing keys, checksums of unreleased builds, or API tokens
- User files, browser data, or anything stored by the AI assistant
- Working exploit details before a fix is available

If a secret is exposed in an issue or commit, rotate it immediately.

## Scope

In scope: the local UI server and its bind/authentication behaviour, the browser
workstation, the AI assistant and its bridge, the app registry, build and
release scripts (including the signed manifest and SHA256 verification), and
packaging. Out of scope: vulnerabilities in upstream Alpine Linux packages
(report those upstream), and attacks that require an already-compromised
machine.

## Honest limits

Physical boot, USB and real hardware are not verified in every environment.
Unverified security claims are treated as bugs - see `docs/KNOWN-ISSUES.md`.
