// ==================== 🐈‍⬛ FRIEND BỊ TIÊU DIỆT: VỠ THÀNH MẢNH NẰM LẠI → CỔNG HẮC ÁM MỞ RA, TAY BÓNG TỐI VƠ HẾT MẢNH VÀO ====================
// Lúc chết: hình Friend vỡ thành nhiều mảnh to (như bị Shinra Tensei quét), văng nhẹ ra rồi NẰM YÊN trên sàn (không tan biến).
// Solo 1vs1: cảnh thắng của bên kia xong → camera zoom vào đống mảnh, cổng đen xoáy mở cạnh đó, cánh tay bóng tối (bộ tay của
// Scared Hamster) bò ra chụp lấy, kéo hết mảnh vào cổng rồi cổng đóng lại.
let frRem=null;
const FR_REC={open:600, reach:1500, gather:2300, grab:2550, pull:3700, close0:3850, end:4600};   // ms: mở cổng → 2 tay bò ra 2 bên đống mảnh → GOM vào giữa → tóm → kéo về cổng → đóng
function _frShatter(f,L,bx,by,pow){   // bx,by,pow: (tuỳ chọn) tâm vụ nổ đẩy mảnh văng ra xa (Shinra Tensei)
  const S2=2, dw=L.dw, dh=L.dh, c=document.createElement('canvas'); c.width=Math.max(4,Math.round(dw*S2)); c.height=Math.max(4,Math.round(dh*S2));
  const x=c.getContext('2d'); x.save(); if(L.fl||L.flip){ x.translate(c.width,0); x.scale(-1,1); }
  try{ x.drawImage(L.img._noMask ? L.img : _stickerMask(L.img),L.sx,L.sy,L.sw,L.sh,0,0,c.width,c.height); }catch(e){} x.restore();   // (anh 28/11) cắt mảnh từ ảnh ĐÃ tách nền như lúc vẽ — trước dùng ảnh gốc nên mỗi mảnh dính ô nền xám
  let alpha=null; try{ alpha=x.getImageData(0,0,c.width,c.height).data; }catch(e){}
  const cols=4, rows=5, cw=c.width/cols, ch=c.height/rows, V=[];
  for(let j=0;j<=rows;j++){ V.push([]); for(let i=0;i<=cols;i++){ const edge=(i===0||j===0||i===cols||j===rows); V[j].push([i*cw+(edge?0:(Math.random()-0.5)*cw*0.6), j*ch+(edge?0:(Math.random()-0.5)*ch*0.6)]); } }
  const pieces=[];
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
    const poly=[V[j][i],V[j][i+1],V[j+1][i+1],V[j+1][i]], ox=poly.reduce((a,p)=>a+p[0],0)/4, oy=poly.reduce((a,p)=>a+p[1],0)/4;
    if(alpha){ let n=0,tot=0; for(let yy=Math.floor(j*ch);yy<(j+1)*ch;yy+=4) for(let xx=Math.floor(i*cw);xx<(i+1)*cw;xx+=4){ tot++; if(alpha[(yy*c.width+xx)*4+3]>60) n++; } if(n<tot*0.12) continue; }   // ô gần như trong suốt → bỏ
    const lx=(ox-c.width/2)/S2, ly=(oy-c.height/2)/S2, d=Math.hypot(lx,ly)||1, sp=0.5+Math.random()*0.9;   // văng NHẸ → sụp xuống chồng lên nhau thành 1 đống
    let vx=lx/d*sp+(Math.random()-0.5), vy=ly/d*sp+(Math.random()-0.5);
    if(pow){ const ax=f.x+lx-bx, ay=f.y+ly-by, ad=Math.hypot(ax,ay)||1, bp=pow*(0.7+Math.random()*0.6); vx+=ax/ad*bp; vy+=ay/ad*bp; }   // bị sóng nổ thổi văng
    pieces.push({poly, ox, oy, x:f.x+lx, y:f.y+ly, vx, vy, rot:0, vr:(Math.random()-0.5)*(pow?0.5:0.25), s:1, a:1}); }
  const sh=document.createElement('canvas'); sh.width=c.width; sh.height=c.height; { const g=sh.getContext('2d'); g.drawImage(c,0,0); g.globalCompositeOperation='source-in'; g.fillStyle='rgba(0,0,0,0.25)'; g.fillRect(0,0,sh.width,sh.height); }   // bóng đổ theo ĐÚNG hình (không theo ô cắt)
  frRem={cv:c, sh, S2, pieces, x:f.x, y:f.y, size:f.size, rec:null, done:false};
}
function _frRemTick(){
  const R=frRem; if(!R) return;
  for(const p of R.pieces){ p.x+=p.vx; p.y+=p.vy; p.vx*=0.84; p.vy*=0.84; p.rot+=p.vr; p.vr*=0.86; }   // quán tính + ma sát sàn
  if(!R.rec) return;
  const ms=performance.now()-R.rec.t0, P=R.rec.P;
  if(!R.rec.s1){ R.rec.s1=true; playSample('blackhole',0.5); }
  if(!R.rec.s2 && ms>=FR_REC.open){ R.rec.s2=true; playSample('hm_crawl',0.8,1.6); }
  if(!R.rec.s3 && ms>=FR_REC.gather-300){ R.rec.s3=true; playSample('hm_claw2',0.8); }
  if(!R.rec.s4 && ms>=FR_REC.grab){ R.rec.s4=true; playSample('hm_claw1',1.0); addShake(3,10); }
  const Hs=[0,1].map(j=>_frRecHand(ms,j));
  for(const [j,H] of Hs.entries()){ const pv=R.rec.prev[j]||H; H.vx=H.x-pv.x; H.vy=H.y-pv.y; R.rec.prev[j]={x:H.x,y:H.y}; }
  if(ms<FR_REC.grab){   // 🖐️ 2 bàn tay xoè như cái xẻng: chạm mảnh nào là ĐẨY mảnh đó đi theo tay (va chạm thật) → dồn cả đống vào giữa
    for(const H of Hs){ if(ms<FR_REC.reach-150) continue; const hr=R.size*0.95;
      for(const p of R.pieces){ const dx=p.x-H.x, dy=p.y-H.y, d=Math.hypot(dx,dy)||1;
        if(d<hr){ const push=(hr-d); p.x+=dx/d*push*0.5+H.vx*0.85; p.y+=dy/d*push*0.5+H.vy*0.85; p.vx+=H.vx*0.25; p.vy+=H.vy*0.25; p.vr+=(Math.random()-0.5)*0.08; } } }
    if(ms>=FR_REC.gather-200){ const M={x:(Hs[0].x+Hs[1].x)/2,y:(Hs[0].y+Hs[1].y)/2};   // gom chặt dần về giữa 2 tay
      for(const p of R.pieces){ p.x+=(M.x-p.x)*0.02; p.y+=(M.y-p.y)*0.02; } }
  } else {   // ✊ tóm xong: cả đống mảnh bị kẹp giữa 2 bàn tay, kéo lê về cổng, nhỏ dần lúc chui vào
    const M={x:(Hs[0].x+Hs[1].x)/2,y:(Hs[0].y+Hs[1].y)/2};
    if(!R.rec.held){ R.rec.held=true; for(const p of R.pieces){ const k=0.32; p.hx=(p.x-M.x)*k; p.hy=(p.y-M.y)*k; } }
    const dP=Math.hypot(M.x-P.x,M.y-P.y);
    for(const p of R.pieces){ p.x+=(M.x+p.hx-p.x)*0.3; p.y+=(M.y+p.hy-p.y)*0.3; p.vx=0; p.vy=0; p.rot+=0.01;
      p.s=Math.max(0.05,Math.min(1,dP/(R.size*1.4))); }
  }
  if(ms>=FR_REC.end){ frRem.done=true; frRem.pieces.length=0; }
}
// vị trí MŨI bàn tay j (0: bên trái, 1: bên phải đống mảnh) theo thời gian
function _frRecHand(ms,j){
  const R=frRem, P=R.rec.P, C=R.rec.C, v=R.rec.v, sg=j?-1:1, S=R.rec.spread;
  const L={x:C.x+v.x*S*sg, y:C.y+v.y*S*sg}, G={x:C.x+v.x*R.size*0.5*sg, y:C.y+v.y*R.size*0.5*sg}, B={x:P.x+v.x*R.size*0.35*sg, y:P.y+v.y*R.size*0.35*sg};
  const E=t=>t*t*(3-2*t);
  if(ms<FR_REC.open) return {x:B.x,y:B.y,pose:'crawlA',a:0};
  if(ms<FR_REC.reach){ const u=(ms-FR_REC.open)/(FR_REC.reach-FR_REC.open), e=E(u), bow=Math.sin(Math.PI*u)*R.size*0.8*sg;   // bò cong ra 2 bên
    return {x:B.x+(L.x-B.x)*e+v.x*bow, y:B.y+(L.y-B.y)*e+v.y*bow, pose:Math.sin(ms/90+j*1.7)>0?'crawlA':'crawlB', a:Math.min(1,u*3)}; }
  if(ms<FR_REC.gather){ const u=(ms-FR_REC.reach)/(FR_REC.gather-FR_REC.reach), e=E(u); return {x:L.x+(G.x-L.x)*e, y:L.y+(G.y-L.y)*e, pose:'lunge', a:1}; }   // quét vào giữa
  if(ms<FR_REC.grab) return {x:G.x,y:G.y,pose:'closing',a:1};
  if(ms<FR_REC.pull){ const u=(ms-FR_REC.grab)/(FR_REC.pull-FR_REC.grab), e=u*u; return {x:G.x+(B.x-G.x)*e, y:G.y+(B.y-G.y)*e, pose:'closing', a:1-Math.max(0,(u-0.85)/0.15)}; }
  return {x:B.x,y:B.y,pose:'closing',a:0};
}
function _frRemDraw(){
  const R=frRem; if(!R || R.done) return;
  const ms=R.rec?performance.now()-R.rec.t0:-1;
  // 🌑 dải bóng tối đặc (dưới mảnh): vươn từ ngoài mép sàn tới sát đống mảnh, cuối cảnh rút về
  if(R.rec) _frDarkDraw(R,ms);
  const _drawPieces=()=>{
  for(const p of R.pieces){ if(p.s<=0.06) continue; const S2=R.S2;
    ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.scale(p.s/S2,p.s/S2);
    ctx.beginPath(); p.poly.forEach((q,i)=>i?ctx.lineTo(q[0]-p.ox,q[1]-p.oy):ctx.moveTo(q[0]-p.ox,q[1]-p.oy)); ctx.closePath();
    ctx.save(); ctx.clip(); if(R.sh) ctx.drawImage(R.sh,-p.ox+4,-p.oy+6); ctx.drawImage(R.cv,-p.ox,-p.oy); ctx.restore();   // bóng đổ + mảnh: theo ĐÚNG hình Friend (anh 28/11: trước tô cả ô đa giác + viền → thành ô vuông xám trên sàn sáng)
    ctx.restore(); }
  };
  if(!(R.rec && ms>=FR_REC.grab)) _drawPieces();   // 🧩 mảnh vỡ nằm trên sàn (lúc bị 2 tay kẹp thì vẽ đè lên tay cho thấy rõ)
  // 🖐️ 2 cánh tay bóng tối (tay phải lật gương) — gốc tay chìm trong lòng cổng
  if(R.rec && ms>=FR_REC.open && ms<FR_REC.pull+50){ const P=R.rec.P, k=0.495*(R.size/40)*0.85*0.8; let drawn=false;   // tay nhỏ lại 20%
    const HH=[_frRecHand(ms,0),_frRecHand(ms,1)], bw=R.size*0.3;
    for(let j=0;j<2;j++){ const H=HH[j], O=HH[1-j], m=HM_HAND_META[H.pose]; if(!m || H.a<=0.02) continue;
      const _bu=Math.hypot(P.x-R.rec.O.x,P.y-R.rec.O.y)||1, base={x:P.x-(P.x-R.rec.O.x)/_bu*R.size*0.9+R.rec.v.x*bw*(j?-1:1), y:P.y-(P.y-R.rec.O.y)/_bu*R.size*0.9+R.rec.v.y*bw*(j?-1:1)}, ang=Math.atan2(H.y-base.y,H.x-base.x)||0, off=(m.fo??m.w*0.35)*k;   // gốc tay lùi sâu vào trong bóng tối
      const mir=(Math.cos(ang)*(O.y-H.y)-Math.sin(ang)*(O.x-H.x))>=0?1:-1;   // 🤲 lòng bàn tay (phía ngón quặp) QUAY VÀO tay kia
      const W0={x:H.x-Math.cos(ang)*off, y:H.y-Math.sin(ang)*off, a:ang};
      const hh={ax:base.x, ay:base.y, trail:[{x:base.x,y:base.y}], cph:ms/300+j*2};
      if(Math.hypot(W0.x-base.x,W0.y-base.y)>m.ww*k*0.8) _hmArmSprite(hh,W0,m.ww*k*0.97,H.a,4.2+j*3);
      _hmBlit(HM_HAND_IMG[H.pose],m,W0.x,W0.y,W0.a,k,H.a,mir); drawn=true; }
    if(drawn) _frDarkDraw(R,ms,true); }   // 🌑 mũi bóng tối phủ lên gốc 2 cánh tay → tay mọc ra TỪ bóng tối
  if(R.rec && ms>=FR_REC.grab) _drawPieces();
}
// bắt đầu cảnh cổng sau khi cảnh thắng của bên kia xong (chỉ Solo 1vs1 có camera)
// 🌫️ KHỐI MÂY ĐEN SỐNG (dùng chung Friend + Scared Hamster): chuỗi cụm khói fractal (cùng bộ mẫu khói _gpSmoke) xếp dọc
//    từ (x0,y0) tới (x1,y1), bề ngang w0 → w1; các cụm TRÔI dần về phía mũi rồi quay vòng, tự xoay + phập phồng → cảm giác
//    bóng tối đang cuộn chảy. dense: phủ thêm lõi đen đặc (để che gốc cánh tay).
function _shadowCloud(x0,y0,x1,y1,w0,w1,a,tm,seed,dense){
  const L=Math.hypot(x1-x0,y1-y0); if(L<1 || a<=0.01) return;
  const ux=(x1-x0)/L, uy=(y1-y0)/L, nx=-uy, ny=ux, n=Math.max(5,Math.ceil(L/(Math.min(w0,w1)*0.55)));
  ctx.save();
  for(let k=0;k<=n;k++){ const q=k/n, w=(w0+(w1-w0)*q)*0.55, X=x0+ux*L*q+nx*Math.sin(tm*1.1+k*1.3+seed)*w*0.15, Y=y0+uy*L*q+ny*Math.sin(tm*1.1+k*1.3+seed)*w*0.15;   // lõi đen ĐẶC
    const g=ctx.createRadialGradient(X,Y,0,X,Y,w); g.addColorStop(0,`rgba(0,0,0,${a})`); g.addColorStop(0.7,`rgba(2,0,5,${0.92*a})`); g.addColorStop(1,'rgba(2,0,5,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(X,Y,w,0,Math.PI*2); ctx.fill(); }
  for(let layer=0;layer<2;layer++){ const col=layer?'#030106':'#1a0b2a';
    for(let k=0;k<n;k++){ const q=((k+(tm*0.35+seed*0.13)%1)/n);   // cụm trôi dần về phía mũi
      const w=w0+(w1-w0)*q, d=L*q, side=(_hmHash(k+layer*31,seed)-0.5)*w*0.5+Math.sin(tm*1.3+k*1.9+seed)*w*0.12;
      const X=x0+ux*d+nx*side, Y=y0+uy*d+ny*side, R=w*(layer?0.62:0.78)*(0.9+0.12*Math.sin(tm*2.1+k*2.3+seed));
      const fade=Math.min(1,q*6)*Math.min(1,(1-q)*5+0.4);
      ctx.globalAlpha=a*fade*(layer?1:0.7);
      ctx.save(); ctx.translate(X,Y); ctx.rotate(tm*(k%2?0.35:-0.28)+k);
      ctx.drawImage(_gpSmoke(k+layer*3+Math.floor(seed),col),-R,-R,R*2,R*2); ctx.restore(); } }
  if(dense){ ctx.globalAlpha=a; const R=w1*0.6, g=ctx.createRadialGradient(x1,y1,0,x1,y1,R); g.addColorStop(0,'rgba(0,0,0,0.98)'); g.addColorStop(0.6,'rgba(3,0,8,0.9)'); g.addColorStop(1,'rgba(3,0,8,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x1,y1,R,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
}
// 🌑 dải bóng tối đặc: chuỗi khối khói đen dày từ gốc O (ngoài mép sàn) tới mũi P (sát đống mảnh), mép gợn sóng cuộn
//    tip=true: chỉ vẽ cụm đậm ở MŨI (phủ lên gốc tay)
function _frDarkDraw(R,ms,tip){
  const P=R.rec.P, O=R.rec.O, S=R.size;
  const grow=Math.min(1,ms/FR_REC.open), back=ms<FR_REC.close0?0:Math.min(1,(ms-FR_REC.close0)/(FR_REC.end-FR_REC.close0-150));
  const e=x=>x*x*(3-2*x), reach=e(grow)*(1-e(back));   // vươn tới → rút về
  if(reach<=0.01) return;
  const L=Math.hypot(P.x-O.x,P.y-O.y)||1, ux=(P.x-O.x)/L, uy=(P.y-O.y)/L, len=L*reach, tm=ms/1000, X=O.x+ux*len, Y=O.y+uy*len;
  if(tip){ _shadowCloud(X-ux*S*1.8,Y-uy*S*1.8,X,Y,S*1.5,S*1.2,1,tm,11,true); return; }   // khúc cuối đặc phủ lên gốc 2 cánh tay
  _shadowCloud(O.x,O.y,X,Y,S*6.8,S*3.4,1,tm,4,false);   // phủ 1 VÙNG LỚN
  _shadowCloud(O.x,O.y,X-ux*S*0.6,Y-uy*S*0.6,S*4.6,S*2.4,0.9,tm*1.15+3,7,false);   // lớp trong đậm hơn
}
function _frSegDist(px,py,ax,ay,bx,by){ const dx=bx-ax, dy=by-ay, l2=dx*dx+dy*dy||1, t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l2)); return Math.hypot(px-ax-dx*t,py-ay-dy*t); }   // khoảng cách điểm → đoạn thẳng
function _frKoPin(){   // chốt chỗ đứng mọi con còn sống từ tick 102 (zoom bắt đầu ở 42 + 1s đi lại) cho tới hết cảnh vơ mảnh
  if(!frRem || frRem.done || !((loop._koTimer||0)>=102)) return;
  for(const f of fighters){ if(f.dead) continue; if(!f._koPin) f._koPin=[f.x,f.y]; f.x=f._koPin[0]; f.y=f._koPin[1]; f.vx=0; f.vy=0; } }
function _frRecStart(){
  const R=frRem; if(!R || R.rec || R.done || !R.pieces.length) return;
  let cx=0,cy=0; for(const p of R.pieces){ cx+=p.x; cy+=p.y; } cx/=R.pieces.length; cy/=R.pieces.length;
  // 🌑 BÓNG TỐI ĐẶC kéo dài từ mép sàn tới sát đống mảnh, LUÔN nằm ở phía NGƯỢC với meme thắng (không phủ lên nó)
  const wn=fighters.filter(o=>!o.dead); let dx=0, dy=0;
  for(const o of wn){ const ddx=cx-o.x, ddy=cy-o.y, dd=Math.hypot(ddx,ddy)||1; dx+=ddx/dd; dy+=ddy/dd; }
  if(!wn.length || Math.hypot(dx,dy)<0.01){ dx=cx-W/2; dy=cy-H/2; } const dl=Math.hypot(dx,dy)||1; dx/=dl; dy/=dl;
  const P={x:cx+dx*R.size*1.5, y:cy+dy*R.size*1.5};   // mũi bóng tối: sát sau đống mảnh (2 tay mọc ra từ đây)
  let tE=1e9; if(dx>0.01) tE=Math.min(tE,(W-cx)/dx); if(dx<-0.01) tE=Math.min(tE,-cx/dx); if(dy>0.01) tE=Math.min(tE,(H-cy)/dy); if(dy<-0.01) tE=Math.min(tE,-cy/dy);
  const O={x:cx+dx*(tE+R.size*1.5), y:cy+dy*(tE+R.size*1.5)};   // gốc bóng tối: tràn ra tận ngoài mép sàn
  const ux=cx-P.x, uy=cy-P.y, ul=Math.hypot(ux,uy)||1, v={x:-uy/ul, y:ux/ul};   // v: hướng vuông góc với đường cổng → đống mảnh
  let sp=0; for(const p of R.pieces) sp=Math.max(sp,Math.abs((p.x-cx)*v.x+(p.y-cy)*v.y));
  R.rec={t0:performance.now(), P, O, C:{x:cx,y:cy}, v, spread:sp+R.size*1.0, prev:[null,null]};
}
function _mwKitKat(f,L){
  const e=f.enemy, side=e ? (e.x>=f.x?-1:1) : (Math.random()<0.5?-1:1);   // nửa trên đổ VỀ PHÍA xa kẻ vừa chém
  mwKitkat.push({L:{img:L.img,sx:L.sx,sy:L.sy,sw:L.sw,sh:L.sh,dw:L.dw,dh:L.dh,fl:(L.fl!==undefined?L.fl:L.flip)}, x:f.x, y:f.y, side,
    cut:0.06, tilt:-0.1*side, t:0, dx:0, dy:0, vy:0, rot:0, landed:false, wob:0, bx:0, size:f.size, color:f.color});
  playSample('sm_slash',0.9);
}
function _mwKitkatDraw(){
  for(const K of mwKitkat){ K.t++;
    const {img,sx,sy,sw,sh,dw,dh,fl}=K.L, yc=K.cut*dh, x=K.x, y=K.y, t=K.t;
    const cutL=yc+Math.tan(K.tilt)*(-dw/2), cutR=yc+Math.tan(K.tilt)*(dw/2), W2=dw*0.75;   // đường cắt hơi chéo
    const topPoly=[[-W2,-dh],[W2,-dh],[W2,cutR+(cutR-cutL)/dw*(W2-dw/2)],[-W2,cutL-(cutR-cutL)/dw*(W2-dw/2)]];
    const botPoly=[[-W2,cutL-(cutR-cutL)/dw*(W2-dw/2)],[W2,cutR+(cutR-cutL)/dw*(W2-dw/2)],[W2,dh],[-W2,dh]];
    const py=(-dh/2+yc)/2;   // tâm nửa trên
    // ── vật lý nửa trên: 6 frame đứng yên → trượt theo đường cắt → rơi + đổ nghiêng nằm xuống đất
    if(t>6 && !K.landed){
      if(t<=24){ const k=(t-6)/18, e=k*k*(3-2*k); K.dx=K.side*dw*0.22*e; K.dy=Math.tan(K.tilt)*K.dx*0.6; K.rot=K.side*0.15*e; }
      else { K.vy+=0.55; K.dy+=K.vy; K.dx+=K.side*0.9; K.rot+=(K.side*1.45-K.rot)*0.12;
        if(y+K.dy+py >= y+dh/2-dw*0.3){ K.landed=true; K.dy=dh/2-dw*0.3-py; K.rot=K.side*1.45; K.wob=10; spawnParticles(x+K.dx,y+dh/2-4,'#bdbdbd',10,false,false); addShake(3,6); } } }
    if(K.wob>0) K.wob--;
    // ↔️ 2 nửa TÁCH HẲN nhau, không đè lên nhau: nửa dưới lùi nhẹ về phía ngược lại, nửa trên trượt tiếp cho đủ khoảng hở
    if(t>6){ K.bx+=(-K.side*dw*0.3-K.bx)*0.12; if(K.landed){ const need=K.side*dw*0.9; if(Math.abs(K.dx)<Math.abs(need)) K.dx+=(need-K.dx)*0.15; } }
    const half=(c,poly,ox,oy,rot,pivY)=>{ c.save(); c.translate(ox,oy); c.translate(0,pivY); c.rotate(rot); c.translate(0,-pivY);
      c.beginPath(); poly.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])); c.closePath(); c.clip();
      if(fl) c.scale(-1,1); c.drawImage(img,sx,sy,sw,sh,-dw/2,-dh/2,dw,dh); c.restore(); };
    // nửa dưới: đứng yên, lắc nhẹ lúc vừa bị cắt
    const bw=t<40 ? Math.sin(t*0.6)*0.05*(1-t/40) : 0;
    const topOY=K.dy+(K.landed?Math.sin(K.wob*0.9)*K.wob*0.25:0);
    // 💥 nằm đủ 3s → MỖI NỬA vỡ mảnh như cái chết thường
    if(K.landed && (K.landT=(K.landT||0)+1)>=180){
      const S=Math.ceil(Math.max(dw,dh)*1.6);
      const shatter=(poly,ox,oy,rot,pivY)=>{ const cv=document.createElement('canvas'); cv.width=cv.height=S; cv._noMask=true;
        half(cv.getContext('2d'),poly,S/2,S/2,rot,pivY);
        _spawnDeathShards(x+ox,y+oy,K.size,K.color,{img:cv,sx:0,sy:0,sw:S,sh:S,dw:S,dh:S}); };
      shatter(botPoly,K.bx,0,bw,dh/2); shatter(topPoly,K.dx,topOY,K.rot,py);
      playSample('death_break',0.6); K.gone=true; continue; }
    ctx.save(); ctx.translate(x,y);
    half(ctx,botPoly,K.bx,0,bw,dh/2);
    half(ctx,topPoly,K.dx,topOY,K.rot,py);
    ctx.restore();
    // vệt chém loé ngang (8 frame đầu) + máu bắn ở vết cắt
    if(t<=10){ const a=1-t/10, ext=dw*1.3; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
      for(const [lw,c] of [[10,`rgba(120,220,255,${0.35*a})`],[4,`rgba(200,240,255,${0.8*a})`],[1.6,`rgba(255,255,255,${a})`]]){
        ctx.strokeStyle=c; ctx.lineWidth=lw; ctx.beginPath(); ctx.moveTo(x-ext,y+yc+Math.tan(K.tilt)*(-ext)); ctx.lineTo(x+ext,y+yc+Math.tan(K.tilt)*ext); ctx.stroke(); }
      ctx.restore(); }
    if(t===6){ for(let i=0;i<14;i++){ const a=(Math.random()<0.5?0:Math.PI)+(Math.random()-0.5)*0.9, v=2+Math.random()*4;
      particles.push({x:x+(Math.random()-0.5)*dw*0.5, y:y+yc, vx:Math.cos(a)*v, vy:Math.sin(a)*v-1.5, color:Math.random()<0.5?'#c62828':'#8e0000', gravity:0.18, life:28, maxLife:28, size:1.5+Math.random()*2}); } }
  }
  if(mwKitkat.some(K=>K.gone)) mwKitkat=mwKitkat.filter(K=>!K.gone); }
// 🌈 NYAN CAT — ĐUÔI CẦU VỒNG SỐNG: dải 6 màu bám theo đường mèo vừa bay qua (≈22 tick gần nhất), gợn sóng chạy
//    ngược về sau, thon dần + mờ dần về cuối, kèm vài đốm sao lấp lánh rơi rớt. Thay cho cầu vồng in cứng trong ảnh PNG cũ.
const _NY_CLR=['#ff2a2a','#ff9a1a','#ffee22','#33dd33','#2a9dff','#8a3dff'];
function _nyTailDraw(f){
  const T=f._nyTail; if(!T || T.length<3) return;
  const n=T.length, W0=f.size*0.62, band=W0/6;
  // pháp tuyến tại từng điểm (trung bình 2 đoạn kề) — đứng yên thì dải vẫn nằm ngang sau mông
  const N=T.map((p,i)=>{ const a=T[Math.max(0,i-1)], b=T[Math.min(n-1,i+1)]; let dx=b.x-a.x, dy=b.y-a.y, l=Math.hypot(dx,dy);
    if(l<0.5){ dx=-(f._nyFx||1); dy=0; l=1; } return {x:-dy/l, y:dx/l}; });
  // dải đứng yên (mèo không chạy) vẫn phải có độ dài → kéo các điểm trùng nhau giãn ra phía sau
  const P=T.map((p,i)=>({x:p.x, y:p.y}));
  let len=0; for(let i=1;i<n;i++) len+=Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y);
  if(len<f.size*1.2){ const k=f.size*1.2/(n-1); for(let i=0;i<n;i++){ P[i].x=T[0].x-(f._nyFx||1)*k*i; P[i].y=T[0].y; } }
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
  for(let b=-1;b<_NY_CLR.length;b++){   // b=-1: lớp quầng sáng mờ bên dưới
    ctx.beginPath();
    for(let i=0;i<n;i++){
      const t=i/(n-1), w=W0*(1-0.55*t), wave=Math.sin(i*0.55 - tick*0.35)*f.size*0.07*t;
      const off=(b<0?0:(b-2.5)*(w/6))+wave;
      const x=P[i].x+N[i].x*off, y=P[i].y+N[i].y*off;
      i?ctx.lineTo(x,y):ctx.moveTo(x,y);
    }
    if(b<0){ ctx.globalCompositeOperation='lighter'; ctx.strokeStyle='rgba(255,200,255,0.18)'; ctx.lineWidth=W0*1.5; ctx.globalAlpha=1; }
    else { ctx.globalCompositeOperation='source-over'; ctx.strokeStyle=_NY_CLR[b]; ctx.lineWidth=band+0.8; ctx.globalAlpha=0.95; }
    ctx.stroke();
  }
  // fade cuối đuôi: phủ dần bằng destination-out không làm được trên canvas chung → vẽ mấy chấm sao thay cho cảm giác tan
  ctx.globalCompositeOperation='lighter';
  for(let i=3;i<n;i+=4){ const tw=Math.sin(tick*0.3+i*1.3+(f.slotIdx||0)); if(tw<0.4) continue;
    const q=P[i], o=((i*31)%9-4)*band; ctx.fillStyle=`rgba(255,255,255,${(tw-0.4)*1.4})`;
    ctx.beginPath(); ctx.arc(q.x+N[i].x*o, q.y+N[i].y*o, 1+band*0.35*(tw-0.4), 0, Math.PI*2); ctx.fill(); }
  ctx.restore();
}
// 🌋 SCREAM CAT — ECHO SLAM (kiểu Earthshaker): hét = DẬM ĐẤT. Tâm loé trắng → hố lõm + vết nứt đất răng cưa toả ra
//    (rực hồng ở khe rồi nguội dần) → SÓNG CHẤN ĐỘNG mép lởm chởm lan khắp sàn → đá vụn bắn tung lên rồi rơi lăn lóc →
//    sóng chạm tới con địch nào thì từ chỗ con đó VỌNG LẠI 1 tiếng dội (vòng nhỏ + nứt + đá) đúng lúc sóng tới.
//    Mọi thứ đếm theo khung VẼ; tối đa 3 cú cùng lúc (cú cũ nhất bị bỏ) cho nhẹ máy.
let scEcho=[];
const SC_EC_LIFE=84, SC_EC_WAVE=44;
function _scCrack(x,y,ang,len,seg){   // 1 vết nứt răng cưa: list điểm từ tâm ra ngoài
  const pts=[{x,y,d:0}]; let a=ang, cx=x, cy=y, d=0;
  while(d<len){ const st=seg*(0.6+Math.random()*0.8); a+=(Math.random()-0.5)*0.7; cx+=Math.cos(a)*st; cy+=Math.sin(a)*st; d+=st; pts.push({x:cx,y:cy,d}); }
  return {pts,len:d};
}
function _scRocks(x,y,n,spd){ const R=[]; for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, v=spd*(0.4+Math.random()*0.8);
  R.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*0.7,z:0,vz:3+Math.random()*5,rot:Math.random()*6,vr:(Math.random()-0.5)*0.4,
    r:2+Math.random()*3.5,c:['#8d6e63','#a1887f','#5d4037','#bcaaa4'][i%4],k:[0.8+Math.random()*0.4,0.7+Math.random()*0.5,0.8+Math.random()*0.4,0.7+Math.random()*0.5],bounced:0}); } return R; }
// 📶 CHIA MỨC theo dame nhận vào:
//    <50      → hét nhẹ: chỉ 1 VÒNG ĐẨY mềm, không nứt/đá/vọng
//    50–120   → ~65% hiệu ứng (ít nứt hơn, ngắn hơn, ít đá)
//    >120     → 100% Echo Slam
//    >300     → thêm RUNG LẮC DỮ DỘI (nhiều đợt)
// 😱 CÚ HÉT mỗi 4s: dame D = dame lớn nhất Scream Cat từng nhận (vào trận = 10). Đẩy văng + gây D lên MỌI địch
//    (meme + quân triệu hồi), VFX/lực đẩy chia mức theo D như _scEchoSlam bên dưới.
const SC_SCREAM_EVERY=240;   // 4s (anh đổi 11/11, trước 120 = 2s)
function _scScream(f){
  const D=Math.max(1,Math.round(f._scMax||10));
  const foes=[...fighters.filter(o=>o.team!==f.team&&!o.dead), ..._summonFoes(f.team)];
  const targets=foes.map(u=>({x:u.x,y:u.y,s:u.size||20}));   // chốt vị trí TRƯỚC khi bị đẩy văng
  const push=D*(D<50?0.18:D<=120?0.3:0.35);   // 📶 <50 đẩy nhẹ · 50-120 mạnh hơn · >120 mạnh nhất
  for(const u of foes){ const dx=u.x-f.x, dy=u.y-f.y, d=Math.hypot(dx,dy)||1;
    u.vx=(u.vx||0)+dx/d*push; u.vy=(u.vy||0)+dy/d*push; if(fighters.includes(u)){ u._screamPushed=true; u._screamBy=f; }
    u.takeDamage(D, f); }
  playSample('scream_attack', D<50?0.55:0.9);
  _scEchoSlam(f, D, targets);   // 🌋 VFX kiểu Echo Slam theo mức D
  f.attackAvatarTimer=51; f.screamCooldown=51; f._screamWaveT=102;
}
// 🔢 SỐ DAME trên đầu Scream Cat — càng to càng NGUY HIỂM: to dần, đổi màu trắng→vàng→cam→đỏ→đỏ tím, rung giật,
//    quầng đỏ đập quanh người, 💀 + tia lửa bốc lên, sét đỏ loé quanh thân ở mức cao nhất; vòng nhỏ dưới số = tiến độ tới cú hét.
function _scHeadDraw(){
  for(const f of fighters){ if(f.type!=='screamcat' || f.dead) continue;
    const v=Math.round(f._scMax||10), L=v<50?0:v<=120?1:v<=200?2:v<=300?3:4, tt=tick;
    const col=['#ffffff','#ffe14d','#ff8a1f','#ff2a2a','#ff1757'][L];
    ctx.save();
    // quầng nguy hiểm quanh thân (mức ≥2)
    if(L>=2){ const pul=0.5+0.5*Math.sin(tt*(0.12+L*0.04)), R=f.size*(1.25+0.15*pul+L*0.08);
      const g=ctx.createRadialGradient(f.x,f.y,f.size*0.6,f.x,f.y,R); g.addColorStop(0,'rgba(255,40,40,0)'); g.addColorStop(0.7,`rgba(255,${L>=4?20:60},40,${0.12+0.1*pul+L*0.04})`); g.addColorStop(1,'rgba(255,0,0,0)');
      ctx.globalCompositeOperation='lighter'; ctx.fillStyle=g; ctx.beginPath(); ctx.arc(f.x,f.y,R,0,Math.PI*2); ctx.fill(); ctx.globalCompositeOperation='source-over'; }
    // sét đỏ loé quanh thân (mức 4)
    if(L>=4 && (tt%9)<3){ ctx.strokeStyle='rgba(255,60,90,0.85)'; ctx.lineWidth=1.6; ctx.beginPath();
      let a=Math.random()*Math.PI*2, r=f.size*1.1; ctx.moveTo(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r);
      for(let k=0;k<5;k++){ a+=0.25+Math.random()*0.2; r=f.size*(1.05+Math.random()*0.35); ctx.lineTo(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r); } ctx.stroke(); }
    // con số
    const pop=f._scPop>0 ? 1+0.45*Math.sin(f._scPop/18*Math.PI) : 1;
    const fs=Math.round((13+Math.min(20,v/14))*pop), jit=L>=2?(L-1)*0.9:0;
    const nx=f.x+(Math.random()-0.5)*jit*2, ny=_footY(f)+12+(Math.random()-0.5)*jit*2;   // 👣 (anh 04/12: số dame che thanh máu) xuống DƯỚI CHÂN như mọi số đếm khác
    ctx.font=`900 ${fs}px "Press Start 2P", monospace`; ctx.textAlign='center'; ctx.textBaseline='middle';
    const txt=(L>=3?'💀':'')+v;
    ctx.shadowColor=col; ctx.shadowBlur=4+L*4+(L>=2?4*Math.sin(tt*0.3):0);
    ctx.lineWidth=Math.max(3,fs*0.22); ctx.strokeStyle=L>=3?'#2a0008':'#1a1a1a'; ctx.strokeText(txt,nx,ny);
    ctx.fillStyle=(L>=4 && (tt%10)<5)?'#ffffff':col; ctx.fillText(txt,nx,ny);
    ctx.shadowBlur=0;
    // tia lửa bốc lên từ con số (mức ≥3)
    if(L>=3 && Math.random()<0.5) particles.push({x:nx+(Math.random()-0.5)*fs*1.5,y:ny-fs*0.4,vx:(Math.random()-0.5)*0.6,vy:-1-Math.random()*1.2,color:Math.random()<0.5?'#ff3d00':'#ffab00',gravity:0,life:20,maxLife:20,size:1.5+Math.random()*1.5,isFire:true});
    // vòng tiến độ tới cú hét
    const pr=Math.min(1,(f._scTick||0)/SC_SCREAM_EVERY), cy2=_footY(f)+12, cx2=f.x+ctx.measureText(txt).width/2+10;   // vòng tiến độ tới cú hét: cạnh PHẢI con số
    ctx.lineWidth=2.5; ctx.strokeStyle='rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.arc(cx2,cy2,4.5,0,Math.PI*2); ctx.stroke();
    ctx.strokeStyle=col; ctx.beginPath(); ctx.arc(cx2,cy2,4.5,-Math.PI/2,-Math.PI/2+pr*Math.PI*2); ctx.stroke();
    ctx.restore();
  }
}
function _scEchoSlam(f,dmg,targets){
  const maxR=Math.hypot(W,H);
  if(dmg<50){ scEcho.push({simple:true,x:f.x,y:f.y,s:f.size,t:0,maxR}); addShake(3,5); if(scEcho.length>3) scEcho.shift(); return; }
  const full=dmg>120, pw=full ? 1+Math.min(0.5,(dmg-120)/400) : 0.65;
  const n=full?9:6, cracks=[]; for(let i=0;i<n;i++) cracks.push(_scCrack(f.x,f.y,(i/n)*Math.PI*2+(Math.random()-0.5)*0.5,(90+Math.random()*90)*pw,16));
  const echoes=targets.map(t=>{ const d=Math.hypot(t.x-f.x,t.y-f.y), q=1-Math.sqrt(Math.max(0,1-d/maxR));
    return {x:t.x,y:t.y,s:t.s*(full?1:0.75),at:Math.max(2,Math.round(q*SC_EC_WAVE)),on:false,cracks:null,rocks:null,lite:!full}; });
  const jag=[]; for(let i=0;i<48;i++) jag.push((Math.random()-0.5)*2);
  scEcho.push({x:f.x,y:f.y,s:f.size,t:0,pw,maxR,cracks,echoes,jag,rocks:_scRocks(f.x,f.y,Math.round((full?12:6)*pw),6*pw),quake:dmg>300?3:0});
  if(scEcho.length>3) scEcho.shift();
  addShake(full?9:6, full?14:10);
  if(dmg>300){ addShake(24,20); }   // (dur ≤ str-2 để KHÔNG kích lớp chớp trắng toàn màn của addShake lớn)   // 💥 rung lắc dữ dội (thêm 3 đợt dư chấn trong _scEchoDrawOver)
}
function _scRocksStep(R){ for(const r of R){ if(r.bounced>=2){ r.vx*=0.85; r.vy*=0.85; } r.x+=r.vx; r.y+=r.vy; r.rot+=r.vr;
  r.vz-=0.45; r.z+=r.vz; if(r.z<=0){ r.z=0; if(r.bounced<2){ r.vz=-r.vz*0.35; r.bounced++; r.vx*=0.6; r.vy*=0.6; } else r.vz=0; } } }
function _scRocksDraw(R,a){ for(const r of R){
  ctx.globalAlpha=a*0.35; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(r.x,r.y+r.r*0.6,r.r,r.r*0.4,0,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=a; ctx.fillStyle=r.c; ctx.save(); ctx.translate(r.x,r.y-r.z); ctx.rotate(r.rot); ctx.beginPath();
  ctx.moveTo(r.r*r.k[0],0); ctx.lineTo(0,r.r*r.k[1]); ctx.lineTo(-r.r*r.k[2],0); ctx.lineTo(0,-r.r*r.k[3]); ctx.closePath(); ctx.fill(); ctx.restore(); } ctx.globalAlpha=1; }
function _scCracksDraw(cracks,grow,a,glow,w){
  ctx.lineCap='round'; ctx.lineJoin='round';
  for(const c of cracks){ const L=c.len*grow;
    for(let pass=0;pass<2;pass++){ if(pass===1 && glow<=0.01) break;
      for(let i=1;i<c.pts.length;i++){ const p0=c.pts[i-1], p1=c.pts[i]; if(p0.d>L) break;
        const k=Math.min(1,(L-p0.d)/Math.max(1,p1.d-p0.d)), x1=p0.x+(p1.x-p0.x)*k, y1=p0.y+(p1.y-p0.y)*k, taper=1-p0.d/c.len;
        ctx.beginPath(); ctx.moveTo(p0.x,p0.y); ctx.lineTo(x1,y1);
        if(pass===0){ ctx.strokeStyle=`rgba(25,8,18,${a*0.85})`; ctx.lineWidth=(1+w*taper); }
        else { ctx.strokeStyle=`rgba(255,110,180,${glow*taper})`; ctx.lineWidth=Math.max(0.6,w*0.45*taper); }
        ctx.stroke(); } } } }
// 🌊 1 GỢN SÓNG MÉO (kiểu Echo Slam): KHÚC XẠ THẬT — chụp lại khung hình hiện tại rồi vẽ đè dải vành khuyên
//    (viền méo theo 3 sóng sin trôi) bằng chính ảnh đó phóng/co nhẹ quanh tâm → sàn, meme, mọi thứ bên dưới bị
//    bẻ cong như nhìn qua sóng chấn động. Chỉ thêm 1 lớp bụi rất mờ + mép sáng mảnh ở đầu sóng.
let _scEcSnap=null, _scEcSnapOk=false;
function _scGrab(){
  if(_scEcSnapOk) return _scEcSnap;
  const cv=ctx.canvas;
  if(!_scEcSnap || _scEcSnap.width!==cv.width || _scEcSnap.height!==cv.height){ _scEcSnap=document.createElement('canvas'); _scEcSnap.width=cv.width; _scEcSnap.height=cv.height; }
  const c=_scEcSnap.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,cv.width,cv.height); c.drawImage(cv,0,0);
  _scEcSnapOk=true; return _scEcSnap;
}
function _scRingPath(cx,cy,r0,r1,seed,t){   // vành khuyên viền méo
  const N=72, pt=(j,r)=>{ const th=j/N*Math.PI*2, k=1+0.06*Math.sin(3*th+seed+t*0.09)+0.035*Math.sin(7*th-t*0.13+seed*2.3)+0.02*Math.sin(13*th+seed*4.1+t*0.2);
    return [cx+Math.cos(th)*r*k, cy+Math.sin(th)*r*k]; };
  ctx.beginPath();
  for(let j=0;j<=N;j++){ const q=pt(j,r1); j?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]); } ctx.closePath();
  for(let j=N;j>=0;j--){ const q=pt(j,Math.max(0,r0)); j===N?ctx.moveTo(q[0],q[1]):ctx.lineTo(q[0],q[1]); } ctx.closePath();
}
function _scLens(cx,cy,r0,r1,seed,t,k){   // vẽ ảnh chụp phóng k quanh tâm, cắt theo vành khuyên
  const snap=_scGrab(); if(!snap) return;
  ctx.save(); _scRingPath(cx,cy,r0,r1,seed,t); ctx.clip();
  const M=ctx.getTransform(), d=M.transformPoint(new DOMPoint(cx,cy));
  ctx.setTransform(k,0,0,k,d.x*(1-k),d.y*(1-k)); ctx.globalAlpha=1; ctx.drawImage(snap,0,0);
  ctx.restore();
}
function _scRipple(cx,cy,R,w,a,seed,t){
  if(R<3 || a<=0.01) return;
  const amp=0.045*a*Math.min(1.6,w/18);
  _scLens(cx,cy,R,R+w*0.6,seed,t,1+amp);          // khúc xạ: nửa ngoài phồng ra
  _scLens(cx,cy,R-w*0.6,R,seed,t,1-amp*0.6);      //          nửa trong hút vào
  // 🟫 GỜ BỤI MỀM: 8 nét chồng nhau dọc bề ngang dải, màu chuyển tối (sau) → nâu cát → sáng kem (đầu sóng), không viền cứng
  const N=72, K=[]; for(let j=0;j<=N;j++){ const th=j/N*Math.PI*2; K.push([Math.cos(th),Math.sin(th),1+0.06*Math.sin(3*th+seed+t*0.09)+0.035*Math.sin(7*th-t*0.13+seed*2.3)+0.02*Math.sin(13*th+seed*4.1+t*0.2)]); }
  const C=[[70,45,35,0.10],[95,65,48,0.16],[130,95,70,0.22],[165,125,92,0.26],[195,160,125,0.28],[225,195,165,0.26],[245,225,205,0.2],[255,245,235,0.12]];
  ctx.save(); ctx.lineJoin='round';
  for(let i=0;i<C.length;i++){ const off=-w*0.6+i*(w*1.2/(C.length-1)), rr=R+off; if(rr<1) continue;
    ctx.beginPath(); for(let j=0;j<=N;j++){ const q=K[j], x=cx+q[0]*rr*q[2], y=cy+q[1]*rr*q[2]; j?ctx.lineTo(x,y):ctx.moveTo(x,y); }
    ctx.strokeStyle=`rgba(${C[i][0]},${C[i][1]},${C[i][2]},${C[i][3]*a})`; ctx.lineWidth=w*0.32; ctx.stroke(); }
  // 🌪️ vệt bụi xoáy: vài cung sáng ngắn chạy vòng theo dải
  ctx.lineCap='round';
  for(let i=0;i<10;i++){ const th0=seed*1.7+i*0.63+t*0.035*(i%2?1:-1), span=0.18+0.12*((i*7)%5)/5, rr=R+(((i*13)%7)/7-0.5)*w*0.8;
    const j=Math.round(((th0%(Math.PI*2))+Math.PI*2)%(Math.PI*2)/(Math.PI*2)*N), kk=K[j][2];
    ctx.strokeStyle=`rgba(255,240,225,${0.35*a})`; ctx.lineWidth=Math.max(1,w*0.08);
    ctx.beginPath(); ctx.arc(cx,cy,rr*kk,th0,th0+span); ctx.stroke(); }
  ctx.restore();
}
// 🌀 GỢN XOÁY KHÚC XẠ (kiểu Echo Slam Dota): chụp khung hình rồi vẽ lại TỪNG DẢI vành khuyên mỏng với ảnh
//    phóng/co + XOAY nhẹ quanh tâm, dải kề nhau lệch chiều nhau → sàn + meme bên dưới bị vặn xoắn gợn sóng như mặt nước.
//    Mỗi dải phủ thêm 1 lớp ánh vàng / bóng tối rất mờ cho ra vân gợn, mép đầu sóng sáng vàng.
function _scSwirlLens(cx,cy,r0,r1,k,rot,wob,seed,t){
  const snap=_scGrab(); if(!snap) return;
  ctx.save(); _scRingPathW(cx,cy,r0,r1,wob,seed,t); ctx.clip();
  const M=ctx.getTransform(), d=M.transformPoint(new DOMPoint(cx,cy)), c=Math.cos(rot)*k, sn=Math.sin(rot)*k;
  ctx.setTransform(c,sn,-sn,c, d.x-(c*d.x-sn*d.y), d.y-(sn*d.x+c*d.y)); ctx.drawImage(snap,0,0);
  ctx.restore();
}
function _scRingPathW(cx,cy,r0,r1,wob,seed,t){
  const N=64, pt=(j,r)=>{ const th=j/N*Math.PI*2, k=1+wob*(Math.sin(5*th+seed+t*0.15)*0.6+Math.sin(11*th-t*0.2+seed*2.1)*0.4);
    return [cx+Math.cos(th)*r*k, cy+Math.sin(th)*r*k]; };
  ctx.beginPath();
  for(let j=0;j<=N;j++){ const q=pt(j,r1); j?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]); } ctx.closePath();
  for(let j=N;j>=0;j--){ const q=pt(j,Math.max(0,r0)); j===N?ctx.moveTo(q[0],q[1]):ctx.lineTo(q[0],q[1]); } ctx.closePath();
}
// 1 cụm gợn: các dải mỏng từ mép đầu R lùi vào trong 1 khoảng `zone`
function _scSwirl(cx,cy,R,zone,bw,a,seed,t,str){
  if(R<4 || a<=0.01) return;
  const n=Math.max(1,Math.floor(Math.min(zone,R)/bw));
  for(let i=0;i<n;i++){ const r1=R-i*bw, r0=r1-bw; if(r0<0) break;
    const fall=a*(1-i/n), sg=(i%2?-1:1);
    _scSwirlLens(cx,cy,r0,r1, 1+sg*0.035*fall*str, sg*0.03*fall*str+0.02*fall*str, 0.012, seed+i*0.7, t);
    ctx.save(); _scRingPathW(cx,cy,r0,r1,0.012,seed+i*0.7,t);
    ctx.fillStyle= sg>0 ? `rgba(255,214,110,${0.16*fall})` : `rgba(60,40,10,${0.10*fall})`; ctx.fill(); ctx.restore();
  }
  ctx.save(); ctx.globalCompositeOperation='lighter';   // mép đầu sóng vàng sáng
  _scRingPathW(cx,cy,R-2.5,R,0.012,seed,t); ctx.fillStyle=`rgba(255,230,140,${0.6*a})`; ctx.fill(); ctx.restore();
}
function _scEchoDrawOver(){
  _scEcSnapOk=false;   // mỗi khung chụp lại 1 lần (lười: chỉ khi có gợn sóng cần vẽ)
  for(let i=scEcho.length-1;i>=0;i--){ const E=scEcho[i]; E.t++; const t=E.t;
    if(E.simple){   // 🔈 hét nhẹ (<50): vòng sóng TRẮNG toả nhẹ như bản gốc
      if(t>60){ scEcho.splice(i,1); continue; }
      const pct=t/60;
      ctx.save();
      for(let wi=0;wi<4;wi++){ const wR=E.maxR*(pct-wi*0.14); if(wR<=0) continue;
        const al=Math.max(0,0.75*(1-pct)-wi*0.12); if(al<=0) continue;
        ctx.beginPath(); ctx.arc(E.x,E.y,wR,0,Math.PI*2); ctx.strokeStyle=`rgba(255,255,255,${al})`; ctx.lineWidth=7-wi*1.2;
        ctx.shadowColor='rgba(255,255,255,0.6)'; ctx.shadowBlur=10; ctx.stroke(); }
      ctx.restore();
      continue; }
    if(t>SC_EC_LIFE){ scEcho.splice(i,1); continue; }
    if(E.quake && (t===14||t===28||t===42||t===56)){ addShake(18,14); }   // 💥 >300: dư chấn rung lắc dữ dội
    if(E.seed===undefined) E.seed=Math.random()*9;
    const a=Math.max(0,1-t/SC_EC_LIFE), q=Math.min(1,t/SC_EC_WAVE), ease=1-(1-q)*(1-q), wa=Math.pow(1-q,0.9);
    ctx.save();
    // 🌀 gợn xoáy chính lan ra (mức 50-120 dùng dải ngắn + yếu hơn)
    if(q<1) _scSwirl(E.x,E.y,E.maxR*ease,(E.pw<1?120:230)*E.pw,13,wa,E.seed,t,E.pw<1?0.7:1.15);
    // ✨ quầng vàng ở tâm + vệt xoáy vàng quay quanh tâm
    { const gr=E.s*(2.2+1.2*Math.min(1,t/12))*E.pw, al=Math.max(0,1-t/50), g=ctx.createRadialGradient(E.x,E.y,0,E.x,E.y,gr);
      g.addColorStop(0,`rgba(255,250,215,${0.85*al})`); g.addColorStop(0.35,`rgba(255,205,80,${0.55*al})`); g.addColorStop(1,'rgba(255,170,40,0)');
      ctx.globalCompositeOperation='lighter'; ctx.fillStyle=g; ctx.beginPath(); ctx.arc(E.x,E.y,gr,0,Math.PI*2); ctx.fill();
      ctx.lineCap='round';
      for(let k=0;k<7;k++){ const rr=gr*(0.35+k*0.09), th=E.seed+k*0.9+t*0.16*(1+k*0.1);
        ctx.strokeStyle=`rgba(255,225,120,${0.5*al})`; ctx.lineWidth=2.2; ctx.beginPath(); ctx.arc(E.x,E.y,rr,th,th+0.9+0.3*(k%3)); ctx.stroke(); }
      ctx.globalCompositeOperation='source-over'; }
    // 🔊 tiếng vọng: sóng chạm con địch nào thì từ đó bật ra 1 cụm gợn xoáy nhỏ + loé vàng
    for(const e of E.echoes){
      if(!e.on && t>=e.at){ e.on=true; e.seed=Math.random()*9; if(!e.lite) addShake(3,5); }
      if(!e.on) continue;
      const tt=t-e.at;
      if(tt<28){ const k=tt/28, R=e.s*(0.8+3.2*(1-(1-k)*(1-k)));
        _scSwirl(e.x,e.y,R,e.s*(e.lite?1.2:1.8),10,(1-k),e.seed,tt,e.lite?0.8:1.1);
        if(tt<8){ ctx.globalCompositeOperation='lighter'; ctx.fillStyle=`rgba(255,215,110,${0.35*(1-tt/8)})`; ctx.beginPath(); ctx.arc(e.x,e.y,e.s*0.9,0,Math.PI*2); ctx.fill(); ctx.globalCompositeOperation='source-over'; } }
    }
    ctx.restore();
  } }
