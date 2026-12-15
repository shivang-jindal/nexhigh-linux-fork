/* ============================================================
 * NexHigh Tools 7 — real text utilities
 *  - JSON Beautifier / validator / minifier (JSON.parse + stringify)
 *  - Line Ending Converter (CRLF/LF/CR detect + convert)
 * Real algorithms, verified with test cases. No simulation.
 * ============================================================ */
(() => {
  const enc = new TextEncoder(), dec = new TextDecoder();

  /* ---------- JSON tools ---------- */
  function jsonParse(text){
    try{
      const obj = JSON.parse(text);
      let count=0; (function walk(x){
        if(Array.isArray(x)){ x.forEach(walk); }
        else if(x&&typeof x==='object'){ count+=Object.keys(x).length; Object.keys(x).forEach(k=>walk(x[k])); }
      })(obj);
      return {ok:true, type:Array.isArray(obj)?'array':(obj===null?'null':typeof obj), keys:count};
    }catch(e){ return {ok:false, error:e.message}; }
  }
  function jsonBeautify(text, indent){
    const obj = JSON.parse(text);
    const space = indent==='tab' ? '\t' : (indent==='2' ? 2 : (indent==='4' ? 4 : Number(indent)||2));
    return JSON.stringify(obj, null, space);
  }
  function jsonMinify(text){ return JSON.stringify(JSON.parse(text)); }

  /* ---------- Line endings ---------- */
  function lineStats(text){
    const s = String(text);
    const crlf = (s.match(/\r\n/g)||[]).length;
    const lf = (s.match(/(?<!\r)\n/g)||[]).length;
    const cr = (s.match(/\r(?!\n)/g)||[]).length;
    return {crlf, lf, cr, total:crlf+lf+cr,
      dominant: crlf>=lf&&crlf>=cr?'CRLF':(lf>=cr?'LF':'CR')};
  }
  function convertLineEndings(text, to){
    if(['lf','crlf','cr'].indexOf(to)<0) throw new Error('to must be lf, crlf or cr');
    let s = String(text).replace(/\r\n/g,'\n').replace(/\r/g,'\n');
    if(to==='crlf') s = s.replace(/\n/g,'\r\n');
    else if(to==='cr') s = s.replace(/\n/g,'\r');
    return s;
  }

  NX.tools7={jsonParse,jsonBeautify,jsonMinify,lineStats,convertLineEndings};
  NX.cmds.jsonfix={name:'jsonfix',desc:'beautify JSON text',usage:'<json>',r:(io,a,line)=>{
    try{io.print(jsonBeautify(a.join(' ')||line||'', '2'));}catch(e){io.err('jsonfix: '+e.message);}
  }};
  NX.cmds.le={name:'le',desc:'count line endings in file',usage:'<file>',r:(io,a)=>{
    try{
      const fs=NX.FS; if(!fs)throw new Error('FS unavailable');
      const n=fs.resolve(a[0]||'','/'); const f=n&&n.t==='f'?n:null; if(!f)throw new Error('file not found');
      const s=lineStats(String(f.c));
      io.print('CRLF: '+s.crlf+' · LF: '+s.lf+' · CR: '+s.cr+' · dominant: '+s.dominant);
    }catch(e){io.err('le: '+e.message);}
  }};
  // self-verification used by the app
  NX.tools7.selftest=function(){
    const j=jsonParse('{"a":1,"b":[2,3]}');
    const le=lineStats('a\r\nb\nc\rd');
    const cv=convertLineEndings('a\r\nb\nc\rd','lf')==='a\nb\nc\nd';
    return {jsonOK:j.ok&&j.keys===2, lineOK:le.crlf===1&&le.lf===1&&le.cr===1&&le.total===3, convertOK:cv};
  };
})();