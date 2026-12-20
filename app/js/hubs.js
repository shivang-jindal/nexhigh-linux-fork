/* ============================================================
 * NexHigh Hubs — grouped navigation
 * Consolidates the individual apps into 8 clearly-named suites so the dock
 * stays clean. Each hub lazily mounts its member apps into tabs.
 * Nothing is removed — every tool stays reachable inside its hub
 * and via the start menu / `tool` command.
 * ============================================================ */
(() => {
  const HUBS={
    security:{ name:'Security Lab', icon:'🔐', desc:'hashing · encryption · keys · passwords · encoding',
      members:['hashlab','vault','cipher','keyforge','jwtstudio','ciphernotes','filevault','csprng',
        'passaudit','hashbench','certparser','checklab','multicoder','encoding','freqanalysis','randtests','uuidstudio','codelab','kalilive','botshield'] },
    network:{ name:'Network Lab', icon:'🌐', desc:'recon · web · DNS · packets · risk analysis',
      members:['nmap','webrecon','osintel','httpforge','urlstudio','snoop','dnsdecode','ipv6tk','cidr',
        'punycode','hdranalyzer','packetforge','threatgraph','protocolref','mactool','geotools','websocket','vpnkit','localconnect','protonvpn','nexusconsole'] },
    forensics:{ name:'Forensics Lab', icon:'🔬', desc:'files · disks · images · packets · binaries',
      members:['forensics','pcap','disklab','logx','stego','imagelab','imgconvert','filetypes','encdetect',
        'audiolab','peparser','zipreader','bindiff','fim','streamzip','lineendings','binworkshop','carvingkit','elfparser','bencodereader','hexviewer'] },
    investigation:{ name:'Investigation Lab', icon:'🕵️', desc:'evidence · timelines · IOC · reports',
      members:['ledger','timeline','iocscan','beacon','irreport'] },
    education:{ name:'Education', icon:'shield', desc:'student mode + teacher console',
      members:['studentmode','teacherconsole','questionbank','classreport','sessionerrors','webfilter','learninglab'] },
    developer:{ name:'Developer Lab', icon:'code', desc:'dev hub · DEB inspector · semver · dev studio',
      members:['devhub','debinspect','semverlab','devstudio','hostbridge','appinstaller','hostapps','debiancompat','codeeditor','distrodownloader','kernellab','packages'] },
    games:{ name:'Game Lab', icon:'dice', desc:'offline lightweight games + HTML5 library',
      members:['arcade','gamelibrary','gamestore'] },
    utilities:{ name:'Utilities', icon:'🛠️', desc:'system · browser · files · reports · lab',
      members:['embedded','nexuslauncher','hostbridge','protonvpn','usermgr','files','report','settings','about',
        'kalicat','simlab','bootlab','diffstudio','regexlab','cronlab','cronnext','archives','tarwriter','csvexplorer','epochconv','jsonbeautify','devstudio','taskmgr','settings2','persistence','permcalc','basen','statslab','units','calculator','calendar','recyclebin','diskusage','memoryguard','checkverify','brandpalette','filesplit','markdown','treeexport','voicereader','clipboard','textlab','cloudidentity','passkeylab','heavydownloads','liveassistant','eventviewer','devicemgr','sysprops','notepad','paint','capture','charmap','controlpanel','diskclean','soundrec','camera','magnifier','osk','stickies','snapshots','netpower','searchfiles','localai','localworkspace','localconnect','drivesync','shutdown','mediahub','packages'] }
  };

  function mountHub(id, body){
    const hub=HUBS[id];
    const search=el('input',{type:'text',placeholder:'filter tools in '+hub.name+'…',
      'aria-label':'Filter tools in '+hub.name});
    const tabsBox=el('div',{class:'tabs', role:'tablist', 'aria-label':hub.name, style:'flex-wrap:wrap'});
    const panes=[]; const mounted={};
    const available=hub.members.filter(m=>NX.apps[m]);
    const select=(entry)=>{
      tabsBox.querySelectorAll('.tab').forEach(t=>{
        const on=t===entry.tab;
        t.classList.toggle('active',on);
        t.setAttribute('aria-selected',String(on));
        t.setAttribute('tabindex',on?'0':'-1');
      });
      panes.forEach(p=>{
        const on=p===entry;
        p.pane.style.display=on?'flex':'none';
        p.pane.setAttribute('aria-hidden',String(!on));
      });
      if(!mounted[entry.mem]){
        try{ NX.apps[entry.mem].mount(entry.pane); mounted[entry.mem]=true; }
        catch(e){ entry.pane.appendChild(el('div',{class:'err'},'failed to load '+NX.apps[entry.mem].name+': '+e.message)); }
      }
    };
    available.forEach((mem,idx)=>{
      const app=NX.apps[mem];
      const tabId='hub-'+id+'-tab-'+mem, paneId='hub-'+id+'-pane-'+mem;
      const tab=el('button',{class:'tab'+(idx?'':' active'),'data-key':mem,type:'button',
        role:'tab',id:tabId,'aria-controls':paneId,'aria-selected':String(!idx),tabindex:idx?'-1':'0'},
        NX.iconEl(mem,'sm'),app.name+(app.subtools?el('span',{class:'subcnt'},app.subtools.length+'▾'):null));
      const pane=el('div',{class:'tabpane',id:paneId,role:'tabpanel','aria-labelledby':tabId,
        'aria-hidden':String(!!idx),
        style:idx?'display:none;flex:1;min-height:0;flex-direction:column':'display:flex;flex:1;min-height:0;flex-direction:column'});
      const entry={tab,pane,mem};
      tabsBox.appendChild(tab); panes.push(entry);
      tab.addEventListener('click',()=>select(entry));
    });
    tabsBox.addEventListener('keydown',e=>{
      const i=panes.indexOf(panes.find(p=>p.tab===document.activeElement));
      if(i<0)return;
      let next=null;
      if(e.key==='ArrowRight')next=(i+1)%panes.length;
      else if(e.key==='ArrowLeft')next=(i-1+panes.length)%panes.length;
      else if(e.key==='Home')next=0;
      else if(e.key==='End')next=panes.length-1;
      if(next!==null){e.preventDefault();panes[next].tab.focus();select(panes[next]);}
    });
    search.addEventListener('input',()=>{
      const q=search.value.toLowerCase();
      panes.forEach(p=>{
        const show=!q||(NX.apps[p.mem].name+' '+NX.apps[p.mem].desc+' '+p.mem).toLowerCase().includes(q);
        p.tab.style.display=show?'':'none';
        if(!show)p.pane.style.display='none';
      });
    });
    body.appendChild(el('div',{class:'app',style:'height:100%'},
      el('div',{class:'card',style:'flex-shrink:0'},
        el('div',{class:'row'},el('h3',{},NX.iconEl('hub_'+id,'sm'),hub.name),el('div',{class:'spacer'}),
          el('span',{class:'tag'},available.length+' tools')),
        el('div',{class:'dim',style:'font-size:11px;margin:4px 0'},hub.desc),search),
      tabsBox,
      el('div',{style:'flex:1;min-height:0;display:flex;flex-direction:column'},
        ...panes.map(p=>p.pane))));
    // mount first
    if(panes.length && available.length){
      const first=panes[0];
      try{ NX.apps[first.mem].mount(first.pane); mounted[first.mem]=true; }
      catch(e){ first.pane.appendChild(el('div',{class:'err'},'failed to load: '+e.message)); }
    }
  }
  Object.keys(HUBS).forEach(id=>{
    const h=HUBS[id];
    NX.apps['hub_'+id]={name:h.name,icon:h.icon,cat:'Suites',desc:h.desc,
      mount:(body)=>mountHub(id,body)};
  });
  NX.hubs=HUBS;
})();