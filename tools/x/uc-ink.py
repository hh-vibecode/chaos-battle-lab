#!/usr/bin/env python3
"""🖌️ Nét cọ mực cho Unchill Guy (js/unchillguy.js) — dựng từng SỢI CỌ bằng numpy (xơ khô ở đuôi, giọt bắn), mực đen + lõi trắng + mép đỏ như cảnh 2B Final 2.
   python3 tools/x/uc-ink.py → assets/img/unchillguy/UC_FX_*.webp  (SLASH vệt cào cong · LINE vạch lao · SPLAT1-3 mực bắn về bên phải · RING mặt sàn dậm). Thêm tên (slash line s1 s2 s3 ring) để dựng lại 1 cái."""
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFilter
OUT=sys.argv[1] if len(sys.argv)>1 else 'assets/img/unchillguy/'
SS=2; INK=(9,8,11); RED=(214,18,40)
def comp(black,white,red,name,w,h):
    im=Image.new('RGBA',(w*SS,h*SS),(0,0,0,0))
    for m,c in ((red,RED),(black,INK),(white,(255,255,255))): im.paste(Image.new('RGBA',im.size,c+(255,)),(0,0),m)
    # nền trong suốt giữ màu mép đúng: alpha = hợp các lớp
    im=im.resize((w,h),Image.LANCZOS); im.save(f'{OUT}UC_FX_{name}.webp',quality=92,method=6); return im
def L(w,h): m=Image.new('L',(w*SS,h*SS),0); return m,ImageDraw.Draw(m)
def poly(d,pts): d.polygon([(x*SS,y*SS) for x,y in pts],fill=255)
def stroke(d,P,N,W,r,t0=0,t1=1,dry=0.5,keep=1.0,off=0):
    """1 nhát cọ dọc đường P(t)->(x,y,nx,ny): nhiều sợi, mỗi sợi 1 dải mảnh dài ngắn khác nhau (đuôi tơi)"""
    for i in range(N):
        if r.random()>keep: continue
        v=(i+0.5)/N*2-1; a=t0+dry*abs(v)**1.5*0.5*r.random()+dry*0.55*r.random()**3; b=t1-0.10*r.random()*(0.3+abs(v)); gap=r.random()<0.28; ga=a+(b-a)*(0.10+0.35*r.random()); gb=ga+0.03+0.12*r.random()
        for (s,e) in (((a,ga),(gb,b)) if gap else ((a,b),)):
            if e-s<0.02: continue
            T=np.linspace(s,e,26); up=[];dn=[]
            for t in T:
                x,y,nx,ny,w=P(t); u=(t-s)/(e-s); th=W/N*1.55*np.sin(np.pi*min(1,max(0,u)))**0.45*w; o=v*W*w+off
                up.append((x+nx*(o-th),y+ny*(o-th))); dn.append((x+nx*(o+th),y+ny*(o+th)))
            poly(d,up+dn[::-1])
def drops(d,n,r,f):
    for _ in range(n):
        x,y,a,s=f(r); l=s*(1.5+2.5*r.random()); c,q=np.cos(a),np.sin(a); poly(d,[(x-c*l,y-q*l),(x-q*s*.5,y+c*s*.5),(x+c*l*1.6,y+q*l*1.6),(x+q*s*.5,y-c*s*.5)])
def grow(m,px): return m.filter(ImageFilter.GaussianBlur(px*SS*0.62)).point(lambda v:255 if v>26 else 0)   # mép đỏ tròn đều (nét to mới có mép, giọt nhỏ gần như không)
# ── vết cào: 4 vuốt mảnh song song, HAI ĐẦU NHỌN NHƯ KIM (anh 23/12 "vết cào nhọn"), quét từ trên xuống, bụng hơi cong về bên phải
def slash():
    w,h=560,560; r=np.random.default_rng(5); b,db=L(w,h); wh,dw=L(w,h); T=np.linspace(0,1,60)
    for off,y0,y1,W,cv in ((-108,92,436,13,34),(-34,22,540,19,44),(42,34,520,18,46),(112,120,420,11,36)):
        def edge(t,W,sg,off=off,y0=y0,y1=y1,cv=cv):
            th=W*(np.sin(np.pi*t**0.8)**1.7)   # mũ > 1 → mép lõm vào ở hai đầu, ra mũi kim chứ không tù
            return (232+off+cv*np.sin(np.pi*t)+22*(0.5-t)*off/110+sg*th, y0+(y1-y0)*t)
        poly(db,[edge(t,W,1) for t in T]+[edge(t,W*0.55,-1) for t in T[::-1]])
        U=np.linspace(0.13,0.87,40); q=lambda t:(t-0.13)/0.74
        poly(dw,[(edge(t,W,1)[0]-W*0.30*np.sin(np.pi*q(t)),edge(t,W,1)[1]) for t in U]+[(edge(t,W,1)[0]-W*1.02*np.sin(np.pi*q(t))**1.3-W*0.0,edge(t,W,1)[1]) for t in U[::-1]])
        for k in range(3):   # xước mảnh chạy kèm mép nhát
            s0=0.12+0.5*r.random(); s1=s0+0.18+0.2*r.random(); o=(W+5+7*r.random())*(1 if k%2 else -0.8); V=np.linspace(s0,min(0.95,s1),14); g=lambda t:np.sin(np.pi*(t-V[0])/(V[-1]-V[0]))
            c=[edge(t,0,1) for t in V]; poly(db,[(x+o+1.7*g(t),y) for (x,y),t in zip(c,V)]+[(x+o-1.7*g(t),y) for (x,y),t in list(zip(c,V))[::-1]])
    drops(db,16,r,lambda r:(170+260*r.random(),90+380*r.random(),1.35+0.5*r.random(),0.9+2.2*r.random()**2))
    comp(b,wh,grow(b,3),'SLASH',w,h)
# ── vạch lao: mũi nhọn bên phải, đuôi tơi bên trái
def line():
    w,h=1000,120; r=np.random.default_rng(8); b,db=L(w,h); wh,dw=L(w,h)
    P=lambda t:(14+972*t,60+5*np.sin(t*5),0,1,(0.25+0.75*min(1,t*1.5))*min(1,(1-t)*3.2)**0.8)
    stroke(db,P,34,34,r,0,1,0.62); stroke(dw,P,7,8,r,0.25,0.97,0.5)
    drops(db,46,r,lambda r:(980*r.random()**1.4,60+(r.random()-0.5)*104,(r.random()-0.5)*0.3,1+3.4*r.random()**2)); comp(b,wh,grow(b,5),'LINE',w,h)
# ── mực bắn: tâm chạm bên trái giữa, nổ quạt về bên phải
def splat(n,seed,N,spread):
    w,h=480,480; r=np.random.default_rng(seed); b,db=L(w,h); wh,dw=L(w,h); cx,cy=150,240
    for i in range(N):
        s=(i+0.5)/N*2-1; a=s*spread+(r.random()-0.5)*0.22; ln=(120+190*r.random())*(1.05-0.45*abs(s)); wd=(9+15*r.random())*(1-0.3*abs(s)); r0=16+22*r.random(); c,q=np.cos(a),np.sin(a)
        if r.random()<0.4:
            P=lambda t:(cx+c*(r0+ln*t),cy+q*(r0+ln*t),-q,c,(1-t)**0.6*min(1,t*5+0.35)); stroke(db,P,9,wd,r,0,1,0.0)
        else: poly(db,[(cx+c*r0,cy+q*r0),(cx+c*(r0+ln*.3)-q*wd,cy+q*(r0+ln*.3)+c*wd),(cx+c*(r0+ln),cy+q*(r0+ln)),(cx+c*(r0+ln*.3)+q*wd,cy+q*(r0+ln*.3)-c*wd)])
        if abs(s)<0.8 and r.random()<0.75: l2=ln*0.62; w2=wd*0.42; poly(dw,[(cx+c*r0*.6,cy+q*r0*.6),(cx+c*(r0+l2*.35)-q*w2,cy+q*(r0+l2*.35)+c*w2),(cx+c*(r0+l2),cy+q*(r0+l2)),(cx+c*(r0+l2*.35)+q*w2,cy+q*(r0+l2*.35)-c*w2)])
    for i in range(9):
        a=i/9*2*np.pi+r.random()*.3; ln=40+24*r.random(); c,q=np.cos(a),np.sin(a); poly(dw,[(cx-q*13,cy+c*13),(cx+c*ln,cy+q*ln),(cx+q*13,cy-c*13)])
    drops(db,40,r,lambda r:(lambda a,q:(cx+q*np.cos(a),cy+q*np.sin(a),a,1.5+5*r.random()**2))((r.random()-0.5)*2*spread,110+190*r.random())); comp(b,wh,grow(b,6),f'SPLAT{n}',w,h)
# ── dấu dậm: nét cọ toả quanh chân trên mặt sàn (nhìn xiên, dẹt)
def ring():
    w,h=900,560; r=np.random.default_rng(3); b,db=L(w,h); wh,dw=L(w,h); cx,cy=450,280
    for i in range(44):
        a=(i+0.6*r.random())/44*2*np.pi; c,q=np.cos(a),np.sin(a)*0.6; r0=95+30*r.random(); ln=(90+230*r.random()**1.6); wd=6+13*r.random(); nx,ny=-np.sin(a),np.cos(a)*0.6
        P=lambda t:(cx+c*(r0+ln*t),cy+q*(r0+ln*t),nx,ny,(1-t)**0.7*min(1,t*4+0.2)); stroke(db,P,7,wd,r,0,1,0.0)
        if r.random()<0.5: Q=lambda t:(cx+c*(r0+6+ln*t*.6),cy+q*(r0+6+ln*t*.6),nx,ny,(1-t)**0.7*min(1,t*4)); stroke(dw,Q,3,wd*0.4,r,0,1,0.0)
    comp(b,wh,grow(b,5),'RING',w,h)
J={'slash':slash,'line':line,'s1':lambda:splat(1,21,15,1.05),'s2':lambda:splat(2,37,13,0.85),'s3':lambda:splat(3,58,19,1.45),'ring':ring}
for k in (sys.argv[2:] or J): J[k]()
