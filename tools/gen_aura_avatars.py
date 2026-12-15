#!/usr/bin/env python3
"""يولّد أفاتارات موسم "محاربو الهالة" (SVG أصلي -> WebP 320x320) في assets/avatars/shop/aura-*.webp
تشغيل: python3 tools/gen_aura_avatars.py"""
import math, random, os, io
from playwright.sync_api import sync_playwright
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'avatars', 'shop')
# اسم الملف، الاسم العربي، ألوان: شعر فاتح/غامق، أورا، جلد، ستايل، عين
W = [
 ('aura-sun.webp',   'محارب الشمس',   dict(h1='#ffe55c', h2='#ff9a1f', au='#ffb400', au2='#ff6a00', sk='#f3c6a0', st='spike', ey='#3be0ff', n=9, L=1.0, seed=3)),
 ('aura-wave.webp',  'محارب الموج',   dict(h1='#9ff3ff', h2='#2f7bff', au='#34c8ff', au2='#2f4bff', sk='#e8b98f', st='sweep', ey='#ffffff', n=7, L=1.0, seed=5)),
 ('aura-crimson.webp','محارب القرمز', dict(h1='#ff7a7a', h2='#a5121b', au='#ff3b4a', au2='#7a0010', sk='#d9a278', st='long', ey='#ffd24a', n=11, L=1.25, seed=7)),
 ('aura-silver.webp','محارب الفضة',   dict(h1='#ffffff', h2='#b9a8ff', au='#b57bff', au2='#5b2bd6', sk='#f1d0b4', st='spike', ey='#ff4de0', n=8, L=1.1, seed=11)),
 ('aura-forest.webp','محارب الغابة',  dict(h1='#9bff9b', h2='#15a85a', au='#2ee59d', au2='#0b7a3b', sk='#c98f66', st='sweep', ey='#fff27a', n=8, L=.95, seed=13, band=True)),
 ('aura-legend.webp','أسطورة الهالة', dict(h1='#fffbd0', h2='#ffc21a', au='#ffd24a', au2='#ff4d1a', sk='#f6d3b0', st='long', ey='#ffffff', n=13, L=1.45, seed=17, crown=True)),
]
def P(cx, cy, r, a): return cx + r*math.cos(a), cy + r*math.sin(a)

def hair(c, id_):
    rnd = random.Random(c['seed']); n = c['n']; L = c['L']; cx, cy = 160, 128
    out = []
    for i in range(n):
        t = i/(n-1)
        a = math.pi*(1.05 + .9*t)             # من الشمال لفوق لليمين
        if c['st'] == 'sweep': a += .35 - .5*t
        R0 = 62
        L0 = (46 + rnd.random()*30) * L * (1.15 if 0.3 < t < 0.7 else .85)
        if c['st'] == 'long': L0 *= 1.1
        L0 *= .82
        wid = .30 + rnd.random()*.1
        p1 = P(cx, cy, R0, a-wid); p2 = P(cx, cy, R0, a+wid)
        tip = P(cx, cy, R0+L0, a + (.18 if c['st']=='sweep' else (rnd.random()-.5)*.25))
        m1 = P(cx, cy, R0+L0*.5, a-wid*.5); m2 = P(cx, cy, R0+L0*.45, a+wid*.4)
        out.append(f'<path d="M{p1[0]:.1f} {p1[1]:.1f}Q{m1[0]:.1f} {m1[1]:.1f} {tip[0]:.1f} {tip[1]:.1f}Q{m2[0]:.1f} {m2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}Z" fill="url(#hg{id_})" stroke="{c["h2"]}" stroke-width="2" stroke-linejoin="round"/>')
    return ''.join(out)

def svg(c, id_):
    rnd = random.Random(c['seed']+100)
    sp = ''
    for i in range(26):
        a = rnd.random()*math.pi*2; r = 98 + rnd.random()*58; x, y = P(160, 150, r, a)
        sp += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{1+rnd.random()*2.6:.1f}" fill="{c["h1"]}" opacity="{.5+rnd.random()*.5:.2f}"/>'
    # شعلات الهالة خلف الشخصية
    fl = ''
    for i in range(16):
        a = math.pi*(1.0+1.0*i/15) + (rnd.random()-.5)*.1; L0 = 70+rnd.random()*60
        p1 = P(160, 170, 96, a-.12); p2 = P(160, 170, 96, a+.12); tip = P(160, 170, 96+L0, a+(rnd.random()-.5)*.25)
        fl += f'<path d="M{p1[0]:.0f} {p1[1]:.0f}Q{tip[0]:.0f} {tip[1]:.0f} {p2[0]:.0f} {p2[1]:.0f}Z" fill="url(#ag{id_})" opacity=".85"/>'
    band = f'<path d="M104 118Q160 96 216 118L216 134Q160 112 104 134Z" fill="#ff3b4a" stroke="#7a0010" stroke-width="3"/><circle cx="160" cy="112" r="9" fill="#ffd24a" stroke="#7a0010" stroke-width="2.5"/>' if c.get('band') else ''
    crown = '<path d="M112 70L128 36L146 62L160 28L174 62L192 36L208 70Z" fill="#fff3b0" stroke="#a65508" stroke-width="3" stroke-linejoin="round"/><circle cx="160" cy="46" r="6" fill="#ff4d1a"/>' if c.get('crown') else ''
    scar = f'<path d="M198 112L214 140" stroke="#00000055" stroke-width="3" stroke-linecap="round"/>' if c['st']=='long' and not c.get('crown') else ''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" width="320" height="320"><defs>
<radialGradient id="bg{id_}" cx="50%" cy="58%" r="75%"><stop offset="0" stop-color="{c["au2"]}" stop-opacity=".85"/><stop offset=".55" stop-color="#101436"/><stop offset="1" stop-color="#05071a"/></radialGradient>
<linearGradient id="hg{id_}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{c["h1"]}"/><stop offset="1" stop-color="{c["h2"]}"/></linearGradient>
<radialGradient id="ag{id_}" cx="50%" cy="100%" r="100%"><stop offset="0" stop-color="{c["au"]}"/><stop offset="1" stop-color="{c["au2"]}" stop-opacity="0"/></radialGradient>
<linearGradient id="gi{id_}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2f7a"/><stop offset="1" stop-color="#0d1040"/></linearGradient>
<filter id="gl{id_}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter></defs>
<rect width="320" height="320" fill="url(#bg{id_})"/>
<circle cx="160" cy="170" r="110" fill="{c["au"]}" opacity=".55" filter="url(#gl{id_})"/>
{fl}{sp}
<path d="M40 330Q52 250 118 232L202 232Q268 250 280 330Z" fill="url(#gi{id_})" stroke="{c["au"]}" stroke-width="3"/>
<path d="M118 232L160 290L202 232" fill="none" stroke="{c["au"]}" stroke-width="5" stroke-linejoin="round"/>
<rect x="138" y="196" width="44" height="46" rx="14" fill="{c["sk"]}"/><rect x="138" y="196" width="44" height="14" fill="#0003"/>
{hair(c,id_)}
<ellipse cx="160" cy="142" rx="62" ry="70" fill="{c["sk"]}" stroke="#0004" stroke-width="2"/>
<path d="M98 126Q100 82 160 78Q220 82 222 126Q196 100 160 104Q124 100 98 126Z" fill="url(#hg{id_})" stroke="{c["h2"]}" stroke-width="2"/>
{band}{scar}
<path d="M120 130L150 140" stroke="#1a1020" stroke-width="7" stroke-linecap="round"/><path d="M200 130L170 140" stroke="#1a1020" stroke-width="7" stroke-linecap="round"/>
<path d="M124 146Q137 138 150 148Q138 156 124 146Z" fill="#fff"/><path d="M196 146Q183 138 170 148Q182 156 196 146Z" fill="#fff"/>
<circle cx="138" cy="147" r="6" fill="{c["ey"]}"/><circle cx="182" cy="147" r="6" fill="{c["ey"]}"/><circle cx="138" cy="147" r="2.6" fill="#05071a"/><circle cx="182" cy="147" r="2.6" fill="#05071a"/>
<path d="M150 186Q160 192 170 186" stroke="#7a3a2a" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M156 158L152 172L162 172" stroke="#0003" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
{crown}
<path d="M70 280L96 252L90 276L112 262" stroke="{c["h1"]}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>
<path d="M250 276L228 248L236 270L212 258" stroke="{c["h1"]}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>
</svg>'''

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 320, 'height': 320})
        for i, (fn, nm, c) in enumerate(W):
            pg.set_content('<body style="margin:0">' + svg(c, str(i)) + '</body>')
            im = Image.open(io.BytesIO(pg.screenshot(clip={'x':0,'y':0,'width':320,'height':320}))).convert('RGB')
            im.save(os.path.join(OUT, fn), 'WEBP', quality=88, method=6)
            print(fn, nm, os.path.getsize(os.path.join(OUT, fn)))
        b.close()
