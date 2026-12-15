/* ============================================================
 * Local AI Core — real, dependency-free, offline machine learning.
 * No cloud, no model downloads, no telemetry, no fabricated LLM.
 * Models trained here contain only data you provide; inference is local.
 * ============================================================ */
(() => {
  const NX=window.NX;
  const STOP=new Set(['the','a','an','and','or','of','to','in','is','it','for','on','with','this','that']);

  function tokens(text){
    return String(text||'').toLowerCase().match(/[a-z0-9']+/g)||[];
  }
  function sigmoid(x){return 1/(1+Math.exp(-x));}
  function clamp(n,a,b){return Math.max(a,Math.min(b,n));}

  /* ---------- Multinomial Naive Bayes text classifier ---------- */
  function naiveBayesTrain(examples,opts){
    opts=opts||{};const alpha=opts.alpha==null?1:Math.max(0.0001,+opts.alpha||1);
    const classes={},vocab={};let totalDocs=0;
    (examples||[]).forEach(ex=>{
      if(!ex||ex.text==null)return;const label=String(ex.label||'unlabelled').trim()||'unlabelled';
      const cls=classes[label]=classes[label]||{docs:0,tokens:0,counts:{}};cls.docs++;totalDocs++;
      tokens(ex.text).forEach(t=>{cls.counts[t]=(cls.counts[t]||0)+1;cls.tokens++;vocab[t]=true;});
    });
    return {type:'multinomial-naive-bayes',alpha,totalDocs,vocab,classes};
  }
  function naiveBayesPredict(model,text,top){
    if(!model||!model.totalDocs)throw new Error('train at least one example first');
    const q={};tokens(text).forEach(t=>{q[t]=(q[t]||0)+1;});
    const V=Math.max(1,Object.keys(model.vocab||{}).length);const scores=[];
    Object.keys(model.classes).forEach(label=>{
      const c=model.classes[label];let s=Math.log(c.docs/model.totalDocs);const denom=(c.tokens||0)+(model.alpha||1)*V;
      Object.keys(q).forEach(t=>{s+=q[t]*Math.log(((c.counts[t]||0)+(model.alpha||1))/denom);});
      scores.push({label,score:s});
    });
    scores.sort((a,b)=>b.score-a.score);const max=scores.length?scores[0].score:0;
    let sum=0;scores.forEach(x=>{x.evidence=Math.exp(clamp(x.score-max,-50,50));sum+=x.evidence;});
    scores.forEach(x=>{x.probability=sum?x.evidence/sum:0;delete x.evidence;x.score=x.score;});
    return scores.slice(0,top||scores.length);
  }

  /* ---------- TF-IDF + kNN retrieval ---------- */
  function tfidfVector(toks,idf,normalize){
    const tf={};(toks||[]).forEach(t=>{tf[t]=(tf[t]||0)+1;});const v={};let norm=0;
    Object.keys(tf).forEach(t=>{const x=(tf[t]/(toks.length||1))*(idf[t]||1);v[t]=x;norm+=x*x;});
    norm=Math.sqrt(norm)||1;if(normalize!==false)Object.keys(v).forEach(t=>{v[t]/=norm;});return v;
  }
  function retrievalTrain(docs,opts){
    opts=opts||{};docs=docs||[];const N=docs.length||1,df={},prepared=docs.map((d,i)=>{
      const text=String(d.text||d.content||'');const id=String(d.id==null?i:d.id);const toks=tokens(text);
      const uniq={};toks.forEach(t=>{uniq[t]=true;});Object.keys(uniq).forEach(t=>{df[t]=(df[t]||0)+1;});
      return {id,title:String(d.title||id),text,tokens:toks};
    });
    const idf={};Object.keys(df).forEach(t=>{idf[t]=Math.log((1+N)/(1+df[t]))+1;});
    prepared.forEach(d=>{d.vector=tfidfVector(d.tokens,idf);d.preview=d.text.replace(/\s+/g,' ').slice(0,240);});
    return {type:'tfidf-knn-retrieval',idf,docs:prepared};
  }
  function cosine(a,b){let s=0;const keys=Object.keys(a||{});keys.forEach(k=>{if(b[k])s+=a[k]*b[k];});return s;}
  function retrievalQuery(model,query,k){
    if(!model||!model.docs)throw new Error('add at least one document first');
    const v=tfidfVector(tokens(query),model.idf||{});const out=model.docs.map(d=>({id:d.id,title:d.title,preview:d.preview,score:cosine(v,d.vector)}));
    out.sort((a,b)=>b.score-a.score);return out.slice(0,k||3);
  }

  /* ---------- k-Nearest Neighbors classification ---------- */
  function knnTrain(samples,opts){return {type:'knn',samples:(samples||[]).map(s=>({x:(s.x||[]).map(Number),label:String(s.label)})),k:(opts&&opts.k)||3};}
  function dist(a,b){let s=0;for(let i=0;i<Math.max(a.length,b.length);i++){const d=(a[i]||0)-(b[i]||0);s+=d*d;}return Math.sqrt(s);}
  function knnPredict(model,x,k){
    if(!model||!model.samples.length)throw new Error('add training samples first');k=k||model.k||3;
    const near=model.samples.map(s=>({label:s.label,distance:dist(x,s.x),x:s.x})).sort((a,b)=>a.distance-b.distance).slice(0,k);
    const votes={};near.forEach(n=>{const w=n.distance===0?1e6:1/(n.distance+1e-9);votes[n.label]=(votes[n.label]||0)+w;});
    const ranked=Object.keys(votes).map(label=>({label,weight:votes[label]})).sort((a,b)=>b.weight-a.weight);
    return {label:ranked[0]?ranked[0].label:'',ranked,neighbors:near};
  }

  /* ---------- Logistic regression (binary classification) ---------- */
  function logisticTrain(samples,opts){
    opts=opts||{};samples=samples||[];if(!samples.length)throw new Error('add numeric samples first');
    const dims=samples[0].x.length;let w=new Array(dims).fill(0),b=0;
    const epochs=clamp(+opts.epochs||300,1,5000),lr=+opts.lr||0.1,l2=+opts.l2||0.0001;const history=[];
    for(let ep=0;ep<epochs;ep++){
      let totalLoss=0;const gradW=new Array(dims).fill(0);let gradB=0;
      samples.forEach(s=>{
        let z=b;for(let j=0;j<dims;j++)z+=(w[j]||0)*(s.x[j]||0);const p=sigmoid(z),y=s.y===1?1:0;
        totalLoss+=-(y*Math.log(p+1e-15)+(1-y)*Math.log(1-p+1e-15));const err=p-y;
        for(let j=0;j<dims;j++)gradW[j]+=err*(s.x[j]||0);gradB+=err;
      });
      for(let j=0;j<dims;j++){gradW[j]=gradW[j]/samples.length+l2*w[j];w[j]-=lr*gradW[j];}
      b-=lr*(gradB/samples.length);
      if(ep%Math.max(1,Math.floor(epochs/10))===0||ep===epochs-1)history.push({epoch:ep+1,loss:totalLoss/samples.length});
    }
    let correct=0;samples.forEach(s=>{let z=b;s.x.forEach((x,j)=>{z+=x*w[j];});if((z>=0?1:0)===(s.y===1?1:0))correct++;});
    return {type:'binary-logistic-regression',weights:w,bias:b,history,accuracy:correct/samples.length};
  }
  function logisticPredict(model,x){let z=model.bias||0;(x||[]).forEach((v,i)=>{z+=v*(model.weights[i]||0);});return {probability:sigmoid(z),label:z>=0?1:0,score:z};}

  /* ---------- Markov chain local text model ---------- */
  function markovTrain(text,opts){
    opts=opts||{};const order=clamp(+opts.order||1,1,4);const words=tokens(text);if(!words.length)throw new Error('training text is empty');
    const chain={},starts=[];let i=0;
    if(words.length<order){chain[words.join(' ')]=[words[0]];starts.push(words[0]);}
    else{
      const prefix=words.slice(0,order);starts.push(prefix.join(' '));let key=prefix.join(' ');
      for(i=order;i<words.length;i++){const w=words[i];(chain[key]=chain[key]||[]).push(w);key=key.split(' ').slice(1).concat(w).join(' ');}
    }
    return {type:'markov-word-chain',order,chain,starts,vocab:words};
  }
  function rng(seed){let s=(Number(seed)||1)%2147483647;if(s<=0)s+=2147483646;return function(){s=s*16807%2147483647;return (s-1)/2147483646;};}
  function markovGenerate(model,opts){
    if(!model)throw new Error('train first');opts=opts||{};const length=clamp(+opts.length||80,1,2000);const rand=rng(opts.seed||1);const order=model.order||1;
    const starts=model.starts&&model.starts.length?model.starts:Object.keys(model.chain);if(!starts.length)return '';
    let key=starts[Math.floor(rand()*starts.length)];let words=key.split(' ');if(words.length>order)words=words.slice(0,order);
    const all=(model.vocab||[]);for(let i=0;i<length;i++){
      const choices=(model.chain&&model.chain[key])||all||[];if(!choices.length)break;const next=choices[Math.floor(rand()*choices.length)];
      words.push(next);key=words.slice(-order).join(' ');
    }
    return words.join(' ');
  }

  /* ---------- named local model slots + manual export ---------- */
  function storageKey(name){return 'nxh.localai.'+String(name||'model').replace(/[^A-Za-z0-9_.-]/g,'_').slice(0,60);}
  function save(name,model){const payload={format:'nexhigh-local-model',version:1,name,model,savedAt:new Date().toISOString()};try{localStorage.setItem(storageKey(name),JSON.stringify(payload));}catch(e){throw new Error('local model storage full');}return payload;}
  function load(name){try{const p=JSON.parse(localStorage.getItem(storageKey(name))||'null');if(!p||p.format!=='nexhigh-local-model')return null;return p.model;}catch(e){return null;}}
  function remove(name){try{localStorage.removeItem(storageKey(name));}catch(e){}}

  const api={tokens,STOP,naiveBayesTrain,naiveBayesPredict,retrievalTrain,retrievalQuery,knnTrain,knnPredict,logisticTrain,logisticPredict,markovTrain,markovGenerate,save,load,remove,storageKey};
  NX.localAI=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
