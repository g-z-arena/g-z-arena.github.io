/* بيضيف تاب "🔔 الإشعارات" في لوحة الأدمن (index.html). آمن للتشغيل أكتر من مرة.
   تشغيل:  node tools/apply-admin-push-patch.mjs */
import fs from 'node:fs';
const F = 'index.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('async function adminPush(')) { console.log('already patched'); process.exit(0); }
if (!s.includes('function pushBoot(')) { console.error('❌ طبّق tools/apply-push-patch.mjs الأول'); process.exit(1); }

const rep = (a, b) => {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error('❌ مش لاقي المكان المطلوب (' + n + ' مرة):', a.slice(0, 70)); process.exit(1); }
  s = s.replace(a, () => b);
};

/* 1) التاب في الراوتر والقايمة */
rep("'xp-rewards':'xp',players:'u'}", "'xp-rewards':'xp',players:'u',notifications:'nt'}");
rep("['الإدارة',[['u','👥','اللاعبين'],", "['الإدارة',[['u','👥','اللاعبين'],['nt','🔔','الإشعارات'],");
rep("  if(t==='sh'){await adminShop(box)}\n", "  if(t==='sh'){await adminShop(box)}\n  if(t==='nt'){await adminPush(box)}\n");

/* 2) واجهة التاب + الإرسال */
rep("/* ---------- الحظر والطرد المؤقت ---------- */\n",
`/* ---------- أدمن: إرسال إشعارات ---------- */
async function pushAdmin(path,body){const t=await S.user.getIdToken();
  const r=await fetch(PUSH_URL+path,{method:'POST',headers:{'Authorization':'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(body||{})});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||('http '+r.status));return j}
async function adminPush(box){
  box.innerHTML=\`<div class="card"><b>🔔 إرسال إشعار</b>
    <p class="muted">بيوصل لأجهزة التطبيق (أندرويد) اللي سمحت بالإشعارات. <span id="ntc">بنعدّ الأجهزة…</span></p>
    <select id="ntt"><option value="all">📢 كل اللاعبين</option><option value="one">👤 لاعب معيّن</option></select>
    <input id="ntu" dir="ltr" maxlength="16" placeholder="يوزرنيم اللاعب (لو اخترت لاعب معيّن)">
    <input id="ntti" maxlength="60" placeholder="عنوان الإشعار">
    <textarea id="ntb" rows="3" maxlength="180" placeholder="نص الإشعار"></textarea>
    <select id="ntp"><option value="/">لما يضغط عليه: الرئيسية 🏠</option><option value="/games">الألعاب 🎮</option><option value="/events">الفعاليات 📅</option><option value="/shop">المتجر 🛍️</option><option value="/leaderboard">المتصدرين 🏆</option></select>
    <button class="btn gold" style="margin-top:6px" data-a="ntsend">🚀 إرسال</button><div id="nts" class="muted" style="margin-top:8px"></div></div>\`;
  try{const j=await pushAdmin('/stats');const c=$('#ntc');if(c)c.innerHTML='<b>'+(+j.devices||0)+'</b> جهاز لـ <b>'+(+j.users||0)+'</b> لاعب.'}
  catch(e){const c=$('#ntc');if(c)c.textContent='⚠️ مش قادر أوصل للـ Worker ('+(e.message||'')+')'}}
ACT.ntsend=async el=>{if(!needAdmin())return;
  const title=($('#ntti')?.value||'').trim(),body=($('#ntb')?.value||'').trim(),url=$('#ntp')?.value||'/',one=$('#ntt')?.value==='one',st=$('#nts');
  if(!title||!body)return toast('اكتب العنوان والنص','bad');
  let uid=null,who='كل اللاعبين';
  if(one){const un=unNorm($('#ntu')?.value);if(!un)return toast('اكتب يوزرنيم اللاعب','bad');
    const sn=await getDoc(doc(db,'usernames',un));if(!sn.exists())return toast('مفيش لاعب بالاسم ده','bad');uid=sn.data().uid;who='@'+un}
  if(!await gzConfirm('تبعت الإشعار ده لـ '+who+'؟',{icon:'🔔',ok:'ابعت'}))return;
  el.disabled=true;let sent=0,failed=0,cur=null;
  try{do{const j=await pushAdmin('/broadcast',{title,body,url,uid,cursor:cur});sent+=+j.sent||0;failed+=+j.failed||0;cur=j.next||null;
      if(st)st.textContent='⏳ اتبعت لـ '+sent+' جهاز…'}while(cur&&!uid);
    if(st)st.textContent='✅ اتبعت لـ '+sent+' جهاز'+(failed?' • فشل '+failed+' (أجهزة قديمة اتشالت)':'');toast('الإشعار اتبعت ✅','ok')}
  catch(e){if(st)st.textContent='❌ فشل الإرسال: '+(e.message||'');toast('فشل الإرسال: '+(e.message||''),'bad')}
  el.disabled=false};
/* ---------- الحظر والطرد المؤقت ---------- */
`);

fs.writeFileSync(F, s);
console.log('✔ admin notifications tab added');
