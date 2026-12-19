/* GZ Arena — إطارات فنّية (أنمي/أكشن) مرسومة بالكود، أصلية بالكامل (بدون صور خارجية).
   كل إطار = SVG بمقياس viewBox "-22 -22 144 144": الأفاتار دايرة مركزها (50,50) ونص قطرها 50.
   الأنيميشن في CSS (.fa-* داخل index.html). ART[fx]() بترجّع نص SVG. */
const P=(a,r)=>[50+r*Math.cos(a),50+r*Math.sin(a)],f=n=>+n.toFixed(1);
let _s=7;const rnd=()=>(_s=(_s*16807)%2147483647)/2147483647;
const star=(cx,cy,R,r,n=4,rot=-Math.PI/2)=>{let d='';for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,rr=i%2?r:R;d+=(i?'L':'M')+f(cx+rr*Math.cos(a))+' '+f(cy+rr*Math.sin(a))}return d+'Z'};

/* 1) حبر وفرشاة: حلقة بضربة فرشاة غير منتظمة + خط أحمر + نقط حبر متناثرة */
function ink(){_s=11;const N=120,o=[],i=[],a0=-0.9;
  for(let k=0;k<N;k++){const a=k/N*Math.PI*2,w=.5+.5*Math.sin(a-a0),t=5+10*w*w+rnd()*2.2,c=57+Math.sin(a*3+1)*1.2;
    o.push(P(a,c+t*.62));i.push(P(a,c-t*.38+rnd()*.7))}
  const d='M'+o.map(p=>f(p[0])+' '+f(p[1])).join('L')+'Z M'+i.reverse().map(p=>f(p[0])+' '+f(p[1])).join('L')+'Z';
  let red='';{const pts=[],pi=[];for(let k=0;k<40;k++){const a=.2+k/40*1.6,t=Math.sin(k/40*Math.PI);pts.push(P(a,56+3.5*t));pi.push(P(a,56-1.2*t))}
    red='M'+pts.map(p=>f(p[0])+' '+f(p[1])).join('L')+'L'+pi.reverse().map(p=>f(p[0])+' '+f(p[1])).join('L')+'Z'}
  let dots='';for(let k=0;k<16;k++){const a=a0+(rnd()-.5)*2.6+Math.PI*.25,r=64+rnd()*7,p=P(a,r);dots+=`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(.5+rnd()*1.7)}"/>`}
  let hair='';for(let k=0;k<7;k++){const a=a0-.5+k*.24,p=P(a,52+k%3),q=P(a+.5+rnd()*.4,66+rnd()*4);hair+=`M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}`}
  return `<svg class="frart fa-ink" viewBox="-22 -22 144 144" style="filter:drop-shadow(0 0 2px #fffa) drop-shadow(0 2px 4px #0008)"><g class="fa-spin"><path d="${d}" fill="#14100f" fill-rule="evenodd"/><path class="fa-red" d="${red}" fill="#d41f1a"/><path d="${hair}" stroke="#14100f" stroke-width=".7" fill="none"/><g fill="#14100f">${dots}</g></g></svg>`}

/* 2) ذهبي ملكي: حلقة معدنية مجزّأة + نجوم متلألئة + درع زخرفي */
function royal(){const seg=[[-.2,1.45],[1.58,3.1],[3.18,4.7],[4.78,6.0]],ring=s=>{const a=s[0],b=s[1],o1=P(a,60),o2=P(b,60),i2=P(b,51),i1=P(a,51);return `M${f(o1[0])} ${f(o1[1])}A60 60 0 0 1 ${f(o2[0])} ${f(o2[1])}L${f(i2[0])} ${f(i2[1])}A51 51 0 0 0 ${f(i1[0])} ${f(i1[1])}Z`};
  const mid=s=>{const a=s[0]+.06,b=s[1]-.06,o1=P(a,57),o2=P(b,57);return `M${f(o1[0])} ${f(o1[1])}A57 57 0 0 1 ${f(o2[0])} ${f(o2[1])}`};
  const big=P(-.75,64),sm1=P(-1.1,74>72?70:70),crest=P(2.35,63);
  return `<svg class="frart fa-royal" viewBox="-22 -22 144 144"><defs><linearGradient id="fgR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".45" stop-color="#ffb52e"/><stop offset="1" stop-color="#c76a0a"/></linearGradient></defs>
  <g class="fa-spin2">${seg.map(s=>`<path d="${ring(s)}" fill="url(#fgR)" stroke="#a65508" stroke-width=".8"/><path d="${mid(s)}" stroke="#fff6c8" stroke-width="1.1" fill="none" opacity=".8"/>`).join('')}</g>
  <g class="fa-tw"><path d="${star(big[0],big[1],14,5)}" fill="url(#fgR)" stroke="#a65508" stroke-width=".8"/><path d="${star(big[0],big[1],7,3)}" fill="#fff6c8"/></g>
  <g class="fa-tw2"><path d="${star(sm1[0]+8,sm1[1]-10,5,2)}" fill="#ffd54a"/><path d="${star(12,98,6,2.3)}" fill="#ffd54a"/><path d="${star(-8,50,5,2)}" fill="#fff0a8"/></g>
  <g transform="translate(${f(crest[0])} ${f(crest[1])}) rotate(-20)"><path d="M-12 -4L0 -12L12 -4L10 9L0 14L-10 9Z" fill="url(#fgR)" stroke="#a65508" stroke-width=".9"/><path d="${star(0,1,9,3.4,4)}" fill="#fff6c8" class="fa-tw"/></g></svg>`}

/* 3) لهب أزرق وروح: حلقة داكنة بخط أحمر + ألسنة لهب زرقاء + شرر بنفسجي */
function soul(){let tongues='';const T=[[-2.5,34,1],[-2.1,22,-1],[-1.7,28,1],[-1.2,20,-1],[-.75,36,1],[-.3,24,-1],[.15,30,1],[.6,20,-1],[1.1,26,1],[1.6,18,-1],[2.1,30,1],[2.6,22,-1],[3.1,32,1],[3.6,24,-1]];
  T.forEach((t,k)=>{const a=t[0],h=t[1],sg=t[2],w=.2,b1=P(a-w,57),b2=P(a+w,57),tip=P(a+sg*.1,57+h*.55),m1=P(a-w*1.5,57+h*.28),m2=P(a+w*1.2,57+h*.32),bend=P(a+sg*.22,57+h*.34);
    tongues+=`<path class="fa-fl fa-fl${k%3}" d="M${f(b1[0])} ${f(b1[1])}C${f(m1[0])} ${f(m1[1])} ${f(bend[0])} ${f(bend[1])} ${f(tip[0])} ${f(tip[1])}C${f(m2[0])} ${f(m2[1])} ${f(b2[0])} ${f(b2[1])} ${f(b2[0])} ${f(b2[1])}Z" fill="url(#fgB)" opacity="${k%2?.8:.97}"/>`});
  let sp='';for(let k=0;k<10;k++){const a=-2.7+k*.68,p=P(a,66+(k*7%9)),sc=.8+(k%3)*.5;sp+=`<circle class="fa-sp fa-sp${k%3}" cx="${f(p[0])}" cy="${f(p[1])}" r="${sc}" fill="${k%2?'#c9b6ff':'#7fb4ff'}"/>`}
  return `<svg class="frart fa-soul" viewBox="-22 -22 144 144"><defs><linearGradient id="fgB" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2a2f8f"/><stop offset=".55" stop-color="#4b6bff"/><stop offset="1" stop-color="#bfe0ff"/></linearGradient></defs>
  <circle cx="50" cy="50" r="55" fill="none" stroke="#1d2038" stroke-width="9"/><circle cx="50" cy="50" r="55" fill="none" stroke="#3a3f66" stroke-width="1.2" stroke-dasharray="3 2" opacity=".7"/><circle class="fa-red" cx="50" cy="50" r="52" fill="none" stroke="#e0383d" stroke-width="1"/>
  ${tongues}${sp}</svg>`}

/* 4) صاعقة: حلقة كهربائية + صواعق متعرّجة بتومض */
function bolt(){const ring=`<circle cx="50" cy="50" r="55" fill="none" stroke="#10163a" stroke-width="8"/><circle class="fa-arc" cx="50" cy="50" r="55" fill="none" stroke="#7fe9ff" stroke-width="2" stroke-dasharray="9 5 2 7 14 4"/><circle cx="50" cy="50" r="52" fill="none" stroke="#ffe46a" stroke-width=".9" opacity=".9"/>`;
  _s=23;let bolts='';const A=[-2.6,-1.4,-.3,.9,2.0,3.0];
  A.forEach((a,k)=>{let d='M'+f(P(a,58)[0])+' '+f(P(a,58)[1]);let r=58;const n=4+(k%2);for(let j=1;j<=n;j++){r+=3.4+rnd()*2.4;const aa=a+(rnd()-.5)*.28+(j%2?.07:-.07),p=P(aa,r);d+='L'+f(p[0])+' '+f(p[1])}
    bolts+=`<path class="fa-bt fa-bt${k%3}" d="${d}" fill="none" stroke="${k%2?'#fff7a8':'#9af3ff'}" stroke-width="${k%2?2.2:1.8}" stroke-linejoin="bevel" stroke-linecap="round"/>`});
  const big=P(-.7,60);
  return `<svg class="frart fa-bolt" viewBox="-22 -22 144 144">${ring}${bolts}<path class="fa-bt fa-bt1" d="M${f(big[0]-3)} ${f(big[1]-14)}L${f(big[0]+6)} ${f(big[1]-3)}L${f(big[0]+1)} ${f(big[1]-3)}L${f(big[0]+9)} ${f(big[1]+13)}L${f(big[0]-6)} ${f(big[1]+1)}L${f(big[0]-1)} ${f(big[1]+1)}Z" fill="#ffe46a" stroke="#fff7c2" stroke-width=".8"/></svg>`}

/* 5) تراثي (ياباني/صيني): حلقة قرمزية بذهب + أمواج سيغايها + زخرفة معلّقة */
function heritage(){let wave='';for(let k=0;k<20;k++){const a=k/20*Math.PI*2,p=P(a,59),rot=a*180/Math.PI+90;
    wave+=`<g transform="translate(${f(p[0])} ${f(p[1])}) rotate(${f(rot)})"><path d="M-5.2 0A5.2 5.2 0 0 1 5.2 0" fill="none" stroke="#f5c451" stroke-width="1.1"/><path d="M-3.2 0A3.2 3.2 0 0 1 3.2 0" fill="none" stroke="#f5c451" stroke-width=".8" opacity=".85"/></g>`}
  const top=P(-Math.PI/2,56),bot=P(Math.PI/2,56);
  const cloud=(a)=>{const p=P(a,67);return `<g transform="translate(${f(p[0])} ${f(p[1])}) rotate(${f(a*180/Math.PI+90)})"><path d="M0 -6L5 0L0 6L-5 0Z" fill="#f5c451" stroke="#8a1c18" stroke-width=".6"/><circle r="1.7" fill="#c8201b"/></g>`};
  return `<svg class="frart fa-her" viewBox="-22 -22 144 144"><defs><linearGradient id="fgH" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e23b32"/><stop offset=".5" stop-color="#a5100f"/><stop offset="1" stop-color="#5e0605"/></linearGradient></defs>
  <circle cx="50" cy="50" r="55.5" fill="none" stroke="url(#fgH)" stroke-width="8.5"/><circle cx="50" cy="50" r="59.6" fill="none" stroke="#f5c451" stroke-width="1.2"/><circle cx="50" cy="50" r="51.4" fill="none" stroke="#f5c451" stroke-width="1"/>
  <g class="fa-glint">${wave}</g>${[-2.3,-.85,.7,2.45].map(cloud).join('')}
  <g transform="translate(${f(top[0])} ${f(top[1]-6)})"><path d="M0 -9L8 0L0 9L-8 0Z" fill="#f5c451" stroke="#8a1c18" stroke-width=".8"/><circle r="2.6" fill="#c8201b"/></g>
  <g transform="translate(${f(bot[0])} ${f(bot[1]+4)})"><g class="fa-tass"><path d="M0 0L0 8" stroke="#f5c451" stroke-width="1.2"/><path d="M-3 8H3L2 15H-2Z" fill="#c8201b" stroke="#f5c451" stroke-width=".7"/></g></g></svg>`}


/* 6) مانجا: حلقة أبيض/أسود بشرائح + نقط هاف-تون + علامة ؟! + نجمة لامعة */
function manga(){_s=31;let bars='';for(let k=0;k<22;k++){const a=k/22*Math.PI*2,p=P(a,56),rot=a*180/Math.PI+90;bars+=`<rect x="-4.2" y="-1.6" width="8.4" height="3.2" rx=".6" transform="translate(${f(p[0])} ${f(p[1])}) rotate(${f(rot)})" fill="${k%2?'#fff':'#9aa0ad'}" stroke="#0b0c10" stroke-width=".6"/>`}
  let dots='';for(let r=0;r<5;r++)for(let k=0;k<9;k++){const a=-1.2+k*.17+(r%2)*.085,q=P(a,64+r*3.4);dots+=`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(1.3-r*.2)}"/>`}
  const sp=P(.78,62);
  return `<svg class="frart fa-mg" viewBox="-22 -22 144 144"><circle cx="50" cy="50" r="58.5" fill="none" stroke="#fff" stroke-width="2"/><circle cx="50" cy="50" r="54" fill="none" stroke="#0b0c10" stroke-width="7"/><g class="fa-spin">${bars}</g><circle cx="50" cy="50" r="51" fill="none" stroke="#0b0c10" stroke-width="1.6"/>
  <g class="fa-ht" fill="#0b0c10">${dots}</g>
  <g transform="translate(${f(sp[0])} ${f(sp[1])})"><g class="fa-tw"><path d="${star(0,0,19,3.4,4,-.6)}" fill="#0b0c10" stroke="#fff" stroke-width="1.2"/><path d="${star(0,0,8,2,4,-.6)}" fill="#fff"/></g></g>
  <g transform="translate(-4 4)"><g class="fa-qm"><path d="M0 18C0 3 20 2 20 15C20 24 10 24 10 33" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M0 18C0 3 20 2 20 15C20 24 10 24 10 33" fill="none" stroke="#0b0c10" stroke-width="5" stroke-linecap="round"/><circle cx="10" cy="44" r="4.6" fill="#0b0c10" stroke="#fff" stroke-width="1.6"/></g></g></svg>`}

/* 7) الظل الشائك: هالة سوداء بأشواك + عيون ماسية متوهجة */
function thorn(){_s=47;let sp='';const N=18;for(let k=0;k<N;k++){const a=k/N*Math.PI*2,h=9+rnd()*13+(k%3?0:6),w=.16+rnd()*.07,b1=P(a-w,54),b2=P(a+w,54),t=P(a+(rnd()-.5)*.12,54+h);
    sp+=`<path d="M${f(b1[0])} ${f(b1[1])}Q${f(P(a-w*.4,54+h*.5)[0])} ${f(P(a-w*.4,54+h*.5)[1])} ${f(t[0])} ${f(t[1])}Q${f(P(a+w*.4,54+h*.5)[0])} ${f(P(a+w*.4,54+h*.5)[1])} ${f(b2[0])} ${f(b2[1])}Z" fill="${k%2?'#1b1d2b':'#3a3f55'}"/>`}
  const eye=(a,r,sz)=>{const c=P(a,r),rot=a*180/Math.PI;return `<g transform="translate(${f(c[0])} ${f(c[1])}) rotate(${f(rot+90)})"><path d="M0 ${-sz}L${sz*.55} 0L0 ${sz}L${-sz*.55} 0Z" fill="#0b0c10" stroke="#e9ecff" stroke-width="1.1"/><path d="M0 ${-sz*.5}L0 ${sz*.5}" stroke="#ff4d6d" stroke-width="1.3" class="fa-red"/></g>`};
  return `<svg class="frart fa-th" viewBox="-22 -22 144 144"><g class="fa-spin2">${sp}</g><circle cx="50" cy="50" r="54" fill="none" stroke="#0b0c10" stroke-width="7"/><circle cx="50" cy="50" r="57.6" fill="none" stroke="#c8ccf0" stroke-width="1" stroke-dasharray="2 3" opacity=".8"/>
  ${eye(-.7,66,9)}${eye(.6,70,6)}${eye(2.3,67,8)}${eye(3.7,70,6)}${eye(-2.2,72,5)}</svg>`}

/* 8) الغضب القرمزي: حلقة داكنة بأقواس حمراء + علامة الغضب + فقاعة تعجّب */
function rage(){const arc=(a,b,r,w,o)=>{const p=P(a,r),q=P(b,r);return `<path d="M${f(p[0])} ${f(p[1])}A${r} ${r} 0 ${b-a>Math.PI?1:0} 1 ${f(q[0])} ${f(q[1])}" fill="none" stroke="#ff2b3a" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`};
  const an=P(-.8,60),bb=P(2.35,62);
  return `<svg class="frart fa-rg" viewBox="-22 -22 144 144"><circle cx="50" cy="50" r="55" fill="none" stroke="#120507" stroke-width="9"/><g class="fa-red">${arc(-2.9,-.1,57,2.6,1)}${arc(.3,1.7,57,2,.9)}</g>${arc(2.0,3.4,52,1.4,.7)}${arc(1.2,2.0,62,1.6,.8)}
  <g transform="translate(${f(an[0])} ${f(an[1])}) rotate(10)"><g class="fa-tw"><g fill="none" stroke="#ff2b3a" stroke-width="3.6" stroke-linecap="round"><path d="M-9 -3Q-3 -3 -3 -9M9 -3Q3 -3 3 -9M-9 3Q-3 3 -3 9M9 3Q3 3 3 9"/></g></g></g>
  <g transform="translate(${f(bb[0])} ${f(bb[1])})"><path d="M-12 0A12 12 0 1 1 6 10.4L12 18L1 13Z" fill="#fff" stroke="#120507" stroke-width="1.4" transform="translate(0 -4)"/><path d="M0 -10V2" stroke="#120507" stroke-width="3.2" stroke-linecap="round" transform="translate(-1 0)"/><circle cx="-1" cy="7" r="2" fill="#120507"/></g></svg>`}

/* 9) جليدي: حلقة جليد بلورية + بلورات سداسية بتلمع + رقائق ثلج بتنزل */
function frost(){_s=61;
  const crystal=(a,r,L,w)=>{const c=P(a,r),rot=a*180/Math.PI+90;return `<g transform="translate(${f(c[0])} ${f(c[1])}) rotate(${f(rot)})"><path d="M0 ${-L}L${w} ${-L*.25}L${w*.7} ${L*.55}L0 ${L*.8}L${-w*.7} ${L*.55}L${-w} ${-L*.25}Z" fill="url(#fgI)" stroke="#e9fbff" stroke-width=".9" stroke-linejoin="round"/><path d="M0 ${-L}L0 ${L*.8}M${-w} ${-L*.25}L${w*.7} ${L*.55}M${w} ${-L*.25}L${-w*.7} ${L*.55}" stroke="#ffffffaa" stroke-width=".5" fill="none"/></g>`};
  let cr='';[[-2.9,56,14,5],[-2.45,57,9,3.6],[-2.0,56,17,6],[-1.5,57,10,3.8],[-1.0,56,15,5.4],[-.5,57,9,3.4],[0,56,16,5.6],[.55,57,10,3.6],[1.1,56,14,5],[1.65,57,9,3.4],[2.2,56,17,6],[2.75,57,10,3.8]].forEach(c=>cr+=crystal(c[0],c[1],c[2],c[3]));
  const flake=(cx,cy,R,rot)=>{let d='';for(let k=0;k<6;k++){const a=rot+k*Math.PI/3,e=[cx+R*Math.cos(a),cy+R*Math.sin(a)],m=[cx+R*.55*Math.cos(a),cy+R*.55*Math.sin(a)],l=[m[0]+R*.28*Math.cos(a+.9),m[1]+R*.28*Math.sin(a+.9)],r2=[m[0]+R*.28*Math.cos(a-.9),m[1]+R*.28*Math.sin(a-.9)];d+=`M${f(cx)} ${f(cy)}L${f(e[0])} ${f(e[1])}M${f(m[0])} ${f(m[1])}L${f(l[0])} ${f(l[1])}M${f(m[0])} ${f(m[1])}L${f(r2[0])} ${f(r2[1])}`}return d};
  const big=P(-.78,72),sm=P(2.4,70);
  let snow='';for(let k=0;k<12;k++){const a=-2.9+k*.5,q=P(a,66+(k*5%11)),sc=.7+(k%3)*.45;snow+=`<circle class="fa-sn fa-sn${k%3}" cx="${f(q[0])}" cy="${f(q[1])}" r="${sc}" fill="#f2fdff"/>`}
  return `<svg class="frart fa-ice" viewBox="-22 -22 144 144"><defs><linearGradient id="fgI" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4feff"/><stop offset=".5" stop-color="#8fdcff"/><stop offset="1" stop-color="#3a7bff"/></linearGradient><linearGradient id="fgI2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8fcff"/><stop offset=".5" stop-color="#6cc8ff"/><stop offset="1" stop-color="#2b5be0"/></linearGradient></defs>
  <circle cx="50" cy="50" r="55" fill="none" stroke="url(#fgI2)" stroke-width="7.5"/><circle cx="50" cy="50" r="58.6" fill="none" stroke="#e9fbff" stroke-width="1" opacity=".85"/><circle cx="50" cy="50" r="51.4" fill="none" stroke="#bff0ff" stroke-width=".8" stroke-dasharray="2 3" opacity=".8"/>
  <g class="fa-spin2">${cr}</g>
  <g transform="translate(${f(big[0])} ${f(big[1])})"><g class="fa-tw"><path d="${flake(0,0,13,0)}" stroke="#f4feff" stroke-width="2" stroke-linecap="round" fill="none"/><circle r="2.6" fill="#8fdcff" stroke="#fff" stroke-width=".8"/></g></g>
  <g transform="translate(${f(sm[0])} ${f(sm[1])})"><g class="fa-tw2"><path d="${flake(0,0,8,.3)}" stroke="#d9f6ff" stroke-width="1.5" stroke-linecap="round" fill="none"/></g></g>
  ${snow}</svg>`}

/* 10) ساكورا: غصن كرز بيلفّ حوالين الأفاتار + زهور وردية متوهجة + بتلات بتتساقط */
function sakura(){_s=83;
  const blossom=(x,y,R,rot,k)=>{let pet='';for(let i=0;i<5;i++){const a=rot+i*Math.PI*2/5;pet+=`<path d="M0 0C${f(R*.5*Math.cos(a-.5))} ${f(R*.5*Math.sin(a-.5))} ${f(R*.95*Math.cos(a-.3))} ${f(R*.95*Math.sin(a-.3))} ${f(R*Math.cos(a))} ${f(R*Math.sin(a))}C${f(R*.95*Math.cos(a+.3))} ${f(R*.95*Math.sin(a+.3))} ${f(R*.5*Math.cos(a+.5))} ${f(R*.5*Math.sin(a+.5))} 0 0Z" fill="${i%2?'#ffd3e6':'#ffb7d5'}" stroke="#ff7fb2" stroke-width=".5"/>`}
    let st='';for(let i=0;i<5;i++){const a=rot+.3+i*Math.PI*2/5;st+=`<circle cx="${f(R*.4*Math.cos(a))}" cy="${f(R*.4*Math.sin(a))}" r=".8" fill="#ffd54a"/>`}
    return `<g transform="translate(${f(x)} ${f(y)})"><g class="${k?'fa-tw':'fa-tw2'}">${pet}<circle r="1.8" fill="#ff5c9a"/>${st}</g></g>`};
  const bp=[],N=44,a0=-3.0,a1=1.15;for(let k=0;k<=N;k++){const t=k/N,a=a0+t*(a1-a0),r=57+Math.sin(t*Math.PI)*3+(1-t)*5;bp.push(P(a,r))}
  const wd=t=>10-6.5*t,top=[],bot=[];bp.forEach((q,k)=>{const t=k/N,a=a0+t*(a1-a0),w=wd(t)/2;top.push(P(a,57+Math.sin(t*Math.PI)*3+(1-t)*5+w));bot.push(P(a,57+Math.sin(t*Math.PI)*3+(1-t)*5-w))});
  const d='M'+top.map(q=>f(q[0])+' '+f(q[1])).join('L')+'L'+bot.reverse().map(q=>f(q[0])+' '+f(q[1])).join('L')+'Z';
  const twig=(t,len,ang)=>{const k=Math.round(t*N),q=bp[k],a=ang;const e=[q[0]+len*Math.cos(a),q[1]+len*Math.sin(a)],m=[q[0]+len*.5*Math.cos(a-.35),q[1]+len*.5*Math.sin(a-.35)];return `<path d="M${f(q[0])} ${f(q[1])}Q${f(m[0])} ${f(m[1])} ${f(e[0])} ${f(e[1])}" stroke="#7a2455" stroke-width="2" stroke-linecap="round" fill="none"/>`};
  let tw='',bl='';[[.12,14,-3.6],[.3,12,-2.2],[.5,15,-1.0],[.66,12,-.1],[.84,13,.6]].forEach(c=>{tw+=twig(c[0],c[1],c[2]);const q=bp[Math.round(c[0]*N)];bl+=blossom(q[0]+c[1]*Math.cos(c[2]-.18),q[1]+c[1]*Math.sin(c[2]-.18),10,c[2]*2,c[0]>.4)});
  [.04,.22,.4,.58,.76,.94].forEach((t,i)=>{const q=bp[Math.round(t*N)];bl+=blossom(q[0],q[1],i%2?8:11,i*1.3,i%2)});
  let leaves='';[.18,.46,.72].forEach((t,i)=>{const q=bp[Math.round(t*N)],a=(a0+t*(a1-a0))+(i%2?1.2:-1.2),R=7,e=[q[0]+R*2*Math.cos(a),q[1]+R*2*Math.sin(a)];leaves+=`<path d="M${f(q[0])} ${f(q[1])}Q${f(q[0]+R*Math.cos(a-.7))} ${f(q[1]+R*Math.sin(a-.7))} ${f(e[0])} ${f(e[1])}Q${f(q[0]+R*Math.cos(a+.7))} ${f(q[1]+R*Math.sin(a+.7))} ${f(q[0])} ${f(q[1])}Z" fill="#f78fb6" opacity=".55"/>`});
  let pet='';for(let k=0;k<9;k++){const a=-1.8+k*.62,q=P(a,66+(k*7%10));pet+=`<path class="fa-pt fa-pt${k%3}" d="M${f(q[0])} ${f(q[1])}q2.6 -1.2 3.6 1.4q-1.6 2.6 -3.6 -1.4Z" fill="#ffc2dc"/>`}
  return `<svg class="frart fa-sk" viewBox="-22 -22 144 144"><circle cx="50" cy="50" r="54" fill="none" stroke="#2a0f24" stroke-width="2.4" opacity=".55"/>
  <path d="${d}" fill="#7a2455" stroke="#3a0d2a" stroke-width=".8" stroke-linejoin="round"/><path d="M${bp.slice(2,N-4).map(q=>f(q[0])+' '+f(q[1])).join('L')}" fill="none" stroke="#ff7fb2" stroke-width=".7" opacity=".7"/>
  ${tw}${leaves}${bl}${pet}</svg>`}


/* 11-13) هالة المحاربين (موسم الهالة): حلقة طاقة + ألسنة هالة بتتراقص + شرر بيطلع. نفس الدالة بـ3 باليتات */
function aura(id,c0,c1,c2,seed){_s=seed;let fl='',sp='';const N=22;
  for(let k=0;k<N;k++){const a=k/N*Math.PI*2+rnd()*.08,h=14+rnd()*16+(k%4===0?9:0),w=.17+rnd()*.07,b1=P(a-w,55),b2=P(a+w,55),t=P(a+(rnd()-.5)*.25,55+h),m1=P(a-w*.5,55+h*.55),m2=P(a+w*.5,55+h*.5);
    fl+=`<path class="fa-fl fa-fl${k%3}" d="M${f(b1[0])} ${f(b1[1])}Q${f(m1[0])} ${f(m1[1])} ${f(t[0])} ${f(t[1])}Q${f(m2[0])} ${f(m2[1])} ${f(b2[0])} ${f(b2[1])}Z" fill="url(#fa${id})"/>`}
  for(let k=0;k<9;k++){const a=-2.6+k*.62+rnd()*.2,q=P(a,64+rnd()*8);sp+=`<circle class="fa-sp fa-sp${k%3}" cx="${f(q[0])}" cy="${f(q[1])}" r="${f(.9+rnd()*1.2)}" fill="${c0}"/>`}
  const st=P(-.8,70),st2=P(2.4,68);
  return `<svg class="frart fa-au" viewBox="-22 -22 144 144" style="filter:drop-shadow(0 0 6px ${c1}cc)"><defs><radialGradient id="fa${id}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${c0}"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${c2}" stop-opacity=".25"/></radialGradient>
  <linearGradient id="fr${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset=".5" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
  <g class="fa-spin2">${fl}</g>
  <circle cx="50" cy="50" r="54.5" fill="none" stroke="#0a0c1f" stroke-width="8"/><circle cx="50" cy="50" r="54.5" fill="none" stroke="url(#fr${id})" stroke-width="5.2"/><circle cx="50" cy="50" r="58.4" fill="none" stroke="${c0}" stroke-width=".9" opacity=".8"/>
  ${sp}
  <g transform="translate(${f(st[0])} ${f(st[1])})"><g class="fa-tw"><path d="${star(0,0,11,2.6,4,-.6)}" fill="${c0}" stroke="${c2}" stroke-width=".8"/></g></g>
  <g transform="translate(${f(st2[0])} ${f(st2[1])})"><g class="fa-tw2"><path d="${star(0,0,7,1.8,4,-.6)}" fill="${c0}"/></g></g></svg>`}
const auraG=()=>aura('G','#fff6b0','#ffb400','#ff6a00',101),auraB=()=>aura('B','#e4fbff','#34c8ff','#2f4bff',103),auraR=()=>aura('R','#ffd0c8','#ff3b4a','#8a0010',107);
/* ===== دفعة جديدة (7 إطارات): كوني، سديم، دخان، معدن شائك، شفرات لهب، ورد قرمزي، جناح الغراب ===== */
const pth=(pts)=>pts.map(p=>f(p[0])+' '+f(p[1])).join('L');
const sparkle=(cx,cy,R,fill,cls)=>`<g transform="translate(${f(cx)} ${f(cy)})"><g class="${cls||'fa-tw'}"><path d="${star(0,0,R,R*.22,4,-Math.PI/2)}" fill="${fill}"/></g></g>`;

/* 12) كوني: حلقة سماء ليلية زرقاء + كوكب لامع بحلقة + نجوم بلورية موصولة بعُقد */
function cosmos(){_s=211;
  const crys=(cx,cy,R,rot)=>`<g transform="translate(${f(cx)} ${f(cy)}) rotate(${rot})"><g class="fa-tw"><path d="${star(0,0,R,R*.48,5,-Math.PI/2)}" fill="url(#fgC2)" stroke="#e6fbff" stroke-width=".9" stroke-linejoin="round"/><path d="${star(0,0,R*.45,R*.2,5,-Math.PI/2)}" fill="#fff" opacity=".85"/></g></g>`;
  const node=(a,r,rad)=>{const p=P(a,r);return `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${rad}" fill="#e9fbff" stroke="#7fd0ff" stroke-width=".9"/>`};
  const s1=P(-.62,66),s2=P(2.5,66),s3=P(2.95,57),n1=P(-.88,62),n2=P(2.18,70),n3=P(3.2,66),n4=P(-.12,66);
  const pl=P(2.42,64);
  let tw='';for(let k=0;k<26;k++){const a=k/26*Math.PI*2+rnd()*.2,r=51.8+rnd()*6.4,p=P(a,r);tw+=`<circle class="fa-sp fa-sp${k%3}" cx="${f(p[0])}" cy="${f(p[1])}" r="${f(.35+rnd()*.7)}" fill="#e6fbff" style="animation-duration:${(2+rnd()*2).toFixed(1)}s"/>`}
  return `<svg class="frart fa-cos" viewBox="-22 -22 144 144"><defs>
  <linearGradient id="fgC1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4aa8ff"/><stop offset=".45" stop-color="#1f4fe0"/><stop offset="1" stop-color="#0a1458"/></linearGradient>
  <linearGradient id="fgC2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4feff"/><stop offset=".55" stop-color="#8fdcff"/><stop offset="1" stop-color="#3a7bff"/></linearGradient>
  <radialGradient id="fgC3" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e9fbff"/><stop offset=".4" stop-color="#6cc8ff"/><stop offset="1" stop-color="#1b3fc8"/></radialGradient></defs>
  <circle cx="50" cy="50" r="55" fill="none" stroke="url(#fgC1)" stroke-width="8"/>
  <circle cx="50" cy="50" r="52.2" fill="none" stroke="#9fe0ff" stroke-width=".8" opacity=".75"/><circle cx="50" cy="50" r="58.4" fill="none" stroke="#0a1458" stroke-width="1.2" opacity=".8"/>
  <circle class="fa-arc" cx="50" cy="50" r="55" fill="none" stroke="#e6fbff" stroke-width="1" stroke-dasharray="1 9 3 14" opacity=".8"/>
  ${tw}
  <path d="M${f(n1[0])} ${f(n1[1])}L${f(s1[0])} ${f(s1[1])}M${f(n2[0])} ${f(n2[1])}L${f(s2[0])} ${f(s2[1])}M${f(n3[0])} ${f(n3[1])}L${f(s3[0])} ${f(s3[1])}M${f(n4[0])} ${f(n4[1])}L${f(s1[0])} ${f(s1[1])}" stroke="#d9f6ff" stroke-width="1.1" stroke-linecap="round" opacity=".9"/>
  ${node(-.88,62,3.2)}${node(2.18,70,3.4)}${node(3.2,66,2.6)}${node(-.12,66,2.4)}
  ${crys(s1[0],s1[1],11,12)}${crys(s2[0],s2[1],9,-18)}${crys(s3[0],s3[1],8,24)}
  <g transform="translate(${f(pl[0])} ${f(pl[1])})"><g class="fa-bob"><circle r="10.5" fill="url(#fgC3)" stroke="#bfeaff" stroke-width=".8"/><ellipse cx="-3.5" cy="-4" rx="4" ry="2.4" fill="#fff" opacity=".55" transform="rotate(-30)"/>
  <ellipse rx="17" ry="4.6" fill="none" stroke="#bfeaff" stroke-width="1.3" stroke-dasharray="2 1.4" transform="rotate(-24)" opacity=".95"/><circle cx="-16" cy="7" r="1.5" fill="#fff" transform="rotate(-24)"/></g></g>
  </svg>`}

/* 13) سديم بنفسجي: حلقة لؤلؤية بنفسجية + أقواس زرقاء + نجمة مجرّة كبيرة + ذرّة بتدور */
function nebula(){_s=223;
  const gal=(cx,cy,R,rot)=>`<g transform="translate(${f(cx)} ${f(cy)}) rotate(${rot})"><g class="fa-tw"><path d="${star(0,0,R,R*.2,4,-Math.PI/2)}" fill="#fff" stroke="#c46bff" stroke-width="1.2" stroke-linejoin="round"/><ellipse rx="${R*.95}" ry="${R*.3}" fill="#3b1a8a" stroke="#7fc8ff" stroke-width="1"/><path d="${star(0,0,R*.62,R*.14,4,-Math.PI/2)}" fill="#fff"/></g></g>`;
  const big=P(-.72,64),at=P(2.4,64),sm=P(3.35,60),sm2=P(2.95,70);
  let bub='';[[ -.2,70,3.4],[.1,66,2.2],[.4,72,2.8],[-1.95,65,3.6]].forEach(c=>{const p=P(c[0],c[1]);bub+=`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${c[2]}" fill="#d6f1ff" stroke="#7fc8ff" stroke-width=".9"/>`});
  const arc=(a,b,r,w,col,o)=>{const p=P(a,r),q=P(b,r);return `<path d="M${f(p[0])} ${f(p[1])}A${r} ${r} 0 ${b-a>Math.PI?1:0} 1 ${f(q[0])} ${f(q[1])}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`};
  return `<svg class="frart fa-nb" viewBox="-22 -22 144 144"><defs>
  <linearGradient id="fgN1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e7c8ff"/><stop offset=".5" stop-color="#b66bff"/><stop offset="1" stop-color="#7a3dff"/></linearGradient>
  <linearGradient id="fgN2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfe8ff"/><stop offset="1" stop-color="#b98bff"/></linearGradient></defs>
  <g class="fa-spin2">${arc(-2.6,-.4,61.5,5,'url(#fgN2)',.9)}${arc(.5,1.6,61.5,3.4,'url(#fgN2)',.7)}${arc(2.5,3.7,61.5,4.4,'url(#fgN2)',.85)}</g>
  <circle cx="50" cy="50" r="55" fill="none" stroke="url(#fgN1)" stroke-width="7.5"/><circle cx="50" cy="50" r="51.6" fill="none" stroke="#fff" stroke-width="1" opacity=".75"/><circle cx="50" cy="50" r="58.6" fill="none" stroke="#7a3dff" stroke-width="1.1" opacity=".9"/>
  <circle class="fa-arc" cx="50" cy="50" r="55" fill="none" stroke="#fff" stroke-width="1.2" stroke-dasharray="6 18 2 12" opacity=".7"/>
  ${bub}${gal(big[0],big[1],17,8)}${gal(sm[0],sm[1],9,-12)}${sparkle(sm2[0],sm2[1],7,'#e7c8ff','fa-tw2')}
  <g transform="translate(${f(at[0])} ${f(at[1])})"><g class="fa-bob"><circle r="9.5" fill="#e7c8ff" stroke="#b66bff" stroke-width="1"/><path d="${star(0,0,13,3,4,-Math.PI/2)}" fill="#3b1a8a" stroke="#7fc8ff" stroke-width=".8"/>
  <g class="fa-spin3"><ellipse rx="17" ry="6" fill="none" stroke="#fff" stroke-width="1.6" transform="rotate(-35)"/><ellipse rx="17" ry="6" fill="none" stroke="#9fe0ff" stroke-width="1.1" transform="rotate(35)"/></g><circle r="2.6" fill="#fff"/></g></g>
  </svg>`}

/* 14) دخان الظل: حلقة حبر سوداء بحافة دخانية + خيوط دخان بتطلع + قطرات */
function smoke(){_s=239;const N=140,o=[],i=[];
  for(let k=0;k<N;k++){const a=k/N*Math.PI*2,n=Math.sin(a*5+1)*1.6+Math.sin(a*11+2)*.9+Math.sin(a*2)*2,t=4.2+3.2*(.5+.5*Math.sin(a*2.2-.8))+rnd()*.9;
    o.push(P(a,55+t*.7+n*.8));i.push(P(a,55-t*.45))}
  const d='M'+pth(o)+'Z M'+pth(i.slice().reverse())+'Z';
  let wisps='';for(let k=0;k<15;k++){const a=k/15*Math.PI*2+rnd()*.25,r0=58+rnd()*3,L=10+rnd()*16,dir=rnd()>.5?1:-1,p0=P(a,r0),p1=P(a+dir*.12,r0+L*.45),p2=P(a+dir*.05,r0+L),w=.8+rnd()*1.3;
    wisps+=`<path class="fa-wp fa-wp${k%3}" d="M${f(p0[0])} ${f(p0[1])}Q${f(p1[0])} ${f(p1[1])} ${f(p2[0])} ${f(p2[1])}" fill="none" stroke="${k%3?'#2b2b33':'#0b0b10'}" stroke-width="${f(w)}" stroke-linecap="round" opacity="${(.55+rnd()*.4).toFixed(2)}"/>`}
  let dots='';for(let k=0;k<22;k++){const a=rnd()*Math.PI*2,r=64+rnd()*10,p=P(a,r);dots+=`<circle class="fa-sp fa-sp${k%3}" cx="${f(p[0])}" cy="${f(p[1])}" r="${f(.4+rnd()*1.5)}" fill="#0b0b10"/>`}
  const gl=P(-.9,60);
  return `<svg class="frart fa-sm" viewBox="-22 -22 144 144"><defs><radialGradient id="fgS" cx=".5" cy=".5" r=".5"><stop offset=".8" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></radialGradient></defs>
  <circle cx="50" cy="50" r="62" fill="url(#fgS)" opacity=".35"/>
  <g class="fa-spin2">${wisps}</g><path d="${d}" fill="#0b0b10" fill-rule="evenodd"/><circle cx="50" cy="50" r="53.8" fill="none" stroke="#6b6b7a" stroke-width=".7" opacity=".7"/>
  <path d="M${pth(Array.from({length:30},(_,k)=>P(-2.2+k*.045,58.5)))}" fill="none" stroke="#fff" stroke-width="1" opacity=".55" stroke-linecap="round"/>
  ${dots}${sparkle(gl[0],gl[1],6,'#fff','fa-tw2')}</svg>`}

/* 15) معدن شائك: حلقة معدنية داكنة بنقوش + عروق حمراء متوهجة + أشواك منحنية حادّة في ركنين */
function barbed(){_s=251;
  const thorn=(a,len,curl,col)=>{const c=P(a,54),rot=a*180/Math.PI+90,w=len>12?4.6:3.8,x=curl*len;
    return `<g transform="translate(${f(c[0])} ${f(c[1])}) rotate(${f(rot)})"><path d="M${-w} 1Q${f(-w*.5+x*.2)} ${f(-len*.55)} ${f(x)} ${f(-len)}Q${f(w*.9+x*.45)} ${f(-len*.4)} ${w} 1Z" fill="${col}" stroke="#d3d7ea" stroke-width=".8" stroke-linejoin="round"/><path d="M0 0Q${f(x*.3)} ${f(-len*.5)} ${f(x*.92)} ${f(-len*.9)}" fill="none" stroke="#fff" stroke-width=".5" opacity=".5"/></g>`};
  let cl='';[[-1.12,10,.5],[-.92,17,.9],[-.7,11,.4],[-.5,16,.7],[-.3,10,.4],[-.1,13,.6],
            [2.15,10,.5],[2.37,17,.9],[2.58,11,.4],[2.8,16,.7],[3.02,10,.4],[3.24,13,.6]].forEach((c,i)=>cl+=thorn(c[0],c[1],c[2],i%2?'url(#fgM2)':'url(#fgM3)'));
  let rune='';for(let k=0;k<30;k++){const a=k/30*Math.PI*2,p=P(a,55),q=P(a,k%2?57:58.5);rune+=`M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}`}
  const vein=(a,b)=>{const pts=[];for(let k=0;k<=24;k++){const t=k/24;pts.push(P(a+(b-a)*t,55+Math.sin(t*14)*1.4))}return 'M'+pth(pts)};
  return `<svg class="frart fa-bb" viewBox="-22 -22 144 144"><defs><linearGradient id="fgM" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a5d70"/><stop offset=".4" stop-color="#1e2030"/><stop offset="1" stop-color="#0a0b12"/></linearGradient><linearGradient id="fgM2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a90ab"/><stop offset="1" stop-color="#2a2d40"/></linearGradient><linearGradient id="fgM3" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e7390"/><stop offset="1" stop-color="#1a1c28"/></linearGradient></defs>
  <circle cx="50" cy="50" r="55" fill="none" stroke="url(#fgM)" stroke-width="8"/><circle cx="50" cy="50" r="59" fill="none" stroke="#a9adc4" stroke-width=".9" opacity=".8"/><circle cx="50" cy="50" r="51.1" fill="none" stroke="#a9adc4" stroke-width=".7" opacity=".6"/>
  <path d="${rune}" stroke="#8a8fa8" stroke-width=".7" opacity=".7"/>
  <g class="fa-red"><path d="${vein(-1.2,.1)}" fill="none" stroke="#ff2b3a" stroke-width="1.5" stroke-linecap="round"/><path d="${vein(2.1,3.4)}" fill="none" stroke="#ff2b3a" stroke-width="1.5" stroke-linecap="round"/></g>
  ${cl}</svg>`}

/* 16) شفرات اللهب: حلقة سوداء + شفرات حمراء حادة ملتوية بتتراقص (أسلوب ستيكر ملتهب) */
function blade(){_s=263;
  const shard=(a,h,sw,w,col)=>{const b1=P(a-w,55),b2=P(a+w,55),t=P(a+sw,55+h),m1=P(a-w*.4+sw*.35,55+h*.5);
    return `<path class="fa-fl fa-fl${((a*7)|0)&1?1:2}" d="M${f(b1[0])} ${f(b1[1])}L${f(m1[0])} ${f(m1[1])}L${f(t[0])} ${f(t[1])}L${f(b2[0])} ${f(b2[1])}Z" fill="${col}"/>`};
  const wgt=a=>{const x=(a+Math.PI*2)%(Math.PI*2);return Math.max(Math.exp(-Math.pow((x-4.2)/.75,2)),Math.exp(-Math.pow((x-.75)/.65,2)),.18)};
  let back='',front='';
  for(let k=0;k<26;k++){const a=-Math.PI+k*(Math.PI*2/26)+rnd()*.08,w=wgt(a);
    back+=shard(a+.04,(5+w*20+rnd()*5),(rnd()-.35)*.3,.11+rnd()*.05,'#6a0008');
    front+=shard(a,(3+w*17+rnd()*4),(rnd()-.35)*.34,.08+rnd()*.05,k%3?'#ff1f2d':'#ff5a3d')}
  return `<svg class="frart fa-bl" viewBox="-22 -22 144 144"><g class="fa-spin2">${back}</g><circle cx="50" cy="50" r="54.5" fill="none" stroke="#0a0204" stroke-width="8.5"/><circle cx="50" cy="50" r="54.5" fill="none" stroke="#ff1f2d" stroke-width="1.6" opacity=".95"/>
  <g>${front}</g>${sparkle(P(-.6,70)[0],P(-.6,70)[1],6,'#ffd0c8','fa-tw2')}</svg>`}

/* 17) ورد قرمزي: حلقة عنّابية بخطوط وردية + وردتين + أسهم + قرنين هلال + نقط متطايرة */
function rosestar(){_s=277;
  const rose=(cx,cy,R,rot)=>{let p='';for(let i=0;i<7;i++){const a=rot+i*Math.PI*2/7;p+=`<path d="M0 0Q${f(R*.7*Math.cos(a-.5))} ${f(R*.7*Math.sin(a-.5))} ${f(R*Math.cos(a))} ${f(R*Math.sin(a))}Q${f(R*.7*Math.cos(a+.5))} ${f(R*.7*Math.sin(a+.5))} 0 0Z" fill="${i%2?'#ff2d6f':'#e01258'}" stroke="#7a0a30" stroke-width=".8"/>`}
    return `<g transform="translate(${f(cx)} ${f(cy)})"><g class="fa-tw2">${p}<path d="M0 0m-.1 0a2 2 0 1 1 3 2a4.2 4.2 0 1 1 -5.4 -3a6.4 6.4 0 1 1 8 4.4" fill="none" stroke="#7a0a30" stroke-width="1" stroke-linecap="round"/></g></g>`};
  const arrow=(a,col)=>{const c=P(a,55),rot=a*180/Math.PI+90;return `<g transform="translate(${f(c[0])} ${f(c[1])}) rotate(${f(rot)})"><path d="M0 -10L9 1L4 1L4 8L-4 8L-4 1L-9 1Z" fill="${col}" stroke="#4d0720" stroke-width="1.3" stroke-linejoin="round"/></g>`};
  const horn=(a,flip)=>{const c=P(a,60),rot=a*180/Math.PI+90;return `<g transform="translate(${f(c[0])} ${f(c[1])}) rotate(${f(rot)}) scale(${flip?-1:1} 1)"><path d="M-4 4Q-9 -8 2 -17Q-2 -8 4 4Z" fill="#0b0a10" stroke="#ff2d6f" stroke-width=".6"/></g>`};
  let dots='';for(let k=0;k<12;k++){const a=rnd()*Math.PI*2,p=P(a,64+rnd()*8);dots+=`<circle class="fa-sp fa-sp${k%3}" cx="${f(p[0])}" cy="${f(p[1])}" r="${f(.8+rnd()*1.6)}" fill="#ff2d6f"/>`}
  const r1=P(-.72,56),r2=P(2.45,56);
  return `<svg class="frart fa-rs" viewBox="-22 -22 144 144"><defs><linearGradient id="fgRs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4d8c"/><stop offset=".5" stop-color="#8a0f3c"/><stop offset="1" stop-color="#3a0518"/></linearGradient></defs>
  <circle cx="50" cy="50" r="55" fill="none" stroke="#2a0412" stroke-width="9"/><circle cx="50" cy="50" r="55" fill="none" stroke="url(#fgRs)" stroke-width="6.4"/><circle cx="50" cy="50" r="55" fill="none" stroke="#ff4d8c" stroke-width="1.6" stroke-dasharray="7 9" opacity=".85" class="fa-arc"/>
  ${horn(-2.35,0)}${horn(-.78,1)}${arrow(-1.55,'#ff2d6f')}${arrow(.05,'#ff6a9a')}${arrow(1.6,'#ff2d6f')}${arrow(3.1,'#d94078')}
  ${rose(r1[0],r1[1],13,.3)}${rose(r2[0],r2[1],13,1.1)}${dots}</svg>`}

/* 18) جناح الغراب: جناح غراب داكن بريش أحمر + جناح لؤلؤي + جواهر ياقوت وكرة بنفسجية بسلاسل */
function raven(){_s=293;
  const fea=(a,r,L,W,fill,stroke,dir)=>{const c=P(a,r),rot=a*180/Math.PI+90+(dir<0?180:0);const s=dir<0?-1:1;
    return `<g transform="translate(${f(c[0])} ${f(c[1])}) rotate(${f(rot)})"><path d="M0 0Q${f(L*.35)} ${f(-W*s)} ${f(L)} ${f(-W*.2*s)}Q${f(L*.6)} ${f(W*.7*s)} 0 0Z" fill="${fill}" stroke="${stroke}" stroke-width=".7" stroke-linejoin="round"/><path d="M1 0L${f(L*.9)} ${f(-W*.16*s)}" stroke="${stroke}" stroke-width=".6" opacity=".8"/></g>`};
  let dark='',pearl='';
  for(let k=0;k<17;k++){const a=1.45+k*.13,L=17+k*1.3,W=8+k*.3;dark+=fea(a,55.5-(k%2)*1.5,L,W,k%3?'#2c0b17':'#4a0f20','#ff4d5a',1)}
  for(let k=0;k<15;k++){const a=1.7+k*.15,L=14+k*1.1,W=6.5+k*.24;dark+=fea(a,52,L,W,'#170710','#a3303f',1)}
  for(let k=0;k<14;k++){const a=-.05-k*.1,L=17+k*1.5,W=8+k*.3;pearl+=fea(a,55.5-(k%2)*1.5,L,W,k%2?'#fff':'#f1dfe8','#c79ab0',-1)}
  for(let k=0;k<12;k++){const a=-.15-k*.12,L=12+k*1.1,W=5.5+k*.22;pearl+=fea(a,52,L,W,'#e6cfe0','#b88aa6',-1)}
  const gem=(a,r,sz,rot,col)=>{const c=P(a,r);return `<g transform="translate(${f(c[0])} ${f(c[1])}) rotate(${rot})"><path d="M0 ${-sz*1.5}L${sz} ${-sz*.2}L0 ${sz*1.3}L${-sz} ${-sz*.2}Z" fill="${col}" stroke="#e9e6f2" stroke-width="1.2" stroke-linejoin="round"/><path d="M0 ${-sz*1.1}L${sz*.35} ${-sz*.2}L0 ${sz*.5}L${-sz*.35} ${-sz*.2}Z" fill="#fff" opacity=".6"/></g>`};
  const orb=P(.5,57);
  const chain=(a0,a1,sag)=>{const pts=[];for(let k=0;k<=14;k++){const t=k/14;pts.push(P(a0+(a1-a0)*t,57+sag*Math.sin(t*Math.PI)))}return `<path d="M${pth(pts)}" fill="none" stroke="#e9e6f2" stroke-width=".9" stroke-dasharray="1.2 1.2" opacity=".9"/>`};
  return `<svg class="frart fa-rv" viewBox="-22 -22 144 144"><defs><radialGradient id="fgO" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#e7c8ff"/><stop offset=".5" stop-color="#8a3dff"/><stop offset="1" stop-color="#2a0a5a"/></radialGradient></defs>
  <circle cx="50" cy="50" r="54" fill="none" stroke="#3a0a18" stroke-width="2.2" opacity=".6"/>
  <g class="fa-wing">${dark}</g><g class="fa-wing2">${pearl}</g>
  ${gem(-1.5708,58,7,0,'#e01a3a')}${gem(1.5708,58,6,180,'#e01a3a')}
  <g transform="translate(${f(orb[0])} ${f(orb[1])})"><g class="fa-tw2"><circle r="9" fill="url(#fgO)" stroke="#2a0a3a" stroke-width="1.6"/><path d="M-3 -5Q3 -2 -1 5Q5 0 2 -6" fill="none" stroke="#f2e1ff" stroke-width="1.3" stroke-linecap="round"/></g></g>
  ${gem(-.2,63,3.4,30,'#a45bff')}${chain(.95,1.5,4)}${chain(-1.45,-.3,3)}${sparkle(P(-2.7,67)[0],P(-2.7,67)[1],5,'#ffd0c8','fa-tw2')}${sparkle(P(-.95,70)[0],P(-.95,70)[1],4.5,'#fff','fa-tw')}
  </svg>`}

export const ART={ink,royal,soul,bolt,heritage,manga,thorn,rage,frost,sakura,auraG,auraB,auraR,cosmos,nebula,smoke,barbed,blade,rosestar,raven};
export const artCache={};
export const artSvg=k=>ART[k]?(artCache[k]||(artCache[k]=ART[k]())):'';
