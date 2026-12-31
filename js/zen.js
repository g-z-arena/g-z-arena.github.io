/* GZ Arena — زين (Zen): مساعد الموقع. أيقونة عائمة + شات بأسئلة مقترحة وإجابات من قاعدة معرفة جاهزة.
   المرحلة 2 (اختيارية): initZen({ai:'https://…'}) — أي سؤال مفيش له إجابة جاهزة بيتبعت لـ endpoint بيرجّع {a:"…"}. */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- أيقونة زين العائمة (مرسومة بالكود: غطا رأس + وش أسود + عيون مضيئة + سماعة) ---------- */
const FAB_SVG=`<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="zg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7b4dff"/><stop offset="1" stop-color="#4b1fc8"/></linearGradient><linearGradient id="zg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb3ff"/><stop offset="1" stop-color="#2f7bff"/></linearGradient></defs>
<circle cx="32" cy="32" r="31" fill="url(#zg1)"/><circle cx="32" cy="32" r="28.5" fill="none" stroke="#2f7bff" stroke-width="2"/>
<path d="M32 12v6" stroke="#6fb3ff" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="10.5" r="3.2" fill="#6fb3ff" class="zant"/>
<rect x="15" y="19" width="34" height="27" rx="10" fill="url(#zg2)" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/><rect x="10" y="28" width="5" height="10" rx="2.5" fill="#2f7bff"/><rect x="49" y="28" width="5" height="10" rx="2.5" fill="#2f7bff"/>
<rect x="19.5" y="24" width="25" height="14" rx="6" fill="#0d1030"/>
<g class="zeyes"><circle class="zeye" cx="26" cy="31" r="3.6" fill="#bfe0ff"/><circle class="zeye" cx="38" cy="31" r="3.6" fill="#bfe0ff"/></g>
<path d="M27 41.5Q32 44.5 37 41.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M24 48v3.5M40 48v3.5" stroke="#6fb3ff" stroke-width="3" stroke-linecap="round"/></svg>`;

/* الموسم الشغّال حاليًا — بيتقرأ من نفس الكاش اللي الموقع بيستخدمه (gz_season) فالإجابة بتتحدّث لوحدها مع كل موسم */
function curSeason(){try{const x=JSON.parse(localStorage.getItem('gz_season')||'null'),n=Date.now();return x&&x.id&&x.on!==false&&n>=x.start&&n<x.end&&x.name?x:null}catch{return null}}
/* ---------- قاعدة المعرفة ---------- */
const A=(t,p)=>({t,p});            /* زرار تنقّل: نص + مسار */
const KB=[
/* — عن الموقع — */
{id:'what',c:'site',q:'ايه هو GZ Arena؟',k:['ايه هو','يعني ايه','gz arena','الموقع ده','عن الموقع','ساحه','موقع ايه'],a:'<b>GZ Arena</b> ساحة ألعاب عربية 🎮 فيها ألعاب فردية وجماعية، منافسة على المتصدرين، XP ومستويات، متجر للإطارات والألقاب، وأصدقاء وغرف لعب. كله بواجهة عربي RTL وبيشتغل على الموبايل والكمبيوتر.',n:['games','xp','rooms','app'],act:[A('🎮 افتح الألعاب','/games')]},
{id:'zen',c:'site',q:'إنت مين يا zen؟',k:['انت مين','مين انت','زين','zen','تعريف نفسك','اسمك'],a:'أنا <b>zen</b> 🕶️ شخصية GZ Arena الأساسية ومساعدك في الساحة. اسألني عن الألعاب، الـXP، المتجر، التطبيق، أو مين وراء الموقع — وهرد عليك بأقصر طريق.',n:['what','games','owner']},
{id:'season',c:'shop',get q(){const x=curSeason();return x?x.emoji+' إيه موسم '+x.name+'؟':'فيه موسم شغّال دلوقتي؟'},k:['موسم','المواسم','محاربو الهالة','هاله','هالة','الهالة','حصري','season','aura','ثلج','ثلوج','الثلوج','ليالي','جليد','الجليد','صقيع','شتا','شتاء','ثيم'],
 get a(){const x=curSeason();
  if(!x)return '🗓️ مفيش موسم شغّال دلوقتي. المواسم <b>محدودة الوقت</b>: الموقع والتطبيق بياخدوا ثيم مختلف وفي المتجر عناصر حصرية بتختفي لما الموسم يخلص. أول ما موسم جديد يبدأ هتلاقي عدّاد فوق في الرئيسية والمتجر، وبيتعلن في الأخبار والإشعارات 🔔';
  const d=Math.max(0,Math.ceil((x.end-Date.now())/864e5)),left=d>1?'فاضل حوالي <b>'+d+' أيام</b>':d===1?'فاضل <b>يوم واحد</b>':'<b>بيخلص النهارده</b>';
  const fx=x.id==='aura'?'ثيم ناري بجمرات طاقة بتطلع':x.id==='frost'?'ثلج بيتساقط وألوان جليدية زرقاء وزجاج متجمّد':'ثيم وحركة خاصة بالموسم';
  const aura=x.id==='aura'?' وفي المتجر: 3 إطارات هالة (ذهبية وزرقاء وقرمزية)، واسم ولقب، و6 أفاتارات محاربين في حزمة بتوفير.':'';
  return x.emoji+' <b>موسم '+esc(x.name)+'</b> شغّال دلوقتي، '+left+'.'+(x.blurb?'<br>'+esc(x.blurb):'')+'<br>الموقع والتطبيق لابسين '+fx+'، وفي المتجر عناصر <b>حصرية للموسم</b>'+aura+'<br>اللي بيشتري عنصر دلوقتي <b>بيحتفظ بيه للأبد</b>، لكن العناصر بتختفي من المتجر لما الموسم يخلص ⏳ والأرينا بترجع لشكلها الطبيعي. العدّاد فوق في الرئيسية والمتجر 👇'},n:['shop','frames','gz'],act:[A('🛍️ المتجر','/shop')]},
{id:'tour',c:'site',q:'ورّيني جولة تعريفية',k:['جوله','جولة','تعريفيه','تعريفية','ابدا','ابدأ','اشرح لي','شرح الموقع','ازاي ابدا','tour','onboarding'],a:'حاضر 🎬 هعرّفك على الساحة في دقيقة: الألعاب، الـXP والعملات، التخصيص، والمهام. اضغط على الزرار وأنا معاك.',n:['games','xp'],act:[A('🎬 ابدأ الجولة','tour')]},
{id:'free',c:'site',q:'الموقع مجاني؟',k:['مجاني','فلوس','ببلاش','سعر','يتدفع','دفع','اشتراك'],a:'اللعب في GZ Arena <b>مجاني بالكامل</b> ✅ ومفيش اشتراك. المتجر بيشتغل بعملة <b>GZ</b> اللي بتكسبها من اللعب (XP)، ومفيش حاجة بتتشترى بفلوس حقيقية.',n:['gz','shop']},
{id:'devices',c:'site',q:'بيشتغل على أنهي أجهزة؟',k:['اجهزه','موبايل','كمبيوتر','ايفون','اندرويد','متصفح','يشتغل على','ينفع'],a:'على أي متصفح حديث: موبايل أو كمبيوتر. وللأندرويد فيه <b>تطبيق</b> رسمي بمميزات زيادة (تحديث تلقائي، لعب محلي، وضع أوفلاين).',n:['app','offline']},
{id:'contact',c:'site',q:'عايز أتواصل مع الفريق',k:['تواصل','واتساب','واتس','مشكله','ابلغ','مساعده','دعم فني','شكوي','اقتراح','بلاغ','bug'],a:'لو عندك مشكلة أو اقتراح، تقدر تتواصل مع الفريق على واتساب من صفحة الدعم 💬',n:['owner','sponsor'],act:[A('💬 صفحة التواصل','/sponsor')]},
{id:'sponsor',c:'site',q:'إزاي أدعم الموقع؟',k:['ادعم','دعم','sponsor','تبرع','رعايه','ساعد'],a:'دعمك بيساعدنا نكمّل ونطوّر الساحة 💜 تفاصيل طرق الدعم الحالية في صفحة <b>Sponsor Us</b>.',n:['owner','contact'],act:[A('💜 ادعم الفريق','/sponsor')]},
/* — المالك — */
{id:'owner',c:'owner',q:'مين صاحب الموقع؟',k:['مين صاحب','صاحب الموقع','المالك','مبرمج','مين عمل','مين برمج','المطور','مين صمم','مين وراء','عبيده','المؤسس','عمل الموقع','عمل الموقع ده','طور الموقع','بني الموقع','صنع الموقع','عمل gz','مين عمل','مين اللي عمل'],a:'الموقع اتبرمج بواسطة <b>عبيدة</b> 👨‍💻 — وده اللي بيطوّره ويديره مع فريق GZ Arena. تقدر تشوف حسابه على الموقع من الزرار اللي تحت.',n:['opensrc','contact','sponsor'],act:[{t:'👨‍💻 حساب عبيدة',p:'/profile/e6BUN56mg4fkqxDjCwnJfCsRPVc2'}]},
{id:'opensrc',c:'owner',q:'الكود مفتوح المصدر؟',k:['مفتوح','source','github','جيت هب','كود','مصدر','ريبو','repository'],a:'أيوه، كود GZ Arena منشور على <b>GitHub</b> ⭐ وتقدر تشوفه وتدعمه بنجمة. الموقع مبني بـ HTML وCSS وJavaScript، وFirebase للحسابات والبيانات، وSupabase للحركة اللحظية في بعض الألعاب.',n:['owner'],act:[{t:'⭐ GitHub',u:'https://github.com/g-z-arena/g-z-arena.github.io'}]},
/* — الألعاب — */
{id:'games',c:'games',q:'ايه الألعاب المتاحة؟',k:['الالعاب','ايه الالعاب','العاب','لعبه','العب ايه','قايمه الالعاب','انواع الالعاب','ايه اللعب'],a:'<b>فردية:</b> جيمر كويز 🧠، اختبار ردّ الفعل ⚡، تحدي الكتابة ⌨️، Snake 🐍، 2048 🔢، حرب الفضاء 🚀، طيّارة 🦅، سباق الشارع 🏎️، خفة اليد 🍉، هروب الظل 🏃، X O ⭕، شطرنج ♟️، وعملية الصفر 💣.<br><b>جماعية (غرف):</b> خمّن اللعبة 🎯، ذاكرة الديو 🧩، برا السالفة 🕵️، خمّن الشخصية 🎭، المخادع الأفضل 🤖، المحقق 🕵️‍♂️، الملاحقة 🔎، صراع الأرينا 🏟️، ليفل ديفل 😈 (فردية)، والشطرنج أونلاين.',n:['solo','multi','impostor','hunt','arena'],act:[A('🎮 افتح الألعاب','/games')]},
{id:'solo',c:'games',q:'ايه الألعاب الفردية؟',k:['فردي','فرديه','لوحدي','solo','single'],a:'الفردية: <b>جيمر كويز، ردّ الفعل، تحدي الكتابة، Snake، 2048، حرب الفضاء، طيّارة، سباق الشارع، خفة اليد، هروب الظل، X O</b> وشطرنج ضد البوت. معظمها بيشتغل حتى من غير نت في التطبيق، ونتايجك بتتسجّل في المتصدرين.',n:['games','offline','lb']},
{id:'multi',c:'games',q:'ايه الألعاب الجماعية؟',k:['جماعي','جماعيه','مع صحابي','غرف','multiplayer','اونلاين','العاب جماعيه'],a:'الجماعية بتتلعب في غرف لحد 8 لاعبين (صراع الأرينا لحد 12): <b>خمّن اللعبة، ذاكرة الديو، برا السالفة، خمّن الشخصية، المخادع الأفضل، المحقق، الملاحقة، صراع الأرينا</b>، والشطرنج، وعملية الصفر (حتى 6). فيه شات وتفاعلات ومتفرجين.',n:['rooms','impostor','detective','hunt']},
{id:'impostor',c:'games',q:'إزاي ألعب المخادع الأفضل؟',k:['مخادع','المخادع','امونج','among','impostor','سفينه','قصر','خريطه','ساروخ','حاره','الحاره','قاعده'],a:'<b>المخادع الأفضل 🤖</b> (4–8 لاعبين): لعبة استنتاج اجتماعي بأسلوب بكسل. بتتحرك بحرية في الخريطة (قصر مسكون أو سفينة فضائية أو قاعدة تحت الأرض أو حارة مصرية — الهوست بيختار)، الأبرياء بيعملوا <b>مهام</b> والمخادع بيقتل ويخرّب. لما حد يلاقي جثة أو يضغط الاجتماع الطارئ بتبدأ مناقشة وتصويت. الهوست يظبط عدد المهام والمخادعين والسرعة والرؤية.',n:['detective','rooms','multi'],act:[A('🤖 ابدأ غرفة','/games')]},
{id:'detective',c:'games',q:'إزاي ألعب المحقق؟',k:['محقق','المحقق','قضيه','قضايا','جريمه','مجرم','detective','دليل'],a:'<b>المحقق 🕵️‍♂️</b> (4–9 لاعبين): مقدّم (لاعب أو السيستم) بيقرأ ملف القضية، وكل لاعب بياخد بطاقة شخصية سرّية — واحد منهم هو <b>المجرم</b>. كل جولة بيظهر دليل جديد، وكل لاعب بيدافع عن نفسه، وبعدها تصويت على اللي يخرج. لو المحققين طلّعوا المجرم يكسبوا، وإلا المجرم يكسب. فيه 8 قضايا كاملة.',n:['impostor','rooms','multi']},
{id:'hunt',c:'games',q:'إزاي ألعب الملاحقة؟',k:['ملاحقه','الملاحقه','ملاحق','هارب','هاربين','غميضه','استغماية','استخباء','اختبي','hunt','مطاردة'],a:'<b>الملاحقة 🔎</b> (3–8 لاعبين) زي الغميضة: لاعب أو اتنين <b>ملاحِقين</b> عيونهم مقفولة، والباقيين <b>هاربين</b> بيجروا ويختبّوا في أماكن مميزة ✦. بعد وقت الاستخباء بتبدأ الملاحقة: الملاحِق يفتّش الأماكن ويمسك أي هارب ظاهر، واللي بيتمسك <b>بيبقى ملاحِق معاهم</b>. لو لقوهم كلهم قبل ما الوقت يخلص الملاحِقين يكسبوا، ولو فضل هارب واحد لآخر الوقت الهاربين هما اللي يكسبوا 🌅. الهوست بيظبط الخريطة والأوقات والسرعة.',n:['multi','impostor','rooms'],act:[A('🎮 العب','/games')]},
{id:'arena',c:'games',q:'إزاي ألعب صراع الأرينا؟',k:['صراع الارينا','الارينا','ارينا','arena','ستامبل','stumble','باركور','سباق باركور','بلاطات','نجوم','معركة المنصه'],a:'<b>صراع الأرينا 🏟️</b> (4–12 لاعب) منافسة جماعية على طريقة Stumble Guys بشخصية «جيلي». كل جولة تحدّي مختلف وبتقصي ناس لحد ما يفضل <b>بطل واحد</b> 🏆: <b>🏁 سباق الباركور</b> (عدّي العوائق والفراغات واوصل خط النهاية)، <b>🥊 معركة المنصّة</b> (المنصّة بتصغر — اتفادى الذراع الدوّارة وادفع الباقيين برّه)، <b>⭐ لمّ النجوم</b> (اجمع أكتر نجوم)، <b>🧊 البلاطات الهشّة</b> (كل بلاطة بتقع بعد ما تدوس عليها). التحكم: الجويستيك للحركة، 🦘 للقفز، 🥊 للدفع (أو WASD + مسافة + Shift). كل تحدّي له عالم بشكل مختلف: حلوى 🍭، حمم 🌋، فضاء 🪐، وجليد ❄️. اللي بيتقصي بيتفرّج على الباقيين. الهوست بيختار نظام اللعب (متنوّع أو تحدّي واحد) ونسبة التأهّل من اللوبي. XP حسب مركزك في الآخر.',n:['rooms','hunt']},
{id:'devil',c:'games',q:'إزاي ألعب ليفل ديفل؟',k:['ليفل ديفل','level devil','devil','ديفل','فخاخ','منصات','منصّات','بكسل','غدر','مراحل'],a:'<b>ليفل ديفل 😈</b> لعبة منصّات بكسل فردية: كل مرحلة شاشة واحدة وفيها فخاخ مفاجئة (شوك بيظهر، أرض بتتهدّ، سقف بيقع، باب بيهرب، منشار، وأحيانًا تحكّم معكوس، وفي الصحرا: رياح بتزقّك وعقارب بتتحرك وصخور بتتدحرج ورمال متحركة). مفيش حل غير إنك تموت وتتعلّم 💀 <b>التحكم:</b> ◀ ▶ للحركة و⬆ للقفز (أزرار على الموبايل، وأسهم أو A/D ومسافة على الكيبورد، وR للإعادة). <b>التقدّم:</b> الجزء الأول (الجحيم 🔥) 8 مراحل، والجزء التاني (الصحرا 🏜️) 8 مراحل، والتالت (الليل) قريبًا. خريطة مراحل بتتفتح واحدة ورا التانية، وبتتحفظ على جهازك، وأول مرة تخلّص مرحلة بتاخد XP. نقاط المتصدرين بتتحسب من عدد المراحل اللي خلّصتها وقلّة موتاتك. الجزء الأول (الجحيم 🔥) متاح، والجزء التاني (الصحرا) والتالت (الليل) قريبًا.',n:['solo','games']},
{id:'ghost',c:'acc',q:'ايه وضع Ghost؟',k:['ghost','جوست','غوست','زائر','زوار','من غير ايميل','بدون ايميل','باسورد فقط','حساب سريع','هوية عشوائيه'],a:'<b>Ghost 👻</b> بيخليك تلعب من غير إيميل: من نافذة الدخول اضغط «العب كـ Ghost»، بتاخد اسم عشوائي ويوزرنيم بتاع GZ (زي <b>@gz_gamer290</b>) وتكتب <b>باسورد بس</b>. تقدر تلعب وتضيف أصحاب وتشات عادي، لكن <b>مفيش XP</b> ولا متجر ولا مهام ولا عجلة، ومينفعش تغيّر اسمك أو اليوزرنيم. ⚠️ مفيش استرجاع للباسورد لأنه من غير إيميل — لو عايز تحتفظ بحسابك اربط إيميل من البروفايل وبيتحوّل لحساب كامل وأصحابك واليوزرنيم بيفضلوا.',n:['signup','xp','friends'],act:[A('👤 بروفايلي','/profile')]},
{id:'wheel',c:'shop',q:'ايه عجلة الحظ؟',k:['عجله','العجله','عجلة الحظ','لف','دوّر','حظ','wheel','spin','هدايا عجله'],a:'<b>عجلة الحظ 🎡</b>: زرار في المتجر بيفتح عجلة بتلفّها مرة كل فترة (الافتراضي <b>كل 3 أيام</b>) وبتجيبلك جايزة: <b>عملات GZ</b> أو <b>XP</b> أو <b>عنصر من المتجر</b> أو صندوق غامض 🎁. لو جالك عنصر عندك أصلًا بتاخد قيمته عملات. العجلة للحسابات الكاملة بس (مش للزوار وGhost)، وبيجيلك إشعار لما تتفتح.',n:['shop','gz','xp'],act:[A('🛒 افتح المتجر','/shop')]},
{id:'codes',c:'acc',q:'إزاي أستخدم كود هدية؟',k:['كود','اكواد','كود هديه','كود هدية','هديه','استبدال','redeem','gift code','كوبون'],a:'في بروفايلك كارت <b>🎟️ كود هدية</b>: اكتب الكود واضغط «استلم» وتظهرلك الجوايز (عملات أو XP أو عناصر). كل كود <b>بيتستخدم مرة واحدة لكل لاعب</b>، وممكن يكون ليه تاريخ انتهاء أو عدد استخدامات محدود، فاستلمه بدري. لو العنصر معاك أصلًا بيتخطّاه. الأكواد بتتنشر في الأخبار وبتيجي من الإدارة بس.',n:['gz','xp','shop'],act:[A('👤 بروفايلي','/profile')]},
{id:'gifts',c:'shop',q:'ازاي أهدي صاحبي عنصر أو أعمل قائمة أمنيات؟',k:['اهدي','اهداء','هديه لصاحبي','قائمه امنيات','قائمة الامنيات','امنيات','wishlist','تبادل','ابعت عنصر'],a:'🎁 <b>الهدايا:</b> افتح بطاقة صديقك واضغط «اهديه عنصر» وتختار حاجة <b>من اللي انت شاريها</b> (إطار أو لون اسم أو لقب أو خلفية أو أفاتار)، وبيوصله إشعار ويلاقيها في حقيبته. العناصر اللي عنده أصلًا مش بتتهدى.<br>💖 <b>قائمة الأمنيات:</b> دوس على القلب 🤍 في أي كارت في المتجر وهتتجمّع في تاب «أمنياتي»، وبيتشال منها اللي تشتريه، وبتتنبّه لو سعر حاجة نزل. وفي المتجر فلاتر أذكى للنوع والندرة والسعر.',n:['shop','friends','gz'],act:[A('🛒 المتجر','/shop')]},
{id:'studio',c:'acc',q:'إزاي أخصّص بروفايلي (الاستوديو)؟',k:['استوديو','تعديل البروفايل','خصص','تخصيص','عدل بروفايلي','تصميم البروفايل','ستوديو'],a:'من بروفايلك اضغط زرار التعديل وهتفتح <b>استوديو البروفايل ✏️</b>: كارت معاينة حيّ بيتحدّث وانت بتختار، وتابات للهوية (الاسم والأفاتار مع بحث) والمظهر (إطار ولون اسم ولقب وخلفية). اللي مش معاك بيظهر مقفول وتشتريه من المتجر، وبتحفظ لما ترضى.',n:['profile','bag','pbg'],act:[A('👤 بروفايلي','/profile')]},
{id:'spy',c:'games',q:'إزاي ألعب برا السالفة؟',k:['برا السالفه','سالفه','جاسوس','spy','برا'],a:'<b>برا السالفة 🕵️</b>: كل اللاعبين عارفين الموضوع ما عدا واحد (الجاسوس). بتسألوا بعض أسئلة ذكية من غير ما تفضحوا الموضوع، والجاسوس بيحاول يبلّف، وبعدها تصوّتوا على اللي تشكّوا فيه.',n:['character','multi']},
{id:'character',c:'games',q:'إزاي ألعب خمّن الشخصية؟',k:['خمن الشخصيه','شخصيه سريه','اسئله نعم لا','شخصيه'],a:'<b>خمّن الشخصية 🎭</b>: فيه شخصية سرّية، وبتسأل أسئلة إجابتها (أيوه / لأ) لحد ما تستنتج مين هي قبل صحابك.',n:['guess','multi']},
{id:'guess',c:'games',q:'إزاي ألعب خمّن اللعبة؟',k:['خمن اللعبه','ايموجي','رموز','اسم اللعبه'],a:'<b>خمّن اللعبة 🎯</b>: بتظهرلك إيموجي ملمّحة لاسم لعبة، وبتحاول تفك اللغز وتكتب اسمها قبل باقي اللاعبين.',n:['memory','multi']},
{id:'memory',c:'games',q:'إزاي ألعب ذاكرة الديو؟',k:['ذاكره','كروت','ميموري','memory','ديو'],a:'<b>ذاكرة الديو 🧩</b>: بتقلب كروت وتفتكر أماكنها وتجمع أزواج متطابقة — اللي يجمع أكتر يكسب.',n:['guess','multi']},
{id:'chess',c:'games',q:'ينفع ألعب شطرنج؟',k:['شطرنج','chess','بوت','ملك'],a:'أيوه ♟️ تلعب شطرنج <b>ضد البوت</b> أو على نفس الجهاز مع صاحبك، أو أونلاين في غرفة وفيها متفرجين.',n:['zero','rooms']},
{id:'zero',c:'games',q:'ايه هي عملية الصفر؟',k:['عمليه الصفر','zero','قنبله','تفكيك','خبير','مراقب'],a:'<b>عملية الصفر 💣</b>: لعبة تعاونية لتفكيك قنبلة. فيه المُفكِّك والخبير والمراقب، ولازم تتكلموا مع بعض وتفكّوا الكود قبل ما الوقت يخلص. بتتلعب فردي أو في غرف تعاونية (حتى 6).',n:['chess','multi']},
{id:'space',c:'games',q:'ايه ألعاب الأكشن الفردية؟',k:['اكشن','حماسيه','فضاء','طياره','2048','snake','ثعبان','اكس او','xo','ردود فعل','كتابه'],a:'<b>حرب الفضاء 🚀</b> شوتر بموجات وأسلحة مساعدة، <b>طيّارة 🦅</b> تعدّي من بين الأعمدة، <b>سباق الشارع 🏎️</b> 3 حارات تتفادى فيها العربيات وتجمع النيترو ⚡، <b>خفة اليد 🍉</b> تقطّع الفاكهة بالسحب وتتفادى القنابل 💣 وكل قطعة ورا التانية كومبو، <b>هروب الظل 🏃</b> باركور بين الأسطح: جري تلقائي وقفز مزدوج وانزلاق وتسلّق حيطان وتأرجح على المواسير وقوات الأمن ورا ضهرك، في 6 مراحل بنجوم (الأزرار على الشاشة أو مسافة/أسهم/Shift)، <b>Snake 🐍</b> الكلاسيكية، <b>2048 🔢</b> تجمّع المربعات (3 تراجعات)، <b>X O ⭕</b> ضد الكمبيوتر بـ3 مستويات، <b>ردّ الفعل ⚡</b> و<b>الكتابة ⌨️</b> لقياس سرعتك.',n:['lb','xp','games']},
/* — الحساب والتقدّم — */
{id:'xp',c:'acc',q:'إزاي أكسب XP؟',k:['xp','اكس بي','خبره','مستوي','ليفل','level','اترقى','نقاط','ارفع مستواي'],a:'كل ما تلعب وتكسب بتاخد <b>XP</b> وبترتفع في المستويات ⬆️. كل لعبة ليها مكافأتها، والنتايج الأعلى بتدّي أكتر. ومع المستويات بتفتح <b>أفاتارات</b> هدايا.',n:['gz','shop','lb'],act:[A('🏆 المتصدرين','/leaderboard')]},
{id:'gz',c:'acc',q:'ايه عملة GZ؟',k:['gz','عمله','عملات','كوين','coin','تحويل','اتحول','رصيد'],a:'<b>GZ</b> هي العملة الرسمية للموقع 🪙 بتحوّل XP لـ GZ بمعدل <b>10 XP = 1 GZ</b> (من زرار التحويل في المتجر) وكل مشتريات المتجر بالـGZ.',n:['shop','xp'],act:[A('🛒 افتح المتجر','/shop')]},
{id:'signup',c:'acc',q:'إزاي أعمل حساب؟',k:['حساب','تسجيل','سجل','اشترك','ايميل','دخول','signup','register','انشاء حساب','login'],a:'من زرار <b>تسجيل الدخول</b> فوق: بتعمل حساب بالإيميل وكلمة سر، وتختار اسمك وأفاتارك. من غير حساب تقدر تلعب فردي بس، لكن النتايج والـXP والغرف محتاجة حساب.',n:['profile','xp']},
{id:'profile',c:'acc',q:'إزاي أغيّر اسمي وأفاتاري؟',k:['غير اسمي','اسمي','افاتار','صورتي','بروفايل','profile','اعدل','تعديل'],a:'من صفحة <b>البروفايل</b> ← قسم "تعديل البروفايل": تغيّر الاسم والأفاتار. وتقدر تحجز <b>اسم مستخدم</b> (@username) عشان صحابك يضيفوك بيه.',n:['friends','shop'],act:[A('👤 بروفايلي','/profile')]},
{id:'friends',c:'acc',q:'إزاي أضيف أصحاب؟',k:['اصحاب','صديق','اصدقاء','صحاب','اضافه','دعوه','ادعو','friend','request','طلب صداقه'],a:'ادخل <b>بروفايلك</b> ← الأصدقاء، وأضف صاحبك بـ<b>اسم المستخدم</b> بتاعه (@…). لما يقبل بتقدر تدعوه مباشرة لأي غرفة لعب 📩.',n:['rooms','profile']},
{id:'lb',c:'acc',q:'ازاي أظهر في المتصدرين؟',k:['متصدرين','ترتيب','leaderboard','اعلى','اول','rank','لوحه الشرف','المراكز'],a:'صفحة المتصدرين فيها <b>الترتيب العام</b> للاعبين حسب النقاط: أعلى 13 لاعب + ترتيبك الشخصي لو برّا الأعلى. العب واكسب XP عشان تطلع 🏆',n:['xp','solo'],act:[A('🏆 المتصدرين','/leaderboard')]},
{id:'multiacc',c:'acc',q:'ينفع أكتر من حساب على جهاز؟',k:['اكتر من حساب','تبديل حساب','حسابين','switch','ضيف حساب'],a:'أيوه، تقدر تضيف لحد <b>5 حسابات</b> على نفس الجهاز وتبدّل بينهم من البروفايل (Switch account) من غير ما تدخل بياناتك كل مرة.',n:['profile','signup']},
{id:'quests',c:'acc',q:'ايه المهام اليومية وتحدي الأسبوع؟',k:['مهام','مهمه','يوميه','يومي','تحدي','تحدي الاسبوع','اسبوع','مكافاه','مكافات','سلسله'],a:'في الرئيسية 🎯 <b>3 مهام كل يوم</b> (سهلة ومتوسطة وصعبة) بتكسّبك XP لما تخلّصها، و<b>تحدي الأسبوع</b> بيبدأ كل سبت بمكافأة أكبر. بتستلم المكافأة بزرار على الرئيسية بعد ما تخلّص المهمة، والتقدّم بيتحسب من جولاتك على نفس الجهاز.<br>🔥 فيه كمان <b>سلسلة الأيام</b>: استلم مكافأتك كل يوم ورا بعض والمكافأة بتزيد، وفي اليوم السابع جايزة كبيرة — لو فوّتّ يوم السلسلة بترجع من الأول.',n:['xp','news','notif'],act:[A('🎯 الرئيسية','/')]},
{id:'news',c:'site',q:'فين آخر الأخبار؟',k:['اخبار','خبر','جديد','تحديثات الموقع','اعلان','اعلانات'],a:'قسم <b>آخر الأخبار</b> في الرئيسية فيه تحديثات الموقع والفعاليات والنصايح والإعلانات اللي الفريق بينزّلها، والمهم بيتثبّت فوق وأحيانًا بيجيلك عليه إشعار 📰.',n:['notif','events','quests'],act:[A('📰 الرئيسية','/')]},
{id:'poke',c:'acc',q:'إزاي أنكز صاحبي أو أحذفه؟',k:['نكز','انكز','نكزة','احذف صاحبي','حذف صديق','شيل صاحبي','اعدادات الصديق'],a:'دوس على بطاقة صاحبك في قايمة الأصحاب وهتفتحلك قايمة فيها <b>👋 نكز</b> (بيجيله إشعار، مرة كل 5 دقايق)، وانضم لغرفته أو ادعيه لغرفتك، وفتح بروفايله، ونسخ رابطه، و<b>🗑️ حذف</b> (بيسألك تأكيد قبل ما يتشال).',n:['frstatus'],act:[A('👤 بروفايلي','/profile')]},
{id:'frstatus',c:'acc',q:'إزاي أعرف صحابي أونلاين ولا لأ؟',k:['اونلاين','متصل','صحابي','اصحابي','بيلعب','انضم','حاله','حالة','اخفي','اخفاء'],a:'في قايمة <b>أصحابي</b> بتظهر نقطة خضرا 🟢 جنب أي صاحب أونلاين، وتحتها بيلعب إيه، ولو هو في غرفة مفتوحة بيظهر زر <b>انضم</b> تدخل عليه بضغطة. لو مش عايز حد يشوف حالتك، شيّل علامة «أظهر حالتي» في نفس القايمة.',n:['quests','notif'],act:[A('🎮 الألعاب','/games')]},
{id:'rxn',c:'rooms',q:'إزاي أبعت ردود فعل في الغرفة؟',k:['رد فعل','ردود','ايموجي','إيموجي','ريأكشن','reaction','تفاعل'],a:'جوه أي غرفة هتلاقي زرار 😀 فوق زرار الشات — دوس عليه واختار إيموجي (😂 🔥 👏 😮 😡 💖 👍 💀 🎉 😎) وهيطلع قدام كل اللاعبين في الغرفة.',n:['chat'],act:[A('🎮 الألعاب','/games')]},
{id:'bag',c:'acc',q:'فين حقيبتي وإزاي ألبس اللي اشتريته؟',k:['حقيبتي','حقيبه','حقيبة','ممتلكاتي','اللي اشتريته','البس','لبس','bag'],a:'في بروفايلك فوق الكارت هتلاقي زرار <b>🎒 حقيبتي</b> — بيفتحلك كل اللي معاك (إطارات، خلفيات، ألوان أسماء، ألقاب، أفاتارات، حزم) وتلبس أو تشيل منها بضغطة من غير ما تروح للمتجر.',n:['pbg','shop'],act:[A('👤 بروفايلي','/profile')]},
{id:'pbg',c:'acc',q:'إزاي أغيّر خلفية البروفايل؟',k:['خلفيه','خلفية','خلفيات','بروفايل','كارت','background'],a:'من المتجر 🛍️ تبويب <b>خلفيات</b> — اشتري الخلفية اللي عجباك (شفق، نجوم، غروب، أعماق، ساكورا، جحيم، دائرة، عاصفة) واضغط «البس»، وهتظهر على كارت بروفايلك وأي حد يزور بروفايلك.',n:['shop'],act:[A('🛍️ المتجر','/shop')]},
{id:'notif',c:'app',q:'ايه الإشعارات اللي بتجيلي؟',k:['اشعار','اشعارات','notification','تنبيه','تنبيهات','يبعتلي','وصلني'],a:'بتوصلك إشعارات 🔔 لما: صاحب يبعتلك طلب صداقة أو دعوة للعب، مهام اليوم تتجدّد، تحدي الأسبوع يبدأ أو يخلص، فيه عناصر جديدة في المتجر، لاعب يعدّيك وإنت في أول 5 المتصدرين، أو فعالية هتبدأ بعد ساعة. وفيه ساعات هدوء بالليل مفيش فيها إشعارات تلقائية.',n:['quests','app','shop']},
{id:'settings',c:'app',q:'ايه إعدادات التطبيق؟',k:['اعدادات','ضبط','ترس','خط','حجم الخط','لون','لون التطبيق','تقليل الحركه','اهتزاز','صوت','مؤثرات','ملء الشاشه','تذكير'],a:'من ⚙️ الإعدادات في تطبيق الأندرويد تقدر تظبط: <b>حجم الخط، لون التطبيق، تقليل الحركة، إظهار zen</b>، المؤثرات الصوتية، الاهتزاز، إبقاء الشاشة شغّالة، ملء الشاشة في الألعاب، والتذكير اليومي بوقتك. وفيه <b>مسح الكاش</b> وفحص التحديثات. إعداداتك بتتحفظ على حسابك وترجع لو نزّلت التطبيق تاني ☁️.',n:['update','offline','app']},
/* — المتجر — */
{id:'shop',c:'shop',q:'ايه اللي في المتجر؟',k:['متجر','shop','اشتري','شراء','اطارات','القاب','لقب','لون الاسم','افاتارات','حزم'],a:'المتجر فيه 🛒: <b>إطارات</b> للأفاتار، <b>ألقاب</b>، <b>ألوان أسماء</b>، <b>أفاتارات</b> وحزم، وفيه عروض محدودة المدة وكميات محدودة. بتشتري بعملة GZ وبعدها بتلبّسه من البروفايل.',n:['frames','gz','xp'],act:[A('🛒 افتح المتجر','/shop')]},
{id:'frames',c:'shop',q:'ايه الإطارات المميزة؟',k:['اطار','اطارات مميزه','انمي','اكشن','حبر','صاعقه','لهب','ساموراي','ملكي','غاليه','نادره','اسطوريه'],a:'فيه إطارات فنية بأسلوب أنمي وأكشن: <b>الحبر الأسود، التاج الذهبي الملكي، لهب الروح الأزرق، غضب الصاعقة، الساموراي القرمزي، المانجا ؟!، الظل الشائك، الغضب القرمزي، الكوكب الأزرق، السديم البنفسجي، دخان الظل، المعدن الشائك، شفرات اللهب، الورد القرمزي، جناح الغراب</b> — أسطورية وبأسعار عالية بتتجمّع على مهل 😎. وفيه كمان إطارات عادية متحركة بأسعار أقل.',n:['shop','gz']},
/* — الغرف — */
{id:'rooms',c:'rooms',q:'إزاي ألعب مع صحابي؟',k:['العب مع','صحابي','غرفه','غرف','اعمل غرفه','انشاء غرفه','ادخل غرفه','كود','room','العب جماعي'],a:'ادخل <b>الألعاب</b> واختار لعبة جماعية ← <b>إنشاء غرفة</b>. وبعدين ابعت لصحابك <b>رابط الغرفة</b> أو الكود (8 حروف) أو ادعوهم من قايمة الأصدقاء. الغرفة بتشيل لحد 8 لاعبين ومتفرجين.',n:['private','impostor','friends'],act:[A('🎮 الألعاب','/games')]},
{id:'private',c:'rooms',q:'ايه الغرف الخاصة؟',k:['خاصه','private','عامه','كود الغرفه','سريه','مش تظهر'],a:'وانت بتعمل الغرفة بتختار <b>عامة</b> (بتظهر للكل) أو <b>خاصة</b> 🔒 (مش بتتعرض خالص، ومحدش بيدخلها غير بكود الـ8 حروف أو الرابط).',n:['rooms','friends']},
{id:'spectate',c:'rooms',q:'ينفع أتفرّج على غرفة؟',k:['اتفرج','متفرج','مشاهده','spectate','watch','فرجه'],a:'أيوه 👀 في الغرف فيه <b>متفرجين</b> بيقدروا يدخلوا حتى لو اللعبة اشتغلت، ويتفاعلوا في الشات.',n:['rooms']},
{id:'events',c:'rooms',q:'فيه فعاليات وبطولات؟',k:['فعاليات','بطولات','بطوله','تورنمنت','event','مسابقه','جوايز','حدث'],a:'أيوه 🎉 صفحة <b>الفعاليات</b> فيها نشاطات ومسابقات المجتمع اللي الفريق بينزّلها.',n:['xp','lb'],act:[A('🎉 الفعاليات','/events')]},
/* — التطبيق — */
{id:'app',c:'app',q:'إزاي أحمّل التطبيق؟',k:['تطبيق','حمل','تحميل','apk','اندرويد','download','نزل','ثبت','app'],a:'تطبيق الأندرويد بتحمّله من زرار <b>تحميل التطبيق</b> في آخر الصفحة (الفوتر)، وهو دايمًا آخر إصدار منشور. فيه تحديث من جوّه التطبيق، وضع أوفلاين، ولعب محلي بدون إنترنت.',n:['update','lan','offline']},
{id:'update',c:'app',q:'إزاي أحدّث التطبيق؟',k:['تحديث','حدث','اصدار جديد','update','نسخه جديده','upgrade'],a:'التطبيق بيفحص الإصدار الجديد لوحده، وبتظهرلك شاشة <b>"حدّث الآن"</b> بتحمّل التحديث بشريط تقدّم وتفتحه. بعدها أندرويد هيطلب منك تأكيد التثبيت مرة واحدة (مفيش تثبيت صامت) وتفتح التطبيق تاني.',n:['app','offline']},
{id:'offline',c:'app',q:'ينفع ألعب من غير نت؟',k:['اوفلاين','بدون نت','من غير نت','offline','مفيش نت','نت واقع','بلا انترنت'],a:'أيوه 📴 في التطبيق (والموقع بعد ما يتحمّل) تقدر تلعب الألعاب الفردية والشطرنج المحلي من غير نت، وبروفايلك بيفتح وتعدّل فيه والتعديلات بتتزامن لما النت يرجع. نتايجك بتتسجّل على الجهاز وتتبعت بعدين.',n:['lan','app']},
{id:'lan',c:'app',q:'ايه اللعب المحلي بالهوتسبوت؟',k:['هوتسبوت','الغرف الحصريه','غرف حصريه','نقطه اتصال','محلي','لاج','lan','واي فاي','قريب','نفس الشبكه','hotspot'],a:'ميزة في تطبيق الأندرويد 🛜: الهوست بيشغّل <b>الهوتسبوت</b> ويضغط "لعب محلي بدون إنترنت"، وصحابه يتصلوا بشبكته (مش لازم فيها إنترنت). بعد كده يفتحوا التطبيق وهتظهرلهم غرفة الهوست لوحدها في <b>«🛜 الغرف الحصرية»</b> في الرئيسية وصفحة الألعاب، ويدخلوا بضغطة من غير كود — أو يفتحوا العنوان اللي يظهر في أي متصفح. بيلعبوا الألعاب الجماعية من غير لاج الإنترنت. النقاط والـXP مش بتتسجّل على الحساب في الوضع ده.',n:['offline','rooms','app']},
{id:'bug',c:'app',q:'اللعبة بتهنّج أو فيها مشكلة',k:['بتهنج','هنج','لاج','مشكله','بطيء','مش شغال','واقع','خطا','error','فصل','بتقطع'],a:'جرّب: 1) حدّث الصفحة 2) اتأكد من النت أو جرّب <b>اللعب المحلي</b> في التطبيق 3) حدّث التطبيق لآخر إصدار. لو المشكلة لسه موجودة كلّم الفريق وصف لهم اللي بيحصل 💬',n:['lan','contact','update'],act:[A('💬 تواصل مع الفريق','/sponsor')]},
];
const BY=Object.fromEntries(KB.map(e=>[e.id,e]));
const CATS=[['games','🎮','الألعاب'],['acc','👤','الحساب والتقدّم'],['shop','🛒','المتجر'],['rooms','👥','الغرف والأصحاب'],['app','📱','التطبيق'],['site','🌐','عن الموقع'],['owner','👑','صاحب الموقع']];
const START=['what','games','xp','rooms','app','owner'];

/* ---------- مطابقة الأسئلة الحرّة ---------- */
const norm=t=>String(t||'').toLowerCase().replace(/[ً-ٰٟـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^ء-ي0-9a-z\s]/g,' ').replace(/\s+/g,' ').trim();
const STOP=new Set('ايه ازاي مين فين امتي هو هي في من علي على عن الي اللي ده دي دا انا انت ممكن عايز عاوز لو يعني كده و يا ال'.split(' '));
function find(q){const n=norm(q);if(!n)return null;const all=n.split(' ').filter(Boolean),w=all.filter(x=>!STOP.has(x));let best=null,bs=0;
  const has=t=>all.some(x=>x===t||(t.length>3&&x.length>3&&(x.includes(t)||t.includes(x))));
  for(const e of KB){let s=0;for(const k of e.k){const kt=norm(k).split(' ').filter(Boolean);if(!kt.length)continue;
      if(kt.every(has))s=Math.max(s,0)+kt.length*2+(kt.join('').length>4?1:0)}
    const qn=norm(e.q).split(' ').filter(x=>x&&!STOP.has(x));s+=qn.filter(x=>w.includes(x)).length*1.2;
    if(s>bs){bs=s;best=e}}
  return bs>=2?best:null}
const GREET=/^(سلام|السلام|هاي|هلا|اهلا|مرحبا|صباح|مساء|hi|hello|ازيك|عامل ايه|يا زين|يا zen)/;
const THX=/(شكرا|تسلم|ميرسي|thanks|thx|تمام كده|جميل)/;

/* ---------- الواجهة ---------- */
const CSS=`.zen-fab{position:fixed;z-index:34;right:14px;left:auto;bottom:calc(80px + env(safe-area-inset-bottom));width:46px;height:46px;padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(0 6px 14px #000a);transition:transform .25s cubic-bezier(.2,1.5,.4,1)}
.zen-fab:hover{transform:scale(1.1) rotate(-4deg)}.zen-fab:active{transform:scale(.92)}.zen-fab svg{width:100%;height:100%;display:block;overflow:visible}
.zen-fab .zeye{transform-box:fill-box;transform-origin:center;animation:zblink 5s infinite}.zen-fab .zant{animation:zpl 1.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}.zen-fab .zeye:last-child{animation-delay:.05s}
@keyframes zblink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
.zen-fab::before{content:"";position:absolute;inset:-6px;border-radius:50%;border:2px solid #2f7bff;opacity:0;animation:zring 3.2s ease-out infinite;pointer-events:none}@keyframes zring{0%{opacity:.7;transform:scale(.85)}100%{opacity:0;transform:scale(1.25)}}
.zen-fab .zdot{position:absolute;top:-3px;right:-3px;width:14px;height:14px;border-radius:50%;background:#2f7bff;border:2px solid #fff;animation:zpl 1.4s ease-in-out infinite}@keyframes zpl{50%{transform:scale(1.25)}}
.zen-fab.on .zdot{display:none}
@media(min-width:760px){.zen-fab{bottom:24px;right:22px;width:50px;height:50px}}
html[data-pg=play] .zen,html[data-pg=room] .zen,html[data-pg=quiz] .zen,html.imfit .zen,html.imfs .zen{display:none!important}
.zen-pn{position:fixed;z-index:60;right:12px;left:auto;bottom:calc(136px + env(safe-area-inset-bottom));width:min(380px,calc(100vw - 24px));height:min(560px,calc(100dvh - 170px));display:flex;flex-direction:column;border-radius:20px;overflow:hidden;background:linear-gradient(180deg,#0e1442,#080b26);border:1.5px solid #3a47c9;box-shadow:0 24px 60px #000c,0 0 34px #4a5bff55;opacity:0;visibility:hidden;transform:translateY(16px) scale(.96);transform-origin:bottom right;transition:opacity .22s,transform .28s cubic-bezier(.2,1.2,.4,1),visibility 0s .28s}
.zen-pn.open{opacity:1;visibility:visible;transform:none;transition:opacity .22s,transform .28s cubic-bezier(.2,1.2,.4,1),visibility 0s}
@media(min-width:760px){.zen-pn{bottom:86px;right:22px;height:min(580px,calc(100dvh - 120px))}}
.zen-hd{display:flex;align-items:center;gap:10px;padding:12px 14px;background:linear-gradient(135deg,#1a2290,#5a24c9);border-bottom:1px solid #ffffff22}
.zen-hd img{width:44px;height:44px;border-radius:50%;object-fit:cover;border:2px solid #7fe9ff;box-shadow:0 0 14px #19d3ff88}
.zen-hd b{display:block;font-size:16px;color:#fff}.zen-hd small{color:#cfe0ff;font-size:12px}.zen-hd .zg{flex:1;min-width:0}
.zen-hd button{background:#ffffff22;border:0;color:#fff;width:32px;height:32px;border-radius:50%;cursor:pointer;font-size:16px}.zen-hd button:hover{background:#ffffff44}
.zen-lg{flex:1;overflow-y:auto;padding:14px 12px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth;overscroll-behavior:contain}
.zm{max-width:88%;padding:10px 13px;border-radius:16px;font-size:14px;line-height:1.75;animation:zin .28s ease both;word-wrap:break-word}
@keyframes zin{from{opacity:0;transform:translateY(8px)}}
.zm.z{align-self:flex-start;background:#161d63;border:1px solid #2f3bb0;color:#eaf0ff;border-end-start-radius:4px}
.zm.u{align-self:flex-end;background:linear-gradient(135deg,#2f7bff,#8b3dff);color:#fff;border-end-end-radius:4px}
.zm .za{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.zm .za a,.zm .za button{font:inherit;font-size:13px;font-weight:700;background:#ffb400;color:#1a1200;border:0;border-radius:10px;padding:6px 11px;cursor:pointer;text-decoration:none}
.zty{display:flex;gap:4px;padding:12px 14px}.zty i{width:7px;height:7px;border-radius:50%;background:#7fe9ff;animation:zty 1s infinite}.zty i:nth-child(2){animation-delay:.15s}.zty i:nth-child(3){animation-delay:.3s}@keyframes zty{50%{transform:translateY(-5px);opacity:.4}}
.zch{display:flex;flex-wrap:wrap;gap:7px;align-self:stretch}.zch button{font:inherit;font-size:13px;color:#cfe0ff;background:#0f1650;border:1px solid #3a47c9;border-radius:14px;padding:7px 12px;cursor:pointer;transition:background .15s,transform .15s}.zch button:hover{background:#2a38b8;color:#fff;transform:translateY(-1px)}
.zch .cat{border-color:#8b3dff;color:#e6d6ff}
.zen-ft{display:flex;gap:8px;padding:10px;border-top:1px solid #ffffff1a;background:#070a22}
.zen-ft input{flex:1;min-width:0;font:inherit;font-size:14px;background:#10164f;border:1px solid #2f3bb0;border-radius:12px;color:#fff;padding:10px 12px;outline:none}.zen-ft input:focus{border-color:#7fe9ff}
.zen-ft button{border:0;border-radius:12px;background:linear-gradient(135deg,#2f7bff,#8b3dff);color:#fff;font-size:18px;width:44px;cursor:pointer}
/* — تحسين التصميم — */
.zen-pn{background:radial-gradient(120% 60% at 50% 0%,#2a2fa855,transparent 60%),linear-gradient(180deg,#0e1442,#070a22);border-color:#4150e0aa}
.zen-hd{position:relative;gap:11px;padding:12px 12px 11px;background:linear-gradient(135deg,#1b2494,#6a2bd6)}
.zen-hd::after{content:"";position:absolute;inset:auto 0 0;height:1px;background:linear-gradient(90deg,transparent,#7fe9ffaa,transparent)}
.zen-hd .zav{position:relative;flex:none}.zen-hd .zav i{position:absolute;bottom:0;inset-inline-end:0;width:12px;height:12px;border-radius:50%;background:#2ee59d;border:2px solid #1b2494;animation:zpl 2s ease-in-out infinite}
.zen-hd .zb{display:flex;gap:6px}.zen-hd .zb button{width:32px;height:32px;display:grid;place-items:center;font-size:15px}
.zen-hd small{display:flex;align-items:center;gap:5px}
.zm.z{position:relative;margin-inline-start:32px;border-radius:4px 16px 16px 16px;background:linear-gradient(160deg,#18206e,#111857)}
.zm.z::before{content:"";position:absolute;top:0;inset-inline-start:-32px;width:26px;height:26px;border-radius:50%;background:#0b0f33 url(/assets/zen.webp) center/cover;border:1.5px solid #7fe9ff88}
.zm.zty{padding:12px 14px;margin-inline-start:32px}.zm.zty::before{opacity:.9}
.zm.u{border-radius:16px 4px 16px 16px;box-shadow:0 4px 14px #2f7bff44}
.zm b{color:#ffd45e}
.zch{gap:8px;margin-inline-start:32px;align-self:stretch}
.zch button{display:inline-flex;align-items:center;gap:6px;border-radius:12px;padding:8px 12px;background:#101760;border:1px solid #3340b8;color:#d6e2ff;line-height:1.4;text-align:start}
.zch button::after{content:"‹";margin-inline-start:auto;opacity:.5;font-size:16px;transition:transform .15s}.zch button:hover::after{transform:translateX(-3px);opacity:1}
.zch.g{display:grid;grid-template-columns:1fr 1fr}.zch.g button{flex-direction:column;justify-content:center;gap:2px;padding:12px 8px;text-align:center;font-weight:700;background:linear-gradient(160deg,#18207a,#0d1347)}
.zch.g button::after{display:none}.zch.g button em{font-style:normal;font-size:24px;transition:transform .2s}.zch.g button:hover em{transform:scale(1.2) rotate(-6deg)}
.zch .cat{border-color:#8b3dff;color:#eadcff}
.zch .bk{background:#ffffff0d;border-style:dashed;color:#9fb0ff}
.zen-pn.zbusy .zch{opacity:.45;pointer-events:none}
.zen-lg{scrollbar-width:thin;scrollbar-color:#3340b8 transparent}
.zen-ft.soon{flex-direction:column;gap:6px;padding:9px 10px 11px}
.zen-ft.soon .zr{display:flex;gap:8px;opacity:.55}
.zen-ft.soon input{cursor:not-allowed;background:#0b1040;border-style:dashed}
.zen-ft.soon button{background:#27306f;cursor:not-allowed}
.zen-ft.soon p{margin:0;display:flex;align-items:center;justify-content:center;gap:6px;color:#ffd45e;font:700 12px/1.5 inherit;text-align:center}
.zen-ft.soon p i{font-style:normal;animation:zpl 1.6s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.zen-hd .zav i{animation:none!important}}
@media(prefers-reduced-motion:reduce){.zen-fab,.zen-fab::before,.zen-fab .zeye,.zen-fab .zdot,.zm,.zty i{animation:none!important}.zen-pn{transition:opacity .15s}}`;

export function initZen(cfg={}){
  if(document.getElementById('zenfab'))return;
  const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  const fab=document.createElement('button');fab.id='zenfab';fab.className='zen zen-fab';fab.type='button';fab.setAttribute('aria-label','zen - زين — مساعد GZ Arena');fab.title='اسأل zen';fab.innerHTML=FAB_SVG+'<span class="zdot"></span>';
  const pn=document.createElement('div');pn.className='zen zen-pn';pn.setAttribute('role','dialog');pn.setAttribute('aria-label','شات zen');
  pn.innerHTML=`<div class="zen-hd"><div class="zav"><img src="/assets/zen.webp" alt="" width="44" height="44"><i></i></div><div class="zg"><b>zen - زين</b><small>مساعد GZ Arena · بيرد على أسئلتك الجاهزة</small></div><div class="zb"><button type="button" data-z="menu" aria-label="الأقسام" title="الأقسام">☰</button><button type="button" data-z="rs" aria-label="محادثة جديدة" title="محادثة جديدة">↺</button><button type="button" data-z="x" aria-label="إغلاق">✕</button></div></div><div class="zen-lg" aria-live="polite"></div><form class="zen-ft soon" autocomplete="off" onsubmit="return false"><div class="zr"><input type="text" disabled placeholder="الكتابة هتتفعّل قريبًا…" aria-label="الكتابة مقفولة حاليًا"><button type="button" disabled aria-label="إرسال">➤</button></div><p><i>✨</i> الكتابة لـ zen هتتفعّل قريبًا مع الذكاء الاصطناعي — دلوقتي اختار من الأسئلة الجاهزة</p></form>`;
  document.body.append(fab,pn);
  const lg=$('.zen-lg',pn),inp=$('input',pn);let started=false,busy=false,hist=[];
  const bottom=()=>{lg.scrollTo({top:lg.scrollHeight,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
  const add=(cls,html)=>{const d=document.createElement('div');d.className='zm '+cls;d.innerHTML=html;lg.appendChild(d);bottom();return d};
  const chips=(items,grid)=>{lg.querySelectorAll('.zch').forEach(x=>x.remove());const d=document.createElement('div');d.className='zch'+(grid?' g':'');
    items.forEach(it=>{const b=document.createElement('button');b.type='button';
      if(it.cat){b.className=it.cat==='all'?'cat bk':'cat';b.dataset.cat=it.cat;if(it.i){b.innerHTML='<em>'+it.i+'</em>';b.append(it.l)}else b.textContent=it.t}else{b.dataset.q=it.id;b.textContent=it.q}d.appendChild(b)});lg.appendChild(d);bottom()};
  const menu=()=>chips(CATS.map(c=>({cat:c[0],i:c[1],l:c[2]})),true);
  const nm=()=>{try{const n=cfg.name&&cfg.name();return n&&n!=='ضيف'?n:''}catch{return''}};
  const typing=ms=>new Promise(r=>{const d=document.createElement('div');d.className='zm z zty';d.innerHTML='<i></i><i></i><i></i>';lg.appendChild(d);bottom();setTimeout(()=>{d.remove();r()},ms)});
  const acts=e=>(e.act&&e.act.length)?'<div class="za">'+e.act.map(a=>a.u?`<a href="${esc(a.u)}" target="_blank" rel="noopener noreferrer">${esc(a.t)}</a>`:`<button type="button" data-go="${esc(a.p)}">${esc(a.t)}</button>`).join('')+'</div>':'';
  const follow=e=>{const ids=(e&&e.n||[]).filter(i=>BY[i]);const more=ids.map(i=>BY[i]);chips(more.concat([{cat:'all',t:'📋 أسئلة تانية'}]))};
  async function say(html,after){busy=true;pn.classList.add('zbusy');await typing(320+Math.min(480,html.length*2));add('z',html);busy=false;pn.classList.remove('zbusy');after&&after();bottom()}
  async function answerEntry(e){let a=e.a;
    if(e.id==='what'&&nm())a='أهلًا يا <b>'+esc(nm())+'</b> 👋 '+a;
    hist.push(e.id);await say(a+acts(e),()=>follow(e))}
  async function ask(text,id){text=String(text||'').trim();if(!text||busy)return;if(!id&&!cfg.ai)return; /* الكتابة مقفولة لحد ما الذكاء الاصطناعي يتفعّل */add('u',esc(text));inp.value='';
    let e=id?BY[id]:null;
    if(!e){if(GREET.test(norm(text))&&norm(text).length<24){return say('أهلًا'+(nm()?' يا <b>'+esc(nm())+'</b>':'')+'! أنا zen 🕶️ جاهز أساعدك. اختار سؤال أو اكتب اللي في بالك.',()=>chips(START.map(i=>BY[i]).concat([{cat:'all',t:'📋 كل الأسئلة'}])))}
      if(THX.test(norm(text))&&norm(text).length<30)return say('بالسلامة يا بطل 💙 لو احتجت أي حاجة أنا هنا.',()=>chips(START.slice(0,4).map(i=>BY[i]).concat([{cat:'all',t:'📋 أسئلة تانية'}])));
      e=find(text)}
    if(e)return answerEntry(e);
    if(cfg.ai){busy=true;await typing(300);try{const r=await fetch(cfg.ai,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({q:text.slice(0,300),hist:hist.slice(-4),page:location.pathname})});const j=await r.json();busy=false;if(j&&j.a){add('z',esc(String(j.a).slice(0,1200)).replace(/\n/g,'<br>'));chips(START.slice(0,4).map(i=>BY[i]).concat([{cat:'all',t:'📋 أسئلة تانية'}]));return}}catch{busy=false}}
    return say('مش متأكد إني فهمت سؤالك 🤔 جرّب تكتبه بطريقة تانية، أو اختار من الأسئلة دي:',()=>chips(START.map(i=>BY[i]).concat([{cat:'all',t:'📋 كل الأسئلة'}])))}
  function open(){pn.classList.add('open');fab.classList.add('on');fab.setAttribute('aria-expanded','true');
    if(!started){started=true;add('z','أهلًا'+(nm()?' يا <b>'+esc(nm())+'</b>':' بيك')+' في <b>GZ Arena</b> 👋<br>أنا <b>zen</b>، مساعدك في الساحة. اسألني عن الألعاب، الـXP والمتجر، التطبيق، أو مين وراء الموقع — اختار سؤال من تحت أو اكتب اللي عايزه.');chips(START.map(i=>BY[i]).concat([{cat:'all',t:'📋 كل الأسئلة'}]))}
    if(cfg.ai)setTimeout(()=>{if(matchMedia('(min-width:760px)').matches)inp.focus()},300)}
  const close=()=>{pn.classList.remove('open');fab.setAttribute('aria-expanded','false')};
  fab.addEventListener('click',()=>pn.classList.contains('open')?close():open());
  pn.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
    if(t.dataset.z==='x')return close();
    if(t.dataset.z==='menu'){if(busy)return;add('u','☰ الأقسام');menu();return}
    if(t.dataset.z==='rs'){if(busy)return;lg.innerHTML='';hist=[];started=false;open();return}
    if(t.dataset.q&&!busy){const en=BY[t.dataset.q];ask(en.q,en.id)}
    else if(t.dataset.cat){if(busy)return;if(t.dataset.cat==='all'){add('u','📋 كل الأسئلة');menu();return}
      const c=CATS.find(x=>x[0]===t.dataset.cat);add('u',esc(c[1]+' '+c[2]));const list=KB.filter(x=>x.c===c[0]);add('z','اختار اللي يهمّك في <b>'+esc(c[2])+'</b> 👇');chips(list.concat([{cat:'all',t:'⬅️ رجوع للأقسام'}]))}
    else if(t.dataset.go){close();cfg.go?cfg.go(t.dataset.go):(location.href=t.dataset.go)}});
  $('form',pn).addEventListener('submit',e=>{e.preventDefault();if(cfg.ai)ask(inp.value)});
  if(cfg.ai){inp.disabled=false;const sb=$('.zr button',pn);sb.disabled=false;sb.type='submit';pn.querySelector('.zen-ft').classList.remove('soon');inp.placeholder='اكتب سؤالك لـ zen…'}
  addEventListener('keydown',e=>{if(e.key==='Escape'&&pn.classList.contains('open'))close()});
  /* composedPath بدل closest: الزرار بيتشال من الـDOM أثناء الضغط فكان الشات بيتقفل لوحده على الموبايل */
  document.addEventListener('click',e=>{if(!pn.classList.contains('open')||!matchMedia('(max-width:759px)').matches)return;const path=e.composedPath?e.composedPath():[];if(path.includes(pn)||path.includes(fab))return;close()});
}
export const _kb=KB;
