
// ==================== 🎧 AZEL — BEATBOX DUBSTEP (nguyên clip YouTube phông xanh) ====================
// Hình = NGUYÊN clip Azel beatbox (416 khung, 12.5 khung/giây, đã tách nền, đã xoá cánh cửa gỗ) · tiếng = NGUYÊN giai điệu beatbox dubstep của clip.
// Cả nhạc lẫn hình chạy nhanh ×AZ_RATE (1.15). Khung hình chọn theo ĐÚNG vị trí đang phát của tiếng → động tác tay khớp nhịp tuyệt đối.
// Đòn đánh = NHỊP của chính bài (80 nhịp dò sẵn từ audio — AZ_BEATS [giây trong clip, mạnh?]):
//   0–14s  build-up tay băm băm → LƯỠI SÓNG NEON chém thẳng tới địch
//   14–21s bắt chéo tay → lưỡi sóng · 3 lượt ĐẾM NGÓN TAY 1→5: đúng khung giơ thêm ngón nào thì con số đó bật ra TỪ BÀN TAY (AZ_COUNT)
//   21s→   vung tay loạn xạ → sóng âm "WUB" lan tới địch
//   nhịp MẠNH (bass) → sóng chấn động quanh người: dame vùng + hất văng + rung màn hình
// Dưới chân luôn có vòng equalizer nhảy theo nhịp. Đòn trúng cả quân triệu hồi có máu. Không có đòn đánh thường nào khác.
// 🔇 NHẠC: mọi bản nhạc Azel nằm trong _azAllAudio — stopAllBattleMusic tắt hết; tạm dừng / ra menu / Azel chết / hết trận thì
//    máy canh _azGuard (4 lần/giây) cũng ép dừng, và _azOff chặn không cho tự bật lại.
const AZ_N=416, AZ_FPS=12.5, AZ_LEN=33.29, AZ_FR_K=2.28, AZ_RATE=1.15;   // khung rộng (tay vươn xa, đầu ở giữa) → phóng phần HÌNH cho người cao bằng avatar cũ
const AZ_BEATS=[[0.023,0],[1.405,0],[2.171,0],[2.821,0],[3.425,0],[4.052,0],[4.574,0],[5.143,0],[5.631,0],[6.118,0],[6.56,0],[7.001,0],[7.43,0],[7.837,0],[8.208,0],[8.58,0],[8.905,0],[9.253,0],[9.567,0],[9.868,0],[10.159,0],[10.414,0],[10.704,0],[10.971,0],[11.227,0],[11.471,0],[11.703,0],[11.923,0],[12.156,0],[12.365,0],[12.585,0],[12.806,0],[13.026,0],[13.282,0],[13.595,0],[13.92,0],[14.257,1],[14.78,0],[15.209,0],[15.627,0],[16.045,0],[16.451,0],[16.672,0],[17.775,0],[18.17,1],[18.379,0],[19.052,0],[19.482,0],[19.876,0],[20.097,0],[20.759,0],[21.2,0],[21.537,0],[21.966,1],[22.396,0],[22.825,0],[23.255,1],[23.533,0],[24.114,1],[24.543,1],[24.973,1],[25.24,0],[25.832,1],[26.25,1],[26.691,1],[26.958,0],[27.597,0],[28.073,0],[28.619,0],[28.979,0],[29.338,0],[29.687,1],[30.116,0],[30.534,1],[30.975,1],[31.393,1],[31.835,0],[32.253,1],[32.682,0],[33.112,1]];
// ✋ đếm ngón tay — dò từng khung clip: [giây trong clip lúc ngón mới giơ lên, số ngón, lượt]
const AZ_COUNT=[[16.40,1,0],[16.64,2,0],[16.88,3,0],[17.20,4,0],[17.28,5,0],[18.16,1,1],[18.32,2,1],[18.64,3,1],[18.92,4,1],[18.96,5,1],[19.80,1,2],[20.04,2,2],[20.32,3,2],[20.60,4,2],[20.64,5,2]];
const AZ_COUNT_WIN=[[16.3,17.5],[18.05,19.05],[19.7,20.75]];   // đang đếm thì nhịp thường nhường cho con số
const AZ_HAND=[[-0.33,-0.30],[0.20,-0.22],[-0.36,-0.07]];       // vị trí bàn tay đếm của từng lượt (tỉ lệ theo khung hình, chưa lật)
const AZ_V=Array.from({length:AZ_N},(_,n)=>{ const im=new Image(); im._noMask=true; im._azv=true; im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.src='assets/img/azel/AZ_V_'+String(n+1).padStart(3,'0')+'.webp'; return im; });
const AZ_HIT=14, AZ_DROP=32, AZ_DROP_R=150, AZ_SPD=8.5;
const AZ_VS_BX=0.6;   // ≈ −4.4 dB
let azFx=[];
const _azAllAudio=new Set();
let _azId=0;
function _azReset(){ azFx=[]; _azId=0; }
// vị trí đang phát của clip (giây) — theo tiếng nếu đang phát, không thì theo đồng hồ game
function _azClipT(f){ const a=f._azAudio; return (a && a!=='fail' && (!a.paused || a._mwHush)) ? (a.currentTime||0)%AZ_LEN : ((tick-(f._azT0||0))/60*AZ_RATE)%AZ_LEN; }
function _azFrame(f){ if(_bxsDung(f)) return 48;   // 🥊 bị SMASH: khung lộ mặt, há mồm hoảng (khung khác hay giơ tay che kín mặt)
  return Math.floor(_azClipT(f)*AZ_FPS)%AZ_N; }
function _azStartAudio(f){ if(f._azAudio || f._azOff) return; f._azT0=tick; const a=AUDIO_SAMPLES['azel_beat']?.cloneNode(); if(!a){ f._azAudio='fail'; return; }
  SND_MUSIC_BOOST.azel_beat=fighters.some(o=>o.type==='boxingcat')?AZ_VS_BX:1;   // 🎚️ (anh 24/12) đấu Boxing Cat: nhạc Azel hạ cho cân với nhạc Boxing
  a.loop=true; a.volume=0.9; a.playbackRate=AZ_RATE; _registerBgMusic(a,0.9); _mixRoute(a); a._azOwner=f; _azAllAudio.add(a); a.play().catch(()=>{}); f._azAudio=a; f._azBi=0; f._azCi=0; f._azLast=0; }
function _azStop(f){ const a=f._azAudio; if(a && a!=='fail'){ _azAllAudio.delete(a); _stopLoopAudio(a); } f._azAudio=null; f._azOff=true; }
function _azStopAll(){ for(const f of fighters) if(f._azAudio) _azStop(f); for(const a of _azAllAudio) _stopLoopAudio(a); _azAllAudio.clear(); }
// 🐕 máy canh: nhạc Azel chỉ được kêu khi trận đang chạy, không tạm dừng, chủ còn sống trong trận
function _azGuard(){ for(const a of _azAllAudio){ if(a.paused) continue; const f=a._azOwner;
  if(isPaused || !animId || !f || f.dead || f._azOff || !fighters.includes(f) || f._azAudio!==a){ try{ a.pause(); }catch(e){} if(!f || f._azAudio!==a || f.dead || !fighters.includes(f)){ _azAllAudio.delete(a); _stopLoopAudio(a); } } } }
setInterval(_azGuard,250);
function _azTick(f){
  if(f._introLock>0) return;
  _azStartAudio(f);
  const a=f._azAudio; if(a && a!=='fail' && a.paused && !isPaused && !a._mwHush) a.play().catch(()=>{});   // vừa bị máy canh dừng lúc chuyển cảnh → trận chạy tiếp thì phát tiếp
  const ct=_azClipT(f);
  if(ct+0.05<(f._azLast||0)){ f._azBi=0; f._azCi=0; }   // clip vừa lặp lại từ đầu
  f._azLast=ct;
  const cc=f._isHardCC();
  while((f._azBi||0)<AZ_BEATS.length && AZ_BEATS[f._azBi][0]<=ct){ const b=AZ_BEATS[f._azBi++]; if(ct-b[0]<0.3 && !cc && (b[1] || !AZ_COUNT_WIN.some(w=>b[0]>=w[0]&&b[0]<=w[1]))) _azAttack(f,b[0],b[1]); }
  while((f._azCi||0)<AZ_COUNT.length && AZ_COUNT[f._azCi][0]<=ct){ const c=AZ_COUNT[f._azCi++]; if(ct-c[0]<0.3 && !cc) _azCountShot(f,c[1],c[2]); }
}
function _azFoes(f){ return [...fighters.filter(o=>!o.dead && o.team!==f.team), ..._summonFoes(f.team)]; }
function _azTarget(f){ let b=null, bd=1e9; for(const u of _azFoes(f)){ const d=Math.hypot(u.x-f.x,u.y-f.y); if(d<bd){ bd=d; b=u; } } return b; }   // 🎯 con GẦN NHẤT — cả quân triệu hồi (anh dặn 10/11)
function _azHit(u,dmg,f){ if(fighters.includes(u)) u.takeDamage(dmg,f); else _summonTakeDamage(u,dmg,f); }
function _azAttack(f,bt,strong){
  if(strong){   // 🔊 bass drop: sóng chấn động quanh người
    azFx.push({k:'drop',x:f.x,y:f.y,t:0,T:34,R:AZ_DROP_R,seed:Math.random()*9,owner:f}); addShake(9,12);
    for(const u of _azFoes(f)){ const d=Math.hypot(u.x-f.x,u.y-f.y); if(d>AZ_DROP_R+(u.size||20)) continue; _azHit(u,AZ_DROP,f);
      if(!u.dead && fighters.includes(u)){ const a=Math.atan2(u.y-f.y,u.x-f.x); u.vx=(u.vx||0)+Math.cos(a)*9; u.vy=(u.vy||0)+Math.sin(a)*9; } }
    floatTexts.push({x:f.x,y:f.y-f.size-28,text:'WUB!',color:'#e040fb',life:40,big:true}); return; }
  const e=_azTarget(f); if(!e) return;
  const a=Math.atan2(e.y-f.y,e.x-f.x), kind=bt<21?'chop':'wub';
  azFx.push({k:kind,id:++_azId,x:f.x+Math.cos(a)*f.size*0.7,y:f.y-f.size*0.15+Math.sin(a)*f.size*0.7,a,t:0,T:75,team:f.team,owner:f,hit:new Set(),r:kind==='wub'?22:16,tr:[],flip:Math.random()<0.5?-1:1});
}
// ✋ con số bật ra từ đúng bàn tay đang giơ ngón rồi bay tới địch
function _azCountShot(f,n,round){
  const e=_azTarget(f); const S=f._lastSprite, fl=S?S.fl:false, dw=S?S.dw:f.size*2*AZ_FR_K, dh=S?S.dh:dw/2.37;
  const hp=AZ_HAND[round], hx=f.x+(fl?-hp[0]:hp[0])*dw, hy=f.y+hp[1]*dh;
  azFx.push({k:'pop',x:hx,y:hy,t:0,T:16,n,owner:f});
  const a=e?Math.atan2(e.y-hy,e.x-hx):(fl?Math.PI:0);
  azFx.push({k:'count',id:++_azId,x:hx,y:hy,a,t:0,T:80,team:f.team,owner:f,n,hit:new Set(),r:16+n*1.5,tr:[]});
}
// mỗi tick: đạn bay + trúng (gọi từ vòng tick chính) · Azel chết thì tắt nhạc
function _azWorldTick(){
  for(const f of fighters) if(f.type==='azel' && f.dead && f._azAudio) _azStop(f);
  for(let i=azFx.length-1;i>=0;i--){ const e=azFx[i]; e.t++; if(e.t>=e.T || (e.owner && (e.owner.dead || e.owner._mwErased))){ azFx.splice(i,1); continue; }   // Azel chết / bị xoá → đạn đang bay tan theo
    if(e.k==='drop' || e.k==='pop' || e.k==='hit') continue;
    if(e.tr){ e.tr.unshift(e.x,e.y); if(e.tr.length>32) e.tr.length=32; }   // 16 điểm đuôi cho dải neon
    const sp=e.k==='wub'?AZ_SPD*0.8:e.k==='count'?(e.t<6?1.5:AZ_SPD*1.05):AZ_SPD; e.x+=Math.cos(e.a)*sp; e.y+=Math.sin(e.a)*sp; if(e.k==='wub') e.r=Math.min(40,e.r+0.5);
    if(e.x<-40||e.x>W+40||e.y<-40||e.y>H+40){ azFx.splice(i,1); continue; }
    const f=e.owner; if(!f) continue;
    for(const u of _azFoes(f)){ if(e.hit.has(u)) continue; if(Math.hypot(u.x-e.x,u.y-e.y)<(u.size||20)+e.r){ e.hit.add(u); _azHit(u,AZ_HIT,f);
        azFx.push({k:'hit',id:++_azId,x:e.x,y:e.y,t:0,T:14,c:e.k==='wub'?'224,64,251':e.k==='count'?'255,213,79':'128,222,234',a:e.a});
        if(e.k!=='wub'){ azFx.splice(i,1); break; } } } }
}
// ---------- vẽ ----------
function _azGlowStroke(path,cols){ for(const [w,c] of cols){ ctx.lineWidth=w; ctx.strokeStyle=c; path(); ctx.stroke(); } }
// lưỡi sóng hình trăng khuyết: viền ngoài bán kính R, viền trong lệch ra sau → mũi nhọn 2 đầu
function _azCrescent(R,span){ ctx.beginPath(); ctx.arc(0,0,R,-span,span); ctx.arc(-R*0.42,0,R*0.82,span*0.92,-span*0.92,true); ctx.closePath(); }
// 🎚️ vòng equalizer dưới chân — cột nhảy theo nhịp (đỉnh ngay lúc trúng nhịp rồi tụt dần), nhịp mạnh vọt cao + đổi màu nóng
function _azEqRing(f){
  const ct=_azClipT(f); let bi=(f._azBi||1)-1; if(bi<0) bi=0; const b=AZ_BEATS[bi]; const dt=Math.max(0,ct-b[0]);
  const env=Math.exp(-dt*(b[1]?5:8))*(b[1]?1.6:1), N=36, rx=f.size*1.45, ry=rx*0.38, cx=f.x, cy=f.y+f.size*0.82;
  ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
  const g=ctx.createRadialGradient(cx,cy,0,cx,cy,rx*1.2); g.addColorStop(0,`rgba(224,64,251,${0.10+0.22*env})`); g.addColorStop(1,'rgba(64,196,255,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(cx,cy,rx*1.2,ry*1.2,0,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle=`rgba(128,222,234,${0.35+0.4*env})`; ctx.lineWidth=1.5; ctx.beginPath(); ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2); ctx.stroke();
  for(let i=0;i<N;i++){ const th=i/N*Math.PI*2, c=Math.cos(th), s=Math.sin(th);
    const rnd=0.45+0.55*Math.abs(Math.sin(i*2.37+bi*1.71)), h=(4+20*env*rnd)*(s<0?0.8:1);
    const x0=cx+c*rx, y0=cy+s*ry, x1=cx+c*(rx+h), y1=cy+s*(ry+h*0.38)-h*0.55;
    const hot=b[1] && env>0.5, col=hot?`255,${120+((i*37)%100)},90`:(i%2?'224,64,251':'64,196,255');
    ctx.strokeStyle=`rgba(${col},0.25)`; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.stroke();
    ctx.strokeStyle=`rgba(${col},0.9)`; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.stroke(); }
  ctx.restore();
}
function _azDrawUnder(){
  for(const f of fighters) if(f.type==='azel' && !f.dead && !f._mwErased && (f._azAudio||f._azT0!==undefined)) _azEqRing(f);
  for(const e of azFx){ if(e.k!=='drop' || (e.owner && (e.owner.dead || e.owner._mwErased))) continue; const u=e.t/e.T, ease=1-Math.pow(1-u,3), R=e.R*(0.2+0.9*ease), fa=1-u;
    ctx.save(); ctx.globalCompositeOperation='lighter';
    const g=ctx.createRadialGradient(e.x,e.y,R*0.45,e.x,e.y,R); g.addColorStop(0,'rgba(224,64,251,0)'); g.addColorStop(0.8,`rgba(224,64,251,${0.32*fa})`); g.addColorStop(0.96,`rgba(255,255,255,${0.5*fa})`); g.addColorStop(1,'rgba(128,222,234,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(e.x,e.y,R,R*0.55,0,0,Math.PI*2); ctx.fill();
    // viền tách màu kiểu chromatic (tím lệch trái, xanh lệch phải)
    for(const [dx,c] of [[-3,'224,64,251'],[3,'64,196,255'],[0,'255,255,255']]){ ctx.strokeStyle=`rgba(${c},${(dx?0.8:0.9)*fa})`; ctx.lineWidth=dx?4*fa+1:2*fa+0.5; ctx.beginPath(); ctx.ellipse(e.x+dx,e.y,R,R*0.55,0,0,Math.PI*2); ctx.stroke(); }
    ctx.strokeStyle=`rgba(128,222,234,${0.5*fa})`; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(e.x,e.y,R*0.7,R*0.385,0,0,Math.PI*2); ctx.stroke();
    // tia equalizer bắn ra theo vòng sóng
    ctx.lineCap='round'; for(let i=0;i<24;i++){ const th=i/24*Math.PI*2+e.seed, L=(10+22*Math.abs(Math.sin(i*1.9+e.seed)))*fa, c=Math.cos(th), s=Math.sin(th)*0.55;
      ctx.strokeStyle=`rgba(${i%2?'224,64,251':'255,255,255'},${0.8*fa})`; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(e.x+c*R,e.y+s*R); ctx.lineTo(e.x+c*(R+L),e.y+s*(R+L)); ctx.stroke(); }
    ctx.restore(); }
}
// 🎛️ vẽ TRÊN meme: lưỡi sóng neon · con số đếm · sóng WUB · tia trúng đòn
// ✨ 31/10 anh: "trông đơn giản quá, cần DOPE hơn — giờ chỉ quay video nên không sợ nặng" → nâng cấp bằng bộ tao-vfx:
//    dải đuôi neon liền (ribbon) · tách màu RGB · glow · thanh equalizer nhảy theo nhịp · sét lách tách (VfxGL.boltSet)
//    · sóng âm BÓP MÉO không gian quanh WUB + bass drop (VfxGL.fx.shockwave) · tia lửa băm theo id (KHÔNG Math.random → video khớp lúc chạy thử)
const _azH=(e,k)=>_skH((e.id||0)*7.13+k*3.71);
const _azBolt=(x,y,a,len,w,seed,rgb)=>{ if(window.VfxGL && VfxGL.boltSet) VfxGL.boltSet(ctx,x,y,a,len,w,seed,{core:'#ffffff',rim:`rgb(${rgb})`,glow:`rgba(${rgb},0.35)`}); };
// 🌀 bóp méo không gian quanh 1 điểm (crop canvas → shockwave shader → dán lại, mép mờ dần) — kiểu _floorFxRipple
function _azWarp(x,y,R,ringR,amp){ if(!window.VfxGL || !VfxGL.fx || (typeof bxDeath!=='undefined' && bxDeath && bxDeath.s)) return;   // SMASH của Boxing phóng máy 1→3 lần: vùng méo đổi cỡ từng khung, ngốn ~450 MB card đồ hoạ / khung (24/12)
  const cv=ctx.canvas, T=ctx.getTransform(), sc=Math.hypot(T.a,T.b)||1, p=T.transformPoint(new DOMPoint(x,y)), RR=Math.round(R*sc);
  const x0=Math.max(0,Math.round(p.x-RR)), y0=Math.max(0,Math.round(p.y-RR)), w=Math.min(cv.width-x0,RR*2), h=Math.min(cv.height-y0,RR*2); if(w<8||h<8) return;
  const c=_azWarp.tmp||(_azWarp.tmp=document.createElement('canvas')); c.width=w; c.height=h; const g=c.getContext('2d'); g.drawImage(cv,x0,y0,w,h,0,0,w,h);
  const sp=RR*2.2, o=VfxGL.fx.shockwave(c,{x:p.x-x0,y:p.y-y0,time:ringR*sc/sp,speed:sp,amplitude:amp*sc,wavelength:RR*0.5,brightness:1.08}); if(!o) return; g.clearRect(0,0,w,h); g.drawImage(o,0,0);
  const gr=g.createRadialGradient(p.x-x0,p.y-y0,RR*0.6,p.x-x0,p.y-y0,RR); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.globalCompositeOperation='destination-in'; g.fillStyle=gr; g.fillRect(0,0,w,h); g.globalCompositeOperation='source-over';
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(c,x0,y0); ctx.restore(); }
// 🎀 dải đuôi neon liền theo đường bay (thon dần về đuôi) — tr = [x,y,…] mới nhất trước
function _azRibbon(tr,w0,stops){ const n=tr.length>>1; if(n<3) return; const L=[],R=[];
  for(let i=0;i<n;i++){ const a=Math.max(0,i-1), b=Math.min(n-1,i+1), dx=tr[a*2]-tr[b*2], dy=tr[a*2+1]-tr[b*2+1], d=Math.hypot(dx,dy)||1, nx=-dy/d, ny=dx/d, w=w0*Math.pow(1-i/n,0.8);
    L.push([tr[i*2]+nx*w,tr[i*2+1]+ny*w]); R.push([tr[i*2]-nx*w,tr[i*2+1]-ny*w]); }
  const g=ctx.createLinearGradient(tr[0],tr[1],tr[(n-1)*2],tr[(n-1)*2+1]); for(const [s,c] of stops) g.addColorStop(s,c);
  ctx.fillStyle=g; ctx.beginPath(); L.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); for(let i=R.length-1;i>=0;i--) ctx.lineTo(R[i][0],R[i][1]); ctx.closePath(); ctx.fill(); }
// ✨ tia lửa văng ra dọc đường bay: hạt thứ j sinh ở điểm đuôi j, bay ra theo hướng băm → vị trí tính thẳng từ tuổi (không cần lưu hạt)
function _azSparks(e,fade,cols){ const n=e.tr.length>>1; ctx.lineCap='round';
  for(let j=2;j<n;j+=2){ const b=e.t-j, a=e.a+Math.PI+(_azH(e,b)-0.5)*2.6, sp=1.2+2.4*_azH(e,b+50), d=sp*j, fa=(1-j/n)*fade;   // b = khung sinh ra hạt
    const x=e.tr[j*2]+Math.cos(a)*d, y=e.tr[j*2+1]+Math.sin(a)*d, L=3+sp*2.2; ctx.strokeStyle=`rgba(${cols[((b%cols.length)+cols.length)%cols.length]},${0.9*fa})`; ctx.lineWidth=1.6;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-Math.cos(a)*L,y-Math.sin(a)*L); ctx.stroke(); } }
function _azDrawOver(){
  for(const e of azFx){ if(e.owner && (e.owner.dead || e.owner._mwErased)) continue;   // chủ chết / bị xoá (kể cả lúc thời gian đang dừng) → không vẽ
    const fade=Math.max(0,Math.min(1,(e.T-e.t)/10));
    if(e.k==='chop'){ ctx.save(); ctx.globalCompositeOperation='lighter';
      _azRibbon(e.tr,24,[[0,`rgba(255,255,255,${0.7*fade})`],[0.2,`rgba(128,222,234,${0.55*fade})`],[0.65,`rgba(224,64,251,${0.32*fade})`],[1,'rgba(224,64,251,0)']]);
      _azSparks(e,fade,['128,222,234','224,64,251','255,255,255']);
      ctx.translate(e.x,e.y); ctx.rotate(e.a); ctx.scale(1,e.flip); const pulse=1+0.1*Math.sin(e.t*0.9); ctx.scale(pulse,pulse);
      // 3 lớp tách màu: tím lệch sau · xanh lệch trước · lõi trắng — mỗi lớp có glow
      ctx.shadowBlur=20; ctx.shadowColor='rgba(224,64,251,0.95)'; ctx.fillStyle=`rgba(224,64,251,${0.75*fade})`; ctx.save(); ctx.translate(-6,-2); _azCrescent(31,1.2); ctx.fill(); ctx.restore();
      ctx.shadowColor='rgba(64,196,255,0.95)'; ctx.fillStyle=`rgba(64,196,255,${0.75*fade})`; ctx.save(); ctx.translate(4,2); _azCrescent(31,1.2); ctx.fill(); ctx.restore();
      ctx.shadowBlur=12; ctx.shadowColor='#ffffff'; const lg=ctx.createLinearGradient(-22,0,30,0); lg.addColorStop(0,'rgba(128,222,234,0)'); lg.addColorStop(0.55,`rgba(200,245,255,${0.95*fade})`); lg.addColorStop(1,`rgba(255,255,255,${fade})`);
      ctx.fillStyle=lg; _azCrescent(28,1.15); ctx.fill(); ctx.shadowBlur=0;
      // thanh equalizer mọc dọc sống lưỡi, nhảy theo nhịp
      ctx.lineCap='round'; for(let i=0;i<11;i++){ const th=-1.0+i*0.2, h=3+11*Math.abs(Math.sin(e.t*0.55+i*1.3)), r0=29;
        ctx.strokeStyle=`rgba(${i%2?'255,255,255':'128,222,234'},${0.85*fade})`; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(Math.cos(th)*r0,Math.sin(th)*r0); ctx.lineTo(Math.cos(th)*(r0+h),Math.sin(th)*(r0+h)); ctx.stroke(); }
      // sét nhỏ lách tách ở 2 mũi lưỡi (đổi hình mỗi 3 khung → giật kiểu anime)
      for(const sg of [-1,1]) _azBolt(Math.cos(1.15)*28,sg*Math.sin(1.15)*28,Math.PI+sg*0.5,14+6*_azH(e,e.t>>2),1.6,(e.id||0)*13+(e.t>>2)+sg*5,'64,196,255');
      ctx.restore(); }
    else if(e.k==='count'){ const pop=e.t<6 ? 0.4+e.t/6*1.2 : Math.max(1,1.6-(e.t-6)*0.06), str=String(e.n);
      ctx.save(); ctx.globalCompositeOperation='lighter';
      _azRibbon(e.tr,e.r*0.85,[[0,`rgba(255,240,180,${0.6*fade})`],[0.3,`rgba(255,180,40,${0.45*fade})`],[0.75,`rgba(224,64,251,${0.25*fade})`],[1,'rgba(224,64,251,0)']]);
      _azSparks(e,fade,['255,213,79','255,255,255','224,64,251']);
      ctx.translate(e.x,e.y);
      // vòng equalizer xoay quanh con số (cột nhảy theo nhịp)
      const N=30, R0=e.r+7; ctx.lineCap='round';
      for(let i=0;i<N;i++){ const th=i/N*Math.PI*2+e.t*0.07, h=3+12*Math.abs(Math.sin(e.t*0.5+i*0.9)), col=i%3===0?'224,64,251':i%3===1?'255,213,79':'64,196,255';
        ctx.strokeStyle=`rgba(${col},${0.85*fade})`; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(Math.cos(th)*R0,Math.sin(th)*R0); ctx.lineTo(Math.cos(th)*(R0+h),Math.sin(th)*(R0+h)); ctx.stroke(); }
      const rg=ctx.createRadialGradient(0,0,0,0,0,e.r+10); rg.addColorStop(0,`rgba(255,240,180,${0.6*fade})`); rg.addColorStop(0.6,`rgba(255,160,40,${0.25*fade})`); rg.addColorStop(1,'rgba(255,160,40,0)'); ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(0,0,e.r+10,0,Math.PI*2); ctx.fill();
      ctx.restore();
      // chữ số: crôm vàng + viền neon + glow · glitch tách màu giật nhẹ mỗi 5 khung
      ctx.save(); ctx.translate(e.x,e.y); ctx.rotate(Math.sin(e.t*0.3)*0.2); ctx.scale(pop,pop);
      ctx.font='900 36px "Arial Black",Impact,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
      const gx=2+4*_azH(e,(e.t/5)|0); ctx.globalCompositeOperation='lighter';
      ctx.fillStyle=`rgba(224,64,251,${0.8*fade})`; ctx.fillText(str,-gx,1); ctx.fillStyle=`rgba(64,196,255,${0.8*fade})`; ctx.fillText(str,gx,1);
      ctx.globalCompositeOperation='source-over'; ctx.shadowBlur=16; ctx.shadowColor='rgba(255,179,0,0.95)';
      ctx.lineWidth=6; ctx.strokeStyle=`rgba(40,8,60,${fade})`; ctx.strokeText(str,0,1); ctx.shadowBlur=0;
      const dg=ctx.createLinearGradient(0,-16,0,16); dg.addColorStop(0,`rgba(255,255,255,${fade})`); dg.addColorStop(0.45,`rgba(255,226,120,${fade})`); dg.addColorStop(0.5,`rgba(255,170,30,${fade})`); dg.addColorStop(1,`rgba(255,110,20,${fade})`);
      ctx.fillStyle=dg; ctx.fillText(str,0,1); ctx.restore(); }
    else if(e.k==='pop'){ const u=e.t/e.T, fa=1-u; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.translate(e.x,e.y);
      ctx.shadowBlur=14; ctx.shadowColor='rgba(255,213,79,0.9)'; ctx.strokeStyle=`rgba(255,213,79,${0.95*fa})`; ctx.lineWidth=3.5*fa+0.5; ctx.beginPath(); ctx.arc(0,0,6+30*u,0,Math.PI*2); ctx.stroke(); ctx.shadowBlur=0;
      ctx.lineCap='round'; for(let i=0;i<10;i++){ const th=i/10*Math.PI*2+0.4, r0=8+16*u, r1=r0+12*fa; ctx.strokeStyle=`rgba(${i%2?'255,255,255':'224,64,251'},${fa})`; ctx.lineWidth=2.6;
        ctx.beginPath(); ctx.moveTo(Math.cos(th)*r0,Math.sin(th)*r0); ctx.lineTo(Math.cos(th)*r1,Math.sin(th)*r1); ctx.stroke(); }
      ctx.restore(); }
    else if(e.k==='hit'){ const u=e.t/e.T, fa=1-u; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.translate(e.x,e.y);
      const hg=ctx.createRadialGradient(0,0,0,0,0,34); hg.addColorStop(0,`rgba(255,255,255,${0.9*fa})`); hg.addColorStop(0.35,`rgba(${e.c},${0.65*fa})`); hg.addColorStop(1,`rgba(${e.c},0)`);
      ctx.fillStyle=hg; ctx.beginPath(); ctx.arc(0,0,34,0,Math.PI*2); ctx.fill();
      // loé sáng 4 cánh (lens flare) xoay theo hướng đòn
      ctx.save(); ctx.rotate(e.a); for(const [sx,sy] of [[1,0.07],[0.07,1]]){ const L=(46+20*u)*fa; ctx.fillStyle=`rgba(255,255,255,${0.85*fa})`; ctx.beginPath(); ctx.ellipse(0,0,L*sx+1,L*sy+1,0,0,Math.PI*2); ctx.fill(); } ctx.restore();
      // vòng tách màu nở ra
      for(const [dx,c] of [[-3,'224,64,251'],[3,'64,196,255'],[0,'255,255,255']]){ ctx.strokeStyle=`rgba(${c},${0.8*fa})`; ctx.lineWidth=dx?3:1.5; ctx.beginPath(); ctx.arc(dx,0,8+30*u,0,Math.PI*2); ctx.stroke(); }
      // 2 tia sét CHÉO từ chỗ trúng, ngược về phía người bắn (kiểu anh đã duyệt), sống ~0.15s
      if(e.t<9) for(const sg of [-1,1]) _azBolt(0,0,e.a+Math.PI+sg*0.6,26+14*u,2.2,(e.id||0)*17+(e.t>>2)+sg*3,e.c);
      ctx.lineCap='round'; for(let i=0;i<8;i++){ const th=e.a+(i-3.5)*0.42, L=12+26*u; ctx.strokeStyle=`rgba(${i%2?'255,255,255':e.c},${fa})`; ctx.lineWidth=2.6*fa+0.5;
        ctx.beginPath(); ctx.moveTo(Math.cos(th)*L*0.4,Math.sin(th)*L*0.4); ctx.lineTo(Math.cos(th)*L,Math.sin(th)*L); ctx.stroke(); }
      ctx.restore(); }
    else if(e.k==='wub'){
      _azWarp(e.x,e.y,e.r*2.8,e.r*(1.1+0.7*((e.t%14)/14)),4+e.r*0.18);   // 🌀 không gian quanh sóng âm GỢN MÉO (thấy rõ nền + meme sau nó bị bóp)
      ctx.save(); ctx.globalCompositeOperation='lighter';
      _azRibbon(e.tr,e.r*0.75,[[0,`rgba(255,200,255,${0.5*fade})`],[0.35,`rgba(224,64,251,${0.35*fade})`],[0.8,`rgba(64,196,255,${0.2*fade})`],[1,'rgba(64,196,255,0)']]);
      ctx.translate(e.x,e.y); ctx.rotate(e.a);
      // dạng sóng âm phía sau: 2 dải sin lệch pha + cột equalizer dọc theo sóng
      ctx.lineCap='round';
      for(const [ph,col] of [[0,'224,64,251'],[Math.PI,'64,196,255']]){ ctx.beginPath(); for(let x=0;x<=90;x+=3){ const tp=1-x/90, y=Math.sin(x*0.3-e.t*0.75+ph)*e.r*0.6*tp; x?ctx.lineTo(-x,y):ctx.moveTo(-x,y); }
        ctx.shadowBlur=10; ctx.shadowColor=`rgba(${col},1)`; ctx.strokeStyle=`rgba(${col},${0.5*fade})`; ctx.lineWidth=7; ctx.stroke(); ctx.shadowBlur=0; ctx.strokeStyle=`rgba(255,255,255,${0.9*fade})`; ctx.lineWidth=1.8; ctx.stroke(); }
      for(let x=8;x<=80;x+=8){ const h=(3+e.r*0.55*Math.abs(Math.sin(e.t*0.6+x*0.21)))*(1-x/90); ctx.strokeStyle=`rgba(255,255,255,${0.55*fade})`; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(-x,-h); ctx.lineTo(-x,h); ctx.stroke(); }
      // nón loa: các vòng cung dày đồng tâm, tách màu, nhấp nhô theo nhịp
      for(let k=0;k<5;k++){ const rr=e.r*(0.4+0.22*k)*(1+0.08*Math.sin(e.t*0.9+k));
        for(const [dx,c,lw] of [[-3,'224,64,251',8-k],[3,'64,196,255',8-k],[0,'255,255,255',1.8]]){ ctx.strokeStyle=`rgba(${c},${(dx?0.5-0.07*k:0.95-0.15*k)*fade})`; ctx.lineWidth=lw; ctx.beginPath(); ctx.arc(-rr*0.6+dx,0,rr,-1.0,1.0); ctx.stroke(); } }
      ctx.restore();
      // chữ WUB: to, giật theo nhịp, tách màu RGB
      ctx.save(); const ty=e.y-e.r-10, jit=Math.sin(e.t*1.3)*2, sc=1+0.18*Math.abs(Math.sin(e.t*0.45)); ctx.translate(e.x,ty); ctx.scale(sc,sc);
      ctx.font='900 20px "Arial Black",Impact,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.globalCompositeOperation='lighter'; ctx.fillStyle=`rgba(224,64,251,${0.9*fade})`; ctx.fillText('WUB',-3+jit,0); ctx.fillStyle=`rgba(64,196,255,${0.9*fade})`; ctx.fillText('WUB',3-jit,0);
      ctx.globalCompositeOperation='source-over'; ctx.shadowBlur=12; ctx.shadowColor='rgba(224,64,251,1)'; ctx.lineWidth=4; ctx.strokeStyle=`rgba(30,6,50,${fade})`; ctx.strokeText('WUB',0,0); ctx.shadowBlur=0;
      ctx.fillStyle=`rgba(255,255,255,${fade})`; ctx.fillText('WUB',0,0); ctx.restore(); }
    else if(e.k==='drop'){ const u=e.t/e.T, ease=1-Math.pow(1-u,3);
      if(u<0.75) _azWarp(e.x,e.y,e.R*1.35,e.R*(0.2+0.9*ease),16*(1-u));   // 🌀 bass drop: cả vùng quanh Azel bị sóng bóp méo dội ra
      if(e.t<10){ ctx.save(); ctx.globalCompositeOperation='lighter'; const fa=1-e.t/10;
        const fg=ctx.createRadialGradient(e.x,e.y,0,e.x,e.y,e.R*0.6); fg.addColorStop(0,`rgba(255,255,255,${0.55*fa})`); fg.addColorStop(0.5,`rgba(224,64,251,${0.3*fa})`); fg.addColorStop(1,'rgba(224,64,251,0)');
        ctx.fillStyle=fg; ctx.beginPath(); ctx.ellipse(e.x,e.y,e.R*0.6,e.R*0.38,0,0,Math.PI*2); ctx.fill();
        ctx.fillStyle=`rgba(255,255,255,${0.5*fa})`; ctx.fillRect(e.x-2*fa-1,e.y-90*fa,4*fa+2,90*fa); ctx.restore(); } } }
}
