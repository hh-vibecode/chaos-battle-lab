// ===== 😾⛓️ ANGRY CAT — MÓC XÍCH KIỂU SCORPION (17/11/2026, anh thiết kế) — khối AC_* / _ac* =====
// Bám cạnh sân trái HOẶC phải (bức gần nhất), tay vươn bám tường, tay kia giơ. Mỗi lần chạm tường + hết hồi chiêu → phóng mũi lao + xích
// về phía địch kèm "GET OVER HERE!" → trúng thì kéo về, nắm bằng tay còn lại, NỆN vào tường 3 lần (50 × hệ số tức mỗi lần) rồi hất văng.
// TỨC GIẬN: bị đánh +5, mỗi giây −1, tối đa 100 = +100% dame. Hào quang + VFX cú nện mạnh dần theo tức / dame (mặt giữ nguyên ảnh gốc).
const AC_ANGER_MAX=100, AC_ANGER_HIT=5, AC_DECAY_S=1, AC_SLAM_DMG=50, AC_SLAMS=3, AC_SLAM_T=20, AC_HOOK_SPD=17, AC_PULL_SPD=15, AC_CD_S=4, AC_MISS_CD_S=4;   // hồi chiêu 4s cả lúc trúng lẫn trượt (anh dặn 17/11: 3s rồi tăng lên 4s, tránh spam)
const AC_PAW=[0.07,0.39];   // tay GIƠ trong ảnh (chưa lật) — phóng móc + nắm địch · tay bám cột ở phía bên kia (cạnh tường)
const _acImg=src=>{ const im=new Image(); im._noMask=true; im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.src=src; return im; };
const AC_IMG={ CALM:_acImg('assets/img/angrycat/AC_CALM.webp'), GRIP:_acImg('assets/img/angrycat/AC_GRIP.webp'),   // GRIP: tay phía tường vươn hẳn ra bám cột (anh dặn 17/11)   // giữ đúng mặt gốc cả trận (anh dặn không thêm biểu cảm)
  KUNAI:_acImg('assets/img/angrycat/AC_KUNAI.webp'), CHAIN:_acImg('assets/img/angrycat/AC_CHAIN.webp') };
let acFx=[];
const _acTps=()=>60*GAME_SPEED*TIME_SCALE;
function _acS(f){ if(!f._ac){ const left=f.x<W/2; f._ac={anger:0,st:'roam',cd:Math.round(0.8*_acTps()),left,hook:null,held:null,n:0,t:0}; } return f._ac; }
function _acMul(f){ return 1+(f._ac?f._ac.anger:0)/AC_ANGER_MAX; }
function _acHalfW(f){ const s=f._lastSprite, dh=s?s.dh:f.size*2; return Math.max(8, dh*(260/420)/2-1); }   // nửa bề ngang dáng GRIP (ảnh 260×420): đầu bàn tay vươn đúng mép ảnh
function _acWallX(f){ const A=_acS(f), hw=_acHalfW(f); return A.left ? hw : W-hw; }   // tâm mèo khi đang bám tường — đúng mức bounceWalls cho phép (tâm cách tường 1 cỡ thân), sát hơn là không bao giờ "chạm" được
function _acFace(f){ return _acS(f).left; }   // ảnh gốc: mặt + cột nằm bên phải → bám tường TRÁI thì lật ngang
// điểm tay giơ (phóng móc / nắm địch) ngoài thế giới
function _acPaw(f){ const s=f._lastSprite, dw=s?s.dw:f.size*1.3, dh=s?s.dh:f.size*2, fl=_acFace(f); return { x:f.x+(fl?-1:1)*(AC_PAW[0]-0.5)*dw, y:f.y+(AC_PAW[1]-0.5)*dh }; }
function _acOnHit(f,isDot){ const A=_acS(f); if(!isDot){ A.anger=Math.min(AC_ANGER_MAX,A.anger+AC_ANGER_HIT); A.flash=8; } }
function _acRelease(f,fling){ const A=f._ac, u=A&&A.held; if(u){ u._acHeld=null; if(fling && !u.dead && u.vx!==undefined){ const d=A.left?1:-1; u.vx=d*11; u.vy=-2; } } if(A){ A.held=null; A.hook=null; } }
// 🚶 đi lại như meme thường (nảy khắp sân); chỉ khi đang bám tường / ra chiêu mới đứng yên (anh 17/11: không dính tường cả trận)
function _acMove(f){ const A=_acS(f); if(A.st!=='roam' || A.grab){ f.vx=0; f.vy=0; return true; }
  if(A.cd>0) return false;   // đang hồi chiêu → đi lại tự do
  const e=_findClosestEnemy(f.team,f.x,f.y); if(!e) return false;
  // hồi chiêu xong → chạy ra tường trái/phải gần nhất (lệch dần theo tầm cao địch) để bám + phóng móc
  const sp=f.topSpeed*_soloMoveMul(), tx=f.x<W/2?0:W, dx=tx-f.x, dy=(e.y-f.y)*0.35, d=Math.hypot(dx,dy)||1;
  f.vx=dx/d*sp; f.vy=dy/d*sp; f.x+=f.vx; f.y+=f.vy; return true; }
function _acClinging(f){ const A=f._ac; return !!A && (A.st!=='roam' || A.grab); }
// 🧱 chạm tường TRÁI/PHẢI lúc hết hồi chiêu (gọi trong bounceWalls) → bám vào, nhịp sau phóng móc
function _acTryGrab(f){ const A=_acS(f); if(A.st!=='roam' || A.grab || A.cd>0 || f.stun>2) return false;
  const L=f.x-f.size<=0, R=f.x+f.size>=W; if(!L && !R) return false;
  if(!_findClosestEnemy(f.team,f.x,f.y)) return false;
  A.left=L; A.grab=true; f.x=_acWallX(f); f.vx=0; f.vy=0; return true; }
// ⛓️ mỗi tick (update): tức giảm, phóng móc → kéo → nện tường 3 lần
function _acTick(f){ const A=_acS(f), T=_acTps();
  A.anger=Math.max(0,A.anger-AC_DECAY_S/T); if(A.flash>0) A.flash--;
  if(f.stun>2 && (A.st!=='roam' || A.grab)){ _acRelease(f,false); A.st='roam'; A.grab=false; A.cd=Math.round(AC_MISS_CD_S*T); }
  if(A.st==='roam'){ if(A.cd>0) A.cd--;
    const e=_findClosestEnemy(f.team,f.x,f.y);
    if(A.grab && !e) A.grab=false;
    if(e && A.grab){ A.grab=false; const P=_acPaw(f), a=Math.atan2(e.y-P.y,e.x-P.x);
      A.hook={x:P.x,y:P.y,vx:Math.cos(a)*AC_HOOK_SPD,vy:Math.sin(a)*AC_HOOK_SPD,a}; A.st='throw';
      playSample('ag_getoverhere',1.0); playSample('ep3_chain',0.7); } return; }
  const P=_acPaw(f), H0=A.hook;
  if(A.st==='throw'){ H0.x+=H0.vx; H0.y+=H0.vy;
    for(const v of [...fighters.filter(o=>o.team!==f.team && !o.dead && !o._raidHide), ..._summonFoes(f.team)]){
      if(Math.hypot(v.x-H0.x,v.y-H0.y)>(v.size||20)+8) continue;
      if(fighters.includes(v) && !_mmCanLaunch(v)){ v.takeDamage(Math.round(AC_SLAM_DMG*_acMul(f)),f); _acHitFx(f,v.x,v.y,AC_SLAM_DMG*_acMul(f)); A.st='retract'; return; }   // con không kéo được: ăn 1 cú, thu xích
      A.held=v; v._acHeld=f; A.st='pull'; playSample('ep3_chain',0.8); return; }
    if(H0.x<-20 || H0.x>W+20 || H0.y<-20 || H0.y>H+20 || Math.hypot(H0.x-P.x,H0.y-P.y)>Math.hypot(W,H)) A.st='retract';
    return; }
  if(A.st==='retract'){ const dx=P.x-H0.x, dy=P.y-H0.y, d=Math.hypot(dx,dy), v=AC_HOOK_SPD*1.4;
    if(d<=v){ A.hook=null; A.st='roam'; A.cd=Math.round(AC_MISS_CD_S*T); } else { H0.x+=dx/d*v; H0.y+=dy/d*v; H0.a=Math.atan2(-dy,-dx); } return; }
  const u=A.held; if(!u || u.dead || (u.hp!==undefined && u.hp<=0)){ _acRelease(f,false); A.st='roam'; A.cd=Math.round(AC_CD_S*T); return; }
  if(A.st==='pull'){ const gx=P.x+(A.left?1:-1)*(u.size||20)*0.55, gy=P.y, dx=gx-H0.x, dy=gy-H0.y, d=Math.hypot(dx,dy);
    if(d<=AC_PULL_SPD){ H0.x=gx; H0.y=gy; A.st='slam'; A.n=0; A.t=0; } else { H0.x+=dx/d*AC_PULL_SPD; H0.y+=dy/d*AC_PULL_SPD; }
    u.x=H0.x; u.y=H0.y; if(u.vx!==undefined){ u.vx=0; u.vy=0; } return; }
  if(A.st==='slam'){ A.t++; const d=A.left?1:-1, k=A.t/AC_SLAM_T, us=(u.size||20);
    // nhấc địch ra phía sân lấy đà → quật vòng qua đầu → NỆN vào tường ngay PHÍA TRÊN con mèo (như mèo bám cột quật vào cột)
    const gx=P.x+d*us*0.55, gy=P.y, wx=A.left?us*0.85:W-us*0.85, wy=Math.max(us*0.7, f.y-(f.size+us)*0.95);
    let tx, ty;
    if(k<0.45){ const q=k/0.45; tx=gx+d*us*0.9*Math.sin(q*Math.PI*0.5); ty=gy+us*0.35*Math.sin(q*Math.PI); }   // lấy đà ra sau
    else { const q=Math.min(1,(k-0.45)/0.3), e2=q*q, ax=gx+d*us*0.9, cx=(ax+wx)/2, cy=Math.min(gy,wy)-us*1.4;   // cung quật qua đầu (bezier) → đập tường
      tx=(1-e2)*(1-e2)*ax+2*(1-e2)*e2*cx+e2*e2*wx; ty=(1-e2)*(1-e2)*gy+2*(1-e2)*e2*cy+e2*e2*wy; }
    u.x=tx; u.y=Math.max(us*0.6,Math.min(H-us*0.6,ty)); if(u.vx!==undefined){ u.vx=0; u.vy=0; } H0.x=u.x; H0.y=u.y;
    if(A.t===Math.round(AC_SLAM_T*0.75)){ const dmg=Math.round(AC_SLAM_DMG*_acMul(f)); u.takeDamage(dmg,f); _acHitFx(f,A.left?2:W-2,u.y,dmg); if(u.dead){ _acRelease(f,false); A.st='roam'; A.cd=Math.round(AC_CD_S*T); return; } }
    if(A.t>=AC_SLAM_T){ A.t=0; A.n++; if(A.n>=AC_SLAMS){ _acRelease(f,true); A.st='roam'; A.cd=Math.round(AC_CD_S*T); } } } }
// 💥 cú nện: to dần theo dame (bụi, đá vụn, vòng xung kích · ≥80 sóng bóp méo không gian · ≥90 vỡ luôn đoạn rào tường)
function _acHitFx(f,x,y,dmg){ const k=Math.min(1,(dmg-50)/50), A=f._ac;
  playSample('se_wall_break',0.3+0.22*k,0.45); playSample('cine_heavy_slow',0.28+0.24*k,0.45);   // anh 17/11: nhỏ lại (nện 3 phát liền nghe đau đầu) + hết cú va là TẮT luôn, không để vang addShake(5+12*k,8+10*k);
  acFx.push({k:'hit',x,y,t:0,T:26+Math.round(14*k),R:f.size*(0.9+1.2*k),pw:k,sd:tick+x});
  if(dmg>=80) acFx.push({k:'shock',x,y,t:0,T:24,R:f.size*(1.6+1.4*k)});
  if(dmg>=90){ const side=A.left?'l':'r', j=Math.max(0,Math.min(GC_EDGE_N-1,Math.floor(y/(H/GC_EDGE_N)))); _gcEdgeBreak(side,j,f); } }
// 🔥 hào quang theo tức (gọi trong hệ toạ độ thân, TRƯỚC khi vẽ ảnh)
function _acAuraDraw(f,img,sx,sy,sw,sh,dw,dh){ const A=f._ac; if(!A || !window.VfxGL || !VfxGL.drawAura) return; const h=A.anger/AC_ANGER_MAX; if(h<0.08) return;
  const o={x:0,y:dh/2,w:dw,h:dh,t:tick/60,sx,sy,sw,sh};
  if(h>=0.7) VfxGL.drawAura(ctx,img,{...o,preset:'haki',k:(h-0.7)/0.3,seed:5,rise:0.24});
  VfxGL.drawAura(ctx,img,{...o,preset:'fire',k:0.25+0.75*h,seed:2,rise:0.08+0.2*h,speed:1.4+1.4*h,c1:h>=0.5?'#ff3d00':'#ff8a1a',c2:h>=0.5?'#7a0000':'#c41a00'}); }
// 🎨 xích + mũi lao + thanh tức + hiệu ứng (vẽ trên meme)
function _acDrawOver(){
  for(const v of [...fighters, ..._summonFoes(-1)]) if(v._acHeld && (v._acHeld.dead || !v._acHeld._ac || v._acHeld._ac.held!==v)) v._acHeld=null;   // chủ chết / đã thả → gỡ cờ
  for(const f of fighters){ if(f.type!=='angrycat' || f.dead || !f._ac) continue; const A=f._ac;
    if(A.hook){ const P=_acPaw(f), Hk=A.hook, dx=Hk.x-P.x, dy=Hk.y-P.y, L=Math.hypot(dx,dy), a=Math.atan2(dy,dx), C=AC_IMG.CHAIN;
      ctx.save(); ctx.translate(P.x,P.y); ctx.rotate(a);
      if(C.naturalWidth){ const th=f.size*0.16, tw=th*C.naturalWidth/C.naturalHeight; for(let s=0;s<L;s+=tw){ const w=Math.min(tw,L-s); ctx.drawImage(C,0,0,C.naturalWidth*w/tw,C.naturalHeight,s,-th/2,w,th); } }
      else { ctx.strokeStyle='#5d4037'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(L,0); ctx.stroke(); }
      const K=AC_IMG.KUNAI; if(K.naturalWidth && A.st!=='slam'){ const kw=f.size*0.9, kh=kw*K.naturalHeight/K.naturalWidth; ctx.drawImage(K,L-kw*0.25,-kh/2,kw,kh); }
      ctx.restore(); }
    // thanh tức giận
    { const k=A.anger/AC_ANGER_MAX; ctx.save(); _gaugePaint(f,k,'#ff8a65','#d50000',k>=0.9?0.35+0.35*Math.sin(tick*0.5):A.flash>0?A.flash/8:0); ctx.restore(); } }
  for(let i=acFx.length-1;i>=0;i--){ const F=acFx[i]; F.t++; if(F.t>F.T){ acFx.splice(i,1); continue; } const k=F.t/F.T, fade=1-k;
    ctx.save();
    if(F.k==='hit'){ // bụi + đá vụn bắn ra khỏi tường, vòng xung kích, loé trắng lúc chạm — to dần theo pw
      ctx.globalCompositeOperation='lighter'; if(F.t<=3){ const gr=ctx.createRadialGradient(F.x,F.y,0,F.x,F.y,F.R); gr.addColorStop(0,`rgba(255,255,255,${0.9-F.t*0.25})`); gr.addColorStop(1,'rgba(255,200,150,0)'); ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(F.x,F.y,F.R,0,Math.PI*2); ctx.fill(); }
      ctx.strokeStyle=`rgba(255,230,200,${0.8*fade})`; ctx.lineWidth=2+4*F.pw*fade; ctx.beginPath(); ctx.arc(F.x,F.y,F.R*(0.3+1.1*Math.sqrt(k)),0,Math.PI*2); ctx.stroke();
      ctx.globalCompositeOperation='source-over'; const n=8+Math.round(14*F.pw);
      for(let j=0;j<n;j++){ const an=(_skH(F.sd+j)-0.5)*Math.PI*1.1+(F.x<W/2?0:Math.PI), sp=F.R*(0.6+1.4*_skH(F.sd+j*2)), x=F.x+Math.cos(an)*sp*Math.sqrt(k), y=F.y+Math.sin(an)*sp*Math.sqrt(k)+k*k*F.R*0.6, r=1.5+3.5*_skH(F.sd+j*3)*(1+F.pw);
        ctx.globalAlpha=fade; ctx.fillStyle=j%3?'#9e9e9e':'#d7ccc8'; ctx.fillRect(x-r/2,y-r/2,r,r); }
      for(let j=0;j<5+Math.round(5*F.pw);j++){ const an=_skH(F.sd+j*5)*Math.PI*2, x=F.x+Math.cos(an)*F.R*0.6*k, y=F.y+Math.sin(an)*F.R*0.5*k-k*F.R*0.4; ctx.globalAlpha=0.35*fade; ctx.fillStyle='#bcaaa4'; ctx.beginPath(); ctx.arc(x,y,F.R*(0.2+0.35*k),0,Math.PI*2); ctx.fill(); } }
    ctx.restore(); } }
// 🌊 sóng bóp méo không gian cho cú nện mạnh (≥80) — gọi sau _acDrawOver
function _acShockPost(){ if(!window.VfxGL || !VfxGL.fx) return; const cv=ctx.canvas, T=ctx.getTransform(), sc=Math.hypot(T.a,T.b)||1;
  for(const F of acFx){ if(F.k!=='shock' || F.t>F.T) continue;
    const p=T.transformPoint(new DOMPoint(F.x,F.y)), RR=Math.round(F.R*2*sc), x0=Math.max(0,Math.round(p.x-RR)), y0=Math.max(0,Math.round(p.y-RR)), w=Math.min(cv.width-x0,RR*2), h=Math.min(cv.height-y0,RR*2); if(w<8||h<8) continue;
    const c=_acShockPost.tmp||(_acShockPost.tmp=document.createElement('canvas')); c.width=w; c.height=h; const g=c.getContext('2d'); g.drawImage(cv,x0,y0,w,h,0,0,w,h);
    const o=VfxGL.fx.shockwave(c,{x:p.x-x0,y:p.y-y0,time:F.t/60,speed:F.R*2.4*sc,amplitude:F.R*0.14*sc,wavelength:F.R*0.6*sc,brightness:1.05}); if(!o) continue; g.clearRect(0,0,w,h); g.drawImage(o,0,0);
    const gr=g.createRadialGradient(p.x-x0,p.y-y0,RR*0.7,p.x-x0,p.y-y0,RR); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.globalCompositeOperation='destination-in'; g.fillStyle=gr; g.fillRect(0,0,w,h); g.globalCompositeOperation='source-over';
    ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(c,x0,y0); ctx.restore(); } }
// ===================== 🥣 CRUNCHY CAT (anh dặn 18/11/2026) =====================
// Trận có Crunchy: mỗi 1.5s 1 hạt thức ăn mèo (8 hình, nhiều màu — GPT nền xanh) bay từ NGOÀI sân đáp vào 1 điểm bất kì. Meme NÀO chạm hạt cũng ăn:
// đứng ngấu nghiến (Crunchy 2s, mỗi hạt ăn xong nhanh thêm 0.2s, tối thiểu 0.2s · meme khác luôn 2s) rồi Crunchy +100 máu + 100 dame MỌI địch
// (kể cả quân triệu hồi có máu) · meme khác chỉ được 1/4 (+25 máu, 25 dame). Crunchy nhai = hoạt cảnh GIF gốc (tenor "cat crunch") + tiếng nhai giòn;
// meme khác ăn = tiếng mèo con ăn "nom nom". Crunchy KHÔNG có đòn đánh thường.
const CC_FOE_EAT_S=1.5, CC_FOE_CD_S=7, CC_SPAWN_S=1,   // anh 18/11: meme địch mỗi 7s mới ăn được 1 hạt, ăn trong 1.5s
        // anh 18/11: 1.5s → 1s
      CC_EAT_S=2, CC_EAT_STEP_S=0.2, CC_EAT_MIN_S=0.2, CC_HEAL=100, CC_DMG=100, CC_FOE_K=0.25, CC_MAX_KIB=8, CC_FLY_S=0.75;
const CC_IDLE=_acImg('assets/img/crunchycat/CC_IDLE.webp');
const CC_CHEW=Array.from({length:12},(_,i)=>_acImg(`assets/img/crunchycat/CC_CHEW_${String(i+1).padStart(2,'0')}.webp`));
const CC_KIB=Array.from({length:8},(_,i)=>_acImg(`assets/img/crunchycat/CC_K${i}.webp`));
const CC_KIB_COL=['#ff8a1e','#e53935','#8bc34a','#ffc107','#9c27b0','#a0522d','#ff5c9a','#2f8fd8'];   // màu vụn của từng hình (cá, sao, tim, tam giác, xương, vòng, chữ thập, hoa)
let ccKibs=[], ccFx=[], ccSpawnT=0;
const _ccR=()=>Math.max(9,W*0.028);   // bán kính hạt trên sàn
function _ccEatS(u){ return u.type==='crunchycat' ? Math.max(CC_EAT_MIN_S, CC_EAT_S-CC_EAT_STEP_S*(u._ccN||0)) : CC_FOE_EAT_S; }
let ccLastXY=null;
function _ccSpawn(){ const m=W*0.12, side=Math.floor(Math.random()*4), o=40;
  const sx=side===0?Math.random()*W:side===1?W+o:side===2?Math.random()*W:-o, sy=side===0?-o:side===1?Math.random()*H:side===2?H+o:Math.random()*H;
  // điểm đáp: xa chỗ hạt trước (≥ 1/3 bề ngang sân) + ngoài tầm cận chiến của MỌI meme (không rơi thẳng vào mồm) — thử 14 điểm, lấy điểm đạt / thoáng nhất
  let best=null, bs=-1e9;
  for(let k=0;k<14;k++){ const tx=m+Math.random()*(W-2*m), ty=m+Math.random()*(H-2*m);
    let sc=1e9; for(const u of fighters) if(!u.dead) sc=Math.min(sc,Math.hypot(tx-u.x,ty-u.y)-u.size*2.2);
    if(ccLastXY) sc=Math.min(sc,Math.hypot(tx-ccLastXY[0],ty-ccLastXY[1])-W/3);
    if(sc>bs){ bs=sc; best=[tx,ty]; } if(sc>=0) break; }
  ccLastXY=best;
  ccKibs.push({st:'fly',sx,sy,tx:best[0],ty:best[1],t:0,T:Math.round(CC_FLY_S*_acTps()),i:Math.floor(Math.random()*8),rot:Math.random()*6.28,vr:(Math.random()-0.5)*0.35,lt:0}); }
function _ccFinish(u,E){ const k=E.full?1:CC_FOE_K, heal=Math.round(CC_HEAL*k), dmg=Math.round(CC_DMG*k);
  const amt=Math.min(heal,Math.max(0,u.maxHp-u.hp)); if(amt>0){ u.hp+=amt; _healFloat(u.x,u.y-u.size*0.6,u.size,amt,u); }
  for(const v of [...fighters.filter(o=>o.team!==u.team && !o.dead && !o._raidHide), ..._summonFoes(u.team)]){
    if(v.takeDamage) v.takeDamage(dmg,u); else _summonTakeDamage(v,dmg,u);
    ccFx.push({k:'shard',x:v.x,y:v.y,t:0,T:28,i:E.i,sd:tick+Math.round(v.x),big:E.full}); }
  if(E.full){ u._ccN=(u._ccN||0)+1; playSample('cc_bite',0.9); addShake(5,8);
    floatTexts.push({x:u.x,y:u.y-u.size-26,text:'CRUNCH!',color:'#ffb74d',life:50,big:true}); } }
// mỗi tick thế giới (sau va chạm thân): rơi hạt · chạm hạt thì ăn · đếm giờ ngấu nghiến
function _ccWorldTick(){
  for(let i=ccFx.length-1;i>=0;i--) if(++ccFx[i].t>=ccFx[i].T) ccFx.splice(i,1);
  const on=fighters.some(f=>f.type==='crunchycat' && !f.dead);
  if(on && !koWinner && --ccSpawnT<=0){ ccSpawnT=Math.round(CC_SPAWN_S*_acTps()); if(ccKibs.length<CC_MAX_KIB) _ccSpawn(); }
  const r=_ccR();
  for(const K of ccKibs) if(K.st==='fly'){ K.t++; K.rot+=K.vr; if(K.t>=K.T){ K.st='lay'; K.lt=tick; ccFx.push({k:'dust',x:K.tx,y:K.ty,t:0,T:18,sd:tick+K.i}); } }
  for(const u of fighters){
    const E=u._ccEat;
    if(E){ if(u.dead){ u._ccEat=null; try{ if(E.snd) E.snd.pause(); }catch(e){} continue; }
      if(++E.t%7===0) ccFx.push({k:'crumb',x:u.x,y:u.y-u.size*0.15,t:0,T:24,i:E.i,sd:tick+Math.round(u.x)});
      if(E.t>=E.T){ u._ccEat=null; _ccFinish(u,E); } continue; }
    if(u.dead || u._mmHeld || u._acHeld || u._raidHide || koWinner) continue;
    if(u.type!=='crunchycat' && (u._ccNext||0)>tick) continue;   // ⏳ meme địch: hồi 7s mới ăn hạt tiếp
    const K=ccKibs.find(q=>q.st==='lay' && Math.hypot(q.tx-u.x,q.ty-u.y)<=u.size*0.75+r); if(!K) continue;
    ccKibs.splice(ccKibs.indexOf(K),1);
    const full=u.type==='crunchycat', S=_ccEatS(u), T=Math.max(2,Math.round(S*_acTps())); if(!full) u._ccNext=tick+Math.round(CC_FOE_CD_S*_acTps());
    if(_bmChan(u)){ _ccFinish(u,{t:T,T,i:K.i,full}); continue; }   // 🥊 Boxing Cat miễn khống chế: nuốt chửng, không đứng lại ăn
    u._ccEat={t:0,T,i:K.i,full,snd:full?playSample('cc_nom',1.0,Math.min(1.8,S)):playSample('cc_gulp',0.7)}   /* anh 18/11: tiếng nhai hạt rau ráu là CỦA Crunchy — meme khác chỉ 'khợp' 1 cái */; u.vx=0; u.vy=0; } }
// hạt nằm trên sàn (dưới meme)
function _ccDrawUnder(){ if(!ccKibs.length && !ccFx.length) return; const r=_ccR();
  for(const K of ccKibs){ if(K.st!=='lay') continue; const im=CC_KIB[K.i]; if(!im.naturalWidth) continue;
    const hop=Math.max(0,1-(tick-K.lt)/14), hy=Math.sin(hop*Math.PI)*r*0.5*hop, s=r*2/Math.max(im.naturalWidth,im.naturalHeight);
    ctx.save(); ctx.globalAlpha=0.28; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(K.tx,K.ty+r*0.55,r*0.85,r*0.28,0,0,Math.PI*2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(K.tx,K.ty-hy); ctx.rotate(K.rot); ctx.drawImage(im,-im.naturalWidth*s/2,-im.naturalHeight*s/2,im.naturalWidth*s,im.naturalHeight*s); ctx.restore(); }
  for(const F of ccFx){ if(F.k!=='dust') continue; const k=F.t/F.T; ctx.save(); ctx.globalAlpha=0.45*(1-k); ctx.fillStyle='#d7ccc8';
    for(let j=0;j<6;j++){ const a=_skH(F.sd+j)*Math.PI*2, d=r*(0.6+1.6*k)*(0.6+0.4*_skH(F.sd+j*3)); ctx.beginPath(); ctx.arc(F.x+Math.cos(a)*d,F.y+r*0.4+Math.sin(a)*d*0.35,r*0.32*(1-k*0.5),0,Math.PI*2); ctx.fill(); } ctx.restore(); } }
// hạt đang bay vào sân + vụn khi nhai + mảnh vỡ trên địch + vòng tiến độ ăn (trên meme)
function _ccDrawOver(){ if(!ccKibs.length && !ccFx.length && !fighters.some(f=>f._ccEat)) return; const r=_ccR();
  for(const K of ccKibs){ if(K.st!=='fly') continue; const im=CC_KIB[K.i]; if(!im.naturalWidth) continue;
    const p=K.t/K.T, e=1-(1-p)*(1-p), x=K.sx+(K.tx-K.sx)*e, gy=K.sy+(K.ty-K.sy)*e, h=Math.sin(p*Math.PI)*H*0.18, sc=1+0.55*Math.sin(p*Math.PI), s=r*2*sc/Math.max(im.naturalWidth,im.naturalHeight);
    ctx.save(); ctx.globalAlpha=0.2*p; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(x,gy+r*0.55,r*0.8,r*0.26,0,0,Math.PI*2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(x,gy-h); ctx.rotate(K.rot); ctx.drawImage(im,-im.naturalWidth*s/2,-im.naturalHeight*s/2,im.naturalWidth*s,im.naturalHeight*s); ctx.restore(); }
  for(const u of fighters){ const E=u._ccEat; if(!E || u.dead) continue;
    const k=E.t/E.T, R=Math.max(7,u.size*0.2), y=_footY2(u)+R;   // ⏳ vòng tiến độ ngấu nghiến — trên thanh máu, không đè
    ctx.save(); ctx.lineWidth=3.5; ctx.strokeStyle='rgba(20,10,0,0.6)'; ctx.beginPath(); ctx.arc(u.x,y,R,0,Math.PI*2); ctx.stroke();
    ctx.strokeStyle=CC_KIB_COL[E.i]; ctx.beginPath(); ctx.arc(u.x,y,R,-Math.PI/2,-Math.PI/2+Math.PI*2*k); ctx.stroke(); ctx.restore();
    if(!E.full){ const im=CC_KIB[E.i]; if(im.naturalWidth){ const s=r*1.5*(1-k*0.85)/Math.max(im.naturalWidth,im.naturalHeight);   // meme khác: hạt nhỏ dần trước miệng
      ctx.save(); ctx.translate(u.x,u.y+u.size*0.05); ctx.rotate(Math.sin(tick*0.4)*0.25); ctx.drawImage(im,-im.naturalWidth*s/2,-im.naturalHeight*s/2,im.naturalWidth*s,im.naturalHeight*s); ctx.restore(); } } }
  for(const F of ccFx){ const k=F.t/F.T; if(F.k==='crumb'){ ctx.save(); ctx.fillStyle=CC_KIB_COL[F.i];
      for(let j=0;j<4;j++){ const a=Math.PI*(0.15+0.7*_skH(F.sd+j)), sp=r*(0.8+1.4*_skH(F.sd+j*5)), x=F.x+Math.cos(a)*sp*k*(_skH(F.sd+j*7)<0.5?-1:1), y=F.y+r*0.2+k*k*r*2.2-Math.sin(a)*sp*k*0.6, s=2+2.5*_skH(F.sd+j*9);
        ctx.globalAlpha=Math.max(0,1-k); ctx.fillRect(x-s/2,y-s/2,s,s); } ctx.restore(); }
    else if(F.k==='shard'){ ctx.save(); const n=F.big?12:6;   // 💥 hạt vỡ vụn bắn ra trên người địch
      for(let j=0;j<n;j++){ const a=_skH(F.sd+j)*Math.PI*2, d=r*(F.big?3:1.8)*Math.sqrt(k)*(0.5+0.5*_skH(F.sd+j*3)), s=(F.big?4:3)*(1-k*0.5);
        ctx.globalAlpha=Math.max(0,1-k); ctx.fillStyle=j%3?CC_KIB_COL[F.i]:'#fff3e0'; ctx.fillRect(F.x+Math.cos(a)*d-s/2,F.y+Math.sin(a)*d-s/2,s,s); }
      if(F.big && F.t<6){ ctx.globalAlpha=0.5*(1-F.t/6); ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(F.x,F.y,r*(1+2*k),0,Math.PI*2); ctx.stroke(); }
      ctx.restore(); } } }

// ===================== 😴💭 SNOOZE CAT — GIẤC MƠ (anh dặn 18/11/2026) =====================
// Mỗi lần lăn ra ngủ: tỉ lệ MƠ 20%, mỗi giấc không mơ +10% (mơ xong về lại 20%). Mỗi giấc mơ chỉ 1 lần mỗi trận, không mơ 2 giấc liền.
// Lúc mơ KHÔNG bắn Zzz — cả sân chuyển cảnh (màn hình gợn sóng như phim lúc nhân vật tưởng tượng) rồi diễn 1 hoạt cảnh:
//   😈 ÁC MỘNG: Snooze run run, mây đen u ám phủ đầu + nửa mặt. Sân chìm biển lửa địa ngục, mỗi meme địch bị quỷ (3 tư thế GPT vẽ theo ảnh anh gửi)
//      xiên chĩa nhấc bổng rồi nhúng vạc dầu sôi lõm bõm 1s (160 dame + cháy), giãy giụa, chỉ lộ nửa trên → ảo cảnh vỡ tan, về như cũ.
//   😇 MƠ ĐẸP: bong bóng = mèo Happy nhảy; tia sáng + bậc thang thiên đường thả xuống, bàn tay thần thánh xoa đầu 3 cái → +150 máu.
const SN_CYC=100, SN_ZCD=17, SN_ZSPD=3.84;   // 😴 (anh 24/11) mọi chiêu NHANH HƠN 20%: ngủ / thức 120→100 khung, bắn Zzz 20→17 khung, Zzz bay 3.2→3.84
// ⏱️ (anh 22/12: "speed up, theo quy tắc cảnh cut k quá lâu") cả giấc mơ còn ~nửa: ác mộng 4.6s → 2.5s (từ lúc xiên tới lúc thả 1.5s), mơ đẹp 4s → 2s. TỔNG dame (4 nhịp × 40 = 160 + cháy) và hồi máu (150) GIỮ NGUYÊN.
const SN_PRE=30, SN_DREAM_P0=0.2, SN_DREAM_STEP=0.1, SN_HELL_HIT=40, SN_HELL_EV=15, SN_HEAVEN_HEAL=150, SN_IN=14, SN_OUT=14;
const SN_HELL={T:119, lift:16, hold:28, fall:8, dunk:45, rel:105}, SN_HEAV={T:88, beam:6, pat:[30,45,60]};   // khung (60/s): xiên lift → bổng hold → dìm dunk → thả rel
