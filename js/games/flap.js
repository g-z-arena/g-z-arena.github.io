/* GZ Arena — طيّارة (فلابي) */
export function install(ctx){
const {S,$,toast,finalize,best,listen}=ctx;
const W=320,H=480,G=1500,JUMP=-430,PW=56;
function playFlap(el){
  el.innerHTML=`<div class="card center">${ctx.gBanner('flap')}<h2 class="ch">🦅 فلابي بيرد</h2>
  <div class="hud"><span class="chip">⭐ النقاط: <b id="fsc">0</b></span><span class="chip">🏆 الأفضل: <b>${S.profile.scores?.flap||0}</b></span></div>
  <canvas id="fcv" width="${W}" height="${H}" style="width:min(92vw,320px);aspect-ratio:${W}/${H};border-radius:16px;border:1px solid #2a3470;display:block;margin:10px auto;touch-action:none"></canvas>
  <p class="muted">اضغط على الشاشة أو Space عشان تطير • عدّي من بين الأعمدة من غير ما تخبط</p></div>`;
  const cv=$('#fcv'),c=cv.getContext('2d');
  let y,vy,pipes,score,state='idle',raf,last=0,t=0,dead=0,pt=[],spd,flash=0;
  const gap=()=>Math.max(112,168-score*2.2);
  function reset(){y=H/2;vy=0;pipes=[];score=0;spd=120;t=0;pt=[];$('#fsc').textContent=0;addPipe(W+60);addPipe(W+60+190)}
  function addPipe(x){const g=gap();pipes.push({x,top:60+Math.random()*(H-120-g-40),g,ok:0})}
  function flap(){if(state==='over'){if(Date.now()-dead<450)return;reset();state='idle'}if(state==='idle')state='play';vy=JUMP;for(let i=0;i<5;i++)pt.push({x:80,y:y+10,vx:-60-Math.random()*60,vy:Math.random()*80-30,l:1})}
  async function die(){state='over';dead=Date.now();flash=1;toast('خبطت! نقاطك '+score,'bad');
    if(score>0){try{await finalize('fl'+Date.now(),{xp:Math.min(110,score*4)+3,win:false,g:'flap',sc:score+' نقطة'});await best('flap',score)}catch(e){}}}
  function upd(dt){
    t+=dt;vy+=G*dt;y+=vy*dt;spd=120+Math.min(110,score*4);
    pipes.forEach(p=>p.x-=spd*dt);
    if(pipes[pipes.length-1].x<W-190)addPipe(W+PW);if(pipes[0].x<-PW-10)pipes.shift();
    for(const p of pipes){if(!p.ok&&p.x+PW<80){p.ok=1;score++;$('#fsc').textContent=score}
      if(80+12>p.x&&80-12<p.x+PW&&(y-12<p.top||y+12>p.top+p.g))return die()}
    if(y>H-28||y<-20)die();
    pt.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt*2.5});pt=pt.filter(p=>p.l>0);
  }
  function draw(){
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1b2a7a');g.addColorStop(1,'#7a3dd0');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='rgba(255,255,255,.08)';for(let i=0;i<4;i++){const cx=((i*140-t*18)%(W+120)+W+120)%(W+120)-60;c.beginPath();c.arc(cx,90+i*70,26,0,6.28);c.arc(cx+24,98+i*70,20,0,6.28);c.fill()}
    pipes.forEach(p=>{[[0,p.top],[p.top+p.g,H]].forEach(([a,b],i)=>{c.fillStyle='#2fd28a';c.fillRect(p.x,a,PW,b-a);c.fillStyle='#1ea56c';c.fillRect(p.x+PW-8,a,8,b-a);c.fillStyle='#4af0a6';c.fillRect(p.x-4,i?a:b-18,PW+8,18)})});
    c.fillStyle='#ffb400';c.fillRect(0,H-20,W,20);c.fillStyle='#c27a00';for(let i=0;i<W;i+=24)c.fillRect(((i-t*80)%W+W)%W,H-20,12,4);
    pt.forEach(p=>{c.globalAlpha=p.l;c.fillStyle='#fff';c.fillRect(p.x,p.y,4,4)});c.globalAlpha=1;
    const by=state==='idle'?y+Math.sin(t*4)*8:y,rot=state==='idle'?0:Math.max(-.5,Math.min(1.2,vy/500));
    c.save();c.translate(80,by);c.rotate(rot);c.fillStyle='#ffc83d';c.beginPath();c.ellipse(0,0,16,12,0,0,6.28);c.fill();c.fillStyle='#ff8a00';c.beginPath();c.ellipse(-5,3+Math.sin(t*20)*3,9,5,-.4,0,6.28);c.fill();
    c.fillStyle='#fff';c.beginPath();c.arc(7,-4,5,0,6.28);c.fill();c.fillStyle='#111';c.beginPath();c.arc(8.5,-4,2.4,0,6.28);c.fill();c.fillStyle='#ff4d6d';c.beginPath();c.moveTo(13,0);c.lineTo(23,3);c.lineTo(13,6);c.fill();c.restore();
    c.fillStyle='#fff';c.textAlign='center';c.font='900 44px Changa,sans-serif';if(state!=='idle')c.fillText(score,W/2,70);
    if(state!=='play'){c.fillStyle='rgba(5,8,32,.55)';c.fillRect(0,H/2-60,W,120);c.fillStyle='#fff';c.font='800 26px Changa,sans-serif';c.fillText(state==='over'?'خبطت! 💥':'جاهز؟',W/2,H/2-14);c.font='700 15px Cairo,sans-serif';c.fillStyle='#ffc83d';c.fillText(state==='over'?'نقاطك '+score+' — اضغط للعب تاني':'اضغط عشان تطير',W/2,H/2+20)}
    if(flash>0){c.fillStyle='rgba(255,255,255,'+flash*.6+')';c.fillRect(0,0,W,H);flash-=.06}
  }
  function loop(ts){raf=requestAnimationFrame(loop);const dt=Math.min(.04,(ts-last)/1000);last=ts;if(state==='play')upd(dt);else t+=dt;draw()}
  cv.addEventListener('pointerdown',e=>{e.preventDefault();flap()});
  const kd=e=>{if(e.key===' '||e.key==='ArrowUp'){e.preventDefault();flap()}};document.addEventListener('keydown',kd);
  reset();raf=requestAnimationFrame(loop);
  listen(()=>{cancelAnimationFrame(raf);document.removeEventListener('keydown',kd)});
}
return {play:playFlap};
}
