/* الأفاتار المخصص — اختيار صورة من الجهاز (حتى 5MB) + قص مربّع بمحرّر بصري + رفع عبر الـWorker.
   بيتحمّل عند الطلب بس. ctx: {S, $, esc, toast, post(path,body), gzConfirm, onDone(avatarValue), AVH} */
export const MAX_BYTES = 5 * 1024 * 1024, OUT = 320, MAX_OUT = 140 * 1024;

const CSS = `
.cu-box{display:flex;flex-direction:column;gap:10px;align-items:stretch}
.cu-drop{border:2px dashed #5b49c9;border-radius:16px;padding:26px 12px;text-align:center;background:#0d0a28;cursor:pointer;transition:.15s}
.cu-drop:hover,.cu-drop.on{border-color:#ffd24a;background:#161040}
.cu-drop b{display:block;font-size:17px;margin-bottom:4px}
.cu-stage{position:relative;margin:0 auto;touch-action:none;user-select:none;-webkit-user-select:none;background:#05030c;border-radius:12px;overflow:hidden;line-height:0}
.cu-stage canvas{display:block}
.cu-crop{position:absolute;box-shadow:0 0 0 9999px rgba(5,3,12,.68);border:2px solid #ffd24a;cursor:move;touch-action:none}
.cu-crop::before{content:"";position:absolute;inset:0;border-radius:50%;border:1px dashed #fff9;pointer-events:none}
.cu-h{position:absolute;width:26px;height:26px;background:#ffd24a;border:3px solid #05030c;border-radius:50%;touch-action:none}
.cu-h.se{right:-3px;bottom:-3px;cursor:nwse-resize}.cu-h.nw{left:-3px;top:-3px;cursor:nwse-resize}
.cu-h.ne{right:-3px;top:-3px;cursor:nesw-resize}.cu-h.sw{left:-3px;bottom:-3px;cursor:nesw-resize}
.cu-prev{display:flex;gap:14px;align-items:center;justify-content:center}
.cu-prev canvas{border-radius:50%;background:#111838;width:64px;height:64px;box-shadow:0 0 0 2px #3a2a5a}
.cu-prev canvas.sq{border-radius:14px}
.cu-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.cu-sz{width:100%;accent-color:#ffd24a}
.cu-note{font-size:12.5px;color:#9aa4ff;text-align:center;line-height:1.7}
.cu-err{background:#3a1020;border:1px solid #ff4d6d;color:#ffb3c1;border-radius:10px;padding:8px 10px;font-size:13px;text-align:center}
`;

function injectCss() {
  if (document.getElementById('cucss')) return;
  const s = document.createElement('style'); s.id = 'cucss'; s.textContent = CSS; document.head.appendChild(s);
}

const fmtMB = n => (n / 1048576).toFixed(1) + 'MB';

/* ---------- قراءة الصورة ---------- */
async function readImage(file) {
  if (!file) throw new Error('no-file');
  if (file.size > MAX_BYTES) throw new Error('big:' + fmtMB(file.size));
  if (!/^image\//.test(file.type || '') && !/\.(png|jpe?g|webp|gif|bmp|avif|heic|heif)$/i.test(file.name || '')) throw new Error('type');
  try {
    if (window.createImageBitmap) return await createImageBitmap(file);
  } catch { /* بنجرّب الطريقة التانية */ }
  const url = URL.createObjectURL(file);
  try {
    return await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('decode')); i.src = url; });
  } finally { setTimeout(() => URL.revokeObjectURL(url), 4000); }
}

/* ---------- تصدير المقصوص: مربّع OUT×OUT، webp بجودة تتنزّل لحد ما يدخل في الحجم المسموح ---------- */
export async function exportCrop(img, sx, sy, sw) {
  const c = document.createElement('canvas'), size = Math.min(OUT, Math.max(64, Math.round(sw)));
  c.width = c.height = size;
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  g.drawImage(img, sx, sy, sw, sw, 0, 0, size, size);
  const tryType = async (type, q) => new Promise(r => c.toBlob(b => r(b), type, q));
  for (const q of [0.88, 0.8, 0.7, 0.6, 0.5, 0.4]) {
    const b = await tryType('image/webp', q);
    if (b && b.type === 'image/webp' && b.size <= MAX_OUT) return b;
  }
  const j = await tryType('image/jpeg', 0.8);                 /* متصفح مبيدعمش webp: jpeg */
  if (j && j.size <= MAX_OUT) return j;
  throw new Error('toolarge');
}
const blobToDataUrl = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(new Error('read')); r.readAsDataURL(b); });

const ERR = {
  type: 'الملف ده مش صورة مدعومة — اختار JPG أو PNG أو WebP',
  decode: 'معرفتش أفتح الصورة دي — جرّب صورة تانية',
  toolarge: 'الصورة بعد القص لسه تقيلة — جرّب صورة أبسط',
  notowned: 'لازم تشتري «أفاتار مخصص» من المتجر الأول',
  slow: 'استنى ثواني قبل ما ترفع تاني',
  banned: 'حسابك موقوف',
  img: 'الصورة مش مقبولة — جرّب صورة تانية',
  auth: 'سجّل دخولك الأول',
};
const errText = e => {
  const m = String(e && e.message || e);
  if (m.startsWith('big:')) return 'حجم الملف ' + m.slice(4) + ' — الحد الأقصى 5MB';
  return ERR[m] || ERR[e && e.error] || 'حصلت مشكلة — جرّب تاني';
};

/* ---------- النافذة ---------- */
let CTX = null, ST = null;

export function open(ctx) {
  CTX = ctx; injectCss();
  const {S, $, esc} = ctx;
  const cur = S.profile && S.profile.cuAv;
  $('#modal').innerHTML = `<div class="modal" data-a="closeauth"><div class="card am" id="cum"><button class="x" data-a="closeauth">✕</button>
    <h3 style="margin:0 0 8px">📷 أفاتار مخصص</h3>
    <div class="cu-box" id="cub">
      ${cur ? `<div class="cu-prev"><span class="av2" style="width:72px;height:72px">${ctx.AVH(cur)}</span><div class="cu-note" style="text-align:start">صورتك الحالية<br>ارفع صورة جديدة تستبدلها</div></div>` : ''}
      <label class="cu-drop" id="cudrop"><input type="file" id="cufile" accept="image/*" hidden><b>📁 اختار صورة من جهازك</b><span class="muted">أو اسحبها هنا • حتى 5MB</span></label>
      <div class="cu-note">بعد الاختيار هتحدّد المربّع اللي عايزه من الصورة، والباقي بيتقص.<br>⚠️ الصور المخالفة للآداب بتتحذف ويتم حظر الحساب.</div>
      ${cur ? `<div class="cu-row"><button class="btn sm ghost" data-a="cuwear">🎭 البس صورتي</button><button class="btn sm ghost" data-a="curemove">🗑 احذف صورتي</button></div>` : ''}
    </div></div></div>`;
  const inp = $('#cufile'), drop = $('#cudrop');
  inp.addEventListener('change', () => pick(inp.files && inp.files[0]));
  ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('on'); }));
  ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('on'); }));
  drop.addEventListener('drop', e => pick(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]));
}

function showErr(msg) {
  const {$} = CTX, b = $('#cub'); if (!b) return;
  let e = b.querySelector('.cu-err'); if (!e) { e = document.createElement('div'); e.className = 'cu-err'; b.prepend(e); }
  e.textContent = msg;
}

async function pick(file) {
  if (!file) return;
  try {
    const img = await readImage(file);
    crop(img);
  } catch (e) { showErr(errText(e)); }
}

/* ---------- محرّر القص ---------- */
function crop(img) {
  const {$, esc} = CTX, W = img.width || img.naturalWidth, H = img.height || img.naturalHeight;
  if (!W || !H || Math.min(W, H) < 48) return showErr('الصورة صغيرة قوي — اختار صورة أكبر');
  const maxW = Math.min(340, (document.querySelector('#cum') || document.body).clientWidth - 40 || 320), maxH = 340;
  const k = Math.min(maxW / W, maxH / H, 1), dw = Math.round(W * k), dh = Math.round(H * k);
  const side0 = Math.min(dw, dh);
  ST = {img, W, H, k, dw, dh, x: Math.round((dw - side0) / 2), y: Math.round((dh - side0) / 2), s: side0, busy: false};
  $('#cub').innerHTML = `
    <div class="cu-note">اسحب المربّع عشان تحرّكه، واسحب النقط في الأركان أو استخدم الشريط عشان تكبّره وتصغّره</div>
    <div class="cu-stage" id="custage" style="width:${dw}px;height:${dh}px"><canvas id="cucv" width="${dw}" height="${dh}"></canvas>
      <div class="cu-crop" id="cucr"><i class="cu-h nw" data-h="nw"></i><i class="cu-h ne" data-h="ne"></i><i class="cu-h sw" data-h="sw"></i><i class="cu-h se" data-h="se"></i></div></div>
    <input class="cu-sz" id="cusz" type="range" min="48" max="${side0}" value="${side0}" aria-label="حجم القص">
    <div class="cu-prev"><canvas id="cup1" width="128" height="128"></canvas><canvas id="cup2" class="sq" width="128" height="128"></canvas></div>
    <div class="cu-row"><button class="btn gold" id="cusave" data-a="cusave">✅ استخدم الصورة</button><button class="btn ghost" data-a="cuagain">↩ صورة تانية</button></div>`;
  const cv = $('#cucv'); cv.getContext('2d').drawImage(img, 0, 0, dw, dh);
  const minS = Math.max(24, Math.round(48 * k));
  $('#cusz').min = minS; $('#cusz').value = ST.s;
  const apply = () => {
    const c = $('#cucr'); if (!c) return;
    ST.s = Math.max(minS, Math.min(ST.s, side0)); ST.x = Math.max(0, Math.min(ST.x, dw - ST.s)); ST.y = Math.max(0, Math.min(ST.y, dh - ST.s));
    c.style.cssText = `left:${ST.x}px;top:${ST.y}px;width:${ST.s}px;height:${ST.s}px`;
    $('#cusz').value = ST.s;
    for (const id of ['cup1', 'cup2']) {
      const p = $('#' + id); if (!p) continue;
      p.getContext('2d').drawImage(img, ST.x / k, ST.y / k, ST.s / k, ST.s / k, 0, 0, 128, 128);
    }
  };
  ST.apply = apply; apply();
  const stage = $('#custage'), crp = $('#cucr');
  let drag = null;
  const pt = e => { const r = stage.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; };
  crp.addEventListener('pointerdown', e => {
    e.preventDefault(); crp.setPointerCapture(e.pointerId);
    const p = pt(e), h = e.target.dataset && e.target.dataset.h;
    drag = h ? {m: 'rs', h, ax: h.includes('w') ? ST.x + ST.s : ST.x, ay: h.includes('n') ? ST.y + ST.s : ST.y}
             : {m: 'mv', dx: p.x - ST.x, dy: p.y - ST.y};
  });
  crp.addEventListener('pointermove', e => {
    if (!drag) return; const p = pt(e);
    if (drag.m === 'mv') { ST.x = p.x - drag.dx; ST.y = p.y - drag.dy; }
    else {
      /* تكبير/تصغير مربّع من الركن المقابل (الركن المثبّت = ax,ay) */
      const dx = Math.abs(p.x - drag.ax), dy = Math.abs(p.y - drag.ay);
      let s = Math.max(dx, dy); s = Math.max(minS, Math.min(s, side0));
      const left = drag.h.includes('w') ? drag.ax - s : drag.ax, top = drag.h.includes('n') ? drag.ay - s : drag.ay;
      ST.s = s; ST.x = Math.max(0, Math.min(left, dw - s)); ST.y = Math.max(0, Math.min(top, dh - s));
    }
    apply();
  });
  const end = () => { drag = null; };
  crp.addEventListener('pointerup', end); crp.addEventListener('pointercancel', end);
  $('#cusz').addEventListener('input', e => {
    const old = ST.s, n = +e.target.value, cx = ST.x + old / 2, cy = ST.y + old / 2;
    ST.s = n; ST.x = cx - n / 2; ST.y = cy - n / 2; apply();
  });
  stage.addEventListener('wheel', e => { e.preventDefault(); const cx = ST.x + ST.s / 2, cy = ST.y + ST.s / 2; ST.s += e.deltaY < 0 ? 12 : -12; ST.s = Math.max(minS, Math.min(ST.s, side0)); ST.x = cx - ST.s / 2; ST.y = cy - ST.s / 2; apply(); }, {passive: false});
}

/* ---------- أوامر النافذة (بتتسجّل في ACT من index.html) ---------- */
export const actions = {
  cuagain() { if (CTX) open(CTX); },
  async cusave(el) {
    if (!ST || ST.busy || !CTX) return;
    const {toast, post, S} = CTX; ST.busy = true; el.disabled = true; el.textContent = '⏳ بيرفع…';
    try {
      const blob = await exportCrop(ST.img, ST.x / ST.k, ST.y / ST.k, ST.s / ST.k);
      const r = await post('/cavatar', {op: 'put', img: await blobToDataUrl(blob)});
      if (!r || !r.ok) throw r || new Error('fail');
      S.profile.cuAv = r.avatar;
      await CTX.wear(r.avatar);
      CTX.$('#modal').innerHTML = ''; toast('🎉 صورتك بقت أفاتارك', 'ok');
    } catch (e) {
      console.error('cusave', e); ST.busy = false;
      const b = CTX.$('#cusave'); if (b) { b.disabled = false; b.textContent = '✅ استخدم الصورة'; }
      toast(errText(e), 'bad');
    }
  },
  async cuwear() { if (!CTX) return; try { await CTX.wear(CTX.S.profile.cuAv); CTX.$('#modal').innerHTML = ''; CTX.toast('اتحدّثت ✅', 'ok'); } catch { CTX.toast('معرفتش ألبسها — جرّب تاني', 'bad'); } },
  async curemove() {
    if (!CTX) return;
    if (!await CTX.gzConfirm('تحذف صورتك المخصصة؟ (الأفاتار المخصص يفضل ملكك وتقدر ترفع غيرها)', {icon: '🗑', ok: 'احذف'})) return;
    try { const r = await CTX.post('/cavatar', {op: 'del'}); if (!r || !r.ok) throw r; CTX.S.profile.cuAv = ''; if (String(CTX.S.profile.avatar || '').startsWith('img:cu/')) CTX.S.profile.avatar = '😎'; CTX.onDone(); CTX.$('#modal').innerHTML = ''; CTX.toast('اتحذفت', 'ok'); }
    catch (e) { CTX.toast(errText(e), 'bad'); }
  },
};
