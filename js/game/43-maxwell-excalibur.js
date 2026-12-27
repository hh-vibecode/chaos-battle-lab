// ===================== ⚔️ MAXWELL — EXCALIBUR (anh 07/12) =====================
// Roll ra (1 LẦN / trận) → kiếm văng ra CẮM GIỮA SÂN → Maxwell đi tới, chạm lần đầu: GIẰNG CO rút kiếm 1.5s → giơ kiếm GỒNG 3.5s đứng yên (kiếm to dần + VFX lên dần;
// giây thứ 3 trở đi địch bị ÁP CHẾ đứng yên — _xcPin, tính là hard CC) → CHÉM DỌC 1 nhát về phía địch: chuỗi khung va chạm → quạt sọc trắng-đỏ dọc đường chém,
// XẺ 1 VẠCH SÂN tới tận mép (vệt dung nham nguội dần thành vết nứt), 1000 dame mọi địch trên đường chém.
// VFX học từ cảnh Excalibur bóng tối anh gửi (TikTok @dialogical, 4.5–7.8s + 9–12.3s): dải năng lượng tím + tàn lửa vàng → mực gai đen viền đỏ cuộn lên, sàn ám đỏ,
// đá vụn nhấc lên → vệt sáng hình LÁ (trắng, viền đỏ, quầng hồng) vọt lên từ kiếm → lặng 1 nhịp, chấm đỏ loé ở mũi kiếm → khung chẻ đôi đen/trắng răng cưa viền đỏ theo
// đường chém → nền trắng + bóng đen viền đỏ → trắng tắt dần → quạt tia: lõi trắng sọc đỏ + gai đỏ lởm chởm + 2 tia phụ xoè + lửa mực tím đen 2 bên, tia lửa vàng, đá văng.
const MAXWELL_EXCALIBUR_IMG=new Image(); MAXWELL_EXCALIBUR_IMG.src='assets/img/maxwell/MAXWELL_EXCALIBUR_IMG.webp';   // GPT vẽ phông xanh + gkey (204×720, mũi trên, chuôi dưới)
const XC_FLY=_nlS(0.55), XC_PULL=_nlS(1.5), XC_CHG=_nlS(3.5), XC_PIN_AT=_nlS(3.0), XC_FLIP=_nlS(0.18), XC_WIND=_nlS(0.2), XC_SWING=_nlS(0.07), XC_FAN=_nlS(0.8), XC_DMG=1000;
const XC_IF1=3, XC_IF2=3, XC_IF3=4, XC_GRIP=0.82;
// 🌑 (anh 08/12, mẫu Saber Alter — Excalibur Morgan) lúc gồng: sân TỐI OM (0.45s → đủ tối ở 1.05s) → hạt sáng + dải tím từ KHẮP MÀN HÌNH xoáy hút về lưỡi kiếm (từ 0.9s tới lúc vung)
//   → k 0.78 cột sáng vọt lên, bóng tối ngả đỏ → chém. Tối tan sau khung va chạm.
const XC_DK0=_nlS(0.45), XC_DK1=_nlS(1.05), XC_GA0=_nlS(0.9), XC_BURST=0.78;   // khung va chạm (nhịp) · điểm cầm = 82% chiều dài từ mũi
let mxScars=[], mxXcFx=[];
const _xcE=k=>k<=0?0:k>=1?1:k*k*(3-2*k), _xcCl=k=>k<0?0:k>1?1:k;
function _xcH(i){ const x=Math.sin(i*127.1+311.7)*43758.5453; return x-Math.floor(x); }
const _xcTintC={};
function _xcTint(col){ const im=MAXWELL_EXCALIBUR_IMG; if(!im.naturalWidth) return null; let c=_xcTintC[col]; if(c) return c;
  c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; const g=c.getContext('2d'); g.drawImage(im,0,0);
  g.globalCompositeOperation='source-in'; g.fillStyle=col; g.fillRect(0,0,c.width,c.height); return _xcTintC[col]=c; }
// vẽ kiếm: (gx,gy) = điểm cầm, rot 0 = mũi chĩa lên · glow quầng đỏ/hồng · hot = phủ trắng nóng
function _xcSword(gx,gy,L,rot,glow,hot,al){ const im=MAXWELL_EXCALIBUR_IMG; if(!im.naturalWidth) return; al=al===undefined?1:al; const w=L*im.naturalWidth/im.naturalHeight, y0=-L*XC_GRIP;
  ctx.save(); ctx.translate(gx,gy); ctx.rotate(rot);
  if(glow>0.01){ ctx.globalCompositeOperation='lighter';
    for(const [col,sx,sy,a] of [['#ff2a5a',2.6,1.1,0.42],['#ffc8ec',1.55,1.04,0.62]]){ const c=_xcTint(col); ctx.save(); ctx.scale(sx,sy); ctx.globalAlpha=al*glow*a; ctx.drawImage(c,-w/2,y0,w,L); ctx.restore(); }
    ctx.globalCompositeOperation='source-over'; }
  ctx.globalAlpha=al; ctx.drawImage(im,-w/2,y0,w,L);
  if(hot>0.01){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=al*hot; ctx.drawImage(_xcTint('#ffffff'),-w/2,y0,w,L); }
  ctx.restore(); }
function _mwPickItem(f,pool){ return pool[Math.floor(Math.random()*pool.length)]; }   // 🎲 Maxwell chọn món sau vòng xoay (hàm riêng để kịch bản quay --inject ép được món)
function _xcStart(f){ const sz=f.size; f._xc={ph:'fly', t:0, sx:W/2, sy:H/2, fx0:f.x, fy0:f.y-sz*1.2, L0:sz*2.2, sink0:sz*0.62, sd:(f.x<W/2?1:-1), fl:f.x>W/2, ax:0, ay:0, ang:0, r0:0, r1:0, seed:Math.random()*999};
  playSample('se_whoosh_fast',0.8); floatTexts.push({x:f.x,y:f.y-sz-26,text:'⚔️ EXCALIBUR',color:'#ff4d6d',life:60,big:true}); }
function _xcStuckGrip(X,L,sink){ return [X.sx, X.sy-(L*XC_GRIP-sink)]; }
function _xcHandGrip(f,X,L){ const d=X.fl?-1:1, im=MAXWELL_EXCALIBUR_IMG, w=(L||X.L0)*((im.naturalWidth||204)/(im.naturalHeight||720));   // anh 07/12: kiếm ra TRƯỚC MẶT 1 khoảng nhỏ, không chạm / đè mặt
  return [f.x+d*(f.size*0.95+w*0.45), f.y-f.size*0.3]; }
function _xcPull(X){ const k=X.t/XC_PULL; let n=0; for(const q of [0.18,0.48,0.78]) if(k>=q) n++; const ph=k*3-Math.floor(k*3); return {n, jerk:Math.max(0,Math.sin(ph*Math.PI))}; }
function _xcTug(f,X){ const P=_xcPull(X); return f.size*0.09*P.jerk; }
// moveLogic: đi tới kiếm · giằng co / gồng / chém = đứng yên tại chỗ (giật lùi theo nhịp kéo)
function _xcMove(f){ const X=f._xc; if(!X || f.dead) return false;
  if(X.ph==='go'){ const dx=X.ax-f.x, dy=X.ay-f.y, d=Math.hypot(dx,dy)||1, sp=Math.min(f.topSpeed*1.15,d); f.vx=dx/d*sp; f.vy=dy/d*sp; f.x+=f.vx; f.y+=f.vy; return true; }
  if(X.ph==='pull' || X.ph==='chg' || X.ph==='slash'){ if((f.stun||0)>0 || _hardCC(f)) return false; f.vx=0; f.vy=0; f.x=X.ax-X.sd*(X.ph==='pull'?_xcTug(f,X):0); f.y=X.ay; return true; }
  return false; }
function _xcDust(x,y,n,sz,up){ for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, v=0.8+Math.random()*1.8; mxXcFx.push({k:'dust',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*0.4-(up||0),dr:0.9,t:0,T:24+Math.random()*14,s:sz*(0.18+Math.random()*0.16)}); } }
function _xcRocks(x,y,n,sz,vz){ for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, v=0.6+Math.random()*2.2; mxXcFx.push({k:'rock',x:x+Math.cos(a)*sz*0.3,y,z:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v*0.4,vz:(vz||3)*(0.6+Math.random()*0.7),thrown:true,rot:Math.random()*6,vr:(Math.random()-0.5)*0.3,t:0,T:40,s:sz*(0.07+Math.random()*0.08)}); } }
// gọi mỗi nhịp trong khối Maxwell (pha 'excal') — trả true khi xong
// (anh 07/12) kiếm văng ra cắm giữa sân rồi NẰM CHỜ: Maxwell vẫn đi / đánh / xoay món như thường; chỉ khi THÂN Maxwell CHẠM chỗ kiếm cắm
//   mới bỏ món đang cầm và vào giằng co rút kiếm. Trả true đúng nhịp chạm.
function _xcIdle(f){ const X=f._xc; if(!X || f.dead || (X.ph!=='fly' && X.ph!=='stuck')) return false; X.t++; const sz=f.size;
  if(X.ph==='fly'){ if(X.t>=XC_FLY){ X.ph='stuck'; X.t=0;
      playSample('se_sword_clash',0.85,0.7); playSample('kn_boom_low',0.7,0.9); addShake(7,10); _xcDust(X.sx,X.sy,10,sz,0.3); _xcRocks(X.sx,X.sy,6,sz,3.2); } return false; }
  if(Math.hypot(f.x-X.sx, f.y-(X.sy-sz*0.55)) > sz*1.3) return false;
  X.ph='go'; X.t=0; X.sd=f.x<X.sx?1:-1; X.ax=X.sx-X.sd*sz*0.95; X.ay=X.sy-sz*0.55; X.fl=X.sd<0; return true; }
function _xcTick(f){ const X=f._xc; if(!X) return true; X.t++; const sz=f.size;
  if(X.ph==='go'){ X.sd=f.x<X.sx?1:-1; X.ax=X.sx-X.sd*sz*0.95; X.fl=X.sd<0;
    if(Math.hypot(f.x-X.ax,f.y-X.ay)<5 || X.t>_nlS(6)){ X.ph='pull'; X.t=0; f.x=X.ax; f.y=X.ay; X.tug=0; playSample('se_tremor',0.5,1.5); } }
  else if(X.ph==='pull'){ const P=_xcPull(X); if(P.n>X.tug){ X.tug=P.n; playSample('se_impact_stop',0.45); addShake(3,5); _xcDust(X.sx,X.sy,5,sz,0.4); _xcRocks(X.sx,X.sy,2,sz,2.2); }
    if(X.t>=XC_PULL){ X.ph='chg'; X.t=0; playSample('mx_xc_draw',0.95);   // (anh 08/12) tiếng rút mới: "shiing" ngân — bỏ đá vỡ / shine / charge / aura chồng nhau
      addShake(8,10); _xcDust(X.sx,X.sy,12,sz,0.6); _xcRocks(X.sx,X.sy,8,sz,4.2); } }
  else if(X.ph==='chg'){ const k=X.t/XC_CHG;   // (anh 07/12) đứng gồng KHÔNG quay theo địch nữa — giữ nguyên hướng lúc rút kiếm
    if(X.t===XC_DK0) playSample('mx_xc_dark',0.85);        // 🌑 bóng tối ập xuống
    if(X.t===XC_GA0) playSample('mx_xc_gather',0.9);       // ✨ năng lượng dồn về kiếm — dâng tới đỉnh ngay lúc vung
    if(X.t===Math.round(XC_CHG*XC_BURST)) addShake(6,12);
    if(k<0.5 && X.t%2===0){ const a=Math.random()*Math.PI*2, r=sz*(0.6+Math.random()*1.8); mxXcFx.push({k:'ember',x:f.x+Math.cos(a)*r,y:f.y+sz*0.4+Math.sin(a)*r*0.4,vx:(Math.random()-0.5)*0.4,vy:-0.5-Math.random()*0.9,dr:1,t:0,T:40+Math.random()*30}); }
    if(k>0.3 && X.t%5===0 && mxXcFx.filter(p=>p.k==='rock' && p.own===f && !p.thrown).length<16){ const a=Math.random()*Math.PI*2, r=sz*(1+Math.random()*1.6);
      mxXcFx.push({k:'rock',own:f,x:f.x+Math.cos(a)*r,y:f.y+sz*0.6+Math.sin(a)*r*0.4,z:0,zt:sz*(0.4+Math.random()*1.1),vx:0,vy:0,vz:0,thrown:false,rot:Math.random()*6,vr:(Math.random()-0.5)*0.05,t:0,T:1e9,s:sz*(0.07+Math.random()*0.09)}); }
    if(X.t>=XC_PIN_AT) for(const o of fighters) if(o.team!==f.team && !o.dead && !o._xcPin && !_bmChan(o)){ o._xcPin=f; o.vx=0; o.vy=0; _stopFighterSfx(o); }   // (anh 07/12) giây thứ 3: địch bị ÁP CHẾ đứng yên
    if(X.t>=XC_CHG){ X.ph='slash'; X.t=0; X.r0=-(X.fl?-1:1)*0.55; } }
  else if(X.ph==='slash'){
    if(X.t===XC_WIND){ const e=_findClosestEnemy(f.team,f.x,f.y); X.ang=e?Math.atan2(e.y-f.y,e.x-f.x):(X.fl?Math.PI:0);
      let r1=X.ang+Math.PI/2; while(r1>Math.PI) r1-=Math.PI*2; while(r1<=-Math.PI) r1+=Math.PI*2; X.r1=r1; playSample('se_katana_a',0.9); }
    const h=X.t-(XC_WIND+XC_SWING);
    if(h===0) _xcHit(f,X);
    if(h===XC_IF1+XC_IF2) for(const o of fighters) if(o._xcPin===f) o._xcPin=null;   // hết áp chế ngay sau nhát chém
    if(h>=XC_IF1+XC_IF2+XC_FAN){ for(const o of fighters) if(o._xcPin===f) o._xcPin=null; f._xc=null; return true; } }
  return false; }
function _xcHit(f,X){ const c=Math.cos(X.ang), s=Math.sin(X.ang), sz=f.size; let tE=1e9;
  if(c>1e-6) tE=Math.min(tE,(W-f.x)/c); if(c<-1e-6) tE=Math.min(tE,-f.x/c); if(s>1e-6) tE=Math.min(tE,(H-f.y)/s); if(s<-1e-6) tE=Math.min(tE,-f.y/s);
  tE=Math.max(sz,tE); X.len=tE; const hw=sz*1.1;
  const on=o=>{ const px=o.x-f.x, py=o.y-f.y, al=px*c+py*s, pp=Math.abs(-px*s+py*c); return al>-(o.size||30)*0.5 && al<tE+(o.size||30) && pp<hw+(o.size||30)*0.7; };
  for(const o of fighters) if(o.team!==f.team && !o.dead && on(o)){ o.takeDamage(XC_DMG,f);
    if(typeof EFK!=='undefined') EFK.play('maxwell/XSlash',o.x,o.y,{scale:(o.size||30)*0.6}); }   // 🎆 (anh 08/12) chữ X chém đỏ → sao 8 cánh → nổ đỏ hồng (Effekseer, mẫu tktk01 Sword8) trên người trúng nhát chém
  for(const u of _summonFoes(f.team)) if(on(u)) _summonTakeDamage(u,XC_DMG,f);
  const S={x0:f.x+c*sz*0.5,y0:f.y+s*sz*0.5,x1:f.x+c*tE,y1:f.y+s*tE,t:0,sd:X.seed,sz}; mxScars.push(S); X.scar=S;
  for(let i=0;i<26;i++){ const q=0.05+0.95*i/26, sd=i%2?1:-1, dl=XC_IF1+XC_IF2-1+Math.round(q*_nlS(0.15)), sp=0.6+Math.random()*1.6;   // đá vỡ bật lên 2 mép rãnh khi mặt sóng chạy qua
    mxXcFx.push({k:'rock',x:S.x0+(S.x1-S.x0)*q-s*sd*sz*0.3,y:S.y0+(S.y1-S.y0)*q+c*sd*sz*0.3,z:0,vx:-s*sd*sp+c*0.8,vy:c*sd*sp*0.5+s*0.8,vz:3.5+Math.random()*4.5,thrown:true,rot:Math.random()*6,vr:(Math.random()-0.5)*0.35,t:0,T:46+Math.random()*16,dl,s:sz*(0.09+Math.random()*0.12)});
    if(i%2===0) mxXcFx.push({k:'dust',x:S.x0+(S.x1-S.x0)*q,y:S.y0+(S.y1-S.y0)*q,vx:-s*sd*0.9,vy:c*sd*0.4-0.7,dr:0.93,t:0,T:36+Math.random()*14,dl:dl+2,s:sz*(0.3+Math.random()*0.2)}); }
  playSample('se_big_slash',1.0,1.2); playSample('se_super_hit',1.0); addShake(18,24);
  for(let i=0;i<36;i++){ const q=Math.random(), sp=6+Math.random()*9, jx=(Math.random()-0.5)*3; mxXcFx.push({k:'spark',x:f.x+c*tE*q*0.6,y:f.y+s*tE*q*0.6,vx:c*sp-s*jx,vy:s*sp+c*jx,dr:0.93,t:0,T:18+Math.random()*16}); }
  for(const p of mxXcFx) if(p.k==='rock' && p.own===f && !p.thrown){ p.thrown=true; const sp=3+Math.random()*6; p.vx=c*sp+(Math.random()-0.5)*3; p.vy=s*sp+(Math.random()-0.5)*1.5; p.vz=2+Math.random()*3; p.T=p.t+45; } }
// nhịp thế giới: hạt + vết xẻ sàn
function _xcFxTick(){ for(let i=mxXcFx.length-1;i>=0;i--){ const p=mxXcFx[i]; if((p.dl||0)>0){ p.dl--; continue; } p.t++;
    if(p.k==='rock'){ if(p.thrown){ p.x+=p.vx; p.y+=p.vy; p.z+=p.vz; p.vz-=0.32; p.vx*=0.97; p.vy*=0.97; if(p.z<0){ p.z=0; p.vz*=-0.3; p.vx*=0.7; p.vy*=0.7; } } else { p.z+=(p.zt-p.z)*0.035; if(p.own && (p.own.dead || !p.own._xc)) { p.thrown=true; p.T=p.t+20; } } p.rot+=p.vr; }
    else { p.x+=p.vx; p.y+=p.vy; p.vx*=p.dr; p.vy*=p.dr; if(p.k==='ember') p.vy-=0.015; }
    if(p.t>=p.T) mxXcFx.splice(i,1); }
  for(const s of mxScars) s.t++; }
// ── LỚP SÀN (dưới meme): sàn ám đỏ lúc gồng / chém · vết nứt chỗ cắm kiếm · vết XẺ SÀN dung nham nguội dần ──
function _xcScarGeo(S){ if(S.g) return S.g; const dx=S.x1-S.x0, dy=S.y1-S.y0, L=Math.hypot(dx,dy)||1, c=dx/L, sn=dy/L, nx=-sn, ny=c, sz=S.sz||40, sm=x=>{ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); };
  const n=Math.max(10,Math.round(L/(sz*0.2))), C=[], A=[], B=[], wA=[], wB=[];
  for(let i=0;i<=n;i++){ const q=i/n, j=(i===0||i===n)?0:(_xcH(S.sd+i*1.7)*2-1)*sz*0.07, x=S.x0+dx*q+nx*j, y=S.y0+dy*q+ny*j;
    const w=sz*0.42*(0.25+0.75*sm(q/0.14))*(1-0.85*sm((q-0.78)/0.22)), ja=w*(0.6+0.55*_xcH(S.sd+i*3.1))*(i%2?1.12:0.9), jb=w*(0.6+0.55*_xcH(S.sd+i*5.3))*(i%2?0.9:1.12);
    C.push([x,y]); A.push([x+nx*ja,y+ny*ja]); B.push([x-nx*jb,y-ny*jb]); wA.push(ja); wB.push(jb); }
  const up=ny<0?A:B, upW=ny<0?wA:wB, lo=ny<0?B:A, br=[];   // mép phía XA (trên màn) → thành rãnh của nó lộ ra
  for(let i=2;i<n-1;i+=2){ for(const [E,sd] of [[A,1],[B,-1]]){ if(_xcH(S.sd+i*7.7+sd)<0.35) continue; const [ex,ey]=E[i], ln=sz*(0.35+0.7*_xcH(S.sd+i*2.9+sd)), tw=(_xcH(S.sd+i*4.1+sd)*2-1)*0.6, ox=nx*sd, oy=ny*sd;
      const mx=ex+(ox+c*tw)*ln*0.5+sn*sz*0.06, my=ey+(oy+sn*tw)*ln*0.5, tx=ex+(ox-c*tw*0.4)*ln, ty=ey+(oy-sn*tw*0.4)*ln; br.push([ex,ey,mx,my,tx,ty]); } }
  return S.g={C,A,B,up,upW,lo,br,n,sz}; }
function _xcScar(S,u){ const g=_xcScarGeo(S), n=g.n, sz=g.sz, rev=_xcE(_xcCl((S.t-(XC_IF1+XC_IF2-1))/_nlS(0.15))), k=_xcCl(S.t/_nlS(2.5)), m=Math.max(1,Math.ceil(n*rev)); if(rev<=0) return;
  const A=g.A.slice(0,m+1), B=g.B.slice(0,m+1), C=g.C.slice(0,m+1), U=g.up.slice(0,m+1), UW=g.upW, LO=g.lo.slice(0,m+1);
  const poly=()=>{ ctx.beginPath(); A.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); for(let i=B.length-1;i>=0;i--) ctx.lineTo(B[i][0],B[i][1]); ctx.closePath(); };
  const pl=(P,lw,col)=>{ ctx.strokeStyle=col; ctx.lineWidth=lw; ctx.beginPath(); P.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.stroke(); };
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
  if(k<1){ ctx.globalCompositeOperation='lighter'; pl(C,sz*1.5,`rgba(255,50,30,${0.22*(1-k)})`); pl(C,sz*0.7,`rgba(255,110,40,${0.3*(1-k)})`); ctx.globalCompositeOperation='source-over'; }   // sàn hắt sáng dung nham quanh rãnh
  ctx.strokeStyle='rgba(16,4,14,0.22)'; ctx.lineWidth=sz*0.16; poly(); ctx.stroke();   // bóng tối ôm quanh mép rãnh
  ctx.fillStyle='#07030a'; poly(); ctx.fill();   // lòng rãnh sâu
  ctx.save(); poly(); ctx.clip();
  const wall=(f,col)=>{ ctx.fillStyle=col; ctx.beginPath(); U.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); for(let i=U.length-1;i>=0;i--) ctx.lineTo(U[i][0],U[i][1]+UW[i]*f); ctx.closePath(); ctx.fill(); };
  wall(1.25,'#2b1826'); wall(0.55,'#4a2e42'); wall(0.18,'#6e4c64');   // THÀNH RÃNH phía xa: đá tối dần xuống sâu
  ctx.strokeStyle='rgba(10,2,10,0.55)'; ctx.lineWidth=1.4*u; for(let i=1;i<U.length-1;i+=2){ const [x,y]=U[i]; ctx.beginPath(); ctx.moveTo(x,y+UW[i]*0.1); ctx.lineTo(x+UW[i]*0.15,y+UW[i]*0.9); ctx.stroke(); }   // vân đá dọc thành
  if(k<1){ ctx.globalCompositeOperation='lighter'; const D=C.map(([x,y],i)=>[x,y+(g.upW[i]||0)*0.35]);   // DUNG NHAM dưới đáy: trắng → cam → đỏ, nguội dần
    pl(D,sz*0.55,`rgba(255,40,20,${0.55*(1-k)})`); pl(D,sz*0.26,`rgba(255,130,40,${0.9*(1-k)})`); pl(D,sz*0.09,`rgba(255,240,190,${1-k})`); wall(1.25,`rgba(255,90,30,${0.28*(1-k)*(1-k)})`); }
  else { ctx.globalCompositeOperation='lighter'; const D=C.map(([x,y],i)=>[x,y+(g.upW[i]||0)*0.35]); pl(D,sz*0.12,'rgba(150,20,30,0.35)'); }   // than hồng âm ỉ ở đáy
  ctx.restore();
  pl(LO,1.6*u,'rgba(255,255,255,0.22)');   // mép gần bắt sáng
  pl(U,2*u,'rgba(12,2,10,0.7)');            // mép xa sậm
  ctx.strokeStyle='rgba(18,6,16,0.75)'; for(const [ex,ey,mx,my,tx,ty] of g.br){ const q=Math.hypot(ex-C[0][0],ey-C[0][1])/Math.hypot(g.C[n][0]-C[0][0],g.C[n][1]-C[0][1]); if(q>rev) continue;   // nứt nhánh toả 2 bên
    ctx.lineWidth=2.6*u; ctx.beginPath(); ctx.moveTo(ex,ey); ctx.lineTo(mx,my); ctx.stroke(); ctx.lineWidth=1.4*u; ctx.beginPath(); ctx.moveTo(mx,my); ctx.lineTo(tx,ty); ctx.stroke(); }
  ctx.restore(); }
function _xcDrawFloor(){ if(!mxScars.length && !fighters.some(f=>f._xc)) return; const u=W/480;
  ctx.save(); ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(0,0,W,H,FLOOR_R*u); else ctx.rect(0,0,W,H); ctx.clip();
  for(const f of fighters){ const X=f._xc; if(!X || f.dead || f.type!=='maxwell') continue; const sz=f.size;
    let a=0; if(X.ph==='chg') a=0.42*_xcE(X.t/XC_CHG); else if(X.ph==='slash'){ const h=X.t-(XC_WIND+XC_SWING); a=h<0?0.62:0.62*(1-_xcCl((h-XC_IF1-XC_IF2)/XC_FAN)); }
    if(a>0.01){ ctx.fillStyle=`rgba(26,0,14,${a})`; ctx.fillRect(0,0,W,H);
      const gx=f.x, gy=f.y+sz*0.6, R=sz*3.2, g=ctx.createRadialGradient(gx,gy,0,gx,gy,R); g.addColorStop(0,`rgba(255,30,70,${0.55*a})`); g.addColorStop(1,'rgba(255,0,40,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(gx,gy,R,R*0.45,0,0,Math.PI*2); ctx.fill(); }
    if(X.ph==='stuck' || X.ph==='go' || X.ph==='pull' || (X.ph==='chg' && X.t<XC_FLIP*3)){ const al=X.ph==='chg'?1-X.t/(XC_FLIP*3):1; ctx.strokeStyle=`rgba(20,10,14,${0.75*al})`; ctx.lineWidth=2.2*u; ctx.lineCap='round';   // vết nứt toả quanh chỗ cắm
      for(let i=0;i<7;i++){ const an=i*0.9+X.seed, r=sz*(0.45+0.5*_xcH(X.seed+i)); ctx.beginPath(); ctx.moveTo(X.sx,X.sy); ctx.lineTo(X.sx+Math.cos(an)*r*0.5+3*u,X.sy+Math.sin(an)*r*0.22); ctx.lineTo(X.sx+Math.cos(an)*r,X.sy+Math.sin(an)*r*0.42); ctx.stroke(); } } }
  for(const S of mxScars) _xcScar(S,u);
  ctx.restore(); }
// ── VẼ TRÊN MEME ──
function _xcTendrils(cx,gy,R,Ht,t,a,u){   // SÉT ĐEN (anh 07/12: bản thân cong + gai trông như cây) → tia gấp khúc nhọn, lõi đen viền đỏ, chớp đổi hình mỗi 3 nhịp
  const fq=Math.floor(t/3); ctx.save(); ctx.lineCap='round'; ctx.lineJoin='miter';
  for(let i=0;i<5;i++){ const sd=fq*13.7+i*5.1; if(_xcH(sd)<0.28) continue;   // có nhịp tắt → nhấp nháy
    const an=(i/5)*Math.PI*2+_xcH(sd+1)*1.1, bx=cx+Math.cos(an)*R*0.8, by=gy+Math.sin(an)*R*0.32, out=Math.cos(an)>=0?1:-1, len=Ht*(0.55+0.5*_xcH(sd+2)), dir=-Math.PI/2+out*(0.35+0.6*_xcH(sd+3)), nS=7;
    const P=[[bx,by]]; let x=bx, y=by; for(let j=1;j<=nS;j++){ const st=len/nS, zz=(j%2?1:-1)*(0.5+0.9*_xcH(sd+j*1.3)); x+=Math.cos(dir)*st+Math.cos(dir+Math.PI/2)*zz*st*0.75; y+=Math.sin(dir)*st+Math.sin(dir+Math.PI/2)*zz*st*0.75; P.push([x,y]); }
    const fk=[], k0=2+Math.floor(_xcH(sd+9)*3); let fx=P[k0][0], fy=P[k0][1]; fk.push([fx,fy]); const fd=dir+out*(0.7+0.4*_xcH(sd+10));
    for(let j=1;j<=3;j++){ const st=len/nS*0.8, zz=(j%2?-1:1)*0.6; fx+=Math.cos(fd)*st+Math.cos(fd+Math.PI/2)*zz*st*0.6; fy+=Math.sin(fd)*st+Math.sin(fd+Math.PI/2)*zz*st*0.6; fk.push([fx,fy]); }
    const pl=(Q,lw,col)=>{ ctx.strokeStyle=col; ctx.lineWidth=lw; ctx.beginPath(); Q.forEach(([qx,qy],j)=>j?ctx.lineTo(qx,qy):ctx.moveTo(qx,qy)); ctx.stroke(); };
    const fl=0.75+0.25*_xcH(sd+7);
    pl(P,7*u,`rgba(255,25,70,${0.55*a*fl})`); pl(fk,4.5*u,`rgba(255,25,70,${0.5*a*fl})`);   // viền đỏ
    pl(P,3.2*u,`rgba(8,2,10,${a})`); pl(fk,2*u,`rgba(8,2,10,${a})`); }                     // lõi đen
  ctx.restore(); }
// 🌑 độ tối của màn (0..1) + độ ngả đỏ theo pha
function _xcDarkK(X){ if(X.ph==='chg'){ const k=X.t/XC_CHG; return [_xcE(_xcCl((X.t-XC_DK0)/(XC_DK1-XC_DK0))), _xcE(_xcCl((k-XC_BURST)/0.1))]; }
  if(X.ph==='slash'){ const h=X.t-(XC_WIND+XC_SWING); return [h<XC_IF1+XC_IF2?1:0, 1]; }   // tối tắt HẲN ngay sau khung trắng ② (khung va chạm = nhát cắt sáng)
  return [0,0]; }
// màn TỐI OM cả sân (anh 08/12): chỉ còn quầng sáng quanh Maxwell + kiếm; thanh máu + hồi chiêu vẽ lại NỔI trên lớp tối (luật thanh máu không biến mất)
function _xcDark(u){ for(const f of fighters){ const X=f._xc; if(!X || f.dead || f.type!=='maxwell') continue; const [D,R]=_xcDarkK(X); if(D<=0.01) continue;
    const sz=f.size, d=X.fl?-1:1, cx=f.x+d*sz*0.6, cy=f.y-sz*0.5, B=Math.max(W,H)*4, r0=sz*(1.1+0.4*R), r1=sz*(3.4+1.6*R);
    const c0=[6+30*R,2,10+4*R], g=ctx.createRadialGradient(cx,cy,r0,cx,cy,r1);
    g.addColorStop(0,`rgba(${c0[0]|0},${c0[1]},${c0[2]|0},${0.3*D})`); g.addColorStop(1,`rgba(${c0[0]|0},${c0[1]},${c0[2]|0},${0.9*D})`);
    ctx.save(); ctx.fillStyle=g; ctx.fillRect(-B,-B,B*2+W,B*2+H);
    if(R>0){ ctx.globalCompositeOperation='lighter'; const g2=ctx.createRadialGradient(cx,f.y+sz*0.6,0,cx,f.y+sz*0.6,r1*1.3); g2.addColorStop(0,`rgba(255,20,60,${0.28*R*D})`); g2.addColorStop(1,'rgba(255,0,40,0)');   // sàn hắt đỏ quanh chân khi cột sáng vọt lên
      ctx.fillStyle=g2; ctx.beginPath(); ctx.ellipse(cx,f.y+sz*0.6,r1*1.3,r1*0.5,0,0,Math.PI*2); ctx.fill(); }
    ctx.restore();
    if(!_duoHudOn()) for(const o of fighters){ const hb=o._hbLast; if(!hb || o.dead) continue;
      _hpBarPaint(hb.x,hb.hy,hb.bw,hb.h,{hp:Math.max(0,o.hp), max:o.maxHp, trail:Math.max(o.hp,o._hpTrail||o.hp), num:hb.n, sh:o._wzShield||0, ncol:(o._wzShield||0)>0?'#bbdefb':'#ffffff', col:ffa3Ctx?_teamColor(o.team):_hpCol(Math.max(0,o.hp)/o.maxHp)});
      _cdPaint(o,hb.x-hb.bw/2,hb.hy+hb.h+hb.h*0.45,hb.bw); }
    break; } }
// ✨ DỒN TỤ LỰC (anh 08/12, mẫu Saber): dải sáng tím-hồng + hạt vàng sinh ra KHẮP MÀN HÌNH (ngoài mép vào), xoáy cong rồi tăng tốc hút vào lưỡi kiếm.
//   Không lưu trạng thái: vị trí từng hạt tính thẳng từ nhịp (X.t) → nhẹ RAM, không đụng Math.random của trận.
function _xcGather(f,X,gx,gy,L,rot,u){ const T=X.ph==='chg'?X.t:XC_CHG+X.t, T1=XC_CHG+XC_WIND; if(T<XC_GA0) return;
  const sz=f.size, R0=Math.hypot(W,H)*0.62, cs=Math.cos(rot), sn=Math.sin(rot), sd=X.seed;
  const tgt=q=>{ const y=-L*(0.15+0.65*q); return [gx-sn*y, gy+cs*y]; };   // điểm trên lưỡi kiếm (q 0 = chắn, 1 = gần mũi)
  ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round'; ctx.lineJoin='round';
  // ① dải sáng (vệt cong có đuôi): sinh dày dần, mỗi dải sống 0.55–0.75s
  const P=_nlS(0.026), LIFE=_nlS(0.5), j0=Math.max(0,Math.floor((T-LIFE*1.25-XC_GA0)/P)), j1=Math.floor((Math.min(T,T1-_nlS(0.25))-XC_GA0)/P);
  for(let j=j0;j<=j1;j++){ const h=sd+j*7.31, born=XC_GA0+j*P, life=LIFE*(0.85+0.4*_xcH(h+1)), age=T-born; if(age<0 || age>life) continue;
    const th0=_xcH(h+2)*Math.PI*2, r0=R0*(0.5+0.55*_xcH(h+3)), sw=(_xcH(h+4)<0.5?1:-1)*(0.9+0.8*_xcH(h+5)), [tx,ty]=tgt(_xcH(h+6)), purple=_xcH(h+7)<0.55;
    const pos=p=>{ const e=Math.pow(p,1.45), r=r0*(1-e), th=th0+sw*(1-(1-p)*(1-p))*1.2; return [tx+Math.cos(th)*r, ty+Math.sin(th)*r*0.8]; };
    const p=age/life, tl=0.3, n=8, pts=[]; for(let i=0;i<=n;i++){ const q=Math.max(0,p-tl*i/n); pts.push(pos(q)); }
    const fa=Math.min(1,p*5)*(p>0.92?(1-p)/0.08:1), wd=(2.2+2.6*_xcH(h+8))*u*(0.6+0.8*p);
    for(const [lw,col,al] of [[wd*2.6,purple?'170,60,255':'255,40,110',0.28],[wd,purple?'235,190,255':'255,190,215',0.9]]){ ctx.strokeStyle=`rgba(${col},${al*fa})`; ctx.lineWidth=lw; ctx.beginPath(); pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.stroke(); }
    if(p>0.82){ const fl=(p-0.82)/0.18; ctx.fillStyle=`rgba(255,240,250,${0.8*(1-fl)})`; ctx.beginPath(); ctx.arc(tx,ty,(3+5*fl)*u,0,Math.PI*2); ctx.fill(); } }   // chớp nhỏ trên lưỡi kiếm lúc dải sáng chạm vào
  // ② hạt vàng (tàn lửa) lơ lửng khắp màn rồi bị hút vào — chậm hơn dải sáng
  const P2=_nlS(0.03), LIFE2=_nlS(1.1), i0=Math.max(0,Math.floor((T-LIFE2*1.3-XC_GA0)/P2)), i1=Math.floor((Math.min(T,T1-_nlS(0.35))-XC_GA0)/P2);
  for(let j=i0;j<=i1;j++){ const h=sd*1.7+j*3.97+100, born=XC_GA0+j*P2, life=LIFE2*(0.8+0.5*_xcH(h)), age=T-born; if(age<0 || age>life) continue;
    const p=age/life, e=Math.pow(p,2.6), x0=-W*0.05+W*1.1*_xcH(h+1), y0=-H*0.05+H*1.1*_xcH(h+2), [tx,ty]=tgt(_xcH(h+3)), wob=Math.sin(T*0.07+j)*sz*0.15*(1-e);
    const x=x0+(tx-x0)*e+wob, y=y0+(ty-y0)*e-sz*0.3*Math.sin(Math.PI*p)*(1-e), r=(1.3+1.6*_xcH(h+4))*u*(1-0.5*e), fa=Math.min(1,p*6)*(p>0.9?(1-p)/0.1:1)*(0.7+0.3*Math.sin(T*0.5+j*1.3));
    ctx.fillStyle=`rgba(255,190,70,${0.35*fa})`; ctx.beginPath(); ctx.arc(x,y,r*2.6,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=`rgba(255,240,190,${0.95*fa})`; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }
  // ③ lưỡi kiếm nóng dần theo lượng năng lượng hút vào
  const kk=_xcCl((T-XC_GA0)/(T1-XC_GA0)); if(kk>0){ const [bx,by]=tgt(0.5), Rg=L*(0.35+0.45*kk), g=ctx.createRadialGradient(bx,by,0,bx,by,Rg);
    g.addColorStop(0,`rgba(255,235,250,${0.45*kk})`); g.addColorStop(0.35,`rgba(255,60,140,${0.25*kk})`); g.addColorStop(1,'rgba(255,0,60,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(bx,by,Rg,0,Math.PI*2); ctx.fill(); }
  ctx.restore(); }
function _xcFlame(cx,gy,R,Hh,sx,sy,ph){ const N=16; ctx.beginPath();   // dáng NGỌN LỬA quanh người (đáy bầu dục trên sàn, 2 sườn gợn, đỉnh nhọn)
  for(let i=0;i<=12;i++){ const th=Math.PI*i/12; ctx.lineTo(cx+Math.cos(th)*R*sx, gy+Math.sin(th)*R*0.38*sy); }
  for(let i=0;i<=N;i++){ const v=i/N, w=R*sx*Math.pow(1-v,0.7)*(1+0.16*Math.sin(v*11-ph)); ctx.lineTo(cx-w, gy-Hh*sy*v); }
  for(let i=N;i>=0;i--){ const v=i/N, w=R*sx*Math.pow(1-v,0.7)*(1+0.16*Math.sin(v*11-ph+2.2)); ctx.lineTo(cx+w, gy-Hh*sy*v); } ctx.closePath(); }
function _xcSurround(f,k,t,u,gx){   // anh 07/12: aura BỐC LAN ra quanh người + SÓNG GỌN toả ra liên tục (viền lửa nở rộng · vòng sóng loang trên sàn)
  const a=_xcCl((k-0.08)/0.2); if(a<=0) return; const sz=f.size, cx=(f.x+gx)/2, gy=f.y+sz*0.6, R=sz*(0.95+0.7*k)+Math.abs(gx-f.x)*0.5, Hh=sz*(2.2+2.4*k),   // tâm giữa Maxwell và kiếm → trùm cả 2
    P=_nlS(0.25), life=_nlS(0.9);
  ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineJoin='round';
  for(const [sc,col,al] of [[1.25,'255,20,80',0.08],[1,'255,60,140',0.09],[0.72,'255,170,215',0.07]]){ ctx.fillStyle=`rgba(${col},${al*a})`; _xcFlame(cx,gy,R*sc,Hh*sc,1,1,t*0.45+sc*3); ctx.fill(); }   // lửa sáng mờ trùm người
  const t0=Math.round(XC_CHG*XC_BURST);   // (anh 08/12) sóng toả RA chỉ bắt đầu khi cột sáng vọt lên — lúc đang hút năng lượng VÀO thì không toả ra (rối, ngược chiều)
  for(let j=Math.max(Math.ceil(t0/P),Math.floor((t-life)/P));j<=Math.floor(t/P);j++){ const age=t-j*P; if(age<0 || age>life) continue; const e=_xcE(age/life), al=a*Math.pow(1-age/life,1.4);
    ctx.strokeStyle=`rgba(255,130,190,${0.75*al})`; ctx.lineWidth=2.6*u*(1-0.5*e); _xcFlame(cx,gy,R,Hh,1+2.2*e,1+0.85*e,j*1.9); ctx.stroke();   // sóng viền lửa nở ra
    ctx.strokeStyle=`rgba(255,90,150,${0.6*al})`; ctx.lineWidth=2*u; ctx.beginPath(); ctx.ellipse(cx,gy,R*(1.1+3*e),R*(1.1+3*e)*0.38,0,0,Math.PI*2); ctx.stroke(); }   // vòng sóng loang trên sàn
  ctx.restore(); }
function _xcAura(gx,gy,L,rot,k,kC,t,u){   // ⚔️ AURA GỒNG (anh 07/12 làm lại): lửa sáng ôm lưỡi kiếm (đỏ → hồng → lõi trắng, lưỡi lửa chạy từ chắn lên mũi) · đốm sáng bay lên · loé ngang chắn kiếm · cột sáng từ mũi
  const a=_xcCl((k-0.06)/0.22); if(a<=0) return; const tip=-L*XC_GRIP, base=-L*0.12, bw=L*0.045*(0.7+0.9*k), ext=L*(0.1+0.22*k)*(0.85+0.15*Math.sin(t*0.5)), N=30, top=tip-ext;
  ctx.save(); ctx.translate(gx,gy); ctx.rotate(rot); ctx.globalCompositeOperation='lighter'; ctx.lineJoin='round';
  const w=(q,sd)=>{ const env=Math.pow(Math.max(0,1-q),0.45)*(0.75+0.25*Math.min(1,q*5)); const fl=0.5+0.5*Math.sin(q*19-t*0.42+sd*2.1); return bw*env*(0.85+0.75*fl*fl*fl+0.22*Math.sin(q*7-t*0.21+sd)); };
  const shape=(sc)=>{ ctx.beginPath(); ctx.moveTo(0,base+bw*0.8*sc); for(let i=0;i<=N;i++){ const q=i/N; ctx.lineTo(w(q,1)*sc, base+(top-base)*q); } for(let i=N;i>=0;i--){ const q=i/N; ctx.lineTo(-w(q,-1)*sc, base+(top-base)*q); } ctx.closePath(); };
  for(const [sc,col,al] of [[2.6,'255,16,60',0.2],[1.8,'255,50,120',0.3],[1.15,'255,150,200',0.5],[0.6,'255,250,252',0.85]]){ ctx.fillStyle=`rgba(${col},${al*a})`; shape(sc); ctx.fill(); }
  for(let i=0;i<7;i++){ const ph=((t*2.4+i*41)%(L*0.95)), y=base-ph, x=Math.sin(t*0.09+i*2.3)*bw*(1.4+0.8*_xcH(i)), fa=a*Math.sin(Math.PI*ph/(L*0.95));   // đốm sáng bay lên dọc lưỡi
    ctx.fillStyle=`rgba(255,235,245,${0.9*fa})`; ctx.fillRect(x-1.2*u,y-5*u,2.4*u,10*u); }
  if(k>0.35){ const b=_xcCl((k-0.35)/0.25)*(0.75+0.25*Math.sin(t*0.7)), gy0=-L*0.14, sw=L*(0.45+0.35*k);   // loé ngang + sao 4 cánh ở chắn kiếm
    const g=ctx.createLinearGradient(-sw,0,sw,0); g.addColorStop(0,'rgba(255,40,100,0)'); g.addColorStop(0.5,`rgba(255,240,250,${0.9*b})`); g.addColorStop(1,'rgba(255,40,100,0)'); ctx.fillStyle=g; ctx.fillRect(-sw,gy0-1.6*u,sw*2,3.2*u);
    const r=L*0.1*b; ctx.fillStyle=`rgba(255,255,255,${0.95*b})`; ctx.beginPath(); ctx.moveTo(0,gy0-r); ctx.quadraticCurveTo(0,gy0,r*0.55,gy0); ctx.quadraticCurveTo(0,gy0,0,gy0+r); ctx.quadraticCurveTo(0,gy0,-r*0.55,gy0); ctx.quadraticCurveTo(0,gy0,0,gy0-r); ctx.fill(); }
  ctx.restore(); }
function _xcPillar(gx,gy,len,L,kC,t,u){ if(kC<=0) return; const tip=-L*XC_GRIP, PW=L*0.05*(0.5+kC), a=Math.min(1,kC*2.5), y1=-len, N=20;   // cột sáng từ mũi kiếm vọt lên, mép gợn
  if(y1>=tip) return; ctx.save(); ctx.translate(gx,gy); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=a;
  const g=ctx.createLinearGradient(-PW*2.4,0,PW*2.4,0); g.addColorStop(0,'rgba(255,20,70,0)'); g.addColorStop(0.28,'rgba(255,40,110,0.45)'); g.addColorStop(0.43,'rgba(255,160,205,0.8)'); g.addColorStop(0.5,'rgba(255,255,255,1)'); g.addColorStop(0.57,'rgba(255,160,205,0.8)'); g.addColorStop(0.72,'rgba(255,40,110,0.45)'); g.addColorStop(1,'rgba(255,20,70,0)');
  ctx.fillStyle=g; ctx.beginPath(); for(let i=0;i<=N;i++){ const q=i/N, y=tip+(y1-tip)*q, e=Math.sin(Math.PI*Math.min(1,q*1.1+0.05))**0.4; ctx.lineTo(PW*2.4*e*(0.85+0.15*Math.sin(q*14-t*0.6)), y); }
  for(let i=N;i>=0;i--){ const q=i/N, y=tip+(y1-tip)*q, e=Math.sin(Math.PI*Math.min(1,q*1.1+0.05))**0.4; ctx.lineTo(-PW*2.4*e*(0.85+0.15*Math.sin(q*14-t*0.6+1.7)), y); } ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,0.7)'; for(let i=0;i<4;i++){ const ph=((t*9+i*97)%(tip-y1)), y=tip-ph; ctx.fillRect(-1*u+(i-1.5)*PW*0.5,y-14*u,2*u,28*u); }   // vạch sáng chạy lên trong cột
  ctx.restore(); }
function _xcCrescent(gx,gy,L,a0,a1,al,u){ if(al<=0.01) return; const N=20, R1=L*0.92, TH=L*0.76, out=[], inn=[];   // (anh 08/12) vệt vung dày gấp đôi a0=a0+(a1-a0)*0.5;   // chỉ nửa cung gần lưỡi kiếm (cung đủ to quá, lấn tên trận)   // vệt vung kiếm TRĂNG KHUYẾT: dày dần về phía lưỡi, mép ngoài trắng sắc
  for(let j=0;j<=N;j++){ const q=j/N, an=a0+(a1-a0)*q-Math.PI/2, th=TH*Math.pow(q,1.6); out.push([gx+Math.cos(an)*R1,gy+Math.sin(an)*R1]); inn.push([gx+Math.cos(an)*(R1-th),gy+Math.sin(an)*(R1-th)]); }
  const shape=()=>{ ctx.beginPath(); out.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); for(let i=N;i>=0;i--) ctx.lineTo(inn[i][0],inn[i][1]); ctx.closePath(); };
  ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=al; const gr=ctx.createRadialGradient(gx,gy,R1-TH,gx,gy,R1);
  gr.addColorStop(0,'rgba(255,20,70,0)'); gr.addColorStop(0.45,'rgba(255,40,100,0.45)'); gr.addColorStop(0.8,'rgba(255,150,190,0.85)'); gr.addColorStop(1,'rgba(255,255,255,1)'); ctx.fillStyle=gr; shape(); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.95)'; ctx.lineWidth=4.8*u; ctx.lineCap='round'; ctx.beginPath(); out.slice(Math.floor(N*0.3)).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.stroke(); ctx.restore(); }
function _xcFan(f,X,h,u){ const S=X.scar; if(!S) return; const g=_xcScarGeo(S), C=g.C, n=g.n, sz=g.sz, h0=XC_IF1+XC_IF2-1;
  const fr=_xcE(_xcCl((h-h0)/_nlS(0.15))), kf=_xcCl((h-h0)/XC_FAN), a=Math.pow(1-_xcCl((kf-0.12)/0.88),1.6); if(fr<=0 || a<=0.01) return;
  const m=Math.max(1,Math.ceil(n*fr)), fl=Math.floor(h/2), H0=sz*6.8, hg=[];   // (anh 08/12) nhát chém TO GẤP ĐÔI: màn sáng 3.4 → 6.8 × size
  for(let i=0;i<=m;i++){ const q=i/n, bh=Math.max(0,fr-q), tp=Math.min(1,q/0.08); hg.push(H0*a*tp*(0.3+0.7*Math.exp(-bh*6))*(0.8+0.4*_xcH(i*3.3+fl*1.7))); }
  const cur=(hm)=>{ ctx.beginPath(); for(let i=0;i<=m;i++) i?ctx.lineTo(C[i][0],C[i][1]):ctx.moveTo(C[i][0],C[i][1]); for(let i=m;i>=0;i--) ctx.lineTo(C[i][0],C[i][1]-hg[i]*hm); ctx.closePath(); };
  ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round'; ctx.lineJoin='round';
  ctx.strokeStyle=`rgba(255,40,90,${0.35*a})`; ctx.lineWidth=sz*1.8; ctx.beginPath(); for(let i=0;i<=m;i++) i?ctx.lineTo(C[i][0],C[i][1]):ctx.moveTo(C[i][0],C[i][1]); ctx.stroke();   // sàn loé sáng dọc vết
  for(const [hm,col] of [[1,'255,25,75,0.26'],[0.66,'255,70,130,0.34'],[0.38,'255,170,210,0.5'],[0.16,'255,245,250,0.85'],[0.05,'255,255,255,1']]){ ctx.fillStyle=`rgba(${col})`; cur(hm); ctx.fill(); }   // MÀN SÁNG dựng đứng: chân trắng chói → đỉnh đỏ mờ
  ctx.lineWidth=3.2*u; for(let i=1;i<=m;i+=2){ const r=_xcH(i*9.1+fl*3.7); if(r<0.35) continue; const [x,y]=C[i], t=hg[i]*(1.05+0.6*r);   // tia sáng vọt thẳng lên
    ctx.strokeStyle=`rgba(255,${200+Math.round(55*r)},230,${0.7*a})`; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y-t); ctx.stroke(); }
  if(fr<1 || kf<0.3){ const [x,y]=C[m], R=sz*(2.6+1.0*_xcH(fl)), gr=ctx.createRadialGradient(x,y-sz*0.4,0,x,y-sz*0.4,R);   // đầu sóng chói
    gr.addColorStop(0,`rgba(255,255,255,${0.95*a})`); gr.addColorStop(0.35,`rgba(255,120,170,${0.6*a})`); gr.addColorStop(1,'rgba(255,30,80,0)'); ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(x,y-sz*0.4,R,0,Math.PI*2); ctx.fill(); }
  ctx.restore(); }
function _xcImpact(f,X,h,u){ const B=Math.max(W,H)*4, sil=(col,dx)=>{ for(const o of fighters) if(!o.dead) _bxdSil(o,col,1,dx,0); };
  ctx.save();
  if(h<XC_IF1){ ctx.fillStyle='#050208'; ctx.fillRect(-B,-B,B*2+W,B*2+H);   // ① CHẺ ĐÔI theo đường chém: 1 nửa đen · 1 nửa trắng · ranh giới răng cưa viền đỏ
    ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(X.ang); const pts=[]; for(let x=-B;x<=B;x+=12*u) pts.push([x,(_xcH(x*0.37+X.seed)*2-1)*7*u]);
    ctx.fillStyle='#ffffff'; ctx.beginPath(); ctx.moveTo(-B,B); for(const p of pts) ctx.lineTo(p[0],p[1]); ctx.lineTo(B,B); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='#ff1238'; ctx.lineWidth=5*u; ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.stroke(); ctx.restore();
    sil('#ff1238',2.5*u); sil('#000000',0); }
  else if(h<XC_IF1+XC_IF2){ ctx.fillStyle='#ffffff'; ctx.fillRect(-B,-B,B*2+W,B*2+H); sil('#ff1238',-2.5*u); sil('#ff1238',2.5*u); sil('#000000',0); }   // ② nền trắng · bóng đen viền đỏ
  else { ctx.globalAlpha=0.85*(1-(h-XC_IF1-XC_IF2)/XC_IF3); ctx.fillStyle='#ffffff'; ctx.fillRect(-B,-B,B*2+W,B*2+H); }   // ③ trắng tắt dần
  ctx.restore(); }
function _xcFxDraw(u){ if(!mxXcFx.length) return; ctx.save(); ctx.lineCap='round';
  for(const p of mxXcFx){ if((p.dl||0)>0) continue; const fa=Math.min(1,(p.T-p.t)/10);
    if(p.k==='ember'){ ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=`rgba(255,205,80,${0.9*fa})`; ctx.lineWidth=2*u; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-p.vx*3,p.y-p.vy*3); ctx.stroke(); }
    else if(p.k==='spark'){ ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=`rgba(255,226,120,${fa})`; ctx.lineWidth=2.2*u; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-p.vx*2.5,p.y-p.vy*2.5); ctx.stroke(); }
    else if(p.k==='dust'){ ctx.globalCompositeOperation='source-over'; const r=p.s*(1+p.t/p.T); ctx.fillStyle=`rgba(150,120,140,${0.3*(1-p.t/p.T)})`; ctx.beginPath(); ctx.arc(p.x,p.y,r,0,Math.PI*2); ctx.fill(); }
    else if(p.k==='rock'){ ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=fa; const r=p.s/2;
      if(p.z>0.5){ ctx.fillStyle='rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(p.x,p.y,r*1.1,r*0.4,0,0,Math.PI*2); ctx.fill(); }
      ctx.save(); ctx.translate(p.x,p.y-p.z); ctx.rotate(p.rot); ctx.fillStyle='#2a1824'; ctx.beginPath(); ctx.moveTo(-r,-r*0.2); ctx.lineTo(-r*0.3,-r); ctx.lineTo(r,-r*0.5); ctx.lineTo(r*0.8,r*0.7); ctx.lineTo(-r*0.6,r); ctx.closePath(); ctx.fill();
      ctx.fillStyle='#6a4a60'; ctx.beginPath(); ctx.moveTo(-r,-r*0.2); ctx.lineTo(-r*0.3,-r); ctx.lineTo(r,-r*0.5); ctx.lineTo(r*0.1,-r*0.05); ctx.closePath(); ctx.fill(); ctx.restore(); ctx.globalAlpha=1; } }
  ctx.restore(); }
function _xcWorthy(f,X,u){   // anh 07/12: rút kiếm lên → chữ "HE'S WORTHY" bật ra (nảy vào 0.12s, đứng, mờ dần 0.3s cuối)
  const T=_nlS(1.4), t=X.t, kp=_xcCl(t/_nlS(0.12)), sc=1+0.45*(1-_xcE(kp)), al=Math.min(kp*1.5,1)*(1-_xcCl((t-(T-_nlS(0.3)))/_nlS(0.3)));
  if(al<=0.01) return; const fs=26*u, x=W/2, y=Math.max(f.y-f.size*2.7, H*0.16);
  ctx.save(); ctx.translate(x,y); ctx.scale(sc,sc); ctx.globalAlpha=al; ctx.font=`bold ${Math.round(fs)}px "Press Start 2P",monospace`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
  ctx.fillStyle='rgba(0,0,0,0.55)'; ctx.fillText("HE'S WORTHY",3*u,4*u);
  ctx.strokeStyle='#ff1438'; ctx.lineWidth=7*u; ctx.strokeText("HE'S WORTHY",0,0); ctx.fillStyle='#fff6d8'; ctx.fillText("HE'S WORTHY",0,0); ctx.restore(); }
let _xcSeenS=-1;
function _xcDrawOver(){ const u=W/480;
  // ⏯️ hạ gục xong game NGỪNG cập nhật meme (chỉ còn vẽ + máy quay) → phần SAU cú chém thấy bộ đếm đứng ở hình vẽ trước thì tự chạy tiếp theo từng hình, không kẹt ở khung chẻ đôi
  let stall=false; for(const f of fighters){ const X=f._xc; if(!X || X.ph!=='slash' || X.t<XC_WIND+XC_SWING) continue; if(X.t===X._seen){ X.t++; stall=true; if(X.t>=XC_WIND+XC_SWING+XC_IF1+XC_IF2+XC_FAN){ for(const o of fighters) if(o._xcPin===f) o._xcPin=null; f._xc=null; continue; } } X._seen=X.t; }
  if(stall || (_xcSeenS===mxScars.reduce((a,S)=>a+S.t,0) && mxScars.some(S=>S.t<_nlS(2.5)))) _xcFxTick();   // vết xẻ đang nguội mà nhịp đứng → nguội tiếp theo hình vẽ
  _xcSeenS=mxScars.reduce((a,S)=>a+S.t,0); _xcDark(u); _xcFxDraw(u);
  for(const f of fighters){ const X=f._xc; if(!X || f.dead || f.type!=='maxwell') continue; const sz=f.size, d=X.fl?-1:1;
    if(X.ph==='fly'){ const k=X.t/XC_FLY, e=_xcE(k), L=X.L0, [ex,ey]=_xcStuckGrip(X,L,X.sink0), x=X.fx0+(ex-X.fx0)*e, y=X.fy0+(ey-X.fy0)*e-Math.sin(Math.PI*k)*H*0.2, rot=Math.PI+(1-e)*Math.PI*4*X.sd;
      ctx.save(); ctx.fillStyle='rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(X.fx0+(X.sx-X.fx0)*e, f.y+sz*0.6+(X.sy-f.y-sz*0.6)*e, sz*0.5, sz*0.16, 0,0,Math.PI*2); ctx.fill(); ctx.restore();
      if(k>0.85){ ctx.save(); ctx.beginPath(); ctx.rect(X.sx-L*2,X.sy-L*3,L*4,L*3); ctx.clip(); _xcSword(x,y,L,rot,0.3,0,1); ctx.restore(); } else _xcSword(x,y,L,rot,0.3,0,1); }
    else if(X.ph==='stuck' || X.ph==='go' || X.ph==='pull'){ const P=X.ph==='pull'?_xcPull(X):{n:0,jerk:0}, L=X.L0, sink=X.sink0*(1-0.16*P.n-0.06*P.jerk), [gx,gy]=_xcStuckGrip(X,L,sink), jit=X.ph==='pull'?Math.sin(X.t*1.3)*0.045:0;
      ctx.save(); ctx.beginPath(); ctx.rect(X.sx-L*2,X.sy-L*3,L*4,L*3); ctx.clip(); _xcSword(gx+jit*sz*0.4,gy,L,Math.PI+jit,0.25+0.15*Math.sin(X.t*0.12)+(X.ph==='pull'?0.25*P.jerk:0),0,1); ctx.restore(); }
    else if(X.ph==='chg'){ const k=X.t/XC_CHG, L=X.L0*(1+1.7*_xcE(k)), kf=_xcE(X.t/XC_FLIP), [hx,hy]=_xcHandGrip(f,X,L), [sx0,sy0]=_xcStuckGrip(X,X.L0,0), gx=sx0+(hx-sx0)*kf, gy=sy0+(hy-sy0)*kf-Math.sin(Math.PI*kf)*sz*0.8, rot=Math.PI*(1-kf)*(-X.sd);
      const aB=_xcCl((k-0.25)/0.12), kC=_xcCl((k-XC_BURST)/(1-XC_BURST));   // (anh 08/12) cột sáng chỉ vọt lên SAU khi tụ xong (k 0.78)
      if(kC>0) _xcPillar(gx,gy,Math.min(L*1.15+kC*H*0.45, gy+W*0.03),L,kC,X.t,u);   // cột sáng: đỉnh dừng ngay dưới tên tiêu đề (không đè chữ)
      if(aB>0) _xcTendrils(f.x,f.y+sz*0.6,sz*1.25,sz*(1.2+1.6*_xcE((k-0.25)/0.5)),X.t,aB,u);
      _xcGather(f,X,gx,gy,L,rot,u);
      _xcSurround(f,k,X.t,u,gx); _xcAura(gx,gy,L,rot,k,kC,X.t,u); _xcSword(gx,gy,L,rot,0.12+0.3*k,kC*0.45,1);
      if(X.t<_nlS(1.4)) _xcWorthy(f,X,u); }
    else if(X.ph==='slash'){ const L=X.L0*2.7, [gx,gy]=_xcHandGrip(f,X,L), h=X.t-(XC_WIND+XC_SWING); if(h>=XC_IF1+XC_IF2+XC_FAN) continue;
      let rot; if(X.t<XC_WIND) rot=X.r0*_xcE(X.t/XC_WIND); else if(h<0) rot=X.r0+(X.r1-X.r0)*_xcE((X.t-XC_WIND)/XC_SWING); else rot=X.r1;
      if(X.t<XC_WIND){ const k=X.t/XC_WIND, tx=gx+Math.sin(rot)*L*XC_GRIP, ty=gy-Math.cos(rot)*L*XC_GRIP;   // lặng 1 nhịp: chấm đỏ loé ở mũi kiếm
        _xcGather(f,X,gx,gy,L,rot,u);
        _xcSword(gx,gy,L,rot,0.5,0.2,1); ctx.save(); ctx.globalCompositeOperation='lighter'; const g=ctx.createRadialGradient(tx,ty,0,tx,ty,sz*0.9); g.addColorStop(0,`rgba(255,90,120,${0.95*k})`); g.addColorStop(0.3,`rgba(255,20,60,${0.6*k})`); g.addColorStop(1,'rgba(255,0,40,0)');
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(tx,ty,sz*0.9,0,Math.PI*2); ctx.fill(); ctx.fillStyle=`rgba(255,120,150,${0.9*k})`; ctx.fillRect(tx-sz*2.2*k,ty-1.2*u,sz*4.4*k,2.4*u); ctx.restore(); }
      else if(h<0){ _xcCrescent(gx,gy,L,X.r0,rot,1,u); _xcSword(gx,gy,L,rot,0.6,0.6,1); }   // vệt vung trăng khuyết
      else { const kf=_xcCl((h-XC_IF1-XC_IF2)/XC_FAN); if(h>=XC_IF1+XC_IF2-1){ _xcFan(f,X,h,u); _xcCrescent(gx,gy,L,X.r0,X.r1,1-_xcCl(kf/0.1),u); } _xcSword(gx,gy,L,rot,0.6*(1-kf),0.6*(1-kf),1-_xcE(kf));
        if(h<XC_IF1+XC_IF2+XC_IF3) _xcImpact(f,X,h,u); } } } }
