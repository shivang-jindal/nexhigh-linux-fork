/* ============================================================
 * NexHigh Linux Fork 1.3.0 — Core Module Initialization System
 * Loads and registers all core, education, security, and enterprise modules
 * Version: 1.3.0 | Date: Dec 2026
 * ============================================================ */

(function() {
  'use strict';
  
  // Module registry
  const MODULE_REGISTRY = {
    core: [
      'common', 'apps', 'cmds', 'kaliTools', 'users', 'bridge', 'priv'
    ],
    education: [
      'education', 'education-advanced-tools', 'education-enhanced'
    ],
    security: [
      'digital-guardian-integration', 'security', 'fim', 'memoryguard', 'filevault'
    ],
    enterprise: [
      'enterprise-google-tools', 'drive-sync', 'protopack', 'authgate', 'cloudauth'
    ],
    advanced: [
      'system-monitor', 'kernel-features', 'sandbox-pkg-manager', 'nx-ai-assistant'
    ]
  };
  
  // Initialization hooks for modules that need to register themselves
  const INIT_HOOKS = [];
  
  // Register initialization hook
  function addInitHook(fn) {
    if (typeof fn === 'function') {
      INIT_HOOKS.push(fn);
    }
  }
  
  // Auto-register NX components after module load
  window.NX = window.NX || {};
  window.NX.addInitHook = addInitHook;
  window.NX.initHooks = INIT_HOOKS;
  
  // Module loader with dependency tracking
  const ModuleLoader = {
    loaded: {},
    dependencies: {
      'education-advanced-tools': ['education'],
      'system-monitor': [],
      'kernel-features': [],
      'sandbox-pkg-manager': [],
      'digital-guardian-integration': [],
      'enterprise-google-tools': [],
      'nx-ai-assistant': []
    },
    
    async loadModule(moduleName) {
      if (this.loaded[moduleName]) {
        console.log('[*] Module already loaded:', moduleName);
        return true;
      }
      
      // Check dependencies first
      const deps = this.dependencies[moduleName] || [];
      for (const dep of deps) {
        if (!await this.loadModule(dep)) {
          console.log('[!] Dependency failed:', dep);
          return false;
        }
      }
      
      try {
        // Attempt to load module in NX namespace
        const globalName = moduleName.split('-').map(part => 
          part.charAt(0).toUpperCase() + part.slice(1)
        ).join('') + 'Module';
        
        if (typeof window[moduleName] !== 'undefined' || 
            typeof globalThis[moduleName] !== 'undefined') {
          this.loaded[moduleName] = true;
          console.log('[+] Module loaded:', moduleName);
          return true;
        }
      } catch (e) {
        console.log('[!] Module load error:', moduleName, e.message);
        return false;
      }
    },
    
    async loadAll() {
      const allModules = [
        ...MODULE_REGISTRY.core,
        ...MODULE_REGISTRY.education,
        ...MODULE_REGISTRY.security,
        ...MODULE_REGISTRY.enterprise,
        ...MODULE_REGISTRY.advanced
      ];
      
      console.log('[*] Loading', allModules.length, 'core modules...');
      
      for (const module of allModules) {
        await this.loadModule(module);
      }
      
      // Execute initialization hooks
      for (const hook of INIT_HOOKS) {
        try {
          hook();
        } catch (e) {
          console.log('[!] Init hook error:', e.message);
        }
      }
      
      console.log('[+] All modules initialized');
    }
  };
  
  // Command registration helper
  function registerCommands(commandsObj, namespace = '') {
    if (!window.NX || !window.NX.cmds) {
      window.NX.cmds = {};
    }
    
    for (const [cmdName, cmdData] of Object.entries(commandsObj)) {
      const fullName = namespace ? namespace + '-' + cmdName : cmdName;
      
      // Add command to NX registry
      window.NX.cmds[fullName] = {
        ...cmdData,
        name: fullName,
        _internalName: cmdName
      };
      
      console.log('[+] Registered command:', fullName);
    }
  }
  
  // Application state management
  const AppState = {
    currentModule: null,
    loadedModules: new Set(),
    
    registerLoaded(moduleName) {
      this.loadedModules.add(moduleName);
    },
    
    isModuleLoaded(moduleName) {
      return this.loadedModules.has(moduleName);
    },
    
    getModuleStatus() {
      const status = {};
      
      for (const [category, modules] of Object.entries(MODULE_REGISTRY)) {
        status[category] = {
          total: modules.length,
          loaded: modules.filter(m => this.loadedModules.has(m)).length,
          missing: modules.filter(m => !this.loadedModules.has(m))
        };
      }
      
      return status;
    },
    
    getOverallStatus() {
      const total = Object.values(MODULE_REGISTRY).reduce((sum, arr) => sum + arr.length, 0);
      const loaded = this.loadedModules.size;
      
      return {
        total,
        loaded,
        percentage: ((loaded / total) * 100).toFixed(1),
        healthy: loaded === total
      };
    }
  };
  
  // System capability detector
  const CapabilityDetector = {
    detect() {
      return {
        webCrypto: this.hasWebCrypto(),
        localStorage: this.hasLocalStorage(),
        fetchAPI: this.hasFetchAPI(),
        es6Support: this.hasES6Support(),
        moduleSystem: this.getModuleSystem(),
        platform: process.platform || 'browser'
      };
    },
    
    hasWebCrypto() {
      return !!(window.crypto && window.crypto.subtle && window.crypto.getRandomValues);
    },
    
    hasLocalStorage() {
      try {
        const test = '__nx_test__';
        localStorage.setItem(test, '1');
        localStorage.removeItem(test);
        return true;
      } catch (e) {
        return false;
      }
    },
    
    hasFetchAPI() {
      return typeof window !== 'undefined' && typeof window.fetch !== 'undefined';
    },
    
    hasES6Support() {
      try {
        new Function('const x = 1;');
        return true;
      } catch (e) {
        return false;
      }
    },
    
    getModuleSystem() {
      if (typeof require === 'function') return 'CommonJS';
      if (typeof define === 'function' && define.amd) return 'AMD';
      return 'ES Modules';
    }
  };
  
  // Integration point for new features
  window.NX_Integration = {
    ModuleLoader,
    AppState,
    CapabilityDetector,
    registerCommands,
    
    init() {
      console.log('=== NEXHIGH LINUX FORK 1.3.0 INITIALIZATION ===');
      console.log('Platform:', process.platform || 'browser');
      console.log('Capabilities:', JSON.stringify(CapabilityDetector.detect(), null, 2));
      
      // Start loading all modules
      ModuleLoader.loadAll().then(() => {
        console.log('=== INITIALIZATION COMPLETE ===');
        
        // Trigger any post-init callbacks
        if (typeof NX.initComplete === 'function') {
          NX.initComplete();
        }
      });
    },
    
    // Health check endpoint
    getStatus() {
      return {
        modules: AppState.getModuleStatus(),
        overall: AppState.getOverallStatus(),
        capabilities: CapabilityDetector.detect()
      };
    }
  };
  
  // Initialize on DOM ready or immediately if already loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.NX_Integration.init());
  } else {
    window.NX_Integration.init();
  }
  
  // Expose for debugging
  if (typeof window !== 'undefined') {
    window.NXH = window.NX_Integration;
  }
})();
