// 🎌 KHUNG ĐÁNH ANIME dùng chung cho Final 1 (anh 08/12: "các khung hình dạng anime fight vài s ở các cảnh giao tranh chủ chốt" — docs/notes/nang-cap-anime-fin1.md)
// Đoạn anime = 2D TOÀN KHUNG vẽ đè lên thế giới đang ĐỨNG HÌNH (phim chèn bằng bảng RETIME: khúc 0.001s gốc giãn thành vài giây).
// Meme = ảnh tư thế đã có trong phim (K.prep), chỉ đổi màu / viền / bóng — KHÔNG vẽ lại. Nhịp "trên 2" (12 hình/giây) cho chất hoạt hình tay.
(function(){
  if(window.Fin1Anime) return;
  const K=window.CineKit, TAU=Math.PI*2;
  const hash=n=>{ const x=Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x); };
  const on2=(s,fps)=>Math.floor(s*(fps||12))/(fps||12);   // giữ hình 2 khung (24→12) — chuyển động giật đều kiểu anime
  // máy 2D: dời / phóng / xoay quanh tâm khung
  function cam(g,VW,VH,c){ c=c||{}; g.translate(VW/2+(c.x||0),VH/2+(c.y||0)); if(c.r) g.rotate(c.r); const z=c.z||1; g.scale(z,z); g.translate(-VW/2,-VH/2); }
  // nền 2 tông phẳng: màu đặc + 1 khối sáng mép cứng (cel), không gradient mềm
  function duo(g,VW,VH,c0,c1,o){ o=o||{}; g.fillStyle=c0; g.fillRect(-VW,-VH,VW*3,VH*3); if(!c1) return; g.save(); g.fillStyle=c1;
    if(o.diag!=null){ const xt=VW*(0.75+o.diag), xb=VW*(0.25+o.diag), dx=xb-xt; g.beginPath(); g.moveTo(xt-dx,-VH); g.lineTo(VW*3,-VH); g.lineTo(VW*3,VH*2); g.lineTo(xb+dx,VH*2); g.closePath(); g.fill(); }   // ranh chéo đi qua (xt,0) → (xb,VH)
    else { g.beginPath(); g.arc(VW*(o.cx==null?0.5:o.cx),VH*(o.cy==null?0.5:o.cy),Math.max(VW,VH)*(o.r||0.42),0,TAU); g.fill(); } g.restore(); }
  // vạch tập trung (shūchūsen): tam giác mảnh từ mép khung chĩa vào tâm, chừa vùng giữa
  function focus(g,VW,VH,cx,cy,o){ o=o||{}; const n=o.n||60, R=Math.hypot(VW,VH), r0=(o.r0||0.3)*Math.min(VW,VH), sd=o.seed||1;
    g.save(); g.fillStyle=o.col||'rgba(255,255,255,0.9)'; g.beginPath();
    for(let i=0;i<n;i++){ const a=(i+hash(i*3+sd)*0.8)/n*TAU, w=(0.2+0.45*hash(i*7+sd))*Math.PI/n*(o.wk||1), rr=r0*(0.8+0.6*hash(i*11+sd));
      g.moveTo(cx+Math.cos(a-w)*R,cy+Math.sin(a-w)*R); g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr); g.lineTo(cx+Math.cos(a+w)*R,cy+Math.sin(a+w)*R); }
    g.fill(); g.restore(); }
  // vạch tốc độ song song (lướt ngang / chéo)
  function speed(g,VW,VH,ang,o){ o=o||{}; const n=o.n||40, sd=o.seed||3; g.save(); g.translate(VW/2,VH/2); g.rotate(ang||0); g.fillStyle=o.col||'rgba(255,255,255,0.8)';
    for(let i=0;i<n;i++){ const y=(hash(i*5+sd)-0.5)*VH*1.6, L=VW*(0.2+0.5*hash(i*9+sd)), x=(hash(i*13+sd)-0.5)*VW*1.4, w=1+3*hash(i*17+sd); g.fillRect(x-L/2,y-w/2,L,w); } g.restore(); }
  // meme (ảnh tư thế) : chân (x,y), cao h · o: flip, rot, rim:'r,g,b' (viền sáng ngược), shade:'#màu' + shadeA (tối đi cho chất cel), sil:'#màu' (bóng đặc), ghost:[dx,dy,n,col] (vệt nhoè sau lưng), a
  function fighter(F,key,x,y,h,o){ o=o||{}; const c=K.prep(F.I[key]); if(!c) return null; const g=F.g, w=h*c.sw/c.sh, a=o.a==null?1:o.a; if(a<=0.01) return {w,h};
    const put=(src,al,dx,dy,comp)=>{ g.save(); g.globalAlpha=al; if(comp) g.globalCompositeOperation=comp; g.translate(x+(dx||0),y+(dy||0)); if(o.rot) g.rotate(o.rot); g.scale(o.flip?-1:1,1);
      if(src===c) g.drawImage(c.src,c.sx,c.sy,c.sw,c.sh,-w/2,-h,w,h); else g.drawImage(src,-w/2,-h,w,h); g.restore(); };
    if(o.ghost){ const [gx,gy,n,col]=o.ghost, gs=col?K.tinted(c,col):c; for(let k=n;k>=1;k--) put(gs,a*0.3*(n+1-k)/(n+1),-gx*k,-gy*k,col?'lighter':null); }
    if(o.sil){ put(K.tinted(c,o.sil),a); return {w,h}; }
    if(o.rim){ const rc=K.tinted(c,'rgb('+o.rim+')'), d=Math.max(2,h*0.012); put(rc,0.9*a,-d,0,'lighter'); put(rc,0.9*a,d,0,'lighter'); put(rc,0.6*a,0,-d,'lighter'); }
    put(c,a); if(o.shade) put(K.tinted(c,o.shade),(o.shadeA==null?0.35:o.shadeA)*a);
    return {w,h}; }
  function star4(g,x,y,L,col,a){ if(a<=0.01) return; g.save(); g.globalCompositeOperation='lighter'; g.fillStyle='rgba('+col+','+a+')';
    for(const [dx,dy] of [[1,0],[0,1]]){ g.beginPath(); g.moveTo(x-dx*L,y-dy*L); g.lineTo(x+dy*L*0.07,y+dx*L*0.07); g.lineTo(x+dx*L,y+dy*L); g.lineTo(x-dy*L*0.07,y-dx*L*0.07); g.closePath(); g.fill(); } g.restore(); }
  function ring(g,x,y,r,w,col,a,o){ if(a<=0.01||r<=0) return; o=o||{}; g.save(); g.strokeStyle='rgba('+col+','+a+')'; g.lineWidth=w; g.beginPath(); g.ellipse(x,y,r,r*(o.sq||1),o.rot||0,0,TAU); g.stroke(); g.restore(); }
  // tia va chạm: chùm gai sắc toả từ điểm chạm (không quầng mềm)
  function spikes(g,x,y,R,col,a,sd,n){ if(a<=0.01) return; n=n||14; g.save(); g.fillStyle='rgba('+col+','+a+')'; g.beginPath();
    for(let i=0;i<n;i++){ const an=(i+hash(i+sd))/n*TAU, L=R*(0.45+0.55*hash(i*3+sd)), w=0.05+0.05*hash(i*5+sd); g.moveTo(x+Math.cos(an-w)*R*0.12,y+Math.sin(an-w)*R*0.12); g.lineTo(x+Math.cos(an)*L,y+Math.sin(an)*L); g.lineTo(x+Math.cos(an+w)*R*0.12,y+Math.sin(an+w)*R*0.12); }
    g.fill(); g.restore(); }
  // IMPACT FRAME đen–trắng: nền đặc + bóng meme đặc màu ngược + gai toả (inv=true đảo màu)
  function impactBW(F,VW,VH,list,cx,cy,inv,sd){ const g=F.g, bg=inv?'#f4f1ec':'#050506', fg=inv?'#050506':'#f4f1ec'; g.save(); g.fillStyle=bg; g.fillRect(-VW,-VH,VW*3,VH*3);
    focus(g,VW,VH,cx,cy,{n:70,r0:0.16,col:fg,seed:sd||5}); for(const f of list) fighter(F,f.key,f.x,f.y,f.h,{flip:f.flip,rot:f.rot,sil:fg}); spikes(g,cx,cy,Math.min(VW,VH)*0.3,inv?'5,5,6':'244,241,236',1,sd||9,16); g.restore(); }
  // vệt nhoè (smear) theo hướng đòn: dải thon nhiều lớp
  function smear(g,x0,y0,x1,y1,w,col,a,comp){ if(a<=0.01) return; const dx=x1-x0, dy=y1-y0, L=Math.hypot(dx,dy); if(L<2) return; const nx=-dy/L, ny=dx/L; g.save(); g.globalCompositeOperation=comp||'lighter';
    for(const [k,al] of [[1,0.35],[0.55,0.6],[0.2,1]]){ g.fillStyle='rgba('+col+','+(al*a)+')'; g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo(lerp(x0,x1,0.7)+nx*w*k,lerp(y0,y1,0.7)+ny*w*k,x1,y1); g.quadraticCurveTo(lerp(x0,x1,0.7)-nx*w*k,lerp(y0,y1,0.7)-ny*w*k,x0,y0); g.fill(); } g.restore(); }
  const lerp=(a,b,k)=>a+(b-a)*k;
  window.Fin1Anime={ hash, on2, cam, duo, focus, speed, fighter, star4, ring, spikes, impactBW, smear };
})();
