// ===================== 🥷 NINJA CAT — "Don't look into its eyes." =====================
// Gần: rút kiếm KUSANAGI (kiếm thẳng của Sasuke: lưỡi chokuto thẳng 1 cạnh, chắn kiếm nhỏ, chuôi đen quấn chéo trắng) chém 1 nhát
// vòng cung rồi tra kiếm lại (ảnh đã có chuôi kiếm sau lưng nên kiếm chỉ hiện lúc chém). Xa: ném kunai bay thẳng.
// 👁️ MANGEKYOU (ảo thuật): lần đầu tụt ≤60% và ≤30% máu → nạp 1 lần. Đòn TRÚNG tiếp theo (không tính cháy/độc, không tính
//    dame thật/kết liễu) xuyên qua như khói: biểu tượng Mangekyou Sharingan hiện sau lưng, nó tan thành khói → hiện ra SAU LƯNG
//    địch đâm kiếm xuyên qua (200). Đâm xong là xong, đánh tiếp bình thường từ chỗ đó.
const NJ_SHARINGAN_IMG=new Image(); NJ_SHARINGAN_IMG.src='assets/img/ninjacat/NJ_SHARINGAN.webp';
const NJ_GEN_VANISH=30, NJ_GEN_STAB=26, NJ_GEN_STAB_HIT=6, NJ_GEN_DMG=150, NJ_GEN_FREEZE=45, NJ_GEN_BLADE=2.1, NJ_GEN_TIP=1.25;   // dài lưỡi = 2.1×thân Ninja · mũi lòi ra tới 1.25×thân địch tính từ tâm   // 45 frame = 0.75s đứng hình lúc đâm
// ===================== 💻 CAT.EXE — "Cat.exe has stopped working" (anh 23/11) =====================
// Không đánh thường: chỉ HÚC (55). Mỗi va chạm ĐỊCH hoặc TƯỜNG +20% RAM (thanh dưới chân).
// • (anh 23/11: CHỈ lúc NOT RESPONDING mới lag — RAM ≥50% không còn lag) RỚT KHUNG HÌNH: vị trí THẬT chạy ngầm (gx,gy), thân hiện (x,y) chỉ cập nhật mỗi 0.3s → giật cóc. Có nhịp giật LÙI
//   (về hẳn chỗ cũ), sát tường có nhịp lag văng RA NGOÀI sân rồi giật về; hết lag lúc đang ở ngoài → rơi xuống vũ trụ = thua thẳng
//   (_susEject) — 'hết lag' = hết Not Responding. Va chạm tính theo thân đang HIỆN → con lao / đạn nhắm vào ảnh đang khựng.
// • Ai va vào nó lúc đang lag / ngáo → MÉO MẶT kiểu filter đấm mặt (video anh gửi 23/11): mỗi cú 1 vết lõm vĩnh viễn + bầm đỏ,
//   càng đánh càng méo (_cxDent / _cxDented — bẻ điểm ảnh của chính ảnh meme, không vẽ thêm gì).
// • RAM 100% → NOT RESPONDING 10s: ảnh ngáo + loé sáng sau đầu (vẽ code), lao thẳng nhanh, cứ 0.6s để lại 1 bản sao treo hình
//   (giữ 3) — địch đâm vào bị nảy như tường + dame; mọi cú húc KHÔNG gây dame ngay mà treo Loading… trên đầu địch, hết giờ nổ dồn
//   + 20% sát thương chuẩn rồi về mặt nghiêm túc, RAM 0. (2 mốc 10s / 4s trong mô tả của anh vênh nhau → em chọn 10s, chỉnh CX_NR_T)
const CX_TPS=60*GAME_SPEED*TIME_SCALE;
const CX_RAM_HIT=20, CX_RAM_CD=Math.round(0.35*CX_TPS), CX_LAG_AT=50, CX_STEP=Math.round(0.3*CX_TPS);
const CX_BACK_P=0.22, CX_OUT_P=0.1, CX_STAY_P=0.25;   // mỗi nhịp lag: giật lùi · văng ra ngoài (khi sát tường) · đang ở ngoài thì kẹt thêm 1 nhịp
const CX_DMG=55, CX_NR_DMG=65, CX_GHOST_DMG=45, CX_HIT_CD=Math.round(0.5*CX_TPS), CX_BONUS=0.2;
const CX_NR_T=Math.round(10*CX_TPS), CX_NR_SPD=0.6, CX_GHOST_EVERY=Math.round(0.6*CX_TPS), CX_GHOST_N=3;
const CX_FALL_T=Math.round(1.4*CX_TPS), CX_DENT_MAX=10;
const CX_FR=['CX_RUN','CX_NR'].map(n=>{ const im=new Image(); im._noMask=true;
  im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.src='assets/img/catexe/'+n+'.webp'; return im; });   // 2 ảnh cùng khổ, cùng khung cắt → đổi dạng không nhảy cỡ
let cxGhosts=[], cxFx=[];
const _cxH=a=>{ const s=Math.sin(a*127.1+311.7)*43758.5453; return s-Math.floor(s); };   // băm theo tick (hiệu ứng nhìn — không đụng Math.random)
function _cxS(f){ return f._cx||(f._cx={ram:0,ramCD:0,nr:0,lag:false,step:CX_STEP,fx:f.x,fy:f.y,gx:f.x,gy:f.y,hist:[],out:0,fall:0,fvx:0,fvy:0,gT:0,trail:[],flare:0,glitch:0}); }
function _cxNR(f){ return !!(f && f._cx && f._cx.nr>0); }
function _cxLagOn(f){ const C=f && f._cx; return !!(C && !f.dead && C.nr>0 && !C.fall); }   // anh 23/11: CHỈ lúc ngáo (Not Responding) mới giật lag
function _cxFoes(f){ const out=[]; for(const o of fighters) if(o.team!==f.team && !o.dead && o.hp>0 && !_sdGone(o)) out.push(o); for(const u of _summonFoes(f.team)) out.push(u); return out; }
function _cxDmg(o,d,src,isTrue){ if(!o || o.dead || o.hp<=0) return; if(fighters.includes(o)) o.takeDamage(d,src,false,false,'',null,false,!!isTrue); else _summonTakeDamage(o,d,src,false,false); }
// ⏱️ update(): đang lag thì chạy logic ở vị trí THẬT rồi trả thân về chỗ đang hiện
function _cxUpdate(f){ const C=_cxS(f);
  if(C.fall){ _cxFallTick(f); return; }
  if(!_cxLagOn(f)){ if(C.lag && _cxLagEnd(f)) return; return f._updateCore(); }
  if(!C.lag){ C.lag=true; C.fx=C.gx=f.x; C.fy=C.gy=f.y; C.step=CX_STEP; C.hist=[]; C.out=0; }
  if(!C.out){ C.gx+=f.x-C.fx; C.gy+=f.y-C.fy; }   // bị va / bị đẩy trúng thân đang hiện → dời cả đường thật theo
  f.x=C.gx; f.y=C.gy;
  f._updateCore();
  if(f.dead || C.fall) return;
  if(!_cxLagOn(f)){ C.gx=f.x; C.gy=f.y; _cxLagEnd(f); return; }   // hết ngáo trong tick này
  C.gx=f.x; C.gy=f.y;
  if(--C.step<=0){ C.step=CX_STEP; _cxLagStep(f); if(C.fall) return; }
  f.x=C.fx; f.y=C.fy;
}
// hết lag (hết Not Responding): đang ở ngoài sân → rơi xuống vũ trụ; trong sân → thân về đúng chỗ thật
function _cxLagEnd(f){ const C=f._cx; C.lag=false;
  if(C.out && !f.dead){ _cxFallStart(f); return true; }
  C.out=0; if(!f.dead){ f.x=C.gx; f.y=C.gy; } return false; }
function _cxLagStep(f){ const C=f._cx, s=f.size;
  C.glitch=Math.max(C.glitch,5);
  if(C.out){ const r=Math.random();
    if(r<CX_STAY_P) return;             // kẹt ngoài thêm 1 nhịp
    C.out=0; C.fx=C.gx; C.fy=C.gy; return; }      // giật về
  C.hist.push([C.gx,C.gy]); if(C.hist.length>4) C.hist.shift();
  const r=Math.random(), walls=[[C.gx,0],[W-C.gx,1],[C.gy,2],[H-C.gy,3]].sort((a,b)=>a[0]-b[0]);
  if(r<CX_BACK_P && C.hist.length>=3){ const p=C.hist[0]; C.gx=C.fx=p[0]; C.gy=C.fy=p[1]; C.hist=[]; }   // ⏪ giật LÙI về chỗ cũ thật
  else if(r<CX_BACK_P+CX_OUT_P && walls[0][0]<s*2.4){ const k=s*(1.05+Math.random()*0.5), w=walls[0][1];   // 🌌 lag văng ra ngoài sân
    C.fx=w===0?-k:w===1?W+k:C.gx; C.fy=w===2?-k:w===3?H+k:C.gy; C.out=1+w; }
  else { C.fx=C.gx; C.fy=C.gy; }
}
function _cxFallStart(f){ const C=f._cx; if(C.fall || f.dead) return;
  C.fall=1; C.lag=false; f.x=C.fx; f.y=C.fy; f.vx=0; f.vy=0;
  const w=(C.out||1)-1; C.fvx=w===0?-1:w===1?1:0; C.fvy=w===2?-1:w===3?1:0.35;
  if(C.nr>0) _cxRecover(f);
  playSample('cx_shutdown',0.85); addShake(4,8);
  floatTexts.push({x:f.x,y:f.y-f.size-30,text:'Cat.exe has stopped working',color:'#90caf9',life:80,big:true});
  _cxHuhStart(f);
}
// ❓ (anh 02/12) Cat.exe rơi xuống vũ trụ → máy ZOOM NHANH vào đối thủ, 3 dấu ? hiện lần lượt trên đầu, ngơ ngác khó hiểu.
//    Chỉ đổi máy quay + vẽ thêm (không đụng diễn biến / Math.random). Xem 0.45s đầu cú rơi rồi mới cắt máy sang.
let cxHuh=null;
const CX_HUH_IN=Math.round(0.45*CX_TPS), CX_HUH_T=Math.round(2.9*CX_TPS), CX_HUH_Z=2.25;
function _cxHuhStart(f){ if(!_camActive()) return; const o=_findClosestEnemy(f.team,f.x,f.y); if(!o || !fighters.includes(o)) return; cxHuh={f,o,t0:tick}; }
function _cxHuhCam(){ return !!(cxHuh && cxHuh.o && !cxHuh.o.dead && tick-cxHuh.t0>=CX_HUH_IN && tick-cxHuh.t0<CX_HUH_T); }
function _cxHuhTitleA(){ if(!cxHuh || !cxHuh.o || cxHuh.o.dead) return 1; const e=tick-cxHuh.t0-CX_HUH_IN, F=Math.round(0.2*CX_TPS), B=Math.round(0.35*CX_TPS);
  if(e<0) return 1; if(e<F) return 1-e/F; const r=e-(CX_HUH_T-CX_HUH_IN); return r<0?0:Math.min(1,r/B); }
function _cxHuhDraw(){ if(!cxHuh || !cxHuh.o || cxHuh.o.dead) return; const o=cxHuh.o, e=tick-cxHuh.t0-CX_HUH_IN-Math.round(0.15*CX_TPS);
  const FO=Math.round(0.3*CX_TPS), end=CX_HUH_T-CX_HUH_IN; if(e<0 || e>end+FO) return;
  const s=o.size, a=e>end?1-(e-end)/FO:1, gap=Math.round(0.11*CX_TPS), pop=Math.round(0.13*CX_TPS), base=o.y-s*1.05-44;
  ctx.save(); ctx.textAlign='center'; ctx.textBaseline='alphabetic'; ctx.lineJoin='round';
  for(let i=0;i<3;i++){ const u=(e-i*gap)/pop; if(u<0) continue;
    const k=u>=1?1:1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2);   // bật ra kiểu easeOutBack (vượt rồi về)
    const fs=Math.round(s*(i===1?0.78:0.6)), x=o.x+(i-1)*s*0.5, y=base-(i===1?s*0.16:0)+Math.sin((tick+i*17)*0.11)*2.2, rot=(i-1)*0.28+Math.sin((tick+i*29)*0.07)*0.05;
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(k,k); ctx.globalAlpha=a;
    ctx.font=`900 ${fs}px "Nunito","Arial Rounded MT Bold",sans-serif`;
    ctx.lineWidth=Math.max(4,fs*0.16); ctx.strokeStyle='#14121f'; ctx.strokeText('?',0,0);
    ctx.fillStyle='#ffffff'; ctx.fillText('?',0,0); ctx.restore(); }
  ctx.restore(); }
function _cxFallTick(f){ const C=f._cx; f.vx=0; f.vy=0; C.fall++;
  f.x+=C.fvx*0.5; f.y+=C.fvy*0.5+0.15;
  if(C.fall>=CX_FALL_T){ C.fall=CX_FALL_T; f._fellAway=true; _susEject(f, f.enemy||null); }
}
// 🧠 +RAM mỗi va chạm (địch / tường) — đầy 100% thì sập (đang ở ngoài sân thì rơi luôn)
function _cxRam(f){ const C=_cxS(f); if(f.dead || C.nr>0 || C.fall || C.ramCD>0) return;
  C.ramCD=CX_RAM_CD; C.ram=Math.min(100,C.ram+CX_RAM_HIT);
  if(C.ram>=100) _cxCrash(f); }
function _cxCrash(f){ const C=f._cx;
  C.nr=CX_NR_T; C.lag=false; C.out=0; C.gT=0; C.trail=[]; C.flare=Math.round(0.8*CX_TPS); C.glitch=Math.round(0.45*CX_TPS);
  const e=_findClosestEnemy(f.team,f.x,f.y), a=e?Math.atan2(e.y-f.y,e.x-f.x):Math.random()*Math.PI*2, sp=f.topSpeed*CX_NR_SPD;
  f.vx=Math.cos(a)*sp; f.vy=Math.sin(a)*sp; f._lastAngle=a;
  playSample('cx_error',0.9); addShake(6,10); f.flash=Math.max(f.flash||0,10);
  floatTexts.push({x:f.x,y:f.y-f.size-36,text:'NOT RESPONDING',color:'#90caf9',life:60,big:true});
}
// 📦 hết Not Responding (hoặc chết / rơi giữa chừng): mọi gói dame đang treo nổ dồn + 20% sát thương chuẩn
function _cxRecover(f){ const C=f._cx; C.nr=0; C.ram=0; C.glitch=Math.round(0.35*CX_TPS); C.trail=[];
  cxGhosts=cxGhosts.filter(g=>g.f!==f);
  let any=false;
  for(const o of [...fighters, ..._summonFoes(f.team)]){ if(!o || o._cxPendSrc!==f || !(o._cxPend>0)) continue;
    const d=Math.round(o._cxPend); o._cxPend=0; o._cxPendSrc=null; if(o.dead || o.hp<=0) continue; any=true;
    _cxDmg(o,d,f,false); if(!o.dead && o.hp>0) _cxDmg(o,Math.max(1,Math.round(d*CX_BONUS)),f,true);
    cxFx.push({k:'burst',x:o.x,y:o.y,r:(o.size||20)*1.5,t:0,T:Math.round(0.5*CX_TPS)}); }
  if(any){ playSample('cx_crit',0.9); addShake(8,12); }
}
function _cxPendAdd(o,f,d){ o._cxPend=(o._cxPend||0)+d; o._cxPendSrc=f; o._cxPendT=tick; }
// 🥊 vết lõm trên mặt kẻ bị va (toạ độ theo KHUNG ẢNH 0..1 → ảnh lật / đổi tư thế vết vẫn dính đúng chỗ)
function _cxDent(o,ax,ay){ if(!fighters.includes(o) || o.dead) return; o._cxSqT=tick;
  const A=o._cxDents||(o._cxDents=[]); if(A.length>=CX_DENT_MAX) return;
  let dx=o.x-ax, dy=o.y-ay; const L=Math.hypot(dx,dy)||1; dx/=L; dy/=L;
  if(o._lastSprite && o._lastSprite.fl) dx=-dx;   // ảnh đang vẽ lật ngang
  const h1=_cxH(tick*0.37+A.length*7.1), h2=_cxH(tick*0.61+A.length*3.3), h3=_cxH(tick*0.13+A.length*5.9);
  A.push({u:Math.max(0.22,Math.min(0.78,0.5-dx*0.2+(h1-0.5)*0.14)), v:Math.max(0.16,Math.min(0.6,0.33-dy*0.12+(h2-0.5)*0.14)), dx, dy, r:0.15+h3*0.06, m:0.32});
}
function _cxWarpApply(D,w,h,cr,d){
  const S=Math.min(cr.sw,cr.sh), R=d.r*S, cx=cr.sx+d.u*cr.sw, cy=cr.sy+d.v*cr.sh, px=d.dx*d.m*R, py=d.dy*d.m*R, R2=R*R;
  const x0=Math.max(0,Math.floor(cx-R)), x1=Math.min(w-1,Math.ceil(cx+R)), y0=Math.max(0,Math.floor(cy-R)), y1=Math.min(h-1,Math.ceil(cy+R));
  const out=D.data, src=out.slice();
  for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const ex=x-cx, ey=y-cy, q=(ex*ex+ey*ey)/R2; if(q>=1) continue;
    const k=(1-q)*(1-q), pin=1+0.2*k;   // đẩy theo hướng cú đấm + co về tâm vết → lõm, méo
    const sx=cx+ex*pin-px*k, sy=cy+ey*pin-py*k, ix=Math.floor(sx), iy=Math.floor(sy), fx=sx-ix, fy=sy-iy, o=(y*w+x)*4;
    for(let c=0;c<4;c++){ let v=0;
      for(const [qx,qy,wt] of [[ix,iy,(1-fx)*(1-fy)],[ix+1,iy,fx*(1-fy)],[ix,iy+1,(1-fx)*fy],[ix+1,iy+1,fx*fy]])
        if(qx>=0 && qy>=0 && qx<w && qy<h) v+=src[(qy*w+qx)*4+c]*wt;
      out[o+c]=v; } }
}
// ảnh đã méo của 1 meme: mỗi ảnh (tư thế) dựng riêng, mỗi vết mới chỉ bẻ thêm đúng 1 vùng; canvas MỚI mỗi lần đổi (viền sticker cache theo ảnh)
function _cxDented(o,img){
  if(!img || img.complete===false || !(img.naturalWidth||img.width)) return img;
  const A=o._cxDents, M=o._cxWarp||(o._cxWarp=new Map()); let E=M.get(img);
  if(E && E.n===A.length) return E.c;
  const w=img.naturalWidth||img.width, h=img.naturalHeight||img.height, cr=img._crop||{sx:0,sy:0,sw:w,sh:h};
  if(!E){ const c0=document.createElement('canvas'); c0.width=w; c0.height=h; const x0=c0.getContext('2d'); x0.drawImage(img,0,0);
    let data; try{ data=x0.getImageData(0,0,w,h); }catch(e){ return img; } E={data,n:0,c:null}; M.set(img,E); }
  for(;E.n<A.length;E.n++) _cxWarpApply(E.data,w,h,cr,A[E.n]);
  const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.putImageData(E.data,0,0);
  x.globalCompositeOperation='source-atop';   // 🩹 bầm đỏ chỉ tô lên thân, không loang ra nền trong suốt
  for(const d of A){ const S=Math.min(cr.sw,cr.sh), R=d.r*S*0.7, bx=cr.sx+(d.u+d.dx*d.r*0.25)*cr.sw, by=cr.sy+(d.v+d.dy*d.r*0.25)*cr.sh;
    const g=x.createRadialGradient(bx,by,0,bx,by,R); g.addColorStop(0,'rgba(214,52,72,0.28)'); g.addColorStop(0.55,'rgba(232,96,110,0.12)'); g.addColorStop(1,'rgba(225,80,95,0)');
    x.fillStyle=g; x.fillRect(bx-R,by-R,R*2,R*2); }
  if(img._crop) c._crop=img._crop; if(img._noMask) c._noMask=img._noMask; if(img._byH) c._byH=img._byH;
  return E.c=c;
}
// 💥 va chạm thân (gọi trong _bounceFighters)
function _cxBump(f1,f2){ for(const [c,o] of [[f1,f2],[f2,f1]]){
  if(c.type!=='catexe' || c.dead || o.team===c.team || o.dead || (o.hp!==undefined && o.hp<=0)) continue;
  const C=_cxS(c); if(C.fall) continue;
  if(tick-(o._cxHitT??-1e9)<CX_HIT_CD) continue; o._cxHitT=tick;
  const busy=C.nr>0;
  if(C.nr>0){ _cxPendAdd(o,c,CX_NR_DMG); playSample('hit_light',0.3,0.25); }
  else _cxDmg(o,CX_DMG,c,false);
  if(busy) _cxDent(o,c.x,c.y);
  cxFx.push({k:'hit',x:(c.x+o.x)/2,y:(c.y+o.y)/2,t:0,T:10});
  _cxRam(c);
} }
function _cxWall(f){ _cxRam(f);
  if(_cxNR(f)){ const e=_findClosestEnemy(f.team,f.x,f.y); if(e){ const a=Math.atan2(e.y-f.y,e.x-f.x)+(_cxH(tick*0.7)-0.5)*0.7, sp=f.topSpeed*CX_NR_SPD; f.vx=Math.cos(a)*sp; f.vy=Math.sin(a)*sp; f._lastAngle=a; } } }
function _cxNrMove(f){ const sp=f.topSpeed*CX_NR_SPD, v=Math.hypot(f.vx,f.vy), a=v>0.05?Math.atan2(f.vy,f.vx):(f._lastAngle||0);
  f.vx=Math.cos(a)*sp; f.vy=Math.sin(a)*sp; f._lastAngle=a; f.x+=f.vx; f.y+=f.vy; }
function _cxDropGhost(f){ const L=f._cxDraw; if(!L) return;
  const C=f._cx, gx=C&&C.lag?C.fx:f.x, gy=C&&C.lag?C.fy:f.y;
  if(gx<0 || gy<0 || gx>W || gy>H) return;   // đang lag ra ngoài sân: không để bản sao ngoài đó
  cxGhosts.push({f,x:gx,y:gy,r:f.size,img:L.img,sx:L.sx,sy:L.sy,sw:L.sw,sh:L.sh,dw:L.dw,dh:L.dh,fl:!!(f._lastSprite&&f._lastSprite.fl),t:0,hit:new Map()});
  const mine=cxGhosts.filter(g=>g.f===f); if(mine.length>CX_GHOST_N) cxGhosts.splice(cxGhosts.indexOf(mine[0]),1); }
// ⏱️ gọi trong _updateCore
function _cxTick(f){ const C=_cxS(f);
  if(C.ramCD>0) C.ramCD--; if(C.flare>0) C.flare--; if(C.glitch>0) C.glitch--;
  if(C.nr>0){
    if(--C.nr<=0){ _cxRecover(f); return; }
    if(++C.gT>=CX_GHOST_EVERY){ C.gT=0; _cxDropGhost(f); }
    { const px=C.lag?C.fx:f.x, py=C.lag?C.fy:f.y, L=C.trail[C.trail.length-1];   // vệt in theo chỗ thân đang HIỆN (mỗi cú giật để lại 1 bản)
      if(!L || Math.hypot(L.x-px,L.y-py)>2){ C.trail.push({x:px,y:py,tk:tick}); if(C.trail.length>8) C.trail.shift(); } }
  }
}
// 🌍 sau _bounceFighters: bản sao treo hình chặn địch như tường
function _cxWorldTick(){
  for(const f of fighters) if(f.type==='catexe' && f.dead && f._cx && f._cx.nr>0) _cxRecover(f);
  for(let i=cxFx.length-1;i>=0;i--){ if(++cxFx[i].t>=cxFx[i].T) cxFx.splice(i,1); }
  for(const g of cxGhosts){ g.t++; const f=g.f;
    for(const u of _cxFoes(f)){ const dx=u.x-g.x, dy=u.y-g.y, d=Math.hypot(dx,dy)||0.001, minD=g.r+(u.size||20); if(d>=minD) continue;
      const nx=dx/d, ny=dy/d; u.x=g.x+nx*minD; u.y=g.y+ny*minD; if(fighters.includes(u)) _bfClamp(u);
      const vn=(u.vx||0)*nx+(u.vy||0)*ny; if(vn<0){ u.vx-=1.85*vn*nx; u.vy-=1.85*vn*ny; }
      if(tick-(g.hit.get(u)??-1e9)<CX_HIT_CD) continue; g.hit.set(u,tick);
      _cxPendAdd(u,f,CX_GHOST_DMG); _cxDent(u,g.x,g.y); playSample('hit_light',0.25,0.25);
      cxFx.push({k:'hit',x:g.x+nx*g.r,y:g.y+ny*g.r,t:0,T:10}); } }
}
// ── VẼ ──
function _cxTinted(img,col){ const k='_cxT'+col; if(img[k]) return img[k];
  const w=img.naturalWidth||img.width, h=img.naturalHeight||img.height; if(!w) return null;
  const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.drawImage(img,0,0);
  x.globalCompositeOperation='source-atop'; x.fillStyle=col; x.fillRect(0,0,w,h); return img[k]=c; }
function _cxFlareDraw(x,y,R,a,seed){   // ✨ loé sáng sau đầu (y như ảnh meme): quầng trắng + tia nhọn toả + 1 vệt sáng ngang
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const g=ctx.createRadialGradient(x,y,0,x,y,R); g.addColorStop(0,`rgba(255,255,255,${Math.min(1,a)})`); g.addColorStop(0.22,`rgba(225,238,255,${0.6*a})`); g.addColorStop(1,'rgba(150,190,255,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,R,0,Math.PI*2); ctx.fill();
  for(let i=0;i<30;i++){ const an=i/30*Math.PI*2+_cxH(seed+i)*0.2, L=R*(1.1+_cxH(seed+i*3.1)*1.6), wd=0.8+_cxH(seed+i*7.3)*1.6;
    const ex=x+Math.cos(an)*L, ey=y+Math.sin(an)*L, lg=ctx.createLinearGradient(x,y,ex,ey);
    lg.addColorStop(0,`rgba(255,255,255,${0.75*a})`); lg.addColorStop(1,'rgba(200,220,255,0)'); ctx.strokeStyle=lg; ctx.lineWidth=wd;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(ex,ey); ctx.stroke(); }
  const bl=ctx.createLinearGradient(x,y,x+R*9,y); bl.addColorStop(0,`rgba(255,255,255,${0.9*a})`); bl.addColorStop(0.6,`rgba(230,240,255,${0.5*a})`); bl.addColorStop(1,'rgba(200,220,255,0)');
  ctx.fillStyle=bl; ctx.fillRect(x, y-R*0.045, R*9, R*0.09);
  ctx.restore(); }
function _cxDrawUnder(){
  for(const f of fighters){ if(f.type!=='catexe' || f.dead || !f._cx) continue; const C=f._cx, D=f._cxDraw;
    // 🪟 vệt kéo cửa sổ Windows XP bị đơ: dãy bản in đặc sau lưng lúc đang lao
    if(C.nr>0 && D) for(const p of C.trail){ const age=tick-p.tk; if(age>16) continue; ctx.save(); ctx.globalAlpha=0.55*(1-age/16);
      ctx.translate(p.x,p.y); if(f._lastSprite && f._lastSprite.fl) ctx.scale(-1,1); ctx.drawImage(D.img,D.sx,D.sy,D.sw,D.sh,-D.dw/2,-D.dh/2,D.dw,D.dh); ctx.restore(); }
    // ✨ loé sáng sau đầu: chói khi vừa sập, nhịp nhẹ suốt lúc ngáo
    if((C.flare>0 || C.nr>0) && f._cxXf && D){ const a=C.flare>0 ? 0.55+1.1*(C.flare/(0.8*CX_TPS)) : 0.5+0.15*Math.sin(tick*0.2);
      ctx.save(); ctx.setTransform(f._cxXf); _cxFlareDraw(-D.dw/2+D.dw*0.02, -D.dh/2+D.dh*0.47, D.dh*(C.flare>0?0.42:0.3), a, 3); ctx.restore(); }
  }
  // 🧊 bản sao treo hình (Not Responding): đứng im, hơi trắng mờ như cửa sổ đơ
  for(const g of cxGhosts){ const k=Math.min(1,g.t/6); ctx.save(); ctx.translate(g.x,g.y); if(g.fl) ctx.scale(-1,1);
    ctx.globalAlpha=0.85*k; ctx.drawImage(g.img,g.sx,g.sy,g.sw,g.sh,-g.dw/2,-g.dh/2,g.dw,g.dh);
    const wt=_cxTinted(g.img,'#ffffff'); if(wt){ ctx.globalAlpha=0.28*k; ctx.drawImage(wt,g.sx,g.sy,g.sw,g.sh,-g.dw/2,-g.dh/2,g.dw,g.dh); }
    ctx.restore();
    ctx.save(); ctx.font='6px "Press Start 2P",monospace'; ctx.textAlign='center'; ctx.fillStyle=`rgba(220,235,255,${0.8*k})`; ctx.fillText('(Not Responding)',g.x,g.y-g.dh/2-4); ctx.restore(); }
}
function _cxGlitch(f,G){ const D=f._cxDraw; if(!D || !f._cxXf) return; ctx.save(); ctx.setTransform(f._cxXf);
  const red=_cxTinted(D.img,'#ff1744'), cyan=_cxTinted(D.img,'#00e5ff'), off=D.dw*0.05*G, j=Math.floor(tick/2);
  ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.45*G;
  if(red) ctx.drawImage(red,D.sx,D.sy,D.sw,D.sh,-D.dw/2+off,-D.dh/2,D.dw,D.dh);
  if(cyan) ctx.drawImage(cyan,D.sx,D.sy,D.sw,D.sh,-D.dw/2-off,-D.dh/2,D.dw,D.dh);
  ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1;
  for(let b=0;b<4;b++){ const v0=_cxH(j*1.7+b*9.1), hh=0.05+_cxH(j*2.3+b)*0.09, dx=(_cxH(j*3.1+b*4.4)-0.5)*D.dw*0.22*G;   // ✂️ dải ngang xô lệch
    ctx.drawImage(D.img,D.sx,D.sy+v0*D.sh*(1-hh),D.sw,D.sh*hh,-D.dw/2+dx,-D.dh/2+v0*D.dh*(1-hh),D.dw,D.dh*hh); }
  ctx.restore(); }
function _cxDrawOver(){
  for(const e of cxFx){ const u=e.t/e.T;
    if(e.k==='hit'){ ctx.save(); ctx.globalAlpha=1-u; ctx.strokeStyle='#e3f2fd'; ctx.lineWidth=2; const r=6+u*16;
      for(let i=0;i<6;i++){ const a=i/6*Math.PI*2+0.3; ctx.beginPath(); ctx.moveTo(e.x+Math.cos(a)*r*0.5,e.y+Math.sin(a)*r*0.5); ctx.lineTo(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r); ctx.stroke(); } ctx.restore(); }
    else if(e.k==='burst'){ ctx.save(); ctx.globalAlpha=(1-u)*0.9;   // 📦 gói dame nổ: khối điểm ảnh xanh BSOD + vụn màu
      const r=e.r*(0.6+u*0.8); ctx.fillStyle='rgba(30,91,255,0.35)'; ctx.fillRect(e.x-r,e.y-r*0.7,r*2,r*1.4);
      for(let i=0;i<14;i++){ const hx=_cxH(e.x+i*3.7), hy=_cxH(e.y+i*5.3), sz=4+_cxH(i*1.9+e.x)*9;
        ctx.fillStyle=['#1e5bff','#00e5ff','#ff1744','#ffffff'][i%4]; ctx.fillRect(e.x+(hx-0.5)*r*2.2,e.y+(hy-0.5)*r*1.6-u*10,sz,sz*0.6); }
      ctx.restore(); }
  }
  for(const f of fighters){ if(f.type!=='catexe' || f.dead || !f._cx || f._cx.fall) continue; const C=f._cx;
    const G=C.glitch>0 ? Math.min(1,C.glitch/5) : (C.nr>0 && (Math.floor(tick/6)%6===0) ? 0.55 : 0);
    if(G>0) _cxGlitch(f,G);
    // 🧠 thanh RAM dưới chân
    const s=f.size, bw=s*2.1, bh=6, bx=f.x-bw/2, by=f.y+s*1.02+4; ctx.save();
    ctx.fillStyle='rgba(10,14,30,0.85)'; ctx.beginPath(); ctx.roundRect(bx-1.5,by-1.5,bw+3,bh+3,3); ctx.fill();
    if(C.nr>0){ const k=C.nr/CX_NR_T; ctx.fillStyle='#1e5bff'; ctx.beginPath(); ctx.roundRect(bx,by,bw*k,bh,2); ctx.fill(); }
    else for(let i=0;i<5;i++){ const on=C.ram>=(i+1)*20, sw=(bw-4*1.5)/5;
      ctx.fillStyle=on?(C.ram>=80?'#ff1744':C.ram>=CX_LAG_AT?'#ffb300':'#00e676'):'rgba(255,255,255,0.08)';
      ctx.fillRect(bx+i*(sw+1.5),by,sw,bh); }
    ctx.font='6px "Press Start 2P",monospace'; ctx.textAlign='center'; ctx.textBaseline='top'; ctx.lineWidth=2; ctx.strokeStyle='#000';
    const lb=C.nr>0?(Math.floor(tick/24)%2?'NOT RESPONDING':''):'RAM '+C.ram+'%';   // 🟦 ngáo: chữ nhấp nháy, thanh máu xanh BSOD ctx.strokeText(lb,f.x,by+bh+3); ctx.fillStyle=C.nr>0?'#90caf9':'#e0e0e0'; ctx.fillText(lb,f.x,by+bh+3);
    ctx.restore(); }
  // ⏳ Loading… trên đầu kẻ đang bị treo gói dame
  for(const o of [...fighters, ...cxPendSummons()]){ if(!o || o.dead || !(o._cxPend>0)) continue;
    const y=_footY2(o)+6, x=o.x; ctx.save();
    const txt='Loading... '+Math.round(o._cxPend); ctx.font='6px "Press Start 2P",monospace'; const tw=ctx.measureText(txt).width, pw=tw+22, ph=13;
    ctx.fillStyle='rgba(8,20,60,0.88)'; ctx.strokeStyle='#5c8dff'; ctx.lineWidth=1; ctx.beginPath(); ctx.roundRect(x-pw/2,y-ph/2,pw,ph,3); ctx.fill(); ctx.stroke();
    const sx=x-pw/2+8; for(let i=0;i<8;i++){ const a=i/8*Math.PI*2+tick*0.18, al=((i+Math.floor(tick*0.18/(Math.PI/4)))%8)/8;
      ctx.fillStyle=`rgba(140,190,255,${0.25+0.75*al})`; ctx.beginPath(); ctx.arc(sx+Math.cos(a)*3.6,y+Math.sin(a)*3.6,1.1,0,Math.PI*2); ctx.fill(); }
    ctx.fillStyle='#e3f2fd'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText(txt,sx+7,y+0.5); ctx.restore(); }
}
function cxPendSummons(){ const out=[]; for(const a of _hpSummonArrays()) for(const u of a) if(u && u._cxPend>0) out.push(u); return out; }
