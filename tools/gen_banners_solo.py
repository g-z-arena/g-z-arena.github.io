#!/usr/bin/env python3
"""Generates banners for xo / space / flap -> assets/banners/*.webp (1200x675). Run: python3 tools/gen_banners_solo.py"""
import os,random,math
from PIL import Image,ImageDraw,ImageFilter,ImageFont
random.seed(11);W,H=1200,675;S=2
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def base(c1,c2):
    im=Image.new('RGB',(W*S,H*S));d=ImageDraw.Draw(im)
    for y in range(H*S):
        t=y/(H*S);d.line([(0,y),(W*S,y)],fill=tuple(int(c1[i]+(c2[i]-c1[i])*t) for i in range(3)))
    return im
def glow(im,fn,blur):
    l=Image.new('RGBA',im.size,(0,0,0,0));fn(ImageDraw.Draw(l));g=l.filter(ImageFilter.GaussianBlur(blur*S));im.paste(g,(0,0),g);im.paste(l,(0,0),l)
def stars(im,n=140):
    d=ImageDraw.Draw(im)
    for _ in range(n):
        x,y=random.randrange(W*S),random.randrange(H*S);r=random.randint(1,4)*S;d.ellipse([x,y,x+r,y+r],fill=random.choice([(255,255,255),(150,170,255),(255,210,120)]))
def save(im,name):
    im=im.resize((W,H),Image.LANCZOS);out=os.path.join(os.path.dirname(__file__),'..','assets','banners',name+'.webp');im.save(out,quality=88,method=6);print(out,os.path.getsize(out))
# ---- XO
im=base((10,14,52),(48,20,100));stars(im,80)
def xo(d):
    cx,cy,s=600*S,340*S,150*S
    for i in (1,2):d.line([(cx-s/2+i*s-s,cy-1.5*s),(cx-s/2+i*s-s,cy+1.5*s)],fill=(150,170,255,230),width=10*S);d.line([(cx-1.5*s,cy-s/2+i*s-s),(cx+1.5*s,cy-s/2+i*s-s)],fill=(150,170,255,230),width=10*S)
    for (gx,gy,k) in [(-1,-1,'x'),(0,0,'o'),(1,1,'x'),(1,-1,'o'),(-1,1,'o'),(0,-1,'x')]:
        x,y=cx+gx*s,cy+gy*s;r=52*S
        if k=='x':d.line([(x-r,y-r),(x+r,y+r)],fill=(77,178,255,255),width=22*S);d.line([(x+r,y-r),(x-r,y+r)],fill=(77,178,255,255),width=22*S)
        else:d.ellipse([x-r,y-r,x+r,y+r],outline=(255,200,61,255),width=22*S)
    d.line([(cx-1.5*s+20*S,cy+s),(cx+1.5*s-20*S,cy-s)],fill=(255,80,120,255),width=14*S)
glow(im,xo,26);save(im,'xo')
# ---- SPACE
im=base((4,6,28),(30,16,80));stars(im,260)
def sp(d):
    cx,cy=600*S,380*S
    d.polygon([(cx,cy-230*S),(cx+70*S,cy+40*S),(cx,cy+10*S),(cx-70*S,cy+40*S)],fill=(77,178,255,255),outline=(255,255,255,255))
    d.rectangle([cx-9*S,cy-90*S,cx+9*S,cy-10*S],fill=(255,255,255,255));d.polygon([(cx-30*S,cy+30*S),(cx,cy+190*S),(cx+30*S,cy+30*S)],fill=(255,180,0,255))
    for ex,ey,col in [(250,150,(255,85,119)),(900,170,(255,107,214)),(1000,420,(255,180,0)),(180,440,(255,107,214)),(800,520,(255,85,119))]:
        x,y=ex*S,ey*S;d.polygon([(x,y+50*S),(x+46*S,y-34*S),(x,y-14*S),(x-46*S,y-34*S)],fill=col+(255,))
    for bx in (-35,0,35):d.rectangle([(cx+bx*S)-4*S,60*S,(cx+bx*S)+4*S,250*S],fill=(140,200,255,255))
glow(im,sp,22);save(im,'space')
# ---- FLAP
im=base((30,50,140),(130,60,210))
def fl(d):
    for x,t,b in [(170,0,230),(170,420,675),(900,0,330),(900,520,675)]:
        d.rectangle([x*S,t*S,(x+110)*S,b*S],fill=(47,210,138,255),outline=(20,120,80,255),width=4*S)
        d.rectangle([(x-8)*S,(b-34 if t==0 else t)*S,(x+118)*S,(b if t==0 else t+34)*S],fill=(74,240,166,255))
    cx,cy=600*S,320*S
    d.ellipse([cx-120*S,cy-90*S,cx+120*S,cy+90*S],fill=(255,200,61,255),outline=(120,70,0,255),width=5*S)
    d.ellipse([cx-100*S,cy-10*S,cx+10*S,cy+70*S],fill=(255,138,0,255));d.ellipse([cx+20*S,cy-60*S,cx+90*S,cy+4*S],fill=(255,255,255,255));d.ellipse([cx+48*S,cy-40*S,cx+78*S,cy-8*S],fill=(10,10,20,255))
    d.polygon([(cx+110*S,cy-10*S),(cx+190*S,cy+14*S),(cx+110*S,cy+36*S)],fill=(255,77,109,255))
glow(im,fl,18)
d=ImageDraw.Draw(im)
for _ in range(7):
    x,y=random.randrange(W*S),random.randrange(300*S);d.ellipse([x,y,x+120*S,y+50*S],fill=(255,255,255))
save(im,'flap')
