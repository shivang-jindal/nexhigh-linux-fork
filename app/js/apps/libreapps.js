/* ============================================================
 * Libre apps — Game Store, Kali Live Tools, Debian Compat
 * ============================================================ */
(() => {
  const L=NX.libretools;
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  function mountGames(body){
    const list=el('div',{});const out=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;max-height:180px;overflow:auto;background:var(--bg-1);padding:8px;border:1px solid var(--stroke)'});
    function render(){
      list.innerHTML='';
      L.GAMES.forEach(g=>list.appendChild(el('div',{class:'card',style:'margin-bottom:6px'},
        el('div',{class:'row'},el('b',{},g.name),el('div',{class:'spacer'}),
          el('button',{class:'btn sm',onclick:async()=>{
            const r=await L.searchGame(g.pkg);out.textContent=r.ok?String(r.stdout||'').slice(0,1500):(r.error||'failed');
          }},'Search'),
          el('button',{class:'btn sm primary',onclick:async()=>{
            const r=await L.installGame(g.pkg);out.textContent=r.ok?('installed '+g.pkg+'\n'+String(r.stdout||'').slice(0,1500)):(r.error||'failed');
          }},'Install')),
        el('div',{class:'dim',style:'font-size:10px'},'apk: '+g.pkg+' · '+esc(g.note)))));
    }
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'Linux Game Store'}),
        el('div',{class:'dim',style:'font-size:11px;margin:5px 0;line-height:1.6'},
          'Real Alpine packages installed with apk on the booted machine. Each install/search needs your approval and runs through the live bridge. Games appear in the desktop menu of the booted Linux — not inside the browser shim. Needs network on first install.'),out),list));
    render();
  }

  function mountKali(body){
    const list=el('div',{});const out=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;max-height:200px;overflow:auto;background:var(--bg-1);padding:8px;border:1px solid var(--stroke)'});
    L.KALI.forEach(([tool,desc])=>list.appendChild(el('div',{class:'row',style:'border-bottom:1px solid var(--stroke);padding:5px 0'},
      el('span',{style:'width:120px;font-weight:700'},tool),
      el('span',{style:'flex:1;font-size:11px'},desc),
      el('button',{class:'btn sm',onclick:async()=>{
        let args=[];
        if(tool==='dig'||tool==='whois')args=['example.com'];
        const r=await L.runKali(tool,args);
        out.textContent=(tool+'\n')+(r.ok?String(r.stdout||'').slice(0,2000):(r.error||'failed'));
      }},'Run'))));
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'Kali Live Tools'}),
        el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},
          'Real binaries on the booted Linux via the live bridge. Availability depends on what is installed (apk add). Hardware-dependent tools need the right adapter/GPU. Nothing runs without approval.'),out),list));
  }

  function mountDebian(body){
    const actions=el('div',{class:'row',style:'flex-wrap:wrap;gap:6px'});
    const arg=el('input',{type:'text',placeholder:'optional argument (.deb path or binary)'});
    const out=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;max-height:220px;overflow:auto;background:var(--bg-1);padding:8px;border:1px solid var(--stroke)'});
    async function act(a){
      out.textContent=a+'… (approval required)';
      try{const r=await L.debian(a,a==='status'?'':arg.value);
        out.textContent=r.ok?String(r.stdout||'(no output)').slice(0,3000):(r.error||'failed');
      }catch(e){out.textContent=e.message;}
    }
    [['status','Status'],['prepare','Prepare Debian rootfs'],['install','Install .deb'],['run','Run Debian binary'],['remove','Remove rootfs']].forEach(([a,label])=>
      actions.appendChild(el('button',{class:'btn sm'+(a==='status'?' primary':''),onclick:()=>act(a)},label)));
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'Debian / Ubuntu Compatibility'}),
        el('div',{class:'warn',style:'font-size:11px;line-height:1.7;margin:5px 0'},
          'Alpine uses musl libc; .deb files need glibc. This option uses proot + debootstrap to build a Debian rootfs under /opt/nexhigh/debian-root — it does NOT replace Alpine or touch your disk layout. Prepare needs internet and several hundred MB. Every action is operator-approved and logged. Games installed this way run on the booted Linux, not inside the browser.'),
        actions,el('div',{style:'height:7px'}),arg),out));
    act('status');
  }

  NX.apps.gamestore={name:'Game Store',icon:'dice',cat:'Games',desc:'real Alpine game packages via apk',mount:mountGames};
  NX.apps.kalilive={name:'Kali Live Tools',icon:'bolt',cat:'Security',desc:'real installed security binaries on booted Linux',mount:mountKali};
  NX.apps.debiancompat={name:'Debian Compat',icon:'box',cat:'Developer',desc:'operator-run proot Debian rootfs for .deb',mount:mountDebian};
})();
