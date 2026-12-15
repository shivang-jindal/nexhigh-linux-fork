/* Generate the built-in wallpaper set (real, offline SVG assets). */
const fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'..','app','assets','wallpapers');
fs.mkdirSync(OUT,{recursive:true});
const W=(name,body)=>fs.writeFileSync(path.join(OUT,name+'.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">${body}</svg>\n`,'utf8');

const gridDefs=`<defs>
<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#061426"/><stop offset="1" stop-color="#020812"/></linearGradient>
<radialGradient id="gl"><stop offset="0" stop-color="#22d3ee" stop-opacity=".28"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>
<pattern id="p" width="80" height="80" patternUnits="userSpaceOnUse"><path d="M80 0H0V80" fill="none" stroke="#22d3ee" stroke-opacity=".14"/></pattern>
</defs>`;
W('grid',gridDefs+`<rect width="1920" height="1080" fill="url(#g)"/><ellipse cx="960" cy="520" rx="900" ry="600" fill="url(#gl)"/>
<rect width="1920" height="1080" fill="url(#p)"/><path d="M0 760H1920M0 840H1920" stroke="#22d3ee" stroke-opacity=".3" stroke-width="2"/>
<rect x="820" y="440" width="280" height="180" fill="none" stroke="#a855f7" stroke-opacity=".35" stroke-width="2"/>`);

const sunsetDefs=`<defs>
<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1055"/><stop offset=".45" stop-color="#7b2d8e"/><stop offset=".75" stop-color="#ef4444"/><stop offset="1" stop-color="#a855f7"/></linearGradient>
<radialGradient id="sun"><stop offset="0" stop-color="#60a5fa"/><stop offset="1" stop-color="#a855f7" stop-opacity="0"/></radialGradient>
</defs>`;
W('sunset',sunsetDefs+`<rect width="1920" height="1080" fill="url(#s)"/><circle cx="1280" cy="640" r="260" fill="url(#sun)"/>
<circle cx="1280" cy="640" r="90" fill="#60a5fa" opacity=".9"/>
<path d="M0 780 320 620 620 760 960 560 1300 780 1620 600 1920 760V1080H0Z" fill="#1b0b2e" opacity=".85"/>
<path d="M0 900 380 780 760 900 1120 740 1520 900 1920 800V1080H0Z" fill="#0d0518"/>`);

const nebulaDefs=`<defs>
<linearGradient id="n" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#050916"/><stop offset=".5" stop-color="#141036"/><stop offset="1" stop-color="#050916"/></linearGradient>
<radialGradient id="a"><stop offset="0" stop-color="#a855f7" stop-opacity=".55"/><stop offset="1" stop-color="#a855f7" stop-opacity="0"/></radialGradient>
<radialGradient id="b"><stop offset="0" stop-color="#22d3ee" stop-opacity=".45"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>
<filter id="blur"><feGaussianBlur stdDeviation="60"/></filter>
</defs>`;
let stars='';let seed=7;
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}
for(let i=0;i<140;i++)stars+=`<circle cx="${(rnd()*1920)|0}" cy="${(rnd()*1080)|0}" r="${(rnd()*1.6+.4).toFixed(1)}" fill="#fff" opacity="${(rnd()*.7+.2).toFixed(2)}"/>`;
W('nebula',nebulaDefs+`<rect width="1920" height="1080" fill="url(#n)"/>
<g filter="url(#blur)"><ellipse cx="600" cy="420" rx="620" ry="380" fill="url(#a)"/><ellipse cx="1400" cy="700" rx="680" ry="420" fill="url(#b)"/></g>
${stars}<path d="M300 200 700 520M1500 900 1200 500" stroke="#a855f7" stroke-opacity=".12" stroke-width="1"/>`);

const forestDefs=`<defs>
<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04170f"/><stop offset="1" stop-color="#010804"/></linearGradient>
</defs>`;
let trees='';
for(let i=0;i<26;i++){const x=i*78-20,h=260+((i*47)%180);trees+=`<path d="M${x} 1080 L${x+40} ${1080-h} L${x+80} 1080Z" fill="#0a3d22" opacity="${(.25+(i%5)*.08).toFixed(2)}"/>`;}
W('forest',forestDefs+`<rect width="1920" height="1080" fill="url(#f)"/>
<circle cx="960" cy="300" r="170" fill="#22c55e" opacity=".12"/>${trees}
<path d="M0 920H1920" stroke="#22c55e" stroke-opacity=".25" stroke-width="2"/>`);

const monoDefs=`<defs><linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#10141a"/><stop offset=".5" stop-color="#1c2430"/><stop offset="1" stop-color="#070a0f"/></linearGradient></defs>`;
let bands='';
for(let i=0;i<14;i++)bands+=`<path d="M${-400+i*180} 1080 L${200+i*180} 0 L${320+i*180} 0 L${-280+i*180} 1080Z" fill="#ffffff" opacity="${(i%2?.018:.035).toFixed(3)}"/>`;
W('mono',monoDefs+`<rect width="1920" height="1080" fill="url(#m)"/>${bands}
<rect x="760" y="380" width="400" height="320" fill="none" stroke="#cbd5e1" stroke-opacity=".18" stroke-width="2"/>`);

// copy the existing aurora as the default
const aurora=fs.readFileSync(path.join(__dirname,'..','app','assets','wallpaper.svg'),'utf8');
fs.writeFileSync(path.join(OUT,'aurora.svg'),aurora,'utf8');
console.log('generated',fs.readdirSync(OUT).length,'wallpapers');
require("./gen-wallpapers-extra.js");
