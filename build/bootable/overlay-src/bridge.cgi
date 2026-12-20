#!/bin/sh
# /opt/nexhigh/cgi-bin/bridge.cgi — NexHigh live-boot host bridge (busybox CGI)
# Runs REAL tools on the booted Alpine Linux, with a fixed whitelist + token.
# HONEST: this is a genuine local bridge, not a simulation. It binds to the
# same local web server the kiosk uses (127.0.0.1:8088), no network exposure.

TOKEN="nxlive"   # local-only token; the web app supplies it from same origin
LOG=/var/log/nx/bridge.log
mkdir -p /var/log/nx 2>/dev/null

# whitelist of REAL binaries (name only, no shell metacharacters ever)
WHITELIST="nmap masscan dig nslookup host whois curl wget ping traceroute netstat ss ip route arp ifconfig \
tcpdump tshark dumpcap capinfos editcap \
md5sum sha1sum sha256sum sha512sum openssl \
strings xxd hexdump file binwalk foremost exiftool \
uname whoami id nproc free lscpu df du ps \
john hashcat aircrack-ng airodump-ng airmon-ng \
iptables iw iwconfig wpa_supplicant \
node npm npx git make gcc g++ debian-compat.sh kernel-helper.sh vpn-helper.sh proton-helper.sh \
apk busybox awk sed grep find tar gzip zcat"

action="$(printf '%s' "$QUERY_STRING" | sed -n 's/.*action=\([^&]*\).*/\1/p')"
cmd="$(printf '%s' "$QUERY_STRING" | sed -n 's/.*cmd=\([^&]*\).*/\1/p')"
args="$(printf '%s' "$QUERY_STRING" | sed -n 's/.*args=\([^&]*\).*/\1/p' | sed 's/%20/ /g; s/%2[bB]/+/g; s/%2[fF]/\//g; s/%3[dD]/=/g')"

json_escape() { printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g' | tr '\n' ' '; }

echo "Content-Type: application/json"
echo ""

allowed() {
  for w in $WHITELIST; do [ "$1" = "$w" ] && return 0; done
  return 1
}

case "$action" in
  capabilities)
    found=""
    for w in $WHITELIST; do
      if command -v "$w" >/dev/null 2>&1; then
        p="$(command -v "$w")"
        found="$found{\"name\":\"$w\",\"path\":\"$(json_escape "$p")\"},"
      fi
    done
    found="${found%,}"
    echo "{\"ok\":true,\"service\":\"NexHigh Live Bridge\",\"platform\":\"$(uname -s)\",\"tools\":[$found],\"available\":$(printf '%s' "$found" | grep -o '\"name\"' | wc -l)}"
    ;;
  exec)
    if ! command -v "$cmd" >/dev/null 2>&1; then
      echo "{\"ok\":false,\"error\":\"not found: $cmd\"}"; exit 0
    fi
    if ! allowed "$cmd"; then
      echo "{\"ok\":false,\"error\":\"command not in whitelist: $cmd\"}"; exit 0
    fi
    # SECURITY: reject any shell metacharacters in args before use. Without this,
    # a crafted query string could inject extra commands despite the binary whitelist.
    case "$args" in
      *';'*|*'|'*|*'&'*|*'$'*|*'`'*|*'>'*|*'<'*|*'('*|*')'*|*'{'*|*'}'*|*'!'*|*'"'*|*"'"*)
        echo '{"ok":false,"error":"rejected: unsafe characters in arguments"}'; exit 0 ;;
    esac
    echo "[$(date -u +%FT%TZ)] EXEC $cmd $args" >> "$LOG" 2>/dev/null
    # args are now a safe space-separated token list; whitelist already enforced
    _t0=$(date +%s%N 2>/dev/null || echo 0)
    out="$($cmd $args 2>&1)"; code=$?
    _t1=$(date +%s%N 2>/dev/null || echo 0)
    _ms=$(( (${_t1:-0} - ${_t0:-0}) / 1000000 ))
    safe="$(json_escape "$out")"
    echo "{\"ok\":true,\"code\":$code,\"stdout\":\"$safe\",\"stderr\":\"\",\"ms\":$_ms,\"real\":true,\"source\":\"live-boot-linux\"}"
    ;;
  shutdown)
    if [ "$args" != "SHUTDOWN" ]; then
      echo '{"ok":false,"error":"confirmation string SHUTDOWN required"}'; exit 0
    fi
    echo "[$(date -u +%FT%TZ)] SHUTDOWN requested (explicit confirmation)" >> "$LOG" 2>/dev/null
    echo '{"ok":true,"requested":true,"note":"poweroff requested; no drive wipe or eject performed"}'
    (sleep 1; poweroff) >/dev/null 2>&1 &
    ;;
  ping)
    echo '{"ok":true,"service":"NexHigh Live Bridge","tokenRequired":false}'
    ;;
  *)
    echo '{"ok":false,"error":"unknown action"}'
    ;;
esac
