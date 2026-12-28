

// ===================== ⭐ FAN SERVICE — NHÂN VẬT CỦA NGƯỜI BÌNH LUẬN =====================
// Mỗi người xem để lại bình luận sẽ có 1 NHÂN VẬT RIÊNG với SKILL RIÊNG do chính họ nghĩ ra.
// Đây KHÔNG phải meme trong roster: nó không dùng chung khối code nào của 56 con kia, nên thêm bao nhiêu
// người cũng không đụng tới gameplay sẵn có.
//
// 👉 THÊM 1 NGƯỜI MỚI: chép nguyên 1 khối dưới đây rồi sửa. Mọi hàm đều KHÔNG BẮT BUỘC — bỏ hàm nào thì
//    nhân vật chỉ đơn giản không có phần đó.
//      name    : tên hiện trên sàn. KHÔNG tự đặt biệt hiệu — chỉ thêm phần " - Biệt hiệu" khi được yêu cầu.
//      avatar  : ảnh đại diện YouTube (data URI). Bỏ trống thì hiện emoji.
//      hp/size/speed : máu, cỡ, tốc chạy. Để trống lấy mặc định 1000 / 48 / 5.
//      desc    : 1 câu ngắn hiện dưới sàn lúc vào trận.
//      init(f)            : chạy 1 lần lúc vào trận — đặt biến trạng thái riêng.
//      tick(f,e,dist,cham): chạy MỖI FRAME — chỗ viết thân skill. e=địch gần nhất, cham=đang chạm địch.
//      draw(f,s)          : vẽ thêm quanh nhân vật (s = cỡ đang vẽ). Gọi sau khi đã vẽ quả bóng.
//      onHurt(f,dmg,atk)  : gọi mỗi khi ăn dame. Trả về true = CHẶN đòn đó lại.
const MSP_AXE_IMG = new Image(); MSP_AXE_IMG.src='assets/img/mosquitoviolin/MSP_AXE_IMG.webp'; // 🪓 TheGreatMagicspeller (Commenter Battle) — rìu kim cương user cung cấp, lưỡi chếch trên-phải, cán chếch dưới-trái
// 🪓 TheGreatMagicspeller: vung RÌU KIM CƯƠNG cận chiến y kiểu đại kiếm Berserk Cat — 1 đường vòng cung bổ về phía
//    địch, dame rơi ở 55% nhát vung, trúng MỌI kẻ địch trong tầm (bình luận: "251 damage to every meme who gets
//    close"). 0.6 nhát/giây THẬT. Dùng chung cho thân chính (Fighter) và bản sao (mspClones).
// Ảnh rìu (538×539): cán chéo từ góc DƯỚI-TRÁI lên, lưỡi ở góc TRÊN-PHẢI; chỗ tay cầm ~(20%,84%); trục cán ≈ -50°.
const MSP_SWING_T=16, MSP_DMG=251;
const MSP_AXE_LK=1.9;   // chiều dài rìu = 1.9 × cỡ người — DÙNG CHUNG cho phần vẽ vệt chém VÀ vùng gây dame, để chém trúng đâu là ăn dame đó
// thân v có chạm vào VÒNG CUNG rìu quét qua không (cùng hình học với vệt chém vẽ ở _mspDrawAxes)
function _mspInArc(u,v){
  const d=u._mspDir||1, aim=u._mspAim||0, a0=aim-d*2.4, a1=aim+d*0.8, lo=Math.min(a0,a1), hi=Math.max(a0,a1);
  const px=u.x+d*u.size*0.1, py=u.y-u.size*0.1, dx=v.x-px, dy=v.y-py, dist=Math.hypot(dx,dy), vr=(v.size||20)*0.85;
  if(dist > u.size*MSP_AXE_LK*1.02+vr) return false;
  if(dist < u.size*0.6+vr) return true;                         // sát người thì chắc chắn dính
  let a=Math.atan2(dy,dx); const pad=Math.asin(Math.min(1,vr/dist));
  while(a<lo-pad) a+=Math.PI*2; while(a>hi+pad) a-=Math.PI*2;
  return a>=lo-pad && a<=hi+pad;
}
const MSP_AXE_GRIP={x:0.2, y:0.84}, MSP_AXE_ANG=Math.atan2(100-450, 400-110), MSP_AXE_LEN_W=632/538;
const _mspAtkCD=()=>Math.round(60*GAME_SPEED*TIME_SCALE/0.6);      // 0.6 nhát/giây thật
const _mspReach=()=>MELEE_REACH*1.2;                               // tầm như đại kiếm Berserk
function _mspFoes(team){ const out=[];
  for(const arr of _hpSummonArrays()) for(const u of arr) if(u && !u.dead && u.team!==team && !(u.hp<=0)) out.push(u);   // thân phụ TRƯỚC
  for(const o of fighters) if(!o.dead && o.team!==team) out.push(o);
  return out; }
// u: thân đang vung (có x,y,size,team). foe: địch gần nhất. src: ai được ghi công dame. stunned: đang choáng thì không vung mới.
function _mspSwingTick(u, foe, src, stunned){
  u._mspCDt=Math.max(0,(u._mspCDt||0)-1);
  if((u._mspSwingT||0)>0){
    u._mspSwingT--;
    if(!u._mspHit && 1-u._mspSwingT/MSP_SWING_T>=0.55){
      u._mspHit=true; let any=false;
      for(const v of _mspFoes(u.team)){
        if(!_mspInArc(u,v)) continue;   // trúng theo ĐÚNG vệt chém nhìn thấy
        v.takeDamage(MSP_DMG, src); any=true;
        if(v.vx!==undefined && !v.dead){ const ka=Math.atan2(v.y-u.y,v.x-u.x); v.vx=Math.cos(ka)*BK_KNOCK; v.vy=Math.sin(ka)*BK_KNOCK; }   // lùi tí ti như Berserk
        _hitParticles(v.x,v.y,'#4dd0e1',8,false,true);
      }
      if(any){ playSample('mewing_statue_break',0.7); addShake(6,9); }   // tiếng trúng của tượng Mewing Cat
    }
    return;
  }
  if(foe && !foe.dead && !stunned && u._mspCDt<=0 && Math.hypot(foe.x-u.x,foe.y-u.y) < u.size*MSP_AXE_LK*0.95+(foe.size||20)*0.85){   // địch lọt vào tầm rìu thì vung
    u._mspSwingT=MSP_SWING_T; u._mspHit=false;
    u._mspAim=Math.atan2(foe.y-u.y, foe.x-u.x); u._mspDir=(foe.x>=u.x)?1:-1;
    u._mspCDt=_mspAtkCD();
    if(u.actionState!==undefined){ u.actionState='attack'; u.actionTimer=MSP_SWING_T; }
  }
}
function _mspDrawAxe(hx,hy,ang,L,d){
  const im=MSP_AXE_IMG;
  if(!(im.complete && im.naturalWidth>0)){ ctx.save(); ctx.font=`${Math.round(L*0.7)}px serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('🪓',hx+Math.cos(ang)*L*0.5,hy+Math.sin(ang)*L*0.5); ctx.restore(); return; }
  const w=L/MSP_AXE_LEN_W, h=w*im.naturalHeight/im.naturalWidth;
  ctx.save(); ctx.translate(hx,hy); ctx.rotate(ang);
  if(d>0) ctx.scale(1,-1);                          // lật qua trục cán cho LƯỠI rìu luôn đi trước theo chiều vung (trước đây ngược mặt)
  ctx.rotate(-MSP_AXE_ANG);
  ctx.drawImage(im, -MSP_AXE_GRIP.x*w, -MSP_AXE_GRIP.y*h, w, h);
  ctx.restore();
}
// vẽ rìu đang vung + vệt chém XANH KIM CƯƠNG (y khuôn Berserk, đổi màu đỏ → xanh). Rìu chỉ hiện lúc đang chém.
function _mspDrawAxes(){
  const units=[];
  for(const f of fighters) if(fanCtx && f._fanSkillKey==='magicspeller' && !f.dead) units.push(f);
  for(const c of mspClones) if(!c.dead && c.hp>0) units.push(c);
  const foeAlive=team=>fighters.some(o=>o.team!==team && !o.dead);
  for(const u of units){
    // nhát chém KẾT LIỄU: hết địch thì tick không còn đếm → tự vung nốt cho khỏi đứng hình (cùng lỗi Berserk đã gặp)
    if((u._mspSwingT||0)>0 && !battleFreezeTimer && !foeAlive(u.team)) u._mspSwingT--;
    if(!((u._mspSwingT||0)>0)) continue;
    const s=u.size, L=s*MSP_AXE_LK, d=u._mspDir||1, aim=u._mspAim||0;
    const a0=aim-d*2.4, a1=aim+d*0.8;
    const pr=1-u._mspSwingT/MSP_SWING_T, e=1-Math.pow(1-pr,3), a=a0+(a1-a0)*e;
    const px=u.x+d*s*0.1, py=u.y-s*0.1, lo=Math.min(a0,a), hi=Math.max(a0,a);
    ctx.save(); ctx.globalAlpha=0.38*(1-pr*0.6);
    ctx.fillStyle='#29b6f6';
    ctx.beginPath(); ctx.arc(px,py,L*1.02,lo,hi); ctx.arc(px,py,L*0.55,hi,lo,true); ctx.closePath(); ctx.fill();
    ctx.globalAlpha=0.3*(1-pr*0.6); ctx.fillStyle='#b2ebf2';
    ctx.beginPath(); ctx.arc(px,py,L*1.02,lo,hi); ctx.arc(px,py,L*0.85,hi,lo,true); ctx.closePath(); ctx.fill();
    ctx.globalAlpha=0.6*(1-pr*0.6); ctx.strokeStyle='#ffffff'; ctx.lineWidth=Math.max(1.5,s*0.05);
    ctx.beginPath(); ctx.arc(px,py,L*0.98,lo,hi); ctx.stroke();
    ctx.restore();
    _mspDrawAxe(px,py,a,L,d);
  }
}
// bản sao vẽ y hệt QUẢ BÓNG avatar của thân chính (xem nhánh _fanBall trong Fighter.draw)
function _mspDrawCloneBall(mc){
  if(mc.drawFn){ mc.drawFn(mc); return; }   // ⭐ quân con commenter có hình cắt rời riêng (gubby, meme được gọi ra giúp)
  const own=mc.owner, R=mc.size, img=(mc.img && mc.img.complete && mc.img.naturalWidth) ? mc.img : (own ? avatarImgs[own.slotIdx] : null);   // ⭐ meme được gọi ra giúp (cinarmeydan) mang ảnh riêng
  ctx.save(); ctx.translate(mc.x,mc.y); if(mc._born!=null && tick-mc._born<26){ const k=_eo((tick-mc._born-9)/17); ctx.scale(Math.max(0.01,k),Math.max(0.01,k)); }   // 🧱 hiện ra khi gạch đã xếp vào
  ctx.globalAlpha=0.22; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(0,R*0.92,R*0.78,R*0.2,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  const fl = own && own.facingDefault==='left' ? mc._facingRight : !mc._facingRight;   // quay mặt về địch như thân chính
  ctx.save(); if(fl) ctx.scale(-1,1);
  ctx.beginPath(); ctx.arc(0,0,R,0,Math.PI*2); ctx.clip();
  ctx.fillStyle='#12121f'; ctx.fillRect(-R,-R,R*2,R*2);
  if(img && img.complete && img.naturalWidth>0){
    const sw=img.naturalWidth, sh=img.naturalHeight, ar=sw/sh, sq=(ar>0.75&&ar<1.34); let cw,ch;
    if(sq){ if(ar>=1){ ch=R*2; cw=ch*ar; } else { cw=R*2; ch=cw/ar; } } else { const D=R*1.92; if(ar>=1){ cw=D; ch=D/ar; } else { ch=D; cw=D*ar; } }
    ctx.drawImage(img,-cw/2,-ch/2,cw,ch);
  } else { ctx.font=`${Math.round(R*1.3)}px serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('🪓',0,0); }
  const g=ctx.createRadialGradient(-R*0.35,-R*0.4,R*0.1,0,0,R*1.15);
  g.addColorStop(0,'rgba(255,255,255,0.30)'); g.addColorStop(0.45,'rgba(255,255,255,0)'); g.addColorStop(1,'rgba(0,0,0,0.45)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,R,0,Math.PI*2); ctx.fill();
  if(mc.evil){ ctx.fillStyle='rgba(215,0,30,0.4)'; ctx.fillRect(-R,-R,R*2,R*2); }   // 😈 gubby ác: nhuộm đỏ
  ctx.restore();
  ctx.lineWidth=Math.max(2,R*0.10); ctx.strokeStyle=mc.evil?'#ff1744':_teamColor(mc.team); ctx.beginPath(); ctx.arc(0,0,R,0,Math.PI*2); ctx.stroke();
  ctx.lineWidth=Math.max(1,R*0.04); ctx.strokeStyle='rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(0,0,R*0.9,-2.5,-0.9); ctx.stroke();
  ctx.restore();
}
const TS_EYE={x:0.48, y:-0.46};   // 🔴 mắt TRÁI của lính Ursus trên ảnh đại diện tanphamnhat969 (= tròng kính đỏ bên PHẢI khi nhìn vào ảnh), đơn vị = bán kính bóng
// 🪝 vẽ 1 cây lao móc (mũi có ngạnh) ở toạ độ thế giới, mũi tại (x,y) hướng theo góc a; chain=true thì kéo dây xích về chủ
function _tsDrawHarpoon(f, x, y, a, red, chain){
  const len=46, ca=Math.cos(a), sa=Math.sin(a), tx=x-ca*len, ty=y-sa*len;
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
  if(chain){
    const fx=f.x+ca*f.size*0.7, fy=f.y+sa*f.size*0.7, dx=tx-fx, dy=ty-fy, L=Math.hypot(dx,dy);
    ctx.strokeStyle='#263238'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(fx,fy); ctx.lineTo(tx,ty); ctx.stroke();
    const n=Math.floor(L/9), ang=Math.atan2(dy,dx);
    for(let i=0;i<n;i++){ const q=(i+0.5)/n; ctx.save(); ctx.translate(fx+dx*q, fy+dy*q); ctx.rotate(ang);
      ctx.strokeStyle=i%2?'#90a4ae':'#b0bec5'; ctx.lineWidth=1.8; ctx.beginPath();
      if(i%2) ctx.moveTo(-4,0), ctx.lineTo(4,0); else ctx.ellipse(0,0,5,2.6,0,0,Math.PI*2);
      ctx.stroke(); ctx.restore(); }
  }
  ctx.strokeStyle='#37474f'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(tx,ty); ctx.lineTo(x-ca*12,y-sa*12); ctx.stroke();   // cán
  ctx.strokeStyle='#78909c'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(tx,ty); ctx.lineTo(x-ca*12,y-sa*12); ctx.stroke();
  ctx.translate(x,y); ctx.rotate(a);                                                  // mũi lao có 2 ngạnh
  if(red){ ctx.shadowColor='#ff1744'; ctx.shadowBlur=12; }
  ctx.fillStyle=red?'#ff8a80':'#eceff1'; ctx.strokeStyle='#263238'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-14,-6); ctx.lineTo(-10,-2); ctx.lineTo(-20,-9); ctx.lineTo(-16,0);
  ctx.lineTo(-20,9); ctx.lineTo(-10,2); ctx.lineTo(-14,6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}   // 🔴 tanphamnhat969: chỗ MẮT TRÁI trên avatar (đơn vị = cỡ đang vẽ s) — chỉnh khi có ảnh thật
