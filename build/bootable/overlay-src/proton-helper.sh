#!/bin/sh
# /opt/nexhigh/scripts/proton-helper.sh
# Fixed-action REAL Proton VPN helper. No arbitrary shell. No stored passwords.
set -u
LOG=/var/log/nx/proton-vpn.log
mkdir -p /var/log/nx 2>/dev/null
log(){ echo "[$(date -u +%FT%TZ)] $*" >> "$LOG" 2>/dev/null; }

# Proton's current CLI is `protonvpn`. Legacy `protonvpn-cli` remains supported.
if command -v protonvpn >/dev/null 2>&1; then CLI=protonvpn; MODERN=1
elif command -v protonvpn-cli >/dev/null 2>&1; then CLI=protonvpn-cli; MODERN=0
else CLI=protonvpn; MODERN=1; fi

SERVER='^[A-Za-z0-9#._-]{1,60}$'
COUNTRY='^[A-Za-z][A-Za-z ._-]{0,49}$'
CITY='^[A-Za-z][A-Za-z ._-]{0,49}$'
EMAIL='^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
ACTION="${1:-status}"
ARG="${2:-}"

have_cli(){ command -v "$CLI" >/dev/null 2>&1; }

case "$ACTION" in
  detect)
    echo "=== protonvpn (current) ==="; command -v protonvpn || true
    echo "=== protonvpn-cli (legacy) ==="; command -v protonvpn-cli || true
    echo "=== Proton GUI ==="; command -v proton-vpn-gtk-app || command -v ProtonVPN || true
    echo "=== OpenVPN/WireGuard ==="; command -v openvpn || true; command -v wg-quick || true
    ;;
  status)
    if have_cli; then "$CLI" status; else echo "protonvpn/protonvpn-cli not installed"; fi
    ;;
  connect-fastest)
    log connect-fastest
    if ! have_cli; then echo "Proton CLI not installed; no tunnel raised"; exit 1; fi
    if [ "$MODERN" = 1 ]; then "$CLI" connect; else "$CLI" connect --fastest; fi
    ;;
  connect-country)
    # POSIX shell bridges may split unquoted spaces. Reassemble remaining
    # arguments; quoted callers arrive with one argument containing spaces.
    shift || true
    if [ "$#" -gt 0 ]; then ARG="$*"; else ARG=""; fi
    if ! printf '%s' "$ARG" | grep -Eq "$COUNTRY"; then echo "country must be a name or two-letter code, letters/spaces only"; exit 1; fi
    log "connect-country $ARG"
    if ! have_cli; then echo "Proton CLI not installed; no tunnel raised"; exit 1; fi
    "$CLI" connect --country "$ARG"
    ;;
  connect-city)
    shift || true
    if [ "$#" -gt 0 ]; then ARG="$*"; else ARG=""; fi
    if ! printf '%s' "$ARG" | grep -Eq "$CITY"; then echo "city must contain letters/spaces only"; exit 1; fi
    log "connect-city $ARG"
    if ! have_cli; then echo "Proton CLI not installed; no tunnel raised"; exit 1; fi
    "$CLI" connect --city "$ARG"
    ;;
  connect-server)
    if ! printf '%s' "$ARG" | grep -Eq "$SERVER"; then echo "unsafe server name"; exit 1; fi
    log "connect-server $ARG"
    if ! have_cli; then echo "Proton CLI not installed; no tunnel raised"; exit 1; fi
    "$CLI" connect "$ARG"
    ;;
  disconnect)
    log disconnect
    if ! have_cli; then echo "Proton CLI not installed"; exit 1; fi
    "$CLI" disconnect
    ;;
  kill-switch-on)
    log kill-switch-on
    if ! have_cli; then echo "Proton CLI not installed"; exit 1; fi
    "$CLI" config set kill-switch on
    ;;
  kill-switch-off)
    log kill-switch-off
    if ! have_cli; then echo "Proton CLI not installed"; exit 1; fi
    "$CLI" config set kill-switch off
    ;;
  config-list)
    if ! have_cli; then echo "Proton CLI not installed"; exit 1; fi
    "$CLI" config list
    ;;
  login|signin)
    if ! printf '%s' "$ARG" | grep -Eq "$EMAIL"; then echo "valid Proton email address required"; exit 1; fi
    log "login $ARG"
    echo "Proton login started for $ARG. Password/2FA prompts come from Proton CLI on your terminal; NexHigh never receives or stores your Proton password."
    if ! have_cli; then echo "Proton CLI not installed"; exit 1; fi
    if [ "$MODERN" = 1 ]; then "$CLI" signin "$ARG"; else "$CLI" login "$ARG"; fi
    ;;
  logout|signout)
    log logout
    if ! have_cli; then echo "Proton CLI not installed"; exit 1; fi
    if [ "$MODERN" = 1 ]; then "$CLI" signout; else "$CLI" logout; fi
    ;;
  *)
    echo "usage: proton-helper.sh detect|status|connect-fastest|connect-country <country>|connect-city <city>|connect-server <name>|disconnect|kill-switch-on|kill-switch-off|config-list|login <email>|logout"
    ;;
esac
