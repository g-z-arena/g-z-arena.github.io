/* GZ Arena — البيئة والمؤثرات البصرية
   كل شيء مرسوم بالكود (من غير صور): خلفيات متدرّجة، جُزر وبالونات وكواكب وبراكين وأعمدة ثلج في العالم نفسه (بتتحرّك بمنظور صح مع الكاميرا)،
   بحر لزج/حمم/فراغ تحت المنصّات، وجسيمات قدّام الشاشة. كل تحدّي له «ثيم» بألوانه وعناصره. */
const {sin,cos,PI,floor,max,min,abs,sqrt}=Math;
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const rgb=(c,k=1,a=1)=>`rgba(${Math.max(0,Math.min(255,c[0]*k))|0},${Math.max(0,Math.min(255,c[1]*k))|0},${Math.max(0,Math.min(255,c[2]*k))|0},${a})`;
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

export const THEMES={
  race:{sky:['#4cb8ff','#9fe0ff','#ffe3f4'],glow:'#fff1b8',goo:{kind:'syrup',a:'#ff8cc6',b:'#b8208a',foam:'#ffe6f3'},part:'petal',name:'candy'},
  battle:{sky:['#1c0630','#9c2420','#ff9f4a'],glow:'#ffb060',goo:{kind:'lava',a:'#ffb02e',b:'#a80f12',foam:'#fff0a0'},part:'ember',name:'lava'},
  stars:{sky:['#06031c','#1b0e52','#6a2fb0'],glow:'#b9a0ff',goo:{kind:'void'},part:'sparkle',name:'cosmos'},
  tiles:{sky:['#8ed6ff','#d4f4ff','#ffffff'],glow:'#ffffff',goo:{kind:'water',a:'#5fd8ff',b:'#1d55d8',foam:'#ffffff'},part:'snow',aurora:1,name:'ice'}
};

/* ---------- عناصر العالم (جزر، بالونات…) ---------- */
export function makeProps(ch,seed){
  const R=rng(seed^0x51ed),P=[],pick=a=>a[floor(R()*a.length)];
  if(ch==='race'){
    const bc=['#ff5a6e','#ffd23a','#35d0ff','#9a5bff','#2ee59d','#ff9a2e','#ff5cc8'];
    for(let i=0;i<48;i++){const z=-10+i*5+R()*3,sd=i%2?1:-1,x=sd*(14+R()*34),r=R();
      if(r<.32)P.push({k:'island',x,y:-3-R()*8,z,s:3.5+R()*4,c:pick(['#7be0a8','#ffd6f0','#b8f09a','#ffe08a']),d:pick(['tree','lolli','none']),ph:R()*6});
      else if(r<.6)P.push({k:'balloon',x,y:2+R()*13,z,s:.9+R()*.9,c:pick(bc),ph:R()*6});
      else if(r<.82)P.push({k:'cloud',x,y:-9+R()*20,z,s:3+R()*4,ph:R()*6});
      else P.push({k:'lolli',x,y:-1+R()*8,z,s:1.2+R()*.8,c:pick(bc),ph:R()*6})}
    for(let x=-170;x<=170;x+=18)P.push({k:'mount',x:x+R()*6,y:-20,z:250+R()*40,s:14+R()*9,h:20+R()*22,c:pick(['#b9a8ff','#9fd0ff','#ffb8e0','#a8f0c8'])})}
  else if(ch==='battle'){
    P.push({k:'volcano',x:-30,y:-16,z:78,s:22,h:36},{k:'volcano',x:42,y:-16,z:112,s:30,h:50},{k:'volcano',x:6,y:-16,z:170,s:40,h:46});
    for(let i=0;i<24;i++){const a=-.12*PI+R()*1.24*PI,rad=32+R()*20;P.push({k:'pillar',x:cos(a)*rad,y:-14,z:sin(a)*rad,s:1.6+R()*1.6,h:8+R()*8,c:'#3b1a2a',glow:1,ph:R()*6})}
    for(let i=0;i<10;i++)P.push({k:'rock',x:(R()-.5)*90,y:-8+R()*9,z:16+R()*55,s:.7+R()*1.1,ph:R()*6})}
  else if(ch==='stars'){
    for(let i=0;i<8;i++){const sd=i%2?1:-1;P.push({k:'planet',x:sd*(28+R()*34),y:-6+R()*26,z:25+R()*90,s:4+R()*7,c:pick(['#ff7ab8','#5ad1ff','#ffd24a','#8a7bff','#2ee59d']),ring:R()<.5,ph:R()*6})}
    for(let i=0;i<22;i++){const a=-.1*PI+R()*1.2*PI,rad=26+R()*26;P.push({k:'crystal',x:cos(a)*rad,y:-5+R()*16,z:sin(a)*rad+8,s:.9+R()*1.4,c:pick(['#7be0ff','#ff8ad8','#ffe27a','#b69bff']),ph:R()*6})}}
  else{
    for(let i=0;i<22;i++){const a=-.12*PI+R()*1.24*PI,rad=34+R()*22;P.push({k:'spire',x:cos(a)*rad,y:-20,z:sin(a)*rad+8,s:1.8+R()*2.2,h:14+R()*14,ph:R()*6})}
    for(let i=0;i<9;i++){const sd=i%2?1:-1;P.push({k:'island',x:sd*(36+R()*26),y:-10+R()*5,z:4+R()*80,s:4+R()*4,c:'#f4fbff',d:'crystal',ph:R()*6})}
    for(let i=0;i<8;i++)P.push({k:'cloud',x:(R()-.5)*110,y:-14+R()*6,z:6+R()*100,s:5+R()*5,ph:R()*6})}
  return P}

/* ---------- أدوات رسم بالإسقاط ---------- */
const poly=(g,q,style)=>{g.fillStyle=style;g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()};
const ringPts=(x,y,z,r,n,ph)=>{const o=[];for(let i=0;i<n;i++){const a=ph+i/n*PI*2;o.push([x+cos(a)*r,y,z+sin(a)*r])}return o};
const proj=(P3,pts)=>{const o=[];for(const p of pts){const q=P3(p[0],p[1],p[2]);if(!q)return null;o.push(q)}return o};
function cone(g,P3,cam,x,yb,z,r,h,col,up,n=8,k0=1){
  const apex=P3(x,up?yb+h:yb-h,z);if(!apex)return;const base=proj(P3,ringPts(x,yb,z,r,n,.35));if(!base)return;
  for(let i=0;i<n;i++){const a=(i+.5)/n*PI*2+.35,nx=cos(a),nz=sin(a);if(nx*(cam.x-x)+nz*(cam.z-z)<-.2*r)continue;
    const sh=(.62+.38*(-nz*.7-nx*.3))*k0;poly(g,[apex,base[i],base[(i+1)%n]],rgb(col,sh))}}
function pris(g,P3,cam,x,y0,y1,z,r,col,n=6,topCone=0,k0=1){
  const b=proj(P3,ringPts(x,y0,z,r,n,.3)),t=proj(P3,ringPts(x,y1,z,r*(topCone?.82:1),n,.3));if(!b||!t)return;
  for(let i=0;i<n;i++){const a=(i+.5)/n*PI*2+.3,nx=cos(a),nz=sin(a);if(nx*(cam.x-x)+nz*(cam.z-z)<0)continue;const j=(i+1)%n;poly(g,[t[i],t[j],b[j],b[i]],rgb(col,(.6+.4*(-nz*.7-nx*.3))*k0))}
  if(topCone)cone(g,P3,cam,x,y1,z,r*.82,topCone,col,true,n,k0*1.05)}
const ball=(g,P3,x,y,z,r,c1,c2,a=1)=>{const p=P3(x,y,z);if(!p)return null;const R=r*p[3];if(R<.6)return null;const gr=g.createRadialGradient(p[0]-R*.35,p[1]-R*.4,R*.1,p[0],p[1],R);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.globalAlpha=a;g.fillStyle=gr;g.beginPath();g.arc(p[0],p[1],R,0,7);g.fill();g.globalAlpha=1;return[p[0],p[1],R]};

export function drawProp(g,P3,cam,p,now,th){
  const T=now*.001,b=sin(T*1.1+p.ph)*.35;
  switch(p.k){
  case 'island':{const c=hx(p.c),y=p.y+b;cone(g,P3,cam,p.x,y-.4,p.z,p.s*.95,p.s*1.2,hx('#8a6a5a'),false,9);
    const side=proj(P3,ringPts(p.x,y,p.z,p.s,10,0)),side2=proj(P3,ringPts(p.x,y-.5,p.z,p.s*.97,10,0));
    if(side&&side2)for(let i=0;i<10;i++){const a=(i+.5)/10*PI*2;if(cos(a)*(cam.x-p.x)+sin(a)*(cam.z-p.z)<0)continue;poly(g,[side[i],side[(i+1)%10],side2[(i+1)%10],side2[i]],rgb(c,.72))}
    const top=proj(P3,ringPts(p.x,y,p.z,p.s,10,0));if(top){poly(g,top,rgb(c,1.04));const in2=proj(P3,ringPts(p.x,y+.01,p.z,p.s*.78,10,0));if(in2)poly(g,in2,rgb(c,1.14))}
    if(p.d==='tree'){pris(g,P3,cam,p.x,y,y+p.s*.55,p.z,p.s*.1,hx('#8a5a3a'),5);cone(g,P3,cam,p.x,y+p.s*.4,p.z,p.s*.4,p.s*.9,hx('#2ea86a'),true,7);cone(g,P3,cam,p.x,y+p.s*.85,p.z,p.s*.3,p.s*.7,hx('#46d68a'),true,7)}
    else if(p.d==='lolli'){const q=P3(p.x,y,p.z),q2=P3(p.x,y+p.s*1.4,p.z);if(q&&q2){g.strokeStyle='#fff';g.lineWidth=max(1,q[3]*.12);g.beginPath();g.moveTo(q[0],q[1]);g.lineTo(q2[0],q2[1]);g.stroke();const R=p.s*.5*q2[3];for(let k=3;k>=0;k--){g.fillStyle=k%2?'#ff5cc8':'#fff';g.beginPath();g.arc(q2[0],q2[1],R*(k+1)/4,0,7);g.fill()}}}
    else if(p.d==='crystal'){cone(g,P3,cam,p.x,y,p.z,p.s*.22,p.s*.9,hx('#9be7ff'),true,5);cone(g,P3,cam,p.x+p.s*.3,y,p.z+p.s*.1,p.s*.15,p.s*.6,hx('#c9f3ff'),true,5)}
    break}
  case 'balloon':{const y=p.y+b*2,c=hx(p.c),q=P3(p.x,y-p.s,p.z),q2=P3(p.x,y-p.s*4.2,p.z);if(q&&q2){g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=max(1,q[3]*.04);g.beginPath();g.moveTo(q[0],q[1]);g.quadraticCurveTo(q[0]+sin(T+p.ph)*q[3]*.4,(q[1]+q2[1])/2,q2[0],q2[1]);g.stroke()}
    ball(g,P3,p.x,y,p.z,p.s,rgb(c,1.35),rgb(c,.75));const hh=P3(p.x-p.s*.35,y+p.s*.35,p.z);if(hh){g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(hh[0],hh[1],hh[3]*p.s*.18,hh[3]*p.s*.28,-.6,0,7);g.fill()}break}
  case 'lolli':{const y=p.y+b,q=P3(p.x,y-p.s*3.5,p.z),q2=P3(p.x,y,p.z);if(q&&q2){g.strokeStyle='#fff';g.lineWidth=max(1.5,q[3]*.14);g.beginPath();g.moveTo(q[0],q[1]);g.lineTo(q2[0],q2[1]);g.stroke();const R=p.s*q2[3];const c=hx(p.c);for(let k=4;k>=0;k--){g.fillStyle=k%2?'#fff':rgb(c);g.beginPath();g.arc(q2[0],q2[1],R*(k+1)/5,0,7);g.fill()}}break}
  case 'cloud':{const q=P3(p.x+sin(T*.15+p.ph)*3,p.y,p.z);if(!q)break;const R=p.s*q[3];if(R<2)break;g.fillStyle='rgba(255,255,255,.82)';for(const[dx,dy,r]of[[0,0,1],[.9,.15,.8],[-.9,.15,.75],[.4,-.35,.7],[-.4,-.3,.62]]){g.beginPath();g.ellipse(q[0]+dx*R,q[1]+dy*R*.6,r*R*.7,r*R*.42,0,0,7);g.fill()}g.fillStyle='rgba(150,190,255,.18)';g.beginPath();g.ellipse(q[0],q[1]+R*.2,R*1.2,R*.2,0,0,7);g.fill();break}
  case 'mount':{cone(g,P3,cam,p.x,p.y,p.z,p.s,p.h,hx(p.c),true,6,1);break}
  case 'volcano':{const c=hx('#2a1220');cone(g,P3,cam,p.x,p.y,p.z,p.s,p.h,c,true,9,1);const ap=P3(p.x,p.y+p.h,p.z);if(ap){const R=p.s*.28*ap[3],gr=g.createRadialGradient(ap[0],ap[1],0,ap[0],ap[1],R*2.4);gr.addColorStop(0,'rgba(255,200,80,.95)');gr.addColorStop(.35,'rgba(255,110,30,.55)');gr.addColorStop(1,'rgba(255,60,20,0)');g.globalCompositeOperation='lighter';g.fillStyle=gr;g.beginPath();g.arc(ap[0],ap[1],R*2.4,0,7);g.fill();g.globalCompositeOperation='source-over';
      for(let i=0;i<5;i++){const u=((T*.12+i/5)%1);g.fillStyle=`rgba(60,40,50,${.5*(1-u)})`;g.beginPath();g.arc(ap[0]+sin(i*2+T)*R*u*1.4,ap[1]-u*R*5,R*(.5+u*1.5),0,7);g.fill()}}break}
  case 'pillar':{pris(g,P3,cam,p.x,p.y,p.y+p.h,p.z,p.s,hx(p.c),6,p.s*1.2);if(p.glow){const t=P3(p.x,p.y+p.h+p.s*1.2,p.z);if(t){const R=p.s*t[3]*1.2,gr=g.createRadialGradient(t[0],t[1],0,t[0],t[1],R*2);gr.addColorStop(0,'rgba(255,150,50,.65)');gr.addColorStop(1,'rgba(255,80,20,0)');g.globalCompositeOperation='lighter';g.fillStyle=gr;g.beginPath();g.arc(t[0],t[1],R*2,0,7);g.fill();g.globalCompositeOperation='source-over'}}break}
  case 'rock':{const y=p.y+b*3,c=hx('#4a2634');cone(g,P3,cam,p.x,y,p.z,p.s,p.s*1.1,c,true,6);cone(g,P3,cam,p.x,y,p.z,p.s,p.s*1.4,mix(c,[255,120,40],.18),false,6);break}
  case 'planet':{const y=p.y+b*2,c=hx(p.c);if(p.ring){const q=P3(p.x,y,p.z);if(q){g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=max(2,q[3]*p.s*.12);g.beginPath();g.ellipse(q[0],q[1],q[3]*p.s*1.7,q[3]*p.s*.45,-.3,PI,PI*2);g.stroke()}}
    const r=ball(g,P3,p.x,y,p.z,p.s,rgb(mix(c,[255,255,255],.35)),rgb(mix(c,[0,0,40],.5)));
    if(r){g.save();g.beginPath();g.arc(r[0],r[1],r[2],0,7);g.clip();g.strokeStyle='rgba(255,255,255,.14)';g.lineWidth=r[2]*.12;for(let k=-2;k<=2;k++){g.beginPath();g.ellipse(r[0],r[1]+k*r[2]*.3,r[2]*1.1,r[2]*.12,0,0,7);g.stroke()}g.restore()}
    if(p.ring){const q=P3(p.x,y,p.z);if(q){g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=max(2,q[3]*p.s*.12);g.beginPath();g.ellipse(q[0],q[1],q[3]*p.s*1.7,q[3]*p.s*.45,-.3,0,PI);g.stroke()}}break}
  case 'crystal':{const y=p.y+b*2.5,c=hx(p.c),q=P3(p.x,y,p.z);if(q){const R=q[3]*p.s*3,gr=g.createRadialGradient(q[0],q[1],0,q[0],q[1],R);gr.addColorStop(0,rgb(c,1,.35+.15*sin(T*3+p.ph)));gr.addColorStop(1,rgb(c,1,0));g.globalCompositeOperation='lighter';g.fillStyle=gr;g.beginPath();g.arc(q[0],q[1],R,0,7);g.fill();g.globalCompositeOperation='source-over'}
    cone(g,P3,cam,p.x,y,p.z,p.s*.55,p.s*1.3,mix(c,[255,255,255],.25),true,5);cone(g,P3,cam,p.x,y,p.z,p.s*.55,p.s*1.3,c,false,5,.85);break}
  case 'spire':{const c=hx('#bdeaff');pris(g,P3,cam,p.x,p.y,p.y+p.h,p.z,p.s,c,6,p.s*3,1);cone(g,P3,cam,p.x+p.s*1.5,p.y,p.z+p.s*.5,p.s*.7,p.h*.5,hx('#e8fbff'),true,5);break}
  }}

/* ---------- خلفية الشاشة ---------- */
export function backdrop(g,W,H,th,cam,now){
  const T=now*.001,s=th.sky,gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,s[0]);gr.addColorStop(.5,s[1]);gr.addColorStop(1,s[2]);g.fillStyle=gr;g.fillRect(0,0,W,H);
  /* توهّج */
  g.globalCompositeOperation='lighter';{const gx=W*(.78-cam.x*.004),gy=H*.1,R=H*.9,rg=g.createRadialGradient(gx,gy,0,gx,gy,R);const c=hx(th.glow);rg.addColorStop(0,rgb(c,1,.55));rg.addColorStop(.25,rgb(c,1,.16));rg.addColorStop(1,rgb(c,1,0));g.fillStyle=rg;g.fillRect(0,0,W,H)}g.globalCompositeOperation='source-over';
  if(th.name==='cosmos'){const R=rng(77);for(let i=0;i<90;i++){const x=(R()*W*1.2-cam.x*(.5+R())*3+W*10)%W,y=R()*H,tw=.5+.5*sin(T*(1+R()*3)+i);g.fillStyle=`rgba(255,255,255,${.25+.6*tw})`;const r=.6+R()*1.8;g.fillRect(x,y,r,r)}
    for(let i=0;i<4;i++){const x=W*(.15+i*.25),y=H*(.3+.3*sin(i*2.1)),rg=g.createRadialGradient(x,y,0,x,y,H*.6);const c=['#ff5cc8','#5a5cff','#2ee5d0','#b05cff'][i];rg.addColorStop(0,rgb(hx(c),1,.18));rg.addColorStop(1,rgb(hx(c),1,0));g.fillStyle=rg;g.fillRect(0,0,W,H)}}
  if(th.aurora){g.globalCompositeOperation='lighter';for(let k=0;k<3;k++){const col=['#4dffb0','#3ad0ff','#a56bff'][k],y0=H*(.12+k*.1);g.beginPath();g.moveTo(0,y0);for(let x=0;x<=W;x+=W/24)g.lineTo(x,y0+sin(x*.006+T*.4+k*2)*H*.07+sin(x*.013-T*.3)*H*.03);g.lineTo(W,y0+H*.28);g.lineTo(0,y0+H*.28);g.closePath();const ag=g.createLinearGradient(0,y0-H*.08,0,y0+H*.3);ag.addColorStop(0,rgb(hx(col),1,.0));ag.addColorStop(.35,rgb(hx(col),1,.28));ag.addColorStop(1,rgb(hx(col),1,0));g.fillStyle=ag;g.fill()}g.globalCompositeOperation='source-over'}
  if(th.name==='lava'){g.fillStyle='rgba(30,8,20,.35)';for(let i=0;i<5;i++){const x=((i*311+T*14)%(W+500))-250,y=H*(.1+i*.07);g.beginPath();g.ellipse(x,y,170,38,0,0,7);g.ellipse(x+90,y+10,120,30,0,0,7);g.fill()}}}

/* ---------- المنطقة تحت المنصّات ---------- */
export function goo(g,W,H,P3,C,th,cx,cz,now){
  const gk=th.goo;if(gk.kind==='void')return;const T=now*.001,y0=C.killY+2.4,a=hx(gk.a),bb=hx(gk.b),foam=hx(gk.foam);
  const pts=[[-140,y0,cz+1],[140,y0,cz+1],[140,y0,cz+260],[-140,y0,cz+260]].map(p=>P3(...p));if(!pts.every(Boolean))return;
  const top=Math.min(...pts.map(p=>p[1]));const gg=g.createLinearGradient(0,top,0,H);
  gg.addColorStop(0,rgb(mix(hx(th.sky[2]),a,.5),1,.0));gg.addColorStop(.18,rgb(a,1,.78));gg.addColorStop(1,rgb(bb,1,1));g.fillStyle=gg;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill();
  /* موجات */
  g.lineWidth=2;for(let k=0;k<12;k++){const z=cz+5+k*8+((T*1.4)%8),l=P3(-90,y0,z),r=P3(90,y0,z);if(!(l&&r))continue;g.strokeStyle=rgb(foam,1,.2*(1-k/14));g.beginPath();for(let i=0;i<=24;i++){const x=l[0]+(r[0]-l[0])*i/24;g.lineTo(x,l[1]+sin(i*.9+T*2+k)*(3+k*.4))}g.stroke()}
  if(gk.kind==='lava'){g.globalCompositeOperation='lighter';const R=rng(9);for(let i=0;i<16;i++){let x=(R()-.5)*120,z=cz+6+R()*90;g.strokeStyle=`rgba(255,${150+R()*80|0},40,${.35+.3*sin(T*1.5+i)})`;g.lineWidth=2+R()*2;g.beginPath();let ok=0;for(let k=0;k<6;k++){const q=P3(x,y0+.05,z);if(!q)break;ok++;k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);x+=(R()-.5)*8;z+=3+R()*5}if(ok>1)g.stroke()}g.globalCompositeOperation='source-over'}
  /* فقاعات */
  const R=rng(31);for(let i=0;i<18;i++){const x=(R()-.5)*100,z=cz+5+R()*70,ph=R()*6,u=((T*.35+ph)%1),q=P3(x,y0+u*2.2,z);if(!q)continue;const r=q[3]*(.25+R()*.3)*(.4+u*.7);g.globalAlpha=(1-u)*.85;g.strokeStyle=rgb(foam,1,.9);g.fillStyle=rgb(foam,1,.18);g.lineWidth=max(1,r*.18);g.beginPath();g.arc(q[0],q[1],r,0,7);g.fill();g.stroke();g.globalAlpha=1}}

/* ---------- جسيمات قدّام الشاشة ---------- */
const PA=(()=>{const R=rng(5),a=[];for(let i=0;i<44;i++)a.push({x:R(),y:R(),s:.4+R()*.9,v:.4+R()*1.1,ph:R()*6,l:R()<.35});return a})();
export function particles(g,W,H,th,now){
  const T=now*.001,k=th.part,u=H/520;g.save();
  for(const p of PA){const sz=(p.l?5:2.6)*p.s*u;let x,y;
    if(k==='petal'){x=((p.x+T*.03*p.v)%1)*W;y=((p.y+T*.05*p.v)%1)*H;g.fillStyle=`rgba(255,${200+p.s*40|0},${230},${p.l?.75:.45})`;g.save();g.translate(x,y);g.rotate(T*p.v+p.ph);g.beginPath();g.ellipse(0,0,sz*1.5,sz*.7,0,0,7);g.fill();g.restore()}
    else if(k==='ember'){x=((p.x+sin(T*.6+p.ph)*.02)%1)*W;y=H-((p.y+T*.06*p.v)%1)*H;g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,${130+p.s*90|0},40,${(.35+.4*sin(T*5+p.ph))*(p.l?1:.7)})`;g.beginPath();g.arc(x,y,sz*.9,0,7);g.fill();g.globalCompositeOperation='source-over'}
    else if(k==='sparkle'){x=p.x*W;y=p.y*H;const tw=.5+.5*sin(T*(2+p.v*2)+p.ph);g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,255,255,${.7*tw})`;g.beginPath();const r=sz*1.6*tw;g.moveTo(x-r,y);g.lineTo(x,y-r*.22);g.lineTo(x+r,y);g.lineTo(x,y+r*.22);g.closePath();g.moveTo(x,y-r);g.lineTo(x+r*.22,y);g.lineTo(x,y+r);g.lineTo(x-r*.22,y);g.closePath();g.fill();g.globalCompositeOperation='source-over'}
    else{x=((p.x+sin(T*.4+p.ph)*.03+T*.01)%1)*W;y=((p.y+T*.07*p.v)%1)*H;g.fillStyle=`rgba(255,255,255,${p.l?.85:.55})`;g.beginPath();g.arc(x,y,sz*.7,0,7);g.fill()}}
  g.restore()}

/* ---------- تظليل الحواف ---------- */
let VG=null;
export function vignette(g,W,H){if(!VG||VG.width!==W||VG.height!==H){VG=document.createElement('canvas');VG.width=W;VG.height=H;const c=VG.getContext('2d'),r=c.createRadialGradient(W/2,H*.52,Math.min(W,H)*.35,W/2,H*.52,Math.hypot(W,H)*.62);r.addColorStop(0,'rgba(10,4,30,0)');r.addColorStop(1,'rgba(10,4,30,.42)');c.fillStyle=r;c.fillRect(0,0,W,H)}g.drawImage(VG,0,0)}
