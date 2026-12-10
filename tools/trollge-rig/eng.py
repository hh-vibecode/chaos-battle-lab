import numpy as np, cv2, math
from rig import P, LEN
CW,CH=2100,1800
LW,TW=1.45,1.3   # (anh 10/12 'nó mỏng') tay chân dày hơn 45%, thân 30%
def dirv(a): r=math.radians(a); return np.array([-math.sin(r), math.cos(r)])
def ang(v): return math.degrees(math.atan2(-v[0], v[1]))
def Mat(dst,a,piv,sx=1,sy=1):
    r=math.radians(a); c,s=math.cos(r),math.sin(r)
    A=np.array([[c,-s],[s,c]])@np.diag([sx,sy]); t=np.array(dst)-A@np.array(piv); return np.hstack([A,t[:,None]])
def draw(cv,name,dst,a,piv=None,sx=1,sy=1):
    im=P[name]['img']; piv=P[name]['piv'] if piv is None else piv
    w=cv2.warpAffine(im,Mat(dst,a,piv,sx,sy),(CW,CH),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0,0))
    al=w[...,3:4]; cv[...,:3]=w[...,:3]*al+cv[...,:3]*(1-al); cv[...,3:4]=al+cv[...,3:4]*(1-al)
def tpt(name,key,dst,a,sx=1,sy=1):   # where a part point ends up
    M=Mat(dst,a,P[name]['piv'],sx,sy); q=np.array(P[name][key]); return M[:,:2]@q+M[:,2]
def ik(root,tgt,l1,l2,bend=1):
    v=np.array(tgt)-np.array(root); D=max(1e-3,min(np.linalg.norm(v),(l1+l2)*0.999)); D=max(D,abs(l1-l2)+1)
    al=math.degrees(math.acos(max(-1,min(1,(l1*l1+D*D-l2*l2)/(2*l1*D)))))
    a1=ang(v)+bend*al; e=np.array(root)+l1*dirv(a1); a2=ang(np.array(tgt)-e); return a1,a2
HANDS={}
def pose(p):
    """p: hip(x,y) T(torso) H(head rel) ; limbs: dict name->(a1,a2) or ('ik',target,bend); grow: per limb (s1,s2); tsy torso squash; hide set"""
    cv=np.zeros((CH,CW,4),np.float32)
    hip=np.array(p['hip'],float); T=p.get('T',0); tsy=p.get('tsy',1)
    j={k:tpt('torso',k,hip,T,TW,tsy) for k in ['shL','shR','neck','hipL','hipR']}
    g=p.get('grow',{})
    def limb(side,kind):
        up,lo=('ua','fa') if kind=='arm' else ('th','sh')
        root=j[('sh' if kind=='arm' else 'hip')+side]
        spec=p.get(kind+side,(0,0)); s1,s2=g.get(kind+side,(1,1))
        if spec[0]=='ik': a1,a2=ik(root,spec[1],LEN[up]*s1,LEN[lo]*s2,spec[2])
        else: a1,a2=spec
        return root,a1,a2,s1,s2,up,lo
    order=p.get('order',['armL','legL','torso','legR','armR','head'])
    for o in order:
        if o=='torso': draw(cv,'torso',hip,T,sx=TW,sy=tsy); continue
        if o=='head': draw(cv,'head',j['neck'],T+p.get('H',0),sx=p.get('hs',1),sy=p.get('hs',1)); continue
        kind,side=o[:-1],o[-1]
        root,a1,a2,s1,s2,up,lo=limb(side,kind)
        if s1<=0.01: continue
        n1,n2=up+side,lo+side
        draw(cv,n1,root,a1,sx=LW,sy=s1)
        e=root+LEN[up]*s1*dirv(a1)
        if s2>0.01: draw(cv,n2,e,a2,sx=LW*(max(0.3,s2) if s2<1 else 1),sy=s2)
        if kind=='arm': HANDS[side]=e+LEN[lo]*s2*dirv(a2)+95*dirv(a2)   # giữa lòng vuốt (để ghim địch bị tóm)
    return cv
