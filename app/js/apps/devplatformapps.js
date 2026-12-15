/* ============================================================
 * Developer Platform apps — Dev Hub, DEB Inspector, Semver Lab
 * ============================================================ */
(() => {
  const D=NX.devplatform;
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  /* ---------- Dev Hub (sub-tools) ---------- */
  function catalogPane(pane){
    const list=el('div',{});
    let group='';
    D.CATALOG.forEach(c=>{
      if(c.group!==group){group=c.group;list.appendChild(el('h4',{style:'color:var(--accent);margin-top:8px;font-size:11px'},group));}
      const command=c.cmd+' '+c.args.join(' ');
      list.appendChild(el('div',{class:'card',style:'margin-bottom:6px'},
        el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;word-break:break-all'},esc(command)),
        el('div',{class:'dim',style:'font-size:10px;margin:4px 0'},esc(c.note)),
        el('button',{class:'btn sm',onclick:()=>navigator.clipboard?.writeText(command)
          .then(()=>NX.toast('Dev Hub','command copied','ok'))},'Copy command')));
    });
    pane.appendChild(el('div',{class:'card'},el('h3',{html:'Real developer commands'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},
        'Copy these into the real root shell (Alt+F2 on the booted USB), or approve them through the live bridge. Nothing runs automatically.'),list));
  }
  function builderPane(pane){
    const cmd=el('input',{type:'text',value:'apk',placeholder:'whitelisted command'});
    const args=el('input',{type:'text',value:'add nodejs npm',placeholder:'arguments (space separated)'});
    const status=el('div',{class:'dim',style:'font-size:11px;min-height:18px'});
    const out=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;max-height:180px;overflow:auto;background:var(--bg-1);padding:8px;border:1px solid var(--stroke)'});
    const run=el('button',{class:'btn primary'},'Approve & run on booted Linux');
    const copy=el('button',{class:'btn sm'},'Copy only');
    copy.addEventListener('click',()=>navigator.clipboard?.writeText(cmd.value+' '+args.value)
      .then(()=>NX.toast('Dev Hub','copied','ok')));
    run.addEventListener('click',async()=>{
      if(!NX.policy.get().allowHostBridge){
        status.textContent='Live/host execution is OFF in Settings → Privacy. Enable it to run real commands.';
        return;
      }
      const ok=await NX.runRequest('Run real Linux command?',
        cmd.value+' '+args.value+' — executes on the booted machine via the approved live bridge, logged, as root.');
      if(!ok.ok)return;
      status.textContent='running…';
      const r=await D.live.exec(cmd.value.trim(),args.value.trim().split(/\s+/).filter(Boolean));
      status.textContent=r.ok?('exit '+r.code+' · real='+!!r.real+' · source='+(r.source||'bridge')):('error: '+(r.error||'failed'));
      out.textContent=r.ok?String(r.stdout||'').slice(0,4000):JSON.stringify(r);
    });
    pane.appendChild(el('div',{class:'card'},el('h3',{html:'Command builder & live runner'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},
        'Only works when this GUI runs on the booted USB kiosk (port 8088). The live bridge enforces a fixed whitelist and rejects shell metacharacters.'),
      cmd,el('div',{style:'height:6px'}),args,el('div',{style:'height:7px'}),
      el('div',{class:'row'},run,copy),status,out));
  }
  function privilegePane(pane){
    pane.appendChild(el('div',{class:'card'},el('h3',{html:'Privileges — the honest rule'}),
      el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;word-break:break-word'},esc(D.PRIVILEGE_NOTE))));
  }
  function statusPane(pane){
    const box=el('div',{class:'kv'});
    async function refresh(){
      const p=await D.live.probe();
      const caps=p.ok?await D.live.capabilities():{ok:false};
      box.innerHTML='';
      [['On live kiosk origin',String(D.live.available)],['Bridge ping',p.ok?'OK':(p.error||'unreachable')],
        ['Platform',caps.platform||'—'],['Whitelisted tools present',caps.available!==undefined?caps.available:'—'],
        ['Host execution policy',NX.policy.get().allowHostBridge?'ON':'OFF']].forEach(x=>{
        box.appendChild(el('div',{class:'k'},x[0]));box.appendChild(el('div',{class:'v'},String(x[1])));
      });
      if(caps.tools){
        const t=el('div',{class:'card'},el('h3',{html:'Detected tools'}));
        caps.tools.slice(0,40).forEach(x=>t.appendChild(el('span',{class:'tag',style:'margin:2px'},x.name)));
        box.parentNode.appendChild(t);
      }
    }
    pane.appendChild(el('div',{class:'card'},el('h3',{html:'Live bridge status'}),
      el('button',{class:'btn sm',onclick:refresh},'Refresh'),box));
    refresh();
  }
  const defs=[
    {id:'catalog',name:'Package Catalog',mount:catalogPane},
    {id:'builder',name:'Command Builder',mount:builderPane},
    {id:'privilege',name:'Privilege Guide',mount:privilegePane},
    {id:'status',name:'Bridge Status',mount:statusPane}
  ];
  NX.subtoolApp('devhub','Developer Hub','Developer',
    'Real Linux/npm commands, a command builder with explicit approval, and honest privilege guidance.','code',defs);

  /* ---------- DEB inspector ---------- */
  function mountDeb(body){
    const fileI=el('input',{type:'file',accept:'.deb'});
    const out=el('div',{});
    fileI.addEventListener('change',()=>{
      const f=fileI.files[0];if(!f)return;out.innerHTML='<div class="dim">inspecting…</div>';
      const r=new FileReader();r.onload=async()=>{
        try{const d=await D.inspectDeb(new Uint8Array(r.result));out.innerHTML='';
          const box=el('div',{class:'kv'});
          [['package',d.package],['version',d.version],['architecture',d.architecture],
            ['depends',d.depends],['deb format',d.format],['control compression',d.compression],
            ['ar members',d.members.join(', ')],['description',d.description]].forEach(x=>{
            box.appendChild(el('div',{class:'k'},x[0]));box.appendChild(el('div',{class:'v mono'},String(x[1])));});
          out.appendChild(el('div',{class:'card'},el('h3',{html:'DEB metadata'}),box));
          out.appendChild(el('div',{class:'warn',style:'font-size:11px;margin-top:6px'},d.note));
        }catch(e){out.innerHTML='';out.appendChild(el('div',{class:'err'},e.message));}
      };r.readAsArrayBuffer(f);
    });
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'DEB Inspector'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},
        'Real ar-container parsing + control.tar.gz extraction in your browser. Reads metadata only — never installs. xz/zstd control archives are reported honestly as unsupported.'),fileI),out));
  }

  /* ---------- Semver Lab ---------- */
  function mountSemver(body){
    const a=el('input',{type:'text',value:'1.2.3'}),b=el('input',{type:'text',value:'1.10.0'});
    const cmp=el('div',{class:'tag'},'—');
    function run(){try{const c=D.compare(a.value,b.value);
      cmp.textContent=c===0?'equal':(c>0?a.value+' is newer':b.value+' is newer');cmp.className='tag ok';}
      catch(e){cmp.textContent=e.message;cmp.className='tag bad';}}
    a.addEventListener('input',run);b.addEventListener('input',run);
    const name=el('input',{type:'text',value:'my-tool'}),ver=el('input',{type:'text',value:'1.0.0'}),
      desc=el('input',{type:'text',value:'Offline developer utility'});
    const gen=el('button',{class:'btn primary'},'Generate package.json');
    const pkg=el('pre',{class:'mono',style:'font-size:11px;white-space:pre-wrap;max-height:220px;overflow:auto;background:var(--bg-1);padding:8px;border:1px solid var(--stroke)'});
    gen.addEventListener('click',()=>{try{
      const p=D.makePackage(name.value,ver.value,desc.value);
      const v=D.validatePackage(p);pkg.textContent=JSON.stringify(p,null,2)+'\n\nvalid: '+v.ok;
    }catch(e){pkg.textContent=e.message;}});
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'Semver Lab'}),
        el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real semantic-version parsing and comparison including prerelease ordering. `nxsh: semver <a> <b>`'),
        el('div',{class:'row'},a,b),el('div',{style:'height:7px'}),cmp),
      el('div',{class:'card'},el('h3',{html:'package.json generator'}),
        el('div',{class:'row'},name,ver,desc),el('div',{style:'height:7px'}),gen,pkg)));
    run();gen.click();
  }

  NX.apps.debinspect={name:'DEB Inspector',icon:'archive',cat:'Developer',desc:'real .deb metadata parser',mount:mountDeb};
  NX.apps.semverlab={name:'Semver Lab',icon:'tag',cat:'Developer',desc:'real semver compare + package.json',mount:mountSemver};
})();
