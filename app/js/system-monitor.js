/* ============================================================
 * NexHigh System Monitor - Professional Monitoring Dashboard
 * Features: CPU/RAM/Disk monitoring, process tracking, network stats,
 *           security metrics, performance analytics
 * ============================================================ */

(function() {
  'use strict';
  
  // Monitoring Configuration
  const MONITOR_CONFIG = {
    version: '1.3.0',
    updateInterval: 2000, // 2 seconds
    historySize: 100,
    alertThresholds: {
      cpuWarning: 70,
      cpuCritical: 90,
      memoryWarning: 75,
      memoryCritical: 95,
      diskWarning: 80,
      diskCritical: 95
    }
  };
  
  // System Metrics Collector
  const SYS_Metrics = {
    data: {},
    
    collect() {
      try {
        const os = require('os');
        
        this.data = {
          timestamp: Date.now(),
          
          // CPU Metrics
          cpu: {
            usage: this.getCPUUsage(),
            cores: os.cpus().length,
            model: os.cpus()[0].model,
            speed: os.cpus()[0].speed
          },
          
          // Memory Metrics
          memory: {
            total: Math.round(os.totalmem() / 1024 / 1024), // MB
            used: Math.round((os.totalmem() - os.freemem()) / 1024 / 1024),
            free: Math.round(os.freemem() / 1024 / 1024),
            percent: this.getMemoryUsagePercent(),
            swapTotal: this.getSwapInfo().totalMB,
            swapUsed: this.getSwapInfo().usedMB
          },
          
          // Disk Metrics
          disk: {
            rootTotal: this.getDiskUsage('/'),
            bootTotal: this.getDiskUsage('/boot')
          },
          
          // Network Metrics
          network: {
            interfaces: os.networkInterfaces(),
            totalBytesSent: this.getTotalBytesSent(),
            totalBytesReceived: this.getTotalBytesReceived()
          },
          
          // System Uptime
          uptime: Math.round(os.uptime()),
          
          // Load Average (Linux)
          loadavg: os.loadavg()
        };
        
        return this.data;
      } catch (e) {
        console.log('[!] Metrics collection error:', e.message);
        return null;
      }
    },
    
    getCPUUsage() {
      // Calculate CPU usage percentage. Node's cpu.times values are cumulative
      // milliseconds, so this is an accumulated average since boot (not an
      // instantaneous reading). 'active' already excludes idle time — do not
      // subtract idle from it again, which produced NaN.
      const cpus = require('os').cpus();
      let active = 0, idle = 0;

      cpus.forEach(cpu => {
        // Node exposes this field as `sys`, not `system`.
        active += cpu.times.user + cpu.times.sys +
                  cpu.times.nice + cpu.times.irq;
        idle += cpu.times.idle;
      });

      const overall = active + idle;
      if (!overall) return 0;
      const percent = (active / overall * 100).toFixed(1);
      return parseFloat(percent);
    },
    
    getMemoryUsagePercent() {
      const os = require('os');
      const total = os.totalmem();
      const used = total - os.freemem();
      return ((used / total) * 100).toFixed(1);
    },

    // Node's os module has no swap API. Read /proc/meminfo on Linux;
    // report zeros elsewhere rather than calling non-existent functions.
    getSwapInfo() {
      try {
        const fs = require('fs');
        if (!fs.existsSync('/proc/meminfo')) return { totalMB: 0, usedMB: 0 };
        const text = fs.readFileSync('/proc/meminfo', 'utf8');
        const totalMatch = text.match(/SwapTotal:\s+(\d+)\s+kB/);
        const freeMatch = text.match(/SwapFree:\s+(\d+)\s+kB/);
        if (!totalMatch) return { totalMB: 0, usedMB: 0 };
        const totalKB = parseInt(totalMatch[1], 10);
        const freeKB = freeMatch ? parseInt(freeMatch[1], 10) : totalKB;
        return {
          totalMB: Math.round(totalKB / 1024),
          usedMB: Math.round((totalKB - freeKB) / 1024)
        };
      } catch (e) {
        return { totalMB: 0, usedMB: 0 };
      }
    },
    
    getDiskUsage(mountPoint) {
      try {
        const stats = require('fs').statfsSync(mountPoint);
        // Node exposes `bsize`/`frsize`; `blksiz` is undefined and produced NaN.
        const blockSize = stats.bsize || stats.frsize || stats.blksiz || 4096;
        const total = stats.blocks * blockSize;
        const free = stats.bfree * blockSize;
        const available = stats.bavail * blockSize;
        const used = total - free;
        
        return {
          totalMB: Math.round(total / 1024 / 1024),
          usedMB: Math.round(used / 1024 / 1024),
          availableMB: Math.round(available / 1024 / 1024),
          percent: total ? ((used / total) * 100).toFixed(1) : '0.0'
        };
      } catch (e) {
        return null;
      }
    },
    
    getTotalBytesSent() {
      const netStats = require('os').networkInterfaces();
      let total = 0;
      
      for (const iface of Object.values(netStats)) {
        if (!iface) continue;
        for (const alias of iface) {
          if (alias.family === 'IPv4' && !alias.internal) {
            total += alias.bytesSent || 0;
          }
        }
      }
      
      return total;
    },
    
    getTotalBytesReceived() {
      const netStats = require('os').networkInterfaces();
      let total = 0;
      
      for (const iface of Object.values(netStats)) {
        if (!iface) continue;
        for (const alias of iface) {
          if (alias.family === 'IPv4' && !alias.internal) {
            total += alias.bytesRecv || 0;
          }
        }
      }
      
      return total;
    },
    
    formatBytes(bytes) {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
  };
  
  // Process Monitor
  const SYS_Processes = {
    list() {
      try {
        const cpus = require('os').cpus();
        
        return {
          count: process.pid,
          cpuUsage: cpus.reduce((acc, cpu) => acc + cpu.times.user, 0),
          memoryUsage: process.memoryUsage(),
          uptime: process.uptime()
        };
      } catch (e) {
        return null;
      }
    },
    
    getTopProcesses(limit = 10) {
      // Placeholder for actual process listing
      // In production, this would read /proc filesystem on Linux
      return [];
    },
    
    killProcess(pid, signal = 'SIGTERM') {
      try {
        process.kill(pid, signal);
        return { success: true, pid };
      } catch (e) {
        return { success: false, error: e.message };
      }
    }
  };
  
  // Security Metrics Monitor
  const SYS_Security = {
    audit: {
      filesScanned: 0,
      threatsDetected: 0,
      lastScan: null,
      
      runScan(paths) {
        const scanStart = Date.now();
        this.filesScanned = paths.length;
        this.threatsDetected = 0; // Placeholder for actual detection logic
        
        const duration = Date.now() - scanStart;
        this.lastScan = {
          timestamp: new Date().toISOString(),
          durationMs: duration,
          filesScanned: this.filesScanned,
          threatsDetected: this.threatsDetected
        };
        
        console.log('[*] Security scan completed in', duration + 'ms');
        return this.lastScan;
      }
    },
    
    checkPermissions(filePath) {
      try {
        const stats = require('fs').statSync(filePath);
        return {
          path: filePath,
          mode: parseInt(stats.mode.toString(8).slice(-3), 10),
          permissions: this.decodePermissions(stats.mode),
          ownerUid: stats.uid,
          groupGid: stats.gid
        };
      } catch (e) {
        return { error: e.message };
      }
    },
    
    decodePermissions(mode) {
      const perms = {
        read: (mode & 4) === 4,
        write: (mode & 2) === 2,
        execute: (mode & 1) === 1
      };
      
      return perms;
    },
    
    checkFileIntegrity(files) {
      const results = {};
      
      for (const filePath of files) {
        try {
          const stats = require('fs').statSync(filePath);
          const content = require('fs').readFileSync(filePath);
          const hash = crypto.createHash('sha256')
            .update(content).digest('hex');
          
          results[filePath] = {
            exists: true,
            hash: hash.substring(0, 16),
            size: stats.size,
            modified: stats.mtime.toISOString()
          };
        } catch (e) {
          results[filePath] = { exists: false, error: e.message };
        }
      }
      
      return results;
    }
  };
  
  // Performance Analytics
  const SYS_Analytics = {
    metrics: [],
    
    recordMetric(name, value, timestamp = Date.now()) {
      this.metrics.push({ name, value, timestamp });
      
      // Maintain history size limit
      if (this.metrics.length > MONITOR_CONFIG.historySize) {
        this.metrics.shift();
      }
    },
    
    getTrend(name, windowMs = 60000) {
      const now = Date.now();
      const windowStart = now - windowMs;
      
      const metrics = this.metrics
        .filter(m => m.name === name && m.timestamp >= windowStart);
      
      if (metrics.length < 2) return null;
      
      const startValue = metrics[0].value;
      const endValue = metrics[metrics.length - 1].value;
      
      return {
        start: startValue,
        end: endValue,
        change: endValue - startValue,
        percentChange: ((endValue - startValue) / startValue * 100).toFixed(2)
      };
    },
    
    generateReport() {
      const report = {
        generatedAt: new Date().toISOString(),
        metrics: {},
        summary: {}
      };
      
      // Calculate statistics for each metric type
      const uniqueMetrics = [...new Set(this.metrics.map(m => m.name))];
      
      uniqueMetrics.forEach(metricName => {
        const values = this.metrics
          .filter(m => m.name === metricName)
          .map(m => m.value);
        
        report.metrics[metricName] = {
          count: values.length,
          average: values.reduce((a, b) => a + b, 0) / values.length,
          min: Math.min(...values),
          max: Math.max(...values)
        };
      });
      
      return report;
    }
  };
  
  // Alert System
  const SYS_Alerts = {
    active: [],
    
    checkMetrics(metricsData) {
      if (!metricsData) return [];
      
      const alerts = [];
      const thresholds = MONITOR_CONFIG.alertThresholds;
      
      // CPU alert
      if (metricsData.cpu && metricsData.cpu.usage > thresholds.cpuCritical) {
        alerts.push({
          type: 'cpu',
          severity: 'critical',
          value: metricsData.cpu.usage,
          message: 'CPU usage critical: ' + metricsData.cpu.usage + '%'
        });
      } else if (metricsData.cpu && metricsData.cpu.usage > thresholds.cpuWarning) {
        alerts.push({
          type: 'cpu',
          severity: 'warning',
          value: metricsData.cpu.usage,
          message: 'CPU usage elevated: ' + metricsData.cpu.usage + '%'
        });
      }
      
      // Memory alert
      if (metricsData.memory && metricsData.memory.percent > thresholds.memoryCritical) {
        alerts.push({
          type: 'memory',
          severity: 'critical',
          value: metricsData.memory.percent,
          message: 'Memory usage critical: ' + metricsData.memory.percent + '%'
        });
      } else if (metricsData.memory && metricsData.memory.percent > thresholds.memoryWarning) {
        alerts.push({
          type: 'memory',
          severity: 'warning',
          value: metricsData.memory.percent,
          message: 'Memory usage elevated: ' + metricsData.memory.percent + '%'
        });
      }
      
      // Disk alert
      if (metricsData.disk && metricsData.disk.rootTotal) {
        const diskPercent = parseFloat(metricsData.disk.rootTotal.percent);
        
        if (diskPercent > thresholds.diskCritical) {
          alerts.push({
            type: 'disk',
            severity: 'critical',
            value: diskPercent,
            message: 'Disk usage critical: ' + diskPercent + '%'
          });
        } else if (diskPercent > thresholds.diskWarning) {
          alerts.push({
            type: 'disk',
            severity: 'warning',
            value: diskPercent,
            message: 'Disk usage elevated: ' + diskPercent + '%'
          });
        }
      }
      
      // Add to active alerts
      this.active = [...alerts];
      
      return alerts;
    },
    
    acknowledgeAlert(id) {
      this.active = this.active.filter(alert => alert.id !== id);
      return true;
    },
    
    getAllActive() {
      return this.active;
    }
  };
  
  // Continuous Monitoring Loop
  const SYS_Monitor = {
    interval: null,
    running: false,
    history: [],
    
    start() {
      if (this.running) {
        console.log('[!] Monitor already running');
        return;
      }
      
      this.running = true;
      console.log('[*] System monitor started');
      
      // Start collection loop
      this.interval = setInterval(() => {
        const metrics = SYS_Metrics.collect();
        
        if (metrics) {
          // Record analytics
          SYS_Analytics.recordMetric('cpu', parseFloat(metrics.cpu.usage));
          SYS_Analytics.recordMetric('memory', parseFloat(metrics.memory.percent));
          
          // Check alerts
          SYS_Alerts.checkMetrics(metrics);
          
          // Store history
          this.history.push(metrics);
          if (this.history.length > 60) { // 1 minute of data at 2s intervals
            this.history.shift();
          }
        }
      }, MONITOR_CONFIG.updateInterval);
    },
    
    stop() {
      if (this.interval) {
        clearInterval(this.interval);
        this.interval = null;
      }
      this.running = false;
      console.log('[*] System monitor stopped');
    },
    
    getStatus() {
      return {
        running: this.running,
        historyLength: this.history.length,
        activeAlerts: SYS_Alerts.active.length,
        lastMetrics: this.history[this.history.length - 1]
      };
    },
    
    getHistory(startIndex = -10) {
      const start = startIndex < 0 ? this.history.length + startIndex : startIndex;
      return this.history.slice(start);
    }
  };
  
  // Initialize monitoring on boot
  SYS_Monitor.start();
  
  // Command interface for NX system
  if (window.NX && window.NX.cmds) {
    NX.cmds.sys_monitor = {
      name: 'sys-monitor',
      desc: 'system monitoring and diagnostics',
      usage: 'monitor | status | metrics | alerts | security <path>',
      r: (io, args) => {
        if (!args[1]) {
          io.print('System Monitor v' + MONITOR_CONFIG.version);
          io.print('Commands: monitor | status | metrics | alerts | security');
          return;
        }
        
        switch (args[1]) {
          case 'monitor':
            SYS_Monitor.start();
            io.ok('Monitor started');
            break;
            
          case 'status':
            const status = SYS_Monitor.getStatus();
            io.print(JSON.stringify(status, null, 2));
            break;
            
          case 'metrics':
            const report = SYS_Analytics.generateReport();
            io.print(JSON.stringify(report, null, 2));
            break;
            
          case 'alerts':
            const alerts = SYS_Alerts.getAllActive();
            if (alerts.length === 0) {
              io.ok('No active alerts');
            } else {
              io.print('Active alerts:');
              alerts.forEach(a => {
                io[a.severity]('[' + a.severity.toUpperCase() + ']', a.message);
              });
            }
            break;
            
          case 'security':
            if (args[2]) {
              const integrity = SYS_Security.checkFileIntegrity([args[2]]);
              io.print(JSON.stringify(integrity, null, 2));
            } else {
              io.print('Usage: security <file-or-path>');
            }
            break;
        }
      }
    };
    
    NX.cmds.sys_processes = {
      name: 'sys-processes',
      desc: 'process management',
      usage: 'list | top <n> | kill <pid>',
      r: (io, args) => {
        const action = args[1];
        
        if (action === 'list') {
          const procs = SYS_Processes.list();
          io.print(JSON.stringify(procs, null, 2));
        } else if (action === 'top') {
          const n = parseInt(args[2]) || 10;
          const topProcs = SYS_Processes.getTopProcesses(n);
          io.print(topProcs.length + ' top processes:');
          topProcs.forEach(p => io.print('  PID:', p.pid, '- CPU:', p.cpu));
        } else if (action === 'kill' && args[2]) {
          const pid = parseInt(args[2]);
          const result = SYS_Processes.killProcess(pid);
          io.ok(JSON.stringify(result, null, 2));
        } else {
          io.print('Commands: list | top <n> | kill <pid>');
        }
      }
    };
  }
  
  console.log('[*] NexHigh System Monitor Initialized');
})();
