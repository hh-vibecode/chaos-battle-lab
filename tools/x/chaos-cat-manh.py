#!/usr/bin/env python3
"""Cắt MẢNH RỜI (nền xanh) cho Unchill Guy dạng CHAOS gắn khớp (js/unchillguy-chaos-rig.js) → assets/img/unchillguy/UC_K_*.webp
   python3 tools/x/chaos-cat-manh.py <thư mục 6 ảnh GPT: torso arm mane head cap legs>   · bảng MANH: tên ra · ảnh · hộp cắt · bề ngang (hoặc -cao) trên khung 960x700"""
import sys
from PIL import Image
import numpy as np
SS=1.7; SRC=sys.argv[1]; OUT='assets/img/unchillguy'
Y=[0,193,355,519,681,836,1024]
MANH=[('TORSO','torso',(0,0,1536,1024),226),('ARM','arm',(0,0,1536,500),404),('HEAD','head',(0,180,770,860),232),('HEAD2','head',(780,180,1536,860),232),('CAP','cap',(0,0,1536,1024),262),
      ('LEG','legs',(50,0,410,850),-334),('SHORTS','legs',(440,50,1125,600),210),('SHOE','legs',(520,620,1070,1000),138),('EAR','legs',(1150,150,1500,870),56)]+[(f'M{i+1}','mane',(0,Y[i],1536,Y[i+1]),385) for i in range(6)]
def key(im):
    a=np.asarray(im.convert('RGB')).astype(np.float32); r,g,b=a[...,0],a[...,1],a[...,2]; al=np.clip((205-(g-np.maximum(r,b)))/175,0,1)
    k=al[...,None]; rgb=np.where(k>.02,(a-(1-k)*np.array([0,255,0]))/np.maximum(k,.02),0); m=np.clip(rgb,0,255).mean(axis=2) if 0 else np.minimum(rgb[...,1],(rgb[...,0]+rgb[...,2])/2+2); rgb[...,1]=m   # nhân vật chỉ có đen xám trắng → khử sạch ám xanh
    return Image.fromarray(np.dstack([np.clip(rgb,0,255),al*255]).astype(np.uint8))
def thang(p):
    # CHÂN: nắn trục cho thẳng (mỗi hàng dời để tâm chi nằm giữa ảnh) — ảnh vẽ cong sẵn thì lắp vào khớp là chân khoèo, cổ chân lòi sau giày. + dịu vệt sáng ở khoeo gối (gập vào là vỡ thành ô trắng)
    a=np.asarray(p).astype(np.float32); h,w=a.shape[:2]; al=a[...,3]/255; xs=np.arange(w); c=(al*xs).sum(1)/np.maximum(al.sum(1),1); k=max(3,h//9); pad=np.pad(c,k,mode='edge'); c=np.convolve(pad,np.ones(2*k+1)/(2*k+1),'valid')
    pm=a.copy(); pm[...,:3]*=al[...,None]; out=np.zeros_like(pm)
    for y in range(h):
        x=xs+(c[y]-w/2)
        for q in range(4): out[y,:,q]=np.interp(x,xs,pm[y,:,q],left=0,right=0)
    A=np.maximum(out[...,3:]/255,1e-3); out[...,:3]/=A; yy,xx=np.mgrid[0:h,0:w]; m=np.exp(-(((yy/h-.52)/.10)**2+((xx/w-.18)/.42)**2)); out[...,:3]*=(1-.72*m)[...,None]
    return Image.fromarray(np.clip(out,0,255).astype(np.uint8),'RGBA')
for name,src,box,w in MANH:
    im=key(Image.open(f'{SRC}/{src}.png').crop(box)); bb=im.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox(); im=im.crop(bb); s=(w/im.width if w>0 else -w/im.height)
    sz=(max(1,round(im.width*s*SS)),max(1,round(im.height*s*SS)))
    p=im.convert('RGBa').resize(sz,Image.LANCZOS).convert('RGBA'); p=thang(p) if name=='LEG' else p; p.save(f'{OUT}/UC_K_{name}.webp',quality=93,method=6)
    if name=='LEG': p.point(lambda v:v).save(f'{OUT}/UC_K_LEGN.webp',quality=93,method=6)
    print(name,'khung',round(im.width*s),'x',round(im.height*s))
