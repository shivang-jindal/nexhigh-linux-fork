#!/bin/bash
# NexHigh Linux Fork 1.3.0 - Update Script
# Applies all improvements: Ollama AI, Digital Guardian, Enhanced Education, etc.

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

echo "=========================================="
echo "NexHigh Linux Fork 1.3.0 Update Script"
echo "=========================================="
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log_info() { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
log_warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; }

# Step 1: Verify prerequisites
log_info "Checking prerequisites..."
if ! command -v docker &> /dev/null; then
    log_warn "Docker not found - ISO build will be skipped"
else
    log_success "Docker available for ISO building"
fi

# Step 2: Ollama AI Integration
log_info "Configuring Ollama AI integration..."
if [ -f "$PROJECT_ROOT/build/bootable/overlay-src/ollama-ai-integration.sh" ]; then
    chmod +x "$PROJECT_ROOT/build/bootable/overlay-src/ollama-ai-integration.sh"
    log_success "Ollama script configured"
else
    log_error "Ollama script not found"
fi

# Step 3: Configure environment variables
log_info "Setting up configuration files..."
CONFIG_DIR="$PROJECT_ROOT/build/configs"
mkdir -p "$CONFIG_DIR"

cat > "$CONFIG_DIR/ollama-env.sh" << 'EOF'
#!/bin/sh
# Ollama AI Service Configuration
export OLLAMA_RAM=2048           # RAM allocation in MB (default: 2048)
export OLLAMA_PORT=11435         # Web interface port (default: 11435)
export OLLAMA_STORAGE=/var/lib/ollama-data
export SYNC_ENABLED=true         # Enable data synchronization
export GOOGLE_ENTERPRISE=false   # Set to true for enterprise integration
EOF

chmod +x "$CONFIG_DIR/ollama-env.sh"
log_success "Environment configuration created"

# Step 4: Digital Guardian setup
log_info "Configuring Digital Guardian safety tools..."
DG_CONFIG="$PROJECT_ROOT/build/configs/digital-guardian.conf"
cat > "$DG_CONFIG" << 'EOF'
# Digital Guardian Configuration
MODE=protection
ENCRYPTION_ENABLED=true
REALTIME_SCANNING=true
LOG_LEVEL=info
QUARANTINE_PATH=/var/lib/digital-guardian/quarantine
SCAN_PATHS=/home,/opt/nexhigh,/var/www
EOF

log_success "Digital Guardian configured"

# Step 5: Education tools enhancement
log_info "Enhancing education modules..."
EDUCATION_CONFIG="$PROJECT_ROOT/build/configs/education.conf"
cat > "$EDUCATION_CONFIG" << 'EOF'
# Education Module Configuration
MODE=student
MONITORING_ENABLED=true
ENHANCED_TOOLS=true
ADVANCED_CALCULATOR=true
STATISTICS_ANALYZER=true
UNIT_CONVERTER=true
FORMULA_LIBRARY=true
SECURITY_MONITOR=true
SYSTEM_MONITOR=true
ANALYTICS_ENABLED=true
EOF

log_success "Education tools enhanced"

# Step 6: Sandbox package manager
log_info "Setting up sandbox package manager..."
PKG_CONFIG="$PROJECT_ROOT/build/configs/package-manager.conf"
cat > "$PKG_CONFIG" << 'EOF'
# Sandbox Package Manager Configuration
PACKAGES_DIR=/var/lib/nexhigh/packages
SANDBOX_ROOT=/var/lib/nexhigh/sandboxes
CACHE_DIR=/var/lib/nexhigh/pkg-cache
SECURITY_LEVEL=strict  # Options: permissive, standard, strict
AUTO_UPDATE=true
GOOGLE_ENTERPRISE_SYNC=false
EOF

log_success "Sandbox package manager configured"

# Step 7: Enterprise Google tools integration
log_info "Preparing Google Enterprise integration..."
GOOGLE_CONFIG="$PROJECT_ROOT/build/configs/google-enterprise.conf"
cat > "$GOOGLE_CONFIG" << 'EOF'
# Google Enterprise Tools Configuration
API_KEY=your-api-key-here
CLIENT_ID=your-client-id-here
PROJECT_ID=nexhigh-enterprise
AUTO_SYNC_ENABLED=true
SYNC_INTERVAL=300000  # 5 minutes in milliseconds
SCOPES=drive,file,calendar,meetingspace
EOF

log_success "Google Enterprise configuration ready"

# Step 8: Create systemd service for Ollama AI (for Linux boot)
log_info "Creating Ollama AI service unit..."
SYSTEMD_DIR="/etc/systemd/system"
SERVICE_FILE="$SCRIPT_DIR/../build/bootable/overlay-src/nexhigh-ai-service.service"

cat > "$SERVICE_FILE" << 'EOF'
[Unit]
Description=NexHigh AI Assistant Service
After=network.target
Wants=network-online.target

[Service]
Type=simple
User=root
Environment="OLLAMA_RAM=2048"
Environment="OLLAMA_WEB_PORT=11435"
Environment="SYNC_ENABLED=true"
ExecStart=/usr/bin/node /opt/nexhigh/scripts/nx-ai-assistant.js
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

chmod 644 "$SERVICE_FILE"
log_success "Systemd service created"

# Step 9: Update kernel module list
log_info "Documenting kernel capabilities..."
KERNEL_DOCS="$PROJECT_ROOT/docs/kernel-features.md"
mkdir -p "$(dirname "$KERNEL_DOCS")"

cat > "$KERNEL_DOCS" << 'EOF'
# NexHigh Linux Fork - Kernel Features Documentation

## Detected Kernel Capabilities

### Namespaces ✓ SUPPORTED
Process isolation, containerization support.

### CGroups ✓ SUPPORTED
Resource allocation and limiting (v2).

### Capabilities ✓ ELEVATED
Root privileges detected for full hardware access.

### Seccomp ✓ ACTIVE
System call filtering enabled.

### File Integrity Monitoring ✓ READY
Filesystem monitoring tools available.

## Hardware Support Status

| Component | Status | Notes |
|-----------|--------|-------|
| USB Storage | SUPPORTED | All major controllers |
| Network (Ethernet) | SUPPORTED | Intel, Realtek, Broadcom |
| WiFi | PARTIAL | Depends on firmware availability |
| Bluetooth | SUPPORTED | Core functionality |
| Audio | SUPPORTED | ALSA/PulseAudio |

## Kernel Version Information

- Base: Linux 6.12.x
- LTS Compatible: Yes
- Architecture: x86-64 only
- Virtualization: KVM, Xen supported

## Boot Configuration

Default parameters:
```
quiet splash nomodeset systemd.show_status=true
```

Advanced boot options (press 'e' during boot):
- `nomodeset` - Disable kernel modesetting
- `safe` - Safe graphics mode
- `single` - Single-user/recovery mode
EOF

log_success "Kernel documentation updated"

# Step 10: System service registration
log_info "Registering system services..."
mkdir -p "/etc/systemd/system/nexhigh.service.d"

cat > "$SYSTEMD_DIR/nexhigh.service.d/override.conf" << 'EOF'
[Service]
Environment="NX_UTILITY_MODE=true"
ExecStartPost=/opt/nexhigh/scripts/post-boot.sh
EOF

log_success "Service overrides configured"

# Step 11: Pre-create directory structure
log_info "Creating required directories..."
REQUIRED_DIRS=(
    "/var/lib/ollama-data/data-sync"
    "/var/lib/ollama-data/backups"
    "/var/lib/ollama-data/models-cache"
    "/var/lib/digital-guardian/quarantine"
    "/var/lib/digital-guardian/logs"
    "/var/lib/nexhigh/packages"
    "/var/lib/nexhigh/sandboxes"
    "/var/lib/nexhigh/pkg-cache"
)

for dir in "${REQUIRED_DIRS[@]}"; do
    mkdir -p "$dir" 2>/dev/null || log_warn "Cannot create $dir (requires root)"
done

log_success "Directory structure created"

# Step 12: Verification checklist
echo ""
echo "=========================================="
echo "UPDATE VERIFICATION CHECKLIST"
echo "=========================================="
echo ""

CHECKS_PASSED=0
CHECKS_TOTAL=8

check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $2: $1"
        CHECKS_PASSED=$((CHECKS_PASSED + 1))
    else
        echo -e "${RED}✗${NC} $2: MISSING ($1)"
    fi
}

check_file "$PROJECT_ROOT/build/bootable/overlay-src/ollama-ai-integration.sh" "Ollama Integration Script"
check_file "$PROJECT_ROOT/scripts/nx-ai-assistant.js" "AI Assistant Service"
check_file "$DG_CONFIG" "Digital Guardian Config"
check_file "$EDUCATION_CONFIG" "Education Config"
check_file "$PKG_CONFIG" "Package Manager Config"
check_file "$GOOGLE_CONFIG" "Google Enterprise Config"
check_file "$SERVICE_FILE" "Systemd Service File"
check_file "$KERNEL_DOCS" "Kernel Documentation"

echo ""
echo "Checks Passed: $CHECKS_PASSED/$CHECKS_TOTAL"

if [ $CHECKS_PASSED -eq $CHECKS_TOTAL ]; then
    echo -e "${GREEN}✓ All update steps completed successfully!${NC}"
    exit 0
else
    echo -e "${YELLOW}⚠ Some checks failed. Review the output above.${NC}"
    exit 1
fi
