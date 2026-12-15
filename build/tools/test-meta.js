// tools/test-meta.js — headless verification of EXIF parser, ZIP central-directory, PacketDeck raw bytes
const fs = require('fs');
const vm = require('vm');
const crypto = require('crypto');
const ctx = { window:{}, navigator:{hardwareConcurrency:8},
  localStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},
  document:{querySelector:()=>null,createElement:()=>({style:{}}),documentElement:{dataset:{}},title:'',body:{appendChild(){},remove(){}}},
  fetch:async()=>{throw 0},console,Math,Date,JSON,RegExp,Array,Object,String,Number,Set,Map,Promise,URL,URLSearchParams,
  setTimeout,clearTimeout,TextEncoder,TextDecoder,escape,unescape,
  atob:s=>Buffer.from(s,'base64').toString('binary'), btoa:s=>Buffer.from(s,'binary').toString('base64'),
  crypto:{subtle:crypto.webcrypto.subtle,getRandomValues:a=>crypto.randomFillSync(a)},
  performance:require('perf_hooks').performance,addEventListener:()=>{} };
// restructured layout: resolve project paths from this file's location
try{ process.chdir(require('path').join(__dirname, '..', '..', 'app')); }catch(e){}

Object.defineProperty(ctx,'NX',{get(){return ctx.window.NX},set(v){ctx.window.NX=v},configurable:true});
vm.createContext(ctx);
for(const f of ['fs.js','common.js','cmds.js','kali-pack.js','crackpack.js','copilot.js','pwlists.js','protopack.js'])
  vm.runInContext(fs.readFileSync('js/'+f,'utf8'),ctx,{filename:f});
vm.runInContext(fs.readFileSync('js/apps/forensics.js','utf8'),ctx,{filename:'forensics.js'});
const enc = new TextEncoder();

/* little-endian byte writer (ZIP + II TIFF are both LE) */
function LE(){ const a=[]; return {
  u8:v=>a.push(v&255), u16:v=>a.push(v&255,(v>>8)&255), u32:v=>a.push(v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255),
  bytes:b=>a.push(...b), ascii:s=>a.push(...enc.encode(s)), len:()=>a.length,
  patch16:(o,v)=>{a[o]=v&255;a[o+1]=(v>>8)&255;}, patch32:(o,v)=>{a[o]=v&255;a[o+1]=(v>>8)&255;a[o+2]=(v>>16)&255;a[o+3]=(v>>>24)&255;},
  u8buf:()=>new Uint8Array(a) }; }

(async () => {
  let pass = 0, fail = 0;
  const check = (name, cond, extra) => { if(cond){ pass++; console.log('OK  ' + name); } else { fail++; console.log('FAIL ' + name + (extra ? ' — ' + extra : '')); } };

  /* ---------- JPEG with EXIF (single-pass layout) ---------- */
  function buildExifJpeg(){
    const t = LE();
    t.bytes([0x49,0x49,0x2A,0x00]); t.u32(8);                 // TIFF header, IFD0 @8
    const POOL = 146;                                          // fixed value-pool offset (layout computed by hand)
    // IFD0 @8, 4 entries → 2+48+4 = 54 bytes → ends 62; IFD-Exif @62 (30B) ends 92; IFD-GPS @92 (54B) ends 146
    t.u16(4);
    const ent = (tag,type,count,val) => { t.u16(tag); t.u16(type); t.u32(count); t.u32(val); };
    ent(0x010F, 2, 7,  POOL + 0);        // Make 'NexCam\0'
    ent(0x0110, 2, 5,  POOL + 7);        // Model 'NX-1\0'
    ent(0x8769, 4, 1,  62);              // Exif IFD ptr
    ent(0x8825, 4, 1,  92);              // GPS IFD ptr
    t.u32(0);                            // next IFD
    // IFD-Exif @62, 2 entries → 30 bytes
    t.u16(2);
    ent(0x8827, 3, 1, 400);              // ISO inline short
    ent(0x9003, 2, 20, POOL + 12);       // DateTimeOriginal '2026:01:01 11:59:59\0'
    t.u32(0);
    // IFD-GPS @92, 4 entries → 54 bytes
    t.u16(4);
    ent(0x0001, 2, 2, 0x4E);             // GPSLatRef 'N\0' inline
    ent(0x0002, 5, 3, POOL + 32);        // GPSLat rationals
    ent(0x0003, 2, 2, 0x45);             // GPSLonRef 'E\0' inline
    ent(0x0004, 5, 3, POOL + 56);        // GPSLon rationals
    t.u32(0);
    // value pool
    t.ascii('NexCam\0');                 // @146
    t.ascii('NX-1\0');                   // @153
    t.ascii('2026:01:01 11:59:59\0');    // @158 (20 B)
    const rat = (n, d) => { t.u32(n); t.u32(d); };
    rat(52, 1); rat(22, 1); rat(1234, 100);   // @178 lat 52°22'12.34"
    rat(4, 1);  rat(53, 1);  rat(500, 100);   // @202 lon 4°53'5"
    const tiffLen = t.len();
    // wrap: SOI + APP1(Exif) + EOI
    const j = LE();
    j.u8(0xFF); j.u8(0xD8);
    j.u8(0xFF); j.u8(0xE1); j.u16(2 + 6 + tiffLen); j.ascii('Exif\0\0');
    for(const b of t.u8buf()) j.u8(b);
    j.u8(0xFF); j.u8(0xD9);
    return j.u8buf();
  }
  const ex = ctx.NX.exifParse(buildExifJpeg());
  check('exif: Make parsed', !!ex && ex.Make === 'NexCam', JSON.stringify(ex));
  check('exif: Model parsed', !!ex && ex.Model === 'NX-1');
  check('exif: ISO from ExifIFD', !!ex && ex.ISO === 400, ex && ex.ISO);
  check('exif: DateTimeOriginal from ExifIFD', !!ex && ex.DateTimeOriginal === '2026:01:01 11:59:59');
  check('exif: GPS decimal lat ~52.369', !!ex && ex._lat !== undefined && Math.abs(ex._lat - 52.3676) < 0.01, ex && ex._lat);
  check('exif: GPS decimal lon ~4.885', !!ex && ex._lon !== undefined && Math.abs(ex._lon - 4.8847) < 0.01, ex && ex._lon);
  check('exif: map link built', !!ex && /^https:\/\/www\.google\.com\/maps\?q=52\./.test(ex._map || ''), ex && ex._map);
  check('exif: null on non-JPEG', ctx.NX.exifParse(new Uint8Array([0x50,0x4B,0x03,0x04])) === null);

  /* ---------- ZIP central directory ---------- */
  function buildZip(entries){
    const w = LE();
    for(const e of entries){
      w.ascii('PK\3\4'); w.u16(20); w.u16(e.encrypted ? 1 : 0); w.u16(e.method); w.u16(0); w.u16(0);
      w.u32(e.crc || 0); w.u32(e.cSize); w.u32(e.uSize); w.u16(e.name.length); w.u16(0);
      w.ascii(e.name); for(let i=0;i<e.cSize;i++) w.u8(7);
    }
    const cdOff = w.len();
    for(const e of entries){
      w.ascii('PK\1\2'); w.u16(20); w.u16(20); w.u16(e.encrypted ? 1 : 0); w.u16(e.method);
      w.u16(0); w.u16(0); w.u32(e.crc || 0); w.u32(e.cSize); w.u32(e.uSize);
      w.u16(e.name.length); w.u16(0); w.u16(0); w.u16(0); w.u16(0); w.u32(0); w.u32(0);
      w.ascii(e.name);
    }
    const cdSize = w.len() - cdOff;
    w.ascii('PK\5\6'); w.u16(0); w.u16(0); w.u16(entries.length); w.u16(entries.length);
    w.u32(cdSize); w.u32(cdOff); w.u16(0);
    return w.u8buf();
  }
  const zip = buildZip([
    { name:'[Content_Types].xml', method:0, cSize:50, uSize:50, crc:0x1234ABCD },
    { name:'word/document.xml', method:8, cSize:120, uSize:900 },
    { name:'secret.docx.enc', method:8, cSize:64, uSize:200, encrypted:true },
    { name:'docProps/core.xml', method:8, cSize:30, uSize:80 },
  ]);
  const z = ctx.NX.zipList(zip);
  check('zip: EOCD found, 4 entries', z && z.total === 4 && z.listed === 4, JSON.stringify(z && [z.total, z.listed]));
  check('zip: names in order', z && z.entries[0].name === '[Content_Types].xml' && z.entries[1].name === 'word/document.xml');
  check('zip: compression methods labeled', z && z.entries[0].methodStr === 'stored' && z.entries[1].methodStr === 'deflate');
  check('zip: encryption flag only on encrypted entry', z && z.entries[2].encrypted === true && !z.entries[1].encrypted);
  check('zip: sizes + crc captured', z && z.entries[1].uSize === 900 && /^[0-9a-f]{8}$/.test(z.entries[1].crc));
  check('zip: null on non-zip', ctx.NX.zipList(new Uint8Array(64).fill(0x41)) === null);

  /* ---------- PacketDeck: imported packets carry REAL captured bytes ---------- */
  const fake = [{ src:'10.0.0.9', dst:'10.0.0.2', proto:'TCP', sport:443, dport:51000, payload:'TLS-bytes-here' }];
  const pcapU8 = ctx.NX.buildPcap(fake);
  const parsed = ctx.NX.pcapParse(pcapU8);
  const pkts = Array.isArray(parsed) ? parsed : (parsed.packets || []);
  const p0 = pkts[0];
  check('pcap: packet list returned', p0 !== undefined, JSON.stringify(Object.keys(parsed || {})));
  check('pcap: dissected packet carries .raw real bytes', p0 && p0.raw && p0.raw.length > 40 && Object.prototype.toString.call(p0.raw) === '[object Uint8Array]', p0 && p0.raw && p0.raw.length);
  check('pcap: .raw is a real ethernet frame (0x0800 ethertype)', p0 && p0.raw[12] === 0x08 && p0.raw[13] === 0x00,
    p0 && [...(p0.raw || [])].slice(0, 16).map(x => x.toString(16).padStart(2, '0')).join(' '));
  check('pcap: raw is a stable reference (not rebuilt per click)', p0 && p0.raw === p0.raw);

  console.log(`\nMETA TEST: ${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('THROW', e); process.exit(1); });
