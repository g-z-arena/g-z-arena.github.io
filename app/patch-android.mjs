/* بيعدّل مشروع الأندرويد المتولّد (android/) بعد cap add: رقم الإصدار + التوقيع + سيرفر الشبكة المحلية (LanHost) */
import fs from 'node:fs';
import path from 'node:path';
const f = 'android/app/build.gradle';
let g = fs.readFileSync(f, 'utf8');
const vc = process.env.VERSION_CODE || '1', vn = process.env.VERSION_NAME || '1.0.0';
g = g.replace(/versionCode\s+\d+/, `versionCode ${vc}`).replace(/versionName\s+"[^"]*"/, `versionName "${vn}"`);
if (process.env.KS_FILE) {
  const sc = `    signingConfigs {
        release {
            storeFile file(System.getenv("KS_FILE"))
            storePassword System.getenv("KS_PASS")
            keyAlias System.getenv("KS_ALIAS")
            keyPassword System.getenv("KS_KEYPASS")
        }
    }
`;
  if (!/buildTypes\s*\{\s*release\s*\{/.test(g)) throw new Error('buildTypes.release مش موجود في build.gradle');
  g = g.replace(/(buildTypes\s*\{\s*release\s*\{)/, '$1\n            signingConfig signingConfigs.release');
  g = g.replace(/(\n\s*)buildTypes\s*\{/, (m) => `\n${sc}${m.replace(/^\n/, '')}`);
}
fs.writeFileSync(f, g);
console.log('build.gradle patched: versionCode', vc, 'versionName', vn, 'signed:', !!process.env.KS_FILE);

/* ---------- وضع الشبكة المحلية: كود Java + تسجيل الـplugin + صلاحيات ---------- */
const pkgDir = 'android/app/src/main/java/com/gzarena/app';
fs.mkdirSync(pkgDir, { recursive: true });
for (const j of ['LanHub.java', 'LanHostPlugin.java']) fs.copyFileSync(path.join('app/lan/android', j), path.join(pkgDir, j));
fs.writeFileSync(path.join(pkgDir, 'MainActivity.java'), `package com.gzarena.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(LanHostPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
`);
const mf = 'android/app/src/main/AndroidManifest.xml';
let m = fs.readFileSync(mf, 'utf8');
/* HTTP/WS على الشبكة المحلية (127.0.0.1 والهوتسبوت) محتاج السماح بـcleartext */
if (!/usesCleartextTraffic/.test(m)) m = m.replace('<application', '<application android:usesCleartextTraffic="true"');
for (const perm of ['ACCESS_NETWORK_STATE', 'ACCESS_WIFI_STATE', 'INTERNET']) {
  if (!m.includes('android.permission.' + perm)) m = m.replace('</manifest>', `    <uses-permission android:name="android.permission.${perm}" />\n</manifest>`);
}
fs.writeFileSync(mf, m);
console.log('LanHost plugin + manifest patched');
