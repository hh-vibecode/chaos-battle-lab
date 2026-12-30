// ===== 🪨 VẾT VỠ SÀN + VIỀN ĐÁ dựng bằng BLENDER (anh 08/12: "sân như làm bằng đá, tác động vật lý vào phải chuẩn"; "vỡ nham nhở, không thẳng chằn chặn") =====
// Ảnh dựng sẵn bằng tools/blender/floor_dmg.py → assets/img/floor/*.webp, MÃ HOÁ: R = sáng/tối so với mặt phẳng ×128 · G = lộ LÕI ĐÁ · B = phần GÃY RỜI (viền) · A = độ phủ.
// PHỦ LỚP 2D CỦA MÌNH LÊN (anh: "không muốn thay đổi đồ hoạ 3D"): mặt các mảng vỡ lấy ĐÚNG điểm ảnh sàn / viền đang có (_floorCache / _edgeCache),
// Blender chỉ góp hình khối (khe nứt, bóng, thành hố, mép sứt) + lõi đá tô màu đá của sân. Vết ở lại tới hết trận. Ảnh chưa tải xong → vẽ kiểu cũ.
let fdMarks=[];   // vết vỡ sàn chung {k:'pit'|'hole', x, y, r (bán kính hố), sd}
const FD_PIT=['floor_pit_11','floor_pit_23','floor_pit_37','floor_pit_41','floor_pit_58','floor_pit_72',
  // (anh 30/12 "tăng biến thể vỡ cho đa dạng, từ vừa tới to") khe nứt dài · hố đôi · rạn mạng nhện · mảng sập lớn
  'floor_khe_101','floor_khe_103','floor_khe_107','floor_doi_201','floor_doi_205','floor_ran_301','floor_ran_305','floor_ran_309','floor_lon_401','floor_lon_403','floor_lon_407','floor_lon_411'], FD_LON=['floor_lon_401','floor_lon_403','floor_lon_407','floor_lon_411','floor_pit_41','floor_pit_72'], FD_HOLE=['floor_hole_5','floor_hole_17','floor_hole_29'], FD_RAIL_H=['rail_h_3','rail_h_8','rail_h_13','rail_h_21','rail_h_34','rail_h_55'], FD_RAIL_V=['rail_v_3','rail_v_8','rail_v_13','rail_v_21','rail_v_34','rail_v_55'];   // (anh 08/12: nứt phải ĐA DẠNG) + lật gương / đổi cỡ theo seed
const FD_R=0.18, FD_WB=0.22/0.5, FD_GL=0.74/2;   // bán kính hố / bề ngang ảnh · bề rộng dải viền / bề ngang ảnh viền · đoạn gãy / bề dài ảnh viền
const FD_IMG={}; for(const k of [...FD_PIT,...FD_HOLE,...FD_RAIL_H,...FD_RAIL_V,'floor_chunks']){ const im=new Image(); im.src='assets/img/floor/'+k+'.webp'; FD_IMG[k]=im; }
const _fdOk=k=>{ const im=FD_IMG[k]; return !!(im && im.complete && im.naturalWidth); };
const _fdRgb=h=>{ if(!h || h[0]!=='#') return [128,128,128]; h=h.slice(1); return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; };
// ảnh mã hoá → ImageData đúng cỡ w×h (nhớ sẵn theo cỡ)
function _fdData(k,w,h){ const im=FD_IMG[k]; if(!_fdOk(k)) return null; im._d=im._d||{}; const key=w+'x'+h; if(im._d[key]) return im._d[key];
  const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(im,0,0,w,h); return im._d[key]=g.getImageData(0,0,w,h); }
// trộn: nền 2D (B: ImageData cùng cỡ) + hình khối Blender (D) → ImageData mới. rock: màu lõi đá. voidOut: phần gãy rời thành trong suốt
function _fdMix(D,B,rock,voidOut){ const d=D.data, b=B.data, o=new ImageData(D.width,D.height), q=o.data;   // lõi đá = màu CHÍNH sàn / viền chỗ đó, tối ở đáy → sáng ở thành (sân nào cũng khớp)
  for(let i=0;i<d.length;i+=4){ const a=d[i+3]/255; if(voidOut && d[i+2]>128){ q[i+3]=0; continue; }
    if(a<0.01){ if(voidOut){ q[i]=b[i]; q[i+1]=b[i+1]; q[i+2]=b[i+2]; q[i+3]=b[i+3]; } continue; }
    const r=d[i]/128, m=d[i+1]/255, rt=r<1?r:1+(r-1)*0.6, n=1-m;
    const rr=r*0.8, t=Math.min(1.4,0.12+1.15*rr*rr), cr=b[i]*(rt*n+t*m), cg=b[i+1]*(rt*n+t*m), cb=b[i+2]*(rt*n+t*m);
    if(voidOut){ q[i]=b[i]+(cr-b[i])*a; q[i+1]=b[i+1]+(cg-b[i+1])*a; q[i+2]=b[i+2]+(cb-b[i+2])*a; q[i+3]=b[i+3]; }   // viền: thay thẳng điểm ảnh (putImageData)
    else { q[i]=cr; q[i+1]=cg; q[i+2]=cb; q[i+3]=Math.round(a*b[i+3]); } }   // sàn: chỉ phần vỡ có độ phủ, chỗ nguyên vẹn trong suốt
  return o; }
function _fdFlipV(D){ const w=D.width, h=D.height, F=new ImageData(w,h); for(let y=0;y<h;y++) F.data.set(D.data.subarray(y*w*4,(y+1)*w*4),(h-1-y)*w*4); return F; }
function _fdFlip(D){ const w=D.width, h=D.height, F=new ImageData(w,h); for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const s=(y*w+x)*4, t=(y*w+(w-1-x))*4; F.data[t]=D.data[s]; F.data[t+1]=D.data[s+1]; F.data[t+2]=D.data[s+2]; F.data[t+3]=D.data[s+3]; } return F; }   // lật gương
// 🕳️ 1 vết vỡ sàn → canvas đã phủ đúng mặt sân chỗ đó (nướng 1 lần / vết, sân đổi thì nướng lại)
const _fdKey=p=>{ if(p.key) return p.key; const L=p.k==='hole'?FD_HOLE:FD_PIT; return L[(p.sd>>>0)%L.length]; }, _fdSc=p=>p.z||0.85+0.3*_skH(p.sd*0.37+5);   // kiểu vỡ + cỡ của 1 vết
function _fdBake(p){ const F=_floorCache; if(!F) return null; const key=_fdKey(p);
  if(p._dc && p._dc.F===F && p._dc.key===key) return p._dc; if(!_fdOk(key)) return null;
  const S=_ARENA_SS, sc=_fdSc(p), dw=p.r*sc/FD_R, dh=dw*FD_IMG[key].naturalHeight/FD_IMG[key].naturalWidth, x0=p.x-dw/2, y0=p.y-dh/2;
  const pw=Math.max(8,Math.min(768,Math.round(dw*S))), ph=Math.max(8,Math.round(pw*dh/dw)); let D=_fdData(key,pw,ph); if(_skH(p.sd*0.71+9)<0.5) D=_fdFlip(D);
  const c=document.createElement('canvas'); c.width=pw; c.height=ph; const g=c.getContext('2d',{willReadFrequently:true});
  g.drawImage(F.c,(x0+F.ML)*S,(y0+F.MT)*S,dw*S,dh*S,0,0,pw,ph); const Bk=g.getImageData(0,0,pw,ph);   // đúng mặt sân 2D dưới vết
  g.putImageData(_fdMix(D,Bk,_fdRgb(_AT().rockL),false),0,0);
  return p._dc={c,F,key,x0,y0,dw,dh}; }
function _fdDrawMark(p){ if(_s3On()) return _s3Vet(p); const d=_fdBake(p); if(!d) return false; ctx.drawImage(d.c,d.x0,d.y0,d.dw,d.dh); return true; }
// mỗi vết 1 KIỂU chưa có trên sân (hết kiểu mới quay lại) + cỡ ngẫu nhiên theo seed từ vừa tới to; vết vốn đã to theo chiêu thì chỉ xê dịch nhẹ. kieu = danh sách kiểu riêng của chiêu
function _fdAdd(k,x,y,r,sd,kieu){ sd=sd>>>0; const L=kieu||(k==='hole'?FD_HOLE:FD_PIT), co=new Set(fdMarks.map(p=>p.key)); let j=Math.floor(_skH(sd*0.77+3)*L.length)%L.length; for(let n=0;n<L.length && co.has(L[j]);n++) j=(j+1)%L.length;
  const q=_skH(sd*0.37+5); fdMarks.push({k,x,y,r,sd,tk:tick,key:L[j],z:r<W*0.09?0.95+0.85*q*q:0.88+0.3*q}); if(fdMarks.length>22) fdMarks.shift(); }
function _fdDraw(duoiNuoc){ if(!fdMarks.length || (dlPools.length>0)!==!!duoiNuoc) return;   // có vũng nước Drooling Cat: vết vỡ vẽ TRƯỚC mặt nước (chìm dưới đáy), không nổi lên trên
  const bien=typeof _sjBien==='function'?_sjBien():0; if(bien>0.9) return; const u=W/480; ctx.save(); ctx.globalAlpha*=1-bien; ctx.beginPath(); if(_s3On()) ctx.rect(-14*u,0,W+28*u,H+50*u); else if(ctx.roundRect) ctx.roundRect(0,0,W,H,FLOOR_R*u); else ctx.rect(0,0,W,H); ctx.clip(); _floorHoleClip();   // sàn mất chỗ nào thì vết vỡ mất theo
  for(const p of fdMarks) _fdDrawMark(p); ctx.restore(); }
// 🪨 mảnh đá văng (10 mảnh Blender): mặt trên = màu sàn (hoặc màu dải viền), cạnh = lõi đá — nhuộm sẵn theo sân
function _fdChunks(kind){ if(!_fdOk('floor_chunks')) return null; const AT=_AT(), top=kind==='rail'?(AT.ring?AT.ring[1]:AT.ledge):(AT.flat||AT.floor[1]), key=ARENA_THEME+kind;
  _fdChunks.c=_fdChunks.c||{}; if(_fdChunks.c[key]) return _fdChunks.c[key];
  const im=FD_IMG.floor_chunks, w=im.naturalWidth, h=im.naturalHeight, D=_fdData('floor_chunks',w,h), B=new ImageData(w,h), [tr,tg,tb]=_fdRgb(top);
  for(let i=0;i<B.data.length;i+=4){ B.data[i]=tr; B.data[i+1]=tg; B.data[i+2]=tb; B.data[i+3]=255; }
  const M=_fdMix(D,B,_fdRgb(AT.rockL),false); for(let i=0;i<M.data.length;i+=4) M.data[i+3]=D.data[i+3];   // độ phủ = hình mảnh
  const c=document.createElement('canvas'); c.width=w; c.height=h; c.getContext('2d').putImageData(M,0,0); return _fdChunks.c[key]={c,cell:w/5}; }
function _fdChunk(kind,i,x,y,sz,rot,alpha){ const S=_fdChunks(kind); if(!S) return false; const j=((i%10)+10)%10, cx=(j%5)*S.cell, cy=(j/5|0)*S.cell;
  ctx.save(); ctx.globalAlpha*=alpha; ctx.translate(x,y); ctx.rotate(rot); ctx.drawImage(S.c,cx,cy,S.cell,S.cell,-sz/2,-sz/2,sz,sz); ctx.restore(); return true; }
// 🧱 VIỀN ĐÁ GÃY: đóng dấu 1 đoạn gãy lên bản viền (g = ngữ cảnh canvas viền đã bake, toạ độ điểm ảnh). Trả false nếu ảnh chưa tải.
function _fdRailStamp(g,side,i){ const _hz=side==='t'||side==='b', L0=_hz?FD_RAIL_H:FD_RAIL_V, key=L0[(Math.floor(_skH((side==='t'?1:side==='l'?2:side==='b'?4:3)*31+7)*L0.length)+i*5)%L0.length];   // đoạn cạnh nhau không bao giờ trùng kiểu
  if(!_fdOk(key)) return false;
  const u=W/480, M=_edgeM, S=_ARENA_SS, N=GC_EDGE_N, Ls=_hz?W:H, a0=i*Ls/N, a1=(i+1)*Ls/N, m=(a0+a1)/2, band=14.5*u, bc=-7*u;   // dải viền: ~14.5u ngoài mép sân
  const along=(a1-a0)/FD_GL, across=band/FD_WB;   // ảnh dài 2 đơn vị ↔ along, rộng 0.5 ↔ across
  let x0,y0,w,h, flip=false; if(_hz){ w=along; h=across; x0=m-w/2; y0=(side==='b'?H-bc:bc)-h/2; } else { w=across; h=along; y0=m-h/2; x0=(side==='l'?bc:W-bc)-w/2; flip=side==='r'; }
  const px=Math.round((x0+M)*S), py=Math.round((y0+M)*S), pw=Math.max(4,Math.round(w*S)), ph=Math.max(4,Math.round(h*S));
  const cx=Math.max(0,px), cy=Math.max(0,py), cw=Math.min(g.canvas.width,px+pw)-cx, ch=Math.min(g.canvas.height,py+ph)-cy; if(cw<2||ch<2) return true;
  let D=_fdData(key,pw,ph); if(flip !== (_skH(i*3.3+17)<0.5)) D=_fdFlip(D); if(side==='b') D=_fdFlipV(D);   // cạnh dưới: lật dọc (mặt ngoài quay ra ngoài sân)   // viền phải: lật gương (+ lật ngẫu nhiên theo đoạn cho đa dạng)
  if(cx!==px||cy!==py||cw!==pw||ch!==ph){ const C=new ImageData(cw,ch); for(let y=0;y<ch;y++){ const s=((y+cy-py)*pw+(cx-px))*4; C.data.set(D.data.subarray(s,s+cw*4),y*cw*4); } D=C; }
  g.putImageData(_fdMix(D,g.getImageData(cx,cy,cw,ch),_fdRgb(_AT().rockL),true),cx,cy); return true; }
// ── VẼ ──
// hình mảnh sàn (đa giác răng cưa băm theo seed, toạ độ quanh 0,0)
function _gkPoly(s,seed){ const P=[]; const N=9; for(let i=0;i<N;i++){ const a=i/N*Math.PI*2, r=s*(0.72+0.38*_gkH(seed+i*7.3)); P.push([Math.cos(a)*r*1.25,Math.sin(a)*r*0.8]); } return P; }
function _gkPath(P,x,y){ ctx.beginPath(); P.forEach((p,i)=>i?ctx.lineTo(x+p[0],y+p[1]):ctx.moveTo(x+p[0],y+p[1])); ctx.closePath(); }
// 🕳️ hố LÕI ĐÁ (dưới meme): lớp mặt bị nhổ → lộ lớp lõi đất đá của khối sân (màu đá của sân đang chơi), mép trên tối (chiều sâu), đá vụn
function _gkDrawUnder(){ if(!gkPits.length) return; const bien=typeof _sjBien==='function'?_sjBien():0; if(bien>0.9) return; const AT=_AT(), u=W/480;
  for(const p of gkPits){ if(p.k==='crack') continue;
    if(!p._fm) p._fm={k:p.fd||'hole',x:p.x,y:p.y,r:p.s*(p.fd==='pit'?1.0:1.15),sd:p.seed};   // 🪨 hố đá Blender (xem _fdBake)
    ctx.save(); ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(0,0,W,H,FLOOR_R*u); else ctx.rect(0,0,W,H); ctx.clip(); ctx.globalAlpha*=1-bien; const ok=_fdDrawMark(p._fm); ctx.restore(); if(ok) continue;
    const P=_gkPoly(p.s,p.seed);
    ctx.save(); _gkPath(P,p.x,p.y); ctx.clip();
    const g=ctx.createLinearGradient(0,p.y-p.s,0,p.y+p.s); g.addColorStop(0,AT.rockD); g.addColorStop(1,AT.rockL); ctx.fillStyle=g; ctx.fillRect(p.x-p.s*1.6,p.y-p.s*1.2,p.s*3.2,p.s*2.4);   // lõi đá
    ctx.fillStyle='rgba(0,0,0,0.45)'; ctx.fillRect(p.x-p.s*1.6,p.y-p.s*1.2,p.s*3.2,p.s*0.55);   // thành hố phía xa tối (sâu)
    for(let i=0;i<14;i++){ const x=p.x+(_gkH(p.seed+i)-0.5)*p.s*2, y=p.y+(_gkH(p.seed+i*5)-0.3)*p.s*1.2, r=(1.5+3*_gkH(p.seed+i*9))*u; ctx.fillStyle=_gkH(i+p.seed*2)<0.5?'rgba(0,0,0,0.35)':'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }   // đá vụn
    ctx.restore();
    ctx.save(); _gkPath(P,p.x,p.y); ctx.lineJoin='round'; ctx.lineWidth=2.4*u; ctx.strokeStyle='rgba(0,0,0,0.55)'; ctx.stroke(); ctx.lineWidth=1*u; ctx.strokeStyle=AT.ledgeHi; ctx.stroke(); ctx.restore(); }   // mép vỡ của lớp mặt
}
// mảnh sàn: CẮT đúng mặt sân chỗ bị nhổ (ảnh sân đã bake) + bề dày lõi bên dưới
function _gkDrawSlab(x,y,s,seed,rot,sx0,sy0){ const F=_floorCache; if(!F) return; const P=_gkPoly(s,seed), SS=_ARENA_SS, u=W/480, th=Math.max(4,s*0.22);
  ctx.save(); ctx.translate(x,y); ctx.rotate(rot);
  ctx.fillStyle=_AT().rockD; _gkPath(P,0,th); ctx.fill();                                   // bề dày lớp mặt (nhìn thấy cạnh dưới)
  _gkPath(P,0,0); ctx.save(); ctx.clip();
  ctx.drawImage(F.c,(sx0-s*1.4+F.ML)*SS,(sy0-s*1.0+F.MT)*SS,s*2.8*SS,s*2.0*SS,-s*1.4,-s*1.0,s*2.8,s*2.0);   // đúng mảnh mặt sân ở chỗ cũ
  ctx.restore(); ctx.lineWidth=1.6*u; ctx.strokeStyle='rgba(0,0,0,0.55)'; _gkPath(P,0,0); ctx.stroke();
  ctx.lineWidth=1.2*u; ctx.strokeStyle=_AT().ledgeHi; _gkPath(P.map(p=>[p[0]*0.94,p[1]*0.94-0.8*u]),0,0); ctx.stroke();   // mép mặt sàn vát sáng → đọc ra là 1 TẤM sàn
  ctx.restore(); }
function _gkDrawOver(){ const u=W/480;
  for(const e of fighters){ const S=e._gkStuck; if(!S || e.dead || S.out>=GK_POP_T*0.5 || !S.s || !_fdOk('floor_chunks')) continue;   // 🪨 (anh 08/12) đá Blender màu sàn phủ dọc MÉP TRƯỚC chỗ thân lún
    { const y0=S.ly-S.s*0.5, y1=S.ly+S.s*0.12; ctx.save(); ctx.beginPath(); ctx.ellipse(S.x,S.ly-S.s*0.05,S.s*1.05,S.s*0.5,0,0,Math.PI*2); ctx.clip();   // bóng tối trong lòng hố đổ lên phần thân sát miệng hố → thân CHÌM dần xuống
      const g=ctx.createLinearGradient(0,y0,0,y1); g.addColorStop(0,'rgba(6,4,14,0)'); g.addColorStop(0.65,'rgba(6,4,14,0.38)'); g.addColorStop(1,'rgba(6,4,14,0.7)'); ctx.fillStyle=g; ctx.fillRect(S.x-S.s*1.1,y0,S.s*2.2,y1-y0); ctx.restore(); }
    for(let i=0;i<8;i++){ const q=(i/7)*2-1, j=_gkH(S.seed+i*3.1), x=S.x+q*S.s*1.0+(j-0.5)*S.s*0.12, lip=Math.sqrt(Math.max(0,1-q*q))*S.s*0.16, y=S.ly-S.s*0.03+lip+S.s*(0.02+0.06*_gkH(S.seed+i*5.3));
      _fdChunk('floor',S.seed+i*3,x,y,S.s*(0.34+0.22*_gkH(S.seed+i*7.7))*(1-Math.abs(q)*0.25),(_gkH(S.seed+i*9.1)-0.5)*1.0,1); } }
  for(const e of fighters){ const S=e._gkStuck; if(!S || e.dead || S.out>=GK_POP_T*0.5 || !S.s || _fdOk('floor_chunks')) continue; const AT=_AT(), w=S.s*0.75;   // 🪨 đá vụn phủ mép chỗ thân lún vào sàn (dự phòng khi ảnh chưa tải)
    for(let i=0;i<9;i++){ const x=S.x+(i/8-0.5)*w*2, y=S.ly+(_gkH(S.seed+i*3)-0.3)*S.s*0.1, r=(2+3.2*_gkH(S.seed+i*11))*u;
      ctx.fillStyle=i%2?AT.rockD:AT.rockL; ctx.beginPath(); ctx.moveTo(x-r,y+r*0.4); ctx.lineTo(x-r*0.3,y-r*0.7); ctx.lineTo(x+r*0.8,y-r*0.3); ctx.lineTo(x+r*0.6,y+r*0.6); ctx.closePath(); ctx.fill(); } }
  for(const q of gkFx){ const k=q.t/q.T;
    if(q.k==='wave'){   // 🔊 SÓNG ÂM riêng của Gigachad Cat: 3 vòng gợn sóng HÌNH SIN (rung như loa bass) màu lông kem, lan ra rồi tan
      const f=q.f, cx=f&&!f.dead?f.x:q.x, cy=f&&!f.dead?f.y:q.y;
      ctx.save(); ctx.lineCap='round';
      for(let j=0;j<3;j++){ const kk=k-j*0.12; if(kk<=0||kk>=1) continue; const R=GK_WAVE_R*Math.pow(kk,0.7), a=(1-kk);
        ctx.beginPath(); for(let i=0;i<=72;i++){ const an=i/72*Math.PI*2, w=R+Math.sin(an*14+q.t*0.9+j)*R*0.05; const x=cx+Math.cos(an)*w, y=cy+Math.sin(an)*w*0.62; i?ctx.lineTo(x,y):ctx.moveTo(x,y); }
        ctx.strokeStyle=`rgba(70,55,45,${0.35*a})`; ctx.lineWidth=(7-4*kk)*u; ctx.stroke(); ctx.strokeStyle=`rgba(245,232,215,${0.85*a})`; ctx.lineWidth=(3.4-2*kk)*u; ctx.stroke(); }
      ctx.restore(); }
    else if(q.k==='roar'){ const f=q.f; if(!f||f.dead) continue;   // meow to: vạch rung nhỏ quanh miệng
      ctx.save(); ctx.strokeStyle=`rgba(245,232,215,${0.8*(1-k)})`; ctx.lineWidth=2.2*u; ctx.lineCap='round';
      for(let i=0;i<6;i++){ const an=-Math.PI/2+(i-2.5)*0.32, r0=f.size*(1.0+0.5*k), r1=r0+f.size*0.35; ctx.beginPath(); ctx.moveTo(f.x+Math.cos(an)*r0,f.y-f.size*0.2+Math.sin(an)*r0); ctx.lineTo(f.x+Math.cos(an)*r1,f.y-f.size*0.2+Math.sin(an)*r1); ctx.stroke(); }
      ctx.restore(); }
    else if(q.k==='giga'){ const f=q.f; if(!f||f.dead) continue;   // hoá Gigachad: quầng kem bung + vệt nhấn toả ra
      ctx.save(); ctx.globalCompositeOperation='lighter'; const R=f.size*(1.2+1.5*k), g=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,R); g.addColorStop(0,`rgba(255,240,220,${0.5*(1-k)})`); g.addColorStop(1,'rgba(255,240,220,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(f.x,f.y,R,0,Math.PI*2); ctx.fill(); ctx.restore(); }
    else if(q.k==='trail'){ ctx.save(); ctx.globalAlpha=0.35*(1-k); ctx.fillStyle='#e8ddd0'; ctx.beginPath(); ctx.ellipse(q.x,q.y,q.s*0.9,q.s*0.5,0,0,Math.PI*2); ctx.fill(); ctx.restore(); }
    else if(q.k==='wall'){ ctx.save(); ctx.strokeStyle=`rgba(30,25,20,${0.8*(1-k)})`; ctx.lineWidth=2.2*u; const dir=q.x>W/2?-1:1;   // vết nứt tường chỗ đập
      for(let i=0;i<7;i++){ const an=(i/6-0.5)*Math.PI*0.9, L=q.s*(1+_gkH(i)*1.2); ctx.beginPath(); ctx.moveTo(q.x,q.y); ctx.lineTo(q.x+dir*Math.cos(an)*L*0.5,q.y+Math.sin(an)*L*0.5+(_gkH(i+3)-0.5)*6*u); ctx.lineTo(q.x+dir*Math.cos(an)*L,q.y+Math.sin(an)*L); ctx.stroke(); }
      ctx.restore(); }
    else if(q.k==='smash' && _fdOk('floor_chunks')){ for(let i=0;i<9;i++){ const an=i/9*Math.PI*2+_gkH(i+q.seed), sp=0.6+0.8*_gkH(i*3+q.seed), r=q.s*(0.35+1.7*k*sp), x=q.x+Math.cos(an)*r, y=q.y+Math.sin(an)*r*0.6-Math.sin(k*Math.PI)*q.s*(0.4+0.5*_gkH(i*5+q.seed));   // 🪨 mảnh đá Blender văng ra, rơi lại
        _fdChunk('floor',q.seed+i,x,y,q.s*(0.32+0.3*_gkH(i*7+q.seed))*(1-k*0.25),k*(4+3*_gkH(i))+i,k<0.75?1:(1-k)/0.25); } }
    else if(q.k==='smash'){ ctx.save(); const P=_gkPoly(q.s*0.6,q.seed+5); ctx.globalAlpha=1-k;   // mảnh sàn vỡ vụn văng ra
      for(let i=0;i<8;i++){ const an=i/8*Math.PI*2+_gkH(i+q.seed), r=q.s*(0.4+1.6*k), x=q.x+Math.cos(an)*r, y=q.y+Math.sin(an)*r*0.6-Math.sin(k*Math.PI)*q.s*0.6, s2=q.s*0.22*(1-k*0.5);
        ctx.save(); ctx.translate(x,y); ctx.rotate(k*6+i); ctx.fillStyle=i%2?_AT().rockL:_AT().floor[1]; ctx.beginPath(); ctx.moveTo(-s2,-s2*0.6); ctx.lineTo(s2,-s2*0.3); ctx.lineTo(s2*0.5,s2*0.7); ctx.lineTo(-s2*0.8,s2*0.4); ctx.closePath(); ctx.fill(); ctx.strokeStyle='rgba(0,0,0,0.5)'; ctx.lineWidth=1*u; ctx.stroke(); ctx.restore(); }
      ctx.restore(); } }
  // mảnh sàn đang nhấc / đang bay
  for(const f of fighters){ const G=f._gk; if(f.type==='gigachadcat' && G && G.slab) _gkDrawSlab(G.slab.x,G.slab.y,G.slab.s,G.slab.seed,G.slab.rot,G.px,G.py); }
  for(const S of gkSlabs){ ctx.save(); ctx.globalAlpha=0.25; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(S.x0+(S.x1-S.x0)*Math.min(1,S.t/S.T),S.y0+(S.y1-S.y0)*Math.min(1,S.t/S.T)+S.s*0.5,S.s*0.9,S.s*0.3,0,0,Math.PI*2); ctx.fill(); ctx.restore();   // bóng dưới đất
    const p=gkPits.find(q=>q.seed===S.seed); _gkDrawSlab(S.x,S.y,S.s,S.seed,S.rot,p?p.x:S.x0,p?p.y:S.y0); }
}
// 🤸 ĐỘNG TÁC THÂN (anh 26/11: tương tác sàn / đối thủ thì thân phải chuyển động tương ứng) — trả [scaleX, scaleY, offX, offY, rotation], chân giữ trên sàn
//    cúi xuống lấy tay cắm đất (dồn thấp + ngả về phía mục tiêu) → bật người vươn lên nhấc (duỗi cao, ngả nhẹ ra sau) → ném: lao người tới trước · dạng mèo: phồng ngực gồng lúc gầm sóng âm
function _gkPose(f){ const G=f._gk; if(!G) return null; const sz=f.size, dir=G.dir||1; let sx=1, sy=1, ox=0, rot=0;
  if(G.ph==='crouch'){ const e=Math.min(1,G.t/GK_S_CROUCH_T), k=1-Math.pow(1-e,2); sy=1-0.2*k; sx=1+0.1*k; rot=dir*0.18*k; ox=dir*sz*0.12*k; }
  else if(G.ph==='grab'){ const e=Math.min(1,G.t/(GK_RIP_T+GK_HOLD_T)), k=e*e; sy=0.9+0.12*Math.min(1,G.t/GK_RIP_T); sx=1.05-0.06*Math.min(1,G.t/GK_RIP_T); rot=-dir*0.1*k; }   // bê địch lên, ngả nhẹ ra sau lấy đà
  else if(G.ph==='slam'){ const k=Math.min(1,G.t/GK_SLAM_T); rot=-dir*0.18*k; ox=-dir*sz*0.12*k; sy=1-0.06*k; }   // đổ người ra sau (ảnh suplex) + ngả thêm
  else if(G.back>0){ const k=G.back/22; rot=-dir*0.18*k; ox=-dir*sz*0.12*k; sy=1-0.08*Math.sin(k*Math.PI); sx=1+0.05*Math.sin(k*Math.PI); }   // nằm cầu xong bật dậy
  else if(G.ph==='rip'){ const e=Math.min(1,G.t/GK_S_RIP_T), k=1-Math.pow(1-e,3); sy=0.8+0.27*k; sx=1.1-0.14*k; rot=dir*(0.18-0.26*k); if(G.t>GK_S_RIP_T){ const w=Math.sin(G.t*0.5)*0.015; sy+=w; } }   // vươn lên, ngả ra sau lấy đà
  else if(G.lunge>0){ const k=Math.sin(G.lunge/14*Math.PI); rot=dir*0.22*k; ox=dir*sz*0.28*k; sy=1-0.06*k; sx=1+0.05*k; }   // ném: lao người tới
  else if(G.waveT>0){ const k=Math.sin(G.waveT/12*Math.PI); sx=1+0.1*k; sy=1-0.07*k; }
  else return null;
  return [sx,sy,ox,sz*(1-sy),rot]; }
// ảnh dạng Gigachad: đứng / 2 tay nhấc qua đầu (lúc tóm, nhổ sàn, cầm mảnh sàn)
const GK_VIS_MUL=983/911;   // khung chung cao 983 (tay giơ cao nhất) — dáng đứng cao 911 → phóng bù để thân luôn cùng cỡ
function _gkFrame(f){ const G=f._gk; if(!G) return 0;   // 0 đứng · 1 nâng tảng sàn · 2 ném · 3 bê địch qua đầu · 4 suplex đổ người ra sau
  if(G.ph==='rip') return 1; if(G.ph==='grab' || (G.ph==='slam' && G.t<GK_SLAM_T*0.3)) return 3; if(G.ph==='slam' || G.back>0) return 4; if(G.lunge>0) return 2; return 0; }   // 30% đầu cú quật vẫn dáng bê qua đầu (địch còn trên cao) rồi mới đổ người
