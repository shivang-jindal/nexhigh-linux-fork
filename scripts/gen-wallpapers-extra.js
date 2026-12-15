/* Additional built-in wallpapers — green / blue / purple / red only. */
const fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'..','app','assets','wallpapers');
fs.mkdirSync(OUT,{recursive:true});
const W=(name,body)=>fs.writeFileSync(path.join(OUT,name+'.svg'),
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">'+body+'</svg>\n','utf8');

const circuitDefs='<defs>'+
  '<linearGradient id="c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#020812"/><stop offset="1" stop-color="#0a1420"/></linearGradient>'+
  '<pattern id="cp" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M0 60H50V10H120M60 0V45H110V120M0 100H40V120" fill="none" stroke="#22d3ee" stroke-opacity=".13"/></pattern>'+
  '</defs>';
W('circuit',circuitDefs+
  '<rect width="1920" height="1080" fill="url(#c)"/><rect width="1920" height="1080" fill="url(#cp)"/>'+
  '<circle cx="380" cy="260" r="7" fill="#00ff66"/><circle cx="1520" cy="820" r="7" fill="#a855f7"/>'+
  '<circle cx="960" cy="540" r="180" fill="none" stroke="#ef4444" stroke-opacity=".25" stroke-width="2"/>');

let mx='';
for(let i=0;i<58;i++){
  const x=i*34,h=180+((i*83)%620);
  mx+='<text x="'+x+'" y="'+h+'" fill="#00ff66" opacity="'+((.08+(i%6)*.04).toFixed(2))+'" font-family="monospace" font-size="17">'+(((i*7)%2)?'01':'10')+' 11 00</text>';
}
W('matrix','<rect width="1920" height="1080" fill="#010804"/>'+mx+
  '<rect x="700" y="420" width="520" height="240" fill="none" stroke="#22c55e" stroke-opacity=".3" stroke-width="2"/>');

const violetDefs='<defs><linearGradient id="v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#050916"/><stop offset="1" stop-color="#141036"/></linearGradient>'+
  '<filter id="vb"><feGaussianBlur stdDeviation="70"/></filter></defs>';
W('violet',violetDefs+
  '<rect width="1920" height="1080" fill="url(#v)"/>'+
  '<g filter="url(#vb)" opacity=".65"><ellipse cx="520" cy="380" rx="640" ry="360" fill="#a855f7"/><ellipse cx="1400" cy="760" rx="620" ry="380" fill="#22d3ee"/></g>'+
  '<path d="M0 700 Q480 520 960 700 T1920 700" fill="none" stroke="#a855f7" stroke-opacity=".4" stroke-width="2"/>'+
  '<path d="M0 780 Q480 600 960 780 T1920 780" fill="none" stroke="#22d3ee" stroke-opacity=".3" stroke-width="2"/>');

let shards='';
for(let i=0;i<9;i++){
  const x=i*230-60;
  shards+='<path d="M'+x+' 1080 L'+(x+150)+' '+(300+(i%4)*90)+' L'+(x+300)+' 1080Z" fill="#ef4444" opacity="'+((.06+(i%5)*.03).toFixed(2))+'"/>';
}
W('crimson','<rect width="1920" height="1080" fill="#05070b"/>'+shards+
  '<circle cx="960" cy="500" r="240" fill="none" stroke="#22d3ee" stroke-opacity=".25" stroke-width="2"/>');

console.log('total wallpapers:',fs.readdirSync(OUT).filter(f=>f.endsWith('.svg')).length);
