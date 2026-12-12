/* GZ Arena — مهام اليوم + تحدي الأسبوع (منطق بحت، من غير Firebase)
   - اليوم بيتحسب بتوقيت UTC (بيتجدد 2 الفجر بتوقيت القاهرة شتاءً)، والأسبوع بيبدأ السبت 00:00 UTC. نفس الحساب في firestore.rules (qcOk).
   - التقدّم محفوظ على الجهاز (localStorage)؛ استلام المكافأة هو اللي بيتسجّل في حساب اللاعب (users.qc) بقواعد تمنع التكرار. */
export const dayKey=(t=Date.now())=>{const d=new Date(t);return d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate()};
export const weekKey=(t=Date.now())=>Math.floor((t-172800000)/604800000);
export const dayEnd=(t=Date.now())=>{const d=new Date(t);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()+1)};
export const weekEnd=(t=Date.now())=>(weekKey(t)+1)*604800000+172800000;

/* m: pl لعبات • w انتصارات • mp جماعية • so فردية • xp نقاط خبرة • gs ألعاب مختلفة • mw انتصارات جماعية */
const Q=[
 {lv:1,id:'p2',ic:'🎮',t:'العب لعبتين',m:'pl',n:2},{lv:1,id:'p3',ic:'🎮',t:'العب 3 ألعاب',m:'pl',n:3},{lv:1,id:'so1',ic:'🧠',t:'العب لعبة فردية',m:'so',n:1},{lv:1,id:'mp1',ic:'👥',t:'العب لعبة جماعية',m:'mp',n:1},
 {lv:2,id:'w1',ic:'🏆',t:'اكسب جولة',m:'w',n:1},{lv:2,id:'xp80',ic:'⭐',t:'اجمع 80 XP',m:'xp',n:80},{lv:2,id:'gs2',ic:'🎲',t:'العب لعبتين مختلفتين',m:'gs',n:2},{lv:2,id:'p5',ic:'🎮',t:'العب 5 ألعاب',m:'pl',n:5},
 {lv:3,id:'w2',ic:'🔥',t:'اكسب جولتين',m:'w',n:2},{lv:3,id:'xp200',ic:'💎',t:'اجمع 200 XP',m:'xp',n:200},{lv:3,id:'mw1',ic:'👑',t:'اكسب جولة جماعية',m:'mw',n:1},{lv:3,id:'gs3',ic:'🎲',t:'جرّب 3 ألعاب مختلفة',m:'gs',n:3},
];
export const QREW={1:25,2:50,3:100};
const hash=n=>{let h=(n^0x9e3779b9)>>>0;h=Math.imul(h^(h>>>15),0x85ebca6b)>>>0;h=Math.imul(h^(h>>>13),0xc2b2ae35)>>>0;return (h^(h>>>16))>>>0};
export function questsFor(dk=dayKey()){const h=hash(dk);return [1,2,3].map((lv,i)=>{const pool=Q.filter(x=>x.lv===lv);const q=pool[(h>>>(i*5))%pool.length];return {...q,xp:QREW[lv],idx:i}})}

const W=[
 {id:'w10',ic:'🏆',t:'اكسب 10 جولات',d:'انتصارات في أي لعبة خلال الأسبوع',m:'w',n:10,xp:300},
 {id:'p20',ic:'🎮',t:'العب 20 لعبة',d:'أي ألعاب فردي أو جماعي',m:'pl',n:20,xp:250},
 {id:'xp1500',ic:'⭐',t:'اجمع 1500 XP',d:'من اللعب في أي لعبة',m:'xp',n:1500,xp:350},
 {id:'mp6',ic:'👥',t:'العب 6 ألعاب جماعية',d:'ادخل غرف مع صحابك',m:'mp',n:6,xp:300},
 {id:'gs5',ic:'🎲',t:'جرّب 5 ألعاب مختلفة',d:'نوّع في الألعاب خلال الأسبوع',m:'gs',n:5,xp:250},
 {id:'mw4',ic:'👑',t:'اكسب 4 جولات جماعية',d:'انتصارات في الغرف',m:'mw',n:4,xp:400},
 {id:'so10',ic:'🧠',t:'العب 10 ألعاب فردية',d:'تحديات الألعاب الفردية',m:'so',n:10,xp:250},
 {id:'w15',ic:'🔥',t:'اكسب 15 جولة',d:'تحدي المحترفين',m:'w',n:15,xp:450},
];
/* override: من config/weekly (الأدمن) — لازم wk يساوي الأسبوع الحالي */
export function weeklyFor(wk=weekKey(),ov=null){
  if(ov&&+ov.wk===wk&&ov.t&&ov.m&&+ov.n>0)return {id:'ov'+wk,ic:ov.ic||'🏆',t:String(ov.t).slice(0,50),d:String(ov.d||'').slice(0,90),m:ov.m,n:Math.min(500,+ov.n),xp:Math.max(10,Math.min(500,+ov.xp||250)),g:ov.g||'',wk};
  const w=W[hash(wk*7919)%W.length];return {...w,wk}}

/* ---------- التقدّم المحلي ---------- */
const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch{return null}};
const blank=()=>({pl:0,w:0,mp:0,so:0,xp:0,mw:0,gs:[]});
export function load(uid){const dk=dayKey(),wk=weekKey();
  let d=LS('gz_qp');if(!d||d.u!==uid||d.d!==dk)d={u:uid,d:dk,p:blank()};
  let w=LS('gz_wp');if(!w||w.u!==uid||w.w!==wk)w={u:uid,w:wk,p:blank()};
  return {d,w}}
const bump=(p,r)=>{p.pl++;if(r.win){p.w++;if(r.mp)p.mw++}if(r.mp)p.mp++;else p.so++;p.xp+=Math.max(0,r.xp|0);if(r.g&&!p.gs.includes(r.g))p.gs.push(r.g)};
/* r = {g, win, xp, mp} — بيتنادى بعد كل جولة اتسجّلت */
export function track(uid,r,wcfg){const s=load(uid);bump(s.d.p,r);if(!wcfg||!wcfg.g||wcfg.g===r.g)bump(s.w.p,r);LS('gz_qp',s.d);LS('gz_wp',s.w);return s}
export const val=(p,m)=>m==='gs'?p.gs.length:(p[m]||0);
export const left=ms=>{const m=Math.max(1,Math.ceil(ms/60000));if(m<60)return m+' د';const h=Math.floor(m/60);return h<24?h+' س '+(m%60?(m%60)+' د':''):Math.floor(h/24)+' يوم '+(h%24)+' س'};
