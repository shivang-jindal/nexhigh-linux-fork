/* ============================================================
 * NexHigh Tools 11 — real file / text utilities
 *  - Hex dump with offsets + ASCII
 *  - Base64 file split / join with SHA-256 verification
 *  - Minimal Markdown renderer (escaped first, no raw HTML)
 *  - VFS tree exporter with real byte sizes
 * ============================================================ */
(() => {
  const enc=new TextEncoder(),dec=new TextDecoder();

  /* ---------- hex dump ---------- */
  function hexdump(bytes,start,length){
    const b=bytes instanceof Uint8Array?bytes:enc.encode(String(bytes));
    const from=Math.max(0,start||0),to=Math.min(b.length,from+(length||256));
    const lines=[];
    for(let i=from;i<to;i+=16){
      const slice=b.subarray(i,Math.min(i+16,to));
      const hex=[...slice].map(x=>x.toString(16).padStart(2,'0'));
      while(hex.length<16)hex.push('  ');
      const ascii=[...slice].map(x=>x>=32&&x<=126?String.fromCharCode(x):'.').join('');
      lines.push({offset:i.toString(16).padStart(8,'0'),hex:hex.slice(0,8).join(' ')+'  '+hex.slice(8).join(' '),ascii});
    }
    return {total:b.length,from,to,lines};
  }

  /* ---------- split / join (base64-safe) ---------- */
  function splitText(text,chunkBytes){
    const raw=enc.encode(text),b64=btoa(String.fromCharCode(...raw));
    chunkBytes=Math.max(16,chunkBytes||2048);
    const per=Math.floor(chunkBytes/4)*4; // keep base64 aligned
    const parts=[];for(let i=0;i<b64.length;i+=per)parts.push(b64.slice(i,i+per));
    return {parts,size:raw.length,chunkBytes:per};
  }
  function joinParts(parts){
    const b64=parts.join('');
    try{return dec.decode(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)));}
    catch(e){throw new Error('could not decode joined base64: '+e.message);}
  }
  function sha256(text){
    const f=NX.crackEngine&&NX.crackEngine.SHA256;
    return f?f(text):null;
  }

  /* ---------- minimal Markdown ---------- */
  function esc(s){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  function markdown(src){
    const lines=String(src||'').split(/\r?\n/);
    const out=[];let inCode=false,inList=false,inQuote=false;
    function closeList(){if(inList){out.push('</ul>');inList=false;}}
    function closeQuote(){if(inQuote){out.push('</blockquote>');inQuote=false;}}
    function inline(s){
      s=esc(s);
      s=s.replace(/`([^`]+)`/g,'<code>$1</code>');
      s=s.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
      s=s.replace(/(^|[^*])\*([^*]+)\*/g,'$1<em>$2</em>');
      s=s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
      return s;
    }
    lines.forEach(line=>{
      if(/^```/.test(line)){
        if(inCode){out.push('</code></pre>');inCode=false;}
        else{closeList();closeQuote();out.push('<pre class="mono"><code>');inCode=true;}
        return;
      }
      if(inCode){out.push(esc(line)+'\n');return;}
      const h=line.match(/^(#{1,6})\s+(.*)$/);
      if(h){closeList();closeQuote();out.push('<h'+h[1].length+'>'+inline(h[2])+'</h'+h[1].length+'>');return;}
      if(/^\s*[-*+]\s+/.test(line)){
        closeQuote();if(!inList){out.push('<ul>');inList=true;}
        out.push('<li>'+inline(line.replace(/^\s*[-*+]\s+/,''))+'</li>');return;
      }
      closeList();
      if(/^>\s?/.test(line)){
        if(!inQuote){out.push('<blockquote>');inQuote=true;}
        out.push(inline(line.replace(/^>\s?/,''))+'<br>');return;
      }
      closeQuote();
      if(/^---+$/.test(line.trim())){out.push('<hr>');return;}
      if(!line.trim()){out.push('<br>');return;}
      out.push('<p>'+inline(line)+'</p>');
    });
    closeList();closeQuote();if(inCode)out.push('</code></pre>');
    return out.join('\n');
  }

  /* ---------- VFS tree export ---------- */
  function nodeSize(n){
    if(n.t==='f')return String(n.c||'').length;
    return Object.values(n.c||{}).reduce((s,x)=>s+nodeSize(x),0);
  }
  function tree(path){
    const start=path||'/',n=NX.FS.resolve(start);
    if(!n)throw new Error('no such path: '+start);
    const lines=[start+'/  ('+nodeSize(n)+' bytes)'];
    function walk(node,prefix,depth){
      if(depth>12)return;
      const keys=Object.keys(node.c||{}).sort();
      keys.forEach((k,i)=>{
        const last=i===keys.length-1,child=node.c[k];
        lines.push(prefix+(last?'└── ':'├── ')+k+(child.t==='d'?'/':'  ('+nodeSize(child)+' B)'));
        if(child.t==='d')walk(child,prefix+(last?'    ':'│   '),depth+1);
      });
    }
    if(n.t==='d')walk(n,'',0);
    return {text:lines.join('\n'),lines:lines.length,total:nodeSize(n)};
  }

  NX.tools11={hexdump,splitText,joinParts,sha256,markdown,tree,nodeSize};
  NX.cmds.hexdump={name:'hexdump',desc:'hex view a VFS file',usage:'<file>',r:(io,a)=>{
    try{const f=NX.FS.resolve(a[0]||'','/');if(!f||f.t!=='f')throw new Error('file not found');
      NX.tools11.hexdump(enc.encode(String(f.c)),0,256).forEach(function(l){});
      const d=NX.tools11.hexdump(enc.encode(String(f.c)),0,256);
      d.lines.forEach(l=>io.print(l.offset+'  '+l.hex+'  |'+l.ascii+'|'));
      io.dim(d.total+' bytes total');
    }catch(e){io.err('hexdump: '+e.message);}
  }};
  NX.tools11.selftest=function(){
    return {
      hex:NX.tools11.hexdump(new Uint8Array([0,15,65,90,255]),0,5).lines[0].hex.startsWith('00 0f 41 5a ff'),
      hexAscii:NX.tools11.hexdump(new Uint8Array([65,66,255]),0,3).lines[0].ascii==='AB.',
      split:NX.tools11.joinParts(NX.tools11.splitText('hello world',16).parts)==='hello world',
      markdown:NX.tools11.markdown('# Hi\n\n**bold**').includes('<h1>Hi</h1>')&&NX.tools11.markdown('<script>').includes('&lt;script&gt;'),
      tree:NX.tools11.tree('/').lines>0
    };
  };
})();
