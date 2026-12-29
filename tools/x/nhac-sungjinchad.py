#!/usr/bin/env python3
# 🎵 Dựng 4 nấc nhạc Sung Jin-Chad (29/12/2026): Young Black & Rich (Melly Mike), 130 BPM, 64 phách = 29.538s, cả 4 file CÙNG vị trí bài → game đổi nấc giữa chừng không lệch phách.
#   1 gốc (hạng E D) · 2 bass (C B) · 3 trống dồn (A) · 4 Rock Remix + trống đạp (S, lãnh địa)
# Chạy: python3 tools/x/nhac-sungjinchad.py <sj_beat gốc.mp3> <thư mục 2 bản nguồn>   → n1..n4.wav ở thư mục đang đứng
#   sj_beat gốc: git show f876ceb:assets/audio/sj_beat.mp3 · nguồn: yt-dlp -f bestaudio -o "r_%(id)s.%(ext)s" hMFVH3Eulac (Bass Boosted, đúng 130) và Mj237OKRxTQ (Rock Remix chính chủ, 130.99)
#   xong: ffmpeg -i nN.wav -af volume=-3dB -c:a libmp3lame -b:a 160k → assets/audio/sj_beat[2-4].mp3, đo lại SND_LUFS
# Hai mốc cắt bên dưới đã căn theo giọng hát (GCC-PHAT), lệch ≤ 12 ms.
import subprocess,numpy as np,sys
SR=48000; BT=60/130; N=int(round(64*BT*SR)); D=sys.argv[2].rstrip('/')+'/'
def ld(f,af=None):
    r=subprocess.run(['ffmpeg','-v','error','-i',f]+(['-af',af] if af else [])+['-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,2).astype(np.float64)
def filt(x,af):
    r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-af',af,'-f','f32le','-ac','2','-ar',str(SR),'-'],input=x.astype(np.float32).tobytes(),capture_output=True).stdout
    y=np.frombuffer(r,np.float32).reshape(-1,2).astype(np.float64); z=np.zeros_like(x); n=min(len(x),len(y)); z[:n]=y[:n]; return z
def rms(x): return np.sqrt((x**2).mean())
goc=ld(sys.argv[1])[:N]; goc=np.pad(goc,((0,N-len(goc)),(0,0)))
def env(x):   # đường bao cú gõ (hiệu năng lượng 5ms) để căn từng mili giây
    m=np.abs(x).mean(1); h=48; m=m[:len(m)//h*h].reshape(-1,h).mean(1); e=np.convolve(m,np.ones(5)/5,'same'); d=np.maximum(0,np.diff(np.log(e+1e-3),prepend=0)); return d-d.mean()
def can(y,t0,w=0.25):   # tìm vị trí khớp nhất quanh t0 (so 16 phách đầu)
    a=env(goc[:int(7.385*SR)]); i=int((t0-w)*1000); b=env(y[int(i/1000*SR):int((t0+w+7.6)*SR)]); c=np.correlate(b,a[:len(a)-20],'valid')/ (np.linalg.norm(a)*np.linalg.norm(a)); k=int(c.argmax()); return i/1000+k/1000, float(c.max())
bass=ld(D+'r_hMFVH3Eulac.webm')
rock=ld(D+'r_Mj237OKRxTQ.webm','atrim=start=69.9188:duration=32,asetpts=PTS-STARTPTS,atempo=0.992444')
cut=lambda y,t:y[int(t*SR):int(t*SR)+N].copy()
B=cut(bass,70.2597); K=cut(rock,0)
bp='highpass=f=500,lowpass=f=6000'; fb,fk,fg=[filt(z,bp).mean(1) for z in (B,K,goc)]
def phat(a,b,ml=0.12):
    n=2**int(np.ceil(np.log2(2*len(a)))); X=np.fft.rfft(b,n)*np.conj(np.fft.rfft(a,n)); X/=np.abs(X)**0.8+1e-9; c=np.fft.irfft(X,n); m=int(ml*SR); c=np.concatenate([c[-m:],c[:m+1]]); return (int(np.abs(c).argmax())-m)/SR*1000
W=int(4*SR); print('rock lệch bass (ms):',[round(phat(fb[i:i+W],fk[i:i+W]),1) for i in range(0,N-W,W)],' bass lệch gốc:',round(phat(fg[:W],fb[:W]),2))
t=np.arange(N)/SR; ph=0.09*BT   # đầu file trễ 0.09 phách (như code đang dùng)
def dat(dst,s,at,g):
    i=int(at*SR); n=min(len(s),N-i); 
    if n>0: dst[i:i+n]+=s[:n,None]*g
def kick(d=0.34,dr=3.0):
    x=np.arange(int(d*SR))/SR; f=46+190*np.exp(-x*38); y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*7.5); y=np.tanh(y*dr)/np.tanh(dr); y[:60]+=np.hanning(120)[60:]*0.5; f0=int(.03*SR); y[-f0:]*=np.linspace(1,0,f0); return y
rng=np.random.RandomState(7)
def snare(d=0.13):
    x=np.arange(int(d*SR))/SR; n=rng.randn(len(x)); n=np.diff(n,prepend=0); return (0.55*n*np.exp(-x*30)+0.6*np.sin(2*np.pi*(190+90*np.exp(-x*60))*x)*np.exp(-x*32))
def hat(d=0.05):
    x=np.arange(int(d*SR))/SR; n=np.diff(np.diff(rng.randn(len(x)),prepend=0),prepend=0); return n*np.exp(-x*70)*0.4
def bom(x,at,sau,dai=0.2):   # nhún theo trống (sidechain)
    g=np.ones(N)
    for a in at:
        i=int(a*SR); n=int(dai*SR); e=1-sau*(1-np.linspace(0,1,n))**1.6; e=e[:max(0,N-i)]; g[i:i+n]=np.minimum(g[i:i+n],e)
    return x*g[:,None]
beats=[ph+i*BT for i in range(64)]
norm=lambda x,r:x*(r/rms(x)); R0=0.16
def ra(x,name,dr=1.0):
    x=x*0.2/rms(x)
    x=np.tanh(x*dr)/np.tanh(dr) if dr>1 else x
    # khít vòng lặp: mờ 6ms hai đầu
    f=int(.006*SR); x[:f]*=np.linspace(0,1,f)[:,None]; x[-f:]*=np.linspace(1,0,f)[:,None]
    p=subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-af','alimiter=limit=0.89:level=false','-ar','44100','-c:a','pcm_s16le',name+'.wav'],input=x.astype(np.float32).tobytes()); 
LOC='bass=g=-3:f=42:w=0.6,highpass=f=32'
def re_(x,dr,lo=140,hi=1400): return filt(np.tanh(norm(filt(x,'lowpass=f=170'),0.2)*dr),'highpass=f=%d,lowpass=f=%d'%(lo,hi))   # bass rè: bồi âm nghe được trên loa điện thoại
# 1: nhạc gốc, dày thêm chút trầm
ra(filt(norm(goc,R0)+norm(re_(goc,3),0.03),'highpass=f=34,bass=g=-6:f=55:w=0.7,treble=g=1.5:f=3500'),'n1',1.4)
# 2 (hạng C, B): bản Bass Boosted + bass rè nhẹ + trống đạp 2 phách 1 lần + hihat
x=norm(B,R0)*0.8+filt(norm(goc,R0),'highpass=f=250')*1.1+norm(re_(B,3),0.035); k2=beats[::2]; x=bom(x,k2,0.35)
for a in k2: dat(x,kick(dr=2.2),a,0.26)
for a in beats: dat(x,hat(),a+BT/2,0.14)
ra(filt(x,LOC+',treble=g=2:f=3500'),'n2',1.6)
# 3 (hạng A): như 2, trống đạp mọi phách + snare dồn, mỗi 8 phách dày + to dần → thế chờ bung
x=norm(B,R0)*0.75+filt(norm(K,R0),'highpass=f=220')*1.6+norm(re_(B,4),0.045); x=bom(x,beats,0.4)
for i,a in enumerate(beats):
    dat(x,kick(dr=2.6),a,0.26); q=i%8; m=2 if q<4 else 4
    for j in range(m): dat(x,snare(),a+j*BT/m,0.07+0.028*(q+j/m))
ra(filt(x,LOC+',treble=g=3:f=3000'),'n3',1.7)
# 4 (hạng S, lãnh địa): Rock Remix (guitar) + sub bản bass + bass rè nặng + trống đạp méo mọi phách + vỗ tay phách lẻ + hihat 16
x=filt(norm(K,R0),'highpass=f=130,treble=g=3:f=2500')*2.4+filt(norm(B,R0),'lowpass=f=150')*0.62+norm(re_(B,7),0.075); x=bom(x,beats,0.5,0.24)
for i,a in enumerate(beats):
    dat(x,kick(0.3,6.0),a,0.27)
    if i%2: dat(x,snare(0.18),a,0.26)
    dat(x,hat(),a+BT/2,0.18); dat(x,hat(),a+BT/4,0.08); dat(x,hat(),a+3*BT/4,0.08)
ra(filt(x,LOC+',treble=g=0.5:f=4000'),'n4',2.2)
