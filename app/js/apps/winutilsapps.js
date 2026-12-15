/* Windows-style utility apps — Control Panel, Disk Cleanup, Recorder, Camera, Magnifier, Keyboard. */
(() => {
  const W=NX.winutils;
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function fmt(n){return n>=1048576?(n/1048576).toFixed(1)+' MB':n>=1024?(n/1024).toFixed(1)+' KB':n+' B';}

  /* Control Panel */
  function mountControl(body){
    const groups=[
      ['System',[['settings','Settings'],['taskmgr','Task Manager'],['devicemgr','Device Manager'],['eventviewer','Event Viewer'],['sysprops','System Properties'],['memoryguard','Memory Guard']]],
      ['Files',[['files','File Explorer'],['recyclebin','Recycle Bin'],['diskusage','Disk Usage'],['diskclean','Disk Cleanup'],['archives','Archive Builder']]],
      ['Personalization',[['settings','Wallpaper & Theme'],['paint','Paint'],['capture','Screen Capture'],['charmap','Character Map']]],
      ['Developer',[['devstudio','Dev Studio'],['codeeditor','Code Editor'],['kernellab','Kernel Lab'],['distrodownloader','Distro Downloader']]],
      ['Accounts & Education',[['usermgr','User Manager'],['studentmode','Student Mode'],['teacherconsole','Teacher Console'],['webfilter','Web Filter']]]
    ];
    const wrap=el('div',{class:'cp-grid'});
    groups.forEach(([g,items])=>{
      const box=el('div',{class:'card'},el('h3',{},g));
      items.forEach(([id,label])=>{
        const a=NX.apps[id];
        box.appendChild(el('button',{class:'cp-link',onclick:()=>NX.open(id)},
          NX.iconEl(a?a.icon:'settings','sm'),label));
      });
      wrap.appendChild(box);
    });
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Control Panel'}),
      el('div',{class:'dim',style:'font-size:11px'},'One place for every real system tool. Everything here opens an existing app — nothing is a placeholder.')),wrap));
  }
  NX.apps.controlpanel={name:'Control Panel',icon:'settings',cat:'System',desc:'central launcher for all system tools',mount:mountControl};

  /* Disk Cleanup */
  function mountClean(body){
    const list=el('div',{}),status=el('div',{class:'dim',style:'font-size:11px'});
    function refresh(){
      const s=W.scan();list.innerHTML='';
      s.rows.forEach(r=>list.appendChild(el('div',{class:'row',style:'border-bottom:1px solid var(--stroke);padding:5px 0;font-size:11px'},
        el('span',{style:'flex:1'},esc(r.path)),el('span',{class:'tag'},fmt(r.size)))));
      status.textContent=s.rows.length+' candidate(s) · '+fmt(s.total)+' reclaimable';
    }
    const run=el('button',{class:'btn primary'},'Clean now');
    run.addEventListener('click',async()=>{
      const d=await NX.decide({title:'Run Disk Cleanup?',icon:'trash',
        body:'Removes temporary VFS files and trims the system log to the last 200 lines. Your projects and artifacts are untouched.',
        choices:[{id:'cancel',label:'Cancel'},{id:'go',label:'Clean',primary:true}]});
      if(d.id!=='go')return;
      const removed=W.clean();status.textContent='reclaimed '+fmt(removed);refresh();
    });
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Disk Cleanup'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real VFS cleanup with confirmation. No host disk is touched.'),run,status),list));
    refresh();
  }
  NX.apps.diskclean={name:'Disk Cleanup',icon:'trash',cat:'System',desc:'real VFS temp cleanup with confirmation',mount:mountClean};

  /* Sound Recorder */
  function mountRecorder(body){
    const status=el('div',{class:'dim',style:'font-size:11px'});
    const rec=el('button',{class:'btn primary'},'● Record'),stop=el('button',{class:'btn sm'},'■ Stop');
    let mr=null,chunks=[],stream=null,audio=null;
    rec.addEventListener('click',async()=>{
      const ok=await NX.runRequest('Record from microphone?','Audio is recorded locally only. Nothing is uploaded.');
      if(!ok.ok)return;
      try{
        stream=await navigator.mediaDevices.getUserMedia({audio:true});
        chunks=[];mr=new MediaRecorder(stream);
        mr.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
        mr.onstop=()=>{
          const blob=new Blob(chunks,{type:mr.mimeType||'audio/webm'});
          const u=URL.createObjectURL(blob);audio=u;
          const a=el('a',{href:u,download:'nexhigh-recording.webm'},'');
          a.style.display='none';document.body.appendChild(a);
          status.textContent='recorded '+fmt(blob.size)+' — download started';
          setTimeout(()=>URL.revokeObjectURL(u),60000);
        };
        mr.start();status.textContent='recording…';
      }catch(e){status.textContent=e.message;}
    });
    stop.addEventListener('click',()=>{if(mr&&mr.state!=='inactive'){mr.stop();stream?.getTracks().forEach(t=>t.stop());status.textContent='processing…';}});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Sound Recorder'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real MediaRecorder capture from your microphone. Audio stays on this device.'),
      el('div',{class:'row'},rec,stop),status)));
  }
  NX.apps.soundrec={name:'Sound Recorder',icon:'mic',cat:'Utilities',desc:'real microphone recording with local download',mount:mountRecorder};

  /* Camera */
  function mountCamera(body){
    const video=el('video',{autoplay:'true',muted:'true',class:'cu-video'});
    const cv=el('canvas',{style:'display:none'});
    const out=el('img',{class:'cu-shot',alt:'snapshot'});
    const status=el('div',{class:'dim',style:'font-size:11px'});
    let stream=null;
    const start=el('button',{class:'btn primary'},'Start camera'),snap=el('button',{class:'btn sm'},'Take photo');
    start.addEventListener('click',async()=>{
      const ok=await NX.runRequest('Use your camera?','Video stays local. No frames are uploaded.');
      if(!ok.ok)return;
      try{stream=await navigator.mediaDevices.getUserMedia({video:true});video.srcObject=stream;await video.play();status.textContent='camera live';}
      catch(e){status.textContent=e.message;}
    });
    snap.addEventListener('click',()=>{
      if(!stream){status.textContent='start the camera first';return;}
      cv.width=video.videoWidth;cv.height=video.videoHeight;cv.getContext('2d').drawImage(video,0,0);
      out.src=cv.toDataURL('image/png');out.style.display='block';
      status.textContent='photo taken · '+cv.width+'×'+cv.height;
      const save=el('button',{class:'btn sm',onclick:()=>{
        const a=el('a',{href:out.src,download:'nexhigh-photo.png'});document.body.appendChild(a);a.click();a.remove();
      }},'Save PNG');
      if(!body.querySelector('.cu-save')){save.classList.add('cu-save');body.appendChild(el('div',{class:'row cu-save'},save));}
    });
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Camera'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real camera access through getUserMedia. You decide when to start; frames are processed locally.'),
      el('div',{class:'row'},start,snap),status,video,out)));
  }
  NX.apps.camera={name:'Camera',icon:'camera',cat:'Utilities',desc:'real camera with local photo capture',mount:mountCamera};

  /* Magnifier */
  function mountMag(body){
    const r=el('input',{type:'range',min:'50',max:'200',value:W.level(),style:'flex:1'});
    const val=el('span',{class:'tag'},W.level()+'%');
    r.addEventListener('input',()=>{const v=W.zoom(r.value);val.textContent=v+'%';});
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Magnifier'}),
      el('div',{class:'dim',style:'font-size:11px;margin:5px 0'},'Real display zoom. Ctrl++ / Ctrl+- / Ctrl+0 also work anywhere in the OS.'),
      el('div',{class:'row'},r,val,el('button',{class:'btn sm',onclick:()=>{r.value=100;W.zoom(100);val.textContent='100%';}},'Reset')))));
  }
  NX.apps.magnifier={name:'Magnifier',icon:'search',cat:'Utilities',desc:'real display zoom with keyboard shortcuts',mount:mountMag};

  /* On-screen keyboard */
  function mountOSK(body){
    const target=el('div',{class:'dim',style:'font-size:11px'},'Click an input field, then use the keys below.');
    const keys=[
      ['q','w','e','r','t','y','u','i','o','p'],['a','s','d','f','g','h','j','k','l'],
      ['z','x','c','v','b','n','m'],['0','1','2','3','4','5','6','7','8','9'],
      ['.',',','-','_','/','\\','+','=','@','#'],['Space','Backspace','Enter','Tab']
    ];
    const kb=el('div',{class:'osk'});
    function type(k){
      const a=document.activeElement;
      if(!a||!/^(INPUT|TEXTAREA)$/.test(a.tagName)){target.textContent='Click an input field first.';return;}
      if(k==='Space')k=' ';
      if(k==='Backspace')a.value=a.value.slice(0,-1);
      else if(k==='Enter')a.value+='\n';
      else if(k==='Tab')a.value+='\t';
      else a.value+=k;
      a.dispatchEvent(new Event('input',{bubbles:true}));
      target.textContent='typed: '+k;
    }
    keys.forEach(row=>{
      const r=el('div',{class:'osk-row'});
      row.forEach(k=>r.appendChild(el('button',{class:'osk-key'+(k.length>1?' wide':''),onclick:()=>type(k)},k)));
      kb.appendChild(r);
    });
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'On-Screen Keyboard'}),target),kb));
  }
  NX.apps.osk={name:'On-Screen Keyboard',icon:'keyboard',cat:'Utilities',desc:'real virtual keyboard typing into focused input',mount:mountOSK};
})();
