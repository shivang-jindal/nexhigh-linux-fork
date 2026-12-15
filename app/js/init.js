/* ============================================================
 * NexHigh Linux — init (bootstrap everything)
 * ============================================================ */
(() => {
  // restore theme
  try{
    const t = localStorage.getItem('nxh.theme');
    if(t) document.documentElement.dataset.theme = t;
  }catch(e){}

  // filesystem
  NX.FS.load();

  /* ---------- recipe layer (tools/iso-recipe.js bakes window.NX_RECIPE) ---------- */
  try{
    const R = window.NX_RECIPE;
    if(R){
      const F = NX.FS;
      if(R.hostname && F.resolve('/etc/hostname')) F.writeFile('/etc/hostname', R.hostname + '\n');
      if(R.motd && F.resolve('/etc/motd')) F.writeFile('/etc/motd', R.motd);
      if(R.osRelease){
        F.writeFile('/etc/os-release',
          `NAME="NexHigh Linux"\nVERSION="${R.osRelease.VERSION||'2.0 (Obsidian Serpent)'}"\nID=nexhigh\n`+
          `PRETTY_NAME="NexHigh Linux ${R.osRelease.VERSION||'2.0'} — ${R.osRelease.PRETTY_NAME||'Obsidian Serpent'}"\nHOME_URL="https://nexhigh.local"`);
      }
      if(R.theme){ document.documentElement.dataset.theme = R.theme; try{ localStorage.setItem('nxh.theme', R.theme); }catch(e){} }
      if(R.bannerTitle) document.title = R.bannerTitle;
      if(R.bootHint){ const h = document.querySelector('.login-hint'); if(h) h.textContent = 'Hint: ' + R.bootHint + ' — press Enter'; }
      NX.RECIPE = R;
    }
  }catch(e){ /* recipe layer must never break a boot */ }

  NX.FS.appendFile('/var/log/nx/sys',
    `[${new Date().toISOString()}] genesis — VFS mounted, persistence ONLINE` +
    (window.NX_RECIPE ? ` (recipe: ${window.NX_RECIPE.name||'custom'})` : '') + '\n', '/');

  // terminal shortcut for desktop icons
  NX.apps.terminal = { name:'nxsh Terminal', icon:'🖥️', cat:'System', desc:'nxsh multi-tab shell', mount: (b) => { const w = NX.Term.open(); } };
  // NOTE: launching via dock uses NX.open which would create a nested window; intercept:
  const rawOpen = NX.open;
  NX.open = function(id){
    if(id === 'terminal') return NX.Term.open();
    return rawOpen(id);
  };

  console.log('%c NexHigh Linux 2.0 — arsenal online ',
    'background:#00ff66;color:#04121c;font-weight:bold;padding:4px 10px;border-radius:4px');
})();
