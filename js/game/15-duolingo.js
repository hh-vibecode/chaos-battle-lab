// ==================== 🦉 DUOLINGO — HỌC MUỘN: ĐỒNG HỒ 23s, STREAK FREEZE, "LAST CHANCE!" ====================
// • Đánh thường: bắn câu chào nhiều thứ tiếng, mỗi tiếng 1 kiểu bay (_duoShoot):
//     🇪🇸 ¡Hola! thẳng nhanh 35 · 🇫🇷 Bonjour~ lượn sóng 35 · 🇯🇵 こんにちは bay rồi tách 3 chữ kana 15/chữ
//     🇩🇪 HALLO! to chậm 50 + đẩy lùi · 🇷🇺 Привет nảy tường 2 lần 30
// • ĐỒNG HỒ "HỌC MUỘN" 23s treo trên đầu: 23→12s dạng 1 (dễ thương), 12→0s dạng 2 (khoanh tay: bắn nhanh ×1.5, mỗi lần 2 tiếng),
//   hết giờ mà trận chưa xong → DẠNG TỐI THƯỢNG "LAST CHANCE!" tới hết trận: 2 tia laser từ mắt quét qua lại (120 máu/s),
//   3s/lần 1 phát laser đỏ lớn vào địch (200), đánh thường 5 tiếng cùng lúc.
// • 🧊 STREAK FREEZE: 6s rơi 1 khối xuống sàn. ĐỊCH chạm vào → đồng hồ đứng 2s VÀ Duo bị nhốt trong khối băng vuông 2s
//   (rung lắc cố thoát, băng nứt dần rồi vỡ tung). Duo chạm vào thì khối vỡ, không có tác dụng.
// Quân triệu hồi có máu ăn đủ chữ + laser như meme.
const DUO_TPS=60*GAME_SPEED*TIME_SCALE;
const DUO_TIME=23, DUO_FORM2_AT=12, DUO_FREEZE_EVERY=4, DUO_FREEZE_T=2, DUO_HIT_SEC=0.3;
const DUO_CHESS_AT=1.8, DUO_CHESS_T=2;
const DUO_SWEEP_DPS=120, DUO_BIG_DMG=200, DUO_BIG_CD=3;
// 🖼️ CÁC DẠNG theo đồng hồ (ảnh user gửi, đã tách nền). mul = bù cỡ để THÂN Duo cùng to dù ảnh có hào quang lửa bao quanh;
//    cy = tâm thân trong ảnh (hào quang bốc lên trên → thân lệch xuống, kéo ảnh lên cho thân đứng đúng chỗ); eyes = mắt laser (u,v)
// _noMask: KHÔNG qua _stickerMask (bước đó gọt viền + vứt phần bán trong suốt → mép lởm chởm, mất hào quang lửa); ảnh đã khử răng cưa sẵn
const _duoImg=(n,mul,cy,eyes)=>{ const im=new Image(); im._noMask=true; im.src='assets/img/duolingo/'+n+'.webp'; im._duoMul=mul; return {im,mul,cy,eyes}; };
const DUO_FREEZE_IMG=new Image(); DUO_FREEZE_IMG.src='assets/img/duolingo/DUO_FREEZE.webp';   // 🧊 icon Streak Freeze của app (Duolingo wiki)
const DUO_F={
  st1:_duoImg('DUO_ST1',1,0.47), st2:_duoImg('DUO_ST2',1.06,0.47), talk:_duoImg('DUO_TALK',1.05,0.5), cross:_duoImg('DUO_CROSS',1.05,0.5),
  wings:_duoImg('DUO_WINGS',1.15,0.5),   // 🔴 giơ 2 cánh, mắt sao — thân của dạng LAST CHANCE
};
// 🔴 dạng LAST CHANCE: dựng từ ảnh Duo giơ 2 cánh — thân sẫm lại, mép hắt đỏ lửa (như bị lửa giận bao trùm), mắt sao trắng nhói (vẽ thêm),
//    aura lửa nhọn kiểu Super Saiyan vẽ bằng code (_duoAuraDraw) — chỉ bật ở dạng này
DUO_F.ult={im:null, mul:1.15, cy:0.5, eyes:[[0.353,0.349],[0.643,0.344]]};
let _duoUltGlowCv=null;
function _duoUltBuild(){
  const src=DUO_F.wings.im; if(DUO_F.ult.im || !src.naturalWidth) return DUO_F.ult.im;
  const w=src.naturalWidth, h=src.naturalHeight, c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d');
  g.drawImage(src,0,0); g.globalCompositeOperation='multiply'; g.fillStyle='#b4c88c'; g.fillRect(0,0,w,h);
  { const rg=g.createRadialGradient(w/2,h*0.5,w*0.2,w/2,h*0.5,w*0.62); rg.addColorStop(0,'rgba(255,40,10,0)'); rg.addColorStop(0.45,'rgba(255,40,10,0.12)'); rg.addColorStop(1,'rgba(255,30,10,0.9)'); g.globalCompositeOperation='source-atop'; g.fillStyle=rg; g.fillRect(0,0,w,h); }   // mép thân hắt đỏ lửa
  g.globalCompositeOperation='destination-in'; g.drawImage(src,0,0);
  c._noMask=true; c._duoMul=DUO_F.ult.mul; c.naturalWidth=w; c.naturalHeight=h; DUO_F.ult.im=c;
  // viền sáng rực quanh thân (bóng mờ màu cam của chính hình Duo)
  const P=Math.round(w*0.18), gc=document.createElement('canvas'); gc.width=w+P*2; gc.height=h+P*2; const gg=gc.getContext('2d');
  const sil=document.createElement('canvas'); sil.width=w; sil.height=h; const sg=sil.getContext('2d'); sg.drawImage(src,0,0); sg.globalCompositeOperation='source-in'; sg.fillStyle='#ff3c18'; sg.fillRect(0,0,w,h);
  gg.filter=`blur(${Math.round(w*0.035)}px)`; gg.drawImage(sil,P,P); gg.drawImage(sil,P,P); gg.filter='none';
  gc._pad=P/w; _duoUltGlowCv=gc;
  return c;
}
// dạng đang hiện: dễ thương → khó chịu → nổi giận (tới 12s) · khoanh tay → bốc lửa → mắt đỏ rực (tới 0s) · LAST CHANCE
function _duoPick(f){
  const D=f._duo; if(!D) return DUO_F.st1;
  const sec=D.clock/DUO_TPS, form=_duoForm(f);
  if(form===3){ _duoUltBuild(); return DUO_F.ult.im ? DUO_F.ult : DUO_F.wings; }
  if(form===2) return DUO_F.cross;
  if(f.actionState==='attack' && f.actionTimer>0) return DUO_F.talk;   // đang "giảng bài" bắn chữ
  return sec>17 ? DUO_F.st1 : DUO_F.st2;
}
const DUO_LANGS=[
  {k:'es', txt:'¡Hola!',  col:'#ff4b4b', spd:7.5, dmg:35},
  {k:'fr', txt:'Bonjour~',col:'#1cb0f6', spd:6,   dmg:35, wave:1},
  {k:'ja', txt:'こんにちは', col:'#ce82ff', spd:6.5, dmg:15, split:1},
  {k:'de', txt:'HALLO!',  col:'#ffc800', spd:4.5, dmg:50, big:1, push:1},
  {k:'ru', txt:'Привет',  col:'#58cc02', spd:6.5, dmg:30, bounce:2},
];
let duoWords=[], duoFreezes=[], duoFx=[];
function _duoReset(){ duoWords=[]; duoFreezes=[]; duoFx=[]; }
function _duoForm(f){ const D=f._duo; return !D?1:D.clock<=0?3:D.clock<=DUO_FORM2_AT*DUO_TPS?2:1; }
function _duoShoot(f,L,ang){
  duoWords.push({x:f.x+Math.cos(ang)*f.size*0.8, y:f.y+Math.sin(ang)*f.size*0.8, a:ang, L, owner:f, team:f.team, t:0, bounce:L.bounce||0, txt:L.txt, dmg:L.dmg, spd:L.spd, r:L.big?16:11});
}
// mắt Duo (toạ độ thế giới) — theo đúng ảnh đang vẽ
function _duoEyes(f){
  const S=f._lastSprite, E=(_duoPick(f).eyes)||DUO_F.ult.eyes; if(!S || !S.dw) return [[f.x-f.size*0.3,f.y-f.size*0.3],[f.x+f.size*0.3,f.y-f.size*0.3]];
  const X=f._duoXf; if(X) return E.map(([u,v])=>{ const lx=(u-0.5)*X.dw*X.sx, ly=(v-0.5)*X.dh*X.sy; return [X.cx+lx*X.c-ly*X.s, X.cy+lx*X.s+ly*X.c]; });   // 👁️ đúng phép biến đổi lúc vẽ thân (xoay/nhún/lệch/lật) → laser bám đúng mắt
  const oy=f._duoOffY||0; return E.map(([u,v])=>[f.x+(S.fl?-1:1)*(u-0.5)*S.dw, f.y-oy+(v-0.5)*S.dh]);
}
// mắt dùng cho LUẬT (laser trúng ai): chỉ theo vị trí + cỡ thân, không theo ảnh đang vẽ → tắt vẽ hay bật vẽ đều ra cùng trận
function _duoEyesFix(f){ return [[f.x-f.size*0.36,f.y-f.size*0.38],[f.x+f.size*0.36,f.y-f.size*0.38]]; }
function _duoSegDist(px,py,ax,ay,bx,by){ const dx=bx-ax, dy=by-ay, l2=dx*dx+dy*dy||1, t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l2)); return Math.hypot(px-ax-dx*t,py-ay-dy*t); }
function _duoHitUnit(u,dmg,owner,isBurn){ if(fighters.includes(u)) u.takeDamage(dmg,owner,false,!!isBurn); else _summonTakeDamage(u,dmg,owner,false,!!isBurn); }
let _duoLzSfx=null;   // 🔴 tiếng laser mắt quét (lặp suốt lúc LAST CHANCE đang chiếu)
function _duoLzSound(){ const on=fighters.some(f=>f.type==='duolingo' && !f.dead && f._duo && f._duo.beams);
  if(on && !_duoLzSfx){ const a=AUDIO_SAMPLES['duo_eye_laser']; if(a){ try{ const c=a.cloneNode(); c.loop=true; c.volume=0.85; _mixRoute(c); c.play().catch(()=>{}); _duoLzSfx=c; }catch(e){} } }
  else if(!on && _duoLzSfx){ _stopLoopAudio(_duoLzSfx); _duoLzSfx=null; } }
function _duoTick(){
  _duoLzSound();
  for(const f of fighters){
    if(f.type!=='duolingo' || f.dead) continue;
    const D=f._duo||(f._duo={clock:Math.round(DUO_TIME*DUO_TPS), shot:30, frz:Math.round(DUO_FREEZE_EVERY*DUO_TPS), ice:0, big:Math.round(DUO_BIG_CD*DUO_TPS), sweep:0, form:1});
    if(f._introLock>0) continue;
    // 🧊 đang bị nhốt trong băng: đứng im, đồng hồ đứng
    if(D.ice>0){ D.ice--; f.vx=0; f.vy=0; f.stun=Math.max(f.stun||0,2);
      if(D.ice===0){ playSample('duo_ice_break',1.0); addShake(5,8);   /* 🧊 tiếng băng vỡ riêng (myinstants), không dùng tiếng tượng Mewing */
        for(let k=0;k<18;k++){ const a=Math.random()*Math.PI*2, sp=1.5+Math.random()*3.5; duoFx.push({k:'shard',x:f.x+(Math.random()-0.5)*f.size,y:f.y+(Math.random()-0.5)*f.size,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-2,r:3+Math.random()*6,rot:Math.random()*6,vr:(Math.random()-0.5)*0.4,t:0,T:40+Math.random()*20}); } }
      continue; }
    if(D.clock>0) D.clock--;
    // ♟️ (anh 23/12) KÈO MITTENS: ngay trước lúc hết giờ nổi điên, Duo nói "I teach chess too." (app Duolingo có dạy cờ vua thật) — chỉ hình + tiếng ting, không đổi luật, không dùng Math.random
    if(D.chess===undefined && D.clock<=DUO_CHESS_AT*DUO_TPS && fighters.some(o=>o.type==='mitten' && !o.dead && o.team!==f.team)){ D.chess=0; playSample('duo_correct',1.0); }
    if(D.chess>=0 && ++D.chess>DUO_CHESS_T*DUO_TPS) D.chess=-1;
    const form=_duoForm(f);
    if(form!==D.form){ D.form=form;
      if(form===2){ floatTexts.push({x:f.x,y:f.y-f.size-40,text:'⏰ Your streak is about to end…',color:'#ff9600',life:90,big:true}); playSample('vine_boom',0.5); }
      if(form===3){ floatTexts.push({x:f.x,y:f.y-f.size-40,text:'🔴 LAST CHANCE!',color:'#ff4b4b',life:120,big:true}); playSample('duo_mibombo',1.0);   /* 💣 meme "mi bombo" của Duo (không dùng tiếng sấm) */ addShake(12,20); D.sweep=0; } }
    // 🧊 rơi Streak Freeze mỗi 4s (chỉ khi đồng hồ còn chạy, tối đa 1 khối trên sàn)
    if(form<3 && --D.frz<=0){ D.frz=Math.round(DUO_FREEZE_EVERY*DUO_TPS);
      if(duoFreezes.filter(z=>z.owner===f).length<1){ let x,y,n=0; do{ x=40+Math.random()*(W-80); y=40+Math.random()*(H-80); }while(++n<20 && Math.hypot(x-f.x,y-f.y)<120);
        duoFreezes.push({x,y,owner:f,team:f.team,t:0}); } }
    // 🗣️ đánh thường: câu chào nhiều thứ tiếng
    const e=_sdFoe(f);
    if(--D.shot<=0 && e && !f._isHardCC()){
      D.shot=Math.round(DUO_TPS*(form===1?1:form===2?0.67:0.8));
      const a=Math.atan2(e.y-f.y,e.x-f.x), n=form===1?1:form===2?2:5;
      const pool=[...DUO_LANGS].sort(()=>Math.random()-0.5);
      for(let i=0;i<n;i++) _duoShoot(f,pool[i%pool.length],a+(i-(n-1)/2)*(n>2?0.22:0.16));
      f.actionState='attack'; f.actionTimer=12;
    }
    // 🔴 DẠNG TỐI THƯỢNG: laser mắt quét + laser lớn
    if(form===3){
      D.sweep++;
      const base=e?Math.atan2(e.y-f.y,e.x-f.x):0, sw=Math.sin(D.sweep*0.045)*0.9;
      D.beams=_duoEyesFix(f).map(([ex,ey],i)=>{ const ang=base+sw*(i?1:-1)*0.6+sw*0.4; return [ex,ey,ex+Math.cos(ang)*900,ey+Math.sin(ang)*900]; });
      const step=Math.round(DUO_TPS/6);
      for(const u of [...fighters.filter(o=>!o.dead && o.team!==f.team), ..._summonFoes(f.team)]){
        if((u._duoLzCD||0)>0){ u._duoLzCD--; continue; }
        if(D.beams.some(([ax,ay,bx,by])=>_duoSegDist(u.x,u.y,ax,ay,bx,by)<(u.size||20)*0.6+5)){ u._duoLzCD=step; _duoHitUnit(u,Math.round(DUO_SWEEP_DPS/6),f,true); u.flash=8; }
      }
      if(e && --D.big<=0){ D.big=Math.round(DUO_BIG_CD*DUO_TPS); D.bigT={t:0,tx:e.x,ty:e.y,tgt:e}; }
      if(D.bigT){ const B=D.bigT; B.t++;
        if(B.t<Math.round(DUO_TPS*0.5) && B.tgt && !B.tgt.dead){ B.tx=B.tgt.x; B.ty=B.tgt.y; }   // ngắm 0.5s (bám theo) rồi bắn
        if(B.t===Math.round(DUO_TPS*0.5)){ playSample('duo_big_laser',1.0); addShake(9,10);   /* 🔴 tiếng laser lớn riêng (myinstants beam-magnum — tiếng sáng, loa nhỏ vẫn nghe rõ) */
          const [mx,my]=_duoEyesFix(f).reduce((s,p)=>[s[0]+p[0]/2,s[1]+p[1]/2],[0,0]), ang=Math.atan2(B.ty-my,B.tx-mx); B.seg=[mx,my,mx+Math.cos(ang)*900,my+Math.sin(ang)*900];
          for(const u of [...fighters.filter(o=>!o.dead && o.team!==f.team), ..._summonFoes(f.team)])
            if(_duoSegDist(u.x,u.y,...B.seg)<(u.size||20)*0.7+14) _duoHitUnit(u,DUO_BIG_DMG,f); }
        if(B.t>Math.round(DUO_TPS*0.85)) D.bigT=null; }
    } else D.beams=null;
  }
  // 🧊 nhặt Streak Freeze (Duo KHÔNG phá được — chỉ địch nhặt)
  for(let i=duoFreezes.length-1;i>=0;i--){ const z=duoFreezes[i]; z.t++;
    const o=z.owner; if(!o || o.dead || _duoForm(o)===3){ duoFreezes.splice(i,1); continue; }
    const g=[...fighters.filter(u=>!u.dead && u.team!==z.team), ..._summonFoes(z.team)].find(u=>!u.dead && (u.hp===undefined||u.hp>0) && Math.hypot(u.x-z.x,u.y-z.y)<(u.size||20)+28);   // khối to x2 → tầm chạm cũng x2 · quân triệu hồi có máu (2 mèo phụ Crying Cat, bản sao Doge...) cũng nhặt được
    if(g){ duoFreezes.splice(i,1); o._duo.ice=Math.round(DUO_FREEZE_T*DUO_TPS); o._duo.iceMax=o._duo.ice;
      playSample('duo_wrong',1.0); addShake(4,6);   // ❌ tiếng sai của app Duolingo
      floatTexts.push({x:o.x,y:o.y-o.size-40,text:'🧊 STREAK FREEZE!',color:'#84d8ff',life:70,big:true}); }
  }
  // 🗣️ chữ bay
  for(let i=duoWords.length-1;i>=0;i--){ const w=duoWords[i]; w.t++;
    const L=w.L; let vx=Math.cos(w.a)*w.spd, vy=Math.sin(w.a)*w.spd;
    if(L.wave){ const p=Math.cos(w.t*0.22)*2.4; vx+=-Math.sin(w.a)*p; vy+=Math.cos(w.a)*p; }
    w.x+=vx; w.y+=vy;
    if(w.bounce>0){ if(w.x<w.r||w.x>W-w.r){ w.a=Math.PI-w.a; w.bounce--; w.x=Math.max(w.r,Math.min(W-w.r,w.x)); } if(w.y<w.r||w.y>H-w.r){ w.a=-w.a; w.bounce--; w.y=Math.max(w.r,Math.min(H-w.r,w.y)); } }
    if(L.split && !w.kana && w.t===20){ duoWords.splice(i,1);
      for(const [k,da] of [['こ',-0.32],['に',0],['ち',0.32]]) duoWords.push({...w, a:w.a+da, txt:k, kana:true, r:9, t:21, spd:w.spd*1.1});
      continue; }
    let hit=null;
    for(const u of [...fighters.filter(o=>!o.dead && o.team!==w.team), ..._summonFoes(w.team)]) if(Math.hypot(u.x-w.x,u.y-w.y)<(u.size||20)+w.r){ hit=u; break; }
    if(hit){ _duoHitUnit(hit,w.dmg,w.owner);
      if(tick-(_duoTick._snd||-99)>=6){ _duoTick._snd=tick; playSample(Math.random()<0.5?'duo_correct':'duo_wrong',0.9); }   // ✅❌ đòn trúng: ngẫu nhiên tiếng ĐÚNG hoặc SAI của app cho đa dạng (cùng nhịp chỉ 1 tiếng)
      { const D=w.owner && w.owner._duo; if(D && D.clock>0 && !w.owner.dead){ D.clock=Math.max(0,D.clock-Math.round(DUO_TPS*DUO_HIT_SEC)); D.tickFx=12; } }   // ⏰ mỗi lần trúng: đồng hồ tụt 0.3s
      if(L.push){ const a=Math.atan2(hit.y-w.y,hit.x-w.x); hit.vx=(hit.vx||0)+Math.cos(a)*6; hit.vy=(hit.vy||0)+Math.sin(a)*6; }
      duoFx.push({k:'pop',x:w.x,y:w.y,col:L.col,t:0,T:14}); duoWords.splice(i,1); continue; }
    if(w.t>200 || w.x<-60||w.x>W+60||w.y<-60||w.y>H+60) duoWords.splice(i,1);
  }
}
// 🔥 AURA LỬA DUO (vẽ bằng code, sống động thay cho aura vẽ cứng trong ảnh): lưỡi lửa liếm lên quanh mép thân + tàn lửa bay,
//    lập loè liên tục. pal = bảng màu theo nấc giận; k = độ dữ (0..1). (cx,cy) tâm thân, rx/ry bán kính thân.
const DUO_AURA_PAL={
  green: {core:[235,255,170], mid:[140,225,70],  tip:[60,170,30],  glow:[120,230,80]},
  gold:  {core:[255,250,200], mid:[255,205,60],  tip:[255,140,20], glow:[255,200,70]},
  orange:{core:[255,240,180], mid:[255,150,30],  tip:[240,70,10],  glow:[255,140,40]},
  red:   {core:[255,225,190], mid:[255,70,30],   tip:[170,0,0],    glow:[255,40,30]},
  ult:   {core:[255,205,90],  mid:[255,62,16],   tip:[210,0,0],    glow:[255,30,20]},   // 🔴 LAST CHANCE: lửa nhọn bao kín người
  ssj:   {core:[255,255,215], mid:[255,215,40],  tip:[255,150,0],  glow:[255,210,60]},   // 🦫 Saiyan Marmot: lửa vàng Super Saiyan
  ki:    {core:[255,255,255], mid:[225,240,255], tip:[160,205,255], glow:[200,230,255]},  // 🦫 Saiyan Marmot đang gồng: khí trắng
};
const _duoRGBA=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
function _duoAuraDraw(st,cx,cy,rx,ry,pal,k,tm){
  const P=DUO_AURA_PAL[pal]; if(!P || k<=0.01) return;
  st.parts=st.parts||[];
  const ULT=pal==='ult'||pal==='ssj'||pal==='ki';
  ctx.save();
  if(ULT){   // quầng ĐỎ đậm bao ngoài (màu thật, không cộng sáng)
    const R=Math.max(rx,ry)*1.75, gr=ctx.createRadialGradient(cx,cy,Math.min(rx,ry)*0.7,cx,cy,R);
    gr.addColorStop(0,'rgba(255,40,20,0.55)'); gr.addColorStop(0.6,'rgba(230,20,10,0.28)'); gr.addColorStop(1,'rgba(200,0,0,0)');
    ctx.fillStyle=gr; ctx.beginPath(); ctx.ellipse(cx,cy,R,R*0.95,0,0,Math.PI*2); ctx.fill(); }
  ctx.globalCompositeOperation='lighter';
  // ① quầng sáng mờ quanh thân, "thở" theo nhịp
  const br=1+0.05*Math.sin(tm*6)+0.03*Math.sin(tm*13.7);
  const g=ctx.createRadialGradient(cx,cy,Math.min(rx,ry)*0.6,cx,cy,Math.max(rx,ry)*1.5*br);
  g.addColorStop(0,_duoRGBA(P.glow,0.35*k)); g.addColorStop(0.55,_duoRGBA(P.glow,0.16*k)); g.addColorStop(1,_duoRGBA(P.glow,0));
  ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(cx,cy,rx*1.5*br,ry*1.4*br,0,0,Math.PI*2); ctx.fill();
  ctx.globalCompositeOperation='source-over';   // lửa: màu THẬT (cộng sáng lên nền xanh sẽ ra trắng/hồng, không ra lửa)
  // ② lưỡi lửa lớn: gốc bám mép thân (nửa trên + 2 bên), liếm hướng lên, mỗi lưỡi dài/ngắn + uốn theo nhiễu riêng
  const N=ULT?30:Math.round(13+9*k);
  for(let i=0;i<N;i++){
    const u=i/(N-1), a=ULT ? Math.PI*(0.72+u*1.56)+Math.sin(i*7.3)*0.04       // ULT: bao kín từ dưới-trái, qua đỉnh, xuống dưới-phải
                           : Math.PI*(1.08+u*0.84)+Math.sin(i*7.3)*0.05;          // từ trái-dưới vòng qua đỉnh sang phải-dưới
    const bx=cx+Math.cos(a)*rx*0.92, by=cy+Math.sin(a)*ry*0.92;
    const side=Math.cos(a), up=0.35+0.65*(1-Math.abs(side));                // lưỡi ở đỉnh dài hơn ở hai bên
    const fl=0.55+0.45*Math.sin(tm*(7+i%5)+i*1.9)*Math.sin(tm*(3.1+i%3)+i);   // lập loè
    const fl2=ULT?0.55+0.45*Math.sin(tm*(13+i%7)+i*2.7):fl;                  // ULT: giật nhanh, gắt hơn
    const L=ULT ? ry*(0.6+0.65*up)*(0.55+0.6*fl2)*(0.8+0.45*(i%3===0)) *k : ry*(0.45+0.75*up)*(0.6+0.6*fl)*(0.55+0.75*k);
    const w=ULT ? rx*(0.15+0.08*up) : rx*(0.2+0.12*up)*(0.85+0.3*k);
    const sway=Math.sin(tm*(ULT?9:5)+i*2.3)*w*(ULT?0.6:0.9);
    const dx=ULT?Math.cos(a)*0.9:side*0.55, dy=ULT?Math.min(-0.35,Math.sin(a)*0.7-0.75):-1, dl=Math.hypot(dx,dy);   // ULT: toả ra mọi phía rồi vút lên
    const tx=bx+dx/dl*L+sway, ty=by+dy/dl*L;
    const nx=-dy/dl, ny=dx/dl;
    const gr=ctx.createLinearGradient(bx,by,tx,ty);
    gr.addColorStop(0,_duoRGBA(P.mid,0.95)); gr.addColorStop(0.45,_duoRGBA(P.mid,0.85)); gr.addColorStop(0.8,_duoRGBA(P.tip,0.55)); gr.addColorStop(1,_duoRGBA(P.tip,0));
    ctx.fillStyle=gr; ctx.beginPath();
    ctx.moveTo(bx+nx*w,by+ny*w);
    ctx.quadraticCurveTo(bx+nx*w*0.9+(tx-bx)*0.5+sway*0.3,by+ny*w*0.9+(ty-by)*0.5,tx,ty);
    ctx.quadraticCurveTo(bx-nx*w*0.9+(tx-bx)*0.5+sway*0.3,by-ny*w*0.9+(ty-by)*0.5,bx-nx*w,by-ny*w);
    ctx.closePath(); ctx.fill();
    const ix=bx+(tx-bx)*0.55, iy=by+(ty-by)*0.55, gi=ctx.createLinearGradient(bx,by,ix,iy);   // lõi sáng vàng
    gi.addColorStop(0,_duoRGBA(P.core,0.95)); gi.addColorStop(1,_duoRGBA(P.core,0));
    ctx.fillStyle=gi; ctx.beginPath(); ctx.moveTo(bx+nx*w*0.5,by+ny*w*0.5); ctx.quadraticCurveTo(bx+(ix-bx)*0.5+sway*0.15,by+(iy-by)*0.5,ix,iy); ctx.quadraticCurveTo(bx+(ix-bx)*0.5+sway*0.15,by+(iy-by)*0.5,bx-nx*w*0.5,by-ny*w*0.5); ctx.closePath(); ctx.fill();
  }
  ctx.globalCompositeOperation='lighter';
  // ③ đốm lửa / tàn lửa bốc lên từ mép thân
  const want=Math.round(26*k);
  st.sd=st.sd||0; const rnd=()=>{ const x=Math.sin(++st.sd*127.1+311.7)*43758.5453; return x-Math.floor(x); };   // (23/12) phần VẼ không được dùng Math.random: từng làm lúc dò và lúc quay ra 2 người thắng khác nhau
  for(let n=0;n<3 && st.parts.length<want;n++){ const a=Math.PI*(1.05+rnd()*0.9);
    st.parts.push({x:cx+Math.cos(a)*rx*0.9, y:cy+Math.sin(a)*ry*0.9, vx:Math.cos(a)*0.4+(rnd()-0.5)*0.4, vy:-(0.8+rnd()*1.3), r:rx*(0.08+rnd()*0.1), t:0, T:22+rnd()*20}); }
  for(let i=st.parts.length-1;i>=0;i--){ const p=st.parts[i]; p.t++; if(p.t>p.T){ st.parts.splice(i,1); continue; }
    p.x+=p.vx+Math.sin(p.t*0.3+i)*0.3; p.y+=p.vy; const q=p.t/p.T, r=p.r*(1-q*0.7);
    const c=q<0.3?P.core:q<0.65?P.mid:P.tip, rg=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
    rg.addColorStop(0,_duoRGBA(c,0.7*k*(1-q))); rg.addColorStop(1,_duoRGBA(c,0)); ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(p.x,p.y,r,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
}
// ✨ mắt laser lấp lánh (sao 4 cánh trắng + quầng đỏ), xoay/nhói theo nhịp — vẽ TRÊN thân
function _duoEyeStar(x,y,R,tm,seed){
  const p=1+0.18*Math.sin(tm*14+seed)+0.1*Math.sin(tm*31+seed*2);
  ctx.save();
  { const e=ctx.createRadialGradient(x,y,0,x,y,R*1.15); e.addColorStop(0,'rgba(255,235,225,1)'); e.addColorStop(0.7,'rgba(255,120,100,0.95)'); e.addColorStop(1,'rgba(255,60,40,0)');   // che con ngươi cũ: cả hốc mắt sáng rực
    ctx.fillStyle=e; ctx.beginPath(); ctx.arc(x,y,R*1.15,0,Math.PI*2); ctx.fill(); }
  ctx.globalCompositeOperation='lighter';
  const g=ctx.createRadialGradient(x,y,0,x,y,R*1.6*p); g.addColorStop(0,'rgba(255,255,255,0.95)'); g.addColorStop(0.25,'rgba(255,120,110,0.75)'); g.addColorStop(1,'rgba(255,0,0,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,R*1.6*p,0,Math.PI*2); ctx.fill();
  ctx.translate(x,y); ctx.rotate(Math.sin(tm*2+seed)*0.08); ctx.fillStyle='rgba(255,255,255,0.95)';
  for(const [lx,ly] of [[R*0.22*p,R*1.55*p],[R*1.1*p,R*0.2*p]]){ ctx.beginPath(); ctx.moveTo(0,-ly); ctx.quadraticCurveTo(lx*0.25,-lx*0.25,lx,0); ctx.quadraticCurveTo(lx*0.25,lx*0.25,0,ly); ctx.quadraticCurveTo(-lx*0.25,lx*0.25,-lx,0); ctx.quadraticCurveTo(-lx*0.25,-lx*0.25,0,-ly); ctx.fill(); }
  ctx.restore();
}

// 🔴 sàn đỏ rực dưới chân (dạng tối thượng) + khối Streak Freeze nằm trên sàn
function _duoDrawUnder(){
  if(fighters.some(f=>f.type==='duolingo' && !f.dead && _duoForm(f)===3)){ const C=_fxCoverRect(1.1), p=0.16+0.05*Math.sin(performance.now()/180);
    ctx.save(); ctx.fillStyle=`rgba(200,20,30,${p})`; ctx.fillRect(C[0],C[1],C[2],C[3]); ctx.restore(); }
  // 🔥 aura Super Saiyan quanh Duo LAST CHANCE (sau lưng thân)
  for(const f of fighters){ if(f.type!=='duolingo' || f.dead || _duoForm(f)!==3 || !f._lastSprite) continue;
    const S=f._lastSprite, cx=f.x, cy=f.y-(f._duoOffY||0), tm=performance.now()/1000, D=f._duo, boost=(D.bigT && D.bigT.t>=Math.round(DUO_TPS*0.35))?1.25:1;
    _duoAuraDraw(f._duoAura||(f._duoAura={}),cx,cy,S.dw*0.47,S.dh*0.45,'ult',boost,tm);
    if(_duoUltGlowCv){ const P=_duoUltGlowCv._pad, k=1.12+0.05*Math.sin(tm*11), w=S.dw*(1+2*P)*k, h=S.dh*(1+2*P)*k;
      ctx.save(); ctx.globalAlpha=0.9+0.1*Math.sin(tm*17); ctx.translate(cx,cy); if(S.fl) ctx.scale(-1,1); ctx.drawImage(_duoUltGlowCv,-w/2,-h/2,w,h); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.5; ctx.drawImage(_duoUltGlowCv,-w/2,-h/2,w,h); ctx.restore(); } }
  for(const z of duoFreezes){ const bob=Math.sin(z.t*0.08)*3, h=68, x=z.x, y=z.y+bob-20, pop=Math.min(1,z.t/12);   // 🧊 to gấp đôi (34 → 68)
    ctx.save(); ctx.fillStyle='rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(x,z.y+h*0.45,26*pop,8*pop,0,0,Math.PI*2); ctx.fill();
    if(DUO_FREEZE_IMG.naturalWidth){ const w=h*DUO_FREEZE_IMG.naturalWidth/DUO_FREEZE_IMG.naturalHeight;
      ctx.translate(x,y); ctx.scale(pop,pop); ctx.rotate(Math.sin(z.t*0.05)*0.08); ctx.drawImage(DUO_FREEZE_IMG,-w/2,-h/2,w,h);
      ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.25+0.2*Math.sin(z.t*0.15); ctx.drawImage(DUO_FREEZE_IMG,-w/2,-h/2,w,h); }   // lấp lánh
    ctx.restore(); }
}
// 🗣️ chữ bay + laser + khối băng nhốt Duo + đồng hồ trên đầu — vẽ TRÊN meme
function _duoDrawOver(){
  ctx.save(); ctx.textAlign='center'; ctx.textBaseline='middle';
  for(const w of duoWords){
    const fs=w.L.big?17:w.kana?14:12; ctx.font=`900 ${fs}px "Nunito","Arial Rounded MT Bold",sans-serif`;
    const tw=ctx.measureText(w.txt).width+12, th=fs+8;
    ctx.save(); ctx.translate(w.x,w.y); ctx.rotate(Math.sin(w.t*0.3)*0.08);
    ctx.fillStyle='#fff'; ctx.strokeStyle=w.L.col; ctx.lineWidth=2.5;
    ctx.beginPath(); ctx.roundRect?ctx.roundRect(-tw/2,-th/2,tw,th,th/2):ctx.rect(-tw/2,-th/2,tw,th); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#3c3c3c'; ctx.fillText(w.txt,0,1); ctx.restore();
  }
  ctx.restore();
  for(let i=duoFx.length-1;i>=0;i--){ const e=duoFx[i]; e.t++; if(e.t>=e.T){ duoFx.splice(i,1); continue; } const u=e.t/e.T;
    if(e.k==='pop'){ ctx.strokeStyle=e.col; ctx.globalAlpha=1-u; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(e.x,e.y,6+u*16,0,Math.PI*2); ctx.stroke(); ctx.globalAlpha=1; }
    else if(e.k==='shard'){ e.x+=e.vx; e.y+=e.vy; e.vy+=0.2; e.rot+=e.vr; ctx.save(); ctx.globalAlpha=1-u; ctx.translate(e.x,e.y); ctx.rotate(e.rot);
      ctx.fillStyle='rgba(190,235,255,0.9)'; ctx.strokeStyle='rgba(255,255,255,0.9)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(-e.r,-e.r*0.4); ctx.lineTo(e.r*0.6,-e.r); ctx.lineTo(e.r,e.r*0.5); ctx.lineTo(-e.r*0.3,e.r); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } }
  for(const f of fighters){
    if(f.type!=='duolingo' || f.dead || !f._duo) continue;
    const D=f._duo, form=_duoForm(f);
    if(form===3 && f._lastSprite){ const tm=performance.now()/1000; _duoEyes(f).forEach(([ex,ey],i)=>_duoEyeStar(ex,ey,f._lastSprite.dw*0.085,tm,i*2.1)); }   // ✨ mắt sao trắng rực
    // 🔴 laser
    if(D.beams){ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
      const _ey=_duoEyes(f); for(const [i,[,, bx,by]] of D.beams.entries()){ const [ax,ay]=_ey[i]||D.beams[i]; for(const [lw,c] of [[14,'rgba(255,40,40,0.25)'],[6,'rgba(255,90,90,0.7)'],[2.2,'rgba(255,240,240,1)']]){ ctx.lineWidth=lw; ctx.strokeStyle=c; ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(bx,by); ctx.stroke(); } }   // gốc tia = mắt ở khung đang vẽ (không trễ 1 nhịp)
      for(const [ex,ey] of _ey){ const g=ctx.createRadialGradient(ex,ey,0,ex,ey,16); g.addColorStop(0,'rgba(255,255,255,0.95)'); g.addColorStop(1,'rgba(255,60,60,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(ex,ey,16,0,Math.PI*2); ctx.fill(); }
      ctx.restore(); }
    if(D.bigT){ const B=D.bigT, aim=Math.round(DUO_TPS*0.5);
      ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
      if(B.t<aim){ const [mx,my]=_duoEyes(f).reduce((s,p)=>[s[0]+p[0]/2,s[1]+p[1]/2],[0,0]); ctx.setLineDash([6,6]); ctx.lineWidth=1.5; ctx.strokeStyle=`rgba(255,60,60,${0.4+0.5*Math.sin(B.t*0.6)**2})`; ctx.beginPath(); ctx.moveTo(mx,my); ctx.lineTo(B.tx,B.ty); ctx.stroke(); }
      else if(B.seg){ const k=1-(B.t-aim)/(DUO_TPS*0.35); for(const [lw,c] of [[34,`rgba(255,30,30,${0.35*k})`],[16,`rgba(255,110,110,${0.8*k})`],[6,`rgba(255,255,255,${k})`]]){ ctx.lineWidth=lw; ctx.strokeStyle=c; ctx.beginPath(); ctx.moveTo(B.seg[0],B.seg[1]); ctx.lineTo(B.seg[2],B.seg[3]); ctx.stroke(); } }
      ctx.restore(); }
    // 🧊 khối băng vuông nhốt Duo: nứt dần, rung theo cú giãy
    if(D.ice>0){ const S=f._lastSprite, K=(S&&S.img&&S.img._duoMul)||1, w=(S&&S.dw?S.dw/K:f.size*2)*1.15, h=(S&&S.dh?S.dh/K:f.size*2)*1.12, u=1-D.ice/(D.iceMax||1), jx=Math.sin(tick*1.9)*(1+u*3), jy=Math.cos(tick*2.3)*u*1.5;
      ctx.save(); ctx.translate(f.x+jx,f.y+jy);
      const g=ctx.createLinearGradient(-w/2,-h/2,w/2,h/2); g.addColorStop(0,'rgba(210,245,255,0.55)'); g.addColorStop(1,'rgba(90,190,240,0.45)');
      ctx.fillStyle=g; ctx.strokeStyle='rgba(235,250,255,0.95)'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.roundRect?ctx.roundRect(-w/2,-h/2,w,h,6):ctx.rect(-w/2,-h/2,w,h); ctx.fill(); ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,0.55)'; ctx.fillRect(-w/2+5,-h/2+5,w*0.35,4); ctx.fillRect(-w/2+5,-h/2+12,4,h*0.3);
      ctx.strokeStyle='rgba(255,255,255,0.9)'; ctx.lineWidth=1.3; ctx.beginPath();   // vết nứt mọc dần theo thời gian
      const nC=Math.floor(u*7); for(let k=0;k<nC;k++){ const a=k*2.4+0.6; let x=Math.cos(a)*w*0.08, y=Math.sin(a)*h*0.08; ctx.moveTo(x,y);
        for(let j=1;j<=3;j++){ x+=Math.cos(a+Math.sin(k*7+j)*0.6)*w*0.13; y+=Math.sin(a+Math.sin(k*7+j)*0.6)*h*0.13; ctx.lineTo(x,y); } } ctx.stroke();
      ctx.restore(); }
    // ⏰ đồng hồ "học muộn" trên đầu
    if(form<3){ const sec=Math.ceil(D.clock/DUO_TPS), frozen=D.ice>0, col=frozen?'#84d8ff':form===2?'#ff9600':'#58cc02';
      const S=f._lastSprite, K=(S&&S.img&&S.img._duoMul)||1, top=f.y-(S&&S.dh?S.dh/2/K:f.size)-46;
      ctx.save(); ctx.font='900 15px "Nunito",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      const txt=(frozen?'🧊 ':'⏰ ')+'0:'+String(sec).padStart(2,'0'), tw=ctx.measureText(txt).width+14;
      if((D.tickFx||0)>0){ D.tickFx--; ctx.fillStyle=`rgba(255,75,75,${D.tickFx/12})`; ctx.fillText('-1s',f.x+tw/2+14,top-6-(12-D.tickFx)); }
      ctx.fillStyle='rgba(255,255,255,0.92)'; ctx.strokeStyle=col; ctx.lineWidth=2.5;
      ctx.beginPath(); ctx.roundRect?ctx.roundRect(f.x-tw/2,top-11,tw,22,11):ctx.rect(f.x-tw/2,top-11,tw,22); ctx.fill(); ctx.stroke();
      ctx.fillStyle=col; ctx.fillText(txt,f.x,top+1); ctx.restore(); }
    if(D.chess>=0) _mtBubble(f,'I teach chess too.',Math.min(1,D.chess/(0.14*DUO_TPS)),form<3?3.1:1.6);   // ♟️ bong bóng nằm trên đồng hồ
  }
}
