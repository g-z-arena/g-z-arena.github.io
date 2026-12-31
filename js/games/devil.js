/* GZ Arena — ليفل ديفل 😈 لعبة منصّات بكسل فردية: كل مرحلة شاشة واحدة وفيها فخاخ غدّارة.
   الجزء الأول (الجحيم) والتاني (الصحرا) متاحين، والتالت قريبًا. المحاكاة في devil-core.js */
import '/js/fullscreen.js?v=1';
import { TS, GW, GH, W, H, PW, PH, LEVELS, PARTS, init, step, parse, solids, patX } from '/js/games/devil-core.js?v=1';

export function install(ctx) {
const { S, $, toast, finalize, best, listen, sfx, esc } = ctx;
const PK = 'gz_dv_p';
const ld = () => { try { const o = JSON.parse(localStorage.getItem(PK) || '{}'); return { un: Math.max(1, Math.min(LEVELS.length, o.un | 0 || 1)), d: o.d || {}, c: o.c || {}, td: o.td | 0 }; } catch { return { un: 1, d: {}, c: {}, td: 0 }; } };
const sv = o => { try { localStorage.setItem(PK, JSON.stringify(o)); } catch {} };
const TAUNT = ['متفاجئ؟ 😏', 'دي كانت سهلة! 😈', 'مين كان يتوقع؟', 'جرّب تاني… أو لأ 😂', 'الأرض دي بتحبك 🔥', 'ده لسه الأول!', 'ركّز شوية 🤨', 'كان قريب… بس لأ', 'الفخ بيسلّم عليك 👋', 'متزعلش، ده غدر مقصود'];
const IC = {
  l: '<svg viewBox="0 0 48 48"><path d="M30 8L14 24l16 16" fill="none" stroke="#ffd36b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  r: '<svg viewBox="0 0 48 48"><path d="M18 8l16 16-16 16" fill="none" stroke="#ffd36b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  j: '<svg viewBox="0 0 48 48"><path d="M10 28l14-14 14 14M10 41l14-14 14 14" fill="none" stroke="#ffd36b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
const NODES = [[12, 30], [37, 30], [62, 30], [87, 30], [87, 72], [62, 72], [37, 72], [12, 72]];

function playDevil(el) {
  el.innerHTML = `<div class="card center" id="dvmenu">${ctx.gBanner('devil')}<h2 class="ch">😈 ليفل ديفل</h2>
  <p class="muted" style="margin:0 0 8px">منصّات بكسل وفخاخ مفاجئة — كل مرحلة شاشة واحدة، وموتك هو المدرّس</p>
  <div class="dvtabs" id="dvtabs"></div><div id="dvbody"></div><p class="muted" id="dvtot" style="margin:8px 0 0"></p></div>
  <div class="dvst" id="dvst" hidden><div class="dvtop"><b id="dvnm"></b><span class="dvdeath">💀 <b id="dvd">0</b></span><span class="dvsp"></span><button class="dvib" id="dvrs" aria-label="إعادة">↻</button><button class="dvib" id="dvx" aria-label="القائمة">✕</button></div>
  <div class="dvcw" id="dvcw"><canvas id="dvcv" width="${W}" height="${H}"></canvas><div class="dvsay" id="dvsay"></div><div class="dvov" id="dvov" hidden></div><div class="dvrot" id="dvrot">📱 لف الموبايل أفقي عشان مساحة لعب أكبر</div></div>
  <div class="dvbt" id="dvbt"><div class="dvg"><button class="dvb" id="dvl" aria-label="شمال">${IC.l}</button><button class="dvb" id="dvr" aria-label="يمين">${IC.r}</button></div><span class="dvsp"></span><button class="dvb big" id="dvj" aria-label="قفز">${IC.j}</button></div></div>
  <style>
  #dvmenu[hidden]{display:none}
  .dvtabs{display:flex;gap:6px;justify-content:center;margin:2px 0 10px;flex-wrap:wrap}
  .dvtabs button{padding:7px 12px;border-radius:12px;border:1px solid #5a2a1a;background:#1d0f12;color:#ffd9c0;font:700 12.5px Cairo,sans-serif;cursor:pointer}
  .dvtabs button small{display:block;font-weight:600;opacity:.75;font-size:11px}
  .dvtabs button.on{background:linear-gradient(160deg,#c2330f,#7a1408);border-color:#ff8a3d;color:#fff;box-shadow:0 0 14px #ff5a1f66}
  .dvtabs button.soon{opacity:.55}
  .dvmap{position:relative;height:236px;border-radius:18px;overflow:hidden;border:2px solid #7a1408;background:linear-gradient(180deg,#a31a0a 0,#a31a0a 22%,#f4a21f 22%,#f2791a 100%);image-rendering:pixelated}
  .dvmap:before{content:"";position:absolute;left:0;right:0;top:15%;height:16%;background:repeating-linear-gradient(90deg,#a31a0a 0 14px,transparent 14px 20px);clip-path:polygon(0 0,100% 0,100% 40%,96% 100%,92% 30%,88% 100%,84% 20%,80% 100%,76% 40%,72% 100%,68% 30%,64% 100%,60% 20%,56% 100%,52% 40%,48% 100%,44% 30%,40% 100%,36% 20%,32% 100%,28% 40%,24% 100%,20% 30%,16% 100%,12% 20%,8% 100%,4% 40%,0 100%)}
  .dvmap.ds{border-color:#8a5a1a;background:radial-gradient(circle at 82% 17%,#fff4c9 0 7%,#ffe08a 8% 11%,transparent 12%),linear-gradient(180deg,#ffd694 0,#ffb867 38%,#e3a24f 38%,#c9852f 100%)}
  .dvmap.ds:before{background:radial-gradient(ellipse 60% 100% at 20% 100%,#d9993f 0 60%,transparent 61%),radial-gradient(ellipse 70% 100% at 75% 100%,#cf8d34 0 60%,transparent 61%);clip-path:none;top:24%;height:14%;opacity:.9}
  .dvmap.ds .path{stroke:#7a4a12}
  .dvmap.ds .dvn{background:#c98a2b;border-color:#6a3f08;box-shadow:0 4px 0 #6a3f08}.dvmap.ds .dvn.cl{background:#79c47e;border-color:#1f5a30;box-shadow:0 4px 0 #1f5a30;color:#0f3a1c}
  .dvmap.ds .dvn:disabled{background:#9b7a55;border-color:#5a4126;box-shadow:0 4px 0 #5a4126;color:#e3cfae}.dvmap.ds .dvn small{color:#5a3508}
  .dvmap svg{position:absolute;inset:0;width:100%;height:100%}
  .dvmap .path{fill:none;stroke:#b8570f;stroke-width:2.2;stroke-dasharray:5 4;stroke-linecap:round;opacity:.8}
  .dvn{position:absolute;transform:translate(-50%,-50%);width:48px;height:48px;border-radius:14px 14px 10px 10px;border:3px solid #5b0d05;background:#c2330f;color:#fff;font:800 20px Changa,Cairo,sans-serif;cursor:pointer;box-shadow:0 4px 0 #5b0d05;display:grid;place-items:center;transition:transform .12s}
  .dvn:not(:disabled):active{transform:translate(-50%,-47%)}
  .dvn small{position:absolute;bottom:-21px;left:50%;transform:translateX(-50%);font:700 11px Cairo,sans-serif;color:#4a0a03;white-space:nowrap}
  .dvn.cl{background:#e8a317;border-color:#7a4a00;box-shadow:0 4px 0 #7a4a00;color:#3a1d00}
  .dvn.cur{animation:dvpl 1.2s ease-in-out infinite}
  .dvn:disabled{background:#6b4a3a;border-color:#3b2619;box-shadow:0 4px 0 #3b2619;color:#c8a68f;cursor:not-allowed}
  @keyframes dvpl{50%{box-shadow:0 4px 0 #5b0d05,0 0 0 8px #ffd36b55}}
  .dvsoon{padding:34px 12px;border-radius:18px;border:2px dashed #6a3a2a;background:#140a0d;color:#ffd9c0}
  .dvsoon b{display:block;font:800 20px Changa,Cairo,sans-serif;margin:6px 0}
  .dvhow{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 0 0}
  .dvhow span{font-size:12.5px;background:#ffffff0a;border:1px solid #5a2a1a;border-radius:999px;padding:4px 10px}
  .dvst{position:fixed;inset:0;z-index:55;background:#1b0605;display:flex;flex-direction:column;touch-action:none;user-select:none;-webkit-user-select:none;padding-top:env(safe-area-inset-top)}.dvst[hidden]{display:none}
  .dvtop{display:flex;align-items:center;gap:10px;padding:8px 12px;color:#ffe3c9;font:700 14px Cairo,sans-serif;flex:none}
  .dvtop b#dvnm{font:800 16px Changa,Cairo,sans-serif}.dvdeath{background:#ffffff14;border-radius:999px;padding:2px 10px}.dvsp{flex:1}
  .dvib{width:38px;height:38px;border-radius:50%;border:1px solid #ffffff44;background:#0b0f2a99;color:#fff;font-size:18px;cursor:pointer}
  .dvcw{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden}
  .dvcw canvas{display:block;image-rendering:pixelated;image-rendering:crisp-edges;border-radius:6px;box-shadow:0 0 0 3px #5b0d05,0 10px 40px #000a;background:#e8742e;touch-action:none}
  .dvsay{position:absolute;left:0;right:0;top:8px;text-align:center;pointer-events:none;color:#fff;font:800 17px Changa,Cairo,sans-serif;text-shadow:0 2px 0 #5b0d05,0 0 10px #000a;opacity:0;transition:opacity .25s}
  .dvsay.on{opacity:1}
  .dvov{position:absolute;inset:0;margin:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(27,6,5,.82);color:#fff;padding:14px;text-align:center}.dvov[hidden]{display:none}
  .dvov h3{margin:0;font:800 24px Changa,Cairo,sans-serif}.dvov .row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
  .dvrot{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);font-size:12px;color:#ffe3c9;background:#000a;border-radius:999px;padding:4px 12px;white-space:nowrap;pointer-events:none;display:none}
  @media(orientation:portrait){.dvrot{display:block}}
  .dvbt{display:flex;align-items:flex-end;gap:12px;padding:8px 16px calc(12px + env(safe-area-inset-bottom));direction:ltr;flex:none}.dvg{display:flex;gap:12px}
  .dvb{display:grid;place-items:center;width:74px;height:74px;border-radius:50%;border:3px solid #7a1408;background:radial-gradient(circle at 35% 30%,#e0541f,#8a1a08);box-shadow:0 5px 0 #4a0a03;touch-action:none}
  .dvb.big{width:88px;height:88px}.dvb svg{width:40px;height:40px}.dvb.dn{transform:translateY(3px);box-shadow:0 2px 0 #4a0a03;filter:brightness(1.15)}
  @media(orientation:landscape) and (max-height:560px){.dvst{padding:0}.dvtop{position:absolute;top:0;left:0;right:0;z-index:3;padding:6px 10px;background:linear-gradient(#1b0605cc,transparent)}.dvbt{position:absolute;left:0;right:0;bottom:0;padding:0 18px 10px;pointer-events:none;z-index:2}.dvbt .dvb{pointer-events:auto;opacity:.8;width:62px;height:62px}.dvbt .dvb.big{width:76px;height:76px}.dvsay{top:44px}}
  @media(hover:hover) and (pointer:fine) and (min-width:900px){.dvbt{display:none}}
  </style>`;

  const cv = $('#dvcv'), c = cv.getContext('2d'), ov = $('#dvov'), stg = $('#dvst'), mnu = $('#dvmenu'), say = $('#dvsay');
  c.imageSmoothingEnabled = false;
  document.body.append(stg);
  let prog = ld(), tab = 0, li = 0, L = null, St = null, deaths = 0, raf = 0, last = 0, acc = 0, mode = 'menu', pts = [], shake = 0, deadT = 0, sayT = 0, tick = 0, doneFx = 0, sessionDeaths = 0;
  const THEMES = [
    { id: 'fire', stg: '#1b0605', skyA: '#f08a2e', skyB: '#dd5a1e', blk: ['#b01808', '#e8481e', '#7a1005', '#8d1004'], spk: ['#2a0805', '#ffb38a'], lv: ['#ff8a1f', '#ffd36b', '#e8481e', '#ffe29a'] },
    { id: 'desert', stg: '#2b1707', skyA: '#ffd694', skyB: '#f0a85a', blk: ['#d9a35a', '#f2cd86', '#a5702e', '#b98443'], spk: ['#2f5a1c', '#a6dc62'], lv: ['#9a6a2c', '#5e3d14', '#7e5420', '#d9a35a'] }
  ];
  let TH = THEMES[0];
  const inp = { l: 0, r: 0, j: 0 };
  const keys = {};

  /* ---------- القائمة والخريطة ---------- */
  function totalPts() { let t = 0; for (const i in prog.c) if (prog.c[i]) t += Math.max(20, 100 - 2 * (prog.d[i] || 0)); return t; }
  function menu() {
    prog = ld(); mode = 'menu'; stage(false);
    $('#dvtabs').innerHTML = PARTS.map((p, i) => `<button data-t="${i}" class="${i === tab ? 'on' : ''} ${p.soon ? 'soon' : ''}">${p.soon ? '🔒 ' : ''}${p.name}<small>${p.sub}${p.soon ? ' • قريبًا' : ''}</small></button>`).join('');
    $('#dvtabs').querySelectorAll('button').forEach(b => b.onclick = () => { tab = +b.dataset.t; menu(); });
    const P = PARTS[tab];
    if (P.soon) {
      $('#dvbody').innerHTML = `<div class="dvsoon"><div style="font-size:44px">${tab === 1 ? '🏜️' : '🌌'}</div><b>${P.name} — ${P.sub}</b><span class="muted">قريبًا… الفخاخ هناك أوحش 😈</span></div>`;
    } else {
      const idx = LEVELS.map((l, i) => i).filter(i => LEVELS[i].part === tab);
      const pts = idx.map((_, k) => NODES[k % NODES.length]);
      const d = pts.map((p, k) => (k ? 'L' : 'M') + p[0] * 3 + ' ' + p[1] * 1.5).join(' ');
      $('#dvbody').innerHTML = `<div class="dvmap ${tab === 1 ? 'ds' : ''}"><svg viewBox="0 0 300 150" preserveAspectRatio="none"><path class="path" d="${d}"/></svg>${idx.map((i, k) => {
        const lk = i + 1 > prog.un, cl = prog.c[i], cur = !lk && !cl;
        return `<button class="dvn ${cl ? 'cl' : ''} ${cur ? 'cur' : ''}" data-i="${i}" style="left:${pts[k][0]}%;top:${pts[k][1]}%" ${lk ? 'disabled' : ''} aria-label="${esc(LEVELS[i].name)}">${lk ? '🔒' : k + 1}<small>${lk ? '' : cl ? '💀 ' + (prog.d[i] || 0) : LEVELS[i].name}</small></button>`;
      }).join('')}</div>
      <div class="dvhow"><span>◀ ▶ أو A / D للحركة</span><span>⬆ أو مسافة للقفز</span><span>R للإعادة</span></div>`;
      $('#dvbody').querySelectorAll('.dvn').forEach(b => b.onclick = () => start(+b.dataset.i));
    }
    const t = totalPts();
    $('#dvtot').textContent = (t ? 'نقاطك: ' + t + ' • ' : '') + (prog.td ? '💀 مجموع موتاتك: ' + prog.td : 'لسه ما موتّش… استنّى شوية 😈');
  }
  /* ---------- المسرح ---------- */
  function fit() {
    const cw = $('#dvcw'); if (!cw) return; const aw = cw.clientWidth, ah = cw.clientHeight; if (aw < 50 || ah < 50) return;
    const sc = Math.min(aw / W, ah / H), dpr = window.devicePixelRatio || 1, k = sc;
    cv.style.width = Math.floor(W * k) + 'px'; cv.style.height = Math.floor(H * k) + 'px';
  }
  const onRs = () => { if (!stg.hidden) fit(); };
  window.addEventListener('resize', onRs); window.addEventListener('orientationchange', () => setTimeout(onRs, 250));
  function stage(on) {
    stg.hidden = !on; mnu.hidden = on; document.body.style.overflow = on ? 'hidden' : '';
    const sx = document.getElementById('soloX'); if (sx) sx.style.display = on ? 'none' : '';
    try { if (on) GZFS.enter(); else GZFS.exit(); } catch {}
    if (on) requestAnimationFrame(() => { fit(); setTimeout(fit, 120); });
  }
  function start(i, keepDeaths) {
    li = i; L = LEVELS[i]; St = init(L); tab = L.part; TH = THEMES[L.part] || THEMES[0]; stg.style.background = TH.stg; cv.style.background = TH.skyA; pts = []; mode = 'play'; deadT = 0; doneFx = 0;
    if (!keepDeaths) { deaths = 0; }
    $('#dvnm').textContent = (i + 1) + '. ' + L.name; $('#dvd').textContent = deaths;
    stage(true); ov.hidden = true; shake = 0; acc = 0; last = performance.now();
    saySet(L.taunt, 2.6);
  }
  function saySet(t, sec) { say.textContent = t; say.classList.add('on'); sayT = sec; }
  const restart = () => { if (mode === 'play' || mode === 'dead') { start(li, true); } };

  /* ---------- الإدخال ---------- */
  const setK = () => { inp.l = (keys.ArrowLeft || keys.a || keys.A || btnS.l) ? 1 : 0; inp.r = (keys.ArrowRight || keys.d || keys.D || btnS.r) ? 1 : 0; inp.j = (keys.ArrowUp || keys.w || keys.W || keys[' '] || btnS.j) ? 1 : 0; };
  const btnS = { l: 0, r: 0, j: 0 };
  const kd = e => {
    if (stg.hidden) return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', ' '].includes(e.key)) e.preventDefault();
    if (e.key === 'r' || e.key === 'R') { restart(); return; }
    keys[e.key] = 1; setK();
  };
  const ku = e => { delete keys[e.key]; setK(); };
  document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
  const blur = () => { for (const k in keys) delete keys[k]; btnS.l = btnS.r = btnS.j = 0; setK(); };
  window.addEventListener('blur', blur);
  const btn = (id, k) => {
    const b = $(id);
    b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('dn'); btnS[k] = 1; setK(); });
    ['pointerup', 'pointercancel'].forEach(n => b.addEventListener(n, () => { b.classList.remove('dn'); btnS[k] = 0; setK(); }));
  };
  btn('#dvl', 'l'); btn('#dvr', 'r'); btn('#dvj', 'j');
  $('#dvrs').onclick = restart;
  $('#dvx').onclick = () => { blur(); menu(); };

  /* ---------- الموت والفوز ---------- */
  function burst(x, y, col, n, spd) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = (0.4 + Math.random()) * spd; pts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.8, l: 28 + Math.random() * 22, c: col }); } }
  function onDeath() {
    mode = 'dead'; deadT = 0; deaths++; prog = ld(); prog.td++; sv(prog); sessionDeaths++;
    $('#dvd').textContent = deaths; shake = 7; sfx('bad');
    burst(St.x + PW / 2, St.y + PH / 2, '#101a5c', 14, 2.6); burst(St.x + PW / 2, St.y + PH / 2, '#ff5a2a', 10, 2.2);
    saySet(TAUNT[(deaths * 7 + li * 3) % TAUNT.length], 1.4);
  }
  async function onWin() {
    mode = 'win'; blur(); sfx('win');
    for (let i = 0; i < 40; i++) pts.push({ x: St.door[0] + 6, y: St.door[1] + 8, vx: (Math.random() - .5) * 4, vy: -Math.random() * 3.5 - .6, l: 50 + Math.random() * 30, c: ['#ffd36b', '#ff5a2a', '#fff', '#7be0ff'][i % 4] });
    prog = ld(); const first = !prog.c[li], oldB = prog.d[li];
    prog.c[li] = 1; prog.d[li] = first ? deaths : Math.min(oldB == null ? deaths : oldB, deaths); prog.un = Math.max(prog.un, Math.min(LEVELS.length, li + 2)); sv(prog);
    const tot = totalPts(); let gain = 0;
    if (first) {
      gain = Math.min(110, 30 + li * 6);
      try { await finalize('dv' + Date.now(), { xp: gain, win: true, g: 'devil', sc: 'مرحلة ' + (li + 1) + ' • ' + deaths + ' موتة' }); } catch (e) { gain = 0; }
    }
    try { await best('devil', tot); } catch {}
    const next = li + 1 < LEVELS.length, nextPart = next && LEVELS[li + 1].part !== L.part;
    ov.hidden = false;
    ov.innerHTML = `<h3>${first ? '🎉 خلّصتها!' : '✅ خلّصتها تاني'}</h3><div style="color:#ffd9c0;font-size:14px">💀 موتات المرحلة: <b>${deaths}</b>${gain ? ' • ⭐ +' + gain + ' XP' : ''}</div>
      <div style="color:#ffb98a;font-size:13px">${deaths === 0 ? 'من غير ولا موتة؟ إنت مش بشر 🤯' : deaths < 4 ? 'كده كويس… الفخاخ لسه ما اتكلمتش 😏' : 'الصبر حلو، ولسه في غدر قدّامك'}</div>
      <div class="row">${next ? '<button class="btn gold" id="dvnx">' + (nextPart ? '🏜️ الجزء التاني — الصحرا' : '▶ المرحلة الجاية') + '</button>' : '<div style="color:#ffd36b;font-weight:700">خلّصت كل المراحل المتاحة 🔥<br>الجزء التالت قريبًا…</div>'}<button class="btn ghost" id="dvre">🔁 إعادة</button><button class="btn ghost" id="dvmn">🗺 الخريطة</button></div>`;
    const nx = $('#dvnx'); if (nx) nx.onclick = () => start(li + 1);
    $('#dvre').onclick = () => start(li); $('#dvmn').onclick = menu;
  }

  /* ---------- الرسم ---------- */
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const FL = []; for (let i = 0; i < 14; i++) FL.push({ x: i * 26 + ((i * 37) % 11), h: 30 + ((i * 53) % 34), w: 14 + ((i * 29) % 12), s: 0.5 + ((i * 17) % 10) / 20 });
  function drawBlock(x, y, w, h) { const b = TH.blk; R(x, y, w, h, b[0]); R(x, y, w, 2, b[1]); R(x, y + h - 2, w, 2, b[2]); for (let i = 0; i < w; i += TS) { R(x + i, y, 1, h, b[3]); } for (let j = 0; j < h; j += TS) R(x, y + j, w, 1, b[3]); }
  function drawSpike(x, y, d, a) {
    // x,y = مربع الشوكة؛ a = نسبة الظهور
    c.save(); c.beginPath(); c.rect(x, y, TS, TS); c.clip();
    const off = (1 - a) * 14; let cx = x, cy = y;
    if (d === 'u') cy += off; else if (d === 'd') cy -= off; else if (d === 'l') cx -= off; else cx += off;
    c.fillStyle = TH.spk[0]; c.beginPath();
    if (d === 'u') { c.moveTo(cx + 1, cy + 16); c.lineTo(cx + 8, cy + 5); c.lineTo(cx + 15, cy + 16); }
    else if (d === 'd') { c.moveTo(cx + 1, cy); c.lineTo(cx + 8, cy + 11); c.lineTo(cx + 15, cy); }
    else if (d === 'l') { c.moveTo(cx + 16, cy + 1); c.lineTo(cx + 5, cy + 8); c.lineTo(cx + 16, cy + 15); }
    else { c.moveTo(cx, cy + 1); c.lineTo(cx + 11, cy + 8); c.lineTo(cx, cy + 15); }
    c.closePath(); c.fill();
    c.fillStyle = TH.spk[1]; c.beginPath();
    if (d === 'u') { c.moveTo(cx + 4, cy + 14); c.lineTo(cx + 8, cy + 8); c.lineTo(cx + 8, cy + 14); }
    else if (d === 'd') { c.moveTo(cx + 4, cy + 2); c.lineTo(cx + 8, cy + 8); c.lineTo(cx + 8, cy + 2); }
    else if (d === 'l') { c.moveTo(cx + 14, cy + 4); c.lineTo(cx + 8, cy + 8); c.lineTo(cx + 14, cy + 8); }
    else { c.moveTo(cx + 2, cy + 4); c.lineTo(cx + 8, cy + 8); c.lineTo(cx + 2, cy + 8); }
    c.closePath(); c.fill(); c.restore();
  }
  function drawDoor(x, y, fake) {
    R(x, y + 1, 12, 15, '#5b0d05'); R(x + 1, y + 2, 10, 14, '#e9eef8'); R(x + 1, y + 2, 10, 2, '#fff'); R(x + 8, y + 9, 2, 2, '#c2330f'); R(x + 1, y + 12, 10, 4, '#cfd6e6');
    if (fake) R(x + 3, y + 5, 2, 2, '#c2330f');
  }
  function drawRock(cx, cy, t, r) {
    c.save(); c.translate(Math.round(cx), Math.round(cy)); c.rotate(-t * 0.12);
    c.fillStyle = '#5a4630'; c.beginPath(); c.arc(0, 0, r, 0, 6.283); c.fill();
    c.fillStyle = '#8c7452'; c.beginPath(); c.arc(-1, -1, r - 2.5, 0, 6.283); c.fill();
    c.fillStyle = '#a58b63'; c.beginPath(); c.arc(-3, -3, r * .4, 0, 6.283); c.fill();
    c.strokeStyle = '#4a3924'; c.lineWidth = 1; c.beginPath(); c.moveTo(-r * .6, 1); c.lineTo(0, -1); c.lineTo(r * .5, 3); c.moveTo(0, -1); c.lineTo(1, r * .6); c.stroke(); c.restore();
  }
  function drawScorpion(x, y, f, dir) {
    const e = dir > 0 ? 1 : -1, w = Math.floor(f / 6) % 2;
    x = Math.round(x); y = Math.round(y);
    R(x - 5, y - 1, 10, 4, '#7a1f10'); R(x - 4, y - 2, 8, 1, '#a8321a'); R(x - 4, y + 3, 1, 2 + w, '#3a0d06'); R(x - 1, y + 3, 1, 2 + (1 - w), '#3a0d06'); R(x + 2, y + 3, 1, 2 + w, '#3a0d06');
    R(x - e * 5, y - 3, 2, 2, '#a8321a'); R(x - e * 6, y - 5, 2, 3, '#7a1f10'); R(x - e * 4, y - 6, 3, 2, '#7a1f10'); R(x - e * 2, y - 6, 2, 2, '#ff4a2a');
    R(x + e * 5, y - 1, 3, 2, '#3a0d06'); R(x + e * 7, y - 2, 2, 1, '#3a0d06'); R(x + e * 3, y - 1, 1, 1, '#ffe08a');
  }
  function drawWind(z, t) {
    const x0 = z.z[0] * TS, x1 = z.z[2] * TS, y0 = z.z[1] * TS, y1 = z.z[3] * TS, d = z.f > 0 ? 1 : -1;
    c.fillStyle = 'rgba(255,255,255,.5)';
    for (let i = 0; i < 9; i++) {
      const w = x1 - x0, k = ((t * (1.6 + (i % 3) * .5) * d + i * 53) % w + w) % w, yy = y0 + ((i * 41) % (y1 - y0 - 6)) + 2;
      c.fillRect(Math.round(x0 + k), Math.round(yy), 9 + (i % 3) * 4, 1);
    }
  }
  function drawSaw(cx, cy, t) {
    c.save(); c.translate(Math.round(cx), Math.round(cy)); c.rotate(t * 0.45);
    c.fillStyle = '#3a1a14'; for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.beginPath(); c.moveTo(-3, -5); c.lineTo(0, -9); c.lineTo(3, -5); c.fill(); }
    c.fillStyle = '#c9ced9'; c.beginPath(); c.arc(0, 0, 6.5, 0, 6.283); c.fill();
    c.fillStyle = '#7a8296'; c.beginPath(); c.arc(0, 0, 3, 0, 6.283); c.fill(); c.fillStyle = '#e03a1e'; c.fillRect(-1, -1, 2, 2); c.restore();
  }
  function drawPlayer(S, t) {
    const x = Math.round(S.x), y = Math.round(S.y), mv = S.vx !== 0 || (inp.l || inp.r), air = Math.abs(S.vy) > .6 && !(St.coy > 0 && Math.abs(S.vy) < .9);
    const f = mv && !air ? (Math.floor(t / 5) % 2) : 0, e = S.face > 0 ? 1 : 0;
    R(x + 1, y, 8, 1, '#0a1040'); R(x, y + 1, 10, 7, '#16228a'); R(x + 1, y + 1, 8, 2, '#2b3bc4');
    R(x + 2, y + 3, 6, 4, '#04060f'); R(e ? x + 5 : x + 2, y + 4, 2, 2, '#fff'); R(e ? x + 3 : x + 4, y + 4, 2, 2, '#bfe7ff');
    R(x + 1, y + 8, 8, 4, '#16228a'); R(x + 1, y + 8, 8, 1, '#2b3bc4'); R(x, y + 9, 1, 3, '#0a1040'); R(x + 9, y + 9, 1, 3, '#0a1040');
    if (air) { R(x + 1, y + 12, 3, 2, '#0a1040'); R(x + 6, y + 12, 3, 2, '#0a1040'); }
    else if (f) { R(x + 1, y + 12, 3, 2, '#0a1040'); R(x + 6, y + 11, 3, 1, '#0a1040'); } else { R(x + 1, y + 11, 3, 1, '#0a1040'); R(x + 6, y + 12, 3, 2, '#0a1040'); }
    if (S.rv > 0) { R(x + 3, y - 5, 4, 1, '#d36bff'); R(x + 4, y - 4, 2, 1, '#d36bff'); R(x + 5, y - 3, 1, 1, '#d36bff'); }
  }
  function draw() {
    const t = tick, P = parse(L);
    if (TH.id === 'desert') {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, TH.skyA); g.addColorStop(1, TH.skyB); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#fff4c9'; c.beginPath(); c.arc(262, 36, 17, 0, 6.283); c.fill(); c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(262, 36, 12, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(190,120,50,.35)'; c.beginPath(); c.moveTo(0, 120); for (let x = 0; x <= W; x += 8) c.lineTo(x, 104 + Math.sin(x * .03) * 12 + Math.sin(x * .011 + 1) * 8); c.lineTo(W, 150); c.lineTo(0, 150); c.fill();
      c.fillStyle = 'rgba(160,96,36,.4)'; c.beginPath(); c.moveTo(0, 150); for (let x = 0; x <= W; x += 8) c.lineTo(x, 122 + Math.sin(x * .02 + 2) * 14); c.lineTo(W, 160); c.lineTo(0, 160); c.fill();
      c.fillStyle = 'rgba(120,70,20,.35)'; c.beginPath(); c.moveTo(214, 126); c.lineTo(244, 90); c.lineTo(274, 126); c.fill();
      c.fillStyle = 'rgba(255,240,200,.6)'; for (let i = 0; i < 16; i++) c.fillRect(Math.round(((t * (.6 + (i % 4) * .25) + i * 71) % (W + 20)) - 10), 20 + (i * 37) % 150, 2, 1);
    } else {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f08a2e'); g.addColorStop(1, '#dd5a1e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (const f of FL) { const hh = f.h + Math.sin(t * 0.04 * f.s + f.x) * 4; c.fillStyle = 'rgba(160,32,8,.28)'; c.beginPath(); c.moveTo(f.x, 112); c.quadraticCurveTo(f.x + f.w * .2, 112 - hh * .6, f.x + f.w * .5, 112 - hh); c.quadraticCurveTo(f.x + f.w * .8, 112 - hh * .5, f.x + f.w, 112); c.fill(); }
    }
    const sx = shake > 0 ? (Math.random() - .5) * shake : 0, sy = shake > 0 ? (Math.random() - .5) * shake : 0;
    c.save(); c.translate(Math.round(sx), Math.round(sy));
    // مربعات الأرض (من غير اللي اتشال بفخ)
    const crum = St.tr.filter(q => q.k === 'crumble');
    for (let r = 0; r < GH; r++) for (let q = 0; q < GW; q++) {
      const ch = L.map[r][q];
      if (ch === '#' || ch === 'x') { if (ch === '#' && crum.some(z => q >= z.x && q < z.x + z.w && r >= z.y && r < z.y + z.h)) continue; drawBlock(q * TS, r * TS, TS, TS); }
      else if (ch === '^') drawSpike(q * TS, r * TS, 'u', 1); else if (ch === 'v') drawSpike(q * TS, r * TS, 'd', 1);
      else if (ch === '<') drawSpike(q * TS, r * TS, 'l', 1); else if (ch === '>') drawSpike(q * TS, r * TS, 'r', 1);
      else if (ch === '~') {
        const y0 = r * TS, above = r > 0 && L.map[r - 1][q] === '~';
        R(q * TS, y0, TS, TS, TH.lv[0]); if (!above) { const w = Math.round(Math.sin(t * .1 + q * 1.3) * 1.5); R(q * TS, y0 + 3 + w, TS, 2, TH.lv[1]); R(q * TS, y0, TS, 3 + w, TH.lv[2]); }
        R(q * TS + ((t * .3 + r * 5) % 14), y0 + 8 + (q % 3) * 2, 2, 2, TH.lv[3]);
      }
    }
    // فخاخ
    for (const z of St.tr) {
      if (z.k === 'crumble' && z.st < 2) { const sh = z.st === 1 ? (Math.random() - .5) * 2 : 0; for (let a = 0; a < z.w; a++) for (let b = 0; b < z.h; b++) drawBlock(Math.round((z.x + a) * TS + sh), (z.y + b) * TS, TS, TS); }
      if (z.k === 'drop' && z.py < H + 30) { for (let a = 0; a < z.w; a++) for (let b = 0; b < z.h; b++) drawBlock(z.px + a * TS, Math.round(z.py + b * TS), TS, TS); if (z.st === 1) R(z.px + 4, Math.round(z.py) - 6, 2, 5, 'rgba(255,255,255,.35)'); }
      if (z.k === 'wall' && z.hcur > 0) { for (let b = 0; b < z.h; b++) { const yy = (z.y + z.h) * TS - z.hcur + b * TS; if (yy < (z.y + z.h) * TS) drawBlock(z.x * TS, yy, z.w * TS, TS); } }
      if (z.k === 'appear' && z.st) for (let a = 0; a < z.w; a++) for (let b = 0; b < z.h; b++) drawBlock((z.x + a) * TS, (z.y + b) * TS, TS, TS);
      if (z.k === 'spike' && z.a > 0) drawSpike(z.x * TS, z.y * TS, z.d, z.a);
      if (z.k === 'spring') { const p = z.t > 0 ? 3 : 0; R(z.x * TS + 2, z.y * TS + 12 + p, 12, 4 - p, '#ffd36b'); R(z.x * TS + 5, z.y * TS + 8 + p, 6, 4, '#8d8d99'); R(z.x * TS + 2, z.y * TS + 6 + p, 12, 3, '#e03a1e'); }
      if (z.k === 'fakedoor') drawDoor(z.x * TS + 2, z.y * TS, 1);
      if (z.k === 'saw' && z.go && !z.done) { if (z.rock) drawRock(z.sx, z.y * TS, t, z.r || 9); else drawSaw(z.sx, z.y * TS, t); }
      if (z.k === 'patrol') { const px = patX(z, St.f); drawScorpion(px, z.y * TS, St.f, patX(z, St.f + 1) - px); }
      if (z.k === 'wind') drawWind(z, t);
    }
    drawDoor(St.door[0], St.door[1], 0);
    if (mode !== 'dead') drawPlayer(St, t);
    for (const p of pts) { c.globalAlpha = Math.max(0, Math.min(1, p.l / 20)); R(p.x, p.y, 2, 2, p.c); }
    c.globalAlpha = 1; c.restore();
  }

  /* ---------- الحلقة ---------- */
  function loop(ts) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(100, ts - last); last = ts; if (stg.hidden || !St) return;
    acc += dt;
    while (acc >= 1000 / 60) {
      acc -= 1000 / 60; tick++;
      if (mode === 'play') {
        const j0 = St.dead;
        step(St, L, inp);
        if (St.dead && !j0) onDeath();
        else if (St.win) onWin();
        if (mode === 'play' && St.vx && St.coy > 3 && tick % 6 === 0) pts.push({ x: St.x + 5, y: St.y + 13, vx: -St.face * .3, vy: -.2, l: 12, c: 'rgba(255,230,190,.8)' });
      } else if (mode === 'dead') { deadT++; if (deadT > 42) { start(li, true); } }
      for (const p of pts) { p.x += p.vx; p.y += p.vy; p.vy += .06; p.l--; } pts = pts.filter(p => p.l > 0);
      if (shake > 0) shake = Math.max(0, shake - .5);
      if (sayT > 0) { sayT -= 1 / 60; if (sayT <= 0) say.classList.remove('on'); }
    }
    draw();
  }
  const onVis = () => { if (document.hidden) blur(); };
  document.addEventListener('visibilitychange', onVis);
  menu();
  raf = requestAnimationFrame(loop);
  if (window.__GZRT) window.__GZRT.api = { start, get: () => ({ St, L, mode, deaths, li, prog }), inp, menu, step: n => { for (let i = 0; i < n; i++) step(St, L, inp); } };
  listen(() => { cancelAnimationFrame(raf); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('resize', onRs); window.removeEventListener('blur', blur); stg.remove(); document.body.style.overflow = ''; });
}
return { play: playDevil };
}
