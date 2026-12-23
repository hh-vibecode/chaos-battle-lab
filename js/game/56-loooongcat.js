// tìm mục tiêu địch GẦN NHẤT tính cả đơn vị triệu hồi (clone/lính) — coi như char thường, dùng chung cho mọi hệ thống hit-detection
// ===== 🐱 LOOOONG CAT — RẮN SĂN MỒI kiểu game Nokia (làm lại 13/11/2026 theo thiết kế của anh) =====
// Vào trận là đúng con mèo avatar, đi LANG THANG như meme thường; tới GẦN 1 trong 4 CỔNG LCD ở 4 góc (anh 26/11) → chui vào, đuôi NỐI vào góc, nằm xuống thành rắn
// rồi bò DỌC LÊN theo tường, hết cột quay đầu chữ U sang cột kế bên (góc trái lấp dần sang phải, góc phải ngược lại); thân dài ra mãi.
// Thân = TƯỜNG: chặn người + đạn, không gây dame, không ăn dame. Chỉ ĐẦU cắn được (50 dame, anh 26/11) và chỉ ĐẦU ăn dame. Mỗi lần cắn → bò nhanh thêm 5%.
// Ảnh: đuôi + khúc thân lặp cắt từ 1 ảnh GPT nhìn từ trên xuống (cùng bề dày + chất lông, đuôi có dải mờ đè lên thân giấu mối nối);
// ĐẦU rắn (LC_HEAD, cùng ảnh GPT nhìn từ trên xuống, 2 chân trước gập) XOAY THEO HƯỚNG BÒ — anh thử mặt cố định nhìn ra, thấy không hợp lý → bỏ.
// Ảnh có tay duỗi CHỈ dùng cho con mèo đi bộ lúc chưa vào cổng (avatar).
let _lcProjHit=false;   // đang tính dame của 1 viên đạn đã bay lọt tới đầu
const LC_IMG={}; for(const k of ['TAIL','BODY','HEAD']){ const im=new Image(); im.src='assets/img/loooongcat/LC_'+k+'.png'; LC_IMG[k]=im; }
const LC_SRC_BODY=165, LC_SRC_FEATHER=60;   // ảnh thân (px): bề dày thân · dải mờ nối đuôi
const LC_SRC_FACE=100;                      // ảnh LC_HEAD (nhìn từ trên xuống, tai chĩa về trước): mặt cách mũi đầu 100px → đầu chìa trước để MẶT nằm đúng tâm va chạm
const LC_BODY_K=0.85;                                         // bề dày thân vẽ = size × hệ số (anh giảm 15% bề ngang 13/11)
const LC_DIVE_T=60;   // chui vào cổng 1s (anh dặn)
const LC_BITE=50, LC_BITE_CD=30, LC_SPD_UP=1.05, LC_SPD_MAX=3, LC_STEP=5;   // (em tự đặt dame cắn, hồi cắn 0.5s/mục tiêu, trần ×3 tốc)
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
function _lcPad(f,left,top){ const sz=Math.round(f.size*LC_BODY_K*1.5); const B=cdvIsle?cdvIsle.B:{x0:0,x1:W,y0:0,y1:H}; return {x:left?B.x0+sz/2+4:B.x1-sz/2-4, y:top?B.y0+sz/2+4:B.y1-sz/2-4, sz}; }   // (sàn còn 60% vì nấm Crazy Dave Cat: cổng nằm ở góc mảng còn lại)
const LC_NEAR_K=1.6;   // tới gần cổng (tâm cách tâm < 1.6 × cỡ cổng) mới chui được
// dạng mèo đi bộ: đi LANG THANG như meme thường (moveLogic chung) — KHÔNG bị hút về góc (anh 26/11). Tới gần 1 cổng → chui vào.
// trả true = đã tự lo di chuyển tick này (đang chui), false = để moveLogic chung chạy
function _lcWalk(f){
  if(f._lcDiveT!==undefined){ f.vx=0; f.vy=0; if(++f._lcDiveT>=LC_DIVE_T) _lcInit(f); return true; }   // đang chui vào cổng
  for(let c=0;c<4;c++){ const [l,t]=LC_CORNERS[c], q=_lcPad(f,l,t);
    if(Math.hypot(q.x-f.x,q.y-f.y) < q.sz*LC_NEAR_K){   // tới gần cổng → bắt đầu chui (chụp hình đang hiện, mèo trượt vào giữa màn LCD trong lúc chui)
      f._lcCorner=c; f._lcLeft=l; f._lcTop=t; f._lcDiveT=0; f._lcGhost=f._lastSprite?{...f._lastSprite, x:f.x, y:f.y}:null; f.x=q.x; f.y=q.y; f.vx=0; f.vy=0; return true; } }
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
// 📟 CỔNG kiểu màn hình LCD Nokia ngày xưa (nền xanh LCD, khung + chấm "mồi" pixel nhấp nháy) ở 2 góc dưới.
// Mèo tới gần → cổng sáng dần · chạm cổng → mèo thu nhỏ CHUI HẲN vào màn LCD trong 1s, các ô pixel hút vào theo
// → loé sáng mềm, đầu rắn trồi ra, ô pixel toả ra (mọi chuyển động đều có ease, không bật/tắt cứng). Cổng kia tắt dần.
const _lcEaseO=k=>1-Math.pow(1-k,3), _lcEaseI=k=>k*k*k;
function _lcPadsDraw(f){
  const BG='#c7f0d8', INK='#43523d', lt=f._lcLinkT, age=lt===undefined?-1:tick-lt, dv=f._lcDiveT;
  for(let c=0;c<4;c++){ const [left,top]=LC_CORNERS[c];
    const q=_lcPad(f,left,top), mine=(f._lcCorner===undefined ? Math.hypot(f.x-q.x,f.y-q.y)<q.sz*LC_NEAR_K*2.2 : f._lcCorner===c);   // chưa chọn cổng: cổng nào mèo đang lại gần thì sáng
    let a=1; if(age>=0 && !mine) a=Math.max(0,1-age/40); if(a<=0) continue;
    const sz=q.sz, p=Math.max(2,Math.round(sz/16)), x0=Math.round(q.x-sz/2), y0=Math.round(q.y-sz/2);
    // độ sáng cổng: tới gần sáng dần → chui vào sáng rực → trồi ra thì dịu về mức nối
    let glow=0;
    if(mine){
      if(age>=0) glow=0.35+0.65*Math.max(0,1-age/30);
      else if(dv!==undefined) glow=0.35+0.65*_lcEaseI(Math.min(1,dv/LC_DIVE_T));
      else glow=0.35*Math.max(0,1-Math.hypot(f.x-q.x,f.y-q.y)/140);
    }
    ctx.save(); ctx.globalAlpha=a;
    if(glow>0.01){ const g=ctx.createRadialGradient(q.x,q.y,sz*0.2,q.x,q.y,sz*1.25);
      g.addColorStop(0,`rgba(199,240,216,${0.55*glow})`); g.addColorStop(1,'rgba(199,240,216,0)');
      ctx.globalCompositeOperation='lighter'; ctx.fillStyle=g; ctx.fillRect(q.x-sz*1.3,q.y-sz*1.3,sz*2.6,sz*2.6); ctx.globalCompositeOperation='source-over'; }
    ctx.fillStyle='#1e2a22'; ctx.fillRect(x0-p,y0-p,sz+2*p,sz+2*p);                 // vỏ máy
    ctx.fillStyle=BG; ctx.fillRect(x0,y0,sz,sz);                                       // màn LCD
    if(glow>0.01){ ctx.globalAlpha=a*glow*0.5; ctx.fillStyle='#effff6'; ctx.fillRect(x0,y0,sz,sz); ctx.globalAlpha=a; }   // màn sáng lên
    ctx.globalAlpha=a*0.12; ctx.fillStyle=INK;                                         // lưới điểm ảnh mờ
    for(let g=p;g<sz;g+=p){ ctx.fillRect(x0+g,y0,1,sz); ctx.fillRect(x0,y0+g,sz,1); }
    ctx.globalAlpha=a; ctx.fillStyle=INK;
    ctx.fillRect(x0+p,y0+p,sz-2*p,p); ctx.fillRect(x0+p,y0+sz-2*p,sz-2*p,p);         // khung pixel
    ctx.fillRect(x0+p,y0+p,p,sz-2*p); ctx.fillRect(x0+sz-2*p,y0+p,p,sz-2*p);
    const cx=x0+Math.round(sz/2/p)*p, cy=y0+Math.round(sz/2/p)*p;
    if(age<0 || !mine){ if(dv!==undefined && mine || Math.floor(tick/18)%2===0){      // chấm mồi 3×3 nhấp nháy + 4 mũi chỉ vào
        ctx.fillRect(cx-p,cy-p,3*p,3*p);
        for(const [ax,ay] of [[0,-4],[0,4],[-4,0],[4,0]]) ctx.fillRect(cx+ax*p,cy+ay*p,p,p); } }
    else { for(let i=-3;i<=3;i+=2) ctx.fillRect(cx+i*p,cy-p,p,3*p); }                  // đã nối: hàng chân cắm pixel
    // 🌀 đang chui: mèo thu nhỏ trượt vào giữa màn LCD, mờ dần · ô pixel từ ngoài hút vào
    if(mine && dv!==undefined && age<0){
      const k=Math.min(1,dv/LC_DIVE_T), e=_lcEaseI(k), G=f._lcGhost;
      for(let i=0;i<12;i++){ const kk=(k*1.6+i/12)%1, an=i/12*Math.PI*2+i*0.7, r=sz*(1.5-1.3*_lcEaseO(kk)), s2=Math.max(1,Math.round(p*1.4*(1-kk*0.6)));
        ctx.globalAlpha=a*Math.sin(kk*Math.PI)*0.9; ctx.fillStyle=i%2?INK:'#effff6';
        ctx.fillRect(Math.round(q.x+Math.cos(an)*r-s2), Math.round(q.y+Math.sin(an)*r-s2), s2*2, s2*2); }
      if(G && G.img){ const sc=1-0.92*e, gx=G.x+(q.x-G.x)*e, gy=G.y+(q.y-G.y)*e;
        ctx.save(); ctx.beginPath(); ctx.rect(x0-sz,y0-sz*3,sz*3,sz*4); ctx.clip();
        ctx.globalAlpha=a*(1-0.85*e); ctx.translate(gx,gy); ctx.rotate(e*0.5*(left?1:-1)); ctx.scale((G.fl||G.flip)?-sc:sc, sc);
        ctx.drawImage(_stickerMask(G.img), G.sx,G.sy,G.sw,G.sh, -G.dw/2,-G.dh/2, G.dw,G.dh);
        ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=a*0.6*e;            // hoá ánh sáng LCD khi chìm vào
        ctx.drawImage(_tintMask(G.img,'#c7f0d8'), G.sx,G.sy,G.sw,G.sh, -G.dw/2,-G.dh/2, G.dw,G.dh);
        ctx.restore(); }
    }
    // ✨ vừa trồi ra: ô pixel toả ra mượt (ease-out), nhỏ dần rồi tan
    if(age>=0 && mine && age<36){
      const k=age/36, r0=_lcEaseO(k);
      for(let i=0;i<14;i++){ const an=i/14*Math.PI*2+0.3, r=sz*0.45+r0*sz*1.2, s2=Math.max(1,Math.round(p*1.5*(1-k)));
        ctx.globalAlpha=a*(1-k)*(1-k); ctx.fillStyle=i%2?INK:'#effff6';
        ctx.fillRect(Math.round(q.x+Math.cos(an)*r-s2), Math.round(q.y+Math.sin(an)*r-s2), s2*2, s2*2); }
    }
    ctx.restore();
  }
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
        f._lcBite.set(v,tick);   // (anh 26/11: đầu húc trúng địch GÂY 50 dame — trước 15/11 bỏ dame, nay bật lại; vẫn không hồi máu) + bò nhanh thêm 5%
        v.takeDamage(LC_BITE,f);
        f._lcSpd=Math.min(LC_SPD_MAX,(f._lcSpd||1)*LC_SPD_UP);
        floatTexts.push({x:f.x,y:f.y-f.size-16,text:'+5% SPD',color:'#fff59d',life:34});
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
// vẽ cả con: đường đuôi→đầu làm mượt, rải ảnh theo từng lát ~6px (đuôi neo ở góc → hoạ tiết lông không trôi khi thân dài ra)
function _lcDraw(f){
  const T=f._lcTrail, Ib=LC_IMG.BODY, It=LC_IMG.TAIL, Ih=LC_IMG.HEAD;
  if(!T || !Ib.naturalWidth || !It.naturalWidth || !Ih.naturalWidth) return;
  const k=f.size*LC_BODY_K/LC_SRC_BODY, bh=Ib.naturalHeight*k, O=LC_SRC_FEATHER*k;
  const n=T.length, P=[{x:T[n-1].x,y:T[n-1].y}];
  for(let i=n-2;i>=1;i--){ let sx=0,sy=0,c=0; for(let j=Math.max(0,i-2);j<=Math.min(n-1,i+2);j++){ sx+=T[j].x; sy+=T[j].y; c++; } P.push({x:sx/c,y:sy/c}); }
  P.push({x:f.x,y:f.y});
  { const ld=LC_SRC_FACE*k; P.push({x:f.x+Math.cos(f._lcAng)*ld, y:f.y+Math.sin(f._lcAng)*ld}); }   // mũi đầu chìa trước để MẶT nằm đúng tâm va chạm
  const C=[0]; for(let i=1;i<P.length;i++) C.push(C[i-1]+Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y));
  const tot=C[C.length-1];
  let wi=1;
  const at=s=>{ s=Math.max(0,Math.min(tot,s)); if(s<C[wi-1]) wi=1; while(wi<C.length-1 && C[wi]<s) wi++;
    const u=(s-C[wi-1])/((C[wi]-C[wi-1])||1); return {x:P[wi-1].x+(P[wi].x-P[wi-1].x)*u, y:P[wi-1].y+(P[wi].y-P[wi-1].y)*u}; };
  const fade=bh*0.7;   // đoạn thân đang chui ra khỏi màn LCD: mờ dần về phía cổng, không lộ mép cắt
  let gate=false;
  const strip=(im,u0,u1,s0,s1)=>{
    if(s1<=0) return; if(s0<0){ u0+=(u1-u0)*(-s0)/(s1-s0); s0=0; }   // phần còn ở trong cổng thì không vẽ
    const iw=im.naturalWidth, ih=im.naturalHeight, q=Math.max(1,Math.ceil((s1-s0)/6));
    for(let j=0;j<q;j++){
      const a0=s0+(s1-s0)*j/q, a1=s0+(s1-s0)*(j+1)/q, p0=at(a0), p1=at(a1), len=Math.hypot(p1.x-p0.x,p1.y-p0.y)||0.01;
      const v0=u0+(u1-u0)*j/q, v1=u0+(u1-u0)*(j+1)/q, ang=Math.atan2(p1.y-p0.y,p1.x-p0.x);
      // khúc cua: mép ngoài các lát bị toè ra thành răng lược → nới lát theo độ gắt của cua (mép trong chồng lên nhau, lông trắng đều nên không lộ)
      let da=0; if(j>0 || s0>0){ const pm=at(a0-(a1-a0)), b=Math.atan2(p0.y-pm.y,p0.x-pm.x); da=Math.abs(Math.atan2(Math.sin(ang-b),Math.cos(ang-b))); }
      const wid=len+1.2+bh*Math.min(1,da)*0.6;
      ctx.save(); if(gate) ctx.globalAlpha*=Math.min(1,(a0+a1)/2/fade); ctx.translate((p0.x+p1.x)/2,(p0.y+p1.y)/2); ctx.rotate(ang);
      ctx.drawImage(im, v0*iw, 0, Math.max(1,(v1-v0)*iw), ih, -wid/2, -bh/2, wid, bh);
      ctx.restore();
    }
  };
  const tl=It.naturalWidth*k, nl=Ih.naturalWidth*k, Lt=Ib.naturalWidth*k;
  ctx.save();
  if(tot>2){
    // bóng đổ mềm dưới thân cho có khối nằm trên sàn
    ctx.globalAlpha=0.18; ctx.strokeStyle='#000'; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.lineWidth=f.size*LC_BODY_K*0.95;
    ctx.beginPath(); ctx.moveTo(P[0].x+3,P[0].y+5); for(let i=1;i<P.length;i+=2) ctx.lineTo(P[i].x+3,P[i].y+5); ctx.lineTo(P[P.length-1].x+3,P[P.length-1].y+5); ctx.stroke();
    ctx.globalAlpha=1;
    // 🐱📟 CHUI RA: đầu ra trước, thân kéo theo; ra được 1 đoạn BẰNG CHIỀU DÀI CON MÈO TRONG ẢNH (2×size) thì đuôi mới ra khỏi cổng,
    //    rồi chót đuôi CẮM lại ở cổng và thân dài dần từ đó. Đuôi ảo nằm ở st (âm = còn trong cổng) → hoạ tiết lông trôi ra theo đầu,
    //    tới lúc đuôi ra hết thì st=0 và hoạ tiết đứng yên neo theo đuôi (liền mạch, không giật).
    const st=Math.min(0, tot-(f.size*2+tl)); gate=st<0;
    for(let s=st+tl-O;s<tot-nl+O;s+=Lt){ const e=Math.min(tot-nl+O,s+Lt); strip(Ib,0,(e-s)/Lt,s,e); }
    strip(It,0,1,st,st+tl);
    strip(Ih,0,1,tot-nl,tot);   // đầu xoay theo hướng bò (tai chĩa về trước)
  }
  ctx.restore();
}
