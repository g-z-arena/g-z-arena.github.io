/* جسر التطبيق (Capacitor) — بيتجمّع بـ esbuild في www/vendor/native.js ويفضل خامل على الموقع العادي */
import {Capacitor} from '@capacitor/core';
import {App} from '@capacitor/app';
import {Haptics, ImpactStyle, NotificationType} from '@capacitor/haptics';
import {Network} from '@capacitor/network';
import {Share} from '@capacitor/share';
import {SplashScreen} from '@capacitor/splash-screen';
import {StatusBar, Style} from '@capacitor/status-bar';

const safe = f => { try { const r = f(); if (r && r.catch) r.catch(() => {}); } catch {} };
let hidden = false;
const hideSplash = () => { if (hidden) return; hidden = true; safe(() => SplashScreen.hide({ fadeOutDuration: 350 })); };

window.GZN = {
  native: Capacitor.isNativePlatform(),
  Network, Share, App,
  ready: hideSplash,
  /* هزّات الأصوات: فوز/خسارة/ضغطة */
  sfxH(k) {
    if (k === 'win') safe(() => Haptics.notification({ type: NotificationType.Success }));
    else if (k === 'bad') safe(() => Haptics.notification({ type: NotificationType.Error }));
    else if (k === 'go') safe(() => Haptics.impact({ style: ImpactStyle.Medium }));
  },
  share: (title, text, url) => Share.share({ title, text, url, dialogTitle: title }),
};

if (Capacitor.isNativePlatform()) {
  safe(() => StatusBar.setStyle({ style: Style.Dark }));
  safe(() => StatusBar.setBackgroundColor({ color: '#070a1c' }));
  setTimeout(hideSplash, 7000); /* أمان: لو الصفحة اتأخرت */
  /* هزّة خفيفة على أي زرار */
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('button,.btn,.nav a,[data-a],a.gc,.gc');
    if (t && !t.disabled) safe(() => Haptics.impact({ style: ImpactStyle.Light }));
  }, { passive: true, capture: true });
  /* زر الرجوع بتاع الأندرويد */
  safe(() => App.addListener('backButton', () => {
    const m = document.getElementById('modal');
    if (m && m.innerHTML.trim()) { m.innerHTML = ''; return; }
    if (location.pathname !== '/' && history.length > 1) history.back();
    else App.exitApp();
  }));
}
