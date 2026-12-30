# 🥔 (anh 30/12) Mìn khoai của Crazy Dave: dựng lại ô VÙI (chỉ quả đầu đỏ thò lên khỏi ụ đất) + chuỗi MỌC LÊN từ chính hình gốc ô 62 (tách: đầu đỏ · củ khoai · vòng đất), không vẽ mới.
#   python3 tools/x/khoai-moc.py [--xem out/review/dave-khoai/o.jpg]   → ghi đè ô 58 (vùi) + 59 60 61 81–85 (8 khung mọc) trong CDV_PLANTS.webp
import sys
from PIL import Image, ImageDraw, ImageChops
F='assets/img/crazydavecat/CDV_PLANTS.webp'; N=320; S=4
im=Image.open(F).convert('RGBA'); box=lambda c:(c%8*N,c//8*N,c%8*N+N,c//8*N+N); goc=im.crop(box(62)); E=Image.new('RGBA',(N,N),(0,0,0,0))
def mask(P):
    m=Image.new('L',(N*S,N*S),0); ImageDraw.Draw(m).polygon([(x*S,y*S) for x,y in P],fill=255); return m.resize((N,N),Image.LANCZOS)
def cat(a,m): r=a.copy(); r.putalpha(ImageChops.multiply(a.getchannel('A'),m)); return r
MEP=[(0,190),(52,199),(49,225),(50,243),(58,238),(64,242),(74,240),(82,247),(88,255),(97,254),(105,248),(118,252),(130,258),(142,251),(152,258),(157,260),(165,255),(198,255),(206,259),(212,252),(222,248),(235,246),(233,243),(240,238),(250,238),(259,230),(261,212),(258,196),(253,184),(320,170)]   # mép trên vòng đất
MD=mask(MEP+[(320,320),(0,320)]); dat=cat(goc,MD); than=cat(goc,ImageChops.invert(MD))
dau=cat(goc,mask([(80,0),(220,0),(220,117),(163,117),(164,150),(135,150),(135,117),(80,117)]))   # quả đỏ + cọng
mid=cat(dat,mask([(86,240),(120,240),(200,245),(243,243),(243,320),(86,320)])).crop((86,244,243,305))   # hàng đất phía trước, dùng lại làm ụ đất
NAU,VIEN=(140,101,47,255),(74,50,6,255)
def to(o,P,w=5):   # mảng đất có viền, vẽ to rồi thu cho mịn
    a=Image.new('RGBA',(N*S,N*S),(74,50,6,0)); d=ImageDraw.Draw(a); Q=[(x*S,y*S) for x,y in P]; d.polygon(Q,fill=NAU); d.line(Q+[Q[0],Q[1]],fill=VIEN,width=w*S,joint='curve'); o.alpha_composite(a.resize((N,N),Image.LANCZOS))
def u(o,k,x,y):   # 1 hàng đất thu nhỏ k, tâm x, đỉnh y
    w,h=int(mid.width*k),int(mid.height*k); o.alpha_composite(mid.resize((w,h),Image.LANCZOS),(int(x-w/2),int(y)))
HO=[(40,250),(62,232),(100,224),(150,221),(205,224),(248,234),(272,252),(240,275),(150,285),(70,275)]   # lòng hố đất phía sau củ khoai
def dome(h): return [(34,262),(44,240-0.25*h),(66,236-0.55*h),(92,232-0.8*h),(122,232-0.95*h),(150,232-h),(182,232-0.93*h),(214,233-0.75*h),(242,237-0.5*h),(264,242-0.2*h),(280,262),(230,280),(90,280)]
THAP=mask([(0,320),(0,236),(24,234),(40,236),(64,234),(82,240),(240,236),(262,232),(284,238),(320,244),(320,320)])   # lúc còn vùi: bỏ 2 mỏm đất cao 2 bên (chúng tựa vào củ khoai, chưa có khoai thì chơ vơ)
DUOI=mask([(0,205),(320,205),(320,320),(0,320)])   # nửa dưới củ khoai: lót thêm 1 lớp cho khỏi hở chân lúc vươn lên
KHUON=mask([(36,0),(275,0),(275,262),(240,275),(150,282),(60,275),(36,262)])   # củ khoai chìm xuống thì mất sau vòng đất, không lòi ra dưới
def dich(a,dy,sx=1,sy=1,cx=148,cy=262):
    r=a.resize((int(N*sx),int(N*sy)),Image.LANCZOS); o=E.copy(); t=Image.new('RGBA',(N*2,N*2),(0,0,0,0)); t.paste(r,(int(N/2+cx-cx*sx),int(N/2+cy-cy*sy+dy))); return t.crop((N//2,N//2,N//2+N,N//2+N))
def khung(dy,sx=1,sy=1,u1=0,chi_dau=False):   # u1 = ụ đất còn phủ (1 → 0)
    o=E.copy(); to(o,dome(26*u1) if u1>0 else HO,4)
    if u1>0.5: u(o,0.62,150,212)
    if chi_dau: o.alpha_composite(dich(dau,dy))
    else: o.alpha_composite(cat(dich(cat(than,DUOI),dy+12,sx,sy),KHUON)); o.alpha_composite(cat(dich(than,dy,sx,sy),KHUON))
    if u1>0: u(o,0.80,152,227+(1-u1)*18)
    o.alpha_composite(cat(dat,THAP) if dy>=45 else dat); return o
R=[khung(92,u1=1,chi_dau=True),khung(100,u1=1,chi_dau=True),khung(80,0.92,1,u1=0.6),khung(50,0.94,1.03),khung(20,0.95,1.08),khung(0,0.95,1.11),khung(0,0.98,1.05),khung(0,1.03,0.95),khung(0,1.01,0.985)]
O=[58,59,60,61,81,82,83,84,85]
for c,r in zip(O,R): im.paste(E,box(c)[:2]); im.paste(r,box(c)[:2])
if '--xem' in sys.argv:
    s=Image.new('RGBA',(N*5,N*2),(90,80,140,255))
    for i,r in enumerate(R+[goc]): s.alpha_composite(r,(i%5*N,i//5*N))
    s.convert('RGB').save(sys.argv[sys.argv.index('--xem')+1],quality=92)
if '--ghi' in sys.argv: im.save(F,quality=95,method=6); print('đã ghi',F)
