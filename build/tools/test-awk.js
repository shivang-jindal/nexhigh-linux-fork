const fs = require('fs');
const vm = require('vm');
// restructured layout: resolve project paths from this file's location
try{ process.chdir(require('path').join(__dirname, '..', '..', 'app')); }catch(e){}

const ctx = { window:{}, navigator:{hardwareConcurrency:8},
  localStorage:{_m:{},getItem(k){return this._m[k]??null;},setItem(k,v){this._m[k]=String(v);},removeItem(k){delete this._m[k];}},
  document:{querySelector:()=>null,querySelectorAll:()=>({length:0}),createElement:()=>({style:{}}),documentElement:{dataset:{}},title:''},
  fetch:async()=>{throw new Error('offline');},
  console,Math,Date,JSON,RegExp,Array,Object,String,Number,Set,Map,Promise,
  AbortController:class{constructor(){this.signal={}}abort(){}},
  setTimeout,clearTimeout,TextEncoder,TextDecoder,escape,unescape,crypto,addEventListener:()=>{} };
Object.defineProperty(ctx,'NX',{get(){return ctx.window.NX;},set(v){ctx.window.NX=v;},configurable:true});
vm.createContext(ctx);
const load=f=>vm.runInContext(fs.readFileSync('js/'+f,'utf8'),ctx,{filename:f});
try{load('fs.js');}catch(e){console.log('fs err',e.message);}
try{load('common.js');}catch(e){}
try{load('cmds.js');}catch(e){console.log('cmds err',e.message);}
try{load('kali-pack.js');}catch(e){console.log('pack err',e.message);}
ctx.NX.FS.load();

const sess={cwd:'/root'};
const mkIO=()=>{const out=[];const io={out,print(t){if(t!=null)out.push(String(t).replace(/<[^>]+>/g,''));},html(){},
  err(t){out.push('ERR: '+String(t).replace(/<[^>]+>/g,''));},warn(){},ok(){},dim(t){out.push(String(t).replace(/<[^>]+>/g,''));},clear(){},cwd(){return '/root';},in:''};
  return io;};

const cases = [
  ["sub basic", 'awk', ['{sub(/a/,"A"); print}'], 'cat\nbat\n'],
  ["gsub", 'awk', ['{gsub(/a/,"A"); print}'], 'cat\nbat\n'],
  ["sub with target var", 'awk', ['-v','x=hello','{sub(/l/,"L",x); print x}'], ''],
  ["match fn", 'awk', ['{print match($0,/t/)}'], 'cat\n'],
  ["index fn", 'awk', ['{print index($0,\"a\")}'], 'cat\n'],
  ["substr", 'awk', ['{print substr($0,2)}'], 'cat\n'],
  ["concat $1 $2", 'awk', ['{print $1 "-" $2}'], 'a 1\n'],
  ["cond pattern", 'awk', ['$2>1{print}'], 'a 1\nb 2\nc 3\n'],
  ["regex pattern", 'awk', ['/b/{print}'], 'a\nb\nc\n'],
  ["BEGIN only", 'awk', ['BEGIN{print "hi"}'], ''],
  ["for loop", 'awk', ['BEGIN{for(i=0;i<3;i++) print i}'], ''],
  ["array + forin", 'awk', ['BEGIN{a[\"x\"]=1;a[\"y\"]=2;for(k in a) print k,a[k]}'], ''],
  ["array direct print", 'awk', ['BEGIN{a[\"x\"]=1;a[\"y\"]=2;print a[\"x\"],a[\"y\"]}'], ''],
  ["array counter", 'awk', ['{c[$1]++} END{print c[\"b\"],c[\"a\"]}'], 'a\nb\nb\n'],
  ["sub in record", 'awk', ['{sub(/l/,\"L\"); print}'], 'hello\n'],
  ["ternary", 'awk', ['{print ($1==\"b\"?\"B\":\"not\")}'], 'a\nb\n'],
  ["NF", 'awk', ['{print NF}'], 'a b c\n'],
  ["split fn", 'awk', ['BEGIN{n=split(\"a:b:c\",arr,\":\"); print n, arr[2]}'], ''],
  ["sprintf", 'awk', ['BEGIN{print sprintf(\"%.2f\", 1/3)}'], ''],
  ["tolower", 'awk', ['{print toupper($1)}'], 'abc\n'],
  ["arith", 'awk', ['{print $1*2+1}'], '5\n'],
];
for(const [label, cmd, args, input] of cases){
  const io=mkIO(); io.in=input;
  try{ ctx.NX.cmds[cmd].r(io,args,'',sess); }catch(e){ io.err('THROW: '+e.message); }
  console.log(label+':', JSON.stringify(io.out.join('|')));
}
