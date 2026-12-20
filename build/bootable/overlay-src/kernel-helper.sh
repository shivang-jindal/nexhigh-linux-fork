#!/bin/sh
# /opt/nexhigh/scripts/kernel-helper.sh
# Fixed-action kernel helper for the booted Alpine Linux.
# The web page can only name an action + validated argument — no shell.
set -u
LOG=/var/log/nx/kernel.log
mkdir -p /var/log/nx /usr/src 2>/dev/null
log(){ echo "[$(date -u +%FT%TZ)] $*" >> "$LOG" 2>/dev/null; }
SAFE_NAME='^[A-Za-z0-9._+-]+$'
safe_path(){
  case "$1" in
    /home/*|/usr/src/*|/tmp/*) return 0 ;;
    *) return 1 ;;
  esac
}
ACTION="${1:-status}"
ARG="${2:-}"
case "$ACTION" in
  status)
    echo "=== KERNEL ==="; uname -a
    echo "=== SOURCE TREE ==="
    if [ -d /usr/src/linux-6.12 ]; then echo "present: /usr/src/linux-6.12"; du -sh /usr/src/linux-6.12 2>/dev/null; else echo "not extracted"; fi
    echo "=== MODULES ==="; lsmod 2>/dev/null | head -20
    ;;
  info)
    echo "=== uname ==="; uname -a
    echo "=== cpuinfo (first 30 lines) ==="; head -30 /proc/cpuinfo 2>/dev/null
    echo "=== meminfo ==="; head -12 /proc/meminfo 2>/dev/null
    echo "=== loaded modules ==="; lsmod 2>/dev/null | head -40
    ;;
  dmesg)
    echo "=== dmesg (last 80 lines) ==="; dmesg 2>/dev/null | tail -80
    ;;
  modules)
    echo "=== loaded modules ==="; lsmod 2>/dev/null | head -60
    ;;
  modinfo)
    if ! printf '%s' "$ARG" | grep -Eq "$SAFE_NAME"; then echo "unsafe module name"; exit 1; fi
    echo "=== modinfo $ARG ==="; modinfo "$ARG" 2>&1 | head -40
    ;;
  extract)
    if ! safe_path "$ARG"; then echo "archive must be under /home, /usr/src or /tmp"; exit 1; fi
    if [ ! -f "$ARG" ]; then echo "archive not found: $ARG"; exit 1; fi
    log "extract $ARG"
    tar -xf "$ARG" -C /usr/src 2>&1 | head -20
    echo "extracted to /usr/src"
    ls /usr/src 2>/dev/null | head -20
    ;;
  deps)
    log "install build deps"
    apk add --no-cache build-base bison flex bc linux-headers 2>&1 | tail -30
    ;;
  configure)
    log "make defconfig"
    [ -d /usr/src/linux-6.12 ] || { echo "source not extracted — run extract first"; exit 1; }
    cd /usr/src/linux-6.12 && make defconfig 2>&1 | tail -30
    ;;
  build)
    log "make -j2"
    [ -d /usr/src/linux-6.12 ] || { echo "source not extracted"; exit 1; }
    cd /usr/src/linux-6.12 && make -j2 2>&1 | tail -40
    ;;
  modules)
    log "make modules_install"
    [ -d /usr/src/linux-6.12 ] || { echo "source not extracted"; exit 1; }
    cd /usr/src/linux-6.12 && make modules_install 2>&1 | tail -30
    ;;
  *)
    echo "usage: kernel-helper.sh status|info|dmesg|modules|modinfo <name>|extract <archive>|deps|configure|build|modules"
    ;;
esac
