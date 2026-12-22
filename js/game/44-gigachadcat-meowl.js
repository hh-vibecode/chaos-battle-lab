// ===================== 😼💪 GIGACHAD CAT — mèo mặt người cằm vuông (anh 26/11) =====================
// • Dạng MÈO (ảnh gốc anh gửi): không đánh thường. Mỗi lần ĂN ĐÒN (không tính cháy / độc) → kêu MEOW GIỌNG TRẦM, toả SÓNG ÂM:
//   đẩy lùi mọi địch quanh nó + gây dame = 50% dame vừa nhận (nhiều đòn cùng nhịp gộp thành 1 sóng).
// • Còn ≤40% máu → hồi 25% máu + HOÁ GIGACHAD (thân Gigachad, đầu mèo, cùng màu lông) TO GẤP ĐÔI, kêu meow trầm thật to.
// • Dạng GIGACHAD, chiêu hồi 3s, kêu meow to trước mỗi chiêu:
//   – địch đang SÁT bên → TÓM, nhấc qua đầu, NGỬA NGƯỜI QUẬT ra SAU LƯNG vào tường (anh 26/11): 200 dame khi đập tường;
//   – không ai sát → cắm tay xuống, NHỔ 1 MẢNH SÀN (chỉ LỚP MẶT — để lại hố lộ LỚP LÕI đất đá, không thủng xuống trời) rồi ném vào địch: 150 dame vùng chỗ rơi.
//   Hố lõi đá ở lại tới hết trận (sàn 3 lớp: mặt · lõi · trời — chỉ đòn thủng như Cat God mới lộ trời).
const GK_TPS=60*GAME_SPEED*TIME_SCALE;
const GK_WAVE_K=0.5, GK_WAVE_R=190, GK_WAVE_KB=[13,7];
const GK_GIGA_AT=0.6, GK_HEAL=0.25, GK_GROW_T=Math.round(0.7*GK_TPS), GK_GIGA_K=0.76, GK_SLAB_AFTER_GRAB=Math.round(2*GK_TPS), GK_GRAB_AFTER_SLAB=Math.round(1.5*GK_TPS);   // (anh 30/11) dạng Giga ×1.76 (×1.6 to thêm 10%; 29/11 ×1.6, trước ×2) · bê xong phải đợi 2s mới được đáp đá · (anh 01/12) đáp đá xong phải đợi 1.5s mới được bê
const GK_CD=Math.round(3*GK_TPS), GK_GRAB_DMG=250, GK_GRAB_RANGE=30, GK_SLAB_DMG=150,   /* ⚖️ (anh 29/11) bê quật 250 · ném sàn 150 · hoá Gigachad ở 60% máu · 2 chiêu hồi RIÊNG (cdG / cdS, mỗi chiêu 3s) · (anh 27/11) máu về 1000 (anh: "1k máu thôi") + dame 280/210→400/300: thắng 5/24 (Doge 2/6 · Gigachad 3/6 · Cheems 0 · Ricardo 0) — YẾU, chờ anh quyết · (Mac 26/11) máu 3000→2400 + dame 200/150→280/210: trận 22–46s như meme cũ, thắng Doge 6/10 · Ricardo 4/10 · Cheems 9/10 (sim.js) */ GK_SLAB_R=70;
// ⏱️ (anh 03/12) BÊ QUẬT: từ lúc bê lên tới lúc đập xuống 0.7s (trước 0.9s) = nhấc 0.3 + giữ 0.15 + quật 0.25. Choáng 1s sau đó là hiệu ứng, không tính
const GK_SLAM_T=Math.round(0.25*GK_TPS), GK_STUCK_T=Math.round(1.0*GK_TPS), GK_CROUCH_T=Math.round(0.45*GK_TPS), GK_RIP_T=Math.round(0.3*GK_TPS), GK_HOLD_T=Math.round(0.15*GK_TPS), GK_FLY_T=Math.round(0.55*GK_TPS), GK_THROW_SPD=24;
// 🪨 (anh 29/11: "đá đáp ra nhanh hơn và chuẩn hơn", "làm trong 1.5s thôi") nhịp RIÊNG của ném sàn: cúi 0.35s · nhổ 0.3s · giữ 0.15s · bay 0.35s (~1.15s cả chiêu), tảng đá bám theo địch lúc bay
const GK_SLAB_KB=14;   // lực đẩy lùi khi trúng đá
const GK_S_CROUCH_T=Math.round(0.35*GK_TPS), GK_S_RIP_T=Math.round(0.3*GK_TPS), GK_S_HOLD_T=Math.round(0.15*GK_TPS), GK_S_FLY_T=Math.round(0.35*GK_TPS), GK_S_HOME=0.22;
const GK_FR=['GK_STAND','GK_LIFT','GK_THROW','GK_CARRY','GK_SUPLEX'].map(n=>{ const im=new Image(); im._noMask=true; im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.src='assets/img/gigachadcat/'+n+'.webp'; return im; });
let gkPits=[], gkSlabs=[], gkFx=[];
// ===== 🦉 MEOWL (anh 29/11) — ảnh ghép mèo đầu cú 2013 (Weibo), viral lại 2025 với bài "New Soul" tăng tốc =====
// VFX RIÊNG = LÔNG VŨ (anh 29/11: không dùng loé sáng / tia nắng / khuông nhạc — meme khác đã có):
// CÚ VỒ: mỗi 1.9s cất cánh (vỗ cánh co giãn thân), lượn tới TRÊN ĐẦU địch rồi bổ nhào cắm móng 110 dame, địch bật lùi,
//   lông vũ văng + DẤU CHÂN CÚ hình chữ X in trên sàn chỗ đáp.
// NEW SOUL (điểm nhấn): lần đầu ở giây 7 hoặc khi còn 60% máu, sau đó mỗi 15s — đậu yên hát 4.2s (lần đầu máy quay áp sát mặt),
//   LÔNG TƠ rơi như tuyết khắp sân. Mọi địch NGẨN NGƠ (cứng đơ, nghiêng người theo tiếng hát, bị kéo dần về phía nó):
//   mỗi nhịp 0.5s ăn 40 dame, Meowl hồi 20, LÔNG VŨ DÍNH DẦN lên người địch (nghe càng lâu càng hoá cú).
//   Hết bài: "hoot" — toàn bộ lông trên người địch bung ra, hất văng.
const MWL_TPS=60*GAME_SPEED*TIME_SCALE;
const MWL_SW_CD=Math.round(1.9*MWL_TPS), MWL_SW_UP=Math.round(0.3*MWL_TPS), MWL_SW_GLIDE=Math.round(0.65*MWL_TPS), MWL_SW_DIVE=Math.round(0.16*MWL_TPS), MWL_SW_LAND=Math.round(0.22*MWL_TPS),
      MWL_SW_DMG=90, MWL_SW_RANGE=300, MWL_SW_KB=8;
const MWL_SONG_FIRST=Math.round(6*MWL_TPS), MWL_SONG_CD=Math.round(11*MWL_TPS), MWL_SONG_T=Math.round(4.2*MWL_TPS), MWL_SONG_BEAT=Math.round(0.5*MWL_TPS),
      MWL_SONG_DMG=30, MWL_SONG_HEAL=10, MWL_SONG_AT=0.6, MWL_SONG_KB=11, MWL_CAM_T=Math.round(1.5*MWL_TPS), MWL_CAM_Z=1.85, MWL_STUCK_MAX=44, MWL_IN_EVERY=Math.max(1,Math.round(MWL_SONG_T/52)), MWL_IN_T=Math.round(0.42*MWL_TPS);   // (anh 01/12) lông BAY TỚI từ khắp nơi cắm chi chít vào địch: ~1 chiếc / MWL_IN_EVERY tick, bay MWL_IN_T
let mwlFx=[], mwlSong=null;
const _mwH=a=>{ const s=Math.sin(a*12.9898+78.233)*43758.5453; return s-Math.floor(s); };
function _mwlS(f){ return f._mwl||(f._mwl={ph:null,t:0,cd:Math.round(1.0*MWL_TPS),songCd:MWL_SONG_FIRST,songs:0,h:0,tgt:null,dir:1,land:0}); }
function _mwlBusy(f){ return !!(f && f._mwl && f._mwl.ph); }
function _mwlFoes(team){ const out=[]; for(const o of fighters) if(o.team!==team && !o.dead && o.hp>0 && !_sdGone(o)) out.push(o); for(const u of _summonFoes(team)) out.push(u); return out; }
function _mwlHit(o,d,src){ if(!o || o.dead || o.hp<=0) return; if(fighters.includes(o)) o.takeDamage(d,src); else _summonTakeDamage(o,d,src); }
// lông vũ bay: up=true → hất lên trên (cất cánh / phồng ngực)
function _mwlFeathers(x,y,n,spd,up){ for(let i=0;i<n;i++){ const a=up?(-Math.PI/2+(_mwH(tick+i*3.1)-0.5)*2.4):(_mwH(tick+i*7.7)*Math.PI*2), v=spd*(0.4+0.8*_mwH(tick*1.3+i));
    mwlFx.push({k:'fe',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(up?0:1.2),r:_mwH(i+tick)*6.28,vr:(_mwH(i*2+tick)-0.5)*0.3,s:(6+6*_mwH(i*5+tick))*W/480,c:_mwH(i*11+tick)<0.55?0:1,t:0,T:Math.round((0.9+0.8*_mwH(i*13+tick))*MWL_TPS),ph:_mwH(i*17)*6}); } }
// ⏱️ gọi trong _updateCore
function _mwlTick(f){ const M=_mwlS(f); if(f.dead){ if(mwlSong && mwlSong.f===f) _mwlSongEnd(f,M,true); return; }
  if(M.songCd>0) M.songCd--; if(M.land>0) M.land--;
  if(M.ph==='song'){ _mwlSongTick(f,M); return; }
  if(!M.ph && (f.stun||0)<=0 && !mwlSong && (M.songCd<=0 || (M.songs===0 && f.hp<=f.maxHp*MWL_SONG_AT))){ _mwlSongStart(f,M); return; }
  if(M.ph){ _mwlSwoop(f,M); return; }
  if(M.cd>0){ M.cd--; return; }
  if((f.stun||0)>0) return;
  const t=_findClosestEnemy(f.team,f.x,f.y); if(!t || Math.hypot(t.x-f.x,t.y-f.y)>MWL_SW_RANGE) return;
  M.ph='up'; M.t=0; M.tgt=t; M.dir=Math.sign(t.x-f.x)||1; f._mwlAir=true; playSample('owl_flap',0.8,0.5); _mwlFeathers(f.x,f.y+f.size*0.6,4,1.6,true); }
function _mwlSwoop(f,M){ M.t++; const t=M.tgt&&!M.tgt.dead&&M.tgt.hp>0?M.tgt:null, H=f.size*1.45, u=W/480;
  if(M.ph==='up'){ const k=Math.min(1,M.t/MWL_SW_UP); M.h=H*(1-Math.pow(1-k,2)); if(M.t===Math.round(MWL_SW_UP*0.55)) playSample('owl_flap',0.6,0.5);
    if(M.t>=MWL_SW_UP){ if(!t){ M.ph='dive'; M.t=0; return; } M.ph='glide'; M.t=0; } return; }
  if(M.ph==='glide'){ M.h=H+Math.sin(M.t*0.35)*f.size*0.06;
    if(t){ const dx=t.x-f.x, dy=t.y-f.y, d=Math.hypot(dx,dy)||1, sp=Math.min(d,(9+M.t*0.25)*u); f.x+=dx/d*sp; f.y+=dy/d*sp; M.dir=Math.sign(dx)||M.dir;
      if(d<=Math.max(6,t.size*0.35) || M.t>=MWL_SW_GLIDE){ M.ph='dive'; M.t=0; } }
    else { M.ph='dive'; M.t=0; }
    if(M.t%7===0) _mwlFeathers(f.x-M.dir*f.size*0.5,f.y-M.h,1,0.8,false);   // lông rơi lả tả theo đường lượn
    return; }
  if(M.ph==='dive'){ const k=Math.min(1,M.t/MWL_SW_DIVE); M.h=H*(1-k*k);
    if(t){ f.x+=(t.x-f.x)*0.35; f.y+=(t.y-f.y)*0.35; }
    if(M.t>=MWL_SW_DIVE){ M.h=0; f._mwlAir=false; M.ph='land'; M.t=0; M.land=MWL_SW_LAND;
      let hit=false; for(const o of _mwlFoes(f.team)){ const d=Math.hypot(o.x-f.x,o.y-f.y); if(d>(o.size||20)+f.size*0.9) continue; hit=true; _mwlHit(o,MWL_SW_DMG,f);
        if(fighters.includes(o) && !o._gkStuck && !o._gkHeld){ const a=Math.atan2(o.y-f.y,o.x-f.x)||0; o.vx=Math.cos(a)*MWL_SW_KB; o.vy=Math.sin(a)*MWL_SW_KB; } }
      playSample(hit?'hit_mid':'owl_flap',hit?0.75:0.5,0.35); addShake(hit?6:2,hit?9:5);
      _mwlFeathers(f.x,f.y+f.size*0.3,hit?12:5,hit?4.2:2.2,false);
      for(const sd of [-1,1]) mwlFx.push({k:'print',x:f.x+sd*f.size*0.28,y:f.y+f.size*0.86,rot:(M.dir*0.25)+sd*0.12,s:f.size*0.34,t:0,T:Math.round(1.6*MWL_TPS)}); }   // 🐾 dấu chân cú chữ X
    return; }
  if(M.ph==='land'){ if(M.t>=MWL_SW_LAND){ M.ph=null; M.cd=MWL_SW_CD; M.tgt=null; } return; } }
// 🎵 NEW SOUL
function _mwlSongStart(f,M){ M.ph='song'; M.t=0; M.songs++; M.h=0; f._mwlAir=false; f.vx=0; f.vy=0; mwlSong={f,t:0,cam:M.songs===1}; playSample('owl_newsoul',1.0);
  for(const o of fighters){ if(o.team===f.team || o.dead || o.hp<=0 || _sdGone(o)) continue; o._mwlTrance=MWL_SONG_T; o.stun=Math.max(o.stun||0,MWL_SONG_T); } }
function _mwlSongTick(f,M){ M.t++; if(mwlSong) mwlSong.t=M.t;
  if(M.t%3===0 && mwlFx.length<160){ const i=M.t; mwlFx.push({k:'down',x:_mwH(i*1.7)*W,y:-10-_mwH(i*2.3)*40,vx:(_mwH(i*3.9)-0.5)*0.6,vy:0.7+_mwH(i*5.3)*0.7,s:(3+3*_mwH(i*7.1))*W/480,ph:_mwH(i*9.7)*6,t:0,T:Math.round(4.5*MWL_TPS)}); }   // lông tơ rơi như tuyết
  if(M.t%MWL_IN_EVERY===0) for(const o of fighters){   // 🪶 (anh 01/12) lông vũ BAY TỚI từ khắp nơi (cả ngoài khung), cuống lao trước, CẮM vào mép thân địch
    if(o.team===f.team || o.dead || o.hp<=0 || _sdGone(o)) continue; const L=o._mwlFe||(o._mwlFe=[]);
    const n=(o._mwlIn=(o._mwlIn||0)+1); if(L.length+mwlFx.filter(q=>q.k==='in'&&q.o===o).length>=MWL_STUCK_MAX) continue;
    let a=n*2.39996+(_mwH(n*3.3+o.x*0.01)-0.5)*0.9;   // góc vàng + lệch → rải đều quanh thân, trông ngẫu nhiên
    { const am=Math.atan2(f.y-o.y,f.x-o.x); let d=Math.atan2(Math.sin(a-am),Math.cos(a-am)); if(Math.abs(d)<1.1) a=am+Math.PI-d*1.8; }   // KHÔNG bay tới từ phía Meowl (bay xuyên qua người Meowl trông như lông nằm trong ảnh nó) → lật sang phía kia
    mwlFx.push({k:'in',o,a,rr:0.62+0.22*_mwH(n*5.1),s:0.19+0.1*_mwH(n*7.3),c:_mwH(n*4.1)<0.5?0:1,d0:W*(0.32+0.3*_mwH(n*2.7)),bend:(_mwH(n*8.9)-0.5)*0.9,t:0,T:Math.round(MWL_IN_T*(0.8+0.45*_mwH(n*6.1)))}); }
  if(M.t%MWL_SONG_BEAT===0){ let n=0;
    for(const o of _mwlFoes(f.team)){ _mwlHit(o,MWL_SONG_DMG,f); n++;
      if(fighters.includes(o)){ o._mwlTrance=Math.max(o._mwlTrance||0,MWL_SONG_T-M.t); o.stun=Math.max(o.stun||0,MWL_SONG_T-M.t);
      } }
    if(n){ const h=Math.min(MWL_SONG_HEAL,f.maxHp-f.hp); if(h>0){ f.hp+=h; _healFloat(f.x,f.y,f.size,h,f); } }
    _mwlFeathers(f.x,f.y-f.size*0.2,3,1.4,true); }   // phồng ngực theo nhịp → lông bay lên
  if(M.t>=MWL_SONG_T) _mwlSongEnd(f,M,false); }
function _mwlSongEnd(f,M,dead){ M.ph=null; M.cd=Math.round(0.6*MWL_TPS); M.songCd=MWL_SONG_CD; mwlSong=null;
  for(const o of fighters){ if((o._mwlTrance||0)>0){ o._mwlTrance=0; o.stun=Math.min(o.stun||0,2); }
    if(o._mwlFe && o._mwlFe.length){ for(const q of o._mwlFe){ const P=_mwlStuckXY(o,q), v=3.5+4.5*_mwH(q.a*7);   // lông cắm trên người địch BUNG ra theo hướng cắm
        mwlFx.push({k:'fe',x:P[0],y:P[1],vx:Math.cos(q.a)*v,vy:Math.sin(q.a)*v-1.5,r:q.a,vr:(_mwH(q.a*3)-0.5)*0.4,s:q.s*o.size,c:q.c,t:0,T:Math.round(1.2*MWL_TPS),ph:q.a}); } o._mwlFe=null; } o._mwlIn=0; }
  for(let i=mwlFx.length-1;i>=0;i--){ const q=mwlFx[i]; if(q.k!=='in') continue; const P=_mwlInXY(q);   // lông đang bay tới → văng đi luôn
    mwlFx[i]={k:'fe',x:P[0],y:P[1],vx:Math.cos(q.a)*3,vy:Math.sin(q.a)*3-1,r:q.a,vr:0.2,s:q.s*q.o.size,c:q.c,t:0,T:Math.round(0.9*MWL_TPS),ph:q.a}; }
  if(dead) return;
  playSample('owl_hoot',0.9); addShake(9,14); _mwlFeathers(f.x,f.y,22,6.5,false);
  for(const o of fighters){ if(o.team===f.team || o.dead) continue; const dx=o.x-f.x, dy=o.y-f.y, d=Math.hypot(dx,dy)||1; if(d>f.size*5) continue; if(!o._gkStuck && !o._gkHeld){ o.vx=dx/d*MWL_SONG_KB; o.vy=dy/d*MWL_SONG_KB; } } }
// 🌍 thế giới: địch ngẩn ngơ bị kéo dần về phía Meowl · hạt
function _mwlWorldTick(){
  for(const o of fighters){ if(o.dead && o._mwlFe) o._mwlFe=null; if(!(o._mwlTrance>0)) continue; o._mwlTrance--; const S=mwlSong&&mwlSong.f; if(!S || o.dead){ o._mwlTrance=0; continue; }
    const dx=S.x-o.x, dy=S.y-o.y, d=Math.hypot(dx,dy)||1; if(d>(S.size+o.size)*1.5){ o.x+=dx/d*0.55*W/480; o.y+=dy/d*0.55*W/480; } }
  for(let i=mwlFx.length-1;i>=0;i--){ const q=mwlFx[i]; q.t++;
    if(q.k==='in'){ if(q.o.dead){ q.t=q.T+1; } else if(q.t>=q.T){ const L=q.o._mwlFe||(q.o._mwlFe=[]); L.push({a:q.a,rr:q.rr,s:q.s,c:q.c,j:0}); q.o._mwlHitT=tick; mwlFx.splice(i,1); continue; } }
    else if(q.k==='fe'){ q.vx*=0.95; q.vy=q.vy*0.95+0.06; q.x+=q.vx+Math.sin(q.t*0.12+q.ph)*0.5; q.y+=q.vy; q.r+=q.vr; }
    else if(q.k==='down'){ q.x+=q.vx+Math.sin(q.t*0.05+q.ph)*0.45; q.y+=q.vy; if(q.y>H+10) q.t=q.T; }
    if(q.t>=q.T) mwlFx.splice(i,1); } }
// 🦉 động tác thân [sx,sy,ox,oy,rot]
function _mwlPose(f){ const M=f._mwl; if(!M) return null; const s=f.size, d=M.dir||1;
  if(M.ph==='up'){ const fl=Math.sin(M.t*0.9); return [1+0.14*fl, 1-0.08*fl, 0, -M.h, -d*0.08]; }   // vỗ cánh: co giãn ngang theo nhịp đập
  if(M.ph==='glide'){ const fl=Math.sin(M.t*0.5); return [1.06+0.05*fl, 0.97-0.03*fl, 0, -M.h, d*0.22]; }   // lượn, ngả người tới trước
  if(M.ph==='dive'){ return [0.92, 1.12, 0, -M.h, d*0.5]; }   // chúc đầu bổ nhào
  if(M.ph==='land'){ const k=M.t/MWL_SW_LAND, e=Math.sin(Math.min(1,k)*Math.PI)*(1-k*0.5); return [1+0.16*e, 1-0.16*e, 0, 0, d*0.12*(1-k)]; }   // cắm móng: bẹp người
  if(M.ph==='song'){ const b=(M.t%MWL_SONG_BEAT)/MWL_SONG_BEAT, p=Math.exp(-b*6); return [1+0.05*p, 1+0.06*p+0.02*Math.sin(M.t*0.2), 0, -s*0.04*p, 0.07*Math.sin(M.t*0.105)]; }   // hát: lắc lư + phồng ngực theo nhịp
  return null; }
// ── VẼ ──
// dưới meme: bóng đổ khi bay · dấu chân cú trên sàn
function _mwlDrawUnder(){ const u=W/480;
  for(const q of mwlFx){ if(q.k!=='print') continue; const a=Math.min(1,(q.T-q.t)/20)*0.6, s=q.s;   // 🐾 chân cú: 2 ngón trước + 2 ngón sau (chữ X)
    ctx.save(); ctx.translate(q.x,q.y); ctx.rotate(q.rot); ctx.scale(1,0.55); ctx.globalAlpha=a; ctx.strokeStyle='rgba(25,15,8,0.85)'; ctx.lineCap='round'; ctx.lineWidth=Math.max(1.5,s*0.22);
    for(const [ax,ay] of [[-0.75,-1],[0.75,-1],[-0.65,0.9],[0.6,0.95]]){ ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(ax*s,ay*s); ctx.stroke(); }
    ctx.fillStyle='rgba(25,15,8,0.85)'; ctx.beginPath(); ctx.arc(0,0,s*0.2,0,Math.PI*2); ctx.fill(); ctx.restore(); }
  for(const f of fighters){ const M=f._mwl; if(f.type!=='meowl' || f.dead || !M || !(M.h>1)) continue; const k=Math.min(1,M.h/(f.size*1.6));
    ctx.save(); ctx.globalAlpha=0.32*(1-0.55*k); ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(f.x,f.y+f.size*0.88,f.size*(0.75-0.25*k),f.size*(0.2-0.06*k),0,0,Math.PI*2); ctx.fill(); ctx.restore(); } }
function _mwlFeather(x,y,r,s,c,a){ ctx.save(); ctx.translate(x,y); ctx.rotate(r); ctx.globalAlpha=a;
  ctx.fillStyle=c?'#f1e7d2':'#9a7448'; ctx.beginPath(); ctx.moveTo(-s,0); ctx.quadraticCurveTo(-s*0.2,-s*0.42,s,0); ctx.quadraticCurveTo(-s*0.2,s*0.42,-s,0); ctx.fill();
  ctx.strokeStyle=c?'rgba(120,96,70,0.7)':'rgba(60,40,22,0.8)'; ctx.lineWidth=Math.max(0.6,s*0.09); ctx.beginPath(); ctx.moveTo(-s*1.15,0); ctx.lineTo(s*0.95,0); ctx.stroke(); ctx.restore(); }
// 🪶 lông cắm: cuống (-x của _mwlFeather) ngập vào mép thân, phần lông chĩa ra ngoài theo góc a · P = tâm chiếc lông
function _mwlStuckXY(o,q){ const r=o.size*q.rr, L=q.s*o.size; return [o.x+Math.cos(q.a)*(r+L*0.85), o.y+Math.sin(q.a)*(r+L*0.85)]; }
// lông đang bay tới: từ xa (d0) lao vào điểm cắm, đường hơi cong, cuống lao trước
function _mwlInXY(q){ const o=q.o, k=Math.min(1,q.t/q.T), e=k*k*(0.6+0.4*k), r=o.size*q.rr, L=q.s*o.size, d=(r+L*0.85)+(q.d0)*(1-e), a=q.a+q.bend*(1-e);
  return [o.x+Math.cos(a)*d, o.y+Math.sin(a)*d, a]; }
function _mwlDrawOver(){ const u=W/480;
  for(const o of fighters){ if(!o._mwlFe || o.dead) continue; const sw=(o._mwlTrance||0)>0?Math.sin(tick*0.11)*0.06:0;   // lông cắm trên người địch (rung nhẹ theo nhịp lắc lư)
    for(const q of o._mwlFe){ q.j=(q.j||0)+1; const P=_mwlStuckXY(o,q), jt=q.j<8?Math.sin(q.j*1.9)*0.22*(1-q.j/8):0;   // vừa cắm: rung bật vài khung
      _mwlFeather(P[0],P[1],q.a+sw+jt,q.s*o.size,q.c,0.97); } }
  for(const q of mwlFx){ const k=q.t/q.T;
    if(q.k==='in'){ const P=_mwlInXY(q), sz=q.s*q.o.size, a0=Math.min(1,q.t/5);
      _mwlFeather(P[0]+Math.cos(P[2])*sz*0.9,P[1]+Math.sin(P[2])*sz*0.9,P[2],sz,q.c,0.28*a0);   // bóng mờ phía sau = vệt bay
      _mwlFeather(P[0],P[1],P[2],sz,q.c,a0); }
    else if(q.k==='fe') _mwlFeather(q.x,q.y,q.r,q.s,q.c,Math.min(1,(q.T-q.t)/14));
    else if(q.k==='down'){ ctx.save(); ctx.globalAlpha=0.85*Math.min(1,(q.T-q.t)/20); ctx.strokeStyle='#f7f2e8'; ctx.lineWidth=Math.max(0.6,q.s*0.22); ctx.lineCap='round';   // lông tơ: vài sợi toả từ 1 điểm
      for(let j=0;j<5;j++){ const a=j/5*Math.PI*2+q.ph+q.t*0.01; ctx.beginPath(); ctx.moveTo(q.x,q.y); ctx.lineTo(q.x+Math.cos(a)*q.s,q.y+Math.sin(a)*q.s); ctx.stroke(); } ctx.restore(); } } }
