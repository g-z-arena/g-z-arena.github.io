#!/usr/bin/env python3
"""Generates the Egyptian-alley (حارة مصرية) map for the Impostor game:
   assets/impostor/alley/{map.png,props.png,data.json}.  Run: python3 tools/gen_alley.py
   Same grid/format as gen_bunker.py; everything is drawn in code (original art)."""
import json,random,os,math
from collections import deque
from PIL import Image,ImageDraw
random.seed(23)
OUT=os.path.join(os.path.dirname(__file__),'..','assets','impostor','alley')
os.makedirs(OUT,exist_ok=True)
TS=16;GW,GH=48,30
ROOMS={ # name:(x,y,w,h)
 'bakery':(2,2,10,5),'pharmacy':(2,8,10,4),'workshop':(2,17,10,5),'sabil':(2,23,10,4),
 'ahwa':(17,2,14,10),'attara':(17,17,6,10),'grocery':(24,17,7,10),
 'omda':(36,2,10,5),'barber':(36,8,10,4),'house':(36,17,10,5),'fuul':(36,23,10,4)}
HALLS={'hall':(2,13,44,3),'vL':(13,2,3,26),'vR':(32,2,3,26)}
OPEN=[(12,3,1,3),(12,8,1,3),(5,12,3,1),(5,16,3,1),(12,18,1,3),(12,23,1,3),
 (16,4,1,3),(31,4,1,3),(21,12,4,1),(18,16,3,1),(16,20,1,3),(25,16,3,1),(31,20,1,3),
 (35,3,1,3),(35,8,1,3),(40,12,3,1),(40,16,3,1),(35,18,1,3),(35,23,1,3)]
RL={'bakery':'الفرن البلدي','pharmacy':'الصيدلية','workshop':'ورشة الميكانيكي','sabil':'السبيل','ahwa':'القهوة البلدي','attara':'العطارة','grocery':'البقالة','omda':'بيت العمدة','barber':'الحلّاق','house':'بيت أم علي','fuul':'محل الفول','hall':'شارع الحارة'}
mask=[[0]*GW for _ in range(GH)]
room_of=[[None]*GW for _ in range(GH)]
def fill(r,name):
    x,y,w,h=r
    for j in range(y,y+h):
        for i in range(x,x+w):mask[j][i]=1;room_of[j][i]=name
for k,v in ROOMS.items():fill(v,k)
for k,v in HALLS.items():fill(v,'hall')
for (x,y,w,h) in OPEN:
    for j in range(y,y+h):
        for i in range(x,x+w):
            mask[j][i]=1
            if room_of[j][i] is None:room_of[j][i]='hall'
walk=lambda i,j:0<=i<GW and 0<=j<GH and mask[j][i]==1
FLOOR={'bakery':(196,160,112),'pharmacy':(190,200,196),'workshop':(120,112,104),'sabil':(176,164,138),'ahwa':(168,120,78),'attara':(184,142,92),'grocery':(188,170,120),
 'omda':(150,86,72),'barber':(170,190,196),'house':(186,150,126),'fuul':(204,180,120),'hall':(190,166,120)}
def tint(c,d):return tuple(max(0,min(255,v+d)) for v in c)
PLASTER=[(222,176,100),(214,124,116),(104,176,170),(232,206,150),(176,140,196),(120,170,110)]
W,H=GW*TS,GH*TS
im=Image.new('RGB',(W,H),(30,22,26));d=ImageDraw.Draw(im)
# outside the quarter: dark ground + scattered stones
for _ in range(420):
    x,y=random.randrange(W),random.randrange(H);c=random.choice([(44,34,36),(54,42,42),(38,28,30)]);r=random.choice([1,1,2,3]);d.ellipse([x-r,y-r,x+r,y+r],fill=c)
hull=lambda i,j:1<=i<=46 and 1<=j<=28
def block_col(i,j):return PLASTER[((i//5)+(j//7)*2)%len(PLASTER)]
for j in range(GH):
    for i in range(GW):
        x0,y0=i*TS,j*TS
        if walk(i,j):
            rn=room_of[j][i];b=FLOOR.get(rn,FLOOR['hall']);chk=((i+j)%2)*4-2
            col=tint(b,chk);d.rectangle([x0,y0,x0+15,y0+15],fill=col)
            if rn=='hall':  # cobblestones
                d.line([x0,y0+7,x0+15,y0+7],fill=tint(col,-26));d.line([x0+((j%2)*8)+4,y0,x0+((j%2)*8)+4,y0+7],fill=tint(col,-26));d.line([x0+(((j+1)%2)*8)+4,y0+8,x0+(((j+1)%2)*8)+4,y0+15],fill=tint(col,-26))
                if (i*7+j*5)%7==0:d.ellipse([x0+3,y0+3,x0+6,y0+5],fill=tint(col,12))
            else:  # painted floor tiles
                d.line([x0+15,y0,x0+15,y0+15],fill=tint(col,-20));d.line([x0,y0+15,x0+15,y0+15],fill=tint(col,-20));d.line([x0,y0,x0+14,y0],fill=tint(col,10))
                if (i+j)%2==0:d.rectangle([x0+6,y0+6,x0+9,y0+9],fill=tint(col,-12))
        elif hull(i,j):
            south=walk(i,j+1);near=any(walk(i+a,j+b) for a,b in((1,0),(-1,0),(0,1),(0,-1)))
            pc=block_col(i,j)
            if south:  # painted plaster facade with shuttered window / mashrabiya
                d.rectangle([x0,y0,x0+15,y0+15],fill=pc);d.rectangle([x0,y0,x0+15,y0+2],fill=tint(pc,34));d.rectangle([x0,y0+13,x0+15,y0+15],fill=tint(pc,-70))
                d.line([x0+15,y0+3,x0+15,y0+12],fill=tint(pc,-24))
                if i%5==2:
                    d.rectangle([x0+3,y0+3,x0+12,y0+12],fill=(86,52,30),outline=(40,24,14))
                    for s in range(4,12,2):d.line([x0+s,y0+4,x0+s,y0+11],fill=(130,86,50))
                    d.line([x0+3,y0+7,x0+12,y0+7],fill=(130,86,50))
                elif (i+j)%6==0:d.rectangle([x0+6,y0+6,x0+9,y0+9],fill=tint(pc,-36))
            elif near:  # parapet
                d.rectangle([x0,y0,x0+15,y0+15],fill=tint(pc,-44));d.rectangle([x0,y0,x0+15,y0+1],fill=tint(pc,-8));d.rectangle([x0,y0+14,x0+15,y0+15],fill=tint(pc,-90))
                if walk(i+1,j):d.rectangle([x0+14,y0,x0+15,y0+15],fill=tint(pc,20))
                if walk(i-1,j):d.rectangle([x0,y0,x0+1,y0+15],fill=tint(pc,20))
            else:  # rooftop: terracotta + water tanks / laundry
                d.rectangle([x0,y0,x0+15,y0+15],fill=(128,72,54));d.line([x0,y0+7,x0+15,y0+7],fill=(104,58,44));d.line([x0+((j%2)*8)+4,y0,x0+((j%2)*8)+4,y0+7],fill=(104,58,44))
                if (i*11+j*5)%17==0:d.ellipse([x0+2,y0+2,x0+13,y0+13],fill=(60,96,120),outline=(30,44,60));d.ellipse([x0+5,y0+4,x0+9,y0+7],fill=(120,160,190))
# wooden door sills
for (x,y,w,h) in OPEN:
    for j in range(y,y+h):
        for i in range(x,x+w):
            x0,y0=i*TS,j*TS
            if w>h:
                d.rectangle([x0,y0+5,x0+15,y0+10],fill=(120,76,40))
                for s in range(0,16,4):d.line([x0+s,y0+5,x0+s,y0+10],fill=(78,48,24))
            else:
                d.rectangle([x0+5,y0,x0+10,y0+15],fill=(120,76,40))
                for s in range(0,16,4):d.line([x0+5,y0+s,x0+10,y0+s],fill=(78,48,24))
def rect_px(r):x,y,w,h=r;return x*TS,y*TS,(x+w)*TS-1,(y+h)*TS-1
# ahwa rug (red/gold)
x0,y0,x1,y1=rect_px(ROOMS['ahwa']);cx,cy=(x0+x1)//2,(y0+y1)//2+6
d.rectangle([cx-76,cy-46,cx+76,cy+46],fill=(150,44,48));d.rectangle([cx-70,cy-40,cx+70,cy+40],outline=(232,190,90),width=2);d.rectangle([cx-60,cy-31,cx+60,cy+31],outline=(110,30,36),width=1)
for k in range(-3,4):d.polygon([(cx+k*18,cy-14),(cx+k*18+6,cy),(cx+k*18,cy+14),(cx+k*18-6,cy)],outline=(232,190,90))
# omda carpet
x0,y0,x1,y1=rect_px(ROOMS['omda']);d.rectangle([x0+24,y0+30,x1-24,y1-8],fill=(70,98,150),outline=(232,190,90),width=2)
# bakery flour dust + pharmacy cross
x0,y0,x1,y1=rect_px(ROOMS['bakery'])
for _ in range(40):d.point((random.randint(x0,x1),random.randint(y0+30,y1)),(244,236,222))
x0,y0,x1,y1=rect_px(ROOMS['pharmacy']);cx,cy=x1-26,(y0+y1)//2+6;d.rectangle([cx-3,cy-8,cx+3,cy+8],fill=(60,170,110));d.rectangle([cx-8,cy-3,cx+8,cy+3],fill=(60,170,110))
# workshop oil stains + hazard line
x0,y0,x1,y1=rect_px(ROOMS['workshop']);d.ellipse([x0+60,y0+36,x0+100,y0+54],fill=(60,54,50));d.ellipse([x0+120,y0+54,x0+140,y0+66],fill=(70,62,56))
for s in range(x0,x1,8):d.rectangle([s,y1-3,s+3,y1],fill=(240,190,40))
# sabil water puddle + blue tiles
x0,y0,x1,y1=rect_px(ROOMS['sabil']);d.ellipse([x0+70,y0+30,x0+112,y0+48],fill=(70,150,196));d.ellipse([x0+78,y0+34,x0+100,y0+42],fill=(150,208,238))
# fuul + barber checker
x0,y0,x1,y1=rect_px(ROOMS['barber'])
for i in range(x0,x1,16):
    for j in range(y0,y1,16):
        if ((i-x0)//16+(j-y0)//16)%2==0:d.rectangle([i,j,i+15,j+15],fill=(226,232,236))
# street: bunting across both lanes and the main street (cheerful flags) + laundry
def bunting(xa,ya,xb,yb,sag=9):
    pts=[(xa+(xb-xa)*t/20,ya+(yb-ya)*t/20+sag*math.sin(math.pi*t/20)) for t in range(21)]
    d.line(pts,fill=(60,40,30),width=1)
    for n,t in enumerate(range(1,20,2)):
        px,py=pts[t];col=[(230,60,60),(250,200,40),(60,170,230),(70,190,100),(230,120,200)][n%5]
        d.polygon([(px-3,py),(px+3,py),(px,py+7)],fill=col,outline=(40,24,20))
bunting(34,13*TS+2,13*TS+4,13*TS+2);bunting(14*TS+8,13*TS+2,32*TS+8,13*TS+2)
bunting(33*TS+8,13*TS+2,45*TS,13*TS+2);bunting(2*TS,16*TS+2,13*TS,16*TS+2);bunting(14*TS+8,16*TS+2,32*TS+8,16*TS+2);bunting(33*TS+8,16*TS+2,45*TS,16*TS+2)
for j in (5,22):bunting(13*TS,j*TS,16*TS,j*TS,5);bunting(32*TS,j*TS,35*TS,j*TS,5)
im.save(os.path.join(OUT,'map.png'),optimize=True)
# ---------- sprites ----------
O=(40,24,20)
def spr(w,h,fn):
    s=Image.new('RGBA',(w,h),(0,0,0,0));fn(ImageDraw.Draw(s),w,h);return s
def outline(dd,box,fill,r=2):dd.rounded_rectangle(box,radius=r,fill=fill,outline=O)
WOOD=(150,100,58);WOOD2=(110,72,40)
def S_ahwatable(dd,w,h):
    dd.rounded_rectangle([0,h-18,w-1,h-1],radius=6,fill=WOOD2,outline=O);outline(dd,[0,0,w-1,h-12],WOOD,10)
    dd.rounded_rectangle([3,3,w-4,h-15],radius=8,fill=(190,130,76),outline=(120,76,40));cx=w//2
    dd.ellipse([cx-18,5,cx+18,h-17],outline=(232,190,90));
    for gx in (7,w-12):dd.rectangle([gx,8,gx+4,13],fill=(255,222,150),outline=O);dd.rectangle([gx,8,gx+4,9],fill=(220,90,40))
    dd.ellipse([cx-7,6,cx+7,17],fill=(150,24,40),outline=O);dd.ellipse([cx-5,5,cx+5,13],fill=(255,60,84),outline=O);dd.ellipse([cx-3,6,cx,8],fill=(255,190,200))
def S_chair(dd,w,h):
    outline(dd,[2,0,w-3,12],WOOD2);
    for k in range(3):dd.line([4+k*5,2,4+k*5,10],fill=(200,150,90))
    outline(dd,[0,10,w-1,h-4],(190,138,80));dd.rectangle([w//2-1,h-5,w//2+1,h-1],fill=O)
def S_bench(dd,w,h):outline(dd,[0,2,w-1,h-1],WOOD);dd.rectangle([2,0,w-3,3],fill=WOOD2,outline=O);dd.line([4,8,w-5,8],fill=WOOD2)
def S_shisha(dd,w,h):
    dd.ellipse([1,h-14,w-2,h-1],fill=(60,150,170),outline=O);dd.rectangle([w//2-2,6,w//2+2,h-12],fill=(200,170,80),outline=O)
    dd.ellipse([w//2-5,0,w//2+5,8],fill=(180,60,50),outline=O);dd.ellipse([w//2-3,h-16,w//2+3,h-11],fill=(255,150,60))
def S_teashelf(dd,w,h):
    outline(dd,[0,0,w-1,h-1],WOOD2)
    for k in range(2):
        y=3+k*9;dd.line([2,y+8,w-3,y+8],fill=O)
        for q in range(5):dd.rectangle([4+q*7,y+1,7+q*7,y+7],fill=random.choice([(250,236,200),(220,90,70),(80,170,150)]),outline=O)
    dd.rectangle([3,h-6,w-4,h-3],fill=(80,50,30))
def S_tv(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(60,46,40));dd.rectangle([3,3,w-10,h-9],fill=(40,60,80),outline=O);dd.line([5,6,w-12,6],fill=(160,210,240))
    dd.ellipse([w-8,5,w-4,9],fill=(200,190,170));dd.line([w//2-4,0,w//2-9,-2],fill=O);dd.rectangle([3,h-6,w-4,h-3],fill=(30,22,20))
def S_oven(dd,w,h):
    outline(dd,[0,6,w-1,h-1],(190,120,80),8);dd.ellipse([8,0,w-9,18],fill=(150,90,56),outline=O)
    dd.ellipse([13,4,w-14,15],fill=(255,150,40));dd.ellipse([19,7,w-20,13],fill=(255,230,150));dd.rectangle([6,h-10,w-7,h-5],fill=(60,36,28))
def S_dough(dd,w,h):
    outline(dd,[0,6,w-1,h-1],WOOD);dd.rectangle([2,8,w-3,h-8],fill=(236,226,210),outline=O)
    for k in range(4):dd.ellipse([5+k*10,0,13+k*10,10],fill=(250,238,214),outline=O)
def S_breadrack(dd,w,h):
    outline(dd,[0,0,w-1,h-1],WOOD2)
    for k in range(3):
        y=3+k*7;dd.line([2,y+6,w-3,y+6],fill=O)
        for q in range(4):dd.ellipse([4+q*8,y,10+q*8,y+5],fill=(222,170,96),outline=O)
def S_pshelf(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(226,232,230))
    for k in range(2):
        y=3+k*9
        for q in range(6):dd.rectangle([4+q*6,y,6+q*6,y+7],fill=random.choice([(70,170,120),(240,170,60),(220,80,80),(80,150,220)]),outline=O)
        dd.line([2,y+8,w-3,y+8],fill=(120,130,128))
    dd.rectangle([3,h-6,w-4,h-3],fill=(150,160,158))
def S_pcounter(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(226,232,230));dd.rectangle([2,2,w-3,h-8],fill=(200,210,206),outline=O)
    dd.rectangle([w//2-4,4,w//2+4,12],fill=(60,170,110),outline=O);dd.rectangle([w//2-1,3,w//2+1,13],fill=(250,250,250));dd.rectangle([w//2-4,7,w//2+4,9],fill=(250,250,250))
def S_workbench(dd,w,h):
    outline(dd,[0,4,w-1,h-1],(96,100,108));dd.rectangle([2,6,w-3,h-8],fill=(140,146,156),outline=O)
    dd.line([6,0,6,8],fill=(200,70,50),width=2);dd.line([14,2,22,2],fill=(190,190,200),width=2);dd.rectangle([30,1,36,7],fill=(220,170,50),outline=O)
def S_tires(dd,w,h):
    for k,y in enumerate((h-9,h-17)):dd.ellipse([1,y-2,w-2,y+8],fill=(30,30,34),outline=(80,80,86));dd.ellipse([6,y,w-7,y+5],fill=(70,70,76))
    dd.ellipse([1,0,w-2,10],fill=(34,34,38),outline=(90,90,96));dd.ellipse([6,2,w-7,7],fill=(90,90,96))
def S_car(dd,w,h):
    dd.rounded_rectangle([0,h-18,w-1,h-4],radius=6,fill=(210,170,60),outline=O);dd.rounded_rectangle([10,3,w-12,h-14],radius=8,fill=(230,190,70),outline=O)
    dd.rectangle([14,6,w-16,h-18],fill=(150,210,240),outline=O);dd.line([w//2,6,w//2,h-18],fill=O)
    for x in (6,w-14):dd.ellipse([x,h-12,x+9,h-1],fill=(30,30,34),outline=O);dd.ellipse([x+3,h-9,x+6,h-4],fill=(140,140,150))
    dd.ellipse([w-6,h-16,w-2,h-11],fill=(255,240,160))
def S_zeer(dd,w,h):
    dd.rectangle([2,h-9,w-3,h-1],fill=WOOD2,outline=O);dd.ellipse([1,4,w-2,h-8],fill=(186,106,66),outline=O);dd.ellipse([5,0,w-6,8],fill=(150,80,50),outline=O)
    dd.line([6,12,w-7,12],fill=(214,140,96));dd.rectangle([w-5,16,w-1,19],fill=(120,70,44))
def S_fountain(dd,w,h):
    outline(dd,[0,h-18,w-1,h-1],(190,170,130),4);dd.rounded_rectangle([4,2,w-5,h-14],radius=14,fill=(70,140,160),outline=O);dd.rounded_rectangle([9,6,w-10,h-18],radius=10,fill=(40,100,120))
    for x in (12,w-16):dd.rectangle([x,h-14,x+4,h-11],fill=(220,190,90),outline=O)
    dd.ellipse([w//2-4,h-20,w//2+4,h-12],fill=(220,190,90),outline=O)
def S_sacks(dd,w,h):
    for k,c in enumerate([(230,160,40),(190,60,40),(90,140,60)]):
        x=1+k*9;dd.rounded_rectangle([x,6,x+11,h-1],radius=4,fill=c,outline=O);dd.ellipse([x+2,2,x+9,9],fill=tint(c,40),outline=O)
def tint2(c,d_):return tuple(max(0,min(255,v+d_)) for v in c)
def S_spiceshelf(dd,w,h):
    outline(dd,[0,0,w-1,h-1],WOOD2)
    for k in range(2):
        y=3+k*9
        for q in range(7):dd.rectangle([3+q*5,y,6+q*5,y+7],fill=random.choice([(230,160,40),(190,60,40),(100,150,60),(150,90,50),(240,220,150)]),outline=O)
        dd.line([2,y+8,w-3,y+8],fill=O)
    dd.rectangle([3,h-6,w-4,h-3],fill=(70,44,28))
def S_veg(dd,w,h):
    for k,c in enumerate([(220,70,50),(90,170,70),(240,150,40)]):
        x=1+k*11;outline(dd,[x,h//2-2,x+10,h-1],WOOD);dd.ellipse([x+1,2+(k%2)*2,x+9,h//2+3],fill=c,outline=O)
def S_grocshelf(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(96,110,124))
    for k in range(2):
        y=3+k*9
        for q in range(7):dd.rectangle([3+q*6,y,6+q*6,y+7],fill=random.choice([(230,70,60),(250,210,60),(70,150,210),(240,240,240)]),outline=O)
        dd.line([2,y+8,w-3,y+8],fill=(60,70,80))
    dd.rectangle([3,h-6,w-4,h-3],fill=(50,58,68))
def S_fridge(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(226,232,240));dd.rectangle([3,3,w-4,h//2-2],fill=(150,210,240),outline=O);dd.rectangle([3,h//2+1,w-4,h-5],fill=(200,210,224),outline=O)
    dd.rectangle([w-7,8,w-5,14],fill=(120,130,150))
def S_barberchair(dd,w,h):
    dd.ellipse([2,h-10,w-3,h-1],fill=(60,60,70),outline=O);dd.rectangle([w//2-3,h-18,w//2+3,h-8],fill=(190,190,200),outline=O)
    outline(dd,[2,10,w-3,h-16],(180,50,50),5);outline(dd,[3,0,w-4,12],(200,66,60),5);dd.rectangle([0,12,3,h-20],fill=(220,190,90));dd.rectangle([w-4,12,w-1,h-20],fill=(220,190,90))
def S_mirror(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(200,160,70));dd.rectangle([3,3,w-4,h-10],fill=(190,226,240),outline=O);dd.line([6,6,12,12],fill=(250,250,255),width=2);dd.rectangle([3,h-6,w-4,h-3],fill=(120,90,40))
def S_divan(dd,w,h):
    outline(dd,[0,2,w-1,h-1],(150,50,60));dd.rectangle([2,0,w-3,8],fill=(180,70,76),outline=O)
    for k in range(4):dd.rectangle([4+k*10,3,11+k*10,12],fill=random.choice([(232,190,90),(70,130,170),(230,230,220)]),outline=O)
def S_desk(dd,w,h):
    outline(dd,[0,0,w-1,h-1],WOOD2);dd.rectangle([2,2,w-3,h-8],fill=(170,116,66),outline=O)
    dd.rectangle([5,4,16,12],fill=(244,236,214),outline=O);dd.ellipse([w-14,5,w-6,12],fill=(200,50,50),outline=O)
def S_bedh(dd,w,h):
    outline(dd,[0,0,w-1,h-1],WOOD2);dd.rectangle([3,3,w-4,12],fill=(250,244,230),outline=O);dd.rectangle([2,14,w-3,h-3],fill=(200,90,110),outline=O);dd.line([4,22,w-5,22],fill=(160,60,84))
def S_wardrobe(dd,w,h):
    outline(dd,[0,0,w-1,h-1],WOOD2)
    for k in range(2):
        x=2+k*((w-4)//2);dd.rectangle([x,2,x+(w-4)//2-2,h-8],fill=(170,116,66),outline=O);dd.rectangle([x+(w-4)//2-6,h//2-5,x+(w-4)//2-4,h//2],fill=O)
def S_sewing(dd,w,h):
    outline(dd,[0,8,w-1,h-1],(60,60,70));dd.rectangle([2,10,w-3,h-9],fill=(40,40,50),outline=O)
    dd.rectangle([4,0,w-6,10],fill=(170,170,180),outline=O);dd.line([w-8,10,w-8,16],fill=(230,230,240));dd.ellipse([w-12,3,w-5,9],fill=(220,190,90),outline=O)
def S_fuulcart(dd,w,h):
    outline(dd,[0,10,w-1,h-8],(60,150,150));dd.rectangle([2,12,w-3,h-12],fill=(80,170,160),outline=O)
    dd.ellipse([6,0,28,16],fill=(170,120,60),outline=O);dd.ellipse([9,2,25,9],fill=(120,70,34));dd.ellipse([33,3,w-5,14],fill=(190,190,200),outline=O)
    for x in (6,w-14):dd.ellipse([x,h-12,x+9,h-1],fill=(30,30,34),outline=O)
    dd.line([w-14,-0,w-14,2],fill=(240,240,240))
def S_counter(dd,w,h):
    outline(dd,[0,2,w-1,h-1],WOOD);dd.rectangle([2,4,w-3,h-6],fill=(214,170,100),outline=O)
    for k in range(4):dd.ellipse([5+k*10,5,13+k*10,12],fill=(240,214,150),outline=O)
def S_tuktuk(dd,w,h):
    dd.rounded_rectangle([2,6,w-3,h-6],radius=6,fill=(80,170,110),outline=O);dd.rounded_rectangle([6,0,w-8,12],radius=5,fill=(250,210,60),outline=O)
    for x in (4,w-12):dd.ellipse([x,h-10,x+8,h-1],fill=(30,30,34),outline=O)
def S_plant(dd,w,h):
    dd.rectangle([3,h-8,w-4,h-1],fill=(170,100,60),outline=O)
    for a,b in((2,5),(w//2,0),(w-4,6),(w//2-3,9)):dd.ellipse([a-3,b,a+5,b+11],fill=(60,170,80),outline=O)
def S_crate(dd,w,h):outline(dd,[0,0,w-1,h-1],(160,116,64));dd.rectangle([2,2,w-3,h-3],outline=(100,68,34));dd.line([2,2,w-3,h-3],fill=(100,68,34));dd.line([w-3,2,2,h-3],fill=(100,68,34))
def S_barrel(dd,w,h):outline(dd,[0,0,w-1,h-1],(120,86,52),4);dd.line([0,5,w-1,5],fill=O);dd.line([0,h-6,w-1,h-6],fill=O)
def S_lamp(dd,w,h):
    dd.rectangle([w//2-1,6,w//2+1,h-1],fill=(60,50,44),outline=O);dd.polygon([(w//2-5,6),(w//2+5,6),(w//2+3,0),(w//2-3,0)],fill=(232,190,90),outline=O);dd.ellipse([w//2-3,1,w//2+3,6],fill=(255,240,170))
SPR={'ahwatable':(48,38,S_ahwatable),'chair':(18,22,S_chair),'bench':(40,14,S_bench),'shisha':(14,26,S_shisha),'teashelf':(40,26,S_teashelf),'tv':(36,26,S_tv),
 'oven':(44,36,S_oven),'dough':(44,28,S_dough),'breadrack':(40,26,S_breadrack),'pshelf':(44,26,S_pshelf),'pcounter':(40,24,S_pcounter),
 'workbench':(44,26,S_workbench),'tires':(24,26,S_tires),'car':(54,38,S_car),'zeer':(22,30,S_zeer),'fountain':(50,36,S_fountain),
 'sacks':(32,26,S_sacks),'spiceshelf':(40,26,S_spiceshelf),'veg':(34,24,S_veg),'grocshelf':(44,26,S_grocshelf),'fridge':(22,34,S_fridge),
 'barberchair':(24,32,S_barberchair),'mirror':(36,26,S_mirror),'divan':(46,24,S_divan),'desk':(38,24,S_desk),'bedh':(30,38,S_bedh),'wardrobe':(30,34,S_wardrobe),
 'sewing':(30,26,S_sewing),'fuulcart':(48,34,S_fuulcart),'counter':(46,22,S_counter),'tuktuk':(34,28,S_tuktuk),'plant':(14,18,S_plant),'crate':(24,24,S_crate),'crates':(16,16,S_crate),'barrel':(16,20,S_barrel),'lamp':(12,28,S_lamp)}
FOOT={'ahwatable':20,'chair':10,'bench':10,'shisha':10,'teashelf':12,'tv':12,'oven':18,'dough':14,'breadrack':12,'pshelf':12,'pcounter':14,'workbench':14,'tires':14,'car':20,'zeer':14,'fountain':20,
 'sacks':14,'spiceshelf':12,'veg':14,'grocshelf':12,'fridge':14,'barberchair':14,'mirror':10,'divan':14,'desk':14,'bedh':24,'wardrobe':16,'sewing':14,'fuulcart':18,'counter':12,'tuktuk':14,'plant':8,'crate':16,'crates':12,'barrel':12,'lamp':6}
atlas=Image.new('RGBA',(512,256),(0,0,0,0));ax=ay=0;rowh=0;AT={}
for k,(w,h,fn) in SPR.items():
    if ax+w>512:ax=0;ay+=rowh+1;rowh=0
    atlas.paste(spr(w,h,fn),(ax,ay));AT[k]=(ax,ay,w,h);ax+=w+1;rowh=max(rowh,h)
atlas=atlas.crop((0,0,512,ay+rowh+1));atlas.save(os.path.join(OUT,'props.png'),optimize=True)
# ---------- placement ----------
props=[];solids=[]
def place(k,x,y):
    a=AT[k];fh=FOOT[k];props.append({'ax':a[0],'ay':a[1],'w':a[2],'h':a[3],'x':x,'y':y,'b':y+a[3]});solids.append({'x':x,'y':y+a[3]-fh,'w':a[2],'h':fh})
def wall(k,tx,ty):
    a=AT[k];place(k,tx*TS,ty*TS+14-a[3])
def atp(k,px,py):place(k,px,py)
# ahwa (meeting table in the middle, same spot as the other maps)
ox,oy,ow,oh=ROOMS['ahwa'];atp('ahwatable',384-24,92);atp('chair',384-52,110);atp('chair',384+36,110);atp('chair',384-8,134)
wall('teashelf',18,oy);wall('tv',22,oy);wall('teashelf',25,oy);wall('spiceshelf',28,oy+0);atp('shisha',17*16+4,(oy+8)*16);atp('shisha',29*16,(oy+8)*16);atp('bench',18*16,(oy+7)*16+4);atp('bench',27*16,(oy+7)*16+4)
# bakery
lx,ly,lw,lh=ROOMS['bakery'];wall('breadrack',3,ly);wall('breadrack',8,ly);atp('dough',3*16,(ly+3)*16-4);atp('oven',8*16,(ly+2)*16+2)
# pharmacy
mx,my,mw,mh=ROOMS['pharmacy'];wall('pshelf',3,my);wall('pshelf',8,my);atp('pcounter',3*16,(my+2)*16);atp('plant',9*16+8,(my+2)*16+8)
# workshop
gx,gy,gw,gh=ROOMS['workshop'];wall('workbench',3,gy);wall('workbench',8,gy);atp('car',4*16,(gy+2)*16+4);atp('tires',9*16+4,(gy+3)*16);atp('barrel',2*16+4,(gy+3)*16)
# sabil
wx,wy,ww,wh=ROOMS['sabil'];atp('fountain',3*16,(wy+1)*16);atp('zeer',9*16+4,(wy+1)*16);atp('zeer',7*16+6,(wy+2)*16+4)
# attara
sx,sy,sw,sh=ROOMS['attara'];wall('spiceshelf',18,sy);wall('spiceshelf',20,sy);atp('sacks',20*16+6,(sy+4)*16);atp('sacks',18*16,(sy+4)*16+4);atp('crate',18*16,(sy+8)*16);atp('crates',21*16,(sy+8)*16+4)
# grocery
tx_,ty_,tw_,th_=ROOMS['grocery'];wall('grocshelf',25,ty_);wall('grocshelf',28,ty_);atp('veg',25*16,(ty_+4)*16);atp('veg',28*16+2,(ty_+4)*16+6);atp('fridge',29*16+4,(ty_+7)*16);atp('crate',25*16,(ty_+7)*16)
# omda
ax_,ay_,aw_,ah_=ROOMS['omda'];wall('divan',37,ay_);wall('divan',42,ay_);atp('desk',37*16,(ay_+2)*16+6);atp('plant',44*16+8,(ay_+3)*16)
# barber
cx_,cy_,cw_,ch_=ROOMS['barber'];wall('mirror',37,cy_);wall('mirror',41,cy_);atp('barberchair',38*16,(cy_+1)*16+8);atp('barberchair',42*16,(cy_+1)*16+8);atp('plant',44*16+8,(cy_+2)*16)
# house
bx,by,bw,bh=ROOMS['house'];atp('bedh',37*16,by*16+2);atp('wardrobe',41*16,by*16+2);wall('tv',44,by);atp('sewing',43*16,(by+3)*16-2)
# fuul
kx,ky,kw,kh=ROOMS['fuul'];atp('fuulcart',40*16,ky*16+2);atp('counter',37*16,(ky+2)*16);atp('crates',44*16,ky*16+8)
# street dressing (kept off the walking lanes' centre)
atp('lamp',13*16+2,14*16-6);atp('lamp',33*16+2,14*16-6);atp('tuktuk',26*16,14*16-12);atp('plant',44*16,13*16+2)
# ---------- geometry checks ----------
def tile_ok(x,y):
    tx,ty=int(x//16),int(y//16)
    if not(0<=tx<GW and 0<=ty<GH) or mask[ty][tx]!=1:return False
    return not any(s['x']<=x<s['x']+s['w'] and s['y']<=y<s['y']+s['h'] for s in solids)
foot_ok=lambda x,y:tile_ok(x-4,y) and tile_ok(x+4,y) and tile_ok(x-4,y-4) and tile_ok(x+4,y-4)
G8=[[1 if foot_ok(i*8+4,j*8+8) else 0 for i in range(96)] for j in range(60)]
def bfs(sx,sy):
    seen={(sx//8,sy//8)};q=deque(seen)
    while q:
        a,b=q.popleft()
        for da,db in((1,0),(-1,0),(0,1),(0,-1)):
            n=(a+da,b+db)
            if 0<=n[0]<96 and 0<=n[1]<60 and n not in seen and G8[n[1]][n[0]]:seen.add(n);q.append(n)
    return seen
reach=bfs(384,232)
cell=lambda x,y:(int(x)//8,max(0,(int(y)-8)//8))
TASKS=[('bakery','عجن العجين 🥖',3*16+22,(ly+3)*16+30),('bakery','خبز الأرغفة 🔥',8*16+22,(ly+2)*16+46),
 ('pharmacy','تحضير الدواء 💊',3*16+20,(my+2)*16+26),('pharmacy','ترتيب الأدوية',8*16+22,my*16+30),
 ('workshop','تغيير الإطار 🛞',9*16+14,(gy+3)*16+34),('workshop','تشغيل الموتور ⚡',4*16+60,(gy+3)*16+6),
 ('sabil','تعبئة الزير 💧',9*16+14,(wy+1)*16+40),('sabil','ضبط مضخة السبيل',3*16+26,(wy+1)*16+44),
 ('ahwa','تحضير كوباية شاي ☕',18*16+20,oy*16+34),('ahwa','ضبط التلفزيون 📺',22*16+18,oy*16+34),
 ('attara','وزن التوابل',20*16+22,(sy+4)*16+32),('attara','ترتيب برطمانات العطارة',18*16+20,sy*16+34),
 ('grocery','ترتيب الخضار 🥕',25*16+16,(ty_+4)*16+30),('grocery','جرد البضاعة',28*16+20,ty_*16+34),
 ('omda','ختم الأوراق الرسمية',37*16+20,(ay_+2)*16+30),('omda','ترتيب المجلس',42*16+22,ay_*16+34),
 ('barber','قص الشعر ✂️',38*16+12,(cy_+1)*16+42),('barber','تلميع المرايا',41*16+20,cy_*16+34),
 ('house','خياطة الفستان 🧵',43*16+14,(by+3)*16+22),('house','ضبط الراديو 📻',44*16+18,by*16+34),
 ('fuul','تقليب الفول 🥘',40*16+18,ky*16+42),('fuul','تعبئة السندوتشات 🥙',37*16+22,(ky+2)*16+26)]
VENTS=[('workshop',2*16+8,(gy+4)*16),('bakery',10*16,(ly+4)*16),('sabil',10*16,(wy+3)*16),('attara',22*16,(sy+9)*16),('house',44*16+8,(by+4)*16),('omda',44*16,(ay_+4)*16)]
SPAWN=[(336,100),(336,140),(384,160),(432,160),(468,140),(468,100),(384,64),(360,176)]
BTN=(384,100)
tasks=[{'r':r,'n':n,'x':int(x),'y':int(y),'hl':None} for r,n,x,y in TASKS]
def nudge(x,y):
    if foot_ok(x,y) and cell(x,y) in reach:return x,y
    for rad in range(2,40,2):
        for a in range(0,360,30):
            nx,ny=int(x+rad*math.cos(math.radians(a))),int(y+rad*math.sin(math.radians(a)))
            if foot_ok(nx,ny) and cell(nx,ny) in reach:return nx,ny
    raise SystemExit('no spot near %s,%s'%(x,y))
for t in tasks:t['x'],t['y']=nudge(t['x'],t['y'])
vents=[{'r':r,'x':nudge(x,y)[0],'y':nudge(x,y)[1]} for r,x,y in VENTS]
spawn=[{'x':nudge(x,y)[0],'y':nudge(x,y)[1]} for x,y in SPAWN]
bad=0
for nm,lst in(('task',tasks),('vent',vents),('spawn',spawn)):
    for t in lst:
        if cell(t['x'],t['y']) not in reach:print('UNREACHABLE',nm,t);bad+=1
# each task must sit inside its own room (room_of of its tile)
for t in tasks:
    ro=room_of[int(t['y'])//16][int(t['x'])//16]
    if ro!=t['r']:print('TASK OUTSIDE ROOM',t['r'],t['n'],'->',ro)
lights=[]
for k,(x,y,w,h) in ROOMS.items():lights.append({'x':(x+w/2)*16,'y':(y+h/2)*16,'r':int(max(w,h)*9),'t':'lamp'})
lights+=[{'x':i*16,'y':14*16+8,'r':80,'t':'lamp'} for i in (6,20,26,40)]+[{'x':14*16+8,'y':j*16,'r':76,'t':'torch'} for j in (5,22)]+[{'x':33*16+8,'y':j*16,'r':76,'t':'torch'} for j in (5,22)]
lights=[{'x':int(l['x']),'y':int(l['y']),'r':l['r'],'t':l['t']} for l in lights]
doors=[{'x':x,'y':y,'w':w,'h':h} for (x,y,w,h) in OPEN]
rooms={k:[x*16,y*16,w*16,h*16] for k,(x,y,w,h) in ROOMS.items()};rooms['hall']=[2*16,13*16,44*16,3*16]
data={'w':W,'h':H,'ts':16,'mask':[''.join(str(c) for c in row) for row in mask],'tasks':tasks,'vents':vents,'btn':{'x':BTN[0],'y':BTN[1]},'spawn':spawn,'lights':lights,'doors':doors,'solids':solids,'props':props,'rooms':rooms,'rl':RL,
 'lb':{'x0':300,'x1':470,'y0':44,'y1':180},'lc':[384,112],'amb':0.7}
json.dump(data,open(os.path.join(OUT,'data.json'),'w'),ensure_ascii=False,separators=(',',':'))
print('ok',len(tasks),'tasks',len(props),'props',len(solids),'solids',atlas.size,'bad',bad)
