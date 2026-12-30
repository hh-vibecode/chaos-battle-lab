// ===================== 🦫 SAIYAN MARMOT — "AAAAAAAH! Power level: through the wall." =====================
// Meme: con marmot đứng hét ở Whistler (2015) → bản chế "Super Saiyan Marmot" (tóc Goku, hét AAAAH rồi hoá Super Saiyan).
// Dạng thường: chạm địch là XÔ văng ra (45) như mấy con marmot xô nhau. Cứ ĐI đủ 2s lại đứng GỒNG 1.5s (hét ngắn);
//   lần gồng thứ 3 hét dài 3s → SUPER SAIYAN tới hết trận (tóc vàng dựng ngược + hào quang lửa vàng + tia điện).
// Super Saiyan: chạm địch → cả 2 KHỰNG 0.5s (dồn khí) → địch bị bắn thẳng vào tường cực nhanh, GHIM trong tường 1s (160 dame),
//   đoạn tường đó nứt; địch rời đi thì mảnh tường rơi ra sàn, còn lại lỗ mép lởm chởm. Cú sau đập trúng/chồng lên lỗ cũ → lỗ to ra;
//   lỗ trùm hết thân địch (≥1.6×size) mà địch bay trúng giữa lỗ → văng hẳn ra ngoài sàn = thua thẳng (_susEject, xuyên mọi skill cứu mạng).
// Quân triệu hồi có máu bị xử y hệt meme (bay + ghim + văng ra ngoài thì chết).
// 4 khung: [đứng, hét] dạng thường (KHÔNG tóc) · [đứng, hét] dạng Super Saiyan (tóc vàng — ảnh vẽ riêng). Thiếu ảnh SSJ thì dùng tạm ảnh thường.
const MM_FR=['MM_IDLE','MM_SCREAM','MM_SSJ_IDLE','MM_SSJ_SCREAM','MM_OPEN1','MM_OPEN2','MM_PUSH','MM_SSJ_PUSH'].map(n=>{ const im=new Image(); im._noMask=true;
  im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.onerror=()=>{ im._missing=true; }; im.src='assets/img/saiyanmarmot/'+n+'.png'; return im; });   // khung đã tách nền sẵn, cùng 1 khung cắt → không nhảy vị trí khi đổi khung
const MM_WALK_T=120, MM_CHARGE_T=90, MM_SSJ_T=180, MM_PUSH_DMG=45, MM_PUSH_CD=45, MM_PUSH_KB=13,
      MM_HOLD_T=30, MM_FLY_SPD=34, MM_PIN_T=60, MM_WALL_DMG=160, MM_SSJ_CD=60, MM_OUT_T=34, MM_HOLE_OUT=0.8;   // lỗ phải trùm ±0.8×size quanh điểm đập (= rộng ≥1.6×size)
let mmFly=[], mmWall=[], mmFx=[];
// ===================== 🍞 BREAD CAT — "The Infinity Cosmic Power" (anh thiết kế 2/11/2026) =====================
// KHÔNG có đòn đánh thường. Mỗi 3s 1 lát BÁNH MÌ BƠ rơi từ thiên đường xuống 1 điểm bất kì trên sàn. Mèo đi nhặt: +100 máu rồi mới bắt đầu BREAD PARADOX:
//   nghịch lý mèo bơ (mèo luôn tiếp đất bằng chân, bánh bơ luôn úp mặt bơ → không bên nào chịu chạm đất → xoay mãi):
//   xoay 3D quanh trục ngang, khủng bố dần trong 4s (dính 3 đòn là gãy) → co lại 1 điểm → BIG BANG xoá sổ mọi địch (cả quân triệu hồi)
//   → trắng tinh, chỉ còn ảnh DUNG HỢP ổ bánh mì (BC_LOAF) máu ∞.
const BC_FR=['BC_IDLE','BC_BUTTER','BC_LOAF'].map(n=>{ const im=new Image(); im._noMask=true;
  im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.onerror=()=>{ im._missing=true; }; im.src='assets/img/breadcat/'+n+'.png'; return im; });
const BC_HEAL=100, BC_DROP_T=180, BC_FIRST=60, BC_FALL_T=240, BC_MAX_TOASTS=4, BC_SPIN_T=300, BC_RIFT_T=264, BC_SING_T=24, BC_BREAK_HITS=3, BC_JAM_T=30, BC_DARK_T=90;
let _bcInterSfx=null, bcToasts=[], bcFx=[], bcDark=0, bcPx=null, bcBangT=null, bcStarT=null;   // bcBangT = tick nổ Big Bang → sau đó trắng xoá, chỉ còn ổ bánh mì   // bcPx = nghịch lý đang diễn → cả sân dừng lại · bcDark = độ tối của sân (sau Big Bang giữ tối tới hết trận)
// 🌀 BC_SPIN_T = 5s xoay THẬT (60 tick/s — trước 216 tick = 3.6s, anh thấy ngắn) · BC_RIFT_T ≈ 4.4s XÉ SÂN (anh dặn 3/11): sét → sân nứt 5 tảng lớn → vỡ vụn → mảnh vụn + meme địch bị cuốn vào tâm xoáy → co về 1 điểm (BC_SING_T) → Big Bang
const BC_BANG_AT=BC_SPIN_T+BC_RIFT_T+BC_SING_T, BC_STAR_T=0, BC_FLASH_T=20;   // (anh 16/12 "cho nhanh hơn, hút vào xong loé sáng ra nền trắng luôn, không tích nữa") BỎ 2.8s vì sao lớn dần (168 → 0): co về 1 điểm là NỔ trắng ngay
//   // hút xong → 2.8s tối đen chỉ còn 1 VÌ SAO xanh lớn dần (GIF mẫu KwxeRW.gif anh gửi 3/11) → 0.33s bùng trắng → trắng tinh
const _bcH=(a,b)=>{ const v=Math.sin(a*127.1+b*311.7)*43758.5453; return v-Math.floor(v); };   // băm cho hiệu ứng vẽ (không đụng chuỗi random của trận)
const _bcR=f=>f.size*0.55;   // bán kính lát bánh
const _bcLift=f=>{ const B=f._bc; return B&&B.px ? Math.min(1,B.t/40)*f.size*0.9 : 0; };
// 🍞 meme địch đứng im từ lúc Bread Cat xoay đủ 5s (xé sân → vì sao → Big Bang)
function _bcFrozen(u){ if(!bcPx || u.dead) return false; const f=bcPx.f, B=f&&f._bc; return !!(B && B.px && B.t>=BC_SPIN_T && u!==f && u.team!==f.team); }
function _bcFrame(f){ const B=f._bc; if((B&&B.fused) || koWinner===f) return 2; return (B&&B.px) ? 1 : 0; }
// 🍞 cơ chế anh chốt 2/11: mỗi 3s 1 lát bánh mì bơ RƠI TỪ THIÊN ĐƯỜNG xuống 1 điểm bất kì trên sàn (kể cả lúc đang xoay); nằm trên sàn chờ nhặt (tối đa 4 lát, lát cũ nhất tan đi).
//   Mèo đi tới lát gần nhất ĐÃ CHẠM SÀN; nhặt được → +100 máu rồi mới bắt đầu xoay (Bread Paradox). Bị đánh gãy thì đi nhặt lát khác.
function _bcDrop(f){ const m=W*0.1, x=m+Math.random()*(W-2*m), y=m+Math.random()*(H-2*m), lay=bcToasts.filter(q=>q.f===f && q.st);
  if(lay.length>=BC_MAX_TOASTS){ const o=lay[0]; bcToasts.splice(bcToasts.indexOf(o),1); bcFx.push({k:'crumbs',x:o.x,y:o.y,t:0,T:34,s:tick}); }
  bcToasts.push({f,x,y,t:0,st:0,ph:Math.random()*6,rot:(Math.random()-0.5)*0.5,sd:Math.random()*6}); playSample('ep3_shine',0.15);   /* anh dặn 5/11: lát bánh rơi kêu nhỏ thôi */ }
function _bcTick(f){
  const B=f._bc||(f._bc={cd:BC_FIRST,fused:false,px:0,t:0});
  if(B.fused) return;
  for(const T of bcToasts) if(T.f===f && !T.st){ T.t++; T.ph+=0.055; if(T.t>BC_FALL_T-50){ const tg=0.75+Math.PI*2*Math.round((T.ph-0.75)/(Math.PI*2)); T.ph+=(tg-T.ph)*0.14; T.rot*=0.97; }   /* gần chạm sàn: lật dần về nằm phẳng, không giật */ if(T.t>=BC_FALL_T){ T.st=1; T.t=0; T.ph=0.75; T.lt=tick; bcFx.push({k:'pop',x:T.x,y:T.y,t:0,T:22}); playSample('hit_light',0.2); } }
  if(f.dead) return;
  if(--B.cd<=0 && !(B.px && B.t>=BC_SPIN_T)){ B.cd=BC_DROP_T; _bcDrop(f); }   // đang xé sân thì không rơi lát mới
  if(B.jam>0){ B.jam--;   // ⚙️ khựng 0.5s như máy hỏng: giật giật tại chỗ, phụt khói + tia lửa, hết thì đi tiếp bình thường
    if(!f._mmHeld){ f.x=B.jx+(B.jam>0?(tick%4<2?1.8:-1.8)*(0.4+0.6*B.jam/BC_JAM_T):0); f.y=B.jy; f.vx=f.vy=0; }
    if(B.jam%3===0) for(let i=0;i<2;i++){ const q=tick+i*7; bcFx.push({k:'smoke',x:f.x+(_bcH(q,1)-0.5)*f.size*1.2,y:f.y-f.size*(0.2+0.5*_bcH(q,2)),vx:(_bcH(q,3)-0.5)*0.7,vy:-0.7-0.9*_bcH(q,4),r:f.size*(0.3+0.25*_bcH(q,5)),sd:q,t:0,T:44+Math.floor(26*_bcH(q,6))}); }
    if(B.jam%8===0) bcFx.push({k:'sparks',x:f.x+(_bcH(tick,8)-0.5)*f.size,y:f.y-f.size*0.4,s:tick,t:0,T:16});
    return; }
  if(B.px || f._isHardCC()) return;
  const r=_bcR(f), T=bcToasts.find(q=>q.f===f && q.st && Math.hypot(q.x-f.x,q.y-f.y)<=f.size*0.95+r*0.6); if(!T) return;
  bcToasts.splice(bcToasts.indexOf(T),1);
  const amt=Math.min(BC_HEAL,Math.max(0,f.maxHp-f.hp)); if(amt>0){ f.hp+=amt; _healFloat(f.x,f.y-f.size*0.6,f.size,amt,f); _healSfx(amt); }
  _bcParadox(f);
}
function _bcParadox(f){ const B=f._bc; B.px=1; B.t=0; B.hits=0; B.x0=f.x; B.y0=f.y; bcPx={f}; f.vx=f.vy=0;
  playSample('l2p_shimmer',0.45); addShake(6,10);   /* 5/11: bỏ tiếng gồng kiểu Saiyan */
  floatTexts.push({x:f.x,y:f.y-f.size-34,text:'BREAD PARADOX',color:'#ffd54f',life:120,huge:true}); }
// ⚡🌀 XÉ SÂN sau khi xoay đủ 5s (rt = tick trong pha xé sân, 0..BC_RIFT_T)
function _bcConvexClip(P,Q){ let out=P; for(let i=0;i<Q.length;i++){ const a=Q[i], b=Q[(i+1)%Q.length], inn=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>=0, inp=out; out=[];
    for(let j=0;j<inp.length;j++){ const p=inp[j], q=inp[(j+1)%inp.length], pi=inn(p), qi=inn(q);
      if(pi) out.push(p); if(pi!==qi){ const dx=q[0]-p[0], dy=q[1]-p[1], ex=b[0]-a[0], ey=b[1]-a[1], d=dx*ey-dy*ex; if(Math.abs(d)>1e-9){ const t=((a[0]-p[0])*ey-(a[1]-p[1])*ex)/d; out.push([p[0]+dx*t,p[1]+dy*t]); } } }
    if(out.length<3) return []; } return out; }
const _bcCW=P=>{ let a=0; for(let i=0;i<P.length;i++){ const p=P[i], q=P[(i+1)%P.length]; a+=p[0]*q[1]-q[0]*p[1]; } return a<0 ? P.slice().reverse() : P; };
function _bcRiftInit(f,B){ const cx=f.x, cy=f.y-_bcLift(f), R={cx,cy,slabs:[],pieces:[],foes:null,snap:null,M:null};
  if(window.d3 && d3.Delaunay){ const S=[]; for(let i=0;i<5;i++){ const a=i/5*Math.PI*2+_bcH(i,401)*0.8, r=Math.min(W,H)*(0.28+0.18*_bcH(i,402)); S.push([Math.min(W-6,Math.max(6,cx+Math.cos(a)*r)),Math.min(H-6,Math.max(6,cy+Math.sin(a)*r))]); }   // mèo sát mép: điểm chia vẫn phải nằm trong sân
    const vor=d3.Delaunay.from(S).voronoi([0,0,W,H]);
    for(let i=0;i<5;i++){ const cell0=vor.cellPolygon(i); if(!cell0) continue; const P=_bcCW(cell0.slice(0,-1)); if(P.length<3) continue; const c=P.reduce((s,p)=>[s[0]+p[0]/P.length,s[1]+p[1]/P.length],[0,0]); R.slabs.push({P,c,a:Math.atan2(c[1]-cy,c[0]-cx)});
      const xs=P.map(p=>p[0]), ys=P.map(p=>p[1]), x0=Math.min(...xs), x1=Math.max(...xs), y0=Math.min(...ys), y1=Math.max(...ys), sd=[];   // tảng lớn → vỡ thành ~6 mảnh
      for(let k=0;k<7;k++) sd.push([x0+(x1-x0)*_bcH(i*13+k,403), y0+(y1-y0)*_bcH(i*13+k,404)]);
      const v2=d3.Delaunay.from(sd).voronoi([x0-1,y0-1,x1+1,y1+1]);
      for(let k=0;k<sd.length;k++){ const cell=v2.cellPolygon(k); if(!cell) continue; const Q=_bcConvexClip(_bcCW(cell.slice(0,-1)),P); if(Q.length<3) continue;
        const qc=Q.reduce((s,p)=>[s[0]+p[0]/Q.length,s[1]+p[1]/Q.length],[0,0]), d=Math.hypot(qc[0]-cx,qc[1]-cy);
        R.pieces.push({Q,c:qc,slab:R.slabs.length-1,a0:Math.atan2(qc[1]-cy,qc[0]-cx),r0:d,dl:Math.round(d/Math.max(W,H)*40+_bcH(i*13+k,405)*14),vr:(_bcH(i*13+k,406)-0.5)*0.12}); } } }
  B.rift=R; }
function _bcRiftTick(f,B,rt){
  if(rt===0){ _bcRiftInit(f,B); addShake(14,20); }
  const R=B.rift; if(!R) return;
  if(rt===12) playSample('l2p_rumble',0.6);   // 🔊 xé sân: chỉ 3 tiếng đơn giản — ầm · nứt · hút
  if(rt===40){ playSample('l2p_crack',0.7); addShake(18,16); for(const q of bcToasts.filter(q=>q.f===f)) bcFx.push({k:'crumbs',x:q.x,y:q.y,t:0,T:34,s:tick}); bcToasts=bcToasts.filter(q=>q.f!==f); }   // sân nứt: lát bánh trên sàn vụn tan
  if(rt>=46 && rt<=96 && rt%5===1){ const k=(rt-46)/5|0, side=['t','l','r'][k%3], i=(k*7)%GC_EDGE_N; f._gcFloorT=tick; f._gcSndT=tick; _gcEdgeBreak(side,i,f); }   // viền gãy không kêu riêng   // viền sân gãy dần (không kèm nứt sàn riêng)
  if(rt===100) addShake(14,14);
  if(rt===130){ playSample('bc_suck',1.0);   // 🌌 Interstellar chạy từ lúc mở lỗ hổng tới HẾT TRẬN (cả bài 18.9s, mờ dần cuối) — ra menu là tắt (anh 18/11)   // 🔊 hút vào: rít dâng to dần, đỉnh rơi đúng lúc co về 1 điểm (anh 17/11: trước dùng blackhole bị nhạc + động cơ át mất)
    R.foes=[...fighters.filter(u=>u!==f && !u.dead && u.team!==f.team), ..._summonFoes(f.team)].map(u=>({u,a0:Math.atan2(u.y-R.cy,u.x-R.cx),r0:Math.hypot(u.x-R.cx,u.y-R.cy),dl:Math.round(_bcH(u.x,u.y)*20)}));
    R.items=[bananaPeels,pdPeels].flatMap(A=>A.map(o=>({A,o,a0:Math.atan2(o.y-R.cy,o.x-R.cx),r0:Math.hypot(o.x-R.cx,o.y-R.cy),dl:Math.round(_bcH(o.x,o.y)*25)}))); }   // đồ vật địch để lại trên sân (vỏ chuối…) cũng bị cuốn vào
  if(R.foes) for(const q of R.foes){ const u=q.u; if(!u || u.dead) continue; const s=Math.min(1,Math.max(0,(rt-130-q.dl)/100)), e=s*s*(3-2*s);   // meme địch bị cuốn xoáy vào tâm
    const r=q.r0*Math.pow(1-e,1.3), a=q.a0+e*Math.PI*2.6; u.x=R.cx+Math.cos(a)*r; u.y=R.cy+Math.sin(a)*r; u.vx=u.vy=0; u.stun=Math.max(u.stun||0,4); u._bcSuckK=e; if(e>=0.97) u._bcGone=true; }
  if(R.items) for(const q of R.items){ const o=q.o; if(q.A.indexOf(o)<0) continue; const s=Math.min(1,Math.max(0,(rt-130-q.dl)/90)), e=s*s*(3-2*s), r=q.r0*Math.pow(1-e,1.3), a=q.a0+e*Math.PI*2.6;
    o.x=R.cx+Math.cos(a)*r; o.y=R.cy+Math.sin(a)*r; if(e>=0.95) q.A.splice(q.A.indexOf(o),1); }
  if(rt>40 && rt%5===0) addShake(3+6*Math.min(1,rt/150),6);
}
const _bcPieceS=(R,p,rt)=>{ const s=Math.min(1,Math.max(0,(rt-130-p.dl)/95)); return s*s*(3-2*s); };
// dưới meme: vũ trụ lộ ra + vòng xoáy + các tảng / mảnh sân đang bị cuốn vào
function _bcRiftUnder(f,B){ const R=B.rift; if(!R) return; const rt=B.t-BC_SPIN_T;
  if(!R.snap){ const c=document.createElement('canvas'); c.width=ctx.canvas.width; c.height=ctx.canvas.height; c.getContext('2d').drawImage(ctx.canvas,0,0); R.snap=c; R.M=ctx.getTransform(); R.Mi=R.M.inverse(); }   // chụp đúng mặt sân lúc bắt đầu xé
  if(rt<40) return;
  _skyRepaint(()=>{ ctx.beginPath(); ctx.rect(-W,-H,W*3,H*3); });   // bên dưới sân là vũ trụ
  const vg=Math.min(1,Math.max(0,(rt-60)/120)), coll=Math.min(1,Math.max(0,(rt-236)/28));   // 🌀 vòng xoáy (vẽ bằng code, KHÔNG dùng twist — twist là của Kamui)
  if(vg>0){ const cx=R.cx, cy=R.cy, Rm=Math.max(W,H)*(0.18+0.42*vg)*(1-0.85*coll); ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
    for(let arm=0;arm<3;arm++){ const ph=arm/3*Math.PI*2-tick*0.11; ctx.beginPath();
      for(let j=0;j<=40;j++){ const u=j/40, r=Rm*Math.pow(1-u,1.4)+4, a=ph+u*Math.PI*2.3; j?ctx.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r*0.8):ctx.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r*0.8); }
      const g=ctx.createRadialGradient(cx,cy,0,cx,cy,Rm); g.addColorStop(0,'rgba(255,240,200,0.9)'); g.addColorStop(0.35,'rgba(255,190,90,0.55)'); g.addColorStop(0.75,'rgba(170,90,255,0.3)'); g.addColorStop(1,'rgba(120,60,255,0)');
      ctx.strokeStyle=g; ctx.globalAlpha=vg; ctx.lineWidth=3+5*vg; ctx.stroke(); ctx.lineWidth=1.2; ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.stroke(); }
    ctx.restore(); ctx.save(); const cr=Rm*0.16, g2=ctx.createRadialGradient(cx,cy,cr*0.6,cx,cy,cr*1.6); g2.addColorStop(0,'rgba(0,0,0,1)'); g2.addColorStop(0.62,'rgba(0,0,0,1)'); g2.addColorStop(0.75,'rgba(255,214,140,0.9)'); g2.addColorStop(1,'rgba(255,214,140,0)');
    ctx.globalAlpha=vg; ctx.fillStyle=g2; ctx.beginPath(); ctx.arc(cx,cy,cr*1.6,0,Math.PI*2); ctx.fill(); ctx.restore(); }
  const split=rt>=100, sepK=Math.min(1,(rt-40)/30);
  const draw=(P,c,tx,ty,rot,sc,rim)=>{ ctx.save(); ctx.translate(tx,ty); ctx.rotate(rot); ctx.scale(sc,sc); ctx.translate(-c[0],-c[1]); ctx.beginPath(); P.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath();
    ctx.save(); ctx.clip(); ctx.transform(R.Mi.a,R.Mi.b,R.Mi.c,R.Mi.d,R.Mi.e,R.Mi.f); ctx.drawImage(R.snap,0,0); ctx.restore();
    ctx.lineWidth=1.6/Math.max(0.2,sc); ctx.strokeStyle=`rgba(255,${200+40*rim|0},140,${0.35+0.5*rim})`; ctx.stroke(); ctx.restore(); };
  if(!split){ for(const S of R.slabs){ const d=6+10*sepK, bob=Math.sin(tick*0.07+S.a)*2*sepK; draw(S.P,S.c,S.c[0]+Math.cos(S.a)*d,S.c[1]+Math.sin(S.a)*d+bob,Math.sin(S.a*3)*0.04*sepK,1,1-sepK*0.5); } }
  else for(const p of R.pieces){ const S=R.slabs[p.slab], e=_bcPieceS(R,p,rt), dS=16+8*Math.min(1,(rt-100)/30), bx=S.c[0]+Math.cos(S.a)*dS-R.cx, by=S.c[1]+Math.sin(S.a)*dS-R.cy, ox=(p.c[0]-S.c[0])*0.12*Math.min(1,(rt-100)/30), oy=(p.c[1]-S.c[1])*0.12*Math.min(1,(rt-100)/30);
    if(e>=0.985) continue; const r0=Math.hypot(p.c[0]+bx-p.c[0]+ox+ (p.c[0]-R.cx) - (p.c[0]-R.cx) ,0)*0+Math.hypot(p.c[0]-R.cx+ (bx-(S.c[0]-R.cx)) +ox, p.c[1]-R.cy+(by-(S.c[1]-R.cy))+oy), a0=Math.atan2(p.c[1]-R.cy+(by-(S.c[1]-R.cy))+oy, p.c[0]-R.cx+(bx-(S.c[0]-R.cx))+ox);
    const r=r0*Math.pow(1-e,1.25), a=a0+e*Math.PI*2.8; draw(p.Q,p.c,R.cx+Math.cos(a)*r,R.cy+Math.sin(a)*r,p.vr*(rt-100)*(0.3+e),Math.max(0.02,1-Math.pow(e,1.4)),0.4+0.6*e); }
}
// trên meme: sét toả ra từ con quay + vết nứt sáng dọc ranh giới các tảng
function _bcRiftOver(f,B){ const R=B.rift; if(!R) return; const rt=B.t-BC_SPIN_T; if(rt>=BC_RIFT_T) return;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  if(rt<70){ const k=Math.min(1,rt/40); ctx.lineCap='round';
    for(const S of R.slabs){ ctx.beginPath(); S.P.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.setLineDash([Math.max(1,k*400),400]);
      ctx.strokeStyle=`rgba(255,220,150,${0.8*(1-Math.max(0,(rt-50)/20))})`; ctx.lineWidth=2.4; ctx.stroke(); ctx.strokeStyle=`rgba(255,255,255,${0.9*(1-Math.max(0,(rt-50)/20))})`; ctx.lineWidth=1; ctx.stroke(); }
    ctx.setLineDash([]); }
  if(rt<210 && window.VfxGL && VfxGL.boltSet){ const n=Math.round(2+4*Math.min(1,rt/90)), sd=(tick/3|0); ctx.globalAlpha=0.8;
    for(let i=0;i<n;i++){ const a=_bcH(i,sd)*Math.PI*2, L=Math.max(W,H)*(0.35+0.4*_bcH(i+7,sd));
      VfxGL.boltSet(ctx,R.cx,R.cy,a,L,2.2,sd*11+i,{core:'#fffaf0',rim:'#ffc35c',glow:'rgba(190,120,255,0.28)'}); } ctx.globalAlpha=1; }
  ctx.restore(); }
// 💥 bị đánh trúng 3 lần lúc đang xoay: về ảnh gốc, lát bánh văng thành vụn, khựng 0.5s bốc khói như máy hỏng (B.jam) rồi đi tiếp, nhặt lát khác
function _bcMusicStop(){ if(_bcInterSfx){ try{ _bcInterSfx.pause(); _bcInterSfx.currentTime=0; }catch(e){} _bcInterSfx=null; } }
function _bcBreak(f){ const B=f._bc; if(!B || !B.px) return; B.px=0; B.t=0; B.hits=0; bcPx=null; bcDark=0; B.jam=BC_JAM_T; B.jx=f.x; B.jy=f.y; f.vx=f.vy=0; _bcMusicStop();   // 🌌 gãy nghịch lý = mất nhạc
  try{ if(B.snd){ B.snd.pause(); B.snd.currentTime=0; } }catch(e){} B.snd=null;
  bcFx.push({k:'crumbs',x:f.x,y:f.y-f.size*0.4,t:0,T:40,s:tick}); bcFx.push({k:'crumbs',x:f.x+f.size*0.3,y:f.y-f.size*0.2,t:0,T:40,s:tick+7});
  playSample('hit_heavy',0.7);   /* tiếng gãy kêu NGAY (cine_impact to nhất ở 0.96s → nghe trễ) */ addShake(8,10);
  floatTexts.push({x:f.x,y:f.y-f.size-30,text:'PARADOX BROKEN',color:'#ffab91',life:80,big:true}); }
// mỗi tick thế giới (sau va chạm thân): hiệu ứng + diễn nghịch lý
function _bcWorldTick(){
  for(let i=bcFx.length-1;i>=0;i--) if(++bcFx[i].t>=bcFx[i].T) bcFx.splice(i,1);
  if(!bcPx) return; const f=bcPx.f, B=f._bc;
  if(f.dead){ try{ if(B.snd) B.snd.pause(); }catch(e){} _bcMusicStop(); B.px=0; bcPx=null; bcDark=0; return; }   // chết giữa lúc xoay → huỷ
  B.t++;
  f.x=B.x0; f.y=B.y0; f.vx=f.vy=0;
  const k=Math.min(1,B.t/BC_SPIN_T);
  if(B.t<BC_SPIN_T){ const I=_bcI(B.t); if(B.t%6===0 && I>0.15) addShake(1+11*I,6); if(B.t===2){ B.snd=playSample('bc_spin',0.65,BC_BANG_AT/60); _bcMusicStop(); _bcInterSfx=playSample('bc_interstellar',1.0); }   // 🌌 (anh 16/12) Interstellar phát NGAY LÚC BẮT ĐẦU XOAY (trước: lúc mở lỗ hổng), to hơn (0.45 → 1.0); bị đánh gãy là tắt   // 🔊 động cơ rít to dần đúng suốt màn quay
    if(B.t===Math.round(BC_SPIN_T*0.75)-36 || B.t===Math.round(BC_SPIN_T*0.93)-36) playSample('bc_zap',0.35+0.25*I);   // bc_zap to nhất ở 0.6s → phát sớm 36 tick cho đỉnh rơi đúng mốc   // ⚡ 2 tiếng chập điện là đủ (anh chê lộn xộn 5/11)   // ⚡ điện chập dày dần theo đèn chớp
  }
  if(B.t>=BC_SPIN_T && B.t<BC_SPIN_T+BC_RIFT_T) _bcRiftTick(f,B,B.t-BC_SPIN_T);
  if(B.t===BC_BANG_AT+BC_STAR_T){ playSample('bc_bang',1.0); playSample('ep3_end_boom',0.8); addShake(26,40); bcBangT=tick; }   // 🔊 nổ có cả dải cao (ep3_end_boom chỉ toàn trầm <200Hz → loa điện thoại gần như câm) + lớp trầm cũ   // 💥 1 tiếng nổ duy nhất   // 💥 vì sao BÙNG NỔ → trắng
  if(B.t===BC_BANG_AT){   // 🌟 hút xong: tối đen, sinh ra 1 vì sao (vũ trụ mới) — xoá sổ mọi địch còn sót
    bcStarT=tick;   // (anh 16/12) không còn pha vì sao tích lực → bỏ tiếng ầm dâng trước nổ, nổ luôn
    // xoá sổ như Hollow Purple: không xác, không mảnh vỡ · anh dặn 5/11: XUYÊN MỌI skill bất tử / cứu mạng / tách thân (dùng cờ của Sus Cat — _susEject)
    for(const u of fighters) if(u!==f && !u.dead && u.team!==f.team){ u._mwErased=true; try{ _stopFighterSfx(u); }catch(e){} _susEject(u,f); if(!u.dead){ _dlGiet(u,f); u.hp=0; u.dead=true; u._deathTick=tick; } }
    for(const u of _summonFoes(f.team)){ _susEject(u,f); if(!u.dead){ _dlGiet(u,f,true); u.hp=0; u.dead=true; } }
    try{ if(B.snd){ B.snd.pause(); } }catch(e){}
    bcToasts=bcToasts.filter(q=>q.f!==f); bananaPeels.length=0; pdPeels.length=0; B.fused=true; }   // trắng xoá: không còn đồ vật nào trên sân
  bcDark = B.t<BC_SPIN_T ? 0.65*_bcStage(B.t,0.25,1) : 0;   // sau Big Bang là màn TRẮNG (_bcWhiteDraw), không còn sân tối
  if(B.t>BC_BANG_AT && B.t<BC_BANG_AT+BC_STAR_T && (B.t-BC_BANG_AT)%10===0) addShake(1+5*(B.t-BC_BANG_AT)/BC_STAR_T,8);   // rung nhẹ tăng dần trong lúc vì sao lớn lên
  if(B.t>=BC_BANG_AT+BC_STAR_T+BC_DARK_T){ B.px=0; bcPx=null; }
}
// 🍞 lát bánh mì bơ: lật quanh trục ngang (ph) — mặt bơ (cos>0) / mặt bánh nướng (cos<0)
function _bcToastDraw(x,y,r,ph,rot){ const c=Math.cos(ph), sy=Math.max(0.07,Math.abs(c)), w=r*1.9, h=r*1.9;
  ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(1,sy);
  const slice=(s)=>{ ctx.beginPath(); ctx.moveTo(-w/2*s,h/2*s); ctx.lineTo(-w/2*s,-h*0.12*s); ctx.bezierCurveTo(-w*0.62*s,-h*0.64*s,-w*0.08*s,-h*0.66*s,0,-h*0.5*s);
    ctx.bezierCurveTo(w*0.08*s,-h*0.66*s,w*0.62*s,-h*0.64*s,w/2*s,-h*0.12*s); ctx.lineTo(w/2*s,h/2*s); ctx.quadraticCurveTo(0,h*0.56*s,-w/2*s,h/2*s); ctx.closePath(); };
  ctx.shadowColor='rgba(0,0,0,0.35)'; ctx.shadowBlur=6; slice(1); ctx.fillStyle='#a8611f'; ctx.fill(); ctx.shadowBlur=0;
  slice(0.84); const g=ctx.createRadialGradient(-w*0.15,-h*0.15,r*0.1,0,0,r*1.1); g.addColorStop(0,c>0?'#fbe9c4':'#efc88c'); g.addColorStop(1,c>0?'#e9c88f':'#d79a55'); ctx.fillStyle=g; ctx.fill();
  ctx.fillStyle='rgba(150,95,40,0.35)'; for(let i=0;i<16;i++){ const px=(_bcH(i,1)-0.5)*w*0.7, py=(_bcH(i,2)-0.5)*h*0.7; ctx.beginPath(); ctx.arc(px,py,r*0.035*(0.5+_bcH(i,3)),0,Math.PI*2); ctx.fill(); }   // lỗ bánh
  if(c>0){ ctx.save(); ctx.rotate(0.12); const bw=w*0.52, bh=h*0.38; ctx.beginPath(); ctx.roundRect(-bw/2,-bh/2+h*0.04,bw,bh,r*0.12); ctx.fillStyle='#ffe07a'; ctx.fill();   // miếng bơ
    ctx.fillStyle='rgba(255,250,215,0.85)'; ctx.beginPath(); ctx.roundRect(-bw*0.36,-bh*0.32+h*0.04,bw*0.45,bh*0.18,r*0.06); ctx.fill(); ctx.restore(); }
  if(sy<0.6){ ctx.globalAlpha=(0.6-sy)*0.6; slice(1); ctx.fillStyle='#000'; ctx.fill(); }
  ctx.restore(); }
// DƯỚI meme: sân tối dần → tối om sau Big Bang (vũ trụ mới: sao lấp lánh + bụi tinh vân) + quầng sáng sau lưng ổ bánh mì
let _bcBeamC=null;
function _bcBeam(){ if(_bcBeamC) return _bcBeamC; const w=64, h=256, c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'), id=x.createImageData(w,h), d=id.data;
  for(let j=0;j<h;j++) for(let i=0;i<w;i++){ const u=(i/(w-1)-0.5)/0.24, v=j/(h-1), al=Math.exp(-u*u)*Math.min(1,v*2)*Math.min(1,(1-v)*14), core=Math.exp(-u*u*6), o=(j*w+i)*4;   // cột sáng mềm: 2 mép + đầu + đuôi đều mờ dần, không có mép cắt
    d[o]=255; d[o+1]=232+23*core; d[o+2]=170+85*core; d[o+3]=255*al; } x.putImageData(id,0,0); return _bcBeamC=c; }
const _bcFallE=k=>1-Math.pow(1-k,1.35);   // rơi RẤT chậm, đều, nhẹ dần khi gần chạm sàn (anh dặn)
function _bcDrawUnder(){
  if(bcPx){ const f=bcPx.f, B=f._bc; if(B && B.rift && B.t<BC_BANG_AT+10) _bcRiftUnder(f,B); }
  for(const T of bcToasts){ const r=_bcR(T.f);
    if(T.st){ ctx.save(); const pu=0.5+0.5*Math.sin(tick*0.07+T.sd), g=ctx.createRadialGradient(T.x,T.y,0,T.x,T.y,r*2); g.addColorStop(0,`rgba(255,226,150,${0.2+0.14*pu})`); g.addColorStop(1,'rgba(255,226,150,0)'); ctx.globalCompositeOperation='lighter'; ctx.fillStyle=g; ctx.fillRect(T.x-r*2,T.y-r*2,r*4,r*4); ctx.restore();   // quầng thơm mời nhặt
      _bcToastDraw(T.x,T.y,r,T.ph,T.rot); continue; }
    const k=T.t/BC_FALL_T, a=Math.min(1,T.t/16)*(1-Math.pow(k,6)*0.6), top=-H*1.1, bh=T.y-top+r*0.5;
    ctx.save(); ctx.fillStyle=`rgba(0,0,0,${0.34*k})`; ctx.beginPath(); ctx.ellipse(T.x,T.y+r*0.25,r*(0.5+0.75*k),r*(0.22+0.3*k),0,0,Math.PI*2); ctx.fill();   // bóng lát bánh to dần trên sàn
    ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.16*a; ctx.drawImage(_bcBeam(),T.x-r*4,top,r*8,bh); ctx.globalAlpha=0.3*a; ctx.drawImage(_bcBeam(),T.x-r*1.7,top,r*3.4,bh);   // cột sáng từ thiên đường
    ctx.globalAlpha=1; const g=ctx.createRadialGradient(T.x,T.y,0,T.x,T.y,r*2.6); g.addColorStop(0,`rgba(255,240,190,${0.26*a})`); g.addColorStop(1,'rgba(255,240,190,0)'); ctx.save(); ctx.translate(T.x,T.y); ctx.scale(1,0.45); ctx.translate(-T.x,-T.y); ctx.fillStyle=g; ctx.fillRect(T.x-r*2.6,T.y-r*2.6,r*5.2,r*5.2); ctx.restore();   // vũng sáng nơi chân cột
    for(let i=0;i<18;i++){ const ph=((tick*0.008*(0.7+_bcH(i,91)*0.6))+_bcH(i,92)+T.sd)%1, px=T.x+(_bcH(i,93)-0.5)*r*2.6+Math.sin(tick*0.05+i)*3, py=T.y-r*0.3-(1-ph)*(T.y+H*0.5), sz=0.8+1.8*_bcH(i,94), al=a*Math.sin(ph*Math.PI)*(0.4+0.6*_bcH(i,95));   // bụi vàng rơi trong cột
      ctx.fillStyle=`rgba(255,244,200,${al})`; ctx.fillRect(px-sz/2,py-sz/2,sz,sz); }
    ctx.restore(); }
  if(bcDark>0){ ctx.save(); ctx.globalAlpha=bcDark; ctx.fillStyle='#000'; ctx.fillRect(-W,-H,W*3,H*3);
    const fz=fighters.find(f=>f.type==='breadcat' && f._bc && f._bc.fused);
    if(fz){ ctx.globalCompositeOperation='lighter';
      for(let i=0;i<90;i++){ const x=_bcH(i,7)*W, y=_bcH(i,8)*H, tw=0.5+0.5*Math.sin(tick*0.05+i*1.7); ctx.globalAlpha=bcDark*(0.25+0.6*_bcH(i,9))*tw; ctx.fillStyle=i%7?'#ffffff':'#ffd59a';
        ctx.fillRect(x,y,1+_bcH(i,10)*1.6,1+_bcH(i,10)*1.6); }
      if(!fz.dead){ const R=fz.size*3.2, g=ctx.createRadialGradient(fz.x,fz.y,0,fz.x,fz.y,R); g.addColorStop(0,'rgba(255,200,110,0.55)'); g.addColorStop(0.5,'rgba(255,150,60,0.18)'); g.addColorStop(1,'rgba(255,150,60,0)');
        ctx.globalAlpha=1; ctx.fillStyle=g; ctx.fillRect(fz.x-R,fz.y-R,2*R,2*R); } }
    ctx.restore(); }
}
// TRÊN meme: lát bánh · vụn bánh · mèo xoay vô cực · Big Bang
function _bcDrawOver(){
  for(const T of bcToasts) if(T.st){ if(T.lt===tick) _bcToastDraw(T.x,T.y,_bcR(T.f),T.ph,T.rot); } else { const k=T.t/BC_FALL_T, r=_bcR(T.f), e=_bcFallE(k), x=T.x+Math.sin(T.t*0.03+T.sd)*r*0.9*(1-k), y=T.y-(1-e)*(T.y+H*0.62), g=ctx.createRadialGradient(x,y,0,x,y,r*2.2);   // lát bánh rơi đung đưa như chiếc lá
    ctx.save(); ctx.globalCompositeOperation='lighter'; g.addColorStop(0,'rgba(255,240,190,0.55)'); g.addColorStop(1,'rgba(255,240,190,0)'); ctx.fillStyle=g; ctx.fillRect(x-r*2.2,y-r*2.2,r*4.4,r*4.4); ctx.restore();
    _bcToastDraw(x,y,r,T.ph,T.rot+Math.sin(T.t*0.025+T.sd)*0.4); }
  for(const p of bcFx){ const u=p.t/p.T;
    if(p.k==='pop'){ ctx.save(); ctx.strokeStyle=`rgba(255,224,130,${1-u})`; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(p.x,p.y,6+u*30,0,Math.PI*2); ctx.stroke(); ctx.restore(); }
    else if(p.k==='crumbs'){ ctx.save(); for(let i=0;i<12;i++){ const a=_bcH(p.s,i)*Math.PI*2, d=(8+22*_bcH(i,p.s))*Math.min(1,u*2), x=p.x+Math.cos(a)*d, y=p.y+Math.sin(a)*d+u*u*14;
        ctx.globalAlpha=1-u; ctx.fillStyle=i%3?'#e9c88f':'#a8611f'; ctx.fillRect(x-1.5,y-1.5,3,3); } ctx.restore(); }
    else if(p.k==='smoke'){ const x=p.x+p.vx*p.t+Math.sin(p.t*0.09+p.sd)*2, y=p.y+p.vy*p.t, R0=p.r*(1+1.7*u), a=0.85*Math.min(1,p.t/4)*(1-u*u), g=ctx.createRadialGradient(x,y,0,x,y,R0);   // khói máy hỏng: xám đậm bốc lên, loang rồi tan
      g.addColorStop(0,`rgba(62,60,66,${a})`); g.addColorStop(0.65,`rgba(88,86,92,${a*0.55})`); g.addColorStop(1,'rgba(110,108,114,0)'); ctx.save(); ctx.fillStyle=g; ctx.fillRect(x-R0,y-R0,2*R0,2*R0); ctx.restore(); }
    else if(p.k==='sparks'){ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round'; for(let i=0;i<6;i++){ const a=_bcH(p.s,i+20)*Math.PI*2, d=(3+16*_bcH(i,p.s))*Math.sqrt(u), x=p.x+Math.cos(a)*d, y=p.y+Math.sin(a)*d+u*u*10;
        ctx.strokeStyle=`rgba(255,214,130,${1-u})`; ctx.lineWidth=1.3; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+Math.cos(a)*3,y+Math.sin(a)*3); ctx.stroke(); } ctx.restore(); }
    else if(p.k==='bang') _bcBangDraw(p); }
  if(bcPx){ const f=bcPx.f, B=f._bc; if(B.rift && B.t<BC_BANG_AT) _bcRiftOver(f,B); if(B.t<BC_BANG_AT) _bcSpinDraw(f,B); }
  if(bcStarT!=null && bcBangT==null) _bcStarDraw(tick-bcStarT);
  _bcWhiteDraw();
}
// 🌟 vì sao Big Bang (theo GIF anh gửi): nền đen, 1 chấm sáng trắng-xanh + vệt loé ngang rất dài (anamorphic flare) + tia toả hình sao + bụi sao, lớn dần
function _bcStarDraw(s){ const C=ctx.canvas, Wc=C.width, Hc=C.height, U=Math.min(Wc,Hc), k=Math.min(1,s/BC_STAR_T), g=0.12+0.88*Math.pow(k,1.7), cx=Wc/2, cy=Hc*0.46, pu=1+0.08*Math.sin(s*0.35);
  ctx.save(); ctx.setTransform(1,0,0,1,0,0);
  ctx.globalAlpha=Math.min(1,s/10); ctx.fillStyle='#000'; ctx.fillRect(0,0,Wc,Hc); ctx.globalAlpha=1;
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<160;i++){ const a=_bcH(i,501)*Math.PI*2, d0=U*(0.05+0.7*_bcH(i,502)), d=d0*(1+0.25*k), x=cx+Math.cos(a)*d*1.6, y=cy+Math.sin(a)*d, al=Math.min(1,Math.max(0,k*1.6-_bcH(i,503)))*(0.4+0.6*_bcH(i,504))*(0.7+0.3*Math.sin(s*0.2+i)), sz=(0.6+1.6*_bcH(i,505))*U/700;   // bụi sao hiện dần quanh vì sao
    ctx.fillStyle=`rgba(${_bcH(i,506)>0.5?'170,220,255':'230,245,255'},${al})`; ctx.fillRect(x-sz,y-sz,sz*2,sz*2); }
  let gr=ctx.createRadialGradient(cx,cy,0,cx,cy,U*(0.1+0.45*g)); gr.addColorStop(0,`rgba(80,170,255,${0.55*g})`); gr.addColorStop(0.4,`rgba(30,110,230,${0.25*g})`); gr.addColorStop(1,'rgba(10,40,120,0)');   // quầng xanh
  ctx.fillStyle=gr; ctx.fillRect(0,0,Wc,Hc);
  for(let i=0;i<18;i++){ const a=_bcH(i,511)*Math.PI*2+s*0.004*(i%2?1:-1), len=U*(0.08+0.42*g)*(0.45+0.75*_bcH(i,512))*pu, wd=0.012+0.022*_bcH(i,513), al=(0.35+0.4*_bcH(i,514))*(0.75+0.25*Math.sin(s*0.3+i*1.7));   // tia toả hình sao
    const rg=ctx.createLinearGradient(cx,cy,cx+Math.cos(a)*len,cy+Math.sin(a)*len); rg.addColorStop(0,`rgba(200,235,255,${al})`); rg.addColorStop(1,'rgba(120,190,255,0)'); ctx.fillStyle=rg;
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+Math.cos(a-wd)*len,cy+Math.sin(a-wd)*len); ctx.lineTo(cx+Math.cos(a+wd)*len,cy+Math.sin(a+wd)*len); ctx.closePath(); ctx.fill(); }
  for(const [hw,hh,c,al] of [[Wc*(0.7+0.9*g),U*(0.012+0.02*g),'90,180,255',0.35],[Wc*(0.5+0.7*g),U*(0.003+0.006*g),'220,245,255',0.95]]){ const lg=ctx.createLinearGradient(cx-hw/2,0,cx+hw/2,0);   // vệt loé NGANG dài
    lg.addColorStop(0,`rgba(${c},0)`); lg.addColorStop(0.42,`rgba(${c},${al*0.6})`); lg.addColorStop(0.5,`rgba(${c},${al})`); lg.addColorStop(0.58,`rgba(${c},${al*0.6})`); lg.addColorStop(1,`rgba(${c},0)`);
    ctx.fillStyle=lg; ctx.beginPath(); ctx.ellipse(cx,cy,hw/2,hh/2*pu,0,0,Math.PI*2); ctx.fill(); }
  const cr=U*(0.012+0.06*g)*pu; gr=ctx.createRadialGradient(cx,cy,0,cx,cy,cr*3); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(0.3,'rgba(235,248,255,0.95)'); gr.addColorStop(0.6,'rgba(140,210,255,0.4)'); gr.addColorStop(1,'rgba(80,170,255,0)');   // lõi trắng
  ctx.fillStyle=gr; ctx.fillRect(cx-cr*3,cy-cr*3,cr*6,cr*6);
  ctx.restore(); }
// ☀️ sau Big Bang: mọi thứ loé trắng tinh — không sàn, không viền, không chữ — chỉ còn Bread Cat dạng ổ bánh mì lơ lửng giữa nền trắng,
//    thanh máu hiện ∞ (anh dặn 2/11)
function _bcWhiteDraw(){ if(bcBangT==null) return; const v=tick-bcBangT, wk=1;
  if(v<BC_FLASH_T){ const C=ctx.canvas, U=Math.max(C.width,C.height), e=1-Math.pow(1-v/BC_FLASH_T,2.2), r=U*(0.06+1.05*e), cx=C.width/2, cy=C.height*0.46;   // 💥 vì sao bùng ra trắng xoá
    ctx.save(); ctx.setTransform(1,0,0,1,0,0); const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(0.7,'rgba(255,255,255,1)'); g.addColorStop(0.86,'rgba(170,225,255,0.85)'); g.addColorStop(1,'rgba(120,200,255,0)');
    ctx.fillStyle=g; ctx.fillRect(0,0,C.width,C.height); ctx.restore(); return; }   // trắng xoá NGAY (anh dặn 3/11: nổ là xung quanh trắng xoá) — chậm thì sân nguyên vẹn hiện lại
  if(wk>0.5){ for(const id of ['bottomCtaMsg','mechInfoWrap']){ const el=document.getElementById(id); if(el && el.style.display!=='none') el.style.display='none'; }   // 2 ô này trận sau tự bật lại lúc vào trận
    for(const id of ['duoCtaMsg','ffa3CtaMsg']){ const el=document.getElementById(id); if(el && el.innerHTML) el.innerHTML=''; } }   // 2vs2 / LOS: chỉ xoá chữ, không ẩn ô (trận sau tự ghi lại)   // trắng HẾT: ẩn cả chữ HTML nổi ngoài khung (Like & Subscribe, info) — trận sau tự hiện lại
  ctx.save(); ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=wk; ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height); ctx.restore();   // phủ CẢ khung hình (cả tiêu đề, chữ dưới)
  const fz=fighters.find(q=>q.type==='breadcat' && q._bc && q._bc.fused && !q.dead), im=BC_FR[2];
  if(fz && im.complete && im.naturalWidth){ const L=fz._lastSprite, h=((L&&L.dh)||fz.size*1.6)*1.15, w=h*im.naturalWidth/im.naturalHeight, ap=Math.min(1,Math.max(0,(v-BC_FLASH_T-12)/30));
    const P=240, p=(v%P)/P, tri=p<0.5?p*4-1:3-p*4, goR=p<0.5, st=Math.sin(v*0.26);   // đi qua đi lại giữa nền trắng (anh dặn 3/11): bước nhún nhẹ, quay mặt theo hướng đi
    const bx=W/2+tri*W*0.3, by=H/2-Math.abs(st)*fz.size*0.08, rot=st*0.04;   // đi giữa sân, máy quay không zoom vào (cảm giác trống trải)
    // nền TRẮNG TINH: không quầng sáng nào quanh mèo
    ctx.save(); ctx.translate(bx,by); ctx.rotate(rot); if(goR) ctx.scale(-1,1); ctx.globalAlpha=ap;
      ctx.drawImage(im,-w/2,-h/2,w,h); ctx.restore();   // ảnh ổ bánh mì quay mặt TRÁI → đi sang phải thì lật
    const bw=Math.max(80,w*0.9), bh=11, bxl=bx-bw/2, byt=by-h*0.62-bh;   // ♾️ thanh máu = VÔ HẠN
    ctx.globalAlpha=ap; ctx.fillStyle='rgba(40,30,20,0.85)'; ctx.beginPath(); ctx.roundRect(bxl-2,byt-2,bw+4,bh+4,6); ctx.fill();
    const hg=ctx.createLinearGradient(bxl,0,bxl+bw,0); hg.addColorStop(0,'#ffd54f'); hg.addColorStop(0.5,'#fff3c4'); hg.addColorStop(1,'#ffb300'); ctx.fillStyle=hg; ctx.beginPath(); ctx.roundRect(bxl,byt,bw,bh,4); ctx.fill();
    ctx.font='bold 20px Arial,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineWidth=3.5; ctx.strokeStyle='#3e2723'; ctx.strokeText('∞',bx,byt+bh/2+1); ctx.fillStyle='#ffffff'; ctx.fillText('∞',bx,byt+bh/2+1); }
  ctx.restore(); }
// 🌀 mèo + bánh xoay NGANG như con quay (quanh trục đứng — giống GIF anh gửi 2/11: con mèo cõng bánh mì được thả ra trong phòng):
//   chậm: thấy rõ mặt trước/lưng lật qua lại · nhanh dần: nhoè thành 1 ĐĨA LÔNG ngang · đèn cả sân chớp tắt liên hồi (_bcStrobe)
//   · giữa tâm loé CỘT SÁNG dọc + chấm loé ống kính · 2 vòng sáng elip ở 2 bên con quay · mưa tia lửa rơi · cuối cùng ánh XANH hắt lên → co lại → Big Bang
const _bcOm=t=>0.045+0.95*Math.pow(t/BC_SPIN_T,2), _bcTh=t=>0.045*t+0.95*t*t*t/(3*BC_SPIN_T*BC_SPIN_T);   // tốc quay (rad/tick) · góc quay — chậm rãi lúc đầu, tăng theo bình phương
// 📈 ĐỘ KHỦNG BỐ tăng dần 0→1 trong đúng 4s (anh dặn: bắt đầu từ xoay tròn đơn giản, càng lúc càng khủng bố tới giây thứ 4)
//   ~0–1s chỉ xoay · 1–2s vòng sáng mờ hiện ra · 2–3s cột sáng + tia lửa + đèn bắt đầu chớp lác đác · 3–4s đèn chớp dồn dập, sân tối sầm, rung mạnh, hắt xanh
const _bcI=t=>Math.pow(Math.min(1,t/BC_SPIN_T),1.7), _bcStage=(t,a,b)=>Math.min(1,Math.max(0,(_bcI(t)-a)/(b-a)));
// 🧊 XOAY 3D THẬT quanh TRỤC NGANG (trục X) như GÀ QUAY XIÊN QUE (anh chốt 2/11): lưng lật lên trước, 90° thấy nóc bánh mì, 180° lộn ngược, 270° thấy bụng/chân.
//   Ảnh BC_BUTTER được "thổi phồng" thành khối 3D (tools/x/inflate3d.html: viền ảnh → vòm phồng, mặt sau = ảnh lật) rồi chụp sẵn 48 góc của 1 vòng
//   → assets/img/breadcat/BC_SPIN.png (lưới 8 cột × 6 hàng, ô 256px, bề ngang con mèo trong ô = BC_SPIN_OBJW px). Đổi ảnh thì chạy lại tool đó.
//   (đã thử: lật thẻ phẳng → 90° thành vạch mỏng; xếp lớp dày → lộ sọc/bóng đen dày; quấn hình trụ → hình nơ. Đều bỏ.)
const BC_SPIN=(()=>{ const im=new Image(); im.src='assets/img/breadcat/BC_SPIN.png'; return im; })(), BC_SPIN_N=48, BC_SPIN_FW=256, BC_SPIN_COLS=8, BC_SPIN_OBJW=206.45;
function _bcSil(im){ if(im._bcSil) return im._bcSil; const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext('2d');
  x.drawImage(im,0,0); x.globalCompositeOperation='source-in'; x.fillStyle='#000'; x.fillRect(0,0,c.width,c.height); return im._bcSil=c; }
function _bcCyl(im,x,y,w,h,th,a,dim){
  if(BC_SPIN.complete && BC_SPIN.naturalWidth){ const TP=Math.PI*2, k=((Math.round(((th%TP)+TP)%TP/TP*BC_SPIN_N))%BC_SPIN_N), S=w*BC_SPIN_FW/BC_SPIN_OBJW;
    ctx.save(); ctx.globalAlpha=a; if(dim) ctx.filter='brightness(0.5)';
    ctx.drawImage(BC_SPIN,(k%BC_SPIN_COLS)*BC_SPIN_FW,Math.floor(k/BC_SPIN_COLS)*BC_SPIN_FW,BC_SPIN_FW,BC_SPIN_FW,x-S/2,y-S/2,S,S); ctx.restore(); return; }
  const c=Math.cos(th), sy=(c<0?-1:1)*Math.max(Math.abs(c),0.04);   // dự phòng khi chưa tải xong ảnh: lật phẳng
  ctx.save(); ctx.translate(x,y); ctx.scale(1,sy); ctx.globalAlpha=a; ctx.drawImage(im,-w/2,-h/2,w,h); ctx.restore(); }
function _bcStrobe(t){ const p=_bcStage(t,0.3,0.95); if(p<=0) return 0; if(t>BC_SPIN_T-18) return 1; const per=Math.max(3,Math.round(9-6*p)); return _bcH(Math.floor(t/per),77)<0.15+0.5*p ? 1 : 0; }   // 1 = đèn tắt: lác đác → dồn dập
function _bcSpinDraw(f,B){ const t=B.t, k=Math.min(1,t/BC_SPIN_T), x=f.x, y=f.y-_bcLift(f), im=BC_FR[1]; if(!im.complete || !im.naturalWidth) return;
  const L=f._lastSprite, h=(L&&L.dh)||f.size*1.6, w=h*im.naturalWidth/im.naturalHeight;
  const sing=t>BC_SPIN_T+BC_RIFT_T ? Math.min(1,(t-BC_SPIN_T-BC_RIFT_T)/BC_SING_T) : 0, sc=1-sing*sing, th=_bcTh(t), om=_bcOm(t), smear=Math.min(1,Math.max(0,(om-0.35)/0.6));
  const dark=_bcStrobe(t), lit=!dark, blue=_bcStage(t,0.75,1), I=_bcI(t), sRing=_bcStage(t,0.08,0.4), sPil=_bcStage(t,0.22,0.6), sSpk=_bcStage(t,0.3,0.8);
  if(dark && t<BC_SPIN_T){ ctx.save(); ctx.globalAlpha=0.3+0.35*I; ctx.fillStyle='#000'; ctx.fillRect(-W,-H,W*3,H*3); ctx.restore(); }   // đèn cả sân tắt phụt (không tắt con quay)
  // vòng sáng elip của con quay: chỉ sáng 2 đầu trái/phải như vệt ánh sáng quét vòng
  const rx=w*(0.62+0.25*smear+0.35*I)*sc, ry=h*(0.3+0.12*I)*sc;
  if(sRing>0){ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
    for(const side of [0,Math.PI]) for(const [lw,c,al] of [[7,'140,200,255',0.18],[2.4,'220,240,255',0.85]]){
      ctx.strokeStyle=`rgba(${c},${al*sRing*(lit?1:0.45)})`; ctx.lineWidth=lw*(0.6+0.8*I); ctx.beginPath(); ctx.ellipse(x,y+h*0.1,rx,ry,0,side-0.75,side+0.75); ctx.stroke(); }
    ctx.restore(); }
  // con quay: lật ngang theo cos(góc) — nhanh thì vẽ nhiều bóng mờ chồng nhau thành đĩa
  const G=1+Math.round(smear*2), dim=dark && t<BC_SPIN_T;   // con quay 3D: nhanh thì thêm vài bóng mờ lùi góc → nhoè theo vòng quay
  ctx.save(); if(f._lastFoeFaceLeft===false){ ctx.translate(2*x,0); ctx.scale(-1,1); }
  for(let i=G-1;i>=0;i--) _bcCyl(im,x,y,w*sc,h*sc,th-i*om*0.45,i?0.55/G:1,dim);
  ctx.restore();
  if(smear>0){ ctx.save(); const g=ctx.createRadialGradient(x,y,0,x,y,1); g.addColorStop(0,`rgba(225,205,175,${0.3*smear})`); g.addColorStop(0.7,`rgba(200,175,140,${0.18*smear})`); g.addColorStop(1,'rgba(200,175,140,0)');   // đĩa lông nhoè
    ctx.translate(x,y); ctx.scale(w*0.62*sc,h*0.42*sc); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,1,0,Math.PI*2); ctx.fill(); ctx.restore(); }
  { const hn=B.hits||0, py=y-h*0.75*sc-10; for(let i=0;i<BC_BREAK_HITS;i++){ const px=x+(i-1)*12; ctx.save(); ctx.beginPath(); ctx.arc(px,py,4,0,Math.PI*2);   // 3 chấm: đỏ = đã dính đòn
      ctx.fillStyle=i<hn?'#ff5252':'rgba(255,255,255,0.25)'; ctx.fill(); ctx.lineWidth=1.2; ctx.strokeStyle='rgba(0,0,0,0.6)'; ctx.stroke(); ctx.restore(); } }
  ctx.save(); ctx.globalCompositeOperation='lighter';
  // cột sáng dọc giữa tâm + chấm loé ống kính (loé mạnh khi đèn tắt)
  if(sPil>0){ const on=sPil*(lit?0.75:1), pw=w*(0.03+0.06*I)*(1+0.5*Math.sin(t*0.9)), top=y-h*0.62, bot=y+h*0.55;
    for(const [ww,c,al] of [[pw*3.2,'255,170,60',0.25],[pw*1.4,'255,215,140',0.7],[pw*0.5,'255,255,245',1]]){ const gr=ctx.createLinearGradient(0,top,0,bot); gr.addColorStop(0,`rgba(${c},0)`); gr.addColorStop(0.15,`rgba(${c},${al*on})`); gr.addColorStop(0.85,`rgba(${c},${al*on})`); gr.addColorStop(1,`rgba(${c},0)`);
      ctx.fillStyle=gr; ctx.fillRect(x-ww/2,top,ww,bot-top); }
    const fy=y-h*0.42, fr=f.size*(0.35+0.25*Math.sin(t*1.7))*on, fg=ctx.createRadialGradient(x,fy,0,x,fy,fr*3); fg.addColorStop(0,'rgba(255,255,255,1)'); fg.addColorStop(0.2,'rgba(255,250,230,0.6)'); fg.addColorStop(1,'rgba(255,230,180,0)');
    ctx.fillStyle=fg; ctx.fillRect(x-fr*3,fy-fr*3,fr*6,fr*6); ctx.fillStyle=`rgba(255,255,255,${0.8*on})`; ctx.fillRect(x-fr*4,fy-0.8,fr*8,1.6); ctx.fillRect(x-0.8,fy-fr*2.2,1.6,fr*4.4); }   // sao loé 4 cánh
  // mưa tia lửa rơi quanh con quay
  if(sSpk>0) for(let i=0,nS=Math.round(8+42*sSpk);i<nS;i++){ const ph=((t*0.018*(0.7+_bcH(i,51)*0.6))+_bcH(i,52))%1, sx2=x+(_bcH(i,53)-0.5)*rx*2.2, sy2=y-h*0.5+ph*h*1.6, al=(1-ph)*(lit?1:0.5)*sSpk;
    ctx.strokeStyle=i%3?`rgba(255,220,160,${al})`:`rgba(190,225,255,${al})`; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(sx2,sy2); ctx.lineTo(sx2,sy2+4+6*_bcH(i,54)); ctx.stroke(); }
  // ánh xanh hắt lên trước khi co lại
  if(blue>0){ const R=f.size*(2+3*blue), g2=ctx.createRadialGradient(x,y,0,x,y,R); g2.addColorStop(0,`rgba(120,200,255,${0.6*blue})`); g2.addColorStop(0.5,`rgba(60,140,255,${0.25*blue})`); g2.addColorStop(1,'rgba(40,110,255,0)');
    ctx.fillStyle=g2; ctx.fillRect(x-R,y-R,2*R,2*R); }
  if(sing>0){ const r2=f.size*(0.6+2.4*sing), g3=ctx.createRadialGradient(x,y,0,x,y,r2); g3.addColorStop(0,'rgba(255,255,255,1)'); g3.addColorStop(0.3,`rgba(200,230,255,${0.8*sing})`); g3.addColorStop(1,'rgba(120,180,255,0)');
    ctx.fillStyle=g3; ctx.fillRect(x-r2,y-r2,2*r2,2*r2); }
  ctx.restore();
}
// 💥 BIG BANG (~0.8s nhìn thấy trước khi màn trắng phủ kín): co về 1 điểm đen → bung lõi sáng trắng-xanh → 3 vòng sóng tách màu RGB
//    · tia sáng xoay toả · tinh vân nhiều màu văng ra · sao bắn thành vệt · tia lửa · rồi trắng xoá (_bcWhiteDraw)
function _bcBangDraw(p){ const t=p.t, u=t/p.T, x=p.x, y=p.y;
  ctx.save();
  if(t<6){ const k=t/6; ctx.globalAlpha=0.7*k; ctx.fillStyle='#000'; ctx.fillRect(-W,-H,W*3,H*3); ctx.globalAlpha=1;   // nín thở: tối sập, ánh sáng bị hút về 1 điểm
    ctx.globalCompositeOperation='lighter'; for(let i=0;i<24;i++){ const a=_bcH(i,61)*Math.PI*2, d=W*0.5*(1-k)*(0.5+_bcH(i,62)); ctx.strokeStyle=`rgba(200,230,255,${0.7*k})`; ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.moveTo(x+Math.cos(a)*d,y+Math.sin(a)*d); ctx.lineTo(x+Math.cos(a)*d*0.6,y+Math.sin(a)*d*0.6); ctx.stroke(); }
    ctx.restore(); return; }
  const v=(t-6)/40, ve=1-Math.pow(1-Math.min(1,v),3);
  ctx.globalCompositeOperation='lighter';
  { const R=W*(0.05+0.9*ve), g=ctx.createRadialGradient(x,y,0,x,y,R); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(0.25,'rgba(220,240,255,0.9)'); g.addColorStop(0.55,'rgba(150,190,255,0.35)'); g.addColorStop(1,'rgba(120,150,255,0)');   // lõi sáng nở
    ctx.fillStyle=g; ctx.fillRect(x-R,y-R,2*R,2*R); }
  for(let i=0;i<18;i++){ const a=_bcH(i,71)*Math.PI*2+t*0.012*(i%2?1:-1), len=W*(0.6+0.8*_bcH(i,72))*ve, wd=0.02+0.04*_bcH(i,73), al=0.35*(1-Math.min(1,v*0.8));   // tia sáng (god rays) xoay toả
    const gr=ctx.createLinearGradient(x,y,x+Math.cos(a)*len,y+Math.sin(a)*len); gr.addColorStop(0,`rgba(255,250,230,${al})`); gr.addColorStop(1,'rgba(255,250,230,0)'); ctx.fillStyle=gr;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+Math.cos(a-wd)*len,y+Math.sin(a-wd)*len); ctx.lineTo(x+Math.cos(a+wd)*len,y+Math.sin(a+wd)*len); ctx.closePath(); ctx.fill(); }
  for(const [c,off] of [['255,80,80',-3],['80,255,120',0],['90,140,255',3]]){ const rr=W*1.4*ve; ctx.strokeStyle=`rgba(${c},${0.8*(1-Math.min(1,v))})`; ctx.lineWidth=10*(1-Math.min(1,v))+1.5;   // sóng xung kích tách màu RGB
    ctx.beginPath(); ctx.arc(x+off,y,Math.max(1,rr+off*2),0,Math.PI*2); ctx.stroke(); }
  for(let i=0;i<40;i++){ const a=_bcH(i,81)*Math.PI*2, d=W*0.9*ve*(0.3+0.7*_bcH(i,82)), al=(1-Math.min(1,v))*(0.6+0.4*_bcH(i,83));   // tia lửa
    ctx.fillStyle=i%3?`rgba(255,230,170,${al})`:`rgba(170,210,255,${al})`; ctx.fillRect(x+Math.cos(a)*d-1.5,y+Math.sin(a)*d-1.5,3,3); }
  ctx.globalCompositeOperation='lighter';
  const COL=['255,120,190','120,170,255','255,200,110','170,120,255','120,255,220'];
  for(let i=0;i<14;i++){ const a=_bcH(i,31)*Math.PI*2, d=W*(0.15+0.6*_bcH(i,32))*Math.min(1,u*2.2), R=W*(0.08+0.12*_bcH(i,33))*(0.4+u), al=0.32*(1-u)*Math.min(1,t/8);   // tinh vân mới văng ra
    const cx=x+Math.cos(a)*d, cy=y+Math.sin(a)*d, g=ctx.createRadialGradient(cx,cy,0,cx,cy,R); g.addColorStop(0,`rgba(${COL[i%5]},${al})`); g.addColorStop(1,`rgba(${COL[i%5]},0)`); ctx.fillStyle=g; ctx.fillRect(cx-R,cy-R,2*R,2*R); }
  for(let i=0;i<120;i++){ const a=_bcH(i,41)*Math.PI*2, sp=0.4+_bcH(i,42), d=W*1.1*sp*(1-Math.pow(1-Math.min(1,u*1.4),3)), d0=Math.max(0,d-W*0.06*(1-u)), al=(1-u)*(0.4+0.6*_bcH(i,43));   // sao bắn ra thành vệt
    ctx.strokeStyle=i%4?`rgba(255,250,235,${al})`:`rgba(${COL[i%5]},${al})`; ctx.lineWidth=1+_bcH(i,44)*1.6; ctx.beginPath(); ctx.moveTo(x+Math.cos(a)*d0,y+Math.sin(a)*d0); ctx.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d); ctx.stroke(); }
  for(let j=0;j<3;j++){ const v=Math.max(0,u*1.6-j*0.12); if(v<=0||v>=1) continue; const rr=W*1.6*(1-Math.pow(1-v,2.2)); ctx.strokeStyle=`rgba(${j?COL[j]:'255,255,255'},${(1-v)*0.9})`; ctx.lineWidth=(14-j*4)*(1-v)+1;
    ctx.beginPath(); ctx.arc(x,y,rr,0,Math.PI*2); ctx.stroke(); }   // sóng xung kích
  ctx.restore(); }
function _mmIsBusy(f){ const M=f._mm; return !!M && (M.charge>0 || M.tf>0 || M.hold); }
function _mmCanLaunch(u){ return !_bmChan(u) && !(u._snHeld || u._mk || u.type==='loooongcat' || u.type==='evillarry' || u.type==='chonkydog' || (u.type==='berserkcat' && u.hp<u.maxHp*0.3)
  || u._tfSwallowed || (u._dawaeExecT||0)>0 || u._njGen || u._mmHeld || u._acHeld); }   // mấy con miễn đẩy lùi / đang bị skill khác cầm
function _mmTick(f){
  const M=f._mm||(f._mm={walk:0,charge:0,n:0,ssj:false,tf:0,cd:0,hold:false});
  if(M.cd>0) M.cd--; if((f._mmPushCD||0)>0) f._mmPushCD--;
  if(f._isHardCC()) return;   // choáng: ngưng gồng/đếm
  if(M.tf>0){ M.tf--; f.vx=f.vy=0; if(M.tf%5===0) addShake(2+3*(1-M.tf/MM_SSJ_T),4);
    if(M.tf%3===0) mmFx.push({k:'rock',x:f.x+(Math.random()-0.5)*f.size*2.4,y:f.y+f.size*(0.6+Math.random()*0.4),vx:0,vy:-1.5-Math.random()*2.5,r:1.5+Math.random()*3,rot:Math.random()*6,t:0,T:40,up:true});
    if(M.tf===0){ M.ssj=true; playSample('marmot_ssj',1.0); addShake(16,24); spawnParticles(f.x,f.y,'#ffd600',30,false,true); mmFx.push({k:'flash',t:0,T:16}); mmFx.push({k:'ring',x:f.x,y:f.y,R:f.size*6,t:0,T:24,c:'255,214,0'});
      floatTexts.push({x:f.x,y:f.y-f.size-30,text:'SUPER SAIYAN',color:'#ffd600',life:70,huge:true}); }
    return; }
  if(M.charge>0){ M.charge--; f.vx=f.vy=0; if(M.charge%4===0) mmFx.push({k:'rock',x:f.x+(Math.random()-0.5)*f.size*2,y:f.y+f.size*(0.7+Math.random()*0.3),vx:0,vy:-1-Math.random()*1.5,r:1+Math.random()*2.2,rot:Math.random()*6,t:0,T:30,up:true}); return; }
  if(M.ssj || M.hold) return;
  if(Math.hypot(f.vx,f.vy)>0.3) M.walk++;
  if(M.walk>=MM_WALK_T){ M.walk=0; M.n++;
    if(M.n>=3){ M.tf=MM_SSJ_T; playSample('marmot_scream_ssj',1.0); floatTexts.push({x:f.x,y:f.y-f.size-26,text:'AAAAAAAAAAH!!',color:'#fff176',life:150,huge:true}); }   // 😱 lần 3: hét dài → biến hình
    else { M.charge=MM_CHARGE_T; playSample('marmot_scream',0.9); floatTexts.push({x:f.x,y:f.y-f.size-22,text:'AAAH!',color:'#ffffff',life:60,big:true}); } }
}
// đòn đánh: chạm là xô (dạng thường) / khựng + bắn vào tường (Super Saiyan)
function _mmAttack(f,e,touching){
  const M=f._mm; if(!M || !touching || M.charge>0 || M.tf>0 || M.hold) return;
  if(M.ssj){ if(M.cd>0 || mmFly.some(q=>q.u===e)) return;
    if(!_mmCanLaunch(e)){ if((f._mmPushCD||0)>0) return; e.takeDamage(MM_WALL_DMG,f); f._mmPushCD=120; addShake(10,14); mmFx.push({k:'ring',x:e.x,y:e.y,R:e.size*3,t:0,T:18,c:'255,214,0'}); return; }   // không bay được → ăn trọn cú đấm tại chỗ
    mmFly.push({f,u:e,st:'hold',t:0,x:e.x,y:e.y,a:Math.atan2(e.y-f.y,e.x-f.x),isF:fighters.includes(e)});
    e._mmHeld=true; M.hold=true; f.vx=f.vy=0; e.vx=0; e.vy=0; f._mmShove=tick;
    playSample('marmot_scream',0.8); addShake(4,6); return; }
  if((f._mmPushCD||0)>0) return;
  const a=Math.atan2(e.y-f.y,e.x-f.x);
  e.takeDamage(MM_PUSH_DMG,f);
  if(!e.dead && (_bmOn(e) || _mmCanLaunch(e))){ e.vx=(e.vx||0)+Math.cos(a)*MM_PUSH_KB; e.vy=(e.vy||0)+Math.sin(a)*MM_PUSH_KB; }
  f._mmPushCD=MM_PUSH_CD; f.actionState='attack'; f.actionTimer=12; f._mmShove=tick;
  spawnParticles((f.x+e.x)/2,(f.y+e.y)/2,'#d7ccc8',6,false,true); addShake(3,5);
}
// tia bắn từ (x,y) theo góc a → điểm TÂM chạm tường đầu tiên (tâm cách tường đúng s) + cạnh tường: 0 trên · 1 phải · 2 dưới · 3 trái
function _mmWallHit(x,y,a,s){ const c=Math.cos(a), sn=Math.sin(a); let best=1e9, side=1;
  if(c>1e-6){ const t=(W-s-x)/c; if(t<best){ best=t; side=1; } }
  if(c<-1e-6){ const t=(s-x)/c; if(t<best){ best=t; side=3; } }
  if(sn>1e-6){ const t=(H-s-y)/sn; if(t<best){ best=t; side=2; } }
  if(sn<-1e-6){ const t=(s-y)/sn; if(t<best){ best=t; side=0; } }
  best=Math.max(0,best); return {x:x+c*best, y:y+sn*best, side}; }
const _mmN=side=>[[0,1],[-1,0],[0,-1],[1,0]][side];   // pháp tuyến hướng VÀO sân
const _mmAlong=(side,x,y)=>(side===0||side===2)?x:y, _mmLen=side=>(side===0||side===2)?W:H;
// điểm trên tường: along = toạ độ dọc tường, dep = độ sâu (+ ra ngoài sân, − vào trong sân)
function _mmWP(side,along,dep){ return side===0?[along,-dep]:side===1?[W+dep,along]:side===2?[along,H+dep]:[-dep,along]; }
function _mmZero(q){ const u=q.u; u.vx=0; u.vy=0; if(!q.isF && u.stun!==undefined) u.stun=Math.max(u.stun||0,2); }
function _mmRelease(q){ if(q.u) q.u._mmHeld=false; if(q.f && q.f._mm) q.f._mm.hold=false; }
function _mmImpact(q){
  const u=q.u, s=u.size||20, h=q.hit, along=_mmAlong(h.side,h.x,h.y), n=_mmN(h.side);
  // 🕳️ lỗ cũ đủ to trùm hết thân → bay xuyên ra ngoài sàn
  if(mmWall.some(b=>b.side===h.side && !b.fresh && along-s*MM_HOLE_OUT>=b.a0 && along+s*MM_HOLE_OUT<=b.a1)){
    q.st='out'; q.t=0; q.sp=MM_FLY_SPD*0.85; addShake(14,20); playSample('cine_impact',1.0,0.8);   // tiếng ầm dài 2.9s → cắt 0.8s, không để vang (anh 17/11)
    floatTexts.push({x:u.x,y:u.y-s-30,text:'OUT OF THE ARENA!',color:'#ffd600',life:80,huge:true}); return; }
  q.st='pin'; q.t=0; q.x=h.x-n[0]*s*0.45; q.y=h.y-n[1]*s*0.45;   // lún nửa người vào tường
  // 🧱 tường nứt: gộp với lỗ cũ chồng lên → lỗ to ra
  const L=_mmLen(h.side), w=s*(0.9+Math.random()*0.9); let a0=Math.max(0,along-w/2), a1=Math.min(L,along+w/2); const open=[];
  for(let j=mmWall.length-1;j>=0;j--){ const b=mmWall[j]; if(b.side===h.side && b.a1>=a0 && b.a0<=a1){ a0=Math.min(a0,b.a0); a1=Math.max(a1,b.a1); open.push(...b.open); mmWall.splice(j,1); } }
  const wx=h.x-n[0]*s, wy=h.y-n[1]*s, ia=Math.atan2(n[1],n[0]), cracks=[];
  for(let k=0;k<7;k++) cracks.push(_scCrack(wx,wy,ia+(k/6-0.5)*2.4+(Math.random()-0.5)*0.3,s*(0.7+Math.random()*0.9),s*0.18).pts);   // nứt toả vào sân
  const b={side:h.side,a0,a1,open,fresh:true,cracks,t:0,seed:Array.from({length:40},()=>Math.random())}; mmWall.push(b); q.hole=b;
  u.takeDamage(MM_WALL_DMG,q.f||null,false,false,'','Blood Batch 1_Sprite');
  playSample('ar_stone_break',1.0); addShake(16,22); spawnParticles(wx,wy,'#9e9e9e',18,false,true);
  for(let k=0;k<10;k++) mmFx.push({k:'rock',x:wx+(Math.random()-0.5)*s,y:wy+(Math.random()-0.5)*s,vx:n[0]*(1+Math.random()*4)+(Math.random()-0.5)*3,vy:n[1]*(1+Math.random()*4)+(Math.random()-0.5)*3,r:1.5+Math.random()*3,rot:Math.random()*6,t:0,T:50});
  _mmCrumble(b);   // 💥 (anh dặn 1/11) VỠ NGAY lúc va chạm: lỗ mở + đá văng + đúng 1 tiếng vỡ, không đợi hết ghim 1s
  if(u._njGen){ _mmRelease(q); q.done=true; }   // 🥷 Ninja tan thành khói lúc đập tường → thả ra
}
// địch rời tường → mảng tường nứt rơi ra sàn thành đống đá vụn, lỗ còn lại mép lởm chởm
function _mmCrumble(b){ if(!b || !b.fresh) return; b.fresh=false; b.open=[[b.a0,b.a1]]; b.t=0;
  const n=_mmN(b.side), u=W/480, N=Math.min(14,Math.round((b.a1-b.a0)/7));
  for(let k=0;k<N;k++){ const al=b.a0+(b.a1-b.a0)*Math.random(), [x,y]=_mmWP(b.side,al,4*u*Math.random()), sp=0.8+Math.random()*2.2;
    mmFx.push({k:'chunk',x,y,vx:n[0]*sp+(Math.random()-0.5)*0.8,vy:n[1]*sp+(Math.random()-0.5)*0.8,r:(2.5+Math.random()*4)*u,rot:Math.random()*6,vr:(Math.random()-0.5)*0.3,c:['#333333','#888888','#555555'][k%3],t:0,T:120,pts:Array.from({length:5},()=>0.6+Math.random()*0.5)}); } }
// mỗi tick (sau va chạm thân): giữ / bay / ghim / văng ra ngoài
function _mmWorldTick(){
  for(let i=mmFly.length-1;i>=0;i--){ const q=mmFly[i], u=q.u; q.t++;
    if(q.done || !u || u.dead || (u.hp!==undefined && u.hp<=0)){ _mmRelease(q); if(q.hole) _mmCrumble(q.hole); mmFly.splice(i,1); continue; }
    if(q.st==='hold'){ u.x=q.x; u.y=q.y; _mmZero(q); const f=q.f; if(f && !f.dead){ f.vx=f.vy=0; }
      if(q.t>=MM_HOLD_T){ if(f && !f.dead) q.a=Math.atan2(u.y-f.y,u.x-f.x);
        q.hit=_mmWallHit(u.x,u.y,q.a,u.size||20); q.st='fly'; q.t=0; if(f && f._mm){ f._mm.hold=false; f._mm.cd=MM_SSJ_CD; }
        playSample('cine_impact',0.9,0.8); addShake(12,16); mmFx.push({k:'ring',x:u.x,y:u.y,R:(u.size||20)*3.5,t:0,T:16,c:'255,236,130'}); }
      continue; }
    if(q.st==='fly'){ const d=Math.hypot(q.hit.x-q.x,q.hit.y-q.y), px=q.x, py=q.y;
      if(d<=MM_FLY_SPD){ q.x=q.hit.x; q.y=q.hit.y; } else { q.x+=Math.cos(q.a)*MM_FLY_SPD; q.y+=Math.sin(q.a)*MM_FLY_SPD; }
      mmFx.push({k:'streak',x0:px,y0:py,x1:q.x,y1:q.y,w:(u.size||20)*0.9,t:0,T:12});
      u.x=q.x; u.y=q.y; _mmZero(q); if(d<=MM_FLY_SPD) _mmImpact(q); continue; }
    if(q.st==='pin'){ const j=q.t<8?2.5:0.5; u.x=q.x+(Math.random()-0.5)*j; u.y=q.y+(Math.random()-0.5)*j; _mmZero(q);
      if(q.t>=MM_PIN_T){ _mmRelease(q); _mmCrumble(q.hole); const n=_mmN(q.hit.side); u.x=q.hit.x; u.y=q.hit.y; u.vx=n[0]*3; u.vy=n[1]*3; mmFly.splice(i,1); }
      continue; }
    if(q.st==='out'){ q.x+=Math.cos(q.a)*q.sp; q.y+=Math.sin(q.a)*q.sp; q.sp*=0.93; u.x=q.x; u.y=q.y; _mmZero(q);
      if(q.t>=MM_OUT_T){ mmFly.splice(i,1); _mmRelease(q); if(q.isF) _susEject(u,q.f); else _forceKill(u,q.f); } }
  }
}
// 🔥 hào quang (DƯỚI meme): gồng = khí trắng, biến hình = trắng→vàng, Super Saiyan = lửa vàng bốc ngược · tường vỡ · đá vụn · vệt bay
// hào quang kiểu Dragon Ball: bóng lửa ôm người, lưỡi lửa nhọn bốc NGƯỢC lên (đỉnh cao, đáy thấp), 2 lớp: vỏ màu + lõi sáng.
// Vẽ chồng màu THƯỜNG (không 'lighter': cộng sáng trên nền sân xanh biến vàng thành trắng nhợt).
function _mmFlame(x,y,w,h,t,col,amp,edge){ ctx.save(); const cy=y+h*0.05, N=12;
  const g=ctx.createRadialGradient(x,cy,0,x,cy,Math.max(w,h)*0.6); g.addColorStop(0,`rgba(${col},${0.35*amp})`); g.addColorStop(1,`rgba(${col},0)`);
  ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(x,cy,w*0.68,h*0.64,0,0,Math.PI*2); ctx.fill();   // quầng mờ
  const tongue=(sc,phase)=>{ const P=[]; for(let i=0;i<=N*2;i++){ const a=Math.PI/2+i/(N*2)*Math.PI*2, ca=Math.cos(a), sa=Math.sin(a), up=Math.max(0,-sa), tip=i%2===1;
      const fl=0.6+0.4*Math.sin(t*0.45+i*2.1+phase), k=tip?1.06+up*0.22*fl:0.84, rise=(0.3+0.7*up)*(sa>0.6?0.4:1);   // mọi lưỡi lửa đều BỐC NGƯỢC lên (hông cũng bốc), đỉnh cao nhất
      P.push([x+ca*w*0.5*k*sc+(tip?Math.sin(t*0.25+i+phase)*w*0.04:0), cy+sa*h*0.5*k*sc-(tip?rise*h*0.3*fl*sc:0)]); }
    ctx.beginPath(); ctx.moveTo(P[0][0],P[0][1]);
    for(let i=1;i<P.length;i++){ const [px,py]=P[i], [qx,qy]=P[i-1], mx=(px+qx)/2, my=(py+qy)/2, tip=i%2===1, d=tip?1:-1;
      ctx.quadraticCurveTo(mx+(px<x?-1:1)*w*0.035*d, my+h*0.03*d, px, py); }   // lưỡi lửa cong mềm, không răng cưa
    ctx.closePath(); };
  const go=ctx.createLinearGradient(0,cy-h*0.75,0,cy+h*0.5); go.addColorStop(0,`rgba(${edge||col},${0.55*amp})`); go.addColorStop(1,`rgba(${col},${0.75*amp})`);
  ctx.fillStyle=go; tongue(1,0); ctx.fill();
  ctx.fillStyle=`rgba(255,252,215,${0.55*amp})`; tongue(0.72,1.7); ctx.fill();   // lõi sáng
  ctx.restore(); }
function _mmDrawUnder(){
  const u=W/480;
  for(const b of mmWall){ b.t++; const D=16*u, sd=b.seed;
    for(const [a0,a1] of b.open){ const P=(al,dp)=>_mmWP(b.side,al,dp); ctx.save(); ctx.beginPath();   /* tường thủng → lộ bầu trời */
      let p=P(a0,-1.5); ctx.moveTo(p[0],p[1]);
      for(let k=0;k<=8;k++){ const al=a0+(a1-a0)*k/8; p=P(al,-1.5+sd[(k+3)%40]*2.5*u); ctx.lineTo(p[0],p[1]); }   // mép trong lởm chởm
      for(let k=0;k<=5;k++){ p=P(a1+(sd[k]-0.5)*7*u,-1.5+(D+1.5)*k/5); ctx.lineTo(p[0],p[1]); }                       // đầu gãy phía a1
      p=P(a0,D); ctx.lineTo(p[0],p[1]);
      for(let k=5;k>=0;k--){ p=P(a0+(sd[k+10]-0.5)*7*u,-1.5+(D+1.5)*k/5); ctx.lineTo(p[0],p[1]); }                    // đầu gãy phía a0
      ctx.closePath(); ctx.clip(); _skyFillClipped(); ctx.restore(); }
    }   // (đã bỏ vết nứt trên sàn/tường theo yêu cầu: nứt nhìn xấu — chỉ còn lỗ thủng + mảnh tường rơi)
  for(let i=mmFx.length-1;i>=0;i--){ const p=mmFx[i]; p.t++;
    if(p.k==='chunk'){ if(p.t>=p.T){ mmFx.splice(i,1); continue; }   // vụn tường chỉ nằm 2s rồi biến mất (mép tường mẻ thì giữ tới hết trận)
      if(p.vx||p.vy){ p.x+=p.vx; p.y+=p.vy; p.vx*=0.88; p.vy*=0.88; p.rot+=p.vr; p.vr*=0.88; if(Math.hypot(p.vx,p.vy)<0.05){ p.vx=p.vy=0; } }   // mảnh tường rơi ra
      ctx.save(); ctx.globalAlpha=Math.min(1,(p.T-p.t)/30); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.fillStyle=p.c; ctx.strokeStyle='rgba(0,0,0,0.5)'; ctx.lineWidth=0.8; ctx.beginPath();
      p.pts.forEach((k,j)=>{ const a=j/5*Math.PI*2; ctx.lineTo(Math.cos(a)*p.r*k,Math.sin(a)*p.r*k*0.8); }); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); continue; }
    if(p.t>=p.T){ mmFx.splice(i,1); continue; }
    if(p.k==='rock'){ p.x+=p.vx; p.y+=p.vy; if(p.up) p.vy*=0.97; else { p.vx*=0.9; p.vy*=0.9; } p.rot+=0.1; const a=1-p.t/p.T;
      ctx.save(); ctx.globalAlpha=a; ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.fillStyle='#8d8079'; ctx.fillRect(-p.r,-p.r*0.7,p.r*2,p.r*1.4); ctx.restore(); }
    else if(p.k==='streak'){ const a=1-p.t/p.T; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
      ctx.strokeStyle=`rgba(255,220,90,${0.45*a})`; ctx.lineWidth=p.w*a; ctx.beginPath(); ctx.moveTo(p.x0,p.y0); ctx.lineTo(p.x1,p.y1); ctx.stroke(); ctx.restore(); } }
  for(const f of fighters){ if(f.type!=='saiyanmarmot' || f.dead || !f._mm) continue; const M=f._mm, L=f._lastSprite, w=(L&&L.dw)||f.size*1.1, h=(L&&L.dh)||f.size*2;
    const A=f._mmAura||(f._mmAura={}), tm=tick/60;
    if(M.ssj) _duoAuraDraw(A,f.x,f.y,w*0.5,h*0.46,'ssj',1,tm);
    else if(M.tf>0){ const k=1-M.tf/MM_SSJ_T; _duoAuraDraw(A,f.x,f.y,w*(0.42+0.08*k),h*(0.4+0.06*k),k<0.5?'ki':'ssj',0.55+0.45*k,tm); }
    else if(M.charge>0) _duoAuraDraw(A,f.x,f.y,w*0.42,h*0.4,'ki',0.6,tm); }
}
// ⚡ TRÊN meme: tia điện quanh người Super Saiyan · quả khí dồn lúc khựng · vòng sóng · loé trắng biến hình
function _mmDrawOver(){
  for(const f of fighters){ if(f.type!=='saiyanmarmot' || f.dead || !f._mm) continue; const M=f._mm, L=f._lastSprite, h=(L&&L.dh)||f.size*2;
    if((M.ssj && tick%14<3) || (M.tf>0 && tick%6<2)){ ctx.save(); ctx.strokeStyle=M.ssj?'rgba(170,230,255,0.95)':'rgba(255,255,255,0.9)'; ctx.lineWidth=1.6; ctx.shadowColor='#80d8ff'; ctx.shadowBlur=6; ctx.beginPath();
      let a=Math.random()*Math.PI*2, r=h*0.42; ctx.moveTo(f.x+Math.cos(a)*r*0.6,f.y+Math.sin(a)*r);
      for(let k=0;k<5;k++){ a+=0.25+Math.random()*0.25; r=h*(0.35+Math.random()*0.2); ctx.lineTo(f.x+Math.cos(a)*r*0.6,f.y+Math.sin(a)*r); } ctx.stroke(); ctx.restore(); } }
  for(const q of mmFly){ if(q.st!=='hold' || !q.f) continue; const f=q.f, u=q.u, k=Math.min(1,q.t/MM_HOLD_T), x=(f.x+u.x)/2, y=(f.y+u.y)/2, R=(f.size*0.35)*(0.4+0.9*k);
    ctx.save(); ctx.globalCompositeOperation='lighter'; const g=ctx.createRadialGradient(x,y,0,x,y,R*2.2); g.addColorStop(0,'rgba(255,255,230,0.95)'); g.addColorStop(0.35,'rgba(255,214,0,0.7)'); g.addColorStop(1,'rgba(255,160,0,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,R*2.2,0,Math.PI*2); ctx.fill(); ctx.restore(); }
  for(let i=mmFx.length-1;i>=0;i--){ const p=mmFx[i]; if(p.k!=='ring' && p.k!=='flash') continue; const u=p.t/p.T;
    if(p.k==='ring'){ ctx.save(); ctx.strokeStyle=`rgba(${p.c},${1-u})`; ctx.lineWidth=6*(1-u)+1; ctx.beginPath(); ctx.arc(p.x,p.y,p.R*(0.2+0.8*u),0,Math.PI*2); ctx.stroke(); ctx.restore(); }
    else { ctx.save(); ctx.globalAlpha=0.6*(1-u); ctx.fillStyle='#fffde7'; ctx.fillRect(-W,-H,W*3,H*3); ctx.restore(); } }
}
// khung đang hiện: há mồm (hét) lúc gồng / biến hình / khựng dồn khí / vừa xô; còn lại đứng thường. Super Saiyan → bộ ảnh tóc vàng (nếu đã có)
function _mmFrame(f){ const M=f._mm||{}; let st=null;   // 🦫 4 khung ảnh mới (user gửi): đứng im · hé mồm · há mồm · hét to ngửa đầu
  if(M.ssj && MM_FR[2].naturalWidth){   // ⚡ Super Saiyan (tóc vàng, ảnh user gửi): đứng · giơ tay đẩy
    return (M.hold || (f._mmShove!=null && tick-f._mmShove<14)) && MM_FR[7].naturalWidth ? 7 : 2; }
  if(M.hold || (f._mmShove!=null && tick-f._mmShove<14)) return MM_FR[6].naturalWidth?6:1;   // ✋ đẩy / húc địch: khung giơ tay
  if(M.charge>0) st=MM_CHARGE_T-M.charge; else if(M.tf>0) st=MM_SSJ_T-M.tf;
  if(st==null) return 0;
  const k=st<4?4:st<8?5:1;   // há dần: hé → mở → HÉT to
  return MM_FR[k].naturalWidth?k:1; }
