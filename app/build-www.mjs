/* بيجهّز مجلد www/ للتطبيق: نسخة من الموقع + مكتبات Firebase/Supabase مضمّنة + خطوط محلية + جسر native.
   تشغيل: node app/build-www.mjs   (محتاج npm install الأول) */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WWW = path.join(ROOT, 'www');
const rel = (...p) => path.join(ROOT, ...p);
const log = (...a) => console.log('[www]', ...a);

fs.rmSync(WWW, {recursive: true, force: true});
fs.mkdirSync(path.join(WWW, 'vendor', 'fonts'), {recursive: true});

/* ---------- 1) نسخ ملفات الموقع ---------- */
const SKIP_ASSETS = new Set(['og-image.jpg', 'Banner1.png', 'Banner2.png', 'Banner2.webp.bak']);
function copyDir(src, dst, skip = () => false) {
  fs.mkdirSync(dst, {recursive: true});
  for (const e of fs.readdirSync(src, {withFileTypes: true})) {
    if (skip(e.name, src)) continue;
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    e.isDirectory() ? copyDir(s, d, skip) : fs.copyFileSync(s, d);
  }
}
for (const f of ['index.html', 'ui.js', 'quiz.js', 'quizdata.js', 'chess.js']) fs.copyFileSync(rel(f), path.join(WWW, f));
copyDir(rel('js'), path.join(WWW, 'js'), n => n.endsWith('.rules'));
copyDir(rel('assets'), path.join(WWW, 'assets'), n => SKIP_ASSETS.has(n));

/* اللوجو الأصلي كبير (حوالي 2 ميجا) — نصغّره */
try {
  const sharp = (await import('sharp')).default;
  await sharp(rel('Logo.png')).resize(512, 512, {fit: 'inside'}).png({compressionLevel: 9, palette: true}).toFile(path.join(WWW, 'Logo.png'));
} catch (e) { log('sharp مش متاح — هنستخدم اللوجو الأصلي', e.message); fs.copyFileSync(rel('Logo.png'), path.join(WWW, 'Logo.png')); }

/* ---------- 2) تجميع المكتبات محليًا ---------- */
const common = {bundle: true, format: 'esm', minify: true, target: 'es2020', logLevel: 'warning', legalComments: 'none'};
await build({...common, entryPoints: [rel('app/firebase-entry.js')], outfile: path.join(WWW, 'vendor/firebase.js')});
await build({...common, entryPoints: [rel('app/supabase-entry.js')], outfile: path.join(WWW, 'vendor/supabase.js')});
await build({...common, format: 'iife', entryPoints: [rel('app/native.js')], outfile: path.join(WWW, 'vendor/native.js')});
/* وضع الشبكة المحلية (LAN): سيرفر الهوست بيقدّم النسخ دي بدل firebase.js/supabase.js — من غير تجميع عشان نواة lan-core تفضل نسخة واحدة */
for (const f of ['lan-core.js', 'firebase-lan.js', 'supabase-lan.js']) fs.copyFileSync(rel('app/lan', f), path.join(WWW, 'vendor', f));
log('vendor bundles ✔');

/* ---------- 3) الخطوط (Google Fonts → ملفات محلية) ---------- */
const UA = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36';
const FONT_CSS = [
  'https://fonts.googleapis.com/css2?family=Changa:wght@500;700;800&family=Cairo:wght@400;600;700&display=swap',
  'https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,400,1,0&display=block',
];
let css = '';
let n = 0;
for (const u of FONT_CSS) {
  let txt = await (await fetch(u, {headers: {'User-Agent': UA}})).text();
  const urls = [...new Set([...txt.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]))];
  for (const fu of urls) {
    const name = 'f' + (n++) + '.woff2';
    const buf = Buffer.from(await (await fetch(fu, {headers: {'User-Agent': UA}})).arrayBuffer());
    fs.writeFileSync(path.join(WWW, 'vendor/fonts', name), buf);
    txt = txt.split(fu).join('/vendor/fonts/' + name);
  }
  css += txt + '\n';
}
fs.writeFileSync(path.join(WWW, 'vendor/fonts.css'), css);
log('fonts ✔', n, 'files');

/* ---------- 4) تعديل المصادر الخارجية ---------- */
function patch(file, fn) {
  const p = path.join(WWW, file);
  const a = fs.readFileSync(p, 'utf8'), b = fn(a);
  fs.writeFileSync(p, b);
  return a !== b;
}
patch('index.html', h => {
  h = h.replace(/https:\/\/www\.gstatic\.com\/firebasejs\/[\d.]+\/firebase-(?:app|auth|firestore)\.js/g, '/vendor/firebase.js');
  h = h.replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@[\d.]+\/\+esm/g, '/vendor/supabase.js');
  /* لينكات الخطوط → محلي (بنشيل اللينكات الخارجية وبنحط واحد محلي) */
  h = h.replace(/<link[^>]+fonts\.googleapis\.com[^>]*>\s*/g, '');
  h = h.replace(/<link[^>]+fonts\.gstatic\.com[^>]*>\s*/g, '').replace(/<link[^>]+rel="preconnect"[^>]*>\s*/g, '');
  h = h.replace('</head>', '<link rel="stylesheet" href="/vendor/fonts.css">\n<script>window.GZAPP=1;document.documentElement.classList.add("gzapp")</script>\n<script src="/vendor/native.js"></script>\n</head>');
  return h;
});
for (const f of fs.readdirSync(path.join(WWW, 'js/games'))) {
  patch('js/games/' + f, t => t.replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@[\d.]+\/\+esm/g, '/vendor/supabase.js'));
}

/* ---------- 5) فحص أخير: مفيش استدعاء خارجي مهم فاضل ---------- */
const idx = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8');
const leftovers = [...idx.matchAll(/(?:import|src=|href=)\s*\(?\s*["'](https:\/\/(?:www\.gstatic|cdn\.jsdelivr|fonts\.g)[^"']+)/g)].map(m => m[1]);
if (leftovers.length) { console.error('❌ لسه فيه مصادر خارجية:', leftovers); process.exit(1); }
const size = (function walk(d) { let s = 0; for (const e of fs.readdirSync(d, {withFileTypes: true})) s += e.isDirectory() ? walk(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size; return s; })(WWW);
log('تمام ✔ حجم www =', (size / 1048576).toFixed(1), 'MB');
