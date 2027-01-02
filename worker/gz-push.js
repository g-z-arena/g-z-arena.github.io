/* GZ Arena Push — Cloudflare Worker
   Bindings:  DB (D1) • FCM_SERVICE_ACCOUNT (secret: كل ملف الـ JSON) • FIREBASE_PROJECT_ID = g-z-arena • ADMIN_EMAIL (إيميل الأدمن)
   Routes (POST, كلها بتحتاج Authorization: Bearer <Firebase ID token>):
     /register    {token}                      يربط جهاز بالمستخدم
     /unregister  {token}                      يشيل الجهاز
     /notify      {type, to, rid?}             friend_request | friend_accept | invite
     /stats       (أدمن بس)                    عدد الأجهزة واللاعبين
     /broadcast   {title, body, url, uid?, cursor?}  (أدمن بس) إشعار لكل اللاعبين أو للاعب واحد، على دفعات
     /wheel       {op:'status'|'spin'} عجلة الحظ (السحب والجوايز هنا). الجوايز بتتكتب على Firestore بصلاحية الـservice account (محتاج دور Cloud Datastore User أو Firebase Admin SDK) • أدمن: {op:'stats'}
     /auto        {} → إعدادات الإشعارات التلقائية • {set:cfg} حفظ • {test:'quests'} تجربة على أجهزة الأدمن (أدمن بس)
   حماية الأدمن (أدمن بس، ما عدا /admin/claim اللي بيتفعّل مرة واحدة بإيميل ADMIN_EMAIL):
     /admin/claim            بيحط claim {admin:true} على حساب الأدمن (Firebase Auth) وبيخزّن الـuid. بعدها الإيميل مابقاش بيدّي أي صلاحية
     /admin/seen             {dev, label, ua, scr, tz, lang} بيسجّل جهاز الأدمن (IP والدولة من Cloudflare) وبيبعت إشعار لو جهاز جديد
     /admin/devices          أجهزة الأدمن + أجهزة الإشعارات المسجّلة + آخر دخول من Firebase + السجل
     /admin/device           {id, op: 'trust'|'remove'}
     /admin/revoke           {keep?} بيلغي كل جلسات الأدمن (Firebase refresh tokens) وبيمسح أجهزة الإشعارات وسجل الأجهزة (ما عدا keep)
     محتاج الـservice account يكون له دور «Firebase Authentication Admin» (الـ firebase-adminsdk عادةً عنده).
   عجلة الحظ: الإعدادات في Firestore config/wheel (حقل json كنص) ولو مش موجود بيستخدم الافتراضي. الكولداون في D1 (جدول wheel) مش في حساب اللاعب.
   الإشعارات التلقائية: لازم تضيف Cron Trigger للـWorker (Settings → Triggers → Cron: * * * * *). كل دقيقة بيشوف الجدول وبيبعت دفعة من أي حملة شغّالة.
   لو الخطة مدفوعة (حد subrequests أعلى) ضيف متغيّر BATCH_SIZE (مثلًا 500) عشان الحملات تخلص أسرع.
   الـ Worker بيتأكد من هوية المرسل ومن وجود الطلب/الدعوة في Firestore قبل ما يبعت، فمفيش حد يقدر يبعت نص من عنده. */

const ORIGINS = ['https://g-z-arena.github.io', 'https://localhost', 'http://localhost'];
const GAMES = {guess: 'خمّن اللعبة', spy: 'برا السالفة', memory: 'دبل الذاكرة', who: 'خمّن الشخصية', imp: 'المخادع الأفضل', hunt: 'الملاحقة', arena: 'صراع الأرينا', det: 'المحقق', zero: 'العملية صفر', chess: 'الشطرنج'};
const SCOPES = 'https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/datastore';
const SCOPE_AUTH = 'https://www.googleapis.com/auth/identitytoolkit'; /* لإدارة حساب الأدمن (claim / إنهاء الجلسات) — بتوكن منفصل عشان ماتأثّرش على الإشعارات */
const MAX_TOKENS_PER_USER = 10;
const BATCH = 30; /* حد الـ subrequests في الخطة المجانية = 50 لكل طلب */
const batchSize = env => Math.max(10, Math.min(900, +env.BATCH_SIZE || BATCH));

const cors = req => {
  const o = req.headers.get('Origin');
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0],
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
};
const json = (req, obj, status = 200) => new Response(JSON.stringify(obj), {status, headers: {...cors(req), 'Content-Type': 'application/json'}});

/* ---------- base64url / JWT ---------- */
const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64uBytes = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); s += '='.repeat((4 - s.length % 4) % 4); return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
const b64uJson = s => JSON.parse(new TextDecoder().decode(b64uBytes(s)));

/* ---------- Service account → OAuth access token (مخزّن في الذاكرة) ---------- */
let SA = null; const TOKS = {};
const sa = env => SA || (SA = JSON.parse(env.FCM_SERVICE_ACCOUNT));
async function accessToken(env, scope = SCOPES) {
  const now = Math.floor(Date.now() / 1000), TOK = TOKS[scope];
  if (TOK && TOK.v && TOK.exp - 60 > now) return TOK.v;
  const k = sa(env);
  const pem = k.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), c => c.charCodeAt(0)), {name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256'}, false, ['sign']);
  const head = b64u(enc.encode(JSON.stringify({alg: 'RS256', typ: 'JWT'})));
  const body = b64u(enc.encode(JSON.stringify({iss: k.client_email, scope, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600})));
  const sig = b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc.encode(head + '.' + body)));
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: 'grant_type=' + encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') + '&assertion=' + head + '.' + body + '.' + sig,
  });
  const j = await r.json();
  if (!r.ok) throw new Error('oauth ' + r.status + ' ' + JSON.stringify(j));
  TOKS[scope] = {v: j.access_token, exp: now + (j.expires_in || 3600)};
  return j.access_token;
}

/* ---------- التحقق من Firebase ID token ---------- */
let JWKS = {keys: [], exp: 0};
async function verifyIdToken(env, token) {
  const [h, p, s] = String(token || '').split('.');
  if (!h || !p || !s) throw new Error('bad token');
  const head = b64uJson(h), pay = b64uJson(p), now = Math.floor(Date.now() / 1000), pid = env.FIREBASE_PROJECT_ID;
  if (head.alg !== 'RS256' || !head.kid) throw new Error('bad alg');
  if (pay.aud !== pid || pay.iss !== 'https://securetoken.google.com/' + pid || !pay.sub || pay.exp < now || pay.iat > now + 300) throw new Error('bad claims');
  if (JWKS.exp < Date.now() || !JWKS.keys.some(k => k.kid === head.kid)) {
    const r = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com');
    if (!r.ok) throw new Error('jwks ' + r.status);
    JWKS = {keys: (await r.json()).keys || [], exp: Date.now() + 36e5};
  }
  const jwk = JWKS.keys.find(k => k.kid === head.kid);
  if (!jwk) throw new Error('unknown kid');
  const key = await crypto.subtle.importKey('jwk', jwk, {name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256'}, false, ['verify']);
  if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64uBytes(s), enc.encode(h + '.' + p))) throw new Error('bad signature');
  return pay;
}

/* ---------- Firestore (قراءة فقط) ---------- */
async function fsGet(env, path) {
  const r = await fetch('https://firestore.googleapis.com/v1/projects/' + env.FIREBASE_PROJECT_ID + '/databases/(default)/documents/' + path, {headers: {Authorization: 'Bearer ' + await accessToken(env)}});
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('firestore ' + r.status);
  return fsDecode((await r.json()).fields || {});
}
function fsDecode(f) {
  const out = {};
  for (const k in f) { const v = f[k]; out[k] = v.stringValue ?? (v.integerValue !== undefined ? +v.integerValue : v.doubleValue ?? v.booleanValue ?? null); }
  return out;
}
/* استعلام Firestore (REST runQuery) — بيرجّع [{id, ...fields}] */
async function fsQuery(env, structuredQuery) {
  const r = await fetch('https://firestore.googleapis.com/v1/projects/' + env.FIREBASE_PROJECT_ID + '/databases/(default)/documents:runQuery', {
    method: 'POST', headers: {Authorization: 'Bearer ' + await accessToken(env), 'Content-Type': 'application/json'}, body: JSON.stringify({structuredQuery}),
  });
  if (!r.ok) throw new Error('runQuery ' + r.status);
  return (await r.json()).filter(x => x.document).map(x => ({id: x.document.name.split('/').pop(), ...fsDecode(x.document.fields || {})}));
}

/* ---------- عجلة الحظ ---------- */
const WHEEL_DEFAULT = {cd: 3, slices: [
  {id: 'g40', icon: '🪙', label: '40 GZ', kind: 'gz', amt: 40, w: 24, c: '#ffb400'},
  {id: 'x100', icon: '⭐', label: '100 XP', kind: 'xp', amt: 100, w: 20, c: '#4aa8ff'},
  {id: 'i1', icon: '🎁', label: 'هدية من المتجر', kind: 'item', rar: ['common', 'rare'], max: 200, fb: 80, w: 14, c: '#2ee59d'},
  {id: 'g120', icon: '🪙', label: '120 GZ', kind: 'gz', amt: 120, w: 12, c: '#ff8a3d'},
  {id: 'x300', icon: '⭐', label: '300 XP', kind: 'xp', amt: 300, w: 10, c: '#7a5cff'},
  {id: 'mys', icon: '❓', label: 'صندوق غامض', kind: 'mystery', w: 12, c: '#ff4fa0', pool: [
    {kind: 'gz', amt: 250, w: 40, label: '250 GZ'}, {kind: 'xp', amt: 600, w: 30, label: '600 XP'},
    {kind: 'item', rar: ['epic'], max: 600, fb: 300, w: 20, label: 'عنصر ملحمي'},
    {kind: 'item', rar: ['legend'], max: 1500, fb: 600, w: 7, label: 'عنصر أسطوري'}, {kind: 'gz', amt: 1000, w: 3, label: '1000 GZ'}]},
  {id: 'i2', icon: '🎁', label: 'هدية مميزة', kind: 'item', rar: ['rare', 'epic'], max: 450, fb: 150, w: 6, c: '#b36bff'},
  {id: 'jp', icon: '💎', label: 'جاكبوت 500 GZ', kind: 'gz', amt: 500, w: 2, c: '#ffe27a'},
]};
const W_KINDS = ['gz', 'xp', 'item', 'mystery'], W_RARS = ['common', 'rare', 'epic', 'legend'];
function wClean(sl, depth) {
  if (!sl || typeof sl !== 'object' || !W_KINDS.includes(sl.kind) || (depth && sl.kind === 'mystery')) return null;
  const o = {kind: sl.kind, w: Math.max(0, Math.min(1000, +sl.w || 0)), label: String(sl.label || '').slice(0, 30), icon: String(sl.icon || '').slice(0, 4), id: String(sl.id || '').replace(/[^\w-]/g, '').slice(0, 20)};
  if (/^#[0-9a-f]{6}$/i.test(sl.c || '')) o.c = sl.c;
  if (sl.kind === 'gz' || sl.kind === 'xp') { o.amt = Math.max(1, Math.min(100000, Math.round(+sl.amt || 0))); if (!o.amt) return null; }
  if (sl.kind === 'item') { o.rar = (Array.isArray(sl.rar) ? sl.rar : []).filter(r => W_RARS.includes(r)); if (!o.rar.length) o.rar = ['common']; o.max = Math.max(1, Math.min(20000, Math.round(+sl.max || 200))); o.fb = Math.max(1, Math.min(20000, Math.round(+sl.fb || 50))); }
  if (sl.kind === 'mystery') { o.pool = (Array.isArray(sl.pool) ? sl.pool : []).slice(0, 8).map(x => wClean(x, 1)).filter(Boolean); if (!o.pool.some(x => x.w > 0)) return null; }
  return o;
}
let WCFG = {t: 0, v: null};
async function wheelCfg(env) {
  if (WCFG.v && Date.now() - WCFG.t < 60000) return WCFG.v;
  let cfg = WHEEL_DEFAULT;
  try {
    const d = await fsGet(env, 'config/wheel');
    if (d && d.json) {
      const j = JSON.parse(d.json), sl = (Array.isArray(j.slices) ? j.slices : []).slice(0, 12).map(x => wClean(x, 0)).filter(Boolean);
      if (sl.length >= 4 && sl.some(x => x.w > 0)) cfg = {cd: Math.max(1, Math.min(14, +j.cd || 3)), slices: sl, off: j.off === true};
    }
  } catch (e) { console.log('wheel cfg', e && e.message); }
  WCFG = {t: Date.now(), v: cfg};
  return cfg;
}
function wRand() { return crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296; }
function wPick(arr) {
  const tot = arr.reduce((a, x) => a + (x.w || 0), 0);
  let r = wRand() * tot;
  for (let i = 0; i < arr.length; i++) { r -= arr[i].w || 0; if (r < 0 && arr[i].w > 0) return i; }
  return arr.findIndex(x => x.w > 0);
}
/* كتالوج المتجر المصغّر (للجوايز العنصرية): بيتخزّن 6 ساعات في D1 عشان ما نقراش المتجر كله في كل لفّة */
async function wheelCatalog(env) {
  try {
    const r = await env.DB.prepare("SELECT v FROM kv WHERE k='wheel_shop'").first();
    if (r) { const o = JSON.parse(r.v); if (Date.now() - o.t < 6 * 3600e3) return o.items; }
  } catch {}
  const rows = await fsQuery(env, {from: [{collectionId: 'shop'}]});
  const items = rows.filter(x => x.on !== false && !x.se && !(+x.stock > 0) && !(+x.until > 0) && ['frame', 'title', 'color', 'bg', 'avatar'].includes(x.type) && +x.price > 0)
    .map(x => [x.id, x.type, x.rarity || 'common', Math.round(+x.price), x.file || '', String(x.name || '').slice(0, 40)]);
  await env.DB.prepare("INSERT INTO kv(k,v) VALUES('wheel_shop',?1) ON CONFLICT(k) DO UPDATE SET v=?1").bind(JSON.stringify({t: Date.now(), items})).run();
  return items;
}
function wOwn(u, it) { return (u.inv || []).includes(it[0]) || (it[1] === 'avatar' && it[4] && (u.shAv || []).includes('img:sh/' + it[4])); }
function wResolve(def, u, cat, mystery) {
  if (def.kind === 'gz' || def.kind === 'xp') return {kind: def.kind, amt: def.amt, label: def.label || (def.amt + (def.kind === 'gz' ? ' GZ' : ' XP')), mystery};
  if (def.kind === 'item') {
    const ok = cat.filter(it => def.rar.includes(it[2]) && it[3] <= def.max && !wOwn(u, it));
    if (!ok.length) return {kind: 'gz', amt: def.fb, label: def.fb + ' GZ', fallback: true, mystery};
    const it = ok[Math.floor(wRand() * ok.length)];
    return {kind: 'item', item: it[0], itype: it[1], file: it[4], name: it[5], label: it[5] || 'عنصر', mystery};
  }
  const i = wPick(def.pool);
  return wResolve(def.pool[i], u, cat, true);
}
/* قراءة مستند Firestore بكل الأنواع (مصفوفات وخرايط) */
function fsVal(v) {
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.integerValue !== undefined) return +v.integerValue;
  if (v.doubleValue !== undefined) return v.doubleValue;
  if (v.booleanValue !== undefined) return v.booleanValue;
  if (v.arrayValue) return (v.arrayValue.values || []).map(fsVal);
  if (v.mapValue) { const o = {}; for (const k in (v.mapValue.fields || {})) o[k] = fsVal(v.mapValue.fields[k]); return o; }
  return null;
}
async function fsGetFull(env, path) {
  const r = await fetch('https://firestore.googleapis.com/v1/projects/' + env.FIREBASE_PROJECT_ID + '/databases/(default)/documents/' + path, {headers: {Authorization: 'Bearer ' + await accessToken(env)}});
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('firestore ' + r.status);
  const f = (await r.json()).fields || {}, o = {};
  for (const k in f) o[k] = fsVal(f[k]);
  return o;
}
/* تحويلات ذرّية على مستند اللاعب (increment / appendMissingElements) — بتفشل لو المستند مش موجود */
async function fsTransform(env, path, transforms) {
  const doc = 'projects/' + env.FIREBASE_PROJECT_ID + '/databases/(default)/documents/' + path;
  const r = await fetch('https://firestore.googleapis.com/v1/' + doc.split('/documents/')[0] + '/documents:commit', {
    method: 'POST', headers: {Authorization: 'Bearer ' + await accessToken(env), 'Content-Type': 'application/json'},
    body: JSON.stringify({writes: [{transform: {document: doc, fieldTransforms: transforms}, currentDocument: {exists: true}}]}),
  });
  if (!r.ok) throw new Error('commit ' + r.status + ' ' + (await r.text().catch(() => '')).slice(0, 160));
}
/* تعديل حقول نصّية في مستند اللاعب (بعد التأكد من الصلاحية) */
async function fsPatchStr(env, path, fields) {
  const doc = 'projects/' + env.FIREBASE_PROJECT_ID + '/databases/(default)/documents/' + path, f = {};
  for (const k in fields) f[k] = {stringValue: String(fields[k])};
  const r = await fetch('https://firestore.googleapis.com/v1/' + doc.split('/documents/')[0] + '/documents:commit', {
    method: 'POST', headers: {Authorization: 'Bearer ' + await accessToken(env), 'Content-Type': 'application/json'},
    body: JSON.stringify({writes: [{update: {name: doc, fields: f}, updateMask: {fieldPaths: Object.keys(fields)}, currentDocument: {exists: true}}]}),
  });
  if (!r.ok) throw new Error('commit ' + r.status + ' ' + (await r.text().catch(() => '')).slice(0, 160));
}
/* الأفاتار المخصص: صورة جاهزة (webp/png/jpeg) متقصوصة 1:1 من الجهاز — اتحفظت في D1 وبتتقدّم من GET /cav/<uid>?v=<رقم النسخة> بكاش دائم */
const CAV_ITEM = 'cu_avatar', CAV_MAX = 150 * 1024;
function cavSniff(b) {
  if (b.length > 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp';
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  return '';
}
const wPub = sl => ({id: sl.id, icon: sl.icon, label: sl.label, c: sl.c || ''});
async function processWheel(env) {
  const cfg = await wheelCfg(env), now = Date.now();
  const {results} = await env.DB.prepare('SELECT uid FROM wheel WHERE nt=0 AND last<=?1 LIMIT 40').bind(now - cfg.cd * 86400e3).all();
  for (const r of (results || [])) {
    const {results: tk} = await env.DB.prepare('SELECT token FROM tokens WHERE uid=?').bind(r.uid).all();
    const n = {type: 'wheel', title: '🎡 عجلة الحظ فتحت!', body: 'لفّ دلوقتي واكسب جوايز ونقاط وعملات', url: '/shop?wheel=1'};
    await Promise.all((tk || []).map(t => sendFcm(env, t.token, n).catch(() => false)));
    await env.DB.prepare('UPDATE wheel SET nt=1 WHERE uid=?').bind(r.uid).run();
  }
}

/* ---------- أكواد الهدايا ---------- */
const CODE_ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const codeNorm = v => String(v || '').toUpperCase().replace(/[\s_]+/g, '').replace(/[^A-Z0-9-]/g, '').slice(0, 32);
function codeGen() {
  const a = new Uint8Array(8); crypto.getRandomValues(a);
  const c = Array.from(a, x => CODE_ALPHA[x % CODE_ALPHA.length]).join('');
  return 'GZ-' + c.slice(0, 4) + '-' + c.slice(4);
}
async function codeRollback(env, code, uid) {
  await env.DB.prepare('DELETE FROM code_use WHERE code=?1 AND uid=?2').bind(code, uid).run().catch(() => {});
  await env.DB.prepare('UPDATE codes SET used=MAX(used-1,0) WHERE code=?1').bind(code).run().catch(() => {});
}

/* ---------- تنظيف حسابات Ghost ---------- */
const GH_SUFFIX = '@ghost.gzarena.app';
const ghDefault = () => ({on: false, days: 60, cur: '', last: 0, deleted: 0, lastRun: 0});
async function ghCfg(env) {
  const r = await env.DB.prepare("SELECT v FROM kv WHERE k='ghost_clean'").first();
  let o = {}; try { o = r ? JSON.parse(r.v) : {}; } catch {}
  const d = ghDefault();
  return {on: o.on === true, days: Math.min(365, Math.max(14, Math.round(+o.days || d.days))), cur: String(o.cur || ''), last: +o.last || 0, deleted: +o.deleted || 0, lastRun: +o.lastRun || 0};
}
const ghSave = (env, c) => env.DB.prepare("INSERT INTO kv(k,v) VALUES('ghost_clean',?1) ON CONFLICT(k) DO UPDATE SET v=?1").bind(JSON.stringify(c)).run();
async function ghBatch(env, token, size) {
  const u = 'https://identitytoolkit.googleapis.com/v1/projects/' + env.FIREBASE_PROJECT_ID + '/accounts:batchGet?maxResults=' + size + (token ? '&nextPageToken=' + encodeURIComponent(token) : '');
  const r = await fetch(u, {headers: {Authorization: 'Bearer ' + await accessToken(env, SCOPE_AUTH)}});
  if (!r.ok) throw new Error('batchGet ' + r.status + ' ' + (await r.text().catch(() => '')).slice(0, 120));
  const j = await r.json();
  return {users: j.users || [], next: j.nextPageToken || ''};
}
/* بيمسح بيانات اللاعب من Firestore بـcommit واحد (المستند + اليوزرنيم + الحضور + عيّنة من المجموعات الفرعية) */
async function ghWipeDocs(env, uid) {
  const base = 'projects/' + env.FIREBASE_PROJECT_ID + '/databases/(default)/documents/';
  const dels = [base + 'users/' + uid, base + 'presence/' + uid];
  const u = await fsGetFull(env, 'users/' + uid).catch(() => null);
  const un = u && String(u.username || '').toLowerCase();
  if (un && /^gz_[a-z0-9_]{1,13}$/.test(un)) dels.push(base + 'usernames/' + un);
  const tok = await accessToken(env);
  for (const sub of ['friends', 'accs', 'pokes', 'invites']) {
    try {
      const r = await fetch('https://firestore.googleapis.com/v1/' + base + 'users/' + uid + '/' + sub + '?pageSize=50&mask.fieldPaths=__name__', {headers: {Authorization: 'Bearer ' + tok}});
      if (r.ok) for (const d of ((await r.json()).documents || [])) dels.push(d.name);
    } catch {}
  }
  const r = await fetch('https://firestore.googleapis.com/v1/' + base.replace(/documents\/$/, '') + 'documents:commit', {
    method: 'POST', headers: {Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json'}, body: JSON.stringify({writes: dels.map(d => ({delete: d}))}),
  });
  if (!r.ok) throw new Error('wipe ' + r.status);
  return dels.length;
}
/* فحص صفحات من حسابات Auth. dry=true بيعدّ بس ومابيمسحش. limit = أقصى عدد حسابات للمسح */
async function ghScan(env, cfg, {pages, limit, dry}) {
  const cut = Date.now() - cfg.days * 86400e3;
  let tok = dry ? '' : cfg.cur, seen = 0, ghosts = 0, stale = 0, del = 0, sample = [];
  for (let i = 0; i < pages; i++) {
    const pg = await ghBatch(env, tok, 1000);
    for (const a of pg.users) {
      seen++;
      if (!String(a.email || '').toLowerCase().endsWith(GH_SUFFIX)) continue;
      ghosts++;
      const lt = +a.lastLoginAt || +a.createdAt || 0;
      if (!lt || lt > cut) continue;
      stale++;
      if (sample.length < 5) sample.push({id: String(a.email).split('@')[0], days: Math.floor((Date.now() - lt) / 86400e3)});
      if (!dry && del < limit) {
        try {
          await ghWipeDocs(env, a.localId);
          await idtCall(env, 'delete', {localId: a.localId});
          del++;
        } catch (e) { console.log('ghost del', e && e.message); }
      }
    }
    tok = pg.next;
    if (!tok) break;
    if (!dry && del >= limit) break;
  }
  return {seen, ghosts, stale, del, sample, next: tok, more: !!tok};
}
async function processGhost(env) {
  const cfg = await ghCfg(env), now = Date.now();
  if (!cfg.on || now - cfg.lastRun < 5 * 60e3) return;
  cfg.lastRun = now;
  const r = await ghScan(env, cfg, {pages: 3, limit: 4, dry: false});
  /* لو مسحنا حسابات بنرجع لنفس الصفحة عشان مانفوّتش حد، وإلا بنكمّل للصفحة اللي بعدها */
  cfg.cur = r.del > 0 ? cfg.cur : r.next;
  cfg.deleted += r.del; cfg.last = now;
  await ghSave(env, cfg);
  if (r.del) await adminLog(env, 'ghost-clean:' + r.del, '', '', '');
}

/* ---------- صحة الموقع: عدّاد القراءات/الكتابات (تقديري — بيتجمّع من المتصفحات، من غير Cloud Monitoring لأنه محتاج دفع) ---------- */
async function usageStats(env) {
  const now = Date.now(), h0 = Math.floor(now / 36e5) - 23;
  const rows = (await env.DB.prepare('SELECT h, k, r, w FROM usage WHERE h>=?1').bind(h0).all()).results || [];
  const byH = {}, byK = {};
  for (const x of rows) { (byH[x.h] = byH[x.h] || {r: 0, w: 0}); byH[x.h].r += x.r; byH[x.h].w += x.w; (byK[x.k] = byK[x.k] || {k: x.k, r: 0, w: 0}); byK[x.k].r += x.r; byK[x.k].w += x.w; }
  const reads = [], writes = [];
  for (let h = h0; h <= h0 + 23; h++) { const t = (h + 1) * 36e5; reads.push({t, v: (byH[h] || {}).r || 0}); writes.push({t, v: (byH[h] || {}).w || 0}); }
  const top = Object.values(byK).sort((a, b) => b.r - a.r).slice(0, 12);
  return {ok: true, est: true, reads, writes, top};
}
async function siteHealth(env) {
  const now = Date.now(), out = {now}, one = async (sql, ...a) => { try { return await env.DB.prepare(sql).bind(...a).first(); } catch { return null; } };
  const cl = await one("SELECT v FROM kv WHERE k='cron_last'");
  out.cronLast = cl ? +cl.v : 0;
  const g = async (k, sql, ...a) => { const r = await one(sql, ...a); out[k] = r ? +r.n : null; };
  await Promise.all([
    g('tokens', 'SELECT COUNT(*) n FROM tokens'), g('tokenUsers', 'SELECT COUNT(DISTINCT uid) n FROM tokens'),
    g('wheel24', 'SELECT COUNT(*) n FROM wheel_log WHERE t>?1', now - 864e5), g('codes', 'SELECT COUNT(*) n FROM codes'),
    g('codeUses24', 'SELECT COUNT(*) n FROM code_use WHERE t>?1', now - 864e5), g('adminEv24', 'SELECT COUNT(*) n FROM admin_log WHERE t>?1', now - 864e5),
  ]);
  try { const t = Date.now(); await fsGet(env, 'config/shopv'); out.fs = {ok: true, ms: Date.now() - t}; } catch (e) { out.fs = {ok: false, err: String(e && e.message || e).slice(0, 120)}; }
  try { const t = Date.now(); await ghBatch(env, '', 1); out.auth = {ok: true, ms: Date.now() - t}; } catch (e) { out.auth = {ok: false, err: String(e && e.message || e).slice(0, 120)}; }
  try { out.mon = await usageStats(env); } catch (e) { out.mon = {ok: false, err: String(e && e.message || e).slice(0, 120)}; }
  return out;
}

/* ---------- D1 ---------- */
let READY = false;
async function ensureDb(env) {
  if (READY) return;
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS tokens(uid TEXT, token TEXT PRIMARY KEY, updated INTEGER)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_tokens_uid ON tokens(uid)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS notif_log(k TEXT PRIMARY KEY, t INTEGER)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS usage(h INTEGER, k TEXT, r INTEGER, w INTEGER, PRIMARY KEY(h,k))'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS admin_devices(id TEXT PRIMARY KEY, uid TEXT, label TEXT, ua TEXT, scr TEXT, tz TEXT, lang TEXT, ip TEXT, cc TEXT, city TEXT, asn TEXT, first INTEGER, last INTEGER, n INTEGER DEFAULT 1, trusted INTEGER DEFAULT 0)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS admin_log(id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, ev TEXT, dev TEXT, ip TEXT, cc TEXT)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS wheel(uid TEXT PRIMARY KEY, last INTEGER, nt INTEGER DEFAULT 0)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS codes(code TEXT PRIMARY KEY, gz INTEGER DEFAULT 0, xp INTEGER DEFAULT 0, items TEXT DEFAULT \'[]\', max INTEGER DEFAULT 0, used INTEGER DEFAULT 0, exp INTEGER DEFAULT 0, active INTEGER DEFAULT 1, note TEXT DEFAULT \'\', t INTEGER)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS code_use(code TEXT, uid TEXT, t INTEGER, PRIMARY KEY(code, uid))'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS code_try(uid TEXT, t INTEGER)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS cav(uid TEXT PRIMARY KEY, ct TEXT, d TEXT, ver INTEGER DEFAULT 0, t INTEGER)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS wheel_log(id INTEGER PRIMARY KEY AUTOINCREMENT, uid TEXT, t INTEGER, kind TEXT, amt INTEGER, item TEXT)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS camp(id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, body TEXT, url TEXT, cur TEXT, status TEXT, sent INTEGER DEFAULT 0, created INTEGER)'),
  ]);
  /* أعمدة جديدة لجدول الأجهزة (نوع الجهاز والدولة) — لو موجودة قبل كده الأمر بيفشل وبنتجاهله */
  for (const c of ['ua TEXT', 'cc TEXT']) { try { await env.DB.prepare('ALTER TABLE tokens ADD COLUMN ' + c).run(); } catch {} }
  READY = true;
}

/* ---------- FCM ---------- */
async function sendFcm(env, token, n) {
  const r = await fetch('https://fcm.googleapis.com/v1/projects/' + env.FIREBASE_PROJECT_ID + '/messages:send', {
    method: 'POST',
    headers: {Authorization: 'Bearer ' + await accessToken(env), 'Content-Type': 'application/json'},
    body: JSON.stringify({message: {
      token,
      notification: {title: n.title, body: n.body},
      data: {type: n.type, url: n.url || '/'},
      android: {priority: 'HIGH', ttl: '3600s', notification: {icon: 'ic_stat_icon', color: '#8B3DFF', channel_id: 'gz_default', tag: n.tag || n.type}},
    }}),
  });
  if (r.ok) return true;
  const t = await r.text();
  /* جهاز اتشال/التوكن بايظ → نمسحه */
  if (r.status === 404 || /UNREGISTERED|INVALID_ARGUMENT/.test(t)) await env.DB.prepare('DELETE FROM tokens WHERE token=?').bind(token).run();
  console.log('fcm fail', r.status, t.slice(0, 200));
  return false;
}


/* ---------- الإشعارات التلقائية ---------- */
const AUTO_DEF = {
  quiet: {from: 23, to: 9},          /* ساعات الهدوء (توقيت القاهرة): مفيش إشعار تلقائي */
  quests: {on: true, h: 11},         /* مهام اليوم الجديدة */
  evening: {on: true, h: 20},        /* تذكير المساء */
  weekStart: {on: true, h: 13},      /* السبت: تحدي الأسبوع الجديد */
  weekEnd: {on: true, h: 18},        /* الجمعة: آخر يوم */
  weekend: {on: false, h: 19},       /* الخميس: دعوة ويك إند */
  shop: {on: true, h: 0},            /* عناصر جديدة في المتجر (بيتجمّع 10 دقايق) */
  overtake: {on: true, h: 0},        /* لاعب من أعلى 5 XP اتخطّى */
  event1h: {on: true, h: 0},         /* فعالية/بطولة هتبدأ بعد ساعة */
  comeback: {on: true, h: 19},       /* وحشتنا: لاعب غايب 3–14 يوم (رسالة شخصية، مرة كل 7 أيام) */
};
const AUTO_MSG = {
  quests: {url: '/', list: [
    ['🎯 مهام النهارده جاهزة', '3 مهام جديدة وXP مستنيك — ابدأ بأسهلها'],
    ['🎯 يوم جديد ومهام جديدة', 'خلّصهم كلهم واستلم المكافآت'],
    ['⚡ مهامك اتجددت', 'العب كام جولة وخد XP إضافي']]},
  evening: {url: '/', list: [
    ['🔥 لسه عندك مهام النهارده', 'استلم XP قبل ما تتجدد'],
    ['🎮 وقت اللعب', 'ادخل غرفة مع صحابك أو خلّص مهامك'],
    ['🏆 دقايق بس', 'كمّل مهامك وتحدي الأسبوع النهارده'],
    ['🔥 سلسلة الأيام', 'استلم مكافأة النهارده قبل ما سلسلتك تتقطع']]},
  weekStart: {url: '/', list: [['🏆 تحدي الأسبوع الجديد بدأ', 'افتح الرئيسية وشوف التحدي ومكافأته']]},
  weekEnd: {url: '/', list: [['⏳ آخر يوم في تحدي الأسبوع', 'كمّل تحديك واستلم المكافأة قبل ما يتجدد']]},
  weekend: {url: '/games', list: [['🎉 ويك إند الألعاب', 'ادخل غرفة مع صحابك دلوقتي']]},
  /* دي بتتبعت بالأحداث (مش بالجدول) — موجودة هنا لزرار التجربة */
  shop: {url: '/shop', list: [['🛍️ جديد في المتجر', 'عناصر جديدة اتضافت — الحق قبل ما تخلص']]},
  overtake: {url: '/leaderboard', list: [['😮 اتخطّيت في المتصدرين', 'لاعب عدّاك في أعلى 5 — رجّع مكانك']]},
  event1h: {url: '/events', list: [['📅 فعالية هتبدأ بعد ساعة', 'جهّز نفسك وادخل مع الناس']]},
  comeback: {url: '/', list: [['🎮 وحشتنا في GZ Arena', 'فيه مهام يومية مستنياك — ادخل خد XP بسهولة']]},
};
const mergeAuto = o => {
  const c = JSON.parse(JSON.stringify(AUTO_DEF)), hr = v => Math.max(0, Math.min(23, v | 0));
  if (o && typeof o === 'object') {
    for (const k of Object.keys(AUTO_DEF)) {
      if (!o[k]) continue;
      if (k === 'quiet') { c.quiet = {from: hr(o.quiet.from), to: hr(o.quiet.to)}; continue; }
      c[k] = {on: !!o[k].on, h: hr(o[k].h)};
    }
  }
  return c;
};
const getAuto = async env => {
  const r = await env.DB.prepare("SELECT v FROM kv WHERE k='auto'").first();
  try { return mergeAuto(r && JSON.parse(r.v)); } catch { return mergeAuto(null); }
};
/* توقيت القاهرة (بيراعي التوقيت الصيفي) */
const cairoNow = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {timeZone: 'Africa/Cairo', hour: '2-digit', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour12: false}).formatToParts(new Date()).map(x => [x.type, x.value]));
  return {h: (+p.hour) % 24, wd: p.weekday, day: p.year + p.month + p.day};
};
const inQuiet = (h, q) => q.from === q.to ? false : (q.from < q.to ? (h >= q.from && h < q.to) : (h >= q.from || h < q.to));
const WD = {quests: null, evening: null, weekStart: 'Sat', weekEnd: 'Fri', weekend: 'Thu'};
const pickMsg = (name, day) => { const l = AUTO_MSG[name].list; return l[(+day.slice(-4) + name.length) % l.length]; };

async function startCampaign(env, name, extra) {
  const [title, body] = pickMsg(name, extra.day);
  await env.DB.prepare("INSERT INTO camp(title,body,url,cur,status,created) VALUES(?1,?2,?3,'','run',?4)").bind(title, body, AUTO_MSG[name].url, Date.now()).run();
}
/* بيجدول اللي وقته جه: كل نوع مرة في اليوم، ومش في ساعات الهدوء، وبحد أقصى 2 إشعار تلقائي في اليوم */
async function scheduleAuto(env) {
  const cfg = await getAuto(env), t = cairoNow();
  if (inQuiet(t.h, cfg.quiet)) return;
  for (const name of Object.keys(WD)) {
    const c = cfg[name];
    if (!c.on || c.h !== t.h || (WD[name] && WD[name] !== t.wd)) continue;
    const cnt = await env.DB.prepare("SELECT COUNT(*) AS n FROM notif_log WHERE k LIKE ?1").bind('auto:' + t.day + ':%').first();
    if ((cnt && cnt.n) >= 2) return;
    const ins = await env.DB.prepare('INSERT OR IGNORE INTO notif_log(k,t) VALUES(?1,?2)').bind('auto:' + t.day + ':' + name, Date.now()).run();
    if (ins.meta.changes) await startCampaign(env, name, {day: t.day});
  }
}
async function startCamp(env, title, body, url) {
  await env.DB.prepare("INSERT INTO camp(title,body,url,cur,status,created) VALUES(?1,?2,?3,'','run',?4)").bind(title, body, url, Date.now()).run();
}
/* المتجر: الأدمن لما يضيف عنصر الموقع بيبعت حدث (/auto {event:'shop'}) — بنجمّع اللي اتضاف وبنبعت إشعار واحد بعد 10 دقايق هدوء */
async function processShop(env, cfg, t) {
  if (!cfg.shop.on || inQuiet(t.h, cfg.quiet)) return;
  const row = await env.DB.prepare("SELECT v FROM kv WHERE k='pend_shop'").first();
  if (!row) return;
  let p; try { p = JSON.parse(row.v); } catch { await env.DB.prepare("DELETE FROM kv WHERE k='pend_shop'").run(); return; }
  if (Date.now() - p.last < 10 * 60e3) return;
  let ok = false;
  for (const i of [1, 2]) { /* بحد أقصى إشعارين متجر في اليوم */
    const ins = await env.DB.prepare('INSERT OR IGNORE INTO notif_log(k,t) VALUES(?1,?2)').bind('shop:' + t.day + ':' + i, Date.now()).run();
    if (ins.meta.changes) { ok = true; break; }
  }
  await env.DB.prepare("DELETE FROM kv WHERE k='pend_shop'").run();
  if (!ok) return;
  const body = p.n === 1 && p.names && p.names[0] ? clean(p.names[0], 40) + ' نزل دلوقتي — الحق قبل ما يخلص' : p.n + ' عناصر جديدة اتضافت في المتجر — شوفهم';
  await startCamp(env, '🛍️ جديد في المتجر', body, '/shop');
}
/* الفعاليات: أي فعالية/بطولة موعدها بعد 50–60 دقيقة (مرة واحدة لكل فعالية) */
async function processEvents(env, cfg, t) {
  if (!cfg.event1h.on || inQuiet(t.h, cfg.quiet)) return;
  const now = Date.now(), f = (op, v) => ({fieldFilter: {field: {fieldPath: 'date'}, op, value: {integerValue: String(v)}}});
  const evs = await fsQuery(env, {from: [{collectionId: 'events'}], where: {compositeFilter: {op: 'AND', filters: [f('GREATER_THAN_OR_EQUAL', now + 50 * 60e3), f('LESS_THAN_OR_EQUAL', now + 60 * 60e3)]}}, limit: 5});
  for (const e of evs) {
    const ins = await env.DB.prepare('INSERT OR IGNORE INTO notif_log(k,t) VALUES(?1,?2)').bind('ev:' + e.id, now).run();
    if (!ins.meta.changes) continue;
    await startCamp(env, '📅 ' + clean(e.title, 40) + ' هتبدأ بعد ساعة', e.prize ? 'الجايزة: ' + clean(e.prize, 50) + ' — ادخل وشارك' : 'جهّز نفسك وشارك مع الناس', '/events');
  }
}
/* وحشتنا: أجهزة اللاعب ما فتحتش من 3–14 يوم → رسالة شخصية (مرة كل 7 أيام). آخر نشاط = أحدث tokens.updated للاعب (التطبيق بيسجّل نفسه كل فتحة) */
const CB_MSG = [
  [3, '🎮 وحشتنا في GZ Arena', 'فيه 3 مهام يومية مستنياك — ادخل خد XP بسهولة'],
  [7, '🔥 رجّع سلسلتك', 'فاتك كام يوم — ابدأ سلسلة جديدة وخد مكافأة كل يوم'],
  [11, '👋 لسه فاكرينك', 'مواسم وألعاب جديدة اتضافت — تعالى شوفها']];
async function processComeback(env, cfg, t) {
  if (!cfg.comeback.on || inQuiet(t.h, cfg.quiet) || t.h !== cfg.comeback.h) return;
  const now = Date.now();
  const rows = (await env.DB.prepare("SELECT uid, MAX(updated) AS u FROM tokens GROUP BY uid HAVING u < ?1 AND u > ?2 AND uid NOT IN (SELECT substr(k,4) FROM notif_log WHERE k LIKE 'cb:%' AND t > ?3) LIMIT 12")
    .bind(now - 3 * 864e5, now - 14 * 864e5, now - 7 * 864e5).all()).results || [];
  for (const r of rows) {
    const ins = await env.DB.prepare('INSERT INTO notif_log(k,t) VALUES(?1,?2) ON CONFLICT(k) DO UPDATE SET t=?2 WHERE t<?3').bind('cb:' + r.uid, now, now - 7 * 864e5).run();
    if (!ins.meta.changes) continue;
    const days = Math.floor((now - r.u) / 864e5), m = [...CB_MSG].reverse().find(x => days >= x[0]) || CB_MSG[0];
    const toks = (await env.DB.prepare('SELECT token FROM tokens WHERE uid=?1 ORDER BY updated DESC LIMIT 3').bind(r.uid).all()).results || [];
    await Promise.all(toks.map(k => sendFcm(env, k.token, {type: 'auto', title: m[1], body: m[2], url: '/', tag: 'cb'})));
  }
}
/* بيبعت دفعة من أقدم حملة شغّالة */
async function runCampaign(env) {
  const c = await env.DB.prepare("SELECT * FROM camp WHERE status='run' ORDER BY id LIMIT 1").first();
  if (!c) return;
  if (Date.now() - c.created > 6 * 3600e3) { await env.DB.prepare("UPDATE camp SET status='expired' WHERE id=?").bind(c.id).run(); return; }
  const size = batchSize(env);
  const rows = (await env.DB.prepare('SELECT token FROM tokens WHERE token > ?1 ORDER BY token LIMIT ?2').bind(c.cur || '', size).all()).results || [];
  const n = {type: 'auto', title: c.title, body: c.body, url: c.url, tag: 'a' + c.id};
  let sent = 0;
  await Promise.all(rows.map(async r => { if (await sendFcm(env, r.token, n)) sent++; }));
  const done = rows.length < size;
  await env.DB.prepare('UPDATE camp SET cur=?1, sent=sent+?2, status=?3 WHERE id=?4').bind(rows.length ? rows[rows.length - 1].token : c.cur, sent, done ? 'done' : 'run', c.id).run();
  if (done) await env.DB.prepare('DELETE FROM camp WHERE created < ?').bind(Date.now() - 7 * 864e5).run();
}

const clean = (s, n = 40) => String(s || 'لاعب').replace(/[\u0000-\u001f<>]/g, '').slice(0, n);

async function buildNotification(env, from, type, to, rid) {
  const me = await fsGet(env, 'users/' + from), name = clean(me && me.name);
  if (type === 'friend_request') {
    if (!await fsGet(env, 'requests/' + from + '_' + to)) return null;
    return {type, title: 'طلب صداقة جديد 👋', body: name + ' بعتلك طلب صداقة', url: '/profile/' + from};
  }
  if (type === 'friend_accept') {
    const f = await fsGet(env, 'users/' + from + '/friends/' + to);
    if (!f || Date.now() - (+f.t || 0) > 5 * 60 * 1000) return null;
    return {type, title: 'بقيتوا أصحاب 🎉', body: name + ' قبل طلب الصداقة بتاعك', url: '/profile/' + from};
  }
  if (type === 'poke') {
    const fr = await fsGet(env, 'users/' + to + '/friends/' + from), pk = await fsGet(env, 'users/' + to + '/pokes/' + from);
    if (!fr || !pk || Date.now() - (+pk.t || 0) > 2 * 60 * 1000) return null;
    return {type, title: '👋 نكزة!', body: name + ' نكزك — ادخل شوفه', url: '/profile/' + from};
  }
  if (type === 'invite') {
    const inv = await fsGet(env, 'users/' + to + '/invites/' + from);
    if (!inv || Date.now() - (+inv.t || 0) > 3 * 60 * 1000) return null;
    const room = String(inv.rid || rid || '').replace(/[^\w-]/g, '').slice(0, 60);
    if (!room) return null;
    return {type, title: 'دعوة للعب 🎮', body: name + ' بيدعوك للعب ' + (GAMES[inv.gm] || ''), url: '/room/' + room};
  }
  if (type === 'gift') {
    /* rid = معرّف العنصر؛ الهدية لازم تكون موجودة وللمستلم ومن المرسل وجديدة (أقل من 3 دقايق) */
    const item = String(rid || '').replace(/[^\w-]/g, '').slice(0, 80);
    const g = item && await fsGet(env, 'gifts/' + from + '_' + item);
    if (!g || g.to !== to || g.item !== item || Date.now() - (+g.t || 0) > 3 * 60 * 1000) return null;
    const it = await fsGet(env, 'shop/' + item);
    return {type, title: '🎁 وصلتك هدية!', body: name + ' بعتلك ' + clean(it && it.name, 40) + ' — ادخل استلمها', url: '/shop'};
  }
  if (type === 'overtake') {
    /* المستلم لازم يكون في أعلى 5 XP، والمرسل (اللي عدّاه) XP بتاعه أعلى منه */
    const top = await fsQuery(env, {from: [{collectionId: 'users'}], orderBy: [{field: {fieldPath: 'xp'}, direction: 'DESCENDING'}], limit: 5});
    const tgt = top.find(u => u.id === to);
    if (!tgt || !me || !(+me.xp > +tgt.xp)) return null;
    return {type, title: '😮 اتخطّيت في المتصدرين', body: name + ' عدّاك في أعلى 5 — رجّع مكانك!', url: '/leaderboard'};
  }
  return null;
}

/* ---------- هوية الأدمن ----------
   بعد أول تفعيل (/admin/claim) بيتخزّن uid الأدمن في D1 والصلاحية بتبقى بالـuid بس — الإيميل مابقاش بيدّي أي صلاحية،
   فلو الأدمن غيّر إيميله وحد سجّل بالإيميل القديم مش هيبقى أدمن. قبل التفعيل بس بنقبل ADMIN_EMAIL. */
const adminUid = async env => { const r = await env.DB.prepare("SELECT v FROM kv WHERE k='admin_uid'").first(); return r ? r.v : ''; };
const emailIsAdmin = (env, claims) => !!env.ADMIN_EMAIL && String(claims.email || '').toLowerCase() === String(env.ADMIN_EMAIL).trim().toLowerCase();
async function isAdminReq(env, claims) { const au = await adminUid(env); return au ? claims.sub === au : emailIsAdmin(env, claims); }
const IDT = env => 'https://identitytoolkit.googleapis.com/v1/projects/' + env.FIREBASE_PROJECT_ID + '/accounts:';
async function idtCall(env, op, body) {
  const r = await fetch(IDT(env) + op, {method: 'POST', headers: {Authorization: 'Bearer ' + await accessToken(env, SCOPE_AUTH), 'Content-Type': 'application/json'}, body: JSON.stringify(body)});
  const t = await r.text();
  if (!r.ok) throw new Error('idt ' + op + ' ' + r.status + ' ' + t.slice(0, 160));
  try { return JSON.parse(t); } catch { return {}; }
}
const adminLog = (env, ev, dev, ip, cc) => env.DB.prepare('INSERT INTO admin_log(t,ev,dev,ip,cc) VALUES(?1,?2,?3,?4,?5)').bind(Date.now(), ev, dev || '', ip || '', cc || '').run().catch(() => {});

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil((async () => {
      try {
        await ensureDb(env); await scheduleAuto(env);
        await env.DB.prepare("INSERT INTO kv(k,v) VALUES('cron_last',?1) ON CONFLICT(k) DO UPDATE SET v=?1").bind(String(Date.now())).run().catch(() => {});
        const cfg = await getAuto(env), t = cairoNow();
        await processShop(env, cfg, t);
        try { await processEvents(env, cfg, t); } catch (e) { console.log('events error', e && e.message); }
        try { await processComeback(env, cfg, t); } catch (e) { console.log('comeback error', e && e.message); }
        try { await processWheel(env); } catch (e) { console.log('wheel cron error', e && e.message); }
        try { await processGhost(env); } catch (e) { console.log('ghost cron error', e && e.message); }
        await runCampaign(env);
      }
      catch (e) { console.log('cron error', e && e.message); }
    })());
  },
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, {status: 204, headers: cors(req)});
    if (req.method === 'GET' && url.pathname.startsWith('/cav/')) {
      const m = /^\/cav\/([A-Za-z0-9]{6,40})$/.exec(url.pathname), pub = {'Access-Control-Allow-Origin': '*', 'Cross-Origin-Resource-Policy': 'cross-origin', 'X-Content-Type-Options': 'nosniff'};
      if (!m) return new Response('not found', {status: 404, headers: pub});
      const ck = new Request(url.origin + '/cav/' + m[1] + '?v=' + String(url.searchParams.get('v') || '0').replace(/\D/g, '').slice(0, 9)), cache = caches.default, hit = await cache.match(ck);
      if (hit) return hit;
      await ensureDb(env);
      const row = await env.DB.prepare('SELECT ct, d FROM cav WHERE uid=?1').bind(m[1]).first();
      if (!row) return new Response('not found', {status: 404, headers: {...pub, 'Cache-Control': 'public, max-age=60'}});
      const bytes = Uint8Array.from(atob(row.d), c => c.charCodeAt(0));
      const res = new Response(bytes, {headers: {...pub, 'Content-Type': row.ct, 'Cache-Control': 'public, max-age=31536000, immutable'}});
      if (ctx && ctx.waitUntil) ctx.waitUntil(cache.put(ck, res.clone()));
      return res;
    }
    if (req.method === 'GET') return new Response('GZ Push OK', {headers: cors(req)});
    if (req.method !== 'POST') return json(req, {error: 'method'}, 405);
    try {
      const claims = await verifyIdToken(env, (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '')).catch(() => null);
      if (!claims) return json(req, {error: 'auth'}, 401);
      const uid = claims.sub;
      const b = await req.json().catch(() => ({}));
      await ensureDb(env);
      const isAdmin = await isAdminReq(env, claims);
      const ip = req.headers.get('CF-Connecting-IP') || '', cf = req.cf || {};

      if (url.pathname === '/register') {
        const token = String(b.token || '');
        if (token.length < 50 || token.length > 400) return json(req, {error: 'token'}, 400);
        const ua = String(req.headers.get('User-Agent') || '').slice(0, 140), cc = String(cf.country || '').slice(0, 3);
        try { await env.DB.prepare('INSERT INTO tokens(uid,token,updated,ua,cc) VALUES(?1,?2,?3,?4,?5) ON CONFLICT(token) DO UPDATE SET uid=?1, updated=?3, ua=?4, cc=?5').bind(uid, token, Date.now(), ua, cc).run(); }
        catch { await env.DB.prepare('INSERT INTO tokens(uid,token,updated) VALUES(?1,?2,?3) ON CONFLICT(token) DO UPDATE SET uid=?1, updated=?3').bind(uid, token, Date.now()).run(); }
        await env.DB.prepare('DELETE FROM tokens WHERE uid=?1 AND token NOT IN (SELECT token FROM tokens WHERE uid=?1 ORDER BY updated DESC LIMIT ?2)').bind(uid, MAX_TOKENS_PER_USER).run();
        return json(req, {ok: true});
      }

      if (url.pathname === '/usage') {
        const h = Math.floor(Date.now() / 36e5), st = [];
        for (const [kind, m] of [['r', b.r], ['w', b.w]]) {
          if (!m || typeof m !== 'object') continue;
          for (const [k, v] of Object.entries(m).slice(0, 40)) {
            const n = Math.min(200000, Math.max(0, Math.round(+v || 0))), key = String(k).replace(/[^A-Za-z0-9_\-?]/g, '').slice(0, 30) || '?';
            if (n) st.push(env.DB.prepare(kind === 'r' ? 'INSERT INTO usage(h,k,r,w) VALUES(?1,?2,?3,0) ON CONFLICT(h,k) DO UPDATE SET r=r+?3' : 'INSERT INTO usage(h,k,r,w) VALUES(?1,?2,0,?3) ON CONFLICT(h,k) DO UPDATE SET w=w+?3').bind(h, key, n));
          }
        }
        if (st.length) { await env.DB.batch(st.slice(0, 80)); if (Math.random() < 0.02) await env.DB.prepare('DELETE FROM usage WHERE h<?1').bind(h - 24 * 8).run(); }
        return json(req, {ok: true});
      }

      if (url.pathname === '/unregister') {
        await env.DB.prepare('DELETE FROM tokens WHERE token=?1 AND uid=?2').bind(String(b.token || ''), uid).run();
        return json(req, {ok: true});
      }

      if (url.pathname === '/notify') {
        const type = String(b.type || ''), to = String(b.to || '');
        if (!/^[\w-]{6,128}$/.test(to) || to === uid) return json(req, {error: 'to'}, 400);
        /* ريت ليمت: نفس النوع من نفس المرسل لنفس المستلم مرة كل 60 ثانية */
        const now = Date.now(), ov = type === 'overtake';
        const cfg = ov ? await getAuto(env) : null;
        if (ov && !cfg.overtake.on) return json(req, {ok: true, skipped: 'off'});
        const lim = async (k, ms) => (await env.DB.prepare('INSERT INTO notif_log(k,t) VALUES(?1,?2) ON CONFLICT(k) DO UPDATE SET t=?2 WHERE t<?3').bind(k, now, now - ms).run()).meta.changes;
        if (!ov && !await lim(type + ':' + uid + ':' + to, type === 'poke' ? 290000 : 60000)) return json(req, {ok: true, skipped: 'rate'});
        const n = await buildNotification(env, uid, type, to, b.rid);
        if (!n) return json(req, {error: 'not-found'}, 404);
        /* التخطّي: بعد التحقق، مرة كل 6 ساعات للاعب المستلم (مش بتتحرق بطلبات غلط) */
        if (ov && !await lim('ov:' + to, 6 * 3600e3)) return json(req, {ok: true, skipped: 'rate'});
        const {results} = await env.DB.prepare('SELECT token FROM tokens WHERE uid=?').bind(to).all();
        let sent = 0;
        await Promise.all((results || []).map(async r => { if (await sendFcm(env, r.token, n)) sent++; }));
        return json(req, {ok: true, sent});
      }

      if (url.pathname === '/cavatar') {
        if (b.op === 'del') {
          const target = isAdmin && b.uid ? String(b.uid) : uid;
          if (!/^[A-Za-z0-9]{6,40}$/.test(target)) return json(req, {error: 'uid'}, 400);
          await env.DB.prepare('DELETE FROM cav WHERE uid=?1').bind(target).run();
          const u = await fsGetFull(env, 'users/' + target).catch(() => null);
          if (u) {
            const f = {cuAv: ''};
            if (String(u.avatar || '').startsWith('img:cu/')) f.avatar = '😎';
            await fsPatchStr(env, 'users/' + target, f);
          }
          return json(req, {ok: true});
        }
        if (b.op !== 'put') return json(req, {error: 'op'}, 400);
        const mm = /^data:image\/(?:webp|png|jpeg);base64,([A-Za-z0-9+\/=]+)$/.exec(String(b.img || ''));
        if (!mm || mm[1].length > CAV_MAX * 1.4) return json(req, {error: 'img'}, 400);
        let bytes;
        try { bytes = Uint8Array.from(atob(mm[1]), c => c.charCodeAt(0)); } catch { return json(req, {error: 'img'}, 400); }
        const ct = cavSniff(bytes);
        if (!ct || bytes.length > CAV_MAX || bytes.length < 200) return json(req, {error: 'img'}, 400);
        const u = await fsGetFull(env, 'users/' + uid);
        if (!u) return json(req, {error: 'user'}, 404);
        if (u.banned) return json(req, {error: 'banned'}, 403);
        if (!Array.isArray(u.inv) || !u.inv.includes(CAV_ITEM)) return json(req, {error: 'notowned'}, 403);
        const old = await env.DB.prepare('SELECT ver, t FROM cav WHERE uid=?1').bind(uid).first();
        if (old && Date.now() - old.t < 20000) return json(req, {error: 'slow'}, 429);
        const ver = (old ? old.ver : 0) + 1;
        let bin = ''; for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
        await env.DB.prepare('INSERT INTO cav(uid,ct,d,ver,t) VALUES(?1,?2,?3,?4,?5) ON CONFLICT(uid) DO UPDATE SET ct=?2, d=?3, ver=?4, t=?5').bind(uid, ct, btoa(bin), ver, Date.now()).run();
        const val = 'img:cu/' + uid + '-' + ver;
        await fsPatchStr(env, 'users/' + uid, {cuAv: val});
        return json(req, {ok: true, v: ver, avatar: val});
      }

      if (url.pathname === '/wheel') {
        const cfg = await wheelCfg(env), cd = cfg.cd * 86400e3, now = Date.now();
        if (b.op === 'stats') {
          if (!isAdmin) return json(req, {error: 'forbidden'}, 403);
          const w7 = now - 7 * 86400e3;
          const {results} = await env.DB.prepare('SELECT kind, COUNT(*) n, SUM(amt) s FROM wheel_log WHERE t>?1 GROUP BY kind').bind(w7).all();
          const tot = await env.DB.prepare('SELECT COUNT(*) n FROM wheel_log').first(), pl = await env.DB.prepare('SELECT COUNT(*) n FROM wheel').first();
          const dy = await env.DB.prepare('SELECT CAST(t/86400000 AS INTEGER) d, COUNT(*) n FROM wheel_log WHERE t>?1 GROUP BY d ORDER BY d').bind(now - 14 * 86400e3).all();
          const un = await env.DB.prepare('SELECT COUNT(DISTINCT uid) n FROM wheel_log WHERE t>?1').bind(w7).first();
          const it = await env.DB.prepare("SELECT item, COUNT(*) n FROM wheel_log WHERE t>?1 AND item!='' GROUP BY item ORDER BY n DESC LIMIT 5").bind(w7).all();
          const op = await env.DB.prepare('SELECT COUNT(*) n FROM wheel WHERE last<=?1').bind(now - cd).first();
          return json(req, {ok: true, week: results || [], total: tot && tot.n, players: pl && pl.n, days: (dy.results || []).map(x => ({d: x.d, n: x.n})), uniq7: un && un.n, items: it.results || [], open: op && op.n, off: !!cfg.off, now});
        }
        if (b.op === 'recent') {
          if (!isAdmin) return json(req, {error: 'forbidden'}, 403);
          const {results} = await env.DB.prepare('SELECT uid, t, kind, amt, item FROM wheel_log ORDER BY id DESC LIMIT 15').all();
          return json(req, {ok: true, rows: results || []});
        }
        /* إعادة فتح العجلة: لاعب واحد (uid) أو الكل. اللاعب بيقدر يلف تاني على طول */
        if (b.op === 'reset') {
          if (!isAdmin) return json(req, {error: 'forbidden'}, 403);
          if (b.all === true) {
            const r = await env.DB.prepare('UPDATE wheel SET last=0, nt=0').run();
            await adminLog(env, 'wheel-reset-all', '', ip, cf.country);
            return json(req, {ok: true, n: (r.meta && r.meta.changes) || 0});
          }
          const t = String(b.uid || '');
          if (!/^[A-Za-z0-9]{10,40}$/.test(t)) return json(req, {error: 'uid'}, 400);
          const r = await env.DB.prepare('UPDATE wheel SET last=0, nt=0 WHERE uid=?1').bind(t).run();
          await adminLog(env, 'wheel-reset', t, ip, cf.country);
          return json(req, {ok: true, n: (r.meta && r.meta.changes) || 0});
        }
        if (cfg.off) return json(req, {error: 'off'}, 503);
        const row = await env.DB.prepare('SELECT last FROM wheel WHERE uid=?1').bind(uid).first();
        const last = row ? +row.last : 0, next = last ? last + cd : 0;
        if (b.op !== 'spin') return json(req, {ok: true, now, next, cd: cfg.cd, slices: cfg.slices.map(wPub)});
        if (next > now) return json(req, {error: 'cooldown', now, next}, 429);
        const u = await fsGetFull(env, 'users/' + uid);
        if (!u) return json(req, {error: 'no-profile'}, 404);
        if ((claims.firebase || {}).sign_in_provider === 'anonymous') return json(req, {error: 'guest'}, 403);
        if (/@ghost\.gzarena\.app$/i.test(String(claims.email || ''))) return json(req, {error: 'ghost'}, 403);
        /* حجز اللفّة بشكل ذرّي: لو طلبين جم مع بعض واحد بس بينجح */
        const claim = await env.DB.prepare('INSERT INTO wheel(uid,last,nt) VALUES(?1,?2,0) ON CONFLICT(uid) DO UPDATE SET last=?2, nt=0 WHERE last<=?3').bind(uid, now, now - cd).run();
        if (!claim.meta.changes) return json(req, {error: 'cooldown', now, next: now + cd}, 429);
        try {
          const idx = wPick(cfg.slices), sl = cfg.slices[idx];
          const cat = (sl.kind === 'item' || sl.kind === 'mystery') ? await wheelCatalog(env) : [];
          const pr = wResolve(sl, u, cat, false), tf = [];
          if (pr.kind === 'gz') tf.push({fieldPath: 'gz', increment: {integerValue: String(pr.amt)}});
          else if (pr.kind === 'xp') tf.push({fieldPath: 'xp', increment: {integerValue: String(pr.amt)}});
          else {
            tf.push({fieldPath: 'inv', appendMissingElements: {values: [{stringValue: pr.item}]}});
            if (pr.itype === 'avatar' && pr.file) tf.push({fieldPath: 'shAv', appendMissingElements: {values: [{stringValue: 'img:sh/' + pr.file}]}});
          }
          await fsTransform(env, 'users/' + uid, tf);
          await env.DB.prepare('INSERT INTO wheel_log(uid,t,kind,amt,item) VALUES(?1,?2,?3,?4,?5)').bind(uid, now, pr.kind, pr.amt || 0, pr.item || '').run();
          return json(req, {ok: true, idx, slice: wPub(sl), prize: pr, next: now + cd, now,
            after: {xp: (+u.xp || 0) + (pr.kind === 'xp' ? pr.amt : 0), gz: (+u.gz || 0) + (pr.kind === 'gz' ? pr.amt : 0)}});
        } catch (e) {
          /* فشل التطبيق: بنرجّع اللفّة للاعب */
          console.log('wheel apply', e && e.message);
          if (last) await env.DB.prepare('UPDATE wheel SET last=?2, nt=1 WHERE uid=?1').bind(uid, last).run();
          else await env.DB.prepare('DELETE FROM wheel WHERE uid=?1').bind(uid).run();
          return json(req, {error: 'apply-failed', detail: String(e && e.message || e).slice(0, 200)}, 502);
        }
      }

      if (url.pathname === '/code') {
        const now = Date.now();
        if (b.op && b.op !== 'redeem') {
          if (!isAdmin) return json(req, {error: 'forbidden'}, 403);
          if (b.op === 'list') {
            const {results} = await env.DB.prepare('SELECT code,gz,xp,items,max,used,exp,active,note,t FROM codes ORDER BY t DESC LIMIT 300').all();
            return json(req, {ok: true, now, rows: (results || []).map(x => ({...x, items: (() => { try { return JSON.parse(x.items); } catch { return []; } })()}))});
          }
          if (b.op === 'create') {
            const gz = Math.min(100000, Math.max(0, Math.round(+b.gz || 0))), xp = Math.min(100000, Math.max(0, Math.round(+b.xp || 0)));
            const items = [...new Set((Array.isArray(b.items) ? b.items : []).map(String))].filter(x => /^[\w.-]{1,80}$/.test(x)).slice(0, 10);
            const max = Math.min(100000, Math.max(0, Math.round(+b.max || 0))), exp = +b.exp > now ? Math.round(+b.exp) : 0;
            const note = String(b.note || '').slice(0, 80), cnt = Math.min(50, Math.max(1, Math.round(+b.count || 1)));
            if (!gz && !xp && !items.length) return json(req, {error: 'empty'}, 400);
            for (const id of items) if (!await fsGet(env, 'shop/' + id).catch(() => null)) return json(req, {error: 'no-item', item: id}, 400);
            let custom = b.code ? codeNorm(b.code) : '';
            if (custom && (custom.length < 4 || cnt > 1)) return json(req, {error: 'code'}, 400);
            const made = [];
            for (let i = 0; i < cnt; i++) {
              for (let tr = 0; tr < 6; tr++) {
                const c = custom || codeGen();
                const r = await env.DB.prepare('INSERT OR IGNORE INTO codes(code,gz,xp,items,max,used,exp,active,note,t) VALUES(?1,?2,?3,?4,?5,0,?6,1,?7,?8)').bind(c, gz, xp, JSON.stringify(items), max, exp, note, now).run();
                if (r.meta.changes) { made.push(c); break; }
                if (custom) return json(req, {error: 'exists'}, 409);
              }
            }
            await adminLog(env, 'code-create:' + made.length, '', ip, cf.country);
            return json(req, {ok: true, codes: made});
          }
          const c = codeNorm(b.code);
          if (b.op === 'toggle') {
            const r = await env.DB.prepare('UPDATE codes SET active=CASE WHEN active=1 THEN 0 ELSE 1 END WHERE code=?1').bind(c).run();
            return json(req, {ok: true, n: r.meta.changes});
          }
          if (b.op === 'delete') {
            await env.DB.prepare('DELETE FROM codes WHERE code=?1').bind(c).run();
            await env.DB.prepare('DELETE FROM code_use WHERE code=?1').bind(c).run();
            await adminLog(env, 'code-delete', c, ip, cf.country);
            return json(req, {ok: true});
          }
          if (b.op === 'who') {
            const {results} = await env.DB.prepare('SELECT uid,t FROM code_use WHERE code=?1 ORDER BY t DESC LIMIT 30').bind(c).all();
            const rows = [];
            for (const x of (results || [])) { const u = await fsGet(env, 'users/' + x.uid).catch(() => null); rows.push({uid: x.uid, t: x.t, name: u && u.name || '', un: u && u.username || ''}); }
            return json(req, {ok: true, rows});
          }
          return json(req, {error: 'op'}, 400);
        }
        /* ---- استخدام كود (لاعب) ---- */
        if ((claims.firebase || {}).sign_in_provider === 'anonymous') return json(req, {error: 'guest'}, 403);
        if (/@ghost\.gzarena\.app$/i.test(String(claims.email || ''))) return json(req, {error: 'ghost'}, 403);
        const code = codeNorm(b.code);
        if (code.length < 4) return json(req, {error: 'invalid'}, 400);
        const tr = await env.DB.prepare('SELECT COUNT(*) n FROM code_try WHERE uid=?1 AND t>?2').bind(uid, now - 600e3).first();
        if (tr && tr.n >= 8) return json(req, {error: 'rate'}, 429);
        const bad = async e => { await env.DB.prepare('INSERT INTO code_try(uid,t) VALUES(?1,?2)').bind(uid, now).run(); env.DB.prepare('DELETE FROM code_try WHERE t<?1').bind(now - 3600e3).run().catch(() => {}); return json(req, {error: e}, 400); };
        const row = await env.DB.prepare('SELECT * FROM codes WHERE code=?1').bind(code).first();
        if (!row || !row.active) return bad('invalid');
        if (row.exp > 0 && row.exp < now) return json(req, {error: 'expired'}, 400);
        if (row.max > 0 && row.used >= row.max) return json(req, {error: 'full'}, 400);
        if (await env.DB.prepare('SELECT 1 x FROM code_use WHERE code=?1 AND uid=?2').bind(code, uid).first()) return json(req, {error: 'used'}, 400);
        const u = await fsGetFull(env, 'users/' + uid);
        if (!u) return json(req, {error: 'no-profile'}, 404);
        let ids = []; try { ids = JSON.parse(row.items || '[]'); } catch {}
        const give = [], tf = [];
        for (const id of ids) {
          const it = await fsGetFull(env, 'shop/' + id).catch(() => null);
          if (!it) continue;
          const own = (u.inv || []).includes(id) || (it.type === 'avatar' && it.file && (u.shAv || []).includes('img:sh/' + it.file));
          if (own) continue;
          give.push({id, type: it.type, name: String(it.name || '').slice(0, 40), file: it.file || ''});
          tf.push({fieldPath: 'inv', appendMissingElements: {values: [{stringValue: id}]}});
          if (it.type === 'avatar' && it.file) tf.push({fieldPath: 'shAv', appendMissingElements: {values: [{stringValue: 'img:sh/' + it.file}]}});
        }
        if (row.gz > 0) tf.push({fieldPath: 'gz', increment: {integerValue: String(row.gz)}});
        if (row.xp > 0) tf.push({fieldPath: 'xp', increment: {integerValue: String(row.xp)}});
        if (!tf.length) return json(req, {error: 'nothing'}, 400);
        /* حجز ذرّي: مرة واحدة لكل لاعب (المفتاح الأساسي) وعدد الاستخدامات الكلي */
        const ins = await env.DB.prepare('INSERT OR IGNORE INTO code_use(code,uid,t) VALUES(?1,?2,?3)').bind(code, uid, now).run();
        if (!ins.meta.changes) return json(req, {error: 'used'}, 400);
        const up = await env.DB.prepare('UPDATE codes SET used=used+1 WHERE code=?1 AND active=1 AND (max=0 OR used<max)').bind(code).run();
        if (!up.meta.changes) { await env.DB.prepare('DELETE FROM code_use WHERE code=?1 AND uid=?2').bind(code, uid).run(); return json(req, {error: 'full'}, 400); }
        try { await fsTransform(env, 'users/' + uid, tf); }
        catch (e) {
          console.log('code apply', e && e.message);
          await codeRollback(env, code, uid);
          return json(req, {error: 'apply-failed', detail: String(e && e.message || e).slice(0, 200)}, 502);
        }
        return json(req, {ok: true, gz: row.gz, xp: row.xp, items: give, after: {gz: (+u.gz || 0) + row.gz, xp: (+u.xp || 0) + row.xp}});
      }

      if (url.pathname.startsWith('/admin/')) {
        const op = url.pathname.slice(7);
        if (op === 'claim') {
          if (!isAdmin) return json(req, {error: 'forbidden'}, 403);
          try { await idtCall(env, 'update', {localId: uid, customAttributes: JSON.stringify({admin: true})}); }
          catch (e) { console.log('claim', e && e.message); return json(req, {error: 'claim-failed', detail: String(e && e.message || e).slice(0, 200)}, 502); }
          await env.DB.prepare("INSERT INTO kv(k,v) VALUES('admin_uid',?1) ON CONFLICT(k) DO UPDATE SET v=?1").bind(uid).run();
          await adminLog(env, 'claim', '', ip, cf.country);
          return json(req, {ok: true});
        }
        if (!isAdmin) return json(req, {error: 'forbidden'}, 403);

        if (op === 'health') return json(req, {ok: true, ...await siteHealth(env)});

        if (op === 'ghost') {
          const gc = await ghCfg(env);
          if (b.act === 'set') {
            gc.on = b.on === true; gc.days = Math.min(365, Math.max(14, Math.round(+b.days || 60)));
            await ghSave(env, gc);
            await adminLog(env, 'ghost-set:' + (gc.on ? 'on' : 'off') + ':' + gc.days, '', ip, cf.country);
          } else if (b.act === 'preview') {
            const r = await ghScan(env, gc, {pages: 5, limit: 0, dry: true});
            return json(req, {ok: true, ...gc, scan: r});
          } else if (b.act === 'run') {
            const r = await ghScan(env, gc, {pages: 3, limit: 4, dry: false});
            gc.cur = r.del > 0 ? gc.cur : r.next; gc.deleted += r.del; gc.last = Date.now();
            await ghSave(env, gc);
            if (r.del) await adminLog(env, 'ghost-clean:' + r.del, '', ip, cf.country);
            return json(req, {ok: true, ...gc, scan: r});
          }
          return json(req, {ok: true, ...gc});
        }

        if (op === 'seen') {
          const id = String(b.dev || '');
          if (!/^[a-f0-9]{16,32}$/.test(id)) return json(req, {error: 'dev'}, 400);
          const f = (v, n) => String(v || '').replace(/[\u0000-\u001f<>]/g, '').slice(0, n), now = Date.now();
          const label = f(b.label, 40), ua = f(b.ua || req.headers.get('User-Agent'), 200), cc = f(cf.country, 3), city = f(cf.city, 40), asn = f(cf.asOrganization, 50);
          const ex = await env.DB.prepare('SELECT id FROM admin_devices WHERE id=?1').bind(id).first();
          if (ex) {
            await env.DB.prepare('UPDATE admin_devices SET last=?2, n=n+1, ip=?3, cc=?4, city=?5, asn=?6, label=?7, ua=?8 WHERE id=?1').bind(id, now, f(ip, 45), cc, city, asn, label, ua).run();
            return json(req, {ok: true, new: false});
          }
          const others = (await env.DB.prepare('SELECT COUNT(*) AS c FROM admin_devices').first()).c;
          await env.DB.prepare('INSERT INTO admin_devices(id,uid,label,ua,scr,tz,lang,ip,cc,city,asn,first,last) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?12)')
            .bind(id, uid, label, ua, f(b.scr, 16), f(b.tz, 40), f(b.lang, 12), f(ip, 45), cc, city, asn, now).run();
          await adminLog(env, 'new_device', id, ip, cc);
          if (others > 0) {
            const {results} = await env.DB.prepare('SELECT token FROM tokens WHERE uid=?').bind(uid).all();
            const n = {type: 'security', title: '🔐 دخول جديد لحساب الأدمن', body: (label || 'جهاز جديد') + (cc ? ' • ' + cc : '') + (city ? ' / ' + city : '') + ' — لو مش إنت افتح الأمان وأنهِ كل الجلسات', url: '/admin/security', tag: 'sec' + now};
            await Promise.all((results || []).map(r => sendFcm(env, r.token, n)));
          }
          return json(req, {ok: true, new: true, alerted: others > 0});
        }

        if (op === 'devices') {
          const devices = (await env.DB.prepare('SELECT * FROM admin_devices ORDER BY last DESC LIMIT 60').all()).results || [];
          let push;
          try { push = (await env.DB.prepare('SELECT substr(token,1,8) AS k, updated, ua, cc FROM tokens WHERE uid=?1 ORDER BY updated DESC').bind(uid).all()).results || []; }
          catch { push = (await env.DB.prepare('SELECT substr(token,1,8) AS k, updated FROM tokens WHERE uid=?1 ORDER BY updated DESC').bind(uid).all()).results || []; }
          const log = (await env.DB.prepare('SELECT t, ev, dev, ip, cc FROM admin_log ORDER BY id DESC LIMIT 30').all()).results || [];
          let acct = null;
          try {
            const u = ((await idtCall(env, 'lookup', {localId: [uid]})).users || [])[0] || {};
            acct = {email: u.email || '', verified: !!u.emailVerified, lastLogin: +u.lastLoginAt || 0, created: +u.createdAt || 0, pwUpdated: +u.passwordUpdatedAt || 0, validSince: +u.validSince || 0, providers: (u.providerUserInfo || []).map(x => x.providerId), claims: u.customAttributes || ''};
          } catch (e) { acct = {error: String(e && e.message || e).slice(0, 160)}; }
          return json(req, {ok: true, now: Date.now(), uid, bound: (await adminUid(env)) === uid, devices, push, log, acct});
        }

        if (op === 'device') {
          const id = String(b.id || '');
          if (!/^[a-f0-9]{16,32}$/.test(id)) return json(req, {error: 'dev'}, 400);
          if (b.op === 'trust') await env.DB.prepare('UPDATE admin_devices SET trusted=1 WHERE id=?1').bind(id).run();
          else if (b.op === 'remove') await env.DB.prepare('DELETE FROM admin_devices WHERE id=?1').bind(id).run();
          else return json(req, {error: 'op'}, 400);
          await adminLog(env, 'device_' + b.op, id, ip, cf.country);
          return json(req, {ok: true});
        }

        if (op === 'revoke') {
          try { await idtCall(env, 'update', {localId: uid, validSince: String(Math.floor(Date.now() / 1000))}); }
          catch (e) { console.log('revoke', e && e.message); return json(req, {error: 'revoke-failed', detail: String(e && e.message || e).slice(0, 200)}, 502); }
          await env.DB.prepare('DELETE FROM tokens WHERE uid=?1').bind(uid).run();
          const keep = String(b.keep || '');
          if (/^[a-f0-9]{16,32}$/.test(keep)) await env.DB.prepare('DELETE FROM admin_devices WHERE id<>?1').bind(keep).run();
          else await env.DB.prepare('DELETE FROM admin_devices').run();
          await adminLog(env, 'revoke_all', keep, ip, cf.country);
          return json(req, {ok: true});
        }
        return json(req, {error: 'route'}, 404);
      }

      if (url.pathname === '/auto') {
        if (!isAdmin) return json(req, {error: 'forbidden'}, 403);
        if (b.set) {
          const cfg = mergeAuto(b.set);
          await env.DB.prepare("INSERT INTO kv(k,v) VALUES('auto',?1) ON CONFLICT(k) DO UPDATE SET v=?1").bind(JSON.stringify(cfg)).run();
          return json(req, {ok: true, cfg});
        }
        if (b.event === 'shop') {
          if (!(await getAuto(env)).shop.on) return json(req, {ok: true, skipped: 'off'});
          const row = await env.DB.prepare("SELECT v FROM kv WHERE k='pend_shop'").first();
          let p = {n: 0, names: [], last: 0}; try { if (row) p = JSON.parse(row.v); } catch {}
          p.n = Math.min(99, (p.n || 0) + 1); p.names = [...(p.names || []), clean(b.name, 40)].slice(0, 3); p.last = Date.now();
          await env.DB.prepare("INSERT INTO kv(k,v) VALUES('pend_shop',?1) ON CONFLICT(k) DO UPDATE SET v=?1").bind(JSON.stringify(p)).run();
          return json(req, {ok: true});
        }
        if (b.test) {
          const name = String(b.test);
          if (!AUTO_MSG[name]) return json(req, {error: 'name'}, 400);
          const [title, body] = pickMsg(name, cairoNow().day);
          const {results} = await env.DB.prepare('SELECT token FROM tokens WHERE uid=?').bind(uid).all();
          let sent = 0;
          await Promise.all((results || []).map(async r => { if (await sendFcm(env, r.token, {type: 'auto', title, body, url: AUTO_MSG[name].url, tag: 't' + Date.now()})) sent++; }));
          return json(req, {ok: true, sent});
        }
        return json(req, {ok: true, cfg: await getAuto(env)});
      }

      if (url.pathname === '/stats' || url.pathname === '/broadcast') {
        if (!isAdmin) return json(req, {error: 'forbidden'}, 403);

        if (url.pathname === '/stats') {
          const r = await env.DB.prepare('SELECT COUNT(*) AS devices, COUNT(DISTINCT uid) AS users FROM tokens').first();
          return json(req, {ok: true, devices: r.devices, users: r.users});
        }

        const title = String(b.title || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 60);
        const body = String(b.body || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 180);
        const link = /^\/(?!\/)[\w\-\/]{0,100}$/.test(String(b.url || '')) ? String(b.url) : '/';
        if (!title || !body) return json(req, {error: 'العنوان والنص مطلوبين'}, 400);
        const n = {type: 'broadcast', title, body, url: link, tag: 'b' + Date.now()};

        let rows;
        if (b.uid) rows = (await env.DB.prepare('SELECT token FROM tokens WHERE uid=?').bind(String(b.uid)).all()).results || [];
        else rows = (await env.DB.prepare('SELECT token FROM tokens WHERE token > ?1 ORDER BY token LIMIT ?2').bind(String(b.cursor || ''), BATCH).all()).results || [];
        let sent = 0, failed = 0;
        await Promise.all(rows.map(async r => { (await sendFcm(env, r.token, n)) ? sent++ : failed++; }));
        return json(req, {ok: true, sent, failed, next: !b.uid && rows.length === BATCH ? rows[rows.length - 1].token : null});
      }

      return json(req, {error: 'route'}, 404);
    } catch (e) {
      console.log('error', e && e.message);
      return json(req, {error: 'server'}, 500);
    }
  },
};
