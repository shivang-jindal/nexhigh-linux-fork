#!/usr/bin/env node
/*
 * tools/iso-verify-overlay.js — extract the apkovl extent from a NexHigh ISO,
 * walk its tar structure, and verify the recipe layer / overlay contents.
 *
 *   node tools/iso-verify-overlay.js [iso-path] [overlay-bytes]
 *   defaults: the stock flashable ISO + the size recorded by the patcher log
 */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = path.join(__dirname, "..", "..");
const isoPath = process.argv[2] || path.join(ROOT, "build", "bootable", "nexhigh-linux-3.22.7-x86_64.iso");
const LBA = 32961, BS = 2048;

const iso = fs.readFileSync(isoPath);
if (!(iso[LBA * BS] === 0x1f && iso[LBA * BS + 1] === 0x8b)) {
  console.error("no gzip magic at the apkovl extent LBA — wrong image or layout change");
  process.exit(1);
}
// gz length: stored in the ISO directory record (find by extent LBA in PVD root)
function scanDir(dirLba) {
  const recs = []; const off = dirLba * BS; let p = off;
  while (p < off + BS - 33) {
    const len = iso[p]; if (!len) { p = off + (Math.floor((p - off) / BS) + 1) * BS; continue; }
    recs.push({ lba: iso.readUInt32LE(p + 2), size: iso.readUInt32LE(p + 10) });
    p += len;
  }
  return recs;
}
const rec = scanDir(20).find(r => r.lba === LBA);
const gzLen = rec ? rec.size : (iso.length - LBA * BS);
const tar = zlib.gunzipSync(iso.subarray(LBA * BS, LBA * BS + gzLen));

const files = {};
let p = 0;
while (p + 512 <= tar.length) {
  const name = tar.toString("utf8", p, p + 100).replace(/\0.*$/, "");
  if (!name) break;
  const size = parseInt(tar.toString("utf8", p + 124, p + 136).replace(/\0/g, "").trim(), 8) || 0;
  const type = tar[p + 156];
  if (type === 0x30) files[name] = tar.subarray(p + 512, p + 512 + size);
  p += 512 + Math.ceil(size / 512) * 512;
}

console.log(`iso: ${path.basename(isoPath)}  overlay: ${gzLen} B  tar entries: ${Object.keys(files).length + (function () { let n = 0, q = 0; while (q + 512 <= tar.length) { const nm = tar.toString("utf8", q, q + 100).replace(/\0.*$/, ""); if (!nm) break; const s = parseInt(tar.toString("utf8", q + 124, q + 136).replace(/\0/g, "").trim(), 8) || 0; if (tar[q + 156] === 0x35) n++; q += 512 + Math.ceil(s / 512) * 512; } return n; })()} dirs`);

const checks = [];
const has = n => !!files[n];
checks.push(["opt/nexhigh/index.html", has("opt/nexhigh/index.html")]);
checks.push(["opt/nexhigh/js/cmds.js", has("opt/nexhigh/js/cmds.js")]);
checks.push(["opt/nexhigh/js/kali-pack.js (Kali full-coverage pack)", has("opt/nexhigh/js/kali-pack.js")]);
checks.push(["opt/nexhigh/js/crackpack.js (real crack engine)", has("opt/nexhigh/js/crackpack.js")]);
checks.push(["opt/nexhigh/js/copilot.js (offline NL copilot)", has("opt/nexhigh/js/copilot.js")]);
checks.push(["opt/nexhigh/js/pwlists.js (SecLists top-1000 corpus)", has("opt/nexhigh/js/pwlists.js")]);
checks.push(["opt/nexhigh/js/protopack.js (JWT + X.509 toolkit)", has("opt/nexhigh/js/protopack.js")]);
checks.push(["opt/nexhigh/js/apps/bootlab.js", has("opt/nexhigh/js/apps/bootlab.js")]);
checks.push(["opt/nexhigh/js/apps/disklab.js (DiskLab forensics)", has("opt/nexhigh/js/apps/disklab.js")]);
checks.push(["opt/nexhigh/js/recipe.js (recipe layer)", has("opt/nexhigh/js/recipe.js")]);
let ok = true;
for (const [label, pass] of checks) { console.log(`  ${pass ? "OK " : "MISSING"}  ${label}`); if (!pass) ok = false; }

if (files["opt/nexhigh/js/recipe.js"]) {
  console.log("--- recipe layer ---");
  console.log(files["opt/nexhigh/js/recipe.js"].toString("utf8").slice(0, 300));
}
if (files["opt/nexhigh/index.html"]) {
  const idx = files["opt/nexhigh/index.html"].toString("utf8");
  console.log(`index.html recipe <script> tag: ${idx.includes('<script src="js/recipe.js"></script>') ? "present" : "absent (default build)"}`);
}
process.exit(ok ? 0 : 1);
