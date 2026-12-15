# NexHigh Linux Fork — Kernel Functionality Report

**Status:** Unverified on physical hardware. This report describes detection
capabilities implemented in `app/js/kernel-features.js`, not measurements taken
on a booted NexHigh system. No ISO was built or booted during the development
session this file was added.

## Detection model

`KERNEL_Info` reads real kernel interfaces at runtime when executed on Linux:

| Interface | Path | Purpose |
|---|---|---|
| Kernel release | `os.release()` | Version / architecture |
| Loaded modules | `/proc/modules` | Module list and category counts |
| CPU details | `/proc/cpuinfo` | Core count and model |
| Memory | `/proc/meminfo` | Total / available memory |
| Storage | `/proc/mounts` | Root filesystem type |
| Namespaces | `/proc/self/ns` | Presence of namespace support |
| CGroups | `/sys/fs/cgroup` | CGroup v2 detection |
| Seccomp | `/proc/sys/kernel/seccomp` | Syscall filtering state |
| SELinux | `/sys/fs/selinux/enforce` | MAC availability |
| AppArmor | `/sys/kernel/security/apparmor/profiles` | MAC profiles |

## Important limitation

The detection module uses Node.js APIs (`require('os')`, `require('fs')`,
`process`). It is **not loaded by `app/index.html`** and would throw
`ReferenceError` in a browser. It is intended to run server-side inside the
booted Linux image. Until that runtime test is performed, all "supported"
values below are *potential detections*, not verified results.

## Hardware support

Not verified. Driver availability depends on the Alpine 3.22.7 kernel config and
on firmware blobs present on the boot medium. No device was tested.

## Boot configuration

Not verified. No kernel command line, init system, or boot log was inspected on
a live NexHigh boot.

## How to verify (requires a booted system)

```sh
uname -a
cat /etc/os-release
cat /proc/modules | head
cat /proc/cpuinfo | head
cat /proc/meminfo | head
node /opt/nexhigh/app/js/kernel-features.js   # after browser-API refactor
```
