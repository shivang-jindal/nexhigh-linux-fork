// tools/test-pcap.js — headless verification of PacketDeck's real pcap import
const fs = require('fs');
const vm = require('vm');
const crypto = require('crypto');
const ctx = { window:{}, navigator:{hardwareConcurrency:8},
  localStorage:{_m:{},getItem:()=>null,setItem:()=>{},removeItem:()=>{}},
  document:{querySelector:()=>null,querySelectorAll:()=>({length:0}),createElement:()=>({style:{}}),documentElement:{dataset:{}},title:'',body:{appendChild(){},remove(){}}},
  fetch:async()=>{throw 0},console,Math,Date,JSON,RegExp,Array,Object,String,Number,Set,Map,Promise,URL,
  setTimeout,clearTimeout,TextEncoder,TextDecoder,escape,unescape,Blob:class{},
  crypto:{subtle:crypto.webcrypto.subtle,getRandomValues:a=>crypto.randomFillSync(a)},
  performance:require('perf_hooks').performance,addEventListener:()=>{} };
// restructured layout: resolve project paths from this file's location
try{ process.chdir(require('path').join(__dirname, '..', '..', 'app')); }catch(e){}

Object.defineProperty(ctx,'NX',{get(){return ctx.window.NX},set(v){ctx.window.NX=v},configurable:true});
vm.createContext(ctx);
for(const f of ['fs.js','common.js','cmds.js','kali-pack.js','apps/forensics.js'])
  vm.runInContext(fs.readFileSync('js/'+f,'utf8'),ctx,{filename:f});
ctx.NX.FS.load();
const NX = ctx.NX;

(async () => {
  /* 1. parse the real fixture */
  const u8 = new Uint8Array(fs.readFileSync('fixtures/sample.pcap'));
  const pkts = NX.pcapParse(u8);
  console.log('frames decoded:', pkts.length, '(expect 10)');
  const tags = {};
  for(const p of pkts) tags[p.protoTag] = (tags[p.protoTag]||0)+1;
  console.log('proto tags:', JSON.stringify(tags));
  console.log('first 3:', pkts.slice(0,3).map(p => `${p.dt}s ${p.src}:${p.sport} → ${p.dst}:${p.dport} [${p.protoTag}] ${p.name}`).join('\n         '));

  /* 2. HTTP creds extraction */
  const post = pkts.find(p => p.name && p.name.startsWith('HTTP POST'));
  console.log('POST creds:', post ? post.creds : 'NOT FOUND');
  if(!post || !/pass=S3cretP@ss/.test(post.creds)) { console.log('FAIL: creds not extracted'); process.exit(1); }

  /* 3. DNS names */
  const dnsq = pkts.filter(p => p.protoTag === 'dns');
  console.log('DNS frames:', dnsq.map(p => p.name).join(' | '));
  if(!dnsq.length || !dnsq.some(p => /victim\.local/.test(p.name))) { console.log('FAIL: dns name'); process.exit(1); }

  /* 4. round-trip: buildPcap(gen packets) → pcapParse again */
  const fake = [
    {dt:0, src:'192.168.1.13', dst:'93.184.216.34', sport:40001, dport:53, proto:'UDP', payload:'name=cdn.example.org', name:'DNS query', protoTag:'dns'},
    {dt:0.5, src:'192.168.1.13', dst:'93.184.216.34', sport:44200, dport:80, proto:'TCP', payload:'GET / HTTP/1.1\r\nHost: cdn.example.org', name:'HTTP GET', protoTag:'http'},
    {dt:1.0, src:'192.168.1.13', dst:'93.184.216.34', sport:44300, dport:443, proto:'TCP', payload:'', name:'SYN', protoTag:'tcp'},
  ];
  const rt = NX.pcapParse(NX.buildPcap(fake));
  console.log('round-trip frames:', rt.length, '(expect 3)');
  if(rt.length !== 3) { console.log('FAIL round-trip'); process.exit(1); }
  console.log('round-trip:', rt.map(p => `${p.src}:${p.sport}→${p.dst}:${p.dport} [${p.protoTag}] ${p.name.slice(0,30)}`).join('\n           '));

  /* 5. error handling: bad magic */
  try{ NX.pcapParse(new Uint8Array([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24])); console.log('FAIL: should reject bad magic'); process.exit(1); }
  catch(e){ console.log('bad-magic rejected OK:', e.message); }

  /* 6. streams */
  const streams = NX.pcapStreams(pkts);
  console.log('streams:', streams.map(s => `${s.key} (${s.pkts.length})`).join(' | '));

  console.log('\nPCAP TEST DONE');
})().catch(e => { console.error('THROW', e); process.exit(1); });
