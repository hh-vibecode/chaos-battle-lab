// ===================== ♾️ MEWING CAT — KẾT 2: INFINITE VOID (anh 07/12) =====================
// Đầu trận 50/50 (_mewEnd): 'purple' = thanh cũ → Hollow Purple · 'void' = THANH MỚI (đen · trắng xanh) → đủ bộ lần 2: giọng "Ryōiki Tenkai",
// mực đen văng ra BỌC KÍN cả màn (mực = cửa sổ nhìn vào lãnh địa) → lãnh địa vô hạn theo ảnh mẫu anh gửi (hố đen vành sáng trắng xanh pha vàng,
// vệt xoáy, tinh vân xanh, sao trôi, mực trắng văng viền màn) — DỰNG BẰNG CODE, không dùng ảnh anime · Mewing (dáng Gojo) bay lên lơ lửng giữa hố đen ·
// khung KÉO RỘNG ra · mọi meme địch RÃ thành hạt bị hút xoáy vào hố đen (máu tụt về 0 theo) → tan hết là KẾT TRẬN. Lãnh địa ở lại tới hết màn kết.
const IV_T={ink0:150, ink1:750, ring0:600, ring1:900, zoom0:1000, zoom1:2300, dis0:1300, disStep:130, disDur:1000, life:1100};
let ivV=null;
const MEW_VOID_IMG=new Image(); MEW_VOID_IMG.src='assets/img/mewingcat/MEW_VOID_BG.jpg';   // 🖼️ khung lãnh địa anh gửi (07/12: "đưa gì bê nguyên vào") — xoá nhân vật giữa hố + chữ góc; trên / dưới nối bằng 2 dải nền 2 bên của CHÍNH ảnh đó (xoay dọc, mép lượn) cho đủ khổ dọc; phóng ×3
const IV_PLATE={cx:1074, cy:1440, r:210};
const MEW_VOID_DISC=new Image(); MEW_VOID_DISC.src='assets/img/mewingcat/MEW_VOID_RING.webp';   // 🌀 đĩa xoáy quanh lỗ (cung xoáy sạch của chính ảnh, lặp 3 lần) — tâm ảnh = tâm hố, cùng tỉ lệ ×3   // tâm + bán kính lòng hố đen trong ảnh (đo trên ảnh gốc ×3)
function _ivH(i){ const x=Math.sin(i*91.7+17.3)*43758.5453; return x-Math.floor(x); }
function _ivE(x){ x=Math.max(0,Math.min(1,x)); return 1-Math.pow(1-x,3); }
function _ivSS(x){ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); }
function _ivStart(f){
  f._mwGojo=true; if(f._mewMusic){ _stopLoopAudio(f._mewMusic); f._mewMusic=null; }   // 🔇 tắt nhạc mewing, hoá dáng Gojo
  ivV={f, t0:performance.now(), foes:fighters.filter(u=>u.team!==f.team && !u.dead), snap:null, dis:new Map(), snd:new Set(), killed:false};
  ivV.hush=_mwHush(f); battleFreezeTimer=Math.max(battleFreezeTimer,3);   // 🔇 mọi tiếng meme khác dừng · ⏸️ trận đứng hình
  playPrioritySample('mw_iv_braam',1.1,1,2.4); addShake(6,12); }   // (anh 08/12: "không lấy sound có voice, lấy sound effect ngầu") BRAAM điện ảnh thay giọng "Ryōiki Tenkai"
function _ivKillAt(q){ return IV_T.dis0+Math.max(0,q.foes.length-1)*IV_T.disStep+IV_T.disDur+IV_T.life*0.6; }
function _ivTick(){ const q=ivV; if(!q || q.killed) return; const f=q.f, ms=performance.now()-q.t0;
  if(!f || f.dead){ _mwUnhush(q); ivV=null; battleFreezeTimer=0; return; }
  battleFreezeTimer=Math.max(battleFreezeTimer,3);
  if(!q.s1 && ms>=430){ q.s1=true; addShake(6,14); }   // mực bọc kín màn (tiếng: BRAAM đang lên đỉnh — không chồng thêm boom)
  if(!q.s2 && ms>=IV_T.ring0){ q.s2=true; playSample('ep3_shine',0.95); playSample('se_aura',0.5,2.6); }   // hố đen mở · lãnh địa ngân
  q.foes.forEach((u,i)=>{ if(!q.snd.has(u) && ms>=IV_T.dis0+i*IV_T.disStep){ q.snd.add(u); playSample('se_whoosh_fast',0.85); } });   // mỗi meme bắt đầu rã
  if(ms>=_ivKillAt(q)){ q.killed=true; playSample('kn_boom_low',0.9);
    for(const u of q.foes){ if(u.dead) continue; u._mwErased=true; _stopFighterSfx(u); _forceKill(u,f); if(!u.dead){ _dlGiet(u,f); u.hp=0; u.dead=true; u._deathTick=tick; } }
    for(const arr of _hpSummonArrays()) for(const s2 of arr){ if(s2 && !s2.dead && s2.team!==f.team){ _dlGiet(s2,f,true); s2.hp=0; s2.dead=true; } }
    battleFreezeTimer=0; _mwUnhush(q); } }
const _ivTintC=new Map();
function _ivTint(S,col){ const k=S.img.src+'|'+S.sx+'|'+S.sy+'|'+col; let c=_ivTintC.get(k); if(c) return c;
  c=document.createElement('canvas'); const K=160/Math.max(S.dw,S.dh); c.width=Math.max(4,Math.round(S.dw*K)); c.height=Math.max(4,Math.round(S.dh*K)); const g=c.getContext('2d');
  try{ g.drawImage(S.img,S.sx,S.sy,S.sw,S.sh,0,0,c.width,c.height); }catch(e){}
  g.globalCompositeOperation='source-in'; g.fillStyle=col; g.fillRect(0,0,c.width,c.height); if(_ivTintC.size>24) _ivTintC.clear(); _ivTintC.set(k,c); return c; }
function _ivSnap(o){ const S=o._lastSprite; if(!S || !S.img) return null; const cam=window._camLastT || new DOMMatrix();
  let M=S.xf; if(!M){ M=cam.translate(o.x,o.y); if(S.fl||S.flip) M=M.scale(-1,1); }
  return {img:S.img, sx:S.sx, sy:S.sy, sw:S.sw, sh:S.sh, dw:S.dw, dh:S.dh, M:DOMMatrix.fromMatrix(M), hb:o._hbLast?{...o._hbLast}:null, cam:DOMMatrix.fromMatrix(cam)}; }
function _ivZ(cx,cy,z){ return new DOMMatrix().translateSelf(cx,cy).scaleSelf(z,z).translateSelf(-cx,-cy); }
// mực văng: 1 khối tròn chính + gai mực + giọt văng (dùng cho mực ĐEN bọc màn và mực TRẮNG viền màn)
function _ivBlob(x,y,r,sd,drops){   // vệt mực TRÒN kiểu ảnh mẫu: khối tròn + các múi tròn quanh mép + giọt văng
  const arc=(ax,ay,ar)=>{ ctx.moveTo(ax+ar,ay); ctx.arc(ax,ay,ar,0,Math.PI*2); };
  arc(x,y,r); for(let i=0;i<7;i++){ const a=_ivH(sd+i*3.1)*Math.PI*2, d=r*(0.55+0.3*_ivH(sd+i*5.3)); arc(x+Math.cos(a)*d,y+Math.sin(a)*d,r*(0.32+0.28*_ivH(sd+i*7.7))); }
  if(drops) for(let i=0;i<9;i++){ const a=_ivH(sd+i*13.3)*Math.PI*2, d=r*(1.15+0.8*_ivH(sd+i*5.9)), rr=r*(0.04+0.1*_ivH(sd+i*2.2)); arc(x+Math.cos(a)*d,y+Math.sin(a)*d,rr); } }
// 🎨 TẤM NỀN DỰNG 1 LẦN lúc mở chiêu (anh 07/12 chê bản vẽ phẳng "xấu ế" so với ảnh mẫu) — chất liệu nằm ở đây, mỗi khung chỉ xoay / dời các tấm:
//   · VÀNH hố đen = ~2600 sợi sáng cong (trắng xanh, ánh vàng mép dưới trái, sáng dồn 2 "cánh" trái + phải trên) + bản làm mờ cộng đè → toả sáng mềm
//   · CÁNH KHÓI xoáy ra xa (nét to, rất mờ, làm mờ mạnh) · TINH VÂN khói xanh dồn 2 bên + sao · MỰC TRẮNG văng 4 góc: khối loang + giọt li ti + đốm mực đen lấm tấm
//   Toàn bộ băm theo số (không Math.random → không xáo seed trận).
function _ivBlur(cv,px){ const b=document.createElement('canvas'); b.width=cv.width; b.height=cv.height; const g=b.getContext('2d'); g.filter=`blur(${px}px)`; g.drawImage(cv,0,0); return b; }
function _ivMakeTex(Wc,Hc){ let n=0; const H=()=>_ivH((++n)*0.7131+0.37), T={};
  { const S=1024, c=S/2, R0=S*0.25, cv=document.createElement('canvas'); cv.width=cv.height=S; const g=cv.getContext('2d'); g.globalCompositeOperation='lighter'; g.lineCap='round';
    for(let i=0;i<2600;i++){ const q=Math.pow(H(),1.8), r=R0*(1.0+0.95*q), a0=H()*Math.PI*2, len=0.12+1.2*H()*(0.45+q), dr=(H()-0.5)*R0*0.3*(0.3+q), am=a0+len/2;
      const wing=0.25+0.75*Math.max(Math.pow(Math.max(0,Math.cos(am-Math.PI*1.02)),3), Math.pow(Math.max(0,Math.cos(am+0.75)),3), 0.25*Math.pow(Math.max(0,Math.cos(am-0.3)),2));
      const gold=(Math.sin(am)>0.25 && Math.cos(am)<0.35 && r<R0*1.18 && H()<0.7) || H()<0.04, hr=H();
      const col=gold?'255,212,150':(hr<0.55?'228,240,255':(hr<0.85?'165,205,255':'120,160,240')), al=(0.035+0.12*H())*wing*(1-0.55*q)*(r<R0*1.06?1.6:1);
      g.strokeStyle=`rgba(${col},${Math.min(0.5,al)})`; g.lineWidth=(0.7+2.6*H())*(1+1.3*q); g.beginPath();
      for(let j=0;j<=12;j++){ const a=a0+len*j/12, rr=r+dr*j/12+Math.sin(j*0.9+i)*R0*0.008; const x=c+Math.cos(a)*rr, y=c+Math.sin(a)*rr; j?g.lineTo(x,y):g.moveTo(x,y); } g.stroke(); }
    g.strokeStyle='rgba(240,248,255,0.95)'; g.lineWidth=3.2; g.beginPath(); g.arc(c,c,R0*1.005,0,Math.PI*2); g.stroke();   // mép vành sắc
    g.strokeStyle='rgba(255,210,140,0.75)'; g.lineWidth=7; g.beginPath(); g.arc(c,c,R0*1.02,1.7,3.35); g.stroke();       // ánh vàng mép dưới trái
    const b1=_ivBlur(cv,9), b2=_ivBlur(cv,26); g.drawImage(b1,0,0); g.globalAlpha=0.8; g.drawImage(b2,0,0); g.globalAlpha=1;   // toả sáng mềm 2 tầng
    T.disk={cv,R0}; }
  { const S=1024, c=S/2, R0=S*0.25*0.5, cv=document.createElement('canvas'); cv.width=cv.height=S; const g=cv.getContext('2d'); g.globalCompositeOperation='lighter'; g.lineCap='round';
    for(let i=0;i<340;i++){ const q=H(), r=R0*(1.7+2.1*q), a0=H()*Math.PI*2, len=0.5+1.6*H(), dr=R0*(0.25+0.9*H())*(H()<0.5?1:-0.4), am=a0+len/2;
      const wing=0.2+0.8*Math.max(Math.pow(Math.max(0,Math.cos(am-Math.PI)),2), Math.pow(Math.max(0,Math.cos(am+0.6)),2));
      g.strokeStyle=`rgba(${H()<0.7?'190,215,255':'120,165,235'},${(0.03+0.06*H())*wing*(1-0.5*q)})`; g.lineWidth=6+22*H(); g.beginPath();
      for(let j=0;j<=14;j++){ const a=a0+len*j/14, rr=r+dr*j/14; const x=c+Math.cos(a)*rr, y=c+Math.sin(a)*rr; j?g.lineTo(x,y):g.moveTo(x,y); } g.stroke(); }
    T.wing={cv:_ivBlur(cv,14), R0}; }
  { const w=Math.max(160,Math.round(Wc/3)), h=Math.max(160,Math.round(Hc/3)), cv=document.createElement('canvas'); cv.width=w; cv.height=h; const g=cv.getContext('2d');
    const bg=g.createLinearGradient(0,0,w,h); bg.addColorStop(0,'#030916'); bg.addColorStop(0.5,'#01030a'); bg.addColorStop(1,'#04101f'); g.fillStyle=bg; g.fillRect(0,0,w,h);
    const NC=['22,52,140','10,92,132','34,44,118','64,118,196','8,34,78','18,70,120'];
    g.globalCompositeOperation='lighter';
    for(let i=0;i<46;i++){ const side=H()<0.5, x=(side?H()*0.42:0.58+H()*0.42)*w, y=H()*h, r=w*(0.12+0.38*H()), col=NC[Math.floor(H()*NC.length)], al=0.12+0.22*H(), gr=g.createRadialGradient(x,y,0,x,y,r);
      gr.addColorStop(0,`rgba(${col},${al})`); gr.addColorStop(0.6,`rgba(${col},${al*0.35})`); gr.addColorStop(1,`rgba(${col},0)`); g.fillStyle=gr; g.fillRect(x-r,y-r,r*2,r*2); }
    g.lineCap='round'; for(let i=0;i<70;i++){ const x=(H()<0.5?H()*0.45:0.55+H()*0.45)*w, y=H()*h, L=w*(0.1+0.3*H()), a=H()*Math.PI*2;   // sợi khói
      g.strokeStyle=`rgba(${H()<0.5?'140,190,255':'90,150,220'},${0.04+0.06*H()})`; g.lineWidth=2+6*H(); g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+Math.cos(a)*L*0.5+Math.sin(a)*L*0.3,y+Math.sin(a)*L*0.5-Math.cos(a)*L*0.3,x+Math.cos(a)*L,y+Math.sin(a)*L); g.stroke(); }
    const nb=_ivBlur(cv,5); g.globalCompositeOperation='source-over'; g.drawImage(nb,0,0); g.globalCompositeOperation='lighter';
    for(let i=0;i<420;i++){ const x=H()*w, y=H()*h, b=Math.pow(H(),3), r=0.35+1.4*b; g.fillStyle=`rgba(${H()<0.7?'235,245,255':'170,210,255'},${0.25+0.75*b})`; g.fillRect(x-r/2,y-r/2,r,r); }   // sao
    T.neb=cv; }
  { const w=Math.max(160,Math.round(Wc/2)), h=Math.max(160,Math.round(Hc/2)), cv=document.createElement('canvas'); cv.width=w; cv.height=h; const g=cv.getContext('2d'), U2=Math.min(w,h);
    const C=[[0.0,0.0,0.36],[1.02,0.02,0.3],[1.0,1.0,0.34],[-0.02,0.97,0.3],[1.04,0.5,0.1],[-0.04,0.42,0.09]];
    g.fillStyle='#eef2f8';
    for(const [fx,fy,fr] of C){ const X=fx*w, Y=fy*h, R=U2*fr; g.beginPath();   // khối mực loang = chồng nhiều vòng tròn lệch
      for(let k=0;k<34;k++){ const a=H()*Math.PI*2, d=R*0.75*Math.sqrt(H()), rr=R*(0.18+0.32*H()); g.moveTo(X+Math.cos(a)*d+rr,Y+Math.sin(a)*d); g.arc(X+Math.cos(a)*d,Y+Math.sin(a)*d,rr,0,Math.PI*2); }
      for(let k=0;k<150;k++){ const a=H()*Math.PI*2, d=R*(0.85+0.9*Math.pow(H(),1.5)), rr=U2*(0.002+0.02*Math.pow(H(),3)); g.moveTo(X+Math.cos(a)*d+rr,Y+Math.sin(a)*d); g.arc(X+Math.cos(a)*d,Y+Math.sin(a)*d,rr,0,Math.PI*2); }   // giọt văng li ti
      g.fill(); }
    g.fillStyle='#05070c';
    for(const [fx,fy,fr] of C){ const X=fx*w, Y=fy*h, R=U2*fr; for(let k=0;k<7;k++){ const a=H()*Math.PI*2, d=R*0.85*Math.sqrt(H()), bx=X+Math.cos(a)*d, by=Y+Math.sin(a)*d, br=U2*(0.006+0.03*Math.pow(H(),2)); g.beginPath();   // đốm mực đen lấm tấm trên mực trắng
        g.arc(bx,by,br,0,Math.PI*2); for(let j=0;j<6;j++){ const a2=H()*Math.PI*2, d2=br*(1.1+1.4*H()), r2=br*(0.12+0.3*H()); g.moveTo(bx+Math.cos(a2)*d2+r2,by+Math.sin(a2)*d2); g.arc(bx+Math.cos(a2)*d2,by+Math.sin(a2)*d2,r2,0,Math.PI*2); } g.fill(); } }
    g.fillStyle='rgba(238,242,248,0.85)'; for(let k=0;k<70;k++){ const x=H()*w, y=H()*h, r=U2*(0.002+0.009*Math.pow(H(),2)); g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill(); }   // giọt trắng lạc giữa nền tối
    T.ink=cv; }
  return T; }
function _ivVoid(ms,cx,cy,Wc,Hc,U,T){ const t=ms/1000, pad=U*0.06, dx=Math.sin(t*0.35)*pad*0.5, dy=Math.cos(t*0.27)*pad*0.4;
  ctx.drawImage(T.neb,-pad+dx,-pad+dy,Wc+pad*2,Hc+pad*2);   // tinh vân trôi chậm
  ctx.globalCompositeOperation='lighter'; for(let i=0;i<50;i++){ const x=_ivH(i*1.37)*Wc, y=_ivH(i*2.91)*Hc, al=Math.max(0,Math.sin(t*2.4+i*1.7))*0.8, sz=U/600*(1+1.5*_ivH(i*3.3)); ctx.fillStyle=`rgba(235,245,255,${al})`; ctx.fillRect(x-sz,y-sz,sz*2,sz*2); }   // sao nhấp nháy
  ctx.globalCompositeOperation='source-over'; }
function _ivHole(ms,cx,cy,U,u,T,hz){ const t=ms/1000, op=_ivSS((ms-IV_T.ring0)/(IV_T.ring1-IV_T.ring0)), im=MEW_VOID_IMG;   // 🖼️ KHUNG ANH GỬI làm nền lãnh địa + chuyển động bằng code
  const R=U*0.13*hz*(1+0.012*Math.sin(t*2.2));   // bán kính lòng hố trên màn
  if(im.complete && im.naturalWidth){ const k=R/IV_PLATE.r, rot=Math.sin(t*0.45)*0.012;
    ctx.save(); ctx.translate(cx,cy); ctx.rotate(rot); ctx.drawImage(im,-IV_PLATE.cx*k,-IV_PLATE.cy*k,im.naturalWidth*k,im.naturalHeight*k);
    const D=MEW_VOID_DISC; if(D.complete && D.naturalWidth){ const S=D.naturalWidth*k; ctx.rotate(-t*0.7); ctx.drawImage(D,-S/2,-S/2,S,S); }   // 🌀 CHỈ phần giữa quay: xoáy quanh lỗ đen
    ctx.restore(); }
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const ha=-t*1.3, hx=cx+Math.cos(ha)*R*1.02, hy=cy+Math.sin(ha)*R*1.02, fg=ctx.createRadialGradient(hx,hy,0,hx,hy,R*0.3); fg.addColorStop(0,'rgba(255,255,255,0.6)'); fg.addColorStop(1,'rgba(160,210,255,0)'); ctx.fillStyle=fg; ctx.fillRect(hx-R*0.3,hy-R*0.3,R*0.6,R*0.6);   // đốm sáng chạy theo vành
  if(op>0 && ms<IV_T.ring1+350){ const k=_ivE((ms-IV_T.ring0)/550), fr=R*(1+2.2*k); ctx.strokeStyle=`rgba(255,255,255,${0.85*(1-k)})`; ctx.lineWidth=R*0.09*(1-k); ctx.beginPath(); ctx.arc(cx,cy,fr,0,Math.PI*2); ctx.stroke(); }   // chớp mở hố
  ctx.restore(); return R; }
function _ivInkFrame(ms,Wc,Hc,U,T){ const k=_ivE((ms-IV_T.ring0)/380); if(k<=0) return; const t=ms/1000, sc=(1+0.45*(1-k))*(1+0.008*Math.sin(t*1.3));   // mực trắng ÙA VÀO từ ngoài mép rồi thở nhẹ
  ctx.save(); ctx.globalAlpha=Math.min(1,k*1.4); ctx.translate(Wc/2,Hc/2); ctx.scale(sc,sc); ctx.drawImage(T.ink,-Wc/2,-Hc/2,Wc,Hc); ctx.restore(); }
function _ivPrep(q,u,sn,hx,hy,Z,ms0){ const cv=document.createElement('canvas'), K=150/Math.max(sn.dw,sn.dh), cw=Math.max(8,Math.round(sn.dw*K)), ch=Math.max(8,Math.round(sn.dh*K)); cv.width=cw; cv.height=ch;
  const g=cv.getContext('2d'); try{ g.drawImage(sn.img,sn.sx,sn.sy,sn.sw,sn.sh,0,0,cw,ch); }catch(e){ return null; }
  let data=null; try{ data=g.getImageData(0,0,cw,ch).data; }catch(e){}
  const Mi=Z.multiply(sn.M).inverse(), pl=Mi.transformPoint(new DOMPoint(hx,hy)), dl=Math.hypot(pl.x,pl.y)||1, dx=pl.x/dl, dy=pl.y/dl, cs=Math.max(3,Math.round(Math.max(cw,ch)/30)), cells=[];
  for(let y=0;y<ch;y+=cs) for(let x=0;x<cw;x+=cs){ let col='rgb(200,225,255)'; if(data){ const px=Math.min(cw-1,x+(cs>>1)), py=Math.min(ch-1,y+(cs>>1)), i=(py*cw+px)*4; if(data[i+3]<40) continue; col=`rgb(${data[i]},${data[i+1]},${data[i+2]})`; }
    const lx=((x+cs/2)/cw-0.5)*sn.dw, ly=((y+cs/2)/ch-0.5)*sn.dh, pr=(lx*dx+ly*dy)/(0.5*Math.max(sn.dw,sn.dh)), id=cells.length;
    cells.push({x,y,col,lx,ly,rt:ms0+IV_T.disDur*(0.72*(1-Math.max(0,Math.min(1,(pr+1)/2)))+0.28*_ivH(id*1.31+x*0.7+y*0.3)),t:-1,p0:null}); }   // phía GẦN hố đen rã trước
  cells.sort((a,b)=>a.rt-b.rt); return {cv,g,cs,K,cells,i:0}; }
function _ivDrawSprite(sn,M,al){ ctx.setTransform(M); ctx.globalAlpha=al; try{ ctx.drawImage(sn.img,sn.sx,sn.sy,sn.sw,sn.sh,-sn.dw/2,-sn.dh/2,sn.dw,sn.dh); }catch(e){} ctx.globalAlpha=1; }
function _ivScreen(){ const q=ivV; if(!q) return; const ms=performance.now()-q.t0, f=q.f, C=ctx.canvas, Wc=C.width, Hc=C.height, U=Math.min(Wc,Hc), u=U/480;
  if(ms>=IV_T.ink0 && !q.snap){ q.snap=new Map(); for(const o of fighters) if(!o.dead && !o._mwErased){ const sn=_ivSnap(o); if(sn) q.snap.set(o,sn); } }   // 📸 chốt dáng mọi meme (đứng hình cứng)
  if(!q.snap) { // ⚡ 0–0.15s: chưa có mực — Mewing nảy to 1 nhịp
    return; }
  const sf=q.snap.get(f); if(!sf){ return; }
  const c0=sf.M.transformPoint(new DOMPoint(0,0)), fly=_ivSS((ms-IV_T.ink0)/600), bob=0, cx=Wc/2, cy=Hc*0.47, dX=0, dY=0, lift=0;   // (anh 08/12) Mewing ĐỨNG YÊN tại chỗ mở lãnh địa — không bay vào tâm hố (hố + nền vẫn ở giữa màn cho phủ kín khung)
  const z=1-0.4*_ivSS((ms-IV_T.zoom0)/(IV_T.zoom1-IV_T.zoom0)), Z=_ivZ(cx,cy,z);
  ctx.save(); ctx.setTransform(1,0,0,1,0,0);
  const kInk=_ivSS((ms-IV_T.ink0)/(IV_T.ink1-IV_T.ink0)), full=kInk>=1;
  if(!full){ ctx.beginPath(); const Dm=Math.hypot(Wc,Hc);   // 🖤 mực đen văng ra từ Mewing = CỬA SỔ nhìn vào lãnh địa
    _ivBlob(c0.x,c0.y,U*0.08+Dm*0.72*kInk,7,true);
    for(let i=0;i<12;i++){ const a=_ivH(i*2.3)*Math.PI*2, d=Dm*kInk*(0.3+0.6*_ivH(i*4.9)), r=U*(0.05+0.14*_ivH(i*7.1))*Math.sqrt(kInk); _ivBlob(c0.x+Math.cos(a)*d,c0.y+Math.sin(a)*d,r,20+i*11,true); }   // vệt mực văng xa đi trước
    ctx.clip(); }
  else if(!q.htmlOff){ q.htmlOff=true; for(const id of ['bottomCtaMsg','mechInfoWrap']){ const el=document.getElementById(id); if(el && el.style.display!=='none') el.style.display='none'; }
    for(const id of ['duoCtaMsg','ffa3CtaMsg']){ const el=document.getElementById(id); if(el && el.innerHTML) el.innerHTML=''; } }   // bọc đen TOÀN BỘ: ẩn cả chữ HTML ngoài khung (trận sau tự hiện lại)
  if(!q.tex) q.tex=_ivMakeTex(Wc,Hc);   // 🎨 dựng tấm nền 1 lần
  if(!(MEW_VOID_IMG.complete && MEW_VOID_IMG.naturalWidth)) _ivVoid(ms,cx,cy,Wc,Hc,U,q.tex);   // nền dự phòng khi ảnh chưa tải
  const R=_ivHole(ms,cx,cy,U,u,q.tex,1.3-0.3*_ivSS((ms-IV_T.zoom0)/(IV_T.zoom1-IV_T.zoom0)))||U*0.3;   // khung kéo rộng: hố co từ ×1.3 về ×1
  // 👥 meme trên nền lãnh địa (khung kéo rộng ra theo z) — địch rã dần thành hạt bị hút vào hố
  const parts=[];
  for(const [o,sn] of q.snap){ if(o===f) continue; const M=Z.multiply(sn.M), fi=q.foes.indexOf(o);
    if(fi<0){ if(!o.dead) _ivDrawSprite(sn,M,1); continue; }
    const st=IV_T.dis0+fi*IV_T.disStep; let D=q.dis.get(o);
    if(!D && ms>=st){ D=_ivPrep(q,o,sn,cx,cy,Z,st); q.dis.set(o,D||{none:true}); }
    if(!D || D.none){ if(!D || ms<st+IV_T.disDur) _ivDrawSprite(sn,M,D&&D.none?Math.max(0,1-(ms-st)/IV_T.disDur):1); continue; }
    while(D.i<D.cells.length && D.cells[D.i].rt<=ms){ const c=D.cells[D.i++], P=M.transformPoint(new DOMPoint(c.lx,c.ly)); c.p0=[P.x,P.y]; c.t=c.rt; D.g.clearRect(c.x,c.y,D.cs,D.cs); }   // ô tới lượt: xoá khỏi ảnh, thành hạt
    ctx.setTransform(M); ctx.drawImage(D.cv,-sn.dw/2,-sn.dh/2,sn.dw,sn.dh);
    const px=Math.hypot(M.a,M.b)*D.cs/D.K; for(let i=0;i<D.i;i++) parts.push([D.cells[i],px]); }
  ctx.setTransform(1,0,0,1,0,0);
  for(const [c,px] of parts){ const a=(ms-c.t)/IV_T.life; if(a>=1) continue; const vx=c.p0[0]-cx, vy=c.p0[1]-cy, r0=Math.hypot(vx,vy), th=Math.atan2(vy,vx)+a*a*2.6,   // hạt dạt ra 1 chút rồi xoáy hút vào hố
      r=r0*(1+0.35*Math.min(1,a*3)*(1-a))*(1-a*a)+R*0.9*a*a, x=cx+Math.cos(th)*r, y=cy+Math.sin(th)*r, sz=px*(1-0.55*a), al=Math.pow(1-a,0.6);
    ctx.globalAlpha=al; ctx.fillStyle=c.col; ctx.fillRect(x-sz/2,y-sz/2,sz,sz);
    if(a>0.15){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=Math.min(1,(a-0.15)*2)*(1-a); ctx.fillStyle='#9fd4ff'; ctx.fillRect(x-sz*0.35,y-sz*0.35,sz*0.7,sz*0.7); ctx.globalCompositeOperation='source-over'; } }
  ctx.globalAlpha=1;
  // 😤 Mewing (dáng Gojo) bay lên lơ lửng giữa hố đen: quầng xanh sau lưng · lắc nhẹ
  const rot=0, sc=1+0.14*Math.exp(-Math.max(0,ms-IV_T.ink0)/220), Mf=new DOMMatrix().multiplySelf(Z).translateSelf(dX,dY-bob).multiplySelf(sf.M).rotateSelf(rot*180/Math.PI).scaleSelf(sc,sc);
  ctx.setTransform(Mf.scale(1.1,1.1)); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.55+0.15*Math.sin(ms/200); try{ ctx.drawImage(_ivTint(sf,'#8fd0ff'),-sf.dw/2,-sf.dh/2,sf.dw,sf.dh); }catch(e){} ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1;
  _ivDrawSprite(sf,Mf,1);
  // 🩸 thanh máu KHÔNG biến mất: vẽ lại trên lãnh địa (địch tụt dần về 0 theo lúc rã)
  for(const [o,sn] of q.snap){ const hb=sn.hb; if(!hb || (o.dead && !q.foes.includes(o))) continue; const fi=q.foes.indexOf(o); let hp=o.hp;
    if(fi>=0){ const D=q.dis.get(o); const pr=D&&D.cells?D.i/Math.max(1,D.cells.length):(ms>=IV_T.dis0+fi*IV_T.disStep?1:0); if(pr>=1 && (!D||!D.cells||ms>D.cells[D.cells.length-1].rt+80)) continue; hp=(q.killed?0:o.hp)*(1-pr); }
    const Mb=(o===f?new DOMMatrix().multiplySelf(Z).translateSelf(dX,dY-bob):new DOMMatrix().multiplySelf(Z)).multiplySelf(sn.cam); ctx.setTransform(Mb);
    _hpBarPaint(hb.x,hb.hy,hb.bw,hb.h,{hp:Math.max(0,hp), max:o.maxHp, trail:Math.max(hp,o._hpTrail||hp), num:hb.n, sh:o._wzShield||0, ncol:(o._wzShield||0)>0?'#bbdefb':'#ffffff', col:_hpCol(Math.max(0,hp)/o.maxHp)}); }
  ctx.restore(); }
function _mwPurpleDraw(){
  const q=mwPurple;
  if(q){
    const now=performance.now(), ms=now-q.t0, f=q.f, [hx,hy]=_mwHand(q), C=_fxCoverRect(1.3);
    // 🌑 dừng thời gian: màn tối tím, chừa vùng sáng quanh mèo
    const dk=q.fired ? Math.max(0.35, 1-(now-q.fireT)/900) : Math.min(1, ms/300);
    { const g=ctx.createRadialGradient(f.x,f.y,f.size*1.2,f.x,f.y,Math.max(C[2],C[3])*0.7); g.addColorStop(0,'rgba(18,0,40,0)'); g.addColorStop(0.18,`rgba(22,0,48,${0.68*dk})`); g.addColorStop(1,`rgba(6,0,16,${0.88*dk})`);
      ctx.save(); ctx.fillStyle=g; ctx.fillRect(C[0],C[1],C[2],C[3]); ctx.restore(); }
    if(!q.fired){
      // hào quang tím viền quanh mèo (vòng, không che mặt)
      ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=Math.min(1,ms/400)*(0.6+0.25*Math.sin(ms/90));
      const ag=ctx.createRadialGradient(f.x,f.y,f.size*0.9,f.x,f.y,f.size*1.9); ag.addColorStop(0,'rgba(168,85,247,0)'); ag.addColorStop(0.5,'rgba(168,85,247,0.35)'); ag.addColorStop(1,'rgba(168,85,247,0)');
      ctx.fillStyle=ag; ctx.beginPath(); ctx.arc(f.x,f.y,f.size*1.9,0,Math.PI*2); ctx.fill(); ctx.restore();
      // 🔵🔴 hai cầu xoáy quanh tay rồi hợp nhất
      const ob=f.size*2.3, conv=Math.max(0,Math.min(1,(ms-MW_T.conv0)/MW_T.conv)), rad=ob*(1-conv*conv*(3-2*conv)), spinA=(ms/1000)*(1.2+conv*conv*7);
      const bA=spinA, rA=Math.PI+spinA;   // 🔴 đỏ bên TRÁI, 🔵 xanh bên PHẢI (như ảnh mẫu)
      const bk=Math.max(0,Math.min(1,(ms-MW_T.blueIn)/MW_T.appear)), rk=Math.max(0,Math.min(1,(ms-MW_T.redIn)/MW_T.appear)), fade=ms>MW_T.merge?Math.max(0,1-(ms-MW_T.merge)/220):1;
      const [fx,fy]=_mwFinger(q), ocx=hx+(fx-hx)*conv, ocy=hy+(fy-hy)*conv;   // tâm xoáy dời dần về ĐẦU NGÓN TAY
      const bx=ocx+Math.cos(bA)*rad, by=ocy+Math.sin(bA)*rad*0.6, rx=ocx+Math.cos(rA)*rad, ry=ocy+Math.sin(rA)*rad*0.6;
      _mwCosmos(f,C,Math.min(1,ms/500)*(ms>MW_T.merge?Math.max(0.4,1-(ms-MW_T.merge)/800):1),bx,by,rx,ry);   // 🌌 phông vũ trụ
      const pr=f.size*(0.95-0.6*conv);   // hành tinh to, thu nhỏ dần khi dồn vào nhau
      if(rk>0 && fade>0) _mwPlanet(rx,ry,pr*rk,'red',fade);    // 🔴 cầu ĐỎ (Reversal)
      if(bk>0 && fade>0) _mwPlanet(bx,by,pr*bk,'blue',fade);   // 🔵 cầu XANH (Lapse)
      if(bk>0 && rk>0 && ms<MW_T.merge+40 && Math.random()<0.35+conv*0.6){ _mwBolt(bx,by,rx,ry,'200,140,255',2,0.95); if(Math.random()<0.5) _mwBolt(bx,by,rx,ry,'120,200,255',1.2,0.7); }   // sét nổ giữa 2 cầu
      if(ms>=MW_T.merge){ const u=Math.min(1,(ms-MW_T.merge)/MW_T.grow), tm=now/1000;
        // ✴️ ĐIỂM SÁNG NÉN ở đầu ngón tay (kiểu Gojo): lõi nhỏ xíu trắng chói + dải năng lượng XOẮN VẶN vào tâm + vòng tròn mảnh
        //    rất lớn có kim tuyến + tia chữ thập dài. Tới lúc bắn mới nở bung thành quả cầu to.
        ctx.save(); ctx.globalCompositeOperation='lighter';
        let g=ctx.createRadialGradient(fx,fy,0,fx,fy,f.size*1.6); g.addColorStop(0,'rgba(255,255,255,0.95)'); g.addColorStop(0.12,'rgba(230,190,255,0.75)'); g.addColorStop(0.4,'rgba(160,80,255,0.25)'); g.addColorStop(1,'rgba(120,40,255,0)');
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(fx,fy,f.size*1.6,0,Math.PI*2); ctx.fill();
        ctx.lineCap='round';
        for(let k=0;k<7;k++){ const base=tm*6+k*Math.PI*2/7; ctx.strokeStyle=k%2?'rgba(200,150,255,0.8)':'rgba(255,255,255,0.75)'; ctx.lineWidth=1.6; ctx.beginPath();   // xoắn ốc vặn vào tâm
          for(let t=0;t<=1.0001;t+=0.05){ const rr=f.size*1.25*Math.pow(1-t,1.6)+1, a=base+t*5.5; const x=fx+Math.cos(a)*rr, y=fy+Math.sin(a)*rr*0.85; t?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.stroke(); }
        const RR=f.size*(1.6+0.9*Math.min(1,u*1.5)), pu=0.75+0.25*Math.sin(tm*8);   // vòng tròn mảnh lớn
        ctx.shadowColor='#c084fc'; ctx.shadowBlur=10; ctx.strokeStyle=`rgba(225,190,255,${0.85*pu})`; ctx.lineWidth=1.6; ctx.beginPath(); ctx.arc(fx,fy,RR,0,Math.PI*2); ctx.stroke(); ctx.shadowBlur=0;
        for(let k=0;k<10;k++){ const a=tm*0.8+k*0.628; _arStar(fx+Math.cos(a)*RR, fy+Math.sin(a)*RR, 2+2.5*Math.abs(Math.sin(tm*5+k)), 'rgba(255,255,255,0.95)'); }
        for(const [dx,dy,L,wd] of [[1,0,f.size*5.5,2.2],[0,1,f.size*4.5,2],[0.71,0.71,f.size*1.8,1.2],[0.71,-0.71,f.size*1.8,1.2]]){   // tia chữ thập dài
          const gl=ctx.createLinearGradient(fx-dx*L,fy-dy*L,fx+dx*L,fy+dy*L); gl.addColorStop(0,'rgba(200,140,255,0)'); gl.addColorStop(0.5,`rgba(255,255,255,${0.9*pu})`); gl.addColorStop(1,'rgba(200,140,255,0)');
          ctx.strokeStyle=gl; ctx.lineWidth=wd; ctx.beginPath(); ctx.moveTo(fx-dx*L,fy-dy*L); ctx.lineTo(fx+dx*L,fy+dy*L); ctx.stroke(); }
        g=ctx.createRadialGradient(fx,fy,0,fx,fy,f.size*0.16); g.addColorStop(0,'#ffffff'); g.addColorStop(1,'rgba(255,255,255,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(fx,fy,f.size*0.16,0,Math.PI*2); ctx.fill();   // lõi trắng chói
        if(u<0.35){ ctx.fillStyle=`rgba(255,255,255,${0.55*(1-u/0.35)})`; ctx.fillRect(C[0],C[1],C[2],C[3]); }   // chớp lúc vừa chập
        ctx.restore(); }
    } else if(!q.done){
      const cx=Math.cos(q.ang), cy=Math.sin(q.ang), tm=now/1000, ex=Math.min(1,(now-q.fireT)/380), ee=1-Math.pow(1-ex,3);   // 💥 0.38s đầu: nở bung từ ngón tay
      const ox=(q.fx??q.sx)+((q.sx+cx*q.len)-(q.fx??q.sx))*ee, oy=(q.fy??q.sy)+((q.sy+cy*q.len)-(q.fy??q.sy))*ee, R=q.R*(0.1+0.9*ee);
      // 🪟 CẮT MẢNH VỠ từ chính khung hình: meme vừa bị chạm (đang còn trên hình) + sàn/chữ info chỗ cầu chạm vào (vỡ ra rồi bị hút vào cầu, không để lại vệt)
      for(const u of (q.shatter||[])){ _mwCutShards(u.x,u.y,u.size*1.15,22,ox,oy); u._mwErased=true; } q.shatter=[];
      for(const [x,y,sz] of (q.shatterAt||[])) _mwCutShards(x,y,sz*1.15,14,ox,oy); q.shatterAt=[];
      if(!q.lastCut || q.len-q.lastCut>3){ q.lastCut=q.len;
        for(let k=0;k<7;k++){ const a=q.ang+(Math.random()-0.5)*2.4, rr=R*(1.0+Math.random()*0.35); _mwCutShards(ox+Math.cos(a)*rr, oy+Math.sin(a)*rr, 10+Math.random()*12, 1, ox, oy); } }   // mặt sàn / cạnh sàn / chữ tên chỗ cầu chạm vỡ ra
      // 🌀 BÓP MÉO KHÔNG GIAN quanh cầu: vẽ lại chính khung hình theo từng vành đồng tâm — xoắn + hút vào tâm mạnh dần
      _mwWarp(ox,oy,R*2.6,tm);
      _mwDrawShards();
      // vành khúc xạ + chân trời tối quanh cầu
      ctx.save(); ctx.lineCap='round';   // 🌪️ xoáy tối vặn quanh mép (không gian bị cuốn vào)
      for(let k=0;k<14;k++){ const st=tm*(0.9+(k%4)*0.2)+k*0.45, rr=R*(1.08+0.32*((k*0.37)%1));
        ctx.strokeStyle=k%3?'rgba(20,0,40,0.55)':'rgba(170,110,255,0.35)'; ctx.lineWidth=R*(0.05+0.05*((k*0.61)%1)); ctx.beginPath(); ctx.arc(ox,oy,rr,st,st+0.9+0.5*Math.sin(tm+k)); ctx.stroke(); }
      ctx.restore();
      // ⚡ SẤM SÉT QUANH CẦU: tia phân nhánh toả ra liên tục (chớp tắt) + thỉnh thoảng sét lớn giáng từ trời xuống cạnh cầu
      for(let k=0;k<4;k++){ if(Math.random()<0.35) continue; const a=Math.random()*Math.PI*2, d=R*(1.8+Math.random()*2.4);
        _mwBigBolt(ox+Math.cos(a)*R*0.9, oy+Math.sin(a)*R*0.9, ox+Math.cos(a)*d, oy+Math.sin(a)*d, 1.6, 0.9); }
      if(!q.nextStrike || now>=q.nextStrike){ q.nextStrike=now+250+Math.random()*350;
        const sx=ox+(Math.random()-0.5)*R*3, sy=oy+(Math.random()-0.5)*R*1.5; q.strike={x:sx,y:sy,t0:now,top:C[1]};
        if(!q.lastThunder || now-q.lastThunder>650){ q.lastThunder=now; playSample('holy_thunder',0.55); } }
      if(q.strike && now-q.strike.t0<160){ const st=q.strike, u=(now-st.t0)/160;
        _mwBigBolt(st.x+(Math.random()-0.5)*20, st.top, st.x, st.y, 2.6, 1-u*0.6);
        ctx.save(); ctx.globalCompositeOperation='lighter'; const fg=ctx.createRadialGradient(st.x,st.y,0,st.x,st.y,R*3); fg.addColorStop(0,`rgba(230,200,255,${0.5*(1-u)})`); fg.addColorStop(1,'rgba(150,60,255,0)');
        ctx.fillStyle=fg; ctx.beginPath(); ctx.arc(st.x,st.y,R*3,0,Math.PI*2); ctx.fill(); ctx.restore(); }
      ctx.save(); ctx.fillStyle='rgba(20,0,35,0.8)';   // mảnh đen xoáy quanh cầu (chậm)
      for(let k=0;k<9;k++){ const a=tm*1.6+k*0.7, rr=R*(1.2+0.25*Math.sin(tm*2.3+k)); ctx.beginPath(); ctx.ellipse(ox+Math.cos(a)*rr,oy+Math.sin(a)*rr,R*0.26,R*0.06,a+1.3,0,Math.PI*2); ctx.fill(); }
      ctx.restore();
      ctx.save(); ctx.globalCompositeOperation='lighter'; { const bg=ctx.createRadialGradient(ox,oy,R*0.5,ox,oy,R*4.2); bg.addColorStop(0,'rgba(180,90,255,0.35)'); bg.addColorStop(0.4,'rgba(120,40,255,0.12)'); bg.addColorStop(1,'rgba(90,20,200,0)'); ctx.fillStyle=bg; ctx.beginPath(); ctx.arc(ox,oy,R*4.2,0,Math.PI*2); ctx.fill(); } ctx.restore();   // quầng bloom lớn
      _mwPlasma(ox,oy,R*(1+0.04*Math.sin(tm*2.2)),'purple',2.7,1);   // 🟣 khối plasma tím hỗn loạn
      for(let k=0;k<3;k++){ const a1=Math.random()*Math.PI*2, a2=a1+1.5+Math.random()*2; _mwBigBolt(ox+Math.cos(a1)*R*0.25,oy+Math.sin(a1)*R*0.25, ox+Math.cos(a2)*R*0.95,oy+Math.sin(a2)*R*0.95, 1.3, 0.85); }   // sét chằng chịt trên mặt cầu
    }
  }
  if(mwBits.length){ ctx.save();
    for(const b of mwBits){ const u=b.t/b.T;
      if(b.k==='chunk'){ ctx.globalAlpha=1-u; ctx.fillStyle=u<0.4?'#3b1d5c':'#1b0d2b'; ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(b.rot); ctx.fillRect(-b.s,-b.s*0.6,b.s*2,b.s*1.2); ctx.restore(); }
      else { ctx.globalAlpha=(b.k==='mote'?0.9:1)*(1-u); ctx.globalCompositeOperation='lighter'; ctx.fillStyle=b.c; ctx.beginPath(); ctx.arc(b.x,b.y,b.k==='mote'?2:b.r*(1-u*0.5),0,Math.PI*2); ctx.fill(); ctx.globalCompositeOperation='source-over'; } }
    ctx.restore(); }
}
