
// ==================== 🦅🛰️ FLYING CAT (làm lại) — 3 VỆ TINH ====================
// 3 bản sao thu nhỏ của chính nó (cỡ 20% avatar) bay vòng quanh. Quỹ đạo NỞ DẦN ra rồi THU VỀ, lặp lại; xa nhất
// = ×4 tầm cận chiến của nó (thân + MELEE_REACH). Càng xa quay càng nhanh — tốc góc tỉ lệ với bán kính, trung bình
// ~1 vòng/giây. Vệ tinh cắt XUYÊN qua địch: 40 mỗi lần chạm (1 lần mỗi lượt đi qua, rời ra rồi chạm lại mới tính tiếp).
const FC_SAT_N=3, FC_SAT_DMG=40, FC_SAT_CYCLE=240;   // 4s một nhịp nở ra → thu về
const FC_SAT_K=0.6;     // bán kính vệ tinh = 0.6 × cỡ người (gấp 3 bản cũ 0.2) — dùng chung cho hình vẽ và vùng gây dame
const FC_SAT_SPIN=0.5;  // tốc quay = 50% bản cũ
function _fcSatRange(f){ const mn=f.size*(1.15+FC_SAT_K-0.2), mx=(f.size+MELEE_REACH)*4; return [mn,mx]; }   // vòng gần nhất nới ra đúng phần vệ tinh to lên → không đè lên người
function _fcSatTick(f){
  if(f.dead) return;
  const [mn,mx]=_fcSatRange(f);
  f._fcSatT=(f._fcSatT||0)+1;
  const ph=(f._fcSatT%FC_SAT_CYCLE)/FC_SAT_CYCLE;          // 0→1
  const k=0.5-0.5*Math.cos(ph*Math.PI*2);                  // 0 → 1 → 0 mượt
  const R=mn+(mx-mn)*k;
  const Ravg=(mn+mx)/2;
  f._fcSatA=(f._fcSatA||0) + (Math.PI*2/60)*(R/Ravg)*FC_SAT_SPIN;   // xa → quay nhanh; trung bình 0.5 vòng/giây
  f._fcSatR=R;
  if(!f._fcSatIn) f._fcSatIn=[new Set(),new Set(),new Set()];
  const sr=f.size*FC_SAT_K;                                 // bán kính vệ tinh
  const targets=[]; for(const arr of _hpSummonArrays()) for(const u of arr) if(!u.dead && u.hp>0 && u.team!==f.team) targets.push(u);
  for(const o of fighters) if(!o.dead && o.team!==f.team) targets.push(o);
  for(let i=0;i<FC_SAT_N;i++){
    const a=f._fcSatA+i*Math.PI*2/FC_SAT_N, sx=f.x+Math.cos(a)*R, sy=f.y+Math.sin(a)*R;
    const inS=f._fcSatIn[i];
    for(const u of targets){
      const touch=Math.hypot(u.x-sx,u.y-sy) < sr+(u.size||20);
      if(touch && !inS.has(u)){ inS.add(u); u.takeDamage(FC_SAT_DMG, f); }
      else if(!touch && inS.has(u)) inS.delete(u);        // đã xuyên ra khỏi người → lần chạm sau tính tiếp
    }
  }
}
function _fcSatDraw(){
  for(const f of fighters){
    if(f.type!=='flyingcat' || f.dead || f._fcSatR===undefined) continue;
    const im=avatarImgs[f.slotIdx], ok=im && im.complete && im.naturalWidth>0;
    const d=f.size*2*FC_SAT_K;                              // đường kính vệ tinh (×3 bản cũ)
    for(let i=0;i<FC_SAT_N;i++){
      const a=f._fcSatA+i*Math.PI*2/FC_SAT_N, sx=f.x+Math.cos(a)*f._fcSatR, sy=f.y+Math.sin(a)*f._fcSatR;
      ctx.save(); ctx.translate(sx,sy); ctx.rotate(a+Math.PI/2);
      if(ok){ const asp=im.naturalWidth/im.naturalHeight, w=asp>=1?d:d*asp, h=asp>=1?d/asp:d;
        ctx.drawImage(_stickerMask(im), 0,0,im.naturalWidth,im.naturalHeight, -w/2,-h/2, w,h); }
      else ctx.drawImage(_emojiSprite('🦅',200), -d/2,-d/2, d,d);
      ctx.restore();
    }
  }
}
let _sdMirrorBusy=false;
// 🖼️ ẢNH MẶC ĐỊNH user gửi (thư mục wolf/): dùng khi ô upload tương ứng còn TRỐNG — upload vào ô thì ảnh upload thắng.
// Đã cắt sát viền trong suốt + thu về tối đa 360px. Hướng đo bằng pixel: nòng súng chĩa TRÁI, sói quay mặt TRÁI.
const SD_ART={
  cupid: (()=>{ const i=new Image(); i.src='assets/img/susdog/SD_CUPID.webp'; return i; })(),   // cupid.png 316×360
  wolf: (()=>{ const i=new Image(); i.src='assets/img/susdog/SD_WOLF.webp'; return i; })(),   // wolf.png 360×304
  doctor: (()=>{ const i=new Image(); i.src='assets/img/susdog/SD_DOCTOR.webp'; return i; })(),   // doctor.png 303×360
  guard: (()=>{ const i=new Image(); i.src='assets/img/susdog/SD_GUARD.webp'; return i; })(),   // protecter.png 360×357
  witch: (()=>{ const i=new Image(); i.src='assets/img/susdog/SD_WITCH.webp'; return i; })(),   // witch.png 319×360
  hunter: (()=>{ const i=new Image(); i.src='assets/img/susdog/SD_HUNTER.webp'; return i; })(),   // hunter.png 237×360
  gun: (()=>{ const i=new Image(); i.src='assets/img/susdog/SD_GUN.webp'; return i; })(),   // gun.png 360×247
};
let sdActors=[];   // dân làng / ma sói đang hiện trên sân (chỉ là hình + hẹn giờ hành động)
let sdFx=[];       // 🎬 hiệu ứng phụ: vết cào sói, lửa nòng súng, khiên loé, lọ vỡ, tim nổ, dấu thập hồi máu…
let sdBanner=null; // 📜 băng chữ quản trò lúc chuyển ngày/đêm
// vẽ ảnh theo CHIỀU CAO cố định (mọi dân làng cao bằng nhau, không phụ thuộc ảnh dọc/ngang)
function _sdDrawArtH(im, em, h){
  if(im){ const w=h*im.naturalWidth/im.naturalHeight; ctx.drawImage(_stickerMask(im), 0,0,im.naturalWidth,im.naturalHeight, -w/2,-h/2, w,h); }
  else ctx.drawImage(_emojiSprite(em,200), -h/2,-h/2, h, h); }
function _sdHeart(x,y,r,col){ ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x,y+r*0.35); ctx.bezierCurveTo(x+r*1.1,y-r*0.45,x+r*0.45,y-r*1.25,x,y-r*0.45); ctx.bezierCurveTo(x-r*0.45,y-r*1.25,x-r*1.1,y-r*0.45,x,y+r*0.35); ctx.fill(); }
function _sdFxPush(o){ sdFx.push(Object.assign({t:0},o)); }
let sdProjs=[];    // lọ thuốc, khẩu súng, mũi tên thần tình yêu đang bay
let sdZzz=[];      // chữ Zzz bay lên lúc Sus Dog ngủ — CHỈ LÀ HÌNH, không gây dame (khác Zzz của Snooze Cat)
function _sdSpawnZzz(f){
  sdZzz.push({owner:f, x:f.x+(Math.random()-0.5)*f.size*0.5, y:f.y-f.size*0.9, t:0, T:60,
    drift:(Math.random()-0.5)*0.6, text:['z','Z','Zzz'][Math.floor(Math.random()*3)]});
}
// địch gần nhất là MEME thật (không tính lính triệu hồi) — ma sói/lọ độc/mũi tên đều nhắm vào meme địch
function _sdFoe(f){
  let best=null, bd=1e9;
  for(const o of fighters){ if(o.team===f.team || o.dead) continue;
    const d=Math.hypot(o.x-f.x,o.y-f.y); if(d<bd){ bd=d; best=o; } }
  return best;
}
const SD_FIRST_NIGHT_AT=120;   // vào trận CHƯA tính ngày/đêm: đúng 2s sau trời mới tối lần đầu, hết đêm đầu mới vào chu kỳ
// 🐺🌕 sói hú lúc trăng lên — giữ tham chiếu (_sdHowlSfx) vì tiếng dài ~5s: chết / thoát ra menu / pause phải tắt được
function _sdHowl(f){
  if(f._sdHowlSfx){ _stopLoopAudio(f._sdHowlSfx); f._sdHowlSfx=null; }
  const a=AUDIO_SAMPLES['sd_howl']?.cloneNode();
  if(a){ a.volume=1; _mixRoute(a); try{ a.play().catch(()=>{}); }catch(e){} f._sdHowlSfx=a; }
}
function _sdCycle(f){
  if(f.dead) return;
  if(!f._sdStarted){
    f._sdPreT=(f._sdPreT||0)+1;
    if(f._sdPreT>=SD_FIRST_NIGHT_AT){
      f._sdStarted=true; f._sdNight=true; f._sdT=0; f._sdEventDone=false; f._sdSkyT=0; f._sdDay=1; sdBanner={text:'NIGHT FALLS…', sub:'🌙 NIGHT 1', col:'#b3c1ff', t:0, T:110};
      _sdHowl(f);                   // 🐺 trăng lên → sói hú
      f._sdWaitT=0;
    }
    return;
  }
  f._sdT=(f._sdT||0)+1;
  if(f._sdSkyT!==undefined) f._sdSkyT++;
  let _flip=false;
  if(f._sdNight){
    if(!f._sdEventDone){ if(f._sdT>=Math.round(SD_WOLF_AT_S*_egTps())){ f._sdEventDone=true; f._sdWaitT=0; _sdWerewolf(f); } }   // 🐺 trời vừa tối 0.5s → sói lao ra
    if(f._sdT>=Math.round(SD_NIGHT_S*_egTps())) _flip=true;
  } else {
    if(f._sdT===SD_EVENT_AT && !f._sdEventDone){ f._sdEventDone=true; _sdDayBuff(f); }
    if(f._sdT>=SD_DAY_T) _flip=true;
  }
  if(_flip){
    f._sdNight=!f._sdNight; f._sdT=0; f._sdEventDone=false; f._sdSkyT=0; f._sdWaitT=0;
    if(f._sdNight){ f._sdDay=(f._sdDay||1)+1; sdBanner={text:'NIGHT FALLS…', sub:'🌙 NIGHT '+f._sdDay, col:'#b3c1ff', t:0, T:110}; }
    else sdBanner={text:'THE VILLAGE WAKES UP', sub:'☀️ DAY '+(f._sdDay||1), col:'#ffe08a', t:0, T:110};
    if(f._sdNight) _sdHowl(f);
  }
}
// 🌑 ĐÊM XUỐNG: Sus Dog lùi dần về mép sàn gần nhất rồi LẨN HẲN vào bóng tối (hoá bóng đen rồi biến mất) — con sói lao ra từ
//    đúng phía đó (nó hoá sói). Trời sáng thì từ bóng tối hiện ra lại tại chỗ. Lúc đã chìm hẳn thì RỜI SÀN thật (_sdGone):
//    không nhận dame, không bị nhắm, không va chạm.
const SD_HIDE_T=50, SD_SHOW_T=30;
function _sdHideStart(f){ f._sdHide={t:0, t2:0, out:false, x0:f.x, side:(f.x<W/2?-1:1)}; }
function _sdHideTick(f){
  const h=f._sdHide; if(!h) return;
  if(h.out){ if(++h.t2>=SD_SHOW_T) f._sdHide=null; return; }
  if(h.t<SD_HIDE_T){ h.t++; const p=h.t/SD_HIDE_T, e=p<0.5?2*p*p:1-Math.pow(-2*p+2,2)/2, hx=h.side<0?f.size*0.9:W-f.size*0.9;
    f.x=h.x0+(hx-h.x0)*e; f.vx=0; f.vy=0; }
}
// 🌑 đã lẩn HẲN vào bóng tối ban đêm = rời khỏi sàn: không nhận dame, không bị nhắm, không va chạm thân với ai
function _sdGone(f){ return !!(f && ((f.type==='susdog' && f._sdHide && _sdHideK(f)>=0.999) || f._cyAir || (f._mk && _mkGone(f)))); }   // (🟡 + Chiyo-chichi đang khuất trên trời / cận mặt chiêu cuối: không bị nhắm, không ăn đòn)
function _sdHideK(f){   // 0 = bình thường → 1 = chìm hẳn trong bóng tối
  const h=f && f._sdHide; if(!h) return 0;
  if(h.out) return Math.max(0,1-h.t2/SD_SHOW_T);
  const p=Math.max(0,(h.t/SD_HIDE_T-0.35)/0.65); return p*p*(3-2*p);   // lùi được 1 đoạn mới bắt đầu chìm
}
function _sdWerewolf(f){
  const e=_sdFoe(f); if(!e) return;
  const ox=(_worldOX||0)+e.size*2.5;                       // xuất phát NGOÀI khung nhìn
  const fromLeft = e.x < W/2;   // lao ra từ mép GẦN địch (đường vồ ngắn, đêm gọn)
  sdActors.push({kind:'wolf', owner:f, target:e, x:fromLeft ? -ox : W+ox, y:e.y, t:0, bites:0, vx:0, vy:0, fl:!fromLeft});
  floatTexts.push({x:e.x,y:e.y-e.size-26,text:'🐺 WEREWOLF',color:'#ff5252',life:60,big:true});
}
const SD_CARD_HOLD=60;   // 🃏 lật bài xong GIỮ mặt bài thêm 1s cho kịp nhìn hình (user: "lật nhanh quá k kịp xem")
function _sdDayBuff(f){
  // 🎲 vai nào ĐÃ RA rồi thì tỉ lệ ra lại GIẢM 10% (nhân 0.9) và giữ vậy tới hết trận; ra thêm lần nữa lại
  // giảm tiếp 10%. Trọng số riêng từng trận (gắn trên chính con Sus Dog), hết trận là sạch.
  if(!f._sdRoleW){ f._sdRoleW={}; for(const ro of SD_ROLES) f._sdRoleW[ro.k]=ro.w; }
  const _tong=SD_ROLES.reduce((a,ro)=>a+f._sdRoleW[ro.k],0);
  let r=Math.random()*_tong, role=SD_ROLES[SD_ROLES.length-1];
  for(const ro of SD_ROLES){ const _w=f._sdRoleW[ro.k]; if(r<_w){ role=ro; break; } r-=_w; }
  f._sdRoleW[role.k]*=0.9;
  const _e0=_sdFoe(f); let side=_e0 ? (_e0.x>=f.x?-1:1) : ((f.x<W/2)?1:-1);   // đứng SAU LƯNG Sus Dog (không chắn giữa nó với địch)…
  if(f.x+side*f.size*1.75 < f.size || f.x+side*f.size*1.75 > W-f.size) side=-side;   // …sát mép sàn thì đứng phía bên kia
  sdActors.push({kind:'npc', role, owner:f, side, x:f.x+side*f.size*1.75, y:f.y, t:0, done:false});
  floatTexts.push({x:f.x,y:f.y-f.size-26,text:role.em+' '+role.name,color:role.col,life:60,big:true});
}
// hành động của dân làng — gọi đúng 1 lần khi họ vừa hiện xong
function _sdNpcAct(a){
  const f=a.owner, e=_sdFoe(f);
  switch(a.role.k){
    case 'doctor':
      // 🧪 ném BÌNH MÁU (dùng chung ảnh bình máu của Wind Guy) bay vòng cung sang — rơi trúng mới hồi 100
      sdProjs.push({kind:'healjar', from:{x:a.x,y:a.y}, to:f, t:0, T:28, onHit:(u)=>{
        u.hp=Math.min(u.maxHp, u.hp+100);
        _healFloat(u.x,u.y,u.size,100,u); _healSfx(100);
        spawnParticles(u.x,u.y,'#69f0ae',14,false,true); _sdFxPush({k:'cross', o:u, T:40}); }});
      break;
    case 'guard':
      f._sdShield=2;
      spawnParticles(f.x,f.y,'#90caf9',14,false,true);
      break;
    case 'witch':
      sdProjs.push({kind:'potion', col:'#29b6f6', from:{x:a.x,y:a.y}, to:f, t:0, T:32, onHit:(u)=>{
        u._sdWitchSave=true; spawnParticles(u.x,u.y,'#29b6f6',16,false,true); _sdFxPush({k:'splash', x:u.x, y:u.y, s:u.size, col:'41,182,246', T:22}); }});
      if(e) sdProjs.push({kind:'potion', col:'#e53935', hostile:true, src:f, from:{x:a.x,y:a.y}, to:e, t:0, T:32, onHit:(u)=>{
        u._sdPoison=f; u._sdPoisonCD=60; spawnParticles(u.x,u.y,'#e53935',16,false,true); _sdFxPush({k:'splash', x:u.x, y:u.y, s:u.size, col:'118,255,3', T:22});
        floatTexts.push({x:u.x,y:u.y-u.size-22,text:'☠️ POISON',color:'#76ff03',life:50,big:true}); }});
      break;
    case 'hunter':
      // 🔫 tung hẳn khẩu súng bay vòng cung cao về phía Sus Dog — rơi ĐÚNG vào tư thế cầm trước mặt (xem vẽ 'gun')
      sdProjs.push({kind:'gun', from:{x:a.x,y:a.y}, to:f, t:0, T:40, onHit:(u)=>{ u._sdGun=3; u._sdGunCD=12; }});
      break;
    case 'cupid':
      if(e){
        const link={owner:f, target:e, arrived:0};
        for(const u of [f,e]) sdProjs.push({kind:'arrow', from:{x:a.x,y:a.y}, to:u, t:0, T:16, onHit:()=>{
          if(++link.arrived===2){ f._sdLink=e; f._sdLinkT=300; } }});
      }
      break;
  }
}
// cập nhật dân làng / ma sói / đồ bay — gọi trong vòng tick của loop() (cùng nhịp với update())
function _sdTick(){
  for(let i=sdActors.length-1;i>=0;i--){
    const a=sdActors[i]; a.t++;
    if(!a.owner || a.owner.dead){ sdActors.splice(i,1); continue; }
    if(a.kind==='npc'){
      // 🧑‍🌾 dân làng hiện SÁT MÉP Sus Dog (bám theo nó), dùng skill 1 phát rồi biến mất — cả lượt gói trong ~2s
      a.x=a.owner.x+(a.side||1)*a.owner.size*1.75; a.y=a.owner.y;
      if(a.t===30+SD_CARD_HOLD && !a.done){ a.done=true; _sdNpcAct(a); }
      if(a.t>=120+SD_CARD_HOLD) sdActors.splice(i,1);
      continue;
    }
    // 🐺 ma sói: VỒ LƯỚT THẲNG QUA địch — chạm là 200 sát thương rồi chạy tuốt ra khỏi màn, KHÔNG dừng lại cắn.
    // Hướng lao được chốt 1 lần lúc xuất hiện (nhắm vị trí địch khi đó) nên nó lướt theo đường thẳng, không bẻ lái bám đuôi.
    const e=a.target, sz=(e?e.size:40)*2.2;
    if(!a.vx){
      const _tx=(e&&!e.dead)?e.x:W/2, _ty=(e&&!e.dead)?e.y:H/2;
      const _d0=Math.hypot(_tx-a.x,_ty-a.y)||1;
      a.vx=(_tx-a.x)/_d0*18; a.vy=(_ty-a.y)/_d0*18;
    }
    a.x+=a.vx; a.y+=a.vy;
    a.fl = a.vx<0;
    (a.trail||(a.trail=[])).push([a.x,a.y]); if(a.trail.length>5) a.trail.shift();   // bóng mờ khi lao
    if(!a.bites && e && !e.dead && Math.hypot(e.x-a.x, e.y-a.y) < e.size+sz*0.35){
      e.takeDamage(200, a.owner);
      a.bites=1; a.lunge=10;
      _sdFxPush({k:'claw', x:e.x, y:e.y, s:e.size, T:26, dir:a.vx<0?-1:1}); spawnParticles(e.x,e.y,'#b71c1c',16,false,false); addShake(8,12);   // 🐺 3 vết cào đỏ
    }
    { const ox=(_worldOX||0)+sz*1.5, oy=(_worldOY||0)+sz*1.5;
      if(a.x<-ox || a.x>W+ox || a.y<-oy || a.y>H+oy){ sdActors.splice(i,1); continue; } }
    if(a.lunge>0) a.lunge--;
  }
  for(let i=sdProjs.length-1;i>=0;i--){
    const p=sdProjs[i]; p.t++;
    if(!p.to || p.to.dead){ sdProjs.splice(i,1); continue; }
    if(p.t>=p.T && p.hostile && !p._smBy && _smCanParry(p.to)){   // ⚔️ Cheems chém bật lọ độc → bay ngược về Sus Dog, độc tính cho Cheems
      const c=p.to; p._smBy=c; p.from={x:c.x,y:c.y}; p.to=p.src; p.t=0;
      p.onHit=(u)=>{ u._sdPoison=c; u._sdPoisonCD=60; spawnParticles(u.x,u.y,'#e53935',16,false,true); };
      _smParryFx(c,c.x,c.y); continue;
    }
    if(p.t>=p.T){ p.onHit(p.to); sdProjs.splice(i,1); }
  }
  for(let i=sdFx.length-1;i>=0;i--){ const x=sdFx[i]; if(++x.t>=x.T) sdFx.splice(i,1); }
  if(sdBanner && ++sdBanner.t>=sdBanner.T) sdBanner=null;
  for(let i=sdZzz.length-1;i>=0;i--){
    const z=sdZzz[i]; z.t++; z.y-=0.9; z.x+=z.drift;
    if(z.t>=z.T || !z.owner || z.owner.dead) sdZzz.splice(i,1);
  }
  // 💘 hết giờ nối dây thần tình yêu
  for(const f of fighters){
    if(f.type!=='susdog') continue;
    if((f._sdLinkT||0)>0){ f._sdLinkT--; if(f._sdLinkT<=0 || !f._sdLink || f._sdLink.dead){ f._sdLink=null; f._sdLinkT=0; } }
  }
}
// mức tối của màn (0..1) — tăng/giảm dần 20 tick lúc chuyển pha. Có nhiều Sus Dog thì lấy mức tối nhất.
function _sdDarkLevel(){
  let lv=0;
  for(const f of fighters){
    if(f.type!=='susdog' || f.dead) continue;
    const k=Math.min(1,(f._sdSkyT===undefined?20:f._sdSkyT)/20);
    lv=Math.max(lv, f._sdNight ? k : 1-k);
  }
  return lv;
}
// ☁️ mây mỏng trôi lững lờ dưới trăng/mặt trời — vài cụm đốm tròn mờ, dùng chung cho cả ngày lẫn đêm
function _sdDrawClouds(cx, cy0, sz, a, col){
  const tm=Date.now()/1000;
  ctx.save();
  for(let c=0;c<3;c++){
    const cxx=cx+(c-1)*sz*0.62+Math.sin(tm*0.35+c*2.1)*sz*0.12, cyy=cy0+sz*(0.30+0.08*(c%2));
    for(let k=0;k<5;k++){
      const px=cxx+(k-2)*sz*0.13, py=cyy-Math.sin((k/4)*Math.PI)*sz*0.07, r=sz*(0.13+0.05*Math.sin(k*1.7+c));
      const g=ctx.createRadialGradient(px,py,0,px,py,r);
      g.addColorStop(0,`rgba(${col},${0.55*a})`); g.addColorStop(1,`rgba(${col},0)`);
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(px,py,r,0,Math.PI*2); ctx.fill();
    }
  }
  ctx.restore();
}
// ☀️ MẶT TRỜI vẽ tay (không dùng emoji): quầng nắng toả → vành ngoài cam → lõi trắng loá, kèm tia nắng
// xoay chậm và dài ngắn theo nhịp. Tất cả vẽ cộng sáng ('lighter') cho ra chất nắng chói.
function _sdDrawSun(cx, cy, r, a){
  const tm=Date.now()/1000;
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  // quầng nắng loang rộng
  { const g=ctx.createRadialGradient(cx,cy,r*0.2,cx,cy,r*2.3);
    g.addColorStop(0,`rgba(255,214,120,${0.42*a})`);
    g.addColorStop(0.45,`rgba(255,168,50,${0.16*a})`);
    g.addColorStop(1,'rgba(255,140,0,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,r*2.3,0,Math.PI*2); ctx.fill(); }
  // tia nắng: 12 tia nhọn, xoay chậm, dài ngắn so le và đập nhẹ theo thời gian
  ctx.translate(cx,cy); ctx.rotate(tm*0.18);
  for(let i=0;i<12;i++){
    const ang=i/12*Math.PI*2;
    const len=r*(1.35+(i%2?0.28:0.06)+Math.sin(tm*1.6+i)*0.09);
    const w=r*0.13;
    ctx.save(); ctx.rotate(ang);
    const g=ctx.createLinearGradient(r*0.75,0,len,0);
    g.addColorStop(0,`rgba(255,226,150,${0.55*a})`); g.addColorStop(1,'rgba(255,170,40,0)');
    ctx.fillStyle=g;
    ctx.beginPath(); ctx.moveTo(r*0.75,-w); ctx.lineTo(len,0); ctx.lineTo(r*0.75,w); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.rotate(-tm*0.18); ctx.translate(-cx,-cy);
  // đĩa mặt trời: vành cam → vàng → lõi trắng
  { const g=ctx.createRadialGradient(cx-r*0.18,cy-r*0.18,r*0.05,cx,cy,r);
    g.addColorStop(0,`rgba(255,255,255,${0.98*a})`);
    g.addColorStop(0.42,`rgba(255,238,150,${0.95*a})`);
    g.addColorStop(0.82,`rgba(255,193,60,${0.9*a})`);
    g.addColorStop(1,`rgba(255,150,30,${0.75*a})`);
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
}
// LỚP TỐI + trời đêm kiểu GAME MA SÓI (vẽ TRƯỚC meme nên meme vẫn sáng rõ): màn xanh đen + tối góc, sao lấp lánh,
// sương mù trôi sát sàn, TRĂNG TRÒN vẽ tay mọc ở góc phải trên (không đè thanh máu). Ngày: nắng vàng rạng đông.
const _SD_STARS=Array.from({length:34},(_,i)=>({x:((i*97)%100)/100, y:((i*53)%38)/100, r:0.6+((i*31)%10)/10, ph:i*1.7}));
function _sdDrawMoon(cx,cy,r,a){
  ctx.save(); ctx.globalAlpha=a;
  { const g=ctx.createRadialGradient(cx,cy,r*0.6,cx,cy,r*3.2); g.addColorStop(0,'rgba(200,215,255,0.35)'); g.addColorStop(0.4,'rgba(150,170,255,0.12)'); g.addColorStop(1,'rgba(120,140,255,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,r*3.2,0,Math.PI*2); ctx.fill(); }   // quầng trăng
  { const g=ctx.createRadialGradient(cx-r*0.3,cy-r*0.3,r*0.1,cx,cy,r); g.addColorStop(0,'#ffffff'); g.addColorStop(0.55,'#eef1ff'); g.addColorStop(1,'#c5cdf2');
    ctx.fillStyle=g; ctx.shadowColor='rgba(190,205,255,0.9)'; ctx.shadowBlur=r*0.8; ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.fill(); ctx.shadowBlur=0; }
  ctx.fillStyle='rgba(150,160,205,0.35)';   // vết lõm trên mặt trăng
  for(const [dx,dy,rr] of [[-0.3,-0.15,0.22],[0.25,0.2,0.16],[0.05,-0.4,0.1],[-0.1,0.38,0.12],[0.42,-0.18,0.08]]){ ctx.beginPath(); ctx.arc(cx+dx*r,cy+dy*r,rr*r,0,Math.PI*2); ctx.fill(); }
  ctx.restore(); }
function _sdDrawSky(){
  const dk=_sdDarkLevel(), tm=Date.now()/1000;
  if(dk>0.001){
    ctx.save(); ctx.globalAlpha=0.62*dk; ctx.fillStyle='#060b2a'; ctx.fillRect(-W, -H, W*3, H*3); ctx.restore();
    ctx.save(); const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.35,W/2,H/2,Math.max(W,H)*0.85);   // tối 4 góc
    vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,`rgba(4,2,18,${0.45*dk})`); ctx.fillStyle=vg; ctx.fillRect(-W,-H,W*3,H*3); ctx.restore();
    ctx.save();   // ✨ sao lấp lánh
    for(const st of _SD_STARS){ const tw=0.45+0.55*Math.abs(Math.sin(tm*1.3+st.ph)); ctx.globalAlpha=dk*tw*0.9; ctx.fillStyle='#e8edff';
      ctx.beginPath(); ctx.arc(st.x*W, st.y*H, st.r, 0, Math.PI*2); ctx.fill(); }
    ctx.restore();
    ctx.save();   // 🌫️ sương mù trôi sát sàn
    for(let k=0;k<4;k++){ const x=((tm*14*(k%2?1:-0.7)+k*170)%(W+300))-150, y=H*(0.78+0.06*k), rx=W*0.38, ry=H*0.07;
      const g=ctx.createRadialGradient(x,y,0,x,y,rx); g.addColorStop(0,`rgba(170,185,230,${0.16*dk})`); g.addColorStop(1,'rgba(170,185,230,0)');
      ctx.fillStyle=g; ctx.save(); ctx.translate(x,y); ctx.scale(1,ry/rx); ctx.beginPath(); ctx.arc(0,0,rx,0,Math.PI*2); ctx.restore(); ctx.fill(); }
    ctx.restore();
  }
  for(const f of fighters){
    if(f.type!=='susdog' || f.dead || f._sdSkyT===undefined) continue;
    const t=f._sdSkyT, k=Math.min(1,t/45);
    if(f._sdNight){
      const r=W*0.065, y=H*0.13+(1-k)*H*0.08;   // trăng mọc lên góc phải trên
      _sdDrawMoon(W*0.84, y, r, k);
      _sdDrawClouds(W*0.84, y-r*0.6, r*3.2, k*0.8, '120,130,170');
    } else {
      if(t>110) continue;
      const a=Math.max(0,Math.min(1,t>80?(110-t)/30:k));
      ctx.save(); ctx.globalAlpha=0.22*a; ctx.fillStyle='#ffcf6b'; ctx.fillRect(-W,-H,W*3,H*3); ctx.restore();   // 🌅 nắng rạng đông
      _sdDrawSun(W*0.84, H*0.14+(1-k)*H*0.08, W*0.06, a);
      _sdDrawClouds(W*0.84, H*0.14, W*0.18, a, '255,244,225');
    }
    break;
  }
}
// ngôi sao quỷ nhỏ (cùng kiểu vẽ của Evil Larry: sao ngược 1 nét 0→2→4→1→3→0 trong vòng tròn, đỏ máu)
function _sdDrawPentagram(cx,cy,r){
  const V=[]; for(let i=0;i<5;i++){ const a=Math.PI/2+i*(Math.PI*2/5); V.push([cx+Math.cos(a)*r, cy+Math.sin(a)*r]); }
  const path=()=>{ ctx.beginPath(); ctx.moveTo(V[0][0],V[0][1]); for(const i of [2,4,1,3,0]) ctx.lineTo(V[i][0],V[i][1]);
    ctx.moveTo(cx+r,cy); ctx.arc(cx,cy,r,0,Math.PI*2); };
  ctx.save(); ctx.lineJoin='round'; ctx.lineCap='round';
  ctx.strokeStyle='#5b0000'; ctx.lineWidth=Math.max(2,r*0.22); path(); ctx.stroke();
  ctx.strokeStyle='#c62828'; ctx.lineWidth=Math.max(1,r*0.09); path(); ctx.stroke();
  ctx.restore();
}
function _sdDrawPotion(x,y,s,col,rot){
  ctx.save(); ctx.translate(x,y); ctx.rotate(rot);
  ctx.fillStyle=col; ctx.strokeStyle='#1a1a1a'; ctx.lineWidth=Math.max(1,s*0.1);
  ctx.beginPath(); ctx.arc(0,s*0.18,s*0.5,0,Math.PI*2); ctx.fill(); ctx.stroke();          // bầu lọ
  ctx.fillStyle='#eceff1'; ctx.fillRect(-s*0.16,-s*0.62,s*0.32,s*0.4); ctx.strokeRect(-s*0.16,-s*0.62,s*0.32,s*0.4); // cổ lọ
  ctx.fillStyle='#8d6e63'; ctx.fillRect(-s*0.2,-s*0.78,s*0.4,s*0.18);                    // nút bần
  ctx.restore();
}
// vẽ dân làng / ma sói / đồ bay / dây hồng / sao bất tử / súng cầm tay — vẽ SAU meme (nằm trên)
// 🎨 PHONG CÁCH GAME MA SÓI: lá bài vai trò lật ra, mắt sói rình trong đêm, vết cào, khiên lục giác, dây tình yêu có tim chạy…
function _sdDrawCard(cw,ch,front,role,owner){
  const r=cw*0.1;
  ctx.save(); ctx.shadowColor='rgba(0,0,0,0.55)'; ctx.shadowBlur=10; ctx.shadowOffsetY=3;
  ctx.beginPath(); ctx.roundRect(-cw/2,-ch/2,cw,ch,r);
  if(!front){ const g=ctx.createLinearGradient(0,-ch/2,0,ch/2); g.addColorStop(0,'#3a1d6e'); g.addColorStop(1,'#12082b'); ctx.fillStyle=g; }
  else { const g=ctx.createLinearGradient(0,-ch/2,0,ch/2); g.addColorStop(0,'#fbf1d9'); g.addColorStop(1,'#e9d3a6'); ctx.fillStyle=g; }
  ctx.fill(); ctx.shadowBlur=0; ctx.shadowOffsetY=0;
  ctx.lineWidth=Math.max(2,cw*0.06); ctx.strokeStyle='#d4a63a'; ctx.stroke();
  ctx.lineWidth=1; ctx.strokeStyle='rgba(212,166,58,0.6)'; ctx.beginPath(); ctx.roundRect(-cw/2+cw*0.08,-ch/2+cw*0.08,cw-cw*0.16,ch-cw*0.16,r*0.6); ctx.stroke();
  if(!front){   // mặt sau: trăng + sói + sao
    ctx.fillStyle='#f1f3ff'; ctx.beginPath(); ctx.arc(0,-ch*0.12,cw*0.26,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#3a1d6e'; ctx.beginPath(); ctx.arc(cw*0.1,-ch*0.16,cw*0.22,0,Math.PI*2); ctx.fill();
    ctx.drawImage(_emojiSprite('🐺',120), -cw*0.22, ch*0.02, cw*0.44, cw*0.44);
    ctx.fillStyle='#ffe082'; for(const [x,y] of [[-0.3,-0.36],[0.32,-0.3],[-0.26,0.3],[0.3,0.36]]){ ctx.beginPath(); ctx.arc(x*cw,y*ch,cw*0.025,0,Math.PI*2); ctx.fill(); }
  } else {      // mặt trước: chân dung vai + dải tên
    ctx.save(); ctx.beginPath(); ctx.roundRect(-cw/2+cw*0.1,-ch/2+cw*0.1,cw-cw*0.2,ch*0.66,r*0.5); ctx.clip();
    ctx.fillStyle='rgba(120,90,40,0.12)'; ctx.fillRect(-cw/2,-ch/2,cw,ch);
    ctx.translate(0,-ch*0.12); _sdDrawArtH(_sdSlotImg(role.slot(),owner,role.art), role.em, ch*0.6); ctx.restore();
    ctx.fillStyle=role.col; ctx.fillRect(-cw/2+cw*0.04, ch*0.27, cw-cw*0.08, ch*0.15);
    ctx.font=`${Math.max(6,Math.round(cw*0.13))}px "Press Start 2P",monospace`; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillStyle='#1b1030'; ctx.fillText(role.name, 0, ch*0.345);
  }
  ctx.restore(); }
function _sdDraw(){
  const tm=Date.now()/1000;
  for(const f of fighters){
    if(f.type!=='susdog' || f.dead) continue;
    // 👀 MẮT SÓI rình ở mép sàn ngay trước lúc ma sói vồ (đêm, ~0.8s trước sự kiện) — chớp mắt thỉnh thoảng
    const _eyeT=f._sdT-Math.round((SD_WOLF_AT_S-SD_WOLF_EYES_S)*_egTps());
    if(f._sdNight && !f._sdEventDone && _eyeT>=0){   // 0.3s cuối trước lúc sói lao ra
      const e=_sdFoe(f);
      if(e){ const fromLeft=e.x<W/2, ex=fromLeft?16:W-16, ey=e.y-e.size*0.15, a=Math.min(1,_eyeT/8);
        ctx.save(); ctx.globalCompositeOperation='lighter';
        for(const dx of [-13,13]){ const g=ctx.createRadialGradient(ex+dx,ey,0,ex+dx,ey,24); g.addColorStop(0,`rgba(255,50,30,${0.95*a})`); g.addColorStop(0.35,`rgba(255,20,0,${0.45*a})`); g.addColorStop(1,'rgba(255,0,0,0)');
          ctx.fillStyle=g; ctx.beginPath(); ctx.arc(ex+dx,ey,24,0,Math.PI*2); ctx.fill();
          ctx.fillStyle=`rgba(255,240,210,${a})`; ctx.beginPath(); ctx.ellipse(ex+dx,ey,5,2.8,dx<0?0.3:-0.3,0,Math.PI*2); ctx.fill(); }
        ctx.restore(); } }
    // 💘 DÂY TÌNH YÊU: sợi dây hồng võng xuống + đung đưa, phát sáng, tim chạy dọc từ Sus Dog sang con bị nối
    if(f._sdLink && !f._sdLink.dead){
      const L=f._sdLink, mx=(f.x+L.x)/2, my=(f.y+L.y)/2+30+Math.sin(tm*3)*8, P=t=>[(1-t)*(1-t)*f.x+2*(1-t)*t*mx+t*t*L.x,(1-t)*(1-t)*f.y+2*(1-t)*t*my+t*t*L.y];
      ctx.save(); ctx.lineCap='round';
      for(const [w,c] of [[6,'rgba(255,79,163,0.18)'],[2.4,'rgba(255,120,190,0.85)']]){ ctx.lineWidth=w; ctx.strokeStyle=c; ctx.beginPath(); ctx.moveTo(f.x,f.y); ctx.quadraticCurveTo(mx,my,L.x,L.y); ctx.stroke(); }
      for(let k=0;k<4;k++){ const t=((tm*0.6+k/4)%1), q=P(t); _sdHeart(q[0],q[1],5,'#ff4fa3'); }
      ctx.restore(); }
    // 🛡️ KHIÊN BẢO VỆ: bong bóng lục giác xanh bọc quanh Sus Dog + số lần chặn còn lại
    if((f._sdShield||0)>0){
      const R=f.size*1.3, pu=0.75+0.25*Math.sin(tm*4);
      ctx.save(); ctx.translate(f.x,f.y);
      const g=ctx.createRadialGradient(0,0,R*0.55,0,0,R); g.addColorStop(0,'rgba(120,190,255,0)'); g.addColorStop(1,`rgba(120,190,255,${0.32*pu})`);
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,R,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle=`rgba(170,215,255,${0.55*pu})`; ctx.lineWidth=1;
      const hs=R*0.28; for(let row=-3;row<=3;row++) for(let col=-3;col<=3;col++){ const x=col*hs*1.5, y=row*hs*1.732+(col%2?hs*0.866:0); if(Math.hypot(x,y)>R-hs*0.6) continue;
        ctx.beginPath(); for(let v=0;v<6;v++){ const a=v*Math.PI/3; ctx.lineTo(x+Math.cos(a)*hs*0.5,y+Math.sin(a)*hs*0.5); } ctx.closePath(); ctx.stroke(); }
      ctx.lineWidth=2; ctx.strokeStyle=`rgba(200,230,255,${0.9*pu})`; ctx.beginPath(); ctx.arc(0,0,R,0,Math.PI*2); ctx.stroke();
      for(let k=0;k<f._sdShield;k++) ctx.drawImage(_emojiSprite('🛡️',80), -R*0.95+k*16, -R-6, 14, 14);
      ctx.restore(); }
    // ⛧ ngôi sao quỷ trên đầu khi đang giữ buff bất tử của phù thuỷ / đang bất tử (phát sáng nhẹ)
    if(f._sdWitchSave || (f._cgInvT||0)>0){ const _r=f.size*0.32; ctx.save(); ctx.shadowColor='#ff1744'; ctx.shadowBlur=10+6*Math.sin(tm*5); _sdDrawPentagram(f.x, _footY2(f)+_r-2, _r); ctx.restore(); }
    // 🔫 súng thợ săn đưa — cầm bên cạnh, chĩa về phía địch
    if((f._sdGun||0)>0){
      const e=_sdFoe(f), ang=e?Math.atan2(e.y-f.y,e.x-f.x):0, gs=f.size*1.2;
      ctx.save(); ctx.translate(f.x+Math.cos(ang)*f.size*0.95, f.y+Math.sin(ang)*f.size*0.95);
      ctx.rotate(ang); ctx.scale(-1,1); if(Math.cos(ang)<0) ctx.scale(1,-1);
      _sdDrawArt(_sdSlotImg(rageAttackAvatarImgs,f,'gun'), '🔫', gs);
      ctx.restore(); }
  }
  // ☠️ con nào dính độc lọ đỏ: sủi bọt xanh liên tục
  for(const u of fighters){ if(!u._sdPoison || u.dead) continue;
    ctx.save(); for(let k=0;k<4;k++){ const ph=(tm*0.9+k/4)%1, x=u.x+Math.sin(k*2.3+tm*1.7)*u.size*0.45, y=u.y-u.size*0.2-ph*u.size*1.2, r=u.size*0.07*(1.2-ph*0.6);
      ctx.globalAlpha=0.75*(1-ph); ctx.fillStyle='rgba(118,255,3,0.55)'; ctx.strokeStyle='rgba(40,120,0,0.9)'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); ctx.stroke(); }
    ctx.restore(); }
  // 😴 chữ Zzz khi ngủ — vẽ y kiểu Zzz của Snooze Cat (viền đen + chữ trắng xanh quầng sáng), mờ dần lúc tan
  for(const z of sdZzz){
    ctx.save();
    ctx.globalAlpha=Math.min(1,(z.T-z.t)/20);
    ctx.font=`bold ${12+Math.sin(Date.now()/100)*2}px "Press Start 2P",monospace`;
    ctx.translate(z.x,z.y); ctx.rotate(Math.sin(Date.now()/200)*0.2);
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.strokeStyle='#000'; ctx.lineWidth=4; ctx.lineJoin='round'; ctx.strokeText(z.text,0,0);
    ctx.fillStyle='#e3f2fd'; ctx.shadowColor='#42a5f5'; ctx.shadowBlur=14; ctx.fillText(z.text,0,0);
    ctx.restore();
  }
  for(const a of sdActors){
    if(a.kind==='npc'){
      // 🃏 LẬT BÀI VAI TRÒ: lá bài hiện ra (mặt sau trăng + sói) → lật → chân dung + tên vai → nổ lấp lánh, dân làng bước ra
      const own=a.owner, ch=own.size*3.0, cw=ch*0.68, h=own.size*2.1;
      const T=a.t>=26+SD_CARD_HOLD ? a.t-SD_CARD_HOLD : Math.min(a.t,25);   // thời gian "rút gọn": đứng yên ở mặt bài suốt SD_CARD_HOLD
      if(a.t<26+SD_CARD_HOLD){
        const k=Math.min(1,a.t/6), p=Math.max(0,Math.min(1,(a.t-8)/12)), sx=Math.max(0.04,Math.abs(Math.cos(p*Math.PI)));
        ctx.save(); ctx.translate(a.x, a.y-own.size*0.15-(1-k)*12); ctx.scale(sx*k, k); _sdDrawCard(cw,ch,p>=0.5,a.role,own); ctx.restore();
      } else {
        const k=Math.min(1,(T-26)/6), fade=T>100?Math.max(0,(120-T)/20):1;
        if(T<34){ ctx.save(); ctx.globalAlpha=1-(T-26)/8; ctx.globalCompositeOperation='lighter';
          for(let i=0;i<10;i++){ const an=i/10*Math.PI*2, d=(T-26)*4; _arStar(a.x+Math.cos(an)*d, a.y-own.size*0.15+Math.sin(an)*d, 4, '#ffe082'); } ctx.restore(); }
        ctx.save(); ctx.globalAlpha=fade; ctx.translate(a.x, a.y); ctx.scale(0.4+0.6*k, 0.4+0.6*k);
        _sdDrawArtH(_sdSlotImg(a.role.slot(),own,a.role.art), a.role.em, h);
        ctx.restore();
        ctx.save(); ctx.globalAlpha=fade*k; ctx.font='7px "Press Start 2P",monospace'; ctx.textAlign='center'; ctx.lineWidth=3; ctx.strokeStyle='#120a24';
        ctx.strokeText(a.role.name, a.x, a.y+h*0.58); ctx.fillStyle=a.role.col; ctx.fillText(a.role.name, a.x, a.y+h*0.58); ctx.restore();
      }
    } else {
      // 🐺 MA SÓI: to, quầng đỏ, bóng mờ phía sau lúc lao
      const hgt=(a.target?a.target.size:40)*2.6*(a.lunge>0?1.1:1), im=_sdSlotImg(skill1AvatarImgs,a.owner,'wolf');
      for(let k=0;k<(a.trail?a.trail.length-1:0);k++){ const q=a.trail[k]; ctx.save(); ctx.globalAlpha=0.08+0.06*k; ctx.translate(q[0],q[1]); if(!a.fl) ctx.scale(-1,1); _sdDrawArtH(im,'🐺',hgt); ctx.restore(); }
      ctx.save(); ctx.translate(a.x,a.y); if(!a.fl) ctx.scale(-1,1);
      ctx.shadowColor='rgba(255,30,30,0.8)'; ctx.shadowBlur=18; _sdDrawArtH(im,'🐺',hgt);
      ctx.restore();
    }
  }
  for(const p of sdProjs){
    const u=Math.min(1,p.t/p.T), tx=p.to.x, ty=p.to.y;
    const x=p.from.x+(tx-p.from.x)*u, y=p.from.y+(ty-p.from.y)*u;
    if(p.kind==='arrow'){
      // 💘 mũi tên thần tình yêu: thân hồng, đầu tim nhọn, lông đuôi trắng + tim nhỏ bay theo sau
      const ang=Math.atan2(ty-p.from.y, tx-p.from.x), L=p.to.size*1.5;
      for(let k=1;k<=3;k++){ const uu=Math.max(0,u-k*0.08); _sdHeart(p.from.x+(tx-p.from.x)*uu, p.from.y+(ty-p.from.y)*uu, 4-k*0.8, `rgba(255,105,180,${0.7-k*0.18})`); }
      ctx.save(); ctx.translate(x,y); ctx.rotate(ang);
      ctx.strokeStyle='#ff4fa3'; ctx.lineWidth=Math.max(2,L*0.06); ctx.lineCap='round'; ctx.shadowColor='#ff80c0'; ctx.shadowBlur=8;
      ctx.beginPath(); ctx.moveTo(-L*0.5,0); ctx.lineTo(L*0.32,0); ctx.stroke();
      ctx.fillStyle='#ff1f8f'; ctx.beginPath(); ctx.moveTo(L*0.52,0); ctx.lineTo(L*0.3,-L*0.11); ctx.lineTo(L*0.36,0); ctx.lineTo(L*0.3,L*0.11); ctx.closePath(); ctx.fill();
      ctx.fillStyle='#ffffff'; for(const sg of [-1,1]){ ctx.beginPath(); ctx.moveTo(-L*0.5,0); ctx.lineTo(-L*0.36,sg*L*0.1); ctx.lineTo(-L*0.3,0); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    } else {
      const arcY=y-Math.sin(u*Math.PI)*p.to.size*2.2;         // bay vòng cung rồi rơi xuống đúng người
      if(p.kind==='potion'){
        // 🧪 lọ phù thuỷ to + phát sáng + vệt lấp lánh
        const rgb=p.col==='#e53935'?'229,57,53':'41,182,246';
        ctx.save(); ctx.globalCompositeOperation='lighter';
        for(let k=1;k<=4;k++){ const uu=Math.max(0,u-k*0.05), xx=p.from.x+(tx-p.from.x)*uu, yy=p.from.y+(ty-p.from.y)*uu-Math.sin(uu*Math.PI)*p.to.size*2.2; ctx.fillStyle=`rgba(${rgb},${0.28-k*0.05})`; ctx.beginPath(); ctx.arc(xx,yy,p.to.size*(0.32-k*0.04),0,Math.PI*2); ctx.fill(); }
        const g=ctx.createRadialGradient(x,arcY,0,x,arcY,p.to.size*0.8); g.addColorStop(0,`rgba(${rgb},0.55)`); g.addColorStop(1,`rgba(${rgb},0)`); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,arcY,p.to.size*0.8,0,Math.PI*2); ctx.fill();
        ctx.restore();
        _sdDrawPotion(x, arcY, p.to.size*0.7, p.col, u*Math.PI*3);
      }
      else if(p.kind==='healjar'){
        const im=WG_ITEM_HEALING_IMG;
        if(im.complete && im.naturalWidth>0){
          const h=p.to.size*1.35, w=h*im.naturalWidth/im.naturalHeight;
          ctx.save(); ctx.translate(x,arcY); ctx.rotate(u*Math.PI*2); ctx.shadowColor='#69f0ae'; ctx.shadowBlur=12;
          ctx.drawImage(im, -w/2,-h/2, w,h); ctx.restore();
        } else _sdDrawPotion(x, arcY, p.to.size*0.6, '#e53935', u*Math.PI*2);
      }
      else {
        // 🔫 bay tới ĐÚNG chỗ cầm súng (trước mặt Sus Dog, chĩa về địch); 30% quãng cuối thôi xoay, khớp vào đúng góc cầm
        const f=p.to, e=_sdFoe(f), ang=e?Math.atan2(e.y-f.y,e.x-f.x):0;
        const hx=f.x+Math.cos(ang)*f.size*0.95, hy=f.y+Math.sin(ang)*f.size*0.95;
        const gx=p.from.x+(hx-p.from.x)*u, gy=p.from.y+(hy-p.from.y)*u - Math.sin(u*Math.PI)*f.size*3.0;
        const gs=f.size*(1.05+0.15*u);
        const spin=u*Math.PI*4, blend=Math.max(0,(u-0.7)/0.3), r=spin*(1-blend)+ang*blend;
        ctx.save(); ctx.translate(gx,gy); ctx.rotate(r); ctx.scale(-1,1);
        if(blend>0.5 && Math.cos(ang)<0) ctx.scale(1,-1);
        _sdDrawArt(_sdSlotImg(rageAttackAvatarImgs,f,'gun'), '🔫', gs); ctx.restore();
      }
    }
  }
  // 🎬 hiệu ứng phụ
  for(const x of sdFx){ const u=x.t/x.T;
    ctx.save();
    if(x.k==='claw'){   // 🐺 3 vết cào đỏ rạch chéo, hiện lần lượt rồi mờ
      ctx.translate(x.x,x.y); ctx.scale(x.dir,1); ctx.lineCap='round';
      for(let i=0;i<3;i++){ const pr=Math.min(1,Math.max(0,(x.t-i*2)/6)); if(pr<=0) continue; const off=(i-1)*x.s*0.32, len=x.s*1.6;
        ctx.globalAlpha=1-Math.max(0,(u-0.5)/0.5);
        for(const [w,c] of [[x.s*0.16,'rgba(40,0,0,0.85)'],[x.s*0.08,'#ff2a2a']]){ ctx.lineWidth=w; ctx.strokeStyle=c; ctx.beginPath(); ctx.moveTo(-len/2+off*0.3,-len/2+off); ctx.quadraticCurveTo(off*0.2,off*0.6,(-len/2+len*pr)+off*0.3,(-len/2+len*pr)+off); ctx.stroke(); } }
    } else if(x.k==='muzzle'){   // 💥 lửa đầu nòng
      ctx.translate(x.x,x.y); ctx.rotate(x.a); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=1-u;
      const g=ctx.createRadialGradient(0,0,0,0,0,x.s*0.6); g.addColorStop(0,'rgba(255,255,220,1)'); g.addColorStop(0.4,'rgba(255,190,60,0.9)'); g.addColorStop(1,'rgba(255,90,0,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(0,-x.s*0.2); ctx.lineTo(x.s*0.9*(1-u*0.4),0); ctx.lineTo(0,x.s*0.2); ctx.lineTo(-x.s*0.15,0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(0,0,x.s*0.3,0,Math.PI*2); ctx.fill();
    } else if(x.k==='shieldHit'){   // 🛡️ khiên loé
      const o=x.o; if(o && !o.dead){ ctx.globalAlpha=1-u; ctx.strokeStyle='#e3f2ff'; ctx.lineWidth=4*(1-u)+1; ctx.shadowColor='#90caf9'; ctx.shadowBlur=14; ctx.beginPath(); ctx.arc(o.x,o.y,o.size*(1.3+u*0.4),0,Math.PI*2); ctx.stroke(); }
    } else if(x.k==='hearts'){   // 💘 tim nổ
      for(let i=0;i<7;i++){ const an=i/7*Math.PI*2-Math.PI/2, d=x.s*(0.4+u*1.1); ctx.globalAlpha=1-u; _sdHeart(x.x+Math.cos(an)*d, x.y+Math.sin(an)*d-u*10, 5*(1-u*0.4), '#ff4fa3'); }
    } else if(x.k==='splash'){   // 🧪 lọ vỡ: giọt bắn tung + vòng loang
      ctx.globalAlpha=1-u; ctx.strokeStyle=`rgba(${x.col},0.9)`; ctx.lineWidth=3*(1-u)+1; ctx.beginPath(); ctx.ellipse(x.x,x.y+x.s*0.6,x.s*(0.4+u*1.2),x.s*(0.15+u*0.4),0,0,Math.PI*2); ctx.stroke();
      ctx.fillStyle=`rgba(${x.col},0.85)`; for(let i=0;i<9;i++){ const an=-Math.PI*(0.1+0.8*i/8), d=x.s*(0.3+u*1.2); ctx.beginPath(); ctx.arc(x.x+Math.cos(an)*d, x.y+Math.sin(an)*d+u*u*x.s*1.2, x.s*0.07*(1-u*0.5), 0, Math.PI*2); ctx.fill(); }
    } else if(x.k==='cross'){   // ➕ hồi máu: dấu thập xanh bay lên
      const o=x.o; if(o && !o.dead){ for(let i=0;i<4;i++){ const ph=Math.min(1,Math.max(0,u*1.3-i*0.12)); if(ph<=0) continue; const cx=o.x+(i-1.5)*o.size*0.4, cy=o.y-ph*o.size*1.6, s=o.size*0.12;
        ctx.globalAlpha=1-ph; ctx.fillStyle='#69f0ae'; ctx.strokeStyle='#1b5e20'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.rect(cx-s*0.35,cy-s,s*0.7,s*2); ctx.rect(cx-s,cy-s*0.35,s*2,s*0.7); ctx.fill(); ctx.stroke(); } }
    }
    ctx.restore(); }
  // 📜 băng chữ quản trò lúc chuyển ngày/đêm
  if(sdBanner){ const b=sdBanner, a=Math.min(1,b.t/12, (b.T-b.t)/20), y=H*0.3;
    ctx.save(); ctx.globalAlpha=Math.max(0,a);
    const g=ctx.createLinearGradient(0,0,W,0); g.addColorStop(0,'rgba(10,6,30,0)'); g.addColorStop(0.2,'rgba(10,6,30,0.78)'); g.addColorStop(0.8,'rgba(10,6,30,0.78)'); g.addColorStop(1,'rgba(10,6,30,0)');
    ctx.fillStyle=g; ctx.fillRect(0,y-30,W,62);
    ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font='9px "Press Start 2P",monospace'; ctx.fillStyle='rgba(255,255,255,0.8)'; ctx.fillText(b.sub, W/2, y-14);
    const sc=1+Math.max(0,(12-b.t))/40; ctx.translate(W/2,y+8); ctx.scale(sc,sc);
    ctx.font='17px "Press Start 2P",monospace'; ctx.lineWidth=4; ctx.strokeStyle='#120a24'; ctx.strokeText(b.text,0,0); ctx.fillStyle=b.col; ctx.shadowColor=b.col; ctx.shadowBlur=12; ctx.fillText(b.text,0,0);
    ctx.restore(); }
}
let susExplosions=[]; // Black imposter explosion effects
let swordSlashes=[]; // Imp_melee sword hit effect
let knifeBoomerangs=[]; // Knife Cat boomerang knives
// 😿 Tiếng mèo buồn lúc 1 con trong đội Crying Cat gục. Bài dài 6.26s nên KHÔNG dùng playSample:
// phải giữ tham chiếu để (1) con sau chết thì thay bài chứ không chồng tiếng, (2) ra menu là cắt được.
let _ccMeow=null;
function _ccPlayMeow(){
  try{ if(_ccMeow){ _ccMeow.pause(); _ccMeow.currentTime=0; } }catch(e){}
  _ccMeow = AUDIO_SAMPLES['cry_meow']?.cloneNode() || null;
  if(_ccMeow){ _ccMeow.volume=0.9; _mixRoute(_ccMeow); _ccMeow.play().catch(()=>{}); }
}
// 🤤 WET CAT: y hệt tiếng mèo buồn của Crying Cat lúc gục, nhưng cho Wet Cat — phát ĐÚNG 1 LẦN ngay lúc trận
// đấu kết thúc (Wet Cat có mặt trong trận, bất kể THẮNG hay THUA), dùng chung khối "dead0||dead1" mọi mode.
let _wcMeow=null;
function _wcPlayMeow(){
  try{ if(_wcMeow){ _wcMeow.pause(); _wcMeow.currentTime=0; } }catch(e){}
  _wcMeow = AUDIO_SAMPLES['cry_meow']?.cloneNode() || null;
  if(_wcMeow){ _wcMeow.volume=0.9; _mixRoute(_wcMeow); _wcMeow.play().catch(()=>{}); }
}
// 😿 Một thành viên gục → những con CÒN LẠI to lên 20% và được thêm 300 máu tối đa (hồi luôn đúng 300 đó).
// Gục tới con THỨ HAI thì con cuối cùng chiến đấu MỘT MÌNH (không tự nổ/thua theo nữa) — chuyển sang chiêu
// "nối nước mắt": cứ 2s bắn 1 sợi dây nước mắt nối với địch, dính trong 3s, gây 25 dame mỗi 0.5s trong lúc dính.
const CC_MAX_FALLEN = 2;
function _ccOnMemberDown(own){
  if(!own || own.dead) return;
  own._ccFallen = (own._ccFallen||0) + 1;
  const _song = [own].concat(cryCats.filter(c=>c.owner===own && !c.dead && c.hp>0));
  for(const m of _song){
    m.size *= 1.20;
    m.maxHp += 300;
    m.hp = Math.min(m.maxHp, m.hp + 300);
    m.flash = 14;
    spawnParticles(m.x, m.y, '#4fc3f7', 14, false, true);
  }
  addShake(8, 12);
  if(own._ccFallen >= CC_MAX_FALLEN){
    // 😿 CÒN 1 MÌNH: không còn thân nào trong cryCats để "đổi thân" nữa nên _ccDoomed không còn cần thiết —
    // bỏ hẳn nhánh tự nổ/_forceKill cũ. Bật cờ _ccAlone để doAbility()/vòng update chuyển hẳn sang chiêu
    // nối nước mắt (xem khối "CRY CAT ALONE" trong doAbility) thay vì đấm tay thường như lúc còn đồng đội.
    own._ccAlone = true;
    own._ccBeamCD = 0; // bắn sợi đầu tiên ngay, không phải đợi đủ 2s
    floatTexts.push({x:own.x,y:own.y-own.size-24,text:'😿 ALONE',color:'#4fc3f7',life:60,huge:true});
    spawnParticles(own.x, own.y, '#4fc3f7', 20, false, true);
    addShake(10, 14);
  }
}
let yukiFish=[];   // 🐟 cá rơi ra khi Yuki húc văng được đối thủ — Yuki nhặt thì hồi 50 máu + to thêm 3%
const YK_FISH_GROW=0.03;   // (anh 24/12)
// 🐟 Cá BẮN RA TỪ CHÍNH CON ĐỊCH vừa bị húc, bay theo hướng nó bị hất rồi chậm dần và nằm lại.
// Trước cá hiện ở toạ độ ngẫu nhiên nên nhìn như tự nhiên mọc ra, chẳng ăn nhập gì với cú húc.
function _ykDropFish(x, y, ang, src){   // src = con vừa bị húc (cá văng ra từ nó)
  const _a = ang + (Math.random()-0.5)*0.9;          // lệch chút cho mỗi con bay một kiểu
  const _sp = 6 + Math.random()*4;
  yukiFish.push({
    x, y, t:0, life:1800, src,
    vx: Math.cos(_a)*_sp, vy: Math.sin(_a)*_sp - 3,  // hất chếch lên cho ra dáng văng ra
    rot: Math.random()*Math.PI*2,
    spin: (Math.random()<0.5?-1:1)*(0.22+Math.random()*0.18),
    bay: 34,
  });
}
let heckerBolts=[]; // Hecker Cat computed-damage projectiles
// 🌍 bật lên trong đúng lúc quả đất Gary hút chỉ số → takeDamage vẫn trừ máu/ghi thống kê như thường
// nhưng KHÔNG nảy số dame nổi, vì đây là HÚT chứ không phải một đòn đánh.
let _geSilentDmg=false;

// 🌬 GARY — quả đất hút sinh lực: mỗi cú chạm rút ra vài LÀN KHÍ mỏng (xanh ngọc, mờ, lấp lánh) từ thân địch,
//    bay theo đường cong rồi bị hút tăng tốc vào quả đất; tới nơi quả đất loé quầng sáng nhẹ. Làm NHẸ thôi.
function _geSpawnWisps(ap, f){
  if(!ap._wisps) ap._wisps=[];
  const tps=60*GAME_SPEED*TIME_SCALE, n=6;
  for(let i=0;i<n;i++){
    const a=Math.random()*Math.PI*2, r=f.size*0.45*Math.sqrt(Math.random());
    const sx=f.x+Math.cos(a)*r, sy=f.y+Math.sin(a)*r;
    const dx=ap.x-sx, dy=ap.y-sy, L=Math.hypot(dx,dy)||1;
    const bend=(Math.random()<0.5?-1:1)*(0.35+Math.random()*0.5)*Math.max(L,f.size);   // cong sang 1 bên
    ap._wisps.push({ sx, sy, cx:(sx+ap.x)/2 - dy/L*bend*0.5, cy:(sy+ap.y)/2 + dx/L*bend*0.5,
      t:-Math.random()*0.35*tps, T:Math.round((0.45+Math.random()*0.2)*tps), r:f.size*(0.07+Math.random()*0.04), ph:Math.random()*6.28 });
  }
}
function _geDrawWisps(ap){
  const W_=ap._wisps; if(!W_ || (!W_.length && !(ap._absorbGlow>0))) return;
  const ez=x=>x*x;                                   // hút tăng tốc dần khi tới gần quả đất
  const pt=(w,u)=>{ const m=1-u; return [m*m*w.sx+2*m*u*w.cx+u*u*ap.x, m*m*w.sy+2*m*u*w.cy+u*u*ap.y]; };
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let i=W_.length-1;i>=0;i--){
    const w=W_[i]; w.t++;
    if(w.t<0) continue;
    const u=Math.min(1,w.t/w.T);
    if(u>=1){ W_.splice(i,1); ap._absorbGlow=Math.max(ap._absorbGlow||0, 14); continue; }
    const head=ez(u), fade=Math.min(1,u/0.15);
    for(let k=0;k<6;k++){                            // đuôi khói: vài chấm mờ nối nhau, nhỏ dần về sau
      const q=Math.max(0, head-k*0.045), [x,y]=pt(w,q), rr=w.r*(1-k*0.13)*(1-0.4*head);
      ctx.globalAlpha=fade*(0.34-k*0.05)*(0.8+0.2*Math.sin(w.t*0.4+w.ph));
      ctx.fillStyle= k===0 ? '#c8fff4' : '#5fe0d0';
      ctx.beginPath(); ctx.arc(x,y,Math.max(0.6,rr),0,Math.PI*2); ctx.fill();
    }
  }
  if(ap._absorbGlow>0){                              // quả đất loé quầng sáng nhẹ khi nuốt
    const g=ap._absorbGlow/14, R=ap.size*1.35;
    const gr=ctx.createRadialGradient(ap.x,ap.y,ap.size*0.6,ap.x,ap.y,R);
    gr.addColorStop(0,`rgba(120,240,225,${0.28*g})`); gr.addColorStop(1,'rgba(120,240,225,0)');
    ctx.globalAlpha=1; ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(ap.x,ap.y,R,0,Math.PI*2); ctx.fill();
    ap._absorbGlow--;
  }
  ctx.restore();
}
// ☠️ Đòn KẾT LIỄU nội bộ (cơ chế tự cho chết, không phải ai đánh): vẫn giết như thường nhưng KHÔNG nảy
// con số. Bày ra "9999"/"999999" chỉ làm người xem tưởng vừa ăn một cú siêu dame, hiểu sai hoàn toàn.
let _killSilent=false, _idTrueDmg=0;
// 📮 SUS CAT: đòn ĐÁP RA NGOÀI VŨ TRỤ — bật cờ này thì MỌI skill bất tử/cứu mạng (Chill Guy 2s bất tử + cứu
// mạng 1 lần, Vampire Cat hoá dơi, Crying Cat đổi thân, Infinity Doge, Capybara tách đôi, King Cheems có khiên,
// mạng phụ Commenter Battle...) đều bị BỎ QUA: bị vote văng khỏi sàn là thua thẳng, không cãi.
let _susEjectKill=false;
// ⚔️ SAMURAI CHEEMS kết liễu: KHÔNG NÉ được (bỏ qua mọi cú né) + xuyên bất tử của CHILL GUY và KING CHEEMS.
//    Biến hình / đổi thân / hồi sinh của các con khác vẫn xảy ra bình thường.
let _smExecKill=false;
function _susEject(u, src){
  if(!u || u.dead) return;
  _susEjectKill=true;
  try{ _forceKill(u, src); } finally{ _susEjectKill=false; }
}
function _forceKill(u, src){
  if(!u || u.dead) return;
  if(typeof _rfImmune==='function' && _rfImmune(u)){ u.takeDamage(_rfKillDmg(u), src||null); return; }   // 👁️ Friend Raid: chiêu giết ngay → đổi ra dame thẳng (anh dặn)
  _killSilent=true;
  const _l0=u._fanLives;   // 💚 (anh 28/11) Commenter còn mạng: đòn giết ngay chỉ lấy ĐÚNG 1 mạng (trước lặp tiếp → kết liễu của Joninn Cheems xoá sạch cả 2 mạng)
  try{ for(let i=0;i<14 && !u.dead && u._fanLives===_l0;i++) u.takeDamage(Math.max(1, (u.hp||1)), src||null, false, false, '', null, false, true); }   // 🐕 đòn chết thẳng: lặp tới khi chết thật (Poor Dog nằm chỉ nhận 80%, Troll ác mộng 75%, Gigachad to 65% → 1 lần là sống sót rồi bị tường kéo về sân)
  finally{ _killSilent=false; }
}
const YK_SPD_START=6, YK_SPD_MAX=30, YK_SPD_END=3;   // 🦭 đà bay của Yuki (px/tick): bắt đầu · trần · dưới mức này là hết bay
// 🦭 dame va đập: GỐC 50 (đang trườn / bay chậm), bay càng nhanh càng đau — ở trần tốc ~100
function _ykImpactDmg(y){ const sp=(y._ykBounce>0)?(y._ykSpd||0):0; return Math.round(50*(1+Math.max(0,sp-YK_SPD_START)/24)); }
let _ykReflecting=false;   // 🦭 đang trong lúc Yuki phản đòn → không cho phản tiếp, tránh 2 bên phản qua lại vô tận
let speedLines=[]; // vạch tốc độ khi đòn mạnh
let arenaShock=0, arenaShockX=0, arenaShockY=0;  // nền chớp/sóng khi đòn mạnh
let confetti=[];   // pháo giấy lúc KO
let koWinner=null; // con thắng (để nhảy ăn mừng)
let koFact='';     // fun fact ngẫu nhiên của con thắng
