/* ============================================================
 * NexHigh Linux — Host Bridge client
 * Talks to the user-launched local agent (tools/nx-bridge.js).
 * HONESTY-FIRST: a tool is reported REAL only when the bridge
 * actually detects it on the host and executes it successfully.
 * ============================================================ */
(() => {
  const BASE = 'http://127.0.0.1:4711';
  const TOKEN_KEY = 'nxh.bridge.token';

  /* Edition policy: the bridge can run real host programs, so classroom
   * editions refuse it here as well as in nxsh and the UI. */
  function editionGate(action){
    const p = window.NX && NX.editionPolicy;
    return p && p.bridgeBlocked ? p.bridgeBlocked(action || 'host') : null;
  }
  function editionRefusal(action){
    const gate = editionGate(action);
    return gate ? { ok: false, error: gate.reason + ' ' + gate.hint } : null;
  }

  const bridge = {
    live: (typeof location!=='undefined' && location.port==='8088'),
    connected: false,
    token: '',
    info: null,
    tools: [],
    lastError: '',

    loadToken(){
      try { this.token = localStorage.getItem(TOKEN_KEY) || ''; } catch(e){ this.token = ''; }
      // Do NOT auto-probe on page load: a stale token with the agent offline would
      // produce a failed fetch (CORS/console noise). Probe only on explicit user action.
    },
    setToken(t){
      const gate = editionGate('host');
      if (gate) { if (NX.toast) NX.toast('Host Bridge', gate.reason, 'warn'); return false; }
      this.token = String(t || '').trim();
      try {
        if (this.token) localStorage.setItem(TOKEN_KEY, this.token);
        else localStorage.removeItem(TOKEN_KEY);
      } catch(e){}
      return this.probe();
    },
    clearToken(){
      this.token = ''; this.tools = []; this.info = null; this.connected = false;
      try { localStorage.removeItem(TOKEN_KEY); } catch(e){}
      this.emit();
    },

    async probe(silent){
      this.lastError = '';
      const gate = editionGate('host');
      if (gate) { this.connected = false; this.tools = []; this.lastError = gate.reason; if (!silent && NX.toast) NX.toast('Host Bridge', gate.reason, 'warn'); this.emit(); return false; }
      if (this.live && NX.devplatform && NX.devplatform.live){
        const p = await NX.devplatform.live.probe();
        this.connected = !!p.ok; this.lastError = p.ok?'':(p.error||'live bridge unreachable');
        if (p.ok){
          const caps = await NX.devplatform.live.capabilities();
          this.info = { hostname:'booted-live-system', platform:caps.platform||'Linux', arch:'x86_64',
            available:caps.available||0, total:(caps.tools||[]).length };
          this.tools = (caps.tools||[]).map(t=>({name:t.name,path:t.path}));
        } else { this.info=null; this.tools=[]; }
        this.emit(); return this.connected;
      }
      if (!this.token){ this.connected = false; this.tools = []; this.emit(); return false; }
      try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 8000);
        const r = await fetch(BASE + '/capabilities', {
          headers: { 'Authorization': 'Bearer ' + this.token }, signal: ctl.signal
        });
        clearTimeout(timer);
        if (!r.ok) throw new Error('bridge returned HTTP ' + r.status);
        const data = await r.json();
        this.info = data; this.tools = data.tools || []; this.connected = true;
        this.emit();
        return true;
      } catch(e){
        this.connected = false; this.tools = [];
        this.lastError = String(e.message || e);
        this.emit();
        if (!silent && NX.toast) NX.toast('Host Bridge', 'not reachable: ' + this.lastError, 'warn');
        return false;
      }
    },

    async exec(cmd, args, timeout){
      const refusal = editionRefusal('exec');
      if (refusal) return refusal;
      if (this.live && NX.devplatform && NX.devplatform.live)
        return NX.devplatform.live.exec(cmd,args);
      if (!this.connected) return { ok:false, error:'bridge not connected' };
      try {
        const r = await fetch(BASE + '/exec', {
          method:'POST',
          headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer ' + this.token },
          body: JSON.stringify({ cmd, args: args || [], timeout: timeout || 10000 })
        });
        return await r.json();
      } catch(e){ return { ok:false, error:String(e.message||e) }; }
    },

    /* optional explicit matching Windows .exe/.msi download + launch;
       requires user confirmation + trusted source + verified SHA256. */
    async downloadInstall(options){
      const refusal = editionRefusal('exec');
      if (refusal) return refusal;
      if(this.live)return {ok:false,error:'Windows host feature only; matching Alpine .apk / separate Debian .deb / Linux routes are separate'};
      if(!this.connected)return {ok:false,error:'bridge not connected'};
      try{const r=await fetch(BASE+'/apps/download-install',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+this.token},body:JSON.stringify(options||{})});return await r.json();}
      catch(e){return {ok:false,error:String(e.message||e)};}
    },

    /* bundled apps - fixed keys only, never an arbitrary path */
    async listApps(){
      if(this.live)return {ok:false,error:'installed-app launching is a Windows host feature; on the live USB use apk'};
      if(!this.connected)return {ok:false,error:'bridge not connected'};
      try{const r=await fetch(BASE+'/apps',{headers:{'Authorization':'Bearer '+this.token}});return await r.json();}
      catch(e){return {ok:false,error:String(e.message||e)};}
    },
    async registerApp(key,name,exe){
      if(this.live)return {ok:false,error:'Windows host feature only'};
      if(!this.connected)return {ok:false,error:'bridge not connected'};
      try{const r=await fetch(BASE+'/apps/register',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+this.token},
        body:JSON.stringify({key,name,exe})});return await r.json();}
      catch(e){return {ok:false,error:String(e.message||e)};}
    },
    async unregisterApp(key){
      if(!this.connected)return {ok:false,error:'bridge not connected'};
      try{const r=await fetch(BASE+'/apps/unregister',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+this.token},
        body:JSON.stringify({key})});return await r.json();}
      catch(e){return {ok:false,error:String(e.message||e)};}
    },
    async apps(){
      if (!this.connected) return { ok:false, error:'bridge not connected' };
      try {
        const r = await fetch(BASE + '/apps', { headers:{ 'Authorization':'Bearer ' + this.token } });
        return await r.json();
      } catch(e){ return { ok:false, error:String(e.message||e) }; }
    },
    async launch(key){
      const refusal = editionRefusal('exec');
      if (refusal) return refusal;
      if (!this.connected) return { ok:false, error:'bridge not connected' };
      try {
        const r = await fetch(BASE + '/launch', {
          method:'POST',
          headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer ' + this.token },
          body: JSON.stringify({ key })
        });
        return await r.json();
      } catch(e){ return { ok:false, error:String(e.message||e) }; }
    },

    async shutdownSystem(){
      if(!this.connected)return {ok:false,error:'bridge not connected'};
      try{
        if(this.live){const r=await fetch('/cgi-bin/bridge.cgi?action=shutdown&args='+encodeURIComponent('SHUTDOWN'));return await r.json();}
        const r=await fetch(BASE+'/shutdown',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+this.token},body:JSON.stringify({confirm:'SHUTDOWN'})});return await r.json();
      }catch(e){return {ok:false,error:String(e.message||e)};}
    },

    emit(){
      try { document.dispatchEvent(new CustomEvent('nxh:bridge', { detail:{ connected:this.connected } })); } catch(e){}
    }
  };

  NX.bridge = bridge;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => bridge.loadToken());
  else bridge.loadToken();

  /* ---------- host tools registry (real, bridge-backed) ---------- */
  NX.hostTools = () => bridge.tools.map(t => Object.assign({}, t, {
    real: true, source: 'host bridge'
  }));

  /* ---------- nxsh commands ---------- */
  NX.cmds = NX.cmds || {};
  NX.cmds.host = { name:'host', desc:'run real host tools via the local bridge', usage:'status|list|<tool> [args…]',
    r: async (io, a) => {
      const refusal = editionRefusal('host');
      if (refusal){ io.err('host: ' + refusal.error); return; }
      const sub = (a && a[0] || 'status').toLowerCase();
      if (sub === 'status'){
        io.print('Host Bridge (' + (bridge.live?'LIVE LINUX CGI':'WINDOWS AGENT') + '): ' + (bridge.connected ? 'CONNECTED' : 'not connected'));
        if (bridge.connected && bridge.info)
          io.print(`host: ${bridge.info.hostname} (${bridge.info.platform}/${bridge.info.arch}) · ${bridge.info.available}/${bridge.info.total} tools detected`);
        if (bridge.lastError) io.dim('last error: ' + bridge.lastError);
        io.dim('connect with: bridge <token>  ·  open the Host Bridge app to manage');
        return;
      }
      if (sub === 'list'){
        if (!bridge.connected){ io.err('host: bridge not connected'); return; }
        io.print('REAL host tools detected (' + bridge.tools.length + '):');
        bridge.tools.forEach(t => io.print('  ' + t.name.padEnd(18) + ' ' + t.path));
        return;
      }
      // run a tool
      if (!bridge.connected){ io.err('host: bridge not connected — use the Host Bridge app'); return; }
      const cmd = sub, args = (a || []).slice(1);
      io.dim(`executing REAL host tool: ${cmd} ${args.join(' ')}`);
      const res = await bridge.exec(cmd, args, 15000);
      if (!res.ok){ io.err('host: ' + (res.error || 'execution failed')); return; }
      if (res.stdout) io.print(res.stdout.replace(/\s+$/,''));
      if (res.stderr) io.print('<span class="c-warn">' + res.stderr.replace(/\s+$/,'') + '</span>');
      io.dim(`— exit ${res.code} · ${res.ms!==undefined?res.ms+' ms':'timing n/a'} · ${res.source==='live-boot-linux'?'REAL (booted Linux via live bridge)':'REAL (host via bridge)'}`);
    }
  };
  NX.cmds.bridge = { name:'bridge', desc:'configure the local host bridge', usage:'<token>|status|off',
    r: async (io, a) => {
      const refusal = editionRefusal('host');
      if (refusal){ io.err('bridge: ' + refusal.error); return; }
      const v = (a && a[0] || 'status').toLowerCase();
      if (v === 'off'){ bridge.clearToken(); io.ok('bridge token cleared — disconnected'); return; }
      if (v === 'status'){ io.print('bridge: ' + (bridge.connected ? 'CONNECTED' : 'not connected')); return; }
      io.dim('connecting to local host bridge…');
      const ok = await bridge.setToken(v);
      if (ok) io.ok('bridge CONNECTED — ' + bridge.tools.length + ' real host tools detected. Try: host list');
      else io.err('bridge connect failed: ' + bridge.lastError + ' — make sure tools/nx-bridge.js is running');
    }
  };
})();
