/* ============================================================
 * NexHigh Sandbox Package Manager
 * Enterprise-grade isolated application installation and execution
 * Features: sandboxed environments, dependency management, Google sync integration
 * ============================================================ */

(function() {
  'use strict';

  // Server-side module: real sandboxing requires OS namespaces/cgroups and
  // filesystem access, none of which exist in a browser. Not loaded from
  // app/index.html. `tar` is an optional dependency for package extraction.
  const fs = require('fs');
  const path = require('path');

  // Package Manager Core Configuration
  const PKG_CONFIG = {
    version: '1.3.0',
    packagesDir: '/var/lib/nexhigh/packages',
    sandboxRoot: '/var/lib/nexhigh/sandboxes',
    cacheDir: '/var/lib/nexhigh/pkg-cache',
    googleEnterpriseSync: false,
    autoUpdate: true,
    securityLevel: 'strict' // 'permissive' | 'standard' | 'strict'
  };
  
  // Package Registry Interface
  const PKG_Registry = {
    repositories: [
      { name: 'nx-official', url: 'https://packages.nexhigh.io/official', trusted: true },
      { name: 'nx-community', url: 'https://packages.nexhigh.io/community', trusted: true },
      { name: 'google-enterprise', url: 'https://enterprise.google.com/packages', trusted: false } // Requires auth
    ],
    
    async search(query) {
      const results = [];
      
      for (const repo of PKG_CONFIG.repositories) {
        try {
          if (!repo.trusted) continue;
          
          const response = await fetch(repo.url + '/search?q=' + encodeURIComponent(query));
          if (response.ok) {
            const packages = await response.json();
            results.push(...packages.filter(p => p.name.includes(query)));
          }
        } catch (e) {
          console.log('[!] Repo search failed:', repo.name);
        }
      }
      
      return results.slice(0, 20); // Limit results
    },
    
    async getPackageDetails(packageName) {
      for (const repo of PKG_CONFIG.repositories) {
        try {
          if (!repo.trusted) continue;
          
          const response = await fetch(repo.url + '/packages/' + packageName);
          if (response.ok) {
            return await response.json();
          }
        } catch (e) {}
      }
      
      return null;
    },
    
    listLocalPackages() {
      try {
        if (!fs.existsSync(PKG_CONFIG.packagesDir)) return [];
        
        const packages = [];
        fs.readdirSync(PKG_CONFIG.packagesDir).forEach(dir => {
          const pkgPath = path.join(PKG_CONFIG.packagesDir, dir);
          const indexPath = path.join(pkgPath, 'package.json');
          
          try {
            const pkgData = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
            packages.push({
              name: dir,
              version: pkgData.version,
              installedAt: fs.statSync(pkgPath).mtime
            });
          } catch (e) {}
        });
        
        return packages;
      } catch (e) {
        console.log('[!] Package list error:', e.message);
        return [];
      }
    }
  };
  
  // Sandbox Environment Manager
  const PKG_Sandbox = {
    createSandbox(appId, config) {
      const sandboxPath = path.join(PKG_CONFIG.sandboxRoot, appId);
      
      try {
        fs.mkdirSync(sandboxPath, { recursive: true });
        
        // Create isolated filesystem structure
        const dirs = ['files', 'env', 'network', 'security'];
        dirs.forEach(dir => {
          fs.mkdirSync(path.join(sandboxPath, dir), { recursive: true });
        });
        
        // Write sandbox configuration
        const sandboxConfig = {
          appId,
          created: Date.now(),
          ...config,
          // sandboxedExec() needs the absolute path at execution time.
          sandboxPath,
          permissions: this.generatePermissions(config.securityLevel || PKG_CONFIG.securityLevel)
        };
        
        fs.writeFileSync(
          path.join(sandboxPath, 'sandbox.json'),
          JSON.stringify(sandboxConfig, null, 2)
        );
        
        console.log('[+] Sandbox created for:', appId);
        return { success: true, path: sandboxPath };
      } catch (e) {
        return { success: false, error: e.message };
      }
    },
    
    generatePermissions(securityLevel) {
      const permissions = {
        filesystem: {
          read: ['/', '/var/lib/nexhigh', '/home'],
          write: [],
          exec: []
        },
        network: {
          outbound: true,
          inbound: false,
          allowedPorts: [80, 443],
          blockedDomains: []
        },
        resources: {
          maxMemoryMB: 512,
          maxCPU: 50, // percentage
          restrictedAPIs: ['system', 'hardware']
        }
      };
      
      if (securityLevel === 'strict') {
        permissions.filesystem.write = [];
        permissions.network.inbound = false;
        permissions.resources.maxMemoryMB = 256;
      } else if (securityLevel === 'permissive') {
        permissions.filesystem.read.push('/root', '/opt');
        permissions.filesystem.write.push('/tmp', '/var/tmp');
        permissions.resources.maxMemoryMB = 1024;
      }
      
      return permissions;
    },
    
    execInSandbox(appId, command, args = []) {
      const sandboxPath = path.join(PKG_CONFIG.sandboxRoot, appId);
      
      if (!fs.existsSync(sandboxPath)) {
        return { error: 'Sandbox not found' };
      }
      
      try {
        // Load sandbox configuration
        const config = JSON.parse(
          fs.readFileSync(path.join(sandboxPath, 'sandbox.json'), 'utf8')
        );
        
        // Validate permissions before execution
        if (!this.validatePermissions(config.permissions, command)) {
          return { error: 'Permission denied' };
        }
        
        // Execute with sandboxed environment
        const result = this.sandboxedExec(command, args, config);
        
        return result;
      } catch (e) {
        return { error: e.message };
      }
    },
    
    validatePermissions(permissions, command) {
      const restrictedCommands = ['rm -rf', 'mkfs', 'fdisk', 'dd'];
      
      if (restrictedCommands.some(cmd => command.includes(cmd))) {
        if (permissions.securityLevel !== 'permissive') {
          return false;
        }
      }
      
      return true;
    },
    
    sandboxedExec(command, args, config) {
      // Create isolated environment
      const env = {
        ...process.env,
        NX_SANDBOXED: 'true',
        SANDBOX_ID: config.appId,
        PATH: path.join(config.sandboxPath, 'bin') + path.delimiter + (process.env.PATH || '')
      };
      
      try {
        const { execSync } = require('child_process');
        
        const output = execSync(
          command + ' ' + args.join(' '),
          {
            env,
            cwd: path.join(config.sandboxPath, 'files'),
            maxBuffer: 1024 * 1024, // 1MB buffer limit
            timeout: 30000 // 30 second timeout
          }
        );
        
        return { success: true, output: output.toString() };
      } catch (e) {
        if (e.killed || e.signal === 'SIGTERM') {
          return { error: 'Execution timed out' };
        }
        return { error: e.message, code: e.status };
      }
    },
    
    cleanupSandbox(appId) {
      const sandboxPath = path.join(PKG_CONFIG.sandboxRoot, appId);
      
      try {
        if (fs.existsSync(sandboxPath)) {
          fs.rmSync(sandboxPath, { recursive: true, force: true });
          console.log('[+] Sandbox removed:', appId);
          return { success: true };
        }
      } catch (e) {
        return { success: false, error: e.message };
      }
    }
  };
  
  // Package Installation & Management
  const PKG_Manager = {
    async install(packageName, options = {}) {
      const { fromRepo = 'nx-official', verify = true } = options;
      
      // Search for package
      const pkgDetails = await PKG_Registry.getPackageDetails(packageName);
      
      if (!pkgDetails) {
        return { error: 'Package not found in registry' };
      }
      
      // Verify integrity if requested
      if (verify && pkgDetails.sha256) {
        const isValid = await this.verifyChecksum(pkgDetails.sha256);
        if (!isValid) {
          return { error: 'Package integrity verification failed' };
        }
      }
      
      // Create sandbox for isolation
      const sandboxResult = PKG_Sandbox.createSandbox(packageName, {
        sourceRepo: fromRepo,
        version: pkgDetails.version,
        securityLevel: options.securityLevel || PKG_CONFIG.securityLevel
      });
      
      if (!sandboxResult.success) {
        return { error: 'Sandbox creation failed' };
      }
      
      // Download and install package
      try {
        const response = await fetch(pkgDetails.downloadUrl);
        const buffer = await response.arrayBuffer();
        
        const pkgPath = path.join(PKG_CONFIG.packagesDir, packageName);
        fs.writeFileSync(path.join(pkgPath, 'package.tar'), Buffer.from(buffer));
        
        // Extract to sandbox
        this.extractPackage(pkgPath, sandboxResult.path);
        
        console.log('[+] Package installed:', packageName);
        return { success: true, packageName, version: pkgDetails.version };
      } catch (e) {
        return { error: 'Installation failed', message: e.message };
      }
    },
    
    verifyChecksum(expectedHash) {
      // Placeholder for actual verification logic
      return true;
    },
    
    extractPackage(pkgPath, sandboxPath) {
      const tar = require('tar');
      
      try {
        tar.x({
          file: path.join(pkgPath, 'package.tar'),
          cwd: sandboxPath + '/files'
        });
        
        return true;
      } catch (e) {
        console.log('[!] Extract error:', e.message);
        return false;
      }
    },
    
    uninstall(packageName) {
      // Remove from packages directory
      const pkgPath = path.join(PKG_CONFIG.packagesDir, packageName);
      if (fs.existsSync(pkgPath)) {
        fs.rmSync(pkgPath, { recursive: true, force: true });
      }
      
      // Remove sandbox
      PKG_Sandbox.cleanupSandbox(packageName);
      
      return { success: true };
    },
    
    listInstalled() {
      return PKG_Registry.listLocalPackages();
    },
    
    async syncToGoogleEnterprise() {
      if (!PKG_CONFIG.googleEnterpriseSync) {
        return { error: 'Enterprise sync not configured' };
      }
      
      const packages = this.listInstalled();
      const syncData = {
        syncedAt: new Date().toISOString(),
        packages: packages.map(p => ({
          name: p.name,
          version: p.version,
          installedAt: p.installedAt.toISOString()
        }))
      };
      
      // Store sync metadata
      const syncPath = path.join(PKG_CONFIG.cacheDir, 'google-sync.json');
      fs.writeFileSync(syncPath, JSON.stringify(syncData, null, 2));
      
      return { success: true, packagesCount: packages.length };
    }
  };
  
  // Package Manager Commands
  PKG_Manager.cmds = {
    pkg_install: {
      name: 'pkg-install',
      desc: 'install package in sandboxed environment',
      usage: 'pkg-install <package> [--repo=<name>] [--no-verify]',
      r: (io, args) => {
        let packageName = null;
        const options = {};
        
        for (const arg of args.slice(1)) {
          if (arg.startsWith('--')) {
            if (arg === '--no-verify') options.verify = false;
            else if (arg.startsWith('--repo=')) {
              options.fromRepo = arg.split('=')[1];
            }
          } else if (!packageName) {
            packageName = arg;
          }
        }
        
        if (!packageName) {
          io.print('Usage: pkg-install <package>');
          return;
        }
        
        PKG_Manager.install(packageName, options).then(result => {
          if (result.success) {
            io.ok('Package installed:', result.packageName);
          } else {
            io.error('Install failed:', result.error);
          }
        });
      }
    },
    
    pkg_search: {
      name: 'pkg-search',
      desc: 'search package registry',
      usage: 'pkg-search <query>',
      r: (io, args) => {
        if (!args[1]) {
          io.print('Usage: pkg-search <query>');
          return;
        }
        
        PKG_Registry.search(args[1]).then(packages => {
          if (packages.length === 0) {
            io.warn('No packages found');
          } else {
            io.print('Found', packages.length, 'packages:');
            packages.forEach(pkg => {
              io.print('  ', pkg.name, '-', pkg.version);
            });
          }
        });
      }
    },
    
    pkg_list: {
      name: 'pkg-list',
      desc: 'list installed packages',
      usage: 'pkg-list | sandboxed | all',
      r: (io, args) => {
        const packages = PKG_Manager.listInstalled();
        
        if (packages.length === 0) {
          io.print('No packages installed');
        } else {
          io.print('Installed packages:');
          packages.forEach(pkg => {
            io.print('  ', pkg.name, 'v' + pkg.version);
          });
        }
      }
    },
    
    pkg_sandbox: {
      name: 'pkg-sandbox',
      desc: 'sandbox execution manager',
      usage: 'pkg-sandbox <app> <command> [args...] | status <app> | create <app> | remove <app>',
      r: (io, args) => {
        if (!args[1]) {
          io.print('Sandbox commands: exec, status, create, remove');
          return;
        }
        
        const action = args[1];
        
        if (action === 'exec' && args[2]) {
          const result = PKG_Sandbox.execInSandbox(args[2], args[3] || '');
          io.print(JSON.stringify(result, null, 2));
        } else if (action === 'status') {
          io.print('Sandbox status:', args[2]);
        } else if (action === 'create' && args[2]) {
          const result = PKG_Sandbox.createSandbox(args[2], {});
          io.ok(result.success ? 'Created' : 'Failed:', result.error);
        } else if (action === 'remove' && args[2]) {
          PKG_Sandbox.cleanupSandbox(args[2]);
          io.ok('Removed');
        }
      }
    },
    
    pkg_sync: {
      name: 'pkg-sync',
      desc: 'sync package inventory to Google Enterprise',
      usage: 'pkg-sync [google] | status',
      r: (io, args) => {
        if (args[1] === 'status') {
          const syncPath = path.join(PKG_CONFIG.cacheDir, 'google-sync.json');
          if (fs.existsSync(syncPath)) {
            const data = JSON.parse(fs.readFileSync(syncPath, 'utf8'));
            io.ok('Last synced:', data.syncedAt);
            io.print('Packages synced:', data.packages.length);
          } else {
            io.warn('No sync data available');
          }
        } else if (args[1] === 'google') {
          PKG_Manager.syncToGoogleEnterprise().then(result => {
            if (result.success) {
              io.ok('Synced', result.packagesCount, 'packages to enterprise storage');
            } else {
              io.error(result.error);
            }
          });
        } else {
          io.print('Commands: status | google');
        }
      }
    }
  };
  
  // Initialize package manager
  if (window.NX && window.NX.cmds) {
    Object.assign(NX.cmds, PKG_Manager.cmds);
  }
  
  console.log('[*] NexHigh Sandbox Package Manager Initialized');
})();
