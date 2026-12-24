// tìm mục tiêu địch GẦN NHẤT tính cả đơn vị triệu hồi (clone/lính) — coi như char thường, dùng chung cho mọi hệ thống hit-detection
// ===== 🐱 LOOOONG CAT — RẮN SĂN MỒI kiểu game Nokia (làm lại 13/11/2026 theo thiết kế của anh) =====
// Vào trận là đúng con mèo avatar, đi LANG THANG như meme thường; tới GẦN 1 trong 4 CỔNG LCD ở 4 góc (anh 26/11) → chui vào, đuôi NỐI vào góc, nằm xuống thành rắn
// rồi bò DỌC LÊN theo tường, hết cột quay đầu chữ U sang cột kế bên (góc trái lấp dần sang phải, góc phải ngược lại); thân dài ra mãi.
// Thân = TƯỜNG: chặn người + đạn, không gây dame, không ăn dame. Chỉ ĐẦU cắn được (60 dame, anh 24/12, trước 50) và chỉ ĐẦU ăn dame. Mỗi lần cắn → bò nhanh thêm 5%.
// HÌNH (làm lại 24/12, anh: "thành dạng 2d khi chui vào cổng để khi thành rắn trông n đỡ sợ", "thân chui ra từ cổng hơn là đuôi để trông vừa khít"):
//   chui cổng = vạch quét LCD biến mèo thật thành mèo hoạt hình phẳng (LC_FULL) → nhảy lên → tuột chân xuống LỖ cổng · thành rắn = ĐẦU 2D (LC_HEAD2, xoay theo hướng bò)
//   + thân vẽ 1 NÉT LIỀN trắng phẳng viền mực (không dán ảnh lông) TRƯỢT RA từ lỗ to đúng bằng bề ngang thân. KHÔNG có đuôi.
let _lcProjHit=false;   // đang tính dame của 1 viên đạn đã bay lọt tới đầu
const LC_IMG={}; for(const k of ['FULL','HEAD2']){ const im=new Image(); im.src='assets/img/loooongcat/LC_'+k+'.webp'; LC_IMG[k]=im; }
const LC_INK='#23202b', LC_SHADE='#d9dcec', LC_HEAD_K=1.42, LC_HEAD_CY=0.55;   // mực viền · bóng phẳng · bề ngang đầu so với bề ngang thân · tâm mặt theo chiều cao ảnh
const LC_BODY_K=0.85;                                         // bề dày thân vẽ = size × hệ số (anh giảm 15% bề ngang 13/11)
const LC_DIVE_T=60;   // chui vào cổng 1s (anh dặn)
const LC_BITE=60, LC_BITE_CD=30, LC_SPD_UP=1.05, LC_SPD_MAX=3, LC_STEP=5;   // (dame cắn 60: anh 24/12, trước 50 · em tự đặt hồi cắn 0.5s/mục tiêu, trần ×3 tốc)
function _lcTh(f){ return f.size*LC_BODY_K*0.5; }                 // bán kính thân = đúng mép hình
function _lcSkip(f){ return Math.ceil(f.size*1.3/LC_STEP); }      // số điểm vệt sát đầu là CỔ + ĐẦU, không tính là thân
// điểm thân (bỏ khúc đầu) gần (x,y) nhất trong bán kính r, không có → null
function _lcBodyNear(f,x,y,r){
  const T=f._lcTrail; if(!T) return null;
  let best=null, bd=r*r;
  for(let i=_lcSkip(f);i<T.length;i++){ const dx=x-T[i].x, dy=y-T[i].y, d=dx*dx+dy*dy; if(d<bd){ bd=d; best=T[i]; } }
  return best;
}
// thân có nằm CHẮN giữa (ax,ay) và đầu không → trả điểm chắn
function _lcRayBlock(f,ax,ay){
  const T=f._lcTrail; if(!T) return null;
  const th=_lcTh(f)*0.85, ex=f.x-ax, ey=f.y-ay, L2=ex*ex+ey*ey; if(L2<1) return null;
  for(let i=_lcSkip(f);i<T.length;i+=2){
    const p=T[i], t=((p.x-ax)*ex+(p.y-ay)*ey)/L2; if(t<=0.02 || t>=0.98) continue;
    const qx=ax+ex*t-p.x, qy=ay+ey*t-p.y; if(qx*qx+qy*qy<th*th) return p;
  }
  return null;
}
// đạn bay chạm thân → tan (thân là tường)
function _lcBlockShot(walls,p){
  for(const f of walls){ if(f.team===p.team) continue;
    const q=_lcBodyNear(f,p.x,p.y,_lcTh(f)+(p.size||4)*0.5);
    if(q){ _hitParticles(p.x,p.y,'#f3efe6',5); return true; } }
  return false;
}
// cổng LCD ở CẢ 4 GÓC (anh 26/11): tâm + cỡ · c = 0 trái-dưới · 1 phải-dưới · 2 trái-trên · 3 phải-trên
const LC_CORNERS=[[true,false],[false,false],[true,true],[false,true]];
function _lcPad(f,left,top){ const D=f.size*LC_BODY_K, t=D/2, B=cdvIsle?cdvIsle.B:{x0:0,x1:W,y0:0,y1:H}; return {x:left?B.x0+t:B.x1-t, y:top?B.y0+t:B.y1-t, sz:D*1.34, near:D*1.5*LC_NEAR_K}; }   // tâm lỗ = đúng tâm CỘT ĐẦU → thân ra thẳng, không xiên (sàn còn 60% vì nấm Crazy Dave Cat: cổng nằm ở góc mảng còn lại)
const LC_NEAR_K=1.6;   // tới gần cổng (tâm cách tâm < 1.6 × cỡ cổng) mới chui được
// dạng mèo đi bộ: đi LANG THANG như meme thường (moveLogic chung) — KHÔNG bị hút về góc (anh 26/11). Tới gần 1 cổng → chui vào.
// trả true = đã tự lo di chuyển tick này (đang chui), false = để moveLogic chung chạy
function _lcWalk(f){
  if(f._lcDiveT!==undefined){ f.vx=0; f.vy=0; { const q=_lcPad(f,f._lcLeft,f._lcTop); f.x=q.x; f.y=q.y; } if(++f._lcDiveT>=LC_DIVE_T) _lcInit(f); return true; }   // đang chui vào cổng
  for(let c=0;c<4;c++){ const [l,t]=LC_CORNERS[c], q=_lcPad(f,l,t);
    if(Math.hypot(q.x-f.x,q.y-f.y) < q.near){   // tới gần cổng → bắt đầu chui (chụp hình đang hiện, mèo trượt vào giữa màn LCD trong lúc chui)
      f._lcCorner=c; f._lcLeft=l; f._lcTop=t; f._lcDiveT=0; f._lcGhost=f._lastSprite?{...f._lastSprite, x:f.x, y:f.y}:null; f.vx=0; f.vy=0; return true; } }   // nhịp đầu đứng yên tại chỗ (cổng vẽ trước, mèo vẽ sau trong cùng khung → dời ngay là mất hình 1 khung)

  return false;
}
// NỐI GÓC: đuôi cắm vào góc, vệt thân bắt đầu từ đó; dựng đường bò dọc từng cột (cổng dưới bò LÊN trước, cổng trên bò XUỐNG trước)
function _lcInit(f){
  const th=_lcTh(f), left=(f._lcLeft!==undefined)?f._lcLeft:f.x<W/2, top=!!f._lcTop, D=f.size*LC_BODY_K;
  const A={x:f.x, y:f.y};                                 // con rắn chui ra từ GIỮA màn LCD của cổng góc
  const T=[]; { const dx=f.x-A.x, dy=f.y-A.y, d=Math.hypot(dx,dy), n=Math.max(1,Math.round(d/LC_STEP)); for(let i=0;i<=n;i++) T.push({x:f.x-dx*i/n, y:f.y-dy*i/n}); }
  f._lcTrail=T; f._lcAng=top?Math.PI/2:-Math.PI/2; f._lcSpd=1; f._lcBite=new Map(); f._lcLinkT=tick; f._lcLeft=left;
  // các cột: từ tường bên góc nối sang tường đối diện, cột đầu + cột cuối sát tường
  const cols=[]; for(let x=th; x<W-th-D*0.4; x+=D) cols.push(x); cols.push(W-th);
  if(!left) for(let i=0;i<cols.length;i++) cols[i]=W-cols[i];
  const P=[], PC=[]; let side=top?1:-1;   // -1 = đang bò lên · +1 = bò xuống (cổng trên) · PC = chốt thuộc cột nào (để biết khoảng sân còn trống)
  for(let c=0;c<cols.length;c++){
    const R=c<cols.length-1 ? Math.abs(cols[c+1]-cols[c])/2 : 0;
    const ye=side>0 ? H-th-R : th+R;   // vòng chữ U phình ra sát đúng tường trên / dưới
    P.push({x:cols[c],y:ye}); PC.push(c);
    if(c<cols.length-1){ const cx=(cols[c]+cols[c+1])/2, dx=Math.sign(cols[c+1]-cols[c]);
      for(let j=1;j<=10;j++){ const a=Math.PI*j/10; P.push({x:cx-dx*R*Math.cos(a), y:ye+side*R*Math.sin(a)}); PC.push(c); } }
    side=-side;
  }
  f._lcPath=P; f._lcPC=PC; f._lcCols=cols; f._lcDir=left?1:-1; f._lcIdx=0; f._lcDone=false; if(cdvIsle) _cdvLcFit(f,false);
  addShake(5,8); playSample('lc_link',0.9);
}
// 📟 CỔNG kiểu màn hình LCD Nokia ở 4 góc: đóng = màn xanh + chấm mồi nhấp nháy · mèo tới → màn mở thành LỖ tròn vừa khít thân (thân trồi ra từ đó, xem _lcDraw). 3 cổng kia tắt dần.
const _lcEaseO=k=>1-Math.pow(1-k,3), _lcEaseI=k=>k*k*k, _lcK=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
const LC_SCAN=20, LC_HOP=35;   // nhịp chui (tick): 0–20 vạch quét hoá 2D · 20–35 nhảy lên miệng lỗ · 35–60 tuột xuống
function _lcPadsDraw(f){
  const BG='#c7f0d8', INK='#43523d', lt=f._lcLinkT, age=lt===undefined?-1:tick-lt, dv=f._lcDiveT, R0=f.size*LC_BODY_K/2+2;
  for(let c=0;c<4;c++){ const [left,top]=LC_CORNERS[c], q=_lcPad(f,left,top), mine=f._lcCorner===c;
    let a=1; if(age>=0 && !mine) a=Math.max(0,1-age/40); if(a<=0) continue;
    const near=f._lcCorner===undefined ? Math.max(0,1-Math.hypot(f.x-q.x,f.y-q.y)/(q.near*2.2)) : mine&&age<0 ? 1 : 0;
    const sz=q.sz, p=sz/16, x0=q.x-sz/2, y0=q.y-sz/2, box=(m,col)=>{ ctx.fillStyle=col; ctx.fillRect(x0-m+p,y0-m,sz+2*m-2*p,sz+2*m); ctx.fillRect(x0-m,y0-m+p,sz+2*m,sz+2*m-2*p); };   // hộp vát góc 1 ô pixel
    ctx.save(); ctx.globalAlpha=a;
    box(p*1.1,'#1e2a22'); box(0,BG); if(near>0){ ctx.globalAlpha=a*near*0.6; box(0,'#effff6'); ctx.globalAlpha=a; }
    ctx.fillStyle=INK; ctx.globalAlpha=a*0.10; for(let g=1;g<16;g++){ ctx.fillRect(x0+g*p,y0,0.8,sz); ctx.fillRect(x0,y0+g*p,sz,0.8); } ctx.globalAlpha=a;
    // lỗ cổng: mở ra lúc mèo nhảy, nảy 1 nhịp khi rắn trồi ra
    let R=0; if(mine) R=age>=0 ? R0*(1+0.10*Math.sin(Math.min(1,age/16)*Math.PI*2)*(1-Math.min(1,age/16))) : R0*_lcEaseO(_lcK(dv,LC_SCAN-6,LC_HOP-4));
    if(R<R0*0.99 && !(mine&&age>=0)){ const on=(mine&&dv!==undefined)||Math.floor(tick/18)%2===0; ctx.fillStyle=INK; ctx.fillRect(x0+p,y0+p,sz-2*p,p); ctx.fillRect(x0+p,y0+sz-2*p,sz-2*p,p); ctx.fillRect(x0+p,y0+p,p,sz-2*p); ctx.fillRect(x0+sz-2*p,y0+p,p,sz-2*p);
      if(on){ ctx.fillRect(q.x-1.5*p,q.y-1.5*p,3*p,3*p); for(const [ax,ay] of [[0,-4],[0,4],[-4,0],[4,0]]) ctx.fillRect(q.x+(ax-0.5)*p,q.y+(ay-0.5)*p,p,p); } }
    if(R>0.5){ ctx.fillStyle=INK; ctx.beginPath(); ctx.arc(q.x,q.y,R+p*0.7,0,7); ctx.fill(); ctx.fillStyle='#0d130f'; ctx.beginPath(); ctx.arc(q.x,q.y,R,0,7); ctx.fill(); }
    if(mine && dv!==undefined && age<0) _lcDiveDraw(f,q,dv,R0);
    ctx.restore();
  }
}
// mèo thật → vạch quét LCD → mèo 2D → nhảy → tuột xuống lỗ
// chỗ con mèo đang hiện lúc chui (tâm hình) — thanh máu đi theo đây, không nằm đè miệng cổng
function _lcDivePos(f){ const G=f._lcGhost, t=f._lcDiveT; if(!G || t===undefined || f._lcTrail) return null; const q=_lcPad(f,f._lcLeft,f._lcTop), h=G.dh, k=_lcK(t,LC_SCAN,LC_HOP), e=_lcEaseI(_lcK(t,LC_HOP,LC_DIVE_T-3)), fy=q.y+f.size*LC_BODY_K*0.13;
  return {x:G.x+(q.x-G.x)*k, y:G.y+(fy-h/2-G.y)*k-Math.sin(k*Math.PI)*h*0.28+e*h*0.9, k, e, q}; }
function _lcDiveDraw(f,q,t,R){
  const G=f._lcGhost, F=LC_IMG.FULL; if(!G || !G.img) return; const fl=(G.fl||G.flip)?-1:1, w=G.dw, h=G.dh, flat=F.naturalWidth>0;
  const draw2=()=>{ if(flat) ctx.drawImage(F,-w/2,-h/2,w,h); else ctx.drawImage(G.img,G.sx,G.sy,G.sw,G.sh,-w/2,-h/2,w,h); };
  if(t<LC_SCAN){ const y=-h/2+h*_lcK(t,2,LC_SCAN-2), W2=w*0.62;
    ctx.translate(G.x,G.y); ctx.save(); ctx.scale(fl,1);
    ctx.save(); ctx.beginPath(); ctx.rect(-w,y,w*2,h*1.5); ctx.clip(); ctx.drawImage(_stickerMask(G.img),G.sx,G.sy,G.sw,G.sh,-w/2,-h/2,w,h); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(-w,-h,w*2,y+h); ctx.clip(); draw2(); ctx.restore(); ctx.restore();
    if(t>1 && t<LC_SCAN-1){ const p=q.sz/16; ctx.fillStyle='#43523d'; ctx.fillRect(-W2-p,y-p*1.1,W2*2+2*p,p*2.2); ctx.fillStyle='#c7f0d8'; ctx.fillRect(-W2,y-p*0.5,W2*2,p); }   // vạch quét
    return; }
  const k=_lcK(t,LC_SCAN,LC_HOP), e=_lcEaseI(_lcK(t,LC_HOP,LC_DIVE_T-3)), {x,y:yp}=_lcDivePos(f), y0=yp-e*h*0.9;
  const sy=(1+0.10*Math.sin(k*Math.PI*2))*(1+0.12*Math.sin(Math.min(1,e*3)*Math.PI)), sx=(2-sy)*(1-0.45*e), y=y0+e*h*1.08;
  if(k>=1){ ctx.beginPath(); ctx.rect(q.x-w*2,q.y-h*3,w*4,h*3); ctx.arc(q.x,q.y,R,0,Math.PI); ctx.clip(); }   // phần đã tụt qua mép trước của lỗ thì khuất
  ctx.translate(x,y+h/2); ctx.scale(fl*sx,sy); ctx.translate(0,-h/2); draw2();
}
// đầu bò dọc đường quét, tốc ×(1.05^số lần cắn) — bò hết quãng tốc mỗi tick dù vượt qua nhiều chốt
function _lcMove(f){
  let rem=f.topSpeed*(f._lcSpd||1); const P=f._lcPath;
  while(rem>0.001 && f._lcIdx<P.length){
    const q=P[f._lcIdx], dx=q.x-f.x, dy=q.y-f.y, d=Math.hypot(dx,dy);
    if(d>0.01) f._lcAng=Math.atan2(dy,dx);
    if(d<=rem){ f.x=q.x; f.y=q.y; rem-=d; f._lcIdx++; }
    else { f.x+=dx/d*rem; f.y+=dy/d*rem; rem=0; }
  }
  if(f._lcIdx>=P.length) f._lcDone=true;
  f.vx=0; f.vy=0;
}
// mỗi tick (trong update): ghi vệt thân, đầu cắn, thân chắn người
function _lcTick(f){
  f._slammed=false;   // ✋ miễn đẩy lùi
  // 🛡️ đòn vừa rồi bị THÂN chắn → xoá mọi hiệu ứng mà đòn đó kịp gán trong cùng tick
  if((f._lcBodyHitTick||-99)>=tick-1){
    f.stun=0; f.burn=0; f.poisonStacks=0; f.poisonTimer=0;
    f._slowTimer=0; f._iceSlowTimer=0; f._maxwellSlowTimer=0; f._droolSlowTimer=0;
    f._cvSlowTimer=0; f._ldSawSlowT=0; f._pakistanSlowTimer=0; f._sgSlowTimer=0; f._depressDebuffTimer=0;
    f._slipTimer=0; f._confuseTimer=0;
  }
  // ── vệt thân: không bao giờ cắt bớt; bò nhanh thì chèn điểm cho đều 5px ──
  const T=f._lcTrail;
  let h=T[0], d=Math.hypot(f.x-h.x,f.y-h.y);
  while(d>=LC_STEP){ T.unshift({x:h.x+(f.x-h.x)/d*LC_STEP, y:h.y+(f.y-h.y)/d*LC_STEP}); h=T[0]; d-=LC_STEP; }
  const foes=[]; for(const v of fighters) if(v.team!==f.team && !v.dead) foes.push(v);
  for(const v of _summonFoes(f.team)) foes.push(v);
  // ── 💀 bò hết đường quét (sân kín thân) → mọi kẻ địch còn sống bị ÉP TAN (cái kết giữ từ bản cũ) ──
  if(f._lcDone && !f._lcCrushed){
    f._lcCrushed=true;
    addShake(20,28); koZoom=Math.max(koZoom,0.95);
    spawnParticles(W/2,H/2,'#cc88ff',34,false,true);
    playSample('vine_boom',1.0);
    for(const v of foes.slice()) _forceKill(v,f);
  }
}
// 🐍 dồn ép địch — chạy ở tầng THẾ GIỚI mỗi nhịp SAU _bounceFighters (mọi meme đã tự đi / lướt xong), không thì địch đè lại vào thân ngay trong nhịp
function _lcSqueeze(f){
  if(f.dead || !f._lcTrail || !f._lcPC) return;
  const foes=[]; for(const v of fighters) if(v.team!==f.team && !v.dead) foes.push(v);
  for(const v of _summonFoes(f.team)) foes.push(v);
  // ── 🐍 DỒN ÉP (anh dặn 13/11): KHÔNG BAO GIỜ đẩy địch xuyên qua thân. Địch luôn bị giữ ở phía sân CÒN TRỐNG (bên kia cột đang bò);
  //    đầu húc thì cắn + đẩy địch tới trước, phía trước hết chỗ thì lách sang khoảng trống. Khoảng trống hẹp dần theo từng cột →
  //    địch nào không còn chỗ đứng (kẹt giữa thân, đầu và tường) thì NỔ TUNG.
  const hr=f.size*0.62, th=_lcTh(f), dir=f._lcDir, cx=f._lcCols[f._lcPC[Math.min(f._lcIdx,f._lcPC.length-1)]];
  const ux=Math.cos(f._lcAng), uy=Math.sin(f._lcAng);
  for(const v of foes){
    if(v.dead) continue;
    const r=v.size*0.7, m=v.size, dx=v.x-f.x, dy=v.y-f.y, along=dx*ux+dy*uy, side=-dx*uy+dy*ux;
    const inLane=along>0 && Math.abs(side)<th+r;            // ngay phía trước đầu, trong làn đang bò
    const freeX=cx+dir*(th+r), roomX=dir>0 ? freeX<=W-m+1 : freeX>=m-1;   // mép khoảng trống · còn chỗ bên đó không
    let tx=v.x, ty=v.y, pop=false;
    // trong làn trước đầu cũng KHÔNG được lấn sang cột thân cũ (cột trước nằm sát bên kia tâm làn)
    if(inLane){ const lim=cx-dir*th+dir*r; if((tx-lim)*dir<0) tx=lim; }
    if(inLane && along<hr+r){
      // 🐍 đầu húc (mỗi mục tiêu 0.5s/lần): bò nhanh thêm 5% — không dame, không hồi máu
      if(tick-(f._lcBite.get(v)??-999)>=LC_BITE_CD){
        f._lcBite.set(v,tick);   // (anh 26/11: đầu húc trúng địch GÂY dame, 24/12: 60 — trước 15/11 bỏ dame, nay bật lại; vẫn không hồi máu) + bò nhanh thêm 5%
        v.takeDamage(LC_BITE,f);
        f._lcSpd=Math.min(LC_SPD_MAX,(f._lcSpd||1)*LC_SPD_UP);
        f._lcChompT=tick; floatTexts.push({x:f.x,y:f.y-f.size-16,text:'+5% SPD',color:'#fff59d',life:34});
        _hitParticles(v.x,v.y,'#ffffff',6); playSample('lc_chomp',0.9);
      }
      const nx=tx+ux*(hr+r-along), ny=ty+uy*(hr+r-along);
      if(nx<m-1 || nx>W-m+1 || ny<m-1 || ny>H-m+1){ if(roomX){ tx=freeX; ty=v.y; } else pop=true; }   // trước mặt là tường → lách sang bên trống
      else { tx=nx; ty=ny; }
    } else if(!inLane && (v.x-freeX)*dir<0){
      // lọt sang phía thân → trượt dần về khoảng trống (không dịch chuyển tức thời); hết chỗ → nổ
      // lấn ít (tự đi vào / bị đẩy tới) → đặt ngay ra mép trống; lấn sâu (vừa đổi cột) → trượt nhanh ra, không dịch chuyển giật cục
      if(!roomX) pop=true; else { const dd=Math.abs(freeX-v.x); tx=dd<=14 ? freeX : v.x+Math.sign(freeX-v.x)*14; }
    }
    // 🧱 lớp chặn cuối: CẢ THÂN là khối đặc (kể cả khúc quay chữ U) — chạm khúc nào thì đẩy ra vuông góc khúc đó; đẩy ra mà rơi sang
    //    phía thân thì đặt về mép trống; đẩy 3 lần vẫn còn lấn = kẹt giữa các khúc thân, không còn chỗ → nổ
    if(!pop){ const T=f._lcTrail, sk=_lcSkip(f), mn=th+r;
      for(let it=0;it<3;it++){ let bi=-1, bd=mn*mn;
        for(let i=sk;i<T.length;i++){ const dx=tx-T[i].x, dy=ty-T[i].y, d2=dx*dx+dy*dy; if(d2<bd){ bd=d2; bi=i; } }
        if(bi<0) break;
        const p0=T[bi], d=Math.sqrt(bd)||0.001; let qx=p0.x+(tx-p0.x)/d*mn, qy=p0.y+(ty-p0.y)/d*mn;
        if(!inLane && (qx-freeX)*dir<0){ if(!roomX){ pop=true; break; } qx=freeX; }
        tx=Math.max(m,Math.min(W-m,qx)); ty=Math.max(m,Math.min(H-m,qy));
        if(it===2){ let st=false; for(let i=sk;i<T.length;i+=2){ const dx=tx-T[i].x, dy=ty-T[i].y; if(dx*dx+dy*dy<(mn-6)*(mn-6)){ st=true; break; } } if(st) pop=true; } } }
    if(pop){ _lcPop(f,v); continue; }
    if(tx!==v.x || ty!==v.y){ v.x=tx; v.y=ty;
      if((v.vx||0)*dir<0) v.vx=0; const va=(v.vx||0)*ux+(v.vy||0)*uy; if(inLane && va<0){ v.vx-=va*ux; v.vy-=va*uy; } }
  }
}
// 🛡️ Long Cat MIỄN NHIỄM mọi hiệu ứng khống chế (choáng, chậm, đóng băng, trượt, rối, bị bắt nhảy, bị hất bay…) — xoá sạch mỗi tick, đầu update
function _lcCCFree(f){
  f.stun=0; f._slowTimer=0; f._iceSlowTimer=0; f._maxwellSlowTimer=0; f._droolSlowTimer=0; f._cvSlowTimer=0; f._ldSawSlowT=0;
  f._pakistanSlowTimer=0; f._sgSlowTimer=0; f._mlemStacks=0; f._mlemFreezeT=0; f._depressDebuffTimer=0; f._slipTimer=0; f._slipStacks=0;
  f._confuseTimer=0; f._rrDanceT=0; f._arKbT=0; f._tfSpitT=0; f._slammed=false;
}
// 💥 địch bị ép hết chỗ đứng → nổ tung
function _lcPop(f,v){
  spawnParticles(v.x,v.y,'#ff5252',24,false,true); _hitParticles(v.x,v.y,'#ffffff',10); addShake(10,14);
  floatTexts.push({x:v.x,y:v.y-v.size-18,text:'SQUISHED!',color:'#ff8a80',life:44,big:true});
  playSample('se_big_explode',0.8);
  _forceKill(v,f);
}
// 🐍 vẽ cả con: thân = 1 NÉT LIỀN trắng phẳng viền mực dọc vệt đã bò, đầu 2D đè lên cuối nét (đường viền cằm che chỗ nối). Thân TRƯỢT RA từ lỗ cổng: vệt lông neo theo ĐẦU nên trôi ra khỏi lỗ như rắn thật.
function _lcDraw(f){
  const T=f._lcTrail, Ih=LC_IMG.HEAD2; if(!T) return;
  const D=f.size*LC_BODY_K, ow=Math.max(1.6,D*0.065), n=T.length, P=[{x:T[n-1].x,y:T[n-1].y}];
  for(let i=n-2;i>=1;i--){ let sx=0,sy=0,c=0; for(let j=Math.max(0,i-2);j<=Math.min(n-1,i+2);j++){ sx+=T[j].x; sy+=T[j].y; c++; } P.push({x:sx/c,y:sy/c}); }
  P.push({x:f.x,y:f.y});
  const m=P.length, C=[0]; for(let i=1;i<m;i++) C.push(C[i-1]+Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y)); const tot=C[m-1];
  // cắt khúc ngay TRƯỚC mỗi vòng chữ U (chỗ thân còn thẳng nên mối nối không hở viền): khúc sau vẽ đè khúc trước → cột cuối hẹp / sân thu nhỏ thì cột sau nằm TRÊN cột trước, viền không lẫn
  const cut=[0]; { let st=0; for(let i=1;i<m;i++){ const dx=Math.abs(P[i].x-P[i-1].x), dy=Math.abs(P[i].y-P[i-1].y); if(dx<0.02*dy) st++; else { if(st>8 && dx>0.02*dy && i-4>cut[cut.length-1]) cut.push(i-4); st=0; } } cut.push(m-1); }
  const line=(a,b,dx,dy,cap)=>{ ctx.lineCap=cap; ctx.beginPath(); ctx.moveTo(P[a].x+dx,P[a].y+dy); for(let i=a+1;i<=b;i++) ctx.lineTo(P[i].x+dx,P[i].y+dy); ctx.stroke(); };
  ctx.save(); ctx.lineJoin='round';
  if(tot>1){
    ctx.globalAlpha=0.20; ctx.strokeStyle='#000'; ctx.lineWidth=D; line(0,m-1,3,5,'round'); ctx.globalAlpha=1;                  // bóng đổ
    ctx.strokeStyle=(duoCtx||ffa3Ctx||_rimMirror(f)) ? _teamColor(f.team) : 'rgba(255,255,255,0.92)'; ctx.lineWidth=D+((duoCtx||ffa3Ctx||_rimMirror(f))?5:2); line(0,m-1,0,0,'round');   // viền dán như các meme khác
    const gap=D*0.62; 
    for(let q=0;q<cut.length-1;q++){ const a=cut[q], b=cut[q+1], a2=Math.max(0,a-1), cap=q?'butt':'round';
      ctx.strokeStyle=LC_INK; ctx.lineWidth=D; line(a,b,0,0,cap);
      ctx.strokeStyle=LC_SHADE; ctx.lineWidth=D-2*ow; line(a2,b,0,0,cap);
      ctx.strokeStyle='#ffffff'; ctx.lineWidth=D-2*ow-D*0.15; line(Math.max(0,a-3),b,-D*0.055,-D*0.055,cap);
      // vệt lông: 2 nét ngắn so le mỗi bên, cách đều tính từ đầu
      ctx.strokeStyle=LC_SHADE; ctx.lineWidth=Math.max(1.2,D*0.045); ctx.lineCap='round'; ctx.beginPath();
      for(let i=a+1;i<=b;i++){ const g0=Math.ceil((tot-C[i])/gap), g1=Math.floor((tot-C[i-1])/gap); for(let g=g0;g<=g1;g++){ if(g<2 || (tot-g*gap)<D*0.2) continue;
          const u=(tot-g*gap-C[i-1])/((C[i]-C[i-1])||1), x=P[i-1].x+(P[i].x-P[i-1].x)*u, y=P[i-1].y+(P[i].y-P[i-1].y)*u, an=Math.atan2(P[i].y-P[i-1].y,P[i].x-P[i-1].x), ca=Math.cos(an), sa=Math.sin(an), sd=g%2?1:-1;
          for(const [al,la] of [[0,0.26],[0.13,0.15]]){ const X=(l,w)=>[x+ca*l*D-sa*w*D*sd, y+sa*l*D+ca*w*D*sd], A=X(al+0.07,la+0.07), B=X(al-0.05,la), E=X(al+0.07,la-0.07); ctx.moveTo(A[0],A[1]); ctx.quadraticCurveTo(B[0],B[1],E[0],E[1]); } } }
      ctx.stroke(); }
    // miệng lỗ: nửa sau thân chìm trong bóng tối của lỗ
    { const q=P[0], d=f._lcTop?1:-1, g=ctx.createLinearGradient(q.x,q.y-d*D*0.5,q.x,q.y+d*D*0.30); g.addColorStop(0,'rgba(13,19,15,0.92)'); g.addColorStop(0.45,'rgba(13,19,15,0.45)'); g.addColorStop(1,'rgba(13,19,15,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(q.x,q.y,D/2+1,0,7); ctx.fill(); }
  }
  if(Ih.naturalWidth){ let i=m-1; while(i>0 && tot-C[i]<D*0.35) i--; const an=tot>4?Math.atan2(P[m-1].y-P[i].y,P[m-1].x-P[i].x):f._lcAng;   // hướng đầu = tiếp tuyến thân, không giật nấc ở khúc cua
    const pop=_lcEaseO(Math.min(1,0.25+tot/(D*1.1))), ch=Math.max(0,1-(tick-(f._lcChompT??-99))/12), hw=D*LC_HEAD_K*pop, hh=hw*Ih.naturalHeight/Ih.naturalWidth;
    ctx.translate(f.x,f.y); ctx.rotate(an+Math.PI/2); ctx.scale(1+0.16*ch,1-0.10*ch); ctx.drawImage(Ih,-hw/2,-hh*LC_HEAD_CY,hw,hh); }
  ctx.restore();
}
