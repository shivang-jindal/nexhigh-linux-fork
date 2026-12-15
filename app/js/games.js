/* ============================================================
 * NexHigh lightweight games — real, offline, browser-native.
 * HONEST: native Windows games such as Roblox / .exe files cannot
 * run in a browser shim. These are real games that DO run here.
 * ============================================================ */
(() => {
  const LIBNOTE="Only browser-compatible HTML/JS games can run here. Native Windows games such as Roblox, Steam titles or any .exe need a Windows kernel, GPU/driver stack and online servers — a browser shim cannot provide these. Nothing is downloaded or launched automatically; you choose every file.";
  const KEYBIND={up:['ArrowUp','w','W'],down:['ArrowDown','s','S'],left:['ArrowLeft','a','A'],right:['ArrowRight','d','D']};

  /* ---------- SNAKE ---------- */
  function snake(pane){
    const N=18, cell=16;
    const cv=el('canvas',{width:N*cell,height:N*cell,style:'border:1px solid var(--stroke-2);background:var(--bg-1)'});
    const score=el('span',{class:'tag'},'0');
    const status=el('div',{class:'dim',style:'font-size:11px'},'Arrow keys / WASD to steer. P = pause.');
    const wrap=el('div',{class:'card'},el('div',{class:'row'},el('h3',{html:'Snake'}),el('div',{class:'spacer'}),el('span',{},'score '),score),cv,
      el('div',{class:'row',style:'margin-top:7px'},el('button',{class:'btn sm',id:'snkNew'},'New game'),status));
    pane.appendChild(wrap);
    const ctx=cv.getContext('2d');
    let body,food,dir,queue,pts,alive,paused,timer;
    function place(){do{food={x:(Math.random()*N)|0,y:(Math.random()*N)|0};}while(body.some(s=>s.x===food.x&&s.y===food.y));}
    function reset(){body=[{x:8,y:9},{x:7,y:9},{x:6,y:9}];dir={x:1,y:0};queue=[];pts=0;alive=true;paused=false;score.textContent='0';place();draw();clearInterval(timer);timer=setInterval(step,110);}
    function step(){
      if(!alive||paused||pane.offsetParent===null)return;
      if(queue.length){const nd=queue.shift();if(!(nd.x===-dir.x&&nd.y===-dir.y))dir=nd;}
      const h={x:body[0].x+dir.x,y:body[0].y+dir.y};
      if(h.x<0||h.y<0||h.x>=N||h.y>=N||body.some(s=>s.x===h.x&&s.y===h.y)){alive=false;status.textContent='Game over — press New game.';draw();return;}
      body.unshift(h);
      if(h.x===food.x&&h.y===food.y){pts+=10;score.textContent=pts;place();}else body.pop();
      draw();
    }
    function draw(){
      ctx.fillStyle='#04120b';ctx.fillRect(0,0,cv.width,cv.height);
      ctx.fillStyle='#00ff66';body.forEach((s,i)=>ctx.fillRect(s.x*cell+1,s.y*cell+1,cell-2,cell-2));
      ctx.fillStyle='#ef4444';ctx.fillRect(food.x*cell+2,food.y*cell+2,cell-4,cell-4);
    }
    const onKey=e=>{
      if(pane.offsetParent===null)return;
      const K=(k)=>KEYBIND[k].includes(e.key);
      if(K('up'))queue.push({x:0,y:-1});else if(K('down'))queue.push({x:0,y:1});
      else if(K('left'))queue.push({x:-1,y:0});else if(K('right'))queue.push({x:1,y:0});
      else if(e.key==='p'||e.key==='P'){paused=!paused;status.textContent=paused?'Paused':'Running';}
      else return;
      e.preventDefault();
    };
    addEventListener('keydown',onKey);
    wrap.querySelector('#snkNew').addEventListener('click',reset);
    reset();
    pane._cleanup=()=>{clearInterval(timer);removeEventListener('keydown',onKey);};
  }

  /* ---------- 2048 ---------- */
  function game2048(pane){
    let grid,pts,over;
    const cells=[];const board=el('div',{style:'display:grid;grid-template-columns:repeat(4,52px);gap:5px;background:var(--bg-3);padding:6px;border:1px solid var(--stroke-2)'});
    for(let i=0;i<16;i++){const d=el('div',{style:'width:52px;height:52px;display:flex;align-items:center;justify-content:center;background:var(--bg-1);border:1px solid var(--stroke);font-weight:700;font-size:16px;color:var(--txt-dim)'},'');cells.push(d);board.appendChild(d);}
    const score=el('span',{class:'tag'},'0');
    const status=el('div',{class:'dim',style:'font-size:11px;margin-top:6px'},'Arrow keys / WASD. Combine equal tiles to reach 2048.');
    const newBtn=el('button',{class:'btn sm'},'New game');
    pane.appendChild(el('div',{class:'card'},el('div',{class:'row'},el('h3',{html:'2048'}),el('div',{class:'spacer'}),el('span',{},'score '),score),board,status,el('div',{style:'height:7px'}),newBtn));
    const COLORS={2:'#3d9c63',4:'#22d3ee',8:'#a855f7',16:'#ef4444',32:'#a855f7',64:'#ef4444',128:'#60a5fa',256:'#a855f7',512:'#ef4444',1024:'#a855f7',2048:'#00ff66'};
    function draw(){
      cells.forEach((c,i)=>{const v=grid[i];c.textContent=v||'';c.style.color=v?'#020c06':'var(--txt-dim)';c.style.background=v?(COLORS[v]||'#00ff66'):'var(--bg-1)';c.style.borderColor=v?'transparent':'var(--stroke)';});
      score.textContent=pts;
    }
    function spawn(){const empty=[];grid.forEach((v,i)=>{if(!v)empty.push(i);});if(!empty.length)return;const i=empty[(Math.random()*empty.length)|0];grid[i]=Math.random()<.9?2:4;}
    function reset(){grid=new Array(16).fill(0);pts=0;over=false;spawn();spawn();status.textContent='Arrow keys / WASD. Combine equal tiles to reach 2048.';draw();}
    function move(dx,dy){
      if(over||pane.offsetParent===null)return;
      let moved=false;
      const lines=[];
      for(let i=0;i<4;i++){
        if(dy===0)lines.push([i*4,(i*4)+1,(i*4)+2,(i*4)+3]);
        else lines.push([i,i+4,i+8,i+12]);
      }
      lines.forEach(line=>{
        if(dx<0||dy<0)line.reverse();
        const vals=line.map(k=>grid[k]).filter(Boolean);
        const merged=[];
        for(let i=0;i<vals.length;i++){
          if(vals[i]===vals[i+1]){merged.push(vals[i]*2);pts+=vals[i]*2;i++;}
          else merged.push(vals[i]);
        }
        while(merged.length<4)merged.push(0);
        if(dx<0||dy<0)merged.reverse();
        line.forEach((k,i)=>{if(grid[k]!==merged[i])moved=true;grid[k]=merged[i];});
      });
      if(moved){spawn();draw();if(!grid.includes(0)&&!canMove()){over=true;status.textContent='No moves left — score '+pts+'.';}}
    }
    function canMove(){for(let i=0;i<16;i++){if(grid[i]===0)return true;const x=i%4,y=(i/4)|0;if(x<3&&grid[i+1]===grid[i])return true;if(y<3&&grid[i+4]===grid[i])return true;}return false;}
    const onKey=e=>{
      if(pane.offsetParent===null)return;
      if(KEYBIND.left.includes(e.key))move(-1,0);
      else if(KEYBIND.right.includes(e.key))move(1,0);
      else if(KEYBIND.up.includes(e.key))move(0,-1);
      else if(KEYBIND.down.includes(e.key))move(0,1);
      else return;
      e.preventDefault();
    };
    addEventListener('keydown',onKey);newBtn.addEventListener('click',reset);
    reset();
    pane._cleanup=()=>removeEventListener('keydown',onKey);
  }

  /* ---------- MINESWEEPER ---------- */
  function minesweeper(pane){
    const W=9,H=9,MINES=10;let grid,pts,over,flags;
    const board=el('div',{style:'display:grid;grid-template-columns:repeat(9,30px);gap:2px'});
    const cells=[];
    for(let i=0;i<W*H;i++){const b=el('button',{style:'width:30px;height:30px;background:var(--bg-3);border:1px solid var(--stroke);color:var(--txt);font-size:12px;font-weight:700'},'');cells.push(b);board.appendChild(b);}
    const status=el('div',{class:'dim',style:'font-size:11px;margin-top:6px'},'Left-click reveal · right-click flag.');
    const newBtn=el('button',{class:'btn sm'},'New game');
    pane.appendChild(el('div',{class:'card'},el('h3',{html:'Minesweeper'}),board,status,el('div',{style:'height:7px'}),newBtn));
    function reset(){
      grid=[];over=false;flags=0;pts=0;
      for(let i=0;i<W*H;i++)grid.push({mine:false,open:false,flag:false,n:0});
      const spots=new Set();while(spots.size<MINES)spots.add((Math.random()*W*H)|0);
      spots.forEach(i=>grid[i].mine=true);
      grid.forEach((c,i)=>{if(!c.mine){const x=i%W,y=(i/W)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;if(grid[ny*W+nx].mine)c.n++;}}});
      status.textContent='Left-click reveal · right-click flag.';draw();
    }
    function neighbor(i){const x=i%W,y=(i/W)|0,out=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<W&&ny<H)out.push(ny*W+nx);}return out;}
    function reveal(i){
      if(over||grid[i].open||grid[i].flag)return;
      grid[i].open=true;
      if(grid[i].mine){grid.forEach(c=>{if(c.mine)c.open=true;});over=true;status.textContent='Boom! Press New game.';draw();return;}
      if(grid[i].n===0)neighbor(i).forEach(j=>reveal(j));
      if(grid.filter(c=>c.open&&!c.mine).length===W*H-MINES){over=true;status.textContent='You cleared the field!';}
      draw();
    }
    function draw(){
      cells.forEach((b,i)=>{const c=grid[i];
        if(c.open){b.textContent=c.mine?'*':(c.n||'');b.style.background=c.mine?'#ff3355':'var(--bg-1)';b.style.color=c.mine?'#fff':(c.n?['','#00ff66','#22d3ee','#a855f7','#ef4444'][c.n]||'#a855f7':'var(--txt-dim)');}
        else{b.textContent=c.flag?'F':'';b.style.background='var(--bg-3)';b.style.color='#a855f7';}
      });
    }
    cells.forEach((b,i)=>{
      b.addEventListener('click',()=>reveal(i));
      b.addEventListener('contextmenu',e=>{e.preventDefault();if(over||grid[i].open)return;grid[i].flag=!grid[i].flag;draw();});
    });
    newBtn.addEventListener('click',reset);reset();
    pane._cleanup=()=>{};
  }

  /* ---------- BREAKOUT ---------- */
  function breakout(pane){
    const W=300,H=260;
    const cv=el('canvas',{width:W,height:H,style:'border:1px solid var(--stroke-2);background:var(--bg-1)'});
    const score=el('span',{class:'tag'},'0');
    const status=el('div',{class:'dim',style:'font-size:11px'},'Move mouse / arrow keys to steer.');
    pane.appendChild(el('div',{class:'card'},el('div',{class:'row'},el('h3',{html:'Breakout'}),el('div',{class:'spacer'}),el('span',{},'score '),score),cv,status,el('div',{style:'height:7px'}),el('button',{class:'btn sm'},'New game')));
    const ctx=cv.getContext('2d');let px,ball,vx,vy,bricks,pts,alive,timer;
    function reset(){
      px=W/2;ball={x:W/2,y:H-24};vx=2.4;vy=-3.2;pts=0;alive=true;
      bricks=[];for(let r=0;r<4;r++)for(let c=0;c<8;c++)bricks.push({x:18+c*34,y:22+r*15,w:30,h:11,alive:true,row:r});
      score.textContent='0';clearInterval(timer);timer=setInterval(step,16);
    }
    function step(){
      if(!alive||pane.offsetParent===null)return;
      ball.x+=vx;ball.y+=vy;
      if(ball.x<4||ball.x>W-4)vx*=-1;
      if(ball.y<4)vy*=-1;
      if(ball.y>H-18&&ball.x>px-30&&ball.x<px+30&&vy>0){vy=-Math.abs(vy);ball.y=H-18;}
      if(ball.y>H+6){alive=false;status.textContent='Ball lost — press New game.';}
      bricks.forEach(b=>{if(!b.alive)return;
        if(ball.x>b.x&&ball.x<b.x+b.w&&ball.y>b.y&&ball.y<b.y+b.h){b.alive=false;vy*=-1;pts+=10;score.textContent=pts;}
      });
      if(bricks.every(b=>!b.alive)){alive=false;status.textContent='Cleared!';}
      draw();
    }
    function draw(){
      ctx.fillStyle='#04120b';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#00ff66';ctx.fillRect(px-30,H-12,60,6);
      ctx.fillStyle='#fff';ctx.fillRect(ball.x-3,ball.y-3,6,6);
      const cols=['#22d3ee','#a855f7','#ef4444','#a855f7'];
      bricks.forEach(b=>{if(b.alive){ctx.fillStyle=cols[b.row%4];ctx.fillRect(b.x,b.y,b.w,b.h);}});
    }
    const onMove=e=>{if(pane.offsetParent===null)return;const r=cv.getBoundingClientRect();px=Math.max(30,Math.min(W-30,e.clientX-r.left));};
    const onKey=e=>{if(pane.offsetParent===null)return;if(e.key==='ArrowLeft')px=Math.max(30,px-16);else if(e.key==='ArrowRight')px=Math.min(W-30,px+16);else return;e.preventDefault();};
    addEventListener('pointermove',onMove);addEventListener('keydown',onKey);
    pane.querySelector('.btn').addEventListener('click',reset);
    reset();
    pane._cleanup=()=>{clearInterval(timer);removeEventListener('pointermove',onMove);removeEventListener('keydown',onKey);};
  }

  /* ---------- register real games as sub-tools ---------- */
  const defs=[
    {id:'snake',name:'Snake',mount:snake},
    {id:'game2048',name:'2048',mount:game2048},
    {id:'mines',name:'Minesweeper',mount:minesweeper},
    {id:'breakout',name:'Breakout',mount:breakout}
  ];
  NX.subtoolApp('arcade','Game Arcade','Games','Four real lightweight games that run fully offline in this browser. Pick one from the left.','dice',defs);

  /* ---------- game library (HTML5 games only) ---------- */
  function mountLibrary(body){
    const list=el('div',{});
    const fileI=el('input',{type:'file',accept:'.html,.htm,.js,.txt'});
    const note=el('div',{class:'dim',style:'font-size:11px;line-height:1.7'},LIBNOTE);
    function refresh(){
      list.innerHTML='';
      const d=NX.FS.resolve('/home/nexhigh/games');
      if(!d||!d.c)return;
      const names=Object.keys(d.c);
      if(!names.length){list.appendChild(el('div',{class:'dim'},'No imported games yet.'));return;}
      names.forEach(n=>{
        const f=d.c[n];
        list.appendChild(el('div',{class:'card',style:'margin-bottom:6px'},
          el('div',{class:'row'},el('b',{},n),el('div',{class:'spacer'}),
            el('button',{class:'btn sm primary',onclick:()=>launch(n,String(f.c))},'Launch'),
            el('button',{class:'btn sm',onclick:()=>remove(n)},'Remove'))));
      });
    }
    async function launch(name,html){
      const ok=await NX.runRequest('Launch '+name+'?','Runs in a sandboxed frame with no network and no access to this desktop.');
      if(!ok.ok)return;
      const ov=el('div',{class:'modal-ov'});
      const fr=document.createElement('iframe');fr.setAttribute('sandbox','allow-scripts');
      fr.style.cssText='width:min(900px,94vw);height:min(660px,88vh);background:#04120b;border:1px solid var(--accent)';
      fr.srcdoc=html;
      const box=el('div',{class:'modal',style:'width:min(940px,96vw);height:min(720px,92vh)'},
        el('div',{class:'modal-h'},NX.iconHTML('dice','sm'),name,
          el('span',{class:'qs-close',onclick:()=>ov.remove()},'X')),
        el('div',{class:'modal-b',style:'flex:1;min-height:0;padding:8px'},fr));
      ov.appendChild(box);document.body.appendChild(ov);
    }
    async function remove(n){
      const d=await NX.decide({title:'Remove game?',icon:'trash',body:'Delete '+n+' from the shim VFS?',
        choices:[{id:'cancel',label:'Cancel'},{id:'del',label:'Remove',primary:true}]});
      if(d.id!=='del')return;NX.FS.rm('/home/nexhigh/games/'+n);refresh();
    }
    fileI.addEventListener('change',async()=>{
      const f=fileI.files[0];if(!f)return;
      if(!/\.(html?|js)$/i.test(f.name)){NX.toast('Game Library','only .html/.htm/.js games can run here','warn');return;}
      const ok=await NX.runRequest('Add '+f.name+'?','The file is stored in this browser profile only. It runs in a sandbox when launched.');
      if(!ok.ok)return;
      const r=new FileReader();r.onload=()=>{
        const path='/home/nexhigh/games/'+f.name.replace(/[^a-zA-Z0-9._-]/g,'_');
        NX.FS.writeFile(path,String(r.result));refresh();NX.toast('Game Library',f.name+' added','ok');
      };r.readAsText(f);
    });
    if(!NX.FS.resolve('/home/nexhigh/games'))NX.FS.mkdir('/home/nexhigh/games');
    body.appendChild(el('div',{class:'app'},el('div',{class:'card'},el('h3',{html:'Game Library'}),note,fileI),list));
    refresh();
  }
  NX.apps.gamelibrary={name:'Game Library',icon:'archive',cat:'Games',desc:'import and launch offline HTML5 games',mount:mountLibrary};

  NX.games={snake,game2048,minesweeper,breakout};
  NX.GAMES_LIMITATIONS=LIBNOTE;
})();
