/* Drive Sync + Shutdown apps. */
(() => {
  const S=()=>NX.driveSync; 
  function paintStatus(elx){const x=S().state();elx.textContent='supported '+x.supported+' · enabled '+x.enabled+' · auto '+x.auto+' · shutdown sync '+x.onShutdown+' · backup '+x.backup+' · folder chosen '+x.hasHandle+'\nlast sync '+(x.lastSync||'never')+'\nlast restore '+(x.lastRestore||'never')+'\nlast error '+(x.lastError||'none')+'\nfile '+x.file;}

  function mountDrive(body){
    const status=el('pre',{class:'dim',style:'font-size:11px;white-space:pre-wrap;background:#000;color:#00ff66;padding:8px'});
    function refresh(){paintStatus(status);}
    const choose=el('button',{class:'btn primary'},'Choose drive / folder');choose.addEventListener('click',async()=>{try{await S().chooseDrive();msg('folder chosen');refresh();}catch(e){msg(e.message,true);}});
    const sync=el('button',{class:'btn primary'},'Sync now');sync.addEventListener('click',async()=>{await S().syncNow();refresh();});
    const restore=el('button',{class:'btn sm'},'Restore from drive');restore.addEventListener('click',async()=>{await S().restoreFromDrive();refresh();});
    const disconnect=el('button',{class:'btn sm'},'Disconnect + disable');disconnect.addEventListener('click',async()=>{await S().disconnect();msg('disconnected');refresh();});
    const backup=el('button',{class:'btn sm'},'Sync + backup copy');backup.addEventListener('click',async()=>{await S().createBackup();refresh();});
    function checkbox(label,key,setter){const i=el('input',{type:'checkbox',checked:S().state()[key]});i.addEventListener('change',()=>{setter(i.checked);refresh();});return el('label',{style:'display:block;font-size:12px;margin:4px 0'},i,' '+label);}
    function msg(s,bad){if(NX.toast)NX.toast('Drive Sync',s,bad?'bad':'ok');}
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{},'Sync data with drive'),el('p',{class:'dim',style:'font-size:11px;line-height:1.5'},
        'Choose a folder on any mounted drive (USB pen drive, internal drive, or shared folder you can write to). Writes `nexhigh-profile.nxhprofile`. Syncs NexHigh `nxh.*` profile keys incl. VFS, settings, notes, reports, accounts. No cloud; no auto-dispatch; no drive formatting; no physical eject.'),
        el('div',{class:'row',style:'flex-wrap:wrap;gap:4px'},choose,sync,backup,restore,disconnect),
        checkbox('Enable Drive Sync','enabled',v=>S().setEnabled(v)),checkbox('Auto-sync every minute (explicit opt-in)','auto',v=>S().setAuto(v)),checkbox('Sync on NexHigh shutdown button','onShutdown',v=>S().setOnShutdown(v)),checkbox('Create timestamped backup copy','backup',v=>S().setBackup(v))),
      el('div',{class:'card'},el('h3',{},'Manual fallback'),
        el('p',{class:'dim',style:'font-size:11px'},'If your browser lacks File System Access API, use **Storage, Export & Reset → Export profile**; copy the `.nxhprofile` file yourself to the drive; import later. Fat32/FAT32 drives need <4 GB per file; NexHigh profiles normally are small. Keep backups.')),
      status));refresh();
  }

  function mountShutdown(body){
    const status=el('div',{class:'dim',style:'font-size:11px;line-height:1.6;white-space:pre-wrap'});
    const p=S().state();
    status.textContent='Drive Sync '+(p.enabled?'ON':'OFF')+(p.enabled&&p.onShutdown?' + sync-on-shutdown':'')+'\nBrowser shim shutdown saves local data; OS shutdown requires separately launched Host Bridge permission.';
    async function shutdown(mode){
      const title=mode==='os'?'Sync + shut down computer?':'Sync + close NexHigh?';const bodyText=mode==='os'
        ?'Sync your NexHigh profile to your chosen drive if enabled, then power off. Unsaved work in other programs is your responsibility. No physical USB eject/wipe.'
        :'Sync your NexHigh profile to your chosen drive if enabled, then close this NexHigh session. A browser page cannot always force a window to close.';
      const d=await NX.decide({title,icon:'shielderr',body:bodyText,lines:[{text:'This cannot be undone. Confirm shutdown.',cls:'danger'}],input:true,placeholder:'SHUTDOWN',choices:[{id:'cancel',label:'Cancel'},{id:'go',label:mode==='os'?'Sync + power off':'Sync + shutdown',primary:true,requireTyped:'SHUTDOWN'}]});
      if(d.id!=='go'){status.textContent='cancelled';return;}
      const sync=await S().shutdownSync();if(sync.ok===false){status.textContent='Sync failed; shutdown stopped: '+(sync.error||'');return;}
      FS.save();try{sessionStorage.setItem('nxh.cleanShutdown',new Date().toISOString());}catch(e){}
      if(mode==='os'){
        if(!NX.bridge||!NX.bridge.connected){status.textContent='Synced. Host Bridge not connected; cannot power off OS. Shut down manually.';return;}
        const ok=await NX.runRequest('Power off this computer?','Sync completed. Fixed shutdown request to Host Bridge. Confirm.');if(!ok.ok){status.textContent='Synced. Power-off cancelled.';return;}
        const r=await NX.bridge.shutdownSystem();if(!r.ok){status.textContent='Synced. Power-off failed: '+(r.error||'');return;}status.textContent='Synced. Power-off requested.';return;
      }
      // Browser shim shutdown. Also try closing a script-opened window; show safe screen.
      const safe=document.createElement('div');safe.style.cssText='position:fixed;inset:0;background:#000;color:#00ff66;z-index:99999;padding:40px;font-family:monospace;text-align:center';safe.textContent='NexHigh shutdown complete. You may close this window.';document.body.innerHTML='';document.body.appendChild(safe);try{window.close();}catch(e){}
    }
    const shutdownCard=el('div',{class:'card'},el('h3',{},'Shutdown'),
      el('p',{},'Safe shutdown syncs first if Drive Sync + sync-on-shutdown are enabled. Closing browser/USB physically cannot always be detected; only this button can await sync.'),
      el('div',{class:'row',style:'gap:6px;flex-wrap:wrap'},
        el('button',{class:'btn primary',onclick:()=>shutdown('browser')},'Sync + shutdown NexHigh'),
        el('button',{class:'btn sm',onclick:()=>shutdown('os')},'Sync + power off computer')),
      status);
    const limitsCard=el('div',{class:'card'},el('h3',{},'What it cannot do'),el('p',{class:'dim',style:'font-size:11px'},'No physical USB eject, no disk wipe, no killing unsaved work in other apps, no shutdown if browser/OS blocks it. Sync-on-shutdown cannot run if you force-close browser, remove USB, or lose power.'));
    body.appendChild(el('div',{class:'app'},shutdownCard,limitsCard));
  }

  NX.apps.drivesync={name:'Drive Sync',icon:'database',cat:'System',desc:'sync NexHigh profile to user-chosen drive/folder; auto + shutdown sync',mount:mountDrive};
  NX.apps.shutdown={name:'Shutdown',icon:'power',cat:'System',desc:'sync + shutdown; optional approved OS poweroff',mount:mountShutdown};
})();
