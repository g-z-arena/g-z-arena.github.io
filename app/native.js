/* جسر التطبيق (Capacitor) — بيتجمّع بـ esbuild في www/vendor/native.js ويفضل خامل على الموقع العادي */
import {Capacitor, registerPlugin} from '@capacitor/core';
import {App} from '@capacitor/app';
import {Haptics, ImpactStyle, NotificationType} from '@capacitor/haptics';
import {LocalNotifications} from '@capacitor/local-notifications';
import {Network} from '@capacitor/network';
import {Share} from '@capacitor/share';
import {SplashScreen} from '@capacitor/splash-screen';
import {StatusBar, Style} from '@capacitor/status-bar';
import {initPush} from './push.js';
import {PushNotifications} from '@capacitor/push-notifications';

const safe = f => { try { const r = f(); if (r && r.catch) r.catch(() => {}); } catch {} };
let hidden = false;
const hideSplash = () => { if (hidden) return; hidden = true; safe(() => SplashScreen.hide({ fadeOutDuration: 350 })); };
/* الصلاحيات بتتطلب مرة واحدة بس: أول فتح للتطبيق (والسبلاتش لسه ظاهر).
   لو اللاعب رفض حاجة منها، مش بنسأل تاني من نفسنا — بتتطلب عند الحاجة بس
   (التذكير اليومي بيطلب الإشعارات، والتحديث بيطلب إذن التثبيت). */
const P_K = 'gz_perm1';
const firstRun = (() => { try { return localStorage.getItem(P_K) === null; } catch { return false; } })();
const askNotif = async () => {
  try {
    const p = await PushNotifications.checkPermissions();
    if (p.receive === 'prompt' || p.receive === 'prompt-with-rationale') return (await PushNotifications.requestPermissions()).receive === 'granted';
    return p.receive === 'granted';
  } catch { return false; }
};
const permsP = (async () => {
  if (!Capacitor.isNativePlatform() || !firstRun) return;
  try { localStorage.setItem(P_K, '1'); } catch {}
  await askNotif();
})();
/* إذن التثبيت (للتحديث من جوّه التطبيق): أول فتح بس، بعد ما السبلاتش يختفي */
const askInstallFirst = async () => {
  if (!Capacitor.isNativePlatform() || !firstRun) return;
  try { await permsP; if (!(await AppUpd.canInstall()).ok) await new Promise(r => setTimeout(r, 1500)).then(() => AppUpd.openSettings()); } catch {}
};
const withPerms = fn => () => Promise.race([permsP, new Promise(r => setTimeout(r, 25000))]).then(fn, fn);

/* إعدادات التطبيق (بتتحفظ على الجهاز) */
const CFG_K = 'gz_app';
const cfg = Object.assign({hap: true, rem: false, remT: '20:00', awake: true, imm: false, sfx: true, rm: false, zen: true, fs: 'm', ac: 'p'}, (() => { try { return JSON.parse(localStorage.getItem(CFG_K) || '{}'); } catch { return {}; } })());
const cfgFresh = (() => { try { return localStorage.getItem(CFG_K) === null; } catch { return true; } })(); /* تثبيت جديد: لسه مفيش إعدادات محلية */
const saveCfg = () => { try { localStorage.setItem(CFG_K, JSON.stringify(cfg)); } catch {} };
const REM_MSGS = ['وحشتنا في الأرينا 🎮 تعالى العب جولة!', 'تحدّي جديد مستنيك — اكسب XP النهاردة ⭐', 'صحابك بيلعبوا دلوقتي… انضم لهم! 🔥', 'جولة شطرنج سريعة؟ ♟️', 'المتصدرين بيتغيّروا — اطلع فوق! 🏆'];
async function scheduleReminder() {
  try {
    await LocalNotifications.cancel({notifications: [{id: 7}]});
    if (!cfg.rem) return true;
    const perm = await LocalNotifications.requestPermissions();
    if (perm.display !== 'granted') return false;
    safe(() => PushNotifications.register()); /* الإذن اتمنح دلوقتي: سجّل الجهاز للإشعارات اللي كانت متوقفة */
    const [h, m] = String(cfg.remT || '20:00').split(':').map(n => +n || 0);
    await LocalNotifications.schedule({notifications: [{
      id: 7, title: 'GZ Arena', body: REM_MSGS[Math.floor(Math.random() * REM_MSGS.length)],
      schedule: {on: {hour: h, minute: m}, allowWhileIdle: true},
    }]});
    return true;
  } catch { return false; }
}
/* إبقاء الشاشة شغّالة أثناء اللعب */
let wl = null;
async function wake(on) {
  try {
    if (on && !wl && navigator.wakeLock) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); }
    else if (!on && wl) { await wl.release(); wl = null; }
  } catch {}
}
const inGame = p => /^\/(play|room)\//.test(p);
document.addEventListener('visibilitychange', () => { if (!document.hidden && cfg.awake && inGame(location.pathname)) wake(true); });
const REPO = 'g-z-arena/g-z-arena.github.io';
async function checkUpdate() {
  const info = await App.getInfo();
  const r = await fetch('https://api.github.com/repos/' + REPO + '/releases/latest', {headers: {Accept: 'application/vnd.github+json'}});
  if (!r.ok) throw new Error('http ' + r.status);
  const j = await r.json(), m = /app-v1\.0\.(\d+)/.exec(j.tag_name || ''), remote = m ? +m[1] : 0, cur = +info.build || 0;
  const a = (j.assets || []).find(x => /\.apk$/i.test(x.name));
  return {ver: info.version, tag: j.tag_name, newer: remote > cur, url: a ? a.browser_download_url : j.html_url, apk: !!a, size: a ? a.size : 0, force: /\[force\]/i.test(j.body || ''), notes: String(j.body || '').replace(/\[force\]/ig, '').trim().slice(0, 400)};
}

/* سيرفر الشبكة المحلية (LanHost) — plugin أندرويد اتكتب جوّه المشروع (app/lan/android) */
const LanHost = Capacitor.isNativePlatform() ? registerPlugin('LanHost') : null;
/* أول ما التطبيق العادي يفتح: نفك أي ربط بشبكة الواي فاي الخاصة بالهوتسبوت (كان بيتعمل وقت دخول غرفة محلية) */
if (LanHost) { try { LanHost.release().catch(() => {}) } catch (e) {} }

/* تحديث من جوّه التطبيق (AppUpdate plugin) */
const AppUpd = Capacitor.isNativePlatform() ? registerPlugin('AppUpdate') : null;

window.GZN = {
  updater: AppUpd && {
    canInstall: async () => (await AppUpd.canInstall()).ok,
    openSettings: () => AppUpd.openSettings(),
    download: url => AppUpd.download({url}),
    install: () => AppUpd.install(),
    cancel: () => AppUpd.cancel(),
    onProgress: fn => AppUpd.addListener('progress', fn),
  },
  lan: LanHost && {start: port => LanHost.start({port: port || 8080}), stop: () => LanHost.stop(), status: () => LanHost.status(),
    /* اللاعب: يدوّر على هوست على نفس الشبكة، ويدخله جوّه التطبيق (من غير إنترنت) */
    discover: () => LanHost.discover({port: 8080}), go: (ip, port, path) => LanHost.go({ip, port: port || 8080, path: path || '/games'}), release: () => LanHost.release()},
  native: Capacitor.isNativePlatform(),
  cfg,
  cfgFresh,
  /* بيرجّع إعدادات محفوظة في حساب اللاعب (بعد مسح التطبيق وتنزيله تاني) */
  applyCfg(o) { const ok = {hap: 'b', rem: 'b', awake: 'b', imm: 'b', sfx: 'b', rm: 'b', zen: 'b', remT: /^\d\d:\d\d$/, fs: /^[sml]$/, ac: /^[pbgr]$/}; for (const k in ok) { const t = ok[k]; if (o && (t === 'b' ? typeof o[k] === 'boolean' : typeof o[k] === 'string' && t.test(o[k]))) cfg[k] = o[k]; } saveCfg(); this.cfgFresh = false; if (cfg.rem) scheduleReminder(); this.onRoute(location.pathname); },
  setCfg(k, v) { cfg[k] = v; saveCfg(); if (k === 'rem' || k === 'remT') return scheduleReminder(); if (k === 'imm' || k === 'awake') this.onRoute(location.pathname); },
  async info() { try { return await App.getInfo(); } catch { return {}; } },
  checkUpdate,
  onRoute(p) {
    wake(cfg.awake && inGame(p));
    if (Capacitor.isNativePlatform()) safe(() => (cfg.imm && inGame(p)) ? StatusBar.hide() : StatusBar.show());
  },
  Network, Share, App,
  ready: withPerms(() => { hideSplash(); askInstallFirst(); }),
  askNotif,
  /* هزّات الأصوات: فوز/خسارة/ضغطة */
  sfxH(k) {
    if (!cfg.hap) return;
    if (k === 'win') safe(() => Haptics.notification({ type: NotificationType.Success }));
    else if (k === 'bad') safe(() => Haptics.notification({ type: NotificationType.Error }));
    else if (k === 'go') safe(() => Haptics.impact({ style: ImpactStyle.Medium }));
  },
  share: (title, text, url) => Share.share({ title, text, url, dialogTitle: title }),
};

if (Capacitor.isNativePlatform()) {
  safe(() => initPush(window.GZN)); /* إشعارات FCM (الدفع من السيرفر) */
  safe(() => StatusBar.setStyle({ style: Style.Dark }));
  safe(() => StatusBar.setBackgroundColor({ color: '#070a1c' }));
  setTimeout(withPerms(hideSplash), 7000); /* أمان: لو الصفحة اتأخرت (بعد ما اللاعب يرد على طلب الصلاحيات) */
  if (cfg.rem) scheduleReminder();
  /* فحص تحديث التطبيق مرة في اليوم */
  setTimeout(async () => {
    try {
      const last = +localStorage.getItem('gz_updchk') || 0;
      if (Date.now() - last < 864e5) return;
      localStorage.setItem('gz_updchk', String(Date.now()));
      const u = await checkUpdate();
      if (u.newer) { window.GZN.upd = u; window.dispatchEvent(new CustomEvent('gz-update', {detail: u})); }
    } catch {}
  }, 9000);
  /* هزّة خفيفة على أي زرار */
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('button,.btn,.nav a,[data-a],a.gc,.gc');
    if (t && !t.disabled && cfg.hap) safe(() => Haptics.impact({ style: ImpactStyle.Light }));
  }, { passive: true, capture: true });
  /* زر الرجوع بتاع الأندرويد */
  safe(() => App.addListener('backButton', () => {
    const m = document.getElementById('modal');
    if (m && m.innerHTML.trim()) { m.innerHTML = ''; return; }
    if (location.pathname !== '/' && history.length > 1) history.back();
    else App.exitApp();
  }));
}
