/* GZ Arena — الملاحقة (غميضة جماعية)
   لاعب أو اتنين «ملاحِقين» بيستنوا مغمّيين لحد ما الباقيين (الهاربين) يستخبّوا في الأماكن المميزة ع الخريطة.
   بعدها الملاحقة تبدأ بوقت محدد: الملاحِق بيفتّش الأماكن ويمسك اللي ظاهر، واللي بيتمسك بيتحوّل ملاحِق معاهم.
   آخر هاربين ما اتمسكوش لحد نهاية الوقت بيفوزوا، ولو اتمسكوا كلهم قبل كده الملاحِقين بيفوزوا.
   نفس محرّك «المخادع الأفضل»: خرائط ثنائية الأبعاد + حركة لحظية عبر Supabase Realtime (fallback: Firestore).
   الأحداث المهمة (اتمسك / النهاية) في r.state بتاع الغرفة. بيتحمّل وقت الحاجة من index.html وبيتوصّل بـ install(ctx). */
import {BOT_BY_ID,drawHat,hatH,trailPush,trailDraw} from '/js/botfx.js?v=1';
import '/js/fullscreen.js?v=1';
export function install(ctx){
const {ACT,G,$,esc,toast,sfx,confetti,lock,finalize,me,upd,db,doc,collection,setDoc,deleteDoc,onSnapshot,listen,optRow,opt}=ctx;

/* ---------- عناصر الروبوت التجميلية (قبعات + آثار) ---------- */
const TRS={},TNOW=()=>performance.now();
const cosOf=(r,u)=>{const pl=(r&&r.players&&r.players[u])||{},h=BOT_BY_ID[pl.hat],t=BOT_BY_ID[pl.trl];return{h:h&&h.type==='hat'?h:null,t:t&&t.type==='trl'?t:null}};
const cosTrail=(cs,u,c,x,y,ents,g,S,Z)=>{if(!cs.t)return;const st=TRS[u]||(TRS[u]=[]),tn=TNOW();if(c>0)trailPush(st,x,y,tn);ents.push({y:y-.6,f(){trailDraw(g,st,cs.t.fx,cs.t.c1,cs.t.c2,S,Z,tn)}})};

/* ---------- ثوابت ---------- */
const A='/assets/impostor/',AV=4;
let SKEW=0;const NOW=()=>Date.now()+SKEW;
const syncClock=async()=>{try{const t0=Date.now(),r=await fetch(location.origin+'/?_t='+t0,{method:'HEAD',cache:'no-store'}),d=r.headers.get('date'),t1=Date.now();if(d){const sv=new Date(d).getTime();if(sv>0)SKEW=sv+(t1-t0)/2-t1}}catch{}};
syncClock();setInterval(syncClock,300000);
const CATCH_R=24,SEARCH_R=24,SPOT_R=20,SEARCH_MS=1000,CATCH_CD=700,ROLE_MS=3000,SEEK_BOOST=1.06;
const VIS={hide:100,seek:92};
const CFGD={spd:64,vis:1};
const cf=st=>({...CFGD,...((st&&st.cfg)||{})});
const OPTS={hnmap:{l:'🗺 الخريطة',d:'mansion',a:[['mansion','🏚️ القصر المسكون'],['ship','🚀 السفينة الفضائية'],['bunker','🕳️ القاعدة تحت الأرض'],['alley','🌃 الزقاق'],['rnd','🎲 عشوائي']]},
 hnsk:{l:'🔎 عدد الملاحِقين',d:'auto',a:[['auto','تلقائي'],['1','واحد'],['2','اتنين (5+ لاعبين)']]},
 hnht:{l:'🙈 وقت الاستخباء',d:'mid',a:[['short','قصير (20ث)',20000],['mid','عادي (30ث)',30000],['long','طويل (45ث)',45000]]},
 hnct:{l:'⏱ وقت الملاحقة',d:'mid',a:[['short','دقيقتين',120000],['mid','3 دقايق',180000],['long','4 دقايق',240000]]},
 hnsp:{l:'👟 السرعة',d:'mid',a:[['slow','بطيئة',54],['mid','عادية',64],['fast','سريعة',76]]},
 hnvi:{l:'👁 مدى الرؤية',d:'mid',a:[['low','قصير',.75],['mid','عادي',1],['high','واسع',1.25]]}};
const optv=(r,k)=>{const o=OPTS[k],cur=String(opt(r,k,o.d));return o.a.find(x=>x[0]===cur)||o.a.find(x=>x[0]===o.d)};
const optR=(r,k)=>{const o=OPTS[k];return optRow(r,k,o.l,o.a.map(x=>[x[0],x[1]]),o.d)};

/* ---------- تحميل الأصول ---------- */
let D=null,MAP=null,ROB=null,PRP=null,LOADING=null,MASK=null,CURMAP='',MD={};
const MAPS={mansion:A,ship:A+'ship/',bunker:A+'bunker/',alley:A+'alley/'};
const img=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
const loadMap=async id=>{const b=MAPS[id],[d,m,pr]=await Promise.all([fetch(b+'data.json?v='+AV).then(r=>r.json()),img(b+'map.png?v='+AV),img(b+'props.png?v='+AV)]);MD[id]={D:d,MAP:m,PRP:pr}};
const load=()=>LOADING||(LOADING=Promise.all([img(A+'robots.png?v='+AV),...Object.keys(MAPS).map(loadMap)]).then(([r])=>{ROB=r;useMap(CURMAP||'mansion')}).catch(e=>{LOADING=null;throw e}));
function useMap(id){if(!MD[id])id='mansion';if(!MD[id]||CURMAP===id&&D===MD[id].D)return;const m=MD[id];CURMAP=id;D=m.D;MAP=m.MAP;PRP=m.PRP;MASK=D.mask;CANDS=null}
let CANDS=null;
/* أماكن الاستخباء المحتملة = مواقع المهام + فتحات التهوية في الخريطة (مفهرسة بنفس الترتيب عند كل اللاعبين) */
const cands=()=>CANDS||(CANDS=[...D.tasks.map(t=>({x:t.x,y:t.y})),...D.vents.map(v=>({x:v.x,y:v.y}))]);

/* ---------- CSS ---------- */
if(!document.getElementById('hncss')){const s=document.createElement('style');s.id='hncss';s.textContent=`
.hn{position:relative;max-width:780px;margin:0 auto;user-select:none;-webkit-user-select:none}
.hn .ibr{display:flex;gap:8px;align-items:center;justify-content:space-between;margin-bottom:8px;flex-wrap:wrap;min-height:46px;padding:4px 2px}
.hn .role{font:800 14px Changa;padding:3px 12px;border-radius:20px;background:#1b2260}.hn .role.sk{background:#7a1228;color:#ffd0d8;box-shadow:0 0 12px #ff3355aa}.hn .role.hd{background:#12402f;color:#bfffe2;box-shadow:0 0 12px #2ee59d66}
.hn .tm{flex:1;min-width:90px;text-align:center;font:900 20px Changa;color:#ffd24a;letter-spacing:.04em}.hn .tm small{display:block;font:700 10.5px Cairo;color:#b9c3ff;letter-spacing:0;margin-top:-3px}
.hn .tm.hot{color:#ff6b86;animation:hnbl .5s infinite alternate}@keyframes hnbl{to{opacity:.55}}
.hn .vw{position:relative;width:100%;aspect-ratio:16/10;background:#05030c;border-radius:14px;overflow:hidden;border:2px solid #3a2a5a;touch-action:none}
.hn canvas{width:100%;height:100%;display:block;image-rendering:pixelated;touch-action:none}
.hn .ov{position:absolute;inset:0;display:grid;place-items:center;background:#05030c;z-index:6;padding:10px;text-align:center}.hn .ov.soft{background:#05030c99;pointer-events:none}
.hn .ov .cd{background:linear-gradient(135deg,#140c30,#2a1250);border:2px solid #7a5cff;border-radius:18px;padding:16px 22px;max-width:380px}
.hn .ov h3{margin:0 0 4px;font:800 24px Changa}.hn .ov .big{font:900 56px/1 Changa;color:#ffd24a;margin:6px 0}.hn .ov p{margin:4px 0;color:#d6d0ff;font:600 14px Cairo}
.hn .tl{position:absolute;top:8px;inset-inline-start:8px;z-index:3;background:#0b0820d9;border:1px solid #ffffff22;border-radius:12px;padding:7px 9px;font-size:12px;line-height:1.5;pointer-events:none;max-width:44%}
.hn .tl .tlh{display:flex;justify-content:space-between;gap:10px;margin-bottom:4px;padding-bottom:3px;border-bottom:1px solid #ffffff1f;font-weight:800}
.hn .tl .tli{display:flex;justify-content:space-between;gap:8px;margin:2px 0}.hn .tl .tln{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hn .tl .tli.me .tln{color:#8dffc8}.hn .tl .tli.out .tln{text-decoration:line-through;opacity:.6}.hn .tl .tli .tlr{font-size:10.5px;opacity:.85;white-space:nowrap}
.hn .fnb{position:absolute;top:44px;left:50%;transform:translateX(-50%);z-index:7;background:#c0102aee;color:#fff;font:800 13px Cairo;padding:6px 12px;border-radius:12px;border:2px solid #fff6;pointer-events:none;white-space:nowrap;animation:hnfn .25s}
.hn .fnb.ok{background:#12603fee}.hn .fnb.am{background:#a86a00ee}@keyframes hnfn{from{transform:translate(-50%,-8px) scale(.8);opacity:0}}.hn .fnb[hidden]{display:none}
.hn .ctl{position:absolute;inset:auto 0 0 0;height:150px;z-index:4;pointer-events:none;direction:ltr}
.hn .joy{position:absolute;left:10px;bottom:10px;width:110px;height:110px;border-radius:50%;background:#ffffff14;border:2px solid #ffffff30;pointer-events:auto;touch-action:none}
.hn .joy i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:#ffffff55;border:2px solid #fff8}
.hn .acts{position:absolute;right:8px;bottom:8px;display:flex;flex-direction:column;gap:6px;align-items:flex-end;pointer-events:auto}
.hn .ab{font:800 14px Cairo;padding:11px 14px;border-radius:12px;border:2px solid #fff6;color:#fff;background:#243070;cursor:pointer;min-width:96px;touch-action:manipulation;box-shadow:0 3px 0 #0007}
.hn .ab[hidden]{display:none}.hn .ab:disabled{opacity:.45;box-shadow:none}.hn .ab.k{background:#a3122c}.hn .ab.u{background:#1f8a5b}.hn .ab.s{background:#a86a00}.hn .ab:active{transform:translateY(2px);box-shadow:none}
.hn .ab .ms{margin-inline:0 4px;font-size:18px;vertical-align:-.25em}
.hn.fs{position:fixed;inset:0;height:100vh;height:100dvh;width:100vw;z-index:30;max-width:none;margin:0;padding:max(6px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));background:#05030c;display:flex;flex-direction:column;box-sizing:border-box}
.hn.fs .vw{flex:1;min-height:0;aspect-ratio:auto;border-radius:12px}.hn.fs .ibr{margin-bottom:4px}
html.hnfs,html.hnfs body,html.hnfit,html.hnfit body{overflow:hidden;overscroll-behavior:none}
.hn.fit{display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;max-width:none}.hn.fit .vw{flex:1;min-height:0;aspect-ratio:auto}
@media(min-width:900px){.hn.fs .ab{font-size:16px;padding:12px 18px;min-width:120px}.hn.fs .joy{width:150px;height:150px}.hn.fs .joy i{width:62px;height:62px;margin:-31px}}
@media(max-height:520px){.hn.fs .ibr{margin-bottom:2px;gap:4px}.hn.fs .joy{width:92px;height:92px}.hn.fs .joy i{width:38px;height:38px;margin:-19px}.hn.fs .ab{font-size:12px;padding:7px 10px;min-width:78px}.hn.fs .tl{font-size:10.5px;padding:4px 6px;max-width:40%}.hn.fs .ctl{height:110px}}
.hn .rb,.rb{display:inline-block;width:36px;height:36px;background-image:url(${A}robots.png?v=${AV});background-repeat:no-repeat;image-rendering:pixelated;flex:none}
.hn .pl2{display:flex;align-items:center;gap:10px;padding:5px 8px;margin:4px 0;border-radius:12px;background:#0b0822;border:1px solid #3a2a5a;text-align:start}.hn .pl2 b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hn .pl2.win{border-color:#2ee59d;background:linear-gradient(90deg,#12402f66,#0b0822)}
@media(prefers-reduced-motion:reduce){.hn .tm.hot,.hn .fnb{animation:none}}

/* ===== HUNT-CUTSCENES ===== */
.hn .cs{position:absolute;inset:0;z-index:8;pointer-events:none;overflow:hidden;display:grid;place-items:center;text-align:center;direction:ltr;animation:hncso .45s ease-in forwards;animation-delay:calc(var(--d,2000ms) - .45s)}
@keyframes hncso{to{opacity:0}}
.hn .cs .ttl{position:relative;z-index:3;font:900 clamp(24px,7.5vw,46px)/1.1 Changa;color:#fff;text-shadow:0 3px 0 #000a,0 0 24px var(--g,#7a5cff);animation:hncsp .55s cubic-bezier(.2,1.7,.4,1) both;direction:rtl;padding:0 12px}
.hn .cs .sub{position:relative;z-index:3;margin-top:6px;font:700 clamp(12px,3.4vw,16px) Cairo;color:#fff;background:#000a;padding:3px 14px;border-radius:20px;animation:hncsp .5s .22s cubic-bezier(.2,1.5,.4,1) both;direction:rtl}
.hn .cs .col{display:flex;flex-direction:column;align-items:center}
@keyframes hncsp{from{transform:scale(.3);opacity:0}}
.hn .cs .rn{position:absolute;bottom:14%;left:0;width:64px;height:64px;background-image:url(${A}robots.png?v=${AV});background-repeat:no-repeat;background-size:448px 512px;image-rendering:pixelated;animation:hnrun .5s steps(4) infinite,hnrx 2.1s linear forwards;z-index:2}
@keyframes hnrun{from{background-position-x:-64px}to{background-position-x:-320px}}
@keyframes hnrx{from{transform:translateX(-80px)}to{transform:translateX(calc(100vw + 40px))}}
.hn .vw .cs .rn{animation-name:hnrun,hnrxv}@keyframes hnrxv{from{left:-70px}to{left:100%}}
.hn .cs.ih{background:radial-gradient(ellipse at 50% 40%,#0a2c3a66,#05030ccc 75%);--g:#2ee59d}
.hn .cs.ih .beam{position:absolute;left:50%;top:-30%;width:170%;height:170%;margin-left:-85%;background:conic-gradient(from 0deg at 50% 0%,transparent 0 160deg,#fff4a855 172deg,#fff4a8aa 180deg,#fff4a855 188deg,transparent 200deg 360deg);transform-origin:50% 0;animation:hnbeam 2.4s ease-in-out infinite alternate}
@keyframes hnbeam{from{transform:rotate(-38deg)}to{transform:rotate(38deg)}}
.hn .cs.gs{--g:#ffd24a}.hn .cs.gs .lid{position:absolute;left:0;right:0;height:50.5%;background:#05030c;z-index:4}
.hn .cs.gs .lid.t{top:0;animation:hnlt .8s .35s cubic-bezier(.7,0,.3,1) forwards}.hn .cs.gs .lid.b{bottom:0;animation:hnlb .8s .35s cubic-bezier(.7,0,.3,1) forwards}
@keyframes hnlt{to{transform:translateY(-101%)}}@keyframes hnlb{to{transform:translateY(101%)}}
.hn .cs.gs .fl2{position:absolute;inset:0;background:#fff;opacity:0;animation:hnfl .7s .95s ease-out}
@keyframes hnfl{0%{opacity:.85}100%{opacity:0}}
.hn .cs.gh{--g:#ff3355;box-shadow:inset 0 0 70px 10px #ff2244aa;animation:hncso .45s ease-in forwards,hnsir .5s ease-in-out 4 alternate;animation-delay:calc(var(--d,2000ms) - .45s),0s}
@keyframes hnsir{from{box-shadow:inset 0 0 20px 0 #ff224455}to{box-shadow:inset 0 0 90px 18px #ff2244dd}}
.hn .cs.cv{--g:#ff3355;background:radial-gradient(circle,#ff335533,#2a0010cc 85%)}
.hn .cs.cv .fl2{position:absolute;inset:0;background:#fff;animation:hnfl .55s ease-out forwards}
.hn .cs.cc{--g:#ffd24a}.hn .cs.cc .ring{position:absolute;left:50%;top:50%;width:30px;height:30px;margin:-15px;border-radius:50%;border:4px solid #ffd24a;opacity:0;animation:hnring 1s ease-out forwards}
.hn .cs.cc .ring:nth-child(2){animation-delay:.18s}.hn .cs.cc .ring:nth-child(3){animation-delay:.36s}
@keyframes hnring{0%{opacity:1;transform:scale(.4)}100%{opacity:0;transform:scale(9)}}
.hn .cs.ls{--g:#ff3355;background:radial-gradient(circle,#0000,#3a001099 90%)}
.hn .vw.shk{animation:hnshk .5s}@keyframes hnshk{0%,100%{transform:none}15%{transform:translate(-7px,3px)}35%{transform:translate(6px,-4px)}55%{transform:translate(-4px,-2px)}75%{transform:translate(3px,3px)}}
.hn .vw.lst::after{content:"";position:absolute;inset:0;z-index:5;pointer-events:none;border-radius:12px;animation:hnhb 1.1s ease-in-out infinite}
@keyframes hnhb{0%,100%{box-shadow:inset 0 0 40px 2px #ff1a3a22}18%{box-shadow:inset 0 0 90px 14px #ff1a3a99}30%{box-shadow:inset 0 0 50px 4px #ff1a3a33}44%{box-shadow:inset 0 0 80px 10px #ff1a3a77}}
.hn .cdn{position:absolute;left:50%;top:22%;transform:translateX(-50%);z-index:7;pointer-events:none;font:900 clamp(54px,16vw,110px)/1 Changa;color:#fff;text-shadow:0 0 28px #ff3355,0 4px 0 #000a}
.hn .cdn[hidden]{display:none}.hn .cdn b{display:block;animation:hncdp .9s ease-out both}@keyframes hncdp{from{transform:scale(2.2);opacity:0}25%{opacity:1}to{transform:scale(.9);opacity:.55}}
.hn .eye{display:inline-block;width:46px;height:26px;border-radius:50%;background:#fff;margin:0 5px;position:relative;overflow:hidden;box-shadow:0 0 10px #7a5cff}
.hn .eye::before{content:"";position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-7px;border-radius:50%;background:#1b1450;animation:hnlk 2.6s ease-in-out infinite}
.hn .eye::after{content:"";position:absolute;inset:0;background:#2a1250;transform-origin:top;animation:hnlid 2.6s ease-in-out infinite}
@keyframes hnlk{0%,100%{transform:translateX(-9px)}50%{transform:translateX(9px)}}@keyframes hnlid{0%,55%,100%{transform:scaleY(1)}65%,78%{transform:scaleY(.42)}88%{transform:scaleY(1)}}
/* مشهد النهاية */
.hn .es{position:fixed;inset:0;z-index:60;display:grid;place-items:center;text-align:center;overflow:hidden;cursor:pointer;direction:ltr;animation:hneso var(--T,3600ms) linear forwards;animation-delay:var(--e,0ms)}
@keyframes hneso{0%,88%{opacity:1;visibility:visible}99%{opacity:0;visibility:visible}100%{opacity:0;visibility:hidden}}
.hn .es .ttl{position:relative;z-index:4;font:900 clamp(28px,8vw,54px)/1.1 Changa;color:#fff;text-shadow:0 3px 0 #000a,0 0 30px var(--g);direction:rtl;padding:0 14px;animation:hncsp .7s calc(.9s + var(--e,0ms)) cubic-bezier(.2,1.7,.4,1) both}
.hn .es .sub{position:relative;z-index:4;margin-top:8px;font:700 clamp(13px,3.6vw,18px) Cairo;color:#fff;background:#000b;padding:4px 16px;border-radius:20px;direction:rtl;animation:hncsp .6s calc(1.3s + var(--e,0ms)) cubic-bezier(.2,1.5,.4,1) both}
.hn .es .sk{position:absolute;bottom:8px;left:0;right:0;font:600 11px Cairo;color:#fff9;z-index:4}
.hn .es.sw{background:#05030c;--g:#ffd24a}
.hn .es.sw .hole{position:absolute;left:50%;top:44%;width:150vmax;height:150vmax;margin:-75vmax;border-radius:50%;box-shadow:0 0 0 200vmax #05030c,inset 0 0 60px #ffd24a33;background:radial-gradient(circle,#2a1a5a55,#0000 60%);animation:hnhole 1.5s calc(.2s + var(--e,0ms)) cubic-bezier(.6,0,.2,1) forwards}
@keyframes hnhole{to{width:44vmin;height:44vmin;margin:-22vmin}}
.hn .es.sw .tg{position:absolute;left:50%;top:44%;z-index:3;transform:translate(-50%,-50%);display:flex;gap:6px;animation:hntg 1s calc(1.2s + var(--e,0ms)) ease-in-out infinite alternate}
@keyframes hntg{from{transform:translate(-50%,-50%) translateY(0)}to{transform:translate(-50%,-50%) translateY(-6px)}}
.hn .es.sw .tg .rb{width:72px;height:72px;background-size:504px 576px}
.hn .es.hw{background:linear-gradient(#17104a,#7a3a8a 45%,#ff8a5c 72%,#ffd88a);--g:#ff9a5c}
.hn .es.hw .rays{position:absolute;left:50%;top:70%;width:220vmax;height:220vmax;margin:-110vmax;background:repeating-conic-gradient(#ffe9a866 0 6deg,#0000 6deg 20deg);animation:hnrot 14s linear infinite,hnfin 1.4s ease-out both;animation-delay:0s,var(--e,0ms)}
@keyframes hnrot{to{transform:rotate(360deg)}}@keyframes hnfin{from{opacity:0}}
.hn .es.hw .sun{position:absolute;left:50%;top:70%;width:34vmin;height:34vmin;margin:-17vmin;border-radius:50%;background:radial-gradient(circle,#fff6c8,#ffd24a 55%,#ff9a3c);box-shadow:0 0 80px 20px #ffb347aa;animation:hnsun 1.8s calc(.1s + var(--e,0ms)) cubic-bezier(.2,.8,.3,1) both}
@keyframes hnsun{from{transform:translateY(60vmin)}}
.hn .es.hw .gr{position:absolute;left:0;right:0;bottom:0;height:30%;background:#0c0828;z-index:2}
.hn .es.hw .tg{position:absolute;bottom:24%;left:0;right:0;display:flex;justify-content:center;gap:10px;z-index:3}
.hn .es.hw .tg .rb{width:60px;height:60px;background-size:420px 480px;animation:hnjmp .6s ease-in-out infinite alternate}
.hn .es.hw .tg .rb:nth-child(2n){animation-delay:.2s}.hn .es.hw .tg .rb:nth-child(3n){animation-delay:.4s}
@keyframes hnjmp{from{transform:translateY(0)}to{transform:translateY(-14px)}}
@media(prefers-reduced-motion:reduce){.hn .cs *,.hn .cs,.hn .es,.hn .es *,.hn .vw.lst::after,.hn .vw.shk,.hn .eye::before,.hn .eye::after{animation-duration:.01s!important;animation-iteration-count:1!important;animation-delay:0s!important}.hn .cs{animation:none}}
/* ===== /HUNT-CUTSCENES ===== */
`;document.head.appendChild(s)}

/* ---------- حالة اللعبة ---------- */
const parts=st=>Object.keys(st.col||{});
const isSk=(r,st,u)=>!!r.players[u]&&((st.sk||[]).includes(u)||!!(st.out&&st.out[u]));
const isHd=(r,st,u)=>!!r.players[u]&&!isSk(r,st,u);
const hiders=(r,st)=>parts(st).filter(u=>isHd(r,st,u));
const seekers=(r,st)=>parts(st).filter(u=>isSk(r,st,u));
const stage=st=>NOW()<st.t1?'hide':'chase';
const nameOf=(r,u)=>((r.players[u]||{}).name||'؟');
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function winner(r,st,now){
  if(st.pv)return now>st.t2?['hide','time']:null;
  const hs=hiders(r,st),sk=seekers(r,st);
  if(!hs.length)return['seek',now<st.t1?'leave':'all'];
  if(!sk.length)return['hide','leave'];
  if(now>st.t2)return['hide','time'];
  return null}

/* ---------- حركة وتصادم ---------- */
const tileOk=(x,y)=>{const tx=Math.floor(x/16),ty=Math.floor(y/16);if(ty<0||ty>=MASK.length||tx<0||tx>=MASK[0].length)return false;if(MASK[ty][tx]!=='1')return false;return !D.solids.some(o=>x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h)};
const footOk=(x,y)=>tileOk(x-4,y)&&tileOk(x+4,y)&&tileOk(x-4,y-4)&&tileOk(x+4,y-4);
const okNear=(x,y)=>{if(footOk(x,y))return{x,y};for(let rad=4;rad<=60;rad+=4)for(let a=0;a<12;a++){const px=x+Math.cos(a/12*6.283)*rad,py=y+Math.sin(a/12*6.283)*rad;if(footOk(px,py))return{x:px,y:py}}return{x,y}};
let ME=null,POS={},KEYS={},JOY={x:0,y:0},RAF=0,CV=null,CTX=null,DK=null,DKX=null,LAST=0,SENT=0,HUDT=0,KS=null,SV=null;
let SEENOUT={},CHK={},SHK={},FX=[],ENDSND=0,WS={k:'',t:0},OVK='',BNR=null,BNT=0,SCT=0,SCH=0,CDN=-1;
const ENDMS=3600;
const myIdx=(r,st)=>Math.max(0,parts(st).indexOf(me()));
function resetMe(r,st){const sk=isSk(r,st,me()),i=myIdx(r,st);let p;
  if(sk){const b=okNear(D.btn.x,D.btn.y);p={x:b.x+((i%3)-1)*10,y:b.y+(Math.floor(i/3)%2)*8}}else{const s=D.spawn[i%D.spawn.length];p=okNear(s.x,s.y)}
  if(!ME||ME.v!==st.v){POS={};SEENOUT={};CHK={};SHK={};FX=[]}
  ME={x:p.x,y:p.y,dir:1,mv:false,fr:0,v:st.v,h:0,sr:null,cc:0};sendPos(true)}

/* ---------- الشبكة: مواقع اللاعبين عبر Supabase Realtime (مؤقتة) مع fallback على Firestore ---------- */
const SB_URL='https://khkipdgajuvmjfznygkp.supabase.co',SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtoa2lwZGdhanV2bWpmem55Z2twIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1ODg0NjUsImV4cCI6MjExMjE2NDQ2NX0.a4BLyxSpPDdLBgv4oHPJS3fVaGGQp8UUyXbFO3Ea4P0';
let UNS=null,PRID=null,RT=null,RTFB=false;
function sendPos(force){const now=performance.now();if(!ME||!ctx.CR)return;
  const vx=ME.mv?(ME.vx||0):0,vy=ME.mv?(ME.vy||0):0;
  if(!force){if(document.hidden&&SV)return;
    if(SV){const dt=(now-SV.at)/1000,ex=SV.x+SV.vx*dt,ey=SV.y+SV.vy*dt,err=Math.hypot(ME.x-ex,ME.y-ey),dv=Math.hypot(vx-SV.vx,vy-SV.vy),since=now-SENT;
      const moved=err>12||dv>34||(!!ME.mv!==!!SV.m);
      if(!(moved&&since>600)&&since<20000)return}}
  SENT=now;SV={x:ME.x,y:ME.y,vx,vy,m:ME.mv?1:0,at:now};
  const pl={x:Math.round(ME.x),y:Math.round(ME.y),vx:Math.round(vx),vy:Math.round(vy),d:ME.dir,m:ME.mv?1:0,h:ME.h|0};
  if(RT&&RT.rid===ctx.CR.id){try{RT.ch.send({type:'broadcast',event:'p',payload:{u:me(),...pl}})}catch{}}
  else if(RTFB)setDoc(doc(db,'rooms',ctx.CR.id,'pos',me()),{...pl,t:NOW()}).catch(()=>{})}
function sendX(o){if(RT&&ctx.CR&&RT.rid===ctx.CR.id){try{RT.ch.send({type:'broadcast',event:'x',payload:{u:me(),...o}})}catch{}}}
function onPos(d){const u=d&&d.u;if(!u||u===me())return;const p=POS[u]||(POS[u]={x:d.x,y:d.y,fr:0});
  p.tx=d.x;p.ty=d.y;p.vx=d.vx||0;p.vy=d.vy||0;p.at=performance.now();p.dir=d.d||1;p.mv=!!d.m;p.h=d.h|0}
function onX(d){if(!d||d.u===me()||typeof d.s!=='number')return;
  if(d.k==='s'){SHK[d.s]=performance.now();if(ME&&ME.h===d.s+1){banner('🚨 حد بيفتّش مكانك! اطلع لو عايز تجري','am');try{navigator.vibrate&&navigator.vibrate([80,40,80])}catch{}}}}
function rtOpen(rid){return import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm').then(m=>new Promise(res=>{
    const sb=m.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false},realtime:{params:{eventsPerSecond:10}}});
    const ch=sb.channel('gz-hnt-'+rid,{config:{broadcast:{self:false}}});
    ch.on('broadcast',{event:'p'},m=>onPos(m.payload)).on('broadcast',{event:'hi'},()=>{SV=null;sendPos(true)}).on('broadcast',{event:'x'},m=>onX(m.payload));
    const to=setTimeout(()=>{try{sb.removeChannel(ch)}catch{}res(null)},7000);
    ch.subscribe(stt=>{if(stt==='SUBSCRIBED'){clearTimeout(to);res({sb,ch,rid})}else if(stt==='CHANNEL_ERROR'||stt==='TIMED_OUT'){clearTimeout(to);res(null)}})})).catch(()=>null)}
function fbListen(r){UNS=onSnapshot(collection(db,'rooms',r.id,'pos'),sn=>sn.docChanges().forEach(ch=>{const u=ch.doc.id;if(u===me())return;
    if(ch.type==='removed'){delete POS[u];return}onPos({u,...ch.doc.data()})}),()=>{})}
function posListen(r){if(PRID===r.id)return;posStop();PRID=r.id;
  rtOpen(r.id).then(rt=>{
    if(PRID!==r.id){if(rt)try{rt.sb.removeChannel(rt.ch)}catch{}return}
    if(rt){RT=rt;SV=null;try{rt.ch.send({type:'broadcast',event:'hi',payload:{}})}catch{}sendPos(true)}
    else{RTFB=true;fbListen(r);SV=null;sendPos(true)}});
  listen(posStop)}
function posStop(){if(UNS){try{UNS()}catch{}UNS=null}if(RT){try{RT.sb.removeChannel(RT.ch)}catch{}RT=null}RTFB=false;PRID=null;if(RAF){cancelAnimationFrame(RAF);RAF=0}fsOff();try{GZFS.exit()}catch{}unbind()}
function bind(){if(KS)return;
  const dn=e=>{if(/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))return;const k=e.key.toLowerCase();
    if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){KEYS[k]=1;if(k.startsWith('arrow'))e.preventDefault()}
    if(k==='e'){const b=$('#hnact');if(b&&!b.hidden&&!b.disabled)b.click()}
    if(k===' '||k==='f'){e.preventDefault();const b=$('#hncatch');if(b&&!b.hidden&&!b.disabled)b.click()}};
  const up=e=>{delete KEYS[e.key.toLowerCase()]};KS=[dn,up];addEventListener('keydown',dn);addEventListener('keyup',up)}
function unbind(){if(!KS)return;removeEventListener('keydown',KS[0]);removeEventListener('keyup',KS[1]);KS=null;KEYS={}}

/* ---------- الرسم ---------- */
/* ---------- Cutscenes ---------- */
const RM=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch{return false}};
function scene(kind,html,ms,shake){const c=$('#hncs');if(!c)return;const tok=++SCH;c.innerHTML=`<div class="cs ${kind}" style="--d:${ms}ms">${html}</div>`;SCT=performance.now()+ms;
  setTimeout(()=>{if(SCH===tok){const e=$('#hncs');if(e)e.innerHTML=''}},ms+60);
  if(shake&&!RM()){const v=$('#hnvw');if(v){v.classList.remove('shk');void v.offsetWidth;v.classList.add('shk');setTimeout(()=>v.classList.remove('shk'),560)}}}
const rbs=(c,sz,cls)=>`<span class="rb${cls?' '+cls:''}" style="background-size:${7*sz}px ${8*sz}px;width:${sz}px;height:${sz}px;background-position:0 -${c*sz}px"></span>`;
function banner(t,k){const b=$('#hnbn');if(!b)return;b.textContent=t;b.className='fnb'+(k?' '+k:'');b.hidden=false;BNT=performance.now()+2600;BNR=1}
const visR=(r,st)=>Math.round((isSk(r,st,me())?VIS.seek:VIS.hide)*cf(st).vis);
const mySpots=st=>(st.sp||[]).map(i=>({i,...cands()[i]})).filter(s=>s.x!=null);
const occupied=(r,st,k)=>hiders(r,st).some(u=>u!==me()&&POS[u]&&POS[u].h===k+1)||(ME&&ME.h===k+1);
const nearSpot=(st,rad)=>{if(!ME)return null;let b=null,bd=rad;for(const s of mySpots(st)){const d=Math.hypot(s.x-ME.x,s.y-ME.y);if(d<=bd){bd=d;b=s}}return b};
function frame(){
  {const c=ctx.CR;if(c&&c.state&&c.state.map)useMap(c.state.map)}
  if(!CV||!CV.isConnected||!D){RAF=0;fsOff();return}
  const r=ctx.CR;if(!r||r.status!=='playing'||!r.state||!r.state.col){RAF=0;return}
  const st=r.state,now=performance.now(),dt=Math.min(.05,(now-LAST)/1000||.016);LAST=now;
  const vw=CV.clientWidth,vh=CV.clientHeight;if(CV.width!==vw||CV.height!==vh){CV.width=vw;CV.height=vh;DK.width=vw;DK.height=vh}
  if(!ME||ME.v!==st.v)resetMe(r,st);
  const sk=isSk(r,st,me()),stg=stage(st),ended=st.phase==='end';
  /* اتمسكت دلوقتي → بقيت ملاحِق */
  if(sk&&ME.wasH){ME.wasH=false;if(ME.h){ME.h=0;sendPos(true)}ME.sr=null;scene('cv','<div class="fl2"></div><div class="col"><div class="ttl">اتمسكت! 🖐</div><div class="sub">بقيت ملاحِق — دوّر على الباقيين</div></div>',2300,true);sfx('bad');try{navigator.vibrate&&navigator.vibrate(200)}catch{}}
  if(!sk)ME.wasH=true;
  const frozen=ended||(sk&&stg==='hide'),locked=!!ME.h;
  let ix=0,iy=0;if(!frozen&&!locked){ix=(KEYS.d||KEYS.arrowright?1:0)-(KEYS.a||KEYS.arrowleft?1:0)+JOY.x;iy=(KEYS.s||KEYS.arrowdown?1:0)-(KEYS.w||KEYS.arrowup?1:0)+JOY.y}
  const l=Math.hypot(ix,iy);ME.mv=l>0.12;
  if(ME.mv){if(l>1){ix/=l;iy/=l}const sp=cf(st).spd*(sk?SEEK_BOOST:1),dx=ix*sp*dt,dy=iy*sp*dt;ME.vx=ix*sp;ME.vy=iy*sp;
    if(footOk(ME.x+dx,ME.y))ME.x+=dx;if(footOk(ME.x,ME.y+dy))ME.y+=dy;if(Math.abs(ix)>0.2)ME.dir=ix>0?1:-1;ME.fr+=dt;if(ME.sr)ME.sr=null}
  searchStep(r,st);sendPos(false);
  const Z=Math.max(2.2,Math.min(4,vw/300,vh/120)),lw=vw/Z,lh=vh/Z;
  let cx=ME.x-lw/2,cy=ME.y-12-lh/2;cx=D.w<=lw?(D.w-lw)/2:Math.max(0,Math.min(D.w-lw,cx));cy=D.h<=lh?(D.h-lh)/2:Math.max(0,Math.min(D.h-lh,cy));
  const g=CTX;g.imageSmoothingEnabled=false;g.fillStyle='#05030c';g.fillRect(0,0,vw,vh);
  g.drawImage(MAP,0,0,D.w,D.h,-cx*Z,-cy*Z,D.w*Z,D.h*Z);
  const S=(x,y)=>[(x-cx)*Z,(y-cy)*Z],t=NOW(),ents=[],vis=visR(r,st),pt=performance.now();
  /* أماكن الاستخباء */
  for(const s of mySpots(st)){if(s.x<cx-20||s.x>cx+lw+20||s.y<cy-20||s.y>cy+lh+20)continue;
    const[a,b]=S(s.x,s.y),sh=SHK[s.i]&&pt-SHK[s.i]<900?Math.sin(pt/28)*1.4*Z:0,ck=CHK[s.i]&&pt-CHK[s.i]<15000,p=(Math.sin(pt/380+s.i)+1)/2;
    g.save();g.translate(a+sh,b);g.fillStyle='#0008';g.beginPath();g.ellipse(0,2*Z,8*Z,3.2*Z,0,0,7);g.fill();
    g.lineWidth=Math.max(1.5,Z*.8);g.strokeStyle=ck?'rgba(190,190,210,.65)':`rgba(120,255,220,${.45+.4*p})`;g.setLineDash([Z*2.2,Z*1.6]);g.beginPath();g.ellipse(0,0,(7+p*1.2)*Z,(3.4+p*.6)*Z,0,0,7);g.stroke();g.setLineDash([]);
    g.fillStyle=ck?'#cfd2e8':'#9dffe6';g.font=`800 ${Math.max(10,Z*5)}px Cairo`;g.textAlign='center';g.fillText(ck?'✓':'✦',0,-2*Z);g.restore()}
  /* برانات */
  for(const pp of D.props){if(pp.x>cx+lw||pp.x+pp.w<cx||pp.y>cy+lh||pp.y+pp.h<cy)continue;ents.push({y:pp.b,f(){const[a,b]=S(pp.x,pp.y);g.drawImage(PRP,pp.ax,pp.ay,pp.w,pp.h,a,b,pp.w*Z,pp.h*Z)}})}
  const sprite=(c,col,x,y,dir,alpha,name,nameCol,pu,tag)=>{const cs=pu?cosOf(r,pu):null,up=cs&&cs.h?Math.max(0,hatH(cs.h.fx)-3):0;if(cs)cosTrail(cs,pu,col,x,y,ents,g,S,Z);
    ents.push({y,f(){const[a,b]=S(x,y);g.save();g.globalAlpha=alpha;
      if(dir<0){g.translate(a,0);g.scale(-1,1);g.drawImage(ROB,col*32,c*32,32,32,-16*Z,b-30*Z,32*Z,32*Z);if(cs&&cs.h)drawHat(g,cs.h.fx,0,b-26*Z,Z,TNOW(),cs.h.c1,cs.h.c2)}
      else{g.drawImage(ROB,col*32,c*32,32,32,a-16*Z,b-30*Z,32*Z,32*Z);if(cs&&cs.h)drawHat(g,cs.h.fx,a,b-26*Z,Z,TNOW(),cs.h.c1,cs.h.c2)}
      g.restore();
      if(name){g.font=`700 ${Math.max(10,Z*5)}px Cairo`;g.textAlign='center';g.fillStyle='#000a';g.fillText(name,a+1,b-(33+up)*Z+1);g.fillStyle=nameCol||'#fff';g.fillText(name,a,b-(33+up)*Z)}
      if(tag){g.font=`${Math.max(11,Z*6)}px sans-serif`;g.textAlign='center';g.fillText(tag,a,b-(38+up)*Z)}}})};
  const fr=n=>Math.floor(n*9)%4+1;
  for(const u of parts(st)){if(u===me()||!r.players[u])continue;const p=POS[u];if(!p||p.tx==null)continue;
    const ag=Math.min(4,(pt-p.at)/1000),tx=p.tx+p.vx*ag*(p.mv?1:0),ty=p.ty+p.vy*ag*(p.mv?1:0),k=Math.min(1,dt*9);p.x+=(tx-p.x)*k;p.y+=(ty-p.y)*k;if(p.mv)p.fr+=dt;
    const usk=isSk(r,st,u);if(!usk&&p.h>0)continue;                       /* مستخبّي: مش بيتشاف */
    if(Math.hypot(p.x-ME.x,p.y-ME.y)>vis)continue;
    sprite(p.mv?fr(p.fr):0,st.col[u],p.x,p.y,p.dir,1,nameOf(r,u),usk?'#ff6b86':'#fff',u,usk?'🔎':'')}
  {const hid=ME.h>0;sprite(ME.mv?fr(ME.fr):0,st.col[me()],ME.x,ME.y,ME.dir,hid?.35:1,nameOf(r,me()),sk?'#ff6b86':'#8dffc8',me(),hid?'🫥':(sk?'🔎':''))}
  ents.sort((a,b)=>a.y-b.y).forEach(e=>e.f());
  /* تأثيرات الإمساك + شريط التفتيش */
  FX=FX.filter(e=>pt-e.t<900);for(const e of FX){const[a,b]=S(e.x,e.y),k=(pt-e.t)/900;g.strokeStyle=`rgba(255,90,120,${1-k})`;g.lineWidth=2;g.beginPath();g.arc(a,b-10*Z,(6+k*26)*Z/1.6,0,7);g.stroke();g.fillStyle=`rgba(255,255,255,${1-k})`;g.font=`900 ${Z*7}px Changa`;g.textAlign='center';g.fillText('!',a,b-(22+k*10)*Z)}
  if(ME.sr){const s=cands()[ME.sr.k],[a,b]=S(s.x,s.y),k=Math.min(1,(pt-ME.sr.t0)/SEARCH_MS);g.strokeStyle='#0008';g.lineWidth=Z*2.4;g.beginPath();g.arc(a,b-14*Z,7*Z,0,7);g.stroke();g.strokeStyle='#ffb400';g.beginPath();g.arc(a,b-14*Z,7*Z,-1.57,-1.57+k*6.283);g.stroke()}
  /* ظلام + مصادر الإضاءة */
  {const dg=DKX;dg.globalCompositeOperation='source-over';dg.fillStyle=`rgba(4,2,12,${D.amb||.93})`;dg.fillRect(0,0,vw,vh);dg.globalCompositeOperation='destination-out';
    const hole=(x,y,rad,a)=>{const[px,py]=S(x,y),R=rad*Z,gr=dg.createRadialGradient(px,py,R*.25,px,py,R);gr.addColorStop(0,`rgba(0,0,0,${a})`);gr.addColorStop(1,'rgba(0,0,0,0)');dg.fillStyle=gr;dg.fillRect(px-R,py-R,R*2,R*2)};
    D.lights.forEach(L=>{if(L.x<cx-L.r||L.x>cx+lw+L.r||L.y<cy-L.r||L.y>cy+lh+L.r)return;hole(L.x,L.y,L.r*(1+Math.sin(t/(L.t==='torch'?90:140)+L.x)*.04),L.t==='fire'?.5:L.t==='lamp'?.6:.38)});
    hole(ME.x,ME.y-14,vis,1);g.drawImage(DK,0,0)}
  if(BNR&&pt>BNT){const b=$('#hnbn');if(b)b.hidden=true;BNR=0}
  if(pt-HUDT>200){HUDT=pt;hud(r,st)}
  RAF=requestAnimationFrame(frame)}

/* ---------- وضع العرض (داخل الصفحة / ملء الشاشة) ---------- */
let FSAN=[],FSM='';try{FSM=localStorage.getItem('gz_imfs')||''}catch{}
function fsMode(root){if(FSM==='full'||FSM==='fit')return FSM;const t=root?root.getBoundingClientRect().top:0;return innerHeight-Math.max(0,t)<360?'full':'fit'}
function fsApply(root){root=root||$('#hn');if(!root)return;const H=document.documentElement;
  if(!root.classList.contains('fs')&&!FSAN.length)window.scrollTo(0,0);
  const m=fsMode(root);root.classList.toggle('fs',m==='full');root.classList.toggle('fit',m==='fit');H.classList.toggle('hnfs',m==='full');H.classList.toggle('hnfit',m==='fit');
  if(m==='full'){root.style.height='';
    if(!FSAN.length)for(let e=root.parentElement;e&&e!==H;e=e.parentElement){const cs=getComputedStyle(e);
      if(cs.transform!=='none'||cs.filter!=='none'||(cs.backdropFilter&&cs.backdropFilter!=='none')||/transform|filter|perspective/.test(cs.willChange)||cs.perspective!=='none'||/paint|layout|strict|content/.test(cs.contain)||cs.animationName!=='none'){
        FSAN.push([e,e.style.cssText]);const s=e.style;s.transform='none';s.filter='none';s.backdropFilter='none';s.willChange='auto';s.animation='none';s.contain='none';s.perspective='none'}}}
  else{FSAN.forEach(([e,c])=>{e.style.cssText=c});FSAN=[];root.style.height=Math.max(300,innerHeight-Math.max(0,root.getBoundingClientRect().top)-8)+'px'}}
addEventListener('resize',()=>{const r=$('#hn');if(r&&r.isConnected)fsApply(r)});
function fsOff(){const H=document.documentElement;H.classList.remove('hnfs','hnfit');FSAN.forEach(([e,c])=>{e.style.cssText=c});FSAN=[]}
ACT.hnfs=()=>{const r=$('#hn');FSM=fsMode(r)==='fit'?'full':'fit';try{localStorage.setItem('gz_imfs',FSM)}catch{}fsApply(r);try{if(FSM==='full'&&document.documentElement.requestFullscreen&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{});else if(FSM==='fit'&&document.fullscreenElement)document.exitFullscreen()}catch{}};
function build(r,st){
  const root=$('#hn');if(!root)return;
  root.innerHTML=`<div class="ibr"><button class="btn ghost sm" data-a="leave">⬅ خروج</button><span class="role" id="hnrole"></span><div class="tm" id="hntm"></div><button class="btn ghost sm" data-a="sfx" title="الصوت"><span class="ms">volume_up</span></button><button class="btn ghost sm" data-a="hnfs" title="تبديل: داخل الصفحة / ملء الشاشة">⛶</button></div>
  <div class="vw" id="hnvw"><canvas id="hncv"></canvas><div class="tl" id="hntl"></div><div class="fnb" id="hnbn" hidden></div><div id="hnov"></div><div id="hncs"></div><div class="cdn" id="hncd" hidden></div>
   <div class="ctl"><div class="joy" id="hnjoy"><i id="hnknob"></i></div><div class="acts"><button class="ab k" id="hncatch" data-a="hncatch" hidden>🖐 امسك</button><button class="ab u" id="hnact" data-a="hnact" hidden>🫥 اختبي</button></div></div></div>`;
  CV=$('#hncv');CTX=CV.getContext('2d');DK=document.createElement('canvas');DKX=DK.getContext('2d');
  const joy=$('#hnjoy'),kn=$('#hnknob');let id=null;
  const mv=e=>{const b=joy.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;let dx=(e.clientX-cx)/(b.width/2),dy=(e.clientY-cy)/(b.height/2);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}JOY.x=dx;JOY.y=dy;kn.style.transform=`translate(${dx*30}px,${dy*30}px)`};
  joy.addEventListener('pointerdown',e=>{id=e.pointerId;joy.setPointerCapture(id);mv(e);e.preventDefault()});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});
  const end=e=>{if(e.pointerId===id){id=null;JOY.x=JOY.y=0;kn.style.transform=''}};joy.addEventListener('pointerup',end);joy.addEventListener('pointercancel',end);
  root.dataset.v=st.v;ME=null;OVK='';if(!FSM)FSM='full';try{GZFS.auto()}catch{}fsApply(root);bind();LAST=performance.now();if(!RAF)RAF=requestAnimationFrame(frame)}

/* ---------- الواجهة (HUD) ---------- */
const clk=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function ovSet(k,html,soft){const h=$('#hnov');if(!h||OVK===k)return;OVK=k;h.innerHTML=html?`<div class="ov${soft?' soft':''}">${html}</div>`:''}
function hud(r,st){
  if(!$('#hnrole'))return;const sk=isSk(r,st,me()),now=NOW(),stg=stage(st),ended=st.phase==='end';
  const ro=$('#hnrole');ro.className='role '+(sk?'sk':'hd');ro.textContent=sk?'🔎 ملاحِق':'🫥 هارب';
  const hs=hiders(r,st),all=parts(st).filter(u=>r.players[u]);
  const tm=$('#hntm');if(tm){const left=stg==='hide'?st.t1-now:st.t2-now;tm.className='tm'+(left<15000?' hot':'');
    tm.innerHTML=`${clk(left)}<small>${stg==='hide'?'وقت الاستخباء':'وقت الملاحقة'} • هاربين ${hs.length}/${all.length-(st.sk||[]).length}</small>`}
  const rows=all.map(u=>{const out=!!(st.out&&st.out[u]),usk=(st.sk||[]).includes(u);return`<div class="tli${u===me()?' me':''}${out?' out':''}"><span class="tln">${esc(nameOf(r,u))}</span><span class="tlr">${usk?'🔎 ملاحِق':out?'🔎 اتمسك':'🫥 هارب'}</span></div>`}).join('');
  $('#hntl').innerHTML=`<div class="tlh"><span>🫥 ${hs.length}</span><span>🔎 ${seekers(r,st).length}</span></div>${rows}`;
  /* إشعارات الإمساك */
  for(const u of Object.keys(st.out||{})){if(SEENOUT[u])continue;SEENOUT[u]=1;if(ME&&ME.v===st.v&&u!==me()&&st.out[u].t>st.v){banner('🔎 '+nameOf(r,u)+' اتمسك!','');sfx('bad');const p=POS[u];if(p)FX.push({x:p.x,y:p.y,t:performance.now()})}}
  /* الأوفرلاي */
  if(ended)return ovSet('','');
  if(sk&&stg==='hide'){ovSet('blind',`<div class="cd"><div style="margin-bottom:6px"><i class="eye"></i><i class="eye"></i></div><h3>🔎 إنت ملاحِق — عيونك مقفولة 🙈</h3><p>الهاربين بيستخبّوا دلوقتي…</p><div class="big" id="hnbc">${Math.ceil((st.t1-now)/1000)}</div><p>لما العدّاد يخلص دوّر عليهم!</p></div>`)}
  else if(now<st.v+ROLE_MS){ovSet('','');
    if(ME&&ME.v===st.v&&!ME.s1&&!sk){ME.s1=1;const c=ME.c!=null?ME.c:(st.col[me()]||0);
      scene('ih',`<div class="beam"></div><span class="rn" style="background-position-y:-${c*64}px"></span><div class="col"><div class="ttl">🫥 إنت هارب!</div><div class="sub">اجري لأقرب مكان ✦ واختبّي قبل ما الوقت يخلص</div></div>`,Math.max(1200,Math.min(2600,st.v+ROLE_MS-now)),false)}}
  else ovSet('','');
  const bc=$('#hnbc');if(bc)bc.textContent=Math.max(0,Math.ceil((st.t1-now)/1000));
  if(stg==='chase'&&ME&&!ME.chs){ME.chs=1;sfx('go');
    if(now-st.t1<4000){if(sk)scene('gs','<i class="lid t"></i><i class="lid b"></i><i class="fl2"></i><div class="col"><div class="ttl">العيون اتفتحت! 👁</div><div class="sub">فتّش الأماكن ✦ وامسك أي هارب</div></div>',2400,false);
      else scene('gh','<div class="col"><div class="ttl">🚨 الملاحقة بدأت!</div><div class="sub">خليك مستخبّي أو اهرب</div></div>',2300,false)}
    else banner(sk?'🔎 ابدأ التفتيش!':'🏃 الملاحقة شغّالة!','am')}
  /* آخر هارب + عدّاد الثواني الأخيرة */
  {const h0=all.length-(st.sk||[]).length,onechase=!ended&&stg==='chase'&&h0>=2&&hs.length===1,vwEl=$('#hnvw');
    if(vwEl)vwEl.classList.toggle('lst',onechase);
    if(onechase&&ME&&!ME.lst&&performance.now()>SCT){ME.lst=1;const mine=hs[0]===me();
      scene('ls',mine?'<div class="col"><div class="ttl">🫀 إنت آخر هارب!</div><div class="sub">الكل بيدوّر عليك… خليك ذكي</div></div>':'<div class="col"><div class="ttl">⚠️ فاضل هارب واحد!</div><div class="sub">'+esc(nameOf(r,hs[0]))+' هو آخر واحد</div></div>',2300,false);sfx('bad')}
    const cd=$('#hncd');if(cd){const left=st.t2-now;if(!ended&&stg==='chase'&&left>0&&left<=5000){const n=Math.ceil(left/1000);cd.hidden=false;if(n!==CDN){CDN=n;cd.innerHTML='<b>'+n+'</b>';sfx('tick')}}else{if(!cd.hidden)cd.hidden=true;CDN=-1}}}
  /* الأزرار */
  const act=$('#hnact'),cb=$('#hncatch');if(!act||!cb||!ME)return;
  if(sk){cb.hidden=false;const tgt=stg==='chase'?catchTarget(r,st):null;cb.disabled=!tgt||(performance.now()<ME.cc);cb.textContent='🖐 امسك';
    const sp=stg==='chase'?nearSpot(st,SEARCH_R):null;act.hidden=false;act.className='ab s';act.disabled=!sp||!!ME.sr;act.textContent=ME.sr?'🔍 بيفتّش…':'🔍 فتّش';act.dataset.k=sp?sp.i:''}
  else{cb.hidden=true;const sp=nearSpot(st,SPOT_R);
    if(ME.h){act.hidden=false;act.className='ab k';act.disabled=false;act.textContent='🚪 اطلع'}
    else{act.hidden=false;act.className='ab u';const free=sp&&!occupied(r,st,sp.i);act.disabled=!free||ended;act.textContent=sp&&!free?'🫥 مشغول':'🫥 اختبي';act.dataset.k=sp?sp.i:''}}}
function catchTarget(r,st){if(!ME)return null;let b=null,bd=CATCH_R;for(const u of hiders(r,st)){const p=POS[u];if(!p||p.tx==null||p.h>0)continue;const d=Math.hypot(p.x-ME.x,p.y-ME.y);if(d<=bd){bd=d;b=u}}return b}

/* ---------- الأفعال ---------- */
ACT.hnact=()=>{const r=ctx.CR;if(!r||!r.state||r.status!=='playing'||!ME)return;const st=r.state;if(st.phase==='end')return;
  if(isSk(r,st,me())){if(stage(st)!=='chase'||ME.sr)return;const sp=nearSpot(st,SEARCH_R);if(!sp)return;ME.sr={k:sp.i,t0:performance.now()};sendX({k:'s',s:sp.i});return}
  if(ME.h){ME.h=0;sendPos(true);return}
  const sp=nearSpot(st,SPOT_R);if(!sp||occupied(r,st,sp.i))return;
  ME.h=sp.i+1;ME.x=sp.x;ME.y=sp.y;ME.mv=false;ME.sr=null;sendPos(true);banner('🫥 مستخبّي… استنى ومتتحركش','ok')};
function searchStep(r,st){if(!ME||!ME.sr)return;const sr=ME.sr,s=cands()[sr.k];
  if(!s||st.phase==='end'||stage(st)!=='chase'||!isSk(r,st,me())||Math.hypot(s.x-ME.x,s.y-ME.y)>SEARCH_R+8){ME.sr=null;return}
  if(performance.now()-sr.t0<SEARCH_MS)return;
  ME.sr=null;const k=sr.k;
  const u=hiders(r,st).find(x=>POS[x]&&POS[x].h===k+1);
  if(u)catchU(r,st,u,s.x,s.y);else{CHK[k]=performance.now();banner('✓ المكان فاضي','')}}
function catchU(r,st,u,x,y){if(!isHd(r,st,u)||stage(st)!=='chase'||st.phase==='end')return;
  FX.push({x,y,t:performance.now()});SEENOUT[u]=1;sfx('go');try{navigator.vibrate&&navigator.vibrate(60)}catch{}scene('cc','<i class="ring"></i><i class="ring"></i><i class="ring"></i><div class="col"><div class="ttl">مسكت! 🖐</div><div class="sub">'+esc(nameOf(r,u))+'</div></div>',1500,false);
  if(POS[u])POS[u].h=0;upd({['state.out.'+u]:{by:me(),t:NOW(),x:Math.round(x),y:Math.round(y)}}).catch(()=>{})}
ACT.hncatch=()=>{const r=ctx.CR;if(!r||!r.state||!ME||r.status!=='playing')return;const st=r.state;if(st.phase==='end'||!isSk(r,st,me())||stage(st)!=='chase'||performance.now()<ME.cc)return;
  const u=catchTarget(r,st);if(!u)return;ME.cc=performance.now()+CATCH_CD;const p=POS[u];catchU(r,st,u,p.x,p.y)};

/* ---------- نهاية الجولة + XP ---------- */
const xpFor=(r,st,u)=>{const orig=(st.sk||[]).includes(u),caught=!!(st.out&&st.out[u]),n=Object.values(st.out||{}).filter(o=>o.by===u).length,seekWin=st.res==='seek';
  const win=(orig||caught)?seekWin:!seekWin;return{win,xp:Math.min(120,(orig?(win?60:14):caught?(win?40:12):(win?55:10))+n*8),n}};
function endO(o,r,res,why){const st=r.state;o['state.phase']='end';o['state.res']=res;o['state.why']=why;o['state.et']=NOW();
  parts(st).forEach(u=>{if(r.players[u]){const w=((st.sk||[]).includes(u)||(st.out&&st.out[u]))?res==='seek':res==='hide';o[`players.${u}.score`]=ctx.increment(w?100:20)}});return o}
function tick(r){
  const st=r.state;if(!st||!st.sk)return;if(st.map&&MD[st.map])useMap(st.map);const now=NOW();
  if(st.phase==='end'){
    if(ENDSND!==st.v){ENDSND=st.v}
    if(st.pv)return;
    lock('hnf'+r.id+st.v,()=>{const x=xpFor(r,st,me());if(x.win){confetti(60);sfx('win')}else sfx('bad');
      if(RTFB)deleteDoc(doc(db,'rooms',r.id,'pos',me())).catch(()=>{});
      const orig=(st.sk||[]).includes(me()),caught=!!(st.out&&st.out[me()]);
      return finalize('hn'+r.id+st.v,{xp:x.xp,win:x.win,g:'hunt',sc:(orig?'ملاحِق':caught?'اتمسك':'هارب')+(x.win?' • فوز':'')})});return}
  if(!D||!st.t1||now<st.t1-3000)return;
  const w=winner(r,st,now);if(!w){WS.k='';return}
  const key=st.v+w[0]+w[1];if(WS.k!==key)WS={k:key,t:now};
  /* الهوست بينهي الجولة فورًا؛ لو غايب أول لاعب تاني بينهيها بعد 3.5 ثانية */
  const first=r.playerIds.find(u=>r.players[u]&&u!==r.host);
  if(r.host===me()||(now-WS.t>3500&&me()===first))lock('hnw'+r.id+key,()=>upd(endO({},r,w[0],w[1])))}
function endHtml(r,st){const res=st.res,host=r.host===me(),x=xpFor(r,st,me());
  const why={all:'اتمسكوا كلهم قبل ما الوقت يخلص',time:'الوقت خلص وفيه هاربين لسه ما اتلقوش',leave:'لما حد خرج'}[st.why]||'';
  const rb=(c,sz=40)=>`<span class="rb" style="background-size:${7*sz}px ${8*sz}px;width:${sz}px;height:${sz}px;background-position:0 -${c*sz}px"></span>`;
  const rows=parts(st).filter(u=>r.players[u]).map(u=>{const orig=(st.sk||[]).includes(u),caught=!!(st.out&&st.out[u]),w=xpFor(r,st,u).win,n=Object.values(st.out||{}).filter(o=>o.by===u).length;
    return`<div class="pl2${w?' win':''}">${rb(st.col[u])}<b>${esc(nameOf(r,u))}${u===me()?' (إنت)':''}</b><span class="muted small">${orig?'🔎 ملاحِق أساسي':caught?'🔎 اتمسك':'🫥 فاضل لآخر الوقت'}${n?' • مسك '+n:''}</span><span>${w?'🏆':''}</span></div>`}).join('');
  let es='';const el=st.et?Math.max(0,Math.min(ENDMS,NOW()-st.et)):ENDMS;
  if(el<ENDMS-200){const sty=`--T:${ENDMS}ms;--e:${-el}ms`,last=Object.entries(st.out||{}).sort((a,b)=>(b[1].t||0)-(a[1].t||0))[0];
    if(res==='seek'){const tg=last?[last[0]]:(st.sk||[]).slice(0,1);
      es=`<div class="es sw" style="${sty}" data-a="hnskip"><div class="hole"></div><div class="tg">${tg.map(u=>rbs(st.col[u]||0,72)).join('')}</div><div class="col" style="position:absolute;bottom:14%;left:0;right:0;align-items:center;display:flex;flex-direction:column"><div class="ttl">${st.why==='all'?'🔎 لقيناكم كلكم!':'🔎 الملاحقة خلصت'}</div><div class="sub">${st.why==='all'?'مفيش هارب فاضل':'الملاحِقين كسبوا'}</div></div><div class="sk">اضغط للتخطّي</div></div>`}
    else{const sv=parts(st).filter(u=>r.players[u]&&!(st.sk||[]).includes(u)&&!(st.out&&st.out[u]));
      es=`<div class="es hw" style="${sty}" data-a="hnskip"><div class="rays"></div><div class="sun"></div><div class="gr"></div><div class="tg">${sv.slice(0,8).map(u=>rbs(st.col[u]||0,60)).join('')}</div><div class="col" style="position:absolute;top:12%;left:0;right:0;align-items:center;display:flex;flex-direction:column"><div class="ttl">🌅 فضلتوا مستخبّيين!</div><div class="sub">الوقت عدّى وماحدش لقاكم</div></div><div class="sk">اضغط للتخطّي</div></div>`}}
  return `<div class="hn" id="hnend">${es}<div class="card center"><div style="font-size:64px">${res==='seek'?'🔎':'🫥'}</div><h2 class="ch">${res==='seek'?'الملاحِقين كسبوا!':'الهاربين كسبوا!'}</h2>
  <p class="${x.win?'gold':'muted'}">${x.win?'🎉 فريقك فاز':'فريقك خسر'}${why?' • '+why:''}</p><div style="margin:8px 0">${rows}</div>
  <p>مكافأتك: <b class="gold">+${x.xp} XP</b> تقريبًا</p>
  ${host?`<div class="row"><button class="btn gold" data-a="hnnew">🔄 جولة جديدة</button><button class="btn ghost" data-a="tolobby">↩ لوبي</button></div>`:'<p class="muted">⏳ مستني الهوست…</p>'}</div></div>`}
ACT.hnskip=()=>{const e=document.querySelector('#hnend .es');if(e)e.remove()};
ACT.hnnew=async()=>{const r=ctx.CR;if(!r||r.host!==me())return;await load();const o=ctx.promoteSpecs(r,{}),st=await G.hunt.start({...r,playerIds:o.playerIds||r.playerIds});await upd({...o,state:st})};
function sync(r){const st=r.state,root=$('#hn');if(!root||!D||!st||!st.col)return;useMap(st.map||'mansion');
  posListen(r);if(root.dataset.v!==String(st.v)||!CV||!CV.isConnected)build(r,st);
  if(!RAF){LAST=performance.now();RAF=requestAnimationFrame(frame)}hud(r,st)}

Object.assign(G.hunt,{
  lobby:r=>'<div class="card inner" style="text-align:start"><b>⚙ تخصيص اللعبة</b>'+['hnmap','hnsk','hnht','hnct','hnsp','hnvi'].map(k=>optR(r,k)).join('')+'</div>'+
    `<div class="card inner" style="text-align:start"><b>إزاي بتتلعب؟</b><div class="muted" style="line-height:1.9">🫥 <b>الهاربين</b>: اجروا لأي مكان ✦ واختبّوا قبل ما وقت الاستخباء يخلص<br>🔎 <b>الملاحِق</b> (واحد أو اتنين): عيونهم مقفولة لحد ما الاستخباء يخلص، وبعدين بيفتّشوا الأماكن ويمسكوا أي هارب ظاهر<br>🤝 اللي بيتمسك بيتحوّل ملاحِق ويساعدهم<br>🏆 آخر هاربين ما اتمسكوش لحد نهاية الوقت بيفوزوا، ولو اتمسكوا كلهم قبل كده الملاحِقين بيفوزوا<br>🎮 جويستيك على الموبايل • WASD/الأسهم + (E) اختبي/فتّش + (مسافة) امسك على الكمبيوتر</div></div>`,
  async start(r,o){await load();const pv=!!(o&&o.pv);
    const ids=r.playerIds.filter(u=>r.players[u]&&!r.players[u].bot);
    if(ids.length<3&&!pv){toast('محتاجين 3 لاعبين على الأقل','bad');throw new Error('hunt:min')}
    const mo=String(opt(r,'hnmap','mansion')),mid=mo==='rnd'?shuf(Object.keys(MAPS))[0]:(MAPS[mo]?mo:'mansion');useMap(mid);
    const n=ids.length,so=String(opt(r,'hnsk','auto')),sc=so==='2'&&n>=5?2:so==='1'?1:(n>=6?2:1),order=shuf(ids),sk=pv?(o.role==='hide'?[]:[ids[0]]):order.slice(0,sc),cols=shuf([0,1,2,3,4,5,6,7]);
    const col={};ids.forEach((u,i)=>{col[u]=cols[i%8]});
    /* أماكن الاستخباء: بنختار مجموعة موزّعة (بعد 40px على الأقل من بعض) وصالحة للمشي */
    const all=cands().map((c,i)=>({...c,i})).filter(c=>footOk(c.x,c.y)),want=Math.max(8,Math.min(all.length,(n-sc)*2+3)),pick=[];
    for(const c of shuf(all)){if(pick.length>=want)break;if(pick.every(p=>Math.hypot(p.x-c.x,p.y-c.y)>=40))pick.push(c)}
    const hs=optv(r,'hnht')[2],cs=optv(r,'hnct')[2],v=NOW();
    return{...(pv?{pv:true}:{}),map:mid,cfg:{spd:optv(r,'hnsp')[2],vis:optv(r,'hnvi')[2]},phase:'play',v,t1:v+hs,t2:v+hs+cs,rd:((r.state&&r.state.rd)||0)+1,sk,col,sp:pick.map(p=>p.i),out:{},res:'',why:''}},
  render(r){const st=r.state;
    if(st.phase==='end')return endHtml(r,st);
    if(!st.col||st.col[me()]==null)return '<div class="card center"><div class="lobi">🫥</div><h2 class="ch">👀 بتتفرج</h2><p class="muted">اللعبة شغالة… هتدخل مع الكل في الجولة الجاية</p></div>';
    return '<div class="hn" id="hn"><div class="card center">'+(D?'':'⏳ بنحمّل الخريطة…')+'</div></div>'},
  after(r){if(r.state.phase==='end'){try{GZFS.exit()}catch{}return}load().then(()=>{if(ctx.CR&&ctx.CR.id===r.id){OVK='';sync(ctx.CR)}}).catch(e=>{console.error('hunt',e);toast('تعذّر تشغيل اللعبة: '+((e&&e.message)||'خطأ في تحميل الأصول')+' — حدّث الصفحة','bad')})},
  patch(r){sync(r)},
  tick,
  canChat:()=>true,
  sig:r=>(r.state.phase==='end'?'end':'g')+'|'+r.state.v
});
}
