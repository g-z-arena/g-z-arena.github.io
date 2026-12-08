/* إشعارات الأندرويد (FCM) — بتتركّب على window.GZN من native.js
   الجهاز بيتسجّل عند الـ Worker بعد تسجيل الدخول، والـ Worker هو اللي بيبعت عن طريق FCM. */
import {PushNotifications} from '@capacitor/push-notifications';

const PUSH_URL = 'https://gz-push.opaidaboda.workers.dev';
const safe = f => { try { const r = f(); if (r && r.catch) r.catch(() => {}); } catch {} };

export function initPush(GZN) {
  let tok = '', getId = null, started = false, last = '';

  const post = async (path, idToken, token) => {
    const r = await fetch(PUSH_URL + path, {
      method: 'POST',
      headers: {Authorization: 'Bearer ' + idToken, 'Content-Type': 'application/json'},
      body: JSON.stringify({token}),
    });
    return r.ok;
  };

  const sync = async () => {
    if (!tok || !getId) return;
    try {
      const idToken = await getId();
      const key = tok + '|' + idToken.slice(-16);
      if (key === last) return;
      if (await post('/register', idToken, tok)) last = key;
    } catch {}
  };

  const start = async () => {
    if (started) return;
    started = true;
    safe(() => PushNotifications.createChannel({id: 'gz_default', name: 'GZ Arena', description: 'طلبات الصداقة والدعوات', importance: 4, visibility: 1, vibration: true}));
    await PushNotifications.addListener('registration', t => { tok = t.value; sync(); });
    await PushNotifications.addListener('registrationError', () => {});
    /* ضغطة على الإشعار → افتح الصفحة المناسبة */
    await PushNotifications.addListener('pushNotificationActionPerformed', a => {
      const u = a && a.notification && a.notification.data && a.notification.data.url;
      if (typeof u === 'string' && u[0] === '/' && u[1] !== '/') {
        GZN.openUrl = u;
        window.dispatchEvent(new CustomEvent('gz-open', {detail: u}));
      }
    });
    let p = await PushNotifications.checkPermissions();
    if (p.receive === 'prompt' || p.receive === 'prompt-with-rationale') p = await PushNotifications.requestPermissions();
    if (p.receive === 'granted') await PushNotifications.register();
  };

  /* بيتنادى بعد تسجيل الدخول */
  GZN.pushLogin = g => { getId = g; if (!started) safe(start); else if (tok) sync(); else safe(() => PushNotifications.register()); };
  /* بيتنادى قبل تسجيل الخروج */
  GZN.pushLogout = async idToken => { try { if (tok) await post('/unregister', idToken, tok); } catch {} last = ''; getId = null; };
}
