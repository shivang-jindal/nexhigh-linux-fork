/* ============================================================
 * NexHigh Linux — Virtual File System (localStorage-backed)
 * ============================================================ */
window.NX = { version: '2.0 "Obsidian Serpent"', apps: {}, cmds: {}, store: {} };

const FS = {
  key: 'nxh.fs.v2',
  root: null,

  load(){
    try{
      const raw = localStorage.getItem(this.key);
      this.root = raw ? JSON.parse(raw) : null;
    }catch(e){ this.root = null; }
    if(!this.root || this.root.t !== 'd') this.seed();
  },

  save(){
    try{ localStorage.setItem(this.key, JSON.stringify(this.root)); }
    catch(e){ if(NX.toast) NX.toast('VFS','Disk quota exceeded — filesystem not persisted','warn'); }
  },

  dir(entries, children){ return { t:'d', entries, c: children || {} }; },
  file(content, meta){ return { t:'f', c: content, m: meta || Date.now() }; },

  seed(){
    const now = Date.now();
    this.root = this.dir(0o755, {
      bin: this.dir(0o755, {
        nxmap: this.file('#!/usr/bin/env nxpython\n→ syscall: NX.openApp("nmap")'),
        simlab: this.file('#!/usr/bin/env nxpython\n→ syscall: NX.openApp("simlab")')
      }),
      etc: this.dir(0o755, {
        hostname: this.file('nexhigh'),
        hosts: this.file('127.0.0.1\tlocalhost\n::1\t\tlocalhost'),
        'os-release': this.file(
          'NAME="NexHigh Linux"\nVERSION="2.0 (Obsidian Serpent)"\nID=nexhigh\nPRETTY_NAME="NexHigh Linux 2.0 — Obsidian Serpent"\nHOME_URL="https://nexhigh.local"'),
        passwd: this.file('root:x:0:0:root:/root:/bin/nxsh\nnexhigh:x:1000:1000:Operator:/home/nexhigh:/bin/nxsh'),
        motd: this.file(
`  ╔══════════════════════════════════════════════╗
  ║   ⚠  UNAUTHORIZED ACCESS IS PROHIBITED ⚠      ║
  ║   This is an authorized ops workstation.     ║
  ║   All actions are logged to /var/log/nx/sys  ║
  ╚══════════════════════════════════════════════╝`),
        shadow: this.file('root:$6$roothash$touror:19900:0:99999:7:::')
      }),
      home: this.dir(0o755, {
        nexhigh: this.dir(0o750, {
          targets: this.dir(0o750, {}),
          loot: this.dir(0o750, {}),
          projects: this.dir(0o750, {
            'example-engagement': this.file('# Engagement: example.org Scope test\nFindings pending…')
          }),
          notes: this.file('Type your mission notes here. Saved to VFS automatically.'),
          '.nxsh_history': this.file('')
        })
      }),
      root: this.dir(0o700, { '.bash_history': this.file('') }),
      usr: this.dir(0o755, {
        share: this.dir(0o755, {
          wordlists: this.dir(0o755, {
            'rockyou-lite.txt': null,   // populated below
            'dirs-common.txt': null,
            'subdomains.txt': null
          }),
          modules: this.dir(0o755, { exp: this.dir(0o755, {}), aux: this.dir(0o755, {}) }),
          'nexhigh-logo.txt': null // below
        })
      }),
      var: this.dir(0o755, {
        log: this.dir(0o755, { nx: this.dir(0o755, { sys: this.file('') }) }),
        loot: this.dir(0o755, {})
      }),
      tmp: this.dir(0o777, {})
    });
    // wordlists
    this.root.c.usr.c.share.c.wordlists.c['rockyou-lite.txt'] =
      this.file(NX_TOP_PASSWORDS.join('\n'));
    this.root.c.usr.c.share.c.wordlists.c['dirs-common.txt'] =
      this.file(NX_DIR_LIST.join('\n'));
    this.root.c.usr.c.share.c.wordlists.c['subdomains.txt'] =
      this.file(NX_SUB_LIST.join('\n'));
    this.root.c.usr.c.share.c['nexhigh-logo.txt'] = this.file(NX_ASCII_LOGO);
    this.save();
  },

  // resolve path → node; returns null if missing
  resolve(path, cwd){
    const abs = this.abs(path, cwd);
    if(abs === '/') return this.root;
    let node = this.root;
    for(const part of abs.split('/').filter(Boolean)){
      if(node.t !== 'd' || !node.c[part]) return null;
      node = node.c[part];
    }
    return node;
  },

  abs(path, cwd){
    if(!path || path === '.') path = cwd || '/';
    if(path === '~') path = '/home/nexhigh';
    if(path.startsWith('~/')) path = '/home/nexhigh/' + path.slice(2);
    if(!path.startsWith('/')){
      path = (cwd || '/').replace(/\/$/,'') + '/' + path;
    }
    const stack = [];
    for(const part of path.split('/')){
      if(!part || part === '.') continue;
      if(part === '..') stack.pop();
      else stack.push(part);
    }
    return '/' + stack.join('/');
  },

  dirname(p){ const a=this.abs(p||'/'); const i=a.lastIndexOf('/'); return i<=0?'/':a.slice(0,i); },
  basename(p){ const a=this.abs(p||'/'); const i=a.lastIndexOf('/'); return i<0?a:a.slice(i+1)||'/'; },

  mkdir(path, cwd){
    const abs = this.abs(path, cwd);
    const parent = this.resolve(this.dirname(abs));
    if(!parent || parent.t!=='d') return {err:'no such directory: '+this.dirname(abs)};
    const name = this.basename(abs);
    if(parent.c[name]) return {err:'file exists: '+abs};
    parent.c[name] = this.dir(0o755, {});
    this.save(); return {ok:abs};
  },
  writeFile(path, content, cwd){
    const abs = this.abs(path, cwd);
    const parent = this.resolve(this.dirname(abs));
    if(!parent || parent.t!=='d') return {err:'no such directory: '+this.dirname(abs)};
    const name = this.basename(abs);
    parent.c[name] = this.file(content);
    this.save(); return {ok:abs};
  },
  rm(path, cwd, recursive){
    const abs = this.abs(path, cwd);
    if(abs === '/') return {err:'refusing to remove /'};
    const parent = this.resolve(this.dirname(abs));
    const name = this.basename(abs);
    if(!parent || !parent.c[name]) return {err:'no such file or directory: '+abs};
    const node = parent.c[name];
    if(node.t==='d' && Object.keys(node.c).length && !recursive)
      return {err:'directory not empty (use rm -r): '+abs};
    delete parent.c[name]; this.save(); return {ok:abs};
  },
  mv(src, dst, cwd){
    const node = this.resolve(src, cwd);
    if(!node) return {err:'no such file: '+src};
    let dParent, dName;
    const dNode = this.resolve(dst, cwd);
    if(dNode && dNode.t === 'd'){ dParent = dNode; dName = this.basename(src); }
    else { dParent = this.resolve(this.dirname(this.abs(dst,cwd))); dName = this.basename(dst); }
    if(!dParent || dParent.t!=='d') return {err:'no such directory'};
    delete this.resolve(this.dirname(this.abs(src,cwd))).c[this.basename(src)];
    dParent.c[dName] = node; this.save(); return {ok:true};
  },
  cp(src, dst, cwd){
    const node = this.resolve(src, cwd);
    if(!node) return {err:'no such file: '+src};
    const copy = JSON.parse(JSON.stringify(node));
    let dParent, dName;
    const dNode = this.resolve(dst, cwd);
    if(dNode && dNode.t==='d'){ dParent=dNode; dName=this.basename(src); }
    else { dParent=this.resolve(this.dirname(this.abs(dst,cwd))); dName=this.basename(dst); }
    dParent.c[dName]=copy; this.save(); return {ok:true};
  },
  appendFile(path, content, cwd){
    const node = this.resolve(path, cwd);
    const prev = (node && node.t==='f') ? node.c + content : content;
    return this.writeFile(path, prev, cwd);
  }
};

NX.FS = FS;
