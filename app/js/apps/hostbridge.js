/* ============================================================
 * APP: Host Bridge — detect and use REAL tools on this machine
 * Requires the user to launch tools/nx-bridge.js and enter its token.
 * ============================================================ */
(() => {
  function mountHostBridge(body){
    const statusEl = el('span',{class:'tag'},'checking…');
    const tokenI = el('input',{type:'text', placeholder:'paste token from nx-bridge.js'});
    tokenI.value = NX.bridge.token || '';
    const connectBtn = el('button',{class:'btn primary'},'Connect');
    const disconnectBtn = el('button',{class:'btn'},'Disconnect');
    const toolsBox = el('div',{class:'mini-list'});
    const out = el('div',{class:'console', style:'min-height:160px;max-height:100%;overflow:auto'});
    const cmdI = el('input',{type:'text', placeholder:'tool name and args, e.g. nmap -F 127.0.0.1'});
    const runBtn = el('button',{class:'btn'},'Run on host');

    async function refresh(){
      const b = NX.bridge;
      if (b.connected){
        statusEl.textContent = '● CONNECTED'; statusEl.className = 'tag ok';
      } else {
        statusEl.textContent = '○ not connected'; statusEl.className = 'tag';
      }
      toolsBox.innerHTML = '';
      if (b.connected){
        const info = b.info;
        if (info) toolsBox.appendChild(el('div',{class:'dim',style:'font-size:11px;margin-bottom:6px'},
          `${info.hostname} · ${info.platform}/${info.arch} · ${info.available}/${info.total} tools detected`));
        b.tools.forEach(t=>toolsBox.appendChild(el('div',{class:'mini-item'},
          el('span',{class:'m-ic'},'✅'), el('span',{},t.name),
          el('span',{class:'dim',style:'margin-left:auto;font-size:10px'},t.path))));
        if (!b.tools.length) toolsBox.appendChild(el('div',{class:'dim'},'No whitelisted tools found on this host.'));
      } else {
        toolsBox.appendChild(el('div',{class:'dim',style:'font-size:12px;line-height:1.6'},
          'Start the local agent on the host machine:',
          el('div',{class:'mono',style:'color:var(--accent);margin-top:6px'},'node tools/nx-bridge.js'),
          el('div',{},'then paste the token it prints above and click Connect. Nothing runs until you connect. The agent listens on 127.0.0.1 only, uses a token, a command whitelist, and logs every execution.')));
      }
    }
    document.addEventListener('nxh:bridge', refresh);
    // If a token is already stored, silently re-probe when the app is opened.
    if (NX.bridge.token) NX.bridge.probe(true).then(refresh);
    else setTimeout(refresh, 60);

    connectBtn.addEventListener('click', async ()=>{
      const ok = await NX.bridge.setToken(tokenI.value);
      NX.toast('Host Bridge', ok ? 'connected — real host tools detected' : ('failed: '+NX.bridge.lastError), ok?'ok':'bad');
      refresh();
    });
    disconnectBtn.addEventListener('click', ()=>{
      NX.bridge.clearToken(); tokenI.value=''; out.innerHTML='';
      NX.toast('Host Bridge','disconnected','ok'); refresh();
    });
    async function run(){
      const line = cmdI.value.trim(); if(!line) return;
      const parts = line.split(/\s+/); const cmd = parts[0], args = parts.slice(1);
      out.appendChild(el('div',{class:'c-dim'},`$ ${line}`));
      if (!NX.bridge.connected){ out.appendChild(el('div',{class:'err'},'not connected')); return; }
      const res = await NX.bridge.exec(cmd, args, 20000);
      if (!res.ok) out.appendChild(el('div',{class:'err'},res.error||'failed'));
      else {
        if (res.stdout) out.appendChild(el('pre',{style:'white-space:pre-wrap;font-family:var(--mono);font-size:12px'},esc(res.stdout)));
        if (res.stderr) out.appendChild(el('div',{class:'warn'},esc(res.stderr)));
        out.appendChild(el('div',{class:'c-dim'},`— exit ${res.code} · ${res.ms} ms · REAL host execution`));
      }
      out.scrollTop = out.scrollHeight;
    }
    runBtn.addEventListener('click', run);
    cmdI.addEventListener('keydown', e=>{ if(e.key==='Enter') run(); });

    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},
        el('div',{class:'row'}, el('h3',{html:'🔌 Host Bridge — real tools on this machine'}), el('div',{class:'spacer'}), statusEl),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0 12px'},
          'When the local agent is running, the OS detects REAL tools installed on the host and executes them through it. Output is streamed back with exit codes and timing. Honest: without the bridge, network/GPU/hardware tools stay simulations.'),
        el('div',{class:'row'}, tokenI, connectBtn, disconnectBtn),
        el('div',{style:'margin-top:14px'}, el('h3',{html:'detected host tools'}), toolsBox)),
      el('div',{class:'card'},
        el('h3',{html:'Execute a real host tool'}),
        el('div',{class:'row'}, cmdI, runBtn),
        el('div',{style:'margin-top:10px'},out))));
  }

  NX.apps.hostbridge = { name:'Host Bridge', icon:'🔌', cat:'Ops',
    desc:'detect & run real installed host tools', mount:mountHostBridge };
})();
