/* GZ Arena — صراع الأرينا (منافسة جماعية على طريقة Stumble Guys)
   4–12 لاعب بيتنافسوا في سلسلة تحديات (باركور، معركة منصّة، لمّ نجوم، بلاطات هشّة) والجولة بتقصي ناس لحد ما يفضل فايز واحد.
   كل لاعب بيحاكي نفسه محليًا ويبعت مكانه عبر Supabase Realtime؛ العوائق دوال في الوقت المتزامن فبتبان واحدة عند الكل.
   حالة الجولات (مين فاضل، النتايج، الدور) في r.state بتاع الغرفة. المحرّك والرسم في arena-engine.js. */
import {COLORS,CHALLENGES,buildCourse,newPlayer,stepPlayer,knock,groundTop,render as draw,jellyURL,hs,SPEED} from '/js/games/arena-engine.js?v=2';
import '/js/fullscreen.js?v=1';
export function install(ctx){
const {ACT,G,$,esc,toast,sfx,confetti,lock,finalize,me,upd,db,doc,collection,setDoc,deleteDoc,onSnapshot,listen,optRow,opt}=ctx;

/* ---------- ساعة متزامنة ---------- */
let SKEW=0;const NOW=()=>Date.now()+SKEW;
const syncClock=async()=>{try{const t0=Date.now(),r=await fetch(location.origin+'/?_t='+t0,{method:'HEAD',cache:'no-store'}),d=r.headers.get('date'),t1=Date.now();if(d){const sv=new Date(d).getTime();if(sv>0)SKEW=sv+(t1-t0)/2-t1}}catch{}};
syncClock();setInterval(syncClock,300000);

/* ---------- ثوابت ---------- */
const CD=5200,SUMWAIT=2400,BTW=7500,SHOVE_CD=1300,SHOVE_R=1.35;
const OPTS={armode:{l:'🎮 نظام اللعب',d:'mix',a:[['mix','🔀 تحديات متنوّعة'],['race','🏁 سباق بس'],['battle','🥊 معركة بس'],['stars','⭐ نجوم بس'],['tiles','🧊 بلاطات بس']]},
 arkp:{l:'🎯 نسبة التأهّل',d:'norm',a:[['norm','عادية (حوالي النص)'],['hard','صعبة (التلت تقريبًا)']]}};
const optR=(r,k)=>{const o=OPTS[k];return optRow(r,k,o.l,o.a.map(x=>[x[0],x[1]]),o.d)};
const SB_URL='https://khkipdgajuvmjfznygkp.supabase.co',SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtoa2lwZGdhanV2bWpmem55Z2twIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1ODg0NjUsImV4cCI6MjExMjE2NDQ2NX0.a4BLyxSpPDdLBgv4oHPJS3fVaGGQp8UUyXbFO3Ea4P0';

/* ---------- CSS ---------- */
if(!document.getElementById('arcss')){const s=document.createElement('style');s.id='arcss';s.textContent=`
.ar{position:relative;max-width:820px;margin:0 auto;user-select:none;-webkit-user-select:none}
.ar .ibr{display:flex;gap:8px;align-items:center;justify-content:space-between;margin-bottom:8px;flex-wrap:wrap;min-height:46px;padding:4px 2px}
.ar .chp{font:800 14px Changa;padding:3px 12px;border-radius:20px;background:linear-gradient(135deg,#ff7a3a,#c0267a);color:#fff;box-shadow:0 0 12px #ff7a3a66;white-space:nowrap}
.ar .tm{flex:1;min-width:90px;text-align:center;font:900 22px Changa;color:#ffd24a}.ar .tm small{display:block;font:700 10.5px Cairo;color:#b9c3ff;margin-top:-3px}
.ar .tm.hot{color:#ff6b86;animation:arbl .5s infinite alternate}@keyframes arbl{to{opacity:.55}}
.ar .vw{position:relative;width:100%;aspect-ratio:16/10;background:#7fd0ff;border-radius:14px;overflow:hidden;border:2px solid #3a2a5a;touch-action:none}
.ar canvas{width:100%;height:100%;display:block;touch-action:none}
.ar .tl{position:absolute;top:8px;inset-inline-start:8px;z-index:3;background:#0b0820c4;border:1px solid #ffffff22;border-radius:12px;padding:6px 9px;font-size:12px;line-height:1.5;pointer-events:none;min-width:120px;max-width:44%}
.ar .tl .tlh{display:flex;justify-content:space-between;gap:10px;margin-bottom:3px;padding-bottom:3px;border-bottom:1px solid #ffffff1f;font-weight:800}
.ar .tl .tli{display:flex;justify-content:space-between;gap:8px;margin:1px 0}.ar .tl .tln{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ar .tl .tli.me .tln{color:#8dffc8}.ar .tl .tli.out .tln{text-decoration:line-through;opacity:.55}.ar .tl .tlr{font-size:11px;opacity:.9;white-space:nowrap}
.ar .fnb{position:absolute;top:44px;left:50%;transform:translateX(-50%);z-index:7;background:#2b2f4aee;color:#fff;font:800 13px Cairo;padding:6px 14px;border-radius:12px;border:2px solid #fff6;pointer-events:none;white-space:nowrap;animation:arfn .25s}
.ar .fnb.ok{background:#12603fee}.ar .fnb.am{background:#a86a00ee}.ar .fnb.bd{background:#c0102aee}@keyframes arfn{from{transform:translate(-50%,-8px) scale(.8);opacity:0}}.ar .fnb[hidden]{display:none}
.ar .ctl{position:absolute;inset:auto 0 0 0;height:150px;z-index:4;pointer-events:none;direction:ltr}
.ar .joy{position:absolute;left:10px;bottom:10px;width:112px;height:112px;border-radius:50%;background:#ffffff26;border:2px solid #ffffff55;pointer-events:auto;touch-action:none}
.ar .joy i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:#ffffffaa;border:2px solid #fff}
.ar .acts{position:absolute;right:8px;bottom:8px;display:flex;gap:10px;align-items:flex-end;pointer-events:auto}
.ar .ab{font:900 15px Changa;border-radius:50%;border:3px solid #fff8;color:#fff;cursor:pointer;touch-action:none;box-shadow:0 4px 0 #0007;display:grid;place-items:center;line-height:1.05;text-align:center;padding:0}
.ar .ab.jp{width:84px;height:84px;background:radial-gradient(circle at 35% 30%,#46e0a8,#12905f)}.ar .ab.sh{width:64px;height:64px;background:radial-gradient(circle at 35% 30%,#ff7a8a,#b3122c);font-size:13px;position:relative}
.ar .ab b{display:block;font-size:24px;line-height:1}.ar .ab:active{transform:translateY(3px);box-shadow:none}.ar .ab.cd{filter:grayscale(.7) brightness(.8)}
.ar .ab[hidden]{display:none}
.ar .ov{position:absolute;inset:0;z-index:6;display:grid;place-items:center;padding:10px;text-align:center;pointer-events:none}
.ar .ov .cdc{background:linear-gradient(135deg,#1a0f3acc,#3a1a6acc);border:2px solid #ffd24a;border-radius:20px;padding:14px 22px;max-width:420px;backdrop-filter:blur(4px);animation:arpop .45s cubic-bezier(.2,1.5,.4,1)}
.ar .ov .ico{font-size:54px;line-height:1}.ar .ov h3{margin:4px 0;font:900 26px Changa;color:#ffd24a}.ar .ov p{margin:3px 0;color:#fff;font:600 14px Cairo}.ar .ov .q{display:inline-block;margin-top:6px;background:#2ee59d;color:#042a1a;font:800 13px Cairo;padding:2px 12px;border-radius:14px}
.ar .ov.out .cdc{border-color:#ff5470}.ar .ov.out h3{color:#ff8da1}.ar .ov.done .cdc{border-color:#2ee59d}.ar .ov.done h3{color:#8dffc8}
@keyframes arpop{from{transform:scale(.4);opacity:0}}
.ar .cdn{position:absolute;left:50%;top:26%;transform:translateX(-50%);z-index:7;pointer-events:none;font:900 clamp(60px,18vw,120px)/1 Changa;color:#ffd24a;-webkit-text-stroke:5px #2b1060;paint-order:stroke fill;text-shadow:0 5px 0 #2b1060,0 0 30px #ff7a3a;white-space:nowrap}
.ar .cdn[hidden]{display:none}.ar .cdn b{display:block;animation:arcdp .65s ease-out both}@keyframes arcdp{from{transform:scale(2.3);opacity:0}30%{opacity:1}to{transform:scale(1);opacity:1}}
.ar .spb{position:absolute;bottom:128px;left:50%;transform:translateX(-50%);z-index:5;background:#0b0820dd;color:#fff;font:700 13px Cairo;padding:5px 14px;border-radius:14px;pointer-events:auto;cursor:pointer;white-space:nowrap}
.ar.fs{position:fixed;inset:0;height:100vh;height:100dvh;width:100vw;z-index:30;max-width:none;margin:0;padding:max(6px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));background:#0a0620;display:flex;flex-direction:column;box-sizing:border-box}
.ar.fs .vw{flex:1;min-height:0;aspect-ratio:auto;border-radius:12px}.ar.fs .ibr{margin-bottom:4px}
html.arfs,html.arfs body,html.arfit,html.arfit body{overflow:hidden;overscroll-behavior:none}
.ar.fit{display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;max-width:none}.ar.fit .vw{flex:1;min-height:0;aspect-ratio:auto}
@media(min-width:900px){.ar.fs .ab.jp{width:104px;height:104px}.ar.fs .ab.sh{width:78px;height:78px}.ar.fs .joy{width:150px;height:150px}.ar.fs .joy i{width:62px;height:62px;margin:-31px}}
@media(max-height:520px){.ar.fs .ibr{margin-bottom:2px;gap:4px}.ar.fs .joy{width:94px;height:94px}.ar.fs .joy i{width:38px;height:38px;margin:-19px}.ar.fs .ab.jp{width:72px;height:72px}.ar.fs .ab.sh{width:54px;height:54px}.ar.fs .tl{font-size:10.5px;padding:4px 6px;max-width:40%}.ar.fs .ctl{height:110px}.ar.fs .spb{bottom:96px}}
.ar .res{background:linear-gradient(160deg,#150c34,#241052);border:2px solid #3a2a5a}.ar .rrow{display:flex;align-items:center;gap:10px;padding:5px 8px;margin:4px 0;border-radius:12px;background:#0b0822;border:1px solid #3a2a5a;text-align:start}
.ar .rrow b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ar .rrow img{width:38px;height:38px;flex:none}.ar .rrow.q{border-color:#2ee59d;background:linear-gradient(90deg,#12402f88,#0b0822)}.ar .rrow.x{opacity:.62}
.ar .rrow .rk{width:26px;text-align:center;font:900 16px Changa;color:#ffd24a}.ar .rrow.me{outline:2px solid #ffd24a}.ar .rrow .tag{font:800 12px Cairo;white-space:nowrap}
.ar .nx{display:inline-block;margin-top:6px;background:#ffd24a;color:#241000;font:900 15px Changa;padding:4px 16px;border-radius:16px}
.ar .pod{display:flex;align-items:flex-end;justify-content:center;gap:8px;margin:12px 0 6px;direction:ltr}.ar .pod .st{flex:1;max-width:120px;text-align:center}
.ar .pod .st img{width:78px;height:78px;animation:arjmp 1s ease-in-out infinite alternate}.ar .pod .st.p1 img{width:96px;height:96px}.ar .pod .st:nth-child(2) img{animation-delay:.25s}.ar .pod .st:nth-child(3) img{animation-delay:.5s}
@keyframes arjmp{to{transform:translateY(-10px)}}
.ar .pod .bar{border-radius:10px 10px 0 0;color:#241000;font:900 24px Changa;padding:6px 0}.ar .pod .p1 .bar{height:84px;background:linear-gradient(#ffe27a,#ffb400)}.ar .pod .p2 .bar{height:60px;background:linear-gradient(#e6ebff,#aeb8e8)}.ar .pod .p3 .bar{height:44px;background:linear-gradient(#ffc08a,#d9803a)}
.ar .pod .nm{font:800 13px Cairo;margin-bottom:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(prefers-reduced-motion:reduce){.ar .tm.hot,.ar .fnb,.ar .ov .cdc,.ar .cdn b,.ar .pod .st img{animation:none}}
`;document.head.appendChild(s)}

/* ---------- حالة ---------- */
const nameOf=(r,u)=>((r.players[u]||{}).name||'؟');
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const aliveIn=(r,st)=>(st.alive||[]).filter(u=>r.players[u]);
const typeOf=st=>(CHALLENGES[st.ch]||CHALLENGES.race).type;
const pms=st=>NOW()-st.t0-CD;                         /* ms من لحظة الانطلاق */
let C=null,CK='',ME=null,POS={},KEYS={},JOY={x:0,y:0},JQ=0,SHQ=0,RAF=0,CV=null,CTX=null,LAST=0,SENT=0,KS=null,SP={x:0,y:0,z:0,i:0},FXL=[],FXID=0;
let SEEN={},BNT=0,SPI=0,HUDT=0,CDN=-9,INTRO='',LBT=0,FINW=0;
let UNS=null,PRID=null,RT=null,RTBAD=false,SHK=0;const RM=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch{return false}};
const GOOC={race:'#ffd0e6',battle:'#ffc870',stars:'#d8c8ff',tiles:'#ffffff'};

/* ---------- الشبكة ---------- */
function sendPos(force){const now=performance.now();if(!ME||!RT||!ctx.CR||RT.rid!==ctx.CR.id)return;if(!force&&now-SENT<125)return;
  const P=ME.P,fl=(P.stun>0?1:0)|(!P.onG?2:0)|((Math.hypot(P.vx,P.vz)>1.2)?4:0)|(ME.dead?8:0)|(ME.done?16:0)|(P.dash>0?32:0);
  if(!force&&!fl&&!ME.sn&&now-SENT<900&&Math.hypot(P.vx,P.vz)<.1)return;
  SENT=now;const f=n=>+n.toFixed(2);
  try{RT.ch.send({type:'broadcast',event:'p',payload:{u:me(),x:f(P.x),y:f(P.y),z:f(P.z),vx:f(P.vx),vz:f(P.vz),f:f(P.fy),l:fl,s:ME.stars|0}})}catch{}}
function sendX(o){if(RT&&ctx.CR&&RT.rid===ctx.CR.id){try{RT.ch.send({type:'broadcast',event:'x',payload:{u:me(),...o}})}catch{}}}
function onPos(d){const u=d&&d.u;if(!u||u===me())return;const p=POS[u]||(POS[u]={x:d.x,y:d.y,z:d.z,ph:0,tum:0,fy:d.f||0,sm:0});
  p.tx=d.x;p.ty=d.y;p.tz=d.z;p.vx=d.vx||0;p.vz=d.vz||0;p.tf=d.f||0;p.l=d.l|0;p.s=d.s|0;p.at=performance.now()}
function onX(d){if(!d||d.u===me())return;
  if(d.k==='h'&&d.t===me()&&ME&&!ME.dead&&!ME.done&&C&&ctx.CR&&ctx.CR.state&&ctx.CR.state.phase==='play'&&pms(ctx.CR.state)>0){knock(ME.P,d.ix,d.iz,d.iy,.8);ME.P.knockT=.25;SHK=RM()?0:.5;sfx('bad');fxAdd('burst',ME.P.x,ME.P.y+.6,ME.P.z,.5,'#fff');try{navigator.vibrate&&navigator.vibrate(50)}catch{}}
  else if(d.k==='c'&&C&&C.stars[d.i]){C.stars[d.i].got=1}
  else if(d.k==='t'&&C&&C.tiles[d.i]&&typeof d.f==='number'){const t=C.tiles[d.i];if(d.f<t.fall)t.fall=d.f}}
function rtOpen(rid){return import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm').then(m=>new Promise(res=>{
    const sb=m.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false},realtime:{params:{eventsPerSecond:12}}});
    const ch=sb.channel('gz-arn-'+rid,{config:{broadcast:{self:false}}});
    ch.on('broadcast',{event:'p'},m=>onPos(m.payload)).on('broadcast',{event:'hi'},()=>{sendPos(true)}).on('broadcast',{event:'x'},m=>onX(m.payload));
    const to=setTimeout(()=>{try{sb.removeChannel(ch)}catch{}res(null)},8000);
    ch.subscribe(stt=>{if(stt==='SUBSCRIBED'){clearTimeout(to);res({sb,ch,rid})}else if(stt==='CHANNEL_ERROR'||stt==='TIMED_OUT'){clearTimeout(to);res(null)}})})).catch(()=>null)}
function posListen(r){if(PRID===r.id)return;posStop();PRID=r.id;RTBAD=false;
  rtOpen(r.id).then(rt=>{if(PRID!==r.id){if(rt)try{rt.sb.removeChannel(rt.ch)}catch{}return}
    if(rt){RT=rt;try{rt.ch.send({type:'broadcast',event:'hi',payload:{}})}catch{}sendPos(true)}else{RTBAD=true;toast('⚠️ الاتصال اللحظي مش شغّال — صراع الأرينا محتاج اتصال مباشر','bad')}});
  listen(posStop)}
function posStop(){if(RT){try{RT.sb.removeChannel(RT.ch)}catch{}RT=null}PRID=null;if(RAF){cancelAnimationFrame(RAF);RAF=0}fsOff();try{GZFS.exit()}catch{}unbind();ME=null;C=null;CK=''}

/* ---------- إدخال ---------- */
function bind(){if(KS)return;
  const dn=e=>{if(/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))return;const k=e.key.toLowerCase();
    if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){KEYS[k]=1;if(k.startsWith('arrow'))e.preventDefault()}
    if(k===' '){e.preventDefault();JQ=performance.now()}if(k==='shift'||k==='f'||k==='e')SHQ=performance.now()};
  const up=e=>{delete KEYS[e.key.toLowerCase()]};KS=[dn,up];addEventListener('keydown',dn);addEventListener('keyup',up)}
function unbind(){if(!KS)return;removeEventListener('keydown',KS[0]);removeEventListener('keyup',KS[1]);KS=null;KEYS={}}

/* ---------- مؤثّرات ---------- */
function fxAdd(k,x,y,z,l,c,s){FXL.push({k,x,y,z,t:performance.now(),l:l||.6,c,s,id:++FXID});if(FXL.length>90)FXL.shift()}
function banner(t,k){const b=$('#arbn');if(!b)return;b.textContent=t;b.className='fnb'+(k?' '+k:'');b.hidden=false;BNT=performance.now()+2400}

/* ---------- اللاعب المحلي ---------- */
const spawnOf=(st,u)=>{const i=Math.max(0,(st.alive||[]).indexOf(u));return C.spawns[i%C.spawns.length]};
function resetMe(r,st){const sp=spawnOf(st,me());ME={P:newPlayer(sp),v:st.v,rd:st.rd,dead:false,done:false,stars:0,maxZ:0,cd:0,shv:0,hit:{},sn:0,fin:st.fin&&st.fin[me()]!=null};
  ME.P.fy=C.ch==='race'?0:Math.atan2(-sp.x,-sp.z);if(ME.fin){if(typeOf(st)==='race')ME.done=true;else ME.dead=true}
  POS={};SEEN={};FXL=[];SP={x:sp.x,y:sp.y,z:sp.z,i:0};INTRO='';CDN=-9;sendPos(true)}
const myScore=(st,fin)=>{const ty=typeOf(st),ms=Math.max(0,Math.floor(pms(st)));
  if(ty==='race')return fin?2000000-ms:Math.floor(Math.max(0,ME.maxZ)*1000);
  if(ty==='stars')return (ME.stars|0)*1000+hs(me()+st.v+st.rd)%1000;
  if(fin)return Math.min(ms,999999);
  const P=ME.P,d=Math.hypot(P.x,P.z);return 1000000+Math.max(0,20000-Math.floor(d*1000))}
function writeFin(st,v){if(!ME||ME.fin)return;ME.fin=true;upd({['state.fin.'+me()]:v}).catch(()=>{})}
function respawn(st){const P=ME.P,ty=typeOf(st);
  if(C.ch==='race'){const cp=C.cps[Math.min(ME.cpi||0,C.cps.length-1)];Object.assign(P,newPlayer({x:cp.x+(Math.random()-.5)*3,y:cp.y+.1,z:cp.z}));P.inv=1;P.fy=0;fxAdd('ring',P.x,P.y,P.z,.8,'#fff')}
  else if(ty==='stars'){Object.assign(P,newPlayer({x:(Math.random()-.5)*6,y:6,z:(Math.random()-.5)*6}));P.inv=1.2;P.stun=.6;fxAdd('ring',P.x,P.y-5,P.z,.8,'#fff')}}
function onEvents(r,st,ev){for(const e of ev){
  if(e==='jump')sfx('pop');
  else if(e==='land'){fxAdd('burst',ME.P.x,ME.P.y+.1,ME.P.z,.35,'#fff')}
  else if(e==='bump'){SHK=RM()?0:.55;sfx('bad');fxAdd('burst',ME.P.x,ME.P.y+.6,ME.P.z,.5,'#ffd24a');try{navigator.vibrate&&navigator.vibrate(60)}catch{}}
  else if(e==='fall'){fxAdd('splash',ME.P.x,C.killY+2.5,ME.P.z,1.1,GOOC[C.ch]);
    if(typeOf(st)==='stand'){if(!ME.dead){ME.dead=true;ME.deadAt=performance.now();writeFin(st,myScore(st,true));sfx('bad');sendPos(true)}}
    else{sfx('bad');respawn(st);banner(C.ch==='race'?'↩ رجعت لآخر نقطة حفظ':'↩ وقعت! رجعت للمنصّة','bd')}}}}
function finishRace(r,st){if(ME.done)return;ME.done=true;writeFin(st,myScore(st,true));sfx('win');confetti(40);fxAdd('txt',ME.P.x,ME.P.y+1.8,ME.P.z,1.6,'#ffd24a','🏁');sendPos(true)}
function touchTile(i){const t=C.tiles[i];if(!t||t.touched)return;t.touched=1;const f=pms(ctx.CR.state)/1000+.75;if(f<t.fall){t.fall=f;sendX({k:'t',i,f})}}

/* ---------- الإطار ---------- */
function specTarget(r,st){const L=aliveIn(r,st).filter(u=>u!==me()&&POS[u]&&!(POS[u].l&8));return L.length?L[SPI%L.length]:null}
function frame(){
  if(!CV||!CV.isConnected){RAF=0;fsOff();return}
  const r=ctx.CR;if(!r||r.status!=='playing'||!r.state||!r.state.col||(r.state.phase!=='play'&&r.state.phase!=='sum')){RAF=0;return}
  const st=r.state,now=performance.now(),dt=Math.min(.06,(now-LAST)/1000||.016);LAST=now;
  const key=st.v+':'+st.rd;if(CK!==key||!C){C=buildCourse(st.ch,st.seed,Math.max(2,(st.alive||[]).length));CK=key;ME=null}
  const inRound=(st.alive||[]).includes(me());
  if(inRound&&(!ME||ME.v!==st.v||ME.rd!==st.rd))resetMe(r,st);
  if(!inRound&&ME){ME=null}
  const vw=CV.clientWidth,vh=CV.clientHeight,dpr=Math.min(1.5,window.devicePixelRatio||1),W=Math.round(vw*dpr),Hh=Math.round(vh*dpr);if(CV.width!==W||CV.height!==Hh){CV.width=W;CV.height=Hh}
  const pt=pms(st),tS=Math.max(0,pt)/1000,live=st.phase==='play'&&pt>=0;
  const ty=typeOf(st);
  /* محاكاة اللاعب */
  if(ME&&!ME.dead&&!ME.done){const P=ME.P;let mx=(KEYS.d||KEYS.arrowright?1:0)-(KEYS.a||KEYS.arrowleft?1:0)+JOY.x,mz=(KEYS.w||KEYS.arrowup?1:0)-(KEYS.s||KEYS.arrowdown?1:0)-JOY.y;
    if(!live){mx=mz=0}const jmp=live&&JQ&&now-JQ<140;if(jmp)JQ=0;
    if(live&&SHQ&&now-SHQ<160){SHQ=0;shove()}
    let rem=dt;while(rem>0){const h=Math.min(rem,1/60);rem-=h;const ev=stepPlayer(C,P,{mx,mz,jump:jmp&&rem===dt-h},live?pt/1000-rem:0,live?h:0);if(live||ev.length)onEvents(r,st,ev);if(ME.dead)break}
    if(!live&&P.onG){P.vx=P.vz=0}
    ME.maxZ=Math.max(ME.maxZ,P.z);if(live&&P.onG&&Math.hypot(P.vx,P.vz)>4&&now-(ME.dt||0)>(P.dash>0?45:120)){ME.dt=now;fxAdd('dust',P.x-Math.sin(P.fy)*.3,P.y+.06,P.z-Math.cos(P.fy)*.3,.45)}
    if(live&&C.ch==='race'){for(let i=0;i<C.cps.length;i++)if(P.z>=C.cps[i].z&&P.onG&&i>(ME.cpi||0)){ME.cpi=i;banner('💾 نقطة حفظ','ok');sfx('tick')}
      if(P.z>=C.finishZ&&P.onG&&P.y>3)finishRace(r,st)}
    if(live&&P.onG&&P.gs&&P.gs.tid!=null)touchTile(P.gs.tid);
    if(live&&ty==='stars'){for(const s of C.stars){if(s.got||tS<s.t0)continue;const dx=s.x-P.x,dz=s.z-P.z,dy=.9-(P.y+.4);if(dx*dx+dz*dz+dy*dy<1.25){s.got=1;ME.stars++;sendX({k:'c',i:s.id});sfx('tick');fxAdd('burst',s.x,.9,s.z,.5,'#ffd24a');ME.sn=1}}}
    /* تصادم ناعم مع اللاعبين */
    if(live)for(const u of aliveIn(r,st)){if(u===me())continue;const o=POS[u];if(!o||(o.l&8))continue;const dx=P.x-o.x,dz=P.z-o.z,d=Math.hypot(dx,dz);if(d<.8&&d>.001&&Math.abs(P.y-o.y)<1){const k=(.8-d)*.5;P.x+=dx/d*k;P.z+=dz/d*k}}
    if(ME.shv>0){ME.shv-=dt;for(const u of aliveIn(r,st)){if(u===me()||ME.hit[u])continue;const o=POS[u];if(!o||(o.l&24))continue;const dx=o.x-P.x,dz=o.z-P.z,d=Math.hypot(dx,dz);if(d<SHOVE_R&&Math.abs(o.y-P.y)<1.2){ME.hit[u]=1;const nx=dx/(d||1),nz=dz/(d||1);sendX({k:'h',t:u,ix:+(nx*11).toFixed(2),iz:+(nz*11).toFixed(2),iy:5.6});sfx('go');fxAdd('burst',o.x,o.y+.6,o.z,.5,'#fff');fxAdd('txt',o.x,o.y+1.6,o.z,.8,'#ff8a3a','💥')}}}
    sendPos(false)}
  /* كاميرا */
  let tg=null;if(ME&&!ME.dead)tg=ME.P;else{const u=specTarget(r,st);if(u){const o=POS[u];tg={x:o.x,y:o.y,z:o.z}}else if(ME)tg=ME.P}
  if(tg){const k=1-Math.exp(-dt*(ME&&!ME.dead?7:4));SP.x+=(tg.x-SP.x)*k;SP.z+=(tg.z-SP.z)*k;SP.y+=(tg.y-SP.y)*(1-Math.exp(-dt*3.2))}
  /* الكيانات */
  const ents=[];const tt=live||pt<0?tS:tS;
  for(const u of aliveIn(r,st)){const col=st.col[u];
    if(u===me()&&ME){const P=ME.P;if(ME.dead)continue;ents.push({x:P.x,y:P.y,z:P.z,gy:groundTop(C,tt,P.x,P.z,P.y+.3),fy:P.fy,col,name:nameOf(r,u),me:1,run:Math.hypot(P.vx,P.vz)>1.2&&P.onG,ph:P.ph*(Math.hypot(P.vx,P.vz)/SPEED+.3)*.9,stun:P.stun,air:!P.onG,vy:P.vy,tum:P.tum,sq:P.sq,alpha:P.inv>0?.55+.3*Math.sin(now*.03):1,mark:ME.done?'🏁':''});continue}
    const o=POS[u];if(!o||o.tx==null||(o.l&8))continue;const k=1-Math.exp(-dt*12),ex=(now-o.at)/1000;
    o.x+=(o.tx+o.vx*Math.min(ex,.25)-o.x)*k;o.y+=(o.ty-o.y)*k;o.z+=(o.tz+o.vz*Math.min(ex,.25)-o.z)*k;o.fy+=(((o.tf-o.fy)+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*12);
    const sp=Math.hypot(o.vx,o.vz);o.ph+=dt*(sp/SPEED+.3)*.9;const stun=(o.l&1)?.5:0;o.tum=stun?(o.tum||0)+dt*9:(o.tum||0)*Math.max(0,1-dt*10);
    ents.push({x:o.x,y:o.y,z:o.z,gy:groundTop(C,tt,o.x,o.z,o.y+.3),fy:o.fy,col,name:nameOf(r,u),run:sp>1.2&&!(o.l&2),ph:o.ph,stun,air:!!(o.l&2),vy:(o.l&2)?1:0,tum:o.tum,sq:0,mark:(o.l&16)?'🏁':''})}
  const g=CTX;g.setTransform(1,0,0,1,0,0);
  SHK*=Math.exp(-dt*7);const cm=SHK>.02?{x:SP.x+(Math.random()-.5)*SHK,y:SP.y+(Math.random()-.5)*SHK*.6,z:SP.z}:SP;
  draw(g,W,Hh,C,tt,cm,ents,FXL,now);
  /* HUD */
  if(now-HUDT>120){HUDT=now;hud(r,st,pt)}
  if(BNT&&now>BNT){BNT=0;const b=$('#arbn');if(b)b.hidden=true}
  RAF=requestAnimationFrame(frame)}
function shove(){if(!ME||ME.dead||ME.done)return;const now=performance.now();if(now<ME.cd||ME.P.stun>0)return;ME.cd=now+SHOVE_CD;ME.P.dash=.2;ME.shv=.32;ME.hit={};sfx('go');fxAdd('ring',ME.P.x,ME.P.y+.4,ME.P.z,.4,'#fff')}
ACT.arshove=()=>{SHQ=performance.now()};ACT.arjump=()=>{JQ=performance.now()};
ACT.arspec=()=>{SPI++};

/* ---------- الواجهة (HUD) ---------- */
const clk=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function ovSet(k,html,cls){const h=$('#arov');if(!h||INTRO===k)return;INTRO=k;h.innerHTML=html?`<div class="ov ${cls||''}">${html}</div>`:''}
function progOf(r,st,u){const ty=typeOf(st);if(ty==='race'){if(st.fin&&st.fin[u]!=null)return 1e6-(2000000-st.fin[u])/1000;const p=u===me()&&ME?ME.P.z:(POS[u]?POS[u].tz:0);return p||0}
  if(ty==='stars')return u===me()&&ME?ME.stars:(POS[u]?POS[u].s:0);return (st.fin&&st.fin[u]!=null)?-1:1}
function hud(r,st,pt){
  if(!$('#artm'))return;const ch=CHALLENGES[st.ch]||CHALLENGES.race,al=aliveIn(r,st),ty=typeOf(st),inR=(st.alive||[]).includes(me());
  $('#archp').textContent=ch.ico+' '+ch.name+' • جولة '+st.rd;
  const endAt=Math.min(st.t0+CD+ch.dur*1000,st.endAt||1e18),left=endAt-NOW(),tm=$('#artm');
  tm.className='tm'+(pt>=0&&left<10000&&st.phase==='play'?' hot':'');
  tm.innerHTML=pt<0?`استعدّ!<small>${esc(ch.name)}</small>`:`${clk(left)}<small>${st.endAt&&st.endAt<st.t0+CD+ch.dur*1000?'الباب بيقفل!':'الوقت'} • يتأهّل ${st.keep} من ${al.length}</small>`;
  /* لوحة لحظية */
  const fin=st.fin||{},rows=al.map(u=>({u,p:progOf(r,st,u),f:fin[u]!=null,mine:u===me()}));
  rows.sort((a,b)=>ty==='stand'?(b.p-a.p):(b.p-a.p));
  const show=rows.slice(0,5);if(!show.some(x=>x.mine)){const m=rows.find(x=>x.mine);if(m)show.push(m)}
  const res=x=>ty==='race'?(x.f?'🏁':Math.round(Math.max(0,x.p)/C.finishZ*100)+'%'):ty==='stars'?'⭐ '+x.p:(x.f?'💀':'🟢');
  const lv=ty==='stand'?al.filter(u=>fin[u]==null).length:al.filter(u=>fin[u]!=null).length;
  $('#artl').innerHTML=`<div class="tlh"><span>${ty==='race'?'🏁 عدّوا '+lv:ty==='stars'?'⭐ نجوم':'🟢 واقفين '+lv}</span><span>👥 ${al.length}</span></div>`+show.map(x=>`<div class="tli${x.mine?' me':''}${ty==='stand'&&x.f?' out':''}"><span class="tln">${esc(nameOf(r,x.u))}</span><span class="tlr">${res(x)}</span></div>`).join('');
  /* أحداث من الحالة */
  for(const u of Object.keys(fin)){if(SEEN[u])continue;SEEN[u]=1;if(u===me()||!al.includes(u))continue;
    if(ty==='race'){banner('🏁 '+nameOf(r,u)+' عدّى الخط!','am');sfx('tick')}else if(ty==='stand'){banner('💀 '+nameOf(r,u)+' وقع!','bd');sfx('bad')}}
  const ov=$('#arov');if(!ov)return;
  const jb=$('#arjmp'),sb=$('#arshv');if(jb&&sb){const off=!ME||ME.dead||ME.done||pt<0||st.phase!=='play';jb.hidden=sb.hidden=!inR;sb.classList.toggle('cd',!!ME&&performance.now()<ME.cd)}
  const el=NOW()-st.t0,cd=$('#arcd');
  if(cd){if(inR&&pt>=-1950&&pt<650&&st.phase==='play'&&!(ME&&(ME.dead||ME.done))){const n=pt<0?Math.ceil(-pt/650):0,txt=n>0?String(n):'انطلق!';if(CDN!==n){CDN=n;cd.hidden=false;cd.innerHTML='<b>'+txt+'</b>';sfx(n>0?'tick':'go')}}else if(!cd.hidden)cd.hidden=true}
  const sp=specTarget(r,st),spt=sp?`<div class="spb" data-a="arspec">👀 بتتفرّج على ${esc(nameOf(r,sp))} — دوس لتغيير اللاعب</div>`:'';
  if(!inR){ovSet('sp'+(sp||''),spt);return}
  if(ME&&ME.dead){ovSet('dead'+(sp||''),'<div class="spb" style="pointer-events:none;bottom:auto;top:84px;background:#c0102aee">😵 وقعت واتقصيت من الجولة دي</div>'+spt);return}
  if(ME&&ME.done){ovSet('done'+(sp||''),'<div class="spb" style="pointer-events:none;bottom:auto;top:84px;background:#12603fee">🏁 عدّيت الخط! استنى الباقيين…</div>'+spt);return}
  /* كارت التحدّي */
  if(el<3150){ovSet('in'+st.rd,`<div class="cdc"><div class="ico">${ch.ico}</div><h3>${esc(ch.name)}</h3><p>${esc(ch.desc)}</p><span class="q">يتأهّل ${st.keep} من ${al.length}</span></div>`,'')}
  else ovSet('','')}

/* ---------- بناء الواجهة ---------- */
function build(r,st){const root=$('#ar');if(!root)return;
  root.innerHTML=`<div class="ibr"><button class="btn ghost sm" data-a="leave">⬅ خروج</button><span class="chp" id="archp"></span><div class="tm" id="artm"></div><button class="btn ghost sm" data-a="sfx" title="الصوت"><span class="ms">volume_up</span></button><button class="btn ghost sm" data-a="arfs" title="تبديل: داخل الصفحة / ملء الشاشة">⛶</button></div>
  <div class="vw" id="arvw"><canvas id="arcv"></canvas><div class="tl" id="artl"></div><div class="fnb" id="arbn" hidden></div><div id="arov"></div><div class="cdn" id="arcd" hidden></div>
  <div class="ctl"><div class="joy" id="arjoy"><i id="arknob"></i></div><div class="acts"><button class="ab sh" id="arshv"><span><b>🥊</b>ادفع</span></button><button class="ab jp" id="arjmp"><span><b>🦘</b>اقفز</span></button></div></div></div>`;
  CV=$('#arcv');CTX=CV.getContext('2d');
  const joy=$('#arjoy'),kn=$('#arknob');let id=null;
  const mv=e=>{const b=joy.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;let dx=(e.clientX-cx)/(b.width/2),dy=(e.clientY-cy)/(b.height/2);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}JOY.x=dx;JOY.y=dy;kn.style.transform=`translate(${dx*30}px,${dy*30}px)`};
  joy.addEventListener('pointerdown',e=>{id=e.pointerId;joy.setPointerCapture(id);mv(e);e.preventDefault()});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});
  const end=e=>{if(e.pointerId===id){id=null;JOY.x=JOY.y=0;kn.style.transform=''}};joy.addEventListener('pointerup',end);joy.addEventListener('pointercancel',end);
  $('#arjmp').addEventListener('pointerdown',e=>{JQ=performance.now();e.preventDefault()});$('#arshv').addEventListener('pointerdown',e=>{SHQ=performance.now();e.preventDefault()});
  root.dataset.k=st.v+':'+st.rd;ME=null;INTRO='';CDN=-9;SEEN={};if(!FSM)FSM='full';try{GZFS.auto()}catch{}fsApply(root);bind();LAST=performance.now();if(!RAF)RAF=requestAnimationFrame(frame)}
function sync(r){const st=r.state,root=$('#ar');if(!root||!st||!st.col||(st.phase!=='play'&&st.phase!=='sum'))return;posListen(r);
  if(root.dataset.k!==st.v+':'+st.rd||!CV||!CV.isConnected)build(r,st);
  if(!RAF){LAST=performance.now();RAF=requestAnimationFrame(frame)}}

/* ---------- وضع العرض ---------- */
let FSAN=[],FSM='';try{FSM=localStorage.getItem('gz_imfs')||''}catch{}
function fsMode(root){if(FSM==='full'||FSM==='fit')return FSM;const t=root?root.getBoundingClientRect().top:0;return innerHeight-Math.max(0,t)<360?'full':'fit'}
function fsApply(root){root=root||$('#ar');if(!root)return;const H=document.documentElement;
  if(!root.classList.contains('fs')&&!FSAN.length)window.scrollTo(0,0);
  const m=fsMode(root);root.classList.toggle('fs',m==='full');root.classList.toggle('fit',m==='fit');H.classList.toggle('arfs',m==='full');H.classList.toggle('arfit',m==='fit');
  if(m==='full'){root.style.height='';
    if(!FSAN.length)for(let e=root.parentElement;e&&e!==H;e=e.parentElement){const cs=getComputedStyle(e);
      if(cs.transform!=='none'||cs.filter!=='none'||(cs.backdropFilter&&cs.backdropFilter!=='none')||/transform|filter|perspective/.test(cs.willChange)||cs.perspective!=='none'||/paint|layout|strict|content/.test(cs.contain)||cs.animationName!=='none'){
        FSAN.push([e,e.style.cssText]);const s=e.style;s.transform='none';s.filter='none';s.backdropFilter='none';s.willChange='auto';s.animation='none';s.contain='none';s.perspective='none'}}}
  else{FSAN.forEach(([e,c])=>{e.style.cssText=c});FSAN=[];root.style.height=Math.max(300,innerHeight-Math.max(0,root.getBoundingClientRect().top)-8)+'px'}}
addEventListener('resize',()=>{const r=$('#ar');if(r&&r.isConnected)fsApply(r)});
function fsOff(){const H=document.documentElement;H.classList.remove('arfs','arfit');FSAN.forEach(([e,c])=>{e.style.cssText=c});FSAN=[]}
ACT.arfs=()=>{const r=$('#ar');FSM=fsMode(r)==='fit'?'full':'fit';try{localStorage.setItem('gz_imfs',FSM)}catch{}fsApply(r);try{if(FSM==='full'&&document.documentElement.requestFullscreen&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{});else if(FSM==='fit'&&document.fullscreenElement)document.exitFullscreen()}catch{}};

/* ---------- الجولات: ترتيب وإقصاء ---------- */
const keepFor=(ch,n,hard)=>{if(n<=3)return 1;const ty=CHALLENGES[ch].type,k=ty==='race'?Math.ceil(n*(hard?.4:.58)):Math.ceil(n*(hard?.34:.5));return Math.max(1,Math.min(n-1,k))};
function pickCh(mode,prev,n,idx){if(mode&&mode!=='mix'&&CHALLENGES[mode])return mode;const order=['race','stars','tiles','battle'];let c=order[idx%4];if(n<=3&&(c==='race'||c==='stars'))c=idx%2?'battle':'tiles';if(n===2)c='battle';if(c===prev)c=c==='battle'?'tiles':'battle';return c}
const rankOf=(r,st)=>{const al=aliveIn(r,st),sc=u=>st.fin&&st.fin[u]!=null?st.fin[u]:-1;return al.slice().sort((a,b)=>sc(b)-sc(a)||hs(b+st.v+st.rd)-hs(a+st.v+st.rd))};
const isLead=r=>r.players[r.host]?r.host===me():r.playerIds.find(u=>r.players[u])===me();
const PEND={};
const mayAct=(r,k)=>{if(isLead(r))return true;const first=r.playerIds.find(u=>r.players[u]&&u!==r.host);if(me()!==first)return false;const n=NOW();if(!PEND[k])PEND[k]=n;return n-PEND[k]>4500};
function tick(r){
  const st=r.state;if(!st||!st.col)return;const now=NOW();
  if(st.phase==='end'){if(st.pv)return;lock('arf'+r.id+st.v,()=>{const ord=st.ord||[],i=ord.indexOf(me());if(i<0)return;
    const xp=i===0?120:i===1?85:i===2?65:Math.max(15,45-(i-3)*5),win=i===0;if(win){confetti(80);sfx('win')}else sfx('bad');
    return finalize('ar'+r.id+st.v,{xp,win,g:'arena',sc:'المركز '+(i+1)+' من '+(st.tot||ord.length)})});return}
  const ch=CHALLENGES[st.ch]||CHALLENGES.race,key=st.v+':'+st.rd,al=aliveIn(r,st);
  if(st.phase==='play'){const playEnd=st.t0+CD+ch.dur*1000,end=Math.min(playEnd,st.endAt||1e18);let act='';
    if(now>=end)act='sum';
    else if(now>st.t0+CD&&!st.endAt){const fin=st.fin||{},done=al.filter(u=>fin[u]!=null).length;
      if(ch.type==='race'&&(done>=st.keep||done>=al.length))act='end';else if(ch.type==='stand'&&!st.pv&&al.length-done<=st.keep)act='end'}
    if(act&&mayAct(r,act+key)){
      if(act==='sum')lock('arsum'+r.id+key,()=>upd({'state.phase':'sum','state.ts':end}));
      else{const fin=st.fin||{},done=al.filter(u=>fin[u]!=null).length,all=ch.type==='race'?done>=al.length:al.length-done<=0;lock('arend'+r.id+key,()=>upd({'state.endAt':now+(all?800:ch.type==='race'?5500:2200)}))}}
    return}
  if(st.phase==='sum'){
    if(ME&&!ME.fin&&(st.alive||[]).includes(me())){writeFin(st,myScore(st,false))}
    const fin=st.fin||{},all=al.every(u=>fin[u]!=null);
    if((all||now>=st.ts+SUMWAIT)&&mayAct(r,'s'+key)){lock('arres'+r.id+key,()=>resolve(r,st))}return}
  if(st.phase==='between'){if(now>=st.nx&&mayAct(r,'b'+key)){lock('arnx'+r.id+key,()=>nextRound(r,st))}}}
function resolve(r,st){const rank=rankOf(r,st),keep=st.pv?rank.length:Math.min(st.keep,Math.max(1,rank.length-(rank.length>1?1:0))),qual=rank.slice(0,keep),elim=rank.slice(keep),el=[...(st.el||[]),...(elim.length?[elim]:[])];
  if(qual.length<=1&&!st.pv){const ord=[qual[0],...el.slice().reverse().flat()].filter(Boolean),o={'state.phase':'end','state.champ':qual[0]||'','state.ord':ord,'state.rank':rank,'state.el':el,'state.et':st.ts+SUMWAIT};
    ord.forEach((u,i)=>{if(r.players[u])o[`players.${u}.score`]=ctx.increment(i===0?100:i===1?60:i===2?40:20)});return upd(o)}
  const nm=(st.mode&&st.mode!=='mix')?st.mode:pickCh('mix',st.ch,qual.length,st.rd);
  return upd({'state.phase':'between','state.rank':rank,'state.qual':qual,'state.el':el,'state.nx':st.ts+SUMWAIT+BTW,'state.nxc':nm})}
function nextRound(r,st){const alive=(st.qual||[]).filter(u=>r.players[u]);if(alive.length<=1&&!st.pv){const ord=[alive[0],...(st.el||[]).slice().reverse().flat()].filter(Boolean);return upd({'state.phase':'end','state.champ':alive[0]||'','state.ord':ord,'state.et':st.nx})}
  const n=alive.length,chn=st.nxc&&CHALLENGES[st.nxc]?st.nxc:pickCh(st.mode,st.ch,n,st.rd);
  return upd({'state.rd':st.rd+1,'state.ch':chn,'state.alive':alive,'state.t0':st.nx+700,'state.seed':hs(st.v+':'+(st.rd+1)),'state.keep':keepFor(chn,n,st.hard),'state.fin':{},'state.endAt':0,'state.phase':'play','state.ts':0,'state.qual':[],'state.rank':[],'state.nxc':''})}

/* ---------- شاشات النتايج ---------- */
const jimg=(st,u,sz=38)=>`<img src="${jellyURL(st.col[u]||0,96)}" width="${sz}" height="${sz}" alt="">`;
function resTxt(st,u){const f=(st.fin||{})[u],ty=(CHALLENGES[st.ch]||CHALLENGES.race).type;if(f==null)return 'ما خلّصش';
  if(ty==='race')return f>=1000000?'🏁 '+((2000000-f)/1000).toFixed(2)+'ث':'وقف عند '+Math.round(f/1000)+'م';
  if(ty==='stars')return '⭐ '+Math.floor(f/1000);return f>=1000000?'💪 نجا لآخر الجولة':'وقع بعد '+(f/1000).toFixed(1)+'ث'}
function betweenHtml(r,st){const rank=st.rank||[],q=new Set(st.qual||[]),nx=CHALLENGES[st.nxc],left=Math.max(0,Math.ceil((st.nx-NOW())/1000)),ch=CHALLENGES[st.ch]||CHALLENGES.race;
  const rows=rank.map((u,i)=>`<div class="rrow ${q.has(u)?'q':'x'}${u===me()?' me':''}"><span class="rk">${i+1}</span>${jimg(st,u)}<b>${esc(nameOf(r,u))}${u===me()?' (إنت)':''}</b><span class="muted small">${esc(resTxt(st,u))}</span><span class="tag">${q.has(u)?'✅ تأهّل':'❌ خرج'}</span></div>`).join('');
  const mq=q.has(me()),inR=rank.includes(me());
  return `<div class="ar" id="ar"><div class="card center res"><div style="font-size:50px">${ch.ico}</div><h2 class="ch">نتيجة ${esc(ch.name)}</h2>
  <p class="${inR?(mq?'gold':'muted'):'muted'}">${inR?(mq?'🎉 كمّلت للجولة الجاية!':'😵 اتقصيت — تقدر تتفرّج على الباقيين'):'👀 بتتفرّج'}</p>
  <div style="margin:8px 0">${rows}</div>${nx?`<p class="muted">الجولة الجاية: <b class="gold">${nx.ico} ${esc(nx.name)}</b></p>`:''}<div class="nx" id="arnxt">${left}</div></div></div>`}
function endHtml(r,st){const ord=st.ord||[],host=r.host===me(),i=ord.indexOf(me()),xp=i<0?0:i===0?120:i===1?85:i===2?65:Math.max(15,45-(i-3)*5);
  const pd=[1,0,2].map(k=>ord[k]?{u:ord[k],k}:null).filter(Boolean),pod=pd.map(x=>`<div class="st p${x.k+1}"><div class="nm">${esc(nameOf(r,x.u))}${x.u===me()?' (إنت)':''}</div><img src="${jellyURL(st.col[x.u]||0,160,'cheer')}" alt=""><div class="bar">${x.k+1}</div></div>`).join('');
  const rest=ord.slice(3).map((u,j)=>`<div class="rrow x${u===me()?' me':''}"><span class="rk">${j+4}</span>${jimg(st,u)}<b>${esc(nameOf(r,u))}${u===me()?' (إنت)':''}</b></div>`).join('');
  return `<div class="ar" id="ar"><div class="card center res"><div style="font-size:60px">🏆</div><h2 class="ch">${esc(nameOf(r,st.champ))} هو بطل الأرينا!</h2>
  <div class="pod">${pod}</div>${rest?`<div style="margin:8px 0">${rest}</div>`:''}
  <p>${i<0?'':`مركزك: <b class="gold">${i+1}</b> • مكافأتك: <b class="gold">+${xp} XP</b> تقريبًا`}</p>
  ${host?`<div class="row"><button class="btn gold" data-a="arnew">🔄 مباراة جديدة</button><button class="btn ghost" data-a="tolobby">↩ لوبي</button></div>`:'<p class="muted">⏳ مستني الهوست…</p>'}</div></div>`}
ACT.arnew=async()=>{const r=ctx.CR;if(!r||r.host!==me())return;const o=ctx.promoteSpecs(r,{}),st=await G.arena.start({...r,playerIds:o.playerIds||r.playerIds});await upd({...o,state:st})};

/* ---------- واجهة اللعبة ---------- */
Object.assign(G.arena,{
  lobby:r=>'<div class="card inner" style="text-align:start"><b>⚙ تخصيص اللعبة</b>'+['armode','arkp'].map(k=>optR(r,k)).join('')+'</div>'+
    `<div class="card inner" style="text-align:start"><b>إزاي بتتلعب؟</b><div class="muted" style="line-height:1.9">🏁 <b>سباق الباركور</b>: اجري وعدّي العوائق والفراغات واوصل خط النهاية<br>🥊 <b>معركة المنصّة</b>: المنصّة بتصغر! اتفادى الذراع الدوّارة وادفع الباقيين برّه<br>⭐ <b>لمّ النجوم</b>: اجمع نجوم أكتر من الباقيين<br>🧊 <b>البلاطات الهشّة</b>: كل بلاطة بتقع بعد ما تدوس عليها — ابقى واقف<br>كل جولة بتقصي ناس لحد ما يفضل <b>بطل واحد</b> 🏆<br>🕹️ الجويستيك للحركة، 🦘 للقفز، 🥊 للدفع (أو WASD + مسافة + Shift)</div></div>`,
  async start(r,o){const pv=!!(o&&o.pv),ids=r.playerIds.filter(u=>r.players[u]&&!r.players[u].bot);
    if(ids.length<2&&!pv){toast('محتاجين لاعبين أكتر','bad');throw new Error('arena:min')}
    const mode=String(opt(r,'armode','mix')),hard=String(opt(r,'arkp','norm'))==='hard',n=ids.length,chn=pickCh(mode,'',n,0),cols=shuf([...Array(COLORS.length).keys()]),col={};ids.forEach((u,i)=>{col[u]=cols[i%cols.length]});
    const v=NOW();return{...(pv?{pv:true}:{}),phase:'play',v,rd:1,ch:chn,mode,hard,alive:shuf(ids),tot:n,t0:v+1500,seed:(Math.random()*1e9)|0,keep:keepFor(chn,n,hard),fin:{},endAt:0,ts:0,col,el:[],qual:[],rank:[],nxc:'',nx:0}},
  render(r){const st=r.state;
    if(st.phase==='end')return endHtml(r,st);
    if(st.phase==='between')return betweenHtml(r,st);
    if(!st.col||st.col[me()]==null)return '<div class="card center"><div class="lobi">👀</div><h2 class="ch">بتتفرّج</h2><p class="muted">المباراة شغّالة… هتدخل في المباراة الجاية</p></div>';
    return '<div class="ar" id="ar"><div class="card center">⏳ بنحمّل الأرينا…</div></div>'},
  after(r){if(r.state.phase==='end'||r.state.phase==='between'){if(RAF){cancelAnimationFrame(RAF);RAF=0}fsOff();if(r.state.phase==='end'){try{GZFS.exit()}catch{}}return}sync(r)},
  patch(r){const st=r.state;if(st.phase==='between'){const e=$('#arnxt');if(e)e.textContent=Math.max(0,Math.ceil((st.nx-NOW())/1000));return}sync(r)},
  tick,
  canChat:()=>true,
  sig:r=>(r.state.phase==='end'?'end':r.state.phase==='between'?'b':'g')+'|'+r.state.v+'|'+r.state.rd
});
}
