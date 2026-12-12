/* GZ Arena — زين (Zen): مساعد الموقع. أيقونة عائمة + شات بأسئلة مقترحة وإجابات من قاعدة معرفة جاهزة.
   المرحلة 2 (اختيارية): initZen({ai:'https://…'}) — أي سؤال مفيش له إجابة جاهزة بيتبعت لـ endpoint بيرجّع {a:"…"}. */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- أيقونة زين العائمة (مرسومة بالكود: غطا رأس + وش أسود + عيون مضيئة + سماعة) ---------- */
const FAB_SVG=`<svg viewBox="0 0 100 100" aria-hidden="true"><defs>
<radialGradient id="zbg" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#232a9c"/><stop offset="1" stop-color="#070a2e"/></radialGradient>
<linearGradient id="zrim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#19d3ff"/><stop offset=".55" stop-color="#4a5bff"/><stop offset="1" stop-color="#d23cff"/></linearGradient>
<linearGradient id="zhood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b5cff"/><stop offset="1" stop-color="#5a24c9"/></linearGradient>
<linearGradient id="zcup" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c86d6"/><stop offset="1" stop-color="#2b3490"/></linearGradient></defs>
<rect x="3" y="3" width="94" height="94" rx="28" fill="url(#zbg)" stroke="url(#zrim)" stroke-width="4"/>
<path d="M50 9C79 9 95 30 95 58 95 82 78 96 50 96 22 96 5 82 5 58 5 30 21 9 50 9Z" fill="url(#zhood)" stroke="#0a0d3a" stroke-width="2.5"/>
<path d="M27 36L72 27 91 50 87 80 54 92 28 74Z" fill="#04051a" stroke="#9fc0ff" stroke-width="2.2" stroke-linejoin="round"/>
<g class="zeyes"><path class="zeye" d="M43 47Q60 40 64 58Q61 73 49 70Q40 63 43 47Z" fill="#eafcff"/><path class="zeye" d="M70 56Q85 50 84 63Q79 75 69 71Q66 63 70 56Z" fill="#eafcff"/></g>
<path d="M22 46C22 10 78 0 92 34" fill="none" stroke="#a4acdf" stroke-width="6.5" stroke-linecap="round"/><path d="M22 46C22 10 78 0 92 34" fill="none" stroke="#0a0d3a" stroke-width="1" stroke-linecap="round" opacity=".5"/>
<circle cx="21" cy="56" r="17" fill="url(#zcup)" stroke="#0a0d3a" stroke-width="2.5"/><circle cx="21" cy="56" r="11" fill="#10166a" stroke="#19d3ff" stroke-width="2.4"/><circle cx="21" cy="56" r="4.5" fill="#1b2399"/>
<path d="M44 86q-2 7 1 10M64 84q2 7-1 11" stroke="#b9c2f0" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`;

/* ---------- قاعدة المعرفة ---------- */
const A=(t,p)=>({t,p});            /* زرار تنقّل: نص + مسار */
const KB=[
/* — عن الموقع — */
{id:'what',c:'site',q:'ايه هو GZ Arena؟',k:['ايه هو','يعني ايه','gz arena','الموقع ده','عن الموقع','ساحه','موقع ايه'],a:'<b>GZ Arena</b> ساحة ألعاب عربية 🎮 فيها ألعاب فردية وجماعية، منافسة على المتصدرين، XP ومستويات، متجر للإطارات والألقاب، وأصدقاء وغرف لعب. كله بواجهة عربي RTL وبيشتغل على الموبايل والكمبيوتر.',n:['games','xp','rooms','app'],act:[A('🎮 افتح الألعاب','/games')]},
{id:'zen',c:'site',q:'إنت مين يا زين؟',k:['انت مين','مين انت','زين','zen','تعريف نفسك','اسمك'],a:'أنا <b>زين</b> 🕶️ شخصية GZ Arena الأساسية ومساعدك في الساحة. اسألني عن الألعاب، الـXP، المتجر، التطبيق، أو مين وراء الموقع — وهرد عليك بأقصر طريق.',n:['what','games','owner']},
{id:'free',c:'site',q:'الموقع مجاني؟',k:['مجاني','فلوس','ببلاش','سعر','يتدفع','دفع','اشتراك'],a:'اللعب في GZ Arena <b>مجاني بالكامل</b> ✅ ومفيش اشتراك. المتجر بيشتغل بعملة <b>GZ</b> اللي بتكسبها من اللعب (XP)، ومفيش حاجة بتتشترى بفلوس حقيقية.',n:['gz','shop']},
{id:'devices',c:'site',q:'بيشتغل على أنهي أجهزة؟',k:['اجهزه','موبايل','كمبيوتر','ايفون','اندرويد','متصفح','يشتغل على','ينفع'],a:'على أي متصفح حديث: موبايل أو كمبيوتر. وللأندرويد فيه <b>تطبيق</b> رسمي بمميزات زيادة (تحديث تلقائي، لعب محلي، وضع أوفلاين).',n:['app','offline']},
{id:'contact',c:'site',q:'عايز أتواصل مع الفريق',k:['تواصل','واتساب','واتس','مشكله','ابلغ','مساعده','دعم فني','شكوي','اقتراح','بلاغ','bug'],a:'لو عندك مشكلة أو اقتراح، تقدر تتواصل مع الفريق على واتساب من صفحة الدعم 💬',n:['owner','sponsor'],act:[A('💬 صفحة التواصل','/sponsor')]},
{id:'sponsor',c:'site',q:'إزاي أدعم الموقع؟',k:['ادعم','دعم','sponsor','تبرع','رعايه','ساعد'],a:'دعمك بيساعدنا نكمّل ونطوّر الساحة 💜 تفاصيل طرق الدعم الحالية في صفحة <b>Sponsor Us</b>.',n:['owner','contact'],act:[A('💜 ادعم الفريق','/sponsor')]},
/* — المالك — */
{id:'owner',c:'owner',q:'مين صاحب الموقع؟',k:['مين صاحب','صاحب الموقع','المالك','مبرمج','مين عمل','مين برمج','المطور','مين صمم','مين وراء','عبيده','المؤسس','عمل الموقع','عمل الموقع ده','طور الموقع','بني الموقع','صنع الموقع','عمل gz','مين عمل','مين اللي عمل'],a:'الموقع اتبرمج بواسطة <b>عبيدة</b> 👨‍💻 — وده اللي بيطوّره ويديره مع فريق GZ Arena. تقدر تتابعه من الرابط اللي في آخر أي صفحة (الفوتر).',n:['opensrc','contact','sponsor'],act:[{t:'👨‍💻 حساب عبيدة',u:'https://www.facebook.com/DeOPAIDA8'}]},
{id:'opensrc',c:'owner',q:'الكود مفتوح المصدر؟',k:['مفتوح','source','github','جيت هب','كود','مصدر','ريبو','repository'],a:'أيوه، كود GZ Arena منشور على <b>GitHub</b> ⭐ وتقدر تشوفه وتدعمه بنجمة. الموقع مبني بـ HTML وCSS وJavaScript، وFirebase للحسابات والبيانات، وSupabase للحركة اللحظية في بعض الألعاب.',n:['owner'],act:[{t:'⭐ GitHub',u:'https://github.com/g-z-arena/g-z-arena.github.io'}]},
/* — الألعاب — */
{id:'games',c:'games',q:'ايه الألعاب المتاحة؟',k:['الالعاب','ايه الالعاب','العاب','لعبه','العب ايه','قايمه الالعاب','انواع الالعاب','ايه اللعب'],a:'<b>فردية:</b> جيمر كويز 🧠، اختبار ردّ الفعل ⚡، تحدي الكتابة ⌨️، Snake 🐍، 2048 🔢، حرب الفضاء 🚀، طيّارة 🦅، X O ⭕، شطرنج ♟️، وعملية الصفر 💣.<br><b>جماعية (غرف):</b> خمّن اللعبة 🎯، ذاكرة الديو 🧩، برا السالفة 🕵️، خمّن الشخصية 🎭، المخادع الأفضل 🤖، المحقق 🕵️‍♂️، والشطرنج أونلاين.',n:['solo','multi','impostor','detective'],act:[A('🎮 افتح الألعاب','/games')]},
{id:'solo',c:'games',q:'ايه الألعاب الفردية؟',k:['فردي','فرديه','لوحدي','solo','single'],a:'الفردية: <b>جيمر كويز، ردّ الفعل، تحدي الكتابة، Snake، 2048، حرب الفضاء، طيّارة، X O</b> وشطرنج ضد البوت. معظمها بيشتغل حتى من غير نت في التطبيق، ونتايجك بتتسجّل في المتصدرين.',n:['games','offline','lb']},
{id:'multi',c:'games',q:'ايه الألعاب الجماعية؟',k:['جماعي','جماعيه','مع صحابي','غرف','multiplayer','اونلاين','العاب جماعيه'],a:'الجماعية بتتلعب في غرف لحد 8 لاعبين: <b>خمّن اللعبة، ذاكرة الديو، برا السالفة، خمّن الشخصية، المخادع الأفضل، المحقق</b>، والشطرنج، وعملية الصفر (حتى 6). فيه شات وتفاعلات ومتفرجين.',n:['rooms','impostor','detective','spy']},
{id:'impostor',c:'games',q:'إزاي ألعب المخادع الأفضل؟',k:['مخادع','المخادع','امونج','among','impostor','سفينه','قصر','خريطه','ساروخ'],a:'<b>المخادع الأفضل 🤖</b> (4–8 لاعبين): لعبة استنتاج اجتماعي بأسلوب بكسل. بتتحرك بحرية في الخريطة (قصر مسكون أو سفينة فضائية — الهوست بيختار)، الأبرياء بيعملوا <b>مهام</b> والمخادع بيقتل ويخرّب. لما حد يلاقي جثة أو يضغط الاجتماع الطارئ بتبدأ مناقشة وتصويت. الهوست يظبط عدد المهام والمخادعين والسرعة والرؤية.',n:['detective','rooms','multi'],act:[A('🤖 ابدأ غرفة','/games')]},
{id:'detective',c:'games',q:'إزاي ألعب المحقق؟',k:['محقق','المحقق','قضيه','قضايا','جريمه','مجرم','detective','دليل'],a:'<b>المحقق 🕵️‍♂️</b> (4–9 لاعبين): مقدّم (لاعب أو السيستم) بيقرأ ملف القضية، وكل لاعب بياخد بطاقة شخصية سرّية — واحد منهم هو <b>المجرم</b>. كل جولة بيظهر دليل جديد، وكل لاعب بيدافع عن نفسه، وبعدها تصويت على اللي يخرج. لو المحققين طلّعوا المجرم يكسبوا، وإلا المجرم يكسب. فيه 8 قضايا كاملة.',n:['impostor','rooms','multi']},
{id:'spy',c:'games',q:'إزاي ألعب برا السالفة؟',k:['برا السالفه','سالفه','جاسوس','spy','برا'],a:'<b>برا السالفة 🕵️</b>: كل اللاعبين عارفين الموضوع ما عدا واحد (الجاسوس). بتسألوا بعض أسئلة ذكية من غير ما تفضحوا الموضوع، والجاسوس بيحاول يبلّف، وبعدها تصوّتوا على اللي تشكّوا فيه.',n:['character','multi']},
{id:'character',c:'games',q:'إزاي ألعب خمّن الشخصية؟',k:['خمن الشخصيه','شخصيه سريه','اسئله نعم لا','شخصيه'],a:'<b>خمّن الشخصية 🎭</b>: فيه شخصية سرّية، وبتسأل أسئلة إجابتها (أيوه / لأ) لحد ما تستنتج مين هي قبل صحابك.',n:['guess','multi']},
{id:'guess',c:'games',q:'إزاي ألعب خمّن اللعبة؟',k:['خمن اللعبه','ايموجي','رموز','اسم اللعبه'],a:'<b>خمّن اللعبة 🎯</b>: بتظهرلك إيموجي ملمّحة لاسم لعبة، وبتحاول تفك اللغز وتكتب اسمها قبل باقي اللاعبين.',n:['memory','multi']},
{id:'memory',c:'games',q:'إزاي ألعب ذاكرة الديو؟',k:['ذاكره','كروت','ميموري','memory','ديو'],a:'<b>ذاكرة الديو 🧩</b>: بتقلب كروت وتفتكر أماكنها وتجمع أزواج متطابقة — اللي يجمع أكتر يكسب.',n:['guess','multi']},
{id:'chess',c:'games',q:'ينفع ألعب شطرنج؟',k:['شطرنج','chess','بوت','ملك'],a:'أيوه ♟️ تلعب شطرنج <b>ضد البوت</b> أو على نفس الجهاز مع صاحبك، أو أونلاين في غرفة وفيها متفرجين.',n:['zero','rooms']},
{id:'zero',c:'games',q:'ايه هي عملية الصفر؟',k:['عمليه الصفر','zero','قنبله','تفكيك','خبير','مراقب'],a:'<b>عملية الصفر 💣</b>: لعبة تعاونية لتفكيك قنبلة. فيه المُفكِّك والخبير والمراقب، ولازم تتكلموا مع بعض وتفكّوا الكود قبل ما الوقت يخلص. بتتلعب فردي أو في غرف تعاونية (حتى 6).',n:['chess','multi']},
{id:'space',c:'games',q:'ايه ألعاب الأكشن الفردية؟',k:['اكشن','حماسيه','فضاء','طياره','2048','snake','ثعبان','اكس او','xo','ردود فعل','كتابه'],a:'<b>حرب الفضاء 🚀</b> شوتر بموجات وأسلحة مساعدة، <b>طيّارة 🦅</b> تعدّي من بين الأعمدة، <b>Snake 🐍</b> الكلاسيكية، <b>2048 🔢</b> تجمّع المربعات (3 تراجعات)، <b>X O ⭕</b> ضد الكمبيوتر بـ3 مستويات، <b>ردّ الفعل ⚡</b> و<b>الكتابة ⌨️</b> لقياس سرعتك.',n:['lb','xp','games']},
/* — الحساب والتقدّم — */
{id:'xp',c:'acc',q:'إزاي أكسب XP؟',k:['xp','اكس بي','خبره','مستوي','ليفل','level','اترقى','نقاط','ارفع مستواي'],a:'كل ما تلعب وتكسب بتاخد <b>XP</b> وبترتفع في المستويات ⬆️. كل لعبة ليها مكافأتها، والنتايج الأعلى بتدّي أكتر. ومع المستويات بتفتح <b>أفاتارات</b> هدايا.',n:['gz','shop','lb'],act:[A('🏆 المتصدرين','/leaderboard')]},
{id:'gz',c:'acc',q:'ايه عملة GZ؟',k:['gz','عمله','عملات','كوين','coin','تحويل','اتحول','رصيد'],a:'<b>GZ</b> هي العملة الرسمية للموقع 🪙 بتحوّل XP لـ GZ بمعدل <b>10 XP = 1 GZ</b> (من زرار التحويل في المتجر) وكل مشتريات المتجر بالـGZ.',n:['shop','xp'],act:[A('🛒 افتح المتجر','/shop')]},
{id:'signup',c:'acc',q:'إزاي أعمل حساب؟',k:['حساب','تسجيل','سجل','اشترك','ايميل','دخول','signup','register','انشاء حساب','login'],a:'من زرار <b>تسجيل الدخول</b> فوق: بتعمل حساب بالإيميل وكلمة سر، وتختار اسمك وأفاتارك. من غير حساب تقدر تلعب فردي بس، لكن النتايج والـXP والغرف محتاجة حساب.',n:['profile','xp']},
{id:'profile',c:'acc',q:'إزاي أغيّر اسمي وأفاتاري؟',k:['غير اسمي','اسمي','افاتار','صورتي','بروفايل','profile','اعدل','تعديل'],a:'من صفحة <b>البروفايل</b> ← قسم "تعديل البروفايل": تغيّر الاسم والأفاتار. وتقدر تحجز <b>اسم مستخدم</b> (@username) عشان صحابك يضيفوك بيه.',n:['friends','shop'],act:[A('👤 بروفايلي','/profile')]},
{id:'friends',c:'acc',q:'إزاي أضيف أصحاب؟',k:['اصحاب','صديق','اصدقاء','صحاب','اضافه','دعوه','ادعو','friend','request','طلب صداقه'],a:'ادخل <b>بروفايلك</b> ← الأصدقاء، وأضف صاحبك بـ<b>اسم المستخدم</b> بتاعه (@…). لما يقبل بتقدر تدعوه مباشرة لأي غرفة لعب 📩.',n:['rooms','profile']},
{id:'lb',c:'acc',q:'ازاي أظهر في المتصدرين؟',k:['متصدرين','ترتيب','leaderboard','اعلى','اول','rank','لوحه الشرف','المراكز'],a:'لكل لعبة لوحة متصدرين: بيظهر <b>أعلى 13 لاعب</b> + ترتيبك الشخصي لو برّا الأعلى. العب وحسّن نتيجتك 🏆',n:['xp','solo'],act:[A('🏆 المتصدرين','/leaderboard')]},
{id:'multiacc',c:'acc',q:'ينفع أكتر من حساب على جهاز؟',k:['اكتر من حساب','تبديل حساب','حسابين','switch','ضيف حساب'],a:'أيوه، تقدر تضيف لحد <b>5 حسابات</b> على نفس الجهاز وتبدّل بينهم من البروفايل (Switch account) من غير ما تدخل بياناتك كل مرة.',n:['profile','signup']},
/* — المتجر — */
{id:'shop',c:'shop',q:'ايه اللي في المتجر؟',k:['متجر','shop','اشتري','شراء','اطارات','القاب','لقب','لون الاسم','افاتارات','حزم'],a:'المتجر فيه 🛒: <b>إطارات</b> للأفاتار، <b>ألقاب</b>، <b>ألوان أسماء</b>، <b>أفاتارات</b> وحزم، وفيه عروض محدودة المدة وكميات محدودة. بتشتري بعملة GZ وبعدها بتلبّسه من البروفايل.',n:['frames','gz','xp'],act:[A('🛒 افتح المتجر','/shop')]},
{id:'frames',c:'shop',q:'ايه الإطارات المميزة؟',k:['اطار','اطارات مميزه','انمي','اكشن','حبر','صاعقه','لهب','ساموراي','ملكي','غاليه','نادره','اسطوريه'],a:'فيه إطارات فنية بأسلوب أنمي وأكشن: <b>الحبر الأسود، التاج الذهبي الملكي، لهب الروح الأزرق، غضب الصاعقة، الساموراي القرمزي</b> — أسطورية وبأسعار عالية بتتجمّع على مهل 😎. وفيه كمان إطارات عادية متحركة بأسعار أقل.',n:['shop','gz']},
/* — الغرف — */
{id:'rooms',c:'rooms',q:'إزاي ألعب مع صحابي؟',k:['العب مع','صحابي','غرفه','غرف','اعمل غرفه','انشاء غرفه','ادخل غرفه','كود','room','العب جماعي'],a:'ادخل <b>الألعاب</b> واختار لعبة جماعية ← <b>إنشاء غرفة</b>. وبعدين ابعت لصحابك <b>رابط الغرفة</b> أو الكود (8 حروف) أو ادعوهم من قايمة الأصدقاء. الغرفة بتشيل لحد 8 لاعبين ومتفرجين.',n:['private','impostor','friends'],act:[A('🎮 الألعاب','/games')]},
{id:'private',c:'rooms',q:'ايه الغرف الخاصة؟',k:['خاصه','private','عامه','كود الغرفه','سريه','مش تظهر'],a:'وانت بتعمل الغرفة بتختار <b>عامة</b> (بتظهر للكل) أو <b>خاصة</b> 🔒 (مش بتتعرض خالص، ومحدش بيدخلها غير بكود الـ8 حروف أو الرابط).',n:['rooms','friends']},
{id:'spectate',c:'rooms',q:'ينفع أتفرّج على غرفة؟',k:['اتفرج','متفرج','مشاهده','spectate','watch','فرجه'],a:'أيوه 👀 في الغرف فيه <b>متفرجين</b> بيقدروا يدخلوا حتى لو اللعبة اشتغلت، ويتفاعلوا في الشات.',n:['rooms']},
{id:'events',c:'rooms',q:'فيه فعاليات وبطولات؟',k:['فعاليات','بطولات','بطوله','تورنمنت','event','مسابقه','جوايز','حدث'],a:'أيوه 🎉 صفحة <b>الفعاليات</b> فيها نشاطات ومسابقات المجتمع اللي الفريق بينزّلها.',n:['xp','lb'],act:[A('🎉 الفعاليات','/events')]},
/* — التطبيق — */
{id:'app',c:'app',q:'إزاي أحمّل التطبيق؟',k:['تطبيق','حمل','تحميل','apk','اندرويد','download','نزل','ثبت','app'],a:'تطبيق الأندرويد بتحمّله من زرار <b>تحميل التطبيق</b> في آخر الصفحة (الفوتر)، وهو دايمًا آخر إصدار منشور. فيه تحديث من جوّه التطبيق، وضع أوفلاين، ولعب محلي بدون إنترنت.',n:['update','lan','offline']},
{id:'update',c:'app',q:'إزاي أحدّث التطبيق؟',k:['تحديث','حدث','اصدار جديد','update','نسخه جديده','upgrade'],a:'التطبيق بيفحص الإصدار الجديد لوحده، وبتظهرلك شاشة <b>"حدّث الآن"</b> بتحمّل التحديث بشريط تقدّم وتفتحه. بعدها أندرويد هيطلب منك تأكيد التثبيت مرة واحدة (مفيش تثبيت صامت) وتفتح التطبيق تاني.',n:['app','offline']},
{id:'offline',c:'app',q:'ينفع ألعب من غير نت؟',k:['اوفلاين','بدون نت','من غير نت','offline','مفيش نت','نت واقع','بلا انترنت'],a:'أيوه 📴 في التطبيق (والموقع بعد ما يتحمّل) تقدر تلعب الألعاب الفردية والشطرنج المحلي من غير نت، وبروفايلك بيفتح وتعدّل فيه والتعديلات بتتزامن لما النت يرجع. نتايجك بتتسجّل على الجهاز وتتبعت بعدين.',n:['lan','app']},
{id:'lan',c:'app',q:'ايه اللعب المحلي بالهوتسبوت؟',k:['هوتسبوت','نقطه اتصال','محلي','لاج','lan','واي فاي','قريب','نفس الشبكه','hotspot'],a:'ميزة في تطبيق الأندرويد 🛜: الهوست بيشغّل <b>الهوتسبوت</b> ويضغط "لعب محلي بدون إنترنت"، وصحابه يتصلوا بشبكته ويفتحوا العنوان اللي يظهر في أي متصفح — بيلعبوا الألعاب الجماعية من غير لاج الإنترنت. النقاط والـXP مش بتتسجّل على الحساب في الوضع ده.',n:['offline','rooms','app']},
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
const GREET=/^(سلام|السلام|هاي|هلا|اهلا|مرحبا|صباح|مساء|hi|hello|ازيك|عامل ايه|يا زين)/;
const THX=/(شكرا|تسلم|ميرسي|thanks|thx|تمام كده|جميل)/;

/* ---------- الواجهة ---------- */
const CSS=`.zen-fab{position:fixed;z-index:34;inset-inline-end:14px;bottom:calc(138px + env(safe-area-inset-bottom));width:56px;height:56px;padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(0 6px 14px #000a) drop-shadow(0 0 12px #4a5bff88);transition:transform .25s cubic-bezier(.2,1.5,.4,1)}
.zen-fab:hover{transform:scale(1.1) rotate(-4deg)}.zen-fab:active{transform:scale(.92)}.zen-fab svg{width:100%;height:100%;display:block;overflow:visible}
.zen-fab .zeye{transform-box:fill-box;transform-origin:center;animation:zblink 5s infinite;filter:drop-shadow(0 0 3px #7fe9ff)}.zen-fab .zeye:last-child{animation-delay:.05s}
@keyframes zblink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
.zen-fab::before{content:"";position:absolute;inset:-6px;border-radius:30px;border:2px solid #4a5bff;opacity:0;animation:zring 3.2s ease-out infinite;pointer-events:none}@keyframes zring{0%{opacity:.7;transform:scale(.85)}100%{opacity:0;transform:scale(1.25)}}
.zen-fab .zdot{position:absolute;top:-2px;inset-inline-start:-2px;width:14px;height:14px;border-radius:50%;background:#ff4d6d;border:2px solid #0b1030;animation:zpl 1.4s ease-in-out infinite}@keyframes zpl{50%{transform:scale(1.25)}}
.zen-fab.on .zdot{display:none}
@media(min-width:760px){.zen-fab{bottom:86px;inset-inline-end:22px;width:60px;height:60px}}
html[data-pg=play] .zen,html[data-pg=room] .zen,html[data-pg=quiz] .zen,html.imfit .zen,html.imfs .zen{display:none!important}
.zen-pn{position:fixed;z-index:60;inset-inline-end:12px;bottom:calc(202px + env(safe-area-inset-bottom));width:min(380px,calc(100vw - 24px));height:min(560px,calc(100dvh - 240px));display:flex;flex-direction:column;border-radius:20px;overflow:hidden;background:linear-gradient(180deg,#0e1442,#080b26);border:1.5px solid #3a47c9;box-shadow:0 24px 60px #000c,0 0 34px #4a5bff55;opacity:0;visibility:hidden;transform:translateY(16px) scale(.96);transform-origin:bottom right;transition:opacity .22s,transform .28s cubic-bezier(.2,1.2,.4,1),visibility 0s .28s}
[dir=rtl] .zen-pn,html[dir=rtl] .zen-pn{transform-origin:bottom left}
.zen-pn.open{opacity:1;visibility:visible;transform:none;transition:opacity .22s,transform .28s cubic-bezier(.2,1.2,.4,1),visibility 0s}
@media(min-width:760px){.zen-pn{bottom:158px;inset-inline-end:22px;height:min(580px,calc(100dvh - 200px))}}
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
@media(prefers-reduced-motion:reduce){.zen-fab,.zen-fab::before,.zen-fab .zeye,.zen-fab .zdot,.zm,.zty i{animation:none!important}.zen-pn{transition:opacity .15s}}`;

export function initZen(cfg={}){
  if(document.getElementById('zenfab'))return;
  const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  const fab=document.createElement('button');fab.id='zenfab';fab.className='zen zen-fab';fab.type='button';fab.setAttribute('aria-label','زين — مساعد GZ Arena');fab.title='اسأل زين';fab.innerHTML=FAB_SVG+'<span class="zdot"></span>';
  const pn=document.createElement('div');pn.className='zen zen-pn';pn.setAttribute('role','dialog');pn.setAttribute('aria-label','شات زين');
  pn.innerHTML=`<div class="zen-hd"><img src="/assets/zen.webp" alt="" width="44" height="44"><div class="zg"><b>زين</b><small>مساعد GZ Arena · اسألني أي حاجة</small></div><button type="button" data-z="x" aria-label="إغلاق">✕</button></div><div class="zen-lg" aria-live="polite"></div><form class="zen-ft" autocomplete="off"><input type="text" maxlength="160" placeholder="اكتب سؤالك لزين…" aria-label="اكتب سؤالك"><button type="submit" aria-label="إرسال">➤</button></form>`;
  document.body.append(fab,pn);
  const lg=$('.zen-lg',pn),inp=$('input',pn);let started=false,busy=false,hist=[];
  const bottom=()=>{lg.scrollTop=lg.scrollHeight};
  const add=(cls,html)=>{const d=document.createElement('div');d.className='zm '+cls;d.innerHTML=html;lg.appendChild(d);bottom();return d};
  const chips=(items,cat)=>{lg.querySelectorAll('.zch').forEach(x=>x.remove());const d=document.createElement('div');d.className='zch';
    items.forEach(it=>{const b=document.createElement('button');b.type='button';
      if(it.cat){b.className='cat';b.dataset.cat=it.cat;b.textContent=it.t}else{b.dataset.q=it.id;b.textContent=it.q}d.appendChild(b)});lg.appendChild(d);bottom()};
  const menu=()=>chips(CATS.map(c=>({cat:c[0],t:c[1]+' '+c[2]})));
  const nm=()=>{try{const n=cfg.name&&cfg.name();return n&&n!=='ضيف'?n:''}catch{return''}};
  const typing=ms=>new Promise(r=>{const d=document.createElement('div');d.className='zm z zty';d.innerHTML='<i></i><i></i><i></i>';lg.appendChild(d);bottom();setTimeout(()=>{d.remove();r()},ms)});
  const acts=e=>(e.act&&e.act.length)?'<div class="za">'+e.act.map(a=>a.u?`<a href="${esc(a.u)}" target="_blank" rel="noopener noreferrer">${esc(a.t)}</a>`:`<button type="button" data-go="${esc(a.p)}">${esc(a.t)}</button>`).join('')+'</div>':'';
  const follow=e=>{const ids=(e&&e.n||[]).filter(i=>BY[i]);const more=ids.map(i=>BY[i]);chips(more.concat([{cat:'all',t:'📋 أسئلة تانية'}]))};
  async function say(html,after){busy=true;await typing(450+Math.min(700,html.length*3));add('z',html);busy=false;after&&after();bottom()}
  async function answerEntry(e){let a=e.a;
    if(e.id==='what'&&nm())a='أهلًا يا <b>'+esc(nm())+'</b> 👋 '+a;
    hist.push(e.id);await say(a+acts(e),()=>follow(e))}
  async function ask(text,id){text=String(text||'').trim();if(!text||busy)return;add('u',esc(text));inp.value='';
    let e=id?BY[id]:null;
    if(!e){if(GREET.test(norm(text))&&norm(text).length<24){return say('أهلًا'+(nm()?' يا <b>'+esc(nm())+'</b>':'')+'! أنا زين 🕶️ جاهز أساعدك. اختار سؤال أو اكتب اللي في بالك.',()=>chips(START.map(i=>BY[i]).concat([{cat:'all',t:'📋 كل الأسئلة'}])))}
      if(THX.test(norm(text))&&norm(text).length<30)return say('بالسلامة يا بطل 💙 لو احتجت أي حاجة أنا هنا.',()=>chips(START.slice(0,4).map(i=>BY[i]).concat([{cat:'all',t:'📋 أسئلة تانية'}])));
      e=find(text)}
    if(e)return answerEntry(e);
    if(cfg.ai){busy=true;await typing(300);try{const r=await fetch(cfg.ai,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({q:text.slice(0,300),hist:hist.slice(-4),page:location.pathname})});const j=await r.json();busy=false;if(j&&j.a){add('z',esc(String(j.a).slice(0,1200)).replace(/\n/g,'<br>'));chips(START.slice(0,4).map(i=>BY[i]).concat([{cat:'all',t:'📋 أسئلة تانية'}]));return}}catch{busy=false}}
    return say('مش متأكد إني فهمت سؤالك 🤔 جرّب تكتبه بطريقة تانية، أو اختار من الأسئلة دي:',()=>chips(START.map(i=>BY[i]).concat([{cat:'all',t:'📋 كل الأسئلة'}])))}
  function open(){pn.classList.add('open');fab.classList.add('on');fab.setAttribute('aria-expanded','true');
    if(!started){started=true;add('z','أهلًا'+(nm()?' يا <b>'+esc(nm())+'</b>':' بيك')+' في <b>GZ Arena</b> 👋<br>أنا <b>زين</b>، مساعدك في الساحة. اسألني عن الألعاب، الـXP والمتجر، التطبيق، أو مين وراء الموقع — اختار سؤال من تحت أو اكتب اللي عايزه.');chips(START.map(i=>BY[i]).concat([{cat:'all',t:'📋 كل الأسئلة'}]))}
    setTimeout(()=>{if(matchMedia('(min-width:760px)').matches)inp.focus()},300)}
  const close=()=>{pn.classList.remove('open');fab.setAttribute('aria-expanded','false')};
  fab.addEventListener('click',()=>pn.classList.contains('open')?close():open());
  pn.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
    if(t.dataset.z==='x')return close();
    if(t.dataset.q&&!busy){const en=BY[t.dataset.q];ask(en.q,en.id)}
    else if(t.dataset.cat){if(busy)return;if(t.dataset.cat==='all'){add('u','📋 كل الأسئلة');menu();return}
      const c=CATS.find(x=>x[0]===t.dataset.cat);add('u',esc(c[1]+' '+c[2]));const list=KB.filter(x=>x.c===c[0]);add('z','اختار اللي يهمّك في <b>'+esc(c[2])+'</b> 👇');chips(list.concat([{cat:'all',t:'⬅️ رجوع للأقسام'}]))}
    else if(t.dataset.go){close();cfg.go?cfg.go(t.dataset.go):(location.href=t.dataset.go)}});
  $('form',pn).addEventListener('submit',e=>{e.preventDefault();ask(inp.value)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&pn.classList.contains('open'))close()});
  document.addEventListener('click',e=>{if(pn.classList.contains('open')&&!e.target.closest('.zen')&&matchMedia('(max-width:759px)').matches)close()});
}
export const _kb=KB;
