/* GZ Arena — المواسم. موسم واحد شغّال في كل وقت (config/season: {id,start,end,on}).
   الملف ده فيه: تعريف المواسم + عناصر المتجر الحصرية + المؤثرات البصرية (جزيئات طاقة). بيتحمّل لما الموسم يشتغل بس. */
export const SEASONS={
  aura:{id:'aura',name:'محاربو الهالة',emoji:'⚡',color:'#ffb400',days:10,
    blurb:'طاقة ولهب وهالة حوالين الأرينا كلها — عناصر حصرية بتختفي لما الموسم يخلص!',
    items:[
      {id:'fr_auraG',type:'frame',name:'هالة الشمس الذهبية',price:3600,rarity:'legend',c1:'#ffb400',c2:'#ff6a00',fx:'auraG',ord:300},
      {id:'fr_auraB',type:'frame',name:'هالة الموج الزرقاء',price:3800,rarity:'legend',c1:'#34c8ff',c2:'#2f4bff',fx:'auraB',ord:301},
      {id:'fr_auraR',type:'frame',name:'هالة القرمز المشتعلة',price:4000,rarity:'legend',c1:'#ff3b4a',c2:'#8a0010',fx:'auraR',ord:302},
      {id:'nc_aura',type:'color',name:'اسم الهالة الذهبي',price:1200,rarity:'epic',c1:'#fff6b0',c2:'#ff8a00',fx:'shimmer',ord:303},
      {id:'tt_aura',type:'title',name:'⚡ محارب الهالة',price:800,rarity:'epic',c1:'#fff6b0',c2:'#ff8a00',ord:304},
      {id:'pk_aura',type:'pack',name:'حزمة محاربو الهالة',icon:'⚡',price:2800,rarity:'legend',fam:false,perk:'',av:['aura-sun','aura-wave','aura-crimson','aura-silver','aura-forest','aura-legend'].map(f=>'img:sh/'+f+'.webp'),file:'',ord:299},
      ...[['aura-sun','محارب الشمس','epic'],['aura-wave','محارب الموج','epic'],['aura-crimson','محارب القرمز','epic'],['aura-silver','محارب الفضة','epic'],['aura-forest','محارب الغابة','epic'],['aura-legend','أسطورة الهالة','legend']]
        .map(([f,n,r],i)=>({id:'av_aura_'+i,type:'avatar',name:n,price:r==='legend'?900:600,rarity:r,file:f+'.webp',pack:'pk_aura',ord:310+i}))
    ]}
};
export const itemsFor=(id,end)=>(SEASONS[id]?SEASONS[id].items:[]).map(x=>({...x,se:id,until:end,sale:0,saleUntil:0,stock:0,on:true,sold:0,t:Date.now()}));

/* ===== المؤثرات (canvas خفيف): بتتقرا من إعدادات الموسم {k:'rise'|'fall'|'twinkle', c:['r,g,b',...]} ===== */
let cv=null,raf=0,ps=[],run=false,cfg={k:'rise',c:['255,214,74','255,150,30']};
function spawn(w,h,init){const c=cfg.c[(Math.random()*cfg.c.length)|0],k=cfg.k;
  if(k==='fall')return{x:Math.random()*w,y:init?Math.random()*h:-10,r:1+Math.random()*2.6,v:.5+Math.random()*1.1,dx:(Math.random()-.5)*.6,a:.45+Math.random()*.5,c,ph:Math.random()*6.28};
  if(k==='twinkle')return{x:Math.random()*w,y:Math.random()*h,r:.6+Math.random()*1.9,v:0,dx:(Math.random()-.5)*.08,a:.2+Math.random()*.8,c,ph:Math.random()*6.28,tw:.015+Math.random()*.03};
  return{x:Math.random()*w,y:init?Math.random()*h:h+10,r:.8+Math.random()*2.2,v:.35+Math.random()*1.1,dx:(Math.random()-.5)*.35,a:.25+Math.random()*.6,c,ph:Math.random()*6.28}}
function frame(){
  if(!run||!cv)return;const g=cv.getContext('2d'),w=cv.width,h=cv.height,k=cfg.k;g.clearRect(0,0,w,h);
  for(const p of ps){
    if(k==='fall'){p.y+=p.v;p.x+=p.dx+Math.sin(p.ph+=.02)*.4;if(p.y>h+10)Object.assign(p,spawn(w,h,false))}
    else if(k==='twinkle'){p.ph+=p.tw;p.x+=p.dx;if(p.x<-5)p.x=w+5;if(p.x>w+5)p.x=-5}
    else{p.y-=p.v;p.x+=p.dx+Math.sin(p.ph+=.03)*.25;if(p.y<-10)Object.assign(p,spawn(w,h,false))}
    const al=k==='twinkle'?p.a*(.35+.65*Math.abs(Math.sin(p.ph))):k==='fall'?p.a:p.a*(.35+.65*Math.min(1,p.y/(h*.5)));
    g.beginPath();g.fillStyle=`rgba(${p.c},${al})`;g.shadowColor=`rgba(${p.c},.9)`;g.shadowBlur=k==='fall'?4:8;g.arc(p.x,p.y,p.r,0,6.283);g.fill()}
  raf=requestAnimationFrame(frame)}
function size(){if(!cv)return;cv.width=innerWidth;cv.height=innerHeight}
function vis(){if(document.hidden){run=false;cancelAnimationFrame(raf)}else if(cv){run=true;raf=requestAnimationFrame(frame)}}
export function fx(on,conf){
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(!on||reduce){run=false;cancelAnimationFrame(raf);if(cv){cv.remove();cv=null}document.removeEventListener('visibilitychange',vis);removeEventListener('resize',size);return}
  const nc=conf&&conf.c&&conf.c.length?{k:['rise','fall','twinkle'].includes(conf.k)?conf.k:'rise',c:conf.c}:cfg;
  const changed=JSON.stringify(nc)!==JSON.stringify(cfg);cfg=nc;
  if(cv&&!changed)return;if(cv){cv.remove();cv=null;cancelAnimationFrame(raf)}
  cv=document.createElement('canvas');cv.id='snfx';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);size();
  const n=Math.min(46,Math.max(18,Math.round(innerWidth/30)));ps=Array.from({length:n},()=>spawn(cv.width,cv.height,true));
  run=true;removeEventListener('resize',size);addEventListener('resize',size);document.removeEventListener('visibilitychange',vis);document.addEventListener('visibilitychange',vis);raf=requestAnimationFrame(frame)}
