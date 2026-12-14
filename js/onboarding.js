/* GZ Arena — جولة اللاعب الجديد (Onboarding)
   5 شاشات بأنيميشن: ترحيب zen → الألعاب → XP والمستوى → التخصيص والإطارات → المهام والأصحاب.
   بتتحمّل ديناميكي من index.html ومبتظهرش غير مرة واحدة (أو لما اللاعب يطلبها من zen).
   ctx = { name, avatar(): html بتاع أفاتار اللاعب, go(path), done() } */
import {artSvg} from '/js/frames-art.js';

const SOLO=[['run','هروب الظل'],['slice','خفة اليد'],['race','سباق الشارع'],['space','حرب الفضاء'],['g2048','2048'],['snake','الثعبان']];
const ROOM=[['imp','المخادع الأفضل'],['det','المحقق'],['spy','برا السالفة'],['guess','خمّن اللعبة'],['memory','دبل الذاكرة'],['zero','العملية صفر']];
const FRAMES=[['frost','الجليد البلوري'],['sakura','الساكورا المتوهّج'],['soul','لهب الروح'],['royal','الذهبي الملكي'],['rage','الغضب القرمزي'],['bolt','غضب الصاعقة']];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const CSS=`
.onb{position:fixed;inset:0;z-index:100000;background:#05071a;color:#fff;display:flex;flex-direction:column;overflow:hidden;font-family:Cairo,sans-serif;direction:rtl;-webkit-user-select:none;user-select:none;touch-action:pan-y;animation:onbin .5s ease both}
@keyframes onbin{from{opacity:0}to{opacity:1}}
.onb.out{animation:onbout .45s ease both}@keyframes onbout{to{opacity:0;transform:scale(1.04)}}
.onb-bg{position:absolute;inset:0;width:100%;height:100%;display:block}
.onb-glow{position:absolute;inset:0;pointer-events:none;background:radial-gradient(60% 45% at 50% 38%,var(--g1,#8b3dff44),transparent 70%),radial-gradient(50% 40% at 85% 100%,var(--g2,#2f7bff33),transparent 70%);transition:background .8s}
.onb-top{position:relative;z-index:3;display:flex;align-items:center;gap:12px;padding:calc(14px + env(safe-area-inset-top)) 16px 6px}
.onb-bars{flex:1;display:flex;gap:6px;direction:rtl}
.onb-bars i{flex:1;height:5px;border-radius:5px;background:#ffffff1f;overflow:hidden;position:relative}
.onb-bars i::after{content:"";position:absolute;inset:0;border-radius:5px;background:linear-gradient(90deg,#ffb400,#ff7a00);transform:scaleX(0);transform-origin:right;transition:transform .6s cubic-bezier(.2,.8,.2,1)}
.onb-bars i.on::after,.onb-bars i.done::after{transform:scaleX(1)}
.onb-bars i.on::after{box-shadow:0 0 10px #ffb400aa}
.onb-skip{background:#ffffff14;border:1px solid #ffffff2a;color:#d7dcff;font:700 13px Cairo;padding:6px 14px;border-radius:99px;cursor:pointer;backdrop-filter:blur(6px)}
.onb-skip:hover{background:#ffffff26}
.onb-stage{position:relative;z-index:2;flex:1;min-height:0}
.onb-s{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,2.2vh,18px);padding:8px 22px;text-align:center;opacity:0;pointer-events:none;transform:translateX(calc(var(--d,1)*-70px)) scale(.96);filter:blur(8px);transition:opacity .5s,transform .6s cubic-bezier(.2,.8,.2,1),filter .5s}
.onb-s.on{opacity:1;pointer-events:auto;transform:none;filter:none}
.onb-s.past{transform:translateX(calc(var(--d,1)*70px)) scale(.96)}
.onb-h{font:800 clamp(22px,5.4vh,34px) Changa,Cairo;line-height:1.35;margin:0;text-shadow:0 4px 24px #0009}
.onb-h em{font-style:normal;background:linear-gradient(90deg,#ffb400,#ff7a00);-webkit-background-clip:text;background-clip:text;color:transparent}
.onb-p{max-width:420px;color:#c9d0ff;font:600 clamp(13px,2.2vh,15px)/1.8 Cairo;margin:0}
.onb-s .rv{opacity:0;transform:translateY(18px);transition:opacity .55s,transform .65s cubic-bezier(.2,.9,.3,1.2)}
.onb-s.on .rv{opacity:1;transform:none;transition-delay:calc(var(--i,0)*110ms + 150ms)}
.onb-bot{position:relative;z-index:3;display:flex;align-items:center;justify-content:center;gap:12px;padding:10px 18px calc(18px + env(safe-area-inset-bottom))}
.onb-nx{position:relative;overflow:hidden;min-width:min(260px,62vw);padding:14px 26px;border:0;border-radius:16px;cursor:pointer;font:800 17px Changa,Cairo;color:#1a1200;background:linear-gradient(135deg,#ffcf3a,#ff9a00);box-shadow:0 10px 30px #ff9a0055,inset 0 -3px 0 #0002;transition:transform .15s}
.onb-nx:active{transform:scale(.96)}
.onb-nx::after{content:"";position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(100deg,transparent,#fff8,transparent);transform:skewX(-20deg);animation:onbsh 2.8s ease-in-out infinite}
@keyframes onbsh{0%,55%{left:-60%}100%{left:130%}}
.onb-bk{width:50px;height:50px;border-radius:16px;border:1px solid #ffffff2a;background:#ffffff12;color:#fff;font-size:22px;cursor:pointer;display:grid;place-items:center;backdrop-filter:blur(6px)}
.onb-bk[disabled]{opacity:.25;pointer-events:none}
/* — 1) zen — */
.onb-bot-z{position:relative;width:clamp(120px,22vh,170px);aspect-ratio:1;animation:onbfl 3.4s ease-in-out infinite}
@keyframes onbfl{50%{transform:translateY(-12px)}}
.onb-bot-z svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 10px 28px #6d28d9aa)}
.onb-bot-z .eye{transform-box:fill-box;transform-origin:center;animation:onbbl 4.6s infinite}@keyframes onbbl{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
.onb-bot-z .ant{animation:onbap 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes onbap{50%{transform:scale(1.5);opacity:.6}}
.onb-orb{position:absolute;inset:-34%;border-radius:50%;border:1px dashed #ffffff30;animation:onbsp 16s linear infinite}
.onb-orb span{position:absolute;top:50%;left:50%;width:34px;height:34px;margin:-17px;display:grid;place-items:center;font-size:20px;border-radius:12px;background:#ffffff14;border:1px solid #ffffff2a;backdrop-filter:blur(6px);transform:rotate(var(--a)) translateY(calc(-1*var(--r)));}
.onb-orb span b{display:block;font-weight:400;animation:onbsp 16s linear infinite reverse}
@keyframes onbsp{to{transform:rotate(360deg)}}
.onb-orb span{animation:none}
.onb-logo{display:flex;gap:2px;direction:ltr;font:800 clamp(26px,6.4vh,42px) Changa;letter-spacing:3px}
.onb-logo span{display:inline-block;opacity:0;transform:translateY(-30px) rotate(-12deg);background:linear-gradient(180deg,#fff,#a78bfa);-webkit-background-clip:text;background-clip:text;color:transparent}
.onb-s.on .onb-logo span{animation:onblt .7s cubic-bezier(.3,1.5,.5,1) both;animation-delay:calc(var(--k)*70ms + 250ms)}
.onb-logo span.y{background:linear-gradient(180deg,#ffe27a,#ff9a00);-webkit-background-clip:text;background-clip:text}
@keyframes onblt{to{opacity:1;transform:none}}
.onb-say{position:relative;min-height:3.4em;max-width:360px;padding:12px 16px;border-radius:18px 18px 18px 4px;background:#ffffff14;border:1px solid #ffffff26;backdrop-filter:blur(8px);font:700 14px/1.8 Cairo;color:#eef0ff}
.onb-say b{color:#ffcf3a}
.onb-say::after{content:"";display:inline-block;width:2px;height:1em;background:#ffcf3a;margin-inline-start:3px;vertical-align:middle;animation:onbcr .8s steps(1) infinite}
@keyframes onbcr{50%{opacity:0}}
/* — 2) ألعاب — */
.onb-cf{position:relative;width:min(100%,360px);height:clamp(150px,30vh,230px);perspective:900px}
.onb-cf figure{position:absolute;top:0;left:50%;width:66%;aspect-ratio:16/9;margin:0;border-radius:16px;overflow:hidden;border:2px solid #ffffff33;box-shadow:0 16px 40px #000a;transition:transform .8s cubic-bezier(.2,.8,.2,1),opacity .8s,filter .8s;background:#10163d;transform-style:preserve-3d}
.onb-cf figure img{width:100%;height:100%;object-fit:cover;display:block}
.onb-cf figcaption{position:absolute;inset:auto 0 0;padding:16px 8px 7px;background:linear-gradient(0deg,#000c,transparent);font:800 13px Changa}
.onb-cats{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.onb-cat{display:flex;align-items:center;gap:8px;padding:9px 14px;border-radius:14px;background:#ffffff12;border:1px solid #ffffff22;font:700 13px Cairo}
.onb-cat b{font:800 20px Changa;color:#ffcf3a}
.onb-cat.r b{color:#7fe9ff}
/* — 3) XP — */
.onb-ring{position:relative;width:clamp(140px,26vh,190px);aspect-ratio:1}
.onb-ring svg{width:100%;height:100%;transform:rotate(-90deg);overflow:visible}
.onb-ring .tr{stroke:#ffffff1c}.onb-ring .fg{stroke:url(#onbg);stroke-linecap:round;stroke-dasharray:289;stroke-dashoffset:289;filter:drop-shadow(0 0 8px #ffb400aa)}
.onb-s.on .onb-ring .fg{animation:onbrg 2.2s .5s cubic-bezier(.3,.7,.2,1) forwards}@keyframes onbrg{to{stroke-dashoffset:60}}
.onb-ring .mid{position:absolute;inset:0;display:grid;place-content:center;gap:0}
.onb-ring .mid b{font:800 clamp(30px,6.4vh,44px) Changa;color:#ffcf3a;line-height:1}
.onb-ring .mid small{font:700 12px Cairo;color:#c9d0ff}
.onb-lv{position:absolute;bottom:-4px;inset-inline-end:-6px;width:46px;height:46px;border-radius:14px;transform:rotate(45deg) scale(0);background:linear-gradient(135deg,#ffb400,#ff7a00);border:3px solid #0b1140;display:grid;place-items:center;box-shadow:0 6px 18px #0009}
.onb-lv span{transform:rotate(-45deg);font:800 18px Changa;color:#1a1200}
.onb-s.on .onb-lv{animation:onbpop .7s 2.4s cubic-bezier(.3,1.7,.5,1) forwards}@keyframes onbpop{to{transform:rotate(45deg) scale(1)}}
.onb-coins{position:absolute;inset:0;pointer-events:none;overflow:visible}
.onb-coins i{position:absolute;top:8%;left:calc(var(--x)*1%);width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 30% 30%,#fff3b0,#ffb400 60%,#b86b00);border:2px solid #fff6c8;display:grid;place-items:center;font:800 9px Changa;color:#7a4300;opacity:0}
.onb-s.on .onb-coins i{animation:onbcn 2.6s calc(var(--dl)*1ms + 1200ms) ease-in infinite}@keyframes onbcn{0%{opacity:0;transform:translateY(-30px) rotate(0)}15%{opacity:1}100%{opacity:0;transform:translateY(190px) rotate(300deg)}}
.onb-eq{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center}
.onb-eq .pill{padding:8px 14px;border-radius:99px;background:#ffffff14;border:1px solid #ffffff26;font:800 14px Changa}
.onb-eq .pill.g{color:#ffcf3a;border-color:#ffcf3a66}.onb-eq .pill.x{color:#7fe9ff;border-color:#7fe9ff66}
.onb-eq .ar{color:#fff9;font-size:20px;animation:onbnu 1.2s ease-in-out infinite}@keyframes onbnu{50%{transform:translateX(-5px)}}
/* — 4) تخصيص — */
.onb-av{position:relative;width:clamp(120px,24vh,168px);aspect-ratio:1;margin:clamp(14px,4vh,34px) 0}
.onb-av .avfr{display:flex;width:100%;height:100%;border-radius:50%}.onb-av .avfr .aimg,.onb-av .avfr>span{border-radius:50%;width:100%;height:100%;object-fit:cover}
.onb-av .fr{position:absolute;inset:0;transition:opacity .45s,transform .55s cubic-bezier(.3,1.5,.5,1)}
.onb-av .fr.off{opacity:0;transform:scale(.7) rotate(-14deg)}
.onb-av .fr:not(.off){animation:onbpp .6s cubic-bezier(.3,1.6,.5,1)}@keyframes onbpp{from{transform:scale(.7) rotate(-14deg)}}
.onb-fn{font:800 16px Changa;color:#ffcf3a;min-height:1.6em;transition:opacity .3s}
.onb-dots{display:flex;gap:6px;justify-content:center}.onb-dots i{width:7px;height:7px;border-radius:50%;background:#ffffff33;transition:.3s}.onb-dots i.on{background:#ffb400;width:20px;border-radius:5px}
/* — 5) مهام وأصحاب — */
.onb-cards{display:grid;gap:10px;width:min(100%,380px)}
.onb-card{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;background:linear-gradient(135deg,#ffffff14,#ffffff08);border:1px solid #ffffff24;text-align:right;backdrop-filter:blur(8px)}
.onb-card i{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-size:22px;font-style:normal;background:var(--c,#8b3dff33)}
.onb-card b{display:block;font:800 14px Changa}.onb-card small{color:#b9c0f5;font:600 12px/1.6 Cairo}
.onb-tick{margin-inline-start:auto;width:26px;height:26px;border-radius:50%;border:2px solid #ffffff44;display:grid;place-items:center;color:#0000;font-weight:900;transition:.4s}
.onb-s.on .onb-tick{animation:onbtk .5s calc(var(--dl)*1ms + 900ms) forwards}@keyframes onbtk{to{background:#2ee59d;border-color:#2ee59d;color:#052;transform:scale(1.12)}}
.onb-code{display:flex;gap:5px;direction:ltr;margin-inline-start:auto}.onb-code span{width:22px;height:30px;border-radius:7px;background:#0007;border:1px solid #ffb40088;display:grid;place-items:center;font:800 16px Changa;color:#ffcf3a}
.cf{position:fixed;z-index:100001;top:-14px;width:9px;height:14px;border-radius:2px;pointer-events:none;animation:cfd var(--t,2.4s) cubic-bezier(.3,.2,.5,1) forwards}
@keyframes cfd{to{transform:translate(var(--x),105vh) rotate(var(--r));opacity:.9}}
@media(prefers-reduced-motion:reduce){.onb *,.onb-s{animation-duration:.001s!important;animation-iteration-count:1!important;transition-duration:.001s!important}.onb-s .rv{opacity:1;transform:none}.onb-logo span{opacity:1;transform:none}.onb-ring .fg{stroke-dashoffset:60}.onb-lv{transform:rotate(45deg) scale(1)}}
@media(max-height:640px){.onb-orb{display:none}.onb-s{gap:6px}.onb-card{padding:8px 12px}.onb-card i{width:36px;height:36px;font-size:18px}.onb-card small{font-size:11px;line-height:1.4}.onb-cards{gap:7px}.onb-p{font-size:12.5px;line-height:1.6}.onb-nx{padding:11px 22px}.onb-bk{width:44px;height:44px}.onb-av{margin:6px 0}}
@media(max-height:480px){.onb-p{display:none}.onb-h{font-size:20px}.onb-cf{height:110px}.onb-av{width:88px}.onb-bot-z{width:84px}.onb-ring{width:104px}.onb-logo{font-size:22px}.onb-say{min-height:0;padding:6px 12px;font-size:12px}.onb-card small{display:none}.onb-card{padding:6px 10px}.onb-card i{width:30px;height:30px}.onb-top{padding-top:8px}.onb-bot{padding-bottom:8px}.onb-eq,.onb-cats,.onb-dots{display:none}.onb-fn{min-height:0}.onb-av{margin:0}.onb-cf{height:96px}.onb-card{padding:5px 10px}}
`;

const ZSVG=`<svg viewBox="0 0 100 100"><defs><linearGradient id="onbz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6aa2ff"/><stop offset="1" stop-color="#6d28d9"/></linearGradient></defs>
<circle cx="50" cy="50" r="46" fill="url(#onbz)" stroke="#bcd2ff" stroke-width="2.5"/><rect x="22" y="30" width="56" height="40" rx="17" fill="#0a0f2a"/>
<line x1="50" y1="30" x2="50" y2="18" stroke="#bcd2ff" stroke-width="3" stroke-linecap="round"/><circle class="ant" cx="50" cy="15" r="5" fill="#7fe9ff"/>
<ellipse class="eye" cx="38" cy="50" rx="6.5" ry="8" fill="#9fe7ff"/><ellipse class="eye" cx="62" cy="50" rx="6.5" ry="8" fill="#9fe7ff"/>
<path d="M40 63Q50 69 60 63" fill="none" stroke="#9fe7ff" stroke-width="2.6" stroke-linecap="round"/><rect x="12" y="44" width="7" height="14" rx="3.5" fill="#bcd2ff"/><rect x="81" y="44" width="7" height="14" rx="3.5" fill="#bcd2ff"/></svg>`;

export function startOnb(ctx={}){
  if(document.getElementById('onb'))return;
  const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(!document.getElementById('onb-css')){const st=document.createElement('style');st.id='onb-css';st.textContent=CSS;document.head.appendChild(st)}
  const name=esc(ctx.name||'يا بطل');
  const N=5;let cur=0,dir=1,timers=[],raf=0,alive=true,typeT=0;
  const root=document.createElement('div');root.id='onb';root.className='onb';root.setAttribute('role','dialog');root.setAttribute('aria-label','جولة تعريفية');
  const cf=(list,cls='')=>list.map(([k,n],i)=>`<figure data-i="${i}" ${cls}><img src="/assets/banners/${k}.webp" alt="" loading="eager" decoding="async"><figcaption>${esc(n)}</figcaption></figure>`).join('');
  const ALL=[...SOLO.slice(0,3),...ROOM.slice(0,3)];
  const logo='GZ ARENA'.split('').map((c,k)=>c===' '?'<span style="width:12px"></span>':`<span class="${k<2?'y':''}" style="--k:${k}">${c}</span>`).join('');
  const orb=[['🎮',0],['🏆',90],['🛍️',180],['💬',270]].map(([e,a])=>`<span style="--a:${a}deg;--r:calc(clamp(120px,22vh,170px)*.72)"><b>${e}</b></span>`).join('');
  root.innerHTML=`<canvas class="onb-bg"></canvas><div class="onb-glow"></div>
  <div class="onb-top"><div class="onb-bars">${Array.from({length:N},()=>'<i></i>').join('')}</div><button class="onb-skip" data-k="skip">تخطّي</button></div>
  <div class="onb-stage">
   <section class="onb-s">
     <div class="onb-bot-z rv" style="--i:0"><div class="onb-orb">${orb}</div>${ZSVG}</div>
     <div class="onb-logo">${logo}</div>
     <div class="onb-say rv" style="--i:3" data-say></div>
   </section>
   <section class="onb-s">
     <h2 class="onb-h rv" style="--i:0">ساحة <em>ألعاب</em> مفيهاش ملل 🎮</h2>
     <div class="onb-cf rv" style="--i:1">${cf(ALL)}</div>
     <div class="onb-cats rv" style="--i:2"><div class="onb-cat"><b data-n="11">0</b> لعبة فردية سريعة</div><div class="onb-cat r"><b data-n="10">0</b> لعبة جماعية بالغرف</div></div>
     <p class="onb-p rv" style="--i:3">العب لوحدك وكسّر الرقم القياسي، أو اعمل غرفة وادّي الكود لصحابك. وفي التطبيق تقدر تلعب معاهم على <b>الهوتسبوت</b> من غير نت 🛜</p>
   </section>
   <section class="onb-s">
     <h2 class="onb-h rv" style="--i:0">كل لعبة بتديك <em>XP</em> ⚡</h2>
     <div class="onb-ring rv" style="--i:1"><svg viewBox="0 0 100 100"><defs><linearGradient id="onbg"><stop offset="0" stop-color="#ffcf3a"/><stop offset="1" stop-color="#ff7a00"/></linearGradient></defs><circle class="tr" cx="50" cy="50" r="46" fill="none" stroke-width="7"/><circle class="fg" cx="50" cy="50" r="46" fill="none" stroke-width="7"/></svg>
       <div class="mid"><b data-n="150">0</b><small>XP</small></div><div class="onb-lv"><span>2</span></div>
       <div class="onb-coins">${Array.from({length:7},(_,k)=>`<i style="--x:${12+k*12};--dl:${k*330}">GZ</i>`).join('')}</div></div>
     <div class="onb-eq rv" style="--i:2"><span class="pill x">XP ⚡</span><span class="ar">◀</span><span class="pill g">عملات GZ 🪙</span></div>
     <p class="onb-p rv" style="--i:3">XP بيرفع مستواك. وتقدر تبدّلها بعملات <b>GZ</b> تشتري بيها أفاتارات وإطارات من المتجر. والرقم اللي بيظهرلك هو رصيدك الحالي.</p>
   </section>
   <section class="onb-s">
     <h2 class="onb-h rv" style="--i:0">خلّي شكلك <em>يتميّز</em> ✨</h2>
     <div class="onb-av rv" style="--i:1">${FRAMES.map(([k],i)=>`<div class="fr${i?' off':''}" data-f="${i}"><span class="avfr fx-art fx-${k}">${ctx.avatar?ctx.avatar():'<span style="font-size:60px;display:grid;place-items:center">😎</span>'}${artSvg(k)}</span></div>`).join('')}</div>
     <div class="onb-fn rv" style="--i:2" data-fn>${esc(FRAMES[0][1])}</div>
     <div class="onb-dots rv" style="--i:2">${FRAMES.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>
     <p class="onb-p rv" style="--i:3">أفاتارات، إطارات متحركة، وألوان للاسم. اللي بتشتريه بيظهر للكل في المتصدرين والغرف والبروفايل.</p>
   </section>
   <section class="onb-s">
     <h2 class="onb-h rv" style="--i:0">كل يوم <em>حاجة جديدة</em> 🔥</h2>
     <div class="onb-cards">
       <div class="onb-card rv" style="--i:1;--dl:0"><i style="--c:#ff4d6d33">🎯</i><div><b>مهام اليوم</b><small>٣ مهام بتتجدد كل يوم بمكافآت XP</small></div><span class="onb-tick">✓</span></div>
       <div class="onb-card rv" style="--i:2;--dl:500"><i style="--c:#ffb40033">🏆</i><div><b>تحدّي الأسبوع</b><small>هدف كبير بمكافأة أكبر، يتغيّر كل سبت</small></div><span class="onb-tick">✓</span></div>
       <div class="onb-card rv" style="--i:3"><i style="--c:#2f7bff33">👥</i><div><b>غرف وأصحاب</b><small>ادخل بكود الغرفة وإلعبوا مع بعض</small></div><div class="onb-code">${'5644'.split('').map(d=>`<span>${d}</span>`).join('')}</div></div>
     </div>
     <p class="onb-p rv" style="--i:4">ولو احتجت أي حاجة، <b>zen</b> موجود في الزاوية 👇 اسأله عن أي لعبة أو ميزة.</p>
   </section>
  </div>
  <div class="onb-bot"><button class="onb-bk" data-k="bk" aria-label="السابق">›</button><button class="onb-nx" data-k="nx">يلا نبدأ</button></div>`;
  document.body.appendChild(root);
  const slides=[...root.querySelectorAll('.onb-s')],bars=[...root.querySelectorAll('.onb-bars i')],nx=root.querySelector('.onb-nx'),bk=root.querySelector('.onb-bk');
  const later=(f,ms)=>{const t=setTimeout(()=>alive&&f(),ms);timers.push(t);return t};

  /* خلفية: نجوم + سديم بيتحرّك مع اللمس/الماوس */
  const cv=root.querySelector('canvas'),g=cv.getContext('2d');let W=0,H=0,mx=0,my=0,tx=0,ty=0;const stars=[];
  const rs=()=>{const d=Math.min(2,devicePixelRatio||1);W=cv.width=innerWidth*d;H=cv.height=innerHeight*d;g.setTransform(d,0,0,d,0,0);if(!stars.length)for(let i=0;i<(innerWidth<500?55:95);i++)stars.push({x:Math.random(),y:Math.random(),z:.3+Math.random()*1.4,c:['#ffffff','#a78bfa','#7fe9ff','#ffcf3a'][i%4],p:Math.random()*6})};
  rs();addEventListener('resize',rs);
  const onm=e=>{const p=e.touches?e.touches[0]:e;tx=(p.clientX/innerWidth-.5)*2;ty=(p.clientY/innerHeight-.5)*2};
  root.addEventListener('pointermove',onm);
  let shoot=null,t0=performance.now();
  const draw=now=>{if(!alive)return;raf=requestAnimationFrame(draw);mx+=(tx-mx)*.06;my+=(ty-my)*.06;const w=innerWidth,h=innerHeight,t=(now-t0)/1000;g.clearRect(0,0,w,h);
    for(const s of stars){const x=((s.x*w+mx*-14*s.z+t*3*s.z)%w+w)%w,y=((s.y*h+my*-14*s.z)%h+h)%h,a=.35+.5*Math.sin(t*1.4*s.z+s.p);g.globalAlpha=Math.max(.1,a);g.fillStyle=s.c;g.beginPath();g.arc(x,y,.7*s.z,0,7);g.fill()}
    if(!shoot&&Math.random()<.004)shoot={x:Math.random()*w,y:Math.random()*h*.4,l:0};
    if(shoot){shoot.l+=9;shoot.x-=7;shoot.y+=4;g.globalAlpha=Math.max(0,1-shoot.l/110);const gr=g.createLinearGradient(shoot.x,shoot.y,shoot.x+shoot.l*.9,shoot.y-shoot.l*.5);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#fff0');g.strokeStyle=gr;g.lineWidth=2;g.beginPath();g.moveTo(shoot.x,shoot.y);g.lineTo(shoot.x+shoot.l*.9,shoot.y-shoot.l*.5);g.stroke();if(shoot.l>110)shoot=null}
    g.globalAlpha=1};
  if(RM){draw(performance.now());cancelAnimationFrame(raf)}else raf=requestAnimationFrame(draw);

  /* أدوات داخل الشرايح */
  const count=(el,to,dur=1400)=>{if(RM){el.textContent=to;return}const s=performance.now();const f=n=>{if(!alive)return;const p=Math.min(1,(n-s)/dur);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
  const type=(el,html,speed=32)=>{clearInterval(typeT);const tmp=document.createElement('div');tmp.innerHTML=html;const txt=tmp.textContent;let i=0;el.innerHTML='';if(RM){el.innerHTML=html;el.style.setProperty('--x',0);return}
    typeT=setInterval(()=>{i++;el.textContent=txt.slice(0,i);if(i>=txt.length){clearInterval(typeT);el.innerHTML=html}},speed)};
  const cfLayout=()=>{const figs=[...root.querySelectorAll('.onb-cf figure')],n=figs.length,a=cfLayout.a||0;figs.forEach((f,i)=>{let d=((i-a)%n+n)%n;if(d>n/2)d-=n;const abs=Math.abs(d);f.style.transform=`translateX(calc(-50% + ${d*34}%)) translateZ(${-abs*90}px) rotateY(${d*-26}deg) scale(${1-abs*.06})`;f.style.opacity=abs>2?0:1-abs*.28;f.style.zIndex=10-abs;f.style.filter=abs?`brightness(${1-abs*.22})`:'none'})};
  cfLayout.a=0;
  let fi=0;const frames=[...root.querySelectorAll('.onb-av .fr')],fdots=[...root.querySelectorAll('.onb-dots i')],fnm=root.querySelector('[data-fn]');
  const showFrame=i=>{fi=(i+FRAMES.length)%FRAMES.length;frames.forEach((f,k)=>f.classList.toggle('off',k!==fi));fdots.forEach((d,k)=>d.classList.toggle('on',k===fi));fnm.style.opacity=0;later(()=>{fnm.textContent=FRAMES[fi][1];fnm.style.opacity=1},180)};

  const GLOW=[['#8b3dff44','#2f7bff33'],['#2f7bff44','#8b3dff33'],['#ffb40033','#ff4d6d22'],['#ff7fb244','#7fe9ff22'],['#2ee59d33','#ffb40022']];
  const enter=i=>{
    timers.forEach(clearTimeout);timers=[];clearInterval(typeT);
    root.style.setProperty('--g1',GLOW[i][0]);root.style.setProperty('--g2',GLOW[i][1]);root.querySelector('.onb-glow').style.setProperty('--g1',GLOW[i][0]);root.querySelector('.onb-glow').style.setProperty('--g2',GLOW[i][1]);
    if(i===0)later(()=>type(root.querySelector('[data-say]'),`أهلاً يا <b>${name}</b> 👋 أنا <b>zen</b>، هعرّفك على الساحة في أقل من دقيقة.`),900);
    if(i===1){root.querySelectorAll('[data-n]').forEach((e,k)=>later(()=>count(e,+e.dataset.n,1200),500+k*200));cfLayout.a=0;cfLayout();const adv=()=>{if(!alive||cur!==1)return;cfLayout.a=(cfLayout.a+1)%6;cfLayout();later(adv,RM?99999:1700)};later(adv,1500)}
    if(i===2)later(()=>count(root.querySelector('.onb-ring [data-n]'),150,2000),600);
    if(i===3){showFrame(0);const adv=()=>{if(!alive||cur!==3)return;showFrame(fi+1);later(adv,RM?99999:1900)};later(adv,1900)}
    nx.textContent=i===N-1?'🚀 ابدأ أول لعبة':(i===0?'يلا نبدأ':'التالي');bk.disabled=i===0;
  };
  const show=(i,d)=>{if(i<0||i>=N)return;dir=d;root.style.setProperty('--d',d);cur=i;
    slides.forEach((s,k)=>{s.classList.toggle('on',k===i);s.classList.toggle('past',k<i)});
    bars.forEach((b,k)=>{b.classList.toggle('on',k===i);b.classList.toggle('done',k<i)});enter(i)};

  const burst=()=>{if(RM)return;const cols=['#ffcf3a','#ff7a00','#8b3dff','#2f7bff','#2ee59d','#ff4d6d','#fff'];for(let i=0;i<70;i++){const e=document.createElement('i');e.className='cf';e.style.cssText=`left:${Math.random()*100}vw;background:${cols[i%cols.length]};--x:${(Math.random()-.5)*160}px;--r:${(Math.random()*900-450)|0}deg;--t:${(1.8+Math.random()*1.6).toFixed(2)}s;animation-delay:${(Math.random()*.4).toFixed(2)}s;width:${6+Math.random()*7|0}px`;document.body.appendChild(e);setTimeout(()=>e.remove(),4200)}};
  const close=(act)=>{if(!alive)return;alive=false;timers.forEach(clearTimeout);clearInterval(typeT);cancelAnimationFrame(raf);removeEventListener('resize',rs);removeEventListener('keydown',kd,true);
    root.classList.add('out');setTimeout(()=>{root.remove();try{ctx.done&&ctx.done(act)}catch{}},430)};
  const next=()=>{if(cur<N-1)show(cur+1,-1);else{burst();close('play')}};
  root.addEventListener('click',e=>{const k=e.target.closest('[data-k]');if(!k)return;const a=k.dataset.k;if(a==='nx')next();else if(a==='bk')show(cur-1,1);else if(a==='skip')close('skip')});
  const kd=e=>{if(e.key==='ArrowLeft')next();else if(e.key==='ArrowRight')show(cur-1,1);else if(e.key==='Escape')close('skip');else if(e.key==='Enter'&&document.activeElement===document.body)next()};
  addEventListener('keydown',kd,true);
  /* سحب باللمس: يمين = التالي (اتجاه RTL) */
  let sx=0,sy=0,sd=false;
  root.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;sx=e.clientX;sy=e.clientY;sd=true});
  root.addEventListener('pointerup',e=>{if(!sd)return;sd=false;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3){dx>0?next():show(cur-1,1)}});
  show(0,-1);
  return {close};
}
