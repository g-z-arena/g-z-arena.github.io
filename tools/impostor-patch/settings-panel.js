/* ---------- غرفة التحكم: إعدادات الجولة بتصميم تفاعلي ---------- */
const PRESETS=[
 ['classic','⚖️','كلاسيك',{imtk:'mid',imic:'auto',imkc:'mid',imsp:'mid',imvi:'mid'}],
 ['fast','⚡','سريعة',{imtk:'few',imic:'auto',imkc:'short',imsp:'fast',imvi:'mid'}],
 ['horror','🧟','رعب',{imtk:'many',imic:'auto',imkc:'short',imsp:'slow',imvi:'low'}],
 ['chill','🧘','هادية',{imtk:'few',imic:'1',imkc:'long',imsp:'mid',imvi:'high'}]];
const SMETA={imtk:['🛠','عدد المهام','كل بريء بياخد كام مهمة'],imic:['🔪','المخادعين','كام واحد بيخرّب اللعبة'],imkc:['⏱','كولداون القتل','الوقت بين كل قتلة'],imsp:['👟','السرعة','سرعة حركة اللاعبين'],imvi:['👁','مدى الرؤية','قد إيه بتشوف حواليك']};
const SHORTL={imic:{auto:'تلقائي','1':'واحد','2':'اتنين'}};
const lvl=(r,k)=>{const o=OPTS[k],c=String(opt(r,k,o.d));return Math.max(0,o.a.findIndex(x=>x[0]===c))/(o.a.length-1)};
const threat=r=>{const ic=String(opt(r,'imic','auto'));
  const s=(1-lvl(r,'imkc'))*.35+(1-lvl(r,'imvi'))*.25+lvl(r,'imtk')*.15+(1-lvl(r,'imsp'))*.1+(ic==='2'?.15:ic==='auto'?.07:0);
  return Math.round(Math.max(0,Math.min(1,s))*100)};
const threatL=t=>t<30?'😌 هادية':t<55?'⚖️ متوازنة':t<75?'😰 مشدودة':'💀 كابوس';
const presetOn=(r,p)=>Object.keys(p[3]).every(k=>String(opt(r,k,OPTS[k].d))===p[3][k]);
const sTile=(r,k)=>{const o=OPTS[k],host=r.host===me(),cur=String(opt(r,k,o.d)),idx=Math.max(0,o.a.findIndex(x=>x[0]===cur)),m=SMETA[k],n=o.a.length;
  return `<div class="ims-t"><div class="ims-h"><span class="ims-i">${m[0]}</span><div><b>${m[1]}</b><small>${m[2]}</small></div><span class="ims-v">${o.a[idx][1]}</span></div>
  <div class="ims-s" style="--m:${n-1};--i:${idx}"><i class="ims-f"></i>${o.a.map((x,j)=>`<button class="ims-n${j<=idx?' on':''}${j===idx?' cur':''}" data-a="setopt" data-k="${k}" data-v="${x[0]}" ${host?'':'disabled'}><span>${esc((SHORTL[k]&&SHORTL[k][x[0]])||x[1])}</span></button>`).join('')}</div></div>`};
const sSwitch=(r,k,icon,label,hint)=>{const host=r.host===me(),on=String(opt(r,k,'on'))!=='off';
  return `<button class="ims-sw${on?' on':''}" data-a="setopt" data-k="${k}" data-v="${on?'off':'on'}" ${host?'':'disabled'}><span class="ims-i">${icon}</span><div><b>${label}</b><small>${hint}</small></div><i class="ims-k"><u></u></i></button>`};
const settingsPanel=r=>{const host=r.host===me(),th=threat(r);
  return `<div class="ims"><div class="ims-top"><b>🎛 غرفة التحكم</b><span class="muted small">${host?'اضغط على أي مستوى — بيتغيّر عند الكل فورًا':'🔒 الهوست بس هو اللي بيغيّر الإعدادات'}</span></div>
  <div class="ims-pr">${PRESETS.map(p=>`<button class="ims-p${presetOn(r,p)?' on':''}" data-a="impreset" data-v="${p[0]}" ${host?'':'disabled'}><span>${p[1]}</span><b>${p[2]}</b></button>`).join('')}</div>
  <div class="ims-g"><div class="ims-gh"><span>🎚 حدّة الجولة</span><b>${threatL(th)}</b></div><div class="ims-gb"><i style="width:${100-th}%"></i><s style="left:${th}%"></s></div></div>
  <div class="ims-grid">${['imtk','imic','imkc','imsp','imvi'].map(k=>sTile(r,k)).join('')}</div>
  <div class="ims-sws">${sSwitch(r,'imchat','💬','شات الاجتماعات','يتناقشوا قبل التصويت')}${sSwitch(r,'chat','🗨','شات الغرفة','مفتوح وإنتو في اللوبي')}</div></div>`};
const lobbyOpts=r=>settingsPanel(r)+`<div class="card inner" style="text-align:start"><b>إزاي بتتلعب؟</b><div class="muted" style="line-height:1.9">🛠 <b>الأبرياء</b>: خلّصوا المهام (المربعات الصفراء) أو اكشفوا المخادع<br>🔪 <b>المخادع</b>: اقتل بهدوء، خرّب النور والأبواب، وانتقل بالتهوية<br>📢 لو لقيت جثة بلّغ، أو دوس 🚨 في الممر… وبعدين نقاش وتصويت!<br>👻 اللي بيتقتل بيكمّل مهام كشبح، ومبيقدرش يكتب في الشات<br>🎮 جويستيك على الموبايل • WASD/الأسهم + (E) مهمة + (Q) قتل + (R) تبليغ على الكمبيوتر</div></div>`+previewBox(r);
ACT.impreset=el=>{const r=ctx.CR;if(!r||r.host!==me())return;const p=PRESETS.find(x=>x[0]===el.dataset.v);if(!p)return;const o={};Object.keys(p[3]).forEach(k=>{o['opts.'+k]=p[3][k]});upd(o)};
