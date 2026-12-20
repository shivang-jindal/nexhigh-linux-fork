// tools/iso-patch-overlay.js — idempotent in-place swap of /nexhigh.apkovl.tar.gz
// in the flashable ISO. Reads the live layout via iso-inventory-style parsing, so it
// can run on both a pristine xorriso master and an already-patched image.
// strategy: keep the apkovl extent LBA fixed (32961, matching the inventory), grow/replace
// the contiguous window; relocate the small .alpine-release marker if it sits inside the
// new window; patch both PVD + Joliet root records. GPT/MBR/El-Torito untouched.
const fs = require("fs");
const path = require("path");

// usage: node iso-patch-overlay.js [image-in] [overlay.gz] [image-out]
// defaults patch the stock flashable ISO in place, exactly as before.
const IMG = process.argv[2] || path.join(__dirname, "..", "bootable", "nexhigh-linux-3.22.7-x86_64.iso");
const GZ  = process.argv[3] || path.join(__dirname, "..", "bootable", "nexhigh.apkovl.tar.gz");
const IMG_OUT = process.argv[4] || IMG;          // default: in-place
const BS  = 2048;

const APKOVL_LBA   = 32961;   // fixed extent start of the overlay (inventory-verified)
const TOTAL_SECTORS= 33792;
const GPT_SAFE     = 33756;   // backup GPT header + 33-sector array occupy the tail
const REL_FALLBACK = 33700;   // where the tiny marker gets relocated to

const img = fs.readFileSync(IMG);
const gz  = fs.readFileSync(GZ);
if (img.length !== TOTAL_SECTORS*BS) throw new Error("image size changed — re-run tools/iso-inventory.js and update constants");
if (!(img[APKOVL_LBA*BS] === 0x1f && img[APKOVL_LBA*BS+1] === 0x8b)) throw new Error("apkovl extent start is not gzip magic");

// ---- find records by extent LBA in a root dir; returns recs with absolute offsets ----
function scanDir(dirLba){
  const recs = [];
  const off = dirLba*BS, end = off + BS;
  let p = off;
  while (p < end - 33){
    const len = img[p];
    if (!len){ p = off + (Math.floor((p-off)/BS)+1)*BS; continue; }
    recs.push({ p, lba: img.readUInt32LE(p+2), size: img.readUInt32LE(p+10) });
    p += len;
  }
  return recs;
}
const pvdRoot = scanDir(20), jolRoot = scanDir(39);
const recOf = (root, lba) => root.filter(r => r.lba === lba);

let apkoRecs = [...recOf(pvdRoot, APKOVL_LBA), ...recOf(jolRoot, APKOVL_LBA)];
if (apkoRecs.length !== 2){
  throw new Error(`expected exactly 2 apkovl records (PVD+Joliet), found ${apkoRecs.length} — re-measure`);
}
const apkoOldSize = apkoRecs[0].size;
console.log(`current apkovl: extent LBA ${APKOVL_LBA}, size ${apkoOldSize} B (${Math.ceil(apkoOldSize/BS)} sectors) → new ${gz.length} B (${Math.ceil(gz.length/BS)} sectors)`);

const newSectors = Math.ceil(gz.length / BS);
const newEndLba  = APKOVL_LBA + newSectors;
const hardEnd    = GPT_SAFE;   // window must also not cover the relocated marker
if (newEndLba > hardEnd) throw new Error(`new window reaches LBA ${newEndLba-1}, over the ${hardEnd} safety line`);

// ---- locate .alpine-release (26-byte extent) and relocate if inside the new window ----
const relRecs = pvdRoot.filter(r => r.size === 26 && r.lba > APKOVL_LBA)
  .concat(jolRoot.filter(r => r.size === 26 && r.lba > APKOVL_LBA));
if (!relRecs.length) throw new Error("26-byte marker (.alpine-release) record not found");
const relLba = relRecs[0].lba;
console.log(`.alpine-release currently at LBA ${relLba}`);
if (relLba < newEndLba || relLba <= newEndLba - 1){
  // marker sits inside/behind the region we must overwrite → move it to slack first
  img.copy(img, REL_FALLBACK*BS, relLba*BS, relLba*BS + 26);
  relRecs.forEach(r => {
    img.writeUInt32LE(REL_FALLBACK, r.p+2); img.writeUInt32BE(REL_FALLBACK, r.p+6);
  });
  console.log(`→ relocated to LBA ${REL_FALLBACK} (records updated)`);
}

// ---- overwrite the extent window (zero-padded) ----
const window = Buffer.alloc(newSectors*BS);
gz.copy(window, 0);
window.copy(img, APKOVL_LBA*BS);

// ---- patch the 2 apkovl records (size only; LBA unchanged) ----
apkoRecs.forEach(r => {
  // note: r.p offsets capture pre-scan state; re-validate the LBA field before writing
  if (img.readUInt32LE(r.p+2) !== APKOVL_LBA) throw new Error("record offset drifted — aborting");
  img.writeUInt32LE(gz.length, r.p+10); img.writeUInt32BE(gz.length, r.p+14);
});

fs.writeFileSync(IMG_OUT, img);
console.log(`OK: apkovl extent LBA ${APKOVL_LBA}..${newEndLba-1} (${gz.length} B, window ${newSectors*BS} B); slack to GPT: ${hardEnd-newEndLba} sectors` +
  (IMG_OUT !== IMG ? ` → wrote ${IMG_OUT}` : ''));
