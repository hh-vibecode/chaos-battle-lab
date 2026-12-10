import numpy as np, cv2, math, json, sys
from PIL import Image
P={}
names={0:'uaL',1:'head',2:'uaR',3:'torso',4:'faL',5:'faR',6:'thL',7:'thR',8:'shL',9:'shR'}
for k,n in names.items():
    a=np.asarray(Image.open(f'p{k:02d}.png').convert('RGBA')).astype(np.float32)/255.
    P[n]={'img':a}
def ends(a, top_rows=6):
    al=a[...,3]>0.5; ys=np.where(al.any(1))[0]; y0,y1=ys[0],ys[-1]
    def cx(y0,y1):
        xs=np.where(al[y0:y1].any(0))[0]; return (xs[0]+xs[-1])/2
    return (cx(y0,y0+top_rows), y0+3), (cx(y1-top_rows,y1), y1-3)
for n in ['uaL','uaR','thL','thR']:
    t,b=ends(P[n]['img']); P[n]['piv']=t; P[n]['end']=b
for n in ['faL','faR','shL','shR']:
    t,_=ends(P[n]['img']); P[n]['piv']=t
# wrist / ankle: where the stick stops being thin — find first row (from top) where width > 3x stick width
for n in ['faL','faR','shL','shR']:
    al=P[n]['img'][...,3]>0.5; ys=np.where(al.any(1))[0]; w0=None
    for y in range(ys[0]+5, ys[-1]):
        xs=np.where(al[y])[0]; w=xs[-1]-xs[0]
        if w0 is None: w0=w
        if w>w0*2.2: P[n]['wrist']=((xs[0]+xs[-1])/2,y); break
a=P['torso']['img']; al=a[...,3]>0.5; ys=np.where(al.any(1))[0]; y0,y1=ys[0],ys[-1]
def ext(y0,y1):
    xs=np.where(al[y0:y1].any(0))[0]; return xs[0],xs[-1]
l,r=ext(y0,y0+12); P['torso']['shL']=(l+10,y0+8); P['torso']['shR']=(r-10,y0+8); P['torso']['neck']=((l+r)/2,y0+4)
l,r=ext(y1-14,y1); P['torso']['hipL']=(l+12,y1-6); P['torso']['hipR']=(r-12,y1-6); P['torso']['piv']=((l+r)/2,y1-6)
a=P['head']['img']; al=a[...,3]>0.5; ys=np.where(al.any(1))[0]; xs=np.where(al[ys[-1]-10:ys[-1]].any(0))[0]
P['head']['piv']=((xs[0]+xs[-1])/2, ys[-1]-25)
def L(n,key='end'): p=P[n]['piv']; q=P[n][key]; return math.hypot(q[0]-p[0],q[1]-p[1])
LEN={'ua':(L('uaL')+L('uaR'))/2,'th':(L('thL')+L('thR'))/2,'fa':(L('faL','wrist')+L('faR','wrist'))/2,'sh':(L('shL','wrist')+L('shR','wrist'))/2}
if __name__=='__main__':
    print({k:round(v) for k,v in LEN.items()})
    for n in P: print(n,{k:(round(v[0]),round(v[1])) for k,v in P[n].items() if k!='img'})
