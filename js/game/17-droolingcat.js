// ==================== 🤤💧 DROOLING CAT — DÃI NHỎ TỪ MỒM, ĐỌNG THÀNH VŨNG NƯỚC (piranha → cá mập) ====================
// (skill vũng dãi cũ của Wet Cat chuyển hẳn sang đây rồi sửa lại; Wet Cat giờ là mưa + sét — xem khối WET CAT bên dưới)
// • Dãi nhỏ giọt từ MỒM rơi thẳng xuống đất ngay dưới chân, nhịp nhanh dần (×DL_RATE_UP mỗi giọt, trần DL_RATE_MAX giọt/s);
//   nhỏ đủ nhanh (≥ DL_STREAM_RATE giọt/s) thì thành DÒNG liền từ mồm xuống đất, dòng càng lâu càng to.
// • Giọt / dòng KHÔNG gây dame — rơi xuống đất rồi CHẢY về GIỮA SÀN, dồn thành 1 vũng nước xanh trong ở giữa, to dần (cộng DIỆN TÍCH).
// • Trong vũng: địch mất 20 máu mỗi 0.5s; Drooling Cat hồi 10 máu/s.
// • Từ giây 8: piranha — địch ngâm nước LIÊN TỤC 3s thì 1 con nhảy lên cắn thêm 80 (ngâm tiếp 3s nữa lại 1 con).
// • Từ giây 15: piranha đổi thành cá mập — vây cá bơi chậm trong vũng; địch chạm vây thì cá ngoi lên cắn 200
//   và khoét mất miếng thịt ĐÚNG chỗ bị cắn (cùng cơ chế vết gặm Friend: _biteHoles / _biteMask).
// Quân triệu hồi có máu ăn đủ y như meme (dame vũng, piranha, cá mập).
const DL_TPS=60*GAME_SPEED*TIME_SCALE;            // tick logic mỗi GIÂY THẬT (≈72, không phải 60)
const DL_RATE0=1.0, DL_RATE_UP=1.09, DL_RATE_MAX=10, DL_STREAM_RATE=5, DL_FALL_T=9;   // 🤤 lúc đầu nhỏ từng sợi dãi dài · giây 9 thành dòng rồi THÁC (30/12: 13 → 9 để kịp tràn sàn trong trận)
// 🌊 NHỊP NƯỚC DÂNG: diện tích vũng bám theo đường cong A(t) = A_đầy·(t/DL_FULL_T)^DL_FULL_POW — lúc đầu dâng chậm, càng về sau
//    nước chảy càng nhiều, tới đúng giây DL_FULL_T thì phủ KÍN cả sàn; đầy rồi thì tràn qua viền sàn đổ xuống dưới như chậu đầy nước (dlTran).
//    Mỗi giọt mang đúng phần nước còn thiếu so với đường cong (tính trước DL_FLOW_LEAD giây — thời gian giọt chảy từ chân tới giữa),
//    nên dù mèo bị choáng / nhịp nhỏ lệch đi thì vũng vẫn đầy đúng hẹn, không vọt quá.
const DL_FULL_T=20, DL_FULL_POW=2.5, DL_FLOW_LEAD=1.2, DL_DROP_MIN=150, DL_VOL_DROP=900, DL_VOL_STREAM=3500, DL_VOL_FALL=11000;   // 💧 nước mỗi giọt (diện tích): giọt · dòng · thác
function _dlFullR(){ return Math.hypot(W/2,(H/2)/DL_POOL_SQ)*1.08; }      // bán kính vũng phủ kín 4 góc sàn (trừ hao mép gợn)
function _dlFullA(){ const R=_dlFullR(); return Math.PI*R*R; }
const DL_DRIP_K=1.15;                             // 💧 nhịp nước rơi nhanh hơn 15% (anh dặn 14/11)
const DL_DROP_K=1.2, DL_GROW_K=1.2;               // 💧 giọt dãi to hơn 20% · 🌊 mỗi giọt đổ thêm 20% nước → vũng lan nhanh hơn 20%
const DL_POOL_SQ=0.6;                             // vũng nằm trên MẶT SÀN → dẹt theo chiều dọc (phối cảnh)
const DL_POOL_DMG=30, DL_POOL_HEAL=10;            // dame vũng mỗi nhịp 0.5s (10 → 20 theo yêu cầu 29/10 → 30 anh nâng 14/11) · hồi máu mỗi giây
const DL_PIRANHA_AT=1e9, DL_SHARK_AT=10,   // (đã bỏ piranha) · cá mập từ giây 10
 /*cũ*/ DL_PIRANHA_OLD=8, DL_SOAK=3, DL_PIRANHA_DMG=80, DL_SHARK_DMG=200;
const DL_FIN_SPD=1.5, DL_FIN_K=4.2, DL_FIN_REACH=58, DL_FIN_AGGRO=170, DL_FIN_CD=2, DL_SHARK_HOLD=1.5, DL_SHARK_TICK=0.5, DL_SHARK_TICK_DMG=70;   // 🦈 ngoạm rồi GIẰNG CO 1.5s, mỗi 0.5s −70             // vây bơi chậm; cắn xong 2.5s sau mới có vây mới
// 👄 vị trí 2 MỒM (2 con mèo trong ảnh: xám bên trái, kem bên phải) theo khung ảnh đang vẽ (u,v: 0..1)
const DL_MOUTH=[0.5,0.68], DL_MOUTHS=[[0.26,0.215],[0.69,0.235]];
// 👄 vị trí 2 mồm THEO TỪNG KHUNG (đo bằng dò ảnh: 2 con lắc lư thở nên mồm xê dịch tới ~13px giữa các khung)
const DL_MOUTH_FR=[[[0.2597,0.2143],[0.6878,0.2327]],[[0.2376,0.2143],[0.6519,0.2442]],[[0.2762,0.2212],[0.6796,0.2442]],[[0.2597,0.212],[0.6768,0.2396]],[[0.2486,0.2143],[0.6657,0.2442]],[[0.2569,0.212],[0.6768,0.235]]];
// 🦈 cá mập thật (spritesheet user gửi): 1 vây · 2 ngoi lên · 3 HÁ MỒM · 4 NGOẠM · 5–8 lặn xuống (1–4 cùng khung: đáy ảnh = mặt nước, mõm hướng PHẢI)
const SHK=[1,2,3,4,5,6,7,8].map(n=>{ const im=new Image(); im.src='assets/img/droolingcat/SHK_'+n+'.webp'; return im; });
function _dlSpray(x,y,R,a,t,seed){   // 💦 bọt nước tung kiểu ảnh minh hoạ: vòng bọt trắng trên mặt nước + tia nước + giọt bắn
  if(a<=0.01) return; ctx.save(); ctx.globalAlpha=a;
  for(let i=0;i<26;i++){ const an=i/26*Math.PI*2+seed, rr=R*(0.7+0.3*Math.sin(t*0.3+i*2.1)); ctx.fillStyle=i%3?'rgba(245,252,255,0.7)':'rgba(200,235,250,0.6)'; ctx.beginPath(); ctx.ellipse(x+Math.cos(an)*rr,y+Math.sin(an)*rr*DL_POOL_SQ*0.55,R*0.1,R*0.045,an,0,Math.PI*2); ctx.fill(); }   // vòng bọt
  ctx.strokeStyle='rgba(250,254,255,0.9)'; ctx.lineCap='round';
  for(let i=0;i<9;i++){ const an=-Math.PI*(0.12+0.76*((i*0.37+seed*0.1)%1)), h=R*(0.5+0.7*((i*0.61+seed)%1))*(0.7+0.3*Math.sin(t*0.4+i)), bx=x+Math.cos(an)*R*0.9, by=y+Math.sin(an)*R*0.2;
    ctx.lineWidth=0.8+R*0.018; ctx.beginPath(); ctx.moveTo(bx,by); ctx.quadraticCurveTo(bx+Math.cos(an)*h*0.4,by-h*0.7,bx+Math.cos(an)*h*0.7,by-h*0.55); ctx.stroke(); }   // tia nước bắn cong
  ctx.fillStyle='rgba(235,250,255,0.95)'; for(let i=0;i<28;i++){ const u=((t*0.035+i*0.173+seed)%1), an=-Math.PI*(0.1+0.8*((i*0.29+seed)%1)), d=R*(0.6+1.1*u); ctx.beginPath(); ctx.arc(x+Math.cos(an)*d, y+Math.sin(an)*d*0.9+u*u*R*0.9, Math.max(0.6,R*0.028*(1-u)), 0, Math.PI*2); ctx.fill(); }   // giọt bắn
  ctx.restore(); }
// 🐱🐱 6 khung (spritesheet user gửi, cắt đúng ô lưới) — 2 con mèo đứng thở
const DL_FR=[1,2,3,4,5,6].map(n=>{ const im=new Image(); im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.src='assets/img/droolingcat/DL_FR_'+n+'.webp'; return im; });
let dlTran=null;   // 🌊 nước tràn khỏi sàn (xem _dlTranTick)
let dlDrops=[], dlPools=[], dlFx=[], dlFish=[], dlFins=[], dlSharks=[];
function _dlReset(){ dlDrops=[]; dlPools=[]; dlFx=[]; dlFish=[]; dlFins=[]; dlSharks=[]; dlTran=null; dlVuc=null; _dlvXa=-1; _dlN={k:0,d:1,moc:0}; dlTua=[]; dlHoang=null; for(const o of fighters) if(o){ o._dltCD=null; o._dlHoang=0; o._dlVuc=null; o._dlNgam=null; } }
function _dlKeepWin(team){ dlPools=dlPools.filter(p=>p.team===team); dlFins=dlFins.filter(p=>p.team===team); dlDrops=[]; dlFx=[]; dlFish=[]; dlSharks=[]; dlTua=[]; dlHoang=null; if(dlVuc && dlVuc.team!==team) dlVuc=null; }
function _dlPoolR(p){ return Math.sqrt(p.A/Math.PI); }
// mồm / mặt đất ngay dưới chân — theo đúng ảnh đang vẽ (lật trái/phải), chưa có ảnh thì ước theo size
function _dlMouth(f,i){
  if(f._dlXf && f._dlBase && f._dlTick!=null && tick-f._dlTick<=3){   // 👄 CHUẨN: lấy đúng điểm mồm trên ảnh đang vẽ (theo khung + mọi phép nhún/lắc/lật)
    const M=(DL_MOUTH_FR[f._dlFr||0]||DL_MOUTHS)[i?1:0], d=f._dlXf.transformPoint(new DOMPoint((M[0]-0.5)*f._dlDW,(M[1]-0.5)*f._dlDH)), w=f._dlBase.inverse().transformPoint(d);
    return {x:w.x, y:w.y}; }
  const L=f._lastSprite;
  if(!L || !L.dw) return {x:f.x+(i?1:-1)*f.size*0.4, y:f.y-f.size*0.55};
  const M=DL_FR[0].naturalWidth?DL_MOUTHS[i?1:0]:DL_MOUTH;
  return {x:f.x+(L.fl?-1:1)*(M[0]-0.5)*L.dw, y:f.y+(M[1]-0.5)*L.dh};
}
function _dlFeetY(u){ const L=u._lastSprite; return u.y+((L && L.dh) ? L.dh*0.46 : (u.size||20)*0.85); }
// (x,y) trên mặt sàn có nằm trong vũng nào của phe KHÁC `team` không (team=null → vũng bất kỳ). pad = chạm mép cũng tính.
function _dlPoolAt(x,y,pad,team,own){
  for(const p of dlPools){
    if(own!==undefined ? p.team!==own : (team!=null && p.team===team)) continue;
    if(p.R<3) continue;
    const dx=x-p.x, dy=(y-p.y)/DL_POOL_SQ;
    if(dx*dx+dy*dy < (p.R+pad)*(p.R+pad)) return p;
  }
  return null;
}
function _dlDrip(f){
  f._dlRate=Math.min(DL_RATE_MAX,DL_RATE0*Math.pow(DL_STREAM_RATE/DL_RATE0,((f._dlAge||0)/DL_TPS)/DL_FALL_T));   // ⏱️ nhịp nhỏ dãi theo THỜI GIAN: giọt rơi NHANH DẦN liên tục, tới giây 13 thì liền thành THÁC
  f.cooldown=Math.max(1,Math.round(DL_TPS/(f._dlRate*DL_DRIP_K)));   // 💧 nhỏ nhanh hơn DL_DRIP_K lần → mỗi giây nhiều nước hơn
  f._dlMi=f._dlMi?0:1; const m=_dlMouth(f,f._dlMi), stream=f._dlRate>=DL_STREAM_RATE;   // 2 mồm thay phiên nhỏ dãi
  if(!stream && tick-(f._dlDripSnd??-99)>=12){ f._dlDripSnd=tick; playSample('dl_drip',0.45); }   // 💧 còn nhỏ GIỌT: tiếng tách từng giọt (thành dòng thì chuyển sang tiếng nước chảy lặp, xem _dlTick)
  // 💧 THỂ TÍCH THẬT: mỗi giọt mang đúng lượng nước theo độ to của nó — giọt nhỏ chỉ làm vũng to thêm chút xíu,
  //    thành dòng thì mỗi nhịp nhiều nước hơn, thành THÁC thì đổ ào ào (không còn ép vũng theo đường cong thời gian)
  const tS=(f._dlAge||0)/DL_TPS, fall=Math.max(0,Math.min(1,(tS-DL_FALL_T)/3));
  const A=stream ? DL_VOL_STREAM+(DL_VOL_FALL-DL_VOL_STREAM)*fall : DL_VOL_DROP*Math.pow(f._dlRate,0.6);   /* giọt càng dồn dập càng to */ f._dlEmit=(f._dlEmit||0)+A;
  const big=Math.min(1,Math.sqrt(A)/90); f._dlBig=big;   // nước càng nhiều → giọt / dòng càng to
  dlDrops.push({ x:m.x+(stream?0:(Math.random()-0.5)*2), y:m.y, vy:0.5, gy:Math.max(m.y+6,_dlFeetY(f)), A,
    r:(stream?1.6+Math.random()*0.8:2.4+Math.random()*1.2)*(1+big*1.3)*DL_DROP_K, owner:f, team:f.team });
}
// 🌀 giọt chảy tới GIỮA SÀN: nhập vào vũng giữa sàn của chủ (cộng DIỆN TÍCH → vũng to dần, nhanh lúc đầu rồi chậm lại)
function _dlAddWater(f,x,y,A){
  A*=DL_GROW_K;   // 🌊 vũng lan nhanh hơn 20%
  let p=dlPools.find(q=>q.owner===f);
  if(p) p.A=Math.min(_dlFullA(),p.A+A); else dlPools.push(p={x:W/2, y:H/2, A:A*2, R:2, owner:f, team:f.team, sd:Math.random()*9});
  dlFx.push({k:'ring',x,y,t:0,max:30,r:2});
}
// mọi mục tiêu sống (meme + quân triệu hồi có máu) không cùng phe
function _dlFoes(team){ return [...fighters.filter(o=>!o.dead && o.team!==team), ..._summonFoes(team)]; }
function _dlBiteHole(o,x,y){
  // 🦈 khoét đúng CHỖ bị cắn: quy điểm cắn (x,y) về toạ độ khung ảnh (0..1) theo đúng ảnh đang vẽ (có lật ngang)
  const L=o._lastSprite; if(!L || !L.dw || !fighters.includes(o)) return;
  const hs=(o._biteHoles||(o._biteHoles=[])); if(hs.length>=7) return;
  const u=0.5+(L.fl?-1:1)*(x-o.x)/L.dw, v=0.5+(y-o.y)/L.dh;
  hs.push({ x:Math.max(0.08,Math.min(0.92,u)), y:Math.max(0.2,Math.min(0.88,v)), r:0.24+Math.random()*0.05, sd:Math.random()*99 });
}
// 🩸 máu loang dưới nước sau cú cắn: vài đám đỏ sẫm nở rộng, trôi đi chậm, mờ dần trong ~2s rồi tan
function _dlBlood(x,y,sz){ const a=Math.random()*Math.PI*2; for(let j=0;j<5;j++){ const aj=a+(Math.random()-0.5)*1.2, sp=0.25+Math.random()*0.35;
  dlFx.push({k:'blood', x:x+(Math.random()-0.5)*sz*0.5, y:y+(Math.random()-0.5)*sz*0.25, vx:Math.cos(aj)*sp, vy:Math.sin(aj)*sp*DL_POOL_SQ, r:sz*(0.12+Math.random()*0.12), t:-j*3, max:Math.round(DL_TPS*2)}); } }
function _dlPickInPool(p,k){ const a=Math.random()*Math.PI*2, d=Math.sqrt(Math.random())*p.R*(k||0.75);   // (vũng tràn quá sàn thì kẹp lại trong sàn)
  return {x:Math.max(24,Math.min(W-24,p.x+Math.cos(a)*d)), y:Math.max(24,Math.min(H-24,p.y+Math.sin(a)*d*DL_POOL_SQ))}; }
// chạy trong vòng tick của loop() (kể cả lúc Drooling Cat bị choáng)
let _dlPourSfx=null;   // 💧 (anh 30/12 "k xài tiếng vòi nước nghe rất chán") thành dòng / thác = tiếng GIỌT nhỏ nhanh dồn dập (dl_giot, ghép từ giọt thật), không còn tiếng vòi nước
// ☠️🦈 (anh 15/12 tối) Drooling CHẾT lúc cá mập đang ngoạm → cá mập vẫn nghiến nốt: con bị ngoạm ăn NGAY toàn bộ dame cắn còn lại → đủ chết thì chết cùng = HOÀ.
//   Gọi NGAY lúc máu Drooling về 0 (takeDamage) — trận đóng băng KO liền sau đó nên không đợi nhịp _dlTick sau được.
function _dlSharkFinish(owner){ _dlvFinish(owner);
  const HOLD=Math.round(DL_TPS*DL_SHARK_HOLD), TK=Math.round(DL_TPS*DL_SHARK_TICK);
  for(const s of dlSharks){ const o=s.tgt, H1=16+HOLD; if(s.owner!==owner || s.last || !(s.t>=16 && s.t<H1) || !o || o.dead || !(o.hp>0)) continue; s.last=true;
    const n=Math.max(1, Math.floor((H1-s.t)/TK)+1), d=n*DL_SHARK_TICK_DMG;
    playSample('dl_shark_bite',1.0); playSample('vamp_bite1',0.8); addShake(12,16); _dlBlood(s.x,s.y,s.sz*1.3);
    if(fighters.includes(o)) o.takeDamage(d, owner); else _summonTakeDamage(o, d, owner); s.t=H1; }
}
// 🌊🪣 (anh 30/12 "nước chảy tràn ra khỏi sàn chảy xuống, kiểu 1 chậu đầy nước") NƯỚC TRÀN: vũng chạm mép sàn ở đâu thì nước vượt viền ĐỔ XUỐNG ở đúng chỗ đó.
//   Chia bề ngang (sàn + 2 bên hông) thành DL_TR_N cột; mỗi cột có lượng chảy q, đầu nước rơi h (tăng tốc theo trọng lực), đuôi c (ngừng tràn thì đuôi nước rơi nốt).
const DL_TR_N=96, DL_TR_LE=34, DL_TR_L=430, DL_TR_G=0.13;   // số cột · lề 2 bên hông · nước rơi xa nhất (đơn vị sàn 480) · gia tốc mỗi tick
function _dlTranCap(x){   // cột ở hoành độ x: nước vượt mép bao nhiêu (0..1)
  if(_s3On()) return _s3TranCap(x);   // 📦 sân hộp: nước dâng ngang miệng hộp mới tràn
  const u=W/480, ria=14*u; let q=0;
  for(const p of dlPools){ const R=p.R; if(R<10) continue;
    if(x>=0 && x<=W){ const dx=x-p.x, d2=R*R-dx*dx; if(d2>0) q=Math.max(q,(p.y+Math.sqrt(d2)*DL_POOL_SQ-H)/(12*u)); }
    else if(x<-ria*0.4 || x>W+ria*0.4){ const ex=x<0?p.x:W-p.x; q=Math.max(q,(R-ex)/(12*u)); } }
  return Math.max(0,Math.min(1,q)); }
function _dlTranTick(){
  if(!dlTran){ if(!dlPools.some(p=>p.R>=Math.min(p.x,W-p.x))) return; const F=()=>new Float32Array(DL_TR_N); dlTran={q:F(),h:F(),vh:F(),c:F(),vc:F(),y:H/2,yr:H/2}; }
  const T=dlTran, u=W/480, L=DL_TR_L*u, x0=-DL_TR_LE*u, dx=(W-2*x0)/(DL_TR_N-1); let song=false, top=H;
  for(const p of dlPools){ const d2=p.R*p.R-(W/2)*(W/2); if(d2>0) top=Math.min(top,p.y-Math.sqrt(d2)*DL_POOL_SQ); }
  if(_s3On()) for(const [k,c] of [['y','l'],['yr','r']]){ const i=c==='l'?1:DL_TR_N-2, d=_s3TranY(c); T[k]=T.q[i]<0.02?d:T[k]+(d-T[k])*0.05; }
  else T.yr=T.y+=(Math.max(6*u,top)-T.y)*0.05;   // bên hông: nước bắt đầu vượt viền từ độ cao này
  for(let i=0;i<DL_TR_N;i++){ const x=x0+i*dx, cap=_dlTranCap(x), nh=0.84+0.16*Math.sin(i*0.55)*Math.sin(i*0.23+2);   // mỗi cột rơi hơi lệch nhau → đầu nước lởm chởm
    if(cap>0.02){ if(T.c[i]>0){ T.c[i]=T.vc[i]=0; T.h[i]=T.vh[i]=0; } T.q[i]+=(cap-T.q[i])*0.05; }
    else if(T.q[i]>0){ T.vc[i]+=DL_TR_G*u*nh; T.c[i]+=T.vc[i]; if(T.c[i]>L){ T.q[i]=T.h[i]=T.vh[i]=T.c[i]=T.vc[i]=0; } }
    if(T.q[i]>0){ song=true; if(T.h[i]<L){ T.vh[i]+=DL_TR_G*u*nh; T.h[i]=Math.min(L,T.h[i]+T.vh[i]); } } }
  if(!song && !dlPools.length) dlTran=null;
}
function _dlTick(){
  _dlTranTick();
  { const on=fighters.some(f=>f.type==='droolingcat' && !f.dead && (f._dlRate||0)>=DL_STREAM_RATE);
    if(on && !_dlPourSfx){ const a=AUDIO_SAMPLES['dl_giot']; if(a){ try{ const c=a.cloneNode(); c.loop=true; c.volume=0.4; _mixRoute(c); c.play().catch(()=>{}); _dlPourSfx=c; }catch(e){} } }
    else if(!on && _dlPourSfx){ _stopLoopAudio(_dlPourSfx); _dlPourSfx=null; } }
  // giọt nhả ra rơi thẳng xuống đất, chạm đất thì CHẢY trên sàn về GIỮA SÀN (bị hút cong vào, càng gần càng nhanh —
  // y kiểu giọt bị hút của skill cũ), tới mép vũng giữa sàn thì nhập vào làm vũng to thêm
  for(let i=dlDrops.length-1;i>=0;i--){ const d=dlDrops[i];
    if(!d.owner || d.owner.dead){ dlDrops.splice(i,1); continue; }
    if(!d.ground){
      d.vy+=0.32; d.y+=d.vy;
      if(d.y>=d.gy){ d.y=d.gy; d.ground=true; d.age=0; d.r=Math.max(d.r,2.6*DL_DROP_K); dlFx.push({k:'ring',x:d.x,y:d.y,t:0,max:18,r:1});
        const toC=Math.atan2(H/2-d.y, W/2-d.x), side=Math.random()<0.5?-1:1;
        d.vx=Math.cos(toC)*0.8+Math.cos(toC+side*Math.PI/2)*1.2; d.vy=Math.sin(toC)*0.8+Math.sin(toC+side*Math.PI/2)*1.2; d.trail=[]; }
      continue;
    }
    d.age++;
    const dx=W/2-d.x, dy=H/2-d.y, dd=Math.hypot(dx,dy)||1, k=0.03+Math.min(0.4,d.age*0.005);
    d.vx=(d.vx+dx/dd*k)*0.985; d.vy=(d.vy+dy/dd*k)*0.985;
    const sp=Math.hypot(d.vx,d.vy); if(sp>6){ d.vx*=6/sp; d.vy*=6/sp; }
    d.x+=d.vx; d.y+=d.vy;
    d.trail.push(d.x,d.y); if(d.trail.length>14) d.trail.splice(0,2);
    const p=dlPools.find(q=>q.owner===d.owner), R=p?p.R:0;
    if(Math.hypot(W/2-d.x,(H/2-d.y)/DL_POOL_SQ) < Math.max(5,R) || d.age>600){ _dlAddWater(d.owner,d.x,d.y,d.A||DL_DROP_MIN); dlDrops.splice(i,1); }
  }
  for(const p of dlPools){
    const dead=!p.owner || p.owner.dead;
    if(dead){ p.A*=0.985; }   // chủ gục → vũng rút dần rồi khô hẳn
    const Rt=_dlPoolR(p); p.R+=(Rt-p.R)*0.06;   // vũng nở ra MƯỢT, không giật từng nấc
  }
  for(let i=dlPools.length-1;i>=0;i--) if(dlPools[i].A<60 && dlPools[i].owner?.dead) dlPools.splice(i,1);
  for(const f of fighters){
    if(f.type!=='droolingcat' || f.dead) continue;
    f._dlAge=(f._dlAge||0)+1;
    { const p=dlPools.find(q=>q.owner===f); f._dlFull=!!(p && p.A>=_dlFullA()*0.999); }   // 🌊 nước phủ kín sàn — VẪN nhỏ dãi tiếp, phần thừa tràn qua viền đổ xuống (dlTran)
    const sec=f._dlAge/DL_TPS, T1=Math.round(DL_TPS);
    // 💚 Drooling Cat đứng trong vũng của mình: hồi 10 máu/s
    if(_dlPoolAt(f.x,_dlFeetY(f),f.size*0.35,null,f.team)){
      f._dlHealT=(f._dlHealT||0)+1;
      if(f._dlHealT>=T1){ f._dlHealT=0; const h0=f.hp; f.hp=Math.min(f.maxHp,f.hp+DL_POOL_HEAL);
        if(f.hp>h0){ _matchStats[f.team].healed+=f.hp-h0; _healFloat(f.x,f.y,f.size,f.hp-h0,f); } }
    } else f._dlHealT=0;
    for(const o of _dlFoes(f.team)){
      const isF=fighters.includes(o), sz=o.size||20;
      if(o._dlVuc) continue;   // 🕳️ đang bị thứ dưới vực giữ
      const p=_dlPoolAt(o.x,_dlFeetY(o),sz*0.35,null,f.team);
      if(!p){ o._dlSoak=0; o._dlDotT=0; continue; }
      // 🌊 lội nước: chậm đi 30% (trả lại 30% quãng vừa đi mỗi nhịp — áp dụng được cho cả meme lẫn quân triệu hồi) + đánh dấu để vẽ lún người
      if(_dlPoolAt(o.x,_dlFeetY(o),-sz*0.7,null,f.team)){   // chỉ khi đã bước HẲN vào trong hồ (cả thân), đứng mép thì chưa
        if(o._dlWadeTick==null || tick-o._dlWadeTick>2) o._dlSplashT=18;   // 💦 vừa lội xuống: nước bắn lên
        o._dlWadeTick=tick; if(!isF){ o.x-=(o.vx||0)*0.3; o.y-=(o.vy||0)*0.3; } }   // quân triệu hồi: trả lại 30% quãng đi (meme chính chậm qua slowMult)
      if(isF && _dlvDuoc(f,o)){ _dlvStart(f,o); continue; }   // 🕳️ còn ≤100 máu → không phải cá mập nữa
      // 💧 20 dame mỗi 0.5s khi đứng trong nước
      o._dlDotT=(o._dlDotT||0)+1;
      if(o._dlDotT>=Math.round(DL_TPS*0.5)){ o._dlDotT=0;   // 💧 DL_POOL_DMG (20) mỗi 0.5s
        if(isF) o.takeDamage(DL_POOL_DMG, f, false, true); else _summonTakeDamage(o, DL_POOL_DMG, f, false, true); }
      // 🐟 từ giây 8 (tới giây 15): ngâm liên tục 3s → piranha nhảy lên cắn
      o._dlSoak=(o._dlSoak||0)+1;
      if(sec>=DL_PIRANHA_AT && sec<DL_SHARK_AT && o._dlSoak>=DL_SOAK*DL_TPS){
        o._dlSoak=0;
        const a=Math.random()*Math.PI*2, sp=_dlPickInPool(p,0.9), fy=_dlFeetY(o);
        const sx=Math.abs(sp.x-o.x)<sz*1.6 ? sp.x : o.x+Math.cos(a)*sz*1.3, sy=Math.abs(sp.y-fy)<sz ? sp.y : fy+Math.sin(a)*sz*0.4;
        dlFish.push({k:'bite', x0:sx, y0:sy, tgt:o, owner:f, t:0, dir:sx<o.x?1:-1, hit:false});
      }
    }
    // 🐟 piranha nhảy lên khỏi mặt nước cho thấy "trong nước có cá" (chỉ để nhìn, không gây dame)
    if(sec>=DL_PIRANHA_AT && sec<DL_SHARK_AT){
      const big=dlPools.filter(p=>p.owner===f && p.R>22);
      if(big.length && Math.random()<0.02*Math.min(3,big.length)){ const p=big[(Math.random()*big.length)|0], s=_dlPickInPool(p,0.7);
        dlFish.push({k:'hop', x0:s.x, y0:s.y, dx:(Math.random()<0.5?-1:1)*(14+Math.random()*16), t:0, T:28+Math.random()*10}); }
    }
    // 🦈 từ giây 15: 1 con cá mập TO bơi vòng nhanh trong vũng
    const _dlPoolA=dlPools.filter(p=>p.owner===f).reduce((a,p)=>a+p.A*DL_POOL_SQ,0);
    if(_dlPoolA>=W*H/4 || f._dlSharkOn){   // 🦈 hồ đủ to (chiếm ≥ 1/4 sàn) thì cá mập mới xuất hiện — không theo thời gian
      if(!f._dlSharkOn){ f._dlSharkOn=true; f._dlFinCD=0; floatTexts.push({x:f.x,y:f.y-f.size-28,text:'🦈 SHARKS!',color:'#4fc3f7',life:70,big:true}); }
      const mine=dlPools.filter(p=>p.owner===f && p.R>=22), area=mine.reduce((s,p)=>s+p.A,0);
      const want=(mine.length && !dlVuc && _dlFoes(f.team).some(o=>!_dlSo(o)) && !dlSharks.some(q=>q.owner===f))?1:0;   // 🦈 chỉ 1 con cá mập duy nhất (đang ngoạm thì không có vây mới)
      if((f._dlFinCD||0)>0) f._dlFinCD--;
      else if(dlFins.filter(n=>n.owner===f).length<want){
        const p=mine[(Math.random()*mine.length)|0], foes=_dlFoes(f.team); let s=_dlPickInPool(p,0.6);
        if(foes.length){ let best=-1; for(let k=0;k<28;k++){ const c=_dlPickInPool(p,0.85), d=Math.min(...foes.map(o=>Math.hypot(o.x-c.x,(_dlFeetY(o)-c.y)/DL_POOL_SQ))); if(d>best){ best=d; s=c; } } }   // ngoi lên ở chỗ XA địch nhất trong hồ
        dlFins.push({x:s.x, y:s.y, pool:p, owner:f, team:f.team, ang:Math.random()*6.28, t:0, tgt:null, wake:[]});
        f._dlFinCD=Math.round(DL_TPS*0.8);
      }
    }
  }
  // vây cá: bơi về 1 điểm ngẫu nhiên trong vũng, tới nơi thì chọn điểm khác — chạm địch thì cá ngoi lên cắn
  for(let i=dlFins.length-1;i>=0;i--){ const n=dlFins[i];
    if(!n.owner || n.owner.dead || !dlPools.includes(n.pool)){ dlFins.splice(i,1); continue; }
    n.t++;
    if(n.owner._dlHoang && !_dlFoes(n.team).some(o=>!_dlSo(o))){ dlFx.push({k:'ring',x:n.x,y:n.y,t:0,max:34,r:5}); dlFins.splice(i,1); continue; }   // địch yếu hết rồi → vây lặn mất
    let prey=null, pd=DL_FIN_AGGRO; for(const o of _dlFoes(n.team)){ if(_dlSo(o)) continue; const fy=_dlFeetY(o), d=Math.hypot(o.x-n.x,(fy-n.y)/DL_POOL_SQ); if(d<pd && _dlPoolAt(o.x,fy,(o.size||20)*0.35,null,n.team)){ pd=d; prey={x:o.x,y:fy}; } }   // 🦈 địch lội vào bán kính → lao tới
    if(prey) n.tgt=prey; else if(!n.tgt || n.tgt.prey || Math.hypot(n.tgt.x-n.x,n.tgt.y-n.y)<6) n.tgt=_dlPickInPool(n.pool,0.72);
    if(prey) n.tgt.prey=true;
    const ta=Math.atan2((n.tgt.y-n.y)/DL_POOL_SQ, n.tgt.x-n.x);
    let da=ta-n.ang; while(da>Math.PI) da-=Math.PI*2; while(da<-Math.PI) da+=Math.PI*2;
    const tr=prey?0.16:0.075, sp=prey?DL_FIN_SPD*3:DL_FIN_SPD;
    n.ang+=Math.max(-tr,Math.min(tr,da));                  // quay đầu từ từ → đường bơi lượn vòng (đuổi mồi thì quay gắt + bơi nhanh)
    n.x+=Math.cos(n.ang)*sp; n.y+=Math.sin(n.ang)*sp*DL_POOL_SQ;
    if(n.t%6===0){ n.wake.push({x:n.x,y:n.y,t:0}); }
    for(const w of n.wake) w.t++; while(n.wake.length && n.wake[0].t>40) n.wake.shift();
    if(n.t<20) continue;   // vừa trồi lên, chưa cắn
    for(const o of _dlFoes(n.team)){ if(_dlSo(o)) continue;
      const sz=o.size||20, fy=_dlFeetY(o);
      if(Math.hypot(o.x-n.x,(fy-n.y)/DL_POOL_SQ) < sz*0.6+DL_FIN_REACH){
        dlSharks.push({x:n.x, y:n.y, ox:n.x-o.x, oy:n.y-o.y, tgt:o, owner:n.owner, t:0, dir:n.x<o.x?1:-1, hit:false, sz:Math.max(62,sz*1.6)}); if(fighters.includes(o)) o._dlNgam=dlSharks[dlSharks.length-1];
        dlFx.push({k:'ring',x:n.x,y:n.y,t:0,max:34,r:6}); dlFx.push({k:'ring',x:n.x,y:n.y,t:-6,max:34,r:3});
        n.owner._dlFinCD=Math.round(DL_TPS*DL_FIN_CD);
        dlFins.splice(i,1); break;
      }
    }
  }
  // piranha cắn: lao vòng cung từ mặt nước lên người địch, đớp 1 phát rồi rơi lại xuống nước
  for(let i=dlFish.length-1;i>=0;i--){ const q=dlFish[i]; q.t++;
    if(q.k==='hop'){ if(q.t>=q.T){ dlFx.push({k:'ring',x:q.x0+q.dx,y:q.y0,t:0,max:24,r:2}); dlFish.splice(i,1); } continue; }
    if(q.t===14 && !q.hit){ q.hit=true; const o=q.tgt;
      if(o && !o.dead && o.hp>0){ playSample('fr_bite',0.9);
        if(fighters.includes(o)) o.takeDamage(DL_PIRANHA_DMG, q.owner); else _summonTakeDamage(o, DL_PIRANHA_DMG, q.owner); } }
    if(q.t>=46){ dlFx.push({k:'ring',x:q.x1??q.x0,y:q.y1??q.y0,t:0,max:26,r:3}); dlFish.splice(i,1); }
  }
  // cá mập: ngoi lên há mồm (0→16) → NGOẠM (16) → GIẰNG CO giữ chặt con mồi 1.5s (mỗi 0.5s −70) → nhả, chìm xuống
  for(let i=dlSharks.length-1;i>=0;i--){ const s=dlSharks[i]; s.t++;
    const o=s.tgt, HOLD=Math.round(DL_TPS*DL_SHARK_HOLD), TK=Math.round(DL_TPS*DL_SHARK_TICK); if(!s.nha) s.H=16+HOLD; if(o && o._dlNgam===s && (s.t>=s.H || o.dead)) o._dlNgam=null;
    if(s.t===16 && !s.hit){ s.hit=true; if(o && !o.dead && o.hp>0){ playSample('dl_shark_bite',1.0); addShake(9,12); } }   // 🦈 tiếng cá mập đớp   // (đã bỏ khoét mất mảng thịt khi cắn)
    if(s.owner && (s.owner.dead || s.owner.hp<=0)) _dlSharkFinish(s.owner);
    if(s.t>16 && s.t<=s.H && o && !o.dead && o.hp>0){
      if(o.stun!==undefined) o.stun=Math.max(o.stun||0,2); o.vx=0; o.vy=0;   // bị ghì chặt, giằng co qua lại
      const tug=Math.sin(s.t*0.55)*(o.size||20)*0.18; o.x+= (s.ox0===undefined?0:(s.ax+tug)-o.x)*0.35; if(s.ox0===undefined){ s.ox0=1; s.ax=o.x; }
      if((s.t-16)%TK===0){ playSample(s.t%2?'vamp_bite1':'vamp_bite2',0.8); addShake(6,8); _dlBlood(s.x,s.y,s.sz);
        if(fighters.includes(o)) o.takeDamage(DL_SHARK_TICK_DMG, s.owner); else _summonTakeDamage(o, DL_SHARK_TICK_DMG, s.owner); } }
    if(s.t<s.H && o && !o.dead && s.ox!==undefined){ s.x=o.x+s.ox; s.y=o.y+s.oy; }   // ngoạm trúng rồi thì bám theo con mồi tới lúc nhả
    if(s.t===s.H) _dlBlood(s.x,s.y,s.sz*1.3);   // nhả mồi: vũng máu to hơn
    if(s.t>=s.H+26){ dlFx.push({k:'ring',x:s.x,y:s.y,t:0,max:34,r:8}); dlSharks.splice(i,1); }
  }
  for(const f of fighters) if(f.type==='droolingcat' && !f.dead){ _hoangTick(f); _dltTick(f); } _dltTickAll();   // 🐙 2 xúc tu trồi lên vả
  _dlvTick();
}
