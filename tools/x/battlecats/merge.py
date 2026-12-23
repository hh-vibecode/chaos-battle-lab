import os,sys
from PIL import Image
B=sys.argv[1]; os.makedirs(B+'/up/m',exist_ok=True)
for i in range(91,100):
    for f in range(3):
        c=Image.open(f'{B}/up/out/{i}_{f}_c.png').convert('RGB'); a=Image.open(f'{B}/up/out/{i}_{f}_a.png').convert('L').point(lambda v: 0 if v<24 else min(255,int((v-24)*255/215)))
        # bỏ nền trắng lẫn ở mép: màu thật = (c - 255(1-a))/a
        import numpy as np
        C=np.asarray(c).astype(float); A=np.asarray(a).astype(float)[...,None]/255; R=np.where(A>0.02,(C-255*(1-A))/np.maximum(A,0.02),0).clip(0,255)
        Image.fromarray(np.dstack([R,A[...,0]*255]).round().astype('uint8'),'RGBA').save(f'{B}/up/m/{i}_{f}.png')
