/* GZ Arena — حرب الفضاء (شوتر عمودي) */
export function install(ctx){
const {S,$,toast,finalize,best,listen}=ctx;
const W=360,H=540;
function playSpace(el){
  el.innerHTML=`<div class="card center">${ctx.gBanner('space')}<h2 class="ch">🚀 حرب الفضاء</h2>
  <div class="hud"><span class="chip">⭐ <b id="ssc">0</b></span><span class="chip">🏆 الأفضل: <b>${S.profile.scores?.space||0}</b></span><span class="chip">🌊 الموجة: <b id="swv">1</b></span><span class="chip" id="slv">❤️❤️❤️</span></div>
  <canvas id="scv" width="${W}" height="${H}" style="width:min(92vw,360px);aspect-ratio:${W}/${H};border-radius:16px;border:1px solid #2a3470;background:#050820;touch-action:none;display:block;margin:10px auto"></canvas>
  <p class="muted">اسحب صباعك (أو الأسهم / A D) لتحريك المركبة • الضرب أوتوماتيك • اجمع الدروع والأسلحة 🎁</p></div>`;
  const cv=$('#scv'),c=cv.getContext('2d');
  let ship,bul,en,pw,pt,stars,score,lives,wave,kills,state='idle',raf,last=0,fireT=0,spawnT=0,tgt=W/2,keys={},inv=0,shield=0,tri=0,rapid=0,shake=0,dead=0;
  stars=Array.from({length:60},()=>({x:Math.random()*W,y:Math.random()*H,s:.4+Math.random()*1.6}));
  const R=(a,b)=>a+Math.random()*(b-a);
  function reset(){ship={x:W/2,y:H-60};bul=[];en=[];pw=[];pt=[];score=0;lives=3;wave=1;kills=0;fireT=0;spawnT=0;inv=0;shield=0;tri=0;rapid=0;tgt=W/2;hud()}
  function hud(){$('#ssc').textContent=score;$('#swv').textContent=wave;$('#slv').textContent='❤️'.repeat(Math.max(0,lives))+(shield>0?'🛡️':'')}
  function boom(x,y,col,n=12){for(let i=0;i<n;i++){const a=R(0,6.28),v=R(40,180);pt.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c:col})}}
  function spawn(){const r=Math.random(),k=r<.12+wave*.02?'tank':r<.4+wave*.03?'zig':'sm';
    en.push({k,x:R(24,W-24),y:-24,hp:k==='tank'?4+(wave>>2):1,vy:(k==='tank'?45:k==='zig'?70:85)+wave*6,t:0,x0:0,fl:0});en[en.length-1].x0=en[en.length-1].x}
  function hit(){if(inv>0)return;if(shield>0){shield=0;inv=1;boom(ship.x,ship.y,'#4db2ff',16);hud();return}
    lives--;inv=1.6;shake=12;boom(ship.x,ship.y,'#ff5577',24);hud();if(lives<=0)over()}
  async function over(){state='over';dead=Date.now();toast('انتهت اللعبة! نقاطك '+score,'bad');
    if(score>0){try{await finalize('sp'+Date.now(),{xp:Math.min(150,Math.floor(score/25))+5,win:false,g:'space',sc:score+' نقطة'});await best('space',score)}catch(e){}}}
  function start(){if(state==='play')return;if(state==='over'&&Date.now()-dead<500)return;reset();state='play';last=performance.now()}
  function upd(dt){
    const sp=330;if(keys.ArrowLeft||keys.a||keys.A)tgt-=sp*dt;if(keys.ArrowRight||keys.d||keys.D)tgt+=sp*dt;tgt=Math.max(18,Math.min(W-18,tgt));ship.x+=(tgt-ship.x)*Math.min(1,dt*16);
    inv=Math.max(0,inv-dt);tri=Math.max(0,tri-dt);rapid=Math.max(0,rapid-dt);
    fireT-=dt;if(fireT<=0){fireT=rapid>0?.1:.2;const sh=(dx,vx)=>bul.push({x:ship.x+dx,y:ship.y-18,vx});sh(0,0);if(tri>0){sh(-10,-70);sh(10,70)}}
    spawnT-=dt;if(spawnT<=0){spawnT=Math.max(.28,1.0-wave*.07);spawn()}
    bul.forEach(b=>{b.y-=620*dt;b.x+=b.vx*dt});bul=bul.filter(b=>b.y>-10);
    en.forEach(e=>{e.t+=dt;e.y+=e.vy*dt;if(e.k==='zig')e.x=e.x0+Math.sin(e.t*3)*50;e.fl=Math.max(0,e.fl-dt)});
    for(const e of en){for(const b of bul){if(!b.d&&Math.abs(b.x-e.x)<(e.k==='tank'?20:14)&&Math.abs(b.y-e.y)<16){b.d=1;e.hp--;e.fl=.08;if(e.hp<=0){e.dead=1;const v=e.k==='tank'?50:e.k==='zig'?20:10;score+=v;kills++;boom(e.x,e.y,e.k==='tank'?'#ffb400':'#ff6bd6',e.k==='tank'?22:12);
        if(Math.random()<.11)pw.push({x:e.x,y:e.y,t:['shield','tri','rapid','life'][Math.random()*4|0]});
        if(kills%14===0){wave++;toast('🌊 الموجة '+wave,'ok')}hud()}}}
      if(!e.dead&&Math.abs(e.x-ship.x)<20&&Math.abs(e.y-ship.y)<20){e.dead=1;boom(e.x,e.y,'#ff5577',16);hit()}
      else if(!e.dead&&e.y>H+20){e.dead=1;hit()}}
    en=en.filter(e=>!e.dead);bul=bul.filter(b=>!b.d);
    pw.forEach(p=>p.y+=90*dt);for(const p of pw){if(Math.abs(p.x-ship.x)<22&&Math.abs(p.y-ship.y)<22){p.d=1;score+=5;if(p.t==='shield')shield=1;else if(p.t==='tri')tri=9;else if(p.t==='rapid')rapid=9;else lives=Math.min(5,lives+1);toast({shield:'🛡️ درع',tri:'🔱 ضرب ثلاثي',rapid:'⚡ ضرب سريع',life:'❤️ حياة'}[p.t],'ok');hud()}}
    pw=pw.filter(p=>!p.d&&p.y<H+20);
    pt.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt*1.8});pt=pt.filter(p=>p.l>0);
  }
  function drawShip(x,y){c.save();c.translate(x,y);c.fillStyle='#4db2ff';c.beginPath();c.moveTo(0,-20);c.lineTo(15,14);c.lineTo(0,8);c.lineTo(-15,14);c.closePath();c.fill();c.fillStyle='#fff';c.fillRect(-2,-8,4,10);
    c.fillStyle='#ffb400';c.beginPath();c.moveTo(-5,10);c.lineTo(0,18+Math.random()*8);c.lineTo(5,10);c.fill();c.restore()}
  function draw(){
    c.save();if(shake>0){c.translate(R(-shake,shake)/2,R(-shake,shake)/2);shake--}
    c.fillStyle='#050820';c.fillRect(-10,-10,W+20,H+20);
    stars.forEach(s=>{s.y+=s.s*(state==='play'?1.2:.3);if(s.y>H){s.y=0;s.x=Math.random()*W}c.fillStyle='rgba(180,200,255,'+(.25+s.s/3)+')';c.fillRect(s.x,s.y,s.s>1.2?2:1,s.s>1.2?2:1)});
    if(state!=='idle'){
      bul.forEach(b=>{c.fillStyle='#8cf';c.fillRect(b.x-1.5,b.y-8,3,12)});
      en.forEach(e=>{c.save();c.translate(e.x,e.y);c.fillStyle=e.fl>0?'#fff':e.k==='tank'?'#ffb400':e.k==='zig'?'#ff6bd6':'#ff5577';
        if(e.k==='tank'){c.fillRect(-18,-12,36,24);c.fillStyle='#7a4a00';c.fillRect(-8,-4,16,8)}else{c.beginPath();c.moveTo(0,16);c.lineTo(14,-12);c.lineTo(0,-5);c.lineTo(-14,-12);c.closePath();c.fill()}c.restore()});
      pw.forEach(p=>{c.fillStyle={shield:'#4db2ff',tri:'#b46bff',rapid:'#ffd24d',life:'#ff6b8b'}[p.t];c.beginPath();c.arc(p.x,p.y,10,0,6.28);c.fill();c.fillStyle='#fff';c.font='12px sans-serif';c.textAlign='center';c.fillText({shield:'🛡',tri:'🔱',rapid:'⚡',life:'❤'}[p.t],p.x,p.y+4)});
      if(state==='play'&&!(inv>0&&Math.floor(inv*12)%2)){drawShip(ship.x,ship.y);if(shield>0){c.strokeStyle='#4db2ff';c.lineWidth=2;c.beginPath();c.arc(ship.x,ship.y,24,0,6.28);c.stroke()}}
      pt.forEach(p=>{c.globalAlpha=Math.max(0,p.l);c.fillStyle=p.c;c.fillRect(p.x-2,p.y-2,4,4)});c.globalAlpha=1}
    c.restore();
    if(state!=='play'){c.fillStyle='rgba(5,8,32,.72)';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.textAlign='center';c.font='800 30px Changa,sans-serif';c.fillText(state==='over'?'انتهت اللعبة':'حرب الفضاء 🚀',W/2,H/2-20);c.font='700 16px Cairo,sans-serif';c.fillStyle='#ffc83d';c.fillText(state==='over'?'نقاطك: '+score+' — اضغط للعب تاني':'اضغط للبدء',W/2,H/2+16)}
  }
  function loop(t){raf=requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;if(state==='play')upd(dt);draw()}
  const mv=e=>{const r=cv.getBoundingClientRect();tgt=(e.clientX-r.left)/r.width*W};
  cv.addEventListener('pointerdown',e=>{start();mv(e);cv.setPointerCapture&&cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')mv(e)});
  const kd=e=>{keys[e.key]=1;if(['ArrowLeft','ArrowRight',' '].includes(e.key)){e.preventDefault();if(e.key===' ')start()}if(state!=='play'&&e.key!==' '&&['ArrowLeft','ArrowRight','a','d','A','D'].includes(e.key))start()},ku=e=>{keys[e.key]=0};
  document.addEventListener('keydown',kd);document.addEventListener('keyup',ku);
  reset();raf=requestAnimationFrame(loop);
  listen(()=>{cancelAnimationFrame(raf);document.removeEventListener('keydown',kd);document.removeEventListener('keyup',ku)});
}
return {play:playSpace};
}
