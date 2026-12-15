/* ============================================================
 * NexHigh Tools 6 — real, verifiable utilities
 *  - Epoch Converter: Unix timestamp <-> human date (real Date math)
 *  - MAC Toolkit: OUI vendor lookup + I/G & U/L flag decoding
 *  - Stream Compressor: real gzip/deflate via CompressionStream
 *  - UUID Studio: real v4 generation + any-version parse/validate
 * All local, real algorithms. No simulation.
 * ============================================================ */
(() => {
  const enc = new TextEncoder(), dec = new TextDecoder();

  /* ---------- Epoch converter ---------- */
  function epochInfo(input){
    let s = String(input).trim();
    if(!s) throw new Error('empty value');
    // numeric -> timestamp
    if(/^-?\d+$/.test(s)){
      let n = Number(s);
      if(!Number.isFinite(n)) throw new Error('number out of range');
      // heuristic: > 1e11 is milliseconds, else seconds
      const ms = Math.abs(n) > 1e11 ? n : n * 1000;
      const d = new Date(ms);
      if(isNaN(d.getTime())) throw new Error('timestamp out of range');
      return {
        kind:'timestamp', input:s, iso:d.toISOString(), utc:d.toUTCString(),
        local:d.toString(), unix_s:Math.floor(d.getTime()/1000), unix_ms:d.getTime(),
        year:d.getUTCFullYear(), month:d.getUTCMonth()+1, day:d.getUTCDate(),
        weekday:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getUTCDay()]
      };
    }
    // date string -> timestamp
    const d = new Date(s);
    if(isNaN(d.getTime())) throw new Error('could not parse date: '+s);
    return {
      kind:'date', input:s, iso:d.toISOString(), utc:d.toUTCString(), local:d.toString(),
      unix_s:Math.floor(d.getTime()/1000), unix_ms:d.getTime(),
      year:d.getUTCFullYear(), month:d.getUTCMonth()+1, day:d.getUTCDate(),
      weekday:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getUTCDay()]
    };
  }

  /* ---------- MAC toolkit ---------- */
  // Small curated real OUI table (first 3 octets). Not exhaustive — honest.
  const OUI = {
    '00:00:0C':'Cisco Systems', '00:0C:29':'VMware', '00:1A:2B':'VMware',
    '00:50:56':'VMware', '00:1B:21':'Intel Corporation', '00:1D:7D':'Dell Inc.',
    '00:25:90':'Super Micro Computer', '3C:22:FB':'Apple, Inc.', 'A4:83:E7':'Apple, Inc.',
    'B8:27:EB':'Raspberry Pi Foundation', 'DC:A6:32':'Raspberry Pi Foundation',
    'F0:9F:C2':'Ubiquiti Networks', '00:04:9F':'Huawei Technologies',
    '00:15:5D':'Microsoft Corporation', '00:1B:78':'Juniper Networks',
    '00:23:9E':'Cisco Systems', 'AC:DE:48':'Private (locally administered example)'
  };
  function macInfo(input){
    let s = String(input||'').trim().toUpperCase().replace(/[-.]/g,':');
    // allow 12 hex chars without separators
    if(/^[0-9A-F]{12}$/.test(s)) s = s.match(/../g).join(':');
    if(!/^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(s)) throw new Error('invalid MAC (need XX:XX:XX:XX:XX:XX)');
    const octets = s.split(':').map(x=>parseInt(x,16));
    const first = octets[0];
    const ig = (first & 0x01) ? 'multicast' : 'unicast';
    const ul = (first & 0x02) ? 'locally administered' : 'globally unique (OUI)';
    const prefix = octets.slice(0,3).map(x=>x.toString(16).padStart(2,'0').toUpperCase()).join(':');
    return {mac:s, prefix, vendor:OUI[prefix]||'unknown (not in built-in table)',
      ig, ul, isBroadcast:s==='FF:FF:FF:FF:FF:FF',
      note:'I/G bit = least-significant bit of first octet; U/L bit = second. OUI table is a small built-in sample, not exhaustive.'};
  }

  /* ---------- Stream compressor ---------- */
  async function compressBytes(data, format){
    if(typeof CompressionStream==='undefined') throw new Error('CompressionStream not supported in this browser');
    if(['gzip','deflate','deflate-raw'].indexOf(format)<0) throw new Error('format must be gzip, deflate or deflate-raw');
    const cs = new CompressionStream(format);
    const stream = new Blob([data]).stream().pipeThrough(cs);
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  async function decompressBytes(data, format){
    if(typeof DecompressionStream==='undefined') throw new Error('DecompressionStream not supported in this browser');
    if(['gzip','deflate','deflate-raw'].indexOf(format)<0) throw new Error('format must be gzip, deflate or deflate-raw');
    const ds = new DecompressionStream(format);
    const stream = new Blob([data]).stream().pipeThrough(ds);
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  async function compressText(text, format){
    const raw = enc.encode(text);
    const out = await compressBytes(raw, format);
    const back = await decompressBytes(out, format);
    return {format, originalBytes:raw.length, compressedBytes:out.length,
      ratio:(out.length/raw.length*100).toFixed(1)+'%',
      roundTripOK:dec.decode(back)===text,
      // base64 so it can be copied / stored in VFS as text
      base64:btoa(String.fromCharCode(...out))};
  }

  /* ---------- UUID studio ---------- */
  function uuidv4(){
    if(!(globalThis.crypto&&crypto.getRandomValues)) throw new Error('crypto.getRandomValues unavailable');
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 0x0f) | 0x40; // version 4
    b[8] = (b[8] & 0x3f) | 0x80; // variant 10xx
    const h = [...b].map(x=>x.toString(16).padStart(2,'0')).join('');
    return [h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-');
  }
  function uuidInfo(input){
    const s = String(input||'').trim();
    const m = s.match(/^([0-9a-fA-F]{8})-?([0-9a-fA-F]{4})-?([0-9a-fA-F]{4})-?([0-9a-fA-F]{4})-?([0-9a-fA-F]{12})$/);
    if(!m) return {valid:false, input:s, reason:'not a UUID shape (expected 8-4-4-4-12 hex)'};
    const h = m.slice(1).join('').toLowerCase();
    const version = parseInt(m[3][0],16);
    const variant = parseInt(m[4][0],16);
    return {valid:true, input:s, canonical:[h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-'),
      version, variantBits:variant.toString(2).padStart(4,'0'),
      variant:variant>=8&&variant<=11?'RFC 4122':(variant>=12?'Microsoft':'reserved/NCS'),
      note:'Version nibble is digit 13; variant is the top bits of the 4th group.'};
  }

  NX.tools6={epochInfo,macInfo,compressText,compressBytes,decompressBytes,uuidv4,uuidInfo,OUI};
  NX.cmds.epoch={name:'epoch',desc:'convert unix timestamp <-> date',usage:'<timestamp|date>',r:(io,a)=>{
    try{const e=epochInfo(a.join(' '));io.print('UTC: '+e.utc);io.print('ISO: '+e.iso);
      io.print('unix_s: '+e.unix_s+' · unix_ms: '+e.unix_ms);}catch(err){io.err('epoch: '+err.message);}
  }};
  NX.cmds.mac={name:'mac',desc:'decode MAC address (OUI + flags)',usage:'<mac>',r:(io,a)=>{
    try{const m=macInfo(a.join(' '));io.print(m.mac+' → '+m.vendor);
      io.print(m.ig+' · '+m.ul);}catch(err){io.err('mac: '+err.message);}
  }};
  NX.cmds.uuid={name:'uuid',desc:'generate v4 or inspect a UUID',usage:'[uuid]',r:(io,a)=>{
    if(!a.length){io.print(uuidv4());return;}
    const u=uuidInfo(a.join(' '));io.print(u.valid?u.canonical+' · v'+u.version+' · '+u.variant:('invalid: '+u.reason));
  }};
})();