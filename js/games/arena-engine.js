/* GZ Arena — صراع الأرينا: المحرّك
   عالم ثلاثي الأبعاد بسيط (x جنب، y ارتفاع، z قدّام) بيتعرض بكاميرا ورا اللاعب (إسقاط منظور على كانفس 2D).
   كل العوائق والمنصّات المتحرّكة دوال في الزمن (ثواني من بداية الجولة) → نفس الشكل عند كل اللاعبين من غير مزامنة.
   الملف بيحتوي: الألوان، بناء الـ4 تحديات، فيزياء اللاعب، الرسم، ورسم الشخصية «جيلي». */

/* ---------- ألوان الشخصية (جسم، ظل، لمعة) ---------- */
export const COLORS=['#ff5a6e','#ff9a2e','#ffd23a','#8be03a','#2ee59d','#35d0ff','#4d7bff','#9a5bff','#ff5cc8','#f2f4ff','#19b3a0','#c46a3a'];
import {THEMES,makeProps,drawProp,backdrop,goo,particles,vignette} from '/js/games/arena-fx.js?v=2';
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const rgb=(c,k=1,a=1)=>`rgba(${Math.max(0,Math.min(255,c[0]*k))|0},${Math.max(0,Math.min(255,c[1]*k))|0},${Math.max(0,Math.min(255,c[2]*k))|0},${a})`;
const COL=COLORS.map(hx);

/* ---------- أدوات ---------- */
export function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const hs=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const {sin,cos,abs,sqrt,min,max,PI,atan2,floor}=Math;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* ---------- ثوابت الفيزياء ---------- */
export const R=.42,H=1.1,STEP=.55,GRAV=30,JUMP=10.5,SPEED=7.3;

/* ---------- بناء التحديات ---------- */
const bx=(x0,x1,y0,y1,z0,z1,c,o)=>({x0,x1,y0,y1,z0,z1,c:hx(c),...o});
export const CHALLENGES={
  race:{id:'race',name:'سباق الباركور',ico:'🏁',dur:95,desc:'اجري وتخطّى العوائق وعدّي خط النهاية — الأسرع بس بيتأهّل',type:'race'},
  battle:{id:'battle',name:'معركة المنصّة',ico:'🥊',dur:75,desc:'المنصّة بتصغر! اتفادى الذراع الدوّارة وادفع الباقيين برّه — آخر واقف',type:'stand'},
  stars:{id:'stars',name:'لمّ النجوم',ico:'⭐',dur:45,desc:'اجمع أكبر عدد نجوم — نص اللاعبين بس هيكمّلوا',type:'stars'},
  tiles:{id:'tiles',name:'البلاطات الهشّة',ico:'🧊',dur:85,desc:'البلاطة بتقع بعد ما تدوس عليها… ابقى واقف لآخر لحظة',type:'stand'}
};

export function buildCourse(ch,seed,n){
  const rg=rng(seed),C={ch,boxes:[],movers:[],bars:[],winds:[],stars:[],tiles:[],cps:[],killY:-14,finishZ:0,cam:{h:6.8,d:10.5,ah:2.6},sky:['#7fd0ff','#d9f3ff'],goo:['#ff5cc8','#7a2cff'],disc:null,spawns:[]};
  const slab=(x0,x1,z0,z1,top,c1,c2,th=1.2,dc='check')=>{let k=0;for(let z=z0;z<z1-.001;z+=6,k++)C.boxes.push(bx(x0,x1,top-th,top,z,min(z+6,z1),k%2?c1:c2,{deco:dc}))};
  if(ch==='race'){
    C.killY=-12;const ph=()=>rg()*6.28;
    slab(-6,6,-6,12,0,'#5a8cff','#6b9aff');                                  /* خط البداية */
    slab(-6,6,12,44,0,'#41c98a','#52d99a');                                  /* ذراعين دوّارين */
    C.bars.push({cx:0,cz:24,y:0,len:12.4,th:.55,h:.85,ph:ph(),c:hx('#ff5470'),om:t=>1.55,w:t=>1.55*t+C.bars[0].ph});
    C.bars.push({cx:0,cz:36,y:0,len:12.4,th:.55,h:.85,ph:ph(),c:hx('#ff9a2e'),om:t=>-1.9,w:t=>-1.9*t+C.bars[1].ph});
    for(let i=0;i<3;i++){const z=50+i*7.5,p=ph(),per=2.9+i*.35;                /* منصّات متحرّكة فوق فراغ */
      C.movers.push({b:bx(-1.7,1.7,-1,0,z-1.7,z+1.7,['#ffd23a','#ff9a2e','#ffd23a'][i]),ox:t=>sin(t*6.28/per+p)*3.7,oy:t=>0,oz:t=>0})}
    slab(-6,6,70,74,0,'#5a8cff','#6b9aff');
    slab(-6,6,74,100,0,'#a15bff','#b57aff',1.2,'chev');                                 /* حيطان بتتزحلق */
    for(let i=0;i<3;i++){const z=79+i*6.5,p=ph(),per=2.6+i*.3;
      C.movers.push({b:bx(-2.4,2.4,0,1.25,z-.55,z+.55,'#ff3d6a',{deco:'stripe'}),ox:t=>sin(t*6.28/per+p)*3.6,oy:t=>0,oz:t=>0,haz:1})}
    slab(-6,6,100,104,0,'#5a8cff','#6b9aff');
    slab(-1.3,1.3,104,132,0,'#35d0ff','#52dcff',.8,'none');                         /* عارضة ضيّقة + هوا */
    C.winds.push({x0:-4,x1:4,z0:108,z1:116,y:0,ax:16,on:t=>(floor(t/2.2)%2)===0,dir:1});
    C.winds.push({x0:-4,x1:4,z0:118,z1:127,y:0,ax:-16,on:t=>(floor(t/2.2)%2)===1,dir:-1});
    [[-2,135,.55],[1.9,138.6,1.1],[-1.8,142.2,1.65],[2,145.8,2.2],[0,149.4,2.75],[-2.2,153,3.3]].forEach(([x,z,top],i)=>C.boxes.push(bx(x-1.15,x+1.15,top-1,top,z-1.15,z+1.15,i%2?'#ffb43a':'#ff8a3a')));
    slab(-6,6,156,176,3.3,'#5a8cff','#6b9aff');
    C.finishZ=166;C.cps=[{x:0,z:3,y:0},{x:0,z:15,y:0},{x:0,z:72,y:0},{x:0,z:101,y:0},{x:0,z:158,y:3.3}];
    C.endZ=176;C.cam={h:6.6,d:10.5,ah:3.2};C.sky=['#6cc8ff','#e5f6ff'];C.goo=['#ff5cc8','#8a3cff'];
    for(let i=0;i<12;i++)C.spawns.push({x:((i%6)-2.5)*2,y:0,z:3-floor(i/6)*2.2});
  }else if(ch==='battle'){
    C.killY=-10;C.cam={h:12.5,d:12,ah:0};C.sky=['#ffb36b','#ffe3b8'];C.goo=['#ff7a3a','#a3162c'];
    C.disc={cx:0,cz:0,y:0,r:t=>t<10?13:13-6.4*min(1,(t-10)/48),c:['#ff7a5a','#ffb43a']};
    C.bars.push({cx:0,cz:0,y:0,len:12,th:.6,h:1,ph:rg()*6.28,c:hx('#2b2f4a'),om:t=>.9+.025*min(t,40),w:t=>.9*t+.0125*(t<40?t*t:1600+(t-40)*80)+C.bars[0].ph});
    C.bars.push({cx:0,cz:0,y:0,len:6.4,th:.5,h:.62,ph:rg()*6.28,c:hx('#ff3d6a'),om:t=>-1.35,w:t=>-1.35*t+C.bars[1].ph});
    for(let i=0;i<12;i++){const a=i/12*6.283+.2;C.spawns.push({x:cos(a)*9,y:0,z:sin(a)*9})}
  }else if(ch==='stars'){
    C.killY=-10;C.cam={h:12,d:13,ah:0};C.sky=['#8a7bff','#ffd0ff'];C.goo=['#35d0ff','#4d2cff'];
    C.boxes.push(bx(-13,13,-1.4,0,-13,13,'#52d99a',{deco:'check'}));
    C.bars.push({cx:0,cz:0,y:0,len:9.5,th:.5,h:.9,ph:rg()*6.28,c:hx('#ff5470'),om:t=>1.25,w:t=>1.25*t+C.bars[0].ph});
    for(let i=0;i<2;i++){const p=rg()*6.28;C.movers.push({b:bx(-2.2,2.2,0,1,i?7.6:-8.4,i?8.6:-7.4,'#ff9a2e',{deco:'stripe'}),ox:t=>sin(t*1.4+p)*8.2*(i?-1:1),oy:t=>0,oz:t=>0,haz:1})}
    const S=12+n*4,first=n+4;for(let i=0;i<S;i++){let x,z,k=0;do{x=(rg()-.5)*23;z=(rg()-.5)*23;k++}while(k<8&&(x*x+z*z<5||abs(abs(z)-8)<.9&&abs(x)<10));C.stars.push({id:i,x,z,t0:i<first?0:2+(i-first)*(36/max(1,S-first))})}
    for(let i=0;i<12;i++){const a=i/12*6.283;C.spawns.push({x:cos(a)*10,y:0,z:sin(a)*10})}
  }else{
    C.killY=-17;C.cam={h:12.5,d:13,ah:0};C.sky=['#9be7ff','#eaffff'];C.goo=['#35d0ff','#1c4dff'];
    const P=3.9,order=[];for(let L=0;L<2;L++)for(let i=0;i<6;i++)for(let j=0;j<6;j++){const t={id:C.tiles.length,L,x:(i-2.5)*P,z:(j-2.5)*P,top:L?-7:0,fall:Infinity,i,j};C.tiles.push(t);C.boxes.push(Object.assign(bx(t.x-1.7,t.x+1.7,t.top-1,t.top,t.z-1.7,t.z+1.7,(i+j)%2?'#5ad1ff':'#7be0ff',{deco:'ice'}),{tid:t.id}));order.push(t.id)}
    const o2=order.slice().sort(()=>rg()-.5);let up=o2.filter(i=>C.tiles[i].L===0),lo=o2.filter(i=>C.tiles[i].L===1),tt=18,k=0;
    while(up.length||lo.length){const q=(k++%3===2&&lo.length)?lo.pop():up.length?up.pop():lo.pop();C.tiles[q].auto=tt;C.tiles[q].fall=tt+.8;tt+=2.35}
    const ups=C.tiles.filter(t=>t.L===0).sort(()=>rg()-.5);for(let i=0;i<12;i++){const t=ups[i%ups.length];C.spawns.push({x:t.x,y:0,z:t.z})}
  }
  C.props=makeProps(ch,seed);return C}

/* ---------- الصناديق الفعّالة وقت t ---------- */
function mvBox(m,t){const o=m.cur||(m.cur={}),b=m.b,dx=m.ox(t),dy=m.oy(t),dz=m.oz(t);o.x0=b.x0+dx;o.x1=b.x1+dx;o.y0=b.y0+dy;o.y1=b.y1+dy;o.z0=b.z0+dz;o.z1=b.z1+dz;o.c=b.c;o.deco=b.deco;o.haz=m.haz;o.m=m;return o}
export function eachSolid(C,t,cb){
  for(const b of C.boxes){if(b.tid!=null&&t>=C.tiles[b.tid].fall)continue;cb(b)}
  for(const m of C.movers)cb(mvBox(m,t))}
function groundAt(C,t,x,z,yPrev){let best=-1e9,src=null;const mx=.34;
  eachSolid(C,t,b=>{if(b.haz&&b.y1>.6)return;if(b.y1>yPrev+STEP+.001||b.y1<=best)return;if(x<b.x0-mx||x>b.x1+mx||z<b.z0-mx||z>b.z1+mx)return;best=b.y1;src=b});
  if(C.disc){const d=C.disc,dx=x-d.cx,dz=z-d.cz;if(dx*dx+dz*dz<d.r(t)**2&&d.y<=yPrev+STEP&&d.y>best){best=d.y;src={disc:1}}}
  return{top:best,src}}
export function groundTop(C,t,x,z,y){return groundAt(C,t,x,z,y).top}

/* ---------- لاعب ---------- */
export function newPlayer(sp){return{x:sp.x,y:sp.y+.02,z:sp.z,vx:0,vy:0,vz:0,fy:0,onG:true,coy:0,jb:0,stun:0,dash:0,inv:0,sq:0,tum:0,gs:null,knockT:0,ph:0,cp:0,airT:0,fall:0}}
export function knock(P,ix,iz,iy,stun=.8){P.vx=ix;P.vz=iz;P.vy=iy;P.onG=false;P.stun=stun;P.dash=0;P.sq=0;P.tumA=(ix>0?1:-1)*(7+Math.random()*3)}
const segNear=(ax,az,bx_,bz,px,pz)=>{const dx=bx_-ax,dz=bz-az,l2=dx*dx+dz*dz||1,u=clamp(((px-ax)*dx+(pz-az)*dz)/l2,0,1);return[ax+dx*u,az+dz*u]};
/* خطوة فيزيائية للاعب المحلي. I={mx,mz (-1..1), jump(bool ضغطة)} — بترجّع قايمة أحداث */
export function stepPlayer(C,P,I,t,dt){
  const ev=[];P.ph+=dt;if(P.stun>0)P.stun-=dt;if(P.dash>0)P.dash-=dt;if(P.inv>0)P.inv-=dt;if(P.knockT>0)P.knockT-=dt;
  const ctl=P.stun<=0;let tx=0,tz=0;
  if(ctl){let mx=I.mx||0,mz=I.mz||0;const l=sqrt(mx*mx+mz*mz);if(l>1){mx/=l;mz/=l}tx=mx*SPEED;tz=mz*SPEED;if(l>.15)P.fy+=((atan2(mx,mz)-P.fy+PI*3)%(PI*2)-PI)*min(1,dt*14)}
  if(P.dash>0){const sp=15;P.vx=sin(P.fy)*sp;P.vz=cos(P.fy)*sp}
  else if(ctl){const a=P.onG?min(1,dt*11):min(1,dt*3.4);P.vx+=(tx-P.vx)*a;P.vz+=(tz-P.vz)*a}
  else{const f=P.onG?min(1,dt*2.2):0;P.vx-=P.vx*f;P.vz-=P.vz*f}
  if(P.onG)P.coy=.11;else P.coy-=dt;if(I.jump)P.jb=.13;else P.jb-=dt;
  if(ctl&&P.jb>0&&P.coy>0){P.vy=JUMP;P.onG=false;P.coy=0;P.jb=0;P.sq=-1;ev.push('jump')}
  for(const w of C.winds){if(P.x>w.x0&&P.x<w.x1&&P.z>w.z0&&P.z<w.z1&&P.y<w.y+3&&w.on(t))P.vx+=w.ax*dt}
  if(P.gs&&P.gs.m){const m=P.gs.m;P.x+=m.ox(t)-m.ox(t-dt);P.z+=m.oz(t)-m.oz(t-dt)}
  const yPrev=P.y;P.x+=P.vx*dt;P.z+=P.vz*dt;
  /* تصادم أفقي مع الصناديق العالية */
  eachSolid(C,t,b=>{if(b.haz)return;if(P.y+H<=b.y0||P.y+STEP>=b.y1)return;const cx=clamp(P.x,b.x0,b.x1),cz=clamp(P.z,b.z0,b.z1),dx=P.x-cx,dz=P.z-cz,d2=dx*dx+dz*dz;
    if(d2<R*R){if(d2>1e-6){const d=sqrt(d2);P.x=cx+dx/d*R;P.z=cz+dz/d*R}else{const l=P.x-b.x0,r=b.x1-P.x,f=P.z-b.z0,k=b.z1-P.z,m=min(l,r,f,k);if(m===l)P.x=b.x0-R;else if(m===r)P.x=b.x1+R;else if(m===f)P.z=b.z0-R;else P.z=b.z1+R}
      const nx=P.x-cx,nz=P.z-cz;if(nx*P.vx+nz*P.vz<0){const d=sqrt(nx*nx+nz*nz)||1;const dp=(P.vx*nx+P.vz*nz)/d;P.vx-=dp*nx/d;P.vz-=dp*nz/d}}});
  /* رأسي */
  P.vy-=GRAV*dt;P.y+=P.vy*dt;const g=groundAt(C,t,P.x,P.z,yPrev);let was=P.onG;
  if(P.vy<=0&&P.y<=g.top+.001){const imp=-P.vy;P.y=g.top;P.vy=0;if(!P.onG&&imp>6){P.sq=min(1,imp/22);ev.push('land')}P.onG=true;P.gs=g.src;P.airT=0}
  else{P.onG=false;P.gs=null;P.airT+=dt}
  /* الذراع الدوّار والعوائق الخطيرة */
  if(P.inv<=0&&P.knockT<=0){
    for(const b of C.bars){const a=b.w(t),hl=b.len/2,ax=b.cx+cos(a)*hl,az=b.cz+sin(a)*hl,bx2=b.cx-cos(a)*hl,bz2=b.cz-sin(a)*hl,[nx,nz]=segNear(ax,az,bx2,bz2,P.x,P.z),dx=P.x-nx,dz=P.z-nz,d=sqrt(dx*dx+dz*dz);
      if(d<R+b.th/2&&P.y<b.y+b.h&&P.y+H>b.y){const om=b.om(t),rx=nx-b.cx,rz=nz-b.cz,tvx=-om*rz,tvz=om*rx,tl=sqrt(tvx*tvx+tvz*tvz)||1,ux=d>.01?dx/d:0,uz=d>.01?dz/d:1;
        let kx=ux*.7+tvx/tl*.9,kz=uz*.7+tvz/tl*.9;const kl=sqrt(kx*kx+kz*kz)||1;knock(P,kx/kl*9.5,kz/kl*9.5,6.2,.85);P.knockT=.5;ev.push('bump');break}}
    if(P.knockT<=0)for(const m of C.movers){if(!m.haz)continue;const b=mvBox(m,t);if(P.y+H<=b.y0||P.y>=b.y1)continue;const cx=clamp(P.x,b.x0,b.x1),cz=clamp(P.z,b.z0,b.z1),dx=P.x-cx,dz=P.z-cz;
      if(dx*dx+dz*dz<(R+.05)**2){const s=m.ox(t+.02)-m.ox(t-.02)>0?1:-1,fz=dz>=0?1:-1;knock(P,s*9.5+dx*2,fz*3.5,6.2,.8);P.knockT=.5;ev.push('bump');break}}}
  if(P.stun>0)P.tum=(P.tum||0)+(P.tumA||8)*dt*(P.stun>.1?1:0);else P.tum*=max(0,1-dt*10);
  if(P.sq)P.sq*=max(0,1-dt*9);if(abs(P.sq)<.02)P.sq=0;
  if(P.y<C.killY){ev.push('fall')}
  return ev}

/* ---------- الرسم ---------- */
const mixc=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
export function render(g,W,Hh,C,t,cam,ents,fx,now){
  const F=Hh*1.02,cd=C.cam,cy=cam.y+cd.h,cz=cam.z-cd.d,cx=cam.x*.9,tz=cam.z+cd.ah,pitch=atan2(cy-(cam.y+.9),tz-cz),sp=sin(pitch),cp=cos(pitch),oy=Hh*.56;
  const P3=(x,y,z)=>{const rx=x-cx,ry=y-cy,rz=z-cz,d=-ry*sp+rz*cp;if(d<.4)return null;const up=ry*cp+rz*sp,s=F/d;return[W/2+rx*s,oy-up*s,d,s]};
  const NEAR=.45,toCam=(x,y,z)=>{const rx=x-cx,ry=y-cy,rz=z-cz;return[rx,ry*cp+rz*sp,-ry*sp+rz*cp]};
  const clipPoly=pts=>{const c=pts.map(p=>toCam(p[0],p[1],p[2])),out=[];for(let i=0;i<c.length;i++){const a=c[i],b=c[(i+1)%c.length],ia=a[2]>=NEAR,ib=b[2]>=NEAR;if(ia)out.push(a);if(ia!==ib){const k=(NEAR-a[2])/(b[2]-a[2]);out.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,NEAR])}}
    return out.map(q=>{const s=F/q[2];return[W/2+q[0]*s,oy-q[1]*s,q[2],s]})};
  const fillPoly=(pts,style)=>{const q=clipPoly(pts);if(q.length<3)return null;g.fillStyle=style;g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill();return q};
  /* خلفية + بحر */
  const th=THEMES[C.ch]||THEMES.race,camO={x:cx,z:cz};
  backdrop(g,W,Hh,th,cam,now);goo(g,W,Hh,P3,C,th,cx,cz,now);
  const list=[];
  const rc4=(x0,x1,z0,z1,y)=>[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]];
  const deco=(b,y,col,kind,al)=>{const w=b.x1-b.x0,d=b.z1-b.z0;
    if(kind==='check'){const nx=min(8,max(1,Math.round(w/2))),nz=min(8,max(1,Math.round(d/2))),dx=w/nx,dz=d/nz;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)if((i+j)%2)fillPoly(rc4(b.x0+i*dx,b.x0+(i+1)*dx,b.z0+j*dz,b.z0+(j+1)*dz,y),rgb(col,1.28,al*.75))}
    else if(kind==='chev'){const zc0=(b.z0+b.z1)/2;for(let k=0;k<2;k++){const zc=zc0-1.6+k*3.2;fillPoly([[-1.6,y,zc-.7],[0,y,zc+.6],[1.6,y,zc-.7],[1.6,y,zc-1.4],[0,y,zc-.1],[-1.6,y,zc-1.4]],`rgba(255,255,255,${.5*al})`)}}
    else if(kind==='ice'){fillPoly([[b.x0+.4,y,b.z0+.3],[b.x0+.85,y,b.z0+.3],[b.x0+2.2,y,b.z0+2.4],[b.x0+1.75,y,b.z0+2.4]],'rgba(255,255,255,.38)');fillPoly([[b.x0+1.1,y,b.z0+.3],[b.x0+1.3,y,b.z0+.3],[b.x0+2.4,y,b.z0+1.7],[b.x0+2.2,y,b.z0+1.7]],'rgba(255,255,255,.28)')}
    else if(kind==='stripe'){const n=8,dx=w/n;for(let i=0;i<n;i+=2)fillPoly([[b.x0+i*dx,y,b.z0],[b.x0+(i+1)*dx,y,b.z0],[b.x0+(i+1)*dx,y,b.z1],[b.x0+i*dx,y,b.z1]],'rgba(30,10,40,.5)')}};
  const prism=(poly,y0,y1,col,key,o={})=>{
    list.push({k:key,y:y0,f(){
      const n=poly.length;let cxs=0,czs=0;poly.forEach(p=>{cxs+=p[0];czs+=p[1]});cxs/=n;czs/=n;
      const fa=[];for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n],ex=b[0]-a[0],ez=b[1]-a[1];let nx=ez,nz=-ex;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(nx*(mx-cxs)+nz*(mz-czs)<0){nx=-nx;nz=-nz}const nl=sqrt(nx*nx+nz*nz)||1;nx/=nl;nz/=nl;
        if(nx*(cx-mx)+nz*(cz-mz)>0)fa.push({i,d:(mx-cx)*(mx-cx)+(mz-cz)*(mz-cz),sh:.62+.3*(-nx*.35-nz*.75)})}
      fa.sort((p,q)=>q.d-p.d);
      for(const f of fa){const a=poly[f.i],b=poly[(f.i+1)%n];fillPoly([[a[0],y1,a[1]],[b[0],y1,b[1]],[b[0],y0,b[1]],[a[0],y0,a[1]]],rgb(col,f.sh*(o.dark||1)))}
      if(cy>y1){const al=o.alpha||1,tk=o.top||1.08;let q;const b=o.b;
        if(b&&!o.nob){const w=b.x1-b.x0,d=b.z1-b.z0,ins=min(.15,w*.16,d*.16),rc=(x0,x1,z0,z1)=>[[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]];
          q=fillPoly(rc(b.x0,b.x1,b.z0,b.z1),rgb(col,tk*.86,al));fillPoly(rc(b.x0+ins,b.x1-ins,b.z0+ins,b.z1-ins),rgb(col,tk*1.07,al));
          if(q){g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=max(1,q[0][3]*.03);g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.stroke()}
          if(o.deco&&o.deco!=='none'&&b.z1>cz+.5&&b.z0<cz+48)deco(b,y1+.004,col,o.deco,al)}
        else{q=fillPoly(poly.map(p=>[p[0],y1,p[1]]),rgb(col,tk,al));if(q){g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=max(1,q[0][3]*.04);g.stroke()}}}
      if(o.after)o.after()}})};
  const boxPoly=b=>[[b.x0,b.z0],[b.x1,b.z0],[b.x1,b.z1],[b.x0,b.z1]];
  const inView=(z0,z1)=>z1>cz+.5&&z0<cz+95;
  /* قرص المنصّة */
  if(C.disc){const d=C.disc,r=d.r(t),segs=44,poly=[];for(let i=0;i<segs;i++){const a=i/segs*6.283;poly.push([d.cx+cos(a)*r,d.cz+sin(a)*r])}
    const dc=hx(d.c[0]);list.push({k:1e9,y:-5,f(){
      for(let i=0;i<segs;i++){const j=(i+1)%segs,mz=(poly[i][1]+poly[j][1])/2;if(mz>d.cz)continue;fillPoly([[poly[i][0],d.y,poly[i][1]],[poly[j][0],d.y,poly[j][1]],[poly[j][0],d.y-1.4,poly[j][1]],[poly[i][0],d.y-1.4,poly[i][1]]],rgb(dc,.55+.12*cos(i/segs*6.283)))}
      const q=fillPoly(poly.map(p=>[p[0],d.y,p[1]]),rgb(dc));
      if(q){g.strokeStyle=t>8&&t<60?'rgba(255,60,60,.9)':'rgba(255,255,255,.7)';g.lineWidth=max(2,q[0][3]*.14);g.stroke()}
      for(let k=1;k<=3;k++){const rr=r*(1-k*.22);if(rr<1)break;const ring=[];for(let i=0;i<segs;i++){const a=i/segs*6.283;ring.push([d.cx+cos(a)*rr,d.y+.01,d.cz+sin(a)*rr])}fillPoly(ring,rgb(k%2?hx(d.c[1]):dc,1,.9))}}})}
  /* الصناديق الثابتة والمتحرّكة */
  for(const b of C.boxes){if(b.tid!=null){const tl=C.tiles[b.tid];const ft=tl.fall;if(t>=ft){const u=t-ft;if(u>1.6)continue;const dy=-.5*GRAV*u*u*.6;const al=1-u/1.6;prism(boxPoly(b),b.y0+dy,b.y1+dy,b.c,b.z1+.01-1.5*(1-al),{alpha:al,dark:.9});continue}
      const warn=ft-t<1&&ft<1e8;const sh=warn?sin(t*55)*.07:0,c=warn?mixc(b.c,[255,80,60],1-(ft-t)):b.c;const bb={x0:b.x0+sh,x1:b.x1+sh,y0:b.y0-(warn?.15*(1-(ft-t)):0),y1:b.y1-(warn?.15*(1-(ft-t)):0),z0:b.z0,z1:b.z1};prism(boxPoly(bb),bb.y0,bb.y1,c,b.z1+.01,{b:bb,deco:b.deco});continue}
    if(!inView(b.z0,b.z1))continue;prism(boxPoly(b),b.y0,b.y1,b.c,b.z1,{b,deco:b.deco})}
  for(const m of C.movers){const b={...mvBox(m,t)};if(!inView(b.z0,b.z1))continue;prism(boxPoly(b),b.y0,b.y1,b.haz?mixc(b.c,[255,255,255],(sin(now*.012)+1)*.06):b.c,b.z1+.02,{b,deco:b.deco})}
  /* ذراع دوّار */
  for(const b of C.bars){const a=b.w(t),hl=b.len/2,ux=cos(a),uz=sin(a),px=-uz*b.th/2,pz=ux*b.th/2,poly=[[b.cx+ux*hl+px,b.cz+uz*hl+pz],[b.cx+ux*hl-px,b.cz+uz*hl-pz],[b.cx-ux*hl-px,b.cz-uz*hl-pz],[b.cx-ux*hl+px,b.cz-uz*hl+pz]];
    prism(poly,b.y+.05,b.y+b.h,b.c,b.cz+.4,{nob:1,after(){const yy=b.y+b.h+.01,nS=9;for(let i=1;i<nS;i+=2){const s0=-hl+i*b.len/nS,s1=-hl+(i+1)*b.len/nS;fillPoly([[b.cx+ux*s0+px,yy,b.cz+uz*s0+pz],[b.cx+ux*s1+px,yy,b.cz+uz*s1+pz],[b.cx+ux*s1-px,yy,b.cz+uz*s1-pz],[b.cx+ux*s0-px,yy,b.cz+uz*s0-pz]],'rgba(255,255,255,.88)')}const mid=P3(b.cx,b.y+b.h+.02,b.cz);if(mid){g.fillStyle='#ffd24a';g.beginPath();g.arc(mid[0],mid[1],mid[3]*.34,0,7);g.fill()}}});
    const p1=P3(b.cx,b.y+b.h,b.cz);if(p1){}}
  /* رياح */
  for(const w of C.winds){if(!inView(w.z0,w.z1)||!w.on(t))continue;list.push({k:(w.z0+w.z1)/2+5,y:1,f(){g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2.2;g.lineCap='round';for(let i=0;i<9;i++){const z=w.z0+(w.z1-w.z0)*((i*.37+.1)%1),xs=((now*.0035*(w.dir)+i*.31)%1+1)%1,x=w.x0+(w.x1-w.x0)*xs,a=P3(x,w.y+.9+(i%3)*.5,z),b2=P3(x+w.dir*1.4,w.y+.9+(i%3)*.5,z);if(a&&b2){g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b2[0],b2[1]);g.stroke()}}}})}
  /* نجوم */
  for(const s of C.stars){if(s.got||t<s.t0)continue;list.push({k:s.z,y:1,f(){const p=P3(s.x,.95+sin(now*.004+s.id)*.15,s.z);if(!p)return;const r=p[3]*.5,w=abs(cos(now*.003+s.id*1.7));g.save();g.translate(p[0],p[1]);g.shadowColor='#ffd24a';g.shadowBlur=14;g.fillStyle='#ffd24a';g.strokeStyle='#ff9a2e';g.lineWidth=max(1.5,r*.12);g.beginPath();for(let i=0;i<10;i++){const rr=i%2?r*.45:r,a=-PI/2+i*PI/5;g.lineTo(cos(a)*rr*(.35+.65*w),sin(a)*rr)}g.closePath();g.fill();g.stroke();g.restore();
      const sp=P3(s.x,0,s.z);if(sp){g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(sp[0],sp[1],r*.5,r*.18,0,0,7);g.fill()}}})}
  /* خط النهاية */
  if(C.finishZ&&inView(C.finishZ-1,C.finishZ+1)){const fz=C.finishZ;list.push({k:fz+.2,y:2,f(){const y0=3.3,L=-6,Rr=6,a=P3(L,y0,fz),b=P3(Rr,y0,fz),a2=P3(L,y0+4.6,fz),b2=P3(Rr,y0+4.6,fz);if(!(a&&b&&a2&&b2))return;
      const tw=max(2,a[3]*.45);g.fillStyle='#2b2f4a';g.fillRect(a[0]-tw/2,a2[1],tw,a[1]-a2[1]);g.fillRect(b[0]-tw/2,b2[1],tw,b[1]-b2[1]);
      const bh=a[3]*1.1;for(let i=0;i<16;i++){const x0=a2[0]+(b2[0]-a2[0])*i/16,x1=a2[0]+(b2[0]-a2[0])*(i+1)/16;for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#fff':'#111';g.fillRect(x0,a2[1]-bh*(1-j*.5)+bh*.5*j,x1-x0+1,bh*.5)}}
      g.fillStyle='#ffd24a';g.font=`900 ${max(11,a[3]*.9)}px Changa`;g.textAlign='center';g.lineWidth=max(3,a[3]*.14);g.strokeStyle='#2b1060';g.lineJoin='round';g.strokeText('FINISH',(a2[0]+b2[0])/2,a2[1]-bh-6);g.fillText('FINISH',(a2[0]+b2[0])/2,a2[1]-bh-6)}});
    const A=P3(-6,3.3,fz),B=P3(6,3.3,fz);if(A&&B)list.push({k:fz+8,y:0,f(){const q=P3(0,3.32,fz);if(!q)return;g.fillStyle='rgba(255,255,255,.35)';const a=P3(-6,3.32,fz-.5),b=P3(6,3.32,fz-.5),c=P3(6,3.32,fz+.5),d=P3(-6,3.32,fz+.5);if(a&&b&&c&&d){g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.fill()}}})}
  /* مؤثّرات */
  for(const f of fx){const age=(now-f.t)/1000;if(age>f.l||age<0)continue;list.push({k:f.z-.2,y:f.y,f(){const p=P3(f.x,f.y+age*(f.up||1.2),f.z);if(!p)return;const u=age/f.l;g.globalAlpha=1-u;
      if(f.k==='ring'){g.strokeStyle=f.c||'#fff';g.lineWidth=3;g.beginPath();g.ellipse(p[0],p[1],p[3]*(.3+u*1.6),p[3]*(.12+u*.6),0,0,7);g.stroke()}
      else if(f.k==='splash'){g.strokeStyle=f.c||'#fff';g.lineWidth=3;for(let i=0;i<3;i++){const u2=max(0,u-i*.12);if(u2<=0)continue;g.globalAlpha=(1-u)*(1-i*.25);g.beginPath();g.ellipse(p[0],p[1],p[3]*(.4+u2*2.6),p[3]*(.15+u2*.9),0,0,7);g.stroke()}g.globalAlpha=1-u;g.fillStyle=f.c||'#fff';for(let i=0;i<9;i++){const a=i/9*6.283+f.id,h=sin(u*PI)*p[3]*(1.2+i%3*.5),rr=p[3]*(.3+u*1.4);g.beginPath();g.arc(p[0]+cos(a)*rr,p[1]-h+sin(a)*rr*.3,max(1.5,p[3]*.12*(1-u)),0,7);g.fill()}}
      else if(f.k==='dust'){g.fillStyle='rgba(255,255,255,.7)';const rr=p[3]*(.12+u*.35);g.beginPath();g.arc(p[0],p[1],rr,0,7);g.fill()}
      else if(f.k==='txt'){g.fillStyle=f.c||'#ffd24a';g.font=`900 ${max(13,p[3]*.55)}px Changa`;g.textAlign='center';g.fillText(f.s,p[0],p[1])}
      else{g.fillStyle=f.c||'#fff';for(let i=0;i<7;i++){const a=i/7*6.283+f.id,rr=p[3]*(.15+u*.9);g.beginPath();g.arc(p[0]+cos(a)*rr,p[1]+sin(a)*rr*.6-u*p[3]*.4,max(1.5,p[3]*.1*(1-u)),0,7);g.fill()}}
      g.globalAlpha=1}})}
  /* عناصر البيئة */
  for(const p of C.props||[]){if(p.z<cz-6||p.z>cz+280)continue;const q=P3(p.x,p.y,p.z);if(!q||q[2]<8+(p.s||1)*3+(p.h||0)*.3)continue;list.push({k:p.k==='mount'||p.k==='volcano'?p.z+500:p.z,y:p.y,f(){drawProp(g,P3,camO,p,now,th)}})}
  /* الشخصيات */
  for(const e of ents)list.push({k:e.z,y:e.y+.5,f(){jelly(g,P3,C,t,e,now)}});
  list.sort((a,b)=>b.k-a.k||a.y-b.y);for(const it of list)it.f();
  particles(g,W,Hh,th,now);vignette(g,W,Hh);
  return P3}

/* ---------- جيلي: الشخصية ---------- */
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
export function drawJellyShape(g,cx,by,s,col,o){
  /* cx,by = وسط وأسفل الجسم بالبكسل، s = حجم الوحدة بالبكسل. o: fy,run,ph,stun,air,tum,sq,face(0..1),vy,ghost */
  const c=COL[col%COL.length],bw=.9*s,bh=1.12*s,sq=o.sq||0,w=bw*(1+sq*.22),h=bh*(1-sq*.2),leg=sin(o.ph*13)*(o.run?1:0)*.17*s,arm=sin(o.ph*13+PI)*(o.run?1:0)*.2*s;
  g.save();g.translate(cx,by);if(o.tum)g.rotate(o.tum);
  /* أرجل */
  g.fillStyle=rgb(c,.72);for(const sd of[-1,1]){const lx=sd*w*.2,ly=-.06*s-(sd*leg>0?abs(leg)*.9:0);g.beginPath();g.ellipse(lx,ly,.15*s,.12*s,0,0,7);g.fill()}
  /* أذرع */
  const aup=o.air||o.stun>0;for(const sd of[-1,1]){g.fillStyle=rgb(c,.82);g.beginPath();g.ellipse(sd*w*.54,-h*.5+(aup?-.2*s:arm*sd*.5+.05*s),.11*s,.17*s,sd*(aup?.9:.25),0,7);g.fill()}
  /* جسم */
  const x0=-w/2,y0=-h-.04*s,gr=g.createLinearGradient(x0,y0,x0+w,y0+h);gr.addColorStop(0,rgb(c,1.22));gr.addColorStop(.55,rgb(c,1));gr.addColorStop(1,rgb(c,.68));
  g.shadowColor=rgb(c,1,.55);g.shadowBlur=s*.1;g.fillStyle=gr;rr(g,x0,y0,w,h,w*.5);g.fill();g.shadowBlur=0;
  g.strokeStyle=rgb(c,.55);g.lineWidth=max(1,s*.04);g.stroke();
  /* لمعة */
  g.fillStyle='rgba(255,255,255,.42)';g.beginPath();g.ellipse(x0+w*.3,y0+h*.2,w*.11,h*.1,-.6,0,7);g.fill();
  /* إكسسوار مميّز لكل لون (عشان تفرّق اللاعبين بسهولة) */
  const ai=col%COL.length,hy=y0,hw=w,sw=Math.sin(o.ph*5),tri=(a,b2,c2)=>{g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b2[0],b2[1]);g.lineTo(c2[0],c2[1]);g.closePath();g.fill()};
  g.lineWidth=max(1,s*.035);g.strokeStyle='rgba(30,10,60,.55)';
  if(ai===0){g.fillStyle='#fff';tri([-.2*s,hy+.04*s],[.2*s,hy+.04*s],[0,hy-.5*s]);g.stroke();g.fillStyle='#ff3d6a';tri([-.1*s,hy-.14*s],[.1*s,hy-.14*s],[0,hy-.5*s]);g.fillStyle='#ffd24a';g.beginPath();g.arc(0,hy-.52*s,.06*s,0,7);g.fill()}
  else if(ai===1){g.fillStyle=rgb(c,.85);for(const sd of[-1,1]){tri([sd*hw*.5,hy+.12*s],[sd*hw*.16,hy+.02*s],[sd*hw*.46,hy-.24*s]);g.stroke();g.fillStyle='#ff9fb8';tri([sd*hw*.42,hy+.06*s],[sd*hw*.26,hy+.03*s],[sd*hw*.43,hy-.12*s]);g.fillStyle=rgb(c,.85)}}
  else if(ai===2){g.fillStyle='#ff5a6e';g.beginPath();g.ellipse(0,hy+.02*s,hw*.34,.15*s,0,PI,PI*2);g.fill();g.stroke();g.strokeStyle='#fff';g.lineWidth=max(1.5,s*.04);g.beginPath();g.moveTo(0,hy-.12*s);g.lineTo(0,hy-.2*s);g.stroke();g.fillStyle='#ffd24a';const ba=o.ph*(o.air?30:10);for(const sd of[-1,1]){g.beginPath();g.ellipse(sd*Math.cos(ba)*.17*s,hy-.21*s,.18*s*Math.abs(Math.cos(ba))+.02*s,.03*s,0,0,7);g.fill()}}
  else if(ai===3){g.fillStyle='#34d97a';for(const sd of[-1,1]){g.save();g.translate(0,hy+.02*s);g.rotate(sd*(.7+.12*sw));g.beginPath();g.ellipse(0,-.15*s,.07*s,.17*s,0,0,7);g.fill();g.stroke();g.restore()}}
  else if(ai===4){g.strokeStyle='#2b2f4a';g.lineWidth=max(2,s*.07);g.beginPath();g.arc(0,hy+h*.38,hw*.58,PI*1.02,PI*1.98);g.stroke();g.fillStyle='#ff5470';for(const sd of[-1,1]){g.beginPath();g.ellipse(sd*hw*.54,hy+h*.38,.09*s,.14*s,0,0,7);g.fill();g.strokeStyle='#1a1c30';g.lineWidth=max(1,s*.03);g.stroke()}}
  else if(ai===5){for(const sd of[-1,1]){g.save();g.translate(sd*hw*.2,hy+.04*s);g.rotate(sd*(.18+.06*sw));g.fillStyle='#fff';g.beginPath();g.ellipse(0,-.28*s,.1*s,.3*s,0,0,7);g.fill();g.stroke();g.fillStyle='#ffb0c8';g.beginPath();g.ellipse(0,-.28*s,.05*s,.22*s,0,0,7);g.fill();g.restore()}}
  else if(ai===6){g.fillStyle='#2b6cff';g.beginPath();g.ellipse(0,hy+.04*s,hw*.4,.2*s,0,PI,PI*2);g.fill();g.stroke();const fv2=o.face==null?1:o.face;g.fillStyle='#1c4fcc';g.beginPath();g.ellipse(sin(o.fy||0)*hw*.18,hy+.03*s,hw*.42,.05*s,0,0,7);g.fill()}
  else if(ai===7){g.fillStyle='#ff3d3d';for(const sd of[-1,1]){tri([sd*hw*.36,hy+.06*s],[sd*hw*.14,hy+.01*s],[sd*hw*.3,hy-.22*s]);g.stroke()}}
  else if(ai===8){g.fillStyle='#ff3d9a';g.save();g.translate(hw*.24,hy+.04*s);for(const sd of[-1,1]){tri([0,0],[sd*.2*s,-.12*s],[sd*.2*s,.1*s])}g.fillStyle='#ffd0ec';g.beginPath();g.arc(0,0,.05*s,0,7);g.fill();g.restore()}
  else if(ai===9){g.fillStyle='#fff';for(const[dx,dy,r]of[[-.16,-.1,.13],[.16,-.1,.13],[0,-.2,.17],[-.08,-.02,.12],[.08,-.02,.12]]){g.beginPath();g.arc(dx*s,hy+dy*s,r*s,0,7);g.fill()}g.fillStyle='#e9ecff';g.fillRect(-.2*s,hy-.01*s,.4*s,.07*s)}
  else if(ai===10){g.save();g.translate(-hw*.26,hy+.05*s);for(let k=0;k<6;k++){g.rotate(PI/3);g.fillStyle='#fff';g.beginPath();g.arc(.09*s,0,.065*s,0,7);g.fill()}g.fillStyle='#ffd24a';g.beginPath();g.arc(0,0,.055*s,0,7);g.fill();g.restore()}
  else{g.strokeStyle=rgb(c,.6);g.lineWidth=max(1.4,s*.05);g.beginPath();g.moveTo(0,y0+s*.02);g.quadraticCurveTo(w*.08,y0-s*.17,w*.02+sw*s*.03,y0-s*.24);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(w*.02+sw*s*.03,y0-s*.26,s*.07,0,7);g.fill();g.fillStyle=rgb(c,1);g.beginPath();g.arc(w*.02+sw*s*.03,y0-s*.26,s*.045,0,7);g.fill()}
  /* الوش أو الضهر */
  const fv=o.face==null?1:o.face;
  if(fv>-.25){const ex=sin(o.fy||0)*w*.2,sc=clamp(fv+.25,0,1),ey=y0+h*.34,er=.15*s;
    for(const sd of[-1,1]){const x=ex+sd*w*.2*(.6+.4*sc);g.fillStyle='#fff';g.beginPath();g.ellipse(x,ey,er*(.5+.5*sc),er*1.15,0,0,7);g.fill();
      if(o.stun>0){g.strokeStyle='#241040';g.lineWidth=max(1.2,s*.04);g.beginPath();g.moveTo(x-er*.4,ey-er*.4);g.lineTo(x+er*.4,ey+er*.4);g.moveTo(x+er*.4,ey-er*.4);g.lineTo(x-er*.4,ey+er*.4);g.stroke()}
      else{g.fillStyle='#241040';g.beginPath();g.ellipse(x+(o.look||0)*er*.3,ey+er*.15,er*.5*(.5+.5*sc),er*.72,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x-er*.1,ey-er*.2,er*.2,0,7);g.fill()}}
    if(sc>.3){g.strokeStyle='#241040';g.fillStyle='#4a1030';g.lineWidth=max(1.2,s*.045);const my=y0+h*.58;
      if(o.stun>0||o.air&&o.vy<-4){g.beginPath();g.ellipse(ex,my+s*.02,.09*s*sc,.11*s,0,0,7);g.fill()}
      else{g.beginPath();g.arc(ex,my-.03*s,.12*s*sc,.15,PI-.15);g.stroke()}
      g.fillStyle='rgba(255,90,130,.38)';g.beginPath();g.ellipse(ex-w*.3,my-.02*s,.07*s*sc,.05*s,0,0,7);g.ellipse(ex+w*.3,my-.02*s,.07*s*sc,.05*s,0,0,7);g.fill()}}
  else{g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=max(1.5,s*.07);g.beginPath();g.moveTo(-w*.18,y0+h*.3);g.lineTo(-w*.18,y0+h*.62);g.moveTo(w*.18,y0+h*.3);g.lineTo(w*.18,y0+h*.62);g.stroke();
    g.fillStyle=rgb(c,.82);g.beginPath();g.ellipse(0,y0+h*.76,w*.3,h*.1,0,0,7);g.fill()}
  g.restore()}
function jelly(g,P3,C,t,e,now){
  const b=P3(e.x,e.y,e.z),gp=e.gy>-1e8?P3(e.x,e.gy,e.z):null;if(!b)return;const s=b[3];
  if(gp){const k=clamp(1-(e.y-e.gy)/5,.25,1);g.fillStyle=`rgba(0,0,0,${.28*k})`;g.beginPath();g.ellipse(gp[0],gp[1],s*.42*k,s*.15*k,0,0,7);g.fill()}
  g.save();if(e.alpha!=null)g.globalAlpha=e.alpha;
  drawJellyShape(g,b[0],b[1],s,e.col,{fy:e.fy,face:-cos(e.fy||0),run:e.run,ph:e.ph,stun:e.stun,air:e.air,vy:e.vy,tum:e.tum,sq:e.sq,look:sin(e.fy||0)});
  g.restore();
  if(e.name){const fs=clamp(s*.34,10,17);g.font=`800 ${fs}px Cairo`;g.textAlign='center';const w=g.measureText(e.name).width+12,x=b[0],y=b[1]-s*1.66;
    g.fillStyle=e.me?'rgba(46,229,157,.92)':'rgba(10,8,32,.72)';rr(g,x-w/2,y-fs*.95,w,fs*1.35,fs*.6);g.fill();g.fillStyle=e.me?'#042a1a':'#fff';g.fillText(e.name,x,y);if(e.mark){g.font=`${fs*1.2}px serif`;g.fillText(e.mark,x,y-fs*1.15)}}}

/* أيقونة جيلي جاهزة (data URL) للبوديوم والنتايج */
const JU={};
export function jellyURL(col,sz=96,pose){const k=col+'|'+sz+(pose||'');if(JU[k])return JU[k];const cv=document.createElement('canvas');cv.width=cv.height=sz;const g=cv.getContext('2d');
  drawJellyShape(g,sz/2,sz*.9,sz*.7,col,{fy:PI,face:1,ph:0,air:pose==='cheer',look:0});return JU[k]=cv.toDataURL()}
