/* يولّد أصول لعبة "المخادع الأفضل": assets/impostor/{map.png,robots.png,data.json}
   الاستخدام: node tools/impostor-art.js <مسار core/pixel.js من مهارة codixel> */
const P=require(process.argv[2]||process.env.HOME+'/.claude/skills/codixel/core/pixel.js'),fs=require('fs');
const OUT=__dirname+'/../assets/impostor/';
/* ============ الروبوتات ============ */
const CW=24,CH=24; // خانة الفريم، القدم عند (12,22)
const HUES=[0,215,130,50,285,28,185,330];
const TOPS=[ // صفّين فوق الراس (14 عرض) — لكل لون شكل مميز
 ["......AA......","......aa......"],           // هوائي
 [".....A..A.....",".....a..a....."],           // هوائيين
 ["..OO......OO..","..OHO....OHO.."],           // ودان
 ["....FFFFFF....","...FFFFFFFF..."],           // قبعة
 ["......FF......",".....FFFF....."],           // موهوك
 ["....F.AA.F....",".....FAAF....."],           // حلقة
 ["..aa........aa","...a........a."],           // قرون
 ["...A......A...","....a....a....."],           // أرنب
];
const HEAD=[
"...OOOOOOOO...",
"..OHHHHHHHHO..",
"..OHVVVVVVHO..",
"..OHVEVVEVHO..",
"..OHVVVVVVHO..",
"..OhHHHHHHhO..",
"...OOOOOOOO...",
];
const BODY=[
"..OOBBBBBBOO..",
".OaOBBccBBOaO.",
".OaOBBBBBBOaO.",
".OOOBBBBBBOOO.",
"...OObbbbOO...",
];
const LEGS={
 idle:["...OLLOOLLO...","...OLLOOLLO...","..OOLLOOLLOO.."],
 w1:["...OLLOOLLO...","...OLLOOLLO...","..OOLLO.OOO..."],
 w2:["...OLLOOLLO...","...OLLOOLLO...","...OOO.OLLOO.."]};
const pal=(h,i)=>({H:P.hsl(h,.72,.6),h:P.hsl(h,.7,.4),B:P.hsl(h,.62,.47),b:P.hsl(h,.62,.3),O:P.hsl(h,.55,.11),L:[74,80,100],a:[158,168,192],V:[16,22,46],E:[90,245,255],c:[255,232,110],A:[255,72,72],F:P.hsl(h,.8,.7)});
function robot(i,leg='idle',bob=0,mode='live'){
  const h=HUES[i],p=pal(h,i),b=new P.Buf(CW,CH),ox=5,oy=22-21+0;
  const rows=[...TOPS[i],...HEAD,...BODY,...(mode==='ghost'?[]:LEGS[leg])];
  const arm=leg==='w1'?1:leg==='w2'?-1:0;
  rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='.')return;let c=p[ch];
    if(mode==='ghost')c=ch==='O'?[104,126,196]:ch==='V'?[26,30,66]:ch==='E'?[255,255,255]:[196,214,255];
    let yy=y+bob;if(arm&&ch==='a'&&y>=TOPS[i].length+HEAD.length)yy+=(x<7?arm:-arm);
    b.pset(ox+x,oy+yy+1,P.col(c))}));
  if(mode==='ghost'){const y0=oy+TOPS[i].length+HEAD.length+BODY.length+bob+1;for(let x=2;x<12;x++){const l=2+(x%3===0?2:x%3===1?1:3);for(let y=0;y<l;y++)b.pset(ox+x,y0+y,P.col(y===l-1?[104,126,196]:[196,214,255]))}}
  return b}
function dead(i){const b=new P.Buf(CW,CH),s=robot(i,'idle',0);
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const c=s.get(x,y);if(c>>>24){ // تدوير 90° وراحة على الأرض
    const nx=y,ny=CH-1-x+(CH-1-21)+0;b.pset(Math.max(0,Math.min(CW-1,nx)),Math.max(0,Math.min(CH-1,ny-0)),c)}}
  // عيون X حمرا + شرار
  const t=P.bounds?P.bounds(b):null;return b}
const sheet=new P.Buf(CW*5,CH*8);
for(let i=0;i<8;i++){[robot(i,'idle'),robot(i,'w1',-1),robot(i,'w2',-1),robot(i,'idle',0,'ghost'),dead(i)].forEach((f,k)=>sheet.sprite(f,k*CW,i*CH))}
fs.writeFileSync(OUT+'robots.png',P.png(sheet));
/* ============ القصر ============ */
const TS=16,W=48,H=30;
const rooms={library:[2,2,12,8,'wood'],bedroom:[18,2,12,8,'carpet'],lab:[34,2,12,8,'tile'],kitchen:[2,20,12,8,'stone'],ballroom:[18,20,12,8,'checker'],crypt:[34,20,12,8,'dark'],hall:[2,12,44,6,'hall']};
const links=[[7,10,2,2],[23,10,2,2],[39,10,2,2],[7,18,2,2],[23,18,2,2],[39,18,2,2]];
const floor=Array.from({length:H},()=>Array(W).fill(null));
for(const[k,[x,y,w,h,s]]of Object.entries(rooms))for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)floor[j][i]={k,s};
for(const[x,y,w,h]of links)for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)floor[j][i]={k:'hall',s:'hall'};
const buf=new P.Buf(W*TS,H*TS);
const R=(x,y,w,h,c)=>buf.rect(x,y,x+w,y+h,P.col(c));
const pals={wood:[[78,54,40],[94,66,48],[56,38,28]],carpet:[[104,38,56],[120,46,66],[72,26,42]],tile:[[58,84,96],[72,100,112],[40,60,70]],stone:[[78,78,90],[92,92,106],[54,54,64]],checker:[[66,56,104],[38,34,68],[48,42,78]],dark:[[46,42,58],[58,54,72],[30,26,40]],hall:[[92,72,62],[106,84,72],[66,50,46]]};
function tileFloor(i,j,f){const p=pals[f.s],x=i*TS,y=j*TS;
 if(f.s==='checker'){R(x,y,TS,TS,((i+j)&1)?p[0]:p[1]);if((i+j)&1)R(x+3,y+3,3,1,p[2]);return}
 R(x,y,TS,TS,p[0]);
 if(f.s==='wood'||f.s==='hall'){R(x,y+7,TS,1,p[2]);R(x,y+15,TS,1,p[2]);R(x+((j*5+i*3)%12),y,1,7,p[2]);R(x+((j*3+i*7)%12),y+8,1,7,p[2]);R(x+2,y+3,5,1,p[1]);R(x+9,y+11,4,1,p[1])}
 else if(f.s==='tile'||f.s==='stone'){R(x,y,TS,1,p[2]);R(x,y,1,TS,p[2]);R(x+3,y+3,4,1,p[1]);R(x+10,y+9,2,2,p[1])}
 else if(f.s==='carpet'){if((i+j)%2==0)R(x+7,y+7,2,2,p[1]);R(x,y,TS,1,p[2])}
 else{R(x+((i*7+j*3)%10)+2,y+((i*5+j)%10)+2,3,1,p[1]);R(x,y+15,TS,1,p[2])}}
const isF=(i,j)=>j>=0&&j<H&&i>=0&&i<W&&floor[j][i];
const torches=[];
for(let j=0;j<H;j++)for(let i=0;i<W;i++){const f=floor[j][i],x=i*TS,y=j*TS;
 if(f){tileFloor(i,j,f);continue}
 R(x,y,TS,TS,[12,10,20]);
 if(isF(i,j+1)){R(x,y,TS,TS,[66,52,78]);for(let r=0;r<4;r++){R(x,y+r*4+3,TS,1,[46,36,58]);for(let c=0;c<2;c++)R(x+((c*8+(r&1)*4)%16),y+r*4,1,3,[46,36,58])}R(x,y,TS,2,[92,76,104]);R(x,y+TS-2,TS,2,[30,22,40]);
  // زخارف الحيطان: نافذة قمر / لوحة / شمعدان
  const k=(i*7+j*13)%9;
  if(k===0&&isF(i,j+1)&&isF(i+1,j+1)===isF(i,j+1)){R(x+4,y+3,8,9,[24,28,60]);R(x+4,y+3,8,1,[120,100,70]);R(x+7,y+3,2,9,[120,100,70]);R(x+9,y+5,2,2,[240,240,200])}
  else if(k===3){R(x+3,y+3,10,9,[110,80,40]);R(x+4,y+4,8,7,[70,40,80]);R(x+6,y+6,3,3,[200,170,120])}
  else if(k===5){R(x+6,y+6,4,6,[90,80,60]);torches.push([x+8,y+6])}
 }
 else if(isF(i-1,j)||isF(i+1,j)||isF(i,j-1)){R(x,y,TS,TS,[34,26,44])}}
function bookshelf(x,y){R(x,y,32,14,[64,42,30]);R(x,y+6,32,2,[40,26,18]);const cs=[[200,60,60],[60,120,200],[220,180,60],[90,180,90],[170,90,200]];for(let k=0;k<7;k++){R(x+2+k*4,y+1,3,5,cs[k%5]);R(x+2+k*4,y+8,3,5,cs[(k+2)%5])}}
function table(x,y,w,h,c=[124,86,58]){R(x,y,w,h,c);R(x,y,w,2,[156,114,80]);R(x,y+h,w,3,[60,40,28])}
function candle(x,y){R(x,y,3,6,[240,230,200]);R(x+1,y-3,1,3,[255,200,60]);R(x,y-4,3,1,[255,140,40])}
function bed(x,y){R(x,y,24,30,[222,222,238]);R(x,y,24,8,[200,80,90]);R(x+2,y+2,8,5,[255,255,255]);R(x,y+30,24,3,[60,40,28])}
function cauldron(x,y){R(x,y+4,20,12,[40,44,52]);R(x+2,y,16,6,[70,200,100]);R(x+4,y+1,3,2,[160,255,170]);R(x+2,y+16,4,3,[30,30,36]);R(x+14,y+16,4,3,[30,30,36])}
function coffin(x,y){R(x+3,y,14,5,[70,50,40]);R(x,y+5,20,34,[84,60,46]);R(x+3,y+8,14,28,[58,40,32]);R(x+8,y+14,4,12,[200,190,160]);R(x+5,y+18,10,3,[200,190,160])}
function piano(x,y){R(x,y,40,18,[20,20,28]);R(x+2,y+10,36,6,[240,240,240]);for(let k=0;k<9;k++)R(x+4+k*4,y+10,1,4,[20,20,28])}
function stove(x,y){R(x,y,30,18,[112,114,126]);R(x+3,y+3,10,8,[40,40,48]);R(x+16,y+3,10,8,[40,40,48]);R(x+6,y+5,4,3,[255,140,40])}
function labT(x,y){R(x,y,40,16,[98,112,122]);R(x+4,y-6,6,8,[120,255,200]);R(x+14,y-9,5,11,[255,120,200]);R(x+26,y-5,7,7,[120,180,255])}
function rug(x,y,w,h,c){R(x,y,w,h,c);R(x+2,y+2,w-4,h-4,[c[0]*.8|0,c[1]*.8|0,c[2]*.8|0]);R(x+5,y+5,w-10,1,[c[0]*1.1|0,c[1]*1.1|0,c[2]*1.1|0])}
function fire(x,y){R(x,y,28,16,[80,70,76]);R(x+4,y+4,20,12,[20,14,16]);R(x+9,y+7,10,8,[255,160,40]);R(x+12,y+4,4,8,[255,230,120])}
function barrel(x,y){R(x,y,12,14,[104,70,40]);R(x,y+3,12,1,[50,34,20]);R(x,y+10,12,1,[50,34,20]);R(x+2,y,8,2,[130,92,56])}
function plant(x,y){R(x+3,y+8,8,7,[120,70,50]);R(x+5,y,4,9,[60,140,70]);R(x+2,y+2,4,4,[70,160,80]);R(x+8,y+3,4,4,[70,160,80])}
function web(x,y){for(let k=0;k<8;k++){R(x+k,y,1,8-k,[190,190,205])}R(x,y+3,6,1,[190,190,205]);R(x,y+6,3,1,[190,190,205])}
function vent(x,y){R(x,y,16,10,[62,66,78]);R(x,y,16,1,[90,94,108]);for(let k=0;k<4;k++)R(x+2,y+2+k*2,12,1,[18,18,26])}
function button(x,y){R(x,y,24,14,[120,86,60]);R(x,y,24,2,[150,112,80]);R(x+8,y-5,8,8,[130,20,24]);R(x+9,y-6,6,5,[230,50,50]);R(x+10,y-6,2,2,[255,160,160])}
const rm=k=>{const[a,b,c,d]=rooms[k];return[a*TS,b*TS,c*TS,d*TS]};
const T=[],V=[],names={};
const task=(k,dx,dy,n)=>{const[x,y]=rm(k);R(x+dx-5,y+dy-5,10,10,[255,222,84]);R(x+dx-3,y+dy-3,6,6,[255,250,196]);R(x+dx-1,y+dy-1,2,2,[255,160,40]);T.push({r:k,n,x:x+dx,y:y+dy})};
const ven=(k,dx,dy)=>{const[x,y]=rm(k);vent(x+dx,y+dy);V.push({r:k,x:x+dx+8,y:y+dy+16})};
let[x,y]=rm('library');rug(x+60,y+50,70,50,[96,42,74]);bookshelf(x+16,y+4);bookshelf(x+80,y+4);bookshelf(x+144,y+4);table(x+70,y+60,50,26);candle(x+90,y+56);plant(x+170,y+100);web(x,y+16);task('library',36,66,'ترتيب الكتب');task('library',160,60,'فك شفرة الكتاب');
[x,y]=rm('bedroom');bed(x+16,y+20);bed(x+60,y+20);table(x+120,y+30,36,20,[104,72,52]);candle(x+132,y+24);rug(x+90,y+80,80,30,[64,54,106]);ven('bedroom',16,100);task('bedroom',168,36,'ترتيب السرير');task('bedroom',40,110,'إصلاح اللمبة');
[x,y]=rm('lab');labT(x+16,y+14);labT(x+88,y+14);table(x+60,y+70,50,24,[130,150,160]);ven('lab',150,28);web(x+170,y+16);task('lab',150,100,'خلط المحلول');task('lab',40,100,'معايرة الجهاز');
[x,y]=rm('kitchen');stove(x+16,y+14);table(x+80,y+60,60,26,[144,112,82]);cauldron(x+150,y+20);barrel(x+170,y+100);ven('kitchen',20,100);task('kitchen',34,76,'تشغيل الفرن');task('kitchen',120,36,'تقطيع الخضار');
[x,y]=rm('ballroom');piano(x+20,y+16);rug(x+60,y+40,100,60,[124,52,72]);candle(x+50,y+30);candle(x+170,y+30);task('ballroom',160,100,'عزف المقطوعة');task('ballroom',36,100,'مسح الأرض');
[x,y]=rm('crypt');coffin(x+20,y+20);coffin(x+60,y+20);coffin(x+100,y+20);barrel(x+170,y+20);cauldron(x+150,y+60);ven('crypt',160,112);task('crypt',40,100,'إغلاق التابوت');task('crypt',120,100,'إشعال الشمعة');
[x,y]=rm('hall');rug(x+40,y+30,600,36,[104,32,44]);fire(x+320,y+4);candle(x+60,y+20);candle(x+620,y+20);plant(x+20,y+60);plant(x+670,y+60);task('hall',120,72,'تشغيل المولّد');task('hall',520,72,'تنظيف الغبار');
const hb=rm('hall'),BTN={x:hb[0]+362+12,y:hb[1]+60+10};button(hb[0]+362,hb[1]+60);
buf.get;fs.writeFileSync(OUT+'map.png',P.png(buf));
const spawn=[];for(let k=0;k<8;k++)spawn.push({x:hb[0]+90+k*78,y:hb[1]+88});
const lights=[...torches.map(([x,y])=>({x,y,r:70,t:'torch'})),{x:hb[0]+334,y:hb[1]+28,r:150,t:'fire'},{x:rm('library')[0]+95,y:rm('library')[1]+60,r:90},{x:rm('lab')[0]+60,y:rm('lab')[1]+40,r:110},{x:rm('kitchen')[0]+60,y:rm('kitchen')[1]+40,r:90},{x:rm('ballroom')[0]+100,y:rm('ballroom')[1]+50,r:110}];
const mask=floor.map(r=>r.map(c=>c?'1':'0').join(''));
const doors=links.map(([x,y,w,h])=>({x,y,w,h}));
fs.writeFileSync(OUT+'data.json',JSON.stringify({w:W*TS,h:H*TS,ts:TS,mask,tasks:T,vents:V,btn:BTN,spawn,lights,doors,rooms:Object.fromEntries(Object.entries(rooms).map(([k,[a,b,c,d]])=>[k,[a*TS,b*TS,c*TS,d*TS]]))}));
console.log('tasks',T.length,'vents',V.length,'torches',torches.length);
// معاينة
const big=new P.Buf(W*TS,H*TS);big.sprite(buf,0,0);
spawn.slice(0,6).forEach((s,i)=>big.sprite(robot(i,i%2?'idle':'w1',0),s.x-12,s.y-22));
fs.writeFileSync(__dirname+'/../assets/impostor/_preview.png',P.png(big));
fs.writeFileSync(__dirname+'/../assets/impostor/_robots_x4.png',P.png(P.sheet([{buf:sheet,label:'sheet'}],{scale:4})));
