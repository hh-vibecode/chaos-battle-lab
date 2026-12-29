// ==================== 😈 EVIL GARY ====================
// • BÓNG MA HẮC ÁM: có Evil Gary trong trận thì thỉnh thoảng 1 luồng khói linh hồn (đúng khói cảnh "Gary bị nhập") lướt
//   ngang sân từ mép này sang mép kia; địch bị va trúng ăn EG_WISP_DMG (mỗi luồng trúng 1 con 1 lần).
// • Mỗi 5s THẬT: con QUỶ đã nhập vào nó hiện lên SAU LƯNG 1s (thân mờ, mắt đỏ rực dần) rồi biến mất → để lại 4/6/8/10…
//   LINH HỒN (66 máu, vật triệu hồi đầy đủ). Linh hồn bò về địch gần nhất; bám được thì gây 30 + 1 STACK ĐỘC rồi tan.
// • Độc: mỗi stack 10 máu/giây THẬT, tồn tại tới hết trận, cộng dồn không giới hạn.
const EG_WISP_DMG=50, EG_SUMMON_S=5, EG_DEMON_S=1, EG_SOUL_HP=66, EG_SOUL_DMG=30, EG_PSN_DPS=10;
// pha HẤP THU: mỗi 1s 1 linh hồn khói bay từ góc NGOÀI sân xa Evil Gary nhất vào người nó; 5 linh hồn = 5 cánh sao → quỷ hiện (1.2s) → mở cõi linh hồn
const EG_DEMON_FRAME=7, EG_DEMON_RISE=[5,6,7];   // 😈 dạng quỷ hoàn chỉnh (đứng thẳng, dang rộng cánh) · chuỗi bung cánh: đứng choàng áo → cánh đang mở → dang hết
const EG_ABSORB_S=1, EG_STAR_N=5, EG_AWAKEN_S=1.2, EG_REALM_FADE_S=0.8, EG_WISP_SPD=7.5;
let evilSouls=[], egWisps=[];
const EG_SOUL_IMG=new Image(); EG_SOUL_IMG.src='assets/img/evilgary/EG_SOUL_IMG.webp';   // 👻 linh hồn (ma đói bò bằng tay) — user gửi, đã tách nền caro
const EG_SOUL_TORSO=new Image(); EG_SOUL_TORSO.src='assets/img/evilgary/EG_SOUL_TORSO.webp';   // 👻 lớp THÂN (đầu+vai+ngực+bắp tay + dải 7px của tay sát chỗ nối) — đứng yên, lấp khe khi tay xoay
const EG_SOUL_PIV={L:[0.10,0.50], R:[0.893,0.581]};   // khớp nối tay↔thân (đo từ đường ranh tách)
const EG_SOUL_LARM=new Image(); EG_SOUL_LARM.src='assets/img/evilgary/EG_SOUL_LARM.webp';   // 👻 lớp TAY TRÁI (tách theo hình: loang từ giữa bàn tay trái)
const EG_SOUL_RARM=new Image(); EG_SOUL_RARM.src='assets/img/evilgary/EG_SOUL_RARM.webp';   // 👻 lớp TAY PHẢI
// 🧟 vẽ linh hồn BÒ BẰNG TAY: cắt ảnh 3 mảnh — đầu+vai đứng yên, TAY TRÁI / TAY PHẢI xoay quanh vai LUÂN PHIÊN
//    (tay này với ra thì tay kia kéo về), thân nghiêng theo tay đang chống + nhún theo nhịp kéo. ph = pha bò.
function _egDrawSoulSprite(x,y,h,rot,ph,al,emerge){
  const im=EG_SOUL_IMG; if(!(im.complete&&im.naturalWidth)) return false;
  const iw=im.naturalWidth, ih=im.naturalHeight, w=h*iw/ih, CUT=0.40, ARM0=0.33;
  const aL=0.21*Math.sin(ph), aR=0.3*Math.sin(ph+0.9);   // tay trái ±12° (chạm thân 2 chỗ), tay phải ±17°              // ±17°, 2 tay lệch pha → lúc nào cũng có tay đang với/kéo
  ctx.save(); ctx.globalAlpha*=al; ctx.translate(x,y); ctx.rotate(rot); ctx.translate(w*0.03*Math.sin(ph),0);   // XOAY theo hướng bò (tay = phía trước) + thân dịch nhẹ về phía tay đang với
  const pull=Math.max(0,Math.sin(ph*2));
  ctx.rotate(0.06*Math.sin(ph)); ctx.translate(0,h*0.05*pull); const sq=1-0.08*pull; ctx.scale(1/Math.sqrt(sq),sq);   // RẠP thân xuống theo mỗi cú kéo
  if(emerge<1){ ctx.beginPath(); ctx.rect(-w,-h,w*2,h*1.0); ctx.clip(); ctx.translate(0,h*0.55*(1-emerge)); }   // trồi lên từ mặt sàn
  const top=-h*0.55;
  // tay: cắt từ ARM0 (cao hơn mép cắt đầu) để CHỒNG dưới mảnh đầu → không hở khe khi xoay; xoay quanh VAI.
  //   2 lớp tay TÁCH THEO HÌNH (loang từ giữa mỗi bàn tay dọc theo thân) → mỗi ngón đi đúng theo bàn tay của nó.
  const arm=(L,pv,a)=>{ if(!(L.complete&&L.naturalWidth)) return; ctx.save(); const pX=-w/2+w*pv[0], pY=top+h*pv[1]; ctx.translate(pX,pY); ctx.rotate(a); ctx.translate(-pX,-pY);
    ctx.drawImage(L,-w/2,top,w,h); ctx.restore(); };
  ctx.fillStyle='#111'; ctx.beginPath(); ctx.ellipse(-w/2+w*0.40,top+h*0.51,w*0.11,h*0.04,0,0,Math.PI*2); ctx.fill();   // lót tối dưới chỗ ngực chạm cẳng tay trái (khe hở lúc xoay chỉ lộ màu tối)
  arm(EG_SOUL_LARM,EG_SOUL_PIV.L,aL);   // cẳng + bàn tay trái, xoay quanh KHỚP nối với thân
  arm(EG_SOUL_RARM,EG_SOUL_PIV.R,aR);   // cẳng + bàn tay phải
  if(EG_SOUL_TORSO.complete&&EG_SOUL_TORSO.naturalWidth) ctx.drawImage(EG_SOUL_TORSO,-w/2,top,w,h);   // thân đứng yên, vẽ SAU CÙNG che mối nối
  ctx.restore(); return true;
}
const _egTps=()=>60*GAME_SPEED*TIME_SCALE;
function _egFoes(team){ const out=[]; for(const arr of _hpSummonArrays()) for(const u of arr) if(u && !u.dead && u.hp>0 && u.team!==team) out.push(u);
  for(const o of fighters) if(!o.dead && o.team!==team) out.push(o); return out; }
// mỗi tick, MỌI fighter: độc vĩnh viễn; riêng Evil Gary: gọi quỷ + linh hồn
function _egTick(f){
  if((f._egPsn||0)>0 && !f.dead){ f._egPsnT=(f._egPsnT||0)+1;
    if(f._egPsnT>=Math.round(_egTps())){ f._egPsnT=0; f.takeDamage(EG_PSN_DPS*f._egPsn, f._egPsnSrc||null, false, true, '☠️', null, true);
      const _n4=getLibVfxImg('nec 4'); if(_n4) playVFX(_n4, f.x, f.y, 0, f.size*2.6, false, {durFrames:58, follow:f}); else spawnPoisonParticles(f.x,f.y,2); } }   // ☠️ VFX dính độc chung (nec 4) như mọi nguồn độc khác
  if(f.type!=='evilgary' || f.dead) return;
  if((f._introLock||0)>0) return;
  if(_arIsChick(f) || _arIsStone(f)) return;   // 🐔🗿 thành gà/tượng: không thả linh hồn
  if(f._egQueue && f._egQueue.length){   // thả linh hồn đang chờ ở các góc
    for(const q of f._egQueue) q.delay--;
    while(f._egQueue.length && f._egQueue[0].delay<=0){ const q=f._egQueue.shift(), sz=Math.max(18,f.size*0.55), m=sz*1.6;
      const cx=(q.corner%2?W-m:m)+(Math.random()-0.5)*sz, cy=(q.corner<2?m:H-m)+(Math.random()-0.5)*sz;
      evilSouls.push({ team:f.team, owner:f, x:cx, y:cy, hp:EG_SOUL_HP, maxHp:EG_SOUL_HP, size:sz, vx:0, vy:0, flash:0, dead:false,
        seed:Math.random()*9, born:0, emergeT:Math.round(0.3*_egTps()),
        takeDamage(dmg,attacker,isHuh,isBurn,dotIcon,hitFx){ _summonTakeDamage(this, dmg, attacker, isHuh, isBurn, dotIcon, hitFx); } });
      spawnParticles(cx,cy+sz*0.6,'#1a1a1a',8,false,true); } }
  if(!f._egPhase) f._egPhase='absorb';
  if(f._egPhase==='absorb') return;                                    // 🌑 pha HẤP THU: chỉ hút linh hồn khói (xem _egWorldTick), chưa gọi gì
  if(f._egPhase==='awaken') return;                                   // ⭐ đủ 5 cánh sao: cả trận đứng hình, cảnh quỷ thức tỉnh chạy ở _egAwakenTick (tầng loop)
  f._egRealmT=(f._egRealmT||0)+1;
  f._egCD=(f._egCD===undefined?Math.round(EG_SUMMON_S*_egTps()):f._egCD)-1;
  if(f._egCD<=0){ f._egCD=Math.round(EG_SUMMON_S*_egTps()); _egSpawnWave(f); }   // mỗi 5s 1 đợt linh hồn — KHÔNG hiện quỷ sau lưng nữa
}
// gọi 1 đợt linh hồn bò: trồi lên LẦN LƯỢT ở 4 GÓC sân, 4/6/8/10… con (góc nào trước là ngẫu nhiên)
// 😈 CẢNH THỨC TỈNH (chạy theo thời gian THẬT ở tầng loop, vì cả trận đang đứng hình):
//    0 → 1.5s: đứng hình, quỷ hiện ra sau lưng BUNG CÁNH (khung 5 đứng choàng áo → 6 cánh đang mở → 7 dang hết cánh);
//    1.5 → 2s: hết đứng hình, CÕI LINH HỒN lan ra theo vòng tròn từ chỗ Gary đứng phủ kín sân, quỷ mờ dần. Tổng 2s.
const EG_AWAKE_MS=1500, EG_SPREAD_MS=500, EG_AWAKE_Z=1.3;   // EG_AWAKE_Z: zoom nhẹ vào Gary lúc đứng hình (bằng mức zoom lúc Doorbell Chud hét)
let egAwaken=null;
function _egAwakenTick(){
  if(!egAwaken) return; const c=egAwaken, f=c.f, ms=performance.now()-c.t0;
  if(!f || f.dead){ egAwaken=null; return; }
  if(ms<EG_AWAKE_MS){ battleFreezeTimer=Math.max(battleFreezeTimer,2); return; }
  if(!c.opened){ c.opened=true; battleFreezeTimer=0; f._egPhase='realm'; f._egRealmT0=performance.now(); f._egRealmT=0; _egSpawnWave(f); f._egCD=Math.round(EG_SUMMON_S*_egTps()); addShake(6,10); }
  if(ms>=EG_AWAKE_MS+EG_SPREAD_MS) egAwaken=null;
}
function _egSpawnWave(f){
  const n=4+2*(f._egWave||0); f._egWave=(f._egWave||0)+1;
  const order=[0,1,2,3].sort(()=>Math.random()-0.5), gap=Math.round(0.15*_egTps());
  f._egQueue=(f._egQueue||[]).concat(Array.from({length:n},(_,i)=>({corner:order[i%4], delay:i*gap})));
}
// ⭐ hút xong 1 linh hồn khói → vẽ thêm 1 cánh ngôi sao ác quỷ trên đầu; đủ 5 cánh → quỷ hiện sau lưng
function _egAbsorb(f){
  if(f._egPhase!=='absorb') return;
  f._egStar=Math.min(EG_STAR_N,(f._egStar||0)+1); (f._egArmT||(f._egArmT=[]))[f._egStar-1]=0;
  spawnParticles(f.x,f.y,'#120012',10,false,true); f.flash=Math.max(f.flash||0,8);
  if(f._egStar>=EG_STAR_N){ f._egPhase='awaken'; egAwaken={f, t0:performance.now()}; playPrioritySample('eg_necro',1.0,1,1.6); addShake(8,14); }   // 🔊 bus ưu tiên: mọi tiếng khác (kể cả nhạc nền) lặn xuống suốt lúc đứng hình → nghe rõ   // 😈 đứng hình 1.5s: quỷ hiện ra bung cánh + necromancy
}
// mỗi tick (thế giới): bóng ma lướt qua + linh hồn bò
function _egWorldTick(){
  const eg=fighters.find(f=>f.type==='evilgary' && !f.dead && !f._egExit);
  if(eg && eg._egPhase==='absorb' && (eg._introLock||0)<=0){   // 🌑 pha HẤP THU: mỗi 1s 1 linh hồn khói từ góc ngoài sân xa nó nhất → bay thẳng vào người nó
    eg._egAbsCD=(eg._egAbsCD||0)-1;
    if(eg._egAbsCD<=0){ eg._egAbsCD=Math.round(EG_ABSORB_S*_egTps()); const m=60;
      let best=null, bd=-1; for(const [cx,cy] of [[-m,-m],[W+m,-m],[-m,H+m],[W+m,H+m]]){ const d=Math.hypot(cx-eg.x,cy-eg.y); if(d>bd){bd=d;best=[cx,cy];} }
      egWisps.push({ team:eg.team, owner:eg, home:true, x:best[0], y:best[1], t:0, seed:Math.random()*9, hit:new Set(), trail:[] }); } }
  if(eg && eg._egPhase==='realm'){ _egWorldTick._cd=(_egWorldTick._cd||0)-1;   // 👻 đã mở cõi linh hồn: linh hồn khói lướt NGẪU NHIÊN ngang sân như cũ
    if(_egWorldTick._cd<=0 && egWisps.length<3){
      _egWorldTick._cd=Math.round((0.8+Math.random()*0.9)*_egTps());
      const side=Math.floor(Math.random()*4), m=40, rnd=v=>m+Math.random()*(v-2*m);
      const P=[[[-m,rnd(H)],[W+m,rnd(H)]],[[W+m,rnd(H)],[-m,rnd(H)]],[[rnd(W),-m],[rnd(W),H+m]],[[rnd(W),H+m],[rnd(W),-m]]][side];
      egWisps.push({ team:eg.team, owner:eg, x0:P[0][0], y0:P[0][1], x1:P[1][0], y1:P[1][1], t:0, T:Math.round((1.6+Math.random()*0.8)*_egTps()), seed:Math.random()*9, hit:new Set(), trail:[] });
    } }
  _egBgmTick();
  for(let i=egWisps.length-1;i>=0;i--){ const w=egWisps[i]; w.t++;
    if(w.home){   // bay vào người Evil Gary (lượn nhẹ), chạm người là bị hút
      const o=w.owner; if(!o || o.dead){ egWisps.splice(i,1); continue; }
      const dx=o.x-w.x, dy=o.y-w.y, d=Math.hypot(dx,dy)||1;
      if(d < o.size*0.6){ egWisps.splice(i,1); _egAbsorb(o); continue; }
      const nx=-dy/d, ny=dx/d, wob=Math.sin(w.t*0.12+w.seed)*2.2, sp=Math.min(EG_WISP_SPD,d);
      w.x+=dx/d*sp+nx*wob; w.y+=dy/d*sp+ny*wob; w.dir=Math.atan2(dy,dx);
    } else {
      const q=w.t/w.T; if(q>=1){ egWisps.splice(i,1); continue; }
      const dx=w.x1-w.x0, dy=w.y1-w.y0, L=Math.hypot(dx,dy)||1, nx=-dy/L, ny=dx/L, wob=Math.sin(q*Math.PI*3+w.seed)*36;
      w.x=w.x0+dx*q+nx*wob; w.y=w.y0+dy*q+ny*wob; w.dir=Math.atan2(dy,dx); }
    if(w.t%2===0){ w.trail.push([w.x,w.y]); if(w.trail.length>24) w.trail.shift(); }   // vệt dài gấp đôi
    const r=(w.owner&&w.owner.size||44)*EG_GHOST_R*1.15;                               // va chạm theo đúng cỡ đầu con ma
    for(const u of _egFoes(w.team)){ if(w.hit.has(u)) continue; if(Math.hypot(u.x-w.x,u.y-w.y)<r+(u.size||20)){ w.hit.add(u); u.takeDamage(EG_WISP_DMG, w.owner); } }
  }
  for(let i=evilSouls.length-1;i>=0;i--){ const sl=evilSouls[i];
    if(sl.dead || sl.hp<=0){ spawnParticles(sl.x,sl.y,'#3d0833',8,false,true); evilSouls.splice(i,1); continue; }
    sl.born++; sl.flash=Math.max(0,sl.flash-1); sl.stun=Math.max(0,(sl.stun||0)-1);
    const tgt=_findClosestEnemy(sl.team, sl.x, sl.y); if(!tgt || sl.stun>0) continue;
    const dx=tgt.x-sl.x, dy=tgt.y-sl.y, d=Math.hypot(dx,dy)||1;
    if(d < sl.size+(tgt.size||20)*0.85){   // BÁM → 30 dame + 1 stack độc vĩnh viễn, rồi tan
      tgt.takeDamage(EG_SOUL_DMG, sl.owner||{team:sl.team,x:sl.x,y:sl.y});
      if(fighters.includes(tgt)){ tgt._egPsn=(tgt._egPsn||0)+1; tgt._egPsnSrc=sl.owner; }
      spawnPoisonParticles(tgt.x,tgt.y,6); sl.dead=true; evilSouls.splice(i,1); continue; }
    if(sl.born<sl.emergeT) continue;                                   // đang trồi lên khỏi sàn
    sl.ph=(sl.ph||sl.seed)+0.11;                                       // ~1.25 vòng tay/giây (mỗi vòng 2 cú kéo)
    // 🧟 LẾT: mỗi cú tay kéo thì thân GIẬT tới 1 đoạn rồi gần như khựng lại (trung bình vẫn = 50% tốc meme)
    const pull=Math.pow(Math.max(0,Math.sin(sl.ph*2)),1.5);
    const sp=0.5*5*MOVE_MULT*_soloMoveMul()*(0.08+pull/0.278*0.92);
    sl.x+=dx/d*sp; sl.y+=dy/d*sp;
    { const want=Math.atan2(dy,dx)-Math.PI/2; let df=want-(sl.ang??want); while(df>Math.PI) df-=Math.PI*2; while(df<-Math.PI) df+=Math.PI*2; sl.ang=(sl.ang??want)+df*0.15; }   // quay đầu mượt theo hướng bò
    if(sl.born%3===0 && sl.born>sl.emergeT+6){ (sl.trail||(sl.trail=[])).push({x:sl.x-dx/d*sl.size*0.5, y:sl.y-dy/d*sl.size*0.5, t:tick}); if(sl.trail.length>26) sl.trail.shift(); }   // vệt bóng đêm lết phía sau
    if(pull>0.9 && Math.random()<0.25) spawnParticles(sl.x-dx/d*sl.size*0.6, sl.y+sl.size*0.7, '#8d8d8d', 1, false, false);   // bụi chỗ thân lết
    sl.x=Math.max(sl.size,Math.min(W-sl.size,sl.x)); sl.y=Math.max(sl.size,Math.min(H-sl.size,sl.y)); sl.dirX=Math.sign(dx)||1;
  }
}
// 👻 CÕI LINH HỒN: có Evil Gary trong trận thì sàn nhuộm xanh lam sẫm lạnh (multiply), tối dần 4 góc, vài dải sương xanh ngọc
//    trôi chậm ngang sàn, đốm hồn xanh nhỏ lơ lửng bay lên nhấp nháy. Chỉ trong sàn, vẽ DƯỚI mọi thứ.
function _egRealmDraw(){
  const _rf=fighters.find(f=>f.type==='evilgary' && f._egPhase==='realm'); if(!_rf) return;   // 🌑 đầu trận sàn THƯỜNG — chỉ mở cõi linh hồn sau khi đủ 5 cánh sao
  const t=tick, _sp=Math.min(1,(performance.now()-(_rf._egRealmT0||0))/EG_SPREAD_MS);
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip();
  if(_sp<1){ const cx=_rf.x, cy=_rf.y, R=Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy))*(1-Math.pow(1-_sp,2));   // 🌑 LAN RA theo vòng tròn từ chỗ Gary đứng
    ctx.beginPath(); ctx.arc(cx,cy,Math.max(1,R),0,Math.PI*2); ctx.clip(); }
  ctx.globalCompositeOperation='multiply'; ctx.fillStyle='#57789a'; ctx.fillRect(0,0,W,H);           // nhuộm xanh lạnh, tối (sáng hơn 15% để linh hồn đen không chìm)
  ctx.globalCompositeOperation='source-over';
  const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.22,W/2,H/2,Math.hypot(W,H)*0.6);
  vg.addColorStop(0,'rgba(4,12,22,0)'); vg.addColorStop(1,'rgba(4,10,20,0.6)'); ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);   // tối dần 4 góc
  ctx.globalCompositeOperation='screen';                                                               // sương ma trôi chậm
  for(let i=0;i<7;i++){ const x=(((i*0.37+t*0.0005*(1+i%3))%1.4)-0.2)*W, y=(0.1+0.13*i)*H+Math.sin(t*0.01+i)*H*0.03;
    _gpPuff(i,'#3c8c98',x,y,W*0.24,i+t*0.001,0.2,0.45); }
  ctx.globalCompositeOperation='lighter';                                                              // đốm hồn bay lên
  for(let i=0;i<28;i++){ const ph=((t*0.003*(0.6+_gpH(i)))+_gpH(i+9))%1, x=_gpH(i+3)*W+Math.sin(t*0.02+i)*10, y=H*(1.02-ph*1.04);
    const a=Math.sin(ph*Math.PI)*(0.55+0.45*Math.sin(t*0.09+i*2.3));
    ctx.globalAlpha=a*0.25; ctx.fillStyle='#6fe8d6'; ctx.beginPath(); ctx.arc(x,y,5,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=a*0.9;  ctx.fillStyle='#d6fff6'; ctx.beginPath(); ctx.arc(x,y,1.6,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
}
// 🌑 vệt bóng đêm linh hồn lết qua sàn — loang như mực rồi mờ dần (~1.2s), vẽ DƯỚI meme
function _egDrawTrails(){
  const life=Math.round(1.0*_egTps());
  for(const sl of evilSouls){ const tr=sl.trail; if(!tr || !tr.length) continue;
    while(tr.length && tick-tr[0].t>life) tr.shift();
    const pts=[{x:sl.x,y:sl.y}].concat(tr.slice().reverse()); if(pts.length<2) continue;   // từ lưng linh hồn → đuôi
    // 1 DẢI LIỀN thon NHỌN dần về đuôi (không đầu tròn), mờ từ đậm ngay sau lưng → trong suốt ở đuôi
    const n=pts.length, L=[], R=[];
    for(let i=0;i<n;i++){ const a=pts[Math.max(0,i-1)], b=pts[Math.min(n-1,i+1)], dx=b.x-a.x, dy=b.y-a.y, d=Math.hypot(dx,dy)||1;
      const w=sl.size*0.45*(1-i/(n-1)); L.push([pts[i].x-dy/d*w, pts[i].y+dx/d*w]); R.push([pts[i].x+dy/d*w, pts[i].y-dx/d*w]); }
    const g=ctx.createLinearGradient(pts[0].x,pts[0].y,pts[n-1].x,pts[n-1].y); g.addColorStop(0,'rgba(6,3,12,0.8)'); g.addColorStop(1,'rgba(6,3,12,0)');
    ctx.beginPath(); ctx.moveTo(L[0][0],L[0][1]); for(let i=1;i<n;i++) ctx.lineTo(L[i][0],L[i][1]);
    for(let i=n-1;i>=0;i--) ctx.lineTo(R[i][0],R[i][1]); ctx.closePath(); ctx.fillStyle=g; ctx.fill(); }
}
// 👻 LINH HỒN = DẢI KHÓI HẮC ÁM y như cảnh phim Gary hấp thụ khí hắc ám: ghép từ chuỗi cụm khói bị kéo dài theo hướng bay
//    (_gpStreak — cùng sprite khói của cảnh phim) nối dọc đường bay, TO & ĐẬM ở đầu → THON & NHẠT dần về đuôi. Không vẽ mặt.
const EG_GHOST_R=0.55;   // (giữ cho vùng va chạm) bán kính đầu dải khói = 0.55 × cỡ Evil Gary
function _egDrawGhost(w,r,fade){
  if(fade<=0.01) return;
  const s0=r/EG_GHOST_R, src=[[w.x,w.y]]; for(let k=w.trail.length-1;k>=0;k--) src.push(w.trail[k]);
  const pts=[]; const step=s0*0.11;   // nội suy dày đặc như dải khói trong phim
  for(let k=0;k<src.length-1 && pts.length<34;k++){ const a=src[k], b=src[k+1], L=Math.hypot(b[0]-a[0],b[1]-a[1])||1, n=Math.max(1,Math.round(L/step));
    for(let m=0;m<n && pts.length<34;m++){ const u=m/n; pts.push([a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u, Math.atan2(a[1]-b[1],a[0]-b[0])]); } }
  if(!pts.length) pts.push([w.x,w.y,w.dir||0]);
  const n=pts.length, sd=((w.seed*97)|0);
  for(let k=n-1;k>=0;k--){ const [X,Y,dir]=pts[k], al=0.5*Math.pow(1-k/n,1.3)*fade;   // vẽ từ đuôi lên đầu → đầu đè lên trên
    _gpStreak(sd+k*3,X,Y,s0*(0.85-0.016*k),dir,al*0.8,1.35); }
}
// ⭐ NGÔI SAO ÁC QUỶ (ngũ giác tinh) trên đầu Evil Gary: mỗi linh hồn hút được → vạch thêm 1 CÁNH (nét vẽ chạy dần ra), đủ 5 thì sáng rực đập nhịp
function _egPentaPts(cx,cy,R,rot){ const v=[]; for(let k=0;k<5;k++){ const a=rot-Math.PI/2+k*Math.PI*2/5; v.push([cx+Math.cos(a)*R, cy+Math.sin(a)*R]); } return [[v[0],v[2]],[v[2],v[4]],[v[4],v[1]],[v[1],v[3]],[v[3],v[0]]]; }
function _egStrokeStar(segs,prog,lw){   // prog[i]=0..1 độ dài đã vạch của cánh i — đỏ máu (vẽ đè thường, KHÔNG cộng sáng: đỏ cộng lên sàn xanh sẽ ra hồng tím)
  for(const [w,col,al] of [[lw*2.6,'#2a0000',0.55],[lw*1.5,'#b71c1c',0.9],[lw,'#ff1f1f',1],[lw*0.35,'#ffb3a8',0.9]]){
    ctx.strokeStyle=col; ctx.lineWidth=w; ctx.globalAlpha*=al; ctx.lineCap='round'; ctx.beginPath();
    for(let i=0;i<segs.length;i++){ const p=prog[i]||0; if(p<=0) continue; const [a,b]=segs[i]; ctx.moveTo(a[0],a[1]); ctx.lineTo(a[0]+(b[0]-a[0])*p, a[1]+(b[1]-a[1])*p); }
    ctx.stroke(); ctx.globalAlpha/=al; }
}
function _egDrawStars(){
  for(const f of fighters){ if(f.type!=='evilgary' || f.dead || f._egExit || !(f._egStar>0)) continue;
    const arms=f._egArmT||[], prog=[]; for(let i=0;i<EG_STAR_N;i++){ if(arms[i]!==undefined){ arms[i]=Math.min(1,arms[i]+0.06); prog.push(arms[i]); } else prog.push(0); }
    const full=f._egStar>=EG_STAR_N, pulse=full?1+0.08*Math.sin(tick*0.15):1, R=f.size*0.42*pulse, cx=f.x, cy=f.y-f.size-R*0.81-36;   // ngay trên thanh máu (đỉnh dưới của sao không chạm thanh)
    ctx.save();
    if(full){ const g=ctx.createRadialGradient(cx,cy,0,cx,cy,R*1.7); g.addColorStop(0,'rgba(120,0,0,0.45)'); g.addColorStop(1,'rgba(60,0,0,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,R*1.7,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle='#d50000'; ctx.lineWidth=1.8; ctx.beginPath(); ctx.arc(cx,cy,R*1.1,0,Math.PI*2); ctx.stroke(); }
    _egStrokeStar(_egPentaPts(cx,cy,R,0),prog,Math.max(1.6,f.size*0.06));
    ctx.restore(); }
}
// 🏆 Evil Gary THẮNG: zoom cam xong → xoay vòng tròn, thu bé dần, cười "hehehe" rồi chìm mất vào ngôi sao ác quỷ dưới chân
const EG_EXIT_T=90, EG_EXIT_START=42;   // (khung hình) bắt đầu ĐÚNG lúc camera bắt đầu zoom vào (khung 42 của chuỗi kết trận), xoay + biến mất trọn trong 1.5s (90 khung)
function _egExitStart(f){ if(!f || f._egExit || !f._lastSprite) return; f._egExit={t:0, sp:Object.assign({},f._lastSprite), x:f.x, y:f.y}; for(const w of egWisps) spawnParticles(w.x,w.y,'#120012',6,false,true); egWisps.length=0;   // linh hồn khói đang bay dở tan luôn, khỏi rối màn kết
  const a=AUDIO_SAMPLES['gp_evil_laugh']; if(a){ try{ const c=a.cloneNode(); c.volume=1; _mixRoute(c); c.play().catch(()=>{}); }catch(e){} } }   // 😈 "hehehe"
// 🪦 nhạc nền Evil Gary (graveyard) — lặp suốt lúc nó còn trên sân; mỗi trận tạo 1 lần (hết trận bị tắt thì không tự bật lại)
let _egBgm=null;
function _egBgmTick(){
  const f=fighters.find(o=>o.type==='evilgary' && !o.dead && !o._egExit);
  if(!f){ if(_egBgm){ _stopLoopAudio(_egBgm); _egBgm=null; } return; }
  if(_egBgm || f._egBgmMade) return;
  const a=AUDIO_SAMPLES['eg_bgm']; if(!a) return; f._egBgmMade=true;
  try{ const c=a.cloneNode(); c.loop=true; c.volume=1; _mixRoute(c); c.play().catch(()=>{}); _egBgm=c; }catch(e){}
}
function _egExitActive(){ return fighters.some(f=>f.type==='evilgary' && f._egExit && f._egExit.t<EG_EXIT_T+20); }
function _egDrawExit(){
  for(const f of fighters){ const q=f._egExit; if(f.type!=='evilgary' || !q) continue; q.t++;
    const t=q.t, gIn=Math.min(1,t/10), gOut=t>EG_EXIT_T?Math.max(0,1-(t-EG_EXIT_T)/20):1, bx=q.x, by=q.y+f.size*0.75;
    // ngôi sao ác quỷ dưới chân (ép dẹt theo mặt sàn)
    f.x=q.x; f.y=q.y; f.vx=0; f.vy=0;   // đứng yên tại chỗ (camera đang bám nó)
    ctx.save(); ctx.globalAlpha=gIn*gOut; ctx.translate(bx,by); ctx.scale(1,0.42);
    const R=f.size*1.25*(1+0.05*Math.sin(t*0.3)), g=ctx.createRadialGradient(0,0,0,0,0,R*1.3); g.addColorStop(0,'rgba(40,0,0,0.7)'); g.addColorStop(0.7,'rgba(110,0,0,0.35)'); g.addColorStop(1,'rgba(60,0,0,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,R*1.3,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#d50000'; ctx.lineWidth=3.5; ctx.beginPath(); ctx.arc(0,0,R*1.06,0,Math.PI*2); ctx.stroke();
    _egStrokeStar(_egPentaPts(0,0,R,t*0.02),[1,1,1,1,1],4);
    ctx.restore();
    // thân XOAY NGANG (quanh trục dọc, như con quay — hình lật qua lật lại) ngày càng nhanh + thu bé dần, chìm về tâm ngôi sao
    const u=Math.max(0,Math.min(1,t/(EG_EXIT_T-8))), k=1-u*u, sp=q.sp;
    q.rot=(q.rot||0)+0.18+0.9*u;
    if(k>0.01 && sp && sp.img){ const im=_stickerMask(sp.img), sx=Math.cos(q.rot);
      ctx.save(); ctx.translate(bx, q.y+(by-q.y)*u); ctx.scale(k*sx*((sp.flip||sp.fl)?-1:1),k);
      ctx.drawImage(im,sp.sx,sp.sy,sp.sw,sp.sh,-sp.dw/2,-sp.dh/2,sp.dw,sp.dh); ctx.restore(); }
    if(t===EG_EXIT_T-8){ spawnParticles(bx,by,'#ff1744',16,false,true); spawnParticles(bx,by,'#120012',12,false,true); addShake(6,10); }
  }
}
// quỷ hiện sau lưng (vẽ DƯỚI meme)
function _egDrawDemons(){
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip();   // khói quỷ không tràn ra ngoài viền sân
  for(const f of fighters){ if(f.type!=='evilgary' || f.dead || !egAwaken || egAwaken.f!==f) continue;
    const ms=performance.now()-egAwaken.t0, q=Math.min(1,ms/EG_AWAKE_MS), h=f.size*3.4;
    const al=Math.min(1,ms/300)*(ms<EG_AWAKE_MS?1:Math.max(0,1-(ms-EG_AWAKE_MS)/EG_SPREAD_MS));   // hiện dần → giữ → mờ đi lúc lãnh địa lan ra
    const frm = q<0.3 ? EG_DEMON_RISE[0] : q<0.6 ? EG_DEMON_RISE[1] : EG_DEMON_RISE[2];               // BUNG CÁNH: choàng áo → cánh đang mở → dang hết cánh
    // ⚠️ dùng HƯỚNG THẬT Gary đang nhìn (_lastShouldFaceLeft = về phía địch), KHÔNG dùng cờ lật ảnh (_lastFacingLeft) —
    //    ảnh Evil Gary gốc quay mặt TRÁI nên cờ lật ảnh bị NGƯỢC nghĩa (đã làm quỷ đứng sai phía + nhìn ngược)
    const fl=!!f._lastShouldFaceLeft, dx=f.x+(fl?1:-1)*f.size*0.75;   // đứng SAU LƯNG (phía ngược hướng nhìn), cập nhật mỗi khung
    ctx.save(); if(fl){ ctx.translate(dx,0); ctx.scale(-1,1); ctx.translate(-dx,0); }   // ảnh quỷ gốc nhìn sang PHẢI → Gary nhìn trái thì lật cho quỷ nhìn CÙNG HƯỚNG
    _gpDrawDemon(frm, dx, f.y+f.size*0.95, h, al, 0, tick, 1+0.8*Math.sin(Math.min(1,q/0.7)*Math.PI/2));
    ctx.restore();
  }
  ctx.restore();
}
// bóng ma lướt + linh hồn (vẽ TRÊN meme)
function _egDrawWorld(){
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip();
  for(const w of egWisps){ const s0=(w.owner&&w.owner.size||44), fade=w.home?Math.min(1,w.t/8):Math.min(1,w.t/12,(w.T-w.t)/12);
    _egDrawGhost(w, s0*EG_GHOST_R, fade);
  }
  ctx.restore();
  for(const sl of evilSouls){ const em=Math.min(1,sl.born/Math.max(1,sl.emergeT||1));
    ctx.save(); if(sl.flash>0 && !_lowTier(sl)) ctx.filter='brightness(2)';
    if(em>=1) _drawUnitHpBar(sl);
    if(!_egDrawSoulSprite(sl.x,sl.y,sl.size*3.5,sl.ang||0,sl.ph||sl.seed,1,em)) _gpSoul((sl.seed*5)|0,sl.x,sl.y,sl.size*1.25,sl.seed,0.9*em);
    ctx.restore();
  }
}
// 🗡️ chông ở 4 tường — mỗi tường 1 dải dựng sẵn (mũi chĩa vào trong sàn), vẽ trồi/thụt theo _spkExt (trượt ra/vào trong tường)
const CLP_SPK_B=16, CLP_SPK_H=13;
let _spkStrips=null;
function _spkStrip(len){
  const c=document.createElement('canvas'); c.width=Math.ceil(len*_ARENA_SS); c.height=Math.ceil(CLP_SPK_H*_ARENA_SS);
  const g=c.getContext('2d'); g.scale(_ARENA_SS,_ARENA_SS);
  for(let x=CLP_SPK_B/2; x<len; x+=CLP_SPK_B){
    g.save(); g.translate(x,0);
    const gr=g.createLinearGradient(-CLP_SPK_B/2,0,CLP_SPK_B/2,0); gr.addColorStop(0,'#6b7480'); gr.addColorStop(0.45,'#e6ebf0'); gr.addColorStop(1,'#7d8692');
    g.beginPath(); g.moveTo(-CLP_SPK_B/2,0); g.lineTo(0,CLP_SPK_H); g.lineTo(CLP_SPK_B/2,0); g.closePath();
    g.fillStyle=gr; g.fill(); g.lineWidth=1.2; g.strokeStyle='#2f343b'; g.stroke();
    g.beginPath(); g.moveTo(-CLP_SPK_B*0.12,0); g.lineTo(0,CLP_SPK_H*0.9); g.strokeStyle='rgba(255,255,255,0.55)'; g.lineWidth=0.8; g.stroke();
    g.restore(); }
  return c;
}
function _spkDraw(){
  if(!_spkActive()) return;
  const key=W+'x'+H+'@'+_ARENA_SS;
  if(!_spkStrips || _spkStrips._key!==key){ _spkStrips={ h:_spkStrip(W), v:_spkStrip(H), _key:key }; }
  // gốc + trục cho từng tường: (x dọc theo tường, y chĩa VÀO trong sàn)
  const T=[[1,0,0,1,0,0,W,'h'],[0,1,-1,0,W,0,H,'v'],[1,0,0,-1,0,H,W,'h'],[0,1,1,0,0,0,H,'v']];
  for(let w=0;w<4;w++){ const ext=_spkExt(w); if(ext<=0.01) continue;
    const [a,b,c,d,e,f,len,k]=T[w];
    ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip();          // phần còn thụt trong tường thì không thấy
    ctx.transform(a,b,c,d,e,f); ctx.translate(0,-(1-ext)*CLP_SPK_H);
    ctx.drawImage(_spkStrips[k],0,0,len,CLP_SPK_H);
    ctx.restore(); }
}
function _clapFxDraw(){
  for(let i=clapFx.length-1;i>=0;i--){ const f=clapFx[i]; f.t++; const q=f.t/f.max; if(q>=1){ clapFx.splice(i,1); continue; }
    ctx.save();
    if(f.k==='smear'){  // ⚡ DBZ: thân bị XÉ thành 5 dải ngang, kéo giãn 2–4 lần về phía chỗ sẽ tới, mờ dần (không glow, không blur)
      const L=f.L;
      if(L && L.img && L.img.complete){
        const src=_stickerMask(L.img), N=5;
        ctx.translate(f.x,f.y); if(L.flip) ctx.scale(-1,1);
        const d=f.dirX*(L.flip?-1:1);                                  // hướng kéo giãn trong hệ toạ độ ảnh (đã lật)
        for(let k=0;k<N;k++){
          const st=1+(1+3*_gpH(k+f.seed*7))*q, sy0=L.sy+L.sh*k/N, shh=L.sh/N, dy=-L.dh/2+L.dh*k/N, dh=L.dh/N;
          const w=L.dw*st, x0 = d>0 ? -L.dw/2 : L.dw/2-w;              // bám mép SAU, kéo dài về phía trước
          const off=(_gpH(k*5+f.seed*3)-0.5)*L.dw*0.16;                  // các dải lệch nhau → thấy rõ vết XÉ
          ctx.globalAlpha=0.42*(1-q); ctx.drawImage(src,L.sx,sy0,L.sw,shh,x0+off*d,dy,w,dh*0.86); }
      }
    } else if(f.k==='slines'){  // ⚡ vạch tốc độ trắng/xanh nhạt, nghiêng ~15° theo hướng đi, tắt nhanh
      ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip(); ctx.lineCap='round';    // chỉ nằm trong sàn
      for(let j=0;j<f.n;j++){ const h1=_gpH(j+f.seed*13), h2=_gpH(j*3+f.seed*5), h3=_gpH(j*7+f.seed);
        const cx=f.x+(h1-0.5)*f.size*2.2+f.dirX*f.size*0.3, cy=f.y+(h2-0.5)*f.size*1.9, len=f.size*(0.6+0.8*h3), tilt=0.26*f.dirX;
        const x1=cx-Math.sin(tilt)*len/2, y1=cy+Math.cos(tilt)*len/2, x2=cx+Math.sin(tilt)*len/2, y2=cy-Math.cos(tilt)*len/2;
        const col=j%2?'234,245,255':'168,208,245', a=(1-q)*(0.45+0.55*h2);
        const g=ctx.createLinearGradient(x1,y1,x2,y2); g.addColorStop(0,`rgba(${col},0)`); g.addColorStop(0.5,`rgba(${col},${a})`); g.addColorStop(1,`rgba(${col},0)`);   // đầu vạch mờ dần
        ctx.globalAlpha=1; ctx.strokeStyle=g; ctx.lineWidth=1.5+0.5*h1;
        ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); }
    } else if(f.k==='link'){   // vệt sáng mềm nối 2 chỗ, tắt nhanh
      ctx.lineCap='round'; ctx.globalAlpha=(1-q)*0.35; ctx.strokeStyle='#ffffff'; ctx.lineWidth=10*(1-q*0.5);
      ctx.beginPath(); ctx.moveTo(f.x,f.y); ctx.lineTo(f.x2,f.y2); ctx.stroke();
      ctx.globalAlpha=(1-q)*0.7; ctx.lineWidth=2.5; ctx.stroke();
    } else {            // bóng mờ hình chính con đó ở chỗ cũ, nhạt dần + co nhẹ
      const u=f.u, im=u && avatarImgs[u.slotIdx];
      ctx.globalAlpha=(1-q)*0.45; ctx.translate(f.x,f.y); const k=1-0.15*q; ctx.scale(k,k);
      if(im && im.complete && im.naturalWidth){ const sz=u.size, asp=im.naturalWidth/im.naturalHeight, w=asp>=1?sz*2:sz*2*asp, h=asp>=1?sz*2/asp:sz*2;
        ctx.drawImage(_stickerMask(im),-w/2,-h/2,w,h); }
      else { ctx.fillStyle='#ffffff'; ctx.beginPath(); ctx.arc(0,0,(u?u.size:30),0,Math.PI*2); ctx.fill(); }
    }
    ctx.restore(); }
}
function _brTickStart(r){ const a=AUDIO_SAMPLES['br_tick']; if(!a) return; try{ const c=a.cloneNode(); c.volume=1; _mixRoute(c); c.play().catch(()=>{}); _trackLongSfx(c,'br_tick'); r._tick=c; }catch(e){} }   // phát đúng tốc gốc cho khớp nhịp ngòi 3s
function _brTickStop(r){ const c=r&&r._tick; if(!c) return; try{ c.pause(); c.currentTime=0; }catch(e){} _longSfx.delete(c); r._tick=null; }
const BAT_DASH_CD=Math.round(5*60*GAME_SPEED*TIME_SCALE);   // 🦇 lướt về góc xa địch nhất: 5s thật giữa 2 lần (tính từ lúc lướt xong)
const BR_SPD=7.5*0.75, BR_DMG=30, BR_BOOM_DMG=150, BR_NORMAL_SPD=0.9;   // 30 dame mỗi phi tiêu thường · phi tiêu thường bay chậm thêm 10% (phi tiêu nổ giữ tốc)
function _batThrowBoom(f){
  const e=f.enemy; if(!e || e.dead) return;
  batRangs.push({ owner:f, team:f.team, x:f.x, y:f.y, ang:Math.atan2(e.y-f.y,e.x-f.x)+(Math.random()<0.5?-0.6:0.6), side:0, target:e, t:0, rot:0, boom:true });
  playSample('wg_blade_throw',0.45);
}
function _batRangShape(sz){   // hình boomerang con dơi (batarang), toạ độ quanh tâm
  ctx.beginPath(); ctx.moveTo(0,-0.22*sz);
  for(const sx of [1,-1]){ }
  const P=[[0.18,-0.3],[0.42,-0.28],[1,-0.05],[0.72,0.02],[0.58,0.24],[0.38,0.1],[0.18,0.3],[0,0.16]];
  for(const [x,y] of P) ctx.lineTo(x*sz,y*sz);
  for(let i=P.length-2;i>=0;i--) ctx.lineTo(-P[i][0]*sz,P[i][1]*sz);
  ctx.lineTo(-0.18*sz,-0.3*sz); ctx.closePath();
}
function _batRangsTick(){
  const tps=60*GAME_SPEED*TIME_SCALE;
  for(let i=batRangs.length-1;i>=0;i--){ const r=batRangs[i];
    if(!r.owner){ batRangs.splice(i,1); continue; }
    if(r.stuck){   // 💣 đang găm trên người địch — đứng YÊN (không xoay), chỉ nhấp nháy
      r.fuse--;
      if(!r.stuck.dead){ r.x=r.stuck.x+r.ox; r.y=r.stuck.y+r.oy; }
      if(r.fuse<=0){
        if(!r.stuck.dead && !(r.stuck.hp<=0)) r.stuck.takeDamage(BR_BOOM_DMG, r._smBy||r.owner);
        addShake(10,16);
        const v=getLibVfxImg('tnt explosion');
        if(v) playVFX(v, r.x, r.y, 0, 561); else { spawnParticles(r.x,r.y,'#ff5722',20,false,true); spawnParticles(r.x,r.y,'#212121',10); }
        _brTickStop(r); playSample('br_boom',0.85);   // 💥 bản đã cắt sẵn tiếng xì đầu → khớp đúng lúc nổ (file gốc creeper nổ trễ ~1.4s)
        batRangs.splice(i,1);
      }
      continue;
    }
    r.t++; r.rot+=0.45;
    if(!r.target || r.target.dead || (r.target.hp!==undefined && r.target.hp<=0)) r.target=_findClosestEnemy(r.team, r.x, r.y);
    if(r.target){   // bẻ lái về địch, lúc đầu bẻ rất nhẹ (ra vòng cung rộng) rồi gắt dần
      const want=Math.atan2(r.target.y-r.y, r.target.x-r.x);
      let d=want-r.ang; while(d>Math.PI) d-=Math.PI*2; while(d<-Math.PI) d+=Math.PI*2;
      const tr=0.025+Math.min(0.16, r.t*0.004);
      r.ang+=Math.max(-tr,Math.min(tr,d));
    }
    const _bs=BR_SPD*(r.boom?1:BR_NORMAL_SPD); r.x+=Math.cos(r.ang)*_bs; r.y+=Math.sin(r.ang)*_bs;
    // trúng kẻ địch đầu tiên chạm phải (quân triệu hồi có máu trước, rồi meme)
    let hit=null;
    for(const arr of _hpSummonArrays()){ for(const u of arr){ if(u && !u.dead && u.hp>0 && u.team!==r.team && Math.hypot(u.x-r.x,u.y-r.y)<(u.size||20)+8){ hit=u; break; } } if(hit) break; }
    if(!hit) for(const o of fighters) if(!o.dead && o.team!==r.team && Math.hypot(o.x-r.x,o.y-r.y)<o.size+8){ hit=o; break; }
    if(hit && !r._smBy && _smCanParry(hit)){   // ⚔️ Cheems gạt bật batarang → bẻ lái quay về chính kẻ ném, đổi sang phe Cheems
      r._smBy=hit; r.team=hit.team; r.target=(r.owner && !r.owner.dead)?r.owner:null; r.ang=_smAimBack(hit,r.target,r.x,r.y,1).a; r.t=0;
      _smParryFx(hit,r.x,r.y); continue;
    }
    if(hit){
      if(r.boom){ r.stuck=hit; { const _dx=r.x-hit.x, _dy=r.y-hit.y, _dl=Math.hypot(_dx,_dy)||1, _dep=(hit.size||20)*0.45;   // 📌 GĂM SÂU vào thân địch, đúng phía phi tiêu bay tới (không dính hờ ở viền ngoài)
          r.ox=_dx/_dl*_dep; r.oy=_dy/_dl*_dep; r.rot=Math.atan2(_dy,_dx)+Math.PI/2; } r.fuse=3*60; r.fuseMax=r.fuse;   /* ngòi đếm theo KHUNG HÌNH (60/s) → đúng 3s thật, khớp trọn tiếng tích tắc 3s */ playSample('hit_light',0.4); _brTickStart(r); continue; }   // ⏱️ dính vào người → tích tắc
      hit.takeDamage(BR_DMG, r._smBy||r.owner); _hitParticles(hit.x,hit.y,'#7e57c2',6,false,true); playSample('hit_mid',0.3);
      batRangs.splice(i,1); continue;
    }
    if(r.t>Math.round(4*tps) || r.x<-40 || r.x>W+40 || r.y<-40 || r.y>H+40) batRangs.splice(i,1);
  }
}
function _batRangsDraw(){
  for(const r of batRangs){
    const sz=(r.owner.size||43)*0.42;
    ctx.save(); ctx.translate(r.x,r.y); ctx.rotate(r.rot);
    if(!r.stuck){ ctx.globalAlpha=0.25; ctx.fillStyle='#000'; ctx.rotate(-0.35); _batRangShape(sz*1.05); ctx.fill(); ctx.rotate(0.35); ctx.globalAlpha=1; }   // vệt mờ phía sau cho ra cảm giác quay
    ctx.fillStyle='#141218'; ctx.strokeStyle=r.boom?'#ff5252':'#7e57c2'; ctx.lineWidth=Math.max(1.2,sz*0.08); ctx.lineJoin='round';
    _batRangShape(sz); ctx.fill(); ctx.stroke();
    if(r.boom){   // 💣 đèn đỏ giữa boomerang: nháy nhanh dần khi sắp nổ
      const left=r.stuck ? r.fuse/r.fuseMax : 1, per=r.stuck ? Math.max(3, Math.round(4+18*left)) : 14;
      const on=Math.floor((r.stuck?(r.fuseMax-r.fuse):r.t)/per)%2===0;
      if(on){ ctx.globalCompositeOperation='lighter';
        const g=ctx.createRadialGradient(0,0,0,0,0,sz*0.9); g.addColorStop(0,'rgba(255,60,60,1)'); g.addColorStop(0.3,'rgba(255,23,68,0.6)'); g.addColorStop(1,'rgba(255,0,0,0)');
        ctx.fillStyle=g; ctx.fillRect(-sz,-sz,sz*2,sz*2); }
      ctx.globalCompositeOperation='source-over'; ctx.fillStyle=on?'#ff1744':'#5d0f16'; ctx.beginPath(); ctx.arc(0,0,sz*0.13,0,Math.PI*2); ctx.fill();
    }
    ctx.restore();
    if(r.stuck && !r.stuck.dead){   // địch bị dính bom: nháy đỏ cả người theo nhịp đèn
      const left=r.fuse/r.fuseMax, per=Math.max(3, Math.round(4+18*left));
      if(Math.floor((r.fuseMax-r.fuse)/per)%2===0){ r.stuck.flash=Math.max(r.stuck.flash||0,2); }
    }
  }
}
let _batBite=false; // cờ: đang là đòn dơi cắn → hạ tiếng hit 15%
let _batBiteSnd=0;  // đếm số tiếng cắn trong 1 frame → tối đa 2 (tránh chồng tiếng khi cả bầy cắn)
let vfxAnims=[]; // sprite-sheet VFX đang chạy

// Phát 1 sprite-sheet hiệu ứng (dải ngang khung vuông) tại (x,y), xoay theo angle, rộng sizePx
// Tự nhận diện lưới: tìm số cột/hàng mà các ĐƯỜNG RANH GIỚI ô rơi đúng vào khe trống (ít nội dung nhất)
function _detectVfxGrid(img){
  const iw=img.naturalWidth, ih=img.naturalHeight;
  if(!iw||!ih) return null;
  let d;
  try{
    const cv=document.createElement('canvas'); cv.width=iw; cv.height=ih;
    const c=cv.getContext('2d'); c.drawImage(img,0,0);
    d=c.getImageData(0,0,iw,ih).data;
  }catch(e){ return null; }
  const A=24;
  const colA=new Float32Array(iw), rowA=new Float32Array(ih);
  for(let y=0;y<ih;y+=2){
    const row=y*iw;
    for(let x=0;x<iw;x+=2){ if(d[(row+x)*4+3]>A){ colA[x]++; rowA[y]++; } }
  }
  const mean=(arr)=>{ let s=0; for(let i=0;i<arr.length;i++) s+=arr[i]; return s/arr.length; };
  const band=(arr,pos)=>{ let s=0,n=0; for(let k=-3;k<=3;k++){ const i=pos+k; if(i>=0&&i<arr.length){ s+=arr[i]; n++; } } return s/n; };
  // lấy lưới MỊN NHẤT mà mọi ranh giới đều rơi vào khe gần trống
  const bestAxis=(arr,len)=>{
    const avg=mean(arr)||1; let best=1;
    for(let n=2;n<=12;n++){
      if(len/n < 16) break; // ô quá nhỏ → bỏ
      let bAlpha=0; for(let c=1;c<n;c++) bAlpha+=band(arr,Math.round(c*len/n));
      bAlpha/=(n-1);
      if(bAlpha < avg*0.22) best=n;
    }
    return best;
  };
  const cols=bestAxis(colA,iw), rows=bestAxis(rowA,ih);
  // cắt bỏ ô trống ở cuối
  const fw=Math.floor(iw/cols), fh=Math.floor(ih/rows);
  let last=-1;
  for(let idx=0; idx<cols*rows; idx++){
    const cc=idx%cols, rr=(idx/cols)|0; let has=false;
    for(let y=rr*fh; y<(rr+1)*fh && !has; y+=3){ const row=y*iw; for(let x=cc*fw;x<(cc+1)*fw;x+=3){ if(d[(row+x)*4+3]>A){ has=true; break; } } }
    if(has) last=idx;
  }
  return {cols, rows, frames:(last>=0?last+1:cols*rows)};
}
// Tự nhận diện effect nền đen → bật additive (nền đen tan, effect sáng rực)
function _isVfxDarkBg(img){
  try{
    const w=img.naturalWidth,h=img.naturalHeight;
    const cv=document.createElement('canvas'); cv.width=w; cv.height=h;
    const c=cv.getContext('2d'); c.drawImage(img,0,0);
    const pts=[[2,2],[w-3,2],[2,h-3],[w-3,h-3],[w>>1,2],[w>>1,h-3]];
    let opaque=0,dark=0;
    for(const [x,y] of pts){ const d=c.getImageData(x,y,1,1).data; if(d[3]>180){ opaque++; if(d[0]+d[1]+d[2]<90) dark++; } }
    return opaque>=4 && dark>=opaque-1;
  }catch(e){ return false; }
}
function playVFX(img, x, y, angle, sizePx, additive, opts){
  if(!img || !img.complete || !img.naturalWidth) return;
  opts = opts || {};
  const cols=img._cols||Math.max(1,Math.round(img.naturalWidth/(img.naturalHeight||1)));
  const rows=img._rows||1;
  const frames=img._frames||(cols*rows);
  const fw=Math.round(img.naturalWidth/cols), fh=Math.round(img.naturalHeight/rows);
  const scale=(sizePx||fw)/fw;
  const totalDur = opts.durFrames || 13; // tổng thời gian play (frame)
  const fdur=Math.max(1, Math.round(totalDur/frames));
  const _add = (additive==null) ? !!img._additive : !!additive; // mặc định lấy cờ glow của ảnh
  // opts.frame: vẽ ĐÚNG 1 cell tĩnh (cho sheet chứa nhiều effect khác nhau → random 1 cái)
  const staticFrame = (opts.frame!=null) ? Math.max(0,Math.min(frames-1, opts.frame|0)) : null;
  vfxAnims.push({ img, x, y, angle:angle||0, cols, rows, frames, fw, fh, scale, frame:0, ft:0, fdur,
    additive:_add, single:(frames<=1 || staticFrame!=null), staticFrame, t:0, life:totalDur,
    follow:opts.follow||null, spin:opts.spin||0, flipX:!!opts.flipX });
  if(sizePx>70 && !opts.follow) spawnParticles(x, y, '#ffe9c0', Math.min(3,Math.round(sizePx/45)), false, true); // ✨ juice nhẹ: vài tia lúc effect to nổ
}
// đệm tối mờ phía sau VFX GLOW (additive) → nổi rõ trên sàn sáng (giống nền tối ở preview kho)
function _vfxDarkBacking(x,y,r,a){
  if(a<=0||r<=0) return;
  ctx.save(); ctx.globalCompositeOperation='source-over';
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba(6,6,18,'+(0.5*a).toFixed(3)+')');
  g.addColorStop(0.62,'rgba(6,6,18,'+(0.26*a).toFixed(3)+')');
  g.addColorStop(1,'rgba(6,6,18,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
  ctx.restore();
}
// 🌟 quầng sáng ấm (additive) toả quanh VFX → effect rực, "lên đời"
function _vfxGlow(x,y,r,a){
  if(a<=0||r<=0) return;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba(255,244,214,'+(0.05*a).toFixed(3)+')');
  g.addColorStop(0.45,'rgba(255,200,140,'+(0.02*a).toFixed(3)+')');
  g.addColorStop(1,'rgba(255,180,120,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
  ctx.restore();
}
// ⚡ chớp sáng lúc VFX vừa nổ (bright flash, tắt nhanh)
function _vfxFlash(x,y,r,a){
  if(a<=0||r<=0) return;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba(255,255,255,'+(0.1*a).toFixed(3)+')');
  g.addColorStop(0.5,'rgba(255,240,220,'+(0.04*a).toFixed(3)+')');
  g.addColorStop(1,'rgba(255,240,220,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
  ctx.restore();
}
// Chọn fact NGẪU NHIÊN từ 1 TRONG 2 nhân vật đang đấu (không riêng người thắng) — dùng chung cho màn VS-intro lẫn màn kết quả.
// prevFact: fact vừa hiện trước đó → tránh lặp lại y hệt khi xoay vòng.
function _pickVersusFact(prevFact){
  const chars=[getSlotChar(0),getSlotChar(1)].filter(Boolean);
  if(!chars.length) return null;
  const pick=chars[(Math.random()*chars.length)|0];
  const arr=CHAR_FACTS[pick.charKey]||CHAR_FACTS._default;
  let fact=arr[(Math.random()*arr.length)|0];
  if(prevFact && arr.length>1){
    let _tries=0; while(fact===prevFact && _tries<8){ fact=arr[(Math.random()*arr.length)|0]; _tries++; }
  }
  return fact;
}
// ngôi sao 5 cánh (cho bảng kết quả kiểu "YOU WIN!")
function _drawStar(cx,cy,r,rot){
  ctx.save(); ctx.translate(cx,cy); ctx.rotate(rot||0);
  ctx.beginPath();
  for(let i=0;i<5;i++){
    const a=-Math.PI/2 + i*2*Math.PI/5;
    if(i===0) ctx.moveTo(Math.cos(a)*r, Math.sin(a)*r); else ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r);
    const a2=a+Math.PI/5;
    ctx.lineTo(Math.cos(a2)*r*0.46, Math.sin(a2)*r*0.46);
  }
  ctx.closePath();
  ctx.fillStyle='#ffd23f'; ctx.shadowColor='#ffae00'; ctx.shadowBlur=8; ctx.fill(); ctx.shadowBlur=0;
  ctx.lineWidth=Math.max(2,r*0.12); ctx.strokeStyle='#e6a800'; ctx.stroke();
  ctx.restore();
}
// Impact mặc định khi char nhận sát thương: random 1 effect trong sheet "Blood Batch 1_Sprite"
// 🎯 CỠ VFX TRÚNG ĐÒN — CHỐT CỨNG THEO TỈ LỆ SIZE CỦA MEME, dùng CHUNG cho mọi chỗ.
// Trước đây 4 chỗ gọi mỗi chỗ một hệ số (2.2 / 2.4 / 3 / 3.2) nên cùng 1 cú đánh mà VFX to nhỏ khác nhau tuỳ nguồn.
// Nay gom về đúng 1 số: lấy chuẩn 2.4 (hệ số của chỗ gọi chính trong takeDamage) rồi GIẢM 20% → 1.92.
// Muốn chỉnh to/nhỏ về sau thì sửa DUY NHẤT dòng này, không phải đi sửa từng chỗ gọi.
const HIT_VFX_SCALE = 1.92;
// 😏 TROLL FACE — danh sách con có KỸ NĂNG DOT: nuốt đúng mấy con này thì chính Troll Face bốc cháy trong
// bụng và mất máu theo nhịp DOT của con đó (xem khối ngậm ở update()). Lưu ý đây là KEY NỘI BỘ, không phải
// tên hiển thị: 'feuerkatze' chính là Adolf Catler, 'wetcat' là con gọi mưa, 'droolingcat' là con nhỏ dãi thành vũng.
// Thêm con DOT mới thì chỉ cần khai thêm 1 key vào đây.
const TF_DOT_TYPES = new Set(['feuerkatze','wetcat','droolingcat','rubikcat','coughcat','finedog']);
const MELEE_REACH = 16.17;   // 📏 tầm với của MỌI đòn cận chiến, đo từ mép thân này tới mép thân kia (chuẩn Bibilabu)
// 💥 (anh 02/12 "mọi thứ LEAN hơn" → "m thêm hit effect làm gì, chỉ cần lóe sáng nhẹ + jelly ~5%") TRÚNG ĐÒN MẶC ĐỊNH = 1 chớp sáng mềm
//    ở phía CHỖ VA CHẠM (lệch về phía kẻ đánh) — thay ảnh "Retro Impact Effect F". KHÔNG vòng, KHÔNG tia, KHÔNG nhích máy. Chạy theo tick, KHÔNG Math.random (2 lần rút số cũ vẫn giữ y chỗ cũ để seed trận không đổi).
const HIT_LEAN=true;
let _hitRings=[];
function _hitRingAdd(x,y,sz,att){ let hx=x, hy=y;
  if(att && att.x!=null && att.y!=null){ const dx=att.x-x, dy=att.y-y, d=Math.hypot(dx,dy)||1, k=Math.min(d*0.5, sz*0.24); hx+=dx/d*k; hy+=dy/d*k; }
  if(_hitRings.length>24) _hitRings.shift(); _hitRings.push({x:hx,y:hy,R:sz*0.5,t0:tick,rot:((tick*37+Math.round(x))%360)*Math.PI/180}); }
function _hitRingsDraw(){ if(!_hitRings.length) return; const T=7;   // (anh 02/12: "chỉ cần lóe sáng nhẹ thôi" — bỏ vòng / tia) 1 chớp sáng mềm ở chỗ va chạm, ~0.12s
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let i=_hitRings.length-1;i>=0;i--){ const h=_hitRings[i], a=tick-h.t0; if(a>T || a<0){ _hitRings.splice(i,1); continue; }
    const k=a/T, al=(1-k)*(1-k)*0.55, r=h.R*(0.32+0.18*k), g=ctx.createRadialGradient(h.x,h.y,0,h.x,h.y,r);
    g.addColorStop(0,`rgba(255,255,255,${al})`); g.addColorStop(0.45,`rgba(255,250,235,${al*0.45})`); g.addColorStop(1,'rgba(255,250,235,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(h.x,h.y,r,0,6.283); ctx.fill(); }
  ctx.restore(); }
function spawnHitImpact(x, y, sz, vfxName, att){
  const _lean=HIT_LEAN && !vfxName; if(_lean) _hitRingAdd(x,y,sz,att);
  const img = getLibVfxImg(vfxName || 'Retro Impact Effect F');
  if(!img || !img.complete || !img._cols) return;
  const f = (Math.random()*(img._frames||1))|0;
  const ang = Math.random()*Math.PI*2;   // rút đủ 2 số như cũ (giữ seed)
  if(!_lean) playVFX(img, x, y, ang, sz, false, {frame:f, durFrames:18});
  else if(img.naturalWidth && sz>70) spawnParticles(x, y, '#ffe9c0', Math.min(3,Math.round(sz/45)), false, true);   // ✨ vài tia nhỏ y như playVFX cũ (rút số ngẫu nhiên y hệt → giữ seed)
}
// 😋 MLEM CAT: hệ số chậm CỘNG DỒN KHÔNG GIỚI HẠN (mỗi nấc -5%, nhân dồn kiểu 0.95^n chứ không trừ thẳng —
// trừ thẳng thì quá 20 nấc là âm/0; nhân dồn thì tiệm cận 0 nhưng không bao giờ âm, đúng ý "càng liếm càng ì
// nhưng không đứng hình tuyệt đối"). Sàn 0.02 (2% tốc gốc) chỉ để tránh số học/vật lý gặp trị quá nhỏ.
const MLEM_FREEZE_P=0.10, MLEM_FREEZE_T=60;   // 🧊 Mlem Cat: 10% đóng băng địch 1s mỗi cú liếm trúng
// 👻 đang bị Giám Ngục (ma đen Scared Dog) hút: chậm dồn theo nhịp dame (10%, 15%, 20%... tối đa 90%) — KHÔNG hiện VFX làm chậm
function _soulSlowMul(u){ return ((u && u._soulT>0) ? 1-Math.min(0.9,u._soulSlow||0) : 1)*_slColdMul(u); }   // ❄️ × mùa đông của Stalin Cat (meme + mọi quân triệu hồi, js/stalin-fx.js)
function _mlemSlowMul(f){ const n=f._mlemStacks||0; return n>0 ? Math.max(0.02, Math.pow(0.95,n)) : 1; }
