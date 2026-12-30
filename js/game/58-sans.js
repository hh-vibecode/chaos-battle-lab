// ===================== 💀 SANS - THE UNKNOWN (anh 20/11) =====================
// • VÀO TRẬN = THẾ GIỚI UNDERTALE: nền đen tuyền, sàn là khung trắng, thanh máu vàng / đỏ / KR tím. Sans ở dạng pixel trắng đen (cắt từ ảnh HUD anh gửi).
// • Vào trận 8s (anh 20/11: không cần xuống ngưỡng máu): cả màn hình Undertale NỨT rồi VỠ TAN thành mảnh kính như tỉnh giấc → sàn tím cũ hiện lại, Sans "thoát ra thế giới thật":
//   dạng thổi kèn trombone (3 khung GPT vẽ từ ảnh anh gửi, kéo / đẩy ống trượt theo nhịp), bản Megalovania sax (anh tải) bắt đầu.
//   Bass vào (giây 7.8) → Electric Guitar Cat hiện góc dưới-phải chơi CÙNG BÀI (bản metal của nó, lệch đo được 0.04s, tự bám giờ bản sax).
//   Trống vào (giây 15.8) → Bongo Cat hiện góc dưới-trái gõ đúng phách (120 BPM, phách đầu 0.29s — đo từ file).
//   Từ lúc đó mọi địch (cả quân triệu hồi) bị LỬA XANH LAM thiêu tới hết trận: 20 máu / giây.
// • CHỈ nhận dame từ đòn CẬN CHIẾN (thân địch / quân triệu hồi sát người lúc trúng). Đạn, tia, nổ, cháy, độc… → MISS.
//   Đạn bay tới gần thì lách nhẹ sang bên cho đạn sượt qua; đạn dò đường bay xuyên người.
// • Mỗi 5s — KHUNG HÌNH kiểu Projection Sorcery của Naoya (anh 20/11: gói trong 1s, 12 bước): cả sân đóng băng 1s; Sans vạch sẵn 12 bước rồi đi trọn
//   12 bước đó trong 0.7s, mỗi bước để lại 1 ẢO ẢNH (không khung — anh 20/11); bước cuối = chỗ xa địch nhất → ảo ảnh tan, hết đóng băng.
// • Tới chỗ mới: lần thứ n gọi n đầu rồng Gaster Blaster (tối đa 6) NGOÀI mép sàn; mỗi đầu BÁM địch suốt lúc tích tụ 1s (ngắm đón đầu theo hướng chạy,
//   chốt 0.1s trước khi bắn — anh 20/11) rồi bắn tia plasma trắng khổng lồ 100 dame.
// • Địch thua Sans: CHÁY THÀNH TRO (bạc màu, rã thành bụi từ trên xuống, để lại đống tro) thay vì vỡ mảnh; tiếng bụi Undertale.
const SX_TP_CD=300, SX_FRZ=60, SX_PLAN=6, SX_RUN=42, SX_STEPS=12, SX_BREAK=50;   // anh 20/11: đóng băng + dịch chuyển gói trong 1s, 12 bước cho đỡ rối
const SX_GB_CHG=60, SX_GB_FIRE=34, SX_GB_OUT=22, SX_GB_DMG=100, SX_GB_CD=240, SX_GB_MAX=12, SX_DODGE=25, SX_DOT_GAP=30, SX_GB_BURN=240, SX_GB_JAW=0.833, SX_GB_MOUTH=0.83, SX_GB_EYE_X=0.309, SX_GB_EYE_Y=0.485;   // anh 25/11: sprite vẽ lại theo ảnh mẫu Gaster Blaster nhìn thẳng (sừng vểnh, vết nứt trán, mắt có con ngươi, răng nanh) —   // anh 24/11: sprite vẽ lại (sọ rồng mõm dài, mắt xếch), to hơn 50%
const SX_REAL_T=480, SX_SLIDE=0.65, SX_SLIDE_N=6;   // né: lướt 0.65 thân người trong 6 khung
const SX_BPM=120, SX_BEAT0=0.29, SX_BASS_AT=7.79, SX_DRUM_AT=15.79, SX_GTR_LAG=0.04;   // đo trên sx_megalovania.mp3 (bản metal piano_megalovania đi sớm hơn 0.04s)
const SX_SHAT_CRACK=9, SX_SHAT_T=64;
const SX_IMG={ PIX:_acImg('assets/img/sans/SX_PIXEL.webp'), GB:_acImg('assets/img/sans/SX_BLASTER.webp'), GBHD:_acImg('assets/img/sans/SX_BLASTER_HD.webp'), PLAY:[0,1,2].map(i=>_acImg('assets/img/sans/SX_PLAY_'+i+'.webp')) };
let sxBlasters=[], sxFx=[], sxTp=null, sxAsh=[], sxShat=null, _sxMus=null, _sxGtr=null, _sxBand=null, _sxWM=null;
const _sxOk=im=>im && im.complete && im.naturalWidth>0;
const _sxBlueBurn=o=>(o.burn||0)>0 && !!o._burnSrc && o._burnSrc.type==='sans';   // 💙 cháy do tia Gaster Blaster = lửa XANH
function _sxS(f){ return f._sx||(f._sx={cd:SX_TP_CD, gb:SX_GB_CD, n:0, dg:SX_DODGE, real:false, flick:0, flickA:0, missT:-99}); }
function _sxUt(){ if(sxShat && sxShat.st==='snap') return true; return fighters.some(f=>f && f.type==='sans' && !(f._sx && f._sx.real)); }
function _sxDomSet(){ const b=document.body, on=_sxUt(); if(b && b.classList.contains('ut-mode')!==on) b.classList.toggle('ut-mode',on); }
// 🎯 anh 24/11: 25 LẦN NÉ cho MỌI dạng dame (cận chiến, đạn, dò đường, tia, nổ, AOE, aura, cháy, độc). Dame liên tục cùng nguồn: tối đa 1 lần né / 0.5s (các nhịp giữa vẫn MISS, không trừ).
function _sxDodgeHit(f,atk,dot){ const S=_sxS(f); if(S.dg<=0) return false;
  if(dot){ const k=atk||'dot', M=S.dotT||(S.dotT=new Map()); if(tick-(M.get(k)??-999)<SX_DOT_GAP) return true; M.set(k,tick); }
  S.dg--; _sxMiss(f,atk); return true; }
function _sxMiss(f,atk){ const S=_sxS(f);
  if(tick-S.missT>14){ S.missT=tick; floatTexts.push({x:f.x,y:f.y-f.size-16,text:'MISS',color:'#bdbdbd',life:30,big:true}); }
  if(atk && atk.x!=null){ const a=Math.atan2(f.y-atk.y,f.x-atk.x)+(Math.random()<0.5?1:-1)*Math.PI/2;
    if(S.flick<=0){ S.flickA=a; S.flick=12; }
    S.slideA=a; S.slideN=SX_SLIDE_N; } }   // 💀 (anh 25/11) né là DỊCH NGƯỜI THẬT sang bên (vuông góc hướng đòn), không chỉ giật hình
function _sxTick(f){ const S=_sxS(f); if(S.flick>0) S.flick--;
  if(S.slideN>0){ S.slideN--; const d=f.size*SX_SLIDE/SX_SLIDE_N; f.x=Math.max(f.size,Math.min(W-f.size,f.x+Math.cos(S.slideA)*d)); f.y=Math.max(f.size,Math.min(H-f.size,f.y+Math.sin(S.slideA)*d)); }   // lướt né trong 6 khung
  S.age=(S.age||0)+1;
  if(!S.real && S.age>=SX_REAL_T && !sxShat){ S.real=true; sxShat={st:'snap',f}; }   // 🪞 anh 20/11: vào trận 8s là tự thoát ra thế giới thật (không cần xuống ngưỡng máu) — cuối khung này chụp màn hình Undertale rồi cho vỡ
  if(f._isHardCC && f._isHardCC()) return;
  if(--S.gb<=0){ if(battleFreezeTimer<=0 && !hitStopFrames && !(sxShat && sxShat.st==='snap')){ S.n=Math.min(SX_GB_MAX,S.n+1); _sxSpawnBlasters(f,S.n); S.gb=SX_GB_CD; } else S.gb=10; } }   // 🐲 anh 24/11: mỗi 4s gọi đầu rồng, mỗi lần thêm 1 đầu (bỏ KHUNG HÌNH lướt — để dành cho Jotajo Cat; _sxStartTp còn giữ code)
// ⏱️ 24 KHUNG HÌNH: chọn chỗ xa địch nhất, vạch 24 bước gấp khúc (Naoya đi thẳng từng đoạn, đổi hướng liên tục)
function _sxStartTp(f){ const u=W/480, foes=fighters.filter(o=>o.team!==f.team && !o.dead).concat(_summonFoes(f.team));
  if(!foes.length) return false;
  let best=null;
  for(let i=0;i<=8;i++) for(let j=0;j<=8;j++){ const x=f.size+12*u+(W-2*f.size-24*u)*i/8, y=f.size+12*u+(H-2*f.size-24*u)*j/8;
    let m=1e9; for(const o of foes) m=Math.min(m,Math.hypot(o.x-x,o.y-y)); m+=Math.random()*30*u; if(!best || m>best.m) best={x,y,m}; }
  const x0=f.x, y0=f.y, dx=best.x-x0, dy=best.y-y0, L=Math.hypot(dx,dy)||1, nx=-dy/L, ny=dx/L, cl=(v,a,b)=>Math.max(a,Math.min(b,v)), pts=[{x:x0,y:y0,a:0}];
  for(let k=1;k<SX_STEPS;k++){ const q=k/SX_STEPS, amp=((26+46*Math.random())*Math.sin(Math.PI*q)+12)*u*(k%2?1:-1);
    pts.push({x:cl(x0+dx*q+nx*amp,f.size,W-f.size), y:cl(y0+dy*q+ny*amp,f.size,H-f.size), a:(Math.random()-0.5)*0.14}); }
  pts.push({x:best.x,y:best.y,a:0});
  sxTp={f,pts,t:0,k:0}; battleFreezeTimer=Math.max(battleFreezeTimer,SX_FRZ); f.vx*=0.3; f.vy*=0.3;
  playSample('se_impact_stop',0.75,0.6); return true; }
function _sxFreezeTick(){ const T=sxTp; if(!T) return; const f=T.f, u=W/480; T.t++;
  if(T.t===SX_PLAN) playSample('se_machdash',0.6);
  if(T.t>=SX_PLAN && T.t<SX_PLAN+SX_RUN){ const k=Math.min(SX_STEPS,1+Math.floor((T.t-SX_PLAN)*SX_STEPS/SX_RUN)); if(k!==T.k){ T.k=k; f.x=T.pts[k].x; f.y=T.pts[k].y; } }
  if(T.t>=SX_FRZ || battleFreezeTimer<=0) _sxEndTp(); }
function _sxEndTp(){ const T=sxTp; if(!T) return; sxTp=null; const f=T.f, p=T.pts[SX_STEPS]; f.x=p.x; f.y=p.y; f.vx=f.vy=0;
  if(f.dead) return; const S=_sxS(f); S.n=Math.min(SX_GB_MAX,S.n+1); _sxSpawnBlasters(f,S.n); }
// 🐲 Gaster Blaster: n đầu NGOÀI mép sàn (trên / dưới — khung dọc chừa nhiều chỗ — hoặc sát 2 mép bên), chốt vị trí địch lúc hiện
function _sxSpawnBlasters(f,n){ const u=W/480, vh=_viewH||H, mY=Math.max(50*u,Math.min(95*u,(vh-H)/2*0.6));
  const foes=fighters.filter(o=>o.team!==f.team && !o.dead), tg=foes.length?foes:_summonFoes(f.team); if(!tg.length) return;
  for(let i=0;i<n;i++){ const o=tg[i%tg.length], sc=i>=tg.length?(Math.random()-0.5)*90*u:0, tx=o.x+sc, ty=o.y+sc*0.7, r=Math.random(); let x,y;
    if(r<0.4){ x=40*u+Math.random()*(W-80*u); y=-mY-Math.random()*20*u; }
    else if(r<0.8){ x=40*u+Math.random()*(W-80*u); y=H+mY+Math.random()*20*u; }
    else { x=r<0.9?-16*u:W+16*u; y=60*u+Math.random()*(H-120*u); }
    sxBlasters.push({f,o,team:f.team,x,y,tx,ty,a:Math.atan2(ty-y,tx-x),t:-i*4,hit:new Set()}); }
  playSample('sx_blaster',n>=3?1:0.85); }
const _sxGbH=()=>138*(W/480), _sxBeamBase=()=>92*(W/480);   // đầu rồng to ×1.5 (anh 24/11); tia giữ bề rộng cũ để vẫn né được như trước
function _sxGbPos(b){ const u=W/480, ca=Math.cos(b.a), sa=Math.sin(b.a); let back=0, rot=0, al=1;
  const e=Math.min(1,Math.max(0,b.t)/12), ee=1-Math.pow(1-e,3); back+=(1-ee)*70*u; rot=(1-ee)*2.4;
  if(b.t>=SX_GB_CHG) back+=Math.min(1,(b.t-SX_GB_CHG)/6)*14*u;
  if(b.t>SX_GB_CHG+SX_GB_FIRE){ const o=(b.t-SX_GB_CHG-SX_GB_FIRE)/SX_GB_OUT; back+=o*o*110*u; al=Math.max(0,1-o); }
  return {x:b.x-ca*back, y:b.y-sa*back, rot, al}; }
function _sxJaw(b){ if(b.t<SX_GB_CHG) return 0.3*Math.max(0,b.t)/SX_GB_CHG; if(b.t<SX_GB_CHG+4) return 0.3+0.7*(b.t-SX_GB_CHG)/4; if(b.t<=SX_GB_CHG+SX_GB_FIRE) return 1; return Math.max(0,1-(b.t-SX_GB_CHG-SX_GB_FIRE)/SX_GB_OUT); }
// 🐲 (anh 25/11) 2 BẢN đầu rồng: PIXEL = đúng ảnh anh gửi (khung Undertale) · NÉT MỊN = lúc Sans đã thoát ra sàn thật. Mỗi bản 1 bộ số đo (tỉ lệ trong ảnh)
const SX_GB_HD={JAW:0.83, MOUTH:0.83, EX:0.314, EY:0.494};   // đo trên SX_BLASTER_HD.webp (GPT vẽ lại nét mịn từ đúng ảnh anh gửi)
function _sxGbV(b){ const hd=b.f && b.f._sx && b.f._sx.real && _sxOk(SX_IMG.GBHD);
  return hd?{im:SX_IMG.GBHD,JAW:SX_GB_HD.JAW,MOUTH:SX_GB_HD.MOUTH,EX:SX_GB_HD.EX,EY:SX_GB_HD.EY,smooth:true}:{im:SX_IMG.GB,JAW:SX_GB_JAW,MOUTH:SX_GB_MOUTH,EX:SX_GB_EYE_X,EY:SX_GB_EYE_Y,smooth:false}; }
function _sxMouth(b){ const P=_sxGbPos(b), gh=_sxGbH(), d=gh*(_sxGbV(b).MOUTH-0.5)+_sxJaw(b)*gh*0.12; return {x:P.x+Math.cos(b.a)*d, y:P.y+Math.sin(b.a)*d}; }
function _sxBeamW(b){ const p=(b.t-SX_GB_CHG)/SX_GB_FIRE; if(p<0||p>1) return 0;
  const env=p<0.1?p/0.1*1.25:p<0.2?1.25-(p-0.1)/0.1*0.25:p<0.7?1:Math.max(0,1-(p-0.7)/0.3);
  return _sxBeamBase()*0.6*env*(1+0.07*Math.sin(b.t*1.9)); }
function _sxBlasterTick(){ const u=W/480;
  for(let i=sxBlasters.length-1;i>=0;i--){ const b=sxBlasters[i]; b.t++; if(b.t<0) continue;
    if(b.t>6 && b.t<SX_GB_CHG-2 && b.t%2===0){ const m=_sxMouth(b), a=Math.random()*6.28, d=(30+Math.random()*30)*u; sxFx.push({k:'chg',b,x:m.x+Math.cos(a)*d,y:m.y+Math.sin(a)*d,t:0,T:12}); }
    if(b.t===SX_GB_CHG){ addShake(7,12); }
    if(b.t>=SX_GB_CHG+2 && b.t<=SX_GB_CHG+24){ const hw=_sxBeamW(b)*0.5, ca=Math.cos(b.a), sa=Math.sin(b.a), m=_sxMouth(b);
      const hitU=o=>{ if(b.hit.has(o)) return; const rx=o.x-m.x, ry=o.y-m.y; if(rx*ca+ry*sa<-(o.size||20)) return;
        if(Math.abs(-rx*sa+ry*ca)<hw+(o.size||20)*0.6){ b.hit.add(o); if(fighters.includes(o)) o.takeDamage(SX_GB_DMG,b.f); else _summonTakeDamage(o,SX_GB_DMG,b.f); if(!o.dead && !(o.hp!==undefined && o.hp<=0)){ o.burn=Math.max(o.burn||0,SX_GB_BURN); o.burnTickCD=30; o._burnDmg=10; o._burnSrc=b.f; } spawnParticles(o.x,o.y,'#e3f2fd',10,false,true); } };
      for(const o of fighters) if(o.team!==b.team && !o.dead) hitU(o);
      for(const o of _summonFoes(b.team)) hitU(o); }
    if(b.t>=SX_GB_CHG+SX_GB_FIRE+SX_GB_OUT) sxBlasters.splice(i,1); } }
function _sxWorldTick(){
  if(sxTp && battleFreezeTimer<=0) _sxEndTp();
  _sxBlasterTick();
  for(let i=sxFx.length-1;i>=0;i--){ const p=sxFx[i]; p.t++; if(p.k==='shard'){ p.x+=p.vx; p.y+=p.vy; p.vy+=0.18*(W/480); p.r+=p.vr; }
    else if(p.k==='chg' && p.b){ const m=_sxMouth(p.b); p.x+=(m.x-p.x)*0.22; p.y+=(m.y-p.y)*0.22; }
    if(p.t>=p.T) sxFx.splice(i,1); }
  for(const A of sxAsh) A.t++; }
// 🖼️ ảnh đang hiện của Sans: dạng pixel (thế giới Undertale) / 3 khung thổi kèn theo NHỊP bài đang phát (ống trượt ra-vào mỗi nửa phách)
function _sxPose(f){ const S=f._sx;
  if(S && S.real && !(sxShat && sxShat.st==='snap' && sxShat.f===f) && _sxOk(SX_IMG.PLAY[0])){
    const a=_sxMus, ct=(a && !a.paused)?a.currentTime:tick/60, seq=[0,1,2,1], k=seq[Math.floor(Math.max(0,ct-SX_BEAT0)/(30/SX_BPM))%4];
    return _sxOk(SX_IMG.PLAY[k])?SX_IMG.PLAY[k]:SX_IMG.PLAY[0]; }
  return _sxOk(SX_IMG.PIX)?SX_IMG.PIX:null; }
function _sxBlit(f,img,x,y,al){ if(!img) return; const cr=img._crop, iw=cr?cr.sw:img.naturalWidth, ih=cr?cr.sh:img.naturalHeight; if(!iw||!ih) return;
  const dh=f.size*2, dw=dh*iw/ih; ctx.save(); ctx.globalAlpha*=al; ctx.translate(x,y); if(f._sxFL) ctx.scale(-1,1); ctx.drawImage(img,-dw/2,-dh/2,dw,dh); ctx.restore(); }
// 🌑 sàn Undertale: đen tuyền + khung trắng dày (vẽ trong _floorDraw, toạ độ world)
function _sxFloorUT(){ if(!_sxUt()) return false; const u=W/480; ctx.save(); ctx.fillStyle='#000'; ctx.fillRect(-W*2,-H*2,W*5,H*5);
  ctx.strokeStyle='#fff'; ctx.lineWidth=4*u; ctx.strokeRect(-2*u,-2*u,W+4*u,H+4*u); ctx.restore(); return true; }
// 🛡️ số lần né còn lại, ngay bên phải thanh máu (chữ pixel trắng; hết né → đỏ "0")
function _sxDodgeTag(f,bx,by,bw,bh){ const n=f._sx.dg; ctx.save(); ctx.font='bold 9px "Press Start 2P",monospace'; ctx.textAlign='center'; ctx.textBaseline='middle';
  const t='MISS '+n, x=f.x, y=_footY(f)+4; ctx.lineWidth=3; ctx.strokeStyle='#000'; ctx.strokeText(t,x,y); ctx.fillStyle=n>0?'#ffffff':'#ff3b3b'; ctx.fillText(t,x,y); ctx.restore(); }
// ❤️ thanh máu kiểu Undertale: đỏ = máu mất · tím KR = vệt tụt dần · vàng = máu còn
function _sxHpBar(f,bx,by,bw,bh){ const pct=Math.max(0,Math.min(1,f.hp/f.maxHp));
  if(f._hpTrail===undefined) f._hpTrail=f.hp; if(f._hpTrail>f.hp) f._hpTrail-=Math.max(1.5,(f._hpTrail-f.hp)*0.06); if(f._hpTrail<f.hp) f._hpTrail=f.hp;
  ctx.fillStyle='#c40000'; ctx.fillRect(bx,by,bw,bh); ctx.fillStyle='#ff00ff'; ctx.fillRect(bx,by,bw*Math.max(0,Math.min(1,f._hpTrail/f.maxHp)),bh);
  ctx.fillStyle='#ffff00'; ctx.fillRect(bx,by,bw*pct,bh); }
// DƯỚI meme: đống tro còn lại + đường vạch sẵn 24 bước
function _sxDrawUnder(){ const u=W/480;
  for(const A of sxAsh){ const k=Math.min(1,Math.max(0,(A.t-14)/60)); if(k<=0) continue; const w=A.dw*0.42*(0.35+0.65*k), h=A.dw*0.09*(0.4+0.6*k), y=A.y+A.dh*0.48;
    ctx.save(); ctx.fillStyle='rgba(150,150,158,0.9)'; ctx.beginPath(); ctx.ellipse(A.x,y,w,h,0,Math.PI,0); ctx.fill();
    ctx.fillStyle='rgba(205,205,212,0.85)'; for(let i=0;i<5;i++){ const xx=A.x+(i-2)*w*0.32, r=h*(0.5+0.4*((i*37)%5)/5); ctx.beginPath(); ctx.arc(xx,y-h*0.25,r,Math.PI,0); ctx.fill(); } ctx.restore(); }
  const T=sxTp; if(!T || T.t>=SX_BREAK) return;
  ctx.save(); ctx.strokeStyle='rgba(255,255,255,0.28)'; ctx.lineWidth=1.2*u; ctx.setLineDash([4*u,5*u]); ctx.beginPath();
  const nShow=Math.min(SX_STEPS,Math.floor(T.t/SX_PLAN*SX_STEPS)+1); for(let k=0;k<=nShow;k++){ const p=T.pts[k]; k?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y); } ctx.stroke(); ctx.restore(); }
// TRÊN meme: khung phim 24 bước · bóng mờ lúc lách đạn · đầu rồng + tia plasma · tro
function _sxDrawOver(){ const u=W/480; _sxWM=ctx.getTransform();
  for(const p of sxFx){ if(p.k!=='ghost') continue; _sxBlit(p.f,p.f._sxImg,p.x,p.y,0.38*(1-p.t/p.T)); }
  const T=sxTp;
  if(T){ const f=T.f, img=f._sxImg, u2=W/480;
    if(T.t<SX_FRZ){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalCompositeOperation='saturation'; ctx.globalAlpha=Math.min(0.85,T.t/6*0.85)*Math.min(1,(SX_FRZ-T.t)/8); ctx.fillStyle='#808080'; ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height); ctx.restore(); }   // ⏸️ cả thế giới đứng hình bạc màu — ảo ảnh của Sans vẫn có màu
    // 👻 ẢO ẢNH ở mỗi bước đã đi (không khung): bước càng cũ càng mờ; hết 24 bước thì tan dần
    const done=T.t>=SX_PLAN+SX_RUN, fadeOut=T.t<SX_BREAK?1:Math.max(0,1-(T.t-SX_BREAK)/(SX_FRZ-SX_BREAK));
    const kMax=done?SX_STEPS:T.k;
    for(let k=0;k<kMax;k++){ const p=T.pts[k], age=kMax-k, al=(0.36-0.018*age)*fadeOut; if(al<=0.03) continue;   // ảo ảnh MỜ hơn hẳn Sans thật (anh 20/11)
      const nx=T.pts[k+1], dx=nx.x-p.x, dy=nx.y-p.y, dl=Math.hypot(dx,dy)||1;
      _sxBlit(f,img,p.x-dx/dl*4*u2,p.y-dy/dl*4*u2,al*0.35); _sxBlit(f,img,p.x,p.y,al); }   // vệt nhoè nhẹ theo hướng bước kế
  }
  for(const p of sxFx){ if(p.k!=='shard') continue; const a=1-p.t/p.T; ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.r); ctx.fillStyle=`rgba(235,245,255,${0.75*a})`; ctx.strokeStyle=`rgba(255,255,255,${a})`; ctx.lineWidth=u;
    ctx.beginPath(); ctx.moveTo(-p.s,-p.s*0.4); ctx.lineTo(p.s*0.7,-p.s*0.7); ctx.lineTo(p.s*0.3,p.s*0.8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  // 🐲 tia trước, đầu rồng đè lên
  for(const b of sxBlasters){ if(b.t<0) continue; _sxDrawBeam(b); }
  for(const p of sxFx){ if(p.k!=='chg') continue; const a=1-p.t/p.T, s=2.6*u; ctx.fillStyle=`rgba(255,255,255,${a})`; ctx.fillRect(p.x-s/2,p.y-s/2,s,s); }
  for(const b of sxBlasters){ if(b.t<0) continue; _sxDrawGb(b); }
  if(sxBlasters.some(b=>b.t>=SX_GB_CHG && b.t<SX_GB_CHG+3)){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='rgba(255,255,255,0.22)'; ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height); ctx.restore(); }
  for(const A of sxAsh) _sxDrawAsh(A); }
function _sxDrawGb(b){ const V=_sxGbV(b), im=V.im; if(!_sxOk(im)) return; const P=_sxGbPos(b), gh=_sxGbH(), iw=im.naturalWidth, ih=im.naturalHeight, gw=gh*iw/ih, jy=Math.round(ih*V.JAW), jo=_sxJaw(b)*gh*0.12, ch=b.t<SX_GB_CHG?b.t/SX_GB_CHG:1;
  ctx.save(); ctx.translate(P.x,P.y); ctx.rotate(b.a-Math.PI/2+P.rot); ctx.globalAlpha*=P.al; ctx.imageSmoothingEnabled=!!V.smooth;
  if(ch>0.2){ ctx.globalCompositeOperation='lighter'; const g=ctx.createRadialGradient(0,gh*(V.MOUTH-0.5)+jo,0,0,gh*(V.MOUTH-0.5)+jo,gh*0.45*ch); g.addColorStop(0,`rgba(255,255,255,${0.7*ch})`); g.addColorStop(0.4,`rgba(150,210,255,${0.35*ch})`); g.addColorStop(1,'rgba(120,180,255,0)'); ctx.fillStyle=g; ctx.fillRect(-gh,-gh*0.2,gh*2,gh*1.4); ctx.globalCompositeOperation='source-over'; }
  ctx.drawImage(im,0,jy,iw,ih-jy,-gw/2,-gh/2+gh*V.JAW+jo,gw,gh*(1-V.JAW));   // hàm dưới há ra
  ctx.drawImage(im,0,0,iw,jy,-gw/2,-gh/2,gw,gh*V.JAW); ctx.imageSmoothingEnabled=false;
  const eo=b.t<SX_GB_CHG-12?0:Math.min(1,(b.t-SX_GB_CHG+12)/6);   // 👁️ con ngươi trắng loé trong hốc mắt lúc sắp há mồm bắn
  if(eo>0){ const ps=gh*0.04*eo, ey=-gh/2+gh*V.EY; ctx.fillStyle='#fff';
    for(const ex of [V.EX,1-V.EX]) ctx.fillRect(-gw/2+gw*ex-ps/2,ey-ps/2,ps,ps); }
  ctx.restore(); }
// ⚡ tia plasma trắng: quầng xanh loang · viền tách RGB · thân trắng sữa · lõi trắng tinh · vệt sáng chạy dọc · loé + vòng sóng ở miệng
function _sxDrawBeam(b){ const w=_sxBeamW(b); if(w<0.5) return; const u=W/480, m=_sxMouth(b), L=2600*u, ft=b.t-SX_GB_CHG;
  ctx.save(); ctx.translate(m.x,m.y); ctx.rotate(b.a); ctx.globalCompositeOperation='lighter';
  const g=ctx.createLinearGradient(0,-w*1.7,0,w*1.7); g.addColorStop(0,'rgba(80,160,255,0)'); g.addColorStop(0.3,'rgba(110,185,255,0.22)'); g.addColorStop(0.5,'rgba(200,230,255,0.45)'); g.addColorStop(0.7,'rgba(110,185,255,0.22)'); g.addColorStop(1,'rgba(80,160,255,0)');
  ctx.fillStyle=g; ctx.fillRect(0,-w*1.7,L,w*3.4);
  for(let k=0;k<8;k++){ const yy=(k%2?1:-1)*w*(0.66+0.5*((k*0.37)%1)), x0=((k*173+ft*38*u)%(L*0.5)); ctx.fillStyle='rgba(200,235,255,0.55)'; ctx.fillRect(x0,yy-0.8*u,90*u+40*u*(k%3),1.6*u); }
  ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='rgba(255,70,110,0.55)'; ctx.fillRect(0,-w*0.6-2*u,L,2.4*u); ctx.fillStyle='rgba(60,225,255,0.55)'; ctx.fillRect(0,w*0.6-0.4*u,L,2.4*u);
  ctx.fillStyle='rgba(232,244,255,0.97)'; ctx.fillRect(0,-w*0.58,L,w*1.16); ctx.fillStyle='#fff'; ctx.fillRect(0,-w*0.4,L,w*0.8);
  ctx.globalCompositeOperation='lighter';
  const mg=ctx.createRadialGradient(0,0,0,0,0,w*1.5); mg.addColorStop(0,'rgba(255,255,255,0.95)'); mg.addColorStop(0.5,'rgba(170,215,255,0.4)'); mg.addColorStop(1,'rgba(120,180,255,0)'); ctx.fillStyle=mg; ctx.beginPath(); ctx.arc(0,0,w*1.5,0,Math.PI*2); ctx.fill();
  if(ft<12){ const q=ft/12; ctx.strokeStyle=`rgba(220,240,255,${1-q})`; ctx.lineWidth=(5-4*q)*u; ctx.beginPath(); ctx.ellipse(w*0.4,0,w*(0.6+1.6*q)*0.45,w*(0.6+1.6*q),0,0,Math.PI*2); ctx.stroke(); }
  ctx.restore(); }
// 🔥➡️🩶 CHÁY THÀNH TRO: ảnh lúc chết bạc màu → bụi bay từ trên xuống (từng hạt lấy đúng điểm ảnh có hình) → còn đống tro
function _sxAshKill(f){ return fighters.some(s=>s.type==='sans' && s.team!==f.team); }
function _sxAshSpawn(f,sp){ f._sxAshed=true; const u=W/480;
  if(!sp || !sp.img){ for(let i=0;i<24;i++) spawnParticles(f.x,f.y,'#b0b0b8',2); return; }
  const dw=Math.max(12,Math.round(sp.dw)), dh=Math.max(12,Math.round(sp.dh)), cv=document.createElement('canvas'); cv.width=dw; cv.height=dh; const c=cv.getContext('2d');
  try{ c.drawImage(sp.img,sp.sx,sp.sy,sp.sw,sp.sh,0,0,dw,dh); }catch(e){ return; }
  let D=null; try{ D=c.getImageData(0,0,dw,dh).data; }catch(e){}
  c.globalCompositeOperation='saturation'; c.fillStyle='#808080'; c.fillRect(0,0,dw,dh); c.globalCompositeOperation='source-atop'; c.fillStyle='rgba(225,228,236,0.4)'; c.fillRect(0,0,dw,dh);
  c.globalCompositeOperation='destination-in'; try{ c.drawImage(sp.img,sp.sx,sp.sy,sp.sw,sp.sh,0,0,dw,dh); }catch(e){}   // giữ đúng viền hình (chế độ saturation tô cả chỗ trong suốt)
  const P=[], st=Math.max(2,Math.round(dw/30));
  for(let y=0;y<dh;y+=st) for(let x=0;x<dw;x+=st){ if(D && D[(y*dw+x)*4+3]<70) continue; const h=_skH(x*7+y*13+tick);
    P.push({x:x-dw/2,y:y-dh/2,rel:y/dh+(h-0.5)*0.08,vx:(0.4+0.9*_skH(x+y*3+11))*u,vy:-(0.3+0.9*_skH(x*5+y+29))*u,g:0.4+0.6*h}); }
  sxAsh.push({x:f.x,y:f.y,dw,dh,cv,P,st,t:0}); }
function _sxDrawAsh(A){ const t=A.t, u=W/480;
  if(t<14){ const sh=(1-t/14)*1.5*u; ctx.save(); ctx.translate(A.x+(_skH(t*3)-0.5)*sh*2,A.y); ctx.globalAlpha=1; ctx.drawImage(A.cv,-A.dw/2,-A.dh/2,A.dw,A.dh);
    ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.35*(1-t/14); ctx.drawImage(A.cv,-A.dw/2,-A.dh/2,A.dw,A.dh); ctx.restore(); return; }
  const k=(t-14)/60, cut=-A.dh/2+A.dh*Math.min(1,k);
  if(k<1){ ctx.save(); ctx.translate(A.x,A.y); ctx.beginPath(); ctx.rect(-A.dw/2,cut,A.dw,A.dh/2-cut); ctx.clip(); ctx.drawImage(A.cv,-A.dw/2,-A.dh/2,A.dw,A.dh); ctx.restore(); }
  ctx.save(); ctx.translate(A.x,A.y);
  for(const p of A.P){ const r0=14+p.rel*60; if(t<r0) continue; const e=t-r0; if(e>46) continue; const a=(1-e/46)*0.9;
    ctx.fillStyle=`rgba(${Math.round(170+60*p.g)},${Math.round(172+60*p.g)},${Math.round(180+60*p.g)},${a})`; ctx.fillRect(p.x+p.vx*e+Math.sin(e*0.2+p.g*9)*2*u,p.y+p.vy*e,A.st*0.9,A.st*0.9); }
  ctx.restore(); }
// 🎞️ CUỐI KHUNG (toạ độ điểm ảnh canvas): chụp màn hình Undertale → vỡ mảnh kính · ban nhạc góc dưới · nhạc
function _sxPost(){ const C=ctx.canvas;
  if(sxShat && sxShat.st==='snap'){ const cv=document.createElement('canvas'); cv.width=C.width; cv.height=C.height; cv.getContext('2d').drawImage(C,0,0);
    const f=sxShat.f, M=_sxWM; let cx=C.width/2, cy=C.height/2; if(M){ cx=M.a*f.x+M.c*f.y+M.e; cy=M.b*f.x+M.d*f.y+M.f; }
    const sh=[]; if(window.d3 && d3.Delaunay){ const pts=[[cx,cy]], N=46;
      for(let i=0;i<N;i++){ const a=_skH(i*3+501)*Math.PI*2, r=Math.pow(_skH(i*7+502),0.65)*Math.hypot(C.width,C.height)*0.75; pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]); }
      const vor=d3.Delaunay.from(pts).voronoi([0,0,C.width,C.height]);
      for(let i=0;i<pts.length;i++){ const poly=vor.cellPolygon(i); if(!poly) continue; const P=poly.slice(0,-1), mx=P.reduce((s,p)=>s+p[0],0)/P.length, my=P.reduce((s,p)=>s+p[1],0)/P.length, d=Math.hypot(mx-cx,my-cy)||1;
        sh.push({P,mx,my,vx:(mx-cx)/d*(2+6*_skH(i+601))+(_skH(i+602)-0.5)*3,vy:(my-cy)/d*(2+6*_skH(i+603))-3*_skH(i+604),vr:(_skH(i+605)-0.5)*0.12,dl:Math.round(d/Math.hypot(C.width,C.height)*14)}); } }
    sxShat={st:'fall',f,cv,sh,t0:tick,cx,cy};
    playSample('ep3_glass',1.0); addShake(10,16);
    _sxMusStart(); }
  if(sxShat && sxShat.st==='fall'){ const t=tick-sxShat.t0, Z=sxShat; ctx.save(); ctx.setTransform(1,0,0,1,0,0);
    if(t<SX_SHAT_CRACK){ ctx.drawImage(Z.cv,0,0); ctx.strokeStyle=`rgba(255,255,255,${0.5+0.5*t/SX_SHAT_CRACK})`; ctx.lineWidth=2;   // nứt lan từ chỗ Sans
      for(const s of Z.sh){ if(s.dl>t*1.8) continue; ctx.beginPath(); s.P.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.stroke(); } }
    else { const e0=t-SX_SHAT_CRACK;
      for(const s of Z.sh){ const e=Math.max(0,e0-s.dl*0.6); const al=Math.max(0,1-e/(SX_SHAT_T-SX_SHAT_CRACK-6)); if(al<=0) continue; const sc=1-0.35*Math.min(1,e/40);
        ctx.save(); ctx.globalAlpha=al; ctx.translate(s.mx+s.vx*e,s.my+s.vy*e+0.25*e*e); ctx.rotate(s.vr*e); ctx.scale(sc,sc); ctx.translate(-s.mx,-s.my);
        ctx.beginPath(); s.P.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.save(); ctx.clip(); ctx.drawImage(Z.cv,0,0); ctx.restore();
        ctx.strokeStyle='rgba(255,255,255,0.85)'; ctx.lineWidth=2; ctx.stroke(); ctx.restore(); }
      if(e0<5){ ctx.fillStyle=`rgba(255,255,255,${0.5*(1-e0/5)})`; ctx.fillRect(0,0,C.width,C.height); } }
    ctx.restore(); if(t>=SX_SHAT_T) sxShat={st:'done',f:Z.f}; }
  _sxMusTick(); _sxDrawBand(); }
function _sxMusStart(){ if(_sxMus) return; const a=AUDIO_SAMPLES['sx_megalovania']?.cloneNode(); if(!a) return;
  a.loop=false; a.volume=0.5; _registerBgMusic(a,0.5); _mixRoute(a); a.play().catch(()=>{}); _sxMus=a; }
// 🎸 Electric Guitar Cat chơi CÙNG BÀI từ lúc bass vào: bản metal của nó, giữ giờ = giờ bản sax − 0.04s (lệch >0.06s thì kéo lại)
function _sxMusTick(){ const a=_sxMus; if(!a || isPaused) return; if(a.ended){ if(_sxGtr){ try{ _sxGtr.pause(); }catch(e){} } return; }
  const want=a.currentTime-SX_GTR_LAG;
  if(!_sxGtr && a.currentTime>=SX_BASS_AT && !a.paused){ const g=AUDIO_SAMPLES['piano_megalovania']?.cloneNode(); if(g){ g.volume=0.32; _registerBgMusic(g,0.32); _mixRoute(g); try{ g.currentTime=Math.max(0,want); }catch(e){} g.play().catch(()=>{}); _sxGtr=g; } }
  if(_sxGtr && !_sxGtr.paused && Math.abs(_sxGtr.currentTime-want)>0.06){ try{ _sxGtr.currentTime=Math.max(0,want); }catch(e){} } }
function _sxBandArt(){ if(_sxBand) return _sxBand; const mk=u=>{ if(!u) return null; const i=new Image(); i.src=u; return i; };
  const bg=roster.find(x=>x && x.charKey==='bongocat'), eg=roster.find(x=>x && x.charKey==='electricguitarcat');
  _sxBand={ bongo:bg?[mk(bg.avatarUrl),mk(bg.skill1AvatarUrl),mk(bg.skill2AvatarUrl),mk(bg.skill3AvatarUrl)].filter(Boolean):[], gtr:eg?[mk(eg.skill1AvatarUrl),mk(eg.skill2AvatarUrl),mk(eg.skill3AvatarUrl),mk(eg.attackAvatarUrl)].filter(Boolean):[], gtrAva:eg?mk(eg.avatarUrl):null };
  return _sxBand; }
// 🥁🎸 ban nhạc góc dưới (TOẠ ĐỘ MÀN HÌNH, chỉ trang trí): hiện đúng lúc phần nhạc của mình vào, động tác theo phách bài đang phát
function _sxDrawBand(){ const a=_sxMus; if(!a || a.ended || (a.paused && !isPaused)) return; const ct=a.currentTime, art=_sxBandArt(), ok=_sxOk;
  const vw=_viewW||W, vh=_viewH||H, sz=Math.min(vw,vh)*0.24, beat=60/SX_BPM;
  const one=(fr,ava,at,left)=>{ if(ct<at) return; const L=fr.filter(ok); const im=L.length?L[Math.floor(Math.max(0,ct-SX_BEAT0)/(beat/2))%L.length]:(ok(ava)?ava:null); if(!im) return;
    const fade=Math.min(1,(ct-at)/0.45), ph=((ct-SX_BEAT0)%beat)/beat, bob=Math.pow(1-ph,3)*sz*0.04, x=left?sz*0.62:vw-sz*0.62, y=vh-sz*0.55-bob+(1-fade)*sz*0.35;
    const cr=im._crop, iw=cr?cr.sw:im.naturalWidth, ih=cr?cr.sh:im.naturalHeight, asp=iw/ih, dw=asp>=1?sz:sz*asp, dh=asp>=1?sz/asp:sz;
    ctx.save(); ctx.globalAlpha=fade; ctx.translate(x,y); if(!left) ctx.scale(-1,1); ctx.drawImage(im,-dw/2,-dh/2,dw,dh); ctx.restore(); };
  ctx.save(); ctx.setTransform(_ARENA_SS,0,0,_ARENA_SS,0,0);
  one(art.bongo,null,SX_DRUM_AT,true);
  one(art.gtr,art.gtrAva,SX_BASS_AT,false);
  ctx.restore(); }
const _snImg=src=>_acImg('assets/img/snoozecat/'+src);
const SN_IMG={ AWAKE:_snImg('SN_AWAKE.webp'), HELL:_snImg('SN_HELL.jpg'), HEAVEN:_snImg('SN_HEAVEN.jpg'), CAUL:_snImg('SN_CAULDRON.webp'), STAIRS:_snImg('SN_STAIRS.webp'), HAND:_snImg('SN_HAND.webp') };
const SN_DEVIL=[0,1,2].map(i=>_snImg(`SN_DEVIL_${i}.webp`)), SN_TIP=[[0.94,0.6],[0.88,0.03],[0.95,0.84]], SN_FDIR=[[1,0],[0.55,-0.83],[0.8,0.6]];   // hướng cán chĩa → đầu chĩa (ảnh quay phải)   // đầu chĩa (tỉ lệ trong ảnh): ngang · giơ lên · chọc xuống
const SN_HAPPY=Array.from({length:4},(_,i)=>_snImg(`SN_HAPPY_${String(i+1).padStart(2,'0')}.webp`));
let snDream=null, _snCv=null;
// 🫧 bong bóng xà phòng (đạn của Snooze): trong suốt, viền ánh cầu vồng đổi màu, đốm sáng, phập phồng · trúng là nổ (vòng + giọt) + tiếng pop
let snPops=[];
function _snBubbleDraw(p){ const r=p.size*(1+0.06*Math.sin(tick*0.3+p._sd)), x=p.x+Math.sin(tick*0.12+p._sd)*1.5, y=p.y, h=(tick*2+p._sd*40)%360;
  ctx.save(); const g=ctx.createRadialGradient(x-r*0.3,y-r*0.3,r*0.1,x,y,r); g.addColorStop(0,'rgba(255,255,255,0.05)'); g.addColorStop(0.75,'rgba(200,235,255,0.12)'); g.addColorStop(1,'rgba(230,245,255,0.45)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
  ctx.lineWidth=Math.max(1,r*0.11); ctx.strokeStyle=`hsla(${h},90%,72%,0.75)`; ctx.beginPath(); ctx.arc(x,y,r,-0.6,1.6); ctx.stroke();
  ctx.strokeStyle=`hsla(${(h+150)%360},90%,75%,0.65)`; ctx.beginPath(); ctx.arc(x,y,r,1.6,4.2); ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(x,y,r,4.2,5.7); ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(x-r*0.38,y-r*0.42,r*0.22,r*0.13,-0.6,0,Math.PI*2); ctx.fill();
  ctx.restore(); }
function _snPop(p,loud){ snPops.push({x:p.x,y:p.y,r:p.size,t:0,T:14,sd:Math.round(p._sd*7)}); if(loud) playSample('sn_pop',0.9,null,0.9+((p._sd*13)%1)*0.3); }   // 🫧 tiếng trúng đòn = bong bóng vỡ (anh 18/11: thay tiếng hit mặc định — snoozecat trong CHARS_OWN_SOUND)
function _snPopDraw(){ for(let i=snPops.length-1;i>=0;i--){ const F=snPops[i]; if(++F.t>F.T){ snPops.splice(i,1); continue; } const q=F.t/F.T;
    ctx.save(); ctx.globalAlpha=Math.max(0,1-q); ctx.strokeStyle='rgba(225,245,255,0.95)'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.arc(F.x,F.y,F.r*(1+q*0.8),0,Math.PI*2); ctx.stroke();
    ctx.fillStyle='rgba(225,245,255,0.95)'; for(let j=0;j<7;j++){ const a=_skH(F.sd+j)*Math.PI*2, d=F.r*(1+q*1.6); ctx.beginPath(); ctx.arc(F.x+Math.cos(a)*d,F.y+Math.sin(a)*d,1.4*(1-q)+0.6,0,Math.PI*2); ctx.fill(); }
    ctx.restore(); } }
// 🎲 tung xúc xắc lúc lăn ra ngủ → 'hell' | 'heaven' | null
function _snRoll(f){ const S=f._snS||(f._snS={p:SN_DREAM_P0,used:{},last:false,n:0}); S.n=(S.n||0)+1; if(S.n<2) return null;   // anh 18/11: lần ngủ ĐẦU không bao giờ mơ
  const left=['hell','heaven'].filter(k=>!S.used[k]);
  if(!S.last && left.length && !snDream && Math.random()<S.p){ const k=left[Math.floor(Math.random()*left.length)]; S.used[k]=true; S.p=SN_DREAM_P0; S.last=true; return k; }
  S.last=false; S.p=Math.min(1,S.p+SN_DREAM_STEP); return null; }
// bắt đầu: SN_PRE khung đầu (t<0) chỉ hiện bong bóng báo trước giấc mơ (anh dặn), t=0 mới chuyển cảnh + xiên địch
function _snStart(f,kind){ f._snDream=kind; snDream={f,kind,t:-SN_PRE,T:kind==='hell'?SN_HELL.T:SN_HEAV.T,vic:[],fx:[]}; return snDream; }
function _snSetup(D){ const f=D.f, kind=D.kind; playSample('sn_dream',0.8);
  if(kind!=='hell') return;
  // 😈 anh 18/11: vạc + quỷ TO, đặt CỐ ĐỊNH giữa sân; meme địch tự đi tới đầu chĩa, Snooze lui ra GÓC đối diện. Hết mơ đánh tiếp tại chỗ.
  const cw=Math.min(W*0.42,H*0.5), ch=cw*360/452, dh=Math.min(H*0.86,ch*2.1), flip=true;   // quỷ đứng bên PHẢI vạc (lật ảnh, chĩa chọc sang trái)
  const foes=fighters.filter(u=>u.team!==f.team && !u.dead && !u._raidHide);
  let cx=W/2, top=H/2-ch*0.35;
  const mk=(u,i)=>{ const can=_mmCanLaunch(u) && !u._mmHeld && !u._acHeld && !u._ccEat;
    return {u,can,x0:u.x,y0:u.y,cx,top,cw,ch,oilY:top+ch*0.158,dh,flip,off:(i-(foes.length-1)/2)*cw*0.22,sd:Math.round(u.x*7+u.y)}; };
  let vs=foes.map(mk);
  if(vs.length){ const v=vs[0], d2=_snDevilBox(v,2), tx=cx+v.cw*0.12; v.fx=d2.fx+(tx-d2.tip.x); v.fy=d2.fy+(v.oilY-d2.tip.y);
    // canh cả cụm (vạc + quỷ) vào giữa sân
    const b0=_snDevilBox(v,0,v.fx,v.fy), b1=_snDevilBox(v,1,v.fx,v.fy), x0=Math.min(cx-cw/2,b0.x,b1.x), x1=Math.max(cx+cw/2,b0.x+b0.w,b1.x+b1.w), y0=Math.min(top,b1.y), y1=Math.max(top+ch,v.fy);
    const dx=W/2-(x0+x1)/2, dy=Math.max(-y0+4,Math.min(H-4-y1,H/2-(y0+y1)/2)); cx+=dx; top+=dy;
    vs=foes.map(mk); for(const w of vs){ w.fx=v.fx+dx; w.fy=v.fy+dy; } }
  for(const v of vs){ D.vic.push(v); if(v.can) v.u._snHeld=true;
    const t0=_snDevilBox(v,0,v.fx,v.fy).tip; v.st={x:Math.max(v.u.size,Math.min(W-v.u.size,t0.x+v.off)), y:Math.max(v.u.size,Math.min(H-v.u.size,t0.y))};   // chỗ đứng chờ: ngay đầu chĩa
    v.drop={x:Math.max(v.u.size,Math.min(W-v.u.size,cx+v.off)), y:Math.max(v.u.size,Math.min(H-v.u.size,top+ch+v.u.size*1.1))}; }   // hết mơ: đứng ngay dưới vạc, đánh tiếp   // hết mơ: đứng cạnh vạc, đánh tiếp
  // 😴 Snooze lui ra góc TRÊN TRÁI (quỷ bên phải, vạc giữa) — không che cảnh
  D.fgo={x0:f.x,y0:f.y,x:f.size*1.25,y:f.size*1.4}; }
// hộp vẽ quỷ tư thế p, chân đặt tại (fx,fy) → {x,y,w,h,tip}
function _snDevilBox(v,p,fx,fy){ const im=SN_DEVIL[p], ar=im.naturalWidth?im.naturalWidth/im.naturalHeight:0.76, h=v.dh, w=h*ar; fx=fx??0; fy=fy??0;
  const x=fx-w/2, y=fy-h, T=SN_TIP[p], tu=v.flip?1-T[0]:T[0]; return {x,y,w,h,fx,fy,tip:{x:x+tu*w,y:y+T[1]*h}}; }
function _snPose(t){ return t<SN_HELL.lift?0 : t<SN_HELL.dunk-SN_HELL.fall?1 : t<SN_HELL.rel?2 : 0; }
function _snEnd(){ const D=snDream; if(!D) return; for(const v of D.vic) if(v.u._snHeld){ v.u._snHeld=false; if(!v.u.dead && v.drop){ v.u.x=v.drop.x; v.u.y=v.drop.y; v.u.vx=0; v.u.vy=0; } }
  if(D.f) D.f._snDream=null; snDream=null; }
// cảnh mơ đậm dần lúc vào, nhạt dần lúc ra (0..1)
function _snScene(D){ return Math.max(0,Math.min(1,D.t/SN_IN,(D.T-D.t)/SN_OUT)); }
function _snWorldTick(){ const D=snDream; if(!D) return;
  for(let i=D.fx.length-1;i>=0;i--) if(++D.fx[i].t>=D.fx[i].T) D.fx.splice(i,1);
  if(D.f.dead || koWinner){ _snEnd(); return; }
  D.t++; const t=D.t; if(t===0) _snSetup(D); if(t<=0) return;
  if(D.kind==='hell'){
    if(t===SN_HELL.lift){ playSample('sn_laugh',0.85,1.5); playSample('sn_fire',0.55,1.5); }
    if(t===SN_HELL.dunk){ for(const v of D.vic) if(v.can && !v.u.dead && v.u.type==='beluga') { v.u._belugaPending={dmg:0,msgText:'dont call a doctor. call a priest 💀',msgColor:'#80deea'}; v.u._belugaTypeT=240; v.u.belugaChatTimer=118; }   // 🐳 Beluga bị dìm: nói trong bong bóng chat của nó (đứng yên tới lúc thả ra) — anh 18/11
      playSample('sn_splash',0.9); playSample('sn_sizzle',0.75,1.1); addShake(6,10); for(const v of D.vic) if(v.can) D.fx.push({k:'splash',x:v.cx,y:v.oilY,t:0,T:26,sd:v.sd,cw:v.cw}); }
    if(D.fgo && t<=SN_HELL.rel){ const e=Math.min(1,t/14), q=1-Math.pow(1-e,3), f=D.f; f.x=D.fgo.x0+(D.fgo.x-D.fgo.x0)*q; f.y=D.fgo.y0+(D.fgo.y-D.fgo.y0)*q; f.vx=0; f.vy=0; }   // trượt êm ra chỗ trống rồi nằm yên đó
    const hitT=t>=SN_HELL.dunk && t<SN_HELL.rel && (t-SN_HELL.dunk)%SN_HELL_EV===0;   // 4 nhịp, nhịp đầu rơi ĐÚNG lúc nhúng (máu tụt ngay khung đó)
    for(const v of D.vic){ const u=v.u; if(u.dead) continue;
      if(v.can && u._snHeld){ const P=_snVicPos(D,v); u.x=P.x; u.y=P.y; u.vx=0; u.vy=0; }
      if(hitT) u.takeDamage(SN_HELL_HIT,D.f);   // 40 dame mỗi 1/4 giây
      if(t===SN_HELL.dunk){ u.burn=Math.max(u.burn||0,300); u._burnDmg=10; u._burnSrc=D.f; } }   // 🔥 nhúng vào là bắt đầu cháy (anh 18/11) — cháy suốt 2s trong vạc + 3s sau khi thả
    if(hitT) for(const s of _summonFoes(D.f.team)) _summonTakeDamage(s,SN_HELL_HIT,D.f);   // quân triệu hồi có máu cũng bị thiêu
    if(t===SN_HELL.rel){ for(const v of D.vic) if(v.u.type==='beluga'){ v.u._belugaTypeT=undefined; v.u.belugaChatTimer=Math.min(v.u.belugaChatTimer||0,42); }   // (22/12) còn 42 khung = nửa ĐỌC, câu ở lại thêm 0.7s chứ không gõ lại   // trả nhịp gõ bình thường
      playSample('ep3_glass',0.7); addShake(8,12); for(const v of D.vic) if(v.u._snHeld){ v.u._snHeld=false; v.u.x=v.drop.x; v.u.y=v.drop.y; v.u.vx=0; v.u.vy=0; } D.fx.push({k:'shatter',t:0,T:SN_OUT+4,sd:tick}); }
  } else {
    if(t===SN_HEAV.beam) playSample('sn_heaven',0.8,1.9);
    if(SN_HEAV.pat.includes(t)){ const f=D.f, h=Math.round(SN_HEAVEN_HEAL/3), amt=Math.min(h,Math.max(0,f.maxHp-f.hp)); if(amt>0){ f.hp+=amt; _matchStats[f.team].healed+=amt; } _healFloat(f.x,f.y-f.size*0.6,f.size,h,f); D.fx.push({k:'pat',t:0,T:16,x:f.x,y:f.y-f.size}); }
    if(t===SN_HEAV.T-SN_OUT) D.fx.push({k:'shatter',t:0,T:SN_OUT+4,sd:tick,soft:true});
  }
  if(t>=D.T) _snEnd(); }
// vị trí meme bị xiên = bám đầu chĩa: nhấc bổng (tư thế giơ) → nhúng (tư thế chọc) giãy giụa, nửa dưới chìm trong dầu
function _snVicPos(D,v){ const t=D.t, s=v.u.size||40;
  if(t<SN_HELL.lift){ const e=Math.min(1,t/(SN_HELL.lift-4)), q=e*e*(3-2*e); return {x:v.x0+(v.st.x-v.x0)*q, y:v.y0+(v.st.y-v.y0)*q}; }   // tự đi tới đầu chĩa
  const up=_snDevilBox(v,1,v.fx,v.fy).tip, fd=SN_FDIR[1], hold={x:up.x-(v.flip?-fd[0]:fd[0])*s*0.85, y:up.y-fd[1]*s*0.85};   // 🔱 tâm meme lùi sau đầu chĩa → mũi chĩa xuyên qua giữa người, ló ra bên kia (anh 18/11)
  if(t<SN_HELL.hold){ const e=(t-SN_HELL.lift)/(SN_HELL.hold-SN_HELL.lift), q=1-Math.pow(1-e,3); return {x:v.st.x+(hold.x+v.off-v.st.x)*q, y:v.st.y+(hold.y-v.st.y)*q}; }   // bị xiên, giật bổng lên
  if(t<SN_HELL.dunk-SN_HELL.fall){ const w=t*0.6+v.sd; return {x:hold.x+v.off+Math.sin(w)*s*0.08, y:hold.y+Math.sin(w*1.9)*s*0.05}; }   // giãy trên đầu chĩa, quỷ cười
  const dn={x:v.cx+(v.flip?1:-1)*v.cw*0.12-(v.flip?-SN_FDIR[2][0]:SN_FDIR[2][0])*s*0.45+v.off, y:v.oilY+s*0.3};   // dìm SÂU: chỉ lộ đầu + vai (anh 18/11)   // vẫn bị chĩa cắm xuyên lúc dìm
  if(t<SN_HELL.dunk){ const e=(t-(SN_HELL.dunk-SN_HELL.fall))/SN_HELL.fall; return {x:hold.x+v.off+(dn.x-hold.x-v.off)*e, y:hold.y+(dn.y-hold.y)*e*e}; }   // phập xuống vạc
  if(t<SN_HELL.rel){ const w=t*0.55+v.sd; return {x:dn.x+Math.sin(w)*s*0.14, y:dn.y+Math.sin(w*1.7)*s*0.07}; }   // giãy giụa trong dầu
  return v.drop; }
// 🌊 màn hình gợn sóng như nước (vào / ra giấc mơ) — dời từng dải ngang theo hình sin
function _snPost(){ const D=snDream; if(!D) return; const t=D.t, a=t<SN_IN?Math.sin(Math.PI*t/SN_IN):(D.T-t<SN_OUT?Math.sin(Math.PI*(D.T-t)/SN_OUT):0); if(a<=0.02) return;
  const C=ctx.canvas; if(!_snCv) _snCv=document.createElement('canvas'); if(_snCv.width!==C.width||_snCv.height!==C.height){ _snCv.width=C.width; _snCv.height=C.height; }
  const g=_snCv.getContext('2d'); g.clearRect(0,0,C.width,C.height); g.drawImage(C,0,0);
  const band=Math.max(4,Math.round(C.height/220)), A=C.width*0.022*a;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0);
  for(let y=0;y<C.height;y+=band){ const dx=Math.sin(y/C.height*Math.PI*9+t*0.35)*A; ctx.drawImage(_snCv,0,y,C.width,band,dx,y,C.width,band); }
  ctx.globalAlpha=0.18*a; ctx.fillStyle=D.kind==='hell'?'#ff5a2a':'#fff3c4'; ctx.fillRect(0,0,C.width,C.height); ctx.restore(); }
// 🔥 lưỡi lửa (đổi hình theo tick, không random)
function _snFlame(x,y,w,h,ph){ const g=ctx.createLinearGradient(0,y,0,y-h); g.addColorStop(0,'rgba(255,90,20,0.95)'); g.addColorStop(0.55,'rgba(255,170,40,0.85)'); g.addColorStop(1,'rgba(255,240,150,0)');
  const sw=Math.sin(ph)*w*0.35; ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(x-w/2,y); ctx.quadraticCurveTo(x-w*0.5+sw*0.3,y-h*0.55,x+sw,y-h); ctx.quadraticCurveTo(x+w*0.5+sw*0.3,y-h*0.5,x+w/2,y); ctx.closePath(); ctx.fill(); }
// nền cảnh mơ + biển lửa + quỷ + vạc (cả vạc) — dưới meme
function _snDrawUnder(){ const D=snDream; if(!D) return; const k=_snScene(D), C=ctx.canvas, im=D.kind==='hell'?SN_IMG.HELL:SN_IMG.HEAVEN; if(k<=0) return;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=k;
  if(im.naturalWidth){ const sc=Math.max(C.width/im.naturalWidth,C.height/im.naturalHeight), w=im.naturalWidth*sc, h=im.naturalHeight*sc; ctx.drawImage(im,(C.width-w)/2,(C.height-h)/2,w,h); }
  else { ctx.fillStyle=D.kind==='hell'?'#5a1408':'#fbe9c8'; ctx.fillRect(0,0,C.width,C.height); }
  ctx.restore();
  if(D.kind==='hell'){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=k; ctx.globalCompositeOperation='lighter';   // biển lửa bốc lên từ MÉP MÀN HÌNH (đáy + 2 bên), không vẽ theo mép sân
    const CW=C.width, CH=C.height, n=12, fw=CW/n*1.6; for(let i=0;i<=n;i++){ const h=CH*(0.09+0.04*Math.sin(tick*0.13+i*2.3)); _snFlame(i*CW/n,CH+6,fw,h,tick*0.21+i*1.7); _snFlame(i*CW/n+CW/n/2,CH+6,fw*0.7,h*0.7,tick*0.25+i); }
    for(let i=0;i<7;i++){ const y=CH*(0.35+0.65*(i+0.5)/7), h=CW*(0.06+0.03*Math.sin(tick*0.17+i)); ctx.save(); ctx.translate(-6,y); ctx.rotate(Math.PI/2); _snFlame(0,0,fw*0.7,h,tick*0.2+i); ctx.restore(); ctx.save(); ctx.translate(CW+6,y); ctx.rotate(-Math.PI/2); _snFlame(0,0,fw*0.7,h,tick*0.2+i*1.3); ctx.restore(); }
    ctx.restore();
    const ap=k*Math.max(0,Math.min(1,(D.t-(SN_HELL.lift-14))/14));   // quỷ + vạc trồi lên đúng lúc bắt đầu xiên
    if(ap>0) for(const v of D.vic) if(v.can && !v.u.dead){ _snDevil(D,v,ap); _snCauldron(v,ap,false); } }
  else _snHeavenUnder(D,k); }
// 😈 quỷ cầm chĩa đứng cạnh vạc, đổi tư thế theo pha (chân neo 1 chỗ), nảy nhẹ khi cười
function _snDevil(D,v,k,clip){ const p=_snPose(D.t), im=SN_DEVIL[p]; if(!im.naturalWidth) return; const rise=Math.max(0,Math.min(1,(D.t-(SN_HELL.lift-14))/14)), b=_snDevilBox(v,p,v.fx,v.fy+(1-rise)*v.dh*0.25), bob=Math.abs(Math.sin(D.t*0.35))*v.dh*0.012;
  ctx.save(); if(clip) clip(); ctx.globalAlpha=k*rise; if(v.flip){ ctx.translate(b.x+b.w,b.y-bob); ctx.scale(-1,1); ctx.drawImage(im,0,0,b.w,b.h); } else ctx.drawImage(im,b.x,b.y-bob,b.w,b.h); ctx.restore(); }
// vạc: front=false → cả vạc + mặt dầu (dưới meme) · front=true → thân vạc + nửa trước mặt dầu đè lên meme (che nửa dưới meme)
function _snCauldron(v,k,front){ const im=SN_IMG.CAUL; if(!im.naturalWidth) return; const x=v.cx-v.cw/2, y=v.top, w=v.cw, h=v.ch, ox=v.cx, oy=v.oilY, rx=w*0.434, ry=h*0.125;
  ctx.save(); ctx.globalAlpha=k;
  if(front){ ctx.beginPath(); ctx.rect(x-10,oy,w+20,h+10); ctx.clip(); }
  else for(let i=0;i<5;i++){ ctx.save(); ctx.globalCompositeOperation='lighter'; _snFlame(ox+(i-2)*w*0.2,y+h*1.02,w*0.24,h*0.32,tick*0.25+i*1.9); ctx.restore(); }   // lửa đun dưới đáy vạc
  ctx.drawImage(im,x,y,w,h); _snOil(ox,oy,rx,ry,front,v.sd);
  ctx.restore(); }
// 🛢️ dầu sôi LÕM BÕM (anh dặn: đừng để hình cứng) — gradient + vệt sáng trôi + bong bóng phồng lên rồi vỡ loang + hơi bốc
function _snOil(ox,oy,rx,ry,front,sd){ ctx.save(); ctx.beginPath(); ctx.ellipse(ox,oy,rx,ry*(1+0.04*Math.sin(tick*0.2)),0,0,Math.PI*2); ctx.clip();
  if(front){ ctx.beginPath(); ctx.rect(ox-rx-2,oy,rx*2+4,ry+4); ctx.clip(); }
  const g=ctx.createRadialGradient(ox,oy-ry*0.2,ry*0.2,ox,oy,rx); g.addColorStop(0,'#ffd36b'); g.addColorStop(0.6,'#f39a1f'); g.addColorStop(1,'#9c4a0c');
  ctx.fillStyle=g; ctx.fillRect(ox-rx,oy-ry*1.2,rx*2,ry*2.4);
  ctx.fillStyle='rgba(255,233,168,0.35)';
  for(let i=0;i<6;i++){ const p=((tick*0.006+i/6+_skH(sd+i))%1), x=ox-rx+p*rx*2, y=oy+(_skH(sd+i*3)-0.5)*ry*1.2; ctx.beginPath(); ctx.ellipse(x,y,rx*0.18,ry*0.12,0,0,Math.PI*2); ctx.fill(); }
  for(let i=0;i<11;i++){ const T=34+Math.floor(_skH(sd+i*5)*30), p=((tick+Math.floor(_skH(sd+i*7)*200))%T)/T, a=_skH(sd+i*11)*Math.PI*2, d=Math.sqrt(_skH(sd+i*13));
    const x=ox+Math.cos(a)*rx*0.85*d, y=oy+Math.sin(a)*ry*0.8*d, r=ry*(0.12+0.22*_skH(sd+i))*Math.min(1,p*1.6);
    if(p<0.85){ ctx.fillStyle='rgba(255,226,140,0.9)'; ctx.strokeStyle='rgba(150,70,10,0.8)'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.ellipse(x,y-r*0.3,r,r*0.75,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(x-r*0.35,y-r*0.6,r*0.22,0,Math.PI*2); ctx.fill(); }
    else { const q=(p-0.85)/0.15; ctx.strokeStyle=`rgba(255,240,190,${1-q})`; ctx.lineWidth=1.4; ctx.beginPath(); ctx.ellipse(x,y,r*(1+q*1.4),r*0.6*(1+q*1.4),0,0,Math.PI*2); ctx.stroke(); } }   // vỡ → vòng loang
  ctx.restore();
  if(!front){ ctx.save(); ctx.fillStyle='#fff';   // hơi bốc
    for(let i=0;i<4;i++){ const p=((tick*0.012+i/4)%1), x=ox+(_skH(sd+i*17)-0.5)*rx*1.2+Math.sin(tick*0.05+i)*rx*0.1, y=oy-p*ry*4; ctx.globalAlpha=0.25*(1-p); ctx.beginPath(); ctx.arc(x,y,ry*(0.4+p*0.8),0,Math.PI*2); ctx.fill(); }
    ctx.restore(); } }
// ☁️ thiên đường: cột sáng + bậc thang thả xuống cạnh Snooze (dưới meme)
function _snHeavenUnder(D,k){ const f=D.f, t=D.t, bk=Math.max(0,Math.min(1,(t-SN_HEAV.beam+6)/12))*k; if(bk<=0) return;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const w=f.size*2.6*(0.8+0.2*Math.sin(tick*0.1)), g=ctx.createLinearGradient(f.x-w,0,f.x+w,0); g.addColorStop(0,'rgba(255,230,150,0)'); g.addColorStop(0.5,`rgba(255,246,200,${0.55*bk})`); g.addColorStop(1,'rgba(255,230,150,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(f.x-w*0.45,-10); ctx.lineTo(f.x+w*0.45,-10); ctx.lineTo(f.x+w,f.y+f.size); ctx.lineTo(f.x-w,f.y+f.size); ctx.closePath(); ctx.fill();
  for(let i=0;i<10;i++){ const p=((tick*0.01+_skH(i*31))%1), x=f.x+(_skH(i*7)-0.5)*w*1.4, y=f.y+f.size-p*(f.y+f.size); ctx.globalAlpha=bk*(1-p)*0.8; ctx.fillStyle='#fff7d0'; ctx.beginPath(); ctx.arc(x,y,1.5+2*_skH(i*3),0,Math.PI*2); ctx.fill(); }
  ctx.restore();
  const S=SN_IMG.STAIRS; if(S.naturalWidth){ const sh=Math.min(H*0.42,f.size*6), sw=sh*S.naturalWidth/S.naturalHeight, side=f.x<W/2?1:-1, sy=Math.max(0,Math.min(1,(t-SN_HEAV.beam)/18));
    ctx.save(); ctx.globalAlpha=k*sy; ctx.translate(f.x+side*f.size*1.1, f.y+f.size*0.6-(1-sy)*sh*0.6); if(side<0) ctx.scale(-1,1); ctx.drawImage(S,0,-sh,sw,sh); ctx.restore(); } }
// lớp TRÊN meme: nửa trước vạc + mây u ám (ác mộng) / bàn tay thần xoa đầu (mơ đẹp) / bắn dầu / vỡ ảo cảnh
function _snDrawOver(){ const D=snDream; if(!D) return; const k=_snScene(D), t=D.t;
  if(D.kind==='hell'){ for(const v of D.vic) if(v.can && !v.u.dead && t>=SN_HELL.dunk-2) _snCauldron(v,k,true);
    // 🔱 chĩa nằm SAU lớp meme (quỷ vẽ dưới meme) — meme che giữa cán, mũi chĩa ló ra bên kia = xuyên qua (anh 18/11: không vẽ đè)
    _snGloom(D.f,k); }
  else { const f=D.f, H0=SN_IMG.HAND; if(H0.naturalWidth && t>SN_HEAV.pat[0]-20 && t<SN_HEAV.T-SN_OUT+6){   // bàn tay hạ từ trời xuống, xoa 3 cái
      const hw=f.size*3.2, hh=hw*H0.naturalHeight/H0.naturalWidth, come=Math.min(1,(t-(SN_HEAV.pat[0]-20))/14), go=Math.max(0,(t-(SN_HEAV.T-SN_OUT-6))/12);
      let pat=0; for(const p of SN_HEAV.pat){ const d=t-p; if(d>=-6&&d<=9) pat=Math.max(pat,d<0?(d+6)/6:1-d/9); }
      const hy=f.y-f.size*1.05-hh*0.5-(1-come)*H*0.4-go*H*0.4+pat*f.size*0.18, hx=f.x+hw*0.18;
      ctx.save(); ctx.globalAlpha=k*Math.max(0,Math.min(come,1-go)); ctx.shadowColor='rgba(255,236,160,0.9)'; ctx.shadowBlur=24; ctx.drawImage(H0,hx-hw/2,hy-hh/2,hw,hh); ctx.restore(); } }
  for(const F of D.fx){ const q=F.t/F.T;
    if(F.k==='splash'){ ctx.save(); ctx.fillStyle='#ffc64d'; for(let i=0;i<14;i++){ const a=-Math.PI*(0.1+0.8*_skH(F.sd+i)), sp=F.cw*(0.25+0.45*_skH(F.sd+i*3)), x=F.x+Math.cos(a)*sp*q, y=F.y+Math.sin(a)*sp*q*1.4+q*q*F.cw*0.7; ctx.globalAlpha=Math.max(0,1-q); ctx.beginPath(); ctx.arc(x,y,2.5+3*_skH(F.sd+i*5),0,Math.PI*2); ctx.fill(); } ctx.restore(); }
    else if(F.k==='pat'){ ctx.save(); ctx.globalAlpha=Math.max(0,1-q); ctx.strokeStyle='#fff3b0'; ctx.lineWidth=3; for(let i=0;i<5;i++){ const a=-Math.PI*(0.15+0.7*i/4); ctx.beginPath(); ctx.moveTo(F.x+Math.cos(a)*14,F.y+Math.sin(a)*14); ctx.lineTo(F.x+Math.cos(a)*(18+q*22),F.y+Math.sin(a)*(18+q*22)); ctx.stroke(); } ctx.restore(); }
    else if(F.k==='shatter'){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); const C=ctx.canvas;   // ảo cảnh vỡ: mảnh kính văng ra
      for(let i=0;i<18;i++){ const cx=C.width*_skH(F.sd+i), cy=C.height*_skH(F.sd+i*3), sz=C.width*(0.04+0.06*_skH(F.sd+i*5)), dx=(cx-C.width/2)*q*0.6, dy=(cy-C.height/2)*q*0.6+q*q*C.height*0.2;
        ctx.globalAlpha=Math.max(0,1-q)*(F.soft?0.35:0.75); ctx.fillStyle=F.soft?'rgba(255,248,220,0.6)':'rgba(255,200,170,0.35)'; ctx.strokeStyle='rgba(255,255,255,0.9)'; ctx.lineWidth=1.5;
        ctx.save(); ctx.translate(cx+dx,cy+dy); ctx.rotate(q*3*(_skH(F.sd+i*7)-0.5)); ctx.beginPath(); ctx.moveTo(0,-sz); ctx.lineTo(sz*0.8,sz*0.3); ctx.lineTo(-sz*0.6,sz*0.7); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
      ctx.restore(); } } }
// 🌧️ ác mộng: CHỈ vạch u ám kiểu manga (trầm cảm) rủ từ đỉnh đầu xuống nửa mặt Snooze (anh 18/11: bỏ mây đen + mảng tối)
function _snGloom(f,k){ if(f.dead || !snDream || snDream.t<0) return; const s=f.size, x=f.x, y=f.y, n=9;
  ctx.save(); ctx.globalAlpha=k; ctx.lineCap='round';
  for(let i=0;i<n;i++){ const u=(i/(n-1)-0.5), lx=x+u*s*1.05+Math.sin(tick*0.07+i)*1.2, top=y-s*(0.98-0.12*Math.abs(u)), len=s*(0.38+0.22*_skH(i*13)+0.05*Math.sin(tick*0.05+i*2));
    const g=ctx.createLinearGradient(0,top,0,top+len); g.addColorStop(0,'rgba(35,10,60,0.9)'); g.addColorStop(1,'rgba(35,10,60,0)');
    ctx.strokeStyle=g; ctx.lineWidth=i%2?1.6:2.4; ctx.beginPath(); ctx.moveTo(lx,top); ctx.lineTo(lx,top+len); ctx.stroke(); }
  ctx.restore(); }

// 💬 Beluga thấy Snooze Cat MƠ (anh 18/11) — ưu tiên hơn câu thường
const BL_DREAM={ hell:['bro why is it so hot in here','is that a devil with a fork 💀','why is he cooking my teammate','this dream is NOT chill'], heaven:['grandma? is that you??','wait are those stairs to heaven','why is god petting him and not me','bro got a divine headpat 😭'] };
const BL_DREAM_FIRST={ heaven:'grandma? is that you??' };   // 👵 câu ĐẦU khi thấy bàn tay của Chúa (anh 18/11)
// 💬 Beluga: chọn câu CHƯA dùng trong trận (hết sạch thì mới cho lặp)
function _blPick(f,arr){ const u=f._blUsed, fr=u?arr.filter(t=>!u.has(t)):arr, a=fr.length?fr:arr; return a[Math.floor(Math.random()*a.length)]; }
function _findClosestEnemy(team,x,y){
  let best=null,bestD=Infinity;
  for(const f of fighters){ if(f.team===team||f.dead||f._raidHide) continue; const d=(f.x-x)**2+(f.y-y)**2; if(d<bestD){bestD=d;best=f;} }
  // trước đây THIẾU dogeKnights/mewingStatues/capybaraKnives — khiến Knife Cat và mọi hệ thống dùng chung hàm này
  // (Holy Cat, Loading Cat, holyBeams...) không bao giờ target/gây dame được lên 3 loại triệu hồi này, dù chúng có HP thật
  for(const _arr of _hpSummonArrays()){
    for(const s of _arr){ if(s.team===team||s.dead||s.hp<=0||s._untarget) continue; const d=((s.x-x)**2+(s.y-y)**2)*_btcTauntK(s)**2; if(d<bestD){bestD=d;best=s;} }   // 🐱 Wall Cat khiêu khích: tính gần hơn thật
  }
  return best;
}
// số hồi máu nảy như dame float (cùng style), chỉ khác dấu + và màu xanh lá sáng nhẹ
// u = vật được hồi máu; truyền vào thì số bám theo nó y như số dame (hồi lắt nhắt +10 mỗi 0.5s mà số
// ghim tại chỗ thì cũng kéo thành vệt sau lưng hệt như dame).
// 💚 tiếng hồi máu chung — CHỈ kêu khi hồi TỪ 80 MÁU TRỞ LÊN trong 1 lần (bình máu Wind Guy 250, bình Bác sĩ
// Sus Dog 100, steak Maxwell 100, hồi sinh đầy máu...). Hồi nhỏ hơn thì im — hồi lặt vặt mà cũng kêu thì rất ồn.
// Mấy kiểu hồi rải rác liên tục (tự hồi mỗi giây, cục máu Mosquito, hồi mỗi cú va...) không gọi hàm này.
function _healSfx(amount){ if((amount||0)>=80) playSample('heal_one', 0.9); }
function _healFloat(x,y,size,amount,u){
  if(amount<=0) return;
  floatTexts.push(_ftFollow({x:x,y:y,text:'+'+amount,color:'#69f0ae',life:48,isDmg:true}, u));
  // vài dấu + xanh to nhỏ khác nhau bay lên rồi fade nhanh quanh người — hiệu ứng hồi máu
  const _hfN=4+Math.floor(Math.random()*3);
  for(let k=0;k<_hfN;k++){
    const _hf={x:x+(Math.random()-0.5)*size*1.6, y:y-size*0.3-Math.random()*size*0.8,
      text:'+', color:'#69f0ae', life:22+Math.floor(Math.random()*14), isDmg:true, huge:Math.random()<0.5};
    if(u && u.x!==undefined){ _hf.follow=u; _hf.fox=_hf.x-u.x; _hf.foy=_hf.y-u.y; }
    floatTexts.push(_hf);
  }
}
// 🎯 MODEL DÙNG CHUNG cho MỌI đơn vị triệu hồi (clone Naruto, lính Commander/German, bản thể Drooling...)
// Coi như char thường: ghi thống kê, số dame nảy, hit VFX, tiếng hit, đẩy lùi nhẹ — y hệt Fighter.takeDamage() thật
// 📌 SỐ DAME BÁM THEO MỤC TIÊU.
// Trước đây số dame ghim cứng vào toạ độ lúc nó sinh ra, còn con meme thì vẫn chạy tiếp. Với đòn dồn dập
// (chảy máu 4 lần/giây, đạn xuyên, liên thanh) thì lúc nào cũng có 3-4 số bị bỏ lại phía sau, kéo thành
// một vệt dài — nhìn như dame hiện cách xa người cả nửa sàn. Nay số neo vào chính mục tiêu: nó chạy đi đâu
// số theo đó, chỉ trôi lên trên đúng như cũ.
function _ftFollow(ft, u){
  if(u && u.x!==undefined){
    ft.follow=u;
    ft.fox=(Math.random()-0.5)*18;         // lệch ngang ngẫu nhiên để nhiều số không chồng khít lên nhau
    ft.foy=-((u.size||0)+(_duoHudOn()?8:50));   // số dame bật lên TRÊN số máu
    ft.x=u.x+ft.fox; ft.y=u.y+ft.foy;
  }
  return ft;
}
// 🪦 EVIL GARY yếu đi 30%: mọi sát thương do nó (hoặc linh hồn / đòn phụ của nó) gây ra ×0.7
const EG_DMG_MUL=0.7;
function _egNerf(attacker,dmg){ if(!attacker || attacker.team==null) return dmg; const F=fighters.includes(attacker)?attacker:_duoResolveAttacker(attacker);
  return (F && (F._realType||F.type)==='evilgary') ? Math.round(dmg*EG_DMG_MUL) : dmg; }
function _summonTakeDamage(u, dmg, attacker, isHuh, isBurn, dotIcon, hitFx){
  const _by=_dmgBy; _dmgBy=null;
  if(u.hp<=0) return;
  dmg=Math.round(dmg); // chuẩn hoá số nguyên, cùng quy tắc với Fighter.takeDamage() thật
  if(fanCtx && fanBuff && fanBuff.dmgMul>1 && attacker && attacker.team===0 && u.team!==0 && dmg>0 && !_killSilent) dmg=Math.round(dmg*fanBuff.dmgMul);   // ⭐ buff +% dame của phe commenter áp cho cả QUÂN TRIỆU HỒI địch (trước chỉ áp lên meme)
  if(bossCtx && attacker && attacker.team===1 && dmg>0) dmg=Math.round(dmg*BOSS_DMG_MUL);   // 👹 Boss Raid: Evil Gary +50% dame lên cả quân triệu hồi
  if(dmg>0) dmg=_egNerf(attacker,dmg);   // 🪦 Evil Gary −30% (cả lên quân triệu hồi)
  if(attacker && attacker.team!=null && dmg>0){ _matchStats[attacker.team].dmg+=dmg; if(!isBurn) _matchStats[attacker.team].hits++; }
  // ⛔ KHÔNG cộng vào _matchStats[].attempted (= cột TAKEN): đó là dame QUÂN TRIỆU HỒI hứng, không phải
  //    chủ tướng mất máu. Cộng vào sẽ khiến TAKEN vọt cao hơn cả thanh máu (đo thực tế Mewing Cat: hiện
  //    2185 trong khi bản thân chỉ mất 1065). Bên GÂY dame vẫn được ghi công đủ ở .dmg phía trên.
  { const _h0=u.hp; u.hp=Math.max(0,u.hp-dmg); _dlGhi(u,_h0-u.hp,_by||attacker,true); if(attacker && _FR_TYPES.has(attacker.type)) attacker._frDealt=(attacker._frDealt||0)+(_h0-u.hp); } u.flash=12;
  if(!isBurn){
    const _strong = dmg>=150;
    if(attacker && attacker._uc && dmg>0 && !_geSilentDmg && !_killSilent) _ucGain(attacker,u);   // 🐺 chaos: nảy số dame là +3% mọi tốc độ
    if(!_geSilentDmg && !_killSilent)
  floatTexts.push(_ftFollow({x:u.x,y:u.y,text:''+dmg,   // DOT: chỉ hiện số dame, KHÔNG icon phía trước
      color:_strong?'#ffd23f':'#ef5350', life:_strong?60:48, isDmg:true, huge:_strong}, u));
    // 🚫 ĐÃ BỎ hạt văng ra lúc trúng đòn (theo yêu cầu). Số dame nổi + rung màn hình + hit VFX vẫn giữ nguyên.
    if(!isBurn && !(attacker && CHARS_OWN_HIT_VFX.has(attacker.type)))
      spawnHitImpact(u.x,u.y,u.size*HIT_VFX_SCALE,hitFx,attacker);
    addShake(dmg>=150?6:dmg>80?4:2, dmg>=150?10:dmg>80?7:4);
    if(!_frBiteSilent && (dmg>150 || !(attacker && CHARS_OWN_SOUND.has(attacker.type)))){ // dame to >150 thì vẫn giữ tiếng mặc định dù char có tiếng riêng
      if(dmg<=50) playSample('hit_light',0.15);
      else if(dmg<150) playSample('hit_mid',0.3);
      else playSample('hit_heavy',0.35);
    }
    if(attacker && attacker.x!=null){ const _ka=Math.atan2(u.y-attacker.y,u.x-attacker.x); u.vx=(u.vx||0)+Math.cos(_ka)*3; u.vy=(u.vy||0)+Math.sin(_ka)*3; }
  } else {
    // 🚫 ĐÃ BỎ hạt văng ra lúc trúng đòn (theo yêu cầu). Số dame nổi + rung màn hình + hit VFX vẫn giữ nguyên.
  }
}
function _dmgSoldier(s,dmg,clr,ox,oy,isBurn,isPoison,attackerTeam,src){
  dmg=Math.round(dmg); // chuẩn hoá số nguyên, cùng quy tắc với Fighter.takeDamage() thật
  if(bossCtx && attackerTeam===1 && dmg>0) dmg=Math.round(dmg*BOSS_DMG_MUL);   // 👹 Boss Raid
  // 📊 lính German là summon-type CUỐI CÙNG còn đi qua hàm này (thay vì _summonTakeDamage) — ghi thống kê y hệt để "german cat lính dame" tính vào bảng
  if(attackerTeam!=null && dmg>0){ _matchStats[attackerTeam].dmg+=dmg; if(!isBurn) _matchStats[attackerTeam].hits++; }
  if(fanCtx && fanBuff && fanBuff.dmgMul>1 && attackerTeam===0 && s.team!==0 && dmg>0) dmg=Math.round(dmg*fanBuff.dmgMul);   // ⭐ buff +% dame, như _summonTakeDamage
  _dlGhi(s, Math.min(dmg,Math.max(0,s.hp)), src || (isBurn && s._burnBy ? s._burnBy.f : isBurn && s._burnSrc) || (attackerTeam!=null ? {team:attackerTeam,x:(ox!==undefined?ox:s.x),y:(oy!==undefined?oy:s.y)} : null), true);   // 📒 src = đúng người đánh
  // ⛔ tương tự _summonTakeDamage: dame lính hứng KHÔNG tính vào TAKEN của chủ
  s.hp=Math.max(0,s.hp-dmg); s.flash=12;
  const _fClr=isPoison?'#76ff03':'#ef5350';
  const _icon=isPoison?'💀':isBurn?'🔥':'';
  floatTexts.push(_ftFollow({x:s.x,y:s.y,text:(_icon?_icon+'-':'')+dmg,color:_fClr,life:48,isDmg:true}, s));
  // 🚫 ĐÃ BỎ hạt văng ra lúc trúng đòn (theo yêu cầu). Số dame nổi + rung màn hình + hit VFX vẫn giữ nguyên.
  if(ox!==undefined){const _n=Math.sqrt((s.x-ox)**2+(s.y-oy)**2)||1;s.vx+=(s.x-ox)/_n*3;s.vy+=(s.y-oy)/_n*3;}
}
// 🧩 mọi quân triệu hồi CÓ MÁU còn sống không cùng phe `team` — để skill vùng/va chạm coi chúng như meme thường
function _summonFoes(team){ const out=[]; for(const a of _hpSummonArrays()) for(const u of a) if(u && !u.dead && u.hp>0 && u.team!==team && !u._untarget) out.push(u); return out; }
// 💥 nổ vùng lên quân triệu hồi y như lên meme (dame + choáng nếu có) — skip: mục tiêu đã ăn dame trực tiếp rồi
function _hitSummonsArea(team,cx,cy,r,dmg,owner,skip,stun){
  for(const u of _summonFoes(team)){ if(u===skip) continue;
    if(Math.hypot(u.x-cx,u.y-cy)<r+(u.size||20)){ u.takeDamage(dmg,owner); if(stun && u.stun!==undefined) u.stun=Math.max(u.stun||0,stun); } }
}
function _hitSoldiersArea(srcTeam,cx,cy,r,dmg,clr,src){
  for(const s of germanSoldiers){if(s.dead||s.hp<=0||s.team===srcTeam)continue;if(Math.sqrt((s.x-cx)**2+(s.y-cy)**2)<r+38)_dmgSoldier(s,dmg,clr,cx,cy,undefined,undefined,srcTeam,src);}
}
// 👁️ ====== CON MẮT CỦA THẾ LỰC TÀ ÁC ======
// Kết thay thế cho nghi lễ Evil Larry khi 6666 dame chuẩn vẫn không giết nổi ai (bọn có skill bất tử).
// Diễn biến: 1 ĐƯỜNG THẲNG NGANG rực lửa hiện ra giữa sàn → MỞ MẮT → con ngươi khe dọc bám theo kẻ còn sống,
// mí thỉnh thoảng nheo/chớp. Vẽ hoàn toàn bằng cung + đường thẳng, KHÔNG ảnh, KHÔNG shadowBlur.
const EL_EYE_LIFE=210;   // ⏳ TRỌN MÀN con mắt gói trong 3.5s, bắt đầu SAU khi nghi lễ xong và sàn đã sạch:
                         //    nở đường kẻ 16t → mở mắt 48t → nhìn chằm chằm 82t → nhắm lại 48t → đường kẻ thu 16t
const EL_EYE_LINE=16;    // số tick chỉ có đường thẳng ngang
const EL_EYE_OPEN=48;    // số tick mở mí
function _drawElEye(){
  if(!_elEye) return;
  const E=_elEye;
  E.t++;
  if(E.t/E.max>=1){ _elEye=null; return; }
  const _tg=E.target;
  _paintEye(E, W/2, H/2, W*0.47, (_tg && !_tg.dead) ? _tg : null);
}
// 👁️ HÀM VẼ DÙNG CHUNG — tách ra để chế độ HOẠT CẢNH gọi lại được với tâm/cỡ/hướng nhìn tuỳ ý.
// E = {t, max, blink, nextBlink, fil}; gaze = {x,y} hoặc null (nhìn thẳng).
function _paintEye(E, cx, cy, _rx, gaze){
  const _p=E.t/E.max;
  if(_p>=1) return;
  // sợi lửa quanh mống mắt — bốc random 1 lần rồi giữ, mỗi frame chỉ nhấp nháy độ dài/độ sáng
  if(!E.fil){
    E.fil=Array.from({length:170},()=>({ a:Math.random()*Math.PI*2, l:0.5+Math.random()*0.95,
      w:0.35+Math.random()*1.5, ph:Math.random()*Math.PI*2, sp:0.5+Math.random()*1.8 }));
  }
  const _fade=1;
  const _now=Date.now();
  // ⏱️ mốc thời gian: nở đường kẻ → mở mắt → nhìn chằm chằm → NHẮM lại thành đường kẻ → đường kẻ thu lại rồi tắt
  const _tOpenEnd  = EL_EYE_LINE + EL_EYE_OPEN;
  const _tCloseBeg = E.max - EL_EYE_LINE - EL_EYE_OPEN;
  const _tLineEnd  = E.max - EL_EYE_LINE;

  // ── giai đoạn ĐƯỜNG THẲNG NGANG rực lửa: nở ra lúc đầu, thu lại lúc cuối ──
  let _lineP=-1;
  if(E.t<=EL_EYE_LINE) _lineP=E.t/EL_EYE_LINE;                              // nở ra
  else if(E.t>=_tLineEnd) _lineP=Math.max(0,(E.max-E.t)/EL_EYE_LINE);       // thu lại rồi biến mất
  if(_lineP>=0){
    const _lp=_lineP;
    const _hw=_rx*(0.08+0.92*_lp);
    ctx.save();
    ctx.globalAlpha=_fade;
    ctx.lineCap='round';
    // nền TỐI trước để đường kẻ nổi được trên sàn sáng, rồi mới chồng lửa lên
    ctx.strokeStyle='rgba(20,4,0,0.85)'; ctx.lineWidth=Math.max(2,_rx*0.030);
    ctx.beginPath(); ctx.moveTo(cx-_hw,cy); ctx.lineTo(cx+_hw,cy); ctx.stroke();
    ctx.globalCompositeOperation='lighter';
    for(const [w,c,al] of [[_rx*0.075,'#ff3d00',0.40],[_rx*0.026,'#ff9100',0.75],[_rx*0.009,'#fff3b0',1]]){
      ctx.globalAlpha=_fade*al; ctx.strokeStyle=c; ctx.lineWidth=Math.max(1,w);
      ctx.beginPath(); ctx.moveTo(cx-_hw,cy); ctx.lineTo(cx+_hw,cy); ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // ── MỞ MÍ (ease-out) → nhìn chằm chằm → NHẮM lại (ease-in) ──
  let _lid;
  if(E.t<_tOpenEnd){ const _q=(E.t-EL_EYE_LINE)/EL_EYE_OPEN; _lid=1-Math.pow(1-_q,3); }
  else if(E.t>_tCloseBeg){ const _q=1-(E.t-_tCloseBeg)/EL_EYE_OPEN; _lid=Math.pow(Math.max(0,_q),1.6); }
  else _lid=1;
  _lid*= 0.88+0.12*Math.sin(_now/820);                   // 😑 nheo hí lại một tí, thở đều
  if(E.blink>0){ E.blink--; _lid*=Math.abs(E.blink-6)/6; }
  else if(--E.nextBlink<=0){ E.blink=12; E.nextBlink=90+Math.floor(Math.random()*110); }
  if(_lid<=0.02) return;
  const _ry=_rx*0.54*_lid;

  // 👀 lòng đen nhìn về phía mục tiêu
  let _gx=0,_gy=0;
  if(gaze){
    const _dx=gaze.x-cx, _dy=gaze.y-cy, _d=Math.hypot(_dx,_dy)||1;
    const _reach=Math.min(1,_d/(_rx*0.85));
    _gx=_dx/_d*_rx*0.34*_reach; _gy=_dy/_d*_ry*0.58*_reach;
  }
  const _ir=Math.min(_rx*0.30, _ry*0.94);                // bán kính mống mắt lửa

  const _almond=()=>{
    ctx.beginPath();
    ctx.moveTo(cx-_rx, cy);
    ctx.quadraticCurveTo(cx, cy-_ry*2.05, cx+_rx, cy);
    ctx.quadraticCurveTo(cx, cy+_ry*2.05, cx-_rx, cy);
    ctx.closePath();
  };

  ctx.save();
  ctx.globalAlpha=_fade;
  // quầng lửa hắt ra nền đen xung quanh
  { const g=ctx.createRadialGradient(cx,cy,_ir*0.4,cx,cy,_rx*1.15);
    g.addColorStop(0,'rgba(255,110,0,0.34)'); g.addColorStop(0.5,'rgba(191,54,12,0.16)'); g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.fillRect(cx-_rx*1.2,cy-_rx*1.2,_rx*2.4,_rx*2.4); }

  ctx.save(); _almond(); ctx.clip();
  // lòng mắt: tối om ở 2 khoé, hừng đỏ về giữa
  { const g=ctx.createRadialGradient(cx+_gx,cy+_gy,_ir*0.6,cx+_gx,cy+_gy,_rx);
    g.addColorStop(0,'#912500'); g.addColorStop(0.45,'#3d0b00'); g.addColorStop(1,'#0a0200');
    ctx.fillStyle=g; ctx.fillRect(cx-_rx,cy-_ry*2.2,_rx*2,_ry*4.4); }
  // 🔥 SỢI LỬA toả ra từ mống mắt — lớp hồn của con mắt
  ctx.globalCompositeOperation='lighter';
  ctx.lineCap='round';
  for(const f of E.fil){
    const _fk=0.72+0.28*Math.sin(_now/230*f.sp+f.ph);    // nhấp nháy độ dài
    const _r0=_ir*0.86, _r1=_ir+(_rx-_ir)*f.l*0.85*_fk;
    const _ca=Math.cos(f.a), _sa=Math.sin(f.a);
    ctx.strokeStyle = f.l>1.1 ? 'rgba(255,61,0,0.30)' : (f.l>0.85 ? 'rgba(255,145,0,0.38)' : 'rgba(255,213,79,0.42)');
    ctx.lineWidth=Math.max(0.5,f.w*(_rx*0.006));
    ctx.beginPath();
    ctx.moveTo(cx+_gx+_ca*_r0, cy+_gy+_sa*_r0*0.9);
    ctx.lineTo(cx+_gx+_ca*_r1, cy+_gy+_sa*_r1*0.9);
    ctx.stroke();
  }
  // mống mắt: đĩa lửa rực
  { const _pl=1+0.04*Math.sin(_now/260);
    const g=ctx.createRadialGradient(cx+_gx,cy+_gy,_ir*0.12,cx+_gx,cy+_gy,_ir*_pl);
    g.addColorStop(0,'#fff8e1'); g.addColorStop(0.35,'#ffc107'); g.addColorStop(0.72,'#ff6d00'); g.addColorStop(1,'rgba(191,54,12,0)');
    ctx.fillStyle=g;
    ctx.beginPath(); ctx.arc(cx+_gx,cy+_gy,_ir*_pl,0,Math.PI*2); ctx.fill(); }
  ctx.globalCompositeOperation='source-over';
  // 🕳️ LÒNG ĐEN: khe dọc nhọn 2 đầu, co giãn theo nhịp — luôn nằm ở tâm mống mắt nên nhìn đúng hướng kẻ sống
  { const _ph=_ir*0.96, _pw=_ir*0.115*(1+0.13*Math.sin(_now/205));
    ctx.fillStyle='#000000';
    ctx.beginPath();
    ctx.moveTo(cx+_gx, cy+_gy-_ph);
    ctx.quadraticCurveTo(cx+_gx+_pw, cy+_gy, cx+_gx, cy+_gy+_ph);
    ctx.quadraticCurveTo(cx+_gx-_pw, cy+_gy, cx+_gx, cy+_gy-_ph);
    ctx.closePath(); ctx.fill();
    // viền lửa mảnh ôm lấy khe
    ctx.strokeStyle='rgba(255,224,130,0.75)'; ctx.lineWidth=Math.max(0.8,_ir*0.022); ctx.stroke(); }
  ctx.restore();

  // ── viền mí trên/dưới ──
  _almond();
  ctx.strokeStyle='rgba(20,4,0,0.9)'; ctx.lineWidth=Math.max(1.6,_rx*0.018); ctx.stroke();
  ctx.globalCompositeOperation='lighter';
  ctx.strokeStyle='rgba(255,109,0,0.55)'; ctx.lineWidth=Math.max(0.8,_rx*0.006); ctx.stroke();
  ctx.restore();
}
// 🐹 Capybara: tiếng capy_fuse dài 5.21s → 313 tick. Hết bài là 2 con hợp lại nên vòng đếm phải khớp đúng.
const CB_REJOIN_T = 313;
const CB_SUCK_T   = 60;   // 1s cuối: 2 con bị HÚT NGƯỢC về nhau, không còn nảy tự do nữa
// 🐹 Capybara: dung hợp Capybara Thường + Capybara Dao thành 1 dạng mới — gọi khi tổng máu 2 con <20% HOẶC 1 trong 2 con bị hạ gục
function _cbTriggerFusion(cap){
  if(!cap || cap._cbFused) return;
  cap._cbFused=true;
  cap.dead=false;
  cap.hp=500; cap.maxHp=500;
  cap._cbFuseFlash=30;
  cap._cbChargeCD=150; cap._cbSlashCD=30; cap._cbCharging=false; cap._cbDashing=false;
  cap._cbRejoinT=0; cap._cbSplitFx=0; cap._cbIsKnife=false; cap._cbSucking=false; cap._cbSuckTo=null; cap._cbSuckFrom=null; cap.size=CHAR_DEFS.capybara.size*1.2;   // trả lại cỡ thân gốc (xem constructor: def.size*1.2)
  const _cbK=capybaraKnives.find(k=>k.owner===cap);
  if(_cbK){ spawnParticles(_cbK.x,_cbK.y,'#5d4037',14,false,true); _cbK.dead=true; _cbK.hp=0; }
  addShake(18,26); koZoom=Math.max(koZoom,0.85);
  spawnParticles(cap.x,cap.y,'#ff7043',30,false,true);
  spawnParticles(cap.x,cap.y,'#ffd54f',20,false,true);
  spawnParticles(cap.x,cap.y,'#ffffff',14,false,true);
  // vòng sóng xung kích + nứt sàn quanh chân → khoảnh khắc dung hợp có sức nặng, không chỉ là đổi ảnh
  arenaShock=Math.max(arenaShock||0, 1);
  for(let _fi=0;_fi<3;_fi++){
    airCracks.push({x:cap.x+(Math.random()-0.5)*cap.size*1.5, y:cap.y+(Math.random()-0.5)*cap.size*1.2,
      angle:Math.random()*Math.PI*2, life:30, maxLife:30, size:34+Math.random()*20,
      seed:Array.from({length:32},()=>Math.random())});
  }
  { const _fzV=getLibVfxImg('Sonic Impact Burst');
    if(_fzV) playVFX(_fzV, cap.x, cap.y, 0, cap.size*5.2, null, {durFrames:24, follow:cap}); }
}

// 🐕 ảnh theo NẤC MÁU: 1000 = avatar chính, 500 = ô "Form 500" (skill2), từ 250 trở xuống = ô "Form ≤250" (skill1).
function _idImgFor(slotIdx, maxHp){
  if(maxHp>=1000) return avatarImgs[slotIdx];
  if(maxHp>=500)  return skill2AvatarImgs[slotIdx] || skill1AvatarImgs[slotIdx] || avatarImgs[slotIdx];
  return skill1AvatarImgs[slotIdx] || avatarImgs[slotIdx];
}
// 🧹 PHÂN THÂN = THOÁT XÁC. Mọi hiệu ứng theo thời gian (cháy/độc/chậm/choáng) và mọi KẾT NỐI LIÊN TỤC đang
// bám vào thân cũ đều phải ĐỨT — nếu không thì vừa tách xong đã có một thân con sinh ra kèm sẵn cục cháy/độc,
// hoặc vẫn dính nguyên sợi dây hút máu của Mosquito Violin.
function _clearSplitStatus(u){
  if(!u) return;
  u.stun=0; u.burn=0; u.burnTickCD=0;
  u.poisonStacks=0; u.poisonTimer=0; u.poisonTickCD=0; u._coughPoisonTimer=0;
  u._slowTimer=0; u._iceSlowTimer=0; u._maxwellSlowTimer=0; u._droolSlowTimer=0;
  u._cvSlowTimer=0; u._ldSawSlowT=0; u._pakistanSlowTimer=0; u._sgSlowTimer=0; u._depressDebuffTimer=0;
  u._slipTimer=0; u._confuseTimer=0;
  // 🦟 cắt dây hút máu: gỡ khỏi danh sách nối của mọi con muỗi + xoá các cục máu đang chạy về theo dây đó
  for(const f of fighters){
    if(f.type!=='mosquitoviolin' || !f._mvLinks) continue;
    const _i=f._mvLinks.indexOf(u); if(_i>=0) f._mvLinks.splice(_i,1);
  }
  for(let i=mvPulses.length-1;i>=0;i--) if(mvPulses[i].target===u) mvPulses.splice(i,1);
}

// 🌀 OIIA CAT tele về góc = THOÁT XÁC: xoá sạch debuff, đứt mọi dây nối (Mosquito Violin...) và cắt luôn
//    mọi chiêu đang KHOÁ MỤC TIÊU vào nó — đạn bám, tên lửa dò, xung máu đang chạy về theo dây, con mắt Evil Larry.
function _uiaCleanseOnTeleport(u){
  if(!u) return;
  _clearSplitStatus(u);              // debuff theo thời gian + cắt dây muỗi + xoá xung máu trên dây
  if(u._rrDanceT>0){                 // đang bị Rick Roll khoá nhảy → thoát luôn, tắt cả nhạc
    u._rrDanceT=0; u._rrIsRick=false;
    if(u._rrMusic){ try{ u._rrMusic.pause(); u._rrMusic.currentTime=0; }catch(e){} u._rrMusic=null; }
  }
  u._prevStunSeen=0;
  for(const arr of [projectiles, bombs, mvPulses]){
    for(let i=arr.length-1;i>=0;i--){
      const p=arr[i];
      if(p && (p.target===u || p._homingTarget===u || p.homingTarget===u)) arr.splice(i,1);
    }
  }
  if(typeof _elEye!=='undefined' && _elEye && _elEye.target===u) _elEye=null;
  if(typeof _elEyePend!=='undefined' && _elEyePend && _elEyePend.target===u) _elEyePend=null;
  spawnParticles(u.x,u.y,'#ce93d8',22,false,true);
}

// 🐕 INFINITY DOGE — PHÂN ĐÔI. Một thân tụt dưới 50% máu thì tách thành 2 thân, máu tối đa bằng một nửa,
// thân nhỏ hơn 30% (mốc 1000 → 500 → 250 → 125). Thân 125 là mốc cuối, không tách nữa.
const ID_MIN_HP = 50;   // nấc cuối — thân 50 máu không tách nữa, chết là chết luôn
function _idSpawnClone(owner, x, y, hp, size, ang){
  dogeClones.push({
    id:'idc_'+Date.now()+'_'+Math.floor(Math.random()*999999),
    team:owner.team, owner:owner,
    x:Math.max(size,Math.min(W-size,x)), y:Math.max(size,Math.min(H-size,y)),
    hp:hp, maxHp:hp, size:size,
    vx:Math.cos(ang)*7, vy:Math.sin(ang)*7,
    flash:6, dead:false, _hitCD:0, _splitFx:26, _lastAngle:ang, type:'infinitydogeclone',
    takeDamage(dmg,attacker,isHuh,isBurn,dotIcon,hitFx){ _summonTakeDamage(this, dmg, attacker, isHuh, isBurn, dotIcon, hitFx); },
  });
}
// ✨ VFX PHÂN ĐÔI: vòng sáng bung ra + 2 vệt bóng tách sang 2 bên + tia sáng dọc — vẽ bằng _idSplitFx trên từng
// thân (không tạo mảng/đối tượng mới), toàn nét thẳng/cung đơn, KHÔNG gradient KHÔNG shadowBlur.
function _idSplitBurst(x, y, size, ang){
  // nhẹ hết mức: 6 hạt nhỏ, không rung màn. (Bản cũ 18 hạt + rung + 2 bản sao mờ + vòng sáng 26 frame — nặng
  // vì mọi thứ nhân theo SỐ THÂN, mà cuối trận có tới 16 thân cùng tách một lúc.)
  for(let i=0;i<6;i++){
    const a=ang+(Math.random()-0.5)*0.9+(i%2?Math.PI:0);
    const sp=2.2+Math.random()*3.2;
    particles.push({ x, y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp,
      color:i%2?'#ffd54f':'#ffb74d', gravity:0,
      life:12+Math.random()*8, maxLife:20, size:1.4+Math.random()*1.8 });
  }
  playSample('punch1',0.35);
}
// thân này có đủ điều kiện phân đôi không, và nếu có thì tách
let _idSplitSnd=-99;
const ID_DMG = 20, ID_SPLIT_T = 240, ID_SPLIT_COST = 120, ID_MAX_BODIES = 32, ID_SHRINK = 0.8, ID_MITO_T = 30;   // tách trong 0.5s   // 4s/lần · mỗi lần nhỏ đi 20% · mỗi lần mất 120 máu · trần 32 thân cả đàn (chặn tăng theo cấp số nhân gây lag)
let idMito=[];   // 🧫 hiệu ứng PHÂN BÀO đang diễn ra: {a,b,t,max}
// 📏 tầm với co theo thân: thân nhỏ đi bao nhiêu % thì MELEE_REACH nhỏ đi đúng bấy nhiêu (thân đầy cỡ = tầm chuẩn mọi meme)
function _idReach(b){ const o=b.owner||b; if(!o._idSz0) o._idSz0=(o.size>=(b.size||0)?o.size:CHAR_DEFS.infinitydoge.size); return MELEE_REACH*Math.min(1,(b.size||o._idSz0)/o._idSz0); }
function _idPsn(u){ return (u.poisonTimer||0)>0 || (u._coughStepCount||0)>0 || (u._egPsn||0)>0; }
// 🔥 lửa vẽ tay cho thân con khi chưa có ảnh VFX cháy — chép đúng bản lửa cam thường của Fighter.draw
function _idBurnFlames(x, baseY, fs, ba){
  const bn=Date.now(); ctx.save(); ctx.globalCompositeOperation='lighter';
  const bg=ctx.createRadialGradient(x,baseY,2,x,baseY,fs*1.5); bg.addColorStop(0,`rgba(255,140,30,${0.28*ba})`); bg.addColorStop(1,'rgba(255,60,0,0)');
  ctx.fillStyle=bg; ctx.beginPath(); ctx.arc(x,baseY,fs*1.5,0,Math.PI*2); ctx.fill();
  for(let i=0;i<20;i++){ const sd=Math.sin(i*43.21), t=((bn/620)+(i/20))%1, life=1-t, wob=Math.sin(bn/130+i*1.3)*fs*0.18*t;
    const fx=x+sd*fs*0.7*(1-t*0.5)+wob, fy=baseY-t*fs*1.9, r=Math.max(2,(0.42-t*0.28)*fs*(0.7+0.5*Math.abs(sd)));
    const col=t<0.28?`rgba(255,248,205,${0.75*life*ba})`:t<0.6?`rgba(255,170,45,${0.6*life*ba})`:`rgba(255,65,15,${0.5*life*ba})`;
    const g=ctx.createRadialGradient(fx,fy,0,fx,fy,r); g.addColorStop(0,col); g.addColorStop(1,'rgba(255,40,0,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(fx,fy,r,0,Math.PI*2); ctx.fill(); }
  for(let i=0;i<6;i++){ const ep=((bn/560)+i*0.17)%1; ctx.globalAlpha=(1-ep)*ba*0.9; ctx.fillStyle=`rgba(255,${(210-ep*140)|0},60,1)`;
    ctx.beginPath(); ctx.arc(x+Math.sin(bn/170+i*2.3)*fs*0.6, baseY-ep*fs*2.5, (1-ep)*1.8+0.4, 0, Math.PI*2); ctx.fill(); }
  ctx.restore();
}
function _idBodyCount(owner){ return (owner&&!owner.dead?1:0)+dogeClones.filter(c=>c.owner===owner&&!c.dead&&c.hp>0).length; }
function _idTrySplit(body, isMain){
  body._idSplitT=(body._idSplitT==null?ID_SPLIT_T:body._idSplitT)-1;
  if(body._idSplitT>0) return false;
  body._idSplitT=ID_SPLIT_T;
  if(body.hp<=ID_SPLIT_COST || body.hp<=0) return false;          // còn ≤100 máu thì hết máu để tách
  const _own = isMain ? body : body.owner;
  if(_idBodyCount(_own)>=ID_MAX_BODIES) return false;
  const _oldSize=body.size, _x0=body.x, _y0=body.y;
  if(!_own._idSz0) _own._idSz0=_own.size;
  const _newHp=body.hp-ID_SPLIT_COST, _newSize=Math.max(5, body.size*ID_SHRINK), _ang=Math.random()*Math.PI*2, _spd=(body._idSpd||1)*1.05;   // nhỏ đi · nhanh hơn 5%
  body.maxHp=_newHp; body.hp=_newHp; body.size=_newSize; body._idSpd=_spd;
  if(isMain) body.topSpeed*=1.05;
  body.vx=Math.cos(_ang)*3; body.vy=Math.sin(_ang)*3;
  body.flash=4;
  _clearSplitStatus(body);
  if(isMain) body._idSplitFx=26;
  _idSpawnClone(_own, body.x, body.y, _newHp, _newSize, _ang+Math.PI);
  const _c=dogeClones[dogeClones.length-1]; if(_c){ _c._idSpd=_spd; _c.vx=Math.cos(_ang+Math.PI)*3; _c.vy=Math.sin(_ang+Math.PI)*3; _c._idSplitT=ID_SPLIT_T; }
  if(tick-_idSplitSnd>=6){ _idSplitSnd=tick; playSample('id_split',0.9); }   // 🫧 tiếng thạch kéo giãn rồi BỤP đứt đôi (tiếng bụp khớp lúc sợi nhầy đứt) — nhiều thân tách cùng lúc chỉ kêu 1 tiếng
  if(_c){ const M={a:body, b:_c, t:0, max:ID_MITO_T, r:_oldSize, rn:_newSize, x0:_x0, y0:_y0, ang:_ang, own:_own}; body._idMito=M; _c._idMito=M; idMito.push(M); }   // 🧫 2 thân đứng yên chồng lên nhau tới lúc phân bào xong
  return true;
}
// 🟠 PHÂN TÁCH KIỂU SLIME: thân CỨNG hoá thành THẠCH (rung nhũn, lóng lánh) → kéo dài ngang gấp đôi → 2 cục tách dần, giữa có
//    SỢI NHẦY kéo căng mảnh dần rồi ĐỨT → 2 con nhỏ hơn (−20%) rung lắc như thạch rồi mới ổn định và bật ra 2 hướng.
//    Lúc đang diễn: 2 thân đứng yên, thân thật ẩn, vẽ bằng ảnh tổng hợp này.
function _idMitoDraw(){
  for(let i=idMito.length-1;i>=0;i--){ const M=idMito[i]; M.t++; if(M.t0==null) M.t0=performance.now(); const q=(performance.now()-M.t0)/500, A=M.a, B=M.b;   // ⏱️ đúng 0.5s thật (không phụ thuộc FPS)
    if(q>=1||!A||!B||A.dead||B.dead){ if(A&&A._idMito===M){ A._idMito=null; if(!A.dead){ A.vx=-Math.cos(M.ang0||0)*3; A.vy=0; } } if(B&&B._idMito===M){ B._idMito=null; if(!B.dead){ B.vx=3; B.vy=0; } } idMito.splice(i,1); continue; }
    const r=M.r, sm=u=>u<=0?0:u>=1?1:u*u*(3-2*u), t=M.t;
    const jel=sm(q/0.22), str=sm((q-0.22)/0.24), sep=sm((q-0.46)/0.3), snap=q>=0.76, aft=snap?(q-0.76)/0.24:0;
    const cx=Math.max(r*2.2,Math.min(W-r*2.2,M.x0)), cy=M.y0, d=r*(0.1+1.05*sep), ax=cx-d, bx=cx+d;
    for(const [U,x] of [[A,ax],[B,bx]]){ U.x=x; U.y=cy; U.vx=0; U.vy=0; }
    const img=_idImgFor(M.own.slotIdx, A.maxHp)||avatarImgs[M.own.slotIdx], ok=img&&img.complete&&img.naturalWidth>0;
    const fl=((M.own.facingDefault)==='right') ? (A._facingRight===false) : !(A._facingRight===false);
    const box=(sz)=>{ const c=img._crop, sw=c?c.sw:img.naturalWidth, sh=c?c.sh:img.naturalHeight, asp=sw/sh; let dw,dh; if(asp>=1){dw=sz*2;dh=dw/asp;}else{dh=sz*2;dw=dh*asp;} return {sx:c?c.sx:0,sy:c?c.sy:0,sw,sh,dw,dh}; };
    const blob=(x,y,sz,sx,sy,gl)=>{ if(!ok) return; const bb=box(sz); ctx.save(); ctx.translate(x,y+bb.dh/2); ctx.scale((fl?-1:1)*sx,sy); ctx.translate(0,-bb.dh/2);   // co giãn neo ở CHÂN như thạch trên mặt đất
      if(gl>0){ const W2=Math.ceil(bb.dw)+2, H2=Math.ceil(bb.dh)+2; let oc=_idMitoDraw._c; if(!oc||oc.width<W2||oc.height<H2){ oc=_idMitoDraw._c=document.createElement('canvas'); oc.width=Math.max(W2,256); oc.height=Math.max(H2,256); }
        const x2=oc.getContext('2d'); x2.clearRect(0,0,oc.width,oc.height); x2.globalCompositeOperation='source-over'; x2.drawImage(_stickerMask(img),bb.sx,bb.sy,bb.sw,bb.sh,1,1,bb.dw,bb.dh);
        x2.globalCompositeOperation='source-atop'; x2.fillStyle=`rgba(255,200,120,${0.25*gl})`; x2.fillRect(0,0,W2,H2); x2.fillStyle=`rgba(255,255,255,${0.35*gl})`; x2.beginPath(); x2.ellipse(1+bb.dw*0.32,1+bb.dh*0.28,bb.dw*0.16,bb.dh*0.09,-0.5,0,Math.PI*2); x2.fill();   // ánh thạch trong + vệt bóng loáng (chỉ trên thân)
        ctx.drawImage(oc,0,0,W2,H2,-bb.dw/2-1,-bb.dh/2-1,W2,H2); }
      else ctx.drawImage(_stickerMask(img),bb.sx,bb.sy,bb.sw,bb.sh,-bb.dw/2,-bb.dh/2,bb.dw,bb.dh);
      ctx.restore(); };
    // rung nhũn: biên độ tăng khi hoá thạch, giảm dần sau khi đứt
    const wobA=(snap?0.16*(1-aft):0.12*jel), wob=Math.sin(t*0.9)*wobA, gloss=snap?1-aft:jel;
    if(!snap){
      if(sep<=0){ const sx=(1+0.95*str)*(1+wob), sy=(1-0.16*str)*(1-wob*0.8); blob(cx,cy,r,sx,sy,gloss); }
      else { const sz=r+(M.rn-r)*sep, sx=(1+0.5*(1-sep))*(1+wob*0.6), sy=(1-0.1*(1-sep))*(1-wob*0.5);
        // 🟠 sợi nhầy nối 2 cục: dày → mảnh dần, võng xuống giữa, đứt lúc tách xong
        const th=r*0.75*Math.pow(1-sep,1.4)+r*0.06, sag=r*0.35*sep, yb=cy+r*0.15;
        ctx.save(); ctx.fillStyle='rgba(236,176,86,0.78)'; ctx.strokeStyle='rgba(150,95,30,0.55)'; ctx.lineWidth=1.2; ctx.beginPath();
        ctx.moveTo(ax,yb-th); ctx.quadraticCurveTo(cx,yb-th*0.35+sag,bx,yb-th); ctx.lineTo(bx,yb+th); ctx.quadraticCurveTo(cx,yb+th*0.35+sag,ax,yb+th); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle='rgba(255,240,210,0.55)'; ctx.beginPath(); ctx.ellipse(cx,yb-th*0.3+sag*0.8,Math.max(1,d*0.45),Math.max(0.8,th*0.18),0,0,Math.PI*2); ctx.fill(); ctx.restore();
        blob(ax,cy,sz,sx,sy,gloss); blob(bx,cy,sz,sx,sy,gloss); }
    } else {
      // đứt sợi: 2 giọt nhầy rụt về 2 bên + bắn vài giọt nhỏ
      if(aft<0.35){ ctx.save(); ctx.fillStyle=`rgba(236,176,86,${0.8*(1-aft/0.35)})`; const k=aft/0.35; for(const s2 of [-1,1]){ ctx.beginPath(); ctx.ellipse(cx+s2*d*(0.35+0.5*k),cy+r*0.15,r*0.14*(1-k),r*0.08*(1-k)+1,0,0,Math.PI*2); ctx.fill(); }
        for(let j=0;j<4;j++){ ctx.beginPath(); ctx.arc(cx+(j-1.5)*r*0.18,cy+r*0.15-Math.sin(k*Math.PI)*r*0.5*(0.5+0.5*((j*7)%3)/2),Math.max(0.8,r*0.05*(1-k)),0,Math.PI*2); ctx.fill(); } ctx.restore(); }
      const sz=M.rn; blob(ax,cy,sz,(1+wob),(1-wob*0.9),gloss); blob(bx,cy,sz,(1-wob),(1+wob*0.9),gloss);
    }
    _drawUnitHpBar(A); _drawUnitHpBar(B);   // vẫn thấy máu (và vẫn ăn dame bình thường) trong lúc tách
  } }

function _cbDrawKnife(ck, ckOwner){
    ctx.save();
    if(ck.flash>0 && !_lowTier(ck)){ ctx.filter='brightness(3)'; }
    _drawUnitHpBar(ck);
    const ckImg = (skill1AvatarImgs[ckOwner.slotIdx]||avatarImgs[ckOwner.slotIdx]);
    const cksz=ck.size;
    ctx.save(); ctx.translate(ck.x,ck.y);
    // 🔪 địch tới gần là rung người lên như đang vung dao chuẩn bị chém
    if(ck._nearEnemy){
      ctx.translate(Math.sin(Date.now()/38)*cksz*0.055+(Math.random()-0.5)*cksz*0.035, (Math.random()-0.5)*cksz*0.03);
      ctx.rotate(Math.sin(Date.now()/34)*0.09);
    }
    // hoạt ảnh vừa bị bật văng: xoay lộn 1 vòng rồi đứng lại
    if((ck._splitFx||0)>0){ const _sp=ck._splitFx/26; ctx.rotate(_sp*Math.PI*2*(ck.vx>=0?1:-1)); }
    // hướng nhìn: đúng cơ chế mặc định như mọi thân phụ khác — quay mặt về địch, không can thiệp gì thêm
    if(ck._facingRight===false) ctx.scale(-1,1);
    if(ckImg && ckImg.complete && ckImg.naturalWidth>0){
      const crop=ckImg._crop;
      let _dw,_dh,_sx,_sy,_sw,_sh;
      if(crop){ const asp=crop.sw/crop.sh; if(asp>=1){_dw=cksz*2;_dh=_dw/asp;}else{_dh=cksz*2;_dw=_dh*asp;} _sx=crop.sx;_sy=crop.sy;_sw=crop.sw;_sh=crop.sh; }
      else { const iw=ckImg.naturalWidth||1, ih=ckImg.naturalHeight||1, asp=iw/ih; if(asp>=1){_dw=cksz*2;_dh=_dw/asp;}else{_dh=cksz*2;_dw=_dh*asp;} _sx=0;_sy=0;_sw=iw;_sh=ih; }
      // viền màu team — thân này trước giờ vẽ trần, không có viền nên nhìn như không thuộc phe nào
      { const _tc=_teamColor(ck.team);
        ctx.save(); if(!_lowTier(ck)){ ctx.shadowColor=_tc; ctx.shadowBlur=(duoCtx||ffa3Ctx)?10:4; }
        _drawStickerOutline(ckImg,_sx,_sy,_sw,_sh,_dw,_dh, Math.max(1.2, cksz*0.036)*((duoCtx||ffa3Ctx)?2.4:1), _tc);
        ctx.restore(); }
      ctx.drawImage(_stickerMask(ckImg),_sx,_sy,_sw,_sh,-_dw/2,-_dh/2,_dw,_dh);
    } else {
      ctx.font=`${Math.round(cksz*1.5)}px serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('🔪',0,0);
    }
    ctx.restore();
    if(ck.flash>0) ctx.filter='none';
  ctx.restore();
}
// 🐹💔 BẬT VĂNG RA 2 CON — thay cho cái chết khi đang ở dạng dung hợp. Mỗi con 200 máu, văng ngược hướng nhau.
// Con CẦM DAO là chính Fighter (giữ đòn cận chiến), con kia là companion trong capybaraKnives (chỉ nảy qua nảy lại).
function _cbSplit(cap){
  if(!cap || !cap._cbFused) return;
  cap._cbFused=false;
  cap.dead=false;
  cap.hp=300; cap.maxHp=300;   // 🐹 con KHÔNG dao (dùng avatar chính) khoẻ hơn: 300 máu
  cap._cbCharging=false; cap._cbDashing=false; cap._cbDashTimer=0; cap._cbChargeCD=0;
  cap._cbSlashCD=20;
  cap._cbRejoinT=CB_REJOIN_T; // đúng bằng độ dài tiếng tách (capy_fuse) — hết bài là hợp lại
  cap._cbWalk=0;             // reset pha dáng đi lạch bạch
  cap._cbSplitFx=26;
  _clearSplitStatus(cap);           // bật văng ra là rũ sạch mọi hiệu ứng đang dính
  cap._cbSuckTo=null; cap._cbSuckFrom=null; cap._cbSucking=false;
  const _ang=Math.random()*Math.PI*2;
  const _kick=12;
  cap.vx=Math.cos(_ang)*_kick; cap.vy=Math.sin(_ang)*_kick;   // văng ra thôi, không kèm dame đập tường
  capybaraKnives.push({
    id:'cbk_'+Date.now()+'_'+Math.floor(Math.random()*99999),
    team:cap.team, owner:cap,
    x:cap.x, y:cap.y, hp:200, maxHp:200, size:Math.round(cap.size*0.805),  // 0.70 rồi tăng thêm 15% theo yêu cầu
    vx:-Math.cos(_ang)*_kick, vy:-Math.sin(_ang)*_kick,
    flash:8, dead:false, _splitFx:26, type:'capybaraknife',
    takeDamage(dmg,attacker,isHuh,isBurn,dotIcon,hitFx){ _summonTakeDamage(this, dmg, attacker, isHuh, isBurn, dotIcon, hitFx); },
  });
  addShake(16,22); koZoom=Math.max(koZoom,0.7);
  spawnParticles(cap.x,cap.y,'#c9a86a',26,false,true);
  spawnParticles(cap.x,cap.y,'#ffffff',12,false,true);
  { const _v=getLibVfxImg('Sonic Impact Burst');
    if(_v) playVFX(_v, cap.x, cap.y, _ang, cap.size*4.4, null, {durFrames:20}); }
  playSample('capy_fuse',0.95);
}

// 🐹💥 VFX cú HÚC — dùng CHUNG cho cả Capybara thường lẫn dạng dung hợp (2 dạng cùng 1 đòn húc, hiệu ứng phải như nhau).
// VFX bám theo thân địch (follow) để luôn nổ ĐÚNG GIỮA người bị húc, không lệch ra sau khi nó bị đẩy văng đi.
function _cbRamImpactFx(target, ang){
  if(!target) return;
  const _img=getLibVfxImg('Sonic Impact Burst');
  if(_img) playVFX(_img, target.x, target.y, ang, target.size*4.5, null, {durFrames:20, follow:target});
  addShake(11,15);
  _hitParticles(target.x,target.y,'#c9a86a',14,false,true);
  _hitParticles(target.x,target.y,'#ffffff',8,false,true);
  fireBursts.push({x:target.x,y:target.y,angle:ang,life:20,maxLife:20,size:target.size*2.1});
}
// ⚡ giáng 1 tia sét từ đỉnh sàn xuống đúng điểm (x,y) — mảng lightningBolts đã có sẵn hệ thống vẽ (4 lớp glow tím
// + nhánh phụ + nhấp nháy), trước giờ chưa chỗ nào push vào nên dùng lại được nguyên vẹn.
let _LIGHT_RED=false;   // bật lên trước khi gọi _strikeLightning để ra tia sét ĐỎ (Evil Larry) thay vì tím
function _strikeLightning(x, y, life){
  const _seed=Array.from({length:48},()=>Math.random());
  const _pts=_genLightPts(x+(Math.random()-0.5)*40, -20, x, y, _seed, 5, 0);
  const _branches=[];
  for(let b=0;b<3;b++){
    const _bi=Math.floor(_pts.length*(0.25+Math.random()*0.5));
    const _p=_pts[Math.min(_pts.length-1,_bi)];
    _branches.push({ pts:_genLightPts(_p[0], _p[1], _p[0]+(Math.random()-0.5)*130, _p[1]+40+Math.random()*70,
                     Array.from({length:24},()=>Math.random()), 3, 0) });
  }
  lightningBolts.push({ pts:_pts, branches:_branches, life:life||34, maxLife:life||34, red:!!_LIGHT_RED });
}
// Lightning bolt point generation (midpoint displacement)
function _genLightPts(x1,y1,x2,y2,seed,depth,si){
  if(depth<=0) return [[x1,y1],[x2,y2]];
  const len=Math.sqrt((x2-x1)**2+(y2-y1)**2)||1;
  const mx=(x1+x2)/2, my=(y1+y2)/2;
  const disp=(seed[si%seed.length]-0.5)*len*0.48;
  const nx=-(y2-y1)/len, ny=(x2-x1)/len;
  const bx=mx+nx*disp, by=my+ny*disp;
  const L=_genLightPts(x1,y1,bx,by,seed,depth-1,si+1);
  const R=_genLightPts(bx,by,x2,y2,seed,depth-1,si+7);
  return [...L.slice(0,-1),...R];
}
function updateShake(){
  if(_cdgQuake>0) _cdgQuake--;
  if(screenShake.dur>0){
    screenShake.dur--;
    const s=screenShake.str*(screenShake.dur/10);
    screenShake.x=(Math.random()-0.5)*s;
    screenShake.y=(Math.random()-0.5)*s;
  } else { screenShake.x=0; screenShake.y=0; }
  if(hitStopCD>0) hitStopCD--;
  if(koZoom>0) koZoom=Math.max(0, koZoom-0.04);
  _flowerSeqTick(); // tick chuỗi Siêu Việt Flower Cat — chạy độc lập khỏi battleFreezeTimer (xem định nghĩa hàm)
  _slChargeTick(); // ☭ tick nạp sáng 2s Stalin Cat — chạy độc lập khỏi battleFreezeTimer (xem định nghĩa hàm)
  _frSeqTick();    // 🐈‍⬛ chuỗi bóng đêm Friend — chạy độc lập khỏi battleFreezeTimer
  if(frSeq) for(const _f of fighters) if(_f.type==='depressedcat' && !_f.dead && _f!==frSeq.owner) _f._dpLamentTick();   // 😿 trận đứng hình vì Friend tắt đèn: kêu than vẫn chạy tiếp
  _smPreTick();    // 💧 màn đứng hình + giọt nước trước khi kết liễu
  _egAwakenTick(); // 😈 Evil Gary đủ 5 cánh sao: đứng hình, quỷ bung cánh, lãnh địa lan ra
  _bjTick();       // ⚔️ Boxing × Jotaro: ĐỌ TAY (đứng hình cả trận)
  _bxDeathTick();  // 💀 Boxing Cat DEATH PUNCH (đứng hình cả trận)
  _btcGodTick();   // 🐱 Cat God: UNCREATION (đứng hình, chạm ngón tay, xoá sổ đối thủ)
  _psTick();       // 🌀 Depressed Cat — Shinra Tensei
  _cbTick();       // 🌑 Chibaku Tensei
  _psAfterTick();  // 🌀 sau Shinra: lơ lửng giữa vũ trụ → Kamui xoáy đi
  if(typeof _cgdTick==='function') _cgdTick();   // ⚔️ kèo Chill Guy: 2 con lao vào nhau
  _ivTick();       // ♾️ Mewing Cat — kết 2 INFINITE VOID: đứng hình, mực đen bọc màn, địch rã vào hố đen → kết trận
  _mwPurpleTick(); // 🟣 Mewing Cat — Hollow Purple: dừng thời gian + cầu tím xoá sổ mọi thứ trên đường bay
  _smCineTick();   // ⚔️🎬 cảnh kết liễu Samurai Cheems — chạy độc lập khỏi battleFreezeTimer
  _susVoteTick();  // 📮 tick chuỗi họp khẩn + bỏ phiếu Sus Cat — cũng phải chạy độc lập khỏi battleFreezeTimer
}
const avatarImgs=[null,null];
const rageAvatarImgs=[null,null];
const mouthAvatarImgs=[null,null];
const attackAvatarImgs=[null,null];
const buffAvatarImgs=[null,null];
const rageAttackAvatarImgs=[null,null];
const skill1AvatarImgs=[null,null];
const skill2AvatarImgs=[null,null];
const skill3AvatarImgs=[null,null];
const skill4AvatarImgs=[null,null];   // 2 ô ảnh mở thêm (ban đầu cho hoạt ảnh NHAI của Troll Face)
const skill5AvatarImgs=[null,null];
const vfxImgs=[null,null]; // sprite-sheet hiệu ứng (VFX 1)
const vfxImgs2=[null,null]; // sprite-sheet hiệu ứng phụ (VFX 2 — vd Evil Larry đánh thường)

function getSlotChar(slotIdx){ return (typeof _slotCharOverride!=='undefined' && _slotCharOverride[slotIdx]) || roster[picks[slotIdx]]; }   // 📖 ô phụ cho quân Summoner Cat
// 🖼️ avatar thật cho LƯỚI ROSTER (màn chờ) — lazy-load theo charKey, cache lại, fallback null nếu chưa có ảnh upload
const _rosterThumbCache={};
function _getRosterThumb(charKey){
  if(_rosterThumbCache[charKey]!==undefined) return _rosterThumbCache[charKey];
  const entry=roster.find(r=>r.charKey===charKey && r.avatarUrl);
  if(!entry){ _rosterThumbCache[charKey]=null; return null; }
  const img=new Image();
  img.onload=()=>{ img._crop=computeCropBox(img); };
  img.src=entry.avatarUrl;
  _rosterThumbCache[charKey]=img;
  return img;
}

// 🪄 Ảnh/GIF upload là ẢNH CHỤP THẬT (nền đặc 1 màu, không có alpha) → hệ thống cắt viền theo silhouette
// (computeCropBox/_stickerMask) không cắt được, hiện nguyên khối vuông nền trắng/đặc xấu.
// Hàm này TỰ ĐỘNG xoá nền: lan (flood-fill) từ toàn bộ viền ngoài ảnh qua các pixel màu gần giống màu nền,
// biến chúng thành trong suốt — CHỈ chạy khi ảnh CHƯA có alpha thật (tránh đụng vào ảnh đã cắt sẵn/VFX có alpha).
// dataUrl vào → dataUrl ra (đã xoá nền) hoặc null nếu không cần/không xử lý được (giữ nguyên ảnh gốc).
function _autoKeyBackgroundDataUrl(dataUrl, cb){
  const img=new Image();
  img.onload=()=>{
    try{
      const w=img.naturalWidth, h=img.naturalHeight;
      if(!w||!h){ cb(null); return; }
      const cv=document.createElement('canvas'); cv.width=w; cv.height=h;
      const c=cv.getContext('2d'); c.drawImage(img,0,0);
      const id=c.getImageData(0,0,w,h); const d=id.data;
      const N=w*h;
      // 1) đã có transparency thật (>2% pixel mờ/trong) → coi như đã tự cắt sẵn, không đụng vào
      let transp=0;
      for(let i=3;i<d.length;i+=4) if(d[i]<250) transp++;
      if(transp > N*0.02){ cb(null); return; }
      // 2) màu nền = trung bình các pixel VIỀN NGOÀI CÙNG
      let br=0,bg=0,bb=0,bn=0;
      for(let x=0;x<w;x++){ for(const y of [0,h-1]){ const idx=(y*w+x)*4; br+=d[idx];bg+=d[idx+1];bb+=d[idx+2]; bn++; } }
      for(let y=1;y<h-1;y++){ for(const x of [0,w-1]){ const idx=(y*w+x)*4; br+=d[idx];bg+=d[idx+1];bb+=d[idx+2]; bn++; } }
      br/=bn; bg/=bn; bb/=bn;
      // 3) flood-fill từ viền qua các pixel gần màu nền (ngưỡng khoảng cách màu)
      const THRESH=34;
      const visited=new Uint8Array(N);
      const within=(idx)=>{ const p=idx*4, dr=d[p]-br, dg=d[p+1]-bg, db=d[p+2]-bb; return Math.sqrt(dr*dr+dg*dg+db*db)<THRESH; };
      const stack=new Int32Array(N); let sp=0;
      const seed=(idx)=>{ if(!visited[idx] && within(idx)){ visited[idx]=1; stack[sp++]=idx; } };
      for(let x=0;x<w;x++){ seed(x); seed((h-1)*w+x); }
      for(let y=0;y<h;y++){ seed(y*w); seed(y*w+w-1); }
      while(sp>0){
        const idx=stack[--sp]; const cx=idx%w, cy=(idx/w)|0;
        if(cx>0) seed(idx-1); if(cx<w-1) seed(idx+1);
        if(cy>0) seed(idx-w); if(cy<h-1) seed(idx+w);
      }
      let removed=0;
      for(let i=0;i<N;i++) if(visited[i]){ d[i*4+3]=0; removed++; }
      if(removed < N*0.01){ cb(null); return; } // không có nền đặc đáng kể để xoá → giữ nguyên ảnh gốc
      c.putImageData(id,0,0);
      cb(cv.toDataURL('image/png'));
    }catch(e){ cb(null); }
  };
  img.onerror=()=>cb(null);
  img.src=dataUrl;
}

// Phân tích bounding box pixel thực của PNG (loại bỏ vùng trong suốt)
function computeCropBox(img){
  const cw=img.naturalWidth, ch=img.naturalHeight;
  const tmp=document.createElement('canvas'); tmp.width=cw; tmp.height=ch;
  const tc=tmp.getContext('2d'); tc.drawImage(img,0,0);
  let data;
  try{ data=tc.getImageData(0,0,cw,ch).data; } catch(e){ return null; }
  let minX=cw,minY=ch,maxX=0,maxY=0;
  for(let y=0;y<ch;y++) for(let x=0;x<cw;x++){
    const a=data[(y*cw+x)*4+3];
    if(a>8){ // alpha > 8 = visible
      if(x<minX) minX=x; if(x>maxX) maxX=x;
      if(y<minY) minY=y; if(y>maxY) maxY=y;
    }
  }
  if(minX>maxX||minY>maxY) return null; // fully transparent
  // add 2px padding
  const pad=2;
  minX=Math.max(0,minX-pad); minY=Math.max(0,minY-pad);
  maxX=Math.min(cw-1,maxX+pad); maxY=Math.min(ch-1,maxY+pad);
  return { sx:minX, sy:minY, sw:maxX-minX+1, sh:maxY-minY+1, iw:cw, ih:ch };
}
