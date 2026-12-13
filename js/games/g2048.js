/* GZ Arena — 2048 (لعبة فردية)
   بيتحمّل وقت الحاجة بس من index.html وبيتوصّل بالموقع من خلال install(ctx). */
export function install(ctx){
const {S,$,toast,finalize,best,listen}=ctx;
const N=4,G=2.5,CELL=(100-G*(N+1))/N; /* نسب مئوية من عرض اللوحة */
const CSS=`.g48{position:relative;width:min(92vw,380px,calc(100dvh - 300px));min-width:min(240px,92vw);aspect-ratio:1;margin:12px auto;border-radius:18px;background:#0b1034;border:1px solid #2a3470;box-shadow:0 10px 30px -12px #000,inset 0 0 40px #2f7bff14;touch-action:none;user-select:none;container-type:size;overflow:hidden}
.g48bg,.g48t{position:absolute;inset:0}.g48bg i{position:absolute;border-radius:12%;background:#141a4a;box-shadow:inset 0 2px 6px #0006}
.g48t b{position:absolute;display:grid;place-items:center;border-radius:12%;font:800 9cqw Changa,sans-serif;color:#fff;transition:left .12s ease-out,top .12s ease-out;will-change:left,top;z-index:2;box-shadow:inset 0 -3px 0 #0003,0 3px 10px -4px #000a}
.g48t b.old{z-index:1}.g48t b.nw{animation:g48n .2s .1s ease-out both}.g48t b.mg{animation:g48m .22s .1s ease-out both;z-index:3}
@keyframes g48n{from{transform:scale(.2);opacity:0}to{transform:scale(1);opacity:1}}@keyframes g48m{0%{transform:scale(.6)}60%{transform:scale(1.18)}100%{transform:scale(1)}}
.g48t .t2{background:#252c6e;color:#cfd6ff}.g48t .t4{background:#303d8c;color:#e6eaff}.g48t .t8{background:#5b3fd1}.g48t .t16{background:#7a3df0}.g48t .t32{background:#9a35e0}.g48t .t64{background:#c0267a}
.g48t .t128{background:#e0541f;font-size:7.6cqw}.g48t .t256{background:#f08a00;font-size:7.6cqw}.g48t .t512{background:#f5b400;font-size:7.6cqw;color:#2a1b00}
.g48t .t1024{background:#ffc83d;font-size:6.2cqw;color:#2a1b00;box-shadow:0 0 18px #ffc83d88}.g48t .t2048{background:linear-gradient(135deg,#fff3b0,#ffc83d);font-size:6.2cqw;color:#2a1b00;box-shadow:0 0 26px #ffd24d}
.g48t .tx{background:#fff;color:#1a1040;font-size:5.4cqw;box-shadow:0 0 26px #b46bff}
.g48ov{position:absolute;inset:0;z-index:5;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#050820d9;backdrop-filter:blur(3px);text-align:center;padding:16px}.g48ov.on{display:flex;animation:g48n .25s both}
.g48ov h3{margin:0;font:800 7cqw Changa;color:#fff}.g48ov p{margin:0;color:#aab3de;font-size:4cqw}
.g48b{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:4px}
@media(prefers-reduced-motion:reduce){.g48t b{transition:none}.g48t b.nw,.g48t b.mg,.g48ov.on{animation:none}}`;

function play2048(el){
  if(!$('#g48css')){const s=document.createElement('style');s.id='g48css';s.textContent=CSS;document.head.appendChild(s)}
  el.innerHTML=`<div class="card center">${ctx.gBanner('g2048')}<h2 class="ch">🔢 كلاسيكيات ال 2048</h2>
  <div class="hud"><span class="chip">⭐ النقاط: <b id="gs">0</b></span><span class="chip">🏆 الأفضل: <b id="gb">${S.profile.scores?.g2048||0}</b></span><span class="chip">🎯 أعلى رقم: <b id="gm">2</b></span></div>
  <div class="g48" id="g48"><div class="g48bg">${Array.from({length:16},(_,i)=>`<i style="${pos(i>>2,i&3)};width:${CELL}%;height:${CELL}%"></i>`).join('')}</div><div class="g48t" id="g48t"></div>
    <div class="g48ov" id="g48ov"></div></div>
  <div class="g48b"><button class="btn ghost sm" id="g48u">↩ تراجع (<span id="g48uc">3</span>)</button><button class="btn sm" id="g48n">🔄 لعبة جديدة</button></div>
  <p class="muted">الأسهم أو WASD أو اسحب على اللوحة • ادمج الأرقام المتشابهة للوصول لـ2048</p></div>`;
  const box=$('#g48t'),ov=$('#g48ov'),board=$('#g48');
  let tiles,score,over,won,undos,snap,uid=0,dom=new Map(),done=false,keep=false;
  const rnd=n=>Math.random()*n|0;
  function pos(r,c){return `left:${G+c*(CELL+G)}%;top:${G+r*(CELL+G)}%`}
  function put(t,cls){
    let e=dom.get(t.id);
    if(!e){e=document.createElement('b');dom.set(t.id,e);box.appendChild(e);e.style.width=e.style.height=CELL+'%'}
    e.className='t'+(t.v>2048?'x':t.v)+(cls?' '+cls:'');e.textContent=t.v;e.style.left=(G+t.c*(CELL+G))+'%';e.style.top=(G+t.r*(CELL+G))+'%';return e}
  function clearDom(){dom.forEach(e=>e.remove());dom.clear()}
  function spawn(){const used=new Set(tiles.map(t=>t.r*N+t.c)),free=[];for(let i=0;i<N*N;i++)if(!used.has(i))free.push(i);if(!free.length)return;
    const i=free[rnd(free.length)],t={id:++uid,v:Math.random()<.9?2:4,r:i>>2,c:i&3};tiles.push(t);put(t,'nw')}
  function hud(){$('#gs').textContent=score;const b=Math.max(S.profile.scores?.g2048||0,score);$('#gb').textContent=b;$('#gm').textContent=tiles.reduce((m,t)=>Math.max(m,t.v),2);$('#g48uc').textContent=undos;$('#g48u').disabled=undos<=0||over||!snap}
  function newGame(){
    endGame(); /* لو كان في لعبة جارية بنقاط بتتسجّل قبل ما نبدأ جديدة */
    clearDom();tiles=[];score=0;over=false;won=false;keep=false;done=false;undos=3;snap=null;ov.className='g48ov';spawn();spawn();hud()}
  async function endGame(){
    if(done||!tiles||score<=0)return;done=true;
    const xp=Math.min(150,Math.floor(score/120))+5+(won?40:0);
    try{await finalize('g48'+Date.now(),{xp,win:won,g:'g2048',sc:score+' نقطة'});await best('g2048',score)}catch(e){}}
  function canMove(){if(tiles.length<N*N)return true;const g=new Map(tiles.map(t=>[t.r*N+t.c,t.v]));
    for(let r=0;r<N;r++)for(let c=0;c<N;c++){const v=g.get(r*N+c);if(c<N-1&&g.get(r*N+c+1)===v||r<N-1&&g.get((r+1)*N+c)===v)return true}return false}
  function move(dx,dy){
    if(over||ov.classList.contains('on'))return;
    const g=Array.from({length:N},()=>Array(N).fill(null));tiles.forEach(t=>g[t.r][t.c]=t);
    let moved=false,gain=0;const out=[],dead=[],saved=tiles.map(t=>({...t}));
    for(let i=0;i<N;i++){
      const cells=[];for(let j=0;j<N;j++){cells.push([dy?(dy>0?N-1-j:j):i,dx?(dx>0?N-1-j:j):i])}
      const line=cells.map(([r,c])=>g[r][c]).filter(Boolean);let k=0;
      for(let a=0;a<line.length;a++){
        const t=line[a],nx=line[a+1],[tr,tc]=cells[k++];
        if(nx&&nx.v===t.v){const nt={id:++uid,v:t.v*2,r:tr,c:tc,mg:1};t.r=nx.r=tr;t.c=nx.c=tc;dead.push(t,nx);out.push(nt);gain+=nt.v;moved=true;a++}
        else{if(t.r!==tr||t.c!==tc)moved=true;t.r=tr;t.c=tc;out.push(t)}}}
    if(!moved){return}
    snap={tiles:saved,score};tiles=out;score+=gain;
    dead.forEach(t=>{const e=put(t,'old');setTimeout(()=>{e.remove();dom.delete(t.id)},140)});
    tiles.forEach(t=>{if(t.mg){put(t,'mg');t.mg=0}else put(t,'')});
    spawn();
    if(!won&&tiles.some(t=>t.v>=2048)){won=true;toast('🎉 وصلت 2048!','ok');showOv('🎉 2048!','مبروك! تقدر تكمّل وتجمّع نقاط أكتر','كمّل اللعب',()=>{ov.className='g48ov'})}
    hud();
    if(!canMove()){over=true;hud();setTimeout(()=>{showOv('خلصت اللعبة','نقاطك: '+score,'لعبة جديدة',newGame);endGame()},350)}
  }
  function showOv(h,p,b,fn){ov.innerHTML=`<h3>${h}</h3><p>${p}</p><button class="btn">${b}</button>`;ov.className='g48ov on';ov.querySelector('button').onclick=fn}
  function undo(){if(undos<=0||over||!snap)return;undos--;tiles=snap.tiles.map(t=>({...t}));score=snap.score;snap=null;clearDom();tiles.forEach(t=>put(t,''));hud()}
  const kh=e=>{if(ctx.acOn&&ctx.acOn('trusted')&&!e.isTrusted)return;const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0],W:[0,-1],S:[0,1],A:[-1,0],D:[1,0]}[e.key];if(m){e.preventDefault();move(m[0],m[1])}};
  document.addEventListener('keydown',kh);
  let sx,sy;board.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
  board.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  board.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
    if(Math.abs(dx)>Math.abs(dy))move(dx>0?1:-1,0);else move(0,dy>0?1:-1)});
  $('#g48u').onclick=undo;$('#g48n').onclick=newGame;
  listen(()=>{document.removeEventListener('keydown',kh);endGame()});
  tiles=[];score=0;newGame();
}
return {play:play2048};
}
