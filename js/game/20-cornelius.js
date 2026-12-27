
// ===================== 🍳 CORNELIUS =====================
// Phi chảo liên tục (50 dame/cái). Con địch nào ăn đủ 8 chảo → mở khoá "sẵn sàng bị nấu" (có dấu 🍳 trên đầu).
// Lần tới Cornelius áp sát nó: 1 cái CHẢO KHỔNG LỒ hiện ra ngay dưới chân nó + chữ "LET HIM COOK" bật lên, địch
// đứng trong chảo bị lắc tới lắc lui theo quán tính của chảo, trong chảo có đồ ăn và lửa cháy, nấu trong 2.5s
// rồi ăn 300 dame.
// ⚠️ chữ LET HIM COOK KHÔNG đẩy qua floatTexts: loop() xoá sạch mọi floatText không phải số dame mỗi frame.
const CN_THROW_CD=92;          // ~1.53s / 1 chảo (anh giảm tốc ra đòn 15% 11/11: 78/0.85; trước 1.3s)
const CN_PAN_SPD=7.5, CN_PAN_DMG=60, CN_UNLOCK_HITS=8;
const CN_COOK_T=150;           // 2.5s nấu
const CN_COOK_DMG=300;
const CN_NEAR=46;              // "tới gần": khoảng hở giữa 2 thân dưới mức này là bắt đầu nấu
const CN_FOODS=['🥓','🍅','🧅','🥕','🍄','🌶️','🍖','🥚'];
let cnPans=[];                 // chảo đang bay: {x,y,vx,vy,rot,owner,team,life}
let cnCooks=[];                // chảo khổng lồ đang nấu: {f,e,t,x,y,R,sway}
let cnTexts=[];                // chữ LET HIM COOK: {x,y,t,life,scl}
// 🍳 ảnh chảo user gửi (489×360, đã xoá nền). Số đo đo thẳng trên pixel của chính ảnh:
//   • khung có hình: x 42→406, y 76→259 (cán nằm góc trên-trái)
//   • MIỆNG CHẢO (elip): tâm (259,153), bán trục ngang 141, dọc 35 — lòng chảo sáng từ y=118 tới ~188 ở cột giữa
// Chảo khổng lồ: vẽ nguyên ảnh DƯỚI meme, rồi vẽ lại đúng phần nằm dưới mép trước của miệng chảo ĐÈ LÊN meme
// → con bị nấu (và đồ ăn) nhìn như đang nằm TRONG lòng chảo.
const CN_WOK_IMG=new Image(); CN_WOK_IMG.src='assets/img/cornelius/CN_WOK_IMG.webp';
// 🍳 chảo NÉM riêng (user gửi pan.png 148×148, phần có hình x 9→138, y 7→138)
const CN_PAN_IMG=new Image(); CN_PAN_IMG.src='assets/img/cornelius/CN_PAN_IMG.webp';
const CN_PAN_BOX={ x:9, y:7, w:129, h:131 };
const CN_WOK={ W:489, H:360, bx0:42, by0:76, bx1:406, by1:259, cx:259, cy:153, rx:141, ry:35, hx:52, hy:82 };   // hx,hy = đầu cán chảo (chỗ cầm)
function _cnPanImg(f){
  return (CN_WOK_IMG.complete && CN_WOK_IMG.naturalWidth) ? CN_WOK_IMG : null;
}
const CN_THROW_LEAN_T=16;       // ~0.27s: ngả tới rồi hồi lại mỗi lần ném chảo
function _cnTick(f){
  if(f.dead) return;
  if(f._cnThrowT>0) f._cnThrowT--;
  // đang nấu ai thì thôi không phi thêm (đứng nấu)
  if(cnCooks.some(c=>c.f===f)) return;
  // 🍳 địch đã mở khoá + mình áp sát → dựng chảo khổng lồ ngay dưới chân nó
  for(const e of fighters){
    if(e.dead || e.team===f.team || !e._cnReady) continue;
    const gap=Math.hypot(e.x-f.x,e.y-f.y)-f.size-e.size;
    if(gap<=CN_NEAR){ _cnStartCook(f,e); return; }
  }
  f._cnCD=(f._cnCD===undefined?30:f._cnCD)-1;
  if(f._cnCD>0 || f.stun>2) return;
  const tg=_findClosestEnemy(f.team, f.x, f.y);
  if(!tg) return;
  f._cnCD=CN_THROW_CD;
  const ang=Math.atan2(tg.y-f.y, tg.x-f.x);
  cnPans.push({ x:f.x+Math.cos(ang)*f.size*0.7, y:f.y+Math.sin(ang)*f.size*0.7,
    vx:Math.cos(ang)*CN_PAN_SPD, vy:Math.sin(ang)*CN_PAN_SPD, rot:0, owner:f, team:f.team, life:140 });
  f.actionState='attack'; f.actionTimer=14; f.attackAvatarTimer=14;
  f._cnThrowT=CN_THROW_LEAN_T;                  // 🍳 ngả người tới trước theo cú ném
}
// 🍳 CHẢO XÓC có vật lý thật: mọi thứ trong chảo (đồ ăn + chính con meme địch) là HẠT, sống trong hệ toạ độ
// gắn với chảo. Chảo đẩy tới / giật lên theo nhịp xóc → trong hệ đó mọi hạt chịu thêm lực quán tính = −gia tốc
// của chảo, nên đồ ăn bị hất văng lên trễ nhịp rồi rơi lại vào lòng chảo (va vào mặt cong, nảy nhẹ, trượt về giữa).
// Con meme nặng hơn nên văng ít hơn đồ ăn.
// Toạ độ trong chảo: gốc = tâm miệng chảo, x sang phải, y hướng XUỐNG. Mặt lòng chảo: y = _cnBowl(x).
const CN_FOOD_KIND=[                       // [màu, kiểu vẽ, số lượng]
  ['#e8a24a','rice',46], ['#d9913a','rice',20], ['#66bb6a','pea',9], ['#ffd54f','corn',9],
  ['#ff7043','cube',7],  ['#c0604a','bacon',5], ['#ffffff','egg',1] ];
function _cnBowl(c,lx){ const u=lx/c.R; return c.D*(1-u*u); }
function _cnStartCook(f,e){
  e._cnReady=false; e._cnHits=0;
  if(_bmChan(e)){ e.takeDamage(CN_COOK_DMG,f); addShake(8,12); return; }   // 🥊 Boxing Cat miễn khống chế: không bị xóc chảo, ăn thẳng dame
  const R=Math.max(e.size*1.7, 64);
  // 🍳 cán chảo quay về PHÍA Cornelius đang đứng (ảnh gốc cán nằm bên TRÁI → Cornelius ở bên phải thì lật chảo)
  const c={ f, e, t:0, x:e.x, y:e.y+e.size*0.35, R, D:R*0.2, ox:0, oy:0, pox:0, poy:0, ppox:0, ppoy:0, tilt:0, fl:(f.x>e.x?-1:1),
            sd:Math.random()*99, parts:[] };
  for(const [col,kind,n] of CN_FOOD_KIND) for(let k=0;k<n;k++){
    const lx=(Math.random()*2-1)*R*0.72;
    c.parts.push({ lx, ly:_cnBowl(c,lx)-Math.random()*R*0.1, vx:0, vy:0, col, kind,
      sz:(kind==='egg'?0.3:kind==='bacon'?0.11:kind==='cube'?0.065:kind==='rice'?0.045:0.05)*R, rot:Math.random()*6, heavy:kind==='egg'?0.7:1 });
  }
  c.meme={ lx:0, ly:c.D*0.55, vx:0, vy:0 };    // chính con meme địch — hạt nặng
  cnCooks.push(c);
  _cnHold(c);                                   // ⚡ dịch chuyển tức thì ra đúng chỗ cầm cán chảo
  { const _ck=AUDIO_SAMPLES['cn_cook']?.cloneNode();   // 🔥 tiếng nấu — file đã tăng tốc sẵn vừa đúng 2.5s, phát đúng tốc 1.0
    if(_ck){ _ck.volume=1; _ck.playbackRate=1; _mixRoute(_ck); _ck.play().catch(()=>{}); c.sfx=_ck; } }
  cnTexts.push({ x:e.x, y:e.y-R*1.15, t:0, life:96, seed:Math.random()*Math.PI*2 });
  addShake(6,10);
}
// 1 bước vật lý cho 1 hạt trong hệ toạ độ chảo
// toạ độ thế giới của ĐẦU CÁN chảo — theo đúng chảo đang xóc/nghiêng, Cornelius đứng đó cầm chảo
function _cnHandlePos(c){
  const k=c.R/CN_WOK.rx, sc=0.6+0.4*Math.min(1,c.t/8);
  const lx=(CN_WOK.hx-CN_WOK.cx)*k*sc, ly=(CN_WOK.hy-CN_WOK.cy)*k*sc;
  const cs=Math.cos(c.tilt||0), sn=Math.sin(c.tilt||0);
  const fl=c.fl||1;
  return { x:c.x+fl*((c.ox||0)+lx*cs-ly*sn), y:c.y+(c.oy||0)+lx*sn+ly*cs };
}
// Cornelius đứng yên ở đầu cán, tay giữ chảo → xóc theo chảo (thân lắc nhẹ theo nhịp)
function _cnHold(c){
  const f=c.f, h=_cnHandlePos(c);
  const fl=c.fl||1;
  f.x=h.x-fl*f.size*0.55; f.y=h.y+f.size*0.35; f.vx=0; f.vy=0;   // đứng ngay sau cán, về phía mình
  f._cnHold=2; f._cnHoldTilt=fl*(c.tilt||0)*0.8;
}
function _cnStep(c, q, ax, ay, mass){
  const g=0.34;
  q.vx += (-ax)*mass; q.vy += g + (-ay)*mass;       // trọng lực + lực quán tính do chảo tăng tốc
  q.lx += q.vx; q.ly += q.vy;
  const lim=c.R*1.25; if(q.lx>lim){ q.lx=lim; q.vx*=-0.3; } else if(q.lx<-lim){ q.lx=-lim; q.vx*=-0.3; }
  const by=_cnBowl(c,q.lx);
  if(q.ly>by){                                        // chạm lòng chảo → đẩy ra mặt cong, nảy nhẹ, ma sát
    const nx=2*c.D*q.lx/(c.R*c.R), nl=Math.hypot(nx,1), ux=nx/nl, uy=1/nl;
    const vn=q.vx*ux+q.vy*uy;
    if(vn>0){ q.vx-=1.25*vn*ux; q.vy-=1.25*vn*uy; }
    q.vx*=0.94; q.vy*=0.94; q.ly=by;
  }
}
// chạy mỗi tick ở loop() (cả khi Cornelius đang bị choáng: chảo đã phi ra / đang nấu vẫn phải chạy tiếp)
function _cnWorldTick(){
  // chảo bay
  for(let i=cnPans.length-1;i>=0;i--){
    const p=cnPans[i];
    if(!p.owner || p.owner.dead){ cnPans.splice(i,1); continue; }
    p.x+=p.vx; p.y+=p.vy; p.rot+=0.42; p.life--;
    let hit=false;
    const pr=p.owner.size*0.42;
    for(const _arr of _hpSummonArrays()){                       // ⚠️ summon trước, fighter sau (quy tắc chung)
      for(const u of _arr){
        if(u.dead||u.hp<=0||u.team===p.team) continue;
        if(Math.hypot(u.x-p.x,u.y-p.y) < (u.size||20)+pr){ _summonTakeDamage(u, CN_PAN_DMG, p._smBy||p.owner, false, false, null, true); hit=true; break; }
      }
      if(hit) break;
    }
    if(!hit) for(const o of fighters){
      if(o.dead||o.team===p.team) continue;
      if(Math.hypot(o.x-p.x,o.y-p.y) < o.size+pr){
        if(!p._smBy && _smCanParry(o)){   // ⚔️ Cheems gạt bật chảo → bay ngược về Cornelius, đổi sang phe Cheems
          const _b=_smAimBack(o,p.owner,p.x,p.y,Math.hypot(p.vx,p.vy)*1.15); p.vx=_b.vx; p.vy=_b.vy; p._smBy=o; p.team=o.team; p.life=Math.max(p.life,90);
          _smParryFx(o,p.x,p.y); break;
        }
        o.takeDamage(CN_PAN_DMG, p._smBy||p.owner);
        if(!p._smBy && !cnCooks.some(c=>c.e===o)){
          o._cnHits=(o._cnHits||0)+1;
          if(o._cnHits>=CN_UNLOCK_HITS && !o._cnReady){ o._cnReady=true; playSample('cn_ready',1.0); }   // 🍳 đủ 8 chảo → sẵn sàng bị nấu + "let him cook"
        }
        hit=true; break;
      }
    }
    if(hit){ playSample('cn_pan_hit',1.0); _hitParticles(p.x,p.y,'#9e9e9e',6); cnPans.splice(i,1); continue; }   // 🍳 BOONG! tiếng chảo PUBG
    if(p.life<=0 || p.x<-60||p.x>W+60||p.y<-60||p.y>H+60) cnPans.splice(i,1);
  }
  // chảo khổng lồ đang nấu
  for(let i=cnCooks.length-1;i>=0;i--){
    const c=cnCooks[i], e=c.e;
    if(!e || e.dead || !c.f || c.f.dead){ if(e){ e._cnCookT=0; e._cnTilt=0; } cnCooks.splice(i,1); continue; }
    c.t++;
    // 🍳 động tác xóc: đẩy chảo tới rồi GIẬT ngược về + hất lên thật nhanh (đúng kiểu đảo cơm rang), 0.67s/lần
    const T=40, ph=(c.t%T)/T, ramp=Math.min(1,c.t/14);
    c.ppox=c.pox; c.ppoy=c.poy; c.pox=c.ox; c.poy=c.oy;
    c.ox = Math.sin(ph*Math.PI*2)*c.R*0.16*ramp;
    c.oy = -Math.exp(-Math.pow((ph-0.55)/0.07,2))*c.R*0.26*ramp;
    c.tilt = Math.sin(ph*Math.PI*2-0.6)*0.16*ramp;
    const ax=c.ox-2*c.pox+c.ppox, ay=c.oy-2*c.poy+c.ppoy;   // gia tốc chảo (sai phân bậc 2)
    for(const q of c.parts){ _cnStep(c,q,ax,ay,q.heavy); q.rot+=q.vx*0.08; }
    _cnHold(c);                                 // Cornelius cầm cán, xóc theo chảo
    _cnStep(c,c.meme,ax,ay,0.75);
    // con meme địch nằm đúng chỗ hạt của nó (chân ở mặt hạt), nghiêng theo vận tốc ngang
    e.x=c.x+(c.fl||1)*(c.ox+c.meme.lx); e.y=c.y+c.oy+c.meme.ly-e.size*0.55; e.vx=0; e.vy=0;
    e.stun=Math.max(e.stun||0,2); e._cnCookT=2;
    e._cnTilt=(c.fl||1)*Math.max(-0.55,Math.min(0.55, c.meme.vx*0.09 + c.tilt*0.8));
    if(c.t>=CN_COOK_T){
      e._cnCookT=0; e._cnTilt=0; e.y=c.y-e.size*0.35;
      e.takeDamage(CN_COOK_DMG, c.f);
      addShake(8,12);
      cnCooks.splice(i,1);
    }
  }
  for(const o of fighters){ if(o._cnCookT>0 && !cnCooks.some(c=>c.e===o)) o._cnCookT--; }
}
// cái chảo (vẽ tay, hoặc ảnh user up ở ô "Chảo")
function _cnDrawPanShape(x,y,R,rot,im){
  ctx.save(); ctx.translate(x,y); ctx.rotate(rot);
  if(im===CN_WOK_IMG){
    const sw=CN_WOK.bx1-CN_WOK.bx0, sh=CN_WOK.by1-CN_WOK.by0, w=R*2.6, h=w*sh/sw;
    ctx.drawImage(im, CN_WOK.bx0,CN_WOK.by0,sw,sh, -w/2,-h/2, w,h); ctx.restore(); return; }
  if(im){ const w=R*2.6, h=w*im.naturalHeight/im.naturalWidth; ctx.drawImage(im,-w*0.38,-h/2,w,h); ctx.restore(); return; }
  ctx.fillStyle='#3e2723'; ctx.fillRect(R*0.85,-R*0.13,R*1.25,R*0.26);           // cán gỗ
  ctx.fillStyle='#212121'; ctx.beginPath(); ctx.arc(0,0,R,0,Math.PI*2); ctx.fill(); // lòng chảo
  ctx.strokeStyle='#616161'; ctx.lineWidth=Math.max(1.5,R*0.12); ctx.stroke();      // vành
  ctx.fillStyle='rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(-R*0.25,-R*0.25,R*0.45,0,Math.PI*2); ctx.fill();
  ctx.restore();
}
// vẽ 1 hạt đồ ăn (toàn hình khối đơn giản, không gradient/shadow → rẻ)
function _cnDrawFood(q,x,y){
  ctx.save(); ctx.translate(x,y); ctx.rotate(q.rot); ctx.fillStyle=q.col;
  const z=q.sz;
  if(q.kind==='rice'){ ctx.beginPath(); ctx.ellipse(0,0,z*1.4,z*0.55,0,0,Math.PI*2); ctx.fill(); }
  else if(q.kind==='pea'||q.kind==='corn'){ ctx.beginPath(); ctx.arc(0,0,z,0,Math.PI*2); ctx.fill(); }
  else if(q.kind==='cube'){ ctx.fillRect(-z,-z,z*2,z*2); }
  else if(q.kind==='bacon'){ ctx.fillRect(-z*1.3,-z*0.55,z*2.6,z*1.1); ctx.fillStyle='#f3c7b6'; ctx.fillRect(-z*1.3,-z*0.1,z*2.6,z*0.25); }
  else if(q.kind==='egg'){ ctx.beginPath(); ctx.ellipse(0,0,z,z*0.7,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#ffb300'; ctx.beginPath(); ctx.arc(z*0.1,0,z*0.36,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
}
// dưới chân meme: lửa dưới đáy + lòng chảo + đồ ăn
function _cnDrawUnder(){
  const now=Date.now();
  for(const c of cnCooks){
    const R=c.R, X=c.x+(c.fl||1)*c.ox, Y=c.y+c.oy, ap=Math.min(1,c.t/8), sc=0.6+0.4*ap;
    // 🔥 lửa bốc lên quanh đáy chảo
    ctx.save(); ctx.globalCompositeOperation='lighter';
    for(let j=0;j<16;j++){
      const t=((now/360)+j/16)%1, u=(j/16)*2-1;
      const fx=c.x+u*R*0.8, fy=c.y+c.D+R*0.34 - t*R*0.55;
      ctx.globalAlpha=(1-t)*0.75;
      ctx.fillStyle= t<0.3 ? '#fff59d' : t<0.65 ? '#ff9800' : '#e53935';
      ctx.beginPath(); ctx.arc(fx+Math.sin(now/140+j)*R*0.05, fy, R*0.15*(1-t*0.6)*sc, 0, Math.PI*2); ctx.fill();
    }
    ctx.restore();
    ctx.save(); ctx.translate(X,Y); ctx.scale(c.fl||1,1); ctx.rotate(c.tilt); ctx.scale(sc,sc);   // lật ngang nếu Cornelius đứng bên phải
    const _wk=_cnPanImg(c.f);
    if(_wk){                                       // nguyên cái chảo (ảnh), miệng chảo trùng gốc toạ độ
      const k=R/CN_WOK.rx;
      ctx.drawImage(_wk, -CN_WOK.cx*k, -CN_WOK.cy*k, CN_WOK.W*k, CN_WOK.H*k);
    } else {                                       // lòng chảo phía sau (vẽ tay, khi ảnh chưa nạp)
      ctx.fillStyle='#161616'; ctx.beginPath(); ctx.ellipse(0,0,R,R*0.3,0,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#262626'; ctx.beginPath(); ctx.ellipse(0,R*0.02,R*0.9,R*0.24,0,0,Math.PI*2); ctx.fill();
    }
    // đồ ăn (hạt nào đang bay khỏi chảo vẫn vẽ bình thường)
    for(const q of c.parts) _cnDrawFood(q, q.lx, q.ly);
    ctx.restore();
  }
}
// trên meme: thành chảo PHÍA TRƯỚC che bớt nửa dưới đồ ăn + con meme → nhìn như đang nằm TRONG chảo
function _cnDrawFront(){
  for(const c of cnCooks){
    const R=c.R, X=c.x+(c.fl||1)*c.ox, Y=c.y+c.oy, sc=0.6+0.4*Math.min(1,c.t/8);
    ctx.save(); ctx.translate(X,Y); ctx.scale(c.fl||1,1); ctx.rotate(c.tilt); ctx.scale(sc,sc);
    const _wk=_cnPanImg(c.f);
    if(_wk){
      const k=R/CN_WOK.rx, ry=CN_WOK.ry*k;
      ctx.save();
      ctx.beginPath(); ctx.moveTo(-R*1.6,0);
      ctx.ellipse(0,0,R,ry,0,Math.PI,0,true);          // mép trước của miệng chảo (nửa elip phía dưới)
      ctx.lineTo(R*1.6,0); ctx.lineTo(R*1.6,R*2); ctx.lineTo(-R*1.6,R*2); ctx.closePath(); ctx.clip();
      ctx.drawImage(_wk, -CN_WOK.cx*k, -CN_WOK.cy*k, CN_WOK.W*k, CN_WOK.H*k);
      ctx.restore(); ctx.restore(); continue;
    }
    // quai tròn bên trái + cán gỗ dài bên phải
    ctx.strokeStyle='#111'; ctx.lineWidth=R*0.07;
    ctx.beginPath(); ctx.ellipse(-R*1.08,R*0.12,R*0.16,R*0.11,0,0,Math.PI*2); ctx.stroke();
    ctx.fillStyle='#111'; ctx.save(); ctx.translate(R*0.95,R*0.05); ctx.rotate(-0.55);
    ctx.fillRect(0,-R*0.05,R*0.45,R*0.1); ctx.fillStyle='#6d4c41'; ctx.fillRect(R*0.42,-R*0.07,R*0.62,R*0.14); ctx.restore();
    // thành chảo phía trước: nửa dưới miệng chảo nối xuống đáy cong
    ctx.fillStyle='#1b1b1b';
    ctx.beginPath(); ctx.moveTo(-R,0);
    ctx.ellipse(0,0,R,R*0.3,0,Math.PI,0,true);                 // mép miệng phía trước
    ctx.quadraticCurveTo(R*0.9,R*0.95, 0,R*0.98);
    ctx.quadraticCurveTo(-R*0.9,R*0.95, -R,0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle='#4a4a4a'; ctx.lineWidth=Math.max(1.5,R*0.035);
    ctx.beginPath(); ctx.ellipse(0,0,R,R*0.3,0,0,Math.PI); ctx.stroke();   // vành sáng
    ctx.fillStyle='rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.ellipse(-R*0.45,R*0.5,R*0.28,R*0.12,-0.3,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }
}
// trên meme: chảo đang bay, dấu 🍳 trên đầu con đã mở khoá, chữ LET HIM COOK
function _cnDrawOver(){
  for(const p of cnPans){
    if(CN_PAN_IMG.complete && CN_PAN_IMG.naturalWidth){
      const d=p.owner.size*1.14;               // chảo ném (0.95 → +20%)
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot);
      ctx.drawImage(CN_PAN_IMG, CN_PAN_BOX.x,CN_PAN_BOX.y,CN_PAN_BOX.w,CN_PAN_BOX.h, -d/2,-d/2, d, d*CN_PAN_BOX.h/CN_PAN_BOX.w);
      ctx.restore();
    } else _cnDrawPanShape(p.x,p.y,p.owner.size*0.36,p.rot,_cnPanImg(p.owner));
  }
  // 🍳 thanh tích chảo trên đầu địch: trúng chảo nào là icon 🍳 đầy thêm 1/8 (lấp dần từ dưới lên); đủ 8 thì
  // icon đầy hẳn, phát sáng và rung nhẹ = sẵn sàng bị nấu
  const _sp=_emojiSprite('🍳',64), now=Date.now();
  if(_sp) for(const o of fighters){
    if(o.dead) continue;
    const n=o._cnReady ? CN_UNLOCK_HITS : Math.min(CN_UNLOCK_HITS, o._cnHits||0);
    if(n<=0 || cnCooks.some(c=>c.e===o)) continue;
    const d=o.size*0.7, full=n>=CN_UNLOCK_HITS;
    let x=o.x-d/2, y=_footY2(o)-4;
    if(full){ x+=Math.sin(now/38)*d*0.05; y+=Math.cos(now/47)*d*0.04; }        // rung nhẹ
    ctx.save();
    if(full){                                                                // quầng sáng vàng phập phồng
      const pr=0.75+0.25*Math.sin(now/160);
      ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.55*pr; ctx.fillStyle='#ffca28';
      ctx.beginPath(); ctx.arc(x+d/2, y+d/2, d*0.62, 0, Math.PI*2); ctx.fill();
      ctx.globalAlpha=0.3*pr; ctx.beginPath(); ctx.arc(x+d/2, y+d/2, d*0.85, 0, Math.PI*2); ctx.fill();
      ctx.globalCompositeOperation='source-over';
    }
    ctx.globalAlpha=0.25; ctx.drawImage(_sp, x, y, d, d);                    // phần còn trống: icon mờ
    ctx.globalAlpha=1;
    const fh=d*n/CN_UNLOCK_HITS;                                             // phần đã đầy: lấp từ dưới lên
    ctx.beginPath(); ctx.rect(x, y+d-fh, d, fh); ctx.clip();
    ctx.drawImage(_sp, x, y, d, d);
    ctx.restore();
  }
  for(let i=cnTexts.length-1;i>=0;i--){
    const t=cnTexts[i]; t.t++;
    if(t.t>=t.life){ cnTexts.splice(i,1); continue; }
    const p=t.t/t.life;
    let scale, alpha=1;
    if(p<0.15) scale=(p/0.15)*1.3;
    else if(p<0.28) scale=1.3-((p-0.15)/0.13)*0.3;
    else if(p<0.75) scale=1.0;
    else { const q=(p-0.75)/0.25; scale=1+q*0.4; alpha=1-q; }
    ctx.save();
    ctx.globalAlpha=alpha; ctx.translate(t.x, t.y); ctx.rotate(Math.sin(t.seed)*0.12); ctx.scale(scale,scale);
    const fs=Math.round(26*(W/480));
    ctx.font=`900 ${fs}px Impact, 'Arial Black', sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.lineJoin='round'; ctx.lineWidth=fs*0.22; ctx.strokeStyle='#1a1a1a'; ctx.strokeText('LET HIM COOK', 0, 0);
    ctx.fillStyle='#ffca28'; ctx.fillText('LET HIM COOK', 0, 0);
    ctx.restore();
  }
}
