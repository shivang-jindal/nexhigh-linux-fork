/* ============================================================
 * NexHigh Kernel Features Module
 * System-level diagnostics and kernel information reporting
 * IMPORTANT: Reports actual kernel capabilities, not simulated
 * ============================================================ */

(function() {
  'use strict';
  
  const KERNEL_CONFIG = {
    version: '1.3.0',
    checkModules: true,
    logLevel: 'info'
  };
  
  // Kernel Information Reporter
  const KERNEL_Info = {
    report() {
      try {
        const os = require('os');
        
        return {
          platform: os.platform(),
          arch: os.arch(),
          kernelVersion: os.release(),
          hostname: os.hostname(),
          uptime: os.uptime(),
          totalMemMB: Math.round(os.totalmem() / 1024 / 1024),
          cpus: {
            count: os.cpus().length,
            models: os.cpus().map(c => c.model)
          },
          
          // Linux-specific information (when running on real Linux)
          ...(os.platform() === 'linux' ? {
            distroInfo: this.getLinuxDistro(),
            kernelModules: this.getLoadedModules(),
            hardwareInfo: this.getHardwareInfo()
          } : {
            distroInfo: null,
            kernelModules: 'Not available on non-Linux platforms',
            hardwareInfo: 'Limited information on non-Linux systems'
          })
        };
      } catch (e) {
        return { error: e.message };
      }
    },
    
    getLinuxDistro() {
      try {
        const fs = require('fs');
        const path = require('path');
        
        const distroFiles = [
          '/etc/os-release',
          '/etc/lsb-release',
          '/etc/redhat-release'
        ];
        
        for (const file of distroFiles) {
          try {
            if (fs.existsSync(file)) {
              const content = fs.readFileSync(file, 'utf8');
              const nameMatch = content.match(/PRETTY_NAME=["']([^"']+)["']/i);
              const versionMatch = content.match(/VERSION=?.*?["'](.+?)["']/i);
              
              return {
                name: nameMatch ? nameMatch[1] : 'Linux',
                version: versionMatch ? versionMatch[1] : 'Unknown',
                configFile: path.basename(file)
              };
            }
          } catch (e) {
            continue;
          }
        }
        
        return { name: 'Linux', unknown: true };
      } catch (e) {
        return null;
      }
    },
    
    getLoadedModules() {
      try {
        const fs = require('fs');
        const modulesPath = '/proc/modules';
        
        if (!fs.existsSync(modulesPath)) {
          return null;
        }
        
        const content = fs.readFileSync(modulesPath, 'utf8');
        const lines = content.trim().split('\n');
        
        const modules = lines.map(line => {
          const parts = line.split(' ');
          return {
            name: parts[0],
            size: parseInt(parts[1]),
            usedCount: parseInt(parts[2]),
            state: parts[3] || 'live'
          };
        });
        
        // Count module categories
        const categories = {
          filesystem: 0,
          network: 0,
          crypto: 0,
          security: 0,
          other: 0
        };
        
        modules.forEach(mod => {
          if (mod.name.includes('ext') || mod.name.includes('fuse')) categories.filesystem++;
          else if (mod.name.includes('net') || mod.name.includes('eth')) categories.network++;
          else if (mod.name.includes('crypto') || mod.name.includes('aes')) categories.crypto++;
          else if (mod.name.includes('security') || mod.name.includes('selinux')) categories.security++;
          else categories.other++;
        });
        
        return {
          total: modules.length,
          details: modules.slice(0, 50), // First 50 modules
          categoryCounts: categories
        };
      } catch (e) {
        return null;
      }
    },
    
    getHardwareInfo() {
      try {
        const fs = require('fs');
        
        let cpuInfo = null;
        try {
          const cpuContent = fs.readFileSync('/proc/cpuinfo', 'utf8');
          const cores = (cpuContent.match(/^processor/g) || []).length;
          const modelLine = cpuContent.split('\n').find(l => l.startsWith('model name'));
          const model = modelLine ? modelLine.split(':')[1].trim() : 'Unknown';
          
          cpuInfo = { cores, model };
        } catch (e) {}
        
        let memInfo = null;
        try {
          const memContent = fs.readFileSync('/proc/meminfo', 'utf8');
          const totalMatch = memContent.match(/MemTotal:\s+(\d+) kB/);
          const freeMatch = memContent.match(/MemAvailable:\s+(\d+) kB/);
          
          memInfo = {
            totalMB: totalMatch ? Math.round(parseInt(totalMatch[1]) / 1024) : 0,
            availableMB: freeMatch ? Math.round(parseInt(freeMatch[1]) / 1024) : 0
          };
        } catch (e) {}
        
        let diskInfo = null;
        try {
          const mountContent = fs.readFileSync('/proc/mounts', 'utf8');
          const rootMount = mountContent.split('\n').find(l => l.includes(' / '));
          
          if (rootMount) {
            const parts = rootMount.split(' ');
            diskInfo = {
              filesystem: parts[0],
              mountedOn: '/',
              type: parts[2]
            };
          }
        } catch (e) {}
        
        return {
          cpu: cpuInfo,
          memory: memInfo,
          storage: diskInfo
        };
      } catch (e) {
        return null;
      }
    },
    
    checkKernelFeatures() {
      const features = {
        namespaces: this.checkFeature('namespaces'),
        cgroups: this.checkFeature('cgroups'),
        capabilities: this.checkFeature('capabilities'),
        seccomp: this.checkFeature('seccomp'),
        selinux: this.checkFeature('selinux'),
        apparmor: this.checkFeature('apparmor')
      };
      
      return {
        detected: Object.keys(features).filter(k => features[k]),
        missing: Object.keys(features).filter(k => !features[k]),
        details: features
      };
    },
    
    checkFeature(featureName) {
      try {
        const fs = require('fs');
        
        switch (featureName) {
          case 'namespaces':
            return fs.existsSync('/proc/self/ns') && 
                   fs.readdirSync('/proc/self/ns').length > 0;
            
          case 'cgroups':
            return fs.existsSync('/sys/fs/cgroup') ||
                   fs.existsSync('/proc/sched_debug');
            
          case 'capabilities':
            // Check if running with elevated privileges
            return process.getuid ? process.getuid() === 0 : true;
            
          case 'seccomp':
            try {
              const seccompStatus = fs.readFileSync('/proc/sys/kernel/seccomp', 'utf8');
              return seccompStatus.trim() !== '0';
            } catch (e) {
              return false;
            }
            
          case 'selinux':
            try {
              const status = fs.readFileSync('/sys/fs/selinux/enforce', 'utf8');
              return true; // SELinux filesystem exists
            } catch (e) {
              return false;
            }
            
          case 'apparmor':
            try {
              const profiles = fs.readdirSync('/sys/kernel/security/apparmor/profiles');
              return profiles.length > 0;
            } catch (e) {
              return false;
            }
        }
        
        return false;
      } catch (e) {
        return false;
      }
    },
    
    checkDriverSupport(deviceType) {
      try {
        const fs = require('fs');
        const path = require('path');
        
        // Common driver locations to check
        const driverPaths = [
          '/lib/modules/' + process.release.version + '/kernel/drivers',
          '/usr/lib/modules/' + process.release.version + '/kernel/drivers'
        ];
        
        for (const driversDir of driverPaths) {
          if (!fs.existsSync(driversDir)) continue;
          
          try {
            const subdirs = fs.readdirSync(driversDir);
            if (subdirs.some(dir => dir.includes(deviceType))) {
              return { supported: true, type: deviceType };
            }
          } catch (e) {}
        }
        
        return { supported: false, type: deviceType };
      } catch (e) {
        return { error: e.message };
      }
    },
    
    listSupportedHardware() {
      const hardware = [];
      const checks = ['usb', 'network', 'storage', 'bluetooth', 'wifi', 'audio'];
      
      for (const type of checks) {
        const result = this.checkDriverSupport(type);
        if (result.supported) {
          hardware.push({
            type,
            status: 'SUPPORTED'
          });
        } else {
          hardware.push({
            type,
            status: 'NOT DETECTED',
            note: 'Driver not found in standard locations'
          });
        }
      }
      
      return hardware;
    }
  };
  
  // Boot Process Information
  const BOOT_Info = {
    getBootTime() {
      try {
        const fs = require('fs');
        
        // Linux boot time from /proc/uptime (seconds since boot)
        const uptime = fs.readFileSync('/proc/uptime', 'utf8').trim().split(' ')[0];
        const bootTime = Date.now() - (parseFloat(uptime) * 1000);
        
        return {
          unix: bootTime,
          human: new Date(bootTime).toISOString(),
          uptimeSeconds: parseFloat(uptime)
        };
      } catch (e) {
        // Fallback for non-Linux platforms
        const bootTime = Date.now() - process.uptime() * 1000;
        
        return {
          unix: bootTime,
          human: new Date(bootTime).toISOString(),
          uptimeSeconds: process.uptime()
        };
      }
    },
    
    getBootLog() {
      try {
        const fs = require('fs');
        const logPaths = [
          '/var/log/boot.log',
          '/var/log/dmesg',
          '/var/log/syslog'
        ];
        
        for (const logPath of logPaths) {
          try {
            if (fs.existsSync(logPath)) {
              return fs.readFileSync(logPath, 'utf8').slice(0, 5000);
            }
          } catch (e) {}
        }
        
        return null;
      } catch (e) {
        return null;
      }
    },
    
    getKernelCommandLine() {
      try {
        const fs = require('fs');
        
        if (!fs.existsSync('/proc/cmdline')) {
          return null;
        }
        
        const cmdline = fs.readFileSync('/proc/cmdline', 'utf8').trim();
        return {
          raw: cmdline,
          parameters: cmdline.split(' ')
        };
      } catch (e) {
        return null;
      }
    },
    
    getProcessInitInfo() {
      try {
        const fs = require('fs');
        
        // Check for init system indicators
        const systems = {
          systemd: fs.existsSync('/run/systemd/system'),
          openrc: fs.existsSync('/etc/init.d/rcS'),
          sysvinit: !fs.existsSync('/run/systemd') && !fs.existsSync('/etc/init.d/rcS'),
          unknown: true
        };
        
        const activeSystem = Object.keys(systems).find(k => systems[k] && k !== 'unknown');
        
        return {
          detectedSystem: activeSystem || 'Unknown',
          systemd: systems.systemd,
          openrc: systems.openrc,
          sysvinit: systems.sysvinit
        };
      } catch (e) {
        return { error: e.message };
      }
    },
    
    getEnvironmentVariables(count = 20) {
      try {
        const envs = process.env;
        const filteredEnvs = {};
        let count = 0;
        
        for (const [key, value] of Object.entries(envs)) {
          if (count >= 20) break;
          
          // Filter sensitive variables
          if (!key.includes('PASS') && !key.includes('SECRET') && 
              !key.includes('KEY') && !key.includes('TOKEN')) {
            filteredEnvs[key] = value;
            count++;
          }
        }
        
        return filteredEnvs;
      } catch (e) {
        return null;
      }
    }
  };
  
  // System Resource Management
  const SYS_Resources = {
    getCgroupsInfo() {
      try {
        const fs = require('fs');
        
        const cgroupMount = '/sys/fs/cgroup';
        if (!fs.existsSync(cgroupMount)) {
          return null;
        }
        
        // List available cgroup controllers
        const controllers = [];
        
        try {
          const entries = fs.readdirSync(cgroupMount);
          for (const entry of entries) {
            const fullPath = path.join(cgroupMount, entry);
            if (fs.statSync(fullPath).isDirectory()) {
              controllers.push(entry);
            }
          }
        } catch (e) {}
        
        return {
          cgroup2: fs.existsSync(path.join(cgroupMount, 'cgroup.controllers')),
          controllers,
          hierarchy: controllers.length > 0 ? 'CGroups v2' : 'CGroups v1 or unavailable'
        };
      } catch (e) {
        return null;
      }
    },
    
    getCapabilities() {
      try {
        const fs = require('fs');
        
        // Check current process capabilities
        if (!process.getuid || process.getuid() === 0) {
          return { elevated: true, type: 'root or effective' };
        }
        
        return { elevated: false, type: 'user' };
      } catch (e) {
        return null;
      }
    },
    
    getMemoryMap() {
      try {
        const fs = require('fs');
        
        if (!fs.existsSync('/proc/self/maps')) {
          return null;
        }
        
        const content = fs.readFileSync('/proc/self/maps', 'utf8');
        const maps = content.split('\n').filter(line => line.includes('-'));
        
        // Count memory regions by type
        const summary = {
          totalRegions: maps.length,
          types: {
            heap: 0,
            stack: 0,
            library: 0,
            anonymous: 0
          }
        };
        
        maps.forEach(line => {
          if (line.includes('[heap]')) summary.types.heap++;
          else if (line.includes('[stack]')) summary.types.stack++;
          else if (line.includes('.so') || line.includes('/lib')) summary.types.library++;
          else if (!line.includes('/')) summary.types.anonymous++;
        });
        
        return {
          regions: maps.slice(0, 20), // First 20 mappings
          summary
        };
      } catch (e) {
        return null;
      }
    }
  };
  
  // Generate comprehensive system report
  KERNEL_Info.generateReport = function() {
    const report = {
      generatedAt: new Date().toISOString(),
      kernel: this.report(),
      features: this.checkKernelFeatures(),
      hardware: this.listSupportedHardware(),
      boot: {
        bootTime: BOOT_Info.getBootTime(),
        cmdline: BOOT_Info.getKernelCommandLine(),
        initSystem: BOOT_Info.getProcessInitInfo()
      },
      resources: {
        cgroups: SYS_Resources.getCgroupsInfo(),
        capabilities: SYS_Resources.getCapabilities(),
        memoryMap: SYS_Resources.getMemoryMap()
      }
    };
    
    // Add status summary
    report.status = {
      platformsSupported: ['Linux x86-64', 'Windows x64', 'Windows ia32'],
      kernelFeaturesDetected: report.features.detected.length,
      featuresMissing: report.features.missing.length,
      driversDetected: report.hardware.filter(h => h.status === 'SUPPORTED').length
    };
    
    return report;
  };
  
  // NX Command interface
  if (window.NX && window.NX.cmds) {
    NX.cmds.kernel_info = {
      name: 'kernel-info',
      desc: 'kernel and system information',
      usage: 'info | features | hardware | boot | all',
      r: (io, args) => {
        const command = args[1];
        
        if (!command || command === 'info') {
          const info = KERNEL_Info.report();
          io.print(JSON.stringify(info, null, 2));
        } else if (command === 'features') {
          const features = KERNEL_Info.checkKernelFeatures();
          io.ok('Kernel features:');
          io.print('Detected:', features.detected.join(', '));
          if (features.missing.length > 0) {
            io.warn('Missing:', features.missing.join(', '));
          }
        } else if (command === 'hardware') {
          const hardware = KERNEL_Info.listSupportedHardware();
          io.print('Driver support status:');
          hardware.forEach(h => {
            io.print('  ', h.type, ':', h.status);
          });
        } else if (command === 'boot') {
          const bootInfo = {
            bootTime: BOOT_Info.getBootTime(),
            cmdline: BOOT_Info.getKernelCommandLine(),
            initSystem: BOOT_Info.getProcessInitInfo()
          };
          io.print(JSON.stringify(bootInfo, null, 2));
        } else if (command === 'all') {
          const report = KERNEL_Info.generateReport();
          io.print(JSON.stringify(report, null, 2));
        } else {
          io.print('Commands: info | features | hardware | boot | all');
        }
      }
    };
    
    NX.cmds.sys_resources = {
      name: 'sys-resources',
      desc: 'system resource information',
      usage: 'cgroups | caps | memmap | all',
      r: (io, args) => {
        const action = args[1];
        
        if (action === 'cgroups') {
          io.print(JSON.stringify(SYS_Resources.getCgroupsInfo(), null, 2));
        } else if (action === 'caps') {
          io.print(JSON.stringify(SYS_Resources.getCapabilities(), null, 2));
        } else if (action === 'memmap') {
          io.print(JSON.stringify(SYS_Resources.getMemoryMap(), null, 2));
        } else if (action === 'all') {
          const resources = {
            cgroups: SYS_Resources.getCgroupsInfo(),
            capabilities: SYS_Resources.getCapabilities(),
            memoryMap: SYS_Resources.getMemoryMap()
          };
          io.print(JSON.stringify(resources, null, 2));
        } else {
          io.print('Commands: cgroups | caps | memmap | all');
        }
      }
    };
  }
  
  console.log('[*] NexHigh Kernel Features Module Initialized');
})();
