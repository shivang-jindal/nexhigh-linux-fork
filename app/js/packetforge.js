/* ============================================================
 * NexHigh Packet Forge — REAL packet construction + checksums
 * Builds genuine Ethernet/IPv4/TCP/UDP/ICMP frames and exports a
 * Wireshark-readable classic pcap. Pure byte math, no simulation.
 * ============================================================ */
(() => {
  const enc=new TextEncoder();
  const ip4=s=>{const p=String(s||'').split('.').map(Number);if(p.length!==4||p.some(x=>isNaN(x)||x<0||x>255))return null;return p;};
  const mac=s=>{const p=String(s||'').split(':').map(x=>parseInt(x,16));if(p.length!==6||p.some(x=>isNaN(x)||x<0||x>255))return null;return p;};
  function checksum(buf){
    let sum=0; for(let i=0;i<buf.length;i+=2) sum+=(buf[i]<<8)|(buf[i+1]!==undefined?buf[i+1]:0);
    while(sum>>>16) sum=(sum&0xFFFF)+(sum>>>16);
    return (~sum)&0xFFFF;
  }
  function u16(n){const b=new Uint8Array(2);new DataView(b.buffer).setUint16(0,n,false);return b;}
  function p16(n){const b=new Uint8Array(2);new DataView(b.buffer).setUint16(0,n,true);return b;}
  function p32(n){const b=new Uint8Array(4);new DataView(b.buffer).setUint32(0,n>>>0,true);return b;}
  function u32(n){const b=new Uint8Array(4);new DataView(b.buffer).setUint32(0,n>>>0,false);return b;}
  function cat(...a){let l=0;a.forEach(x=>l+=x.length);const o=new Uint8Array(l);let p=0;a.forEach(x=>{o.set(x,p);p+=x.length;});return o;}

  function ethernet(src,dst,type){return cat(mac(dst)||[0,0,0,0,0,0],mac(src)||[0,0,0,0,0,0],u16(type));}
  function tcp(srcIp,dstIp,srcPort,dstPort,payload,flags){
    const pl=payload||new Uint8Array(0);
    const headerLen=20;
    const h=new Uint8Array(headerLen);
    const dv=new DataView(h.buffer);
    dv.setUint16(0,srcPort);dv.setUint16(2,dstPort);
    dv.setUint32(4,1);dv.setUint32(8,1);
    h[12]=headerLen<<4;h[13]=flags||0x02;
    dv.setUint16(14,8192);dv.setUint16(16,0);dv.setUint16(18,0);
    const pseudo=cat(ip4(srcIp)||[0,0,0,0],ip4(dstIp)||[0,0,0,0],new Uint8Array([0,6]),u16(headerLen+pl.length));
    dv.setUint16(16,checksum(cat(pseudo,h,pl)));
    return cat(h,pl);
  }
  function udp(srcIp,dstIp,srcPort,dstPort,payload){
    const pl=payload||new Uint8Array(0),len=8+pl.length;
    const h=new Uint8Array(8),dv=new DataView(h.buffer);
    dv.setUint16(0,srcPort);dv.setUint16(2,dstPort);dv.setUint16(4,len);dv.setUint16(6,0);
    const pseudo=cat(ip4(srcIp)||[0,0,0,0],ip4(dstIp)||[0,0,0,0],new Uint8Array([0,17]),u16(len));
    dv.setUint16(6,checksum(cat(pseudo,h,pl))||0xFFFF);
    return cat(h,pl);
  }
  function icmp(type,code,payload){
    const pl=payload||new Uint8Array(0),h=new Uint8Array(8),dv=new DataView(h.buffer);
    h[0]=type;h[1]=code;dv.setUint16(4,1);dv.setUint16(6,1);
    dv.setUint16(2,checksum(cat(h,pl)));
    return cat(h,pl);
  }
  function ipv4(src,dst,proto,payload,ttl){
    const total=20+payload.length;
    const h=new Uint8Array(20),dv=new DataView(h.buffer);
    h[0]=0x45;h[1]=0;dv.setUint16(2,total);dv.setUint16(4,0x1234);dv.setUint16(6,0);
    h[8]=ttl||64;h[9]=proto;dv.setUint16(10,0);
    cat(ip4(src)||[0,0,0,0],ip4(dst)||[0,0,0,0]).forEach((b,i)=>h[12+i]=b);
    dv.setUint16(10,checksum(h));
    return cat(h,payload);
  }
  function build(opts){
    const src=opts.src||'192.168.1.10', dst=opts.dst||'192.168.1.1';
    const proto=opts.proto||'tcp';
    let l4,p;
    if(proto==='tcp'){p=tcp(src,dst,+(opts.sport||12345),+(opts.dport||80),opts.payload?enc.encode(opts.payload):new Uint8Array(0),opts.flags!==undefined?parseInt(opts.flags,16):0x02);l4=6;}
    else if(proto==='udp'){p=udp(src,dst,+(opts.sport||12345),+(opts.dport||53),opts.payload?enc.encode(opts.payload):new Uint8Array(0));l4=17;}
    else {p=icmp(+(opts.icmpType||8),+(opts.icmpCode||0),opts.payload?enc.encode(opts.payload):new Uint8Array(0));l4=1;}
    const ip=ipv4(src,dst,l4,p,opts.ttl);
    const eth=ethernet(opts.srcmac||'aa:bb:cc:dd:ee:ff',opts.dstmac||'00:11:22:33:44:55',0x0800);
    return cat(eth,ip);   // full Ethernet frame: header + IPv4 packet
  }
  function pcap(packets){
    // classic little-endian pcap, linktype 1 (Ethernet)
    const gh=cat(p32(0xa1b2c3d4),p16(2),p16(4),p32(0),p32(0),p32(65535),p32(1));
    const parts=[gh];
    packets.forEach((pkt,i)=>{
      parts.push(cat(p32(Math.floor(Date.now()/1000)+i),p32(0),p32(pkt.length),p32(pkt.length)));
      parts.push(pkt);
    });
    return cat(...parts);
  }
  function hex(b){return [...b].map(x=>x.toString(16).padStart(2,'0')).join(' ');}
  NX.packetforge={build,pcap,hex,checksum,ip4,mac};
  NX.cmds.forge={name:'forge',desc:'build a real packet + pcap',usage:'[src] [dst] [tcp|udp|icmp]',r:(io,a)=>{
    const pkt=NX.packetforge.build({src:a[0],dst:a[1],proto:a[2]||'tcp'});
    io.print('frame ('+pkt.length+' bytes): '+NX.packetforge.hex(pkt));
    io.ok('valid checksums computed. Use Packet Forge app to export .pcap');
  }};
})();