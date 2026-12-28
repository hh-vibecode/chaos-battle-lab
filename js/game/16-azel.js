
// ==================== 🎧 AZEL — BEATBOX DUBSTEP (nguyên clip YouTube phông xanh) ====================
// Hình = NGUYÊN clip Azel beatbox (416 khung, 12.5 khung/giây, đã tách nền, đã xoá cánh cửa gỗ) · tiếng = NGUYÊN giai điệu beatbox dubstep của clip.
// Cả nhạc lẫn hình chạy nhanh ×AZ_RATE (1.15). Khung hình chọn theo ĐÚNG vị trí đang phát của tiếng → động tác tay khớp nhịp tuyệt đối.
// ⚔️ (anh 28/12 "bắn ra các đòn attack kiểu nhát chém lớn, để sau thành ref của mấy game bullet hell") Mỗi NHỊP của bài (80 nhịp dò sẵn — AZ_BEATS [giây trong clip, mạnh?]) = 1 ĐỘI HÌNH NHÁT CHÉM (_azAttack):
//   0–5s 1 lưỡi KHỔNG LỒ nhắm địch · 5–10s 2 lưỡi bắt CHÉO chữ X · 10–12s QUẠT 3 lưỡi · 12–14s XOÁY 4 cánh quay dần · 14.5s→ (anh 28/12 tăng dame, trận ngắn lại nên kéo lên sớm, trước là 21s) vạch báo trước rồi CHÉM NGANG CẢ SÂN, sau 27s chém chữ X
//   3 lượt ĐẾM NGÓN TAY 1→5 (AZ_COUNT): giơ mấy ngón = quạt mấy lưỡi · xen giữa các nhát chém ngang
//   nhịp MẠNH (bass) → HOA CHÉM: 1 vòng 10 lưỡi toả ra 8 hướng, vòng sau xoay lệch vòng trước + hất văng + rung
// 1 đội hình chỉ trúng mỗi con 1 lần (dùng chung hit); lưỡi xuyên qua địch, bay hết sân.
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
const AZ_D={chem:20,cat:30}, AZ_BAO=0.42, AZ_CAT_TU=14.5;   // (anh 28/12 "các đòn giống nhau xài chung dame") mọi lưỡi chém bay = chem, nhát ngang cả sân = cat · vạch báo trước nhát chém ngang sân (giây trong clip)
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
  a.loop=true; a.volume=0.9; a.playbackRate=AZ_RATE; _registerBgMusic(a,0.9); _mixRoute(a); a._azOwner=f; _azAllAudio.add(a); a.play().catch(()=>{}); f._azAudio=a; f._azBi=0; f._azCi=0; f._azWi=0; f._azNv=0; f._azLast=0; _azSprs(); }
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
  if(ct+0.05<(f._azLast||0)){ f._azBi=0; f._azCi=0; f._azWi=0; }   // clip vừa lặp lại từ đầu
  f._azLast=ct;
  const cc=f._isHardCC();
  while((f._azBi||0)<AZ_BEATS.length && AZ_BEATS[f._azBi][0]<=ct){ const b=AZ_BEATS[f._azBi++]; if(ct-b[0]<0.3 && !cc && (b[1] || !AZ_COUNT_WIN.some(w=>b[0]>=w[0]&&b[0]<=w[1]))) _azAttack(f,b[0],b[1]); }
  while((f._azWi||0)<AZ_BEATS.length && AZ_BEATS[f._azWi][0]<=ct+AZ_BAO){ const b=AZ_BEATS[f._azWi++]; if(b[0]>AZ_CAT_TU && !b[1] && b[0]>=ct && !cc && !AZ_COUNT_WIN.some(w=>b[0]>=w[0]&&b[0]<=w[1])) _azCatNgang(f,b[0],Math.round((b[0]-ct)/AZ_RATE*_egTps())); }   // 〰️ vạch báo trước, chém đúng nhịp
  while((f._azCi||0)<AZ_COUNT.length && AZ_COUNT[f._azCi][0]<=ct){ const c=AZ_COUNT[f._azCi++]; if(ct-c[0]<0.3 && !cc) _azCountShot(f,c[1],c[2]); }
}
function _azFoes(f){ return [...fighters.filter(o=>!o.dead && o.team!==f.team), ..._summonFoes(f.team)]; }
function _azTarget(f){ let b=null, bd=1e9; for(const u of _azFoes(f)){ const d=Math.hypot(u.x-f.x,u.y-f.y); if(d<bd){ bd=d; b=u; } } return b; }   // 🎯 con GẦN NHẤT — cả quân triệu hồi (anh dặn 10/11)
function _azHit(u,dmg,f){ if(fighters.includes(u)) u.takeDamage(dmg,f); else _summonTakeDamage(u,dmg,f); }
// ⚔️ 1 lưỡi chém: o = {x,y,a hướng bay, R cỡ, sp tốc, c 0 xanh / 1 tím, d dame, hit dùng chung cả đội hình, kb hất}
function _azLuoi(f,o){ azFx.push(Object.assign({k:'luoi',id:++_azId,t:0,T:150,owner:f,team:f.team,flip:_azId%2?1:-1},o)); }
function _azQuat(f,x,y,a,n,ho,o){ const hit=new Set(); for(let i=0;i<n;i++){ const g=a+(i-(n-1)/2)*ho; _azLuoi(f,Object.assign({x:x+Math.cos(g)*f.size*0.5,y:y+Math.sin(g)*f.size*0.5,a:g,hit},o)); } }
function _azAttack(f,bt,strong){ const n=f._azNv=(f._azNv||0)+1, e=_azTarget(f), y0=f.y-f.size*0.1;
  if(strong){   // 🌸 bass drop: hoa chém toả 10 hướng, mỗi vòng xoay lệch vòng trước
    azFx.push({k:'drop',x:f.x,y:f.y,t:0,T:20,R:120,owner:f}); addShake(7,10);
    _azQuat(f,f.x,y0,n*0.31,10,Math.PI/5,{R:50,sp:5.6,c:1,d:AZ_D.chem,kb:9}); return; }
  if(!e || bt>AZ_CAT_TU) return;   // từ 14.5s: chém ngang sân (_azCatNgang) lo
  const a=Math.atan2(e.y-y0,e.x-f.x);
  if(bt<5) _azQuat(f,f.x,y0,a,1,0,{R:104,sp:8.5,c:n%2,d:AZ_D.chem});
  else if(bt<10){ const R=74, k=R*0.95, hit=new Set();   // ✕ 2 lưỡi từ 2 bên bắt chéo ngay chỗ địch
    for(const sg of [-1,1]){ const x=f.x-Math.sin(a)*k*sg, y=y0+Math.cos(a)*k*sg; _azLuoi(f,{x,y,a:Math.atan2(e.y-y,e.x-x),R,sp:8,c:sg>0?1:0,d:AZ_D.chem,hit}); } }
  else if(bt<12.1) _azQuat(f,f.x,y0,a,3,0.5,{R:66,sp:7.6,c:n%2,d:AZ_D.chem});
  else { if(!(bt-(f._azXt||-9)<1)) f._azXa=a; f._azXt=bt; f._azXa+=0.36; _azQuat(f,f.x,y0,f._azXa-0.36,4,Math.PI/2,{R:50,sp:6,c:n%2,d:AZ_D.chem}); }   // 🌀 xoáy 4 cánh
}
// 〰️➖ chém ngang sân: vạch mờ báo trước đường chém (đón đầu địch), đúng nhịp thì chém. bt>27: chém chữ X
function _azCatNgang(f,bt,L){ const e=_azTarget(f); if(!e) return; const n=f._azNv=(f._azNv||0)+1, m=(e.size||20), px=Math.max(m,Math.min(W-m,e.x+(e.vx||0)*L*0.6)), py=Math.max(m,Math.min(H-m,e.y+(e.vy||0)*L*0.6)), hit=new Set(), a0=n*2.4;
  for(let i=0;i<(bt>27?2:1);i++) azFx.push({k:'cat',id:++_azId,x:px,y:py,a:a0+i*1.35,t:0,L,T:L+22,owner:f,team:f.team,hit,c:(n+i)%2,d:AZ_D.cat}); }
// ✋ giơ ngón nào thì quạt bấy nhiêu lưỡi chém + con số nảy lên ở bàn tay
function _azCountShot(f,n,round){
  const e=_azTarget(f); const S=f._lastSprite, fl=S?S.fl:false, dw=S?S.dw:f.size*2*AZ_FR_K, dh=S?S.dh:dw/2.37;
  const hp=AZ_HAND[round], hx=f.x+(fl?-hp[0]:hp[0])*dw, hy=f.y+hp[1]*dh;
  azFx.push({k:'pop',x:hx,y:hy,t:0,T:22,n,owner:f});
  _azQuat(f,f.x,f.y-f.size*0.1,e?Math.atan2(e.y-f.y+f.size*0.1,e.x-f.x):(fl?Math.PI:0),n,0.42,{R:58,sp:7,c:n%2,d:AZ_D.chem});
}
function _azTrung(e,u,f){ e.hit.add(u); _azHit(u,e.d,f); azFx.push({k:'hit',id:++_azId,x:u.x,y:u.y,t:0,T:12,c:e.c,a:e.k==='cat'?e.a:e.a+Math.PI/2+(e.flip>0?0.5:-0.5)});
  if(e.kb && !u.dead && fighters.includes(u)){ u.vx=(u.vx||0)+Math.cos(e.a)*e.kb; u.vy=(u.vy||0)+Math.sin(e.a)*e.kb; } }
// mỗi tick: đạn bay + trúng (gọi từ vòng tick chính) · Azel chết thì tắt nhạc
function _azWorldTick(){
  for(const f of fighters) if(f.type==='azel' && f.dead && f._azAudio) _azStop(f);
  for(let i=azFx.length-1;i>=0;i--){ const e=azFx[i]; e.t++; if(e.t>=e.T || (e.owner && (e.owner.dead || e.owner._mwErased))){ azFx.splice(i,1); continue; }   // Azel chết / bị xoá → đạn đang bay tan theo
    const f=e.owner; if(!f) continue;
    if(e.k==='cat'){ if(e.t!==e.L) continue; if(f._isHardCC()){ azFx.splice(i,1); continue; } addShake(5,7); const c=Math.cos(e.a), s=Math.sin(e.a);
      for(const u of _azFoes(f)) if(!e.hit.has(u) && Math.abs((u.y-e.y)*c-(u.x-e.x)*s)<24+(u.size||20)*0.7) _azTrung(e,u,f);
      continue; }
    if(e.k!=='luoi') continue;
    const c=Math.cos(e.a), s=Math.sin(e.a); e.x+=c*e.sp; e.y+=s*e.sp;
    if(e.x<-e.R||e.x>W+e.R||e.y<-e.R||e.y>H+e.R){ azFx.splice(i,1); continue; }
    for(const u of _azFoes(f)){ if(e.hit.has(u)) continue; const dx=u.x-e.x, dy=u.y-e.y, us=(u.size||20)*0.6, lx=dx*c+dy*s, ly=-dx*s+dy*c;
      if(Math.abs(ly)<e.R*0.85+us && lx>-e.R*0.1-us && lx<e.R*0.65+us) _azTrung(e,u,f); } }
}
// ---------- vẽ ----------
// ⚔️ LƯỠI CHÉM = shader: sống trước sắc như dao, thân kéo sợi theo đường vung, đuôi tơi ra; dựng sẵn 6 khung × 2 màu rồi dán lại (cả trăm lưỡi vẫn nhẹ)
const AZ_LUOI_FS=`uniform vec3 c1,c2; uniform float sd; void main(){ vec2 p=(uv-.5)*2.3, d=p-vec2(-.35,0.); float r=length(d), th=atan(d.y,d.x), s=abs(th)/1.32, q=max(0.,1.-s*s);
  float L=.66*pow(q,.75)+.002, k=(1.-r)/L, n=fbm(vec2(th*1.5+sd*3.1,r*24.+sd*7.)), m=fbm(vec2(th*3.6-sd*5.3,r*58.));
  float fr=smoothstep(1.006,.988,r)*step(s,1.), a=fr*(1.-smoothstep(.30,.98,k+(n-.5)*1.25)), lo=1.-smoothstep(.12,.30,k+(m-.5)*.22);
  vec3 col=mix(c1,c2,smoothstep(.2,.8,k+(n-.5)*.4)); col=mix(col,c2*.35,smoothstep(.52,.62,m)*smoothstep(.25,.6,k)*.8); col=mix(col,vec3(1.),lo);
  float g=exp(-max(0.,r-.985)*17.)*pow(q,.6)*.55*step(.985,r)*step(s,1.); a=clamp(a,0.,1.); gl_FragColor=vec4(col*a+c1*g,a+g*.25); }`;
// ➖ nhát chém ngang sân = shader: vệt dài sợi ngang, mở bung rồi khép lại thành chỉ
const AZ_CAT_FS=`uniform vec3 c1,c2; uniform float u,sd; void main(){ float x=uv.x, y=abs(uv.y-.5)*2., h=pow(sin(3.14159*x),.45)*mix(.92,.03,smoothstep(.08,1.,u))+.001;
  float n=fbm(vec2(x*5.+sd,uv.y*34.)), m=fbm(vec2(x*12.-sd*2.,uv.y*70.)), k=y/h+(n-.5)*.7*(.4+u), a=1.-smoothstep(.72,1.,k), lo=1.-smoothstep(.30,.48,k+(m-.5)*.3);
  vec3 col=mix(mix(c1,c2,smoothstep(.5,1.,k)),vec3(1.),lo); a*=1.-smoothstep(.75,1.,u)*.6; gl_FragColor=vec4(col*a+c1*exp(-y*4.5)*.35*(1.-u)*sin(3.14159*x),a); }`;
const AZ_MAU=[[[.25,.85,1],[.10,.28,.95]],[[1,.32,.92],[.45,.06,.85]]];   // xanh neon · tím hồng
let _azSp=null;
function _azSprs(){ if(_azSp) return _azSp; if(typeof VfxGL==='undefined' || !VfxGL.shader) return null; const S={l:[[],[]],c:[[],[]]};
  const chup=(im)=>{ const cv=document.createElement('canvas'); cv.width=im.width; cv.height=im.height; cv.getContext('2d').drawImage(im,0,0); return cv; };
  for(let c=0;c<2;c++){ const U={c1:AZ_MAU[c][0],c2:AZ_MAU[c][1]};
    for(let i=0;i<6;i++){ const im=VfxGL.shader('az_LUOI',AZ_LUOI_FS,420,420,{...U,sd:i*1.7+c}); if(!im) return null; S.l[c].push(chup(im)); }
    for(let i=0;i<8;i++){ const im=VfxGL.shader('az_CAT',AZ_CAT_FS,900,150,{...U,u:i/7,sd:i*0.6+c}); if(!im) return null; S.c[c].push(chup(im)); } }
  return _azSp=S; }
// ✂️ lúc chém ngang: cả khung hình trượt lệch 2 nửa theo đường chém rồi khép lại
function _azLech(x,y,a,d){ const cv=ctx.canvas, T=ctx.getTransform(), c=Math.cos(a), s=Math.sin(a), D=W+H, sc=Math.hypot(T.a,T.b)||1;
  for(const g of [-1,1]){ ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip(); ctx.beginPath(); ctx.moveTo(x-c*D,y-s*D); ctx.lineTo(x+c*D,y+s*D); ctx.lineTo(x+c*D-s*D*g,y+s*D+c*D*g); ctx.lineTo(x-c*D-s*D*g,y-s*D+c*D*g); ctx.closePath(); ctx.clip();
    ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(cv,(c*T.a+s*T.c)*d*g,(c*T.b+s*T.d)*d*g); ctx.restore(); } }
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
  if(!azFx.length) return; const S=_azSprs(); ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip();   // lưỡi chém + vạch báo nằm DƯỚI chân meme → không che mặt, không che thanh máu
  for(const e of azFx){ if(e.owner && (e.owner.dead || e.owner._mwErased)) continue;
    if(e.k==='luoi'){ if(!S) continue; const im=S.l[e.c][(e.t>>1)%6], k=Math.min(1,0.45+e.t/7), z=2.3*e.R*k;
      ctx.save(); ctx.translate(e.x,e.y); ctx.rotate(e.a); ctx.scale(1,e.flip);
      for(const [b,al] of [[2,0.13],[1,0.28]]) if(e.t>b*3){ ctx.globalAlpha=al; ctx.drawImage(im,-z/2-b*e.sp*3.2,-z/2,z,z); }   // 2 bóng mờ kéo sau
      ctx.globalAlpha=1; ctx.drawImage(im,-z/2,-z/2,z,z); ctx.restore(); }
    else if(e.k==='cat' && e.t<e.L){ const D=W+H, col=e.c?'255,96,236':'84,220,255'; ctx.save(); ctx.translate(e.x,e.y); ctx.rotate(e.a);
      const q=e.t/Math.max(1,e.L), w=24*q; ctx.fillStyle=`rgba(${col},${0.10+0.16*q})`; ctx.fillRect(-D,-w,2*D,2*w); ctx.fillStyle=`rgba(255,255,255,${0.35+0.5*q})`; ctx.fillRect(-D,-0.8,2*D,1.6); ctx.restore(); } }
  ctx.restore();
}
// 🌀 bóp méo không gian quanh 1 điểm (crop canvas → shockwave shader → dán lại, mép mờ dần) — kiểu _floorFxRipple
function _azWarp(x,y,R,ringR,amp){ if(!window.VfxGL || !VfxGL.fx || (typeof bxDeath!=='undefined' && bxDeath && bxDeath.s)) return;   // SMASH của Boxing phóng máy 1→3 lần: vùng méo đổi cỡ từng khung, ngốn ~450 MB card đồ hoạ / khung (24/12)
  const cv=ctx.canvas, T=ctx.getTransform(), sc=Math.hypot(T.a,T.b)||1, p=T.transformPoint(new DOMPoint(x,y)), RR=Math.round(R*sc);
  const x0=Math.max(0,Math.round(p.x-RR)), y0=Math.max(0,Math.round(p.y-RR)), w=Math.min(cv.width-x0,RR*2), h=Math.min(cv.height-y0,RR*2); if(w<8||h<8) return;
  const c=_azWarp.tmp||(_azWarp.tmp=document.createElement('canvas')); c.width=w; c.height=h; const g=c.getContext('2d'); g.drawImage(cv,x0,y0,w,h,0,0,w,h);
  const sp=RR*2.2, o=VfxGL.fx.shockwave(c,{x:p.x-x0,y:p.y-y0,time:ringR*sc/sp,speed:sp,amplitude:amp*sc,wavelength:RR*0.5,brightness:1.08}); if(!o) return; g.clearRect(0,0,w,h); g.drawImage(o,0,0);
  const gr=g.createRadialGradient(p.x-x0,p.y-y0,RR*0.6,p.x-x0,p.y-y0,RR); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.globalCompositeOperation='destination-in'; g.fillStyle=gr; g.fillRect(0,0,w,h); g.globalCompositeOperation='source-over';
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(c,x0,y0); ctx.restore(); }
function _azDrawOver(){ if(!azFx.length) return; const S=_azSprs();
  for(const e of azFx) if(e.k==='cat' && e.t>=e.L && e.t<e.L+9 && !(e.owner && (e.owner.dead || e.owner._mwErased)) && !(typeof bxDeath!=='undefined' && bxDeath && bxDeath.s)){ const q=(e.t-e.L)/9; _azLech(e.x,e.y,e.a,9*(1-q)*(1-q)*(e.id%2?1:-1)); break; }
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip();
  for(const e of azFx){ if(e.owner && (e.owner.dead || e.owner._mwErased)) continue;   // chủ chết / bị xoá (kể cả lúc thời gian đang dừng) → không vẽ
    if(e.k==='cat'){ if(e.t<e.L || !S) continue; ctx.save(); ctx.translate(e.x,e.y); ctx.rotate(e.a);
      { const q=(e.t-e.L)/(e.T-e.L), im=S.c[e.c][Math.min(7,Math.floor(q*8))]; ctx.drawImage(im,-W*1.05,-62,W*2.1,124); }
      ctx.restore(); }
    else if(e.k==='pop'){ const u=e.t/e.T, z=e.t<5?0.5+e.t/5*0.9:1.4-Math.min(0.3,(e.t-5)*0.04); ctx.save(); ctx.globalAlpha=Math.min(1,(1-u)*2.5); ctx.translate(e.x,e.y-14*u); ctx.scale(z,z);
      ctx.font='900 34px "Arial Black",Impact,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round'; ctx.lineWidth=7; ctx.strokeStyle='#1c0833'; ctx.strokeText(e.n,0,0); ctx.fillStyle='#fff'; ctx.fillText(e.n,0,0); ctx.restore(); }
    else if(e.k==='hit'){ if(!S) continue; const u=e.t/e.T, im=S.c[e.c][Math.min(7,Math.floor(u*8))]; ctx.save(); ctx.translate(e.x,e.y); ctx.rotate(e.a); ctx.drawImage(im,-62,-13,124,26); ctx.restore(); }   // vết chém gọn trên người
    else if(e.k==='drop'){ const u=e.t/e.T; _azWarp(e.x,e.y,e.R*1.3,e.R*(0.2+0.9*(1-Math.pow(1-u,3))),14*(1-u)); } }   // 🌀 bass: sàn bị sóng âm bóp méo dội ra
  ctx.restore(); }
