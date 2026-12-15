/* ============================================================
 * NexHigh Linux — NX Copilot (`ai` / `copilot`)
 *  Offline natural-language → nxsh command mapping, ZERO deps.
 *
 *  Why this beats the competition (web-analysis, Nov 2026):
 *   Kali 2026.3's flagship direction is LLM assistance — but it needs
 *   either a cloud API (privacy/network) or a local Ollama model
 *   (GPU + multi-GB download). Parrot has nothing like it offline.
 *   SaaS platforms (pentest-tools.com, HTB AttackBox) are paid/cloud.
 *   NexHigh ships an intent engine that maps natural language onto
 *   its ~600-command registry instantly, fully offline, fully free —
 *   and it SHOWS the mapping so you learn the tool, not just run it.
 * ============================================================ */
(() => {
const C = NX.cmds;

/* ---------- intent table: pattern → {cmd, usage, why, needs} ---------- */
const INTENTS = [
  { re:/\b(scan|probe|check|find|discover)\b.*\b(port|open port|service)/i, cmd:'nxmap', usage:'nxmap <host> [-p 1-1000]',
    why:'host port/service probe — HTTP-layer, no raw sockets' },
  { re:/\b(scan|map|nmap)\b/i, cmd:'nxmap', usage:'nxmap <host>',
    why:'port/service scan (browser tier)' },
  { re:/\b(port)\s+(scan|knock|sweep)/i, cmd:'nxmap', usage:'nxmap <host> -p 1-1024', why:'port sweep' },
  { re:/\b(sub ?domain|subdomain|sub-?domains?|enumerate dns|dns enum)/i, cmd:'nexintel', usage:'nexintel (GUI: Cert-transparency subs via crt.sh) or `nxmap dns <host>`',
    why:'crt.sh CT-log subdomain harvest — live public APIs' },
  { re:/\b(dns|resolve|lookup|dig|nslookup)\b.*\b(name|record|host|domain)?\b/i, cmd:'dig', usage:'dig example.com ANY', why:'real DNS-over-HTTPS resolve' },
  { re:/\b(who ?is|whois|own|registrar|asn of)\b/i, cmd:'whois', usage:'whois example.com', why:'RDAP whois — real' },
  { re:/\b(geo|locat|where is|country of|ipinfo)\b/i, cmd:'geolocate', usage:'geolocate <ip-or-domain>', why:'live geoIP (ipwho.is/geojs)' },
  { re:/\b(crack|break|brute ?force)\b.*\b(hash|md5|sha)/i, cmd:'crack', usage:'crack <hash> [--file wl.txt] [--rules] [--mask ?u?l?l?d?d]',
    why:'real CPU dictionary/rules/mask cracker with measured H/s' },
  { re:/\b(hash ?cat|john)\b/i, cmd:'hashcat', usage:'hashcat <hash> --rules', why:'same engine as crack' },
  { re:/\b(word ?list|crunch|generate.*password|password list|cupp|mask ?processor)\b/i, cmd:'crunch', usage:'crunch 4 6 abcdef -o wl.txt  ·  cupp --name john --year 1991  ·  mp ?u?l?l?d?d',
    why:'real wordlist generators' },
  { re:/\b(brute|crack|guess).*\b(login|password|ssh|ftp|web login)/i, cmd:'hydra', usage:'HydraX GUI', why:'GUI engine, browser-tier HTTP brute' },
  { re:/\b(dir|directory|path|endpoint|hidden|brute ?force.*(web|url|dir)|fuzz)\b.*\b(scan|find|discover|brute)/i, cmd:'gobuster', usage:'gobuster <host>', why:'HTTP-layer dir brute (real fetches)' },
  { re:/\b(crawl|spider|katana|links on|scrape)\b/i, cmd:'katana', usage:'katana <url> [-d 2]', why:'real same-origin crawler' },
  { re:/\b(xss|cross.?site|inject param|reflect)/i, cmd:'dalfox', usage:'dalfox "http://target/search?q=1"', why:'real reflection-based XSS scanner' },
  { re:/\b(sql|sqli|injection)\b/i, cmd:'sqlmap', usage:'sqlmap <url-with-params>', why:'HTTP-layer injection probe + GUI in nxsploit' },
  { re:/\b(headers?|security headers|csp|hsts)\b/i, cmd:'httprecon', usage:'httprecon <url>', why:'real header fetch' },
  { re:/\b(nikto|server scan|web vuln)\b/i, cmd:'nikto', usage:'nikto <host>', why:'HTTP-layer checks' },
  { re:/\b(what ?web|tech|stack|cms|wordpress|framework.*(detect|identify))\b/i, cmd:'whatweb', usage:'whatweb <url>', why:'tech fingerprint' },
  { re:/\b(capture|packet|pcap|wireshark|tcpdump|traffic)\b/i, cmd:'pcap', usage:'PacketDeck GUI — import a real .pcap or build+export one',
    why:'real pcap parse/dissect/export' },
  { re:/\b(disk|image|fat|carv|recover|deleted|forensic)/i, cmd:'disklab', usage:'DiskLab GUI — load any .img/.dd; or `file <path>` in ForensicsLab',
    why:'MBR/GPT/FAT parse + 0xE5 recovery + carving — all real' },
  { re:/\b(jwt|json web token|token.*decode|decode.*token)\b/i, cmd:'jwt', usage:'jwt <token>  ·  jwt --crack  ·  jwt --secret s',
    why:'real JWT toolkit: decode, HS256 verify (WebCrypto), alg:none tamper check, secret dictionary attack' },
  { re:/\b(cert|certificate|x509|pem|asn|der)\b/i, cmd:'certparse', usage:'certparse <pem-or-base64>  ·  certparse --file cert.pem',
    why:'real ASN.1/DER X.509 parser: issuer, validity, SANs, fingerprint' },
  { re:/\b(hash|checksum|md5|sha-?1|sha-?256)\b.*\b(file|of|compute|calc)/i, cmd:'sha256sum', usage:'sha256sum <file>  ·  md5sum <file>', why:'real digests (pure JS)' },
  { re:/\b(base64|encode|decode)\b/i, cmd:'base64', usage:'base64 -d <data>', why:'real transform' },
  { re:/\b(encrypt|decrypt|aes|vault|gcm)\b/i, cmd:'vault', usage:'CryptVault GUI — real AES-256-GCM', why:'WebCrypto AES-GCM' },
  { re:/\b(stego|hide|lsb|embed)\b/i, cmd:'stego', usage:'StegoStudio GUI', why:'real LSB embed/extract' },
  { re:/\b(payload|msfvenom|reverse shell|rev ?shell)\b/i, cmd:'msfvenom', usage:'msfvenom -p <payload>', why:'real payload generator (files, not live exploits)' },
  { re:/\b(report|write.?up|documen)/i, cmd:'report', usage:'ReportForge GUI', why:'real report builder from artifacts' },
  { re:/\b(osint|intelligence|harvest|urlscan)\b/i, cmd:'nexintel', usage:'nexintel (GUI)', why:'live public OSINT APIs' },
  { re:/\b(wi-?fi|802\.11|wireless|monitor mode|aircrack|wlan)\b/i, cmd:'airodump-ng', usage:'honest explainer — radio capture is physically impossible in a browser; use the ISO console (apk add aircrack-ng)',
    why:'stated honestly, never faked' },
  { re:/\b(exploit|pwn|shell|meterpreter|metasploit|msf)\b/i, cmd:'msfconsole', usage:'nxsploit GUI — clearly-labeled lab simulator', why:'simulated session lab, honest' },
  { re:/\b(logs?|analyze.*log|apache|nginx log)\b/i, cmd:'logx', usage:'LogSentry GUI', why:'real log analysis' },
  { re:/\b(registry|kali|tool.*(list|find|count))\b/i, cmd:'kali', usage:'kali list · kali find <kw> · kali count', why:'introspect the 570-command registry' },
  { re:/\b(password (policy|check|audit)|weak password)\b/i, cmd:'crack', usage:'crack <hash> --rules', why:'rule-mutation audit' },
];

/* ---------- fuzzy fallback: score registry names/descriptions ---------- */
function lev(a, b){
  const m = a.length, n = b.length;
  if(!m || !n) return Math.max(m, n);
  let prev = Array.from({length: n + 1}, (_, i) => i);
  for(let i = 1; i <= m; i++){
    const cur = [i];
    for(let j = 1; j <= n; j++){
      cur[j] = Math.min(prev[j] + 1, cur[j-1] + 1, prev[j-1] + (a[i-1] === b[j-1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}
function fuzzy(text){
  const words = text.toLowerCase().replace(/[^a-z0-9\- ]/g, ' ').split(/\s+/).filter(w => w.length > 2);
  const K = NX.kaliTools || {};
  const scored = [];
  for(const w of words){
    for(const [name, meta] of Object.entries(NX.cmds)){
      const d = (meta.d || '').toLowerCase();
      const kd = (K[name] && K[name].d || '').toLowerCase();
      let s = 0;
      if(name === w) s = 1.0;
      else if(name.startsWith(w)) s = 0.8;
      else if(name.includes(w)) s = 0.6;
      else if(d.includes(w) || kd.includes(w)) s = 0.5;
      else if(lev(name, w) <= 2) s = 0.45;
      if(s) scored.push({ name, s });
    }
  }
  const best = new Map();
  for(const { name, s } of scored){ const cur = best.get(name) || 0; if(s > cur) best.set(name, s); }
  return [...best.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
}

/* ---------- suggest(text) → ranked plan ---------- */
function suggest(text){
  const text_ = String(text || '').trim();
  if(!text_) return [];
  const hits = [];
  for(const it of INTENTS){
    const m = text_.match(it.re);
    if(m) hits.push({ cmd: it.cmd, usage: it.usage, why: it.why, score: m.index === 0 ? 1.2 : 1.0 });
  }
  /* intent hits first (by score, then table order), then fuzzy matches not already covered */
  hits.sort((a, b) => b.score - a.score);
  const seen = new Set(hits.map(h => h.cmd));
  for(const [name, s] of fuzzy(text_)){
    if(seen.has(name)) continue;
    seen.add(name);
    const meta = NX.cmds[name];
    hits.push({ cmd: name, usage: meta && meta.usage ? `${name} ${meta.usage}` : name, why: (meta && meta.d) || '', score: s * 0.6 });
  }
  return hits.slice(0, 5);
}
NX.copilot = { suggest };

/* ---------- terminal commands ---------- */
function aiRender(io, text, ranked){
  io.print(`<span class="a1">ai</span> — “${esc(text)}”  <span class="c-dim">(offline intent engine · no LLM · no network · ${INTENTS.length} intents over the full nxsh registry)</span>`);
  if(!ranked.length){
    io.warn('ai: no match — try describing the goal: “scan 10.0.0.5 ports”, “crack this md5 hash”, “find subdomains of example.com”, “crawl this url”, “generate a wordlist”.');
    return;
  }
  ranked.forEach((h, i) => {
    const tag = i === 0 ? '<span class="ok">★ best</span>' : `  <span class="c-dim">alt ${i + 1}</span>`;
    io.print(`${i + 1}. <b>${esc(h.cmd)}</b>  ${tag}`);
    io.print(`   run: ${esc(h.usage)}`);
    io.dim(`   ${h.why}`);
  });
  io.dim('tip: `ai -r <question>` executes the ★ best suggestion; `ai -c <question>` copies it to the input line.');
}

C['ai'] = { name:'ai', d:'NX Copilot — offline natural-language → nxsh mapping (no LLM needed)', usage:'[-r|-c] <natural language>',
  r: async (io, a, line, s) => {
    let run = false, copy = false;
    const rest = [];
    for(const x of a){
      if(x === '-r') run = true;
      else if(x === '-c') copy = true;
      else rest.push(x);
    }
    const text = rest.join(' ');
    if(!text) return io.err('ai: usage ai <natural language>   e.g.  ai find subdomains of example.com');
    const ranked = NX.copilot.suggest(text);
    aiRender(io, text, ranked);
    try{ NX.ach.unlock('copilot'); }catch(e){}
    try{ NX.addArtifact('ai', { q: text, best: ranked[0] && ranked[0].cmd }); }catch(e){}
    if(ranked.length && (run || copy)){
      const best = ranked[0];
      if(run){
        io.dim(`ai: executing → ${best.usage}`);
        return await C[best.cmd] ? C[best.cmd].r(io, best.usage.split(/\s+/).slice(1), best.usage, s) : undefined;
      }
      /* copy: put the command on the input line */
      try{
        const t = document.querySelector('.term-input, #nxsh-input, .xterm-input, input[class*=term]');
        if(t){ t.value = best.usage; t.focus(); io.dim('ai: suggestion placed on the input line — press Enter to run'); }
        else io.dim('ai: open a terminal input to place the command');
      }catch(e){}
    }
    return { out: ranked[0] ? ranked[0].usage : '' };
  } };
C['copilot'] = C['ai'];

/* Kali's LLM-era names (2026.x: ollama / 5ire push) → honest pointer to the offline engine */
C['ollama'] = { name:'ollama', d:'local LLM runtime — NexHigh maps natural language offline instead (no GPU, no download)', usage:'<nl question>',
  r: async (io, a, line, s) => {
    io.print(`ollama: honest note — a real local LLM needs GBs of RAM/disk and a GPU; a browser sandbox has neither, and the flashable ISO is Alpine+js.
NexHigh's answer: <b>ai</b> — an offline intent engine that maps your words onto ${Object.keys(NX.cmds).length}+ commands with zero downloads.`);
    if(a.length) return C['ai'].r(io, a, line, s);
  } };
C['5ire'] = { name:'5ire', d:'LLM assistant frontend (Kali 2026.x) — mapped to the offline NX Copilot', usage:'<nl question>',
  r: (io, a, line, s) => C['ai'].r(io, a, line, s) };
C['llm'] = { name:'llm', d:'natural language → command (offline intent engine)', usage:'<nl question>',
  r: (io, a, line, s) => C['ai'].r(io, a, line, s) };
C['aider'] = C['llm'];
C['kali-ai'] = C['ai'];

/* registry meta so `kali info ai` works too */
try{
  const KT = NX.kaliTools || (NX.kaliTools = {});
  KT['ai'] = { c:'Reporting', d:'NX Copilot — offline NL → command mapper', t:'r', g:'ai' };
  KT['ollama'] = { c:'Reporting', d:'local LLM runtime — honest: needs GPU+GBs; use the offline `ai` engine', t:'x', g:'Native' };
  KT['5ire'] = { c:'Reporting', d:'LLM assistant frontend — mapped to the offline Copilot', t:'r', g:'ai' };
  KT['llm'] = { c:'Reporting', d:'natural language → command (offline intent engine)', t:'r', g:'ai' };
  KT['aider'] = { c:'Reporting', d:'AI pair-programmer CLI — mapped to the offline Copilot', t:'r', g:'ai' };
}catch(e){}

})();
