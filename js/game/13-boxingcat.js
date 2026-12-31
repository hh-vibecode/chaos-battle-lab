// ===================== 🥊 BOXING CAT =====================
// Vào trận 1s thì bắt đầu ĐẤM KHỞI ĐỘNG liên tục; cứ 0.5s khởi động, cú đấm kế tiếp +INC dame (gốc 50). Chạm địch (cả quân triệu hồi có máu)
// là tung cú đấm đã tích. Đấm xong nghỉ 0.5s rồi khởi động lại, và INC của lượt sau +5 (10 → 15 → 20 … vô hạn).
// >200 dame: choáng. VFX kiểu Râu Trắng (Gura Gura): quả cầu chấn động trắng + KHÔNG GIAN NỨT VỠ như kính — chia 3 bậc ≥100 · ≥180 · ≥250.
const GC_PUNCH=new Image(); GC_PUNCH._noMask=true; GC_PUNCH._byH=1; GC_PUNCH.onload=()=>{ GC_PUNCH._crop={sx:0,sy:0,sw:GC_PUNCH.naturalWidth,sh:GC_PUNCH.naturalHeight}; }; GC_PUNCH.src='assets/img/gigachad/GC_PUNCH_STRAIGHT.webp';   // 🗿 dáng ĐẤM THẲNG (anh gửi 30/10; đã bỏ đấm móc) — CHỈ dùng ở dạng KHỔNG LỒ · đã tách nền, cắt ngang đùi như avatar khổng lồ · _byH: co theo CHIỀU CAO (ảnh rộng ngang, không thì thân bé đi)
const GC_FIST_R=0.16;   // 🗿 bán kính nắm đấm trong ảnh đấm thẳng ≈ 0.16 × size (ảnh cao 2×size, nắm đấm ~140/900px)
const BX_BASE=50, BX_STEP=30, BX_REST=30, BX_START=60, BX_INC0=10, BX_INC_ADD=5, BX_INC_EVERY_S=3, BX_STUN_DMG=200, BX_STUN_T=60;   // INC tăng THEO THỜI GIAN: mỗi 3s trận +5 (anh đổi 15/11: lúc đầu 4s, rồi hạ xuống 3s — trước nữa +5 sau mỗi cú đấm)
let bxFx=[], bxQuake=[];   // bxQuake: sóng chấn động của cú đấm ≥500 (lan dần ra, phá rào viền sân theo đúng lúc sóng chạm tới)
// 🥊 25 khung KHỞI ĐỘNG tách từ VIDEO THẬT anh gửi (TikTok @zzking982, 15/11/2026 — tools/vid2sprite.py: rembg BiRefNet, lấp lỗ, khử màu nền ở vùng nhoè):
//    khung 1 = dáng đứng (1 tay duỗi, 1 tay giơ cạnh mặt — cũng là avatar) · 2–25 = tràng đấm thật 15 khung/giây (mỗi khung 4 tick; đã bỏ 9 khung AI tách mất tay đang vung nhoè):
//    vung tay → đấm thẳng → thủ thế → đấm liên tiếp (lấy từ 0–4s của clip; đoạn sau máy quay sát, mèo bị cắt mép → bỏ).
//    Mọi khung cùng khổ (cắt chung 1 hộp, chân chạm đáy) → đổi khung không giật. Ảnh rộng ngang (tay duỗi) → _byH giữ thân cao bằng bộ khung cũ.
const BX_N=25, BX_DUR=Array.from({length:BX_N},(_,i)=>i===0?8:4), BX_LOOP=BX_DUR.reduce((a,b)=>a+b,0);
const BX_FR=Array.from({length:BX_N},(_,i)=>{ const im=new Image(); im._noMask=true; /* khung đã tách nền sẵn — không cho _stickerMask gặm mép (nhoè viền) */ im._byH=1.08;
  im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.src='assets/img/boxingcat/BX_V_'+String(i+1).padStart(2,'0')+'.webp'; return im; });   // hiệu ứng cú đấm: {x,y,a,dmg,t,T,cr:[vết nứt],sh:[mảnh kính]
function _bxTier(d){ return d>=250?3:d>=180?2:d>=100?1:0; }   // (bậc VFX Râu Trắng dùng chung với Gigachad — giữ 0..3)
function _bxTierB(d){ return d>=500?4:_bxTier(d); }   // 🥊 Boxing Cat: thêm mốc ≥500 = ĐẤM CHẤN ĐỘNG (anh dặn 15/11)
function _bxPunch(f,u){   // tung cú đấm đã tích vào u (fighter hoặc quân triệu hồi)
  const B=f._bx, dmg=B.dmg, a=Math.atan2(u.y-f.y,u.x-f.x), tier=_bxTier(dmg), hx=u.x-Math.cos(a)*u.size*0.6, hy=u.y-Math.sin(a)*u.size*0.6;
  _bmPhaTW(f,u);   // ⏱️ (anh 27/12) đã miễn khống chế: đấm trúng Jotaro lúc thời gian dừng → phá The World
  if(_bjTry(f,u)) return;   // ⚔️ kèo định mệnh Boxing × Jotaro: cả hai cùng cầm cú kết liễu → ĐỌ TAY (js/boxing-jotaro.js)
  if(dmg>=BM.DMG) _bmBat(f);   // 🔴 (anh 27/12) tung trúng 1 cú ≥500 → từ đây MIỄN MỌI KHỐNG CHẾ, dính thì mắt đỏ (js/boxing-mien.js)
  if(dmg>=BXD_DMG && !bxDeath && fighters.includes(u)){ _bxDeathStart(f,u,dmg,a,hx,hy); B.dodge=0; B.st='rest'; B.t=BX_REST; B.dmg=BX_BASE; f.actionState='attack'; f.actionTimer=14; return; }   // 💀 DEATH PUNCH
  if(fighters.includes(u)) u.takeDamage(dmg,f); else _summonTakeDamage(u,dmg,f);
  const kb=Math.min(20,4+dmg*0.035); u.vx=(u.vx||0)+Math.cos(a)*kb; u.vy=(u.vy||0)+Math.sin(a)*kb;
  if(dmg>BX_STUN_DMG && u.stun!==undefined) u.stun=Math.max(u.stun||0,BX_STUN_T);
  _bxPunchFx(f,hx,hy,a,dmg);
  B.dodge=0; B.st='rest'; B.t=BX_REST; B.dmg=BX_BASE; f.actionState='attack'; f.actionTimer=14; _bxChgStop(f);
}
function _bxChgStop(f){ const a=f._bxChg; f._bxChg=null; if(a && a.pause){ try{ a.pause(); _longSfx.delete(a); }catch(e){} } }   // 💪 hết giữ lực (đấm / chết) → tắt tiếng gồng
// 🥊 hiệu ứng + tiếng CÚ ĐẤM theo bậc dame (≥100 · ≥180 · ≥250 = đấm max) — dùng chung cho Boxing Cat và Gigachad
function _bxFxAt(f,hx,hy,a,dmg){ const tier=_bxTier(dmg);
  if(f.type==='gigachad') playSample('hit_heavy',0.8,0.35);   // 🗿 (anh 15/12 tối) Gigachad dạng thường: KHÔNG tiếng nổ to Râu Trắng nữa — chỉ 1 tiếng đấm nặng gọn
  else playSample(tier>0?'bx_whitebeard':'hit_heavy',[0.8,0.8,0.95,1.1][tier]);   // 🥊 từ 100 dame trở lên: tiếng đấm Râu Trắng (to dần theo bậc)
  if(tier>0){ const deb=[];
    // 🗿 Gigachad (anh dặn 30/10): VFX gói trong ~2× NẮM ĐẤM (thân to thì nắm đấm to theo, không phủ cả sân) · bậc thấp CHỈ quả cầu tròn · không tối cả sân
    const gc=f.type==='gigachad', T=[0,30,40,54][tier], R=gc ? f.size*GC_FIST_R*2 : f.size*[0,1.25,1.8,1.6][tier], ND=gc ? [0,0,8,12][tier] : [0,9,16,22][tier];
    for(let i=0;i<ND;i++){ const an=Math.random()*Math.PI*2, r=gc?R*Math.random()*0.4:f.size*Math.random()*0.8, sp=(gc?R*0.6/T:(tier>=2?1.6:0.9))*(0.5+Math.random()); deb.push({x:Math.cos(an)*r,y:Math.sin(an)*r,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,s:(gc?R*0.5:f.size)*(0.08+Math.random()*0.16)*(tier>=2?1.3:1),rot:Math.random()*6,vr:(Math.random()-0.5)*0.25,g:Math.random()<0.5}); }   // đá vụn / mảnh vỡ trong quả cầu
    const cr=[]; if(tier>=3){ const L=gc?R*1.3:Math.hypot(W,H); for(let i=0;i<16;i++){ const an=i/16*Math.PI*2+(Math.random()-0.5)*0.35, pts=[[0,0]]; let r=0; while(r<L){ r+=L*(0.12+Math.random()*0.18); const aj=an+(Math.random()-0.5)*0.22; pts.push([Math.cos(aj)*r,Math.sin(aj)*r]); }
        const br=[]; for(let b=0;b<2;b++){ const p0=pts[1+Math.floor(Math.random()*(pts.length-2))], ba=an+(Math.random()<0.5?-1:1)*(0.35+Math.random()*0.5), bl=L*(0.08+Math.random()*0.12); br.push([p0,[p0[0]+Math.cos(ba)*bl,p0[1]+Math.sin(ba)*bl]]); } cr.push({pts,br}); } }   // vết nứt không khí dài thẳng như tia chớp
    bxFx.push({x:hx,y:hy,a,dmg,tier,t:0,T,R,deb,cr,dark:!gc});
    addShake([0,3,6,10][tier],[0,6,9,12][tier]);
  }
}
// 🥊🔥 VFX MỚI của Boxing Cat (làm lại 15/11 — VFX Râu Trắng quả cầu + nứt kính đã chuyển cho Gigachad, xem _bxFxAt).
//   TÍCH DAME = cảm giác NGUY HIỂM tăng dần: hào quang lửa bám dáng (cam → đỏ rực → thêm lửa đen viền đỏ), tàn lửa bốc,
//   vòng cảnh báo dưới chân đập như NHỊP TIM (càng tích càng nhanh), mốc ≥250 thêm chữ 「ゴゴゴ」 + viền màn đỏ phập phồng.
//   CÚ ĐẤM: vệt nắm đấm lao tới · vụ nổ va chạm (ảnh GPT nền đen, cộng sáng) · vạch tốc độ manga · vòng xung kích ·
//   ≥180 sóng bóp méo không gian · ≥250 khung đảo màu đen trắng kiểu anime. Mọi thứ "ngẫu nhiên" băm theo số (không Math.random → video khớp lúc thử).
const BX_IMPACT=new Image(); BX_IMPACT.src='assets/img/boxingcat/BX_IMPACT.webp';
const _bxH=n=>{ const v=Math.sin(n*127.1+311.7)*43758.5453; return v-Math.floor(v); };
function _bxHeat(f){ const B=f._bx; return (B && B.st==='warm') ? Math.max(0,Math.min(1,(B.dmg-BX_BASE)/(250-BX_BASE))) : 0; }   // 0 → 1 (đủ 250)
// hào quang lửa bám đúng dáng khung đang vẽ — gọi trong hệ toạ độ của thân (đã dời tới tâm, đã lật), TRƯỚC khi vẽ ảnh
function _bxAuraDraw(f,img,sx,sy,sw,sh,dw,dh){
  const h=_bxHeat(f); if(h<=0.03 || !window.VfxGL || !VfxGL.drawAura) return;
  const tier=_bxTier(f._bx.dmg), t=tick/60, o={x:0,y:dh/2,w:dw,h:dh,t,sx,sy,sw,sh};
  if(tier>=3) VfxGL.drawAura(ctx,img,{...o,preset:'haki',k:1,seed:3,rise:0.26});   // lửa ĐEN viền đỏ: sắp nổ
  VfxGL.drawAura(ctx,img,{...o,preset:'fire',k:(0.3+0.7*h)*(1-0.45*(f._bxHk||0)),seed:1,rise:0.1+0.2*h,speed:1.6+1.4*h,c1:tier>=2?'#ff3d00':'#ff8a1a',c2:tier>=2?'#7a0000':'#c41a00'});   // lúc GIỮ LỰC (≥800) lửa dịu bớt cho hơi nước / mắt sáng nổi lên
}
// 🥊💪 (anh 30/11) GIỮ LỰC kiểu ALL MIGHT từ mốc 800: THÔI ĐẤM GIÓ, đứng yên 1 dáng tụ lực (khung 19 = BX_V_20, anh chọn) tới lúc chạm địch.
//    Cơ chế không đổi (vẫn cộng dame mỗi nhịp, vẫn né 2 lần) — chỉ đổi phần nhìn: mặt chìm bóng tối + 2 mắt sáng xanh trắng, hơi nước bốc từ người,
//    gió bị hút về nắm đấm + quả cầu khí nén ở nắm đấm, mặt sàn dưới chân bị ép (lớp tối + vòng áp lực toả + bụi bị đẩy ra). Toạ độ đo trên ảnh (lưới số 30/11).
const BX_HOLD=800, BX_HOLD_FR=19, BX_HOLD_EYE=[[0.609,0.388],[0.539,0.394]], BX_HOLD_FIST=[0.60,0.545], BX_HOLD_FACE={x0:0.395,x1:0.65,y0:0.2,y1:0.5};
const BX_STEAM=[[0.45,0.24],[0.6,0.24],[0.38,0.4],[0.52,0.3],[0.3,0.55],[0.58,0.6],[0.42,0.62],[0.25,0.7],[0.5,0.45],[0.35,0.33]];
function _bxHoldK(f){ const B=f._bx; return (!f.dead && B && B.st==='warm' && B.dmg>=BX_HOLD) ? 0.45+0.55*Math.min(1,(B.dmg-BX_HOLD)/(BXD_DMG-BX_HOLD)) : 0; }
let _bxShC=null, _bxPuff=null;
function _bxPuffImg(){ if(_bxPuff) return _bxPuff; const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'), gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(0.45,'rgba(255,255,255,0.55)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); return _bxPuff=c; }
// gọi NGAY SAU khi vẽ ảnh thân (hệ toạ độ thân): chụp phép biến đổi cho VFX ngoài thân + phủ bóng mặt + 2 mắt sáng
function _bxHoldPost(f,img,dw,dh){
  f._bxXf=ctx.getTransform(); f._bxDW=dw; f._bxDH=dh;
  const k=_bxHoldK(f); f._bxHk=(f._bxHk||0)+(k-(f._bxHk||0))*0.12; if(f._bxHk<0.01) f._bxHk=0; const hk=f._bxHk;
  if(hk<=0 || img!==BX_FR[BX_HOLD_FR] || !img.naturalWidth) return;
  const FB=BX_HOLD_FACE, iw=img.naturalWidth, ih=img.naturalHeight, sx=FB.x0*iw, sy=FB.y0*ih, sw=(FB.x1-FB.x0)*iw, sh=(FB.y1-FB.y0)*ih;
  if(!_bxShC){ _bxShC=document.createElement('canvas'); _bxShC.width=Math.ceil(sw); _bxShC.height=Math.ceil(sh); }
  const c=_bxShC, g=c.getContext('2d'), cw=c.width, ch=c.height;
  g.globalCompositeOperation='source-over'; g.clearRect(0,0,cw,ch); g.drawImage(img,sx,sy,sw,sh,0,0,cw,ch);
  g.globalCompositeOperation='source-in'; { const gr=g.createLinearGradient(0,0,0,ch); gr.addColorStop(0,'rgba(12,14,40,0.8)'); gr.addColorStop(0.6,'rgba(12,14,40,0.74)'); gr.addColorStop(0.8,'rgba(12,14,40,0)'); g.fillStyle=gr; g.fillRect(0,0,cw,ch); }   // bóng đổ từ trán xuống quá mắt
  g.globalCompositeOperation='destination-in'; g.save(); g.translate(cw*0.56,ch*0.42); g.scale(1,ch/cw); { const R=cw*0.62, gr=g.createRadialGradient(0,0,R*0.55,0,0,R); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(-R,-R,2*R,2*R); } g.restore();   // mép bóng mềm, không cạnh thẳng
  g.globalCompositeOperation='source-over';
  ctx.save(); ctx.globalAlpha*=Math.min(0.9,hk*1.1); ctx.drawImage(c,(FB.x0-0.5)*dw,(FB.y0-0.5)*dh,(FB.x1-FB.x0)*dw,(FB.y1-FB.y0)*dh); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation='lighter';   // 👀 2 mắt sáng xanh trắng trong bóng tối + vệt loé ngang mảnh
  const br=0.85+0.15*Math.sin(tick*0.09);
  if(!_bmRed(f)) for(const [u,v] of BX_HOLD_EYE){ const x=(u-0.5)*dw, y=(v-0.5)*dh, r=dh*0.085*br;
    const gr=ctx.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,`rgba(255,255,255,${hk})`); gr.addColorStop(0.12,`rgba(235,250,255,${hk})`); gr.addColorStop(0.35,`rgba(120,210,255,${0.6*hk})`); gr.addColorStop(1,'rgba(40,140,255,0)');
    ctx.fillStyle=gr; ctx.fillRect(x-r,y-r,2*r,2*r);
    ctx.fillStyle=`rgba(200,240,255,${0.7*hk*br})`; ctx.beginPath(); ctx.ellipse(x,y,dw*0.12*br,dh*0.007,0,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
}
function _bxHoldPt(L,f,u,v){ return L.transformPoint(new DOMPoint((u-0.5)*f._bxDW,(v-0.5)*f._bxDH)); }
// ngoài thân (toạ độ thế giới, vẽ SAU nhân vật): hơi nước bốc + gió hút về nắm đấm + quả cầu khí nén
function _bxHoldFx(f){ const hk=f._bxHk||0; if(hk<=0 || !f._bxXf || f._lastSprite && f._lastSprite.img!==BX_FR[BX_HOLD_FR]) return;
  const L=ctx.getTransform().inverse().multiply(f._bxXf), id=(f.slotIdx||0)*131, s=f.size, pf=_bxPuffImg();
  ctx.save();
  { const P=56, N=Math.round(8+16*hk);   // ♨️ hơi nước trắng bốc nghi ngút (cuộn lên, nở to, tan)
    for(let i=0;i<N;i++){ const ph=((tick+_bxH(id+i*1.7)*P)%P)/P, q=BX_STEAM[i%BX_STEAM.length], p=_bxHoldPt(L,f,q[0]+(_bxH(id+i*2.9)-0.5)*0.06,q[1]+(_bxH(id+i*4.1)-0.5)*0.05);
      const x=p.x+Math.sin(ph*3.2+i*1.3)*s*0.22*ph, y=p.y-ph*s*(1.0+0.6*_bxH(id+i*6.3)), r=s*(0.16+0.5*ph)*(0.75+0.5*_bxH(id+i*3.3));
      ctx.globalAlpha=hk*0.34*Math.sin(Math.min(1,ph*1.15)*Math.PI); ctx.drawImage(pf,x-r,y-r,2*r,2*r); } }
  ctx.globalAlpha=1; ctx.globalCompositeOperation='lighter';
  const F=_bxHoldPt(L,f,BX_HOLD_FIST[0],BX_HOLD_FIST[1]);
  { const P=20, M=Math.round(6+10*hk); ctx.lineCap='round';   // 🌪️ gió bị hút dồn về nắm đấm
    for(let i=0;i<M;i++){ const an=_bxH(id+i*2.3)*Math.PI*2, ph=((tick+_bxH(id+i*5.1)*P)%P)/P, e=Math.pow(1-ph,1.4), r=s*(0.3+2.3*e), len=s*(0.25+0.45*e), dx=Math.cos(an), dy=Math.sin(an)*0.8;
      ctx.strokeStyle=`rgba(255,246,220,${hk*0.75*Math.sin(ph*Math.PI)})`; ctx.lineWidth=1+1.6*_bxH(id+i*7.7);
      ctx.beginPath(); ctx.moveTo(F.x+dx*r,F.y+dy*r); ctx.lineTo(F.x+dx*(r+len),F.y+dy*(r+len)); ctx.stroke(); } }
  { const r=s*(0.3+0.1*Math.sin(tick*0.35))*(0.6+0.4*hk), gr=ctx.createRadialGradient(F.x,F.y,0,F.x,F.y,r);   // 🟡 quả cầu khí nén vàng trắng ở nắm đấm
    gr.addColorStop(0,`rgba(255,255,240,${0.9*hk})`); gr.addColorStop(0.35,`rgba(255,220,110,${0.5*hk})`); gr.addColorStop(1,'rgba(255,170,40,0)'); ctx.fillStyle=gr; ctx.fillRect(F.x-r,F.y-r,2*r,2*r); }
  ctx.restore();
}
// mặt SÀN bị ép dưới chân (lớp hiệu ứng mặt sàn — sàn vỡ thì mất theo): quầng tối + vòng áp lực toả + bụi bị đẩy dạt ra
function _bxHoldFloor(){ for(const f of fighters){ if(f.type!=='boxingcat' || f.dead) continue; const hk=f._bxHk||0; if(hk<=0) continue;
  const s=f.size, x=f.x, y=f.y+s*0.9, id=(f.slotIdx||0)*173, pf=_bxPuffImg();
  ctx.save(); ctx.translate(x,y); ctx.scale(1,0.34);
  { const R=s*1.7, gr=ctx.createRadialGradient(0,0,0,0,0,R); gr.addColorStop(0,`rgba(0,0,0,${0.32*hk})`); gr.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=gr; ctx.fillRect(-R,-R,2*R,2*R); }
  for(let j=0;j<2;j++){ const P=48, ph=((tick+j*P/2)%P)/P, R=s*(0.9+1.6*ph);
    ctx.strokeStyle=`rgba(255,240,210,${0.5*hk*(1-ph)})`; ctx.lineWidth=s*0.06*(1-ph)+1; ctx.beginPath(); ctx.arc(0,0,R,0,Math.PI*2); ctx.stroke(); }
  ctx.restore();
  ctx.save(); const N=Math.round(6+8*hk);
  for(let i=0;i<N;i++){ const P=40, ph=((tick+_bxH(id+i*1.9)*P)%P)/P, an=_bxH(id+i*3.7)*Math.PI*2, d=s*(0.8+1.5*Math.pow(ph,0.6)), r=s*(0.12+0.22*ph);
    ctx.globalAlpha=hk*0.3*(1-ph); ctx.drawImage(pf,x+Math.cos(an)*d-r,y+Math.sin(an)*d*0.34-r*0.6,2*r,1.2*r); }
  ctx.restore(); } }
function _bxPunchFx(f,hx,hy,a,dmg){ const tier=_bxTierB(dmg);
  // 💥 (anh 21/12) ≥500: THAY sóng âm phá rào + vỡ sàn (Ver 618) bằng hiệu ứng CHẤN VỠ KHÔNG GIAN Râu Trắng CŨ của chính Boxing Cat (trước 15/11, sau đó Gigachad cũ dùng):
  //    nền tối lại, quả cầu chấn động trong suốt, đá vụn văng, vết nứt không khí trắng xuyên cả màn + tiếng bx_whitebeard — đúng bậc nặng nhất của _bxFxAt (bản Boxing Cat, không phải bản thu nhỏ của Gigachad)
  if(tier===4){ _bxFxAt(f,hx,hy,a,Math.max(250,dmg)); _bqStart(f,hx,hy,a); return; }   // 🌍 (anh 25/12) + nứt kính cả màn, sân nghiêng, sóng phá đủ 4 cạnh — js/boxing-gura.js
  // 🔊 tiếng đấm NẶNG DẦN theo dame (anh dặn 15/11 — bỏ tiếng Râu Trắng cũ, giờ là của Gigachad) · cú nặng xếp 2–3 lớp
  if(tier===0) playSample('se_punch_high',0.95);
  else if(tier===1) playSample('se_punch_heavy',1.0);
  else if(tier===2){ playSample('se_super_hit',1.0); playSample('se_impact_stop',0.6); }
  else { playSample('cine_strongpunch',1.0); playSample('se_super_hit',0.9); playSample('se_big_explode',0.6); }
  bxFx.push({k:'p',x:hx,y:hy,fx:f.x,fy:f.y,a,tier,t:0,T:[16,22,28,34][tier],R:f.size*[0.8,1.1,1.45,1.9][tier],sd:tick});
  addShake([2,5,9,16][tier],[5,8,11,16][tier]);
  // (bỏ 21/12) ≥500 sóng âm chấn động phá rào + vỡ sàn (bxQuake) — bxQuake / _bxQuakeTick giờ chỉ còn DEATH PUNCH dùng
}
// 💀 (anh 29/11 · LÀM LẠI 30/11) CÚ ĐẤM ≥1000 = DEATH PUNCH — cả trận đứng hình:
//   ① KHUNG GHÉP 1.5s (anh 30/11 "đẹp, thay luôn đòn kết liễu cũ"): chính đoạn 3.9–5.38s mẫu Pinterest 409053578669939911 (tâm ngắm → khung đen → tranh 4 tông + sét),
//      cô gái được THAY bằng Boxing Cat, bao cát giữ nguyên — dựng bằng skill ghep-canh (tools/x/ghep-canh.html + tools/x/ghep/bx-baocat.json) → 36 ảnh BX_DP_00..35 phủ kín màn
//      (Boxing Cat đứng bên phải địch → lật ngang khung). Dưới khung ghép: Boxing Cat đã LAO TỚI, nắm đấm cắm vào địch (khung tung đấm BX_V_25).
//   ② 1 khung TRẮNG vệt quệt · ③ SÓNG ÂM toả nhanh + RUNG LẮC màn hình và sân, sân còn NGUYÊN ("như không có gì xảy ra") · ④ KHỰNG lặng · ⑤ BÙM: chớp → sóng vỡ rào → sàn vỡ từ tâm ra
//      (anh 30/11). 1vs1 kết liễu: sàn + móng + rào biến mất (sàn và nền là 2 vật thể riêng), địch văng ra vũ trụ, chỉ còn Boxing Cat trên 1 mảnh sân. Trận khác: vỡ 1 vùng + ăn dame lúc BÙM.
//   🎵 tích đủ 1000 → You Say Run (All Might); vào cutscene đổi sang đoạn dồn, nhịp dồn rơi đúng khung tranh 4 tông (khung ghép giây 0.48). Không lồng giọng (anh 30/11).
// ⏱️ (anh 30/11 "căn nhịp cao trào chuẩn, chuẩn trong từng nhịp đấm") mốc cảnh BÁM LƯỚI PHÁCH You Say Run sau nhịp dồn: 116.7 BPM = 1 phách 514ms,
//    phách 0 = nhịp dồn = khung tranh 4 tông (toon 480) → phách 2 = 1508 (khung trắng + cú smash) · phách 3 = 2022 (khựng lặng) · phách 4 = 2537 (BÙM) · phách 6 = 3565 (hết)
//    sóng âm (wave) đi NGAY sau khung trắng (80ms) — sóng âm trước rồi mới nổ to (anh 30/11)
const BXD_DMG=1000, BXD={blk:420, toon:480, white:1508, wave:1588, still:2022, boom:2537, thaw:3565, end:3565}, BXD_CAM_Z=2.3;
const BXD_DROP=16.49;   // giây NHỊP DỒN trong bx_ysr_drop.mp3 — đo lại 30/11 theo biên độ từng mẫu: bùng từ 16.487, đỉnh 16.50 (mốc cũ 16.46 đo bằng cửa sổ 100ms → nhạc bùng trễ ~30ms so với khung)
const BXD_FIST=[0.06,0.585], BXD_LUNGE=140;   // nắm đấm trong BX_V_25 (tỉ lệ ảnh, đo alpha 30/11: mép trái x 0.03–0.08, y 0.50–0.67) · lao tới trong 0.14s
// 📦 KHO VFX CUTSCENE (anh 30/11: "làm ra, anh duyệt thì lưu lại làm tiêu bản, tích thành 1 kho, dùng cho cả phim lẫn game") — docs/notes/kho-vfx.md
//    mỗi tiêu bản = chuỗi khung ghép (skill ghep-canh; vai ĐÁNH vẽ sẵn) + <prefix>.json ô ĐỐI THỦ từng khung → _khoDraw vẽ cho ĐỐI THỦ BẤT KỲ (game tự tô theo bảng màu khung).
//    Đổi vai đánh sang meme khác = chạy lại ghep-canh với ảnh meme đó (chép config, đổi img) → tiêu bản mới. Chỉ tải khi trận có meme dùng tiêu bản.
const KHO_VFX={ 'bx-baocat':{ name:'Punch impact (punching bag → opponent)', dir:'assets/img/boxingcat/', prefix:'BX_DP', n:36, fps:24, cfg:'tools/x/ghep/bx-baocat.json' } };
function _khoLoad(id){ const K=KHO_VFX[id]; if(!K) return null; if(!K.plates){ K.plates=Array.from({length:K.n},(_,i)=>{ const im=new Image(); im._noMask=true; im.src=K.dir+K.prefix+'_'+String(i).padStart(2,'0')+'.webp'; return im; });
    fetch(K.dir+K.prefix+'.json'+(window.GAME_VERSION?'?v='+GAME_VERSION.build:'')).then(r=>r.json()).then(j=>{ K.track=j; }).catch(()=>{}); } return K; }
function _bxdPlateLoad(){ _khoLoad('bx-baocat'); }
let bxDeath=null;
// 🏝️ sau DEATH PUNCH (1vs1 kết liễu): TOÀN BỘ sàn đấu (mặt sàn, móng đá, pha lê, rào, tiêu đề) biến mất — chỉ còn NỀN (canvas) + 1 MẢNH SÂN lơ lửng + Boxing Cat. Sân và nền là 2 vật thể riêng.
let bxIsle=null;
function _bxIsleDraw(){ const I=bxIsle, u=W/480, AT=_AT(); if(!_floorCache || _floorCache.th!==ARENA_THEME) _floorCache=_floorBuild(); const F=_floorCache;
  // (anh 30/11 "hạn chế hình tam giác, xấu lắm") mặt trên viền CONG mượt (không còn đa giác 12 cạnh) · bên dưới là KHỐI ĐÁ TRÒN gồ ghề thon dần, có vân lớp, vết nứt, đá nhỏ treo — không mảnh tam giác
  const top=I.P.map(([a,b])=>[I.x+a,I.y+b]), H_=k=>_bxH(I.sd+k);
  const smooth=(pts,close)=>{ const n=pts.length; ctx.beginPath(); const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]; let s=close?m(pts[n-1],pts[0]):pts[0]; ctx.moveTo(s[0],s[1]);
    for(let i=close?0:1;i<(close?n:n-1);i++){ const p=pts[i], q=m(p,pts[(i+1)%n]); ctx.quadraticCurveTo(p[0],p[1],q[0],q[1]); } if(!close){ const l=pts[n-1]; ctx.lineTo(l[0],l[1]); } else ctx.closePath(); };
  const rx=I.r*1.1, depth=I.r*1.35, R=[];   // khối đá: nửa dưới elip + gồ ghề, thon về đáy (đáy hơi lệch)
  for(let i=0;i<=16;i++){ const a=i/16*Math.PI, k=Math.sin(a), bump=1+(H_(i+3)-0.5)*0.22; R.push([I.x+Math.cos(a)*rx*(1-0.25*k)*bump, I.y+u*2+Math.pow(k,0.8)*depth*bump*(0.85+0.15*Math.cos(a*2+H_(9)))]); }
  ctx.save();
  smooth(R,true); const gr=ctx.createLinearGradient(0,I.y,0,I.y+depth); gr.addColorStop(0,AT.rockL); gr.addColorStop(0.55,AT.rockD); gr.addColorStop(1,AT.rockD); ctx.fillStyle=gr; ctx.fill();
  ctx.save(); smooth(R,true); ctx.clip();
  const lg=ctx.createLinearGradient(I.x-rx,0,I.x+rx,0); lg.addColorStop(0,'rgba(255,255,255,0.16)'); lg.addColorStop(0.45,'rgba(255,255,255,0)'); lg.addColorStop(1,'rgba(0,0,0,0.28)'); ctx.fillStyle=lg; ctx.fillRect(I.x-rx*1.2,I.y,rx*2.4,depth*1.3);   // sáng trái, tối phải
  ctx.strokeStyle='rgba(0,0,0,0.22)'; ctx.lineWidth=u*1.2; for(let b=1;b<=3;b++){ const yy=I.y+depth*(0.18+b*0.17); ctx.beginPath(); for(let i=0;i<=12;i++){ const x=I.x-rx+i/12*rx*2, y=yy+Math.sin(i*1.3+b+H_(b*7)*3)*u*2.2; i?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.stroke(); }   // vân lớp đá
  ctx.strokeStyle='rgba(0,0,0,0.35)'; ctx.lineWidth=u*0.9; for(let c=0;c<3;c++){ let x=I.x+(H_(c*11)-0.5)*rx*1.2, y=I.y+depth*0.15; ctx.beginPath(); ctx.moveTo(x,y); for(let s=0;s<4;s++){ x+=(H_(c*11+s+1)-0.5)*u*7; y+=depth*0.13; ctx.lineTo(x,y); } ctx.stroke(); }   // vết nứt
  ctx.restore();
  ctx.strokeStyle='rgba(10,6,20,0.45)'; ctx.lineWidth=u*1.1; smooth(R,true); ctx.stroke();
  for(let p=0;p<3;p++){ const px=I.x+(H_(p*5+40)-0.5)*rx*0.9, py=I.y+depth*(0.95+0.25*H_(p*5+41)), pr=u*(2.5+3*H_(p*5+42));   // đá nhỏ treo bên dưới
    const pg=ctx.createRadialGradient(px-pr*0.3,py-pr*0.3,0,px,py,pr*1.2); pg.addColorStop(0,AT.rockL); pg.addColorStop(1,AT.rockD); ctx.fillStyle=pg; ctx.beginPath(); ctx.ellipse(px,py+p*u*3,pr*1.15,pr,H_(p)*2,0,6.283); ctx.fill(); }
  ctx.fillStyle=AT.ledge; ctx.save(); ctx.translate(0,u*3); smooth(top,true); ctx.fill(); ctx.restore();   // gờ dày của mảnh sân
  ctx.save(); smooth(top,true); ctx.clip(); ctx.drawImage(F.c,-F.ML,-F.MT,W+F.ML*2,H+F.MT+F.MB); ctx.restore();   // mặt trên = đúng hoạ tiết sàn
  ctx.strokeStyle='rgba(20,12,30,0.8)'; ctx.lineWidth=u*1.4; smooth(top,true); ctx.stroke(); ctx.restore(); }
function _bxDeathStart(f,u,dmg,a,hx,hy){ _bxdPlateLoad(); _bxsLoad();
  const others=fighters.filter(o=>!o.dead && o!==f && o!==u), conNua=!!(tbBattleCtx && tbState && tbState.activeIdx[u.team]+1<tbState.rosters[u.team].length);   // 👥 Team Battle 3vs3: đội kia còn con kế tiếp → chưa hết trận (không sập cả sân, nhạc không khoá tới hết bài)
  bxDeath={f,u,dmg,a,x:hx,y:hy,t0:performance.now(),ev:{},mir:u.x<f.x,eS:u._lastSprite?{...u._lastSprite}:null,   // eS: ảnh đối thủ lúc bị đấm → vẽ vào ô bao cát của khung ghép
    island:dmg>=(u.hp||0) && !others.length && !conNua && !duoCtx && !ffa3Ctx && !fanCtx && !bossCtx};   // 🏝️ 1vs1 kết liễu: chấn vỡ CẢ SÂN, chỉ còn Boxing Cat trên 1 mảnh sân · mir: Boxing Cat bên phải → lật khung ghép
  bxDeath.s=dmg>=BXS_DMG;   // 🥊💥 (anh 24/12) ≥1500: cảnh SMASH riêng (js/boxingcat-smash.js)
  bxDeath.ban=window._bxsEp||(bxDeath.island && _bxH(tick*7+Math.round(hx)*3+Math.round(hy))>=0.5?'B':'A');   // 2 bản, cú KẾT LIỄU 1vs1 ra 1 trong 2 theo seed trận (anh 24/12 "lưu cả 2 option cho đa dạng"): B = To the Moon · A = hất bay lên trời; chưa chết thì luôn A
  _bxChgStop(f);
  // 🎵 (anh 30/11 "phát cho tới hết, cho tới khi dừng hẳn") cú này KẾT THÚC TRẬN → đoạn cao trào You Say Run (bx_ysr_drop 19s) phát HẾT FILE, không bị cắt,
  //    qua cả lúc hết trận (stopAllBattleMusic(true) giữ lại — như nhạc theme Friend), chỉ tắt khi ra menu / vào trận mới.
  //    Trận còn tiếp (địch sống sót / còn địch khác) → như cũ: ~2.5s sau nhịp dồn về lại nhạc nostalgia.
  f._bxFin=dmg>=(u.hp||0) && !fighters.some(o=>!o.dead && o!==u && o.team!==f.team) && !conNua && !fanCtx && !bossCtx;
  f._bxOldT=bxDeath.t0+(19.0-BXD_DROP)*1000+BXD.toon; f._bxDropT=f._bxFin ? Infinity : f._bxOldT;
  battleFreezeTimer=Math.max(battleFreezeTimer,2); playSample('se_impact_stop',1.0); _bxMusic(f); }
function _bxDeathTick(){ if(bxIsle && bxIsle.f && !bxIsle.f.dead){ const f=bxIsle.f; f.x=bxIsle.fx; f.y=bxIsle.fy; f.vx=0; f.vy=0; }   // 🏝️ đứng yên trên mảnh sân
  const D=bxDeath; if(!D) return; const ms=performance.now()-D.t0, E=D.ev, f=D.f, u=D.u;
  if(ms<BXD.thaw) battleFreezeTimer=Math.max(battleFreezeTimer,2);
  const at=(k,t,fn)=>{ if(!E[k] && ms>=t){ E[k]=true; fn(); } };
  at('aim',0,()=>playSample('se_charge',0.7,BXD.blk/1000));
  if(D.s){ if(ms<BXS.cut) f._bxHk=1;   // vẫn dáng gồng, mắt rực
    at('gio',BXD.white,()=>playSample('se_big_explode',0.7,0.5));
    if(D.island) at('tat',BXS.hit,()=>{ _stopFighterSfx(u); if(u._azAudio) _azStop(u); });   // 🔇 cú kết liễu: nắm đấm chạm mặt là nhạc riêng của đối thủ tắt phụt (Azel…) → chỉ còn You Say Run
    if(D.ban==='B'){ at('lao',BXS_LAO+30,()=>playSample('se_whoosh_fast',1.0)); at('cam',BXS.hit,()=>{ playSample('cine_strongpunch',1.0); playSample('se_impact_stop',0.8); });   // đấm THẬT vào mặt
      at('lang',BXD.still,()=>{ const a=f._bxMus; if(a && !a.paused){ D.mu={a,p:a.currentTime,t:ms}; try{ a.pause(); }catch(e){} } });   // ra ngoài vũ trụ: im bặt đúng 1 phách
      at('tink',2285,()=>playSample('bx_tink',0.5));   // bé xíu giữa khoảng im (kém cú BÙM ~11 dB) → BÙM mới to
      if(D.mu && ms>=BXD.boom){ const M=D.mu; D.mu=null; try{ M.a.currentTime=M.p+(ms-M.t)/1000*(M.a.playbackRate||1); M.a.play().catch(()=>{}); }catch(e){} } }   // BÙM: nhạc vào lại đúng phách
    else { at('muc',BXD.toon,()=>playSample('se_impact_stop',0.6)); at('lao',826,()=>playSample('se_whoosh_fast',1.0)); at('cam',BXS.hit,()=>{ playSample('cine_strongpunch',1.0); playSample('se_super_hit',1.0); playSample('se_impact_stop',0.8); }); }
    at('vo',BXS.ve,()=>{ if(D.ban==='B') _bxsTrangTreo(D); if(D.island) _bxsDonSan(f); }); }   // ⛔ (anh 24/12) ≥1500 KHÔNG vỡ sân nữa: trắng tan ra là sân còn nguyên
  at('blk',BXD.blk,()=>{ if(D.s){ f.actionState='attack'; f.actionTimer=200; return; } playSample('cine_strongpunch',1.0); playSample('ed_hit5',0.7,0.3); f.actionState='attack'; f.actionTimer=200; });
  at('zap',BXD.toon,()=>{ if(!D.s) playSample('bc_zap',0.5,(BXD.white-BXD.toon)/1000); });
  const im=D.s && D.ban==='B';   // 🌑 To the Moon: ra vũ trụ là im bặt → đuôi cú smash + sóng xung kích ngắt đúng lúc đó (mốc still), để cú "tink" nghe rõ
  at('wht',BXD.white,()=>playSample('bx_pu_smash',1.0,im?(BXD.still-BXD.white)/1000-0.01:null));   // 💥 phách 2: cú SMASH của "Plus Ultra" (đã tách giọng, anh 30/11) — thay se_super_hit
  at('wave',BXD.wave,()=>{ playSample('se_shockwave',1.0,im?(BXD.still-BXD.wave)/1000-0.01:1.0); _sndRngKeep('kn_boom_low');   // (anh 30/11) sóng âm TRƯỚC — chỉ tiếng sóng, bỏ tiếng ầm kn_boom_low để BÙM sau mới là cú nổ to
   // ③ SÓNG ÂM đi trước: bóp méo + vòng toả nhanh + rung lắc — sân còn nguyên
    if(!D.s) bxFx.push({k:'p',x:D.x,y:D.y,fx:f.x,fy:f.y,a:D.a,tier:4,t:0,T:60,R:f.size*2.6,sd:tick,nd:1}); });
  if(ms>=BXD.wave && ms<BXD.still && tick%3===0){ const k=(ms-BXD.wave)/(BXD.still-BXD.wave); addShake(Math.round(4+12*(1-k)),4); }   // 🫨 rung lắc liên tục màn + sân, mạnh rồi dịu (dur < str-2 → không bật loé trắng mặc định)
  at('boom',BXD.boom,()=>{ playSample('bx_boom',1.0); playSample('bx_pu_boom',0.9);   // ⑤ BÙM phách 4 (anh 30/11 "nổ khác lực hơn"): bx_boom = super-explosion + nuke-bomb (myinstants) trộn 2 lớp, KHÔNG chuẩn hoá (to ngang nhạc) + đuôi va chạm Plus Ultra
   // ⑤ BÙM
    if(D.s) bxSmash={t0:D.t0+BXD.boom,f,x:D.x,y:D.y,dai:D.island?3.6:1.6};   // 🌪️ vòm nổ + cột lốc áp suất
    if(!D.s) bxQuake.push({x:D.x,y:D.y,t:0,f}); addShake(24,40); koZoom=Math.max(koZoom,0.6);
    if(D.s && D.island && !u.dead){ const n0=deathShards.length; f.vx=0; f.vy=0; _susEject(u,f); deathShards.length=n0; }   // SMASH kết liễu: địch đã bay khỏi sân (không rơi mảnh ảnh lại), sân nguyên vẹn
    else if(D.island && !u.dead){   // 🏝️ SÀN VỠ lần lượt từ tâm ra (mảnh cắt từ chính mặt sàn, rơi xuống vũ trụ, không liền lại) — sàn + móng + rào biến mất, chỉ còn NỀN + mảnh dưới chân Boxing Cat
      const K={x:f.x,y:f.y+f.size*0.55,r:f.size*1.45};   // mảnh sân giữ lại: dưới chân Boxing Cat SAU cú lao
      _floorShatter(D.x,D.y,Math.hypot(W,H)*1.1,{n:44,hold:1e6,crack:4,keep:K}); f.vx=0; f.vy=0; _susEject(u,f);
      const sd=(tick*7)%997, P=[]; for(let i=0;i<12;i++){ const an=i/12*6.283, rr=K.r*(0.9+0.3*_bxH(sd+i)); P.push([Math.cos(an)*rr*1.1,Math.sin(an)*rr*0.5]); }
      const I={x:K.x,y:K.y,r:K.r,P,sd,f,fx:f.x,fy:f.y}; bxIsle=I; }
    else { if(!D.s) _floorShatter(D.x,D.y,W*0.3,{n:26,hold:330,crack:4});
      if(!u.dead){ u.takeDamage(D.dmg,f); u.vx=Math.cos(D.a)*20; u.vy=Math.sin(D.a)*20; if(u.stun!==undefined) u.stun=Math.max(u.stun||0,BX_STUN_T); } } });
  if(!D.s) at('rock',BXD.boom+150,()=>{ playSample('se_rock_break',0.8,0.7); playSample('se_tremor',0.6,1.4); });
  if(ms>=BXD.end) bxDeath=null; }
const _bxdE=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);
let _bxdSc=null;
// phép biến đổi "ảnh → thế giới" của thân meme ở khung vừa vẽ (gồm dời / nhún / co giãn / xoay / lật): ảnh nằm ở (-dw/2,-dh/2,dw,dh) trong hệ này
//   o._L = đã khoá sẵn (bản chụp lúc tranh 4 tông) · S.xf = ma trận canvas lúc vẽ thân (game ghi mỗi khung) · thiếu thì đặt giữa tâm như cũ
function _bxdLocal(o){ if(o._L) return o._L; const S=o._lastSprite;
  if(S && S.xf) return ctx.getTransform().inverse().multiply(S.xf);
  const m=new DOMMatrix([1,0,0,1,o.x,o.y]); if(S && (S.fl||S.flip)) m.scaleSelf(-1,1); return m; }
function _bxdPx(L){ const T=ctx.getTransform().multiply(L); return Math.max(0.5,Math.hypot(T.a,T.b)); }   // điểm ảnh canvas / 1 đơn vị ảnh
// bóng 1 màu của meme (khung vừa vẽ) — sc: phóng quanh tâm, dx/dy: lệch (đơn vị thế giới); 1 canvas dùng lại
function _bxdSil(o,col,sc,dx,dy){ const S=o && o._lastSprite; if(!S || !S.img) return; sc=sc||1; const L=_bxdLocal(o), k=_bxdPx(L), w=S.dw*sc, h=S.dh*sc, cw=Math.ceil(w*k)+2, ch=Math.ceil(h*k)+2;
  const c=_bxdSc||(_bxdSc=document.createElement('canvas')); if(c.width<cw||c.height<ch){ c.width=Math.max(c.width,cw); c.height=Math.max(c.height,ch); }
  const g=c.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.clearRect(0,0,cw,ch);
  try{ g.drawImage(S.img,S.sx,S.sy,S.sw,S.sh,0,0,w*k,h*k); }catch(_){ return; }
  g.globalCompositeOperation='source-in'; g.fillStyle=col; g.fillRect(0,0,cw,ch); g.globalCompositeOperation='source-over';
  ctx.save(); ctx.transform(L.a,L.b,L.c,L.d,L.e+(dx||0),L.f+(dy||0)); ctx.drawImage(c,0,0,cw,ch,-w/2,-h/2,cw/k,ch/k); ctx.restore(); }
// nét CỌ: vạch thon 2 đầu
function _bxdBrush(x0,y0,x1,y1,w){ const dx=x1-x0, dy=y1-y0, L=Math.hypot(dx,dy)||1, nx=-dy/L*w/2, ny=dx/L*w/2, mx=(x0+x1)/2, my=(y0+y1)/2; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.quadraticCurveTo(mx+nx*2,my+ny*2,x1,y1); ctx.quadraticCurveTo(mx-nx*2,my-ny*2,x0,y0); ctx.fill(); }
function _bxdView(){ const I=ctx.getTransform().inverse(), cv=ctx.canvas, P=[[0,0],[cv.width,0],[0,cv.height],[cv.width,cv.height]].map(([a,b])=>I.transformPoint(new DOMPoint(a,b)));
  const xs=P.map(p=>p.x), ys=P.map(p=>p.y); return {x0:Math.min(...xs),y0:Math.min(...ys),x1:Math.max(...xs),y1:Math.max(...ys)}; }
function _bxDeathWorld(){ const D=bxDeath; if(!D) return; const ms=performance.now()-D.t0, u=W/480, x=D.x, y=D.y, f=D.f, e=D.u, a=D.a, V=_bxdView(), VW=V.x1-V.x0, VH=V.y1-V.y0, BIG=()=>ctx.fillRect(V.x0-10,V.y0-10,VW+20,VH+20);
  // 🥊 LAO TỚI (dưới khung ghép): đo nắm đấm khung BX_V_25 qua phép biến đổi thật của thân → dời Boxing Cat cho NẮM ĐẤM CẮM đúng điểm chạm, rồi đứng hình
  if(!D.lg){ const S=f._lastSprite; if(S && S.img===BX_FR[24]){ const L=_bxdLocal(f), p=L.transformPoint(new DOMPoint((BXD_FIST[0]-0.5)*S.dw,(BXD_FIST[1]-0.5)*S.dh)); D.lg={x0:f.x,y0:f.y,dx:x-p.x,dy:y-p.y,t:ms}; } }
  if(D.lg && ms<BXD.boom){ const k=_bxdE((ms-D.lg.t)/BXD_LUNGE); f.x=D.lg.x0+D.lg.dx*k; f.y=D.lg.y0+D.lg.dy*k; f.vx=0; f.vy=0; }
  const es=e.size||40;
  if(D.s || ms<BXD.white || ms>=BXD.boom) return;   // ① khung ghép phủ màn: vẽ ở _bxDeathScreen
  if(ms<BXD.wave){ ctx.save(); ctx.fillStyle='#fff'; BIG();   // ② khung TRẮNG + vệt quệt đen theo hướng đấm, địch bóng đen bị đẩy đi
    for(let i=4;i>=0;i--){ ctx.globalAlpha=i?0.18:1; _bxdSil(e,'#000',1,Math.cos(a)*es*0.5*(1-i*0.25),Math.sin(a)*es*0.5*(1-i*0.25)); } ctx.globalAlpha=1; ctx.fillStyle='#000';
    for(let i=0;i<11;i++){ const off=(_bxH(i+70)-0.5)*es*5, L=es*(1.2+2.6*_bxH(i+71)), cx=x-Math.cos(a)*es*(0.6+1.8*_bxH(i+72))-Math.sin(a)*off, cy=y-Math.sin(a)*es*(0.6+1.8*_bxH(i+72))+Math.cos(a)*off;
      _bxdBrush(cx-Math.cos(a)*L/2,cy-Math.sin(a)*L/2,cx+Math.cos(a)*L/2,cy+Math.sin(a)*L/2,u*(1.5+4*_bxH(i+73))); }
    ctx.restore(); return; }
  if(ms<BXD.still){ const k=(ms-BXD.wave)/(BXD.still-BXD.wave), Rm=Math.hypot(VW,VH);   // ③ SÓNG ÂM toả NHANH (nhanh rồi chậm) — 3 vòng mỏng nối đuôi, tắt dần, sân KHÔNG vỡ
    ctx.save(); ctx.globalCompositeOperation='lighter';
    for(let r=0;r<3;r++){ const kk=Math.max(0,k-r*0.09), R=Rm*0.95*(1-Math.pow(1-kk,2.6)), al=Math.max(0,1-kk*1.15)*(1-r*0.28); if(kk<=0 || al<=0.01) continue;
      ctx.strokeStyle=`rgba(255,${246-r*30},${225-r*45},${0.9*al})`; ctx.lineWidth=u*(7-r*2)*(1-kk*0.6)+u; ctx.beginPath(); ctx.ellipse(x,y,R,R*0.9,0,0,6.283); ctx.stroke(); }
    if(k<0.12){ ctx.fillStyle=`rgba(255,255,255,${0.22*(1-k/0.12)})`; BIG(); }   // loé RẤT nhẹ lúc sóng bật (không ra cảm giác nổ)
    ctx.restore(); return; }
  // ④ KHỰNG: không vẽ gì — như chưa có gì xảy ra (sân nguyên, im lặng) tới BÙM
}
// ① khung ghép phủ kín màn (toạ độ màn hình) — Boxing Cat bên phải địch thì lật ngang
//    + ĐỐI THỦ THẬT vào ô bao cát cũ (anh 30/11 "thay bao cát thành đối thủ"): BX_DP.json ghi từng khung {c tâm, s rộng, kiểu, bảng màu} → tô 1 lần / kiểu, vẽ đúng ô
function _bxDeathScreen(){ if(bxSmash) _bxsAfter(); const D=bxDeath; if(!D) return; const ms=performance.now()-D.t0; if(D.s){ _bxsScreen(D,ms); return; } if(ms<BXD.white) _khoDraw('bx-baocat',ms,D); }
// 📦 vẽ 1 khung tiêu bản kho (toạ độ màn hình, phủ kín màn): D = {mir lật ngang, eS ảnh đối thủ, art bộ đệm tô} — dùng chung cho mọi meme / cutscene
function _khoDraw(id,ms,D){
  const K=_khoLoad(id); if(!K) return; const fi=Math.min(K.n-1,Math.floor(ms/1000*K.fps)), im=K.plates[fi]; if(!im || !im.naturalWidth) return;
  const vw=_viewW||W, vh=_viewH||H, k=Math.max(vw/im.naturalWidth,vh/im.naturalHeight), w=im.naturalWidth*k, h=im.naturalHeight*k, ox=(vw-w)/2, oy=(vh-h)/2;
  ctx.save(); ctx.setTransform(_ARENA_SS,0,0,_ARENA_SS,0,0); ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1; ctx.filter='none';   // đặt lại chế độ vẽ chuẩn (hiệu ứng trước có thể để lại 'lighter' → đối thủ bị cộng sáng)
  ctx.fillStyle='#000'; ctx.fillRect(0,0,vw,vh);
  if(D.mir){ ctx.translate(vw,0); ctx.scale(-1,1); } ctx.drawImage(im,ox,oy,w,h);
  const T=K.track, sl=T && T.frames[fi] && T.frames[fi].slots && T.frames[fi].slots.enemy;
  if(sl && (sl.c || sl.lx!=null)){ const A=_bxdEnemyArt(D,sl); if(A){ const c0=T.crop[0], c1=T.crop[1], fh=h/(c1-c0); let sc, x0, y0;   // (anh 30/11) KHÔNG giật phình — meme đứng yên liền mạch
      if(sl.lx!=null){ sc=sl.hf*fh/A.bh; if(sl.mw) sc=Math.min(sc,sl.mw*w/A.bw); x0=ox+sl.lx*w-A.pad*sc; y0=oy+(sl.by-c0)*fh-(A.bh+A.pad)*sc;   // mw: bề ngang tối đa (ảnh vuông không bè ra ngoài màn, mặt luôn lọt khung)
        if(sl.style==='flat'){ ctx.fillStyle='rgba(20,8,4,0.9)'; ctx.beginPath(); ctx.ellipse(x0+(A.pad+A.bw*0.5)*sc,oy+(sl.by-c0)*fh,A.bw*sc*0.46,A.bw*sc*0.07,0,0,6.283); ctx.fill(); } }   // bóng đổ toon dưới chân → chạm sàn   // THẾ CHỖ vật cũ (anh 30/11): mép trái ở nắm đấm, đáy chạm sàn / ra ngoài khung, cao hf × khung
      else { sc=sl.s*w/A.bw; x0=ox+sl.c[0]*w-(A.bw/2+A.pad)*sc; y0=oy+(sl.c[1]-c0)*fh-(A.bh/2+A.pad)*sc; }
      ctx.drawImage(A.c,x0,y0,A.c.width*sc,A.c.height*sc); } }
  const hit=T && T.frames[fi] && T.frames[fi].hit;   // 💥 điểm đấm (khung tranh 4 tông): gai đen toả về phía đối thủ + sao XANH lõi trắng — vốn nằm trên bao cát, bị xoá theo bao nên vẽ lại đè lên đối thủ
  if(hit){ const c0=T.crop[0], c1=T.crop[1], hx=ox+hit[0]*w, hy=oy+(hit[1]-c0)/(c1-c0)*h, R=w*0.068;   // sao cố định cỡ (không nhấp nháy chẵn lẻ)
    ctx.fillStyle='#140602'; ctx.beginPath(); for(let i=0;i<11;i++){ const an=(i/10-0.5)*2.3, L=R*(1.6+1.4*_bxH(i+Math.floor(fi/2)*5)), dA=0.07+0.05*_bxH(i+40);
      ctx.moveTo(hx+Math.cos(an)*R*0.3,hy+Math.sin(an)*R*0.3); ctx.lineTo(hx+Math.cos(an-dA)*L,hy+Math.sin(an-dA)*L); ctx.lineTo(hx+Math.cos(an+dA)*L,hy+Math.sin(an+dA)*L); ctx.closePath(); } ctx.fill();
    const star=(r,col)=>{ ctx.fillStyle=col; ctx.beginPath(); for(let i=0;i<8;i++){ const an=i/8*6.283+0.2, rr=i%2?r*0.3:r; i?ctx.lineTo(hx+Math.cos(an)*rr,hy+Math.sin(an)*rr):ctx.moveTo(hx+Math.cos(an)*rr,hy+Math.sin(an)*rr); } ctx.closePath(); ctx.fill(); };
    star(R,'#28e6ff'); star(R*0.48,'#ffffff'); }
  ctx.restore(); }
// 🎨 tô ĐỐI THỦ cho ô khung ghép (1 lần / kiểu / cú): flat = 4 tông theo bảng màu khung (phân vị độ sáng của chính ảnh) + viền mực + bóng lệch màu hồng / xanh · photo = tối theo cảnh
function _bxdEnemyArt(D,sl){ const key=sl.style+'|'+(sl.pal||[]).join(';')+'|'+(sl.dark||'')+'|'+!!sl.fringe; D.art=D.art||{}; if(key in D.art) return D.art[key];
  const S=D.eS; if(!S || !S.img) return D.art[key]=null;
  const bw=Math.max(8,Math.min(900,Math.round(S.sw*2))), bh=Math.max(8,Math.round(bw*S.sh/S.sw)), pad=Math.round(bw*0.04);
  const base=document.createElement('canvas'); base.width=bw; base.height=bh; const gb=base.getContext('2d',{willReadFrequently:true});
  try{ gb.drawImage(S.img,S.sx,S.sy,S.sw,S.sh,0,0,bw,bh); }catch(e){ return D.art[key]=null; }
  if(sl.style==='flat' && sl.pal && sl.pal.length){ let id; try{ id=gb.getImageData(0,0,bw,bh); }catch(e){ return D.art[key]=null; } const d=id.data, hist=new Uint32Array(256); let n=0;
    for(let i=0;i<d.length;i+=4) if(d[i+3]>110){ hist[Math.min(255,Math.round(0.3*d[i]+0.59*d[i+1]+0.11*d[i+2]))]++; n++; }
    const P=sl.pal.length, th=[]; { let s=0, kk=1; for(let v=0;v<256 && kk<P;v++){ s+=hist[v]; while(kk<P && s>=n*kk/P){ th.push(v); kk++; } } }
    for(let i=0;i<d.length;i+=4){ if(d[i+3]<=110){ d[i+3]=0; continue; } const l=0.3*d[i]+0.59*d[i+1]+0.11*d[i+2]; let kk=0; while(kk<th.length && l>th[kk]) kk++; const p=sl.pal[kk]; d[i]=p[0]; d[i+1]=p[1]; d[i+2]=p[2]; d[i+3]=255; }
    gb.putImageData(id,0,0); }
  const c=document.createElement('canvas'); c.width=bw+pad*2; c.height=bh+pad*2; const g=c.getContext('2d');
  const tint=col=>{ const t=document.createElement('canvas'); t.width=bw; t.height=bh; const gt=t.getContext('2d'); gt.drawImage(base,0,0); gt.globalCompositeOperation='source-in'; gt.fillStyle=col; gt.fillRect(0,0,bw,bh); return t; };
  if(sl.style==='flat'){ if(sl.fringe){ g.drawImage(tint('#ff2fd0'),pad+bw*0.022,pad); g.drawImage(tint('#28e6ff'),pad-bw*0.022,pad); }
    if(sl.outline!==false){ const ink=tint(`rgb(${(sl.pal&&sl.pal[0]||[20,8,4]).join(',')})`), ow=Math.max(1,Math.round(bw*0.012)); for(const [dx,dy] of [[-ow,0],[ow,0],[0,-ow],[0,ow],[-ow,-ow],[ow,ow],[-ow,ow],[ow,-ow]]) g.drawImage(ink,pad+dx,pad+dy); }
    g.drawImage(base,pad,pad); }
  else { { const rim=tint('rgba(205,215,235,0.6)'), ow=Math.max(1,Math.round(bw*0.012)); for(const [dx,dy] of [[-ow,0],[ow,0],[0,-ow],[0,ow]]) g.drawImage(rim,pad+dx,pad+dy); }   // viền sáng mảnh → meme màu tối (Evil Larry) vẫn nổi trên cảnh tối
    g.drawImage(base,pad,pad); if(sl.dark!=null && sl.dark<1){ g.globalCompositeOperation='source-atop'; g.fillStyle=`rgba(4,3,6,${1-sl.dark})`; g.fillRect(0,0,c.width,c.height); g.globalCompositeOperation='source-over'; } }   // tối theo cảnh (phủ đen lên chính hình)
  return D.art[key]={c,bw,bh,pad}; }
function _bxTick(f){   // gọi trong doAbility
  const B=f._bx||(f._bx={st:'wait',t:BX_START,inc:BX_INC0,dmg:BX_BASE,w:0});
  if(fighters.some(o=>o.type==='jotarocat')) _bjLoad();
  _bxdPlateLoad(); _bxsLoad();   // 💀 tải sẵn 36 khung ghép DEATH PUNCH + 4 tư thế SMASH
  _bxMusic(f);
  if(B.st==='wait'||B.st==='rest'){ if(--B.t<=0){ B.st='warm'; B.dmg=BX_BASE; B.w=0; } return; }
  if(f._bxT0===undefined) f._bxT0=tick;
  B.inc=BX_INC0+BX_INC_ADD*Math.floor((tick-f._bxT0)/(BX_INC_EVERY_S*_clpTps()));   // ⏫ mỗi 3s trận trôi qua: mức cộng mỗi nhịp +5
  B.w++; if(B.w%BX_STEP===0){ const hold=B.dmg>=BX_HOLD; B.dmg+=B.inc; if(!hold) playSample('punch1',0.22); else _sndRngKeep('punch1'); }   // mỗi nhịp đấm gió (~0.42s): +INC dame cho cú kế tiếp · ≥800 đang giữ lực (không đấm gió) → không tiếng vút
  if(B.dmg>=BX_HOLD && !f._bxChg){ f._bxChg=playSample('bx_pu_charge',0.75)||true; }   // 💪 bắt đầu giữ lực: tiếng gồng (phần nhạc + hiệu ứng của "Plus Ultra", đã tách giọng)
  // chạm địch gần nhất trong tầm cận chiến (quân triệu hồi có máu trước, fighter sau)
  let best=null, bd=1e9;
  for(const arr of _hpSummonArrays()) for(const u of arr){ if(!u||u.dead||u.team===f.team||(u.hp!==undefined&&u.hp<=0)) continue; const d=Math.hypot(u.x-f.x,u.y-f.y)-f.size-(u.size||20); if(d<=MELEE_REACH&&d<bd){ bd=d; best=u; } }
  for(const u of fighters){ if(u===f||u.dead||u.team===f.team) continue; const d=Math.hypot(u.x-f.x,u.y-f.y)-f.size-u.size; if(d<=MELEE_REACH&&d<bd){ bd=d; best=u; } }
  if(!best) return;
  // 💨 mỗi lượt tích: 2 lần ĐẦU địch vào tầm → dịch chuyển tới chỗ xa địch nhất (giữ cú đấm đang tích) · lần THỨ 3 mới đấm (anh dặn 15/11)
  const lethal=best.hp!==undefined && B.dmg>=best.hp;   // 💀 đủ dame KẾT LIỄU con trong tầm → không né nữa, đấm luôn (anh dặn 15/11)
  if(!lethal && !f._nlHost && (B.dodge||0)<BX_DODGE_N){   // 📺 Boxing do Larry hoá (VS): không né (anh 07/12)
    B.dodge=(B.dodge||0)+1; _bxBlink(f);
    if(B.dodge===BX_DODGE_N) playSample('bx_bell',0.9);   // 🔔 ting ting ting: hết lượt né — lần tới địch vào tầm là ĂN ĐẤM (anh dặn 15/11)
    return; }
  _bxPunch(f,best);
}
const BX_DODGE_N=2;
// 🎵 nhạc nostalgia: bật từ lần ĐẤM GIÓ đầu tiên, chạy liền cả bài (nghỉ giữa 2 lượt chỉ 0.5s — tắt rồi bật lại thì chỉ nghe mãi đoạn mở đầu), chết / hết trận thì tắt (anh chọn bài 15/11)
//    🎵 (anh 30/11) tích đủ 1000 (DEATH PUNCH sẵn sàng) → đổi sang You Say Run (All Might) · lúc cutscene → đoạn DỒN (nhịp dồn rơi đúng khung tranh 4 tông), phát hết bài rồi mới về nostalgia
let _bxEndMus=null;   // 🎵 You Say Run của cú DEATH PUNCH kết thúc trận — sống qua lúc hết trận, tắt khi ra menu / trận mới (stopAllBattleMusic không keepFr)
function _bxMusic(f){ if(f._bxFin && !bxDeath && fighters.some(o=>!o.dead && o.team!==f.team)){ f._bxFin=false; f._bxDropT=0; }   // địch vẫn sống sau cutscene → trận chưa hết, về nhạc thường
  const B=f._bx, mine=!!(bxDeath && bxDeath.f===f), on=!(bjDuel && bjDuel.b===f) && ((!f.dead && B && B.st!=='wait') || mine || (f._bxFin && f._bxMusK==='drop'));   // ⚔️ đọ tay với Jotaro: nhạc Boxing tắt hẳn, chỉ còn Golden Wind
  if(f._bxFin && f._bxOldT && !mine && !f.dead && B && B.st!=='wait' && performance.now()>=f._bxOldT){ f._bxOldT=0; _sndRngKeep('bx_nostalgia'); }   // 🎲 bản cũ đổi về nostalgia ở đây (1 lần rút số) — giữ trận seed cũ y hệt
  const want=!on ? null : (mine || performance.now()<(f._bxDropT||0)) ? 'drop' : (B.st==='warm' && B.dmg>=BXD_DMG) ? 'ysr' : 'nos';
  // 🎵 (anh 04/12 "nhạc phần gồng 800 phát không đều") lúc GIỮ LỰC ≥800 tiếng gồng Plus Ultra phát MỘT MÌNH: tạm dừng nhạc nền, hết gồng thì chạy tiếp (pause / play không rút số ngẫu nhiên → trận không đổi)
  if(want===f._bxMusK && f._bxMus){ const a=f._bxMus, hold=want==='nos' && B && B.st==='warm' && B.dmg>=BX_HOLD;
    if(hold){ if(!a.paused) try{ a.pause(); }catch(e){} } else if(want==='nos' && a.paused){ try{ a.play().catch(()=>{}); }catch(e){} } return; }
  if(want===f._bxMusK && !want) return;
  if(f._bxMus){ try{ f._bxMus.pause(); _longSfx.delete(f._bxMus); }catch(e){} f._bxMus=null; }
  if(want && want!=='nos') _bxChgStop(f);   // You Say Run / nhịp dồn vào → tắt tiếng gồng, không chồng 2 bài
  f._bxMusK=want; if(!want) return;
  const a=playSample(want==='nos'?'bx_nostalgia':want==='ysr'?'bx_ysr':'bx_ysr_drop', want==='nos'?0.55:0.96); if(!a) return;   // (anh 24/12) You Say Run to thêm 20%: 0.8 → 0.96
  if(want==='drop'){ try{ a.currentTime=Math.max(0,BXD_DROP-(BXD.toon-(performance.now()-bxDeath.t0))/1000); }catch(e){} if(f._bxFin) _bxEndMus=a; } else a.loop=true;
  try{ _longSfx.add(a); }catch(e){} f._bxMus=a; }
// dịch chuyển tới điểm trên sân XA mọi địch nhất (lưới 7×7 trong lòng sân, lấy điểm có khoảng cách tới địch gần nhất là lớn nhất)
function _bxBlink(f){
  const foes=[...fighters.filter(o=>o!==f && !o.dead && o.team!==f.team), ..._summonFoes(f.team)], m=f.size+4;
  let bx=f.x, by=f.y, bd=-1;
  for(let i=0;i<7;i++) for(let j=0;j<7;j++){ const x=m+(W-2*m)*i/6, y=m+(H-2*m)*j/6; let d=1e9; for(const o of foes) d=Math.min(d,Math.hypot(o.x-x,o.y-y)); if(d>bd){ bd=d; bx=x; by=y; } }
  const sm=Math.max(6,Math.round(0.15*_clpTps()));
  clapFx.push({k:'smear',x:f.x,y:f.y,size:f.size,L:f._lastSprite,dirX:Math.sign(bx-f.x)||1,t:0,max:sm,seed:_bxH(tick)*9});   // nhoè tan ở chỗ cũ (dùng chung hiệu ứng dịch chuyển của Clapping Cat)
  clapFx.push({k:'slines',x:f.x,y:f.y,size:f.size,dirX:Math.sign(bx-f.x)||1,n:12,t:0,max:sm,seed:_bxH(tick+1)*9});
  f.x=bx; f.y=by; f.vx=0; f.vy=0;
  clapFx.push({k:'slines',x:bx,y:by,size:f.size,dirX:Math.sign(bx-f.x)||1,n:7,t:0,max:Math.round(sm*0.8),seed:_bxH(tick+2)*9});
  f._tpArrive=Math.max(4,Math.round(0.15*_clpTps())); f._tpArriveMax=f._tpArrive; f._tpGlowA=1;
  playSample('se_teleport',0.8);
}
// 🥊 số dame đang tích trên đầu kiểu BẢNG ĐIỂM VÕ ĐÀI: chữ đậm nghiêng viền đen dày, tô chuyển màu theo bậc (trắng → vàng → cam → đỏ rực),
//    quầng sáng cùng màu, NẢY lên mỗi lần số tăng, bậc cao nhất thì rung; găng 🥊 nhỏ bên trái nhún theo
const BX_NUM_COL=[['#ffffff','#cfd8dc',null],['#fff8e1','#ffca28','255,200,80'],['#ffe082','#ff8f00','255,140,0'],['#ffffff','#ff3d00','255,50,0']];
function _bxDrawCounter(f,dmg,tier){
  if(f._bxLastDmg!==dmg){ if(f._bxLastDmg!=null && dmg>f._bxLastDmg) f._bxPop=tick; f._bxLastDmg=dmg; }
  const pop=Math.max(0,1-(tick-(f._bxPop??-99))/8), sc=1+0.35*pop*pop, fs=16+tier*3, C=BX_NUM_COL[tier];
  const jx=tier>=3?Math.sin(tick*2.1)*1.2:0, jy=tier>=3?Math.cos(tick*2.7):0, x=f.x+jx, y=_footY(f)+8+jy, txt=String(dmg);   /* dưới chân */
  ctx.save(); ctx.translate(x,y); ctx.scale(sc,sc);
  ctx.font=`italic 900 ${fs}px "Arial Black","Impact",sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
  const tw=ctx.measureText(txt).width;
  if(C[2]){ ctx.shadowColor=`rgba(${C[2]},${0.65+0.3*Math.sin(tick*0.4)})`; ctx.shadowBlur=6+tier*4; }
  ctx.lineWidth=fs*0.36; ctx.strokeStyle='#170b02'; ctx.strokeText(txt,0,0); ctx.shadowBlur=0;
  const gr=ctx.createLinearGradient(0,-fs*0.5,0,fs*0.5); gr.addColorStop(0,C[0]); gr.addColorStop(1,C[1]); ctx.fillStyle=gr; ctx.fillText(txt,0,0);
  ctx.lineWidth=1; ctx.strokeStyle='rgba(255,255,255,0.55)'; ctx.strokeText(txt,0,-1);   // ánh kim mảnh mép trên
  ctx.font=`${Math.round(fs*0.85)}px serif`; ctx.save(); ctx.translate(-tw/2-fs*0.55,fs*0.05-pop*4); ctx.rotate(-0.35+pop*0.3); ctx.fillText('🥊',0,0); ctx.restore();
  ctx.restore(); }
// 💥 vẽ 1 cú đấm (VFX mới) — F: {x,y điểm đấm, fx,fy chỗ Boxing Cat, a hướng, tier, R}
function _bxPunchFxDraw(F,k){
  const fade=1-Math.max(0,(k-0.35)/0.65), pop=Math.min(1,F.t/5);
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip();
  if(F.tier>=3 && F.t<=2){ ctx.globalCompositeOperation='difference'; ctx.fillStyle='#fff'; ctx.fillRect(0,0,W,H); ctx.globalCompositeOperation='source-over';   // khung ĐẢO MÀU kiểu anime
    if(F.t>=2){ ctx.globalCompositeOperation='saturation'; ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H); ctx.globalCompositeOperation='source-over'; } }
  ctx.globalCompositeOperation='lighter';
  // vệt nắm đấm lao từ Boxing Cat tới điểm đấm (thuôn dần, tắt nhanh)
  if(F.t<=10){ const sk=1-F.t/10, dx=F.x-F.fx, dy=F.y-F.fy, L=Math.hypot(dx,dy)||1, nx=-dy/L, ny=dx/L, w=F.R*0.22*sk;
    const lg=ctx.createLinearGradient(F.fx,F.fy,F.x,F.y); lg.addColorStop(0,'rgba(255,90,20,0)'); lg.addColorStop(0.7,`rgba(255,160,60,${0.55*sk})`); lg.addColorStop(1,`rgba(255,255,230,${0.95*sk})`);
    ctx.fillStyle=lg; ctx.beginPath(); ctx.moveTo(F.fx,F.fy); ctx.lineTo(F.x+nx*w,F.y+ny*w); ctx.lineTo(F.x-nx*w,F.y-ny*w); ctx.closePath(); ctx.fill(); }
  ctx.translate(F.x,F.y);
  // vạch tốc độ manga toả ra: nét MẢNH, ngắn, tắt nhanh
  if(F.tier>=1 && k<0.6){ const n=10+F.tier*5, al=0.75*(1-k/0.6); ctx.lineCap='round';
    for(let j=0;j<n;j++){ const an=j/n*Math.PI*2+_bxH(F.sd+j)*0.4, r0=F.R*(0.55+0.2*_bxH(F.sd+j*2)+0.8*k), r1=r0+F.R*(0.35+0.45*_bxH(F.sd+j*3));
      ctx.strokeStyle=`rgba(255,${Math.round(225-50*_bxH(F.sd+j*4))},170,${al})`; ctx.lineWidth=1+F.tier*0.5; ctx.beginPath(); ctx.moveTo(Math.cos(an)*r0,Math.sin(an)*r0); ctx.lineTo(Math.cos(an)*r1,Math.sin(an)*r1); ctx.stroke(); } }
  // vụ nổ va chạm (ảnh GPT trên nền đen → cộng sáng): bật to nhanh rồi tan
  if(BX_IMPACT.complete && BX_IMPACT.naturalWidth){ const sz=F.R*2*(0.45+0.75*pop)*(1+0.15*k); ctx.save(); ctx.rotate(F.a+F.t*0.02); ctx.globalAlpha=fade;
    ctx.drawImage(BX_IMPACT,-sz/2,-sz/2,sz,sz); if(F.tier>=2){ ctx.globalAlpha=fade*0.6; ctx.drawImage(BX_IMPACT,-sz*0.35,-sz*0.35,sz*0.7,sz*0.7); } ctx.restore(); }
  // vòng xung kích lan ra
  ctx.strokeStyle=`rgba(255,230,190,${0.8*fade})`; ctx.lineWidth=2+F.tier*1.5; ctx.beginPath(); ctx.arc(0,0,F.R*(0.4+1.0*Math.sqrt(k)),0,Math.PI*2); ctx.stroke();
  ctx.restore();
}
// 🌊 cú đấm ≥180: sóng BÓP MÉO không gian quanh điểm đấm (vẽ đè lên khung đã có) — gọi ngay sau _bxFxDraw
// 🔊 sóng chấn động ≥500: lan từ điểm đấm ra hết sân trong ~0.75s; đoạn rào nào (trên / trái / phải) sóng chạm tới thì vỡ + vài mảng sàn nứt theo đường sóng
function _bxQuakeTick(){
  for(let i=bxQuake.length-1;i>=0;i--){ const Q=bxQuake[i]; Q.t++; if(Q.gura){ _bqIm(()=>_bqTick(Q)); if(Q.t>BQ.het) bxQuake.splice(i,1); continue; } const R=Q.t*Math.hypot(W,H)/45, N=GC_EDGE_N;
    for(let j=0;j<N;j++){ const a=(j+0.5)*W/N, b=(j+0.5)*H/N;
      if(Math.hypot(a-Q.x,0-Q.y)<R) _gcEdgeBreak('t',j,Q.f);
      if(Math.hypot(0-Q.x,b-Q.y)<R) _gcEdgeBreak('l',j,Q.f);
      if(Math.hypot(W-Q.x,b-Q.y)<R) _gcEdgeBreak('r',j,Q.f); }
    if((Q.t===14 || Q.t===26) && _fdOk(FD_PIT[0])){ const an=_bxH(Q.t+Q.x)*Math.PI*2, rr=R*0.7; _fdAdd('pit',Math.max(20,Math.min(W-20,Q.x+Math.cos(an)*rr)), Math.max(20,Math.min(H-20,Q.y+Math.sin(an)*rr)), W*0.04, Q.t*977+Math.round(Q.x)); }   // 🪨 hố đá Blender
    else if(Q.t===14 || Q.t===26){ const an=_bxH(Q.t+Q.x)*Math.PI*2, rr=R*0.7; _floorShatter(Math.max(20,Math.min(W-20,Q.x+Math.cos(an)*rr)), Math.max(20,Math.min(H-20,Q.y+Math.sin(an)*rr)), W*0.08, {n:9,hold:300}); }
    if(Q.t>60) bxQuake.splice(i,1); } }
function _bxQuakeDraw(){
  for(const Q of bxQuake){ if(Q.bj || Q.gura) continue; const k=Q.t/60, Rm=Math.hypot(W,H);   // bj = đọ tay Boxing × Jotaro: sóng riêng (_bjSong)
    ctx.save(); if(bxIsle){ if(Q.t<14){ const V=_bxdView(); ctx.fillStyle=`rgba(255,255,255,${0.92*Math.pow(1-Q.t/14,1.6)})`; ctx.fillRect(V.x0-10,V.y0-10,V.x1-V.x0+20,V.y1-V.y0+20); } }   // cả sân vỡ: loé KÍN MÀN rồi tắt dần, vòng sóng không bị cắt
    else { ctx.beginPath(); ctx.rect(-W*0.1,-H*0.1,W*1.2,H*1.2); ctx.clip(); }
    if(Q.t<=3 && !bxIsle){ ctx.fillStyle=`rgba(255,255,255,${0.85-Q.t*0.25})`; ctx.fillRect(-W,-H,W*3,H*3); }   // loé trắng lúc nổ
    ctx.globalCompositeOperation='lighter';
    for(let r=0;r<3;r++){ const kk=Math.max(0,k-r*0.07), R=Rm*Math.pow(kk,0.7)*1.05, al=Math.max(0,1-kk*1.3)*(1-r*0.25); if(al<=0.01) continue;
      ctx.strokeStyle=`rgba(255,${230-r*40},${200-r*60},${0.85*al})`; ctx.lineWidth=(10-r*3)*(1-kk*0.6)+1.5;
      ctx.beginPath(); ctx.ellipse(Q.x,Q.y,R,R*0.92,0,0,Math.PI*2); ctx.stroke(); }
    ctx.restore(); } }
function _bxShockPost(){ if(!window.VfxGL || !VfxGL.fx || !bxFx.length) return; const cv=ctx.canvas, T=ctx.getTransform(), sc=Math.hypot(T.a,T.b)||1;
  for(const F of bxFx){ if(F.k!=='p' || F.tier<2 || F.t>(F.tier>=4?40:22)) continue;
    const p=T.transformPoint(new DOMPoint(F.x,F.y)), RR=Math.round(F.R*2*sc), x0=Math.max(0,Math.round(p.x-RR)), y0=Math.max(0,Math.round(p.y-RR)), w=Math.min(cv.width-x0,RR*2), h=Math.min(cv.height-y0,RR*2); if(w<8||h<8) continue;
    const c=_bxShockPost.tmp||(_bxShockPost.tmp=document.createElement('canvas')); c.width=w; c.height=h; const g=c.getContext('2d'); g.drawImage(cv,x0,y0,w,h,0,0,w,h);
    const o=VfxGL.fx.shockwave(c,{x:p.x-x0,y:p.y-y0,time:F.t/60,speed:F.R*2.6*sc,amplitude:F.R*0.16*sc,wavelength:F.R*0.6*sc,brightness:1.06}); if(!o) continue; g.clearRect(0,0,w,h); g.drawImage(o,0,0);
    const gr=g.createRadialGradient(p.x-x0,p.y-y0,RR*0.7,p.x-x0,p.y-y0,RR); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.globalCompositeOperation='destination-in'; g.fillStyle=gr; g.fillRect(0,0,w,h); g.globalCompositeOperation='source-over';
    ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(c,x0,y0); ctx.restore(); } }
function _bxFxDraw(){
  // 🥊 lúc đang khởi động: chỉ hiện số dame đang tích trên đầu (vàng khi ≥180)
  for(const f of fighters) if(f.type==='boxingcat' && f.dead){ if(f._bxMus) _bxMusic(f); if(f._bxChg) _bxChgStop(f); }   // chết giữa trận: _bxTick không chạy nữa → tắt nhạc ở đây
  for(const f of fighters) if(f.type==='boxingcat' && !f.dead) _bxHoldFx(f);   // 💪 giữ lực ≥800: hơi nước + gió hút về nắm đấm
  for(const f of fighters){ if(f.dead||f.type!=='boxingcat'||!f._bx||f._bx.st!=='warm') continue; const B=f._bx, tier=_bxTier(B.dmg), pulse=0.7+0.3*Math.sin(tick*0.5);
    const col=['255,255,255','255,240,200','255,215,120','255,250,235'][tier], e=f.enemy, a=e?Math.atan2(e.y-f.y,e.x-f.x):0;
    const h=_bxHeat(f);
    if(h>0.03){ const bpm=70+150*h, ph=(tick/60*bpm/60)%1, beat=Math.exp(-ph*7), id=(f.slotIdx||0)*97;
      // ⭕ vòng cảnh báo dưới chân, đập theo nhịp tim (nhịp nhanh dần khi tích)
      ctx.save(); ctx.translate(f.x,f.y+f.size*0.88); ctx.scale(1,0.34); const R=f.size*(1.15+0.5*h);
      const gr=ctx.createRadialGradient(0,0,R*0.2,0,0,R*1.15); gr.addColorStop(0,`rgba(255,60,20,${(0.1+0.3*h)*(0.55+0.45*beat)})`); gr.addColorStop(1,'rgba(255,0,0,0)');
      ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(0,0,R*1.15,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle=`rgba(255,${Math.round(120-90*h)},40,${0.35+0.5*h})`; ctx.lineWidth=2+3*beat; ctx.beginPath(); ctx.arc(0,0,R,0,Math.PI*2); ctx.stroke();
      ctx.strokeStyle=`rgba(255,80,40,${0.6*h*(1-ph)})`; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,0,R*(1+ph*0.6),0,Math.PI*2); ctx.stroke();   // vòng lan theo nhịp
      ctx.restore();
      // 🔥 tàn lửa bốc lên quanh người (càng tích càng dày, càng nhanh)
      ctx.save(); ctx.globalCompositeOperation='lighter'; const N=Math.round(5+18*h);
      for(let i=0;i<N;i++){ const P=46-18*h, ag=((tick+_bxH(id+i)*P)%P)/P, x=f.x+(_bxH(id+i*3.7)-0.5)*f.size*1.7+Math.sin(ag*6+i)*3, y=f.y+f.size*0.75-ag*f.size*(2+h), al=Math.sin(ag*Math.PI)*(0.4+0.6*h), r=1.2+2.2*_bxH(id+i*5.3)*(1+h);
        ctx.fillStyle=`rgba(255,${Math.round(200-150*_bxH(id+i*9.1)*h)},60,${al})`; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }
      ctx.restore();
      // 「ゴゴゴ」 mốc ≥250: chữ đe doạ kiểu manga bay lên 2 bên
      if(B.dmg>=500 && tick%6===0) addShake(2,4);   // ≥500: sàn rung nhẹ liên tục — sắp có chuyện
      if(tier>=3){ ctx.save(); ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
        for(let i=0;i<4;i++){ const P=70, ag=((tick+i*P/4)%P)/P, side=i%2?1:-1, x=f.x+side*f.size*(1.25+0.15*Math.sin(i+tick*0.1)), y=f.y+f.size*0.4-ag*f.size*1.9, sc=0.8+0.5*Math.sin(ag*Math.PI);
          ctx.save(); ctx.translate(x,y); ctx.rotate(side*0.18); ctx.scale(sc,sc); ctx.globalAlpha=Math.sin(ag*Math.PI);
          ctx.font=`900 ${Math.round(f.size*(B.dmg>=500?0.75:0.5))}px "Arial Black","Hiragino Sans",sans-serif`; ctx.lineWidth=f.size*0.12; ctx.strokeStyle='#1a0010'; ctx.strokeText('ゴ',0,0); ctx.fillStyle='#e040fb'; ctx.fillText('ゴ',0,0); ctx.restore(); }
        ctx.restore();
        // viền màn đỏ phập phồng theo nhịp tim
        ctx.save(); const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.35,W/2,H/2,Math.hypot(W,H)*0.6); vg.addColorStop(0,'rgba(120,0,0,0)'); vg.addColorStop(1,`rgba(150,0,0,${0.18+0.22*beat})`); ctx.fillStyle=vg; ctx.fillRect(0,0,W,H); ctx.restore(); }
    }
    _bxDrawCounter(f,B.dmg,tier); }
  // 💥 cú đấm Râu Trắng — NHẸ (≥100/≥180): quả cầu chấn động TRONG SUỐT ôm điểm đấm, đá vụn vỡ bên trong rồi văng ra · NẶNG (≥250): nền tối lại, chấm sáng chói ở nắm đấm, vết nứt không khí trắng dài xuyên cả sàn
  ctx.save();
  for(let i=bxFx.length-1;i>=0;i--){ const F=bxFx[i]; F.t++; if(F.t>F.T){ bxFx.splice(i,1); continue; } const k=F.t/F.T, grow=Math.min(1,F.t/5), fade=1-Math.max(0,(k-0.5)/0.5);
    if(F.k==='p'){ if(!F.nd) _bxPunchFxDraw(F,k); continue; }   // nd = chỉ BÓP MÉO không gian (sóng âm DEATH PUNCH), không vẽ ảnh nổ / vạch
    ctx.save(); if(F.dark){ ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip(); }   // 🗿 VFX Gigachad khổng lồ (dark=false) không cắt theo sân — nắm đấm có thể ở ngoài sân
    if(F.tier>=3 && F.dark && !(F.gura && !BXG.hong)){ const dk=0.42*(F.t<6?F.t/6:1)*fade; ctx.fillStyle=`rgba(0,0,10,${dk})`; ctx.fillRect(0,0,W,H); }   // nền tối lại cho vết nứt sáng nổi bật
    ctx.translate(F.x,F.y);
    const R=F.R*(0.55+0.45*grow)*(1+0.12*k);
    if(F.gura && !BXG.hong){ F.deb.forEach((d,j)=>{ d.x+=d.vx*2.6; d.y+=d.vy*2.6; d.rot+=d.vr; _fdChunk('floor',j,d.x,d.y,d.s*2.1,d.rot,fade); }); ctx.restore(); continue; }   // 🌍 GURA: cầu + nứt vẽ bằng shader, ở đây chỉ còn đá thật văng
    // quả cầu chấn động: trong suốt, mép sáng, có vệt phản chiếu như kính
    const gb=ctx.createRadialGradient(0,0,R*0.2,0,0,R); gb.addColorStop(0,`rgba(255,255,255,${0.10*fade})`); gb.addColorStop(0.78,`rgba(235,242,255,${0.22*fade})`); gb.addColorStop(0.93,`rgba(255,255,255,${0.55*fade})`); gb.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=gb; ctx.beginPath(); ctx.arc(0,0,R,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle=`rgba(255,255,255,${0.75*fade})`; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(0,0,R*0.96,0,Math.PI*2); ctx.stroke();
    ctx.strokeStyle=`rgba(255,255,255,${0.5*fade})`; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(-R*0.15,-R*0.15,R*0.7,Math.PI*1.05,Math.PI*1.45); ctx.stroke();   // vệt phản chiếu
    // đá vụn / mảnh vỡ (xám + trắng) bay ra từ tâm
    for(const d of F.deb){ d.x+=d.vx; d.y+=d.vy; d.rot+=d.vr; ctx.save(); ctx.translate(d.x,d.y); ctx.rotate(d.rot); ctx.fillStyle=d.g?`rgba(150,150,160,${0.95*fade})`:`rgba(235,235,240,${0.95*fade})`; ctx.strokeStyle=`rgba(60,60,70,${0.8*fade})`; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(-d.s,-d.s*0.4); ctx.lineTo(d.s*0.5,-d.s*0.8); ctx.lineTo(d.s,d.s*0.4); ctx.lineTo(-d.s*0.3,d.s*0.7); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    if(F.tier>=3){ const rv=Math.min(1,F.t/7); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round'; ctx.lineJoin='round';
      for(const c of F.cr){ const n=Math.max(1,Math.round((c.pts.length-1)*rv)); for(const [lw,st] of [[7,`rgba(140,180,255,${0.22*fade})`],[2.2,`rgba(255,255,255,${0.95*fade})`]]){ ctx.strokeStyle=st; ctx.lineWidth=lw; ctx.beginPath(); ctx.moveTo(0,0); for(let j=1;j<=n;j++) ctx.lineTo(c.pts[j][0],c.pts[j][1]); ctx.stroke();
          if(rv>=1) for(const b of c.br){ ctx.beginPath(); ctx.moveTo(b[0][0],b[0][1]); ctx.lineTo(b[1][0],b[1][1]); ctx.stroke(); } } }
      const sr=F.R*(0.5+0.4*Math.sin(F.t*0.9))*fade+4, gs=ctx.createRadialGradient(0,0,0,0,0,sr*(F.dark?2.2:1.1)); gs.addColorStop(0,`rgba(255,255,255,${fade})`); gs.addColorStop(0.3,`rgba(220,235,255,${0.7*fade})`); gs.addColorStop(1,'rgba(200,220,255,0)'); ctx.fillStyle=gs; ctx.beginPath(); ctx.arc(0,0,sr*(F.dark?2.2:1.1),0,Math.PI*2); ctx.fill(); }   // chấm sáng chói ở nắm đấm
    ctx.restore(); }
  ctx.restore();
}
// 💬 BELUGA: bắn 1 tin nhắn — XUYÊN qua mọi thứ trên đường bay (mỗi mục tiêu ăn 1 lần), bám mục tiêu tới lúc trúng đầu tiên
const BL_VS={"husscat": ["why r u breathing like that", "do u ever train legs", "is that a real gym", "can i lift the small one", "why is there water on ur chin", "do u need a towel"], "willemdafoe": ["what r u looking at", "is there something on the ceiling", "why do u look so scared", "do u need a hug sir", "is ur neck ok", "who painted u"], "sungjinchad": ["why is ur chin a triangle", "do u know the fight started", "how much does 1 aura cost", "can i trade aura for snacks", "is ur neck ok u never turn around", "can u open a can with ur jaw"], "lasercat": ["why r ur eyes so red", "do u need eye drops", "can u toast my bread with that", "why does the laser turn corners", "how do u stand on 2 legs", "are u wearing a suit"], "crazedbattlecat": ["what r u late for", "who is holding that clock", "can the hand drop me a snack", "did u sleep this week", "just use a calendar bro", "why is there a door under the floor"], "crazydavecat": ["why is there a pot on ur head", "is that drool or soup", "do u water them or yell at them", "what are u the lord of", "who is 1 in disguise", "can i borrow the pot for noodles"], "unchillguy": ["what happened to chill guy", "can u go back to being chill", "do u need a hug or a snack", "ur nose is still so big", "why r ur pants ripped", "is that a wolf or a dog"], "robbierotten": ["do u rly live underground", "is this song about u", "can i be number two", "why is ur chin so big", "are u number one or number two", "why is ur hair so shiny"], "mitten": ["why is the floor a chess board now", "is chess even a sport", "why r u so cute and so scary", "did u learn chess from a youtube video", "why do u look so sad all the time", "do u play online or just here"], "floppa": ["why r ur ears so fluffy at the tips", "r u a cat or a big cat", "is ur name floppa or big floppa", "why do u look so serious", "can i pet ur ears", "r u from russia"], "jotarocat": ["why is there a purple cat behind u", "is that ur ghost or ur brother", "pls dont stop time on me", "what does ora even mean", "yare yare to u too bro", "who gave u that hat", "why is ur ghost so buff", "bro said ora 13 times in 1 second", "who froze the clock", "ur hat and ur hair r the same thing"], "chiyochichi": ["why do u float", "is that ur real face", "what animal r u even", "fine thank u and u", "can u fly or do u just wish", "why r ur arms like noodles", "why r u swimming in the air", "hello everynyan to u too", "is the floor a pool for u", "oh my gah why r u so orange"], "wizardcat": ["why is ur cat wearing a hat", "can u turn me into a frog", "is that a stick or a wand", "pls dont cast fireball on me", "ur so round for a wizard", "which spell is the fat one", "can u make the fireball smaller pls", "why is there a hole in the floor now", "bro said u shall not pass to me", "ur hat is bigger than my house"], "normallarry": ["why r u in a bathrobe", "can i have some popcorn", "pls dont press pause on me", "who gave u the remote", "wait did u just rewind me", "turn the volume down bro", "why does the screen keep changing", "can u change it to cartoons", "pls dont turn me off", "bro is fighting with a remote"], "shieldcat": ["why is ur sword red", "pls stop screaming at me", "is that shield made of cardboard", "how many of u are there", "what are u even yelling about", "i hit u and u just got louder", "ur shield blocked everything 😭", "why do u scream before i even hit", "bro got more swords from screaming", "pls just stab quietly"], "steve": ["why is ur head a cube", "bro punched a tree and got stronger", "where do u keep all those blocks", "is that a crafting table in ur pocket", "pls dont dig under me", "who taught u to build a golem", "why did u give me a diamond sword to the face", "where did that golem come from", "bro mined the arena", "can u craft me a bed im tired"], "bruceleecat": ["why is ur cat doing kung fu", "pls stop yelling wataaa", "bro thinks hes bruce lee", "how r u flexing rn", "i didnt even do anything", "teach me the one inch punch", "how is ur combo still going", "bro hit me 7 times in 1 video", "why r u so fast in 1 clip", "pls take a break between punches"], "summonercat": ["is that a bible or a cheat code", "who r u calling from the floor", "pls stop reading out loud", "can u summon me a pizza", "why is the floor glowing purple", "bro has friends in the basement", "who is that guy u just summoned", "the circle on the floor is spinning", "bro has a whole team in a book", "can i be in ur book too"], "meowl": ["is that a cat or a bird", "why is ur head on backwards", "pls stop singing at me", "whats a new soul", "do u eat mice or worms", "i think i forgot how to blink", "why did u fly on my head", "pls dont dive at me again", "is that a song or a spell", "there r feathers everywhere 😭"], "gigachadcat": ["why does ur cat have a jawline", "bro skipped leg day but not face day", "pls dont meow at me like that", "why is the floor in ur hand", "r u a cat or a gym teacher", "ur voice is so deep its scary", "why did u lift me up", "bro suplexed me like a pro", "put me down pls", "why is ur meow so deep"], "battlecat": ["why does ur cat look like a rice ball", "did u just buy a wall", "is that a cat or a tofu", "who is the naked guy in the sky", "pls dont bite me im small too", "how do u have 5000 coins already", "why did a dragon come out of ur coins", "bro bought a titan with pocket money", "can i borrow 100 coins", "who is that cat god up there"], "catexe": ["cat.exe has stopped working", "did u try turning it off and on", "ur face is buffering bro", "why is there a frozen copy of u", "pls dont lag on me", "is ur ram full or smth", "why r u teleporting like that", "ur frames r dropping bro", "is ur pc ok", "pls dont crash on me"], "huhcat": ["huh", "huh?? what did i say", "why do u keep saying huh", "bro is confused 24/7", "same tbh i dont get it either", "huh cat huh cat huh cat"], "crunchycat": ["bro why r u so loud when u eat", "can i have one kibble pls", "is that kibble or rocks", "why do i get hurt when u eat", "u eat faster every time 😭", "crunch crunch crunch... now im hungry", "can i eat that one", "why does food fall from the sky", "bro is eating mid fight", "pls save me a kibble"], "popcat": ["why is ur mouth like that", "pop cat pls stop popping 😭", "bro its 3am", "can u pop for me", "is ur mouth ok", "whats so funny"], "ricardo": ["bro where is ur shirt", "why is he dancing at me", "ricardo pls im in class", "pls teach me the dance", "why r u so happy", "my eyes 😭"], "doge": ["wow", "such dog very ok", "doge is that u from 2015", "r u a shiba", "where is ur hat", "can i pet u"], "feuerkatze": ["nice mustache lol", "bro why u yelling", "ok mr mustache", "why is ur arm up", "r u waving", "stop shouting at me"], "cornelius": ["is the food ready", "why do u have a pan", "i want pancakes", "can i taste", "whats for dinner", "the pan is hot bro"], "epicsaxguy": ["turn ur sax down pls", "my mom is sleeping", "♪♪♪ bro stop", "do the head thing", "ur sax is shiny", "who gave u a sax"], "germancat": ["what did u say", "no speak german sorry", "u have soldiers?? unfair", "guten tag?", "why so many soldiers", "r they ur friends"], "uiacat": ["OIIAOIIA", "why do u spin", "im dizzy now", "r u a washing machine", "stop spinning pls", "oiia oiia oiia"], "beluga": ["wait who r u", "why do u look like me", "am i the fake one 😰", "i was here first", "nice pfp", "we look the same lol"], "screamcat": ["why r u screaming", "my ears bro", "ok calm down", "pls use inside voice", "r u ok??", "AAAAAAA (me too)"], "thevoid": ["hello??", "is anyone there", "its too dark i cant see", "can u see me", "r u hungry", "its so empty"], "bananacat": ["why r u crying", "u ok banana?", "🍌😭", "why r u in a banana", "r u a fruit now", "stop crying pls"], "suscat": ["thats kinda sus ngl", "emergency meeting!!", "i saw u vent", "i saw u in electrical", "red sus", "ur the imposter"], "nyancat": ["nyan nyan nyan", "why is ur butt a rainbow", "pls stop the music", "r u a poptart", "how do u fly", "rainbow pls"], "loooongcat": ["how long r u", "where does he end", "bro is still going", "how tall r u", "r u a noodle", "ur head is so far"], "flyingcat": ["how r u flying", "come down pls", "cats cant fly bro", "can i fly too", "r u a bird", "how high can u go"], "snoozecat": ["why r u throwing zzz at me", "bro is sleep fighting me", "pls dont dream about me", "ur zzz keep hitting my face", "wake up the match started", "what r u even dreaming about"], "depressedcat": ["cheer up bro", "u want a hug?", "why so sad 😢", "life is ok bro", "want a cookie?", "dont cry pls"], "drivercat": ["do u have a license", "slow down bro", "can u drive me home", "where r u going", "can i drive", "seatbelt on!"], "knifecat": ["is that a real knife", "put it down pls 😰", "bro has a knife??", "where did u get that", "is it sharp", "ur scary bro"], "holycat": ["r u an angel", "why r u glowing", "can u pray for me", "r u from heaven", "bless me pls", "so shiny"], "hecker": ["pls dont hack me", "r u in my wifi", "how do u type so fast", "r u in the matrix", "green text cool", "hack my homework"], "commandercat": ["sir r u ok", "why is ur helmet crooked", "is the floor brown or is it me", "who keeps calling planes", "u look far away rn", "why are we still here"], "batcat": ["r u batman", "where is ur cape", "i am vengeance lol", "where is robin", "r u a bat or cat", "nice ears"], "evillarry": ["what r u drawing", "nice star bro", "can i draw too", "is that a pentagram", "r u summoning something", "larry pls no"], "pianocat": ["play something cool", "do u know fortnite song", "ur off key bro", "play happy birthday", "can i press a key", "nice song"], "grumpycat": ["why so grumpy", "smile pls", "u need a nap", "did u eat", "why r u mad", "ok grumpy"], "catvader": ["r u my dad??", "why do u breathe so loud", "nice lightsaber can i hold", "luke?", "whats the dark side", "r u breathing ok"], "bibilabu": ["why is there a giant doge coming out of the floor", "did u just sell ur shield", "what does kon even mean", "pls dont let the big dog eat me", "bro ur missing a piece", "is that ur dad"], "applecat": ["can i eat u", "r u an iphone", "apple a day lol", "r u red or green", "can i bite u", "apple pie?"], "cheems": ["bonk", "cheems want burger?", "why do u have a bat", "r u hungry", "bonk me pls (no)", "why u so small"], "maxwell": ["why r u spinning", "maxwell song is stuck in my head", "🎵 dun dun dun", "r u a minecraft cat", "spin faster", "nice tail"], "yellingwomen": ["why is she yelling at me", "i didnt do anything", "the cat is innocent", "pls stop yelling", "she is so loud", "whos the cat"], "pakistanguy": ["what did he say", "bro is so calm", "ok ok ok", "nice smile", "what r u saying", "r u ok bro"], "kingcheems": ["r u the king", "nice crown", "can i be king", "where is ur castle", "do u have knights", "bow to me?"], "kermit": ["hi kermit", "its not easy being green", "r u ok kermit", "where is miss piggy", "r u a frog", "sip ur tea"], "coughcat": ["cover ur mouth bro", "r u sick", "dont cough on me 🤢", "drink water", "r u contagious", "bless u"], "spidercat": ["can u shoot webs", "spider cat?? cool", "dont bite me", "can u climb walls", "how many legs", "r u marvel", "why do u bounce off everything", "ur getting faster every hit", "bro is a pinball", "pls stop bouncing at me"], "flowercat": ["nice flower", "who is the blond guy", "why did he kick the flower", "what does jarona mean", "can i have the flower", "so many petals", "who is that guy on the name", "why did he kick a flower at me", "what is jarona", "the flowers r getting bigger 😰"], "loadingcat": ["still loading?", "bro is buffering", "my wifi is better", "r u lagging", "press f5", "ur stuck bro"], "yuki": ["ur so round", "can u roll", "r u a ball", "r u a mochi", "so squishy", "can i hug u"], "finedog": ["ur room is on fire", "this is not fine", "call 911 bro", "r u sure its fine", "ur hat is burning", "drink ur coffee"], "gigachad": ["how r u so big", "teach me ur workout", "bro never blinks", "r u real", "nice jaw", "how many pushups", "why did u get so big", "bro turned into a titan", "why is there steam coming off u", "pls dont punch the floor again"], "rickroll": ["dont send me links", "i know that song", "never gonna what?", "is this a rickroll", "ur dancing again", "nice coat"], "windguy": ["who r u", "do i know u", "unknown guy?", "r u the wind", "where did u come from", "say hi"], "mechaniccat": ["can u fix my pc", "nice turret", "what r u building", "whats that wrench for", "r u an engineer", "build me a robot", "why is there a box falling from the sky", "bro built a robot in the match", "is that a gundam", "can i sit in ur robot"], "rubikcat": ["can u solve it", "i cant solve it", "too many colors", "how many moves", "r u a cube", "teach me pls", "what color is next", "bro is solving a cube mid fight", "why did the cube explode", "pls dont turn it red"], "mewingcat": ["why is ur jaw like that", "stop mewing", "what is mewing", "is ur jaw tired", "mewing works?", "show me"], "smartguy": ["whats 9+10", "ur so smart", "help me with homework", "r u einstein", "ur brain is big", "2+2?"], "aliencat": ["r u from space", "take me with u", "beep boop?", "where is ur ufo", "r u green", "phone home"], "wetcat": ["why r u wet", "use a towel", "its raining on u lol", "u look cold", "r u a fish", "umbrella?"], "droolingcat": ["ew drool", "wipe ur mouth", "bro is a waterfall", "r u hungry", "so much water", "bring a towel", "why is the floor wet", "there is a shark in ur spit", "pls wipe ur mouth", "im not swimming in that"], "electricguitarcat": ["play smoke on the water", "too loud bro", "nice guitar", "play a solo", "r u a rockstar", "plug it in"], "scareddog": ["boo!", "why r u scared", "its ok doggy", "who scared u", "its just me", "calm down doggy"], "poordog": ["why is ur shirt like that", "do u need money", "where is ur food bowl", "pls stand up", "who hurt u", "ill send u 5 bucks", "why is ur bowl empty", "can i give u some food", "ur so sad i cant fight u", "who left u out in the rain"], "breadcat": ["why is there bread on ur back", "pls land on ur feet or the butter side idk", "is that a cat or a sandwich", "why r u spinning so fast", "can i have a bite", "did u just make a new universe"], "saiyanmarmot": ["why r u screaming", "pls stop yelling ur scaring the birds", "is ur hair supposed to glow", "why did u push me into the wall", "how long can u scream for", "who gave u goku hair"], "ninjacat": ["why r u wearing a headband", "is that a real sword", "ninja cat pls teach me jutsu", "dont look at me like that", "r u from the leaf village", "how many kunai do u have", "where did u go", "bro vanished", "r u behind me rn", "pls stop hiding"], "boxingcat": ["stop punching the air", "r u warming up still", "float like a butterfly", "r u fighting the air", "nice gloves", "who r u punching", "why r u punching the air", "bro is warming up for 10 years", "pls dont hit me with that one", "ur gloves r on fire"], "slapcat": ["dont slap me", "why do u slap", "ow", "why ur hand so big", "slap the air", "that hurt"], "clappingcat": ["why r u clapping", "clap for me 👏", "good job?", "why so happy", "clap clap clap", "u like this?"], "evilgary": ["gary?? is that u", "why r u evil now", "u were so nice", "gary what happened", "why r u red", "come back gary"], "mosquitoviolin": ["bzzzz", "go away mosquito", "why do u play violin", "r u a bug", "play quieter", "dont bite me"], "scaredhamster": ["why is he staring", "hamster pls blink", "i'm scared too", "r u ok hamster", "why so big eyes", "its staring at me"], "supremearbiter": ["r u god", "why r u supreme", "ok boss", "r u the boss", "can i be supreme", "nice outfit", "why r u standing in the light", "why do i have to kneel", "bro thinks hes the boss", "pls dont look down on me"], "infinitydoge": ["how many doges", "why r there 2 of u", "stop splitting", "r u twins", "which one is real", "so many doges"], "cryingcat": ["why r u all crying", "3 cats crying??", "its ok guys 😭", "want a tissue", "whos the sad one", "stop crying all of u"], "calmdog": ["how r u so calm", "teach me", "bro is chilling", "r u meditating", "so peaceful", "u good bro"], "gary": ["hi gary", "meow", "gary is so small", "gary pls", "r u a snail", "so tiny"], "chillguy": ["ur so chill", "just a chill guy", "how r u not mad", "nice sweater", "r u always chill", "be chill with me"], "damdamdidi": ["teach me the dance", "damdam what", "nice moves", "what song is this", "dance with me", "u have rhythm"], "violinbee": ["why is a bee playing violin", "is that the bumblebee song", "pls dont call ur friends", "how many bees r there", "r u warming up or summoning", "i think im allergic"], "bongocat": ["bongo bongo", "tap tap tap", "can i play", "tap tap", "r u a drummer", "play faster"], "stalincat": ["comrade?", "nice hammer", "why is everyone red", "whats a comrade", "why the hammer", "nice hat"], "dawae": ["do u know da wae", "i dont know da wae", "clicking noises", "show me da wae", "r u my queen?", "*clicks*"], "vampirecat": ["r u a vampire", "dont bite me", "its daytime bro", "r u thirsty", "nice teeth", "its so bright outside"], "mlemcat": ["mlem", "why r u licking", "stop licking me", "is ur tongue stuck", "blep", "mlem mlem mlem"], "trollface": ["u mad?", "problem?", "why r u smiling like that", "u think ur funny?", "why r u like that", "trolololo"], "susdog": ["thats kinda sus", "r u the werewolf", "sus dog 👀", "who did u vote", "r u a wolf", "bark if ur sus"], "berserkcat": ["calm down bro", "why r u so angry", "take a breath", "r u mad", "chill bro", "so angry"], "friend": ["r u my friend", "why r u smiling", "i dont trust u 😰", "r u my best friend", "why r u so big", "friends dont bite"], "angrycat": ["why did u yell get over here", "pls dont throw the chain", "i dont wanna go over there", "r u scorpion but a cat", "why r u holding the wall", "ok ok im coming dont pull", "why r u yelling at a wall", "ok i heard u the first time", "bro pulled me with a chain", "pls dont say get over here again"], "lebronsunshine": ["why is ur face so bright", "can u sing quieter pls", "why did u dunk on my head", "r u the sun or just shiny", "pls dont take my sunshine away", "lebron is that u", "why do u sing while u dunk", "ur song is stuck in my head", "bro is the sun now", "pls sing something else"], "friendeldritch": ["who turned off the floor", "bro got bigger since last time??", "why is the sky looking at me", "can u roar quieter my mom is sleeping", "pls dont hug me from the corner", "r we still friends or", "why do u have so many eyes now", "the moon is red bro", "pls stay small", "r u still friend or what"], "chonkydog": ["ur so big", "how much do u eat", "chonky pls dont sit on me", "r u a cloud", "so fluffy", "can i sit on u"], "alottadameguy": ["thats a lotta damage?", "what is dame", "ok bro", "how much damage", "is it a lot", "say the line"], "arabiccat": ["what did u say", "i dont understand", "translate pls", "say it slower", "r u singing", "what language"], "doorbellchud": ["who is at the door", "stop ringing", "ding dong?", "who rang", "is it pizza", "open the door"], "scootercat": ["can i ride ur scooter", "nice scooter", "slow down bro", "r u fast", "can u do a trick", "where r u going"], "samuraicheems": ["r u a samurai", "what is hasagi", "why is there a tornado in my face", "pls dont cut the floor", "who put a wall made of air there", "nice hat", "why do u cut the floor", "omae wa what", "bro is a samurai dog", "pls sheath ur sword"], "morsecat": ["... --- ... u need help already?", "bro is texting with his paw", "beep boop beep (i said ur bad)", "type faster grandpa", "ur morse just spelled L", "who still uses morse lol", "can u just use whatsapp", "i cant read beep bro", "what did those beeps mean", "beep beep to u too", "r u talking or fighting", "bro types faster than he hits"], "azel": ["why r ur hands like that", "wub wub wub??", "r u cooking or dancing", "is that dubstep", "make me a sandwich", "stop chopping on beat", "why do ur fingers count the slashes", "ur beat is too loud", "is this a bullet hell game", "drop the bass not the hand"], "duolingo": ["i did my lesson i swear", "pls dont delete my streak", "hola??", "why r u staring at me", "ok ok ill study", "ur eyes r glowing bro", "i forgot my lesson today", "why r u speaking 5 languages", "ur clock is ticking bro", "pls dont be mad at me"], "sans": ["why do u keep dodging", "is that a trombone or a weapon", "bro is just a skeleton in slippers", "pls dont call the dragon heads again", "why is my hp bar yellow now", "how do u have 1 hp and still dodge", "why r u always smiling", "bro dodged everything", "why is ur eye blue", "pls dont make it a bad time"], "capybara": ["ok i pull up", "r u a capybara", "why r u so calm", "nice orange on ur head", "capy pls", "r u a big hamster", "why is ur friend on ur back", "bro charged at me like a truck", "r u 2 capybaras", "ok i pull up again"]};   // 💬 câu chat RIÊNG cho từng meme đối thủ — kiểu Beluga: lowercase, ngơ ngác, hỏi ngu, trêu nhẹ
const BL_VS_SEQ={duolingo:['pls dont delete my streak','amo a tu madre','wait idk what i just said 💀']};   // 💬 gặp con này: mấy tin ĐẦU nói đúng thứ tự (câu tiếng Tây Ban Nha "Tôi yêu mẹ bạn" rồi tự nhận không hiểu mình vừa nói gì) — sau đó mới chọn ngẫu nhiên
const BL_SHORTS=['wait','WAIT','no','bro','what','huh','NO WAY','omg','gg','lol','bruh','ok','???','LMAO','rip','nah','yikes','sir','bro??','HUH','k','sus','real??','why','cope','ratio','fr','ong','no cap','L','W','dead 💀','mid','skill issue','ez','touch grass','cringe','based','💀💀💀','ayo','sheesh','bet','lmaooo','nope','pls','stop','ur done','who asked','ok and?','smh'];
function _blFire(f,e,dmg,msgText,msgColor){ const dx=e.x-f.x, dy=e.y-f.y, dist=Math.hypot(dx,dy)||1, sp=dmg>=300?22:dmg>=80?10:dmg>=50?13:16, life=dmg>=300?90:dmg>=80?140:dmg>=50?120:100;
  projectiles.push({ x:f.x, y:f.y-f.size, vx:dx/dist*sp, vy:dy/dist*sp, team:f.team, owner:f, dmg, life, maxLife:life, isBelugaMsg:true, msgText, msgColor, size:6, target:e, sniper:true, trail:[] });
  playSample('beluga_text',0.85); }
// 💬 "Beluga is typing…" trên đầu lúc đang gõ
// 😱 (anh 01/12) TƯƠNG TÁC ĐẶC BIỆT · Beluga gặp GIANT FRIEND (friendeldritch): mọi tin nhắn (kể cả chữ đỏ) chỉ còn KÊU CỨU · lắc hoảng loạn cả trận ·
//    mỗi lần hét: zoom nhẹ vào Beluga + rung mạnh + tiếng "ahhh" (Tom & Jerry cho câu ngắn / mèo hét cho câu dài) · dính đòn ĐẦU TIÊN → ảnh mèo mếu khóc tới hết trận ·
//    HẾT MÁU → zoom nhanh vào, đổi lại ảnh thường, gõ "really bro, u want me fight this" rồi TAN THÀNH BỤI bay theo gió (không vỡ mảnh như thường).
const BL_GF_S=['ahh','ahhhh','AHHH','mommy','MOMMY','help','HELP','nope','no no no','pls','why me','mom??','NOOO','i quit','ahh ahh','bye'];
const BL_GF_M=['ahhhhhhh','ahhhhhhhhhhhhhhhh mommy','how can i fight this','MOMMY COME GET ME','someone call my mom','i want to go home','this is not a cat','its SO BIG','pls dont eat me','i was just typing','unsubscribe from this','ahhh its looking at me','why is it so huge','log me out log me out','mommy its staring','i am just a little guy'];
const BL_GF_L=['ahhhhhhhhhhhhhhhhhhhhhhh mommy help','i didnt sign up for this server','how can i fight this bro its a whole building','someone pls ban this thing from the chat','i just wanted to spam in peace mommy','ahhhh it blinked at me ahhhhhhhhh','press alt f4 press alt f4 PRESS IT','i take back every message i ever sent','mommy the big friend is looking at me again'];
const BL_GF_RED=['😭😱 AHHHHHHHHHHHHHHHH MOMMYYYY','😭😭 HELP HELP HELP HELP HELP','😱👁️ MOMMY THE BIG FRIEND IS HERE','😭🙏 HOW CAN I FIGHT THIS','😱😱 AAAAAAAAAAAAAAAAAAAAAAA','🚨😭 SOMEONE CALL 911 RIGHT NOW','😭😭 I WANT MY MOMMYYYYYYY','🥺🙏 PLS IM JUST A LITTLE CAT'];
const BL_LW_TXT='really bro, u want me fight this', BL_AHH_T=36, BL_AHH_Z=1.22, BL_LW_Z=1.9;
const BL_LW={ zoom:18, type:96, hold:40, dust:100 }, BL_GLARE_T=15;   // khựng 0.25s sau câu cuối rồi cutscene nổ (bỏ loá + fahhh)   // tick: zoom 0.3s → gõ câu cuối 1.6s → giữ 0.67s → tan bụi 1.67s
const BL_CRY_IMG=new Image(); BL_CRY_IMG._noMask=true; BL_CRY_IMG.onload=()=>{ BL_CRY_IMG._crop={sx:0,sy:0,sw:BL_CRY_IMG.naturalWidth,sh:BL_CRY_IMG.naturalHeight}; };
function _blGF(f){ return f.type==='beluga' && fighters.some(x=>x.type==='friendeldritch' && x.team!==f.team); }
function _blCryImg(){ if(!BL_CRY_IMG.src) BL_CRY_IMG.src='assets/img/beluga/BL_CRY.webp'; return BL_CRY_IMG; }   // chỉ tải khi gặp Giant Friend
function _blGFPick(f,red){ if(red) return BL_GF_RED[Math.floor(Math.random()*BL_GF_RED.length)];
  const all=[...BL_GF_S,...BL_GF_M,...BL_GF_L], U=f._blUsed||(f._blUsed=new Set()), left=all.filter(t=>!U.has(t)), L=left.length?left:all; return L[Math.floor(Math.random()*L.length)]; }
function _blAhh(f,txt){ f._blAhT=BL_AHH_T; addShake(9,22); if(AUDIO_SAMPLES.bl_ahh1) Math.random(); }   // 🔇 (anh 01/12 tối) BỎ tiếng la hét ahhh — chỉ còn zoom nhẹ + rung; vẫn rút 1 số ngẫu nhiên như playSample cũ để seed đã lọc giữ nguyên trận
function _blLWTick(f){ const L=f._blLW, T=BL_LW; L.t++;
  if(L.t===T.zoom){ f._belugaTypeT=T.type*2; f.belugaChatTimer=T.type*2; f._belugaPending={dmg:0,msgText:BL_LW_TXT,msgColor:'#80deea'}; playSample('beluga_typing',0.5,T.type/60); }
  if(L.t>T.zoom && f.belugaChatTimer>0) f.belugaChatTimer--;
  if(L.bomb && L.t===T.zoom+T.type+T.hold){ f._belugaPending=null; f.belugaChatTimer=0; L.glare=0; }   // 😱 nói xong → khựng ngắn → cutscene nổ (🔇 anh 01/12 tối: BỎ tiếng fahhh kịch tính)
  if(L.bomb && L.glare!=null){ if(++L.glare===BL_GLARE_T){ L.bomb.paused=false; L.bomb.skip=true; } return; }   // loá xong → cutscene nổ (bom kết liễu, không cảnh chết)
  if(L.dust==null && (L.bomb ? L.boom : L.t===T.zoom+T.type+T.hold)){ f._belugaPending=null; f.belugaChatTimer=0; L.dust=0; L.P=_blDustBuild(f); L.xf=f._lastSprite&&f._lastSprite.xf; if(!L.bomb) playSample('sx_dust',1.0); }
  if(L.dust!=null && ++L.dust>=T.dust){ f._blLW=null; f._blLWDone=true; f._blGone=true; f.takeDamage(99999,L.atk,false,false,'',null,false,true); } }
function _blDustBuild(f){ const S=f._lastSprite, P=[]; if(!S||!S.img||!S.img.naturalWidth) return P;
  const c=_blDustBuild.c||(_blDustBuild.c=document.createElement('canvas')), N=64, ar=S.sw/S.sh, cw=Math.max(8,Math.round(N*Math.min(1,ar))), ch=Math.max(8,Math.round(N*Math.min(1,1/ar)));
  c.width=cw; c.height=ch; const g=c.getContext('2d',{willReadFrequently:true}); g.clearRect(0,0,cw,ch); g.drawImage(S.img,S.sx,S.sy,S.sw,S.sh,0,0,cw,ch);
  let d; try{ d=g.getImageData(0,0,cw,ch).data; }catch(e){ return P; }
  const px=S.dw/cw, py=S.dh/ch;
  for(let y=0;y<ch;y++) for(let x=0;x<cw;x++){ const k=(y*cw+x)*4; if(d[k+3]<90) continue; const h=_skH(x*7.3+y*13.1);
    P.push({ x:-S.dw/2+(x+0.5)*px, y:-S.dh/2+(y+0.5)*py, s:Math.max(px,py)*1.25, r:d[k], g:d[k+1], b:d[k+2], d:Math.round((1-x/cw)*42+h*16), vx:1.4+_skH(x*3.1+y)*2.6, vy:-0.5-_skH(x+y*5.7)*1.5 }); }
  return P; }
function _blDustDraw(f){ const L=f._blLW; if(!L.P||!L.xf) return; ctx.save(); ctx.setTransform(L.xf);
  for(const q of L.P){ const t=Math.max(0,L.dust-q.d); if(t>70) continue; const a=t?1-t/70:1, w=1+t*0.035;   // gió thổi: hạt rời từ mép, bay ngang + lên, nhỏ & mờ dần
    ctx.fillStyle=`rgba(${q.r},${q.g},${q.b},${a.toFixed(3)})`; ctx.fillRect(q.x+q.vx*t*w+t*t*0.02, q.y+q.vy*t+Math.sin(t*0.18+q.d)*t*0.08, q.s*(t?1-t/110:1), q.s*(t?1-t/110:1)); }
  ctx.restore(); }
function _blDrawTyping(f){ if(!(f.belugaChatTimer>0)) return; const x=f.x, y=f.y+f.size+12, t=tick;   // dưới chân (bong bóng gõ chữ đã ở trên đầu)
  ctx.save(); ctx.font='bold 10px Arial,sans-serif'; const txt='Beluga is typing', tw=ctx.measureText(txt).width, w=tw+34, h=18;
  ctx.fillStyle='rgba(32,34,37,0.9)'; ctx.beginPath(); ctx.roundRect(x-w/2,y-h/2,w,h,9); ctx.fill();
  ctx.fillStyle='#dcddde'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText(txt,x-w/2+8,y+0.5);
  for(let k=0;k<3;k++){ const b=Math.max(0,Math.sin(t*0.25-k*0.9)); ctx.fillStyle=`rgba(220,221,222,${0.5+0.5*b})`; ctx.beginPath(); ctx.arc(x+w/2-20+k*6,y-b*2.5,1.9,0,Math.PI*2); ctx.fill(); }
  ctx.restore(); }
let flowerShatters=[]; // Flower Cat: hiệu ứng không gian nứt vỡ toàn màn hình khi kích hoạt Siêu Việt
let flowerZoom=0, flowerZoomX=0, flowerZoomY=0; // zoom-punch bóp méo không gian quanh điểm kích hoạt
let flowerSpotlight=0, flowerSpotlightX=0, flowerSpotlightY=0; // vùng tối viền ngoài — chỉ còn rõ Flower Cat giữa khung hình
let flowerSeqT=0, flowerSeqFC=null, flowerSeqT0=0; // chuỗi hiệu ứng Siêu Việt 2s (120 tick) — cố tình tick Ở TẦNG loop() (KHÔNG đặt trong doAbility()/update() của Fighter), vì battleFreezeTimer đóng băng toàn bộ fighters.forEach(update) nên timer đặt trong đó sẽ không bao giờ chạy được lúc đang đóng băng
let susSummons=[]; // Sus Cat summons
