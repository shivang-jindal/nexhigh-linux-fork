/* ============================================================
 * NexHigh Productivity core — real algorithms
 *  - Safe expression evaluator (tokenizer + shunting-yard, no eval)
 *  - Calendar helpers + world clock via Intl
 *  - VFS recycle bin helpers
 *  - VFS disk usage walker
 * ============================================================ */
(() => {
  /* ---------- expression evaluator ---------- */
  const FUNCS={
    sqrt:Math.sqrt,abs:Math.abs,sin:Math.sin,cos:Math.cos,tan:Math.tan,
    log:Math.log10,ln:Math.log,exp:Math.exp,round:Math.round,floor:Math.floor,ceil:Math.ceil,
    sign:Math.sign,pow:(a,b)=>Math.pow(a,b),min:Math.min,max:Math.max,hypot:Math.hypot
  };
  const CONSTS={pi:Math.PI,e:Math.E,PI:Math.PI,E:Math.E};
  function tokenize(s){
    const out=[];let i=0;
    while(i<s.length){
      const c=s[i];
      if(/\s/.test(c)){i++;continue;}
      if(/[0-9.]/.test(c)){
        let n='';while(i<s.length&&/[0-9.]/.test(s[i]))n+=s[i++];
        if((n.match(/\./g)||[]).length>1)throw new Error('bad number: '+n);
        out.push({t:'num',v:parseFloat(n)});continue;
      }
      if(/[a-zA-Z_]/.test(c)){
        let w='';while(i<s.length&&/[a-zA-Z0-9_]/.test(s[i]))w+=s[i++];
        out.push({t:CONSTS[w]!==undefined?'num':'fn',v:CONSTS[w]!==undefined?CONSTS[w]:w});continue;
      }
      if('+-*/^%(),'.includes(c)){out.push({t:c});i++;continue;}
      throw new Error('unexpected character: '+c);
    }
    return out;
  }
  const PREC={'+':1,'-':1,'*':2,'/':2,'%':2,'^':3};
  const RIGHT={'^':true};
  function evaluate(expr){
    // fold unary minus into the following number (e.g. abs(-3))
    const raw=tokenize(String(expr)),toks=[];
    for(let i=0;i<raw.length;i++){
      const t=raw[i],prev=toks[toks.length-1];
      if(t.t==='-' && (!prev||prev.t==='('||prev.t===','||PREC[prev.t]!==undefined)
         && raw[i+1] && raw[i+1].t==='num'){
        toks.push({t:'num',v:-raw[i+1].v});i++;
      } else toks.push(t);
    }
    const out=[],ops=[];
    let expectValue=true;
    toks.forEach(tok=>{
      if(tok.t==='num'){
        if(!expectValue)throw new Error('missing operator before '+tok.v);
        out.push(tok);expectValue=false;return;
      }
      if(tok.t==='fn'){
        if(FUNCS[tok.v]===undefined)throw new Error('unknown function: '+tok.v);
        ops.push({t:'fn',v:tok.v});return;
      }
      if(tok.t==='('){ops.push(tok);expectValue=true;return;}
      if(tok.t===','){if(expectValue)throw new Error('missing argument');
        while(ops.length&&ops[ops.length-1].t!=='(')out.push(ops.pop());
        expectValue=true;return;
      }
      if(tok.t===')'){
        while(ops.length&&ops[ops.length-1].t!=='(')out.push(ops.pop());
        if(!ops.length)throw new Error('unmatched )');ops.pop();
        if(ops.length&&ops[ops.length-1].t==='fn')out.push(ops.pop());
        expectValue=false;return;
      }
      if(PREC[tok.t]!==undefined){
        if(expectValue&&tok.t!=='-')throw new Error('unexpected operator: '+tok.t);
        while(ops.length){
          const top=ops[ops.length-1];
          if(top.t==='fn'){out.push(ops.pop());continue;}
          if(PREC[top.t]===undefined||top.t==='(')break;
          if(PREC[top.t]>PREC[tok.t]||(PREC[top.t]===PREC[tok.t]&&!RIGHT[tok.t]))out.push(ops.pop());
          else break;
        }
        ops.push(tok);expectValue=true;return;
      }
    });
    if(expectValue)throw new Error('incomplete expression');
    while(ops.length){const op=ops.pop();if(op.t==='(')throw new Error('unmatched (');out.push(op);}
    const st=[];
    out.forEach(tok=>{
      if(tok.t==='num'){st.push(tok.v);return;}
      if(tok.t==='fn'){
        const f=FUNCS[tok.v];
        if(st.length<1)throw new Error(tok.v+' needs an argument');
        st.push(f(st.pop()));return;
      }
      if(st.length<2)throw new Error('missing operand for '+tok.t);
      const b=st.pop(),a=st.pop();
      let r;
      switch(tok.t){
        case '+':r=a+b;break;case '-':r=a-b;break;case '*':r=a*b;break;
        case '/':if(b===0)throw new Error('division by zero');r=a/b;break;
        case '%':if(b===0)throw new Error('division by zero');r=a%b;break;
        case '^':r=Math.pow(a,b);break;
        default:throw new Error('unknown operator '+tok.t);
      }
      st.push(r);
    });
    if(st.length!==1)throw new Error('invalid expression');
    return st[0];
  }

  /* ---------- calendar helpers ---------- */
  function monthGrid(year,month){
    const first=new Date(year,month,1),start=(first.getDay()+6)%7; // Monday first
    const days=new Date(year,month+1,0).getDate();
    const cells=[];
    for(let i=0;i<start;i++)cells.push(null);
    for(let d=1;d<=days;d++)cells.push(new Date(year,month,d));
    while(cells.length%7)cells.push(null);
    return cells;
  }
  const ZONES=['UTC','America/New_York','Europe/London','Europe/Berlin','Asia/Tokyo','Asia/Kolkata','Australia/Sydney'];
  function zoneTime(zone,date){
    try{return new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(date||new Date());}
    catch(e){return 'n/a';}
  }

  /* ---------- recycle bin ---------- */
  const TRASH='/home/nexhigh/.trash';
  function ensureTrash(){
    if(!NX.FS.resolve('/home/nexhigh'))NX.FS.mkdir('/home/nexhigh');
    if(!NX.FS.resolve(TRASH))NX.FS.mkdir(TRASH);
  }
  function trashList(){
    ensureTrash();const d=NX.FS.resolve(TRASH);
    return Object.keys(d.c).map(n=>({name:n,node:d.c[n],size:d.c[n].t==='f'?String(d.c[n].c).length:0}));
  }
  function trashFile(path){
    ensureTrash();const n=NX.FS.resolve(path);
    if(!n)throw new Error('file not found: '+path);
    const name=NX.FS.basename(path);
    let target=TRASH+'/'+name,i=1;
    while(NX.FS.resolve(target))target=TRASH+'/'+name+'.'+(i++);
    const r=NX.FS.mv(path,target);
    if(r.err)throw new Error(r.err);
    return target;
  }
  function restore(name){
    const src=TRASH+'/'+name,dst='/home/nexhigh/'+name;
    const r=NX.FS.mv(src,dst);
    if(r.err)throw new Error(r.err);
    return dst;
  }

  /* ---------- disk usage ---------- */
  function nodeSize(n){
    if(n.t==='f')return String(n.c||'').length;
    return Object.values(n.c||{}).reduce((s,x)=>s+nodeSize(x),0);
  }
  function usage(path){
    const n=NX.FS.resolve(path||'/');if(!n)throw new Error('no such path');
    const total=nodeSize(n),rows=[];
    function walk(node,p){
      if(node.t!=='d')return;
      Object.keys(node.c).forEach(k=>{
        const child=node.c[k],full=p+'/'+k,s=nodeSize(child);
        rows.push({path:full,size:s,type:child.t,percent:total?s/total*100:0});
        if(child.t==='d')walk(child,full);
      });
    }
    walk(n,path||'/');
    rows.sort((a,b)=>b.size-a.size);
    return {total,rows};
  }

  NX.productivity={evaluate,monthGrid,zoneTime,ZONES,ensureTrash,trashList,trashFile,restore,usage,nodeSize,FUNCS};
  NX.cmds.calc={name:'calc',desc:'evaluate a math expression',usage:'<expression>',r:(io,a,line)=>{
    try{io.print(String(NX.productivity.evaluate(a.join(' ')||line)));}catch(e){io.err('calc: '+e.message);}
  }};
  NX.cmds.trash={name:'trash',desc:'move a VFS file to the recycle bin',usage:'<file>',r:(io,a)=>{
    try{const p=NX.productivity.trashFile(a.join(' '));io.ok('moved to '+p);}catch(e){io.err('trash: '+e.message);}
  }};
  NX.productivity.selftest=function(){
    return {
      arith:evaluate('2+3*4')===14,
      paren:evaluate('(2+3)*4')===20,
      power:evaluate('2^3^2')===512,
      func:Math.abs(evaluate('sqrt(16)+abs(-3)')-7)<1e-9,
      consts:Math.abs(evaluate('pi*2')-2*Math.PI)<1e-9,
      divzero:(function(){try{evaluate('1/0');return false;}catch(e){return true;}})(),
      month:monthGrid(2025,0).filter(Boolean).length===31,
      usage:usage('/').total>0
    };
  };
})();
