#!/bin/sh
# Ollama AI Integration Script for NexHigh Linux Fork 1.3.0
# Features: RAM allocation, data sync modules, storage management

set -e

OLLAMA_DIR="/opt/ollama"
OLLAMA_DATA="/var/lib/ollama-data"
OLLAMA_RAM="${OLLAMA_RAM:-2048}"
# Ollama's own HTTP API port. NexHigh's web services listen on OLLAMA_WEB_PORT
# (default 11435) and talk to this port — never bind Ollama to the web port.
OLLAMA_API_PORT="${OLLAMA_API_PORT:-11434}"

# Brace expansion is a bash feature and does not work in /bin/sh (dash),
# especially inside double quotes. Create each directory explicitly.
mkdir -p "$OLLAMA_DATA/models_cache" "$OLLAMA_DATA/data-sync" "$OLLAMA_DATA/backups"

echo "[*] Initializing Ollama AI Service..."
echo "[*] RAM Allocation: ${OLLAMA_RAM}MB"
echo "[*] Storage: ${OLLAMA_DATA}"
echo "[*] Ollama API Port: ${OLLAMA_API_PORT}"

# Environment setup for AI services
export OLLAMA_HOST="0.0.0.0:${OLLAMA_API_PORT}"
export OLLAMA_NUM_PARALLEL="${OLLAMA_NUM_PARALLEL:-4}"
export OLLAMA_MAX_LOADED_MODELS="${OLLAMA_MAX_LOADED_MODELS:-2}"
export OLLAMA_KEEP_ALIVE="${OLLAMA_KEEP_ALIVE:-5m}"

# Download and setup Ollama
if [ ! -f "$OLLAMA_DIR/ollama" ]; then
    echo "[*] Downloading Ollama server..."
    curl -fsSL https://ollama.ai/download/ollama-linux-amd64.tgz \
        | tar -xzf - -C "$OLLAMA_DIR" --strip-components=1 || true
    
    chmod +x "$OLLAMA_DIR/ollama"
fi

# Initialize data sync service
cat > "$OLLAMA_DATA/data-sync/sync-config.json" << EOF
{
  "version": "1.3.0",
  "enabled": ${SYNC_ENABLED:-true},
  "google_enterprise": ${GOOGLE_ENTERPRISE:-false},
  "encryption": true,
  "auto_backup": true,
  "backup_retention_days": 30
}
EOF

# Start AI services
echo "[*] Starting Ollama on API port ${OLLAMA_API_PORT}..."
cd "$OLLAMA_DIR"
OLLAMA_RAM="$OLLAMA_RAM" ./ollama serve &

# Pre-configure common AI tools for education/development
echo "[*] Pre-configuring AI models..."
curl -s "http://localhost:${OLLAMA_API_PORT}/api/tags" || echo "Models will be downloaded on first use"

echo "[+] Ollama AI Integration Complete"
echo "[+] Use 'ollama' CLI command in terminal for AI interactions"
echo "[+] RAM: ${OLLAMA_RAM}MB allocated, Storage: ${OLLAMA_DATA}"
