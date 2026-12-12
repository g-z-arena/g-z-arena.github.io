/* GZ Arena — خفة اليد: قطّع الفاكهة بالسحب وتفادى القنابل */
export function install(ctx){
const {S,$,toast,finalize,best,listen}=ctx;
const W=320,H=480,G=520;
/* الفاكهة رسومات كرتونية من أيقونات Noto Emoji (Apache 2.0) في assets/games/fruits.webp — لو الصورة ما تحمّلتش بنرجع للإيموجي */
const FR=[['🍉','#ff4d6d',0],['🍊','#ff9a2e',1],['🍎','#ff3b3b',2],['🍋','#ffe14a',3],['🍇','#b06bff',4],['🍓','#ff5a7a',5],['🥝','#7ed957',6],['🍍','#ffc83d',7],['🍌','#ffe14a',8]];
const SPR=new Image();let sprOk=false;SPR.onload=()=>{sprOk=true};SPR.src='/assets/games/fruits.png';
function playSlice(el){
  el.innerHTML=`<div class="card center">${ctx.gBanner('slice')}<h2 class="ch">🍉 خفة اليد</h2>
  <div class="hud"><span class="chip">⭐ النقاط: <b id="ssc">0</b></span><span class="chip">❤️ <b id="shp">3</b></span><span class="chip">🏆 الأفضل: <b>${S.profile.scores?.slice||0}</b></span></div>
  <canvas id="scv" width="${W}" height="${H}" style="width:min(92vw,320px);aspect-ratio:${W}/${H};border-radius:16px;border:1px solid #2a3470;display:block;margin:10px auto;touch-action:none;cursor:crosshair"></canvas>
  <p class="muted">اسحب صباعك أو الماوس على الفاكهة عشان تقطّعها • 💣 لو لمستها تخسر • 3 فاكهة تقع = انتهت</p></div>`;
  const cv=$('#scv'),c=cv.getContext('2d');
  let it,parts,trail,score,hp,state='idle',raf,last=0,t=0,sp=0,dead=0,combo=0,cT=0,flash=0,texts=[];
  function reset(){it=[];parts=[];trail=[];score=0;hp=3;sp=0;t=0;combo=0;texts=[];$('#ssc').textContent=0;$('#shp').textContent=3}
  function launch(){const bomb=Math.random()<Math.min(.28,.1+score/400),f=FR[(Math.random()*FR.length)|0],x=40+Math.random()*(W-80);
    it.push({x,y:H+30,vx:(W/2-x)*(.25+Math.random()*.35)+(Math.random()-.5)*40,vy:-(560+Math.random()*180),r:bomb?19:24,bomb,e:bomb?'💣':f[0],si:bomb?9:f[2],col:f[1],rot:0,vr:(Math.random()-.5)*8})}
  function start(){if(state==='over'){if(Date.now()-dead<500)return;reset();state='idle'}if(state==='idle')state='play'}
  async function over(why){state='over';dead=Date.now();flash=1;toast(why+' نقاطك '+score,'bad');
    if(score>0){try{await finalize('sl'+Date.now(),{xp:Math.min(135,Math.floor(score/2))+3,win:false,g:'slice',sc:score+' نقطة'});await best('slice',score)}catch(e){}}}
  function cut(p){p.cut=1;if(p.bomb){for(let i=0;i<24;i++)parts.push({x:p.x,y:p.y,vx:(Math.random()-.5)*400,vy:(Math.random()-.5)*400,l:1,c:'#ffb400',s:4});return over('💥 قنبلة!')}
    combo=cT>0?combo+1:1;cT=.6;const pts=combo>=3?combo:1;score+=pts;$('#ssc').textContent=score;
    texts.push({x:p.x,y:p.y,t:combo>=3?'x'+combo+' كومبو!':'+1',l:1,col:combo>=3?'#ffc83d':'#fff'});
    for(let i=0;i<12;i++)parts.push({x:p.x,y:p.y,vx:(Math.random()-.5)*360,vy:(Math.random()-.9)*300,l:1,c:p.col,s:3+Math.random()*3});
    parts.push({half:1,side:0,e:p.e,si:p.si,r:p.r,x:p.x-4,y:p.y,vx:-90,vy:-60,l:1,rot:p.rot,vr:-4,s:0});parts.push({half:1,side:1,e:p.e,si:p.si,r:p.r,x:p.x+4,y:p.y,vx:90,vy:-60,l:1,rot:p.rot,vr:4,s:0})}
  let spT=0;
  function upd(dt){
    t+=dt;spT-=dt;if(spT<=0){const n=1+((Math.random()*Math.min(3,1+score/25))|0);for(let i=0;i<n;i++)launch();spT=Math.max(.55,1.3-score/120)}
    if(cT>0)cT-=dt;
    for(const p of it){p.vy+=G*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;
      if(!p.cut&&trail.length>1){for(let i=1;i<trail.length;i++){const a=trail[i-1],b=trail[i];if(b.l<.35)continue;if(segHit(a,b,p)){cut(p);if(state==='over')return;break}}}
      if(!p.cut&&p.y>H+40&&p.vy>0){p.cut=2;if(!p.bomb){hp--;$('#shp').textContent=Math.max(0,hp);combo=0;if(hp<=0)return over('وقعت منك!')}}}
    it=it.filter(p=>!p.cut);
    parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=G*.6*dt;p.l-=dt*(p.half?.9:2);if(p.half)p.rot+=p.vr*dt});parts=parts.filter(p=>p.l>0);
    trail.forEach(q=>q.l-=dt*4);trail=trail.filter(q=>q.l>0);texts.forEach(q=>{q.y-=40*dt;q.l-=dt*1.4});texts=texts.filter(q=>q.l>0);
  }
  function segHit(a,b,p){const dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy||1;let u=((p.x-a.x)*dx+(p.y-a.y)*dy)/l2;u=Math.max(0,Math.min(1,u));const qx=a.x+u*dx-p.x,qy=a.y+u*dy-p.y;return qx*qx+qy*qy<(p.r+6)**2}
  function draw(){
    c.globalAlpha=1;c.shadowBlur=0;c.shadowColor='transparent';c.globalCompositeOperation='source-over';
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#20124a');g.addColorStop(1,'#5a2a8a');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<5;i++)c.fillRect(0,i*100+((t*10)%100),W,2);
    c.textAlign='center';c.textBaseline='middle';
    parts.forEach(p=>{c.globalAlpha=Math.max(0,p.l);if(p.half){c.save();c.translate(p.x,p.y);c.rotate(p.rot);if(sprOk){const d=p.r*2.3;c.beginPath();c.rect(p.side?0:-d/2,-d/2,d/2,d);c.clip();c.drawImage(SPR,p.si*64,0,64,64,-d/2,-d/2,d,d)}else{c.font='26px serif';c.fillText(p.e,0,0)}c.restore()}else{c.fillStyle=p.c;c.fillRect(p.x,p.y,p.s,p.s)}});c.globalAlpha=1;
    c.globalAlpha=1;
    it.forEach(p=>{c.save();c.translate(p.x,p.y);c.rotate(p.rot);if(p.bomb){c.shadowColor='#ff3b3b';c.shadowBlur=14}if(sprOk){const d=p.r*2.3;c.drawImage(SPR,p.si*64,0,64,64,-d/2,-d/2,d,d)}else{c.font=(p.r*2)+'px serif';c.fillText(p.e,0,2)}c.restore()});
    if(trail.length>1){c.lineCap='round';for(let i=1;i<trail.length;i++){const a=trail[i-1],b=trail[i];c.strokeStyle='rgba(255,255,255,'+Math.max(0,b.l)+')';c.lineWidth=2+b.l*6;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}}
    texts.forEach(q=>{c.globalAlpha=Math.max(0,q.l);c.fillStyle=q.col;c.font='900 22px Changa,sans-serif';c.fillText(q.t,q.x,q.y)});c.globalAlpha=1;
    if(state!=='play'){c.fillStyle='rgba(5,8,32,.6)';c.fillRect(0,H/2-60,W,120);c.fillStyle='#fff';c.font='800 26px Changa,sans-serif';c.fillText(state==='over'?'انتهت اللعبة 💥':'جاهز؟',W/2,H/2-14);c.font='700 15px Cairo,sans-serif';c.fillStyle='#ffc83d';c.fillText(state==='over'?'نقاطك '+score+' — اسحب للعب تاني':'اسحب على الفاكهة للبدء',W/2,H/2+20)}
    if(flash>0){c.fillStyle='rgba(255,255,255,'+flash*.6+')';c.fillRect(0,0,W,H);flash-=.06}
  }
  function loop(ts){raf=requestAnimationFrame(loop);const dt=Math.min(.04,(ts-last)/1000);last=ts;if(state==='play')upd(dt);else{t+=dt;trail.forEach(q=>q.l-=dt*4);trail=trail.filter(q=>q.l>0)}draw()}
  let down=0;
  const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H,l:1}};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();down=1;cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);start();trail=[pos(e)]});
  cv.addEventListener('pointermove',e=>{if(!down)return;e.preventDefault();const q=pos(e),l=trail[trail.length-1];if(!l||Math.hypot(q.x-l.x,q.y-l.y)>3)trail.push(q);if(trail.length>14)trail.shift()});
  const up=()=>{down=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  reset();raf=requestAnimationFrame(loop);
  listen(()=>cancelAnimationFrame(raf));
}
return {play:playSlice};
}
