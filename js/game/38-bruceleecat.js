// ===================== 🥋 BRUCE LEE CAT (anh 27/11, clip TikTok @igreenscreenthings) — khối KF_* / _kf* =====================
// • Phát NGUYÊN clip kung fu 7.75s (116 khung 15fps, phông xanh đã tách) KHỚP tiếng gốc kf_clip, lặp vòng — giống Azel nhưng ĐÁNH CẬN CHIẾN.
// • Mỗi cú đấm trong clip (KF_HITS, đo theo khung tay vươn ra + tiếng hô) = 1 đòn: cả thân LAO tới huých vào địch gần nhất, trúng nếu đủ gần.
//   COMBO trong 1 vòng clip: cú thứ n trúng gây KF_BASE + KF_STEP×(số cú đã trúng trong vòng) — càng dính nhiều càng đau. Hết vòng thì đếm lại.
//   Cú cuối vòng = WATAAA! (khựng hình + hất văng mạnh).
// • Đoạn cuối clip mèo GỒNG NGƯỜI há mồm (5.3s→7.7s): đứng yên, hồi máu 3 nhịp (khí vàng bốc lên).
// • VFX riêng: tông VÀNG–ĐEN bộ đồ Game of Death của Bruce Lee — sao nổ răng cưa vàng viền đen, vạch lực theo hướng đấm, số combo to dần.
const KF_N=116, KF_FPS=15, KF_LEN=7.733, KF_VIS=1.2;
const KF_HITS=[0.33,1.33,1.73,2.40,3.07,4.50,4.97];   // giây trong clip — khung tay vươn ra
const KF_FLEX0=5.30, KF_HEALS=[5.9,6.6,7.3];
const KF_BASE=10, KF_STEP=25,   /* (anh 01/12) combo +25 / cú (đã thử 30 / 20) */ KF_HEAL=60, KF_REACH=2.0, KF_LUNGE=22, KF_PEND=10;
const KF_V=Array.from({length:KF_N},(_,n)=>{ const im=new Image(); im._noMask=true; im._kfv=true; im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.src='assets/img/bruceleecat/KF_V_'+String(n+1).padStart(3,'0')+'.webp'; return im; });
let kfFx=[];
// 👊 vị trí NẮM ĐẤM đang vung trong clip (toạ độ 0..1 trên khung ảnh, chấm tay theo lưới 29/11) — [khung, u, v], giữa các mốc nội suy
const KF_FIST_K=[[0,.6,.45],[2,.7,.3],[4,.95,.07],[6,.98,.48],[8,.75,.65],[10,.62,.68],[12,.48,.42],[14,.55,.45],[16,.6,.6],[18,.6,.62],[20,.68,.55],[22,.72,.4],[24,.68,.47],[26,.7,.42],[28,.58,.33],[30,.55,.45],[32,.72,.55],[34,.65,.38],[36,.62,.62],[38,.6,.6],[40,.62,.55],[42,.6,.6],[44,.85,.6],[46,.95,.33],[48,.92,.6],[50,.65,.43],[52,.63,.43],[56,.6,.43],[60,.6,.43],[64,.62,.45],[66,.82,.55],[68,.95,.18],[70,.6,.05],[72,.68,.03],[74,.95,.04],[76,.98,.27],[78,1.0,.43],[80,.9,.5]];
function _kfFist(f){ const V=f._kfVis; if(!V) return null; const fr=Math.min(80,_kfClipT(f)*KF_FPS); let i=0; while(i<KF_FIST_K.length-2 && KF_FIST_K[i+1][0]<=fr) i++;
  const A=KF_FIST_K[i], B=KF_FIST_K[i+1], t=Math.max(0,Math.min(1,(fr-A[0])/(B[0]-A[0]))), u=A[1]+(B[1]-A[1])*t, v=A[2]+(B[2]-A[2])*t;
  return [V.x+(u-0.5)*V.w*(V.fl?-1:1), V.y+(v-0.5)*V.h]; }
const _kfAllAudio=new Set();
function _kfClipT(f){ if(f._kfCC) return f._kfCCT||0; const a=f._kfAudio; return (a && a!=='fail' && (!a.paused || a._mwHush)) ? (a.currentTime||0)%KF_LEN : ((tick-(f._kfT0||0))/60)%KF_LEN; }
function _kfFrame(f){ return Math.min(KF_N-1,Math.floor(_kfClipT(f)*KF_FPS)); }
function _kfStartAudio(f){ if(f._kfAudio || f._kfOff) return; f._kfT0=tick; const a=AUDIO_SAMPLES['kf_clip']?.cloneNode(); if(!a){ f._kfAudio='fail'; return; }
  a.loop=true; a.volume=0.95; _registerBgMusic(a,0.95); _mixRoute(a); a._kfOwner=f; _kfAllAudio.add(a); a.play().catch(()=>{}); f._kfAudio=a; f._kfHi=0; f._kfHe=0; f._kfLast=0; f._kfCombo=0; }
function _kfStop(f){ const a=f._kfAudio; if(a && a!=='fail'){ _kfAllAudio.delete(a); _stopLoopAudio(a); } f._kfAudio=null; f._kfOff=true; }
function _kfStopAll(){ for(const f of fighters) if(f._kfAudio) _kfStop(f); for(const a of _kfAllAudio) _stopLoopAudio(a); _kfAllAudio.clear(); }
// máy canh: tiếng clip chỉ kêu khi trận đang chạy, không tạm dừng, mèo còn sống
setInterval(()=>{ for(const a of _kfAllAudio){ if(a.paused) continue; const f=a._kfOwner;
  if(isPaused || !animId || !f || f.dead || f._kfOff || !fighters.includes(f) || f._kfAudio!==a){ try{ a.pause(); }catch(e){} if(!f || f._kfAudio!==a || f.dead || !fighters.includes(f)){ _kfAllAudio.delete(a); _stopLoopAudio(a); } } } },250);
function _kfFoes(f){ return [...fighters.filter(o=>!o.dead && o.team!==f.team && !_sdGone(o)), ..._summonFoes(f.team)]; }
function _kfTarget(f){ let b=null, bd=1e9; for(const u of _kfFoes(f)){ const d=Math.hypot(u.x-f.x,u.y-f.y); if(d<bd){ bd=d; b=u; } } return b; }
function _kfFlexing(f){ return f.type==='bruceleecat' && !f.dead && _kfClipT(f)>=KF_FLEX0; }
// ⏱️ gọi trong _updateCore
function _kfTick(f){
  if(f._introLock>0) return;
  _kfStartAudio(f);
  // ⛔ (anh 01/12) BỊ KHỐNG CHẾ (choáng / hard CC) = ĐỨNG YÊN: khoá đúng 1 khung clip, tạm dừng tiếng clip, không đấm — hết khống chế chạy tiếp từ chỗ đó
  if(_kfCCCheck(f)) return;
  const a=f._kfAudio; if(a && a!=='fail' && a.paused && !isPaused && !a._mwHush) a.play().catch(()=>{});
  const ct=_kfClipT(f);
  if(ct+0.05<(f._kfLast||0)){ f._kfHi=0; f._kfHe=0; f._kfCombo=0; }   // clip lặp lại → combo đếm lại từ đầu
  f._kfLast=ct;
  const cc=f._isHardCC();
  while((f._kfHi||0)<KF_HITS.length && KF_HITS[f._kfHi]<=ct){ const k=f._kfHi++; if(ct-KF_HITS[k]<0.3 && !cc) _kfStrike(f,k===KF_HITS.length-1); }
  while((f._kfHe||0)<KF_HEALS.length && KF_HEALS[f._kfHe]<=ct){ const k=f._kfHe++; if(ct-KF_HEALS[k]<0.3) _kfHeal(f,k); }
}
// ⛔ (anh 01/12) gọi ở ĐẦU _updateCore (trước các nhánh choáng / bị bê thoát sớm) + trong _kfTick: true = đang bị khống chế → đứng yên
function _kfCCCheck(f){
  if(f._isHardCC() || (f.stun||0)>0 || f._mmHeld || f._acHeld || f._snHeld){ if(!f._kfCC){ f._kfCCT=_kfClipT(f); f._kfCC=true; const a0=f._kfAudio; if(a0 && a0!=='fail' && !a0.paused){ try{ a0.pause(); }catch(e){} } } f._kfPend=null; return true; }
  if(f._kfCC){ f._kfCC=false; f._kfT0=tick-Math.round((f._kfCCT||0)*60); }
  return false; }
// 💨 mỗi cú: cả thân LAO tới địch (tối đa KF_PEND tick) — chạm tới tầm thì đấm trúng, hết giờ chưa tới = đấm hụt
function _kfStrike(f,fin){ const e=_kfTarget(f); if(!e) return;
  const a=Math.atan2(e.y-f.y,e.x-f.x), d=Math.hypot(e.x-f.x,e.y-f.y), reach=f.size+(e.size||20)+MELEE_REACH;
  f._lastFacingLeft=e.x<f.x; f._kfLg=8; f._kfLa=a; f._kfSeed=(tick*7)%997; f._kfAtk=KF_ATK_T; f._kfFinAtk=fin; f._kfSw=(f._kfSw||0)+1;   // 🎮 mở cửa sổ đòn
  if(fin) kfFx.push({k:'nun',f,a,dir:Math.cos(a)<0?-1:1,t:0,T:26});   // 🥢 (anh 09/12 thử) cú WATAAA: rút côn nhị khúc quất 1 vòng
  if(KF_STREAK_ON) kfFx.push({k:'sl',f,a,dir:(f._kfSw%2?1:-1)*(Math.cos(a)<0?-1:1),fin,t:0,T:fin?16:12});   // ⚡ (anh 09/12) vệt đòn sáng quét về phía địch (trúng lẫn hụt)
  if(d>=reach*KF_REACH){ playSample('se_whoosh_fast',0.35,0.3); return; }
  f._kfPend={e,fin,t:KF_PEND}; }
function _kfPendTick(f){ const P=f._kfPend, e=P.e; if(!e || e.dead || e.hp<=0){ f._kfPend=null; return; }
  const a=Math.atan2(e.y-f.y,e.x-f.x), d=Math.hypot(e.x-f.x,e.y-f.y), reach=f.size+(e.size||20)+MELEE_REACH;
  if(d<reach){ f._kfPend=null; _kfLand(f,e,P.fin,a); return; }
  const st=Math.min(KF_LUNGE,d-reach*0.9); f.x=Math.max(f.size,Math.min(W-f.size,f.x+Math.cos(a)*st)); f.y=Math.max(f.size,Math.min(H-f.size,f.y+Math.sin(a)*st)); f._kfLg=8; f._kfLa=a;   // dời thẳng vị trí (vận tốc bị moveLogic ghì lại)
  if(--P.t<=0){ f._kfPend=null; playSample('se_whoosh_fast',0.35,0.3); } }
function _kfLand(f,e,fin,a){
  f.vx*=0.2; f.vy*=0.2;
  const n=f._kfCombo||0, dmg=KF_BASE+KF_STEP*n; f._kfCombo=n+1;
  if(fighters.includes(e)) e.takeDamage(dmg,f); else _summonTakeDamage(e,dmg,f);
  const kb=fin?16:4+n*1.2; e.vx=Math.cos(a)*kb; e.vy=Math.sin(a)*kb;
  const fp=_kfFist(f), x0=fp?fp[0]:f.x+Math.cos(a)*f.size*0.45, y0=fp?fp[1]:f.y-f.size*0.2+Math.sin(a)*f.size*0.45, L=Math.hypot(e.x-x0,e.y-y0)+(e.size||20)*(fin?2.4:1.3);
  // (anh 01/12 tối) bỏ vòng ENSŌ mực đen của cú cuối   // 🖌️ LUỒNG MỰC phóng ra từ nắm đấm (anh 29/11: "hiệu ứng ở đòn tấn công, không phải lúc va vào địch")
  kfFx.push({k:'combo',x:e.x,y:e.y-(e.size||40)*1.5,n:n+1,fin,t:0,T:fin?50:34});
  kfFx.push({k:'tk',x:e.x-Math.cos(a)*(e.size||20)*0.45,y:e.y-Math.sin(a)*(e.size||20)*0.4,a,n:n+1,fin,s:f.size,seed:(tick*17+n*31)%997,t:0,T:fin?16:11});   // 💥 hit spark kiểu TEKKEN ở chỗ va chạm (chỉ khi trúng)
  addShake(fin?12:3+n,fin?16:6+n); hitStopFrames=Math.max(hitStopFrames,fin?8:Math.min(5,1+n));
  playSample(fin?'se_super_hit':'se_punch_high',fin?0.95:0.5+0.06*n,fin?0.6:0.3);
  if(fin) floatTexts.push({x:f.x,y:f.y-f.size-36,text:'WATAAA!',color:'#ffd600',life:55,big:true}); }
function _kfHeal(f,k){ if(f.dead) return; const h=Math.min(KF_HEAL,f.maxHp-f.hp); if(h>0){ f.hp+=h; _healFloat(f.x,f.y,f.size,Math.round(h),f); }
  kfFx.push({k:'chi',f,t:0,T:55,n:k}); }
function _kfWorldTick(){
  for(const f of fighters){ if(f.type!=='bruceleecat') continue; if(f.dead){ if(f._kfAudio) _kfStop(f); continue; }
    if(f._kfLg>0) f._kfLg--; if(f._kfAtk>0) f._kfAtk--; if(f._kfPend) _kfPendTick(f); _kfGhostPush(f);   // 👤 tàn ảnh
    const T=f._kfTrail||(f._kfTrail=[]), p=(_kfClipT(f)<KF_FLEX0 && !f._isHardCC() && (f._kfAtk||0)>0)?_kfFist(f):null;   // 🌊 vết nắm đấm — (anh 01/12 tối) CHỈ ghi trong cửa sổ đòn, ngoài đòn vệt rút về rồi tắt
    if(!p){ if(T.length) T.shift(); if(T.length) T.shift(); }
    else { const r=[p[0]-f.x,p[1]-f.y], q=T[T.length-1]; if(q && Math.hypot(r[0]-q[0],r[1]-q[1])>f.size*2.2) T.length=0; T.push(r); if(T.length>KF_TRAIL_N) T.shift(); } }   // lưu theo THÂN (không kéo vệt khi lao người)   // 💨 lao người chạy MỖI tick (doAbility không gọi đều mỗi tick)
  for(let i=kfFx.length-1;i>=0;i--){ if(++kfFx[i].t>=kfFx[i].T) kfFx.splice(i,1); }
  for(let i=kfGhosts.length-1;i>=0;i--){ if(++kfGhosts[i].t>=KF_GHOST_T) kfGhosts.splice(i,1); } }
// 🖌️ (anh 29/11: VFX cũ "trẻ con, đơn giản quá", muốn "chất, anime") — PHONG CÁCH MỰC TÀU (thuỷ mặc) kiểu anime kung fu:
//    nét bút lông mực đen (đuôi xơ khô) + lớp vàng Game of Death bên dưới, mực bắn tung toé, combo = CON DẤU TRIỆN đỏ,
//    cú cuối = vòng ENSŌ bút lông quét quanh địch. Không loé sáng / quầng sáng (meme khác đã có), không shadowBlur.
// nét bút lông theo đường gấp khúc pts: rộng w, thon 2 đầu, mép răng cưa theo seed; grow = phần đã quét (0..1); dry = số sợi xơ ở đuôi
function _kfBrushPath(pts,w,seed,grow,color,alpha,dry){ const n=pts.length; if(n<2 || grow<=0) return;
  const L=[], R=[], m=Math.max(2,Math.floor((n-1)*Math.min(1,grow))+1);
  for(let i=0;i<m;i++){ const p=pts[i], q=pts[Math.min(n-1,i+1)], o=pts[Math.max(0,i-1)], dx=q[0]-o[0], dy=q[1]-o[1], dl=Math.hypot(dx,dy)||1, nx=-dy/dl, ny=dx/dl;
    const t=i/(n-1), tp=t<0.18?0.55+2.5*t:1.0*Math.pow(1-(t-0.18)/0.82,0.75)+0.04, hw=w*0.5*tp*(0.88+0.24*_skH(seed+i*3.7));   // lực bút: chấm đậm đầu nét → thon dài về đuôi
    L.push([p[0]+nx*hw,p[1]+ny*hw]); R.push([p[0]-nx*hw*(0.8+0.35*_skH(seed+i*5.3)),p[1]-ny*hw*(0.8+0.35*_skH(seed+i*5.3))]); }
  ctx.save(); ctx.globalAlpha=alpha; ctx.fillStyle=color; ctx.beginPath(); ctx.moveTo(L[0][0],L[0][1]); for(const p of L) ctx.lineTo(p[0],p[1]); for(let i=R.length-1;i>=0;i--) ctx.lineTo(R[i][0],R[i][1]); ctx.closePath(); ctx.fill();
  if(dry && m>3){ ctx.strokeStyle=color; ctx.lineCap='round'; const st=Math.floor(m*0.55);   // xơ bút khô: sợi mảnh tách ra ở nửa sau nét
    for(let k=0;k<dry;k++){ const off=(k/(dry-1)-0.5)*w*0.8, e0=st+Math.floor(_skH(seed+k*9)*(m-st)*0.4), e1=Math.min(m-1,e0+2+Math.floor(_skH(seed+k*13)*(m-e0)));
      ctx.lineWidth=Math.max(0.8,w*0.06*(0.6+_skH(seed+k*17))); ctx.beginPath();
      for(let i=e0;i<=e1;i++){ const p=pts[i], q=pts[Math.min(n-1,i+1)], o=pts[Math.max(0,i-1)], dx=q[0]-o[0], dy=q[1]-o[1], dl=Math.hypot(dx,dy)||1, x=p[0]-dy/dl*off, y=p[1]+dx/dl*off; i===e0?ctx.moveTo(x,y):ctx.lineTo(x,y); } ctx.stroke(); } }
  ctx.restore(); }
// đường cong bậc 2 từ (x0,y0) tới (x1,y1), lệch ngang bend
function _kfArc(x0,y0,x1,y1,bend,N){ const mx=(x0+x1)/2-(y1-y0)*bend, my=(y0+y1)/2+(x1-x0)*bend, P=[]; for(let i=0;i<=N;i++){ const t=i/N, u=1-t; P.push([u*u*x0+2*u*t*mx+t*t*x1, u*u*y0+2*u*t*my+t*t*y1]); } return P; }
// 🔴 con dấu triện: ô vuông đỏ mép sần, chữ trắng
function _kfSeal(x,y,sz,rot,txt,sub,al){ ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.globalAlpha=al;
  ctx.fillStyle='#b71c1c'; ctx.beginPath(); const N=16; for(let i=0;i<N*4;i++){ const side=Math.floor(i/N), t=(i%N)/N, j=(_skH(i*7.3+sz)-0.5)*sz*0.05, h=sz/2;
    const p=side===0?[-h+t*sz,-h+j]:side===1?[h+j,-h+t*sz]:side===2?[h-t*sz,h+j]:[-h+j,h-t*sz]; i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]); } ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#fff3e0'; ctx.lineWidth=Math.max(1,sz*0.05); ctx.strokeRect(-sz*0.38,-sz*0.38,sz*0.76,sz*0.76);
  ctx.fillStyle='#fff3e0'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.font=`900 ${Math.round(sz*(sub?0.42:0.5))}px Georgia,"Times New Roman",serif`; ctx.fillText(txt,0,sub?-sz*0.1:0);
  if(sub){ ctx.font=`700 ${Math.round(sz*0.22)}px "Hiragino Mincho ProN","Songti SC","SimSun",serif`; ctx.fillText(sub,0,sz*0.23); }
  ctx.restore(); }
// 🌫️ (anh 29/11: "cứng quá, trông không mềm", muốn THUỶ MẶC thật như ảnh mẫu mực loang) — LỚP MỰC MỀM: mảng mực vẽ vào canvas phụ
//    độ phân giải thấp (tạo 1 lần), làm nhoè 1 lần / khung rồi phủ lên sân → mép loang như mực thấm nước, chỗ chồng nhau đậm hơn.
//    Tia mực + giọt mực vẽ thẳng (sắc) cho có chi tiết như vết mực văng thật.
const KF_INK_S=1.4, KF_INK_M=60;
let _kfInkA=null, _kfInkB=null, _kfInkUsed=false;
function _kfInkG(){ const bw=Math.ceil((W+2*KF_INK_M)*KF_INK_S), bh=Math.ceil((H+2*KF_INK_M)*KF_INK_S);
  if(!_kfInkA || _kfInkA.width!==bw || _kfInkA.height!==bh){ _kfInkA=document.createElement('canvas'); _kfInkA.width=bw; _kfInkA.height=bh; _kfInkB=document.createElement('canvas'); _kfInkB.width=bw; _kfInkB.height=bh; }
  const g=_kfInkA.getContext('2d'); if(!_kfInkUsed){ g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,bw,bh); g.setTransform(KF_INK_S,0,0,KF_INK_S,KF_INK_M*KF_INK_S,KF_INK_M*KF_INK_S); _kfInkUsed=true; } return g; }
function _kfInkFlush(){ if(!_kfInkUsed) return; _kfInkUsed=false; const g2=_kfInkB.getContext('2d'); g2.setTransform(1,0,0,1,0,0); g2.clearRect(0,0,_kfInkB.width,_kfInkB.height);
  g2.filter='blur(1.6px)'; g2.drawImage(_kfInkA,0,0); g2.filter='none';
  ctx.drawImage(_kfInkB,-KF_INK_M,-KF_INK_M,W+2*KF_INK_M,H+2*KF_INK_M); }
// mảng mực hình dạng tự nhiên: viền gợn + vài nhánh loang (lệch theo hướng a)
function _kfBlob(g,x,y,R,seed,a,spike,al,col){ if(R<=0.5 || al<=0) return; const N=44, s1=_skH(seed)*6.28, s2=_skH(seed+1)*6.28, s3=_skH(seed+2)*6.28, s4=_skH(seed+3)*6.28, P=[];   // viền uốn MƯỢT (tổng sóng sin), vết bắn kéo dài theo hướng a
  for(let i=0;i<N;i++){ const t=i/N*Math.PI*2, d=Math.max(0,Math.cos(t-a)), r=R*(1+0.16*Math.sin(3*t+s1)+0.09*Math.sin(5*t+s2)+0.05*Math.sin(9*t+s3))+R*spike*Math.pow(d,6)*(0.7+0.3*Math.sin(7*t+s4)); P.push([x+Math.cos(t)*r,y+Math.sin(t)*r]); }
  g.globalAlpha=al; g.fillStyle=col||'#0b0b0b'; g.beginPath(); g.moveTo((P[N-1][0]+P[0][0])/2,(P[N-1][1]+P[0][1])/2);
  for(let i=0;i<N;i++){ const p=P[i], q=P[(i+1)%N]; g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2); } g.closePath(); g.fill(); g.globalAlpha=1; }
// DƯỚI meme: vũng mực loang dưới chân lúc gồng (gradient mềm)
function _kfDrawUnder(){ _kfGhostDraw(); _kfWaterDraw('b');   // 👤 tàn ảnh + 🌊 nửa nước sau lưng (dưới meme)
  for(const f of fighters){ if(f.type!=='bruceleecat' || f.dead || !_kfFlexing(f)) continue; const ct=_kfClipT(f), k=Math.min(1,(ct-KF_FLEX0)/0.4)*Math.min(1,(KF_LEN-ct)/0.3), s=f.size, cx=f.x, cy=f.y+s*0.9;
    ctx.save(); ctx.translate(cx,cy); ctx.scale(1,0.32); const g=ctx.createRadialGradient(0,0,0,0,0,s*1.6); g.addColorStop(0,`rgba(10,10,10,${0.5*k})`); g.addColorStop(0.6,`rgba(10,10,10,${0.22*k})`); g.addColorStop(1,'rgba(10,10,10,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,s*1.6,0,Math.PI*2); ctx.fill(); ctx.restore(); } }
// TRÊN meme: mực nổ loang + khói mực · tia mực, giọt mực · ensō · khói mực xoáy lúc gồng · triện combo
// 🖌️ luồng mực: phần pts[tail..head], dày nhất ở ĐẦU (tròn), thon dần về đuôi — vẽ 1 hình kín
function _kfStream(c,pts,w,seed,h0,h1,al,pk){ const n=pts.length, i0=Math.max(0,Math.floor(h0)), i1=Math.min(n-1,Math.ceil(h1)); if(i1-i0<1 || al<=0) return; const Lp=[], Rp=[];
  for(let i=i0;i<=i1;i++){ const p=pts[i], q=pts[Math.min(n-1,i+1)], o=pts[Math.max(0,i-1)], dx=q[0]-o[0], dy=q[1]-o[1], dl=Math.hypot(dx,dy)||1, nx=-dy/dl, ny=dx/dl;
    const r=(i-i0)/(i1-i0), pr=pk?(r<pk?Math.pow(r/pk,1.1):Math.pow((1-r)/(1-pk),0.7)):r<0.82?Math.pow(r/0.82,1.3):Math.sqrt(Math.max(0,1-Math.pow((r-0.82)/0.18,2))), hw=w*0.5*(0.04+0.96*pr)*(0.88+0.24*_skH(seed+i*3.7));
    Lp.push([p[0]+nx*hw,p[1]+ny*hw]); Rp.push([p[0]-nx*hw*(0.85+0.3*_skH(seed+i*5.3)),p[1]-ny*hw*(0.85+0.3*_skH(seed+i*5.3))]); }
  c.globalAlpha=al; c.fillStyle='#0b0b0b'; c.beginPath(); c.moveTo(Lp[0][0],Lp[0][1]); for(const p of Lp) c.lineTo(p[0],p[1]); for(let i=Rp.length-1;i>=0;i--) c.lineTo(Rp[i][0],Rp[i][1]); c.closePath(); c.fill(); c.globalAlpha=1; }
// xơ bút khô: vài sợi mảnh đứt quãng ở nửa đuôi luồng (vẽ sắc, mỗi đoạn liền 1 nét)
function _kfBristles(pts,w,seed,h0,h1,al){ const n=pts.length, i0=Math.max(0,Math.floor(h0)), i1=Math.min(n-1,Math.ceil(h1)); if(i1-i0<3 || al<=0) return;
  ctx.save(); ctx.strokeStyle='#0b0b0b'; ctx.lineCap='round'; ctx.globalAlpha=al;
  for(let b=0;b<5;b++){ const off=(b/4-0.5)*w*0.55, e0=i0+Math.floor(_skH(seed+b*9)*(i1-i0)*0.25), e1=i0+Math.floor((i1-i0)*(0.45+0.25*_skH(seed+b*13))); let run=false;
    ctx.lineWidth=Math.max(0.8,w*0.045*(0.6+_skH(seed+b*17)));
    for(let i=e0;i<=e1;i++){ const p=pts[i], q=pts[Math.min(n-1,i+1)], o=pts[Math.max(0,i-1)], dx=q[0]-o[0], dy=q[1]-o[1], dl=Math.hypot(dx,dy)||1, r=(i-i0)/(i1-i0), x=p[0]-dy/dl*off*r*1.6, y=p[1]+dx/dl*off*r*1.6;
      if(_skH(seed+b*31+i*7)<0.22){ if(run){ ctx.stroke(); run=false; } continue; } if(!run){ ctx.beginPath(); ctx.moveTo(x,y); run=true; } else ctx.lineTo(x,y); }
    if(run) ctx.stroke(); }
  ctx.restore(); }
// 🎮 (anh 29/11) đếm combo kiểu game đối kháng: "x3" nghiêng, chữ vàng-cam viền đen dày, bật to rồi thu lại; dưới là "COMBO"
function _kfCombo(x,y,n,fin,u){ const pop=u<0.14?1.7-0.7*(u/0.14):1, al=u<0.72?1:1-(u-0.72)/0.28, sz=(fin?50:30+n*2.5)*W/480*pop;
  ctx.save(); ctx.translate(x,y); ctx.transform(1,0,-0.18,1,0,0); ctx.globalAlpha=al; ctx.textAlign='center'; ctx.textBaseline='alphabetic'; ctx.lineJoin='round';
  ctx.font=`italic 900 ${Math.round(sz)}px Impact,"Arial Black",sans-serif`; const gr=ctx.createLinearGradient(0,-sz*0.85,0,0); gr.addColorStop(0,'#fff59d'); gr.addColorStop(0.5,fin?'#ff9100':'#ffd600'); gr.addColorStop(1,fin?'#d50000':'#ff6d00');
  ctx.lineWidth=Math.max(3,sz*0.2); ctx.strokeStyle='#000'; ctx.strokeText('x'+n,0,0); ctx.fillStyle=gr; ctx.fillText('x'+n,0,0);
  const s2=Math.round(sz*0.36); ctx.font=`italic 900 ${s2}px Impact,"Arial Black",sans-serif`; ctx.lineWidth=Math.max(2,s2*0.28); ctx.strokeText(fin?'MAX COMBO':'COMBO',0,s2*1.15); ctx.fillStyle='#fff'; ctx.fillText(fin?'MAX COMBO':'COMBO',0,s2*1.15);
  ctx.restore(); }
// 🎮🖌️ (anh 01/12 tối "đẹp hơn, giống game đối kháng hơn: bình thường KHÔNG hiện, chỉ khi tấn công mới hiện vệt như game đối kháng, màu mực thuỷ mặc")
//    VỆT ĐÒN kiểu game đối kháng: chỉ ghi vệt nắm đấm trong CỬA SỔ ĐÒN (f._kfAtk, bật ở _kfStrike / _kfLand), hết đòn vệt rút về nắm đấm rồi tắt.
//    Màu THUỶ MẶC = 3 lớp mực chồng (vẽ vào lớp mực mềm _kfInkG → mép loang): quầng nước mực XÁM NHẠT rộng nhất phủ cả vệt → thân mực xám đậm 80% đầu → lõi ĐEN đặc 55% đầu
//    ⇒ đầu vệt (nắm đấm) đen đặc, đuôi nhạt dần thành nước mực xám như nét quét bút lông. Thêm xơ bút khô sắc + đầu nét đọng mực.
//    Trúng đòn: TIA MỰC kiểu hit spark game đối kháng (nét bút lông toả hình nón theo hướng đấm + vết mực loang + giọt bắn), to dần theo combo.
const KF_ATK_T=20, KF_TRAIL_N=12, KF_STREAK_ON=false;   // (anh 09/12 tối "xấu quá") TẮT cung vệt sáng Ver 945 — chờ anh chọn đề xuất
function _kfRibbon(g,P,hw,from,col,al){ const n=P.length, i0=Math.max(0,Math.floor(from*(n-1))); if(n-i0<2) return; const Lp=[], Rp=[];
  for(let i=i0;i<n;i++){ const q=P[Math.min(n-1,i+1)], o=P[Math.max(0,i-1)], dx=q[0]-o[0], dy=q[1]-o[1], dl=Math.hypot(dx,dy)||1, nx=-dy/dl, ny=dx/dl, k=(i-i0)/(n-1-i0||1);
    const w=hw[i]*(i===n-1?0.85:1)*Math.min(1,0.25+k*1.4); Lp.push([P[i][0]+nx*w,P[i][1]+ny*w]); Rp.push([P[i][0]-nx*w*0.82,P[i][1]-ny*w*0.82]); }
  g.globalAlpha=al; g.fillStyle=col; g.beginPath(); g.moveTo(Lp[0][0],Lp[0][1]); for(const p of Lp) g.lineTo(p[0],p[1]);
  for(let i=Rp.length-1;i>=0;i--) g.lineTo(Rp[i][0],Rp[i][1]); g.closePath(); g.fill(); g.globalAlpha=1; }
function _kfTrailDraw(f,T){ const n=T.length; if(n<3) return; const sz=f.size, ct=_kfClipT(f), fade=Math.min(1,(f._kfAtk||0)/6);
  let near=0; for(const h of KF_HITS){ const d=Math.abs(ct-h); if(d<0.18) near=Math.max(near,1-d/0.18); }
  for(let pass=0;pass<3;pass++) T=T.map((p,i)=>{ if(i===0||i===n-1) return p; const a=T[i-1], c=T[i+1]; return [(a[0]+2*p[0]+c[0])/4,(a[1]+2*p[1]+c[1])/4]; });   // làm MƯỢT đường tay
  const P=T.map(p=>[p[0]+f.x,p[1]+f.y]), W0=sz*(0.2+0.12*near), hw=P.map((_,i)=>W0*Math.pow(i/(n-1),0.85)), g=_kfInkG();
  _kfRibbon(g,P,hw.map(w=>w*1.9),0,'#6a6a6a',0.30*fade);    // quầng nước mực xám nhạt (rộng, cả vệt)
  _kfRibbon(g,P,hw.map(w=>w*1.15),0.2,'#2a2a2a',0.62*fade);  // thân mực xám đậm
  _kfRibbon(g,P,hw.map(w=>w*0.55),0.45,'#050505',0.92*fade); // lõi đen đặc ở đầu
  const h=P[n-1]; _kfBlob(g,h[0],h[1],W0*(0.75+0.3*near),(tick>>2)*7+f._kfSeed,Math.atan2(h[1]-P[n-2][1],h[0]-P[n-2][0]),0.5,0.9*fade);   // mực đọng đầu nét
  ctx.save(); ctx.strokeStyle='#0b0b0b'; ctx.lineCap='round'; const s0=f._kfSeed||0;   // xơ bút khô: sợi mảnh SẮC đứt quãng chạy dọc vệt (không nhoè)
  for(let b=0;b<4;b++){ const off=(b/3-0.5)*1.5; let run=false; ctx.globalAlpha=0.55*fade; ctx.lineWidth=Math.max(0.8,sz*0.018*(0.6+_skH(s0+b*17)));
    for(let i=Math.floor(n*0.25);i<n;i++){ const q=P[Math.min(n-1,i+1)], o=P[Math.max(0,i-1)], dx=q[0]-o[0], dy=q[1]-o[1], dl=Math.hypot(dx,dy)||1, x=P[i][0]-dy/dl*hw[i]*off, y=P[i][1]+dx/dl*hw[i]*off;
      if(_skH(s0+b*31+i*7)<0.25){ if(run){ ctx.stroke(); run=false; } continue; } if(!run){ ctx.beginPath(); ctx.moveTo(x,y); run=true; } else ctx.lineTo(x,y); }
    if(run) ctx.stroke(); }
  ctx.restore(); }
// 🎮 VỆT QUÉT kiểu game đối kháng (thuỷ mặc): cung bút lông quét quanh thân về phía địch — đầu vệt (hướng đấm) đen đặc, đuôi nhạt thành nước mực xám
// ⚡ (anh 09/12 "effect bám vào đòn tấn công của nó, kiểu đánh ra vệt") VỆT ĐÒN SÁNG kiểu anime / game đối kháng: mỗi cú (trúng lẫn hụt) 1 CUNG SÁNG quét quanh thân
//    về phía địch (bám theo thân khi lao người), đầu vệt dày + trắng ở phía địch → nối thẳng vào hit spark; jab / móc đổi bên trái phải theo combo.
//    3 lớp cộng sáng (quầng xanh rộng → thân xanh nhạt → lõi trắng); cú cuối WATAAA vàng cam, dày + rộng hơn. Không shadowBlur, không mực đen (anh 01/12 bỏ mực).
function _kfStreakDraw(q,u){ const f=q.f; if(!f || f.dead) return; const sz=f.size, fin=!!q.fin, R=sz*(fin?1.3:1.08), span=fin?2.5:1.75, a=q.a, d=q.dir;
  const sweep=1-Math.pow(1-Math.min(1,q.t/3),2), tail=Math.max(0,(q.t-4)/(q.T-4)), al=Math.pow(1-u,0.5), N=24, P=[];
  const a0=a-d*span, cx=f.x+Math.cos(a)*sz*0.25, cy=f.y-sz*0.1+Math.sin(a)*sz*0.18;   // tâm cung lệch về phía địch → vệt quét RA NGOÀI thân
  for(let i=0;i<=N;i++){ const t=i/N; if(t<tail*0.95 || t>sweep) continue; const an=a0+d*span*t, r=R*(0.72+0.28*t); P.push([cx+Math.cos(an)*r,cy+Math.sin(an)*r*0.82]); }
  if(P.length<3) return; const n=P.length, W0=sz*(fin?0.34:0.22), hw=P.map((_,i)=>W0*Math.pow((i+1)/n,0.85)), C=fin?['255,140,30','255,210,110','255,252,235']:['60,140,255','160,210,255','255,255,255'];
  ctx.save(); ctx.globalCompositeOperation='lighter';
  _kfRibbon(ctx,P,hw.map(w=>w*2.0),0,`rgb(${C[0]})`,0.3*al);    // quầng rộng (glow giả)
  _kfRibbon(ctx,P,hw.map(w=>w*1.2),0.12,`rgb(${C[1]})`,0.62*al); // thân vệt
  _kfRibbon(ctx,P,hw.map(w=>w*0.5),0.35,`rgb(${C[2]})`,0.95*al); // lõi trắng
  ctx.restore(); }
function _kfSwooshDraw(q,u){ const f=q.f; if(!f || f.dead) return; const sz=f.size, R=sz*(q.fin?1.55:1.3), span=q.fin?2.6:1.9, a=q.a, d=q.dir;
  const sweep=1-Math.pow(1-Math.min(1,q.t/3),2), tail=Math.max(0,(q.t-6)/(q.T-6)), al=Math.pow(1-u,0.4), N=22, P=[];
  const a0=a-d*span, cx=f.x+Math.cos(a)*sz*0.3, cy=f.y-sz*0.12+Math.sin(a)*sz*0.2;   // tâm cung lệch về phía địch → vệt quét RA NGOÀI thân, không chìm vào ảnh
  for(let i=0;i<=N;i++){ const t=i/N; if(t<tail*0.9 || t>sweep) continue; const an=a0+d*span*t, r=R*(0.78+0.22*t); P.push([cx+Math.cos(an)*r,cy+Math.sin(an)*r*0.8]); }
  if(P.length<3) return; const n=P.length, W0=sz*(q.fin?0.46:0.34), hw=P.map((_,i)=>W0*Math.pow((i+1)/n,0.8)), g=_kfInkG();
  _kfRibbon(g,P,hw.map(w=>w*1.7),0,'#5a5a5a',0.42*al);
  _kfRibbon(g,P,hw.map(w=>w*1.1),0.2,'#1e1e1e',0.8*al);
  _kfRibbon(g,P,hw.map(w=>w*0.55),0.45,'#000',0.96*al);
  const h=P[n-1]; _kfBlob(g,h[0],h[1],W0*0.55,q.seed,a,0.6,0.85*al);
  ctx.save(); ctx.strokeStyle='#0b0b0b'; ctx.lineCap='round';   // xơ bút khô sắc
  for(let b=0;b<4;b++){ const off=(b/3-0.5)*1.6; let run=false; ctx.globalAlpha=0.6*al; ctx.lineWidth=Math.max(0.8,sz*0.016*(0.6+_skH(q.seed+b*17)));
    for(let i=Math.floor(n*0.2);i<n;i++){ const p2=P[Math.min(n-1,i+1)], o=P[Math.max(0,i-1)], dx=p2[0]-o[0], dy=p2[1]-o[1], dl=Math.hypot(dx,dy)||1, x=P[i][0]-dy/dl*hw[i]*off, y=P[i][1]+dx/dl*hw[i]*off;
      if(_skH(q.seed+b*31+i*7)<0.22){ if(run){ ctx.stroke(); run=false; } continue; } if(!run){ ctx.beginPath(); ctx.moveTo(x,y); run=true; } else ctx.lineTo(x,y); }
    if(run) ctx.stroke(); }
  ctx.restore(); }
// 💥 (anh 01/12 tối "VFX đơn giản của Tekken khi hit, chỉ hit vào đối thủ mới hiện, làm chỗ vùng va chạm") HIT SPARK kiểu Tekken:
//    loé sáng tâm (trắng → xanh nhạt) + tia nhọn toả ra + vòng sóng mỏng nở + vài tia lửa nhỏ theo hướng đấm. Cú cuối: vàng cam, to hơn. ~0.2s, không shadowBlur.
// 💥 (anh 09/12 "nâng cấp bruce lee effect cho đẹp với blender") HIT SPARK 3D dựng bằng Blender (tools/blender/hit_spark.py → fx_sheet.py):
//    gai nhọn 3D toả theo phối cảnh + VÒNG SÓNG elip vuông góc hướng đấm (sonic boom) + tia lửa văng có motion blur thật + glow. Nền đen → vẽ cộng sáng, XOAY theo góc đấm.
//    Cú thường xanh trắng 10 khung · cú cuối WATAAA vàng cam 13 khung. Ảnh chưa tải xong → vẽ bản code cũ (_kfTekkenHitCode).
const KF_HS={hit:{n:10,cols:5,src:'assets/img/bruceleecat/KF_HIT3D.webp'}, fin:{n:13,cols:5,src:'assets/img/bruceleecat/KF_FIN3D.webp'}};
for(const k in KF_HS){ const im=new Image(); im._noMask=true; im.src=KF_HS[k].src; KF_HS[k].im=im; }
function _kfTekkenHit(q,u){ const H=KF_HS[q.fin?'fin':'hit'], im=H.im; if(!(im && im.complete && im.naturalWidth)) return _kfTekkenHitCode(q,u);
  const px=im.naturalWidth/H.cols, i=Math.min(H.n-1,Math.floor(q.t*H.n/q.T)), K=(q.fin?1.15:1)*(1+Math.min(0.4,q.n*0.05)), D=q.s*2.4*K;   // ô ±1.25 đv ↔ ±1.25 × 0.8 × cỡ meme
  ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.translate(q.x,q.y); ctx.rotate(q.a); if(Math.cos(q.a)<0) ctx.scale(1,-1);   // đấm sang trái: lật dọc cho tia lửa không chúi ngược
  ctx.drawImage(im,(i%H.cols)*px,Math.floor(i/H.cols)*px,px,px,-D/2,-D/2,D,D); ctx.restore(); }
function _kfTekkenHitCode(q,u){ const x=q.x, y=q.y, s=q.s, fin=!!q.fin, K=(fin?1.6:1)*(1+Math.min(0.4,q.n*0.05)), e=1-Math.pow(1-Math.min(1,q.t/3),2), al=Math.pow(1-u,1.3);
  const C=fin?['255,250,220','255,190,60','255,120,20']:['255,255,255','190,225,255','90,160,255'];
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const R=s*0.42*K*(0.5+0.7*e), g=ctx.createRadialGradient(x,y,0,x,y,R); g.addColorStop(0,`rgba(${C[0]},${al})`); g.addColorStop(0.35,`rgba(${C[1]},${0.8*al})`); g.addColorStop(1,`rgba(${C[2]},0)`);
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,R,0,6.283); ctx.fill();   // loé tâm
  const NS=fin?12:8;
  for(let i=0;i<NS;i++){ const an=i/NS*6.283+_skH(q.seed+i*3.1)*0.5+q.a, L=s*K*(i%2?0.45:0.85)*(0.8+0.4*_skH(q.seed+i*7.3))*e*(1-0.3*u), w=s*0.055*K*(1-u), r0=s*0.12*K;
    const ca=Math.cos(an), sa=Math.sin(an), px=-sa*w, py=ca*w;
    ctx.fillStyle=`rgba(${i%3?C[1]:C[0]},${al})`; ctx.beginPath(); ctx.moveTo(x+ca*r0+px,y+sa*r0+py); ctx.lineTo(x+ca*(r0+L),y+sa*(r0+L)); ctx.lineTo(x+ca*r0-px,y+sa*r0-py); ctx.closePath(); ctx.fill(); }   // tia nhọn
  ctx.strokeStyle=`rgba(${C[1]},${0.9*al})`; ctx.lineWidth=Math.max(1,s*0.05*K*(1-u)); ctx.beginPath(); ctx.arc(x,y,s*K*(0.25+0.75*e+0.2*u),0,6.283); ctx.stroke();   // vòng sóng
  ctx.lineCap='round'; ctx.strokeStyle=`rgba(${C[0]},${al})`;
  for(let j=0;j<(fin?8:5);j++){ const an=q.a+(_skH(q.seed+j*5.7)-0.5)*1.6, d0=s*K*(0.3+1.1*e*(0.6+0.4*_skH(q.seed+j*2.3))), d1=d0+s*0.18*K; ctx.lineWidth=Math.max(1,s*0.03);
    ctx.beginPath(); ctx.moveTo(x+Math.cos(an)*d0,y+Math.sin(an)*d0); ctx.lineTo(x+Math.cos(an)*d1,y+Math.sin(an)*d1); ctx.stroke(); }   // tia lửa bay theo hướng đấm
  ctx.restore(); }
// 💥 tia mực khi TRÚNG (hit spark game đối kháng, kiểu thuỷ mặc) — (anh 01/12 tối) KHÔNG dùng nữa, giữ code để học
function _kfSparkDraw(q,u){ const g=_kfInkG(), sz=q.s, a=q.a, n=q.n, K=1+Math.min(0.8,n*0.12), grow=1-Math.pow(1-Math.min(1,q.t/4),2), al=Math.pow(1-u,0.6);
  _kfBlob(g,q.x,q.y,sz*0.13*K*(0.6+0.6*grow),q.seed,a,1.2,0.7*al,'#1a1a1a');   // chấm mực ở chỗ trúng (nhỏ — không che mặt địch)
  _kfBlob(g,q.x,q.y,sz*0.42*K*(0.7+0.5*u),q.seed+5,a,0.6,0.16*al,'#6a6a6a');     // quầng nước mực nhạt
  const NS=5+Math.min(3,n);
  for(let j=0;j<NS;j++){ const back=j>=NS-2, sp=back?Math.PI+(_skH(q.seed+j*3.1)-0.5)*1.4:(j/(NS-3)-0.5)*1.9+(_skH(q.seed+j*5.7)-0.5)*0.3, an=a+sp;   // nét bút lông toả hình nón theo hướng đấm (+2 nét ngắn ngược lại)
    const L=sz*K*(back?0.4:0.6+0.6*_skH(q.seed+j*7.3))*grow, r0=sz*(0.3+0.25*grow), x0=q.x+Math.cos(an)*r0, y0=q.y+Math.sin(an)*r0, bend=(_skH(q.seed+j*9.1)-0.5)*0.3;
    const pts=_kfArc(x0,y0,x0+Math.cos(an)*L,y0+Math.sin(an)*L,bend,8); _kfBrushPath(pts,sz*(back?0.045:0.075)*K,q.seed+j*41,1,j%2?'#2a2a2a':'#0b0b0b',0.85*al,u<0.5?2:0); }
  ctx.save(); ctx.fillStyle='#0b0b0b';   // giọt mực bắn
  for(let j=0;j<8+n;j++){ const an=a+(_skH(q.seed+j*2.9)-0.5)*2.2, d=sz*K*(0.5+1.1*_skH(q.seed+j*4.3))*(1-Math.pow(1-Math.min(1,q.t/9),2)), r=sz*(0.018+0.03*_skH(q.seed+j*6.1));
    ctx.globalAlpha=Math.max(0,1-u*1.2); ctx.beginPath(); ctx.ellipse(q.x+Math.cos(an)*d,q.y+Math.sin(an)*d+u*u*sz*0.3,r*1.5,r,an,0,Math.PI*2); ctx.fill(); }
  ctx.restore(); }
// 🥋 (anh 09/12 "làm thử" 3 đề xuất) ———————————————————————————————————————————————————
// 👤 TÀN ẢNH: mỗi cú lao đấm để lại bóng CHÍNH HÌNH Bruce (đúng khung clip lúc đó) tô VÀNG / ĐEN xen kẽ (bộ đồ Game of Death), trôi lùi ngược hướng đấm rồi mờ dần. Vẽ DƯỚI meme.
const KF_GHOST_T=14; let kfGhosts=[], _kfGhC=null;
function _kfGhostPush(f){ const V=f._kfVis; if(!V || !(f._kfPend || (f._kfAtk||0)>KF_ATK_T-10) || tick%2) return;
  f._kfGc=((f._kfGc||0)+1)%2; kfGhosts.push({f,fr:_kfFrame(f),x:V.x,y:V.y,w:V.w,h:V.h,fl:V.fl,a:f._kfLa||0,c:f._kfGc,fin:!!f._kfFinAtk,t:0}); if(kfGhosts.length>14) kfGhosts.shift(); }
function _kfGhostDraw(){ for(const g of kfGhosts){ const im=KF_V[g.fr]; if(!im || !im.complete || !im.naturalWidth || g.f.dead) continue; const u=g.t/KF_GHOST_T, w=Math.max(2,Math.round(g.w)), h=Math.max(2,Math.round(g.h));
    if(!_kfGhC) _kfGhC=document.createElement('canvas'); const c=_kfGhC; if(c.width<w) c.width=w; if(c.height<h) c.height=h; const x=c.getContext('2d');
    x.setTransform(1,0,0,1,0,0); x.globalCompositeOperation='source-over'; x.globalAlpha=1; x.clearRect(0,0,c.width,c.height);
    x.drawImage(im,0,0,w,h);   // khung GỐC (chưa lật): clip phông xanh bị khung video cắt thẳng ở MÉP TRÁI + MÉP DƯỚI
    x.globalCompositeOperation='destination-out'; let gr=x.createLinearGradient(0,0,w*0.32,0); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=gr; x.fillRect(0,0,w*0.32,h);
    gr=x.createLinearGradient(0,h*0.62,0,h); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,1)'); x.fillStyle=gr; x.fillRect(0,h*0.62,w,h*0.38);   // → bóng mờ dần ở 2 mép cắt, không thành tấm bìa
    x.globalCompositeOperation='source-atop'; x.globalAlpha=1; x.fillStyle=g.c?(g.fin?'#ff9a20':'#ffd84a'):'#000'; x.fillRect(0,0,w,h);   // bóng PHẲNG 1 màu: vàng (cú cuối vàng cam) / đen
    const d=g.f.size*0.8*Math.pow(u,0.6)+g.f.size*0.18, ox=-Math.cos(g.a)*d, oy=-Math.sin(g.a)*d*0.5;   // trôi lùi ngược hướng đấm, tách hẳn khỏi thân
    ctx.save(); if(g.c){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.8*Math.pow(1-u,1.2); } else ctx.globalAlpha=0.55*Math.pow(1-u,1.2);   // vàng = PHÁT SÁNG (cộng sáng), đen = bóng đặc
    ctx.translate(g.x+ox,g.y+oy); if(g.fl) ctx.scale(-1,1); ctx.drawImage(c,0,0,w,h,-g.w/2,-g.h/2,g.w,g.h); ctx.restore(); } }
// 🥢 CÔN NHỊ KHÚC: cú WATAAA rút côn quất 1 vòng về phía địch — VỆT do chính khúc côn quay để lại (vài bóng côn mờ cộng sáng), rồi côn mờ đi.
function _kfNunStick(x0,y0,an,L,w,al){ const ca=Math.cos(an), sa=Math.sin(an), nx=-sa*w/2, ny=ca*w/2, x1=x0+ca*L, y1=y0+sa*L;
  ctx.globalAlpha=al; ctx.fillStyle='#161616'; ctx.beginPath(); ctx.moveTo(x0+nx,y0+ny); ctx.lineTo(x1+nx,y1+ny); ctx.arc(x1,y1,w/2,an+Math.PI/2,an-Math.PI/2,true); ctx.lineTo(x0-nx,y0-ny); ctx.arc(x0,y0,w/2,an-Math.PI/2,an+Math.PI/2,true); ctx.fill();
  ctx.fillStyle='#ffd21a'; for(const q of [0.12,0.88]){ const cx=x0+ca*L*q, cy=y0+sa*L*q; ctx.beginPath(); ctx.moveTo(cx+nx-ca*w*0.35,cy+ny-sa*w*0.35); ctx.lineTo(cx+nx+ca*w*0.35,cy+ny+sa*w*0.35); ctx.lineTo(cx-nx+ca*w*0.35,cy-ny+sa*w*0.35); ctx.lineTo(cx-nx-ca*w*0.35,cy-ny-sa*w*0.35); ctx.fill(); }   // đai vàng
  ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=Math.max(1,w*0.18); ctx.beginPath(); ctx.moveTo(x0+nx*0.5,y0+ny*0.5); ctx.lineTo(x1+nx*0.5,y1+ny*0.5); ctx.stroke(); }   // ánh bóng gỗ sơn mài
function _kfNunDraw(q,u){ const f=q.f; if(!f || f.dead) return; const sz=f.size, fp=_kfFist(f)||[f.x+Math.cos(q.a)*sz*0.4,f.y-sz*0.2], d=q.dir, L=sz*0.62, w=sz*0.1;
  const sw=t=>{ const e=1-Math.pow(1-Math.min(1,t/9),3); return q.a-d*2.8+d*3.1*e; };   // quất 1 vòng ~1.0 vòng trong 9 tick, dừng hơi lố về phía địch
  const al=u<0.75?1:1-(u-0.75)/0.25, held=q.a-d*0.35+(sw(q.t)-q.a)*0.25;
  const hx=fp[0]+Math.cos(held)*L*0.15, hy=fp[1]+Math.sin(held)*L*0.15, cx=hx+Math.cos(held)*L, cy=hy+Math.sin(held)*L;   // khúc cầm (nắm ở đầu) + đầu xích
  ctx.save(); ctx.globalCompositeOperation='lighter';   // vệt quất: bóng khúc côn ở các thời điểm trước, cộng sáng vàng trắng
  for(let k=6;k>=1;k--){ const tk=q.t-k*0.7; if(tk<0) continue; const an=sw(tk); _kfNunStick(cx+Math.cos(an)*sz*0.08,cy+Math.sin(an)*sz*0.08,an,L,w*1.6,0.16*(1-k/7)*al); }
  ctx.restore(); ctx.save();
  const an=sw(q.t), ex=cx+Math.cos(an)*sz*0.08, ey=cy+Math.sin(an)*sz*0.08;
  ctx.strokeStyle='#c8c8c8'; ctx.lineWidth=Math.max(1,sz*0.022); ctx.globalAlpha=al; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(ex,ey); ctx.stroke();   // xích
  _kfNunStick(hx,hy,held,L,w,al); _kfNunStick(ex,ey,an,L,w,al); ctx.restore(); }
// 🌊 "BE WATER, MY FRIEND": lúc GỒNG HỒI MÁU, dòng nước xoắn ốc (Blender, tools/blender/kf_water.py) cuộn lên quanh thân — nửa SAU vẽ dưới meme, nửa TRƯỚC đè lên;
//    mỗi nhịp hồi máu nước dâng lên 1 đợt (phình + sáng lên).
const KF_WATER={b:{n:24,cols:6,src:'assets/img/bruceleecat/KF_WATER_back.webp'}, fr:{n:24,cols:6,src:'assets/img/bruceleecat/KF_WATER_front.webp'}};
for(const k in KF_WATER){ const im=new Image(); im._noMask=true; im.src=KF_WATER[k].src; KF_WATER[k].im=im; }
function _kfWaterDraw(part){ const H=KF_WATER[part], im=H.im; if(!(im && im.complete && im.naturalWidth)) return;
  for(const f of fighters){ if(f.type!=='bruceleecat' || f.dead || !_kfFlexing(f) || !f._kfVis) continue; const V=f._kfVis, ct=_kfClipT(f), k=Math.min(1,(ct-KF_FLEX0)/0.35)*Math.min(1,(KF_LEN-ct)/0.3);
    let pu=0; for(const h of KF_HEALS){ const d=ct-h; if(d>-0.05 && d<0.4) pu=Math.max(pu,d<0.08?(d+0.05)/0.13:1-(d-0.08)/0.32); }   // nhịp hồi máu: nước dâng
    const px=im.naturalWidth/H.cols, i=Math.floor(tick/2)%H.n, sc=(0.85+0.15*Math.min(1,k*1.5))*(1+0.1*pu), Dw=V.w*1.35*sc, Dh=V.h*1.12*sc, cy=V.y+V.h*0.04-pu*V.h*0.04;
    ctx.save(); ctx.globalAlpha=k; ctx.drawImage(im,(i%H.cols)*px,Math.floor(i/H.cols)*px,px,px,V.x-Dw/2,cy-Dh/2,Dw,Dh);
    if(pu>0){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.35*pu*k; ctx.drawImage(im,(i%H.cols)*px,Math.floor(i/H.cols)*px,px,px,V.x-Dw/2,cy-Dh/2,Dw,Dh); }
    ctx.restore(); } }
function _kfDrawOver(){ _kfWaterDraw('fr');   // 🌊 nửa nước trước mặt (đè lên meme)
  // (anh 01/12 tối "bỏ effect đen, khó nhìn") không còn vệt mực bám nắm đấm / vệt quét / tia mực / ensō / khói mực — chỉ còn hit spark kiểu Tekken lúc trúng
  for(const q of kfFx){ const u=q.t/q.T;
    if(q.k==='hit' || q.k==='whiff'){ const wf=q.k==='whiff', g=_kfInkG(), fin=!!q.fin, n=q.n||1, sz=q.s||46*W/480, a=q.a;   // 🖌️ LUỒNG MỰC bút lông phóng từ nắm đấm
      const x0=wf?q.x-Math.cos(a)*sz*0.5:q.x0, y0=wf?q.y-Math.sin(a)*sz*0.5:q.y0, L=wf?sz*2.2:q.L, N=22, bend=((n%2)?1:-1)*(fin?0.06:0.11);
      const x1=x0+Math.cos(a)*L, y1=y0+Math.sin(a)*L, pts=_kfArc(x0,y0,x1,y1,bend*1.6,N), w=wf?sz*0.4:sz*(fin?1.3:0.55+0.07*n), nx=-Math.sin(a), ny=Math.cos(a);
      const head=N*(1-Math.pow(1-Math.min(1,q.t/4),2)), tail=N*Math.pow(Math.max(0,(q.t-5)/(q.T-5)),0.75), al=0.92*Math.pow(1-u,0.45);
      if(false) for(let b=0;b<7;b++){ const o=(b/6-0.5)*w*0.8, hs=_skH(q.seed+b*7.7), sp=_kfArc(x0+nx*o*0.25,y0+ny*o*0.25,x1+nx*o*0.5,y1+ny*o*0.5,bend*1.6*(1+0.25*(b-3)/3),N);   // 🖌️ nhiều SỢI mực song song (có khe hở) = nét cọ quét
        _kfStream(g,sp,w*(0.2+0.16*hs)*(1+0.3*u),q.seed+b*53,tail+hs*2,Math.max(0,head-hs*2.5),al*(0.75+0.25*hs),0.55+0.15*hs); }
   // xơ bút khô sắc ở nửa đuôi
      if(false) for(let j=0;j<(fin?9:5);j++){ const tt=(j+0.5)/(fin?9:5), ii=Math.min(N,Math.floor(tail+(head-tail)*tt)), p=pts[ii], dr=(u-0.25)*sz*0.9;   // tan thành sương mực
        _kfBlob(g,p[0]-Math.sin(a)*dr*(j%2?1:-1)*0.6,p[1]+Math.cos(a)*dr*(j%2?1:-1)*0.6-dr*0.3,w*(0.22+0.5*(u-0.25)),q.seed+j*31,a,0.3,0.45*(1-u)); }
      if(false){ const hp=pts[N]; ctx.save(); ctx.fillStyle='#0b0b0b';   // giọt mực bắn ra từ ĐẦU luồng
        for(let j=0;j<(fin?14:6);j++){ const sp=(_skH(q.seed+j*9.7)-0.5)*1.4, v=sz*(0.5+1.4*_skH(q.seed+j*3.9)), k=(q.t-3)/(q.T-3), d=v*(1-Math.pow(1-Math.min(1,k*2),2)), dr=sz*(0.02+0.035*_skH(j*5.3+q.seed));
          ctx.globalAlpha=Math.max(0,1-k*1.3); ctx.beginPath(); ctx.ellipse(hp[0]+Math.cos(a+sp)*d,hp[1]+Math.sin(a+sp)*d+k*k*sz*0.4,dr*1.6,dr,a+sp,0,Math.PI*2); ctx.fill(); }
        ctx.restore(); }
      if(fin){ const R=sz*1.35, cx=q.bx, cy=q.by, sweep=Math.min(1,q.t/9), M=64, A0=a+Math.PI*0.6, m=Math.floor(M*sweep), fade=Math.pow(1-u,0.8);   // ⭕ cú cuối: ENSŌ bút lông quanh CHÍNH Bruce Lee
        const pt=(t,off)=>{ const an=A0+t*Math.PI*1.8, r=R*(1+0.04*Math.sin(t*7))+off; return [cx+Math.cos(an)*r,cy+Math.sin(an)*r*0.92]; };
        if(m>1){ const hw=t=>sz*(0.2*Math.pow(Math.max(0,1-t/0.55),0.8)), mm=Math.min(m,Math.floor(M*0.55));
          if(mm>1){ g.globalAlpha=0.88*fade; g.fillStyle='#0b0b0b'; g.beginPath(); for(let i=0;i<=mm;i++){ const t=i/M, p=pt(t,hw(t)); i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]); }
            for(let i=mm;i>=0;i--){ const t=i/M, p=pt(t,-hw(t)); g.lineTo(p[0],p[1]); } g.closePath(); g.fill(); }
          g.strokeStyle='#0b0b0b'; g.lineCap='round'; g.lineJoin='round';
          for(let b=0;b<6;b++){ const off=(b-2.5)*sz*0.06, stop=0.6+0.4*_skH(b*7+q.seed); let run=false; g.globalAlpha=0.8*fade; g.lineWidth=sz*(0.02+0.016*_skH(b*3+q.seed));
            for(let i=Math.floor(M*0.3);i<=m;i++){ const t=i/M; if(t>stop) break; const gap=t>0.5 && _skH(q.seed+b*97+Math.floor(i/3)*13)<(t-0.5)*1.2, p=pt(t,off*(0.6+0.8*t));
              if(gap){ if(run){ g.stroke(); run=false; } continue; } if(!run){ g.beginPath(); g.moveTo(p[0],p[1]); run=true; } else g.lineTo(p[0],p[1]); }
            if(run) g.stroke(); } }
        g.globalAlpha=1; }
      continue; }
    if(q.k==='sl'){ _kfStreakDraw(q,u); continue; }   // ⚡ vệt đòn sáng
    if(q.k==='nun'){ _kfNunDraw(q,u); continue; }   // 🥢 côn nhị khúc cú WATAAA
    if(q.k==='tk'){ _kfTekkenHit(q,u); continue; }
    if(q.k==='combo'){ _kfCombo(q.x,q.y,q.n,q.fin,u); continue; }
    if(q.k==='chi'){ continue; const f=q.f; if(f.dead) continue; const s=f.size, al=u<0.7?1:1-(u-0.7)/0.3, g=_kfInkG();   // 🐉 khói mực xoáy bay lên quanh thân
      for(let r=0;r<2;r++) for(let i=0;i<14;i++){ const t=i/14; if(t>u*1.8) break; const ang=t*Math.PI*2.4+r*Math.PI+q.n, x=f.x+Math.cos(ang)*s*(0.95-0.35*t), y=f.y+s*0.9-t*s*2.6-u*s*0.4;
        _kfBlob(g,x,y,s*(0.16-0.07*t)*(0.8+0.4*u),q.n*5+r*19+i*7,ang,0.3,0.34*al*(1-t*0.4)); }
      continue; } }
  _kfInkFlush(); }
