/* ============================================================
 * Digital Guardian Integration Module for NexHigh Linux Fork 1.3.0
 * Enterprise-grade data loss prevention and endpoint protection
 * Features: file monitoring, encryption, access control, threat detection
 * ============================================================ */

(function() {
  'use strict';

  // Server-side module: these APIs are unavailable in a browser. This file is
  // intentionally NOT loaded by app/index.html until it is refactored to
  // WebCrypto + NX.FS, or deployed as a Node service on the booted image.
  const fs = require('fs');
  const path = require('path');
  const crypto = require('crypto');

  // DG Core Configuration
  const DG_CONFIG = {
    version: '1.3.0',
    mode: 'protection', // 'protection' | 'monitoring' | 'enforcement'
    logLevel: 'info',
    encryptionEnabled: true,
    realtimeScanning: true,
    cloudSync: false,
    quarantinePath: '/var/lib/digital-guardian/quarantine',
    scanPaths: ['/home', '/opt/nexhigh', '/var/www']
  };
  
  // Initialize Digital Guardian components
  const DG_Core = {
    // Default baseline so scanPath() is safe even before init() runs.
    baseline: { files: [], checksums: {}, createdAt: Date.now() },

    init() {
      this.initializeDirectories();
      this.loadConfiguration();
      this.setupMonitoring();
      console.log('[*] Digital Guardian Protection System Initialized');
      console.log('[*] Mode:', DG_CONFIG.mode);
      console.log('[*] Encryption:', DG_CONFIG.encryptionEnabled ? 'ENABLED' : 'DISABLED');
    },
    
    initializeDirectories() {
      const dirs = ['quarantine', 'logs', 'reports', 'certificates'];
      dirs.forEach(dir => {
        try {
          const fullPath = path.join(DG_CONFIG.quarantine, '..', dir);
          if (!fs.existsSync(fullPath)) {
            fs.mkdirSync(fullPath, { recursive: true });
          }
        } catch (e) {
          console.log('[!] Directory setup:', e.message);
        }
      });
    },
    
    loadConfiguration() {
      try {
        const configPath = '/opt/nexhigh/config/digital-guardian.json';
        if (fs.existsSync(configPath)) {
          const customConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
          Object.assign(DG_CONFIG, customConfig);
        }
      } catch (e) {
        console.log('[!] Config load error:', e.message);
      }
    },
    
    setupMonitoring() {
      // File integrity monitoring baseline
      this.baseline = {
        files: [],
        checksums: {},
        createdAt: Date.now()
      };
      
      if (DG_CONFIG.realtimeScanning) {
        this.startRealtimeScanner();
      }
    },
    
    startRealtimeScanner() {
      setInterval(() => {
        const scanResults = this.scanPaths();
        if (scanResults.detected > 0) {
          this.handleThreats(scanResults.threats);
        }
      }, 60000); // Scan every minute
    },
    
    // File Monitoring & Analysis
    monitor: {
      scanPath(path) {
        if (!fs.existsSync(path)) return { files: [], errors: [path + ' not found'] };
        
        const results = { files: [], errors: [] };
        try {
          const entries = fs.readdirSync(path, { withFileTypes: true });
          
          entries.forEach(entry => {
            const fullPath = path + '/' + entry.name;
            if (entry.isDirectory()) {
              const subScan = this.scanPath(fullPath);
              results.files.push(...subScan.files);
              results.errors.push(...subScan.errors);
            } else if (entry.isFile()) {
              try {
                const stats = fs.statSync(fullPath);
                const hash = this.calculateHash(fullPath);
                
                results.files.push({
                  path: fullPath,
                  size: stats.size,
                  mode: stats.mode,
                  modified: stats.mtime,
                  hash: hash
                });
                
                // Track for integrity monitoring
                if (!DG_Core.baseline.checksums[fullPath]) {
                  DG_Core.baseline.checksums[fullPath] = hash;
                }
              } catch (e) {
                results.errors.push(fullPath + ': ' + e.message);
              }
            }
          });
        } catch (e) {
          results.errors.push(path + ': ' + e.message);
        }
        
        return results;
      },
      
      calculateHash(filePath) {
        try {
          const content = fs.readFileSync(filePath);
          return crypto.createHash('sha256').update(content).digest('hex').substring(0, 16);
        } catch (e) {
          return 'ERROR';
        }
      },
      
      // Data Loss Prevention checks
      detectDataLeak(data) {
        const sensitivePatterns = [
          /credit[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}/g,
          /\b\d{3}-\d{2}-\d{4}\b/g, // SSN pattern
          /password\s*[=:]\s*\S+/gi,
          /api[-_]?key\s*[=:]\s*['"]?\w+/gi,
          /private[_-]?key/i
        ];
        
        const dataString = typeof data === 'string' ? data : JSON.stringify(data);
        const matches = [];
        
        sensitivePatterns.forEach(pattern => {
          const match = dataString.match(pattern);
          if (match) matches.push(...match);
        });
        
        return {
          hasSensitiveData: matches.length > 0,
          detectedPatterns: matches,
          riskLevel: matches.length > 3 ? 'HIGH' : (matches.length > 1 ? 'MEDIUM' : 'LOW')
        };
      },
      
      encryptFile(filePath, passphrase) {
        try {
          const content = fs.readFileSync(filePath);
          const key = crypto.scryptSync(passphrase, 'salt', 32);
          const iv = crypto.randomBytes(16);
          
          const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
          let encrypted = cipher.update(content);
          encrypted = Buffer.concat([encrypted, cipher.final()]);
          
          return {
            success: true,
            data: iv.toString('hex') + ':' + encrypted.toString('hex'),
            algorithm: 'AES-256-CBC'
          };
        } catch (e) {
          return { success: false, error: e.message };
        }
      },
      
      decryptFile(encryptedData, passphrase) {
        try {
          const parts = encryptedData.split(':');
          const iv = Buffer.from(parts[0], 'hex');
          const content = Buffer.from(parts[1], 'hex');
          
          const key = crypto.scryptSync(passphrase, 'salt', 32);
          const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
          
          let decrypted = decipher.update(content);
          decrypted = Buffer.concat([decrypted, decipher.final()]);
          
          return { success: true, data: decrypted.toString('utf8') };
        } catch (e) {
          return { success: false, error: e.message };
        }
      }
    },
    
    // Threat Detection & Response
    threats: {
      detect(filePath, fileContent) {
        const signatures = [
          { pattern: /eval\(/g, name: 'Eval Execution', severity: 'HIGH' },
          { pattern: /document\.cookie/g, name: 'Cookie Access', severity: 'MEDIUM' },
          { pattern: /javascript:/g, name: 'JavaScript URI', severity: 'LOW' },
          { pattern: /<script>/gi, name: 'Script Injection', severity: 'HIGH' }
        ];
        
        const threats = [];
        signatures.forEach(sig => {
          if (sig.pattern.test(fileContent)) {
            threats.push({
              type: sig.name,
              severity: sig.severity,
              location: filePath
            });
          }
        });
        
        return threats;
      },
      
      quarantineFile(filePath, reason) {
        try {
          const timestamp = Date.now();
          const fileName = path.basename(filePath);
          const quarantinePath = path.join(DG_CONFIG.quarantine, timestamp + '-' + fileName);
          
          fs.renameSync(filePath, quarantinePath);
          
          // Log quarantine action
          this.logQuarantine(filePath, quarantinePath, reason);
          
          return { success: true, quarantinedPath: quarantinePath };
        } catch (e) {
          return { success: false, error: e.message };
        }
      },
      
      logQuarantine(originalPath, quarantinePath, reason) {
        const logEntry = {
          timestamp: Date.now(),
          originalPath,
          quarantinePath,
          reason,
          status: 'quarantined'
        };
        
        const logFile = path.join(DG_CONFIG.quarantine, '..', 'logs', 'quarantine-' + new Date().toISOString().slice(0, 10) + '.json');
        let logs = [];
        
        if (fs.existsSync(logFile)) {
          logs = JSON.parse(fs.readFileSync(logFile, 'utf8'));
        }
        
        logs.push(logEntry);
        fs.writeFileSync(logFile, JSON.stringify(logs, null, 2));
      },
      
      handleThreats(threats) {
        threats.forEach(threat => {
          console.log('[!] THREAT DETECTED:', threat.type, 'at', threat.location);
          
          if (threat.severity === 'HIGH' && DG_CONFIG.mode === 'enforcement') {
            this.quarantineFile(threat.location, threat.type);
          } else {
            // Log for monitoring mode
            this.logThreat(threat);
          }
        });
      },
      
      logThreat(threat) {
        const logEntry = {
          ...threat,
          detectedAt: Date.now()
        };
        
        const logFile = path.join(DG_CONFIG.quarantine, '..', 'logs', 'threats-' + new Date().toISOString().slice(0, 10) + '.json');
        let logs = [];
        
        if (fs.existsSync(logFile)) {
          logs = JSON.parse(fs.readFileSync(logFile, 'utf8'));
        }
        
        logs.push(logEntry);
        fs.writeFileSync(logFile, JSON.stringify(logs, null, 2));
      }
    },
    
    // Access Control & Permissions
    access: {
      checkPermission(filePath, requiredPermission) {
        try {
          const stats = fs.statSync(filePath);
          const mode = parseInt(stats.mode.toString(8).slice(-3), 10);
          
          const permissions = {
            read: (mode & 4) === 4,
            write: (mode & 2) === 2,
            execute: (mode & 1) === 1
          };
          
          return permissions[requiredPermission] || false;
        } catch (e) {
          return false;
        }
      },
      
      restrictAccess(filePath, restrictedGroups) {
        try {
          // Set restrictive permissions
          fs.chmodSync(filePath, 0o600);
          
          // Log restriction
          console.log('[*] Access restricted for:', filePath);
          
          return { success: true };
        } catch (e) {
          return { success: false, error: e.message };
        }
      },
      
      auditAccess(filePath) {
        try {
          const stats = fs.statSync(filePath);
          return {
            path: filePath,
            mode: stats.mode.toString(8),
            uid: stats.uid,
            gid: stats.gid,
            accessTime: stats.atime,
            modificationTime: stats.mtime,
            changeTime: stats.ctime
          };
        } catch (e) {
          return { error: e.message };
        }
      }
    },
    
    // Reporting & Analytics
    reports: {
      generateDailyReport() {
        const report = {
          generatedAt: new Date().toISOString(),
          periodStart: new Date(Date.now() - 86400000).toISOString(),
          summary: {},
          threatsDetected: [],
          filesQuarantined: [],
          accessViolations: []
        };
        
        // Aggregate data from log files
        const logsDir = path.join(DG_CONFIG.quarantine, '..', 'logs');
        if (fs.existsSync(logsDir)) {
          const logFiles = fs.readdirSync(logsDir);
          
          logFiles.forEach(file => {
            if (file.startsWith('threats-') || file.startsWith('quarantine-')) {
              try {
                const logs = JSON.parse(fs.readFileSync(path.join(logsDir, file), 'utf8'));
                report.threatsDetected.push(...logs.filter(l => l.detectedAt > report.periodStart));
              } catch (e) {}
            }
          });
        }
        
        report.summary = {
          totalFilesScanned: DG_Core.baseline.files.length,
          threatsDetected: report.threatsDetected.length,
          integrityChanges: Object.keys(DG_Core.baseline.checksums).length
        };
        
        return report;
      },
      
      exportReport(format = 'json') {
        const report = this.generateDailyReport();
        
        if (format === 'json') {
          return JSON.stringify(report, null, 2);
        } else if (format === 'text') {
          return this.formatAsText(report);
        }
      },
      
      formatAsText(report) {
        let text = 'DIGITAL GUARDIAN SECURITY REPORT\n';
        text += '================================\n';
        text += `Generated: ${report.generatedAt}\n\n`;
        text += `Total Files Scanned: ${report.summary.totalFilesScanned}\n`;
        text += `Threats Detected: ${report.summary.threatsDetected}\n`;
        text += `Integrity Changes: ${report.summary.integrityChanges}\n`;
        
        return text;
      }
    }
  };
  
  // DG Commands for NX command system
  DG_Core.cmds = {
    dg_status: {
      name: 'dg-status',
      desc: 'Digital Guardian protection status',
      usage: 'dg-status | report | audit <path>',
      r: (io, args) => {
        if (!args[0] || args[0] === 'status') {
          io.print('Digital Guardian Protection System v' + DG_CONFIG.version);
          io.print('Mode:', DG_CONFIG.mode.toUpperCase());
          io.print('Encryption:', DG_CONFIG.encryptionEnabled ? 'ENABLED' : 'DISABLED');
          io.print('Realtime Scanning:', DG_CONFIG.realtimeScanning ? 'ACTIVE' : 'INACTIVE');
          io.ok('Protection system operational');
        } else if (args[0] === 'report') {
          const report = DG_Core.reports.exportReport('json');
          io.ok(report);
        } else if (args[0] === 'audit' && args[1]) {
          const audit = DG_Core.access.auditAccess(args[1]);
          io.print(JSON.stringify(audit, null, 2));
        }
      }
    },
    
    dg_scan: {
      name: 'dg-scan',
      desc: 'manual file system scan',
      usage: 'dg-scan <path> | quick | full',
      r: (io, args) => {
        const target = args[1] || DG_CONFIG.scanPaths[0];
        
        io.print('Scanning:', target);
        const results = DG_Core.monitor.scanPath(target);
        
        io.ok('Files scanned:', results.files.length);
        if (results.errors.length > 0) {
          io.dim('Errors:', results.errors.join(', '));
        }
      }
    },
    
    dg_monitor: {
      name: 'dg-monitor',
      desc: 'file monitoring and integrity checks',
      usage: 'dg-monitor enable | disable | status | baseline',
      r: (io, args) => {
        const action = args[1];
        
        if (action === 'enable') {
          DG_CONFIG.realtimeScanning = true;
          io.ok('Realtime monitoring ENABLED');
        } else if (action === 'disable') {
          DG_CONFIG.realtimeScanning = false;
          io.warn('Realtime monitoring DISABLED');
        } else if (action === 'status') {
          io.print('Monitoring:', DG_CONFIG.realtimeScanning ? 'ACTIVE' : 'INACTIVE');
          io.print('Baseline files tracked:', Object.keys(DG_Core.baseline.checksums).length);
        } else if (action === 'baseline') {
          const newBaseline = DG_Core.monitor.scanPath(DG_CONFIG.scanPaths[0]);
          DG_Core.baseline.files = newBaseline.files;
          io.ok('New baseline created');
        }
      }
    },
    
    dg_encrypt: {
      name: 'dg-encrypt',
      desc: 'encrypt file with AES-256-CBC',
      usage: 'dg-encrypt <file> <passphrase>',
      r: (io, args) => {
        if (args.length < 2) {
          io.print('Usage: dg-encrypt <file> <passphrase>');
          return;
        }
        
        const result = DG_Core.monitor.encryptFile(args[0], args[1]);
        
        if (result.success) {
          io.ok('Encryption successful');
          io.dim('Algorithm:', result.algorithm);
        } else {
          io.error(result.error);
        }
      }
    },
    
    dg_access: {
      name: 'dg-access',
      desc: 'permission management',
      usage: 'dg-access <file> read|write|execute | restrict <file>',
      r: (io, args) => {
        if (!args[1]) {
          io.print('Permission commands: read, write, execute');
          io.print('Usage: dg-access <file> <permission>');
          return;
        }
        
        const permission = args[2];
        if (permission && DG_Core.access.checkPermission(args[1], permission)) {
          io.ok('Permission GRANTED:', permission);
        } else {
          io.warn('Permission DENIED:', permission);
        }
      }
    }
  };
  
  // Initialize on education mode activation
  if (window.NX && window.NX.edu) {
    NX.edu.addInitHook(() => DG_Core.init());
    
    // Register commands
    if (NX.cmds) {
      Object.assign(NX.cmds, DG_Core.cmds);
    }
  }
  
  // Auto-initialize if in education mode
  if (NX.edu && NX.edu.state().mode !== 'off') {
    DG_Core.init();
  }
})();
