// ===================== 📦 SÂN HỘP (anh 30/12: "muốn sân có chiều sâu", chọn kiểu lòng chảo + bục dày + bóng đổ, bỏ hành tinh) =====================
// 2 sân sẵn có (space · noel) nâng lên thành spacebox · noelbox: cờ `box` trong ARENA_THEMES. Sân thường không đụng tới.
// CHỈ LÀ HÌNH: luật chơi, va tường, seed y hệt sân thường → dò seed ở sân nào cũng dùng được cho cả 4 sân.
// 📐 TƯỜNG CHUẨN — mọi thứ dính tới tường đều lấy số ở đây (đơn vị sàn 480): thành trên T, 2 thành bên S, gờ trước B, mặt trước bục D.
//    • Vết vỡ (_fdDrawMark → _s3Vet): vết nằm ở lòng sàn thì vẽ phẳng, chạm chân tường thì GẤP theo tường leo lên, chạm gờ trước thì nứt tiếp xuống mặt trước bục.
//    • Viền gãy (_s3Sut): tường / mặt bục ngay dưới chỗ gãy sứt theo, từ vừa tới gần hết tường.
//    • Nước (Drooling Cat): phủ kín lòng sàn → DÂNG ngập dần lên tường (_s3Nuoc 0→1) → ngang miệng hộp mới tràn đều; đoạn viền đã gãy thì nước thoát ra ở đó trước.
const S3={T:34, S:14, B:4, D:34, RIM:13, KT:0.72, KS:0.5};   // KT / KS: vết nứt leo lên tường trên / tường bên bị nén lại bao nhiêu (nhìn chéo từ trên xuống)
const _s3On=()=>!!_AT().box && !bxIsle && !_rfOn() && !_sxUt() && !_cdvIsleOn();
const _s3Poly=(g,P)=>{ g.beginPath(); P.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); g.closePath(); };
// 4 mặt tường + lòng sàn + mặt trước bục (đa giác, toạ độ sàn)
function _s3Mat(){ const u=W/480, T=S3.T*u, S=S3.S*u, B=S3.B*u, r=S3.RIM*u, D=S3.D*u; return {
  san:[[S,T],[W-S,T],[W-S,H-B],[S,H-B]], tren:[[0,0],[W,0],[W-S,T],[S,T]], trai:[[0,0],[S,T],[S,H-B],[0,H]], phai:[[W,0],[W-S,T],[W-S,H-B],[W,H]], go:[[0,H],[S,H-B],[W-S,H-B],[W,H]],
  buc:[[-r,H+r],[W+r,H+r],[W+r,H+r+D],[-r,H+r+D]] }; }
// khung chữ nhật mặt nước / biển bóng ở mức L (0 = lòng sàn, 1 = ngang miệng hộp)
function _s3Khung(L){ const u=W/480, k=1-Math.max(0,Math.min(1,L)); return [S3.S*u*k, S3.T*u*k, W-S3.S*u*k, H-S3.B*u*k]; }
// ── mặt sân (nướng 1 lần vào _floorCache) ──
function _s3Paint(g){ const u=W/480, T=S3.T*u, S=S3.S*u, B=S3.B*u, M=_s3Mat(), C=_AT().box, lg=(x0,y0,x1,y1,a,b)=>{ const q=g.createLinearGradient(x0,y0,x1,y1); q.addColorStop(0,a); q.addColorStop(1,b); return q; }, to=(P,f)=>{ _s3Poly(g,P); g.fillStyle=f; g.fill(); };
  g.save(); g.beginPath(); if(g.roundRect) g.roundRect(0,0,W,H,FLOOR_R*u); else g.rect(0,0,W,H); g.clip();
  const r=g.createRadialGradient(W*0.42,H*0.36,W*0.05,W*0.5,H*0.5,W*0.78); r.addColorStop(0,C.san[0]); r.addColorStop(0.5,C.san[1]); r.addColorStop(1,C.san[2]); g.fillStyle=r; g.fillRect(0,0,W,H); _atFloorExtra(g);
  to(M.tren,lg(0,0,0,T,C.tren[0],C.tren[1])); to(M.trai,lg(0,0,S,0,C.trai[0],C.trai[1])); to(M.phai,lg(W,0,W-S,0,C.phai[0],C.phai[1])); to(M.go,C.go);
  g.fillStyle=lg(0,T,0,T+46*u,'rgba(10,6,30,0.55)','rgba(10,6,30,0)'); g.fillRect(S,T,W-2*S,46*u); g.fillStyle=lg(S,0,S+30*u,0,'rgba(10,6,30,0.4)','rgba(10,6,30,0)'); g.fillRect(S,T,30*u,H-T-B);   // bóng tường đổ xuống sàn
  g.strokeStyle='rgba(190,175,255,0.35)'; g.lineWidth=1.1*u; _s3Poly(g,M.san); g.stroke();   // chân tường
  g.strokeStyle='rgba(10,6,30,0.45)'; g.lineWidth=1*u; for(const [a,b] of [[[0,0],[S,T]],[[W,0],[W-S,T]]]){ g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }   // 2 góc tường
  g.restore(); }
function _s3Buc(g){ const u=W/480, r=S3.RIM*u, D=S3.D*u, y=H+r, C=_AT().box, q=g.createLinearGradient(0,y,0,y+D);   // mặt trước bục + quầng sáng dưới chân (vẽ DƯỚI tấm sàn)
  g.save(); g.translate(W/2,y+D+4*u); g.scale(1,0.12); const a=g.createRadialGradient(0,0,0,0,0,W*0.6); a.addColorStop(0,C.quang); a.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=a; g.beginPath(); g.arc(0,0,W*0.6,0,Math.PI*2); g.fill(); g.restore();
  q.addColorStop(0,C.buc[0]); q.addColorStop(0.35,C.buc[1]); q.addColorStop(1,C.buc[2]); g.fillStyle=q; g.beginPath(); if(g.roundRect) g.roundRect(-r,y-30*u,W+2*r,30*u+D,14*u); else g.rect(-r,y-30*u,W+2*r,30*u+D); g.fill();
  g.fillStyle='rgba(10,6,30,0.45)'; g.fillRect(-r,y,W+2*r,4*u); }
// ── 🕳️ vết vỡ gấp theo tường ── [mặt, ma trận: vết trải phẳng → vết trên mặt đó]
function _s3Gap(p){ const u=W/480, T=S3.T*u, S=S3.S*u, B=S3.B*u, kt=S3.KT, ks=S3.KS, M=_s3Mat(), a=(p.x-W/2)/(W/2)*S/T*kt, q=(p.y-T)/(H-B-T), b=(-T/S+q*(T+B)/S)*ks;
  return [['san',null],['tren',[1,0,-a,kt,a*T,T*(1-kt)]],['trai',[ks,-b,0,1,S*(1-ks),b*S]],['phai',[ks,b,0,1,(W-S)*(1-ks),-b*(W-S)]],['go',null],['buc',[1,0,0,1,0,S3.RIM*u]]].map(([k,m])=>[M[k],m]); }
function _s3Vet(p){ const F=_floorCache; if(!F) return false; const key=_fdKey(p); if(!_fdOk(key)) return false;
  if(!p._s3 || p._s3.F!==F){ const u=W/480, T=S3.T*u, S=S3.S*u, SS=_ARENA_SS, px=p.x<S?S-(S-p.x)/S3.KS:p.x>W-S?W-S+(p.x-W+S)/S3.KS:p.x, py=p.y<T?T-(T-p.y)/S3.KT:p.y;   // tâm vết nằm trên tường → trải tường ra mặt phẳng
    const dw=p.r*_fdSc(p)/FD_R, dh=dw*FD_IMG[key].naturalHeight/FD_IMG[key].naturalWidth, x0=px-dw/2, y0=py-dh/2, pw=Math.max(8,Math.min(768,Math.round(dw*SS))), ph=Math.max(8,Math.round(pw*dh/dw)), out=[];
    let D=_fdData(key,pw,ph); if(_skH(p.sd*0.71+9)<0.5) D=_fdFlip(D);
    for(const [P,m] of _s3Gap({x:px,y:py})){ const q=m||[1,0,0,1,0,0], bx=P.map(v=>v[0]), by=P.map(v=>v[1]), cx=[[x0,y0],[x0+dw,y0],[x0,y0+dh],[x0+dw,y0+dh]].map(([x,y])=>[q[0]*x+q[2]*y+q[4], q[1]*x+q[3]*y+q[5]]);
      if(Math.max(...cx.map(v=>v[0]))<Math.min(...bx) || Math.min(...cx.map(v=>v[0]))>Math.max(...bx) || Math.max(...cx.map(v=>v[1]))<Math.min(...by) || Math.min(...cx.map(v=>v[1]))>Math.max(...by)) continue;
      const c=document.createElement('canvas'); c.width=pw; c.height=ph; const g=c.getContext('2d',{willReadFrequently:true}), I=new DOMMatrix(q).inverse(), z=pw/dw;   // màu lấy đúng mặt tường / sàn mà vết sẽ nằm lên
      g.setTransform(new DOMMatrix([z,0,0,z,-x0*z,-y0*z]).multiply(I)); g.drawImage(F.c,-F.ML,-F.MT,W+F.ML*2,H+F.MT+F.MB); g.setTransform(1,0,0,1,0,0);
      g.putImageData(_fdMix(D,g.getImageData(0,0,pw,ph),_fdRgb(_AT().rockL),false),0,0); out.push([P,m,c,!!m && m[5]===S3.RIM*u]); }
    p._s3={F,x0,y0,dw,dh,out}; }
  const d=p._s3; for(const [P,m,c,b] of d.out){ if(b && p.va!=='b') continue; ctx.save(); _s3Poly(ctx,P); ctx.clip(); if(m) ctx.transform(...m); ctx.globalAlpha*=0.6; ctx.drawImage(c,d.x0,d.y0,d.dw,d.dh); ctx.restore(); } return true; }
// ── 🧱 TƯỜNG + BỤC SỨT theo chỗ viền gãy (anh 30/12: "mấy cái khối ở dưới cũng trong phạm vi tường") ──
//    (anh 30/12 "giảm độ nét vết nứt, trông nhiều quá, vừa đủ thôi"): mỗi chỗ chỉ vài đường nứt chính, mảnh, tím đậm hoà vào tường — không đen gắt, không chi chít.
//    Viền gãy ở đâu thì tường ngay dưới nó mất 1 miếng: tường trên / 2 bên = THỦNG THẬT, lộ nền trời phía sau (đi qua _floorHoleClip) · mặt trước bục = thấy lòng sàn chạy ra tới chỗ vỡ.
//    Mép vỡ có bề dày lõi đá (mặt cắt tường) + vết nứt chạy tiếp xuống. Các đoạn gãy liền nhau gộp thành 1 miếng lớn; sâu nông mỗi chỗ một khác (vừa → gần hết tường).
let _s3SutM=null;
function _s3Sut(){ const khoa=_gcGay().sort().join()+'|'+_gcEdgeGaps.length+'|'+W+'x'+H; if(_s3SutM && _s3SutM.khoa===khoa && _s3SutM.seg===_gcEdgeSeg) return _s3SutM; const u=W/480, N=GC_EDGE_N, out={khoa,seg:_gcEdgeSeg,L:[]};
  for(const c of ['t','l','r','b']){ const hz=c==='t'||c==='b', dai=hz?W:H, co=new Set(_gcGay().filter(k=>k[0]===c).map(k=>+k.slice(1))), sau=c==='t'?S3.T:c==='b'?S3.D:S3.S, run=[];
    for(let i=0;i<N;i++) if(co.has(i)){ const p=run[run.length-1]; if(p && p[1]===i) p[1]=i+1; else run.push([i,i+1]); }
    const V=run.map(([a,b])=>({a:a*dai/N,b:b*dai/N,n:b-a,h:a*7.3+(c==='t'?1:c==='l'?2:c==='r'?3:4)*41})); for(const G of _gcEdgeGaps) if(G.side===c) V.push({a:G.v0,b:G.v1,n:1,h:G.sd%97,xe:true});
    for(const v of V){ const a=Math.max(v.a+2*u,(c==='l'||c==='r')?20*u:4*u), b=Math.min(v.b-2*u,dai-4*u), m=Math.max(6,Math.round((b-a)/(6*u))), k=v.xe?1:c==='b'?Math.min(0.62,0.26+0.12*(v.n-1)+0.2*_skH(v.h+9)):Math.min(0.92,0.42+0.24*(v.n-1)+0.38*_skH(v.h+9)), P=[]; if(b-a<6*u) continue;
      for(let j=0;j<=m;j++){ const q=j/m, vai=Math.min(1,Math.min(q,1-q)*3.2), g=c==='b'?0.78+0.3*_skH(v.h+j*3.7):0.62+0.55*_skH(v.h+j*3.7)-0.35*(_skH(v.h+j*1.9+4)<0.22?1:0); P.push([a+(b-a)*q+(j&&j<m?(_skH(v.h+j*5.1)-0.5)*4*u:0), (v.xe?1:Math.pow(vai,0.7)*Math.max(0.15,Math.min(1,g))*k)*sau*u]); }   // [dọc mép, ăn sâu]
      const dau=(al,h)=>{ const o=[], d0=(c==='b'?S3.RIM:-(S3.RIM+4))*u; for(let j=0;j<5;j++) o.push([al+(_skH(v.h+h+j*4.3)-0.5)*7*u,d0*(1-j/5)]); return o; };   // 2 đầu chỗ gãy trên dải viền: răng cưa, không cắt thẳng
      out.L.push({c,P,h:v.h,k,xe:v.xe,a,b,E0:dau(a,51),E1:dau(b,77)}); } }
  return _s3SutM=out; }
// (dọc mép, sâu tính từ mép TRONG của viền; âm = về phía ngoài) → toạ độ sàn. Cạnh dưới: sâu = nóc tường trước tụt xuống bấy nhiêu
const _s3Diem=(c,al,d)=>{ return c==='t'?[al,d]:c==='l'?[d,al]:c==='r'?[W-d,al]:[al,H+d]; };
function _s3SutLo(){ if(!_s3On()) return false; const L=_s3Sut().L; if(!L.length) return false; const u=W/480, r=S3.RIM*u; let co=false;
  for(const nhom of ['t','lr','b']){ let any=false; ctx.beginPath(); ctx.rect(-W*4,-H*4,W*9,H*9);
    for(const v of L){ if(!nhom.includes(v.c) || (v.c==='b' && !v.xe)) continue; any=true; if(v.c==='b'){ ctx.moveTo(v.a,H); ctx.lineTo(v.b,H); for(let j=v.P.length-1;j>=0;j--) ctx.lineTo(v.P[j][0],H+r+S3.D*u+3*u); ctx.closePath(); continue; }   // vực xẻ xuyên qua mặt bục
      [...v.E0,...v.P,...v.E1.slice().reverse()].forEach(([al,d],j)=>{ const q=_s3Diem(v.c,al,d); j?ctx.lineTo(...q):ctx.moveTo(...q); }); ctx.closePath(); }
    if(any){ ctx.clip('evenodd'); co=true; } } return co; }
function _s3SutVe(){ if(!_s3On()) return; const L=_s3Sut().L; if(!L.length) return; const u=W/480, r=S3.RIM*u, C=_AT().box, da=k=>`rgb(${Math.round(20+70*k)},${Math.round(16+58*k)},${Math.round(40+104*k)})`;
  for(const v of L){ if(v.xe) continue; const c=v.c, D=(al,d)=>_s3Diem(c,al,d), day=c==='t'?6*u:c==='b'?r:4.5*u, P=v.P; ctx.save(); ctx.lineJoin='round';
    const dy=j=>day*(c==='b'?0.94+0.14*_skH(v.h+j*2.3):0.75+0.6*_skH(v.h+j*2.3));
    // 🧱 TƯỜNG TRƯỚC (anh 30/12 "đoạn này sai sai… phần màu trước kẻ là gì"): dải màu trước viền = MẶT NGOÀI tường trước, viền = NÓC tường. Tường gãy sâu d → sàn bên trong lộ thêm tới H+d, rồi tới MẶT GÃY dày đúng bằng nóc tường (H+d → H+r+d), dưới nữa mới là mặt ngoài.
    if(c==='b'){ const F=_floorCache, y0=H-S3.B*u, y1=H+S3.D*u; ctx.beginPath(); ctx.rect(-r,y0,W+2*r,S3.B*u+r+S3.D*u-1*u); ctx.clip();
      ctx.save(); _s3Poly(ctx,[[v.a,y0],...P.map(([al,d])=>[al,H+d+1]),[v.b,y0]]); ctx.clip();
      if(F){ const kx=F.c.width/(W+F.ML*2), ky=F.c.height/(H+F.MT+F.MB); ctx.drawImage(F.c,(v.a+F.ML)*kx,(y0-7*u+F.MT)*ky,(v.b-v.a)*kx,4*u*ky,v.a,y0-0.5,v.b-v.a,y1-y0); } else { ctx.fillStyle=C.san[2]; ctx.fillRect(v.a,y0,v.b-v.a,y1-y0); }   // đúng màu sàn chỗ đó, liền một mạch
      ctx.lineJoin='round'; for(const [w,a] of [[16,0.13],[9,0.16],[4,0.28]]){ ctx.beginPath(); P.forEach(([al,d],j)=>j?ctx.lineTo(al,H+d):ctx.moveTo(al,H+d)); ctx.strokeStyle=`rgba(8,5,24,${a})`; ctx.lineWidth=w*u; ctx.stroke(); }   // sàn nằm THẤP hơn mặt gãy → tối dần sát chân tường
      ctx.restore();
      // mặt gãy NGỬA lên trời nên sáng hơn mặt ngoài tường; đá vỡ lởm chởm 2 hàng, không kẻ sọc đứng
      const m=P.length-1, G=P.map(([al,d],j)=>[al+(_skH(v.h+j*6.7)-0.5)*5*u,d+r*(0.3+0.4*_skH(v.h+j*4.9))]), N1=P.map(([al,d],j)=>[al+(j&&j<m?(_skH(v.h+j*9.1)-0.5)*5*u:0),d+dy(j)]); G[0]=[P[0][0],P[0][1]+r*0.5]; G[m]=[P[m][0],P[m][1]+r*0.5];
      const da0=_isXmas()?[120,138,186]:[122,110,178]; const to=(L,k)=>{ const sg=0.88+0.34*k; _s3Poly(ctx,L.map(q=>D(...q))); ctx.fillStyle=ctx.strokeStyle=`rgb(${Math.round(da0[0]*sg)},${Math.round(da0[1]*sg)},${Math.round(da0[2]*sg)})`; ctx.fill(); ctx.lineWidth=0.5*u; ctx.stroke(); };
      for(let j=0;j<m;j++){ const h=k=>_skH(v.h+j*8.3+k*2.9); if(h(0)<0.5){ to([P[j],P[j+1],G[j]],h(1)); to([P[j+1],G[j+1],G[j]],h(2)); } else { to([P[j],P[j+1],G[j+1]],h(1)); to([P[j],G[j+1],G[j]],h(2)); } if(h(3)<0.5){ to([G[j],G[j+1],N1[j]],h(4)*0.7); to([G[j+1],N1[j+1],N1[j]],h(5)*0.7); } else { to([G[j],G[j+1],N1[j+1]],h(4)*0.7); to([G[j],N1[j+1],N1[j]],h(5)*0.7); } }
      ctx.beginPath(); N1.forEach((q,j)=>j?ctx.lineTo(...D(...q)):ctx.moveTo(...D(...q))); ctx.strokeStyle='rgba(222,212,255,0.7)'; ctx.lineWidth=0.9*u; ctx.stroke(); }
    if(c!=='b') for(let j=0;j<P.length-1;j++){ const A=P[j], B=P[j+1], ta=dy(j), tb=dy(j+1), q=0.30+0.5*_skH(v.h+j*8.3)+(c==='t'?0.12:0);   // mặt cắt tường: từng thớ đá sáng tối khác nhau
      _s3Poly(ctx,[D(...A),D(...B),D(B[0],B[1]+tb),D(A[0],A[1]+ta)]); ctx.fillStyle=da(q); ctx.fill(); ctx.strokeStyle=da(q); ctx.lineWidth=0.6*u; ctx.stroke(); }
    for(const E of [v.E0,v.E1]){ ctx.beginPath(); E.forEach((q,j)=>j?ctx.lineTo(...D(...q)):ctx.moveTo(...D(...q))); ctx.strokeStyle='rgba(16,11,34,0.6)'; ctx.lineWidth=1.3*u; ctx.stroke(); }
    if(c!=='b'){ ctx.beginPath(); P.forEach(([al,d],j)=>j?ctx.lineTo(...D(al,d)):ctx.moveTo(...D(al,d))); ctx.strokeStyle='rgba(205,190,255,0.55)'; ctx.lineWidth=1*u; ctx.stroke();   // mép vỡ bắt sáng
    ctx.beginPath(); P.forEach(([al,d],j)=>{ const p=D(al,d+dy(j)); j?ctx.lineTo(...p):ctx.moveTo(...p); }); ctx.strokeStyle='rgba(8,5,22,0.7)'; ctx.lineWidth=1.3*u; ctx.stroke(); }
    // vết nứt chạy XUỐNG HẾT chiều cao tường (anh 30/12 "tường có chiều sâu thì cần nứt xuống ở phần dưới"), nứt lớn qua chân tường rồi lan tiếp ra mặt sàn
    const M=_s3Mat(), sau=(c==='t'?S3.T:c==='b'?S3.RIM+S3.D:S3.S)*u, mat=c==='t'?M.tren:c==='l'?M.trai:c==='r'?M.phai:M.buc, N=[]; ctx.lineCap='round';
    let gan=-9; for(let j=1;j<P.length-1;j++){ const q=_skH(v.h+j*6.1); if(q<0.42 || j-gan<3) continue; gan=j; let [al,d]=P[j]; d+=day; const het=q>0.62, dich=het?sau+(c==='b'?0:(10+30*_skH(v.h+j*9.7))*u):d+(sau-d)*(0.3+0.4*q), L0=[[al,d]], n=het?8:4, b0=(dich-d)/n; for(let k=1;k<=n;k++){ al+=(_skH(v.h+j*3+k*7)-0.5)*(c==='l'||c==='r'?7:10)*u; d+=b0*(0.6+0.8*_skH(v.h+j*4+k*5)); L0.push([al,d]); } N.push([L0,(het?1.15:0.75)+0.5*_skH(v.h+j)]);
      if(q>0.84){ const g=L0[3], e=_skH(v.h+j*2.7)<0.5?-1:1; N.push([[g,[g[0]+e*7*u,g[1]+4*u],[g[0]+e*(12+8*q)*u,g[1]+(6+7*q)*u]],0.9]); } }   // nhánh phụ
    for(const [mau,dx,w] of [['rgba(190,175,255,0.13)',0.8*u,0],['rgba(20,14,46,0.55)',0,0]]) for(const vung of c==='b'?[mat]:[mat,M.san]){ ctx.save(); _s3Poly(ctx,vung); ctx.clip(); ctx.strokeStyle=mau; for(const [L0,lw] of N) for(let k=0;k<L0.length-1;k++){ const A=D(...L0[k]), B=D(...L0[k+1]); ctx.lineWidth=Math.max(0.5,lw*(1-0.75*k/L0.length))*u; ctx.beginPath(); ctx.moveTo(A[0]+dx,A[1]+dx); ctx.lineTo(B[0]+dx,B[1]+dx); ctx.stroke(); } ctx.restore(); }   // nét sáng lệch 1 chút bên dưới = mép nứt có bề dày
    ctx.restore(); } }
// ── 🌑 bóng đổ dưới chân (đèn từ trên-trái) ──
const _s3An=f=>f.dead || _dlvMat(f) || f._mwErased || f._dpGone || f._bcGone || f._cbHide || f._blGone || f._elTorn || f._tfSwallowed || (f._sdHide && _sdHideK(f)>0.5);
function _s3Bong(){ if(!_s3On()) return; const L=[...fighters.filter(f=>!_s3An(f)), ..._hpSummonArrays().flat().filter(o=>o && !o.dead && o.hp>0 && o.x!=null && o.size)]; if(!L.length) return;
  ctx.save(); _floorHoleClip();
  for(const f of L) for(const [P,m] of _s3Gap({x:f.x,y:_dlFeetY(f)}).slice(0,4)){ const q=f._lastSprite, w=Math.min((q&&q.dw)||f.size*2,W*0.6), y=_dlFeetY(f), R=w*0.85, gan=!m || (m[4]<0||m[0]!==1?(f.x>W/2?W-S3.S*W/480-(f.x+w*0.42)<R:f.x+w*0.42-S3.S*W/480<R):y-w*0.10-S3.T*W/480<R*0.4); if(!gan) continue;   // bóng chạm chân tường thì GẤP leo lên tường
    ctx.save(); _s3Poly(ctx,P); ctx.clip(); if(m) ctx.transform(...m); ctx.translate(f.x+w*0.42,y-w*0.10); ctx.rotate(-0.16); ctx.scale(1,0.30);
    const g=ctx.createRadialGradient(0,0,0,0,0,R); g.addColorStop(0,'rgba(6,2,24,0.72)'); g.addColorStop(0.55,'rgba(6,2,24,0.46)'); g.addColorStop(1,'rgba(6,2,24,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,R,0,Math.PI*2); ctx.fill(); ctx.restore(); }
  ctx.restore(); }
// ── 🌊 nước trong hộp ── bán kính vũng (luật chơi, dùng chung 4 sân) → hình: loang kín lòng sàn (R tới S3_KIN) rồi mức nước dâng; đủ 1 = ngang miệng hộp, >1 = tràn
const _s3Kin=()=>H*0.67, _s3Dam=()=>H*0.18;
function _s3Nuoc(){ let R=0; for(const p of dlPools) R=Math.max(R,p.R); return (R-_s3Kin())/_s3Dam(); }
const _s3Rv=p=>_s3On()?p.R*(1+0.4*Math.max(0,Math.min(1,(p.R-H*0.45)/(H*0.22)))):p.R;   // bị tường chặn 2 bên → nước dồn lên góc nhanh hơn
const _s3Gay=(c)=>{ const N=GC_EDGE_N, L=(c==='b'||c==='t')?W:H, o=[]; for(const k of _gcGay()) if(k[0]===c) o.push([+k.slice(1)*L/N,(+k.slice(1)+1)*L/N]); for(const G of _gcEdgeGaps) if(G.side===c) o.push([G.v0,G.v1]); return o; };   // các đoạn viền đã gãy ở 1 cạnh
const _s3Kep=v=>Math.max(0,Math.min(1,v));
function _s3TranCap(x){ const L=_s3Nuoc(), day=_s3Kep((L-1)/0.25), ro=_s3Kep((L-0.5)/0.2), ria=S3.RIM*W/480*0.4;
  if(x<-ria) return Math.max(day,_s3Gay('l').length?ro:0); if(x>W+ria) return Math.max(day,_s3Gay('r').length?ro:0);
  return Math.max(day,_s3Gay('b').some(([a,b])=>x>a && x<b)?ro:0); }
function _s3TranY(c){ const u=W/480; if(_s3Nuoc()>1.05) return 6*u; const G=_s3Gay(c); return G.length?Math.min(...G.map(v=>v[0]))+4*u:6*u; }   // bên hông: nước bắt đầu vượt viền từ đâu
function _s3NuocClip(g){ const u=W/480, L=_s3Nuoc(), r=S3.RIM*u; g.beginPath();
  if(L>=1){ const k=r*_s3Kep((L-1)/0.2); if(g.roundRect) g.roundRect(-k,-k,W+k*2,H+k*2,6*u+k); else g.rect(-k,-k,W+k*2,H+k*2); }
  else { const [a,b,c,d]=_s3Khung(L); g.rect(a,b,c-a,d-b); if(L>0.5){ for(const [v,w] of _s3Gay('b')) g.rect(v,d-1,w-v,H+r-d+1); for(const [v,w] of _s3Gay('l')) g.rect(-r,v,r+a+1,w-v); for(const [v,w] of _s3Gay('r')) g.rect(c-1,v,W+r-c+1,w-v); } }   // chỗ viền gãy: nước chui qua khe
  g.clip(); }
function _s3MepNuoc(tm){ const L=_s3Nuoc(); if(L<=-0.25 || L>=1.05) return; const u=W/480, a=_s3Kep((L+0.25)/0.25)*_s3Kep((1.05-L)/0.1), [x0,y0,x1,y1]=_s3Khung(L), n=26, P=[];   // đường mép nước nhấp nhô ôm quanh tường → thấy rõ nước đang dâng tới đâu
  const w=(k)=>Math.sin(k*1.7+tm*2.1)*0.9*u+Math.sin(k*0.6-tm*1.3)*0.7*u; for(let i=0;i<=n;i++) P.push([x0+(x1-x0)*i/n,y0+w(i)]); for(let i=1;i<=n;i++) P.push([x1+w(i+30)*0.5,y0+(y1-y0)*i/n]); for(let i=1;i<=n;i++) P.push([x1-(x1-x0)*i/n,y1+w(i+60)*0.6]); for(let i=1;i<n;i++) P.push([x0+w(i+90)*0.5,y1-(y1-y0)*i/n]);
  ctx.save(); ctx.lineJoin='round'; _s3Poly(ctx,P); ctx.strokeStyle=`rgba(4,26,60,${0.35*a})`; ctx.lineWidth=5*u; ctx.stroke(); ctx.strokeStyle=`rgba(215,246,255,${0.8*a})`; ctx.lineWidth=1.5*u; ctx.stroke(); ctx.restore(); }
// ── 🧍🌊 MEME ĐỨNG TRONG NƯỚC (anh 30/12: "nước dâng ở hộp thì từ chân meme cũng phải dâng dần lên nửa người") ──
//    Độ sâu là số THẬT chung cho cả hộp: nước mới loang = S3_NONG, ngang miệng hộp = S3_SAU (≈ nửa thân meme cỡ thường) → con khổng lồ ngập ít hơn, lính bé ngập nhiều hơn (chừa đầu).
//    Phần trên mặt nước vẽ thường; phần dưới nước vẽ mờ + lượn theo khúc xạ; đường nước cong ôm quanh thân, đi nhanh thì dềnh sóng.
const S3_NONG=5, S3_SAU=43;
function _s3SauNuoc(){ const u=W/480; return (S3_NONG+(S3_SAU-S3_NONG)*_s3Kep(_s3Nuoc()))*u; }
function _s3Loi(f,ve){ const L=f._lastSprite, u=W/480, y0=_dlFeetY(f), trong=!f.dead && dlPools.some(p=>{ const R=_s3Rv(p), dx=f.x-p.x, dy=(y0-p.y)/DL_POOL_SQ; return dx*dx+dy*dy<Math.pow(Math.max(0,R-(f.size||20)*0.35),2); });
  const can=trong && L && L.dh?Math.min(_s3SauNuoc(),L.dh*0.6):0; f._s3Sau=(f._s3Sau||0)+(can-(f._s3Sau||0))*0.12; if(f._s3Sau<0.6*u) f._s3Sau=can>0?f._s3Sau:0;
  if(!(f._s3Sau>0.6*u) || !L || !L.dh){ f._s3Wl=null; return ve.call(f); }
  const tm=performance.now()/1000, sp=Math.min(1,Math.hypot(f.vx||0,f.vy||0)/(4*u)), rx=L.dw*0.46, ry=rx*0.2, wl=y0-f._s3Sau+Math.sin(tm*2.3+f.x*0.02)*0.8*u, x=f.x; f._s3Wl=wl;
  const duong=(g,dy)=>{ g.lineTo(x-rx*1.6,wl+dy); g.lineTo(x-rx,wl+dy); g.quadraticCurveTo(x,wl+dy+ry*1.1,x+rx,wl+dy); g.lineTo(x+rx*1.6,wl+dy); };
  const vong=(k,a,w,nua)=>{ ctx.lineWidth=w*u; ctx.strokeStyle=`rgba(232,250,255,${a})`; ctx.beginPath(); ctx.ellipse(x,wl,rx*k,ry*k*1.25,0,nua?0:Math.PI,nua?Math.PI:Math.PI*2); ctx.stroke(); };
  ctx.save(); vong(1.08,0.35,1.2,0); const ph=(tm*0.9+x*0.013)%1; vong(1.1+ph*(0.7+0.5*sp),0.4*(1-ph),1.1,0); ctx.restore();   // nửa vòng nước phía SAU thân
  ctx.save(); ctx.beginPath(); ctx.moveTo(-9999,-9999); ctx.lineTo(-9999,wl); duong(ctx,0); ctx.lineTo(W+9999,wl); ctx.lineTo(W+9999,-9999); ctx.closePath(); ctx.clip(); try{ ve.call(f); } finally{ ctx.restore(); }   // thân trên mặt nước
  const Q=f._lastSprite; if(Q && Q.img && Q.xf && !f.dead){ const n=7, h0=(y0+3*u-wl)/n;   // chân dưới nước: mờ dần theo độ sâu, lượn qua lại
    for(let i=0;i<n;i++){ ctx.save(); ctx.beginPath(); ctx.moveTo(-9999,wl+h0*(i+1)); if(i===0){ ctx.lineTo(-9999,wl); duong(ctx,0); ctx.lineTo(W+9999,wl); ctx.lineTo(W+9999,wl+h0); } else { ctx.lineTo(-9999,wl+h0*i); ctx.lineTo(W+9999,wl+h0*i); ctx.lineTo(W+9999,wl+h0*(i+1)); } ctx.closePath(); ctx.clip();
      if(i===0){ ctx.beginPath(); ctx.rect(-9999,wl,W+19999,h0); ctx.clip(); }
      const a=ctx.globalAlpha*(0.5-0.34*i/(n-1)), ox=Math.sin(tm*3+i*0.9+x*0.02)*(0.6+i*0.28)*u*(ctx.getTransform().a||1); ctx.setTransform(new DOMMatrix([1,0,0,1,ox,0]).multiply(Q.xf)); ctx.globalAlpha=a; try{ ctx.drawImage(Q.img,Q.sx,Q.sy,Q.sw,Q.sh,-Q.dw/2,-Q.dh/2,Q.dw,Q.dh); }catch(e){} ctx.restore(); } }
  ctx.save(); vong(1.04,0.8,1.7,1); vong(1.1+ph*(0.7+0.5*sp),0.5*(1-ph),1.2,1);   // nửa vòng nước phía TRƯỚC thân
  if(sp>0.25){ const hx=Math.sign(f.vx||1); ctx.lineWidth=1.6*u; for(let i=0;i<2;i++){ ctx.strokeStyle=`rgba(240,253,255,${(0.55-0.2*i)*sp})`; ctx.beginPath(); ctx.moveTo(x+hx*rx*(1.0+0.12*i),wl-ry*0.4); ctx.quadraticCurveTo(x+hx*rx*(0.7+0.1*i),wl+ry*(1.6+0.8*i),x-hx*rx*(0.7+0.6*i),wl+ry*(2.0+1.1*i)); ctx.stroke(); } }   // sóng dềnh trước ngực khi đi nhanh
  if((f._dlSplashT||0)>0){ f._dlSplashT--; const q=1-f._dlSplashT/18; ctx.fillStyle=`rgba(230,248,255,${0.9*(1-q)})`; for(let i=0;i<10;i++){ const an=-Math.PI*(0.08+0.84*i/9), d=rx*(0.6+0.9*q); ctx.beginPath(); ctx.arc(x+Math.cos(an)*d,wl+Math.sin(an)*d*0.9*(1-q)+q*q*rx*0.6,Math.max(0.8,2.2*(1-q)),0,Math.PI*2); ctx.fill(); } }
  ctx.restore(); }
// ── 💢 VA ĐẬP THẬT (anh 30/12: "skill va đập ở đâu thì vỡ ở đó", "tương tác như 4 bức tường xung quanh thật") ──
//    Mọi va đập quy về 1 con số LỰC (0..1) → _s3Kich (tường) / _s3San (sàn): văng người vào tường · đạn ghim tường · ăn đòn nặng lúc đang đứng sát tường (tường sau lưng nứt) · ăn đòn rất nặng giữa sân (sàn dưới chân vỡ).
//    Lực nhỏ thì DỒN lại ở chỗ đó tới khi đủ mới nứt; đập lại đúng chỗ thì vết nứt to ra; lần thứ 3 tường SỨT hẳn 1 miếng.
//    Chỉ là hình: không Math.random, không ghi _gcEdgeSeg (giữ đúng seed trận như sân thường).
const S3_VA=9;   // tốc độ văng tối thiểu để tường nứt (đi lại bình thường dội tường thì không)
let _s3VunM={seg:null,L:[]};
function _s3Kich(c,al,cao,luc,f){ const u=W/480, ngang=c==='l'||c==='r', sd=(tick*13+Math.round(al*7)+c.charCodeAt(0))>>>0; if(_s3VunM.seg!==_gcEdgeSeg) _s3VunM={seg:_gcEdgeSeg,L:[]};
  al=Math.max(16*u,Math.min((ngang?H:W)-16*u,al)); const x=c==='l'?S3.S*u*(1-cao):c==='r'?W-S3.S*u*(1-cao):al, y=c==='t'?S3.T*u*(1-cao):c==='b'?H+S3.RIM*u*0.4:al;
  const cu=fdMarks.find(p=>p.va===c && Math.hypot(p.x-x,p.y-y)<44*u);
  if(!cu){ if(luc<0.3){ let v=_s3VunM.L.find(p=>p.c===c && Math.abs(p.al-al)<40*u); if(!v) _s3VunM.L.push(v={c,al,l:0}); v.l+=luc; if(v.l<0.3) return; luc=v.l; v.l=0; }
    _fdAdd('pit',x,y,W*(0.022+0.036*Math.min(1,luc)),sd); fdMarks[fdMarks.length-1].va=c; return; }
  cu.n=(cu.n||1)+Math.max(0.15,Math.min(1.5,luc*1.6)); cu.r=Math.min(W*0.066,cu.r*(1+0.3*Math.min(1,luc))); cu._s3=null; if(cu.n<3) return;
  const i=Math.max(0,Math.min(GC_EDGE_N-1,Math.floor(al/(ngang?H:W)*GC_EDGE_N))), k=c+i; if(_gcEdgeSeg[k] || _gcLan()[k]) return; _gcEdgeBreak(c,i,f||{},true); delete _gcEdgeSeg[k]; _gcLan()[k]=1; }
function _s3Va(f,dx,dy,v){ if(!_s3On() || f.dead || v<S3_VA || tick-(f._s3VaT??-99)<16) return; f._s3VaT=tick; const ngang=Math.abs(dx)>=Math.abs(dy); _s3Kich(ngang?(dx<0?'l':'r'):(dy<0?'t':'b'), ngang?f.y+(f.size||20)*0.25:f.x, 0.5, 0.35+(v-S3_VA)*0.06, f); }
function _s3Dan(p){ if(p._s3C || !_s3On()) return; const u=W/480, c=p.x<S3.S*u*0.6?'l':p.x>W-S3.S*u*0.6?'r':p.y<S3.T*u*0.5?'t':p.y>H-1?'b':''; if(!c) return; p._s3C=1; const d=+p.dmg||0; if(d<12) return; _s3Kich(c, c==='l'||c==='r'?p.y:p.x, 0.5, Math.min(1,d/220), p.owner); }
function _s3Trung(f,dmg,atk){ if(!(dmg>=60) || !_s3On() || !atk || atk===f || atk.x===undefined) return; const u=W/480, sz=f.size||20, dx=f.x-atk.x, dy=f.y-atk.y, d=Math.hypot(dx,dy)||1, G=20*u, luc=Math.min(1,dmg/260);
  const c=dx/d<-0.35 && f.x-sz<G+S3.S*u?'l':dx/d>0.35 && W-f.x-sz<G+S3.S*u?'r':dy/d<-0.35 && f.y-sz<G+S3.T*u?'t':dy/d>0.35 && H-f.y-sz<G?'b':'';   // đòn dồn về phía bức tường ngay sau lưng
  if(c) _s3Kich(c, c==='l'||c==='r'?f.y:f.x, 0.5, luc, f);
  if(dmg>=140) _s3San(f.x,_dlFeetY(f),luc); }
let _s3SanT=-999;
function _s3San(x,y,luc){ const u=W/480; if(tick<_s3SanT) _s3SanT=-999; if(tick-_s3SanT<50) return; const cu=fdMarks.find(p=>Math.hypot(p.x-x,p.y-y)<60*u); if(cu){ if(cu.sanh && tick-cu.tk>20){ cu.tk=tick; cu.r=Math.min(W*0.085,cu.r*1.2); cu._s3=null; _s3SanT=tick; } return; }   // chỗ đó đã vỡ (hoặc chiêu tự có vết riêng) → chỉ vỡ rộng thêm, không chồng vết mới
  _s3SanT=tick; _fdAdd('pit',Math.max(24*u,Math.min(W-24*u,x)),Math.max((S3.T+8)*u,Math.min(H-10*u,y)),W*(0.032+0.03*luc),(tick*31+Math.round(x))>>>0); fdMarks[fdMarks.length-1].sanh=1; }
// 🌊 gợn nước chạm tường thì DỘI LẠI: thêm vòng soi gương qua chân tường / mép nước (phần lọt ra ngoài mặt nước đã bị cắt)
function _s3Doi(L){ const [x0,y0,x1,y1]=_s3Khung(_s3Nuoc()), o=[]; for(const e of L){ o.push(e); if(e.k!=='ring' || e.t<0) continue; const m=e.r+20; if(e.x-x0<m) o.push({...e,x:2*x0-e.x}); if(x1-e.x<m) o.push({...e,x:2*x1-e.x}); if(e.y-y0<m) o.push({...e,y:2*y0-e.y}); if(y1-e.y<m) o.push({...e,y:2*y1-e.y}); } return o; }
// 🎲 xen kẽ sân thường ↔ sân hộp đúng 50/50 (anh 30/12: để thử phản ứng người xem); máy quay tự chọn theo cùng thứ tự (tools/x/san-ke.js)
function _s3KeTiep(){ const hop=!ARENA_THEMES[_soloArena].box, noel=new Date().getMonth()===11 && Math.random()<0.5; return (noel?'noel':'space')+(hop?'box':''); }
