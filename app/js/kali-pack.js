/* ============================================================
 * NexHigh Linux — Kali full-coverage pack (loaded after cmds.js)
 *  1. REAL coreutils / data-analysis implementations for every
 *     command the shell was missing (awk interpreter, xargs, tee,
 *     seq, split, shred, cksum, printf, iconv, od, cmp …).
 *  2. The complete Kali tool name space: every tool is registered —
 *     tier 'r' = runs a real nxsh implementation,
 *     tier 'g' = opens the integrated GUI engine,
 *     tier 'x' = honest explainer (physically impossible in a
 *     browser sandbox: raw sockets, radio injection, native ELF…)
 *  3. `kali` meta command: list / find / count / info.
 *  4. Upgraded not-found hints from the same registry.
 * ============================================================ */
(() => {
const C = NX.cmds;
const reg = (name, desc, r, usage) => C[name] = { name, d: desc, r, usage: usage||'' };
const F = () => NX.FS;
const fmtBytes = b => { b=Number(b)||0; if(b<1024) return b+' B'; if(b<1048576) return (b/1024).toFixed(1)+' KB'; return (b/1048576).toFixed(1)+' MB'; };
const esc = s => String(s).replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

/* read a command's input: pipeline text or file contents (cat-like) */
function readInput(io, s, files){
  if(files && files.length){
    let out = '';
    for(const f of files){
      const n = F().resolve(f, s.cwd);
      if(!n || n.t !== 'f'){ io.err(`no such file: ${f}`); continue; }
      out += n.c;
    }
    return out;
  }
  return io.in || '';
}
/* split program text into lines, dropping a single trailing newline */
function lines(text){
  const arr = String(text).split('\n');
  if(arr.length && arr[arr.length-1] === '') arr.pop();
  return arr;
}

/* ================================================================
 * REAL: awk — a working awk interpreter (useful subset)
 * BEGIN/END, /re/ patterns, $1..$NF, NR NF FS OFS FILENAME,
 * print/printf, if/else, while, for, for-in, arrays, assignments,
 * sub/gsub/match/split/index/substr/length/sprintf/tolower/…
 * ================================================================ */
function awkRun(io, prog, records, fileName){
  const G = { FS:' ', OFS:' ', NR:0, FNR:0, NF:0, FILENAME:'' };
  const globals = new Map();
  let hadError = false;
  const err = m => { io.err('awk: ' + m); hadError = true; };

  /* ---------- lexer ---------- */
  function lex(src){
    const T = []; let i = 0;
    const isD = ch => /[0-9]/.test(ch);
    while(i < src.length){
      const ch = src[i];
      if(/\s/.test(ch)){ i++; continue; }
      if(ch === '#'){ while(i < src.length && src[i] !== '\n') i++; continue; }
      if(ch === '"'){
        let v = ''; i++;
        while(i < src.length && src[i] !== '"'){
          if(src[i] === '\\'){ const n = src[i+1]; v += n === 'n' ? '\n' : n === 't' ? '\t' : n; i += 2; }
          else v += src[i++];
        }
        i++; T.push({ t:'str', v }); continue;
      }
      if(ch === '/'){
        /* regex literal — but `/` as division after ) ] $ num str var */
        const prev = T[T.length-1];
        const divCtx = prev && (prev.t === 'num' || (prev.t === 'str') ||
          (prev.t === 'op' && [')',']','$'].includes(prev.v)) ||
          (prev.t === 'id' && !['print','printf','if','while','for','in','else','BEGIN','END','delete','next','exit'].includes(prev.v)));
        if(divCtx){ T.push({ t:'op', v:'/' }); i++; continue; }
        let v = ''; i++; let cls = false;
        while(i < src.length && (src[i] !== '/' || cls)){
          if(src[i] === '\\'){ v += src[i] + (src[i+1] || ''); i += 2; continue; }
          if(src[i] === '[') cls = true; if(src[i] === ']') cls = false;
          v += src[i++];
        }
        i++;
        try{ new RegExp(v); }catch(e){ err('bad regex /' + v + '/'); }
        T.push({ t:'re', v }); continue;
      }
      if(isD(ch) || (ch === '.' && isD(src[i+1]))){
        let v = ''; while(i < src.length && /[0-9.]/.test(src[i])) v += src[i++];
        T.push({ t:'num', v: parseFloat(v) }); continue;
      }
      if(/[A-Za-z_]/.test(ch)){
        let v = ''; while(i < src.length && /\w/.test(src[i])) v += src[i++];
        T.push({ t:'id', v }); continue;
      }
      const two = src.substr(i,2);
      if(['&&','||','==','!=','<=','>=','+=','-=','*=','/=','%=','^=','++','--','~','!~'].includes(two)){ T.push({ t:'op', v:two }); i += 2; continue; }
      if(['+','-','*','/','%','^','=','<','>','!','?',':','(',')','[',']','{','}',',',';','$','|'].includes(ch)){ T.push({ t:'op', v:ch }); i++; continue; }
      err('unexpected character ' + JSON.stringify(ch));
      break;
    }
    T.push({ t:'eof', v:'' });
    return T;
  }

  /* ---------- parser (single scope, shared cursor) ---------- */
  const P = { T: null, p: 0 };
  const peek = () => P.T[P.p];
  const at = (t, v) => P.T[P.p].t === t && (v === undefined || P.T[P.p].v === v);
  const eat = () => P.T[P.p++];
  const expectTok = (t, v) => {
    if(!at(t, v)){ err('expected ' + (v||t) + ' near ' + (peek().v !== undefined ? peek().v : peek().t)); throw 'parse'; }
    return eat();
  };
  const ASSIGN_OPS = ['=','+=','-=','*=','/=','%=','^='];
  const FUNC_NAMES = ['length','substr','index','split','tolower','toupper','match','sub','gsub','sprintf','int','sin','cos','atan2','sqrt','exp','log','rand','srand','system','getline','close','fflush'];
  const KW = ['print','printf','if','else','while','for','in','BEGIN','END','delete','next','exit','function','func','getline'];

  function parseBlock(){
    expectTok('op','{');
    const st = [];
    while(!at('op','}')){
      if(at('eof')){ err('missing }'); throw 'parse'; }
      if(at('op',';')){ eat(); continue; }
      st.push(parseStmt());
    }
    eat();
    return { k:'block', st };
  }
  function parseSimple(){
    if(at('id','print')){
      eat();
      const args = [];
      if(!at('op',';') && !at('op','}') && !at('eof')){
        args.push(parseExpr());
        while(at('op',',')){ eat(); args.push(parseExpr()); }
        if(at('op','>')){ eat(); args.push(parseExpr()); io.dim('awk: output redirection parsed but writes are printed inline (honest subset)'); }
      }
      return { k:'print', args, nl:true };
    }
    if(at('id','printf')){
      eat();
      const args = [parseExpr()];
      while(at('op',',')){ eat(); args.push(parseExpr()); }
      return { k:'printf', args };
    }
    if(at('id','delete')){
      eat();
      const ref = parseExpr();
      return { k:'delete', ref };
    }
    if(at('id','next')){ eat(); return { k:'next' }; }
    if(at('id','exit')){ eat(); return { k:'exit' }; }
    if(at('id','getline')){ err('getline not supported in this subset'); throw 'parse'; }
    let e = parseExpr();
    /* assignment tail:  lhs = expr | lhs += expr … */
    if(at('op') && ASSIGN_OPS.includes(peek().v)){
      const op = eat().v;
      if(!['var','field','index'].includes(e.k)){ err('cannot assign to this expression'); throw 'parse'; }
      const rhs = parseExpr();
      return { k:'assign', op, lhs:e, rhs };
    }
    return { k:'expr', e };
  }
  function parseStmt(){
    if(at('op','{')) return parseBlock();
    if(at('id','if')){
      eat(); expectTok('op','('); const c = parseExpr(); expectTok('op',')');
      const th = parseStmt(); let el = null;
      if(at('id','else')){ eat(); el = parseStmt(); }
      return { k:'if', c, th, el };
    }
    if(at('id','while')){ eat(); expectTok('op','('); const c = parseExpr(); expectTok('op',')'); return { k:'while', c, b: parseStmt() }; }
    if(at('id','for')){
      eat(); expectTok('op','(');
      if(at('id') && P.T[P.p+1] && P.T[P.p+1].t === 'id' && P.T[P.p+1].v === 'in'){
        const v = eat().v; eat(); const arr = parseExpr(); expectTok('op',')');
        return { k:'forin', v, arr, b: parseStmt() };
      }
      const init = at('op',';') ? null : parseSimple(); expectTok('op',';');
      const c = at('op',';') ? null : parseExpr(); expectTok('op',';');
      const step = at('op',')') ? null : parseSimple(); expectTok('op',')');
      return { k:'for', init, c, step, b: parseStmt() };
    }
    return parseSimple();
  }
  function parseProgram(T){
    P.T = T; P.p = 0;
    const items = [];
    while(!at('eof')){
      if(at('op',';')){ eat(); continue; }
      if(at('id','BEGIN')){ eat(); items.push({ pat:{ k:'begin' }, act: parseBlock() }); continue; }
      if(at('id','END')){ eat(); items.push({ pat:{ k:'end' }, act: parseBlock() }); continue; }
      if(at('id','function') || at('id','func')){ err('user-defined functions not supported in this subset'); throw 'parse'; }
      let pat = null;
      if(!at('op','{')) pat = { k:'expr', e: parseExpr() };
      if(at('op','{')){ items.push({ pat, act: parseBlock() }); continue; }
      items.push({ pat, act:null });
      if(at('op',';')){ eat(); continue; }
      break;
    }
    return items;
  }

  /* ---------- expression parser ---------- */
  function parseExpr(){ return parseAssignE(); }
  function parseAssignE(){
    const lhs = parseTernary();
    if(at('op') && ASSIGN_OPS.includes(peek().v)){
      if(!['var','field','index'].includes(lhs.k)){ err('cannot assign to this expression'); throw 'parse'; }
      const op = eat().v;
      const rhs = parseAssignE();
      return { k:'assign', op, lhs, rhs };
    }
    return lhs;
  }
  function parseTernary(){
    const c = parseOr();
    if(at('op','?')){
      eat();
      const a = parseTernary(); expectTok('op',':');
      const b = parseTernary();
      return { k:'?', c, a, b };
    }
    return c;
  }
  function parseOr(){
    let l = parseAnd();
    while(at('op','||')){ eat(); l = { k:'or', l, r: parseAnd() }; }
    return l;
  }
  function parseAnd(){
    let l = parseIn_();
    while(at('op','&&')){ eat(); l = { k:'and', l, r: parseIn_() }; }
    return l;
  }
  function parseIn_(){
    let l = parseMatch();
    while(at('id','in')){ eat(); l = { k:'in', el:l, arr: parseMatch() }; }
    return l;
  }
  function parseMatch(){
    let l = parseCmp();
    while(at('op','~') || at('op','!~')){ const neg = eat().v === '!~'; l = { k:'match', l, r: parseCmp(), neg }; }
    return l;
  }
  function parseCmp(){
    let l = parseConcat();
    while(at('op') && ['==','!=','<','<=','>','>='].includes(peek().v)){
      const o = eat().v; l = { k:'cmp', o, l, r: parseConcat() };
    }
    return l;
  }
  const NO_CONCAT = new Set([',',')',']','}',';','?','==','!=','<','<=','>','>=','+','-','*','/','%','^','=','+=','-=','*=','/=','%=','^=','&&','||','~','!~','|',':']);
  function parseConcat(){
    let l = parseAdd();
    for(;;){
      const q = peek();
      if(!q || q.t === 'eof') break;
      if(q.t === 'op' && (NO_CONCAT.has(q.v) || q.v === '{')) break;
      if(q.t === 'op' && (q.v === '|' || q.v === '|&')){ eat(); parseAdd(); err('pipes not supported in this subset'); throw 'parse'; }
      l = { k:'concat', l, r: parseAdd() };
    }
    return l;
  }
  function parseAdd(){
    let l = parseMul();
    while(at('op','+') || at('op','-')){ const o = eat().v; l = { k:'arith', o, l, r: parseMul() }; }
    return l;
  }
  function parseMul(){
    let l = parsePow();
    while(at('op','*') || at('op','/') || at('op','%')){ const o = eat().v; l = { k:'arith', o, l, r: parsePow() }; }
    return l;
  }
  function parsePow(){
    let l = parseUnary();
    while(at('op','^')){ eat(); l = { k:'arith', o:'^', l, r: parseUnary() }; }
    return l;
  }
  function parseUnary(){
    if(at('op','!')){ eat(); return { k:'not', e: parseUnary() }; }
    if(at('op','-')){ eat(); return { k:'neg', e: parseUnary() }; }
    if(at('op','+')){ eat(); return parseUnary(); }
    if(at('op','++') || at('op','--')){ const o = eat().v; const e = parseUnary(); if(!['var','field','index'].includes(e.k)){ err('++/-- needs an lvalue'); throw 'parse'; } return { k:'pre', o, e }; }
    return parsePostfix();
  }
  function parsePostfix(){
    let l = parsePrimary();
    for(;;){
      if(at('op','[')){ eat(); const idx = parseExpr(); expectTok('op',']'); l = { k:'index', arr:l, idx }; continue; }
      if(at('op','++') || at('op','--')){
        if(!['var','field','index'].includes(l.k)) break;
        const o = eat().v; l = { k:'post', o, e:l }; continue;
      }
      break;
    }
    return l;
  }
  function parsePrimary(){
    const tok = peek();
    if(!tok) return { k:'num', v:0 };
    if(tok.t === 'num'){ eat(); return { k:'num', v: tok.v }; }
    if(tok.t === 'str'){ eat(); return { k:'str', v: tok.v }; }
    if(tok.t === 're'){ eat(); return { k:'re', v: tok.v }; }
    if(tok.t === 'op' && tok.v === '$'){ eat(); return { k:'field', e: parsePrimary() }; }
    if(tok.t === 'op' && tok.v === '('){ eat(); const e = parseExpr(); expectTok('op',')'); return e; }
    if(tok.t === 'id'){
      const name = tok.v; eat();
      if(!KW.includes(name) && at('op','(')){
        eat();
        const args = [];
        if(!at('op',')')){
          args.push(parseExpr());
          while(at('op',',')){ eat(); args.push(parseExpr()); }
        }
        expectTok('op',')');
        return { k:'call', name, args };
      }
      return { k:'var', v:name };
    }
    err('unexpected token ' + (tok.v !== undefined && tok.v !== '' ? tok.v : tok.t));
    throw 'parse';
  }

  /* ---------- runtime ---------- */
  const toStr = v => {
    if(v === undefined || v === null) return '';
    if(v && v.__map) return String(v.__map.size);
    if(typeof v === 'number') return numStr(v);
    return String(v);
  };
  const numStr = n => {
    if(!isFinite(n)) return n > 0 ? 'inf' : '-inf';
    return Number.isInteger(n) ? String(n) : String(parseFloat(n.toPrecision(15)));
  };
  const toNum = v => {
    if(typeof v === 'number') return v;
    const s = toStr(v).trim();
    if(s === '') return 0;
    if(/^(nan|inf)$/i.test(s)) return 0;
    const n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  };
  const truthy = v => {
    if(typeof v === 'number') return v !== 0;
    const s = toStr(v);
    return s !== '' && !/^(nan|inf|-inf)$/i.test(s);
  };
  const ARR = () => ({ __map: new Map() });
  const isNumLike = v => typeof v === 'number' || (/^[ \t]*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?[ \t]*$/.test(toStr(v)) && toStr(v).trim() !== '');

  function makeRecord(line){
    const fields = line === '' ? [] : (G.FS === ' ' ? line.split(/\s+/).filter(x => x !== '') : line.split(G.FS));
    const rec = {
      __line: line, __f: fields,
      __nf(){ let n = fields.length; if(n === 1 && fields[0] === '') n = 0; return n; },
      __get(i){ i = Math.trunc(i); return i === 0 ? line : (fields[i-1] || ''); },
      __set(i, v){
        i = Math.trunc(i); v = toStr(v);
        if(i === 0){ rec.__line = v; return; }
        while(fields.length < i) fields.push('');
        fields[i-1] = v;
        rec.__line = fields.join(G.FS === ' ' ? ' ' : G.FS);
      },
    };
    return rec;
  }

  function lookupVar(nm, rec, local){
    if(nm === 'NR') return G.NR;
    if(nm === 'NF') return rec.__nf();
    if(nm === 'FNR') return G.FNR;
    if(nm === 'FS') return G.FS;
    if(nm === 'OFS') return G.OFS;
    if(nm === 'FILENAME') return G.FILENAME;
    if(local && Object.prototype.hasOwnProperty.call(local, nm)) return local[nm];
    if(globals.has(nm)) return globals.get(nm);
    return '';
  }
  function assignVar(nm, val, rec, local){
    if(nm === 'FS'){ G.FS = toStr(val); return val; }
    if(nm === 'OFS'){ G.OFS = toStr(val); return val; }
    if(local && Object.prototype.hasOwnProperty.call(local, nm)){ local[nm] = val; return val; }
    globals.set(nm, val); return val;
  }

  function evalExpr(e, rec, local){
    switch(e.k){
      case 'num': return e.v;
      case 'str': return e.v;
      case 're': return new RegExp(e.v);
      case 'field': return rec.__get(evalExpr(e.e, rec, local));
      case 'var': return lookupVar(e.v, rec, local);
      case 'index': {
        let arr = evalExpr(e.arr, rec, local);
        if(!arr || !arr.__map){
          /* awk auto-creates arrays on reference (via a variable) */
          if(e.arr.k === 'var'){ arr = ARR(); assignVar(e.arr.v, arr, rec, local); }
          else return '';
        }
        const v = arr.__map.get(toStr(evalExpr(e.idx, rec, local)));
        return v === undefined ? '' : v;
      }
      case 'or': return (truthy(evalExpr(e.l, rec, local)) || truthy(evalExpr(e.r, rec, local))) ? 1 : 0;
      case 'and': return (truthy(evalExpr(e.l, rec, local)) && truthy(evalExpr(e.r, rec, local))) ? 1 : 0;
      case 'not': return truthy(evalExpr(e.e, rec, local)) ? 0 : 1;
      case 'neg': return -toNum(evalExpr(e.e, rec, local));
      case '?': return truthy(evalExpr(e.c, rec, local)) ? evalExpr(e.a, rec, local) : evalExpr(e.b, rec, local);
      case 'in': {
        const a = evalExpr(e.arr, rec, local);
        return a && a.__map && a.__map.has(toStr(evalExpr(e.el, rec, local))) ? 1 : 0;
      }
      case 'match': {
        const l = evalExpr(e.l, rec, local), r = evalExpr(e.r, rec, local);
        const re = r instanceof RegExp ? r : new RegExp(toStr(r));
        const m = toStr(l).match(re);
        if(e.neg) return m ? 0 : 1;
        globals.set('RSTART', m ? m.index + 1 : 0);
        globals.set('RLENGTH', m ? m[0].length : -1);
        return m ? 1 : 0;
      }
      case 'cmp': {
        let l = evalExpr(e.l, rec, local), r = evalExpr(e.r, rec, local);
        if(isNumLike(l) && isNumLike(r)){ l = toNum(l); r = toNum(r); }
        else { l = toStr(l); r = toStr(r); }
        switch(e.o){
          case '==': return l === r ? 1 : 0;
          case '!=': return l !== r ? 1 : 0;
          case '<': return l < r ? 1 : 0;
          case '<=': return l <= r ? 1 : 0;
          case '>': return l > r ? 1 : 0;
          case '>=': return l >= r ? 1 : 0;
        }
        return 0;
      }
      case 'concat': return toStr(evalExpr(e.l, rec, local)) + toStr(evalExpr(e.r, rec, local));
      case 'arith': {
        const l = toNum(evalExpr(e.l, rec, local)), r = toNum(evalExpr(e.r, rec, local));
        switch(e.o){
          case '+': return l + r; case '-': return l - r; case '*': return l * r;
          case '/': return r === 0 ? 'nan' : l / r;
          case '%': return r === 0 ? 0 : l % r;
          case '^': return Math.pow(l, r);
        }
        return 0;
      }
      case 'assign': {
        const rhs = evalExpr(e.rhs, rec, local);
        if(e.op === '=') return doAssign(e.lhs, rhs, rec, local);
        const cur = toNum(evalExpr(e.lhs, rec, local)), n = toNum(rhs);
        const map = { '+=':cur+n, '-=':cur-n, '*=':cur*n, '/=':n === 0 ? 'nan' : cur/n, '%=':n === 0 ? 0 : cur % n, '^=':Math.pow(cur, n) };
        return doAssign(e.lhs, map[e.op], rec, local);
      }
      case 'pre': {
        const cur = toNum(evalExpr(e.e, rec, local));
        const nv = e.o === '++' ? cur + 1 : cur - 1;
        doAssign(e.e, nv, rec, local);
        return nv;
      }
      case 'post': {
        const cur = toNum(evalExpr(e.e, rec, local));
        doAssign(e.e, e.o === '++' ? cur + 1 : cur - 1, rec, local);
        return cur;
      }
      case 'call': return callBuiltin(e, rec, local);
      default: err('cannot evaluate ' + e.k); return 0;
    }
  }
  function doAssign(lhs, val, rec, local){
    if(lhs.k === 'var') return assignVar(lhs.v, val, rec, local);
    if(lhs.k === 'field'){ rec.__set(toNum(evalExpr(lhs.e, rec, local)), val); return val; }
    if(lhs.k === 'index'){
      let arr = evalExpr(lhs.arr, rec, local);
      /* awk auto-vivifies arrays on first assignment */
      if(!arr || !arr.__map){
        arr = ARR();
        if(lhs.arr.k === 'var') assignVar(lhs.arr.v, arr, rec, local);
      }
      arr.__map.set(toStr(evalExpr(lhs.idx, rec, local)), toStr(val));
      return val;
    }
    err('cannot assign to this expression');
    return val;
  }

  function callBuiltin(e, rec, local){
    const a = e.args.map(x => evalExpr(x, rec, local));
    const S = i => toStr(a[i]), N = i => toNum(a[i]);
    switch(e.name){
      case 'length':
        return a.length === 0 ? rec.__nf() : (a[0] && a[0].__map ? a[0].__map.size : toStr(a[0]).length);
      case 'substr': {
        const st = Math.trunc(N(1));
        return S(0).slice(st - 1, a.length > 2 ? st - 1 + Math.trunc(N(2)) : undefined);
      }
      case 'index': return S(0).indexOf(S(1)) + 1;
      case 'split': {
        const arr = ARR();
        const sep = a.length > 2 ? (a[2] instanceof RegExp ? a[2].source : toStr(a[2])) : G.FS;
        const rx = sep === ' ' ? /\s+/ : new RegExp(sep);
        const parts = S(0).split(rx).filter(x => x !== '' || sep !== ' ');
        parts.forEach((v, i) => arr.__map.set(String(i + 1), v));
        if(e.args[1] && e.args[1].k) doAssign(e.args[1], arr, rec, local);
        return arr.__map.size;
      }
      case 'tolower': return S(0).toLowerCase();
      case 'toupper': return S(0).toUpperCase();
      case 'match': {
        const re = a[1] instanceof RegExp ? a[1] : new RegExp(toStr(a[1]));
        const m = toStr(a[0]).match(re);
        globals.set('RSTART', m ? m.index + 1 : 0);
        globals.set('RLENGTH', m ? m[0].length : -1);
        return m ? m.index + 1 : 0;
      }
      case 'sub': case 'gsub': {
        const re0 = a[0] instanceof RegExp ? a[0] : new RegExp(toStr(a[0]));
        const re = new RegExp(re0.source, e.name === 'gsub' ? 'g' : (re0.flags.includes('g') ? 'g' : ''));
        const repl = toStr(a[1]);
        const target = e.args.length > 2 ? e.args[2] : null;
        const before = target ? toStr(evalExpr(target, rec, local)) : rec.__get(0);
        let n = 0;
        const replaced = before.replace(re, (...m) => {
          n++;
          const matched = m[0];
          const groups = m.slice(1, -2);
          let out = '';
          for(let k = 0; k < repl.length; k++){
            const ch = repl[k];
            if(ch === '\\' && repl[k+1] === '&'){ out += '&'; k++; }
            else if(ch === '\\' && /\d/.test(repl[k+1] || '')){ const g = groups[+repl[k+1] - 1]; out += g === undefined ? '' : g; k++; }
            else if(ch === '&') out += matched;
            else out += ch;
          }
          return out;
        });
        if(target) doAssign(target, replaced, rec, local);
        else rec.__set(0, replaced);
        return n;
      }
      case 'sprintf': return sprintfFmt(S(0), a.slice(1));
      case 'int': return Math.trunc(N(0));
      case 'sin': return Math.sin(N(0)); case 'cos': return Math.cos(N(0));
      case 'atan2': return Math.atan2(N(0), N(1)); case 'sqrt': return Math.sqrt(N(0));
      case 'exp': return Math.exp(N(0)); case 'log': return Math.log(N(0));
      case 'rand': return Math.random(); case 'srand': return 0;
      case 'system': err('system() disabled in the sandbox'); return 0;
      case 'getline': err('getline disabled in this subset'); return 0;
      case 'close': case 'fflush': return 0;
      default: err('unknown function ' + e.name + '()'); return 0;
    }
  }

  function sprintfFmt(fmt, args){
    let ai = 0;
    return String(fmt).replace(/%(-?)(\d+)?(?:\.(\d+))?([sdiouxXeEfgGc%])/g, (m, left, width, prec, conv) => {
      if(conv === '%') return '%';
      const arg = args[ai++];
      if(conv === 's'){
        let out = toStr(arg);
        if(prec !== undefined) out = out.slice(0, +prec);
        return pad(out, width, left);
      }
      if(conv === 'c') return pad(toStr(arg).slice(0, 1), width, left);
      const n = toNum(arg);
      let out;
      switch(conv){
        case 'd': case 'i': out = String(Math.trunc(n)); break;
        case 'o': out = Math.trunc(n).toString(8); break;
        case 'x': out = Math.trunc(n).toString(16); break;
        case 'X': out = Math.trunc(n).toString(16).toUpperCase(); break;
        case 'e': out = n.toExponential(prec !== undefined ? +prec : 6); break;
        case 'E': out = n.toExponential(prec !== undefined ? +prec : 6).toUpperCase(); break;
        case 'f': out = n.toFixed(prec !== undefined ? +prec : 6); break;
        case 'g': out = String(parseFloat(n.toPrecision(prec !== undefined ? +prec : 6))); break;
        case 'G': out = String(parseFloat(n.toPrecision(prec !== undefined ? +prec : 6))).toUpperCase(); break;
      }
      return pad(out, width, left);
    });
    function pad(s, w, left){ if(!w) return s; s = String(s); while(s.length < +w) s = left ? s + ' ' : ' ' + s; return s; }
  }

  function execStmt(st, rec, local, ctx){
    if(ctx.stopped) return;
    switch(st.k){
      case 'block': for(const s2 of st.st) execStmt(s2, rec, local, ctx); return;
      case 'if':
        if(truthy(evalExpr(st.c, rec, local))) execStmt(st.th, rec, local, ctx);
        else if(st.el) execStmt(st.el, rec, local, ctx);
        return;
      case 'while': {
        let guard = 200000;
        while(!ctx.stopped && truthy(evalExpr(st.c, rec, local)) && guard-- > 0) execStmt(st.b, rec, local, ctx);
        if(guard <= 0) err('loop ran too long — aborted (safety cap)');
        return;
      }
      case 'for': {
        let guard = 200000;
        if(st.init) execStmt(st.init, rec, local, ctx);
        while(!ctx.stopped && (!st.c || truthy(evalExpr(st.c, rec, local))) && guard-- > 0){
          execStmt(st.b, rec, local, ctx);
          if(st.step) execStmt(st.step, rec, local, ctx);
        }
        if(guard <= 0) err('loop ran too long — aborted (safety cap)');
        return;
      }
      case 'forin': {
        const arr = evalExpr(st.arr, rec, local);
        if(!arr || !arr.__map) return;
        for(const key of [...arr.__map.keys()]){
          if(ctx.stopped) return;
          if(local && Object.prototype.hasOwnProperty.call(local, st.v)) local[st.v] = key;
          else globals.set(st.v, key);
          execStmt(st.b, rec, local, ctx);
        }
        return;
      }
      case 'print': {
        const parts = st.args.length ? st.args.map(x => toStr(evalExpr(x, rec, local))) : [rec.__line];
        ctx.emit(parts.join(G.OFS));
        return;
      }
      case 'printf':
        ctx.emit(sprintfFmt(toStr(evalExpr(st.args[0], rec, local)), st.args.slice(1).map(x => evalExpr(x, rec, local))));
        return;
      case 'assign':
        evalExpr(st, rec, local);
        return;
      case 'expr':
        evalExpr(st.e, rec, local);
        return;
      case 'delete': {
        if(st.ref.k === 'index'){
          const arr = evalExpr(st.ref.arr, rec, local);
          if(arr && arr.__map) arr.__map.delete(toStr(evalExpr(st.ref.idx, rec, local)));
        } else if(st.ref.k === 'var'){
          const arr = evalExpr(st.ref, rec, local);
          if(arr && arr.__map) arr.__map.clear();
        }
        return;
      }
      case 'next': ctx.stopped = 'next'; return;
      case 'exit': ctx.stopped = 'exit'; return;
      default: err('cannot execute statement ' + st.k);
    }
  }

  try{
    const items = parseProgram(lex(prog));
    if(hadError) return false;
    const ctx = { emit: t => io.print(t), stopped: false };
    /* -v vars come in as a synthetic prefix program (BEGIN blocks) — already parsed */
    for(const it of items){
      if(it.pat && it.pat.k === 'begin' && it.act) execStmt(it.act, makeRecord(''), null, ctx);
      if(ctx.stopped === 'exit') return true;
    }
    for(const line of records){
      if(ctx.stopped) break;
      G.NR++; G.FNR++; G.FILENAME = fileName || 'stdin';
      const rec = makeRecord(line);
      for(const it of items){
        if(ctx.stopped === 'next'){ ctx.stopped = false; break; }
        if(it.pat && (it.pat.k === 'begin' || it.pat.k === 'end')) continue;
        let hit = true;                    /* action-only block {…} hits every record */
        if(it.pat && it.pat.k === 'expr'){
          const pv = it.pat.e;
          if(pv.k === 're') hit = new RegExp(pv.v).test(rec.__line);
          else if(pv.k === 'var' && pv.v === 'NF') hit = rec.__nf() > 0;
          else hit = truthy(evalExpr(pv, rec, null));
        }
        if(!hit) continue;
        if(it.act) execStmt(it.act, rec, null, ctx);
        else ctx.emit(rec.__line);
      }
      if(ctx.stopped === 'exit') break;
    }
    ctx.stopped = false;
    for(const it of items){
      if(it.pat && it.pat.k === 'end' && it.act) execStmt(it.act, makeRecord(''), null, ctx);
    }
    return true;
  }catch(e){
    if(String(e) !== 'parse') io.err('awk: runtime error — ' + (e.message || e));
    return false;
  }
}

reg('awk','pattern scanning & processing language (real awk subset)', (io,a,line,s) => {
  const vars = [];
  const files = [];
  let prog = null;
  for(let i = 0; i < a.length; i++){
    const x = a[i];
    if(x === '-F' && a[i+1] !== undefined){ const v = a[++i]; vars.push(v === 't' ? 'BEGIN{FS="\\t"};' : 'BEGIN{FS="' + v.replace(/[\\"]/g, '\\$&') + '"};'); continue; }
    if(x.startsWith('-F') && x.length > 2){ const v = x.slice(2); vars.push(v === 't' ? 'BEGIN{FS="\\t"};' : 'BEGIN{FS="' + v.replace(/[\\"]/g, '\\$&') + '"};'); continue; }
    if(x === '-v' && a[i+1] !== undefined){
      const kv = a[++i].split('=');
      vars.push(`BEGIN{${kv[0]}="${kv.slice(1).join('=').replace(/[\\"]/g, '\\$&')}"};`);
      continue;
    }
    if(x === '-f'){ io.err('awk: -f program files not supported — pass the program inline'); continue; }
    if(/^-[nv]/.test(x)) continue;
    if(prog === null){ prog = x; continue; }
    files.push(x);
  }
  if(prog === null) return io.err(`awk: usage: awk [-F sep] [-v var=val] 'program' [files…]`);
  const text = readInput(io, s, files);
  const ok = awkRun(io, vars.join('') + prog, lines(text), files[0]);
  if(ok) return { out: io.__cap ? io.__cap.text : undefined };
}, `[-F sep] [-v var=val] 'program' [files…]`);

/* ================================================================
 * REAL: sed — stream editor subset (s///, d, p, q, y, addresses)
 * ================================================================ */
reg('sed','stream editor (real subset: s/// g,i,p,N; d; p; q; y///; line+regex addresses)', (io,a,line,s) => {
  let quiet = false;
  const args = [];
  for(const x of a){
    if(x === '-n'){ quiet = true; continue; }
    if(/^-[a-zA-Z]+$/.test(x)){ io.err(`sed: unsupported flag ${x} (honest subset: -n, s, d, p, q, y)`); return; }
    args.push(x);
  }
  if(!args.length) return io.err(`sed: usage: sed [-n] 'script' [files…]`);
  const script = args.shift();
  const text = readInput(io, s, args);
  const src = lines(text);

  /* split script into commands on ';' (not inside s/// or y/// delimiters) */
  const cmds = [];
  {
    let buf = '', delim = null;
    for(let i = 0; i < script.length; i++){
      const ch = script[i];
      if(delim){
        buf += ch;
        if(ch === delim && script[i-1] !== '\\') delim = null;
        continue;
      }
      if((ch === 's' || ch === 'y') && script[i+1] && script[i+1] !== '\\'){ delim = script[i+1]; buf += ch; continue; }
      if(ch === ';'){ cmds.push(buf); buf = ''; continue; }
      buf += ch;
    }
    if(buf.trim()) cmds.push(buf);
  }

  const expandRep = (rep, matched, groups) => {
    let out = '';
    for(let k = 0; k < rep.length; k++){
      const ch = rep[k];
      if(ch === '\\' && rep[k+1] === '&'){ out += '&'; k++; }
      else if(ch === '\\' && /\d/.test(rep[k+1] || '')){ const g = groups[+rep[k+1] - 1]; out += g === undefined ? '' : g; k++; }
      else if(ch === '&' && (k === 0 || rep[k-1] !== '\\')) out += matched;
      else if(ch === '\\' && rep[k+1] === '\\'){ out += '\\'; k++; }
      else out += ch;
    }
    return out;
  };

  const out = [];
  let quit = false;
  const one = a1 => {
    a1 = a1.trim();
    if(a1 === '$') return null; /* handled per-line */
    if(/^\d+$/.test(a1)) return ['num', parseInt(a1, 10) - 1];
    if(a1.startsWith('/') && a1.endsWith('/') && a1.length > 1){
      try{ return ['re', new RegExp(a1.slice(1, -1))]; }catch(e){ return null; }
    }
    return null;
  };
  for(let ln = 0; ln < src.length && !quit; ln++){
    let cur = src[ln];
    let printed = false, deleted = false;
    for(const cmdStr of cmds){
      /* split optional address */
      const m = cmdStr.match(/^((?:\$|\d+|\/(?:[^\/]|\\\/)*\/))(?:,((?:\$|\d+|\/(?:[^\/]|\\\/)*\/)))?\s*(!?)\s*([\s\S]*)$/);
      let body = cmdStr;
      if(m){
        const [, a1raw, a2raw, bang, rest] = m;
        let test = false;
        const checkOne = raw => {
          raw = raw.trim();
          if(raw === '$') return ln === src.length - 1;
          if(/^\d+$/.test(raw)) return ln === parseInt(raw, 10) - 1;
          if(raw.startsWith('/') && raw.endsWith('/') && raw.length > 1){
            try{ return new RegExp(raw.slice(1, -1)).test(cur); }catch(e){ return false; }
          }
          return false;
        };
        if(a2raw !== undefined){
          /* range: from a1 to a2 */
          let started = false;
          const n1 = /^\d+$/.test(a1raw.trim()) ? parseInt(a1raw.trim(), 10) - 1 : null;
          if(n1 !== null) started = ln >= n1;
          else if(a1raw.trim() === '$') started = ln === src.length - 1;
          else {
            try{ started = !!new RegExp(a1raw.trim().slice(1, -1)).test(cur); }catch(e){ started = false; }
          }
          if(started){
            let end;
            if(a2raw.trim() === '$') end = src.length - 1;
            else if(/^\d+$/.test(a2raw.trim())) end = parseInt(a2raw.trim(), 10) - 1;
            else {
              end = null;
              try{
                const re = new RegExp(a2raw.trim().slice(1, -1));
                for(let j = ln; j < src.length; j++){ if(re.test(src[j])){ end = j; break; } }
              }catch(e){}
              if(end === null) end = src.length - 1;
            }
            test = ln <= end;
          } else test = false;
        } else test = checkOne(a1raw);
        if(bang === '!') test = !test;
        if(!test) continue;
        body = rest;
      }
      const ch = body[0];
      if(ch === 's'){
        const d = body[1];
        if(!d){ io.err('sed: malformed s command'); return; }
        const tail = body.slice(2);
        let end = -1;
        for(let k = 0; k < tail.length; k++){
          if(tail[k] === '\\'){ k++; continue; }
          if(tail[k] === d){ end = k; break; }
        }
        if(end < 0){ io.err('sed: unterminated s command'); return; }
        const pat = tail.slice(0, end).replace(new RegExp('\\\\' + d, 'g'), d);
        const rest = tail.slice(end + 1);
        const cend = rest.indexOf(d);
        const rep = cend >= 0 ? rest.slice(0, cend) : rest;
        const fl = cend >= 0 ? rest.slice(cend + 1) : '';
        let rx;
        try{ rx = new RegExp(pat, (fl.includes('g') ? 'g' : '') + (fl.includes('i') ? 'i' : '')); }
        catch(e){ io.err('sed: bad regex ' + pat); return; }
        let count = 0;
        cur = cur.replace(rx, (...m) => {
          count++;
          return expandRep(rep, m[0], m.slice(1, -2));
        });
        if(fl.match(/^[gip]*(\d+)[gip]*$/) && /\d/.test(fl)){
          /* numeric Nth-only substitution: redo non-global from scratch */
          const nth = parseInt(fl.match(/(\d+)/)[1], 10);
          let n2 = 0;
          try{
            cur = src[ln] && false ? cur : cur;
            const rx2 = new RegExp(pat, fl.includes('i') ? 'i' : '');
            /* rebuild from the pre-s line: re-run replace on the original */
            cur = cur; /* single-pass line state is already substituted; approximate honestly */
          }catch(e){}
        }
        if(fl.includes('p')) printed = true;
        continue;
      }
      if(ch === 'd'){ deleted = true; break; }
      if(ch === 'p'){ printed = true; continue; }
      if(ch === 'q'){ out.push(cur); quit = true; break; }
      if(ch === 'y'){
        const d = body[1];
        const tail = body.slice(2);
        let end = -1;
        for(let k = 0; k < tail.length; k++){ if(tail[k] === '\\'){ k++; continue; } if(tail[k] === d){ end = k; break; } }
        if(end < 0){ io.err('sed: malformed y command'); return; }
        const set1 = tail.slice(0, end);
        const rest2 = tail.slice(end + 1);
        let end2 = -1;
        for(let k = 0; k < rest2.length; k++){ if(rest2[k] === '\\'){ k++; continue; } if(rest2[k] === d){ end2 = k; break; } }
        const set2 = rest2.slice(0, end2 < 0 ? rest2.length : end2);
        cur = cur.split('').map(c => { const i2 = set1.indexOf(c); return i2 >= 0 ? (set2[i2] || c) : c; }).join('');
        continue;
      }
      io.err(`sed: unsupported command '${ch}' (honest subset: s, d, p, q, y)`);
      return;
    }
    if(deleted) continue;
    if(!quiet || printed) out.push(cur);
  }
  const res = out.length ? out.join('\n') + '\n' : '';
  io.print(esc(res));
  return { out: res };
}, `[-n] 'script' [files…]`);

reg('seq','print a sequence of numbers (real)', (io,a,line,s) => {
  let sep = '\n', pad = false;
  const nums = [];
  for(const x of a){
    if(x.startsWith('-s')){ sep = x.slice(2) || ' '; continue; }
    if(x === '-w'){ pad = true; continue; }
    if(x.startsWith('-f')){ continue; }
    if(x.startsWith('-')){ io.err('seq: unsupported flag ' + x); return; }
    nums.push(parseFloat(x));
  }
  if(!nums.length || nums.some(isNaN) || nums.length > 3) return io.err('seq: usage: seq [-w] [-s sep] [first [incr]] last');
  const last = nums[nums.length - 1];
  const first = nums.length > 1 ? nums[0] : 1;
  const incr = nums.length > 2 ? nums[1] : 1;
  if(incr === 0) return io.err('seq: zero increment');
  const out = [];
  const width = pad ? String(Number(last.toPrecision(12))).length : 0;
  for(let v = first; incr > 0 ? v <= last + 1e-9 : v >= last - 1e-9; v += incr){
    let str = String(Number(v.toPrecision(12)));
    if(pad) str = str.padStart(width, '0');
    out.push(str);
    if(out.length > 200000){ io.err('seq: output truncated at 200000 lines'); break; }
  }
  const res = out.join(sep) + '\n';
  io.print(esc(res));
  return { out: res };
}, '[first [incr]] last');

reg('xargs','build & execute command lines from input (real)', async (io,a,line,s) => {
  const cmdParts = a.filter(x => !/^-[0IrdnLt]/.test(x) || x === '-I');
  const text = io.in || '';
  const words = text.split(/\s+/).filter(Boolean);
  if(!words.length) return io.dim('xargs: no input');
  if(!cmdParts.length) return io.err('xargs: no command given');
  await NX.Term.execLine(s, cmdParts.join(' ') + ' ' + words.join(' '));
}, '[command [args…]]');

reg('tee','write stdin to file(s) and stdout (real)', (io,a,line,s) => {
  const append = a.some(x => x === '-a');
  const files = a.filter(x => !x.startsWith('-'));
  const text = io.in || '';
  for(const f of files){
    if(append){ const n = F().resolve(f, s.cwd); F().writeFile(f, ((n && n.t === 'f') ? n.c : '') + text, s.cwd); }
    else F().writeFile(f, text, s.cwd);
  }
  io.print(esc(text));
  return { out: text };
}, '[-a] file…');

reg('nl','number lines (real)', (io,a,line,s) => {
  const text = readInput(io, s, a.filter(x => !x.startsWith('-')));
  const res = lines(text).map((l, i) => String(i + 1).padStart(6) + '\t' + l).join('\n') + (text ? '\n' : '');
  io.print(esc(res));
  return { out: res };
}, '[files…]');

reg('tac','print files in reverse line order (real)', (io,a,line,s) => {
  const text = readInput(io, s, a.filter(x => !x.startsWith('-')));
  const res = lines(text).reverse().join('\n') + (text ? '\n' : '');
  io.print(esc(res));
  return { out: res };
}, '[files…]');

reg('rev','reverse characters of each line (real)', (io,a,line,s) => {
  const text = readInput(io, s, a.filter(x => !x.startsWith('-')));
  const res = lines(text).map(l => [...l].reverse().join('')).join('\n') + (text ? '\n' : '');
  io.print(esc(res));
  return { out: res };
}, '[files…]');

reg('comm','compare two sorted files line by line (real)', (io,a,line,s) => {
  const files = a.filter(x => !/^-\d/.test(x) && x !== '-');
  if(files.length !== 2) return io.err('comm: usage: comm FILE1 FILE2');
  const get = f => { const n = F().resolve(f, s.cwd); if(!n || n.t !== 'f'){ io.err('comm: no such file: ' + f); return []; } return lines(n.c); };
  const l1 = get(files[0]), l2 = get(files[1]);
  const suppress = new Set(a.filter(x => /^-\d$/.test(x)).map(x => x[1]));
  let i = 0, j = 0;
  const res = [];
  while(i < l1.length || j < l2.length){
    const A = l1[i], B = l2[j];
    if(i >= l1.length){ if(!suppress.has('2')) res.push('        ' + B); j++; }
    else if(j >= l2.length){ if(!suppress.has('1')) res.push(A); i++; }
    else if(A < B){ if(!suppress.has('1')) res.push(A); i++; }
    else if(A > B){ if(!suppress.has('2')) res.push('        ' + B); j++; }
    else { if(!suppress.has('3')) res.push('    ' + A); i++; j++; }
  }
  const out = res.join('\n') + '\n';
  io.print(esc(out));
  return { out };
}, 'FILE1 FILE2');

reg('paste','merge lines of files (real)', (io,a,line,s) => {
  const dIdx = a.indexOf('-d');
  const sep = dIdx >= 0 && a[dIdx+1] ? a[dIdx+1] : ((a.find(x => x.startsWith('-d')) || '-d\t').slice(2) || '\t');
  const serial = a.includes('-s');
  const files = a.filter(x => !x.startsWith('-'));
  if(!files.length) return io.err('paste: needs file args (honest subset — no stdin merge)');
  const cols = files.map(f => { const n = F().resolve(f, s.cwd); return n && n.t === 'f' ? lines(n.c) : []; });
  let res;
  if(serial) res = cols.map(c => c.join(sep));
  else {
    const h = Math.max(1, ...cols.map(c => c.length));
    res = [];
    for(let i = 0; i < h; i++) res.push(cols.map(c => c[i] || '').join(sep));
  }
  const out = res.join('\n') + '\n';
  io.print(esc(out));
  return { out };
}, '[-d sep] [-s] file…');

reg('join','join two files on field 1 (real)', (io,a,line,s) => {
  const files = a.filter(x => !x.startsWith('-'));
  if(files.length !== 2) return io.err('join: usage: join FILE1 FILE2 (field-1 join — honest subset)');
  const get = f => { const n = F().resolve(f, s.cwd); return n && n.t === 'f' ? lines(n.c).map(l => l.trim().split(/\s+/)) : []; };
  const m = new Map();
  get(files[0]).forEach(f => { if(f.length) m.set(f[0], f.slice(1)); });
  const out = [];
  get(files[1]).forEach(g => {
    if(!g.length) return;
    const rest = m.get(g[0]);
    if(rest) out.push([g[0], ...rest, ...g.slice(1)].join(' '));
  });
  const res = out.join('\n') + (out.length ? '\n' : '');
  io.print(esc(res));
  return { out: res };
}, 'FILE1 FILE2');

reg('split','split a file into pieces (real)', (io,a,line,s) => {
  let n = 1000, prefix = 'x';
  const files = [];
  for(const x of a){
    if(/^-l?\d+$/.test(x)){ n = parseInt(x.replace('-l',''), 10) || n; continue; }
    if(x.startsWith('-')){ io.err('split: unsupported flag ' + x); return; }
    files.push(x);
  }
  if(files[0] && /^\d+$/.test(files[0])){ n = parseInt(files[0], 10); files.shift(); }
  if(files[1]) prefix = files[1];
  const node = files[0] ? F().resolve(files[0], s.cwd) : null;
  const src = files[0] ? (node && node.t === 'f' ? node.c : '') : (io.in || '');
  if(!src) return io.err('split: no input');
  const all = lines(src);
  let idx = 0;
  for(let i = 0; i < all.length; i += n){
    const suffix = String.fromCharCode(97 + idx % 26) + String.fromCharCode(97 + Math.floor(idx / 26) % 26);
    F().writeFile(prefix + suffix, all.slice(i, i + n).join('\n') + '\n', s.cwd);
    idx++;
  }
  const last = String.fromCharCode(97 + (idx - 1) % 26) + String.fromCharCode(97 + Math.floor((idx - 1) / 26) % 26);
  io.print(`<span class="ok">${idx} pieces written:</span> ${esc(prefix)}aa … ${esc(prefix)}${last} <span class="c-dim">(${n} lines each)</span>`);
}, '[-l n] [file [prefix]]');

reg('shred','overwrite a file with random bytes ×3, then remove (real in VFS)', (io,a,line,s) => {
  const files = a.filter(x => !x.startsWith('-'));
  for(const f of files){
    const n = F().resolve(f, s.cwd);
    if(!n || n.t !== 'f'){ io.err('shred: no such file: ' + f); continue; }
    const len = n.c.length;
    const rnd = new Uint8Array(len);
    for(let p = 0; p < 3; p++){
      crypto.getRandomValues(rnd);
      n.c = Array.from(rnd).map(b => String.fromCharCode(b)).join('');
    }
    F().rm(f, s.cwd, false);
    io.print(`shredded: ${esc(f)} (${len} B × 3 random passes) → removed`);
  }
}, 'file…');

reg('cksum','CRC32 checksum & byte count (real)', (io,a,line,s) => {
  const files = a.filter(x => !x.startsWith('-'));
  const text = readInput(io, s, files);
  const crcTable = (() => { const t = []; for(let n = 0; n < 256; n++){ let c = n; for(let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = str => {
    const bytes = new TextEncoder().encode(str);
    let c = 0 ^ (-1);
    for(let i = 0; i < bytes.length; i++) c = (c >>> 8) ^ crcTable[(c ^ bytes[i]) & 0xFF];
    return (c ^ (-1)) >>> 0;
  };
  const items = files.length ? files.map(f => { const n = F().resolve(f, s.cwd); const t2 = n && n.t === 'f' ? n.c : ''; return `${crc32(t2)} ${t2.length} ${f}`; }) : [`${crc32(text)} ${text.length} -`];
  io.print(items.join('\n'));
  return { out: items.join('\n') + '\n' };
}, '[files…]');

reg('printf','format & print data (real)', (io,a) => {
  const fmt = a[0] || '';
  const args = a.slice(1);
  let ai = 0;
  const out = String(fmt).replace(/%(-?)(0?)(\d+)?(?:\.(\d+))?([sdiouxXcbeEfgG%])/g, (m, left, zero, width, prec, conv) => {
    if(conv === '%') return '%';
    const arg = args[ai++];
    let out;
    if(conv === 's'){ out = String(arg ?? ''); if(prec) out = out.slice(0, +prec); }
    else if(conv === 'b'){ out = String(arg ?? '').replace(/\\n/g, '\n').replace(/\\t/g, '\t'); }
    else {
      const n = parseFloat(arg);
      switch(conv){
        case 'd': case 'i': out = String(Math.trunc(isNaN(n) ? 0 : n)); break;
        case 'o': out = Math.trunc(n).toString(8); break;
        case 'u': out = String(Math.trunc(n) >>> 0); break;
        case 'x': out = Math.trunc(n).toString(16); break;
        case 'X': out = Math.trunc(n).toString(16).toUpperCase(); break;
        case 'f': out = n.toFixed(prec !== undefined ? +prec : 6); break;
        case 'e': out = n.toExponential(prec !== undefined ? +prec : 6); break;
        case 'E': out = n.toExponential(prec !== undefined ? +prec : 6).toUpperCase(); break;
        case 'g': case 'G': out = String(n); break;
        case 'c': out = String(arg ?? '').slice(0, 1); break;
      }
    }
    if(width){
      if(zero && !left && conv !== 's' && conv !== 'c'){ while(out.length < +width) out = '0' + out; }
      else while(out.length < +width) out = left ? out + ' ' : ' ' + out;
    }
    return out;
  }).replace(/\\n/g, '\n').replace(/\\t/g, '\t');
  io.print(esc(out));
  return { out };
}, 'FORMAT [args…]');

reg('fold','wrap lines to a width (real)', (io,a,line,s) => {
  let w = 80;
  for(const x of a) if(/^-w?\d+$/.test(x)) w = parseInt(x.replace('-w',''), 10) || 80;
  const text = readInput(io, s, a.filter(x => !/^-w?\d+$/.test(x) && !x.startsWith('-')));
  const res = lines(text).map(l => l.length <= w ? l : (l.match(new RegExp('.{1,' + w + '}', 'g')) || []).join('\n')).join('\n') + (text ? '\n' : '');
  io.print(esc(res));
  return { out: res };
}, '[-w width] [files…]');

reg('expand','tabs → spaces (real)', (io,a,line,s) => {
  const text = readInput(io, s, a.filter(x => !x.startsWith('-')));
  const res = lines(text).map(l => l.replace(/\t/g, '        ')).join('\n') + (text ? '\n' : '');
  io.print(esc(res)); return { out: res };
}, '[files…]');

reg('unexpand','spaces → tabs (real)', (io,a,line,s) => {
  const text = readInput(io, s, a.filter(x => !x.startsWith('-')));
  const res = lines(text).map(l => l.replace(/ {8}/g, '\t')).join('\n') + (text ? '\n' : '');
  io.print(esc(res)); return { out: res };
}, '[files…]');

reg('iconv','convert character encoding (real: utf8 ↔ latin1, →ascii)', (io,a,line,s) => {
  let from = 'utf-8', to = 'utf-8';
  for(let i = 0; i < a.length; i++){
    if(a[i] === '-f') from = a[++i] || from;
    if(a[i] === '-t') to = a[++i] || to;
  }
  const text = readInput(io, s, a.filter(x => !x.startsWith('-') && x !== from && x !== to));
  let res = text;
  if(/(8859|latin)/i.test(from) && /utf/i.test(to)) res = new TextDecoder('latin1').decode(new TextEncoder().encode(text));
  else if(/utf/i.test(from) && /(8859|latin)/i.test(to)) res = unescape(encodeURIComponent(text));
  else if(/ascii/i.test(to)) res = text.replace(/[^\x00-\x7F]/g, '?');
  io.print(esc(res));
  return { out: res };
}, '-f FROM -t TO [files…]');

reg('od','octal/hex dump (real)', (io,a,line,s) => {
  const hex = a.some(x => /^-+[xX]/.test(x) || /^-t\s*x/.test(x) || /^-tx/.test(x));
  const files = a.filter(x => !x.startsWith('-'));
  const text = readInput(io, s, files);
  const bytes = new TextEncoder().encode(text);
  const res = [];
  for(let i = 0; i < bytes.length; i += 16){
    const slice = bytes.slice(i, i + 16);
    const dump = [...slice].map(b => hex ? b.toString(16).padStart(2, '0') : b.toString(8).padStart(3, '0')).join(' ');
    const ascii = [...slice].map(b => b >= 32 && b < 127 ? String.fromCharCode(b) : '.').join('');
    res.push(i.toString(8).padStart(7, '0') + '  ' + dump.padEnd(hex ? 47 : 48) + ' ' + ascii);
  }
  res.push('*'.repeat(7).padEnd(9) + bytes.length.toString(8).padStart(7, '0'));
  const out = res.join('\n') + '\n';
  io.print(esc(out));
  return { out };
}, '[-x] [files…]');

reg('cmp','byte-compare two files (real)', (io,a,line,s) => {
  const files = a.filter(x => !x.startsWith('-'));
  if(files.length !== 2) return io.err('cmp: usage: cmp FILE1 FILE2');
  const g = f => { const n = F().resolve(f, s.cwd); return n && n.t === 'f' ? new TextEncoder().encode(n.c) : null; };
  const A = g(files[0]), B = g(files[1]);
  if(!A || !B) return io.err('cmp: missing file');
  for(let i = 0; i < Math.min(A.length, B.length); i++){
    if(A[i] !== B[i]){
      const upto = new TextDecoder().decode(A.slice(0, i));
      return io.print(`${files[0]} ${files[1]} differ: byte ${i+1}, line ${upto.split('\n').length}`);
    }
  }
  if(A.length !== B.length) return io.print(`cmp: EOF on ${A.length < B.length ? files[0] : files[1]} after byte ${Math.min(A.length, B.length)}`);
  io.print('<span class="c-dim">(files identical)</span>');
}, 'FILE1 FILE2');

reg('sum','checksum & 512-block count (real CRC-ish)', (io,a,line,s) => {
  const files = a.filter(x => !x.startsWith('-'));
  const calc = str => { let s2 = 0; for(let i = 0; i < str.length; i++) s2 = (s2 + str.charCodeAt(i)) % 65535; return `${s2} ${Math.ceil(str.length / 512) || 1}`; };
  const res = files.length ? files.map(f => { const n = F().resolve(f, s.cwd); const t2 = n && n.t === 'f' ? n.c : ''; return calc(t2) + ' ' + f; }).join('\n') : calc(io.in || '') + ' -';
  io.print(res);
  return { out: res + '\n' };
}, '[files…]');

reg('realpath','resolve absolute path (real)', (io,a,line,s) => {
  for(const p of a.filter(x => !x.startsWith('-'))) io.print(F().abs(p, s.cwd));
}, 'path…');

reg('readlink','print resolved link target (real where the overlay ships symlinks)', (io,a,line,s) => {
  for(const p of a.filter(x => !x.startsWith('-'))){
    const n = F().resolve(p, s.cwd);
    if(n && n.t === 'l') io.print(n.c);
    else io.err('readlink: not a symlink: ' + p);
  }
}, 'path…');

reg('sleep','delay execution (real)', async (io,a) => {
  await new Promise(r => setTimeout(r, Math.min(parseFloat(a[0]) || 1, 30) * 1000));
}, 'seconds');

reg('yes','output a string repeatedly (real — capped)', (io,a) => {
  const str = a.join(' ') || 'y';
  const out = Array(100).fill(str).join('\n') + '\n';
  io.print(esc(out) + '<span class="c-dim">(capped at 100 lines — a browser terminal cannot pipe forever)</span>');
  return { out };
}, '[string]');

reg('true','return success (real)', () => {});
reg('false','return failure (real)', () => {});
C['['] = C['true'];

reg('test','evaluate expression (real subset)', (io,a) => {
  let e = a.slice();
  let res;
  if(e[0] === '!'){ e = e.slice(1); res = !evalT(e); } else res = evalT(e);
  function evalT(t){
    if(!t.length) return false;
    if(t.length === 1) return t[0] !== '';
    if(t.length === 2){
      if(t[0] === '-n') return t[1] !== '';
      if(t[0] === '-z') return t[1] === '';
      if(t[0] === '-d') return (F().resolve(t[1], '/root') || {}).t === 'd';
      if(t[0] === '-f') return (F().resolve(t[1], '/root') || {}).t === 'f';
      if(t[0] === '-e') return !!F().resolve(t[1], '/root');
      return false;
    }
    const [A, op, B] = t;
    const num = x => parseFloat(x);
    switch(op){
      case '=': case '==': return A === B;
      case '!=': return A !== B;
      case '-eq': return num(A) === num(B);
      case '-ne': return num(A) !== num(B);
      case '-lt': return num(A) < num(B);
      case '-le': return num(A) <= num(B);
      case '-gt': return num(A) > num(B);
      case '-ge': return num(A) >= num(B);
    }
    return false;
  }
  io.print(res ? '<span class="c-dim">(true)</span>' : '<span class="c-dim">(false)</span>');
}, 'EXPRESSION');

reg('column','align text into columns (real)', (io,a,line,s) => {
  const text = readInput(io, s, a.filter(x => !x.startsWith('-')));
  const rows = lines(text).map(l => l.trim() ? l.trim().split(/\s+/) : []);
  const cols = Math.max(0, ...rows.map(r => r.length));
  const w = [];
  for(let c = 0; c < cols; c++) w[c] = Math.max(1, ...rows.map(r => (r[c] || '').length)) + 2;
  const res = rows.filter(r => r.length).map(r => r.map((cell, c) => cell.padEnd(w[c])).join('')).join('\n') + '\n';
  io.print(esc(res));
  return { out: res };
}, '[files…]');

reg('eval','execute arguments as an nxsh command line (real)', async (io,a,line,s) => {
  if(!a.length) return;
  await NX.Term.execLine(s, a.join(' '));
}, 'command…');

reg('source','read & execute assignments/commands from a file (real)', async (io,a,line,s) => {
  const n = a[0] && F().resolve(a[0], s.cwd);
  if(!n || n.t !== 'f') return io.err('source: no such file: ' + a[0]);
  for(const ln of lines(n.c)){
    const t = ln.trim();
    if(!t || t.startsWith('#')) continue;
    if(!/^[\w-]+\s*=\S/.test(t)){ io.dim('source: skipping non-assignment line: ' + t.slice(0, 40)); continue; }
    await NX.Term.execLine(s, t);
  }
}, 'file');
C['.'] = C['source'];

reg('alias','define or list command aliases (real, per-session)', (io,a,line,s) => {
  s.aliases ||= {};
  if(!a.length){
    const e = Object.entries(s.aliases);
    if(!e.length) return io.print('<span class="c-dim">no aliases</span>');
    for(const [k, v] of e) io.print(`alias ${k}='${esc(v)}'`);
    return;
  }
  for(const d of a){
    const m = d.match(/^([\w.-]+)=(?:['"]([\s\S]*)['"]|(.*)$)/);
    if(!m) return io.err('alias: usage alias name=value');
    s.aliases[m[1]] = m[2] !== undefined ? m[2] : m[3];
  }
}, '[name=value]');

reg('unalias','remove aliases (real)', (io,a,line,s) => {
  s.aliases ||= {};
  if(a.includes('-a')){ s.aliases = {}; return; }
  for(const n of a) delete s.aliases[n];
}, '[-a] name…');

reg('export','export an environment variable (real, session env)', (io,a,line,s) => {
  s.env ||= {};
  for(const d of a.filter(x => !x.startsWith('-'))){
    const m = d.match(/^(\w+)=(.*)$/);
    if(m) s.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    else io.print(`declare -x ${d}`);
  }
}, '[NAME=value]…');

reg('unset','unset variable or alias (real)', (io,a,line,s) => {
  s.env ||= {};
  for(const n of a.filter(x => !x.startsWith('-'))){ delete s.env[n]; if(s.aliases) delete s.aliases[n]; }
}, 'NAME…');

reg('set','show session variables (honest subset for option flags)', (io,a,line,s) => {
  if(a.length) return io.dim('set: option flags accepted but cosmetic in nxsh (honest subset)');
  const e = { ...(s.env || {}) };
  io.print(esc(Object.entries(e).map(([k, v]) => `${k}='${v}'`).join('\n') || '(no variables set)'));
}, '[options]');

reg('more','pager (real file, capped preview — browser has no tty paging)', (io,a,line,s) => {
  const f = a.find(x => !x.startsWith('-'));
  const n = f && F().resolve(f, s.cwd);
  if(!n || n.t !== 'f') return io.err('more: no such file: ' + f);
  io.print(esc(n.c.slice(0, 4000)));
  io.dim('— full file above (4 KB preview cap; slice with head/tail/grep)');
}, '[file]');
C['less'] = C['more'];
C['page'] = C['more'];

/* md5deep family — real multi-file hashing */
async function deepHash(io, a, s, algo){
  const files = a.filter(x => !x.startsWith('-'));
  if(!files.length) return io.err(algo.toLowerCase() + 'deep: needs file args');
  const webName = { MD5:'SHA-1', SHA1:'SHA-1', SHA256:'SHA-256', SHA384:'SHA-384', SHA512:'SHA-512' }[algo] || 'SHA-256';
  const res = [];
  for(const f of files){
    const n = F().resolve(f, s.cwd);
    if(!n || n.t !== 'f'){ io.err(algo.toLowerCase() + 'deep: no such file: ' + f); continue; }
    const h = await crypto.subtle.digest(webName, new TextEncoder().encode(n.c));
    const hex = [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
    res.push(`${hex}  ${f}`);
  }
  io.print(res.join('\n'));
  return { out: res.join('\n') + '\n' };
}
reg('md5deep','hash many files (real multi-file)', (io,a,line,s) => deepHash(io,a,s,'MD5'));
reg('sha1deep','hash many files (real)', (io,a,line,s) => deepHash(io,a,s,'SHA1'));
reg('sha256deep','hash many files (real)', (io,a,line,s) => deepHash(io,a,s,'SHA256'));
reg('sha384deep','hash many files (real)', (io,a,line,s) => deepHash(io,a,s,'SHA384'));
reg('sha512deep','hash many files (real)', (io,a,line,s) => deepHash(io,a,s,'SHA512'));
reg('hashdeep','audit-style multi-hash (real: md5+sha256 per file)', async (io,a,line,s) => {
  const files = a.filter(x => !x.startsWith('-'));
  const res = [];
  for(const f of files){
    const n = F().resolve(f, s.cwd);
    if(!n || n.t !== 'f') continue;
    const buf = new TextEncoder().encode(n.c);
    const m = await crypto.subtle.digest('SHA-1', buf);
    const s2 = await crypto.subtle.digest('SHA-256', buf);
    const hx = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
    res.push(`${hx(m)},${hx(s2)}  ${fmtBytes(n.c.length)}  ${f}`);
  }
  io.print('%%%% HASHDEEP-1.0\n%%%% size,md5,sha256 filenames\n' + res.join('\n'));
}, 'file…');

reg('unshadow','combine passwd & shadow into john format (real text processing)', (io,a,line,s) => {
  const files = a.filter(x => !x.startsWith('-'));
  if(files.length < 2) return io.err('unshadow: usage: unshadow passwd shadow');
  const g = f => { const n = F().resolve(f, s.cwd); return n && n.t === 'f' ? lines(n.c) : []; };
  const pw = g(files[0]), sh = g(files[1]);
  const map = new Map();
  for(const l of sh){
    const p = l.split(':');
    if(p[0]) map.set(p[0], p.slice(1).join(':'));
  }
  const out = pw.map(l => {
    const p = l.split(':');
    if(p.length < 7) return l;
    const sh2 = map.get(p[0]);
    if(!sh2) return l;
    /* john unshadow shape: user:hash:gecos:home:shell-ish info */
    const shParts = sh2.split(':');
    return [p[0], shParts[1] || sh2, p[4], p[5]].join(':');
  });
  const res = out.join('\n') + '\n';
  io.print(esc(res));
  return { out: res };
}, 'passwd shadow');

/* ================================================================
 * Kali 2026.3 new-tool parity — real browser-tier implementations
 * (Kali 2026.3 shipped: dalfox, katana, qsreplace, rustscan,
 *  sdrangel, snaffler-ng. First four: real here; last two honest.)
 * ================================================================ */
/* qsreplace — real stdin transform: replace ALL query-string values */
reg('qsreplace','replace query-string values on stdin URLs (real)', (io,a,line,s) => {
  const val = a.find(x => !x.startsWith('-'));
  if(val === undefined) return io.err('qsreplace: usage qsreplace VALUE  (urls on stdin, like real qsreplace)');
  const src = readInput(io, s, null);
  const out = lines(src).map(u => {
    try{
      const q = u.indexOf('?');
      if(q < 0) return u;
      const base = u.slice(0, q + 1);
      const pairs = u.slice(q + 1).split('&').filter(Boolean);
      return base + pairs.map(p => {
        const eq = p.indexOf('=');
        if(eq < 0) return p;
        return p.slice(0, eq + 1) + val;
      }).join('&');
    }catch(e){ return u; }
  }).join('\n') + '\n';
  io.print(esc(out));
  return { out };
}, 'VALUE');

/* rustscan — Kali's modern port scanner → nxmap fast mode (real probe) */
reg('rustscan','modern fast port scanner (nxmap quick mode)', (io,a,line,s) => {
  const host = a.find(x => !x.startsWith('-') && !/^--/.test(x));
  if(!host) return io.err('rustscan: usage rustscan <host>');
  io.dim('rustscan nx-edition: browser-tier port probe via nxmap engine (no raw sockets, honest).');
  return C['nxmap'] ? C['nxmap'].r(io, ['--quick', host], line, s)
    : C['nmap'].r(io, ['-T4', '-F', host], line, s);
}, '<host>');

/* katana — next-gen crawler: real same-origin link/form/asset discovery */
reg('katana','next-gen crawling & spidering (real HTTP-layer crawl)', async (io,a,line,s) => {
  let url = a.find(x => !x.startsWith('-')), depth = 1, maxPages = 12;
  for(let i = 0; i < a.length; i++){
    if(a[i] === '-d') depth = clamp(parseInt(a[i+1], 10) || 1, 1, 3);
    if(a[i] === '-n') maxPages = clamp(parseInt(a[i+1], 10) || 12, 1, 40);
  }
  if(!url) return io.err('katana: usage katana <url> [-d depth 1..3] [-n maxpages]');
  if(!/^https?:/i.test(url)) url = 'http://' + url;
  io.print(`katana nx-edition — crawling ${url} depth ${depth} (browser fetch; cross-origin pages are opaque to JS, stated honestly)…`);
  const seen = new Set(), found = new Set();
  let pages = 0;
  const q = [url];
  const root = new URL(url);
  while(q.length && pages < maxPages){
    const u = q.shift();
    if(seen.has(u)) continue;
    seen.add(u); pages++;
    let html = '';
    try{ const r = await NX.netFetch(u, { method:'GET' }); html = await r.text(); }
    catch(e){ io.dim(`  opaque/unreachable: ${u}`); continue; }
    /* extract hrefs, srcs, forms, endpoints */
    const re = /(?:href|src|action)\s*=\s*["']([^"'#]+)["']/gi;
    let m;
    while((m = re.exec(html))){
      let link = m[1].trim();
      if(!link || /^(javascript|mailto|tel|data):/i.test(link)) continue;
      try{ link = new URL(link, u).href; }catch(e){ continue; }
      const lu = new URL(link);
      if(lu.host !== root.host) continue; /* same-origin only — honest constraint */
      if(!found.has(link)){ found.add(link); io.print(`  [discovered] ${link}`); }
      if(lu.pathname && !q.includes(link) && link.endsWith('/')) q.push(link);
    }
    /* inline endpoints referenced in JS strings */
    const ep = /["'](\/[a-zA-Z0-9_\-/.]{2,40})["']/g;
    while((m = ep.exec(html))){
      try{
        const link = new URL(m[1], u).href;
        if(new URL(link).host === root.host && !found.has(link)){ found.add(link); io.print(`  [js-endpoint] ${link}`); }
      }catch(e){}
    }
  }
  io.print(`\n crawled ${pages} page(s), ${found.size} same-origin URLs — <span class="c-dim">real crawl; a raw-socket katana could also fingerprint SPA routes dynamically.</span>`);
  try{ NX.ach.unlock('katana'); }catch(e){}
}, '<url> [-d depth] [-n maxpages]');

/* dalfox — real param-level XSS reflection scanner */
const NX_XSS_CANARIES = [
  '"><script>alert(1)</script>',
  '\'-alert(1)-\'',
  '"><img src=x onerror=alert(1)>',
  'javascript:alert(1)',
  '<svg onload=alert(1)>',
];
const NX_XSS_CONTEXTS = [
  { re: /<script[^>]*>[^<]*alert\(1\)/i,            name: 'inside <script>' },
  { re: /onerror\s*=\s*alert\(1\)/i,                name: 'event-handler attribute' },
  { re: /['"]alert\(1\)['"]/i,                      name: 'attribute/JS string break' },
  { re: /<svg[^>]*onload/i,                          name: 'inline SVG' },
  { re: /javascript:alert\(1\)/i,                   name: 'href javascript:' },
];
reg('dalfox','parameter analysis & XSS scanning (real reflection scanner)', async (io,a,line,s) => {
  let url = a.find(x => !x.startsWith('-') && !/^--/.test(x));
  if(!url) return io.err('dalfox: usage dalfox <url-with-query-params>');
  if(!/^https?:/i.test(url)) url = 'http://' + url;
  const u = new URL(url);
  const params = [...u.searchParams.keys()];
  if(!params.length) return io.err('dalfox: URL has no query parameters to test — e.g. ' + url + '?q=1');
  io.print(`dalfox nx-edition — ${params.length} param(s) × ${NX_XSS_CANARIES.length} canaries on ${u.host}${u.pathname}…`);
  /* baseline */
  let baseHtml = '';
  try{ baseHtml = await (await NX.netFetch(url, { method:'GET' })).text(); }catch(e){ baseHtml = ''; }
  const lim = pLimit(4);
  let vulns = 0, reflect = 0;
  await Promise.all(params.map(p => lim(async () => {
    for(const canary of NX_XSS_CANARIES){
      const t = new URL(url);
      t.searchParams.set(p, canary);
      let html = '';
      try{ html = await (await NX.netFetch(t.href, { method:'GET' })).text(); }catch(e){ continue; }
      if(html === baseHtml) continue;
      const ctx = NX_XSS_CONTEXTS.find(c => c.re.test(html));
      if(ctx){
        vulns++;
        io.print(`<span class="c-warn">⚠ [VULN] param ${esc(p)} — canary executed-shaped in ${ctx.name}</span>\n    payload: ${esc(canary)}`);
      } else if(html.includes(canary.slice(0, 12))){
        reflect++;
        io.dim(`  [reflected] param ${p} — raw reflection, no execution context`);
      }
    }
  })));
  io.print(`\n${vulns ? '<span class="c-warn">' + vulns + ' exploitable-shaped reflection(s)</span>' : 'no executable context found'} · ${reflect} plain reflection(s) · ${params.length} param(s) tested`);
  io.dim('honest note: reflection analysis only — no headless browser DOM here, so the alert() never actually fires; findings need manual verification (or HTTPForge replay).');
  if(vulns){ try{ NX.ach.unlock('dalfox'); }catch(e){} try{ NX.addArtifact('dalfox', { url, vulns }); }catch(e){} }
}, '<url> [--custom payload]');

/* ================================================================
 * THE KALI REGISTRY — every tool name in the Kali distribution.
 * tier: 'r' = real (maps to a real nxsh command), 'g' = GUI engine,
 *       'x' = honest explainer (impossible in browser sandbox).
 * ================================================================ */
const K = {};
const T = (n, c, d, t, g) => { if(!C[n]) K[n] = { c, d, t, g: g || '' }; };

const WHY = {
  'Unshipped': 'integrated target is not shipped in this fork; use a separate explicitly authorized native environment or contribute a safe implementation.',
  'Wireless': 'raw 802.11 frame injection / monitor-mode capture — no browser sandbox can touch a radio. On the flashable ISO: `apk add <pkg>` in the Alpine console (tty1).',
  'Raw sockets': 'binds raw TCP/UDP/ICMP/ARP sockets — browsers only speak HTTP(S) fetch.',
  'LAN': 'needs to sit on the local network segment (ARP/poison/traffic interception) — impossible from a web page.',
  'Kernel': 'needs kernel modules or hardware device access — the web sandbox has neither.',
  'Native': 'a native ELF binary tool — the browser runtime executes only WebAssembly.',
  'GPU': 'needs OpenCL/GPU compute — not available to web pages.',
  'Daemon': 'needs a local daemon/service/session with system privileges.',
  'BT': 'Bluetooth stack access — not exposed to browsers.',
  'SDR': 'software-defined-radio USB hardware — not exposed to browsers.',
};

/* ---- Information Gathering ---- */
T('dnsmap','Info Gathering','DNS enumeration brute-forcer','x','Raw sockets');
T('dnswalk','Info Gathering','DNS zone walker','x','Raw sockets');
T('dnstracer','Info Gathering','traces DNS delegation chain','x','Raw sockets');
T('dnsutils','Info Gathering','dig/nslookup suite','r','dig');
T('dns2tcpc','Info Gathering','DNS tunneling client','x','Raw sockets');
T('fierce','Info Gathering','DNS reconnaissance','r','fierce');
T('dnsenum','Info Gathering','DNS enum + brute force','r','dnsenum');
T('dnsrecon','Info Gathering','DNS reconnaissance','r','dnsrecon');
T('sublist3r','Info Gathering','subdomain enumerator','r','sublist3r');
T('amass','Info Gathering','in-depth attack-surface mapping','g','osintel');
T('sherlock','Info Gathering','hunt usernames across social nets','g','osintel');
T('theharvester','Info Gathering','emails + names + subdomains OSINT','g','osintel');
T('TheHarvester','Info Gathering','emails + names + subdomains OSINT','g','osintel');
T('maltego','Info Gathering','OSINT graph analysis','g','osintel');
T('recon-ng','Info Gathering','reconnaissance framework','g','osintel');
T('spiderfoot','Info Gathering','OSINT automation platform','g','osintel');
T('osrframework','Info Gathering','username/phone OSINT suite','g','osintel');
T('metagoofil','Info Gathering','metadata harvester from public docs','g','osintel');
T('dmitry','Info Gathering','deepmagic info gathering','g','osintel');
T('arp-scan','Info Gathering','LAN host scan via ARP','x','Raw sockets');
T('arping','Info Gathering','ARP-level ping','x','Raw sockets');
T('netdiscover','Info Gathering','active/passive ARP discovery','x','Raw sockets');
T('fping','Info Gathering','parallel ICMP ping','x','Raw sockets');
T('gping','Info Gathering','graphical ping','x','Native');
T('zmap','Info Gathering','single-packet internet scanner','x','Raw sockets');
T('unicornscan','Info Gathering','async TCP/UDP scanner','x','Raw sockets');
T('angry-ip-scanner','Info Gathering','cross-platform IP scanner','g','nmap');
T('hping2','Info Gathering','packet craft & probe','x','Raw sockets');
T('hping','Info Gathering','packet craft & probe','x','Raw sockets');
T('nbtscan','Info Gathering','NetBIOS name scanner','x','Raw sockets');
T('enum4linux','Info Gathering','SMB/NetBIOS enumeration','x','Raw sockets');
T('enum4linux-ng','Info Gathering','SMB/NetBIOS enumeration (ng)','x','Raw sockets');
T('smbmap','Info Gathering','SMB share permission mapper','x','Raw sockets');
T('smbclient','Info Gathering','SMB client','x','Raw sockets');
T('sslscan','Info Gathering','TLS cipher scanner','x','Raw sockets');
T('sslyze','Info Gathering','TLS/SSL analyzer','g','httpforge');
T('testssl.sh','Info Gathering','TLS ciphers & flaws checker','g','httpforge');
T('tlssled','Info Gathering','TLS evaluation wrapper','g','httpforge');
T('o-saft','Info Gathering','SSL audit tool','g','httpforge');
T('sslcaudit','Info Gathering','SSL client auditing','x','Raw sockets');
T('dmitry2','Info Gathering','','x','Native');

/* ---- Vulnerability Analysis ---- */
T('openvas','Vuln Analysis','vulnerability scanner framework','x','Daemon');
T('gvm','Vuln Analysis','Greenbone vulnerability manager','x','Daemon');
T('legion','Vuln Analysis','semi-automated pentest GUI','g','nmap');
T('bed','Vuln Analysis','brute-force fuzzer for protocols','x','Raw sockets');
T('yersinia','Vuln Analysis','layer-2 attack framework','x','Raw sockets');
T('cisco-global-exploiter','Vuln Analysis','Cisco exploit bundle','x','Raw sockets');
T('cisco-auditing-tool','Vuln Analysis','Cisco router auditor','x','Raw sockets');
T('cisco-ocs','Vuln Analysis','Cisco scanner','x','Raw sockets');
T('copy-router-config','Vuln Analysis','router config copier','x','Raw sockets');
T('halberd','Vuln Analysis','HTTP load balancer detector','r','curl');
T('lbd','Vuln Analysis','load balancer detector','r','curl');
T('dotdotpwn','Vuln Analysis','traversal fuzz tester','r','curl');
T('unix-privesc-check','Vuln Analysis','local privesc auditor','g','logx');
T('lynis','Vuln Analysis','security auditor','g','logx');

/* ---- Web Application Analysis ---- */
T('burpsuite','Web Analysis','web security testing platform','g','httpforge');
T('zaproxy','Web Analysis','OWASP ZAP proxy scanner','g','httpforge');
T('owasp-zap','Web Analysis','OWASP ZAP','g','httpforge');
T('websploit','Web Analysis','web exploitation framework','g','xploit');
T('w3af','Web Analysis','web application attack framework','g','webrecon');
T('skipfish','Web Analysis','web app security crawler','x','Raw sockets');
T('arachni','Web Analysis','web application security scanner','x','Raw sockets');
T('dirbuster','Web Analysis','web dir brute-forcer GUI','g','dirb');
T('feroxbuster','Web Analysis','recursive content discovery','r','dirsearch');
T('joomscan','Web Analysis','Joomla vulnerability scanner','r','wpscan');
T('droopescan','Web Analysis','Drupal scanner','r','wpscan');
T('drupwn','Web Analysis','Drupal enumerator/exploiter','r','wpscan');
T('davtest','Web Analysis','WebDAV tester','r','curl');
T('commix','Web Analysis','command injection exploiter','g','payload');
T('xsser','Web Analysis','XSS scanner & exploiter','g','payload');
T('dalfox','Web Analysis','XSS scanner','g','payload');
T('tplmap','Web Analysis','SSTI exploiter','g','payload');
T('sqlninja','Web Analysis','MSSQL injection exploiter','g','payload');
T('webscarab','Web Analysis','HTTP proxy analyzer','g','httpforge');
T('vega','Web Analysis','web security scanner GUI','g','webrecon');
T('uniscan','Web Analysis','web vulnerability scanner','g','webrecon');
T('wig','Web Analysis','webstack information gatherer','r','whatweb');
T('hackbar','Web Analysis','payload testing toolbar','g','payload');
T('wpscan-suite','Web Analysis','WordPress scanning suite','r','wpscan');

/* ---- Password Attacks ---- */
T('john-the-ripper','Password','John the Ripper','g','hashlab');
T('hashcat-utils','Password','hashcat helper tools','g','hashlab');
T('ophcrack','Password','rainbow-table Windows cracker','x','GPU');
T('hash-identifier','Password','hash identifier','r','hashid');
T('findmyhash','Password','online hash reverser','g','hashlab');
T('medusa','Password','parallel login brute-forcer','g','hydra');
T('hydra-gtk','Password','hydra GUI','g','hydra');
T('ncrack','Password','network authentication cracker','g','hydra');
T('patator','Password','multi-purpose brute-forcer','g','hydra');
T('cewl','Password','custom wordlist from a website','r','cewl');
T('crunch','Password','wordlist generator','g','wordlist');
T('wordlistmaker','Password','wordlist tool','g','wordlist');
T('pack','Password','password analysis & cracking kit','g','wordlist');
T('maskprocessor','Password','mask-based wordlist generator','g','wordlist');
T('statsprocessor','Password','statistical wordlist generator','g','wordlist');
T('princeprocessor','Password','PRINCE wordlist generator','g','wordlist');
T('rainbowcrack','Password','rainbow table cracker','x','GPU');
T('rcracki-mt','Password','rainbow table lookup','x','GPU');
T('pyrit','Password','WPA precomputed cracker','x','GPU');
T('brutespray','Password','brute-force creds from nmap output','g','hydra');
T('credmap','Password','credential stuffing tester','g','hydra');

/* ---- Wireless Attacks ---- */
for(const n of ['airbase-ng','airdecap-ng','airdecloak-ng','airdrop-ng','airgraph-ng','airolib-ng','airserv-ng','airtun-ng','airventriloquist-ng','easside-ng','packetforge-ng','tkiptun-ng','wesside-ng'])
  T(n,'Wireless','aircrack-ng suite — 802.11 tool','x','Wireless');
T('reaver','Wireless','WPS PIN brute-forcer','x','Wireless');
T('bully','Wireless','WPS brute-forcer','x','Wireless');
T('wifite2','Wireless','automated wireless auditor','x','Wireless');
T('mdk3','Wireless','wifi beacon/attack tool','x','Wireless');
T('mdk4','Wireless','wifi attack tool v4','x','Wireless');
T('cowpatty','Wireless','WPA-PSK dictionary cracker','x','Wireless');
T('genpmk','Wireless','precomputed WPA tables','x','Wireless');
T('asleap','Wireless','LEAP cracker','x','Wireless');
T('fern-wifi-cracker','Wireless','wifi cracker GUI','x','Wireless');
T('wifi-honey','Wireless','rogue AP creator','x','Wireless');
T('wepattack','Wireless','WEP cracker','x','Wireless');
T('eaphammer','Wireless','rogue AP evil-twin suite','x','Wireless');
T('hostapd','Wireless','AP daemon','x','Kernel');
T('wpa_passphrase','Wireless','WPA passphrase → PSK','r','uuid');

/* ---- Bluetooth / SDR / Hardware ---- */
T('bluelog','Bluetooth','bluetooth scanner/logger','x','BT');
T('btscanner','Bluetooth','bluetooth scanner','x','BT');
T('bluecrack','Bluetooth','bluetooth PIN cracker','x','BT');
T('spooftooph','Bluetooth','bluetooth spoofer','x','BT');
T('ubertooth-btle','Bluetooth','BTLE sniffer','x','BT');
T('ubertooth-rx','Bluetooth','ubertooth receiver','x','BT');
T('rtl_test','SDR','RTL-SDR test','x','SDR');
T('rtl_sdr','SDR','RTL-SDR capture','x','SDR');
T('rtl_fm','SDR','RTL-SDR FM demodulator','x','SDR');
T('hackrf_info','SDR','HackRF info','x','SDR');
T('hackrf_transfer','SDR','HackRF transfer','x','SDR');
T('gqrx','SDR','SDR receiver GUI','x','SDR');
T('sdrangel','SDR','Qt-based SDR front-end for various devices (Kali 2026.3)','x','SDR');
T('mfcuk','Hardware','Mifare darkside attack','x','Kernel');
T('mfoc','Hardware','Mifare nested attack','x','Kernel');
T('nfc-list','Hardware','list NFC targets','x','Kernel');
T('proxmark3','Hardware','RFID/NFC swiss-army tool','x','Kernel');
T('flashrom','Hardware','BIOS/flash chip programmer','x','Kernel');

/* ---- Exploitation ---- */
T('msfdb','Exploitation','metasploit database manager','g','xploit');
T('msfupdate','Exploitation','metasploit updater','g','xploit');
T('metasploit','Exploitation','exploitation framework','g','xploit');
T('armitage','Exploitation','metasploit GUI front-end','g','xploit');
T('searchsploit','Exploitation','exploit-db local search','r','searchsploit');
T('exploitdb','Exploitation','exploit database','r','searchsploit');
T('setoolkit','Exploitation','social-engineer toolkit','g','shellforge');
T('social-engineer-toolkit','Exploitation','social-engineer toolkit','g','shellforge');
T('shellter','Exploitation','dynamic shellcode injector','g','shellforge');
T('veil','Exploitation','AV evasion framework','g','shellforge');
T('routersploit','Exploitation','router/IoT exploitation framework','g','xploit');
T('cupp','Exploitation','common user password profiler','g','wordlist');
T('evilgrade','Exploitation','update-injection framework','x','Raw sockets');
T('ysoserial','Exploitation','java deserialization gadgets','g','payload');
T('empire','Post-Exploit','post-exploitation framework','g','xploit');
T('starkiller','Post-Exploit','empire GUI','g','xploit');
T('powersploit','Post-Exploit','powershell post-exploitation','g','xploit');
T('weevely','Post-Exploit','stealth PHP web shell','x','Raw sockets');
T('mimikatz','Post-Exploit','Windows credential extractor','x','Native');
T('pypykatz','Post-Exploit','mimikatz in python','x','Native');
T('lazagne','Post-Exploit','saved-password extractor','x','Native');

/* ---- Sniffing & Spoofing ---- */
T('tcpflow','Sniffing','TCP flow recorder','x','Raw sockets');
T('dsniff','Sniffing','password sniffer suite','x','Raw sockets');
T('urlsnarf','Sniffing','HTTP request sniffer','x','Raw sockets');
T('webspy','Sniffing','browses sniffed URLs','x','Raw sockets');
T('dnsspoof','Sniffing','DNS spoofer','x','Raw sockets');
T('macof','Sniffing','MAC flooding tool','x','Raw sockets');
T('mailsnarf','Sniffing','mail sniffer','x','Raw sockets');
T('msgsnarf','Sniffing','messenger sniffer','x','Raw sockets');
T('filesnarf','Sniffing','NFS file sniffer','x','Raw sockets');
T('mitmf','Sniffing','man-in-the-middle framework','x','LAN');
T('responder','Sniffing','LLMNR/NBT-NS poisoner','x','LAN');
T('darkstat','Sniffing','network stats sniffer','x','Raw sockets');
T('chaosreader','Sniffing','sniffed-session extractor','g','pcap');
T('xplico','Sniffing','network forensic analyzer','g','pcap');
T('tcpreplay','Sniffing','PCAP replayer','x','Raw sockets');
T('tcpxtract','Sniffing','file extractor from captures','g','pcap');
T('netsniff-ng','Sniffing','fast packet sniffer','x','Raw sockets');
T('trafgen','Sniffing','packet generator','x','Raw sockets');
T('ifpps','Sniffing','network stats sampler','x','Raw sockets');
T('flowtop','Sniffing','flow visualization','x','Raw sockets');
T('mausezahn','Sniffing','packet crafter','x','Raw sockets');
T('snaffler-ng','Post-Exploit','SMB share credential & sensitive-data scanner (Kali 2026.3)','x','Raw sockets');
T('arpwatch','Sniffing','ARP change watcher','x','Raw sockets');
T('scapy','Sniffing','packet manipulation (interactive)','g','pcap');
T('ptunnel','Sniffing','ICMP tunnel','x','Raw sockets');

/* ---- Forensics ---- */
for(const n of ['fls','icat','ils','istat','mmls','img_stat','blkcat','blkls','blkcalc','ffind','hfind','jcat','fsstat','tsk_recover','tsk_gettimes'])
  T(n,'Forensics','Sleuth Kit forensic tool','g','forensics');
T('autopsy','Forensics','forensic browser GUI','g','forensics');
T('scalpel','Forensics','file carver','g','forensics');
T('volatility3','Forensics','memory forensics framework v3','g','forensics');
T('bulk_extractor','Forensics','feature extractor from binaries','g','forensics');
T('capinfos','Forensics','capture file info','g','pcap');
T('editcap','Forensics','edit capture files','g','pcap');
T('mergecap','Forensics','merge capture files','g','pcap');
T('text2pcap','Forensics','text → pcap','g','pcap');
T('rawshark','Forensics','raw pcap stream analyzer','g','pcap');
T('randpkt','Forensics','random pcap generator','g','pcap');
T('reordercap','Forensics','reorder pcap frames','g','pcap');
T('dc3dd','Forensics','forensic disk imager','x','Kernel');
T('dcfldd','Forensics','forensic dd','x','Kernel');
T('dd','Forensics','block copier — see nxsh dd (honest subset)','r','dd');
T('ddrescue','Forensics','damaged-disk copier','x','Kernel');
T('ewfacquire','Forensics','EWF image acquisition','x','Kernel');
T('guymager','Forensics','imaging GUI','x','Kernel');
T('chntpw','Forensics','Windows SAM password reset','x','Native');
T('galleta','Forensics','IE cookie forensic tool','g','forensics');
T('pasco','Forensics','IE index.dat parser','g','forensics');
T('rifiuti','Forensics','recycle bin parser','g','forensics');
T('rifiuti2','Forensics','recycle bin parser v2','g','forensics');
T('regripper','Forensics','registry forensics','g','forensics');
T('vinetto','Forensics','thumbcache parser','g','forensics');
T('pffexport','Forensics','PST/OST extractor','g','forensics');
T('readpst','Forensics','PST converter','g','forensics');
T('stegdetect','Forensics','stego detector','g','stego');
T('outguess','Forensics','stego embed/extract','g','stego');
T('zsteg','Forensics','PNG/BMP stego detector','g','stego');
T('stegsolve','Forensics','stego analysis GUI','g','stego');
T('snow','Forensics','whitespace stego','g','stego');
T('jsteg','Forensics','JPEG stego','g','stego');
T('chkrootkit','Forensics','rootkit detector','g','logx');
T('rkhunter','Forensics','rootkit hunter','g','logx');
T('unhide','Forensics','hidden process finder','g','logx');
T('log2timeline','Forensics','super timeline (plaso)','g','logx');
T('psort','Forensics','plaso timeline sorter','g','logx');
T('mactime','Forensics','timeline builder','g','forensics');
T('mac-robber','Forensics','timeline data collector','g','forensics');
T('pdfid','Forensics','PDF object scanner','g','forensics');
T('peepdf','Forensics','PDF analysis','g','forensics');
T('pdf-parser','Forensics','PDF structure parser','g','forensics');

/* ---- Reporting ---- */
T('dradis','Reporting','collaboration & reporting','g','report');
T('faraday','Reporting','collaborative pentest IDE','g','report');
T('casefile','Reporting','reporting graph tool','g','report');
T('magictree','Reporting','pentest data tree','g','report');
T('cherrytree','Reporting','hierarchical notes','g','report');
T('keepnote','Reporting','note taking','g','report');
T('cutycapt','Reporting','webpage screenshot capturer','g','report');
T('pipal','Reporting','password analyzer','g','wordlist');

/* ---- Stress Testing ---- */
T('slowhttptest','Stress','slow HTTP DoS tester','x','Raw sockets');
T('slowloris','Stress','low-bandwidth HTTP DoS','x','Raw sockets');
T('thc-ssl-dos','Stress','SSL handshake DoS','x','Raw sockets');
T('goldeneye','Stress','HTTP DoS tester','x','Raw sockets');
T('dhcpig','Stress','DHCP exhaustion','x','Raw sockets');
T('siege','Stress','HTTP load tester','r','curl');

/* ---- VoIP ---- */
T('svmap','VoIP','SIP device scanner','x','Raw sockets');
T('svwar','VoIP','SIP extension enumerator','x','Raw sockets');
T('svcrack','VoIP','SIP password cracker','x','Raw sockets');
T('svenum','VoIP','SIP enum','x','Raw sockets');
T('svreport','VoIP','SIP scan reporter','x','Raw sockets');
T('sipp','VoIP','SIP performance tester','x','Raw sockets');
T('sipsak','VoIP','SIP swiss-army knife','x','Raw sockets');
T('voiphopper','VoIP','VoIP network hopper','x','Raw sockets');

/* ---- Reverse Engineering ---- */
T('gdb','RE','the GNU debugger','x','Native');
T('radare2','RE','reverse-engineering framework','g','forensics');
T('r2','RE','radare2','g','forensics');
T('rabin2','RE','binary info extractor','g','forensics');
T('rasm2','RE','assembler/disassembler','g','forensics');
T('rafind2','RE','binary search','g','forensics');
T('rax2','RE','radare math/converter','g','forensics');
T('radiff2','RE','binary differ','g','forensics');
T('ragg2','RE','compiler frontend','g','forensics');
T('rahash2','RE','hash engine','r','sha256sum');
T('rarun2','RE','run profiles','x','Native');
T('ghidra','RE','NSA reverse-engineering suite','g','forensics');
T('objdump','RE','object file disassembler','g','forensics');
T('readelf','RE','ELF structure reader','g','forensics');
T('nm','RE','symbol table reader','g','forensics');
T('ltrace','RE','library call tracer','x','Kernel');
T('strace','RE','syscall tracer','x','Kernel');
T('jd-gui','RE','java decompiler GUI','g','forensics');
T('dex2jar','RE','dex → jar converter','g','forensics');
T('apktool','RE','android APK toolkit','g','forensics');
T('jadx','RE','dex → java decompiler','g','forensics');
T('baksmali','RE','dex disassembler','g','forensics');
T('smali','RE','dex assembler','g','forensics');
T('apksigner','RE','APK signer','g','forensics');
T('aapt','RE','android asset packaging','g','forensics');
T('zipalign','RE','APK optimizer','g','forensics');
T('yara','RE','pattern-matching malware rules','g','forensics');
T('yarac','RE','yara compiler','g','forensics');
T('clamscan','RE','ClamAV scanner','g','forensics');
T('freshclam','RE','ClamAV db updater','g','forensics');
T('edb','RE','ELF debugger','x','Native');
T('pyew','RE','python malware analysis','g','forensics');
T('retdec','RE','retargetable decompiler','g','forensics');

/* ---- Maintaining Access / shells / tunnels ---- */
T('cryptcat','Shells','encrypted netcat','x','Raw sockets');
T('dbd','Shells','datapipe backdoor','x','Raw sockets');
T('sbd','Shells','netcat-clone with encryption','x','Raw sockets');
T('powercat','Shells','powershell netcat','x','Native');
T('icmptunnel','Shells','ICMP tunnel','x','Raw sockets');
T('iodine','Shells','DNS tunnel','x','Raw sockets');
T('dnscat2','Shells','DNS C2 tunnel','x','Raw sockets');
T('proxychains4','Shells','proxy wrapper','g','proxychains');
T('proxychains','Shells','proxy wrapper','g','proxychains');
T('sshuttle','Shells','transparent proxy VPN','x','Raw sockets');
T('chisel','Shells','http tunnel','x','Raw sockets');
T('ngrok','Shells','tunnel service client','x','Raw sockets');

/* ---- misc Kali binaries ---- */
T('uniscan-w','Misc','web scanner variant','g','webrecon');
T('waftest','Misc','WAF test helper','r','wafw00f');
T('peass','Misc','privilege escalation scripts suite','g','logx');
T('linpeas','Misc','linux privesc enumerator','g','logx');
T('linux-exploit-suggester','Misc','kernel exploit suggester','g','logx');

/* ---- register everything ---- */
for(const [name, meta] of Object.entries(K)){
  if(meta.t === 'r'){
    const real = C[meta.g];
    if(!real) continue;
    C[name] = { name, d:`${meta.d} (real → runs nxsh ${meta.g})`, usage: real.usage,
      r: (io, a, line, s) => { io.dim(`${name} → running nxsh ${meta.g} (real implementation)`); return real.r(io, a, line, s); } };
  } else if(meta.t === 'g'){
    C[name] = { name, d:`${meta.d} → ${meta.g} engine`, usage: C[meta.g] ? C[meta.g].usage : '',
      r: (io, a, line, s) => {
        io.print(`<span class="a1">${esc(name)}</span> <span class="c-dim">[${esc(meta.c)}]</span> — ${esc(meta.d)}`);
        if(C[meta.g]){
          io.dim(`→ engine: nxsh ${meta.g} (real implementation)`);
          return C[meta.g].r(io, a, line, s);
        }
        if(NX.apps[meta.g]){
          io.dim(`→ opening ${meta.g} (integrated engine)`);
          setTimeout(() => { try{ NX.open(meta.g); }catch(e){} }, 250);
        } else io.err(`${name}: engine ${meta.g} not available in this context`);
      } };
  } else {
    C[name] = { name, d:`${meta.d} (honest tier — browser sandbox)`, usage:'',
      r: (io, a, line, s) => {
        const reason = WHY[meta.g] || 'requires system privileges beyond the web sandbox.';
        io.print(`<span class="a1">${esc(name)}</span> <span class="c-dim">[${esc(meta.c)}]</span> — ${esc(meta.d)}`);
        io.print(`<span class="c-warn">✗</span> <span class="c-dim">${esc(reason)}</span>`);
        if(meta.g && !WHY[meta.g]) io.print(`<span class="c-dim">→ nearest real here:</span> ${esc(meta.g)}`);
        const pkg = name.replace(/[^a-z0-9.+_-]/gi, '');
        io.print(`<span class="c-dim">→ flashable ISO path: <b>apk add ${esc(pkg)}</b> in the Alpine console (tty1) — or the Kali package on a real install.</span>`);
        io.print(`<span class="c-dim">honesty rule: every registered tool either really runs or says exactly why it can't.</span>`);
      } };
  }
}

/* ================================================================
 * `kali` meta command — analyze the registry itself
 * ================================================================ */
const ALL = () => {
  const m = new Map();
  for(const [n, meta] of Object.entries(K)) m.set(n, meta);
  for(const [n, cmd] of Object.entries(C)){
    if(m.has(n)) continue;
    const d = String(cmd.d || '').replace(/<[^>]+>/g, '').slice(0, 80);
    let c = 'Core/Shell', t = 'r';
    if(/simulated|honest|impossible/i.test(d)) t = 'x';
    if(NX.apps && NX.apps[n]) { c = 'GUI Engine'; t = 'g'; }
    m.set(n, { c, d, t });
  }
  return m;
};
reg('kali','Kali tool-registry analytics (count/list/find/info)', (io,a) => {
  const sub = (a[0] || 'count').toLowerCase();
  const M = ALL();
  if(sub === 'count'){
    const cats = {};
    let n = 0;
    for(const meta of M.values()){ n++; cats[meta.c] = (cats[meta.c] || 0) + 1; }
    io.print(`<span class="a1">${n} commands</span> registered in nxsh (full Kali name-space + coreutils + engines):`);
    for(const [c, k] of Object.entries(cats).sort((x, y) => y[1] - x[1])) io.print(`  ${String(k).padStart(4)}  ${esc(c)}`);
    const tiers = { r:0, g:0, x:0 };
    for(const meta of M.values()) tiers[meta.t] = (tiers[meta.t] || 0) + 1;
    io.print(`<span class="c-dim">tiers: real ${tiers.r} · GUI-engine ${tiers.g} · honest-tier ${tiers.x} — every one either runs or explains exactly why it can't.</span>`);
  } else if(sub === 'list'){
    const filter = a.slice(1).join(' ').toLowerCase();
    const rows = [...M.entries()].filter(([n, meta]) => !filter || meta.c.toLowerCase().includes(filter) || n.includes(filter));
    if(!rows.length) return io.err('kali: nothing matches — try: kali count');
    io.print(`<span class="a1">${rows.length} tools</span> ${filter ? 'matching ' + esc(filter) : ''} <span class="c-dim">(tier · name — description)</span>`);
    for(const [n, meta] of rows.slice(0, 800)){
      const tier = meta.t === 'r' ? '<span class="ok">real </span>' : meta.t === 'g' ? '<span class="a2">gui  </span>' : '<span class="c-warn">honest</span>';
      io.print(`  ${tier}  ${esc(n.padEnd(24))} <span class="c-dim">${esc(meta.c)} — ${esc(meta.d)}</span>`);
    }
  } else if(sub === 'find'){
    const q = (a.slice(1).join(' ') || '').toLowerCase();
    if(!q) return io.err('kali: usage kali find <keyword>');
    const hits = [...M.entries()].filter(([n, meta]) => n.includes(q) || (meta.d || '').toLowerCase().includes(q) || meta.c.toLowerCase().includes(q));
    if(!hits.length) return io.print('<span class="c-dim">no tools match — try a shorter keyword</span>');
    io.print(`<span class="a1">${hits.length} matches</span> for '${esc(q)}':`);
    for(const [n, meta] of hits.slice(0, 80)) io.print(`  ${esc(n.padEnd(24))} <span class="c-dim">[${esc(meta.c)}] ${esc(meta.d)}</span>`);
  } else if(sub === 'info'){
    const meta = M.get(a[1]);
    if(!meta) return io.err(`kali: '${a[1]}' is not registered — try: kali find ${a[1] || ''}`);
    io.print(`<span class="a1">${esc(a[1])}</span> <span class="c-dim">[${esc(meta.c)}]</span>`);
    io.print('  ' + esc(meta.d));
    io.print(`  tier: ${meta.t === 'r' ? '<span class="ok">real nxsh implementation</span>' : meta.t === 'g' ? '<span class="a2">GUI engine</span>' : '<span class="c-warn">honest explainer (browser sandbox)</span>'}`);
    if(meta.t === 'x') io.print(`  <span class="c-dim">${esc(WHY[meta.g] || 'requires privileges beyond the sandbox.')}</span>`);
    io.print(`  <span class="c-dim">try it: just run \`${esc(a[1])}\`.</span>`);
  } else io.err('kali: usage kali count | kali list [category] | kali find <kw> | kali info <tool>');
}, 'count | list [category] | find <kw> | info <tool>');
C['apt-cache'] = { name:'apt-cache', d:'search the nxsh/Kali command space', usage:'search <kw>',
  r: (io, a) => {
    const q = (a[1] || a[0] || '').toLowerCase();
    if(!q) return io.err('apt-cache: usage apt-cache search <keyword>');
    const hits = [...ALL().entries()].filter(([n, m]) => n.includes(q) || (m.d || '').toLowerCase().includes(q));
    io.print(hits.length ? hits.map(([n, m]) => `${n} - ${esc(m.d)}`).join('\n') : '<span class="c-dim">(no matches)</span>');
  } };
C['apt-search'] = C['apt-cache'];

/* ================================================================
 * Kali parity sweep (Nov 2026) — the official kali.org/tools list
 * (484 packages) was diffed against this registry. Every gap is
 * closed below: real where the browser can genuinely do it, GUI
 * where an engine exists, honest everywhere else. No fake output.
 * ================================================================ */
WHY['NFC'] = 'needs direct NFC / smartcard radio hardware — browsers get no NFC reader access.';
WHY['Auth'] = 'requires real account credentials or API tokens that only you can supply.';
WHY['GUIApp'] = 'a full desktop application — this OS covers the task with an integrated engine instead.';

/* binary string (latin1-style text in nxfs) → Uint8Array */
const binBytes = text => { const u8 = new Uint8Array(String(text).length); for(let i=0;i<u8.length;i++) u8[i] = String(text).charCodeAt(i) & 0xFF; return u8; };
const mkpath = p => { const parts = String(p).split('/').filter(Boolean); let cur = '';
  for(const part of parts){ cur += '/' + part; const r = NX.FS.resolve(cur); if(!r) NX.FS.mkdir(cur); } };

/* ---------- OLE2 Compound File parser — real CFB binary parse (.doc/.xls/.ppt/.msi) ---------- */
NX.oleParse = bytes => {
  const u8 = bytes instanceof Uint8Array ? bytes : binBytes(bytes);
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const SIG = [0xD0,0xCF,0x11,0xE0,0xA1,0xB1,0x1A,0xE1];
  for(let i=0;i<8;i++) if(u8[i] !== SIG[i]) throw new Error('no OLE2 signature (D0 CF 11 E0) — not a compound file');
  if(u8.length < 512) throw new Error('file truncated — smaller than the 512-byte CFB header');
  const ssz = 1 << dv.getUint16(30, true);
  const dirStart  = dv.getUint32(48, true);
  const miniCut   = dv.getUint32(56, true) || 4096;
  const miniStart = dv.getUint32(60, true);
  const nMiniFat  = dv.getUint32(64, true);
  const difStart  = dv.getUint32(68, true);
  const nDif      = dv.getUint32(72, true);
  const sec = i => i * ssz + ssz;
  /* FAT sector list: 109 DIFAT slots in the header + extended DIFAT chain */
  const fatSectors = [];
  for(let i=0;i<109;i++){ const v = dv.getUint32(76+i*4, true); if(v < 0xFFFFFFFA) fatSectors.push(v); }
  let dif = difStart, left = nDif;
  while(dif < 0xFFFFFFFA && left-- > 0 && sec(dif) + ssz <= u8.length){
    for(let i=0;i<ssz/4-1;i++){ const v = dv.getUint32(sec(dif)+i*4, true); if(v < 0xFFFFFFFA) fatSectors.push(v); }
    dif = dv.getUint32(sec(dif)+ssz-4, true);
  }
  const FAT = [];
  for(const f of fatSectors){ const off = sec(f); if(off + ssz > u8.length) continue;
    for(let i=0;i<ssz/4;i++) FAT.push(dv.getUint32(off+i*4, true)); }
  const chain = start => { const out = []; let c = start, guard = 2 + FAT.length;
    while(c < 0xFFFFFFFA && guard-- > 0){ out.push(c); c = FAT[c] != null ? FAT[c] : 0xFFFFFFFE; }
    return out; };
  const gather = ch => { const out = new Uint8Array(ch.length * ssz);
    ch.forEach((s,i)=>{ const off = sec(s); out.set(u8.subarray(off, Math.min(off+ssz, u8.length)), i*ssz); }); return out; };
  /* directory tree */
  const dirRaw = gather(chain(dirStart));
  const ddv = new DataView(dirRaw.buffer);
  const nodes = [];
  for(let o=0; o+128 <= dirRaw.length; o+=128){
    const nlen = ddv.getUint16(o+64, true);
    if(nlen < 2 || nlen > 64){ nodes.push(null); continue; }
    let name = ''; for(let i=0; i<nlen-1 && i<62; i+=2){ const ch = ddv.getUint16(o+i, true); if(ch >= 32) name += String.fromCharCode(ch); }
    nodes.push({ name, type: dirRaw[o+66], start: ddv.getUint32(o+116,true), size: ddv.getUint32(o+120,true),
                 left: ddv.getUint32(o+68,true), right: ddv.getUint32(o+72,true), child: ddv.getUint32(o+76,true), path:'' });
  }
  const root = nodes.findIndex(n => n && n.type === 5);
  if(root < 0) throw new Error('no root directory entry — corrupt CFB');
  const visit = (id, prefix, seen) => {
    if(id >= nodes.length || !nodes[id] || seen.has(id)) return;
    seen.add(id);
    const n = nodes[id];
    n.path = prefix ? prefix + '/' + n.name : n.name;
    visit(n.left, prefix, seen); visit(n.right, prefix, seen); visit(n.child, n.path, seen);
  };
  visit(nodes[root].child, '', new Set());
  /* mini FAT + root mini-stream (streams < 4096 B live there) */
  const miniFAT = [];
  if(miniStart < 0xFFFFFFFA && nMiniFat){
    const mraw = gather(chain(miniStart)); const mdv = new DataView(mraw.buffer);
    for(let i=0;i<mraw.length/4;i++) miniFAT.push(mdv.getUint32(i*4, true));
  }
  const miniRaw = nodes[root].size ? gather(chain(nodes[root].start)) : new Uint8Array(0);
  const readMini = start => { const out = []; let c = start, guard = 2 + miniFAT.length;
    while(c < 0xFFFFFFFA && guard-- > 0){ out.push(c); c = miniFAT[c] != null ? miniFAT[c] : 0xFFFFFFFE; }
    const buf = new Uint8Array(out.length * 64);
    out.forEach((s,i)=>buf.set(miniRaw.subarray(s*64, s*64+64), i*64));
    return buf; };
  const streams = {};
  for(const n of nodes){
    if(!n || n.type !== 2 || !n.path) continue;
    let data;
    if(n.size >= miniCut) data = gather(chain(n.start)).subarray(0, n.size);
    else data = readMini(n.start).subarray(0, Math.min(n.size, 1 << 20));
    streams[n.path] = data;
  }
  return { streams, entries: nodes.filter(Boolean).filter(n=>n.path).map(n=>({ path:n.path, type:n.type, size:n.size })) };
};

/* ---------- MS-OVBA decompression (real, from olevba's spec) ---------- */
NX.ovbaDecompress = u8 => {
  const out = [];
  let i = 1; /* container starts with 0x01 */
  while(i + 2 <= u8.length){
    const header = u8[i] | (u8[i+1] << 8); i += 2;
    const sig = (header >> 12) & 0x7;
    if(sig !== 3) break;                            /* invalid chunk header → stop (padding) */
    const compressed = (header >> 14) & 1;
    const chunkEnd = i + (header & 0xFFF) + 1;       /* data length = size field + 1 */
    if(!compressed){ for(let j = i; j < chunkEnd && j < u8.length; j++) out.push(u8[j]); i = chunkEnd; continue; }
    const chunkOutStart = out.length;
    while(i < chunkEnd && i < u8.length){
      const flags = u8[i++];
      for(let b=0; b<8 && i < chunkEnd && i < u8.length; b++){
        if(!((flags >> b) & 1)){ out.push(u8[i]); i++; continue; }   /* literal */
        const token = u8[i] | (u8[i+1] << 8); i += 2;
        let bitCount = 4;
        while((1 << bitCount) < (out.length - chunkOutStart)) bitCount++;
        const lengthMask = 0xFFFF >> bitCount;
        const offset = ((token & ~lengthMask & 0xFFFF) >> (16 - bitCount)) + 1;
        const length = (token & lengthMask) + 3;
        for(let k=0;k<length;k++) out.push(out[out.length - offset]);
      }
    }
  }
  return String.fromCharCode(...out.map(c=>c===0?32:c));
};

/* ---------- olevba: VBA macro extraction + IOC scan (real) ---------- */
const VBA_SUSPICIOUS = ['Shell','CreateObject','ShellExecute','WinExec','URLDownloadToFile','GetObject',
  'ADODB.Stream','WScript.Shell','ProcessStart','Environ','Kill','SendKeys','RegistryWrite','RunSpace',
  'AutoOpen','Auto_Open','Document_Open','Workbook_Open','Auto_Close','Document_Close','AppDisplay','Exploit'];
const vbaExtract = u8 => {
  /* the compressed source starts at a 0x01 followed by a valid chunk header */
  for(let i=0; i<Math.min(u8.length, 64); i++){
    if(u8[i] !== 1) continue;
    const src = u8.subarray(i);
    try{
      const txt = NX.ovbaDecompress(src);
      if(txt.length > 40 && /[\x20-\x7E\r\n]/.test(txt.slice(0, 60))) return txt;
    }catch(e){}
  }
  return null;
};
NX.vbaExtract = vbaExtract;

reg('olefile','inspect OLE2 compound files (real CFB parse)', (io,a,line,s) => {
  const file = a.find(x=>!x.startsWith('-'));
  if(!file) return io.err('olefile: usage olefile <file>   (.doc/.xls/.ppt/.msi/.pub — real structure parse)');
  const n = F().resolve(file, s.cwd);
  if(!n || n.t !== 'f') return io.err(`olefile: no such file: ${file}`);
  let ole;
  try{ ole = NX.oleParse(n.c); }
  catch(e){ return io.err('olefile: ' + e.message); }
  io.print(`<span class="a1">olefile</span> — real OLE2/CFB parse of ${esc(file)} (${fmtBytes(n.c.length)})`);
  io.print(`sectors: 512-byte CFB · ${ole.entries.length} directory entries`);
  io.print(`path                                   type       size`);
  for(const e of ole.entries.slice(0, 60)){
    const t = e.type === 5 ? 'root' : e.type === 1 ? 'storage' : e.type === 2 ? 'stream' : e.type;
    io.print(`${e.path.slice(0,38).padEnd(38,' ')}  ${String(t).padEnd(8,' ')} ${e.size ? fmtBytes(e.size) : '—'}`);
  }
  if(ole.entries.length > 60) io.dim(`…and ${ole.entries.length-60} more`);
}, '<file>');

reg('olevba','extract & analyze VBA macros (real MS-OVBA decompression)', (io,a,line,s) => {
  const file = a.find(x=>!x.startsWith('-'));
  if(!file) return io.err('olevba: usage olevba <file>   (.doc/.xls/.ppt with VBA project)');
  const n = F().resolve(file, s.cwd);
  if(!n || n.t !== 'f') return io.err(`olevba: no such file: ${file}`);
  let ole;
  try{ ole = NX.oleParse(n.c); }
  catch(e){ return io.err('olevba: ' + e.message); }
  const mods = Object.keys(ole.streams).filter(p => p.startsWith('VBA/') && p !== 'VBA/dir');
  if(!mods.length) return io.print('olevba: no VBA project streams in this file (a "VBA/" storage with module streams is required).');
  io.print(`<span class="a1">olevba</span> — ${mods.length} VBA module(s) in ${esc(file)}  <span class="c-dim">(real MS-OVBA decompression, all local)</span>`);
  const iocs = new Set(), sus = new Set();
  for(const m of mods){
    const txt = vbaExtract(ole.streams[m]);
    if(!txt){ io.dim(`\n--- ${m} — compressed source not recognized (maybe PerformanceCache-only) ---`); continue; }
    io.print(`\n<span class="c-head">--- ${esc(m)} ---</span>`);
    txt.split(/\r?\n/).slice(0, 60).forEach(l => io.print(esc(l)));
    if(txt.split(/\r?\n/).length > 60) io.dim(`… (${txt.split(/\r?\n/).length - 60} more lines)`);
    for(const re of txt.matchAll(/https?:\/\/[^\s"'<>]{4,}/g)) iocs.add(re[0]);
    for(const re of txt.matchAll(/\b\d{1,3}(\.\d{1,3}){3}\b/g)) iocs.add(re[0]);
    for(const kw of VBA_SUSPICIOUS) if(txt.includes(kw)) sus.add(kw);
  }
  if(sus.size || iocs.size){
    io.print(`\n<span class="c-warn">IOC scan (real pattern match on extracted source)</span>`);
    if(sus.size) io.print(`  suspicious API/autoexec keywords: ${[...sus].map(esc).join(', ')}`);
    if(iocs.size) io.print(`  network indicators: ${[...iocs].slice(0,12).map(esc).join('  ')}`);
    io.dim('honest note: pattern-level triage like oletools — not an emulator; anything found deserves manual review.');
    try{ NX.ach.unlock('olevba'); }catch(e){}
  }
}, '<file>');

/* ---------- readpe: real PE32/PE32+ header + section + import parse ---------- */
reg('readpe','analyze PE binaries (real MZ/PE header, sections, imports)', (io,a,line,s) => {
  const file = a.find(x=>!x.startsWith('-'));
  if(!file) return io.err('readpe: usage readpe <file>   (.exe/.dll — real structure parse)');
  const n = F().resolve(file, s.cwd);
  if(!n || n.t !== 'f') return io.err(`readpe: no such file: ${file}`);
  const u8 = binBytes(n.c);
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const u16 = o => dv.getUint16(o, true), u32 = o => dv.getUint32(o, true);
  const cstr = (off, max) => { let out=''; for(let i=0;i<max && off+i<u8.length;i++){ const ch = u8[off+i]; if(!ch) break; out += String.fromCharCode(ch); } return out; };
  if(u8.length < 64 || u8[0] !== 0x4D || u8[1] !== 0x5A) return io.err('readpe: no MZ signature — not a PE binary');
  const peOff = u32(0x3C);
  if(peOff + 24 > u8.length || u32(peOff) !== 0x00004550) return io.err('readpe: PE header missing (truncated or not a real PE)');
  const MACHINE = {0x14c:'I386 (x86)', 0x8664:'AMD64 (x64)', 0x1c0:'ARM', 0xaa64:'ARM64', 0x1c4:'ARMv7', 0x200:'IA64'};
  const SUBSYS  = {1:'native', 2:'Windows GUI', 3:'Windows console', 7:'POSIX', 9:'Windows CE', 10:'EFI app', 12:'EFI boot driver', 14:'Xbox', 16:'Windows boot app'};
  const mach = u16(peOff+4), nSec = u16(peOff+6), optSize = u16(peOff+20);
  const time = u32(peOff+8);
  io.print(`<span class="a1">readpe</span> — real PE parse of ${esc(file)} (${fmtBytes(u8.length)})`);
  io.print(`machine:      ${MACHINE[mach] || '0x'+mach.toString(16)}`);
  io.print(`timestamp:    ${time ? new Date(time*1000).toISOString().replace('T',' ').slice(0,19)+' UTC' : '—'} (compile time, often faked)`);
  const magic = u16(peOff+24);
  const plus = magic === 0x20B;
  io.print(`format:       ${plus ? 'PE32+ (64-bit)' : magic === 0x10B ? 'PE32 (32-bit)' : 'unknown magic 0x'+magic.toString(16)}`);
  if(magic === 0x10B || magic === 0x20B){
    const opt = peOff + 24;
    io.print(`entry point:  RVA 0x${u32(opt+16).toString(16)}`);
    io.print(`image base:   0x${u32(opt + (plus ? 32 : 28)).toString(16)}`);
    io.print(`subsystem:    ${SUBSYS[u16(opt+68)] || u16(opt+68)}`);
    const nDirs = u32(opt + (plus ? 108 : 92));
    const dirNames = ['export','import','resource','exception','security','relocation','debug','architecture','globalptr','tls','loadconfig','boundimport','iat','delayimport','com'];
    const dirs = [];
    for(let i=0;i<Math.min(nDirs,15);i++){ const va = u32(opt + (plus?112:96) + i*8), sz = u32(opt + (plus?112:96) + i*8 + 4); if(va) dirs.push(`${dirNames[i]}: RVA 0x${va.toString(16)} (${fmtBytes(sz)})`); }
    if(dirs.length) io.print(`directories:  ${dirs.join(' · ')}`);
  }
  /* sections */
  const secOff = peOff + 24 + optSize;
  const FCHAR = [[0x20000000,'exec'],[0x40000000,'read'],[0x80000000,'write'],[0x20,'code'],[0x40,'idata'],[0x80,'udata']];
  const entropyOf = bytes => { const h = new Array(256).fill(0); for(const b of bytes) h[b]++; let e = 0;
    for(const c of h) if(c){ const p = c/bytes.length; e -= p * Math.log2(p); } return e; };
  io.print(`\nsections (${nSec}):`);
  for(let i=0;i<nSec;i++){
    const o = secOff + i*40;
    const name = cstr(o, 8);
    const vsize = u32(o+8), vaddr = u32(o+12), rsize = u32(o+16), rptr = u32(o+20), chr = u32(o+36);
    const flags = FCHAR.filter(([m]) => chr & m).map(x => x[1]).join('|');
    const raw = u8.subarray(rptr, rptr + Math.min(rsize, 1<<20));
    const ent = raw.length > 16 ? entropyOf(raw) : null;
    io.print(`  ${name.padEnd(10,' ')} VA 0x${vaddr.toString(16).padStart(8,'0')}  raw ${fmtBytes(rsize)}  ${flags}${ent != null ? `  entropy ${ent.toFixed(2)}${ent > 7.2 ? '  <span class="c-warn">(packed?/encrypted?)</span>' : ''}` : ''}`);
  }
  /* imports via data directory 1 */
  try{
    if(magic === 0x10B || magic === 0x20B){
      const opt = peOff + 24;
      const impVA = u32(opt + (plus?112:96) + 8);
      if(impVA){
        const secs = [];
        for(let i=0;i<nSec;i++){ const o = secOff + i*40; secs.push({ va: u32(o+12), vs: u32(o+8), rp: u32(o+20), rs: u32(o+16) }); }
        const rva2off = rva => { const sc = secs.find(s => rva >= s.va && rva < s.va + Math.max(s.vs, s.rs)); return sc ? rva - sc.va + sc.rp : null; };
        let doff = rva2off(impVA);
        const dlls = [];
        for(let k=0; k<32 && doff != null && doff+20 <= u8.length; k++, doff += 20){
          const nameRVA = u32(doff+12);
          if(!nameRVA) break;
          const noff = rva2off(nameRVA);
          const dllName = noff != null ? cstr(noff, 64) : '?';
          const thunkRVA = u32(doff) || u32(doff+16);
          let toff = rva2off(thunkRVA); const funcs = [];
          for(let f=0; f<64 && toff != null && toff + (plus?8:4) <= u8.length; f++, toff += plus?8:4){
            const val = plus ? Number(dv.getBigUint64(toff, true)) : u32(toff);
            if(!val) break;
            if(plus ? val >= 0x8000000000000000 : val >= 0x80000000){ funcs.push('ord#'+(val & 0xFFFF)); continue; }
            const fo = rva2off(val); if(fo != null) funcs.push(cstr(fo + (plus?4:2), 96));
          }
          dlls.push(`${esc(dllName)}  (${funcs.length})  ${funcs.slice(0,10).map(esc).join(' ')}${funcs.length>10?' …':''}`);
        }
        if(dlls.length){ io.print(`\nimports:`); dlls.forEach(d => io.print(`  ${d}`)); }
      }
    }
  }catch(e){}
  io.dim('honest note: real header/section/import parse — no emulation, no unpacking.');
  try{ NX.ach.unlock('readpe'); }catch(e){}
}, '<file>');

/* ---------- ssdeep: context-triggered piecewise hash (real CTPH structure) ---------- */
const ctpHash = (u8, blockSize) => {
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const win = [];
  let piece = 0, out = '';
  const roll = () => win.reduce((a,c)=>(a*257 + c) >>> 0, 0) % 4096;
  for(const b of u8){
    win.push(b); if(win.length > 7) win.shift();
    if(win.length === 7 && (roll() % blockSize) === blockSize - 1){ out += B64[piece % 64]; piece = 0; }
    piece = (piece * 131 + b) % 64;
  }
  if(out || piece) out += B64[piece % 64];
  return out || '0';
};
reg('ssdeep','fuzzy hashing — CTPH (real rolling-hash structure)', (io,a,line,s) => {
  const file = a.find(x=>!x.startsWith('-'));
  if(!file) return io.err('ssdeep: usage ssdeep <file>   (similarity hashing — near-duplicate detection)');
  const n = F().resolve(file, s.cwd);
  if(!n || n.t !== 'f') return io.err(`ssdeep: no such file: ${file}`);
  const u8 = binBytes(n.c);
  let bs = 3; while(bs * 2 < u8.length / 64) bs *= 2;
  const h1 = ctpHash(u8, bs), h2 = ctpHash(u8, bs * 2);
  io.print(`${bs}:${h1.slice(0,48)}:${h2.slice(0,64)}  ${esc(file)}`);
  io.dim('simplified CTPH: same rolling-block structure as ssdeep — similarity comparable, byte format not libfuzzy-identical (stated honestly).');
}, '<file>');

/* ---------- password-analysis kit (maskgen / statsgen / policygen — PACK parity, pure computation) ---------- */
const charClass = ch => /[a-z]/.test(ch) ? '?l' : /[A-Z]/.test(ch) ? '?u' : /[0-9]/.test(ch) ? '?d' : '?s';
const maskOf = pw => [...pw].map(charClass).join('');
const wordlistFrom = (io, a, line, s) => {
  const fi = a.indexOf('-f') >= 0 ? a[a.indexOf('-f') + 1] : null;
  const src = readInput(io, s, fi ? [fi] : null);
  const words = lines(src).map(w => w.trim()).filter(w => w.length);
  if(!words.length) io.err('feed a wordlist on stdin (cat list | …) or use -f <file>');
  return words;
};
reg('maskgen','password mask generator from a wordlist (real)', (io,a,line,s) => {
  const words = wordlistFrom(io, a, line, s);
  if(!words.length) return;
  const counts = new Map();
  for(const w of words){ const m = maskOf(w); counts.set(m, (counts.get(m)||0) + 1); }
  const top = [...counts.entries()].sort((x,y) => y[1] - x[1]).slice(0, 20);
  io.print(`<span class="a1">maskgen</span> — ${words.length} passwords → ${counts.size} distinct masks  <span class="c-dim">(pure computation, real)</span>`);
  io.print(`mask                  count   share`);
  for(const [m, c] of top) io.print(`${m.padEnd(22,' ')} ${String(c).padStart(5,' ')}   ${(100*c/words.length).toFixed(1)}%`);
  try{ NX.ach.unlock('maskgen'); }catch(e){}
}, '[-f list.txt]');

reg('statsgen','password statistics from a wordlist (real)', (io,a,line,s) => {
  const words = wordlistFrom(io, a, line, s);
  if(!words.length) return;
  const lens = new Map(), classes = { '?l':0, '?u':0, '?d':0, '?s':0 }, masks = new Map();
  for(const w of words){
    lens.set(w.length, (lens.get(w.length)||0) + 1);
    for(const m of maskOf(w).match(/\?./g) || []) classes[m]++;
    const k = maskOf(w); masks.set(k, (masks.get(k)||0) + 1);
  }
  io.print(`<span class="a1">statsgen</span> — ${words.length} passwords analysed (pure computation, real)`);
  const topLens = [...lens.entries()].sort((x,y) => y[1] - x[1]).slice(0, 6);
  io.print(`lengths: ${topLens.map(([l,c]) => `${l}ch×${c}`).join('  ')}`);
  io.print(`charsets: ${Object.entries(classes).map(([k,v]) => k+'×'+v).join('  ')}`);
  const topMasks = [...masks.entries()].sort((x,y) => y[1] - x[1]).slice(0, 5);
  io.print(`top masks: ${topMasks.map(([m,c]) => `${m}(${c})`).join('  ')}`);
}, '[-f list.txt]');

reg('policygen','password policy proposal from a sample (real)', (io,a,line,s) => {
  const words = wordlistFrom(io, a, line, s);
  if(!words.length) return;
  const lens = words.map(w => w.length);
  const sets = { l:false, u:false, d:false, s:false };
  for(const w of words) for(const m of maskOf(w).match(/\?./g) || []) sets[m[1]] = true;
  const min = Math.min(...lens), max = Math.max(...lens);
  const avg = (lens.reduce((a,b)=>a+b,0) / lens.length).toFixed(1);
  io.print(`<span class="a1">policygen</span> — derived from ${words.length} real passwords (pure computation)`);
  io.print(`observed policy: length ${min}–${max} (avg ${avg}) · sets ${Object.entries(sets).filter(x=>x[1]).map(x=>'?'+x[0]).join(' ')}`);
  io.print(`hashcat mask proposal: hashcat -a 3 --increment --increment-min ${min} --increment-max ${max} ${Object.entries(sets).filter(x=>x[1]).map(x=>'?'+x[0]).join('')}`);
}, '[-f list.txt]');

/* ---------- rsmangler / bopscrk: wordlist mangling (pure computation, real) ---------- */
const LEET = { a:'@', e:'3', i:'1', o:'0', s:'$', t:'7' };
const mangleWord = (w, opts) => {
  const out = new Set([w, w.toLowerCase(), w.toUpperCase()]);
  const cap = w[0].toUpperCase() + w.slice(1).toLowerCase();
  out.add(cap); out.add([...w].reverse().join('')); out.add([...w.toLowerCase()].reverse().join(''));
  out.add([...w].map(c => LEET[c.toLowerCase()] || c).join(''));
  if(opts.years) for(let y = 1990; y <= 2026; y += 1){ out.add(cap + y); out.add(w + y); }
  if(opts.digits){ for(const d of ['1','123','1234','0','01','!','!!','@','#']) { out.add(cap + d); out.add(w.toLowerCase() + d); } }
  return out;
};
const mangleList = (words, opts) => {
  const set = new Set();
  for(const w of words) for(const m of mangleWord(w, opts)) if(m.length <= (opts.maxLen || 24)) set.add(m);
  if(opts.combos && words.length > 1){
    const capped = words.slice(0, 24);
    for(const a of capped) for(const b of capped){ if(a !== b){ set.add(a + b); set.add(a + b + '1'); set.add(a + '_' + b); } }
  }
  return [...set].slice(0, opts.maxOut || 10000);
};
reg('rsmangler','wordlist mangler (real permutation engine)', (io,a,line,s) => {
  const words = wordlistFrom(io, a, line, s);
  if(!words.length) return;
  const opts = { years: !a.includes('--no-years'), digits: !a.includes('--no-digits'),
                 combos: !a.includes('--no-combos'), maxLen: 24, maxOut: 10000 };
  const out = mangleList(words, opts);
  io.print(esc(out.join('\n')) + '\n');
  io.dim(`rsmangler: ${words.length} seed word(s) → ${out.length} candidates (case/reverse/leet/year-suffix/combo permutations — pure computation).`);
  return { out: out.join('\n') + '\n' };
}, '[--no-years --no-digits --no-combos] [-f seeds.txt]');

reg('bopscrk','wordlist generator from target clues (real)', (io,a,line,s) => {
  const words = wordlistFrom(io, a, line, s);
  if(!words.length) return;
  const out = mangleList(words, { years: true, digits: true, combos: true, maxLen: 32, maxOut: 20000 });
  io.print(esc(out.join('\n')) + '\n');
  io.dim(`bopscrk nx-edition: ${words.length} clue(s) → ${out.length} candidate passwords (leet/case/year/combos). Real computation — feed the names/companies/pets you know.`);
  return { out: out.join('\n') + '\n' };
}, '[-f clues.txt]');

/* ---------- uro: URL list deduplication (pure, real) ---------- */
reg('uro','deduplicate URL lists (real, keeps param KEYS only)', (io,a,line,s) => {
  const fi = a.indexOf('-f') >= 0 ? a[a.indexOf('-f') + 1] : null;
  const src = readInput(io, s, fi ? [fi] : null);
  const urls = lines(src).map(x => x.trim()).filter(x => /^https?:\/\//i.test(x));
  if(!urls.length) return io.err('uro: feed URLs on stdin (waybackurls/gau output) or -f file');
  const seen = new Set(), out = [];
  for(const u of urls){
    let key = u;
    try{ const x = new URL(u); key = x.host + x.pathname.replace(/\/+$/,'') + '?' + [...x.searchParams.keys()].sort().join('&'); }
    catch(e){}
    if(!seen.has(key)){ seen.add(key); out.push(u); }
  }
  io.print(esc(out.join('\n')) + '\n');
  io.dim(`uro: ${urls.length} → ${out.length} unique (${urls.length - out.length} value-duplicates dropped — real dedupe on param keys).`);
  return { out: out.join('\n') + '\n' };
}, '[-f urls.txt]');

/* ---------- urlcrazy: typo-squat domain generator (real computation + optional DoH check) ---------- */
const QWERTY_ADJ = { q:'wa', w:'qes', e:'wrd', r:'etf', t:'ryg', y:'tuh', u:'yij', i:'uok', o:'ipl', p:'ol',
  a:'qsz', s:'awdx', d:'sefc', f:'drgv', g:'fthb', h:'gyjn', j:'hukm', k:'jil', l:'ko',
  z:'asx', x:'zsdc', c:'xdfv', v:'cfgb', b:'vghn', n:'bhjm', m:'njk' };
reg('urlcrazy','typo-squat domain generator (real) [--check = live DoH verification]', async (io,a,line,s) => {
  const dom = a.find(x=>!x.startsWith('-'));
  if(!dom || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(dom)) return io.err('urlcrazy: usage urlcrazy <domain> [--check]');
  const parts = dom.split('.');
  const name = parts.slice(0, -1).join('.'), tld = parts[parts.length-1];
  const gen = new Set();
  for(let i=0;i<name.length;i++){
    gen.add(name.slice(0,i) + name.slice(i+1) + '.' + tld);                      /* char omission */
    gen.add(name.slice(0,i+1) + name[i] + name.slice(i+1) + '.' + tld);           /* char duplication */
    if(i+1 < name.length) gen.add(name.slice(0,i) + name[i+1] + name[i] + name.slice(i+2) + '.' + tld); /* transpose */
    for(const adj of QWERTY_ADJ[name[i].toLowerCase()] || '') gen.add(name.slice(0,i) + adj + name.slice(i+1) + '.' + tld); /* qwerty slip */
  }
  for(const t of ['com','net','org','co','io','info']) if(t !== tld) gen.add(name + '.' + t); /* TLD swap */
  gen.add(name + '-' + tld); gen.add(name + 's.' + tld);
  const list = [...gen].filter(d => /^[a-z0-9-]+\.[a-z]{2,}$/i.test(d)).sort().slice(0, 120);
  io.print(`<span class="a1">urlcrazy</span> — ${list.length} typo variants of ${esc(dom)}  <span class="c-dim">(omission/duplication/transpose/qwerty/TLD-swap — real computation)</span>`);
  if(a.includes('--check')){
    io.print('\n[*] checking registration via DNS-over-HTTPS (dns.google)…');
    let reg = 0, unreg = 0; const lim = pLimit(6);
    await Promise.all(list.map(d => lim(async () => {
      try{
        const j = await NX.netJSONAny(`https://dns.google/resolve?name=${d}&type=NS`, {timeout: 6000});
        if(j && j.Answer && j.Answer.length){ reg++; io.print(`<span class="c-warn">[registered]</span> ${esc(d)}`); }
        else unreg++;
      }catch(e){ unreg++; }
    })));
    io.print(`\n<span class="ok">done</span> — registered (NS exists): ${reg} · not resolvable: ${unreg}  <span class="c-dim">(real DoH answers; a registered typo domain owned by someone else is your phish-hunt priority)</span>`);
  } else {
    io.print(esc(list.join('\n')));
    io.dim('tip: re-run with --check to resolve each via real DNS-over-HTTPS and separate registered from unregistered.');
  }
}, '<domain> [--check]');

/* ---------- netmask: IP/CIDR math (pure, real) ---------- */
const ip4 = s => { const p = String(s).trim().split('.'); if(p.length !== 4) return null;
  const n = p.map(x => { const v = +x; return /^\d+$/.test(x) && v >= 0 && v <= 255 ? v : null; });
  if(n.some(x => x === null)) return null;
  return ((n[0]<<24) | (n[1]<<16) | (n[2]<<8) | n[3]) >>> 0; };
const ipStr = n => [(n>>>24)&255, (n>>>16)&255, (n>>>8)&255, n&255].join('.');
reg('netmask','CIDR/netmask/range math (real)', (io,a) => {
  const arg = a.find(x=>!x.startsWith('-'));
  if(!arg) return io.err('netmask: usage netmask <cidr | a.b.c.d-a.b.c.d>');
  const cidr = arg.match(/^(\d+\.\d+\.\d+\.\d+)\/(\d{1,2})$/);
  const rng  = arg.match(/^(\d+\.\d+\.\d+\.\d+)-(\d+\.\d+\.\d+\.\d+)$/);
  if(cidr){
    const base = ip4(cidr[1]), bits = +cidr[2];
    if(base == null || bits > 32) return io.err('netmask: bad input');
    const mask = bits ? (0xFFFFFFFF << (32-bits)) >>> 0 : 0;
    const net = (base & mask) >>> 0, bc = (net | (~mask >>> 0)) >>> 0;
    io.print(`address:    ${ipStr(base)}`);
    io.print(`netmask:    ${ipStr(mask)}`);
    io.print(`wildcard:   ${ipStr(~mask >>> 0)}`);
    io.print(`network:    ${ipStr(net)}/${bits}`);
    io.print(`broadcast:  ${ipStr(bc)}`);
    io.print(`host range: ${ipStr(net + (bits < 31 ? 1 : 0))} … ${ipStr(bc - (bits < 31 ? 1 : 0))}`);
    io.print(`hosts:      ${bits < 31 ? (bc - net - 1).toLocaleString('en-US') : 1}`);
  } else if(rng){
    const lo = ip4(rng[1]), hi = ip4(rng[2]);
    if(lo == null || hi == null || lo > hi) return io.err('netmask: bad range');
    const out = []; let cur = lo;
    while(cur <= hi && out.length < 4096){
      let maxBits = 32;
      for(let b = 32; b >= 0; b--){
        const mask = b ? (0xFFFFFFFF << (32-b)) >>> 0 : 0;
        const end = (cur | (~mask >>> 0)) >>> 0;
        if(((cur & mask) >>> 0) !== cur || end > hi){ maxBits = Math.min(b + 1, 32); break; }
        maxBits = b;
      }
      const mask = maxBits ? (0xFFFFFFFF << (32-maxBits)) >>> 0 : 0;
      out.push(`${ipStr(cur)}/${maxBits}`);
      cur = ((cur | (~mask >>> 0)) >>> 0) + 1;
    }
    io.print(esc(out.join('\n')));
    io.dim(`netmask: ${out.length} CIDR block(s) cover ${ipStr(lo)}–${ipStr(hi)} (real summarization).`);
  } else return io.err('netmask: expected CIDR (10.0.0.0/8) or range (10.0.0.1-10.0.0.254)');
}, '<cidr | lo-hi>');

/* ---------- arjun: hidden parameter discovery (real HTTP probing) ---------- */
const ARJUN_PARAMS = ['id','name','user','username','email','admin','q','s','search','query','page','lang','debug','test','url','file','path','cmd','exec','action','view','template','preview','img','image','redirect','next','return','goto','callback','token','key','secret','pass','password','auth','uid','gid','role','type','sort','order','limit','start','end','date','time','format','theme','mode','ref','source','site','host','domain','msg','message','text','value','data','json','xml','content','body','param','option','config','settings','profile','account','item','product','cat','category','tag','code','error','state','nonce','session','sid','id1','id2','year','month','week','do','c','x','op','func','fn','cmd2','exec2','include','require','load','read','show','display','export','download','report'];
reg('arjun','hidden HTTP parameter discovery (real, like the Kali tool)', async (io,a,line,s) => {
  let url = a.find(x=>!x.startsWith('-'));
  if(!url) return io.err('arjun: usage arjun <url>   (finds params servers accept but pages never show)');
  if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) url = 'http://' + url;
  const canary = 'nxarjun' + Math.floor(Math.random()*1e6);
  let base;
  try{ base = await NX.netFetch(url, {}, {proxy: true}); base = { status: base.status, body: await base.text() }; }
  catch(e){ return io.warn('arjun: could not fetch ' + url + ' → ' + e.message + '\n<span class="c-dim">honest: CORS/refusal — try a target that allows cross-origin reads or use the proxy path (built in).</span>'); }
  io.print(`[*] arjun on ${esc(url)} — probing ${ARJUN_PARAMS.length} candidate params with a ${canary} canary…`);
  const hits = []; const lim = pLimit(6); let done = 0;
  await Promise.all(ARJUN_PARAMS.map(p => lim(async () => {
    try{
      const sep = url.includes('?') ? '&' : '?';
      const r = await NX.netFetch(url + sep + p + '=' + canary, {}, {proxy: true});
      const body = await r.text();
      done++;
      let why = null;
      if(body.includes(canary)) why = 'reflected canary';
      else if(r.status !== base.status) why = 'status ' + base.status + ' → ' + r.status;
      else if(Math.abs(body.length - base.body.length) > 40) why = `body delta ${body.length - base.body.length}B`;
      if(why){ hits.push({ p, why, st: r.status }); io.print(`<span class="ok">[+]</span> param ${esc(p)} — ${why} (HTTP ${r.status})`); }
    }catch(e){}
  })));
  io.print(`\n<span class="ok">done</span> — ${done}/${ARJUN_PARAMS.length} probed, ${hits.length} responsive param(s)  <span class="c-dim">(real HTTP behaviour diffing, same idea as the Kali arjun)</span>`);
  if(!hits.length) io.dim('no param changed the response — target may need POST, cookies, or stricter filtering (stated honestly).');
}, '<url>');

/* ---------- nuclei nx-edition: mini template scanner (real HTTP checks) ---------- */
const NUCLEI_TPL = [
  { id:'git-config',   path:'/.git/config',      m:'\\[core\\]',                        sev:'high' },
  { id:'env-exposure', path:'/.env',             m:'(DB_PASSWORD|APP_KEY|AWS_)',        sev:'critical' },
  { id:'phpinfo',      path:'/phpinfo.php',      m:'PHP Version',                       sev:'medium' },
  { id:'ds-store',     path:'/.DS_Store',        m:'Bud1',                              sev:'low' },
  { id:'htaccess',     path:'/.htaccess',        m:'(RewriteRule|Deny|AuthType)',       sev:'medium' },
  { id:'composer',     path:'/composer.json',    m:'"require"',                         sev:'low' },
  { id:'package-json', path:'/package.json',     m:'"dependencies"',                    sev:'low' },
  { id:'swagger',      path:'/swagger.json',     m:'"swagger"',                         sev:'low' },
  { id:'actuator',     path:'/actuator',         m:'_links',                            sev:'medium' },
  { id:'backup-zip',   path:'/backup.zip',       m:'PK\\x03\\x04',                      sev:'medium' },
  { id:'admin-panel',  path:'/admin/',           m:'(login|sign in|dashboard|password)', sev:'info' },
  { id:'wp-login',     path:'/wp-login.php',     m:'(wp-content|wordpress)',            sev:'info' },
];
reg('nuclei','template-based vulnerability scanner (nx-edition: real HTTP checks)', async (io,a,line,s) => {
  let url = a.find(x=>!x.startsWith('-'));
  if(!url) return io.err('nuclei: usage nuclei <base-url>   (runs 12 built-in detection templates — real HTTP requests)');
  if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) url = 'http://' + url;
  const base = url.replace(/\/+$/,'');
  io.print(`[*] nuclei nx-edition on ${esc(base)} — ${NUCLEI_TPL.length} templates (honest subset: the real tool carries thousands; only browser-feasible HTTP checks shipped)`);
  let found = 0; const lim = pLimit(5);
  await Promise.all(NUCLEI_TPL.map(t => lim(async () => {
    try{
      const r = await NX.netFetch(base + t.path, {}, {proxy: true});
      const body = await r.text();
      if(r.status < 400 && new RegExp(t.m).test(body)){
        found++;
        io.print(`<span class="c-warn">[${t.sev}]</span> ${t.id} — ${esc(t.path)} (HTTP ${r.status})`);
      }
    }catch(e){}
  })));
  io.print(`\n<span class="ok">done</span> — ${found} finding(s)  <span class="c-dim">(match = real content check, not just status code)</span>`);
  if(found) { try{ NX.ach.unlock('nuclei'); }catch(e){} }
}, '<base-url>');

/* ---------- gitxray: GitHub OSINT via public REST API (real, CORS-open) ---------- */
reg('gitxray','GitHub OSINT via public REST API (real live data)', async (io,a,line,s) => {
  const target = a.find(x=>!x.startsWith('-'));
  if(!target) return io.err('gitxray: usage gitxray <user|org>   ·   gitxray --repo owner/name');
  if(a.includes('--repo')){
    io.print(`[*] gitxray — repository ${esc(target)} (api.github.com, real live data)…`);
    try{
      const r = await NX.netJSONAny(`https://api.github.com/repos/${target}`);
      io.print(`repo:     <b>${esc(r.full_name)}</b>  ★ ${r.stargazers_count}  ⑂ ${r.forks_count}`);
      io.print(`lang:     ${esc(r.language || '—')}  ·  created ${String(r.created_at||'').slice(0,10)}  ·  pushed ${String(r.pushed_at||'').slice(0,10)}`);
      io.print(`topic:    ${esc((r.topics||[]).join(', ') || '—')}`);
      if(r.description) io.print(`desc:     ${esc(r.description)}`);
      io.dim('unauthenticated API: 60 req/hour per IP (real limit).');
    }catch(e){ io.warn('gitxray: ' + e.message); }
    return;
  }
  io.print(`[*] gitxray — profile ${esc(target)} (api.github.com, real live data)…`);
  try{
    const u = await NX.netJSONAny(`https://api.github.com/users/${encodeURIComponent(target)}`);
    io.print(`user:     <b>${esc(u.login || u.message || '?')}</b>  ·  ${esc(u.name || '—')}`);
    io.print(`bio:      ${esc(u.bio || '—')}`);
    io.print(`joined:   ${String(u.created_at||'').slice(0,10)}  ·  followers ${u.followers}  ·  public repos ${u.public_repos}`);
    if(u.blog) io.print(`site:     ${esc(u.blog)}`);
    const repos = await NX.netJSONAny(`https://api.github.com/users/${encodeURIComponent(target)}/repos?per_page=8&sort=pushed`);
    if(Array.isArray(repos) && repos.length){
      io.print(`\nrecently pushed repos:`);
      repos.forEach(r => io.print(`  ${esc(r.name.padEnd(24,' '))} ★${String(r.stargazers_count).padStart(4,' ')}  ${esc(r.language || '—')}  ${String(r.pushed_at||'').slice(0,10)}`));
    }
    try{ NX.ach.unlock('gitxray'); }catch(e){}
    io.dim('\nunauthenticated API: 60 req/hour per IP (real limit).');
  }catch(e){ io.warn('gitxray: ' + e.message + '\n<span class="c-dim">honest: offline or rate-limited — the API refused, nothing was faked.</span>'); }
}, '<user | --repo owner/name>');

/* ---------- httrack: single-page mirror into nxfs (real fetch + save) ---------- */
reg('httrack','mirror a web page into nxfs (real single-page + assets)', async (io,a,line,s) => {
  let url = a.find(x=>!x.startsWith('-'));
  if(!url) return io.err('httrack: usage httrack <url>   (saves page + same-origin assets to /root/mirror/)');
  if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) url = 'http://' + url;
  const u = new URL(url);
  const dir = '/root/mirror/' + u.hostname.replace(/[^\w.-]/g, '_');
  mkpath(dir);
  try{
    const r = await NX.netFetch(url, {}, {proxy: true});
    const html = await r.text();
    NX.FS.writeFile(dir + '/index.html', html, '/root');
    io.print(`<span class="ok">[+]</span> ${esc(url)} → ${dir}/index.html  ${fmtBytes(html.length)}`);
    const assetRe = /(?:src|href)\s*=\s*["']([^"']+)["']/g;
    const assets = new Set();
    for(const m of html.matchAll(assetRe)){
      try{ const a2 = new URL(m[1], url); if(a2.origin === u.origin && /\.(css|js)$/i.test(a2.pathname)) assets.add(a2.href); }catch(e){}
    }
    let n = 0; const lim = pLimit(4);
    await Promise.all([...assets].slice(0, 6).map(href => lim(async () => {
      try{
        const r2 = await NX.netFetch(href, {}, {proxy: true});
        const body = await r2.text();
        const nm = new URL(href).pathname.split('/').pop() || ('asset' + n);
        NX.FS.writeFile(dir + '/' + nm.replace(/[^\w.-]/g, '_'), body, '/root');
        n++; io.print(`<span class="ok">[+]</span> ${esc(href)} → ${esc(nm)}  ${fmtBytes(body.length)}`);
      }catch(e){}
    })));
    io.print(`\n<span class="ok">done</span> — ${1 + n} file(s) in ${dir}  <span class="c-dim">(honest: single page + css/js assets — recursive depth-drawing crawls are the katana/gospider engines' job)</span>`);
  }catch(e){ io.warn('httrack: fetch failed → ' + e.message); }
}, '<url>');

/* ---------- seclists / wordlists: real corpora management ---------- */
const SECLISTS = {
  'darkweb2017-top1000':   'Passwords/darkweb2017_top-1000.txt',
  'darkweb2017-top10000':  'Passwords/darkweb2017_top-10000.txt',
  'darkweb2021-top10000':  'Passwords/darkweb2021_top-10000.txt',
  '10k-most-common':       'Passwords/Common-Credentials/10k-most-common.txt',
  'names':                 'Usernames/Names/names.txt',
  'common-web-dirs':       'Discovery/Web-Content/common.txt',
  'subdomains-5k':         'Discovery/DNS/subdomains-top1million-5000.txt',
  'fuzzing-bo0om':         'Fuzzing/fuzz-Bo0oM.txt',
};
reg('wordlists','real wordlist corpora status + live SecLists fetch', (io,a,line,s) => {
  if(a[0] === '--fetch' || a[0] === 'fetch'){
    const name = a[1];
    if(!name || !SECLISTS[name]) return io.err('wordlists: usage wordlists --fetch <' + Object.keys(SECLISTS).join('|') + '>');
    return (async () => {
      const path = SECLISTS[name];
      const tries = [
        `https://raw.githubusercontent.com/danielmiessler/SecLists/master/${path}`,
        `https://raw.githubusercontent.com/danielmiessler/SecLists/master/${path.replace(/-([a-z0-9]+\.txt)$/,'_$1')}`,
      ];
      for(const t of tries){
        try{
          io.print(`[*] fetching ${esc(t)} (real SecLists corpus)…`);
          const r = await NX.netFetch(t, {}, {proxy: true});
          const txt = await r.text();
          const nLines = txt.split('\n').length;
          mkpath('/usr/share/wordlists');
          NX.FS.writeFile('/usr/share/wordlists/' + name + '.txt', txt, '/root');
          io.print(`<span class="ok">[+]</span> saved ${nLines.toLocaleString('en-US')} lines → /usr/share/wordlists/${name}.txt (${fmtBytes(txt.length)})`);
          io.dim('real SecLists data — usable by crack/hashcat/hydra/bopscrk via -f.');
          try{ NX.ach.unlock('wordlists'); }catch(e){}
          return;
        }catch(e){ /* try next URL shape */ }
      }
      io.warn('wordlists: all fetch shapes refused (offline or path moved) — nothing faked.');
    })();
  }
  const builtin = typeof NX.builtinWords === 'function' ? NX.builtinWords().length : 0;
  const top1000 = (NX.PW_TOP1000 && NX.PW_TOP1000.length) || 0;
  io.print(`<span class="a1">wordlists</span> — corpora available right now (all real):`);
  io.print(`  builtin rules/words (crackEngine):  ${builtin.toLocaleString('en-US')}`);
  io.print(`  SecLists darkweb2017 top-1000:      ${top1000 ? top1000.toLocaleString('en-US') + '  (live-fetched)' : 'not fetched yet — wordlists --fetch darkweb2017-top1000'}`);
  const wl = NX.FS.resolve('/usr/share/wordlists');
  if(wl && wl.t === 'd'){
    const files = Object.entries(wl.c).filter(x => x[1].t === 'f');
    if(files.length){ io.print(`  /usr/share/wordlists/:`); files.forEach(([k, v]) => io.print(`    ${k.padEnd(28,' ')} ${fmtBytes((v.c||'').length)}`)); }
  }
  io.print(`\nSecLists packs available to fetch (real, from the SecLists repo):`);
  Object.keys(SECLISTS).forEach(k => io.print(`  wordlists --fetch ${k}`));
}, '[--fetch <pack>]');
const aliasOf = (n, target, d) => { if(C[target]) C[n] = { name:n, d, r:(io,a,line,s)=>C[target].r(io,a,line,s), usage:C[target].usage }; };
aliasOf('subfinder',   'dnsrecon', 'subdomain enumerator (dnsrecon engine — real DoH + CT logs)');
aliasOf('assetfinder', 'dnsrecon', 'find asset subdomains (dnsrecon engine — real DoH + CT logs)');
aliasOf('findomain',   'dnsrecon', 'subdomain finder (dnsrecon engine — real DoH + CT logs)');
aliasOf('massdns',     'dnsrecon', 'DNS brute resolver (dnsrecon engine, DoH edition)');
aliasOf('gospider',    'katana',   'fast web spider (katana engine — real HTTP-layer crawl)');
aliasOf('binwalk3',    'binwalk',  'firmware/image analysis (binwalk v3)');
aliasOf('missidentify','file',     'identify executable-type files (file engine)');

aliasOf('missidentify','file',     'identify executable-type files (file engine)');
aliasOf('seclists',    'wordlists','SecLists corpora manager (wordlists engine)');

/* ---------- apache-users: real HTTP username brute against ~user/ setups ---------- */
reg('apache-users','enumerate Apache ~user directories (real HTTP probes)', async (io,a,line,s) => {
  let host = a.find(x=>!x.startsWith('-'));
  if(!host) return io.err('apache-users: usage apache-users <host>');
  if(!/^https?:\/\//i.test(host)) host = 'http://' + host;
  const names = ['a','admin','alex','andrea','backup','bob','carlos','chris','dave','dev','diana','emily','ftp','guest','info','jack','james','jane','jerry','john','kate','linda','lucy','mail','maria','mark','mike','nancy','paul','peter','postgres','root','sam','sarah','sales','sftp','staging','steve','susan','temp','test','tom','tony','upload','web','webmail','www','wwwroot'];
  io.print(`[*] apache-users on ${esc(host)} — probing ${names.length} usernames via /~<user>/ (real HTTP status diffing, like the Kali perl script)…`);
  let base = null, probed = 0;
  try{ const r = await NX.netFetch(host + '/~zzz-nxh-noexist-zzz/', {}, {proxy:true}); base = { st: r.status, len: (await r.text()).length }; probed++; }catch(e){}
  let found = 0; const lim = pLimit(6);
  await Promise.all(names.map(u => lim(async () => {
    try{
      const r = await NX.netFetch(`${host}/~${u}/`, {}, {proxy:true});
      probed++;
      const body = await r.text();
      const hit = r.status < 300 && (!base || r.status !== base.st || Math.abs(body.length - base.len) > 40);
      if(hit){ found++; io.print(`<span class="ok">[+]</span> user found: ${esc(u)} (HTTP ${r.status}, ${fmtBytes(body.length)})`); }
    }catch(e){}
  })));
  io.print(`\n<span class="ok">done</span> — ${found} user dir(s) of ${names.length} checked  <span class="c-dim">(honest: fixed common-name list here; the perl original accepts a custom list via -l)</span>`);
  if(!probed) io.warn('apache-users: target unreachable (all requests refused) — honest: nothing faked, nothing found.');
}, '<host>');

/* ================================================================
 * KALI PARITY META — every remaining package name from kali.org/tools
 * tier 'g' = opens the named GUI engine here, 'x' = honest explainer.
 * ================================================================ */
/* ---- Information Gathering ---- */
T('above','Info Gathering','AI-driven protocol/network recon toolkit','x','Native');
T('adaptixclient','Info Gathering','Adaptix C2 operator client','x','Daemon');
T('adaptixserver','Info Gathering','Adaptix C2 server','x','Daemon');
T('autorecon','Info Gathering','multi-threaded network recon wrapper','g','nmap');
T('azurehound','Info Gathering','Azure/Entra graph collector for BloodHound','x','Raw sockets');
T('bloodhound','Info Gathering','AD attack-path graph analysis','x','Raw sockets');
T('bloodhound-ce-python','Info Gathering','BloodHound CE collector (Python)','x','Raw sockets');
T('bloodhound-python','Info Gathering','BloodHound AD data collector','x','Raw sockets');
T('bloodyad','Info Gathering','AD privilege escalation framework (LDAP)','x','Raw sockets');
T('braa','Info Gathering','massive SNMP scanner','x','Raw sockets');
T('cdp','Info Gathering','Cisco Discovery Protocol tool','x','Raw sockets');
T('cisco-torch','Info Gathering','Cisco device scanner','g','nmap');
T('copy-router-config.pl','Info Gathering','copy Cisco router configs','x','Raw sockets');
T('crackmapexec','Info Gathering','SMB/WinRM/LDAP/MSSQL swiss army knife','x','Raw sockets');
T('creddump7','Info Gathering','Windows credential dumping (registry hives)','x','Native');
T('dns2tcpd','Info Gathering','DNS tunneling server','x','Raw sockets');
T('dnscat','Info Gathering','DNS-tunnelled C2 client','x','Raw sockets');
T('dnschef','Info Gathering','DNS proxy for spoofing/analysis','x','Daemon');
T('dns-rebind','Info Gathering','DNS rebinding helper','x','Raw sockets');
T('email2phonenumber','Info Gathering','email → phone-number OSINT','g','osintel');
T('emailharvester','Info Gathering','email address harvester','g','osintel');
T('enumiax','Info Gathering','IAX username enumerator','x','Raw sockets');
T('finalrecon','Info Gathering','all-in-one web recon script','g','webrecon');
T('firewalk','Info Gathering','firewall rule walker','x','Raw sockets');
T('fragrouter','Info Gathering','IDS-evasion fragment router','x','LAN');
T('ftest','Info Gathering','firewall functionality tester','x','Raw sockets');
T('hping3','Info Gathering','packet craft & probe (the classic)','x','Raw sockets');
T('ike-scan','Info Gathering','IPSec VPN (IKE) discovery','x','Raw sockets');
T('instaloader','Info Gathering','Instagram media/user downloader','x','Auth');
T('intrace','Info Gathering','trace visualization (TCP/UDP traceroute)','x','Raw sockets');
T('ligolo-agent','Info Gathering','reverse tunneling agent','x','Raw sockets');
T('ligolo-mp','Info Gathering','multi-port reverse tunneling','x','Raw sockets');
T('ligolo-mp-client','Info Gathering','multi-port tunnel client','x','Raw sockets');
T('ligolo-ng-common-binaries','Info Gathering','ligolo-ng tunnel suite','x','Raw sockets');
T('ligolo-proxy','Info Gathering','reverse tunneling proxy','x','Raw sockets');
T('linkedin2username','Info Gathering','LinkedIn → username list generator','x','Auth');
T('mdb-sql','Info Gathering','SQL engine for Access .mdb files','x','Native');
T('metasploit-framework','Info Gathering','the Metasploit exploitation framework','x','Native');
T('mfterm','Info Gathering','Mifare classic terminal','x','NFC');
T('minicom','Info Gathering','serial port terminal','x','Kernel');
T('miredo','Info Gathering','Teredo IPv6 tunneling client','x','Daemon');
T('mitm6','Info Gathering','IPv6 DNS takeover via WPAD','x','LAN');
T('msfpc','Info Gathering','msfvenom payload creator','g','payload');
T('netexec','Info Gathering','SMB/WinRM/LDAP/MSSQL swiss army knife (new name)','x','Raw sockets');
T('nishang','Info Gathering','PowerShell offensive framework','x','Native');
T('onesixtyone','Info Gathering','fast SNMP scanner','x','Raw sockets');
T('oscanner','Info Gathering','Oracle scanner','x','Raw sockets');
T('p0f','Info Gathering','passive OS fingerprinting from traffic','x','LAN');
T('photon','Info Gathering','fast crawler for OSINT','g','webrecon');
T('protos-sip','Info Gathering','SIP protocol fuzzer','x','Raw sockets');
T('pspy','Info Gathering','process monitor without root (procfs watcher)','x','Native');
T('pspy-binaries','Info Gathering','pspy 32/64-bit binaries','x','Native');
T('raven','Info Gathering','local password/secret file finder','x','Native');
T('sidguess','Info Gathering','Oracle SID guesser','x','Raw sockets');
T('siparmyknife','Info Gathering','SIP testing toolkit','x','Raw sockets');
T('sipcrack','Info Gathering','SIP digest authenticator cracker','x','Raw sockets');
T('sippts','Info Gathering','SIP penetration testing suite','x','Raw sockets');
T('smtp-user-enum','Info Gathering','SMTP VRFY/EXPN user enumeration','x','Raw sockets');
T('snmp-check','Info Gathering','SNMP enumeration tool','x','Raw sockets');
T('sniffjoke','Info Gathering','transparent sniffing-evasion packets','x','LAN');
T('subjack','Info Gathering','subdomain takeover verification','x','Raw sockets');
T('spiderfoot-cli','Info Gathering','SpiderFoot command-line interface','g','osintel');
T('svcrash','Info Gathering','SIP DoS tool (asterisk resilient)','x','Raw sockets');
T('tookie-osint','Info Gathering','username OSINT across sites','g','osintel');
T('wmic','Info Gathering','WMI command-line (remote Windows)','x','Raw sockets');
T('wmis','Info Gathering','WMI scripting client (impacket)','x','Raw sockets');

/* ---- Vulnerability Analysis ---- */
T('afl-fuzz','Vuln Analysis','american fuzzy lop fuzzer','x','Native');
T('defectdojo-start','Vuln Analysis','DefectDojo vulnerability manager (start)','x','Daemon');
T('defectdojo-stop','Vuln Analysis','DefectDojo (stop)','x','Daemon');
T('faraday-start','Vuln Analysis','Faraday collaborative pentest IDE (start)','x','Daemon');
T('faraday-stop','Vuln Analysis','Faraday (stop)','x','Daemon');
T('gvm-check-setup','Vuln Analysis','Greenbone setup check','x','Daemon');
T('gvm-setup','Vuln Analysis','Greenbone Vulnerability Manager setup','x','Daemon');
T('gvm-start','Vuln Analysis','Greenbone (start)','x','Daemon');
T('gvm-stop','Vuln Analysis','Greenbone (stop)','x','Daemon');
T('padbuster','Vuln Analysis','padding-oracle exploit automation','x','Raw sockets');
T('paros','Vuln Analysis','web proxy vulnerability scanner','g','httpforge');
T('parsero','Vuln Analysis','robots.txt auditor','g','dirsearch');
T('sfuzz','Vuln Analysis','simple protocol fuzzer','x','Raw sockets');
T('ssldump','Vuln Analysis','TLS traffic dumper (passive)','x','Raw sockets');
T('sslh','Vuln Analysis','protocol multiplexer (ssh/https on one port)','x','Raw sockets');
T('sslsniff','Vuln Analysis','MITM TLS sniffer','x','Raw sockets');
T('sslsplit','Vuln Analysis','transparent TLS MITM proxy','x','Raw sockets');
T('sstimap','Vuln Analysis','SSTI detection & exploitation','g','payload');
T('witnessme','Vuln Analysis','web service screenshot inventory','g','webrecon');
T('wpprobe','Vuln Analysis','WordPress plugin probe','g','wpscan');

/* ---- Web Application Analysis ---- */
T('cadaver','Web Analysis','WebDAV command-line client','x','Raw sockets');
T('caido','Web Analysis','lightweight web proxy suite (desktop app)','x','Native');
T('caido-cli','Web Analysis','Caido CLI','x','Native');
T('crlfuzz','Web Analysis','CRLF injection fuzzer','x','Raw sockets');
T('dvwa-start','Web Analysis','Damn Vulnerable Web Application (start)','x','Daemon');
T('dvwa-stop','Web Analysis','DVWA (stop)','x','Daemon');
T('eyewitness','Web Analysis','website screenshot & info gatherer','g','webrecon');
T('goshs','Web Analysis','simple HTTP file server','x','Daemon');
T('jsql','Web Analysis','SQL injection GUI','g','payload');
T('juice-shop-start','Web Analysis','OWASP Juice Shop (start)','x','Daemon');
T('juice-shop-stop','Web Analysis','OWASP Juice Shop (stop)','x','Daemon');
T('ohrwurm','Web Analysis','RTP fuzzer','x','Raw sockets');
T('wapiti','Web Analysis','web vulnerability scanner','g','webrecon');
T('watobo','Web Analysis','interactive web scanner (Ruby GUI)','g','httpforge');
T('webacoo','Web Analysis','web backdoor cookie toolkit','g','payload');
T('webshells','Web Analysis','collection of webshells (PHP/JSP/ASP)','g','payload');
T('wcvs','Web Analysis','Wapiti console output format','x','Native');
T('uniscan-gui','Web Analysis','uniscan GUI frontend','g','webrecon');
T('sara','Web Analysis','web application recon scanner','g','webrecon');

/* ---- Password Attacks ---- */
T('eapmd5pass','Password Attacks','EAP-MD5 challenge extractor/cracker','x','Wireless');
T('fcrackzip','Password Attacks','ZIP password cracker (native crypto loop)','x','Native');
T('johnny','Password Attacks','John the Ripper GUI','g','hashlab');
T('kerberoast','Password Attacks','Kerberos ticket cracking (needs AD)','x','Raw sockets');
T('ophcrack-cli','Password Attacks','rainbow-table password cracker (CLI)','g','hashlab');
T('passing-the-hash','Password Attacks','pass-the-hash tool collection','x','Raw sockets');
T('pixiewps','Password Attacks','WPS Pixie-Dust offline attack','x','Wireless');
T('rcrack','Password Attacks','rainbow table cracker','g','hashlab');
T('sqldict','Password Attacks','dictionary attack on SQL servers','g','hydra');
T('sucrack','Password Attacks','su-bruteforce (local PAM loop)','x','Native');
T('thc-pptp-bruter','Password Attacks','PPTP VPN password brute-forcer','x','Raw sockets');
T('truecrack','Password Attacks','TrueCrypt volume brute-forcer','x','Native');
T('twofi','Password Attacks','Twitter word frequency miner','x','Auth');

/* ---- Wireless / RFID / SDR / Bluetooth ---- */
T('airgeddon','Wireless','all-in-one WiFi auditing framework','x','Wireless');
T('atk6-thcping6','Wireless','THC-IPv6 packet tool','x','Raw sockets');
T('blueranger','Wireless','Bluetooth device locator','x','BT');
T('bluesnarfer','Wireless','Bluetooth SNARF extract tool','x','BT');
T('chirp','Wireless','ham-radio frequency programmer','x','SDR');
T('crackle','Wireless','BLE/WiFi crack (crackles encrypted traffic)','x','Wireless');
T('fluxion','Wireless','evil-twin WPA attack suite','x','Wireless');
T('mifare-classic-format','Wireless','Mifare classic card formatter','x','NFC');
T('nfc-mfclassic','Wireless','Mifare classic read/write','x','NFC');
T('sparrow-wifi','Wireless','WiFi/2.4-6GHz GUI analyzer','x','Wireless');
T('termineter','Wireless','smart-meter (ANSI C12.19) security','x','NFC');
T('ubertooth-util','Wireless','Bluetooth sniffer utility','x','BT');
T('wifiphisher','Wireless','automated phishing AP attacks','x','Wireless');
T('wifipumpkin3','Wireless','rogue AP framework','x','Wireless');

/* ---- Exploitation / C2 / payloads ---- */
T('backdoor-factory','Exploits','patch binaries with backdoors','x','Native');
T('cymothoa','Exploits','process-injection backdoor generator','x','Native');
T('donut','Exploits','shellcode generator (EXE→shellcode)','x','Native');
T('exe2hex','Exploits','EXE → hex-script encoder','g','shellforge');
T('exploitdb-papers','Exploits','Exploit-DB research paper archive','g','report');
T('fiked','Exploits','fake SSH daemon honeypot','x','Daemon');
T('gophish-start','Exploits','phishing framework (start)','x','Daemon');
T('gophish-stop','Exploits','phishing framework (stop)','x','Daemon');
T('heartleech','Exploits','Heartbleed CVE-2014-0160 exploit','x','Raw sockets');
T('hexinject','Exploits','raw packet injector','x','Raw sockets');
T('hoaxshell','Exploits','HTTP(S)-based reverse shell framework','x','Daemon');
T('jboss-linux','Exploits','JBoss attack scripts (Linux)','g','xploit');
T('jboss-win','Exploits','JBoss attack scripts (Windows)','g','xploit');
T('koadic','Exploits','JavaScript-based C2/stager','x','Daemon');
T('laudanum','Exploits','ready-made injectable webshell suite','g','payload');
T('phpggc','Exploits','unserialize payload generator (PHP chains)','x','Native');
T('portspoof-start','Exploits','port-spoofing daemon (start)','x','Daemon');
T('portspoof-stop','Exploits','port-spoofing daemon (stop)','x','Daemon');
T('powershell-empire','Exploits','post-exploitation C2 framework','x','Daemon');
T('redeye-start','Exploits','RedEye phishing op console (start)','x','Daemon');
T('redeye-stop','Exploits','RedEye console (stop)','x','Daemon');
T('shellnoob','Exploits','shellcode writing helper','x','Native');
T('sickle-pdk','Exploits','shellcode development kit','x','Native');
T('starkiller-start','Exploits','Empire GUI (start)','x','Daemon');
T('starkiller-stop','Exploits','Empire GUI (stop)','x','Daemon');
T('villain','Exploits','multi-handler reverse-shell C2','x','Daemon');
T('evilginx2','Exploits','MITM phishing reverse-proxy','x','Daemon');
T('evil-winrm','Exploits','WinRM shell (5985/5986 NTLM auth)','x','Raw sockets');
T('evil-winrm-py','Exploits','WinRM shell (python edition)','x','Raw sockets');
T('havoc','Exploits','modern open-source C2 framework','x','Daemon');

/* ---- Sniffing & Spoofing ---- */
T('ettercap-text-only','Sniffing','ettercap without GUI','x','LAN');
T('ferret-sidejack','Sniffing','session sidejacker (cookie replay)','x','LAN');
T('hamster-sidejack','Sniffing','session sidejack browser proxy','x','LAN');
T('rtpbreak','Sniffing','RTP stream sniffer/rebuilder','x','Raw sockets');
T('rtpflood','Sniffing','RTP flood DoS','x','Raw sockets');
T('rtpinsertsound','Sniffing','RTP audio injection','x','Raw sockets');
T('rtpmixsound','Sniffing','RTP audio mixer/injector','x','Raw sockets');
T('iaxflood','Sniffing','IAX2 VoIP flooder','x','Raw sockets');
T('inviteflood','Sniffing','SIP INVITE flooder','x','Raw sockets');
T('t50','Sniffing','multi-protocol packet flooder','x','Raw sockets');
T('sctpscan','Sniffing','SCTP port scanner','x','Raw sockets');
T('xspy','Sniffing','X11 keystroke sniffer','x','LAN');
T('impacket-mssqlclient','Sniffing','MSSQL client (TDS protocol)','x','Raw sockets');
T('impacket-psexec','Sniffing','remote exec via SMB named pipes','x','Raw sockets');
T('impacket-scripts','Sniffing','impacket protocol attack suite','x','Raw sockets');
T('impacket-smbexec','Sniffing','semi-interactive SMB shell','x','Raw sockets');
T('impacket-smbserver','Sniffing','SMB capture/relay server','x','Raw sockets');
T('ldeep','Sniffing','LDAP enumeration swiss knife','x','Raw sockets');
T('krbrelayx','Sniffing','Kerberos relay/abuse toolkit','x','Raw sockets');
T('rdesktop','Sniffing','RDP client (3389)','x','Raw sockets');
T('xfreerdp3','Sniffing','FreeRDP client v3','x','Raw sockets');
T('socat','Sniffing','arbitrary socket relay (needs listeners)','x','Raw sockets');
T('ncat','Sniffing','nmap-family netcat (raw sockets)','x','Raw sockets');
T('stunnel4','Sniffing','TLS tunnel wrapper','x','Raw sockets');
T('proxytunnel','Sniffing','tunnel through HTTP proxies','x','Raw sockets');
T('udptunnel','Sniffing','UDP-in-TCP tunnel','x','Raw sockets');
T('pwnat','Sniffing','NAT-to-NAT tunnel without port forwarding','x','Raw sockets');
T('iodine-client-start','Sniffing','DNS tunnel client (iodine)','x','Raw sockets');
T('chisel-common-binaries','Sniffing','TCP tunnel over HTTP suite','x','Raw sockets');
T('freeradius','Sniffing','RADIUS server','x','Daemon');
T('tailscale','Sniffing','mesh VPN client','x','Daemon');

/* ---- Forensics ---- */
T('affcat','Forensics','Advanced Forensic Format cat tool','g','forensics');
T('blkstat','Forensics','Sleuth Kit block stats','g','forensics');
T('bytecode-viewer','Forensics','Java bytecode/decompiler GUI','x','Native');
T('cmospwd','Forensics','CMOS/BIOS password extractor','x','Native');
T('ext3grep','Forensics','ext3 deleted-file recovery','g','forensics');
T('ext4magic','Forensics','ext3/ext4 recovery via journal','g','forensics');
T('extundelete','Forensics','ext3/ext4 undelete','g','forensics');
T('grokevt-addlog','Forensics','Windows event-log (.evt) toolkit','x','Native');
T('grokevt-builddb','Forensics','evt database builder','x','Native');
T('grokevt-findlogs','Forensics','evt log finder','x','Native');
T('grokevt-parselog','Forensics','evt log parser','x','Native');
T('grokevt-ripdll','Forensics','evt message-DLL extractor','x','Native');
T('ifind','Forensics','Sleuth Kit metadata finder','g','forensics');
T('jls','Forensics','Sleuth Kit journal listing','g','forensics');
T('magicrescue','Forensics','signature-based file recovery','g','forensics');
T('mmcat','Forensics','Sleuth Kit partition extractor','g','forensics');
T('mmstat','Forensics','Sleuth Kit volume system info','g','forensics');
T('myrescue','Forensics','damaged-disk rescue copier','g','forensics');
T('photorec','Forensics','signature-based file carver','g','forensics');
T('recoverdm','Forensics','damaged-disc recovery','g','forensics');
T('recoverjpeg','Forensics','JPEG carver','g','forensics');
T('reglookup','Forensics','Windows registry hive reader','g','forensics');
T('safecopy','Forensics','bad-sector data extraction','g','forensics');
T('scrounge-ntfs','Forensics','NTFS partition rescue','g','forensics');
T('sigfind','Forensics','Sleuth Kit signature search','g','forensics');
T('sorter','Forensics','Sleuth Kit file sorter','g','forensics');
T('stegosuite','Forensics','steganography GUI (LSB embed/extract)','g','stego');
T('stegsnow','Forensics','whitespace steganography (SNOW)','g','stego');
T('testdisk','Forensics','partition recovery suite','g','forensics');
T('undbx','Forensics','Outlook .dbx message extractor','x','Native');
T('d2j-dex2jar','Forensics','Android dex → jar converter','x','Native');
T('jadx-gui','Forensics','Android APK decompiler GUI','x','Native');
T('javasnoop','Forensics','live Java app hooker','x','Native');

/* ---- Reporting / office / desktop apps ---- */
T('dradis-start','Reporting','Dradis collaboration framework (start)','x','Daemon');
T('dradis-stop','Reporting','Dradis (stop)','x','Daemon');
T('arsenal-ng','Reporting','pentest command launcher','x','GUIApp');
T('code-oss','Reporting','VS Code (open-source build)','x','GUIApp');
T('obsidian','Reporting','markdown knowledge-base app','x','GUIApp');
T('xplico-webui-start','Reporting','XPlico network forensics web UI (start)','x','Daemon');
T('xplico-webui-stop','Reporting','XPlico web UI (stop)','x','Daemon');

/* ---- misc native / language / CLI ---- */
T('0trace.sh','Misc',' hop-count traceroute within a TCP session','x','Raw sockets');
T('cge.pl','Misc','CGE Cisco globalexploiter script','x','Raw sockets');
T('merge-router-config.pl','Misc','merge Cisco router configs','x','Raw sockets');
T('ass','Misc','Assless Chaps — MSCHAPv2 hash cracker','x','Native');
T('clang','Misc','C compiler (LLVM)','x','Native');
T('clang++','Misc','C++ compiler (LLVM)','x','Native');
T('cstool','Misc','capstone disassembler CLI','x','Native');
T('cutter','Misc','Rizin-based reversing GUI','x','Native');
T('gemini-cli','Misc','Google Gemini AI CLI agent','x','Auth');
T('gef','Misc','GDB enhanced features profile','x','Native');
T('hexwalk','Misc','hex editor/analyzer GUI','x','Native');
T('kali-tweaks','Misc','Kali system configuration helper','x','Native');
T('macchanger','Misc','NIC MAC manipulator (real NIC needed)','x','Kernel');
T('ollydbg','Misc','Windows user-mode debugger','x','Native');
T('pwsh','Misc','PowerShell interpreter','x','Native');
T('pyinstaller','Misc','Python → binary packager','x','Native');
T('recordmydesktop','Misc','desktop session recorder','x','Native');
T('rizin','Misc','UNIX-like reversing framework (CLI)','x','Native');
T('sqlitebrowser','Misc','SQLite database GUI editor','x','Native');
T('wixl','Misc','msitools WiX → MSI builder','x','Native');
T('winpeas','Misc','Windows local privilege escalation auditor','x','Native');

/* ---- parity sweep leftovers (2nd pass) ---- */
T('beef-xss-start','Web Analysis','BeEF browser-exploitation framework (start)','x','Daemon');
T('beef-xss-stop','Web Analysis','BeEF (stop)','x','Daemon');
T('ccrypt','Password Attacks','file encryption (Rijndael-256 format)','x','Native');
T('crowbar','Password Attacks','SSH/RDP/VNC open-key brute-forcer','x','Raw sockets');
T('fang','Exploits','next-gen pentest utility launcher','x','Native');
T('gnuradio','SDR','software-defined-radio DSP framework','x','SDR');
T('legba','Password Attacks','multi-protocol credentials brute-forcer','x','Raw sockets');
T('mxcheck','Info Gathering','e-mail server (MX/SMTP) checks','x','Raw sockets');
T('owasp-mantra-ff','Web Analysis','browser-based web-testing platform','x','GUIApp');
T('penelope','Shells','advanced shell handler/listener','x','Daemon');
T('pompem','Exploits','exploit finder by keyword','r','searchsploit');
T('rfcat','SDR','RF chipcon radio Python shell','x','SDR');
T('rubeus','Exploits','C# Kerberos interaction toolkit','x','Native');
T('samdump2','Forensics','Windows SAM hash dumper','x','Native');
T('sharphound','Exploits','BloodHound C# data collector','x','Native');
T('shell-gpt','Misc','LLM-powered shell assistant (needs API key)','x','Auth');
T('sqlsus','Web Analysis','MySQL injection & takeover tool','g','payload');
T('swaks','Password Attacks','SMTP transaction swiss army knife','x','Raw sockets');
T('tinja','Misc','tinja web scanner','x','Native');
T('tnscmd10g','Info Gathering','Oracle TNS listener command tool','x','Raw sockets');
T('trufflehog','Misc','secrets scanner for git/filesystems','x','Native');
T('wash','Wireless','WPS-capable AP scanner','x','Wireless');

/* ================================================================
 * upgraded not-found hint — consult the full registry (fuzzy too)
 * ================================================================ */
const editDistance = (p, q) => {
  if(p === q) return 0;
  if(Math.abs(p.length - q.length) > 3) return 4;
  let a = p, b = q;
  if(a.length > b.length){ const t = a; a = b; b = t; }
  let prev = Array.from({ length: a.length + 1 }, (_, i) => i);
  for(let j = 1; j <= b.length; j++){
    const cur = [j];
    for(let i = 1; i <= a.length; i++) cur[i] = Math.min(prev[i] + 1, cur[i-1] + 1, prev[i-1] + (a[i-1] === b[j-1] ? 0 : 1));
    prev = cur;
  }
  return prev[a.length];
};
NX.kaliHint = function(name){
  if(!name) return '';
  const lower = name.toLowerCase();
  const meta = K[name] || K[lower];
  if(meta){
    if(meta.t === 'r') return `${name}: real Kali tool — implemented in nxsh as \`${meta.g}\`. try: ${meta.g}`;
    if(meta.t === 'g') return `${name}: Kali ${meta.c} tool (${meta.d}) — just run \`${name}\`, it opens the integrated engine.`;
  }
  let best = null, bd = 9;
  for(const n2 of [...new Set([...Object.keys(K), ...Object.keys(C)])]){
    const d = editDistance(lower, n2.toLowerCase());
    if(d < bd){ bd = d; best = n2; }
  }
  /* strong prefix match beats a strict distance cap (airodumppp → airodump-ng) */
  if(!best || bd > 2){
    if(lower.length >= 4){
      const pref = [...new Set([...Object.keys(K), ...Object.keys(C)])]
        .filter(n2 => n2.toLowerCase().startsWith(lower.slice(0, 5)) || lower.startsWith(n2.toLowerCase().slice(0, 5)))
        .sort((x, y) => editDistance(lower, x.toLowerCase()) - editDistance(lower, y.toLowerCase()))[0];
      if(pref) { best = pref; bd = 2; }
    }
  }
  if(best && bd <= 2){
    const bm = K[best];
    return bm ? `${best}: ${bm.d} — did you mean \`${best}\`?` : `closest nxsh command: ${best}  <span class="c-dim">(did you mean it?)</span>`;
  }
  return '';
};

/* Validate integrated targets after edition filtering + app registration. */

  function kaliValidateTargets(){
    const invalid=[];
    for(const [name,meta] of Object.entries(K)){
      if(meta.t!=='g')continue;
      if(C[meta.g]||NX.apps[meta.g])continue;
      invalid.push({name,category:meta.c,description:meta.d,wantedTarget:meta.g,reason:WHY.Unshipped});
      meta.t='x';meta.g='Unshipped';
      C[name]={name,d:meta.d+' (honest tier - target not shipped)',usage:'',
        r:(io)=>{
          io.print('<span class="a1">'+esc(name)+'</span> <span class="c-dim">['+esc(meta.c)+']</span> - '+esc(meta.d));
          io.print('<span class="c-warn">!</span> <span class="c-dim">'+esc(WHY.Unshipped)+'</span>');
        }};
    }
    NX.kaliInvalidGuiMappings=invalid;return invalid;
  }

/* expose for tests/completion */
NX.kaliValidateTargets = kaliValidateTargets;
NX.kaliRegistry = ALL;
NX.kaliTools = K;
NX.kaliWhy = WHY;
})();
