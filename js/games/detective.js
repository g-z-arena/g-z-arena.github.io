/* GZ Arena — المحقق 🕵️‍♂️
   لعبة ألغاز جماعية: قضية غامضة + أدلة + شخصيات سرية، واحد منكم هو المجرم.
   مقدّم (اختياري) بيسرد الملف، كل لاعب بيستلم بطاقة شخصيته، وكل جولة دليل جديد + استعراض + تصويت.
   بيانات القضايا في /assets/detective/cases.json وبتتحمّل وقت الحاجة. بيتوصّل بالموقع من خلال install(ctx). */
export function install(ctx){
const {ACT,G,AVH,$,esc,pick,shuffle,clk,toast,sfx,confetti,lock,finalize,upd,opt,optRow,paint,view,increment}=ctx;
/* لعب محلي (تمرير الموبايل): لاعبين حقيقيين على جهاز واحد. ACTAS = المقعد اللي ماسك الموبايل دلوقتي (بطاقته/تصويته) */
let ACTAS='';const LOC={seat:''};
const me=()=>{const r=ctx.CR;return r&&r.local&&ACTAS&&r.players[ACTAS]?ACTAS:ctx.me()};

/* ---------- البيانات ---------- */
let CASES=null,LOADING=null;
const loadCases=()=>LOADING||(LOADING=fetch('/assets/detective/cases.json?v=1').then(r=>{if(!r.ok)throw new Error('cases');return r.json()}).then(d=>{CASES=d;return d}).catch(e=>{LOADING=null;throw e}));
const caseOf=st=>CASES&&CASES.find(c=>c.id===st.cs);
loadCases().then(()=>{if(ctx.CR&&ctx.CR.game==='det')paint(view())}).catch(()=>{});
const TITLES=['الجناح 904','اللوحة الأخيرة','الرحلة الأخيرة','الملف 17','وصية منتصف الليل','التجربة صفر','التصفيق الأخير','المليار الأخير'];
const MAXRD=10,PMIN=4;

/* ---------- CSS ---------- */
if(!document.getElementById('detcss')){const s=document.createElement('style');s.id='detcss';s.textContent=`
.dt{max-width:720px;margin:0 auto}
.dt-lp{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.dt-x{background:none;border:0;color:#ff8da1;font-size:13px;cursor:pointer;padding:0 2px}
.dt-lseats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:10px 0}.dt-lseats .btn{display:flex;align-items:center;justify-content:center;gap:6px}
.dt-bn{position:relative;height:clamp(110px,26vw,170px);border-radius:16px;overflow:hidden;margin-bottom:10px;border:2px solid #7a4cff66;box-shadow:0 8px 24px #0007}
.dt-bn img{width:100%;height:100%;object-fit:cover;object-position:center 30%;display:block;animation:dtBn 14s ease-in-out infinite alternate}@keyframes dtBn{to{transform:scale(1.07)}}
.dt-bn::after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,#06031acc 0,#0000 60%)}.dt-bn b{position:absolute;z-index:2;inset-inline:14px;bottom:8px;font:900 22px Changa;color:#fff;text-shadow:0 2px 8px #000}.dt-bn b small{display:block;font:700 12px Cairo;color:#ffd990}
.dt .tp{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center;margin-bottom:10px}
.dt-file{position:relative;background:linear-gradient(160deg,#241a10,#17110b);border:2px solid #7a5a2a;border-radius:16px;padding:18px 16px 14px;box-shadow:0 10px 30px #0008,inset 0 0 40px #0006;text-align:right;overflow:hidden}
.dt-file::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent 0 27px,#ffffff08 27px 28px);pointer-events:none}
.dt-stamp{position:absolute;top:10px;left:10px;border:3px solid #d8344f;color:#d8344f;font:900 15px Changa;padding:2px 10px;border-radius:6px;transform:rotate(-8deg);letter-spacing:.06em;opacity:.85}
.dt-file h2{margin:0 0 4px;font:900 26px Changa;color:#ffd990}
.dt-meta{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 12px}.dt-meta span{background:#0007;border:1px solid #7a5a2a;color:#e8cfa0;border-radius:20px;padding:2px 10px;font:700 12px Cairo}
.dt-p{margin:0 0 12px;line-height:2;font-size:16px;color:#f1e6d0}
.dt-p.new{animation:dtIn .6s ease both}
@keyframes dtIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.dt-vic{margin-top:6px;background:#2a0f16;border:2px dashed #d8344f;border-radius:12px;padding:10px 12px;color:#ffd0d8}.dt-vic b{color:#ff8da1}
.dt-card{border-radius:16px;padding:16px;text-align:right;border:2px solid;position:relative;animation:dtIn .4s ease both}
.dt-card.ok{background:linear-gradient(160deg,#10281f,#0d1b2a);border-color:#2ee59d}
.dt-card.bad{background:linear-gradient(160deg,#35101a,#1c0d1f);border-color:#ff3355;box-shadow:0 0 24px #ff335566}
.dt-ct{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px}.dt-ct small{opacity:.7}
.dt-tag{font:900 14px Changa;padding:3px 12px;border-radius:20px;background:#0007}
.dt-card h3{margin:2px 0 4px;font:900 26px Changa}
.dt-rel{color:#ffd24a;font:800 14px Cairo;margin-bottom:8px}
.dt-card p{margin:0 0 9px;line-height:1.9}.dt-card p.sec{background:#0006;border-radius:10px;padding:8px 10px;border-inline-start:4px solid #ffb400}
.dt-ring{position:relative;width:min(100%,380px);aspect-ratio:1;margin:8px auto 12px}
.dt-ring::before{content:'';position:absolute;inset:16%;border-radius:50%;border:2px dashed #ffffff22;background:radial-gradient(circle,#2a1d10aa,#0000 70%)}
.dt-mid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;width:42%;font:800 13px Cairo;color:#ffd990;line-height:1.5}.dt-mid i{display:block;font-style:normal;font-size:34px}
.dt-seat{position:absolute;transform:translate(-50%,-50%);width:78px;text-align:center;background:none;border:0;color:inherit;padding:2px;font:inherit;cursor:default;transition:transform .2s,filter .3s}
.dt-seat .dt-av{display:block;width:46px;height:46px;border-radius:50%;overflow:hidden;margin:0 auto 2px;border:3px solid #5a4630;background:#1b1420;transition:border-color .2s,box-shadow .2s}
.dt-seat .dt-av .aimg,.dt-seat .dt-av img{width:100%;height:100%;object-fit:cover;display:block}
.dt-seat b{display:block;font:800 11.5px Cairo;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dt-seat small{display:block;font:700 10.5px Cairo;color:#ffd24a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:14px}
.dt-seat.me .dt-av{border-color:#4aa3ff}
.dt-seat.cur{transform:translate(-50%,-50%) scale(1.15);z-index:2}.dt-seat.cur .dt-av{border-color:#ffb400;box-shadow:0 0 0 4px #ffb40044,0 0 22px #ffb400;animation:dtPulse 1.2s infinite}
@keyframes dtPulse{50%{box-shadow:0 0 0 8px #ffb40022,0 0 30px #ffb400}}
.dt-seat.out{filter:grayscale(1) brightness(.6)}.dt-seat.out::after{content:'✖';position:absolute;top:8px;left:50%;transform:translateX(-50%);font-size:26px;color:#ff3355;text-shadow:0 0 6px #000}
.dt-seat.clk{cursor:pointer}.dt-seat.clk:hover .dt-av{border-color:#ff8da1}.dt-seat.sel .dt-av{border-color:#ff3355;box-shadow:0 0 18px #ff3355}
.dt-seat .dt-ok{position:absolute;top:0;inset-inline-end:8px;background:#2ee59d;color:#052;border-radius:50%;width:18px;height:18px;font:900 12px/18px Cairo}
.dt-clue{background:linear-gradient(160deg,#16213a,#101528);border:2px solid #4aa3ff;border-radius:14px;padding:14px;text-align:right;animation:dtIn .5s ease both}
.dt-clue .n{display:inline-block;background:#4aa3ff;color:#031;font:900 13px Changa;border-radius:20px;padding:1px 12px;margin-bottom:4px}
.dt-clue h3{margin:2px 0 8px;font:900 20px Changa;color:#bfe0ff}.dt-clue p{margin:0 0 8px;line-height:1.9}.dt-clue ul{margin:0 0 8px;padding-inline-start:20px;line-height:1.9}
.dt details.dt-h{background:#0e1230;border:1px solid #2e3a7a;border-radius:12px;padding:8px 12px;margin-top:10px;text-align:right}.dt details.dt-h summary{cursor:pointer;font:800 14px Cairo}
.dt .dt-nar{border-color:#b07cff;background:#170f30}
.dt .dt-nar table{width:100%;border-collapse:collapse;margin-top:6px;font-size:13px}.dt .dt-nar td{padding:4px 6px;border-bottom:1px solid #ffffff14}
.dt .tag{display:inline-block;border-radius:12px;padding:0 8px;font:800 11px Cairo}.dt .tag.c{background:#7a1228;color:#ffd0d8}.dt .tag.i{background:#12402f;color:#bfffe2}
.dt-bar{display:flex;align-items:center;gap:8px;margin:5px 0}.dt-bar .aimg,.dt-bar img{width:22px;height:22px;border-radius:50%;object-fit:cover;vertical-align:middle;display:inline-block}.dt-bar .nm{flex:0 0 38%;text-align:right;font-size:13px}.dt-bar .b{flex:1;height:12px;border-radius:8px;background:#1b2260;overflow:hidden}.dt-bar .b i{display:block;height:100%;background:linear-gradient(90deg,#ff3355,#ff8da1);transition:width .6s}
.dt-reveal{margin:10px 0;padding:14px;border-radius:14px;text-align:center;animation:dtIn .5s ease both}.dt-reveal.bad{background:#35101a;border:2px solid #ff3355}.dt-reveal.ok{background:#10281f;border:2px solid #2ee59d}.dt-reveal.nt{background:#1b1f40;border:2px solid #5a64b8}
.dt-reveal .pa{width:72px;height:72px;margin:0 auto 6px;border-radius:50%;overflow:hidden;border:3px solid #fff3}.dt-reveal .pa .aimg,.dt-reveal .pa img{width:100%;height:100%;object-fit:cover}
.dt-end h3{font:900 18px Changa;color:#ffd990;margin:14px 0 6px}.dt-end p{line-height:2;margin:0 0 8px;text-align:right}.dt-end ul{text-align:right;line-height:2;margin:0 0 8px;padding-inline-start:22px}
.dt-end .cu{display:flex;gap:12px;align-items:center;justify-content:center;background:#35101a;border:2px solid #ff3355;border-radius:14px;padding:12px;margin:10px 0}.dt-end .cu .pa{width:64px;height:64px;border-radius:50%;overflow:hidden;flex:none}.dt-end .cu .pa .aimg,.dt-end .cu .pa img{width:100%;height:100%;object-fit:cover}
.dt-who{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:6px 0}@media(max-width:420px){.dt-who{grid-template-columns:1fr}}
.dt-who div{background:#0e1230;border:1px solid #2e3a7a;border-radius:10px;padding:6px 8px;text-align:right;font-size:13px}.dt-who .aimg,.dt-who img{width:24px;height:24px;border-radius:50%;object-fit:cover;vertical-align:middle;display:inline-block}.dt-who div.c{border-color:#ff3355;background:#2a0f16}
.dt-ghost{background:#2a3050;color:#c9d6ff;border-radius:12px;padding:6px 12px;font:800 13px Cairo;text-align:center;margin-bottom:8px}
`;document.head.appendChild(s)}

/* ---------- أدوات ---------- */
const ROW=(r,u)=>{const p=r.players[u];return p?`<span class="chip">${AVH(p.avatar,p.fr)} ${esc(p.name)}</span>`:''};
const fmt=t=>{const L=String(t).split('\n'),o=[];let ul=false;
  L.forEach(l=>{const m=/^\s*-\s+(.*)/.exec(l);if(m){if(!ul){o.push('<ul>');ul=true}o.push('<li>'+esc(m[1])+'</li>')}else{if(ul){o.push('</ul>');ul=false}if(l.trim())o.push('<p>'+esc(l)+'</p>')}});
  if(ul)o.push('</ul>');return o.join('')};
const readMs=t=>Math.max(6000,Math.min(22000,String(t).length*62));
const alive=r=>{const st=r.state;return st.order.filter(u=>r.players[u]&&!st.out.includes(u))};
const present=r=>r.state.order.filter(u=>r.players[u]);
const culUid=r=>{const st=r.state,c=caseOf(st);return Object.keys(st.asg).find(u=>c.chars[st.asg[u]].cul)};
const chOf=(r,u)=>{const st=r.state,c=caseOf(st);return st.asg[u]==null?null:c.chars[st.asg[u]]};
const ctl=r=>r.state.nar||r.host;
const isCtl=r=>ctx.me()===ctl(r);
const total=c=>c.story.length+1;
let showUntil=0;
const CR=()=>ctx.CR;

/* ---------- تسجيل اللعبة ---------- */
Object.assign(G.det,{
  lobby:r=>optRow(r,'dnar','🎙 المقدّم',[['auto','تلقائي (السيستم)'],['host','الهوست مقدّم (5+ لاعبين)']])
    +optRow(r,'dcase','📁 القضية',[['rnd','عشوائية'],...TITLES.map((t,i)=>[String(i+1),t])])
    +optRow(r,'dtm','🎤 وقت عرض كل لاعب',[['45','45 ث'],['30','30 ث'],['60','دقيقة'],['90','90 ث']])
    +optRow(r,'dvt','🗳 وقت التصويت',[['45','45 ث'],['30','30 ث'],['60','دقيقة']])+localBox(r)+pvBox(r),
  async start(r){
    const D=await loadCases();
    const sel=opt(r,'dcase','rnd'),c=(sel!=='rnd'&&D.find(x=>String(x.id)===sel))||pick(D);
    const ids=r.playerIds.filter(u=>r.players[u]);let nar='';
    if(!r.local&&(opt(r,'dnar','auto')==='host'||ids.length>8)){
      if(ids.length>=PMIN+1)nar=r.host;else toast('المقدّم محتاج 5 لاعبين على الأقل — اتحوّلت لمقدّم تلقائي','bad')}
    const pl=ids.filter(u=>u!==nar).slice(0,8),k=pl.length,idx=shuffle([...Array(k).keys()]),asg={};
    pl.forEach((u,i)=>asg[u]=idx[i]);
    const now=Date.now();
    return{v:now,cs:c.id,ph:'intro',nar,order:shuffle(pl),asg,pi:1,pAt:now,tEnd:0,rd:0,ti:0,rdy:{},votes:{},out:[],sh:{},hits:{},res:null,win:'',
      tm:+opt(r,'dtm','45'),vt:+opt(r,'dvt','45'),lc:r.local?1:0}},
  turn(r){const st=r.state;if(st.ph!=='turn')return null;return alive(r)[st.ti]||null},
  render(r){
    const st=r.state;if(!CASES)return `<div class="card center"><div class="lobi">🕵️‍♂️</div><p class="muted">بنفتح ملفات القضايا…</p></div>`;
    const c=caseOf(st);if(!c)return `<div class="card center"><p class="bad">القضية مش موجودة</p></div>`;
    const m=me(),isNar=m===st.nar,mine=chOf(r,m),out=st.out.includes(m);
    const ph={intro:'📜 ملف القضية',cards:'🪪 توزيع البطاقات',clue:'🔎 دليل جديد',turn:'🎤 الاستعراض',vote:'🗳 التصويت',res:'⚖️ النتيجة',final:'🔒 القضية اتقفلت'}[st.ph];
    const top=`<div class="tp"><span class="chip gold">${esc(c.title)}</span><span class="chip">${ph}</span>${st.rd?`<span class="chip">الدليل ${st.rd}/${c.clues.length}</span>`:''}${st.tEnd&&st.ph!=='final'?`<span class="chip gold" id="dtm">⏱ ${clk(st.tEnd-Date.now())}</span>`:''}${isNar?'<span class="chip" style="background:#b07cff;color:#10002a">🎙 إنت المقدّم</span>':''}${st.pv?'<span class="chip" style="background:#ffb400;color:#241200">🧪 معاينة</span>':''}</div>${st.pv&&r.host===me()?'<div class="center" style="margin:-4px 0 8px"><button class="btn ghost sm" data-a="detpvx">🧹 إنهاء المعاينة</button> <button class="btn ghost sm" data-a="detpvgo">🔁 إعادة بنفس الإعدادات</button></div>':''}`;
    const BN={intro:['ملف القضية','اسمع السرد كويس'],cards:['بطاقات الشخصيات','كل واحد ليه سرّ'],clue:['دليل جديد','الحقيقة بتظهر حتة حتة'],turn:['وقت الاستعراض','بعّد الشبهات عنك'],vote:['وقت التصويت','مين المجرم؟'],res:['قرار المحققين','النتيجة'],final:['القضية اتقفلت','الحقيقة كاملة']}[st.ph],
      bn=`<div class="dt-bn"><img src="/assets/detective/cases/${c.id}.webp" alt="" decoding="async" onerror="this.onerror=null;this.src='/assets/banners/det.webp'"><b>${BN[0]}<small>${BN[1]}</small></b></div>`;
    const ghost=out&&st.ph!=='final'?'<div class="dt-ghost">👻 اتكشفت وخرجت من التحقيق… كمّل تفرّج</div>':'';
    if(r.local&&st.ph!=='cards'&&st.ph!=='vote'){LOC.seat='';ACTAS=''}
    let b='';
    try{b=(r.local&&(st.ph==='cards'||st.ph==='vote')?()=>vLocal(r,c):{intro:()=>vIntro(r,c),cards:()=>vCards(r,c),clue:()=>vClue(r,c),turn:()=>vTurn(r,c),vote:()=>vVote(r,c),res:()=>vRes(r,c),final:()=>vFinal(r,c)}[st.ph])()}catch(e){console.error(e);b='<div class="card center"><p class="bad">حصلت مشكلة في العرض</p></div>'}
    return `<div class="dt">${bn}${top}${ghost}${b}${isNar&&st.ph!=='final'?narHTML(r,c):''}</div>`},
  tick(r){const st=r.state,now=Date.now();if(!CASES)return;const c=caseOf(st);if(!c)return;
    const t=$('#dtm');if(t&&st.tEnd)t.textContent='⏱ '+clk(st.tEnd-now);
    if(st.ph==='final'){if(st.pv||st.lc)return;const m=me(),cu=culUid(r),isNar=m===st.nar;if(st.asg[m]==null&&!isNar)return;
      const win=isNar?false:((m===cu)===(st.win==='cul'));
      lock('df'+r.id+st.v,()=>{if(isNar){sfx('pop')}else if(win){confetti(40);sfx('win')}else sfx('bad');
        return finalize('d'+r.id+st.v,{xp:isNar?25:(win?(m===cu?70:45):15),win,g:'det',sc:isNar?'كمقدّم':(m===cu?'كمجرم':'كمحقق')})});return}
    if(r.host!==ctx.me())return;if(st.pv)botAct(r,c,now);dTick(r,c,now)}
});

/* ---------- المنطق (الهوست بس بيشغّله) ---------- */
function dTick(r,c,now){const st=r.state,al=alive(r);
  if(st.nar&&!r.players[st.nar])return lock('dn'+st.v,()=>upd({'state.nar':''}));
  if(st.ph!=='final'){const cu=culUid(r);if(cu&&!r.players[cu])return lock('dcl'+st.v,()=>endGame(r,'inn'))}
  if(st.ph==='intro'){const items=[...c.story,'x'],cur=items[st.pi-1],dur=readMs(cur)*(st.nar?2.5:1);if(now>st.pAt+dur)lock(`di${st.v}.${st.pi}`,()=>introNext(r,c))}
  else if(st.ph==='cards'){const pr=present(r);if(pr.length&&pr.every(u=>st.rdy[u])||now>st.tEnd)lock('dc'+st.v,()=>startRound(r,1))}
  else if(st.ph==='clue'){if(now>st.tEnd)lock(`dk${st.v}.${st.rd}`,()=>startTurns(r))}
  else if(st.ph==='turn'){if(now>st.tEnd||!al[st.ti])lock(`dt${st.v}.${st.rd}.${st.ti}`,()=>nextTurn(r))}
  else if(st.ph==='vote'){if(al.every(u=>st.votes[u])||now>st.tEnd)lock(`dv${st.v}.${st.rd}`,()=>tally(r,c))}
  else if(st.ph==='res'){if(now>st.tEnd)lock(`dr${st.v}.${st.rd}`,()=>afterRes(r,c))}}
function introNext(r,c){const st=r.state,now=Date.now();
  if(st.pi>=total(c))return upd({'state.ph':'cards','state.tEnd':now+150000,'state.pAt':now});
  return upd({'state.pi':st.pi+1,'state.pAt':now})}
function startRound(r,k){const st=r.state;
  return upd({'state.ph':'clue','state.rd':k,'state.ti':0,'state.votes':{},'state.res':null,'state.tEnd':Date.now()+(st.nar?80000:22000)})}
function startTurns(r){const st=r.state,al=alive(r),o={'state.ph':'turn','state.ti':0,'state.tEnd':Date.now()+st.tm*1000};
  if(al[0])o[`state.sh.${al[0]}`]=true;return upd(o)}
function nextTurn(r){const st=r.state,al=alive(r),ni=st.ti+1,now=Date.now();
  if(ni>=al.length)return upd({'state.ph':'vote','state.ti':ni,'state.tEnd':now+st.vt*1000,'state.votes':{}});
  return upd({'state.ti':ni,'state.tEnd':now+st.tm*1000,[`state.sh.${al[ni]}`]:true})}
function tally(r,c){const st=r.state,al=alive(r),cnt={},cu=culUid(r);
  al.forEach(u=>{const v=st.votes[u];if(v&&v!=='skip'&&r.players[v])cnt[v]=(cnt[v]||0)+1});
  const a=Object.entries(cnt).sort((x,y)=>y[1]-x[1]);
  const out=a.length&&a[0][1]>=2&&!(a[1]&&a[1][1]===a[0][1])?a[0][0]:'';
  const o={'state.ph':'res','state.tEnd':Date.now()+(out?12000:8000),'state.res':{out,cnt,culp:out&&out===cu?1:0}};
  al.forEach(u=>{if(st.votes[u]===cu)o[`state.hits.${u}`]=(st.hits[u]||0)+1});
  if(out){o['state.out']=[...st.out,out];o[`state.sh.${out}`]=true}
  return upd(o)}
function afterRes(r,c){const st=r.state,res=st.res||{},al=alive(r);let win='';
  if(res.out&&res.culp)win='inn';else if(al.length<=2||st.rd>=c.clues.length)win='cul';
  return win?endGame(r,win):startRound(r,st.rd+1)}
function endGame(r,win){const st=r.state,cu=culUid(r),o={'state.ph':'final','state.win':win,'state.tEnd':0};
  st.order.forEach(u=>{if(!r.players[u])return;const h=(st.hits[u]||0)*25;let s=h;
    if(win==='inn'&&u!==cu)s+=100;if(win==='cul'&&u===cu)s+=150;if(s)o[`players.${u}.score`]=increment(s)});
  return upd(o)}

/* ---------- واجهات ---------- */
function ringHTML(r,c,o={}){const st=r.state,ord=st.order.filter(u=>r.players[u]),n=ord.length||1,m=me(),fin=st.ph==='final';
  const seats=ord.map((u,i)=>{const p=r.players[u],a=i/n*2*Math.PI,x=50+39*Math.sin(a),y=50-39*Math.cos(a),out=st.out.includes(u),ch=chOf(r,u),
    show=(st.sh[u]||out||fin)&&ch,clk=o.click&&o.click(u),
    cls=['dt-seat',u===m?'me':'',out?'out':'',o.cur===u?'cur':'',clk?'clk':'',o.sel===u?'sel':''].filter(Boolean).join(' ');
    const inner=`<span class="dt-av">${AVH(p.avatar,p.fr)}</span><b>${esc(p.name)}</b><small>${show?esc(ch.n):'؟'}</small>${o.voted&&o.voted(u)?'<span class="dt-ok">✓</span>':''}`;
    return clk?`<button class="${cls}" style="left:${x}%;top:${y}%" data-a="${o.act}" data-v="${u}">${inner}</button>`:`<div class="${cls}" style="left:${x}%;top:${y}%">${inner}</div>`}).join('');
  return `<div class="dt-ring">${seats}<div class="dt-mid"><i>${o.icon||'🔍'}</i>${o.mid||''}</div></div>`}
function cardHTML(c,x){return `<div class="dt-card ${x.cul?'bad':'ok'}"><div class="dt-ct"><span class="dt-tag">${x.cul?'🔪 المجرم':'🟢 بريء'}</span><small>بطاقة شخصيتك — سرّية</small></div>
  <h3>${esc(x.n)}</h3><div class="dt-rel">${esc(x.rl||'علاقتك بالضحية')}: ${esc(x.rel)}</div>${x.t.map(p=>`<p class="${/^سر[ّ]?ك\s*:/.test(p)?'sec':''}">${esc(p)}</p>`).join('')}
  ${x.cul?'<p style="color:#ff8da1;font-weight:800">🤫 خلّيك هادي وماتفضحش نفسك.</p>':''}</div>`}
function myCard(r,c){if(r.local)return '';const x=chOf(r,me());if(!x)return '';
  if(Date.now()<showUntil)return `<div style="margin:10px 0">${cardHTML(c,x)}<button class="btn ghost sm" style="margin-top:8px" data-a="detcard">🙈 إخفاء</button></div>`;
  return `<button class="btn gold" style="margin:10px 0" data-a="detcard"><span class="ms">badge</span> اعرض بطاقتي (بتختفي بعد 12 ثانية)</button>`}
function clueHTML(c,i){const k=c.clues[i];return `<div class="dt-clue"><span class="n">دليل #${i+1}</span><h3>${esc(k.t)}</h3>${fmt(k.x)}</div>`}
function histHTML(r,c){const st=r.state;if(st.rd<2)return '';
  return `<details class="dt-h"><summary>🗂 الأدلة السابقة (${st.rd-1})</summary>${c.clues.slice(0,st.rd-1).map((_,i)=>clueHTML(c,i)).reverse().join('<div style="height:8px"></div>')}</details>`}
const ctlBtn=(r,a,t)=>isCtl(r)?`<button class="btn ghost sm" data-a="${a}">${t}</button>`:'';
function narHTML(r,c){const st=r.state,cu=culUid(r);
  const rows=st.order.filter(u=>r.players[u]).map(u=>{const x=chOf(r,u),v=st.votes[u],out=st.out.includes(u);
    return `<tr><td>${esc(r.players[u].name)}${out?' ❌':''}</td><td>${esc(x.n)}</td><td><span class="tag ${x.cul?'c':'i'}">${x.cul?'المجرم':'بريء'}</span></td><td>${st.ph==='vote'||st.ph==='res'?(v?(v==='skip'?'امتنع':esc(r.players[v]?r.players[v].name:'؟')):'—'):''}</td></tr>`}).join('');
  return `<details class="dt-h dt-nar" ${st.ph==='cards'?'open':''}><summary>🎙 ملف المقدّم (سرّي)</summary><p class="muted" style="margin:6px 0">المجرم: <b class="bad">${esc(r.players[cu]?r.players[cu].name:'—')} — ${esc(chOf(r,cu).n)}</b></p>
  <table><tr><th>اللاعب</th><th>الشخصية</th><th>الحقيقة</th><th>${st.ph==='vote'||st.ph==='res'?'صوّت لـ':''}</th></tr>${rows}</table></details>`}

function vIntro(r,c){const st=r.state,vis=c.story.slice(0,st.pi),hasV=st.pi>c.story.length,last=st.pi;
  const paras=vis.map((p,i)=>`<p class="dt-p ${i===last-1?'new':''}">${esc(p)}</p>`).join('');
  const vic=hasV&&c.vv?`<div class="dt-vic"><b>${esc(c.vl)}:</b> ${esc(c.vv)}</div>`:'';
  return `<div class="dt-file"><span class="dt-stamp">سرّي للغاية</span><h2>📁 ${esc(c.title)}</h2><div class="dt-meta"><span>🧩 ${esc(c.kind)}</span><span>📍 ${esc(c.place)}</span><span>⚡ ${esc(c.diff)}</span></div>${paras}${vic}</div>
  <p class="muted center" style="margin:8px 0">${st.nar?(isCtl(r)?'🎙 اقرا الملف بصوت عالي وإنت بتتحكّم في السرد':'🎙 المقدّم بيسرد القضية…'):'الملف بيتسرد تلقائي — اقرا وركّز'}</p>
  ${isCtl(r)?`<div class="center"><button class="btn gold" data-a="detnext">${st.pi>=total(c)?'✅ ابدأ توزيع البطاقات':'التالي ▶'}</button></div>`:''}`}
function vCards(r,c){const st=r.state,pr=present(r),n=pr.filter(u=>st.rdy[u]).length,m=me(),mine=chOf(r,m);
  return `<div class="card center"><h2 class="ch">🪪 بطاقات الشخصيات</h2><p class="muted">كل لاعب بيفتح بطاقته لوحده ويقراها كويس — إنت بتمثّل شخصية جوه القضية. مابتقولش لحد إنت بريء ولا مجرم!</p>
  ${mine?myCard(r,c):`<p class="muted">${m===st.nar?'إنت المقدّم — مفيش بطاقة ليك. راقب الجاهزين.':'إنت متفرج للجولة دي'}</p>`}
  ${mine?`<button class="btn ${st.rdy[m]?'ghost':'gold lg'}" data-a="detrdy" ${st.rdy[m]?'disabled':''}>${st.rdy[m]?'✅ استلمت — مستني الباقي':'✅ استلمت بطاقتي'}</button>`:''}
  <p style="margin-top:10px"><span class="chip gold">جاهزين ${n}/${pr.length}</span></p>
  ${isCtl(r)?`<button class="btn ghost sm" data-a="detnext">⏭ ابدأ التحقيق دلوقتي</button>`:''}</div>`}
function vClue(r,c){const st=r.state;
  return `${ringHTML(r,c,{icon:'🔎',mid:'دليل جديد'})}${clueHTML(c,st.rd-1)}${histHTML(r,c)}${myCard(r,c)}
  <p class="muted center" style="margin:8px 0">${st.nar?'🎙 المقدّم بيقرا الدليل…':'اقروا الدليل كويس — الاستعراض هيبدأ'}</p><div class="center">${ctlBtn(r,'detnext','▶ ابدأ الاستعراض')}</div>`}
function vTurn(r,c){const st=r.state,al=alive(r),cur=al[st.ti],m=me(),x=cur?chOf(r,cur):null;
  const cp=r.players[cur];
  return `${ringHTML(r,c,{cur,icon:'🎤',mid:cp?esc(cp.name):''})}
  <div class="card center"><h3 class="ch">🎤 دور ${cp?esc(cp.name):''}${x?` — <span class="gold">${esc(x.n)}</span>`:''}</h3>
  <p class="muted">${cur===m||r.local?'عرّف بنفسك واسمك في القضية وإنت مين وعلاقتك إيه… وأبعد الشبهات عنك بأي طريقة! (من غير ما تقول بريء ولا مجرم)':'اسمع كويس… واحتفظ بملاحظاتك على التناقضات'}</p>
  ${r.local?ctlBtn(r,'detnext','✅ خلّص كلامه — اللي بعده').replace('btn ghost','btn gold'):cur===m?'<button class="btn gold" data-a="detdone">✅ خلصت كلامي</button>':ctlBtn(r,'detnext','⏭ التالي')}</div>
  <details class="dt-h" open><summary>🔎 الدليل الحالي: ${esc(c.clues[st.rd-1].t)}</summary>${clueHTML(c,st.rd-1)}</details>${histHTML(r,c)}${myCard(r,c)}`}
function vVote(r,c){const st=r.state,al=alive(r),m=me(),can=al.includes(m),mv=st.votes[m],nv=al.filter(u=>st.votes[u]).length;
  return `${ringHTML(r,c,{icon:'🗳',mid:`${nv}/${al.length}`,click:u=>can&&u!==m&&al.includes(u)&&!mv,act:'detvote',sel:mv&&mv!=='skip'?mv:'',voted:u=>!!st.votes[u]})}
  <div class="card center"><h3 class="ch">🗳 مين المجرم برأيك؟</h3>
  <p class="muted">${can?(mv?`صوتك اتسجّل ${mv==='skip'?'(امتنعت)':'على '+esc(r.players[mv]?r.players[mv].name:'')} — مستني الباقي (${nv}/${al.length})`:'اضغط على اللي شاكك فيه في الدايرة — تصويتك سرّي ومحدش هيعرفه'):'👻 خرجت من التحقيق — بتتفرج'}</p>
  ${can&&!mv?'<button class="btn ghost sm" data-a="detvote" data-v="skip">🤐 امتنع عن التصويت</button>':''}${ctlBtn(r,'detnext','⏭ إنهاء التصويت')}</div>
  <details class="dt-h"><summary>🔎 راجع الدليل: ${esc(c.clues[st.rd-1].t)}</summary>${clueHTML(c,st.rd-1)}</details>${myCard(r,c)}`}
function vRes(r,c){const st=r.state,res=st.res||{},cnt=res.cnt||{},mx=Math.max(1,...Object.values(cnt),1),out=res.out,op=out&&r.players[out];
  const bars=st.order.filter(u=>r.players[u]&&(cnt[u]||0)>0).sort((a,b)=>(cnt[b]||0)-(cnt[a]||0)).map(u=>`<div class="dt-bar"><span class="nm">${AVH(r.players[u].avatar,r.players[u].fr)} ${esc(r.players[u].name)}</span><div class="b"><i style="width:${(cnt[u]||0)/mx*100}%"></i></div><b>${cnt[u]}</b></div>`).join('')||'<p class="muted">محدش خد أصوات</p>';
  let rv;
  if(op){const x=chOf(r,out);rv=`<div class="dt-reveal ${res.culp?'ok':'bad'}"><div class="pa">${AVH(op.avatar,op.fr)}</div><h3 class="ch">${esc(op.name)} — ${esc(x.n)}</h3>${res.culp?'<p class="ok" style="font:900 20px Changa">🎉 كان هو المجرم! الأبرياء كسبوا</p>':'<p style="font:900 18px Changa;color:#ff8da1">😔 كان بريء… التحقيق بيكمّل والمجرم لسه وسطكم!</p>'}</div>`}
  else rv=`<div class="dt-reveal nt"><h3 class="ch">⚖️ الأصوات اتشتّتت</h3><p class="muted">محدش خد أغلبية كفاية — ما خرجش حد، والشك بيزيد…</p></div>`;
  return `${ringHTML(r,c,{icon:'⚖️',mid:'النتيجة'})}<div class="card center">${rv}<div style="margin:8px 0">${bars}</div>${ctlBtn(r,'detnext','⏭ كمّل')}</div>`}
function vFinal(r,c){const st=r.state,cu=culUid(r),cp=r.players[cu],x=c.chars[c.cul],inn=st.win==='inn',m=me();
  const heads=new Set(c.end.map((p,i)=>/[؟:]$/.test(p)&&p.length<60?i:-1).filter(i=>i>=0));
  const body=c.end.map((p,i)=>heads.has(i)?`<h3>${esc(p)}</h3>`:fmt(p)).join('');
  const why=st.win==='inn'?(culUid(r)&&st.out.includes(cu)?'المحققين مسكوا المجرم!':'المجرم خرج من اللعبة'):'المجرم عدّى من التحقيق وفلت!';
  const who=st.order.filter(u=>r.players[u]).map(u=>{const ch=chOf(r,u);return `<div class="${ch.cul?'c':''}">${AVH(r.players[u].avatar,r.players[u].fr)} <b>${esc(r.players[u].name)}</b> — ${esc(ch.n)} ${ch.cul?'🔪':''}</div>`}).join('');
  return `<div class="card center dt-end"><h2 class="ch">${inn?'🎉 المحققين كسبوا!':'🔪 المجرم كسب!'}</h2><p class="muted" style="text-align:center">${why}</p>
  <div class="cu"><span class="pa">${cp?AVH(cp.avatar,cp.fr):''}</span><div style="text-align:right"><small class="muted">المجرم كان</small><div style="font:900 22px Changa">${esc(x.n)}</div><div class="muted">${cp?esc(cp.name):'(خرج من الغرفة)'}</div></div></div>
  <div class="dt-file" style="margin-top:10px"><span class="dt-stamp" style="color:#2ee59d;border-color:#2ee59d">القضية اتقفلت</span><h2>📂 التحقيق النهائي</h2>${body}</div>
  <h3>🎭 مين لعب إيه؟</h3><div class="dt-who">${who}</div>
  ${r.host===m&&st.pv?'<p class="muted">🧪 ده وضع المعاينة — استخدم الأزرار اللي فوق</p>':r.host===m?'<div class="row" style="justify-content:center;margin-top:12px"><button class="btn gold" data-a="detnew">🔄 قضية جديدة</button><button class="btn ghost" data-a="tolobby">↩ لوبي</button></div>':'<p class="muted">مستني الهوست…</p>'}</div>`}


/* ---------- معاينة الأدمن: لاعبين وهميين بيتصرفوا لوحدهم ---------- */
const PVA={n:5,ph:'clue',role:'inn',rd:1,case:'rnd'};
const PHN=[['intro','📜 الملف'],['cards','🪪 البطاقات'],['clue','🔎 دليل'],['turn','🎤 استعراض'],['vote','🗳 تصويت'],['res','⚖️ نتيجة'],['final','🔒 خاتمة']];
const BOTN=['ليلى','عمر','سلمى','كريم','هنا','يوسف','منى','ياسر'];
const pvBtn=(k,v,t)=>`<button class="rs-b${String(PVA[k])===String(v)?' on':''}" data-a="detpv" data-k="${k}" data-v="${v}">${t}</button>`;
/* ---------- لعب محلي: لاعبين حقيقيين على نفس الجهاز ---------- */
const LAV=['🙂','😎','🤠','🦊','🐼','🦁','🐯','🐸'];
function localBox(r){if(!r.local)return '';const host=r.host===ctx.me(),ids=r.playerIds.filter(u=>r.players[u]);
  return `<div class="rs wide" style="border:2px solid #7a4cff"><div class="rs-t"><span class="rs-i">👥</span><div class="rs-n"><b>اللاعبين على الجهاز ده</b><small>لعب محلي: كل واحد بيستلم الموبايل بالدور ويشوف بطاقته ويصوّت لوحده — من غير XP</small></div></div>
  <div class="dt-lp">${ids.map(u=>`<span class="chip">${AVH(r.players[u].avatar,r.players[u].fr)} ${esc(r.players[u].name)}${host&&r.players[u].loc?` <button class="dt-x" data-a="detldel" data-v="${u}" aria-label="شيل">✕</button>`:''}</span>`).join('')}</div>
  ${host&&ids.length<8?`<div class="row" style="margin:8px 0"><input id="dtln" maxlength="14" placeholder="اسم لاعب جديد" data-enter="detladd"><button class="btn" data-a="detladd">➕ ضيف</button></div>`:''}
  <div class="muted small">من 4 لـ 8 لاعبين — ${ids.length} دلوقتي</div></div>`}
function vLocal(r,c){const st=r.state,cards=st.ph==='cards',pool=cards?present(r):alive(r),pend=pool.filter(u=>cards?!st.rdy[u]:!st.votes[u]);
  if(LOC.seat&&r.players[LOC.seat]&&pend.includes(LOC.seat)){ACTAS=LOC.seat;const m=LOC.seat;
    if(cards){const x=chOf(r,m);return `<div class="card center"><h2 class="ch">🪪 بطاقة ${esc(r.players[m].name)}</h2><p class="muted">اقراها لوحدك وماتورّيهاش لحد!</p>${x?cardHTML(c,x):''}<button class="btn gold lg" data-a="detlrdy" style="margin-top:10px">✅ استلمت — سلّم الموبايل</button></div>`}
    return `${vVote(r,c)}<div class="center"><button class="btn ghost sm" data-a="detlback">↩ مش أنا</button></div>`}
  ACTAS='';LOC.seat='';const done=pool.length-pend.length;
  return `<div class="card center"><h2 class="ch">${cards?'🪪 توزيع البطاقات':'🗳 التصويت السرّي'}</h2><p class="muted">${cards?'كل لاعب يدوس على اسمه ويشوف بطاقته لوحده':'كل لاعب يدوس على اسمه ويصوّت لوحده — سلّموا الموبايل بالدور'}</p>
  <div class="dt-lseats">${pend.map(u=>`<button class="btn" data-a="detlseat" data-v="${u}">${AVH(r.players[u].avatar,r.players[u].fr)} ${esc(r.players[u].name)}</button>`).join('')||'<p class="ok" style="font-weight:800">✅ الكل خلّص</p>'}</div>
  <p style="margin-top:10px"><span class="chip gold">${done}/${pool.length}</span></p>${isCtl(r)?`<button class="btn ghost sm" data-a="detnext">${cards?'⏭ ابدأ التحقيق دلوقتي':'⏭ إنهاء التصويت'}</button>`:''}</div>`}
function pvBox(r){if(!ctx.S||!ctx.S.admin)return '';
  const real=r.playerIds.filter(u=>r.players[u]&&!r.players[u].bot).length,bots=r.playerIds.filter(u=>r.players[u]&&r.players[u].bot).length,ok=r.host===me()&&real<=1;
  return `<div class="rs wide" style="border:2px dashed #ffb400"><div class="rs-t"><span class="rs-i">🧪</span><div class="rs-n"><b>معاينة الأدمن</b><small>جرّب أي مرحلة مع لاعبين وهميين — من غير XP ولا تأثير</small></div></div>
  ${ok?`<div class="muted small">عدد اللاعبين (مع إنت)</div><div class="rs-o">${[4,5,6,8].map(n=>pvBtn('n',n,n)).join('')}</div>
  <div class="muted small">المرحلة</div><div class="rs-o sc">${PHN.map(([k,t])=>pvBtn('ph',k,t)).join('')}</div>
  <div class="muted small">رقم الجولة (الأدلة السابقة + لاعبين خارجين)</div><div class="rs-o">${[1,3,5].map(n=>pvBtn('rd',n,n)).join('')}</div>
  <div class="muted small">دورك</div><div class="rs-o">${pvBtn('role','inn','🟢 بريء')}${pvBtn('role','cul','🔪 المجرم')}${pvBtn('role','nar','🎙 مقدّم')}</div>
  <div class="muted small">القضية</div><div class="rs-o sc">${pvBtn('case','rnd','عشوائية')}${TITLES.map((t,i)=>pvBtn('case',i+1,t)).join('')}</div>
  <button class="btn gold" data-a="detpvgo" style="margin-top:4px">▶ ابدأ المعاينة</button>`:'<div class="muted small">⚠️ المعاينة بتشتغل لما تكون لوحدك في الغرفة وإنت الهوست.</div>'}
  ${bots?`<button class="btn ghost sm" data-a="detpvx">🧹 شيل الوهميين (${bots})</button>`:''}</div>`}
async function pvStart(){const r=CR();if(!ctx.S.admin||r.host!==me())return;
  const PV=PVA;
  const real=r.playerIds.filter(u=>r.players[u]&&!r.players[u].bot);if(real.length>1)return toast('المعاينة بتشتغل لما تكون لوحدك في الغرفة','bad');
  const D=await loadCases(),c=PV.case!=='rnd'&&D.find(x=>String(x.id)===String(PV.case))||pick(D),m=me(),av=(r.players[m]||{}).avatar||'';
  const nb=PV.role==='nar'?PV.n:PV.n-1,bots=Array.from({length:Math.min(8,nb)},(_,i)=>'bot'+(i+1));
  const o={},pl={...r.players};Object.keys(pl).forEach(u=>{if(pl[u].bot){o['players.'+u]=ctx.deleteField();delete pl[u]}});
  bots.forEach((b,i)=>{const v={name:'🤖 '+BOTN[i],avatar:av,fr:'',score:0,bot:1};pl[b]=v;o['players.'+b]=v});
  const nar=PV.role==='nar'?m:'',chars=PV.role==='nar'?bots:[m,...bots],k=chars.length,idx=shuffle([...Array(k).keys()]),asg={};
  chars.forEach((u,i)=>asg[u]=idx[i]);
  const cu=chars.find(u=>c.chars[asg[u]].cul);
  if(PV.role!=='nar'){const want=PV.role==='cul';if((cu===m)!==want){const oth=want?cu:chars.find(u=>u!==m);const t=asg[m];asg[m]=asg[oth];asg[oth]=t}}
  const cul=chars.find(u=>c.chars[asg[u]].cul),now=Date.now(),ph=PV.ph,rd=ph==='intro'||ph==='cards'?0:Math.max(1,Math.min(+PV.rd||1,c.clues.length));
  const order=shuffle([...chars]),out=[],sh={};
  if(rd>1){const pool=shuffle(order.filter(u=>u!==m&&u!==cul));pool.slice(0,Math.max(0,Math.min(rd-1,order.length-3))).forEach(u=>{out.push(u);sh[u]=true})}
  const aliveL=order.filter(u=>!out.includes(u));
  const st={v:now,cs:c.id,ph,nar,order,asg,pi:ph==='intro'?1:total(c),pAt:now,tEnd:now+60000,rd,ti:0,rdy:{},votes:{},out,sh,hits:{},res:null,win:'',tm:30,vt:30,pv:1};
  if(ph==='clue')st.tEnd=now+(nar?80000:22000);
  if(ph==='turn'){st.sh[aliveL[0]]=true;st.tEnd=now+st.tm*1000}
  if(ph==='vote'){st.ti=aliveL.length;st.tEnd=now+st.vt*1000}
  if(ph==='cards')st.tEnd=now+150000
  if(ph==='res'){const cand=aliveL.filter(u=>u!==cul),vic=Math.random()<.6?cand[0]:'',cnt={};if(vic){cnt[vic]=3;if(aliveL[1])cnt[aliveL.find(u=>u!==vic)]=1;st.out=[...out,vic];st.sh[vic]=true}st.res={out:vic,cnt,culp:0}}
  if(ph==='final'){const inn=Math.random()<.5;st.win=inn?'inn':'cul';if(inn){st.out=[...out,cul];st.sh[cul]=true}order.forEach(u=>st.sh[u]=true)}
  await upd({...o,playerIds:[...real,...bots],status:'playing',state:st,'opts.chat':'off'})}
async function pvExit(){const r=CR();if(r.host!==me())return;const o={status:'lobby',state:{}},real=r.playerIds.filter(u=>r.players[u]&&!r.players[u].bot);
  Object.keys(r.players).forEach(u=>{if(r.players[u].bot)o['players.'+u]=ctx.deleteField();else o[`players.${u}.score`]=0});o.playerIds=real;await upd(o)}
/* سلوك الوهميين: الهوست بيحرّكهم */
function botAct(r,c,now){const st=r.state,al=alive(r),bots=al.filter(u=>r.players[u]&&r.players[u].bot),cu=culUid(r);
  if(st.ph==='cards'){const need=present(r).filter(u=>r.players[u].bot&&!st.rdy[u]);if(need.length&&now>st.pAt+1800)lock('dbr'+st.v,()=>{const o={};need.forEach(u=>o[`state.rdy.${u}`]=true);return upd(o)})}
  else if(st.ph==='turn'){const cur=al[st.ti];if(cur&&r.players[cur]&&r.players[cur].bot&&now>st.tEnd-st.tm*1000+5000)lock(`dt${st.v}.${st.rd}.${st.ti}`,()=>nextTurn(r))}
  else if(st.ph==='vote'){const left=bots.filter(u=>!st.votes[u]);if(left.length&&now>st.tEnd-st.vt*1000+3000)lock(`dbv${st.v}.${st.rd}`,()=>{const o={};
    left.forEach(u=>{const others=al.filter(x=>x!==u),pool=u===cu?others.filter(x=>x!==cu):others;let t;
      if(Math.random()<.12)t='skip';else if(u!==cu&&Math.random()<.35&&others.includes(cu))t=cu;else t=pool[Math.floor(Math.random()*pool.length)]||'skip';o[`state.votes.${u}`]=t});return upd(o)})}}
ACT.detpv=el=>{const k=el.dataset.k;PVA[k]=['n','rd'].includes(k)?+el.dataset.v:el.dataset.v;if(CR())paint(view())};
ACT.detpvgo=()=>pvStart();ACT.detpvx=()=>pvExit();

/* ---------- الأفعال ---------- */
ACT.detcard=()=>{showUntil=Date.now()+(Date.now()<showUntil?0:12000);if(CR())paint(view());setTimeout(()=>{if(CR()&&CR().game==='det')paint(view())},12100)};
ACT.detrdy=()=>upd({[`state.rdy.${me()}`]:true});
ACT.detlseat=el=>{LOC.seat=el.dataset.v;paint(view())};ACT.detlback=()=>{LOC.seat='';ACTAS='';paint(view())};
ACT.detlrdy=()=>{const p=ACT.detrdy();LOC.seat='';ACTAS='';return p};
ACT.detvote=el=>{const r=CR(),st=r.state;if(st.ph!=='vote'||!alive(r).includes(me())||st.votes[me()])return;sfx('pop');return upd({[`state.votes.${me()}`]:el.dataset.v})};
const _dv=ACT.detvote;ACT.detvote=el=>{const r=CR(),res=_dv(el);if(r&&r.local){LOC.seat='';ACTAS=''}return res};
ACT.detladd=()=>{const r=CR(),inp=$('#dtln'),name=((inp&&inp.value)||'').trim().slice(0,14);if(!r||!r.local||r.host!==ctx.me()||!name)return;
  const ids=r.playerIds.filter(u=>r.players[u]);if(ids.length>=8)return toast('الحد الأقصى 8 لاعبين في اللعب المحلي','bad');
  const id='l'+Math.random().toString(36).slice(2,8);if(inp)inp.value='';
  return upd({[`players.${id}`]:{name,avatar:LAV[ids.length%LAV.length],fr:'',score:0,loc:1},playerIds:[...r.playerIds,id]})};
ACT.detldel=el=>{const r=CR(),id=el.dataset.v;if(!r||!r.local||r.host!==ctx.me()||!(r.players[id]&&r.players[id].loc))return;
  return upd({[`players.${id}`]:ctx.deleteField(),playerIds:r.playerIds.filter(u=>u!==id)})};
ACT.detdone=()=>{const r=CR(),st=r.state;if(st.ph!=='turn'||alive(r)[st.ti]!==me())return;return lock(`dt${st.v}.${st.rd}.${st.ti}`,()=>nextTurn(r))};
ACT.detnext=()=>{const r=CR(),st=r.state,c=caseOf(st);if(!c||!isCtl(r))return;const k=st.v;
  if(st.ph==='intro')return lock(`di${k}.${st.pi}`,()=>introNext(r,c));
  if(st.ph==='cards')return lock('dc'+k,()=>startRound(r,1));
  if(st.ph==='clue')return lock(`dk${k}.${st.rd}`,()=>startTurns(r));
  if(st.ph==='turn')return lock(`dt${k}.${st.rd}.${st.ti}`,()=>nextTurn(r));
  if(st.ph==='vote')return lock(`dv${k}.${st.rd}`,()=>tally(r,c));
  if(st.ph==='res')return lock(`dr${k}.${st.rd}`,()=>afterRes(r,c))};
ACT.detnew=async()=>{const r=CR(),o=ctx.promoteSpecs(r,{});const rr=o.playerIds?{...r,playerIds:o.playerIds}:r;
  const st=await G.det.start(rr);const u={...o,state:st};r.playerIds.forEach(x=>u[`players.${x}.score`]=0);return upd(u)};
}
