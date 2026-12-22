// ===================== 🤖 MECHANIC CAT — LẮP GUNDAM KIỂU SUPER SENTAI =====================
// Vào trận: 1 hòm đồ thả dù xuống sàn. Mỗi lần Mechanic Cat CHẠM vùng hòm (đi vào lại từ ngoài) → đứng lại vặn cờ lê, 1 bộ phận
// bay vọt từ hòm lên khớp vào đúng chỗ (loé sáng + rung): 2 chân → thân → 2 tay (súng + chuôi kiếm) → đầu. Đủ 4 lần: mắt loé,
// Mechanic Cat phóng vào buồng lái → Gundam kích hoạt và trở thành CƠ THỂ của nó: bước đi nặng nề (rig xoay khớp hông/vai/cổ),
// địch gần → vung kiếm laser hồng chém (90), địch xa → giơ súng bắn tia laze xanh xuyên thẳng (70, trúng cả quân triệu hồi).
// Giáp 600 đỡ trọn dame; vỡ giáp → Gundam nổ tung, mèo văng ra, 3s sau hòm mới rơi xuống để lắp lại từ đầu.
const MC_OLD_TURRETS=false;   // hệ ụ súng cũ — đã thay bằng Gundam
const GD_IMG={}; for(const k of ['legL','legR','torso','armL','armR','head']){ GD_IMG[k]=new Image(); GD_IMG[k].src='assets/img/mechaniccat/gundam/GD_'+k+'.webp'; }
const GD_META={"legL":{"x":23,"y":560,"w":368,"h":716,"px":255,"py":600},"legR":{"x":365,"y":560,"w":241,"h":726,"px":440,"py":600},"torso":{"x":150,"y":140,"w":366,"h":566,"px":330,"py":560},"armL":{"x":10,"y":72,"w":247,"h":572,"px":190,"py":235},"armR":{"x":440,"y":89,"w":250,"h":532,"px":468,"py":235},"head":{"x":215,"y":14,"w":241,"h":235,"px":318,"py":238}};
const GD_STAGES=[['legL','legR'],['torso'],['armL','armR'],['head']];   // thứ tự lắp: chân → thân → tay → đầu
const GD_IH=1294, GD_CX=350, GD_ARMOR=600, GD_SLASH=90, GD_LASER=70, GD_SLASH_CD=55, GD_RIFLE_CD=105, GD_WORK=54, GD_FLY=30, GD_BOARD=50;
const GD_FIST_R=[565,600], GD_FIST_L=[85,600], GD_MUZZLE=[565,912], GD_CHEST=[330,300];   // đầu nòng = đúng mút súng vẽ ở _gdRifle (fy+312)
// 🤖 (anh dặn 11/11) Gundam: 500 máu + SHIELD = máu còn lại của Mechanic Cat (đỡ trước) · Gundam vỡ → NỔ TUNG, cả 2 cùng chết, không lắp lại
//    · ảnh Gundam quay mặt TRÁI (lật khi địch ở bên phải) · 2 MẪU, ngẫu nhiên mỗi trận:
//      mẫu 1 = súng beam (bắn chuẩn từ đầu nòng; mỗi phát thứ 3 tích 2s → luồng beam to +50% dame + cháy)
//      mẫu 2 = Gundam đỏ cầm kiếm (ảnh anh gửi): chỉ chém, mỗi nhát phóng KIẾM KHÍ bay TẦM XA tới hết sân (anh đổi 11/11, trước tầm trung)
const GD_HP=500, GD_CHARGE_T=120, GD_BEAM_T=16, GD_BIG_T=120, GD_BIG_TICK=30, GD_BIG_DMG=50;   // luồng to: chiếu LIÊN TỤC 2s vào đúng chỗ khai hoả, mỗi 0.5s 50 dame + cháy (anh dặn 11/11)
const GD2_IMG={}; for(const k of ['idle','wind','slash']){ const im=new Image(); im.src='assets/img/mechaniccat/gundam2/GD2_'+k+'.webp'; GD2_IMG[k]=im; }
const GD2_META={idle:{mul:1,ax:0.45}, wind:{mul:1.19,ax:0.47}, slash:{mul:0.77,ax:0.6}};   // ảnh tư thế (GPT vẽ 11/11): mul = cao ảnh / cao thân robot (kiếm giơ cao → ảnh cao hơn) · ax = tâm thân theo bề ngang ảnh
const GD2_QI=85, GD2_CD=60, GD2_WIND=16, GD2_SWING=14, GD2_QI_SPD=8.5, GD2_RANGE_K=1.9;
const GD2_BANDS=[0.42,0.68,0.84,1];   // mẫu 2 lắp dần TỪ DƯỚI LÊN: chân → thân → tay → đầu (phần ảnh hiện ra)
let gdQi=[], gdBooms=[];
const _gdH=f=>(f._gdBase||f.size)*3.7;   // chiều cao Gundam
function _gdSite(f){ const g=f._gd; return g&&g.crate?{x:g.crate.x, y:g.crate.y-6}:null; }
// toạ độ ảnh → thế giới (có lật + nhún thân + xoay khớp tay)
function _gdMap(x,feetY,H,flip,ix,iy){ const k=H/GD_IH; return [x+(ix-GD_CX)*k*(flip?-1:1), feetY-(GD_IH-iy)*k]; }
function _gdRot(ix,iy,px,py,r){ const c=Math.cos(r), s=Math.sin(r), dx=ix-px, dy=iy-py; return [px+dx*c-dy*s, py+dx*s+dy*c]; }
function _gdNewCrate(f){ const x=W*(0.2+0.6*Math.random()), y=H*(0.55+0.3*Math.random()); f._gd.crate={x,y,drop:78,was:false}; }
// 🔩 lắp bộ phận: tiếng 'cạch' ngắn mc_gd_lock đúng lúc khớp (file cũ mc_sfx_craft to nhất ở 2.17s → nghe chậm 2s, anh chê 11/11)
function _gdTick(f){
  const g=f._gd||(f._gd={stage:0, on:false, armor:GD_HP, work:0, fly:null, board:0, respawn:0, slashT:0, slashCD:0, rifleCD:60, aimT:0, beams:[], walk:0, lastX:f.x, lastY:f.y, model:Math.random()<0.5?1:2, shots:0, charge:0, sw:0, qcd:30});
  if(g.dead) return;   // 💥 Gundam đã nổ — hết
  if(!g.crate && !g.on && g.respawn<=0) _gdNewCrate(f);
  if(g.respawn>0){ g.respawn--; if(g.respawn<=0) _gdNewCrate(f); }
  const c=g.crate; if(c && c.drop>0) c.drop--;
  if(g.fly){ g.fly.t++; if(g.fly.t===GD_FLY){ g.stage++; addShake(5,9); playSample('mc_gd_lock',1.0); spawnParticles(g.fly.tx,g.fly.ty,'#ffd54f',14); g.flash=tick;   // 🔩 khớp vào: loé + rung
      if(g.stage>=4 && !g.on){ g.board=GD_BOARD; } } if(g.fly.t>=GD_FLY+6) g.fly=null; }
  if(g.work>0){ g.work--; f.vx=f.vy=0; if(g.work%6===0) spawnParticles(f.x+(Math.random()-0.5)*f.size,f.y,'#ffcc80',3); }
  if(g.board>0){ g.board--; f.vx=f.vy=0; if(g.board===0) _gdActivate(f); }
  // chạm vùng hòm (đi vào lại từ ngoài) → lắp 1 bộ phận
  if(c && c.drop<=0 && !g.on && g.board<=0 && !g.fly && g.work<=0){ const inR=Math.hypot(f.x-c.x,f.y-c.y)<f.size+56;
    if(inR && !c.was && g.stage<4){ g.work=GD_WORK; const st=_gdSite(f), H=_gdH(f), parts=GD_STAGES[g.stage], m=GD_META[parts[0]];
      let [tx,ty]=_gdMap(st.x,st.y,H,false,m.x+m.w/2,m.y+m.h/2); if(g.model===2){ const lo=g.stage?GD2_BANDS[g.stage-1]:0, hi=GD2_BANDS[g.stage]; tx=st.x; ty=st.y-H*(lo+hi)/2; }
      g.fly={t:0,parts,tx,ty}; playSample('mc_gd_fly',0.8); }   // 🔧 tiếng dụng cụ lúc bộ phận bay lên
    c.was=inR; }
  if(!g.on) return;
  // ── Gundam đang hoạt động ──
  g.walk+=Math.hypot(f.x-g.lastX,f.y-g.lastY); g.lastX=f.x; g.lastY=f.y;
  if(g.slashCD>0) g.slashCD--; if(g.rifleCD>0) g.rifleCD--;
  let _gdHold=false; for(let i=g.beams.length-1;i>=0;i--){ const b=g.beams[i]; b.t++; if(b.big){ _gdHold=true; if(b.t%GD_BIG_TICK===0 && b.t<b.T) _gdBeamDmg(f,b); } if(b.t>b.T) g.beams.splice(i,1); }
  if(_gdHold){ f.vx=f.vy=0; return; }   // đang chiếu luồng to: đứng yên giữ nòng
  const e=f.enemy; if(!e || e.dead || f._isHardCC()) { g.slashT=0; g.aimT=0; g.charge=0; g.sw=0; return; }
  const d=Math.hypot(e.x-f.x,e.y-f.y), near=d<f.size+(e.size||20)+MELEE_REACH*2.2;
  g.flip=e.x>f.x;   // ảnh Gundam nhìn sang TRÁI → địch bên phải mới lật (trước bị ngược)
  if(g.model===2){ _gd2Tick(f,g,e); return; }
  if(g.charge>0){ g.charge--; f.vx*=0.6; f.vy*=0.6; g.aimA=_gdAimAt(f,e);   // ⚡ tích 2s: đứng nhắm, cầu năng lượng lớn dần ở đầu nòng
    if(g.charge===GD_CHARGE_T-1) playSample('ultimate_charge_2',0.8);
    if(g.charge===0) _gdFire(f,true); return; }
  if(g.slashT>0){ g.slashT--; const st=24-g.slashT;   // ⚔️ chỉ trúng khi LƯỠI KIẾM thật sự quét qua người (anh dặn 11/11: không còn dame vòng tròn)
    if(st===1){ g.slashHit=new Set(); g.tipTr=[]; }
    if(st===9){ playSample('lightsaber_whoosh_01',0.9); }
    if(st>=7 && st<=17){ const B=_gdBladeSeg(f,g); g.tipTr.push([B[2],B[3]]);
      for(const u of [...fighters.filter(o=>o.team!==f.team&&!o.dead), ..._summonFoes(f.team)]){ if(g.slashHit.has(u)) continue;
        const vx=B[2]-B[0], vy=B[3]-B[1], l2=vx*vx+vy*vy||1, t=Math.max(0,Math.min(1,((u.x-B[0])*vx+(u.y-B[1])*vy)/l2)), dd=Math.hypot(B[0]+vx*t-u.x,B[1]+vy*t-u.y);
        if(dd<(u.size||20)*0.85+B[4]){ g.slashHit.add(u); u.takeDamage(GD_SLASH,f,false,false,'','Blood Batch 1_Sprite'); addShake(5,8); gdBooms.push({k:'zap',x:B[0]+vx*t,y:B[1]+vy*t,a:Math.atan2(vy,vx),t:0,T:14}); } } }
    return; }
  if(g.aimT>0){ g.aimT--; g.aimA=_gdAimAt(f,e); if(g.aimT===0) _gdFire(f,false); return; }
  if(near && g.slashCD<=0){ g.slashT=24; g.slashCD=GD_SLASH_CD; playSample('lightsaber_on',0.7); }
  else if(!near && g.rifleCD<=0){ g.rifleCD=GD_RIFLE_CD; g.aimA=_gdAimAt(f,e); g.shots++;
    if(g.shots%3===0) g.charge=GD_CHARGE_T; else g.aimT=14; }   // mỗi phát THỨ 3: tích 2s rồi bắn luồng to
}
// tia quét trúng ai thì ăn dame (luồng to: gọi lại mỗi 0.5s suốt 2s — tia đứng yên ở chỗ khai hoả)
function _gdBeamDmg(f,b){ const dmg=b.big?GD_BIG_DMG:GD_LASER, wid=b.big?30:12, vx=b.x1-b.x0, vy=b.y1-b.y0, l2=vx*vx+vy*vy; b.hits=[]; b.hitT=b.t;
  for(const u of [...fighters.filter(o=>o.team!==f.team&&!o.dead), ..._summonFoes(f.team)]){ const t=Math.max(0,Math.min(1,((u.x-b.x0)*vx+(u.y-b.y0)*vy)/l2)), dx=b.x0+vx*t-u.x, dy=b.y0+vy*t-u.y;
    if(Math.hypot(dx,dy)<(u.size||20)+wid){ u.takeDamage(dmg,f); b.hits.push([b.x0+vx*t,b.y0+vy*t]);
      if(b.big && fighters.includes(u) && !u.dead){ u.burn=Math.max(u.burn||0,180); u._burnDmg=10; u._burnSrc=f; } } } }   // 🔥 luồng to: thiêu cháy
// nhắm từ VAI cầm súng (không phải từ tâm) → giơ súng đúng hướng địch
function _gdAimAt(f,e){ const g=f._gd, H=_gdH(f), M=GD_META.armR, [sx,sy]=_gdMap(f.x,f.y+f.size,H,g.flip,M.px,M.py); return Math.atan2(e.y-sy,e.x-sx); }
// ⚔️ MẪU 2 — Gundam đỏ cầm kiếm: hồi chiêu xong là giương kiếm → chém, phóng kiếm khí bay tới hết sân
function _gd2Tick(f,g,e){ if(g.qcd>0) g.qcd--;
  const H=_gdH(f), d=Math.hypot(e.x-f.x,e.y-f.y);
  if(g.sw>0){ g.sw--; f.vx*=0.4; f.vy*=0.4; if(g.sw===g.swS) _gd2Qi(f,g,e); return; }
  if(g.qcd<=0){ const spd=Math.min(4,Math.pow(1.02,g.qn||0)), k=1/spd;   // ⚡ chém CÀNG LÚC CÀNG NHANH (anh dặn 11/11): tốc ban đầu 1 nhát/s, mỗi nhát sau +2% tốc (nhân dồn, tối đa ×4)
    g.swW=Math.max(4,Math.round(GD2_WIND*k)); g.swS=Math.max(6,Math.round(GD2_SWING*k)); g.sw=g.swW+g.swS; g.qcd=Math.max(g.sw,Math.round(GD2_CD*k)); g.qn=(g.qn||0)+1;
    g.swA=Math.atan2(e.y-f.y,e.x-f.x); playSample('se_whoosh_fast',0.5); } }
function _gd2Qi(f,g,e){ const H=_gdH(f), feet=f.y+f.size, a=Math.atan2(e.y-(feet-H*0.5),e.x-f.x), sx=f.x+Math.cos(a)*H*0.32, sy=feet-H*0.5+Math.sin(a)*H*0.2;
  gdQi.push({x:sx,y:sy,a,t:0,T:600,team:f.team,owner:f,hit:new Set(),r:H*0.3,dmg:GD2_QI,tr:[]});
  playSample('se_slash',0.85); addShake(4,6); }
function _gdQiTick(){ for(let i=gdQi.length-1;i>=0;i--){ const q=gdQi[i], f=q.owner; q.t++;
    if(q.t>=q.T || !f || f.dead){ gdQi.splice(i,1); continue; }
    q.tr.unshift(q.x,q.y); if(q.tr.length>12) q.tr.length=12;
    q.x+=Math.cos(q.a)*GD2_QI_SPD; q.y+=Math.sin(q.a)*GD2_QI_SPD;
    if(q.x<-q.r*2||q.x>W+q.r*2||q.y<-q.r*2||q.y>H+q.r*2){ gdQi.splice(i,1); continue; }   // bay hết sân mới tan
    for(const u of [...fighters.filter(o=>o.team!==q.team && !o.dead), ..._summonFoes(q.team)]){ if(q.hit.has(u)) continue;
      if(Math.hypot(u.x-q.x,u.y-q.y)<q.r*0.65+(u.size||20)){ q.hit.add(u); u.takeDamage(q.dmg,f,false,false,'','Blood Batch 1_Sprite'); playSample('hit_heavy',0.45);
        gdBooms.push({k:'cut',x:u.x,y:u.y,a:q.a,t:0,T:16}); } } } }
function _gdArmRPose(f,g){ if(!(g.aimT>0) && !(g.charge>0) && !g.beams.length && !g.fireNow) return 0; const a=g.aimA||0, fl=g.flip, la=Math.atan2(Math.sin(a),Math.cos(a)*(fl?-1:1));   // giơ súng nhắm thẳng vào địch
  let r=la-Math.PI/2; while(r>Math.PI) r-=Math.PI*2; while(r<=-Math.PI) r+=Math.PI*2;   // ảnh nhìn TRÁI → nhắm về trước = xoay dương
  return Math.max(-0.4,Math.min(2.9,r)); }
function _gdMuzzle(f){ const g=f._gd, H=_gdH(f), feet=f.y+f.size, rr=_gdArmRPose(f,g), M=GD_META.armR, p=_gdRot(GD_MUZZLE[0],GD_MUZZLE[1],M.px,M.py,rr); return _gdMap(f.x,feet,H,g.flip,p[0],p[1]); }
// hướng NÒNG SÚNG thật (trục súng vẽ dọc theo tay) — tia bắn ra thẳng từ nòng theo đúng hướng này
function _gdBarrelA(f){ const g=f._gd, H=_gdH(f), feet=f.y+f.size, rr=_gdArmRPose(f,g), M=GD_META.armR, p0=_gdRot(GD_FIST_R[0],GD_FIST_R[1],M.px,M.py,rr), p1=_gdRot(GD_MUZZLE[0],GD_MUZZLE[1],M.px,M.py,rr);
  const a=_gdMap(f.x,feet,H,g.flip,p0[0],p0[1]), b=_gdMap(f.x,feet,H,g.flip,p1[0],p1[1]); return Math.atan2(b[1]-a[1],b[0]-a[0]); }
function _gdFire(f,big){ const g=f._gd; g.fireNow=true; const [mx,my]=_gdMuzzle(f), a=_gdBarrelA(f); g.fireNow=false; const L=Math.hypot(W,H)*1.2, ex=mx+Math.cos(a)*L, ey=my+Math.sin(a)*L;
  const b={x0:mx,y0:my,x1:ex,y1:ey,a,t:0,T:big?GD_BIG_T:GD_BEAM_T,big:!!big,hits:[],hitT:0}; g.beams.push(b); _gdBeamDmg(f,b);
  playSample('mc_sfx_laser',big?1.0:0.85); if(big){ playSample('creeper_explosion',0.35); addShake(10,16); } else addShake(4,6); }
// vòng va chạm Gundam = 0.95× mèo ≈ bề ngang thân robot vẽ ra (anh chê 11/11: 1.55 → địch còn xa đã nảy) — cỡ HÌNH theo _gdH, không đổi
function _gdActivate(f){ const g=f._gd, st=_gdSite(f); if(!st || g.on || g.dead) return; f._gdBase=f.size; f.size=f._gdBase*0.95; g.on=true; g.armor=GD_HP; g.shield0=Math.max(1,f.hp-1); f.x=st.x; f.y=st.y-f.size; f.vx=f.vy=0; g.lastX=f.x; g.lastY=f.y; g.crate=null; g.boom=tick;
  playSample('ultimate_charge_2',1.0); addShake(14,20); }
function _gdArmorHit(f,dmg,attacker){ const g=f._gd; g.hitT=tick; dmg=Math.round(dmg); let rest=dmg; const sh=Math.max(0,f.hp-1);
  if(sh>0){ const t=Math.min(sh,rest); f.hp-=t; rest-=t; }   // 🛡️ shield = máu còn lại của mèo (máu mèo giữ ≥1 tới khi Gundam nổ)
  if(rest>0) g.armor-=rest;
  floatTexts.push(_ftFollow({x:f.x,y:f.y,text:''+dmg,color:sh>0?'#80deea':'#ffffff',life:44,isDmg:true},f));
  if(g.armor<=0) _gdExplode(f,attacker); }
// 💥 Gundam vỡ = NỔ TUNG (không vỡ mảnh) · cả mèo lẫn Gundam cùng chết, không lắp lại
function _gdBoomFx(f){ const g=f._gd, H=_gdH(f), feet=f.y+f.size;
  gdBooms.push({k:'boom',x:f.x,y:feet-H*0.45,feet,H,t:0,T:110,sd:(f.x*7.1+f.y*3.3)|0});
  g.on=false; g.dead=true; g.beams=[]; g.charge=0; g.crate=null; f._gdBoom=true;
  f.size=f._gdBase||f.size; f.y=feet-f.size; f.vx=f.vy=0;
  addShake(5,30); playSample('creeper_explosion',1.0); }
function _gdExplode(f,attacker){ if(f._gdBoom) return; _gdBoomFx(f);
  _forceKill(f, attacker && fighters.includes(attacker) ? attacker : (typeof _duoResolveAttacker==='function' ? _duoResolveAttacker(attacker) : null)); }
function _gdEject(f){ const g=f._gd, H=_gdH(f), feet=f.y+f.size;
  g.debris=[]; for(const k of ['legL','legR','torso','armL','armR','head']){ const m=GD_META[k], [x,y]=_gdMap(f.x,feet,H,g.flip,m.x+m.w/2,m.y+m.h/2); g.debris.push({k,x,y,vx:(Math.random()-0.5)*8,vy:-4-Math.random()*5,r:0,vr:(Math.random()-0.5)*0.3,t:0,fl:g.flip,H}); }
  g.on=false; g.stage=0; g.armor=GD_ARMOR; g.respawn=180; g.beams=[]; g.slashT=0; g.aimT=0; f.size=f._gdBase||f.size; f.y=feet-f.size; f.vy=-6;
  for(let i=0;i<30;i++) spawnParticles(f.x+(Math.random()-0.5)*H*0.4,feet-Math.random()*H,'#ff9800',2); addShake(14,20); playSample('creeper_explosion',0.9); }
// ── vẽ rig: các bộ phận xoay quanh khớp (hông / vai / cổ), thân nhún ──
function _gdDrawRig(x,feetY,H,flip,P,show,extra){ const k=H/GD_IH;
  ctx.save(); ctx.translate(x,feetY); ctx.scale(k*(flip?-1:1),k); ctx.translate(-GD_CX,-GD_IH);
  const part=(n,r,dy)=>{ if(show && !show.has(n)) return; const m=GD_META[n], im=GD_IMG[n]; if(!im.naturalWidth) return;
    ctx.save(); ctx.translate(0,dy||0); ctx.translate(m.px,m.py); ctx.rotate(r||0); ctx.translate(-m.px,-m.py);
    if(n==='armL' && (!show||show.has('armL'))) _gdSaber(P.saber||0);   // ⚔️ lưỡi kiếm vẽ TRƯỚC cánh tay → nắm tay đè lên gốc lưỡi = lưỡi mọc ra từ sâu trong tay (anh dặn 11/11)
    ctx.drawImage(im,m.x,m.y,m.w,m.h);
    if(n==='armR' && (!show||show.has('armR'))) _gdRifle();
    ctx.restore(); };
  part('legL',P.legL||0); part('legR',P.legR||0); part('torso',0,P.bob||0); part('armL',P.armL||0,P.bob||0); part('armR',P.armR||0,P.bob||0); part('head',P.head||0,P.bob||0);
  if(extra) extra(); ctx.restore(); }
function _gdRifle(){ const [fx,fy]=GD_FIST_R;   // súng trường beam: thân xám, nòng dài, cảm biến xanh — chĩa dọc theo cánh tay
  ctx.save(); ctx.fillStyle='#3f4652'; ctx.fillRect(fx-26,fy-30,52,150); ctx.fillStyle='#596273'; ctx.fillRect(fx-20,fy+110,40,170); ctx.fillStyle='#2b3038'; ctx.fillRect(fx-12,fy+270,24,40);
  ctx.fillStyle='#e8eef5'; ctx.fillRect(fx-26,fy-30,52,12); ctx.fillStyle='#29b6f6'; ctx.fillRect(fx+22,fy+20,14,40); ctx.fillStyle='#c62828'; ctx.fillRect(fx-30,fy+60,10,30); ctx.restore(); }
// ⚔️ KIẾM NĂNG LƯỢNG 2 LƯỠI (anh gửi ảnh mẫu 11/11): cán nằm trong nắm tay, 2 lưỡi plasma xanh-trắng toả ra 2 bên nắm tay, cong nhẹ rồi khép mũi
//    (toạ độ ảnh cánh tay trái: tay buông dọc → lưỡi chĩa theo +y) · GD_BLADE_L = dài lưỡi (px ảnh)
const GD_BLADE_L=340, GD_BLADE_Y0=-10;   // gốc lưỡi lùi vào GIỮA nắm tay (bàn tay che gốc)   // anh dặn 11/11: kiếm đừng dài quá (trước 520 ≈ 40% chiều cao robot)
function _gdProng(fx,fy,sd,L,wm){ const P=[], Q=[];
  for(let k=0;k<=16;k++){ const t=k/16, cx=fx+sd*(26+20*Math.sin(t*Math.PI*0.85))-sd*t*16, cy=fy+GD_BLADE_Y0+t*L, w=(10+9*Math.sin(Math.min(1,t*1.4)*Math.PI*0.6))*(1-t*0.92)*wm;
    P.push([cx-w,cy]); Q.unshift([cx+w,cy]); }
  ctx.beginPath(); [...P,...Q].forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); }
const GD_ESWORD=new Image(); GD_ESWORD.src='assets/img/mechaniccat/gundam/GD_esword.webp';   // 🎨 lưỡi plasma GPT vẽ trên nền ĐEN (anh dặn 11/11: VFX + vũ khí cứ nhờ ChatGPT vẽ) → vẽ chế độ cộng sáng, nền đen tự mất
const GD_ESWORD_GRIP=0.72;   // nắm tay ở 72% chiều dài ảnh tính từ mũi → đuôi lưỡi ngắn lòi ra sau tay như ảnh mẫu
function _gdSaber(on){ const [fx,fy]=GD_FIST_L, im=GD_ESWORD;
  if(on>0 && im.complete && im.naturalWidth){ const tk=tick||0, fl=Math.min(1,on*1.3)*(0.85+0.15*Math.sin(tk*1.9)), g=Math.min(1,on*1.15), h=GD_BLADE_L/GD_ESWORD_GRIP, w=h*im.naturalWidth/im.naturalHeight;
    ctx.save(); ctx.translate(fx,fy); ctx.rotate(Math.PI); ctx.scale(1,g); ctx.globalCompositeOperation='lighter';
    const W1=w*1.25; ctx.globalAlpha=fl; ctx.drawImage(im,-W1/2,-h*GD_ESWORD_GRIP,W1,h); ctx.drawImage(im,-W1/2,-h*GD_ESWORD_GRIP,W1,h);   // 2 lớp cộng sáng → rõ cả trên sàn sáng
    ctx.globalAlpha=0.45*fl*(0.6+0.4*Math.sin(tk*0.7)); ctx.drawImage(im,-W1*0.6,-h*GD_ESWORD_GRIP*1.04,W1*1.2,h*1.04);   // quầng plasma bùng nhẹ
    ctx.restore(); return; }
  ctx.save();   // (dự phòng khi chưa tải ảnh: lưỡi vẽ bằng code)
  if(on>0){ const tk=tick||0, fl=on*(0.88+0.12*Math.sin(tk*1.9)), L=GD_BLADE_L*Math.min(1,on*1.15);
    ctx.globalCompositeOperation='lighter';
    for(const sd of [-1,1]){ ctx.shadowColor='rgba(70,150,255,0.95)'; ctx.shadowBlur=38;
      ctx.fillStyle=`rgba(60,130,255,${0.45*fl})`; _gdProng(fx,fy,sd,L,1.9); ctx.fill();   // quầng plasma
      ctx.shadowBlur=14; ctx.fillStyle=`rgba(130,195,255,${0.85*fl})`; _gdProng(fx,fy,sd,L,1.15); ctx.fill();
      ctx.shadowBlur=0; ctx.fillStyle=`rgba(245,250,255,${fl})`; _gdProng(fx,fy,sd,L*0.97,0.5); ctx.fill(); }   // lõi trắng
    ctx.strokeStyle=`rgba(200,230,255,${0.9*fl})`; ctx.lineWidth=3;   // ⚡ tia điện lách tách dọc lưỡi
    for(let k=0;k<4;k++){ if(_skH(tk*3.1+k)<0.45) continue; const sd=k%2?1:-1, t=0.15+0.7*_skH(tk*1.7+k*9), y=fy+GD_BLADE_Y0+t*L, x=fx+sd*(26+20*Math.sin(t*Math.PI*0.85)-t*16);
      ctx.beginPath(); ctx.moveTo(x,y); for(let m=1;m<=3;m++) ctx.lineTo(x+sd*(10+16*m)*(_skH(tk+k*5+m)), y+(_skH(tk*2+k+m)-0.5)*40); ctx.stroke(); }
    ctx.shadowBlur=0; }
  ctx.restore(); }
// đoạn LƯỠI KIẾM trong toạ độ thế giới lúc này: [gốc x,y, mũi x,y, nửa bề rộng lưỡi]
function _gdBladeSeg(f,g){ const H=_gdH(f), feet=f.y+f.size, P=_gdPose(f,g), M=GD_META.armL, [fx,fy]=GD_FIST_L;
  const W2=(ix,iy)=>{ const p=_gdRot(ix,iy,M.px,M.py,P.armL||0); return _gdMap(f.x,feet,H,g.flip,p[0],p[1]+(P.bob||0)); };
  const a=W2(fx,fy+GD_BLADE_Y0), b=W2(fx,fy+GD_BLADE_Y0+GD_BLADE_L); return [a[0],a[1],b[0],b[1],34*H/GD_IH]; }
function _gdPose(f,g){ const ph=g.walk*0.045, mv=Math.min(1,Math.hypot(f.vx,f.vy)/1.2), P={legL:Math.sin(ph)*0.16*mv, legR:-Math.sin(ph)*0.16*mv, bob:Math.abs(Math.sin(ph))*-14*mv, head:0, armL:-Math.sin(ph)*0.08*mv, armR:Math.sin(ph)*0.08*mv, saber:0};
  if(g.slashT>0){ const t=24-g.slashT; if(t<9){ const u=t/9; P.armL=-Math.PI*0.95*u*u; P.saber=Math.min(1,u*1.6); } else if(t<15){ const u=(t-9)/6; P.armL=-Math.PI*(0.95+0.85*u); P.saber=1; } else { const u=(t-15)/9; P.armL=-Math.PI*(1.8+0.2*u); P.saber=1-u; } }   // vòng qua đầu rồi bổ xuống PHÍA TRƯỚC (ảnh nhìn trái)   /* đi tiếp vòng xuống về chỗ cũ, không vung ngược */
  const rr=_gdArmRPose(f,g); if(rr) P.armR=rr; return P; }
// Gundam đang hoạt động — thay hẳn hình con mèo
function _gdDrawMech(f){ const g=f._gd, H=_gdH(f), feet=f.y+f.size, P=_gdPose(f,g), hitK=g.hitT!=null && tick-g.hitT<6;
  // (bỏ bóng đen dưới chân — anh dặn 11/11: cho cảm giác đứng trên sàn)
  if(g.boom!=null && tick-g.boom<40){ const u=(tick-g.boom)/40; ctx.save(); ctx.globalCompositeOperation='lighter';   // 🌟 kích hoạt: tia sáng toả + vòng sóng
    for(let i=0;i<14;i++){ const a=i/14*Math.PI*2+u; ctx.fillStyle=`rgba(255,240,180,${0.35*(1-u)})`; ctx.beginPath(); ctx.moveTo(f.x,feet-H*0.55); ctx.lineTo(f.x+Math.cos(a-0.06)*H*1.4,feet-H*0.55+Math.sin(a-0.06)*H*1.4); ctx.lineTo(f.x+Math.cos(a+0.06)*H*1.4,feet-H*0.55+Math.sin(a+0.06)*H*1.4); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle=`rgba(255,255,255,${1-u})`; ctx.lineWidth=6*(1-u); ctx.beginPath(); ctx.ellipse(f.x,feet,H*u*1.2,H*u*0.3,0,0,Math.PI*2); ctx.stroke(); ctx.restore(); }
  if(g.model===2){ _gd2DrawBody(f,g,H,feet,hitK); _gdDrawBars(f,g,H,feet); return; }
  if(g.charge>0) _gdDrawCharge(f,g);
  if(hitK){ ctx.save(); ctx.filter='brightness(1.8)'; }
  _gdDrawRig(f.x,feet,H,g.flip,P,null,()=>{ // 👁️ mắt xanh lá loé nhẹ
    const ga=0.55+0.45*Math.sin(tick*0.2); ctx.save(); ctx.translate(0,P.bob); ctx.globalCompositeOperation='lighter'; const gr=ctx.createRadialGradient(318,80,0,318,80,46); gr.addColorStop(0,`rgba(140,255,160,${ga})`); gr.addColorStop(1,'rgba(60,255,120,0)'); ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(318,80,46,0,Math.PI*2); ctx.fill(); ctx.restore(); });
  if(hitK){ ctx.filter='none'; ctx.restore(); }
  // vệt chém plasma xanh: đúng đường MŨI KIẾM đã quét (ghi lại lúc tính dame)
  if(g.slashT>0 && g.tipTr && g.tipTr.length>1){ const fade=Math.min(1,g.slashT/8), T=g.tipTr; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round'; ctx.lineJoin='round';
    const path=()=>{ ctx.beginPath(); ctx.moveTo(T[0][0],T[0][1]); for(let k=1;k<T.length-1;k++){ const mx=(T[k][0]+T[k+1][0])/2, my=(T[k][1]+T[k+1][1])/2; ctx.quadraticCurveTo(T[k][0],T[k][1],mx,my); } ctx.lineTo(T[T.length-1][0],T[T.length-1][1]); };   // nội suy mượt
    for(const [w,c,a] of [[18,'70,140,255',0.22],[7,'150,205,255',0.5],[2.2,'245,250,255',0.75]]){ ctx.strokeStyle=`rgba(${c},${a*fade})`; ctx.lineWidth=w*H/400; path(); ctx.stroke(); }
    ctx.restore(); }
  for(const b of g.beams) _gdDrawBeam(b);
  if(g.aimT>0){ const [mx,my]=_gdMuzzle(f), u=1-g.aimT/14; ctx.save(); ctx.globalCompositeOperation='lighter'; const gm=ctx.createRadialGradient(mx,my,0,mx,my,10+16*u); gm.addColorStop(0,'rgba(220,255,230,0.9)'); gm.addColorStop(1,'rgba(60,255,140,0)'); ctx.fillStyle=gm; ctx.beginPath(); ctx.arc(mx,my,10+16*u,0,Math.PI*2); ctx.fill(); ctx.restore(); }   // nạp sáng ở nòng
  if(g.charge>0) _gdDrawChargeOrb(f,g);
  _gdDrawBars(f,g,H,feet); }
// thanh SHIELD (xanh lơ = máu còn lại của mèo) + thanh MÁU Gundam (500)
// 🛡️ shield (= máu mèo) + ❤️ máu Gundam, có SỐ (anh dặn 11/11)
function _gdDrawBars(f,g,H,feet){ const bw=Math.max(70,H*0.45), bh=9, by=feet-H-26, sh=Math.max(0,Math.round(f.hp-1)), hp=Math.max(0,Math.round(g.armor)); ctx.save();
  const bar=(y,k,col,txt)=>{ ctx.fillStyle='rgba(0,0,0,0.6)'; ctx.fillRect(f.x-bw/2-1,y-1,bw+2,bh+2); ctx.fillStyle=col; ctx.fillRect(f.x-bw/2,y,bw*Math.max(0,Math.min(1,k)),bh);
    ctx.font='bold 7px "Press Start 2P",monospace'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineWidth=2.5; ctx.strokeStyle='#000'; ctx.strokeText(txt,f.x,y+bh/2+0.5); ctx.fillStyle='#fff'; ctx.fillText(txt,f.x,y+bh/2+0.5); };
  bar(by,sh/(g.shield0||1),'#4fc3f7','🛡'+sh); bar(by+bh+3,hp/GD_HP,hp>GD_HP*0.3?'#66bb6a':'#ff7043',''+hp); ctx.restore(); }
// ✨ tia beam: lớp hào quang + lõi trắng, phóng dài ra từ đầu nòng trong 3 khung đầu, loé ở nòng, chớp sáng chỗ trúng · luồng to: dày gấp 2.5, vòng năng lượng chạy dọc tia
function _gdDrawBeam(b){ const u=b.t/b.T, fade=b.big?Math.min(1,(b.T-b.t)/10)*(0.85+0.15*Math.sin(b.t*0.9)):(u<0.2?1:1-(u-0.2)/0.8), grow=Math.min(1,(b.t+1)/3), w0=(b.big?44:17)*(1+0.1*Math.sin(tick*1.3))*(b.big?1:0.7+0.3*fade), L=Math.hypot(b.x1-b.x0,b.y1-b.y0)*grow, ca=Math.cos(b.a), sa=Math.sin(b.a), ex=b.x0+ca*L, ey=b.y0+sa*L;
  ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
  const col=b.big?['80,255,150','150,255,190','235,255,240']:['40,240,140','120,255,180','235,255,240'];
  for(const [w,c,a] of [[w0*2.4,col[0],0.16],[w0*1.4,col[0],0.32],[w0*0.75,col[1],0.75],[w0*0.32,col[2],1]]){ ctx.strokeStyle=`rgba(${c},${a*fade})`; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(b.x0,b.y0); ctx.lineTo(ex,ey); ctx.stroke(); }
  if(b.big){ for(let k=0;k<9;k++){ const d=((tick*14+k*90)%Math.max(1,L)), x=b.x0+ca*d, y=b.y0+sa*d; ctx.strokeStyle=`rgba(200,255,220,${0.55*fade})`; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(x,y,w0*0.18,w0*0.75,b.a,0,Math.PI*2); ctx.stroke(); } }   // vòng năng lượng chạy dọc tia
  const mr=w0*(b.big?2.2:1.9)*fade, gm=ctx.createRadialGradient(b.x0,b.y0,0,b.x0,b.y0,mr); gm.addColorStop(0,`rgba(255,255,255,${fade})`); gm.addColorStop(0.35,`rgba(${col[1]},${0.8*fade})`); gm.addColorStop(1,`rgba(${col[0]},0)`); ctx.fillStyle=gm; ctx.beginPath(); ctx.arc(b.x0,b.y0,mr,0,Math.PI*2); ctx.fill();   // loé ở nòng
  ctx.fillStyle=`rgba(255,255,255,${0.9*fade})`; for(const [dx,dy] of [[ca,sa],[-sa,ca]]){ const l=mr*1.4, t=w0*0.12; ctx.beginPath(); ctx.moveTo(b.x0-dx*l,b.y0-dy*l); ctx.lineTo(b.x0+dy*t,b.y0-dx*t); ctx.lineTo(b.x0+dx*l,b.y0+dy*l); ctx.lineTo(b.x0-dy*t,b.y0+dx*t); ctx.closePath(); ctx.fill(); }   // sao 4 cánh
  const ht=b.t-(b.hitT||0); for(const [hx,hy] of (b.hits||[])){ if(ht>10) continue; const r=w0*(1.6+ht*0.25), hg=ctx.createRadialGradient(hx,hy,0,hx,hy,r); hg.addColorStop(0,`rgba(255,255,255,${1-ht/10})`); hg.addColorStop(1,`rgba(${col[0]},0)`); ctx.fillStyle=hg; ctx.beginPath(); ctx.arc(hx,hy,r,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle=`rgba(${col[2]},${1-ht/10})`; ctx.lineWidth=2; for(let k=0;k<8;k++){ const aa=b.a+Math.PI+(_skH(k*3.1+hx)-0.5)*2.4, l=r*(0.8+_skH(k*7.7+hy)*0.9); ctx.beginPath(); ctx.moveTo(hx,hy); ctx.lineTo(hx+Math.cos(aa)*l,hy+Math.sin(aa)*l); ctx.stroke(); } }   // tia lửa chỗ trúng
  ctx.restore(); }
// ⚡ đang tích 2s: hào quang xanh quanh thân + tia lửa xoắn hút về nòng
function _gdDrawCharge(f,g){ const u=1-g.charge/GD_CHARGE_T, H=_gdH(f), feet=f.y+f.size; ctx.save(); ctx.globalCompositeOperation='lighter';
  const gr=ctx.createRadialGradient(f.x,feet-H*0.5,H*0.1,f.x,feet-H*0.5,H*0.75); gr.addColorStop(0,`rgba(80,255,160,${0.12+0.18*u})`); gr.addColorStop(1,'rgba(40,200,120,0)'); ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(f.x,feet-H*0.5,H*0.75,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle=`rgba(120,255,180,${0.25+0.4*u})`; ctx.lineWidth=2.5; ctx.beginPath(); ctx.ellipse(f.x,feet,H*(0.3+0.12*Math.sin(tick*0.3)),H*0.07,0,0,Math.PI*2); ctx.stroke(); ctx.restore(); }
function _gdDrawChargeOrb(f,g){ const u=1-g.charge/GD_CHARGE_T, [mx,my]=_gdMuzzle(f), r=6+30*u*u+3*Math.sin(tick*0.9); ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let k=0;k<12;k++){ const ph=((tick*0.035+k/12)%1), a=k*2.4+tick*0.12, d=r*(1+3.2*(1-ph)); ctx.fillStyle=`rgba(170,255,200,${0.9*ph})`; ctx.beginPath(); ctx.arc(mx+Math.cos(a)*d,my+Math.sin(a)*d,1.5+2*ph,0,Math.PI*2); ctx.fill(); }   // hạt năng lượng xoắn hút vào
  const gm=ctx.createRadialGradient(mx,my,0,mx,my,r*2.6); gm.addColorStop(0,'rgba(255,255,255,1)'); gm.addColorStop(0.3,'rgba(150,255,190,0.85)'); gm.addColorStop(1,'rgba(40,230,130,0)'); ctx.fillStyle=gm; ctx.beginPath(); ctx.arc(mx,my,r*2.6,0,Math.PI*2); ctx.fill();
  if(window.VfxGL && VfxGL.boltSet && u>0.3 && (tick>>1)%3===0){ const a=_skH(tick)*Math.PI*2; VfxGL.boltSet(ctx,mx,my,a,r*2.4,1.6,tick,{core:'#ffffff',rim:'#5dffa0',glow:'rgba(80,255,150,0.3)'}); }   // sét lách tách quanh cầu
  ctx.strokeStyle=`rgba(200,255,220,${0.4+0.5*u})`; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(mx,my,r*1.9+4*Math.sin(tick*0.5),0,Math.PI*2); ctx.stroke(); ctx.restore(); }
// ⚔️ MẪU 2: Gundam đỏ — ảnh nguyên con (quay TRÁI), đổi ảnh giương kiếm / chém nếu có, nghiêng người theo nhát chém
function _gd2Img(g){ const t=g.swW+g.swS-g.sw, ok=im=>im && im.complete && im.naturalWidth; if(g.sw>0){ const im=t<g.swW?GD2_IMG.wind:GD2_IMG.slash; if(ok(im)) return im; } return ok(GD2_IMG.idle)?GD2_IMG.idle:null; }
function _gd2DrawBody(f,g,H,feet,hitK){ const im=_gd2Img(g); if(!im) return; const face=g.flip?1:-1, WD=g.swW||GD2_WIND, SW=g.swS||GD2_SWING, t=WD+SW-g.sw, mv=Math.min(1,Math.hypot(f.vx,f.vy)/1.2), ph=g.walk*0.045;
  let rot=0, dx=0; const custom=g.sw>0 && im!==GD2_IMG.idle;
  if(g.sw>0 && !custom){ if(t<WD){ const u=t/WD; rot=-0.1*u*face; dx=-H*0.04*u*face; } else { const u=(t-WD)/SW; rot=(0.14-0.14*u)*face; dx=H*0.06*(1-u)*face; } }   // chưa có ảnh tư thế: ngả ra sau rồi lao tới
  const M=im===GD2_IMG.wind?GD2_META.wind:im===GD2_IMG.slash?GD2_META.slash:GD2_META.idle, h=H*M.mul, w=h*im.naturalWidth/im.naturalHeight, bob=-Math.abs(Math.sin(ph))*H*0.015*mv;
  const draw=(alpha,ox)=>{ ctx.save(); ctx.globalAlpha*=alpha; ctx.translate(f.x+dx+ox,feet+bob); ctx.rotate(rot); ctx.scale(g.flip?-1:1,1); ctx.drawImage(im,-w*M.ax,-h,w,h); ctx.restore(); };
  if(g.sw>0 && t>=WD && t<WD+6){ draw(0.25,-face*H*0.08); draw(0.4,-face*H*0.04); }   // vệt nhoè lúc vung
  if(hitK){ ctx.save(); ctx.filter='brightness(1.8)'; } draw(1,0); if(hitK){ ctx.filter='none'; ctx.restore(); }
  if(g.sw>0 && t>=WD-2 && t<WD+8){ const u=(t-WD+2)/10, cy=feet-H*0.55, R=H*0.62; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';   // vệt chém đỏ trước mặt
    const a0=face>0?-1.6:Math.PI+1.6, a1=face>0?1.1:Math.PI-1.1, aa=a0+(a1-a0)*Math.min(1,u*1.4);
    for(const [lw,c] of [[16,'rgba(255,40,60,0.35)'],[7,'rgba(255,120,120,0.85)'],[2.5,'rgba(255,245,245,1)']]){ ctx.strokeStyle=c; ctx.lineWidth=lw*(1-u*0.6); ctx.beginPath(); ctx.arc(f.x,cy,R,Math.min(a0,aa),Math.max(a0,aa)); ctx.stroke(); }
    ctx.restore(); } }
// mẫu 2: vẽ 1 dải ngang của ảnh Gundam đỏ (lo..hi = phần chiều cao tính từ CHÂN), scan=true: vạch quét sáng ở mép trên
function _gd2DrawBand(x,feet,H,lo,hi,al,scan){ const im=GD2_IMG.idle; if(!(im && im.naturalWidth)) return; const w=H*im.naturalWidth/im.naturalHeight;
  ctx.save(); ctx.globalAlpha*=al; ctx.beginPath(); ctx.rect(x-w,feet-H*hi,w*2,H*(hi-lo)+1); ctx.clip(); ctx.drawImage(im,x-w*GD2_META.idle.ax,feet-H,w,H); ctx.restore();
  if(scan){ const y=feet-H*hi; ctx.save(); ctx.globalCompositeOperation='lighter'; const g=ctx.createLinearGradient(0,y-6,0,y+6); g.addColorStop(0,'rgba(255,90,90,0)'); g.addColorStop(0.5,`rgba(255,200,180,${0.55+0.3*Math.sin(tick*0.3)})`); g.addColorStop(1,'rgba(255,90,90,0)'); ctx.fillStyle=g; ctx.fillRect(x-w*0.5,y-6,w,12); ctx.restore(); } }
