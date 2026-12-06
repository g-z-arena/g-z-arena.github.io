/* يولّد أصول لعبة "المخادع الأفضل" (الإصدار 2 — شخصيات 32px مظلّلة + أثاث بأجسام صلبة وعمق):
   assets/impostor/{map.png (الأرضية والحيطان), props.png (قطع الأثاث كـ sprites), robots.png, data.json}
   الاستخدام: node tools/impostor-art.js <مسار core/pixel.js من مهارة codixel> */
const P=require(process.argv[2]||process.env.HOME+'/.claude/skills/codixel/core/pixel.js'),fs=require('fs');
const OUT=__dirname+'/../assets/impostor/';
const C=a=>P.col(a);
/* ---------- أدوات تظليل ---------- */
const ramp=(h,s=.7,l=[.1,.27,.41,.56,.76])=>l.map((x,i)=>P.hsl(h,i===0?s*.7:i===4?s*.7:s,x));
const STEEL=[[12,14,24],[48,54,74],[80,88,112],[116,126,152],[176,186,212]];
const inRR=(x,y,x0,y0,w,h,r)=>{const cx=Math.min(Math.max(x+.5,x0+r),x0+w-r),cy=Math.min(Math.max(y+.5,y0+r),y0+h-r);const dx=x+.5-cx,dy=y+.5-cy;return x>=x0&&y>=y0&&x<x0+w&&y<y0+h&&dx*dx+dy*dy<=r*r+.01};
function rr(B,x0,y0,w,h,r,rp,o={}){ // مستطيل بحواف مدوّرة مظلّل (ضوء من فوق-يسار) + إطار
  const ins=(x,y)=>inRR(x,y,x0,y0,w,h,r);
  for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){if(!ins(x,y))continue;
    const edge=!ins(x-1,y)||!ins(x+1,y)||!ins(x,y-1)||!ins(x,y+1);
    if(edge&&o.line!==false){B.pset(x,y,C(rp[0]));continue}
    const u=(x-x0)/Math.max(1,w-1),v=(y-y0)/Math.max(1,h-1);let l=1-(.5*u+.8*v);
    let i=l>.78?3:l>.42?2:1;if(o.flat)i=o.flat;
    if(!ins(x-1,y-1)&&!o.flat)i=Math.min(4,i+1); // حافة مضيئة
    if(!ins(x+1,y+1)&&!o.flat)i=Math.max(1,i-1); // حافة مظلّلة
    B.pset(x,y,C(rp[i]))}
  if(o.spec!==false&&w>5&&h>5){B.pset(x0+2,y0+2,C(rp[4]));B.pset(x0+3,y0+2,C(rp[4]))}}
/* ============ الروبوتات 32px ============ */
const CW=32,HUES=[2,214,132,48,284,26,184,332];
const TOPS=[ // إكسسوار الراس: دالة ترسم فوق الراس
 (B,p)=>{B.rect(15,0,17,5,C(STEEL[2]));B.pset(15,0,C(STEEL[4]));rr(B,13,-1<0?0:0,5,3,1,p.red,{line:false})},
 (B,p)=>{[8,22].forEach(x=>{B.rect(x,1,x+1,6,C(STEEL[2]));rr(B,x-1,0,3,3,1,p.red,{line:false})})},
 (B,p)=>{[[6,0],[22,0]].forEach(([x,y])=>{rr(B,x,y,5,6,2,p.m,{});B.rect(x+1,y+2,x+4,y+5,C(p.m[1]))})},
 (B,p)=>{rr(B,6,1,20,6,3,p.m,{});B.rect(5,6,27,8,C(p.m[0]));B.rect(14,0,18,2,C(p.m[4]))},
 (B,p)=>{for(let i=0;i<5;i++)B.rect(11+i*2,3-(i%2?3:1)-(i===2?1:0),12+i*2,7,C(p.m[3-(i%2)]))},
 (B,p)=>{B.rect(14,0,18,4,C(STEEL[2]));for(let a=0;a<14;a++){const t=a/13*Math.PI*2;B.pset(16+Math.round(Math.cos(t)*5),1+Math.round(Math.sin(t)*2),C([255,214,70]))}},
 (B,p)=>{[[7,5,-1],[23,5,1]].forEach(([x,y,d])=>{for(let k=0;k<6;k++){B.rect(x+d*k/2|0,y-k,(x+d*k/2|0)+3,y-k+1,C(k<4?STEEL[3]:STEEL[4]))}})},
 (B,p)=>{[[10,6,-1],[21,6,1]].forEach(([x,y,d])=>{rr(B,x+d*2,0,4,8,2,p.m,{});B.rect(x+d*2+1,2,x+d*2+3,6,C([255,160,190]))})},
];
function drawRobot(i,leg=0,arm=0,bob=0,mode='live',phase=0){
  const B=new P.Buf(CW,CW),h=HUES[i],m=ramp(h,.72),red=ramp(0,.85),p={m,red};
  const eye=mode==='dead'?[255,70,70]:[96,250,255];
  const Y=bob;
  /* ظل تحت القدم */
  for(let x=7;x<25;x++)for(let y=29;y<32;y++){const d=Math.hypot((x-15.5)/9,(y-30)/1.8);if(d<1&&mode!=='ghost')B.pset(x,y,C([0,0,0]))}
  /* أرجل */
  const lly=leg>0?0:(leg<0?-2:0),rly=leg>0?-2:(leg<0?0:0);
  [[10,lly],[18,rly]].forEach(([x,ly],k)=>{
    rr(B,x,22+ly+Y,5,6,1,STEEL,{});            // الفخذ
    rr(B,x-1,26+ly+Y,7,5,2,m,{});                // الحذاء بلون اللاعب
    B.rect(x-1,29+ly+Y,x+6,30+ly+Y,C(STEEL[0]))});
  /* الذراعين (خلف الجسم) */
  const aL=arm>0?-2:(arm<0?2:0),aR=-aL;
  [[3,aL],[24,aR]].forEach(([x,ay],k)=>{rr(B,x,17+ay+Y,5,9,2,STEEL,{});rr(B,x,24+ay+Y,5,4,2,STEEL,{flat:2});B.pset(x+1,26+ay+Y,C(STEEL[4]))});
  /* الجسم */
  rr(B,8,16+Y,16,11,3,m,{});
  B.rect(8,24+Y,24,25+Y,C(STEEL[1]));B.rect(14,24+Y,18,26+Y,C(STEEL[4]));  // الحزام وإبزيمه
  rr(B,11,18+Y,10,5,1,STEEL,{});               // لوحة الصدر
  [[12,[255,90,90]],[15,[255,224,90]],[18,[110,255,150]]].forEach(([x,c])=>{B.pset(x,19+Y,C(c));B.pset(x+1,19+Y,C(c.map(v=>v*.6|0)))});
  for(let k=0;k<3;k++)B.rect(12,21+Y,20,22+Y,C(STEEL[0]));
  /* أكتاف */
  rr(B,5,15+Y,7,6,3,m,{});rr(B,20,15+Y,7,6,3,m,{});
  /* رقبة */
  B.rect(13,14+Y,19,16+Y,C(STEEL[1]));B.pset(14,14+Y,C(STEEL[3]));
  /* الراس */
  rr(B,6,3+Y,20,12,5,m,{});
  rr(B,8,5+Y,16,8,3,[[8,10,28],[14,22,56],[18,30,74],[34,52,110],[110,150,230]],{spec:false});   // زجاج الفيزور
  B.rect(8,5+Y,24,6+Y,C([30,46,100]));
  /* العيون */
  [11,18].forEach(x=>{B.rect(x,8+Y,x+3,11+Y,C(eye.map(v=>v*.45|0)));B.rect(x+1,8+Y,x+3,10+Y,C(eye));B.pset(x+1,8+Y,C([255,255,255]))});
  if(mode==='dead'){[11,18].forEach(x=>{B.rect(x,8+Y,x+3,11+Y,C([30,10,14]));B.pset(x,8+Y,C([255,70,70]));B.pset(x+2,8+Y,C([255,70,70]));B.pset(x+1,9+Y,C([255,70,70]));B.pset(x,10+Y,C([255,70,70]));B.pset(x+2,10+Y,C([255,70,70]))})}
  B.rect(9,6+Y,13,7+Y,C([150,190,255]));B.pset(14,6+Y,C([150,190,255]));  // انعكاس على الزجاج
  /* سماعات الودان */
  rr(B,3,7+Y,4,6,2,STEEL,{});rr(B,25,7+Y,4,6,2,STEEL,{});
  TOPS[i]===undefined||(()=>{const T=new P.Buf(CW,CW);TOPS[i](T,p);B.sprite(T,0,Y)})();
  return B}
function ghostOf(i){const B=new P.Buf(CW,CW),s=drawRobot(i,0,0,0);
  for(let y=0;y<CW;y++)for(let x=0;x<CW;x++){const c=s.get(x,y);if(!(c>>>24))continue;if(y>25)continue;const r=c&255,g=(c>>8)&255,b=(c>>16)&255,l=(r+g+b)/3;
    const sc=(y%2===0)?.85:1,v=Math.min(255,(120+l*.5)*sc);B.pset(x,y,P.col([v*.72|0,v*.85|0,Math.min(255,v*1.1)|0]))}
  for(let x=7;x<25;x++){const hgt=2+((x*5)%3);for(let y=0;y<hgt+3;y++)B.pset(x,26+y,P.col(y===hgt+2?[110,134,214]:[170,196,250]))}
  return B}
function deadOf(i){const s=drawRobot(i,0,0,0,'dead'),B=new P.Buf(CW,CW);
  for(let y=0;y<CW;y++)for(let x=0;x<CW;x++){const c=s.get(x,y);if(c>>>24)B.pset(Math.min(CW-1,y+1),Math.min(CW-1,CW-1-x+(CW-1-31)),c)}
  [[4,10],[7,6],[3,20],[10,3]].forEach(([x,y])=>B.pset(x+3,y+14,C([255,224,90])));
  for(let x=4;x<24;x++)for(let y=28;y<31;y++){const d=Math.hypot((x-14)/11,(y-29.5)/1.6);if(d<1)B.pset(x,y,C([0,0,0]))}
  return B}
const NF=7,sheet=new P.Buf(CW*NF,CW*8);
for(let i=0;i<8;i++){
  const fr=[drawRobot(i,0,0,0),drawRobot(i,1,1,-1),drawRobot(i,0,0,0),drawRobot(i,-1,-1,-1),drawRobot(i,0,0,0),ghostOf(i),deadOf(i)];
  // مشي 4 فريمات: [1]=رجل يمين قدام, [2]=عبور, [3]=رجل شمال قدام, [4]=عبور
  const w=[drawRobot(i,1,1,0),drawRobot(i,0,0,-1),drawRobot(i,-1,-1,0),drawRobot(i,0,0,-1)];
  [fr[0],...w,fr[5],fr[6]].forEach((f,k)=>sheet.sprite(f,k*CW,i*CW))}
fs.writeFileSync(OUT+'robots.png',P.png(sheet));
/* ============ القصر ============ */
const TS=16,W=48,H=30;
const rooms={library:[2,2,12,8,'wood'],bedroom:[18,2,12,8,'carpet'],lab:[34,2,12,8,'tile'],kitchen:[2,20,12,8,'stone'],ballroom:[18,20,12,8,'checker'],crypt:[34,20,12,8,'dark'],hall:[2,12,44,6,'hall']};
const links=[[7,10,2,2],[23,10,2,2],[39,10,2,2],[7,18,2,2],[23,18,2,2],[39,18,2,2]];
const floor=Array.from({length:H},()=>Array(W).fill(null));
for(const[k,[x,y,w,h,s]]of Object.entries(rooms))for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)floor[j][i]={k,s};
for(const[x,y,w,h]of links)for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)floor[j][i]={k:'hall',s:'hall'};
const base=new P.Buf(W*TS,H*TS);let cur=base;
const R=(x,y,w,h,c)=>cur.rect(x,y,x+w,y+h,P.col(c));
const pals={wood:[[86,58,42],[104,72,52],[60,40,30],[120,86,62]],carpet:[[112,40,60],[128,50,72],[76,28,46],[150,62,84]],tile:[[62,90,102],[80,110,124],[42,64,74],[100,132,146]],stone:[[84,84,96],[100,100,114],[58,58,70],[120,120,134]],checker:[[72,60,112],[40,36,72],[52,46,84],[96,84,140]],dark:[[50,46,64],[64,60,80],[32,28,44],[80,76,98]],hall:[[98,76,66],[114,90,78],[70,54,50],[132,106,90]]};
function tileFloor(i,j,f){const p=pals[f.s],x=i*TS,y=j*TS,n=(i*31+j*17)%7;
 if(f.s==='checker'){const d=(i+j)&1;R(x,y,TS,TS,d?p[0]:p[1]);R(x,y,TS,1,d?p[3]:p[0]);R(x,y,1,TS,d?p[3]:p[0]);R(x+TS-1,y,1,TS,p[2]);R(x,y+TS-1,TS,1,p[2]);if(d){R(x+4,y+4,2,1,p[3])}return}
 R(x,y,TS,TS,p[0]);
 if(f.s==='wood'||f.s==='hall'){for(let r=0;r<4;r++){R(x,y+r*4+3,TS,1,p[2]);R(x,y+r*4,TS,1,p[3]);R(x+((n*3+r*5)%13)+1,y+r*4,1,3,p[2])}R(x+2+n,y+1,4,1,p[1])}
 else if(f.s==='tile'||f.s==='stone'){R(x,y,TS,1,p[3]);R(x,y,1,TS,p[3]);R(x+TS-1,y,1,TS,p[2]);R(x,y+TS-1,TS,1,p[2]);R(x+3+n%4,y+4,3,1,p[1]);R(x+9,y+10,2,2,p[1]);if(n===3)R(x+6,y+7,5,1,p[2])}
 else if(f.s==='carpet'){R(x,y,TS,TS,p[0]);for(let k=0;k<TS;k+=4){R(x+k,y,1,TS,p[2])}if((i+j)%2===0)R(x+6,y+6,4,4,p[1]);R(x,y,TS,1,p[3])}
 else{R(x,y,TS,TS,p[0]);R(x+((n*5)%10)+2,y+((n*3)%10)+2,3,1,p[1]);R(x,y+TS-1,TS,1,p[2]);R(x,y,TS,1,p[3]);if(n===1)R(x+8,y+3,1,6,p[2])}}
const isF=(i,j)=>j>=0&&j<H&&i>=0&&i<W&&floor[j][i];
const torches=[];
for(let j=0;j<H;j++)for(let i=0;i<W;i++){const f=floor[j][i],x=i*TS,y=j*TS;
 if(f){tileFloor(i,j,f);continue}
 R(x,y,TS,TS,[10,8,18]);
 if(isF(i,j+1)){ // وش الحيطة: ورق حيطان + خشب سفلي + كورنيش
  R(x,y,TS,TS,[74,58,92]);for(let k=0;k<TS;k+=4){R(x+k,y,2,10,[84,66,102]);}
  R(x,y,TS,2,[118,98,132]);R(x,y+2,TS,1,[52,40,66]);
  R(x,y+9,TS,TS-9,[70,46,34]);R(x,y+9,TS,1,[120,86,60]);R(x,y+12,TS,1,[52,34,26]);R(x+3,y+11,TS-6,3,[84,56,42]);R(x+3,y+11,TS-6,1,[104,72,54]);
  R(x,y+TS-2,TS,2,[34,22,18]);
  const k=(i*7+j*13)%9;
  if(k===0){R(x+3,y+1,10,8,[30,34,70]);R(x+3,y+1,10,1,[150,120,80]);R(x+3,y+8,10,1,[150,120,80]);R(x+7,y+1,2,8,[150,120,80]);R(x+10,y+3,2,2,[250,250,210]);R(x+4,y+2,2,1,[90,100,170])}
  else if(k===3){R(x+3,y+1,10,8,[132,96,44]);R(x+4,y+2,8,6,[60,40,70]);R(x+6,y+3,4,3,[190,160,120]);R(x+7,y+6,2,1,[120,40,40])}
  else if(k===5){R(x+7,y+2,2,6,[70,70,80]);R(x+6,y+1,4,2,[150,110,50]);torches.push([x+8,y+2])}}
 else if(isF(i-1,j)||isF(i+1,j)||isF(i,j-1)){R(x,y,TS,TS,[30,24,40]);if(isF(i,j-1)&&!isF(i,j+1)){R(x,y+TS-3,TS,3,[18,14,26])}}}
/* ---------- أثاث: كل قطعة sprite لوحدها + مستطيل صلب (footprint) ---------- */
const props=[],solids=[],T=[],V=[],lights=[];
function prop(room,dx,dy,w,h,draw,o={}){ // dx,dy داخل الغرفة، (w,h) حجم الـ sprite، o.fp=[fx,fy,fw,fh] بصلب نسبي، o.shadow
  const[rx,ry]=rooms[room].map((v,i)=>i<2?v*TS:v),x=rx+dx,y=ry+dy,B=new P.Buf(w,h);
  const old=cur;cur=B;draw(w,h);cur=old;
  const fp=o.fp||[0,Math.floor(h*.55),w,Math.ceil(h*.45)];
  // ظل ناعم على الأرضية
  if(o.shadow!==false)for(let sy=y+h-3;sy<y+h+4;sy++)for(let sx=x+2;sx<x+w+3;sx++){const c=base.get(sx,sy);if(!(c>>>24))continue;const d=Math.hypot((sx-x-w/2)/(w/2+3),(sy-(y+h))/3.5);if(d<1){const r=c&255,g=(c>>8)&255,b=(c>>16)&255,k=.62+.38*d;base.pset(sx,sy,P.col([r*k|0,g*k|0,b*k|0]))}}
  props.push({B,w,h,x,y,b:y+h});
  if(!o.walk)solids.push({x:x+fp[0],y:y+fp[1],w:fp[2],h:fp[3]});
  return{x,y,w,h}}
const Rr=(x,y,w,h,c)=>cur.rect(x,y,x+w,y+h,P.col(c));
const WOOD=[[26,16,12],[70,46,32],[104,72,50],[136,98,68],[176,136,98]],DARK=[[14,10,16],[40,30,44],[62,48,66],[88,70,92],[130,110,134]],BRASS=[[40,26,8],[110,76,20],[170,124,36],[222,176,60],[255,230,130]];
function shelf(w,h){rr(cur,0,0,w,h,2,WOOD,{});Rr(2,2,w-4,h-5,[22,14,12]);const cs=[[196,56,56],[56,112,196],[216,176,56],[84,170,84],[160,84,196],[200,120,60]];
  for(let r=0;r<3;r++){const y=3+r*10;Rr(2,y+8,w-4,2,[104,72,50]);Rr(2,y+8,w-4,1,[150,108,76]);let x=3;for(let k=0;x<w-5;k++){const bw=2+((k*7+r)%3),bh=5+((k*3+r*2)%4);Rr(x,y+8-bh,bw,bh,cs[(k+r*2)%6]);Rr(x,y+8-bh,1,bh,[255,255,255].map(v=>v*.35|0));x+=bw+(k%5===4?2:1)}}}
function table(w,h,c=WOOD){rr(cur,0,0,w,h-8,3,c,{});Rr(2,h-8,3,8,c[1]);Rr(w-5,h-8,3,8,c[1]);Rr(2,h-8,3,1,c[4]);Rr(0,h-9,w,1,c[0])}
function lamp(x,y){Rr(x+1,y+4,2,5,BRASS[2]);Rr(x-1,y,6,5,[255,226,150]);Rr(x,y,4,2,[255,250,210]);Rr(x-1,y+4,6,1,BRASS[1])}
function candle(x,y){Rr(x,y+2,3,5,[240,232,206]);Rr(x,y+2,1,5,[200,192,166]);Rr(x+1,y-1,1,3,[255,210,70]);Rr(x+1,y-2,1,1,[255,250,200]);Rr(x-1,y+7,5,1,BRASS[1])}
function bedP(w,h){rr(cur,0,0,w,h,3,WOOD,{});Rr(2,2,w-4,8,[240,240,250]);rr(cur,3,3,w-6,6,2,[[150,150,170],[190,190,210],[226,226,240],[246,246,252],[255,255,255]],{line:false});Rr(2,12,w-4,h-14,[176,60,76]);Rr(2,12,w-4,2,[210,90,104]);for(let k=0;k<3;k++)Rr(3,17+k*6,w-6,1,[130,40,54]);Rr(2,h-4,w-4,2,[100,28,40])}
function cauldronP(w,h){Rr(2,h-4,3,4,[22,22,28]);Rr(w-5,h-4,3,4,[22,22,28]);rr(cur,0,6,w,h-8,5,[[10,12,18],[28,32,42],[44,50,64],[70,78,96],[120,130,150]],{});rr(cur,2,3,w-4,7,3,[[20,60,30],[40,120,60],[70,200,100],[130,255,160],[220,255,230]],{flat:2,spec:false});Rr(5,5,3,2,[190,255,200]);Rr(w-9,6,2,2,[190,255,200]);Rr(0,7,w,2,[90,96,112])}
function coffinP(w,h){rr(cur,0,10,w,h-10,3,[[20,18,24],[56,52,66],[84,80,98],[118,114,132],[160,156,174]],{});rr(cur,3,4,w-6,12,2,[[20,18,24],[70,66,82],[98,94,112],[130,126,144],[170,166,184]],{});Rr(w/2-1,14,3,h-22,[40,36,50]);Rr(w/2-4,h/2-2,9,3,[40,36,50])}
function barrelP(w,h){rr(cur,0,0,w,h,4,[[30,18,10],[84,54,30],[116,78,44],[148,104,62],[190,140,90]],{});Rr(0,3,w,2,[56,56,66]);Rr(0,h-6,w,2,[56,56,66]);Rr(2,6,1,h-12,[70,44,26]);Rr(w-4,6,1,h-12,[70,44,26])}
function plantP(w,h){rr(cur,3,h-9,w-6,9,2,[[40,18,10],[110,56,36],[146,78,50],[178,100,66],[210,130,90]],{});for(let k=0;k<7;k++){const a=-1.2+k*.4,lx=Math.round(w/2+Math.sin(a)*7),ly=h-12-Math.round(Math.cos(a)*(8+(k%3)*3));Rr(Math.min(lx,w-3),ly,3,Math.max(3,h-10-ly),k%2?[50,130,64]:[70,164,84])}}
function knightP(w,h){rr(cur,6,0,12,10,4,STEEL,{});Rr(10,4,4,2,[10,10,16]);Rr(11,0,2,3,[170,50,50]);rr(cur,3,10,18,18,4,STEEL,{});Rr(10,12,4,12,STEEL[1]);Rr(2,14,3,10,STEEL[2]);Rr(19,14,3,10,STEEL[2]);rr(cur,5,28,14,h-28,2,[[30,26,26],[70,66,70],[96,92,98],[130,126,132],[170,166,172]],{})}
function piano(w,h){rr(cur,0,0,w,h-6,3,[[6,6,12],[22,22,34],[36,36,52],[56,56,78],[90,90,120]],{});Rr(3,h-16,w-6,10,[245,245,250]);Rr(3,h-16,w-6,1,[180,180,200]);for(let k=0;k<12;k++)Rr(3+k*(w-6)/12|0,h-16,1,10,[190,190,205]);for(let k=0;k<8;k++)Rr(5+k*5,h-16,3,6,[14,14,22]);Rr(2,h-6,3,6,[14,14,22]);Rr(w-5,h-6,3,6,[14,14,22]);Rr(4,2,w-8,2,[90,90,120])}
function stoolP(w,h){rr(cur,0,0,w,5,2,DARK,{});Rr(2,5,2,h-5,DARK[1]);Rr(w-4,5,2,h-5,DARK[1])}
function stove(w,h){rr(cur,0,10,w,h-10,3,[[16,16,22],[84,86,100],[120,122,138],[160,162,178],[210,212,226]],{});Rr(2,12,w-4,3,[26,26,34]);[7,w-13].forEach(x=>{Rr(x,13,7,2,[255,130,40]);Rr(x+1,12,5,1,[255,230,120])});Rr(4,h-12,w-8,8,[40,40,52]);Rr(w/2-3,h-10,6,2,[200,200,214]);rr(cur,w/2-8,0,16,10,2,[[16,16,22],[70,72,86],[100,102,118],[140,142,158],[190,192,206]],{});Rr(3,2,4,6,[56,58,70]);Rr(w-7,2,4,6,[56,58,70])}
function bench(w,h){rr(cur,0,6,w,h-6,3,[[20,28,34],[78,92,102],[110,126,138],[146,162,176],[200,212,222]],{});Rr(2,h-4,w-4,3,[30,40,48]);
  const fl=(x,y,c)=>{Rr(x,y,5,6,[210,230,240,0].slice(0,3).map(v=>v*.45));Rr(x+1,y,3,2,[220,236,250]);Rr(x,y+3,5,3,c);Rr(x+1,y+3,1,2,[255,255,255])};fl(4,0,[120,255,200]);fl(14,-0,[255,120,200]);fl(26,0,[120,180,255]);Rr(w-12,0,8,7,[44,52,60]);Rr(w-11,1,6,4,[90,230,140])}
function terminal(w,h){rr(cur,0,0,w,h-6,3,[[10,10,16],[40,44,56],[60,66,80],[88,96,116],[140,150,170]],{});Rr(3,3,w-6,h-14,[8,40,30]);for(let k=0;k<4;k++)Rr(5,5+k*3,6+((k*5)%7)*2,1,[90,255,170]);Rr(4,h-9,w-8,3,[30,34,44]);Rr(3,h-6,w-6,6,[44,48,60]);Rr(w/2-5,h-5,10,2,[20,22,28])}
function tank(w,h){rr(cur,0,0,w,h,4,[[20,40,50],[40,90,110],[70,150,170],[120,210,230],[200,250,255]],{});Rr(3,6,w-6,h-10,[40,170,150]);Rr(3,6,w-6,2,[130,240,220]);for(let k=0;k<4;k++)Rr(6+(k*5)%(w-12),10+(k*7)%(h-18),2,2,[210,255,250]);Rr(0,h-3,w,3,[44,50,60])}
function counter(w,h){rr(cur,0,0,w,h,3,[[34,26,22],[100,92,86],[136,128,120],[170,162,152],[214,206,196]],{});Rr(2,2,w-4,6,[200,196,190]);Rr(w/2-5,3,10,4,[130,150,170]);Rr(w/2-1,0,2,3,[170,176,190])}
function chair(w,h){rr(cur,2,0,w-4,12,3,[[40,14,20],[110,34,46],[146,50,66],[180,74,92],[220,110,126]],{});rr(cur,0,10,w,h-10,3,[[40,14,20],[120,38,52],[158,56,72],[190,80,98],[230,120,134]],{});Rr(2,h-3,3,3,[40,24,18]);Rr(w-5,h-3,3,3,[40,24,18])}
function nightstand(w,h){rr(cur,0,6,w,h-6,2,WOOD,{});Rr(2,10,w-4,1,WOOD[0]);Rr(w/2-1,12,2,2,BRASS[3]);lamp(w/2-2,0)}
function wardrobe(w,h){rr(cur,0,0,w,h,3,WOOD,{});Rr(w/2,2,1,h-4,WOOD[0]);Rr(w/2-3,h/2,2,4,BRASS[3]);Rr(w/2+2,h/2,2,4,BRASS[3]);Rr(3,3,w/2-6,h-8,WOOD[1]);Rr(w/2+4,3,w/2-7,h-8,WOOD[1])}
function fireplace(w,h){rr(cur,0,0,w,h,2,[[28,22,26],[84,74,80],[116,104,112],[150,138,146],[196,184,192]],{});Rr(5,8,w-10,h-8,[14,8,10]);Rr(10,h-12,w-20,10,[255,140,30]);Rr(14,h-16,w-28,10,[255,190,60]);Rr(w/2-2,h-20,4,8,[255,240,150]);Rr(3,3,w-6,4,[130,118,126])}
function generator(w,h){rr(cur,0,4,w,h-4,3,[[16,20,16],[52,76,56],[76,110,82],[104,146,110],[150,190,156]],{});Rr(3,7,10,6,[20,24,20]);Rr(5,9,6,2,[255,220,70]);Rr(w-12,7,8,8,[40,50,44]);Rr(w-10,9,4,4,[230,60,60]);Rr(w/2-4,0,8,5,[60,64,70]);Rr(w/2-1,-0,2,2,[255,255,255])}
function button(w,h){rr(cur,0,8,w,h-8,3,WOOD,{});rr(cur,w/2-7,2,14,9,3,[[40,6,10],[150,16,24],[210,34,40],[250,76,76],[255,190,190]],{});Rr(w/2-9,9,18,2,[70,70,84])}
function rugF(room,dx,dy,w,h,c){const[rx,ry]=rooms[room].map((v,i)=>i<2?v*TS:v);cur=base;const x=rx+dx,y=ry+dy,d=v=>c.map(q=>Math.max(0,Math.min(255,q*v|0)));
  R(x,y,w,h,d(.7));R(x+1,y+1,w-2,h-2,c);R(x+4,y+4,w-8,h-8,d(.82));R(x+6,y+6,w-12,h-12,d(1.12));for(let k=0;k<h;k+=3){R(x-2,y+k,2,1,[220,210,190]);R(x+w,y+k,2,1,[220,210,190])}}
const pts=[];const rm=k=>rooms[k].map((v,i)=>i<2?v*TS:v);
const task=(k,dx,dy,n,hl)=>{const[x,y]=rm(k);T.push({r:k,n,x:x+dx,y:y+dy,hl:hl||null})};
const ven=(k,dx,dy)=>{const[x,y]=rm(k);cur=base;Rr(x+dx-8,y+dy-14,16,10,[62,66,80]);Rr(x+dx-8,y+dy-14,16,1,[110,114,130]);for(let q=0;q<4;q++)Rr(x+dx-6,y+dy-12+q*2,12,1,[16,16,24]);V.push({r:k,x:x+dx,y:y+dy})};
/* المكتبة */
rugF('library',54,52,86,52,[104,44,80]);
[[10,0],[78,0],[146,0]].forEach(([dx,dy])=>prop('library',dx,dy,36,34,shelf,{fp:[0,14,36,20]}));
prop('library',62,58,52,30,(w,h)=>{table(w,h);lamp(6,-2);Rr(24,2,14,8,[240,236,220]);Rr(30,2,1,8,[150,140,120])},{fp:[0,8,52,22]});
prop('library',20,84,26,24,chair,{fp:[0,10,26,14]});prop('library',156,88,20,26,plantP,{fp:[3,16,14,10]});
task('library',92,98,'ترتيب الكتب');task('library',96,44,'فك شفرة الكتاب');
/* غرفة النوم */
rugF('bedroom',92,72,84,38,[70,58,112]);
prop('bedroom',12,16,30,42,bedP,{fp:[0,6,30,36]});prop('bedroom',50,16,30,42,bedP,{fp:[0,6,30,36]});
prop('bedroom',86,22,18,26,nightstand,{fp:[0,12,18,14]});prop('bedroom',150,10,32,46,wardrobe,{fp:[0,26,32,20]});
ven('bedroom',28,124);
task('bedroom',62,70,'ترتيب السرير');task('bedroom',96,60,'إصلاح اللمبة');
/* المعمل */
rugF('lab',60,66,64,40,[40,70,82]);
prop('lab',10,8,48,24,bench,{fp:[0,10,48,14]});prop('lab',78,8,48,24,bench,{fp:[0,10,48,14]});prop('lab',144,8,32,30,terminal,{fp:[0,14,32,16]});
prop('lab',20,92,24,34,tank,{fp:[0,12,24,22]});prop('lab',142,86,30,22,(w,h)=>table(w,h,[[24,30,36],[78,92,102],[110,126,138],[146,162,176],[200,212,222]]),{fp:[0,6,30,16]});
ven('lab',96,122);
task('lab',34,52,'خلط المحلول');task('lab',158,52,'معايرة الجهاز');
/* المطبخ */
prop('kitchen',12,10,36,34,stove,{fp:[0,14,36,20]});prop('kitchen',58,12,50,22,counter,{fp:[0,6,50,16]});
prop('kitchen',74,64,56,30,(w,h)=>table(w,h,[[34,22,14],[120,84,56],[150,108,72],[180,134,96],[220,176,130]]),{fp:[0,8,56,22]});
prop('kitchen',150,12,28,26,cauldronP,{fp:[0,10,28,16]});prop('kitchen',160,92,16,22,barrelP,{fp:[0,6,16,16]});prop('kitchen',12,96,16,22,barrelP,{fp:[0,6,16,16]});
ven('kitchen',48,124);
task('kitchen',30,56,'تشغيل الفرن');task('kitchen',82,50,'تقطيع الخضار');
/* قاعة الرقص */
rugF('ballroom',52,34,96,60,[132,54,76]);
prop('ballroom',12,6,52,34,piano,{fp:[0,14,52,20]});prop('ballroom',30,46,20,16,stoolP,{fp:[0,4,20,10]});
prop('ballroom',150,8,22,34,knightP,{fp:[2,20,18,14]});prop('ballroom',160,92,20,28,plantP,{fp:[3,16,14,12]});
task('ballroom',40,66,'عزف المقطوعة');task('ballroom',146,68,'مسح الأرض');
/* السرداب */
prop('crypt',10,12,24,48,coffinP,{fp:[0,14,24,34]});prop('crypt',46,12,24,48,coffinP,{fp:[0,14,24,34]});prop('crypt',82,12,24,48,coffinP,{fp:[0,14,24,34]});
prop('crypt',152,10,18,24,barrelP,{fp:[0,6,18,18]});prop('crypt',150,60,28,26,cauldronP,{fp:[0,10,28,16]});
ven('crypt',150,124);
task('crypt',60,76,'إغلاق التابوت');task('crypt',116,56,'إشعال الشمعة');
/* الممر */
const hx=rm('hall');rugF('hall',40,34,620,32,[104,32,44]);
prop('hall',300,0,48,30,fireplace,{fp:[0,12,48,18]});
[[60,0],[640,0]].forEach(([dx,dy])=>prop('hall',dx,dy,24,40,knightP,{fp:[2,26,20,14]}));
prop('hall',16,64,20,26,plantP,{fp:[3,16,14,10]});prop('hall',668,64,20,26,plantP,{fp:[3,16,14,10]});
const bt=prop('hall',340,52,30,26,button,{fp:[0,10,30,16]});
prop('hall',110,2,36,30,generator,{fp:[0,12,36,18]});
task('hall',128,58,'تشغيل المولّد');task('hall',560,50,'تنظيف الغبار');
/* شموع إنارة */
[[hx[0]+22+60,hx[1]+30],[hx[0]+470,hx[1]+30]].forEach(([x,y])=>lights.push({x,y,r:60,t:'candle'}));
const BTN={x:bt.x+15,y:bt.y+bt.h+6};
lights.push(...torches.map(([x,y])=>({x,y,r:80,t:'torch'})),{x:hx[0]+324,y:hx[1]+16,r:160,t:'fire'},{x:rm('library')[0]+100,y:rm('library')[1]+60,r:90},{x:rm('lab')[0]+60,y:rm('lab')[1]+50,r:110},{x:rm('kitchen')[0]+60,y:rm('kitchen')[1]+40,r:90},{x:rm('ballroom')[0]+100,y:rm('ballroom')[1]+50,r:110});
fs.writeFileSync(OUT+'map.png',P.png(base));
/* حزمة الـ sprites */
let ax=0,ay=0,rowH=0;const AW=512;props.forEach(p=>{if(ax+p.w>AW){ax=0;ay+=rowH+1;rowH=0}p.ax=ax;p.ay=ay;ax+=p.w+1;rowH=Math.max(rowH,p.h)});
const atlas=new P.Buf(AW,ay+rowH+1);props.forEach(p=>atlas.sprite(p.B,p.ax,p.ay));fs.writeFileSync(OUT+'props.png',P.png(atlas));
const spawn=[];for(let k=0;k<8;k++)spawn.push({x:hx[0]+90+k*78,y:hx[1]+84});
const mask=floor.map(r=>r.map(c=>c?'1':'0').join(''));
const doors=links.map(([x,y,w,h])=>({x,y,w,h}));
const data={w:W*TS,h:H*TS,ts:TS,mask,tasks:T,vents:V,btn:BTN,spawn,lights,doors,solids,props:props.map(p=>({ax:p.ax,ay:p.ay,w:p.w,h:p.h,x:p.x,y:p.y,b:p.b})),rooms:Object.fromEntries(Object.entries(rooms).map(([k,[a,b,c,d]])=>[k,[a*TS,b*TS,c*TS,d*TS]]))};
fs.writeFileSync(OUT+'data.json',JSON.stringify(data));
/* ---- فحص الوصول: كل مهمة/تهوية/زرار لازم يتوصل لها من نقطة البداية ---- */
const walk=(x,y)=>{const tx=x>>4,ty=y>>4;if(ty<0||ty>=H||tx<0||tx>=W||mask[ty][tx]!=='1')return false;return !solids.some(s=>x>=s.x&&x<s.x+s.w&&y>=s.y&&y<s.y+s.h)};
const ok=(x,y)=>walk(x-4,y)&&walk(x+4,y)&&walk(x-4,y-4)&&walk(x+4,y-4);
const seen=new Set(),q=[[spawn[0].x,spawn[0].y]];seen.add(spawn[0].x+','+spawn[0].y);
while(q.length){const[x,y]=q.pop();for(const[dx,dy]of[[3,0],[-3,0],[0,3],[0,-3]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(!seen.has(k)&&ok(nx,ny)){seen.add(k);q.push([nx,ny])}}}
const reach=(x,y,r)=>{for(const k of seen){const[a,b]=k.split(',').map(Number);if(Math.hypot(a-x,b-y)<=r)return true}return false};
let bad=0;T.forEach(t=>{if(!reach(t.x,t.y,20)){console.log('✗ مهمة مش واصلة:',t.r,t.n,t.x,t.y);bad++}});V.forEach(v=>{if(!reach(v.x,v.y,16)){console.log('✗ تهوية مش واصلة',v.r,v.x,v.y);bad++}});if(!reach(BTN.x,BTN.y,32)){console.log('✗ زرار الطوارئ');bad++}
spawn.forEach((s,i)=>{if(!ok(s.x,s.y)){console.log('✗ spawn',i);bad++}});
console.log('tasks',T.length,'vents',V.length,'props',props.length,'solids',solids.length,'unreachable',bad);
/* معاينة */
const big=new P.Buf(W*TS,H*TS);big.sprite(base,0,0);const ents=[...props.map(p=>({y:p.b,f:()=>big.sprite(p.B,p.x,p.y)}))];
spawn.slice(0,6).forEach((s,i)=>{const f=sheet;const c=new P.Buf(CW,CW);for(let y=0;y<CW;y++)for(let x=0;x<CW;x++)c.pset(x,y,f.get(((i%3?0:2)*CW)+x,i*CW+y));ents.push({y:s.y,f:()=>big.sprite(c,s.x-16,s.y-30)})});
ents.sort((a,b)=>a.y-b.y).forEach(e=>e.f());
fs.writeFileSync(process.env.PREVIEW||OUT+'_preview.png',P.png(big));
