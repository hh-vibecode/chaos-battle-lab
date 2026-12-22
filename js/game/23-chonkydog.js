
// ==================== 🐶🗼 CHONKY DOG ====================
// Mỗi 4s: phình to ×3 (+200%) → ĐỔ SẬP luôn như toà nhà (đã bỏ bập bênh) → ĐỔ NGANG về phía còn rộng nhất (xoay quanh chân như toà tháp đổ)
// → bụi chấn động tung lên → dựng dậy về cỡ thường rồi đi tiếp. Trong suốt pha này nó đứng yên một chỗ.
// Lúc đổ xuống: địch nằm DƯỚI THÂN bị đè → 350 + bẹp dí 1.5s; mọi địch khác trên sân → 100 (cả sàn rung).
const CDG_CD=240, CDG_GROW=Math.round(0.8*60*GAME_SPEED*TIME_SCALE), CDG_WOB=90, CDG_FALL=34, CDG_LIE=16, CDG_REC=14, CDG_K=3;
// ↑ hoá lớn đúng 0.8s THẬT (game chạy ~72 tick/giây); phình xong ĐỔ LUÔN (bỏ lắc), đổ chậm rồi nhanh dần như toà nhà sập
let _cdgQuake=0; const CDG_QUAKE_T=45, CDG_QUAKE_AMP=3.2;   // 🏚️ rung cả sàn+tường lúc Chonky đổ
const CDG_CRUSH=350, CDG_SHOCK=100, CDG_STUN=Math.round(1.5*60*GAME_SPEED*TIME_SCALE);   // bị đè trúng: 350 dame + bẹp dí 1.5s thật (coi như choáng)
let cdgDust=[];   // vòng bụi chấn động: {x,y,r,max,life,maxLife}
function _cdgTick(f){
  if(f.dead) return;
  if(!f._cdgPhase){
    if((f._introLock||0)>0) return;
    // ⏱️ lượt ĐẦU ra đúng 2.5s THẬT kể từ vào trận: đã chờ xong khoá đầu trận (_introLock = FIRST_ATTACK_CD) nên chỉ đếm
    //    phần còn thiếu; từ lượt 2 trở đi mới là hồi chiêu thường CDG_CD
    if(f._cdgCD===undefined) f._cdgCD=Math.max(1, Math.round(2.5*60*GAME_SPEED*TIME_SCALE)-(FIRST_ATTACK_CD.chonkydog??60));
    f._cdgCD--;
    if(f._cdgCD>0) return;
    // phía còn rộng nhất = phía XA tường gần nhất theo phương ngang
    f._cdgDir = (f.x < W/2) ? 1 : -1;
    f._cdgPhase='grow'; f._cdgT=0; f._cdgK=1; f._cdgRot=0; f.vx=0; f.vy=0;
    f._cdgAX=f.x; f._cdgAY=f.y;   // 📌 chỗ đứng lúc hoá to — ghim cứng tới khi xong (miễn mọi đẩy lùi)
    playSample('cdg_grow',1.0);   // 🍄 tiếng ăn nấm Mario lúc hoá lớn
    return;
  }
  f._cdgT++;
  // 📌 MIỄN ĐẨY LÙI suốt pha to: cú đẩy nào (đổi vận tốc hay dời thẳng toạ độ) cũng bị trả về đúng chỗ đứng
  if(f._cdgAX!==undefined){ f.x=f._cdgAX; f.y=f._cdgAY; } f.vx=0; f.vy=0; f._slammed=false;
  const t=f._cdgT, d=f._cdgDir;
  if(f._cdgPhase==='grow'){
    f._cdgK=1+(CDG_K-1)*Math.min(1,t/CDG_GROW);
    if(t>=CDG_GROW){ f._cdgPhase='fall'; f._cdgT=0; f._cdgRot0=0; }   // không lắc lư nữa — phình xong là đổ
  } else if(f._cdgPhase==='wobble'){
    const amp=0.06+0.14*(t/CDG_WOB);                         // lắc càng lúc càng mạnh
    f._cdgRot=Math.sin(t*0.32)*amp;
    if(t>=CDG_WOB){ f._cdgPhase='fall'; f._cdgT=0; f._cdgRot0=f._cdgRot; }
  } else if(f._cdgPhase==='fall'){
    const u=Math.min(1,t/CDG_FALL), e=u*u*u;                 // 🏚️ nghiêng rất chậm lúc đầu rồi sập nhanh dần như toà nhà đổ
    f._cdgRot=f._cdgRot0+(d*Math.PI/2-f._cdgRot0)*e;
    if(t>=CDG_FALL){ _cdgImpact(f); f._cdgPhase='lie'; f._cdgT=0; }
  } else if(f._cdgPhase==='lie'){
    if(t>=CDG_LIE){ f._cdgPhase='rec'; f._cdgT=0; }
  } else if(f._cdgPhase==='rec'){
    const u=Math.min(1,t/CDG_REC);
    f._cdgRot=d*Math.PI/2*(1-u); f._cdgK=CDG_K+(1-CDG_K)*u;
    if(t>=CDG_REC){ f._cdgPhase=null; f._cdgK=1; f._cdgRot=0; f._cdgCD=CDG_CD; }
  }
}
function _cdgImpact(f){
  const s=f.size, R=s*CDG_K, d=f._cdgDir;
  const px=f.x, py=f.y+s;                 // chân = điểm xoay
  const cx=px+d*R, cy=py;                 // tâm thân đang nằm
  const thick=R*0.8;                      // nửa bề dày thân nằm ngang
  const x0=Math.min(px,px+d*2*R), x1=Math.max(px,px+d*2*R);
  const shockR=R*1.3;                     // chấn động quanh chỗ đổ (R*2 cũ phủ gần kín cả sàn 1vs1)
  const crushed=u=>{ const hr=(u.size||20)*0.5; return u.x>x0-hr && u.x<x1+hr && Math.abs(u.y-py)<thick+hr; };
  const hit=(u,isF)=>{
    if(!u || u.dead || (u.hp!==undefined && u.hp<=0) || u.team===f.team) return;
    if(crushed(u)){ const _x=u.x,_y=u.y; if(u.stun!==undefined){ u.stun=Math.max(u.stun,CDG_STUN); u._flatT=CDG_STUN; u._flatMax=CDG_STUN; }
      u.takeDamage(CDG_CRUSH, f);
      if(u._flatT>0){ u.x=_x; u.y=_y; u.vx=0; u.vy=0; } }   // 🥞 bị đè bẹp dí — nằm đúng chỗ bị đè, không bị cú hất của đòn đánh đẩy đi
    else u.takeDamage(CDG_SHOCK, f);   // 🌍 cả sàn rung chuyển: địch ở ĐÂU cũng ăn 100 (bị đè trực diện thì 350 ở trên)
  };
  // ⚠️ summon/thân phụ TRƯỚC, fighters SAU (con nhiều thân không được nhảy thân thoát chết)
  for(const arr of _hpSummonArrays()) for(const u of arr) hit(u,false);
  for(const o of fighters) hit(o,true);
  // 💥 VFX ĐỔ RẦM: chỉ mây bụi bung lên dọc thân — xem _cdgDraw()
  _cdgImpactFx(px, py, d, R, shockR);
  // 🏚️ cả SÀN lẫn TƯỜNG rung lắc NHẸ như động đất nhỏ: lắc chính camera (1vs1) nên mọi thứ trong khung cùng rung.
  //    ⚠️ KHÔNG đụng koZoom nữa — koZoom > 0.55 là game tự phủ loé trắng cả sàn (hiệu ứng kết liễu), sai hẳn chỗ này.
  _cdgQuake=CDG_QUAKE_T;
  try{ if(!_camActive()) addShake(1.4,40); }catch(e){ addShake(1.4,40); }   // chế độ không có camera: rung nhẹ kiểu cũ
  playSample('vine_boom',1.0);   // 💥 đổ rầm: tiếng vine boom (cùng tiếng bom của imposter đen Sus Cat)
}
// 💥 lúc đổ chỉ còn MÂY BỤI bung lên dọc thân (đã bỏ nứt đất / vòng xung kích / sỏi đá theo yêu cầu)
function _cdgImpactFx(px, py, d, R, shockR){
  const cx=px+d*R, len=2*R;
  // mây bụi phồng: dọc chiều dài thân vừa đổ, bung ra 2 bên
  for(let i=0;i<14;i++){
    const u=i/13, bx=px+d*len*u, side=(i%2?1:-1);
    cdgDust.push({k:'puff', x:bx, y:py+(Math.random()-0.5)*R*0.2, vx:(Math.random()-0.5)*1.2+d*0.4, vy:side*(0.5+Math.random()*0.9)-0.4,
      r:R*(0.12+Math.random()*0.1), g:R*(0.006+Math.random()*0.006), t:-(Math.random()*5|0), T:34+(Math.random()*14|0)});
  }

}
function _cdgDraw(){
  if(!cdgDust.length) return;
  ctx.save();
  // vẽ theo lớp: nứt đất (dưới cùng) → vòng xung kích → mây bụi → sỏi đá
  for(const q of cdgDust){ if(q.k!=='crack') continue;
    const a=Math.min(1,(q.T-q.t)/14);
    ctx.globalAlpha=a; ctx.lineCap='round'; ctx.lineJoin='round';
    ctx.strokeStyle='rgba(40,26,20,0.85)'; ctx.lineWidth=q.w;
    const grow=Math.min(1,q.t/6);                                            // nứt lan ra rất nhanh
    ctx.beginPath();
    for(const pts of q.cracks){ const m=Math.max(2,Math.ceil(pts.length*grow)); ctx.moveTo(pts[0][0],pts[0][1]); for(let j=1;j<m;j++) ctx.lineTo(pts[j][0],pts[j][1]); }
    ctx.stroke();
    ctx.strokeStyle='rgba(255,236,210,0.35)'; ctx.lineWidth=q.w*0.35; ctx.stroke();   // viền sáng mảnh cho ra khe nứt
  }
  for(const q of cdgDust){ if(q.k!=='ring' || q.t<0) continue;
    const u=q.t/q.T, e=1-Math.pow(1-u,3), r=q.r0+(q.r1-q.r0)*e;
    ctx.globalAlpha=(1-u)*0.9; ctx.strokeStyle='#fff8e1'; ctx.lineWidth=Math.max(1.5,q.r1*0.05*(1-u));
    ctx.beginPath(); ctx.ellipse(q.x,q.y,r,r*0.42,0,0,Math.PI*2); ctx.stroke();
    ctx.globalAlpha=(1-u)*0.5; ctx.strokeStyle='#bcaaa4'; ctx.lineWidth=Math.max(1,q.r1*0.1*(1-u));
    ctx.beginPath(); ctx.ellipse(q.x,q.y,r*0.92,r*0.39,0,0,Math.PI*2); ctx.stroke();
  }
  for(const q of cdgDust){ if(q.k!=='puff' || q.t<0) continue;
    const u=q.t/q.T, a=Math.min(1,u*5)*(1-u);
    q.x+=q.vx; q.y+=q.vy; q.vx*=0.95; q.vy*=0.95; q.r+=q.g;
    ctx.globalAlpha=a*0.85;
    ctx.fillStyle='#b8a79e'; ctx.beginPath(); ctx.arc(q.x,q.y,q.r,0,Math.PI*2); ctx.fill();          // thân mây
    ctx.fillStyle='#e7ddd6'; ctx.beginPath(); ctx.arc(q.x-q.r*0.25,q.y-q.r*0.28,q.r*0.62,0,Math.PI*2); ctx.fill();   // má sáng phía trên
  }
  for(const q of cdgDust){ if(q.k!=='rock') continue;
    q.x+=q.vx; q.vy+=0.28; q.y+=q.vy; q.rot+=q.vr;
    if(q.y>=q.floor && q.vy>0){ q.y=q.floor; q.vy*=-0.3; q.vx*=0.6; q.vr*=0.5; }
    const u=q.t/q.T; ctx.globalAlpha=Math.min(1,(1-u)*3);
    ctx.save(); ctx.translate(q.x,q.y); ctx.rotate(q.rot); ctx.fillStyle='#6d4c41';
    ctx.beginPath(); ctx.moveTo(-q.r,-q.r*0.4); ctx.lineTo(q.r*0.3,-q.r); ctx.lineTo(q.r,q.r*0.2); ctx.lineTo(-q.r*0.2,q.r); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  for(let i=cdgDust.length-1;i>=0;i--){ const q=cdgDust[i]; q.t++; if(q.t>=q.T) cdgDust.splice(i,1); }
}
