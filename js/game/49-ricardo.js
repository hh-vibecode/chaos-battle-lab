// ==================== 🕺✨ RICARDO VFX (bản nâng cấp) ====================
// Nhảy thường: spotlight hồng chiếu từ trên xuống + dáng người mờ neon bám theo + tim/lấp lánh bay lên.
// Dưới 35% máu (nhảy liên tục): sàn LED nhấp nháy theo nhịp + QUẢ CẦU DISCO vẽ tay treo trên đầu (ô gương xoay, loé sáng)
// + luồng đèn màu quét xuống sàn + hàng chục chấm phản chiếu chạy khắp sân + quầng 7 màu ôm dáng người.
// 💃 NHẢY NGẮN (buff): 4 tư thế đầu của sheet nhảy chuẩn — avatar thường vẫn dùng ảnh upload
const RC_FR=[
  'assets/img/ricardo/RC_FR_0.webp',
  'assets/img/ricardo/RC_FR_1.webp',
  'assets/img/ricardo/RC_FR_2.webp',
  'assets/img/ricardo/RC_FR_3.webp'
].map(src=>{ const im=new Image(); im.src=src; im._noMask=true; return im; });
// 🪩 NHẢY RAGE: 15 tư thế (sheet ricardo.png bản đủ người) — đã xoá nền, cân cỡ đầu bằng 4 khung nhảy ngắn, đầu đặt đúng chỗ như khung nhảy ngắn
const RC_RG=[
  'assets/img/ricardo/RC_RG_0.webp',
  'assets/img/ricardo/RC_RG_1.webp',
  'assets/img/ricardo/RC_RG_2.webp',
  'assets/img/ricardo/RC_RG_3.webp',
  'assets/img/ricardo/RC_RG_4.webp',
  'assets/img/ricardo/RC_RG_5.webp',
  'assets/img/ricardo/RC_RG_6.webp',
  'assets/img/ricardo/RC_RG_7.webp',
  'assets/img/ricardo/RC_RG_8.webp',
  'assets/img/ricardo/RC_RG_9.webp',
  'assets/img/ricardo/RC_RG_10.webp',
  'assets/img/ricardo/RC_RG_11.webp',
  'assets/img/ricardo/RC_RG_12.webp',
  'assets/img/ricardo/RC_RG_13.webp',
  'assets/img/ricardo/RC_RG_14.webp'
].map(src=>{ const im=new Image(); im.src=src; im._noMask=true; return im; });
const RC_RG_MUL=1.1831;   // khung rage nhỏ hơn khung nhảy ngắn → hệ số vẽ để người cùng cỡ
const RC_VIS_MUL=1.5;   // khung nhảy rộng, người chỉ chiếm ~65-70% → phóng để người to tương đương avatar (avatar được cắt sát nội dung)
const RC_SHORT_N=4;   // nhảy ngắn (buff): chỉ 4 tư thế đầu, chia đều trọn lượt nhảy
let rcFx=[];   // {k:'heart'|'spark', x,y,vx,vy,t,T,...}
const RC_BEAT_MS=60000/128;   // nhịp ~128 BPM cho đèn/sàn nháy
function _rcBeatK(){ const b=(Date.now()%RC_BEAT_MS)/RC_BEAT_MS; return Math.max(0,1-b/0.28); }   // 1 ngay đầu nhịp → 0 sau 28% nhịp
function _rcRage(f){ return f.type==='ricardo' && !f.dead && f.ricardoDanceTimer>0 && f.hp<f.maxHp*0.35; }
function _rcSprite(sp,x,y,col,al,scale){   // vẽ dáng người (silhouette tô màu) tại toạ độ sân
  if(!sp||!sp.img) return; const m=_tintMask(sp.img,col), k=scale||1;
  ctx.save(); ctx.globalAlpha=al; ctx.translate(x,y); if(sp.flip||sp.fl) ctx.scale(-1,1);
  ctx.drawImage(m, sp.sx,sp.sy,sp.sw,sp.sh, -sp.dw*k/2,-sp.dh*k/2, sp.dw*k,sp.dh*k); ctx.restore();
}
function _rcStar(x,y,r,col){ ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x,y-r); ctx.quadraticCurveTo(x,y,x+r,y); ctx.quadraticCurveTo(x,y,x,y+r); ctx.quadraticCurveTo(x,y,x-r,y); ctx.quadraticCurveTo(x,y,x,y-r); ctx.fill(); }
// lớp DƯỚI meme: sàn LED, spotlight, quầng 7 màu, dáng người mờ
function _rcDrawUnder(){
  const now=Date.now(), beat=Math.floor(now/RC_BEAT_MS), bph=(now%RC_BEAT_MS)/RC_BEAT_MS, pulse=1-bph;
  for(const f of fighters){ if(f.type!=='ricardo' || f.dead) continue;
    const s=f.size, rage=_rcRage(f), dancing=f.ricardoDanceTimer>0;
    if(rage){
      // 🟪 sàn LED: 5×3 ô quanh chân, ô sáng đổi theo nhịp (bàn cờ đảo mỗi nhịp + vài ô ngẫu nhiên)
      const ts=s*0.62, gx=f.x-ts*2.5, gy=f.y+s*0.55-ts*1.5;
      ctx.save(); ctx.globalCompositeOperation='lighter';
      for(let r=0;r<3;r++) for(let c=0;c<5;c++){
        const on=((r+c+beat)%2===0) || ((r*5+c+beat*7)%11===0);
        const hue=((c*50+r*90+beat*40)%360), al=(on?0.32*(0.55+0.45*pulse):0.06)*(1-Math.abs(c-2)/4.2);
        ctx.fillStyle=`hsla(${hue},100%,60%,${al})`; ctx.fillRect(gx+c*ts+1,gy+r*ts*0.6+1,ts-2,ts*0.6-2); }
      ctx.restore();
      // 🌈 quầng 7 màu ôm dáng người (sau lưng)
      if(f._lastSprite){ const hue=(now/8)%360; ctx.save(); ctx.filter='blur(5px)'; _rcSprite(f._lastSprite,f.x,f.y,`hsl(${hue},100%,62%)`,0.55+0.25*pulse,1.16); ctx.restore(); }
    } else if(dancing){
      // 🎵 nhảy ngắn: mỗi lần đổi tư thế bắn vài nốt nhạc hồng ra xung quanh
      const k=Math.min(RC_SHORT_N-1, Math.floor((72-f.ricardoDanceTimer)/72*RC_SHORT_N));
      if(f._rcNoteK!==k){ f._rcNoteK=k;
        for(let i=0;i<4;i++){ const a=-Math.PI/2+(Math.random()-0.5)*2.6, sp=1.6+Math.random()*1.2;
          rcFx.push({k:'note',x:f.x+Math.cos(a)*s*0.5,y:f.y-s*0.2+Math.sin(a)*s*0.4,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-0.4,t:0,T:34+Math.floor(Math.random()*10),r:s*(0.32+Math.random()*0.14),ch:Math.random()<0.5?'♪':'♫',rot:(Math.random()-0.5)*0.6}); } }
    }
    if(!dancing) f._rcNoteK=-1;
    // 👻 dáng người mờ neon bám theo khi nhảy
    if(rage && f._rcTrail) f._rcTrail.forEach((g,i)=>{ const age=(f._rcTrail.length-i)/(f._rcTrail.length+1);
      _rcSprite(g.sp,g.x,g.y,rage?`hsl(${(now/8+i*60)%360},100%,65%)`:'#ff4fd8',0.32*(1-age)+0.06,1); });
    // tim + lấp lánh khi nhảy
    if(rage && tick%5===0){
      if(Math.random()<0.5) rcFx.push({k:'heart',x:f.x+(Math.random()-0.5)*s*1.6,y:f.y-s*0.3,vx:(Math.random()-0.5)*0.4,vy:-0.9-Math.random()*0.6,t:0,T:40,r:s*(0.22+Math.random()*0.12)});
      else rcFx.push({k:'spark',x:f.x+(Math.random()-0.5)*s*2,y:f.y+(Math.random()-0.5)*s*1.8,vx:0,vy:-0.2,t:0,T:22,r:s*(0.1+Math.random()*0.12),h:rage?Math.random()*360:320});
    }
  }
}
// quả cầu disco vẽ tay
function _rcDiscoBall(x,y,R,now){
  ctx.save();
  const bg=ctx.createRadialGradient(x-R*0.35,y-R*0.35,R*0.1,x,y,R); bg.addColorStop(0,'#f4f6fb'); bg.addColorStop(0.55,'#9aa3b5'); bg.addColorStop(1,'#3a4050');
  ctx.fillStyle=bg; ctx.beginPath(); ctx.arc(x,y,R,0,Math.PI*2); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(x,y,R,0,Math.PI*2); ctx.clip();
  const rows=7, rot=now/900;
  for(let r=0;r<rows;r++){ const la=-Math.PI/2+(r+0.5)/rows*Math.PI, yy=y+Math.sin(la)*R, rw=Math.cos(la)*R, h=R*Math.PI/rows*0.92;
    const cols=Math.max(4,Math.round(10*Math.cos(la)));
    for(let c=0;c<cols;c++){ const lo=(c/cols)*Math.PI*2+rot+(r%2)*0.3, cz=Math.cos(lo); if(cz<0) continue;
      const xx=x+Math.sin(lo)*rw, w=Math.max(1,rw*Math.PI*2/cols*cz*0.85), br=0.35+0.65*Math.max(0,Math.sin(lo*3+now/260+r));
      ctx.fillStyle=`hsla(${(r*40+c*30+now/12)%360},40%,${55+br*40}%,0.9)`; ctx.fillRect(xx-w/2,yy-h/2,w,h); } }
  ctx.restore();
  ctx.strokeStyle='rgba(30,34,44,0.6)'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(x,y,R,0,Math.PI*2); ctx.stroke();
  ctx.globalCompositeOperation='lighter';
  for(let k=0;k<3;k++){ const a=(now/700+k*2.1), tw=Math.max(0,Math.sin(now/180+k*1.7)); if(tw<0.2) continue;
    _rcStar(x+Math.cos(a)*R*0.55,y+Math.sin(a)*R*0.45,R*0.55*tw,`rgba(255,255,255,${0.9*tw})`); }
  ctx.restore();
}
// lớp TRÊN meme: quả cầu disco + luồng đèn + chấm phản chiếu; hiệu ứng tim/lấp lánh/bóng né/MISS
function _rcDrawOver(){
  const now=Date.now(), bph=(now%RC_BEAT_MS)/RC_BEAT_MS, pulse=1-bph;
  for(const f of fighters){ if(!_rcRage(f)) continue;
    const s=f.size;
    const _side=(f.y-s*2.6<s*0.9) ? (f.x<W/2?1:-1)*s*1.7 : 0;   // sát mép trên không đủ chỗ treo → dạt sang bên phía giữa sân, khỏi đè lên người
    f._rcBX=(f._rcBX===undefined?f.x+_side:f._rcBX+(f.x+_side-f._rcBX)*0.08);
    const bx=f._rcBX, by=Math.max(s*0.9, f.y-s*2.6), R=s*0.42;
    ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip();
    // dây treo
    ctx.strokeStyle='rgba(200,200,210,0.7)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(bx,0); ctx.lineTo(bx,by-R); ctx.stroke();
    ctx.globalCompositeOperation='lighter';
    // luồng đèn màu quét xuống sàn
    for(let i=0;i<5;i++){ const a=now/1400+i*Math.PI*2/5, tx=bx+Math.cos(a)*s*3.2, ty=f.y+s*0.6+Math.sin(a)*s*1.1, hue=(i*72+now/10)%360;
      const g=ctx.createLinearGradient(bx,by,tx,ty); g.addColorStop(0,`hsla(${hue},100%,65%,0.32)`); g.addColorStop(1,`hsla(${hue},100%,60%,0.04)`);
      const dx=tx-bx, dy=ty-by, L=Math.hypot(dx,dy)||1, nx=-dy/L*s*0.55, ny=dx/L*s*0.55;
      ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(tx+nx,ty+ny); ctx.lineTo(tx-nx,ty-ny); ctx.closePath(); ctx.fill();
      const pg=ctx.createRadialGradient(tx,ty,0,tx,ty,s*0.7); pg.addColorStop(0,`hsla(${hue},100%,70%,${0.35*(0.6+0.4*pulse)})`); pg.addColorStop(1,`hsla(${hue},100%,60%,0)`);
      ctx.fillStyle=pg; ctx.beginPath(); ctx.arc(tx,ty,s*0.7,0,Math.PI*2); ctx.fill(); }
    // chấm phản chiếu chạy khắp sân
    for(let k=0;k<44;k++){ const a=k*2.399+now*0.00045*(k%2?1:-1), rr=s*0.8+((k*53)%100)/100*Math.max(W,H)*0.6;
      const x=bx+Math.cos(a)*rr, y=by+s*1.5+Math.sin(a)*rr*0.75; if(x<0||x>W||y<0||y>H) continue;
      const tw=0.5+0.5*Math.sin(now/170+k*1.3); ctx.fillStyle=`hsla(${(k*37+now/9)%360},100%,75%,${0.75*tw})`;
      ctx.beginPath(); ctx.arc(x,y,1.6+2.2*tw,0,Math.PI*2); ctx.fill(); }
    ctx.globalCompositeOperation='source-over';
    _rcDiscoBall(bx,by,R,now);
    ctx.restore();
  }
  // hiệu ứng rời
  for(let i=rcFx.length-1;i>=0;i--){ const q=rcFx[i]; q.t++; if(q.t>=q.T){ rcFx.splice(i,1); continue; }
    const u=q.t/q.T; if(q.vx!==undefined){ q.x+=q.vx; q.y+=q.vy; }
    if(q.k==='note'){ q.vx*=0.94; q.vy=q.vy*0.94-0.03; const al=Math.min(1,(1-u)*1.6), sz=q.r*(0.7+0.3*Math.min(1,q.t/5));
      ctx.save(); ctx.globalAlpha=al; ctx.translate(q.x,q.y); ctx.rotate(q.rot+Math.sin(q.t*0.3)*0.25); ctx.font=`bold ${Math.round(sz)}px Arial,sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.lineWidth=Math.max(2,sz*0.16); ctx.strokeStyle='#ffffff'; ctx.strokeText(q.ch,0,0); ctx.fillStyle='#ff4fb4'; ctx.fillText(q.ch,0,0); ctx.restore(); }
    else if(q.k==='heart'){ const sz=q.r*(0.6+0.4*Math.min(1,q.t/6)); ctx.save(); ctx.globalAlpha=(1-u)*0.95; ctx.drawImage(_emojiSprite('💖',64),q.x-sz/2+Math.sin(q.t*0.25)*3,q.y-sz/2,sz,sz); ctx.restore(); }
    else if(q.k==='spark'){ const tw=Math.sin(Math.PI*u); ctx.save(); ctx.globalCompositeOperation='lighter'; _rcStar(q.x,q.y,q.r*tw,`hsla(${q.h},100%,80%,${0.95*tw})`); ctx.restore(); }
  }
}
function _scPuffsDraw(){
  if(_scMotorSfx && !fighters.some(f=>f.type==='scootercat' && !f.dead)) _scStopMotor();   // xe chết / hết trận → tắt máy
  for(let i=scPuffs.length-1;i>=0;i--){ const q=scPuffs[i]; q.t++; if(q.t>=q.T){ scPuffs.splice(i,1); continue; }
    q.x+=q.vx; q.y+=q.vy; q.vx*=0.95; q.vy*=0.97;
    const u=q.t/q.T, r=q.r*(1+u*2.2), a=0.42*(1-u)*Math.min(1,q.t/3);
    const g=ctx.createRadialGradient(q.x,q.y,0,q.x,q.y,r); g.addColorStop(0,`rgba(205,205,210,${a})`); g.addColorStop(1,'rgba(205,205,210,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(q.x,q.y,r,0,Math.PI*2); ctx.fill(); }
}
function _scTick(f){
  if(f.dead) return;
  _scMotorTick(f);   // 🛵 tiếng máy xe
  if(!f._scDrift && (f._scCD||0)>0) f._scCD--;   // hồi drift chỉ đếm khi KHÔNG đang drift
  if(!f._scRage && f.hp<=f.maxHp*SC_RAGE_HP){ f._scRage=true; _scStartGas(); }   // 🎵 xuống 50% máu: bật nhạc + tăng tốc (xem _wcSpd)
  const e=_sdFoe(f);
  if(f._scDrift){
    const q=f._scDrift; q.t++;
    const u=Math.min(1,q.t/_scDriftT());                      // đi ĐỀU suốt 1.2s
    // 🌀 LIA VÒNG CUNG: chạy theo 1 cung tròn bán kính lớn băng qua sân (đường đi luôn cong đều)
    const ang=q.a0+q.dir*q.sweep*u;
    const nx_=Math.max(f.size,Math.min(W-f.size,q.cx+Math.cos(ang)*q.R)), ny_=Math.max(f.size,Math.min(H-f.size,q.cy+Math.sin(ang)*q.R));
    q.ix=q.cx-nx_; q.iy=q.cy-ny_; { const l=Math.hypot(q.ix,q.iy)||1; q.ix/=l; q.iy/=l; }   // hướng vào tâm cua (cho dáng nghiêng xe)
    f.vx=nx_-f.x; f.vy=ny_-f.y; f.x=nx_; f.y=ny_;
    { const L=scFires.length?scFires[scFires.length-1]:null;   // rải lửa theo QUÃNG ĐƯỜNG
      if(!L || L.did!==q.id || Math.hypot(L.x-f.x,L.y-f.y)>=SC_FIRE_R*0.6) scFires.push({x:f.x,y:f.y,t0:tick,owner:f,team:f.team,did:q.id}); }
    // 💥 địch nào đứng trên đường cua là bị tông văng (mỗi cú drift tông mỗi con 1 lần) — xe vẫn ôm hết vòng cua
    //    quân triệu hồi có máu (lính, mèo phụ Crying Cat, Doge Knight...) dính y hệt meme thường — summon trước, fighter sau
    for(const _arr of _hpSummonArrays()) for(const t of _arr){ if(!t || t.dead || !(t.hp>0) || t.team===f.team || q.hitSet.has(t)) continue;
      if(Math.hypot(t.x-f.x,t.y-f.y) < f.size+(t.size||20)+2){
        q.hitSet.add(t); _summonTakeDamage(t, SC_HIT, f, false, false, null, true);
        const ka=Math.atan2(t.y-f.y,t.x-f.x); t.vx=Math.cos(ka)*SC_KNOCK; t.vy=Math.sin(ka)*SC_KNOCK; addShake(6,9); } }
    for(const t of fighters){ if(t.dead || t.team===f.team || q.hitSet.has(t)) continue;
      if(Math.hypot(t.x-f.x,t.y-f.y) < f.size+t.size+2){
        q.hitSet.add(t); t.takeDamage(SC_HIT, f);
        const ka=Math.atan2(t.y-f.y,t.x-f.x);
        t.vx=Math.cos(ka)*SC_KNOCK; t.vy=Math.sin(ka)*SC_KNOCK;   // ⚠️ chỉ hất văng — KHÔNG bật _slammed
        addShake(9,13); } }
    if(q.t>=_scDriftT()){
      const sp=Math.hypot(f.vx,f.vy)||1, top=f.topSpeed*0.5;
      f.vx=f.vx/sp*top; f.vy=f.vy/sp*top;                     // ra khỏi cua là chạy tiếp như thường
      f._scDrift=null; f._scCD=f._scRage?0:Math.round(SC_DRIFT_CD_S*_egTps());   // ⏱️ hồi 2s tính từ lúc drift XONG; đang Gas Gas Gas thì không hồi
    }
    return;
  }
  if((f._introLock||0)>0) return;
  // 🏁 đang ở SÁT GÓC sàn và vừa quay đầu RA khỏi góc → lia 1 đường vòng cung dài băng qua sân
  const m=Math.min(W,H), Z=m*SC_CORNER_Z+f.size;
  const kx=f.x<Z?1:(f.x>W-Z?-1:0), ky=f.y<Z?1:(f.y>H-Z?-1:0);    // hướng VÀO trong sân nếu đang ở vùng góc
  const v=Math.hypot(f.vx,f.vy);
  if(!kx || !ky || v<0.5 || (f.vx*kx+f.vy*ky)<=0) return;       // không ở góc, hoặc chưa quay mặt ra
  if(!f._scRage && (f._scCD||0)>0) return;                       // ⏱️ còn hồi drift (Gas Gas Gas thì bỏ qua)
  const hx=f.vx/v, hy=f.vy/v;
  // thử 2 chiều bẻ lái × vài độ quét: lấy đường cung DÀI NHẤT vẫn nằm gọn trong sân (bán kính dò nhị phân)
  let best=null;
  // ➡️ chỉ drift về phía xe ĐANG QUAY MẶT: suốt cả vòng cung, vận tốc ngang không được ngược hướng mặt xe (không quay đầu chạy lùi)
  const fs=(f._scFaceL!==undefined ? (f._scFaceL?-1:1) : (f.vx<0?-1:1));
  for(const sd of [1,-1]){ const nx=-hy*sd, ny=hx*sd, dir=(hx*ny-hy*nx)>0?1:-1, a0=Math.atan2(-ny,-nx);
    for(const sw of SC_SWEEPS){
      let fwd=true; for(let k=0;k<=24 && fwd;k++){ const an=a0+dir*sw*k/24; if(-dir*Math.sin(an)*fs < -0.15) fwd=false; }
      if(!fwd) continue;
      const fits=R=>{ const cx=f.x+nx*R, cy=f.y+ny*R;
        for(let k=1;k<=32;k++){ const an=a0+dir*sw*k/32, x=cx+Math.cos(an)*R, y=cy+Math.sin(an)*R;
          if(x<f.size-1 || x>W-f.size+1 || y<f.size-1 || y>H-f.size+1) return false; } return true; };
      let lo=m*0.2, hi=m*SC_ARC_R; if(!fits(lo)) continue;
      if(fits(hi)) lo=hi; else for(let it=0;it<10;it++){ const md=(lo+hi)/2; if(fits(md)) lo=md; else hi=md; }
      const sc=sw*lo;   // 🌀 quãng đường cua = bán kính × góc quét → luôn lấy đường cua rộng & dài nhất vừa trong sân (không ép góc lớn khiến cua bị bé)
      if(!best || sc>best.sc) best={sc, R:lo, sw, nx, ny, dir, a0}; } }
  if(!best) return;
  const {R,nx,ny,dir,a0}=best, cx=f.x+nx*R, cy=f.y+ny*R, sweep=best.sw;
  playSample('sc_drift',1.0);   // 🛵 tiếng drift
  f._scDrift={id:++_scDriftId, t:0, cx, cy, R, a0, dir, sweep, ix:nx, iy:ny, hitSet:new Set()};
  f.attackAvatarTimer=_scDriftT();
}
// 🔥 NHỊP CHÁY CHUNG cho quân triệu hồi có máu (lính, Doge Knight, tượng Mewing, dao Capybara, bản sao Doge, linh hồn...):
//    lính / Doge Knight / mèo phụ Crying Cat / bản sao Magicspeller đã tự trừ máu trong vòng riêng; mấy loại dưới đây thì chưa.
//    Cùng nhịp với meme thường: mỗi 0.5s trừ _burnDmg (mặc định 20).
// 🌑 HẮC ÁM (debuff của các thế lực bóng tối): khí đen bao quanh nạn nhân + mất máu liên tục (DOT) — áp được cho MỌI
//    meme và quân triệu hồi có máu. Mặc định = đúng mức đốt cháy cũ của ma đen: 20 dame mỗi 0.5s trong 4s.
// (hiện CHƯA dùng ở đâu — user bảo tạm bỏ khí đen khỏi ma đen; giữ lại hệ thống để dùng sau)
function _applyDark(u, src, T, dmg){
  if(!u || u.dead) return;
  if(!(u._darkT>0)){ u._darkCD=0; u._darkAge=0; }
  u._darkT=Math.max(u._darkT||0, T||240); u._darkSrc=src||null; u._darkDmg=dmg||20;
}
function _darkUnits(){ const out=fighters.filter(f=>!f.dead && f._darkT>0); for(const a of _hpSummonArrays()) for(const u of a) if(u && !u.dead && u.hp>0 && u._darkT>0) out.push(u); return out; }
function _darkTick(){
  for(const u of _darkUnits()){
    u._darkT--; u._darkAge=(u._darkAge||0)+1;
    if(fighters.includes(u) && !fighters.some(f=>f.team!==u.team && !f.dead)){ u._darkT=0; continue; }   // hết địch thì thôi (như đốt cháy)
    if(!u._darkDmg) continue;   // chỉ là khí đen hiển thị (vd đang bị Giám Ngục hút) → không trừ máu riêng
    if((u._darkCD=(u._darkCD||0)-1)>0) continue;
    u._darkCD=30;
    if(fighters.includes(u)) u.takeDamage(u._darkDmg||20, u._darkSrc||null, false, true, '🌑', null, true);
    else _summonTakeDamage(u, u._darkDmg||20, u._darkSrc||null, false, true, '🌑', null);
    for(let i=0;i<6;i++){ const a=Math.random()*Math.PI*2, r=(u.size||20)*(0.4+Math.random()*0.5);   // khí đen phụt ra mỗi nhịp mất máu
      particles.push({x:u.x+Math.cos(a)*r, y:u.y+Math.sin(a)*r, vx:Math.cos(a)*0.6, vy:-0.8-Math.random()*1.2, color:Math.random()<0.5?'#140818':'#3b1d4a', gravity:-0.02, life:30, maxLife:30, size:3+Math.random()*3}); }
  }
}
// VFX: quầng tối ôm quanh thân + các cuộn khói đen-tím xoáy vòng quanh người, bốc dần lên rồi tan
function _darkDraw(){
  const us=_darkUnits(); if(!us.length) return;
  ctx.save();
  for(const u of us){
    const R=(u.size||20), a=Math.min(1,(u._darkAge||0)/12,u._darkT/30), t=tick+(u.x|0);
    // quầng tối (rỗng ở giữa để vẫn thấy mặt nạn nhân)
    const g=ctx.createRadialGradient(u.x,u.y,R*0.45,u.x,u.y,R*1.55);
    g.addColorStop(0,'rgba(10,0,16,0)'); g.addColorStop(0.45,`rgba(14,2,22,${0.5*a})`); g.addColorStop(1,'rgba(10,0,16,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(u.x,u.y,R*1.55,0,Math.PI*2); ctx.fill();
    // cuộn khói xoáy quanh người: mỗi cuộn đi vòng + bốc lên, to dần rồi mờ
    for(let k=0;k<8;k++){ const ph=((t*0.012+k/8)%1), an=k*0.785+t*0.05*(k%2?1:-1), rr=R*(0.95+0.25*Math.sin(t*0.07+k));
      const x=u.x+Math.cos(an)*rr, y=u.y+Math.sin(an)*rr*0.75-ph*R*1.1, r=R*(0.22+0.3*ph), al=a*0.75*Math.sin(Math.PI*ph);
      const sg=ctx.createRadialGradient(x,y,0,x,y,r); sg.addColorStop(0,`rgba(30,8,44,${al})`); sg.addColorStop(0.6,`rgba(16,4,24,${al*0.6})`); sg.addColorStop(1,'rgba(10,0,16,0)');
      ctx.fillStyle=sg; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }
    // 2 sợi xúc tu khói mảnh quấn xoắn ốc quanh thân
    ctx.lineCap='round';
    for(let k=0;k<2;k++){ ctx.beginPath();
      for(let i=0;i<=16;i++){ const s=i/16, an=t*0.06*(k?1:-1)+k*Math.PI+s*Math.PI*1.6, rr=R*(1.05-0.35*s); const x=u.x+Math.cos(an)*rr, y=u.y+Math.sin(an)*rr*0.8-s*R*0.5; i?ctx.lineTo(x,y):ctx.moveTo(x,y); }
      ctx.strokeStyle=`rgba(40,12,58,${0.55*a})`; ctx.lineWidth=R*0.09; ctx.stroke(); }
  }
  ctx.restore();
}
function _summonBurnTick(){
  for(const _arr of [mewingStatues, capybaraKnives, dogeClones, evilSouls, btcCats, cdvPlants, sjSh]) for(const u of _arr){   // (lính German/Commander + Doge Knight tự đốt trong vòng riêng)
    if(!u || u.dead || !(u.hp>0) || !(u.burn>0)) continue;
    u.burn--; u.burnTickCD=Math.max(0,(u.burnTickCD||0)-1);
    if(u.burnTickCD<=0){ _summonTakeDamage(u, u._burnDmg||20, u._burnSrc||null, false, true, '🔥', null); u.burnTickCD=30; spawnParticles(u.x,u.y,'#ff7043',5,true); } }
}
function _scFireTick(){
  for(let i=scFires.length-1;i>=0;i--){ if(tick-scFires[i].t0>=SC_FIRE_LIFE) scFires.splice(i,1); }
  if(!scFires.length) return;
  const touch=(u,fi)=>Math.hypot(u.x-fi.x,u.y-fi.y) < SC_FIRE_R+(u.size||20)*0.5;
  const burn=(u,fi)=>{ u.burn=SC_BURN_T; u._burnDmg=SC_BURN_TICK; u._burnSrc=fi.owner; };   // chạm lại → đặt lại đủ 3s
  for(const u of fighters){ if(u.dead) continue;
    for(const fi of scFires){ if(u.team!==fi.team && touch(u,fi)){ burn(u,fi); break; } } }
  for(const _arr of _hpSummonArrays()) for(const u of _arr){ if(!u || u.dead || !(u.hp>0)) continue;   // 🔥 quân triệu hồi giẫm lửa cũng cháy như meme thường
    for(const fi of scFires){ if(u.team!==fi.team && touch(u,fi)){ burn(u,fi); break; } } }
}
// 🔥 VFX vệt drift = THẢM ĐỐM THAN HỒNG: vệt cháy xém mờ dưới đất, trên rải dày những đốm than đỏ-cam-vàng lập loè
// (mỗi đốm nhịp riêng), lâu lâu NỔ TÍ TÁCH bắn tia lửa nhỏ vọt lên rồi rơi tắt. Gần hết hạn thì than nguội dần, đỏ sậm rồi tắt.
let _scDotSpr=null, scEmbers=[];
function _scDotSprites(){
  if(_scDotSpr) return _scDotSpr;
  _scDotSpr=[[255,70,20],[255,130,30],[255,200,80],[255,245,190]].map(([r,g,b])=>{
    const c=document.createElement('canvas'); c.width=c.height=32; const x=c.getContext('2d'), gr=x.createRadialGradient(16,16,0,16,16,16);
    gr.addColorStop(0,`rgba(255,255,235,1)`); gr.addColorStop(0.16,`rgba(${r},${g},${b},1)`); gr.addColorStop(0.32,`rgba(${r},${Math.round(g*0.7)},${b>>1},0.55)`); gr.addColorStop(0.6,`rgba(${r},${g>>2},0,0.12)`); gr.addColorStop(1,`rgba(${r},0,0,0)`);
    x.fillStyle=gr; x.fillRect(0,0,32,32); return c; });
  return _scDotSpr;
}
function _scDrawFires(){
  if(!scFires.length && !scEmbers.length) return;
  const R=SC_FIRE_R, spr=_scDotSprites();
  const life=fi=>{ const age=(tick-fi.t0)/SC_FIRE_LIFE; return {age, a:Math.max(0,1-age)*(age<0.05?age/0.05:1)}; };
  ctx.save();
  // 1) mỗi đường cua (chuỗi điểm liền nhau) vẽ thành 1 NÉT LIỀN — không chồng từng đoạn → không lộ vòng tròn chuỗi hạt
  const runs=[]; let cur=null;
  for(let i=0;i<scFires.length;i++){ const q=scFires[i], p=scFires[i-1];
    if(!cur || p.did!==q.did || Math.hypot(q.x-p.x,q.y-p.y)>R*3){ cur=[]; runs.push(cur); }
    cur.push(q); }
  ctx.lineCap='round'; ctx.lineJoin='round';
  const stroke=(run)=>{ ctx.beginPath(); ctx.moveTo(run[0].x,run[0].y); for(let k=1;k<run.length;k++) ctx.lineTo(run[k].x,run[k].y); ctx.stroke(); };
  for(const run of runs){ if(run.length<2) continue; const {age,a}=life(run[run.length>>1]), hot=Math.max(0,1-age*0.9);
    ctx.globalCompositeOperation='source-over'; ctx.strokeStyle=`rgba(30,10,4,${0.30*Math.min(1,a*1.6)})`; ctx.lineWidth=R*1.6; stroke(run);            // cháy xém
    ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=`rgba(190,${30+Math.round(40*hot)},0,${0.30*a*(0.4+0.6*hot)})`; ctx.lineWidth=R*1.15; stroke(run); }   // than đỏ âm ỉ
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<scFires.length;i++){ const fi=scFires[i], {age,a}=life(fi); if(a<=0) continue;
    // ánh hồng ấm hắt lên sàn (cách 2 điểm 1 lần cho nhẹ)
    if(i%3===0){ const r=R*2.2; ctx.globalAlpha=0.16*a; ctx.drawImage(spr[1],fi.x-r,fi.y-r,r*2,r*2); }
    // đốm than: vị trí ngẫu nhiên CỐ ĐỊNH theo từng điểm, mỗi đốm lập loè nhịp riêng; nguội dần → chỉ còn đốm đỏ
    if(!fi.d){ fi.d=[]; for(let k=0;k<12;k++){ const rr=Math.sqrt(Math.random())*R*1.05, an=Math.random()*Math.PI*2;
      fi.d.push({x:Math.cos(an)*rr, y:Math.sin(an)*rr*0.75, s:0.3+Math.random()*0.7, ph:Math.random()*6.28, sp:0.12+Math.random()*0.25, c:Math.random()}); } }
    const hot=Math.max(0,1-age*0.9);
    for(const d of fi.d){
      const tw=0.55+0.45*Math.sin(tick*d.sp+d.ph), al=a*tw;
      const ci=Math.min(3,Math.floor((0.35+d.c*0.65)*4*hot + (tw>0.9?1:0)*hot)), sz=R*0.42*d.s*(0.75+0.4*tw);
      ctx.globalAlpha=Math.min(1,al*1.25); ctx.drawImage(spr[ci],fi.x+d.x-sz,fi.y+d.y-sz,sz*2,sz*2); }
    // 💥 nổ tí tách: thi thoảng 1 đốm bắn tia lửa vọt lên
    if(Math.random()<0.05*a*hot+0.006){ const d=fi.d[(Math.random()*fi.d.length)|0];
      const n=1+(Math.random()<0.35?2:0);
      for(let k=0;k<n;k++) scEmbers.push({x:fi.x+d.x,y:fi.y+d.y,vx:(Math.random()-0.5)*1.6,vy:-1.4-Math.random()*1.8,t:0,T:16+Math.floor(Math.random()*16)}); }
  }
  // 2) tia lửa: vọt lên, bị kéo rơi xuống, vệt ngắn sáng rồi tắt
  ctx.globalAlpha=1; ctx.lineCap='round';
  for(let i=scEmbers.length-1;i>=0;i--){ const e=scEmbers[i]; e.t++; if(e.t>=e.T){ scEmbers.splice(i,1); continue; }
    const px=e.x, py=e.y; e.x+=e.vx; e.y+=e.vy; e.vy+=0.09; e.vx*=0.98;
    const u=e.t/e.T, al=(1-u)*(0.75+0.25*Math.sin(e.t*1.3));
    ctx.strokeStyle=`rgba(255,${215-Math.round(u*110)},${110-Math.round(u*80)},${al})`; ctx.lineWidth=1.1+0.9*(1-u);
    ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(e.x,e.y); ctx.stroke(); }
  ctx.restore();
}
