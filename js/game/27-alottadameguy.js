// ==================== 🪚 A LOTTA DAME GUY ====================
// 6 khung cắt từ sheet của user (tách nền xanh, cùng 1 khung hình 349×341 nên người đứng yên giữa các khung). Mặt quay PHẢI.
//   0 đứng · 1 đâm dao bấm · 2 cầm cưa · 3 giật dây (kéo ra) · 4 giật dây (thu tay) · 5 đẩy cưa ra trước
// Cưa máy VẼ BẰNG CODE (thân cam, lam bạc, xích chạy quanh lam, bộ giật dây, khói xả) gắn vào tay theo từng khung;
// găng tay được vẽ đè lại lên tay cầm cưa (cắt từ chính khung ảnh) để trông như đang nắm thật.
const LD_FR=[
  'assets/img/alottadameguy/LD_FR_0.webp',
  'assets/img/alottadameguy/LD_FR_1.webp',
  'assets/img/alottadameguy/LD_FR_2.webp',
  'assets/img/alottadameguy/LD_FR_3.webp',
  'assets/img/alottadameguy/LD_FR_4.webp',
  'assets/img/alottadameguy/LD_FR_5.webp',
  // 6–8: 3 tư thế xịt Flex Seal (user gửi, đã tách nền xanh, cùng tỉ lệ khung cũ; bình xịt gắn sẵn trong tay, ngón trỏ đè nắp)
  'assets/img/alottadameguy/LD_FR_6.webp',
  'assets/img/alottadameguy/LD_FR_7.webp',
  'assets/img/alottadameguy/LD_FR_8.webp'
].map(src=>{ const im=new Image(); im._noMask=true; im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.src=src; return im; });
const LD_UP_TAN=Math.tan(35*Math.PI/180);   // nón ±35° thẳng trên đầu = vùng cưa không với tới
const LD_VIS_MUL=1.0, LD_KNIFE_DMG=20, LD_CD=Math.round(60*0.85), LD_TRIGGER=250, LD_RUN_S=8, LD_SAW_DMG=50, LD_SAW_HIT_S=0.2, LD_SLOW=0.5;
// mốc thời gian (giây, tính từ lúc đủ 250 dame): rút cưa → 2 cú giật dây GỌN TRONG 1s → nổ máy.
// Tiếng khởi động bắt đầu đúng lúc giật 1; file đã ghép lại: cú giật 1 ở 0s, cú giật 2 ở ~0.45s, máy nổ ~0.8s.
// Câu "Now that's..." KHÔNG phát lúc rút cưa — chỉ phát 1 lần/lượt cưa, khi cưa đã làm địch mất HƠN 200 máu (LD_SHOUT_DMG).
const LD_DRAW_S=0.4, LD_SHOUT_DMG=200, LD_T={draw:LD_DRAW_S, grab:LD_DRAW_S+0.1, y1:LD_DRAW_S+0.35, ret:LD_DRAW_S+0.55, y2:LD_DRAW_S+0.85, on:LD_DRAW_S+1.0, stow:0.35};
// tư thế cưa theo khung (toạ độ px trên khung 349×341): g = điểm tay nắm tay cầm sau, a = góc lam (rad, 0 = chĩa thẳng ra trước),
// c = đầu dưới sợi dây giật có sẵn trong ảnh (nối tiếp sang bộ giật dây của cưa), gl = vùng găng tay vẽ đè lên tay cầm
const LD_POSE={
  2:{g:[237,231],a:0.38, gl:[[206,265,211,254]]},
  3:{g:[246,211],a:0.55, c:[214,186], gl:[[217,273,192,234]]},
  4:{g:[251,218],a:0.55, c:[224,197], gl:[[221,278,197,241]]},
  5:{g:[292,176],a:0.06, gl:[[253,329,147,203]]},
};
const LD_SAW_TIP=[250,10], LD_STARTER=[40,16], LD_SAW_THICK=1.3;   // LD_SAW_THICK: cưa TO thêm 30% theo bề dày (vuông góc lam), chiều dài/tầm với giữ nguyên   // đầu mũi lam / lỗ dây giật — toạ độ cưa (gốc = tay cầm sau)
function _ldFrame(f){
  if(f._ldSpray){ const k=Math.min(LD_SPRAY_N-1,Math.max(0,f._ldSpray.n-1)); return LD_SPRAY_FR[k]; }   // 🧴 đang xịt: khung tư thế xịt
  const q=f._ldSaw;
  if(q){ if(q.ph==='start'){ const s=q.t/_egTps(); return s<LD_T.draw?2 : s<LD_T.grab?4 : s<LD_T.y1?3 : s<LD_T.ret?4 : s<LD_T.y2?3 : 2; }
    if(q.ph==='run') return q.cut?5:2;
    return 2; }
  return (f._ldStabT||0)>0 ? 1 : 0;
}
function _ldPuff(f,n,big){ if(!f._ldPuffs) f._ldPuffs=[];
  for(let i=0;i<n;i++) f._ldPuffs.push({x:LD_STARTER[0]+58+Math.random()*10, y:LD_STARTER[1]+16, vx:-0.3+Math.random()*1.4, vy:-(0.6+Math.random()*1.4), t:0, T:(big?40:26)+Math.random()*14, r:(big?9:6)+Math.random()*5, dark:!big}); }
// tầm cưa (đơn vị sân): từ tâm người tới mũi lam ở tư thế cưa (khung 5)
function _ldReach(f){ const im=LD_FR[5], nw=im.naturalWidth||349, nh=im.naturalHeight||341, P=LD_POSE[5];
  const dw=f.size*2*LD_VIS_MUL*(nw/Math.max(nw,nh)), tx=P.g[0]+Math.cos(P.a)*LD_SAW_TIP[0]-Math.sin(P.a)*LD_SAW_TIP[1];
  return (tx-nw/2)/nw*dw; }
function _ldAttack(f,e,dist){
  if(!e || e.dead || f._ldSaw || f._ldSpray) return;
  if(f.cooldown>0 || dist >= f.size+(e.size||20)+MELEE_REACH) return;
  e.takeDamage(LD_KNIFE_DMG, f, false, false, '', 'Blood Batch 1_Sprite');   // 🔪 dao bấm
  playSample('ld_stab',1.0);   // 🔊 "ouch" mỗi nhát đâm
  f.cooldown=LD_CD; f._ldStabT=Math.round(0.3*_egTps()); f.actionState='attack'; f.actionTimer=14;
}
function _ldSawSound(f,on){
  if(on){ f._ldSndOff=0;
    if(!f._ldSawSfx){ const a=AUDIO_SAMPLES['ld_saw']; if(!a) return; try{ const c=a.cloneNode(); c.loop=true; c.volume=1; _mixRoute(c); c.play().catch(()=>{}); f._ldSawSfx=c; }catch(e){} } }
  else if(f._ldSawSfx && ++f._ldSndOff>Math.round(0.25*_egTps())){ _stopLoopAudio(f._ldSawSfx); f._ldSawSfx=null; }   // rời khỏi tầm >0.25s mới tắt (khỏi giật cục khi địch ra vào mép tầm)
}
function _ldTick(f){
  if(f.dead || _arIsChick(f) || _arIsStone(f)){ if(f._ldSawSfx){ _stopLoopAudio(f._ldSawSfx); f._ldSawSfx=null; } f._ldSaw=null; f._ldSpray=null; return; }   // 🐔🗿 thành gà/tượng: cất cưa, ngừng xịt
  const tps=_egTps();
  if((f._ldStabT||0)>0) f._ldStabT--;
  _ldSprayTick(f);   // 🧴 xịt Flex Seal hồi máu
  if(!f._ldSaw && !f._ldSpray && (f._ldTaken||0)>=LD_TRIGGER){   // 😤 ăn đủ 250 dame → rút cưa
    f._ldTaken-=LD_TRIGGER; f._ldSaw={ph:'start',t:0,ev:{},dealt:0}; }
  const q=f._ldSaw; if(!q) return;
  q.t++; const s=q.t/tps;
  if(q.ph==='start'){
    f.vx=0; f.vy=0;
    if(s>=LD_T.grab && !q.ev.y1){ q.ev.y1=1; playSample('ld_start',1.0); _ldPuff(f,5,false); }   // 🔊 giật 1 (+ toàn bộ tiếng khởi động)
    if(s>=LD_T.ret && !q.ev.y2){ q.ev.y2=1; _ldPuff(f,6,false); }                              // giật 2
    if(s>=LD_T.on){ q.ph='run'; q.t=0; q.hit=0; _ldPuff(f,12,true); addShake(4,8); }             // 🪚 nổ máy
    return;
  }
  if(q.ph==='run'){
    const e=f.enemy; let cut=false;
    if(e && !e.dead && !(e.hp<=0)){ const dx=e.x-f.x, dy=e.y-f.y, es=e.size||20;
      const up = dy<0 && Math.abs(dx) < -dy*LD_UP_TAN;   // địch nằm ngay TRÊN ĐẦU (nón dựng đứng phía trên) → không với tới
      cut = !up && Math.hypot(dx,dy) <= _ldReach(f)+es*0.5; }   // tầm cưa = BÁN KÍNH quanh người (tới mũi lam), chỉ trừ phía trên đầu
    q.cut=cut;
    if(cut){ e._ldSawSlowT=2;   // 🐌 đang bị cưa: chậm 50% — CHỈ trong lúc lam cưa còn chạm (ra khỏi tầm là hết ngay), không hiện hiệu ứng làm chậm nào
      if(--q.hit<=0){ q.hit=Math.round(LD_SAW_HIT_S*tps); q.n=(q.n||0)+1;
        const _h0=e.hp; e.takeDamage(LD_SAW_DMG, f, false, false, '', q.n%3===1?'Blood Batch 1_Sprite':null);
        q.dealt+=Math.max(0,(_h0||0)-(e.hp||0));   // máu THỰC địch mất vì cưa trong lượt này
        if(!q.said && q.dealt>LD_SHOUT_DMG){ q.said=true; playPrioritySample('ld_shout',1.8,1,1.7); }   // 😤 "Now that's..." — câu tủ: kênh ưu tiên, to hơn + hạ tiếng khác (cả tiếng cưa) suốt câu
        _ldBleed(f,e); if(q.n%2) addShake(2,3); } }
    else q.hit=0;
    _ldSawSound(f,cut);
    if(q.t>=Math.round(LD_RUN_S*tps)){ q.ph='stow'; q.t=0; q.cut=false; _ldPuff(f,8,false); if(f._ldSawSfx){ _stopLoopAudio(f._ldSawSfx); f._ldSawSfx=null; } }
    return;
  }
  if(q.ph==='stow' && s>=LD_T.stow) f._ldSaw=null;   // 🪚 tắt máy, cất cưa
}
// 🩸 máu văng lúc cưa: tia máu phụt ra từ chỗ lam chạm người (bắn ngược về phía sau + toé lên), rơi xuống thành vũng nhỏ rồi khô dần
let ldBlood=[], ldSplats=[];
function _ldBleed(f,e){
  const dir=e.x>=f.x?1:-1, es=e.size||20, cx=e.x-dir*es*0.35, cy=e.y+(Math.random()-0.5)*es*0.35;
  for(let i=0;i<11;i++){ const a=-Math.PI/2+(Math.random()-0.5)*2.4, sp=3+Math.random()*5.5;   // phụt lên trên + toé 2 bên chỗ lam chạm (11 hạt = bớt 30%)
    const gy=cy+es*(0.35+Math.random()*0.6); ldBlood.push({x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-1,r:2+Math.random()*3.2,t:0,T:24+Math.random()*16,gy,fd:es*0.3}); }
  ldMist.push({x:cx,y:cy,r:es*0.55,t:0,T:12});   // đám sương máu ngắn ngay vết cưa
}
let ldMist=[];
function _ldBloodTick(){
  for(let i=ldBlood.length-1;i>=0;i--){ const b=ldBlood[i]; b.t++; b.x+=b.vx; b.y+=b.vy; b.vy+=0.38; b.vx*=0.97;
    if(b.vy>0 && b.y>=b.gy){ ldBlood.splice(i,1); }   // chỉ phun ra rồi mờ dần, gần chạm đất là tan — KHÔNG đọng thành vũng/chấm
    else if(b.t>=b.T*1.8) ldBlood.splice(i,1); }
  for(let i=ldSplats.length-1;i>=0;i--) if(++ldSplats[i].t>=ldSplats[i].T) ldSplats.splice(i,1);
  for(let i=ldMist.length-1;i>=0;i--) if(++ldMist[i].t>=ldMist[i].T) ldMist.splice(i,1);
}
function _ldDrawSplats(){ if(!ldSplats.length) return; ctx.save();
  for(const p of ldSplats){ ctx.globalAlpha=0.8*Math.min(1,(p.T-p.t)/40); ctx.fillStyle='#7f0000'; ctx.beginPath(); ctx.ellipse(p.x,p.y,p.r,p.r*0.55,0,0,Math.PI*2); ctx.fill(); }
  ctx.restore(); }
function _ldDrawBlood(){ if(!ldBlood.length && !ldMist.length) return; ctx.save();
  for(const m of ldMist){ const u=m.t/m.T, r=m.r*(0.6+u*0.9), g=ctx.createRadialGradient(m.x,m.y,0,m.x,m.y,r); g.addColorStop(0,`rgba(198,40,40,${0.55*(1-u)})`); g.addColorStop(1,'rgba(140,0,0,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(m.x,m.y,r,0,Math.PI*2); ctx.fill(); }
  for(const b of ldBlood){ ctx.globalAlpha=Math.max(0,Math.min(1,(b.T-b.t)/8, b.vy>0 ? (b.gy-b.y)/b.fd : 1));   // rơi xuống gần đất → mờ dần tới 0 ctx.fillStyle='#c62828'; ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#e53935'; ctx.lineWidth=b.r*0.9; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(b.x,b.y); ctx.lineTo(b.x-b.vx*1.6,b.y-b.vy*1.6); ctx.stroke(); }
  ctx.restore(); }
// ---- 🧴 SKILL XỊT FLEX SEAL: đứng XA địch + hết hồi → xịt bình vào người 3 lần (mỗi lần +50 máu, tia xịt đen xám), xịt xong hồi 8s.
const LD_SPRAY_CD_S=8, LD_SPRAY_N=3, LD_SPRAY_GAP_S=0.45, LD_SPRAY_HEAL=50, LD_SPRAY_FAR=2.2;
// mỗi lần xịt dùng 1 khung tư thế (LD_FR 6/7/8) — nz = vòi xịt (px khung 349×341), to = chỗ tia xịt bay tới (cổ/ngực)
const LD_SPRAY_FR=[6,7,8], LD_SPRAY_POSE=[{nz:[61,48],to:[186,112]},{nz:[63,55],to:[200,122]},{nz:[79,20],to:[200,128]}];
let ldSprayP=[];
function _ldFar(f,e){ return !!e && !e.dead && Math.hypot(e.x-f.x,e.y-f.y) > (f.size+(e.size||20))*LD_SPRAY_FAR; }
function _ldSprayTick(f){
  const tps=_egTps();
  if(!f._ldSpray){
    if((f._ldSprayCD=(f._ldSprayCD===undefined?Math.round(LD_SPRAY_CD_S*tps):f._ldSprayCD)-1)>0) return;
    if(f._ldSaw || f._isHardCC() || !_ldFar(f,f.enemy) || f.hp>=f.maxHp) { f._ldSprayCD=0; return; }   // chỉ xịt khi đứng XA địch (và còn thiếu máu)
    f._ldSpray={t:0,n:0}; return; }
  const q=f._ldSpray; q.t++; const gap=Math.round(LD_SPRAY_GAP_S*tps);
  if(q.n<LD_SPRAY_N && q.t>=q.n*gap+Math.round(0.12*tps)){   // 💨 1 lần xịt: hồi 50 máu + tiếng + tia xịt
    q.n++; const amt=Math.min(LD_SPRAY_HEAL, f.maxHp-f.hp); f.hp=Math.min(f.maxHp,f.hp+LD_SPRAY_HEAL);
    _matchStats[f.team].healed += Math.max(0,amt); _healFloat(f.x,f.y,f.size,LD_SPRAY_HEAL,f);   // hiện +50 như mọi kiểu hồi khác
    playSample('ld_spray',1.0); q.burst=Math.round(0.3*tps);
    if(q.n===1){ f._ldHealV = f._ldHealV ? 3-f._ldHealV : 1+(Math.random()<0.5?1:0); playSample('ld_heal'+f._ldHealV,1.0); } }   // 🗣️ 1 câu thoại/lượt xịt: lần đầu ngẫu nhiên, sau đó luân phiên 1↔2
  if(q.burst>0) q.burst--;
  if(q.t>=LD_SPRAY_N*gap+Math.round(0.25*tps)){ f._ldSpray=null; f._ldSprayCD=Math.round(LD_SPRAY_CD_S*tps); }   // ⏱️ xịt XONG mới đếm 8s
}
