// tools/iso-inventory.js — parse ISO9660 root dirs of both PVD and Joliet SVD, list extents
const fs = require("fs");
const IMG = process.argv[2] || path.join(__dirname, "..", "bootable", "nexhigh-linux-3.22.7-x86_64.iso");
const img = fs.readFileSync(IMG);
const BS = 2048;
const sectors = img.length / BS;
console.log("image bytes:", img.length, " sectors:", sectors);

function parseDir(name, lba, size){
  const entries = [];
  const off = lba * BS;
  let p = off;
  const end = off + size;
  while (p < end - 33){
    const len = img[p];
    if (len === 0) { p = Math.floor((p - off)/BS + 1)*BS + off; continue; }
    const extLba = img.readUInt32LE(p + 2);
    const extSize = img.readUInt32LE(p + 10);
    const flag = img[p + 25];
    const identLen = img[p + 32];
    let ident = img.slice(p + 33, p + 33 + identLen).toString("latin1");
    if (ident.endsWith(";1")) ident = ident.slice(0, -2);
    entries.push({ name, ident, lba: extLba, size: extSize, dir: !!(flag & 2), recOff: p });
    p += len;
  }
  return entries;
}

// PVD at sector 16
const pvd = 16 * BS;
const rootRec = pvd + 156;
const rootLba = img.readUInt32LE(rootRec + 2), rootSize = img.readUInt32LE(rootRec + 10);
console.log("PVD root dir: lba", rootLba, "size", rootSize);

// Joliet SVD: scan sectors 17.. say 25 for type 2 with escape sequences %/@
let svdLba = -1, svdRootLba = -1, svdRootSize = -1;
for (let s = 17; s < 40; s++){
  const t = img[s*BS];
  const esc = img.slice(s*BS+88, s*BS+93).toString("latin1");
  if (t === 2 && (esc.startsWith("%/@")||esc.startsWith("%/E")||esc.startsWith("%/C"))) {
    svdLba = s;
    svdRootLba = img.readUInt32LE(s*BS+156+2);
    svdRootSize = img.readUInt32LE(s*BS+156+10);
    break;
  }
}
console.log("Joliet SVD sector:", svdLba, "root lba", svdRootLba, "size", svdRootSize);

const rootEntries = parseDir("pvd-root", rootLba, rootSize);
rootEntries.sort((a,b)=>a.lba-b.lba);
console.log("--- PVD root entries (sorted by LBA):");
rootEntries.forEach(e => console.log(`  ${String(e.lba).padStart(7)} + ${String(e.size).padStart(9)}  ${e.dir?'DIR ':'file'}  ${e.ident}`));

let svdEntries = [];
if (svdRootLba > 0){
  svdEntries = parseDir("joliet-root", svdRootLba, svdRootSize).sort((a,b)=>a.lba-b.lba);
  console.log("--- Joliet root entries:");
  svdEntries.forEach(e => console.log(`  ${String(e.lba).padStart(7)} + ${String(e.size).padStart(9)}  ${e.dir?'DIR ':'file'}  ${e.ident}`));
}

// gaps between extents
const all = rootEntries.concat(svdEntries).sort((a,b)=>a.lba-b.lba);
console.log("--- gaps (need >=1 free sector after each content end):");
for (let i=0;i<all.length-1;i++){
  if (!all[i].dir){
    const end = all[i].lba + Math.ceil(all[i].size/BS);
    const gap = all[i+1].lba - end;
    if (gap > 0) console.log(`  before ${all[i+1].ident||'(dir)'}: ${gap} free sectors (after ${all[i].ident})`);
  }
}
// gap before the volume end
const last = all[all.length-1];
const lastEnd = last.lba + Math.ceil(last.size/BS);
console.log("--- last content end LBA:", lastEnd, "volume total sectors:", sectors, "tail free:", sectors-lastEnd);
