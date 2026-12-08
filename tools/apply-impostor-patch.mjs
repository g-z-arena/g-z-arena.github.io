/* تطويرات لعبة المخادع الأفضل + الشات + تصميم إعدادات الغرفة.
   بيعدّل: js/games/impostor.js و index.html — آمن للتشغيل أكتر من مرة، ولو أي مكان مش لاقيه بيوقف من غير ما يكتب حاجة.
   تشغيل:  node tools/apply-impostor-patch.mjs */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const snip = n => fs.readFileSync(path.join(here, 'impostor-patch', n), 'utf8').replace(/\s+$/, '');

function patch(file, marker, steps) {
  let s = fs.readFileSync(file, 'utf8');
  if (s.includes(marker)) { console.log(file + ': already patched'); return; }
  for (const [a, b] of steps) {
    const n = s.split(a).length - 1;
    if (n !== 1) { console.error('❌ ' + file + ': مش لاقي المكان (' + n + ' مرة):\n   ' + a.slice(0, 90)); process.exit(1); }
    s = s.replace(a, () => b);
  }
  fs.writeFileSync(file, s);
  console.log('✔ ' + file);
}

/* ---------- js/games/impostor.js ---------- */
patch('js/games/impostor.js', 'function killUI(', [
  /* زرار القتل */
  ['.im .ab.k{background:#a3122c}', '.im .ab.k{background:#a3122c}'],
  ['<button class="ab k" id="imkill" data-a="imkill" hidden>🔪 اقتل</button>', '<button class="ab k" id="imkill" hidden>🔪 اقتل</button>'],
  ["if(k==='q'){const b=$('#imkill');if(b&&!b.hidden)b.click()}", "if(k==='q'){const b=$('#imkill');if(b&&!b.hidden)ACT.imkill()}"],
  ["CV=$('#imcv');CTX=CV.getContext('2d');", "CV=$('#imcv');CTX=CV.getContext('2d');\n  const kb=$('#imkill');if(kb){kb.addEventListener('pointerdown',e=>{e.preventDefault();ACT.imkill()});kb.addEventListener('contextmenu',e=>e.preventDefault())}"],
  ['function nearestVictim(r,st){let best=null,bd=KILL_R;', 'function nearestVictim(r,st,R){let best=null,bd=R||KILL_R;'],
  ['const v=nearestVictim(r,st);if(!v)return;const p=POS[v]', 'const v=nearestVictim(r,st,KILL_R+10);if(!v)return;const p=POS[v]'],
  ['botsTick(r,st,dt);sendPos(false);', 'botsTick(r,st,dt);killUI(r,st,inPlay,meDead);sendPos(false);'],
  ["show('imkill',inPlay&&meImp&&!dead,!victim||kcd>0,kcd>0?`🔪 ${Math.ceil(kcd/1000)}`:'🔪 اقتل');", '/* زرار القتل بيتحدّث كل فريم في killUI */'],
  ['function hud(r,st){', snip('kill-ui.js') + '\nfunction hud(r,st){'],
  /* منع الشبح من الشات */
  ["sig:r=>(r.state.phase==='end'?'end':'g')+'|'+r.state.v", "canChat:r=>{const st=r.state;if(!st||!st.col||st.phase==='end'||st.col[me()]==null)return true;return !isDead(r,st,me())},\n  sig:r=>(r.state.phase==='end'?'end':'g')+'|'+r.state.v"],
  /* غرفة التحكم */
  ['const rb=(c,sz=36,col=0,dead=false)=>', snip('settings.css.txt') + '\nconst rb=(c,sz=36,col=0,dead=false)=>'],
  ["const lobbyOpts=r=>'", "const lobbyOptsOld=r=>'"],
  ['ACT.imsetp=()=>{SETOPEN=!SETOPEN;', snip('settings-panel.js') + '\nACT.imsetp=()=>{SETOPEN=!SETOPEN;'],
  ['تخصيص اللعبة</button>', 'غرفة التحكم</button>'],
  ['إعدادات الجولة</button>', 'غرفة التحكم</button>'],
]);

/* ---------- index.html: الشات بيحترم canChat بتاع اللعبة ---------- */
patch('index.html', 'function chatLock(', [
  ["const i=document.getElementById('chm');if(!i||!CR||!chatOn(CR))return;",
   "const i=document.getElementById('chm');if(!i||!CR||!chatOn(CR))return;\n  {const cc=G[CR.game]&&G[CR.game].canChat;if(cc&&!cc(CR)){toast('👻 الشبح مش بيقدر يكتب في الشات','bad');return}}"],
  ["chatShell();\n}\nfunction chatShell(){",
   "chatShell();chatLock();\n}\nfunction chatLock(){const i=document.getElementById('chm');if(!i)return;const cc=CR&&G[CR.game]&&G[CR.game].canChat,ok=!cc||cc(CR),b=i.nextElementSibling;\n  i.disabled=!ok;if(b&&b.tagName==='BUTTON')b.disabled=!ok;i.placeholder=ok?'اكتب رسالة…':'👻 الشبح مش بيقدر يكتب في الشات'}\nfunction chatShell(){"],
  ["l.dataset.n=1;if(near||first||lastMine)l.scrollTop=l.scrollHeight;", "l.dataset.n=1;if(near||first||lastMine)l.scrollTop=l.scrollHeight;chatLock();"],
]);
