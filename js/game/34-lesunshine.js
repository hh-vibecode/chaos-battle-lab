// ===================== ☀️ LESUNSHINE — làm lại 12/11 theo anh =====================
//  • (anh 26/11) BỎ ném bóng thường; loé sáng chạy theo giờ 8s/lần (không còn đếm 3 lần trúng) — xem HUSS / đập bóng bên dưới
//  • dạng THƯỜNG (cũ): nửa người cầu thủ (GPT vẽ) ném bóng rổ 40 / 1.5s — hoạt cảnh ngả người lấy đà → bật tới (code từ 1 ảnh: GPT chặn vẽ thêm tư thế người nổi tiếng)
//  • bóng TRÚNG địch đủ 3 lần → hoá MẶT MEME, gom sáng 0.9s → LOÉ CỰC MẠNH (ảnh loé GPT cộng sáng + trắng xoá) → mọi địch LOÁ 2.5s → về dạng thường
//    lúc này CHỈ có tiếng hiệu ứng (anh dặn: bài hát chỉ phát khi hoá mặt trời)
//  • về 0 MÁU (1 lần/trận): không chết — lướt ra GIỮA sân, hoá MẶT TRỜI, phát bài You Are My Sunshine, thiêu MỌI địch 100 dame/s; chỉ còn 2 VẠCH máu (anh 27/11): đòn 1 tụt còn 500, đòn 2 là thua
const LB_BALL_DMG=40, LB_BALL_CD=90, LB_BALL_SPD=7.5, LB_HITS=3, LB_CHARGE_T=54, LB_MEME_T=150, LB_BLIND_T=150, LB_BURN_DMG=25, LB_BURN_CD=15, LB_LIVES=2, LB_THROW_T=22, LB_THROW_REL=10;
const LB_IMG={}; for(const k of ['FACE','SUN','BALL','THROW','FLARE']){ const im=new Image(); im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.src='assets/img/lebronsunshine/LB_'+k+'.webp'; LB_IMG[k]=im; }
let lbBalls=[], lbFx=[];
const _lbFace=f=>f._lastFacingLeft?-1:1;
function _lbTick(f){
  if(f.dead) return;
  if(f._lbBallCD===undefined){ f._lbBallCD=40; f._lbHits=0; f._lbMeme=0; f._lbThrowT=0; }
  // 😏 (anh 30/11) bị Troll Face NUỐT / đang bay vì bị NHỔ = CC CỨNG: ngắt hết (chài bóng, đập, úp rổ). Trong bụng tới lượt chiêu
  //    (hoặc đang chài dở thì bị nuốt) → CHỈ còn tiếng huss + chữ HUSS văng ra từ MIỆNG Troll Face, không dame.
  if(!f._lbSun){ const sw=f._tfSwallowed && !f._tfSwallowed.dead && f._tfSwallowed._tfVictim===f ? f._tfSwallowed : null;   // ☀️ dạng MẶT TRỜI giữ như cũ (ghim giữa sân, vẫn đốt)
    if(sw || (f._tfSpitT||0)>0){ const mid=(f._lbSpT||0)>0 || !!f._lbLeap;
      f._lbLeap=null; f._lbSpT=0; f._lbSpTg=null; f._lbThrowT=0; f.vx=0; f.vy=0;
      if(f._lbSpCD===undefined) f._lbSpCD=LB_SP_FIRST;
      if(f._lbSpCD>0) f._lbSpCD--;
      if(sw && (mid || f._lbSpCD<=0)){ f._lbSpCD=LB_SP_CD; playSample('lb_huss',0.95); [4,13,22].forEach((d,n)=>lbFx.push({k:'huss',f,m:sw,t:-d,T:34,n})); }
      return; } }
  const foes=[...fighters.filter(o=>o.team!==f.team && !o.dead), ..._summonFoes(f.team)];
  if(f._lbLeap){ if(f._lbSun) f._lbLeap=null; else { _lbLeapTick(f); return; } }   // 🏀 đang bay úp rổ
  // ☀️ MẶT TRỜI (sau khi về 0 máu): lướt ra giữa sân, đứng yên, thiêu mọi địch
  if(f._lbSun){ const S=f._lbSun; S.t++; f.vx=f.vy=0; f.stun=0;
    if(S.t<=36){ const k=S.t/36, e=1-Math.pow(1-k,3); f.x=S.x0+(W/2-S.x0)*e; f.y=S.y0+(H/2-S.y0)*e; } else { f.x=W/2; f.y=H/2; }
    if(S.t===36){ const a=AUDIO_SAMPLES['lb_song']?.cloneNode(); if(a){ a.loop=true; a.volume=1; _registerBgMusic(a,1); _mixRoute(a); a.play().catch(()=>{}); f._lbSong=a; } addShake(5,20); }
    if(S.t>36 && S.t%LB_BURN_CD===0) for(const u of foes){ u.takeDamage(LB_BURN_DMG,f,false,true); u._lbBurnT=tick; }   // 🔥 100 dame/s
    return; }
  if(f._introLock>0) return;
  // ✨ DẠNG MEME: gom sáng → loé → giữ sáng → về dạng thường
  if(f._lbMeme>0){ f._lbMeme++; f.vx*=0.3; f.vy*=0.3;
    if(f._lbMeme===LB_CHARGE_T){ playSample('ep3_shine',1.0); playSample('l2p_shimmer',0.7); addShake(5,18); lbFx.push({k:'flash',f,t:0,T:70});
      for(const u of foes){ u.stun=Math.max(u.stun||0,LB_BLIND_T); u._lbBlind=tick; } }
    if(f._lbMeme>=LB_MEME_T){ f._lbMeme=0; f._lbHits=0; }
    return; }
  if(f._lbSpCD===undefined) f._lbSpCD=LB_SP_FIRST;
  if(f._lbSpCD>0) f._lbSpCD--;
  if(f._lbFlashCD===undefined) f._lbFlashCD=LB_FLASH_CD;
  if(f._lbFlashCD>0) f._lbFlashCD--;
  if(f._isHardCC()) return;
  if(f._lbSpT>0){ _lbSpikeTick(f,foes); return; }   // 🏐 đang chài bóng / đập bóng: không ném thường
  if(f._lbThrowT>0){ f._lbThrowT--; if(LB_THROW_T-f._lbThrowT===LB_THROW_REL) _lbRelease(f,foes); return; }   // 🏀 hoạt cảnh ném: bóng rời tay đúng khung bật người tới
  // ✨ (anh 27/11) BỎ chiêu loé sáng làm địch choáng (8s/lần) — LeSunshine chỉ còn chài bóng + đập / úp rổ
  if(f._lbSpCD<=0 && foes.length){ f._lbSpCD=LB_SP_CD; f._lbSpT=1; return; }   // 🏐 mỗi 4s: chài bóng + HUSS HUSS HUSS → đập bóng thẳng mặt
  // (anh 26/11) BỎ ném bóng thường 40 dame / 1.5s — LeSunshine chỉ còn đập bóng
}
// ===================== 🏐 HUSS HUSS HUSS → ĐẬP BÓNG (anh 26/11, meme "in this town everybody goes out partying except me") =====================
//  mỗi 4s: đứng chài bóng qua lại 2 tay (bóng nảy sàn giữa 2 tay) kèm tiếng "huss huss huss" → nhảy lên tung bóng → ĐẬP kiểu đập bóng chuyền:
//  CẢ TRẬN KHỰNG HÌNH (hitStopFrames) với khung impact ở tay → bóng bắn thẳng MẶT địch gần nhất (bám mục tiêu) 150 dame + đẩy lùi.
//  Toạ độ 2 bàn tay đo từ ảnh LB_THROW (622×600, vẽ 2·size × 1.25): tay duỗi trước ≈ px(440,225), tay trước ngực ≈ px(205,290).
const LB_FLASH_CD=480, LB_SP_CD=240, LB_SP_FIRST=150, LB_SP_X=22, LB_SP_NX=4, LB_SP_DRIB=LB_SP_X*LB_SP_NX, LB_SP_TOSS=14, LB_SP_SLAM=LB_SP_DRIB+LB_SP_TOSS+1, LB_SP_END=LB_SP_SLAM+12,
      LB_SP_FREEZE=20, LB_SP_DMG=150, LB_SP_SPD=24, LB_SP_KB=14, LB_SP_R=15;
const LB_HAND_F=[0.52,-0.30], LB_HAND_B=[-0.43,-0.04], LB_FLOOR=[0.05,1.02];
function _lbSpPose(f){ const t=f._lbSpT||0, s=f.size, fc=_lbFace(f);   // dáng người lúc chài / nhảy / đập (chỉ dịch + xoay ảnh)
  const J=f._lbLeap; if(J){ if(J.ph==='fly') return {ox:0,oy:0,rot:fc*(0.12+0.18*(J.k||0)),sx:0.95,sy:1.1};   // 🏀 bay tới rổ: vươn dài người, chúi dần về phía rổ
    if(J.ph==='hang'){ const w=Math.sin(J.t*0.9)*Math.exp(-J.t*0.15); return {ox:0,oy:0,rot:fc*(0.08+0.06*w),sx:0.92,sy:1.14}; }   // đu vành: người duỗi thẳng, đung đưa
    return {ox:0,oy:0,rot:0,sx:1+0.04*(J.t/12),sy:1-0.06*(J.t/12)}; }   // rơi xuống, khuỵu lúc chạm đất
  if(t<=0) return {ox:0,oy:0,rot:0};
  if(t<=LB_SP_DRIB){ const p=((t-1)%LB_SP_X)/LB_SP_X, d=Math.sin(Math.PI*p), side=Math.sin(Math.PI*2*(t-1)/(LB_SP_X*2));   // (anh 26/11: chài rõ hơn) khuỵu gối mỗi nhịp bóng chạm sàn + nghiêng người theo tay đón bóng
    return {ox:s*0.06*fc*side, oy:s*0.1*d, rot:0.1*fc*side, sx:1+0.04*d, sy:1-0.07*d}; }
  if(t<LB_SP_SLAM){ const k=(t-LB_SP_DRIB)/LB_SP_TOSS, e=1-Math.pow(1-k,2);
    return f._lbDunk ? {ox:-s*0.1*fc*e, oy:-s*0.6*e, rot:-0.2*fc*e, sx:1-0.05*e, sy:1+0.08*e} : {ox:-s*0.08*fc*e, oy:-s*0.55*e, rot:-0.14*fc*e}; }   // bật nhảy cao, vươn dài người, ngả ra sau lấy đà úp rổ
  const k=Math.min(1,(t-LB_SP_SLAM)/(LB_SP_END-LB_SP_SLAM)); return {ox:s*0.12*fc*(1-k), oy:-s*0.55*(1-k)*(1-k), rot:0.3*fc*(1-k)}; }   // vụt tay đập xuống rồi tiếp đất
function _lbSpBall(f){ const t=f._lbSpT||0, s=f.size, fc=_lbFace(f), P=_lbSpPose(f), L=(a)=>[f.x+P.ox+fc*a[0]*s, f.y+P.oy+a[1]*s];   // vị trí bóng (thế giới) + độ bẹp
  if(t<=LB_SP_DRIB){ const c=Math.floor((t-1)/LB_SP_X), p=((t-1)%LB_SP_X)/LB_SP_X, A=L(c%2?LB_HAND_B:LB_HAND_F), B=L(c%2?LB_HAND_F:LB_HAND_B), F=[f.x+P.ox+fc*LB_FLOOR[0]*s, f.y+LB_FLOOR[1]*s];
    const down=p<0.5, k=down?Math.pow(p/0.5,2):1-Math.pow(1-(p-0.5)/0.5,2), P0=down?A:F, P1=down?F:B;   // rơi nhanh dần xuống sàn, bật lên chậm dần vào tay kia
    return {x:P0[0]+(P1[0]-P0[0])*k, y:P0[1]+(P1[1]-P0[1])*k, sq:Math.max(0,1-Math.abs(p-0.5)/0.07)}; }
  if(t<LB_SP_SLAM && !f._lbDunk){ const H=L(LB_HAND_F), k=(t-LB_SP_DRIB)/LB_SP_TOSS, e=1-Math.pow(1-k,2); return {x:H[0]+fc*s*0.05*e, y:H[1]-s*1.0*e, sq:0}; }   // 🏐 ĐẬP THẲNG: tung lên trên tay duỗi
  if(t<LB_SP_SLAM){ const k=(t-LB_SP_DRIB)/LB_SP_TOSS, e=1-Math.pow(1-k,2), cx=f.x+P.ox, cy=f.y+P.oy-s*0.5, th=0.367-3.2*e, rr=s*(0.556+0.22*Math.sin(e*Math.PI/2));   // 🏀 SLAM DUNK (anh 26/11): bóng vòng 1 tay kiểu WINDMILL — từ tay trước vòng qua đỉnh đầu ra SAU ĐẦU lấy đà
    return {x:cx+fc*Math.cos(th)*rr, y:cy+Math.sin(th)*rr, sq:0}; }
  return null; }
function _lbSpikeTick(f,foes){ const t=f._lbSpT, s=f.size;
  f.vx*=0.2; f.vy*=0.2;
  if(t===1){ let e=null, bd=1e9; for(const u of foes){ const d=Math.hypot(u.x-f.x,u.y-f.y); if(d<bd){ bd=d; e=u; } } f._lbSpTg=e; if(e) f._lastFacingLeft=e.x<f.x;
    f._lbSpN=(f._lbSpN||0)+1; f._lbDunk=(f._lbSpN%2===0); }   // 🏀 (anh 26/11) 2 cú LUÂN PHIÊN: lần lẻ ĐẬP THẲNG (bóng chuyền) · lần chẵn SLAM DUNK (úp rổ)
  if(t===2 || t===LB_SP_X*2+2){ playSample('lb_huss',0.95); [4,13,22].forEach((d,n)=>lbFx.push({k:'huss',f,t:-d,T:34,n})); }   // "HUSS" phả ra miệng đúng 3 nhịp thở
  if(t<=LB_SP_DRIB && (t-1)%LB_SP_X===Math.round(LB_SP_X*0.5)){ playSample('lb_dribble',0.55,0.25); const B=_lbSpBall(f); if(B) lbFx.push({k:'dust',x:B.x,y:B.y+LB_SP_R*0.8,t:0,T:16}); }   // bóng chạm sàn
  if(t===LB_SP_DRIB+1) playSample('se_whoosh_fast',0.3);   // bật nhảy tung bóng
  if(t===LB_SP_SLAM){ const B=_lbSpBall({...f,_lbSpT:LB_SP_SLAM-1}); let e=f._lbSpTg; if(!e || e.dead || e.hp<=0){ e=null; let bd=1e9; for(const u of foes){ const d=Math.hypot(u.x-f.x,u.y-f.y); if(d<bd){ bd=d; e=u; } } }
    if(B && e){ const a=Math.atan2(e.y-e.size*0.35-B.y,e.x-B.x);
      if(!f._lbDunk){   // 🏐 ĐẬP THẲNG: bóng bắn thẳng mặt (bản gốc Ver 749)
        lbBalls.push({x:B.x,y:B.y,vx:Math.cos(a)*LB_SP_SPD,vy:Math.sin(a)*LB_SP_SPD,team:f.team,owner:f,t:-1,bounce:0,r:LB_SP_R,spin:0,sp:true,tg:e,tr:[]});
        lbFx.push({k:'spike',x:B.x,y:B.y,a,t:0,T:LB_SP_FREEZE+16,aim:true}); hitStopFrames=Math.max(hitStopFrames,LB_SP_FREEZE); hitStopCD=LB_SP_FREEZE+10;
        playSample('se_impact_stop',1.0,0.9); addShake(7,LB_SP_FREEZE+8); }
      else { const es=e.size||20, D=Math.round(Math.max(16,Math.min(28,Math.hypot(e.x-f.x,e.y-f.y)/11))), hoop={k:'hoop',tg:e,x:e.x,y:_lbHoopY(e),s:es,t:0,T:D+90,sw:-1,end:-1};
        f._lbLeap={ph:'fly',t:0,D,x0:f.x,y0:f.y,e,hoop,ex:e.x,ey:e.y,es}; lbFx.push(hoop); playSample('se_whoosh_fast',0.7); addShake(4,6); } } }   // 🏀 SLAM DUNK: rổ bật ra trên đầu địch, LeSunshine bay vòng người tới
  if(++f._lbSpT>LB_SP_END){ f._lbSpT=0; f._lbSpTg=null; } }
// 🏀 SLAM DUNK (anh 26/11: phải là CHÍNH NÓ bay lên úp rổ, không phải ném từ xa): bay vòng tới cạnh rổ (cầm bóng giơ cao) → ÚP: khựng hình + sao loé ở vành, bóng cắm đầu địch
//    150 + hất lùi, lưới swish, chữ SLAM DUNK! → đu vành 1 nhịp (vành rung) → rơi xuống đáp cạnh địch
function _lbLeapGoal(f,J){ const s=f.size, fc=_lbFace(f), hy=_lbHoopY({x:J.ex,y:J.ey,size:J.es}); return [Math.max(s,Math.min(W-s,J.ex-fc*(s*0.3+J.es*0.3))), Math.max(s*1.1,hy+s*1.0-LB_SP_R*0.6)]; }   // tay cầm bóng tới sát mép vành
function _lbLeapTick(f){ const J=f._lbLeap, e=J.e, ok=e && !e.dead && !(e.hp<=0), s=f.size, fc=_lbFace(f); f.vx=0; f.vy=0; J.t++;
  if(ok){ J.ex=e.x; J.ey=e.y; J.es=e.size||20; }
  const G=_lbLeapGoal(f,J);
  if(J.ph==='fly'){ const k=Math.min(1,J.t/J.D), q=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2, v=1-q, cx=(J.x0+G[0])/2, cy=Math.min(J.y0,G[1])-Math.max(40,Math.abs(G[0]-J.x0)*0.25);
    f.x=v*v*J.x0+2*v*q*cx+q*q*G[0]; f.y=v*v*J.y0+2*v*q*cy+q*q*G[1]; J.k=k;
    if(k<1) return;
    J.ph='hang'; J.t=0; const H=J.hoop, rx=J.ex, ry=_lbHoopY({x:J.ex,y:J.ey,size:J.es});   // 💥 ÚP RỔ
    if(H){ H.sw=H.t; H.end=H.t+46; } playSample('lb_swish',0.9,0.7); playSample('se_impact_stop',1.0,0.9);
    lbFx.push({k:'spike',x:rx,y:ry,a:Math.PI/2,t:0,T:LB_SP_FREEZE+16}); hitStopFrames=Math.max(hitStopFrames,LB_SP_FREEZE); hitStopCD=LB_SP_FREEZE+10; addShake(12,LB_SP_FREEZE+10);
    if(!ok) lbFx.push({k:'dball',x:rx,y0:ry,y1:ry+J.es*1.4,t:0,T:LB_SP_FREEZE+10});   // địch đã gục: bóng vẫn lọt lưới rơi xuống
    if(ok){ e.takeDamage(LB_SP_DMG,f); e.vx=fc*LB_SP_KB; e.vy=LB_SP_KB*0.25; e._lbDunkT=tick; const hx=e.x, hy=e.y-J.es*0.35;
      lbFx.push({k:'dball',x:rx,y0:ry,y1:hy,t:0,T:(LB_SP_FREEZE+6)},{k:'sphit',x:hx,y:hy,a:Math.PI/2,t:-(LB_SP_FREEZE+6),T:24},{k:'rico',x:hx,y:hy,vx:fc*4,vy:-8,t:-(LB_SP_FREEZE+6),T:40},{k:'dunk',x:e.x,y:e.y+J.es*0.85,s:J.es,t:-(LB_SP_FREEZE+6),T:26},{k:'sdtxt',x:e.x,y:ry-J.es*1.6,s:J.es,t:0,T:70});   // khựng: bóng nằm trong vành → tụt qua lưới cắm đầu → tia trúng + bóng nảy + bụi
      playSample('se_super_hit',0.9,0.6); }
    return; }
  if(J.ph==='hang'){ f.x=G[0]; f.y=G[1]; if(J.t>=10){ J.ph='drop'; J.t=0; J.yd=f.y; } return; }   // đu vành
  const k=Math.min(1,J.t/12), gy=Math.max(s,Math.min(H-s*0.4,J.ey)); f.x=G[0]; f.y=J.yd+(gy-J.yd)*k*k;   // rơi xuống đáp cạnh địch
  if(k>=1){ addShake(4,6); lbFx.push({k:'dust',x:f.x,y:f.y+s*0.9,t:0,T:18}); playSample('lb_dribble',0.5,0.25); f._lbLeap=null; f._lbSpT=0; f._lbSpTg=null; } }
function _lbRelease(f,foes){ let e=null, bd=1e9; for(const u of foes){ const d=Math.hypot(u.x-f.x,u.y-f.y); if(d<bd){ bd=d; e=u; } } if(!e) return;
  const fc=_lbFace(f), hx=f.x+fc*f.size*0.95, hy=f.y-f.size*0.32, a=Math.atan2(e.y-hy,e.x-hx);   // xuất phát đúng chỗ bàn tay cầm bóng trong ảnh
  lbBalls.push({x:hx,y:hy,vx:Math.cos(a)*LB_BALL_SPD,vy:Math.sin(a)*LB_BALL_SPD,team:f.team,owner:f,t:0,bounce:1,r:13,spin:0}); playSample('se_whoosh_fast',0.3); }
function _lbWorldTick(){
  for(const f of fighters) if(f.type==='lebronsunshine' && f.dead && f._lbSong){ _stopLoopAudio(f._lbSong); f._lbSong=null; }
  for(let i=lbBalls.length-1;i>=0;i--){ const b=lbBalls[i]; b.t++;
    if(b.sp && b.t<=0) continue;   // 🏐 nhịp vừa đập: bóng đứng yên đúng tâm sao suốt lúc khựng hình
    if(b.sp){ if(b.t===1) playSample('se_whoosh_fast',0.6);   // 🏐 hết khựng hình → vút đi
      const e=b.tg; if(e && !e.dead){ const a=Math.atan2(e.y-e.size*0.35-b.y,e.x-b.x); b.vx=Math.cos(a)*LB_SP_SPD; b.vy=Math.sin(a)*LB_SP_SPD; }   // bám thẳng MẶT mục tiêu
      b.tr.push(b.x,b.y); if(b.tr.length>20) b.tr.splice(0,2); }
    b.x+=b.vx; b.y+=b.vy; b.spin+=(b.sp?0.9:0.35)*Math.sign(b.vx||1);
    if(!b.owner || b.owner.dead || b.t>240){ lbBalls.splice(i,1); continue; }
    if(b.sp && b.tg && !b.tg.dead){ /* 🏐 (anh 27/11) bóng đập BÁM MẶT địch: không xét tường — đứng sát mép trên thì bóng tung lên quá mép sân, trước đây chạm mép là bị xoá → cú đập mất bóng, không dame */ }
    else { let hitW=false; if(b.x<b.r){ b.x=b.r; b.vx=Math.abs(b.vx); hitW=true; } if(b.x>W-b.r){ b.x=W-b.r; b.vx=-Math.abs(b.vx); hitW=true; } if(b.y<b.r){ b.y=b.r; b.vy=Math.abs(b.vy); hitW=true; } if(b.y>H-b.r){ b.y=H-b.r; b.vy=-Math.abs(b.vy); hitW=true; }
    if(hitW){ if(b.bounce-->0) playSample('hit_light',0.15); else { lbBalls.splice(i,1); continue; } } }
    for(const u of [...fighters.filter(o=>o.team!==b.team && !o.dead), ..._summonFoes(b.team)]){ if(Math.hypot(u.x-b.x,u.y-(b.sp?(u.size||20)*0.35:0)-b.y)<(u.size||20)+b.r){   // 🏐 bóng đập nhắm MẶT → đo tới mặt
        if(b.sp){ u.takeDamage(LB_SP_DMG,b.owner); const ka=Math.atan2(b.vy,b.vx); u.vx=Math.cos(ka)*LB_SP_KB; u.vy=Math.sin(ka)*LB_SP_KB;   // 🏐 150 + hất lùi theo hướng bóng (không bật _slammed)
          const hx=b.x+Math.cos(ka)*b.r, hy=b.y+Math.sin(ka)*b.r; lbFx.push({k:'sphit',x:hx,y:hy,a:ka,t:0,T:24},{k:'rico',x:hx,y:hy,vx:-Math.cos(ka)*5,vy:-7,t:0,T:40});
          playSample('se_super_hit',0.85,0.6); addShake(9,14); hitStopFrames=Math.max(hitStopFrames,4); }
        else u.takeDamage(LB_BALL_DMG,b.owner);
        lbBalls.splice(i,1);
        break; } } } }
// 🛡️ về 0 máu → hoá mặt trời (3 vạch) · đang là mặt trời: mỗi đòn mất 1 vạch (cháy/độc không tính), hết 3 vạch mới chết · gọi ở đầu _takeDamageCore (trả true = đã xử lý xong)
function _lbDamage(f,dmg,isBurn,isDot){ if(!(dmg>0)) return false;
  if(f._lbSun){ const S=f._lbSun; if(S.dying) return false; if(isBurn||isDot) return true; if(tick-(S.hitT??-99)<18) return true;
    S.hitT=tick; S.lives--; S.flash=tick; addShake(4,6); f.hp=Math.max(1,S.lives*f.maxHp/LB_LIVES);
    floatTexts.push(_ftFollow({x:f.x,y:f.y-f.size-18,text:'☀ -1',color:'#ffd54f',life:44,big:true},f));
    if(S.lives>0) return true; S.dying=true; return false; }   // hết vạch → để đòn này giết thật
  if(!f._lbSunUsed && f.hp-dmg<=0){ f._lbSunUsed=true; f._lbSun={t:0,lives:LB_LIVES,x0:f.x,y0:f.y}; f.hp=f.maxHp; f._lbMeme=0; f._lbThrowT=0; f._lbSpT=0; f.stun=0;
    lbFx.push({k:'sunrise',f,t:0,T:80}); playSample('ep3_shine',1.0); addShake(5,20); return true; }
  return false; }
// DƯỚI meme: quầng nắng (mạnh dần lúc gom sáng) · mặt trời: tia nắng xoay + quầng lớn
function _lbDrawUnder(){ for(const f of fighters){ if(f.type!=='lebronsunshine' || f.dead) continue; const s=f.size;
    const J=f._lbLeap; if(J){ const gy=J.ph==='fly'?J.y0+(J.ey-J.y0)*(J.k||0):J.ey, gx=f.x, hgt=Math.max(0,gy-f.y), k=Math.max(0.35,1-hgt/(s*4));   // 🏀 bóng đổ dưới sàn lúc bay → thấy rõ đang ở trên không
      ctx.save(); ctx.fillStyle=`rgba(0,0,0,${0.32*k})`; ctx.beginPath(); ctx.ellipse(gx,gy+s*0.9,s*0.7*k,s*0.2*k,0,0,Math.PI*2); ctx.fill(); ctx.restore(); }
    const ch=f._lbMeme>0 ? Math.min(1,f._lbMeme/LB_CHARGE_T) : 0, pul=0.85+0.15*Math.sin(tick*0.12);
    if(!f._lbSun && !(f._lbMeme>0)) continue;
    ctx.save(); ctx.globalCompositeOperation='lighter';
    if(f._lbSun){ const k=Math.min(1,f._lbSun.t/36); ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(tick*0.008);
      for(let q=0;q<16;q++){ ctx.rotate(Math.PI/8); ctx.fillStyle=`rgba(255,${190+(q%2)*40},70,${0.16*k})`; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-s*0.35,-s*5); ctx.lineTo(s*0.35,-s*5); ctx.closePath(); ctx.fill(); } ctx.restore(); }
    const R=s*(f._lbSun?4.2:(1.4+2.6*ch))*pul, g=ctx.createRadialGradient(f.x,f.y,s*0.3,f.x,f.y,R); g.addColorStop(0,`rgba(255,250,225,${f._lbSun?0.75:0.4+0.5*ch})`); g.addColorStop(0.45,`rgba(255,205,95,${f._lbSun?0.35:0.2+0.3*ch})`); g.addColorStop(1,'rgba(255,170,60,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(f.x,f.y,R,0,Math.PI*2); ctx.fill(); ctx.restore(); } }
// TRÊN meme: bóng rổ · tia sáng hút vào lúc gom sáng · LOÉ (ảnh loé GPT + trắng xoá + sóng) · bình minh · 3 vạch mặt trời · sao loá / lửa thiêu trên địch
// 🏐 hiệu ứng skill đập bóng (vẽ theo KHUNG HÌNH nên vẫn chạy trong lúc cả trận khựng — khung impact)
function _lbStar(x,y,R,rot,w){ ctx.beginPath(); for(let k=0;k<8;k++){ const a=rot+k*Math.PI/4, r=k%2?R*w:R; k?ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r):ctx.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r); } ctx.closePath(); ctx.fill(); }
// 🏀 rổ: vị trí bám địch + bật ra · rung vành / giật lưới lúc lọt · mờ dần — đặt sẵn ctx (translate/scale/rotate/alpha), trả null khi đã tắt
function _lbHoopY(e){ const s=e.size||20; return e.y-s*1.66-38; }   // vành rổ nằm TRÊN thanh máu (lưới không đè vạch máu)
function _lbHoopXf(q){ const e=q.tg; if(e && !e.dead){ q.s=e.size||20; q.x=e.x; q.y=_lbHoopY(e); }
  const s=q.s, R=s*0.55, pop=Math.min(1,q.t/7), sc=pop<1?1.12*(1-Math.pow(1-pop,3)):1, al=q.end>=0?Math.max(0,1-(q.t-q.end)/16):1;
  const sw=q.sw>=0?q.t-q.sw:-1, wob=sw>=0?Math.sin(sw*0.9)*Math.exp(-sw*0.12)*0.16:0, pull=sw>=0?Math.max(0,Math.sin(Math.min(1,sw/10)*Math.PI))*0.7:0;
  if(al<=0 || q.t<0) return null; ctx.globalAlpha*=al; ctx.translate(q.x,q.y); ctx.scale(sc,sc); ctx.rotate(wob); return {R,s,pull}; }
function _lbHoopBoard(q){ ctx.save(); const X=_lbHoopXf(q); if(X){ const R=X.R, lw=Math.max(1.5,X.s*0.045);   // bảng rổ (vẽ TRƯỚC bóng → bóng bay ngang qua trước bảng)
    ctx.fillStyle='rgba(255,255,255,0.93)'; ctx.strokeStyle='#1c1c1c'; ctx.lineWidth=lw; ctx.fillRect(-R*1.55,-R*2.05,R*3.1,R*1.85); ctx.strokeRect(-R*1.55,-R*2.05,R*3.1,R*1.85);
    ctx.strokeStyle='#e5432c'; ctx.lineWidth=lw*1.2; ctx.strokeRect(-R*0.55,-R*1.35,R*1.1,R*0.85);   // ô ngắm đỏ
    ctx.fillStyle='#8a8a8a'; ctx.fillRect(-R*0.12,-R*0.25,R*0.24,R*0.3); }   // giá đỡ vành
  ctx.restore(); }
function _lbSpFx(q,u,C){ ctx.save();
  if(q.k==='huss' && q.m){ const T=q.m; if(T.dead){ ctx.restore(); return; } const s=T.size, d=q.n-1, mx=T.x, my=T.y+s*0.22, x=mx+d*s*(0.25+0.95*u), y=my-s*(0.15+1.35*u)+Math.abs(d)*s*0.25*u;   // 😏 trong bụng Troll Face: chữ VĂNG RA TỪ MIỆNG nó (toả trái / thẳng / phải)
    ctx.globalAlpha=Math.max(0,u<0.15?u/0.15:1-(u-0.15)/0.85); ctx.font=`900 ${Math.round(s*0.3)}px Impact, Arial Black, sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.lineWidth=s*0.075; ctx.strokeStyle='#2a1600'; ctx.strokeText('HUSS',x,y); ctx.fillStyle='#fff4d6'; ctx.fillText('HUSS',x,y); }
  else if(q.k==='huss'){ const f=q.f; if(!f || f.dead){ ctx.restore(); return; } const fc=_lbFace(f), s=f.size, P=_lbSpPose(f), x=f.x+P.ox+(q.n-1)*s*0.75*fc-fc*s*0.15, y=f.y+P.oy-s*1.75-(q.n%2)*s*0.28-u*s*0.55;   // 3 chữ toả 3 chỗ TRÊN thanh máu, bay lên rồi tan
    ctx.globalAlpha=Math.max(0,u<0.2?u/0.2:1-(u-0.2)/0.8); ctx.font=`900 ${Math.round(s*0.36)}px Impact, Arial Black, sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.lineWidth=s*0.09; ctx.strokeStyle='#2a1600'; ctx.strokeText('HUSS',x,y); ctx.fillStyle='#fff4d6'; ctx.fillText('HUSS',x,y); }
  else if(q.k==='dust'){ const a=Math.max(0,0.32*(1-u)); ctx.fillStyle=`rgba(190,170,140,${a})`;
    for(const d of [-1,1]){ ctx.beginPath(); ctx.ellipse(q.x+d*(6+18*u),q.y,8+10*u,3+3*u,0,0,Math.PI*2); ctx.fill(); } }
  else if(q.k==='spike'){ const FZ=LB_SP_FREEZE, frz=q.t<FZ, out=frz?0:(q.t-FZ)/(q.T-FZ), x=q.x, y=q.y, seed=Math.floor(q.t/2);
    if(q.t<2){ ctx.fillStyle='rgba(255,252,235,0.75)'; ctx.fillRect(C[0],C[1],C[2],C[3]); }   // chớp trắng đúng cú đập
    else if(q.t<6){ ctx.fillStyle='rgba(20,8,0,0.45)'; ctx.fillRect(C[0],C[1],C[2],C[3]); }   // khung impact tối → bóng + sao nổi bật
    ctx.globalCompositeOperation='lighter';
    const fade=Math.max(0,1-out);
    for(let k=0;k<18;k++){ const a=k*Math.PI/9+(_skH(seed*31+k)-0.5)*0.25, r0=22+_skH(seed*7+k)*10, r1=r0+40+_skH(seed*13+k*3)*(frz?110:70);   // vạch tốc độ toả ra, giật theo nhịp 2 khung
      ctx.strokeStyle=`rgba(255,${200+Math.round(55*_skH(k))},150,${0.85*fade})`; ctx.lineWidth=1.5+_skH(seed+k*5)*3; ctx.beginPath(); ctx.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0); ctx.lineTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1); ctx.stroke(); }
    const R=(frz?62+6*Math.sin(q.t*1.3):62*fade); ctx.fillStyle=`rgba(255,250,225,${0.95*fade})`; _lbStar(x,y,R,0.12,0.16); ctx.fillStyle=`rgba(255,190,90,${0.6*fade})`; _lbStar(x,y,R*0.55,0.12+Math.PI/4,0.22);   // sao 4 cánh
    const g=ctx.createRadialGradient(x,y,0,x,y,46); g.addColorStop(0,`rgba(255,255,240,${0.9*fade})`); g.addColorStop(1,'rgba(255,150,40,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,46,0,Math.PI*2); ctx.fill();
    if(frz && q.aim){ const L=40+q.t*9; ctx.strokeStyle=`rgba(255,235,180,${0.35+0.4*q.t/FZ})`; ctx.lineWidth=3; ctx.setLineDash([10,8]); ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+Math.cos(q.a)*L,y+Math.sin(q.a)*L); ctx.stroke(); ctx.setLineDash([]); } }   // 🏐 vạch ngắm thẳng mặt địch (chỉ cú ĐẬP THẲNG)   // vạch ngắm thẳng mặt địch, dài dần trong lúc khựng
  else if(q.k==='sphit'){ const fade=1-u, x=q.x, y=q.y; ctx.globalCompositeOperation='lighter';
    const g=ctx.createRadialGradient(x,y,0,x,y,70*(0.6+u)); g.addColorStop(0,`rgba(255,255,235,${fade})`); g.addColorStop(1,'rgba(255,140,40,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,70*(0.6+u),0,Math.PI*2); ctx.fill();
    ctx.fillStyle=`rgba(255,250,225,${fade})`; _lbStar(x,y,55*(1-u*0.6),q.a,0.15);
    for(let k=0;k<10;k++){ const a=q.a+Math.PI+(k-4.5)*0.28, r0=20+u*40, r1=r0+30*fade+10; ctx.strokeStyle=`rgba(255,220,150,${0.9*fade})`; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0); ctx.lineTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1); ctx.stroke(); } }   // tia văng ngược về phía bóng tới
  else if(q.k==='hoop'){ const X=_lbHoopXf(q); if(!X){ ctx.restore(); return; } const R=X.R, s=X.s, pull=X.pull, nw=R*(0.55-0.15*pull), nb=R*(1.2+pull);   // lưới + vành (vẽ SAU bóng → bóng lọt vào lưới)
    ctx.strokeStyle='rgba(255,255,255,0.95)'; ctx.lineWidth=Math.max(1,s*0.028); ctx.lineJoin='round'; ctx.beginPath();
    for(let i=0;i<=6;i++){ const x0=-R+2*R*i/6, x1=-nw+2*nw*i/6; ctx.moveTo(x0,0); ctx.lineTo(x1,nb); }
    for(let j=1;j<=3;j++){ const yy=nb*j/3.2, ww=R+(nw-R)*j/3.2; ctx.moveTo(-ww,yy); for(let i=1;i<=6;i++) ctx.lineTo(-ww+2*ww*i/6,yy+(i%2?nb*0.06:0)); }
    ctx.stroke();
    ctx.strokeStyle='#ff6a13'; ctx.lineWidth=Math.max(2.5,s*0.085); ctx.beginPath(); ctx.ellipse(0,0,R,R*0.26,0,0,Math.PI*2); ctx.stroke();   // vành cam
    ctx.strokeStyle='rgba(120,40,0,0.6)'; ctx.lineWidth=Math.max(1,s*0.03); ctx.beginPath(); ctx.ellipse(0,R*0.03,R,R*0.26,0,0.1,Math.PI-0.1); ctx.stroke(); }
  else if(q.k==='dunk'){ const a=Math.max(0,0.45*(1-u)), s=q.s;   // bụi bung dẹt dưới chân địch bị úp rổ (không nứt sàn)
    ctx.fillStyle=`rgba(200,180,150,${a})`; for(let k=0;k<8;k++){ const d=k<4?-1:1, m=k%4, rx=q.x+d*(s*0.3+s*(0.45+0.25*m)*Math.pow(u,0.6)), ry=q.y-(m%2)*s*0.06-u*s*0.12*(m+1)*0.3; ctx.beginPath(); ctx.ellipse(rx,ry,s*(0.18+0.1*u),s*(0.08+0.05*u),0,0,Math.PI*2); ctx.fill(); }
    ctx.strokeStyle=`rgba(255,235,200,${a})`; ctx.lineWidth=Math.max(1.5,s*0.05*(1-u)); ctx.beginPath(); ctx.ellipse(q.x,q.y,s*(0.4+1.3*u),s*(0.12+0.35*u),0,0,Math.PI*2); ctx.stroke(); }
  else if(q.k==='sdtxt'){   // 🏀 chữ SLAM DUNK! kiểu truyện tranh: bật to ra → nảy về cỡ → giữ, nghiêng nhẹ → mờ
    const pop=Math.min(1,q.t/6), sc=pop<1?1.5-0.5*pop:1+0.04*Math.sin(q.t*0.5)*Math.max(0,1-q.t/30), fs=Math.max(18,q.s*0.62), x=Math.max(fs*2.4,Math.min(W-fs*2.4,q.x));
    ctx.globalAlpha=u<0.75?1:Math.max(0,1-(u-0.75)/0.25); ctx.translate(x,Math.max(fs*0.9,q.y-u*q.s*0.3)); ctx.rotate(-0.12); ctx.scale(sc,sc);
    ctx.font=`900 ${Math.round(fs)}px Impact, Arial Black, sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
    ctx.lineWidth=fs*0.28; ctx.strokeStyle='#2a1200'; ctx.strokeText('SLAM DUNK!',0,0); ctx.lineWidth=fs*0.1; ctx.strokeStyle='#fff3d6'; ctx.strokeText('SLAM DUNK!',0,0);
    ctx.fillStyle='#ff7a12'; ctx.fillText('SLAM DUNK!',0,0); }
  else if(q.k==='dball'){ const bi=LB_IMG.BALL; if(bi.complete && bi.naturalWidth){ const FZ=LB_SP_FREEZE, k=q.t<FZ?0:Math.min(1,(q.t-FZ)/Math.max(1,q.T-FZ)), y=q.y0-LB_SP_R*0.4+(q.y1-q.y0+LB_SP_R*0.4)*k*k, sq=q.t<FZ?0.12*Math.sin(q.t*0.8):0;   // 🏀 bóng kẹt trong vành lúc khựng → tụt qua lưới
      ctx.translate(q.x,y); ctx.scale(1+sq,1-sq); ctx.rotate(q.t*0.25); ctx.drawImage(bi,-LB_SP_R,-LB_SP_R,LB_SP_R*2,LB_SP_R*2); } }
  else if(q.k==='rico'){ q.x+=q.vx; q.y+=q.vy; q.vy+=0.6; const bi=LB_IMG.BALL; if(bi.complete && bi.naturalWidth){ ctx.globalAlpha=Math.max(0,1-u); ctx.translate(q.x,q.y); ctx.rotate(q.t*0.5); ctx.drawImage(bi,-LB_SP_R,-LB_SP_R,LB_SP_R*2,LB_SP_R*2); } }   // bóng nảy bật ra sau cú trúng
  ctx.restore(); }
function _lbDrawTop(){
  const bi=LB_IMG.BALL;
  // 🏀 (anh 25/11) ảnh dạng thường KHÔNG còn cầm bóng — bóng chỉ hiện trong tay lúc NGẢ NGƯỜI LẤY ĐÀ, tới khung bật người thì rời tay bay đi (_lbRelease)
  if(bi.complete && bi.naturalWidth) for(const f of fighters){ if(f.type!=='lebronsunshine' || f.dead || f._lbSun || f._lbMeme>0 || !(f._lbThrowT>0)) continue;
    const t=LB_THROW_T-f._lbThrowT; if(t>=LB_THROW_REL) continue;
    const u=t/LB_THROW_REL, fc=_lbFace(f), s=f.size, rot=-0.14*u*fc, dx=fc*s*0.95, dy=-s*0.32;   // cùng phép ngả người của hoạt cảnh (xoay quanh tâm + lùi lại)
    const x=f.x-s*0.14*u*fc+dx*Math.cos(rot)-dy*Math.sin(rot), y=f.y+dx*Math.sin(rot)+dy*Math.cos(rot), r=13*Math.min(1,(t+1)/3);
    ctx.save(); ctx.translate(x,y); ctx.rotate(-u*0.6*fc); ctx.drawImage(bi,-r,-r,r*2,r*2); ctx.restore(); }
  if(bi.complete && bi.naturalWidth) for(const f of fighters){ if(f.type!=='lebronsunshine' || f.dead || !(f._lbSpT>0) || f._lbSpT>=LB_SP_SLAM) continue;   // 🏐 bóng đang chài qua lại / tung lên
    const B=_lbSpBall(f); if(!B) continue; const r=LB_SP_R; ctx.save(); ctx.translate(B.x,B.y); ctx.scale(1+0.28*B.sq,1-0.3*B.sq); ctx.rotate(f._lbSpT*0.32*_lbFace(f)); ctx.drawImage(bi,-r,-r,r*2,r*2); ctx.restore(); }
  for(const q of lbFx) if(q.k==='hoop') _lbHoopBoard(q);   // 🏀 bảng rổ nằm SAU bóng
  for(const q of lbFx) if(q.k==='dball' && q.t>=0) _lbSpFx(q,q.t/q.T,null);   // bóng úp rổ: sau bảng, TRƯỚC lưới + vành (lọt vào lưới)
  if(bi.complete && bi.naturalWidth) for(const f of fighters){ const J=f._lbLeap; if(f.type!=='lebronsunshine' || f.dead || !J || J.ph!=='fly') continue;   // 🏀 bóng giơ cao trong tay lúc bay tới rổ
    const s=f.size, fc=_lbFace(f), r=LB_SP_R, a=fc*(0.12+0.18*(J.k||0)), lx=fc*s*0.35, ly=-s*1.05, x=f.x+lx*Math.cos(a)-ly*Math.sin(a), y=f.y+lx*Math.sin(a)+ly*Math.cos(a);
    ctx.save(); ctx.translate(x,y); ctx.rotate(tick*0.3*fc); ctx.drawImage(bi,-r,-r,r*2,r*2); ctx.restore(); }
  for(const b of lbBalls){ if(!b.sp || b.tr.length<4) continue; const n=b.tr.length>>1;   // 🏐 vệt lửa sau bóng đập
    ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
    for(let k=1;k<n;k++){ const w=k/n; ctx.strokeStyle=`rgba(255,${150+Math.round(90*w)},60,${0.55*w})`; ctx.lineWidth=b.r*1.8*w; ctx.beginPath(); ctx.moveTo(b.tr[k*2-2],b.tr[k*2-1]); ctx.lineTo(b.tr[k*2],b.tr[k*2+1]); ctx.stroke(); }
    const g=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r*2.6); g.addColorStop(0,'rgba(255,240,200,0.7)'); g.addColorStop(1,'rgba(255,140,40,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(b.x,b.y,b.r*2.6,0,Math.PI*2); ctx.fill(); ctx.restore(); }
  for(const b of lbBalls){ if(!(bi.complete && bi.naturalWidth)) break; ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(b.spin); ctx.drawImage(bi,-b.r,-b.r,b.r*2,b.r*2); ctx.restore(); }
  const FL=LB_IMG.FLARE, flOk=FL.complete && FL.naturalWidth;
  for(let i=lbFx.length-1;i>=0;i--){ const q=lbFx[i]; q.t++; if(q.t>=q.T){ lbFx.splice(i,1); continue; } const u=q.t/q.T, f=q.f, C=_fxCoverRect(1.3);
    if(q.k==='huss'||q.k==='dust'||q.k==='spike'||q.k==='sphit'||q.k==='rico'||q.k==='hoop'||q.k==='dunk'||q.k==='sdtxt'||q.k==='dball'){ if(q.k==='dball') continue; if(q.t>=0) _lbSpFx(q,u,C); continue; }
    ctx.save(); ctx.globalCompositeOperation='lighter';
    if(q.k==='charge'){ for(let k=0;k<18;k++){ const a=k*0.349+tick*0.02, p=((q.t*0.04+_skH(k*3.7))%1), d=f.size*(6-5.2*p), L=f.size*0.9*(1-p);   // tia sáng bị hút vào mặt
        ctx.strokeStyle=`rgba(255,240,190,${0.7*p})`; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d); ctx.lineTo(f.x+Math.cos(a)*(d-L),f.y+Math.sin(a)*(d-L)); ctx.stroke(); }
      ctx.fillStyle=`rgba(255,245,220,${0.18*u})`; ctx.fillRect(C[0],C[1],C[2],C[3]);   // cả sân sáng dần
      if(flOk){ const sz=f.size*(1.5+2*u); ctx.globalAlpha=0.6*u; ctx.translate(f.x,f.y); ctx.rotate(tick*0.03); ctx.drawImage(FL,-sz,-sz,sz*2,sz*2); } }
    if(q.k==='flash'){ const a=u<0.08?1:Math.max(0,1-(u-0.08)/0.6);
      ctx.fillStyle=`rgba(255,253,240,${Math.min(1,a*1.05)})`; ctx.fillRect(C[0],C[1],C[2],C[3]);   // trắng xoá
      if(flOk){ const sz=Math.max(C[2],C[3])*(0.5+1.4*Math.sqrt(u)); ctx.globalAlpha=Math.min(1,(1-u)*1.4); ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(u*0.6); ctx.drawImage(FL,-sz,-sz,sz*2,sz*2); ctx.restore(); }
      ctx.globalAlpha=1; ctx.strokeStyle=`rgba(255,240,200,${0.8*(1-u)})`; ctx.lineWidth=8*(1-u)+2; ctx.beginPath(); ctx.arc(f.x,f.y,Math.max(C[2],C[3])*u,0,Math.PI*2); ctx.stroke(); }   // sóng sáng
    if(q.k==='sunrise'){ const a=1-u, R=f.size*(1.5+7*u), g=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,R); g.addColorStop(0,`rgba(255,255,240,${a})`); g.addColorStop(1,'rgba(255,200,80,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(f.x,f.y,R,0,Math.PI*2); ctx.fill();
      if(flOk){ const sz=f.size*(2+5*u); ctx.globalAlpha=a; ctx.drawImage(FL,f.x-sz,f.y-sz,sz*2,sz*2); } }
    ctx.restore(); }
  for(const f of fighters){ if(f.type!=='lebronsunshine' || f.dead || !f._lbSun) continue; const S=f._lbSun;   // ☀☀ vạch còn lại
    for(let k=0;k<LB_LIVES;k++){ const on=k<S.lives, x=f.x+(k-(LB_LIVES-1)/2)*22, y=f.y+f.size*1.9; ctx.save(); ctx.globalAlpha=on?1:0.25; ctx.font='bold 18px serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('☀️',x,y); ctx.restore(); } }
  for(const u of fighters){ if(u.dead) continue;
    if(u._lbBlind!=null && tick-u._lbBlind<LB_BLIND_T){ const k=1-(tick-u._lbBlind)/LB_BLIND_T; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle=`rgba(255,250,220,${0.85*k})`;   // ✨ đang loá
      for(let j=0;j<3;j++){ const a=tick*0.15+j*2.1, x=u.x+Math.cos(a)*u.size*0.5, y=u.y-u.size*0.55+Math.sin(a)*u.size*0.18, r=u.size*0.16*(0.6+0.4*Math.sin(tick*0.3+j));
        ctx.beginPath(); ctx.moveTo(x,y-r); ctx.lineTo(x+r*0.25,y-r*0.25); ctx.lineTo(x+r,y); ctx.lineTo(x+r*0.25,y+r*0.25); ctx.lineTo(x,y+r); ctx.lineTo(x-r*0.25,y+r*0.25); ctx.lineTo(x-r,y); ctx.lineTo(x-r*0.25,y-r*0.25); ctx.closePath(); ctx.fill(); } ctx.restore(); }
    if(u._lbBurnT!=null && tick-u._lbBurnT<16){ ctx.save(); ctx.globalCompositeOperation='lighter'; for(let j=0;j<5;j++){ const x=u.x+(_skH(tick+j*7+u.x)-0.5)*u.size*1.2, y=u.y+u.size*0.4-((tick*2+j*13)%40)/40*u.size*1.4, r=u.size*0.15;   // 🔥 bị thiêu
        const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,'rgba(255,240,170,0.9)'); g.addColorStop(1,'rgba(255,120,20,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); } ctx.restore(); } } }
// 💥 lớp TRÊN meme: kiếm khí đang bay + vết cắt trúng + vụ nổ Gundam
function _gdDrawTop(){
  for(const q of gdQi){ const fade=Math.min(1,(q.T-q.t)/8), ca=Math.cos(q.a), sa=Math.sin(q.a), n=q.tr.length>>1;
    for(let k=n-1;k>=0;k--){ const x=q.tr[k*2], y=q.tr[k*2+1]; _gdQiShape(x,y,q.a,q.r,0.22*(1-k/n)*fade); }   // dư ảnh phía sau
    _gdQiShape(q.x,q.y,q.a,q.r,fade); }
  for(let i=gdBooms.length-1;i>=0;i--){ const b=gdBooms[i]; b.t++; if(b.t>=b.T){ gdBooms.splice(i,1); continue; } const u=b.t/b.T;
    if(b.k==='zap'){ ctx.save(); ctx.globalCompositeOperation='lighter'; const a=1-u, r=30*(0.5+u); const zg=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,r); zg.addColorStop(0,`rgba(235,245,255,${a})`); zg.addColorStop(1,'rgba(70,140,255,0)'); ctx.fillStyle=zg; ctx.beginPath(); ctx.arc(b.x,b.y,r,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle=`rgba(180,220,255,${a})`; ctx.lineWidth=2; for(let k=0;k<7;k++){ const aa=b.a+Math.PI/2+(k-3)*0.45, l=r*(0.8+0.6*_skH(k+b.x)); ctx.beginPath(); ctx.moveTo(b.x,b.y); ctx.lineTo(b.x+Math.cos(aa)*l,b.y+Math.sin(aa)*l); ctx.stroke(); } ctx.restore(); continue; }
    if(b.k==='cut'){ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.translate(b.x,b.y); ctx.rotate(b.a+Math.PI/2); const l=44*(0.6+u), a=1-u;
      ctx.strokeStyle=`rgba(255,80,90,${0.6*a})`; ctx.lineWidth=9*a+1; ctx.beginPath(); ctx.moveTo(-l,0); ctx.lineTo(l,0); ctx.stroke(); ctx.strokeStyle=`rgba(255,255,255,${a})`; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(-l,0); ctx.lineTo(l,0); ctx.stroke(); ctx.restore(); continue; }
    _gdBoomDraw(b,u); } }
function _gdQiShape(x,y,a,r,al){ if(al<=0.01) return; ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.globalCompositeOperation='lighter';
  const path=(R,sp)=>{ ctx.beginPath(); ctx.arc(0,0,R,-sp,sp); ctx.arc(-R*0.45,0,R*0.88,sp*0.9,-sp*0.9,true); ctx.closePath(); };   // trăng khuyết
  ctx.fillStyle=`rgba(255,30,50,${0.35*al})`; path(r*1.15,1.25); ctx.fill();
  ctx.fillStyle=`rgba(255,90,90,${0.8*al})`; path(r,1.15); ctx.fill();
  ctx.fillStyle=`rgba(255,240,240,${al})`; path(r*0.9,0.95); ctx.save(); ctx.clip(); ctx.beginPath(); ctx.arc(0,0,r*0.9,-1,1); ctx.arc(-r*0.12,0,r*0.86,1,-1,true); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.restore(); }
// 🔥 vụ nổ Gundam: loé trắng → cầu lửa nở → khói cuộn bốc lên + sóng xung kích trên sàn + tàn lửa văng · băm _skH (không đụng Math.random)
function _gdBoomDraw(b,u){ const H=b.H, e=1-Math.pow(1-Math.min(1,u*2.2),3), h=k=>_skH(b.sd+k*1.618);
  ctx.save();
  ctx.globalAlpha=Math.max(0,0.5*(1-u*1.5)); ctx.fillStyle='#1a0d06'; ctx.beginPath(); ctx.ellipse(b.x,b.feet,H*0.5*e,H*0.12*e,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;   // vết cháy xém
  if(b.t<7){ ctx.globalCompositeOperation='lighter'; const fr=H*(0.6+b.t*0.15), fg=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,fr); fg.addColorStop(0,`rgba(255,255,255,${1-b.t/7})`); fg.addColorStop(1,'rgba(255,230,180,0)'); ctx.fillStyle=fg; ctx.beginPath(); ctx.arc(b.x,b.y,fr,0,Math.PI*2); ctx.fill(); ctx.globalCompositeOperation='source-over'; }
  ctx.strokeStyle=`rgba(255,240,220,${Math.max(0,0.8*(1-u*2))})`; ctx.lineWidth=5*(1-u)+1; ctx.beginPath(); ctx.ellipse(b.x,b.feet,H*1.7*e,H*0.4*e,0,0,Math.PI*2); ctx.stroke();   // sóng xung kích
  for(let k=0;k<16;k++){ const a=h(k)*Math.PI*2, d=H*(0.15+0.55*h(k+40))*e, x=b.x+Math.cos(a)*d, y=b.y+Math.sin(a)*d*0.7-u*H*0.45*h(k+80), r=H*(0.14+0.16*h(k+120))*(0.5+e), al=Math.max(0,0.75*(1-u)); if(al<=0) continue;   // khói cuộn
    const sg=ctx.createRadialGradient(x,y,0,x,y,r); sg.addColorStop(0,`rgba(60,48,44,${al})`); sg.addColorStop(1,'rgba(40,32,30,0)'); ctx.fillStyle=sg; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }
  const fa=Math.max(0,1-Math.max(0,u-0.25)/0.45); if(fa>0){ ctx.globalCompositeOperation='lighter';   // cầu lửa nhiều lớp
    for(let k=0;k<7;k++){ const a=h(k+200)*Math.PI*2, d=H*0.22*e*h(k+230), x=b.x+Math.cos(a)*d, y=b.y+Math.sin(a)*d-u*H*0.15, r=H*(0.3+0.25*h(k+260))*e, fg=ctx.createRadialGradient(x,y,0,x,y,r);
      fg.addColorStop(0,`rgba(255,250,215,${fa})`); fg.addColorStop(0.35,`rgba(255,180,60,${0.85*fa})`); fg.addColorStop(0.7,`rgba(230,70,20,${0.55*fa})`); fg.addColorStop(1,'rgba(120,20,0,0)'); ctx.fillStyle=fg; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }
    for(let k=0;k<26;k++){ const a=h(k+300)*Math.PI*2, sp=H*(0.9+1.4*h(k+330))*0.025, tt=b.t, x=b.x+Math.cos(a)*sp*tt, y=b.y+Math.sin(a)*sp*tt+0.03*tt*tt; ctx.fillStyle=`rgba(255,${180+((k*37)%70)},90,${fa})`; ctx.beginPath(); ctx.arc(x,y,1.6+2*h(k+360),0,Math.PI*2); ctx.fill(); } }   // tàn lửa văng
  ctx.restore(); }
// hòm đồ + Gundam đang lắp dở// hòm đồ + Gundam đang lắp dở + bộ phận đang bay + mảnh vỡ (vẽ DƯỚI các meme)
function _gdDrawSites(){ for(const f of fighters){ if(f.type!=='mechaniccat' || f.dead || !f._gd) continue; const g=f._gd, H=_gdH(f);
  if(g.debris){ for(let i=g.debris.length-1;i>=0;i--){ const d=g.debris[i]; d.t++; d.x+=d.vx; d.y+=d.vy; d.vy+=0.35; d.r+=d.vr; if(d.t>60){ g.debris.splice(i,1); continue; }
      const m=GD_META[d.k], k=d.H/GD_IH; ctx.save(); ctx.globalAlpha=Math.min(1,(60-d.t)/20); ctx.translate(d.x,d.y); ctx.rotate(d.r); ctx.scale(k*(d.fl?-1:1),k); if(GD_IMG[d.k].naturalWidth) ctx.drawImage(GD_IMG[d.k],-m.w/2,-m.h/2,m.w,m.h); ctx.restore(); } }
  if(g.on) continue; const c=g.crate; if(!c) continue; const st=_gdSite(f);
  if(g.stage>0){ const fl=g.flash!=null && tick-g.flash<8;
    if(fl){ ctx.save(); ctx.filter='brightness(2.2)'; }
    if(g.model===2) _gd2DrawBand(st.x,st.y,H,0,GD2_BANDS[g.stage-1],1,true);   // mẫu 2: hiện dần từ chân lên, mép trên có vạch quét sáng
    else _gdDrawRig(st.x,st.y,H,false,{},new Set(GD_STAGES.slice(0,g.stage).flat()));
    if(fl){ ctx.filter='none'; ctx.restore(); } }
  if(g.fly){ const u=Math.min(1,g.fly.t/GD_FLY), e=1-Math.pow(1-u,3), sx=c.x, sy=c.y-20, x=sx+(g.fly.tx-sx)*e, y=sy+(g.fly.ty-sy)*e-Math.sin(u*Math.PI)*H*0.35;   // 🚀 bộ phận bay vọt lên, xoay tròn rồi khớp vào
    if(g.model===2){ const lo=g.stage?GD2_BANDS[g.stage-1]:0, hi=GD2_BANDS[g.stage], sc=0.35+0.65*e; ctx.save(); ctx.translate(x,y); ctx.rotate((1-e)*Math.PI*2.2); ctx.scale(sc,sc); ctx.translate(-st.x,-(st.y-H*(lo+hi)/2)); _gd2DrawBand(st.x,st.y,H,lo,hi,1,false); ctx.restore(); }
    else for(const n of g.fly.parts){ const m=GD_META[n], k=H/GD_IH*(0.35+0.65*e), [px,py]=_gdMap(st.x,st.y,H,false,m.x+m.w/2,m.y+m.h/2), ox=(px-g.fly.tx)*e, oy=(py-g.fly.ty)*e;
      ctx.save(); ctx.translate(x+ox,y+oy); ctx.rotate((1-e)*Math.PI*2.2); ctx.scale(k,k); if(GD_IMG[n].naturalWidth) ctx.drawImage(GD_IMG[n],-m.w/2,-m.h/2,m.w,m.h); ctx.restore();
      ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle=`rgba(255,220,120,${0.5*(1-u)})`; ctx.beginPath(); ctx.arc(x+ox,y+oy,H*0.08,0,Math.PI*2); ctx.fill(); ctx.restore(); } }
  if(g.board>0){ const u=1-g.board/GD_BOARD, [cx,cy]=_gdMap(st.x,st.y,H,false,GD_CHEST[0],GD_CHEST[1]); ctx.save(); ctx.globalCompositeOperation='lighter';   // ⚡ mắt loé + cột sáng hút mèo vào buồng lái
    const gr=ctx.createRadialGradient(cx,cy,0,cx,cy,H*0.5*u+10); gr.addColorStop(0,`rgba(255,255,220,${0.8*u})`); gr.addColorStop(1,'rgba(255,200,80,0)'); ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(cx,cy,H*0.5*u+10,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle=`rgba(255,240,180,${0.7*u})`; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(f.x,f.y); ctx.lineTo(cx,cy); ctx.stroke(); ctx.restore(); }
  // hòm đồ (thả dù) nằm trước chân Gundam
  if(MECH_CRATE_IMG.naturalWidth){ const drop=c.drop>0?c.drop/78:0, cy=c.y-drop*H*1.2, s=46;
    if(drop>0 && MECH_PARACHUTE_IMG.naturalWidth) ctx.drawImage(MECH_PARACHUTE_IMG,c.x-s*0.9,cy-s*2.1,s*1.8,s*1.6);
    ctx.save(); ctx.globalAlpha=0.3; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(c.x,c.y+s*0.4,s*0.6,s*0.14,0,0,Math.PI*2); ctx.fill(); ctx.restore();
    ctx.drawImage(MECH_CRATE_IMG,c.x-s/2,cy-s/2,s,s);
    if(drop<=0){ ctx.save(); ctx.strokeStyle=`rgba(255,213,79,${0.35+0.2*Math.sin(tick*0.1)})`; ctx.setLineDash([6,6]); ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(c.x,c.y+8,f.size+56,(f.size+56)*0.45,0,0,Math.PI*2); ctx.stroke(); ctx.restore();   // vòng vùng chạm
      ctx.save(); ctx.font='bold 10px "Press Start 2P",monospace'; ctx.textAlign='center'; ctx.fillStyle='#ffd54f'; ctx.strokeStyle='#000'; ctx.lineWidth=3; const tx=`${g.stage}/4`; ctx.strokeText(tx,c.x,c.y-s*0.75); ctx.fillText(tx,c.x,c.y-s*0.75); ctx.restore(); } } } }
