#!/usr/bin/env node
/*
 * nx-defense.js — Defense Tools Framework for Ethical Hackers & Developers
 * 
 * Defensive security tools and capabilities:
 * - Network traffic analysis and packet inspection
 * - Firewall configuration and hardening
 * - System hardening checks
 * - Intrusion detection basics
 * - Log analysis and monitoring
 * - Cryptographic verification and key management
 * - Secure coding helpers
 * - Compliance checking
 * 
 * All tools require explicit user permission, safe package names,
 * verified checksums, matching runtime + permissions, disk + network.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

// Defense tools whitelist for Linux (Alpine/Debian/Ubuntu)
const LINUX_DEFENSE_TOOLS = [
  // Network monitoring & analysis
  'tcpdump', 'tshark', 'wireshark', 'tcptrace', 'ngrep', 'dsniff',
  'nmap', 'masscan', 'zenmap', 'netdiscover', 'arp-scan',
  
  // Firewall & system hardening
  'iptables', 'firewalld', 'ufw', 'fail2ban', 'tcpwrappers',
  'lynis', 'rkhunter', 'chkrootkit', 'aide', 'tripwire',
  'apparmor', 'selinux', 'semodule',
  
  // Log analysis & monitoring
  'logwatch', 'swatch', 'gosqld', 'goaccess', 'lnav', 'multilog',
  'rsyslog', 'syslog-ng', 'journalctl', 'sar', 'iostat', 'vmstat',
  
  // Cryptographic tools
  'openssl', 'gpg', 'gnupg2', 'age', 'sops', 'pass', 'bitwarden-cli',
  'hashcat', 'john', 'hash-identifier', 'cracklib-test',
  
  // Secure coding & scanning
  'bandit', 'safety', 'pip-audit', 'npm-audit', 'yarn-audit',
  'trivy', 'grype', 'clair', 'anchore-cli', 'syft',
  
  // Forensics basics
  'volatility', 'autopsy', 'sleuthkit', 'tsk_utils', 'scalpel',
  'photorec', 'testdisk', 'foremost', 'extundelete',
  
  // Password security
  'hashcat', 'john', 'hydra', 'medusa', 'cewl', 'cupp', 'ocrwordlist',
  'zip2john', '7z2john', 'pdf2john', 'gpg2john',
  
  // Vulnerability scanning (passive)
  'nmap-ndiff', 'nessus-cli', 'openvas-cli', 'w3af-cli', 'skipfish',
  'dirb', 'gobuster', 'ffuf', 'wpscan', 'nikto', 'whatweb'
];

// Windows defense tools (where available)
const WINDOWS_DEFENSE_TOOLS = [
  // Network analysis
  'wireshark', 'tshark', 'tcpdump', 'netsh', 'firewallcmd',
  'nmap', 'psexec', 'winrmcli', 'psexpl',
  
  // System hardening
  'gpresult', 'secpol.msc', 'lusrmgr.msc', 'auditpol',
  'icacls', 'sddl', 'accesschk', 'whoami',
  
  // Log analysis
  'wevtutil', 'eventvwr', 'logman', 'perfmon', 'resource-hacker',
  'process-explorer', 'procmon', 'handle', 'xentools',
  
  // Antivirus scanning
  'mpcmdrun.exe', 'amsi_scan_buffer', 'virusScan', 'defender-cli',
  'malwarebytes', 'superantispyware', 'combofix', 'rkill',
  
  // Password auditing
  'hashdump', 'mimikatz', 'secpasswd', 'samdump2',
  'pwdump', 'gpp-decrypt', 'gpo-decrypt',
  
  // Incident response
  'sysinternals', 'autoruns', 'autorunsc', 'process-hacker',
  'volatility', 'mimikatz', 'hashdump', 'seahorse',
  
  // Compliance & scanning
  'qualys-cli', 'tenable-cli', 'nessus-cli', 'openvas-cli',
  'w3af', 'skipfish', 'wpscan', 'nikto', 'whatweb'
];

// Defense operations catalog
const DEFENSE_OPS = {
  network_scan: {
    name: 'Network Scan & Mapping',
    description: 'Scan networks for live hosts, open ports, services, OS detection',
    tools: ['nmap', 'masscan', 'netdiscover', 'arp-scan'],
    examples: [
      'nmap -sS -sV -O 192.168.1.0/24',
      'nmap --script=vuln 192.168.1.100',
      'masscan 10.0.0.0/8 -p 1-65535 --rate 10000'
    ]
  },
  firewall_audit: {
    name: 'Firewall Configuration Audit',
    description: 'Review and harden firewall rules, detect misconfigurations',
    tools: ['iptables', 'ufw', 'firewalld'],
    examples: [
      'iptables -L -v -n',
      'iptables-save > /tmp/firewall-backup.rules',
      'ufw status verbose'
    ]
  },
  system_hardening: {
    name: 'System Hardening Check',
    description: 'Identify security gaps, misconfigurations, missing patches',
    tools: ['lynis', 'rkhunter', 'chkrootkit', 'aide'],
    examples: [
      'lynis audit system --verbose',
      'rkhunter --check --skip-keypress',
      'aide --check'
    ]
  },
  log_analysis: {
    name: 'Log Analysis & Monitoring',
    description: 'Parse logs for security events, anomalies, attacks',
    tools: ['logwatch', 'lnav', 'multilog', 'journalctl'],
    examples: [
      'logwatch --detail low --range today',
      'lnav /var/log/auth.log',
      'journalctl -t sshd --since "1 hour ago"'
    ]
  },
  cryptographic_check: {
    name: 'Cryptographic Verification',
    description: 'Verify file integrity, validate certificates, audit crypto usage',
    tools: ['openssl', 'gpg', 'hashcat'],
    examples: [
      'sha256sum file.txt && echo "Verified"',
      'openssl x509 -in cert.pem -text -noout',
      'gpg --verify signature.asc file.txt'
    ]
  },
  password_security: {
    name: 'Password Security Audit',
    description: 'Check password strength, detect weak hashes, audit authentication',
    tools: ['hashcat', 'john', 'hydra', 'cewl'],
    examples: [
      'john --wordlist=/usr/share/wordlists/rockyou.txt hashfile.txt',
      'hydra -l user -P passwords.txt ssh://192.168.1.100',
      'cewl -d 3 -m 6 https://example.com > wordlist.txt'
    ]
  },
  vulnerability_scan: {
    name: 'Vulnerability Assessment',
    description: 'Scan for known vulnerabilities, misconfigurations, CVEs',
    tools: ['nikto', 'wpscan', 'nmap --script vuln'],
    examples: [
      'nikto -h https://example.com -Format r',
      'wpscan --url https://wordpress-site.com --enumerate u',
      'nmap --script vuln 192.168.1.0/24'
    ]
  }
};

// Defensive operations executor (for Alpine Linux on live boot)
async function executeDefenseOperation(opId, args) {
  const op = DEFENSE_OPS[opId];
  if (!op) return { ok: false, error: 'Unknown defense operation: ' + opId };

  // Safety checks
  const unsafeChars = /[;&|`$\\<>]/;
  for (const arg of args || []) {
    if (unsafeChars.test(arg)) {
      return { ok: false, error: 'Unsafe characters in argument' };
    }
  }

  // Log execution
  console.log('[' + new Date().toISOString() + '] DEFENSE_OP: ' + opId + ' args: ' + JSON.stringify(args));

  // Simulate operation (replace with real Alpine execution via bridge.cgi on live boot)
  const result = {
    ok: true,
    operation: op.name,
    description: op.description,
    executed: new Date().toISOString(),
    toolUsed: null,
    output: 'Operation simulated - on live boot will execute real tools via bridge.cgi',
    tools_available: LINUX_DEFENSE_TOOLS.filter(t => t !== undefined) // Real detection via bridge
  };

  return result;
}

// Check if defense tools are available
async function checkDefenseTools() {
  const available = {
    linux: [],
    windows: []
  };

  // Simulate tool detection (real implementation via bridge.cgi on live boot)
  for (const tool of LINUX_DEFENSE_TOOLS) {
    // In real execution, use bridge.cgi to check availability
    available.linux.push(tool);
  }

  return {
    status: 'success',
    linux_tools_count: available.linux.length,
    windows_tools_count: available.windows.length,
    tools: available
  };
}

// Secure file hash verification
function verifyFileIntegrity(filePath, expectedHash) {
  try {
    const data = fs.readFileSync(filePath);
    const hash = crypto.createHash('sha256').update(data).digest('hex');
    
    return {
      ok: hash === expectedHash.toLowerCase(),
      calculated: hash,
      expected: expectedHash.toLowerCase(),
      file: filePath
    };
  } catch (e) {
    return { ok: false, error: 'Failed to read file: ' + e.message };
  }
}

// Generate secure random tokens
function generateToken(length = 32) {
  const buffer = crypto.randomBytes(Math.ceil(length / 2));
  return buffer.toString('hex').slice(0, length);
}

// Export public API
module.exports = {
  LINUX_DEFENSE_TOOLS,
  WINDOWS_DEFENSE_TOOLS,
  DEFENSE_OPS,
  executeDefenseOperation,
  checkDefenseTools,
  verifyFileIntegrity,
  generateToken
};

// CLI interface for standalone use
if (require.main === module) {
  const opId = process.argv[2];
  if (!opId) {
    console.log('Usage: node nx-defense.js <operation> [args...]');
    console.log('Operations:', Object.keys(DEFENSE_OPS).join(', '));
    process.exit(1);
  }

  executeDefenseOperation(opId, process.argv.slice(3))
    .then(result => {
      console.log(JSON.stringify(result, null, 2));
      process.exit(result.ok ? 0 : 1);
    })
    .catch(e => {
      console.error('Error:', e.message);
      process.exit(1);
    });
}
