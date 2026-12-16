/* GZ Arena — نواة وضع الشبكة المحلية (LAN)
   بتتحمّل جوّه صفحة بتتقدّم من سيرفر الهوست (LanHub) بدل الإنترنت.
   فيها: اتصال WebSocket بالسيرفر المحلي (relay) + هوية الجهاز + شريط صغير بيقول إننا في الوضع المحلي. */
const SS = (() => { try { return sessionStorage } catch { return { getItem() { return null }, setItem() {}, removeItem() {} } } })();
const LS = (() => { try { return localStorage } catch { return { getItem() { return null }, setItem() {}, removeItem() {} } } })();
const rid = n => Array.from({length: n}, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.random() * 36 | 0]).join('');

window.__GZLAN = 1;
export const IS_HOST = (() => {
  const q = new URLSearchParams(location.search);
  if (q.get('lanhost') === '1') SS.setItem('gzlan_host', '1');
  return SS.getItem('gzlan_host') === '1';
})();
export const CID = (() => { let c = SS.getItem('gzlan_cid'); if (!c) { c = (IS_HOST ? 'h' : 'p') + rid(8); SS.setItem('gzlan_cid', c) } return c })();
export const UID = (() => { let u = LS.getItem('gzlan_uid'); if (!u) { u = 'L' + rid(12); LS.setItem('gzlan_uid', u) } return u })();
export const store = {
  get(k, d) { try { const v = LS.getItem(k); return v == null ? d : JSON.parse(v) } catch { return d } },
  set(k, v) { try { LS.setItem(k, JSON.stringify(v)) } catch {} },
};

/* ---------- الاتصال بالسيرفر ---------- */
const handlers = new Set(), openers = new Set();
let ws = null, up = false, tries = 0, queue = [], closedByUs = false, lastRx = 0, hbT = 0;
export const isUp = () => up;
export function onMessage(fn) { handlers.add(fn); return () => handlers.delete(fn) }
export function onOpen(fn) { openers.add(fn); if (up) try { fn() } catch {} return () => openers.delete(fn) }
export function send(to, obj) {
  const m = to + '|' + JSON.stringify(obj);
  if (up && ws && ws.readyState === 1) ws.send(m); else if (queue.length < 400) queue.push(m);
}
function connect() {
  const url = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws?cid=' + encodeURIComponent(CID) + (IS_HOST ? '&h=1' : '');
  let w; try { w = new WebSocket(url) } catch { setTimeout(connect, 1500); return }
  ws = w;
  w.onopen = () => { up = true; tries = 0; lastRx = Date.now(); clearInterval(hbT); hbT = setInterval(beat, 8000); const q = queue; queue = []; openers.forEach(f => { try { f() } catch (e) { console.error(e) } }); q.forEach(m => w.send(m)); chip() };
  w.onmessage = e => {
    lastRx = Date.now();
    const s = String(e.data), i = s.indexOf('|'); if (i < 0) return;
    let o; try { o = JSON.parse(s.slice(i + 1)) } catch { return }
    const from = s.slice(0, i);
    handlers.forEach(f => { try { f(from, o) } catch (er) { console.error(er) } });
  };
  w.onclose = () => { if (ws !== w) return; up = false; clearInterval(hbT); chip(); if (!closedByUs) setTimeout(connect, Math.min(4000, 400 * ++tries)) };
  w.onerror = () => { try { w.close() } catch {} };
}
/* نبض: لو السيرفر ما ردّش 25 ثانية نعتبر الاتصال ميت ونعيد الاتصال (الموبايل لما ينام بيسيب WebSocket ميت من غير ما يقول) */
function beat() {
  if (!ws || ws.readyState !== 1) return;
  if (Date.now() - lastRx > 25000) { try { ws.close() } catch {} up = false; setTimeout(() => { if (!up) connect() }, 50); return }
  try { ws.send('|') } catch {}
}
function wake() { if (closedByUs) return; if (!ws || ws.readyState > 1) { tries = 0; connect() } else if (ws.readyState === 1 && Date.now() - lastRx > 20000) beat() }
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake() });
addEventListener('online', wake); addEventListener('focus', wake); addEventListener('pageshow', wake);
/* الهوست: ما نخليش الشاشة تنام */
if (IS_HOST) { const lock = async () => { try { if (navigator.wakeLock && !document.hidden) await navigator.wakeLock.request('screen') } catch {} }; lock(); document.addEventListener('visibilitychange', lock) }
connect();

/* ---------- شريط الوضع المحلي ---------- */
let chipEl = null, panelEl = null;
function chip() {
  if (!document.body) { addEventListener('DOMContentLoaded', chip, {once: true}); return }
  if (!chipEl) {
    chipEl = document.createElement('button');
    chipEl.id = 'lanchip';
    chipEl.style.cssText = 'position:fixed;z-index:99999;left:10px;bottom:calc(10px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;border:1px solid #4be3a8aa;background:#06231ccc;backdrop-filter:blur(6px);color:#bdfbe0;font:700 12px Cairo,sans-serif;cursor:pointer;box-shadow:0 4px 14px #0008';
    chipEl.onclick = panel;
    document.body.appendChild(chipEl);
  }
  chipEl.innerHTML = '<span style="width:8px;height:8px;border-radius:50%;background:' + (up ? '#4be3a8' : '#ff6b6b') + '"></span>🛜 ' + (up ? (IS_HOST ? 'أنت الهوست — شبكة محلية' : 'شبكة محلية') : 'بيتصل…');
}
async function panel() {
  if (panelEl) { panelEl.remove(); panelEl = null; return }
  let info = {ips: [], port: location.port, n: 0};
  try { info = await (await fetch('/__lan', {cache: 'no-store'})).json() } catch {}
  panelEl = document.createElement('div');
  panelEl.style.cssText = 'position:fixed;z-index:99999;left:10px;bottom:calc(54px + env(safe-area-inset-bottom));max-width:min(92vw,340px);padding:14px;border-radius:16px;border:1px solid #4be3a866;background:#07140fee;backdrop-filter:blur(8px);color:#e8fff5;font:600 13px Cairo,sans-serif;line-height:1.8;box-shadow:0 10px 30px #000a;direction:rtl;text-align:right';
  const urls = (info.ips || []).map(ip => 'http://' + ip + ':' + (info.port || location.port));
  panelEl.innerHTML = '<b style="font-size:14px">🛜 وضع الشبكة المحلية</b><br>' +
    (IS_HOST ? 'خلّي اللاعبين يوصلوا لنقطة الاتصال بتاعتك ويفتحوا في المتصفح:<br>' + (urls.length ? urls.map(u => '<code style="display:block;direction:ltr;text-align:left;margin:4px 0;padding:6px 8px;border-radius:8px;background:#0b2a20;color:#7dffc8;user-select:all">' + u + '</code>').join('') : '<span style="color:#ffb4b4">مش لاقي عنوان — شغّل نقطة الاتصال الأول.</span><br>') + 'الأجهزة المتصلة: <b>' + ((info.n || 1) - 1) + '</b>'
      : 'إنت متصل بالهوست على الشبكة المحلية — من غير إنترنت.') +
    '<div style="margin-top:8px;display:flex;gap:8px"><button id="lanx" style="flex:1;padding:8px;border-radius:10px;border:0;background:#ff4d6d;color:#fff;font:700 12px Cairo">' + (IS_HOST ? 'إنهاء وضع الشبكة' : 'خروج') + '</button><button id="lanc" style="padding:8px 12px;border-radius:10px;border:1px solid #fff3;background:transparent;color:#fff;font:700 12px Cairo">إغلاق</button></div>';
  document.body.appendChild(panelEl);
  panelEl.querySelector('#lanc').onclick = () => { panelEl.remove(); panelEl = null };
  panelEl.querySelector('#lanx').onclick = leave;
}
export async function leave() {
  closedByUs = true; try { ws && ws.close() } catch {}
  SS.removeItem('gzlan_host'); SS.removeItem('gzlan_cid');
  if (IS_HOST) { try { await fetch('/__stop', {cache: 'no-store'}) } catch {} location.href = 'https://localhost/' }
  else location.href = /wv|Android.*Version\/\d/.test(navigator.userAgent) && /Android/.test(navigator.userAgent) ? 'https://localhost/' : 'about:blank'; /* داخل التطبيق: نرجع للتطبيق العادي */
}
