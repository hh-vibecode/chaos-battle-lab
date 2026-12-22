// ==================== 🐹 SCARED HAMSTER ====================
// Bò khắp sàn (đi thẳng, dội tường như The Unknown Guy — không tự đánh ai). Bò vào GẦN GÓC SÀN → dựa sát vào góc tường
// run rẩy sợ hãi (HM_LEAN_T), đồng thời từ GÓC XA NHẤT 2 BÀN TAY BÓNG TỐI móng dài (vẽ kiểu bóng Don't Starve) vươn
// TỪ TỪ ra rồi lần theo con hamster (không ai cản thì ~5s là tới). Tay chạm meme/quân triệu hồi ĐỊCH chắn đường (hoặc chạm
// tới chính hamster) thì tung ĐÒN VỒ (xem _hmActTick) rồi cả 2 tay RỤT về tường. Bóng sống 6s.
const HM_LEAN_T=72, HM_CD=180, HM_SHADOW_LIFE=360, HM_REACH_T=300, HM_EMERGE=75, HM_SWALLOW_DMG=330, HM_SWALLOW_T=50;
// ⏱️ bóng sống 6s (HM_SHADOW_LIFE); không ai cản đường thì tay mất ĐÚNG ~5s (HM_REACH_T) để chạm tới hamster:
//    tốc tay tính lúc mọc ra theo khoảng cách tới hamster (trừ phần chậm lúc mới vươn ra ~37 tick)
// 🖐️ ĐÒN VỒ (user cho tự thiết kế, gọn & mượt): ① LẤY ĐÀ khựng lại, rụt nhẹ về sau theo đúng đường cánh
//    tay + nhấc bổng lên (bóng in dưới sàn), xoè vuốt nhắm con mồi · ② VỒ lao xuống chụp trúng (bám theo vị trí hiện tại của
//    nó) → mất HM_POUNCE_DMG máu + choáng · ③ LÔI: ngón khép vòng quanh người nó, kéo lê nó lùi theo đúng đường tay đã bò
//    về phía tường · ④ BUÔNG, cả 2 tay rụt về. Đầu tay luôn chạy DỌC vệt cũ → cánh tay co duỗi liền mạch, không gãy khúc.
const HM_POUNCE_DMG=280, HM_WIND_T=22, HM_STRIKE_T=7, HM_DRAG_T=48, HM_STUN_T=60;
// 🎲 thêm 2 đòn (random đều 3 đòn, cùng pha lấy đà/lao xuống, đều GIỮ con mồi tại chỗ → tay không phải lượn theo, ít lỗi):
//    'squeeze' VỒ & SIẾT: tóm rồi co ngón siết 3 nhịp × HM_SQZ_DMG (= mốc bóp cũ 3×80) · 'fist' ĐẤM NỆN: nắm tay nhấc cao
//    rồi nện thẳng xuống HM_FIST_DMG + choáng lâu hơn, đè một lúc rồi nhấc lên
const HM_SQZ_DMG=110, HM_SQZ_T=12+30*3, HM_FIST_DMG=280, HM_FIST_STRIKE_T=5, HM_FIST_STUN_T=90, HM_FIST_HOLD_T=16;   // mỗi đòn của bàn tay +30 dame (80→110, 250→280)
const HM_HAND_SPD=1.15;   // bàn tay bóng tối bò nhanh hơn 15%
const HM_KINDS=['pounce','squeeze','fist'];
let hmShadows=[];
// 🌑 TRẬN CÓ SCARED HAMSTER: phần khung NGOÀI sàn tối đen (lòng sàn vẫn xanh) → tay bóng tối như bò từ bóng đêm vào.
//    Không lưu cờ: mỗi khung tự xét lại "trận này có hamster không" → sang trận khác tự về như cũ.
//    Thỉnh thoảng 1 đôi MẮT hé mở trong bóng tối sát mép sàn, liếc nhìn rồi nhắm lại (chỉ ở khung 1vs1 có lề quanh sàn).
let hmEyes=[], _hmEyeCD=150; const HM_EYE_R=16;   // mắt TO (dấu mắt của Friend gốc chỉ ~8)
function _hmDarkOn(){ return fighters.some(f=>f && f.type==='scaredhamster'); }
function _hmDarkSet(on){ const b=document.body; if(b && b.classList.contains('hm-dark')!==on) b.classList.toggle('hm-dark',on); }
function _hmEyesTick(){
  if(!_hmDarkOn() || !_camActive()){ hmEyes.length=0; return; }
  for(let i=hmEyes.length-1;i>=0;i--) if(++hmEyes[i].t>hmEyes[i].T) hmEyes.splice(i,1);
  if(--_hmEyeCD>0 || hmEyes.length>=2) return;
  _hmEyeCD=200+Math.random()*260;   // ~3.3–7.7s mới hé 1 đôi
  // chỗ đặt: trong dải ĐEN đang THẬT SỰ hiện trên màn (camera hay zoom/lia theo meme), sát ngoài viền sàn (~13px),
  //   tránh khúc giữa phía trên/dưới (chữ tiêu đề + mô tả). Không có chỗ nào lọt khung thì thử lại sau.
  const s0=0.85+Math.random()*0.3, r=HM_EYE_R*s0, off=13+r*1.5+4, z=_camZ||1;
  const vx0=(_camX??W/2)-(_viewW||W)/(2*z), vx1=(_camX??W/2)+(_viewW||W)/(2*z), vy0=(_camY??H/2)-(_viewH||H)/(2*z), vy1=(_camY??H/2)+(_viewH||H)/(2*z);
  const C=[], mg=r*3.2;
  const span=(a,b)=>(b-a>4?a+Math.random()*(b-a):null);
  if(vy0<-off-r*1.6){ for(const [a,b] of [[Math.max(vx0,0)+mg,Math.min(vx1,W*0.22)],[Math.max(vx0,W*0.78),Math.min(vx1,W)-mg]]){ const x=span(a,b); if(x!==null) C.push({x,y:-off-4}); } }
  if(vy1>H+off+r*1.6){ for(const [a,b] of [[Math.max(vx0,0)+mg,Math.min(vx1,W*0.12)],[Math.max(vx0,W*0.88),Math.min(vx1,W)-mg]]){ const x=span(a,b); if(x!==null) C.push({x,y:H+off}); } }
  if(vx0<-off-mg){ const y=span(Math.max(vy0,0)+r*2,Math.min(vy1,H)-r*2); if(y!==null) C.push({x:-off-r*1.6,y}); }
  if(vx1>W+off+mg){ const y=span(Math.max(vy0,0)+r*2,Math.min(vy1,H)-r*2); if(y!==null) C.push({x:W+off+r*1.6,y}); }
  if(!C.length){ _hmEyeCD=30; return; }
  const P=C[Math.floor(Math.random()*C.length)], side=0;
  hmEyes.push({x:P.x,y:P.y,side,t:0,T:150+Math.random()*80,s:s0,look:Math.random()*Math.PI*2,blink:60+Math.random()*50});
}
function _hmEyesDraw(){
  // đôi mắt 2 màu (vàng/hồng) y như mắt Friend, phóng to: hé mở → liếc về phía hamster → chớp 1 cái → nhắm lại
  const hm=fighters.find(f=>f.type==='scaredhamster' && !f.dead);
  for(const e of hmEyes){
    const tt=e.t, T=e.T, open=Math.min(1,tt/16)*Math.min(1,(T-tt)/16)*((Math.abs(tt-e.blink)<4)?0.1:1);
    if(open<=0.02) continue;
    const r=HM_EYE_R*e.s, la=hm?Math.atan2(hm.y-e.y,hm.x-e.x):e.look+Math.sin(tt*0.05);
    const bl=0.8+0.2*Math.sin(tt*0.15);
    _frEyePair(e.x,e.y,r,open,Math.cos(la)*r*0.32,Math.sin(la)*r*0.2,bl,0.9*Math.min(1,open*1.5),true);   // 2 màu vàng/hồng như mắt Friend
  }
}
// 🖼️ bộ ảnh Scared Hamster (user gửi, đã tách nền xanh): sợ hãi cầm thánh giá (lúc nép góc / bị nuốt)
//    + 10 khung CHẠY nhìn ngang (quay PHẢI; đã căn cùng khổ, cùng trọng tâm để chạy không giật)
const HM_IMG={}; for(const k of ['SCARED']){ HM_IMG[k]=new Image(); HM_IMG[k].src='assets/img/scaredhamster/HM_'+k+'.webp'; }
const HM_RUN=[]; for(let i=0;i<10;i++){ const im=new Image(); im.src='assets/img/scaredhamster/HM_RUN'+i+'.webp'; HM_RUN.push(im); }
// chọn dáng: nép góc / bị nuốt / còn bóng tối → sợ hãi; còn lại → chu kỳ chạy 10 khung, nhịp theo QUÃNG ĐƯỜNG
// đi được (chạy nhanh thì chân guồng nhanh), lật theo hướng ngang (đi dọc thì giữ hướng mặt cũ)
function _hmPose(f){
  if(f._hmPoseT===tick && f._hmPoseC) return f._hmPoseC;
  let img;
  const vx=f.vx||0, vy=f.vy||0;
  if((f._hmLeanT||0)>0 || (f._hmSwallowT||0)>0 || hmShadows.some(sh=>sh.owner===f) || (hmWin && hmWin.f===f)) img=HM_IMG.SCARED;   // (thắng: ôm thánh giá run rẩy)
  else {
    if(f._hmPoseT!==undefined && tick>f._hmPoseT) f._hmRunPh=((f._hmRunPh||0)+Math.max(0.12,Math.hypot(vx,vy)*0.09)*(tick-f._hmPoseT))%10;
    if(Math.abs(vx)>0.05) f._hmFaceL=vx<0;
    img=HM_RUN[Math.floor(f._hmRunPh||0)%10];
  }
  const flip=img===HM_IMG.SCARED?false:!!f._hmFaceL;
  f._hmPoseT=tick; f._hmPoseC={img:(img.complete&&img.naturalWidth)?img:null, flip};
  return f._hmPoseC;
}
function _hmNearCorner(f){ const m=f.size*2.2; return (f.x<m||f.x>W-m) && (f.y<m||f.y>H-m); }
function _hmSpawnShadow(f){
  // 2 tay mọc ra từ GẦN GIỮA 2 bức tường xa hamster nhất (1 tường dọc + 1 tường ngang), vươn VUÔNG GÓC vào sàn rồi mới
  // lượn dần về phía hamster — 2 tay đến từ 2 hướng khác nhau, không dính chùm.
  const S={owner:f, t:0, hit:new Set(), dying:0, seed:Math.random()*9, act:null};
  const X=f.x<W/2?W:0, Y=f.y<H/2?H:0, jx=(Math.random()-0.5)*0.2, jy=(Math.random()-0.5)*0.2;
  const A=[{ax:X, ay:H*(0.5+jy), nx:X?-1:1, ny:0, ph:0}, {ax:W*(0.5+jx), ay:Y, nx:0, ny:Y?-1:1, ph:1.7}];
  S.hands=A.map((h,i)=>{ const d=Math.hypot(f.x-h.ax,f.y-h.ay);
    return {...h, mir:i?-1:1, mirT:i?-1:1, tx:h.ax, ty:h.ay, hx:h.nx, hy:h.ny, trail:[{x:h.ax,y:h.ay}], close:0, spd:d*1.15*HM_HAND_SPD/(HM_REACH_T-37)}; });
  hmShadows.push(S);
}
function _hmHold(u,x,y){ u.x=x; u.y=y; u.vx=0; u.vy=0; if(u.stun!==undefined) u.stun=Math.max(u.stun||0,2); }
function _hmTrail(h){ const L=h.trail[h.trail.length-1]; if(Math.hypot(h.tx-L.x,h.ty-L.y)>8){ h.trail.push({x:h.tx,y:h.ty}); if(h.trail.length>160) h.trail.splice(1,1); } }
// lùi đầu tay NGƯỢC theo vệt đã bò (cánh tay co lại đúng đường cũ); tay vẫn chĩa ra ngoài theo thân cánh tay
function _hmBack(h,step){
  while(step>0){ const tg=h.trail.length>1 ? h.trail[h.trail.length-1] : {x:h.ax,y:h.ay};
    const dx=tg.x-h.tx, dy=tg.y-h.ty, d=Math.hypot(dx,dy);
    if(d>0.5){ h.hx=-dx/d; h.hy=-dy/d; }
    if(d<=step){ h.tx=tg.x; h.ty=tg.y; step-=d; if(h.trail.length>1) h.trail.pop(); else break; }
    else { h.tx+=dx/d*step; h.ty+=dy/d*step; step=0; } }
}
function _hmEndAct(S){ const A=S.act;
  if(A && A.u){ delete A.u._hmGrab; if(A.hold && A.u.stun!==undefined) A.u.stun=Math.max(A.u.stun||0,20); }
  for(const h of S.hands){ h.lift=0; h.pose=null; } S.act=null; }
function _hmActTick(S,f){
  const A=S.act, u=A.u, h=S.hands[A.hi], R=(u&&u.size)||20, fist=A.kind==='fist';
  A.t++;
  const gone=!u || u.dead || (u.hp!==undefined && u.hp<=0);
  const aim=()=>{ const dx=u.x-h.tx, dy=u.y-h.ty, d=Math.hypot(dx,dy); if(d>1){ h.hx=dx/d; h.hy=dy/d; } };
  const ST=fist?HM_FIST_STRIKE_T:HM_STRIKE_T;
  if(A.t<=HM_WIND_T){   // ① lấy đà: rụt về sau (ease-out) + nhấc lên, vẫn nhắm con mồi (đấm: nắm tay lại, nhấc CAO hơn)
    if(gone){ _hmEndAct(S); S.retract=true; return; }
    const p=A.t/HM_WIND_T, e=1-Math.pow(1-p,3), want=R*1.3*e;
    _hmBack(h, Math.max(0,want-(A.back||0))); A.back=want; aim();
    h.lift=e*(fist?1.6:1); h.pose=fist?'fist':'lunge';
    if(A.t===HM_WIND_T){ A.fx=h.tx; A.fy=h.ty; }
  } else if(A.t<=HM_WIND_T+ST){   // ② lao xuống (ease-in) đúng chỗ con mồi đang đứng
    if(gone){ _hmEndAct(S); S.retract=true; return; }
    const p=(A.t-HM_WIND_T)/ST, e=p*p;
    h.tx=A.fx+(u.x-A.fx)*e; h.ty=A.fy+(u.y-A.fy)*e; _hmTrail(h); aim();
    h.lift=(1-e)*(fist?1.6:1); h.pose=fist?'fist':'closing';
    if(A.t===HM_WIND_T+ST){
      h.lift=0; A.hold=true; A.hx=u.x; A.hy=u.y;
      playSample(Math.random()<0.5?'hm_claw1':'hm_claw2', 1.0);   // 🔊 tiếng sinh vật bóng tối lúc móng vuốt đập xuống
      if(fist){ u.takeDamage(HM_FIST_DMG, u===f?null:f); if(u.stun!==undefined) u.stun=Math.max(u.stun||0,HM_FIST_STUN_T); addShake(13,10); spawnParticles(u.x,u.y,'#1a0826',22,false,true); }
      else if(A.kind==='pounce'){ u.takeDamage(HM_POUNCE_DMG, u===f?null:f); if(u.stun!==undefined) u.stun=Math.max(u.stun||0,HM_STUN_T); addShake(9,7); spawnParticles(u.x,u.y,'#1a0826',14,false,true); }
      else { if(u.stun!==undefined) u.stun=Math.max(u.stun||0,HM_SQZ_T+10); addShake(5,5); }
    }
  } else {
    const q=A.t-HM_WIND_T-ST;
    if(!u._hmGrab) u._hmGrab={sx:1,sy:1,lift:0};   // hamster bị tóm: moveLogic nhường vị trí cho tay
    if(A.kind==='pounce'){   // ③ VỒ & LÔI: kéo con mồi lùi theo đường tay về phía tường, nhanh dần rồi chậm lại trước khi buông
      if(gone || q>HM_DRAG_T){ _hmEndAct(S); S.retract=true; return; }
      const sp=Math.min(3.2,0.4+q*0.12)*Math.min(1,(HM_DRAG_T-q)/10+0.15);
      _hmBack(h,sp); h.pose='grip';
      _hmHold(u, Math.max(R,Math.min(W-R,h.tx)), Math.max(R,Math.min(H-R,h.ty)));
    } else if(A.kind==='squeeze'){   // ③ VỒ & SIẾT: giữ nguyên tại chỗ, ngón co thành vòng nhỏ siết 3 nhịp (mỗi nhịp HM_SQZ_DMG)
      if(gone || q>HM_SQZ_T){ _hmEndAct(S); S.retract=true; return; }
      // mỗi nhịp 30 tick: siết vào (4) → giữ chặt run bần bật (6) → nới ra, con mồi nảy lại như thạch (20).
      // Ngón khép DỌC trục cánh tay (đầu ngón kéo về lòng bàn tay) → con mồi bị ép dẹp theo trục đó, phình sang 2 bên (≈ giữ thể tích)
      const k=(q-12)%30; let pz=0;
      if(q>=12){ if(k<4) pz=Math.pow(k/4,2); else if(k<10) pz=1; else { const x=(k-10)/20; pz=(1-x)*Math.cos(x*Math.PI*2.5); } }
      const G=u._hmGrab; G.ax=h.angS??Math.atan2(h.hy,h.hx); G.c=1-0.3*pz; G.e=1/Math.pow(G.c,0.8);
      const tr=(pz>0.9)?R*0.03:0;   // run lên lúc bị siết chặt
      _hmHold(u,A.hx+(Math.random()-0.5)*tr*2,A.hy+(Math.random()-0.5)*tr*2);
      h.pose=pz>0.45?'squeeze':'grip';
      if(q>=12 && k===0 && q<12+30*3){ u.takeDamage(HM_SQZ_DMG, u===f?null:f); addShake(6,5); spawnParticles(u.x,u.y,'#1a0826',8,false,true); }
    } else {   // ③ ĐẤM NỆN: nắm đấm đè lên con mồi một lúc rồi nhấc đi
      if(gone || q>HM_FIST_HOLD_T){ _hmEndAct(S); S.retract=true; return; }
      _hmHold(u,A.hx,A.hy); h.pose='fist';
    }
  }
}
function _hmAnim(S){
  const f=S.owner;
  for(const h of S.hands){
    if(h.rx===undefined){ h.rx=h.tx; h.ry=h.ty; h.angS=Math.atan2(h.hy,h.hx); h.clS=0; h.clV=0; h.cph=0; }
    const ox=h.rx, oy=h.ry;
    // 🤲 2 tay như 1 ĐÔI TAY THẬT: lòng bàn tay (phía ngón quặp) luôn quay VỀ PHÍA TAY KIA. Cần đổi phía thì XOAY cổ tay
    //    sang (mir chạy mượt qua 0 → bàn tay nghiêng cạnh rồi lật), không lật bụp. Tay kia gần như thẳng trước/sau thì giữ nguyên.
    { const o=S.hands[S.hands.indexOf(h)^1];
      if(o){ const vx=(o.rx??o.tx)-(h.rx??h.tx), vy=(o.ry??o.ty)-(h.ry??h.ty), vl=Math.hypot(vx,vy)||1, ag=h.angS??Math.atan2(h.hy,h.hx), c=(Math.cos(ag)*vy-Math.sin(ag)*vx)/vl;
        if(Math.abs(c)>0.2) h.mirT=c>0?1:-1; }
      h.mir=(h.mir??h.mirT)+((h.mirT??1)-(h.mir??h.mirT))*0.2; if(Math.abs(h.mir-h.mirT)<0.02) h.mir=h.mirT; }
    const fast=!!h.pose;   // đang ra đòn → bám sát vị trí thật (không trễ lúc nện/chụp trúng)
    h.rx+=(h.tx-h.rx)*(fast?1:0.45); h.ry+=(h.ty-h.ry)*(fast?1:0.45);
    const moved=Math.hypot(h.rx-ox,h.ry-oy);
    const want=Math.atan2(h.hy,h.hx), dA=Math.atan2(Math.sin(want-h.angS),Math.cos(want-h.angS));
    h.angS+=dA*(fast?0.55:0.18);
    let tgt=0;
    if(!S.act && !S.retract && f){   // sắp chạm địch → xoè vuốt lấy đà
      for(const u of [...fighters.filter(o=>o.team!==f.team && !o.dead), ..._summonFoes(f.team)]){
        const d=Math.hypot(u.x-h.tx,u.y-h.ty); if(d<(u.size||20)*3.2 && !S.hit.has(u)){ tgt=Math.min(tgt,-0.45*(1-d/((u.size||20)*3.2))); } } }
    if(S.retract) tgt=-0.2;
    h.clV+=(tgt-h.clS)*0.28; h.clV*=0.62; h.clS+=h.clV;          // lò xo: siết nhanh, lố nhẹ, bật về
    h.cph+=0.06+moved*0.09;                                      // nhịp bò theo quãng đường
  }
}
// bóng tối đi rồi → hamster bò ra khỏi góc, hướng về giữa sàn (không nép tiếp)
function _hmFlee(f){ if(!f || f.dead) return; const a=Math.atan2(H/2-f.y,W/2-f.x)+(Math.random()-0.5)*0.6; f._hmLeanT=0; f._hmDirA=a; f._lastAngle=a; f.vx=Math.cos(a)*f.topSpeed*0.6; f.vy=Math.sin(a)*f.topSpeed*0.6; }
// 🔊 nhạc hộp nhạc chạy suốt lúc tay bóng tối còn trên sàn; tiếng bò chỉ kêu lúc tay đang bò (không vồ / không rụt / không tan)
let _hmBoxSfx=null, _hmCrawlSfx=null;
function _hmLoopSnd(cur,key,on){
  if(on){ if(cur) return cur; const a=AUDIO_SAMPLES[key]; if(!a) return null;
    try{ const c=a.cloneNode(); c.loop=true; c.volume=1; _mixRoute(c); c.play().catch(()=>{}); return c; }catch(e){ return null; } }
  if(cur) _stopLoopAudio(cur); return null;
}
function _hmSoundTick(){
  _hmBoxSfx=_hmLoopSnd(_hmBoxSfx,'hm_musicbox',hmShadows.length>0);
  _hmCrawlSfx=_hmLoopSnd(_hmCrawlSfx,'hm_crawl',hmShadows.some(S=>!S.dying && !S.act && !S.retract));
}
function _hmTick(){
  for(const f of fighters){ if(f.type!=='scaredhamster' || f.dead) continue;
    if(f._hmCD>0) f._hmCD--;
    if(f._hmSwallowT>0) f._hmSwallowT--;
    if(_hmNearCorner(f) && f.hp<f.maxHp){   // 💚 đứng ở góc: hồi 10 máu mỗi 0.5s
      f._hmHealT=(f._hmHealT||0)+1;
      if(f._hmHealT>=Math.round(0.5*_egTps())){ f._hmHealT=0; const _h=Math.min(10,f.maxHp-f.hp); f.hp+=_h; _healFloat(f.x,f.y,f.size,_h,f); }
    } else f._hmHealT=0;
    if(!_hmNearCorner(f) && !hmShadows.some(s=>s.owner===f)) f._hmArmed=true;   // phải RỜI khỏi góc mới được kích hoạt lần nữa
    if(f._hmArmed!==false && !(f._hmLeanT>0) && !hmShadows.some(s=>s.owner===f) && _hmNearCorner(f)){
      f._hmLeanT=HM_LEAN_T; f._hmCD=HM_CD; f._hmArmed=false;   // mỗi lần nép góc chỉ 1 lượt tay
      playSample('hm_scared',1.0);   // 😱 hoảng sợ
      f._hmCornerX = f.x<W/2 ? f.size*0.9 : W-f.size*0.9; f._hmCornerY = f.y<H/2 ? f.size*0.9 : H-f.size*0.9;
      _hmSpawnShadow(f);
    }
  }
  for(let i=hmShadows.length-1;i>=0;i--){ const S=hmShadows[i], f=S.owner;
    _hmAnim(S);
    if(S.dying){ if(++S.dying>30){ hmShadows.splice(i,1); _hmFlee(f); } continue; }
    S.t++;
    if(!f || f.dead || S.t>HM_SHADOW_LIFE){ S.dying=1; _hmEndAct(S); continue; }   // ⏳ hết 6s → tan
    if(S.act){ _hmActTick(S,f); continue; }   // đang xử con mồi → tay thôi đuổi hamster
    if(S.retract){   // 🔙 rụt về: đầu tay lùi ngược theo đúng đường đã bò, về tới tường thì biến mất
      let done=true;
      for(const h of S.hands){ _hmBack(h,16); if(h.trail.length>1 || Math.hypot(h.tx-h.ax,h.ty-h.ay)>1) done=false; }
      if(done){ hmShadows.splice(i,1); _hmFlee(f); }
      continue; }
    const em=Math.min(1,S.t/HM_EMERGE);
    for(const h of S.hands){
      // bò: hướng đầu tay xoay DẦN về phía hamster (lúc đầu vuông góc với tường) → đường bò cong tự nhiên
      const dx=f.x-h.tx, dy=f.y-h.ty, d=Math.hypot(dx,dy)||1, want=Math.atan2(dy,dx);
      let cur=Math.atan2(h.hy,h.hx), dA=Math.atan2(Math.sin(want-cur),Math.cos(want-cur));
      const turn=d<140?0.14:0.035; cur+=Math.max(-turn,Math.min(turn,dA)); h.hx=Math.cos(cur); h.hy=Math.sin(cur);
      const sp=Math.min(d, h.spd*(0.25+0.75*em*em));   // vươn ra TỪ TỪ rồi mới nhanh dần
      h.tx+=h.hx*sp; h.ty+=h.hy*sp; h.tx=Math.max(4,Math.min(W-4,h.tx)); h.ty=Math.max(4,Math.min(H-4,h.ty));
      _hmTrail(h); }
    // 🖐️ tay chạm địch chắn đường (meme + quân triệu hồi có máu) → ĐÒN VỒ
    let caught=false;
    for(const u of [...fighters.filter(o=>o.team!==f.team && !o.dead), ..._summonFoes(f.team)]){
      if(S.hit.has(u)) continue;
      const hi=S.hands.findIndex(h=>Math.hypot(u.x-h.tx,u.y-h.ty)<16+(u.size||20));
      if(hi<0) continue;
      S.hit.add(u); S.act={u,hi,t:0,kind:HM_KINDS[Math.floor(Math.random()*HM_KINDS.length)]}; caught=true; break;
    }
    if(caught) continue;
    // 🐹 chạm tới CHÍNH hamster → nó cũng ăn đúng đòn vồ như meme khác
    if(em>=0.6){ const hi=S.hands.findIndex(h=>Math.hypot(f.x-h.tx,f.y-h.ty)<16+f.size*0.7);
      if(hi>=0){ S.act={u:f,hi,t:0,kind:HM_KINDS[Math.floor(Math.random()*HM_KINDS.length)]}; f._hmLeanT=0; } }
  }
}
function _hmN(k,b){ const v=Math.sin(k*127.1+b*311.7)*43758.5453; return v-Math.floor(v)-0.5; }
// 🦾 CÁNH TAY vẽ tay CÙNG NÉT với bộ ảnh bàn tay: đen bóng, mép run nhẹ kiểu hand-draw, vệt sáng ngắn chạy dọc thớ tay
//    (y như cẳng tay sẵn trong ảnh). Đường tay = spline mượt qua vệt bò; đoạn cuối luôn THẲNG theo hướng cổ tay của ảnh
//    và bề ngang khớp đúng bề ngang cổ tay → nối liền không thấy mối, uốn lượn dẻo theo bàn tay. Gốc tan vào vũng bóng ở tường.
function _hmHash(a,b){ const v=Math.sin(a*127.1+b*311.7)*43758.5453; return v-Math.floor(v); }
function _hmArmSprite(h,W0,wd,a,seed){
  const ux=Math.cos(W0.a), uy=Math.sin(W0.a), Lf=wd*1.3;
  // điểm điều khiển: gốc tường → vệt bò (bỏ đoạn quá sát cổ tay) → đầu cẳng tay thẳng → cổ tay (lấn vào ảnh 1 chút)
  const P=[{x:h.ax,y:h.ay}];
  for(const q of h.trail.slice(1)) if(Math.hypot(q.x-W0.x,q.y-W0.y)>Lf*1.6) P.push(q);
  const F={x:W0.x-ux*Lf, y:W0.y-uy*Lf};
  if(Math.hypot(P[0].x-W0.x,P[0].y-W0.y)<Lf*1.2){ P.length=0; P.push({x:W0.x-ux*Lf*1.2,y:W0.y-uy*Lf*1.2}); }
  P.push(F, {x:W0.x+ux*wd*0.12, y:W0.y+uy*wd*0.12});
  // Catmull-Rom → polyline dày
  const D=[]; for(let i=0;i<P.length-1;i++){ const p0=P[Math.max(0,i-1)], p1=P[i], p2=P[i+1], p3=P[Math.min(P.length-1,i+2)];
    const seg=Math.max(2,Math.ceil(Math.hypot(p2.x-p1.x,p2.y-p1.y)/6));
    for(let j=0;j<seg;j++){ const t=j/seg, t2=t*t, t3=t2*t;
      D.push({x:0.5*(2*p1.x+(-p0.x+p2.x)*t+(2*p0.x-5*p1.x+4*p2.x-p3.x)*t2+(-p0.x+3*p1.x-3*p2.x+p3.x)*t3),
              y:0.5*(2*p1.y+(-p0.y+p2.y)*t+(2*p0.y-5*p1.y+4*p2.y-p3.y)*t2+(-p0.y+3*p1.y-3*p2.y+p3.y)*t3)}); } }
  D.push(P[P.length-1]);
  const n=D.length; if(n<2) return;
  const S=[0]; for(let i=1;i<n;i++) S.push(S[i-1]+Math.hypot(D[i].x-D[i-1].x,D[i].y-D[i-1].y)); const L=S[n-1]||1;
  // sóng uốn chạy dọc tay (tắt ở gốc & ở đoạn cẳng tay để khớp cổ tay)
  const C=[], N=[], Wd=[];
  for(let i=0;i<n;i++){ const p=D[Math.max(0,i-1)], q=D[Math.min(n-1,i+1)], dx=q.x-p.x, dy=q.y-p.y, l=Math.hypot(dx,dy)||1, nx=-dy/l, ny=dx/l;
    const s=S[i], toW=L-s, damp=Math.min(1,s/(wd*1.5))*Math.min(1,Math.max(0,(toW-Lf*1.1)/(Lf*1.5)));
    const o=wd*0.22*damp*Math.sin((h.cph||0)*1.4+(1-s/L)*4.5+seed);
    C.push({x:D[i].x+nx*o, y:D[i].y+ny*o}); N.push({x:nx,y:ny});
    // bề ngang: gốc loe ra (chìm vào bóng) · giữa bắp tay hơi phình · về cổ tay đúng = bề ngang ảnh
    const flare=1+0.45*Math.max(0,1-s/(wd*1.6)), mid=1+0.12*Math.sin(Math.PI*Math.min(1,s/Math.max(1,L-Lf))), wr=Math.min(1,toW/Lf);
    const jit=(Math.sin(s*0.09+seed*3)*0.55+Math.sin(s*0.23+seed*7)*0.3)*wd*0.035;
    Wd.push(wd*0.5*(wr*flare*mid+(1-wr))+jit*wr); }
  ctx.save(); ctx.globalAlpha=a;
  _hmSmokeBlob(h.ax,h.ay,wd*1.25,1);   // vũng bóng ở chân tường — tay trồi lên từ đây
  ctx.fillStyle='#050505'; ctx.beginPath();
  for(let i=0;i<n;i++){ const j=Math.sin(S[i]*0.17+seed*5)*wd*0.02; const x=C[i].x+N[i].x*(Wd[i]+j), y=C[i].y+N[i].y*(Wd[i]+j); i?ctx.lineTo(x,y):ctx.moveTo(x,y); }
  for(let i=n-1;i>=0;i--){ const j=Math.sin(S[i]*0.15+seed*9)*wd*0.02; ctx.lineTo(C[i].x-N[i].x*(Wd[i]+j), C[i].y-N[i].y*(Wd[i]+j)); }
  ctx.closePath(); ctx.fill();
  // vệt sáng bóng: các nét ngắn chạy DỌC tay theo từng "thớ" (vị trí cố định theo chiều dài tay → không nhấp nháy)
  ctx.lineCap='round'; const step=wd*0.42, rows=[-0.62,-0.34,-0.08,0.2,0.46,0.7];
  for(let r=0;r<rows.length;r++){ for(let b=0;b*step<L-wd*0.2;b++){ const hv=_hmHash(b,r+seed*13); if(hv<0.62) continue;
    const s0=b*step+_hmHash(b+7,r)*step*0.5, s1=s0+wd*(0.14+0.22*_hmHash(b,r+3)); if(s0<wd*0.9) continue;
    let i0=0; while(i0<n-1 && S[i0]<s0) i0++; let i1=i0; while(i1<n-1 && S[i1]<s1) i1++; if(i1<=i0) continue;
    ctx.strokeStyle=`rgba(${165+(hv*40|0)},${165+(hv*40|0)},${170+(hv*40|0)},${0.2+0.35*hv})`; ctx.lineWidth=Math.max(0.7,wd*(0.012+0.018*hv));
    ctx.beginPath(); for(let i=i0;i<=i1;i++){ const o=rows[r]*Wd[i]; const x=C[i].x+N[i].x*o, y=C[i].y+N[i].y*o; i>i0?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.stroke(); } }
  ctx.restore();
}
function _hmSmokeBlob(x,y,r,a){ const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(0,0,0,${0.85*a})`); g.addColorStop(0.6,`rgba(5,0,10,${0.55*a})`); g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }
// ── VẼ DƯỚI MEME: cánh tay + bàn tay đang bò sát mặt sàn + bóng con mồi bị nhấc
// 🖐️ BỘ ẢNH TAY BÓNG TỐI (user gửi, ChatGPT vẽ — đã tách nền xanh): 10 tư thế, cổ tay luôn vào từ mép TRÁI ảnh, tay chĩa PHẢI.
//    grip/squeeze (bản vẽ lại KHÔNG có vật thể: ngón khép thành vòng): lúc cầm, CẢ bàn tay vẽ ĐÈ LÊN con mồi
//    (không bị meme che khuất — tay "đấm xuyên" qua meme), lỗ vòng ngón đặt đúng tâm con mồi.
//    meta: w,h = cỡ ảnh · wy = độ cao tâm cổ tay · ww = bề dày cổ tay · bx,by,brx,bry = tâm & bán kính LỖ VÒNG NGÓN (= chỗ đặt con mồi)
const HM_HAND_META={"crawlA": {"w": 391, "h": 204, "wy": 74.0, "ww": 90.0}, "crawlB": {"w": 333, "h": 203, "wy": 85.0, "ww": 86.0}, "lunge": {"w": 382, "h": 315, "wy": 167.0, "ww": 90.0}, "closing": {"w": 333, "h": 238, "wy": 107.5, "ww": 91.0}, "fist": {"w": 321, "h": 192, "wy": 103.5, "ww": 91.0, "fo": 205}, "throw": {"w": 385, "h": 320, "wy": 145.0, "ww": 88.0}, "slap": {"w": 372, "h": 178, "wy": 92.0, "ww": 92.0}, "retreat": {"w": 339, "h": 230, "wy": 90.0, "ww": 84.0}, "grip": {"w": 333, "h": 238, "wy": 107.5, "ww": 91.0, "bx": 189.5, "by": 148.0, "brx": 65.5, "bry": 56.0}, "squeeze": {"w": 308, "h": 225, "wy": 106.0, "ww": 90.0, "bx": 201.5, "by": 145.5, "brx": 42.5, "bry": 45.5}};
const HM_HAND_IMG={};
for(const k of ['crawlA','crawlB','lunge','closing','grip','squeeze','fist','throw','slap','retreat']){ HM_HAND_IMG[k]=new Image(); HM_HAND_IMG[k].src='assets/img/scaredhamster/HAND_'+k+'.webp'; }
function _hmHandK(S){ return 0.495*((S.owner?S.owner.size:40)/40); }   // tỉ lệ ảnh → sân (tay dài ~4.4× size hamster)
// tư thế tay: theo pha đòn vồ (h.pose) / rụt về / sắp chạm địch thì xoè vuốt / còn lại bò 2 khung luân phiên
function _hmPoseFor(S,h){
  if(S.retract) return 'retreat';
  if(h.pose) return h.pose;
  if((h.clS??0)<-0.15) return 'lunge';
  return Math.sin((h.cph||0)*2)>0 ? 'crawlA' : 'crawlB';
}
function _hmBlit(img,meta,wx,wy,ang,k,a,mir){   // mir=-1: lật gương qua trục cổ tay → thành tay bên kia
  if(!img || !img.complete || !img.naturalWidth) return;
  ctx.save(); ctx.globalAlpha=a; ctx.translate(wx,wy); ctx.rotate(ang); ctx.scale(k,k*(mir||1));
  ctx.drawImage(img,0,-meta.wy,meta.w,meta.h); ctx.restore();
}
// cổ tay của tay đang bò: lùi từ điểm tay (rx,ry) về sau 35% chiều dài ảnh
function _hmWristFree(h,pose,k){ const m=HM_HAND_META[pose], a=h.angS??Math.atan2(h.hy,h.hx), off=(m.fo??m.w*0.35)*k;   // fo: điểm tay rơi đúng giữa nắm đấm
  return {x:(h.rx??h.tx)-Math.cos(a)*off, y:(h.ry??h.ty)-Math.sin(a)*off, a}; }
// cổ tay của tay đang CẦM: đặt sao cho tâm quả bóng trong ảnh trùng tâm con mồi
function _hmWristGrip(w,pose,k,mir){ const m=HM_HAND_META[pose], a=Math.atan2(w.dir.y,w.dir.x), lx=m.bx*k, ly=(m.by-m.wy)*k*(mir||1);
  return {x:w.C.x-(lx*Math.cos(a)-ly*Math.sin(a)), y:w.C.y-(lx*Math.sin(a)+ly*Math.cos(a)), a}; }
// 🌑 vài vệt bóng tối thỉnh thoảng lan nhẹ từ ngoài mép vào sàn (trận có Scared Hamster), rồi rút lại
let hmWisps=[], _hmWispCD=120;
function _hmWispsDraw(){
  if(!_hmDarkOn()){ hmWisps.length=0; return; }
  if(battleFreezeTimer<=0 && --_hmWispCD<=0 && hmWisps.length<2){ _hmWispCD=180+Math.random()*240;
    hmWisps.push({side:Math.floor(Math.random()*4), u:0.15+Math.random()*0.7, t:0, T:200+Math.random()*120, len:50+Math.random()*60, w:30+Math.random()*25, seed:Math.random()*9}); }
  for(let i=hmWisps.length-1;i>=0;i--){ const w=hmWisps[i]; if(++w.t>w.T){ hmWisps.splice(i,1); continue; }
    const p=w.t/w.T, reach=Math.sin(Math.PI*p), N=[[1,0],[-1,0],[0,1],[0,-1]][w.side], B=[[0,H*w.u],[W,H*w.u],[W*w.u,0],[W*w.u,H]][w.side];
    _shadowCloud(B[0]-N[0]*w.w, B[1]-N[1]*w.w, B[0]+N[0]*w.len*reach, B[1]+N[1]*w.len*reach, w.w*1.6, w.w*0.7, 0.85*Math.min(1,reach*2), tick/60, w.seed, false); }
}
function _hmDrawUnder(){
  for(const S of hmShadows){ const a=(S.dying?Math.max(0,1-S.dying/30):1), em=Math.min(1,S.t/HM_EMERGE), k0=_hmHandK(S), A=S.act;
    S.hands.forEach((h,hi)=>{ const ha=a*Math.min(1,em*2), lift=h.lift||0;
      const hold=!!(A && A.hold && A.hi===hi && A.u && !A.u.dead);
      const kT=k0*(1+0.18*lift); h._kS=(h._kS??kT)+(kT-(h._kS??kT))*0.35;   // nhấc lên → to ra chút (gần mắt hơn)
      let pose, W0;
      if(hold && (h.pose==='grip'||h.pose==='squeeze')){ pose=h.pose; const ang=h.angS??Math.atan2(h.hy,h.hx); W0=_hmWristGrip({C:{x:A.u.x,y:A.u.y},dir:{x:Math.cos(ang),y:Math.sin(ang)}},pose,h._kS,h.mir); }   // vòng ngón ôm quanh người con mồi
      else { pose=_hmPoseFor(S,h); W0=_hmWristFree(h,pose,h._kS); }
      const up=lift*k0*90;   // độ cao khi nhấc bổng
      if(up>0.5){ ctx.save(); ctx.globalAlpha=0.3*lift*ha; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(h.rx??h.tx,h.ry??h.ty,k0*130*(1-0.25*lift),k0*45*(1-0.25*lift),0,0,Math.PI*2); ctx.fill(); ctx.restore(); }
      // cổ tay trượt mượt khi đổi tư thế (mỗi ảnh có cổ tay lệch nhau chút) → cánh tay không giật
      const tx=W0.x, ty=W0.y-up, wl=h.pose?0.85:0.5; if(h._Wx===undefined){ h._Wx=tx; h._Wy=ty; } h._Wx+=(tx-h._Wx)*wl; h._Wy+=(ty-h._Wy)*wl;
      W0={x:h._Wx, y:h._Wy, a:W0.a};
      h._pose=pose; h._W0=W0; h._ha=ha; h._over=hold;
      ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip();   // cánh tay mọc ra từ ĐÚNG mép sàn — không lấn ra ngoài khung đè lên chữ
      _hmArmSprite(h,W0,HM_HAND_META[pose].ww*h._kS*0.97,ha,S.seed+hi*3.1);   // cánh tay luôn nằm dưới
      ctx.restore();
      if(!hold) _hmBlit(HM_HAND_IMG[pose],HM_HAND_META[pose],W0.x,W0.y,W0.a,h._kS,ha,h.mir);   // tay đang tóm thì vẽ ở _hmDrawOver (đè lên con mồi)
    });
  }
}
// ── VẼ TRÊN MEME: tay đang TÓM con mồi vẽ đè hẳn lên nó (ngón vòng quanh người, không bị che khuất)
function _hmDrawOver(){
  for(const S of hmShadows) for(const h of S.hands) if(h._over && h._W0) _hmBlit(HM_HAND_IMG[h._pose],HM_HAND_META[h._pose],h._W0.x,h._W0.y,h._W0.a,h._kS,h._ha,h.mir);
  // 🌑 bị nuốt chửng: bóng tối trùm kín con hamster rồi tan dần
  for(const f of fighters){ if(f.type!=='scaredhamster' || !(f._hmSwallowT>0)) continue;
    const k=f._hmSwallowT/HM_SWALLOW_T, grow=Math.min(1,(1-k)*3);
    ctx.save(); _hmSmokeBlob(f.x,f.y,f.size*(1.2+0.8*grow),Math.min(1,k*1.6));
    for(let j=0;j<6;j++){ const an=j/6*Math.PI*2+f._hmSwallowT*0.08, r=f.size*(0.9+0.4*Math.sin(j+f._hmSwallowT*0.2));
      _hmSmokeBlob(f.x+Math.cos(an)*r,f.y+Math.sin(an)*r,f.size*0.6,Math.min(1,k*1.4)); }
    ctx.restore(); }
}
function _spawnDeathShards(x,y,size,color,sprite){
  // 1) MẢNH TỪ CHÍNH ẢNH MEME: cắt lưới, mỗi ô bay ra từ đúng chỗ của nó trên người → nhìn như bị xé nát
  const sheet=_buildShardSheet(sprite);
  if(sheet){
    const G=_SHARD_GRID, cw=sheet.width/G, ch=sheet.height/G;
    for(let r=0;r<G;r++) for(let c=0;c<G;c++){
      const _cx=Math.floor(c*cw), _cy=Math.floor(r*ch), _cw=Math.ceil(cw), _ch=Math.ceil(ch);
      if(!_shardCellHasInk(sheet,_cx,_cy,_cw,_ch)) continue;
      const ox=(c+0.5)*cw-sheet.width/2, oy=(r+0.5)*ch-sheet.height/2;
      const a=Math.atan2(oy,ox)+(Math.random()-0.5)*0.7, spd=Math.random()*3.4+2.4;
      deathShards.push({
        img:sheet, sx:_cx, sy:_cy, sw:_cw, sh:_ch,
        x:x+ox, y:y+oy, vx:Math.cos(a)*spd, vy:Math.sin(a)*spd-Math.random()*2.6,
        rot:0, rotSpeed:(Math.random()-0.5)*0.34,
        size:Math.max(cw,ch), color,
        life:60+Math.random()*30, gravity:0.35
      });
    }
  }
  // 2) VỤN MÀU nhỏ như cũ — rắc thêm cho dày khói bụi (và là phương án dự phòng khi không lấy được ảnh)
  const n=sheet ? 10 : 16+Math.floor(Math.random()*6);
  for(let i=0;i<n;i++){
    const a=Math.random()*Math.PI*2, spd=Math.random()*5+2;
    deathShards.push({
      x, y, vx:Math.cos(a)*spd, vy:Math.sin(a)*spd-Math.random()*3,
      rot:Math.random()*Math.PI*2, rotSpeed:(Math.random()-0.5)*0.5,
      size:Math.random()*(size*0.28)+size*0.12, color,
      life:60+Math.random()*30, gravity:0.35
    });
  }
}
// 👹 TROLL FACE LỘT XÁC: lúc hoá ác mộng, avatar THƯỜNG nứt làm ĐÚNG 3 MẢNH LỚN (2 mảnh trên trái/phải +
// 1 mảnh dưới, chung 1 điểm nứt gần giữa, đường nứt răng cưa) rồi bong ra, văng nhẹ sang 2 bên và rơi xuống —
// như cái vỏ cũ tróc ra để lộ dạng ác mộng bên dưới. Dùng lại đường vẽ/vật lý của deathShards (mảnh có img).
function _tfShedShell(f){
  let sp=f._lastSprite;
  if(!sp || !sp.img){
    const im=avatarImgs[f.slotIdx];
    if(!(im && im.complete && im.naturalWidth>0)) return;
    const d=f.size*2, asp=im.naturalWidth/im.naturalHeight;
    sp={img:im, sx:0, sy:0, sw:im.naturalWidth, sh:im.naturalHeight, dw:asp>=1?d:d*asp, dh:asp>=1?d/asp:d, fl:false};
  }
  const dw=Math.max(12,Math.round(sp.dw)), dh=Math.max(12,Math.round(sp.dh));
  // tấm ảnh gốc (lật đúng hướng đang nhìn)
  const full=document.createElement('canvas'); full.width=dw; full.height=dh;
  { const c=full.getContext('2d');
    if(sp.fl){ c.translate(dw,0); c.scale(-1,1); }
    try{ c.drawImage(_stickerMask(sp.img), sp.sx,sp.sy,sp.sw,sp.sh, 0,0, dw,dh); }catch(_e){ return; } }
  const R=Math.random;
  const C=[dw*(0.44+R()*0.12), dh*(0.40+R()*0.12)];          // điểm nứt
  const T=[dw*(0.38+R()*0.24), 0];                           // nứt lên mép trên
  const L=[0, dh*(0.58+R()*0.22)];                           // nứt sang mép trái
  const Rt=[dw, dh*(0.55+R()*0.22)];                         // nứt sang mép phải
  // đường nứt răng cưa từ C tới đích (điểm chung giữa 2 mảnh kề nhau → khớp khít)
  const jag=(a,b)=>{ const pts=[]; const n=4;
    const nx=-(b[1]-a[1]), ny=b[0]-a[0], nl=Math.hypot(nx,ny)||1;
    for(let k=1;k<n;k++){ const t=k/n, j=(R()-0.5)*Math.min(dw,dh)*0.16;
      pts.push([a[0]+(b[0]-a[0])*t+nx/nl*j, a[1]+(b[1]-a[1])*t+ny/nl*j]); }
    return pts; };
  const cT=jag(C,T), cL=jag(C,L), cR=jag(C,Rt);
  const rev=a=>a.slice().reverse();
  const pieces=[
    [C,...cT,T,[0,0],L,...rev(cL)],                // mảnh trên-trái
    [C,...cT,T,[dw,0],Rt,...rev(cR)],              // mảnh trên-phải
    [C,...cL,L,[0,dh],[dw,dh],Rt,...rev(cR)],      // mảnh dưới
  ];
  const cxW=f.x, cyW=f.y;
  pieces.forEach((poly,pi)=>{
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    for(const [px,py] of poly){ x0=Math.min(x0,px); y0=Math.min(y0,py); x1=Math.max(x1,px); y1=Math.max(y1,py); }
    x0=Math.floor(x0); y0=Math.floor(y0);
    const bw=Math.max(2,Math.ceil(x1-x0)), bh=Math.max(2,Math.ceil(y1-y0));
    const cv=document.createElement('canvas'); cv.width=bw; cv.height=bh;
    const c=cv.getContext('2d');
    c.translate(-x0,-y0);
    c.beginPath(); poly.forEach(([px,py],k)=>k?c.lineTo(px,py):c.moveTo(px,py)); c.closePath();
    c.save(); c.clip(); c.drawImage(full,0,0);
    // mép nứt tối lại 1 chút cho ra cảm giác lớp vỏ dày bị tách — CHỈ tô dọc 3 đường nứt (không tô cả viền
    // đa giác, vì cạnh đa giác chạy qua phần nền trong suốt sẽ lộ thành đường thẳng lơ lửng), rồi
    // destination-in với chính ảnh để mọi nét tô chỉ còn nằm trên phần có hình.
    c.lineWidth=Math.max(1.5,Math.min(dw,dh)*0.02); c.strokeStyle='rgba(0,0,0,0.45)'; c.lineJoin='round';
    for(const [end,mid] of [[T,cT],[L,cL],[Rt,cR]]){
      c.beginPath(); c.moveTo(C[0],C[1]); mid.forEach(q=>c.lineTo(q[0],q[1])); c.lineTo(end[0],end[1]); c.stroke();
    }
    c.globalCompositeOperation='destination-in'; c.drawImage(full,0,0);
    c.restore();
    const ox=x0+bw/2-dw/2, oy=y0+bh/2-dh/2;
    const side = pi===0 ? -1 : pi===1 ? 1 : (R()<0.5?-1:1);
    deathShards.push({
      img:cv, sx:0, sy:0, sw:bw, sh:bh,
      x:cxW+ox, y:cyW+oy,
      vx:side*(1.6+R()*1.6), vy:(pi===2 ? -1.2 : -3.2)-R()*1.4,   // 2 mảnh trên bật lên rồi rơi, mảnh dưới tuột thẳng
      rot:0, rotSpeed:side*(0.05+R()*0.07),
      size:Math.max(bw,bh), color:'#b0bec5',
      life:75+R()*20, gravity:0.35
    });
  });
}
let germanSoldiers=[]; // German Cat soldiers
let battleFreezeTimer=0; // freeze all fighters during uia transformation
let _gameTickAccum=0;   // accumulator for GAME_SPEED sub-steps
let blackHoles=[]; // The Void
const _catDreamImg=(()=>{const i=new Image();i.src='assets/img/misc/CAT_DREAM_IMG.webp';return i;})();
let bananaPeels=[]; // Banana Cat
let coughGerms=[]; // Cough Cat: mầm bệnh thả trên sàn khi ho
let coughBlobs=[]; // Cough Cat: bọc đờm độc bắn ra khi ho xong, bay 1 đoạn rồi VỠ RA thành 3 mầm bệnh (coughGerms)
let maxwellTnts=[]; // Maxwell - The Cat: bẫy TNT đã đặt
let dogeKnights=[]; // King Cheems: 2 Doge Knight triệu hồi lúc ≤50% HP
// 👻 MA VẼ TAY của Scared Dog (thay emoji): đầu trùm vải tròn, vạt áo RÁCH tua rua gợn sóng nhạt dần về đuôi, 2 vệt khói như
//    tay buông thõng; mặt: 2 HỐC MẮT dài lệch xếch + MIỆNG HÁ DÀI như đang gào. Ma trắng: thân trắng ngà lạnh, hốc đen sâu,
//    vệt nước mắt đen. Ma đen: thân đen tím, đồng tử tím nhạt phát sáng trong hốc. px = khung vẽ, t = nhịp thời gian.
// 🌫️ ảnh nạn nhân XÁM + SÁNG + MỜ dựng sẵn 1 lần rồi cache (thay cho ctx.filter blur/grayscale chạy lại mỗi khung — rất nặng).
//    Mờ = thu nhỏ rồi phóng to lại (càng nhỏ càng nhoè): 3 mức 96px / 40px / 20px.
const _soulTexCache=new WeakMap();
function _soulTex(L,lv){
  if(!L || !L.img || !(L.sw>0) || !(L.sh>0)) return null;
  let M=_soulTexCache.get(L.img); if(!M){ M=new Map(); _soulTexCache.set(L.img,M); }
  const key=L.sx+'|'+L.sy+'|'+L.sw+'|'+L.sh; let e=M.get(key);
  if(!e){
    try{
      const mk=(S)=>{ const r=Math.min(1,S/Math.max(L.sw,L.sh)), w=Math.max(2,Math.round(L.sw*r)), h=Math.max(2,Math.round(L.sh*r));
        const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d');
        x.drawImage(L.img,L.sx,L.sy,L.sw,L.sh,0,0,w,h);
        x.globalCompositeOperation='saturation'; x.fillStyle='rgba(128,128,128,0.7)'; x.fillRect(0,0,w,h);   // ≈ grayscale 70%
        x.globalCompositeOperation='screen'; x.fillStyle='rgb(48,48,48)'; x.fillRect(0,0,w,h);                // ≈ brightness 1.25
        x.globalCompositeOperation='destination-in'; x.drawImage(L.img,L.sx,L.sy,L.sw,L.sh,0,0,w,h);          // giữ đúng viền trong suốt
        return c; };
      e=[mk(96),mk(40),mk(20)];
    }catch(err){ e=[null,null,null]; }
    if(M.size>24) M.delete(M.keys().next().value);
    M.set(key,e);
  }
  return e[lv];
}
function _sdDrawGhost(px,black,t){
  if(black) _sdGhostReaper(px,t); else _sdGhostSheet(px,t);
}
// 🤍 MA TRẮNG kiểu TẤM VẢI MỎNG BAY (theo ảnh mẫu user): đầu tròn nhỏ, thân nở ra; tay trái là nếp vải VÕNG CONG giơ lên, tay phải buông
//    với 2-3 ngón như khói; KHÔNG vạt áo — sợi vải mọc từ TRONG thân, dài ngắn khác nhau, cong, trôi chéo xuống rồi mờ dần.
//    Mặt: 2 mắt đen nhỏ xếch sát nhau + miệng "o" nhỏ. Trắng sáng, nếp gấp thưa không đều thuôn nhọn, không viền.
function _sdGhostSheet(px,t){
  const P=v=>v*px, sw=Math.sin(t*0.06)*P(0.02), K=0.8;                                               // K: hẹp hơn 20%
  ctx.save();
  // sợi vải: mọc từ ~0.45 chiều cao (BÊN DƯỚI mép thân), dài 0.2–0.45, cong, mờ dần — vẽ trước để thân phủ lên gốc
  const L=[0.42,0.26,0.5,0.32,0.46,0.24,0.38];
  const Y0=[-0.12,-0.04,-0.15,-0.07,-0.13,-0.02,-0.1];                                             // gốc sợi so le 0.40–0.55H
  for(let i=0;i<7;i++){ const x0=P((-0.16+i*0.05)*K+0.01*Math.sin(i*3)), y0=P(Y0[i]), len=P(L[i]+0.06), dx=P(0.06+0.04*Math.sin(t*0.05+i)), wd=P(0.026-0.002*i);
    const gg=ctx.createLinearGradient(x0,y0,x0+dx,y0+len); gg.addColorStop(0,'rgba(226,226,226,0)'); gg.addColorStop(0.3,'rgba(226,226,226,0.85)'); gg.addColorStop(1,'rgba(214,214,214,0)');
    ctx.beginPath(); ctx.moveTo(x0-wd,y0); ctx.bezierCurveTo(x0-wd+dx*0.1,y0+len*0.35,x0+dx*0.9,y0+len*0.6,x0+dx,y0+len);
    ctx.bezierCurveTo(x0+dx*0.7+wd,y0+len*0.55,x0+wd+dx*0.15,y0+len*0.3,x0+wd,y0); ctx.closePath(); ctx.fillStyle=gg; ctx.fill(); }
  const body=()=>{ ctx.beginPath();
    ctx.moveTo(P(-0.05),P(-0.42)); ctx.quadraticCurveTo(P(0),P(-0.53),P(0.05),P(-0.42));
    ctx.quadraticCurveTo(P(0.09*K+0.01),P(-0.31),P(0.15*K),P(-0.23));
    ctx.quadraticCurveTo(P(0.24*K),P(-0.13),P(0.25*K)+sw,P(-0.04));                                  // tay phải buông
    ctx.quadraticCurveTo(P(0.21*K),P(0.02),P(0.2*K),P(0.06));
    // mép dưới LƯỢN không đều (không mép ngang thẳng)
    for(const [x,y] of [[0.12,0.02],[0.05,0.09],[-0.02,0.0],[-0.09,0.08],[-0.17,0.01]]) ctx.quadraticCurveTo(P(x*K+0.03),P(y+0.05),P(x*K),P(y));
    ctx.quadraticCurveTo(P(-0.23*K),P(-0.06),P(-0.16*K),P(-0.15));
    ctx.quadraticCurveTo(P(-0.3*K)-sw,P(-0.22),P(-0.32*K)-sw,P(-0.35));                             // tay trái võng cong giơ lên
    ctx.quadraticCurveTo(P(-0.22*K),P(-0.29),P(-0.12*K),P(-0.28));
    ctx.quadraticCurveTo(P(-0.07),P(-0.33),P(-0.05),P(-0.42)); ctx.closePath(); };
  const g=ctx.createLinearGradient(0,P(-0.53),0,P(0.1)); g.addColorStop(0,'#ffffff'); g.addColorStop(0.6,'#f0f0f0'); g.addColorStop(0.82,'rgba(236,236,236,0.85)'); g.addColorStop(1,'rgba(236,236,236,0)');
  body(); ctx.fillStyle=g; ctx.fill();
  ctx.shadowBlur=0;
  // ngón tay phải: 3 LỌN KHÓI thuôn — gốc dày (~P 0.05), cong, nhọn dần ở đầu
  for(const [dx,dy,w,bend] of [[0.075,0.075,0.05,0.025],[0.035,0.105,0.046,0.02],[-0.005,0.09,0.04,-0.018]]){
    const bx=P(0.25*K)+sw, by=P(-0.03), ex=bx+P(dx), ey=by+P(dy), L=Math.hypot(dx,dy), nx=-dy/L, ny=dx/L;
    const mx=bx+P(dx*0.5+nx*bend), my=by+P(dy*0.5+ny*bend), hw=P(w)/2;
    const gg=ctx.createLinearGradient(bx,by,ex,ey); gg.addColorStop(0,'rgba(240,240,240,1)'); gg.addColorStop(0.7,'rgba(236,236,236,0.8)'); gg.addColorStop(1,'rgba(236,236,236,0.15)');
    ctx.beginPath(); ctx.moveTo(bx+nx*hw,by+ny*hw);
    ctx.quadraticCurveTo(mx+nx*hw*0.7,my+ny*hw*0.7,ex,ey); ctx.quadraticCurveTo(mx-nx*hw*0.7,my-ny*hw*0.7,bx-nx*hw,by-ny*hw); ctx.closePath();
    ctx.fillStyle=gg; ctx.fill(); }
  // nếp gấp thưa, không đều, thuôn
  ctx.save(); body(); ctx.clip();
  for(const [x,y0,len,w] of [[-0.1,-0.24,0.28,0.012],[-0.03,-0.29,0.36,0.009],[0.04,-0.22,0.24,0.011],[0.1,-0.17,0.18,0.008]]){
    const gg=ctx.createLinearGradient(0,P(y0),0,P(y0+len)); gg.addColorStop(0,'rgba(150,150,150,0)'); gg.addColorStop(0.4,'rgba(150,150,150,0.45)'); gg.addColorStop(1,'rgba(150,150,150,0)');
    ctx.strokeStyle=gg; ctx.lineWidth=P(w); ctx.beginPath(); ctx.moveTo(P(x),P(y0)); ctx.quadraticCurveTo(P(x+0.02),P(y0+len*0.5),P(x+0.01)+sw,P(y0+len)); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle='#000';
  ctx.beginPath(); ctx.ellipse(P(-0.028),P(-0.39),P(0.015),P(0.029),0.35,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(P(0.028),P(-0.39),P(0.015),P(0.029),-0.35,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0,P(-0.32),P(0.011),P(0.016),0,0,Math.PI*2); ctx.fill();
  ctx.restore();
}
// 🖤 MA ĐEN kiểu TỬ THẦN TRÙM MŨ (theo ảnh mẫu user): mũ nhọn, thân LOE DẦN thành áo choàng (không gờ vai), sườn phải phồng ra từ
//    cánh tay giơ lên; bên trái 3-4 DẢI LỬA CONG dài ngắn khác nhau chếch lên-trái, phất phơ; đáy rách lởm chởm có 2-3 mũi dài.
//    Trong mũ: 2 mắt trắng giọt nước + mũi đầu lâu, KHÔNG miệng. Đen đặc, cạnh sắc, KHÔNG phát sáng; viền xám lệch mép phải + đáy.
function _sdGhostReaper(px,t){
  // 🌬️ SỐNG ĐỘNG: dải áo phần phật nhiều nhịp + co duỗi, gấu áo rách đung đưa, tay phải vẫy gọi, thân phập phồng thở,
  //    đầu nghiêng qua lại, mắt thi thoảng chớp, khói đen rơi rớt từ gấu áo
  const P=v=>v*px, fl=i=>(Math.sin(t*0.13+i*1.7)*0.055+Math.sin(t*0.29+i*2.3)*0.02)*px;
  const arm=[0.32+Math.cos(t*0.12)*0.02, -0.27+Math.sin(t*0.12)*0.05];
  ctx.save(); ctx.shadowBlur=0;
  { const br=Math.sin(t*0.08); ctx.scale(1+0.025*br, 1-0.02*br); }
  // khói đen rơi từ gấu áo (vẽ trước → nằm sau áo)
  for(let k=0;k<6;k++){ const ph=(t*0.014+k/6)%1, hx=-0.22+k*0.09, x=P(hx-0.08*ph+0.02*Math.sin(t*0.07+k)), y=P(0.4+0.28*ph), r=P(0.03+0.05*ph);
    const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(20,16,16,${0.55*(1-ph)})`); g.addColorStop(1,'rgba(20,16,16,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }
  // 🧥 ÁO CHOÀNG MỀM: viền là đường cong TRƠN (Catmull-Rom) đi qua các điểm mốc, cả áo bị "gió" uốn bằng sóng chạy dọc
  //    thân — càng xuống dưới lệch càng nhiều và trễ pha hơn (vải phần dưới bay theo sau), gấu rách gợn sóng chạy ngang.
  const wind=(x,y)=>{ const k=Math.max(0,Math.min(1,(y+0.3)/0.85));
    return [x+k*(0.04*Math.sin(t*0.09-y*6)+0.022*Math.sin(t*0.155-y*11+x*3)),
            y+(y>0.28?(0.035*Math.sin(t*0.12+x*10)+0.015*Math.sin(t*0.21-x*17)):0)]; };
  const smooth=(pts)=>{ ctx.beginPath(); const n=pts.length;
    for(let i=0;i<n;i++){ const p0=pts[(i-1+n)%n], p1=pts[i], p2=pts[(i+1)%n], p3=pts[(i+2)%n];
      if(i===0) ctx.moveTo(P(p1[0]),P(p1[1]));
      ctx.bezierCurveTo(P(p1[0]+(p2[0]-p0[0])/6),P(p1[1]+(p2[1]-p0[1])/6),P(p2[0]-(p3[0]-p1[0])/6),P(p2[1]-(p3[1]-p1[1])/6),P(p2[0]),P(p2[1])); }
    ctx.closePath(); };
  const KEY=[[0,-0.47],[0.09,-0.41],[0.13,-0.3],[0.21,-0.29+(arm[1]+0.27)*0.4],[arm[0],arm[1]],[0.36,-0.08],[0.34,0.14],[0.31,0.33],
    [0.25,0.42],[0.2,0.35],[0.12,0.52],[0.05,0.38],[-0.04,0.47],[-0.1,0.37],[-0.19,0.57],[-0.25,0.39],
    [-0.29,0.27],[-0.25,0.06],[-0.17,-0.15],[-0.11,-0.33],[-0.06,-0.44]];
  const body=KEY.map(([x,y])=>wind(x,y));
  // 🎐 dải áo phất phơ bên trái: dải lụa thon, sóng chạy dọc từ gốc ra mũi (đuôi lắc mạnh hơn gốc)
  const ribbons=()=>{ [[-0.28,0.24,-0.5,0.14,0.11],[-0.26,0.1,-0.6,-0.05,0.1],[-0.21,-0.03,-0.45,-0.19,0.085],[-0.15,-0.15,-0.31,-0.31,0.07]].forEach(([bx,by,tx,ty,w0],i)=>{
      const st=1+0.12*Math.sin(t*0.08+i*1.1), dx=(tx-bx)*st, dy=(ty-by)*st, L=Math.hypot(dx,dy), nx=-dy/L, ny=dx/L, N=12, Lp=[], Rp=[];
      for(let j=0;j<=N;j++){ const u=j/N, wave=u*(0.06*Math.sin(t*0.14-u*4.5+i*1.7)+0.025*Math.sin(t*0.27-u*8+i)), w=w0*Math.pow(1-u,0.75)*0.5+0.002;
        const [cx,cy]=wind(bx+dx*u+nx*wave, by+dy*u+ny*wave); Lp.push([cx+nx*w,cy+ny*w]); Rp.unshift([cx-nx*w,cy-ny*w]); }
      smooth(Lp.concat(Rp)); ctx.fill(); }); };
  const cloak=()=>{ smooth(body); };
  ctx.save(); ctx.translate(P(0.016),P(0.016)); ctx.fillStyle='#4e4e4e'; ribbons(); cloak(); ctx.fill(); ctx.restore();   // viền xám lệch
  ctx.fillStyle='#0e0c0c'; ribbons(); cloak(); ctx.fill();
  ctx.save(); cloak(); ctx.clip(); ctx.lineCap='round';
  for(const [x0,y0,x1,y1,w] of [[0.03,-0.2,0.07,0.36,0.009],[0.15,-0.14,0.2,0.28,0.007],[-0.08,-0.16,-0.12,0.32,0.008],[-0.2,0.02,-0.27,0.3,0.006]]){
    const A0=wind(x0,y0), A1=wind(x1,y1), M=wind((x0+x1)/2+0.025,(y0+y1)/2);
    ctx.strokeStyle='rgba(72,72,72,0.75)'; ctx.lineWidth=P(w); ctx.beginPath(); ctx.moveTo(P(A0[0]),P(A0[1])); ctx.quadraticCurveTo(P(M[0]),P(M[1]),P(A1[0]),P(A1[1])); ctx.stroke(); }
  ctx.restore();
  const hx=Math.sin(t*0.05)*P(0.012), blink=(t%170)<7 ? 0.15 : 1;   // đầu nghiêng qua lại, mắt chớp
  ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(hx,P(-0.33),P(0.065),P(0.075),0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#ffffff';
  ctx.save(); ctx.translate(hx,P(-0.355)); ctx.scale(1,blink); ctx.translate(0,-P(-0.355));
  for(const sd of [-1,1]){ ctx.beginPath(); const ex=sd*P(0.028), ey=P(-0.355);
    ctx.moveTo(ex+sd*P(0.012),ey-P(0.018)); ctx.quadraticCurveTo(ex-sd*P(0.024),ey-P(0.005),ex-sd*P(0.006),ey+P(0.018)); ctx.quadraticCurveTo(ex+sd*P(0.02),ey+P(0.01),ex+sd*P(0.012),ey-P(0.018)); ctx.fill(); }
  ctx.restore();
  ctx.fillStyle='#bdbdbd'; ctx.beginPath(); ctx.moveTo(hx-P(0.007),P(-0.325)); ctx.lineTo(hx+P(0.007),P(-0.325)); ctx.lineTo(hx,P(-0.31)); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// 🐶👻 Scared Dog: 2 con ma triệu hồi 1s sau khi vào trận — {id,team,owner,color:'black'|'white',x,y,vx,vy,size,...}.
// KHÔNG có field hp/maxHp/takeDamage — cố tình, vì đây là summon KHÔNG THỂ BỊ TIÊU DIỆT (không đăng ký vào
// _hpSummonArrays() hay bất kỳ vòng lặp gây-dame-lên-summon nào khác). Chỉ biến mất khi Scared Dog (owner) chết.
let scaredGhosts=[];
let _soulLoop=null;   // 👻 tiếng hút hồn đang lặp (xem loop chính)
let dawaeSwarm=[];   // 🚪 Da Wae: đàn Da Wae nhỏ bay thẳng xuyên sân, KHÔNG có HP (thuần vật cản đẩy lùi, giống scaredGhosts về mặt "không thể bị diệt") — xem doAbility() (spawn) và loop() chính (update+draw)
let _dawaeRunSfx=null, _dawaeRunSfx2=null;   // 🚪 2 tiếng chạy loop CÙNG LÚC trong lúc đàn còn trên sàn (bật/tắt theo dawaeSwarm.length, xem loop() chính) — KHÔNG gắn trên fighter vì đàn là mảng toàn cục dùng chung
let mewingStatues=[]; // Mewing Cat: tượng đá triệu hồi mỗi lần mewing, lao từ mép sàn vào tấn công địch gần nhất
let mvPulses=[];       // 🦟 Mosquito Violin: xung âm hình nhịp tim chạy dọc sợi dây tới kẻ địch
// mỗi nhịp của bài nhạc → bắn 1 xung vào TỪNG kẻ địch đang bị nối dây
// 🎻 sợi dây = dây đàn thật: 1 đầu ở cây violin, 1 đầu cắm vào địch, rung theo độ to của nhạc; mỗi nhịp gảy 1 cái, sóng chạy dọc dây
const _mvEnd=m=>{ const d=m._lastFoeFaceLeft?-1:1; return {x:m.x+d*m.size*0.28, y:m.y-m.size*0.42}; };
const _mvUMax=(m,e)=>{ const a=_mvEnd(m), d=Math.hypot(e.x-a.x,e.y-a.y)||1; return Math.max(0.5,1-(e.size||20)*0.72/d); };   // dây dừng ở mép thân địch
function _mvPt(m,e,u,bias){ const a=_mvEnd(m), dx=e.x-a.x, dy=e.y-a.y, d=Math.hypot(dx,dy)||1, t=tick/60, A=m.size*(0.1+(m._mvLv||0)*0.42)*(bias===undefined?1:bias);
  let o=A*(Math.sin(Math.PI*u)*Math.sin(t*41)+0.5*Math.sin(2*Math.PI*u)*Math.sin(t*67+1)+0.28*Math.sin(3*Math.PI*u)*Math.sin(t*89+2));
  if(bias===undefined && m._mvBeats) for(const q of m._mvBeats){ const k=(tick-q)/26; if(k<0||k>1) continue; o+=Math.exp(-Math.pow((u-1+k)/0.09,2))*(1-k)*A*2.1*Math.sin(Math.PI*u); }
  return [a.x+dx*u-dy/d*o, a.y+dy*u+dx/d*o]; }
function _mvLine(m,e,um,bias){ const n=56; ctx.beginPath(); for(let i=0;i<=n;i++){ const p=_mvPt(m,e,um*i/n,bias); i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]); } ctx.stroke(); }
// (anh 03/12: "vfx muỗi quá phức tạp, rối mắt") chỉ giữ CHẤT RIÊNG: 1 sợi dây đàn rung theo nhạc, cắm vào địch. Không quầng sáng / sét / vòng đập / vệt vĩ.
function _mvDrawString(m,e){ const s=m.size, um=_mvUMax(m,e), P=_mvPt(m,e,um);
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
  ctx.strokeStyle='#2a0006'; ctx.lineWidth=s*0.13; _mvLine(m,e,um); ctx.strokeStyle='#ff3b52'; ctx.lineWidth=s*0.065; _mvLine(m,e,um);
  ctx.fillStyle='#ff3b52'; ctx.strokeStyle='#2a0006'; ctx.lineWidth=s*0.05; ctx.beginPath(); ctx.arc(P[0],P[1],s*0.1,0,Math.PI*2); ctx.fill(); ctx.stroke(); ctx.restore(); }
function _mvPulse(f, freq){
  const L=f._mvLinks;
  if(!L || !L.length) return;
  const _bt=f._mvBeats||(f._mvBeats=[]); _bt.push(tick); if(_bt.length>5) _bt.shift(); f._mvBeatN=(f._mvBeatN||0)+1;   // nhịp gần đây: dây bị gảy + vệt vĩ đàn
  for(const t of L){
    if(!t || t.dead || (t.hp!==undefined && t.hp<=0)) continue;
    // 🩸 mỗi nhịp: RÚT MÁU ngay tại kẻ địch, rồi cục máu chạy NGƯỢC dọc dây về con muỗi mới hồi máu
    const _hp0=t.hp;
    t.takeDamage(15, f);   // 🦟 mỗi nhịp 15 dame (giảm từ 20)
    const _thuc=Math.max(0, _hp0-t.hp);
    _spawnMusicNoteFx(t.x,t.y,t.size);   // 🦟 Mosquito Violin: nốt nhạc trúng địch (thay hạt máu đỏ cũ)
    mvPulses.push({ owner:f, target:t, t:0, spd:0.055, seed:Math.random()*10, mau:Math.round(_thuc*0.2) });
  }
  f.actionState='attack'; f.actionTimer=10;
}
// 🐈 ẢNH TAY của Slap Cat (thò qua cổng). Toạ độ cổ tay / bàn tay ĐO TRỰC TIẾP từ ảnh (trọng tâm dải 12% trên
// cùng = cổ tay, dải 12% dưới cùng = bàn tay) chứ không ước lượng bằng mắt — nhờ vậy neo cổ tay vào miệng cổng
// và chĩa bàn tay về đúng phía địch là chuẩn theo dựng hình, không phải canh tay.
const SLAPCAT_HAND_IMG=new Image();
SLAPCAT_HAND_IMG.src='assets/img/slapcat/SLAPCAT_HAND_IMG.webp';
const _SLAP_WRIST={x:0.742,y:0.161}, _SLAP_PAW={x:0.385,y:0.844};   // tỉ lệ theo cỡ ảnh gốc
const _SLAP_IMG_ANG=Math.atan2(_SLAP_PAW.y-_SLAP_WRIST.y, _SLAP_PAW.x-_SLAP_WRIST.x); // hướng bàn tay trong ảnh (~117.6°)
const _SLAP_LEN=Math.hypot(_SLAP_PAW.x-_SLAP_WRIST.x, _SLAP_PAW.y-_SLAP_WRIST.y);     // dài cổ tay→bàn tay (~0.77 cỡ ảnh)
let fdSmoke=[];        // 💨 khói bốc lên từ sàn cháy của Fine Dog (xem _fineDogDrawFire)
// ⚠️ sprite khói nướng ĐÚNG 1 LẦN rồi phóng to tuỳ ý. KHÔNG dùng _glowDisc: nó cache theo TỪNG CỠ, mà cỡ cụm
// khói đổi liên tục mỗi khung (nở dần theo tuổi) nên gần như mỗi hạt mỗi khung lại nướng lại 1 canvas shadowBlur
// mới — đo thực tế: 17 cụm khói = 76ms/khung, trong khi cả dải lửa chỉ 0.37ms.
let _fdSmokeSprite=null;
function _fdGetSmokeSprite(){
  if(_fdSmokeSprite) return _fdSmokeSprite;
  const R=64, cv=document.createElement('canvas'); cv.width=cv.height=R*2;
  const c=cv.getContext('2d');
  const g=c.createRadialGradient(R,R,0,R,R,R);
  g.addColorStop(0,   'rgba(70,66,64,0.95)');
  g.addColorStop(0.45,'rgba(66,62,60,0.55)');
  g.addColorStop(1,   'rgba(60,56,54,0)');
  c.fillStyle=g; c.beginPath(); c.arc(R,R,R,0,Math.PI*2); c.fill();
  _fdSmokeSprite=cv; return cv;
}
let uiaClones=[];      // 🕺 OIIA CAT dạng Hiphop: bầy UIA nhỏ nảy khắp sàn, xem _uiaSpawnClone()/_uiaClonesTick()
let rrRollTexts=[];    // 🎁 chữ "YOU GOT RICK ROLLED" kiểu truyện tranh lúc giẫm hộp lừa, xem _rrRollTextsTick()
let slapPortals=[];    // 🐈 Slap Cat: cặp cổng không gian (xanh cạnh mình / đỏ sau lưng địch) + cánh tay thò qua
// mỗi cú vả sinh ĐÚNG 1 phần tử: giữ cả 2 đầu cổng + tiến độ vung tay, tự hết sau _life
function _slapOpen(f, e){
  const _d=Math.hypot(e.x-f.x, e.y-f.y);
  const _ang=Math.atan2(e.y-f.y, e.x-f.x);
  const _r=Math.max(16, f.size*0.62);
  slapPortals.push({
    // cổng XANH: ngay cạnh Slap Cat, hơi chếch về phía địch
    ax:f.x+Math.cos(_ang)*f.size*0.85, ay:f.y+Math.sin(_ang)*f.size*0.85, aAng:_ang,
    // cổng ĐỎ: SAU LƯNG địch (phía đối diện Slap Cat)
    bx:e.x+Math.cos(_ang)*(e.size*0.95), by:e.y+Math.sin(_ang)*(e.size*0.95), bAng:_ang,
    r:_r, life:30, maxLife:30, target:e, hitAt:15, daVa:false, owner:f,   // 0.5s, dame nổ ở giữa quãng
  });
}
let _idFlashes=[];     // ✨ loé vàng chói ở ĐÚNG chỗ Infinity Doge va vào địch (thuần hình ảnh)
// điểm loé nằm ở RÌA thân kẻ va, trên đường nối 2 thân — không phải giữa người địch
function _idSparkAt(u, t){
  const dx=t.x-u.x, dy=t.y-u.y, d=Math.hypot(dx,dy)||1;
  _idFlashes.push({ x:u.x+dx/d*u.size, y:u.y+dy/d*u.size, life:13, maxLife:13, r:Math.max(9,u.size*0.62), ang:Math.random()*Math.PI });
}
let dogeClones=[];     // 🐕 Infinity Doge: mọi thân đã phân nhỏ (thân gốc là chính Fighter). Xem vòng update riêng.
let mspClones=[];     // 🪓 TheGreatMagicspeller (Commenter Battle): các bản sao tự đánh, không tự nhân bản thêm được. Xem vòng update riêng.
let cryCats=[];        // 😿 Crying Cat Team: 2 thành viên còn lại (thành viên 1 chính là Fighter). Xem doAbility()/vòng update riêng.
let capybaraKnives=[]; cryCats=[]; dogeClones=[]; mspClones=[]; wgChickens=[]; wgFallItems=[]; wgDragon=null; wgTornado=null; _idFlashes=[]; mvPulses=[]; _elTrailCache=null; slapPortals=[]; uiaClones=[]; rrRollTexts=[]; fdSmoke=[]; _elRitT=0; _elEye=null; _elSoul=null; _elEyePend=null; // Capybara: con Capybara Dao (companion ném dao tầm xa), triệu hồi 1 lần đầu trận cạnh Capybara Thường, biến mất khi dung hợp
let kingLasers=[];  // King Cheems: tia laser (vẽ ngắn hạn)
let kingHealRings=[]; // King Cheems: vòng hào quang hồi máu lan ra
let kingSummonFx=[]; // King Cheems: ma trận triệu hồi vàng lan ra khi Doge Knight xuất hiện
let dddComboFx=[]; // 💃 Damdam Didi Cat: hiệu ứng combo "x{n}" kiểu ngôi sao gai bung ra (theo ảnh mẫu user gửi)
// 🎵 Hiệu ứng hit DÙNG CHUNG cho các char tấn công bằng âm nhạc (Piano Cat, Damdam Didi Cat, Electric Guitar
// Cat, Mosquito Violin...) — tia dẹt mỏng + nốt nhạc nhỏ văng ra, KHÔNG có ngôi sao/gai chớp sáng ở giữa
// (theo đúng yêu cầu, đã bỏ phần đó so với ảnh mẫu gốc). ĐANG Ở GIAI ĐOẠN DUYỆT — chưa gắn vào char nào cả,
// chỉ build sẵn hàm _spawnMusicNoteFx() + vòng update/draw để user xem trước, có ok mới thay hit vfx thật.
let musicNoteFx=[];
let bongoRings=[]; // 🥁 Bongo Cat: vòng sóng âm nhỏ lan ra mỗi nhịp gõ trống
let stalinBlasts=[]; // ☭ Stalin Cat: sóng chớp sáng lúc búa + liềm chạm nhau
let stalinCharges=[]; // ☭ Stalin Cat: nạp sáng 2s (búa+liềm chạm nhau, đóng băng trận) trước khi nổ — tick riêng ở loop(), KHÔNG trong Fighter.update() vì battleFreezeTimer đóng băng hết fighters.forEach(update)
let apples=[]; // Apple Cat — táo nảy trong sân, va trúng địch gây dame
let flowers=[]; // Flower Cat — bông hoa vật lý, không máu, chỉ kích hoạt khi chạm ĐÚNG chủ nhân
// 🏹 LOADING CAT = mũi tên YAKA của Yondu: thân dài mảnh, vây/đốt đỏ phát sáng, vệt sáng đỏ dài theo đường bay
const LA_SPD=21, LA_TURN=0.085, LA_COMMIT=14, LA_TRAIL=28, LA_LEN=46, LA_SCALE=1.6;   // LA_SCALE: phóng to cả mũi tên
const LA_HEAD={x:0.634, y:0.30};   // giữa trán trong ảnh đại diện mới (tỉ lệ khung ảnh)
// ✨ trúng địch: dư âm đỏ nhẹ toả ra ở đúng điểm va chạm rồi tan (không vạch, không tia). Bám theo con mồi, ~0.35s. Thuần hình ảnh.
let laHits=[];
function _laHitFx(u,x,y){
  if(!u) return;
  laHits.push({u, dx:x-u.x, dy:y-u.y, t:0, T:21});
}
function _laDrawHits(){
  if(!laHits.length) return;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let i=laHits.length-1;i>=0;i--){ const h=laHits[i];
    if(++h.t>h.T || !h.u || h.u.dead){ laHits.splice(i,1); continue; }
    const k=h.t/h.T, a=Math.min(1,h.t/3)*(1-k)*(1-k), x=h.u.x+h.dx, y=h.u.y+h.dy, R=(h.u.size||20)*(0.35+0.65*(1-Math.pow(1-k,2)));
    const g=ctx.createRadialGradient(x,y,0,x,y,R);
    g.addColorStop(0,`rgba(255,90,70,${0.55*a})`); g.addColorStop(0.45,`rgba(255,30,20,${0.3*a})`); g.addColorStop(1,'rgba(255,0,0,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,R,0,Math.PI*2); ctx.fill();
  }
  ctx.restore();
}
function _laDrawArrow(ar, flying){
  const P=ar.trail;
  if(flying && P.length>2){   // vệt sáng đỏ dài: lõi trắng-hồng + quầng đỏ, mảnh dần về đuôi
    ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round'; ctx.lineJoin='round';
    for(let i=1;i<P.length;i++){ const k=i/P.length;
      ctx.strokeStyle=`rgba(255,30,20,${0.22*k})`; ctx.lineWidth=14*k; ctx.beginPath(); ctx.moveTo(P[i-1].x,P[i-1].y); ctx.lineTo(P[i].x,P[i].y); ctx.stroke();
      ctx.strokeStyle=`rgba(255,70,50,${0.7*k})`; ctx.lineWidth=4.6*k; ctx.beginPath(); ctx.moveTo(P[i-1].x,P[i-1].y); ctx.lineTo(P[i].x,P[i].y); ctx.stroke();
      ctx.strokeStyle=`rgba(255,220,210,${0.8*k*k})`; ctx.lineWidth=1.8*k; ctx.beginPath(); ctx.moveTo(P[i-1].x,P[i-1].y); ctx.lineTo(P[i].x,P[i].y); ctx.stroke(); }
    ctx.restore(); }
  const L=LA_LEN, pulse=flying?0.75+0.25*Math.sin(tick*0.5):0.45;
  ctx.save(); ctx.translate(ar.x,ar.y); ctx.rotate(ar.angle||0); ctx.scale(LA_SCALE,LA_SCALE);   // mũi nhọn ở (0,0), thân kéo về phía sau (-x)
  ctx.lineCap='round';
  ctx.strokeStyle='#3a2a18'; ctx.lineWidth=2.6; ctx.beginPath(); ctx.moveTo(-L,0); ctx.lineTo(-3,0); ctx.stroke();       // thân (viền tối)
  ctx.strokeStyle='#b08a4e'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(-L,0); ctx.lineTo(-3,0); ctx.stroke();       // thân vàng đồng
  ctx.fillStyle='#4a4038'; ctx.beginPath(); ctx.moveTo(4,0); ctx.lineTo(-6,-2.6); ctx.lineTo(-4.5,0); ctx.lineTo(-6,2.6); ctx.closePath(); ctx.fill();   // mũi giáo
  ctx.fillStyle='#d9d2c8'; ctx.beginPath(); ctx.moveTo(4,0); ctx.lineTo(-4,-1); ctx.lineTo(-4,0); ctx.closePath(); ctx.fill();
  // đốt đỏ phát sáng: ngay sau mũi + cụm vây đuôi
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(const [x0,x1,r] of [[-9,-6,2.6],[-L+6,-L+16,3.2]]){
    const g=ctx.createRadialGradient((x0+x1)/2,0,0,(x0+x1)/2,0,r*3.2); g.addColorStop(0,`rgba(255,60,40,${0.75*pulse})`); g.addColorStop(1,'rgba(255,0,0,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc((x0+x1)/2,0,r*3.2,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
  ctx.fillStyle=`rgba(255,${Math.round(70+60*pulse)},60,1)`;
  ctx.fillRect(-9,-1.6,3,3.2);
  ctx.beginPath(); ctx.moveTo(-L+16,0); ctx.lineTo(-L+6,-3.4); ctx.lineTo(-L+4,0); ctx.lineTo(-L+6,3.4); ctx.closePath(); ctx.fill();   // vây đuôi
  ctx.restore();
}
let loadingArrows=[]; // Loading Cat — mũi tên phép vĩnh viễn, xuyên qua địch lúc chủ đang "loading", cắm im vào tường lúc chủ đang di chuyển
