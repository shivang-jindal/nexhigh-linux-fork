/* ============================================================
 * APP: DiskLab — REAL disk-image forensics (browser tier)
 *   · MBR parser (0x1BE partition table, 55AA boot signature)
 *   · GPT parser (EFI PART header + LBA-2 entry array)
 *   · FAT12/16/32 BPB parse + cluster chains + directory walk
 *     (incl. long-filename entries and deleted 0xE5 recovery)
 *   · magic-bytes carving (JPEG/PNG/GIF/PDF/ZIP) with export
 *  Everything operates on bytes you actually load — no fakes.
 * ============================================================ */
(() => {

const DISK_MAGICS = [
  { bytes: [0xFF,0xD8,0xFF], name:'JPEG image', end: null /* scans for FFD9 */ },
  { bytes: [0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A], name:'PNG image', endTail: [0x00,0x00,0x00,0x00,0x49,0x45,0x4E,0x44,0xAE,0x42,0x60,0x82] },
  { bytes: [0x47,0x49,0x46,0x38], name:'GIF image', endTail: [0x00,0x3B] },
  { bytes: [0x25,0x50,0x44,0x46], name:'PDF document', endTail: [0x25,0x25,0x45,0x4F,0x46] },
  { bytes: [0x50,0x4B,0x03,0x04], name:'ZIP archive', endTail: [0x50,0x4B,0x05,0x06] },
];
const HEXDUMP = (u8, off, len, base=0) => {
  let out = '';
  const end = Math.min(off + len, u8.length);
  for(let i = off; i < end; i += 16){
    out += (base + i).toString(16).padStart(8, '0') + '  ';
    for(let j = 0; j < 16; j++){
      const b = (i + j < end) ? u8[i + j] : null;
      out += b == null ? '   ' : ('0' + b.toString(16)).slice(-2) + ' ';
    }
    out += ' ';
    for(let j = 0; j < 16 && i + j < end; j++){ const b = u8[i + j]; out += (b >= 32 && b < 127) ? String.fromCharCode(b) : '.'; }
    out += '\n';
  }
  return out;
};
const bytesEq = (u8, off, arr) => { if(off + arr.length > u8.length) return false; for(let i = 0; i < arr.length; i++) if(u8[off + i] !== arr[i]) return false; return true; };

/* ---------------- MBR ---------------- */
function parseMBR(u8){
  if(u8.length < 512 || u8[510] !== 0x55 || u8[511] !== 0xAA) return null;
  const parts = [];
  for(let i = 0; i < 4; i++){
    const o = 0x1BE + i * 16;
    const type = u8[o + 4];
    const lba = (u8[o + 8] | (u8[o + 9] << 8) | (u8[o + 10] << 16) | (u8[o + 11] << 24)) >>> 0;
    const sect = (u8[o + 12] | (u8[o + 13] << 8) | (u8[o + 14] << 16) | (u8[o + 15] << 24)) >>> 0;
    const bootable = u8[o] === 0x80;
    if(type === 0 && lba === 0 && sect === 0) continue;
    parts.push({ idx: i + 1, bootable, type, lba, sect, typeName: MBR_TYPE(type) });
  }
  return { parts };
}
const MBR_TYPE = t => ({ 0x01:'FAT12', 0x04:'FAT16 <32MB', 0x05:'extended', 0x06:'FAT16B', 0x07:'NTFS/exFAT',
  0x0B:'FAT32', 0x0C:'FAT32 LBA', 0x0E:'FAT16 LBA', 0x0F:'extended LBA', 0x82:'Linux swap', 0x83:'Linux',
  0x8E:'Linux LVM', 0xEE:'GPT protective', 0xEF:'EFI System' }[t] || 'type 0x' + t.toString(16).padStart(2, '0'));

/* ---------------- GPT ---------------- */
function parseGPT(u8){
  if(u8.length < 512 + 92) return null;
  const sig = String.fromCharCode(...u8.subarray(512, 520));
  if(sig !== 'EFI PART') return null;
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const entryCount = dv.getUint32(512 + 80, true);
  const entrySize = dv.getUint32(512 + 84, true);
  const entriesLBA = dv.getBigUint64 ? dv.getBigUint64(512 + 72, true) : BigInt(dv.getUint32(512 + 72, true));
  const parts = [];
  const base = Number(entriesLBA) * 512;
  for(let i = 0; i < Math.min(entryCount, 128); i++){
    const o = base + i * entrySize;
    if(o + entrySize > u8.length) break;
    const first = Number(dv.getBigUint64(o + 32, true));
    if(first === 0) continue;
    const last = Number(dv.getBigUint64(o + 40, true));
    const typeGUID = [...u8.subarray(o, o + 16)].map(b => b.toString(16).padStart(2, '0')).join('');
    let name = '';
    for(let c = 0; c < 36 && o + 56 + c * 2 + 1 < u8.length; c++){ const ch = dv.getUint16(o + 56 + c * 2, true); if(ch) name += String.fromCharCode(ch); }
    parts.push({ idx: i + 1, first, last, name: name || '(unnamed)',
      typeName: typeGUID.startsWith('e3c9e316') ? 'Microsoft basic data'
        : typeGUID.startsWith('c12a7328') ? 'EFI System'
        : typeGUID.startsWith('0fc63daf') ? 'Linux filesystem'
        : typeGUID.startsWith('de94bba4') ? 'Windows recovery'
        : 'GUID ' + typeGUID.slice(0, 8) });
  }
  return { parts };
}

/* ---------------- FAT ---------------- */
function parseFATBPB(u8, off = 0){
  if(u8.length < off + 66) return null;
  const bps = u8[off + 11] | (u8[off + 12] << 8);
  const spc = u8[off + 13];
  const reserved = u8[off + 14] | (u8[off + 15] << 8);
  const numFATs = u8[off + 16];
  const rootEntries = u8[off + 17] | (u8[off + 18] << 8);
  const tot16 = u8[off + 19] | (u8[off + 20] << 8);
  const fatSize16 = u8[off + 22] | (u8[off + 23] << 8);
  const tot32 = (u8[off + 32] | (u8[off + 33] << 8) | (u8[off + 34] << 16) | (u8[off + 35] << 24)) >>> 0;
  const fatSize32 = (u8[off + 36] | (u8[off + 37] << 8) | (u8[off + 38] << 16) | (u8[off + 39] << 24)) >>> 0;
  const rootCluster = (u8[off + 44] | (u8[off + 45] << 8) | (u8[off + 46] << 16) | (u8[off + 47] << 24)) >>> 0;
  const label = String.fromCharCode(...u8.subarray(off + 43, off + 54)).trim();
  const fsType = String.fromCharCode(...u8.subarray(off + 54, off + 62)).trim();
  if(bps !== 512 && bps !== 1024 && bps !== 2048 && bps !== 4096) return null;
  if(!spc || (spc & (spc - 1))) return null; /* power of 2 */
  if(!reserved || !numFATs) return null;
  const totalSectors = tot16 || tot32;
  const fatSize = fatSize16 || fatSize32;
  if(!totalSectors || !fatSize) return null;
  const rootDirSectors = Math.ceil(rootEntries * 32 / bps);
  const firstData = reserved + numFATs * fatSize + rootDirSectors;
  const dataSectors = totalSectors - firstData;
  const clusters = Math.floor(dataSectors / spc);
  if(clusters < 1) return null;
  const kind = clusters < 4085 ? 'FAT12' : clusters < 65525 ? 'FAT16' : 'FAT32';
  return { off, bps, spc, reserved, numFATs, rootEntries, totalSectors, fatSize, firstData, clusters, kind, label, fsType, rootCluster };
}
/* FAT entry read (12/16/32) */
function fatEntry(u8, fs, n){
  const base = fs.off + fs.reserved * fs.bps;
  if(fs.kind === 'FAT12'){
    const b = base + Math.floor(n * 1.5);
    const v = u8[b] | (u8[b + 1] << 8);
    return (n & 1) ? (v >> 4) : (v & 0xFFF);
  }
  if(fs.kind === 'FAT16') return u8[base + n * 2] | (u8[base + n * 2 + 1] << 8);
  return (u8[base + n * 4] | (u8[base + n * 4 + 1] << 8) | (u8[base + n * 4 + 2] << 16) | (u8[base + n * 4 + 3] << 24)) >>> 0;
}
const EOC = (fs, v) => fs.kind === 'FAT12' ? v >= 0xFF8 : fs.kind === 'FAT16' ? v >= 0xFFF8 : v >= 0xFFFFFF8;
function clusterChain(u8, fs, start, cap = 4096){
  const chain = [];
  let c = start, guard = 0;
  while(c >= 2 && !EOC(fs, c) && chain.length < cap && guard++ < cap){
    chain.push(c);
    const next = fatEntry(u8, fs, c);
    if(next === 0) break; /* zero means unlinked */
    c = next;
  }
  return chain;
}
function clusterOffset(fs, c){ return fs.off + (fs.firstData + (c - 2) * fs.spc) * fs.bps; }

/* directory entries (with LFN + deleted) — yields {name, attr, cluster, size, deleted, off} */
function readDirEntries(u8, fs, dirOff, count, fromChain){
  const out = [];
  let lfn = '';
  for(let i = 0; i < count; i++){
    const o = dirOff + i * 32;
    if(o + 32 > u8.length) break;
    const first = u8[o];
    if(first === 0x00 && !lfn) break; /* end of directory */
    if(first === 0x00){ lfn = ''; continue; }
    if(first === 0xE5){
      /* deleted entry — reconstruct 8.3 name, follow chain if intact */
      const attr = u8[o + 11];
      if(attr === 0x0F){ lfn = ''; continue; }
      const bn = String.fromCharCode(...u8.subarray(o + 1, o + 8)).replace(/[\0 ]+$/, '');
      const bx = String.fromCharCode(...u8.subarray(o + 8, o + 11)).replace(/[\0 ]+$/, '');
      const name = '_' + bn + (bx ? '.' + bx : '');
      const cluster = u8[o + 26] | (u8[o + 27] << 8);
      const size = (u8[o + 28] | (u8[o + 29] << 8) | (u8[o + 30] << 16) | (u8[o + 31] << 24)) >>> 0;
      out.push({ name, attr, cluster, size, deleted: true, off: o });
      lfn = '';
      continue;
    }
    const attr = u8[o + 11];
    if(attr === 0x0F){
      /* LFN fragment */
      let part = '';
      const seq = first & 0x1F;
      const order = [1, 3, 5, 7, 9, 14, 16, 18, 20, 22, 24, 28, 30];
      const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
      for(const b of order){ const ch = dv.getUint16(o + b, true); if(ch && ch !== 0xFFFF) part += String.fromCharCode(ch); }
      lfn = part + lfn;
      continue;
    }
    let name = '';
    if(lfn) name = lfn;
    else {
      const base = String.fromCharCode(...u8.subarray(o, o + 8)).replace(/[\0 ]+$/, '');
      const ext = String.fromCharCode(...u8.subarray(o + 8, o + 11)).replace(/[\0 ]+$/, '');
      name = ext ? base + '.' + ext : base;
    }
    lfn = '';
    const cluster = u8[o + 26] | (u8[o + 27] << 8);
    let hi = 0;
    if(fs.kind === 'FAT32') hi = (u8[o + 20] | (u8[o + 21] << 8)) << 16;
    const size = (u8[o + 28] | (u8[o + 29] << 8) | (u8[o + 30] << 16) | (u8[o + 31] << 24)) >>> 0;
    out.push({ name, attr, cluster: cluster | hi, size, deleted: false, off: o });
  }
  return out;
}
function readFatDir(u8, fs, cluster){
  /* root for FAT12/16 lives in fixed root sector area; FAT32 root is a chain */
  if(fs.kind !== 'FAT32' && cluster === 0){
    const rootOff = fs.off + (fs.reserved + fs.numFATs * fs.fatSize) * fs.bps;
    return readDirEntries(u8, fs, rootOff, fs.rootEntries, false);
  }
  const chain = clusterChain(u8, fs, cluster);
  const out = [];
  for(const c of chain) out.push(...readDirEntries(u8, fs, clusterOffset(fs, c), (fs.spc * fs.bps) / 32, false));
  return out;
}
function readFileData(u8, fs, e){
  const chain = clusterChain(u8, fs, e.cluster);
  const size = e.size;
  if(!chain.length) return null;
  if(chain.length === 1 && fs.spc * fs.bps >= size + 0){ /* fast path still via concat below for uniformity */ }
  const chunks = [];
  let remaining = size;
  for(const c of chain){
    if(remaining <= 0) break;
    const take = Math.min(remaining, fs.spc * fs.bps);
    chunks.push(u8.subarray(clusterOffset(fs, c), clusterOffset(fs, c) + take));
    remaining -= take;
  }
  const out = new Uint8Array(size);
  let p = 0;
  for(const ch of chunks){ out.set(ch.subarray(0, Math.min(ch.length, size - p)), p); p += ch.length; }
  return out;
}
const fatAttrStr = a => (a & 0x08 ? 'V' : '-') + (a & 0x10 ? 'D' : '-') + (a & 0x20 ? 'A' : '-') + (a & 0x04 ? 'S' : '-') + (a & 0x02 ? 'H' : '-') + (a & 0x01 ? 'R' : '-');

/* ---------------- carving ---------------- */
function carve(u8, cap = 64){
  const found = [];
  let searchFrom = 0;
  for(let i = 0; i < u8.length - 4 && found.length < cap; i++){
    let m = null;
    for(const d of DISK_MAGICS){ if(bytesEq(u8, i, d.bytes)){ m = d; break; } }
    if(!m) continue;
    /* find end marker */
    let end = -1;
    if(m.name === 'JPEG image'){
      for(let j = i + 3; j < Math.min(i + 8 * 1024 * 1024, u8.length - 1); j++) if(u8[j] === 0xFF && u8[j + 1] === 0xD9){ end = j + 2; break; }
    } else if(m.endTail){
      const tail = m.endTail;
      for(let j = i + 3; j < Math.min(i + 8 * 1024 * 1024, u8.length - tail.length); j++){
        if(bytesEq(u8, j, tail)){ end = j + tail.length; break; }
      }
    }
    if(end < 0) continue;
    /* skip if this magic was already covered by a previous blob */
    if(found.length && i < found[found.length - 1].end) continue;
    found.push({ start: i, end, size: end - i, name: m.name, blob: u8.slice(i, end) });
  }
  return found;
}

/* ============================================================ */
NX.disklabParse = { parseMBR, parseGPT, parseFATBPB, fatEntry, clusterChain, readFatDir, readFileData, readDirEntries, carve, clusterOffset };

function mountDiskLab(body){
  const file = el('input',{type:'file', accept:'.img,.dd,.raw,.iso,.bin,.vhd,.pcap', style:'display:none'});
  const openBtn = el('button',{class:'btn primary', onclick:()=>file.click()},'📂 OPEN DISK IMAGE');
  const status = el('div',{class:'dim', style:'flex:1'});
  const layoutCard = el('div',{class:'card', style:'display:none'});
  const filesCard = el('div',{class:'card', style:'display:none'});
  const carveCard = el('div',{class:'card', style:'display:none'});
  const layout = el('div',{class:'kv'});
  const filesList = el('div',{class:'console', style:'max-height:280px'});
  const previewBox = el('div',{class:'card full', style:'display:none'});
  const carveList = el('div',{class:'console', style:'max-height:260px'});
  layoutCard.appendChild(el('h3',{html:'🗺️ image layout'}));
  layoutCard.appendChild(layout);
  filesCard.appendChild(el('h3',{html:'📁 FAT filesystem'}));
  filesCard.appendChild(filesList);
  carveCard.appendChild(el('h3',{html:'🪄 magic-byte carving'}));
  carveCard.appendChild(carveList);

  file.addEventListener('change', async () => {
    const f = file.files[0]; if(!f) return;
    status.textContent = '⏳ loading ' + f.name + '…';
    try{
      const u8 = new Uint8Array(await f.arrayBuffer());
      status.innerHTML = `<span class="ok">✅ loaded</span> <b>${esc(f.name)}</b> — ${fmtBytes(u8.length)}`;
      analyze(u8, f.name);
    }catch(e){
      status.innerHTML = '<span class="c-warn">❌ ' + esc(e.message) + '</span>';
    }
  });

  function analyze(u8, fname){
    layoutCard.style.display = 'block';
    layout.innerHTML = '';
    layout.appendChild(el('div',{class:'k'},'image'));
    layout.appendChild(el('div',{class:'v'},`${esc(fname)} · ${fmtBytes(u8.length)} · ${(u8.length/512|0)} sectors of 512B`));

    const gpt = parseGPT(u8);
    const mbr = parseMBR(u8);
    /* figure out where filesystems live */
    const fsCandidates = [];
    if(gpt) for(const p of gpt.parts) fsCandidates.push({ off: p.first * 512, label: `GPT part ${p.idx} (${p.name})` });
    if(mbr) for(const p of mbr.parts) fsCandidates.push({ off: p.lba * 512, label: `MBR part ${p.idx} (${p.typeName})` });
    fsCandidates.push({ off: 0, label: 'raw volume (no partition table)' });

    let fs = null, fsLabel = '';
    for(const c of fsCandidates){
      const tryFs = parseFATBPB(u8, c.off);
      if(tryFs){ fs = tryFs; fsLabel = c.label; break; }
    }

    if(gpt){
      layout.appendChild(el('div',{class:'k'},'partitioning'));
      layout.appendChild(el('div',{class:'v'},`<span class="tag ok">GPT</span> — ${gpt.parts.length} partition entries (EFI PART signature at LBA 1)`));
      for(const p of gpt.parts)
        layout.appendChild(el('div',{class:'v'},`part ${p.idx}: LBA ${p.first}–${p.last} · ${p.typeName} · “${esc(p.name)}”`));
    } else if(mbr && mbr.parts.length){
      layout.appendChild(el('div',{class:'k'},'partitioning'));
      layout.appendChild(el('div',{class:'v'},`<span class="tag ok">MBR</span> — 55AA signature present · ${mbr.parts.length} real partitions`));
      for(const p of mbr.parts)
        layout.appendChild(el('div',{class:'v'},`part ${p.idx}: ${p.typeName} · boot=${p.bootable?'yes':'no'} · LBA ${p.lba} · ${fmtBytes(p.sect * 512)}`));
    } else {
      layout.appendChild(el('div',{class:'k'},'partitioning'));
      layout.appendChild(el('div',{class:'v'},'no MBR partitions (or missing 55AA) · treating image as a raw volume'));
    }

    if(fs){
      layout.appendChild(el('div',{class:'k'},'filesystem'));
      layout.appendChild(el('div',{class:'v', html:`<span class="tag ok">${fs.kind}</span> at byte ${fs.off} (${esc(fsLabel)}) · ${fs.bps}B/sector · ${fs.spc} sector(s)/cluster · ${fs.clusters} clusters · label “${esc(fs.label)}” · ${fs.numFATs} FATs × ${fs.fatSize} sectors`}));
      /* files */
      filesCard.style.display = 'block';
      filesList.innerHTML = '';
      const root = readFatDir(u8, fs, fs.kind === 'FAT32' ? fs.rootCluster : 0);
      let nReal = 0, nDel = 0;
      for(const e of root){
        if(e.attr & 0x08) continue; /* volume label */
        if(e.deleted) nDel++; else nReal++;
        const row = el('div',{class: e.deleted ? 'c-warn' : '', onclick: e.deleted ? null : () => showFile(u8, fs, e)},
          `${e.deleted ? '🪦 [DELETED] ' : '📄 '}${esc(e.name)}${e.deleted ? ` · first byte 0xE5 · ${fmtBytes(e.size)} · start cluster ${e.cluster} — chain recovery below` : ` · ${fmtBytes(e.size)} · attrs ${fatAttrStr(e.attr)} · start cluster ${e.cluster}${e.attr & 0x10 ? ' · (dir)' : ''}`}`);
        if(!e.deleted) row.style.cursor = 'pointer';
        if(e.attr & 0x10 && !e.deleted && e.name !== '.' && e.name !== '..'){
          /* subdirectory — walk it too (bounded) */
          try{
            const sub = readFatDir(u8, fs, e.cluster);
            for(const s of sub.filter(x => !(x.attr & 0x08)).slice(0, 24))
              filesList.appendChild(el('div',{class:'dim'},`   ↳ ${esc(e.name)}/${esc(s.name)} · ${fmtBytes(s.size)}`));
          }catch(err){}
        }
        filesList.appendChild(row);
      }
      filesList.appendChild(el('div',{class:'dim'},`${nReal} live entries · ${nDel} deleted (0xE5) entries recovered from directory scan`));
      /* deleted-file recovery: try to reconstruct from the chain if FAT still holds it */
      for(const e of root.filter(x => x.deleted)){
        const chain = e.cluster >= 2 && e.cluster < fs.clusters + 2 ? clusterChain(u8, fs, e.cluster) : [];
        if(chain.length && e.size){
          const data = readFileData(u8, fs, e);
          const txt = data && [...data].every(b => b === 10 || b === 13 || b === 9 || (b >= 32 && b < 127)) ? new TextDecoder().decode(data) : null;
          filesList.appendChild(el('div',{class:'c-warn', html:`↳ recovery of <b>${esc(e.name)}</b>: FAT chain intact (${chain.length} cluster${chain.length>1?'s':''}) — ${txt ? 'content: <b>' + esc(txt.trim().slice(0, 200)) + '</b>' : 'content read back (' + fmtBytes(e.size) + ') · use carving for binary'}`}));
          try{ NX.addArtifact('disk-recovery', { name: e.name, size: e.size }); }catch(err){}
        } else {
          filesList.appendChild(el('div',{class:'c-warn', html:`↳ recovery of <b>${esc(e.name)}</b>: FAT chain was zeroed by the delete — carve the magic bytes below`}));
        }
      }
      try{ NX.ach.unlock('diskdetective'); }catch(err){}
    } else {
      filesCard.style.display = 'block';
      filesList.innerHTML = '';
      filesList.appendChild(el('div',{class:'c-warn'},'no FAT12/16/32 BPB found in the image (nor in any MBR/GPT partition) — DiskLab currently parses FAT-family volumes; ext4/NTFS parsing is a future build'));
    }

    /* carving — runs on ANY image */
    carveCard.style.display = 'block';
    carveList.innerHTML = '';
    const blobs = carve(u8);
    if(!blobs.length){
      carveList.appendChild(el('div',{class:'dim'},'no carved JPEG/PNG/GIF/PDF/ZIP signatures found in this image'));
    }
    blobs.forEach((b, i) => {
      const isText = [...b.blob.slice(0, 512)].every(x => x === 9 || x === 10 || x === 13 || (x >= 32 && x < 127));
      const row = el('div',{},
        el('span',{class:'c-ok'},`🪄 carved #${i + 1}: ${b.name} at byte ${b.start} (${fmtBytes(b.size)})`),
        ' ',
        el('button',{class:'btn sm', onclick:()=>NX.download(fname.replace(/\.[^.]*$/, '') + '-carved-' + (i + 1) + extOf(b.name), new Blob([b.blob]))},'⬇ save'),
        ' ',
        el('button',{class:'btn sm', onclick:()=>{ previewBox.style.display='block'; previewBox.innerHTML='';
          previewBox.appendChild(el('h3',{html:`🔍 carved blob #${i + 1} — ${b.name}`}));
          previewBox.appendChild(el('div',{class:'hexdump', style:'max-height:220px'}, HEXDUMP(b.blob, 0, 512)));
          if(isText) previewBox.appendChild(el('div',{class:'console'}, new TextDecoder().decode(b.blob).slice(0, 4000)));
        }},'👁 preview'));
      carveList.appendChild(row);
    });
    if(blobs.length){ try{ NX.ach.unlock('carver'); }catch(err){} try{ NX.addArtifact('disk-carve', { image: fname, carved: blobs.length }); }catch(err){} }
    previewBox.style.display = 'none';
  }

  function showFile(u8, fs, e){
    const data = readFileData(u8, fs, e);
    previewBox.style.display = 'block';
    previewBox.innerHTML = '';
    previewBox.appendChild(el('h3',{html:`📄 ${esc(e.name)} — ${fmtBytes(e.size)} · cluster chain via FAT`}));
    if(!data){ previewBox.appendChild(el('div',{class:'c-warn'},'could not read the cluster chain')); return; }
    const isText = [...data.slice(0, 2048)].every(b => b === 9 || b === 10 || b === 13 || (b >= 32 && b < 127));
    if(isText) previewBox.appendChild(el('div',{class:'console', style:'max-height:240px'}, new TextDecoder().decode(data).slice(0, 4000)));
    previewBox.appendChild(el('div',{class:'hexdump', style:'max-height:220px'}, HEXDUMP(data, 0, 1024)));
    previewBox.appendChild(el('div',{class:'row'},
      el('button',{class:'btn sm', onclick:()=>NX.download(e.name.replace(/[\\/]/g, '_'), new Blob([data]))},'⬇ export file'),
      el('div',{class:'dim'},isText ? 'text file — decoded above' : 'binary file — hexdump of first 1 KB')));
  }

  body.appendChild(el('div',{class:'app'},
    el('div',{class:'card'},
      el('h3',{html:'🧲 DiskLab — real disk-image forensics'}),
      el('div',{class:'dim', html:'MBR · GPT · FAT12/16/32 · deleted-entry recovery · magic carving — all parsed from the actual bytes you load'}),
      el('div',{class:'row', style:'flex-wrap:wrap'}, openBtn, file, status)),
    layoutCard, filesCard, carveCard, previewBox));
}

function extOf(name){
  if(name.includes('JPEG')) return '.jpg';
  if(name.includes('PNG')) return '.png';
  if(name.includes('GIF')) return '.gif';
  if(name.includes('PDF')) return '.pdf';
  return '.bin';
}

NX.apps.disklab = { name:'DiskLab', icon:'🧲', cat:'Forensics', desc:'MBR · GPT · FAT · carving', mount: mountDiskLab };

})();
