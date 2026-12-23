from PIL import Image
import glob,json,numpy as np
from scipy import ndimage as N
C=320; cells=[]; info={}
AX,AY=500,850
def bb(ims):
    b=[i.getchannel('A').point(lambda v:255 if v>12 else 0).getbbox() for i in ims]; return min(x[0] for x in b),min(x[1] for x in b),max(x[2] for x in b),max(x[3] for x in b)
for k in ['0pea','1snow','2gat','3win','4nut','5pot','6doom']:
    fs=sorted(glob.glob(f'g/{k}_*.png')); ims=[Image.open(f).convert('RGBA') for f in fs]
    n0={'5pot':7}.get(k,0); I=bb([ims[n0]]); U=bb(ims); foot=I[3]
    body=bb([ims[n0]]); cx=(body[0]+body[2])/2
    if k=='3win': cx=500+ -5
    half=max(cx-U[0],U[2]-cx); up=foot-U[1]; dn=max(0,U[3]-foot)
    s=min((C/2-3)/half,(C-8-3)/(up),6/dn if dn>1 else 9)
    if dn>1: s=min((C/2-3)/half,(C-11)/(up+dn)); 
    start=len(cells)
    for im in ims:
        a=C-6-round(dn*s); w=C/s
        P=600; q=Image.new('RGBa',(im.width+2*P,im.height+2*P)); q.paste(im.convert('RGBa'),(P,P)); box=(cx-C/2/s+P, foot-a/s+P, cx+C/2/s+P, foot+(C-a)/s+P); cells.append(q.resize((C,C),Image.LANCZOS,box=box).convert('RGBA'))
    info[k]=dict(start=start,n=len(ims),s=round(s,3),idleH=round((I[3]-I[1])*s),idleW=round((I[2]-I[0])*s),foot=a,cx=cx)
def fit(im,h):
    A=np.asarray(im)[...,3]>12; L,n=N.label(A); z=N.sum(A,L,range(1,n+1)); m=L==(1+int(np.argmax(z))); a=np.asarray(im).copy(); a[~N.binary_dilation(m,iterations=3)]=0; im=Image.fromarray(a); im=im.crop(im.getchannel('A').getbbox()); s=h/max(im.size); im=im.convert('RGBa').resize((round(im.width*s),round(im.height*s)),Image.LANCZOS).convert('RGBA'); c=Image.new('RGBA',(C,C)); c.paste(im,((C-im.width)//2,(C-im.height)//2)); return c
info['ice']=len(cells); cells.append(fit(Image.open('g/7ice_00.png').convert('RGBA'),300)); info['mel']=len(cells); cells.append(fit(Image.open('g/8mel_00.png').convert('RGBA'),300)); info['sun']=len(cells); cells.append(fit(Image.open('sun2.png').convert('RGBA'),308))
R=-(-len(cells)//8); A=Image.new('RGBA',(8*C,R*C))
for i,c in enumerate(cells): A.paste(c,(i%8*C,i//8*C))
A.save('CDV_PLANTS.webp',quality=90,method=6); B=Image.new('RGB',A.size,(76,70,130)); B.paste(A,(0,0),A); B.resize((1280,R*160)).save('atlas.png'); print(A.size,json.dumps(info,indent=0))
