# Kernel Lab

Developer Lab → Kernel Lab runs a **fixed, operator-approved helper** on the booted Alpine Linux.
The web page can only name a pre-defined action and validated argument — never an arbitrary shell.

## Sub-tools
- **Status** — kernel version, source-tree status, loaded modules
- **Info** — `uname -a`, `/proc/cpuinfo`, `/proc/meminfo`, `lsmod`
- **dmesg** — last 80 kernel messages
- **Modules / modinfo** — loaded modules and details for a validated module name
- **Source** — extract a downloaded kernel tarball into `/usr/src`
- **Build steps** — install build deps, `make defconfig`, `make -j2`, `make modules_install`

## Honest limits
Kernel compilation takes hours and several GB. It is meant for a proper Linux machine with network
and disk, not a small USB stick. Nothing runs without explicit approval; every action is logged to
`/var/log/nx/kernel.log`. The helper rejects unsafe module names and paths outside
`/home`, `/usr/src` and `/tmp`.
