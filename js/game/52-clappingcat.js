// ==================== 👏 CLAPPING CAT ====================
// Có Clapping Cat trong trận → CHÔNG ở TƯỜNG DƯỚI: meme nào đâm vào tường dưới ăn 100.
// Thêm 1 QUẢ BÓNG CHÔNG (to bằng 1 meme) lăn qua lại khắp sân: meme nào chạm ăn 120 và bị hất văng.
// Clapping Cat sắp đâm vào tường thì VỖ TAY đổi chỗ (và đổi luôn đà chạy) với meme địch gần nhất → địch bị đặt đúng
// chỗ nó đang lao vào tường. Hồi chiêu vỗ tay 0.75s.
const CLP_SPIKE_DMG=80,   /* giảm 20 (30/10: quá khoẻ) */ CLP_CD_S=0.75, CLP_ANIM_S=0.24, CLP_CLAP_AT=0.16, CLP_TP_AT=0.36;   // 3 ảnh vỗ 1 lượt trong 0.24s; 0.16s = 2 tay CHẠM (tiếng vỗ); 0.36s = đổi chỗ (tiếng teleport, cách tiếng vỗ 0.2s)   // hồi chiêu vỗ tay 0.75s
let clapFx=[];
// ⚡ tiến trình dịch chuyển: loé dần → đổi chỗ → loé tắt dần
function _clpTpTick(f){
  const P=f._tpPend; if(!P) return;
  const e=P.e, a=P.a||f;   // a = con được cứu (chính Clapping Cat, hoặc ĐỒNG ĐỘI ở 2vs2) — đổi chỗ a ↔ địch e
  if(f.dead || a.dead || !e || e.dead){ f._tpPend=null; f._tpGlowA=0; a._tpGlowA=0; if(e) e._tpGlowA=0; return; }
  P.t++;
  // 🛟 đang chờ đổi chỗ mà NHỊP TỚI sẽ va bóng chông / chông tường dưới → đổi chỗ LUÔN, không chờ hết
  { const sp=Math.hypot(a.vx,a.vy), b=_clpBall();
    const hitBall = b && Math.hypot(b.x-a.x,b.y-a.y) < b.R*CLP_BALL_HIT+a.size+sp*2+4;
    const hitWall = _spkExt(2)>0.5 && H-a.y-a.size < CLP_SPK_H+sp*2 && a.vy>0;
    if((hitBall||hitWall) && P.t<P.T){ if(P.t<P.C) playSample('clap_cat',1.0); P.t=P.T; P.C=-1; } }
  if(P.t===P.C) playSample('clap_cat',1.0);                       // 👏 2 tay chạm (Vỗ tay 3) → tiếng vỗ
  if(P.t>=P.C){ const k=(P.t-P.C)/Math.max(1,P.T-P.C); a._tpGlowA=k; e._tpGlowA=k; }   // loé dần tới lúc đổi chỗ
  if(P.t<P.T) return;
  const _sm=Math.max(6,Math.round(0.15*_clpTps()));   // ~0.15s
  for(const [u,o] of [[a,e],[e,a]]){
    clapFx.push({k:'smear',x:u.x,y:u.y,size:u.size,L:u._lastSprite,dirX:Math.sign(o.x-u.x)||1,t:0,max:_sm,seed:Math.random()*9});   // nhoè tan về phía chỗ sẽ tới
    clapFx.push({k:'slines',x:u.x,y:u.y,size:u.size,dirX:Math.sign(o.x-u.x)||1,n:15,t:0,max:_sm,seed:Math.random()*9});           // vạch tốc độ ở chỗ cũ
    clapFx.push({k:'slines',x:o.x,y:o.y,size:u.size,dirX:Math.sign(o.x-u.x)||1,n:8,t:0,max:Math.round(_sm*0.8),seed:Math.random()*9});    // chỗ mới: vài vạch ngắn rồi thân hiện rõ
  }
  [a.x,e.x]=[e.x,a.x]; [a.y,e.y]=[e.y,a.y]; [a.vx,e.vx]=[e.vx,a.vx]; [a.vy,e.vy]=[e.vy,a.vy];   // đổi chỗ + đổi luôn quán tính
  { const la=a._lastAngle; a._lastAngle=e._lastAngle; e._lastAngle=la; }
  playSample('clap_tele',1.0);   // 🌀 tiếng dịch chuyển (dbz-teleport)
  const A=Math.max(4,Math.round(0.15*_clpTps()));
  for(const u of [a,e]){ u._tpArrive=A; u._tpArriveMax=A; u._tpGlowA=1; }
  f._tpPend=null;
}
// bản tô 1 màu của ảnh nhân vật (để loé sáng đúng hình người) — cache theo màu
// 💥 tô ĐỎ thân meme lúc trúng đòn: 1 canvas nháp DÙNG CHUNG (không tạo canvas mỗi khung, không lưu bản đỏ cho từng khung ảnh động → không tốn RAM)
let _hitRedC=null;
function _hitRedDraw(src,sx,sy,sw,sh,dw,dh){ if(!src || sw<=0 || sh<=0) return; const k=Math.min(1,320/Math.max(sw,sh)), cw=Math.max(1,Math.round(sw*k)), ch=Math.max(1,Math.round(sh*k));
  const c=_hitRedC||(_hitRedC=document.createElement('canvas')); if(c.width<cw) c.width=cw; if(c.height<ch) c.height=ch; const g=c.getContext('2d');
  g.globalCompositeOperation='source-over'; g.clearRect(0,0,cw,ch); g.drawImage(src,sx,sy,sw,sh,0,0,cw,ch); g.globalCompositeOperation='source-in'; g.fillStyle='#ff1a1a'; g.fillRect(0,0,cw,ch); g.globalCompositeOperation='source-over';
  ctx.save(); ctx.globalAlpha*=0.62; ctx.drawImage(c,0,0,cw,ch,-dw/2,-dh/2,dw,dh); ctx.restore(); }
function _tintMask(img,col){
  img._tintC=img._tintC||{}; if(img._tintC[col]) return img._tintC[col];
  const src=_stickerMask(img), c=document.createElement('canvas'); c.width=src.width; c.height=src.height;
  const g=c.getContext('2d'); g.drawImage(src,0,0); g.globalCompositeOperation='source-in'; g.fillStyle=col; g.fillRect(0,0,c.width,c.height);
  return img._tintC[col]=c;
}
const CLP_BALL_IMG=new Image(); CLP_BALL_IMG.src='assets/img/clappingcat/CLP_BALL_IMG.webp';   // ảnh bóng chông user gửi (đã cắt sát viền)
const CLP_BALL_DMG=100,   /* giảm 20 (30/10) */ CLP_BALL_SPDK=0.8, CLP_BALL_HIT=0.85;   // SPDK: lăn bằng 80% tốc chạy của meme thường (tốc 5)   // HIT = bán kính gây dame / bán kính ảnh (thân + nửa trong của gai)
function _clpBall(){ const h=_spkHolder(); if(!h) return null;
  if(!h._ball){ const R=h.size;   // bán kính = cỡ thật của meme
    // 🟫 vào trận: xuất hiện ở GÓC xa mọi meme nhất, lăn DỌC theo mép tường ra khỏi góc (không lao vào meme nào lúc đầu)
    const m=R*CLP_BALL_HIT+4, C=[[m,m,1,0],[W-m,m,-1,0],[m,H-m,1,0],[W-m,H-m,-1,0]];
    let best=C[0], bd=-1;
    for(const c of C){ let dmin=Infinity; for(const f of fighters) if(!f.dead) dmin=Math.min(dmin,Math.hypot(f.x-c[0],f.y-c[1])); if(dmin>bd){ bd=dmin; best=c; } }
    h._ball={ x:best[0], y:best[1], vx:best[2], vy:best[3], rot:0, R }; }
  return h._ball; }
function _clpBallTick(){
  const b=_clpBall(); if(!b) return;
  { const sp=CLP_BALL_SPDK*5*MOVE_MULT*_soloMoveMul(), v=Math.hypot(b.vx,b.vy)||1; b.vx=b.vx/v*sp; b.vy=b.vy/v*sp; }   // giữ đúng tốc meme (kể cả hệ số tốc của chế độ)
  b.x+=b.vx; b.y+=b.vy; b.rot+=Math.hypot(b.vx,b.vy)/b.R*Math.sign(b.vx||1);   // lăn: xoay theo quãng đường
  const r=b.R*CLP_BALL_HIT;
  if(b.x-r<0){ b.x=r; b.vx=Math.abs(b.vx); } if(b.x+r>W){ b.x=W-r; b.vx=-Math.abs(b.vx); }
  if(b.y-r<0){ b.y=r; b.vy=Math.abs(b.vy); } if(b.y+r>H){ b.y=H-r; b.vy=-Math.abs(b.vy); }
  const src=_spkHolder();
  for(const f of fighters){ if(f.dead) continue;
    const dx=f.x-b.x, dy=f.y-b.y, d=Math.hypot(dx,dy)||1;
    if(d>=r+f.size) continue;
    const nx=dx/d, ny=dy/d;
    f.x=b.x+nx*(r+f.size+1); f.y=b.y+ny*(r+f.size+1);           // không cho xuyên vào bóng
    { const vn=b.vx*nx+b.vy*ny; if(vn>0){ b.vx-=2*vn*nx; b.vy-=2*vn*ny; } }   // 🔁 bóng NẢY NGƯỢC lại theo hướng va chạm (phản xạ)
    if((f._ballCD||0)>0) continue;
    f._ballCD=Math.round(0.6*_clpTps());
    f.takeDamage(CLP_BALL_DMG, (src && src.team!==f.team) ? src : null);
    f.vx=nx*9; f.vy=ny*9;                                        // hất văng ra khỏi bóng
    // (tiếng: dùng đúng tiếng dame chuẩn mà takeDamage tự phát theo mức dame — không thêm tiếng riêng)
  }
  for(const f of fighters) if((f._ballCD||0)>0) f._ballCD--;
}
// 👏 BẪY ĂN LUÔN QUÂN TRIỆU HỒI: bóng chông + chông tường dưới tác động lên mọi quân triệu hồi có máu (2 phe) y như meme
function _clpSummonTraps(){
  const b=_clpBall(), src=_spkHolder(), r=b ? b.R*CLP_BALL_HIT : 0, spk=_spkExt(2)>=0.5, cd=Math.round(0.6*_clpTps());
  for(const _arr of _hpSummonArrays()) for(const u of _arr){ if(!u || u.dead || !(u.hp>0)) continue;
    if((u._clpTrapCD||0)>0) u._clpTrapCD--;
    const us=(u.size||20)*0.5;
    if(b){ const dx=u.x-b.x, dy=u.y-b.y, d=Math.hypot(dx,dy)||1;
      if(d<r+us){ const nx=dx/d, ny=dy/d;
        u.x=b.x+nx*(r+us+1); u.y=b.y+ny*(r+us+1);                  // không cho xuyên vào bóng
        { const vn=b.vx*nx+b.vy*ny; if(vn>0){ b.vx-=2*vn*nx; b.vy-=2*vn*ny; } }
        if(!((u._clpTrapCD||0)>0)){ u._clpTrapCD=cd; _summonTakeDamage(u, CLP_BALL_DMG, (src && src.team!==u.team) ? src : null, false, false, null, true); u.vx=nx*9; u.vy=ny*9; }
        continue; } }
    if(spk && u.y+us >= H-CLP_SPK_H){                               // đâm vào chông tường dưới
      u.y=H-CLP_SPK_H-us; if(u.vy!==undefined) u.vy=-Math.abs(u.vy||4);
      if(!((u._clpTrapCD||0)>0)){ u._clpTrapCD=cd; _summonTakeDamage(u, CLP_SPIKE_DMG, (src && src.team!==u.team) ? src : null, false, false, null, true); spawnParticles(u.x,u.y,'#c62828',8,false,true); }
    }
  }
}
function _clpBallDraw(){
  if(!_spkActive()) return; const b=_clpBall(); if(!b) return;
  ctx.save(); ctx.globalAlpha=0.25; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(b.x,b.y+b.R*0.8,b.R*0.75,b.R*0.2,0,0,Math.PI*2); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(b.rot);
  if(CLP_BALL_IMG.complete && CLP_BALL_IMG.naturalWidth){ const iw=CLP_BALL_IMG.naturalWidth, ih=CLP_BALL_IMG.naturalHeight, k=2*b.R/Math.max(iw,ih);
    ctx.drawImage(CLP_BALL_IMG,-iw*k/2,-ih*k/2,iw*k,ih*k); }
  else { ctx.fillStyle='#555'; ctx.beginPath(); ctx.arc(0,0,b.R*0.75,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
}
const _clpTps=()=>60*GAME_SPEED*TIME_SCALE;
function _spkActive(){ return fighters.some(f=>f.type==='clappingcat' && !f.dead); }
// 🗡️ chông chỉ ở 1 trong 4 tường (0 trên · 1 phải · 2 dưới · 3 trái), mỗi 5s THẬT đổi ngẫu nhiên sang tường khác:
//    tường cũ THỤT chông xuống, tường mới TRỒI chông lên trong CLP_SPK_TR giây. Trạng thái gắn trên chính Clapping Cat.
const CLP_SPK_PERIOD_S=5, CLP_SPK_TR_S=0.4;
function _spkHolder(){ return fighters.find(f=>f.type==='clappingcat' && !f.dead); }
function _spkState(){ const h=_spkHolder(); if(!h) return null;
  if(!h._spk) h._spk={ cur:2, prev:-1, t:Math.round(CLP_SPK_TR_S*_clpTps()) };   // chông CỐ ĐỊNH ở tường DƯỚI
  return h._spk; }
function _spkExt(w){ const st=_spkState(); if(!st) return 0;   // độ nhô của chông ở tường w: 0 (thụt hẳn) → 1 (nhô hết)
  const q=Math.min(1, st.t/Math.round(CLP_SPK_TR_S*_clpTps()));
  return w===st.cur ? q : (w===st.prev ? 1-q : 0); }
function _spkWallHit(f,w){
  if(f.type==='clappingcat' && f._clpBase!==undefined){ f._clpSpd=0; f._clpSpdT=0; f.topSpeed=f._clpBase; }   // chạm tường (bất kỳ) → mất hết phần tốc tích được
  if(!_spkActive() || f.dead || (f._spkCD||0)>0) return;
  if(_spkExt(w)<0.5) return;   // tường này đang không có chông (hoặc chông đang thụt) → chỉ nảy như thường
  f._spkCD=Math.round(0.6*_clpTps());
  const src=fighters.find(o=>o.type==='clappingcat' && o.team!==f.team) || null;
  f.takeDamage(CLP_SPIKE_DMG, src);
  // (đã bỏ chảy máu — chông chỉ gây 120 lúc đâm vào)
  spawnParticles(f.x,f.y,'#c62828',10,false,true); addShake(5,8);   // (tiếng: takeDamage tự phát đúng tiếng theo mức dame)
}
// u có SẮP đâm vào bẫy không: chông tường (còn cách mũi chông 1 khoảng gần, tính theo tốc đang chạy + quãng chạy trong lúc vỗ ~0.25s)
// hoặc bóng chông (DỰ ĐOÁN cả u lẫn bóng đều đang chạy — trong khoảng từ lúc vỗ tới lúc đổi chỗ mà 2 bên chạm nhau thì vỗ ngay)
function _clpTrapSoon(u){
  const s=u.size, m=13+s*0.7+Math.hypot(u.vx,u.vy)*(1.5+CLP_TP_AT*_clpTps());
  if((_spkExt(3)>0.5 && u.x-s<m && u.vx<0)||(_spkExt(1)>0.5 && W-u.x-s<m && u.vx>0)||(_spkExt(0)>0.5 && u.y-s<m && u.vy<0)||(_spkExt(2)>0.5 && H-u.y-s<m && u.vy>0)) return true;   // chỉ tường đang có chông
  const b=_clpBall(); if(!b) return false;
  const Hh=(CLP_TP_AT+0.08)*_clpTps(), lim=b.R*CLP_BALL_HIT+s+s*0.3;
  for(let k=0;k<=8;k++){ const tt=Hh*k/8; if(Math.hypot((b.x+b.vx*tt)-(u.x+u.vx*tt), (b.y+b.vy*tt)-(u.y+u.vy*tt)) < lim) return true; }
  return false;
}
// mỗi tick (Fighter.update): đếm hồi chiêu chông + kiểm tra vỗ tay
function _clpTick(f){
  if((f._spkCD||0)>0) f._spkCD--;
  if((f._tpArrive||0)>0){ f._tpArrive--; f._tpGlowA=f._tpArrive/f._tpArriveMax; }   // loé tắt dần sau khi đổi chỗ — mỗi con tự đếm
  else if((f._tpGlowA||0)>0 && !fighters.some(c=>c.type==='clappingcat' && !c.dead && c._tpPend && ((c._tpPend.a||c)===f || c._tpPend.e===f))) f._tpGlowA=0;   // Clapping Cat chết giữa lúc loé → tắt luôn
  if(f.type!=='clappingcat') return;
  _clpTpTick(f);
  if(f===_spkHolder()){ _clpBallTick(); _clpSummonTraps(); _spkState(); }   // (chông chỉ ở tường dưới — không đổi tường nữa)
  if(f.dead) return;
  // 🏃 KHÔNG chạm tường thì cứ mỗi 1s THẬT +1% tốc chạy (cộng dồn theo tốc gốc); chạm tường là về lại tốc gốc (xem _spkWallHit)
  if(f._clpBase===undefined) f._clpBase=f.topSpeed;
  f._clpAgeT=(f._clpAgeT||0)+1;   // thời gian trong trận (cho hồi chiêu vỗ tay giảm dần)
  if(++f._clpSpdT>=Math.round(_clpTps())){ f._clpSpdT=0; f._clpSpd=(f._clpSpd||0)+0.01; f.topSpeed=f._clpBase*(1+f._clpSpd); }
  if((f._clapAnim||0)>0) f._clapAnim--;
  if((f._clapCD||0)>0){ f._clapCD--; return; }
  if(f._isHardCC()) return;
  // 🛟 ai sắp đâm bẫy (chông / bóng chông) thì cứu: ƯU TIÊN chính nó; ở 2vs2 nó KHÔNG sắp đâm mà ĐỒNG ĐỘI sắp đâm → vỗ tay đổi chỗ đồng đội với địch (anh dặn 15/11)
  let a=_clpTrapSoon(f) ? f : null;
  if(!a && duoCtx) a=fighters.find(o=>o!==f && !o.dead && o.team===f.team && !o._cdgPhase && _clpTrapSoon(o)) || null;
  if(!a) return;
  let e=null, bd=Infinity;
  for(const o of fighters){ if(o===f||o===a||o.dead||o.team===f.team||o._cdgPhase) continue; const d=Math.hypot(o.x-a.x,o.y-a.y); if(d<bd){bd=d;e=o;} }   // địch gần con được cứu nhất lãnh thay
  if(!e) return;
  // 👏⚡ TRÌNH TỰ (~0.25s): Vỗ tay 1 → 2 → [0.16s] Vỗ tay 3 = 2 tay CHẠM: tiếng vỗ + 2 con bắt đầu loé màu nhân vật
  //    → [0.36s] ĐỔI CHỖ kiểu dịch chuyển DBZ (nhoè + vạch tốc độ) + tiếng teleport. Xem _clpTpTick.
  const T=Math.max(6,Math.round(CLP_TP_AT*_clpTps()));
  f._tpPend={ e, a, t:0, T, C:Math.round(CLP_CLAP_AT*_clpTps()) };
  const _cdMul=Math.pow(0.95,(f._clpAgeT||0)/_clpTps());          // ⏩ mỗi giây trôi qua trong trận: hồi chiêu vỗ tay −5% (nhân dồn)
  f._clapCD=Math.round(CLP_CD_S*_clpTps()*_cdMul)+T; f._clapAnim=Math.max(3,Math.round(CLP_ANIM_S*_clpTps()));
}
