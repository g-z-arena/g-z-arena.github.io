/* GZ Arena — بديل Firebase في وضع الشبكة المحلية (LAN) — نفس أسماء الدوال اللي index.html بيستوردها.
   - الغرف (rooms/**) بتتخزّن في ذاكرة جهاز الهوست، واللاعبين التانيين بيكلّموه عن طريق سيرفر الشبكة (relay).
   - أي حاجة تانية (users/** وغيرها) بتتخزّن محليًا على الجهاز نفسه (localStorage).
   - الحساب: لاعب محلي بهوية عشوائية ثابتة على الجهاز (من غير إنترنت / Firebase Auth). */
import {IS_HOST, CID, UID, store as LSX, send, onMessage, onOpen} from './lan-core.js';

/* ================= قيم خاصة (FieldValue) وTimestamp ================= */
const FV = (k, x) => ({__fv: k, ...x});
export const increment = n => FV('inc', {n});
export const deleteField = () => FV('del', {});
export const arrayUnion = (...a) => FV('au', {a});
export const arrayRemove = (...a) => FV('ar', {a});
export const serverTimestamp = () => FV('ts', {});
class Ts {
  constructor(ms) { this._ms = ms; this.seconds = Math.floor(ms / 1000); this.nanoseconds = (ms % 1000) * 1e6 }
  toMillis() { return this._ms } toDate() { return new Date(this._ms) } valueOf() { return this._ms }
}
export const Timestamp = {now: () => new Ts(Date.now()), fromMillis: ms => new Ts(ms), fromDate: d => new Ts(+d)};
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
/* نحوّل Date/Timestamp لشكل قابل للتخزين */
function enc(v) {
  if (v instanceof Date) return {__ts: +v};
  if (v instanceof Ts) return {__ts: v._ms};
  if (Array.isArray(v)) return v.map(enc);
  if (isObj(v)) { const o = {}; for (const k in v) if (v[k] !== undefined) o[k] = enc(v[k]); return o }
  return v;
}
function dec(v) {
  if (Array.isArray(v)) return v.map(dec);
  if (isObj(v)) { if ('__ts' in v && Object.keys(v).length === 1) return new Ts(v.__ts); const o = {}; for (const k in v) o[k] = dec(v[k]); return o }
  return v;
}
const clone = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));

/* ================= حل القيم الخاصة عند الكتابة ================= */
function resolve(val, cur, now) {
  if (isObj(val) && val.__fv) {
    switch (val.__fv) {
      case 'inc': return (typeof cur === 'number' ? cur : 0) + val.n;
      case 'ts': return {__ts: now};
      case 'au': { const a = Array.isArray(cur) ? cur.slice() : []; val.a.forEach(x => { const s = JSON.stringify(x); if (!a.some(y => JSON.stringify(y) === s)) a.push(x) }); return a }
      case 'ar': { const ss = val.a.map(x => JSON.stringify(x)); return (Array.isArray(cur) ? cur : []).filter(y => !ss.includes(JSON.stringify(y))) }
      case 'del': return undefined;
    }
  }
  if (Array.isArray(val)) return val.map(x => resolve(x, undefined, now));
  if (isObj(val) && !('__ts' in val)) { const o = {}; for (const k in val) { const r = resolve(val[k], isObj(cur) ? cur[k] : undefined, now); if (r !== undefined) o[k] = r } return o }
  return val;
}
function setPath(obj, path, val, now) { /* path بنقاط: players.uid.name */
  const ks = path.split('.'); let o = obj;
  for (let i = 0; i < ks.length - 1; i++) { if (!isObj(o[ks[i]])) o[ks[i]] = {}; o = o[ks[i]] }
  const k = ks[ks.length - 1], r = resolve(val, o[k], now);
  if (r === undefined) delete o[k]; else o[k] = r;
}
const getPath = (o, path) => { let c = o; for (const k of path.split('.')) { if (c == null) return undefined; c = c[k] } return c };

/* ================= المخزن (الهوست / المحلي) ================= */
const cmp = (a, b) => { if (a == null && b == null) return 0; if (a == null) return -1; if (b == null) return 1; const x = isObj(a) && '__ts' in a ? a.__ts : a, y = isObj(b) && '__ts' in b ? b.__ts : b; return x < y ? -1 : x > y ? 1 : 0 };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function match(c, id, data) {
  const v = c.f === '__id__' ? id : getPath(data, c.f);
  switch (c.o) {
    case '==': return eq(v, c.v);
    case '!=': return v !== undefined && !eq(v, c.v);
    case '<': return v != null && cmp(v, c.v) < 0;
    case '<=': return v != null && cmp(v, c.v) <= 0;
    case '>': return v != null && cmp(v, c.v) > 0;
    case '>=': return v != null && cmp(v, c.v) >= 0;
    case 'array-contains': return Array.isArray(v) && v.some(x => eq(x, c.v));
    case 'array-contains-any': return Array.isArray(v) && v.some(x => c.v.some(y => eq(x, y)));
    case 'in': return c.v.some(y => eq(v, y));
    case 'not-in': return v !== undefined && !c.v.some(y => eq(v, y));
  }
  return true;
}
const parentOf = p => p.slice(0, p.lastIndexOf('/'));
const idOf = p => p.slice(p.lastIndexOf('/') + 1);

class Store {
  constructor(persistKey) {
    this.docs = new Map(); this.subs = new Map(); this.pk = persistKey; this.dirty = 0; this.sched = 0;
    if (persistKey) { const d = persistKey.startsWith('ss:') ? (() => { try { return JSON.parse(sessionStorage.getItem(persistKey) || 'null') } catch { return null } })() : LSX.get(persistKey, null); if (d) for (const k in d) this.docs.set(k, d[k]) }
  }
  persist() {
    if (!this.pk || this.dirty) return; this.dirty = 1;
    setTimeout(() => { this.dirty = 0; const o = {}; this.docs.forEach((v, k) => o[k] = v); try { this.pk.startsWith('ss:') ? sessionStorage.setItem(this.pk, JSON.stringify(o)) : LSX.set(this.pk, o) } catch {} }, 400);
  }
  get(path) { const d = this.docs.get(path); return d ? {id: idOf(path), path, data: clone(d.data), v: d.v} : {id: idOf(path), path, data: null, v: 0} }
  list(coll, cons = []) {
    let out = [];
    this.docs.forEach((d, p) => { if (parentOf(p) === coll && cons.every(c => c.k !== 'w' || match(c, idOf(p), d.data))) out.push({id: idOf(p), path: p, data: clone(d.data)}) });
    const ob = cons.filter(c => c.k === 'o');
    out.sort((a, b) => { for (const o of ob) { const r = cmp(o.f === '__id__' ? a.id : getPath(a.data, o.f), o.f === '__id__' ? b.id : getPath(b.data, o.f)); if (r) return o.d === 'desc' ? -r : r } return a.id < b.id ? -1 : a.id > b.id ? 1 : 0 });
    const lm = cons.find(c => c.k === 'l'); if (lm) out = out.slice(0, lm.n);
    return out;
  }
  /* بيطبّق مجموعة كتابات ذرّيًا. expect: {path: version} لازم تفضل زي ما هي (للـtransactions) */
  commit(writes, expect) {
    if (expect) for (const p in expect) { const d = this.docs.get(p); if ((d ? d.v : 0) !== expect[p]) return {ok: false, conflict: true} }
    const now = Date.now(), snap = new Map();
    const stash = p => { if (!snap.has(p)) snap.set(p, this.docs.get(p) ? {v: this.docs.get(p).v, data: clone(this.docs.get(p).data)} : null) };
    try {
      for (const w of writes) {
        stash(w.path);
        const cur = this.docs.get(w.path);
        if (w.op === 'delete') { this.docs.delete(w.path); continue }
        if (w.op === 'update' && !cur) throw {code: 'not-found', message: 'No document to update: ' + w.path};
        let data;
        if (w.op === 'set' && !w.merge) data = resolve(w.data, undefined, now);
        else { data = clone(cur ? cur.data : {}); for (const k in w.data) setPath(data, k, w.data[k], now) }
        this.docs.set(w.path, {v: (cur ? cur.v : 0) + 1, data});
      }
    } catch (e) { snap.forEach((o, p) => o ? this.docs.set(p, {v: o.v, data: o.data}) : this.docs.delete(p)); return {ok: false, err: {code: e.code || 'unknown', message: e.message || String(e)}} }
    this.persist(); this.flushSoon();
    return {ok: true};
  }
  /* اشتراكات: cb(result) — result = {exists,data} للـdoc أو {docs:[{id,data}]} للـquery */
  subscribe(spec, cb) {
    const id = Math.random().toString(36).slice(2), s = {id, spec, cb, last: null}; this.subs.set(id, s);
    queueMicrotask(() => this.fire(s, true));
    return () => this.subs.delete(id);
  }
  result(spec) {
    if (spec.doc) { const g = this.get(spec.path); return {exists: g.v > 0, data: g.data, id: g.id} }
    return {docs: this.list(spec.path, spec.cons).map(d => ({id: d.id, data: d.data}))};
  }
  fire(s, force) {
    if (!this.subs.has(s.id)) return;
    const r = this.result(s.spec), j = JSON.stringify(r);
    if (!force && j === s.last) return; s.last = j;
    try { s.cb(r) } catch (e) { console.error(e) }
  }
  flushSoon() { if (this.sched) return; this.sched = 1; setTimeout(() => { this.sched = 0; this.subs.forEach(s => this.fire(s, false)) }, 0) }
}

/* ================= الاختيار: محلي / هوست / عن بُعد ================= */
const local = new Store('gzlan_local');
const hostStore = IS_HOST ? new Store('ss:gzlan_rooms') : null;
const shared = p => p === 'rooms' || p.startsWith('rooms/');
let rpcN = 0; const pend = new Map(), remoteSubs = new Map();
const mySubs = new Map(); /* subId → {spec,cb} على جانب العميل */

function rpc(op, a) {
  return new Promise((res, rej) => {
    const id = ++rpcN, t = setTimeout(() => { pend.delete(id); rej({code: 'unavailable', message: 'السيرفر المحلي مش بيرد'}) }, 12000);
    pend.set(id, {res: x => { clearTimeout(t); res(x) }, rej: x => { clearTimeout(t); rej(x) }});
    send('H', {q: id, op, ...a});
  });
}
const hostSubs = new Map(); /* على جانب الهوست: cid:subId → unsub */
if (IS_HOST) {
  onMessage((from, m) => {
    if (from === '!') { if (m.l) for (const k of [...hostSubs.keys()]) if (k.startsWith(m.l + ':')) { hostSubs.get(k)(); hostSubs.delete(k) } return }
    if (m.q) { /* طلب من لاعب */
      const rep = o => send(from, {r: m.q, ...o});
      if (m.op === 'get') rep({res: hostStore.get(m.path)});
      else if (m.op === 'list') rep({res: hostStore.list(m.path, m.cons)});
      else if (m.op === 'commit') { const r = hostStore.commit(m.writes, m.expect); r.ok ? rep({res: 1}) : rep({err: r.err || {code: 'aborted', message: 'conflict', conflict: true}}) }
    } else if (m.sub) {
      const key = from + ':' + m.sub; if (hostSubs.has(key)) hostSubs.get(key)();
      hostSubs.set(key, hostStore.subscribe(m.spec, r => send(from, {s: m.sub, r})));
    } else if (m.unsub) { const key = from + ':' + m.unsub; if (hostSubs.has(key)) { hostSubs.get(key)(); hostSubs.delete(key) } }
  });
}
onMessage((from, m) => {
  if (m.r && pend.has(m.r)) { const p = pend.get(m.r); pend.delete(m.r); m.err ? p.rej(m.err) : p.res(m.res) }
  else if (m.s && mySubs.has(m.s)) { const s = mySubs.get(m.s); s.got = 1; try { s.cb(m.r) } catch (e) { console.error(e) } }
  else if (from === '!' && !IS_HOST && (m.hup || m.host)) { mySubs.forEach((s, id) => send('H', {sub: id, spec: s.spec})) } /* الهوست رجع/اتفتح: نعيد كل الاشتراكات */
});
onOpen(() => { if (!IS_HOST) mySubs.forEach((s, id) => send('H', {sub: id, spec: s.spec})) });
/* اشتراك ماجاش له رد (الهوست كان لسه مش متصل): نعيد المحاولة كل 2 ثانية لحد ما يرد */
if (!IS_HOST) setInterval(() => mySubs.forEach((s, id) => { if (!s.got) send('H', {sub: id, spec: s.spec}) }), 2000); /* إعادة الاشتراك بعد انقطاع */

/* الهوست: ينشر ملخّص الغرف العامة المفتوحة للسيرفر (/__pub) عشان اللاعبين على الشبكة يشوفوها في "الغرف الحصرية" من غير كود */
if (IS_HOST) {
  let lastPub = '';
  const publish = () => {
    try {
      const rows = hostStore.list('rooms', []).filter(d => d.data && d.data.status === 'lobby' && !d.data.pv).slice(0, 12)
        .map(d => { const x = d.data; return {id: String(d.id || ''), c: String(x.code || ''), g: String(x.game || ''), h: String(x.hostName || '').slice(0, 24), n: (x.playerIds || []).length, m: +x.max || 0, t: +x.createdAt || 0} });
      const j = JSON.stringify(rows);
      if (j === lastPub) return; lastPub = j;
      fetch('/__pub', {method: 'POST', headers: {'Content-Type': 'text/plain'}, body: j, cache: 'no-store'}).catch(() => { lastPub = '' });
    } catch (e) { console.error(e) }
  };
  setInterval(publish, 1500); setTimeout(publish, 500);
}
const B = {
  async get(path) { return shared(path) && !IS_HOST ? rpc('get', {path}) : (shared(path) ? hostStore : local).get(path) },
  async list(path, cons) { return shared(path) && !IS_HOST ? rpc('list', {path, cons}) : (shared(path) ? hostStore : local).list(path, cons) },
  async commit(writes, expect) {
    const sh = writes.length ? shared(writes[0].path) : true;
    if (sh && !IS_HOST) return rpc('commit', {writes, expect}).then(() => ({ok: true}), e => e && e.conflict ? {ok: false, conflict: true} : Promise.reject(e));
    const r = (sh ? hostStore : local).commit(writes, expect);
    if (!r.ok && !r.conflict) throw r.err; return r;
  },
  sub(spec, cb) {
    if (shared(spec.path) && !IS_HOST) {
      const id = 's' + (++rpcN) + Math.random().toString(36).slice(2, 6); mySubs.set(id, {spec, cb, got: 0}); send('H', {sub: id, spec});
      return () => { mySubs.delete(id); send('H', {unsub: id}) };
    }
    return (shared(spec.path) ? hostStore : local).subscribe(spec, cb);
  },
};

/* ================= واجهة Firestore ================= */
const autoId = () => Array.from({length: 20}, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[Math.random() * 62 | 0]).join('');
const flat = segs => segs.flatMap(s => String(s).split('/')).filter(Boolean);
export const getFirestore = () => ({__lan: 1});
const mkDoc = path => ({type: 'document', path, id: idOf(path), parent: {type: 'collection', path: parentOf(path), id: idOf(parentOf(path))}, firestore: {}});
const mkColl = path => ({type: 'collection', path, id: idOf(path), cons: [], firestore: {}});
export function doc(base, ...segs) {
  if (base && base.type === 'collection') return mkDoc(base.path + '/' + (segs.length ? flat(segs).join('/') : autoId()));
  if (base && base.type === 'document') return mkDoc(base.path + '/' + flat(segs).join('/'));
  return mkDoc(flat(segs).join('/'));
}
export function collection(base, ...segs) {
  if (base && base.path) return mkColl(base.path + '/' + flat(segs).join('/'));
  return mkColl(flat(segs).join('/'));
}
export const where = (f, o, v) => ({k: 'w', f: f && f._id ? '__id__' : f, o, v: enc(v)});
export const orderBy = (f, d = 'asc') => ({k: 'o', f: f && f._id ? '__id__' : f, d});
export const limit = n => ({k: 'l', n});
export const documentId = () => ({_id: 1});
export const query = (q, ...cons) => ({type: 'query', path: q.path, cons: [...(q.cons || []), ...cons], firestore: {}});
export const count = () => ({__agg: 'count'});
export const sum = f => ({__agg: 'sum', f});

class DocSnap {
  constructor(ref, r) { this.ref = ref; this.id = ref.id; this._d = r.data; this._e = r.v !== undefined ? r.v > 0 : !!r.exists; this.metadata = {fromCache: false, hasPendingWrites: false} }
  exists() { return this._e } data() { return this._e ? dec(clone(this._d)) : undefined } get(f) { return this._e ? dec(getPath(clone(this._d), f)) : undefined }
}
class QuerySnap {
  constructor(docs, changes) { this.docs = docs; this.size = docs.length; this.empty = !docs.length; this._c = changes || docs.map((d, i) => ({type: 'added', doc: d, oldIndex: -1, newIndex: i})); this.metadata = {fromCache: false, hasPendingWrites: false} }
  forEach(f) { this.docs.forEach(f) } docChanges() { return this._c }
}
const mkSnap = (path, d) => new DocSnap(mkDoc(path), d);
const rowsToDocs = (coll, rows) => rows.map(r => new DocSnap(mkDoc(coll + '/' + r.id), {data: r.data, v: 1}));

export async function getDoc(ref) { const g = await B.get(ref.path); return new DocSnap(ref, g) }
export async function getDocs(q) { const rows = await B.list(q.path, q.cons); return new QuerySnap(rowsToDocs(q.path, rows)) }
export async function getCountFromServer(q) { const rows = await B.list(q.path, (q.cons || []).filter(c => c.k === 'w')); return {data: () => ({count: rows.length})} }
export async function getAggregateFromServer(q, spec) { const rows = await B.list(q.path, (q.cons || []).filter(c => c.k === 'w')); const o = {}; for (const k in spec) o[k] = spec[k].__agg === 'count' ? rows.length : rows.reduce((a, r) => a + (+getPath(r.data, spec[k].f) || 0), 0); return {data: () => o} }

const W = {
  set: (ref, data, o) => ({op: 'set', path: ref.path, data: enc(data), merge: !!(o && o.merge)}),
  update: (ref, a, b, ...rest) => { let data = a; if (typeof a === 'string') { data = {[a]: b}; for (let i = 0; i < rest.length; i += 2) data[rest[i]] = rest[i + 1] } return {op: 'update', path: ref.path, data: enc(data)} },
  delete: ref => ({op: 'delete', path: ref.path}),
};
export const setDoc = (ref, data, o) => B.commit([W.set(ref, data, o)]).then(() => {});
export const updateDoc = (ref, ...a) => B.commit([W.update(ref, ...a)]).then(() => {});
export const deleteDoc = ref => B.commit([W.delete(ref)]).then(() => {});
export async function addDoc(coll, data) { const ref = mkDoc(coll.path + '/' + autoId()); await B.commit([W.set(ref, data)]); return ref }
export function writeBatch() {
  const ws = [];
  const b = {set: (r, d, o) => (ws.push(W.set(r, d, o)), b), update: (r, ...a) => (ws.push(W.update(r, ...a)), b), delete: r => (ws.push(W.delete(r)), b),
    async commit() { const g = {}; ws.forEach(w => (g[shared(w.path) ? 's' : 'l'] ||= []).push(w)); for (const k in g) await B.commit(g[k]) }};
  return b;
}
export async function runTransaction(db, fn) {
  for (let i = 0; i < 6; i++) {
    const reads = {}, writes = [];
    const tx = {
      get: async ref => { const g = await B.get(ref.path); reads[ref.path] = g.v; return new DocSnap(ref, g) },
      set: (r, d, o) => (writes.push(W.set(r, d, o)), tx), update: (r, ...a) => (writes.push(W.update(r, ...a)), tx), delete: r => (writes.push(W.delete(r)), tx),
    };
    const out = await fn(tx);
    if (!writes.length) return out;
    const r = await B.commit(writes, reads);
    if (r.ok) return out;
    await new Promise(r => setTimeout(r, 20 + Math.random() * 60));
  }
  throw {code: 'aborted', message: 'transaction conflict'};
}
export function onSnapshot(ref, a, b, c) {
  let next = typeof a === 'function' ? a : (a && a.next) || (typeof b === 'function' ? b : () => {}), err = typeof a === 'function' ? b : c;
  if (a && typeof a === 'object' && !a.next && typeof b === 'function') { next = b; err = c }
  if (typeof err !== 'function') err = (a && a.error) || (() => {});
  const isDoc = ref.type === 'document', spec = isDoc ? {doc: 1, path: ref.path} : {path: ref.path, cons: ref.cons || []};
  let prev = null, dead = false;
  const unsub = B.sub(spec, r => {
    if (dead) return;
    try {
      if (isDoc) next(new DocSnap(ref, {data: r.data, exists: r.exists}));
      else {
        const docs = rowsToDocs(ref.path, r.docs), pm = new Map((prev || []).map((d, i) => [d.id, [JSON.stringify(d._d), i]])), nm = new Map(docs.map((d, i) => [d.id, i]));
        const ch = [];
        docs.forEach((d, i) => { const o = pm.get(d.id); if (!o) ch.push({type: 'added', doc: d, oldIndex: -1, newIndex: i}); else if (o[0] !== JSON.stringify(d._d)) ch.push({type: 'modified', doc: d, oldIndex: o[1], newIndex: i}) });
        (prev || []).forEach((d, i) => { if (!nm.has(d.id)) ch.push({type: 'removed', doc: d, oldIndex: i, newIndex: -1}) });
        prev = docs;
        next(new QuerySnap(docs, ch));
      }
    } catch (e) { console.error(e) }
  });
  return () => { dead = true; unsub() };
}

/* ================= App / Auth (لاعب محلي) ================= */
export const initializeApp = () => ({__lan: 1});
class User {
  constructor() {
    try { const ln = new URLSearchParams(location.search).get('ln'); if (ln) { const nm = String(ln).replace(/[<>&"'`\\]/g, '').trim().slice(0, 20); if (nm) LSX.set('gzlan_name', nm) } } catch {}
    this.uid = UID; this.displayName = LSX.get('gzlan_name', 'لاعب' + (1000 + (Math.random() * 9000 | 0))); LSX.set('gzlan_name', this.displayName);
    this.email = 'player@lan.local'; this.emailVerified = true; this.isAnonymous = false; this.photoURL = null;
  }
  async getIdToken() { return 'lan' } async reload() {}
}
const authObj = {currentUser: null, __lan: 1};
export const getAuth = () => authObj;
export function onAuthStateChanged(auth, cb) { auth.currentUser = auth.currentUser || new User(); setTimeout(() => cb(auth.currentUser), 0); return () => {} }
export const updateProfile = async (u, p) => { if (p && p.displayName) { u.displayName = p.displayName; LSX.set('gzlan_name', p.displayName) } };
export const signOut = async () => {};
const noAcc = () => Promise.reject({code: 'auth/operation-not-allowed', message: 'مفيش تسجيل حسابات في وضع الشبكة المحلية'});
export const createUserWithEmailAndPassword = noAcc, signInWithEmailAndPassword = noAcc;
