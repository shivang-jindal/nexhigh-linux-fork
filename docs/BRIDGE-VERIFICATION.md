# Bridge verification — both download/execution paths

## Linux path (booted USB) — REAL
`GUI → /cgi-bin/bridge.cgi → real Alpine Linux`
- Verified URL construction: `/cgi-bin/bridge.cgi?action=exec&cmd=apk&args=add%20--no-cache%20htop`
- **Bug fixed:** the CGI previously did not URL-decode `args`, so `apk` received one broken token
  (`add%20--no-cache%20htop`). It now decodes `%20`, `%2B`, `%2F` before the whitelist/metacharacter checks.
- **Bug fixed:** response `ms` was hardcoded `0`; it now measures real elapsed time.
- Whitelist includes `apk`, `node`, `npm`, `npx`, `git`, `make`, `gcc`, `g++`.
- Unsafe arguments (`htop; rm -rf /`) are rejected client-side and server-side.
- Verified with a mocked fetch: correct URL, `real:true`, `source:"live-boot-linux"`, unsafe args blocked.

## Windows path (host agent) — REAL host execution
`START-HERE.cmd → node scripts/nx-bridge.js --token testtoken123 → GUI`
- Verified: `POST http://127.0.0.1:4711/exec` with `{cmd:'npm', args:['--version']}`.
- Whitelist extended with `node`, `npm`, `npx` so real host developer tools can run.
- Allowed origins include `localhost/127.0.0.1:3210` and `file://` (`null`).
- This runs **on the Windows host**, not inside the booted OS. Windows GUI apps/.exe installers still
  cannot run inside the shim; only whitelisted command-line tools on the host are executable.

## What cannot work (unchanged, not faked)
- Running Windows `.exe`/`.msi` installers *inside* this OS — impossible without a Windows kernel.
- Forcing OS root by re-entering a password in a web page — impossible and not implemented.
- Installing Debian `.deb` packages on Alpine — use `apk` from trusted repositories.
