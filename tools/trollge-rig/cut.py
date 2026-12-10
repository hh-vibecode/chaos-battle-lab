import numpy as np, sys
from PIL import Image
from scipy import ndimage
im=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)
r,g,b=im[...,0],im[...,1],im[...,2]
# green-ness: g much higher than r,b
gk=g-np.maximum(r,b)
alpha=np.clip(1-(gk-30)/90,0,1)   # gk<30 -> opaque, >120 -> transparent
# despill
sp=np.maximum(0,g-np.maximum(r,b)); im2=im.copy(); im2[...,1]=g-sp*(1-alpha)*0+np.minimum(sp, sp)*0
im2[...,1]=np.minimum(g, np.maximum(r,b)+ (g-np.maximum(r,b))*alpha*0.3)
mask=alpha>0.5
lab,n=ndimage.label(ndimage.binary_dilation(mask,iterations=3))
objs=ndimage.find_objects(lab)
out=[]
for i,sl in enumerate(objs):
    area=(lab[sl]==i+1).sum()
    if area<400: continue
    y0,y1,x0,x1=sl[0].start,sl[0].stop,sl[1].start,sl[1].stop
    out.append((x0,y0,x1,y1,area,i+1))
rgba=np.dstack([im2,alpha*255]).astype(np.uint8)
for k,(x0,y0,x1,y1,area,li) in enumerate(sorted(out,key=lambda o:(o[1]//150,o[0]))):
    sub=rgba[y0:y1,x0:x1].copy(); sub[...,3]=np.where(lab[y0:y1,x0:x1]==li, sub[...,3],0)
    Image.fromarray(sub).save(f'p{k:02d}.png'); print(k,(x0,y0,x1,y1),area)
