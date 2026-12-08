/* بيضيف ربط الإشعارات (Push) في index.html — آمن للتشغيل أكتر من مرة (لو اتطبّق قبل كده بيخرج بدون تغيير).
   تشغيل:  node tools/apply-push-patch.mjs */
import fs from 'node:fs';
const F = 'index.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('function pushBoot(')) { console.log('already patched'); process.exit(0); }

const rep = (a, b) => {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error('❌ مش لاقي المكان المطلوب (' + n + ' مرة):', a.slice(0, 70)); process.exit(1); }
  s = s.replace(a, () => b);
};

/* 1) بعد أول تحميل للبروفايل: سجّل الجهاز وافتح الصفحة لو الإشعار هو اللي فتح التطبيق */
rep("if(first){first=false;buildShell();route();startSocial();trackActive();syncOffQ()}",
    "if(first){first=false;buildShell();route();startSocial();trackActive();syncOffQ();pushBoot(u)}");

/* 2) دوال الإشعارات */
rep("/* ---------- الحظر والطرد المؤقت ---------- */\n",
`/* ---------- الإشعارات (Push) ---------- */
const PUSH_URL='https://gz-push.opaidaboda.workers.dev';
function pushOpen(p){if(typeof p!=='string'||p[0]!=='/'||p[1]==='/')return;try{go(p)}catch{}}
window.addEventListener('gz-open',e=>{if(S.user&&S.profile){window.GZN&&(GZN.openUrl=null);pushOpen(e.detail)}});
function pushBoot(u){try{if(window.GZN&&GZN.native&&GZN.pushLogin)GZN.pushLogin(()=>u.getIdToken())}catch{}
  try{if(window.GZN&&GZN.openUrl){const p=GZN.openUrl;GZN.openUrl=null;setTimeout(()=>pushOpen(p),600)}}catch{}}
async function pushNotify(type,to,rid){try{if(!S.user||!NET.on)return;const t=await S.user.getIdToken();
  fetch(PUSH_URL+'/notify',{method:'POST',headers:{'Authorization':'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({type,to,rid}),keepalive:true}).catch(()=>{})}catch{}}
/* ---------- الحظر والطرد المؤقت ---------- */
`);

/* 3) أماكن الإرسال: طلب صداقة / قبول صداقة / دعوة للعب */
rep("toast('اتبعت طلب الصداقة ✅','ok')}\nACT.addfr=",
    "pushNotify('friend_request',to);toast('اتبعت طلب الصداقة ✅','ok')}\nACT.addfr=");
rep("try{await deleteDoc(doc(db,'requests',from+'_'+u))}catch{}toast('بقيتوا أصحاب 🎉','ok')}",
    "try{await deleteDoc(doc(db,'requests',from+'_'+u))}catch{}pushNotify('friend_accept',from);toast('بقيتوا أصحاب 🎉','ok')}");
rep("FR.sent[r.id+f]=1;el.disabled=true;",
    "pushNotify('invite',f,r.id);FR.sent[r.id+f]=1;el.disabled=true;");

/* 4) تسجيل الخروج: شيل الجهاز من السيرفر الأول */
rep("ACT.logout=()=>signOut(auth).then(",
    "ACT.logout=async()=>{try{if(window.GZN&&GZN.pushLogout&&S.user){const t=await S.user.getIdToken();await Promise.race([GZN.pushLogout(t),sleep(2500)])}}catch{}return ACT.logout0()}\nACT.logout0=()=>signOut(auth).then(");

fs.writeFileSync(F, s);
console.log('✔ index.html patched');
