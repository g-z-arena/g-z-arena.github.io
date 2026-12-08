/* بيخفي زر "تحميل التطبيق" من الفوتر جوه التطبيق نفسه (الكلاس gzapp بيتضاف في build-www). الموقع العادي مش بيتأثر.
   تشغيل:  node tools/apply-hide-download-patch.mjs   — آمن للتشغيل أكتر من مرة */
import fs from 'node:fs';
const F = 'index.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('.gzapp .appdl{display:none')) { console.log('already patched'); process.exit(0); }
const a = '@media(prefers-reduced-motion:reduce){.gzf .appdl,.gzf .appdl:before{transition:none!important}}';
if (s.split(a).length - 1 !== 1) { console.error('❌ مش لاقي مكان الـ CSS'); process.exit(1); }
s = s.replace(a, () => a + '\n.gzapp .appdl{display:none!important}');
fs.writeFileSync(F, s);
console.log('✔ زر التحميل اتخفى جوه التطبيق');
