/* ============================================================
 * NexHigh Linux — Multi-user accounts (PBKDF2-SHA256 hardened)
 * HONEST: accounts live in this browser profile (localStorage).
 * This is OS-style separation, not network authentication.
 * ============================================================ */
(() => {
  const KEY='nxh.users', CURRENT='nxh.currentUser', NS='nxh.u.';
  const SYS=['nxh.ach.v1','nxh.fs.snaps','nxh.fs.v2','nxh.launched','nxh.priv','nxh.sound','nxh.stats','nxh.store.artifacts','nxh.theme','nxh.ciphernotes'];
  const enc=new TextEncoder();
  const bytesToHex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
  const PRE='pbkdf2$';

  async function hash(pw,salt,iter){
    iter=iter||150000;
    const base=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);
    const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:iter,hash:'SHA-256'},base,256);
    return PRE+iter+'$'+bytesToHex(bits);
  }
  async function verifyHash(pw,u){
    if(!u.hash) return false;
    if(u.hash.indexOf(PRE)===0){
      const p=u.hash.split('$');
      return (await hash(pw,u.salt,parseInt(p[1],10)))===u.hash;
    }
    return bytesToHex(await crypto.subtle.digest('SHA-256',enc.encode(u.salt+':'+pw)))===u.hash;
  }
  function randSalt(){ return Array.from(crypto.getRandomValues(new Uint8Array(16))).map(x=>x.toString(16).padStart(2,'0')).join(''); }
  function readDB(){ try{ const d=JSON.parse(localStorage.getItem(KEY)||'null'); if(d&&Array.isArray(d.users)) return d; }catch(e){} return {users:[]}; }
  function writeDB(d){ localStorage.setItem(KEY,JSON.stringify(d)); }

  function ensureRoot(){
    const d=readDB();
    if(!d.users.length){
      d.users.push({id:'root',name:'root',display:'Root Operator',icon:'👑',salt:randSalt(),hash:'',created:Date.now(),admin:true,builtin:true});
      writeDB(d);
    }
    return d;
  }

  const Users={
    list(){ return readDB().users.map(u=>({id:u.id,name:u.name,display:u.display,icon:u.icon,admin:!!u.admin,builtin:!!u.builtin,created:u.created})); },
    get(id){ return readDB().users.find(u=>u.id===id)||null; },
    current(){ return localStorage.getItem(CURRENT)||'root'; },

    async create(name,display,pw,icon){
      name=String(name||'').trim().toLowerCase().replace(/[^a-z0-9_-]/g,'');
      if(!name) throw new Error('username required (letters, numbers, _, -)');
      if((pw||'').length<4) throw new Error('password must be at least 4 characters');
      const d=readDB();
      if(d.users.some(u=>u.name===name)) throw new Error('user already exists');
      if(d.users.some(u=>(u.display||'')===display)) throw new Error('display name already in use');
      const salt=randSalt();
      const u={id:'u_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,6),
        name:name,display:display||name,icon:icon||'👤',salt:salt,hash:await hash(pw,salt),
        created:Date.now(),admin:false,builtin:false};
      d.users.push(u); writeDB(d); this._seedUser(u.id);
      return {id:u.id,name:u.name,display:u.display};
    },

    async verify(name,pw){
      const u=readDB().users.find(x=>x.name===String(name).toLowerCase());
      if(!u) return {ok:false,reason:'no such user'};
      if(u.builtin && !u.hash && (pw==='toor'||pw==='root'||pw==='')) return {ok:true,user:u.id};
      const ok=await verifyHash(pw,u);
      if(ok && u.hash.indexOf(PRE)!==0){
        try{ const d=readDB(); const t=d.users.find(x=>x.id===u.id); t.hash=await hash(pw,u.salt); writeDB(d); }catch(e){}
      }
      return ok?{ok:true,user:u.id}:{ok:false,reason:'wrong password'};
    },

    async setPassword(id,oldPw,newPw){
      const d=readDB(), u=d.users.find(x=>x.id===id);
      if(!u) throw new Error('no such user');
      if(!u.builtin || u.hash){ if(!(await verifyHash(oldPw,u))) throw new Error('current password incorrect'); }
      if((newPw||'').length<4) throw new Error('new password too short');
      u.salt=randSalt(); u.hash=await hash(newPw,u.salt); writeDB(d);
    },

    login(id){
      this._saveNamespace(this.current());
      localStorage.setItem(CURRENT,id);
      this._loadNamespace(id);
    },
    logout(){ this._saveNamespace(this.current()); localStorage.removeItem(CURRENT); location.reload(); },
    remove(id){
      const d=readDB(), u=d.users.find(x=>x.id===id);
      if(!u||u.builtin) throw new Error('cannot remove built-in root');
      d.users=d.users.filter(x=>x.id!==id); writeDB(d);
      Object.keys(localStorage).filter(k=>k.indexOf(NS+id+'.')===0).forEach(k=>localStorage.removeItem(k));
      if(this.current()===id){ localStorage.setItem(CURRENT,'root'); this._loadNamespace('root'); }
    },

    _saveNamespace(id){
      if(!id) return;
      const pre=NS+id+'.', snap={};
      SYS.forEach(k=>{ const v=localStorage.getItem(k); if(v!=null){ snap[k]=v; localStorage.removeItem(k); } });
      localStorage.setItem(pre+'snapshot',JSON.stringify(snap));
    },
    _loadNamespace(id){
      if(!id) return;
      const pre=NS+id+'.';
      let snap={}; try{ snap=JSON.parse(localStorage.getItem(pre+'snapshot')||'{}'); }catch(e){}
      SYS.forEach(k=>localStorage.removeItem(k));
      Object.keys(snap).forEach(k=>{ if(SYS.indexOf(k)>=0) localStorage.setItem(k,snap[k]); });
    },
    _seedUser(id){
      this._saveNamespace(id);
      const pre=NS+id+'.';
      let snap={}; try{ snap=JSON.parse(localStorage.getItem(pre+'snapshot')||'{}'); }catch(e){}
      delete snap['nxh.fs.v2']; delete snap['nxh.ach.v1'];
      localStorage.setItem(pre+'snapshot',JSON.stringify(snap));
    },
    currentInfo(){
      const u=this.get(this.current());
      return u?{id:u.id,name:u.name,display:u.display,icon:u.icon,admin:!!u.admin}
              :{id:'root',name:'root',display:'Root Operator',icon:'👑',admin:true};
    }
  };

  ensureRoot();
  NX.users=Users;
  NX.cmds=NX.cmds||{};
  NX.cmds.users={name:'users',desc:'list accounts',usage:'',r:(io)=>{
    Users.list().forEach(u=>io.print((u.id===Users.current()?'* ':'  ')+u.icon+' '+u.name+'  ('+u.display+')'+(u.admin?' [admin]':'')));
  }};
  NX.cmds.whoami2={name:'whoami2',desc:'current account',usage:'',r:(io)=>{ const u=Users.currentInfo(); io.print(u.display+' <'+u.name+'>'); }};
  NX.cmds.logout={name:'logout',desc:'log out',usage:'',r:(io)=>{ io.ok('logout decision…'); setTimeout(()=>{ if(NX.logoutFlow)NX.logoutFlow();else Users.logout(); },200); }};
})();