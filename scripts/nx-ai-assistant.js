#!/usr/bin/env node
/**
 * NexHigh AI Assistant - Ollama Integration Manager
 * Features: RAM allocation, data sync, storage management, Google Enterprise integration
 */

'use strict';
const express = require('express');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
app.use(express.json());

// Configuration with environment support
const CONFIG = {
  ramAllocation: parseInt(process.env.OLLAMA_RAM || '2048'),
  storagePath: process.env.OLLAMA_STORAGE_PATH || '/var/lib/ollama-data',
  webPort: parseInt(process.env.OLLAMA_WEB_PORT || '11435'),
  // Ollama's own HTTP API runs on a separate port. Calling webPort here would
  // make /api/ai/chat call this service itself (no /api/generate route -> 404).
  ollamaApiPort: parseInt(process.env.OLLAMA_API_PORT || '11434'),
  // Everyday 3B-class local model. A pulled model on the Ollama server takes
  // precedence; this is the preferred default for new installs.
  model: process.env.OLLAMA_MODEL || 'qwen2.5:3b',
  googleEnterprise: process.env.GOOGLE_ENTERPRISE === 'true',
  syncEnabled: process.env.SYNC_ENABLED !== 'false'
};

// Data Sync Module - Manages conversation storage and synchronization
const dataSyncModule = {
  conversationsFile: path.join(CONFIG.storagePath, 'data-sync', 'conversations.json'),
  
  initialize() {
    const dirs = ['data-sync', 'backups', 'models-cache'];
    dirs.forEach(dir => {
      const dirPath = path.join(CONFIG.storagePath, dir);
      if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
    });
  },
  
  saveConversation(model, prompt, response) {
    let conversations = [];
    try {
      if (fs.existsSync(this.conversationsFile)) {
        conversations = JSON.parse(fs.readFileSync(this.conversationsFile, 'utf8'));
      }
    } catch (e) {
      console.log('[!] Conversation file load error');
    }
    
    conversations.push({
      id: crypto.randomBytes(8).toString('hex'),
      timestamp: Date.now(),
      model,
      prompt,
      response,
      ramUsed: CONFIG.ramAllocation
    });
    
    fs.writeFileSync(this.conversationsFile, JSON.stringify(conversations, null, 2));
    
    // Auto-backup for safety
    if (CONFIG.syncEnabled) {
      const backupPath = path.join(CONFIG.storagePath, 'backups', 
        `conv-${Date.now()}.backup`);
      fs.copyFileSync(this.conversationsFile, backupPath);
    }
  },
  
  getConversations(limit = 10) {
    try {
      if (!fs.existsSync(this.conversationsFile)) return [];
      const conversations = JSON.parse(fs.readFileSync(this.conversationsFile, 'utf8'));
      return conversations.slice(-limit).reverse();
    } catch (e) {
      return [];
    }
  },
  
  syncToGoogleEnterprise(data) {
    if (!CONFIG.googleEnterprise || !CONFIG.syncEnabled) {
      return { error: 'Google Enterprise sync not configured' };
    }
    
    // Integration point for Google Drive/Enterprise Cloud Storage
    const syncPath = path.join(CONFIG.storagePath, 'data-sync', 'gcp-sync.json');
    fs.writeFileSync(syncPath, JSON.stringify({
      data,
      syncedAt: new Date().toISOString(),
      status: 'synced'
    }, null, 2));
    
    return { success: true, syncPath };
  }
};

// Storage Management Module - Handles disk usage and optimization
const storageManager = {
  getUsageStats() {
    try {
      const stats = fs.statSync(CONFIG.storagePath);
      const files = fs.readdirSync(CONFIG.storagePath);
      let totalSize = 0;
      
      files.forEach(file => {
        const filePath = path.join(CONFIG.storagePath, file);
        if (fs.statSync(filePath).isFile()) {
          totalSize += fs.statSync(filePath).size;
        }
      });
      
      return {
        totalUsedBytes: totalSize,
        totalUsedMB: Math.round(totalSize / 1024 / 1024 * 100) / 100,
        fileCount: files.length,
        storagePath: CONFIG.storagePath
      };
    } catch (e) {
      return { error: e.message };
    }
  },
  
  cleanupOldBackups(days = 30) {
    const backupDir = path.join(CONFIG.storagePath, 'backups');
    if (!fs.existsSync(backupDir)) return { skipped: true };
    
    const now = Date.now();
    const oneDayMs = 1000 * 60 * 60 * 24;
    let cleaned = 0;
    
    fs.readdirSync(backupDir).forEach(file => {
      const filePath = path.join(backupDir, file);
      const stat = fs.statSync(filePath);
      
      if (now - stat.mtimeMs > days * oneDayMs) {
        fs.unlinkSync(filePath);
        cleaned++;
      }
    });
    
    return { cleaned, kept: true };
  }
};

// Health and Status Endpoints
app.get('/api/health', (req, res) => {
  const memInfo = require('os');
  const totalMB = Math.round(memInfo.totalmem() / 1024 / 1024);
  
  res.json({
    status: 'ok',
    version: '1.3.0',
    ramAllocationMB: CONFIG.ramAllocation,
    webPort: CONFIG.webPort,
    ollamaApiPort: CONFIG.ollamaApiPort,
    preferredModel: CONFIG.model,
    googleEnterpriseEnabled: CONFIG.googleEnterprise,
    syncEnabled: CONFIG.syncEnabled,
    systemMemory: {
      totalMB,
      aiAllocatedMB: CONFIG.ramAllocation,
      availableMB: Math.round((memInfo.totalmem() - memInfo.freemem()) / 1024 / 1024),
      allocationPercent: ((CONFIG.ramAllocation / totalMB) * 100).toFixed(2) + '%'
    }
  });
});

// AI Chat Endpoint with RAM-aware model loading
app.post('/api/ai/chat', async (req, res) => {
  const { model = CONFIG.model, prompt, system } = req.body;
  
  try {
    // Call Ollama service first, then persist a single complete record.
    // Saving before and after processing created two entries per request
    // (one with response: null), which polluted conversation history.
    const response = await axios.post(
      `http://localhost:${CONFIG.ollamaApiPort}/api/generate`,
      { model, prompt, system, stream: false },
      { timeout: 120000 }
    );
    
    dataSyncModule.saveConversation(model, prompt, response.data.response);
    
    res.json(response.data);
  } catch (error) {
    res.status(500).json({
      error: 'AI service unavailable',
      ramAllocationMB: CONFIG.ramAllocation,
      message: error.message
    });
  }
});

// Google Enterprise Integration Endpoint
app.post('/api/sync/google-enterprise', async (req, res) => {
  const { data, dataType = 'conversations' } = req.body;
  
  try {
    const result = dataSyncModule.syncToGoogleEnterprise(data);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Storage Management Endpoints
app.get('/api/storage/stats', (req, res) => {
  const stats = storageManager.getUsageStats();
  res.json(stats);
});

app.post('/api/storage/cleanup', (req, res) => {
  const { days = 30 } = req.body;
  const result = storageManager.cleanupOldBackups(days);
  res.json(result);
});

// Initialize and start service
dataSyncModule.initialize();

app.listen(CONFIG.webPort, '127.0.0.1', () => {
  console.log('\n=== NEXHIGH AI ASSISTANT ===');
  console.log(`Web Interface: http://127.0.0.1:${CONFIG.webPort}`);
  console.log(`RAM Allocation: ${CONFIG.ramAllocation}MB`);
  console.log(`Storage Path: ${CONFIG.storagePath}`);
  console.log(`Google Enterprise: ${CONFIG.googleEnterprise ? 'ENABLED' : 'DISABLED'}`);
  console.log(`Data Sync: ${CONFIG.syncEnabled ? 'ENABLED' : 'DISABLED'}`);
});

module.exports = { app, CONFIG, dataSyncModule, storageManager };
