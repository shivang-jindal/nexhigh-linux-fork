#!/bin/sh
# /opt/nexhigh/scripts/debian-compat.sh
# Operator-run Debian/Ubuntu compatibility layer using proot.
# NOT automatic. Requires network, free disk space and explicit operator action.
# Alpine (musl) cannot run glibc .deb binaries directly — proot provides a
# userspace Debian rootfs without replacing the host OS or its kernel.
set -u
ROOT=/opt/nexhigh/debian-root
LOG=/var/log/nx/debian-compat.log
mkdir -p "$(dirname "$LOG")" /opt/nexhigh

log(){ echo "[$(date -u +%FT%TZ)] $*" >> "$LOG" 2>/dev/null; }

ACTION="${1:-status}"
ARG="${2:-}"

case "$ACTION" in
  status)
    if [ -d "$ROOT/usr/bin" ]; then
      echo "debian-root: PRESENT at $ROOT"
      echo "size: $(du -sh "$ROOT" 2>/dev/null | awk '{print $1}')"
      if [ -x "$ROOT/usr/bin/dpkg" ]; then echo "dpkg: available inside rootfs"; fi
    else
      echo "debian-root: NOT prepared"
      echo "prepare with: debian-compat prepare"
    fi
    echo "note: glibc .deb binaries require this rootfs; Alpine apk packages run natively."
    ;;
  prepare)
    if [ -d "$ROOT/usr/bin" ]; then echo "already prepared"; exit 0; fi
    echo "installing proot + debootstrap on Alpine (requires network)..."
    apk add --no-cache proot debootstrap || { echo "apk install failed — check network"; exit 1; }
    echo "bootstrapping Debian stable into $ROOT (this can take several minutes)..."
    debootstrap --arch=amd64 stable "$ROOT" http://deb.debian.org/debian || { echo "debootstrap failed"; exit 1; }
    log "prepared $ROOT"
    echo "prepared. Use: debian-compat install <package.deb-path>"
    ;;
  install)
    if [ -z "$ARG" ]; then echo "usage: debian-compat install <absolute .deb path>"; exit 1; fi
    case "$ARG" in
      *';'*|*'|'*|*'&'*|*'$'*|*'`'*|*'>'*|*'<'*|*'(' *|*')'*|*'{'*|*'}'*|*'!'*|*"'"*) echo "unsafe path"; exit 1 ;;
    esac
    if [ ! -f "$ARG" ]; then echo "file not found: $ARG"; exit 1; fi
    if [ ! -d "$ROOT/usr/bin" ]; then echo "debian rootfs not prepared — run debian-compat prepare first"; exit 1; fi
    log "install $ARG"
    proot -r "$ROOT" -b /dev -b /proc -b /sys /usr/bin/dpkg -i "$ARG"
    ;;
  run)
    if [ -z "$ARG" ]; then echo "usage: debian-compat run <binary name>"; exit 1; fi
    case "$ARG" in
      *[!A-Za-z0-9._+-]*) echo "unsafe binary name"; exit 1 ;;
    esac
    if [ ! -d "$ROOT/usr/bin" ]; then echo "debian rootfs not prepared"; exit 1; fi
    log "run $ARG"
    proot -r "$ROOT" -b /dev -b /proc -b /sys -w /root "/usr/bin/$ARG"
    ;;
  remove)
    if [ ! -d "$ROOT" ]; then echo "nothing to remove"; exit 0; fi
    echo "This deletes the Debian rootfs ($ROOT) only. Alpine system is untouched."
    rm -rf "$ROOT"; log "removed $ROOT"; echo "removed"
    ;;
  *)
    echo "usage: debian-compat status|prepare|install <.deb>|run <binary>|remove"
    ;;
esac
