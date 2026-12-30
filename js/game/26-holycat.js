// ==================== 👼 HOLY CAT — DẠNG THIÊN THẦN ====================
// Gục lần đầu → hoá thiên thần (500 máu). Vẫn giáng sét như cũ; THÊM: cứ 5s (tính từ lúc laze trước TẮT) gọi 1 cột laze
// khổng lồ từ trời xuống ngay chỗ địch, bám theo địch 3s với tốc chậm hơn meme 70%. Đứng trong laze: 50 máu/s.
// Laze đi qua đâu mặt đất cháy LỬA TRẮNG tới đó; địch đứng trong vùng lửa: 30 máu/s, bước ra khỏi lửa là hết mất máu.
// Trúng cả quân triệu hồi có máu (summon trước, meme sau).
const VAMP_BAT_HP=100;   // 🦇 Vampire Cat hoá dơi khi máu chạm mốc này
const HOLY_BOLT_CD=Math.round(3*60*GAME_SPEED*TIME_SCALE);   // ⚡ Holy Cat giật sét mỗi 3s thật (không còn phản đòn)
const HOLY_ANGEL_SIZE=1.1, HOLY_ANGEL_HP=500, HL_FIRST_S=2, HL_CD_S=2.5, HL_DUR_S=3, HL_SPD=0.3, HL_DPS=50, HW_DPS=30, HW_LIFE_S=5, HL_TICK_S=0.5;
let holyLasers=[], holyFires=[], _hlId=0, hwParts=[];
let _hlSfx=null;
function _hlSfxStart(){ if(_hlSfx) return; const a=AUDIO_SAMPLES['hl_laser']; if(!a) return; try{ const c=a.cloneNode(); c.loop=true; c.volume=1; _mixRoute(c); c.play().catch(()=>{}); _hlSfx=c; }catch(e){} }
function _hlSfxStop(){ if(_hlSfx){ _stopLoopAudio(_hlSfx); _hlSfx=null; } }
function _hlTargets(team){ const out=[]; for(const a of _hpSummonArrays()) for(const u of a) if(u && !u.dead && u.hp>0 && u.team!==team) out.push(u);
  for(const f of fighters) if(!f.dead && f.team!==team) out.push(f); return out; }
function _hlR(f){ return (f._hlBaseSize||f.size)*0.85; }   // cột laze giữ cỡ cũ (không to theo thân thiên thần)
function _holyTick(){
  const tps=_egTps(), tk=Math.max(1,Math.round(HL_TICK_S*tps));
  for(const f of fighters){ if(f.type!=='holycat' || f.dead || !f._holyAngel || _arIsChick(f) || _arIsStone(f)) continue;
    if(holyLasers.some(l=>l.owner===f)) continue;                     // laze đang chiếu → chưa đếm hồi chiêu
    if((f._hlCD=(f._hlCD||0)-1)>0) continue;
    const e=f.enemy; if(!e || e.dead) continue;
    _hlSfxStart();   // 🔊 tiếng laze lặp suốt lúc chiếu
    holyLasers.push({id:++_hlId, owner:f, team:f.team, x:e.x, y:e.y, t:0, T:Math.round(HL_DUR_S*tps), r:_hlR(f), lx:e.x, ly:e.y, hit:new Map()});
    f.attackAvatarTimer=Math.max(f.attackAvatarTimer||0,20); addShake(6,10); }
  for(let i=holyLasers.length-1;i>=0;i--){ const L=holyLasers[i], f=L.owner;
    if(!f || f.dead || _arIsChick(f) || _arIsStone(f) || ++L.t>=L.T){ holyLasers.splice(i,1); if(f && !f.dead) f._hlCD=Math.round(HL_CD_S*tps); if(!holyLasers.length) _hlSfxStop(); continue; }   // ⏱️ hồi 2.5s tính từ lúc laze tắt
    const e=f.enemy;
    if(e && !e.dead){ const dx=e.x-L.x, dy=e.y-L.y, d=Math.hypot(dx,dy), sp=5*MOVE_MULT*HL_SPD;   // chậm hơn tốc meme thường 70%
      if(d>0.5){ const m=Math.min(sp,d); L.x+=dx/d*m; L.y+=dy/d*m; } }
    if(Math.hypot(L.x-L.lx,L.y-L.ly)>=L.r*0.5 || L.t===1){ holyFires.push({lid:L.id,x:L.x,y:L.y,r:L.r*0.9,team:L.team,owner:f,t:0,T:Math.round(HW_LIFE_S*tps),seed:Math.random()*99}); L.lx=L.x; L.ly=L.y; }   // 🔥 cháy lửa trắng theo đường laze
    for(const u of _hlTargets(L.team)){ if(Math.hypot(u.x-L.x,u.y-L.y) > L.r+(u.size||20)*0.4) continue;
      const c=(L.hit.get(u)||0)-1; if(c<=0){ L.hit.set(u,tk); u.takeDamage(Math.round(HL_DPS*HL_TICK_S), f, false, true, '', null, true); } else L.hit.set(u,c); }
  }
  for(let i=holyFires.length-1;i>=0;i--){ if(++holyFires[i].t>=holyFires[i].T) holyFires.splice(i,1); }
  // 🔥 lửa hạt: mỗi vùng cháy liên tục phun đốm lửa bốc lên (đốm nào cũng trắng rực lúc sinh → ngả vàng, nhỏ dần rồi tan)
  for(const z of holyFires){ const fa=Math.min(1,(z.T-z.t)/45); if(Math.random()>0.6*fa) continue;
    for(let k=0;k<1;k++){ const a=Math.random()*Math.PI*2, d=Math.sqrt(Math.random())*z.r*0.55;
      hwParts.push({x:z.x+Math.cos(a)*d, y:z.y+Math.sin(a)*d*0.45, vx:(Math.random()-0.5)*0.5, vy:-(0.7+Math.random()*1.1), t:0, T:20+Math.random()*16, r:z.r*(0.16+Math.random()*0.14), ph:Math.random()*6}); } }
  for(let i=hwParts.length-1;i>=0;i--){ const q=hwParts[i]; q.t++; q.x+=q.vx+Math.sin(q.t*0.25+q.ph)*0.35; q.y+=q.vy; q.vy*=0.985; if(q.t>=q.T) hwParts.splice(i,1); }
  if(!holyFires.length) return;
  for(const u of _hlTargets(-1)){ let F=null;
    for(const z of holyFires){ if(z.team===u.team) continue; if(Math.hypot(u.x-z.x,u.y-z.y) < z.r+(u.size||20)*0.35){ F=z; break; } }
    if(!F){ u._hwCD=0; continue; }                                     // ra khỏi lửa → hết mất máu
    u._holyFireT=3;                                                    // lửa trắng bám người lúc còn đứng trong vùng
    if((u._hwCD=(u._hwCD||0)-1)<=0){ u._hwCD=tk; u.takeDamage(Math.round(HW_DPS*HL_TICK_S), F.owner&&!F.owner.dead?F.owner:{team:F.team,x:F.x,y:F.y,owner:F.owner}, false, true, '', null, true); }
  }
}
// 🔥 vệt LỬA TRẮNG kiểu LỬA HẠT: mặt đất chỉ có quầng sáng rất mềm (không viền cứng), lửa là hàng trăm đốm sáng mềm cộng sáng
//    bốc lên — đốm mới trắng rực, già dần ngả vàng kem, nhỏ lại rồi tan → chồng lên nhau thành ngọn lửa phập phồng tự nhiên.
let _hwSpr=null;
function _hwSprites(){
  if(_hwSpr) return _hwSpr;
  const mk=(stops)=>{ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'), gr=g.createRadialGradient(32,32,0,32,32,32);
    for(const [o,col] of stops) gr.addColorStop(o,col); g.fillStyle=gr; g.fillRect(0,0,64,64); return c; };
  _hwSpr={ hot:mk([[0,'rgba(255,255,255,1)'],[0.35,'rgba(255,252,235,0.7)'],[1,'rgba(255,240,200,0)']]),
           warm:mk([[0,'rgba(255,236,170,0.9)'],[0.45,'rgba(255,214,120,0.35)'],[1,'rgba(255,200,100,0)']]),
           glow:mk([[0,'rgba(255,246,215,0.55)'],[0.6,'rgba(255,230,170,0.18)'],[1,'rgba(255,220,150,0)']]) };
  return _hwSpr;
}
function _holyDrawFires(){
  for(const f of fighters) if((f._holyFireT||0)>0) f._holyFireT--;
  for(const a of _hpSummonArrays()) for(const u of a) if(u && (u._holyFireT||0)>0) u._holyFireT--;
  if(!holyFires.length && !hwParts.length) return;
  const S=_hwSprites();
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(const z of holyFires){ const a=Math.min(1,z.t/10)*Math.min(1,(z.T-z.t)/45)*0.26, R=z.r*1.1;   // quầng sáng mềm trên mặt đất
    ctx.globalAlpha=a; ctx.drawImage(S.glow,z.x-R,z.y-R*0.5,R*2,R); }
  for(const q of hwParts){ const u=q.t/q.T, r=q.r*(1-u*0.55), a=Math.sin(Math.min(1,u*3.5)*Math.PI/2)*(1-u);   // bùng lên nhanh rồi tàn dần
    ctx.globalAlpha=a*0.4; ctx.drawImage(S.warm,q.x-r*1.1,q.y-r*2.6,r*2.2,r*3.6);   // kéo dài theo chiều dọc → ra hình lưỡi lửa
    if(u<0.55){ ctx.globalAlpha=a*0.65*(1-u/0.55); ctx.drawImage(S.hot,q.x-r*0.65,q.y-r*1.7,r*1.3,r*2.3); } }
  ctx.restore();
}
function _holyDrawLasers(){
  if(!holyLasers.length) return;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(const L of holyLasers){ const tps=_egTps(), aIn=Math.min(1,L.t/(0.18*tps)), aOut=Math.min(1,(L.T-L.t)/(0.25*tps)), a=aIn*aOut, R=L.r*(0.9+0.08*Math.sin(L.t*0.6));
    const top=0, bot=L.y+R*0.35;   // cột sáng chiếu từ đúng mép trên sân xuống
    // cột sáng: quầng rộng → thân vàng nhạt → lõi trắng
    for(const [w,col] of [[R*1.6,`rgba(255,236,150,${0.16*a})`],[R*1.05,`rgba(255,246,200,${0.26*a})`],[R*0.5,`rgba(255,255,255,${0.55*a})`]]){
      const g=ctx.createLinearGradient(L.x-w,0,L.x+w,0); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(0.5,col); g.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=g; ctx.fillRect(L.x-w,top,w*2,bot-top); }
    // vòng chạm đất + hạt sáng bốc lên trong cột
    const rg=ctx.createRadialGradient(L.x,bot,0,L.x,bot,R*1.5); rg.addColorStop(0,`rgba(255,255,255,${0.8*a})`); rg.addColorStop(0.4,`rgba(255,240,170,${0.4*a})`); rg.addColorStop(1,'rgba(255,230,140,0)');
    ctx.fillStyle=rg; ctx.beginPath(); ctx.ellipse(L.x,bot,R*1.5,R*0.55,0,0,Math.PI*2); ctx.fill();
    for(let k=0;k<7;k++){ const ph=((L.t*0.03)+k/7)%1, px=L.x+Math.sin(k*2.7+L.t*0.05)*R*0.6, py=bot-ph*R*5;
      ctx.fillStyle=`rgba(255,255,230,${0.8*a*(1-ph)})`; ctx.beginPath(); ctx.arc(px,py,1.6+R*0.04,0,Math.PI*2); ctx.fill(); } }
  ctx.restore();
}
