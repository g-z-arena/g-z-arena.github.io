/* GZ Arena — ليفل ديفل: قلب اللعبة (محاكاة نقية من غير رسم) — بيشتغل في المتصفح وفي Node للتأكد إن كل مرحلة ممكن تتحل.
   المراحل والفخاخ من تصميمنا (منصّات بكسل وفخاخ مفاجئة). كل مرحلة شاشة واحدة 20×12 مربع (16 بكسل للمربع). */
export const TS = 16, GW = 20, GH = 12, W = 320, H = 192, PW = 10, PH = 14;
export const SPD = 1.7, GRAV = 0.38, JV = -5.7, MAXF = 8.5, COY = 5, JBUF = 6;

/* ---------- المراحل ----------
   # صلب • . فاضي • ^ v < > شوك • ~ حمم • x مربع مزيّف (شكله صلب بس بتعدّي منه) • P بداية • D الباب
   الفخاخ: z = منطقة التفعيل بالمربعات [x0,y0,x1,y1] (مركز اللاعب جواها) */
const E = '#..................#';
export const PARTS = [
  { id: 'fire', name: 'الجزء الأول', sub: 'الجحيم', soon: false },
  { id: 'desert', name: 'الجزء التاني', sub: 'الصحرا', soon: false },
  { id: 'night', name: 'الجزء التالت', sub: 'الليل', soon: true }
];

export const LEVELS = [
  { part: 0, name: 'تسخين', taunt: 'الباب قدامك… امشي بس 😇', map: [
    '####################',
    E, E, E, E, E, E, E, E,
    '#.P..............D.#',
    '####################',
    '####################'],
    traps: [
      { k: 'spike', x: 6, y: 9, d: 'u', z: [4.5, 5, 5.2, 10] },
      { k: 'crumble', x: 9, y: 10, w: 2, h: 2, z: [7.2, 5, 8.0, 10] },
      { k: 'drop', x: 15, y: 1, w: 1, h: 2, z: [12.6, 5, 14, 10] }
    ] },

  { part: 0, name: 'الجسر المولّع', taunt: 'الأرض مش دايمًا أرض 🔥', map: [
    '####################',
    E, E, E, E, E, E, E, E,
    '#.P..............D.#',
    '####~~##~~##~~##~~##',
    '####~~##~~##~~##~~##'],
    traps: [
      { k: 'crumble', x: 6, y: 10, w: 2, h: 2, touch: 1, delay: 18 },
      { k: 'spike', x: 10, y: 9, d: 'u', z: [8.3, 5, 9.5, 10] },
      { k: 'appear', x: 13, y: 6, w: 1, h: 1, z: [12.2, 5, 13.2, 10] },
      { k: 'drop', x: 16, y: 1, w: 1, h: 2, z: [14.4, 5, 15.8, 10] }
    ] },

  { part: 0, name: 'الباب الهارب', taunt: 'مين قال إن الباب بيستنّاك؟ 🚪', map: [
    '####################',
    E, E, E, E, E, E, E,
    '#.........#........#',
    '#.P......D#........#',
    '####################',
    '####################'],
    traps: [
      { k: 'saw', y: 9.5, x0: 20.5, x1: -2, spd: 2.1, z: [4.4, 5, 5.2, 10] },
      { k: 'doorrun', z: [7.3, 5, 9, 10], to: [17, 9] },
      { k: 'spike', x: 12, y: 9, d: 'u', z: [10.3, 3, 11.4, 10] }
    ] },

  { part: 0, name: 'كله غدر', taunt: 'خلاص دي آخر مرحلة… أو لأ 😈', map: [
    '####################',
    E, E, E, E,
    '#...............D..#',
    '#...............####',
    '#.......vvvv.......#',
    E,
    '#.P................#',
    '#####~~#####~~######',
    '#####~~#####~~######'],
    traps: [
      { k: 'spike', x: 9, y: 9, d: 'u', z: [7.6, 5, 8.6, 10] },
      { k: 'rev', z: [9.9, 5, 11.9, 10], dur: 110 },
      { k: 'spring', x: 14, y: 9, v: -8.2 },
      { k: 'fakedoor', x: 18, y: 5 }
    ] },

  { part: 0, name: 'سلالم الجحيم', taunt: 'السلالم دي بتوصّل… أو لأ 😏', map: [
    '####################',
    '#..................#',
    '#..................#',
    '#................D.#',
    '#............#######',
    '#..................#',
    '#.......###........#',
    '#..................#',
    '#...###............#',
    '#P.................#',
    '###~~~~~~~~~~~~~~~~#',
    '###~~~~~~~~~~~~~~~~#'],
    traps: [{k:'crumble',x:4,y:8,w:3,h:1,touch:1,delay:14},{k:'spike',x:9,y:5,d:'u',z:[8,4,9.4,6]},{k:'drop',x:14,y:1,w:1,h:1,z:[12.4,2,13.8,4]},{k:'fakedoor',x:15,y:3}] },

  { part: 0, name: 'المنشار المطارد', taunt: 'المنشار ده مش بيهزّر 🪚', map: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#P...............D.#',
    '#####~~#####~~######',
    '#####~~#####~~######'],
    traps: [{k:'saw',y:9.4,x0:20.5,x1:-2,spd:2,z:[2.5,5,3.5,10]},{k:'saw',y:9.4,x0:-1,x1:21,spd:1.5,z:[8,5,9,10]},{k:'spike',x:15,y:9,d:'u',z:[13.2,5,14.4,10]}] },

  { part: 0, name: 'الباب الكدّاب', taunt: 'أي باب هتصدّقه؟ 🚪', map: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#...........xxx....#',
    '#P..........xxx..D.#',
    '#####~~#############',
    '#####~~#############'],
    traps: [{k:'fakedoor',x:9,y:9},{k:'crumble',x:9,y:10,w:2,h:2,z:[7.5,5,8.6,10]},{k:'wall',x:15,y:8,w:1,h:2,z:[13.4,5,14.4,10],spd:3},{k:'spike',x:3,y:9,d:'u',z:[1.8,5,2.8,10]},{k:'spike',x:6,y:7,d:'d',z:[5,5,6.4,10]},{k:'spike',x:11,y:7,d:'d',z:[10,5,11.4,10]}] },

  { part: 0, name: 'حفلة الجحيم', taunt: 'ده الختام… بجد المرة دي 🎉', map: [
    '####################',
    '#..................#',
    '#.........vvv......#',
    '#.D................#',
    '###############....#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#P.................#',
    '######~~############',
    '######~~############'],
    traps: [{k:'crumble',x:10,y:10,w:2,h:2,touch:1,delay:6},{k:'spring',x:15,y:9,v:-9.2},{k:'rev',z:[7.5,0,10.5,4],dur:100},{k:'fakedoor',x:6,y:3},{k:'spike',x:4,y:3,d:'u',z:[4.6,0,5.6,4]}] },

  { part: 1, name: 'أول خطوة في الرمل', taunt: 'الرمل ناعم… والنيّة وحشة 🏜️', map: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#P...............D.#',
    '######~~############',
    '######~~############'],
    traps: [{k:'patrol',y:9.55,x0:9,x1:14,spd:0.9,ph:0},{k:'spike',x:16,y:9,d:'u',z:[14.6,5,15.6,10]},{k:'crumble',x:2,y:10,w:2,h:2,z:[1.6,5,2.6,10]},{k:'spike',x:12,y:7,d:'d',z:[11,5,12.4,10]}] },

  { part: 1, name: 'ريح الصحرا', taunt: 'الريح بتغنّي… وبتزقّ 🌬️', map: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#P.............^^.D#',
    '#######~~~###~~#####',
    '#######~~~###~~#####'],
    traps: [{k:'wind',z:[5.5,3,12.5,10],f:0.85},{k:'wind',z:[12.5,3,19,10],f:0.6},{k:'spike',x:3,y:9,d:'u',z:[1.8,5,2.8,10]}] },

  { part: 1, name: 'العقارب', taunt: 'العقرب مش بيتفاهم 🦂', map: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#.......##.........#',
    '#..................#',
    '#P...............D.#',
    '####################',
    '####################'],
    traps: [{k:'patrol',y:9.55,x0:3,x1:8,spd:1.1,ph:0},{k:'patrol',y:9.55,x0:10,x1:16,spd:0.8,ph:40},{k:'spike',x:18,y:9,d:'u',z:[16.6,5,17.6,10]}] },

  { part: 1, name: 'صخرة الهرم', taunt: 'اجري… ولا تبصّش ورا 🪨', map: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#P...............D.#',
    '############~~######',
    '############~~######'],
    traps: [{k:'saw',y:9.4,x0:20.5,x1:-2,spd:2.2,r:9,rock:1,z:[3,5,4.5,10]},{k:'saw',y:9.4,x0:-1,x1:21,spd:1.5,r:9,rock:1,z:[8,5,9.4,10]},{k:'spike',x:15,y:9,d:'u',z:[14,5,15,10]}] },

  { part: 1, name: 'السراب', taunt: 'مش كل أرض أرض 👁️', map: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#P................D#',
    '####xx######~~~#####',
    '####~~######~~~#####'],
    traps: [{k:'appear',x:16,y:8,w:1,h:2,z:[14.6,5,15.6,10]},{k:'fakedoor',x:17,y:9},{k:'spike',x:9,y:9,d:'u',z:[7.8,5,8.8,10]}] },

  { part: 1, name: 'عاصفة رملية', taunt: 'العاصفة جاية… ثبّت 🌪️', map: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#......vvvv........#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#P........^^......D#',
    '#############~~#####',
    '#############~~#####'],
    traps: [{k:'wind',z:[3,3,8.8,10],f:1.0},{k:'wind',z:[11,3,17,10],f:-0.7},{k:'spike',x:16,y:9,d:'u',z:[14.8,5,15.8,10]}] },

  { part: 1, name: 'الهرم', taunt: 'القمّة قريبة… قريبة قوي 🔺', map: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#................D.#',
    '#.............######',
    '#...........########',
    '#.........##########',
    '#.......############',
    '#P....##############',
    '####################',
    '####################'],
    traps: [{k:'crumble',x:8,y:8,w:1,h:1,touch:1,delay:10},{k:'patrol',y:4.55,x0:14,x1:16,spd:0.5,ph:0},{k:'drop',x:12,y:1,w:1,h:2,z:[11.2,2,12.4,6]},{k:'spike',x:14,y:4,d:'u',z:[13,0,14,5]}] },

  { part: 1, name: 'ملك الصحرا', taunt: 'التاج مش بيتاخد ببلاش 👑', map: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#P.^..............D#',
    '######~~####~~######',
    '######~~####~~######'],
    traps: [{k:'wind',z:[4,3,9.5,10],f:0.8},{k:'spike',x:9,y:7,d:'d',z:[8,5,9.4,10]},{k:'saw',y:9.4,x0:20.5,x1:-2,spd:1.6,r:9,rock:1,z:[13.6,5,14.6,10]},{k:'crumble',x:10,y:10,w:2,h:2,touch:1,delay:8},{k:'fakedoor',x:16,y:9},{k:'patrol',y:9.55,x0:8.4,x1:10.6,spd:0.6,ph:0}] }
];

/* ---------- تجهيز المرحلة (مرة واحدة) ---------- */
const parsed = new WeakMap();
export function parse(L) {
  if (parsed.has(L)) return parsed.get(L);
  const sol = [], hz = [], fk = [];
  let sp = [2, 9], door = [17, 9];
  for (let r = 0; r < GH; r++) {
    sol.push([]);
    for (let c = 0; c < GW; c++) {
      const ch = L.map[r][c] || '.';
      sol[r].push(ch === '#');
      const x = c * TS, y = r * TS;
      if (ch === '^') hz.push({ x: x + 3, y: y + 8, w: 10, h: 8 });
      else if (ch === 'v') hz.push({ x: x + 3, y, w: 10, h: 8 });
      else if (ch === '<') hz.push({ x, y: y + 3, w: 8, h: 10 });
      else if (ch === '>') hz.push({ x: x + 8, y: y + 3, w: 8, h: 10 });
      else if (ch === '~') hz.push({ x, y: y + 4, w: TS, h: TS - 4 });
      else if (ch === 'x') fk.push([c, r]);
      else if (ch === 'P') sp = [c, r];
      else if (ch === 'D') door = [c, r];
    }
  }
  const o = { sol, hz, fk, sp, door };
  parsed.set(L, o);
  return o;
}

export const ppong = (v, len) => { const m = v % (2 * len); return m < len ? m : 2 * len - m; };
export const patX = (t, f) => t.x0 * TS + ppong(f * t.spd + (t.ph || 0), (t.x1 - t.x0) * TS);
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const zp = z => z && { x: z[0] * TS, y: z[1] * TS, w: (z[2] - z[0]) * TS, h: (z[3] - z[1]) * TS };
const inZ = (S, z) => { const c = { x: S.x + PW / 2, y: S.y + PH / 2 }; return c.x >= z.x && c.x <= z.x + z.w && c.y >= z.y && c.y <= z.y + z.h; };

/* ---------- الحالة ---------- */
export function init(L) {
  const P = parse(L);
  const S = {
    x: P.sp[0] * TS + 3, y: (P.sp[1] + 1) * TS - PH, vx: 0, vy: 0, g: 1, coy: 0, jb: 0, pj: 0, rv: 0, f: 0,
    face: 1, dead: 0, why: '', win: 0, door: [P.door[0] * TS + 2, P.door[1] * TS],
    tr: (L.traps || []).map(t => {
      const o = { ...t, go: 0, st: 0, a: 0, t: 0, n: 0 };
      if (t.z) o.zr = zp(t.z);
      if (t.k === 'drop') { o.px = t.x * TS; o.py = t.y * TS; o.vy = 0; }
      if (t.k === 'wall') o.hcur = 0;
      if (t.k === 'saw') { o.sx = t.x0 * TS; o.done = 0; }
      return o;
    })
  };
  return S;
}

function trRect(t) {
  switch (t.k) {
    case 'crumble': return t.st === 2 ? null : { x: t.x * TS, y: t.y * TS, w: t.w * TS, h: t.h * TS };
    case 'drop': return t.st === 2 ? { x: t.px, y: t.py, w: t.w * TS, h: t.h * TS } : null;
    case 'wall': return t.hcur > 0 ? { x: t.x * TS, y: (t.y + t.h) * TS - t.hcur, w: t.w * TS, h: t.hcur } : null;
    case 'appear': return t.st ? { x: t.x * TS, y: t.y * TS, w: t.w * TS, h: t.h * TS } : null;
    default: return null;
  }
}
export function solids(S) { const r = []; for (const t of S.tr) { const q = trRect(t); if (q) r.push(q); } return r; }

function gridHit(L, P, x, y, w, h) {
  const c0 = Math.floor(x / TS), c1 = Math.floor((x + w - 0.001) / TS), r0 = Math.floor(y / TS), r1 = Math.floor((y + h - 0.001) / TS);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    if (r < 0 || c < 0 || c >= GW) { if (r >= GH) continue; return true; }
    if (r >= GH) continue;
    if (P.sol[r][c]) { /* مربع اتشال بفخ؟ */ return true; }
  }
  return false;
}
function solidHit(L, P, dyn, x, y, w, h, skipRows) {
  const c0 = Math.floor(x / TS), c1 = Math.floor((x + w - 0.001) / TS), r0 = Math.floor(y / TS), r1 = Math.floor((y + h - 0.001) / TS);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    if (c < 0 || c >= GW || r < 0) return true;
    if (r >= GH) continue;
    if (P.sol[r][c] && !skipRows(c, r)) return true;
  }
  const b = { x, y, w, h };
  for (const q of dyn) if (hit(b, q)) return true;
  return false;
}

/* مربعات الأرض اللي اتشالت بفخ كرامبل */
function removed(S) {
  const rm = [];
  for (const t of S.tr) if (t.k === 'crumble' && t.st === 2) rm.push(t);
  return (c, r) => { for (const t of rm) if (c >= t.x && c < t.x + t.w && r >= t.y && r < t.y + t.h) return true; return false; };
}

function dying(S, why) { if (!S.dead) { S.dead = 1; S.why = why; } }

/* ---------- خطوة واحدة (1/60 ثانية) ---------- */
export function step(S, L, inp) {
  if (S.dead || S.win) return S;
  const P = parse(L);
  S.f++;
  const pb = { x: S.x, y: S.y, w: PW, h: PH };

  /* 1) الفخاخ */
  for (const t of S.tr) {
    switch (t.k) {
      case 'spike':
        if (!t.go && t.zr && inZ(S, t.zr)) t.go = 1;
        if (t.go && t.a < 1) t.a = Math.min(1, t.a + 1 / 5);
        break;
      case 'crumble':
        if (t.st === 0) {
          if (t.zr && inZ(S, t.zr)) { t.st = 1; t.t = t.delay || 0; }
          else if (t.touch) {
            const on = { x: S.x, y: S.y + PH, w: PW, h: 2 }, r = { x: t.x * TS, y: t.y * TS - 1, w: t.w * TS, h: 3 };
            if (S.vy >= 0 && hit(on, r)) { t.st = 1; t.t = t.delay || 0; }
          }
        }
        if (t.st === 1) { if (t.t <= 0) t.st = 2; else t.t--; }
        if (t.st === 1 && t.t <= 0) t.st = 2;
        break;
      case 'drop': {
        if (!t.go && t.zr && inZ(S, t.zr)) { t.go = 1; t.st = 1; }
        if (t.st === 1) {
          t.vy = Math.min(9, t.vy + 0.45);
          let n = Math.ceil(t.vy), land = false;
          const w = t.w * TS, h = t.h * TS, dyn = solids(S).filter(q => !(q.x === t.px && q.y === t.py));
          const rm = removed(S);
          for (let i = 0; i < n; i++) {
            if (solidHit(L, P, dyn, t.px, t.py + t.vy / n, w, h, rm)) { land = true; break; }
            t.py += t.vy / n;
          }
          if (land) { t.st = 2; t.py = Math.round(t.py); }
          if (t.py > H + 40) { t.st = 2; t.py = H + 40; }
        }
        break;
      }
      case 'wall':
        if (!t.go && t.zr && inZ(S, t.zr)) t.go = 1;
        if (t.go && t.hcur < t.h * TS) t.hcur = Math.min(t.h * TS, t.hcur + (t.spd || 3));
        break;
      case 'appear':
        if (!t.st && t.zr && inZ(S, t.zr)) t.st = 1;
        break;
      case 'saw':
        if (!t.go && t.zr && inZ(S, t.zr)) t.go = 1;
        if (t.go && !t.done) {
          const dir = Math.sign(t.x1 - t.x0), nx = t.sx + dir * t.spd;
          t.sx = nx;
          if ((dir > 0 && nx >= t.x1 * TS) || (dir < 0 && nx <= t.x1 * TS)) t.done = 1;
        }
        break;
      case 'doorrun':
        if (!t.go && t.zr && inZ(S, t.zr)) { t.go = 1; S.door = [t.to[0] * TS + 2, t.to[1] * TS]; }
        break;
      case 'rev':
        if (t.zr && inZ(S, t.zr)) S.rv = Math.max(S.rv, t.dur || 120);
        break;
      case 'spring':
        if (t.t > 0) t.t--;
        break;
    }
  }

  /* 2) حركة اللاعب */
  let l = inp.l ? 1 : 0, r = inp.r ? 1 : 0;
  if (S.rv > 0) { const q = l; l = r; r = q; S.rv--; }
  S.vx = (r - l) * SPD; if (S.vx) S.face = S.vx > 0 ? 1 : -1;
  for (const t of S.tr) if (t.k === 'wind' && t.zr && inZ(S, t.zr)) S.vx += t.f;
  const j = inp.j ? 1 : 0;
  if (j && !S.pj) S.jb = JBUF; else if (S.jb > 0) S.jb--;
  S.pj = j;
  const dyn = solids(S), rm = removed(S);
  const sh = (x, y, w, h) => solidHit(L, P, dyn, x, y, w, h, rm);
  const grounded = sh(S.x, S.y + 1, PW, PH);
  if (grounded) S.coy = COY; else if (S.coy > 0) S.coy--;
  if (S.jb > 0 && S.coy > 0) { S.vy = JV; S.jb = 0; S.coy = 0; }
  if (!j && S.vy < -2.6) S.vy = -2.6;
  S.vy = Math.min(MAXF, S.vy + GRAV);

  /* x */
  if (S.vx) {
    const n = Math.ceil(Math.abs(S.vx)), d = S.vx / n;
    for (let i = 0; i < n; i++) { if (sh(S.x + d, S.y, PW, PH)) break; S.x += d; }
    if (S.x < 0) S.x = 0; if (S.x > W - PW) S.x = W - PW;
  }
  /* y */
  {
    const n = Math.ceil(Math.abs(S.vy)), d = S.vy / n;
    for (let i = 0; i < n; i++) { if (sh(S.x, S.y + d, PW, PH)) { S.vy = 0; break; } S.y += d; }
  }
  /* حيطان بتطلع وبتعصر */
  for (const t of S.tr) if (t.k === 'wall' && t.go && t.hcur < t.h * TS) { const q = trRect(t); if (q && hit({ x: S.x + 1, y: S.y + 1, w: PW - 2, h: PH - 2 }, q)) dying(S, 'crush'); }

  /* 3) سبرينج */
  for (const t of S.tr) if (t.k === 'spring' && S.vy >= 0) {
    const sp = { x: t.x * TS, y: t.y * TS + 8, w: TS, h: 8 };
    if (hit({ x: S.x, y: S.y + PH - 2, w: PW, h: 4 }, sp)) { S.vy = t.v || -9; t.t = 10; S.coy = 0; }
  }

  /* 4) موت */
  const body = { x: S.x + 1, y: S.y + 1, w: PW - 2, h: PH - 2 };
  for (const h of P.hz) if (hit(body, h)) { dying(S, 'hazard'); break; }
  for (const t of S.tr) {
    if (t.k === 'spike' && t.a >= 0.5) {
      const X = t.x * TS, Y = t.y * TS;
      const q = t.d === 'u' ? { x: X + 3, y: Y + 8, w: 10, h: 8 } : t.d === 'd' ? { x: X + 3, y: Y, w: 10, h: 8 } : t.d === 'l' ? { x: X, y: Y + 3, w: 8, h: 10 } : { x: X + 8, y: Y + 3, w: 8, h: 10 };
      if (hit(body, q)) dying(S, 'spike');
    }
    if (t.k === 'drop' && t.st === 1) { if (hit(body, { x: t.px, y: t.py, w: t.w * TS, h: t.h * TS })) dying(S, 'crush'); }
    if (t.k === 'saw' && t.go && !t.done) {
      const cx = t.sx, cy = t.y * TS, R = t.r || 6.5, nx = Math.max(body.x, Math.min(cx, body.x + body.w)), ny = Math.max(body.y, Math.min(cy, body.y + body.h));
      if ((cx - nx) ** 2 + (cy - ny) ** 2 < R * R) dying(S, 'saw');
    }
    if (t.k === 'patrol') { const px = patX(t, S.f); if (hit(body, { x: px - 6, y: t.y * TS - 4, w: 12, h: 9 })) dying(S, 'scorpion'); }
    if (t.k === 'fakedoor' && hit(body, { x: t.x * TS + 2, y: t.y * TS, w: 12, h: 16 })) dying(S, 'fake');
  }
  if (S.y > H + 8) dying(S, 'fall');
  if (S.y < -30) dying(S, 'fall');

  /* 5) الباب */
  if (!S.dead && hit({ x: S.x + 2, y: S.y, w: PW - 4, h: PH }, { x: S.door[0] + 1, y: S.door[1] + 2, w: 10, h: 14 })) S.win = 1;
  return S;
}
