# Real Proton VPN

**App:** `Proton VPN` (`protonvpn`)  
**Honesty:** a browser page cannot raise a WireGuard/OpenVPN tunnel. Real Proton VPN requires official Proton client/CLI **or** valid Proton-provided VPN credentials/config + OS permissions. Nothing is simulated.

## Real routes

### 1. Official Proton VPN client

Install **official Proton VPN** for your OS from Proton. Requirements:

- Proton VPN account + your login + any 2FA
- official Proton client/CLI + kernel network permissions
- OS permissions for virtual network adapter / `tun`
- network
- explicit user action
- no passwords stored by NexHigh

**Proton CLI** (`protonvpn`, or legacy `protonvpn-cli`) actions exposed only through fixed approved `proton-helper.sh` or whitelisted `protonvpn` / `protonvpn-cli`:

```text
protonvpn connect
protonvpn connect --country US
protonvpn connect --country "United States"
protonvpn connect --city Miami
protonvpn connect CH#242
protonvpn status
protonvpn disconnect
protonvpn signin <email>
protonvpn signout
protonvpn config set kill-switch on
protonvpn config set kill-switch off
protonvpn config list
```

Password / 2FA prompts remain with Proton CLI, not this web app. NexHigh passes no password. Server names are constrained; country accepts a country name or two-letter code; city names are restricted; no shell metacharacters.

**Detected clients:** `protonvpn`, `protonvpn-cli`, `proton-vpn-gtk-app`, `ProtonVPN`.  
**In-app actions:** Connect Fastest, Connect country, Connect city, Connect server, Disconnect, Status, Proton login (email only; password/2FA at Proton CLI), Proton logout, Kill switch ON/OFF, VPN config list, Refresh.

### 2. Real Proton OpenVPN / WireGuard configuration

Download your own Proton `.ovpn` or WireGuard `.conf` **from your Proton account**; supply required username/password, keys, or Proton-provided credentials; matching server + protocol + permissions + network + OS `tun`; explicit approval.

- **OpenVPN:** `openvpn --config your-proton.ovpn` or **VPN Setup Kit → OpenVPN → save + apply**.
- **WireGuard:** `wg-quick up your-proton` or **VPN Setup Kit → WireGuard → save + apply**.
- Fixed `vpn-helper.sh` can save base64 config + `openvpn-up`, `wg-up`, `wg-down`, `openvpn-down` on booted Alpine **only** if binaries + permissions + config + network exist.
- No invented Proton servers, keys, accounts, or claims.

## Embedded Browser proxy + kill switch

If official Proton VPN exposes local **SOCKS5** or **HTTP** proxy, e.g. `socks5://127.0.0.1:1080`, use **Apply embedded-browser proxy + kill switch**.

What it really does:

- restarts `nx-browser` for current URL
- configures Playwright proxy
- if kill switch ON, blocks requests when proxy isn't reachable
- applies **only to embedded browser**, unless Proton OS-wide kill switch or separate system VPN kill switch is enabled
- checks local proxy reachability; doesn't verify Proton server identity by itself
- proxy preferences stored locally (`nxh.vpn.proxy`, `nxh.vpn.killswitch`); no passwords
- **Clear** restarts embedded browser without proxy + kill switch

What it does **not** do:

- raise Proton tunnel
- make browser page raise kernel VPN
- claim OS-wide kill switch
- claim browser proxy equals full Proton protection
- leak-check or audit OS networking
- bypass CORS/firewall/paywall/auth

## Booted Alpine live USB

- `nx-bridge` Host Bridge or `nx-boot live` fixed `proton-helper.sh`, if exposed.
- `proton-helper.sh` in generated ISO.
- Install official Proton VPN for Alpine **only if supported**; Proton VPN Linux packages target certain glibc distros and may not run on musl Alpine. No unverified `apk add protonvpn` claim.
- Alpine can use user-provided Proton OpenVPN/WireGuard configs if `openvpn` / `wireguard-tools` installed + kernel `tun`.
- No password auto-save.
- No auto-connect at page load.

## Firebase sign-in vs Proton VPN

Firebase (Cloud Identity / auth gate) signs into **NexHigh** if your Firebase project allows it. Proton login signs into **Proton VPN** separately. Neither login creates the other. No fake signed-in state.

## Package / hardware notes

No automatic downloads, no installer runs, no payment, no account creation, no auto-VPN. Every install/connect action needs explicit permission + requirements you supply.
