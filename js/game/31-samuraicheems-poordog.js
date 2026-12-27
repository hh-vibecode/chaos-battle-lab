// ==================== ⚔️🌊 SAMURAI CHEEMS ====================
// Chém cận chiến 100 (vệt nước kiểu Hơi Thở Của Nước). 30% gạt bật đạn tầm xa của địch quay ngược về người bắn.
// Địch còn ≤150 máu: lần ÁP SÁT kế tiếp lướt xuyên qua người nó, đứng thu kiếm 1 nhịp → vết chém hiện ra, địch gục.
// ⚠️ hồi chiêu toàn game trừ 0.85/tick → đặt số đã nhân 0.85 để ra đúng nhịp thực (~1 nhát/giây).
const SM_PARRY_S=1;   // kích hoạt đỡ đạn → trong 1s gạt bật MỌI viên đạn bay tới
const SM_REFLECT_CD_S=4;   // ⏳ phản đòn xong (hết 1s gạt liên tục) phải chờ 4s mới phản tiếp
const SM_DMG=80, SM_CD=Math.round(60*0.85), SM_REFLECT_P=0.2, SM_EXEC_HP=150, SM_EXEC_RANGE=2.6;
const SM_DASH_T=9, SM_SHEATHE_T=26, SM_CUTS=16;   // 16 = lưới 4×4   // SM_CUTS: số vệt chém đỏ kết liễu
let smFx=[];   // {k:'slash'|'drop'|'ring'|'ribbon'|'ghost'|'flash', ...}
// 🗡️ KATANA RÚT RA: chỉ hiện lúc chém / gạt đạn / lướt dứt điểm; bình thường kiếm nằm trong vỏ (đúng như avatar).
// Số đo lấy từ avatar gốc 640×609: chuôi (245,330)→chắn kiếm (330,367) dài ~93px, vỏ từ chắn kiếm → mũi vỏ (627,470) dài ~314px
// → lưỡi rút ra dài ~95% vỏ, tỉ lệ đúng với vỏ. Lúc kiếm đã rút thì đổi sang bản avatar đã XOÁ chuôi khỏi vỏ (không bị 2 chuôi).
const SM_AV_W=640, SM_AV_H=609, SM_TSUKA=93, SM_BLADE=420, SM_GRIP=[212,338];   // SM_BLADE: 300 → 420 (+40% theo yêu cầu) · toạ độ trên ảnh avatar gốc; mặt quay TRÁI (phía trước = −x)
const SM_NOHILT=new Image(); SM_NOHILT.src='assets/img/samuraicheems/SM_NOHILT.webp'; SM_NOHILT._noMask=true;   // không gọt mép (gọt là vỏ kiếm mảnh bị hụt)
SM_NOHILT.onload=()=>{ SM_NOHILT._crop=computeCropBox(SM_NOHILT); };
function _smIsAv(im){ return !!(im && im.naturalWidth && Math.abs(im.naturalWidth/im.naturalHeight - SM_AV_W/SM_AV_H) < 0.012); }   // đúng avatar gốc (kể cả khi bị thu nhỏ lúc upload)
function _smDrawn(f){ if(f._jyExIn) return false;   /* kết liễu: kiếm đã tra vào vỏ */ return (f._jyStabT||0)>0 || !!f._jyExPose || !!(f._jy && f._jy.q>=2) || (f._smSwingT||0)>0 || (f._smBlockT||0)>0 || !!f._smDash || (!!f._smSheathe && f._smSheathe.cine!=='done'); }
// vẽ thanh katana: gốc = điểm nắm (giữa chuôi), hướng ang, k = px ảnh → đơn vị vẽ
function _smKatana(gx,gy,ang,k,glow){
  const dx=Math.cos(ang), dy=Math.sin(ang), nx=-dy, ny=dx, T=SM_TSUKA*k, B=SM_BLADE*k, tw=Math.max(13*k*1.9, 3.2);   // bề dày phóng ~1.9× cho rõ ở cỡ trong game (độ DÀI giữ đúng tỉ lệ vỏ)
  const P=(along,side)=>[gx+dx*along+nx*side, gy+dy*along+ny*side];
  ctx.save(); ctx.lineJoin='round';
  // lưỡi: hơi cong (sori) về phía sống, mũi kissaki vát
  const b0=T*0.55, pts=[];
  if(glow && typeof _jyBladeGlow==='function') _jyBladeGlow(P,b0,B,tw);   // 🌪️ đủ 2 Q: gió quấn lưỡi
  for(let i=0;i<=16;i++){ const u=i/16, c=B*0.045*u*u, w=tw*0.62*(u<0.9?1:(1-u)/0.1*0.8+0.2); pts.push([u,c,w]); }
  ctx.beginPath(); let p=P(b0,0); ctx.moveTo(...P(b0, tw*0.62));
  for(const [u,c,w] of pts) ctx.lineTo(...P(b0+B*u, c+w));   // sống lưỡi
  ctx.lineTo(...P(b0+B*1.0, pts[16][1]-tw*0.1));               // mũi
  for(let i=16;i>=0;i--){ const [u,c,w]=pts[i]; ctx.lineTo(...P(b0+B*u, c-w*0.15)); }   // lưỡi bén
  ctx.closePath();
  const g=ctx.createLinearGradient(...P(b0,tw*0.7),...P(b0,-tw*0.3)); g.addColorStop(0,'#6e7783'); g.addColorStop(0.45,'#c7d0d9'); g.addColorStop(1,'#ffffff');
  ctx.fillStyle=g; ctx.fill(); ctx.strokeStyle='rgba(20,24,30,0.9)'; ctx.lineWidth=Math.max(0.8,tw*0.12); ctx.stroke();
  // vân hamon + ánh sáng lưỡi
  ctx.strokeStyle='rgba(255,255,255,0.85)'; ctx.lineWidth=Math.max(0.6,tw*0.1); ctx.beginPath();
  for(let i=0;i<=16;i++){ const [u,c,w]=pts[i]; const q=P(b0+B*u, c+w*0.25+Math.sin(u*40)*tw*0.06); if(i===0) ctx.moveTo(...q); else ctx.lineTo(...q); } ctx.stroke();
  // chắn kiếm (tsuba)
  const ts=P(T*0.5,0); ctx.fillStyle='#3a2a0c'; ctx.beginPath(); ctx.ellipse(ts[0],ts[1],tw*1.25,tw*0.45,ang,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#c9a03b'; ctx.lineWidth=Math.max(0.8,tw*0.14); ctx.stroke();
  // chuôi (tsuka): đen, quấn chéo trắng
  ctx.beginPath(); ctx.moveTo(...P(-T*0.5,tw*0.45)); ctx.lineTo(...P(T*0.48,tw*0.5)); ctx.lineTo(...P(T*0.48,-tw*0.5)); ctx.lineTo(...P(-T*0.5,-tw*0.45)); ctx.closePath();
  ctx.fillStyle='#16161a'; ctx.fill();
  ctx.strokeStyle='rgba(235,235,240,0.9)'; ctx.lineWidth=Math.max(0.7,tw*0.16);
  for(let i=0;i<6;i++){ const a0=-T*0.45+i*T*0.155; ctx.beginPath(); ctx.moveTo(...P(a0,tw*0.42)); ctx.lineTo(...P(a0+T*0.075,-tw*0.42)); ctx.lineTo(...P(a0+T*0.15,tw*0.42)); ctx.stroke(); }
  const ks=P(-T*0.52,0); ctx.fillStyle='#b8bec6'; ctx.beginPath(); ctx.arc(ks[0],ks[1],tw*0.5,0,Math.PI*2); ctx.fill();   // đầu chuôi
  ctx.restore();
}
// tư thế kiếm (trên ảnh avatar: phía trước = −x ⇒ góc π là chĩa thẳng về trước)
function _smDrawSword(f,sp){
  if(sp && f._jyExIn && jyEx && jyEx.f===f) _jyShGlint(f,sp);   // 🗡️ kiếm vừa chạm đáy vỏ: loé 1 chấm sao ở chắn kiếm
  if(!sp || !_smDrawn(f)) return;
  const rs=(sp.nw||SM_AV_W)/SM_AV_W, k=sp.dw/sp.sw*rs, L=(px,py)=>[-sp.dw/2+(px*rs-sp.sx)*sp.dw/sp.sw, -sp.dh/2+(py*rs-sp.sy)*sp.dh/sp.sh];   // toạ độ đo trên ảnh 640×609 → quy đổi theo cỡ thật
  let gx=SM_GRIP[0], gy=SM_GRIP[1], ang;
  const _jyGlow=!!(f._jy && f._jy.q>=2);
  if(f._jyExPose && jyEx && jyEx.f===f){ _jySheathDraw(f,L,k); return; }   // 🗡️ vừa nói vừa tra kiếm từ từ vào vỏ (js/joninn.js)
  if(f._jyExPose || f._smDash || f._smSheathe){ ang=0.75; gx=300; gy=360; }
  else if((f._jyStabT||0)>0){ const u=1-(f._jyStabT||0)/12, th=u<0.3?u/0.3:1-(u-0.3)/0.7*0.6; ang=(f._jyAimA!==undefined && typeof _jySwordLocal==='function') ? _jySwordLocal(f,f._jyAimA) : Math.PI+0.06; gx=SM_GRIP[0]+Math.cos(ang)*120*th; gy=330+Math.sin(ang)*60*th; }   // ⚔️ Q: đâm thẳng — mũi kiếm chĩa ĐÚNG hướng địch (anh 15/12)
  else if(_jyGlow && !((f._smSwingT||0)>0)){ ang=Math.PI+0.45; gx=SM_GRIP[0]-10; gy=345; }   // 🌪️ kiếm sáng: cầm chúc xuống trước mặt, chờ tung lốc   // lướt xong: kiếm chúc mũi ra SAU, xuống dưới
  else if((f._smBlockT||0)>0){ const sw=Math.max(0,((f._smBlockT||0)-10)/6); ang=Math.PI+(f._smBlockSide||1)*(0.15+0.55*sw); gy=300-(f._smBlockSide||1)*18*sw; }   // gạt đạn: kiếm vung ngang trước mặt, mỗi lần gạt quật sang 1 phía
  else { const T=14, t=T-(f._smSwingT||0), u=Math.min(1,t/5), e=1-Math.pow(1-u,3);   // chém: vung từ trên cao sau lưng → chém xuống phía trước
    const up=-1.25, down=-3.75; ang=(f._smSide||1)>0 ? up+(down-up)*e : down+(up-down)*e; gy=325-30*Math.sin(Math.PI*e); }
  const g=L(gx,gy); _smKatana(g[0],g[1],ang,k,_jyGlow);
}
// ===================== 🥣 POOR DOG — "Kick a poor dog. Karma kicks back." =====================
// Đi RẤT chậm. Cứ đi 2s lại NẰM 3s (5 khung ảnh nằm xuống từ từ, khung 5 user bỏ do AI vẽ lỗi). Trong lúc nằm, ai đánh
// nó thì bị trừ KARMA đúng bằng số máu nó mất (karma hiện số ÂM trên đầu, kiểu bảng công đức). Mỗi 100 karma mất →
// mọi sự kiện đen đủi đánh vào kẻ đó +10% dame. Cứ 4s (đi hay nằm đều vậy; nó bị đánh mỗi lần → sớm thêm 0.3s) là 1 sự kiện đen đủi giáng vào địch, lần lượt:
//   1 Banana Cat lướt qua văng 2 vỏ chuối (nằm đó tới khi có kẻ dẫm phải: ngã sõng soài 120 + choáng 1.5s, vỏ mất luôn)
//   2 xe tải (của Wind Guy) húc 150 · 3 sét đánh 150 + choáng lòi xương 1s · 4 đàn piano rơi trúng đầu 120
//   5 chậu cây rơi từ trên cao trúng đầu → vỡ tan 75 + choáng 1s (thay portal, 26/10)
//   5 (duy trì) đã mất ≥100 karma: cứ 3s 1 viên đá nhỏ từ ngoài sân bay vào sau gáy 40; từ 300 karma dame ×2 và đổi thành
//     vật ngẫu nhiên (gạch đỏ / chảo / đá to / dép tổ ong / chậu hoa)
// Gió thổi lá thu bay ngang sân suốt lúc nó còn sống — cho thấy sự nghèo khổ.
const PD_FR=[1,2,3,4,5].map(n=>{ const im=new Image(); im._noMask=true; im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.src='assets/img/poordog/PD_F'+n+'.webp'; return im; });   // _noMask: tranh vẽ có nét viền đen — KHÔNG cho _stickerMask gặm 4px mép (mất viền, mất cái bát)
const PD_PIANO_IMG=new Image(); PD_PIANO_IMG.src='assets/img/poordog/PD_PIANO.webp';
const PD_BANANA_IMG=new Image(); PD_BANANA_IMG.src='assets/avatars/bananacat/avatarUrl.webp';
const PD_EV_CD=240, PD_EV_HIT=18;   // 🎲 mỗi 4s 1 sự kiện đen đủi (đi hay nằm đều vậy) · Poor Dog bị đánh 1 lần → hồi sự kiện nhanh thêm 0.3s
const PD_SLIP_AIR=24, PD_SPD=0.4, PD_MOVE_T=120, PD_LIE_T=180, PD_DOWN_T=84, PD_UP_T=24;
const PD_DMG={peel:120, truck:150, bolt:150, piano:120, pot:75, stone:40};
let pdPeels=[], pdFx=[], pdTexts=[];
const _pdDogs=()=>fighters.filter(f=>f.type==='poordog' && !f.dead);
const _pdMul=F=>1+0.1*Math.floor(((F&&F._pdKarma)||0)/100);
function _pdFrame(f){ const P=f._pd; if(!P) return 0;
  if(P.st==='lie') return Math.min(4,Math.floor(P.t/PD_DOWN_T*5));
  return P.t<PD_UP_T && P.was ? Math.max(0,4-Math.floor(P.t/PD_UP_T*5)) : 0; }
function _pdHit(u,base,dog,fx){ if(!u || u.dead || !(u.hp>0)) return; const d=Math.round(base*_pdMul(u)); u.takeDamage(d, dog, false, false, '', fx||null); }
function _pdSprawl(u,dur,dir,air){ if(_bmChan(u)) return; air=air||0; const _fl=u._lastShouldFaceLeft; u._pdSprawl={t0:tick,dur:dur+air,air,dir:_fl==null?(dir||1):(_fl?1:-1),flip:u._lastFacingLeft};   /* dir: mặt nhìn trái → đổ ngửa sang PHẢI (xoay +90°), mặt nhìn phải → đổ sang TRÁI ⇒ mặt luôn ngửa lên trời */ if(u.stun!==undefined) u.stun=Math.max(u.stun||0,dur+air); }   // air = số tick bay người lên trước khi đập lưng xuống
function _pdFoes(dog){ return fighters.filter(o=>o.team!==dog.team && !o.dead); }
function _pdTarget(dog){ let b=null,bd=1e9; for(const o of _pdFoes(dog)){ const d=Math.hypot(o.x-dog.x,o.y-dog.y); if(d<bd){ bd=d; b=o; } } return b; }
// 💸 karma: ai đánh Poor Dog lúc nó đang nằm → mất đúng số máu nó mất
function _pdKarma(dog,attacker,n){ const F=_duoResolveAttacker(attacker); if(!F || F===dog || F.team===dog.team || !fighters.includes(F)) return;
  F._pdKarma=(F._pdKarma||0)+n; F._pdKarmaT=tick; pdTexts.push({F,n,t:0,ox:(Math.random()-0.5)*30}); }
// ── sự kiện đen đủi ──
function _pdEvent(dog,e,i){
  if(i===0){ const dir=e.x<W/2?-1:1;   // 🍌 Banana Cat lướt qua từ phía xa hơn, văng 2 vỏ chuối vào đường đi của địch
    pdFx.push({k:'banana', dog, e, dir, x:dir<0?W+60:-60, y:Math.min(H-30,e.y+e.size*0.9), t:0, tossed:false}); playSample('cry_banana_cat',0.9); return true; }
  if(i===1){ const dir=Math.random()<0.5?1:-1; const x0=dir>0?-220:W+220; pdFx.push({k:'truck', dog, e, dir, x:x0, lane:e.y, t:0, hit:new Set()}); playSample('wg_truck_horn',0.9,Math.max(0.25,(Math.abs(x0-e.x)-110)/15/(60*GAME_SPEED*TIME_SCALE))); return true; }   /* 📯 còi kêu tới đúng lúc đâm thì tắt, nhường tiếng đâm */
  if(i===2){ pdFx.push({k:'bolt', dog, e, x:e.x, y:e.y, t:0, seed:Math.random()*99}); _pdHit(e,PD_DMG.bolt,dog); if(e.stun!==undefined) e.stun=Math.max(e.stun||0,60); e._pdZap={t0:tick,dur:60}; addShake(10,14); playSample('thunder_big',0.9); return true; }
  if(i===3){ pdFx.push({k:'piano', dog, e, t:0, T:40}); return true; }
  if(i===4){ pdFx.push({k:'pot', dog, e, t:0, T:30}); return true; }   // 🪴 chậu cây rơi xuống đầu
}
const PD_THROW_KINDS=['brick','pan','rock','slipper','pot'];
function _pdTick(){
  const dogs=_pdDogs();
  for(const dog of dogs){ const P=dog._pd||(dog._pd={st:'move',t:0,ev:0,was:false,evCd:PD_EV_CD}); P.t++;
    if(--P.evCd<=0){ const e=_pdTarget(dog); if(e && _pdEvent(dog,e,P.ev)){ P.ev=(P.ev+1)%5; P.evCd=PD_EV_CD; } else P.evCd=0; }   // 🎲 đến hạn là giáng, không cần đang nằm
    if(P.st==='move' && P.t>=PD_MOVE_T){ P.st='lie'; P.t=0; P.fired=false; playSample('pd_whimper',0.6); }   /* 🥺 nằm xuống: rên ư ử */
    else if(P.st==='lie'){
      if(P.t>=PD_LIE_T){ P.st='move'; P.t=0; P.was=true; } } }
  // 🍌 vỏ chuối: dẫm vào (lúc mới chạm) là ngã sõng soài
  for(let i=pdPeels.length-1;i>=0;i--){ const pl=pdPeels[i];   // 🍌 dẫm phải là ngã — vỏ chuối bị dẫm thì mất luôn
    const us=[...fighters.filter(o=>o.team!==pl.team && !o.dead), ..._summonFoes(pl.team)];
    for(const u of us){ if(Math.hypot(u.x-pl.x,u.y-pl.y) < (u.size||20)*0.6+14){
      _pdSprawl(u,90,Math.sign(u.vx||1),PD_SLIP_AIR); const sp=Math.hypot(u.vx||0,u.vy||0)||1; u.vx=(u.vx||1)/sp*7; u.vy=(u.vy||0)/sp*7;
      playSample('pd_slip',1.0); pdFx.push({k:'slipland', u, dog:pl.dog, t:0, T:PD_SLIP_AIR});   // đoạn 1: trượt chân, bay người · đập lưng xuống mới tính dame + đoạn 2
      pdPeels.splice(i,1); break; } } }
  // 🪨 sự kiện duy trì: mất ≥100 karma → cứ 3s 1 vật bay vào sau gáy
  if(dogs.length) for(const F of fighters){ if(F.dead || !((F._pdKarma||0)>=100) || !dogs.some(d=>d.team!==F.team)) continue;
    F._pdStoneT=(F._pdStoneT||0)+1;
    if(F._pdStoneT>=180 && !dogs.some(d=>d._pd && d._pd.st==='lie')){ F._pdStoneT=0; /* mỗi lần nằm chỉ 1 vận rủi → đá chỉ bay lúc Poor Dog đang đi (đang nằm thì chờ nó dậy) */ const back=F._lastShouldFaceLeft?1:-1, big=(F._pdKarma||0)>=300;   // ném từ phía SAU GÁY (ngược hướng nó đang nhìn)
      pdFx.push({k:'throw', dog:dogs.find(d=>d.team!==F.team), e:F, kind:big?PD_THROW_KINDS[(Math.random()*PD_THROW_KINDS.length)|0]:'stone', x0:back>0?W+40:-40, y0:F.y-90-Math.random()*60, t:0, T:34, big}); } }
  // ── cập nhật từng hiệu ứng ──
  for(let i=pdFx.length-1;i>=0;i--){ const q=pdFx[i]; q.t++; const e=q.e;
    if(q.k==='banana'){ q.x+=q.dir*9; if(!q.tossed && e && Math.abs(q.x-e.x)<40){ q.tossed=true;
        for(let k=0;k<2;k++){ const tx=Math.max(30,Math.min(W-30,e.x+q.dir*(45+k*45)+(Math.random()-0.5)*20)), ty=Math.max(30,Math.min(H-30,e.y+(k?-1:1)*(18+Math.random()*24)));
          pdFx.push({k:'peelfly', dog:q.dog, x0:q.x, y0:q.y-20, x1:tx, y1:ty, t:0, T:24, rot:Math.random()*6}); } }
      if(q.x<-120 || q.x>W+120) pdFx.splice(i,1); }
    else if(q.k==='peelfly'){ if(q.t>=q.T){ pdPeels.push({x:q.x1, y:q.y1, rot:q.rot, team:q.dog.team, dog:q.dog}); pdFx.splice(i,1); } }
    else if(q.k==='truck'){ q.x+=q.dir*15; if(e && !e.dead && Math.abs(q.x-e.x)>220) q.lane+=(e.y-q.lane)*0.25;
      const us=[...(e && !e.dead?[e]:[]), ..._summonFoes(q.dog.team)];
      for(const u of us){ if(q.hit.has(u)) continue; if(Math.abs(u.x-q.x)<110 && Math.abs(u.y-q.lane)<(u.size||20)+65){ q.hit.add(u);
        _pdHit(u,PD_DMG.truck,q.dog); u.vx=q.dir*20; u.vy=(u.y<q.lane?-1:1)*5; if(q.hit.size===1){ playSample('pd_truck_crash',1.0); addShake(9,12); }   /* 💥 tiếng xe đâm thật (trước mượn wg_jockey_hit — quá nhỏ, bị tiếng còi đè mất) */ } }
      if(q.x<-320 || q.x>W+320) pdFx.splice(i,1); }
    else if(q.k==='bolt'){ if(q.t>=22) pdFx.splice(i,1); }
    else if(q.k==='slipland'){ if(q.t>=q.T){ const u=q.u; if(u && !u.dead && !(u.hp<=0)){ _pdHit(u,PD_DMG.peel,q.dog); playSample('pd_fall',1.0); addShake(6,10); } pdFx.splice(i,1); } }   // 💥 lưng đập đất
    else if(q.k==='piano'){ if(q.t===q.T-5) playSample('pd_piano',1.0);   // 🎹 cú đập ở 0.09s của file → phát sớm 5 tick cho khớp lúc đàn trúng đầu
      if(q.t>=q.T){ if(e && !e.dead){ _pdHit(e,PD_DMG.piano,q.dog); e._pdSquash=tick; addShake(9,12); try{ _spawnMusicNoteFx(e.x,e.y-e.size,e.size); }catch(err){} }
        pdFx[i]={k:'pianobreak', x:e?e.x:W/2, y:e?e.y-e.size*0.2:H/2, h:e?e.size*3.45:58*3.45, rot:Math.sin(q.t*0.3)*0.08, t:0, T:34}; } }   // giữ NGUYÊN cỡ + chỗ đàn lúc rơi trúng (trước dùng cỡ cố định nhỏ hơn → đàn bé đi khi chạm đầu)
    else if(q.k==='pianobreak'){ if(q.t>=q.T) pdFx.splice(i,1); }
    else if(q.k==='pot'){ if(q.t>=q.T){ if(e && !e.dead){ _pdHit(e,PD_DMG.pot,q.dog); if(e.stun!==undefined) e.stun=Math.max(e.stun||0,60); addShake(6,9); }   // 🪴 trúng đầu: 75 + choáng 1s
        playSample('pd_pot',1.0); pdFx[i]={k:'potbreak', x:e?e.x:W/2, y:e?e.y-e.size*0.95:H/2, sz:e?e.size*1.25:50, t:0, T:36}; } }
    else if(q.k==='potbreak'){ if(q.t>=q.T) pdFx.splice(i,1); }
    else if(q.k==='portal'){
      if(e && !e.dead){ if(e.stun!==undefined) e.stun=Math.max(e.stun||0,4); e.vx=0; e.vy=0;
        if(q.t<36){ e.x=q.rx; e.y=q.ry-e.size*0.7; e._pdHideK=q.t<12?1:Math.max(0,1-(q.t-12)/24); }   // lọt xuống portal đỏ
        else if(q.t<48){ e._pdHideK=0; e.x=q.bx; e.y=q.by; }
        else if(q.t<84){ if(q.lx==null){ q.lx=Math.max(60,Math.min(W-60,q.bx+(Math.random()-0.5)*160)); q.ly=H*(0.55+Math.random()*0.18); }
          const u=(q.t-48)/36; e._pdHideK=Math.min(1,(q.t-48)/6); e.x=q.bx+(q.lx-q.bx)*u; e.y=q.by+(q.ly-q.by)*u-Math.sin(u*Math.PI)*60; e._pdSpin=u*Math.PI*3; }
        else if(q.t===84){ e._pdHideK=null; e._pdSpin=0; _pdHit(e,PD_DMG.portal,q.dog); _pdSprawl(e,60); addShake(7,10); playSample('bonk',1.0); } }
      else if(e){ e._pdHideK=null; e._pdSpin=0; }
      if(q.t>=100) pdFx.splice(i,1); }
    else if(q.k==='throw'){ if(!e || e.dead){ pdFx.splice(i,1); continue; }
      const back=q.x0>W/2?1:-1; q.tx=e.x+back*e.size*0.35; q.ty=e.y-e.size*0.55;
      if(q.t>=q.T){ _pdHit(e,PD_DMG.stone*(q.big?2:1),q.dog); playSample(q.kind==='pan'?'pd_th_pan':q.kind==='slipper'?'pd_th_slap':q.kind==='pot'?'pd_pot':'bonk',1.0);   /* mỗi món 1 tiếng: chảo kêu choang, dép kêu bốp, chậu vỡ, gạch/đá bonk */ addShake(4,6);
        pdFx[i]={k:'bounce', kind:q.kind, x:q.tx, y:q.ty, vx:back*2.5, vy:-5, t:0, T:40, gy:e.y+e.size*0.8}; } }
    else if(q.k==='bounce'){ q.x+=q.vx; q.y+=q.vy; q.vy+=0.45; if(q.y>q.gy){ q.y=q.gy; q.vy*=-0.35; q.vx*=0.6; } if(q.t>=q.T) pdFx.splice(i,1); } }
  for(let i=pdTexts.length-1;i>=0;i--){ if(++pdTexts[i].t>60) pdTexts.splice(i,1); }
}
// ── vẽ ──
function _pdDrawPeel(x,y,rot,sc){ if(!BANANA_PEEL_IMG.naturalWidth) return; const s=34*(sc||1);
  ctx.save(); ctx.translate(x,y); ctx.globalAlpha=0.3; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(2,s*0.32,s*0.45,s*0.12,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  ctx.rotate(rot*0.3); ctx.drawImage(BANANA_PEEL_IMG,-s/2,-s/2,s,s); ctx.restore(); }
function _pdPortal(x,y,rx,ry,col,a){ if(a<=0.01) return; ctx.save(); ctx.globalAlpha=a;
  const gr=ctx.createRadialGradient(x,y,0,x,y,rx*1.4); gr.addColorStop(0,`rgba(${col},0.0)`); gr.addColorStop(0.6,`rgba(${col},0.35)`); gr.addColorStop(1,`rgba(${col},0)`);
  ctx.fillStyle=gr; ctx.beginPath(); ctx.ellipse(x,y,rx*1.4,ry*1.4,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#05060a'; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); ctx.fill();
  ctx.lineWidth=Math.max(3,ry*0.35); ctx.strokeStyle=`rgb(${col})`; ctx.shadowColor=`rgb(${col})`; ctx.shadowBlur=18; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); ctx.stroke();
  ctx.shadowBlur=0; ctx.lineWidth=1.5; ctx.strokeStyle='rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(x,y,rx*0.92,ry*0.82,0,0,Math.PI*2); ctx.stroke(); ctx.restore(); }
function _pdDrawUnder(){
  for(const pl of pdPeels) _pdDrawPeel(pl.x,pl.y,pl.rot,1);
  for(const q of pdFx){ const e=q.e;
    if(q.k==='portal'){ const op=Math.min(1,q.t/10)*(q.t>90?(100-q.t)/10:1), r=(e&&e.size||40)*1.15;
      _pdPortal(q.rx,q.ry,r,r*0.38,'255,60,40',q.t<60?op:Math.max(0,1-(q.t-60)/20)); }
    if(q.k==='pot' && e){ const u=q.t/q.T; ctx.save(); ctx.globalAlpha=0.12+0.3*u; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(e.x,e.y+e.size*0.8,e.size*(0.35+0.4*u),e.size*(0.12+0.12*u),0,0,Math.PI*2); ctx.fill(); ctx.restore(); }   // 🪴 bóng chậu to dần
    if(q.k==='piano' && e){ const u=q.t/q.T; ctx.save(); ctx.globalAlpha=0.15+0.4*u; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(e.x,e.y+e.size*0.8,e.size*(0.9+1.35*u),e.size*(0.3+0.38*u),0,0,Math.PI*2); ctx.fill(); ctx.restore(); } } }
function _pdSkeleton(w,h){ ctx.save(); ctx.strokeStyle='#f4f9ff'; ctx.fillStyle='#f4f9ff'; ctx.lineCap='round'; ctx.lineWidth=Math.max(2,w*0.045);
  const hy=-h*0.2, hr=h*0.17; ctx.beginPath(); ctx.arc(0,hy,hr,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#0b1630'; for(const sx of [-1,1]){ ctx.beginPath(); ctx.arc(sx*hr*0.4,hy-hr*0.05,hr*0.25,0,Math.PI*2); ctx.fill(); }
  ctx.fillRect(-hr*0.08,hy+hr*0.25,hr*0.16,hr*0.2); for(let k=-2;k<=2;k++) ctx.fillRect(k*hr*0.16-hr*0.03,hy+hr*0.62,hr*0.06,hr*0.3);   // mũi + răng
  ctx.beginPath(); ctx.moveTo(0,hy+hr); ctx.lineTo(0,h*0.25); ctx.stroke();
  for(let k=0;k<4;k++){ const y=hy+hr*1.25+k*h*0.07, rw=w*(0.24-k*0.025); ctx.beginPath(); ctx.ellipse(0,y,rw,h*0.035,0,Math.PI*0.05,Math.PI*0.95); ctx.stroke(); }   // xương sườn
  ctx.beginPath(); ctx.ellipse(0,h*0.27,w*0.14,h*0.05,0,0,Math.PI*2); ctx.stroke();   // chậu
  for(const sx of [-1,1]){ ctx.beginPath(); ctx.moveTo(sx*w*0.1,h*0.3); ctx.lineTo(sx*w*0.16,h*0.4); ctx.lineTo(sx*w*0.14,h*0.48); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx*w*0.12,hy+hr*1.3); ctx.lineTo(sx*w*0.3,hy+hr*1.9); ctx.lineTo(sx*w*0.34,h*0.15); ctx.stroke(); }
  ctx.restore(); }
const PD_TH_IMG={}; for(const [k,f] of [['stone','STONE'],['rock','ROCK'],['brick','BRICK'],['pan','PAN'],['slipper','SLIPPER'],['pot','POT']]){ const im=new Image(); im.src='assets/img/poordog/PD_TH_'+f+'.webp'; PD_TH_IMG[k]=im; }   // 🧱 ảnh PNG thật (pngimg.com) cho đồ ném vào gáy: sỏi / đá to / gạch / chảo / dép / chậu cây
function _pdDrawThing(kind,x,y,r,rot){ const _im=PD_TH_IMG[kind];
  if(_im && _im.naturalWidth){ const k=(kind==='stone'?1.2:2.2)*r/Math.max(_im.naturalWidth,_im.naturalHeight), w=_im.naturalWidth*k, h=_im.naturalHeight*k;   // cỡ bằng hình vẽ cũ
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot||0); ctx.drawImage(_im,-w/2,-h/2,w,h); ctx.restore(); return; }
  ctx.save(); ctx.translate(x,y); ctx.rotate(rot||0);
  if(kind==='stone'){ ctx.fillStyle='#8d8a86'; ctx.beginPath(); ctx.ellipse(0,0,r*0.55,r*0.42,0,0,Math.PI*2); ctx.fill(); ctx.fillStyle='rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(-r*0.18,-r*0.15,r*0.2,r*0.12,0,0,Math.PI*2); ctx.fill(); }
  else if(kind==='rock'){ ctx.fillStyle='#6d6964'; ctx.beginPath(); ctx.moveTo(-r,r*0.2); ctx.lineTo(-r*0.6,-r*0.7); ctx.lineTo(r*0.4,-r*0.8); ctx.lineTo(r,0); ctx.lineTo(r*0.5,r*0.75); ctx.lineTo(-r*0.5,r*0.7); ctx.closePath(); ctx.fill(); ctx.fillStyle='rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(-r*0.6,-r*0.7); ctx.lineTo(r*0.4,-r*0.8); ctx.lineTo(0,-r*0.2); ctx.closePath(); ctx.fill(); }
  else if(kind==='brick'){ ctx.fillStyle='#b5482f'; ctx.fillRect(-r,-r*0.45,r*2,r*0.9); ctx.strokeStyle='#7a2a18'; ctx.lineWidth=2; ctx.strokeRect(-r,-r*0.45,r*2,r*0.9); ctx.fillStyle='rgba(0,0,0,0.25)'; for(const hx of [-0.5,0,0.5]){ ctx.beginPath(); ctx.arc(hx*r,0,r*0.13,0,Math.PI*2); ctx.fill(); } }
  else if(kind==='pan'){ ctx.fillStyle='#2b2b2e'; ctx.fillRect(r*0.6,-r*0.12,r*1.1,r*0.24); ctx.beginPath(); ctx.arc(0,0,r*0.8,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#4a4a50'; ctx.beginPath(); ctx.arc(0,0,r*0.6,0,Math.PI*2); ctx.fill(); }
  else if(kind==='slipper'){ ctx.fillStyle='#e8e2d0'; ctx.beginPath(); ctx.ellipse(0,0,r*1.05,r*0.42,0,0,Math.PI*2); ctx.fill(); ctx.fillStyle='rgba(0,0,0,0.18)'; for(let k=-3;k<=3;k++) for(const yy of [-1,0,1]){ ctx.beginPath(); ctx.arc(k*r*0.26,yy*r*0.18,r*0.06,0,Math.PI*2); ctx.fill(); } ctx.fillStyle='#e8e2d0'; ctx.fillRect(-r*0.15,-r*0.5,r*0.3,r*0.2); }
  else if(kind==='pot'){ ctx.fillStyle='#c26a3d'; ctx.beginPath(); ctx.moveTo(-r*0.6,-r*0.3); ctx.lineTo(r*0.6,-r*0.3); ctx.lineTo(r*0.42,r*0.6); ctx.lineTo(-r*0.42,r*0.6); ctx.closePath(); ctx.fill(); ctx.fillRect(-r*0.7,-r*0.45,r*1.4,r*0.2); ctx.fillStyle='#4caf50'; for(const a of [-0.6,0,0.6]){ ctx.save(); ctx.translate(0,-r*0.45); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0,-r*0.4,r*0.12,r*0.4,0,0,Math.PI*2); ctx.fill(); ctx.restore(); } }
  ctx.restore(); }
function _pdDrawOver(){
  for(const q of pdFx){ const e=q.e;
    if(q.k==='banana' && PD_BANANA_IMG.naturalWidth){ const h=74, w=h*PD_BANANA_IMG.naturalWidth/PD_BANANA_IMG.naturalHeight;
      ctx.save(); ctx.translate(q.x,q.y); ctx.globalAlpha=0.25; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(0,4,w*0.45,6,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
      ctx.rotate(q.dir*0.28); if(q.dir>0) ctx.scale(-1,1); ctx.drawImage(PD_BANANA_IMG,-w/2,-h,w,h); ctx.restore();
      ctx.save(); ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=2; for(let k=0;k<3;k++){ const yy=q.y-12-k*16; ctx.beginPath(); ctx.moveTo(q.x-q.dir*(w*0.4),yy); ctx.lineTo(q.x-q.dir*(w*0.4+30+k*10),yy); ctx.stroke(); } ctx.restore(); }   // vệt lướt
    else if(q.k==='peelfly'){ const u=q.t/q.T; _pdDrawPeel(q.x0+(q.x1-q.x0)*u, q.y0+(q.y1-q.y0)*u-Math.sin(u*Math.PI)*70, q.rot+u*8, 1); }
    else if(q.k==='truck' && WG_ITEM_TRUCK_IMG.naturalWidth){ const h=240, w=h*WG_ITEM_TRUCK_IMG.naturalWidth/WG_ITEM_TRUCK_IMG.naturalHeight, by=Math.sin(q.t*0.9)*3;
      ctx.save(); ctx.translate(q.x,q.lane+h*0.35+by);   /* (bỏ bóng đen dưới xe theo yêu cầu 29/10) */
      if(q.dir>0) ctx.scale(-1,1); ctx.drawImage(WG_ITEM_TRUCK_IMG,-w/2,-h,w,h); ctx.restore();
      ctx.save(); ctx.fillStyle='rgba(180,170,150,0.35)'; for(let k=0;k<4;k++){ const ph=((q.t*0.08+k*0.25)%1); ctx.globalAlpha=0.4*(1-ph); ctx.beginPath(); ctx.arc(q.x-q.dir*(w*0.45+ph*90),q.lane+h*0.3,10+ph*22,0,Math.PI*2); ctx.fill(); } ctx.restore(); }   // bụi đường
    else if(q.k==='bolt' && e){ const a=1-q.t/22; let x=e.x+(Math.random()-0.5)*0, y=-20; const P=[[x,y]]; const ty=e.y-e.size*0.4;
      for(let k=1;k<=9;k++){ y=-20+(ty+20)*k/9; x=e.x+(k<9?(Math.sin(q.seed+k*2.7)*30*(1-k/9)+(Math.random()-0.5)*16):0); P.push([x,y]); }
      ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineJoin='round';
      for(const [lw,c] of [[16,`rgba(130,170,255,${0.3*a})`],[6,`rgba(200,220,255,${0.8*a})`],[2.5,`rgba(255,255,255,${a})`]]){ ctx.lineWidth=lw; ctx.strokeStyle=c; ctx.beginPath(); P.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.stroke(); }
      if(q.t<5){ ctx.fillStyle=`rgba(220,230,255,${0.35*(1-q.t/5)})`; ctx.fillRect(0,0,W,H); } ctx.restore(); }
    else if(q.k==='piano' && e && PD_PIANO_IMG.naturalWidth){ const u=q.t/q.T, h=e.size*3.45, w=h*PD_PIANO_IMG.naturalWidth/PD_PIANO_IMG.naturalHeight, y=-h+(e.y-e.size*0.2+h*0.1)*u*u;
      ctx.save(); ctx.translate(e.x,y); ctx.rotate(Math.sin(q.t*0.3)*0.08); ctx.drawImage(PD_PIANO_IMG,-w/2,-h,w,h); ctx.restore(); }
    else if(q.k==='pianobreak' && PD_PIANO_IMG.naturalWidth){ const u=q.t/q.T, h=q.h||58*3.45, w=h*PD_PIANO_IMG.naturalWidth/PD_PIANO_IMG.naturalHeight;
      ctx.save(); ctx.globalAlpha=1-u; ctx.translate(q.x,q.y+h*0.1+u*20); ctx.rotate((q.rot||0)+u*0.5); ctx.scale(1+u*0.15,1-u*0.35); ctx.drawImage(PD_PIANO_IMG,-w/2,-h,w,h); ctx.restore();
      ctx.save(); for(let k=0;k<12;k++){ const a=-Math.PI*(0.1+0.8*((k*37)%12)/12), d=u*(50+((k*53)%40)); ctx.globalAlpha=1-u; ctx.fillStyle=k%3?'#f4f4f4':'#111'; ctx.save(); ctx.translate(q.x+Math.cos(a)*d,q.y+Math.sin(a)*d+u*u*60); ctx.rotate(u*6+k); ctx.fillRect(-3,-8,6,16); ctx.restore(); } ctx.restore(); }   // phím đàn văng tung toé
    else if(q.k==='pot' && e && PD_TH_IMG.pot.naturalWidth){ const im=PD_TH_IMG.pot, u=q.t/q.T, h=e.size*1.25, w=h*im.naturalWidth/im.naturalHeight, yh=e.y-e.size*0.95, y=-h+(yh+h)*u*u;   // rơi nhanh dần tới đỉnh đầu
      ctx.save(); ctx.translate(e.x,y); ctx.rotate(Math.sin(q.t*0.35)*0.12); ctx.drawImage(im,-w/2,-h,w,h); ctx.restore(); }
    else if(q.k==='potbreak' && PD_TH_IMG.pot.naturalWidth){ const im=PD_TH_IMG.pot, u=q.t/q.T, h=q.sz, w=h*im.naturalWidth/im.naturalHeight, iw=im.naturalWidth, ih=im.naturalHeight;   // 💥 vỡ tan: 3×3 mảnh cắt từ ảnh chậu văng ra, rơi xuống, mờ dần
      ctx.save(); ctx.globalAlpha=Math.max(0,1-u*u); for(let k=0;k<9;k++){ const cx=k%3, cy=(k/3)|0, a=-Math.PI/2+(cx-1)*0.9+((k*37)%7-3)*0.08, sp=2.2+((k*53)%5)*0.6, t=q.t;
        const px=q.x+(cx-1)*w/3+Math.cos(a)*sp*t, py=q.y-h*0.5+(cy-1)*h/3+Math.sin(a)*sp*t+0.22*t*t;
        ctx.save(); ctx.translate(px,py); ctx.rotate(((k%2)?1:-1)*t*(0.1+0.03*k)); ctx.drawImage(im,cx*iw/3,cy*ih/3,iw/3,ih/3,-w/6,-h/6,w/3,h/3); ctx.restore(); }
      ctx.restore(); }
    else if(q.k==='portal'){ const op=q.t<36?0:Math.min(1,(q.t-36)/8)*(q.t>90?(100-q.t)/10:1), r=(e&&e.size||40)*1.15; _pdPortal(q.bx,q.by,r,r*0.38,'60,160,255',op); }
    else if(q.k==='throw' && e){ const u=q.t/q.T, x=q.x0+(q.tx-q.x0)*u, y=q.y0+(q.ty-q.y0)*u-Math.sin(u*Math.PI)*80; _pdDrawThing(q.kind,x,y,q.big?16:9,q.t*0.4); }
    else if(q.k==='bounce'){ ctx.save(); ctx.globalAlpha=Math.min(1,(q.T-q.t)/10); _pdDrawThing(q.kind,q.x,q.y,q.kind==='stone'?9:16,q.t*0.3); ctx.restore();
      if(q.t<22){ ctx.save(); ctx.fillStyle='#ffe066'; for(let k=0;k<3;k++){ const a=q.t*0.25+k*2.1; ctx.font='14px serif'; ctx.fillText('★',q.x+Math.cos(a)*18-6,q.y-14+Math.sin(a)*6); } ctx.restore(); } } }   // sao xoay trên đầu
  // ⚡ lòi xương: nháy giữa bóng tối xanh có bộ xương trắng và thân thường viền điện
  for(const F of fighters){ const Z=F._pdZap; if(!Z || F.dead || tick-Z.t0>=Z.dur) continue; const L=F._lastSprite; if(!L || !L.img) continue;
    const x=F.x, y=F.y, on=Math.floor((tick-Z.t0)/4)%2===0;
    ctx.save(); ctx.translate(x,y); if(L.fl||L.flip) ctx.scale(-1,1);
    if(on){ ctx.filter='brightness(0.15) sepia(1) hue-rotate(180deg) saturate(4)'; ctx.drawImage(L.img,L.sx,L.sy,L.sw,L.sh,-L.dw/2,-L.dh/2,L.dw,L.dh); ctx.filter='none'; _pdSkeleton(L.dw,L.dh); }
    else { ctx.globalCompositeOperation='lighter'; ctx.strokeStyle='rgba(170,210,255,0.9)'; ctx.lineWidth=2; for(let k=0;k<4;k++){ ctx.beginPath(); let a=Math.random()*Math.PI*2, r=L.dw*0.45; ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r); for(let s=0;s<4;s++){ a+=(Math.random()-0.5)*0.9; r=L.dw*(0.35+Math.random()*0.25); ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r); } ctx.stroke(); } }
    ctx.restore(); }
  // 🪷 BẢNG CÔNG ĐỨC (karma âm) trên đầu kẻ đã đánh Poor Dog
  for(const F of fighters){ const K=F._pdKarma||0; if(F.dead || K<=0) continue;
    const jit=tick-(F._pdKarmaT||-99)<10?(Math.random()-0.5)*3:0, x=F.x+jit, y=_footY2(F)+10, w=146, h=24;
    ctx.save(); ctx.translate(x,y);
    const gr=ctx.createLinearGradient(0,-h/2,0,h/2); gr.addColorStop(0,'#6b4220'); gr.addColorStop(1,'#3a2210');
    ctx.fillStyle=gr; ctx.strokeStyle='#e6c25a'; ctx.lineWidth=2; ctx.beginPath(); ctx.roundRect(-w/2,-h/2,w,h,6); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#e6c25a'; for(const sx of [-1,1]){ ctx.beginPath(); ctx.arc(sx*(w/2-6),0,2.2,0,Math.PI*2); ctx.fill(); }   // đinh gỗ
    ctx.textBaseline='middle'; ctx.font='bold 8px "Press Start 2P",monospace'; ctx.textAlign='left'; ctx.fillStyle='#f3d98a'; ctx.fillText('🪷 KARMA',-w/2+10,1);
    ctx.textAlign='right'; ctx.font='bold 11px "Press Start 2P",monospace'; ctx.lineWidth=3; ctx.strokeStyle='#1a0b05'; ctx.strokeText('-'+K,w/2-10,1); ctx.fillStyle='#ff5b4f'; ctx.fillText('-'+K,w/2-10,1);
    ctx.restore(); }
  for(const p of pdTexts){ const F=p.F; if(!F || F.dead) continue; const u=p.t/60;   // "-63 karma" bay lên từ bảng
    ctx.save(); ctx.globalAlpha=Math.min(1,(1-u)*2); ctx.textAlign='center'; ctx.font='bold 12px "Press Start 2P",monospace'; ctx.lineWidth=3; ctx.strokeStyle='#1a0b05';
    const tx=F.x+p.ox, ty=_footY2(F)+30+u*20; ctx.strokeText('-'+p.n+' karma',tx,ty); ctx.fillStyle='#d58cff'; ctx.fillText('-'+p.n+' karma',tx,ty); ctx.restore(); }
  _pdDrawLeaves();
}
// 🍂 gió thổi lá thu bay ngang sân
function _pdDrawLeaves(){ if(!fighters.some(f=>f.type==='poordog' && !f.dead)) return; const t=tick/60;
  ctx.save(); const C=['#d9822b','#c4501f','#e8b23a','#8f4a1c','#b8611f'];
  for(let i=0;i<26;i++){ const sp=40+hash01(i,1)*60, x=((hash01(i,2)*(W+120)+t*sp)%(W+120))-60, y=((hash01(i,3)*(H+80)+t*(18+hash01(i,4)*22))%(H+80))-40+Math.sin(t*1.7+i)*14, s=5+hash01(i,5)*5, fl=Math.cos(t*(2+hash01(i,6)*3)+i);
    ctx.save(); ctx.translate(x,y); ctx.rotate(t*(1+hash01(i,7))+i); ctx.scale(fl,1); ctx.globalAlpha=0.85; ctx.fillStyle=C[i%C.length];
    ctx.beginPath(); ctx.moveTo(-s,0); ctx.quadraticCurveTo(0,-s*0.7,s,0); ctx.quadraticCurveTo(0,s*0.7,-s,0); ctx.fill(); ctx.strokeStyle='rgba(80,30,10,0.6)'; ctx.lineWidth=0.8; ctx.beginPath(); ctx.moveTo(-s,0); ctx.lineTo(s*1.25,0); ctx.stroke(); ctx.restore(); }
  ctx.strokeStyle='rgba(255,255,255,0.22)'; ctx.lineWidth=1.4; ctx.lineCap='round';   // vệt gió
  for(let i=0;i<5;i++){ const ph=(t*0.5+hash01(i,9))%1, x=-80+ph*(W+160), y=H*(0.15+0.7*hash01(i,10)), L=50+hash01(i,11)*40; ctx.globalAlpha=Math.sin(ph*Math.PI)*0.8;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+L*0.5,y-6,x+L,y); ctx.stroke(); }
  ctx.restore(); }
function hash01(a,b){ const v=Math.sin(a*127.1+b*311.7)*43758.5453; return v-Math.floor(v); }
