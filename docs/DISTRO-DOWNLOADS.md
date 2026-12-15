# Distro & Kernel Downloader

Developer Lab → Distro Downloader gives real downloads from official mirrors:

| Item | Source | Approx size |
|---|---|---|
| Alpine Linux virt ISO | `dl-cdn.alpinelinux.org` | ~200 MB |
| Ubuntu Desktop 24.04 ISO | `releases.ubuntu.com` | ~2.8 GB |
| Debian 12 netinst ISO | `cdimage.debian.org` | ~400 MB |
| Linux kernel 6.12 source | `cdn.kernel.org` | ~140 MB |
| Linux firmware tarball | `cdn.kernel.org` | ~120 MB |

## How it really downloads
- **On the booted Linux USB:** the app uses the approved live bridge to run `wget -O <dest> <url>`,
  then `sha256sum <dest>` to verify. Multi-GB files stream straight to disk — no browser RAM limit.
  Both `wget` and `sha256sum` are in the fixed CGI whitelist; shell metacharacters are rejected.
- **In the browser:** the Heavy Download Manager streams to disk where supported, but CORS rules and
  memory limits make multi-GB ISOs unreliable. The app says so.

Every download needs an explicit approval dialog. **Nothing is installed, mounted or booted
automatically.** Verify checksums against the official published hashes before using any image.

The app detects whether it is on the live USB via `NX.devplatform.live.available` and reports the
booted kernel with `uname -a`.
