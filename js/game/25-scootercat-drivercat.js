
// ==================== 🛵🔥 SCOOTER CAT ====================
// Chạy xe máy: nhanh hơn meme thường 20%, dội tường thì ưu tiên bẻ lái TRÁNH hướng có địch. Mỗi khi khoảng cách
// tới địch vừa lọt vào mốc cố định (SC_DRIFT_D) thì DRIFT: cua vòng cung thật nhanh rồi lia thẳng vào địch — 100 +
// hất văng xa (chỉ đẩy, không dame đập tường). Vệt cua để lại lửa cháy 3s: địch chạm vào dính cháy 20/s trong 3s,
// chạm lại lửa là đặt lại đủ 3s.
// ⚠️ mốc drift tính theo KHOẢNG HỞ giữa 2 thân (không phải tâm-tâm): 1vs1 hai thân đã rộng ~130 cộng lại, đo tâm-tâm
//    170 thì vừa drift đã chạm, cua không kịp vòng (vệt lửa chỉ 2 điểm)
const SC_SPD=1.2, SC_DRIFT_S=1.2, SC_HIT=100, SC_KNOCK=15;   // SC_DRIFT_S: 1 cú drift kéo dài 1.2s thật
const _scDriftT=()=>Math.round(SC_DRIFT_S*_egTps());
let _scDriftId=0;
const SC_SWEEPS=[Math.PI*0.5,Math.PI*0.75,Math.PI], SC_CORNER_Z=0.3, SC_ARC_R=0.9;   // lia vòng cung: chọn đường cua DÀI NHẤT (bán kính × góc quét) vừa sàn — sàn rộng thì cua rộng; vùng góc = 30% cạnh sàn, bán kính tối đa 0.9 cạnh sàn
const SC_RAGE_HP=0.5, SC_RAGE_SPD=1.5, SC_DRIFT_CD_S=2;   // dưới 50% máu: bật nhạc Gas Gas Gas + nhanh thêm 50% + drift KHÔNG còn hồi chiêu · bình thường: drift xong chờ 2s
let _scGasMusic=null;
// 🛵 tiếng máy xe chạy thường: lặp nhỏ nhỏ; tắt tiếng lúc đang drift (đã có tiếng drift riêng)
const SC_MOTOR_VOL=0.3, SC_REV=[[3.8,4.5],[9.5,9.85]];   // 2 đoạn VẶN GA trong file (giây) → xe bốc đầu nhẹ đúng lúc đó
let _scMotorSfx=null;
function _scMotorTick(f){
  if(!_scMotorSfx){ try{ const a=AUDIO_SAMPLES['sc_motor']; if(!a) return;
      _scMotorSfx=a.cloneNode(); _scMotorSfx.loop=true; _scMotorSfx.volume=SC_MOTOR_VOL; _mixRoute(_scMotorSfx); _scMotorSfx.play().catch(()=>{}); _trackLongSfx(_scMotorSfx,'sc_motor');
    }catch(e){ _scMotorSfx=null; return; } }
  const want=f._scDrift?0:SC_MOTOR_VOL; try{ _scMotorSfx.volume+=(want-_scMotorSfx.volume)*0.2; }catch(e){}
}
function _scStopMotor(){ if(_scMotorSfx){ try{ _scMotorSfx.pause(); _scMotorSfx.currentTime=0; }catch(e){} _longSfx.delete(_scMotorSfx); _scMotorSfx=null; } }
// mức "bốc đầu" 0..1 theo đúng vị trí đang phát trong file tiếng máy (nhô lên mượt rồi hạ xuống trong mỗi đoạn vặn ga)
function _scRevAmt(){
  let ts; try{ ts=(_scMotorSfx && !_scMotorSfx.paused) ? _scMotorSfx.currentTime : (tick/_egTps())%10.27; }catch(e){ return 0; }
  for(const [a,b] of SC_REV){ if(ts>=a && ts<=b){ const u=(ts-a)/(b-a); return Math.sin(Math.PI*Math.min(1,u*1.3)); } }
  return 0;
}
function _scStartGas(){
  if(_scGasMusic) return;
  try{ const a=AUDIO_SAMPLES['sc_gas']; if(!a) return;
    _scGasMusic=a.cloneNode(); _scGasMusic.loop=true; _scGasMusic.volume=0.85;
    _registerBgMusic(_scGasMusic,0.85); _mixRoute(_scGasMusic); _scGasMusic.play().catch(()=>{});
  }catch(e){ _scGasMusic=null; }
}
const SC_FIRE_LIFE=180, SC_FIRE_R=21, SC_BURN_T=180, SC_BURN_TICK=10;   // cháy tính mỗi 0.5s → 10/nhịp = 20/s
let scFires=[];   // {x,y,t0,owner,team}
// 🛵 dáng xe máy: drift nghiêng cả xe quanh bánh xe (như tay đua mô tô cua gắt); chạy thường thì máy rung nhẹ + ống xả nhả khói
const SC_LEAN=0.6, SC_VIB=0.012, SC_EXH=[0.037,0.778], SC_REAR=[0.15,0.86];   // SC_REAR: chỗ bánh sau chạm đất   // SC_EXH: miệng ống xả trên ảnh (tỉ lệ khung ảnh đã cắt sát)
let scPuffs=[];   // {x,y,vx,vy,t,T,r}
// ==================== 🚦 DRIVER CAT — Ô TÔ / XE BUS / TÀU HOẢ ====================
// Đèn đỏ → xe tới, bốc ngẫu nhiên: ô tô (150) · xe bus (250) · tàu hoả (1 đầu máy + 4 toa, cuốn địch theo
// như đàn Uganda: mỗi lần va 100 dame, còn bị cuốn thì cứ 0.5s ăn thêm 100). Tỉ lệ 60 / 25 / 15%.
const DRV_CAR_CD=Math.round(3*60*GAME_SPEED*TIME_SCALE);   // 🚦 hồi gọi xe: đúng 3s thật
const DRV_TRAIN_W=1520, DRV_TRAIN_H=214, DRV_TRAIN_CHIMNEY=0.05, DRV_TRAIN_HIT_FR=30;   // sprite tàu (2×): ống khói ở 5% chiều dài tính từ mũi · tàu cuốn: 0.5s (30 khung) 1 lần dame
const DRV_KIND={ car:{dmg:150,len:57,hh:57,spd:1,p:0.70}, bus:{dmg:250,len:57,hh:57,spd:0.9,p:0.25}, train:{dmg:100,len:540,hh:69,spd:1.05,p:0.05} };
// 🚂 tiếng tàu dài 6.6s mà tàu chỉ chạy ngang sân ~1.5s → phát lúc tàu tới, tàu ra khỏi sân thì nhỏ dần trong ~0.6s rồi tắt
let _drvFadeSfx=[];
function _drvTrainSound(car){ const a=AUDIO_SAMPLES['drv_train']; if(!a || !car) return;
  try{ const c=a.cloneNode(); c.volume=1; _mixRoute(c); c.play().catch(()=>{}); _trackLongSfx(c,'drv_train'); car._sfx=c; }catch(e){} }
function _drvSfxTick(){ for(let i=_drvFadeSfx.length-1;i>=0;i--){ const c=_drvFadeSfx[i]; try{ c.volume=Math.max(0,c.volume-0.03); if(c.volume<=0.001){ c.pause(); _longSfx.delete(c); _drvFadeSfx.splice(i,1); } }catch(e){ _drvFadeSfx.splice(i,1); } } }
// 🎲 tỉ lệ gốc: xe con 70 · bus 25 · tàu 5. Mỗi lần ra XE CON → lượt sau tàu +5% (lấy bớt phần xe con, bus giữ nguyên);
//    ra TÀU thì tỉ lệ tàu về lại 5%. Cộng dồn riêng cho từng Driver Cat (f._drvTrainUp).
const DRV_TRAIN_STEP=0.05;
function _drvPickKind(f){
  const up=(f&&f._drvTrainUp)||0, pT=Math.min(1-DRV_KIND.bus.p, DRV_KIND.train.p+up), pB=DRV_KIND.bus.p, pC=Math.max(0,1-pT-pB);
  const r=Math.random(), k = r<pC?'car' : r<pC+pB?'bus' : 'train';
  if(f){ if(k==='car') f._drvTrainUp=up+DRV_TRAIN_STEP; else if(k==='train') f._drvTrainUp=0; }
  return k;
}
function _drvRR(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
function _drvWheel(g,x,y,r,rim){ g.fillStyle='#1b1b1b'; g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill(); g.fillStyle=rim||'#9e9e9e'; g.beginPath(); g.arc(x,y,r*0.55,0,Math.PI*2); g.fill(); g.fillStyle='#424242'; g.beginPath(); g.arc(x,y,r*0.18,0,Math.PI*2); g.fill(); }
let _drvBusCv=null, _drvTrainCv=null;
// 🚗🚌 ảnh xe user gửi (thư mục car/, đã tách nền, mũi xe quay TRÁI) — vẽ ĐÚNG CỠ icon ô tô cũ: dài 0.9×114, tâm lệch lên 6% như emoji cũ
const DRV_CAR_IMGS=[
  'assets/img/drivercat/DRV_CAR_IMGS_0.webp',
  'assets/img/drivercat/DRV_CAR_IMGS_1.webp',
  'assets/img/drivercat/DRV_CAR_IMGS_2.webp',
  'assets/img/drivercat/DRV_CAR_IMGS_3.webp',
  'assets/img/drivercat/DRV_CAR_IMGS_4.webp'
].map(src=>{ const im=new Image(); im.src=src; return im; });
const DRV_BUS_IMG=new Image(); DRV_BUS_IMG.src='assets/img/drivercat/DRV_BUS_IMG.webp';
const DRV_ICON_MUL=2.2, DRV_BUS_MUL=1.5;   // 🚗🚌 xe to hơn icon cũ 2.2 lần · xe bus to thêm 50% nữa
const _drvVisLen=car=>DRV_ICON_LEN*(car.kind==='bus'?DRV_BUS_MUL:1);   // chiều dài hình xe (ô tô / bus)
const DRV_BUS_TEXT=[219, 95, 138, 23], DRV_ICON_LEN=114*0.9*DRV_ICON_MUL, DRV_ICON_DY=-114*0.06*DRV_ICON_MUL;   // vùng chữ SCHOOL BUS (px ảnh) · chiều dài + độ lệch tâm của icon ô tô cũ
let _drvBusFlipCv=null;
function _drvBusFlip(){   // bản quay mũi sang PHẢI mà chữ "SCHOOL BUS" vẫn đọc xuôi (lật cả xe rồi dán lại vùng chữ gốc)
  if(_drvBusFlipCv) return _drvBusFlipCv; const im=DRV_BUS_IMG; if(!(im.complete&&im.naturalWidth)) return null;
  const w=im.naturalWidth, h=im.naturalHeight, c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d');
  g.translate(w,0); g.scale(-1,1); g.drawImage(im,0,0); g.setTransform(1,0,0,1,0,0);
  const [tx,ty,tw,th]=DRV_BUS_TEXT; g.clearRect(w-tx-tw,ty,tw,th); g.drawImage(im,tx,ty,tw,th,w-tx-tw,ty,tw,th);
  _drvBusFlipCv=c; return c;
}
// 🚌 xe bus thành phố (vẽ ở 2×, mũi xe bên TRÁI): thân vàng, sọc đỏ, dãy kính, cửa đôi, đèn pha, 2 bánh
function _drvBusSprite(){
  if(_drvBusCv) return _drvBusCv;
  const c=document.createElement('canvas'); c.width=520; c.height=230; const g=c.getContext('2d'); g.lineJoin='round';
  g.fillStyle='rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(260,208,240,14,0,0,Math.PI*2); g.fill();   // bóng đổ
  const bg=g.createLinearGradient(0,20,0,190); bg.addColorStop(0,'#ffe082'); bg.addColorStop(0.5,'#fbc02d'); bg.addColorStop(1,'#f57f17');
  _drvRR(g,14,22,492,170,26); g.fillStyle=bg; g.fill(); g.strokeStyle='#5d4000'; g.lineWidth=4; g.stroke();
  g.fillStyle='#d32f2f'; g.fillRect(16,128,488,16);                                    // sọc đỏ ngang thân
  _drvRR(g,26,40,64,84,14); g.fillStyle='#1e3a5f'; g.fill();                           // kính lái (mũi xe)
  for(let i=0;i<6;i++){ _drvRR(g,104+i*64,44,54,58,8); g.fillStyle='#22476e'; g.fill();  // dãy cửa sổ khách
    g.fillStyle='rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(108+i*64,48); g.lineTo(128+i*64,48); g.lineTo(110+i*64,92); g.closePath(); g.fill(); }
  g.fillStyle='rgba(255,255,255,0.4)'; g.beginPath(); g.moveTo(32,46); g.lineTo(58,46); g.lineTo(34,100); g.closePath(); g.fill();
  _drvRR(g,104,110,60,74,6); g.fillStyle='#3e2a00'; g.fill(); g.fillStyle='#22476e'; g.fillRect(110,116,22,40); g.fillRect(136,116,22,40);   // cửa đôi
  g.fillStyle='#fff8e1'; _drvRR(g,16,150,22,20,6); g.fill(); g.fillStyle='#ff5252'; _drvRR(g,486,150,18,22,5); g.fill();   // đèn pha / đèn hậu
  g.fillStyle='#424242'; g.fillRect(14,176,40,10); g.fillRect(470,176,36,10);           // cản
  for(const wx of [110,400]){ g.fillStyle='#5d4000'; g.beginPath(); g.arc(wx,190,40,Math.PI,0); g.fill(); _drvWheel(g,wx,192,32); }
  _drvBusCv=c; return c;
}
// 🚂 tàu hoả hơi nước (vẽ ở 2×, mũi bên TRÁI): ĐẦU MÁY (lưỡi gạt, xi lanh, buồng khói cửa tròn tán đinh, đèn pha, ống khói loe,
//    nồi hơi có đai, vòm đồng, còi, buồng lái sáng đèn, bánh dẫn động có nan + đối trọng + thanh truyền) → TOA THAN → 4 TOA KHÁCH
//    (cửa sổ sáng đèn, chỉ vàng, mái cong có ống thông gió, lan can 2 đầu, giá bánh có nan, móc nối).
function _drvSpoke(g,x,y,r,rim,n){   // bánh xe có nan hoa
  g.fillStyle='#151515'; g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill();
  g.fillStyle=rim; g.beginPath(); g.arc(x,y,r*0.84,0,Math.PI*2); g.fill();
  g.fillStyle='#3a0d0d'; g.beginPath(); g.arc(x,y,r*0.7,0,Math.PI*2); g.fill();
  g.strokeStyle=rim; g.lineWidth=Math.max(2,r*0.1); for(let k=0;k<n;k++){ const a=k*Math.PI*2/n; g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.cos(a)*r*0.72,y+Math.sin(a)*r*0.72); g.stroke(); }
  g.fillStyle='#d4af37'; g.beginPath(); g.arc(x,y,r*0.2,0,Math.PI*2); g.fill(); g.fillStyle='#5d4a14'; g.beginPath(); g.arc(x,y,r*0.08,0,Math.PI*2); g.fill();
}
function _drvRivets(g,x0,x1,y,step,c){ g.fillStyle=c||'rgba(255,255,255,0.35)'; for(let x=x0;x<=x1;x+=step){ g.beginPath(); g.arc(x,y,1.8,0,Math.PI*2); g.fill(); } }
function _drvTrainSprite(){
  if(_drvTrainCv) return _drvTrainCv;
  const W2=DRV_TRAIN_W, H2=DRV_TRAIN_H, c=document.createElement('canvas'); c.width=W2; c.height=H2; const g=c.getContext('2d'); g.lineJoin='round'; g.lineCap='round';
  g.fillStyle='rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(W2/2,206,W2/2-10,7,0,0,Math.PI*2); g.fill();
  // ===== ĐẦU MÁY (0..320)
  g.fillStyle='#3b3b3b'; g.beginPath(); g.moveTo(4,198); g.lineTo(46,150); g.lineTo(58,150); g.lineTo(58,198); g.closePath(); g.fill();   // lưỡi gạt
  g.strokeStyle='#8a8a8a'; g.lineWidth=2.2; for(let k=0;k<5;k++){ const x=14+k*9; g.beginPath(); g.moveTo(x,198); g.lineTo(x+ (46-x)*0.6, 160+k*1.5); g.stroke(); }
  g.fillStyle='#4a4a4a'; _drvRR(g,40,140,64,30,10); g.fill(); g.strokeStyle='#202020'; g.lineWidth=2; g.stroke();   // xi lanh
  _drvRivets(g,48,98,146,8);
  const bo=g.createLinearGradient(0,70,0,152); bo.addColorStop(0,'#5a5a5a'); bo.addColorStop(0.35,'#2a2a2a'); bo.addColorStop(1,'#0c0c0c');
  _drvRR(g,94,72,150,80,30); g.fillStyle=bo; g.fill();                                                  // nồi hơi
  for(const bx of [128,170,212]){ g.fillStyle='#b71c1c'; g.fillRect(bx,72,7,80); g.fillStyle='#d4af37'; g.fillRect(bx+1,72,2,80); }   // đai đỏ chỉ vàng
  g.fillStyle='rgba(255,255,255,0.12)'; g.fillRect(100,80,140,8);                                        // ánh sáng dọc nồi hơi
  const sb=g.createLinearGradient(0,66,0,156); sb.addColorStop(0,'#444'); sb.addColorStop(1,'#111');
  _drvRR(g,46,66,58,90,14); g.fillStyle=sb; g.fill();                                                    // buồng khói
  g.fillStyle='#1d1d1d'; g.beginPath(); g.ellipse(48,111,12,40,0,0,Math.PI*2); g.fill(); g.strokeStyle='#777'; g.lineWidth=2.5; g.stroke();   // cửa tròn
  for(let k=0;k<10;k++){ const a=k*Math.PI*2/10; g.fillStyle='#9e9e9e'; g.beginPath(); g.arc(48+Math.cos(a)*9,111+Math.sin(a)*33,1.8,0,Math.PI*2); g.fill(); }
  g.fillStyle='#d4af37'; _drvRR(g,40,104,16,14,3); g.fill(); g.fillStyle='#3a2a00'; g.font='bold 10px Arial'; g.fillText('07',41,115);   // biển số
  g.fillStyle='#2a2a2a'; _drvRR(g,52,48,24,20,4); g.fill(); g.fillStyle='#fff3b0'; g.beginPath(); g.arc(56,58,8,0,Math.PI*2); g.fill();   // đèn pha
  const lg=g.createRadialGradient(56,58,2,56,58,22); lg.addColorStop(0,'rgba(255,245,180,0.7)'); lg.addColorStop(1,'rgba(255,245,180,0)'); g.fillStyle=lg; g.beginPath(); g.arc(56,58,22,0,Math.PI*2); g.fill();
  g.fillStyle='#161616'; g.beginPath(); g.moveTo(66,70); g.lineTo(70,34); g.quadraticCurveTo(62,22,58,12); g.lineTo(102,12); g.quadraticCurveTo(98,22,90,34); g.lineTo(94,70); g.closePath(); g.fill();   // ống khói loe miệng
  g.fillStyle='#b71c1c'; g.fillRect(56,8,48,8); g.fillStyle='#d4af37'; g.fillRect(56,14,48,2);
  const dg=g.createLinearGradient(0,40,0,74); dg.addColorStop(0,'#ffe08a'); dg.addColorStop(0.5,'#c9962b'); dg.addColorStop(1,'#7a5a14');
  g.fillStyle=dg; g.beginPath(); g.moveTo(140,74); g.quadraticCurveTo(140,44,158,44); g.quadraticCurveTo(176,44,176,74); g.fill();   // vòm hơi (đồng thau)
  g.fillStyle='#222'; g.beginPath(); g.moveTo(190,74); g.quadraticCurveTo(190,52,204,52); g.quadraticCurveTo(218,52,218,74); g.fill(); g.fillStyle='#d4af37'; g.fillRect(190,64,28,3);   // vòm cát
  g.fillStyle='#d4af37'; g.fillRect(228,48,5,24); g.beginPath(); g.ellipse(230,46,6,4,0,0,Math.PI*2); g.fill();   // còi hơi
  g.fillStyle='#5f5f5f'; g.fillRect(40,152,282,7); g.fillStyle='#b71c1c'; g.fillRect(40,157,282,3);       // sàn chạy
  g.strokeStyle='#c9c9c9'; g.lineWidth=2; g.beginPath(); g.moveTo(100,96); g.lineTo(238,96); g.stroke();    // tay vịn
  const cb=g.createLinearGradient(0,40,0,156); cb.addColorStop(0,'#b52020'); cb.addColorStop(1,'#6d0f0f');
  _drvRR(g,238,44,82,112,6); g.fillStyle=cb; g.fill(); g.strokeStyle='#3a0606'; g.lineWidth=3; g.stroke();   // buồng lái
  g.fillStyle='#141414'; _drvRR(g,230,34,98,14,6); g.fill();                                              // mái hiên
  const wl=g.createLinearGradient(0,60,0,104); wl.addColorStop(0,'#fff1b8'); wl.addColorStop(1,'#f0b54a');
  _drvRR(g,252,60,52,44,8); g.fillStyle=wl; g.fill(); g.strokeStyle='#d4af37'; g.lineWidth=3; g.stroke();
  g.strokeStyle='#d4af37'; g.lineWidth=2; g.strokeRect(244,114,70,30);
  // bánh + thanh truyền
  _drvSpoke(g,82,180,18,'#b71c1c',8);
  for(const wx of [138,200,262]) _drvSpoke(g,wx,174,32,'#c62828',12);
  _drvSpoke(g,306,184,16,'#b71c1c',8);
  for(const wx of [138,200,262]){ g.fillStyle='#7a1010'; g.beginPath(); g.arc(wx,174,24,-0.6,0.9); g.lineTo(wx,174); g.closePath(); g.fill(); }   // đối trọng
  g.strokeStyle='#d9d9d9'; g.lineWidth=7; g.beginPath(); g.moveTo(138,186); g.lineTo(262,186); g.stroke();      // thanh nối bánh
  g.strokeStyle='#b0b0b0'; g.lineWidth=6; g.beginPath(); g.moveTo(96,156); g.lineTo(200,186); g.stroke();       // thanh truyền từ xi lanh
  g.fillStyle='#e0e0e0'; for(const wx of [138,200,262]){ g.beginPath(); g.arc(wx,186,5,0,Math.PI*2); g.fill(); }
  // ===== TOA THAN (330..460)
  g.fillStyle='#3a3a3a'; g.fillRect(320,150,14,6);
  const tg=g.createLinearGradient(0,70,0,168); tg.addColorStop(0,'#2b2b2b'); tg.addColorStop(1,'#0e0e0e');
  _drvRR(g,334,74,126,94,6); g.fillStyle=tg; g.fill(); g.strokeStyle='#d4af37'; g.lineWidth=2; g.strokeRect(342,88,110,64);
  g.fillStyle='#0a0a0a'; for(let k=0;k<9;k++){ g.beginPath(); g.arc(346+k*13,74,9+((k*7)%5),Math.PI,0); g.fill(); }   // đống than
  g.fillStyle='rgba(120,120,120,0.5)'; for(let k=0;k<9;k++){ g.beginPath(); g.arc(344+k*13,70,2,0,Math.PI*2); g.fill(); }
  _drvRivets(g,340,454,80,10);
  g.fillStyle='#1b1b1b'; g.fillRect(338,168,118,8);
  for(const wx of [360,396,432]) _drvSpoke(g,wx,184,16,'#7a7a7a',8);
  // ===== 4 TOA KHÁCH
  for(let k=0;k<4;k++){ const x0=474+k*262, w=250;
    g.fillStyle='#4a4a4a'; g.fillRect(x0-16,150,18,7); g.fillStyle='#2a2a2a'; g.beginPath(); g.arc(x0-7,153,5,0,Math.PI*2); g.fill();   // móc nối
    const rg=g.createLinearGradient(0,26,0,48); rg.addColorStop(0,'#8d7b6a'); rg.addColorStop(1,'#4e4036');
    g.fillStyle=rg; g.beginPath(); g.moveTo(x0-4,48); g.quadraticCurveTo(x0+w/2,16,x0+w+4,48); g.closePath(); g.fill();   // mái cong
    g.fillStyle='#3e322a'; for(let v=0;v<4;v++) _drvRR(g,x0+36+v*58,24,14,10,3), g.fill();                    // ống thông gió
    const cg=g.createLinearGradient(0,46,0,152); cg.addColorStop(0,'#388e3c'); cg.addColorStop(0.6,'#1f6b26'); cg.addColorStop(1,'#124417');
    _drvRR(g,x0,46,w,106,6); g.fillStyle=cg; g.fill(); g.strokeStyle='#0b2e0f'; g.lineWidth=3; g.stroke();
    g.fillStyle='#164d1b'; g.fillRect(x0,118,w,34);                                                         // tấm thân dưới sẫm
    g.strokeStyle='#d4af37'; g.lineWidth=2; g.beginPath(); g.moveTo(x0+4,56); g.lineTo(x0+w-4,56); g.moveTo(x0+4,118); g.lineTo(x0+w-4,118); g.moveTo(x0+4,146); g.lineTo(x0+w-4,146); g.stroke();   // chỉ vàng
    for(let p=0;p<4;p++){ g.strokeStyle='rgba(212,175,55,0.6)'; g.strokeRect(x0+22+p*54,124,44,16); }       // ô panel dưới
    for(let d of [0,1]){ const dx=d?x0+w-26:x0+8; _drvRR(g,dx,62,18,80,4); g.fillStyle='#12441a'; g.fill(); g.strokeStyle='#d4af37'; g.lineWidth=1.5; g.stroke(); g.fillStyle='#fff1b8'; g.fillRect(dx+4,68,10,22); }   // cửa 2 đầu
    for(let wi=0;wi<5;wi++){ const wx=x0+34+wi*38;
      const gl=g.createLinearGradient(0,64,0,104); gl.addColorStop(0,'#fff6cf'); gl.addColorStop(1,'#f2b84d');
      _drvRR(g,wx,64,28,40,6); g.fillStyle=gl; g.fill(); g.strokeStyle='#d4af37'; g.lineWidth=2; g.stroke();
      g.fillStyle='rgba(120,40,30,0.55)'; g.fillRect(wx+2,66,8,36); g.fillRect(wx+18,66,8,36);             // rèm cửa
      g.fillStyle='rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(wx+4,66); g.lineTo(wx+12,66); g.lineTo(wx+4,84); g.closePath(); g.fill(); }
    g.strokeStyle='#2a2a2a'; g.lineWidth=2.5; for(const ex of [x0-2,x0+w+2]){ g.beginPath(); g.moveTo(ex,100); g.lineTo(ex,150); g.stroke(); }   // lan can 2 đầu
    g.fillStyle='#1b1b1b'; g.fillRect(x0+6,152,w-12,10);
    for(const bx of [x0+52,x0+w-52]){ g.fillStyle='#262626'; _drvRR(g,bx-34,160,68,12,4); g.fill(); _drvSpoke(g,bx-18,180,15,'#7a7a7a',8); _drvSpoke(g,bx+18,180,15,'#7a7a7a',8); }
  }
  _drvTrainCv=c; return c;
}
