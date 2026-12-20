#!/usr/bin/env node
/*
 * bootable/build-overlay.js — packs overlay-src + the full NexHigh web arsenal
 * into nexhigh.apkovl.tar.gz using a hand-rolled POSIX ustar writer + zlib,
 * so the tool-chain stays dependency-free (works from a plain double-click run).
 *
 *   node build-overlay.js
 *
 * Alpine applies *.apkovl.tar.gz found at the boot media root automatically
 * before OpenRC runs, merging it into / — including symlinks.
 */

const fs   = require("fs");
const path = require("path");
const zlib = require("zlib");

const SRC   = path.join(__dirname, "overlay-src");
const ASSET = path.join(__dirname, "..", "..", "app");            // web app root
const OUT   = path.join(__dirname, "nexhigh.apkovl.tar.gz");

/* ---------------------------------------------------------------- tar writer */
function tarHeader(entry) {
  const h = Buffer.alloc(512, 0);
  const put = (str, off, len) => {
    const b = Buffer.from(str, "utf8");
    b.copy(h, off, 0, Math.min(len, b.length));
  };
  const octal = (num, len) => num.toString(8).padStart(len - 1, "0") + "\0";

  put(entry.name, 0, 100);
  put(octal(entry.mode, 8), 100, 8);
  put(octal(0, 8), 108, 8);               // uid
  put(octal(0, 8), 116, 8);               // gid
  put(octal(entry.size, 12), 124, 12);
  put(octal(0, 12), 136, 12);             // mtime
  put("        ", 148, 8);                // chksum blank while computing
  h[156] = entry.type;                    // 0x30 file, 0x35 dir, 0x32 symlink
  if (entry.link) put(entry.link, 157, 100);
  put("ustar\0", 257, 6);
  put("00", 263, 2);

  let sum = 0;
  for (const b of h) sum += b;
  put(sum.toString(8).padStart(6, "0") + "\0 ", 148, 8);
  return h;
}

function packEntries(entries) {
  const blocks = [];
  for (const e of entries) {
    blocks.push(tarHeader(e));
    if (e.type === 0x30 && e.data && e.data.length) {
      blocks.push(e.data);
      const pad = (512 - (e.data.length % 512)) % 512;
      if (pad) blocks.push(Buffer.alloc(pad, 0));
    }
  }
  blocks.push(Buffer.alloc(1024, 0));     // end-of-archive
  return Buffer.concat(blocks);
}

/* ---------------------------------------------------------------- inventory */
const neededDirs = new Set();
function needDirs(file) {
  const parts = file.split("/").filter(Boolean);
  parts.pop();
  let cur = "";
  for (const seg of parts) { cur += (cur ? "/" : "") + seg; neededDirs.add(cur); }
}

const entries = [];

/* ------------------------------------------------------------------ sources */
const fileMap = [
  ["etc/inittab",             0o644, "inittab"],
  ["etc/init.d/nexhigh",      0o755, "init.d-nexhigh"],
  ["etc/nexhigh/nexenv",      0o644, "nexenv"],
  ["etc/nexhigh/xsession",    0o755, "xsession"],
  ["etc/apk/repositories",    0o644, "repositories"],
  ["root/.profile",           0o644, "profile"],
  ["sbin/nexhigh-text",       0o755, "nexhigh-text"],
  ["opt/nexhigh/cgi-bin/bridge.cgi", 0o755, "bridge.cgi"],
  ["opt/nexhigh/scripts/debian-compat.sh", 0o755, "debian-compat.sh"],
  ["opt/nexhigh/scripts/kernel-helper.sh", 0o755, "kernel-helper.sh"],
  ["opt/nexhigh/scripts/vpn-helper.sh", 0o755, "vpn-helper.sh"],
  ["opt/nexhigh/scripts/proton-helper.sh", 0o755, "proton-helper.sh"],
  ["sbin/nexhigh-hwreport",  0o755, "hwreport"],
  ["sbin/nexhigh-recovery",  0o755, "recovery"],
  ["sbin/nexhigh-persist",   0o755, "persist"],
  ["sbin/nexhigh-serial",    0o755, "serial-console"],
  ["etc/nexhigh/first-run",  0o644, "first-run"],
  ["etc/.default_boot_services", 0o644, "default-boot-services"],
];

fs.writeFileSync(path.join(SRC, "repositories"),
  "https://dl-cdn.alpinelinux.org/alpine/v3.22/main\n" +
  "https://dl-cdn.alpinelinux.org/alpine/v3.22/community\n");

for (const [tarPath, mode, srcName] of fileMap) {
  const data = fs.readFileSync(path.join(SRC, srcName));
  needDirs(tarPath);
  entries.push({ name: tarPath, mode, type: 0x30, size: data.length, data });
}

/* --------------------------------------------------- the web arsenal -> /opt */
function addFile(absFrom, tarPath) {
  const data = fs.readFileSync(absFrom);
  needDirs(tarPath);
  entries.push({ name: tarPath, mode: 0o644, type: 0x30, size: data.length, data });
}

addFile(path.join(__dirname,"..","..","app","assistant.html"), "opt/nexhigh/assistant.html");
addFile(path.join(ASSET, "index.html"),              "opt/nexhigh/index.html");
addFile(path.join(__dirname, "..", "..", "app", "assets", "wallpaper.svg"), "opt/nexhigh/assets/wallpaper.svg");
for (const pv of fs.readdirSync(path.join(__dirname,"..","..","app","assets","previews")).filter(f=>f.endsWith(".svg")))
  addFile(path.join(__dirname,"..","..","app","assets","previews",pv), "opt/nexhigh/assets/previews/"+pv);

addFile(path.join(__dirname, "..", "..", "app", "assets", "nexhigh-brand.svg"), "opt/nexhigh/assets/nexhigh-brand.svg");
for (const w of fs.readdirSync(path.join(__dirname,"..","..","app","assets","wallpapers")).filter(f=>f.endsWith(".svg")))
  addFile(path.join(__dirname,"..","..","app","assets","wallpapers",w), "opt/nexhigh/assets/wallpapers/"+w);


for (const c of ["base.css", "desktop.css", "apps.css","icons.css","rect.css","wallpaper.css","tray.css","shellx.css","education.css","code-editor.css","apps-black.css","assistant.css","layout.css","explorer.css","osapps.css","winutils.css"])
  addFile(path.join(ASSET, "css", c),                "opt/nexhigh/css/" + c);
for (const j of ["boot.js","common.js","icons.js","wallpapers.js","quicksettings.js","mascot.js","syspanel.js","devstudio.js","consent.js","subtools.js","desktop.js","fs.js","edition-configs.js","init.js","terminal.js","wm.js","cmds.js","privilege.js","hostbridge.js","kali-pack.js","pwlists.js","crackpack.js","copilot.js","protopack.js","new-tools.js","users.js","security.js","investigation.js","threatdefense.js","filevault.js","archives.js","packetforge.js","fim.js","analyst.js","analyst2.js","tools3.js","tools4.js","tools5.js","distro.js","antibot.js","blocksi.js","visualwall.js","assistant.js","heavydl.js","modes.js","sessionrestore.js","libretools.js","cloudauth.js","education2.js","education.js","installer.js","devplatform.js","tools12.js","tools11.js","tools10.js","productivity.js","tools9.js","shellx.js","edition.js","edition-policy.js","desks.js","nexus-embed.js","vpnkit.js","osmissing.js","winutils.js","kernel.js","osapps.js","coreutils.js","authgate.js","antibot-hooks.js","memoryguard.js","games.js","tools8.js","hubs.js","tools6.js","tools7.js","local-ai-core.js","drive-sync.js"])
  addFile(path.join(ASSET, "js", j),                 "opt/nexhigh/js/" + j);
for (const a of ["crypto.js","forensics.js","disklab.js","osint.js","recon.js","system.js","bootlab.js","simlab.js","hostbridge.js","cidr.js","regexlab.js","ciphernotes.js","csprng.js","encoding.js","keyforge.js","passaudit.js","diffstudio.js","cronlab.js","urlstudio.js","jwtstudio.js","kalicat.js","snoop.js","nexuslauncher.js","embeddedbrowser.js","usermgr.js","protonvpn.js","investigation.js","newtools2.js","analystapps.js","analystapps.js","analyst2apps.js","tools3apps.js","tools4apps.js","tools5apps.js","tools6apps.js","tools7apps.js","subtoolapps.js","tools8apps.js","tools9apps.js","productivityapps.js","tools10apps.js","tools11apps.js","tools12apps.js","devplatformapps.js","installerapps.js","educationapps.js","education2apps.js","classroom-app.js","cloudapps.js","libreapps.js","codeeditor.js","heavyapps.js","liveassistant.js","filterapps.js","botshield.js","distroapps.js","hostapps.js","kernelapps.js","winutilsapps.js","osmissingapps.js","vpnapps.js","learninglab.js","threatdefense.js","filevault.js","manual.js","localaiapps.js","localworkspaceapps.js","localconnectapps.js","driveapps.js","mediahubapps.js","nexusconsole.js"])
  addFile(path.join(ASSET, "js", "apps", a),         "opt/nexhigh/js/apps/" + a);
for (const ic of fs.readdirSync(path.join(__dirname,"..","..","app","icons")).filter(f=>f.endsWith(".svg")))
  addFile(path.join(__dirname,"..","..","app","icons",ic), "opt/nexhigh/icons/"+ic);
addFile(path.join(__dirname, "..", "..", "docs", "README.md"), "opt/nexhigh/README.md");
addFile(path.join(__dirname, "..", "..", "docs", "REQUIREMENTS.md"), "opt/nexhigh/REQUIREMENTS.md");
addFile(path.join(__dirname, "..", "..", "docs", "NEXUS-BROWSER.md"), "opt/nexhigh/NEXUS-BROWSER.md");
addFile(path.join(__dirname, "..", "..", "docs", "LIMITATIONS-REPORT.md"), "opt/nexhigh/LIMITATIONS-REPORT.md");
addFile(path.join(__dirname, "..", "..", "docs", "NEXUS-PATCH-PROMPT.md"), "opt/nexhigh/NEXUS-PATCH-PROMPT.md");
addFile(path.join(__dirname, "..", "..", "docs", "LIVE-BOOT-BRIDGE.md"), "opt/nexhigh/LIVE-BOOT-BRIDGE.md");
addFile(path.join(__dirname, "..", "..", "docs", "INVESTIGATION-SUITE.md"), "opt/nexhigh/INVESTIGATION-SUITE.md");
addFile(path.join(__dirname, "..", "..", "docs", "THREAT-DEFENSE.md"), "opt/nexhigh/THREAT-DEFENSE.md");
addFile(path.join(__dirname, "..", "..", "docs", "DECLINED-CAPABILITIES-EXPLANATION.md"), "opt/nexhigh/DECLINED-CAPABILITIES-EXPLANATION.md");
addFile(path.join(__dirname, "..", "..", "docs", "FILEVAULT.md"), "opt/nexhigh/FILEVAULT.md");
addFile(path.join(__dirname, "..", "..", "docs", "NEW-REAL-TOOLS.md"), "opt/nexhigh/NEW-REAL-TOOLS.md");
addFile(path.join(__dirname, "..", "..", "docs", "ANALYST-TOOLS.md"), "opt/nexhigh/ANALYST-TOOLS.md");
addFile(path.join(__dirname, "..", "..", "docs", "ANALYST-TOOLS-2.md"), "opt/nexhigh/ANALYST-TOOLS-2.md");
addFile(path.join(__dirname, "..", "..", "docs", "TOOLS-3.md"), "opt/nexhigh/TOOLS-3.md");
addFile(path.join(__dirname, "..", "..", "docs", "TOOLS-4.md"), "opt/nexhigh/TOOLS-4.md");
addFile(path.join(__dirname, "..", "..", "docs", "TOOLS-5.md"), "opt/nexhigh/TOOLS-5.md");
addFile(path.join(__dirname, "..", "..", "docs", "NAVIGATION.md"), "opt/nexhigh/NAVIGATION.md");
addFile(path.join(__dirname, "..", "..", "docs", "TOOLS-6.md"), "opt/nexhigh/TOOLS-6.md");
addFile(path.join(__dirname, "..", "..", "docs", "TOOLS-7.md"), "opt/nexhigh/TOOLS-7.md");
addFile(path.join(__dirname, "..", "..", "docs", "DESIGN-SYSTEM.md"), "opt/nexhigh/DESIGN-SYSTEM.md");
addFile(path.join(__dirname, "..", "..", "docs", "GAMES.md"), "opt/nexhigh/GAMES.md");
addFile(path.join(__dirname, "..", "..", "docs", "TOOLS-9.md"), "opt/nexhigh/TOOLS-9.md");
addFile(path.join(__dirname, "..", "..", "docs", "WORKSPACE.md"), "opt/nexhigh/WORKSPACE.md");
addFile(path.join(__dirname, "..", "..", "docs", "PRODUCTIVITY.md"), "opt/nexhigh/PRODUCTIVITY.md");
addFile(path.join(__dirname, "..", "..", "docs", "MEMORY-GUARD.md"), "opt/nexhigh/MEMORY-GUARD.md");
addFile(path.join(__dirname, "..", "..", "docs", "TOOLS-10.md"), "opt/nexhigh/TOOLS-10.md");
addFile(path.join(__dirname, "..", "..", "docs", "TOOLS-11.md"), "opt/nexhigh/TOOLS-11.md");
addFile(path.join(__dirname, "..", "..", "docs", "TOOLS-12.md"), "opt/nexhigh/TOOLS-12.md");
addFile(path.join(__dirname, "..", "..", "docs", "DEVELOPER-PLATFORM.md"), "opt/nexhigh/DEVELOPER-PLATFORM.md");
addFile(path.join(__dirname, "..", "..", "docs", "APP-INSTALLER.md"), "opt/nexhigh/APP-INSTALLER.md");
addFile(path.join(__dirname, "..", "..", "docs", "BRIDGE-VERIFICATION.md"), "opt/nexhigh/BRIDGE-VERIFICATION.md");
addFile(path.join(__dirname, "..", "..", "docs", "EDUCATION.md"), "opt/nexhigh/EDUCATION.md");
addFile(path.join(__dirname, "..", "..", "docs", "EDUCATION-TOOLS-2.md"), "opt/nexhigh/EDUCATION-TOOLS-2.md");
addFile(path.join(__dirname, "..", "..", "docs", "CLOUD-IDENTITY.md"), "opt/nexhigh/CLOUD-IDENTITY.md");
addFile(path.join(__dirname, "..", "..", "docs", "INSTALLED-APPS.md"), "opt/nexhigh/INSTALLED-APPS.md");
addFile(path.join(__dirname, "..", "..", "docs", "LIBRE-TOOLS.md"), "opt/nexhigh/LIBRE-TOOLS.md");
addFile(path.join(__dirname, "..", "..", "docs", "MODES.md"), "opt/nexhigh/MODES.md");
addFile(path.join(__dirname, "..", "..", "docs", "HEAVY-DOWNLOADS.md"), "opt/nexhigh/HEAVY-DOWNLOADS.md");
addFile(path.join(__dirname, "..", "..", "docs", "LIVE-ASSISTANT.md"), "opt/nexhigh/LIVE-ASSISTANT.md");
addFile(path.join(__dirname, "..", "..", "docs", "ACCESS-CONTROL.md"), "opt/nexhigh/ACCESS-CONTROL.md");
addFile(path.join(__dirname, "..", "..", "docs", "DISTRO-DOWNLOADS.md"), "opt/nexhigh/DISTRO-DOWNLOADS.md");
addFile(path.join(__dirname, "..", "..", "docs", "DESKS.md"), "opt/nexhigh/DESKS.md");
addFile(path.join(__dirname, "..", "..", "docs", "CORE-UTILITIES.md"), "opt/nexhigh/CORE-UTILITIES.md");
addFile(path.join(__dirname, "..", "..", "docs", "OS-BASICS.md"), "opt/nexhigh/OS-BASICS.md");
addFile(path.join(__dirname, "..", "..", "docs", "KERNEL-LAB.md"), "opt/nexhigh/KERNEL-LAB.md");
addFile(path.join(__dirname, "..", "..", "docs", "WIN-UTILITIES.md"), "opt/nexhigh/WIN-UTILITIES.md");
addFile(path.join(__dirname, "..", "..", "docs", "MISSING-OS.md"), "opt/nexhigh/MISSING-OS.md");
addFile(path.join(__dirname,"..","..","docs","FIREBASE-LIVE-BOOT.md"),"opt/nexhigh/FIREBASE-LIVE-BOOT.md");
addFile(path.join(__dirname,"..","..","docs","DEBIAN.md"),"opt/nexhigh/DEBIAN.md");
addFile(path.join(__dirname,"..","..","docs","UBUNTU.md"),"opt/nexhigh/UBUNTU.md");
addFile(path.join(__dirname,"..","..","docs","LINUX-PACKAGES.md"),"opt/nexhigh/LINUX-PACKAGES.md");
addFile(path.join(__dirname,"..","..","docs","WINDOWS-PACKAGES.md"),"opt/nexhigh/WINDOWS-PACKAGES.md");
addFile(path.join(__dirname,"..","..","docs","CROSS-PLATFORM.md"),"opt/nexhigh/CROSS-PLATFORM.md");
addFile(path.join(__dirname,"..","..","docs","APP-DOWNLOADS.md"),"opt/nexhigh/APP-DOWNLOADS.md");
addFile(path.join(__dirname,"..","..","docs","NEXUS-INTEGRATION.md"),"opt/nexhigh/NEXUS-INTEGRATION.md");
addFile(path.join(__dirname,"..","..","docs","PROTON-VPN-REAL.md"),"opt/nexhigh/PROTON-VPN-REAL.md");
addFile(path.join(__dirname,"..","..","docs","MEDIA-CENTER.md"),"opt/nexhigh/MEDIA-CENTER.md");
addFile(path.join(__dirname,"..","..","docs","DRIVE-SYNC-SHUTDOWN.md"),"opt/nexhigh/DRIVE-SYNC-SHUTDOWN.md");
addFile(path.join(__dirname,"..","..","docs","OLLAMA-SETUP.md"),"opt/nexhigh/OLLAMA-SETUP.md");
addFile(path.join(__dirname,"..","..","docs","LIVE-PREVIEW-FUNCTIONALITY.md"),"opt/nexhigh/LIVE-PREVIEW-FUNCTIONALITY.md");
addFile(path.join(__dirname,"..","..","docs","LOCAL-AI-WORKSPACES-CONNECTIVITY.md"),"opt/nexhigh/LOCAL-AI-WORKSPACES-CONNECTIVITY.md");
addFile(path.join(__dirname,"..","..","docs","DEVELOPER-GUIDE.md"),"opt/nexhigh/DEVELOPER-GUIDE.md");
addFile(path.join(__dirname,"..","..","docs","USER-GUIDE.md"),"opt/nexhigh/USER-GUIDE.md");
addFile(path.join(__dirname, "..", "..", "docs", "RELEASE-VERIFICATION.md"), "opt/nexhigh/RELEASE-VERIFICATION.md");
addFile(path.join(__dirname, "..", "..", "docs", "RELEASE-ENGINEERING.md"), "opt/nexhigh/RELEASE-ENGINEERING.md");
addFile(path.join(__dirname, "..", "..", "docs", "PHASE2-EDITIONS.md"), "opt/nexhigh/PHASE2-EDITIONS.md");
addFile(path.join(__dirname, "..", "..", "docs", "CHANGELOG.md"), "opt/nexhigh/CHANGELOG.md");
addFile(path.join(__dirname, "..", "..", "docs", "PHASE4-RELIABILITY.md"), "opt/nexhigh/PHASE4-RELIABILITY.md");
addFile(path.join(__dirname, "..", "..", "docs", "KNOWN-ISSUES.md"), "opt/nexhigh/KNOWN-ISSUES.md");
addFile(path.join(__dirname, "..", "..", "docs", "HARDWARE-TEST-MATRIX.md"), "opt/nexhigh/HARDWARE-TEST-MATRIX.md");
addFile(path.join(__dirname, "..", "..", "docs", "HARDWARE-COMPATIBILITY.md"), "opt/nexhigh/HARDWARE-COMPATIBILITY.md");
addFile(path.join(__dirname, "..", "..", "docs", "EDUCATIONAL-LAB.md"), "opt/nexhigh/EDUCATIONAL-LAB.md");
addFile(path.join(__dirname, "..", "..", "docs", "VPN-SETUP.md"), "opt/nexhigh/VPN-SETUP.md");
addFile(path.join(__dirname, "..", "..", "docs", "TOOLS-8.md"), "opt/nexhigh/TOOLS-8.md");
addFile(path.join(__dirname, "..", "..", "docs", "USER-CONTROL.md"), "opt/nexhigh/USER-CONTROL.md");
addFile(path.join(__dirname, "..", "..", "scripts", "nx-persist.js"), "opt/nexhigh/scripts/nx-persist.js");
addFile(path.join(__dirname, "..", "..", "scripts", "nx-classroom.js"), "opt/nexhigh/scripts/nx-classroom.js");
addFile(path.join(__dirname, "..", "..", "scripts", "nx-bridge.js"), "opt/nexhigh/scripts/nx-bridge.js");
addFile(path.join(__dirname, "..", "..", "scripts", "nx-browser.js"), "opt/nexhigh/scripts/nx-browser.js");
addFile(path.join(__dirname, "..", "..", "scripts", "nx-nexus-embed.js"), "opt/nexhigh/scripts/nx-nexus-embed.js");
addFile(path.join(__dirname, "..", "..", "scripts", "nx-defense.js"), "opt/nexhigh/scripts/nx-defense.js");
addFile(path.join(__dirname, "..", "..", "scripts", "nx-offense.js"), "opt/nexhigh/scripts/nx-offense.js");
addFile(path.join(__dirname, "..", "..", "scripts", "nx-kernel.js"), "opt/nexhigh/scripts/nx-kernel.js");
addFile(path.join(__dirname, "..", "..", "scripts", "host-apps.json"), "opt/nexhigh/scripts/host-apps.json");
addFile(path.join(ASSET, "kernel", "boot.asm"),      "opt/nexhigh/kernel/boot.asm");
addFile(path.join(ASSET, "kernel", "nexhigh-kernel.img"), "opt/nexhigh/kernel/nexhigh-kernel.img");
addFile(path.join(ASSET, "kernel", "emulator.html"), "opt/nexhigh/kernel/emulator.html");
addFile(path.join(ASSET, "kernel", "local-bootdata.js"), "opt/nexhigh/kernel/local-bootdata.js");
addFile(path.join(ASSET, "kernel", "libv86.js"),     "opt/nexhigh/kernel/libv86.js");
addFile(path.join(ASSET, "kernel", "v86.wasm"),      "opt/nexhigh/kernel/v86.wasm");
addFile(path.join(ASSET, "kernel", "bios", "seabios.bin"), "opt/nexhigh/kernel/bios/seabios.bin");
addFile(path.join(ASSET, "kernel", "bios", "vgabios.bin"), "opt/nexhigh/kernel/bios/vgabios.bin");

/* --------------------------------------------------- dirs + default symlink */
const allDirs = [...neededDirs].sort((a, b) => a.length - b.length);
const dirEntries = allDirs.map(d => ({ name: d + "/", mode: 0o755, type: 0x35, size: 0 }));

const symlinkEntry = {
  name: "etc/runlevels/default/nexhigh",
  mode: 0o777, type: 0x32, size: 0,
  link: "../../init.d/nexhigh",
};

entries.push(symlinkEntry);
const tar = packEntries([...dirEntries, ...entries]);
fs.writeFileSync(OUT, zlib.gzipSync(tar));
console.log("built", OUT, tar.length, "tar bytes ->", fs.statSync(OUT).size, "gz bytes,", entries.length + dirEntries.length + 1, "entries");
