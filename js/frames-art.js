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

export const ART={ink,royal,soul,bolt,heritage};
export const artCache={};
export const artSvg=k=>ART[k]?(artCache[k]||(artCache[k]=ART[k]())):'';
