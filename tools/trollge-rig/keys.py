from eng import *
from PIL import Image
import json, os
G=1500
BASE={'hip':(900,G-400),'T':-8,'H':-14,'armL':(28,22),'armR':(-140,-5),'legL':(22,-8),'legR':(-22,4)}
def B(**k): d=dict(BASE); d['grow']={}; d.update(k); return d
Z={'armL':(0,0),'armR':(0,0),'legL':(0,0),'legR':(0,0)}
M=[]
# ---- MORPH 22 khung (15fps ≈ 1.47s) — giật cục, gãy gập
c=dict(hip=(900,G-12),T=0,tsy=0.35,grow=dict(Z))
M.append(B(**c,H=8)); M.append(B(**c,H=-8))
c.update(hip=(900,G-14),tsy=0.6); M.append(B(**c,H=-60)); M.append(B(**{**c,'T':4},H=-62))
g=dict(Z); g['armR']=(0.45,0); M.append(B(hip=(900,G-14),tsy=0.62,H=-60,T=4,grow=dict(g),armR=(-170,0)))
g['armR']=(1,0.5); M.append(B(hip=(900,G-15),tsy=0.65,H=-55,T=6,grow=dict(g),armR=(-150,150)))
g['armR']=(1,1); M.append(B(hip=(900,G-15),tsy=0.66,H=40,T=-4,grow=dict(g),armR=(-150,-20)))
g['armL']=(0.5,0); M.append(B(hip=(900,G-16),tsy=0.68,H=42,T=-4,grow=dict(g),armR=(-145,-22),armL=(160,0)))
g['armL']=(1,0.6); M.append(B(hip=(900,G-16),tsy=0.7,H=35,T=0,grow=dict(g),armR=(-140,-25),armL=(130,-150)))
g['armL']=(1,1); M.append(B(hip=(900,G-18),tsy=0.8,H=30,T=0,grow=dict(g),armR=(-140,-25),armL=(130,30)))
g['legL']=(0.5,0); g['legR']=(0.5,0); M.append(B(hip=(900,G-120),tsy=0.85,H=25,grow=dict(g),armR=(-120,-20),armL=(110,30),legL=(60,0),legR=(-60,0)))
g['legL']=(1,0.6); g['legR']=(1,0.6); M.append(B(hip=(900,G-230),tsy=0.92,H=20,grow=dict(g),armR=(-110,-15),armL=(100,25),legL=(40,140),legR=(-40,-140)))
g['legL']=(1,1); g['legR']=(1,1); M.append(B(hip=(900,G-385),tsy=1,H=10,grow=dict(g),armR=(-120,-10),armL=(60,25),legL=(25,-15),legR=(-25,10)))
M.append(B(hip=(900,G-388),H=-90,T=-4,armR=(-125,-15),armL=(50,20),legL=(25,-15),legR=(-25,10)))
M.append(B(hip=(900,G-388),H=-92,T=-4,armR=(-125,-70),armL=(50,20),legL=(25,-15),legR=(-25,10)))
M.append(B(hip=(905,G-390),H=22,T=15,armR=(-125,-5),armL=(40,10),legL=(25,-15),legR=(-25,10)))
M.append(B(hip=(895,G-395),H=-20,T=-20,armR=(-160,-40),armL=(160,40),legL=(28,-12),legR=(-28,12)))
M.append(B(hip=(889,G-395),H=-15,T=-22,armR=(-162,-35),armL=(158,45),legL=(28,-12),legR=(-28,12)))
M.append(B(hip=(901,G-393),H=-18,T=-21,armR=(-158,-42),armL=(162,38),legL=(28,-12),legR=(-28,12)))
M.append(B()); M.append(B(armR=(-140,-12),armL=(30,28))); M.append(B(H=-18))
# ---- CRAWL 8 khung (sang phải), dáng nhện: thân gần nằm ngang, khuỷu / gối gập cao
def crawl(i,n=8,hd=-30,extra=None):
    hip=np.array([700,G-300+10*math.sin(4*math.pi*i/n)]); p=dict(hip=tuple(hip),T=68,H=hd+4*math.sin(2*math.pi*i/n),grow={})
    spec={'armR':(770,0.0,200,1),'armL':(590,0.5,180,1),'legL':(-230,0.25,130,1),'legR':(40,0.75,130,1)}
    for k,(bx,off,st,bend) in spec.items():
        ph=(i/n+off)%1
        if ph<0.62: x=bx+st*(0.5-ph/0.62); y=G-28
        else: u=(ph-0.62)/0.38; x=bx+st*(-0.5+u); y=G-28-(95 if k.startswith('arm') else 70)*math.sin(math.pi*u)
        p[k]=('ik',(hip[0]+x-0, y),bend)
    p['order']=['armL','legL','torso','legR','head','armR']
    if extra: p.update(extra)
    return p
C=[crawl(i) for i in range(8)]
# ---- ATTACK 6 khung: chồm lên rồi vả vuốt ra phía trước-trên (vào giữa sân)
A=[]
for i,(T,aR,aL,hd) in enumerate([(60,(-150,-150),(140,150),-30),(35,(-175,-170),(170,175),-20),(20,(-200,-190),(-170,-160),-10),(30,(-100,-60),(-120,-90),5),(45,(-75,-35),(-95,-60),0),(62,(-85,-50),(-60,-40),-20)]):
    p=crawl(0); p.update(T=T,H=hd,armR=aR,armL=aL); p['hip']=(700,G-300-15*(i in(2,3))); A.append(p)
# ---- GRAB 13 khung: chồm → 2 tay phóng ra chộp → nhấc bổng lên đầu → quật xuống tường (đáy ô) → buông
GR=[]; GH=[]
gk=[(50,('d',(-160,-150)),('d',(150,160)),-30,300),(30,('d',(-185,-175)),('d',(178,172)),-20,310),
    (25,('t',(1390,G-770)),('t',(1370,G-740)),-5,315),(22,('t',(1440,G-735)),('t',(1415,G-705)),0,315),
    (15,('t',(1210,G-910)),('t',(1185,G-880)),-15,320),(5,('t',(1010,G-1060)),('t',(985,G-1030)),-35,325),
    (0,('t',(1000,G-1075)),('t',(975,G-1045)),-45,325),(10,('t',(1015,G-1060)),('t',(990,G-1030)),20,322),
    (45,('t',(1360,G-520)),('t',(1335,G-490)),5,305),(70,('t',(1420,G-70)),('t',(1395,G-60)),-10,290),
    (72,('t',(1425,G-62)),('t',(1400,G-55)),-25,270),(68,('t',(1360,G-50)),('t',(1250,G-40)),-40,285),(68,None,None,-30,300)]
for T,aR,aL,hd,hy in gk:
    if aR is None: p=crawl(0); GR.append(p); continue
    p=crawl(0); p.update(T=T,H=hd); p['hip']=(700,G-hy)
    for k,v in (('armR',aR),('armL',aL)): p[k]=v[1] if v[0]=='d' else ('ik',v[1],1)
    GR.append(p)
# ---- IDLE 4 khung trên tường: bò đứng im, đầu giật
I=[crawl(0,hd=h) for h in (-30,-75,-28,10)]
SETS={'morph':M,'crawl':C,'atk':A,'idle':I,'grab':GR}
