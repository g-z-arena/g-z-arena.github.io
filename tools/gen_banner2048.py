#!/usr/bin/env python3
"""Generates assets/banners/g2048.webp (1200x675). Run: python3 tools/gen_banner2048.py"""
import os,random,math
from PIL import Image,ImageDraw,ImageFilter,ImageFont
random.seed(5)
W,H=1200,675;S=2
im=Image.new('RGB',(W*S,H*S));d=ImageDraw.Draw(im)
for y in range(H*S):  # vertical gradient navy->purple
    t=y/(H*S);d.line([(0,y),(W*S,y)],fill=(int(8+30*t),int(10+8*t),int(40+50*t)))
def glow(box,col,blur,r=24):
    l=Image.new('RGBA',im.size,(0,0,0,0));ImageDraw.Draw(l).rounded_rectangle(box,radius=r*S,fill=col);l=l.filter(ImageFilter.GaussianBlur(blur*S));im.paste(l,(0,0),l)
# background sparkles
for _ in range(90):
    x,y=random.randrange(W*S),random.randrange(H*S);r=random.randint(2,6)*S;c=random.choice([(60,120,255),(150,80,255),(255,200,60)]);d.rectangle([x,y,x+r,y+r],fill=c)
f=lambda n,sz:ImageFont.truetype(n,sz*S)
try:
    FB=f('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',100)
except Exception:FB=ImageFont.load_default()
PAL={2:((50,58,140),(215,222,255)),4:((60,80,175),(235,238,255)),8:((110,70,235),(255,255,255)),16:((140,70,250),(255,255,255)),32:((170,60,235),(255,255,255)),64:((205,40,130),(255,255,255)),128:((235,95,35),(255,255,255)),256:((245,150,0),(255,255,255)),512:((250,190,10),(50,30,0)),1024:((255,205,70),(50,30,0)),2048:((255,235,150),(60,35,0))}
# board (perspective-free, slight rotation applied after)
bx,by,bs=330,85,520;pad=22;cell=(bs-pad*5)/4
board=Image.new('RGBA',(bs*S,bs*S),(0,0,0,0));bd=ImageDraw.Draw(board)
glow_l=Image.new('RGBA',(bs*S+200*S,bs*S+200*S),(0,0,0,0))
bd.rounded_rectangle([0,0,bs*S-1,bs*S-1],radius=40*S,fill=(11,16,52,255),outline=(90,140,255,255),width=5*S)
grid=[[2,4,8,16],[0,128,32,64],[256,0,1024,512],[0,2,4,2048]]
for r in range(4):
    for c in range(4):
        x=pad+c*(cell+pad);y=pad+r*(cell+pad);box=[x*S,y*S,(x+cell)*S,(y+cell)*S];v=grid[r][c]
        if not v:bd.rounded_rectangle(box,radius=16*S,fill=(24,30,80,255));continue
        bg,fg=PAL[v];bd.rounded_rectangle(box,radius=16*S,fill=bg+(255,));bd.rounded_rectangle([box[0],box[1],box[2],box[1]+14*S],radius=16*S,fill=tuple(min(255,k+40) for k in bg)+(255,))
        sz=70 if v<100 else 58 if v<1000 else 46
        ft=f('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',sz);t=str(v);tw=bd.textlength(t,font=ft)
        bd.text((box[0]+(box[2]-box[0]-tw)/2,box[1]+(box[3]-box[1])/2-sz*S*.62),t,font=ft,fill=fg+(255,))
# glow behind special tile
board=board.rotate(-6,resample=Image.BICUBIC,expand=True)
# neon halo
halo=Image.new('RGBA',im.size,(0,0,0,0));hd=ImageDraw.Draw(halo)
hd.ellipse([(bx-60)*S,(by-10)*S,(bx+bs+60)*S,(by+bs+40)*S],fill=(120,70,255,120));halo=halo.filter(ImageFilter.GaussianBlur(60*S));im.paste(halo,(0,0),halo)
im.paste(board,((bx*S)-(board.width-bs*S)//2,(by*S)-(board.height-bs*S)//2),board)
# crown
cx,cy=600*S,42*S
crown=[(cx-95*S,cy+70*S),(cx-110*S,cy-10*S),(cx-50*S,cy+25*S),(cx,cy-35*S),(cx+50*S,cy+25*S),(cx+110*S,cy-10*S),(cx+95*S,cy+70*S)]
cl=Image.new('RGBA',im.size,(0,0,0,0));ImageDraw.Draw(cl).polygon(crown,fill=(255,200,40,255),outline=(140,80,0,255));ImageDraw.Draw(cl).rectangle([cx-95*S,cy+70*S,cx+95*S,cy+88*S],fill=(255,170,0,255),outline=(140,80,0,255))
for dx in(-110,0,110):ImageDraw.Draw(cl).ellipse([cx+(dx-12)*S,cy+(-35 if dx==0 else -10)*S-12*S,cx+(dx+12)*S,cy+(-35 if dx==0 else -10)*S+12*S],fill=(255,240,160,255))
sh=cl.filter(ImageFilter.GaussianBlur(14*S));im.paste(sh,(0,0),sh);im.paste(cl,(0,0),cl)
# floating small tiles
def tile(x,y,v,sz,rot):
    t=Image.new('RGBA',(sz*S,sz*S),(0,0,0,0));td=ImageDraw.Draw(t);bg,fg=PAL[v];td.rounded_rectangle([0,0,sz*S-1,sz*S-1],radius=int(sz*.2*S),fill=bg+(255,),outline=(255,255,255,90),width=2*S)
    ft=f('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',int(sz*.42));tw=td.textlength(str(v),font=ft);td.text(((sz*S-tw)/2,sz*S*.28),str(v),font=ft,fill=fg+(255,));t=t.rotate(rot,resample=Image.BICUBIC,expand=True)
    g=t.filter(ImageFilter.GaussianBlur(12*S));im.paste(g,(x*S,y*S),g);im.paste(t,(x*S,y*S),t)
tile(70,120,512,150,12);tile(990,100,128,130,-14);tile(110,420,64,120,-10);tile(960,400,256,160,9)
im=im.resize((W,H),Image.LANCZOS)
out=os.path.join(os.path.dirname(__file__),'..','assets','banners','g2048.webp');im.save(out,quality=88,method=6);print(out,os.path.getsize(out))
