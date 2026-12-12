#!/usr/bin/env python3
"""Generates banners for race / slice -> assets/banners/*.webp (1200x675). Run: python3 tools/gen_banners_solo2.py"""
import os,random,math
from PIL import Image,ImageDraw,ImageFilter
random.seed(5);W,H=1200,675;S=2
def base(c1,c2):
    im=Image.new('RGB',(W*S,H*S));d=ImageDraw.Draw(im)
    for y in range(H*S):
        t=y/(H*S);d.line([(0,y),(W*S,y)],fill=tuple(int(c1[i]+(c2[i]-c1[i])*t) for i in range(3)))
    return im
def glow(im,fn,blur):
    l=Image.new('RGBA',im.size,(0,0,0,0));fn(ImageDraw.Draw(l));g=l.filter(ImageFilter.GaussianBlur(blur*S));im.paste(g,(0,0),g);im.paste(l,(0,0),l)
def save(im,name):
    im=im.resize((W,H),Image.LANCZOS);out=os.path.join(os.path.dirname(__file__),'..','assets','banners',name+'.webp');im.save(out,quality=88,method=6);print(out,os.path.getsize(out))
# ---- RACE: perspective road with a purple car
im=base((16,10,50),(60,24,110));d=ImageDraw.Draw(im)
hz=250*S;cx=600*S
d.polygon([(cx-60*S,hz),(cx+60*S,hz),(W*S,H*S),(0,H*S)],fill=(37,42,61))
for k in range(8):
    t0=k/8;t1=(k+.5)/8;f=lambda t:t*t
    y0=hz+(H*S-hz)*f(t0);y1=hz+(H*S-hz)*f(t1);w0=2+10*f(t0)*S;w1=2+10*f(t1)*S
    d.polygon([(cx-w0,y0),(cx+w0,y0),(cx+w1,y1),(cx-w1,y1)],fill=(255,255,255))
for sx in (-1,1):d.line([(cx+sx*60*S,hz),(cx+sx*620*S,H*S)],fill=(255,200,61),width=10*S)
def car(d):
    x,y=cx,520*S
    d.rounded_rectangle([x-130*S,y-210*S,x+130*S,y+120*S],radius=60*S,fill=(139,61,255,255),outline=(255,255,255,255),width=5*S)
    d.rounded_rectangle([x-96*S,y-150*S,x+96*S,y-70*S],radius=24*S,fill=(10,14,40,255))
    d.rectangle([x-8*S,y-60*S,x+8*S,y+90*S],fill=(238,241,255,255))
    for sx in (-1,1):d.rounded_rectangle([x+sx*100*S-26*S,y+60*S,x+sx*100*S+26*S,y+105*S],radius=8*S,fill=(255,77,109,255))
    d.polygon([(x-50*S,y+120*S),(x,y+250*S),(x+50*S,y+120*S)],fill=(255,180,0,230))
glow(im,car,16)
def side(d):
    for k in range(7):
        y=(300+k*50)*S;d.line([(60*S,y),(300*S,y)],fill=(120,200,255,200),width=5*S);d.line([(900*S,y+20*S),(1140*S,y+20*S)],fill=(120,200,255,200),width=5*S)
glow(im,side,6);save(im,'race')
# ---- SLICE: fruits split by a slash
im=base((32,18,74),(110,40,140))
def fruit(d):
    for x,y,r,c in [(300,260,110,(255,77,109)),(900,300,100,(255,154,46)),(620,430,130,(255,200,61)),(170,500,70,(176,107,255)),(1030,500,76,(126,217,87))]:
        x*=S;y*=S;r*=S;d.ellipse([x-r,y-r,x+r,y+r],fill=c+(255,),outline=(255,255,255,255),width=4*S);d.ellipse([x-r*.78,y-r*.78,x+r*.78,y+r*.78],outline=(255,255,255,120),width=3*S)
    # cut halves
    x,y,r=620*S,250*S,100*S
    d.pieslice([x-r,y-r,x+r,y+r],180,360,fill=(255,77,109,255),outline=(255,255,255,255),width=4*S);d.pieslice([x-r,y-r+24*S,x+r,y+r+24*S],0,180,fill=(255,77,109,255),outline=(255,255,255,255),width=4*S)
    for i in range(8):
        a=random.random()*6.28;rr=random.random()*r*.6;px,py=x+rr*math.cos(a),y+60*S+abs(rr*math.sin(a))*.7;d.ellipse([px-5*S,py-5*S,px+5*S,py+5*S],fill=(20,10,30,255))
glow(im,fruit,14)
def slash(d):
    d.line([(120*S,640*S),(1080*S,40*S)],fill=(255,255,255,255),width=14*S)
glow(im,slash,10)
d=ImageDraw.Draw(im)
for _ in range(40):
    x,y=random.randrange(W*S),random.randrange(H*S);r=random.randint(3,9)*S;d.ellipse([x,y,x+r,y+r],fill=random.choice([(255,77,109),(255,200,61),(255,255,255)]))
save(im,'slice')
