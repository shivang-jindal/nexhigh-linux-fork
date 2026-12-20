#!/bin/sh
# /opt/nexhigh/scripts/vpn-helper.sh
# Fixed-action VPN helper for the booted Alpine Linux.
# The web page can only name pre-defined actions with validated args.
set -u
DIR=/etc/nexhigh/vpn
LOG=/var/log/nx/vpn.log
mkdir -p "$DIR" /var/log/nx 2>/dev/null
log(){ echo "[$(date -u +%FT%TZ)] $*" >> "$LOG" 2>/dev/null; }
SAFE='^[A-Za-z0-9_-]{1,40}$'
B64='^[A-Za-z0-9+/=]+$'
ACTION="${1:-status}"
ARG="${2:-}"
ARG2="${3:-}"
case "$ACTION" in
  install)
    log "install vpn packages"
    apk add --no-cache openvpn wireguard-tools strongswan 2>&1 | tail -30
    ;;
  status)
    echo "=== interfaces ==="; ip addr 2>/dev/null | head -40
    echo "=== routes ==="; ip route 2>/dev/null | head -20
    echo "=== wireguard ==="; wg show 2>/dev/null | head -40
    echo "=== openvpn processes ==="; ps 2>/dev/null | grep -c '[o]penvpn'
    echo "=== saved configs ==="; ls "$DIR" 2>/dev/null | head -30
    ;;
  list)
    echo "=== saved configs in $DIR ==="; ls -l "$DIR" 2>/dev/null
    ;;
  save)
    if ! printf '%s' "$ARG" | grep -Eq "$SAFE"; then echo "unsafe profile name"; exit 1; fi
    if ! printf '%s' "$ARG2" | grep -Eq "$B64"; then echo "config must be base64"; exit 1; fi
    log "save $ARG"
    printf '%s' "$ARG2" | base64 -d > "$DIR/$ARG.conf" 2>/dev/null
    echo "saved $DIR/$ARG.conf ($(wc -c < "$DIR/$ARG.conf" 2>/dev/null) bytes)"
    ;;
  pubkey)
    if ! printf '%s' "$ARG" | grep -Eq "$B64"; then echo "invalid key"; exit 1; fi
    printf '%s' "$ARG" | base64 -d 2>/dev/null | wg pubkey 2>&1 | head -5
    ;;
  openvpn-up)
    if ! printf '%s' "$ARG" | grep -Eq "$SAFE"; then echo "unsafe profile name"; exit 1; fi
    [ -f "$DIR/$ARG.conf" ] || { echo "config not found"; exit 1; }
    log "openvpn up $ARG"
    openvpn --config "$DIR/$ARG.conf" --daemon 2>&1 | tail -20
    echo "openvpn started (check status)"
    ;;
  openvpn-down)
    log "openvpn down"
    pkill openvpn 2>/dev/null; echo "openvpn stopped"
    ;;
  wg-up)
    if ! printf '%s' "$ARG" | grep -Eq "$SAFE"; then echo "unsafe profile name"; exit 1; fi
    [ -f "$DIR/$ARG.conf" ] || { echo "config not found"; exit 1; }
    log "wg up $ARG"
    mkdir -p /etc/wireguard
    cp "$DIR/$ARG.conf" "/etc/wireguard/$ARG.conf"
    wg-quick up "$ARG" 2>&1 | tail -20
    ;;
  wg-down)
    if ! printf '%s' "$ARG" | grep -Eq "$SAFE"; then echo "unsafe profile name"; exit 1; fi
    log "wg down $ARG"
    wg-quick down "$ARG" 2>&1 | tail -20
    ;;
  *)
    echo "usage: vpn-helper.sh install|status|list|save <name> <base64>|pubkey <base64>|openvpn-up <name>|openvpn-down|wg-up <name>|wg-down <name>"
    ;;
esac
