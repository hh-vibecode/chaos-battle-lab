import json, math, numpy as np
from PIL import Image
from keys import *          # M, A, GR, BASE, G, crawl
from eng import P, LEN, ik, tpt, dirv, LW, TW
# ---- atlas bộ phận (độ phân giải gốc của bảng GPT)
names=['head','torso','uaL','uaR','faL','faR','thL','thR','shL','shR']
ims={n:Image.fromarray((P[n]['img']*255).astype(np.uint8)) for n in names}
x=2; y=2; rowh=0; AW=1400; rects={}
atlas=Image.new('RGBA',(AW,1400),(0,0,0,0))
for n in sorted(names,key=lambda n:-ims[n].size[1]):
    w,h=ims[n].size
    if x+w+2>AW: x=2; y+=rowh+2; rowh=0
    atlas.paste(ims[n],(x,y)); rects[n]=[x,y,w,h]; x+=w+2; rowh=max(rowh,h)
atlas=atlas.crop((0,0,AW,y+rowh+2)); atlas.save('../../assets/img/trollface/TG_PARTS.webp',quality=92,method=6)
meta={}
for n in names:
    d={'r':rects[n]}
    for k,v in P[n].items():
        if k!='img': d[k]=[round(float(v[0]),1),round(float(v[1]),1)]
    meta[n]=d
# ---- tư thế khoá → góc khớp (rig cục bộ: gốc = điểm chạm tường dưới hông, y xuống)
def resolve(p, ox):
    hip=np.array(p['hip'],float); T=p.get('T',0); tsy=p.get('tsy',1)
    j={k:tpt('torso',k,hip,T,TW,tsy) for k in ['shL','shR','hipL','hipR']}
    g=p.get('grow',{}); out={'hip':[round(hip[0]-ox,1),round(hip[1]-G,1)],'T':round(T,1),'H':round(p.get('H',0),1),'tsy':tsy}
    for kind in ['arm','leg']:
        for side in 'LR':
            up,lo=('ua','fa') if kind=='arm' else ('th','sh')
            root=j[('sh' if kind=='arm' else 'hip')+side]; spec=p.get(kind+side,(0,0)); s1,s2=g.get(kind+side,(1,1))
            if spec[0]=='ik': a1,a2=ik(root,spec[1],LEN[up]*s1,LEN[lo]*s2,spec[2])
            else: a1,a2=spec
            out[kind+side]=[round(a1,1),round(a2,1),s1,s2]
    return out
K={'morph':[resolve(p,900) for p in M],'atk':[resolve(p,700) for p in A],'grab':[resolve(p,700) for p in GR]}
json.dump({'parts':meta,'len':{k:round(v,1) for k,v in LEN.items()},'lw':LW,'tw':TW,'keys':K},open('tg_rig.json','w'),separators=(',',':'))
print(atlas.size, len(open('tg_rig.json').read()))
