# VPN Setup Kit

**Honest rule:** a browser page cannot create a VPN tunnel. This kit generates valid configs and
can apply them only by running real binaries on the booted Alpine Linux through an approved helper.

## Config generators (Network Lab → VPN Setup Kit)
- **OpenVPN** — valid `.ovpn` client template (proto, remote, cipher, auth, cert placeholders)
- **WireGuard** — valid `wg0.conf` with interface/peer fields; validates 32-byte base64 keys
- **IKEv2** — strongSwan `conn` template
- **Proxy / PAC** — real proxy auto-config file
- **SSH tunnel** — real local-forward and SOCKS commands

Every generated config can be downloaded or saved to the booted Linux.

## Live application (booted USB only)
A fixed `vpn-helper.sh` with validated arguments performs:
- `install` — `apk add openvpn wireguard-tools strongswan`
- `status` / `list` — interfaces, routes, `wg show`, saved configs
- `save <name> <base64>` — stores a generated config under `/etc/nexhigh/vpn`
- `pubkey <base64>` — derives a WireGuard public key on Linux
- `openvpn-up/down`, `wg-up/down` — real tunnel control

Every action requires explicit approval and is logged to `/var/log/nx/vpn.log`. Profile names are
restricted to letters, digits, `_` and `-`; config data is base64-decoded by the helper, never
passed to a shell. You must supply your own credentials/certs — none are bundled.
