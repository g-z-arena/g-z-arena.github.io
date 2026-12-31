/* GZ Arena — هروب الظل: لعبة باركور جانبية (6 مراحل) — جري تلقائي، قفز مزدوج، انزلاق، تسلّق حيطان، تعلّق بالحواف وتأرجح، وقوات الأمن ورا ضهرك.
   كل الرسم بالكود (من غير صور). المراحل متولّدة من seed ثابت لكل مرحلة، فهي نفسها دايمًا. */
import '/js/fullscreen.js?v=1';
export function install(ctx){
const {S,$,toast,finalize,best,listen}=ctx;
let W=640,SX=190,K=1;const H=320,GR=1700,VJ=560,VJ2=480,GMAX=260;
const LV=[
 {n:'أسطح الفجر',th:{sky:['#2b1f66','#f08a5d'],far:'#3d2a78',mid:'#1f1448',win:'#ffd36b',ink:'#0f0928',acc:'#ffc83d',sun:1},len:4200,v0:210,v1:262,gap:[70,140],dn:.45},
 {n:'ليل النيون',th:{sky:['#030b2e','#0b4a7a'],far:'#0a2a63',mid:'#061a45',win:'#5be7ff',ink:'#02061c',acc:'#5be7ff',moon:1},len:5200,v0:225,v1:280,gap:[80,160],dn:.55},
 {n:'ممرات المكاتب',th:{sky:['#e8c79a','#c98a4b'],far:'#b9824a',mid:'#8e5b2e',win:'#fff3d0',ink:'#1a0f08',acc:'#ff9d2e',inner:1},len:5600,v0:235,v1:292,gap:[80,170],dn:.6},
 {n:'المصنع',th:{sky:['#10262c','#3a2a1c'],far:'#1d3a40',mid:'#13262c',win:'#ff8a3d',ink:'#07110f',acc:'#ff8a3d',pipes:1},len:6200,v0:245,v1:305,gap:[90,185],dn:.68},
 {n:'نفق المترو',th:{sky:['#15122e','#2d2457'],far:'#241d4a',mid:'#171234',win:'#b88aff',ink:'#07051a',acc:'#b88aff',inner:1,arch:1},len:6800,v0:255,v1:318,gap:[100,200],dn:.76},
 {n:'برج القيادة',th:{sky:['#2a0714','#5b1030'],far:'#4a1030',mid:'#2d0a22',win:'#ff4d6d',ink:'#10030a',acc:'#ff4d6d',sun:1,red:1},len:7600,v0:265,v1:335,gap:[110,225],dn:.85}
];
const IC={ju:'<svg viewBox="0 0 48 48"><path d="M10 28l14-14 14 14M10 41l14-14 14 14" fill="none" stroke="#ffc83d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>',sl:'<svg viewBox="0 0 48 48"><path d="M10 12l14 14 14-14" fill="none" stroke="#ffc83d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 39h30" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>',gr:'<svg viewBox="0 0 48 48"><path d="M7 11h34" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M15 11v14a9 9 0 0 0 18 0V11" fill="none" stroke="#ffc83d" stroke-width="6" stroke-linecap="round"/></svg>'};
const mulb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const PK='gz_run_p';
const ld=()=>{try{const o=JSON.parse(localStorage.getItem(PK)||'{}');return{un:Math.max(1,Math.min(6,o.un||1)),st:o.st||{},sc:o.sc||{}}}catch{return{un:1,st:{},sc:{}}}};
const sv=o=>{try{localStorage.setItem(PK,JSON.stringify(o))}catch{}};

/* ---------- توليد المرحلة ---------- */
function gen(li){
  const L=LV[li],r=mulb(li*7919+13),P=[],B=[],O=[],R=[],K=[],C=[];
  let x=0,y=236,last=-999;
  P.push({x:-400,y,w:1000,k:'g'});x=600;
  const chip=(cx,cy)=>C.push({x:cx,y:cy,on:1});
  const lvf=li/5;
  while(x<L.len){
    const gap=Math.round(L.gap[0]+(L.gap[1]-L.gap[0])*r()*(.45+.55*lvf+.15));
    let ny=y+Math.round((r()-.5)*(60+lvf*30));ny=Math.max(180,Math.min(272,ny));if(ny<y-52)ny=y-52;
    const w=Math.round(320+r()*260-lvf*30),px=x+gap;
    if(gap>=150&&r()<.6){B.push({x1:x+10,x2:px-10,y:Math.min(y,ny)-86});for(let i=0;i<5;i++)chip(x+gap*(i+.5)/5,Math.min(y,ny)-130+Math.abs(i-2)*6)}
    else if(gap>90&&r()<.7)for(let i=0;i<4;i++)chip(x+10+gap*i/3,Math.min(y,ny)-70-Math.sin(i/3*Math.PI)*50);
    P.push({x:px,y:ny,w,k:'g'});
    /* عقبات على المنصة */
    let ox=px+130;const end=px+w-90;
    while(ox<end){
      if(r()>L.dn){ox+=120;continue}
      const t=r(),mx=Math.min(5,2+li);let kind;
      if(li===0)kind=t<.35?'c':t<.6?'b':t<.8?'w':'s';
      else kind=t<.2?'c':t<.38?'b':t<.58?'w':t<.78?'s':'r';
      if(kind==='c'){P.push({x:ox,y:ny-26,w:26,k:'c',h:26});for(let i=0;i<3;i++)chip(ox-24+i*24,ny-62-(i===1?14:0));ox+=150}
      else if(kind==='b'){O.push({x:ox,w:44,y1:ny-66,y2:ny-26});chip(ox+22,ny-12);chip(ox+4,ny-12);chip(ox+40,ny-12);ox+=170}
      else if(kind==='w'){const h=72+Math.round(r()*(48+lvf*20));if(px+w-(ox+16)<h*1.15+90){ox+=100;continue}P.push({x:ox,y:ny-h,w:16,k:'w',h});chip(ox+8,ny-h-26);ox+=190}
      else if(kind==='s'){K.push({x:ox,w:38,y:ny});for(let i=0;i<3;i++)chip(ox+i*19,ny-62-(i===1?16:0));ox+=150}
      else{R.push({x:ox,y:ny,a:ox-44,b:ox+44,d:1,sp:46+li*8});chip(ox,ny-82);ox+=190}
    }
    for(let i=0;i<4;i++)if(r()<.7)chip(px+60+i*30,ny-14);
    y=ny;x=px+w;
  }
  P.push({x:x+90,y,w:700,k:'g'});
  const endX=x+90+260;
  const SH=[];P.filter(q=>q.k==='g'&&q.w>=320&&q.x>900).forEach((q,i)=>{if(i%3===1)SH.push({x:Math.round(q.x+q.w*.5),y:q.y-52,on:1})});
  const cq=P.find(q=>q.k==='g'&&q.w>=300&&q.x>=endX*.5-100)||P[1];
  return {L,P,B,O,R,K,C,SH,cp:{x:Math.round(cq.x+70),y:cq.y},endX,tot:C.length};
}

function playRun(el){
  el.innerHTML=`<div class="card center" id="rnmenu">${ctx.gBanner('run')}<h2 class="ch">🏃 هروب الظل</h2>
  <p class="muted" style="margin:0 0 8px">اختار المرحلة — وبعد ما تبدأ هتتحكم بـ 3 أزرار بس</p>
  <div class="rnhow"><span><i>${IC.ju}</i>قفز <small>(مرتين = مزدوج)</small></span><span><i>${IC.sl}</i>انبطاح</span><span><i>${IC.gr}</i>تمسّك <small>(وإنت في الجو)</small></span></div>
  <div class="rnlv" id="rnlv"></div><p class="muted" id="rntot" style="margin:6px 0 0"></p></div>
  <div class="rnst" id="rnst" hidden><div class="rncw" id="rncw"><canvas id="rncv"></canvas><div id="rnov" class="rnov" hidden></div>
    <button class="rnxit" id="rnx" aria-label="القائمة">✕</button><div class="rnrot" id="rnrot">📱 لف الموبايل أفقي عشان مساحة لعب أكبر</div></div>
  <div class="rnbt" id="rnbt"><button class="rnb" id="rnsl" aria-label="انبطاح">${IC.sl}<small>انبطاح</small></button><button class="rnb" id="rngr" aria-label="تمسّك">${IC.gr}<small>تمسّك</small></button><span class="rnsp"></span><button class="rnb big" id="rnju" aria-label="قفز">${IC.ju}<small>قفز</small></button></div></div>
  <style>#rnmenu[hidden]{display:none}.rnlv{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:6px 0}@media(min-width:560px){.rnlv{grid-template-columns:repeat(3,1fr)}}.rnlv button{padding:10px 6px;border-radius:14px;border:1px solid #2a3470;background:linear-gradient(160deg,#10173f,#0b0f2a);color:#fff;font:700 13px Cairo,sans-serif;cursor:pointer;transition:transform .15s,border-color .2s}.rnlv button:not(:disabled):active{transform:scale(.97)}.rnlv button:not(:disabled):hover{border-color:#ffc83d}.rnlv button b{display:block;font:800 15px Changa,Cairo,sans-serif}.rnlv button i{font-style:normal;color:#ffc83d;letter-spacing:2px}.rnlv button em{display:block;font-style:normal;font-size:11px;color:#9aa3d6}.rnlv button:disabled{opacity:.45;cursor:not-allowed}
  .rnhow{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:2px 0 6px}.rnhow span{display:flex;align-items:center;gap:6px;font-size:12.5px;background:#ffffff0a;border:1px solid #2a3470;border-radius:999px;padding:4px 10px}.rnhow i{display:grid;width:26px;height:26px;border-radius:50%;background:#1b1458;place-items:center}.rnhow svg{width:18px;height:18px}.rnhow small{color:#9aa3d6}
  .rnst{position:fixed;inset:0;z-index:55;background:#050820;display:flex;flex-direction:column;touch-action:none;user-select:none;-webkit-user-select:none;padding-top:env(safe-area-inset-top)}.rnst[hidden]{display:none}
  .rncw{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden}.rncw canvas{display:block;border-radius:12px;touch-action:none;background:#0b0f2a;box-shadow:0 0 0 1px #2a3470,0 10px 40px #0009}
  .rnov{position:absolute;inset:0;margin:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(5,8,32,.74);backdrop-filter:blur(3px);color:#fff;padding:14px;text-align:center}.rnov[hidden]{display:none}.rnov h3{margin:0;font:800 22px Changa,Cairo,sans-serif}.rnov .st{font-size:28px;color:#ffc83d;letter-spacing:4px}.rnov .row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
  .rnxit{position:absolute;top:10px;inset-inline-end:10px;width:40px;height:40px;border-radius:50%;border:1px solid #ffffff44;background:#0b0f2acc;color:#fff;font-size:18px;cursor:pointer;z-index:3}.rnrot{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);font-size:12px;color:#c8d0ff;background:#0b0f2acc;border-radius:999px;padding:4px 12px;white-space:nowrap;pointer-events:none;display:none}
  @media(orientation:portrait){.rnrot{display:block}}
  .rnbt{display:flex;align-items:flex-end;gap:12px;justify-content:center;padding:8px 16px calc(12px + env(safe-area-inset-bottom));direction:ltr;flex:none}.rnsp{flex:1}
  .rnb{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:74px;height:74px;border-radius:50%;border:2px solid #5b3bd6;background:radial-gradient(circle at 35% 30%,#3a2a8a,#160f45);box-shadow:0 0 14px #5b3bd688;color:#fff;cursor:pointer;padding:0;touch-action:none;-webkit-tap-highlight-color:transparent;transition:transform .08s}.rnb svg{width:34px;height:34px}.rnb small{font:700 11px Cairo,sans-serif;color:#ffe9a8;line-height:1}.rnb.big{width:96px;height:96px;border-color:#ffc83d;box-shadow:0 0 20px #ffc83d66}.rnb.big svg{width:44px;height:44px}.rnb.dn{transform:scale(.92);background:radial-gradient(circle at 35% 30%,#6a4ad8,#2a1a7a)}
  @media(orientation:landscape) and (max-height:560px){.rnst{padding:0}.rnbt{position:absolute;left:0;right:0;bottom:0;padding:0 18px 10px;pointer-events:none;z-index:2}.rnbt .rnb{pointer-events:auto;opacity:.82;width:66px;height:66px}.rnbt .rnb.big{width:84px;height:84px}.rnb small{display:none}}</style>`;
  const cv=$('#rncv'),c=cv.getContext('2d'),ov=$('#rnov'),stg=$('#rnst'),mnu=$('#rnmenu');
  document.body.append(stg);/* برّا عناصر الصفحة اللي ليها transform عشان fixed يملا الشاشة فعلًا */
  let lv=0,M=null,raf=0,last=0,T=0,st='menu',prog=ld(),cd=0;
  let px,py,vy,s,gap,gnd,jn,sl,slT,ledT,wallT,wallS,wallD,vt,vS,inv,hng,hT,flip,coy,jb,hold=0,gHold=0,sHold=0,sty,stm,chips,score0,shake,flash,sc,flipA,cmb,cmT,bonus,shield,cpOn,rv,pend,flashC;
  const solids=()=>M.P;
  const mult=()=>1+Math.min(4,Math.floor(cmb/4));
  function good(n=1){sty+=n;cmb+=n;cmT=2.4;bonus+=15*n*mult()}
  function fit(){const cw=$('#rncw');if(!cw)return;const aw=cw.clientWidth,ah=cw.clientHeight;if(aw<50||ah<50)return;
    W=Math.round(Math.max(420,Math.min(780,H*aw/ah)));SX=Math.round(W*.27);const sc2=Math.min(aw/W,ah/H),dpr=Math.min(2,window.devicePixelRatio||1);
    cv.style.width=Math.floor(W*sc2)+'px';cv.style.height=Math.floor(H*sc2)+'px';cv.width=Math.round(W*sc2*dpr);cv.height=Math.round(H*sc2*dpr);K=cv.width/W;draw()}
  const onRs=()=>{if(!stg.hidden)fit()};window.addEventListener('resize',onRs);window.addEventListener('orientationchange',()=>setTimeout(onRs,250));
  function stage(on){try{if(on)GZFS.enter();else GZFS.exit()}catch{}stg.hidden=!on;mnu.hidden=on;document.body.style.overflow=on?'hidden':'';const sx=document.getElementById('soloX');if(sx)sx.style.display=on?'none':'';if(on)requestAnimationFrame(()=>{fit();setTimeout(fit,120)})}
  function menu(){
    prog=ld();st='menu';stage(false);
    $('#rnlv').innerHTML=LV.map((l,i)=>{const lk=i+1>prog.un,stars=prog.st[i+1]||0,b=prog.sc[i+1]||0;return`<button data-i="${i}" ${lk?'disabled':''}><b>${lk?'🔒':i+1}. ${l.n}</b><i>${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</i><em>${lk?'خلّص اللي قبلها الأول':b?'أفضل: '+b+' نقطة':'لسه ما لعبتهاش'}</em></button>`}).join('');
    $('#rnlv').querySelectorAll('button').forEach(b=>b.onclick=()=>start(+b.dataset.i));
    const tot=Object.values(prog.sc).reduce((a,b)=>a+b,0);$('#rntot').textContent=tot?'مجموع نقاطك: '+tot:'';
  }
  function start(i){
    flush();lv=i;M=gen(i);px=20;py=236;vy=0;s=M.L.v0;gap=GMAX;gnd=true;jn=0;sl=false;slT=0;ledT=0;wallT=0;vt=0;inv=0;hng=null;flip=0;coy=0;jb=0;sty=0;stm=0;chips=0;shake=0;flash=0;sc=0;cmb=0;cmT=0;bonus=0;shield=0;cpOn=false;rv=0;pend=null;flashC=0;
    M.C.forEach(k=>k.on=1);M.SH.forEach(k=>k.on=1);M.R.forEach(k=>{k.x=(k.a+k.b)/2;k.d=1});
    st='ready';T=0;stage(true);ov.hidden=false;
    ov.innerHTML=`<h3>${i+1}. ${M.L.n}</h3><div style="color:#c8d0ff;font-size:14px">اهرب من قوات الأمن — اجمع الشرايح 🔸 وحافظ على الكومبو!</div><div class="row"><button class="btn gold" id="rngo">▶ ابدأ</button></div><div style="color:#9aa3d6;font-size:12px">أو دوس أي زر</div>`;
    $('#rngo').onclick=go;
  }
  function go(){if(st!=='ready')return;st='count';cd=1.5;ov.hidden=true}
  /* ---------- الإدخال ---------- */
  function jump(){
    if(st==='ready')return go();if(st!=='play')return;
    jb=.18;
    if(hng){release(-300);jn=1;return}
    if(gnd||coy>0){vy=-VJ;gnd=false;coy=0;jn=1;sl=false;return}
    if(jn<2&&ledT<=0&&wallT<=0&&vt<=0){vy=-VJ2;jn=2;flip=.42;good()}
  }
  function release(v){const b=hng;hng=null;vy=v;s=Math.min(M.L.v1+30,s+16);gnd=false;jn=1;good(2);gap=Math.min(GMAX,gap+25);return b}
  const btn=(id,dn,up)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('dn');dn()});['pointerup','pointercancel','pointerleave'].forEach(n=>b.addEventListener(n,e=>{if(b.classList.contains('dn')){b.classList.remove('dn');up&&up()}}))};
  btn('#rnju',jump);btn('#rnsl',()=>{sHold=1;if(st==='ready')go();if(!gnd&&st==='play')vy=Math.max(vy,640)},()=>{sHold=0});btn('#rngr',()=>{gHold=1;if(st==='ready')go()},()=>{gHold=0});
  const kd=e=>{if(e.repeat)return;const k=e.key;
    if(k===' '||k==='ArrowUp'||k==='w'||k==='W'){e.preventDefault();jump()}
    else if(k==='ArrowDown'||k==='s'||k==='S'){e.preventDefault();sHold=1;if(st==='ready')go();if(!gnd&&st==='play')vy=Math.max(vy,640)}
    else if(k==='Shift'||k==='e'||k==='E'){gHold=1;if(st==='ready')go()}};
  const ku=e=>{const k=e.key;if(k==='ArrowDown'||k==='s'||k==='S')sHold=0;if(k==='Shift'||k==='e'||k==='E')gHold=0};
  document.addEventListener('keydown',kd);document.addEventListener('keyup',ku);
  cv.addEventListener('pointerdown',e=>{e.preventDefault();if(st==='ready')go()});
  /* ---------- الفيزيا ---------- */
  function hurt(){if(inv>0)return;if(shield){shield=0;inv=1.2;flashC=.4;shake=.25;return}cmb=0;inv=1.1;stm++;gap-=78;s=Math.max(150,s*.72);flash=.35;shake=.5;if(gap<=0)return over('caught')}
  function top(){return sl?20:40}
  function step(dt){
    T+=dt;if(cmT>0){cmT-=dt;if(cmT<=0)cmb=0}if(flashC>0)flashC-=dt;if(inv>0)inv-=dt;if(shake>0)shake-=dt*2;if(flash>0)flash-=dt;if(jb>0)jb-=dt;if(coy>0)coy-=dt;if(flip>0)flip-=dt;
    const vmax=M.L.v1;
    gap=Math.min(GMAX,gap+8*dt);
    if(vt>0){/* قفزة تخطّي */
      vt-=dt;px+=s*.8*dt;py+= (vS-py)*Math.min(1,dt*14);if(vt<=0){py=vS;gnd=true;good();gap=Math.min(GMAX,gap+10)}return post()}
    if(ledT>0){ledT-=dt;if(ledT<=0){px=wallS.x+8;py=wallS.y;gnd=true;vy=0;good(2);gap=Math.min(GMAX,gap+20)}return post()}
    if(wallT>0){wallT-=dt;py-=wallD*dt;if(wallT<=0){px=wallS.x+8;py=wallS.y;gnd=true;vy=0;good(3);s=Math.min(vmax+25,s+14);gap=Math.min(GMAX,gap+30)}return post()}
    if(hng){hT+=dt;px+=s*.95*dt;py=hng.y+44;if(px>=hng.x2||!gHold)release(px>=hng.x2?-440:-260);return post()}
    s=Math.min(vmax,s+9*dt);
    const ppx=px,ppy=py;px+=s*dt;
    if(gnd&&sHold&&!sl){sl=true;slT=.3}
    if(sl){slT-=dt;if(slT<=0&&!sHold)sl=false}
    if(gnd&&jb>0){jb=0;vy=-VJ;gnd=false;jn=1;sl=false}
    vy+=GR*dt;py+=vy*dt;
    /* هبوط على الأسطح */
    let on=false;
    for(const p of M.P){if(p.x+p.w<px-12||p.x>px+12)continue;
      if(px+6>p.x&&px-6<p.x+p.w&&vy>=0&&ppy<=p.y+3&&py>=p.y){py=p.y;vy=0;on=true;if(!gnd){if(jb>0){vy=-VJ;jb=0;on=false;jn=1;continue}}break}
      if(gnd&&Math.abs(py-p.y)<2&&px+6>p.x&&px-6<p.x+p.w){on=true}}
    if(on){gnd=true;jn=0;coy=.09}else if(gnd){gnd=false;coy=.09;if(jn===0)jn=0}
    if(!gnd&&sl&&vy<0)sl=false;
    if(gnd&&!sHold&&sl&&slT<=0)sl=false;
    /* الواجهات الأمامية (حيطان/حواف/صناديق) */
    for(const p of M.P){const R=px+7,pr=ppx+7;
      if(!(pr<=p.x+1&&R>p.x))continue;
      const d=py-p.y;if(d<=2)continue;
      if(d<=30){vt=.28;vS=p.y;return post()}
      if(!gnd&&d<=52){px=p.x-7;ledT=.34;wallS=p;vy=0;return post()}
      if(d<=170&&(!gnd||jb>0)){px=p.x-7;wallS=p;wallD=d/.5;wallT=.5;vy=0;jn=1;return post()}
      px=p.x-8;if(d<=170)hurt();else{s=Math.max(110,s*.6)}}
    /* التعلّق بالمواسير */
    if(!gnd&&gHold)for(const b of M.B)if(px>=b.x1-8&&px<=b.x2&&Math.abs((py-44)-b.y)<26&&vy>-200){hng=b;hT=0;vy=0;sl=false;break}
    /* عقبات */
    if(inv<=0){const tp=py-top();
      for(const o of M.O)if(px+6>o.x&&px-6<o.x+o.w&&py>o.y1&&tp<o.y2){hurt();break}
      for(const k of M.K)if(px+6>k.x&&px-6<k.x+k.w&&py>k.y-9&&py<=k.y+4){hurt();break}
      for(const q of M.R)if(Math.abs(px-q.x)<15&&py>q.y-38&&tp<q.y){hurt();break}}
    M.R.forEach(q=>{q.x+=q.d*q.sp*dt;if(q.x>q.b)q.d=-1;if(q.x<q.a)q.d=1});
    /* شرايح */
    for(const k of M.C)if(k.on&&Math.abs(k.x-px)<22&&Math.abs(k.y-(py-20))<30){k.on=0;chips++;bonus+=Math.round(25*mult())}
    for(const k of M.SH)if(k.on&&Math.abs(k.x-px)<24&&Math.abs(k.y-(py-20))<34){k.on=0;shield=1;flashC=.3;toast('🛡️ درع — بيحميك من ضربة','ok')}
    if(!cpOn&&px>=M.cp.x){cpOn=true;toast('🚩 نقطة حفظ','ok')}
    post();
  }
  function post(){
    if(py>H+90)return over('fell');
    if(px>=M.endX)return over('win');
  }
  function score(win){return Math.floor(px/10)+bonus+(win?300+lv*100:0)}
  let ended=0;
  async function flush(){const f=pend;pend=null;if(f)try{await f()}catch(e){}}
  async function over(why){
    if(st!=='play')return;st='over';const win=why==='win';sc=score(win);
    const ratio=M.tot?chips/M.tot:1;const stars=win?(1+(ratio>=.7?1:0)+(ratio>=.95&&stm===0&&rv===0?1:0)):0;
    let nxt=prog.un;if(win&&lv+2>prog.un)nxt=Math.min(6,lv+2);
    const pr2=ld();pr2.un=Math.max(pr2.un,nxt);if(win)pr2.st[lv+1]=Math.max(pr2.st[lv+1]||0,stars);pr2.sc[lv+1]=Math.max(pr2.sc[lv+1]||0,sc);sv(pr2);
    const tot=Object.values(pr2.sc).reduce((a,b)=>a+b,0),L2=lv,sc2=sc,ch2=chips,st2=sty;
    const msg={win:'🏁 هربت! المرحلة اتخلّصت',caught:'🚨 قوات الأمن مسكتك',fell:'💥 وقعت من على السطح'}[why];
    const canRev=!win&&cpOn&&!rv;
    pend=async()=>{if(sc2>40){await finalize('rn'+Date.now(),{xp:Math.min(140,Math.floor(sc2/22)+(win?10:2)),win,g:'run',sc:sc2+' نقطة'});await best('run',tot)}};
    ov.hidden=false;
    ov.innerHTML=`<h3>${msg}</h3>${win?`<div class="st">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</div>`:''}<div style="color:#c8d0ff;font-size:14px">النقاط <b style="color:#ffc83d">${sc}</b> • شرايح ${ch2}/${M.tot} • حركات ${st2}</div>
      <div class="row">${canRev?'<button class="btn gold" id="rnrv">🚩 كمّل من نقطة الحفظ</button>':''}<button class="btn ${canRev?'ghost':'gold'}" id="rnre">🔁 إعادة</button>${win&&lv<5?'<button class="btn" id="rnnx">▶ المرحلة التالية</button>':''}<button class="btn ghost" id="rnmn">📋 المراحل</button></div>`;
    const rvb=$('#rnrv');if(rvb)rvb.onclick=()=>{pend=null;rv=1;px=M.cp.x;py=M.cp.y;vy=0;gnd=true;jn=0;sl=false;hng=null;ledT=wallT=vt=0;gap=GMAX;s=M.L.v0;inv=1.6;cmb=0;shield=Math.max(shield,1);ov.hidden=true;st='count';cd=1.5};
    $('#rnre').onclick=()=>start(L2);const nx=$('#rnnx');if(nx)nx.onclick=()=>start(L2+1);$('#rnmn').onclick=async()=>{await flush();ov.hidden=true;menu()};
    if(win)toast('🏁 مرحلة '+(lv+1)+' خلصت!','ok');
    if(!canRev)flush();
  }
  /* ---------- الرسم ---------- */
  const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
  function bgLayer(th,cam,seed,par,mn,mxh,col,wins,idx){
    const sp=210+idx*30,off=(cam*par)%sp;
    for(let i=-1;i<Math.ceil(W/sp)+2;i++){
      const n=Math.floor((cam*par)/sp)+i,rr=mulb(seed+n*131)(),bw=sp*(.5+rr*.4),bh=mn+rr*(mxh-mn),bx=i*sp-off+(sp-bw)/2,by=H-bh-30;
      c.fillStyle=col;c.fillRect(bx,by,bw,bh+40);
      if(wins){c.fillStyle=th.win;c.globalAlpha=.55;const rw=mulb(seed+n*17);for(let wy=by+10;wy<H-60;wy+=16)for(let wx=bx+8;wx<bx+bw-10;wx+=14)if(rw()<.35)c.fillRect(wx,wy,7,7);c.globalAlpha=1}}
  }
  function bg(cam){
    const th=M.L.th;
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,th.sky[0]);g.addColorStop(1,th.sky[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
    if(th.inner){
      c.fillStyle='rgba(0,0,0,.18)';c.fillRect(0,0,W,46);c.fillStyle=th.win;c.globalAlpha=.8;const lo=(cam*.5)%190;for(let x=-lo;x<W;x+=190)c.fillRect(x+30,40,110,5);c.globalAlpha=1;
      if(th.arch){c.strokeStyle=th.acc;c.globalAlpha=.25;c.lineWidth=3;const ao=(cam*.4)%260;for(let x=-ao;x<W+260;x+=260){c.beginPath();c.moveTo(x,H);c.lineTo(x,90);c.quadraticCurveTo(x+130,10,x+260,90);c.lineTo(x+260,H);c.stroke()}c.globalAlpha=1}
      else{c.fillStyle=th.far;const po=(cam*.35)%320;for(let x=-po;x<W;x+=320){c.fillRect(x+20,90,130,70);c.fillStyle=th.win;c.globalAlpha=.5;c.fillRect(x+26,96,118,58);c.globalAlpha=1;c.fillStyle=th.far}}
      bgLayer(th,cam,501,.55,30,60,th.mid,false,2);return}
    if(th.sun){c.fillStyle=th.red?'#ff4d6d':'#ffd9a0';c.globalAlpha=.85;c.beginPath();c.arc(W*.7,H*.45,38,0,6.28);c.fill();c.globalAlpha=1}
    if(th.moon){c.fillStyle='#dff6ff';c.beginPath();c.arc(W*.75,60,22,0,6.28);c.fill()}
    bgLayer(th,cam,101,.12,70,150,th.far,false,0);
    bgLayer(th,cam,303,.28,60,130,th.mid,true,1);
    if(th.pipes){c.strokeStyle=th.acc;c.globalAlpha=.3;c.lineWidth=5;const po=(cam*.45)%140;for(let x=-po;x<W+140;x+=140){c.beginPath();c.moveTo(x,70);c.lineTo(x+70,70);c.lineTo(x+70,130);c.stroke()}c.globalAlpha=1}
  }
  function chipD(x,y){c.save();c.translate(x,y);c.rotate(Math.sin(T*3+x)*.2);c.fillStyle='#ffc83d';c.shadowColor='#ffc83d';c.shadowBlur=10;c.beginPath();for(let i=0;i<6;i++)c.lineTo(Math.cos(i*1.047)*8,Math.sin(i*1.047)*8);c.closePath();c.fill();c.shadowBlur=0;c.fillStyle='#10163a';c.fillRect(-2,-3,4,6);c.restore()}
  function limb(x,y,a1,l1,a2,l2){const kx=x+Math.sin(a1)*l1,ky=y+Math.cos(a1)*l1;c.moveTo(x,y);c.lineTo(kx,ky);c.lineTo(kx+Math.sin(a2)*l2,ky+Math.cos(a2)*l2)}
  function runner(x,y){
    c.save();c.translate(x,y);
    let pose='run';if(vt>0)pose='vault';else if(ledT>0)pose='ledge';else if(wallT>0)pose='wall';else if(hng)pose='hang';else if(!gnd)pose=flip>0?'flip':'air';else if(sl)pose='slide';
    const ph=T*(10+s/30);
    const col=inv>0&&Math.floor(T*20)%2?'rgba(255,255,255,.35)':'#120a2e';
    const path=()=>{
      c.beginPath();
      if(pose==='run'){const a=Math.sin(ph)*.95,b=Math.sin(ph+3.14)*.95;limb(0,-20,a,11,a-.9-Math.max(0,Math.cos(ph))*.4,11);limb(0,-20,b,11,b-.9-Math.max(0,-Math.cos(ph))*.4,11);c.moveTo(0,-20);c.lineTo(5,-38);limb(5,-37,-b*.9+.5,9,-b*.9-.7,9);limb(5,-37,-a*.9+.5,9,-a*.9-.7,9)}
      else if(pose==='air'||pose==='flip'){c.moveTo(0,-20);c.lineTo(4,-38);limb(0,-20,1.3,11,-.2,11);limb(0,-20,.6,11,-.9,11);limb(4,-37,-2.2,9,-2.7,8);limb(4,-37,-1.6,9,-2.2,8)}
      else if(pose==='slide'){c.moveTo(-8,-6);c.lineTo(4,-13);limb(4,-13,1.5,11,1.6,11);limb(4,-13,1.3,11,1.1,11);c.moveTo(-8,-6);c.lineTo(-14,-14);limb(-12,-12,-2,8,-1.7,7)}
      else if(pose==='vault'){c.moveTo(0,-18);c.lineTo(8,-30);limb(0,-18,1,10,.2,10);limb(0,-18,1.7,10,1.4,10);limb(8,-30,1.4,9,1.7,8)}
      else if(pose==='wall'){c.moveTo(3,-18);c.lineTo(5,-38);limb(3,-18,1.2,10,.6,10);limb(3,-18,.5,10,1.6,10);limb(5,-37,1.2,9,.2,10);limb(5,-37,.7,9,-.3,10)}
      else if(pose==='ledge'){c.moveTo(4,-4);c.lineTo(5,-24);limb(4,-6,.2,10,-.2,9);limb(4,-6,-.1,10,.3,9);limb(5,-24,1.3,9,.6,9);limb(5,-24,1.6,9,.9,9)}
      else{c.moveTo(0,-12);c.lineTo(0,-34);limb(0,-12,Math.sin(ph*.3)*.4,10,Math.sin(ph*.3)*.4,10);limb(0,-12,-Math.sin(ph*.3)*.4,10,-Math.sin(ph*.3)*.4,10);limb(0,-34,2.8,9,3.1,9);limb(0,-34,2.5,9,3.1,9)}
    };
    if(pose==='flip'){c.translate(0,-22);c.rotate(-(1-flip/.42)*6.28);c.translate(0,22)}
    c.lineCap='round';c.lineJoin='round';
    c.strokeStyle='rgba(139,61,255,.9)';c.lineWidth=9.5;path();c.stroke();
    c.strokeStyle=col;c.lineWidth=7;path();c.stroke();
    let hx=5,hy=-46;if(pose==='slide'){hx=9;hy=-17}else if(pose==='ledge'){hx=6;hy=-31}else if(pose==='hang'){hx=0;hy=-38}else if(pose==='vault'){hx=11;hy=-34}else if(pose==='wall'){hx=6;hy=-46}
    c.fillStyle='rgba(139,61,255,.9)';c.beginPath();c.arc(hx,hy,7.6,0,6.28);c.fill();c.fillStyle=col;c.beginPath();c.arc(hx,hy,6.4,0,6.28);c.fill();
    c.fillStyle='#ffc83d';c.fillRect(hx+1,hy-2,6,2.6);
    c.strokeStyle='#ffc83d';c.lineWidth=3;c.beginPath();c.moveTo(hx-5,hy+4);for(let i=1;i<9;i++)c.lineTo(hx-5-i*4.5,hy+4+Math.sin(T*12+i*.8)*3+i*.5);c.stroke();
    c.restore();
  }
  function robot(x,y,dir){c.save();c.translate(x,y);if(dir<0)c.scale(-1,1);c.fillStyle='#0b0a1c';c.fillRect(-9,-28,18,22);c.fillRect(-6,-37,12,10);c.fillRect(-7,-6,5,6);c.fillRect(2,-6,5,6);c.fillStyle='#ff3b5c';c.shadowColor='#ff3b5c';c.shadowBlur=9;c.fillRect(1,-33,7,3);c.shadowBlur=0;c.fillStyle='#ffc83d';c.fillRect(-11,-22,3,10);c.restore()}
  function pursuers(){
    const ox=SX-gap,t=T;if(ox<-60)return;
    for(let i=0;i<3;i++){const x=ox-16-i*22,y=H-95-i*16+Math.sin(t*5+i)*7;c.save();c.translate(x,y);
      c.fillStyle='#0b0a1c';c.beginPath();c.ellipse(0,0,15,9,0,0,6.28);c.fill();c.fillStyle=Math.floor(t*6+i)%2?'#ff3b5c':'#3b8bff';c.shadowColor=c.fillStyle;c.shadowBlur=14;c.beginPath();c.arc(0,-8,4,0,6.28);c.fill();c.shadowBlur=0;
      c.fillStyle='rgba(255,59,92,.18)';c.beginPath();c.moveTo(10,2);c.lineTo(140,30);c.lineTo(140,-12);c.fill();c.restore()}
  }
  function draw(){
    c.setTransform(K,0,0,K,0,0);
    if(!M){c.fillStyle='#0b0f2a';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.textAlign='center';c.font='800 22px Changa,sans-serif';c.fillText('اختار مرحلة وابدأ الهروب 🏃',W/2,H/2);return}
    const th=M.L.th,cam=px-SX;
    c.save();if(shake>0)c.translate((Math.random()-.5)*7*shake,(Math.random()-.5)*7*shake);
    bg(cam);
    c.translate(-cam,0);
    const x0=cam-20,x1=cam+W+20;
    /* أسطح */
    for(const p of M.P){if(p.x>x1||p.x+p.w<x0)continue;
      if(p.k==='g'){c.fillStyle=th.ink;c.fillRect(p.x,p.y,p.w,H-p.y+120);c.fillStyle=th.acc;c.globalAlpha=.5;c.fillRect(p.x,p.y,p.w,2);c.globalAlpha=1;
        const rr=mulb(Math.floor(p.x)*3+7);if(rr()<.5){c.fillStyle=th.ink;c.fillRect(p.x+p.w*.6,p.y-14,18,14)}if(rr()<.4){c.fillRect(p.x+30,p.y-22,2,22);c.fillRect(p.x+22,p.y-22,18,2)}}
      else if(p.k==='c'){c.fillStyle=th.ink;c.fillRect(p.x,p.y,p.w,p.h);c.strokeStyle=th.acc;c.globalAlpha=.7;c.lineWidth=2;c.strokeRect(p.x+1,p.y+1,p.w-2,p.h-2);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+p.w,p.y+p.h);c.stroke();c.globalAlpha=1}
      else{c.fillStyle=th.ink;c.fillRect(p.x,p.y,p.w,p.h);c.fillStyle=th.acc;c.globalAlpha=.55;for(let yy=p.y+4;yy<p.y+p.h-2;yy+=12)c.fillRect(p.x,yy,p.w,3);c.globalAlpha=1}}
    /* حواجز علوية */
    for(const o of M.O){if(o.x>x1||o.x+o.w<x0)continue;c.fillStyle='#b8c2ff';c.fillRect(o.x,o.y1,4,o.y2-o.y1+26);c.fillRect(o.x+o.w-4,o.y1,4,o.y2-o.y1+26);c.fillStyle=th.ink;c.fillRect(o.x,o.y1,o.w,o.y2-o.y1);c.fillStyle='#ff3b5c';c.shadowColor='#ff3b5c';c.shadowBlur=8;c.fillRect(o.x,o.y2-5,o.w,4);c.shadowBlur=0}
    for(const k of M.K){if(k.x>x1||k.x+k.w<x0)continue;c.strokeStyle='#5be7ff';c.shadowColor='#5be7ff';c.shadowBlur=8;c.lineWidth=2;c.beginPath();c.moveTo(k.x,k.y);for(let i=0;i<=6;i++)c.lineTo(k.x+i*k.w/6,k.y-(i%2?9:1)-Math.random()*2);c.stroke();c.shadowBlur=0}
    for(const b of M.B){if(b.x2<x0||b.x1>x1)continue;c.strokeStyle='#8a94d8';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(b.x1,b.y);c.lineTo(b.x2,b.y);c.stroke();c.strokeStyle='#ffc83d';c.lineWidth=2;c.beginPath();c.moveTo(b.x1,b.y-1);c.lineTo(b.x2,b.y-1);c.stroke();c.fillStyle='#8a94d8';c.fillRect(b.x1-3,b.y,6,-30);c.fillRect(b.x2-3,b.y,6,-30)}
    for(const q of M.R)if(q.x>x0-30&&q.x<x1+30)robot(q.x,q.y,q.d);
    for(const k of M.C)if(k.on&&k.x>x0&&k.x<x1)chipD(k.x,k.y);
    for(const k of M.SH)if(k.on&&k.x>x0&&k.x<x1){c.save();c.translate(k.x,k.y+Math.sin(T*3)*3);c.fillStyle='#5be7ff';c.shadowColor='#5be7ff';c.shadowBlur=14;c.beginPath();c.moveTo(0,-13);c.lineTo(11,-8);c.lineTo(9,6);c.lineTo(0,14);c.lineTo(-9,6);c.lineTo(-11,-8);c.closePath();c.fill();c.shadowBlur=0;c.fillStyle='#07204a';c.fillRect(-2,-6,4,13);c.fillRect(-6,-1,12,4);c.restore()}
    {const q=M.cp;if(q.x<x1+40&&q.x>x0-40){c.fillStyle=cpOn?'#3ddc84':'#8a94d8';c.fillRect(q.x-2,q.y-60,4,60);c.fillStyle=cpOn?'#3ddc84':'#ffc83d';c.beginPath();c.moveTo(q.x+2,q.y-60);c.lineTo(q.x+30,q.y-50);c.lineTo(q.x+2,q.y-40);c.fill()}}
    /* بوابة النهاية */
    const ex=M.endX;if(ex<x1+100){const ey=M.P[M.P.length-1].y;c.fillStyle='#b88aff';c.shadowColor='#b88aff';c.shadowBlur=18;c.fillRect(ex-40,ey-120,8,120);c.fillRect(ex+40,ey-120,8,120);c.fillRect(ex-40,ey-122,88,8);c.shadowBlur=0;c.fillStyle='#ffc83d';c.font='800 15px Changa,sans-serif';c.textAlign='center';c.fillText('حرّية',ex+4,ey-96)}
    runner(px,py);
    if(shield){c.strokeStyle='rgba(91,231,255,.8)';c.shadowColor='#5be7ff';c.shadowBlur=12;c.lineWidth=2.5;c.beginPath();c.arc(px+2,py-24,30+Math.sin(T*6)*1.5,0,6.28);c.stroke();c.shadowBlur=0}
    c.restore();
    pursuers();
    if(flash>0){c.fillStyle='rgba(255,59,92,'+flash*.5+')';c.fillRect(0,0,W,H)}
    if(flashC>0){c.fillStyle='rgba(91,231,255,'+flashC*.5+')';c.fillRect(0,0,W,H)}
    /* HUD */
    c.fillStyle='rgba(5,8,32,.55)';c.fillRect(8,8,W-16,26);
    const pg=Math.min(1,px/M.endX);c.fillStyle='#2a3470';c.fillRect(14,14,W-28,6);c.fillStyle='#ffc83d';c.fillRect(14,14,(W-28)*pg,6);
    c.fillStyle='#fff';c.font='800 13px Changa,sans-serif';c.textAlign='left';c.fillText('⬡ '+chips+'/'+M.tot,16,31);c.textAlign='right';c.fillText(score(false)+' نقطة',W-16,31);
    const gp=Math.max(0,gap/GMAX);c.fillStyle='rgba(5,8,32,.55)';c.fillRect(8,H-20,120,12);c.fillStyle=gp<.35?'#ff3b5c':'#3b8bff';c.fillRect(10,H-18,116*gp,8);c.fillStyle='#fff';c.font='700 10px Cairo,sans-serif';c.textAlign='left';c.fillText('🚨 الأمن',134,H-10);
    if(cmb>=4){c.fillStyle='#ffc83d';c.font='800 '+(18+mult()*2)+'px Changa,sans-serif';c.textAlign='center';c.fillText('🔥 كومبو ×'+mult(),W/2,58);c.fillStyle='rgba(255,200,61,.35)';c.fillRect(W/2-40,63,80*Math.max(0,cmT/2.4),3)}
    if(shield){c.fillStyle='#5be7ff';c.font='800 12px Cairo,sans-serif';c.textAlign='left';c.fillText('🛡️ درع',16,48)}
    {const h=st==='play'&&prog.st[lv+1]==null?hint():'';if(h){c.fillStyle='rgba(5,8,32,.7)';const w2=c.measureText(h).width+26;c.font='800 14px Cairo,sans-serif';const w3=c.measureText(h).width+26;c.fillRect(W/2-w3/2,H-64,w3,26);c.fillStyle='#fff';c.textAlign='center';c.fillText(h,W/2,H-46)}}
    if(st==='count'){const n=Math.ceil(cd/.5);c.fillStyle='#fff';c.font='800 64px Changa,sans-serif';c.textAlign='center';c.globalAlpha=.9;c.fillText(n>0?String(n):'',W/2,H/2+20);c.globalAlpha=1}
    if(hng&&hT<.3){c.fillStyle='#ffc83d';c.font='800 14px Changa,sans-serif';c.textAlign='center';c.fillText('تأرجح!',SX,py-80)}
  }
  function hint(){const a=px+30,b=px+260;
    if(M.O.some(o=>o.x>a&&o.x<b))return '⬇ انبطح تحت الحاجز';
    if(M.B.some(q=>q.x1>a-60&&q.x1<b))return '⬆ اقفز ثم امسك ✋ المواسير';
    if(M.P.some(q=>q.k==='w'&&q.x>a&&q.x<b))return '⬆ اقفز قدّام الحيط عشان تتسلّقه';
    if(M.K.some(q=>q.x>a&&q.x<b))return '⬆ اقفز فوق الشرر';
    if(M.R.some(q=>q.x>a&&q.x<b))return '⬆ اقفز فوق الروبوت (أو انبطح)';
    if(M.P.some(q=>q.k==='c'&&q.x>a&&q.x<b))return '⬆ اقفز فوق الصندوق';
    return ''}
  function loop(ts){raf=requestAnimationFrame(loop);const dt=Math.min(.033,(ts-last)/1000);last=ts;if(st==='count'){cd-=dt;T+=dt;if(cd<=0)st='play'}else if(st==='play'){step(dt/2);if(st==='play')step(dt/2)}else T+=dt;draw()}
  const onVis=()=>{if(document.hidden&&st==='play'){st='pause';ov.hidden=false;ov.innerHTML='<h3>⏸ متوقفة</h3><div class="row"><button class="btn gold" id="rnrs">▶ كمّل</button></div>';$('#rnrs').onclick=()=>{ov.hidden=true;st='count';cd=1.5}}};document.addEventListener('visibilitychange',onVis);
  $('#rnx').onclick=()=>{if(st==='play'||st==='count'){st='pause';ov.hidden=false;ov.innerHTML='<h3>⏸ متوقفة</h3><div class="row"><button class="btn gold" id="rnrs">▶ كمّل</button><button class="btn ghost" id="rnmn2">📋 المراحل</button></div>';$('#rnrs').onclick=()=>{ov.hidden=true;st='count';cd=1.5};$('#rnmn2').onclick=()=>{ov.hidden=true;menu()}}else if(st==='pause'){ov.hidden=true;st='count';cd=1.5}else{ov.hidden=true;menu()}};
  menu();
  raf=requestAnimationFrame(loop);
  if(window.__GZRT)window.__GZRT.api={start,step,get:()=>({px,py,vy,s,gap,st,gnd,jn,hng,ledT,wallT,vt,chips,stm,M}),inp:{jump,sl:v=>{sHold=v},gr:v=>{gHold=v}},go};
  listen(()=>{cancelAnimationFrame(raf);document.removeEventListener('keydown',kd);document.removeEventListener('keyup',ku);document.removeEventListener('visibilitychange',onVis);window.removeEventListener('resize',onRs);stg.remove();document.body.style.overflow='';const sx=document.getElementById('soloX');if(sx)sx.style.display=''});
}
return {play:playRun};
}
