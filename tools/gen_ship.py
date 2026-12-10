#!/usr/bin/env python3
"""Generates the spaceship map for the Impostor game:
   assets/impostor/ship/{map.png,props.png,data.json}.  Run: python3 tools/gen_ship.py"""
import json,random,os,math
from collections import deque
from PIL import Image,ImageDraw
random.seed(7)
OUT=os.path.join(os.path.dirname(__file__),'..','assets','impostor','ship')
os.makedirs(OUT,exist_ok=True)
TS=16;GW,GH=48,30
# ---------- layout (tile units) ----------
ROOMS={ # name:(x,y,w,h)
 'medbay':(2,2,9,8),'security':(12,2,7,8),'cafeteria':(20,2,16,8),'weapons':(37,2,9,8),
 'reactor':(2,15,9,13),'electrical':(12,15,8,6),'storage':(12,22,8,6),
 'admin':(25,15,9,6),'shields':(25,22,9,6),'navigation':(39,15,8,6),'o2':(39,22,8,6)}
HALLS={'hall':(2,11,44,3),'v1':(21,14,3,14),'v2':(35,14,3,14)}
OPEN=[ # wall openings (x,y,w,h) tiles
 (5,10,3,1),(14,10,3,1),(22,10,3,1),(31,10,3,1),(40,10,3,1),(5,14,3,1),
 (20,17,1,3),(20,24,1,3),(24,17,1,3),(34,17,1,3),(24,24,1,3),(34,24,1,3),(38,17,1,3),(38,24,1,3)]
RL={'medbay':'المستشفى','security':'الأمن','cafeteria':'الكافتيريا','weapons':'الأسلحة','reactor':'المفاعل','electrical':'الكهرباء','storage':'المخزن','admin':'الإدارة','shields':'الدروع','navigation':'الملاحة','o2':'الأكسجين','hall':'الممر'}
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
FLOOR={'cafeteria':(98,116,146),'medbay':(124,164,172),'security':(72,82,104),'weapons':(86,74,84),'reactor':(96,78,66),'electrical':(88,88,62),'storage':(98,88,72),'admin':(82,98,124),'shields':(70,92,114),'navigation':(66,88,124),'o2':(70,108,98),'hall':(62,70,88)}
def tint(c,d):return tuple(max(0,min(255,v+d)) for v in c)
# ---------- map image ----------
W,H=GW*TS,GH*TS
im=Image.new('RGB',(W,H),(5,6,16));d=ImageDraw.Draw(im)
# space + stars
for _ in range(420):
    x,y=random.randrange(W),random.randrange(H);c=random.choice([(90,100,140),(160,170,210),(255,255,255),(255,220,150)]);d.point((x,y),c)
hull=lambda i,j:1<=i<=46 and 1<=j<=28
for j in range(GH):
    for i in range(GW):
        x0,y0=i*TS,j*TS
        if walk(i,j):
            rn=room_of[j][i];b=FLOOR.get(rn,FLOOR['hall']);chk=((i+j)%2)*5-2
            col=tint(b,chk);d.rectangle([x0,y0,x0+15,y0+15],fill=col)
            d.line([x0+15,y0,x0+15,y0+15],fill=tint(col,-18));d.line([x0,y0+15,x0+15,y0+15],fill=tint(col,-18))
            d.line([x0,y0,x0+14,y0],fill=tint(col,10))
            if (i*7+j*13)%5==0:
                for (a,bb) in((3,3),(12,3),(3,12),(12,12)):d.point((x0+a,y0+bb),tint(col,-30))
            if rn=='hall' and (i+j)%2==0 and not any(r[0]<=i<r[0]+r[2] and r[1]<=j<r[1]+r[3] for r in ROOMS.values()):
                pass
        elif hull(i,j):
            south=walk(i,j+1);near=any(walk(i+a,j+b) for a,b in((1,0),(-1,0),(0,1),(0,-1)))
            if south:  # wall face
                d.rectangle([x0,y0,x0+15,y0+15],fill=(58,70,96));d.rectangle([x0,y0,x0+15,y0+2],fill=(120,138,172));d.rectangle([x0,y0+13,x0+15,y0+15],fill=(24,30,48))
                d.line([x0+15,y0+3,x0+15,y0+12],fill=(38,48,70));d.rectangle([x0+3,y0+6,x0+12,y0+9],fill=(30,40,62));
                if (i+j)%3==0:d.rectangle([x0+4,y0+7,x0+11,y0+8],fill=(90,200,255))
            elif near:
                d.rectangle([x0,y0,x0+15,y0+15],fill=(32,40,60));d.rectangle([x0,y0,x0+15,y0+1],fill=(54,66,94));d.rectangle([x0,y0+14,x0+15,y0+15],fill=(18,22,36))
                if walk(i+1,j):d.rectangle([x0+14,y0,x0+15,y0+15],fill=(110,124,156))
                if walk(i-1,j):d.rectangle([x0,y0,x0+1,y0+15],fill=(110,124,156))
            else:
                d.rectangle([x0,y0,x0+15,y0+15],fill=(22,28,44));d.rectangle([x0,y0,x0+15,y0],fill=(30,38,58))
                for a,bb in((2,2),(13,2),(2,13),(13,13)):d.point((x0+a,y0+bb),(52,62,88))
# doorway thresholds
for (x,y,w,h) in OPEN:
    for j in range(y,y+h):
        for i in range(x,x+w):
            x0,y0=i*TS,j*TS
            if w>h:  # horizontal opening in horizontal wall: hazard bars
                d.rectangle([x0,y0+6,x0+15,y0+9],fill=(255,194,26))
                for s in range(0,16,4):d.rectangle([x0+s,y0+6,x0+s+1,y0+9],fill=(20,20,20))
            else:
                d.rectangle([x0+6,y0,x0+9,y0+15],fill=(255,194,26))
                for s in range(0,16,4):d.rectangle([x0+6,y0+s,x0+9,y0+s+1],fill=(20,20,20))
# room details painted on floor
def rect_px(r):x,y,w,h=r;return x*TS,y*TS,(x+w)*TS-1,(y+h)*TS-1
# reactor hazard border
x0,y0,x1,y1=rect_px(ROOMS['reactor'])
for s in range(x0,x1,8):d.rectangle([s,y0,s+3,y0+3],fill=(255,170,0));d.rectangle([s,y1-3,s+3,y1],fill=(255,170,0))
# medbay cross
x0,y0,x1,y1=rect_px(ROOMS['medbay']);cx,cy=(x0+x1)//2+20,(y0+y1)//2+10
d.rectangle([cx-5,cy-13,cx+5,cy+13],fill=(235,60,80));d.rectangle([cx-13,cy-5,cx+13,cy+5],fill=(235,60,80))
# cafeteria rug ring
x0,y0,x1,y1=rect_px(ROOMS['cafeteria']);cx,cy=(x0+x1)//2,(y0+y1)//2+8
d.ellipse([cx-62,cy-40,cx+62,cy+40],outline=(150,172,210),width=2);d.ellipse([cx-54,cy-33,cx+54,cy+33],outline=(120,142,182),width=1)
# navigation star map circle
x0,y0,x1,y1=rect_px(ROOMS['navigation']);d.ellipse([x0+30,y0+28,x0+92,y0+84],outline=(110,160,255),width=1)
# shields rings
x0,y0,x1,y1=rect_px(ROOMS['shields']);cx,cy=(x0+x1)//2,(y0+y1)//2+6;d.ellipse([cx-28,cy-22,cx+28,cy+22],outline=(90,200,255),width=2)
# o2 green mark
x0,y0,x1,y1=rect_px(ROOMS['o2']);d.rectangle([x0+50,y0+60,x0+76,y0+64],fill=(70,170,130))
# subtle vignette lines for halls (center dashes)
for i in range(3,45,2):d.rectangle([i*TS+3,12*TS+7,i*TS+12,12*TS+8],fill=(86,98,124))
for j in range(15,27,2):
    for i in (22,36):d.rectangle([i*TS+7,j*TS+3,i*TS+8,j*TS+12],fill=(86,98,124))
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
SPR={'table':(48,38,S_table),'bench':(40,14,S_bench),'vend':(20,30,S_vend),'wallcon':(32,26,S_wallcon),'wallcon2':(48,26,S_wallcon2),'bed':(30,38,S_bed),'scan':(44,44,S_scan),'mon':(64,26,S_mon),'desk':(36,24,S_desk),'turret':(32,36,S_turret),'reactor':(56,58,S_reactor),'breaker':(32,28,S_breaker),'crate':(24,24,S_crate),'crates':(16,16,S_crate),'barrel':(16,20,S_barrel),'fuel':(22,30,S_fuel),'shield':(36,36,S_shield),'o2':(20,36,S_o2),'filter':(18,26,S_filter),'plant':(16,24,S_plant),'chair':(18,22,S_chair),'navcon':(52,26,S_navcon),'holo':(40,30,S_holo),'server':(18,32,S_server)}
FOOT={'table':20,'bench':10,'vend':12,'wallcon':12,'wallcon2':12,'bed':24,'scan':20,'mon':12,'desk':14,'turret':18,'reactor':26,'breaker':12,'crate':16,'crates':12,'barrel':12,'fuel':16,'shield':18,'o2':14,'filter':10,'plant':10,'chair':10,'navcon':12,'holo':14,'server':12}
atlas=Image.new('RGBA',(512,128),(0,0,0,0));ax=ay=0;rowh=0;AT={}
for k,(w,h,fn) in SPR.items():
    if ax+w>512:ax=0;ay+=rowh+1;rowh=0
    atlas.paste(spr(w,h,fn),(ax,ay));AT[k]=(ax,ay,w,h);ax+=w+1;rowh=max(rowh,h)
atlas=atlas.crop((0,0,512,ay+rowh+1));atlas.save(os.path.join(OUT,'props.png'),optimize=True)
# ---------- placement ----------
props=[];solids=[]
def place(k,x,y):  # x,y = top-left px of sprite
    a=AT[k];fh=FOOT[k];props.append({'ax':a[0],'ay':a[1],'w':a[2],'h':a[3],'x':x,'y':y,'b':y+a[3]});solids.append({'x':x,'y':y+a[3]-fh,'w':a[2],'h':fh})
def wall(k,tx,ty):  # mounted on the top wall of a room at tile (tx,ty=room top)
    a=AT[k];place(k,tx*TS,ty*TS+14-a[3])
def at(k,tx,ty):a=AT[k];place(k,tx*TS,ty*TS)
def atp(k,px,py):place(k,px,py)
# cafeteria
cx,cy,cw,ch=ROOMS['cafeteria'];atp('table',448-24,76)
atp('bench',448-60,88);atp('bench',448+22,88);atp('bench',448-20,118)
wall('vend',21,cy);wall('vend',22,cy);wall('wallcon2',27,cy);wall('wallcon',31,cy)
atp('plant',34*16+0,cy*16+6)
# medbay
mx,my,mw,mh=ROOMS['medbay'];wall('wallcon2',3,my);wall('wallcon',7,my)
atp('bed',3*16,(my+4)*16);atp('bed',6*16,(my+4)*16);atp('scan',(mx+mw-4)*16-8,(my+2)*16)
# security
sx,sy,sw,sh=ROOMS['security'];wall('mon',13,sy);atp('desk',13*16,(sy+4)*16);atp('server',17*16,(sy+4)*16)
# weapons
wx,wy,ww,wh=ROOMS['weapons'];wall('wallcon',38,wy);wall('wallcon',43,wy);atp('turret',39*16,(wy+3)*16);atp('turret',43*16,(wy+3)*16)
# reactor
rx,ry,rw,rh=ROOMS['reactor'];atp('reactor',rx*16+36,(ry+4)*16+8);wall('wallcon2',3,ry);wall('breaker',8,ry);atp('crates',rx*16+8,(ry+10)*16)
# electrical
ex,ey,ew,eh=ROOMS['electrical'];wall('breaker',13,ey);wall('breaker',16,ey);atp('barrel',18*16,(ey+3)*16)
# storage
tx_,ty_,tw_,th_=ROOMS['storage'];atp('crate',13*16,(ty_+0)*16+4);atp('crate',13*16+26,(ty_+0)*16+4);atp('fuel',17*16,(ty_+0)*16+4);atp('barrel',13*16,(ty_+4)*16);atp('crates',14*16+14,(ty_+4)*16+2)
# admin
ax_,ay_,aw_,ah_=ROOMS['admin'];wall('wallcon2',26,ay_);wall('server',32,ay_);atp('holo',28*16-4,(ay_+2)*16+4)
# shields
hx,hy,hw,hh=ROOMS['shields'];wall('wallcon',26,hy);wall('wallcon',31,hy);atp('shield',28*16+4,(hy+2)*16+2)
# navigation
nx,ny,nw,nh=ROOMS['navigation'];wall('navcon',41,ny);atp('chair',42*16,(ny+3)*16);atp('chair',44*16,(ny+3)*16)
# o2
ox,oy,ow,oh=ROOMS['o2'];wall('filter',40,oy);atp('o2',41*16,(oy+2)*16+4);atp('o2',43*16+8,(oy+2)*16+4);atp('plant',45*16,(oy+4)*16)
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
reach=bfs(448,140)
cell=lambda x,y:(int(x)//8,max(0,(int(y)-8)//8))
# tasks: (room,name,px,py)
TASKS=[('medbay','فحص عيّنة الدم',2*16+14,(my+2)*16+10),('medbay','مسح الجسم بالسكانر',(mx+mw-4)*16+8,(my+6)*16+4),
 ('security','مراجعة كاميرات المراقبة',14*16+8,(sy+3)*16+6),('cafeteria','تحميل بيانات الرحلة',27*16+8,(cy)*16+34),('cafeteria','تفريغ القمامة',23*16,(cy)*16+34),
 ('weapons','معايرة مدفع الليزر',38*16+8,(wy+5)*16+8),('weapons','تدمير النيازك ☄️',41*16+8,(wy+6)*16),
 ('reactor','تبريد المفاعل ☢️',rx*16+64,(ry+9)*16+10),('reactor','فتح المفاعل',9*16+2,(ry+1)*16+38),
 ('electrical','تحويل الطاقة',14*16+16,(ey)*16+30),('electrical','إصلاح الأسلاك',17*16,(ey+4)*16),
 ('storage','تعبئة وقود المحرّك ⛽',16*16+4,(ty_+4)*16+10),('storage','ترتيب الصناديق',13*16+10,(ty_+3)*16-2),
 ('admin','مسح بطاقة الدخول',27*16+4,(ay_)*16+34),('admin','رفع تقرير الرحلة',30*16,(ay_+4)*16),
 ('shields','تشغيل الدروع 🛡️',27*16,(hy)*16+34),('navigation','تثبيت مسار السفينة 🚀',41*16+8,(ny)*16+34),('navigation','تصحيح الإحداثيات 🌌',45*16,(ny+4)*16),
 ('o2','تنظيف مرشّح الأكسجين',40*16+8,(oy)*16+34)]
VENTS=[('reactor',3*16,(ry+2)*16+8),('medbay',2*16+8,(my+7)*16),('security',17*16,(sy+7)*16),('electrical',18*16,(ey+5)*16),('navigation',45*16,(ny+5)*16),('shields',32*16,(hy+5)*16)]
SPAWN=[(352,66),(352,118),(404,140),(448,140),(500,140),(548,118),(548,66),(448,58)]
BTN=(448,78)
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
for k,(x,y,w,h) in ROOMS.items():lights.append({'x':(x+w/2)*16,'y':(y+h/2)*16,'r':int(max(w,h)*10),'t':'lamp'})
lights+= [{'x':i*16,'y':12*16,'r':80,'t':'lamp'} for i in (6,16,26,40)]+[{'x':22*16+24,'y':22*16,'r':80,'t':'lamp'},{'x':36*16+24,'y':22*16,'r':80,'t':'lamp'}]
lights=[{'x':int(l['x']),'y':int(l['y']),'r':l['r'],'t':l['t']} for l in lights]
doors=[{'x':x,'y':y,'w':w,'h':h} for (x,y,w,h) in OPEN]
rooms={k:[x*16,y*16,w*16,h*16] for k,(x,y,w,h) in ROOMS.items()};rooms['hall']=[2*16,11*16,44*16,3*16]
data={'w':W,'h':H,'ts':16,'mask':[''.join(str(c) for c in row) for row in mask],'tasks':tasks,'vents':vents,'btn':{'x':BTN[0],'y':BTN[1]},'spawn':spawn,'lights':lights,'doors':doors,'solids':solids,'props':props,'rooms':rooms,'rl':RL,
 'lb':{'x0':340,'x1':556,'y0':54,'y1':140},'lc':[448,92],'amb':0.72}
json.dump(data,open(os.path.join(OUT,'data.json'),'w'),ensure_ascii=False,separators=(',',':'))
print('ok',len(tasks),'tasks',len(props),'props',len(solids),'solids',atlas.size)
