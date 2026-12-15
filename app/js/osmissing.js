/* ============================================================
 * Missing OS pieces — global search, sticky notes, snapshots,
 * network/power info. All local, real, offline.
 * ============================================================ */
(() => {
  function searchVFS(term,content){
    const q=String(term||'').toLowerCase().trim();if(!q)return [];
    const out=[],root=NX.FS.resolve('/');
    (function walk(n,path){
      if(!n||n.t!=='d')return;
      Object.keys(n.c).forEach(k=>{
        const c=n.c[k],p=path+'/'+k;
        let hit=k.toLowerCase().includes(q),snippet='';
        if(c.t==='f'&&content){
          const t=String(c.c||''),i=t.toLowerCase().indexOf(q);
          if(i>=0){hit=true;snippet=t.slice(Math.max(0,i-50),i+90);}
        }
        if(hit)out.push({path:p,type:c.t,size:c.t==='f'?String(c.c||'').length:0,snippet});
        if(c.t==='d')walk(c,p);
      });
    })(root,'');
    return out.slice(0,200);
  }
  const NK='nxh.stickies';
  function notes(){try{return JSON.parse(localStorage.getItem(NK)||'[]');}catch(e){return [];}}
  function saveNotes(l){try{localStorage.setItem(NK,JSON.stringify(l.slice(0,20)));}catch(e){}}
  function addNote(text,x,y){const l=notes(),n={id:Date.now(),text:String(text||'Note').slice(0,500),x:x||40,y:y||80};l.push(n);saveNotes(l);return n;}
  function updateNote(id,patch){const l=notes(),n=l.find(x=>x.id===id);if(n)Object.assign(n,patch);saveNotes(l);}
  function removeNote(id){saveNotes(notes().filter(x=>x.id!==id));}
  const SK='nxh.snaps.v1';
  function snapList(){try{return JSON.parse(localStorage.getItem(SK)||'[]');}catch(e){return [];}}
  function snapshot(name){
    const data={};Object.keys(localStorage).filter(k=>k.indexOf('nxh.')===0&&!k.startsWith('nxh.snaps')).forEach(k=>data[k]=localStorage.getItem(k));
    const list=snapList(),rec={id:Date.now(),name:String(name||'snapshot').slice(0,40),at:Date.now(),bytes:JSON.stringify(data).length,data};
    list.unshift(rec);try{localStorage.setItem(SK,JSON.stringify(list.slice(0,5)));}catch(e){throw new Error('storage full — export instead');}
    return rec;
  }
  function restoreSnap(id){const r=snapList().find(x=>x.id===id);if(!r)throw new Error('snapshot not found');
    Object.keys(r.data).forEach(k=>localStorage.setItem(k,r.data[k]));return r;}
  function deleteSnap(id){try{localStorage.setItem(SK,JSON.stringify(snapList().filter(x=>x.id!==id)));}catch(e){}}
  function netInfo(){const c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
    return {online:navigator.onLine,type:c?(c.type||c.effectiveType||'unknown'):'not exposed',
      downlink:c&&c.downlink?c.downlink+' Mb/s':'n/a',rtt:c&&c.rtt?c.rtt+' ms':'n/a',
      saveData:c?!!c.saveData:false,webgpu:!!navigator.gpu,webbt:!!navigator.bluetooth};}
  async function powerInfo(){const out={api:!!navigator.getBattery,level:'n/a',charging:'n/a'};
    if(navigator.getBattery){try{const b=await navigator.getBattery();out.level=Math.round(b.level*100)+'%';out.charging=b.charging;}catch(e){}}
    return out;}
  NX.osmissing={searchVFS,notes,saveNotes,addNote,updateNote,removeNote,snapList,snapshot,restoreSnap,deleteSnap,netInfo,powerInfo};
})();
