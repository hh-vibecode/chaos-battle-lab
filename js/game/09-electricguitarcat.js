// ==================== 🎸⚡ SÓNG ĐÀN ĐIỆN (Electric Guitar Cat) ====================
// Tia đàn = 3 VẦNG SÓNG ÂM hình lưỡi liềm thon nhọn lồng nhau (nhạt dần về sau, phập phồng lệch pha) + vệt tốc độ mảnh
// + đốm lấp lánh nhỏ rơi lại; màu theo nốt. Trúng địch: loé nhẹ + vòng sóng mảnh + sao nhỏ loé nhanh + tia lửa vệt ngắn.
// Vẽ bằng nét cộng sáng ('lighter') thay cho shadowBlur — nhẹ cho canvas.
let egHitFx=[];
function _egStar(x,y,r,a){ ctx.beginPath(); for(let i=0;i<8;i++){ const rr=i%2?r*0.28:r, an=a+i*Math.PI/4; ctx.lineTo(x+Math.cos(an)*rr, y+Math.sin(an)*rr); } ctx.closePath(); ctx.fill(); }
// lưỡi liềm sóng âm: mép ngoài là cung tròn bán kính R, dày nhất ở giữa (th) và THON NHỌN về 2 đầu
function _egCres(cx,R,span,th){ const n=20; ctx.beginPath();
  for(let i=0;i<=n;i++){ const a=-span+2*span*i/n; ctx.lineTo(cx+Math.cos(a)*R, Math.sin(a)*R); }
  for(let i=n;i>=0;i--){ const a=-span+2*span*i/n, w=th*Math.cos(a/span*Math.PI/2); ctx.lineTo(cx+Math.cos(a)*(R-w), Math.sin(a)*(R-w)); }
  ctx.closePath(); ctx.fill(); }
function _egDrawWave(p){
  p.waveT=(p.waveT||0)+1; const t=p.waveT, col=p.waveColor||'#4dd0e1', S=p.size, a=Math.atan2(p.vy,p.vx), ca=Math.cos(a), sa=Math.sin(a);
  if(!p._egSp) p._egSp=[];   // ✨ đốm lấp lánh nhỏ rơi lại phía sau
  if(t%3===0){ const bx=-S*(0.5+Math.random()*0.7), side=(Math.random()-0.5)*S*0.9;
    p._egSp.push({x:p.x+ca*bx-sa*side, y:p.y+sa*bx+ca*side, l:16, r:S*(0.05+Math.random()*0.04), rot:Math.random()*3}); }
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let i=p._egSp.length-1;i>=0;i--){ const q=p._egSp[i]; if(--q.l<=0){ p._egSp.splice(i,1); continue; }
    ctx.globalAlpha=q.l/16*0.9; ctx.fillStyle=i%2?col:'#ffffff'; _egStar(q.x,q.y,q.r,q.rot); }
  ctx.translate(p.x,p.y); ctx.rotate(a); ctx.lineCap='round';
  const hx=S*0.3;
  // vệt tốc độ mảnh phía sau
  for(const [y,L] of [[-S*0.32,S*1.0],[0,S*1.35],[S*0.32,S*0.9]]){
    const g=ctx.createLinearGradient(hx-S*0.5-L,0,hx-S*0.45,0); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,col);
    ctx.globalAlpha=0.55; ctx.strokeStyle=g; ctx.lineWidth=S*0.045; ctx.beginPath(); ctx.moveTo(hx-S*0.5-L,y); ctx.lineTo(hx-S*0.45,y); ctx.stroke(); }
  // 3 vầng sóng âm lồng nhau, nhạt dần về sau, phập phồng lệch pha
  const W3=[[0,1,0.24,1],[S*0.36,0.8,0.18,0.6],[S*0.68,0.62,0.13,0.35]];
  for(let k=W3.length-1;k>=0;k--){ const [back,rk,tk,al]=W3[k], R=S*0.82*rk*(1+0.05*Math.sin(t*0.5-k*1.2)), cx=hx-back-R, sp=0.95;
    ctx.globalAlpha=al*0.35; ctx.fillStyle=col; _egCres(cx-S*0.05,R+S*0.1,sp*1.05,S*tk*1.9);   // quầng
    const g=ctx.createLinearGradient(cx+R-S*tk,0,cx+R,0); g.addColorStop(0,col); g.addColorStop(1,'#ffffff');
    ctx.globalAlpha=al; ctx.fillStyle=g; _egCres(cx,R,sp,S*tk); }
  ctx.restore();
}
const EG_FIRE_HP=0.3;   // 🎸🔥 còn ≤30% máu → đàn bốc cháy, sóng đàn đốt địch
function _egOnFire(f){ return !!f && !f.dead && f.type==='electricguitarcat' && f.hp<=f.maxHp*EG_FIRE_HP; }
function _egBurn(p,u){ if(!_egOnFire(p.owner) || !u || u.dead) return;   // 10 dame mỗi nhịp 0.5s = 20 dame/s, 3s — trúng lại thì đặt lại đủ 3s
  u.burn=Math.max(u.burn||0,180); u._burnDmg=10; u._burnSrc=p.owner; }
const _egH=n=>{ const v=Math.sin(n*127.1)*43758.5453; return v-Math.floor(v); };   // băm theo số — hiệu ứng KHÔNG dùng Math.random (video phải khớp lúc chạy thử)
// 🎼 độ to của bài đang chơi (0–1): đọc phổ máy dò nhịp đã lấy sẵn, không gọi analyser lần 2
function _musicLv(f){ const b=f&&f._pianoBuf; if(!b||!b.length) return 0.5; let s=0; const n=Math.min(70,b.length); for(let i=4;i<n;i++) s+=b[i]; return Math.min(1,s/(n-4)/170); }
// lực 1 nhịp so với mức nền của bài (0 nhẹ · 0.5 thường · 1 mạnh) — so với nền nên bài to hay nhỏ đều có nhịp mạnh/nhẹ
function _musicK(f){ const b=f&&f._pianoBuf; if(!b||!b.length) return 0.5; let L=0; const n=Math.min(70,b.length); for(let i=4;i<n;i++) L+=b[i]; L/=(n-4)*255;   // không chặn trần như _musicLv: bài guitar rất to, chặn trần là mọi nhịp bằng nhau
  const a=f._muAvg=(f._muAvg===undefined?L:f._muAvg*0.85+L*0.15); return Math.max(0,Math.min(1,0.5+(L-a)*6)); }
// cắt 1 ô canvas quanh (x,y) → fn(ô cắt, tâm x, tâm y, hệ số phóng) trả canvas đã xử lý → dán lại, mép mờ dần
function _fxCrop(x,y,R,fn){ if(!window.VfxGL) return; const cv=ctx.canvas, T=ctx.getTransform(), sc=Math.hypot(T.a,T.b)||1, p=T.transformPoint(new DOMPoint(x,y)), RR=Math.round(R*sc);
  const x0=Math.max(0,Math.round(p.x-RR)), y0=Math.max(0,Math.round(p.y-RR)), w=Math.min(cv.width-x0,RR*2), h=Math.min(cv.height-y0,RR*2); if(w<8||h<8) return;
  const c=_fxCrop.tmp||(_fxCrop.tmp=document.createElement('canvas')); c.width=w; c.height=h; const g=c.getContext('2d'); g.drawImage(cv,x0,y0,w,h,0,0,w,h);
  const o=fn(c,p.x-x0,p.y-y0,sc); if(!o) return; g.clearRect(0,0,w,h); g.drawImage(o,0,0);
  const gr=g.createRadialGradient(p.x-x0,p.y-y0,RR*0.6,p.x-x0,p.y-y0,RR); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.globalCompositeOperation='destination-in'; g.fillStyle=gr; g.fillRect(0,0,w,h); g.globalCompositeOperation='source-over';
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(c,x0,y0); ctx.restore(); }
// 🎸 1 loop cố định 11 ảnh: 4 ảnh cũ đan xen 7 ảnh mới, mỗi nốt sang 1 ảnh cho nhịp đều (anh chốt, không chọn ngẫu nhiên, không theo cao trào).
const EG_LOOP=['EG_O3','EG_CALM','EG_PEEK','EG_O1','EG_BANG','EG_SKY','EG_O2','EG_BACK','EG_KNEEL','EG_O4','EG_FIST'];
// cả 11 ảnh (EG_O1–4 = 4 ảnh cũ dựng lại): cùng 1 ô vuông 980px, cùng chiều dài cây đàn, cùng mức chân → đổi qua lại không nhảy cỡ, không nhảy vị trí
const EG_POSES={}; for(const n of EG_LOOP){ const im=new Image(); im._noMask=true; im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.src=`assets/img/electricguitarcat/${n}.webp`; EG_POSES[n]=im; }
const _egIsPose=img=>{ for(const n in EG_POSES) if(EG_POSES[n]===img) return true; return false; };
function _egLoopImgs(i){ const L=EG_LOOP.map(k=>EG_POSES[k]).filter(im=>im.naturalWidth); return L.length ? L : [skill1AvatarImgs[i],skill2AvatarImgs[i],skill3AvatarImgs[i],attackAvatarImgs[i]].filter(Boolean); }
function _egHit(p,x,y,sz){
  const col=p.waveColor||'#4dd0e1', sp=[];
  for(let i=0;i<6;i++){ const a=i/6*Math.PI*2+Math.random()*0.6, v=sz*(0.07+Math.random()*0.04); sp.push({x:0,y:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v}); }
  egHitFx.push({x,y,sz,col,t:0,T:16,sp,rot:Math.random()});
}
function _egDrawHits(){
  if(!egHitFx.length) return;
  ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
  for(let i=egHitFx.length-1;i>=0;i--){ const q=egHitFx[i]; q.t++; const u=q.t/q.T; if(u>=1){ egHitFx.splice(i,1); continue; }
    const e=1-Math.pow(1-u,2.5);
    if(q.t<5){ const fr=q.sz*0.55, g=ctx.createRadialGradient(q.x,q.y,0,q.x,q.y,fr);   // loé nhẹ
      g.addColorStop(0,'rgba(255,255,255,0.8)'); g.addColorStop(0.5,q.col); g.addColorStop(1,'rgba(0,0,0,0)');
      ctx.globalAlpha=(1-q.t/5)*0.55; ctx.fillStyle=g; ctx.beginPath(); ctx.arc(q.x,q.y,fr,0,Math.PI*2); ctx.fill(); }
    ctx.globalAlpha=0.85*(1-u); ctx.strokeStyle=q.col; ctx.lineWidth=q.sz*0.07*(1-u)+0.5; ctx.beginPath(); ctx.arc(q.x,q.y,q.sz*(0.4+e*0.95),0,Math.PI*2); ctx.stroke();   // vòng sóng mảnh
    if(q.t>2){ const u2=(q.t-2)/(q.T-2), e2=1-Math.pow(1-u2,2.5);
      ctx.globalAlpha=0.6*(1-u2); ctx.strokeStyle='#ffffff'; ctx.lineWidth=q.sz*0.03*(1-u2)+0.4; ctx.beginPath(); ctx.arc(q.x,q.y,q.sz*(0.3+e2*0.7),0,Math.PI*2); ctx.stroke(); }
    if(q.t<8){ const k=Math.sin(Math.PI*q.t/8); ctx.globalAlpha=0.45; ctx.fillStyle=q.col; _egStar(q.x,q.y,q.sz*0.42*k,q.rot); ctx.globalAlpha=0.95; ctx.fillStyle='#ffffff'; _egStar(q.x,q.y,q.sz*0.3*k,q.rot); }   // ✦ sao nhỏ loé nhanh
    ctx.strokeStyle=q.col; ctx.lineWidth=q.sz*0.045+0.4;
    for(const s of q.sp){ const px=s.x, py=s.y; s.x+=s.vx; s.y+=s.vy; s.vx*=0.88; s.vy*=0.88;   // tia lửa = vệt ngắn theo hướng bay
      ctx.globalAlpha=1-u; ctx.beginPath(); ctx.moveTo(q.x+px-s.vx*1.5,q.y+py-s.vy*1.5); ctx.lineTo(q.x+s.x,q.y+s.y); ctx.stroke(); }
  }
  ctx.restore();
}
function _spawnMusicNoteFx(x,y,size){
  const _sz=size||40;
  const _baseAng=Math.random()*Math.PI*2;   // xoay ngẫu nhiên cả cụm mỗi lần cho đỡ lặp y hệt
  const _pick=()=>MUSIC_FX_COLORS[Math.floor(Math.random()*MUSIC_FX_COLORS.length)];

  const notes=[];
  const _nCount=3;
  for(let i=0;i<_nCount;i++){
    notes.push({
      ang: _baseAng+(i/_nCount)*Math.PI*2+(Math.random()-0.5)*0.5,
      dist: _sz*0.95+Math.random()*_sz*0.3,
      color: _pick(), rot:(Math.random()-0.5)*1.2, size:10+Math.random()*4,
    });
  }
  const dots=[];
  const _dCount=5;
  for(let i=0;i<_dCount;i++){
    dots.push({
      ang: _baseAng+(i/_dCount)*Math.PI*2+(Math.random()-0.5)*0.4,
      dist: _sz*0.8+Math.random()*_sz*0.3,
      color: _pick(), r:1.8+Math.random()*1.4,
    });
  }
  const sticks=[];
  const _sCount=4;
  for(let i=0;i<_sCount;i++){
    sticks.push({
      ang: _baseAng+(i/_sCount)*Math.PI*2+Math.PI/_sCount+(Math.random()-0.5)*0.4,
      dist: _sz*0.75+Math.random()*_sz*0.25,
      len: 7+Math.random()*5,
      color: _pick(),
    });
  }
  musicNoteFx.push({x,y,life:26,maxLife:26,notes,dots,sticks});
}
// ☭ STALIN CAT — búa chạm liềm KHÔNG gây dame nữa: nó MỞ RA DOMAIN phủ kín sân, kéo dài TỚI HẾT TRẬN.
// Trong domain: cả sân sáng lấp lánh, mọi địch (meme lẫn triệu hồi) cháy liên tục 20 HP/s, Stalin thu búa
// nhanh hơn 2s, lưỡi liềm xoay nhanh hơn 50%. Chủ vẫn được hồi 100 HP ngay lúc mở. Xem _slDomainTick().
const SL_DOMAIN_FADE = 30; // 0.5s sáng lên dần lúc vừa mở (domain KHÔNG có thời hạn — xem _slDomainTick)
// ☭ nhạc lúc búa chạm liềm: bật ngay lúc CHẠM (đầu 2s nạp sáng), LẶP cho tới khi hết trận hoặc thoát ra menu
// (dừng trong stopAllBattleMusic như mọi nhạc nền khác — xem quy ước "mọi âm thanh phải tắt sạch khi ra menu").
let _slDomainMusic = null;
let _slGlare = 0;   // ☭ cường độ chói lúc nạp sáng (0-1) — dùng để kéo cả nền NGOÀI canvas sáng theo (xem _camPageFlash)
function _slStartDomainMusic(){
  if(_slDomainMusic) return;                       // đã đang phát thì thôi, không chồng tiếng
  try{
    const a = AUDIO_SAMPLES['stalin_domain'];      // 🇷🇺 hardbass Nga — nhạc riêng của domain
    if(!a) return;
    _slDomainMusic = a.cloneNode();
    _slDomainMusic.loop = true;
    _slDomainMusic.volume = 0.85;
    _registerBgMusic(_slDomainMusic, 0.85);
    _mixRoute(_slDomainMusic);
    _slDomainMusic.play().catch(()=>{});
  }catch(e){ _slDomainMusic=null; }
}
function _slExplode(owner, x, y){
  stalinBlasts.push({x,y,life:22,maxLife:22});
  addShake(10,16);
  playSample('stalin_hammer_hit',1.0);   // ☭ tiếng búa nện (thay tiếng sét)
  spawnParticles(x,y,'#ffd700',16,false,true);
  spawnParticles(x,y,'#ff1744',10,false,true);
  if(owner && !owner.dead){
    owner.hp=Math.min(owner.maxHp,owner.hp+100);
    owner._slDomainT=Math.max(owner._slDomainT||0, 1);   // >0 = domain đang mở; giá trị là SỐ TICK ĐÃ MỞ
  }
}
// ☭ nhịp domain: chạy mỗi tick cho Stalin (gọi từ _slHammerTick, KHÔNG phụ thuộc choáng — domain đã mở rồi
// thì choáng chủ nhân cũng không tắt được nó). Lửa được LÀM MỚI mỗi nhịp nên cháy liên tục suốt domain,
// hết domain là lửa tự tắt theo cơ chế burn chung thay vì cháy dai thêm.
// ☭ búa nằm dưới đất bao lâu thì tự hút về: thường 3s, đang mở domain thì NHANH HƠN 2s (còn 1s)
function _slDropWait(f){ return (f && f._slDomainT>0) ? 60 : 180; }
function _slDomainTick(f){
  if(!(f._slDomainT>0)) return;
  f._slDomainT++;   // đếm LÊN, không có hạn: domain kéo dài tới khi hết trận (fighters bị dựng lại là tự mất)
  const _mark=(u)=>{ u.burn=Math.max(u.burn||0,40); u._burnDmg=10; u._burnSrc=f; }; // 10 dame / nhịp 0.5s = 20 HP/s
  for(const e of fighters){ if(e.team!==f.team && !e.dead) _mark(e); }
  for(const _arr of _hpSummonArrays()){
    for(const s of _arr){ if(s.team!==f.team && !s.dead && s.hp>0) _mark(s); }
  }
}
// ☭ có Stalin nào đang mở domain không (dùng cho phần vẽ sân lấp lánh + tốc xoay của liềm)
function _slDomainOwner(){
  for(const f of fighters){ if(f.type==='stalincat' && !f.dead && !f._mwErased && f._slDomainT>0) return f; }
  return null;
}
// ☭ STALIN CAT — vòng đời BÚA (búa không nảy như liềm nữa, đây là quản lý trạng thái riêng):
// 'held' (trong tay, không cần tick) → quăng → 'flying' (bay thẳng về phía địch lúc quăng, xem doAbility()) →
// trúng ai/va tường → 'dropped' (rơi tại chỗ, đếm ngược 3s) → Stalin tự đi nhặt (xem moveLogic()) HOẶC liềm
// chạm vào (xem vòng cập nhật apples, gọi _slExplode() luôn) → 'held'. Hết 3s chưa ai nhặt → 'returning'
// (tự bay ngược về chủ kiểu Mjolnir) → chạm chủ → 'held'. Gọi mỗi tick, KHÔNG phụ thuộc choáng (giống _cvSaberFlightTick).
function _slHammerTick(f){
  if(f.type!=='stalincat' || f.dead) return;
  _slDomainTick(f);
  // ⏱️ liềm vào sân trễ 1s và bay VÀO TỪ MỘT GÓC XA, không đẻ ngay dưới chân Stalin (đẻ tại chỗ thì nó chạm
  // luôn quả búa vừa quăng → nổ chiêu kết hợp ngay giây đầu trận).
  if(f._slSickleT>0){
    f._slSickleT--;
    if(f._slSickleT<=0){
      const _cn=Math.floor(Math.random()*4);
      const _cx=(_cn%2===0)?30:W-30, _cy=(_cn<2)?30:H-30;
      const _cAng=Math.atan2(H/2-_cy, W/2-_cx)+(Math.random()-0.5)*0.5;
      const _slSpd=(3+Math.random()*2)*1.15;
      apples.push({ x:_cx, y:_cy, vx:Math.cos(_cAng)*_slSpd, vy:Math.sin(_cAng)*_slSpd,
        size:37.5, team:f.team, dmg:40, owner:f, rot:0, _hitCDs:{}, _stalinSickle:true });
      spawnParticles(_cx,_cy,'#c62828',8);
    }
  }
  if(f._slHammerState==='flying'){
    f._slHammerX+=f._slHammerVX; f._slHammerY+=f._slHammerVY;
    f._slHammerRot=Math.atan2(f._slHammerVY,f._slHammerVX);
    if(f._slHammerX<10||f._slHammerX>W-10||f._slHammerY<10||f._slHammerY>H-10){
      f._slHammerX=Math.max(10,Math.min(W-10,f._slHammerX));
      f._slHammerY=Math.max(10,Math.min(H-10,f._slHammerY));
      f._slHammerState='dropped'; f._slHammerDropT=_slDropWait(f); f._slHammerRefl=null; // 3s (đang mở domain thì còn 1s)
      return;
    }
    // ⚔️ búa bị Samurai Cheems gạt bật → bay ngược về đập chính Stalin (dame tính cho Cheems), không trúng ai khác
    if(f._slHammerRefl){ const sm=f._slHammerRefl;
      if(Math.hypot(f.x-f._slHammerX,f.y-f._slHammerY)<f.size+18){
        f.takeDamage(100, sm.dead?{team:sm.team,x:f._slHammerX,y:f._slHammerY}:sm); playSample('stalin_hammer_hit',0.9);
        spawnParticles(f._slHammerX,f._slHammerY,'#8d6e63',8); addShake(5,8);
        f._slHammerRefl=null; f._slHammerState='dropped'; f._slHammerDropT=_slDropWait(f); }
      return;
    }
    for(const en of fighters){
      if(en.team===f.team||en.dead) continue;
      if(Math.hypot(en.x-f._slHammerX,en.y-f._slHammerY)<en.size+18){
        if(_smCanParry(en)){ const sp=Math.hypot(f._slHammerVX,f._slHammerVY)*1.15, b=_smAimBack(en,f,f._slHammerX,f._slHammerY,sp);
          f._slHammerVX=b.vx; f._slHammerVY=b.vy; f._slHammerRefl=en; _smParryFx(en,f._slHammerX,f._slHammerY); return; }
        en.takeDamage(100, f);
        { const _slHitV=getLibVfxImg('chidori'); if(_slHitV) playVFX(_slHitV, en.x, en.y, Math.atan2(en.y-f._slHammerY,en.x-f._slHammerX), en.size*3.6, null, {durFrames:20, follow:en}); }
        playSample('stalin_hammer_hit',0.9);
        { const _kAng=Math.atan2(en.y-f._slHammerY, en.x-f._slHammerX); // đẩy lùi theo hướng búa bay tới
          en.vx=Math.cos(_kAng)*14; en.vy=Math.sin(_kAng)*14; }
        if(Math.random()<0.10 && en.stun<=0){ en.stun=60; playSound('stun'); }
        spawnParticles(f._slHammerX,f._slHammerY,'#8d6e63',8);
        addShake(5,8);
        f._slHammerState='dropped'; f._slHammerDropT=_slDropWait(f);
        return;
      }
    }
    for(const _arr of _hpSummonArrays()){
      for(const s of _arr){
        if(s.team===f.team||s.dead||s.hp<=0) continue;
        if(Math.hypot(s.x-f._slHammerX,s.y-f._slHammerY)<s.size+18){
          s.takeDamage(100, f);
          { const _slHitV2=getLibVfxImg('chidori'); if(_slHitV2) playVFX(_slHitV2, s.x, s.y, Math.atan2(s.y-f._slHammerY,s.x-f._slHammerX), s.size*3.6, null, {durFrames:20, follow:s}); }
          playSample('stalin_hammer_hit',0.9);
          { const _kAng2=Math.atan2(s.y-f._slHammerY, s.x-f._slHammerX); // đẩy lùi theo hướng búa bay tới
            s.vx=Math.cos(_kAng2)*14; s.vy=Math.sin(_kAng2)*14; }
          if(Math.random()<0.10 && s.stun<=0){ s.stun=60; playSound('stun'); }
          spawnParticles(f._slHammerX,f._slHammerY,'#8d6e63',8);
          addShake(5,8);
          f._slHammerState='dropped'; f._slHammerDropT=_slDropWait(f);
          return;
        }
      }
    }
  } else if(f._slHammerState==='dropped'){
    f._slHammerDropT=Math.max(0,(f._slHammerDropT||0)-1);
    if(Math.hypot(f.x-f._slHammerX,f.y-f._slHammerY)<f.size+14){
      f._slHammerState='held';
      spawnParticles(f.x,f.y,'#8d6e63',6);
      return;
    }
    if(f._slHammerDropT<=0){
      f._slHammerState='returning'; f._slHammerReturnT=42; // 0.7s (42 tick) tự hút ngược về tay kiểu Mjolnir
      playSample('stalin_hammer_return',0.85);
    }
  } else if(f._slHammerState==='returning'){
    f._slHammerReturnT=Math.max(0,(f._slHammerReturnT||0)-1);
    const _rdx=f.x-f._slHammerX, _rdy=f.y-f._slHammerY, _rd=Math.hypot(_rdx,_rdy)||1;
    f._slHammerRot=Math.atan2(_rdy,_rdx);
    if(f._slHammerReturnT<=0 || _rd<24){
      f._slHammerState='held'; spawnParticles(f.x,f.y,'#8d6e63',6);
    } else {
      const _rspd=_rd/(f._slHammerReturnT+1); // chia đều quãng đường còn lại cho số tick còn lại → về đúng trong 0.7s kể cả khi Stalin đang di chuyển
      f._slHammerX+=(_rdx/_rd)*_rspd; f._slHammerY+=(_rdy/_rd)*_rspd;
    }
  }
}
// ☭ STALIN CAT — nạp sáng 2s trước khi búa+liềm chạm nhau thực sự nổ (mờ dần → chói), tick RIÊNG từ loop()
// (không phải Fighter.update()) vì lúc này battleFreezeTimer đang đóng băng hết fighters.forEach(update), y hệt lý do _flowerSeqTick() tách khỏi update().
function _slChargeTick(){
  for(let i=stalinCharges.length-1;i>=0;i--){
    const c=stalinCharges[i];
    c.t++;
    if(c.t>=c.max){
      if(c.owner) c.owner._slCharging=false;
      _slExplode(c.owner, c.x, c.y);
      stalinCharges.splice(i,1);
    }
  }
}
function _emojiSprite(ch, px){
  px=px||200;
  const k=ch+'@'+px;
  if(_emojiCache[k]) return _emojiCache[k];
  const c=document.createElement('canvas'); c.width=px; c.height=px;
  const g=c.getContext('2d');
  g.font=Math.round(px*0.9)+'px serif'; g.textAlign='center'; g.textBaseline='middle';
  g.fillText(ch, px/2, px/2);
  _emojiCache[k]=c; return c;
}
// 🌍 emoji TRÒN vẽ ra bị MÉO: _emojiSprite() ở trên vẽ glyph vào ô vuông bằng fillText, mà khung ink thật của
// glyph KHÔNG vuông — đo bằng chính hình tròn đặc ⚫ ra 180×167 (dẹt ~7%) và lệch lên trên 17px. Vẽ nguyên tấm đó
// vào ô vuông thì quả cầu thành méo và lệch tâm. Hàm này cắt đúng khung ink rồi kéo vừa khít ô vuông + căn giữa,
// nên vật thể TRÒN lấy lại đúng hình tròn. Chỉ dùng cho thứ đáng ra phải tròn (quả trái đất của Gary).
const _emojiFitCache={};
// Cắt sát mép glyph rồi phóng cho vừa khung vuông — nhưng GIỮ NGUYÊN TỈ LỆ.
// ⚠️ Bản trước kéo dãn thẳng bbox thành hình vuông → glyph nào không vuông (🌍 có bóng đổ mềm lệch một bên
// làm bbox cao thấp khác nhau) là bị MÓP. Nay: (1) đo bbox theo pixel ĐẶC (alpha>140) để bỏ qua bóng/quầng mờ,
// (2) kéo bbox đó về đúng khung vuông — bù lại đúng phần dẹt sẵn của font, nên hình cầu tròn xoe.
function _emojiSpriteFit(ch, px){
  px=px||200;
  const k=ch+'@fit@'+px;
  if(_emojiFitCache[k]) return _emojiFitCache[k];
  // ⚠️ KHÔNG dùng lại _emojiSprite: nó vẽ glyph cỡ px*0.9 vào đúng ô px×px, mà 🌍 tràn lên quá mép trên →
  // ĐỈNH QUẢ CẦU BỊ CẮT CỤT (đo được: hàng y=0 đã nằm trong lòng cầu). Cắt cụt rồi kéo về vuông thì méo hẳn.
  // Nên tự vẽ lại vào tấm RỘNG GẤP ĐÔI để chắc chắn không chạm mép, rồi mới đo khung ink.
  const P=px*2;
  const pad=document.createElement('canvas'); pad.width=P; pad.height=P;
  const pg=pad.getContext('2d');
  pg.font=Math.round(px*0.9)+'px serif'; pg.textAlign='center'; pg.textBaseline='middle';
  pg.fillText(ch, P/2, P/2);
  const src=pad;
  let x0=P,y0=P,x1=-1,y1=-1;
  try{
    const d=pg.getImageData(0,0,P,P).data;
    for(let y=0;y<P;y++) for(let x=0;x<P;x++){
      if(d[(y*P+x)*4+3]>140){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
    }
  }catch(e){ return _emojiSprite(ch,px); }
  if(x1<0) return _emojiSprite(ch,px);
  // Kéo bbox về ĐÚNG khung vuông. Đo thực tế: font emoji vẽ hình tròn hoàn hảo (⚫) ra 200×186 — tức tự nó
  // đã dẹt sẵn 7%; kéo về vuông chính là TRẢ LẠI hình tròn. Mấu chốt là bbox phải đo theo pixel ĐẶC (alpha>140):
  // đo cả bóng đổ mềm (alpha>20 như bản cũ) thì bbox lệch một bên → kéo xong quả đất bị móp.
  const c=document.createElement('canvas'); c.width=px; c.height=px;
  c.getContext('2d').drawImage(src, x0,y0, x1-x0+1, y1-y0+1, 0,0, px,px);
  _emojiFitCache[k]=c; return c;
}
// emoji tô ĐẶC 1 màu (vd tim đen) — dựng sprite qua source-in 1 LẦN rồi cache, KHÔNG dùng ctx.filter trực tiếp trên fillText
// vì filter áp lên glyph emoji (vốn là bitmap màu, không phải path) hay bị mờ/vỡ nét tuỳ trình duyệt
const _emojiTintCache={};
function _emojiSpriteTinted(ch, px, color){
  const k=ch+'@'+px+'@'+color;
  if(_emojiTintCache[k]) return _emojiTintCache[k];
  const src=_emojiSprite(ch, px);
  const c=document.createElement('canvas'); c.width=px; c.height=px;
  const g=c.getContext('2d');
  g.drawImage(src,0,0);
  g.globalCompositeOperation='source-in';
  g.fillStyle=color; g.fillRect(0,0,px,px);
  _emojiTintCache[k]=c; return c;
}

let fighters=[], projectiles=[], bombs=[], floatTexts=[], particles=[], impactStars=[], airCracks=[], fireBursts=[], emoDmgFx=[];
let mlemSplashFx=[];   // 😋 Mlem Cat: vệt bắn tung toé tím-đen lúc liếm trúng (vẽ thủ công, không phải ảnh nhúng — xem _spawnMlemSplash + vòng vẽ trong loop() chính)
function _spawnMlemSplash(x,y,size){
  // 🎨 mô phỏng ảnh minh hoạ user gửi: 1 lõi tối giữa tâm + vài vệt "móng vuốt" bắn toé ra các hướng ngẫu
  // nhiên + vài chấm nhỏ văng xa hơn. Random hoá NGAY LÚC SINH (góc/độ dài/độ cong) rồi giữ nguyên hình dạng
  // suốt vòng đời, chỉ đổi alpha/độ phình theo thời gian — mỗi lần liếm ra 1 hình khác nhau.
  const _nP=5+((Math.random()*3)|0), _petals=[];
  for(let i=0;i<_nP;i++){
    _petals.push({ ang:Math.random()*Math.PI*2, len:size*(0.7+Math.random()*0.7),
      wid:size*(0.16+Math.random()*0.12), bend:(Math.random()-0.5)*0.9 });
  }
  const _nD=7+((Math.random()*6)|0), _dots=[];
  for(let i=0;i<_nD;i++) _dots.push({ ang:Math.random()*Math.PI*2, dist:size*(0.9+Math.random()*1.1), r:1.5+Math.random()*2.2 });
  mlemSplashFx.push({x,y,size,petals:_petals,dots:_dots,life:22,maxLife:22});
}
let deathShards=[]; // mảnh vỡ khi 1 nhân vật bị kết liễu — thay cho hiệu ứng ma bay lên
// 🧩 Bake ẢNH ĐANG HIỆN của nhân vật ra 1 canvas riêng để cắt thành mảnh vỡ.
// sprite = {img,sx,sy,sw,sh,dw,dh} do draw() ghi lại mỗi frame (xem this._lastSprite) — nhờ vậy mảnh vỡ luôn
// là ĐÚNG hình đang hiện lúc chết (dạng rage, khung GIF đang chạy, ảnh đánh...), không phải avatar mặc định.
const _SHARD_GRID=6;   // cắt 6×6 = 36 ô; ô rỗng (nền trong suốt quanh sticker) bị bỏ nên thực tế còn ~20-26 mảnh
function _buildShardSheet(sp){
  if(!sp || !sp.img) return null;
  try{
    const dw=Math.max(12,Math.round(sp.dw)), dh=Math.max(12,Math.round(sp.dh));
    const cv=document.createElement('canvas'); cv.width=dw; cv.height=dh;
    const c=cv.getContext('2d');
    c.drawImage(_stickerMask(sp.img), sp.sx,sp.sy,sp.sw,sp.sh, 0,0, dw,dh);
    try{ cv._a=c.getImageData(0,0,dw,dh).data; }catch(_e){ cv._a=null; } // đọc alpha 1 lần/cái chết để bỏ ô rỗng
    return cv;
  }catch(_e){ return null; }
}
// ô này có đủ hình để thành 1 mảnh vỡ không? (quét thưa cho nhẹ)
function _shardCellHasInk(cv,cx,cy,cw,ch){
  if(!cv._a) return true; // không đọc được pixel (ảnh tainted...) → cứ cho vỡ hết, thà thừa còn hơn mất mảnh
  let ink=0,tot=0;
  for(let y=cy;y<cy+ch;y+=3) for(let x=cx;x<cx+cw;x+=3){
    tot++; if(cv._a[((y*cv.width)+x)*4+3]>40) ink++;
  }
  return tot>0 && ink/tot>0.12;
}
// 🍫 MEWING CAT THUA = ĐỨT LÀM ĐÔI (meme "Kitkat Gojo"): vệt chém loé ngang eo → nửa trên trượt theo đường cắt rồi đổ
//    xuống nằm cạnh (2 nửa tách hẳn nhau), nửa dưới lắc lư rồi khựng lại · máu bắn nhẹ ở vết cắt · nằm 3s rồi mỗi nửa vỡ mảnh.
//    Các meme khác vẫn vỡ mảnh như cũ (xem _fighterDeathFx).
let mwKitkat=[];
function _fighterDeathFx(f){
  if(f._elTorn) return;   // 🩸 Evil Larry xé đôi: 2 nửa do _elXeDraw vẽ, không vỡ mảnh
  if(f._jyCut && f._lastSprite && f._lastSprite.img && (f._lastSprite.img.naturalWidth||f._lastSprite.img.width) && typeof _jyHalvesStart==='function'){ _jyHalvesStart(f,f._lastSprite); return; }   // ⚔️ Joninn chém đôi
  if(f._fellAway) return;   // 🕳️ rơi xuống lỗ (Cat God) / rơi vào vũ trụ (Cat.exe): đã nhỏ dần tới mất hút → biến mất êm, KHÔNG vỡ mảnh (anh 26/11)
  const L=f._lastSprite;
  if(_FR_LOOK.has(f.type) && L && L.img && (L.img.naturalWidth||L.img.width)){ _frShatter(f,L); return; }   // 🐈‍⬛ Friend: vỡ thành mảnh to nằm lại trên sàn
  if(f.type==='mewingcat' && L && L.img && (L.img.naturalWidth||L.img.width)){ _mwKitKat(f,L); return; }
  if(_sxAshKill(f)){ _sxAshSpawn(f,L); return; }   // 💀 thua Sans: cháy thành tro
  if(f._smnOwner && _smnDust(f.x,f.y,L,f._smnOwner,f.size)) return;   // 📖 quân của Summoner Cat: hoá vụn hút về sách
  _spawnDeathShards(f._mk&&f._mk.hx!=null?f._mk.hx:f.x,f._mk&&f._mk.hx!=null?f._mk.hy:f.y,f.size,f.color,L);
}
