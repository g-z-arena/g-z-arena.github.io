/* GZ Arena — المخادع الأفضل
   لعبة 2D بكسل آرت: روبوتات في قصر مسكون — فيه مخادع (أو اتنين) وسطكم. الأبرياء بيخلّصوا مهام والمخادع بيقتل ويخرّب.
   الحركة لحظية: كل لاعب بيبعت مكانه في rooms/{id}/pos/{uid} (حوالي مرتين في الثانية) والباقي بيتحرك بنعومة (interpolation).
   الأحداث المهمة (قتل / مهام / اجتماع / تصويت) في r.state بتاع الغرفة. بيتحمّل وقت الحاجة من index.html وبيتوصّل بـ install(ctx). */
import {BOT_BY_ID,drawHat,hatH,trailPush,trailDraw} from '/js/botfx.js?v=1';
import '/js/fullscreen.js?v=1';
export function install(ctx){
const {ACT,G,$,esc,toast,sfx,confetti,lock,finalize,me,upd,paint,view,db,doc,collection,setDoc,deleteDoc,onSnapshot,listen,optRow,opt}=ctx;

/* ---------- عناصر الروبوت التجميلية (قبعات + آثار) — مرسومة بالكود من js/botfx.js ---------- */
const TRS={},TNOW=()=>performance.now();
const cosOf=(r,u)=>{const pl=(r&&r.players&&r.players[u])||{},h=BOT_BY_ID[pl.hat],t=BOT_BY_ID[pl.trl];return{h:h&&h.type==='hat'?h:null,t:t&&t.type==='trl'?t:null}};
const cosTrail=(cs,u,c,x,y,sy,fx,ents,g,S,Z)=>{if(!cs.t)return;const st=TRS[u]||(TRS[u]=[]),tn=TNOW();if(c>0&&!(fx&&(fx.sit||fx.dy)))trailPush(st,x,y,tn);ents.push({y:(sy||y)-.6,f(){trailDraw(g,st,cs.t.fx,cs.t.c1,cs.t.c2,S,Z,tn)}})};
/* ---------- ثوابت ---------- */
const A='/assets/impostor/',AV=4;
/* ساعة موحّدة: ساعات الأجهزة ممكن تكون غلط (أيام/ساعات) فكانت العدّادات بتطلع أرقام ضخمة. بناخد الوقت الحقيقي من هيدر Date بتاع سيرفر الموقع ونصحّح بيه */
let SKEW=0;const NOW=()=>Date.now()+SKEW;
const syncClock=async()=>{try{const t0=Date.now(),r=await fetch(location.origin+'/?_t='+t0,{method:'HEAD',cache:'no-store'}),d=r.headers.get('date'),t1=Date.now();if(d){const sv=new Date(d).getTime();if(sv>0)SKEW=sv+(t1-t0)/2-t1}}catch{}};
syncClock();setInterval(syncClock,300000);
const KILL_R=30,REPORT_R=42,TASK_R=24,VENT_R=22,SAB_CD=38000,BRIEF=5000,MEET=45000,VOTE_AT=7000,RES=5500;
const VIS={crew:100,imp:135,cDark:42,iDark:105};
/* إعدادات الهوست (بتتثبّت في state.cfg أول الجولة) */
const CFGD={tk:6,kcd:22000,spd:64,vis:1};
const cf=st=>({...CFGD,...((st&&st.cfg)||{})});
const OPTS={immap:{l:'🗺 الخريطة',d:'mansion',a:[['mansion','🏚️ القصر المسكون'],['ship','🚀 السفينة الفضائية'],['bunker','🕳️ القاعدة تحت الأرض'],['alley','🏘️ الحارة المصرية'],['rnd','🎲 عشوائي']]},
 imtk:{l:'🛠 عدد المهمات',d:'mid',a:[['few','قليل (4)',4],['mid','متوسط (6)',6],['many','كتير (9)',9]]},
 imic:{l:'🔪 عدد المخادعين',d:'auto',a:[['auto','تلقائي'],['1','واحد'],['2','اتنين (6+ لاعبين)']]},
 imkc:{l:'⏱ كولداون القتل',d:'mid',a:[['short','قصير',15000],['mid','عادي',22000],['long','طويل',35000]]},
 imsp:{l:'👟 سرعة اللاعبين',d:'mid',a:[['slow','بطيئة',54],['mid','عادية',64],['fast','سريعة',76]]},
 imvi:{l:'👁 مدى الرؤية',d:'mid',a:[['low','قصير',.75],['mid','عادي',1],['high','واسع',1.25]]}};
const optv=(r,k)=>{const o=OPTS[k],cur=String(opt(r,k,o.d));return o.a.find(x=>x[0]===cur)||o.a.find(x=>x[0]===o.d)};
const optR=(r,k)=>{const o=OPTS[k];return ctx.optRow(r,k,o.l,o.a.map(x=>[x[0],x[1]]),o.d)};
const COLN=['أحمر','أزرق','أخضر','أصفر','بنفسجي','برتقالي','تركواز','وردي'];
const TASKK=['hold','seq','sw','tap','mem','slider','code','wires','dial','count','odd','math','word','lights','rot','slide','clean','whack','fill','cards'];
const TASKN={hold:'اضغط وامسك',seq:'رتّب الأرقام',sw:'شغّل المفاتيح',tap:'اضغط بسرعة',mem:'كرّر تسلسل الألوان',slider:'وقّف المؤشر في الأخضر 3 مرات',code:'اكتب الكود',wires:'وصّل الأسلاك بنفس اللون',dial:'اضبط القرص على الرقم',count:'عُدّ العناصر',odd:'اكتشف المختلف',math:'حلّ المسائل',word:'رتّب حروف الكلمة',lights:'طفّي كل الأنوار',rot:'دوّر كل الأسهم لفوق',slide:'اسحب المقبض لفتح القفل',clean:'نضّف كل البقع',whack:'اضرب الأهداف المضيئة',fill:'املا الخزان لحد العلامة',cards:'طابق الكروت'};

/* ---------- تحميل الأصول ---------- */
let D=null,MAP=null,ROB=null,PRP=null,LOADING=null,MASK=null,CURMAP='',MD={};
const MAPS={mansion:A,ship:A+'ship/',bunker:A+'bunker/',alley:A+'alley/'};
const img=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
const loadMap=async id=>{const b=MAPS[id],[d,m,pr]=await Promise.all([fetch(b+'data.json?v='+AV).then(r=>r.json()),img(b+'map.png?v='+AV),img(b+'props.png?v='+AV)]);MD[id]={D:d,MAP:m,PRP:pr}};
const load=()=>LOADING||(fetchSfx(),LOADING=Promise.all([img(A+'robots.png?v='+AV),...Object.keys(MAPS).map(loadMap)]).then(([r])=>{ROB=r;useMap(CURMAP||'mansion')}).catch(e=>{LOADING=null;throw e}));
function useMap(id){if(!MD[id])id='mansion';if(!MD[id]||CURMAP===id&&D===MD[id].D)return;const m=MD[id];CURMAP=id;D=m.D;MAP=m.MAP;PRP=m.PRP;MASK=D.mask;LB=D.lb||LB0;W8=null;FLOW={}}
const mapOf=r=>{const st=r&&r.state;if(st&&st.map&&r.status!=='lobby')return st.map;const o=String(opt(r,'immap','mansion'));return o==='rnd'?'mansion':o};

/* ---------- CSS ---------- */
if(!document.getElementById('imcss')){const s=document.createElement('style');s.id='imcss';s.textContent=`
.im{position:relative;max-width:780px;margin:0 auto;user-select:none;-webkit-user-select:none}
.im .ibr{display:flex;gap:8px;align-items:center;justify-content:space-between;margin-bottom:8px;flex-wrap:wrap;min-height:46px;padding:4px 2px}
.im .prog{flex:1;min-width:70px;height:12px;border-radius:8px;background:#1b2260;overflow:hidden;border:1px solid #3a46a8}.im .prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#2ee59d,#7dffcf);transition:width .5s}
.im .role{font:800 14px Changa;padding:3px 12px;border-radius:20px;background:#1b2260}.im .role.imp{background:#7a1228;color:#ffd0d8;box-shadow:0 0 12px #ff3355aa}.im .role.crew{background:#12402f;color:#bfffe2}.im .role.ghost{background:#2a3050;color:#c9d6ff}
.im.lb{max-width:780px}.im .lbt{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}
.im .lbc{display:flex;align-items:center;gap:8px;background:#0c0a22;border:2px dashed #ffb400;border-radius:12px;padding:4px 10px}.im .lbc b{font:900 24px Changa;letter-spacing:.15em;color:#ffd24a}
.im .lbn{font:800 14px Cairo;color:#ffb4c0;background:#1b0f2a;border-radius:20px;padding:6px 12px}.im .lbn.ok{color:#7dffc4}
.im .lvw{border-color:#5a3aa0;box-shadow:0 0 30px #7a3cff44}.im .lvw::after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 55%,#05030cbb 100%)}
.im .lbh{position:absolute;top:8px;left:0;right:0;text-align:center;z-index:3;color:#fff;font:800 13px Cairo;text-shadow:0 1px 4px #000;pointer-events:none}
.lbh small{display:block;font:700 10.5px Cairo;opacity:.75;margin-top:1px}
.fnb{position:absolute;top:44px;left:50%;transform:translateX(-50%);z-index:5;background:#c0102aee;color:#fff;font:800 13px Cairo;padding:6px 12px;border-radius:12px;border:2px solid #fff6;pointer-events:none;white-space:nowrap;animation:fnb .25s}
@keyframes fnb{from{transform:translate(-50%,-8px) scale(.8);opacity:0}}
.emt{position:absolute;right:8px;bottom:126px;z-index:6;display:flex;gap:4px;padding:4px;border-radius:14px;background:#141a44ee;border:2px solid #fff4;box-shadow:0 3px 0 #0007;direction:ltr}
.emt[hidden],.fnb[hidden]{display:none}
.emt button{width:34px;height:34px;padding:0;display:grid;place-items:center;border-radius:10px;border:0;background:#243070;color:#fff;cursor:pointer;touch-action:manipulation}
.emt button:active{background:#3a4ba8;transform:scale(.92)}
.emt .ms{margin:0;font-size:21px;line-height:1}
.im .ab .ms{margin-inline:0 4px;font-size:18px;vertical-align:-.25em}
.im .ab.g{background:#1f7a4a}
.im .lbb{display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap;margin:12px 0}.im .lbs[hidden]{display:none}
.im.fs{position:fixed;inset:0;height:100vh;height:100dvh;width:100vw;z-index:30;max-width:none;margin:0;padding:max(6px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));background:#05030c;display:flex;flex-direction:column;overflow:auto;box-sizing:border-box}
.im.fs .vw{flex:1;min-height:0;aspect-ratio:auto;border-radius:12px}.im.fs .ibr{margin-bottom:4px}
html.imfs,html.imfs body,html.imfit,html.imfit body{overflow:hidden;overscroll-behavior:none}
.im.fit{display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;max-width:none}.im.fit .vw{flex:1;min-height:0;aspect-ratio:auto}
@media(min-width:900px){.im.fs .ab{font-size:16px;padding:12px 18px;min-width:96px}.im.fs .joy{width:150px;height:150px}.im.fs .joy i{width:62px;height:62px;margin:-31px}.im.fs .tl{font-size:14px;padding:8px 12px}}
@media(max-height:520px){.im.fs .ibr{margin-bottom:2px;gap:4px}.im.fs .ibr .btn{padding:3px 8px}.im.fs .role{font-size:12px;padding:2px 8px}.im.fs .joy{width:92px;height:92px}.im.fs .joy i{width:38px;height:38px;margin:-19px}
 .im.fs .ab{font-size:12px;padding:6px 9px;min-width:60px}.im.fs .tl{font-size:10.5px;padding:3px 6px;line-height:1.5;max-width:42%}.im.fs .ov{padding:4px}.im.fs .ov .cd{padding:8px}.im.fs .ctl{height:110px}}
@media(max-width:480px){.im.fs .prog{min-width:70px}.im.fs .tl{max-width:55%;font-size:11px}}
.im .vw{position:relative;width:100%;aspect-ratio:16/10;background:#05030c;border-radius:14px;overflow:hidden;border:2px solid #3a2a5a;touch-action:none}
.im canvas{width:100%;height:100%;display:block;image-rendering:pixelated;touch-action:none}
.im .ov{position:absolute;inset:0;display:grid;place-items:center;background:#05030ce6;z-index:5;padding:10px;overflow:auto}
.im .ov .cd{background:linear-gradient(135deg,#140c30,#2a1250);border:2px solid #7a5cff;border-radius:18px;padding:16px;text-align:center;max-width:420px;width:100%}
.im .ov h3{margin:0 0 6px;font:800 22px Changa}.im .big{font:800 34px Changa}
.im .tl{position:absolute;top:8px;inset-inline-start:8px;z-index:3;background:#0b0820d9;border:1px solid #ffffff22;border-radius:12px;padding:7px 9px;font-size:12px;line-height:1.5;pointer-events:none;width:max-content;min-width:150px;max-width:min(270px,62%);box-shadow:0 4px 14px #0008}
.im .tl .tlh{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px;padding-bottom:4px;border-bottom:1px solid #ffffff1f}.im .tl .tlc{background:#2ee59d;color:#052;border-radius:10px;padding:0 8px;font:900 11px Changa}
.im .tl .tli{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:3px 0}.im .tl .tln{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.im .tl .tlr{flex:none;font-size:10px;line-height:1.6;background:#7a5cff44;border:1px solid #7a5cffaa;border-radius:10px;padding:0 7px;color:#e0d6ff;white-space:nowrap}.im .tl .tli.fk{opacity:.85}.im .tl .tli.ok{color:#7dffc4;justify-content:center}.im .tl .tlm{text-align:center;color:#ffd24a;font-size:11px;margin-top:2px}
.im .mg{text-align:center}.im .mg .muted{margin:6px 0}
.im .bigb{width:100%;padding:26px 0;font:900 24px Changa;border-radius:16px;border:2px solid #ffb400;background:linear-gradient(135deg,#7a2cff,#c0267a);color:#fff;touch-action:manipulation;user-select:none}
.im .mbar{height:10px;border-radius:6px;background:#1b1450;overflow:hidden;margin:10px 0}.im .mbar i{display:block;height:100%;width:0;background:#2ee59d;transition:width .1s}
.im .g4{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}.im .g4 button{height:64px;border-radius:14px;border:3px solid #0006;opacity:.55;transition:opacity .15s,transform .15s}.im .g4 button.fl{opacity:1;transform:scale(1.06);box-shadow:0 0 22px #fff9}
.im .trk{position:relative;height:34px;border-radius:10px;background:#1b1450;border:2px solid #7a5cff;margin:12px 0;overflow:hidden}.im .trk .zn{position:absolute;top:0;bottom:0;background:#2ee59d88;border-inline:2px solid #2ee59d}.im .trk .mk{position:absolute;top:-2px;bottom:-2px;width:8px;border-radius:4px;background:#ffc21a;box-shadow:0 0 10px #ffc21a}
.im .cde{font:900 38px Changa;letter-spacing:.2em;color:#ffd24a;margin:6px 0}.im .cin{font:900 30px Changa;letter-spacing:.3em;background:#0b0820;border-radius:10px;padding:4px;margin-bottom:8px;color:#fff}
.im .kp{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.im .kp button{font:800 20px Changa;padding:10px 0;border-radius:10px;border:2px solid #7a5cff;background:#1b1450;color:#fff}
.im .wr{display:flex;justify-content:space-around;margin:10px 0}.im .wr>div{display:flex;flex-direction:column;gap:10px}.im .wr button{width:62px;height:40px;border-radius:12px;border:3px solid #0008}.im .wr button.sel{outline:3px solid #fff;transform:scale(1.1)}.im .wr button.dn{opacity:.25}
.im .rng{width:100%;margin:10px 0;height:34px;accent-color:#ffd24a}.im .dlr{display:flex;align-items:center;justify-content:center;gap:18px;margin:6px 0}.im .dlr .btn{font-size:22px;padding:8px 18px;min-width:64px}.im .dlv{min-width:84px;font:900 40px Changa;color:#fff;border:2px solid #3a47c9;border-radius:14px;padding:2px 10px;transition:.2s}.im .dlv.ok{color:#2ee59d;border-color:#2ee59d;box-shadow:0 0 16px #2ee59d88;transform:scale(1.1)}.im .shk{animation:imshk .3s}@keyframes imshk{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.im .gr{display:grid;gap:6px;margin:8px 0}.im .gr button{font:800 24px Changa;aspect-ratio:1;border-radius:12px;border:2px solid #7a5cff;background:#1b1450;color:#fff;padding:0}
.im .gr.c3{grid-template-columns:repeat(3,1fr)}.im .gr.c5{grid-template-columns:repeat(5,1fr)}.im .gr.c4{grid-template-columns:repeat(4,1fr)}.im .gr button.lit{background:#ffc21a;border-color:#fff;color:#241200}.im .gr button.ok{background:#12402f;border-color:#2ee59d}
.im .opr{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:8px 0}.im .opr button{font:800 20px Changa;padding:10px 18px;border-radius:12px;border:2px solid #7a5cff;background:#1b1450;color:#fff}
.im .sld{position:relative;height:50px;border-radius:25px;background:#1b1450;border:2px solid #7a5cff;margin:14px 0;direction:ltr;overflow:hidden;touch-action:none}.im .sld span{position:absolute;inset:0;display:grid;place-items:center;color:#9aa6d8;font:800 14px Cairo;pointer-events:none}.im .sld i{position:absolute;left:2px;top:2px;width:44px;height:42px;border-radius:21px;background:linear-gradient(135deg,#ffc21a,#ff8a00);cursor:grab;touch-action:none}
.im .stn{position:relative;height:130px;border-radius:12px;background:#0b0820;border:2px dashed #7a5cff;margin:8px 0;overflow:hidden}.im .stn button{position:absolute;font-size:28px;background:none;border:0;padding:0;transform:translate(-50%,-50%)}
.im .tank{position:relative;height:130px;width:60px;margin:8px auto;border-radius:10px;border:3px solid #9aa6d8;background:#0b0820;overflow:hidden}.im .tank i{position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(#4aa3ff,#2f7bff)}.im .tank b{position:absolute;left:0;right:0;border-top:3px dashed #2ee59d;bottom:80%}.im .tank u{position:absolute;left:0;right:0;bottom:70%;height:20%;background:#2ee59d33;text-decoration:none}
.im .tl .fk{opacity:.85}
.im .ctl{position:absolute;inset:auto 0 0 0;height:150px;z-index:4;pointer-events:none;direction:ltr}
.im .joy{position:absolute;left:10px;bottom:10px;width:110px;height:110px;border-radius:50%;background:#ffffff14;border:2px solid #ffffff30;pointer-events:auto;touch-action:none}
.im .joy i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:#ffffff55;border:2px solid #fff8}
.im .acts{position:absolute;right:8px;bottom:8px;display:flex;flex-direction:column;gap:6px;align-items:flex-end;pointer-events:auto}
.im .acts .row2{display:flex;gap:6px}
.im .ab{font:800 13px Cairo;padding:9px 12px;border-radius:12px;border:2px solid #fff6;color:#fff;background:#243070;cursor:pointer;min-width:72px;touch-action:manipulation;box-shadow:0 3px 0 #0007}
.im .ab[hidden]{display:none}.im .ab:disabled{opacity:.45;box-shadow:none}.im .ab.k{background:#a3122c}.im .ab.u{background:#1f8a5b}.im .ab.r{background:#c97a00}.im .ab.s{background:#5a2b9a}.im .ab:active{transform:translateY(2px)}
.im .sab{position:absolute;top:8px;inset-inline-end:8px;z-index:3;font:800 13px Changa;color:#ffdada;background:#a3122ccc;padding:4px 10px;border-radius:10px;animation:imbl .8s infinite alternate}
@keyframes imbl{to{opacity:.55}}
.im .tg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}.im .tg button,.im .tsw button{font:800 20px Changa;padding:14px 0;border-radius:12px;border:2px solid #7a5cff;background:#1b1450;color:#fff;cursor:pointer}
.im .tg button.on{background:#12402f;border-color:#2ee59d}.im .tsw{display:flex;gap:8px;justify-content:center;margin:12px 0}.im .tsw button{width:52px;height:90px;font-size:14px}.im .tsw button.on{background:#2ee59d;color:#052;border-color:#fff}
.im .hold{width:100%;padding:22px 0;font:800 20px Changa;border-radius:14px;border:2px solid #7a5cff;background:#1b1450;color:#fff;touch-action:none;position:relative;overflow:hidden}.im .hold i{position:absolute;left:0;top:0;bottom:0;width:0;background:#2ee59d66}.im .hold span{position:relative}
.im .pg{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:10px 0;text-align:start}
.im .cd.mv{max-width:540px;width:100%;max-height:100%;overflow:auto;position:relative;padding:10px 12px 12px;border:1px solid #4a3a8a;background:linear-gradient(180deg,#1a1245,#0b0822)}
.im .mvl{position:absolute;inset:0 0 auto;height:4px;background:repeating-linear-gradient(135deg,#e8203a 0 10px,#2a0a14 10px 20px);background-size:28px 4px;animation:mvst 1s linear infinite;border-radius:4px 4px 0 0}@keyframes mvst{to{background-position:28px 0}}
.im .mvh{display:flex;align-items:center;gap:10px;margin:6px 0 4px;text-align:start}.im .mvi{font-size:30px;animation:mvbl 1s ease-in-out infinite}@keyframes mvbl{50%{transform:scale(1.18) rotate(-6deg)}}
.im .mvt{flex:1;min-width:0}.im .mvt small{display:block;color:#b9b0e8;font:600 12px Cairo}.im .mvt h3{margin:0;font:800 clamp(16px,4.4vw,21px) Changa}
.im .mvr{position:relative;flex:none;width:52px;height:52px}.im .mvr svg{width:100%;height:100%;transform:rotate(-90deg)}.im .mvr circle{fill:none;stroke-width:3.4}.im .mvr .t{stroke:#ffffff1c}.im .mvr .f{stroke:#ffb400;stroke-linecap:round;stroke-dasharray:97.4;transition:stroke-dashoffset .9s linear,stroke .3s}.im .mvr.u .f{stroke:#ff3b5c}
.im .mvr b{position:absolute;inset:0;display:grid;place-items:center;font:900 18px Changa}.im .mvr.u b{color:#ff6b86;animation:mvbl .5s infinite}
.im .mvp{margin:6px 0;padding:6px 10px;border-radius:10px;font:700 13px Cairo;background:#ffffff0f;color:#d6d0ff}.im .mvp.v{background:#2a1f6b;color:#fff}.im .mvp.d{color:#ffd45e}
.im .mvb{position:relative;height:24px;display:grid;place-items:center;border-radius:12px;background:#0b0822;border:1px solid #3a2a5a;overflow:hidden;margin-bottom:8px}.im .mvb i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#2ee59d,#18a874);transition:width .5s}.im .mvb span{position:relative;display:block;font:800 12px Cairo;line-height:1.5;padding-top:1px;color:#fff;text-shadow:0 1px 2px #000;white-space:nowrap}
.im .pg.sm{gap:6px}.im .pg.sm .pc{padding:4px 6px}.im .pg.sm .pc .rb{transform:scale(.85)}
.im .pc{position:relative;padding:7px 8px;border-radius:14px;background:linear-gradient(160deg,#150f3a,#0b0822);transition:transform .15s,border-color .15s,box-shadow .15s}.im .pc:not(:disabled):hover{transform:translateY(-2px);border-color:#7a5cff}
.im .pc .ipn{flex:1;min-width:0;display:flex;flex-direction:column;text-align:start}.im .pc .ipn b{flex:none}.im .pc .ipn small{color:#9f94d8;font:600 10px Cairo;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.im .pc.sel{border-color:#ffb400;box-shadow:0 0 0 2px #ffb40044,0 6px 18px #ffb40033;background:linear-gradient(160deg,#3a2a08,#1a1204)}.im .pc.vd{border-color:#2a6a55}
.im .pc .vt{font-style:normal;color:#2ee59d;font-weight:900}.im .pc .mine{position:absolute;top:-8px;inset-inline-end:8px;font:800 10px Cairo;background:#ffb400;color:#2a1a00;padding:1px 8px;border-radius:8px;font-style:normal}
.im .pc.dead{filter:grayscale(.8)}.im .mvs{width:100%;margin-top:2px}.im .mvs.sel{border-color:#ffb400;color:#ffd45e}
.im .cd.rs{max-width:460px;width:100%;max-height:100%;overflow:auto;padding:12px 14px;text-align:center}
.im .rse{position:relative;height:96px;display:grid;place-items:center;overflow:hidden}.im .rsav{animation:rsej 2s .3s cubic-bezier(.5,0,.9,.6) forwards}@keyframes rsej{0%{transform:translateX(0) rotate(0) scale(1);opacity:1}80%{opacity:1}100%{transform:translateX(-170px) rotate(540deg) scale(.25);opacity:0}}
.im .rsst{position:absolute;inset:0;background:radial-gradient(1.5px 1.5px at 20% 30%,#fff,transparent),radial-gradient(1px 1px at 70% 60%,#9fe7ff,transparent),radial-gradient(1.5px 1.5px at 40% 80%,#fff,transparent),radial-gradient(1px 1px at 85% 25%,#ffd45e,transparent),radial-gradient(1px 1px at 10% 70%,#fff,transparent);animation:rsstr 2s linear infinite}@keyframes rsstr{to{transform:translateX(40px)}}
.im .rsn{opacity:0;animation:rsfd .5s 1.9s forwards;margin:2px 0}.im .rsr{opacity:0;animation:rsfd .6s 2.3s forwards;font:800 18px Changa;margin:2px 0 8px}.im .rsr.g{color:#2ee59d}.im .rsr.b{color:#ff6b86}.im .rsr.n{color:#c9c2f5}@keyframes rsfd{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.im .rsq{font-size:54px;margin:10px 0 0;animation:mvbl 1.4s ease-in-out infinite}.im .rsq~.rsn,.im .rsq~.rsr{animation-delay:.3s}
.im .rst{display:grid;gap:7px;text-align:start}.im .rsv{opacity:0;animation:rsfd .45s var(--d) forwards;background:#0b0822;border:1px solid #3a2a5a;border-radius:12px;padding:6px 8px}
.im .rsh{display:flex;align-items:center;gap:8px;font:700 13px Cairo}.im .rsh b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.im .rsh em{font:900 15px Changa;color:#ffd45e;font-style:normal}.im .rsk{width:26px;text-align:center}
.im .rsbar{height:6px;border-radius:4px;background:#ffffff14;margin:5px 0;overflow:hidden}.im .rsbar i{display:block;height:100%;background:linear-gradient(90deg,#ffb400,#ff7a00);border-radius:4px}.im .rsw{display:flex;gap:3px;flex-wrap:wrap}
@media(prefers-reduced-motion:reduce){.im .mvl,.im .mvi,.im .rsst,.im .rsq{animation:none}.im .rsav{animation-duration:.01s}.im .rsn,.im .rsr,.im .rsv{animation-delay:0s}}

.im .pc{display:flex;gap:8px;align-items:center;background:#0b0822;border:2px solid #3a2a5a;border-radius:12px;padding:6px 8px;color:#fff;font:700 14px Cairo;cursor:pointer;min-width:0}
.im .pc:disabled{cursor:default}.im .pc.dead{opacity:.45}.im .pc.sel{border-color:#ffb400}.im .pc b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}.im .pc .tag{font-size:12px}
@keyframes rvsl{to{transform:translateX(28px)}}
@keyframes rvslam{from{transform:scale(3.4);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes rvup{from{transform:translateY(26px);opacity:0}to{transform:none;opacity:1}}
@keyframes rvbob{to{transform:translateY(-6px)}}
@keyframes rvout{to{opacity:0}}
@keyframes ksshake{0%,100%{transform:none}20%{transform:translate(-7px,3px)}40%{transform:translate(7px,-3px)}60%{transform:translate(-4px,2px)}80%{transform:translate(4px,-2px)}}
.im .ks{position:absolute;inset:0;z-index:9;background:#000;overflow:hidden;display:flex;align-items:center;justify-content:center;animation:ksin .06s,ksout .25s 1.55s forwards}
@keyframes ksin{from{opacity:0}}
@keyframes ksout{to{opacity:0}}
.im .ks::after{content:'';position:absolute;inset:0;background:#fff;opacity:0;animation:ksf .3s .5s;pointer-events:none}
@keyframes ksf{0%{opacity:.9}100%{opacity:0}}
.im .kss{position:absolute;inset:0;opacity:.55;background:repeating-linear-gradient(0deg,transparent 0 14px,#ff1f3d33 14px 16px,transparent 16px 30px);animation:rvsl .25s linear infinite}
.im .ksl{position:absolute;left:-25%;right:-25%;top:40%;height:18%;background:linear-gradient(90deg,transparent,#ff1f3d 25%,#fff 50%,#ff1f3d 75%,transparent);transform:rotate(-14deg) scaleX(0);animation:ksl .3s .12s forwards;box-shadow:0 0 30px #ff1f3d}
@keyframes ksl{to{transform:rotate(-14deg) scaleX(1)}}
.im .ksa{position:relative;z-index:2;direction:ltr;display:flex;align-items:center;gap:30px;animation:ksshake .4s .5s}
.im .ksk{display:inline-block;animation:kslunge 1s forwards}
@keyframes kslunge{0%{transform:translateX(-170px);opacity:0}30%{transform:translateX(0);opacity:1}55%{transform:translateX(70px)}100%{transform:translateX(34px)}}
.im .ksv{display:inline-block;position:relative;width:96px;height:96px;transform:scaleX(-1)}
.im .ksv1,.im .ksv2{position:absolute;inset:0}
.im .ksv1{animation:ksv1 .1s .5s forwards}.im .ksv2{opacity:0;animation:ksv2 .9s .5s forwards}
@keyframes ksv1{to{opacity:0}}
@keyframes ksv2{0%{opacity:1;transform:translateX(0) rotate(0)}100%{opacity:1;transform:translateX(-60px) rotate(18deg)}}
.im .ksn{position:absolute;left:50%;top:50%;margin:-13px -35px;opacity:0;animation:ksn .35s .35s}
@keyframes ksn{0%{opacity:0;transform:translate(-50px,-30px) rotate(-70deg)}30%{opacity:1}100%{opacity:0;transform:translate(50px,30px) rotate(40deg)}}
.im .kst{position:absolute;bottom:12%;left:0;right:0;text-align:center;z-index:3;font:900 24px Changa;color:#fff;text-shadow:0 0 14px #ff1f3d,0 2px 0 #000;animation:rvup .4s .85s both}.im .kst b{color:#ff6b86}
.im .ks.mt{animation:ksin .06s,mtp .22s 6 alternate,ksout .25s 1.35s forwards}
@keyframes mtp{from{background:#000}to{background:#4a0010}}
.im .mtc{text-align:center;animation:rvslam .4s cubic-bezier(.2,1.6,.4,1) both;z-index:2}.im .mtr{display:flex;justify-content:center}
.im .mtt{font:900 clamp(30px,9vw,54px) Changa;color:#ff3355;text-shadow:0 0 22px #ff1f3d,0 3px 0 #000}.im .mts{color:#fff;font:700 15px Cairo}

.im .ov:has(.rolev){background:#000;padding:0;overflow:hidden}
.im .rolev{position:absolute;inset:0;overflow:hidden;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u)*1.2);--c:#ff1f3d;--c2:#6b0012;animation:rvout .5s 4.5s forwards}
.im .rolev.c{--c:#2ee5c8;--c2:#053b36}
.im .rvx{position:absolute;left:50%;top:55%;width:calc(var(--u)*368.0);height:calc(var(--u)*368.0);margin:calc(var(--u)*-184.0);background:repeating-conic-gradient(var(--c) 0 5deg,transparent 5deg 20deg);opacity:.26;-webkit-mask:radial-gradient(closest-side,transparent 8%,#000 40%,transparent 72%);mask:radial-gradient(closest-side,transparent 8%,#000 40%,transparent 72%);animation:rvrot 16s linear infinite,rvfi .8s both}
.im .rvv{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 58%,transparent 28%,var(--c2) 100%);animation:rvp 1s infinite alternate}
.im .rvh{position:absolute;inset:0;z-index:5;pointer-events:none;background:repeating-linear-gradient(0deg,#0000 0 3px,#0006 3px 4px)}
.im .rvl{position:relative;z-index:2;color:#fffb;font:700 calc(var(--u)*5.5) Cairo;animation:rvup .5s .1s backwards}
.im .rvT{position:relative;z-index:2;margin-bottom:calc(var(--u)*1.6);font:900 calc(var(--u)*22)/1 Changa;color:var(--c);padding:0 .1em;-webkit-text-stroke:.calc(var(--u)*7) #000;paint-order:stroke fill;text-shadow:.calc(var(--u)*9) .calc(var(--u)*9) 0 var(--c2),calc(var(--u)*1.8) calc(var(--u)*1.8) 0 #000,0 0 calc(var(--u)*6) var(--c);animation:rvslam .5s .35s cubic-bezier(.2,1.7,.4,1) backwards,rvgl 2.6s 1.3s infinite}
.im .rvs2{position:relative;z-index:2;display:flex;align-items:flex-end;justify-content:center;gap:calc(var(--u)*2);animation:rvrise .7s .8s cubic-bezier(.2,1.2,.4,1) backwards}
.im .rvm{position:relative;text-align:center}
.im .rvm .rb{filter:drop-shadow(0 0 calc(var(--u)*1) var(--c)) drop-shadow(0 0 calc(var(--u)*3) var(--c));animation:rvbob .7s 1.5s infinite alternate}
.im .rvm::after{content:'';position:absolute;left:8%;right:8%;bottom:-.calc(var(--u)*8);height:calc(var(--u)*2.4);border-radius:50%;background:radial-gradient(var(--c),transparent 70%);opacity:.85;z-index:-1}
.im .rvm small{display:block;margin-top:calc(var(--u)*1.4);color:#fff;font:800 calc(var(--u)*4.4) Cairo;text-shadow:0 0 calc(var(--u)*1.5) var(--c)}
.im .rvm.k{opacity:.92;transform:scale(.78);transform-origin:bottom}
.im .rvsh{position:absolute;left:50%;top:50%;width:150%;aspect-ratio:1;margin:-75% 0 0 -75%;border:.calc(var(--u)*5) solid var(--c);border-radius:50%;opacity:0;animation:rvring 1.6s 1.2s infinite;z-index:-1}
.im .rvb2{position:relative;z-index:2;font:800 calc(var(--u)*6.5) Cairo;color:#fff;text-shadow:0 0 calc(var(--u)*2) var(--c),0 .calc(var(--u)*4) 0 #000;animation:rvtype 1s 1.5s steps(14) backwards}
.im .rvn{position:relative;z-index:2;color:#fffc;font:700 calc(var(--u)*4.4) Cairo;animation:rvup .5s 2s backwards}
.im .rvd{position:absolute;top:0;z-index:3;width:calc(var(--u)*1.3);background:#c40a24;border-radius:0 0 calc(var(--u)*1) calc(var(--u)*1);height:0;animation:rvdrip 1.8s ease-in forwards}
.im .rvp2{position:absolute;bottom:calc(var(--u)*-3);z-index:1;width:calc(var(--u)*1);height:calc(var(--u)*1);background:var(--c);opacity:0;animation:rvspk 2.6s linear infinite}
@keyframes rvrot{to{transform:rotate(360deg)}}
@keyframes rvfi{from{opacity:0}}
@keyframes rvp{from{opacity:.55}to{opacity:1}}
@keyframes rvrise{from{transform:translateY(calc(var(--u)*30)) scale(.6);opacity:0;filter:brightness(4)}to{transform:none;opacity:1}}
@keyframes rvgl{0%,90%,100%{transform:none;filter:none}93%{transform:translate(calc(var(--u)*-1.2),0) skewX(9deg);filter:hue-rotate(50deg)}96%{transform:translate(calc(var(--u)*1.2),0) skewX(-6deg)}}
@keyframes rvring{from{transform:scale(.4);opacity:.9}to{transform:scale(1.15);opacity:0}}
@keyframes rvtype{from{clip-path:inset(0 0 0 100%)}to{clip-path:inset(0 0 0 0)}}
@keyframes rvdrip{0%{height:0}60%{height:var(--h)}100%{height:var(--h);opacity:.0}}
@keyframes rvspk{0%{transform:translateY(0);opacity:0}15%{opacity:.9}100%{transform:translateY(calc(var(--u)*-120)) rotate(90deg);opacity:0}}
.rb{display:inline-block;width:36px;height:36px;background-image:url(${A}robots.png?v=${AV});background-repeat:no-repeat;image-rendering:pixelated;flex:none}
.im .tm{font:800 30px Changa;color:#ffb400}
.imend .rb{width:48px;height:48px}.imend .pl2{display:flex;gap:10px;align-items:center;padding:6px 4px;border-bottom:1px solid #26307a55;text-align:start}.imend .pl2 b{flex:1}
@media(prefers-reduced-motion:reduce){.im .sab{animation:none}}
`;document.head.appendChild(s)}
if(!document.getElementById('imscss')){const s=document.createElement('style');s.id='imscss';s.textContent=`
.im .ab.k{min-width:96px;padding:13px 16px;font-size:15px}.im .ab.k.cool{opacity:.55;box-shadow:none}
.im .ab.k.ready{border-color:#ffd24a;box-shadow:0 0 0 3px #ffd24a99,0 0 22px #ff3355;animation:imkr .6s infinite alternate}
@keyframes imkr{to{transform:scale(1.07)}}
.ims{background:linear-gradient(160deg,#0d0a2e,#1a0f3d 60%,#240d3a);border:2px solid #4b36b0;border-radius:18px;padding:12px;text-align:start;position:relative;overflow:hidden;animation:imsin .35s both;margin-bottom:8px}
.ims::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,#ffffff06 0 2px,transparent 2px 5px);pointer-events:none}
@keyframes imsin{from{opacity:0;transform:translateY(10px)}}
.ims-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;position:relative}.ims-top b{font:800 18px Changa}
.ims-pr{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px;position:relative}
.ims-p{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;border-radius:12px;border:2px solid #3a46a8;background:#12123a;color:#cfd6ff;cursor:pointer;font:700 12px Cairo;transition:.2s}
.ims-p span{font-size:22px}.ims-p.on{border-color:#ffd24a;background:#2a1f55;color:#fff;box-shadow:0 0 14px #ffd24a55}.ims-p:disabled{cursor:default}.ims-p:not(:disabled):active{transform:scale(.95)}
@media(max-width:420px){.ims-pr{grid-template-columns:repeat(2,1fr)}}
.ims-g{margin-bottom:10px;position:relative}.ims-gh{display:flex;justify-content:space-between;font:700 13px Cairo;margin-bottom:5px}
.ims-gb{position:relative;height:12px;border-radius:8px;background:linear-gradient(90deg,#2ee59d,#ffd24a 55%,#ff3355);border:1px solid #ffffff33;direction:ltr}
.ims-gb i{position:absolute;top:0;bottom:0;right:0;background:#0b0a22d9;border-radius:0 8px 8px 0;transition:width .4s}
.ims-gb s{position:absolute;top:-4px;width:6px;height:20px;margin-left:-3px;border-radius:3px;background:#fff;box-shadow:0 0 10px #fff;transition:left .4s}
.imm-h{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:2px 0 8px;font:800 14px Changa;position:relative}.imm-h b{color:#ffd24a;font-weight:800}
.imm{display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:8px;margin-bottom:12px;position:relative}
.imm-c{display:flex;flex-direction:column;align-items:stretch;gap:3px;padding:0 0 8px;border-radius:14px;border:2px solid #ffffff1c;background:#150f33;color:#fff;font-family:inherit;cursor:pointer;overflow:hidden;text-align:center;position:relative;transition:transform .15s,border-color .15s,box-shadow .15s}
.imm-c img{width:100%;aspect-ratio:16/10;object-fit:cover;display:block;image-rendering:pixelated;background:#0b0820;border-bottom:1px solid #ffffff14}
.imm-c b{font:800 13px Changa;padding:4px 6px 0}.imm-c small{font-size:11px;color:#a9a3d6;line-height:1.4;padding:0 6px;min-height:2.8em}
.imm-c:not(:disabled):hover{transform:translateY(-2px);border-color:#ffffff44}.imm-c:disabled{cursor:default}.imm-c:disabled:not(.on){opacity:.55}
.imm-c.on{border-color:#ffd24a;box-shadow:0 0 16px #ffd24a55;background:#241a55}.imm-c.on::after{content:"✓";position:absolute;top:6px;inset-inline-end:6px;width:22px;height:22px;border-radius:50%;background:#ffd24a;color:#2a1f00;font:900 13px/22px Changa;text-align:center;box-shadow:0 2px 8px #0008}
.imm-rn{display:grid;grid-template-columns:1fr 1fr;aspect-ratio:16/10;background:#0b0820;border-bottom:1px solid #ffffff14}.imm-rn img{aspect-ratio:auto;height:100%;border:0}
@media(max-width:420px){.imm{grid-template-columns:1fr 1fr}}
@media(prefers-reduced-motion:reduce){.imm-c{transition:none}}
.ims-grid,.ims-sws{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;position:relative}.ims-sws{margin-top:8px}
.ims-t,.ims-sw{background:#0a0824cc;border:1px solid #3a2a7a;border-radius:14px;padding:10px 12px}
.ims-h,.ims-sw{display:flex;align-items:center;gap:8px}.ims-h>div,.ims-sw>div{flex:1;min-width:0}
.ims-h b,.ims-sw b{display:block;font:800 14px Cairo;color:#fff}.ims-h small,.ims-sw small{color:#9aa5ff;font-size:11px}
.ims-i{font-size:24px;filter:drop-shadow(0 0 6px #7c3aed)}
.ims-v{font:800 13px Changa;color:#ffd24a;background:#2a1f55;padding:3px 9px;border-radius:12px;white-space:nowrap}
.ims-s{position:relative;display:flex;justify-content:space-between;align-items:flex-start;margin-top:12px;padding:0 4px}
.ims-s::before{content:'';position:absolute;top:11px;inset-inline:28px;height:4px;border-radius:4px;background:#2a2a6a}
.ims-f{position:absolute;top:11px;inset-inline-start:28px;height:4px;border-radius:4px;background:linear-gradient(90deg,#7c3aed,#ffd24a);width:calc((100% - 56px)*var(--i)/var(--m));transition:width .3s}
.ims-n{display:flex;flex-direction:column;align-items:center;gap:6px;background:none;border:0;color:#9aa5ff;font:700 12px Cairo;cursor:pointer;padding:0;z-index:1;min-width:56px}
.ims-n::before{content:'';width:26px;height:26px;border-radius:50%;background:#14173f;border:3px solid #3a46a8;box-sizing:border-box;transition:.2s}
.ims-n.on::before{background:#7c3aed;border-color:#c4a8ff}.ims-n.cur{color:#fff}
.ims-n.cur::before{background:#ffd24a;border-color:#fff;box-shadow:0 0 14px #ffd24a;transform:scale(1.2)}.ims-n:disabled{cursor:default;color:#9aa5ff}.ims-n.cur:disabled{color:#fff}
.ims-sw{color:#fff;text-align:start;cursor:pointer;font:inherit}.ims-sw:disabled{cursor:default;color:#fff}
.ims-k{width:44px;height:24px;border-radius:14px;background:#2a2a6a;position:relative;flex:none;transition:.2s;direction:ltr;display:block}
.ims-k u{position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:.2s}
.ims-sw.on .ims-k{background:#2ee59d}.ims-sw.on .ims-k u{left:23px}
@media(prefers-reduced-motion:reduce){.ims,.im .ab.k.ready{animation:none}}
`;document.head.appendChild(s)}
const rb=(c,sz=36,col=0,dead=false)=>`<span class="rb" style="background-size:${7*sz}px ${8*sz}px;width:${sz}px;height:${sz}px;background-position:-${(dead?6:col)*sz}px -${c*sz}px"></span>`;

/* ---------- حالة اللعبة ---------- */
const parts=st=>Object.keys(st.col||{});
const isImp=(st,u)=>(st.imp||[]).includes(u);
const isDead=(r,st,u)=>!r.players[u]||!!(st.dead&&st.dead[u])||!!(st.ej&&st.ej[u]);
const aliveL=(r,st)=>parts(st).filter(u=>!isDead(r,st,u));
const doneN=(r,st)=>parts(st).filter(u=>!isImp(st,u)&&r.players[u]).reduce((a,u)=>a+((st.td&&st.td[u])||[]).length,0);
const needN=(r,st)=>parts(st).filter(u=>!isImp(st,u)&&r.players[u]).reduce((a,u)=>a+((st.tk&&st.tk[u])||[]).length,0);
function winner(r,st){
  const al=aliveL(r,st),ai=al.filter(u=>isImp(st,u)).length,ac=al.length-ai;
  if(!ai)return'crew';if(ai>=ac)return'imp';
  const nd=needN(r,st);if(nd&&doneN(r,st)>=nd)return'crew';return null}
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- حركة وتصادم ---------- */
const tileOk=(x,y,st)=>{const tx=Math.floor(x/16),ty=Math.floor(y/16);if(ty<0||ty>=MASK.length||tx<0||tx>=MASK[0].length)return false;if(MASK[ty][tx]!=='1')return false;
  if(D.solids.some(o=>x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h))return false;
  if(st&&st.sab&&st.sab.k==='doors'&&st.sab.until>NOW()&&D.doors.some(d=>tx>=d.x&&tx<d.x+d.w&&ty>=d.y&&ty<d.y+d.h)&&!(ME&&inDoor(ME.x,ME.y)))return false;return true};
const inDoor=(x,y)=>{const tx=Math.floor(x/16),ty=Math.floor(y/16);return D.doors.some(d=>tx>=d.x&&tx<d.x+d.w&&ty>=d.y&&ty<d.y+d.h)};
const footOk=(x,y,st)=>tileOk(x-4,y,st)&&tileOk(x+4,y,st)&&tileOk(x-4,y-4,st)&&tileOk(x+4,y-4,st);
let BV=0,BE=0,DEADSEEN=false,ME=null,POS={},KEYS={},JOY={x:0,y:0},RAF=0,CV=null,CTX=null,DK=null,DKX=null,LAST=0,SENT=0,SX=0,SY=0,BUSY=null,VISP=0,LASTSIG='',KS=null;
const bEnd=st=>BV===st.v?BE:st.v+BRIEF;
const myIdx=(r,st)=>Math.max(0,parts(st).indexOf(me()));
function resetMe(r,st){const sp=D.spawn[myIdx(r,st)%D.spawn.length];if(!ME||ME.v!==st.v){POS={};DEADSEEN=false}ME={x:sp.x,y:sp.y,dir:1,mv:false,fr:0,v:st.v,mv2:st.mv||0};sendPos(true)}
/* توفير قراءات/كتابات Firestore: بنبعت الموقع بس لما الحركة تتغيّر عن اللي الباقيين بيتوقّعوه (dead-reckoning):
   ماشي في خط مستقيم = تقريبًا صفر كتابات، والباقيين بيكملوا الحركة بالسرعة. نبضة كل 20 ثانية بس. */
let SV=null;
function sendPos(force){const now=performance.now();if(!ME||!ctx.CR)return;
  const vx=ME.mv?(ME.vx||0):0,vy=ME.mv?(ME.vy||0):0;
  if(!force){if(document.hidden&&SV)return;
    if(SV){const dt=(now-SV.at)/1000,ex=SV.x+SV.vx*dt,ey=SV.y+SV.vy*dt,err=Math.hypot(ME.x-ex,ME.y-ey),dv=Math.hypot(vx-SV.vx,vy-SV.vy),since=now-SENT;
      const moved=err>12||dv>34||(!!ME.mv!==!!SV.m);
      if(!(moved&&since>600)&&since<20000)return}}
  SENT=now;SV={x:ME.x,y:ME.y,vx,vy,m:ME.mv?1:0,at:now};
  if(ctx.CR.pv)return;
  const pl={x:Math.round(ME.x),y:Math.round(ME.y),vx:Math.round(vx),vy:Math.round(vy),d:ME.dir,m:ME.mv?1:0};
  if(RT&&RT.rid===ctx.CR.id){const ex={};if(ME.seat){ex.s=ME.seat;ex.st=ME.sat}if(ME.em){ex.e=ME.em;ex.et=ME.emt}try{RT.ch.send({type:'broadcast',event:'p',payload:{u:me(),...pl,...ex}})}catch{}}
  else if(RTFB)setDoc(doc(db,'rooms',ctx.CR.id,'pos',me()),{...pl,t:NOW()}).catch(()=>{})}
let UNS=null,PRID=null,RT=null,RTFB=false;
/* مواقع اللاعبين بتتبعت عبر Supabase Realtime (Broadcast) — مؤقتة ومش بتتخزّن، فمفيش أي قراءة/كتابة على Firestore.
   لو Supabase ماتحمّلش بنرجع تلقائيًا للطريقة القديمة (Firestore). */
const SB_URL='https://khkipdgajuvmjfznygkp.supabase.co',SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtoa2lwZGdhanV2bWpmem55Z2twIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1ODg0NjUsImV4cCI6MjExMjE2NDQ2NX0.a4BLyxSpPDdLBgv4oHPJS3fVaGGQp8UUyXbFO3Ea4P0';
function onPos(d){const u=d&&d.u;if(!u||u===me())return;const p=POS[u]||(POS[u]={x:d.x,y:d.y,fr:0});
  p.tx=d.x;p.ty=d.y;p.vx=d.vx||0;p.vy=d.vy||0;p.at=performance.now();p.dir=d.d||1;p.mv=!!d.m;
  p.seat=d.s|0;p.sat=d.st||0;p.em=typeof d.e==='string'?d.e.slice(0,8):'';p.emt=d.et||0;
  if(ME&&ME.seat&&p.seat===ME.seat&&(p.sat<ME.sat||(p.sat===ME.sat&&u<me())))lobStand(true,'حد سبقك على الكرسي 😅')}
function rtOpen(rid){return import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm').then(m=>new Promise(res=>{
    const sb=m.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false},realtime:{params:{eventsPerSecond:10}}});
    const ch=sb.channel('gz-imp-'+rid,{config:{broadcast:{self:false}}});
    ch.on('broadcast',{event:'p'},m=>onPos(m.payload)).on('broadcast',{event:'hi'},()=>{SV=null;sendPos(true)}).on('broadcast',{event:'x'},m=>onX(m.payload));
    const to=setTimeout(()=>{try{sb.removeChannel(ch)}catch{}res(null)},7000);
    ch.subscribe(stt=>{if(stt==='SUBSCRIBED'){clearTimeout(to);res({sb,ch,rid})}else if(stt==='CHANNEL_ERROR'||stt==='TIMED_OUT'){clearTimeout(to);res(null)}})})).catch(()=>null)}
function fbListen(r){UNS=onSnapshot(collection(db,'rooms',r.id,'pos'),sn=>sn.docChanges().forEach(ch=>{const u=ch.doc.id;if(u===me())return;
    if(ch.type==='removed'){delete POS[u];return}onPos({u,...ch.doc.data()})}),()=>{})}
function posListen(r){if(PRID===r.id)return;posStop();PRID=r.id;
  if(!r.pv)rtOpen(r.id).then(rt=>{
    if(PRID!==r.id){if(rt)try{rt.sb.removeChannel(rt.ch)}catch{}return}
    if(rt){RT=rt;SV=null;try{rt.ch.send({type:'broadcast',event:'hi',payload:{}})}catch{}sendPos(true)}
    else{RTFB=true;fbListen(r);SV=null;sendPos(true)}});
  listen(posStop)}
function posStop(){if(UNS){try{UNS()}catch{}UNS=null}if(RT){try{RT.sb.removeChannel(RT.ch)}catch{}RT=null}RTFB=false;PRID=null;if(RAF){cancelAnimationFrame(RAF);RAF=0}if(typeof LRAF!=='undefined'&&LRAF){cancelAnimationFrame(LRAF);LRAF=0}fsOff();try{GZFS.exit()}catch{}unbind()}
function bind(){if(KS)return;const dn=e=>{if(/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){KEYS[k]=1;if(k.startsWith('arrow'))e.preventDefault()}
    if(k==='e'){const b=$('#imuse');if(b&&!b.hidden)b.click();else{const l=$('#imlact');if(l&&!l.hidden)l.click()}}if(/^[1-6]$/.test(k)&&$('#imlcv')&&ctx.CR&&ctx.CR.status==='lobby')lobEmote(EMK[+k-1]);if(k==='q'){const b=$('#imkill');if(b&&!b.hidden)ACT.imkill()}if(k==='r'){const b=$('#imrep');if(b&&!b.hidden)b.click()}};
  const up=e=>{delete KEYS[e.key.toLowerCase()]};KS=[dn,up];addEventListener('keydown',dn);addEventListener('keyup',up)}
function unbind(){if(!KS)return;removeEventListener('keydown',KS[0]);removeEventListener('keyup',KS[1]);KS=null;KEYS={}}

/* ---------- الرسم ---------- */
const nameOf=(r,u)=>((r.players[u]||{}).name||'؟');
function visR(st,ghost){const dark=st.sab&&st.sab.k==='lights'&&st.sab.until>NOW();return Math.round((isImp(st,me())?(dark?VIS.iDark:VIS.imp):(dark?VIS.cDark:VIS.crew))*cf(st).vis)}
function frame(){
  {const c=ctx.CR;if(c&&c.state&&c.state.map)useMap(c.state.map)}
  if(!CV||!CV.isConnected||!D){RAF=0;walk(false);fsOff();return}
  const r=ctx.CR;if(!r||r.status!=='playing'||!r.state||!r.state.col){RAF=0;return}
  const st=r.state,now=performance.now(),dt=Math.min(.05,(now-LAST)/1000||.016);LAST=now;
  const vw=CV.clientWidth,vh=CV.clientHeight;if(CV.width!==vw||CV.height!==vh){CV.width=vw;CV.height=vh;DK.width=vw;DK.height=vh}
  if(!ME||ME.v!==st.v||(st.phase==='play'&&ME.mv2!==(st.mv||0)))resetMe(r,st);
  const meDead=isDead(r,st,me()),inPlay=st.phase==='play'&&NOW()>bEnd(st)&&!BUSY&&NOW()>CUT;
  /* حركة */
  let ix=0,iy=0;if(inPlay){ix=(KEYS.d||KEYS.arrowright?1:0)-(KEYS.a||KEYS.arrowleft?1:0)+JOY.x;iy=(KEYS.s||KEYS.arrowdown?1:0)-(KEYS.w||KEYS.arrowup?1:0)+JOY.y}
  let l=Math.hypot(ix,iy);ME.mv=l>0.12;walk(inPlay&&ME.mv&&!meDead);
  if(ME.mv){if(l>1){ix/=l;iy/=l}const sp=cf(st).spd*(meDead?1.25:1),dx=ix*sp*dt,dy=iy*sp*dt;ME.vx=ix*sp;ME.vy=iy*sp;
    if(meDead){ME.x=Math.max(8,Math.min(D.w-8,ME.x+dx));ME.y=Math.max(8,Math.min(D.h-4,ME.y+dy))}
    else{if(footOk(ME.x+dx,ME.y,st))ME.x+=dx;if(footOk(ME.x,ME.y+dy,st))ME.y+=dy}
    if(Math.abs(ix)>0.2)ME.dir=ix>0?1:-1;ME.fr+=dt}
  botsTick(r,st,dt);killUI(r,st,inPlay,meDead);sendPos(false);
  const Z=Math.max(2.2,Math.min(4,vw/300,vh/120)),lw=vw/Z,lh=vh/Z;
  let cx=ME.x-lw/2,cy=ME.y-12-lh/2;cx=D.w<=lw?(D.w-lw)/2:Math.max(0,Math.min(D.w-lw,cx));cy=D.h<=lh?(D.h-lh)/2:Math.max(0,Math.min(D.h-lh,cy));
  const g=CTX;g.imageSmoothingEnabled=false;g.fillStyle='#05030c';g.fillRect(0,0,vw,vh);
  g.drawImage(MAP,0,0,D.w,D.h,-cx*Z,-cy*Z,D.w*Z,D.h*Z);
  const S=(x,y)=>[(x-cx)*Z,(y-cy)*Z],t=NOW();
  /* أبواب مقفولة */
  if(st.sab&&st.sab.k==='doors'&&st.sab.until>t){g.fillStyle='#8a0f24dd';D.doors.forEach(d=>{const[a,b]=S(d.x*16,d.y*16);g.fillRect(a,b,d.w*16*Z,d.h*16*Z);g.fillStyle='#ff5a70';g.fillRect(a,b+d.h*8*Z-2,d.w*16*Z,4);g.fillStyle='#8a0f24dd'})}
  /* مهامّي */
  const mine=(st.tk&&st.tk[me()])||[],mdone=(st.td&&st.td[me()])||[];
  mine.forEach((ti,k)=>{if(mdone.includes(k))return;const tk=D.tasks[ti],[a,b]=S(tk.x,tk.y),p=(Math.sin(t/260)+1)/2;g.strokeStyle=`rgba(255,235,120,${.5+.5*p})`;g.lineWidth=2;g.beginPath();g.arc(a,b,(8+4*p)*Z/1.6,0,7);g.stroke()});
  /* زرار الطوارئ */
  /* جثث */
  const ghostV=meDead,vis=visR(st),ents=[];
  for(const pp of D.props){if(pp.x>cx+lw||pp.x+pp.w<cx||pp.y>cy+lh||pp.y+pp.h<cy)continue;ents.push({y:pp.b,f(){const[a,b]=S(pp.x,pp.y);g.drawImage(PRP,pp.ax,pp.ay,pp.w,pp.h,a,b,pp.w*Z,pp.h*Z)}})}
  const sprite=(c,col,x,y,dir,alpha,name,nameCol,pu)=>{const cs=pu&&alpha===1?cosOf(r,pu):null,up=cs&&cs.h?Math.max(0,hatH(cs.h.fx)-3):0;if(cs)cosTrail(cs,pu,col,x,y,0,null,ents,g,S,Z);ents.push({y,f(){const[a,b]=S(x,y);g.save();g.globalAlpha=alpha;if(dir<0){g.translate(a,0);g.scale(-1,1);g.drawImage(ROB,col*32,c*32,32,32,-16*Z,b-30*Z,32*Z,32*Z);if(cs&&cs.h)drawHat(g,cs.h.fx,0,b-26*Z,Z,TNOW(),cs.h.c1,cs.h.c2)}else{g.drawImage(ROB,col*32,c*32,32,32,a-16*Z,b-30*Z,32*Z,32*Z);if(cs&&cs.h)drawHat(g,cs.h.fx,a,b-26*Z,Z,TNOW(),cs.h.c1,cs.h.c2)}g.restore();
    if(name){g.font=`700 ${Math.max(10,Z*5)}px Cairo`;g.textAlign='center';g.fillStyle='#000a';g.fillText(name,a+1,b-(33+up)*Z+1);g.fillStyle=nameCol||'#fff';g.fillText(name,a,b-(33+up)*Z)}}});};
  for(const u of Object.keys(st.dead||{})){const d=st.dead[u];if(d.g)continue;const dd=Math.hypot(d.x-ME.x,d.y-ME.y);if(ghostV||dd<=vis)sprite(st.col[u],6,d.x,d.y+8,1,1,'',null)}
  /* لاعبين */
  const fr=n=>Math.floor(n*9)%4+1;
  for(const u of parts(st)){if(u===me()||!r.players[u])continue;const p=POS[u];if(!p||p.tx==null)continue;
    const ag=Math.min(4,(performance.now()-p.at)/1000),tx=p.tx+p.vx*ag*(p.mv?1:0),ty=p.ty+p.vy*ag*(p.mv?1:0);
    const k=Math.min(1,dt*9);p.x+=(tx-p.x)*k;p.y+=(ty-p.y)*k;if(p.mv)p.fr+=dt;
    const od=isDead(r,st,u),dd=Math.hypot(p.x-ME.x,p.y-ME.y);
    if(od){if(ghostV)sprite(st.col[u],5,p.x,p.y,p.dir,.5,nameOf(r,u),'#b9c8ff');continue}
    if(!ghostV&&dd>vis)continue;
    sprite(st.col[u],p.mv?fr(p.fr):0,p.x,p.y,p.dir,1,nameOf(r,u),isImp(st,me())&&isImp(st,u)?'#ff6b86':'#fff',u)}
  if(meDead)sprite(st.col[me()],5,ME.x,ME.y,ME.dir,.7,nameOf(r,me()),'#b9c8ff');
  else sprite(st.col[me()],ME.mv?fr(ME.fr):0,ME.x,ME.y,ME.dir,1,nameOf(r,me()),isImp(st,me())?'#ff6b86':'#8dffc8',me());
  ents.sort((a,b)=>a.y-b.y).forEach(e=>e.f());
  /* ظلام + مصادر الإضاءة */
  if(!ghostV){
    const dg=DKX,dark=st.sab&&st.sab.k==='lights'&&st.sab.until>t;
    dg.globalCompositeOperation='source-over';dg.fillStyle=dark?'rgba(2,1,8,.985)':`rgba(4,2,12,${D.amb||.93})`;dg.fillRect(0,0,vw,vh);dg.globalCompositeOperation='destination-out';
    const hole=(x,y,rad,a)=>{const[px,py]=S(x,y),R=rad*Z,gr=dg.createRadialGradient(px,py,R*.25,px,py,R);gr.addColorStop(0,`rgba(0,0,0,${a})`);gr.addColorStop(1,'rgba(0,0,0,0)');dg.fillStyle=gr;dg.fillRect(px-R,py-R,R*2,R*2)};
    if(!dark)D.lights.forEach(L=>{if(L.x<cx-L.r||L.x>cx+lw+L.r||L.y<cy-L.r||L.y>cy+lh+L.r)return;hole(L.x,L.y,L.r*(1+Math.sin(t/(L.t==='torch'?90:140)+L.x)*.04),L.t==='fire'?.5:L.t==='lamp'?.6:.38)});
    hole(ME.x,ME.y-14,vis,1);
    g.drawImage(DK,0,0);
  }
  /* واجهة خفيفة */
  if(now-VISP>250){VISP=now;hud(r,st)}
  RAF=requestAnimationFrame(frame)}

/* ---------- واجهة HUD والأزرار ---------- */
let FSAN=[],FSM='';try{FSM=localStorage.getItem('gz_imfs')||''}catch{}
/* وضع العرض: fit = اللعبة بتملا اللي تحت الهيدر والريأكشنز (الشريط يفضل ظاهر) • full = ملء الشاشة كلها. تلقائي: لو المساحة صغيرة (موبايل أفقي) full */
function fsMode(root){if(FSM==='full'||FSM==='fit')return FSM;const t=root?root.getBoundingClientRect().top:0;return innerHeight-Math.max(0,t)<360?'full':'fit'}
function fsApply(root){root=root||$('#im');if(!root)return;const H=document.documentElement;
  if(!root.classList.contains('fs')&&!FSAN.length)window.scrollTo(0,0);
  const m=fsMode(root);root.classList.toggle('fs',m==='full');root.classList.toggle('fit',m==='fit');H.classList.toggle('imfs',m==='full');H.classList.toggle('imfit',m==='fit');
  if(m==='full'){root.style.height='';
    if(!FSAN.length)for(let e=root.parentElement;e&&e!==H;e=e.parentElement){const cs=getComputedStyle(e);
      if(cs.transform!=='none'||cs.filter!=='none'||(cs.backdropFilter&&cs.backdropFilter!=='none')||/transform|filter|perspective/.test(cs.willChange)||cs.perspective!=='none'||/paint|layout|strict|content/.test(cs.contain)||cs.animationName!=='none'){
        FSAN.push([e,e.style.cssText]);const t=e.style;t.transform='none';t.filter='none';t.backdropFilter='none';t.willChange='auto';t.animation='none';t.contain='none';t.perspective='none'}}}
  else{FSAN.forEach(([e,c])=>{e.style.cssText=c});FSAN=[];root.style.height=Math.max(300,innerHeight-Math.max(0,root.getBoundingClientRect().top)-8)+'px'}}
addEventListener('resize',()=>{const r=$('#im');if(r&&r.isConnected)fsApply(r)});
function fsOff(){const H=document.documentElement;H.classList.remove('imfs','imfit');FSAN.forEach(([e,c])=>{e.style.cssText=c});FSAN=[]}
ACT.imfs=()=>{const r=$('#im');FSM=fsMode(r)==='fit'?'full':'fit';try{localStorage.setItem('gz_imfs',FSM)}catch{}fsApply(r);try{if(FSM==='full'&&document.documentElement.requestFullscreen&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{});else if(FSM==='fit'&&document.fullscreenElement)document.exitFullscreen()}catch{}};
function build(r,st){
  const root=$('#im');if(!root)return;
  root.innerHTML=`<div class="ibr"><button class="btn ghost sm" data-a="leave">⬅ خروج</button><span class="role" id="imrole"></span><div class="prog" title="تقدّم المهام"><i id="improg"></i></div><span class="muted" id="imrd"></span><button class="btn ghost sm" data-a="sfx" title="الصوت"><span class="ms">volume_up</span></button><button class="btn ghost sm" data-a="imfs" title="تبديل: داخل الصفحة / ملء الشاشة">⛶</button></div>
  <div class="vw" id="imvw"><canvas id="imcv"></canvas><div class="tl" id="imtl"></div><div class="sab" id="imsab" hidden></div>
   <div class="ctl"><div class="joy" id="imjoy"><i id="imknob"></i></div><div class="acts"><div class="row2"><button class="ab s" id="imsl" data-a="imsab" data-k="lights" hidden>💡 إطفاء النور</button><button class="ab s" id="imsd" data-a="imsab" data-k="doors" hidden>🚪 قفل الأبواب</button></div>
   <div class="row2"><button class="ab k" id="imkill" hidden>🔪 اقتل</button><button class="ab s" id="imvent" data-a="imvent" hidden>🕳 تهوية</button></div>
   <div class="row2"><button class="ab r" id="imrep" data-a="imrep" hidden>📢 بلّغ</button><button class="ab r" id="imem" data-a="imem" hidden>🚨 اجتماع</button><button class="ab u" id="imuse" data-a="imuse" hidden>✋ مهمة</button></div></div></div></div>`;
  CV=$('#imcv');CTX=CV.getContext('2d');
  const kb=$('#imkill');if(kb){kb.addEventListener('pointerdown',e=>{e.preventDefault();ACT.imkill()});kb.addEventListener('contextmenu',e=>e.preventDefault())}DK=document.createElement('canvas');DKX=DK.getContext('2d');
  const joy=$('#imjoy'),kn=$('#imknob');let id=null;
  const mv=e=>{const b=joy.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;let dx=(e.clientX-cx)/(b.width/2),dy=(e.clientY-cy)/(b.height/2);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}JOY.x=dx;JOY.y=dy;kn.style.transform=`translate(${dx*30}px,${dy*30}px)`};
  joy.addEventListener('pointerdown',e=>{id=e.pointerId;joy.setPointerCapture(id);mv(e);e.preventDefault()});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});
  const end=e=>{if(e.pointerId===id){id=null;JOY.x=JOY.y=0;kn.style.transform=''}};joy.addEventListener('pointerup',end);joy.addEventListener('pointercancel',end);
  root.dataset.v=st.v;BV=st.v;BE=(NOW()-st.v<30000)?NOW()+BRIEF:0;ME=null;BUSY=null;if(!FSM)FSM='full';try{GZFS.auto()}catch{}fsApply(root);bind();LAST=performance.now();if(!RAF)RAF=requestAnimationFrame(frame)}
const near=(x,y,rad)=>ME&&Math.hypot(ME.x-x,ME.y-y)<=rad;
function nearestVictim(r,st,R){let best=null,bd=R||KILL_R;for(const u of aliveL(r,st)){if(u===me()||isImp(st,u))continue;const p=POS[u];if(!p||p.x==null)continue;const d=Math.hypot(p.x-ME.x,p.y-ME.y);if(d<bd){bd=d;best=u}}return best}
function nearBody(st){for(const u of Object.keys(st.dead||{})){const d=st.dead[u];if(!d.g&&near(d.x,d.y,REPORT_R))return u}return null}
function nearTask(st){const mine=(st.tk&&st.tk[me()])||[],dn=(st.td&&st.td[me()])||[];for(let k=0;k<mine.length;k++){if(dn.includes(k))continue;const t=D.tasks[mine[k]];if(near(t.x,t.y,TASK_R))return k}return -1}
/* زرار القتل: بيتحدّث كل فريم (مش كل 250ms) ومبيتعملوش disabled — الضغطة دايمًا بتوصل والفحص بيتم لحظة الضغط */
const killCd=st=>Math.max(0,cf(st).kcd-(NOW()-Math.max((st.lk&&st.lk[me()])||0,st.v+BRIEF-cf(st).kcd+10000)));
function killUI(r,st,inPlay,meDead){const b=document.getElementById('imkill');if(!b)return;
  const on=inPlay&&isImp(st,me())&&!meDead;if(b.hidden===on)b.hidden=!on;if(!on)return;
  const cd=killCd(st),ready=cd<=0&&!!nearestVictim(r,st),txt=cd>0?'🔪 '+Math.ceil(cd/1000):'🔪 اقتل';
  if(b.dataset.t!==txt){b.dataset.t=txt;b.textContent=txt}
  b.classList.toggle('ready',ready);b.classList.toggle('cool',cd>0)}
function hud(r,st){
  if(!$('#imrole'))return;const meImp=isImp(st,me()),dead=isDead(r,st,me()),now=NOW(),inPlay=st.phase==='play'&&now>bEnd(st)&&!BUSY&&now>CUT;
  if(dead&&!DEADSEEN&&st.phase==='play'){DEADSEEN=true;const dd=(st.dead||{})[me()]||{};if(BUSY){BUSY=null;OVK='';ovSet('','')}if(dd.by&&now-(dd.t||0)<8000)killScene(r,st,dd.by,me());toast('💀 اتقتلت! كمّل المهام كشبح عشان الأبرياء يكسبوا','bad')}
  const ro=$('#imrole');ro.className='role '+(dead?'ghost':meImp?'imp':'crew');ro.textContent=(st.pv?'🧪 ':'')+(dead?'👻 شبح — كمّل المهام!':meImp?'🔪 مخادع':'🛠 بريء');
  const nd=needN(r,st),dn=doneN(r,st);$('#improg').style.width=(nd?Math.round(dn/nd*100):0)+'%';$('#imrd').textContent=`مهام ${dn}/${nd}`;
  const mine=(st.tk&&st.tk[me()])||[],md=(st.td&&st.td[me()])||[];
  const RN=D.rl||{hall:'الممر',library:'المكتبة',bedroom:'غرفة النوم',lab:'المعمل',kitchen:'المطبخ',ballroom:'قاعة الرقص',crypt:'السرداب'},pend=mine.map((ti,k)=>[ti,k]).filter(([,k])=>!md.includes(k));
  $('#imtl').innerHTML=`<div class="tlh"><b>${meImp?'🎭 مهام وهمية':'📋 مهامك'}</b><span class="tlc">${mine.length-pend.length}/${mine.length}</span></div>`
    +pend.slice(0,6).map(([ti])=>`<div class="tli${meImp?' fk':''}"><span class="tln">${esc(D.tasks[ti].n)}</span><span class="tlr">${esc(RN[D.tasks[ti].r]||'')}</span></div>`).join('')
    +(pend.length>6?`<div class="tlm">+${pend.length-6} كمان</div>`:'')+(pend.length?'':'<div class="tli ok">✅ خلّصت كل مهامك</div>');
  const sb=$('#imsab'),sab=st.sab&&st.sab.until>now;if(sab&&SABSEEN!==st.sab.until){SABSEEN=st.sab.until;snd('sab')}sb.hidden=!sab;if(sab)sb.textContent=(st.sab.k==='lights'?'💡 النور مقطوع ':'🚪 الأبواب مقفولة ')+Math.ceil((st.sab.until-now)/1000)+'ث';
  const show=(id,on,dis,txt)=>{const b=$('#'+id);if(!b)return;b.hidden=!on;if(on){b.disabled=!!dis;if(txt)b.textContent=txt}};
  const body=inPlay&&!dead?nearBody(st):null,tk=inPlay?nearTask(st):-1;
  const victim=inPlay&&meImp&&!dead?nearestVictim(r,st):null,kcd=Math.min(cf(st).kcd,Math.max(0,cf(st).kcd-(now-Math.max(st.lk&&st.lk[me()]||0,st.v+BRIEF-cf(st).kcd+10000))));
  show('imuse',inPlay&&tk>=0,false);
  /* زرار القتل بيتحدّث كل فريم في killUI */
  const vv=D.vents.findIndex(v=>near(v.x,v.y,VENT_R));show('imvent',inPlay&&meImp&&!dead&&vv>=0,false);
  show('imrep',!!body,false);
  const em=inPlay&&!dead&&near(D.btn.x,D.btn.y,38)&&!((st.em&&st.em[me()])||0)&&now>st.v+BRIEF+8000;show('imem',em,false);
  const sc=Math.max(0,SAB_CD-(now-(st.sabAt||0))),can=inPlay&&meImp&&!dead&&!sab;
  show('imsl',can,sc>0,sc>0?`💡 ${Math.ceil(sc/1000)}`:'💡 إطفاء النور');show('imsd',can,sc>0,sc>0?`🚪 ${Math.ceil(sc/1000)}`:'🚪 قفل الأبواب');
  /* كروت */
  syncOverlays(r,st)}

/* ---------- الطبقات: بداية / اجتماع / نتيجة / مهمة ---------- */
let OVK='',CUT=0,MEETSEEN=0,ROLESND=0,SABSEEN=0,ELIMSEEN='',ENDSND=0;
function ovSet(h,k){const vw=$('#imvw');if(!vw)return;let o=$('#imov');if(!h){if(o)o.remove();OVK='';return}
  if(OVK===k&&o){return o}OVK=k;if(!o){o=document.createElement('div');o.id='imov';o.className='ov';vw.append(o)}o.innerHTML=h;return o}
/* ---------- أصوات المشاهد (WebAudio من عندنا — بتحترم زرار كتم الصوت) ---------- */
function tn(a,f,d,o={}){const t=a.currentTime+(o.at||0),os=a.createOscillator(),g=a.createGain();os.type=o.type||'sine';os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.v||.12,t+(o.a||.01));g.gain.exponentialRampToValueAtTime(.0001,t+d);os.connect(g);g.connect(a.destination);os.start(t);os.stop(t+d+.05)}
function nz(a,d,o={}){const n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=Math.random()*2-1;
  const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter(),t=a.currentTime+(o.at||0);f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(o.f1||800,t);f.frequency.exponentialRampToValueAtTime(o.f2||3000,t+d);
  const g=a.createGain();g.gain.setValueAtTime(o.v||.2,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(a.destination);s.start(t)}
const SND={
  imp(a){tn(a,55,2.6,{type:'sawtooth',v:.09,a:.4,to:68});tn(a,77.8,2.6,{type:'sawtooth',v:.06,a:.5});tn(a,220,.5,{type:'square',v:.07,at:.5,to:110});tn(a,233,.5,{type:'square',v:.05,at:.5,to:117});nz(a,.7,{at:.5,f1:1800,f2:120,v:.18});tn(a,70,.9,{v:.35,at:.5,to:38});tn(a,440,1.2,{type:'triangle',v:.03,at:1.2,to:415})},
  crew(a){[523,659,784,1047].forEach((f,i)=>{tn(a,f,.5,{type:'triangle',v:.1,at:.55+i*.11});tn(a,f*2,.4,{v:.025,at:.55+i*.11})});tn(a,130,1.2,{v:.12,a:.2,to:196});nz(a,.5,{f1:400,f2:3500,v:.06})},
  kill(a){nz(a,.28,{f1:500,f2:6000,v:.28,at:.1});tn(a,1500,.14,{type:'sawtooth',v:.12,at:.3,to:180});nz(a,.2,{f1:3000,f2:300,v:.3,at:.5});tn(a,110,.55,{v:.4,at:.5,to:38});tn(a,300,.4,{type:'square',v:.07,at:.52,to:70})},
  meet(a){for(let i=0;i<6;i++)tn(a,i%2?660:880,.2,{type:'square',v:.08,at:i*.2});tn(a,55,1.2,{type:'sawtooth',v:.1,to:45})}};
/* ملفات الصوت الحقيقية (assets/impostor/sfx) — لو لسه ما اتحمّلتش بنستخدم الأصوات المولّدة */
const SFXF={role:'role_reveal',cut:'kill_cutscene',kill:'kill',bone:'bone_broke',meet:'alert',sab:'sabotage',task:'task_complete',win:'crewmate_wins',elim:'elimination',walk:'walking',vent:'vent'};
const RAW={},BUF={};
function fetchSfx(){Object.entries(SFXF).forEach(([k,f])=>{if(!RAW[k])RAW[k]=fetch(A+'sfx/'+f+'.mp3?v='+AV).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)})}
function prime(){const a=ctx.ac&&ctx.ac();if(!a)return;Object.keys(RAW).forEach(k=>{if(k in BUF)return;BUF[k]=null;RAW[k].then(ab=>ab&&a.decodeAudioData(ab.slice(0))).then(b=>{if(b)BUF[k]=b;else delete BUF[k]}).catch(()=>{delete BUF[k]})})}
addEventListener('pointerdown',prime,{passive:true});
function play(k,o={}){const a=ctx.ac&&ctx.ac();if(!a)return null;prime();const b=BUF[k];if(!b)return null;const s=a.createBufferSource(),g=a.createGain();s.buffer=b;s.loop=!!o.loop;g.gain.value=o.v==null?.8:o.v;s.connect(g);g.connect(a.destination);s.start(a.currentTime+(o.at||0));return{s,g}}
const SMAP={imp:['role'],crew:['role'],kill:['cut',['kill',.45],['bone',.5,.6]],meet:['meet'],sab:['sab'],task:['task'],win:['win'],elim:['elim'],vent:['vent']};
const snd=k=>{const m=SMAP[k];let ok=false;if(m)m.forEach(x=>{const [n,at,v]=Array.isArray(x)?x:[x];if(play(n,{at,v}))ok=true});if(ok)return;const a=ctx.ac&&ctx.ac();if(a&&SND[k])try{SND[k](a)}catch{}};
let WK=null;
function walk(on){if(on&&!(ctx.ac&&ctx.ac()))on=false;if(on&&!WK)WK=play('walk',{loop:true,v:.3});else if(!on&&WK){try{WK.s.stop()}catch{}WK=null}}

/* ---------- المشاهد السينمائية ---------- */
function scene(h,ms){const vw=$('#imvw');if(!vw)return;vw.querySelectorAll('.ks').forEach(e=>e.remove());const t=document.createElement('div');t.innerHTML=h;const e=t.firstElementChild;vw.append(e);CUT=NOW()+ms;JOY.x=JOY.y=0;setTimeout(()=>e.remove(),ms+60)}
const KNIFE='<svg class="ksn" viewBox="0 0 44 16" width="70" height="26"><path d="M1 8 L27 1 L32 8 L27 13Z" fill="#e8f0ff" stroke="#9fb4ff" stroke-width="1"/><path d="M4 8 L26 3" stroke="#fff" stroke-width="1.2"/><rect x="30" y="4.5" width="12" height="7" rx="2" fill="#5a2a1a"/><rect x="29" y="3" width="3" height="10" fill="#c97a00"/></svg>';
function killScene(r,st,k,v){const mine=k===me(),kc=st.col[k],vc=st.col[v];if(kc==null||vc==null)return;
  const nm=nameOf(r,mine?v:k);
  scene(`<div class="ks"><div class="kss"></div><div class="ksl"></div><div class="ksa"><span class="ksk">${rb(kc,96,0)}</span>${KNIFE}<span class="ksv"><span class="ksv1">${rb(vc,96,0)}</span><span class="ksv2">${rb(vc,96,0,true)}</span></span></div>
   <div class="kst">${mine?'🔪 خلّصت على':'💀 اتقتلت على إيد'} <b>${esc(nm)}</b></div></div>`,1800);snd('kill')}
function meetScene(r,st){const m=st.meet||{},body=!!m.b;
  scene(`<div class="ks mt"><div class="mtc"><div class="mtr">${rb(st.col[m.by]!=null?st.col[m.by]:0,80,0)}</div><div class="mtt">${body?'📢 جثة اتلاقت!':'🚨 اجتماع طارئ!'}</div><div class="mts">${esc(nameOf(r,m.by))} ${body?'بلّغ':'دوس الزرار'}</div></div></div>`,1600);snd('meet')}
function roleHTML(r,st){const imp=isImp(st,me()),all=st.imp||[],h=($('#imvw')||{}).clientHeight||320,k=Math.max(2,Math.min(5,Math.round(h*.3/32))),sz=32*k;
  const mates=imp?all.filter(u=>u!==me()):[],nt=((st.tk&&st.tk[me()])||[]).length;
  const dr=imp?Array.from({length:9},(_,i)=>`<i class="rvd" style="left:${6+i*11+(i%3)*2}%;--h:calc(var(--u)*${8+(i*37%22)});animation-delay:${.2+(i*53%9)/10}s"></i>`).join(''):Array.from({length:14},(_,i)=>`<i class="rvp2" style="left:${4+i*7}%;animation-delay:${(i*37%20)/10}s"></i>`).join('');
  const mk=u=>`<div class="rvm k">${rb(st.col[u],sz,0)}<small>${esc(nameOf(r,u))}</small></div>`;
  return `<div class="rolev ${imp?'i':'c'}" style="--u:${(h/100).toFixed(2)}px"><div class="rvx"></div><div class="rvv"></div>${dr}<div class="rvl">دورك في الجولة هو</div><div class="rvT">${imp?'مخادع':'بريء'}</div>
   <div class="rvs2">${mates[0]?mk(mates[0]):''}<div class="rvm">${imp?'':'<i class="rvsh"></i>'}${rb(st.col[me()],sz,0)}<small>${esc(nameOf(r,me()))}</small></div>${mates[1]?mk(mates[1]):''}</div>
   <div class="rvb2">${imp?'اقتل وخرّب… وما تتكشفش':'خلّص المهام واكشف المخادع'}</div>
   <div class="rvn">${imp?(mates.length?'🔪 زميلك: '+esc(mates.map(u=>nameOf(r,u)).join('، ')):'🔪 إنت المخادع الوحيد'):'🛡 فيه '+all.length+(all.length>1?' مخادعين':' مخادع')+' وسطكم • مهامك: '+nt}</div><div class="rvh"></div></div>`}

function syncOverlays(r,st){
  const now=NOW(),meImp=isImp(st,me());
  if(BUSY&&st.phase!=='play'){BUSY=null}
  if(st.phase==='meet'){const m=st.meet||{};if(MEETSEEN!==m.t0&&now-m.t0<4000){MEETSEEN=m.t0;meetScene(r,st)}return meetUI(r,st)}
  if(st.phase==='res')return resUI(r,st);
  if(BUSY)return;
  if(now<bEnd(st)){if(ROLESND!==st.v){ROLESND=st.v;snd(meImp?'imp':'crew')}ovSet(roleHTML(r,st),'brief'+st.v);return}
  ovSet('','')}
function meetUI(r,st){
  const m=st.meet||{},now=NOW(),meDead=isDead(r,st,me()),V=m.vote||{},myv=V[me()],canVote=!meDead&&now>m.t0+VOTE_AT&&!myv,left=Math.min(MEET/1000,Math.max(0,Math.ceil((m.t0+MEET-now)/1000))),disc=now<=m.t0+VOTE_AT;
  const vk=JSON.stringify([Object.keys(V).sort(),!!myv,canVote,parts(st).map(u=>isDead(r,st,u)?1:0)]);
  const list=parts(st).filter(u=>r.players[u]),alive=list.filter(u=>!isDead(r,st,u)),voted=alive.filter(u=>V[u]).length,body=!!m.b;
  const card=u=>{const d=isDead(r,st,u),vt=V[u],mate=isImp(st,me())&&isImp(st,u);
    const sub=[u===me()?'إنت':'',m.by===u?'📢 المبلّغ':'',m.b===u?'💀 الجثة':''].filter(Boolean).join(' • ');
    return `<button class="pc${d?' dead':''}${myv===u?' sel':''}${vt&&!d?' vd':''}" data-a="imvote" data-u="${u}" ${(!canVote||d)?'disabled':''}>${rb(st.col[u],42,0,d)}<span class="ipn"><b>${esc(nameOf(r,u))}</b>${sub?`<small>${sub}</small>`:''}</span><span class="tag">${d?'💀':vt?'<i class="vt">✔</i>':''}${mate?'🔴':''}</span>${myv===u?'<em class="mine">صوتك</em>':''}</button>`};
  const phase=meDead?'👻 إنت شبح — بتتفرج بس':myv?'✔ صوّتّ — مستني الباقي':disc?'💬 مرحلة النقاش… التصويت يبدأ بعد لحظات':'🗳️ اختار مين المخادع (أو تخطّى)';
  const o=ovSet(`<div class="cd mv"><div class="mvl"></div>
    <div class="mvh"><span class="mvi">${body?'📢':'🚨'}</span><div class="mvt"><small>${m.b?esc(nameOf(r,m.by))+' لقى جثة '+esc(nameOf(r,m.b)):esc(nameOf(r,m.by))+' دوس زرار الطوارئ'}</small><h3>اجتماع — مين المخادع؟</h3></div>
      <div class="mvr${left<=10?' u':''}" id="imrg"><svg viewBox="0 0 36 36"><circle class="t" cx="18" cy="18" r="15.5"/><circle class="f" cx="18" cy="18" r="15.5" style="stroke-dashoffset:${(97.4*(1-left/(MEET/1000))).toFixed(1)}"/></svg><b id="imtm">${left}</b></div></div>
    <div class="mvp ${disc?'d':'v'}">${phase}</div>
    <div class="mvb"><i style="width:${alive.length?Math.round(voted/alive.length*100):0}%"></i><span>${voted}/${alive.length} صوّتوا</span></div>
    <div class="pg${list.length>6?' sm':''}">${list.map(card).join('')}</div>
    <button class="btn ghost mvs${myv==='skip'?' sel':''}" data-a="imvote" data-u="skip" ${canVote?'':'disabled'}>⏭ تخطّي ${myv==='skip'?'✔':''}</button></div>`,'meet'+vk);
  const tm=$('#imtm');if(tm){tm.textContent=left;const g=$('#imrg');if(g){g.classList.toggle('u',left<=10);const f=g.querySelector('.f');if(f)f.style.strokeDashoffset=(97.4*(1-left/(MEET/1000))).toFixed(1)}}
  if(canVote&&o&&!o.dataset.t){o.dataset.t=1}}
function resUI(r,st){const L=st.last||{};const ek=st.v+'_'+(st.mv||0);if(ELIMSEEN!==ek){ELIMSEEN=ek;snd('elim')}
  const V=L.votes||{},g={};Object.entries(V).forEach(([u,t])=>{if(r.players[u])(g[t]=g[t]||[]).push(u)});
  const rows=Object.entries(g).sort((a,b)=>b[1].length-a[1].length),mx=rows.length?rows[0][1].length:1;
  const tally=rows.map(([t,vs],k)=>`<div class="rsv" style="--d:${(2.6+k*.35).toFixed(2)}s"><div class="rsh">${t==='skip'?'<span class="rsk">⏭</span>':rb(st.col[t]!=null?st.col[t]:0,26,0)}<b>${t==='skip'?'تخطّي':esc(nameOf(r,t))}</b><em>${vs.length}</em></div><div class="rsbar"><i style="width:${Math.round(vs.length/mx*100)}%"></i></div><div class="rsw">${vs.map(u=>`<span title="${esc(nameOf(r,u))}">${rb(st.col[u]!=null?st.col[u]:0,22,0)}</span>`).join('')}</div></div>`).join('');
  const top=L.ej?`<div class="rse"><i class="rsst"></i><div class="rsav">${rb(st.col[L.ej],76,0)}</div></div><h3 class="rsn">${esc(nameOf(r,L.ej))} اتطرد</h3><p class="rsr ${L.imp?'g':'b'}">${L.imp?'✅ كان مخادع!':'❌ كان بريء…'}</p>`:`<div class="rsq">🤷</div><h3 class="rsn">محدش اتطرد</h3><p class="rsr n">${L.tie?'تعادل في الأصوات':'الأغلبية اختارت تخطّي'}</p>`;
  ovSet(`<div class="cd rs"><div class="muted">نتيجة التصويت</div>${top}<div class="rst">${tally||'<p class="muted small">محدش صوّت</p>'}</div></div>`,'res'+st.v+(st.mv||0))}

/* ---------- المهام الصغيرة ---------- */
const pk=a=>a[Math.floor(Math.random()*a.length)];
const MG={
hold(b,done){b.innerHTML='<button class="hold" id="imh"><i></i><span>اضغط وامسك</span></button>';const bt=b.querySelector('#imh'),bar=bt.querySelector('i');let t0=0,raf=0;
  const step=()=>{const p=Math.min(1,(performance.now()-t0)/1500);bar.style.width=p*100+'%';if(p>=1){done();return}raf=requestAnimationFrame(step)};
  bt.onpointerdown=e=>{e.preventDefault();t0=performance.now();raf=requestAnimationFrame(step)};const stop=()=>{cancelAnimationFrame(raf);bar.style.width='0'};bt.onpointerup=stop;bt.onpointerleave=stop;bt.onpointercancel=stop},
seq(b,done){const ns=shuf([1,2,3,4,5,6]);let nx=1;b.innerHTML=`<div class="tg">${ns.map(n=>`<button data-n="${n}">${n}</button>`).join('')}</div><div class="muted small">دوس من 1 لـ 6 بالترتيب</div>`;
  b.querySelectorAll('button').forEach(x=>x.onclick=()=>{const n=+x.dataset.n;if(n===nx){x.classList.add('on');x.disabled=true;sfx('tap');nx++;if(nx>6)done()}else{x.classList.add('shk');setTimeout(()=>x.classList.remove('shk'),300);sfx('bad')}})},
sw(b,done){const sw=[0,1,0,0,1];b.innerHTML='<div class="tsw">'+sw.map((v,i)=>`<button data-i="${i}" class="${v?'on':''}">${v?'ON':'OFF'}</button>`).join('')+'</div>';
  b.querySelectorAll('button').forEach(x=>x.onclick=()=>{const i=+x.dataset.i;sw[i]=sw[i]?0:1;x.classList.toggle('on',!!sw[i]);x.textContent=sw[i]?'ON':'OFF';sfx('tap');if(sw.every(v=>v))setTimeout(done,250)})},
tap(b,done){const N=12;let n=0,t0=0;b.innerHTML=`<button class="bigb">اضغط!</button><div class="mbar"><i></i></div><div class="muted small">${N} ضغطة في 6 ثواني</div>`;const bar=b.querySelector('i');
  b.querySelector('.bigb').onpointerdown=e=>{e.preventDefault();const now=performance.now();if(!t0||now-t0>6000){t0=now;n=0}n++;bar.style.width=n/N*100+'%';sfx('tap');if(n>=N)done()}},
mem(b,done,live){const C=['#ff4d6d','#2ee59d','#4aa3ff','#ffc21a'];b.innerHTML=`<div class="g4">${C.map((c,i)=>`<button data-i="${i}" style="background:${c}"></button>`).join('')}</div><div class="muted small" id="ms">اتفرّج…</div>`;
  const bs=[...b.querySelectorAll('button')],ms=b.querySelector('#ms');let seq=[],pos=0,acc=false;
  const fl=i=>{bs[i].classList.add('fl');setTimeout(()=>bs[i].classList.remove('fl'),350)};
  const play=()=>{acc=false;pos=0;seq=Array.from({length:3},()=>Math.floor(Math.random()*4));ms.textContent='اتفرّج…';seq.forEach((v,k)=>setTimeout(()=>{if(live())fl(v)},600+k*750));setTimeout(()=>{if(live()){acc=true;ms.textContent='دورك!'}},600+seq.length*750)};
  bs.forEach(x=>x.onclick=()=>{if(!acc)return;const i=+x.dataset.i;fl(i);if(i===seq[pos]){pos++;sfx('tap');if(pos>=seq.length)done()}else{sfx('bad');acc=false;ms.textContent='غلط! تاني…';setTimeout(()=>live()&&play(),700)}});play()},
slider(b,done,live){let hit=0,x=0,dir=1,zl=0;b.innerHTML='<div class="trk"><i class="zn"></i><i class="mk"></i></div><button class="btn gold" id="sl">⏹ وقّف</button><div class="muted small" id="sc">0/2</div>';
  const zn=b.querySelector('.zn'),mk=b.querySelector('.mk'),sc=b.querySelector('#sc');const nz=()=>{zl=6+Math.random()*52;zn.style.left=zl+'%';zn.style.width='36%'};nz();
  const step=()=>{if(!live())return;x+=dir*.95;if(x>=96){x=96;dir=-1}if(x<=0){x=0;dir=1}mk.style.left=x+'%';requestAnimationFrame(step)};step();
  b.querySelector('#sl').onclick=()=>{if(x+3>=zl&&x<=zl+36){hit++;sc.textContent=hit+'/2';sfx('tap');if(hit>=2)return done();nz()}else{sfx('bad')}}},
code(b,done){const c=String(1000+Math.floor(Math.random()*9000));let v='';b.innerHTML=`<div class="cde">${c}</div><div class="cin" id="ci">----</div><div class="kp">${[1,2,3,4,5,6,7,8,9,'⌫',0,'✓'].map(k=>`<button data-k="${k}">${k}</button>`).join('')}</div>`;const ci=b.querySelector('#ci');
  b.querySelectorAll('.kp button').forEach(x=>x.onclick=()=>{const k=x.dataset.k;sfx('tap');if(k==='⌫')v=v.slice(0,-1);else if(k==='✓'){if(v===c)return done();v='';sfx('bad')}else if(v.length<4)v+=k;ci.textContent=(v+'----').slice(0,4)})},
wires(b,done){const C=['#ff4d6d','#2ee59d','#4aa3ff','#ffc21a'],R=shuf([0,1,2,3]);let sel=-1,ok=0;
  b.innerHTML=`<div class="wr"><div>${C.map((c,i)=>`<button data-l="${i}" style="background:${c}"></button>`).join('')}</div><div>${R.map(i=>`<button data-r="${i}" style="background:${C[i]}"></button>`).join('')}</div></div>`;
  b.querySelectorAll('[data-l]').forEach(x=>x.onclick=()=>{if(x.disabled)return;sel=+x.dataset.l;b.querySelectorAll('[data-l]').forEach(y=>y.classList.toggle('sel',y===x));sfx('tap')});
  b.querySelectorAll('[data-r]').forEach(x=>x.onclick=()=>{if(sel<0||x.disabled)return;if(+x.dataset.r===sel){x.disabled=true;x.classList.add('dn');const l=b.querySelector(`[data-l="${sel}"]`);l.disabled=true;l.classList.add('dn');l.classList.remove('sel');sel=-1;ok++;sfx('tap');if(ok>=4)done()}else sfx('bad')})},
dial(b,done){const t=1+Math.floor(Math.random()*9);let v=0;b.innerHTML=`<div class="muted small">اضبط القرص على الرقم</div><div class="cde">${t}</div><div class="dlr"><button class="btn ghost" data-d="-1" aria-label="أقل">➖</button><div class="dlv" id="dv">0</div><button class="btn ghost" data-d="1" aria-label="أكتر">➕</button></div><input type="range" min="0" max="10" step="1" value="0" class="rng"><div class="muted small">لمّا توصل للرقم هيتثبّت لوحده ✨</div>`;
  const r=b.querySelector('input'),dv=b.querySelector('#dv');let lk=false;const set=n=>{if(lk)return;v=Math.max(0,Math.min(10,n));r.value=v;dv.textContent=v;sfx('tap');dv.classList.toggle('ok',v===t);if(v===t){lk=true;setTimeout(done,350)}};
  r.oninput=()=>set(+r.value);b.querySelectorAll('[data-d]').forEach(x=>x.onclick=()=>set(v+ +x.dataset.d))},
count(b,done){const n=2+Math.floor(Math.random()*5),cells=shuf([...Array(n).fill('🔧'),...Array.from({length:12-n},()=>pk(['🔩','⚙️','🪛']))]),opts=shuf([n,n+1,n+2,Math.max(1,n-1)].filter((v,k,a)=>a.indexOf(v)===k));
  b.innerHTML=`<div class="muted small">كام 🔧 في الصورة؟</div><div class="gr c4">${cells.map(c=>`<button disabled>${c}</button>`).join('')}</div><div class="opr">${opts.map(o=>`<button data-o="${o}">${o}</button>`).join('')}</div>`;
  b.querySelectorAll('.opr button').forEach(x=>x.onclick=()=>{if(+x.dataset.o===n)done();else sfx('bad')})},
odd(b,done){let rd=0;const P=[['😀','😃'],['🔴','🟠'],['⬛','🔲'],['🍎','🍅'],['🌕','🌝'],['🟦','🟪']];
  const go=()=>{const [a,c]=pk(P),o=Math.floor(Math.random()*9);b.innerHTML=`<div class="muted small">دوس على المختلف (${rd}/2)</div><div class="gr c3">${Array.from({length:9},(_,i)=>`<button data-i="${i}">${i===o?c:a}</button>`).join('')}</div>`;
    b.querySelectorAll('button').forEach(x=>x.onclick=()=>{if(+x.dataset.i===o){rd++;sfx('tap');if(rd>=2)done();else go()}else{sfx('bad');x.classList.add('shk');setTimeout(()=>x.classList.remove('shk'),300)}})};go()},
math(b,done){let ok=0;const go=()=>{const a=2+Math.floor(Math.random()*8),c=2+Math.floor(Math.random()*6),op=pk(['+','+','−','×']),v=op==='+'?a+c:op==='−'?a-c:a*c,opts=shuf([v,v+1+Math.floor(Math.random()*3),v-1-Math.floor(Math.random()*3),v+10]);
    b.innerHTML=`<div class="cde" dir="ltr" style="letter-spacing:0">${a} ${op} ${c} = ?</div><div class="muted small">${ok}/2</div><div class="opr">${[...new Set(opts)].map(o=>`<button data-o="${o}">${o}</button>`).join('')}</div>`;
    b.querySelectorAll('.opr button').forEach(x=>x.onclick=()=>{if(+x.dataset.o===v){ok++;sfx('tap');if(ok>=2)done();else go()}else{sfx('bad')}})};go()},
word(b,done){const W=['مفتاح','خزنة','شمعة','كتاب','سلسلة','مصباح','ميزان','خنجر','قلادة'],w=pk(W);let L=shuf([...w].map((c,i)=>[c,i]));if(L.every(([,i],k)=>i===k))L.reverse();let v='';
  b.innerHTML=`<div class="cin" id="wi" style="letter-spacing:.1em">${'_ '.repeat(w.length)}</div><div class="opr">${L.map(([c],k)=>`<button data-k="${k}">${c}</button>`).join('')}</div><button class="btn ghost sm" id="wr">↺ من الأول</button>`;const wi=b.querySelector('#wi');
  const reset=()=>{v='';wi.textContent='_ '.repeat(w.length);b.querySelectorAll('.opr button').forEach(x=>x.disabled=false)};
  b.querySelectorAll('.opr button').forEach(x=>x.onclick=()=>{x.disabled=true;v+=L[+x.dataset.k][0];sfx('tap');wi.textContent=v+' '+'_ '.repeat(w.length-v.length);if(v.length===w.length){if(v===w)done();else{sfx('bad');setTimeout(reset,350)}}});b.querySelector('#wr').onclick=reset},
lights(b,done){const g=Array(9).fill(0),tg=i=>{[i,i%3?i-1:-1,i%3<2?i+1:-1,i-3,i+3].forEach(j=>{if(j>=0&&j<9)g[j]^=1})};
  do{g.fill(0);for(let k=0;k<3;k++)tg(Math.floor(Math.random()*9))}while(!g.some(x=>x));
  const draw=()=>{b.innerHTML=`<div class="muted small">طفّي كل الأنوار</div><div class="gr c3">${g.map((v,i)=>`<button data-i="${i}" class="${v?'lit':''}"></button>`).join('')}</div>`;
    b.querySelectorAll('button').forEach(x=>x.onclick=()=>{tg(+x.dataset.i);sfx('tap');if(!g.some(v=>v))setTimeout(done,200);draw()})};draw()},
rot(b,done){const a=Array.from({length:4},()=>1+Math.floor(Math.random()*3));
  const draw=()=>{b.innerHTML=`<div class="muted small">دوّر كل الأسهم لفوق</div><div class="gr c4">${a.map((v,i)=>`<button data-i="${i}" style="transform:rotate(${v*90}deg)">⬆️</button>`).join('')}</div>`;
    b.querySelectorAll('button').forEach(x=>x.onclick=()=>{const i=+x.dataset.i;a[i]=(a[i]+1)%4;sfx('tap');if(a.every(v=>!v))setTimeout(done,250);draw()})};draw()},
slide(b,done){b.innerHTML='<div class="sld"><i></i><span>اسحب لآخر الشريط ➜</span></div>';const w=b.querySelector('.sld'),h=w.querySelector('i');let id=null,x0=0;
  const max=()=>w.clientWidth-h.offsetWidth-6;
  h.onpointerdown=e=>{id=e.pointerId;h.setPointerCapture(id);x0=e.clientX-h.offsetLeft;e.preventDefault()};
  h.onpointermove=e=>{if(e.pointerId!==id)return;h.style.left=Math.max(2,Math.min(max(),e.clientX-x0))+'px'};
  const end=e=>{if(e.pointerId!==id)return;id=null;if(h.offsetLeft>=max()-14)done();else{h.style.left='2px';sfx('bad')}};h.onpointerup=end;h.onpointercancel=end},
clean(b,done){const E=['🟤','🟢','🟡'];let n=5;b.innerHTML=`<div class="muted small">نضّف كل البقع (<span id="cn">${n}</span>)</div><div class="stn">${Array.from({length:n},()=>`<button style="left:${10+Math.random()*80}%;top:${14+Math.random()*72}%">${pk(E)}</button>`).join('')}</div>`;
  b.querySelectorAll('.stn button').forEach(x=>x.onclick=()=>{x.remove();n--;sfx('tap');b.querySelector('#cn').textContent=n;if(!n)done()})},
whack(b,done,live){let hit=0,cur=-1;b.innerHTML=`<div class="muted small">اضرب الهدف المضيء <span id="wh">0/4</span></div><div class="gr c3">${Array.from({length:9},(_,i)=>`<button data-i="${i}"></button>`).join('')}</div>`;const bs=[...b.querySelectorAll('button')];
  bs.forEach(x=>x.onclick=()=>{if(+x.dataset.i===cur){hit++;cur=-1;x.classList.remove('lit');sfx('tap');b.querySelector('#wh').textContent=hit+'/4';if(hit>=4)done()}else sfx('bad')});
  const iv=setInterval(()=>{if(!live()){clearInterval(iv);return}bs.forEach(x=>x.classList.remove('lit'));cur=Math.floor(Math.random()*9);bs[cur].classList.add('lit');bs[cur].textContent='🎯';bs.forEach((x,i)=>{if(i!==cur)x.textContent=''})},1050)},
fill(b,done,live){let lv=0,hold=false;b.innerHTML='<div class="tank"><u></u><b></b><i></i></div><button class="bigb" style="padding:16px 0;font-size:20px">💧 امسك عشان تملا</button><div class="muted small">سيب الزرار والمستوى جوه المنطقة الخضرا</div>';const bar=b.querySelector('i'),bt=b.querySelector('.bigb');
  const step=()=>{if(!live())return;if(hold)lv=Math.min(100,lv+.9);bar.style.height=lv+'%';requestAnimationFrame(step)};step();
  bt.onpointerdown=e=>{e.preventDefault();hold=true};const rel=()=>{if(!hold)return;hold=false;if(lv>=64&&lv<=94)done();else{sfx('bad');lv=0}};bt.onpointerup=rel;bt.onpointerleave=rel;bt.onpointercancel=rel},
cards(b,done){const E=shuf([...['🔑','🕯️','📜'],...['🔑','🕯️','📜']]);let a=-1,lock=false,ok=0;b.innerHTML=`<div class="muted small">طابق الأزواج</div><div class="gr c3">${E.map((e,i)=>`<button data-i="${i}">❓</button>`).join('')}</div>`;const bs=[...b.querySelectorAll('button')];
  bs.forEach(x=>x.onclick=()=>{const i=+x.dataset.i;if(lock||x.disabled||i===a)return;x.textContent=E[i];sfx('tap');if(a<0){a=i;return}
    if(E[a]===E[i]){bs[a].disabled=x.disabled=true;bs[a].classList.add('ok');x.classList.add('ok');a=-1;ok++;if(ok>=3)setTimeout(done,250)}else{lock=true;const p=a;a=-1;setTimeout(()=>{bs[p].textContent='❓';x.textContent='❓';lock=false},650)}})}
};
function taskUI(slot,ti){const st=ctx.CR.state,tk=D.tasks[ti],k=TASKK[(Math.floor(st.v/1000)+ti*3+slot*7)%TASKK.length],fake=isImp(st,me());
  const done=()=>{BUSY=null;ovSet('','');if(fake){toast('🎭 مهمة وهمية — كأنك بتشتغل','ok');sfx('pop');
      return}
    snd('task');const cur=((ctx.CR.state.td||{})[me()])||[];if(cur.includes(slot))return;
    const nd=[...cur,slot],o={['state.td.'+me()]:nd},st2={...ctx.CR.state,td:{...(ctx.CR.state.td||{}),[me()]:nd}},w=winner(ctx.CR,st2);
    if(w)endO(o,ctx.CR,w,'tasks');upd(o)};
  BUSY={slot};JOY.x=JOY.y=0;OVK='';
  const o=ovSet(`<div class="cd"><h3>${esc(tk.n)}</h3><div class="muted small">${TASKN[k]}</div><div id="imtb" class="mg"></div><button class="btn ghost sm" id="imtx">✕ إلغاء</button></div>`,'task'+slot);
  o.querySelector('#imtx').onclick=()=>{BUSY=null;ovSet('','')};
  const box=o.querySelector('#imtb'),live=()=>box.isConnected&&BUSY&&BUSY.slot===slot;
  try{MG[k](box,()=>{if(live())done()},live)}catch(e){console.error(e);MG.hold(box,done,live)}}
ACT.imuse=()=>{const r=ctx.CR,st=r.state;if(!D||st.phase!=='play'||BUSY)return;const k=nearTask(st);if(k<0)return;taskUI(k,st.tk[me()][k])};

/* ---------- الأحداث (قتل / تبليغ / تخريب / تصويت) ---------- */
const chatO=(r,on)=>opt(r,'imchat','on')==='off'?{}:{'opts.chat':on?'on':'off'};
function endO(o,r,res,why){const st=r.state;o['state.phase']='end';o['state.res']=res;o['state.why']=why;
  parts(st).forEach(u=>{if(r.players[u]){const win=(res==='imp')===isImp(st,u);o[`players.${u}.score`]=ctx.increment(win?100:20)}});return o}
ACT.imkill=()=>{const r=ctx.CR,st=r.state;if(st.phase!=='play'||!isImp(st,me())||isDead(r,st,me()))return;
  const now=NOW(),cd=cf(st).kcd-(now-Math.max(st.lk&&st.lk[me()]||0,st.v+BRIEF-cf(st).kcd+10000));if(cd>0)return;
  const v=nearestVictim(r,st,KILL_R+10);if(!v)return;const p=POS[v],x=Math.round(p.x),y=Math.round(p.y);
  const o={['state.dead.'+v]:{x,y,t:now,by:me()},['state.lk.'+me()]:now},st2={...st,dead:{...(st.dead||{}),[v]:{x,y}}},w=winner(r,st2);
  if(w)endO(o,r,w,'kill');upd(o);ME.x=x;ME.y=y;killScene(r,st,me(),v)};
function startMeet(by,b,extra={}){const r=ctx.CR,st=r.state,now=NOW(),o={'state.phase':'meet','state.meet':{by,b:b||'',t0:now,vote:{}},...chatO(r,true),...extra};
  Object.keys(st.dead||{}).forEach(u=>{if(!st.dead[u].g)o['state.dead.'+u+'.g']=1});upd(o)}
ACT.imrep=()=>{const r=ctx.CR,st=r.state;if(st.phase!=='play'||isDead(r,st,me()))return;const b=nearBody(st);if(!b)return;startMeet(me(),b)};
ACT.imem=()=>{const r=ctx.CR,st=r.state;if(st.phase!=='play'||isDead(r,st,me())||(st.em&&st.em[me()]))return;if(!near(D.btn.x,D.btn.y,38))return;startMeet(me(),'',{['state.em.'+me()]:1})};
ACT.imsab=el=>{const r=ctx.CR,st=r.state,now=NOW();if(st.phase!=='play'||!isImp(st,me())||isDead(r,st,me()))return;if(now-(st.sabAt||0)<SAB_CD||(st.sab&&st.sab.until>now))return;
  const k=el.dataset.k;upd({'state.sab':{k,until:now+(k==='lights'?22000:14000)},'state.sabAt':now})};
ACT.imvent=()=>{const r=ctx.CR,st=r.state;if(st.phase!=='play'||!isImp(st,me())||isDead(r,st,me()))return;const i=D.vents.findIndex(v=>near(v.x,v.y,VENT_R));if(i<0)return;const n=D.vents[(i+1)%D.vents.length];ME.x=n.x;ME.y=n.y;sendPos(true);snd('vent')};
ACT.imvote=el=>{const r=ctx.CR,st=r.state,m=st.meet||{};if(st.phase!=='meet'||isDead(r,st,me())||(m.vote||{})[me()]||NOW()<m.t0+VOTE_AT)return;
  const u=el.dataset.u;if(u!=='skip'&&(isDead(r,st,u)||!st.col[u]))return;upd({['state.meet.vote.'+me()]:u});sfx('tap')};

/* ---------- منطق الهوست / الاحتياطي ---------- */
const canRun=(r,at)=>r.host===me()||(NOW()>at+3500&&me()===r.playerIds.find(u=>r.players[u]&&u!==r.host));
function resolveVote(r,st){
  const m=st.meet||{},al=aliveL(r,st),tally={};Object.entries(m.vote||{}).forEach(([u,t])=>{if(al.includes(u)&&t!=='skip')tally[t]=(tally[t]||0)+1});
  const skips=al.filter(u=>(m.vote||{})[u]==='skip'||!(m.vote||{})[u]).length,top=Object.entries(tally).sort((a,b)=>b[1]-a[1]);
  let ej='',tie=false;if(top.length){if(top[1]&&top[1][1]===top[0][1])tie=true;else if(top[0][1]>skips)ej=top[0][0]}
  const o={'state.phase':'res','state.last':{ej,imp:ej?isImp(st,ej):false,tie,votes:m.vote||{},t:NOW()}};if(ej)o['state.ej.'+ej]=1;return o}
function tick(r){
  if(r.state&&r.state.map&&MD[r.state.map])useMap(r.state.map);
  const st=r.state,now=NOW();if(!st||!st.col)return;
  if(st.phase==='end'){if(st.res==='crew'&&ENDSND!==st.v){ENDSND=st.v;snd('win')}if(st.pv)return;lock('imf'+r.id+st.v,()=>{const res=st.res,win=(res==='imp')===isImp(st,me());if(win){confetti(60);if(res!=='crew')sfx('win')}else if(res!=='crew')sfx('bad');
      if(RTFB)deleteDoc(doc(db,'rooms',r.id,'pos',me())).catch(()=>{});
      const meImp=isImp(st,me()),tasks=((st.td||{})[me()]||[]).length,kills=Object.values(st.dead||{}).filter(d=>d.by===me()).length;
      return finalize('im'+r.id+st.v,{xp:Math.min(120,(win?(meImp?55:45):12)+tasks*5+kills*8),win,g:'imp',sc:(meImp?'مخادع':'بريء')+(win?' • فوز':'')})});return}
  if(!D)return;
  if(st.phase==='play'){
    if(r.host===me()&&opt(r,'imchat','on')!=='off'&&opt(r,'chat','on')!=='off'&&true)lock('imc'+r.id+st.v+(st.mv||0),()=>upd(chatO(r,false)));
    if(now>st.v+BRIEF&&canRun(r,st.v+BRIEF+1500)){const w=winner(r,st);if(w)lock('imw'+r.id+st.v+w,()=>upd(endO({},r,w,'leave')))}
  }else if(st.phase==='meet'){botsVote(r,st);const m=st.meet||{},al=aliveL(r,st),all=al.every(u=>(m.vote||{})[u]);
    if((all&&now>m.t0+VOTE_AT||now>m.t0+MEET)&&canRun(r,all?m.t0+VOTE_AT:m.t0+MEET))lock('imr'+r.id+m.t0,()=>upd(resolveVote(r,st)))}
  else if(st.phase==='res'){const L=st.last||{};
    if(now>L.t+RES&&canRun(r,L.t+RES)){lock('imp'+r.id+L.t,()=>{const s2={...st,ej:{...(st.ej||{}),...(L.ej?{[L.ej]:1}:{})}},w=winner(r,s2),o=w?endO({},r,w,'vote'):{'state.phase':'play','state.mv':(st.mv||0)+1,'state.meet':{},'state.sab':{k:'',until:0},...chatO(r,false)};return upd(o)})}}
}

/* ---------- وضع المعاينة للأدمن: بوتات محلية (الأدمن هو الهوست وبيشغّل منطقهم) ---------- */
const isBot=(r,u)=>!!(r.players[u]&&r.players[u].bot);
let W8=null,FLOW={},BOT={};
function grid(){if(W8)return;W8=[];for(let j=0;j<60;j++){const row=[];for(let i=0;i<96;i++)row.push(footOk(i*8+4,j*8+8,null)?1:0);W8.push(row)}}
function flowTo(gx,gy){const gi=Math.max(0,Math.min(95,gx>>3)),gj=Math.max(0,Math.min(59,(gy>>3)-1)),key=gi+','+gj;if(FLOW[key])return FLOW[key];grid();
  const d=new Int16Array(96*60).fill(-1),q=[[gi,gj]];d[gj*96+gi]=0;
  for(let h=0;h<q.length;h++){const[x,y]=q[h];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=96||ny>=60||d[ny*96+nx]>=0||!W8[ny][nx])continue;d[ny*96+nx]=d[y*96+x]+1;q.push([nx,ny])}}
  return FLOW[key]=d}
function botStep(b,gx,gy,dt,st){const d=flowTo(gx,gy),ci=b.x>>3,cj=Math.max(0,(b.y>>3)-1);let best=null,bv=d[cj*96+ci]<0?1e9:d[cj*96+ci];
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const nx=ci+dx,ny=cj+dy;if(nx<0||ny<0||nx>=96||ny>=60)continue;const v=d[ny*96+nx];if(v>=0&&v<bv&&(!dx||!dy||(W8[cj][nx]&&W8[ny][ci]))){bv=v;best=[nx*8+4,ny*8+8]}}
  if(!best){b.mv=false;return false}
  const dx=best[0]-b.x,dy=best[1]-b.y,l=Math.hypot(dx,dy)||1,sp=cf(st).spd*.8*dt,mx=dx/l*Math.min(sp,l),my=dy/l*Math.min(sp,l);
  if(footOk(b.x+mx,b.y+my,st)){b.x+=mx;b.y+=my}else if(footOk(b.x+mx,b.y,st))b.x+=mx;else if(footOk(b.x,b.y+my,st))b.y+=my;else{b.mv=false;return false}
  b.mv=true;if(Math.abs(dx)>.5)b.dir=dx>0?1:-1;return true}
const rndSpot=()=>{const k=Object.keys(D.rooms),rm=D.rooms[k[Math.floor(Math.random()*k.length)]];return{x:rm[0]+20+Math.random()*(rm[2]-40),y:rm[1]+30+Math.random()*(rm[3]-40)}};
const posOf=u=>u===me()?ME:(BOT[u]||POS[u]);
function botsTick(r,st,dt){
  if(!st.pv||r.host!==me()||!ME)return;
  const now=NOW(),ps=parts(st);
  ps.forEach((u,idx)=>{if(!isBot(r,u))return;
    let b=BOT[u];const sp=D.spawn[idx%D.spawn.length];
    if(!b||b.v!==st.v||b.m2!==(st.mv||0)){b=BOT[u]={x:sp.x,y:sp.y,dir:1,mv:false,fr:0,v:st.v,m2:st.mv||0,wait:0,doing:-1,goal:null,rep:0,gt:0}}
    const p=POS[u]||(POS[u]={x:b.x,y:b.y,fr:0});
    const dead=isDead(r,st,u);
    if(!dead&&st.phase==='play'&&now>st.v+BRIEF+(idx%3)*700){
      const imp=isImp(st,u);
      /* تبليغ عن جثة */
      if(!imp){for(const du of Object.keys(st.dead||{})){const d=st.dead[du];if(!d.g&&Math.hypot(d.x-b.x,d.y-b.y)<55){b.rep+=dt;if(b.rep>.8){b.rep=0;startMeet(u,du);return}}}}
      if(b.wait>0){b.wait-=dt;b.mv=false;
        if(b.wait<=0&&b.doing>=0&&!imp){const cur=((ctx.CR.state.td||{})[u])||[];if(!cur.includes(b.doing)){const nd=[...cur,b.doing],o={['state.td.'+u]:nd},s2={...ctx.CR.state,td:{...(ctx.CR.state.td||{}),[u]:nd}},w=winner(ctx.CR,s2);if(w)endO(o,ctx.CR,w,'tasks');upd(o)}b.doing=-1;b.goal=null}}
      else{
        if(imp){ // المخادع: يتجول ويقتل لو الفرصة سانحة
          const cd=cf(st).kcd-(now-Math.max((st.lk||{})[u]||0,st.v+BRIEF-cf(st).kcd+14000));
          if(cd<=0){const vs=aliveL(r,st).filter(x=>x!==u&&!isImp(st,x)),near_=vs.filter(x=>{const q=posOf(x);return q&&Math.hypot(q.x-b.x,q.y-b.y)<KILL_R});
            const wit=vs.filter(x=>{const q=posOf(x);return q&&Math.hypot(q.x-b.x,q.y-b.y)<80}).length;
            if(near_.length&&wit<=2){const v=near_[0],q=posOf(v),x=Math.round(q.x),y=Math.round(q.y),o={['state.dead.'+v]:{x,y,t:now,by:u},['state.lk.'+u]:now},s2={...st,dead:{...(st.dead||{}),[v]:{x,y}}},w=winner(r,s2);if(w)endO(o,r,w,'kill');upd(o);b.x=x;b.y=y;b.goal=null;return}}
          if(!(st.sab&&st.sab.until>now)&&now-(st.sabAt||0)>SAB_CD+25000&&Math.random()<.0015)upd({'state.sab':{k:Math.random()<.6?'lights':'doors',until:now+14000},'state.sabAt':now});
          // يطارد أقرب بريء أحيانًا
          if(!b.goal||b.gt<=0){const vs=aliveL(r,st).filter(x=>!isImp(st,x)),tg=vs.length&&Math.random()<.6?posOf(vs[Math.floor(Math.random()*vs.length)]):rndSpot();b.goal=tg?{x:tg.x,y:tg.y}:rndSpot();b.gt=2+Math.random()*3}
        }else{
          const mine=(st.tk&&st.tk[u])||[],dn=(st.td&&st.td[u])||[],k=mine.findIndex((_,i)=>!dn.includes(i));
          if(k>=0){const t=D.tasks[mine[k]];b.goal={x:t.x,y:t.y,k}}else if(!b.goal||b.gt<=0){b.goal=rndSpot();b.gt=4+Math.random()*4}
        }
        b.gt-=dt;
        if(b.goal){const gd=Math.hypot(b.goal.x-b.x,b.goal.y-b.y);
          if(gd<(b.goal.k!=null?16:12)){if(b.goal.k!=null){b.wait=2.5;b.doing=b.goal.k}else{b.goal=null;b.mv=false;b.wait=.5+Math.random()*1.5}}
          else botStep(b,b.goal.x,b.goal.y,dt,st)}}
    }else b.mv=false;
    if(b.mv)b.fr+=dt;
    p.x=p.tx=b.x;p.y=p.ty=b.y;p.vx=p.vy=0;p.dir=b.dir;p.mv=b.mv;p.at=performance.now();p.fr=b.fr});
}
function botsVote(r,st){
  if(!st.pv||r.host!==me())return;const m=st.meet||{},now=NOW(),al=aliveL(r,st),o={};
  parts(st).forEach((u,i)=>{if(!isBot(r,u)||isDead(r,st,u)||(m.vote||{})[u])return;if(now<m.t0+VOTE_AT+1500+(i*1900)%6500)return;
    const others=al.filter(x=>x!==u),imp=isImp(st,u),pool=imp?others.filter(x=>!isImp(st,x)):others;
    o['state.meet.vote.'+u]=Math.random()<.3||!pool.length?'skip':pool[Math.floor(Math.random()*pool.length)]});
  if(Object.keys(o).length)upd(o)}
ACT.imprev=async el=>{
  if(!ctx.S.admin)return toast('المعاينة للأدمن بس','bad');
  const r=ctx.CR;if(r.host!==me())return toast('لازم تكون هوست الغرفة','bad');
  const real=r.playerIds.filter(u=>r.players[u]&&!r.players[u].bot);if(real.length>1)return toast('المعاينة بتشتغل لما تكون لوحدك في الغرفة','bad');
  await load();const nb=Math.max(3,Math.min(7,+el.dataset.n||4)),role=el.dataset.role||'',ids=[...real],pl={...r.players},o={};
  Object.keys(pl).forEach(u=>{if(pl[u].bot)o['players.'+u]=ctx.deleteField()});
  const av=(r.players[me()]||{}).avatar||'';
  for(let i=1;i<=nb;i++){const id='bot'+i,v={name:'🤖 بوت '+i,avatar:av,fr:'',score:0,bot:1};ids.push(id);pl[id]=v;o['players.'+id]=v}
  o.playerIds=ids;
  const st=await G.imp.start({...r,playerIds:ids,players:pl,pv:true,pvRole:role});
  BOT={};FLOW={};POS={};
  await upd({...o,status:'playing',state:st,'opts.chat':'off'})};
ACT.imrerun=async()=>{const r=ctx.CR;if(r.host!==me()||!r.state.pv)return;BOT={};FLOW={};POS={};const st=await G.imp.start({...r,pv:true,pvRole:isImp(r.state,me())?'imp':'crew'});await upd({state:st,'opts.chat':'off'})};
ACT.imexit=async()=>{const r=ctx.CR;if(r.host!==me())return;const o={status:'lobby',state:{}},real=r.playerIds.filter(u=>r.players[u]&&!r.players[u].bot);
  Object.keys(r.players).forEach(u=>{if(r.players[u].bot)o['players.'+u]=ctx.deleteField();else o[`players.${u}.score`]=0});o.playerIds=real;BOT={};await upd(o)};

/* ---------- الواجهة العامة ---------- */
const previewBox=r=>{if(!ctx.S.admin)return '';const bots=r.playerIds.filter(u=>r.players[u]&&r.players[u].bot).length,solo=r.playerIds.filter(u=>r.players[u]&&!r.players[u].bot).length<=1&&r.host===me();
  return `<div class="card inner" style="text-align:start;border:2px dashed #ffb400"><b>🧪 وضع المعاينة (للأدمن فقط)</b><div class="muted small" style="margin:4px 0">جرّب اللعبة لوحدك مع بوتات بتتحرك وتعمل مهام وتقتل وتصوّت — من غير XP ولا تأثير على أي لاعب.</div>
  ${solo?`<div class="row" style="flex-wrap:wrap"><button class="btn gold sm" data-a="imprev" data-n="4" data-role="crew">🛠 معاينة كبريء (5 لاعبين)</button><button class="btn sm" data-a="imprev" data-n="4" data-role="imp">🔪 معاينة كمخادع</button><button class="btn ghost sm" data-a="imprev" data-n="6" data-role="">👥 7 لاعبين (مخادعين اتنين)</button></div>`:'<div class="muted small">⚠️ المعاينة بتشتغل لما تكون لوحدك في الغرفة وإنت الهوست.</div>'}
  ${bots?`<button class="btn ghost sm" data-a="imexit" style="margin-top:6px">🧹 شيل البوتات (${bots})</button>`:''}</div>`};
function endHtml(r,st){const res=st.res,host=r.host===me(),win=(res==='imp')===isImp(st,me()),tasks=((st.td||{})[me()]||[]).length;
  return `<div class="im imend"><div class="card center"><div style="font-size:64px">${res==='imp'?'🔪':'🛠'}</div><h2 class="ch">${res==='imp'?'المخادعين كسبوا!':'الأبرياء كسبوا!'}</h2>
  <p class="${win?'gold':'muted'}">${win?'🎉 فريقك فاز':'فريقك خسر'} • ${st.why==='tasks'?'اتخلّصت كل المهام':st.why==='vote'?'بالتصويت':st.why==='kill'?'بالقتل':'لما حد خرج'}</p>
  <div style="margin:8px 0">${parts(st).filter(u=>r.players[u]).map(u=>`<div class="pl2">${rb(st.col[u],48,0,isDead(r,st,u))}<b>${esc(nameOf(r,u))}${u===me()?' (إنت)':''}</b><span>${isImp(st,u)?'🔪 مخادع':'🛠 بريء'}</span><span class="muted small">${isDead(r,st,u)?'💀':'✔'}</span></div>`).join('')}</div>
  ${st.pv?'<p class="muted">🧪 معاينة — مفيش XP</p>':''}<p ${st.pv?'hidden':''}>مكافأتك: <b class="gold">+${Math.min(120,(win?(isImp(st,me())?55:45):12)+tasks*5)} XP</b> تقريبًا</p>
  ${host?`<div class="row"><button class="btn gold" data-a="${st.pv?'imrerun':'imnew'}">🔄 جولة جديدة</button><button class="btn ghost" data-a="${st.pv?'imexit':'tolobby'}">↩ لوبي</button></div>`:'<p class="muted">⏳ مستني الهوست…</p>'}</div></div>`}
function sync(r){const st=r.state,root=$('#im');if(!root||!D||!st||!st.col)return;useMap(st.map||'mansion');
  posListen(r);if(root.dataset.v!==String(st.v)||!CV||!CV.isConnected)build(r,st);
  if(!RAF){LAST=performance.now();RAF=requestAnimationFrame(frame)}hud(r,st)}
ACT.imnew=async()=>{const r=ctx.CR;await load();const o=ctx.promoteSpecs(r,{}),st=await G.imp.start({...r,playerIds:o.playerIds||r.playerIds});await upd({...o,state:st,'opts.chat':'off'})};
/* ---------- لوبي على طريقة Among Us: غرفة بتتحرك فيها الروبوتات لحد ما الهوست يبدأ ---------- */
let SETOPEN=false,LRAF=0,LLAST=0;
const LB0={x0:306,x1:462,y0:346,y1:438};let LB=LB0;

/* ---------- تفاعل اللوبي: قعدة على الكراسي + حركات + زرار للهزار (في اللوبي بس، مفيش أي أثر على اللعب) ---------- */
const EMD={dance:['💃','رقص',4500],wave:['👋','سلام',3000],cheer:['🎉','فرحة',3200],spin:['🌀','لفّة',2200],sleep:['😴','نوم',60000],love:['❤️','حب',3200]},EMK=Object.keys(EMD);
const LX={mansion:{seats:[{x:328,y:379,b:382,d:1},{x:352,y:426,b:427,d:1,f:1},{x:424,y:426,b:427,d:-1,f:1}],btn:{x:388,y:424,f:1}},
 alley:{seats:[{x:341,y:127,b:132,d:1},{x:429,y:127,b:132,d:-1},{x:385,y:151,b:156,d:1},{x:298,y:159,b:162,d:1},{x:318,y:159,b:162,d:1},{x:444,y:159,b:162,d:-1},{x:464,y:159,b:162,d:-1}]},
 bunker:{seats:[{x:341,y:127,b:132,d:1},{x:429,y:127,b:132,d:-1},{x:385,y:151,b:156,d:1}]},
 ship:{seats:[{x:398,y:99,b:102,d:1},{x:418,y:99,b:102,d:1},{x:480,y:99,b:102,d:-1},{x:500,y:99,b:102,d:-1},{x:438,y:129,b:132,d:1},{x:458,y:129,b:132,d:-1}]}};
const EMI={dance:'music_note',wave:'waving_hand',cheer:'celebration',spin:'sync',sleep:'bedtime',love:'favorite'};
const lx=()=>LX[CURMAP]||LX.mansion,lbtn=()=>lx().btn||D.btn;
let IXP=0,IXBY='',IXBT=0,IXLAST=0,IXRL={},IXCUR='',IXFB=false;
function lobNear(){if(!ME)return null;if(ME.seat)return{k:'stand'};let best=null,bd=999;
  lx().seats.forEach((st,i)=>{const dd=Math.hypot(ME.x-st.x,ME.y-st.y);if(dd<bd){bd=dd;best={k:'seat',i}}});
  if(best&&bd<=26&&!Object.values(POS).some(p=>p.seat===best.i+1))return best;
  const b=lbtn();if(b&&Math.hypot(ME.x-b.x,ME.y-b.y)<=34)return{k:'btn'};return null}
function lobStand(auto,msg){if(!ME||!ME.seat)return;const st=lx().seats[ME.seat-1];ME.seat=0;ME.sat=0;
  if(st){for(const o of [[0,12],[0,-12],[14,0],[-14,0],[0,20],[0,-20],[22,10],[-22,10]]){const nx=st.x+o[0],ny=st.y+o[1];if(footOk(nx,ny,null)&&nx>=LB.x0&&nx<=LB.x1&&ny>=LB.y0&&ny<=LB.y1){ME.x=nx;ME.y=ny;break}}}
  if(msg)toast(msg);sendPos(true)}
function lobSit(i){const st=lx().seats[i];if(!ME||!st)return;if(Object.values(POS).some(p=>p.seat===i+1)){toast('الكرسي ده مشغول','bad');return}
  ME.seat=i+1;ME.sat=NOW();ME.x=st.x;ME.y=st.y;ME.dir=st.d;ME.mv=false;ME.em='';sfx('pop');sendPos(true)}
function lobEmote(k){if(!ME||!EMD[k]||NOW()-IXLAST<450)return;IXLAST=NOW();ME.em=k;ME.emt=NOW();sendPos(true)}
function lobPress(){const now=Date.now();if(now-IXBT<2500)return;IXBT=now;
  if(RT&&RT.rid===(ctx.CR||{}).id)try{RT.ch.send({type:'broadcast',event:'x',payload:{u:me(),k:'b'}})}catch{}
  else if(RTFB&&!IXFB){IXFB=true;toast('الزر هيظهر عندك بس دلوقتي (الاتصال اللحظي مش شغّال)')}
  lobFun(me())}
function onX(d){const r=ctx.CR;if(!d||!r||r.status!=='lobby'||d.k!=='b'||typeof d.u!=='string'||d.u===me()||!r.players[d.u])return;
  const n=Date.now();if(n-(IXRL[d.u]||0)<1500)return;IXRL[d.u]=n;lobFun(d.u)}
function lobFun(u){const r=ctx.CR;if(!r)return;IXP=performance.now();IXBY=u;try{play('meet',{v:.3})}catch{}
  const b=$('#imfun');if(b){b.textContent='🚨 '+nameOf(r,u)+' دوس الزر… هزار 😄';b.hidden=false;clearTimeout(b._t);b._t=setTimeout(()=>{b.hidden=true},2300)}}
function lobFx(k,t0,sit){const m=EMD[k];if(!m||!t0)return sit?{sit:1}:null;const t=(NOW()-t0)/1000;if(t<0||t*1000>m[2])return sit?{sit:1}:null;const f={em:m[0],sit};
  if(k==='dance'){f.dx=Math.sin(t*9)*1.4;f.dy=-Math.abs(Math.sin(t*9))*2.6;f.flip=Math.floor(t*3.5)%2}
  else if(k==='wave'){f.rot=Math.sin(t*13)*.13}
  else if(k==='cheer'){f.dy=-Math.abs(Math.sin(t*7))*6}
  else if(k==='spin'){f.sx=Math.cos(t*10)}
  else if(k==='sleep'){f.rot=sit?.08:.55;f.dy=sit?0:2}
  else if(k==='love'){f.dy=-Math.abs(Math.sin(t*4))*1.6}
  f.rise=(t*14)%10;return f}
function lobUi(){const b=$('#imlact');if(!b)return;const n=lobNear();const key=n?n.k+(n.i==null?'':n.i):'';if(key===IXCUR)return;IXCUR=key;
  b.hidden=!n;if(n)b.textContent=n.k==='stand'?'🧍 قوم':n.k==='seat'?'🪑 اقعد':'🔴 دوس الزر'}
ACT.imlact=()=>{const r=ctx.CR;if(!r||r.status!=='lobby'||!ME)return;const n=lobNear();if(!n)return;if(n.k==='stand')lobStand();else if(n.k==='seat')lobSit(n.i);else lobPress();IXCUR=''};
ACT.imemo=()=>{const t=$('#imemt');if(t)t.hidden=!t.hidden};
ACT.imem=el=>{lobEmote(el.dataset.k);const t=$('#imemt');if(t)t.hidden=true};
function lobDrawX(ents,g,S,Z,now){const b=lbtn(),pr=IXP&&now-IXP<1400?1-(now-IXP)/1400:0;
  if(b){ents.push({y:b.f?b.y+1:(D.btn?D.btn.y+40:b.y),f(){const[a,c]=S(b.x,b.y);
    if(b.f){g.fillStyle='#0008';g.beginPath();g.ellipse(a,c+1*Z,9*Z,3.2*Z,0,0,7);g.fill();g.fillStyle='#3a3552';g.fillRect(a-7*Z,c-7*Z,14*Z,7*Z);g.fillStyle='#262238';g.fillRect(a-7*Z,c-3*Z,14*Z,3*Z);g.fillStyle=pr?'#ff6a6a':'#d01c34';g.beginPath();g.ellipse(a,c-(pr?7:9)*Z,5.4*Z,pr?2.2*Z:3.2*Z,0,0,7);g.fill();g.fillStyle='#ffffff55';g.fillRect(a-3*Z,c-(pr?8:10.4)*Z,3*Z,.9*Z)}
    if(pr){g.strokeStyle='rgba(255,70,70,'+pr*.9+')';g.lineWidth=2*Z;g.beginPath();g.arc(a,c-3*Z,(1-pr)*20*Z+5*Z,0,7);g.stroke()}}})}
  lx().seats.forEach(st=>{if(!st.f)return;ents.push({y:st.b-1,f(){const[a,c]=S(st.x,st.y);g.fillStyle='#0007';g.beginPath();g.ellipse(a,c+1*Z,8*Z,2.6*Z,0,0,7);g.fill();g.fillStyle='#7a3a8c';g.beginPath();g.ellipse(a,c-2*Z,7.5*Z,4.2*Z,0,0,7);g.fill();g.fillStyle='#a45ab8';g.beginPath();g.ellipse(a,c-3.4*Z,6*Z,2.8*Z,0,0,7);g.fill()}})})}
const lobbyFull=r=>{const g=G.imp,host=r.host===me(),n=r.playerIds.filter(u=>r.players[u]).length,ready=n>=g.min;
  return `<div class="im lb"><div class="lbt"><div class="lbc"><span class="muted">كود الغرفة</span><b>${r.code}</b><button class="btn sm ghost" data-a="copycode" title="انسخ الكود"><span class="ms">content_copy</span></button><button class="btn sm ghost" data-a="copylink" title="انسخ الرابط"><span class="ms">link</span></button></div><div class="lbn${ready?' ok':''}">👥 ${n}/${g.max}${ready?' • جاهزين':' • محتاجين '+g.min+' على الأقل'}</div></div>
  <div class="vw lvw"><canvas id="imlcv"></canvas><div class="lbh">${host?'إنت الهوست — ابدأ لما الكل يجهز':'مستني الهوست يبدأ الجولة…'}<small>🪑 اقعد على الكراسي • 😄 جرّب الحركات • 🔴 دوس الزر للهزار</small></div><div class="fnb" id="imfun" hidden></div><div class="emt" id="imemt" hidden>${EMK.map((k,i)=>`<button data-a="imem" data-k="${k}" title="${EMD[k][1]} (${i+1})" aria-label="${EMD[k][1]}"><span class="ms">${EMI[k]}</span></button>`).join('')}</div><div class="ctl"><div class="joy" id="imjoy"><i id="imknob"></i></div><div class="acts"><button class="ab g" id="imlact" data-a="imlact" hidden></button><button class="ab" id="imemo" data-a="imemo" aria-label="حركات"><span class="ms">mood</span> حركة</button></div></div></div>
  <div class="lbb">${host?`<button class="btn gold lg${ready?' rl-start':''}" data-a="start" ${ready?'':'disabled'}>▶ ابدأ اللعب</button><button class="btn ghost" data-a="imsetp">⚙ غرفة التحكم</button>`:`<p class="rl-wait">⏳ مستني الهوست يبدأ<span class="rl-dots"><i></i><i></i><i></i></span></p><button class="btn ghost" data-a="imsetp">⚙ غرفة التحكم</button>`}</div>
  <div class="lbs"${SETOPEN?'':' hidden'}>${lobbyOpts(r)}</div></div>`};
const lobbyOptsOld=r=>'<div class="rs-panel"><div class="rs-hd"><span>⚙️ إعدادات الغرفة</span><small>'+(r.host===me()?'اضغط على أي اختيار لتغييره':'🔒 الهوست بس هو اللي بيغيّر')+'</small></div><div class="rs-grid">'+['immap','imtk','imic','imkc','imsp','imvi'].map(k=>optR(r,k)).join('')+optRow(r,'imchat','💬 الشات وقت الاجتماع',[['on','مفتوح'],['off','مقفول']])+optRow(r,'chat','💬 شات الغرفة',[['on','مفعّل'],['off','مقفول']])+'</div></div>'+
  `<div class="card inner" style="text-align:start"><b>إزاي بتتلعب؟</b><div class="muted" style="line-height:1.9">🛠 <b>الأبرياء</b>: خلّصوا المهام (المربعات الصفراء) أو اكشفوا المخادع<br>🔪 <b>المخادع</b>: اقتل بهدوء، خرّب النور والأبواب، وانتقل بالتهوية<br>📢 لو لقيت جثة بلّغ، أو دوس 🚨 في الممر… وبعدين نقاش وتصويت!<br>🎮 جويستيك على الموبايل • WASD/الأسهم + (E) مهمة + (Q) قتل + (R) تبليغ على الكمبيوتر</div></div>`+previewBox(r);
/* ---------- غرفة التحكم: إعدادات الجولة بتصميم تفاعلي ---------- */
const PRESETS=[
 ['classic','⚖️','كلاسيك',{imtk:'mid',imic:'auto',imkc:'mid',imsp:'mid',imvi:'mid'}],
 ['fast','⚡','سريعة',{imtk:'few',imic:'auto',imkc:'short',imsp:'fast',imvi:'mid'}],
 ['horror','🧟','رعب',{imtk:'many',imic:'auto',imkc:'short',imsp:'slow',imvi:'low'}],
 ['chill','🧘','هادية',{imtk:'few',imic:'1',imkc:'long',imsp:'mid',imvi:'high'}]];
const SMETA={imtk:['🛠','عدد المهام','كل بريء بياخد كام مهمة'],imic:['🔪','المخادعين','كام واحد بيخرّب اللعبة'],imkc:['⏱','كولداون القتل','الوقت بين كل قتلة'],imsp:['👟','السرعة','سرعة حركة اللاعبين'],imvi:['👁','مدى الرؤية','قد إيه بتشوف حواليك']};
const SHORTL={imic:{auto:'تلقائي','1':'واحد','2':'اتنين'}};
const lvl=(r,k)=>{const o=OPTS[k],c=String(opt(r,k,o.d));return Math.max(0,o.a.findIndex(x=>x[0]===c))/(o.a.length-1)};
const threat=r=>{const ic=String(opt(r,'imic','auto'));
  const s=(1-lvl(r,'imkc'))*.35+(1-lvl(r,'imvi'))*.25+lvl(r,'imtk')*.15+(1-lvl(r,'imsp'))*.1+(ic==='2'?.15:ic==='auto'?.07:0);
  return Math.round(Math.max(0,Math.min(1,s))*100)};
const threatL=t=>t<30?'😌 هادية':t<55?'⚖️ متوازنة':t<75?'😰 مشدودة':'💀 كابوس';
const presetOn=(r,p)=>Object.keys(p[3]).every(k=>String(opt(r,k,OPTS[k].d))===p[3][k]);
const sTile=(r,k)=>{const o=OPTS[k],host=r.host===me(),cur=String(opt(r,k,o.d)),idx=Math.max(0,o.a.findIndex(x=>x[0]===cur)),m=SMETA[k],n=o.a.length;
  return `<div class="ims-t"><div class="ims-h"><span class="ims-i">${m[0]}</span><div><b>${m[1]}</b><small>${m[2]}</small></div><span class="ims-v">${o.a[idx][1]}</span></div>
  <div class="ims-s" style="--m:${n-1};--i:${idx}"><i class="ims-f"></i>${o.a.map((x,j)=>`<button class="ims-n${j<=idx?' on':''}${j===idx?' cur':''}" data-a="setopt" data-k="${k}" data-v="${x[0]}" ${host?'':'disabled'}><span>${esc((SHORTL[k]&&SHORTL[k][x[0]])||x[1])}</span></button>`).join('')}</div></div>`};
const sSwitch=(r,k,icon,label,hint)=>{const host=r.host===me(),on=String(opt(r,k,'on'))!=='off';
  return `<button class="ims-sw${on?' on':''}" data-a="setopt" data-k="${k}" data-v="${on?'off':'on'}" ${host?'':'disabled'}><span class="ims-i">${icon}</span><div><b>${label}</b><small>${hint}</small></div><i class="ims-k"><u></u></i></button>`};
const MAPI={mansion:'غرف وممرات مظلمة وسراديب',ship:'ممرات ضيقة وغرف تحكم وفضاء',bunker:'أنفاق ومخازن تحت الأرض',alley:'حارة بدكاكينها وبيوتها وشوارعها'};
const mapPicker=r=>{const host=r.host===me(),cur=String(opt(r,'immap','mansion')),o=OPTS.immap.a,nm=x=>(o.find(y=>y[0]===x)||['',x])[1];
  const card=x=>{const id=x[0],on=cur===id,rn=id==='rnd',dis=host?'':' disabled';
    const th=rn?`<div class="imm-rn">${Object.keys(MAPS).map(k=>`<img src="${MAPS[k]}map.png?v=${AV}" alt="" loading="lazy" decoding="async">`).join('')}</div>`:`<img src="${MAPS[id]}map.png?v=${AV}" alt="" loading="lazy" decoding="async">`;
    return `<button class="imm-c${on?' on':''}" data-a="setopt" data-k="immap" data-v="${id}"${dis}>${th}<b>${esc(x[1])}</b><small>${rn?'خريطة مختلفة كل جولة':esc(MAPI[id]||'')}</small></button>`};
  return `<div class="imm-h"><span>🗺 الخريطة</span><b>${esc(nm(cur))}</b></div><div class="imm">${o.map(card).join('')}</div>`};
const settingsPanel=r=>{const host=r.host===me(),th=threat(r);
  return `<div class="ims"><div class="ims-top"><b>🎛 غرفة التحكم</b><span class="muted small">${host?'اضغط على أي مستوى — بيتغيّر عند الكل فورًا':'🔒 الهوست بس هو اللي بيغيّر الإعدادات'}</span></div>
  ${mapPicker(r)}
  <div class="ims-pr">${PRESETS.map(p=>`<button class="ims-p${presetOn(r,p)?' on':''}" data-a="impreset" data-v="${p[0]}" ${host?'':'disabled'}><span>${p[1]}</span><b>${p[2]}</b></button>`).join('')}</div>
  <div class="ims-g"><div class="ims-gh"><span>🎚 حدّة الجولة</span><b>${threatL(th)}</b></div><div class="ims-gb"><i style="width:${100-th}%"></i><s style="left:${th}%"></s></div></div>
  <div class="ims-grid">${['imtk','imic','imkc','imsp','imvi'].map(k=>sTile(r,k)).join('')}</div>
  <div class="ims-sws">${sSwitch(r,'imchat','💬','شات الاجتماعات','يتناقشوا قبل التصويت')}${sSwitch(r,'chat','🗨','شات الغرفة','مفتوح وإنتو في اللوبي')}</div></div>`};
const lobbyOpts=r=>settingsPanel(r)+`<div class="card inner" style="text-align:start"><b>إزاي بتتلعب؟</b><div class="muted" style="line-height:1.9">🛠 <b>الأبرياء</b>: خلّصوا المهام (المربعات الصفراء) أو اكشفوا المخادع<br>🔪 <b>المخادع</b>: اقتل بهدوء، خرّب النور والأبواب، وانتقل بالتهوية<br>📢 لو لقيت جثة بلّغ، أو دوس 🚨 في الممر… وبعدين نقاش وتصويت!<br>👻 اللي بيتقتل بيكمّل مهام كشبح، ومبيقدرش يكتب في الشات<br>🎮 جويستيك على الموبايل • WASD/الأسهم + (E) مهمة + (Q) قتل + (R) تبليغ على الكمبيوتر</div></div>`+previewBox(r);
ACT.impreset=el=>{const r=ctx.CR;if(!r||r.host!==me())return;const p=PRESETS.find(x=>x[0]===el.dataset.v);if(!p)return;const o={};Object.keys(p[3]).forEach(k=>{o['opts.'+k]=p[3][k]});upd(o)};
ACT.imsetp=()=>{SETOPEN=!SETOPEN;const e=$('.lbs');if(e)e.hidden=!SETOPEN};
function wireJoy(){const joy=$('#imjoy'),kn=$('#imknob');if(!joy)return;let id=null;
  const mv=e=>{const b=joy.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;let dx=(e.clientX-cx)/(b.width/2),dy=(e.clientY-cy)/(b.height/2);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}JOY.x=dx;JOY.y=dy;kn.style.transform=`translate(${dx*30}px,${dy*30}px)`};
  joy.addEventListener('pointerdown',e=>{id=e.pointerId;joy.setPointerCapture(id);mv(e);e.preventDefault()});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});
  const end=e=>{if(e.pointerId===id){id=null;JOY.x=JOY.y=0;kn.style.transform=''}};joy.addEventListener('pointerup',end);joy.addEventListener('pointercancel',end)}
function lobbyAfter(r){fsOff();try{GZFS.exit()}catch{}if(!$('#imlcv'))return;wireJoy();JOY.x=JOY.y=0;
  load().then(()=>{const c=ctx.CR;if(!$('#imlcv')||!c||c.status!=='lobby')return;useMap(mapOf(c));posListen(c);bind();if(!LRAF){LLAST=performance.now();LRAF=requestAnimationFrame(lframe)}}).catch(e=>toast('تعذّر تحميل اللوبي: '+((e&&e.message)||e),'bad'))}
function lframe(){const cv=$('#imlcv'),r=ctx.CR;
  if(!cv||!D||!r||r.status!=='lobby'){LRAF=0;walk(false);return}
  useMap(mapOf(r));
  const g=cv._g||(cv._g=cv.getContext('2d')),now=performance.now(),dt=Math.min(.05,(now-LLAST)/1000||.016);LLAST=now;
  const vw=cv.clientWidth,vh=cv.clientHeight;if(cv.width!==vw||cv.height!==vh){cv.width=vw;cv.height=vh}
  if(!ME||ME.lobby!==r.id||ME.lmap!==CURMAP){let sx=0,sy=0;for(let k=0;k<60;k++){sx=LB.x0+16+Math.random()*(LB.x1-LB.x0-32);sy=LB.y0+14+Math.random()*(LB.y1-LB.y0-28);if(footOk(sx,sy,null))break}ME={lmap:CURMAP,x:sx,y:sy,dir:1,mv:false,fr:0,lobby:r.id,seat:0,sat:0,em:'',emt:0};IXCUR='';sendPos(true)}
  const ix=(KEYS.d||KEYS.arrowright?1:0)-(KEYS.a||KEYS.arrowleft?1:0)+JOY.x,iy=(KEYS.s||KEYS.arrowdown?1:0)-(KEYS.w||KEYS.arrowup?1:0)+JOY.y;let l=Math.hypot(ix,iy),jx=ix,jy=iy;
  ME.mv=l>.12;
  if(ME.mv&&ME.em){ME.em='';if(!ME.seat)sendPos(true)}
  if(ME.mv&&ME.seat)lobStand();
  if(ME.em&&NOW()-ME.emt>EMD[ME.em][2])ME.em='';
  walk(ME.mv);
  if(ME.mv){if(l>1){jx/=l;jy/=l}const sp=CFGD.spd,dx=jx*sp*dt,dy=jy*sp*dt;ME.vx=jx*sp;ME.vy=jy*sp;
    const nx=Math.max(LB.x0,Math.min(LB.x1,ME.x+dx)),ny=Math.max(LB.y0,Math.min(LB.y1,ME.y+dy));
    if(footOk(nx,ME.y,null))ME.x=nx;if(footOk(ME.x,ny,null))ME.y=ny;if(Math.abs(jx)>.2)ME.dir=jx>0?1:-1;ME.fr+=dt}
  sendPos(false);
  const Z=vw/232,lw=232,lh=vh/Z,cx=(D.lc?D.lc[0]:384)-lw/2,cy=(D.lc?D.lc[1]:396)-lh/2;
  g.imageSmoothingEnabled=false;g.fillStyle='#05030c';g.fillRect(0,0,vw,vh);g.drawImage(MAP,0,0,D.w,D.h,-cx*Z,-cy*Z,D.w*Z,D.h*Z);
  const S=(x,y)=>[(x-cx)*Z,(y-cy)*Z],ents=[],ids=r.playerIds.filter(u=>r.players[u]),fr=n=>Math.floor(n*9)%4+1;
  for(const pp of D.props){if(pp.x>cx+lw||pp.x+pp.w<cx||pp.y>cy+lh||pp.y+pp.h<cy)continue;ents.push({y:pp.b,f(){const[a,b]=S(pp.x,pp.y);g.drawImage(PRP,pp.ax,pp.ay,pp.w,pp.h,a,b,pp.w*Z,pp.h*Z)}})}
  const spr=(u,c,x,y,dir,mine,fx,sy)=>{const cs=cosOf(r,u),up=cs.h?Math.max(0,hatH(cs.h.fx)-3):0;cosTrail(cs,u,c,x,y,sy,fx,ents,g,S,Z);ents.push({y:sy||y,f(){const[a,b]=S(x,y);fx=fx||{};const bob=c===0&&!fx.sit&&!fx.dy?Math.sin(now/420+x)*.6*Z:0;g.save();g.translate(a+(fx.dx||0)*Z,b+((fx.dy||0)+(fx.sit?3:0))*Z+bob);if(fx.rot)g.rotate(fx.rot);g.scale((fx.sx==null?1:fx.sx)*(dir<0?-1:1)*(fx.flip?-1:1),1);g.drawImage(ROB,c*32,ids.indexOf(u)%8*32,32,32,-16*Z,-30*Z,32*Z,32*Z);if(cs.h)drawHat(g,cs.h.fx,0,-26*Z,Z,TNOW(),cs.h.c1,cs.h.c2);g.restore();
    const nm=(u===r.host?'👑 ':'')+nameOf(r,u);g.font=`700 ${Math.max(11,Z*5.2)}px Cairo`;g.textAlign='center';g.fillStyle='#000b';g.fillText(nm,a+1,b-(33+up)*Z+1);g.fillStyle=mine?'#8dffc8':'#fff';g.fillText(nm,a,b-(33+up)*Z);
    if(fx.em){g.font=`${Math.max(14,Z*8)}px sans-serif`;g.globalAlpha=fx.rise>8?(10-fx.rise)/2:1;g.fillText(fx.em,a+9*Z,b-(37+up)*Z-(fx.rise||0)*.5*Z);g.globalAlpha=1}}});};
  for(const u of ids){if(u===me())continue;const p=POS[u];if(!p||p.tx==null)continue;
    const ag=Math.min(4,(now-p.at)/1000),tx=p.tx+p.vx*ag*(p.mv?1:0),ty=p.ty+p.vy*ag*(p.mv?1:0),k=Math.min(1,dt*9);p.x+=(tx-p.x)*k;p.y+=(ty-p.y)*k;if(p.mv)p.fr+=dt;
    const sf=p.seat?lx().seats[p.seat-1]:null;
    if(sf)spr(u,0,sf.x,sf.y,sf.d,false,lobFx(p.em,p.emt,true),sf.b+1);
    else spr(u,p.mv?fr(p.fr):0,Math.max(LB.x0,Math.min(LB.x1,p.x)),Math.max(LB.y0,Math.min(LB.y1,p.y)),p.dir,false,lobFx(p.em,p.emt,false))}
  {const sf=ME.seat?lx().seats[ME.seat-1]:null;spr(me(),ME.mv?fr(ME.fr):0,ME.x,ME.y,ME.dir,true,lobFx(ME.em,ME.emt,!!sf),sf?sf.b+1:0)}
  lobDrawX(ents,g,S,Z,now);lobUi();
  ents.sort((a,b)=>a.y-b.y).forEach(e=>e.f());
  LRAF=requestAnimationFrame(lframe)}

Object.assign(G.imp,{
  lobbyFull,lobbyAfter,
  lobby:r=>'<div class="card inner" style="text-align:start"><b>⚙ تخصيص اللعبة</b>'+['immap','imtk','imic','imkc','imsp','imvi'].map(k=>optR(r,k)).join('')+'</div>'+optRow(r,'imchat','💬 الشات وقت الاجتماع',[['on','مفتوح'],['off','مقفول']])+
    `<div class="card inner" style="text-align:start"><b>إزاي بتتلعب؟</b><div class="muted" style="line-height:1.9">🛠 <b>الأبرياء</b>: خلّصوا المهام (المربعات الصفراء) أو اكشفوا المخادع<br>🔪 <b>المخادع</b>: اقتل بهدوء، خرّب النور والأبواب، وانتقل بالتهوية<br>📢 لو لقيت جثة بلّغ، أو دوس 🚨 في الممر… وبعدين نقاش وتصويت!<br>🎮 جويستيك على الموبايل • WASD/الأسهم + (E) مهمة + (Q) قتل + (R) تبليغ على الكمبيوتر</div></div>`+previewBox(r),
  async start(r){await load();
    const ids=r.playerIds.filter(u=>r.players[u]&&(r.pv||!r.players[u].bot));
    if(!r.pv&&ids.length<4){toast('محتاجين 4 لاعبين حقيقيين على الأقل (البوتات للمعاينة بس — شيلها من اللوبي)','bad');throw new Error('imp:min')}
    const mo=String(opt(r,'immap','mansion')),mid=mo==='rnd'?shuf(Object.keys(MAPS))[0]:(MAPS[mo]?mo:'mansion');useMap(mid);
    const n=ids.length,io=String(opt(r,'imic','auto')),ic=io==='2'&&n>=6?2:io==='1'?1:(n>=7?2:1),order=shuf(ids);let imp=order.slice(0,ic);const cols=shuf([0,1,2,3,4,5,6,7]);
    if(r.pv&&r.pvRole==='imp')imp=[me(),...order.filter(u=>u!==me()).slice(0,ic-1)];
    else if(r.pv&&r.pvRole==='crew'&&imp.includes(me())){const bots=ids.filter(u=>u!==me()&&!imp.includes(u));imp=imp.map(u=>u===me()?bots[0]:u)}
    const col={},tk={};ids.forEach((u,i)=>{col[u]=cols[i];tk[u]=shuf(D.tasks.map((_,k)=>k)).slice(0,optv(r,'imtk')[2])});
    const cfg={tk:optv(r,'imtk')[2],kcd:optv(r,'imkc')[2],spd:optv(r,'imsp')[2],vis:optv(r,'imvi')[2]};
    return{map:mid,cfg,pv:r.pv?1:0,phase:'play',v:NOW(),mv:0,rd:((r.state&&r.state.rd)||0)+1,imp,col,tk,td:{},dead:{},ej:{},em:{},lk:{},sab:{k:'',until:0},sabAt:0,meet:{},last:{},res:'',why:''}},
  render(r){const st=r.state;
    if(st.phase==='end')return endHtml(r,st);
    if(!st.col||st.col[me()]==null)return '<div class="card center"><div class="lobi">🤖</div><h2 class="ch">👀 بتتفرج</h2><p class="muted">اللعبة شغالة… هتدخل مع الكل في الجولة الجاية</p></div>';
    return '<div class="im" id="im"><div class="card center">'+(D?'':'⏳ بنحمّل الخريطة…')+'</div></div>'},
  after(r){if(r.state.phase==='end'){try{GZFS.exit()}catch{}return}load().then(()=>{if(ctx.CR&&ctx.CR.id===r.id){OVK='';sync(ctx.CR)}}).catch(e=>{console.error('impostor',e);toast('تعذّر تشغيل اللعبة: '+((e&&e.message)||'خطأ في تحميل الأصول')+' — حدّث الصفحة','bad')})},
  patch(r){sync(r)},
  tick,
  canChat:r=>{const st=r.state;if(!st||!st.col||st.phase==='end'||st.col[me()]==null)return true;return !isDead(r,st,me())},
  sig:r=>(r.state.phase==='end'?'end':'g')+'|'+r.state.v
});
}
