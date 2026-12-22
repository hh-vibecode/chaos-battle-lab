// ===================== 🎖️ COMMANDER CAT — HỒI TƯỞNG CHIẾN TRANH (PTSD) — làm lại 23/11 =====================
// Bỏ đội 12 lính (anh chốt 23/11): Commander tự ra trận như meme thường (1000 máu); lúc tỉnh táo thì bắn súng trường.
// Chu kỳ: 5s tỉnh táo → 6s HỒI TƯỞNG:
//   ① 0.5s KÍCH HOẠT: mũ lệch (ảnh CM_PTSD = ảnh gốc CHỈ lệch mũ — anh dặn không sửa biểu cảm), sàn rút sang sepia,
//      ù tai + tim đập + "why are we still here… just to suffer"
//   ② 5s OANH KÍCH cả sân, 4 loại hoả lực NGẪU NHIÊN ĐAN XEN liên tục: máy bay rải thảm (bóng lướt chéo, bom ưu tiên chỗ có địch) ·
//      pháo 2 góc trên-trái / dưới-phải (bắn cầu vồng → vùng lửa đốt theo giây + làm chậm) · minigun quét quạt từ 2 mép (đẩy lùi) · lựu đạn nảy
//   ③ 0.5s TAN: khói tan, sân sáng lại, mũ ngay ngắn, tiếng chiến trường tắt phụt.
// Đang hồi tưởng: tốc chạy còn 10%, không bắn. Oanh kích trúng cả CHÍNH NÓ nhưng chỉ ăn 25% (giảm 75%); đồng đội không dính.
// Ảnh vũ khí = PNG thật (pngimg.com, anh dặn 23/11) — súng / pháo nằm ở mép sân, code lo chuyển động; nổ / lửa / khói / vệt đạn vẽ bằng code.
const CM_TPS=60*GAME_SPEED*TIME_SCALE;
const CM_CALM=Math.round(5*CM_TPS), CM_TRIG=Math.round(0.5*CM_TPS), CM_RAID=Math.round(5*CM_TPS), CM_AFTER=Math.round(0.5*CM_TPS), CM_PTSD=CM_TRIG+CM_RAID+CM_AFTER;
const CM_PTSD_SPD=0.10, CM_SELF_MUL=0.25;
const CM_RIFLE_DMG=30, CM_RIFLE_CD=0.7;
const CM_BOMB_DMG=60, CM_BOMB_R=58;
const CM_SHELL_DMG=70, CM_SHELL_R=56, CM_FIRE_R=50, CM_FIRE_S=3, CM_FIRE_DMG=20;
const CM_MG_DMG=8, CM_MG_SPD=11;
const CM_GREN_DMG=90, CM_GREN_R=62;
const CM_EV_GAP=[0.35,0.6];   // giây giữa 2 đợt hoả lực (số dame / nhịp: em tự đặt, đo 4 trận thử 23/11)
const CM_FR=['CM_IDLE','CM_PTSD'].map(n=>{ const im=new Image(); im._noMask=true;
  im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.onerror=()=>{ im._missing=true; }; im.src='assets/img/commandercat/'+n+'.webp'; return im; });   // cùng 1 khung cắt → đổi ảnh không nhảy cỡ
const CM_IMG={}; for(const n of ['GRENADE','BOMB','SHELL','MINIGUN','CANNON','PLANE']){ const im=new Image(); im.src='assets/img/commandercat/CM_'+n+'.webp'; CM_IMG[n]=im; }
const _cmOk=im=>!!(im && im.complete && im.naturalWidth>0);
let cmFx=[], cmBul=[];
const _cmKbL=new Set();   // đang bị sức nổ đẩy
let _cmPlaneShadow=null;
const _cmH=a=>{ const s=Math.sin(a*127.1+311.7)*43758.5453; return s-Math.floor(s); };   // băm theo tick — hiệu ứng nền không dùng Math.random
const _cmLerp=(a,b,u)=>a+(b-a)*u;
const _cmS=f=>f._cm||(f._cm={ph:'calm',t:0,ev:0,last:'',snd:[],voice:null,shotCD:Math.round(CM_TPS*1)});
function _cmIsPtsd(f){ return !!(f && f._cm && f._cm.ph==='ptsd'); }
function _cmTilted(f){ return _cmIsPtsd(f) && f._cm.t<CM_TRIG+CM_RAID; }   // mũ lệch từ lúc kích hoạt tới hết oanh kích (pha tan thì mũ ngay lại)
function _cmSlow(f){ return (f.type==='commandercat' && _cmIsPtsd(f)) ? CM_PTSD_SPD : 1; }
function _cmK(f){ if(!_cmIsPtsd(f)) return 0; const t=f._cm.t; return t<CM_TRIG?t/CM_TRIG : t<CM_TRIG+CM_RAID?1 : Math.max(0,1-(t-CM_TRIG-CM_RAID)/CM_AFTER); }
function _cmDark(f){ if(!_cmIsPtsd(f)) return 0; const t=f._cm.t; return t<CM_TRIG?0.4*t/CM_TRIG : t<CM_TRIG+CM_RAID?Math.min(1,0.4+0.6*(t-CM_TRIG)/(CM_TPS*0.3)) : Math.max(0,1-(t-CM_TRIG-CM_RAID)/CM_AFTER); }
function _cmLevel(fn){ let k=0; for(const f of fighters) if(f.type==='commandercat' && !f.dead) k=Math.max(k,fn(f)); return k; }
function _cmFoes(f){ const out=[]; for(const o of fighters) if(o.team!==f.team && !o.dead && !_sdGone(o) && !o._raidHide) out.push(o); for(const u of _summonFoes(f.team)) out.push(u); return out; }
function _cmUnits(f){ const out=_cmFoes(f); if(!f.dead) out.push(f); return out; }   // ai dính oanh kích: địch + quân triệu hồi địch + CHÍNH NÓ
function _cmHit(f,o,dmg,dot){ if(!o || o.dead || o.hp<=0) return; const me=o===f, d=Math.max(1,Math.round(dmg*(me?CM_SELF_MUL:1)));
  if(fighters.includes(o)) o.takeDamage(d, me?null:f, false, !!dot); else _summonTakeDamage(o, d, f, false, !!dot); }
// sức nổ đẩy THẲNG thân vài nhịp (AI di chuyển kẹp tốc → cộng vx không ăn); tượng / Gigachad to / Berserk không cản nổi thì miễn như mọi đòn đẩy khác
function _cmPush(o,ax,ay,p){ if(_arIsStone(o) || (o.type==='gigachad' && _gcBig(o)) || (o.type==='berserkcat' && o.hp<o.maxHp*BK_UNSTOP_HP)) return;
  const d=Math.hypot(ax,ay)||1; o._cmKbX=(o._cmKbX||0)+ax/d*p; o._cmKbY=(o._cmKbY||0)+ay/d*p; _cmKbL.add(o); }
function _cmTarget(f,spread){ const L=_cmFoes(f), o=L.length?L[(Math.random()*L.length)|0]:null;
  const x=o?o.x:W*(0.2+Math.random()*0.6), y=o?o.y:H*(0.2+Math.random()*0.6), a=Math.random()*Math.PI*2, r=Math.random()*(spread||0);
  return {x:Math.max(16,Math.min(W-16,x+Math.cos(a)*r)), y:Math.max(16,Math.min(H-16,y+Math.sin(a)*r))}; }
const _cmSndLast={};
function _cmSnd(f,key,vol,dur,from,gap){   // gap: tối thiểu bao nhiêu tick giữa 2 lần cùng 1 tiếng (nổ dồn dập không ồn quá đà)
  if(gap && tick-(_cmSndLast[key]??-1e9)<gap) return null; _cmSndLast[key]=tick;
  const a=playSample(key,vol,dur); if(a && from){ try{ a.currentTime=from; }catch(e){} }
  if(a && f && f._cm) f._cm.snd.push(a); return a; }
function _cmStopSnd(f){ const C=f._cm; if(!C) return; for(const a of C.snd){ try{ a.pause(); a.currentTime=0; }catch(e){} } C.snd=[]; }
// ⏱️ chu kỳ tỉnh / hồi tưởng — gọi trong _updateCore (chạy cả lúc bị choáng: hồi tưởng không đợi ai)
function _cmTick(f){ const C=_cmS(f); C.t++;
  if(C.ph==='calm'){
    if(C.t>=CM_CALM){ C.ph='ptsd'; C.t=0; C.ev=0;
      C.voice=playSample('cm_why',1.0,CM_PTSD/CM_TPS);   // 🗣️ "why are we still here… just to suffer" — dài ~6s, khít trọn cơn hồi tưởng
      _cmSnd(f,'cm_ring',0.45,1.3,1.0); _cmSnd(f,'cm_heart',0.5,(CM_TRIG+CM_RAID)/CM_TPS);
      f.flash=Math.max(f.flash||0,8); }
    return; }
  const t=C.t;
  if(t===CM_TRIG) _cmSnd(f,'cm_siren',0.7,CM_RAID/CM_TPS);
  if(t>=CM_TRIG && t<CM_TRIG+CM_RAID && --C.ev<=0){ _cmEvent(f); C.ev=Math.round(CM_TPS*(CM_EV_GAP[0]+Math.random()*(CM_EV_GAP[1]-CM_EV_GAP[0]))); }
  if(t===CM_TRIG+CM_RAID){ _cmStopSnd(f);   // 🔇 tiếng chiến trường tắt phụt
    // 🌫️ tỉnh lại: súng / pháo / máy bay / bom / lựu đạn còn dở biến mất cùng cơn hồi tưởng; lửa + vết cháy + khói tàn nhanh trong 0.5s
    cmFx=cmFx.filter(e=>!(e.f===f && /^(plane|bomb|cannon|shell|mg|gren)$/.test(e.k)));
    cmBul=cmBul.filter(b=>b.f!==f);
    for(const e of cmFx) if((e.f===f && e.k==='fire') || e.k==='scorch' || e.k==='smoke'){ if(!e.T0) e.T0=e.T; e.T=Math.min(e.T,e.t+CM_AFTER); } }
  if(t>=CM_PTSD){ C.ph='calm'; C.t=0; if(C.voice){ try{ C.voice.pause(); }catch(e){} C.voice=null; } }
}
// 🔫 lúc tỉnh táo: bắn súng trường (gọi trong doAbility — choáng thì thôi bắn)
function _cmRifle(f){ const C=_cmS(f); if(C.ph==='ptsd') return;
  if(--C.shotCD>0) return;
  const e=_findClosestEnemy(f.team,f.x,f.y); if(!e){ C.shotCD=6; return; }
  const a=Math.atan2(e.y-f.y,e.x-f.x);
  projectiles.push({x:f.x+Math.cos(a)*f.size*1.1, y:f.y+Math.sin(a)*f.size*1.1, vx:Math.cos(a)*11, vy:Math.sin(a)*11, team:f.team, owner:f,
    dmg:CM_RIFLE_DMG, size:3.5, color:'#ffe082', life:80, sniper:false, isMcBullet:true});
  cmFx.push({k:'flash',x:f.x+Math.cos(a)*f.size*1.15,y:f.y+Math.sin(a)*f.size*1.15,a,t:0,T:5,s:0.55});
  playSample('gunshot',0.3,0.35); C.shotCD=Math.round(CM_TPS*CM_RIFLE_CD); f.actionState='attack'; f.actionTimer=8; }
// 💣 1 đợt hoả lực ngẫu nhiên (không lặp đúng loại vừa ra)
function _cmEvent(f){ const C=f._cm, K=['plane','arty','mg','gren'].filter(k=>k!==C.last), k=K[(Math.random()*K.length)|0]; C.last=k;
  if(k==='plane'){
    const dir=(Math.random()*4)|0, m=110, A=[[-m,-m],[W+m,-m],[W+m,H+m],[-m,H+m]], p0=A[dir], p1=A[(dir+2)%4];
    const ang=Math.atan2(p1[1]-p0[1],p1[0]-p0[0]), off=(Math.random()-0.5)*Math.min(W,H)*0.55, nx=-Math.sin(ang)*off, ny=Math.cos(ang)*off;
    cmFx.push({k:'plane',f,x0:p0[0]+nx,y0:p0[1]+ny,x1:p1[0]+nx,y1:p1[1]+ny,ang,t:0,T:Math.round(CM_TPS*1.25),drops:[0.24,0.36,0.48,0.6,0.72],di:0});
    _cmSnd(f,'cm_jet',0.75,1.5,2.1);
  } else if(k==='arty'){
    C.tl=!C.tl;   // luân phiên góc trên-trái / dưới-phải
    cmFx.push({k:'cannon',f,tl:C.tl,tg:_cmTarget(f,40),t:0,T:Math.round(CM_TPS*1.4),fireAt:Math.round(CM_TPS*0.3),rec:0});
  } else if(k==='mg'){
    const left=Math.random()<0.5, gy=H*(0.18+Math.random()*0.64), tg=_cmTarget(f,0);
    cmFx.push({k:'mg',f,left,gy,base:Math.atan2(tg.y-gy,tg.x-(left?0:W)),ph:Math.random()*6,t:0,T:Math.round(CM_TPS*1.3),fire0:Math.round(CM_TPS*0.2),fire1:Math.round(CM_TPS*1.15),mf:0});
  } else {
    const c=(Math.random()*4)|0;
    cmFx.push({k:'gren',f,sx:[-14,W+14,W+14,-14][c],sy:[-14,-14,H+14,H+14][c],tg:_cmTarget(f,35),t:0,Tf:Math.round(CM_TPS*0.95),T:Math.round(CM_TPS*1.35),rot:Math.random()*6});
  }
}
function _cmBoom(f,x,y,r,dmg,big){
  _susBoomFx(x,y,r*(big?1.05:0.95));   // 💥 dùng chung vụ nổ của Sus Cat (chớp trắng → cầu lửa nhiều lớp → tia lửa → khói đen)
  cmFx.push({k:'boom',x,y,r,t:0,T:Math.round(CM_TPS*(big?0.7:0.55))});   // (chỉ để hắt sáng sàn)
  cmFx.push({k:'scorch',x,y,r:r*0.62,t:0,T:Math.round(CM_TPS*4)});
  for(let i=0;i<3;i++) cmFx.push({k:'smoke',x:x+(Math.random()-0.5)*r*0.8,y:y+(Math.random()-0.5)*r*0.5,r:r*(0.5+Math.random()*0.35),t:-Math.round(CM_TPS*0.08*i),T:Math.round(CM_TPS*(1.3+Math.random()*0.6)),vx:(Math.random()-0.5)*0.35,vy:-0.15-Math.random()*0.25});
  for(const o of _cmUnits(f)){ const dx=o.x-x, dy=o.y-y; if(Math.hypot(dx,dy)<r+(o.size||20)*0.6){ _cmHit(f,o,dmg); if(!o.dead && o.hp>0) _cmPush(o,dx||0.01,dy,12); } }
  addShake(big?7:5, big?12:9);
}
const _cmCannonGeo=e=>{ const w=128, s=w/460, h=185*s, inT=Math.round(CM_TPS*0.22), outT=Math.round(CM_TPS*0.3);
  const k=e.t<inT?e.t/inT : e.t>e.T-outT?Math.max(0,(e.T-e.t)/outT) : 1, ez=1-Math.pow(1-k,3), rc=(e.rec||0)*7;
  const cx=e.tl?_cmLerp(-w*0.6,w*0.42,ez)-rc:_cmLerp(W+w*0.6,W-w*0.42,ez)+rc, cy=e.tl?h*0.62:H-h*0.42;
  return {cx,cy,w,flip:!e.tl,mx:cx+(e.tl?1:-1)*225*s,my:cy-80.5*s}; };   // ảnh 460×185: miệng nòng ở (455,12) → lệch tâm (+225,−80.5)
const _cmMgGeo=e=>{ const L0=Math.round(CM_TPS*0.18), u=Math.max(0,Math.min(1,(e.t-e.fire0)/(e.fire1-e.fire0)));
  const a=e.base+0.42*Math.sin(e.ph+u*Math.PI*1.6), k=e.t<L0?e.t/L0 : e.t>e.T-L0?Math.max(0,(e.T-e.t)/L0) : 1, L=_cmLerp(-34,44,1-Math.pow(1-k,3));
  return {a,mx:(e.left?0:W)+Math.cos(a)*L,my:e.gy+Math.sin(a)*L}; };
const _cmShellAt=(e,u)=>({x:_cmLerp(e.sx,e.tg.x,u), y:_cmLerp(e.sy,e.tg.y,u)-e.h*4*u*(1-u), gx:_cmLerp(e.sx,e.tg.x,u), gy:_cmLerp(e.sy,e.tg.y,u)});
function _cmGrenAt(e){ const u=Math.min(1,e.t/e.Tf), s={x:e.sx,y:e.sy}, A={x:_cmLerp(e.sx,e.tg.x,0.72),y:_cmLerp(e.sy,e.tg.y,0.72)}, B={x:_cmLerp(e.sx,e.tg.x,0.9),y:_cmLerp(e.sy,e.tg.y,0.9)};
  const [p,q,hh,v]=u<0.62?[s,A,70,u/0.62]:u<0.86?[A,B,22,(u-0.62)/0.24]:[B,e.tg,8,(u-0.86)/0.14];   // 3 cú nảy thấp dần
  return {x:_cmLerp(p.x,q.x,v), y:_cmLerp(p.y,q.y,v), h:hh*4*v*(1-v)}; }
function _cmWorldTick(){
  for(const f of fighters) if(f.type==='commandercat' && f.dead && f._cm && f._cm.ph==='ptsd'){ _cmStopSnd(f); if(f._cm.voice){ try{ f._cm.voice.pause(); }catch(e){} f._cm.voice=null; } f._cm.ph='calm'; f._cm.t=0; }
  for(const o of _cmKbL){ if(o.dead || o.hp<=0){ _cmKbL.delete(o); continue; }
    const s=o.size||20, dx=o._cmKbX*0.35, dy=o._cmKbY*0.35; o.x=Math.max(s,Math.min(W-s,o.x+dx)); o.y=Math.max(s,Math.min(H-s,o.y+dy)); o._cmKbX-=dx; o._cmKbY-=dy;
    if(Math.abs(o._cmKbX)+Math.abs(o._cmKbY)<0.3){ o._cmKbX=0; o._cmKbY=0; _cmKbL.delete(o); } }
  if(!cmFx.length && !cmBul.length) return;
  for(let i=cmFx.length-1;i>=0;i--){ const e=cmFx[i]; e.t++; const f=e.f;
    if(e.k==='plane'){ const u=e.t/e.T;
      while(e.di<e.drops.length && u>=e.drops[e.di]){ const d=e.drops[e.di++]; let x=_cmLerp(e.x0,e.x1,d), y=_cmLerp(e.y0,e.y1,d);
        if(x<12||x>W-12||y<12||y>H-12) continue;
        let best=null, bd=130; for(const o of _cmFoes(f)){ const q=Math.hypot(o.x-x,o.y-y); if(q<bd){ bd=q; best=o; } }   // 🎯 bom ưu tiên chỗ có địch
        if(best){ x+=(best.x-x)*0.8; y+=(best.y-y)*0.8; }
        cmFx.push({k:'bomb',f,x,y,t:0,T:Math.round(CM_TPS*0.42),h0:110}); } }
    else if(e.k==='bomb' && e.t>=e.T){ _cmSnd(null,'cm_boom',0.5,0.8,0,7); _cmBoom(f,e.x,e.y,CM_BOMB_R,CM_BOMB_DMG,false); }
    else if(e.k==='cannon'){ e.rec*=0.86;
      if(e.t===e.fireAt){ const G=_cmCannonGeo(e); e.rec=1;
        cmFx.push({k:'shell',f,sx:G.mx,sy:G.my,tg:e.tg,h:130,t:0,T:Math.round(CM_TPS*0.8)});
        cmFx.push({k:'flash',x:G.mx,y:G.my,a:e.tl?-0.35:Math.PI+0.35,t:0,T:7,s:1.4});
        cmFx.push({k:'smoke',x:G.mx,y:G.my,r:22,t:0,T:Math.round(CM_TPS*0.9),vx:e.tl?0.5:-0.5,vy:-0.4});
        _cmSnd(f,'cm_mortar',0.8,1.3); addShake(3,5); } }   // 🔊 tiếng rít đạn bay — cú nổ trong file rơi đúng ~0.8s = lúc đạn chạm đất
    else if(e.k==='shell' && e.t>=e.T){ _cmBoom(f,e.tg.x,e.tg.y,CM_SHELL_R,CM_SHELL_DMG,true);
      cmFx.push({k:'fire',f,x:e.tg.x,y:e.tg.y,r:CM_FIRE_R,t:0,T:Math.round(CM_TPS*CM_FIRE_S),dt:0}); }
    else if(e.k==='fire'){ const units=_cmUnits(f), half=Math.round(CM_TPS*0.5), dot=(++e.dt>=half); if(dot) e.dt=0;
      for(const o of units){ if(Math.hypot(o.x-e.x,o.y-e.y)>=e.r+(o.size||20)*0.4) continue;
        if(fighters.includes(o)) o._slowTimer=Math.max(o._slowTimer||0,10);   // 🐢 đứng trong lửa: chậm
        if(dot) _cmHit(f,o,CM_FIRE_DMG,true); } }
    else if(e.k==='mg'){ if(e.mf>0) e.mf--;
      if(e.t===e.fire0) _cmSnd(f,'cm_minigun',0.38,(e.fire1-e.fire0)/CM_TPS+0.05,0.15);
      if(e.t>=e.fire0 && e.t<e.fire1 && (e.t-e.fire0)%2===0){ const G=_cmMgGeo(e), a=G.a+(Math.random()-0.5)*0.06;
        cmBul.push({f,team:f.team,x:G.mx,y:G.my,vx:Math.cos(a)*CM_MG_SPD,vy:Math.sin(a)*CM_MG_SPD,life:90}); e.mf=2; } }
    else if(e.k==='gren'){ if(e.t<e.Tf) e.rot+=0.28;
      if(e.t>=e.T){ _cmSnd(null,'cm_grenade',0.55,0.9,0,7); _cmBoom(f,e.tg.x,e.tg.y,CM_GREN_R,CM_GREN_DMG,false); } }
    else if(e.k==='smoke' && e.t>0){ e.x+=e.vx; e.y+=e.vy; }
    if(e.t>=e.T) cmFx.splice(i,1);
  }
  // 🔥 đạn minigun: trúng 1 thân là mất, đẩy lùi theo hướng đạn
  for(let i=cmBul.length-1;i>=0;i--){ const b=cmBul[i]; b.x+=b.vx; b.y+=b.vy; b.life--; let gone=b.life<=0 || b.x<-30 || b.x>W+30 || b.y<-30 || b.y>H+30;
    if(!gone) for(const o of _cmUnits(b.f)){ if(Math.hypot(o.x-b.x,o.y-b.y)<(o.size||20)*0.8){ _cmHit(b.f,o,CM_MG_DMG); if(!o.dead && o.hp>0) _cmPush(o,b.vx,b.vy,3.2); gone=true; break; } }
    if(gone) cmBul.splice(i,1); }
}
function _cmImg(n,x,y,w,rot,flipX,alpha){ const im=CM_IMG[n]; if(!_cmOk(im)) return; const h=w*im.naturalHeight/im.naturalWidth;
  ctx.save(); ctx.translate(x,y); if(rot) ctx.rotate(rot); if(flipX) ctx.scale(-1,1); if(alpha!=null) ctx.globalAlpha*=alpha; ctx.drawImage(im,-w/2,-h/2,w,h); ctx.restore(); }
function _cmShadowBlob(x,y,rx,a){ ctx.save(); ctx.globalAlpha=a; ctx.fillStyle='#120b05'; ctx.beginPath(); ctx.ellipse(x,y,rx,rx*0.45,0,0,Math.PI*2); ctx.fill(); ctx.restore(); }
// 🟫 DƯỚI meme: sàn rút sepia + tối sầm, chớp lửa hắt sàn, vết cháy, vùng lửa, bóng bom / đạn / lựu đạn
function _cmDrawUnder(){
  const k=_cmLevel(_cmK), dk=_cmLevel(_cmDark);
  if(k>0.001){ ctx.save();
    ctx.globalCompositeOperation='saturation'; ctx.globalAlpha=0.9*k; ctx.fillStyle='#808080'; ctx.fillRect(-W,-H,W*3,H*3);   // rút màu
    ctx.globalCompositeOperation='multiply'; ctx.globalAlpha=0.8*k; ctx.fillStyle='#c4996a'; ctx.fillRect(-W,-H,W*3,H*3);    // nâu sepia
    ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=0.5*dk; ctx.fillStyle='#120a04'; ctx.fillRect(-W,-H,W*3,H*3);   // tối sầm
    const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.3,W/2,H/2,Math.max(W,H)*0.8); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,`rgba(10,5,2,${0.5*k})`);
    ctx.globalAlpha=1; ctx.fillStyle=vg; ctx.fillRect(-W,-H,W*3,H*3);
    ctx.restore(); }
  if(!cmFx.length) return;
  ctx.save(); ctx.globalCompositeOperation='lighter';   // ✨ sàn chỉ sáng lên theo từng chớp nổ
  for(const e of cmFx){ if(e.k!=='boom' && e.k!=='fire') continue;
    const a=e.k==='boom'?Math.max(0,1-e.t/(e.T*0.6))*0.55 : 0.16*(0.8+0.2*_cmH(tick*0.3+e.x))*Math.min(1,e.t/8,(e.T-e.t)/20), R=e.k==='boom'?e.r*2.8:e.r*1.9;
    if(a<=0.01) continue; const g=ctx.createRadialGradient(e.x,e.y,0,e.x,e.y,R); g.addColorStop(0,`rgba(255,170,80,${a})`); g.addColorStop(1,'rgba(255,120,40,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(e.x,e.y,R,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
  for(const e of cmFx){
    if(e.k==='scorch'){ const a=Math.min(1,e.t/6)*Math.min(1,((e.T0||e.T)-e.t)/(CM_TPS*1.2),(e.T-e.t)/CM_AFTER)*0.55; _cmShadowBlob(e.x,e.y,e.r,a); }
    else if(e.k==='fire'){ const fa=Math.min(1,e.t/8)*Math.min(1,(e.T-e.t)/(CM_TPS*0.5));
      _cmShadowBlob(e.x,e.y,e.r,0.5*fa);
      ctx.save(); ctx.globalCompositeOperation='lighter';
      for(let j=0;j<22;j++){   // 🔥 đốm lửa bốc lên liên tục: sinh ở chân, bay lên, nhỏ dần, vàng → cam → đỏ rồi tắt (vị trí / nhịp băm theo id + tick)
        const ang=j*2.39996, rr=e.r*0.85*Math.sqrt((j+0.5)/22), bx=e.x+Math.cos(ang)*rr, by=e.y+Math.sin(ang)*rr*0.55;
        const ph=((e.t+_cmH(j*3.1+e.x)*40)%40)/40, sz=(6+_cmH(j+e.y)*6)*(1-ph*0.7), py=by-ph*(16+_cmH(j*7.7)*14), px=bx+Math.sin((e.t+j*9)*0.15)*2*ph;
        const al=fa*(ph<0.15?ph/0.15:1-(ph-0.15)/0.85)*0.85, c=ph<0.35?'255,225,120':ph<0.7?'255,140,40':'210,60,20';
        const g=ctx.createRadialGradient(px,py,0,px,py,sz); g.addColorStop(0,`rgba(${c},${al})`); g.addColorStop(1,`rgba(${c},0)`);
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(px,py,sz,0,Math.PI*2); ctx.fill(); }
      ctx.restore(); }
    else if(e.k==='bomb'){ const u=e.t/e.T; _cmShadowBlob(e.x,e.y,6+12*u,0.15+0.3*u); }
    else if(e.k==='shell'){ const P=_cmShellAt(e,e.t/e.T); _cmShadowBlob(P.gx,P.gy,7,0.3); }
    else if(e.k==='gren'){ const P=_cmGrenAt(e); _cmShadowBlob(P.x,P.y,6,0.35); }
  }
}
// 💥 TRÊN meme: bóng máy bay, bom rơi, đạn pháo, lựu đạn, vệt đạn minigun, súng / pháo ở mép, nổ, khói, bụi mù
function _cmDrawOver(){
  const dk=_cmLevel(_cmDark);
  if(!cmFx.length && !cmBul.length && dk<=0.001) return;
  if(dk>0.001){ ctx.save();   // 🌫️ bụi mù trôi ngang sân trong lúc oanh kích
    for(let j=0;j<5;j++){ const x=((tick*0.35*(j%2?1:-0.8)+j*197)%(W+260))-130, y=H*(0.15+0.18*j), R=W*0.32;
      const g=ctx.createRadialGradient(x,y,0,x,y,R); g.addColorStop(0,`rgba(120,96,70,${0.14*dk})`); g.addColorStop(1,'rgba(120,96,70,0)'); ctx.fillStyle=g; ctx.fillRect(x-R,y-R,R*2,R*2); }
    ctx.restore(); }
  for(const e of cmFx){
    if(e.k==='smoke' && e.t>0){ const u=e.t/(e.T0||e.T), R=e.r*(1+0.7*u), a=0.4*Math.min(1,e.t/6)*(1-u)*(e.T0?Math.min(1,(e.T-e.t)/CM_AFTER):1);
      const g=ctx.createRadialGradient(e.x,e.y,0,e.x,e.y,R); g.addColorStop(0,`rgba(62,52,44,${a})`); g.addColorStop(0.6,`rgba(80,68,56,${a*0.6})`); g.addColorStop(1,'rgba(80,68,56,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(e.x,e.y,R,0,Math.PI*2); ctx.fill(); }
    else if(e.k==='plane'){ const u=e.t/e.T, x=_cmLerp(e.x0,e.x1,u), y=_cmLerp(e.y0,e.y1,u);
      if(!_cmPlaneShadow && _cmOk(CM_IMG.PLANE)){ const im=CM_IMG.PLANE, c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight;
        const g=c.getContext('2d'); g.drawImage(im,0,0); g.globalCompositeOperation='source-in'; g.fillStyle='#0d0805'; g.fillRect(0,0,c.width,c.height); _cmPlaneShadow=c; }
      if(_cmPlaneShadow){ const w=Math.min(W,H)*0.42, h=w*_cmPlaneShadow.height/_cmPlaneShadow.width;
        ctx.save(); ctx.globalAlpha=0.6; ctx.translate(x,y); ctx.rotate(e.ang+0.06); ctx.drawImage(_cmPlaneShadow,-w/2,-h/2,w,h); ctx.restore(); } }   // ✈️ ảnh nhìn từ trên, mũi hướng phải (lệch ~−0.06 rad)
    else if(e.k==='bomb'){ const u=e.t/e.T, h=e.h0*(1-u*u); _cmImg('BOMB',e.x,e.y-h,34,-Math.PI/2); }   // mũi bom chúc xuống
    else if(e.k==='shell'){ const u=e.t/e.T, P=_cmShellAt(e,u), Q=_cmShellAt(e,Math.min(1,u+0.02)); _cmImg('SHELL',P.x,P.y,24,Math.atan2(Q.y-P.y,Q.x-P.x)); }
    else if(e.k==='gren'){ const P=_cmGrenAt(e), blink=e.t>=e.Tf && Math.floor(e.t/4)%2===0; _cmImg('GRENADE',P.x,P.y-P.h-7,13,e.rot);
      if(blink){ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle='rgba(255,80,40,0.7)'; ctx.beginPath(); ctx.arc(P.x,P.y-7,7,0,Math.PI*2); ctx.fill(); ctx.restore(); } }
    else if(e.k==='cannon'){ const G=_cmCannonGeo(e); _cmImg('CANNON',G.cx,G.cy,G.w,0,G.flip); }
    else if(e.k==='mg'){ const G=_cmMgGeo(e), im=CM_IMG.MINIGUN;
      if(_cmOk(im)){ const w=118, h=w*im.naturalHeight/im.naturalWidth; ctx.save(); ctx.translate(G.mx,G.my); ctx.rotate(G.a); if(Math.cos(G.a)<0) ctx.scale(1,-1); ctx.scale(-1,1);
        ctx.drawImage(im,0,-0.41*h,w,h); ctx.restore(); }   // ảnh: nòng quay TRÁI, miệng nòng ở (0, 41% cao) → lật cho nòng chĩa theo hướng bắn
      if(e.mf>0) _cmFlash(G.mx,G.my,G.a,0.9,1); }
    else if(e.k==='flash'){ _cmFlash(e.x,e.y,e.a,e.s,1-e.t/e.T); }
  }
  if(cmBul.length){ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
    for(const b of cmBul){ const L=2.2; ctx.strokeStyle='rgba(255,150,40,0.45)'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(b.x,b.y); ctx.lineTo(b.x-b.vx*L,b.y-b.vy*L); ctx.stroke();
      ctx.strokeStyle='rgba(255,246,200,0.95)'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(b.x,b.y); ctx.lineTo(b.x-b.vx*L*0.8,b.y-b.vy*L*0.8); ctx.stroke(); }   // vệt đạn vạch đường
    ctx.restore(); }
}
function _cmFlash(x,y,a,s,al){ if(al<=0) return; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=al; ctx.translate(x,y); ctx.rotate(a);
  const L=22*s, Wd=7*s, j=0.75+0.25*_cmH(tick+x);
  ctx.fillStyle='rgba(255,200,80,0.9)'; ctx.beginPath(); ctx.moveTo(0,-Wd); ctx.lineTo(L*j,0); ctx.lineTo(0,Wd); ctx.lineTo(-Wd*0.5,0); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(255,250,220,0.95)'; ctx.beginPath(); ctx.arc(0,0,Wd*0.75,0,Math.PI*2); ctx.fill();
  for(const sa of [-0.9,0.9]){ ctx.fillStyle='rgba(255,170,60,0.7)'; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(sa)*L*0.45,Math.sin(sa)*L*0.45-1.5); ctx.lineTo(Math.cos(sa)*L*0.45,Math.sin(sa)*L*0.45+1.5); ctx.closePath(); ctx.fill(); }
  ctx.restore(); }
let njSmoke=[];
function _njPuff(x,y,s,n,dir){ for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, sp=0.4+Math.random()*1.6;
  njSmoke.push({x:x+Math.cos(a)*s*0.4*Math.random(), y:y+Math.sin(a)*s*0.5*Math.random(), vx:Math.cos(a)*sp+(dir||0)*1.2, vy:Math.sin(a)*sp*0.6-0.5, r:s*(0.25+Math.random()*0.3), t:0, T:34+Math.random()*20}); } }
// 🌀 KAMUI (anh đổi 30/10, thay cho khói): xoáy không gian HÚT Ninja Cat vào ngay chỗ nó đứng → xoáy ngược chiều NHẢ nó ra sau lưng địch
//    giống Kamui của Obito: vài dải mực đen mép rách cuộn xoắn ốc vào 1 tâm + đường xoắn mảnh + vạch tốc độ · vùng quanh xoáy bị XOẮN và bạc màu
//    (VfxGL.fx.twist + adjust trên 1 ô cắt quanh xoáy — twist là hiệu ứng ĐỘC QUYỀN của Kamui, không dùng chỗ khác)
let njKamui=[]; const NJ_KAMUI_OUT=22;
function _njKamuiAt(x,y,s,T,dir){ njKamui.push({x,y,s,t:0,T,dir:dir||1}); }
function _njKamuiSwirl(x,y,u,R,dir){ if(u<=0||u>=1) return; const kk=Math.sin(Math.PI*u), r0=R*(0.35+0.65*(1-(1-Math.min(1,u*2.2))**2)), rot=u*9*dir, h=(a,b,c)=>{ const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453; return v-Math.floor(v); };
  ctx.save(); ctx.translate(x,y); ctx.scale(dir,1); ctx.lineCap='round';
  for(let k=0;k<12;k++){ ctx.beginPath(); const a0=k/12*Math.PI*2+rot*0.6; for(let i=0;i<=28;i++){ const q=i/28, r=r0*(0.05+1.15*q), a=a0+q*2.4; i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r); }
    ctx.strokeStyle=`rgba(28,28,32,${0.4*kk})`; ctx.lineWidth=1; ctx.stroke(); }   // đường xoắn mảnh
  for(let k=0;k<20;k++){ const a=-0.8+k/20*1.6+rot*0.25, ra=r0*0.58, rb=r0*(0.7+0.1*h(k,1,3)); ctx.strokeStyle=`rgba(22,22,26,${0.55*kk})`; ctx.lineWidth=1.2;
    ctx.beginPath(); ctx.moveTo(Math.cos(a)*ra,Math.sin(a)*ra); ctx.lineTo(Math.cos(a)*rb,Math.sin(a)*rb); ctx.stroke(); }   // vạch tốc độ
  for(let b=0;b<4;b++){ const a0=b/4*Math.PI*2+rot, N=40, out=[], inn=[];   // dải mực to, mép rách
    for(let i=0;i<=N;i++){ const q=i/N, a=a0+q*3.6, r=r0*(0.06+0.98*q), w=r0*0.09*Math.sin(Math.PI*Math.min(1,q*1.12))*(0.75+0.5*h(i,b,7)), jg=(h(i,b,9)-0.5)*w*0.6;
      out.push([Math.cos(a)*(r+w/2+jg),Math.sin(a)*(r+w/2+jg)]); inn.push([Math.cos(a)*(r-w/2),Math.sin(a)*(r-w/2)]); }
    ctx.beginPath(); out.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); inn.reverse().forEach(p=>ctx.lineTo(p[0],p[1])); ctx.closePath();
    ctx.fillStyle=`rgba(12,12,16,${0.88*kk})`; ctx.fill(); ctx.strokeStyle=`rgba(110,110,120,${0.35*kk})`; ctx.lineWidth=1; ctx.stroke(); }
  const gr=ctx.createRadialGradient(0,0,0,0,0,r0*0.13); gr.addColorStop(0,`rgba(0,0,0,${0.9*kk})`); gr.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(0,0,r0*0.13,0,Math.PI*2); ctx.fill();
  ctx.restore(); }
function _njKamuiTickDraw(){ const cv=ctx.canvas, T=ctx.getTransform(), sc=Math.hypot(T.a,T.b)||1;
  for(let i=njKamui.length-1;i>=0;i--){ const k=njKamui[i]; k.t++; if(k.t>k.T){ njKamui.splice(i,1); continue; } const u=k.t/k.T, kk=Math.sin(Math.PI*u), R=k.s*1.9;
    if(window.VfxGL && VfxGL.fx){ const p=T.transformPoint(new DOMPoint(k.x,k.y)), RR=Math.round(R*1.25*sc), x0=Math.max(0,Math.round(p.x-RR)), y0=Math.max(0,Math.round(p.y-RR)), w=Math.min(cv.width-x0,RR*2), h=Math.min(cv.height-y0,RR*2);
      if(w>8 && h>8){ const c=_njKamuiTickDraw.tmp||(_njKamuiTickDraw.tmp=document.createElement('canvas')); c.width=w; c.height=h; const g=c.getContext('2d'); g.drawImage(cv,x0,y0,w,h,0,0,w,h);
        const o1=VfxGL.fx.twist(c,{x:p.x-x0,y:p.y-y0,radius:RR*0.95,angle:4.5*kk*k.dir}); if(o1){ g.clearRect(0,0,w,h); g.drawImage(o1,0,0); }
        const o2=VfxGL.fx.adjust(c,{saturation:1-0.7*kk,brightness:1-0.1*kk}); if(o2){ g.clearRect(0,0,w,h); g.drawImage(o2,0,0); }
        const gr=g.createRadialGradient(p.x-x0,p.y-y0,RR*0.6,p.x-x0,p.y-y0,RR); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(1,'rgba(0,0,0,0)');   // mép mềm
        g.globalCompositeOperation='destination-in'; g.fillStyle=gr; g.fillRect(0,0,w,h); g.globalCompositeOperation='source-over';
        ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(c,x0,y0); ctx.restore(); } }
    _njKamuiSwirl(k.x,k.y,u,R,k.dir); } }
// 🔙 phía SAU LƯNG địch (theo hướng THẬT nó đang nhìn) còn chỗ đứng không: trả +1/-1 = phía sau lưng, 0 = lưng dính tường
const NJ_GEN_WAIT_MAX=90;   // đã tan thành khói mà địch lùi sát tường → chờ ẩn thêm tối đa 1.5s, quá thì hiện lại chỗ cũ và giữ lượt
function _njBackSide(f,e){
  if(!e || e.dead || e.x===undefined) return 0;
  const back=(e._lastShouldFaceLeft!=null)?(e._lastShouldFaceLeft?1:-1):(f.x>e.x?-1:1), go=(e.size||20)*0.55+f.size*0.55, x=e.x+back*go;
  return (x<f.size || x>W-f.size)?0:back;
}
function _njGenStart(f,e,ax,ay){
  f._njCharges--; f._njWait=false;
  f._njGen={st:'vanish', t:0, x0:f.x, y0:f.y, e, hx:(ax+f.x)/2, hy:(ay+f.y)/2, wait:0};
  _njKamuiAt(f.x,f.y,f.size,NJ_GEN_VANISH+6,1); playSample('nj_sharingan',1.0);   // 🌀 Kamui hút Ninja Cat ngay tại chỗ   /* 👁️ tiếng kích hoạt Sharingan (myinstants 'sonido-sharingan-activado' — chỉ hiệu ứng, KHÔNG có giọng nói) */
}
// chặn đòn trong _takeDamageCore — trả true = đòn xuyên qua khói (không mất máu)
function _njGenGuard(f,attacker){
  if(f._njGen) return true;   // đang tan biến / hiện ra đâm: không chạm được
  const ax=(attacker && attacker.x!==undefined)?attacker.x:f.x, ay=(attacker && attacker.y!==undefined)?attacker.y:f.y;
  if((f._njCharges||0)>0){
    const e=(attacker && fighters.includes(attacker) && !attacker.dead)?attacker:(f.enemy&&!f.enemy.dead?f.enemy:attacker);
    // 🧱 địch đang quay LƯNG SÁT TƯỜNG (không có chỗ đứng sau lưng) → NHỊN, giữ lượt Sharingan; địch rời tường là cast ngay (_njGenTick)
    if(!_njBackSide(f,e)){ f._njWait=true; return false; }
    _njGenStart(f,e,ax,ay);
    return true; }
  return false;
}
function _njGenTick(f){
  if(!f._nj60 && f.hp<=f.maxHp*0.6){ f._nj60=true; f._njCharges=(f._njCharges||0)+1; }
  if(!f._nj30 && f.hp<=f.maxHp*0.3){ f._nj30=true; f._njCharges=(f._njCharges||0)+1; }
  // ⏳ lượt Sharingan đang NHỊN (lúc bị đánh thì địch quay lưng sát tường): địch vừa có chỗ sau lưng là cast LUÔN, không chờ ăn đòn
  if(!f._njGen && f._njWait && (f._njCharges||0)>0 && !f._isHardCC()){ const e=f.enemy;
    if(e && !e.dead && fighters.includes(e) && _njBackSide(f,e)) _njGenStart(f,e,e.x,e.y); }
  const G=f._njGen; if(!G) return; G.t++; f.vx=f.vy=0;
  if(G.st==='vanish'){
    if(G.t>=NJ_GEN_VANISH){ const e=G.e;
      if(!e || e.dead || e.x===undefined){ f._njGen=null; return; }
      // 🔙 hiện ra đúng SAU LƯNG địch, ngang hàng (phía ngược hướng địch đang quay mặt — hướng THẬT, không phải cờ lật ảnh).
      //    Lưng địch dính tường → KHÔNG BAO GIỜ vòng ra trước mặt: ẩn trong khói chờ thêm; quá NJ_GEN_WAIT_MAX thì hiện lại chỗ cũ, trả lượt
      const back=_njBackSide(f,e);
      if(!back){ if(++G.wait>NJ_GEN_WAIT_MAX){ f._njCharges=(f._njCharges||0)+1; f._njWait=true; f._njGen=null; _njKamuiAt(f.x,f.y,f.size,NJ_KAMUI_OUT,-1); } return; }
      const go=e.size*0.55+f.size*0.55, tipOff=(e._lastSprite&&e._lastSprite.dw?e._lastSprite.dw*0.5:e.size)+e.size*0.38;   // đứng sát sau lưng · mũi kiếm nhô ra trước ngực ~1/4 thân
      G.L=go+tipOff-f.size*0.3;
      f.x=Math.max(f.size,Math.min(W-f.size,e.x+back*go)); f.y=Math.max(f.size,Math.min(H-f.size,e.y));
      e._njFaceBy=f; e._njFaceL=back>0;   // 🔒 khoá hướng nhìn của địch suốt cú đâm (lưng ở phía back → mặt nhìn ngược lại) — không thì nó quay phắt lại nhìn Ninja, thành đâm vào mặt
      _njKamuiAt(f.x,f.y,f.size,NJ_KAMUI_OUT,-1); G.st='stab'; G.t=0; } }   // 🌀 Kamui nhả Ninja Cat ra sau lưng địch
  else if(G.st==='stab'){
    const e=G.e;
    if(G.t===NJ_GEN_STAB_HIT && e && !e.dead){ e.takeDamage(NJ_GEN_DMG, f, false, false, '', 'Blood Batch 1_Sprite'); battleFreezeTimer=Math.max(battleFreezeTimer,NJ_GEN_FREEZE); addShake(8,12); playSample('ld_stab',1.0); }   // 🎬 kiếm vừa xuyên qua: cả 2 đứng hình 0.75s
    if(G.t>=NJ_GEN_STAB){ f._njGen=null; f._njMeleeCD=Math.max(f._njMeleeCD||0,20); } }
}
// 👁️ biểu tượng Mangekyou sau lưng + 🗡️ kiếm đâm xuyên (vẽ DƯỚI các meme: thân địch che phần lưỡi nằm TRONG người,
//    mũi kiếm dính máu lòi ra phía trước; chuôi nằm sau thân Ninja Cat như đang cầm)
function _njDrawUnder(){ for(const f of fighters){ const G=f._njGen; if(f.type!=='ninjacat' || f.dead || !G) continue;
  if(G.st==='stab'){ _njDrawStab(f,G); continue; }
  if(G.st!=='vanish' || !NJ_SHARINGAN_IMG.naturalWidth || G.t>=NJ_GEN_VANISH) continue;   // (đang ẩn chờ địch rời tường: không vẽ — alpha âm canvas bỏ qua, sẽ hiện đậm)
  const u=G.t/NJ_GEN_VANISH, a=u<0.2?u/0.2:u>0.75?(1-u)/0.25:1, R=f.size*(1.9+0.35*Math.min(1,u*3)), x=G.x0, y=G.y0-f.size*0.15;
  ctx.save(); ctx.globalAlpha=a; ctx.globalCompositeOperation='lighter'; const gr=ctx.createRadialGradient(x,y,0,x,y,R*1.5); gr.addColorStop(0,'rgba(255,40,40,0.55)'); gr.addColorStop(1,'rgba(160,0,0,0)');
  ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(x,y,R*1.5,0,Math.PI*2); ctx.fill(); ctx.globalCompositeOperation='source-over';
  ctx.translate(x,y); ctx.rotate(-u*1.4); ctx.drawImage(NJ_SHARINGAN_IMG,-R,-R,R*2,R*2); ctx.restore(); } }
function _njDrawStab(f,G){ const e=G.e; if(!e || e.x===undefined) return;
  const a=Math.atan2(e.y-f.y,e.x-f.x), k=Math.min(1,G.t/NJ_GEN_STAB_HIT), fade=G.t>NJ_GEN_STAB-6?(NJ_GEN_STAB-G.t)/6:1, L=G.L||f.size*NJ_GEN_BLADE;   // dài vừa đủ xuyên qua, mũi nhô ra vừa phải
  const pull=(1-(1-Math.pow(1-k,3)))*L*0.45, gx=f.x+Math.cos(a)*(f.size*0.3-pull), gy=f.y+Math.sin(a)*(f.size*0.3-pull);   // thọc tới từ sau lưng
  _njKusanagi(gx,gy,a,L,fade);
  const din=Math.hypot(e.x-gx,e.y-gy); if(L<=din) return;   // máu trên đoạn mũi đã xuyên ra
  ctx.save(); ctx.translate(gx,gy); ctx.rotate(a); ctx.globalAlpha*=fade;
  const g=ctx.createLinearGradient(din,0,L,0); g.addColorStop(0,'rgba(150,0,10,0.85)'); g.addColorStop(1,'rgba(200,10,20,0.35)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(din,-L*0.025); ctx.lineTo(L-L*0.06*0.9,-L*0.025); ctx.lineTo(L,L*0.03); ctx.lineTo(din,L*0.03); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(150,0,10,0.9)'; for(let i=0;i<3;i++){ const px=din+(L-din)*(0.25+0.3*i), dr=Math.min(1,Math.max(0,(G.t-NJ_GEN_STAB_HIT)/14))*(6+i*4); ctx.beginPath(); ctx.ellipse(px,L*0.03+dr*0.5,1.6,1.6+dr*0.5,0,0,Math.PI*2); ctx.fill(); }   // giọt máu nhỏ xuống
  ctx.restore(); }
function _njDrawGen(f){}
function _njSmokeTickDraw(){ for(let i=njSmoke.length-1;i>=0;i--){ const p=njSmoke[i]; p.t++; if(p.t>=p.T){ njSmoke.splice(i,1); continue; }
  p.x+=p.vx; p.y+=p.vy; p.vx*=0.95; p.vy*=0.95; const u=p.t/p.T, r=p.r*(1+u*1.4);
  ctx.fillStyle=`rgba(150,150,160,${0.45*(1-u)})`; ctx.beginPath(); ctx.arc(p.x,p.y,r,0,Math.PI*2); ctx.fill();
  ctx.fillStyle=`rgba(220,220,228,${0.25*(1-u)})`; ctx.beginPath(); ctx.arc(p.x-r*0.25,p.y-r*0.25,r*0.55,0,Math.PI*2); ctx.fill(); } }
const NJ_SLASH_DMG=75, NJ_SLASH_CD=40, NJ_SWING_T=14, NJ_KUNAI_DMG=30, NJ_KUNAI_CD=60,   /* hotfix 27/10: ném kunai chậm đi 25% (45 → 60 tick) */ NJ_KUNAI_SPD=11;
function _njSlash(f,e){
  e.takeDamage(NJ_SLASH_DMG, f, false, false, '', 'Blood Batch 1_Sprite');
  f._njMeleeCD=NJ_SLASH_CD; f._njSwing0=tick; f._njSwingDir=e.x>=f.x?1:-1; f._njSide=-(f._njSide||1);
  f.actionState='attack'; f.actionTimer=12;
  playSample('ninja_slash',1.0);
}
function _njThrow(f,e){
  const d=e.x>=f.x?1:-1, sx=f.x+d*f.size*0.5, sy=f.y-f.size*0.15, dx=e.x-sx, dy=e.y-sy, L=Math.hypot(dx,dy)||1;
  projectiles.push({ x:sx, y:sy, vx:dx/L*NJ_KUNAI_SPD, vy:dy/L*NJ_KUNAI_SPD, team:f.team, owner:f, dmg:NJ_KUNAI_DMG, life:150, maxLife:150, size:7, isKunai:true, hitFx:'Blood Batch 1_Sprite' });
  f._njKunaiCD=NJ_KUNAI_CD; f.actionState='attack'; f.actionTimer=8; f._njThrow0=tick; f._njThrowDir=d;
  playSample('ninja_kunai',0.9);
}
// ⚔️ kiếm Kusanagi: (x,y) = chỗ tay cầm (giữa chuôi và lưỡi), lưỡi chĩa theo góc a, L = dài lưỡi
function _njKusanagi(x,y,a,L,alpha){
  ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.globalAlpha*=alpha;
  const bw=L*0.06, hl=L*0.3;
  // chuôi đen quấn chéo trắng (hình thoi) + đốc kiếm
  ctx.fillStyle='#111'; ctx.beginPath(); ctx.roundRect(-hl,-bw*0.62,hl,bw*1.24,bw*0.3); ctx.fill();
  ctx.fillStyle='#e8e8e8'; for(let i=0;i<5;i++){ const cx=-hl+hl*(i+0.5)/5; ctx.beginPath(); ctx.moveTo(cx-hl*0.07,0); ctx.lineTo(cx,-bw*0.5); ctx.lineTo(cx+hl*0.07,0); ctx.lineTo(cx,bw*0.5); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle='#111'; for(let i=0;i<5;i++){ const cx=-hl+hl*(i+0.5)/5; ctx.beginPath(); ctx.arc(cx,0,bw*0.13,0,Math.PI*2); ctx.fill(); }
  ctx.fillStyle='#3a3a40'; ctx.fillRect(-hl-bw*0.35,-bw*0.7,bw*0.4,bw*1.4);
  // chắn kiếm nhỏ (tsuba vuông mảnh) + habaki
  ctx.fillStyle='#2b2b30'; ctx.fillRect(-bw*0.25,-bw*1.15,bw*0.5,bw*2.3); ctx.fillStyle='#8d8d96'; ctx.fillRect(bw*0.25,-bw*0.55,bw*0.6,bw*1.1);
  // lưỡi thẳng 1 cạnh, mũi vát chéo (chokuto)
  const g=ctx.createLinearGradient(0,-bw*0.5,0,bw*0.5); g.addColorStop(0,'#6f7884'); g.addColorStop(0.45,'#cfd6de'); g.addColorStop(0.8,'#ffffff'); g.addColorStop(1,'#e6edf5');
  ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(bw*0.85,-bw*0.5); ctx.lineTo(L-bw*1.6,-bw*0.5); ctx.lineTo(L,bw*0.5); ctx.lineTo(bw*0.85,bw*0.5); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(60,70,85,0.55)'; ctx.lineWidth=Math.max(0.6,bw*0.08); ctx.beginPath(); ctx.moveTo(bw*0.85,-bw*0.06); ctx.lineTo(L-bw*1.9,-bw*0.06); ctx.stroke();   // đường sống lưỡi
  ctx.globalCompositeOperation='lighter'; ctx.fillStyle='rgba(255,255,255,0.5)'; ctx.fillRect(L*0.25,bw*0.22,L*0.45,bw*0.14);   // ánh kim
  ctx.restore();
}
// vẽ trên đầu các meme (loop gọi): kiếm vung + vệt chém, tay vung kunai
function _njDraw(f){
  if(f.dead) return;
  if(f._njSwing0!=null && tick-f._njSwing0<NJ_SWING_T){ const T=NJ_SWING_T, t=tick-f._njSwing0, d=f._njSwingDir||1, side=f._njSide||1, u=Math.min(1,t/5), k=1-Math.pow(1-u,3);
    const a0=side>0?-2.3:1.0, a1=side>0?0.75:-1.9, aw=a0+(a1-a0)*k, A=d>0?aw:Math.PI-aw;   // vung chéo từ trên xuống / từ dưới hất lên, đổi phía mỗi nhát
    const gx=f.x+d*f.size*0.45, gy=f.y+f.size*0.05, L=f.size*1.55, fade=t>T-4?(T-t)/4:1;
    // vệt chém vòng cung (trắng xanh), mờ dần
    const A0=d>0?a0:Math.PI-a0; ctx.save(); ctx.globalCompositeOperation='lighter';
    for(const [w,c] of [[L*0.22,`rgba(150,190,255,${0.35*fade})`],[L*0.08,`rgba(235,245,255,${0.85*fade})`]]){ ctx.strokeStyle=c; ctx.lineWidth=w; ctx.lineCap='round';
      ctx.beginPath(); ctx.arc(gx,gy,L*0.82,Math.min(A0,A),Math.max(A0,A)); ctx.stroke(); }
    ctx.restore();
    _njKusanagi(gx,gy,A,L,fade); }
  if(f._njThrow0!=null && tick-f._njThrow0<8){ const u=1-(tick-f._njThrow0)/8, d=f._njThrowDir||1; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=`rgba(220,230,255,${0.6*u})`; ctx.lineWidth=2; ctx.lineCap='round';
    ctx.beginPath(); ctx.arc(f.x,f.y-f.size*0.15,f.size*0.6,d>0?-1.4:Math.PI+1.4-0.9,d>0?-0.5:Math.PI+0.5); ctx.stroke(); ctx.restore(); }   // vệt tay vung ném
}
// 🗡️ kunai: lưỡi hình lá thép đen, chuôi quấn vải, vòng tròn đuôi — bay thẳng mũi về phía trước
function _njDrawKunai(p){ ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(Math.atan2(p.vy,p.vx));
  ctx.globalAlpha=0.3; ctx.strokeStyle='#cfd8e6'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(-34,0); ctx.lineTo(-12,0); ctx.stroke(); ctx.globalAlpha=1;   // vệt gió
  ctx.strokeStyle='#2d2f36'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(-14,0,3.6,0,Math.PI*2); ctx.stroke();   // vòng đuôi
  ctx.fillStyle='#3b2f25'; ctx.fillRect(-10.5,-1.8,9,3.6); ctx.fillStyle='#c9b18a'; for(let i=0;i<3;i++) ctx.fillRect(-9.5+i*3,-1.8,1.2,3.6);   // chuôi quấn vải
  const g=ctx.createLinearGradient(0,-5,0,5); g.addColorStop(0,'#5d6470'); g.addColorStop(0.5,'#c9d1db'); g.addColorStop(1,'#3a3f48');
  ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(-1.5,0); ctx.lineTo(4,-5); ctx.lineTo(15,0); ctx.lineTo(4,5); ctx.closePath(); ctx.fill();   // lưỡi lá
  ctx.strokeStyle='rgba(30,30,36,0.7)'; ctx.lineWidth=0.8; ctx.beginPath(); ctx.moveTo(-1.5,0); ctx.lineTo(15,0); ctx.stroke();
  ctx.restore(); }
function _smSlash(x,y,ang,R,dir,big){ smFx.push({k:'slash',x,y,a:ang,R,dir,t:0,T:big?26:18,big:!!big}); }
function _smRings(x,y,s,n){ for(let i=0;i<n;i++) smFx.push({k:'ring',x:x+(Math.random()-0.5)*s*1.6,y:y+s*0.6+(Math.random()-0.5)*s*0.5,r:s*(0.25+Math.random()*0.25),t:-i*4,T:30}); }
function _smAttack(f,e,dist){
  if(typeof _jyAttack==='function'){ _jyAttack(f,e,dist); return; }   // ⚔️ (anh 14/12) bộ chiêu kiểu Yasuo: js/joninn.js
  if(!e || e.dead || f._smDash || f._smSheathe) return;
  // 🗡️ dứt điểm: địch tàn máu + đang áp sát (trong tầm lướt) → lướt xuyên qua
  if(e.hp<=SM_EXEC_HP && fighters.includes(e) && dist < f.size+e.size+MELEE_REACH*SM_EXEC_RANGE){   // kết liễu chỉ dành cho MEME thật — quân triệu hồi tàn máu thì chém thường
    if(!smPre && !smCine){
      // 🎬 dịch chuyển cả 2 con ra GIỮA SÂN (đứng ngang hàng, đối diện) → cảnh rộng, không kẹt tường/góc
      const sd=e.x>=f.x?1:-1, D=(f.size+e.size)*0.6+MELEE_REACH*0.9;
      f.x=W/2-sd*D; e.x=W/2+sd*D; f.y=e.y=H/2; f.vx=f.vy=e.vx=e.vy=0;
      smPre={f,e,t0:performance.now(),x:f.x+sd*f.size*0.55,y:f.y+f.size*0.85}; f._smPre=true; _smPin={e,x:e.x,y:e.y}; }   // giọt rơi ngay cạnh chân Cheems   // 💧 đứng hình + giọt nước rơi trước đã
    return;
  }
  if(f.cooldown>0 || dist >= f.size+e.size+MELEE_REACH) return;
  // 🌊 chém thường
  e.takeDamage(SM_DMG, f);
  f.cooldown=SM_CD; f.attackAvatarTimer=14; f._smSide=-(f._smSide||1); f._smSwingT=14;
  const a=Math.atan2(e.y-f.y,e.x-f.x);
  _smSlash(f.x, f.y, a, f.size+e.size*0.6+MELEE_REACH*0.5, f._smSide, false);   // vòng cung quét ngay trước mặt, sượt qua người địch
  _smRings(e.x,e.y,e.size,2);
  playSample('sm_slash',1.0);   // 🔊 tiếng chém nước
}
function _smStartDash(f,e){   // lướt xuyên qua địch + phát "Omae wa mou shindeiru"
  const a=Math.atan2(e.y-f.y,e.x-f.x), go=f.size+e.size+MELEE_REACH*1.4;
  const tx=Math.max(f.size,Math.min(W-f.size,e.x+Math.cos(a)*go)), ty=Math.max(f.size,Math.min(H-f.size,e.y+Math.sin(a)*go));
  f._smDash={t:0,x0:f.x,y0:f.y,x1:tx,y1:ty,e}; e.stun=Math.max(e.stun||0,SM_DASH_T+6);
  smFx.push({k:'ribbon',x0:f.x,y0:f.y,x1:tx,y1:ty,t:0,T:SM_DASH_T+30,s:f.size});
  playSample('sm_omae',1.0);   // 🔊 phát ngay lúc lướt qua
  playSample('sm_schwing',1.0);   // ⚔️ tiếng kiếm xé gió lúc lướt xuyên qua địch
}
function _smTick(f){
  if(typeof _jyTick==='function' && _jyTick(f)) return;   // ⚔️ (anh 14/12) Q / lốc / tường gió / kết liễu nhanh: js/joninn.js
  if((_arIsChick(f) || _arIsStone(f)) && !(smCine && smCine.f===f)) return;   // 🐔🗿 thành gà/tượng: không chém/lướt
  if(f._smPre){ f.vx=0; f.vy=0; return; }
  // ⚔️ địch vào ngưỡng chết (≤150 máu) → chuyển hẳn sang FORM KẾT LIỄU (ảnh "Avatar kết liễu") + tiếng chuyển form; kết liễu xong/địch hồi máu thì trở lại
  { const e=f.enemy, want=!!(smCine && smCine.f===f) || !!f._smDash || !!f._smPre || !!(e && !e.dead && e.hp<=SM_EXEC_HP && fighters.includes(e));
    if(want && !f._smForm){ f._smForm=true; playSample('sm_form',1.0); smFx.push({k:'flash',t:0,T:8}); _smRings(f.x,f.y,f.size,3);
      for(let i=0;i<10;i++){ const a=Math.random()*Math.PI*2, sp=f.size*(0.05+Math.random()*0.06); smFx.push({k:'drop',x:f.x,y:f.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-1,t:0,T:18,r:f.size*0.04}); } }
    else if(!want && f._smForm) f._smForm=false; }
  if((f._smSwingT||0)>0) f._smSwingT--; if((f._smBlockT||0)>0) f._smBlockT--; if((f._smParryT||0)>0){ f._smParryT--; f._smBlockT=Math.max(f._smBlockT||0,4); if(f._smParryT<=0) f._smReflCD=Math.round(SM_REFLECT_CD_S*_egTps()); }   // hết 1s gạt → nghỉ 4s
  else if((f._smReflCD||0)>0) f._smReflCD--;   // trong 1s đỡ đạn: giữ thế kiếm
  if(f._smDash){ const q=f._smDash; q.t++; _smPinApply();
    const u=Math.min(1,q.t/SM_DASH_T), k=1-Math.pow(1-u,3);
    const px=f.x, py=f.y; f.x=q.x0+(q.x1-q.x0)*k; f.y=q.y0+(q.y1-q.y0)*k; f.vx=0; f.vy=0;
    if(f._lastSprite && q.t%2===0) smFx.push({k:'ghost',x:px,y:py,sp:f._lastSprite,t:0,T:14});
    if(q.t>=SM_DASH_T){ f._smDash=null; f._smSheathe={t:0,e:q.e,cine:true}; _smCineStart(f,q.e); }
    return;
  }
  if(f._smSheathe && f._smSheathe.cine){ f.vx=0; f.vy=0; return; }   // cảnh kết liễu do _smCineTick cầm
  if(f._smSheathe){ const q=f._smSheathe; q.t++; f.vx=0; f.vy=0;
    if(q.t>=SM_SHEATHE_T){ f._smSheathe=null;
      const e=q.e;
      if(e && !e.dead){
        const a=Math.atan2(e.y-f.y,e.x-f.x);
        _smSlash(e.x,e.y,a+Math.PI/2,e.size*2.1,1,true); _smSlash(e.x,e.y,a-Math.PI/2+0.4,e.size*1.7,-1,true);
        smFx.push({k:'flash',t:0,T:14}); _smRings(e.x,e.y,e.size,4); addShake(10,16);
        playSample('ninja_slash',1.0); playSample('bk_clang',0.8);
        for(let n=0;n<6 && !e.dead;n++) e.takeDamage(e.hp+9999, f, false,false,'',null,false,true);   // dứt điểm (thử lại nếu bị né)
      }
      f.cooldown=SM_CD;
    }
  }
}
// 🛡️ gạt bật đạn: đạn quay đầu bay về phía người bắn, đổi sang phe Cheems
function _smReflect(f,p){
  const o=p.owner && !p.owner.dead && p.owner.x!==undefined ? p.owner : null;
  const sp=Math.max(4,Math.hypot(p.vx||0,p.vy||0));
  let a=o ? Math.atan2(o.y-p.y,o.x-p.x) : Math.atan2(-(p.vy||0),-(p.vx||0));
  p.vx=Math.cos(a)*sp*1.15; p.vy=Math.sin(a)*sp*1.15; p.team=f.team; p.owner=f; p._droolOwner=null; p._smReflected=true;
  if(p.target) p.target=o||null; if(p._homingTarget) p._homingTarget=o||null; if(p.homingTarget) p.homingTarget=o||null;   // 🎯 đạn TỰ ĐUỔI (nốt Piano Cat...) phải đổi sang đuổi KẺ BẮN — để nguyên là nó quay lại bám Cheems rồi tan
  if(p.life!==undefined) p.life=Math.max(p.life,90);
  const pa=Math.atan2(p.y-f.y,p.x-f.x);
  _smSlash(f.x+Math.cos(pa)*f.size*0.5, f.y+Math.sin(pa)*f.size*0.5, pa, f.size*1.3, Math.random()<0.5?1:-1, false);
  f.attackAvatarTimer=10; f._smBlockT=16; f._smBlockSide=-(f._smBlockSide||1); playSample('sm_parry',1.0);   // mỗi lần gạt: vung kiếm đổi phía + tiếng chém
  if(f._smParryOpen){ floatTexts.push({x:f.x,y:f.y-f.size-14,text:'⚔️ REFLECT',color:'#4fc3f7',life:34,big:true}); }
}
// ---- 🎬 CẢNH KẾT LIỄU: lướt qua → đứng sau lưng địch quay lưng lại → cả trận đứng hình, cam zoom vào 2 con →
//      cut-in ảnh "Avatar kết liễu" + âm thanh → tra kiếm "cạch" + "Omae wa mou shindeiru." → nét chém hiện khắp người địch → địch vỡ tan.
//      Tick ở tầng loop() (battleFreezeTimer đóng băng hết update()), tính theo thời gian thật.
const SM_CINE={zoom:450, cut:1250, nani:2800, cuts0:3650, slashes:5150, kill:5450, end:5850}, SM_CINE_Z=1.9;   // nét chém hiện lần lượt cách 0.1s (16 nét, mỗi nét 1 tiếng)   // omae hết ~2.75s → địch "Nani?!" (0.83s) → nói xong mới tiếng chém + nét chém đỏ → vỡ   // giọng nói ~0.8→2.4s; tiếng hết ~2.75s → mới hiện nét chém kết liễu   // cut = tra kiếm + câu thoại; cuts0→slashes = nét chém hiện dần; kill = vỡ
let smCine=null;
// 💧 MÀN MỞ ĐẦU: vào tầm kết liễu → mọi thứ đứng yên, 1 giọt nước rơi xuống sàn (giữa Cheems và địch) → gợn sóng lan toả như mặt hồ → rồi mới lướt
const SM_PRE={fall:520, ripple:1700, dash:2000};   // ms: giọt rơi chạm sàn / sóng lan xong / bắt đầu lướt
let smPre=null;
let _smPin=null;   // 📌 địch bị ghim ĐỨNG YÊN tại chỗ suốt màn kết liễu (giọt nước → lướt → chém) — chỉ Cheems di chuyển
function _smPinApply(){ const p=_smPin; if(!p) return; const e=p.e; if(!e || e.dead){ _smPin=null; return; } e.x=p.x; e.y=p.y; e.vx=0; e.vy=0; }
// 🔇 lúc giọt nước rơi: MỌI âm thanh khác im bặt (hạ kênh trộn chung về 0), riêng tiếng giọt nước đi kênh ưu tiên nên vẫn nghe
function _smSilence(on){ _ensureMix(); if(!_mixGain) return; _mixSilent=!!on;
  try{ const now=AC.currentTime, g=_mixGain.gain; g.cancelScheduledValues(now); g.setValueAtTime(g.value,now); g.linearRampToValueAtTime(on?0:1, now+(on?0.12:0.08)); }catch(e){} }
function _smPlayDrip(){ const a=AUDIO_SAMPLES['sm_drip']; if(!a) return;
  try{ _ensurePriorityGain(); const c=a.cloneNode(); c.volume=1; if(AC.state==='suspended') AC.resume();
    if(_priorityGain){ const src=AC.createMediaElementSource(c), gn=AC.createGain(); gn.gain.value=_sndNormGain(c); src.connect(gn); _auReg(c, src, gn);
      if(c._sndLimit){ const lim=AC.createDynamicsCompressor(); _auReg(c, lim); lim.threshold.value=-2; lim.knee.value=0; lim.ratio.value=20; lim.attack.value=0.002; lim.release.value=0.12; gn.connect(lim); lim.connect(_priorityGain); } else gn.connect(_priorityGain);
      c._routed=true; _cleanupAudioNode(c); } else _mixRoute(c);
    c.play().catch(()=>{}); _trackLongSfx(c,'sm_drip'); }catch(e){} }
function _smPreTick(){
  if(!smPre) return; const c=smPre, ms=performance.now()-c.t0;
  if(c.f.dead || !c.e || c.e.dead){ c.f._smPre=false; smPre=null; _smPin=null; _smSilence(false); return; }
  _smPinApply();
  if(!c.muted){ c.muted=true; _smSilence(true); }   // 🔇 im lặng tuyệt đối
  if(!c.dripped && ms>=SM_PRE.fall-280){ c.dripped=true; _smPlayDrip(); }   // 💧 tiếng giọt nước (giọt chạm ở ~0.28s trong file → khớp lúc chạm sàn)
  if(ms<SM_PRE.dash){ battleFreezeTimer=Math.max(battleFreezeTimer,2); return; }
  battleFreezeTimer=0; c.f._smPre=false; smPre=null; _smSilence(false); _smStartDash(c.f,c.e);   // 🔊 mở lại tiếng cùng lúc lướt + "Omae wa mou shindeiru"
}
// 🌊 MẶT NƯỚC LẶNG (vẽ DƯỚI meme): sàn hoá mặt nước xanh xám thép, gợn sóng mềm dẹt theo phối cảnh lan từ chỗ giọt rơi,
//    bóng Cheems + địch soi ngược xuống mặt nước. Giữ suốt cảnh kết liễu rồi tan dần.
let _smWater=null;   // {x,y,t0} — tâm gợn + mốc thời gian (sống qua cả smPre lẫn smCine)
function _smDrawRipples(){
  if(smPre){ if(!_smWater || _smWater.t0!==smPre.t0) _smWater={x:smPre.x,y:smPre.y,t0:smPre.t0,f:smPre.f,e:smPre.e}; }
  else if(!smCine && !(_smWater && _smWater.f && _smWater.f._smDash)){ _smWater=null; return; }   // giữ mặt hồ cả lúc đang lướt (giữa 2 cảnh)
  if(!_smWater) return;
  const now=performance.now(), ms=now-_smWater.t0;
  let k=Math.min(1,ms/350); if(smCine) k*=Math.min(1,Math.max(0,(SM_CINE.end-(now-smCine.t0))/400)); if(k<=0) return;
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip();
  // nền mặt nước: sáng ở giữa, tối dần ra mép
  const cx=_smWater.x, cy=_smWater.y, g=ctx.createRadialGradient(cx,cy-H*0.1,20,cx,cy,Math.hypot(W,H)*0.75);
  g.addColorStop(0,'rgba(132,160,184,1)'); g.addColorStop(0.45,'rgba(86,116,146,1)'); g.addColorStop(1,'rgba(30,50,78,1)');
  ctx.globalAlpha=0.92*k; ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  // gợn sóng mềm: dải sáng rộng + vạch tối mảnh, dẹt mạnh theo phối cảnh
  const tr=ms-SM_PRE.fall;
  if(tr>0){ const sq=0.36, Rmax=Math.hypot(W,H)*0.75;
    for(let i=0;i<7;i++){ const tk=tr-i*190; if(tk<=0) continue; const u=Math.min(1,tk/2600), e=1-Math.pow(1-u,1.8), r=6+Rmax*e, al=(1-u)*(1-i*0.08)*k;
      if(al<=0.01) continue;
      ctx.globalAlpha=al; ctx.lineWidth=Math.max(2,14*(1-u*0.6)); ctx.strokeStyle='rgba(205,228,242,0.22)'; ctx.beginPath(); ctx.ellipse(cx,cy,r,r*sq,0,0,Math.PI*2); ctx.stroke();
      ctx.lineWidth=Math.max(1,3*(1-u*0.5)); ctx.strokeStyle='rgba(18,34,56,0.28)'; ctx.beginPath(); ctx.ellipse(cx,cy,r+7,(r+7)*sq,0,0,Math.PI*2); ctx.stroke();
      ctx.lineWidth=1.2; ctx.strokeStyle='rgba(235,245,252,0.35)'; ctx.beginPath(); ctx.ellipse(cx,cy,r-4,(r-4)*sq,0,0,Math.PI*2); ctx.stroke(); } }
  // bóng soi ngược dưới chân (mờ dần xuống dưới)
  for(const u of [_smWater.e,_smWater.f]){ const sp=u && !u.dead && u._lastSprite; if(!sp || !sp.img) continue;
    ctx.save(); ctx.globalAlpha=0.32*k; ctx.translate(u.x,u.y+sp.dh*0.98); ctx.scale(sp.flip||sp.fl?-1:1,-1);
    ctx.drawImage(sp.img, sp.sx,sp.sy,sp.sw,sp.sh, -sp.dw/2,-sp.dh/2, sp.dw,sp.dh);
    ctx.restore(); }
  ctx.restore();
}
// giọt nước rơi + bắn tung nhỏ lúc chạm sàn (vẽ TRÊN meme)
function _smDrawDrop(){
  if(!smPre) return; const ms=performance.now()-smPre.t0, x=smPre.x, y=smPre.y;
  if(ms<SM_PRE.fall){ const u=ms/SM_PRE.fall, y0=Math.max(0,y-H*0.55), yy=y0+(y-y0)*u*u, r=3.2;
    ctx.save(); const g=ctx.createRadialGradient(x-r*0.3,yy-r*0.4,0,x,yy,r*1.6); g.addColorStop(0,'rgba(255,255,255,0.95)'); g.addColorStop(0.5,'rgba(150,215,255,0.85)'); g.addColorStop(1,'rgba(60,140,230,0.5)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(x,yy-r*2.4); ctx.quadraticCurveTo(x+r*1.2,yy-r*0.2,x,yy+r); ctx.quadraticCurveTo(x-r*1.2,yy-r*0.2,x,yy-r*2.4); ctx.fill();   // giọt hình hạt lệ
    ctx.strokeStyle='rgba(200,235,255,0.35)'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(x,yy-r*2.4-u*18); ctx.lineTo(x,yy-r*2.4); ctx.stroke(); ctx.restore(); }   // vệt rơi
  else if(ms<SM_PRE.fall+380){ const u=(ms-SM_PRE.fall)/380;   // vương miện nước bắn lên rồi rơi
    ctx.save(); ctx.fillStyle=`rgba(225,245,255,${0.9*(1-u)})`;
    for(let i=0;i<8;i++){ const a=-Math.PI+i/7*Math.PI, d=10*u+3, hgt=Math.sin(Math.PI*u)*12;
      ctx.beginPath(); ctx.arc(x+Math.cos(a)*d*1.6, y-hgt*(0.6+0.4*Math.abs(Math.sin(a)))+Math.sin(a)*d*0.4, 1.6*(1-u)+0.6, 0, Math.PI*2); ctx.fill(); }
    ctx.restore(); }
}
function _smCineStart(f,e){ smCine={f,e,t0:performance.now(),ph:'zoom',cuts:0,sfx:false}; f._smFaceAway=true; }
function _smCineEnd(){ _smPin=null; if(!smCine) return; const f=smCine.f; f._smFaceAway=false; f._smSheathe=null; f.cooldown=SM_CD; smCine=null; battleFreezeTimer=0; }
function _smCineTick(){
  if(!smCine) return; const c=smCine, f=c.f, e=c.e, ms=performance.now()-c.t0;
  if(f.dead || !e){ _smCineEnd(); return; }
  if(!c.killed) _smPinApply();
  if(ms<SM_CINE.kill) battleFreezeTimer=Math.max(battleFreezeTimer,2);   // giữ đóng băng suốt cảnh
  if(ms>=SM_CINE.cut && f._smSheathe && f._smSheathe.cine===true){ f._smSheathe.cine='done'; playSample('bk_clang',0.6);   // tra kiếm "cạch" → kiếm biến khỏi tay
    c.scrollT0=ms; }   // 🖌️ chữ mực "Omae / wa / mou / shindeiru" quét cọ hiện sau lưng Cheems (vẽ ở _smDrawInk)
  if(ms>=SM_CINE.nani && !c.naniSaid){ c.naniSaid=true; playSample('sm_nani',1.0); }   // 😨 địch: "Nani?!"
  if(ms>=SM_CINE.cuts0 && !e.dead){ const NC=SM_CUTS, want=Math.min(NC,Math.floor((ms-SM_CINE.cuts0)/((SM_CINE.slashes-SM_CINE.cuts0)/NC))+1);
    if(!c.plan){ c.plan=[];   // rải đều nhưng NGẪU NHIÊN (lưới 4×5 xê dịch mạnh), góc chéo lệch tự do, dài ngắn khác nhau
      const sp=e._lastSprite, bw=(sp&&sp.dw)||e.size*2, bh=(sp&&sp.dh)||e.size*2, cols=4, rows=4;
      for(let r=0;r<rows;r++) for(let q=0;q<cols;q++){ const cx=-bw/2+(q+0.5+(Math.random()-0.5)*0.9)*bw/cols, cy=-bh/2+(r+0.5+(Math.random()-0.5)*0.9)*bh/rows;
        const a=(Math.random()<0.5?-1:1)*(0.35+Math.random()*0.75); c.plan.push({cx:cx*0.9,cy:cy*0.9,a,L:Math.hypot(bw/cols,bh/rows)*(0.55+Math.random()*0.5)}); }
      c.plan.sort(()=>Math.random()-0.5); }
    while(c.cuts<want && c.cuts<c.plan.length){ const pl=c.plan[c.cuts++]; smFx.push({k:'cut',e,a:pl.a,ox:pl.cx,oy:pl.cy,L:pl.L,t:0,T:999}); playSample('sm_fin',0.75); } }   // 🔊 mỗi nét hiện 1 tiếng chém
  if(ms>=SM_CINE.kill && !c.killed){ c.killed=true; battleFreezeTimer=0;
    for(const q of smFx) if(q.k==='cut') q.T=q.t+6;
    smFx.push({k:'flash',t:0,T:14}); _smRings(e.x,e.y,e.size,4); addShake(12,18);
    // ☠️ kết liễu: không né được, xuyên bất tử Chill Guy / King Cheems; biến hình/đổi thân của con khác thì để nó biến hình
    _smExecKill=true; try{ _forceKill(e, f); } finally{ _smExecKill=false; }
  }
  if(ms>=SM_CINE.end) _smCineEnd();
}
// 🖌️ chữ thư pháp mực đen "Omae / wa / mou / shindeiru" SAU LƯNG Cheems (giữa Cheems và địch), kiểu chữ 侍 cọ khô:
//    dựng sẵn 1 lần trên canvas phụ (nét cọ khô + giọt mực bắn), lúc tra kiếm thì quét cọ hiện lần lượt từng chữ. Vẽ DƯỚI meme.
const SM_INK_WORDS=['Omae','wa','mou','shindeiru'];
// font viết cọ "Kaushan Script" (Google Fonts, giấy phép OFL) nhúng thẳng — nạp xong thì dựng lại ảnh chữ
try{ const _smFont=new FontFace('SMBrush','url(assets/fonts/SMBrush.ttf)'); _smFont.load().then(ff=>{ document.fonts.add(ff); _smInkCv=null; }).catch(()=>{}); }catch(e){}
let _smInkCv=null;
function _smInkCanvas(){
  if(_smInkCv) return _smInkCv;
  const Wc=560, Hc=900, c=document.createElement('canvas'); c.width=Wc; c.height=Hc; const x=c.getContext('2d');
  const sizes=[150,165,165,120], rowH=Hc/4, rnd=(()=>{ let z=11; return ()=>{ z=(z*16807)%2147483647; return z/2147483647; }; })();
  c._rows=[];
  sizes.forEach((fs,i)=>{ const wd=SM_INK_WORDS[i], cy=rowH*(i+0.5);
    x.save(); x.translate(Wc/2,cy); x.rotate((i%2?1:-1)*0.05);
    x.font=`${fs}px SMBrush,"Brush Script MT","Segoe Script",cursive`; x.textAlign='center'; x.textBaseline='middle';
    x.lineJoin='round'; x.shadowColor='rgba(0,0,0,0.85)'; x.shadowBlur=18;
    x.lineWidth=fs*0.16; x.strokeStyle='#0a0a0a'; x.strokeText(wd,0,0);                 // viền mực đen dày
    x.shadowBlur=0; x.fillStyle='#f6f1e6'; x.fillText(wd,0,0);                          // chữ trắng ngà
    x.globalCompositeOperation='source-atop'; x.fillStyle='rgba(200,30,40,0.18)'; x.fillRect(-Wc/2,fs*0.08,Wc,fs*0.5);   // ửng đỏ nhẹ phần chân chữ
    const tw=x.measureText(wd).width; x.restore(); c._rows.push({cy,tw:Math.min(Wc,tw+fs*0.5)});
    // giọt mực trắng bắn quanh chữ
    for(let k=0;k<10;k++){ const a=rnd()*Math.PI*2, r=tw*0.45+rnd()*fs*0.5, px=Wc/2+Math.cos(a)*r, py=cy+Math.sin(a)*fs*0.5, rr=1.5+rnd()*rnd()*7;
      x.fillStyle=`rgba(246,241,230,${0.5+rnd()*0.4})`; x.beginPath(); x.arc(px,py,rr,0,Math.PI*2); x.fill(); } });
  return _smInkCv=c;
}
function _smDrawInk(){
  if(!smCine || smCine.scrollT0===undefined) return; const c=smCine, f=c.f, e=c.e, ms=performance.now()-c.t0, t=ms-c.scrollT0;
  const fade=Math.min(1,(SM_CINE.end-ms)/250); if(fade<=0) return;
  const cv=_smInkCanvas(), s=f.size, side=(e && e.x>f.x)?1:-1;   // sau lưng Cheems = phía địch
  const H=s*3.6, Wd=H*cv.width/cv.height, cx=f.x+side*s*1.05, cy=f.y-s*0.35;
  ctx.save(); ctx.globalAlpha=fade;
  const rowH=cv.height/4;
  for(let i=0;i<4;i++){ const ti=t-i*190; if(ti<=0) break; const r=cv._rows[i], prog=Math.min(1,ti/220);
    const sx=(cv.width-r.tw)/2, sw=r.tw*prog;   // quét cọ: lộ dần từ trái sang phải
    const k=H/cv.height, dx=cx-Wd/2+sx*k, dy=cy-H/2+i*rowH*k;
    ctx.drawImage(cv, sx, i*rowH, sw, rowH, dx, dy, sw*k, rowH*k); }
  ctx.restore();
}
// 🌑 lúc kết liễu: cả sân TỐI lại, chỉ còn Cheems + địch + chữ mực sáng (vẽ lại 2 dáng người + kiếm + chữ lên trên lớp tối)
let _smSpotCv=null;
function _smDrawSpot(){
  if(!smCine) return; const c=smCine, ms=performance.now()-c.t0;
  const k=Math.min(1,ms/300)*Math.min(1,Math.max(0,(SM_CINE.end-ms)/350)); if(k<=0){ _smDrawInk(); return; }
  const cv=ctx.canvas; if(!_smSpotCv) _smSpotCv=document.createElement('canvas');
  if(_smSpotCv.width!==cv.width||_smSpotCv.height!==cv.height){ _smSpotCv.width=cv.width; _smSpotCv.height=cv.height; }
  const x=_smSpotCv.getContext('2d'), m=ctx.getTransform();
  x.setTransform(1,0,0,1,0,0); x.globalCompositeOperation='source-over'; x.clearRect(0,0,cv.width,cv.height);
  x.fillStyle=`rgba(4,8,18,${0.5*k})`; x.fillRect(0,0,cv.width,cv.height);   // tối vừa phải — vẫn thấy mặt hồ
  x.globalCompositeOperation='destination-out';   // khoét vùng sáng mờ mép quanh Cheems và địch
  for(const u of [c.f, c.e]){ if(!u || u.dead) continue; const p=m.transformPoint({x:u.x,y:u.y}), r=u.size*1.7*Math.hypot(m.a,m.b);
    const g=x.createRadialGradient(p.x,p.y,r*0.45,p.x,p.y,r); g.addColorStop(0,'rgba(0,0,0,1)'); g.addColorStop(1,'rgba(0,0,0,0)');
    x.fillStyle=g; x.fillRect(p.x-r,p.y-r,r*2,r*2); }
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(_smSpotCv,0,0); ctx.restore();
  _smDrawInk();
}
// khung cut-in kiểu anime (toạ độ MÀN HÌNH): dải tối chéo trượt vào, vệt tốc độ, ảnh "Avatar kết liễu"
function _smDrawCutIn(){
  if(!smCine) return; const ms=performance.now()-smCine.t0; if(ms<SM_CINE.zoom || ms>SM_CINE.cut+120) return;
  const f=smCine.f, i=f.slotIdx, img=(rageAvatarImgs[i] && rageAvatarImgs[i].naturalWidth) ? rageAvatarImgs[i] : avatarImgs[i];
  const u=(ms-SM_CINE.zoom)/(SM_CINE.cut-SM_CINE.zoom), inK=Math.min(1,u/0.14), outK=Math.max(0,(u-0.86)/0.14);
  const cw=ctx.canvas.width, ch=ctx.canvas.height, bh=ch*0.26, cy=ch*0.5;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0);
  ctx.fillStyle=`rgba(0,0,0,${0.35*inK*(1-outK)})`; ctx.fillRect(0,0,cw,ch);
  ctx.translate(cw/2,cy); ctx.rotate(-0.08); ctx.translate(-cw/2 + (1-inK)*-cw*1.1 + outK*cw*1.1, 0);
  const bg=ctx.createLinearGradient(0,-bh/2,0,bh/2); bg.addColorStop(0,'#04122e'); bg.addColorStop(0.5,'#0b2e6b'); bg.addColorStop(1,'#04122e');
  ctx.fillStyle=bg; ctx.fillRect(-cw*0.2,-bh/2,cw*1.4,bh);
  ctx.fillStyle='#4fc3f7'; ctx.fillRect(-cw*0.2,-bh/2-ch*0.008,cw*1.4,ch*0.008); ctx.fillRect(-cw*0.2,bh/2,cw*1.4,ch*0.008);
  // vệt tốc độ
  ctx.save(); ctx.beginPath(); ctx.rect(-cw*0.2,-bh/2,cw*1.4,bh); ctx.clip();
  for(let k=0;k<22;k++){ const y=((k*97)%100/100-0.5)*bh, sp=(ms*1.6+k*173)%(cw*1.6)-cw*0.3, len=cw*(0.12+((k*37)%10)/40);
    ctx.strokeStyle=`rgba(${k%3?'200,235,255':'255,255,255'},${0.25+((k*13)%5)/12})`; ctx.lineWidth=1+(k%3); ctx.beginPath(); ctx.moveTo(cw-sp,y); ctx.lineTo(cw-sp+len,y); ctx.stroke(); }
  // ảnh form kết liễu: trượt chậm trong dải
  if(img && img.naturalWidth){ const ih=bh*1.35, iw=ih*img.naturalWidth/img.naturalHeight, ix=cw*0.18+u*cw*0.06;
    ctx.drawImage(img, ix, -ih*0.58, iw, ih); }
  ctx.restore();
  ctx.restore();
}
// 🔪 gạt bật DAO BOOMERANG của Knife Cat: dao đổi sang phe Cheems, bật ngược rồi bay vòng về Knife Cat theo quán tính (chém trúng rồi mới biến mất)
// ⚔️ GẠT BẬT MỌI VẬT THỂ ĐỊCH NÉM/BẮN NGOÀI mảng projectiles (táo/liềm/quả đất, chảo, batarang, cầu code Hecker,
//    mũi tên Loading, búa Stalin, bọc đờm, lọ độc Sus Dog) — cùng luật với đạn: 30% mỗi lần chạm, gạt được thì mở 1s
//    gạt liên tục; vật bay ngược về đúng kẻ ném và đổi sang phe Cheems (trúng chủ thì dame tính cho Cheems).
// 🎲 có gạt được không: đang trong 1s gạt liên tục → luôn gạt; ngoài ra 20% (30 → 20 theo yêu cầu 29/10) — NHƯNG hết 1s gạt phải nghỉ 4s (_smReflCD) mới được gạt tiếp
function _smRoll(u,mark=true){ return false;   // ⚔️ (anh 14/12) bỏ gạt đạn ngẫu nhiên — chặn đạn bằng TƯỜNG GIÓ (js/joninn.js)
  if(mark) u._smRollTick=tick;   // đạn/vật ném đã tung xúc xắc ở chỗ va chạm → takeDamage() không tung lần 2
  return (u._smParryT||0)>0 || (!((u._smReflCD||0)>0) && Math.random()<SM_REFLECT_P); }
function _smCanParry(u){ return !!u && u.type==='samuraicheems' && !u.dead && !u._smDash && !u._smPre && !u._smSheathe && _smRoll(u); }
function _smParryFx(f,x,y,block){
  f._smParryOpen=!((f._smParryT||0)>0); if(f._smParryOpen) f._smParryT=Math.round(SM_PARRY_S*_egTps());
  const pa=Math.atan2(y-f.y,x-f.x);
  _smSlash(f.x+Math.cos(pa)*f.size*0.5, f.y+Math.sin(pa)*f.size*0.5, pa, f.size*1.3, Math.random()<0.5?1:-1, false);
  f.attackAvatarTimer=10; f._smBlockT=16; f._smBlockSide=-(f._smBlockSide||1); playSample('sm_parry',1.0);
  if(f._smParryOpen) floatTexts.push({x:f.x,y:f.y-f.size-14,text:block?'🛡️ BLOCK':'⚔️ REFLECT',color:'#4fc3f7',life:34,big:true});
}
function _smAimBack(f,o,x,y,sp){ const a=(o && !o.dead && o.x!==undefined) ? Math.atan2(o.y-y,o.x-x) : Math.atan2(y-f.y,x-f.x); return {a, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp}; }
// 🔪 dao cầm tay Knife Cat — vị trí đo theo ảnh gốc (758×938, tỉ lệ theo kích thước ảnh): chuôi dao nằm trong bàn tay phải,
//    mũi chĩa lên trái. Dao phay (KITCHEN_KNIFE_IMG) đo bằng pixel: trục cán→mũi −29°, điểm nối cán–lưỡi cách tâm −84px dọc trục, lưỡi dài 308px.
//    Vẽ xong dao thì vẽ đè lại bàn tay (cắt từ chính avatar) để trông như tay đang NẮM cán.
const KC_KNIFE_SPD=1.3;   // 🔪 dao boomerang Knife Cat lia nhanh hơn 30%
const KC_REF={w:758,h:938, tip:[5,375], bol:[195,500], paw:[236,528,30,27]};
const KC_KN={cx:299.57, cy:201.80, dx:0.87499, dy:-0.48413, bol:-84, blade:308};
function _kcDrawHeldKnife(img,sx,sy,sw,sh,dw,dh){
  const K=KITCHEN_KNIFE_IMG; if(!K.complete || !K.naturalWidth || !img.naturalWidth) return;
  const L=(fx,fy)=>[-dw/2+(fx/KC_REF.w*img.naturalWidth-sx)/sw*dw, -dh/2+(fy/KC_REF.h*img.naturalHeight-sy)/sh*dh];
  const B=L(KC_REF.bol[0],KC_REF.bol[1]), T=L(KC_REF.tip[0],KC_REF.tip[1]);
  let vx=T[0]-B[0], vy=T[1]-B[1]; const vl=Math.hypot(vx,vy)||1; vx/=vl; vy/=vl;
  let nx=vy, ny=-vx; if(ny<0){ nx=-nx; ny=-ny; }               // lưỡi sắc quay XUỐNG dưới như ảnh gốc
  const k=vl*0.95/KC_KN.blade, dx=KC_KN.dx, dy=KC_KN.dy, mx=-dy, my=dx;   // (dx,dy)=trục dao trong ảnh, (mx,my)=pháp tuyến về phía lưỡi sắc
  const a=k*(vx*dx+nx*mx), c=k*(vx*dy+nx*my), b=k*(vy*dx+ny*mx), d=k*(vy*dy+ny*my);
  const c0x=KC_KN.cx+dx*KC_KN.bol, c0y=KC_KN.cy+dy*KC_KN.bol;
  ctx.save(); ctx.transform(a,b,c,d, B[0]-(a*c0x+c*c0y), B[1]-(b*c0x+d*c0y)); ctx.drawImage(K,0,0); ctx.restore();
  const P=L(KC_REF.paw[0],KC_REF.paw[1]), rx=KC_REF.paw[2]/KC_REF.w*img.naturalWidth/sw*dw, ry=KC_REF.paw[3]/KC_REF.h*img.naturalHeight/sh*dh;
  ctx.save(); ctx.beginPath(); ctx.ellipse(P[0],P[1],rx,ry,0,0,Math.PI*2); ctx.clip();
  ctx.drawImage(_stickerMask(img), sx,sy,sw,sh, -dw/2,-dh/2, dw,dh); ctx.restore();   // ✋ bàn tay nắm đè lên cán
}
function _smReflectKnife(f,kb){
  f._smParryOpen=!((f._smParryT||0)>0); if(f._smParryOpen) f._smParryT=Math.round(SM_PARRY_S*_egTps());
  kb._smRefl=true; kb._smReflBy=f; kb.team=f.team; kb.returning=true; kb.hitTickCD=0; kb.life=Math.max(kb.life, kb.maxLife*0.45);
  kb.vx=-kb.vx*0.9; kb.vy=-kb.vy*0.9;   // bật ngược khỏi lưỡi kiếm, rồi tự vòng về Knife Cat theo đúng quán tính quay về sẵn có của dao
  const pa=Math.atan2(kb.y-f.y,kb.x-f.x);
  _smSlash(f.x+Math.cos(pa)*f.size*0.5, f.y+Math.sin(pa)*f.size*0.5, pa, f.size*1.3, Math.random()<0.5?1:-1, false);
  f.attackAvatarTimer=10; f._smBlockT=16; f._smBlockSide=-(f._smBlockSide||1); playSample('sm_parry',1.0);
  if(f._smParryOpen) floatTexts.push({x:f.x,y:f.y-f.size-14,text:'⚔️ REFLECT',color:'#4fc3f7',life:34,big:true});
}
// ---- VFX: Hơi Thở Của Nước — dải nước xanh viền mực đậm, đầu sóng cuộn bọt trắng, giọt nước văng, gợn tròn trên sàn
function _smCrescentPath(cx,cy,R,a0,a1,th,n){   // dải lưỡi liềm: mép ngoài bán kính R, mép trong R-th(u); trả về 2 mảng điểm
  const out=[], inn=[];
  for(let i=0;i<=n;i++){ const u=i/n, a=a0+(a1-a0)*u, w=th(u);
    out.push([cx+Math.cos(a)*R, cy+Math.sin(a)*R]); inn.push([cx+Math.cos(a)*(R-w), cy+Math.sin(a)*(R-w)]); }
  return [out,inn];
}
function _smDrawSlash(q){
  // 🌊 Hơi Thở Của Nước (bản mềm): dải NƯỚC uốn lượn (bán kính đổi dần + gợn sóng theo thời gian), mép lăn tăn, thân trong suốt
  //    viền mờ dần (không đường viền), vân nước TRÔI dọc dải, đuôi vỡ ra thành giọt, đầu vệt tung bọt + hơi nước.
  const T=q.T, t=q.t, span=q.big?2.8:2.4, s0=q.a-q.dir*span/2;
  const head=1-Math.pow(1-Math.min(1,t/(T*0.32)),2.4), tail=Math.pow(Math.max(0,(t-T*0.22)/(T*0.78)),1.3);
  if(head-tail<0.03) return;
  const R=q.R, W0=R*(q.big?0.48:0.39), fade=Math.min(1,(1-t/T)*2.2), N=40;   // dải nước dày hơn 50% (0.26→0.39)
  const ang=u=>s0+q.dir*span*(tail+(head-tail)*u);
  const rad=(u,ph)=>R*(0.9+0.16*u)+Math.sin(u*7+t*0.45+ph)*R*0.035;                // đường đi uốn lượn, không phải cung tròn cứng
  const th=u=>W0*Math.pow(Math.sin(Math.PI*u),0.7)*(0.3+0.7*u)*(1+0.12*Math.sin(u*13-t*0.7));   // dày mỏng gợn như nước chảy
  const P=(u,off,ph)=>{ const a=ang(u), r=rad(u,ph||0)-off; return [q.x+Math.cos(a)*r, q.y+Math.sin(a)*r]; };
  const band=(o0,o1,jit)=>{ ctx.beginPath();
    for(let i=0;i<=N;i++){ const u=i/N, w=th(u), j=jit?Math.sin(u*31+t*0.9)*w*0.07:0, p=P(u,w*o0+j); i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]); }
    for(let i=N;i>=0;i--){ const u=i/N, w=th(u), j=jit?Math.sin(u*27-t*0.8+1.3)*w*0.08:0, p=P(u,w*o1+j); ctx.lineTo(p[0],p[1]); }
    ctx.closePath(); };
  ctx.save(); ctx.globalAlpha=fade;
  // 1) hơi nước mờ quanh dải (mép mềm)
  ctx.globalCompositeOperation='lighter'; band(-0.45,1.4,false); ctx.fillStyle='rgba(70,170,255,0.12)'; ctx.fill();
  band(-0.18,1.15,true); ctx.fillStyle='rgba(90,190,255,0.16)'; ctx.fill();
  ctx.globalCompositeOperation='source-over';
  // 2) thân nước trong suốt: sâu ở mép trong → trong veo sát mép ngoài
  const g=ctx.createRadialGradient(q.x,q.y,R*0.75,q.x,q.y,R*1.12);
  g.addColorStop(0,'rgba(12,70,170,0.78)'); g.addColorStop(0.45,'rgba(30,140,240,0.72)'); g.addColorStop(0.8,'rgba(120,215,255,0.7)'); g.addColorStop(1,'rgba(230,250,255,0.85)');
  band(0,1,true); ctx.fillStyle=g; ctx.fill();
  // 3) vân nước TRÔI dọc dải: các vệt sáng ngắn chạy theo dòng
  ctx.lineCap='round'; ctx.globalCompositeOperation='lighter';
  for(let k=0;k<7;k++){ const lane=0.2+(k%4)*0.18, u0=((t*0.035+k*0.137)%1), len=0.12+(k%3)*0.05;
    ctx.beginPath(); for(let i=0;i<=8;i++){ const u=Math.min(1,u0+len*i/8); const w=th(u), p=P(u,w*(lane+Math.sin(u*10+k)*0.06)); i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]); }
    const w=th(Math.min(1,u0+len/2)); ctx.strokeStyle=`rgba(225,248,255,${0.5*Math.sin(Math.PI*Math.min(1,u0+len/2))})`; ctx.lineWidth=Math.max(0.7,w*0.12); ctx.stroke(); }
  // 4) ánh sáng mép ngoài: đứt quãng lấp lánh như mặt nước, đậm ở đầu vệt
  for(let i=1;i<=N;i++){ const u=i/N; if(Math.sin(u*23+t*0.8)<-0.25) continue; const w=th(u), p0=P((i-1)/N,w*0.05), p1=P(u,w*0.05);
    ctx.strokeStyle=`rgba(255,255,255,${0.75*Math.pow(u,0.7)})`; ctx.lineWidth=Math.max(0.8,w*0.13); ctx.beginPath(); ctx.moveTo(p0[0],p0[1]); ctx.lineTo(p1[0],p1[1]); ctx.stroke(); }
  ctx.globalCompositeOperation='source-over';
  ctx.restore();
  // 5) đầu vệt tung bọt + hơi nước; đuôi vỡ thành giọt khi dải rút đi
  const hp=P(1,th(0.97)*0.4), tp=P(0,0);
  if(t<T*0.55){ for(let i=0;i<(q.big?5:3);i++){ const a=ang(1)+q.dir*(Math.PI/2)*(0.3+Math.random()*0.8)+(Math.random()-0.5)*0.6, sp=R*(0.02+Math.random()*0.04);
      smFx.push({k:'drop',x:hp[0],y:hp[1],vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0,T:12+Math.floor(Math.random()*12),r:R*(0.008+Math.random()*0.02)}); }
    if(t%2===0) smFx.push({k:'mist',x:hp[0],y:hp[1],r:R*0.12,t:0,T:16}); }
  if(tail>0 && t%2===0){ for(let i=0;i<2;i++){ const a=ang(0)+(Math.random()-0.5)*1.2, sp=R*(0.01+Math.random()*0.02);
      smFx.push({k:'drop',x:tp[0],y:tp[1],vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0,T:14,r:R*(0.01+Math.random()*0.015)}); } }
}
function _smDraw(){
  for(let i=smFx.length-1;i>=0;i--){ const q=smFx[i]; q.t++;
    if(q.t>=q.T){ smFx.splice(i,1); continue; } if(q.t<0) continue;
    const u=q.t/q.T;
    if(q.k==='slash') _smDrawSlash(q);
    else if(q.k==='drop'){ q.x+=q.vx; q.y+=q.vy; q.vx*=0.93; q.vy=q.vy*0.93+0.12; const L=Math.hypot(q.vx,q.vy)*2.2+q.r;
      ctx.save(); ctx.globalAlpha=(1-u)*0.9; ctx.strokeStyle=u<0.4?'#ffffff':'#bfeaff'; ctx.lineCap='round'; ctx.lineWidth=q.r*1.6; ctx.beginPath(); ctx.moveTo(q.x,q.y); ctx.lineTo(q.x-q.vx/(Math.hypot(q.vx,q.vy)||1)*L,q.y-q.vy/(Math.hypot(q.vx,q.vy)||1)*L); ctx.stroke(); ctx.restore(); }
    else if(q.k==='mist'){ const r=q.r*(1+u*1.8), g=ctx.createRadialGradient(q.x,q.y,0,q.x,q.y,r); g.addColorStop(0,`rgba(200,240,255,${0.35*(1-u)})`); g.addColorStop(1,'rgba(200,240,255,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(q.x,q.y,r,0,Math.PI*2); ctx.fill(); }
    else if(q.k==='ring'){ const r=q.r*(0.6+u*1.6); ctx.save(); ctx.globalAlpha=0.85*(1-u); ctx.strokeStyle='#ffffff'; ctx.lineWidth=Math.max(1,q.r*0.16*(1-u)+0.8);
      ctx.setLineDash([r*0.5,r*0.22]); ctx.beginPath(); ctx.ellipse(q.x,q.y,r,r*0.38,0,0,Math.PI*2); ctx.stroke();
      ctx.setLineDash([r*0.3,r*0.3]); ctx.beginPath(); ctx.ellipse(q.x,q.y,r*0.55,r*0.2,0,0,Math.PI*2); ctx.stroke(); ctx.restore(); }
    else if(q.k==='ribbon'){   // ⚡ nét lướt: 1 vệt XANH THẲNG, SẮC — nhọn 2 đầu, lõi trắng; vạch ra theo Cheems rồi mảnh dần và tắt
      const dx=q.x1-q.x0, dy=q.y1-q.y0, L=Math.hypot(dx,dy)||1, ux=dx/L, uy=dy/L, nx=-uy, ny=ux;
      const grow=Math.min(1,q.t/SM_DASH_T), after=Math.max(0,q.t-SM_DASH_T), life=Math.max(1,q.T-SM_DASH_T), thin=1-Math.min(1,after/life);
      const ext=q.s*0.6, x0=q.x0-ux*ext, y0=q.y0-uy*ext, len=(L+ext*2)*grow, x1=x0+ux*len, y1=y0+uy*len, w0=q.s*0.09*(0.25+0.75*thin);
      const blade=(w,col)=>{ const mx=x0+ux*len*0.55, my=y0+uy*len*0.55; ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(mx+nx*w,my+ny*w); ctx.lineTo(x1,y1); ctx.lineTo(mx-nx*w,my-ny*w); ctx.closePath(); ctx.fill(); };
      ctx.save(); ctx.globalAlpha=Math.min(1,thin*1.4); ctx.globalCompositeOperation='lighter';
      blade(w0*3.2,'rgba(40,140,255,0.22)'); blade(w0*1.7,'rgba(70,190,255,0.6)');
      ctx.globalCompositeOperation='source-over'; blade(w0*0.75,'#f2fbff'); ctx.restore(); }
    else if(q.k==='ghost'){ if(q.sp&&q.sp.img){ const m=_tintMask(q.sp.img,'#4fb3ff'); ctx.save(); ctx.globalAlpha=0.5*(1-u); ctx.translate(q.x,q.y); if(q.sp.flip||q.sp.fl) ctx.scale(-1,1);
        ctx.drawImage(m,q.sp.sx,q.sp.sy,q.sp.sw,q.sp.sh,-q.sp.dw/2,-q.sp.dh/2,q.sp.dw,q.sp.dh); ctx.restore(); } }
    else if(q.k==='flash'){ ctx.save(); ctx.globalAlpha=0.55*(1-u); ctx.fillStyle='#e8f8ff'; ctx.fillRect(0,0,W,H); ctx.restore(); }
    else if(q.k==='cut'){   // ✂️ vệt chém SẮC: nhọn 2 đầu, lõi trắng, quầng đỏ; vạch ra cực nhanh rồi đứng yên tới lúc vỡ
      const e=q.e; if(!e || e.dead){ q.T=q.t; continue; } const g=Math.min(1,q.t/2), cx=e.x+q.ox, cy=e.y+q.oy;
      const dx=Math.cos(q.a), dy=Math.sin(q.a), nx=-dy, ny=dx, L=q.L*g, x0=cx-dx*q.L, y0=cy-dy*q.L, x1=x0+dx*2*L, y1=y0+dy*2*L, mx=(x0+x1)/2, my=(y0+y1)/2;
      const blade=(w,col)=>{ ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(mx+nx*w,my+ny*w); ctx.lineTo(x1,y1); ctx.lineTo(mx-nx*w,my-ny*w); ctx.closePath(); ctx.fill(); };
      ctx.save(); ctx.globalCompositeOperation='lighter'; blade(5.5,'rgba(255,30,50,0.35)'); blade(3,'rgba(255,60,80,0.7)');
      ctx.globalCompositeOperation='source-over'; blade(1.3,'#fff4f4'); ctx.restore(); }
  }
}
