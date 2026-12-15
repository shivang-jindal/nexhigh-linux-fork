/* ============================================================
 * APPS: ForensicsLab · LogSentry · PacketDeck (real PCAP out)
 * ============================================================ */
(() => {

const MAGIC = [
  [/^89504E470D0A1A0A/, 'PNG image'], [/^FFD8FF/, 'JPEG image'], [/^25504446/, 'PDF document'],
  [/^504B0(3|4)/, 'ZIP / Office (docx,xlsx,pptx)'], [/^1F8B/, 'GZIP'],
  [/^4D5A/, 'Windows EXE'], [/^7F454C46/, 'ELF executable'],
  [/^424D/, 'BMP image'], [/^494433/, 'MP3 (ID3)'], [/^CAFEBABE/, 'Java class'],
  [/^D0CF11E0A1B11AE1/, 'OLE2 (legacy .doc/.xls)'], [/^CAFE/, 'AIM/LNK container']
];

/* ============ real EXIF + ZIP engines (local, testable) ============ */
/* JPEG EXIF: TIFF IFD0/ExifIFD/GPS walk → camera, date, settings, GPS */
NX.exifParse = function(buf){
  if(!(buf[0] === 0xFF && buf[1] === 0xD8)) return null;
  /* walk JPEG segments to find APP1 Exif */
  let p = 2;
  while(p + 4 < buf.length){
    if(buf[p] !== 0xFF) break;
    const marker = buf[p + 1];
    if(marker === 0xD8 || (marker >= 0xD0 && marker <= 0xD7) || marker === 0x01){ p += 2; continue; }
    if(marker === 0xDA) break; /* start of scan — no Exif after this */
    const segLen = (buf[p + 2] << 8) | buf[p + 3];
    if(marker === 0xE1){
      const sig = 'Exif\0\0';
      let ok = true;
      for(let i = 0; i < 6; i++) if(buf[p + 4 + i] !== sig.charCodeAt(i)) { ok = false; break; }
      if(ok){ return exifTiff(buf.subarray(p + 10, p + 2 + segLen)); }
    }
    p += 2 + segLen;
  }
  return null;

  function exifTiff(t){
    const le = t[0] === 0x49 && t[1] === 0x49; /* 'II' little-endian */
    if(!le && !(t[0] === 0x4D && t[1] === 0x4D)) return null;
    const rd16 = o => le ? t[o] | (t[o + 1] << 8) : (t[o] << 8) | t[o + 1];
    const rd32 = o => le ? (t[o] | (t[o + 1] << 8) | (t[o + 2] << 16) | (t[o + 3] << 24)) >>> 0
                         : ((t[o] << 24) | (t[o + 1] << 16) | (t[o + 2] << 8) | t[o + 3]) >>> 0;
    const TS = [0, 1, 1, 2, 4, 8, 1, 1, 4, 4, 8]; /* bytes per type */
    const out = {};
    function ascii(type, count, base){
      let s = '';
      for(let i = 0; i < count - 1 && base + i < t.length; i++){ const c = t[base + i]; if(c >= 32 && c < 127) s += String.fromCharCode(c); }
      return s.trim();
    }
    function rationals(base, count, signed){
      const res = [];
      for(let i = 0; i < count; i++){
        const num = rd32(base + i * 8), den = rd32(base + i * 8 + 4);
        res.push(den ? (signed ? (num | 0) / (den | 0) : num / den) : 0);
      }
      return res;
    }
    function shorts(base, count){ const r = []; for(let i = 0; i < count; i++) r.push(rd16(base + i * 2)); return r; }
    const tagNames = {
      0x010F:'Make', 0x0110:'Model', 0x0112:'Orientation', 0x0131:'Software', 0x0132:'DateTime',
      0x8769:'_exifIFD', 0x8825:'_gpsIFD', 0x829A:'ExposureTime', 0x829D:'FNumber', 0x8827:'ISO',
      0x9003:'DateTimeOriginal', 0x920A:'FocalLength', 0xA002:'PixelX', 0xA003:'PixelY',
      0xA001:'ColorSpace', 0x9004:'DateTimeDigitized', 0x9286:'Comment',
      0x0001:'GPSLatRef', 0x0002:'GPSLat', 0x0003:'GPSLonRef', 0x0004:'GPSLon',
    };
    /* IFD0 */
    let off = rd32(4);
    const n0 = rd16(off);
    for(let i = 0; i < n0; i++){
      const e = off + 2 + i * 12;
      const tag = rd16(e), type = rd16(e + 2), count = rd32(e + 4);
      const TSZ = TS[type] || 1, size = TSZ * count;
      const base = size <= 4 ? e + 8 : rd32(e + 8);
      const name = tagNames[tag];
      if(!name || name[0] === '_') continue;
      if(type === 2) out[name] = ascii(type, count, base);
      else if(type === 3) out[name] = shorts(base, count)[0];
      else if(type === 4) out[name] = rd32(base);
      else if(type === 5 || type === 10) out[name] = rationals(base, count, type === 10)[0];
      else if(type === 7 && count <= 64) out[name] = ascii(type, count, base);
    }
    /* nested IFDs */
    for(let i = 0; i < n0; i++){
      const e = off + 2 + i * 12;
      const tag = rd16(e), count = rd32(e + 4), type = rd16(e + 2);
      const TSZ = TS[type] || 1, size = TSZ * count;
      const base = size <= 4 ? e + 8 : rd32(e + 8);
      if(tag === 0x8769 || tag === 0x8825){
        const io = tag === 0x8769 ? rd32(e + 8) : rd32(e + 8);
        const nn = rd16(io);
        for(let j = 0; j < nn; j++){
          const e2 = io + 2 + j * 12;
          const tag2 = rd16(e2), type2 = rd16(e2 + 2), count2 = rd32(e2 + 4);
          const TSZ2 = TS[type2] || 1, size2 = TSZ2 * count2;
          const base2 = size2 <= 4 ? e2 + 8 : rd32(e2 + 8);
          const name = tagNames[tag2];
          if(!name || name[0] === '_') continue;
          if(type2 === 2) out[name] = ascii(type2, count2, base2);
          else if(type2 === 3) out[name] = shorts(base2, count2)[0];
          else if(type2 === 4) out[name] = rd32(base2);
          else if(type2 === 5 || type2 === 10){ const rr = rationals(base2, count2, type2 === 10); out[name] = count2 > 1 ? rr : rr[0]; }
        }
      }
    }
    /* GPS → decimal degrees + map link */
    if(out.GPSLat && out.GPSLon && Array.isArray(out.GPSLat) && out.GPSLat.length === 3){
      const dec = d => d[0] + d[1] / 60 + d[2] / 3600;
      out._lat = (out.GPSLatRef === 'S' ? -1 : 1) * dec(out.GPSLat);
      out._lon = (out.GPSLonRef === 'W' ? -1 : 1) * dec(out.GPSLon);
      out._map = `https://www.google.com/maps?q=${out._lat.toFixed(6)},${out._lon.toFixed(6)}`;
    }
    return Object.keys(out).length ? out : null;
  }
};

/* ZIP / Office central directory: EOCD scan → entries, compression, encryption flag */
NX.zipList = function(buf){
  /* find EOCD (0x06054b50) from the end — comment can be up to 64 KB */
  let eocd = -1;
  for(let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 65536); i--){
    if(buf[i] === 0x50 && buf[i + 1] === 0x4B && buf[i + 2] === 0x05 && buf[i + 3] === 0x06){ eocd = i; break; }
  }
  if(eocd < 0) return null;
  const rd16 = o => buf[o] | (buf[o + 1] << 8);
  const rd32 = o => (buf[o] | (buf[o + 1] << 8) | (buf[o + 2] << 16) | (buf[o + 3] << 24)) >>> 0;
  const total = rd16(eocd + 10), cdSize = rd32(eocd + 12), cdOff = rd32(eocd + 16);
  const entries = [];
  let p = cdOff;
  for(let i = 0; i < total && p + 46 <= buf.length; i++){
    if(!(buf[p] === 0x50 && buf[p + 1] === 0x4B && buf[p + 2] === 0x01 && buf[p + 3] === 0x02)) break;
    const flags = rd16(p + 8), method = rd16(p + 10), crc = rd32(p + 16);
    const cSize = rd32(p + 20), uSize = rd32(p + 24);
    const nLen = rd16(p + 28), eLen = rd16(p + 30), cLen = rd16(p + 32);
    let name = '';
    for(let j = 0; j < nLen; j++) name += String.fromCharCode(buf[p + 46 + j]);
    entries.push({ name, flags, encrypted: !!(flags & 1), method, methodStr: method === 0 ? 'stored' : method === 8 ? 'deflate' : method === 12 ? 'bzip2' : method === 14 ? 'lzma' : 'other(' + method + ')', cSize, uSize, crc: crc.toString(16).padStart(8, '0') });
    p += 46 + nLen + eLen + cLen;
  }
  return { total, listed: entries.length, entries };
};

/* ============ ForensicsLab ============ */
function mountForensics(body){
  let buf = null, fileName = '';
  const file = el('input',{type:'file'});
  const info = el('div',{class:'kv'});
  const hex = el('div',{class:'hexdump', style:'max-height:260px;min-height:200px'});
  const pages = el('div',{class:'row', style:'justify-content:center;gap:4px;flex-wrap:wrap'});
  const stringsBox = el('div',{class:'console', style:'max-height:170px'});
  const entBox = el('div',{});
  const rowsOut = el('div',{class:'app full', style:'display:none;flex-direction:column'});

  const hexH = b => ('0'+b.toString(16)).slice(-2);
  function rowFn(k){ return el('div',{class:'k'},k); }
  function rowV(v){ return el('div',{class:'v', html:String(v)}); }

  file.addEventListener('change', async () => {
    const f = file.files[0]; if(!f) return;
    buf = new Uint8Array(await f.arrayBuffer());
    fileName = f.name;
    let head = '';
    for(let i=0;i<Math.min(16,buf.length);i++) head += hexH(buf[i]);
    const magicGuess = (MAGIC.find(([re])=>re.test(head.toUpperCase()))||[,'unknown'])[1];
    info.innerHTML='';
    info.appendChild(rowFn('name'));  info.appendChild(rowV(esc(f.name)));
    info.appendChild(rowFn('size'));  info.appendChild(rowV(fmtBytes(buf.length)));
    info.appendChild(rowFn('magic')); info.appendChild(rowV(`<b>${magicGuess}</b> — ${head}`));
    info.appendChild(rowFn('SHA-256')); info.appendChild(rowV(NX.hexBuf(await NX.sha256Buf(buf.slice(0,5_000_000)))));
    let H=0; const fr=new Array(256).fill(0); for(const b of buf) fr[b]++;
    for(const n of fr){ if(n){ const p=n/buf.length; H-=p*Math.log2(p); } }
    info.appendChild(rowFn('entropy'));
    info.appendChild(rowV(H.toFixed(3)+' bits/byte '+ (H>7.3?'<span class="tag warn">likely compressed/encrypted</span>':'<span class="tag ok">normal data</span>')));
    renderHex();
    renderStrings();
    renderEntropyChart();
    renderMeta(magicGuess);
    rowsOut.style.display='flex';
    NX.ach.unlock('forensics');
    NX.addArtifact('forensics', {name:f.name, size:buf.length, magic:magicGuess});
  });

  /* EXIF / ZIP deep-parse card (real parsers above) */
  const metaCard = el('div',{class:'card full', style:'display:none'});
  function renderMeta(magicGuess){
    metaCard.innerHTML=''; metaCard.style.display='none';
    const rows = [];
    if(buf[0] === 0xFF && buf[1] === 0xD8){
      try{
        const ex = NX.exifParse(buf);
        if(ex){
          rows.push(['JPEG EXIF', '<span class="tag ok">real metadata — parsed from the file\'s APP1/TIFF IFDs</span>']);
          for(const k of ['Make','Model','Software','DateTime','DateTimeOriginal','Orientation','ISO','ExposureTime','FNumber','FocalLength','PixelX','PixelY']){
            if(ex[k] !== undefined){
              let v = ex[k];
              if(k === 'ExposureTime' && typeof v === 'number') v = v < 1 ? '1/' + Math.round(1 / v) + ' s' : v + ' s';
              if(k === 'FNumber' && typeof v === 'number') v = 'f/' + v.toFixed(1);
              if(k === 'Orientation'){ v = ['','top-left','top-right','bottom-right','bottom-left','left-top','right-top','right-bottom','left-bottom'][v] || v; }
              rows.push([k, esc(String(v))]);
            }
          }
          if(ex._map){
            rows.push(['GPS', `<b>${ex._lat.toFixed(6)}, ${ex._lon.toFixed(6)}</b> — <a href="${ex._map}" target="_blank" rel="noopener">open in map</a>`]);
          } else {
            rows.push(['GPS', '<span class="dim">no GPS tags in this file</span>']);
          }
        } else {
          rows.push(['JPEG EXIF', '<span class="dim">no EXIF APP1 segment — stripped or camera-less JPEG</span>']);
        }
      }catch(e){ rows.push(['JPEG EXIF', '<span class="tag warn">parse stopped: ' + esc(e.message) + '</span>']); }
    }
    if(magicGuess.includes('ZIP / Office') || (buf[0] === 0x50 && buf[1] === 0x4B)){
      try{
        const z = NX.zipList(buf);
        if(z){
          rows.push(['ZIP central directory', `<span class="tag ok">${z.listed}/${z.total} entries listed</span>`]);
          for(const en of z.entries.slice(0, 40)){
            rows.push([esc(en.name), `${en.methodStr} · ${fmtBytes(en.uSize)} → ${fmtBytes(en.cSize)} · crc ${en.crc}` +
              (en.encrypted ? ' <span class="tag warn">ENCRYPTED (flag 0x1)</span>' : '')]);
          }
          if(z.entries.length > 40) rows.push(['…', (z.entries.length - 40) + ' more entries']);
        } else {
          rows.push(['ZIP central directory', '<span class="tag warn">EOCD not found — truncated or self-extracting</span>']);
        }
      }catch(e){ rows.push(['ZIP', '<span class="tag warn">parse stopped: ' + esc(e.message) + '</span>']); }
    }
    if(!rows.length) return;
    metaCard.style.display='block';
    metaCard.appendChild(el('h3',{html:'deep metadata (real parsers — EXIF / ZIP central directory)'}));
    const kv = el('div',{class:'kv'});
    for(const [k, v] of rows){ kv.appendChild(el('div',{class:'k'},k)); kv.appendChild(el('div',{class:'v', html:String(v)})); }
    metaCard.appendChild(kv);
  }

  const PAGE = 256;
  function renderHex(page=0){
    if(!buf) return;
    const start = page*PAGE, end = Math.min(start+PAGE, buf.length);
    let out = '';
    for(let off=0; off<end-start; off+=16){
      const addr = start+off; let bytes='', tail='';
      for(let j=0;j<16;j++){
        const b = buf[addr+j];
        bytes += b===undefined ? '   ' : hexH(b)+' ';
        tail += b!==undefined && b>=32 && b<127 ? String.fromCharCode(b) : '.';
      }
      out += `<span class="hx-addr">${addr.toString(16).padStart(8,'0')}  </span>${bytes}<span class="hx-ascii"> ${esc(tail)}</span>\n`;
    }
    hex.innerHTML = out;
    pages.innerHTML='';
    const nPages = Math.min(24, Math.ceil(buf.length/PAGE));
    for(let i=0;i<nPages;i++){
      const b = el('button',{class:'btn sm'+(i===page?' primary':''), onclick:()=>renderHex(i)}, String(i+1));
      pages.appendChild(b);
    }
  }
  function renderStrings(){
    if(!buf) return;
    let cur='', res=[];
    for(const b of buf){
      if(b>=32 && b<127) cur += String.fromCharCode(b);
      else { if(cur.length>=6) res.push(cur); cur=''; }
    }
    if(cur.length>=6) res.push(cur);
    stringsBox.innerHTML='';
    stringsBox.appendChild(el('div',{class:'c-dim'}, `${res.length} ascii strings ≥ 6 chars (first 140):`));
    res.slice(0,140).forEach(s => stringsBox.appendChild(el('div',{}, esc(s.slice(0,120)))));
  }
  function renderEntropyChart(){
    if(!buf) return;
    const blocks = Math.ceil(buf.length/4096);
    const Hs = [];
    for(let b=0;b<blocks;b++){
      const fr = new Array(256).fill(0); let cnt=0;
      for(let i=b*4096;i<b*4096+4096;i++){ if(i<buf.length){ fr[buf[i]]++; cnt++; } }
      let h=0; for(const n of fr){ if(n){ const p=n/cnt; h-=p*Math.log2(p); } }
      Hs.push(h);
    }
    entBox.innerHTML='';
    const maxH=Math.max(...Hs,0.001);
    entBox.appendChild(el('div',{class:'mini-list'}, Hs.slice(0,64).map((h,i)=>
      el('div',{class:'freq-bar'},
        el('span',{class:'dim'}, '#'+i),
        el('div',{class:'fb-track'}, el('div',{class:'fb-fill', style:`width:${(h/maxH*100)|0}%; background:${h>7.3?'linear-gradient(90deg,#ef4444,#ef4444)':'linear-gradient(90deg,#00b4ff,#00ff66)'}`})),
        el('span',{class:'fb-n'}, h.toFixed(1))))));
  }
  body.appendChild(el('div',{class:'app'},
    el('div',{class:'card'},
      el('h3',{html:'🔬 ForensicsLab — local file analysis'}),
      el('div',{class:'row'}, file, el('span',{class:'dim'},'everything is computed locally — nothing leaves the page')),
      info),
    rowsOut,
    el('div',{class:'grid2 full', style:'display:none'},
      el('div',{class:'row'}))));
  rowsOut.appendChild(el('div',{class:'card'},
    el('h3',{html:'hex view'}),
    hex, pages));
  rowsOut.appendChild(el('div',{class:'grid2 full'},
    el('div',{class:'card'}, el('h3',{html:'strings'}), stringsBox),
    el('div',{class:'card'}, el('h3',{html:'entropy map per 4KB'}), entBox)));
  rowsOut.appendChild(metaCard);
}

/* ============ LogSentry ============ */
function mountLog(body){
  const txt = el('textarea',{rows:7, style:'font-size:11.5px'});
  const out = el('div',{class:'app full', style:'flex-direction:column'});
  function analyze(){
    const logs = txt.value.split(/\n+/).filter(Boolean);
    if(!logs.length) return NX.toast('LogSentry','paste log lines first','warn');
    const ipRe = /(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})/g;
    const reqRe = /"(?:GET|POST|PUT|DELETE|HEAD) (\S+)[^"]*" (\d{3})/;
    const ips = {}, paths = {}, statuses = {}, brute = {};
    for(const l of logs){
      const found = l.match(ipRe) || [];
      for(const ip of found) ips[ip] = (ips[ip]||0)+1;
      const s = l.match(reqRe);
      if(s){
        paths[s[1]] = (paths[s[1]]||0)+1;
        statuses[s[2]] = (statuses[s[2]]||0)+1;
        const ip = found[0];
        if(ip) brute[ip] = (brute[ip]||0) + (s[2][0]==='4'||s[2][0]==='5' ? 1 : 0);
      }
    }
    const topIps = Object.entries(ips).sort((a,b)=>b[1]-a[1]).slice(0,7);
    const maxIp = topIps[0]?.[1]||1;
    const su = Object.entries(statuses).sort((a,b)=>b[1]-a[1]);
    const attackers = Object.entries(brute).filter(([,n])=>n>=5).sort((a,b)=>b[1]-a[1]);
    const sensitive = Object.keys(paths).filter(p => /admin|wp-login|\.env|\.git|backup|config/i.test(p));
    out.innerHTML='';
    out.appendChild(el('div',{class:'grid3'},
      el('div',{class:'bigstat'}, el('div',{class:'n'},logs.length), el('div',{class:'l'},'lines')),
      el('div',{class:'bigstat'}, el('div',{class:'n'},Object.keys(ips).length), el('div',{class:'l'},'unique IPs')),
      el('div',{class:'bigstat'}, el('div',{class:'n'},Object.keys(paths).length), el('div',{class:'l'},'endpoints'))));
    out.appendChild(el('div',{class:'grid2'},
      el('div',{class:'card'}, el('h3',{html:'top sources'}),
        topIps.map(([ip,n])=>el('div',{class:'freq-bar'}, el('span',{class:'mono'},esc(ip)),
          el('div',{class:'fb-track'}, el('div',{class:'fb-fill', style:`width:${(n/maxIp*100)|0}%`})),
          el('span',{class:'fb-n'},n)))),
      el('div',{class:'card'}, el('h3',{html:'status mix'}),
        su.map(([st,n])=>el('div',{class:'mini-item'}, el('b',{class:'mono'},st),
          el('span',{class:'dim'}, n+' hits'),
          el('span',{class:'sev '+(st[0]==='5'?'crit':st[0]==='4'?'med':'low')},
            st[0]==='5'?'SERVER':st[0]==='4'?'CLIENT':'OK'))))));
    out.appendChild(el('div',{class:'card', style:'margin-top:12px'},
      el('h3',{html:'🚨 anomaly report'}),
      attackers.length ? attackers.map(([ip,n])=>el('div',{class:'mini-item', style:'margin-bottom:5px'},
        el('span',{class:'m-ic'},'📌'),
        el('div',{}, el('b',{class:'mono'},esc(ip)),
          el('div',{class:'dim'}, `${n} failed/error responses from this IP`)),
        el('span',{class:'sev crit'},'BRUTE-PATTERN')))
        : el('div',{class:'dim'},'no brute-force pattern above threshold (5+ errors/IP)')));
    if(sensitive.length)
      out.appendChild(el('div',{class:'card'},
        el('h3',{html:'🎯 sensitive paths touched'}),
        sensitive.map(p=>el('div',{class:'mini-item'},
          el('span',{class:'m-ic'},'⚠️'), el('span',{class:'mono'},esc(p)))),
        el('div',{class:'row', style:'margin-top:8px'},
          el('button',{class:'btn sm', onclick:()=>NX.open('wordlist')},'📜 fuzz further with WordlistSmith'))));
    NX.addArtifact('logx', {ips: Object.keys(ips).length, attackers: attackers.length});
  }
  body.appendChild(el('div',{class:'app'},
    el('div',{class:'card'},
      el('h3',{html:'🧢 LogSentry — Apache/nginx/ssh log analysis'}),
      el('div',{class:'row'},
        el('button',{class:'btn primary', onclick:analyze},'🔍 ANALYZE'),
        NX.btnCopy(()=>txt.value,'copy input'),
        el('button',{class:'btn', onclick:()=>{ txt.value = SAMPLE_LOGS; }},'load sample')),
      txt),
    out));
}

const SAMPLE_LOGS =
`192.168.1.44 - - [11/Oct/2026:03:12:01 +0000] "GET /admin HTTP/1.1" 403 210
192.168.1.44 - - [11/Oct/2026:03:12:02 +0000] "GET /wp-login.php HTTP/1.1" 401 500
192.168.1.44 - - [11/Oct/2026:03:12:03 +0000] "GET /wp-login.php HTTP/1.1" 401 500
10.0.0.7 - - [11/Oct/2026:03:14:09 +0000] "POST /api/login HTTP/1.1" 401 92
10.0.0.7 - - [11/Oct/2026:03:14:10 +0000] "POST /api/login HTTP/1.1" 401 92
10.0.0.7 - - [11/Oct/2026:03:14:11 +0000] "POST /api/login HTTP/1.1" 200 92
192.168.1.44 - - [11/Oct/2026:03:12:04 +0000] "GET /.env HTTP/1.1" 404 210
192.168.1.44 - - [11/Oct/2026:03:12:05 +0000] "GET /.git/config HTTP/1.1" 404 210
203.0.113.9 - - [11/Oct/2026:03:20:51 +0000] "GET / HTTP/1.1" 200 5123
203.0.113.9 - - [11/Oct/2026:03:20:52 +0000] "GET /backup HTTP/1.1" 301 512
203.0.113.9 - - [11/Oct/2026:03:20:53 +0000] "GET /backup HTTP/1.1" 200 5123
203.0.113.9 - - [11/Oct/2026:03:20:55 +0000] "GET /panel HTTP/1.1" 404 512`;

/* ============ PacketDeck ============ */
const nxIP2n = ip => {
  const m = String(ip).match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if(!m) return 0;
  const [a,b,c,d] = m.slice(1).map(Number);
  return (a<<24|b<<16|c<<8|d)>>>0;
};
const nxChecksum = (bytes, off, len) => {
  let s = 0;
  for(let i=0;i<len;i+=2){
    const hi = bytes[off+i]; const lo = i+1<len ? bytes[off+i+1] : 0;
    s = (s + (hi<<8|lo)) & 0xFFFF;
  }
  while(s >> 16) s = (s & 0xFFFF) + (s >> 16);
  return (~s) & 0xFFFF;
};
function ethFrame(p){
  const payload = p.payload ? new TextEncoder().encode(p.payload) : new Uint8Array(0);
  const l4 = p.proto==='UDP' ? 8 : 20;
  const l3full = 20 + l4 + payload.length;
  const frame = new Uint8Array(14 + l3full);
  const f = new DataView(frame.buffer);
  f.setUint16(12, 0x0800);
  const i = 14;
  f.setUint8(i, 0x45); f.setUint16(i+2, l3full);
  f.setUint16(i+4, (p.id||Math.floor(Math.random()*60000)));
  f.setUint16(i+6, 0x4000); f.setUint8(i+8, 64);
  f.setUint8(i+9, p.proto==='UDP' ? 17 : 6);
  f.setUint32(i+12, nxIP2n(p.src)); f.setUint32(i+16, nxIP2n(p.dst));
  f.setUint16(i+10, nxChecksum(frame, i, 20));
  const j = i+20;
  f.setUint16(j, p.sport); f.setUint16(j+2, p.dport);
  if(p.proto==='UDP'){ f.setUint16(j+4, 8+payload.length); }
  else {
    f.setUint32(j+4, p.seq || Math.floor(Math.random()*100000));
    f.setUint32(j+8, p.ack || 0);
    f.setUint16(j+12, (5<<12) | (p.flags ?? 0x18));
    f.setUint16(j+14, 64240);
  }
  frame.set(payload, 14+20+l4);
  return frame;
}
function buildPcap(packets){
  const gh = new DataView(new ArrayBuffer(24));
  gh.setUint32(0, 0xa1b2c3d4, true);
  gh.setUint16(4, 2, true); gh.setUint16(6, 4, true);
  gh.setUint32(16, 65535, true); gh.setUint32(20, 1, true); /* snaplen, linktype Ethernet */
  const frames = packets.map(ethFrame);
  const total = 24 + frames.reduce((a,f)=>a+16+f.length, 0);
  const out = new Uint8Array(total);
  out.set(new Uint8Array(gh.buffer), 0);
  let off = 24;
  const t0 = Math.floor(Date.now()/1000) - 10;
  packets.forEach((p,i) => {
    const f = frames[i];
    const rec = new DataView(new ArrayBuffer(16));
    const dt = p.dt || i*0.12;
    rec.setUint32(0, t0 + Math.floor(dt), true);
    rec.setUint32(4, Math.floor((dt%1)*1e6), true);
    rec.setUint32(8, f.length, true);
    rec.setUint32(12, f.length, true);
    out.set(new Uint8Array(rec.buffer), off); off += 16;
    out.set(f, off); off += f.length;
  });
  return out;
}

/* ============ REAL pcap import (v2.4, LE+BE, micro & nano) ============ */
const nxAscii = (u8, off, end) => {
  let s = '';
  for(let i = off; i < end && i < u8.length; i++){
    const b = u8[i];
    s += (b === 13 || b === 10 || b === 9 || (b >= 32 && b < 127)) ? String.fromCharCode(b) : '.';
  }
  return s;
};
const nxIpStr = (u8, o) => u8[o] + '.' + u8[o + 1] + '.' + u8[o + 2] + '.' + u8[o + 3];

/* dissect one Ethernet frame → PacketDeck packet shape */
function nxDissectFrame(u8, off, len, tsAbs){
  const f = u8.subarray(off, Math.min(off + len, u8.length));
  const withRaw = o => { o.raw = f; return o; };
  if(f.length < 14) return withRaw({ name:'truncated frame', protoTag:'eth', src:'?', dst:'?', sport:0, dport:0, proto:'ETH', payload:'' });
  let et = (f[12] << 8) | f[13], l3 = 14;
  if(et === 0x8100 && f.length >= 18){ et = (f[16] << 8) | f[17]; l3 = 18; } /* VLAN tag */
  if(et !== 0x0800) return withRaw({ name:'non-IPv4 frame (ethertype 0x' + et.toString(16) + ')', protoTag:'eth', src:'—', dst:'—', sport:0, dport:0, proto:'ETH', payload: nxAscii(f, 0, Math.min(f.length, 64)) });
  if(f.length < l3 + 20 || (f[l3] >> 4) !== 4) return withRaw({ name:'bad IPv4 header', protoTag:'ip', src:'?', dst:'?', sport:0, dport:0, proto:'IP', payload:'' });
  const ihl = (f[l3] & 15) * 4;
  const totalLen = ((f[l3 + 2] << 8) | f[l3 + 3]);
  const proto = f[l3 + 9];
  const src = nxIpStr(f, l3 + 12), dst = nxIpStr(f, l3 + 16);
  const l4 = l3 + ihl, l3end = Math.min(l3 + Math.max(totalLen, ihl), f.length);
  const base = { src, dst, proto: proto === 17 ? 'UDP' : proto === 6 ? 'TCP' : proto === 1 ? 'ICMP' : 'IP(' + proto + ')' };
  if(proto === 17 && f.length >= l4 + 8){
    const sport = (f[l4] << 8) | f[l4 + 1], dport = (f[l4 + 2] << 8) | f[l4 + 3];
    const ulen = ((f[l4 + 4] << 8) | f[l4 + 5]) || (l3end - l4);
    return withRaw(nxDissectL7(Object.assign(base, { sport, dport }), f, l4 + 8, Math.min(l4 + Math.max(ulen - 8, 0), l3end), tsAbs));
  }
  if(proto === 6 && f.length >= l4 + 20){
    const sport = (f[l4] << 8) | f[l4 + 1], dport = (f[l4 + 2] << 8) | f[l4 + 3];
    const doff = (f[l4 + 12] >> 4) * 4;
    const flags = f[l4 + 13];
    let name = 'TCP ' + (flags & 0x02 ? (flags & 0x10 ? 'SYN·ACK' : 'SYN') : flags & 0x04 ? 'RST' : flags & 0x10 ? 'PSH·ACK' : 'ACK');
    return withRaw(Object.assign(nxDissectL7(Object.assign(base, { sport, dport, _flags: flags, _name: name }), f, l4 + doff, l3end, tsAbs), {}));
  }
  return withRaw(Object.assign(base, { sport: 0, dport: 0, name: base.proto + ' datagram', protoTag: 'ip', payload: nxAscii(f, l4, l3end) }));
}
/* port/protocol-aware L7 tagging + cleartext credential extraction */
const NX_HTTP_METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'HEAD', 'OPTIONS', 'PATCH'];
function nxDissectL7(p, f, payOff, payEnd, tsAbs){
  const pl = nxAscii(f, payOff, payEnd);
  const head = pl.slice(0, 64);
  const sp = p.sport, dp = p.dport;
  p.payload = pl;
  p.tsAbs = tsAbs;
  if(sp === 53 || dp === 53){
    p.protoTag = 'dns';
    p.name = dp === 53 ? 'DNS query' : 'DNS response';
    try{ p.name += ' — ' + nxDnsName(f, payOff + 12, payEnd); }catch(e){}
    return p;
  }
  if(sp === 443 || dp === 443){
    p.protoTag = 'tls';
    const ct = f[payOff] || 0;
    p.name = ct === 0x16 ? 'TLS handshake' : ct === 0x17 ? 'TLS app data (ENCRYPTED)' : p._name || 'TLS';
    return p;
  }
  if(NX_HTTP_METHODS.some(m => head.startsWith(m + ' '))){
    p.protoTag = 'http';
    p.name = 'HTTP ' + head.split('\r')[0].split(' ').slice(0, 2).join(' ');
    const bodyAt = pl.indexOf('\r\n\r\n');
    if(p.name.startsWith('HTTP POST') && bodyAt > 0){
      const body = pl.slice(bodyAt + 4);
      const creds = body.split('&').map(kv => kv.split('=')).filter(kv => /user|usr|login|name|pass|pwd|email/i.test(kv[0]) && kv[1]);
      if(creds.length){
        p.creds = creds.map(kv => kv[0] + '=' + kv.slice(1).join('=')).join(', ');
        p.name += '  ⚠ CREDS: ' + p.creds;
      }
    }
    return p;
  }
  if(head.startsWith('HTTP/')){
    p.protoTag = 'http';
    p.name = 'HTTP ' + head.split('\r')[0];
    return p;
  }
  p.protoTag = p.proto === 'UDP' ? 'udp' : 'tcp';
  if(!p.name) p.name = p.proto + ' ' + sp + ' → ' + dp;
  return p;
}
/* DNS name from offset (labels + compression-tolerant first pass) */
function nxDnsName(f, off, end){
  let s = '';
  for(let i = off; i < end && f[i] !== 0; ){
    const L = f[i];
    if((L & 0xC0) === 0xC0) break; /* pointer — name follows elsewhere; fine for display */
    if(L > 63) break;
    for(let j = 1; j <= L; j++) s += String.fromCharCode(f[i + j]);
    s += '.'; i += L + 1;
  }
  return s.replace(/\.$/, '');
}
/* full pcap file parser → array of PacketDeck packets */
NX.pcapParse = function(u8){
  if(u8.length < 24) throw new Error('file too small for a pcap file (24-byte global header minimum)');
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const magic = dv.getUint32(0, false);
  let le = false, nano = false;
  if(magic === 0xa1b2c3d4){ le = false; }
  else if(magic === 0xd4c3b2a1){ le = true; }
  else if(magic === 0xa1b23c4d){ le = false; nano = true; }
  else if(magic === 0x4d3cb2a1){ le = true; nano = true; }
  else if(u8[0] === 0x0a && String.fromCharCode(...u8.subarray(0, 4)) === '\n\r\n') throw new Error('pcapng detected — pcapng import not supported yet; export as classic pcap');
  else throw new Error('not a pcap file (magic 0x' + magic.toString(16) + ')');
  const linkType = dv.getUint32(20, le);
  if(linkType !== 1) throw new Error('link layer ' + linkType + ' not supported (need 1 = Ethernet)');
  const pkts = [];
  let off = 24, firstTs = null, i = 0;
  while(off + 16 <= u8.length){
    const tsSec = dv.getUint32(off, le);
    const tsFrac = dv.getUint32(off + 4, le);
    const incl = dv.getUint32(off + 8, le);
    if(incl > 262144) throw new Error('corrupt record ' + i + ': length ' + incl + ' beyond snaplen sanity');
    if(off + 16 + incl > u8.length) break; /* truncated capture — keep what we have */
    const tsAbs = tsSec + tsFrac / (nano ? 1e9 : 1e6);
    if(firstTs === null) firstTs = tsAbs;
    const p = nxDissectFrame(u8, off + 16, incl, tsAbs);
    p.dt = (tsAbs - firstTs).toFixed(3);
    p.wire = incl;
    pkts.push(p);
    off += 16 + incl; i++;
  }
  if(!pkts.length) throw new Error('no packet records decoded');
  return pkts;
};
/* group TCP packets into bidirectional streams for Follow-TCP-Stream */
NX.pcapStreams = function(pkts){
  const streams = [];
  const map = new Map();
  for(const p of pkts){
    if(p.proto !== 'TCP') continue;
    const a = p.src + ':' + p.sport, b = p.dst + ':' + p.dport;
    const key = [a, b].sort().join('↔');
    if(!map.has(key)){ map.set(key, { key, pkts: [] }); streams.push(map.get(key)); }
    map.get(key).pkts.push(p);
  }
  return streams;
};

function mountPcap(body){
  const hostIn = el('input',{type:'text', value:'192.168.1.13', style:'width:150px'});
  const tgtIn = el('input',{type:'text', value:'93.184.216.34', style:'width:150px'});
  const kinds = el('select',{style:'width:190px'},
    el('option',{value:'mix'},'TCP + HTTP + DNS mix'),
    el('option',{value:'tcp'},'pure TCP session'),
    el('option',{value:'dns'},'DNS only'),
    el('option',{value:'https'},'HTTPS/TLS-ish'));
  const nIn = el('input',{type:'number', value:40, min:4, max:300, style:'width:90px'});
  let packets = [];
  const list = el('div',{class:'console', style:'min-height:230px'});
  const detail = el('div',{class:'card'}, el('div',{class:'dim'},'← click a packet row to decode layers & see the raw frame hex'));
  const statsRow = el('div',{class:'row', style:'gap:20px'});
  const filterIn = el('input',{type:'text', placeholder:'filter: dns | http | tcp | 443 …', style:'flex:1'});
  /* ---- REAL pcap import ---- */
  const impFile = el('input',{type:'file', accept:'.pcap,.cap,.bin,.dmp,.dump', style:'display:none'});
  const impStatus = el('div',{class:'dim', style:'flex:1'});
  const streamSel = el('select',{style:'flex:1'});
  const streamBox = el('div',{class:'console', style:'max-height:320px'});
  const streamCard = el('div',{class:'card full', style:'display:none'},
    el('h3',{html:'🔗 Follow TCP Stream'}),
    el('div',{class:'row', style:'flex-wrap:wrap'}, streamSel,
      el('button',{class:'btn sm', onclick:()=>{ streamCard.style.display='none'; }},'✕ close')),
    streamBox);
  impFile.addEventListener('change', async () => {
    const f = impFile.files[0]; if(!f) return;
    impStatus.textContent = '⏳ parsing ' + f.name + '…';
    try{
      const u8 = new Uint8Array(await f.arrayBuffer());
      const ps = NX.pcapParse(u8);
      packets = ps;
      filterIn.value = '';
      render();
      const protos = {};
      for(const p of ps) protos[p.protoTag] = (protos[p.protoTag]||0)+1;
      const httpCreds = ps.filter(p => p.creds).map(p => p.creds);
      impStatus.innerHTML = `<span class="ok">✅ imported</span> <b>${esc(f.name)}</b> — ${ps.length} frames · ${Object.entries(protos).map(([k,v])=>k+':'+v).join(' ')}` +
        (httpCreds.length ? `<br>⚠ cleartext credentials in capture: <b>${esc(httpCreds.join(' · '))}</b>` : '');
      /* streams */
      const streams = NX.pcapStreams(ps);
      streamSel.innerHTML='';
      streams.forEach((st,i) => streamSel.appendChild(el('option',{value:i},`#${i+1}  ${st.key}  (${st.pkts.length} pkts)`)));
      streamSel.onchange = () => showStream(streams[+streamSel.value]);
      if(streams.length){ streamCard.style.display='flex'; showStream(streams[0]); }
      NX.toast('PacketDeck', `Imported real capture: ${ps.length} frames from ${esc(f.name)} (${Object.keys(protos).join(', ')})`,'ok');
      NX.ach.unlock('pcapmaster');
      NX.addArtifact('pcap-import', { name:f.name, frames:ps.length, protos:protos });
    }catch(e){
      impStatus.innerHTML = `<span class="c-warn">❌ import failed:</span> ${esc(e.message)} — PacketDeck parses classic libpcap v2.4 (Ethernet). Try exporting from Wireshark as <b>pcap</b>, not pcapng.`;
    }
  });
  function showStream(st){
    streamBox.innerHTML='';
    if(!st) return;
    const first = st.pkts[0];
    const cA = first.src + ':' + first.sport, cB = first.dst + ':' + first.dport;
    let shown = 0;
    for(const p of st.pkts){
      if(!p.payload) continue;
      const dir = (p.src + ':' + p.sport) === cA ? '[C → S]' : '[S → C]';
      const cls = dir === '[C → S]' ? 'c-ok' : 'c-dim';
      const lines = p.payload.split('\n').filter(x => x.trim());
      for(const ln of lines){
        if(shown++ > 400){ streamBox.appendChild(el('div',{class:'c-warn'},'… stream truncated (400 lines shown)')); return; }
        streamBox.appendChild(el('div',{class:cls, html:esc(dir + ' ' + ln.slice(0, 200))}));
      }
    }
    if(!shown) streamBox.appendChild(el('div',{class:'dim'},'(no payload bytes in this stream — handshake/teardown only)'));
  }


  function gen(){
    packets = [];
    const src = hostIn.value, dst = tgtIn.value, kind = kinds.value, n = clamp(+nIn.value,4,300);
    const names = ['analytics.seed.io','cdn.example.org','mail.google.com','telemetry.dev','fonts.nx'];
    const push = p => packets.push(p);
    for(let i=0;i<n;i++){
      const dt = (i*0.12).toFixed(3);
      if(kind==='dns' || (i%7===0 && kind==='mix')){
        push({dt, src, dst, sport:40000+i, dport:53, proto:'UDP',
          payload:`name=${names[i%names.length]}`, name:`DNS query ${names[i%names.length]}`, protoTag:'dns'});
      } else if(kind!=='dns' && i%3===1){
        push({dt, src, dst, sport:44210+i, dport:80,
          payload:`GET / HTTP/1.1\r\nHost: ${names[i%names.length]}`, name:'HTTP GET', protoTag:'http'});
      } else {
        push({dt, src, dst, sport:44200+i, dport:443,
          payload:'', name: kind==='https' ? (i%2?'TLS ClientHello':'TLS ServerHello') : (i%4===0?'SYN':'PSH · ACK'), protoTag: kind==='https'?'tls':'tcp'});
      }
    }
    render();
  }

  function render(){
    const q = filterIn.value.trim().toLowerCase();
    list.innerHTML='';
    const counts = {};
    for(const p of packets) counts[p.protoTag||'tcp'] = (counts[p.protoTag||'tcp']||0)+1;
    statsRow.innerHTML='';
    statsRow.appendChild(el('div',{class:'bigstat'}, el('div',{class:'n'},packets.length), el('div',{class:'l'},'frames')));
    for(const [k,v] of Object.entries(counts))
      statsRow.appendChild(el('div',{class:'bigstat'}, el('div',{class:'n'},v), el('div',{class:'l'},k)));
    packets.filter(p => !q || (p.protoTag||'tcp').includes(q) || String(p.dport||'').includes(q))
      .slice(0,220)
      .forEach((p,i) => {
        list.appendChild(el('div',{class:'pkt-row', onclick:()=>showDetail({...p})},
          el('span',{class:'p-no'},String(i+1).padStart(4)),
          el('span',{class:'p-time'},(+p.dt).toFixed(3)+'s'),
          el('span',{class:'p-src'},esc(p.src)),
          el('span',{class:'p-proto'},p.proto),
          el('span',{class:'p-dst'},`${esc(p.dst)}:${p.dport}`),
          el('span',{class:'p-len'},(14+20+(p.proto==='UDP'?8:20)+(p.payload?encBytes(p.payload).length:0))+'B'),
          el('span',{class:'p-info'},p.name||'')));
      });
  }

  function showDetail(p){
    detail.innerHTML='';
    /* honor real captured bytes when the packet came from an imported .pcap */
    const frame = (p.raw && p.raw.length) ? p.raw : ethFrame(p);
    const realBytes = !!(p.raw && p.raw.length);
    let hx='';
    for(let i=0;i<frame.length;i+=16){
      hx += i.toString(16).padStart(4,'0')+'  ';
      for(let j=0;j<16;j++) hx += (i+j<frame.length ? ('0'+frame[i+j].toString(16)).slice(-2)+' ' : '   ');
      for(let j=0;j<16 && i+j<frame.length;j++){ const c=frame[i+j];
        hx += c>=32&&c<127 ? String.fromCharCode(c) : '.'; }
      hx += '\n';
    }
    detail.appendChild(el('h3',{html:`📡 frame — ${esc(p.name||'')} (${p.prototag||p.protoTag||p.proto})`}));
    detail.appendChild(el('div',{class:'hexdump'}, hx));
    detail.appendChild(el('div',{class:'dim'}, realBytes
      ? `hexdump above = the ACTUAL captured frame bytes from the imported .pcap (${frame.length} B on wire) — not a rebuild`
      : `hexdump above = rebuilt frame from the capture builder (${frame.length} B)`));
    let ethRow = 'multicast-ish MAC pair · ethertype 0x0800 (IPv4)';
    if(realBytes){
      const mac = o => [...frame.slice(o, o + 6)].map(b => ('0' + b.toString(16)).slice(-2)).join(':').toUpperCase();
      let et = (frame[12] << 8) | frame[13];
      ethRow = `dst ${mac(0)} · src ${mac(6)} · ethertype 0x${et.toString(16).padStart(4, '0')}` + (et === 0x0800 ? ' (IPv4)' : '');
    }
    detail.appendChild(el('div',{class:'kv', style:'margin-top:9px'},
      el('div',{class:'k'},'Ethernet'), el('div',{class:'v'},ethRow),
      el('div',{class:'k'},'IPv4'), el('div',{class:'v'},`${p.src} → ${p.dst} · TTL 64 · proto ${p.proto==='UDP'?'17 (UDP)':'6 (TCP)'}${realBytes?' · from real capture':' · header checksum VALID'}`),
      el('div',{class:'k'},p.proto||'TCP'), el('div',{class:'v'},`${p.sport} → ${p.dport}`),
      el('div',{class:'k'},'payload'), el('div',{class:'v'},esc(p.payload||'(empty)'))));
  }

  body.appendChild(el('div',{class:'app'},
    el('div',{class:'card'},
      el('h3',{html:'📦 PacketDeck — real .pcap import · capture builder → export'}),
      el('div',{class:'row', style:'flex-wrap:wrap'},
        el('button',{class:'btn primary', onclick:()=>impFile.click()},'📂 IMPORT .pcap'),
        impFile, impStatus)),
    el('div',{class:'card'},
      el('div',{class:'dim', html:'— or build a synthetic capture below —'}),
      el('div',{class:'row', style:'flex-wrap:wrap'},
        el('div',{},el('label',{},'src host'),hostIn),
        el('div',{},el('label',{},'dst host'),tgtIn),
        el('div',{},el('label',{},'profile'),kinds),
        el('div',{},el('label',{},'frames'),nIn),
        el('button',{class:'btn primary', onclick:gen},'▶ GENERATE'))),
    el('div',{class:'row'},
      filterIn,
      el('button',{class:'btn', onclick:()=>{
        const d = buildPcap(packets);
        NX.download('nx-capture-'+Date.now()+'.pcap', new Blob([d], {type:'application/vnd.tcpdump.pcap'}));
        NX.toast('PacketDeck', `${packets.length} frames exported in standard pcap format — open it in Wireshark!`,'ok');
        NX.ach.unlock('pcap');
      }},'💾 EXPORT .pcap'),
      el('button',{class:'btn', onclick:()=>{ NX.download('nx-capture.csv',
        packets.map((p,i)=>`${i+1},${p.dt},${p.src},${p.sport},${p.dst},${p.dport},${p.proto},"${(p.name||'').replace(/"/g,'')}"`).join('\n')); }},'⬇ CSV')),
    statsRow,
    el('div',{class:'card full'}, list),
    streamCard,
    detail));
  gen();
}

/* expose builders for headless tests */
NX.buildPcap = buildPcap;
NX.ethFrame = ethFrame;

NX.apps.forensics = { name:'ForensicsLab', icon:'🔬', cat:'Forensics', desc:'file hex · strings · entropy', mount: mountForensics };NX.apps.logx = { name:'LogSentry', icon:'🧢', cat:'Forensics', desc:'log analyzer', mount: mountLog };
NX.apps.pcap = { name:'PacketDeck', icon:'📦', cat:'Forensics', desc:'real pcap import + builder', mount: mountPcap };

})();
