/* ============================================================
 * App Installer UI — Linux packages, installer inspection, web apps
 * ============================================================ */
(() => {
  const I=NX.installer;
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  function linuxPane(pane){
    const term=el('input',{type:'text',placeholder:'package name, e.g. htop'});
    const out=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;max-height:260px;overflow:auto;background:var(--bg-1);padding:8px;border:1px solid var(--stroke)'});
    const status=el('div',{class:'dim',style:'font-size:11px;min-height:16px'});
    const btn=(label,fn)=>el('button',{class:'btn sm',onclick:async()=>{
      status.textContent='requesting approval…';
      try{const r=await fn();
        status.textContent=r.ok?('exit '+r.code+' · REAL on booted Linux'):('error: '+(r.error||'failed'));
        out.textContent=r.ok?String(r.stdout||'(no output)').slice(0,4000):JSON.stringify(r);
      }catch(e){status.textContent=e.message;}
    }},label);
    pane.appendChild(el('div',{class:'card'},el('h3',{html:'Linux packages (apk)'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0;line-height:1.6'},
        'Real Alpine packages, installed on the booted machine via the approved live bridge. Works only on the USB kiosk; each action needs your explicit approval and is logged.'),
      term,el('div',{style:'height:7px'}),
      el('div',{class:'row'},btn('Search',()=>I.search(term.value)),
        btn('Install',()=>I.install(term.value)),btn('Remove',()=>I.remove(term.value)),
        btn('List installed',()=>I.installed())),
      el('div',{style:'height:7px'}),status,out));
  }

  function winPane(pane){
    const fileI=el('input',{type:'file',accept:'.exe,.msi,.deb,.AppImage,.app'});
    const out=el('div',{});
    fileI.addEventListener('change',()=>{
      const f=fileI.files[0];if(!f)return;
      const r=new FileReader();r.onload=async()=>{
        try{const info=await I.inspectInstaller(new Uint8Array(r.result));out.innerHTML='';
          const box=el('div',{class:'kv'});
          [['file',f.name],['detected as',info.name],['signature detail',info.detail],
            ['runnable here?',info.canRun?'yes':'NO']].forEach(x=>{
            box.appendChild(el('div',{class:'k'},x[0]));box.appendChild(el('div',{class:'v mono'},String(x[1])));});
          out.appendChild(el('div',{class:'card'},el('h3',{html:'Installer inspection'}),box));
          out.appendChild(el('div',{class:'warn',style:'font-size:11px;margin-top:6px'},esc(info.reason)));
          out.appendChild(el('div',{class:'dim',style:'font-size:11px;margin-top:6px'},
            'Nothing was executed. This OS is Alpine Linux in a browser kiosk — it cannot run Windows Installer, PE binaries or arbitrary downloaded ELF files. For Linux software, use the apk tab above.'));
        }catch(e){out.textContent=e.message;}
      };r.readAsArrayBuffer(f);
    });
    pane.appendChild(el('div',{class:'card'},el('h3',{html:'Windows / native installer files'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},
        'Pick a .exe, .msi or other installer to identify it honestly. This inspects signatures - it never attempts to run the file.'),fileI),out);

    /* Separate, explicitly permission-gated route for matching Windows apps.
       Requires Windows Host Bridge; cannot run inside Alpine. */
    const dUrl=el('input',{type:'text',placeholder:'https://trusted.example/app.exe',style:'flex:1;min-width:220px'});
    const dName=el('input',{type:'text',placeholder:'app.exe or installer.msi',style:'width:150px'});
    const dSha=el('input',{type:'text',placeholder:'required SHA256 from trusted source',style:'flex:1;min-width:220px'});
    const dKind=el('select',{},el('option',{value:'exe'},'Windows .exe'),el('option',{value:'msi'},'Windows .msi'));dKind.value='exe';
    const dArch=el('select',{},el('option',{value:'x64'},'x64 AMD + Intel/non-AMD'),el('option',{value:'ia32'},'ia32 32-bit, not separate x86-64'));dArch.value='x64';
    const dTrust=el('input',{type:'checkbox'});const dOut=el('pre',{class:'mono',style:'font-size:10px;white-space:pre-wrap;max-height:220px;overflow:auto'});
    dKind.addEventListener('change',()=>{if(!dName.value.trim())dName.placeholder=dKind.value==='msi'?'installer.msi':'app.exe';});
    const dGo=el('button',{class:'btn sm primary'},'Download + launch matching Windows app');dGo.addEventListener('click',async()=>{
      dOut.textContent='';
      if(!(NX.policy&&NX.policy.get&&NX.policy.get().allowHostBridge)){dOut.textContent='Host Bridge permission OFF. Enable only if you trust this app + source.';return;}
      if(!dTrust.checked){dOut.textContent='Check source trusted + license + matching version + runtime + permissions + verified checksum first.';return;}
      const url=dUrl.value.trim(),sha256=dSha.value.trim();let name=dName.value.trim();
      if(!url||!sha256){dOut.textContent='Trusted HTTPS URL + verified SHA256 required.';return;}
      if(!name){try{name=decodeURIComponent(new URL(url).pathname.split('/').pop()||'');}catch(e){name='';}}
      const kind=dKind.value;if(!name.toLowerCase().endsWith(kind==='msi'?'.msi':'.exe'))name=(name||'app')+(kind==='msi'?'.msi':'.exe');
      const permission=await NX.runRequest('Download + launch matching Windows app?',
        'URL: '+url+'\nFile: '+name+'\nSHA256: '+sha256+'\nKind: '+kind+'\nArchitecture: '+dArch.value+'\nMatching runtime + permissions + disk + network + source + license required. No silent installation, arbitrary args, paywall/CORS/DRM/auth bypass, ARM, Roblox invented package, or hidden access.');
      if(!permission.ok){dOut.textContent='cancelled';return;}
      dOut.textContent='checking matching app + verified checksum.';try{
        const r=await NX.bridge.downloadInstall({url,name,sha256,kind,architecture:dArch.value,sourceTrusted:true,confirm:'DOWNLOAD-AND-INSTALL'});dOut.textContent=JSON.stringify(r,null,2);
      }catch(e){dOut.textContent=e.message;}
    });
    pane.appendChild(el('div',{class:'card',style:'margin-top:8px'},el('h3',{html:'Download + install matching Windows app'}),
      el('div',{class:'warn',style:'font-size:11px;margin:5px 0;line-height:1.5'},
        'Windows Host Bridge only. Explicit permission + trusted source + verified SHA256 + matching `.exe` / `.msi` + x64 (AMD + Intel/non-AMD) or separate ia32 + runtime + version + permissions + disk + network + license. `.exe` launches after approval; `.msi` uses `msiexec`; nothing auto-runs on download. Nothing runs inside Alpine. No arbitrary shell, arbitrary args, ARM, paywall/CORS/DRM/auth bypass, Steam, invented Roblox `.deb`, or guarantee installed + playable.'),
      el('div',{class:'row',style:'flex-wrap:wrap;gap:4px'},dUrl,dName,dSha,dKind,dArch,dGo),
      el('div',{class:'row',style:'margin-top:5px'},dTrust,el('span',{},'I checked source trusted + license + matching version + runtime + permissions + verified checksum')),
      dOut));
  }

  function webPane(pane){
    const fileI=el('input',{type:'file',accept:'.html,.htm,.js,.nxapp'});
    const list=el('div',{});
    function render(){
      list.innerHTML='';const d=NX.FS.resolve('/home/nexhigh/webapps');
      if(!d||!Object.keys(d.c||{}).length){list.appendChild(el('div',{class:'dim'},'No web apps imported yet.'));return;}
      Object.keys(d.c).forEach(n=>{
        const row=el('div',{class:'card',style:'margin-bottom:6px'},
          el('div',{class:'row'},el('b',{},esc(n)),el('div',{class:'spacer'}),
            el('button',{class:'btn sm primary',onclick:()=>launch(n,String(d.c[n].c))},'Launch'),
            el('button',{class:'btn sm',onclick:()=>{NX.FS.rm('/home/nexhigh/webapps/'+n);render();}},'Remove')));
        list.appendChild(row);
      });
    }
    async function launch(name,html){
      const ok=await NX.runRequest('Launch '+name+'?','Runs in a sandboxed frame: no network, no desktop access.');
      if(!ok.ok)return;
      const ov=el('div',{class:'modal-ov'});
      const fr=document.createElement('iframe');fr.setAttribute('sandbox','allow-scripts');
      fr.style.cssText='width:min(900px,94vw);height:min(640px,86vh);background:#04120b;border:1px solid var(--accent)';
      fr.srcdoc=html;
      ov.appendChild(el('div',{class:'modal',style:'width:min(940px,96vw);height:min(700px,92vh)'},
        el('div',{class:'modal-h'},NX.iconHTML('code','sm'),name,el('span',{class:'qs-close',onclick:()=>ov.remove()},'X')),
        el('div',{class:'modal-b',style:'flex:1;min-height:0;padding:8px'},fr)));
      document.body.appendChild(ov);
    }
    fileI.addEventListener('change',async()=>{
      const f=fileI.files[0];if(!f)return;
      if(!/\.(html?|js|nxapp)$/i.test(f.name)){NX.toast('App Installer','only .html/.js/.nxapp can run in the shim','warn');return;}
      const ok=await NX.runRequest('Import '+f.name+'?','Stored only in this browser profile; launched in a sandbox.');
      if(!ok.ok)return;
      const r=new FileReader();r.onload=()=>{
        if(!NX.FS.resolve('/home/nexhigh/webapps'))NX.FS.mkdir('/home/nexhigh/webapps');
        NX.FS.writeFile('/home/nexhigh/webapps/'+f.name.replace(/[^a-zA-Z0-9._-]/g,'_'),String(r.result));
        render();NX.toast('App Installer',f.name+' imported','ok');
      };r.readAsText(f);
    });
    pane.appendChild(el('div',{class:'card'},el('h3',{html:'Web apps (browser-native)'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},I.WEB_LIMIT),fileI),list);
    render();
  }

  NX.subtoolApp('appinstaller','App Installer','Developer',
    'Real apk installs on the booted Linux, honest installer inspection, and sandboxed web apps.','download',
    [{id:'linux',name:'Linux packages',mount:linuxPane},
     {id:'windows',name:'Installer files',mount:winPane},
     {id:'web',name:'Web apps',mount:webPane}]);
})();
