/* ============================================================
 * APP: Diff Studio — REAL line diff via LCS dynamic programming
 * ============================================================ */
(() => {
  function diffLines(A,B){
    const n=A.length,m=B.length;
    const dp=new Uint16Array((n+1)*(m+1));
    const at=(i,j)=>dp[i*(m+1)+j];
    for(let i=n-1;i>=0;i--) for(let j=m-1;j>=0;j--)
      dp[i*(m+1)+j] = A[i]===B[j] ? at(i+1,j+1)+1 : Math.max(at(i+1,j),at(i,j+1));
    const out=[]; let i=0,j=0;
    while(i<n && j<m){
      if(A[i]===B[j]){ out.push({t:' ',v:A[i]}); i++; j++; }
      else if(at(i+1,j)>=at(i,j+1)){ out.push({t:'-',v:A[i]}); i++; }
      else { out.push({t:'+',v:B[j]}); j++; }
    }
    while(i<n){ out.push({t:'-',v:A[i++]}); }
    while(j<m){ out.push({t:'+',v:B[j++]}); }
    return out;
  }

  function mountDiff(body){
    const a=el('textarea',{rows:8,placeholder:'original text'});
    const b=el('textarea',{rows:8,placeholder:'modified text'});
    a.value='alpha\nbeta\ngamma\ndelta';
    b.value='alpha\nbeta-prime\ngamma\nepsilon\nzeta';
    const out=el('div',{class:'console',style:'min-height:180px;max-height:100%;overflow:auto'});
    const stats=el('div',{class:'dim',style:'font-size:11px'});
    const swap=el('button',{class:'btn sm'},'⇄ Swap');
    const run=el('button',{class:'btn primary sm'},'Compare');
    const unified=el('input',{type:'checkbox'}); unified.checked=true;

    function render(){
      out.innerHTML='';
      const A=a.value.split('\n'), B=b.value.split('\n');
      if(A.length>1500||B.length>1500){ stats.textContent='cap: 1500 lines per side'; return; }
      const d=diffLines(A,B);
      let add=0,del=0;
      d.forEach(function(x){
        const cls = x.t==='+'?'ok':x.t==='-'?'err':'dim';
        const pre = x.t==='+'?'+ ':x.t==='-'?'- ':'  ';
        out.appendChild(el('div',{class:cls,style:'font-family:var(--mono);font-size:12px;white-space:pre-wrap'},
          esc(pre+x.v)));
        if(x.t==='+') add++; if(x.t==='-') del++;
      });
      stats.textContent = d.length+' lines compared · '+add+' added · '+del+' removed · LCS algorithm';
    }
    run.addEventListener('click',render);
    swap.addEventListener('click',()=>{ const t=a.value;a.value=b.value;b.value=t;render(); });
    a.addEventListener('input',render); b.addEventListener('input',render);

    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('div',{class:'row'},el('h3',{html:'🔀 Diff Studio'}),el('div',{class:'spacer'}),swap,run),
        el('div',{class:'dim',style:'font-size:11px;margin-bottom:8px'},
          'Real line-by-line diff using longest-common-subsequence dynamic programming — the same principle as GNU diff. Green = added, red = removed.')),
      el('div',{class:'grid2'},
        el('div',{class:'card'},el('label',{},'original'),a),
        el('div',{class:'card'},el('label',{},'modified'),b)),
      el('div',{class:'card'},stats,out)));
    render();
  }
  NX.apps.diffstudio = { name:'Diff Studio', icon:'🔀', cat:'Ops',
    desc:'real LCS line diff', mount:mountDiff };
})();
