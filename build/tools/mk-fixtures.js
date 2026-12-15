// tools/mk-fixtures.js — synthetic test fixtures for pcap import + DiskLab
//   fixtures/sample.pcap : real pcap v2.4 (LE) — HTTP GET+POST w/ creds, DNS q+a, TCP handshake
//   fixtures/fat16.img   : FAT16 volume w/ files, a deleted entry (0xE5), and a carved-able JPEG
const fs = require('fs');
const path = require('path');

/* ---------------- pcap ---------------- */
const hex = s => Buffer.from(s.replace(/[^0-9a-f]/gi, ''), 'hex');

function ipv4(src, dst, proto, payload, opts = {}) {
  const total = 20 + (opts.l4len ?? payload.length);
  const hdr = Buffer.alloc(20);
  hdr[0] = 0x45; hdr[1] = 0;
  hdr.writeUInt16BE(total, 2);
  hdr.writeUInt16BE(opts.id ?? 0x1234, 4);
  hdr.writeUInt16BE(0x4000, 6); // DF
  hdr[8] = 64; hdr[9] = proto;
  hdr.writeUInt32BE(ip2n(src), 12);
  hdr.writeUInt32BE(ip2n(dst), 16);
  hdr.writeUInt16BE(cksum(hdr), 10);
  return Buffer.concat([hdr, payload]);
}
function ip2n(ip) { return ip.split('.').reduce((a, o) => (a << 8) | +o, 0) >>> 0; }
function cksum(buf) {
  let s = 0;
  for (let i = 0; i < buf.length; i += 2) s += buf.readUInt16BE(i);
  while (s >> 16) s = (s & 0xFFFF) + (s >> 16);
  return (~s) & 0xFFFF;
}
function tcp(sport, dport, flags, payload = Buffer.alloc(0), seq = 1, ack = 1) {
  const h = Buffer.alloc(20);
  h.writeUInt16BE(sport, 0); h.writeUInt16BE(dport, 2);
  h.writeUInt32BE(seq, 4); h.writeUInt32BE(ack, 8);
  h[12] = 0x50; h[13] = flags; h.writeUInt16BE(64240, 14);
  return Buffer.concat([h, payload]); // checksum 0 (wireshark tolerates)
}
function udp(sport, dport, payload) {
  const h = Buffer.alloc(8);
  h.writeUInt16BE(sport, 0); h.writeUInt16BE(dport, 2);
  h.writeUInt16BE(8 + payload.length, 4);
  return Buffer.concat([h, payload]);
}
function dnsName(name) {
  const out = [];
  for (const lbl of name.split('.')) { out.push(lbl.length); out.push(...Buffer.from(lbl)); }
  out.push(0); return Buffer.from(out);
}
function frame(srcMac, dstMac, ipBuf) {
  const f = Buffer.alloc(14);
  hex(dstMac).copy(f, 0); hex(srcMac).copy(f, 6);
  f.writeUInt16BE(0x0800, 12);
  return Buffer.concat([f, ipBuf]);
}

const packets = [];
let ts = 1700000000;
const push = (buf, usec = 0) => { packets.push({ ts, usec, buf }); ts += 0.35 | 0; };

// TCP handshake 192.168.1.50:51344 -> 10.0.0.10:80
push(frame('aabbccddeeff', '112233445566', ipv4('192.168.1.50', '10.0.0.10', 6, tcp(51344, 80, 0x02, Buffer.alloc(0), 1000, 0))));
push(frame('112233445566', 'aabbccddeeff', ipv4('10.0.0.10', '192.168.1.50', 6, tcp(80, 51344, 0x12, Buffer.alloc(0), 5000, 1001))));
push(frame('aabbccddeeff', '112233445566', ipv4('192.168.1.50', '10.0.0.10', 6, tcp(51344, 80, 0x10, Buffer.alloc(0), 1001, 5001))));
// HTTP GET
push(frame('aabbccddeeff', '112233445566', ipv4('192.168.1.50', '10.0.0.10', 6, tcp(51344, 80, 0x18,
  Buffer.from('GET /login.php HTTP/1.1\r\nHost: victim.local\r\nUser-Agent: Mozilla/5.0\r\n\r\n')))));
// HTTP 200 + form
push(frame('112233445566', 'aabbccddeeff', ipv4('10.0.0.10', '192.168.1.50', 6, tcp(80, 51344, 0x18,
  Buffer.from('HTTP/1.1 200 OK\r\nContent-Type: text/html\r\n\r\n<form method=POST action=/login.php><input name=user><input name=pass></form>')))));
// HTTP POST with CLEARTEXT CREDS
push(frame('aabbccddeeff', '112233445566', ipv4('192.168.1.50', '10.0.0.10', 6, tcp(51344, 80, 0x18,
  Buffer.from('POST /login.php HTTP/1.1\r\nHost: victim.local\r\nContent-Type: application/x-www-form-urlencoded\r\n\r\nuser=admin&pass=S3cretP@ss&submit=ok')))));
// 302 redirect
push(frame('112233445566', 'aabbccddeeff', ipv4('10.0.0.10', '192.168.1.50', 6, tcp(80, 51344, 0x18,
  Buffer.from('HTTP/1.1 302 Found\r\nLocation: /dashboard\r\n\r\n')))));
// DNS query victim.local A
const dq = Buffer.concat([Buffer.from([0xab, 0xcd, 0x01, 0x00, 0, 1, 0, 0, 0, 0, 0, 0]), dnsName('victim.local'), Buffer.from([0, 1, 0, 1])]);
push(frame('aabbccddeeff', '112233445566', ipv4('192.168.1.50', '10.0.0.1', 17, udp(53501, 53, dq))));
// DNS answer 10.0.0.10
const namePtr = Buffer.concat([Buffer.from([0xab, 0xcd, 0x81, 0x80, 0, 1, 0, 1, 0, 0, 0, 0]), dnsName('victim.local'), Buffer.from([0, 1, 0, 1, 0xc0, 0x0c, 0, 1, 0, 0, 0, 60, 0, 4]), Buffer.from([10, 0, 0, 10])]);
push(frame('112233445566', 'aabbccddeeff', ipv4('10.0.0.1', '192.168.1.50', 17, udp(53, 53501, namePtr))));
// plain TCP PSH/ACK both ways
push(frame('aabbccddeeff', '112233445566', ipv4('192.168.1.50', '10.0.0.10', 6, tcp(51344, 80, 0x18, Buffer.from('GET /dashboard HTTP/1.1\r\nHost: victim.local\r\nCookie: session=admintoken123\r\n\r\n')))));

const out = [];
/* global header — LE magic d4c3b2a1 (read back as a1b2c3d4) */
const gh = Buffer.alloc(24);
gh.writeUInt32LE(0xa1b2c3d4, 0);
gh.writeUInt16LE(2, 4); gh.writeUInt16LE(4, 6);
gh.writeInt32LE(0, 8); gh.writeUInt32LE(0, 12);
gh.writeUInt32LE(65535, 16); gh.writeUInt32LE(1, 20);
out.push(gh);
for (const p of packets) {
  const ph = Buffer.alloc(16);
  ph.writeUInt32LE(p.ts, 0); ph.writeUInt32LE(p.usec, 4);
  ph.writeUInt32LE(p.buf.length, 8); ph.writeUInt32LE(p.buf.length, 12);
  out.push(ph, p.buf);
}
const FIX = path.join(__dirname,'..','..','app','fixtures'); fs.mkdirSync(FIX, { recursive: true });
fs.writeFileSync(path.join(FIX, 'sample.pcap'), Buffer.concat(out));
console.log('app/fixtures/sample.pcap:', packets.length, 'frames,', fs.statSync(path.join(FIX, 'sample.pcap')).size, 'bytes');

/* ---------------- FAT16 image ---------------- */
const BPB = { bytesPerSector: 512, spc: 2, reserved: 1, numFATs: 2, rootEntries: 32, fatSize: 18 };
const dataStart = BPB.reserved + BPB.numFATs * BPB.fatSize + Math.ceil(BPB.rootEntries * 32 / BPB.bytesPerSector);
const nClusters = 4200; /* ≥ 4085 → genuine FAT16 (type is determined by cluster count) */
const totalSectors = dataStart + nClusters * BPB.spc;
const img = Buffer.alloc(totalSectors * BPB.bytesPerSector, 0);

/* BPB */
img[11] = BPB.bytesPerSector & 0xFF; img[12] = BPB.bytesPerSector >> 8;
img[13] = BPB.spc;
img[14] = BPB.reserved & 0xFF; img[15] = BPB.reserved >> 8;
img[16] = BPB.numFATs;
img[17] = BPB.rootEntries & 0xFF; img[18] = BPB.rootEntries >> 8;
img.writeUInt16LE(totalSectors & 0xFFFF, 19);
img[21] = 0xF8; // media
img.writeUInt16LE(BPB.fatSize, 22);
img.writeUInt16LE(1, 24); // sectors per track
img.writeUInt16LE(16, 26); // heads
img.writeUInt32LE(0, 32); // hidden
img.writeUInt32LE(0, 36); // total sectors 32
img[38] = 0x80; // boot sig
img.writeUInt32LE(0x4e4e4e4e, 39); // volume id
img.write('NEXHIGHDISK ', 43, 11, 'ascii'); // 8+3 padded
img.write('FAT16   ', 54, 8, 'ascii');
img[510] = 0x55; img[511] = 0xAA;

const clusterSec = c => dataStart * 512 + (c - 2) * BPB.spc * 512;
const clBytes = BPB.spc * 512;

/* FATs */
function writeFAT(fatOff) {
  const fat = img.subarray(fatOff, fatOff + BPB.fatSize * 512);
  fat[0] = 0xF8; fat[1] = 0xFF; fat[2] = 0xFF; fat[3] = 0xFF;
}
writeFAT(BPB.reserved * 512);
writeFAT((BPB.reserved + BPB.fatSize) * 512);
/* FAT entry helper: chains will be patched after layout known */
const fatBase = BPB.reserved * 512;
const setFAT = (c, val) => {
  const v = val & 0xFFFF;
  img.writeUInt16LE(v, fatBase + c * 2);
  img.writeUInt16LE(v, fatBase + BPB.fatSize * 512 + c * 2);
};

/* ---- file A: NOTE.TXT (2 clusters, text) ---- */
const noteTxt = 'NexHigh DiskLab fixture volume.\nThis note lives in a FAT16 filesystem.\n' + 'Line filler for cluster two. '.repeat(40) + '\n';
const noteClusters = [2, 3];
(function () {
  let remaining = Buffer.from(noteTxt, 'ascii');
  for (const c of noteClusters) {
    const off = clusterSec(c);
    const chunk = remaining.subarray(0, clBytes);
    chunk.copy(img, off);
    remaining = remaining.subarray(chunk.length);
  }
})();
setFAT(2, 3); setFAT(3, 0xFFFF);

/* ---- file B: secret.jpg — JPEG magic bytes spanning clusters 4-6 ---- */
const jpeg = Buffer.concat([
  Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, 0, 0x10, 0x4A, 0x46, 0x49, 0x46]), // FFD8FFE0 JFIF
  Buffer.alloc(1600, 0x33), // fake compressed data
  Buffer.from([0xFF, 0xD9]), // FFD9 EOI
]);
for (let i = 0; i < jpeg.length - 2; i++) if (jpeg[i] === 0x33 && i > 100) jpeg[i] = (i * 7) & 0xFF; // vary bytes
const jpgClusters = [4, 5, 6];
(function () {
  let rem = jpeg;
  for (const c of jpgClusters) {
    const off = clusterSec(c);
    rem.subarray(0, clBytes).copy(img, off);
    rem = rem.subarray(Math.min(rem.length, clBytes));
  }
})();
setFAT(4, 5); setFAT(5, 6); setFAT(6, 0xFFFF);

/* ---- file C: FLAG.TXT — DELETED entry (first byte 0xE5), chain 7-8 ---- */
const flagTxt = 'NX{deleted_file_recovered_from_0xE5}\n';
const flagClusters = [7, 8];
(function () {
  let rem = Buffer.from(flagTxt, 'ascii');
  for (const c of flagClusters) {
    const off = clusterSec(c);
    rem.subarray(0, clBytes).copy(img, off);
    rem = rem.subarray(Math.min(rem.length, clBytes));
  }
})();
setFAT(7, 8); setFAT(8, 0xFFFF);

/* ---- root directory ---- */
const rootOff = (BPB.reserved + BPB.numFATs * BPB.fatSize) * 512;
function sfatEntry(off, name83, attr, cluster, size) {
  for (let i = 0; i < 11; i++) img[off + i] = i < name83.length ? name83.charCodeAt(i) : 0x20;
  img[off + 11] = attr;
  img.writeUInt16LE(0x6A00, off + 14); // some time
  img.writeUInt16LE(0x5910, off + 16); // some date (2024-ish)
  img.writeUInt16LE(cluster, off + 26);
  img.writeUInt32LE(size, off + 28);
}
/* volume label first */
sfatEntry(rootOff, 'NEXHIGHDISK', 0x08, 0, 0);
sfatEntry(rootOff + 32, 'NOTE    TXT', 0x20, 2, noteTxt.length);
sfatEntry(rootOff + 64, 'SECRET  JPG', 0x20, 4, jpeg.length);
/* deleted: 0xE5 + 'LAG    TXT' → FLAG.TXT */
img[rootOff + 96] = 0xE5;
for (let i = 0; i < 10; i++) img[rootOff + 97 + i] = 'LAG    TXT'.charCodeAt(i);
img[rootOff + 96 + 11] = 0x20;
img.writeUInt16LE(7, rootOff + 96 + 26);
img.writeUInt32LE(flagTxt.length, rootOff + 96 + 28);
/* 4th entry: HIDDEN.TXT with plain name but dot char test not needed */

fs.writeFileSync(path.join(FIX, 'fat16.img'), img);
console.log('app/fixtures/fat16.img:', img.length, 'bytes —', 'clusters', nClusters, 'note', noteTxt.length, 'jpg', jpeg.length, 'flag', flagTxt.length);
