import sys,numpy as np
from PIL import Image,ImageFilter
P=['peashooter','snowpea','gatling','wallnut','wintermelon','doomshroom','potatomine']
if sys.argv[1]=='a':
    for p in P:
        im=Image.open(f's/{p}/texture.png').convert('RGBA'); a=np.asarray(im).astype(float); al=a[...,3:]/255; rgb=a[...,:3]*al; w=al.copy(); 
        out=np.where(al>0.03,a[...,:3],0); m=(al>0.03).astype(float)
        for _ in range(8):   # loang màu ra vùng trong suốt cho mép sạch
            s=np.zeros_like(out); c=np.zeros_like(m)
            for dy,dx in((0,1),(0,-1),(1,0),(-1,0)): s+=np.roll(out*m,(dy,dx),(0,1)); c+=np.roll(m,(dy,dx),(0,1))
            n=(m==0)&(c>0); out=np.where(n,s/np.maximum(c,1),out); m=np.where(n,1,m)
        Image.fromarray(out.clip(0,255).astype('uint8')).save(f'up/i/{p}_c.png'); Image.merge('RGB',[im.getchannel('A')]*3).save(f'up/i/{p}_a.png')
else:
    for p in P:
        c=Image.open(f'up/o/{p}_c.png').convert('RGB'); a=Image.open(f'up/o/{p}_a.png').convert('L'); c.putalpha(a); c.save(f's/{p}/t4.png',compress_level=1); print(p,c.size)
