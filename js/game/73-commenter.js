
// ===================== ⭐ COMMENTER BATTLE — đồ dùng chung cho đợt commenter 25/11 (#2–#6) =====================
//  · fanFx: hiệu ứng / đạn bay ở TOẠ ĐỘ THẾ GIỚI ({t,T?,upd(q)→false = xong, draw(q), holdTeam?}), chạy + vẽ trong _fanWorld() (gọi trong loop)
//  · quân con có máu (bản sao Roxzag, gubby, meme được gọi ra giúp) đi CHUNG mảng mspClones với ai:'touch' → đủ nối sẵn
//    (nhận đòn, va chạm, reset, hp bar); KHÔNG tính là "phe còn sống" như bản sao Magicspeller (_teamDown chỉ đếm bản sao không có ai)
let fanFx=[];
const _fanTps=()=>60*GAME_SPEED*TIME_SCALE;
function _fanFoesOf(f){ const out=[];
  for(const arr of _hpSummonArrays()) for(const u of arr) if(u && !u.dead && u.team!==f.team && !(u.hp<=0)) out.push(u);
  for(const o of fighters) if(o!==f && !o.dead && o.team!==f.team) out.push(o);
  return out; }
function _fanNearest(f,x,y){ let b=null, bd=1e9; for(const u of _fanFoesOf(f)){ const d=Math.hypot(u.x-x,u.y-y); if(d<bd){ bd=d; b=u; } } return b; }
function _fanRayWall(x,y,a){ const c=Math.cos(a), s=Math.sin(a), ts=[]; if(c>1e-6) ts.push((W-x)/c); if(c<-1e-6) ts.push(-x/c); if(s>1e-6) ts.push((H-y)/s); if(s<-1e-6) ts.push(-y/s); return Math.max(0,Math.min(...ts)); }
function _fanMinion(f, o){
  const a=Math.random()*Math.PI*2, sz=o.size||f.size*0.55, r=f.size+sz+6;
  const m={ team:f.team, owner:f, ai:'touch', kind:o.kind, x:Math.max(sz,Math.min(W-sz,f.x+Math.cos(a)*r)), y:Math.max(sz,Math.min(H-sz,f.y+Math.sin(a)*r)),
    hp:o.hp, maxHp:o.hp, size:sz, vx:Math.cos(a)*3, vy:Math.sin(a)*3, _lastAngle:a, flash:0, dead:false,
    dmg:o.dmg, hitCD:o.hitCD, _hitCD:20, img:o.img||null, evil:!!o.evil, spd:o.spd||1, onDeath:o.onDeath||null,
    takeDamage(dmg,attacker,isHuh,isBurn,dotIcon,hitFx){ _summonTakeDamage(this, dmg, attacker, isHuh, isBurn, dotIcon, hitFx); } };
  mspClones.push(m); return m; }
function _fanMinionAI(mc, e){   // quân con: đi lang thang như meme (vòng mspClones lo), ĐỤNG địch là gây dame theo nhịp riêng
  mc._hitCD=Math.max(0,(mc._hitCD||0)-1);
  if(!e || mc.stun>0 || mc._hitCD>0) return;
  if(Math.hypot(e.x-mc.x,e.y-mc.y) < mc.size+(e.size||20)+MELEE_REACH){
    e.takeDamage(mc.dmg, mc.owner||null); mc._hitCD=mc.hitCD;
    _hitParticles(e.x,e.y,mc.evil?'#ff1744':'#ffffff',5,false,true); playSample('hit_light',0.18); } }
function _fanWorld(){
  if(!fanCtx && !fanFx.length) return;
  const run=battleFreezeTimer<=0;
  for(let i=fanFx.length-1;i>=0;i--){ const q=fanFx[i];
    if(run){ q.t++; if((q.upd && q.upd(q)===false) || (q.T && q.t>=q.T)){ fanFx.splice(i,1); continue; } }
    ctx.save(); try{ q.draw(q); } catch(e){} finally{ ctx.restore(); } } }

// ===== 🖼️ đồ vật của commenter (GPT vẽ phông xanh → tách nền), mọi chuyển động + hiệu ứng là code =====
const _FAN_IMGS={};
function _fanImg(n){ let im=_FAN_IMGS[n]; if(!im){ im=_FAN_IMGS[n]=new Image(); im.src='assets/img/fan/'+n+'.webp'; } return im; }
const _fh=(i,s)=>{ const v=Math.sin(i*127.1+s*311.7)*43758.5453; return v-Math.floor(v); };   // số "ngẫu nhiên" cố định cho hiệu ứng (không đụng Math.random của trận)
const _eo=u=>1-Math.pow(1-Math.max(0,Math.min(1,u)),3);

// ===== 👊 #2 RoxzagVax — tay KHỐI VUÔNG kiểu Roblox (theo ảnh đại diện) =====
const RV_COL=['#1b1b20','#d8202a','#c9c9cc','#2c2c34','#f1d3a8'];
function _rvBlock(x,y,s,r,c,al){ ctx.save(); ctx.globalAlpha=Math.max(0,Math.min(1,al)); ctx.translate(x,y); ctx.rotate(r);   // 1 khối gạch: mặt · cạnh trên sáng · cạnh dưới tối · viền mực
  ctx.fillStyle=c; ctx.fillRect(-s/2,-s/2,s,s); ctx.fillStyle='rgba(255,255,255,0.28)'; ctx.fillRect(-s/2,-s/2,s,s*0.22); ctx.fillStyle='rgba(0,0,0,0.28)'; ctx.fillRect(-s/2,s*0.3,s,s*0.2);
  ctx.strokeStyle='rgba(10,10,14,0.85)'; ctx.lineWidth=Math.max(0.8,s*0.09); ctx.strokeRect(-s/2,-s/2,s,s); ctx.restore(); }
function _rvBurst(x,y,n,r,a,red){ const sd=tick%977;   // gạch văng ra (a = hướng đòn; không có a = văng đều)
  fanFx.push({t:0,T:24,draw(q){ const u=q.t/q.T, e=_eo(u);
    for(let i=0;i<n;i++){ const b=a==null?i/n*Math.PI*2+_fh(i,sd)*0.6:a+(_fh(i,sd)-0.5)*1.9, d=r*(0.25+(0.5+_fh(i,sd+3)*0.75)*e);
      _rvBlock(x+Math.cos(b)*d, y+Math.sin(b)*d+r*0.35*u*u, r*(0.13+0.1*_fh(i,sd+7))*(1-u*0.45), _fh(i,sd+9)*6+u*5*(i%2?1:-1), red&&i%2?'#ff2b3d':RV_COL[i%RV_COL.length], u<0.65?1:1-(u-0.65)/0.35); } }}); }
function _rvBuild(m){ const sd=tick%977; m._born=tick;   // 🧱 bản sao được XẾP từ gạch bay tới
  fanFx.push({t:0,T:20,draw(q){ const u=q.t/q.T, k=_eo(u), R=m.size; for(let i=0;i<14;i++){ const b=i/14*Math.PI*2+_fh(i,sd), d=R*(2.5*(1-k)+0.55*_fh(i,sd+2));
      _rvBlock(m.x+Math.cos(b)*d, m.y+Math.sin(b)*d, R*0.36, (1-k)*4*(i%2?1:-1), RV_COL[i%RV_COL.length], u<0.7?Math.min(1,u*5):1-(u-0.7)/0.3); } }}); }
let _rvOofT=-99;
function _rvFall(m){   // 💀 chết kiểu Roblox: thân rã thành từng mảng vuông rơi xuống + "oof"
  const img=avatarImgs[m.owner.slotIdx], R=m.size, x=m.x, y=m.y, sd=tick%977;
  if(tick-_rvOofT>10){ _rvOofT=tick; playSample('rv_oof',0.55); }
  if(!img || !img.naturalWidth) return; const S=Math.min(img.naturalWidth,img.naturalHeight)/3, c=R*0.56;
  fanFx.push({t:0,T:38,draw(q){ const t=q.t, u=t/q.T; ctx.globalAlpha=u<0.6?1:Math.max(0,1-(u-0.6)/0.4);
    for(let i=0;i<9;i++){ const gx=i%3-1, gy=(i/3|0)-1; ctx.save();
      ctx.translate(x+gx*c+(gx*1.5+_fh(i,sd)-0.5)*t*0.9, y+gy*c+(gy*0.6-2.4-_fh(i,sd+4))*t+0.17*t*t); ctx.rotate((_fh(i,sd+6)-0.5)*0.22*t);
      ctx.drawImage(img,(gx+1)*S,(gy+1)*S,S,S,-c/2,-c/2,c,c); ctx.strokeStyle='rgba(10,10,14,0.9)'; ctx.lineWidth=1.6; ctx.strokeRect(-c/2,-c/2,c,c); ctx.restore(); } }}); }
function _rvArm(x,y,a,len,h,red){   // tay khối: nắm đấm + cổ tay GIỮ NGUYÊN dáng, chỉ ống tay dài ra
  const im=_fanImg('rv_arm'); if(!im.complete || !im.naturalWidth) return; const w=im.naturalWidth, H0=im.naturalHeight, c=Math.round(w*0.675), fw=(w-c)*h/H0, sl=Math.max(h*0.25,len-fw);
  ctx.save(); ctx.translate(x,y); ctx.rotate(a); if(Math.cos(a)<0) ctx.scale(1,-1);
  ctx.drawImage(im,0,0,c,H0,0,-h/2,sl+0.6,h); ctx.drawImage(im,c,0,w-c,H0,sl,-h/2,fw,h);
  if(red){ ctx.globalCompositeOperation='multiply'; ctx.globalAlpha*=0.75; ctx.fillStyle='#ff4a55'; ctx.fillRect(sl+fw*0.2,-h*0.46,fw*0.77,h*0.92); }
  ctx.restore(); }
function _rvPunch(f,t){ const big=f._rvLB;
  fanFx.push({ t:0, T:25, o:f, tg:t, tx:t.x, ty:t.y, ts:t.size||20, sd:tick%977,
    upd(q){ const o=q.o, g=q.tg; if(!o || o.dead) return false;
      if(g && !g.dead && !(g.hp<=0)){ q.tx=g.x; q.ty=g.y; } else q.gone=q.t<9;
      const a=Math.atan2(q.ty-o.y,q.tx-o.x), k=q.t<=5?-1.3:q.t<=9?4.2:0; if(k){ o.x=Math.max(o.size,Math.min(W-o.size,o.x+Math.cos(a)*k)); o.y=Math.max(o.size,Math.min(H-o.size,o.y+Math.sin(a)*k)); }   // thân ngả ra sau rồi dồn tới
      o._fsSpin=(q.t<=5?-0.14*q.t/5:q.t<=9?0.22:0.22*(1-(q.t-9)/16))*(Math.cos(a)<0?-1:1);
      if(q.t===9 && !q.gone){ g.takeDamage(big?140:70, o); playSample('se_punch_heavy',0.5,0.45); addShake(big?7:4,8); _rvBurst(q.tx-Math.cos(a)*q.ts*0.7,q.ty-Math.sin(a)*q.ts*0.7,big?13:8,q.ts*(big?1.7:1.3),a,big); }
      if(q.t>=q.T-1) o._fsSpin=0;
      return true; },
    draw(q){ const o=q.o, R=o.size, a=Math.atan2(q.ty-o.y,q.tx-o.x), h=R*(big?0.66:0.54), reach=Math.max(R*1.3,Math.hypot(q.tx-o.x,q.ty-o.y)-q.ts*0.55)-R*0.3, rest=R*0.95, t=q.t;
      const len=t<=5?rest-(rest*0.22)*(t/5):t<=9?rest*0.78+(reach-rest*0.78)*_eo((t-5)/4):t<=12?reach:reach+(R*0.5-reach)*_eo((t-12)/12);
      const c=Math.cos(a), s=Math.sin(a), x0=o.x+c*R*0.3, y0=o.y+s*R*0.3;
      ctx.beginPath(); ctx.rect(-200,-200,W+400,H+400); ctx.arc(o.x,o.y,R*1.03,0,Math.PI*2); ctx.clip('evenodd');   // tay thò ra TỪ SAU quả bóng, không nổi trên mặt
      if(t>5 && t<14){ const al=(t<=9?1:1-(t-9)/5);   // vệt tốc độ: 3 dải nhọn dần về phía sau nắm đấm
        for(let i=-1;i<=1;i++){ const L=len*(i?0.62:0.85), oy=i*h*0.46, w0=h*(i?0.12:0.2), ex=x0+c*(len-h*0.4)-s*oy, ey=y0+s*(len-h*0.4)+c*oy;
          ctx.fillStyle=big?`rgba(255,70,80,${0.75*al})`:`rgba(255,255,255,${0.7*al})`; ctx.beginPath(); ctx.moveTo(ex-s*w0,ey+c*w0); ctx.lineTo(ex-c*L,ey-s*L); ctx.lineTo(ex+s*w0,ey-c*w0); ctx.closePath(); ctx.fill(); } }
      _rvArm(x0,y0,a,len,h,big); } }); }

// ===== 🗡️ #3 InaudibleDisc — thanh kiếm ĐEN đúng dáng ảnh đại diện (viền sáng mảnh để nổi trên mọi mặt sàn) =====
let _idSwCv=null;
function _idBlade(){ if(_idSwCv) return _idSwCv; const im=_fanImg('id_sword'); if(!im.complete || !im.naturalWidth) return null;
  const p=12, c=document.createElement('canvas'); c.width=im.naturalWidth+p*2; c.height=im.naturalHeight+p*2; const g=c.getContext('2d');
  for(let i=0;i<24;i++){ const a=i/24*Math.PI*2; g.drawImage(im,p+Math.cos(a)*7,p+Math.sin(a)*7); }
  g.globalCompositeOperation='source-in'; g.fillStyle='#ff5a62'; g.fillRect(0,0,c.width,c.height); g.globalCompositeOperation='source-over'; g.drawImage(im,p,p); return (_idSwCv=c); }
const ID_GRIP=0.15, _idLen=f=>f.size*1.85;
function _idSword(x,y,a,L,grip){ const b=_idBlade(); if(!b) return; const h=L*b.height/b.width; ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.drawImage(b,-L*grip,-h/2,L,h); ctx.restore(); }   // grip = điểm đặt trên thân kiếm (0 = đuôi chuôi, 1 = mũi)
// dải chém: lưỡi liềm DÀY ở mũi kiếm, nhọn dần về đuôi
function _idCrescent(x,y,a,d,span,r1,th,al){ const N=22, lay=[[1,'rgba(120,0,12,',0.72],[0.62,'rgba(255,38,56,',0.88],[0.2,'rgba(255,236,232,',0.95]];
  for(const [k,c,o] of lay){ ctx.fillStyle=c+(o*al)+')'; ctx.beginPath();
    for(let i=0;i<=N;i++){ const u=i/N, b=a-d*span*u; ctx.lineTo(x+Math.cos(b)*r1,y+Math.sin(b)*r1); }
    for(let i=N;i>=0;i--){ const u=i/N, b=a-d*span*u, r=r1-th*k*Math.pow(1-u,0.8); ctx.lineTo(x+Math.cos(b)*r,y+Math.sin(b)*r); }
    ctx.closePath(); ctx.fill(); } }
function _idHold(f){ if(f._idFx && fanFx.includes(f._idFx)) return;   // 1 hiệu ứng sống suốt trận: kiếm cầm tay (nghỉ / vung / gồng ném)
  fanFx.push(f._idFx={ t:0, o:f, upd(q){ const o=q.o; if(o.dead || !fighters.includes(o)) return false; const w=o._idSw; if(w){ w.t++;
        if(w.t>=3 && w.t<=7){ o.x=Math.max(o.size,Math.min(W-o.size,o.x+Math.cos(w.a)*1.8)); o.y=Math.max(o.size,Math.min(H-o.size,o.y+Math.sin(w.a)*1.8)); }   // thân chồm theo nhát chém
        if(w.t>=19) o._idSw=null; } return true; },
    draw(q){ const o=q.o, R=o.size, L=_idLen(o), w=o._idSw; if(o._idMode==='fly') return;
      const n=_fanNearest(o,o.x,o.y), aim=n?Math.atan2(n.y-o.y,n.x-o.x):0, sd=Math.cos(aim)>=0?1:-1;
      q.sd=(q.sd==null?sd:q.sd+(sd-q.sd)*0.18);
      if(o._idMode==='charge'){ const u=Math.min(1,1-o._idT/(0.5*_fanTps())), e=_eo(u), j=u>0.6?Math.sin(q.t*2.6)*1.4:0, c=Math.cos(aim), s=Math.sin(aim), up=c>=0?1:-1, hx=o.x-c*R*(0.1+0.8*e)-s*(j+up*R*1.2), hy=o.y-s*R*(0.1+0.8*e)+c*(j+up*R*1.2);   // kéo kiếm ra sau, mũi chĩa thẳng địch
        for(let i=0;i<7;i++){ const p=(q.t*0.06+i/7)%1, oy=(_fh(i,2)-0.5)*R*1.5*(1-p), ox=L*(0.95-0.75*p), x=hx+c*ox-s*oy, y=hy+s*ox+c*oy, l=R*0.32*(1-p), ww=R*0.035;   // tia đỏ hút vào lưỡi
          ctx.fillStyle=`rgba(255,45,62,${0.85*e*Math.sin(p*Math.PI)})`; ctx.beginPath(); ctx.moveTo(x-s*ww,y+c*ww); ctx.lineTo(x+c*l,y+s*l); ctx.lineTo(x+s*ww,y-c*ww); ctx.closePath(); ctx.fill(); }
        _idSword(hx,hy,aim,L*(1+0.08*e),ID_GRIP); return; }
      if(w){ const u=w.t/19, a0=w.a-w.d*1.75, a1=w.a+w.d*1.25, k=w.t<3?-0.12*w.t/3:_eo((w.t-3)/7)*1.0, a=a0+(a1-a0)*k, hx=o.x+Math.cos(a)*R*0.72, hy=o.y+Math.sin(a)*R*0.72;
        if(w.t>=3) _idCrescent(o.x,o.y,a,w.d,Math.max(0.05,(a1-a0)*w.d*k*(u<0.55?1:1-(u-0.55)*1.3)),R*0.72+L*(1-ID_GRIP)*0.97,L*0.5,u<0.45?1:Math.max(0,1-(u-0.45)/0.5));
        _idSword(hx,hy,a,L,ID_GRIP); return; }
      _idSword(o.x+q.sd*R*0.9, o.y+R*0.3+Math.sin(q.t*0.12)*1.5, -Math.PI/2+q.sd*0.6+Math.sin(q.t*0.12)*0.04, L, ID_GRIP); } }); }
// 🩸 "ignoring immortality / resist": trừ thẳng 15% máu tối đa — bị đỡ / giảm thì trừ nốt phần thiếu, đòn chết thì xuyên mọi kiểu cứu mạng
function _idPierce(u,d,o){ const h0=u.hp; if(!fighters.includes(u)){ u.takeDamage(d,o); return; }
  if(h0-d<=0){ floatTexts.push({x:u.x,y:u.y-(u.size||20)*0.4,text:''+d,color:'#ffd23f',life:60,isDmg:true,huge:d>=150}); _susEject(u,o); return; }
  _idTrueDmg=d; try{ u.takeDamage(d,o,false,false,'',null,false,true); } finally{ _idTrueDmg=0; }
  if(!u.dead && u.hp>h0-d && u.hp<=h0){ if(u.hp===h0) floatTexts.push({x:u.x,y:u.y-(u.size||20)*0.4,text:''+d,color:'#ffd23f',life:60,isDmg:true,huge:d>=150}); u.hp=h0-d; } }
// kiếm ném: lao tới → cắm tường 0.5s → xoay khoá mục tiêu 0.7s → lao tiếp → chạm tường lần 2 thì GÃY (x,y = GIỮA thân kiếm)
function _idThrow(f,t){ const L=_idLen(f), a=Math.atan2(t.y-f.y,t.x-f.x); f._idMode='fly'; playSample('wg_blade_throw',0.55); addShake(3,5);
  fanFx.push({ t:0, o:f, L, a, x:f.x+Math.cos(a)*L*0.2, y:f.y+Math.sin(a)*L*0.2, st:'fly', walls:0, n:0, hit:new Set(), tr:0,
    upd(q){ const o=q.o; if(!o || o.dead || !fighters.includes(o)) return false; q.n++; const hl=q.L/2;
      if(q.st==='stick'){
        if(q.n>=30){ const n=_fanNearest(o,q.x,q.y); q.tg=n; const m=hl+10; q.x+=(Math.max(m,Math.min(W-m,q.x))-q.x)*0.12; q.y+=(Math.max(m,Math.min(H-m,q.y))-q.y)*0.12;   // rút khỏi tường rồi xoay ngắm
          if(n){ let d=Math.atan2(n.y-q.y,n.x-q.x)-q.a; while(d>Math.PI) d-=Math.PI*2; while(d<-Math.PI) d+=Math.PI*2; q.a+=d*0.17; } }
        if(q.n>=72){ q.st='fly'; q.n=0; q.tr=0; q.tg=null; q.hit.clear(); playSample('wg_blade_throw',0.45); } return true; }
      const c=Math.cos(q.a), s=Math.sin(q.a); q.x+=c*20; q.y+=s*20; q.tr=Math.min(1,q.tr+0.15);
      for(const u of _fanFoesOf(o)){ if(q.hit.has(u)) continue; const k=Math.max(-hl*0.4,Math.min(hl,(u.x-q.x)*c+(u.y-q.y)*s)), dx=u.x-q.x-c*k, dy=u.y-q.y-s*k;   // chạm bất kỳ đoạn nào của lưỡi
        if(Math.hypot(dx,dy)<(u.size||20)*0.85+8){ q.hit.add(u); _idPierce(u,Math.round(0.15*(u.maxHp||1000)),o); playSample('se_slash',0.5,0.4); addShake(5,7); _idCut(u.x,u.y,q.a,(u.size||20)*2.3); } }
      const tx=q.x+c*hl, ty=q.y+s*hl; if(tx<0||tx>W||ty<0||ty>H){ q.walls++; const b=Math.max(tx<0?-tx/Math.abs(c||1):0,tx>W?(tx-W)/Math.abs(c||1):0,ty<0?-ty/Math.abs(s||1):0,ty>H?(ty-H)/Math.abs(s||1):0); q.x-=c*Math.min(b,20); q.y-=s*Math.min(b,20);
        playSample('bk_clang',0.35,0.35); addShake(3,5);
        if(q.walls>=2){ _idBreak(q); o._idMode='melee'; o._idThrowCD=Math.round(7*_fanTps()); return false; }
        q.st='stick'; q.n=0; }
      return true; },
    draw(q){ const c=Math.cos(q.a), s=Math.sin(q.a), hl=q.L/2; let a=q.a;
      if(q.st==='fly'){ const T=q.L*2.1*q.tr, w=q.L*0.1, bx=q.x-c*hl*0.5, by=q.y-s*hl*0.5;   // vệt lao: 2 lớp nhọn dần
        for(const [k,col] of [[1,'rgba(150,0,16,0.55)'],[0.45,'rgba(255,70,80,0.8)']]){ ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(bx-s*w*k+c*hl*1.2,by+c*w*k+s*hl*1.2); ctx.lineTo(bx-c*T*(0.5+k*0.5),by-s*T*(0.5+k*0.5)); ctx.lineTo(bx+s*w*k+c*hl*1.2,by-c*w*k+s*hl*1.2); ctx.closePath(); ctx.fill(); } }
      else if(q.n<26) a+=Math.sin(q.n*1.5)*0.09*Math.exp(-q.n*0.13);   // cắm phập: rung rồi tắt
      else if(q.tg){ const u=Math.min(1,(q.n-30)/42), d=Math.max(0,Math.hypot(q.tg.x-q.x,q.tg.y-q.y)-(q.tg.size||20)), w=1+2.6*u;   // 🎯 tia khoá mục tiêu: rõ dần
        ctx.fillStyle=`rgba(255,40,58,${0.15+0.6*u})`; ctx.beginPath(); ctx.moveTo(q.x+c*hl-s*w,q.y+s*hl+c*w); ctx.lineTo(q.x+c*d,q.y+s*d); ctx.lineTo(q.x+c*hl+s*w,q.y+s*hl-c*w); ctx.closePath(); ctx.fill(); }
      _idSword(q.x,q.y,a,q.L,0.5); } }); }
function _idCut(x,y,a,L){ fanFx.push({t:0,T:13,draw(q){ const u=q.t/q.T, l=L*(0.6+0.4*_eo(u*2)), w=L*0.075*(1-u), c=Math.cos(a), s=Math.sin(a);   // vết cắt xuyên thân: thoi nhọn 2 đầu
    for(const [k,col] of [[1.7,'rgba(160,0,18,'],[1,'rgba(255,60,74,'],[0.4,'rgba(255,245,242,']]){ ctx.fillStyle=col+(1-u*u)+')'; ctx.beginPath(); ctx.moveTo(x-c*l*0.5,y-s*l*0.5); ctx.lineTo(x-s*w*k,y+c*w*k); ctx.lineTo(x+c*l*0.5,y+s*l*0.5); ctx.lineTo(x+s*w*k,y-c*w*k); ctx.closePath(); ctx.fill(); } }}); }
function _idBreak(q){ const b=_idBlade(); if(!b) return; const {x,y,a,L}=q, n=6, h=L*b.height/b.width, sd=tick%977, sw=b.width/n;   // 💔 gãy thành 6 khúc từ chính ảnh kiếm
  fanFx.push({t:0,T:34,draw(p){ const t=p.t, u=t/p.T; ctx.globalAlpha=u<0.55?1:Math.max(0,1-(u-0.55)/0.45);
    for(let i=0;i<n;i++){ const o=(i+0.5)/n*L-L/2, v=(1.4+_fh(i,sd)*2.4)*(1-u*0.4); ctx.save(); ctx.translate(x+Math.cos(a)*o-Math.cos(a+(_fh(i,sd+2)-0.5)*2.4)*v*t, y+Math.sin(a)*o-Math.sin(a+(_fh(i,sd+2)-0.5)*2.4)*v*t+0.05*t*t);
      ctx.rotate(a+(_fh(i,sd+5)-0.5)*0.34*t); ctx.drawImage(b,i*sw,0,sw,b.height,-L/n/2,-h/2,L/n,h); ctx.restore(); } }}); }
function _idJab(f,u,a){ const x=u.x-Math.cos(a)*(u.size||20)*0.8, y=u.y-Math.sin(a)*(u.size||20)*0.8, R=f.size;   // 👊 tay không: thọc thẳng, địch văng xa
  fanFx.push({t:0,T:14,upd(q){ if(q.t<=4 && !f.dead){ f.x=Math.max(R,Math.min(W-R,f.x+Math.cos(a)*3.4)); f.y=Math.max(R,Math.min(H-R,f.y+Math.sin(a)*3.4)); } return true; },
    draw(q){ const v=q.t/q.T; for(let i=-2;i<=2;i++){ const b=a+i*0.34, r0=R*(0.1+0.9*_eo(v*1.5)), l=R*(i?0.55:0.95)*(1-v), w=R*0.085*(1-v), c=Math.cos(b), s=Math.sin(b), px=x+c*r0, py=y+s*r0;
      ctx.fillStyle=i%2?'rgba(255,60,74,0.9)':'rgba(255,250,248,0.95)'; ctx.beginPath(); ctx.moveTo(px-s*w,py+c*w); ctx.lineTo(px+c*l,py+s*l); ctx.lineTo(px+s*w,py-c*w); ctx.lineTo(px-c*l*0.3,py-s*l*0.3); ctx.closePath(); ctx.fill(); } }}); }

const FAN_SKILLS = {
  // ————————————————————————————————————————————————————————————————
  // @Train_Kidd — "constantly spinning and dealing 5 damage per hit
  //                (and healing 1 health for itself per hit)"
  // ————————————————————————————————————————————————————————————————
  trainkidd: {
    part: 1,
    name: 'Train_Kidd',
    avatar: null,               // 👈 CHỜ ẢNH: lưu ảnh đại diện vào thư mục game rồi báo tôi, tôi nhúng vào đây
    // Máu/tốc xuất phát như mọi meme; sức mạnh dồn hết vào đòn quay.
    // 50 dame × 5 nhát/giây = 250 dame/giây lên MỖI mục tiêu đang chạm.
    hp: 1000, size: 48, speed: 5,
    desc: 'Never stops spinning. Everyone it touches takes 50, gives it 1 HP back, and speeds it up 2% — the more it hits, the faster it goes.',
    init(f){ f._tkHit={}; },
    tick(f, e, dist, cham){
      // 🌀 quay không ngừng — góc quay dùng cho phần vẽ quả bóng
      f._fsSpin = (f._fsSpin||0) + 0.34;     // nhịp quay khớp với nhịp đánh
      // đếm lùi hồi chiêu RIÊNG cho từng nạn nhân, để 1 con không ăn 2 lần trong cùng nhịp
      for(const k in f._tkHit){ if(f._tkHit[k]>0) f._tkHit[k]--; }
      // chạm ai cũng ăn: cả meme lẫn quân triệu hồi có máu
      const _an=(u)=>{
        if(!u || u.dead || u.team===f.team || (u.hp!==undefined && u.hp<=0)) return;
        const _id = u.id || ('f'+u.slotIdx);
        if(f._tkHit[_id]>0) return;
        // 📏 dùng ĐÚNG chuẩn melee chung (size + size + MELEE_REACH). Trước đây thiếu MELEE_REACH nên
        //    tầm với ngắn hơn mọi con khác 16.17px — nhìn đã chạm nhau mà không ăn dame.
        if(Math.hypot(u.x-f.x, u.y-f.y) >= f.size+u.size+MELEE_REACH) return;
        f._tkHit[_id]=12;                      // 5 nhát/giây lên cùng 1 mục tiêu
        u.takeDamage(50, f);
        if(f.hp<f.maxHp){ f.hp=Math.min(f.maxHp, f.hp+1); }   // mỗi nhát tự hồi 1 máu (đúng như bình luận)
        // 🏃 CỘNG DỒN: mỗi nhát gây dame lại +2% tốc di chuyển, càng đánh càng nhanh. KHÔNG có trần.
        f.topSpeed *= 1.02;
        f._tkSpdStack = (f._tkSpdStack||0) + 1;
        _hitParticles(u.x, u.y, '#9ccc65', 4, false, true);
      };
      for(const o of fighters) if(o!==f) _an(o);
      for(const arr of _hpSummonArrays()) for(const u of arr) _an(u);
    },
  },

  // ————————————————————————————————————————————————————————————————
  // @李昱霏 (Li Xianfei) — "i have a insanely small hitbox have 500 base health and move
  //                        insanely slow, but i deal 100 damage on impact"
  //  ⚠️ máu chốt lại 1000 theo yêu cầu của m (bỏ số 500 gốc trong comment cho đơn giản)
  // ————————————————————————————————————————————————————————————————
  lixianfei: {
    part: 2, cmt: 'assets/fan-comments/lixianfei.png',
    name: 'Li Xianfei',
    avatar: null,               // 👈 CHỜ ẢNH: lưu ảnh đại diện vào thư mục game rồi báo tôi, tôi nhúng vào đây
    hp: 1000, size: 30, speed: 1,   // size ~ nửa mặc định (48) rồi +25% theo yêu cầu (24→30), speed cực chậm so với mọi meme khác (5)
    desc: 'Tiny hitbox, moves painfully slowly, dodges 25% of incoming hits — but touch it and it hits back for 100.',
    init(f){ f._lxfCD=0; },
    tick(f, e, dist, cham){
      f._lxfCD=Math.max(0,(f._lxfCD||0)-1);
      if(!e || e.dead || !cham || f._lxfCD>0) return;
      e.takeDamage(100, f);
      playSample('punch2',0.7);
      addShake(6,9);
      f._lxfCD=45; // 0.75s hồi chiêu, cùng nhịp húc của Gigachad
      f.actionState='attack'; f.actionTimer=24; f.attackAvatarTimer=24;
    },
    onHurt(f, dmg, atk){
      // 🎯 hitbox cực nhỏ → né hẳn 25% đòn đánh, vô điều kiện
      return Math.random()<0.25;
    },
  },

  // ————————————————————————————————————————————————————————————————
  // @henrry13devotina — "I continuously fire lasers at the memes from a medium distance;
  //                      the longer I maintain the range, the greater the damage.
  //                      laser start with 10 damage and buildup +20 each s"
  // ⚠️ CHỈ dùng cho Commenter Battle (FAN_SKILLS) — KHÔNG đụng vào roster 56 con chính.
  // ————————————————————————————————————————————————————————————————
  henrry13devotina: {
    part: 4, cmt: 'assets/fan-comments/henrry13devotina.png',
    name: 'henrry13devotina',
    avatar: null,               // 👈 CHỜ ẢNH: lưu ảnh đại diện vào thư mục game rồi báo tôi, tôi nhúng vào đây
    hp: 1000, size: 48, speed: 5,
    desc: "Locks a laser onto whoever steps into medium range. The longer the beam holds, the harder it hits — it only breaks when they run out of range.",
    init(f){ f._hlTarget=null; f._hlRangeT=0; f._hlHitCD=0; },
    tick(f, e, dist, cham){
      const MED_MIN=130, MED_MAX=336;   // tam trung: qua gan (can chien) hay qua xa deu khong ban duoc (tam xa giam 20%: 420 -> 336)
      if(f._hlTarget && (f._hlTarget.dead || (f._hlTarget.hp!==undefined && f._hlTarget.hp<=0))) f._hlTarget=null;
      if(!f._hlTarget){
        let best=null, bestD=Infinity;
        for(const o of fighters){
          if(o===f || o.team===f.team || o.dead) continue;
          const d=Math.hypot(o.x-f.x, o.y-f.y);
          if(d>=MED_MIN && d<=MED_MAX && d<bestD){ best=o; bestD=d; }
        }
        if(best){ f._hlTarget=best; f._hlRangeT=0; }
      }
      const t=f._hlTarget;
      if(!t){ f._hlRangeT=0; return; }
      const d=Math.hypot(t.x-f.x, t.y-f.y);
      // ⚠️ CHỈ mất khoá khi địch RA KHỎI TẦM (xa quá MED_MAX). Địch lao vào sát người thì tia VẪN giữ và
      // dame tích tiếp — trước đây gần quá cũng reset, nên cứ áp sát là tia đứt liên tục.
      if(d>MED_MAX){ f._hlTarget=null; f._hlRangeT=0; return; }
      f._hlRangeT++;
      f._hlHitCD=Math.max(0,(f._hlHitCD||0)-1);
      if(f._hlHitCD<=0){
        const dmg = 7 + 14*Math.floor(f._hlRangeT/60);   // giảm 30% (gốc 10 + 20/giây giữ được tia)
        t.takeDamage(dmg, f);
        playSample('mc_sfx_laser',0.32);
        f._hlHitCD=18;
      }
    },
  },

  // ————————————————————————————————————————————————————————————————
  // @TheGreatMagicspeller — "I simply do 251 damage to every meme who gets close with a
  //                          Diamond Axe, and can make a clone every 5 seconds that can do
  //                          the exact same thing, but they have only 251 hp and cannot
  //                          clone. I have 1000 hp. I fight 3 memes."
  //  (gian luoc theo dung yeu cau - "simpler version"; "toi dau 3 con" chi la mo ta luat
  //   san co cua Commenter Battle, khong phai co che rieng can code them)
  // ⚠️ CHỈ dùng cho Commenter Battle (FAN_SKILLS) — KHÔNG đụng vào roster 56 con chính.
  // ————————————————————————————————————————————————————————————————
  magicspeller: {
    part: 5, cmt: 'assets/fan-comments/magicspeller.png',
    name: 'TheGreatMagicspeller',
    avatar: null,               // 👈 CHỜ ẢNH: lưu ảnh đại diện vào thư mục game rồi báo tôi, tôi nhúng vào đây
    hp: 1000, size: 48, speed: 5,
    desc: "Swings a Diamond Axe for 251 at everyone in reach. Every 5s it splits off a clone of itself — same axe, same 251, but only 251 HP and no cloning.",
    init(f){ f._mspCDt=0; f._mspSwingT=0; f._mspCloneCD=Math.round(2.5*60*GAME_SPEED*TIME_SCALE); },
    tick(f, e, dist, cham){
      // 🪓 vung rìu kim cương kiểu Berserk (xem _mspSwingTick)
      _mspSwingTick(f, e, f, f._isHardCC());
      // 👥 mỗi 5s THẬT: tách ra 1 BẢN SAO của chính nó (cùng quả bóng avatar, cùng rìu), chỉ 251 máu, không tự nhân bản
      f._mspCloneCD=Math.max(0,(f._mspCloneCD||0)-1);
      if(f._mspCloneCD<=0 && !f.dead){
        const _a=Math.random()*Math.PI*2;
        mspClones.push({
          team:f.team, owner:f, x:Math.max(f.size,Math.min(W-f.size,f.x+Math.cos(_a)*70)), y:Math.max(f.size,Math.min(H-f.size,f.y+Math.sin(_a)*70)),
          hp:MSP_DMG, maxHp:MSP_DMG, size:f.size, vx:Math.cos(_a)*3, vy:Math.sin(_a)*3, _lastAngle:_a, flash:0, dead:false, _mspCDt:0, _mspSwingT:0,
          takeDamage(dmg,attacker,isHuh,isBurn,dotIcon,hitFx){ _summonTakeDamage(this, dmg, attacker, isHuh, isBurn, dotIcon, hitFx); },
        });
        f._mspCloneCD=Math.round(5*60*GAME_SPEED*TIME_SCALE);
        spawnParticles(f.x,f.y,'#4dd0e1',10,false,true);
      }
    },
  },
  // ————————————————————————————————————————————————————————————————
  // @Firdhan_snowboarder — "i throw snowballs at my enemy that deals just 5 dmg,
  //                         my ability is 'snowdash' which deals like 100 dmg every 10 sec" (dame bóng tuyết 5 → 12 theo yêu cầu)
  //                        (đổi lại theo yêu cầu: snowdash không gây dame, thành đòn đẩy văng + để lại
  //                        vệt tuyết làm chậm, chu kỳ rút xuống 5s)
  // ————————————————————————————————————————————————————————————————
  firdhansnowboarder: {
    part: 3,
    name: 'Firdhan_snowboarder',
    avatar: null,               // 👈 CHỜ ẢNH: lưu ảnh đại diện vào thư mục game rồi báo tôi, tôi nhúng vào đây
    hp: 1000, size: 48, speed: 3,
    desc: 'Pelts the whole arena with snowballs, five a second for 12 dmg each. Every 5s it dashes through, knocking enemies back and leaving a 5s snow trail that slows anyone standing in it.',
    init(f){
      f._fsThrowCD=0;
      f._fsDashCD=150;   // nửa chu kỳ đầu (2.5s) để ném tuyết vài phát trước khi dash lần đầu
      f._fsTrail=[];     // {x,y,t} — mỗi điểm tự hết hạn sau 300 tick (5s), xem khối vẽ world-space trong loop()
      f._fsBalls=[];     // bóng tuyết tự bắn, hand-roll riêng KHÔNG qua mảng projectiles chung
      f._fsDashing=0;
      f._fsDashHitSet=new Set();
    },
    tick(f, e, dist, cham){
      // dọn vệt tuyết đã hết hạn
      if(f._fsTrail.length) f._fsTrail=f._fsTrail.filter(p=>(tick-p.t)<300);

      // di chuyển + va chạm bóng tuyết đang bay
      for(let _bi=f._fsBalls.length-1;_bi>=0;_bi--){
        const b=f._fsBalls[_bi];
        b.x+=b.vx; b.y+=b.vy; b.life--;
        let _hit=false;
        for(const other of [...fighters, ..._summonFoes(f.team)]){   // bóng tuyết trúng cả quân triệu hồi
          if(other.dead || other.team===f.team) continue;
          if(Math.hypot(other.x-b.x, other.y-b.y) < b.size+(other.size||20)){
            other.takeDamage(12, f);
            _hit=true;
            // ❄️ trúng bóng tuyết: bung 1 chùm bông tuyết li ti (cùng kiểu bông tuyết của VFX slow mới) rồi tắt
            _snowBurst(other.x, other.y, other.size);
            _hitParticles(other.x,other.y,'#e1f5fe',6,false,true);
            break;
          }
        }
        if(_hit || b.life<=0 || b.x<-20||b.x>W+20||b.y<-20||b.y>H+20) f._fsBalls.splice(_bi,1);
      }

      // đang trong lượt DASH: lướt thẳng theo hướng đã chốt, để lại vệt tuyết, đẩy văng ai bị chạm
      if(f._fsDashing>0){
        f.x+=f._fsDashVx; f.y+=f._fsDashVy;
        f.x=Math.max(f.size, Math.min(W-f.size, f.x));
        f.y=Math.max(f.size, Math.min(H-f.size, f.y));
        if((f._fsDashing%3)===0) f._fsTrail.push({x:f.x,y:f.y,t:tick});
        for(const other of [...fighters, ..._summonFoes(f.team)]){
          if(other===f || other.dead || other.team===f.team || f._fsDashHitSet.has(other)) continue;
          if(Math.hypot(other.x-f.x, other.y-f.y) < f.size+(other.size||20)+MELEE_REACH){
            const ka=Math.atan2(other.y-f.y, other.x-f.x);
            other.vx=Math.cos(ka)*12; other.vy=Math.sin(ka)*12;
            f._fsDashHitSet.add(other);
            _hitParticles(other.x,other.y,'#e1f5fe',10,false,true);
          }
        }
        f._fsDashing--;
        if(f._fsDashing<=0){ f._fsDashCD=300; f._fsDashHitSet.clear(); } // 5s tới lượt dash kế
        return; // đang dash thì không ném tuyết cùng lúc
      }
      f._fsDashCD=Math.max(0,(f._fsDashCD||0)-1);
      if(f._fsDashCD<=0 && e && !e.dead){
        const dAng=Math.atan2(e.y-f.y, e.x-f.x);
        f._fsDashVx=Math.cos(dAng)*10; f._fsDashVy=Math.sin(dAng)*10;
        f._fsDashing=36; // ~0.6s lướt (~360px) — kéo dài hơn để có cơ hội xuyên qua NHIỀU địch trên đường lướt
        f._fsDashHitSet.clear();
        playSample('hit_mid',0.4);
        return;
      }

      // ném bóng tuyết liên tục
      f._fsThrowCD=Math.max(0,(f._fsThrowCD||0)-1);
      // 🎯 TẦM CẢ SÀN: bỏ hẳn chốt dist<400 — đứng đâu cũng ném. Tuổi bóng 200 tick × tốc 7 = 1400px,
      //    thừa sức bay hết đường chéo sàn (sàn Commenter 815×781 → chéo ~1128px).
      if(f._fsThrowCD<=0 && e && !e.dead){
        const ang=Math.atan2(e.y-f.y, e.x-f.x);
        f._fsBalls.push({x:f.x,y:f.y,vx:Math.cos(ang)*7,vy:Math.sin(ang)*7,size:9,life:200});
        f._fsThrowCD=12; // 5 quả/giây (60 tick ÷ 5)
        playSample('hit_light',0.3);
      }

      // ai đứng trong vệt tuyết (của phe địch) thì bị chậm — refresh liên tục, tự hết khi bước ra
      for(const other of fighters){
        if(other===f || other.dead || other.team===f.team) continue;
        for(const p of f._fsTrail){
          if(Math.hypot(other.x-p.x, other.y-p.y)<34){ other._slowTimer=Math.max(other._slowTimer||0,20); break; }
        }
      }
    },
  },

  // ————————————————————————————————————————————————————————————————
  // @HamodehHamodeh-w3u — "Can I be next? So basically I'm like beluga, Except the messages are my daily
  //                       comments. You can choose the variants of some of them. But 3 of them are critical.
  //                       And I get 35% damage and I send my messages a little bit faster when I'm at 25% hp"
  //  → dùng lại NGUYÊN bộ chat của Beluga (bong bóng đang gõ, tiếng gõ phím, tin nhắn bay đuổi theo địch, cùng
  //    bậc dame theo độ dài tin + tỉ lệ ra tin đỏ có "pity"). Chỉ khác: nội dung là bình luận hằng ngày của anh
  //    ta, và đúng 3 câu là CHÍ MẠNG (đỏ). Dưới 25% máu: +35% dame, gõ nhanh hơn 25%.
  //    Nội dung lấy từ bình luận THẬT của anh ta dưới các video trận đấu (đa số là react về các meme), thêm vài câu
  //    cùng giọng: "Nein lose!", "The mlems are too op!", "HE GOT COOKED", "What's a wooden sword gonna do bro"...
  // ⚠️ CHỈ dùng cho Commenter Battle (FAN_SKILLS) — KHÔNG đụng vào roster 56 con chính.
  // ————————————————————————————————————————————————————————————————
  hamodehw3u: {
    part: 6, cmt: 'assets/fan-comments/hamodehw3u.png',
    name: 'HamodehHamodeh-w3u',
    avatar: null,               // 👈 CHỜ ẢNH: lưu ảnh đại diện vào thư mục game rồi báo tôi, tôi nhúng vào đây
    hp: 1000, size: 48, speed: 5,
    desc: "Beluga, but every message is one of his daily comments — and three of them crit. Below 25% HP he types faster and hits 35% harder.",
    init(f){ f.belugaChatCD=63; f.belugaChatTimer=0; f.belugaPity=0; f._belugaPending=null; },
    tick(f, e, dist, cham){
      const low = f.hp <= f.maxHp*0.25;
      const TYPE_T = low ? 63 : 84, AFTER_CD = low ? 92 : 123;     // dưới 25% máu: gõ + nghỉ đều nhanh hơn 25%
      f.belugaChatCD = Math.max(0, (f.belugaChatCD||0) - 1);
      if(f.belugaChatTimer > 0){
        f.belugaChatTimer--;
        if(f.belugaChatTimer === 0){
          if(e && !e.dead && f._belugaPending){
            const {dmg, msgText, msgColor} = f._belugaPending;
            const dx=e.x-f.x, dy=e.y-f.y, d=Math.hypot(dx,dy)||1;
            const spd = dmg>=300 ? 22 : dmg>=80 ? 10 : dmg>=50 ? 13 : 16;
            const life = dmg>=300 ? 80 : dmg>=80 ? 130 : dmg>=50 ? 110 : 90;
            projectiles.push({ x:f.x, y:f.y-f.size, vx:dx/d*spd, vy:dy/d*spd, team:f.team, owner:f, dmg, life, maxLife:life,
              isBelugaMsg:true, msgText, msgColor, size:6, target:e });
            playSample('beluga_text', 0.85);
          }
          f._belugaPending = null;
          if(f._belugaTypeSfx){ try{ f._belugaTypeSfx.pause(); f._belugaTypeSfx.currentTime=0; }catch(_){} f._belugaTypeSfx=null; }
          f.belugaChatCD = AFTER_CD;
        }
        return;
      }
      if(f.belugaChatCD > 0 || !e || e.dead || f._isHardCC()) return;
      // 📝 chọn tin TRƯỚC khi gõ (để bong bóng hiện dần từng ký tự) — cùng tỉ lệ/bậc dame như Beluga
      const pick = a => a[Math.floor(Math.random()*a.length)];
      const roll = Math.random(), critChance = 0.15 + (f.belugaPity||0);
      let dmg, msgText, msgColor = '#80deea';
      if(roll < critChance){
        f.belugaPity = 0;
        dmg = 300; msgColor = '#ff1744';          // 🔴 3 câu CHÍ MẠNG
        msgText = pick(['HE GOT COOKED', 'NEIN LOSE!', 'THE MLEMS ARE TOO OP!']);
      } else {
        f.belugaPity = (f.belugaPity||0) + 0.05;
        if(roll < critChance+0.25){
          dmg = 100 + Math.floor(Math.random()*21);
          msgText = pick(['This guy is better at music than electric guitar cat omg',
                          'Chonky fell on him five times and I laughed every single time',
                          'Epic Sax Guy turned this whole fight into a concert bro',
                          'Catler really saluted his way out of that one 😭']);
        } else if(roll < critChance+0.55){
          dmg = 70 + Math.floor(Math.random()*21);
          msgText = pick(['He chunky ma boii', 'Damn a banger with my breakfast', 'Bro LET him complete his sentence 😭',
                          "What's a wooden sword gonna do bro", 'Pop cat drooled on my screen', 'Rick rolled AGAIN bro']);
        } else {
          dmg = 40 + Math.floor(Math.random()*11);
          msgText = pick(['Can I be next?', 'W mlem', 'HUH?', 'bro 😭', 'chunky boii', 'cooked', 'W sax', 'nein', '👀', 'banger']);
        }
      }
      if(low) dmg = Math.round(dmg*1.35);       // 💢 dưới 25% máu: +35% dame
      f._belugaPending = { dmg, msgText, msgColor };
      f.belugaChatTimer = TYPE_T; f._belugaTypeT = TYPE_T;
      // ⌨️ tiếng gõ phím y như Beluga: tốc độ phát theo số ký tự / thời gian gõ
      const rate = Math.max(0.7, Math.min(2.0, (msgText.length/26)*(84/TYPE_T)));
      if(f._belugaTypeSfx){ try{ f._belugaTypeSfx.pause(); }catch(_){} f._belugaTypeSfx=null; }
      const bs=AUDIO_SAMPLES['beluga_typing']?.cloneNode();
      if(bs){ bs.loop=true; bs.volume=0.5; bs.playbackRate=rate; _mixRoute(bs); bs.play().catch(()=>{}); f._belugaTypeSfx=bs; }
    },
  },

  // ————————————————————————————————————————————————————————————————
  // @tanphamnhat969 — "Elite Imperial Striker (Ursus Shocktrooper)
  //   [Harpoon shot] Every 5 seconds, launch a harpoon dealing 60 dmg
  //   [Harpoon thrust] Replace [Harpoon shot] if there's a target too close, lunge forward for a short
  //                    distance toward the target, dealing 120 dmg upon impact to enemy
  //   [Peak Morale] When at 50% HP or below, the left eye of this commenter glows red, doubling the
  //                 damage dealt of all of this commenter's abilities"
  //  Lao móc + dây xích bay ở toạ độ thế giới thật → vẽ trong loop() (khối "tanphamnhat969"), không dùng draw(f,s).
  //  ⚖️ (anh 25/11 chê "vừa yếu vừa chậm": số gốc 60/120 mỗi 5s chỉ ~12 dame/s, trận thử cả 24s gây đúng 300) → nhân số như các commenter khác:
  //     CHỈ đổi dame (anh 25/11: giữ nguyên skill commenter, chỉ cân dame / range): lao móc 150 · lao đâm 300 · nhịp 5s đúng comment.
  //  ⏱️ (anh 26/11: "5s lâu quá") nhịp ra chiêu 5s → 3s, cân lại dame: lao móc 150 → 100 · lao đâm 300 → 200 (dame/giây ≈ bản cũ, đánh dày hơn).
  // ⚠️ CHỈ dùng cho Commenter Battle (FAN_SKILLS) — KHÔNG đụng vào roster 56 con chính.
  // ————————————————————————————————————————————————————————————————
  tanphamnhat969: {
    q: 1, cmt: 'assets/fan-comments/tanphamnhat969.png',
    name: 'tanphamnhat969',
    avatar: 'assets/avatars/fan/tanphamnhat969.jpg',               // 👈 CHỜ ẢNH: lưu ảnh đại diện vào thư mục game rồi báo tôi, tôi nhúng vào đây
    hp: 1000, size: 48, speed: 5,
    desc: "Fires a chained harpoon every 3s — get too close and it lunges to skewer you instead. Below half HP its left eye burns red and every hit doubles.",
    init(f){ const tps=60*GAME_SPEED*TIME_SCALE; f._tsCD=Math.round(2.5*tps); f._tsHarpoons=[]; f._tsLunge=null; f._tsMorale=false; f._tsMoraleT=0; },
    tick(f, e, dist, cham){
      const tps=60*GAME_SPEED*TIME_SCALE;
      // 🔴 PEAK MORALE: ≤50% máu → mắt trái đỏ rực, mọi đòn ×2 (bật 1 lần, không tắt)
      if(!f._tsMorale && f.hp<=f.maxHp*0.5){ f._tsMorale=true; f._tsMoraleT=0; spawnParticles(f.x,f.y-f.size*0.2,'#ff1744',14,false,true); }
      if(f._tsMorale) f._tsMoraleT++;
      const mul=f._tsMorale?2:1;
      const foes=()=>{ const out=[];
        for(const arr of _hpSummonArrays()) for(const u of arr) if(u && !u.dead && u.team!==f.team && !(u.hp<=0)) out.push(u);   // thân phụ TRƯỚC
        for(const o of fighters) if(o!==f && !o.dead && o.team!==f.team) out.push(o);
        return out; };
      // 🪝 lao móc: bay thẳng → trúng ai thì CẮM vào người đó 1 nhịp → giật dây thu về
      for(let i=f._tsHarpoons.length-1;i>=0;i--){ const h=f._tsHarpoons[i];
        if(h.stuck){ h.t++;
          if(h.stuck.dead || (h.stuck.hp!==undefined && h.stuck.hp<=0)) h.stuck=null; else { h.x=h.stuck.x+h.ox; h.y=h.stuck.y+h.oy; }
          if(!h.stuck || h.t>=h.stickT){ h.stuck=null; h.ret=true; } else continue; }
        if(h.ret){ const dx=f.x-h.x, dy=f.y-h.y, d=Math.hypot(dx,dy);
          if(d<f.size){ f._tsHarpoons.splice(i,1); continue; }
          const sp=Math.max(16,d*0.22); h.x+=dx/d*sp; h.y+=dy/d*sp; continue; }
        h.x+=h.vx; h.y+=h.vy; h.life--;
        let hit=null; for(const u of foes()) if(Math.hypot(u.x-h.x,u.y-h.y)<(u.size||20)+6){ hit=u; break; }
        if(hit){
          hit.takeDamage(100*h.mul, f);
          playSample('hit_mid',0.45); addShake(4,7);
          _hitParticles(hit.x,hit.y,h.mul>1?'#ff1744':'#cfd8dc',8,false,true);
          h.stuck=hit; h.ox=h.x-hit.x; h.oy=h.y-hit.y; h.t=0; h.stickT=Math.round(0.35*tps);
          continue; }
        if(h.life<=0 || h.x<-30 || h.x>W+30 || h.y<-30 || h.y>H+30) h.ret=true;
      }
      // ⚡ đang LAO TỚI đâm: lướt thẳng, chạm địch đầu tiên là đâm 120 rồi khựng lại
      if(f._tsLunge){ const L=f._tsLunge;
        f.x+=L.vx; f.y+=L.vy; f.vx=0; f.vy=0;
        f.x=Math.max(f.size, Math.min(W-f.size, f.x)); f.y=Math.max(f.size, Math.min(H-f.size, f.y));
        if(!L.hit){ for(const u of foes()) if(Math.hypot(u.x-f.x,u.y-f.y)<f.size+(u.size||20)+MELEE_REACH){
          L.hit=true; u.takeDamage(200*L.mul, f);
          playSample('hit_heavy',0.5); addShake(7,10);
          _hitParticles(u.x,u.y,L.mul>1?'#ff1744':'#eceff1',12,false,true);
          L.t=Math.min(L.t,4); break; } }
        if(--L.t<=0) f._tsLunge=null;
        return;
      }
      f._tsCD=Math.max(0,f._tsCD-1);
      if(f._tsCD>0 || !e || e.dead || f._isHardCC()) return;
      const ang=Math.atan2(e.y-f.y, e.x-f.x), gap=dist-f.size-(e.size||20);
      if(gap<90){
        // [Harpoon thrust] địch quá gần → thay cú phóng bằng cú lao tới đâm (~0.22s, ~170px)
        f._tsLunge={ vx:Math.cos(ang)*13, vy:Math.sin(ang)*13, ang, t:Math.round(0.22*tps), hit:false, mul };
        playSample('fr_dash',0.6);
        f.actionState='attack'; f.actionTimer=24; f.attackAvatarTimer=24;
      } else {
        // [Harpoon shot]
        f._tsHarpoons.push({ x:f.x+Math.cos(ang)*f.size, y:f.y+Math.sin(ang)*f.size, vx:Math.cos(ang)*15, vy:Math.sin(ang)*15, ang,
          life:Math.round(1.6*tps), mul });
        playSample('wg_blade_throw',0.6);
      }
      f._tsCD=Math.round(3*tps);
    },
    draw(f, s){
      // 🔴 PEAK MORALE: mắt TRÁI đỏ rực (vẽ trong toạ độ của ảnh nên quay mặt nào mắt vẫn bám đúng chỗ)
      if(!f._tsMorale) return;
      const k=Math.min(1,f._tsMoraleT/20), pu=0.85+0.15*Math.sin(Date.now()/110);
      const ex=TS_EYE.x*s, ey=TS_EYE.y*s, R=s*0.5*pu*k;
      ctx.save(); ctx.globalCompositeOperation='lighter';
      const g=ctx.createRadialGradient(ex,ey,0,ex,ey,R);
      g.addColorStop(0,'rgba(255,90,80,1)'); g.addColorStop(0.18,'rgba(255,23,68,0.75)'); g.addColorStop(1,'rgba(255,0,40,0)');
      ctx.fillStyle=g; ctx.fillRect(ex-R,ey-R,R*2,R*2);
      ctx.fillStyle=`rgba(255,60,60,${0.55*k})`;                       // vệt loé ngang như ống kính
      ctx.beginPath(); ctx.ellipse(ex,ey,R*1.3,R*0.07,0,0,Math.PI*2); ctx.fill();
      ctx.fillStyle=`rgba(255,240,235,${k})`; ctx.beginPath(); ctx.arc(ex,ey,s*0.05,0,Math.PI*2); ctx.fill();
      ctx.restore();
    },
  },

  // ————————————————————————————————————————————————————————————————
  // #2 @RoxzagVax (làm lại 03/12 cho ĐÚNG comment): "Minion Spawns (every 8 seconds) Mini Clones of myself that is 2 hit/very low hp and
  //   deals 2.5 damage per touch · Myself: Punches the nearest entity after 2.5 seconds and the damage is 5 · Last Ability: Last breath
  //   makes me not die 1 time while killing all my minions and making my punches 1 second faster and plus 5 damage but i also become 40 hp"
  //  → chỉ nhân SỐ cho ngang meme 1000 máu, giữ đúng tỉ lệ: đấm 70 · bản sao chạm 35 (một nửa) · Last Breath đấm 140 / 1.5s, còn 400 máu · bản sao chết sau ĐÚNG 2 đòn
  // ————————————————————————————————————————————————————————————————
  roxzagvax: {
    name: 'RoxzagVax', q: 2, avatar: 'assets/avatars/fan/roxzagvax.jpg', cmt: 'assets/fan-comments/roxzagvax.png',
    hp: 1000, size: 48, speed: 5,
    desc: "Every 8s two mini clones of himself join the fight (they pop after 2 hits). Punches the nearest enemy every 2.5s. Last Breath: the first killing blow leaves him at 400 HP, pops every clone, and his punches come 1s faster and twice as hard.",
    init(f){ const T=_fanTps(); f._rvPunchCD=Math.round(2.5*T); f._rvSpawnCD=Math.round(2*T); f._rvLB=false; f._rvLBT=0; _fanImg('rv_arm'); },
    tick(f, e, dist, cham){
      const T=_fanTps();
      if(f._rvLB) f._rvLBT++;
      else if(--f._rvSpawnCD<=0){ f._rvSpawnCD=Math.round(8*T);
        for(let i=0;i<2;i++){ const m=_fanMinion(f,{kind:'rv', hp:80, dmg:35, hitCD:Math.round(0.6*T), size:f.size*0.5, spd:1.15, onDeath:_rvFall});
          m.takeDamage=function(d,atk,h,b,ic,fx){ _summonTakeDamage(this, d>0?(_killSilent?this.hp:b?Math.min(d,10):40):d, atk, h, b, ic, fx); };   // "2 hit": đòn nào cũng mất đúng nửa máu
          _rvBuild(m); }
        playSample('ar_clone',0.4,0.5); }
      if(--f._rvPunchCD>0 || f._isHardCC()) return;
      const t=_fanNearest(f,f.x,f.y); if(!t){ f._rvPunchCD=10; return; }
      if(Math.hypot(t.x-f.x,t.y-f.y)-f.size-(t.size||20)>120){ f._rvPunchCD=4; return; }   // chưa tới tầm tay: chờ
      f._rvPunchCD=Math.round((f._rvLB?1.5:2.5)*T);
      _rvPunch(f,t);
    },
    onHurt(f, dmg, atk){
      if(f._rvLB || f.hp-dmg>0 || (f._fanLives||1)>1) return false;   // còn mạng (bánh LIVES) thì để luật mạng lo trước
      f._rvLB=true; f._rvLBT=0; f.hp=400;   // 💀 LAST BREATH: không chết 1 lần
      for(const c of mspClones) if(c.owner===f && c.kind==='rv') c.hp=0;   // mọi bản sao chết theo
      _rvBurst(f.x,f.y,20,f.size*2.4,null,true); playSample('se_charge',0.5,0.8); playSample('rv_oof',0.7); addShake(8,14);
      floatTexts.push({x:f.x,y:f.y-f.size-34,text:'LAST BREATH',color:'#ff1744',life:70,big:true});
      return true;
    },
    draw(f, s){
      if(!f._rvLB) return;   // Last Breath: máu dồn ra rìa bóng theo nhịp tim (2 nhịp gần nhau) + vụn gạch đỏ bốc lên
      const t=f._rvLBT/_fanTps(), b=(t*1.5)%1, p=Math.max(Math.exp(-b*9),0.75*Math.exp(-Math.abs(b-0.26)*11)), k=Math.min(1,t*3);
      ctx.save(); const g=ctx.createRadialGradient(0,0,s*(0.5-0.12*p),0,0,s); g.addColorStop(0,'rgba(200,0,24,0)'); g.addColorStop(0.75,`rgba(214,0,28,${(0.35+0.3*p)*k})`); g.addColorStop(1,`rgba(90,0,10,${(0.75+0.2*p)*k})`);
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,s*0.95,0,Math.PI*2); ctx.fill();
      for(let i=0;i<7;i++){ const u=(t*0.8+i/7)%1; _rvBlock((_fh(i,5)-0.5)*s*1.7, s*(0.5-1.9*u), s*0.13*(1-u*0.6), u*4+i, i%2?'#ff2b3d':'#7d0012', k*Math.sin(u*Math.PI)); }
      ctx.restore();
    },
  },

  // ————————————————————————————————————————————————————————————————
  // #3 @InaudibleDisc (làm lại 03/12 cho ĐÚNG comment, trước là bản rút gọn): "I take 8% max health damage from all attacks with 1s immunity ·
  //   immune to instakills + lifesteal · I deal 20% of missing health as contact damage with 0.4s cooldown, I swing with a sword (pfp) ·
  //   I throw a sword every 7 seconds i am in melee form, 15% max health as damage, ignoring immortality/resist · lodges on the wall, re-aims after 0.5s,
  //   flies again after 0.7s of lockon, breaking at the 2nd wall · throw takes 0.5s to prepare (no melee meanwhile) · melee −50% + a jab with high knockback while the sword flies"
  //  KHÔNG làm phần "Bonus Nerf if you want to add it" (bánh recruit đảo ngược) — comment ghi là tuỳ chọn.
  // ————————————————————————————————————————————————————————————————
  inaudibledisc: {
    name: 'InaudibleDisc', q: 3, avatar: 'assets/avatars/fan/inaudibledisc.jpg', cmt: 'assets/fan-comments/inaudibledisc.png',
    hp: 1000, size: 48, speed: 5, noInsta: true, noSteal: true,
    desc: "Every hit costs it exactly 8% max HP, then it is immune for 1s. Its sword swings deal 20% of its own missing HP. Every 7s it hurls the sword: 15% max HP, straight through immortality. It sticks in a wall, re-aims and flies again.",
    init(f){ const T=_fanTps(); f._idImm=0; f._idCD=0; f._idThrowCD=Math.round(7*T); f._idMode='melee'; f._idT=0; f._idSw=null; f._idDir=1; f._idFx=null; _fanImg('id_sword'); },
    tick(f, e, dist, cham){
      const T=_fanTps(); _idHold(f);
      f._idImm=Math.max(0,f._idImm-1); f._idCD=Math.max(0,f._idCD-1);
      if(f._isHardCC()) return;
      const t=_fanNearest(f,f.x,f.y);
      if(f._idMode==='charge'){ if(--f._idT<=0){ if(t) _idThrow(f,t); else { f._idMode='melee'; f._idThrowCD=10; } } return; }   // đang gồng ném: không chém được
      const fly=f._idMode==='fly';
      if(!fly && --f._idThrowCD<=0 && t && !f._idSw){ f._idMode='charge'; f._idT=Math.round(0.5*T); return; }
      if(f._idCD>0 || !t) return;
      const dmg=Math.round(0.2*Math.max(0,f.maxHp-f.hp)*(fly?0.5:1)); if(dmg<1) return;   // chưa mất máu = 0 dame, đúng comment
      const near=_fanFoesOf(f).filter(u=>Math.hypot(u.x-f.x,u.y-f.y)<f.size+(u.size||20)+MELEE_REACH); if(!near.length) return;
      f._idCD=Math.round(0.4*T); const a=Math.atan2(t.y-f.y,t.x-f.x);
      for(const u of near){ u.takeDamage(dmg, f); if(fly){ const b=Math.atan2(u.y-f.y,u.x-f.x); if(!u.dead) _arKnock(u,b); _idJab(f,u,b); } }
      if(fly) playSample('se_punch_heavy',0.35,0.35); else { f._idDir=-f._idDir; f._idSw={t:0,a,d:f._idDir}; playSample('se_slash',0.32,0.3); }
    },
    onHurt(f, dmg, atk){
      if(f._idPass) return false;
      if(f._idImm>0) return true;                       // đang miễn 1s: bỏ qua đòn
      f._idImm=Math.round(1.0*_fanTps());
      const ks=_killSilent, se=_susEjectKill, sm=_smExecKill; _killSilent=_susEjectKill=_smExecKill=false;   // miễn chiêu giết ngay: cũng chỉ là 1 đòn 8%
      f._idPass=true; try{ f.takeDamage(Math.round(0.08*f.maxHp), atk, false, false, '', null, false, true); } finally{ f._idPass=false; _killSilent=ks; _susEjectKill=se; _smExecKill=sm; }
      return true;
    },
    draw(f, s){
      _idHold(f); const T=_fanTps(); if(!(f._idImm>0)) return;   // vừa ăn đòn: lớp kính bọc quanh bóng, loé lên rồi tan dần trong 1s
      const u=1-f._idImm/T, k=u<0.08?u/0.08:1-(u-0.08)/0.92; ctx.save();
      const g=ctx.createRadialGradient(0,0,s*0.72,0,0,s*1.12); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(0.8,`rgba(255,225,225,${0.5*k})`); g.addColorStop(1,`rgba(255,255,255,${0.1*k})`);
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,s*1.12,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(0,0,s*1.02,0,Math.PI*2); ctx.clip(); const x=(-1.4+2.8*Math.min(1,u*2.6))*s; ctx.fillStyle=`rgba(255,255,255,${0.4*k})`;   // vệt sáng quét chéo mặt kính
      ctx.beginPath(); ctx.moveTo(x-s*0.1,-s*1.1); ctx.lineTo(x+s*0.22,-s*1.1); ctx.lineTo(x-s*0.35,s*1.1); ctx.lineTo(x-s*0.67,s*1.1); ctx.closePath(); ctx.fill(); ctx.restore();
    },
  },

};

// 🖼️ Ảnh đại diện của nhân vật fan: LƯU RIÊNG trong kho (cbs_fan_avatars) chứ không ghim vào code,
// nên m tự upload/đổi được bất cứ lúc nào. Ảnh nhúng sẵn trong FAN_SKILLS chỉ là mặc định dự phòng.
let _fanAvatars = {};
function _fanAvatarsLoad(){
  try{ const raw=storeGet('cbs_fan_avatars'); _fanAvatars = raw ? (JSON.parse(raw)||{}) : {}; }catch(e){ _fanAvatars={}; }
}
function _fanAvatarsSave(){ try{ storeSet('cbs_fan_avatars', JSON.stringify(_fanAvatars)); }catch(e){} }
function _fanAvatar(key){
  const S=FAN_SKILLS[key];
  return _fanAvatars[key] || (S && S.avatar) || null;
}
// mở hộp chọn file, đọc thành data URI rồi lưu lại cho đúng nhân vật đó
function fanPickAvatar(key){
  if(window.PLAY_ONLY) return;   // 🔒 bản online chỉ để chơi
  const inp=document.createElement('input');
  inp.type='file'; inp.accept='image/*';
  inp.onchange=()=>{
    const f=inp.files && inp.files[0]; if(!f) return;
    const r=new FileReader();
    r.onload=ev=>{ _fanAvatars[key]=ev.target.result; _fanAvatarsSave(); _ffa3RenderGrid(); };
    r.readAsDataURL(f);
  };
  inp.click();
}
function fanClearAvatar(key){ delete _fanAvatars[key]; _fanAvatarsSave(); _ffa3RenderGrid(); }
// tra về entry skill của con đang do FAN điều khiển (slot 0 trong Fan Battle), hoặc null
function _fanSkillOf(f){
  if(!fanCtx || !f || f.slotIdx!==0) return null;
  return FAN_SKILLS[f._fanSkillKey] || null;
}
// dựng/ cập nhật 1 mục roster ẩn cho nhân vật fan đang chọn, để mọi thứ đọc getSlotChar() vẫn chạy như thường
let _fanRosterIdx = null;
function _fanEnsureRoster(key){
  const S = FAN_SKILLS[key]; if(!S) return null;
  if(_fanRosterIdx==null || !roster[_fanRosterIdx] || roster[_fanRosterIdx].id!=='fan_char'){
    roster.push({ id:'fan_char', name:S.name, charKey:'fanchar', avatarUrl:_fanAvatar(key), idleAnim:'bounce' });
    _fanRosterIdx = roster.length-1;
  } else {
    roster[_fanRosterIdx].name = S.name;
    roster[_fanRosterIdx].avatarUrl = _fanAvatar(key);
  }
  return _fanRosterIdx;
}
