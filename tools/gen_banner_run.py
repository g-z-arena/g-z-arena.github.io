#!/usr/bin/env python3
"""(Superseded: assets/banners/run.webp is now the supplied artwork.) Generates assets/banners/run.webp (1200x675) — original art: violet rooftops, runner silhouette, guard drones.
Run: python3 tools/gen_banner_run.py"""
import random, math
from PIL import Image, ImageDraw, ImageFilter
W,H=1200,675
im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
for y in range(H):
    t=y/H;c=[int(a+(b-a)*t) for a,b in zip((43,31,102),(240,138,93))];d.line([(0,y),(W,y)],fill=tuple(c))
glow=Image.new('RGB',(W,H),(0,0,0));g=ImageDraw.Draw(glow);g.ellipse((760,250,1060,550),fill=(255,200,120));glow=glow.filter(ImageFilter.GaussianBlur(70))
im=Image.blend(im,Image.composite(glow,im,Image.new('L',(W,H),255)),.0)
from PIL import ImageChops
im=ImageChops.add(im,glow.point(lambda v:int(v*.55)))
d=ImageDraw.Draw(im)
r=random.Random(7)
def skyline(col,base,hmin,hmax,wmin,wmax,win=None):
    x=-20
    while x<W:
        w=r.randint(wmin,wmax);h=r.randint(hmin,hmax);d.rectangle((x,base-h,x+w,H),fill=col)
        if win:
            for wy in range(base-h+14,base-20,22):
                for wx in range(x+10,x+w-14,20):
                    if r.random()<.3:d.rectangle((wx,wy,wx+8,wy+9),fill=win)
        x+=w+r.randint(0,8)
skyline((92,60,150),470,120,300,90,170)
skyline((52,30,105),520,100,250,80,160,(255,211,107))
# foreground rooftops (ink)
ink=(15,9,40)
d.polygon([(0,600),(0,470),(300,470),(300,520),(470,520),(470,560),(520,560),(520,H),(0,H)],fill=ink)
d.polygon([(700,H),(700,520),(1200,500),(1200,H)],fill=ink)
d.rectangle((0,468,300,474),fill=(255,200,61));d.rectangle((700,516,1200,522),fill=(255,200,61))
d.rectangle((120,430,160,470),fill=ink);d.line([(100,470),(100,380)],fill=ink,width=4);d.rectangle((800,470,830,516),fill=ink)
def runner(cx,cy,s=1.0,rot=0):
    pts=lambda L:[(cx+x*s,cy+y*s) for x,y in L]
    outline=(139,61,255)
    for col,w in ((outline,26),(ink,18)):
        d.line(pts([(0,0),(-38,34),(-72,10)]),fill=col,width=int(w*s))
        d.line(pts([(0,0),(34,40),(70,58)]),fill=col,width=int(w*s))
        d.line(pts([(0,0),(-6,-70)]),fill=col,width=int(w*s*1.5))
        d.line(pts([(-6,-66),(46,-84),(88,-60)]),fill=col,width=int(w*s*.8))
        d.line(pts([(-6,-66),(-52,-92),(-78,-130)]),fill=col,width=int(w*s*.8))
    hx,hy=cx-8*s,cy-100*s
    d.ellipse((hx-20*s,hy-20*s,hx+20*s,hy+20*s),fill=outline);d.ellipse((hx-16*s,hy-16*s,hx+16*s,hy+16*s),fill=ink)
    d.rectangle((hx+2*s,hy-5*s,hx+22*s,hy+2*s),fill=(255,200,61))
    d.line([(hx-14*s,hy+10*s),(hx-80*s,hy+34*s),(hx-150*s,hy+22*s)],fill=(255,200,61),width=int(9*s))
runner(430,330,1.45)
# pursuing drones
for i,(x,y) in enumerate(((120,250),(70,320),(170,365))):
    d.ellipse((x-34,y-18,x+34,y+18),fill=(11,10,28));c=(255,59,92) if i%2==0 else (59,139,255);d.ellipse((x-9,y-30,x+9,y-12),fill=c)
beam=Image.new('RGBA',(W,H),(0,0,0,0));b=ImageDraw.Draw(beam)
for x,y in ((120,250),(70,320),(170,365)):b.polygon([(x+20,y),(x+380,y+70),(x+380,y-70)],fill=(255,59,92,40))
im=Image.alpha_composite(im.convert('RGBA'),beam.filter(ImageFilter.GaussianBlur(6))).convert('RGB')
d=ImageDraw.Draw(im)
# chips
for i in range(5):
    x=620+i*40;y=300-int(math.sin(i/4*math.pi)*70);d.polygon([(x+9*math.cos(a*1.047),y+9*math.sin(a*1.047)) for a in range(6)],fill=(255,200,61))
im.save('assets/banners/run.webp',quality=82,method=6);print('ok')
