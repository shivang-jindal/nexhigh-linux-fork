/* Local AI Lab — real operable local models, no cloud, no downloaded weights. */
(() => {
  const A=NX.localAI;if(!A)return;
  function lines(s){return String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);}
  function renderRows(host,rows,cols){
    host.innerHTML='';if(!rows||!rows.length){host.textContent='No results.';return;}
    const table=el('table',{class:'rt',style:'width:100%;font-size:11px'});
    const headers=cols||Object.keys(rows[0]);const tr=el('tr',{});headers.forEach(name=>tr.appendChild(el('th',{},name)));table.appendChild(tr);
    rows.forEach(r=>{
      const row=el('tr',{});headers.forEach(name=>{const v=r[name];const text=typeof v==='number'?(Math.round(v*10000)/10000):String(v==null?'':v);
        row.appendChild(el('td',{style:'white-space:pre-wrap;vertical-align:top'},text));});table.appendChild(row);
    });
    host.appendChild(table);
  }
  function msg(elx,s,bad){elx.textContent=s;elx.style.color=bad?'#ff5577':'#00ff66';}
  function syntheticClassifier(){return 'positive | good great helpful excellent useful\npositive | happy great excellent good\nnegative | bad broken terrible awful\nnegative | sad broken bad terrible';}
  function syntheticDocs(){return 'lessons | local workspaces keep learning materials offline\nworkspace | files notes projects templates snapshots\nsecurity | defensive concepts synthetic incident analysis\nai | local models retrieval classification practice';}

  /* ---------- Multinomial Naive Bayes ---------- */
  function classifierPane(pane){
    let model=A.load('naive-bayes');
    const train=el('textarea',{rows:8,style:'width:100%;font-family:var(--mono);font-size:11px'});train.value=syntheticClassifier();
    const query=el('input',{type:'text',placeholder:'text to classify',value:'good helpful'});
    const out=el('div',{style:'margin-top:6px'});const status=el('div',{class:'dim',style:'font-size:11px'});
    const examples=()=>lines(train.value).map(line=>{const p=line.split('|');return {label:(p.shift()||'unlabelled').trim(),text:p.join('|').trim()};});
    const trainBtn=el('button',{class:'btn primary'},'Train local classifier');
    const predictBtn=el('button',{class:'btn sm'},'Predict');
    const saveBtn=el('button',{class:'btn sm'},'Save local model');
    const exportBtn=el('button',{class:'btn sm'},'Export model');
    const resetBtn=el('button',{class:'btn sm'},'Reset');
    function loadBtnClick(){const m=A.load('naive-bayes');if(!m){msg(status,'no saved local model',true);return;}model=m;msg(status,'loaded local model');}
    trainBtn.addEventListener('click',()=>{try{model=A.naiveBayesTrain(examples());msg(status,'trained '+model.totalDocs+' documents, '+Object.keys(model.vocab).length+' vocabulary terms');predict();}catch(e){msg(status,e.message,true);}});
    function predict(){if(!model){msg(status,'train or load first',true);return;}try{const r=A.naiveBayesPredict(model,query.value);renderRows(out,r.map(x=>({label:x.label,probability:x.probability.toFixed(4),score:x.score.toFixed(3)})),['label','probability','score']);msg(status,'local inference complete');}catch(e){msg(status,e.message,true);}}
    predictBtn.addEventListener('click',predict);query.addEventListener('keydown',e=>{if(e.key==='Enter')predict();});
    saveBtn.addEventListener('click',()=>{if(!model){msg(status,'nothing to save',true);return;}A.save('naive-bayes',model);msg(status,'saved in this browser profile');});
    exportBtn.addEventListener('click',async()=>{if(!model){msg(status,'nothing to export',true);return;}await NX.downloads.request('nexhigh-naive-bayes.nxmodel',JSON.stringify({format:'nexhigh-local-model',version:1,model},null,2),'json');});
    resetBtn.addEventListener('click',()=>{model=null;A.remove('naive-bayes');out.innerHTML='';msg(status,'reset');});
    const loadBtn=el('button',{class:'btn sm'},'Load saved');loadBtn.addEventListener('click',loadBtnClick);
    pane.appendChild(el('div',{class:'card'},
      el('h3',{},'Multinomial Naive Bayes text classifier'),
      el('p',{class:'dim',style:'font-size:11px'},'Real local supervised learning. One example per line: label | text. No cloud; no pretrained model; no hidden data.'),
      el('button',{class:'btn sm',style:'margin:4px 0',onclick:()=>{train.value=syntheticClassifier();}},'Synthetic examples'),train,
      el('div',{class:'row',style:'margin-top:6px'},query,predictBtn),el('div',{class:'row',style:'margin:5px 0;flex-wrap:wrap;gap:4px'},trainBtn,saveBtn,loadBtn,exportBtn,resetBtn),status,out));
  }

  /* ---------- TF-IDF retrieval ---------- */
  function retrievalPane(pane){
    let model=A.load('tfidf-retrieval');
    const docs=el('textarea',{rows:8,style:'width:100%;font-family:var(--mono);font-size:11px'});docs.value=syntheticDocs();
    const query=el('input',{type:'text',placeholder:'search local documents',value:'offline projects'});
    const k=el('input',{type:'number',value:'3',min:'1',max:'20',style:'width:70px'});
    const out=el('div',{});const status=el('div',{class:'dim',style:'font-size:11px'});
    const docInputs=()=>lines(docs.value).map((line,i)=>{const p=line.split('|');const id=(p.length>1?p.shift():String(i+1));return {id:(id||'').trim(),text:p.join('|').trim()};});
    const trainBtn=el('button',{class:'btn primary'},'Index local documents');
    function runQuery(){if(!model){msg(status,'index documents first',true);return;}try{renderRows(out,A.retrievalQuery(model,query.value,+k.value||3));msg(status,'cosine TF-IDF retrieval complete');}catch(e){msg(status,e.message,true);}}
    trainBtn.addEventListener('click',()=>{try{model=A.retrievalTrain(docInputs());A.save('tfidf-retrieval',model);msg(status,'indexed '+model.docs.length+' local documents');runQuery();}catch(e){msg(status,e.message,true);}});
    const go=el('button',{class:'btn sm'},'Search');go.addEventListener('click',runQuery);query.addEventListener('keydown',e=>{if(e.key==='Enter')runQuery();});
    const exportBtn=el('button',{class:'btn sm'},'Export model');exportBtn.addEventListener('click',async()=>{if(!model)return;await NX.downloads.request('nexhigh-tfidf-retrieval.nxmodel',JSON.stringify(model,null,2),'json');});
    const reset=el('button',{class:'btn sm'},'Reset');reset.addEventListener('click',()=>{model=null;A.remove('tfidf-retrieval');out.innerHTML='';});
    pane.appendChild(el('div',{class:'card'},el('h3',{},'TF-IDF + kNN retrieval / local semantic-style search'),
      el('p',{class:'dim',style:'font-size:11px'},'Real lexical TF-IDF cosine retrieval. One document per line: id | text. It is not an LLM; results reflect words in your documents.'),
      el('button',{class:'btn sm',style:'margin:4px 0',onclick:()=>{docs.value=syntheticDocs();}},'Synthetic documents'),docs,
      el('div',{class:'row',style:'margin-top:6px'},query,el('label',{},'k'),k,go),el('div',{class:'row',style:'margin:5px 0;flex-wrap:wrap;gap:4px'},trainBtn,exportBtn,reset),status,out));
  }

  /* ---------- kNN numeric ---------- */
  function knnPane(pane){
    let model=null;const train=el('textarea',{rows:7,style:'width:100%;font-family:var(--mono);font-size:11px'});
    train.value='0,0,red\n0,1,red\n1,0,red\n5,5,blue\n5,6,blue\n6,5,blue';
    const query=el('input',{type:'text',value:'5.8,4.9',style:'width:120px'});const k=el('input',{type:'number',value:'3',min:'1',max:'50',style:'width:70px'});
    const out=el('div',{});const status=el('div',{class:'dim',style:'font-size:11px'});
    function samples(){return lines(train.value).map(row=>{const cells=row.split(',').map(x=>x.trim());const last=cells.length-1;const x=cells.slice(0,last).map(Number);if(!x.length||x.some(v=>!Number.isFinite(v)))throw new Error('numeric CSV with label in last column required');return {x,label:cells[last]};});}
    const trainBtn=el('button',{class:'btn primary'},'Train kNN');
    function run(){if(!model){msg(status,'train first',true);return;}try{const x=query.value.split(',').map(Number);if(x.some(v=>!Number.isFinite(v)))throw new Error('numeric query required');const r=A.knnPredict(model,x,+k.value||3);msg(status,'prediction: '+r.label);renderRows(out,r.ranked);const n=el('div',{class:'card',style:'margin-top:6px'},el('h3',{},'Nearest neighbors'));const nTable=el('div',{});renderRows(nTable,r.neighbors.map(v=>({label:v.label,distance:v.distance.toFixed(4),point:v.x.join(',')})),['label','distance','point']);n.appendChild(nTable);out.appendChild(n);}catch(e){msg(status,e.message,true);}}
    trainBtn.addEventListener('click',()=>{try{model=A.knnTrain(samples());msg(status,'trained '+model.samples.length+' samples');run();}catch(e){msg(status,e.message,true);}});
    const go=el('button',{class:'btn sm'},'Predict');go.addEventListener('click',run);query.addEventListener('keydown',e=>{if(e.key==='Enter')run();});
    pane.appendChild(el('div',{class:'card'},el('h3',{},'k-Nearest Neighbors numeric classifier'),el('p',{class:'dim',style:'font-size:11px'},'CSV rows: number,number,label. k weighted votes; real local inference.'),train,el('div',{class:'row',style:'margin-top:6px'},query,el('label',{},'k'),k,go,trainBtn),status,out));
  }

  /* ---------- Binary logistic regression ---------- */
  function logisticPane(pane){
    let model=null;const train=el('textarea',{rows:7,style:'width:100%;font-family:var(--mono);font-size:11px'});
    train.value='0,0,0\n0,1,0\n1,0,1\n1,1,1\n.1,.1,0\n.9,.9,1';const query=el('input',{type:'text',value:'.8,.9',style:'width:120px'});
    const epochs=el('input',{type:'number',value:'500',min:'1',max:'5000',style:'width:80px'});const lr=el('input',{type:'number',value:'0.3',step:'0.05',style:'width:70px'});
    const out=el('div',{});const status=el('div',{class:'dim',style:'font-size:11px'});
    function samples(){return lines(train.value).map(row=>{const cells=row.split(',').map(x=>x.trim());const last=cells.length-1;const x=cells.slice(0,last).map(Number);const y=+cells[last];if(!x.length||x.some(v=>!Number.isFinite(v)))throw new Error('numeric CSV required');if(y!==0&&y!==1)throw new Error('label must be 0 or 1');return {x,y};});}
    const trainBtn=el('button',{class:'btn primary'},'Train logistic regression');
    function run(){if(!model)return;try{const x=query.value.split(',').map(Number);if(x.some(v=>!Number.isFinite(v)))throw new Error('numeric query');const r=A.logisticPredict(model,x);renderRows(out,[{label:r.label,probability:r.probability.toFixed(4),score:r.score.toFixed(4)}]);}catch(e){msg(status,e.message,true);}}
    trainBtn.addEventListener('click',()=>{try{model=A.logisticTrain(samples(),{epochs:+epochs.value||300,lr:+lr.value||.1});msg(status,'trained; accuracy '+(model.accuracy*100).toFixed(1)+'%; loss '+model.history[model.history.length-1].loss.toFixed(4));renderRows(out,model.history);run();}catch(e){msg(status,e.message,true);}});
    const go=el('button',{class:'btn sm'},'Predict');go.addEventListener('click',run);query.addEventListener('keydown',e=>{if(e.key==='Enter')run();});
    pane.appendChild(el('div',{class:'card'},el('h3',{},'Binary logistic regression'),el('p',{class:'dim',style:'font-size:11px'},'CSV rows: number,number,0|1. Real gradient-descent training; outputs probability + class.'),train,el('div',{class:'row',style:'margin-top:6px'},el('label',{},'epochs'),epochs,el('label',{},'lr'),lr,trainBtn),el('div',{class:'row',style:'margin-top:6px'},query,go),status,out));
  }

  /* ---------- Markov ---------- */
  function markovPane(pane){
    let model=null;const train=el('textarea',{rows:6,style:'width:100%;font-family:var(--mono);font-size:11px'});
    train.value='the cat sat the cat sat the cat slept the dog sat the dog slept';const length=el('input',{type:'number',value:'60',min:'1',max:'2000',style:'width:80px'});
    const order=el('input',{type:'number',value:'1',min:'1',max:'4',style:'width:60px'});const seed=el('input',{type:'number',value:'42',style:'width:80px'});const out=el('pre',{style:'white-space:pre-wrap;background:#000;color:#00ff66;padding:8px;border:1px solid #0f6a38'});
    const status=el('div',{class:'dim',style:'font-size:11px'});const trainBtn=el('button',{class:'btn primary'},'Train local Markov model');
    function run(){if(!model){msg(status,'train first',true);return;}out.textContent=A.markovGenerate(model,{length:+length.value||60,seed:+seed.value||1});}
    trainBtn.addEventListener('click',()=>{try{model=A.markovTrain(train.value,{order:+order.value||1});A.save('markov',model);msg(status,'trained chain; vocabulary '+new Set(model.vocab).size);run();}catch(e){msg(status,e.message,true);}});
    const go=el('button',{class:'btn sm'},'Generate');go.addEventListener('click',run);
    pane.appendChild(el('div',{class:'card'},el('h3',{},'Local Markov-chain text model'),el('p',{class:'dim',style:'font-size:11px'},'Real statistical word-chain generation on your text. Not an LLM; no cloud; output can repeat or derive only local patterns.'),train,el('div',{class:'row',style:'margin-top:6px'},el('label',{},'order'),order,el('label',{},'length'),length,el('label',{},'seed'),seed,trainBtn,go),status,out));
  }

  NX.subtoolApp('localai','Local AI Lab','Utilities',
    'Real inbuilt local machine-learning models: Naive Bayes, TF-IDF retrieval, kNN, logistic regression, Markov. No cloud or downloaded weights.','shield',[
    {id:'classifier',name:'Text classifier',mount:classifierPane},
    {id:'retrieval',name:'Retrieval',mount:retrievalPane},
    {id:'knn',name:'kNN',mount:knnPane},
    {id:'logistic',name:'Logistic',mount:logisticPane},
    {id:'markov',name:'Markov',mount:markovPane}
  ]);
})();
