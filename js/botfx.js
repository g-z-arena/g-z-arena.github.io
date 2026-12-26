/* عناصر تجميلية لروبوت «المخادع الأفضل» — قبعات وآثار حركة.
   كلها بتترسم بالكود على الكانفس (مفيش صور)، والمصدر الوحيد للتعريفات هو BOT_ITEMS:
   - index.html بيزرعها في المتجر (type: 'hat' / 'trl') وبيعرضها في المعاينة.
   - impostor.js بيرسمها فوق الروبوت في اللوبي واللعبة.
   الوحدة = بيكسل من سبرايت الروبوت (32×32). مركز الرأس الأفقي x=16، وقمة الرأس y≈4. */

export const BOT_ITEMS = [
  {id: 'rh_cap', type: 'hat', name: 'كاب رياضي', price: 50, rarity: 'common', c1: '#3a7bff', c2: '#ffffff', fx: 'cap', ord: 400},
  {id: 'rh_party', type: 'hat', name: 'قبعة الحفلة', price: 70, rarity: 'common', c1: '#ff4fa0', c2: '#ffd24a', fx: 'party', ord: 401},
  {id: 'rh_ears', type: 'hat', name: 'أذنان أرنب', price: 90, rarity: 'rare', c1: '#ffffff', c2: '#ffb3d1', fx: 'ears', ord: 402},
  {id: 'rh_phones', type: 'hat', name: 'سماعات جيمنج', price: 110, rarity: 'rare', c1: '#2b2f4a', c2: '#ff4fa0', fx: 'phones', ord: 403},
  {id: 'rh_horns', type: 'hat', name: 'قرون الشيطان', price: 140, rarity: 'rare', c1: '#ff2a3d', c2: '#7a0f1c', fx: 'horns', ord: 404},
  {id: 'rh_dish', type: 'hat', name: 'طبق الأقمار', price: 160, rarity: 'rare', c1: '#c9d2ff', c2: '#2ee59d', fx: 'dish', ord: 405},
  {id: 'rh_tophat', type: 'hat', name: 'قبعة الأناقة', price: 200, rarity: 'epic', c1: '#1a1a22', c2: '#ffb400', fx: 'tophat', ord: 406},
  {id: 'rh_wizard', type: 'hat', name: 'قبعة الساحر', price: 260, rarity: 'epic', c1: '#5a2cff', c2: '#ffd24a', fx: 'wizard', ord: 407},
  {id: 'rh_halo', type: 'hat', name: 'هالة الملاك', price: 320, rarity: 'epic', c1: '#ffe27a', c2: '#ffffff', fx: 'halo', ord: 408},
  {id: 'rh_crown', type: 'hat', name: 'تاج الملوك', price: 420, rarity: 'legend', c1: '#ffd24a', c2: '#ff3d6a', fx: 'crown', ord: 409},
  {id: 'rt_sparkle', type: 'trl', name: 'أثر اللمعان', price: 90, rarity: 'rare', c1: '#fff6a8', c2: '#7ab8ff', fx: 'sparkle', ord: 410},
  {id: 'rt_bubbles', type: 'trl', name: 'أثر الفقاعات', price: 100, rarity: 'rare', c1: '#9be7ff', c2: '#ffffff', fx: 'bubbles', ord: 411},
  {id: 'rt_hearts', type: 'trl', name: 'أثر القلوب', price: 150, rarity: 'rare', c1: '#ff5c8a', c2: '#ff9ac4', fx: 'hearts', ord: 412},
  {id: 'rt_stars', type: 'trl', name: 'أثر النجوم', price: 220, rarity: 'epic', c1: '#ffd24a', c2: '#ffffff', fx: 'stars', ord: 413},
  {id: 'rt_fire', type: 'trl', name: 'أثر النار', price: 300, rarity: 'epic', c1: '#ff9a1a', c2: '#ff2a00', fx: 'fire', ord: 414},
  {id: 'rt_rainbow', type: 'trl', name: 'أثر قوس قزح', price: 380, rarity: 'legend', c1: '#ffffff', c2: '#ffffff', fx: 'rainbow', ord: 415},
];
export const BOT_BY_ID = Object.fromEntries(BOT_ITEMS.map(x => [x.id, x]));
export const isBotId = id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(BOT_BY_ID, id);

/* ---------- القبعات ---------- */
/* x,y = منتصف قمة الرأس بالبكسل على الكانفس، z = حجم بيكسل السبرايت، t = وقت بالمللي ثانية */
export function drawHat(g, fx, x, y, z, t, c1, c2) {
  const R = (a, b, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x + a * z), Math.round(y + b * z), Math.ceil(w * z), Math.ceil(h * z)); };
  g.save();
  switch (fx) {
    case 'cap':
      R(-8, -4, 16, 4, c1); R(-6, -6, 12, 2, c1); R(-1, -7, 2, 1, c2); R(3, -1, 11, 2, c2); R(-8, -1, 16, 1, '#0004'); break;
    case 'party':
      R(-5, -3, 10, 3, c1); R(-4, -6, 8, 3, c2); R(-3, -9, 6, 3, c1); R(-2, -12, 4, 3, c2); R(-1, -14, 2, 2, c1);
      R(-5, -1, 10, 1, c2); break;
    case 'ears': {
      const w = Math.sin(t / 380) * .6;
      R(-7, -13 + w, 4, 11, c1); R(3, -13 - w, 4, 11, c1); R(-6, -11 + w, 2, 7, c2); R(4, -11 - w, 2, 7, c2); break; }
    case 'phones':
      R(-12, -2, 24, 2, c1); R(-13, 0, 2, 6, c1); R(11, 0, 2, 6, c1);
      R(-14, 3, 4, 8, c2); R(10, 3, 4, 8, c2); R(-14, 3, 4, 2, '#fff6'); R(10, 3, 4, 2, '#fff6'); break;
    case 'horns':
      R(-9, -3, 3, 3, c1); R(-11, -6, 3, 3, c1); R(-12, -9, 2, 3, c1); R(-11, -9, 1, 1, c2);
      R(6, -3, 3, 3, c1); R(8, -6, 3, 3, c1); R(10, -9, 2, 3, c1); R(10, -9, 1, 1, c2); break;
    case 'dish':
      R(-1, -6, 2, 6, c1); R(-6, -9, 12, 2, c1); R(-5, -7, 10, 1, c1); R(-4, -10, 3, 1, c1); R(2, -10, 3, 1, c1);
      R(-1, -12, 2, 2, ((t / 350) | 0) % 2 ? c2 : '#ffffff55'); break;
    case 'tophat':
      R(-10, -2, 20, 2, c1); R(-6, -11, 12, 9, c1); R(-6, -5, 12, 2, c2); R(-5, -10, 1, 7, '#fff2'); break;
    case 'wizard': {
      R(-9, -2, 18, 2, c1); R(-7, -5, 14, 3, c1); R(-5, -8, 10, 3, c1); R(-3, -11, 7, 3, c1); R(-1, -14, 4, 3, c1); R(1, -16, 2, 2, c1);
      R(-7, -4, 14, 1, c2); R(-1, -9, 2, 2, c2); break; }
    case 'halo': {
      const bob = Math.sin(t / 420) * .8 * z, cy = y - 8 * z + bob;
      g.shadowColor = c1; g.shadowBlur = 8 * z; g.strokeStyle = c1; g.lineWidth = 1.8 * z;
      g.beginPath(); g.ellipse(x, cy, 8 * z, 2.4 * z, 0, 0, Math.PI * 2); g.stroke();
      g.shadowBlur = 0; g.strokeStyle = c2; g.lineWidth = .6 * z; g.beginPath(); g.ellipse(x, cy - .5 * z, 8 * z, 2.2 * z, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); break; }
    case 'crown':
      R(-8, -4, 16, 4, c1); R(-8, -8, 3, 4, c1); R(-2, -10, 4, 6, c1); R(5, -8, 3, 4, c1);
      R(-8, -1, 16, 1, '#0003'); R(-1, -3, 2, 2, c2); R(-7, -7, 1, 1, c2); R(6, -7, 1, 1, c2);
      if (((t / 500) | 0) % 3 === 0) R(-1, -11, 2, 1, '#ffffffcc'); break;
  }
  g.restore();
}

/* ارتفاع القبعة فوق قمة الرأس (بالبيكسل) — عشان اسم اللاعب يتشال فوقها */
const HAT_H = {cap: 7, party: 14, ears: 13, phones: 2, horns: 9, dish: 12, tophat: 11, wizard: 16, halo: 11, crown: 11};
export const hatH = fx => HAT_H[fx] || 0;

/* ---------- آثار الحركة ---------- */
const LIFE = {sparkle: 650, bubbles: 950, hearts: 900, stars: 800, fire: 520, rainbow: 520};
/* بيضيف جسيمة جديدة (كل 70ms على الأكتر) عند قدم الروبوت لما بيتحرك. x,y بإحداثيات العالم */
export function trailPush(store, x, y, now) {
  const l = store[store.length - 1];
  if (l && now - l.t < 70) return;
  store.push({x: x + (Math.random() - .5) * 7, y: y - 1 + (Math.random() - .5) * 3, t: now, s: Math.random()});
  if (store.length > 16) store.shift();
}
/* S(x,y) بيحوّل إحداثيات العالم لشاشة. z = حجم البيكسل. */
export function trailDraw(g, store, fx, c1, c2, S, z, now) {
  const life = LIFE[fx] || 700;
  while (store.length && now - store[0].t >= life) store.shift();
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const p of store) {
    const a = (now - p.t) / life; if (a < 0 || a >= 1) continue;
    let [sx, sy] = S(p.x, p.y);
    g.globalAlpha = Math.max(0, 1 - a * a);
    switch (fx) {
      case 'sparkle': {
        const k = (2.0 * (1 - a) + .8) * z, col = p.s > .5 ? c1 : c2; sy -= a * 7 * z; g.fillStyle = col;
        g.fillRect(sx - k / 2, sy - k * 1.5, k, k * 3); g.fillRect(sx - k * 1.5, sy - k / 2, k * 3, k); break; }
      case 'fire': {
        const k = (3.6 * (1 - a) + .8) * z; sy -= a * 9 * z; sx += Math.sin(p.s * 6 + a * 5) * 2 * z;
        g.fillStyle = a < .45 ? c1 : c2; g.fillRect(sx - k / 2, sy - k / 2, k, k); break; }
      case 'hearts':
        sy -= a * 10 * z; sx += Math.sin(p.s * 6 + a * 4) * 2.5 * z; g.fillStyle = p.s > .5 ? c1 : c2; g.font = `${Math.max(8, 5.5 * z)}px sans-serif`; g.fillText('♥', sx, sy); break;
      case 'bubbles': {
        const r = (1 + p.s * 1.6) * z * (.55 + a * .6); sy -= a * 11 * z; sx += Math.sin(p.s * 7 + a * 6) * 2 * z;
        g.strokeStyle = c1; g.lineWidth = Math.max(1, .55 * z); g.beginPath(); g.arc(sx, sy, r, 0, 6.3); g.stroke();
        g.fillStyle = c2; g.globalAlpha *= .6; g.fillRect(sx - r * .45, sy - r * .5, Math.max(1, z * .6), Math.max(1, z * .6)); break; }
      case 'stars':
        sy -= a * 7 * z; sx += Math.sin(p.s * 6) * 3 * z; g.fillStyle = p.s > .5 ? c1 : c2; g.font = `${Math.max(9, 5.5 * z)}px sans-serif`; g.fillText('★', sx, sy); break;
      case 'rainbow': {
        const k = 3.4 * z; g.fillStyle = `hsl(${(now / 3 + p.s * 90) % 360} 95% 60%)`; g.fillRect(sx - k / 2, sy - k / 2, k, k); break; }
    }
  }
  g.restore();
}

/* ---------- معاينة للمتجر (صورة PNG مولّدة من نفس الكود) ---------- */
const PVC = {};
export function botPv(x, big) {
  const key = x.id + (big ? 'b' : 's');
  if (PVC[key]) return PVC[key];
  const it = BOT_BY_ID[x.id] || x, z = big ? 4 : 2, W = 32 * z, H = 46 * z;
  let url = '';
  try {
    const cv = document.createElement('canvas'); cv.width = W + (it.type === 'trl' ? 12 * z : 0); cv.height = H;
    const g = cv.getContext('2d'), ox = it.type === 'trl' ? 12 * z : 0;
    g.imageSmoothingEnabled = false;
    const R = (a, b, w, h, col) => { g.fillStyle = col; g.fillRect(ox + a * z, 12 * z + b * z, w * z, h * z); };
    /* روبوت بسيط بنفس تناسب السبرايت (الرأس 26 عرض، قمته y=3) */
    R(13, 0, 5, 3, '#9aa6ff'); R(3, 3, 26, 11, '#8fa3ff'); R(5, 5, 22, 7, '#aab8ff'); R(8, 6, 16, 5, '#0b1030'); R(10, 7, 3, 2, '#7dffc4'); R(19, 7, 3, 2, '#7dffc4');
    R(6, 14, 20, 13, '#6f86f0'); R(9, 27, 5, 4, '#5a6fd8'); R(18, 27, 5, 4, '#5a6fd8'); R(2, 16, 4, 8, '#5a6fd8'); R(26, 16, 4, 8, '#5a6fd8');
    if (it.type === 'hat') drawHat(g, it.fx, ox + 16 * z, 12 * z + 4 * z, z, 1000, it.c1, it.c2);
    else if (it.type === 'trl') {
      const st = [], now = 1e6;
      for (let i = 0; i < 9; i++) st.push({x: 3 - i * 1.6, y: 30 - (i % 3) * 1.2, t: now - i * 55, s: (i * .37) % 1});
      trailDraw(g, st, it.fx, it.c1, it.c2, (px, py) => [ox + px * z, 12 * z + py * z], z, now);
    }
    url = cv.toDataURL('image/png');
  } catch { url = ''; }
  return (PVC[key] = url);
}
