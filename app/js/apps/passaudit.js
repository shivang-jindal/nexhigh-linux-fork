/* ============================================================
 * APP: Password Auditor — REAL offline strength estimation
 * Pattern detection + Shannon-style entropy + crack-time estimates
 * across stated attacker tiers. All local, nothing uploaded.
 * ============================================================ */
(() => {
  const COMMON=['password','passw0rd','admin','letmein','welcome','qwerty','iloveyou','monkey',
    'dragon','football','baseball','trustno1','master','shadow','superman','sunshine','princess',
    'abc123','123456','password1','p@ssw0rd','secret','changeme','ninja','mustang'];
  const KEYS=['qwertyuiop','asdfghjkl','zxcvbnm','1qaz2wsx','qazwsx','qwerty123'];

  function analyze(pw){
    const len=pw.length;
    const cls={lower:/[a-z]/.test(pw), upper:/[A-Z]/.test(pw), digit:/[0-9]/.test(pw), symbol:/[^A-Za-z0-9]/.test(pw)};
    const pool=(cls.lower?26:0)+(cls.upper?26:0)+(cls.digit?10:0)+(cls.symbol?33:0);
    let entropy = len*Math.log2(pool||2);
    const found=[];
    function penalty(name, amount){ found.push({name, amount}); entropy-=amount; }

    if(len<8) penalty('very short password', (8-len)*4);
    if(/(.)\1{2,}/.test(pw)) penalty('repeated characters (e.g. aaa)', 8);
    if(/0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|defg|efgh/i.test(pw)) penalty('sequential characters', 6);
    const lower=pw.toLowerCase();
    COMMON.forEach(function(w){ if(lower.indexOf(w)>=0) penalty('common word "'+w+'"', Math.min(14, w.length*2)); });
    KEYS.forEach(function(w){ if(lower.indexOf(w)>=0) penalty('keyboard walk "'+w+'"', 10); });
    if(/19\d{2}|20\d{2}/.test(pw)) penalty('year pattern', 5);
    if(/\d{2}[-/]\d{2}[-/]\d{2,4}/.test(pw)) penalty('date pattern', 6);
    if(/[a-z]/i.test(pw) && /[0137@$!]/.test(pw) && /(p[a@]ss|w0rd|l3t|4dm|1n)/i.test(pw)) penalty('leet-speak substitution', 4);
    const uniq=new Set(pw.toLowerCase()).size;
    if(len>=8 && uniq/len<0.5) penalty('low character variety', 6);
    if(!cls.lower && !cls.upper) penalty('letters missing', 3);
    if(!cls.digit) penalty('digits missing', 2);
    if(!cls.symbol) penalty('symbols missing', 2);
    entropy=Math.max(0,entropy);

    let score = entropy<30?0 : entropy<40?1 : entropy<55?2 : entropy<70?3 : 4;
    const labels=['Very weak','Weak','Fair','Strong','Very strong'];
    const colors=['bad','bad','warn','ok','ok'];
    const seconds = Math.pow(2,entropy);
    function fmt(s){
      if(!isFinite(s)) return 'effectively never';
      if(s<1) return 'instant';
      const units=[[31536000,'years'],[86400,'days'],[3600,'hours'],[60,'minutes'],[1,'seconds']];
      for(const u of units) if(s>=u[0]) return (s/u[0]).toFixed(s/u[0]<10?1:0)+' '+u[1];
      return s.toFixed(2)+' seconds';
    }
    return { len, entropy, score, label:labels[score], color:colors[colorIndex(score)], found, pool,
      times:{
        online: fmt(seconds/2/100),            // 100 guesses/s, throttled online
        cpu: fmt(seconds/2/1e8),               // 1e8 guesses/s offline CPU
        gpu: fmt(seconds/2/1e10)               // 1e10 guesses/s offline GPU
      }};
  }
  function colorIndex(s){ return s; }

  function mountPassAudit(body){
    const pw=el('input',{type:'password',placeholder:'enter a password to audit'});
    const toggle=el('button',{class:'btn sm'},'👁 Show');
    const result=el('div',{});
    let shown=false;
    toggle.addEventListener('click',()=>{ shown=!shown; pw.type=shown?'text':'password'; toggle.textContent=shown?'🙈 Hide':'👁 Show'; });
    pw.addEventListener('input',()=>render());
    function render(){
      result.innerHTML='';
      const v=pw.value;
      if(!v){ result.appendChild(el('div',{class:'dim'},'Start typing to audit. Nothing leaves this page.')); return; }
      const a=analyze(v);
      result.appendChild(el('div',{class:'card'},
        el('div',{class:'row'},el('h3',{html:'Password strength'}),el('div',{class:'spacer'}),
          el('span',{class:'tag '+a.color},a.label)),
        el('div',{class:'kv'},
          el('div',{class:'k'},'length'),el('div',{class:'v'},String(a.len)),
          el('div',{class:'k'},'charset pool'),el('div',{class:'v'},a.pool+' symbols'),
          el('div',{class:'k'},'estimated entropy'),el('div',{class:'v'},a.entropy.toFixed(1)+' bits'),
          el('div',{class:'k'},'score'),el('div',{class:'v'},a.score+'/4'))));
      result.appendChild(el('div',{class:'card'},el('h3',{html:'⏱ Estimated crack time'}),
        el('div',{class:'kv'},
          el('div',{class:'k'},'online (100/s, throttled)'),el('div',{class:'v'},a.times.online),
          el('div',{class:'k'},'offline CPU (10⁸/s)'),el('div',{class:'v'},a.times.cpu),
          el('div',{class:'k'},'offline GPU (10¹⁰/s)'),el('div',{class:'v'},a.times.gpu)),
        el('div',{class:'dim',style:'font-size:10px;margin-top:8px'},
          'Rates are stated assumptions, not measurements. Real attackers vary. Treat these as rough guidance only.')));
      const fbox=el('div',{class:'card'},el('h3',{html:'Detected patterns'}));
      if(!a.found.length) fbox.appendChild(el('div',{class:'dim'},'No weak patterns detected.'));
      else a.found.forEach(function(f){
        fbox.appendChild(el('div',{class:'row',style:'justify-content:space-between'},
          el('span',{},'• '+f.name), el('span',{class:'tag warn'},'-'+f.amount.toFixed(0)+' bits')));
      });
      result.appendChild(fbox);
    }
    body.appendChild(el('div',{class:'app'},
      el('div',{class:'card'},el('h3',{html:'🔎 Password Auditor'}),
        el('div',{class:'dim',style:'font-size:11px;line-height:1.6;margin:6px 0'},
          'Real offline analysis: pattern detection (common words, sequences, repeats, dates, keyboard walks), Shannon-style entropy with penalties, and crack-time estimates across explicitly stated attacker tiers. Your password is never transmitted or stored.'),
        el('div',{class:'row'},pw,toggle)),result));
    render();
  }
  NX.apps.passaudit = { name:'Password Auditor', icon:'🔎', cat:'Crypto',
    desc:'real offline password strength + crack-time', mount:mountPassAudit };
})();
