/* ============================================================
 * APP: Simulation Lab — all teaching simulators in one place
 * HONESTY-FIRST: these are training sandboxes. A browser cannot
 * run raw sockets, GPU hash cracking, or real exploit payloads.
 * The REAL tools (hashing, AES, pcap, disk forensics, recon) live
 * in their own arsenal apps and are listed at the bottom.
 * ============================================================ */
(() => {

function mountSimLab(body){
  const wrap = el('div',{class:'app', style:'height:100%'});

  // Honesty banner
  wrap.appendChild(el('div',{class:'card', style:'border-color:var(--accent)'},
    el('h3',{html:'🧪 Simulation Lab — training sandboxes'}),
    el('div',{class:'dim', style:'font-size:12px;line-height:1.6'},
      'Everything in this app is a SIMULATION. A browser sandbox has no raw sockets, no GPU, and no kernel access — so real brute-force against a remote target, real exploitation, and real post-exploit access are physically impossible here. These tools teach the workflow on a fake local target. When you need the real thing, use a real Kali install or the flashable ISO with native packages.')));

  const sims = NX.simModules || {};
  const ids = Object.keys(sims);
  if (!ids.length){
    wrap.appendChild(el('div',{class:'card'},'No simulation modules registered.'));
    body.appendChild(wrap);
    return;
  }

  const {box, panes} = NX.tabsUI(ids.map(id => (sims[id].icon||'🧪') + ' ' + sims[id].name));
  wrap.appendChild(box);
  const host = el('div',{style:'flex:1;min-height:0;display:flex;flex-direction:column'});
  panes.forEach(p => { p.style.flex='1'; p.style.minHeight='0'; host.appendChild(p); });
  wrap.appendChild(host);

  // Mount each simulator into its own pane (lazily on first view to keep startup light)
  const mounted = {};
  function mountPane(i){
    if (mounted[i]) return;
    const id = ids[i];
    try { sims[id].mount(panes[i]); mounted[i] = true; }
    catch(e){ panes[i].appendChild(el('div',{class:'dim', html:'failed to load module: '+esc(e.message)})); }
  }
  mountPane(0);
  box.querySelectorAll('.tab').forEach((t, i) => t.addEventListener('click', () => mountPane(i)));

  // Pointer to the REAL tools
  wrap.appendChild(el('div',{class:'card'},
    el('h3',{html:'✅ Need the real thing?'}),
    el('div',{class:'dim', style:'font-size:12px'},
      'These capabilities are genuinely implemented in browser JS — open them from the Arsenal:'),
    el('div',{class:'mini-list', style:'margin-top:8px'},
      ...[
        ['🔓 HashLab','MD5/SHA1/SHA256/SHA512 + dictionary cracking'],
        ['🔐 CryptVault','AES-256-GCM + PBKDF2'],
        ['📦 PacketDeck','real .pcap import + dissect'],
        ['🧲 DiskLab','real FAT/NTFS-style image forensics'],
        ['🔬 ForensicsLab','hashing, entropy, EXIF, ZIP metadata'],
        ['📡 nxmap / NexIntel','live DNS-over-HTTPS recon + public OSINT APIs']
      ].map(function(x){ return el('div',{class:'mini-item'},
        el('span',{class:'m-ic'},x[0]), el('span',{},x[1])); }))));

  body.appendChild(wrap);
}

NX.apps.simlab = { name:'Simulation Lab', icon:'🧪', cat:'Simulation',
                   desc:'all training simulators in one place', mount: mountSimLab };
})();
