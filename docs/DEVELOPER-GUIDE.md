# NexHigh — Developer Guide

## Layout
- `app/index.html`: desktop shell and ordered script loading.
- `app/js/`: filesystem, users, terminal, capability registry, and app modules.
- `app/css/`: shared design tokens and desktop/app styling.
- `app/assistant.html`: standalone Nexus companion.
- `scripts/`: local dev server, Host Bridge, classroom hub, and launch helpers.
- `build/recipes/*.json`: edition settings.
- `build/tools/iso-recipe.js`: creates a profile overlay, patches the base Alpine ISO, and checks the embedded overlay digest.
- `build/bootable/overlay-src/`: Linux init, CGI bridge, and environment files.
- `docs/`: feature, safety, platform, and release notes.

## Development
Serve the app over loopback with `node scripts/dev-server.js`; opening files directly can change browser storage, module imports, and API behavior. Run syntax checks on edited JavaScript with `node --check path/to/file.js`. Run an applicable regression suite using `node build/tools/test-<area>.js`. Before distributing an ISO, build it with `node build/tools/iso-recipe.js normal`, inspect the reported overlay verification, and record its SHA-256.

## Add a desktop app
1. Add the app module under `app/js/apps/` and register it in `NX.apps`.
2. Add a script tag in `app/index.html` after dependencies and before desktop startup.
3. Add the filename to the explicit app list in `build/tools/iso-recipe.js` and `build/bootable/build-overlay.js`.
4. Document capability tier, network use, data storage, and platform limits.
5. Add a focused regression check for behavior changed; manually verify accessible labels and keyboard use.

## Add or change a shell command
Register the command with a truthful implementation tier. A browser command must not imply raw sockets, native process access, system-wide file access, or packet radio. Native commands run only through the local bridge or Linux runtime, according to separate allowlists and scope. Validate arguments, cap work and output, use argument arrays instead of shell strings, enforce timeouts, and log denied actions. Never let AI-generated text execute without user review and approval.

## AI harness
The assistant’s model catalog and prompt skills are in `app/js/assistant.js`; the desktop UI is `app/js/apps/liveassistant.js`; the companion is `app/assistant.html`. WebLLM is loaded from a versioned CDN after consent; weights are cached in the browser, not included in the ISO. Keep skills limited to response guidance. Do not give model output file, network, shell, account, or bridge capabilities. Treat prompts and output as untrusted data.

## Security review checklist
- State whether each operation is offline, networked, or host-native.
- Require a clear target and authorization for active tests.
- Bound targets, time, memory, request count, and output.
- Escape untrusted content; avoid injecting model or file content as HTML.
- Keep secrets out of logs, generated reports, sample fixtures, and screenshots.
- Make consent visible and revocable; avoid hidden monitoring.
- Test denied as well as allowed behavior.

## Build and platform limits
The current ISO is x86-64 Alpine. Building it on Windows does not prove physical boot or hardware support. The current staged Nexus bundle is Windows x64; Linux Nexus needs a separately built Linux artifact and compatible runtime/dependencies. Windows PE executables do not run natively on Alpine. Do not advertise an unbuilt or untested artifact as supported.

## Release record
For each release record source revision, profile, build command, output path, byte size, SHA-256, overlay verification result, test commands/results, and unverified hardware/platform combinations.
