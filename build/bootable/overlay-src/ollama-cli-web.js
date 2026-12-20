#!/usr/bin/env node
/**
 * Ollama Web CLI Interface
 * Provides interactive command-line style interface for AI assistant
 * Runs via live bridge CGI on http://127.0.0.1:8088/ollama-cli.html
 */

'use strict';

const express = require('express');
const app = express();
// This web UI must NOT listen on Ollama's own API port (11434) — doing so
// would conflict with the Ollama server. Use a dedicated port instead.
const PORT = parseInt(process.env.OLLAMA_CLI_WEB_PORT || '11436');

app.use(express.static('/opt/nexhigh/static'));
app.use(express.json());

// Ollama server configuration
let ollamaServer = null;
const CONFIG = {
  ramAllocation: parseInt(process.env.OLLAMA_RAM) || 2048,
  storagePath: process.env.OLLAMA_STORAGE || '/var/lib/ollama',
  port: parseInt(process.env.OLLAMA_API_PORT || process.env.OLLAMA_PORT) || 11434
};

// Ollama CLI interface endpoint
app.get('/ollama-cli.html', (req, res) => {
  res.sendFile('/opt/nexhigh/static/ollama-cli.html');
});

// API endpoints for AI operations
app.get('/api/ollama/tags', async (req, res) => {
  try {
    const response = await fetch(`http://localhost:${CONFIG.port}/api/tags`);
    const data = await response.json();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: 'Ollama not available', ramAllocation: CONFIG.ramAllocation });
  }
});

app.post('/api/ollama/run', async (req, res) => {
  const { model, prompt, system } = req.body;
  try {
    const response = await fetch(`http://localhost:${CONFIG.port}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt, system, stream: false })
    });
    const data = await response.json();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/ollama/chat', async (req, res) => {
  const { model, messages } = req.body;
  try {
    const response = await fetch(`http://localhost:${CONFIG.port}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages, stream: false })
    });
    const data = await response.json();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Start server
app.listen(PORT, '127.0.0.1', () => {
  console.log(`Ollama Web CLI available at http://127.0.0.1:${PORT}/ollama-cli.html`);
  console.log(`Backend Ollama API: http://127.0.0.1:${CONFIG.port}`);
  console.log(`RAM Allocation: ${CONFIG.ramAllocation}MB`);
});

module.exports = { app, CONFIG };
