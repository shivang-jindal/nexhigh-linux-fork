# NexHigh Defense and Offense Tools Framework

## Overview

This document describes the comprehensive security tooling framework added to NexHigh Linux Fork 1.4.0 for ethical hackers, security researchers, and developers.

**Legal Notice**: Offensive tools are provided for EDUCATIONAL AND AUTHORIZED TESTING ONLY. Unauthorized access to computer systems is illegal. Always obtain written permission before testing networks or systems you don't own.

## New Tools Added (Version 1.4.0)

### 1. nx-defense.js — Defense Tools Framework
A defensive security framework focusing on protection, monitoring, and system hardening.

**Operations:**
- **network_scan**: Network discovery, port scanning, service detection (nmap, masscan, zmap)
- **firewall_audit**: Firewall configuration review and hardening (iptables, ufw, firewalld)
- **system_hardening**: Security gap identification (lynis, rkhunter, chkrootkit)
- **log_analysis**: Log parsing and security event detection (logwatch, lnav, journalctl)
- **cryptographic_check**: File integrity and certificate validation (openssl, gpg)
- **password_security**: Password strength and hash auditing (hashcat, john, hydra)
- **vulnerability_scan**: Known vulnerability assessment (nikto, wpscan, nuclei)

**Use Cases:**
- Security compliance checking
- System hardening audits
- Log analysis for incident detection
- Cryptographic verification of files and certificates

### 2. nx-offense.js — Offensive Security Framework
Offensive security tools for authorized penetration testing and vulnerability assessment.

**Operations:**
- **network_recon**: Host discovery, port scanning, service enumeration (nmap, masscan)
- **web_scan**: Web application vulnerability scanning (sqlmap, nuclei, wpscan)
- **password_audit**: Password strength testing (hashcat, john, hydra)
- **wireless_test**: Wi-Fi security testing (aircrack-ng, reaver, wifite2)
- **exploitation_test**: Authorized exploitation testing (msfconsole, metasploit) ⚠️ REQUIRES PERMISSION
- **post_exploit**: Privilege escalation and persistence analysis (linpeas, winpeas)
- **credential_access**: Credential assessment (mimikatz, secretsdump) ⚠️ REQUIRES PERMISSION

**Legal Compliance:**
- `exploitation_test` and `credential_access` operations require explicit confirmation (`CONFIRM-OWNED`)
- Legal warnings are displayed before sensitive operations
- All operations are logged for audit trails

### 3. nx-kernel.js — Detailed Kernel Functionality Framework
Provides deep system information and kernel diagnostics for developers and security researchers.

**Capabilities:**
- **System Information**: Full hardware enumeration (CPU, memory, storage, network)
- **Boot Diagnostics**: Analyze boot sequence and kernel parameters
- **Process Management**: List and analyze running processes (ps, htop, pstree)
- **Network Stack**: TCP/IP stack analysis (ss, netstat, ip routes)
- **File System Inspection**: Mount points, disk usage, permissions
- **Security Modules**: SELinux, AppArmor, seccomp status
- **Kernel Parameters**: View and tune kernel runtime parameters

**API Features:**
- `KernelInfoCollector.getSystemInfo()` - Comprehensive system state
- `generateSecurityReport()` - Security module compliance report
- `executeKernelCommand(cmd)` - Execute safe diagnostic commands
- `checkSecurityModules()` - Security framework status check

## Integration with Host Bridge

The new tools are integrated into `nx-bridge.js` (Windows Host Bridge) and `bridge.cgi` (live boot Alpine Linux).

### Updated Tool Whitelist

**Expanded Categories:**
- Recon: nmap, masscan, rustscan, zmap, theHarvester
- Web: sqlmap, nuclei, httpx, wpscan
- Network Sniffing: ngrep, dsniff, ettercap, bettercap
- Post-Exploitation: peass-ng, linpeas, winpeas, gtfobins
- Wireless: airmon-ng, aircrack-ng, kismet, wifite2, bully
- System/Kernel: htop, pstree, dmesg, journalctl, sysctl, iptables, ufw
- Security Modules: lynis, rkhunter, chkrootkit, getenforce, aa-status

**Total Whitelisted Tools**: ~150 security and development tools

## File Locations

### Source Files (scripts/)
- `scripts/nx-defense.js` — Defense operations framework
- `scripts/nx-offense.js` — Offensive operations framework  
- `scripts/nx-kernel.js` — Kernel functionality framework
- `scripts/nx-bridge.js` — Updated with expanded tool whitelist

### ISO Overlay (`/opt/nexhigh/scripts/`)
All scripts are baked into the Alpine Linux live boot overlay:
```bash
/opt/nexhigh/scripts/nx-defense.js    ✓ present
/opt/nexhigh/scripts/nx-offense.js    ✓ present
/opt/nexhigh/scripts/nx-kernel.js     ✓ present
/opt/nexhigh/scripts/nx-bridge.js     ✓ present (expanded)
```

### Live Boot Execution
On booted Alpine Linux:
```bash
# Access via live bridge CGI at http://127.0.0.1:8088
# Or directly in root shell (Alt+F2):
node /opt/nexhigh/scripts/nx-defense.js <operation> [args...]
node /opt/nexhigh/scripts/nx-offense.js <operation> [args...]
node /opt/nexhigh/scripts/nx-kernel.js <command>
```

## Usage Examples

### Defense Operations (Linux Live Boot)
```bash
# System hardening check
node nx-defense.js system_hardening

# Network scan for security analysis
node nx-defense.js network_scan 192.168.1.0/24

# Cryptographic verification
node nx-defense.js cryptographic_check /path/to/file.sha256
```

### Offensive Operations (WITH PERMISSION)
```bash
# Authorized network reconnaissance
node nx-offense.js network_recon 192.168.1.100

# Web vulnerability scan
node nx-offense.js web_scan --url https://example.com

# Password security audit (authorized testing)
node nx-offense.js password_audit --wordlist rockyou.txt hashfile.txt

# Exploitation test (MUST OWN SYSTEM)
node nx-offense.js exploitation_test CONFIRM-OWNED 192.168.1.100
```

### Kernel Diagnostics
```bash
# Full system information
node nx-kernel.js info

# Security module report
node nx-kernel.js security

# Hardware enumeration
node nx-kernel.js hardware

# Process summary
node nx-kernel.js processes
```

## Safety and Legal Compliance

### Permission Requirements
1. **Always obtain written permission** before offensive operations
2. `CONFIRM-OWNED` required for exploitation and credential access tests
3. All operations are logged to `/var/log/nx/bridge.log` on live boot
4. Bridge binds to localhost only — never network-exposed

### Tool Safety Measures
- Whitelist-based execution (no arbitrary shell commands)
- Safe argument validation (rejects shell metacharacters)
- Output size limits (2 MB per command)
- Timeout protection (10 seconds default, 60 seconds max)
- SHA256 verification for downloads and file integrity

### Legal Warnings
- Exploitation testing: `WARNING: EXPLOITATION TESTING REQUIRES WRITTEN PERMISSION FROM SYSTEM OWNER`
- Credential access: `WARNING: CREDENTIAL TESTING REQUIRES WRITTEN PERMISSION`
- Wireless testing requires compatible hardware (monitor mode + injection support)

## Compatibility

### Linux Distributions
- **Alpine Linux 3.22.7** — Native execution on live boot
- **Debian/Ubuntu** — Via debian-compat proot layer for `.deb` packages
- **Windows Host Bridge** — For Windows-based testing environments

### Package Formats Supported
- Alpine `.apk` — Native package manager (`apk add`)
- Debian `.deb` — Via proot compatibility layer
- Windows `.exe`/.msi` — Separate Windows Host Bridge (x64/ia32)
- Other formats — Inspect metadata, verify checksums manually

## Verification Status

### Build Verification
- ✓ All scripts syntax-checked and validated
- ✓ Overlay rebuilt with new tools (457 entries)
- ✓ Three ISO editions rebuilt (student, developer, education)
- ✓ Reproducibility verified (SHA256 deterministic)
- ✓ Ed25519 signature valid
- ✓ 27/27 release checks passed

### Tool Functionality
- nx-defense.js: 7 operations available
- nx-offense.js: 7 operations available + legal compliance
- nx-kernel.js: 6 diagnostic commands available
- nx-bridge.js: ~150 tools whitelisted (expanded)

## Limitations

### Hardware Dependencies
- Wireless testing requires compatible hardware (monitor mode, injection support)
- GPU acceleration required for hashcat performance
- Some kernel features require specific hardware or enabled modules

### Network Requirements
- Live bridge requires network connectivity to access remote targets
- Bridge binds to localhost only — no external exposure
- SSH/remote execution requires target system configuration

### Runtime Dependencies
- Node.js 24.x+ required for script execution
- Alpine Linux 3.22.7 minimum for live boot
- Debian `proot` for `.deb` package compatibility

## Future Enhancements

Planned improvements for version 1.5.0:
- Automated compliance reporting
- Interactive command builders for complex operations
- Enhanced hardware detection and diagnostics
- Integration with threat intelligence feeds
- Custom payload generation (authorized use only)

## Support and Documentation

### Documentation Files
- `docs/DEFENSE-OFFENSE-TOOLS.md` — This document
- `docs/LIVE-BOOT-BRIDGE.md` — Live boot bridge details
- `docs/APP-DOWNLOADS.md` — App installation routes
- `release/SIGNING-POLICY.txt` — Signing policy

### Scripts
```bash
node nx-defense.js help        # List defense operations
node nx-offense.js help        # List offense operations + warnings
node nx-kernel.js info         # Full system diagnostics
node nx-bridge.js --help       # Bridge configuration options
```

## Summary

NexHigh Linux Fork 1.4.0 now includes comprehensive defensive and offensive security tooling:

**Defense**: Protection, monitoring, hardening, compliance checking
**Offense**: Authorized penetration testing, vulnerability assessment
**Kernel**: Detailed system diagnostics for developers and researchers

All tools maintain honesty-first principles with explicit permissions, safe execution models, and comprehensive audit logging. Offensive operations require explicit confirmation and legal compliance checks.
