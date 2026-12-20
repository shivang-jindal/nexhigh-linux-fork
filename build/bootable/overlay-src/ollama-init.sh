#!/bin/sh
# /opt/nexhigh/scripts/ollama-init.sh - Ollama AI Integration Script
# Downloads, installs, and configures Ollama for local LLM inference

set -e

OLLAMA_DIR="/opt/ollama"
OLLAMA_PORT="${OLLAMA_PORT:-11434}"
OLLAMA_RAM="${OLLAMA_RAM:-2048}"  # Default RAM allocation in MB
OLLAMA_STORAGE="${OLLAMA_STORAGE:-/var/lib/ollama}"

# Create directories
mkdir -p "$OLLAMA_DIR" "$OLLAMA_STORAGE"

echo "[*] Initializing Ollama AI Framework..."
echo "[*] RAM Allocation: ${OLLAMA_RAM}MB"
echo "[*] Storage Location: ${OLLAMA_STORAGE}"

# Environment variables for Ollama server
export OLLAMA_HOST="0.0.0.0:$OLLAMA_PORT"
export OLLAMA_NUM_PARALLEL="${OLLAMA_NUM_PARALLEL:-4}"
export OLLAMA_MAX_LOADED_MODELS="${OLLAMA_MAX_LOADED_MODELS:-2}"
export OLLAMA_KEEP_ALIVE="${OLLAMA_KEEP_ALIVE:-5m}"

# Download Ollama if not present
if [ ! -f "$OLLAMA_DIR/ollama" ]; then
    echo "[*] Downloading Ollama..."
    curl -fsSL https://ollama.ai/download/ollama-linux-amd64.tgz \
        | tar -xzf - -C "$OLLAMA_DIR" --strip-components=1 2>/dev/null || true
    
    if [ ! -f "$OLLAMA_DIR/ollama" ]; then
        # Fallback: curl binary directly
        curl -L https://ollama.ai/download/ollama-linux-amd64.tgz \
            -o "/tmp/ollama.tgz" || {
            echo "[!] Ollama download failed";
            exit 1;
        }
        tar -xzf /tmp/ollama.tgz -C "$OLLAMA_DIR"
        rm -f /tmp/ollama.tgz
    fi
    
    chmod +x "$OLLAMA_DIR/ollama"
    echo "[+] Ollama binary installed"
fi

# Initialize Ollama server in background
if ! pgrep -f "ollama serve" > /dev/null; then
    echo "[*] Starting Ollama server on port $OLLAMA_PORT..."
    cd "$OLLAMA_DIR"
    OLLAMA_RAM="$OLLAMA_RAM" \
    OLLAMA_STORAGE="$OLLAMA_STORAGE" \
    ./ollama serve &
    
    # Wait for server to be ready
    for i in $(seq 1 30); do
        if curl -s "http://localhost:$OLLAMA_PORT/api/tags" > /dev/null 2>&1; then
            echo "[+] Ollama server ready on port $OLLAMA_PORT"
            break
        fi
        sleep 2
    done
    
    echo "[+] Ollama AI service initialized"
else
    echo "[*] Ollama already running"
fi

# Pre-load common models
echo "[*] Checking available models..."
curl -s "http://localhost:$OLLAMA_PORT/api/tags" | \
    jq -r '.models[] | .name' 2>/dev/null || echo "No models installed yet"

echo "[*] Ollama setup complete. Use 'ollama run <model>' to start."
echo "[+] AI Assistant: RAM=${OLLAMA_RAM}MB, Models=/var/lib/ollama/models"
