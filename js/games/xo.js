/* GZ Arena — X O ضد الكمبيوتر (3 مستويات) */
export function install(ctx){
const {S,$,toast,finalize,listen}=ctx;
const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const win=b=>{for(const l of LINES)if(b[l[0]]&&b[l[0]]===b[l[1]]&&b[l[0]]===b[l[2]])return l;return null};
const free=b=>b.map((v,i)=>v?-1:i).filter(i=>i>=0);
const rnd=a=>a[Math.random()*a.length|0];
function minimax(b,me,turn,d){const w=win(b);if(w)return b[w[0]]===me?10-d:d-10;const f=free(b);if(!f.length)return 0;
  let best=turn===me?-99:99;for(const i of f){b[i]=turn;const s=minimax(b,me,turn==='O'?'X':'O',d+1);b[i]='';best=turn===me?Math.max(best,s):Math.min(best,s)}return best}
function aiMove(b,lvl){const f=free(b);
  if(lvl==='easy')return rnd(f);
  const tryWin=p=>f.find(i=>{b[i]=p;const w=!!win(b);b[i]='';return w});
  if(lvl==='mid'){if(Math.random()<.22)return rnd(f);const w=tryWin('O');if(w!=null)return w;const bl=tryWin('X');if(bl!=null)return bl;
    if(!b[4])return 4;const c=[0,2,6,8].filter(i=>!b[i]);return c.length?rnd(c):rnd(f)}
  let bs=-99,mv=[];for(const i of f){b[i]='O';const s=minimax(b,'O','X',1);b[i]='';if(s>bs){bs=s;mv=[i]}else if(s===bs)mv.push(i)}return rnd(mv)}
const LV={easy:['😊 سهل',12],mid:['😎 متوسط',25],hard:['😈 مستحيل',45]};
const CSS=`.xob{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:min(86vw,320px);margin:14px auto}.xob button{aspect-ratio:1;border-radius:18px;border:1px solid #2a3470;background:linear-gradient(145deg,#141c46,#0b1030);font:900 clamp(40px,14vw,64px) Changa,sans-serif;color:#fff;cursor:pointer;transition:transform .15s,background .2s,box-shadow .2s;display:grid;place-items:center;padding:0}
.xob button:not(:disabled):hover{transform:translateY(-3px);box-shadow:0 8px 20px -10px #2f7bff}.xob button:disabled{cursor:default}.xob .x{color:#4db2ff;text-shadow:0 0 18px #2f7bffaa;animation:xop .25s cubic-bezier(.2,1.6,.4,1)}.xob .o{color:#ffc83d;text-shadow:0 0 18px #ffb400aa;animation:xop .25s cubic-bezier(.2,1.6,.4,1)}.xob .w{background:linear-gradient(145deg,#2a1a6a,#4b2aa8);box-shadow:0 0 24px #8b3dffaa;animation:xow .5s ease-in-out 3}
@keyframes xop{from{transform:scale(.2) rotate(-40deg);opacity:0}to{transform:none;opacity:1}}@keyframes xow{50%{transform:scale(1.08)}}
.xolv{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:8px 0}.xolv .on{background:linear-gradient(135deg,#7a2cff,#2f7bff);border-color:transparent;color:#fff}.xost{min-height:26px;font:800 17px Cairo;margin:4px 0}
@media(prefers-reduced-motion:reduce){.xob .x,.xob .o,.xob .w{animation:none}}`;
function playXO(el){
  if(!$('#xocss')){const s=document.createElement('style');s.id='xocss';s.textContent=CSS;document.head.appendChild(s)}
  let lvl='mid',b,over,you,sc={w:0,d:0,l:0},streak=0,starter='X',busy=false,tm;
  el.innerHTML=`<div class="card center">${ctx.gBanner('xo')}<h2 class="ch">⭕ تيك تاك تو</h2>
  <div class="xolv">${Object.entries(LV).map(([k,v])=>`<button class="btn ghost sm${k===lvl?' on':''}" data-l="${k}">${v[0]}</button>`).join('')}</div>
  <div class="hud"><span class="chip">🏆 فوزك: <b id="xw">0</b></span><span class="chip">🤝 تعادل: <b id="xd">0</b></span><span class="chip">🤖 خسارة: <b id="xl">0</b></span><span class="chip">🔥 سلسلة: <b id="xs">0</b></span></div>
  <div class="xost" id="xst"></div><div class="xob" id="xob"></div><button class="btn" id="xnw">🔄 جولة جديدة</button>
  <p class="muted">إنت X والكمبيوتر O • المستوى "مستحيل" مفيش فيه فوز… بس التعادل إنجاز 😉</p></div>`;
  const bd=$('#xob'),st=$('#xst');
  const hud=()=>{$('#xw').textContent=sc.w;$('#xd').textContent=sc.d;$('#xl').textContent=sc.l;$('#xs').textContent=streak};
  function draw(wl){bd.innerHTML=b.map((v,i)=>`<button data-i="${i}" class="${v?v.toLowerCase():''}${wl&&wl.includes(i)?' w':''}" ${v||over||busy?'disabled':''}>${v}</button>`).join('')}
  async function end(res,wl){over=true;draw(wl);
    if(res==='W'){sc.w++;streak++;st.textContent='🎉 كسبت!'}else if(res==='L'){sc.l++;streak=0;st.textContent='😅 الكمبيوتر كسب'}else{sc.d++;st.textContent='🤝 تعادل'}
    hud();const xp=res==='W'?LV[lvl][1]+Math.min(streak,5)*3:res==='D'?(lvl==='hard'?20:6):3;
    try{await finalize('xo'+Date.now(),{xp,win:res==='W',g:'xo',sc:res==='W'?'فوز':res==='D'?'تعادل':'خسارة'})}catch(e){}}
  function check(){const w=win(b);if(w){end(b[w[0]]==='X'?'W':'L',w);return true}if(!free(b).length){end('D');return true}return false}
  function newRound(){clearTimeout(tm);b=Array(9).fill('');over=false;busy=false;starter=starter==='X'?'O':'X';st.textContent=starter==='X'?'دورك ✨':'الكمبيوتر بيفكّر…';draw();if(starter==='O')aiTurn()}
  function aiTurn(){busy=true;draw();tm=setTimeout(()=>{if(over)return;b[aiMove(b,lvl)]='O';busy=false;draw();if(!check())st.textContent='دورك ✨'},380+Math.random()*320)}
  bd.onclick=e=>{const t=e.target.closest('button');if(!t||over||busy)return;const i=+t.dataset.i;if(b[i])return;b[i]='X';draw();if(!check())aiTurn()};
  $('#xnw').onclick=()=>newRound();
  el.querySelectorAll('[data-l]').forEach(x=>x.onclick=()=>{lvl=x.dataset.l;el.querySelectorAll('[data-l]').forEach(y=>y.classList.toggle('on',y===x));streak=0;hud();starter='O';newRound()});
  listen(()=>clearTimeout(tm));
  starter='O';newRound();hud();
}
return {play:playXO};
}
