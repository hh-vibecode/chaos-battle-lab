// ==================== 🦈🌊 DROOLING CATS — THỨ Ở DƯỚI NƯỚC (anh 30/12/2026) ====================
// ① 🦈 CÁ MẬP CẮN (anh: "cá mập kia trông bị ghép, t muốn chuẩn cá mập cắn"): phóng từ dưới nước lên há mồm → con mồi nằm TRONG hàm (lớp họng vẽ sau thân, lớp răng + môi vẽ trước thân)
//    → sập hàm → lắc đầu xé, con mồi văng theo mõm → buông, chúi xuống, đuôi quẫy rồi mất. Ảnh = 4 khung anh gửi; 5 nấc khép/há nội suy từ khung 3 ↔ 4 (SHK_B0–4 cả con · SHK_F0–4 bỏ lòng họng).
//    Luật chơi giữ nguyên: 1.5s ngoạm, 3 nhịp −70. Phần chìm dưới mặt nước mờ + ngả xanh, không cắt phẳng.
// ② 🌑 SỢ ĐỘ SÂU (anh: "thalassophobia… build được cảm giác fear của chiều sâu nước"): hồ càng to đáy càng mất hút, bụi biển chìm dần vào tâm. (Cái bóng khổng lồ bơi ngang qua: anh bảo BỎ, 30/12 tối.)
// ③ 🕳️ THỨ DƯỚI VỰC (anh: "còn 100hp trở xuống, thay vì cá mập sẽ có thứ gì đó kinh khủng kéo mất hút luôn"): địch lội trong hồ còn ≤ DLV.HP máu (khi hồ đã có cá mập)
//    → cá mập nhả mồi bỏ chạy, nước đen kịt, bên dưới HÉ RA MỘT PHẦN một thứ to hơn cả sân (Cthulhu của H.P. Lovecraft) → 1 xúc tu vọt lên cuốn con mồi, lôi tuột xuống mất hút → mặt nước lặng → chết (không mảnh vỡ).
//    ⛔ (anh 30/12 "trông ai quá, t cần n mờ ảo… nửa lộ nửa rõ thì ms sợ" + ảnh mẫu: khối đầu xúc tu xanh rêu chìm trong nước, vài vệt sáng rọi chéo) KHÔNG BAO GIỜ cho thấy trọn con: mắt + miệng nằm trong bóng tối, chỉ vệt sáng quét qua mới lộ da.
//    🔗 (anh: "liên hệ n vs xúc tu của evil larry") cùng 1 sinh vật: giác hút đỏ rực + tiếng l2p_tentacle của nghi lễ Evil Larry — Larry chỉ gọi được cái xúc tu, đây là chủ của nó.
//    Tiếng vực = "The Bloop" thật của NOAA (1997, phạm vi công cộng).
const DLV={HP:100, THAY:200, HIEN:0, VOT:24, KEO:76, MAT:15, CHET:142, NGHI:150};   // tick (≈72/giây): (0 = nó đã dâng sẵn theo máu) · xúc tu vọt lên · kéo xuống · mất hút sau · chết · tối dần tan sau
const _dlImg=n=>{ const im=new Image(); im.src='assets/img/droolingcat/'+n+'.webp'; return im; };
const SHB=[0,1,2,3,4].map(i=>_dlImg('SHK_B'+i)), SHF=[0,1,2,3,4].map(i=>_dlImg('SHK_F'+i)), DLV_IMG=_dlImg('DL_CTH');
let dlVuc=null, _dlvBar=null, _dlN={k:0,d:1,moc:0};   // _dlN.k = nó đã dâng tới đâu (0 đáy sâu → DLN_CHO chờ ngay dưới chân → 1 đang bắt mồi)
const DLN_CHO=0.66, DLN_TU=1100, DLN_NHANH=0.0019;   // 🐢 (anh 30/12 tối "xuất hiện từ từ chậm thôi, từ trước nữa đi, chứ ra nhanh quá") hồ đủ to là đã hé 1 chút dưới đáy, rồi dâng dần theo máu địch tụt (1100 = địch đầy máu cũng thấy lờ mờ ~10%) · dâng nhanh nhất 0.0019 / tick (≥ ~5 giây mới tới chỗ chờ), máu tụt 1 phát cũng không bật lên
const _dlE=v=>{ v=Math.max(0,Math.min(1,v)); return v*v*(3-2*v); }, _dlO=v=>1-Math.pow(1-Math.max(0,Math.min(1,v)),3);
const _dlvMat=f=>!!(f && f._dlVuc && f._dlVuc.t>DLV.HIEN);   // đã bị kéo khỏi mặt nước → chữ / bóng dưới chân cũng mất
// ── luật ──
function _dlvDuoc(f,o){ return !dlVuc && f._dlSharkOn && o.hp>0 && o.hp<=DLV.HP && !o.dead && !o._dlVuc && !_ccChan(o) && (!!o._dlNgam || !_hardCC(o)); }   // đang bị cá mập ngoạm cũng tính: cá mập nhả ra cho nó
const _dlSo=o=>o.hp<=DLV.THAY && fighters.includes(o);   // 🦈 (anh 30/12 "cá mập k xuất hiện khi địch tầm 200hp nữa") meme địch còn ≤200 máu là phần của thứ dưới vực: cá mập không rình, không cắn nữa
function _dlvStart(f,o){ dlVuc=o._dlVuc={f,o,team:f.team,t:0,x:o.x,oy:o.y,y:o._s3Wl!=null?o._s3Wl:_dlFeetY(o),sz:o.size||40};
  for(const s of dlSharks) if(s.owner===f){ s.nha=1; s.H=Math.max(17,s.t); if(s.tgt) s.tgt._dlNgam=null; }   // 🦈 cá mập cũng sợ: nhả mồi, lặn mất
  for(let i=dlFins.length-1;i>=0;i--) if(dlFins[i].owner===f){ dlFx.push({k:'ring',x:dlFins[i].x,y:dlFins[i].y,t:0,max:34,r:5}); dlFins.splice(i,1); }
  playSample('dl_vuc',1.0); }
// 📈 (anh 30/12 "cho mặt nước đổi màu dần và n nhô dần dần lên theo mức máu, để đến vừa máu là vừa") hồ đủ to → bắt đầu thấy bóng lờ mờ, máu địch càng tụt (thang DLN_TU → DLV.HP) càng dâng · còn DLV.HP → đã ở ngay dưới chân. Chỉ là phần NHÌN, không đụng luật.
function _dlvDang(){ const V=dlVuc, N=_dlN; let R=0, team=null, m=0, hx=W/2; for(const p of dlPools) if(p.R>R){ R=p.R; team=p.owner&&p.owner.team; } if(!dlPools.length){ N.k*=0.97; N.moc=0; return; }
  if(V && !V.xong) m=1; else if(!V || V.sau>60) for(const o of fighters){ if(o.dead || o.team===team || !(o.hp>0)) continue; const c=Math.max(0,Math.min(1,(DLN_TU-o.hp)/(DLN_TU-DLV.HP))); if(c>=m){ m=c; hx=o.x; } }
  if(!(V && !V.xong)) m*=DLN_CHO*_dlE((R-H*0.30)/(H*0.30)); if(N.k<0.03) N.d=hx<W/2?1:-1;
  const b=(m-N.k)*(V?(V.xong?0.045:0.055):0.022); N.k+=V?b:Math.min(DLN_NHANH,b); const moc=N.k>0.50?2:N.k>0.24?1:0; if(moc>N.moc && !V) playSample('dl_vuc_xa',0.5+0.25*moc); N.moc=moc; }
// 🎥 (anh 30/12 tối "cần góc nhìn thấy hết toàn map khi n xuất hiện dần") nó vừa ló → máy trôi êm về giữa, lùi cho thấy trọn cái hồ, giữ vậy tới lúc kéo xong
function _dlvCam(){ const n=_dlN.k; if(n<0.012) return false; const k=0.012+0.05*_dlE(n/0.2); _camZ+=(DLV_CAM_Z-_camZ)*k; _camX+=(W/2-_camX)*k; _camY+=(H/2-_camY)*k; return true; }
const DLV_CAM_Z=0.97;
function _dlvTick(){ _dlvDang(); const V=dlVuc; if(!V) return; const o=V.o; V.t++;
  if(V.xong){ if(++V.sau>DLV.NGHI) dlVuc=null; return; }
  if(o.dead){ V.xong=true; V.sau=0; return; }
  o.vx=0; o.vy=0; o.x=V.x; o.y=V.oy; if(o.stun!==undefined) o.stun=Math.max(o.stun||0,3);
  if(V.t<DLV.VOT+22) V.y=o._s3Wl!=null?o._s3Wl:_dlFeetY(o);
  if(V.t===DLV.VOT) playSample('l2p_tentacle',0.8,(DLV.KEO-DLV.VOT+20)/DL_TPS);
  if(V.t<DLV.KEO && V.t%11===0) dlFx.push({k:'ring',x:V.x,y:V.y,t:0,max:34,r:10+V.t*0.2});
  if(V.t===DLV.KEO){ for(let i=floatTexts.length-1;i>=0;i--) if(Math.hypot(floatTexts[i].x-V.x,floatTexts[i].y-V.oy)<V.sz*3.2 && floatTexts[i].isDmg) floatTexts.splice(i,1); addShake(11,16); for(let i=0;i<4;i++) dlFx.push({k:'ring',x:V.x,y:V.y,t:-i*5,max:44,r:12+i*7}); }
  if(V.t>=DLV.CHET) _dlvChet(V); }
function _dlvChet(V){ const o=V.o, n0=deathShards.length, n1=floatTexts.length; V.xong=true; V.giet=true; V.sau=0; if(V.t<DLV.CHET) V.t=DLV.CHET;
  _susEject(o,V.f); floatTexts.length=Math.min(n1,floatTexts.length);   // (anh 30/12) kéo xuống là mất hút luôn: không mảnh vỡ, không nảy số sát thương
  deathShards.length=Math.min(n0,deathShards.length); if(!o.dead) o._dlVuc=null; }
function _dlvFinish(owner){ const V=dlVuc; if(V && !V.xong && V.f===owner && !V.o.dead) _dlvChet(V); }   // chủ chết giữa chừng: con mồi đã bị nắm rồi → chết cùng tick (= HOÀ, như cá mập nghiến nốt)
// ── 🦈 dáng cá mập từng tick ── (mx,my) = điểm giữa hàm; a = góc thêm (khung nhìn sang PHẢI, lật theo s.dir); mo = độ há 0..1
function _shkDang(s){ const u=W/480, o=s.tgt, L=(o&&o._lastSprite&&o._lastSprite.dh)?o._lastSprite:{dw:s.sz,dh:s.sz*1.2}, d=s.dir, TK=Math.round(DL_TPS*DL_SHARK_TICK), t=s.t, Hd=s.H||44;
  if(t<Hd || !s.g){ const wl=o&&o._s3Wl!=null?o._s3Wl:(o?_dlFeetY(o):s.y)-L.dh*0.16, Dh=Math.min(W*0.62,Math.max(s.sz*1.9,L.dh*1.5)), top=(o?o.y:s.y)-L.dh*0.5;
    s.g={wl,Dh,rx:(o?o.x:s.x)-d*L.dw*0.10, ry:Math.max(wl-Dh*0.36,Math.min(wl-Dh*0.12,(top+wl)/2+L.dh*0.04))}; }
  const {wl,Dh,rx,ry}=s.g; let mx=rx, my=ry, a=0, mo=0.5;
  if(t<16){ const q=_dlO(t/15); mx=rx-d*Dh*0.62*(1-q); my=ry+Dh*0.95*(1-q)-Math.sin(q*Math.PI)*Dh*0.10; a=-0.42*(1-q)+0.10*Math.sin(q*Math.PI); mo=t<3?0.25:t<13?1:t<15?0.75:0.25; }
  else if(t<Hd){ const h=t-16, k=h%TK, p=h*0.42, m=Math.min(1,h/5); const S=Math.sin(p)+0.35*Math.sin(p*2.3+1); a=m*0.17*S; mx+=d*m*Dh*0.05*Math.sin(p+0.6); my-=m*Dh*(0.05+0.045*Math.abs(Math.sin(p*0.5))); mo=k>TK-7?0.75:(k<4?0.25:0.5); }
  else { const q=Math.min(1,(t-Hd)/12); mx+=d*Dh*0.34*q; my+=Dh*1.15*Math.pow(q,1.5); a=0.85*q; mo=0.25; }
  return {mx,my,a,mo,wl,Dh,rx,ry,d}; }
// vẽ 1 lớp cá (ảnh bất kỳ) có mặt nước thật: trên nước rõ, chạm nước ngả xanh, dưới nước mờ dần
let _shkCv=null;
function _shkVe(im,D,ax,ay,w,h,mx,my,a){ if(!im || !im.naturalWidth) return; const T=ctx.getTransform(), sc=Math.min(4,Math.hypot(T.a,T.b)||1), R=Math.hypot(w,h)*0.80, n=Math.ceil(R*2*sc); if(n<8) return;
  const c=_shkCv||(_shkCv=document.createElement('canvas')); if(c.width<n || c.height<n){ c.width=c.height=n; } const g=c.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.clearRect(0,0,c.width,c.height);
  g.setTransform(sc,0,0,sc,R*sc,R*sc); g.save(); if(D.d<0) g.scale(-1,1); g.rotate(a); g.drawImage(im,-w*ax,-h*ay,w,h); g.restore();
  const y=D.wl-my, u=W/480; g.globalCompositeOperation='source-atop'; let q=g.createLinearGradient(0,y-D.Dh*0.42,0,y+D.Dh*0.12);   // hắt màu nước lên bụng cá
  q.addColorStop(0,'rgba(16,60,110,0.05)'); q.addColorStop(0.6,'rgba(16,70,125,0.22)'); q.addColorStop(0.78,'rgba(14,74,130,0.55)'); q.addColorStop(1,'rgba(6,40,84,0.92)'); g.fillStyle=q; g.fillRect(-R,-R,R*2,R*2);
  g.globalCompositeOperation='destination-in'; q=g.createLinearGradient(0,y-1.5*u,0,y+D.Dh*0.20); q.addColorStop(0,'rgba(0,0,0,1)'); q.addColorStop(0.06,'rgba(0,0,0,0.62)'); q.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=q; g.fillRect(-R,-R,R*2,R*2); g.globalCompositeOperation='source-over';
  ctx.drawImage(c,0,0,n,n,mx-R,my-R,R*2,R*2); }
const _shkDau=(s,D,lop)=>{ const F=lop==='F'?SHF:SHB; _shkVe(F[Math.max(0,Math.min(4,Math.round(D.mo*4)))],D,0.69,0.50,D.Dh*443/330,D.Dh,D.mx,D.my,D.a); };
// 🫧 bọt nước thật (đám bọt lỗ chỗ từ nhiễu, không phải nét vẽ) + 💦 giọt bắn theo trọng lực — mọi thứ tính theo tick của cá, không Math.random
let _dlBotCv=null;
function _dlBot(){ if(_dlBotCv) return _dlBotCv; const N=128, c=document.createElement('canvas'); c.width=c.height=N; const g=c.getContext('2d'), I=g.createImageData(N,N), H2=(x,y)=>_skH(x*12.7+y*78.3+3), v=(x,y)=>{ const i=Math.floor(x), j=Math.floor(y), a=x-i, b=y-j, s=a*a*(3-2*a), t=b*b*(3-2*b); return (H2(i,j)*(1-s)+H2(i+1,j)*s)*(1-t)+(H2(i,j+1)*(1-s)+H2(i+1,j+1)*s)*t; };
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const r=Math.hypot(x-N/2,y-N/2)/(N/2), n=v(x/9,y/9)*0.5+v(x/4.3+40,y/4.3)*0.32+v(x/2+9,y/2+70)*0.18, al=Math.max(0,Math.min(1,(n-0.36-0.42*r*r)/0.16))*Math.max(0,1-Math.pow(r,4)), k=(y*N+x)*4; I.data[k]=232; I.data[k+1]=246; I.data[k+2]=253; I.data[k+3]=al*255; }
  g.putImageData(I,0,0); return _dlBotCv=c; }
function _shkNuoc(s,D){ const u=W/480, t=s.t, Hd=s.H||44, B=[[4,D.rx-D.d*D.Dh*0.42,46,1.25],[16,D.rx,26,1]], bot=_dlBot(); for(let k=16+8;k<Hd-4;k+=15) B.push([k,D.rx-D.d*D.Dh*0.22,15,0.8]); if(t>=Hd) B.push([Hd+5,D.rx+D.d*D.Dh*0.12,34,1.1],[Hd+17,D.rx+D.d*D.Dh*0.1,22,0.9]);
  ctx.save(); for(const [t0,x0,n,K] of B){ const g=t-t0; if(g<0) continue;
    if(g<46) for(let i=0;i<3;i++){ const q=g/46, h=_skH(t0*3.1+i*7+s.sd), R=D.Dh*(0.20+0.26*h+0.32*_dlO(q))*K; ctx.globalAlpha=0.85*(1-q)*(1-q); ctx.save(); ctx.translate(x0+(i-1)*D.Dh*0.17,D.wl+2*u); ctx.scale(1,0.34); ctx.rotate(h*6.28+q*0.5); ctx.drawImage(bot,-R,-R,R*2,R*2); ctx.restore(); }
    if(g<40){ ctx.lineCap='round'; for(let i=0;i<n;i++){ const h=k=>_skH(t0*5.3+i*11.7+k*3.9+s.sd), an=-Math.PI*(0.12+0.76*h(1)), v=(2.2+4.6*h(2)*h(3))*u*K, vx=Math.cos(an)*v*0.72, vy=Math.sin(an)*v, G=0.20*u, x=x0+(h(4)-0.5)*D.Dh*0.42+vx*g, y=D.wl+vy*g+G*g*g/2, w=vy+G*g; if(y>D.wl+3*u && w>0) continue;
        const r=(0.55+1.7*h(5)*h(6))*u; ctx.globalAlpha=0.9*(1-g/40)+0.1; ctx.strokeStyle=h(7)<0.5?'rgba(236,248,255,0.95)':'rgba(170,215,240,0.85)'; ctx.lineWidth=r; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-vx*0.9,y-w*0.9); ctx.stroke(); } } }
  if(t<Hd+4){ ctx.globalAlpha=0.75; for(let i=0;i<2;i++){ const R=D.Dh*(0.30+0.05*Math.sin(t*0.4+i*2)), X=D.mx+(D.rx-D.mx)*0.3-D.d*D.Dh*0.28; ctx.save(); ctx.translate(X+(i-0.5)*D.Dh*0.22,D.wl+1.5*u); ctx.scale(1,0.30); ctx.rotate(i*2+t*0.02); ctx.drawImage(bot,-R,-R,R*2,R*2); ctx.restore(); } }
  ctx.restore(); }
// con mồi trong hàm: họng → thân → răng + môi
function _dlNgoam(f,s,ve){ if(s.sd==null) s.sd=(Math.round(s.x)*7+Math.round(s.y)*3)%97; const D=_shkDang(s); _shkDau(s,D,'B'); const m=s.t<13?0:Math.min(1,(s.t-13)/4);
  ctx.save(); _dlvBar=ctx.getTransform(); if(m>0){ ctx.translate(D.rx+(D.mx-D.rx)*m,D.ry+(D.my-D.ry)*m); ctx.rotate(D.d*D.a*1.15*m); ctx.translate(-D.rx,-D.ry); } try{ ve.call(f); } finally{ _dlvBar=null; ctx.restore(); }
  _shkDau(s,D,'F'); _shkNuoc(s,D); s.veT=tick; }
function _shkOver(s){ if(s.sd==null) s.sd=(Math.round(s.x)*7+Math.round(s.y)*3)%97; const t=s.t, Hd=s.H||44, o=s.tgt; if(t<Hd && o && o._dlNgam===s && !o.dead) return; const D=_shkDang(s);
  if(t<Hd+12) _shkDau(s,D,'B');
  if(t>=Hd+5){ const p=(t-Hd-5)/21, h=D.Dh*1.05, up=Math.sin(Math.min(1,p)*Math.PI); _shkVe(SHK[7],D,0.35,0.42,h,h,D.rx+D.d*D.Dh*(0.05+0.22*p),D.wl+D.Dh*(0.62-0.66*Math.pow(up,0.8)),0.25*p+0.10*Math.sin(t*0.8)); }   // đuôi quẫy lên rồi chìm theo
  _shkNuoc(s,D); }
// ── 🐙 xúc tu: 1 dải da dán theo đường cong 3D (vòng quấn có trước / sau thân) ──
let _dlvDaCv=null;
function _dlvDa(){ if(_dlvDaCv) return _dlvDaCv; if(!DLV_IMG.naturalWidth) return null; const A=512, B=128, N=DLV_IMG.naturalWidth/1000, c=document.createElement('canvas'); c.width=A; c.height=B; const g=c.getContext('2d');   // da lấy từ trán con quái, soi gương cho nối liền
  for(let i=0;i<2;i++){ g.save(); g.translate(i?A:0,0); if(i) g.scale(-1,1); g.drawImage(DLV_IMG,325*N,150*N,170*N,85*N,0,0,A/2,B); g.restore(); }
  g.globalCompositeOperation='color'; g.fillStyle='#a3141a'; g.fillRect(0,0,A,B); g.globalCompositeOperation='multiply'; let q=g.createLinearGradient(0,0,0,B); for(const [k,v] of [[0,40],[0.06,78],[0.18,128],[0.36,52],[0.60,16],[1,5]]) q.addColorStop(k,`rgb(${v},${v},${v})`); g.fillStyle=q; g.fillRect(0,0,A,B);
  g.globalCompositeOperation='source-over'; for(let i=0;i<20;i++){ const h=_skH(i*3.3+1), x=(i+0.5)*A/20+(h-0.5)*9, y=B*(i%2?0.90:0.72), z=(i%2?9:12)*(0.75+0.5*_skH(i*5.7)); q=g.createRadialGradient(x,y,0,x,y,z); q.addColorStop(0,'rgba(20,0,2,1)'); q.addColorStop(0.34,'rgba(110,8,10,1)'); q.addColorStop(0.64,i%2?'rgba(205,52,42,0.95)':'rgba(255,90,74,1)'); q.addColorStop(0.84,'rgba(60,4,8,0.85)'); q.addColorStop(1,'rgba(12,0,2,0)'); g.fillStyle=q; g.beginPath(); g.ellipse(x,y,z,z*0.9,0,0,Math.PI*2); g.fill(); }   // giác hút 2 hàng lệch, ánh đỏ = xúc tu Evil Larry
  g.globalCompositeOperation='screen'; q=g.createLinearGradient(0,B*0.12,0,B*0.30); q.addColorStop(0,'rgba(255,90,74,0)'); q.addColorStop(0.5,'rgba(255,120,100,0.26)'); q.addColorStop(1,'rgba(255,90,74,0)'); g.fillStyle=q; g.fillRect(0,0,A,B); g.globalCompositeOperation='source-over'; for(const [y,h] of [[0,0.045],[0.965,0.035]]){ g.fillStyle='rgba(198,40,40,0.9)'; g.fillRect(0,B*y,A,B*h); }   // da ướt
  return _dlvDaCv=c; }
function _dlvBen(V,r){ const c=V.f&&!V.f.dead?(V.f.x<V.x?1:-1):(V.x<W/2?1:-1), x=V.x+c*r; return x<0||x>W?-c:c; }   // xúc tu mọc bên KHÔNG có Drooling để khỏi che nó, sát mép sân thì đổi bên
function _dlvTay(V,f){ const L=f._lastSprite&&f._lastSprite.dh?f._lastSprite:{dw:V.sz,dh:V.sz*1.2}, t=V.t, d=V.d||(V.d=_dlvBen(V,Math.min(L.dw,L.dh)*2.3)), sz=Math.min(L.dw,L.dh), a=sz*(0.46-0.05*_dlE((t-DLV.VOT-30)/14)), h=L.dh, wl=V.y, tt=t/72, P=[], om=_dlE((t-DLV.VOT-24)/20), Fy=Math.max(wl,_dlFeetY(f)), nh=om*(Fy-wl+h*0.12), yC=Fy-h*0.44-nh;   // nh = nhấc con mồi khỏi mặt nước · yC = vòng quấn đầu, ngang hông
 
  const p0=[V.x+d*a*2.9,wl+h*0.10], p1=[V.x+d*a*4.6,wl-h*1.25], p2=[V.x+d*a*2.0,wl-h*(1.55+0.07*Math.sin(tt*7))], p3=[V.x+d*a,yC], w0=sz*0.36;
  for(let i=0;i<=34;i++){ const s=i/34, k=1-s, y=Math.sin(s*Math.PI)*Math.sin(s*5-tt*8)*sz*0.06; P.push([k*k*k*p0[0]+3*k*k*s*p1[0]+3*k*s*s*p2[0]+s*s*s*p3[0]+y,k*k*k*p0[1]+3*k*k*s*p1[1]+3*k*s*s*p2[1]+s*s*s*p3[1],1]); }
  const T=1.72*2*Math.PI, n=62; for(let i=1;i<=n;i++){ const s=i/n, th=s*T; P.push([V.x+d*a*Math.cos(th)*(1+0.12*Math.sin(th*0.5)),yC+h*0.27*s+a*0.28*Math.sin(th),Math.sin(th)]); }
  let l=0; const Q=[]; for(let i=0;i<P.length;i++){ if(i) l+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); Q.push(l); }
  return {P,Q,l,w0,p0,a,h,d,om,nh,G:l*(t<DLV.VOT?0:0.42*_dlO((t-DLV.VOT)/16)+0.58*_dlE((t-DLV.VOT-11)/27))}; }
function _dlvTayVe(A,lop){ const da=_dlvDa(); if(!da || A.G<=1) return; const {P,Q,G}=A, st=Math.max(0.9,A.w0*0.09); let i=1, u0=0; ctx.save(); for(let s=0;s<G;s+=st){ while(i<P.length-1 && Q[i]<s) i++; const k=(s-Q[i-1])/Math.max(1e-4,Q[i]-Q[i-1]), x=P[i-1][0]+(P[i][0]-P[i-1][0])*k, y=P[i-1][1]+(P[i][1]-P[i-1][1])*k, z=P[i][2], r=s/A.l, con=Math.min(1,(G-s)/(A.w0*4.5)), w=A.w0*(1-0.80*Math.pow(r,A.thon||0.62))*Math.sqrt(Math.max(0,con))*2; const du=st/Math.max(2,w)*110; u0+=du;
    if((z>=0)!==(lop==='T') || w<0.8) continue; ctx.save(); ctx.translate(x,y); ctx.rotate(Math.atan2(P[i][1]-P[i-1][1],P[i][0]-P[i-1][0])); if(A.d>0) ctx.scale(1,-1); ctx.drawImage(da,u0%(508-du*2.3),0,Math.max(1,du*2.3),128,-st*0.9,-w/2,st*2.3,w); ctx.restore(); }
  ctx.restore(); }
// ── 🐙 XÚC TU VẢ (anh 30/12: "trong domain nước, thỉnh thoảng có xúc tu nhô lên trên mặt nc trong 3s, địch lại gần sẽ bị vả gây 50st, 2 xúc tu xuất hiện 1 lần") ──
//    Hồ đã thành domain (có cá mập) → cứ DLT.NGHI giây lại trồi 2 cái cách xa nhau, ở lại 3 giây; địch (kể cả lính) vào tầm → ngả ra sau rồi quật. Cùng 1 con với thứ dưới vực nên nó bắt mồi thì 2 cái này lặn.
const DLT={DAME:50, O:3, NGHI:4.5, DAU:2, TAM:118, LEN:14, VUNG:9, TRUNG:14, HET:34, CD:66};   // giây ở lại · giây nghỉ giữa 2 lượt · giây chờ lượt đầu · tầm vả (u) · tick trồi · vung · chạm · xong 1 cú · nghỉ giữa 2 cú của 1 xúc tu
let dlTua=[];
const _dltXa=(a,o)=>Math.hypot(o.x-a.x,(_dlFeetY(o)-a.y)/0.75);
function _dltTick(f){ const u=W/480; if(!f._dlSharkOn || dlVuc){ f._dltCD=Math.max(f._dltCD||0,Math.round(DL_TPS*1.2)); return; } if(f._dltCD==null) f._dltCD=Math.round(DLT.DAU*DL_TPS); if(dlTua.some(a=>a.owner===f)) return; if(--f._dltCD>0) return;
  const p=dlPools.filter(q=>q.owner===f).sort((a,b)=>b.R-a.R)[0], E=_dlFoes(f.team); if(!p || !E.length) return; const kep=c=>({x:Math.max(34*u,Math.min(W-34*u,c.x)),y:Math.max(120*u,Math.min(H-16*u,c.y))}), m=E[(Math.random()*E.length)|0]; let A=null,B=null,b1=1e9,b2=-1;
  for(let k=0;k<24;k++){ const c=kep(_dlPickInPool(p,0.85)), d=Math.abs(_dltXa(c,m)-DLT.TAM*1.15*u); if(d<b1){ b1=d; A=c; } }   // cái đầu trồi gần địch (vừa ngoài tầm, chừa cho nó đường né) · cái sau xa cái đầu nhất
  for(let k=0;k<24;k++){ const c=kep(_dlPickInPool(p,0.85)), d=Math.min(Math.hypot(c.x-A.x,c.y-A.y),_dltXa(c,m)*1.6); if(d>b2){ b2=d; B=c; } }
  for(const c of [A,B]){ dlTua.push({x:c.x,y:c.y,owner:f,team:f.team,t:0,va:-1,cd:0,d:c.x<m.x?1:-1,sd:Math.round(c.x*7+c.y*3)%97,o:null}); for(let i=0;i<2;i++) dlFx.push({k:'ring',x:c.x,y:c.y,t:-i*6,max:34,r:6}); }
  playSample('l2p_tentacle',0.45,0.7); f._dltCD=Math.round(DLT.NGHI*DL_TPS); }
function _dltTickAll(){ const u=W/480, TH=Math.round(DLT.O*DL_TPS); for(let i=dlTua.length-1;i>=0;i--){ const a=dlTua[i]; a.t++; if(a.cd>0) a.cd--;
    if(!a.owner || a.owner.dead || dlVuc || !dlPools.some(p=>p.owner===a.owner)) a.t=Math.max(a.t,TH-DLT.LEN);
    if(a.t>=TH && (a.va<0 || dlVuc)){ dlFx.push({k:'ring',x:a.x,y:a.y,t:0,max:30,r:5}); dlTua.splice(i,1); continue; }
    if(a.va>=0){ a.va++; const o=a.o; if(o && !o.dead && a.va<=DLT.TRUNG){ a.tx=o.x; a.ty=o.y; }
      if(a.va===DLT.TRUNG && o && !o.dead && o.hp>0 && _dltXa(a,o)<DLT.TAM*1.45*u){ playSample('punch2',0.75,0.35); playSample('sn_splash',0.5,0.45); addShake(5,7); dlFx.push({k:'ring',x:o.x,y:_dlFeetY(o),t:0,max:30,r:8});
        if(fighters.includes(o)){ o.takeDamage(DLT.DAME,a.owner); if(!o.dead) _jyKnock(o,Math.atan2(o.y-a.y+20*u,(o.x-a.x)||a.d),DLT.DAME*2); } else _summonTakeDamage(o,DLT.DAME,a.owner); }
      if(a.va>=DLT.HET){ a.va=-1; a.cd=DLT.CD; a.o=null; } }
    else if(a.t>DLT.LEN+4 && a.t<TH-10 && a.cd<=0){ let b=DLT.TAM*u, o=null; for(const e of _dlFoes(a.team)){ if(e._dlVuc || e._dlNgam || e._untarget) continue; const d=_dltXa(a,e)-(e.size||20)*0.4; if(d<b){ b=d; o=e; } } if(o){ a.o=o; a.va=0; a.tx=o.x; a.ty=o.y; a.d=o.x>=a.x?1:-1; playSample('l2p_whoosh',0.4,0.35); } } } }
// dáng: dải góc cộng dồn (lắc lư) ↔ ngả ra sau ↔ quật trúng thân địch; gốc đi trước, ngọn theo sau
function _dltVe(a){ const u=W/480, TH=DLT.O*DL_TPS, tt=performance.now()/1000, e=_dlO(a.t/DLT.LEN)*(1-_dlE((a.t-TH+DLT.LEN)/DLT.LEN)*(a.va<0?1:0)), h=150*u, N=34, d=a.d; if(e<=0.01) return;
  const day=(cong,ngon,lac)=>{ const R=[]; let x=a.x, y=a.y+6*u; for(let i=0;i<=N;i++){ const q=i/N; R.push([x,y]); const th=-Math.PI/2+d*(cong*q+ngon*q*q*q+lac*Math.sin(tt*3.1+a.sd-q*3.2)*q); x+=Math.cos(th)*h*1.25/N; y+=Math.sin(th)*h*1.25/N; } return R; };
  let P=day(-0.75,4.9,0.36); if(a.va>=0){ const S=day(-1.9,2.2,0.1), dx=a.tx-a.x, dy=a.ty-a.y, Q=[]; for(let i=0;i<=N;i++){ const q=i/N, k=1-q; Q.push([a.x+3*k*q*q*dx*0.55+q*q*q*(dx+d*10*u),a.y+6*u*k+3*k*k*q*-h*0.62+3*k*q*q*(dy-h*0.55)+q*q*q*(dy+6*u)]); }
    P=P.map((p,i)=>{ const q=i/N, s=_dlE(a.va/DLT.VUNG), v=_dlE((a.va-DLT.VUNG-q*2)/(DLT.TRUNG-DLT.VUNG-1.5)), r=_dlE((a.va-DLT.TRUNG-5+q*2)/(DLT.HET-DLT.TRUNG-6)); const w=[0,1].map(j=>{ let c=p[j]+(S[i][j]-p[j])*s; c+=(Q[i][j]-c)*v; return c+(p[j]-c)*r; }); return w; }); }
  let l=0; const Q=P.map((p,i)=>i?(l+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1])):0); ctx.save(); ctx.beginPath(); ctx.rect(-W,-H*2,W*3,H*2+a.y); ctx.ellipse(a.x,a.y,40*u,9*u,0,0,Math.PI*2); if(a.va>DLT.VUNG) ctx.rect(-W,-H,W*3,H*3); ctx.clip('nonzero'); ctx.translate(0,h*1.35*(1-e));
  _dlvTayVe({P:P.map(p=>[p[0],p[1],1]),Q,l,w0:25*u,d:-d,G:l,thon:0.95},'T'); ctx.restore(); const bot=_dlBot(), R=(42+7*Math.sin(tt*4+a.sd))*u; ctx.save(); ctx.globalAlpha=0.55*e; ctx.translate(a.x,a.y+1.5*u); ctx.scale(1,0.30); ctx.rotate(tt*0.8+a.sd); ctx.drawImage(bot,-R,-R,R*2,R*2); ctx.restore();
  if(a.va>=DLT.TRUNG && a.va<DLT.TRUNG+16){ const g=a.va-DLT.TRUNG; ctx.save(); ctx.lineCap='round'; for(let i=0;i<16;i++){ const H1=k=>_skH(i*7.7+k*3.1+a.sd), an=-Math.PI/2+d*0.7+(H1(1)-0.5)*2.4, v=(2+4*H1(2))*u, x=a.tx+Math.cos(an)*v*g, y=a.ty+Math.sin(an)*v*g+0.16*u*g*g; ctx.globalAlpha=0.85*(1-g/16); ctx.strokeStyle='rgba(225,244,252,0.95)'; ctx.lineWidth=(0.8+1.8*H1(3))*u; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-Math.cos(an)*v*1.2,y-Math.sin(an)*v*1.2-0.2*g*u); ctx.stroke(); } ctx.restore(); } }
function _dltLop(tren){ for(const a of dlTua){ let g=null, b=1e9; for(const o of fighters) if(!o.dead){ const q=Math.hypot(o.x-a.x,_dlFeetY(o)-a.y); if(q<b){ b=q; g=o; } } const truoc=a.va>=0 || !g || a.y>=(g._s3Wl!=null?g._s3Wl:_dlFeetY(g)); if(truoc===tren) _dltVe(a); } }
// ── 🦈😨 CÁ MẬP HOẢNG SỢ (anh 30/12: "cho cá mập hoảng sợ khi còn 200hp nhé, n nhô lên và thêm effect icon hoảng sợ") ── ngoi đầu lên, run + ngó 2 bên, "!" bật ra + mồ hôi văng, há mồm rồi lặn, vây phóng đi mất
let dlHoang=null;
function _hoangTick(f){ const u=W/480, Q=dlHoang; if(Q && Q.owner===f){ Q.t++; if(dlVuc && Q.t<78) Q.t=78; if(Q.t===78) dlFx.push({k:'ring',x:Q.x,y:Q.y,t:0,max:34,r:8}); if(Q.t>128 || f.dead) dlHoang=null; return; }
  const E=f._dlSharkOn?_dlFoes(f.team):[]; if(!E.length) return; if(E.some(o=>!_dlSo(o))){ f._dlHoang=0; return; } if(f._dlHoang || dlVuc || dlSharks.some(s=>s.owner===f)) return;
  f._dlHoang=1; const m=E.find(o=>fighters.includes(o))||E[0], n=dlFins.find(q=>q.owner===f), my=_dlFeetY(m); if(n) dlFins.splice(dlFins.indexOf(n),1);
  let x=W/2, y=H/2, b=-1e9; for(let i=0;i<20;i++){ const cx=Math.max(80*u,Math.min(W-80*u,m.x+Math.cos(i/10*Math.PI)*(i%2?150:190)*u)), cy=Math.max(130*u,Math.min(H-26*u,my+Math.sin(i/10*Math.PI)*(i%2?110:140)*u)); let q=-0.15*Math.hypot(cx-W/2,cy-H/2); for(const o of fighters) if(!o.dead) q-=900*u/Math.max(20*u,Math.hypot(cx-o.x,(cy-20*u-o.y)))*30; if(q>b){ b=q; x=cx; y=cy; } }   // chỗ trống gần con mồi, không đè lên meme nào
  dlHoang={x,y,owner:f,t:0,d:m.x>x?1:-1,sd:Math.round(m.x)%97};
  playSample('sn_splash',0.55,0.6); for(let i=0;i<3;i++) dlFx.push({k:'ring',x:dlHoang.x,y:dlHoang.y,t:-i*6,max:36,r:10}); }
function _hoangVe(){ const Q=dlHoang; if(!Q) return; const u=W/480, t=Q.t, Dh=128*u;
  if(t<90){ const len=_dlO(t/12), xuong=_dlE((t-76)/13), run=t>12&&t<76?1:0, d=t<30?Q.d:t<50?-Q.d:Q.d, mo=t<7?0.25:t<52?(t%6<3?0:0.25):t<70?0.75:0, D={d,wl:Q.y,Dh}, mx=Q.x+run*Math.sin(t*2.4)*2.6*u, my=Q.y-Dh*0.27*len+Dh*1.0*(1-len)+Dh*1.15*xuong+run*Math.sin(t*1.7)*1.4*u, a=-0.62+0.05*run*Math.sin(t*2.1)+0.5*xuong;
    _shkVe(SHB[Math.round(mo*4)],D,0.62,0.45,Dh*443/330,Dh,mx,my,a);
    const bot=_dlBot(); ctx.save(); for(let i=-1;i<2;i++){ const R=Dh*(0.27+0.03*Math.sin(t*0.5+i)); ctx.save(); ctx.globalAlpha=0.75*len*(1-xuong*0.6); ctx.translate(Q.x-d*Dh*0.16+i*Dh*0.24,Q.y+1.5*u); ctx.scale(1,0.30); ctx.rotate(i+t*0.03); ctx.drawImage(bot,-R,-R,R*2,R*2); ctx.restore(); } ctx.restore();
    const hx=mx+d*Dh*0.05, hy=my-Dh*0.62;
    if(t>10 && t<80){ const g=t-10, z=g<5?g/5*1.35:g<9?1.35-0.35*(g-5)/4:1, al=1-_dlE((t-72)/8); ctx.save(); ctx.globalAlpha=al; ctx.translate(hx+(run?Math.sin(t*3)*1.2*u:0),hy); ctx.scale(z,z); ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font=PXF(30*u); ctx.lineJoin='round';   // "!!" bật ra
      ctx.rotate(-0.08*d); ctx.lineWidth=8*u; ctx.strokeStyle='#14060a'; ctx.strokeText('!!',0,0); ctx.fillStyle=t%10<5?'#ffe04a':'#ff4436'; ctx.fillText('!!',0,0); ctx.restore();
      ctx.save(); for(let i=0;i<8;i++){ const c=(g+i*6.5)%26, q=c/26, b=i%2?1:-1, h=_skH(i*5.1+Q.sd), x=mx+b*(Dh*0.24+q*Dh*(0.16+0.16*h)), y=my-Dh*(0.24+0.18*h)-Math.sin(q*2.4)*Dh*0.16+q*q*Dh*0.16, r=(2.6+2.2*h)*u*(1-q*0.35), an=b*(0.5+q*1.4); if(g<i*3) continue;   // mồ hôi văng 2 bên
        ctx.save(); ctx.globalAlpha=al*Math.min(1,(1-q)*3); ctx.translate(x,y); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(0,-r*2.1); ctx.quadraticCurveTo(r*1.15,-r*0.2,r*0.95,r*0.35); ctx.arc(0,r*0.35,r*0.95,0,Math.PI); ctx.quadraticCurveTo(-r*1.15,-r*0.2,0,-r*2.1); ctx.fillStyle='#bfeaff'; ctx.fill(); ctx.lineWidth=1.3*u; ctx.strokeStyle='#0f3a66'; ctx.stroke(); ctx.restore(); } ctx.restore(); } }
  if(t>=86){ const q=(t-86)/42, s=Q.x<W/2?-1:1, x=Q.x+s*Math.pow(q,1.5)*190*u, al=Math.sin(Math.PI*Math.min(1,q*1.05)), im=SHK[0]; if(im.naturalWidth && al>0){ const h=34*u, w=h*im.naturalWidth/im.naturalHeight; ctx.save(); ctx.globalAlpha=al; ctx.translate(x,Q.y); if(s<0) ctx.scale(-1,1); ctx.drawImage(im,-w/2,-h*0.9,w,h); ctx.strokeStyle='rgba(235,250,255,0.8)'; ctx.lineWidth=1.8*u; for(const b of [-1,1]){ ctx.beginPath(); ctx.moveTo(w*0.3,0); ctx.quadraticCurveTo(-w*0.3,b*3*u,-w*0.75,b*6*u); ctx.stroke(); } ctx.restore(); } } }
// ── 🕳️ con mồi của thứ dưới vực: run rẩy → bị cuốn, nhấc khỏi nước → lôi TUỘT qua mặt nước (cắt ở mặt nước, phần dưới nước vẽ trong _dlvQuai) ──
function _dlvVe(f,V,ve,goc){ const u=W/480, t=V.t, q=(t-DLV.KEO)/DLV.MAT; if(q>=1 || f.dead) return; const A=_dlvTay(V,f), om=A.om, r=_dlE((t-DLV.HIEN)/40)*(1-0.5*om), dy=q<0?0:A.h*2.9*Math.pow(q,1.7);
  ctx.save(); ctx.beginPath(); ctx.rect(-W,-H*2,W*3,H*2+V.y); ctx.ellipse(V.x,V.y,A.a*3.4,A.a*0.55,0,0,Math.PI*2); ctx.clip('nonzero'); ctx.translate(0,dy); _dlvTayVe(A,'S');
  ctx.save(); if(q<0){ ctx.translate(0,-A.nh); _dlvBar=ctx.getTransform(); ctx.translate(0,A.nh); } else _dlvBar='an'; const rx=Math.sin(t*1.9)*1.2*u*r, xo=om*(0.10*Math.sin(t*0.33)+0.05*A.d); ctx.translate(V.x+rx,V.y-A.h*0.35-A.nh+Math.sin(t*0.16)*1.5*u); ctx.rotate(xo); ctx.translate(-V.x,-(V.y-A.h*0.35)); try{ (om<0.02?ve:goc).call(f); } finally{ _dlvBar=null; ctx.restore(); }
  _dlvTayVe(A,'T'); ctx.restore();
  if(A.G>1){ const bot=_dlBot(), g=t-DLV.VOT; ctx.save(); const B=(x,R,al)=>{ ctx.save(); ctx.globalAlpha=al; ctx.translate(x,V.y+2*u); ctx.scale(1,0.30); ctx.rotate(t*0.02+x); ctx.drawImage(bot,-R,-R,R*2,R*2); ctx.restore(); }; B(A.p0[0],A.a*(1.0+0.4*_dlO(g/20)),0.55); if(q>-0.1) for(let i=-1;i<2;i++) B(V.x+i*A.a*1.2,A.a*(1.3+1.4*Math.max(0,q)),0.55*(1-Math.max(0,q)*0.6)); ctx.restore(); } }
// 🩸 (anh 30/12 "cho n thành màu đen đỏ xúc tu, giống của larry, màu con trong nước cũng thế, màu nước xem sao cho hợp") nước bình thường xanh → ngả dần sang đỏ máu đen theo đúng mức nó dâng lên
const _dlnHex=(a,b)=>{ const k=_dlE(_dlN.k/DLN_CHO), A=parseInt(a.slice(1),16), B=parseInt(b.slice(1),16); return '#'+[16,8,0].map(s=>Math.round((A>>s&255)*(1-k)+(B>>s&255)*k).toString(16).padStart(2,'0')).join(''); };
const _dlvToiK=()=>{ const V=dlVuc; return !V?0:V.xong?_dlE(1-Math.max(0,V.sau-90)/80):_dlE(V.t/30); };
// ── 🌑 shader độ sâu, đắp lên mặt nước đã vẽ ──
const DLV_FS=`
  uniform sampler2D src; uniform vec2 a,b,c; uniform float t,u,D,E,N;
  void main(){ float m=texture2D(src,uv).a; if(m<.02){ gl_FragColor=vec4(0.); return; }
    vec2 p=vec2(mix(a.x,b.x,uv.x),mix(b.y,a.y,uv.y)), q=(p-c)/u; q.y/=.86; float r=length(q), d=smoothstep(.12,.9,m);
    q+=(vec2(vn(q*.03+t*.3),vn(q*.03+9.-t*.27))-.5)*9.;                                   // nhìn xuyên mặt nước nên mọi thứ dưới sâu đều lay
    float vuc=smoothstep(235.,15.,r);                                                    // 0 mép → 1 tâm vực
    vec3 col=mix(mix(vec3(.020,.120,.215),vec3(.002,.016,.040),vuc),mix(vec3(.200,.014,.040),vec3(.036,.001,.010),vuc),N); float A=D*d*(.36+.46*vuc);
    float g=atan(q.y,q.x), s=vn(vec2(g*5.,t*.10))*.6+vn(vec2(g*13.+3.,t*.16))*.4;          // tia sáng rọi xuống, tắt dần khi vào sâu
    col+=mix(vec3(.10,.34,.46),vec3(.46,.07,.08),N)*pow(s,3.)*1.5*smoothstep(25.,210.,r)*(1.-E);
    float sn2=0.; for(int i=0;i<4;i++){ float z=fract(t*.075+float(i)*.25), k=mix(1.5,.12,z); vec2 y=q/k/19.+float(i)*17.; vec2 ce=floor(y); float h=h21(ce); vec2 f=fract(y)-.5-(vec2(h,h21(ce+7.))-.5)*.7; sn2+=smoothstep(.10,.02,length(f))*step(.62,h)*sin(3.1416*z)*(1.-z*.6); }   // bụi biển chìm dần vào tâm → thấy được là sâu
    col+=vec3(.45,.68,.78)*sn2*.55*D*(1.-.5*E); A=max(A,sn2*.35*D*d);
    col=mix(col,vec3(.62,.05,.06)*dot(col,vec3(.33))+vec3(.016,.0,.003),E); A=mix(A,.985*smoothstep(.03,.3,m),E);
    gl_FragColor=vec4(col*A,A); }`;
let _dlvCv=null, _dlvMoi=null;
function _dlvNuoc(M,dx0,dy0,dw,dh,T,sc,tm){ if(!window.VfxGL || !VfxGL.shader || !dlPools.length) return; const V=dlVuc, u=W/480; let R=0; for(const p of dlPools) R=Math.max(R,p.R);
  const D=_dlE((R-H*0.34)/(H*0.36)), E=_dlvToiK(), nk=_dlN.k; if(D<0.01 && E<=0 && nk<0.01) return; const w=(x,y)=>[(x-T.e)/sc,(y-T.f)/sc], k=Math.min(1,1.6/sc), rw=Math.max(8,Math.round(dw*k)), rh=Math.max(8,Math.round(dh*k));
  const c=V?[V.x,V.y]:[W/2,H*0.52];
  let out=null; try{ out=VfxGL.shader('dl_vuc',DLV_FS,rw,rh,{a:w(dx0,dy0),b:w(dx0+dw,dy0+dh),c,t:tm%600,u,D:Math.max(D,E),E:Math.max(E,0.9*_dlE((nk-0.28)/0.6)),N:_dlE(nk/DLN_CHO)},M); }catch(e){ console.warn(e); } if(!out) return;
  ctx.save(); _floorHoleClip(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(out,0,0,rw,rh,dx0,dy0,dw,dh); if(nk>0.02) _dlvQuai(V,M,dx0,dy0,dw,dh,T,sc,k); ctx.restore(); }
// 🐙 thứ dưới vực: to hơn sân, chỉ vệt sáng quét qua mới lộ da — mắt / miệng luôn chìm trong bóng
const DLQ_FS=`
  uniform sampler2D src; uniform vec2 a,b,c,l; uniform float t,S,ro,dd,gan,vis,li,lo;
  vec2 S2(vec2 q){ return vec2(q.x*.5+.5,.5-q.y*.5); }
  vec2 mau(vec2 q){ if(abs(q.x)>.995||abs(q.y)>.995) return vec2(0.); vec4 s=texture2D(src,S2(q)); return vec2(s.r*s.a,s.a); }
  void main(){ vec2 p=vec2(mix(a.x,b.x,uv.x),mix(b.y,a.y,uv.y)), w=p/S;
    vec2 q=(p-c)/S; q+=(vec2(vn(w*4.+t*.4),vn(w*4.+9.-t*.35))-.5)*.030; float cs=cos(ro), sn=sin(ro); q=vec2(cs*q.x+sn*q.y,-sn*q.x+cs*q.y); q.x*=dd;
    float k=smoothstep(.25,1.2,length(q-vec2(0.,-.45))); q+=k*vec2(sin(q.y*4.2-t*1.3+q.x*2.),cos(q.x*3.6+t*1.05))*.075;   // xúc tu uốn chậm, đầu gần như đứng yên
    float bl=mix(.020,.0035,gan); vec2 m=mau(q)*.44+(mau(q+vec2(bl,0.))+mau(q-vec2(bl,0.))+mau(q+vec2(0.,bl))+mau(q-vec2(0.,bl)))*.14; float g=m.x;
    vec2 h=(q*.5+.5); float bong=1.-.97*exp(-pow(length((h-vec2(.385,.295))*vec2(1.,1.15))/.075,4.))-.97*exp(-pow(length((h-vec2(.612,.295))*vec2(1.,1.15))/.075,4.)); bong*=1.-.98*exp(-pow(length((h-vec2(.505,.545))*vec2(1.25,.8))/.10,4.)); g*=max(bong,0.);
    vec2 v=(p-l)/S; v.x*=-dd; float an=atan(v.y,v.x), r=length(v), tia=pow(vn(vec2(an*8.,t*.16))*.62+vn(vec2(an*21.+4.,t*.23))*.38,2.2)*2.4*smoothstep(.0,.35,r);   // vệt sáng rọi chéo từ 1 góc
    float toi=exp(-r*r*1.05), suong=smoothstep(.22,.74,fbm(q*1.9+vec2(t*.10,-t*.07)));
    float lr=exp(-pow(length((q-vec2(-.17+.09*sin(t*.55),-.52+.08*sin(t*.37)))*vec2(1.1,.75))/.42,2.));                                       // chỗ được rọi: đỉnh đầu + gốc xúc tu, trôi chậm
    vec3 nen=vec3(.016,.001,.004)+vec3(.46,.040,.045)*tia*toi*.62*(1.-m.y*.42)+vec3(.15,.008,.018)*toi*(1.-m.y*.45)*suong;
    vec3 da=vec3(.95,.17,.13)*pow(g,1.7)*lr*lo*(.10+1.9*tia)*(.08+1.25*suong)*2.6+vec3(.14,.01,.02)*g*.12;
    float bui=0.; for(int i=0;i<3;i++){ float z=fract(t*.05+float(i)*.33); vec2 y=(p/S+vec2(z*.1,float(i)*3.))*mix(26.,11.,z), ce=floor(y); float h1=h21(ce); vec2 f=fract(y)-.5-(vec2(h1,h21(ce+7.))-.5)*.7; bui+=smoothstep(.09,.0,length(f))*step(.72,h1)*sin(3.1416*z); }
    da=da/(1.+da.r*.60); vec3 col=(nen+da)*li+vec3(.85,.30,.24)*bui*(.10+.5*tia*toi)*li; gl_FragColor=vec4(col*vis,vis); }`;
function _dlvQuai(V,M,dx0,dy0,dw,dh,T,sc,k){ if(!DLV_IMG.naturalWidth) return; const n=_dlN.k, d=_dlN.d, t=V?V.t+(V.xong?V.sau:0):-1, vis=_dlE(n/0.60)*0.97;
  const w=(x,y)=>[(x-T.e)/sc,(y-T.f)/sc], rw=Math.max(8,Math.round(dw*k)), rh=Math.max(8,Math.round(dh*k)), S=W*(0.50+0.38*Math.pow(n,0.8)), C=[W/2+d*W*(0.14+0.15*n),S*0.98-H*0.09+H*0.30*(1-n)]; let out=null;
  try{ out=VfxGL.shader('dl_quai',DLQ_FS,rw,rh,{a:w(dx0,dy0),b:w(dx0+dw,dy0+dh),c:C,l:[W/2-d*W*0.52,-H*0.12],t:(performance.now()/1000)%600+3,S,ro:d*0.20,dd:d,gan:n,lo:0.42+0.20*n+(t<0?0:0.44)*Math.exp(-Math.pow((t-DLV.KEO-6)/13,2)),vis:1,li:0.62+0.38*_dlE(n/0.7)},DLV_IMG); }catch(e){ console.warn(e); } if(!out) return;
  const c=_dlvCv||(_dlvCv=document.createElement('canvas')); if(c.width!==rw||c.height!==rh){ c.width=rw; c.height=rh; } const g=c.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.globalAlpha=1; g.clearRect(0,0,rw,rh); g.drawImage(out,0,0,rw,rh);
  const q=V?(V.t-DLV.KEO-9)/(DLV.CHET-DLV.KEO-9):-1, L=V&&V.o._lastSprite; if(q>0 && q<1 && L && L.img){   // con mồi chìm dần về phía nó, bé xíu, tối dần
    const m=_dlvMoi||(_dlvMoi=document.createElement('canvas')); m.width=m.height=160; const e=m.getContext('2d'), z=150/Math.max(L.dw,L.dh); e.translate(80,80); if(L.fl) e.scale(-1,1); try{ e.drawImage(L.img,L.sx,L.sy,L.sw,L.sh,-L.dw*z/2,-L.dh*z/2,L.dw*z,L.dh*z); }catch(_){ } e.setTransform(1,0,0,1,0,0); e.globalCompositeOperation='source-atop'; e.globalCompositeOperation='multiply'; e.fillStyle='#b8403a'; e.drawImage(m,0,0); e.globalCompositeOperation='source-atop'; e.fillStyle=`rgba(38,2,7,${0.62+0.34*q})`; e.fillRect(0,0,160,160);
    const s=_dlO(q), X=V.x+(C[0]-V.x)*s, Y=V.y+(C[1]+S*0.10-V.y)*s, R=Math.max(L.dw,L.dh)*0.53*(0.86*Math.pow(1-q,1.3)+0.07); g.setTransform(sc*k,0,0,sc*k,(T.e-dx0)*k,(T.f-dy0)*k); g.globalAlpha=1-Math.pow(q,4); g.translate(X,Y); g.rotate(d*(0.5+q*1.6)); g.drawImage(m,-R,-R,R*2,R*2); g.globalAlpha=1; }
  g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='destination-in'; g.drawImage(M,0,0,dw,dh,0,0,rw,rh); g.globalCompositeOperation='source-over'; ctx.save(); ctx.globalAlpha=vis; ctx.drawImage(c,0,0,rw,rh,dx0,dy0,dw,dh); ctx.restore(); }
function _dlvToi(){ const E=_dlvToiK(); if(E<=0) return; ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle=`rgba(12,0,3,${0.62*E})`; ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height); ctx.restore(); }   // cả sân tối theo
function _dlvBong(){ const V=dlVuc; if(!V) return; const u=W/480, g0=V.t+(V.xong?V.sau:0)-DLV.KEO-6; if(g0<0) return; ctx.save();   // 🫧 chỉ còn bong bóng nổi lên, thưa dần rồi im
  for(let i=0;i<26;i++){ const h=k=>_skH(i*9.1+k*4.7+V.x), g=g0-h(1)*h(1)*95; if(g<0||g>46) continue; const q=g/46, x=V.x+(h(2)-0.5)*V.sz*1.3*(0.5+q)+Math.sin(g*0.3+i)*2*u, y=V.y+(h(3)-0.5)*V.sz*0.5-q*7*u, r=(1.2+3.4*h(4))*u*(0.35+0.65*q); ctx.globalAlpha=0.75*Math.sin(Math.PI*Math.min(1,q*1.02)); ctx.strokeStyle='rgba(190,225,240,0.95)'; ctx.lineWidth=0.9*u; ctx.beginPath(); ctx.ellipse(x,y,r,r*0.86,0,0,Math.PI*2); ctx.stroke(); ctx.fillStyle='rgba(235,248,255,0.9)'; ctx.beginPath(); ctx.arc(x-r*0.35,y-r*0.35,r*0.2,0,Math.PI*2); ctx.fill(); }
  ctx.restore(); }
