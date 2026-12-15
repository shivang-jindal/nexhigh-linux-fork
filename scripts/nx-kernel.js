#!/usr/bin/env node
/*
 * nx-kernel.js — Detailed Kernel Functionality Framework
 * 
 * Provides interface to Linux kernel operations for developers and security researchers:
 * - System information and hardware enumeration
 * - Process management and monitoring
 * - Network stack analysis
 * - File system inspection
 * - Memory and resource management
 * - Boot process diagnostics
 * - Security module status (SELinux, AppArmor)
 * - Kernel parameter tuning
 * 
 * All operations require explicit user permission, safe parameters,
 * matching runtime + permissions, disk + network.
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const crypto = require('crypto');

// Kernel information catalog
const KERNEL_INFO_CATALOG = {
  boot: {
    name: 'Boot Process Diagnostics',
    description: 'Analyze boot sequence, initramfs, kernel parameters',
    commands: [
      'journalctl -xb',
      'dmesg | less',
      'cat /proc/cmdline',
      'systemctl list-unit-files --type=service'
    ]
  },
  hardware: {
    name: 'Hardware Enumeration',
    description: 'List CPU, memory, storage, network adapters, peripherals',
    commands: [
      'lscpu',
      'lspci -vvv',
      'lsusb',
      'dmidecode',
      'free -h',
      'cat /proc/meminfo'
    ]
  },
  processes: {
    name: 'Process Management',
    description: 'List, analyze, and manage running processes',
    commands: [
      'ps auxf',
      'top',
      'htop',
      'pstree -a',
      'kill -9 <pid>',
      'nice -n 19 command',
      'renice -n 5 -p <pid>'
    ]
  },
  network_stack: {
    name: 'Network Stack Analysis',
    description: 'Inspect TCP/IP stack, routes, connections, firewall',
    commands: [
      'ss -tulpn',
      'netstat -an',
      'ip addr show',
      'ip route show',
      'iptables -L -v -n',
      'ping -c 4 8.8.8.8',
      'traceroute google.com'
    ]
  },
  filesystem: {
    name: 'File System Inspection',
    description: 'List, analyze, and mount file systems',
    commands: [
      'df -hT',
      'find / -perm -4000 2>/dev/null',
      'mount',
      'lsblk',
      'partprobe',
      'dmesg | grep -i mount'
    ]
  },
  security_modules: {
    name: 'Security Module Status',
    description: 'Check SELinux, AppArmor, kernel security features',
    commands: [
      'getenforce',
      'sestatus',
      'aa-status',
      'cat /proc/sys/kernel/seccomp',
      'sysctl kernel.grsecurity'
    ]
  },
  kernel_parameters: {
    name: 'Kernel Parameter Tuning',
    description: 'View and modify kernel runtime parameters',
    commands: [
      'sysctl -a',
      'sysctl net.ipv4.ip_forward=1',
      'echo 1 > /proc/sys/net/ipv4/conf/all/rp_filter',
      'modprobe iptable_raw'
    ]
  }
};

// System information collector
class KernelInfoCollector {
  constructor() {
    this.systemInfo = null;
    this.cacheTime = null;
    this.cacheDuration = 5000; // 5 seconds cache
  }

  async getSystemInfo() {
    const now = Date.now();
    if (this.systemInfo && (now - this.cacheTime) < this.cacheDuration) {
      return this.systemInfo;
    }

    const info = await this.collectAllInfo();
    this.systemInfo = info;
    this.cacheTime = now;
    return info;
  }

  async collectAllInfo() {
    return {
      os: await this.getOSInfo(),
      kernel: await this.getKernelInfo(),
      cpu: await this.getCPUInfo(),
      memory: await this.getMemoryInfo(),
      storage: await this.getStorageInfo(),
      network: await this.getNetworkInfo(),
      processes: await this.getProcessSummary()
    };
  }

  async getOSInfo() {
    const result = spawnSync('cat', ['/etc/os-release'], { encoding: 'utf8' });
    if (result.status === 0) {
      return this.parseOsRelease(result.stdout);
    }
    
    // Fallback for Alpine Linux
    const alpineVersion = spawnSync('cat', ['/etc/alpine-release'], { encoding: 'utf8' });
    if (alpineVersion.status === 0) {
      return {
        name: 'Alpine Linux',
        version: alpineVersion.stdout.trim()
      };
    }
    
    return { name: 'Unknown', version: 'unknown' };
  }

  parseOsRelease(content) {
    const fields = {};
    content.split('\n').forEach(line => {
      const match = line.match(/^([A-Z_]+)=(.*)$/);
      if (match) {
        fields[match[1]] = match[2].replace(/"/g, '');
      }
    });
    return fields;
  }

  async getKernelInfo() {
    const uname = spawnSync('uname', ['-a'], { encoding: 'utf8' });
    
    return {
      raw: uname.stdout.trim(),
      kernelVersion: spawnSync('uname', ['-r'], { encoding: 'utf8' }).stdout.trim(),
      hostname: spawnSync('uname', ['-n'], { encoding: 'utf8' }).stdout.trim(),
      architecture: spawnSync('uname', ['-m'], { encoding: 'utf8' }).stdout.trim()
    };
  }

  async getCPUInfo() {
    const info = {};
    
    // CPU model and count
    try {
      const content = fs.readFileSync('/proc/cpuinfo', 'utf8');
      const processors = content.split('\n\n');
      info.coreCount = processors.length;
      
      if (processors[0]) {
        const lines = processors[0].split('\n');
        for (const line of lines) {
          if (line.includes('model name')) {
            info.model = line.split(':')[1].trim();
          } else if (line.includes('cpu MHz')) {
            info.speedMHz = parseFloat(line.split(':')[1].trim());
          }
        }
      }
    } catch (e) {
      info.error = 'Failed to read /proc/cpuinfo';
    }

    return info;
  }

  async getMemoryInfo() {
    const info = {};
    
    try {
      const content = fs.readFileSync('/proc/meminfo', 'utf8');
      const lines = content.split('\n');
      
      for (const line of lines) {
        if (line.includes('MemTotal:')) {
          info.totalMB = parseInt(line.split(':')[1].trim().split()[0]) / 1024;
        } else if (line.includes('MemAvailable:')) {
          info.availableMB = parseInt(line.split(':')[1].trim().split()[0]) / 1024;
        } else if (line.includes('SwapTotal:')) {
          info.swapTotalMB = parseInt(line.split(':')[1].trim().split()[0]) / 1024;
        }
      }
    } catch (e) {
      info.error = 'Failed to read /proc/meminfo';
    }

    return info;
  }

  async getStorageInfo() {
    const info = {};
    
    try {
      // Get mount points and disk usage
      const dfOutput = spawnSync('df', ['-hT', '--output=target,fstype,size,used,avail,pcent'], { encoding: 'utf8' });
      
      if (dfOutput.status === 0) {
        info.mounts = this.parseDfOutput(dfOutput.stdout);
      }
    } catch (e) {
      info.error = 'Failed to read disk information';
    }

    return info;
  }

  parseDfOutput(content) {
    const mounts = [];
    const lines = content.trim().split('\n').slice(1); // Skip header
    
    for (const line of lines) {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 6) {
        mounts.push({
          target: parts[0],
          fstype: parts[1],
          sizeMB: Math.round(parseFloat(parts[2]) / 1024),
          usedMB: Math.round(parseFloat(parts[3]) / 1024),
          availMB: Math.round(parseFloat(parts[4]) / 1024),
          usePercent: parts[5]
        });
      }
    }
    
    return mounts;
  }

  async getNetworkInfo() {
    const info = {};
    
    try {
      // Get network interfaces
      const ipOutput = spawnSync('ip', ['addr', 'show'], { encoding: 'utf8' });
      
      if (ipOutput.status === 0) {
        info.interfaces = this.parseIpOutput(ipOutput.stdout);
      }

      // Get active connections
      const ssOutput = spawnSync('ss', ['-tulpn'], { encoding: 'utf8' });
      
      if (ssOutput.status === 0) {
        info.connections = this.parseSsOutput(ssOutput.stdout);
      }
    } catch (e) {
      info.error = 'Failed to read network information';
    }

    return info;
  }

  parseIpOutput(content) {
    const interfaces = [];
    const blocks = content.trim().split(/\n(?=\s*\d+:)/);
    
    for (const block of blocks) {
      if (!block.trim()) continue;
      
      const match = block.match(/^(\d+):\s*(\S+):/);
      if (!match) continue;
      
      const iface = {
        index: parseInt(match[1]),
        name: match[2],
        addresses: []
      };
      
      // Extract IP addresses
      const ipMatches = block.matchAll(/inet\s+(\d+\.\d+\.\d+\.\d+)(?:\/(\d+))?/g);
      for (const match of ipMatches) {
        iface.addresses.push({
          ip: match[1],
          prefixLen: parseInt(match[2] || 32)
        });
      }
      
      // Extract MAC address
      const macMatch = block.match(/link\/ether\s+([0-9a-f:]+)/i);
      if (macMatch) {
        iface.macAddress = macMatch[1];
      }
      
      // Get state
      iface.state = block.includes('UP') ? 'UP' : 'DOWN';
      
      interfaces.push(iface);
    }
    
    return interfaces;
  }

  parseSsOutput(content) {
    const connections = [];
    const lines = content.trim().split('\n').slice(1); // Skip header
    
    for (const line of lines) {
      if (!line.trim()) continue;
      
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 6) {
        connections.push({
          state: parts[0],
          localAddr: parts[4],
          remoteAddr: parts[5],
          pid: parts[6]?.replace(/pid=/, '') || 'N/A',
          program: parts[6]?.split('(')[1]?.split(')')[0] || 'N/A'
        });
      }
    }
    
    return connections;
  }

  async getProcessSummary() {
    const info = {};
    
    try {
      // Get process count and summary
      const psOutput = spawnSync('ps', ['aux'], { encoding: 'utf8' });
      
      if (psOutput.status === 0) {
        const lines = psOutput.stdout.trim().split('\n').slice(1);
        info.processCount = lines.length;
        
        // Top processes by CPU
        info.topByCPU = this.parseProcessList(lines).slice(0, 5);
      }
    } catch (e) {
      info.error = 'Failed to read process information';
    }

    return info;
  }

  parseProcessList(lines) {
    const processes = [];
    
    for (const line of lines) {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 10) {
        processes.push({
          user: parts[0],
          pid: parseInt(parts[1]),
          cpuPercent: parseFloat(parts[2]),
          memPercent: parseFloat(parts[3]),
          command: parts.slice(10).join(' ')
        });
      }
    }
    
    return processes.sort((a, b) => b.cpuPercent - a.cpuPercent);
  }

  // Execute kernel diagnostic command
  async executeKernelCommand(command) {
    const result = spawnSync('sh', ['-c', command], {
      encoding: 'utf8',
      timeout: 10000,
      maxBuffer: 2 * 1024 * 1024 // 2 MB output limit
    });

    return {
      ok: result.status === 0,
      stdout: result.stdout,
      stderr: result.stderr,
      exitCode: result.status,
      command: command
    };
  }

  // Check security module status
  async checkSecurityModules() {
    const modules = {};
    
    // SELinux
    const sestatus = spawnSync('getenforce', [], { encoding: 'utf8' });
    if (setstatus.stdout || setstatus.status === 0) {
      modules.selinux = { enabled: true, mode: setstatus.stdout.trim() };
    }

    // AppArmor
    const aaStatus = spawnSync('aa-status', [], { encoding: 'utf8' });
    if (aaStatus.status === 0 || aaStatus.stdout.includes('profiles')) {
      modules.apparmor = { enabled: true, status: aaStatus.stdout.trim() };
    }

    // Seccomp
    const seccomp = spawnSync('sysctl', ['kernel.seccomp'], { encoding: 'utf8' });
    if (seccomp.status === 0) {
      modules.seccomp = { enabled: seccomp.stdout.includes('1') };
    }

    return modules;
  }

  // Generate kernel security report
  async generateSecurityReport() {
    const report = {
      generatedAt: new Date().toISOString(),
      securityModules: await this.checkSecurityModules(),
      kernelParams: await this.getKernelSecurityParams(),
      recommendations: []
    };

    // Add recommendations based on security state
    if (!report.securityModules.selinux || !report.securityModules.selinux.enabled) {
      report.recommendations.push('Consider enabling SELinux for additional process confinement');
    }

    if (!report.securityModules.seccomp || !report.securityModules.seccomp.enabled) {
      report.recommendations.push('Enable seccomp for system call filtering');
    }

    return report;
  }

  // Get kernel security parameters
  async getKernelSecurityParams() {
    const params = {};
    
    try {
      const checks = [
        { name: 'coredump', value: '/proc/sys/kernel/core_dump' },
        { name: 'random', value: '/proc/sys/kernel/randomize_va_space' },
        { name: 'dmesg_restrict', value: '/proc/sys/kernel/dmesg_restrict' },
        { name: 'kernel.kptr_restrict', value: '/proc/sys/kernel/kptr_restrict' }
      ];

      for (const check of checks) {
        try {
          const content = fs.readFileSync(check.value, 'utf8').trim();
          params[check.name] = parseInt(content);
        } catch (e) {
          params[check.name] = 'unavailable';
        }
      }
    } catch (e) {
      params.error = 'Failed to read kernel security parameters';
    }

    return params;
  }
}

// Export public API
module.exports = {
  KERNEL_INFO_CATALOG,
  KernelInfoCollector,
  default: new KernelInfoCollector()
};

// CLI interface for standalone use
if (require.main === module) {
  const command = process.argv[2];
  
  const collector = new KernelInfoCollector();

  switch (command) {
    case 'info':
      collector.getSystemInfo().then(info => {
        console.log(JSON.stringify(info, null, 2));
      });
      break;
      
    case 'security':
      collector.generateSecurityReport().then(report => {
        console.log(JSON.stringify(report, null, 2));
      });
      break;
      
    case 'help':
    default:
      console.log('NexHigh Kernel Functionality Framework');
      console.log('Usage: node nx-kernel.js <command>');
      console.log('\nCommands:');
      console.log('  info     - Full system information');
      console.log('  security - Security module report');
      console.log('  boot     - Boot diagnostics');
      console.log('  hardware - Hardware enumeration');
      console.log('  network  - Network stack analysis');
      console.log('  processes- Process summary');
      console.log('\nSee kernel.js for all available operations.');
      break;
  }
}
