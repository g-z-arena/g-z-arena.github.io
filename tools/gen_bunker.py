#!/usr/bin/env python3
"""Generates the underground-bunker map for the Impostor game:
   assets/impostor/bunker/{map.png,props.png,data.json}.  Run: python3 tools/gen_bunker.py"""
import json,random,os,math
from collections import deque
from PIL import Image,ImageDraw
random.seed(11)
OUT=os.path.join(os.path.dirname(__file__),'..','assets','impostor','bunker')
os.makedirs(OUT,exist_ok=True)
TS=16;GW,GH=48,30

# ---------- layout (tile units) ----------
ROOMS={ # name:(x,y,w,h)
 'lab':(2,2,10,5),'medical':(2,8,10,4),'generator':(2,17,10,5),'water':(2,23,10,4),
 'ops':(17,2,14,10),'server':(17,17,6,10),'storage':(24,17,7,10),
 'armory':(36,2,10,5),'comms':(36,8,10,4),'barracks':(36,17,10,5),'kitchen':(36,23,10,4)}
HALLS={'hall':(2,13,44,3),'vL':(13,2,3,26),'vR':(32,2,3,26)}
OPEN=[ # wall openings (x,y,w,h) tiles
 (12,3,1,3),(12,8,1,3),(5,12,3,1),(5,16,3,1),(12,18,1,3),(12,23,1,3),
 (16,4,1,3),(31,4,1,3),(21,12,4,1),(18,16,3,1),(16,20,1,3),(25,16,3,1),(31,20,1,3),
 (35,3,1,3),(35,8,1,3),(40,12,3,1),(40,16,3,1),(35,18,1,3),(35,23,1,3)]
RL={'lab':'المختبر','medical':'العيادة','generator':'المولّد','water':'المياه','ops':'غرفة العمليات','server':'السيرفرات','storage':'المخزن','armory':'الترسانة','comms':'الاتصالات','barracks':'العنابر','kitchen':'المطبخ','hall':'النفق'}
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
# ---------- palette ----------
FLOOR={'lab':(84,106,108),'medical':(118,138,136),'generator':(104,88,72),'water':(62,90,106),'ops':(82,88,76),'server':(58,68,88),'storage':(98,88,68),'armory':(86,74,64),'comms':(68,78,96),'barracks':(92,86,76),'kitchen':(106,102,90),'hall':(68,72,74)}
def tint(c,d):return tuple(max(0,min(255,v+d)) for v in c)
# ---------- map image ----------
W,H=GW*TS,GH*TS
im=Image.new('RGB',(W,H),(24,19,18));d=ImageDraw.Draw(im)
# solid rock around the base: pebbles + cracks
for _ in range(520):
    x,y=random.randrange(W),random.randrange(H);c=random.choice([(38,30,28),(48,40,36),(60,50,44),(30,24,22)]);r=random.choice([1,1,2,3]);d.ellipse([x-r,y-r,x+r,y+r],fill=c)
for _ in range(36):
    x,y=random.randrange(W),random.randrange(H);d.line([x,y,x+random.randint(-14,14),y+random.randint(4,16)],fill=(14,10,10))
hull=lambda i,j:1<=i<=46 and 1<=j<=28
for j in range(GH):
    for i in range(GW):
        x0,y0=i*TS,j*TS
        if walk(i,j):
            rn=room_of[j][i];b=FLOOR.get(rn,FLOOR['hall']);chk=((i+j)%2)*5-2
            col=tint(b,chk);d.rectangle([x0,y0,x0+15,y0+15],fill=col)
            d.line([x0+15,y0,x0+15,y0+15],fill=tint(col,-18));d.line([x0,y0+15,x0+15,y0+15],fill=tint(col,-18))
            d.line([x0,y0,x0+14,y0],fill=tint(col,9))
            if (i*7+j*13)%6==0:
                for (a,bb) in((3,3),(12,3),(3,12),(12,12)):d.point((x0+a,y0+bb),tint(col,-32))
            if (i*5+j*11)%9==0:d.line([x0+2,y0+9,x0+8,y0+11],fill=tint(col,-20))
        elif hull(i,j):
            south=walk(i,j+1);near=any(walk(i+a,j+b) for a,b in((1,0),(-1,0),(0,1),(0,-1)))
            if south:  # concrete wall face with copper pipe + rivets + emergency lamp
                d.rectangle([x0,y0,x0+15,y0+15],fill=(88,86,78));d.rectangle([x0,y0,x0+15,y0+2],fill=(138,134,118));d.rectangle([x0,y0+13,x0+15,y0+15],fill=(32,30,28))
                d.line([x0+15,y0+3,x0+15,y0+12],fill=(60,58,52));d.point((x0+2,y0+4),(40,38,34));d.point((x0+13,y0+4),(40,38,34))
                d.rectangle([x0,y0+6,x0+15,y0+8],fill=(168,102,58));d.line([x0,y0+6,x0+15,y0+6],fill=(214,150,96));d.line([x0,y0+8,x0+15,y0+8],fill=(98,56,30))
                if i%5==2:d.rectangle([x0+6,y0+4,x0+9,y0+10],fill=(120,128,136),outline=(50,52,56))
                if (i+j)%4==0:d.rectangle([x0+6,y0+10,x0+9,y0+11],fill=(255,74,60))
            elif near:
                d.rectangle([x0,y0,x0+15,y0+15],fill=(46,42,38));d.rectangle([x0,y0,x0+15,y0+1],fill=(66,60,54));d.rectangle([x0,y0+14,x0+15,y0+15],fill=(24,21,19))
                if walk(i+1,j):d.rectangle([x0+14,y0,x0+15,y0+15],fill=(120,114,100))
                if walk(i-1,j):d.rectangle([x0,y0,x0+1,y0+15],fill=(120,114,100))
            else:
                d.rectangle([x0,y0,x0+15,y0+15],fill=(30,25,23));d.rectangle([x0,y0,x0+15,y0],fill=(38,32,29))
                for a,bb in((2,2),(13,2),(2,13),(13,13)):d.point((x0+a,y0+bb),(56,48,44))
# blast-door thresholds (red/white)
for (x,y,w,h) in OPEN:
    for j in range(y,y+h):
        for i in range(x,x+w):
            x0,y0=i*TS,j*TS
            if w>h:
                d.rectangle([x0,y0+6,x0+15,y0+9],fill=(232,232,226))
                for s in range(0,16,4):d.rectangle([x0+s,y0+6,x0+s+1,y0+9],fill=(206,48,40))
            else:
                d.rectangle([x0+6,y0,x0+9,y0+15],fill=(232,232,226))
                for s in range(0,16,4):d.rectangle([x0+6,y0+s,x0+9,y0+s+1],fill=(206,48,40))
def rect_px(r):x,y,w,h=r;return x*TS,y*TS,(x+w)*TS-1,(y+h)*TS-1
# generator hazard border
x0,y0,x1,y1=rect_px(ROOMS['generator'])
for s in range(x0,x1,8):d.rectangle([s,y1-3,s+3,y1],fill=(255,170,0))
# medical green cross
x0,y0,x1,y1=rect_px(ROOMS['medical']);cx,cy=(x0+x1)//2+24,(y0+y1)//2+4
d.rectangle([cx-4,cy-10,cx+4,cy+10],fill=(60,190,120));d.rectangle([cx-10,cy-4,cx+10,cy+4],fill=(60,190,120))
# ops rug
x0,y0,x1,y1=rect_px(ROOMS['ops']);cx,cy=(x0+x1)//2,(y0+y1)//2+6
d.rectangle([cx-70,cy-44,cx+70,cy+44],outline=(150,60,52),width=2);d.rectangle([cx-62,cy-37,cx+62,cy+37],outline=(110,48,42),width=1)
# water puddles
x0,y0,x1,y1=rect_px(ROOMS['water']);d.ellipse([x0+70,y0+28,x0+112,y0+48],fill=(46,120,170));d.ellipse([x0+78,y0+32,x0+100,y0+40],fill=(90,170,220))
# server floor grid
x0,y0,x1,y1=rect_px(ROOMS['server'])
for s in range(x0+8,x1,16):d.line([s,y0+6,s,y1-6],fill=(70,120,150))
# kitchen tiles
x0,y0,x1,y1=rect_px(ROOMS['kitchen'])
for i in range(x0,x1,16):
    for j in range(y0,y1,16):
        if ((i-x0)//16+(j-y0)//16)%2==0:d.rectangle([i,j,i+15,j+15],fill=(116,112,100))
# comms circle
x0,y0,x1,y1=rect_px(ROOMS['comms']);d.ellipse([x0+20,y0+14,x0+70,y0+54],outline=(90,170,255),width=1)
# tunnel centre dashes
for i in range(3,45,2):d.rectangle([i*TS+3,14*TS+7,i*TS+12,14*TS+8],fill=(120,70,60))
for j in range(3,27,2):
    for i in (14,33):d.rectangle([i*TS+7,j*TS+3,i*TS+8,j*TS+12],fill=(120,70,60))
im.save(os.path.join(OUT,'map.png'),optimize=True)
# ---------- sprites ----------
O=(10,14,28)
def spr(w,h,fn):
    s=Image.new('RGBA',(w,h),(0,0,0,0));fn(ImageDraw.Draw(s),w,h);return s
def outline(dd,box,fill,r=2):dd.rounded_rectangle(box,radius=r,fill=fill,outline=O)
def S_table(dd,w,h):
    outline(dd,[0,0,w-1,h-12],(206,216,232),8);dd.rounded_rectangle([0,h-18,w-1,h-1],radius=6,fill=(112,126,156),outline=O)
    outline(dd,[1,1,w-2,h-14],(214,224,240),8);cx=w//2
    dd.ellipse([cx-7,6,cx+7,17],fill=(150,24,40),outline=O);dd.ellipse([cx-5,5,cx+5,13],fill=(255,60,84),outline=O);dd.ellipse([cx-3,6,cx,8],fill=(255,190,200))
def S_bench(dd,w,h):outline(dd,[0,2,w-1,h-1],(60,100,200));dd.rectangle([2,0,w-3,3],fill=(44,70,140),outline=O)
def S_vend(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(40,100,220));dd.rectangle([3,3,w-4,13],fill=(120,230,255),outline=O)
    for k in range(3):dd.rectangle([3+k*5,16,5+k*5,18],fill=(255,200,60))
    dd.rectangle([4,h-8,w-5,h-4],fill=(14,20,40))
def S_wallcon(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(34,44,66));dd.rectangle([3,3,w-4,h-12],fill=(8,16,32),outline=(70,200,255))
    for k in range(4):dd.line([5,6+k*3,5+random.randint(8,w-14),6+k*3],fill=random.choice([(80,230,255),(80,255,160)]))
    for k in range(5):dd.rectangle([4+k*5,h-8,6+k*5,h-6],fill=random.choice([(255,80,80),(80,255,120),(255,200,60)]))
def S_wallcon2(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(30,40,62))
    for k in range(3):
        x=3+k*((w-6)//3);dd.rectangle([x,3,x+(w-6)//3-3,h-11],fill=(8,16,32),outline=(70,200,255));dd.line([x+2,7,x+8,7],fill=(90,255,170));dd.line([x+2,11,x+12,11],fill=(90,200,255))
    dd.rectangle([3,h-8,w-4,h-5],fill=(20,28,46))
def S_bed(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(206,216,232));dd.rectangle([3,3,w-4,13],fill=(250,250,255),outline=O);dd.rectangle([2,15,w-3,h-3],fill=(60,170,170),outline=O);dd.line([4,22,w-5,22],fill=(40,130,140))
def S_scan(dd,w,h):
    dd.ellipse([2,h-22,w-3,h-3],fill=(90,104,130),outline=O);dd.ellipse([8,h-18,w-9,h-8],fill=(40,50,70),outline=(80,255,170))
    dd.rounded_rectangle([10,2,w-11,h-10],radius=10,outline=(70,255,170),width=3,fill=(20,60,50,90))
    dd.rectangle([6,4,9,h-9],fill=(120,134,160),outline=O);dd.rectangle([w-10,4,w-7,h-9],fill=(120,134,160),outline=O)
def S_mon(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(26,32,50))
    for a in range(4):
        x=3+a*((w-6)//4);dd.rectangle([x,3,x+(w-6)//4-3,h-9],fill=(10,40,50),outline=(70,200,255))
        for q in range(2):dd.line([x+1,6+q*5,x+5,6+q*5],fill=(120,230,255))
    dd.rectangle([3,h-6,w-4,h-3],fill=(14,18,30))
def S_desk(dd,w,h):outline(dd,[0,0,w-1,h-1],(120,132,160));dd.rectangle([2,2,w-3,h-8],fill=(160,172,200),outline=O);dd.rectangle([w//2-5,3,w//2+5,9],fill=(20,60,80),outline=(70,200,255))
def S_turret(dd,w,h):
    dd.ellipse([2,h-14,w-3,h-1],fill=(70,76,96),outline=O);dd.rectangle([w//2-7,8,w//2+7,h-9],fill=(110,120,146),outline=O)
    dd.rectangle([w//2-3,0,w//2+3,12],fill=(150,160,186),outline=O);dd.ellipse([w//2-5,h-18,w//2+5,h-9],fill=(255,70,70),outline=O)
def S_reactor(dd,w,h):
    dd.ellipse([0,h-22,w-1,h-1],fill=(70,76,96),outline=O);dd.rectangle([4,12,w-5,h-12],fill=(96,104,128),outline=O)
    dd.ellipse([4,2,w-5,24],fill=(70,76,96),outline=O);dd.ellipse([10,6,w-11,20],fill=(255,150,40),outline=O);dd.ellipse([16,9,w-17,16],fill=(255,240,180))
    for k in range(3):dd.line([6,24+k*5,w-7,24+k*5],fill=(150,230,255))
def S_breaker(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(120,124,110));dd.rectangle([3,3,w-4,h-12],fill=(40,44,40),outline=O)
    for k in range(5):dd.rectangle([5+k*5,5,7+k*5,11],fill=random.choice([(255,80,80),(80,255,120),(255,220,60),(90,170,255)]))
    for k in range(4):dd.line([4+k*6,h-9,8+k*5,h-2],fill=random.choice([(255,200,60),(90,170,255),(255,90,90)]),width=2)
def S_crate(dd,w,h):outline(dd,[0,0,w-1,h-1],(150,110,60));dd.rectangle([2,2,w-3,h-3],outline=(96,66,32));dd.line([2,2,w-3,h-3],fill=(96,66,32));dd.line([w-3,2,2,h-3],fill=(96,66,32))
def S_barrel(dd,w,h):outline(dd,[0,0,w-1,h-1],(180,60,50),4);dd.line([0,5,w-1,5],fill=O);dd.line([0,h-6,w-1,h-6],fill=O);dd.rectangle([w//2-2,h//2-3,w//2+2,h//2+3],fill=(255,210,60))
def S_fuel(dd,w,h):
    outline(dd,[0,4,w-1,h-1],(210,214,226),6);dd.ellipse([2,0,w-3,10],fill=(160,166,184),outline=O);dd.rectangle([3,h-12,w-4,h-8],fill=(255,170,0))
def S_shield(dd,w,h):
    dd.rounded_rectangle([0,h-14,w-1,h-1],radius=4,fill=(60,70,100),outline=O)
    pts=[(w//2,0),(w-4,9),(w-4,h-18),(w//2,h-12),(4,h-18),(4,9)];dd.polygon(pts,fill=(40,130,220),outline=O);dd.polygon([(w//2,5),(w-9,11),(w-9,h-21),(w//2,h-18),(9,h-21),(9,11)],fill=(130,220,255))
def S_o2(dd,w,h):
    outline(dd,[0,4,w-1,h-1],(130,210,190),7);dd.ellipse([2,0,w-3,9],fill=(90,170,150),outline=O);dd.rectangle([3,h//2-3,w-4,h//2+3],fill=(255,255,255));dd.line([w//2,h//2-3,w//2,h//2+3],fill=(40,150,110))
def S_filter(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(70,84,110))
    for k in range(5):dd.line([3,4+k*4,w-4,4+k*4],fill=(120,230,190))
def S_plant(dd,w,h):
    dd.rectangle([3,h-9,w-4,h-1],fill=(150,90,60),outline=O)
    for a,b in((2,6),(w//2,1),(w-4,7),(w//2-3,10)):dd.ellipse([a-3,b,a+5,b+12],fill=(60,170,80),outline=O)
def S_chair(dd,w,h):outline(dd,[2,0,w-3,12],(60,70,110));outline(dd,[0,10,w-1,h-4],(90,104,150));dd.rectangle([w//2-1,h-5,w//2+1,h-1],fill=O)
def S_navcon(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(30,40,66));dd.rectangle([3,3,w-4,h-10],fill=(6,10,30),outline=(90,160,255))
    for _ in range(14):dd.point((random.randint(5,w-6),random.randint(5,h-12)),(255,255,255))
    dd.ellipse([w//2-5,6,w//2+5,15],outline=(255,200,60));dd.rectangle([3,h-7,w-4,h-4],fill=(20,28,50))
def S_holo(dd,w,h):
    outline(dd,[0,h-12,w-1,h-1],(110,124,156));dd.polygon([(w//2,0),(w-8,h-14),(8,h-14)],fill=(80,200,255,110),outline=(120,230,255))
def S_server(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(46,52,72))
    for k in range(5):dd.rectangle([3,3+k*5,w-4,5+k*5],fill=(18,24,40));dd.point((w-6,4+k*5),random.choice([(80,255,120),(255,80,80)]))
def S_gen(dd,w,h):
    outline(dd,[0,6,w-1,h-1],(120,110,70));dd.rectangle([3,9,w-4,h-9],fill=(70,64,40),outline=O)
    dd.ellipse([w-18,0,w-4,12],fill=(160,150,110),outline=O);dd.rectangle([w-14,10,w-8,14],fill=(160,150,110))
    for k in range(3):dd.rectangle([6+k*10,12,10+k*10,18],fill=random.choice([(255,200,60),(90,255,150),(255,80,80)]))
    dd.rectangle([4,h-7,w-5,h-4],fill=(20,22,18))
def S_tank(dd,w,h):
    dd.rounded_rectangle([0,6,w-1,h-1],radius=9,fill=(70,130,170),outline=O);dd.ellipse([0,0,w-1,12],fill=(110,170,210),outline=O)
    dd.rectangle([5,18,w-6,h-8],fill=(40,90,130));dd.line([6,22,w-7,22],fill=(170,220,250));dd.line([6,28,w-7,28],fill=(170,220,250))
def S_pipes(dd,w,h):
    dd.rectangle([0,3,w-1,8],fill=(168,102,58),outline=O);dd.rectangle([0,12,w-1,17],fill=(120,128,136),outline=O)
    for x in (6,w-8):dd.rectangle([x,0,x+3,h-1],fill=(168,102,58),outline=O)
    dd.ellipse([w//2-4,8,w//2+4,16],fill=(210,60,50),outline=O)
def S_locker(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(96,110,122))
    for k in range(2):
        x=2+k*((w-4)//2);dd.rectangle([x,2,x+(w-4)//2-2,h-9],fill=(122,138,150),outline=O);dd.rectangle([x+2,h//2-6,x+4,h//2-3],fill=O)
    dd.rectangle([2,h-7,w-3,h-3],fill=(46,54,62))
def S_rack(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(70,56,44))
    for k in range(3):
        y=5+k*6;dd.line([3,y,w-4,y],fill=(40,40,44),width=3);dd.line([3,y-1,w-4,y-1],fill=(150,154,166))
    dd.rectangle([2,h-6,w-3,h-3],fill=(34,28,22))
def S_bunk(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(100,92,76));dd.rectangle([2,2,w-3,15],fill=(150,60,56),outline=O);dd.rectangle([2,3,10,9],fill=(236,236,230),outline=O)
    dd.rectangle([2,18,w-3,h-3],fill=(70,100,150),outline=O);dd.rectangle([2,19,10,25],fill=(236,236,230),outline=O)
def S_stove(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(170,174,182));dd.rectangle([3,3,w-4,10],fill=(40,42,48),outline=O)
    for k in range(2):dd.ellipse([5+k*13,12,15+k*13,18],fill=(60,62,70),outline=O);dd.ellipse([8+k*13,13,12+k*13,16],fill=(255,120,40))
    dd.rectangle([3,h-8,w-4,h-4],fill=(110,114,122))
def S_dish(dd,w,h):
    outline(dd,[0,h-14,w-1,h-1],(40,48,68));dd.polygon([(4,h-14),(w//2,2),(w-4,h-14)],fill=(190,198,214),outline=O)
    dd.ellipse([w//2-4,2,w//2+4,10],fill=(255,80,70),outline=O);dd.rectangle([4,h-11,w-5,h-8],fill=(20,30,50))
def S_labbench(dd,w,h):
    outline(dd,[0,6,w-1,h-1],(150,170,176));dd.rectangle([2,8,w-3,h-8],fill=(206,216,220),outline=O)
    for k,c in enumerate([(255,90,120),(90,230,170),(110,170,255)]):x=5+k*11;dd.rectangle([x,0,x+6,10],fill=c,outline=O);dd.rectangle([x+1,0,x+5,2],fill=(235,240,250))
def S_mapwall(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(60,52,40));dd.rectangle([3,3,w-4,h-5],fill=(204,190,150),outline=O)
    dd.line([6,8,w-8,h-9],fill=(180,60,50),width=2);dd.line([8,h-8,w-10,6],fill=(60,100,180),width=1)
    dd.ellipse([w//2-3,h//2-3,w//2+3,h//2+3],outline=(30,30,30))
def S_optable(dd,w,h):
    dd.rounded_rectangle([0,h-18,w-1,h-1],radius=6,fill=(90,96,104),outline=O);dd.rounded_rectangle([0,0,w-1,h-12],radius=10,fill=(150,158,168),outline=O)
    dd.rounded_rectangle([3,3,w-4,h-15],radius=8,fill=(172,180,190));cx=w//2
    dd.ellipse([cx-8,7,cx+8,19],fill=(150,24,40),outline=O);dd.ellipse([cx-6,6,cx+6,15],fill=(255,60,84),outline=O);dd.ellipse([cx-3,7,cx,9],fill=(255,190,200))
    for k in range(4):dd.rectangle([6+k*11,22,12+k*11,25],fill=(60,64,72))
def S_cooler(dd,w,h):
    outline(dd,[0,0,w-1,h-1],(60,72,96));dd.rectangle([3,3,w-4,h-14],fill=(110,200,255),outline=O)
    for k in range(4):dd.line([4,6+k*4,w-5,6+k*4],fill=(230,248,255))
    dd.rectangle([4,h-10,w-5,h-4],fill=(22,30,50))
SPR={'table':(48,38,S_optable),'bench':(40,14,S_bench),'wallcon':(32,26,S_wallcon),'wallcon2':(48,26,S_wallcon2),'bed':(30,38,S_bed),'scan':(44,44,S_scan),'mon':(64,26,S_mon),'desk':(36,24,S_desk),
 'breaker':(32,28,S_breaker),'crate':(24,24,S_crate),'crates':(16,16,S_crate),'barrel':(16,20,S_barrel),'fuel':(22,30,S_fuel),'filter':(18,26,S_filter),'chair':(18,22,S_chair),'server':(18,32,S_server),
 'gen':(52,40,S_gen),'tank':(30,42,S_tank),'pipes':(48,22,S_pipes),'locker':(36,34,S_locker),'rack':(40,24,S_rack),'bunk':(30,36,S_bunk),'stove':(32,34,S_stove),'dish':(36,34,S_dish),'lab':(44,28,S_labbench),'mapwall':(40,28,S_mapwall),'cooler':(18,32,S_cooler)}
FOOT={'table':20,'bench':10,'wallcon':12,'wallcon2':12,'bed':24,'scan':20,'mon':12,'desk':14,'breaker':12,'crate':16,'crates':12,'barrel':12,'fuel':16,'filter':10,'chair':10,'server':12,
 'gen':24,'tank':16,'pipes':8,'locker':16,'rack':8,'bunk':24,'stove':18,'dish':14,'lab':14,'mapwall':8,'cooler':12}
atlas=Image.new('RGBA',(512,128),(0,0,0,0));ax=ay=0;rowh=0;AT={}
for k,(w,h,fn) in SPR.items():
    if ax+w>512:ax=0;ay+=rowh+1;rowh=0
    atlas.paste(spr(w,h,fn),(ax,ay));AT[k]=(ax,ay,w,h);ax+=w+1;rowh=max(rowh,h)
atlas=atlas.crop((0,0,512,ay+rowh+1));atlas.save(os.path.join(OUT,'props.png'),optimize=True)
# ---------- placement ----------
props=[];solids=[]
def place(k,x,y):  # x,y = top-left px of sprite
    a=AT[k];fh=FOOT[k];props.append({'ax':a[0],'ay':a[1],'w':a[2],'h':a[3],'x':x,'y':y,'b':y+a[3]});solids.append({'x':x,'y':y+a[3]-fh,'w':a[2],'h':fh})
def wall(k,tx,ty):
    a=AT[k];place(k,tx*TS,ty*TS+14-a[3])
def at(k,tx,ty):a=AT[k];place(k,tx*TS,ty*TS)
def atp(k,px,py):place(k,px,py)
# ops (meeting table in the middle)
ox,oy,ow,oh=ROOMS['ops'];atp('table',384-24,92);atp('chair',384-52,110);atp('chair',384+36,110);atp('chair',384-8,134)
wall('mapwall',18,oy);wall('wallcon2',22,oy);wall('mon',25,oy);wall('mapwall',29,oy)
# lab
lx,ly,lw,lh=ROOMS['lab'];wall('wallcon',3,ly);wall('pipes',7,ly);atp('lab',3*16,(ly+3)*16-4);atp('lab',8*16,(ly+3)*16-4)
# medical
mx,my,mw,mh=ROOMS['medical'];wall('wallcon2',3,my);atp('bed',3*16,(my+2)*16-4);atp('scan',8*16,my*16+2)
# generator
gx,gy,gw,gh=ROOMS['generator'];wall('pipes',3,gy);wall('breaker',8,gy);atp('gen',4*16,(gy+2)*16);atp('barrel',9*16+4,(gy+3)*16)
# water
wx,wy,ww,wh=ROOMS['water'];wall('pipes',3,wy);atp('tank',3*16,(wy+1)*16);atp('tank',9*16,(wy+1)*16)
# server
sx,sy,sw,sh=ROOMS['server'];wall('server',18,sy);wall('server',20,sy);atp('server',21*16+4,(sy+4)*16);atp('cooler',17*16+4,(sy+4)*16);atp('server',18*16,(sy+8)*16)
# storage
tx_,ty_,tw_,th_=ROOMS['storage'];atp('crate',25*16,ty_*16+8);atp('crate',25*16+26,ty_*16+8);atp('fuel',29*16-4,ty_*16+6);atp('barrel',25*16,(ty_+4)*16);atp('crates',26*16+8,(ty_+4)*16+4);atp('crate',28*16,(ty_+6)*16)
# armory
ax_,ay_,aw_,ah_=ROOMS['armory'];wall('rack',37,ay_);wall('rack',41,ay_);wall('locker',44,ay_);atp('crate',38*16,(ay_+3)*16);atp('crates',42*16,(ay_+3)*16+4)
# comms
cx_,cy_,cw_,ch_=ROOMS['comms'];wall('wallcon2',37,cy_);wall('mon',41,cy_);atp('dish',44*16-8,(cy_+1)*16+4);atp('desk',38*16,(cy_+2)*16)
# barracks
bx,by,bw,bh=ROOMS['barracks'];atp('bunk',37*16,by*16+2);atp('bunk',40*16,by*16+2);atp('bunk',43*16,by*16+2);wall('wallcon',38,by)
# kitchen
kx,ky,kw,kh=ROOMS['kitchen'];wall('pipes',37,ky);atp('stove',41*16,ky*16+2);atp('cooler',44*16,ky*16+2);atp('bench',38*16,(ky+2)*16-4)
# ---------- geometry checks ----------
def tile_ok(x,y):
    tx,ty=int(x//16),int(y//16)
    if not(0<=tx<GW and 0<=ty<GH) or mask[ty][tx]!=1:return False
    return not any(s['x']<=x<s['x']+s['w'] and s['y']<=y<s['y']+s['h'] for s in solids)
foot_ok=lambda x,y:tile_ok(x-4,y) and tile_ok(x+4,y) and tile_ok(x-4,y-4) and tile_ok(x+4,y-4)
# reachability (8px grid, same as the game's bot grid)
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
# tasks: (room,name,px,py)
# tasks: (room,name,px,py)
TASKS=[('lab','فحص عيّنة التربة',3*16+16,(ly+3)*16+20),('lab','خلط المحلول الكيميائي',8*16+16,(ly+3)*16+20),
 ('medical','تضميد الإصابة',3*16+16,(my+2)*16+26),('medical','فحص الجسم بالسكانر',8*16+22,my*16+58),
 ('generator','تشغيل المولّد ⚡',4*16+26,(gy+2)*16+46),('generator','تبديل خرطوشة الوقود',9*16+12,(gy+3)*16+28),
 ('water','تنقية المياه 💧',3*16+14,(wy+1)*16+48),('water','فتح صمام الضغط',9*16+14,(wy+1)*16+48),
 ('ops','تحميل خريطة الأنفاق 🗺️',18*16+20,oy*16+34),('ops','تأمين البوابة الرئيسية',29*16+20,oy*16+34),
 ('server','تبريد السيرفرات ❄️',21*16+14,(sy+4)*16+36),('server','نسخ البيانات السرية',18*16+8,(sy+8)*16+38),
 ('storage','ترتيب الصناديق',25*16+12,ty_*16+34),('storage','جرد المؤن',25*16+8,(ty_+4)*16+26),
 ('armory','تنظيف الأسلحة',37*16+20,ay_*16+30),('armory','تعبئة الذخيرة',41*16+20,ay_*16+30),
 ('comms','ضبط هوائي الراديو 📡',44*16+8,(cy_+1)*16+36),('comms','فك تشفير الرسالة',38*16+16,(cy_+2)*16+30),
 ('barracks','ترتيب الأسرّة',37*16+14,by*16+42),('barracks','تشغيل الإنذار',38*16+16,by*16+36),
 ('kitchen','طهي وجبة الطاقم 🍲',41*16+16,ky*16+42),('kitchen','تعبئة مياه الشرب',44*16+8,ky*16+42)]
VENTS=[('generator',2*16+8,(gy+4)*16),('lab',10*16,(ly+4)*16),('water',10*16,(wy+3)*16),('server',22*16,(sy+9)*16),('barracks',44*16+8,(by+4)*16),('armory',44*16,(ay_+4)*16)]
SPAWN=[(336,100),(336,140),(384,160),(432,160),(468,140),(468,100),(384,64),(360,176)]
BTN=(384,100)
tasks=[]
for r,n,x,y in TASKS:tasks.append({'r':r,'n':n,'x':int(x),'y':int(y),'hl':None})
# nudge points to nearest foot-ok spot (search small radius)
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
for nm,lst in(('task',tasks),('vent',vents),('spawn',spawn)):
    for t in lst:
        c=cell(t['x'],t['y'])
        if c not in reach:print('UNREACHABLE',nm,t)
# lights
lights=[]
for k,(x,y,w,h) in ROOMS.items():lights.append({'x':(x+w/2)*16,'y':(y+h/2)*16,'r':int(max(w,h)*9),'t':'lamp'})
lights+= [{'x':i*16,'y':14*16+8,'r':74,'t':'lamp'} for i in (6,20,26,40)]+[{'x':14*16+8,'y':j*16,'r':70,'t':'torch'} for j in (5,22)]+[{'x':33*16+8,'y':j*16,'r':70,'t':'torch'} for j in (5,22)]
lights=[{'x':int(l['x']),'y':int(l['y']),'r':l['r'],'t':l['t']} for l in lights]
doors=[{'x':x,'y':y,'w':w,'h':h} for (x,y,w,h) in OPEN]
rooms={k:[x*16,y*16,w*16,h*16] for k,(x,y,w,h) in ROOMS.items()};rooms['hall']=[2*16,13*16,44*16,3*16]
data={'w':W,'h':H,'ts':16,'mask':[''.join(str(c) for c in row) for row in mask],'tasks':tasks,'vents':vents,'btn':{'x':BTN[0],'y':BTN[1]},'spawn':spawn,'lights':lights,'doors':doors,'solids':solids,'props':props,'rooms':rooms,'rl':RL,
 'lb':{'x0':300,'x1':470,'y0':44,'y1':180},'lc':[384,112],'amb':0.62}
json.dump(data,open(os.path.join(OUT,'data.json'),'w'),ensure_ascii=False,separators=(',',':'))
print('ok',len(tasks),'tasks',len(props),'props',len(solids),'solids',atlas.size)
