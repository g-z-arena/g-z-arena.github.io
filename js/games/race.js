/* GZ Arena — سباق الشارع: 3 حارات، تفادى العربيات، اجمع النيترو */
export function install(ctx){
const {S,$,toast,finalize,best,listen}=ctx;
const W=320,H=480,LW=W/3,CW=34,CH=58;
function playRace(el){
  el.innerHTML=`<div class="card center">${ctx.gBanner('race')}<h2 class="ch">🏎️ سباق الشارع</h2>
  <div class="hud"><span class="chip">📏 المسافة: <b id="rsc">0</b> م</span><span class="chip">⚡ نيترو: <b id="rnt">0</b></span><span class="chip">🏆 الأفضل: <b>${S.profile.scores?.race||0}</b></span></div>
  <canvas id="rcv" width="${W}" height="${H}" style="width:min(92vw,320px);aspect-ratio:${W}/${H};border-radius:16px;border:1px solid #2a3470;display:block;margin:10px auto;touch-action:none"></canvas>
  <p class="muted">اسحب يمين/شمال أو اضغط على جنب الشاشة (أو الأسهم) عشان تغيّر الحارة • اجمع ⚡ وتفادى العربيات</p></div>`;
  const cv=$('#rcv'),c=cv.getContext('2d');
  let lane,x,cars,coins,dist,nit,state='idle',raf,last=0,t=0,spd,sp=0,boost=0,dead=0,shake=0,sx=0;
  const COL=['#ff4d6d','#2fd28a','#ffb400','#4db2ff','#ff6bd6'];
  const lx=l=>l*LW+LW/2;
  function reset(){lane=1;x=lx(1);cars=[];coins=[];dist=0;nit=0;spd=210;sp=0;boost=0;t=0;shake=0;$('#rsc').textContent=0;$('#rnt').textContent=0}
  function spawn(){const n=Math.random()<.25?2:1,ls=[0,1,2].sort(()=>Math.random()-.5);
    for(let i=0;i<n;i++)cars.push({l:ls[i],y:-CH,c:COL[(Math.random()*COL.length)|0],v:.55+Math.random()*.3});
    if(Math.random()<.55){const l=ls[n%3];coins.push({l,y:-CH-30-Math.random()*80})}}
  function go(d){if(state==='over'){if(Date.now()-dead<500)return;reset();state='idle'}if(state==='idle')state='play';lane=Math.max(0,Math.min(2,lane+d))}
  async function die(){state='over';dead=Date.now();shake=1;const m=Math.floor(dist/10),sc=m+nit*5;toast('خبطت! نقاطك '+sc,'bad');
    if(sc>0){try{await finalize('rc'+Date.now(),{xp:Math.min(145,Math.floor(sc/6))+3,win:false,g:'race',sc:sc+' نقطة'});await best('race',sc)}catch(e){}}}
  let spT=0;
  function upd(dt){
    t+=dt;spd=Math.min(520,210+dist/40);const v=spd*(boost>0?1.5:1);dist+=v*dt*.1*3.2;if(boost>0)boost-=dt;
    x+=(lx(lane)-x)*Math.min(1,dt*14);sp+=v*dt;
    spT-=dt;if(spT<=0){spawn();spT=Math.max(.42,1.05-dist/6000)*(210/spd)*1.6}
    cars.forEach(k=>k.y+=v*dt*k.v*1.0+spd*dt*.0);coins.forEach(k=>k.y+=v*dt);
    cars=cars.filter(k=>k.y<H+CH);coins=coins.filter(k=>k.y<H+30);
    const py=H-110;
    for(const k of cars){if(Math.abs(lx(k.l)-x)<CW-4&&Math.abs(k.y-py)<CH-6&&boost<=0)return die()}
    coins=coins.filter(k=>{if(Math.abs(lx(k.l)-x)<26&&Math.abs(k.y-py)<40){nit++;boost=.6;$('#rnt').textContent=nit;return false}return true});
    $('#rsc').textContent=Math.floor(dist/10);
  }
  function car(cx,cy,col,me){c.save();c.translate(cx,cy);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(-CW/2+3,-CH/2+5,CW,CH);c.fillStyle=col;c.beginPath();c.roundRect(-CW/2,-CH/2,CW,CH,8);c.fill();
    c.fillStyle='#10163a';c.fillRect(-CW/2+5,me?-CH/2+10:CH/2-24,CW-10,14);c.fillStyle='#fff';c.fillRect(-CW/2+3,me?-CH/2+2:CH/2-5,6,4);c.fillRect(CW/2-9,me?-CH/2+2:CH/2-5,6,4);
    if(me){c.fillStyle='#fff';c.fillRect(-2,-CH/2+16,4,CH-20);c.fillStyle='#ffc83d';c.fillRect(-CW/2,CH/2-8,CW,4)}c.restore()}
  function draw(){
    c.save();if(shake>0){c.translate((Math.random()-.5)*8*shake,(Math.random()-.5)*8*shake);shake-=.05}
    c.fillStyle='#252a3d';c.fillRect(-10,-10,W+20,H+20);c.fillStyle='#1a1f33';c.fillRect(0,0,6,H);c.fillRect(W-6,0,6,H);
    c.fillStyle='#ffc83d';c.fillRect(0,0,4,H);c.fillRect(W-4,0,4,H);
    c.fillStyle='rgba(255,255,255,.6)';const off=sp%60;for(let l=1;l<3;l++)for(let y=-60;y<H+60;y+=60)c.fillRect(l*LW-2,y+off,4,30);
    if(boost>0){c.fillStyle='rgba(120,200,255,.12)';for(let i=0;i<8;i++)c.fillRect(Math.random()*W,Math.random()*H,2,30)}
    coins.forEach(k=>{c.save();c.translate(lx(k.l),k.y);c.fillStyle='#ffc83d';c.shadowColor='#ffc83d';c.shadowBlur=14;c.beginPath();c.arc(0,0,13,0,6.28);c.fill();c.shadowBlur=0;c.fillStyle='#10163a';c.font='900 18px sans-serif';c.textAlign='center';c.fillText('⚡',0,6);c.restore()});
    cars.forEach(k=>car(lx(k.l),k.y,k.c,false));
    if(boost>0){c.fillStyle='rgba(255,150,40,.7)';c.beginPath();c.moveTo(x-8,H-76);c.lineTo(x,H-40+Math.random()*24);c.lineTo(x+8,H-76);c.fill()}
    car(x,H-110,'#8b3dff',true);
    c.fillStyle='#fff';c.textAlign='center';c.font='900 34px Changa,sans-serif';if(state==='play')c.fillText(Math.floor(dist/10)+'م',W/2,54);
    c.restore();
    if(state!=='play'){c.fillStyle='rgba(5,8,32,.6)';c.fillRect(0,H/2-60,W,120);c.fillStyle='#fff';c.textAlign='center';c.font='800 26px Changa,sans-serif';c.fillText(state==='over'?'خبطت! 💥':'جاهز؟',W/2,H/2-14);c.font='700 15px Cairo,sans-serif';c.fillStyle='#ffc83d';c.fillText(state==='over'?'نقاطك '+(Math.floor(dist/10)+nit*5)+' — اضغط للعب تاني':'اسحب أو اضغط للبدء',W/2,H/2+20)}
  }
  function loop(ts){raf=requestAnimationFrame(loop);const dt=Math.min(.04,(ts-last)/1000);last=ts;if(state==='play')upd(dt);else t+=dt;draw()}
  let px=0,moved=0;
  cv.addEventListener('pointerdown',e=>{e.preventDefault();px=e.clientX;moved=0});
  cv.addEventListener('pointermove',e=>{if(!px||moved)return;const d=e.clientX-px;if(Math.abs(d)>22){moved=1;go(d>0?1:-1)}});
  cv.addEventListener('pointerup',e=>{if(!moved){const r=cv.getBoundingClientRect();go(e.clientX<r.left+r.width/2?-1:1)}px=0});
  const kd=e=>{const k=e.key;if(k==='ArrowLeft'||k==='a'){e.preventDefault();go(-1)}else if(k==='ArrowRight'||k==='d'){e.preventDefault();go(1)}};document.addEventListener('keydown',kd);
  reset();raf=requestAnimationFrame(loop);
  listen(()=>{cancelAnimationFrame(raf);document.removeEventListener('keydown',kd)});
}
return {play:playRace};
}
