# ⚔️ dò chỗ chắn tay + góc thanh kiếm trong từng khung của tấm GPT (30/12, tướng bóng Sung Jin-Chad): khớp mẫu mép xanh, nửa cỡ rồi tinh chỉnh. Chạy TRONG thư mục có len.png chay0.png chem0.png chem2.png:  python <repo>/tools/x/tuong-do-kiem.py len   (4 tấm chạy song song ~27s) → kiem_<tấm>.json: [x, y, góc độ (0 = phải, + = xuống), dài lưỡi, điểm]; do_<tấm>.jpg để soi, khung sai thì sửa ở KS trong tuong-bong.py
import sys,json,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from numpy.fft import rfft2,irfft2
f=sys.argv[1]; CW,CH=2048/6,288
def nap(n): a=np.array(Image.open(n+'.png').convert('RGBA')).astype(np.float32); al=np.clip((a[...,3]-165)/80,0,1); bl=np.clip((a[...,2]-a[...,0]-25)/50,0,1)*np.clip((a[...,2]-70)/60,0,1)*al; return a,al,bl
_,al,bl=nap('len'); x0,x1,y0,y1=140,235,82,266
E=(bl[y0:y1,x0:x1]>.4).astype(np.float32); A=(al[y0:y1,x0:x1]>.5).astype(np.float32); L0=262-84; gx,gy=188-x0,86-y0   # chắn tay
def mau(th,s,res,N):   # ảnh mẫu xoay, tâm = chắn tay ở giữa khung N
    c,sn=np.cos(np.deg2rad(th-90)),np.sin(np.deg2rad(th-90)); yy,xx=np.mgrid[:N[0],:N[1]].astype(np.float32); u=(xx-N[1]//2)/res/s; v=(yy-N[0]//2)/res/s; X=c*u+sn*v+gx; Y=-sn*u+c*v+gy
    e=nd.map_coordinates(E,[Y,X],order=1); a=nd.map_coordinates(A,[Y,X],order=1); r=nd.grey_dilation(a,size=int(5*res*2)+1)-a; k=np.clip(a-e,0,1)
    return e/max(e.sum(),1)-.45*k/max(k.sum(),1)-.55*r/max(r.sum(),1)
a,al,bl=nap(f); P=70; pad=np.pad(bl,P); R=.5; N=(214,240); T=[(t,s) for s in (1.05,.92,.8,.68,.52) for t in range(0,360,6)]
FT=np.conj(np.stack([rfft2(np.fft.ifftshift(mau(t,s,R,N))) for t,s in T]).astype(np.complex64)); ra=[]
for i in range(24):
    r,c=divmod(i,6); X,Y=int(c*CW),r*CH; b=pad[Y:Y+CH+2*P,X:X+int(CW)+2*P]; h=nd.zoom(nd.gaussian_filter(b,.6),R,order=1)[:N[0],:N[1]]; h=np.pad(h,((0,N[0]-h.shape[0]),(0,N[1]-h.shape[1])))
    S=irfft2(rfft2(h)[None]*FT,s=N,axes=(1,2)); w=np.array([s**.35 for _,s in T])[:,None,None]; S=S*w; k,yy,xx=np.unravel_index(S.argmax(),S.shape); t,s=T[k]; gX,gY=xx/R,yy/R; best=(-9,)
    M=160; bb=np.pad(b,M)
    for it,(dt,ds,dp) in enumerate(((3,.06,3),(1,.03,1))):
        c0=(t,s,gX,gY); best=(-9,)
        for tt in (c0[0]-dt*2,c0[0]-dt,c0[0],c0[0]+dt,c0[0]+dt*2):
            for ss in (c0[1]-ds,c0[1],c0[1]+ds):
                m=mau(tt,ss,1,(2*M,2*M))
                for px in (-dp,0,dp):
                    for py in (-dp,0,dp):
                        q=bb[int(c0[3]+py):int(c0[3]+py)+2*M,int(c0[2]+px):int(c0[2]+px)+2*M]
                        if q.shape!=m.shape: continue
                        v=float((q*m).sum())*ss**.35
                        if v>best[0]: best=(v,tt,ss,c0[2]+px,c0[3]+py)
        _,t,s,gX,gY=best
    ra.append([round(gX-P,1),round(gY-P,1),(t+180)%360-180,round(L0*s,1),round(best[0],2)])
json.dump(ra,open(f'kiem_{f}.json','w'))
im=Image.fromarray((a[...,:3]*al[...,None]+np.array([150,128,205])*(1-al[...,None])).astype('uint8')); d=ImageDraw.Draw(im)
for i,(x,y,t,l,v) in enumerate(ra):
    X,Y=int(i%6*CW)+x,i//6*CH+y; e=(X+l*np.cos(np.deg2rad(t)),Y+l*np.sin(np.deg2rad(t))); d.line([(X,Y),e],fill=(255,255,0),width=3); d.ellipse([X-5,Y-5,X+5,Y+5],fill=(0,255,0)); d.text((int(i%6*CW)+5,i//6*CH+4),f'{i} {t:.0f} {l:.0f} {v}',fill=(0,0,0))
im.resize((1400,788)).save(f'do_{f}.jpg',quality=88)
