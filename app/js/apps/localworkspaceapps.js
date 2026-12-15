/* Local Workspaces — persistent named projects in the local VFS, templates, snapshots, backup. */
(() => {
  const FS=window.FS||(NX.FS);const ROOT='/home/nexhigh/workspaces';
  const SAFE=/^[A-Za-z0-9][A-Za-z0-9 _.-]{0,59}$/;
  function validName(s){return SAFE.test(String(s||''))&&String(s).indexOf('..')<0&&String(s).indexOf('/')<0&&String(s).indexOf('\\')<0;}
  function mkdir(p){const r=FS.mkdir(p);if(r&&r.err&&!/file exists/.test(r.err))throw new Error(r.err);return r;}
  function mkdirRec(p){const parts=FS.abs(p).split('/').filter(Boolean);let cur='';parts.forEach(x=>{cur+='/'+x;mkdir(cur);});}
  function workspaceDir(name){if(!validName(name))throw new Error('name: letters, digits, spaces, dot, _ -; no slashes or ..');return ROOT+'/'+name;}
  function write(p,c){const r=FS.writeFile(p,String(c==null?'':c));if(r&&r.err)throw new Error(r.err);return r;}
  function read(p){const n=FS.resolve(p);if(!n||n.t!=='f')return '';return String(n.c||'');}
  function readJSON(p,fallback){try{return JSON.parse(read(p));}catch(e){return fallback;}}
  function cloneNode(n){if(!n)return null;if(n.t==='f')return FS.file(n.c,n.m);const d=FS.dir(n.entries||0o755,{});Object.keys(n.c||{}).forEach(k=>{d.c[k]=cloneNode(n.c[k]);});return d;}
  function listWorkspaces(){mkdirRec(ROOT);const root=FS.resolve(ROOT);if(!root||root.t!=='d')return [];return Object.keys(root.c||{}).filter(k=>root.c[k].t==='d').map(name=>{
      const dir=ROOT+'/'+name,meta=readJSON(dir+'/workspace.json',{});return {name,dir,template:meta.template||'blank',created:meta.created||0,files:countFiles(root.c[name]),snapshots:countSnapshots(root.c[name])};}).sort((a,b)=>a.name.localeCompare(b.name));}
  function countFiles(n){let c=0;function w(d){if(!d||d.t!=='d')return;Object.keys(d.c||{}).forEach(k=>{if(d.c[k].t==='f')c++;else w(d.c[k]);});}w(n);return c;}
  function countSnapshots(n){const s=n&&n.c&&n.c.snapshots;return s&&s.t==='d'?Object.keys(s.c||{}).filter(k=>s.c[k].t==='f').length:0;}
  function create(name,template){
    const dir=workspaceDir(name);mkdirRec(ROOT);mkdir(dir);['docs','src','data','snapshots'].forEach(x=>mkdir(dir+'/'+x));
    template=['blank','student','developer','education'].includes(template)?template:'blank';const created=Date.now();
    write(dir+'/workspace.json',JSON.stringify({format:'nexhigh-workspace',version:1,name,template,created},null,2));
    write(dir+'/README.md','# '+name+'\n\nLocal NexHigh workspace. No network sharing unless you explicitly export or connect.\n');
    if(template==='student'){write(dir+'/NOTES.md','# Student notes\n\n');write(dir+'/docs/lesson.md','# Lesson\n\n## Objective\n\n## Practice\n\n## Results\n');}
    if(template==='developer'){write(dir+'/src/app.js','// Local project — no commands run automatically.\n');write(dir+'/docs/PROJECT.md','# Project\n\n## Goals\n\n## Tests\n');write(dir+'/data/sample.json','{\n  "example": true\n}\n');}
    if(template==='education'){write(dir+'/docs/lesson.md','# Lesson\n\n## Concepts\n\n## Defensive exercise\n\n## Answers and explanation\n');write(dir+'/data/synthetic.txt','SYNTHETIC TRAINING DATA\n');}
    FS.save();broadcast('created',{name});return dir;
  }
  function safeRelative(rel){
    rel=String(rel||'').replace(/\\/g,'/').replace(/^\/+/,'');if(!rel||rel.length>500||rel.indexOf('..')>=0||rel.indexOf('\0')>=0)throw new Error('unsafe relative path');
    if(rel==='snapshots'||rel.indexOf('snapshots/')===0)throw new Error('snapshots are protected');return rel;
  }
  function listFiles(name){
    const dir=workspaceDir(name);mkdirRec(dir);const base=FS.resolve(dir);if(!base||base.t!=='d')return [];const out=[];
    function w(n,rel){if(!n||n.t!=='d')return;Object.keys(n.c||{}).sort().forEach(k=>{const p=rel?rel+'/'+k:k;if(k==='snapshots'&&!rel)return;if(n.c[k].t==='f')out.push({path:p,size:String(n.c[k].c||'').length});else w(n.c[k],p);});}w(base,'');
    return out;
  }
  function allText(name){return listFiles(name).filter(f=>/\.(txt|md|js|json|csv|html|css|py|c|h|cpp|java|sh|log)$/i.test(f.path)).map(f=>({path:f.path,text:read(workspaceDir(name)+'/'+f.path).slice(0,100000)})).slice(0,100);}
  function search(name,query){const q=String(query||'').toLowerCase();if(!q)return [];return allText(name).map(f=>{const lines=f.text.split('\n');const hits=[];lines.forEach((line,i)=>{if(line.toLowerCase().includes(q))hits.push({line:i+1,text:line.slice(0,240)});});return hits.length?{path:f.path,hits:hits.slice(0,20)}:null;}).filter(Boolean);}
  function snapshot(name,label){
    const dir=workspaceDir(name);const files={};listFiles(name).forEach(f=>{files[f.path]=read(dir+'/'+f.path);});
    const at=Date.now();const id=String(at);const snap={format:'nexhigh-workspace-snapshot',version:1,name,label:String(label||'snapshot').slice(0,120),at,files};
    mkdir(dir+'/snapshots');write(dir+'/snapshots/'+id+'.json',JSON.stringify(snap,null,2));broadcast('snapshot',{name,id});return id;
  }
  function snapshots(name){const dir=workspaceDir(name);const s=FS.resolve(dir+'/snapshots');if(!s||s.t!=='d')return [];return Object.keys(s.c||{}).filter(k=>s.c[k].t==='f').map(k=>{const p=readJSON(dir+'/snapshots/'+k,{});return {id:k.replace(/\.json$/,''),label:p.label||k,at:p.at||0,files:p.files?Object.keys(p.files).length:0};}).sort((a,b)=>b.at-a.at);}
  function restore(name,id,replace){
    const dir=workspaceDir(name);const snap=readJSON(dir+'/snapshots/'+String(id).replace(/[^0-9]/g,'')+'.json',null);if(!snap||snap.format!=='nexhigh-workspace-snapshot')throw new Error('snapshot not found');
    if(replace){listFiles(name).forEach(f=>{FS.rm(dir+'/'+f.path);});}Object.keys(snap.files||{}).forEach(rel=>{const r=safeRelative(rel);mkdirRec(FS.dirname(dir+'/'+r));write(dir+'/'+r,snap.files[rel]);});FS.save();broadcast('restored',{name,id});return true;
  }
  function exportWorkspace(name){
    const dir=workspaceDir(name);const files={};listFiles(name).forEach(f=>{files[f.path]=read(dir+'/'+f.path);});
    return {format:'nexhigh-workspace-export',version:1,name,exportedAt:new Date().toISOString(),files,metadata:readJSON(dir+'/workspace.json',{})};
  }
  function importWorkspace(data,nameOverride){
    if(!data||data.format!=='nexhigh-workspace-export'||!data.files||typeof data.files!=='object')throw new Error('invalid .nxworkspace export');
    let name=nameOverride||data.name||'Imported workspace';name=String(name).slice(0,60);let n=name,i=2;const existing=listWorkspaces().map(w=>w.name);
    while(existing.includes(n))n=name.slice(0,55)+' '+(i++);create(n,'blank');const dir=workspaceDir(n);
    Object.keys(data.files).forEach(rel=>{const r=safeRelative(rel);if(typeof data.files[rel]!=='string')return;mkdirRec(FS.dirname(dir+'/'+r));write(dir+'/'+r,data.files[rel]);});
    FS.save();broadcast('imported',{name:n});return n;
  }
  function rename(name,next){const src=workspaceDir(name);const dest=workspaceDir(next);if(FS.resolve(dest))throw new Error('workspace already exists');const r=FS.mv(src,dest);if(r&&r.err)throw new Error(r.err);FS.save();broadcast('renamed',{name,next});}
  function duplicate(name,next){const src=FS.resolve(workspaceDir(name));const dest=workspaceDir(next);if(!src)throw new Error('workspace not found');if(FS.resolve(dest))throw new Error('workspace already exists');mkdirRec(ROOT);FS.root;const root=FS.resolve(ROOT);root.c[next]=cloneNode(src);FS.save();broadcast('duplicated',{name,next});}
  function remove(name){if(!FS.resolve(workspaceDir(name)))return;FS.rm(workspaceDir(name),'',true);FS.save();broadcast('removed',{name});}
  function broadcast(type,payload){try{if(typeof BroadcastChannel!=='undefined'){const c=new BroadcastChannel('nexhigh-local-workspace');c.postMessage({type,payload,at:Date.now()});c.close();}}catch(e){}}
  function open(name){return workspaceDir(name);}

  NX.localWorkspace={ROOT,validName,create,listWorkspaces,listFiles,allText,search,snapshot,snapshots,restore,exportWorkspace,importWorkspace,rename,duplicate,remove,open,broadcast,mkdirRec};

  /* ---------------- UI ---------------- */
  function esc(s){return String(s==null?'':s);}
  function mount(pane){
    let selected='';let query='';const list=el('div',{});const detail=el('div',{});const status=el('div',{class:'dim',style:'font-size:11px;min-height:16px'});
    const nameInp=el('input',{type:'text',placeholder:'workspace name',style:'width:180px'});
    const tpl=el('select',{},el('option',{value:'blank'},'Blank'),el('option',{value:'student'},'Student'),el('option',{value:'developer'},'Developer'),el('option',{value:'education'},'Education'));
    function refresh(){
      const workspaces=listWorkspaces();list.innerHTML='';
      if(!workspaces.length)list.appendChild(el('div',{class:'dim'},'No local workspaces yet.'));
      workspaces.forEach(w=>{const b=el('button',{class:'btn sm',style:'display:block;width:100%;text-align:left;margin:3px 0',onclick:()=>{selected=w.name;renderDetail();}},w.name+' · '+w.files+' files');list.appendChild(b);});
      if(selected&&!workspaces.some(w=>w.name===selected))selected='';renderDetail();
    }
    function renderDetail(){
      detail.innerHTML='';if(!selected){detail.appendChild(el('div',{class:'dim'},'Select or create a workspace.'));return;}
      const name=selected;const files=listFiles(name);const snaps=snapshots(name);
      const searchInp=el('input',{type:'text',placeholder:'search workspace',value:query,style:'flex:1'});searchInp.addEventListener('input',()=>{query=searchInp.value;});
      const go=el('button',{class:'btn sm'},'Search');go.addEventListener('click',()=>{const r=search(name,query);detail.querySelector('.ws-results').innerHTML='';const out=detail.querySelector('.ws-results');if(!r.length)out.textContent='No matches.';r.forEach(x=>{out.appendChild(el('div',{class:'card',style:'margin:4px 0'},el('b',{},x.path),x.hits.map(h=>el('div',{class:'dim',style:'font-size:10px'},h.line+': '+h.text))));});});
      const openBtn=el('button',{class:'btn sm'},'Open in Files');openBtn.addEventListener('click',()=>{NX.open('files');});
      const snap=el('button',{class:'btn sm'},'Snapshot');snap.addEventListener('click',()=>{snapshot(name,'manual snapshot');msg('snapshot created');refresh();});
      const snapList=el('select',{},el('option',{value:''},'choose snapshot'),...snaps.map(s=>el('option',{value:s.id},s.label+' · '+s.files+' files')));
      const restoreBtn=el('button',{class:'btn sm'},'Restore');restoreBtn.addEventListener('click',async()=>{if(!snapList.value)return;const ok=await NX.confirm('Restore snapshot?','Restore into this workspace. Existing matching files will be overwritten; extras are kept.');if(ok){restore(name,snapList.value,false);msg('restored');refresh();}});
      const exportBtn=el('button',{class:'btn sm'},'Export');exportBtn.addEventListener('click',async()=>{await NX.downloads.request(name+'.nxworkspace',JSON.stringify(exportWorkspace(name),null,2),'json');msg('exported (manual)');});
      const dupName=el('input',{type:'text',placeholder:'copy name',style:'width:120px'});
      const dupBtn=el('button',{class:'btn sm'},'Duplicate');dupBtn.addEventListener('click',()=>{try{duplicate(name,dupName.value);msg('duplicated');refresh();}catch(e){msg(e.message,true);}});
      const renName=el('input',{type:'text',placeholder:'new name',style:'width:120px'});
      const renBtn=el('button',{class:'btn sm'},'Rename');renBtn.addEventListener('click',()=>{try{rename(name,renName.value);selected=renName.value;msg('renamed');refresh();}catch(e){msg(e.message,true);}});
      const delBtn=el('button',{class:'btn sm'},'Delete');delBtn.addEventListener('click',async()=>{const ok=await NX.confirm('Delete local workspace?','Deletes this workspace inside the NexHigh VFS. Export first if needed.');if(ok){remove(name);selected='';refresh();}});
      const fileList=el('div',{style:'max-height:180px;overflow:auto;margin-top:6px'},...files.map(f=>el('div',{class:'dim',style:'font-size:10px'},f.path+' · '+f.size+' B')));
      detail.appendChild(el('div',{class:'card'},el('h3',{},name),
        el('div',{class:'row',style:'flex-wrap:wrap;gap:4px'},openBtn,snap,snapList,restoreBtn,exportBtn,dupName,dupBtn,renName,renBtn,delBtn),
        el('div',{class:'row',style:'margin-top:6px'},searchInp,go),el('div',{class:'ws-results',style:'margin-top:6px'}),fileList));
      detail.appendChild(el('div',{class:'dim',style:'font-size:10px;margin-top:4px'},'Workspace folder: '+workspaceDir(name)));
      void esc;
    }
    function msg(s,bad){status.textContent=s;status.style.color=bad?'#ff5577':'#00ff66';}
    const createBtn=el('button',{class:'btn primary'},'Create');createBtn.addEventListener('click',()=>{try{create(nameInp.value,tpl.value);selected=nameInp.value;nameInp.value='';msg('created');refresh();}catch(e){msg(e.message,true);}});
    const importInp=el('input',{type:'file',accept:'.nxworkspace,.json',style:'font-size:11px'});
    importInp.addEventListener('change',async()=>{const f=importInp.files[0];if(!f)return;try{const data=JSON.parse(await f.text());const n=importWorkspace(data);selected=n;msg('imported');refresh();}catch(e){msg('import failed: '+e.message,true);}});
    pane.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{},'Local Workspaces'),
        el('p',{class:'dim',style:'font-size:11px;line-height:1.5'},'Persistent named projects in your local VFS. Templates, file search, snapshots/restore, duplicate, rename, delete, manual .nxworkspace export/import. No cloud sync; no auto-dispatch; sharing is explicit.'),
        el('div',{class:'row',style:'flex-wrap:wrap;gap:4px'},nameInp,tpl,createBtn,importInp),status),
      el('div',{class:'row',style:'align-items:flex-start;gap:8px;margin-top:6px'},el('div',{class:'card',style:'width:230px'},el('h3',{},'Workspaces'),list),detail)));
    mkdirRec(ROOT);refresh();
    try{const bc=new BroadcastChannel('nexhigh-local-workspace');bc.onmessage=refresh;}catch(e){}
  }

  NX.apps.localworkspace={name:'Local Workspaces',icon:'folder',cat:'Utilities',desc:'persistent named local projects, templates, search, snapshots, backup, shared tabs',mount};
})();
