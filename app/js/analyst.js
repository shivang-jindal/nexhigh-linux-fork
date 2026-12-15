/* ============================================================
 * NexHigh Analyst Core — real parsers & algorithms
 *  - ASN.1 DER parser + X.509 certificate fields
 *  - DNS wire-format decoder
 *  - magic-byte file type detection
 *  - TAR (USTAR) archive writer
 *  - randomness/statistical tests
 *  - CSV parser
 *  - hex/binary helpers
 *  - well-known port + MAC OUI reference
 * All local, real, no simulation.
 * ============================================================ */
(() => {
  const enc=new TextEncoder(), dec=new TextDecoder();
  const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(' ');
  const hexNoSp=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');

  /* ---------- ASN.1 DER parser ---------- */
  function derTLV(buf,off){
    const tag=buf[off++]; let len=buf[off++];
    if(len&0x80){const n=len&0x7f;len=0;for(let i=0;i<n;i++)len=len*256+buf[off++];}
    return {tag, value:buf.subarray(off,off+len), next:off+len, len};
  }
  function derChildren(buf){
    const out=[];let p=0;
    try{while(p<buf.length){const t=derTLV(buf,p);out.push(t);p=t.next;}}catch(e){}
    return out;
  }
  const OID={ '1.2.840.113549.1.1.1':'RSA', '1.2.840.113549.1.1.11':'sha256WithRSAEncryption',
    '1.2.840.113549.1.1.10':'rsassaPss','1.2.840.10045.4.3.2':'ecdsa-with-SHA256',
    '2.16.840.1.101.3.4.3.2':'AES-256-GCM','1.3.14.3.2.26':'SHA-1','2.5.4.3':'commonName',
    '2.5.4.6':'countryName','2.5.4.10':'organizationName','2.5.4.11':'organizationalUnitName',
    '2.5.4.5':'serialNumber','2.5.4.2':'surname','2.5.4.4':'surname','2.5.4.42':'givenName' };
  function oidStr(v){
    let s='';let n=0,first=true;
    for(const b of v){ if(first){s+=Math.floor(b/40)+'.'+(b%40);first=false;} else {n=(n<<7)|(b&0x7f); if(!(b&0x80)){s+='.'+n;n=0;}} }
    return s;
  }
  function parseCert(pem){
    let b;
    try{
      const clean=String(pem).replace(/-----[^-]+-----/g,'').replace(/\s/g,'');
      b=Uint8Array.from(atob(clean),c=>c.charCodeAt(0));
    }catch(e){throw new Error('invalid PEM/base64');}
    const cert=derTLV(b,0), seq=derChildren(cert.value);
    if(seq.length<3)throw new Error('not a certificate (bad structure)');
    const tbs=derChildren(seq[0].value);
    let serial='',sigAlg='',issuer='',subject='',notBefore='',notAfter='',version='v1';
    if(tbs[0]&&tbs[0].tag===0xa0){version='v3';}
    const si=(tbs[0]&&tbs[0].tag===0xa0)?1:0;
    if(tbs[si])serial=hexNoSp(tbs[si].value);
    if(tbs[si+2]&&tbs[si+2].tag===0x30)sigAlg=OID[oidStr(derChildren(tbs[si+2].value)[0].value)]||oidStr(derChildren(tbs[si+2].value)[0].value);
    const parseName=(node)=>{const out={};derChildren(node.value).forEach(rdn=>derChildren(rdn.value).forEach(av=>{
      const kv=derChildren(av.value);if(kv.length>=2){const k=OID[oidStr(kv[0].value)]||oidStr(kv[0].value);out[k]=dec.decode(kv[1].value);}
    }));return out;};
    if(tbs[si+3])issuer=parseName(tbs[si+3]);
    if(tbs[si+5])subject=parseName(tbs[si+5]);
    if(tbs[si+4]){const val=derChildren(tbs[si+4].value);notBefore=dec.decode(val[0]?val[0].value:new Uint8Array());notAfter=dec.decode(val[1]?val[1].value:new Uint8Array());}
    // SAN extension walk (best-effort) — find OID 2.5.29.17
    const san=[];
    (function walk(nodes){nodes.forEach(t=>{if(t.tag===0x30){const ch=derChildren(t.value);
      if(ch[0]&&ch[0].tag===0x06&&oidStr(ch[0].value)==='2.5.29.17'){san.push(...parseSAN(t));}
      walk(ch);}});})(tbs);
    function parseSAN(t){const out=[];const vals=derChildren(t.value);const oct=vals[1]?vals[1].value:null;
      if(oct){try{const inner=derTLV(oct,0);derChildren(inner.value).forEach(g=>{out.push(dec.decode(g.value));});}catch(e){}}return out;}
    const now=Date.now();
    let valid='unknown';
    if(notAfter&&notBefore){const a=Date.parse(notBefore),b=Date.parse(notAfter);
      if(!isNaN(a)&&!isNaN(b))valid=now>=a&&now<=b?'VALID':(now<a?'NOT YET VALID':'EXPIRED');}
    return {version,serial,sigAlg,issuer,subject,notBefore,notAfter,valid,san,
      note:'Honest: parsed locally from PEM/DER. Signature NOT cryptographically verified — use a CA chain for that.'};
  }

  /* ---------- DNS wire decoder ---------- */
  function parseDNS(hexStr){
    const b=Uint8Array.from(String(hexStr).replace(/[^0-9a-f]/gi,'').match(/../g)||[],x=>parseInt(x,16));
    if(b.length<12)throw new Error('too short for DNS header');
    const dv=new DataView(b.buffer);
    const id=dv.getUint16(0),flags=dv.getUint16(2),qd=dv.getUint16(4),an=dv.getUint16(6),ns=dv.getUint16(8),ar=dv.getUint16(10);
    let p=12;const q=[];
    function name(){let parts=[];let guard=0;while(p<b.length&&guard++<100){const l=b[p++];if(l===0)break;
      if((l&0xc0)===0xc0){const ptr=((l&0x3f)<<8)|b[p++];parts.push('<'+ptr+'>');break;}
      parts.push(dec.decode(b.subarray(p,p+l)));p+=l;}return parts.join('.');}
    for(let i=0;i<qd;i++){const n=name();const t=dv.getUint16(p),c=dv.getUint16(p+2);p+=4;q.push({name:n,type:t,class:c});}
    const TC={1:'A',2:'NS',5:'CNAME',15:'MX',16:'TXT',28:'AAAA',33:'SRV'};
    const ans=[];
    for(let i=0;i<an;i++){const n=name();const t=dv.getUint16(p),c=dv.getUint16(p+2),ttl=dv.getUint32(p+4),rl=dv.getUint16(p+8);p+=10;
      const r=b.subarray(p,p+rl);p+=rl;let data='';
      if(t===1&&r.length===4)data=[...r].join('.');
      else if(t===28&&r.length===16)data=[...r].reduce((s,x,i)=>s+(i%2?'':(i?':':''))+x.toString(16).padStart(2,'0'),'');
      else if(t===5||t===2){let sp=0;data=nameAt(b,r,sp);}
      else if(t===16){let sp=0;const out=[];while(sp<r.length){const l=r[sp++];out.push(dec.decode(r.subarray(sp,sp+l)));sp+=l;}data=out.join(' ');}
      else data=hexNoSp(r);
      ans.push({name:n,type:TC[t]||t,ttl,data});}
    function nameAt(buf,start){let parts=[],sp=start,guard=0;while(sp<buf.length&&guard++<100){const l=buf[sp++];if(l===0)break;if((l&0xc0)===0xc0)break;parts.push(dec.decode(buf.subarray(sp,sp+l)));sp+=l;}return parts.join('.');}
    return {id,flags,qr:(flags>>15)&1,opcode:(flags>>11)&15,rcode:flags&15,questions:q,answers:ans,
      note:'Real DNS wire-format decode. RCODE 0 = NOERROR, 3 = NXDOMAIN.'};
  }

  /* ---------- magic-byte file type detection ---------- */
  const MAGIC=[
    {sig:'89504e470d0a1a0a',type:'PNG',off:0},{sig:'ffd8ff',type:'JPEG',off:0},
    {sig:'474946383761',type:'GIF87a',off:0},{sig:'474946383961',type:'GIF89a',off:0},
    {sig:'25504446',type:'PDF',off:0},{sig:'504b0304',type:'ZIP',off:0},
    {sig:'1f8b',type:'GZIP',off:0},{sig:'424d',type:'BMP',off:0},
    {sig:'7f454c46',type:'ELF',off:0},{sig:'4d5a',type:'PE/EXE (MZ)',off:0},
    {sig:'d4c3b2a1',type:'PCAP (LE)',off:0},{sig:'a1b2c3d4',type:'PCAP (BE)',off:0},
    {sig:'4f676753',type:'OGG',off:0},{sig:'464c5601',type:'FLV',off:0},
    {sig:'52494646',type:'RIFF (WAV/AVI/WebP)',off:0},{sig:'00010000',type:'ICO',off:0},
    {sig:'25315053',type:'PostScript',off:0},{sig:'1f9d',type:'compress',off:0}
  ];
  function detectType(data){
    const h=hexNoSp(data.subarray(0,16));
    for(const m of MAGIC)if(h.indexOf(m.sig)===m.off||h.startsWith(m.sig))return m.type;
    // text heuristic
    try{const s=dec.decode(data.subarray(0,512));const controls=(s.match(/[\x00-\x08\x0e-\x1f]/g)||[]).length;
      if(controls<3)return 'text/UTF-8';}catch(e){}
    return 'unknown binary';
  }

  /* ---------- TAR writer (USTAR) ---------- */
  function tarWriter(files){
    const blocks=[];
    function hdr(name,size){
      const h=new Uint8Array(512);const put=(s,o,l)=>{const b=enc.encode(s);h.set(b.subarray(0,l),o);};
      put(name,0,100);put('0000644\0',100,8);put('0000000\0',108,8);put('0000000\0',116,8);
      put(size.toString(8).padStart(11,'0')+'\0',124,12);put('00000000000\0',136,12);
      for(let i=148;i<156;i++)h[i]=32;h[156]=48;put('ustar\0',257,6);put('00',263,2);
      let sum=0;for(const b of h)sum+=b;put(sum.toString(8).padStart(6,'0')+'\0 ',148,8);
      return h;
    }
    files.forEach(f=>{blocks.push(hdr(f.name,f.data.length));blocks.push(f.data);
      const pad=(512-(f.data.length%512))%512;if(pad)blocks.push(new Uint8Array(pad));});
    blocks.push(new Uint8Array(1024));
    let len=0;blocks.forEach(b=>len+=b.length);const out=new Uint8Array(len);let p=0;blocks.forEach(b=>{out.set(b,p);p+=b.length;});
    return out;
  }

  /* ---------- randomness / statistical tests ---------- */
  function stats(text){
    const b=enc.encode(text),n=b.length||1;
    const freq=new Array(256).fill(0);b.forEach(x=>freq[x]++);
    let H=0;freq.forEach(c=>{if(c){const p=c/n;H-=p*Math.log2(p);}});
    // monobit (bit balance)
    let ones=0,bits=0;b.forEach(x=>{for(let i=0;i<8;i++){bits++;if(x&(1<<i))ones++;}});
    const s=(ones-bits/2)/Math.sqrt(bits/4);
    // chi-square vs uniform over observed byte values
    const obs=freq.filter(x=>x>0),k=obs.length,exp=n/k;
    let chi=0;obs.forEach(c=>chi+=(c-exp)*(c-exp)/exp);
    // runs test (transitions between bits)
    let prev=null,runs=0;b.forEach(x=>{for(let i=0;i<8;i++){const bit=x&(1<<i)?1:0;if(prev!==null&&bit!==prev)runs++;prev=bit;}});
    return {length:n,entropy:H,maxEntropy:8,monobitZ:s,chiSquare:chi,df:k-1,runs,
      verdict:H>7.0&&Math.abs(s)<2.5?'appears random':'suspicious / structured'};
  }

  /* ---------- CSV parser ---------- */
  function parseCSV(text){
    const rows=[];let row=[],cur='',q=false;
    for(let i=0;i<text.length;i++){const c=text[i];
      if(q){ if(c==='"'){ if(text[i+1]==='"'){cur+='"';i++;}else q=false;} else cur+=c; }
      else if(c==='"')q=true;
      else if(c===','){row.push(cur);cur='';}
      else if(c==='\n'){row.push(cur.replace(/\r$/,''));if(row.some(x=>x!==''))rows.push(row);row=[];cur='';}
      else cur+=c;
    }
    if(cur||row.length){row.push(cur);if(row.some(x=>x!==''))rows.push(row);}
    const header=rows[0]||[],data=rows.slice(1);
    return {header,rows:data,count:data.length};
  }

  /* ---------- hex helpers ---------- */
  function fromHex(s){const h=String(s).replace(/[^0-9a-fA-F]/g,'');if(h.length%2)throw new Error('odd hex length');
    return Uint8Array.from(h.match(/../g)||[],x=>parseInt(x,16));}
  function toHexBytes(b){return hex(b);}

  /* ---------- reference data ---------- */
  const PORTS={20:'FTP-DATA',21:'FTP',22:'SSH',23:'Telnet',25:'SMTP',53:'DNS',67:'DHCP',80:'HTTP',
    110:'POP3',143:'IMAP',443:'HTTPS',445:'SMB',465:'SMTPS',514:'Syslog',587:'SMTP-submission',
    993:'IMAPS',995:'POP3S',1433:'MSSQL',1521:'Oracle',2049:'NFS',3306:'MySQL',3389:'RDP',
    5432:'PostgreSQL',5900:'VNC',6379:'Redis',8080:'HTTP-alt',8443:'HTTPS-alt',9200:'Elasticsearch',
    27017:'MongoDB'};
  const OUI={'00:1A:2B':'Cisco','00:1B:21':'Intel','00:1C:42':'Parallels','00:0C:29':'VMware',
    '00:15:5D':'Microsoft','00:16:3E':'Xen','00:1A:4B':'Apple','00:25:00':'Apple','00:50:56':'VMware',
    '08:00:27':'VirtualBox','0C:C4:7A':'Super Micro','3C:22:FB':'Dell','A4:5E:60':'Dell',
    'B8:27:EB':'Raspberry Pi','DC:A6:32':'Raspberry Pi','F0:1F:AF':'Huawei'};
  function lookupPort(n){return PORTS[+n]||'unknown';}
  function lookupMAC(mac){const p=String(mac).toUpperCase().replace(/-/g,':');return OUI[p.slice(0,8)]||'unknown';}

  NX.analyst={derTLV,derChildren,oidStr,parseCert,parseDNS,detectType,tarWriter,stats,parseCSV,fromHex,toHexBytes,lookupPort,lookupMAC,PORTS,OUI};
  NX.cmds.certparse2={name:'certparse2',desc:'parse X.509 PEM certificate (ASN.1 DER)',usage:'<paste PEM>',r:(io,a,line)=>{
    try{const c=parseCert(a.join(' ')||line);io.print('subject CN: '+(c.subject.commonName||'-'));io.print('issuer  CN: '+(c.issuer.commonName||'-'));
      io.print('serial: '+c.serial+'  sig: '+c.sigAlg);io.print('valid: '+c.notBefore+' → '+c.notAfter+' ('+c.valid+')');
      if(c.san.length)io.print('SAN: '+c.san.join(', '));io.dim(c.note);}catch(e){io.err('certparse: '+e.message);}
  }};
  NX.cmds.dnsdecode={name:'dnsdecode',desc:'decode raw DNS wire bytes (hex)',usage:'<hex>',r:(io,a)=>{
    try{const d=parseDNS(a.join(''));io.print('DNS '+d.id+' flags='+d.flags+' rcode='+d.rcode);
      d.questions.forEach(q=>io.print('Q '+q.name+' type='+q.type));
      d.answers.forEach(x=>io.print('A '+x.name+' '+x.type+' TTL='+x.ttl+' → '+x.data));}catch(e){io.err('dnsdecode: '+e.message);}
  }};
})();