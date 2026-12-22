
// ==================== 🌧️⚡ WET CAT — MƯA THEO CHÂN + SÉT ====================
// Vào trận là trời đổ mưa quanh chỗ Wet Cat đứng; nó đi tới đâu vùng mưa lan tới đó (để lại VĨNH VIỄN — cùng kiểu vệt
// dãi Wet Cat đời đầu, giờ là đám mưa). Thỉnh thoảng sét giáng xuống trong vùng mưa cho có không khí.
// • Địch đứng trong mưa: mất 30 máu/s.
// • Cứ ở trong mưa đủ 4s (cộng dồn) là 1 lần tung xúc xắc 25%: trúng thì bị SÉT ĐÁNH — 100 dame + choáng điện 1s,
//   người giật đùng đùng sáng loé lòi xương (kiểu hoạt hình, theo đúng hình avatar của con bị đánh — xem _wcXray).
// Quân triệu hồi có máu ăn y hệt (mưa + sét).
const WC_TPS=60*GAME_SPEED*TIME_SCALE;
const WC_RAIN_R=92;                       // bán kính mỗi đốm mưa dọc đường đi
const WC_RAIN_DMG=30;                     // mỗi 0.5s → 60 máu/s (anh nâng 20 → 30 ngày 14/11)
const WC_ZAP_EVERY=2.5, WC_ZAP_P=0.5, WC_ZAP_DMG=100, WC_ZAP_STUN=1;
const WC_CELL=32;
let wcRain=[];          // {x,y,r,team,owner}
let wcRainCells=[];     // ô lưới đã có mưa {x,y,team} — rải hạt mưa/gợn nước đều theo DIỆN TÍCH thay vì theo số đốm
let _wcCellKeys=new Set(), _wcRainCache=null;
let wcRainFx=[];        // hạt mưa đang rơi {x,gy,h,v,L}
let wcRipples=[];       // gợn nước dưới đất
let wcBolts=[];         // tia sét {pts,x,y,t0,big}
let _wcRainSfx=null;
function _wcRainReset(){ wcRain=[]; wcRainCells=[]; _wcCellKeys=new Set(); _wcRainCache=null; wcRainFx=[]; wcRipples=[]; wcBolts=[]; }
function _wcRainKeepWin(team){ const keep=wcRain.filter(c=>c.team===team); _wcRainReset(); for(const c of keep) _wcRainAdd(c); }
function _wcRainAdd(c){
  wcRain.push(c);
  // ô lưới mới phủ mưa
  const r=c.r;
  for(let gx=Math.floor((c.x-r)/WC_CELL); gx<=Math.floor((c.x+r)/WC_CELL); gx++)
    for(let gy=Math.floor((c.y-r)/WC_CELL); gy<=Math.floor((c.y+r)/WC_CELL); gy++){
      const cx=(gx+0.5)*WC_CELL, cy=(gy+0.5)*WC_CELL; if(Math.hypot(cx-c.x,cy-c.y)>r) continue;
      const k=gx+','+gy+','+c.team; if(_wcCellKeys.has(k)) continue; _wcCellKeys.add(k); wcRainCells.push({x:cx,y:cy,team:c.team}); }
  _wcRainStamp(c);
}
// 🖌️ đóng dấu đốm mưa vào bitmap nền ướt (1 lần / đốm; mỗi frame chỉ blit 1 lần — cùng cách vệt dãi cũ _drlStampPuddle)
function _wcRainStamp(c){
  if(!_wcRainCache){ _wcRainCache=document.createElement('canvas'); _wcRainCache.width=Math.ceil(W*_ARENA_SS); _wcRainCache.height=Math.ceil(H*_ARENA_SS); }
  const g=_wcRainCache.getContext('2d');
  g.save(); g.scale(_ARENA_SS,_ARENA_SS);
  g.shadowColor='#0a1428'; g.shadowBlur=c.r*0.5; g.fillStyle='#0a1428';   // ĐỤC 1 màu → chồng nhau không lộ mối nối (độ trong lấy lúc blit)
  g.beginPath(); g.arc(c.x,c.y,c.r*0.8,0,Math.PI*2); g.fill();
  g.restore();
}
function _wcRainRebuild(){ const all=wcRain; _wcRainReset(); for(const c of all) _wcRainAdd(c); }
// đốm mưa (phe KHÁC team) chứa điểm (x,y) — pad = chạm mép cũng tính
function _wcRainAt(team,x,y,pad){
  for(const c of wcRain){ if(c.team===team) continue; const dx=x-c.x, dy=y-c.y, rr=c.r+pad; if(dx*dx+dy*dy<rr*rr) return c; }
  return null;
}
function _wcRainAny(x,y){ for(const c of wcRain){ const dx=x-c.x, dy=y-c.y; if(dx*dx+dy*dy<c.r*c.r) return c; } return null; }
// ⚡ tia sét gấp khúc từ trời giáng xuống (x,y)
function _wcBolt(x,y,big){
  const top=y-460, pts=[[x+(Math.random()-0.5)*90, top]];
  let px=pts[0][0];
  for(let yy=top+16; yy<y; yy+=14+Math.random()*18){ px+=(Math.random()-0.5)*30+(x-px)*0.18; pts.push([px,yy]); }
  pts.push([x,y]);
  const br=[];   // nhánh rẽ phụ
  for(let k=0;k<(big?3:2);k++){ const i=2+((Math.random()*(pts.length-4))|0); if(!pts[i]) continue; let bx=pts[i][0], by=pts[i][1]; const b=[[bx,by]], s=Math.random()<0.5?-1:1;
    for(let j=0;j<4;j++){ bx+=s*(8+Math.random()*14); by+=10+Math.random()*12; b.push([bx,by]); } br.push(b); }
  wcBolts.push({pts, br, x, y, t0:performance.now(), big:!!big});
}
function _wcZap(o, owner){
  const isF=fighters.includes(o), sz=o.size||20;
  _wcBolt(o.x, o.y+sz*0.2, true);
  playSample('holy_thunder',0.9); addShake(9,14);
  o._wcZapT=Math.round(WC_TPS*WC_ZAP_STUN); o._wcZapSd=Math.random()*99;
  if(isF) o.takeDamage(WC_ZAP_DMG, owner); else _summonTakeDamage(o, WC_ZAP_DMG, owner);
  if(isF || o.stun!==undefined) o.stun=Math.max(o.stun||0, Math.round(WC_TPS*WC_ZAP_STUN));   // ⚡ choáng điện 1s
  floatTexts.push({x:o.x,y:o.y-sz-30,text:'⚡ ZAP!',color:'#80d8ff',life:50,big:true});
}
function _wcTick(){
  // chủ gục → mưa tạnh (bỏ đốm mưa của nó)
  if(wcRain.some(c=>!c.owner || c.owner.dead)){ const keep=wcRain.filter(c=>c.owner && !c.owner.dead); _wcRainReset(); for(const c of keep) _wcRainAdd(c); }
  let anyWet=false;
  for(const f of fighters){
    if(f.type!=='wetcat' || f.dead) continue;
    anyWet=true;
    f._wcAge=(f._wcAge||0)+1;
    // 🌧️ mưa lan theo chân: cách đốm gần nhất ≥ 45% bán kính thì đóng thêm 1 đốm mới
    if(!f._wcLast || Math.hypot(f.x-f._wcLast.x,f.y-f._wcLast.y)>WC_RAIN_R*0.45){
      f._wcLast={x:f.x,y:f.y}; _wcRainAdd({x:f.x,y:f.y,r:WC_RAIN_R,team:f.team,owner:f}); }
    // 🌩️ thỉnh thoảng sét đánh xuống chỗ ngẫu nhiên trong vùng mưa (chỉ cho có không khí — dame là phần tung xúc xắc bên dưới)
    if(f._wcAmbCD===undefined) f._wcAmbCD=Math.round(WC_TPS*2);
    if(--f._wcAmbCD<=0){
      f._wcAmbCD=Math.round(WC_TPS*(2.5+Math.random()*3));
      const mine=wcRainCells.filter(c=>c.team===f.team);
      if(mine.length){ const c=mine[(Math.random()*mine.length)|0], x=c.x+(Math.random()-0.5)*WC_CELL, y=c.y+(Math.random()-0.5)*WC_CELL;
        if(_wcRainAny(x,y)){ _wcBolt(x,y,false); playSample('holy_thunder',0.4); addShake(3,6); } }
    }
  }
  // 🔊 tiếng mưa rả rích suốt lúc có Wet Cat trên sàn
  if(anyWet && !_wcRainSfx){ const a=AUDIO_SAMPLES['dp_rain'];
    if(a){ try{ const c=a.cloneNode(); c.loop=true; c.volume=0.45; _mixRoute(c); c.play().catch(()=>{}); _wcRainSfx=c; }catch(e){} } }
  else if(!anyWet && _wcRainSfx){ _stopLoopAudio(_wcRainSfx); _wcRainSfx=null; }
  // địch (+ quân triệu hồi có máu) trong mưa
  const half=Math.round(WC_TPS*0.5), zapT=Math.round(WC_TPS*WC_ZAP_EVERY);
  const units=[...fighters.filter(o=>!o.dead)];
  for(const arr of _hpSummonArrays()) for(const u of arr) if(u && !u.dead && u.hp>0) units.push(u);
  for(const o of units){
    if((o._wcZapT||0)>0) o._wcZapT--;
    if(!wcRain.length) continue;
    const c=_wcRainAt(o.team,o.x,o.y,(o.size||20)*0.5);
    if(!c){ o._wcRainDot=0; continue; }
    const isF=fighters.includes(o);
    o._wcRainDot=(o._wcRainDot||0)+1;
    if(o._wcRainDot>=half){ o._wcRainDot=0;
      if(isF) o.takeDamage(WC_RAIN_DMG, c.owner, false, true); else _summonTakeDamage(o, WC_RAIN_DMG, c.owner, false, true); }
    o._wcZapAcc=(o._wcZapAcc||0)+1;
    if(o._wcZapAcc>=zapT){ o._wcZapAcc=0; if(Math.random()<WC_ZAP_P && !o.dead && o.hp>0) _wcZap(o, c.owner); }
  }
}
