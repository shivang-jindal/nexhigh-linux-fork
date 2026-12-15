#!/bin/sh
# NexHigh Linux Fork 1.3.0 — Ollama AI service configuration
# Ollama's own HTTP API uses OLLAMA_API_PORT; NexHigh web services use OLLAMA_WEB_PORT.

export OLLAMA_RAM=3072              # RAM allocation for AI inference (MB) — sized for a 3B model
export OLLAMA_MODEL=qwen2.5:3b      # everyday 3B local assistant; falls back to pulled models
export OLLAMA_API_PORT=11434        # Ollama HTTP API (must not clash with web services)
export OLLAMA_WEB_PORT=11435        # NexHigh AI web interface (nx-ai-assistant.js)
export OLLAMA_CLI_WEB_PORT=11436    # Ollama CLI web interface (ollama-cli-web.js)
export OLLAMA_STORAGE=/var/lib/ollama-data
export OLLAMA_STORAGE_PATH=/var/lib/ollama-data
export OLLAMA_NUM_PARALLEL=4
export OLLAMA_MAX_LOADED_MODELS=2
export OLLAMA_KEEP_ALIVE=5m
export SYNC_ENABLED=true            # Persist conversations + auto-backup
export GOOGLE_ENTERPRISE=false      # Enable only with valid OAuth2 credentials
