/* بيعدّل مشروع الأندرويد المتولّد (android/) بعد cap add: رقم الإصدار + التوقيع */
import fs from 'node:fs';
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
