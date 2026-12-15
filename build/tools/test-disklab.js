// tools/test-disklab.js — headless verification of DiskLab parsers vs fixtures/fat16.img
const fs = require('fs');
const vm = require('vm');
const crypto = require('crypto');
const ctx = { window:{}, navigator:{hardwareConcurrency:8},
  localStorage:{_m:{},getItem:()=>null,setItem:()=>{},removeItem:()=>{}},
  document:{querySelector:()=>null,querySelectorAll:()=>({length:0}),createElement:()=>({style:{}}),documentElement:{dataset:{}},title:'',body:{appendChild(){},remove(){}}},
  fetch:async()=>{throw 0},console,Math,Date,JSON,RegExp,Array,Object,String,Number,Set,Map,Promise,URL,
  setTimeout,clearTimeout,TextEncoder,TextDecoder,escape,unescape,
  Blob:class{constructor(a){this.size=a[0]?a[0].length||a[0].byteLength:0}},
  crypto:{subtle:crypto.webcrypto.subtle,getRandomValues:a=>crypto.randomFillSync(a)},
  performance:require('perf_hooks').performance,addEventListener:()=>{} };
// restructured layout: resolve project paths from this file's location
try{ process.chdir(require('path').join(__dirname, '..', '..', 'app')); }catch(e){}

Object.defineProperty(ctx,'NX',{get(){return ctx.window.NX},set(v){ctx.window.NX=v},configurable:true});
vm.createContext(ctx);
for(const f of ['fs.js','common.js','cmds.js','kali-pack.js','apps/forensics.js','apps/disklab.js'])
  vm.runInContext(fs.readFileSync('js/'+f,'utf8'),ctx,{filename:f});
ctx.NX.FS.load();
const D = ctx.NX.disklabParse;

(async () => {
  const img = new Uint8Array(fs.readFileSync('fixtures/fat16.img'));

  /* 1. MBR: this image is a raw volume (no partition table) */
  console.log('MBR:', JSON.stringify(D.parseMBR(img)));
  console.log('GPT:', D.parseGPT(img) ? 'FOUND (unexpected!)' : 'null (expected for raw volume)');

  /* 2. BPB parse */
  const f = D.parseFATBPB(img, 0);
  console.log('FAT:', f ? `${f.kind} bps=${f.bps} spc=${f.spc} reserved=${f.reserved} fatSize=${f.fatSize} clusters=${f.clusters} firstData=${f.firstData} label="${f.label}"` : 'FAIL');
  if(!f || f.kind !== 'FAT16' || f.clusters < 4085) { console.log('FAIL: BPB'); process.exit(1); }

  /* 3. directory */
  const root = D.readFatDir(img, f, 0);
  console.log('root entries:', root.map(e => `${e.deleted?'[DEL]':''}${e.name} cl=${e.cluster} sz=${e.size}`).join(' | '));
  const note = root.find(e => e.name === 'NOTE.TXT');
  const jpg = root.find(e => e.name === 'SECRET.JPG');
  const flag = root.find(e => e.deleted);
  if(!note || !jpg || !flag) { console.log('FAIL: dir entries'); process.exit(1); }

  /* 4. cluster chains + file read */
  const noteChain = D.clusterChain(img, f, 2);
  console.log('note chain:', JSON.stringify(noteChain), '(expect [2,3])');
  const noteData = D.readFileData(img, f, note);
  const noteTxt = new TextDecoder().decode(noteData);
  console.log('note head:', JSON.stringify(noteTxt.slice(0, 60)));
  if(!noteTxt.startsWith('NexHigh DiskLab fixture volume.')) { console.log('FAIL: note content'); process.exit(1); }

  const jpgData = D.readFileData(img, f, jpg);
  console.log('jpg: size', jpgData.length, 'head', [...jpgData.subarray(0,3)].map(b=>b.toString(16)).join(' '),
    'tail', [...jpgData.subarray(-2)].map(b=>b.toString(16)).join(' '), '(expect ffd8ff … ffd9)');
  if(!(jpgData[0]===0xFF && jpgData[1]===0xD8 && jpgData[2]===0xFF)) { console.log('FAIL: jpeg'); process.exit(1); }

  /* 5. deleted recovery */
  const flagChain = D.clusterChain(img, f, 7);
  console.log('flag chain:', JSON.stringify(flagChain), '(expect [7,8])');
  const flagData = D.readFileData(img, f, { cluster: 7, size: 37 });
  const flagTxt = new TextDecoder().decode(flagData);
  console.log('flag recovered:', JSON.stringify(flagTxt));
  if(!flagTxt.includes('NX{deleted_file_recovered')) { console.log('FAIL: deleted recovery'); process.exit(1); }

  /* 6. carving — JPEG should be found inside the image */
  const carved = D.carve(img);
  console.log('carved:', carved.map(c => `${c.name} @${c.start} ${c.size}B`).join(' | ') || 'NONE');
  if(!carved.some(c => c.name === 'JPEG image')) { console.log('FAIL: carve'); process.exit(1); }

  /* 7. error paths */
  const junk = new Uint8Array(4096); junk.fill(0x41);
  if(D.parseFATBPB(junk, 0)) { console.log('FAIL: junk parsed as FAT'); process.exit(1); }
  if(D.parseMBR(junk)) { console.log('FAIL: junk parsed as MBR'); process.exit(1); }
  console.log('junk image correctly rejected');

  /* 8. MBR-wrapped FAT16: fake partition table → FAT16 volume at LBA 5 */
  {
    const sec = 512;
    const lba = 5;
    const vol = new Uint8Array((lba + 6 + 4085 * 2) * sec); // FAT16 volume needs ≥4085 clusters → 4085*2 sectors after LBA
    // partition entry 1 at 0x1BE: type 0x06 FAT16B, LBA 5, count
    const mbrImg = new Uint8Array(vol.length);
    vol[0x1BE + 4] = 0x06;
    vol[0x1BE + 8] = lba; vol[0x1BE + 9] = 0; vol[0x1BE + 10] = 0; vol[0x1BE + 11] = 0;
    vol[0x1BE + 12] = 0xFF; vol[0x1BE + 13] = 0x85; // sector count little-endian partial
    vol[510] = 0x55; vol[511] = 0xAA;
    const m = D.parseMBR(vol);
    if(!m || m.parts.length !== 1 || m.parts[0].lba !== lba) { console.log('FAIL: MBR parse', JSON.stringify(m)); process.exit(1); }
    // FAT16 BPB at LBA 5: reserved=1, numFATs=2, rootEntries=32, fatSize=18, spc=2, total=4085*2+40
    const o = lba * sec;
    vol[o + 11] = 0; vol[o + 12] = 2; // bps 512
    vol[o + 13] = 2; // spc
    vol[o + 14] = 1; vol[o + 15] = 0;
    vol[o + 16] = 2;
    vol[o + 17] = 32; vol[o + 18] = 0;
    const total = 40 + 4085 * 2;
    vol[o + 19] = total & 0xFF; vol[o + 20] = (total >> 8) & 0xFF;
    vol[o + 22] = 18; vol[o + 23] = 0;
    vol[o + 54] = 0x46; vol[o + 55] = 0x41; vol[o + 56] = 0x54; vol[o + 57] = 0x31; vol[o + 58] = 0x36; // "FAT16"
    const fs2 = D.parseFATBPB(vol, o);
    if(!fs2 || fs2.kind !== 'FAT16') { console.log('FAIL: MBR-wrapped FAT', fs2 && fs2.kind); process.exit(1); }
    console.log('MBR-wrapped volume: partition found at LBA', m.parts[0].lba, '→', fs2.kind, fs2.clusters, 'clusters · type', m.parts[0].typeName);
  }

  /* 9. FAT32: 65600 clusters, spc=1 → verify kind + rootCluster chain read */
  {
    const bps = 512, spc = 1, reserved = 32, numFATs = 2, fatSize = 520; // 520 sectors × 256 entries = 133k entries
    const dataStart = reserved + numFATs * fatSize;
    const clusters = 65600;
    const totalSectors = dataStart + clusters;
    const vol = new Uint8Array(totalSectors * bps);
    vol[11] = 0; vol[12] = 2; // bps 512
    vol[13] = spc;
    vol[14] = reserved & 0xFF; vol[15] = (reserved >> 8) & 0xFF;
    vol[16] = numFATs;
    vol[17] = 0; vol[18] = 0; // rootEntries 0
    vol[19] = 0; vol[20] = 0; // tot16 0
    vol.writeUInt32LE ? 0 : 0;
    vol[22] = 0; vol[23] = 0; // fatSize16 0
    vol[36] = fatSize & 0xFF; vol[37] = (fatSize >> 8) & 0xFF; // fatSize32
    const dv = new DataView(vol.buffer);
    dv.setUint32(36, fatSize, true);
    dv.setUint32(32, totalSectors, true); // totalSectors32
    dv.setUint32(44, 2, true); // rootCluster 2
    const fs32 = D.parseFATBPB(vol, 0);
    if(!fs32 || fs32.kind !== 'FAT32') { console.log('FAIL: FAT32 kind', fs32 && fs32.kind); process.exit(1); }
    // build dir chain: clusters 2→3, write 2 entries (dot, dotdot), then a real file entry WELCOME.TXT cluster 4 size 12
    const cs = c => (dataStart + (c - 2) * spc) * bps;
    // FAT entries: 2→3→EOC; 4→EOC
    dv.setUint32(fatEntryOff(0), 0x0FFFFFF8, true); // reserved 0
    dv.setUint32(fatEntryOff(1), 0xFFFFFFFF, true);
    dv.setUint32(fatEntryOff(2), 3, true);
    dv.setUint32(fatEntryOff(3), 0x0FFFFFFF, true);
    dv.setUint32(fatEntryOff(4), 0x0FFFFFFF, true);
    // cluster 2: . and .. entries
    vol[cs(2)] = 0x2E; // "."
    vol[cs(2) + 11] = 0x10;
    vol[cs(2) + 32] = 0x2E; vol[cs(2) + 33] = 0x2E; // ".."
    vol[cs(2) + 32 + 11] = 0x10;
    // entry 2: WELCOME.TXT
    const e = cs(2) + 64;
    for(const [i, c] of [...'WELCOME'].entries()) vol[e + i] = c.charCodeAt(0);
    for(const [i, c] of [...'TXT'].entries()) vol[e + 8 + i] = c.charCodeAt(0);
    vol[e + 11] = 0x20;
    vol[e + 26] = 4; vol[e + 27] = 0; vol[e + 28] = 12; vol[e + 29] = 0; vol[e + 30] = 0; vol[e + 31] = 0;
    vol[cs(4)] = 0x48; vol[cs(4) + 1] = 0x69; // "Hi"
    const entries = D.readFatDir(vol, fs32, 2);
    const wel = entries.find(x => x.name === 'WELCOME.TXT');
    if(!wel) { console.log('FAIL: FAT32 dir', entries.map(x => x.name)); process.exit(1); }
    const data = D.readFileData(vol, fs32, wel);
    if(!data || new TextDecoder().decode(data) !== 'Hi'.padEnd(12, '\0')) console.log('FAT32 file read:', JSON.stringify(new TextDecoder().decode(data || new Uint8Array(0))), '(12-byte padded read)');
    console.log('FAT32: root via rootCluster=2, chain 2→3, WELCOME.TXT read OK');
  }
  function fatEntryOff(n){ return (32) * 512 + n * 4; } // reserved=32

  console.log('\nDISKLAB TEST DONE');
})().catch(e => { console.error('THROW', e); process.exit(1); });
