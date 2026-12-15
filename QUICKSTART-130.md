# NexHigh Linux Fork 1.3.0 — Quick Start Guide

## 🚀 Getting Started

This guide covers all the new features in version 1.3.0 including Ollama AI, Digital Guardian safety tools, enhanced education modules, sandbox package manager, and Google Enterprise integration.

---

## 📦 Installation Options

### Option A: Browser (Immediate Testing)
```bash
# Navigate to project directory
cd E:\Downloads\NexHigh-Linux-Fork

# Serve with local server (requires Node.js)
npm install express nodemon
npx nodemon scripts/nx-ai-assistant.js
```

Access the OS at: `http://localhost:8088/app/index.html`

### Option B: Live Boot USB (Recommended for Full Features)
```bash
# Run the update script to prepare all configurations
chmod +x scripts/update-130.sh
./scripts/update-130.sh

# Build ISO (requires Docker)
docker run -v $(pwd):/workspace --rm alpine:latest sh -c "cd /workspace && apk add docker && ./scripts/build-iso.sh"

# Flash to USB with BalenaEtcher or similar tool
```

---

## 🔧 Configuration Files

All configuration files are located in `/build/configs/`:

### 1. Ollama AI (`ollama-env.sh`)
```bash
export OLLAMA_RAM=4096           # Increase RAM allocation if needed
export OLLAMA_WEB_PORT=11435     # Keep default unless port conflict
export SYNC_ENABLED=true         # Enable for data persistence
export GOOGLE_ENTERPRISE=false   # Set to true for institution use
```

### 2. Digital Guardian (`digital-guardian.conf`)
```ini
MODE=protection                  # Options: protection, monitoring, enforcement
ENCRYPTION_ENABLED=true
REALTIME_SCANNING=true
LOG_LEVEL=info
SCAN_PATHS=/home,/opt/nexhigh,/var/www
```

### 3. Education Tools (`education.conf`)
```ini
MODE=student                     # Options: student, teacher, exam
MONITORING_ENABLED=true
ENHANCED_TOOLS=true              # Enable advanced calculator & stats
ANALYTICS_ENABLED=true           # Track usage statistics
```

### 4. Package Manager (`package-manager.conf`)
```ini
SECURITY_LEVEL=strict            # Options: permissive, standard, strict
AUTO_UPDATE=true
GOOGLE_ENTERPRISE_SYNC=false     # Set to true for institution sync
```

### 5. Google Enterprise (`google-enterprise.conf`)
```ini
API_KEY=your-actual-api-key-here      # From Google Cloud Console
CLIENT_ID=your-client-id-here          # OAuth2 client ID
PROJECT_ID=nexhigh-enterprise
AUTO_SYNC_ENABLED=true
SYNC_INTERVAL=300000  # 5 minutes in milliseconds
```

---

## 🛠️ Using New Features

### Ollama AI Assistant

**1. Start the service:**
```bash
# Set environment variables
export OLLAMA_RAM=2048
export SYNC_ENABLED=true

# Launch AI service (runs on port 11435)
node scripts/nx-ai-assistant.js
```

**2. Access the web interface:**
- Open browser to: `http://127.0.0.1:11435`
- Use the chat interface for AI interactions
- Conversations are automatically saved with timestamps

**3. API usage:**
```javascript
// Send query via JavaScript
fetch('http://127.0.0.1:11435/api/ai/chat', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    model: 'llama3.2',
    prompt: 'Explain quantum computing in simple terms'
  })
})
.then(r => r.json())
.then(console.log);
```

**4. Check status:**
```bash
curl http://127.0.0.1:11435/api/health
# → {"status":"ok","ramAllocationMB":2048,"syncEnabled":true}
```

### Digital Guardian Safety Tools

**1. Enable protection mode:**
```bash
dg-status                      # Check current status
dg-monitor enable              # Start realtime scanning
```

**2. Scan system files:**
```bash
# Full filesystem scan
dg-scan /opt/nexhigh

# Specific file check
dg-access /etc/passwd read     # Check read permission
```

**3. Encrypt sensitive data:**
```bash
dg-encrypt /home/user/data.txt "MySecurePass123"
```

**4. Quarantine threats:**
```bash
# Automatic when in enforcement mode
dg-scan /suspicious/file       # If detected, auto-quarantined
```

### Advanced Education Tools

**1. Open the education dashboard:**
- Click "Academic Tools" button on desktop
- Or use command: `edu-dashboard`

**2. Use scientific calculator:**
```bash
# In the terminal or calculator panel:
calc "sin(30 * Math.PI / 180)"     # → 0.5
calc "sqrt(16) + log(100)"         # → 7
```

**3. Statistical analysis:**
```bash
stats '[1,2,3,4,5,6,7]'    # Mean, median, stdev, etc.
# Output:
# {
#   mean: 4,
#   median: 4,
#   stdev: 2,
#   min: 1, max: 7,
#   range: 6
# }
```

**4. Unit conversion:**
```bash
convert 100 cm m           # → 1 meter
convert 98.6 F C           # → 37 degrees Celsius
convert 2 lb kg            # → 0.907 kg
```

**5. Formula library:**
```bash
# Physics
NXAdvancedCalc.formulas.physics.kineticEnergy(mass=2, velocity=10)
# → 100 joules

# Chemistry
NXAdvancedCalc.formulas.chemistry.molarity(moles=0.5, volumeLiters=1)
# → 0.5 M
```

### Sandbox Package Manager

**1. Install a package:**
```bash
pkg-install firefox-browser --repo=nx-community
# Installs in isolated sandbox environment
```

**2. Run commands in sandbox:**
```bash
pkg-sandbox exec firefox-browser "about:config"
# Runs Firefox inside the sandbox
```

**3. Check installed packages:**
```bash
pkg-list
# Output:
# Installed packages:
#   firefox-browser v115.0
#   vscode-server v1.85
```

**4. Search available packages:**
```bash
pkg-search "python"
# → Found 3 matching packages
```

### System Monitor & Kernel Info

**1. Monitor system resources:**
```bash
sys-monitor monitor        # Start realtime monitoring
sys-monitor status         # Check current status
sys-monitor metrics        # View collected analytics
sys-monitor alerts         # Show active alerts
```

**2. Check kernel features:**
```bash
kernel-info info           # Basic kernel information
kernel-info features       # Detected capabilities
kernel-info hardware       # Driver support status
kernel-info boot           # Boot process details
```

**3. Process management:**
```bash
sys-processes list         # View all processes
sys-processes top 10       # Top 10 CPU-consuming processes
sys-processes kill <PID>   # Terminate process
```

### Google Enterprise Tools

**1. Authenticate first:**
```bash
google-drive auth          # Opens OAuth2 login flow
google-calendar auth       # Calendar API authorization
```

**2. File operations:**
```bash
# List files in Google Drive
google-drive ls

# Upload file
google-drive upload /home/user/document.pdf

# Download from Drive
google-drive download 1ABCxyz_file_id -o ./downloads/file.pdf
```

**3. Calendar integration:**
```bash
# Create event
google-calendar create "Staff Meeting" \
  "2026-12-15T14:00:00Z" \
  "2026-12-15T15:00:00Z"

# Schedule a Google Meet session
google-calendar meet "Class Review"
# → Returns: { meetingLink: "https://meet.google.com/abc-defg-hij", ... }
```

**4. Data synchronization:**
```bash
# Enable auto-sync (syncs every 5 minutes)
google-sync start

# Force manual sync
google-sync run

# Check status
google-sync status
```

---

## 🎨 Switching Between Modes

### Professional Mode (Default)
```javascript
// Set in settings or URL parameter
document.documentElement.dataset.mode = 'professional'
```

Features: Modern UI, blue/slate theme, elegant dashboards

### Hacker Mode
```javascript
// Enable cyber aesthetic
document.documentElement.dataset.mode = 'hacker'
```

Features: Dark terminal style, green/cyan accents, matrix effects

---

## 🔐 Security Best Practices

1. **Never commit credentials**: All API keys go in `/build/configs/` which is gitignored
2. **Use appropriate security levels**: Strict for production, permissive for development
3. **Monitor alerts**: Regularly check `sys-monitor alerts` output
4. **Audit quarantined files**: Weekly review of Digital Guardian quarantine log
5. **Backup data syncs**: Enable auto-backup for all critical conversation data

---

## 🐛 Troubleshooting

### Ollama AI not starting?
```bash
# Check if service is running
ps aux | grep ollama

# Verify port availability
netstat -tuln | grep 11435

# Check logs
tail -f /var/log/ollama-service.log
```

### Google Drive sync failing?
```bash
# Re-authenticate
google-drive auth

# Check API key validity
cat build/configs/google-enterprise.conf | grep API_KEY

# Verify OAuth2 credentials in Google Cloud Console
```

### Education tools not loading?
```bash
# Ensure education mode is enabled
echo "MODE=student" >> build/configs/education.conf

# Reload page with dev tools to check errors
Ctrl+Shift+J (or Cmd+Option+J on Mac)
```

### Sandbox package manager permissions?
```bash
# Check sandbox isolation
pkg-sandbox status <app-name>

# View security configuration
cat build/configs/package-manager.conf | grep SECURITY_LEVEL

# Adjust if needed, then rebuild ISO
```

---

## 📊 Quick Reference Card

| Feature | Port/Location | Command Example |
|---------|---------------|-----------------|
| AI Assistant | `:11435` | `node scripts/nx-ai-assistant.js` |
| System Monitor | Background process | `sys-monitor status` |
| Digital Guardian | `/var/lib/digital-guardian/` | `dg-status` |
| Education Tools | Desktop app | `edu-dashboard` |
| Sandbox PM | Isolated FS | `pkg-install <name>` |
| Google Drive | OAuth2 API | `google-drive ls` |

---

## 📚 Next Steps

1. **Read the full changelog**: `cat CHANGELOG-130.md`
2. **Explore kernel capabilities**: `kernel-info all`
3. **Review security documentation**: `cat docs/SECURITY-TOOLS.md`
4. **Test all features in education mode**: Set `MODE=student` and verify tools load

---

## 🆘 Getting Help

For issues or questions:
1. Check `docs/` directory for detailed guides
2. Review error messages in browser console (F12)
3. Examine system logs at `/var/log/nexhigh/`
4. Contact NexHigh development team via GitHub issues

---

**Version:** 1.3.0  
**Last Updated:** December 2026  
**Support:** nexhigh-dev@lists.example.com
