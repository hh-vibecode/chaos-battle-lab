// ==================== 😼 THE SUPREME ARBITER — "Kneel before my paw." ====================
// Không tự đánh, di chuyển như meme bình thường. Đang ở CAO HƠN (y nhỏ hơn) ≥1 địch → ĐỘ TỰ MÃN tăng dần
// (0→100 trong SA_SMUG_UP tick), đứng thấp hơn mọi địch → tụt dần. Tự mãn càng cao → TRỌNG LỰC cả sàn càng nặng:
// mọi địch (meme + quân triệu hồi có máu) mất máu mỗi 0.5s, dame/giây = SA_DPS_K × điểm tự mãn (1.0). Làm chậm tính riêng: +3%/giây trên đầu (xem _saSlowMul).
// Thắng (Solo 1vs1): sét đánh dọc sau lưng, camera áp sát khuôn mặt khinh khỉnh, xung quanh tối chỉ mặt nó sáng, "Pathetic."
const SA_SMUG_UP=600, SA_SMUG_DOWN=1200,   // điểm CAO NGẠO: tăng 0→100 trong 600 tick khi ở trên; bằng/dưới thì tụt dần, chậm bằng 1/2 lúc tăng
      SA_SLOW_MAX=0.5, SA_SLOW_STEP=0.03, SA_HIT_SLOW=0.015, SA_DPS_K=1.0, SA_DMG_EVERY=30;   // dame/giây = SA_DPS_K × điểm cao ngạo, chia mỗi SA_DMG_EVERY tick
const SA_FACE={x:0.647, y:0.146};   // tâm mặt trong ảnh đại diện (tỉ lệ theo khung ảnh)
let saWin=null, saBolts=[]; const SA_WIN_Z=5;
function _saFoes(f){ return [...fighters.filter(o=>o.team!==f.team && !o.dead), ..._summonFoes(f.team)]; }
function _saG(f){ return Math.max(0,Math.min(1,(f._saSmug||0)/100)); }
// độ nặng trọng lực đang đè lên u = mức tự mãn cao nhất của các Arbiter KHÁC phe còn sống
function _saGravOn(u){ let g=0; if(!u) return 0; for(const f of fighters){ if(f.type==='supremearbiter' && !f.dead && !f._mwErased && f.team!==u.team && f.y < u.y-f.size*0.5) g=Math.max(g,_saG(f)); } return g; }
// 🐢 làm chậm: mỗi giây Arbiter đứng trên đầu con nào là con đó +SA_SLOW_STEP chậm, cộng dồn giữ nguyên (không tụt), tối đa SA_SLOW_MAX
function _saSlowMul(u){ if(!u || !(u._saSlw>0)) return 1; for(const f of fighters){ if(f.type==='supremearbiter' && !f.dead && !f._mwErased && f.team!==u.team && f._saOnSpot) return 1-u._saSlw; } return 1; }   // chỉ chậm khi Supreme Cat ĐANG đứng trong spotlight
// 🔊 nhạc cao ngạo: lặp suốt lúc Arbiter còn sống, âm lượng = điểm cao ngạo (0 → im, đầy → to nhất)
let _saSfx=null;
function _saSoundTick(){
  let g=-1; for(const f of fighters) if(f.type==='supremearbiter' && !f.dead && !f._mwErased) g=Math.max(g,_saG(f));
  if(g<0){ if(_saSfx){ _stopLoopAudio(_saSfx); _saSfx=null; } return; }
  if(!_saSfx){ const a=AUDIO_SAMPLES['sa_phase1']; if(!a) return;
    try{ const c=a.cloneNode(); c.loop=true; c.volume=0; _mixRoute(c); c.play().catch(()=>{}); _saSfx=c; }catch(e){ return; } }
  try{ _saSfx.volume=Math.max(0,Math.min(1,g)); }catch(e){}
}
// 🔦 SPOTLIGHT: hiện ngẫu nhiên ở 1/3 TRÊN của sàn. Arbiter đi thẳng tới, đứng vào là đứng YÊN farm cao ngạo
//    như cũ (ở trên địch → tăng, không thì tụt). Có địch (cả quân triệu hồi) đứng CAO HƠN nó lúc đang đứng trong
//    spotlight → mất SẠCH điểm cao ngạo, spotlight tắt, đi lại bình thường; SA_SPOT_RE giây sau mới có spotlight mới.
const SA_SPOT_RE=2;
function _saNewSpot(f){ const m=f.size*1.3; return { x:W*0.1+Math.random()*W*0.8, y:m+Math.random()*Math.max(1,H/3-m), r:f.size*1.35, born:tick }; }
function _saTick(){
  for(const f of fighters){ if(f.type!=='supremearbiter' || f.dead) continue;
    const foes=_saFoes(f);
    if(!f._saSpot && (f._saSpotT=(f._saSpotT||0)-1)<=0){ f._saSpot=_saNewSpot(f); playSample('sa_spot_on',0.75); }   // 🔦 tiếng bật đèn sân khấu
    const sp=f._saSpot, _wasOn=!!f._saOnSpot; f._saOnSpot=!!sp && Math.hypot(sp.x-f.x,sp.y-f.y)<sp.r*0.5;
    if(f._saOnSpot && !_wasOn) playSample('sa_menacing',1.0);   // ゴゴゴ bước vào spotlight: tiếng 'menacing' kiểu JoJo
    if(f._saOnSpot && foes.some(u=>u.y < f.y-f.size*0.12)){   // ⬆️ bị địch đứng cao hơn → mất hết (ngưỡng nhỏ: spotlight sát trần thì địch dí sát trần vẫn tính là cao hơn)
      f._saSpotOff={x:sp.x,y:sp.y,r:sp.r,t:tick}; f._saSpot=null; f._saOnSpot=false; f._saSpotT=SA_SPOT_RE*_egTps(); f._saSmug=0; f._saAbove=false; for(const u of foes) u._saSlw=0; }   /* mất spotlight → địch hết chậm, về tốc độ thường */
    let above=false;
    if(f._saOnSpot){
      for(const u of foes) if(f.y < u.y-f.size*0.5){ above=true; u._saSlw=Math.min(SA_SLOW_MAX,(u._saSlw||0)+SA_SLOW_STEP/_egTps()); }
      f._saSmug=Math.max(0,Math.min(100,(f._saSmug||0)+(above?100/SA_SMUG_UP:-100/SA_SMUG_DOWN)));
    }
    f._saAbove=above;
    const g=_saG(f);
    if(--f._saCD>0) continue; f._saCD=SA_DMG_EVERY;
    if(g<0.02) continue;
    const dmg=Math.max(1,Math.round((f._saSmug||0)*SA_DPS_K*SA_DMG_EVERY/60));   // dame/giây = 1.0 × điểm cao ngạo (anh chốt 30/10: đầy = 100/s): 50 → 50/s, đầy 100 → 100/s (50 mỗi nhịp 0.5s)   // 4, 7, 10, 13… (đầy tự mãn = 20 nấc → 64)
    for(const u of foes){ if(!(f.y < u.y-f.size*0.5)) continue;   // ⬇️ chỉ địch đang ở BÊN DƯỚI nó mới bị trọng lực đè mất máu
      if(fighters.includes(u)) u.takeDamage(dmg, f, false, true, '⬇️', null, true); else _summonTakeDamage(u, dmg, f, false, true, '⬇️', null);
      u._saSlw=Math.min(SA_SLOW_MAX,(u._saSlw||0)+SA_HIT_SLOW); }   // 🐢 mỗi lần bị trọng lực đè trúng: chậm thêm 1.5% (chung trần 50%)
  }
}
// 🌌 ÁP LỰC kiểu "nhân vật mạnh" trong anime (Haki / JoJo "ゴゴゴ"): sàn sẫm + tối dần mép; quanh Arbiter: hào quang
//    tím đen bốc như lửa bám theo thân (3 lớp: viền tối → tím rực → lõi trắng tím), tia năng lượng bay lên, điện tím
//    lách tách khi cao ngạo cao, sóng áp lực dội ra; tự mãn cao thì thêm đường tập trung (集中線). KHÔNG nứt sàn / đá vụn.
//    Dưới chân địch ở BÊN DƯỚI: bóng lõm + vòng áp lực; thân bị ép bẹp (hook scaleX/scaleY trong Fighter.draw).
//    Spotlight 🔦 vẽ ở _saDrawSpot. Chữ "ゴゴゴ" vẽ ĐÈ lên trên ở _saDrawOver.
function _saDrawSpot(sp,a,R){
  if(a<=0.01) return;
  const fy=sp.y+R*0.9, rx=sp.r, ry=sp.r*0.4;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  // chùm sáng rọi xiên từ mép trên xuống
  const tx=sp.x+R*0.9, bg=ctx.createLinearGradient(tx,-20,sp.x,fy);
  bg.addColorStop(0,`rgba(255,236,190,${0.02*a})`); bg.addColorStop(1,`rgba(255,236,190,${0.16*a})`);
  ctx.fillStyle=bg; ctx.beginPath(); ctx.moveTo(tx-R*0.25,-20); ctx.lineTo(tx+R*0.25,-20); ctx.lineTo(sp.x+rx,fy); ctx.ellipse(sp.x,fy,rx,ry,0,0,Math.PI); ctx.closePath(); ctx.fill();
  // hạt bụi lơ lửng trong chùm sáng
  ctx.fillStyle=`rgba(255,245,215,${0.5*a})`;
  for(let k=0;k<7;k++){ const ph=(tick*0.004+_hmHash(k,3.1))%1, yy=fy-ph*(fy+20), q=yy<fy?(yy+20)/(fy+20):1, xx=tx+(sp.x-tx)*q+(_hmHash(k+7,3.1)-0.5)*(R*0.5+rx*2*q)*0.8+Math.sin(tick*0.03+k)*3;
    ctx.globalAlpha=Math.sin(ph*Math.PI); ctx.beginPath(); ctx.arc(xx,yy,1.1+0.9*_hmHash(k+3,3.1),0,Math.PI*2); ctx.fill(); }
  ctx.globalAlpha=1;
  // vòng sáng trên sàn
  ctx.save(); ctx.translate(sp.x,fy); ctx.scale(1,ry/rx);
  const fg=ctx.createRadialGradient(0,0,0,0,0,rx*1.15); fg.addColorStop(0,`rgba(255,244,214,${0.42*a})`); fg.addColorStop(0.8,`rgba(255,226,160,${0.26*a})`); fg.addColorStop(1,'rgba(255,210,130,0)');
  ctx.fillStyle=fg; ctx.beginPath(); ctx.arc(0,0,rx*1.15,0,Math.PI*2); ctx.fill(); ctx.restore();
  ctx.strokeStyle=`rgba(255,230,170,${0.55*a})`; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(sp.x,fy,rx,ry,0,0,Math.PI*2); ctx.stroke();
  ctx.restore();
}
// 🔥 HÀO QUANG KIỂU ANIME: quầng lửa tím ÔM THEO DÁNG con mèo (cắt từ chính sprite của nó, làm nhoè sẵn 3 cỡ) — lớp ngoài
//    kéo dài lên trên + phập phồng như lửa cháy; lưỡi lửa mềm cong uốn lượn bốc từ mép người lên rồi tách ra tan dần; sao lấp lánh bay lên
function _saAuraSil(L){ const im=L.img; if(!im) return null; const key='_saSil_'+L.sx+'_'+L.sy+'_'+L.sw+'_'+L.sh; if(im[key]) return im[key];
  const pad=Math.round(Math.max(L.sw,L.sh)*0.18), w=L.sw+pad*2, h=L.sh+pad*2, out=[];
  for(const [blur,col] of [[pad*0.55,'#05000b'],[pad*0.3,'#2a0650'],[pad*0.12,'#c43cff']]){ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d');
    x.filter=`blur(${Math.max(1,blur|0)}px)`; x.drawImage(im,L.sx,L.sy,L.sw,L.sh,pad,pad,L.sw,L.sh); x.filter='none';
    x.globalCompositeOperation='source-in'; x.fillStyle=col; x.fillRect(0,0,w,h); out.push(c); }
  return im[key]={layers:out, pad, w, h}; }
// 👹 PHÁP TƯỚNG ÁC QUỶ: sợi đen bốc lên từ người Supreme Cat rồi tích tụ dần thành cái đầu quỷ khổng lồ sau lưng (bờm tua tủa,
//    mày xếch, hàm răng nanh, tua nhớt rủ xuống ôm lấy con mèo) — càng cao ngạo càng hiện rõ; đủ hình thì 2 mắt xếch rực tím + gân sáng.
//    Mất cao ngạo → các sợi rã ra, rút ngược về người con mèo. Khuôn mẫu sợi (toạ độ chuẩn hoá, 1 = cỡ đầu) dựng 1 lần.
// 👹 MẶT QUỶ (ảnh tham khảo user gửi, đã tách nền: lớp NÉT MỰC đen + lớp MẮT / VỆT SÁNG đổi xanh lá → tím).
//    Hiện dần từ hàm răng lên tới bờm (10 bước dựng sẵn, có nhiễu cho lởm chởm như khói tụ lại) khi cao ngạo tăng;
//    hạt đen li ti + tia đen nhỏ bốc lên chậm từ người mèo tụ vào; mặt gợn sóng như khói (bờm lay mạnh, hàm gần như đứng yên);
//    mắt tím bừng sáng sau cùng. Vẽ ngoài khung sàn → tràn ra ngoài được.
const SA_DEMON_INK=new Image(); SA_DEMON_INK.src='assets/img/supremearbiter/SA_DEMON_INK.webp';
const SA_DEMON_GLOW=new Image(); SA_DEMON_GLOW.src='assets/img/supremearbiter/SA_DEMON_GLOW.webp';
const SA_DEMON_K=10; let _saDemonStages=null;
function _saDemonBuild(){ if(_saDemonStages) return _saDemonStages; const im=SA_DEMON_INK; if(!im.complete || !im.naturalWidth) return null;
  const w=600, h=Math.round(600*im.naturalHeight/im.naturalWidth), base=document.createElement('canvas'); base.width=w; base.height=h; const bx=base.getContext('2d'); bx.drawImage(im,0,0,w,h);
  const src=bx.getImageData(0,0,w,h).data, tau=new Float32Array(w*h);
  const vn=(x,y,c)=>{ const X=x/c, Y=y/c, xi=Math.floor(X), yi=Math.floor(Y), u=X-xi, v=Y-yi, su=u*u*(3-2*u), sv=v*v*(3-2*v), a=_hmHash(xi,yi+c), b=_hmHash(xi+1,yi+c), c2=_hmHash(xi,yi+1+c), d=_hmHash(xi+1,yi+1+c); return (a+(b-a)*su)+((c2+(d-c2)*su)-(a+(b-a)*su))*sv; };
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const n=0.65*vn(x,y,22)+0.35*vn(x,y,7); tau[y*w+x]=(1-y/h)*0.78+n*0.22; }   // nhiễu MỊN → tụ lại như khói, không vỡ ô vuông   // dưới (răng) hiện trước, trên (bờm) sau
  const out=[]; for(let k=1;k<=SA_DEMON_K;k++){ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'), id=x.createImageData(w,h), d=id.data, th=k/SA_DEMON_K;
    for(let i=0;i<w*h;i++){ const m=Math.max(0,Math.min(1,(th-tau[i])/0.08)); if(m<=0) continue; const j=i*4; d[j]=src[j]; d[j+1]=src[j+1]; d[j+2]=src[j+2]; d[j+3]=src[j+3]*m; }
    x.putImageData(id,0,0); out.push(c); }
  return _saDemonStages=out; }
function _saWavy(img,x,y,w,h,t,amp,alpha){ const N=36, sh=img.height/N, dh=h/N;   // vẽ theo lát ngang lệch sóng → gợn như khói (lát trên lay mạnh hơn)
  ctx.globalAlpha=alpha; for(let i=0;i<N;i++){ const k=Math.pow(1-i/N,1.4), off=(Math.sin(t*1.5+i*0.42)+0.5*Math.sin(t*2.7+i*0.9))*amp*k; ctx.drawImage(img,0,i*sh,img.width,sh+0.6,x+off,y+i*dh,w,dh+0.6); } ctx.globalAlpha=1; }
function _saDrawDemon(f,L,gf,t){
  const P=Math.max(0,Math.min(1,(gf-0.06)/0.74)); if(P<=0.001) return;
  const cx=f.x, fy=f.y+L.dh/2, top=fy-L.dh*0.85, Dw=L.dh*2.15*1.1, Dh=L.dh*2.15*(SA_DEMON_INK.naturalHeight||1106)/(SA_DEMON_INK.naturalWidth||928), x0=cx-Dw/2, y0=fy-L.dh*0.95-Dh;
  ctx.save();
  // ⚫ hạt đen li ti + tia đen nhỏ bốc lên TỪ TỪ từ người mèo, trôi lên tụ vào mặt quỷ
  const n=Math.round(50+90*Math.min(1,P*1.6));
  for(let i=0;i<n;i++){ const sp=0.1+0.09*_hmHash(i,40), ph=(t*sp+_hmHash(i,41))%1, sx=cx+(_hmHash(i,42)-0.5)*L.dw*0.9, sy=top+L.dh*0.3;
    const tx=cx+(_hmHash(i,43)-0.5)*Dw*0.75, ty=y0+Dh*(0.2+0.75*_hmHash(i,44)), e=ph*ph*(3-2*ph), wob=Math.sin(t*1.3+i)*L.dw*0.1*Math.sin(ph*Math.PI);
    const x=sx+(tx-sx)*e+wob, y=sy+(ty-sy)*e, a=0.8*Math.sin(Math.min(1,ph*1.12)*Math.PI)*Math.min(1,0.4+P);
    if(i%4===0){ ctx.strokeStyle=`rgba(6,3,10,${a})`; ctx.lineWidth=0.8; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-wob*0.05,y+4+5*_hmHash(i,46)); ctx.stroke(); }   // tia đen nhỏ
    else { ctx.fillStyle=`rgba(6,3,10,${a})`; ctx.beginPath(); ctx.arc(x,y,0.45+0.8*_hmHash(i,45),0,Math.PI*2); ctx.fill(); } }
  // mặt quỷ hiện dần (chuyển mượt giữa 2 bước liền kề)
  const S=_saDemonBuild(); if(S){ const fk=P*SA_DEMON_K, k0=Math.floor(fk), fr=fk-k0, amp=L.dw*0.05;
    if(k0>=1) _saWavy(S[Math.min(SA_DEMON_K,k0)-1],x0,y0,Dw,Dh,t,amp,1);
    if(k0<SA_DEMON_K && fr>0.01) _saWavy(S[k0],x0,y0,Dw,Dh,t,amp,fr); }
  // 👁️ mắt + vệt sáng TÍM bừng lên sau cùng, phập phồng
  const ea=Math.max(0,Math.min(1,(P-0.7)/0.25)); if(ea>0 && SA_DEMON_GLOW.naturalWidth){ ctx.globalCompositeOperation='lighter'; const fl=0.82+0.18*Math.sin(t*6)*Math.sin(t*2.3);
    _saWavy(SA_DEMON_GLOW,x0,y0,Dw,Dh,t,L.dw*0.05,ea*fl);
    _saWavy(SA_DEMON_GLOW,x0-Dw*0.02,y0-Dh*0.02,Dw*1.04,Dh*1.04,t,L.dw*0.05,0.35*ea*fl);   // loé sáng mờ quanh
    ctx.globalCompositeOperation='source-over'; }
  ctx.restore(); }
function _saDrawAura(f,gf){
  const L=f._lastSprite, t=tick/60; if(!L || !L.dw) return;
  const S=_saAuraSil(L); if(!S) return;
  const k=L.dw/L.sw, W2=S.w*k, H2=S.h*k, fx=f.x, fy=f.y+L.dh/2, fl=(L.fl||L.flip), cx=fx;
  ctx.save();
  // 🌑 vũng bóng tối dưới chân, loang rộng dần theo cao ngạo
  { const g=ctx.createRadialGradient(fx,fy,0,fx,fy,L.dw*(0.8+0.6*gf)); g.addColorStop(0,`rgba(6,0,14,${0.7*gf})`); g.addColorStop(0.6,`rgba(30,0,55,${0.35*gf})`); g.addColorStop(1,'rgba(30,0,55,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(fx,fy,L.dw*(0.8+0.6*gf),L.dw*(0.22+0.12*gf),0,0,Math.PI*2); ctx.fill(); }
  // 3 lớp hào quang theo dáng: khói đen ngoài cùng → tím thẫm → viền rực tím hồng sát thân
  const LAY=[[1.34,1.6,0.9,'source-over'],[1.17,1.32,0.85,'source-over'],[1.07,1.12,0.7,'lighter']];
  S.layers.forEach((c,i)=>{ const [sx,sy,al,op]=LAY[i], flk=1+0.05*Math.sin(t*8+i*1.7)+0.03*Math.sin(t*21+i), wob=Math.sin(t*4+i)*L.dw*0.015;
    const ws=W2*(1+(sx-1)*gf), hs=H2*(1+(sy-1)*gf)*flk;
    ctx.save(); ctx.globalCompositeOperation=op; ctx.globalAlpha=al*Math.min(1,gf*1.3); ctx.translate(fx+wob,fy+S.pad*k*0.4); if(fl) ctx.scale(-1,1); ctx.drawImage(c,-ws/2,-hs,ws,hs); ctx.restore(); });
  // ✦ tàn tro tím đỏ bay lên
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<Math.round(6+10*gf);i++){ const ph=(t*0.5+_hmHash(i,4.4))%1, x=cx+(_hmHash(i,6.6)-0.5)*L.dw*1.5+Math.sin(t*2+i)*5, y=fy-ph*L.dh*1.7, r=(1+1.6*_hmHash(i,1.1))*(1-ph*0.5), a=Math.sin(ph*Math.PI)*gf;
    ctx.fillStyle=`rgba(${200+50*_hmHash(i,2.9)|0},${40+40*_hmHash(i,3.9)|0},${180+60*_hmHash(i,5.1)|0},${0.85*a})`; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
}
function _saDrawGravity(){
  let g=0; for(const f of fighters) if(f.type==='supremearbiter' && !f.dead && !f._mwErased) g=Math.max(g,_saG(f));
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip();   // chỉ trong lòng sàn
  if(g>=0.03){ ctx.fillStyle=`rgba(22,6,34,${0.24*g})`; ctx.fillRect(0,0,W,H);
    const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.3,W/2,H/2,Math.max(W,H)*0.75);   // tối dần mép
    vg.addColorStop(0,'rgba(8,0,16,0)'); vg.addColorStop(1,`rgba(8,0,16,${0.5*g})`); ctx.fillStyle=vg; ctx.fillRect(0,0,W,H); }
  for(const f of fighters){ if(f.type!=='supremearbiter' || f.dead) continue;   // 🔦 spotlight: hiện dần lúc mới có, tắt phụt khi bị đứng cao hơn
    if(f._saSpot) _saDrawSpot(f._saSpot, Math.min(1,(tick-f._saSpot.born)/20), f.size);
    const off=f._saSpotOff; if(off && tick-off.t<18) _saDrawSpot(off, (1-(tick-off.t)/18)*(((tick-off.t)>>1)%2?0.35:1), f.size); }
  for(const f of fighters){ if(f.type!=='supremearbiter' || f.dead) continue; const gf=_saG(f); if(gf<0.03) continue;
    const R=f.size, cx=f.x, fy=f.y+R*0.9;
    // 集中線: nêm đen mảnh từ ngoài mép chĩa vào Arbiter (đổi mỗi 3 tick cho có cảm giác giật)
    if(gf>0.45){ const fa=(gf-0.45)/0.55, seed=Math.floor(tick/3), far=Math.max(W,H)*1.2;
      ctx.fillStyle=`rgba(6,0,12,${0.35*fa})`;
      for(let k=0;k<44;k++){ const a=k/44*Math.PI*2+(_hmHash(k,seed)-0.5)*0.12, near=R*(3.2+2.5*_hmHash(k+50,seed)), w=0.012+0.02*_hmHash(k+90,seed);
        ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*near, f.y+Math.sin(a)*near); ctx.lineTo(cx+Math.cos(a-w)*far, f.y+Math.sin(a-w)*far); ctx.lineTo(cx+Math.cos(a+w)*far, f.y+Math.sin(a+w)*far); ctx.closePath(); ctx.fill(); } }
    // sóng áp lực dội ra khắp sàn
    for(let k=0;k<3;k++){ const ph=((tick+k*22)%66)/66, rr=R*(0.8+11*ph);
      ctx.strokeStyle=`rgba(225,195,255,${(1-ph)*0.55*gf})`; ctx.lineWidth=3.2*(1-ph)+0.8;
      ctx.beginPath(); ctx.ellipse(cx,fy,rr,rr*0.42,0,0,Math.PI*2); ctx.stroke();
      ctx.strokeStyle=`rgba(40,0,70,${(1-ph)*0.35*gf})`; ctx.lineWidth=6*(1-ph)+1;
      ctx.beginPath(); ctx.ellipse(cx,fy,rr*0.96,rr*0.4,0,0,Math.PI*2); ctx.stroke(); }
    _saDrawAura(f,gf);
    for(const u of _saFoes(f)) if(f.y < u.y-f.size*0.5) _saDrawPressed(u,gf); }   // bóng lõm / ép bẹp chỉ hiện ở địch bên dưới
  ctx.restore();
  for(const f of fighters){ if(f.type!=='supremearbiter' || f.dead) continue; const gf=_saG(f); if(gf>=0.03 && f._lastSprite && f._lastSprite.dw) _saDrawDemon(f,f._lastSprite,gf,tick/60); }   // 👹 pháp tướng vẽ NGOÀI vùng cắt của sàn → tràn ra ngoài sàn được
}
// 😼🌀 NHOÈ ÁP LỰC (anh thích motion blur 29/10): con nào đang bị Supreme đè (đứng trong spotlight) thì càng CHẬM càng NHOÈ —
//   vùng quanh nó nhoè theo hướng đang chạy + kéo trĩu xuống (dán lại mép mềm, không lộ khung); cả khung hình nhoè DỌC nhẹ theo áp lực lớn nhất.
//   Độ nhoè tỉ lệ đúng mức chậm _saSlw (0 → SA_SLOW_MAX). Bộ lọc: VfxGL.fx.motionBlur (pixi-filters).
let _saBlurTmp=null;
// 😼💥 MÀN HÌNH VỠ (anh yêu cầu 29/10 — ngoại lệ của luật "không VFX nứt": đây là KÍNH MÀN HÌNH vỡ, không phải nứt mặt sàn):
//   cao ngạo chạm ĐỈNH (100%) → 2s sau mới nứt (+ tiếng vỡ), rồi MỖI VÒNG SÓNG AURA nứt lan thêm 1 vòng ra khắp màn hình (cắt cả chữ UI, mép sàn, khung);
//   giữ đỉnh → ~1s 1 MẢNH NHỎ (chụp đúng hình đang hiện ở đó) bong ra rơi xuống, chỗ cũ thành LỖ ĐEN; mất đỉnh → nứt + lỗ mờ dần, lành lại.
//   Toạ độ = điểm ảnh của canvas (vẽ sau cùng, ngoài camera) nên đè lên mọi thứ kể cả UI.
let saShatter=null; const SA_SHATTER_WAIT=120, SA_WAVE_EVERY=22;   // đợi 2s sau khi chạm max · mỗi vòng sóng aura (22 tick, xem _saDrawGravity) nứt lan thêm 1 vòng
function _saShatterBuild(cx,cy,cw,ch,sc){ const R=[], N=13, maxL=Math.hypot(cw,ch);
  for(let i=0;i<N;i++){ let a=i/N*Math.PI*2+(Math.random()-0.5)*0.35, x=cx, y=cy, d=0; const pts=[[x,y,0]];
    while(d<maxL && x>-40 && y>-40 && x<cw+40 && y<ch+40){ const L=(18+Math.random()*30)*sc; a+=(Math.random()-0.5)*0.32; x+=Math.cos(a)*L; y+=Math.sin(a)*L; d+=L; pts.push([x,y,d]); }
    R.push(pts); }
  const at=(pts,r)=>{ for(let k=1;k<pts.length;k++) if(pts[k][2]>=r){ const p=pts[k-1], q=pts[k], u=(r-p[2])/((q[2]-p[2])||1); return [p[0]+(q[0]-p[0])*u, p[1]+(q[1]-p[1])*u]; } return pts[pts.length-1].slice(0,2); };
  const rings=[55,120,210,330,480,680].map(v=>v*sc), ringSeg=[];
  rings.forEach((r,j)=>{ for(let i=0;i<N;i++){ if(Math.random()<0.25) continue; const A=at(R[i],r*(0.9+Math.random()*0.2)), B=at(R[(i+1)%N],r*(0.9+Math.random()*0.2)), mx=(A[0]+B[0])/2+(Math.random()-0.5)*14*sc, my=(A[1]+B[1])/2+(Math.random()-0.5)*14*sc;
    ringSeg.push({pts:[A,[mx,my],B], r}); } });
    const spl=Array.from({length:26},()=>{ const a=Math.random()*Math.PI*2, r0=(6+Math.random()*30)*sc, L=(8+Math.random()*26)*sc; return [[cx+Math.cos(a)*r0,cy+Math.sin(a)*r0],[cx+Math.cos(a+0.3*(Math.random()-0.5))*(r0+L),cy+Math.sin(a+0.3*(Math.random()-0.5))*(r0+L)]]; });   // nứt vụn dày quanh tâm va đập
  return {cx,cy,R,rings,ringSeg,spl,at,N,t:0,k:0,holes:[],shards:[],next:14,on:true,lvl:1,wave:Math.floor(tick/SA_WAVE_EVERY),reach:0}; }
function _saShatterDraw(){
  const cv=ctx.canvas;
  // ⏱️ chạm max → đợi 2s (theo nhịp game) mới bắt đầu nứt; tụt khỏi max là đếm lại
  for(const f of fighters) if(f.type==='supremearbiter'){ if(!f.dead && (f._saSmug||0)>=99.5){ if(!f._saPeakT) f._saPeakT=tick||1; } else f._saPeakT=0; }
  const S=fighters.find(f=>f.type==='supremearbiter' && !f.dead && f._saPeakT && tick-f._saPeakT>=SA_SHATTER_WAIT && !saWin);
  if(S && (!saShatter || !saShatter.on)){ const T=ctx.getTransform(); ctx.save(); ctx.setTransform(1,0,0,1,0,0);
    // vị trí Supreme trên màn hình: dùng phép biến đổi camera đang dùng cho thế giới (đã restore → tính lại từ toạ độ logic)
    const p=(window._camLastT||T).transformPoint(new DOMPoint(S.x,S.y)); ctx.restore();
    const sc=cv.width/Math.max(1,W); saShatter=_saShatterBuild(p.x,p.y,cv.width,cv.height,Math.max(0.6,sc*0.9)); playSample('death_break',0.9); addShake(8,14); }
  const Z=saShatter; if(!Z) return;
  if(!S) Z.on=false;
  Z.t++; Z.k=Z.on?Math.min(1,Z.k+0.08):Math.max(0,Z.k-0.035); if(Z.k<=0 && !Z.on && !Z.shards.length){ saShatter=null; return; }
  // 🌊 LAN THEO NHỊP AURA: mỗi vòng sóng áp lực mới dội ra → nứt vươn thêm 1 vòng (6 vòng rồi tràn kín màn hình); trong 1 nhịp nứt "chạy" tới đích
  const wv=Math.floor(tick/SA_WAVE_EVERY); if(Z.on && wv!==Z.wave){ Z.wave=wv; if(Z.lvl<=Z.rings.length) Z.lvl++; }
  const full=Math.hypot(cv.width,cv.height), target=Z.lvl>Z.rings.length?full:Z.rings[Z.lvl-1]*1.05;
  Z.reach+= (target-Z.reach)*0.22; const reach=Z.reach, grow=Z.lvl>Z.rings.length && reach>full*0.95 ? 1 : 0, sc=cv.width/Math.max(1,W);
  // mảnh rơi: lấy ô mạng nứt (giữa 2 tia + 2 vòng), thu nhỏ lại thành mảnh nhỏ, CHỤP hình đang hiện rồi cho rơi; chỗ cũ thành lỗ đen
  const jMax=Math.min(Z.rings.length-1, Z.lvl-2);   // chỉ rơi ở vòng đã nứt tới (từ vòng 2 trở ra)
  if(Z.on && jMax>=1 && --Z.next<=0 && Z.holes.length<14){ Z.next=40+Math.floor(Math.random()*35);
    const i=Math.floor(Math.random()*Z.N), j=1+Math.floor(Math.random()*jMax), r0=Z.rings[j-1], r1=Z.rings[j];
    const fa=0.12+Math.random()*0.35, fb=Math.min(0.95,fa+0.35+Math.random()*0.3), ra=r0+(r1-r0)*(0.05+Math.random()*0.3), rb=Math.min(r1,ra+(r1-r0)*(0.45+Math.random()*0.35));   // mảnh chắc, không phải sợi mảnh
    const A1=Z.at(Z.R[i],ra), A2=Z.at(Z.R[(i+1)%Z.N],ra), B1=Z.at(Z.R[i],rb), B2=Z.at(Z.R[(i+1)%Z.N],rb);
    const L=(P,Q,f)=>[P[0]+(Q[0]-P[0])*f, P[1]+(Q[1]-P[1])*f];
    const poly=[L(A1,A2,fa),L(A1,A2,fb),L(B1,B2,fb+(Math.random()-0.5)*0.1),L(B1,B2,fa+(Math.random()-0.5)*0.1)];
    const xs=poly.map(q=>q[0]), ys=poly.map(q=>q[1]), x0=Math.floor(Math.min(...xs)), y0=Math.floor(Math.min(...ys)), w=Math.ceil(Math.max(...xs))-x0+1, h=Math.ceil(Math.max(...ys))-y0+1;
    if(w>4&&h>4&&x0>-w&&y0>-h&&x0<cv.width&&y0<cv.height){ const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d');
      g.beginPath(); poly.forEach((q,k)=>k?g.lineTo(q[0]-x0,q[1]-y0):g.moveTo(q[0]-x0,q[1]-y0)); g.closePath(); g.clip(); g.drawImage(cv,x0,y0,w,h,0,0,w,h);
      g.strokeStyle='rgba(255,255,255,0.7)'; g.lineWidth=1.2*sc; g.stroke();
      Z.holes.push(poly); Z.shards.push({c,x:x0,y:y0,w,h,vx:(Math.random()-0.5)*1.2*sc,vy:-0.5*sc,rot:0,vr:(Math.random()-0.5)*0.08}); } }
  ctx.save(); ctx.setTransform(1,0,0,1,0,0);
  // lỗ đen (nền đen xì lộ ra sau mảnh đã rơi)
  ctx.globalAlpha=Z.k; ctx.fillStyle='#000';
  for(const P of Z.holes){ ctx.beginPath(); P.forEach((q,k)=>k?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])); ctx.closePath(); ctx.fill(); }
  // vết nứt: lan dần từ tâm (0.6s) — nét tối + viền sáng lệch 1px như kính vỡ
  const line=(pts)=>{ ctx.beginPath(); pts.forEach((q,k)=>k?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])); };
  for(const [lw,col,ox] of [[2.4*sc,'rgba(10,8,14,0.85)',0],[1*sc,'rgba(255,255,255,0.75)',1.2*sc]]){ ctx.strokeStyle=col; ctx.lineWidth=lw; ctx.lineJoin='miter';
    ctx.save(); ctx.translate(ox,ox);
    for(const pts of Z.R){ const cut=[]; for(const q of pts){ if(q[2]>reach) break; cut.push(q); } if(cut.length>1){ line(cut); ctx.stroke(); } }
    for(const sg of Z.ringSeg){ if(sg.r>reach) continue; line(sg.pts); ctx.stroke(); }
    for(const sg of Z.spl){ line(sg); ctx.stroke(); }
    ctx.restore(); }
  // tâm vỡ: mảng trắng mờ vụn
  if(Z.k>0){ const gr=ctx.createRadialGradient(Z.cx,Z.cy,0,Z.cx,Z.cy,40*sc); gr.addColorStop(0,`rgba(255,255,255,${0.35*Z.k})`); gr.addColorStop(1,'rgba(255,255,255,0)'); ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(Z.cx,Z.cy,40*sc,0,Math.PI*2); ctx.fill(); }
  // mảnh đang rơi (chạy cả khi đã lành để rơi nốt)
  ctx.globalAlpha=1;
  for(let n=Z.shards.length-1;n>=0;n--){ const d=Z.shards[n]; d.vy+=0.35*sc; d.x+=d.vx; d.y+=d.vy; d.rot+=d.vr;
    if(d.y>cv.height+50){ Z.shards.splice(n,1); continue; }
    ctx.save(); ctx.translate(d.x+d.w/2,d.y+d.h/2); ctx.rotate(d.rot); ctx.drawImage(d.c,-d.w/2,-d.h/2); ctx.restore(); }
  ctx.restore(); }
function _saPressBlur(){
  if(!window.VfxGL || !VfxGL.fx || saWin) return;
  const S=fighters.find(f=>f.type==='supremearbiter' && !f.dead && f._saOnSpot); if(!S) return;
  const cv=ctx.canvas, T=ctx.getTransform(), sc=Math.hypot(T.a,T.b)||1; let kMax=0;
  const us=[...fighters.filter(o=>!o.dead && o.team!==S.team), ..._summonFoes(S.team)];
  for(const u of us){ const k=Math.min(1,(u._saSlw||0)/SA_SLOW_MAX); if(k<0.04) continue; kMax=Math.max(kMax,k);
    const sz=(u.size||20), r=sz*1.9, p=T.transformPoint(new DOMPoint(u.x,u.y)), R=Math.round(r*sc);
    const x0=Math.max(0,Math.round(p.x-R)), y0=Math.max(0,Math.round(p.y-R*1.15)), w=Math.min(cv.width-x0,R*2), h=Math.min(cv.height-y0,Math.round(R*2.3)); if(w<8||h<8) continue;
    if(!_saBlurTmp) _saBlurTmp=document.createElement('canvas'); const c=_saBlurTmp; c.width=w; c.height=h; const g=c.getContext('2d'); g.drawImage(cv,x0,y0,w,h,0,0,w,h);
    const sp=Math.hypot(u.vx||0,u.vy||0)||1, L=(5+26*k)*sc, vx=-(u.vx||0)/sp*L*0.8, vy=L*0.55-(u.vy||0)/sp*L*0.3;   // ngược hướng chạy (vệt kéo sau lưng) + trĩu xuống
    const out=VfxGL.fx.motionBlur(c,{vx,vy,kernel:Math.round(9+12*k)}); if(!out) continue;
    g.clearRect(0,0,w,h); g.drawImage(out,0,0);
    const gr=g.createRadialGradient(w/2,h*0.52,Math.min(w,h)*0.28,w/2,h*0.52,Math.min(w,h)*0.5); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(1,'rgba(0,0,0,0)');   // mép mềm
    g.globalCompositeOperation='destination-in'; g.fillStyle=gr; g.fillRect(0,0,w,h); g.globalCompositeOperation='source-over';
    ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=0.55+0.4*k; ctx.drawImage(c,x0,y0); ctx.restore(); }
  if(kMax>0.08){ const out=VfxGL.fx.motionBlur(cv,{vx:0,vy:(3+12*kMax)*sc,kernel:Math.round(7+8*kMax)}); if(out){
    // môi trường: CHỈ trong sàn đấu (không nhoè tên trận / chữ ngoài khung) · chừa vùng tròn quanh Supreme cho nó NÉT — kẻ đè áp lực đứng vững
    const a0=T.transformPoint(new DOMPoint(0,0)), a1=T.transformPoint(new DOMPoint(W,H)), ax=Math.max(0,Math.min(a0.x,a1.x)), ay=Math.max(0,Math.min(a0.y,a1.y)), aw=Math.min(cv.width,Math.max(a0.x,a1.x))-ax, ah=Math.min(cv.height,Math.max(a0.y,a1.y))-ay;
    if(aw>8&&ah>8){ if(!_saPressBlur.env) _saPressBlur.env=document.createElement('canvas'); const e=_saPressBlur.env; e.width=aw; e.height=ah; const g=e.getContext('2d'); g.drawImage(out,ax,ay,aw,ah,0,0,aw,ah);
      const sp=T.transformPoint(new DOMPoint(S.x,S.y)), sr=(S.size||40)*2.3*sc, gr=g.createRadialGradient(sp.x-ax,sp.y-ay,sr*0.55,sp.x-ax,sp.y-ay,sr); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(1,'rgba(0,0,0,0)');
      g.globalCompositeOperation='destination-out'; g.fillStyle=gr; g.fillRect(0,0,aw,ah); g.globalCompositeOperation='source-over';
      ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=0.25+0.45*kMax; ctx.drawImage(e,ax,ay); ctx.restore(); } } }
}
function _saDrawPressed(u,g){
  if(g<0.03) return;
  const R=u.size||20, fx=u.x, fy=u.y+R*0.85; if(u._saSeed===undefined) u._saSeed=Math.random()*99;
  const sd=u._saSeed;
  // hố lõm tối
  const rx=R*(0.9+1.0*g), ry=rx*0.32, cg=ctx.createRadialGradient(fx,fy,0,fx,fy,rx);
  cg.addColorStop(0,`rgba(8,2,14,${0.6*g})`); cg.addColorStop(0.7,`rgba(20,6,30,${0.35*g})`); cg.addColorStop(1,'rgba(20,6,30,0)');
  ctx.save(); ctx.translate(fx,fy); ctx.scale(1,ry/rx); ctx.fillStyle=cg; ctx.beginPath(); ctx.arc(0,0,rx,0,Math.PI*2); ctx.fill(); ctx.restore();
  // vòng sóng áp lực dội ra từ chân
  for(let r=0;r<2;r++){ const ph=((tick+sd*10+r*18)%36)/36, rr=R*(0.5+2.2*ph);
    ctx.strokeStyle=`rgba(120,40,190,${(1-ph)*0.5*g})`; ctx.lineWidth=2*(1-ph)+0.6;
    ctx.beginPath(); ctx.ellipse(fx,fy,rr,rr*0.3,0,0,Math.PI*2); ctx.stroke(); }
  // ⬇️ vệt áp lực tím đen dội xuống đỉnh đầu (sức nặng từ trên đè xuống)
  const top=u.y-R*1.1; ctx.save(); ctx.lineCap='round';
  for(let i=0;i<5;i++){ const ph=((tick*0.045+_hmHash(i,sd))%1), x=u.x+(_hmHash(i+3,sd)-0.5)*R*1.4, y1=top-R*1.6*(1-ph), len=R*(0.35+0.4*_hmHash(i+7,sd));
    const gr=ctx.createLinearGradient(x,y1-len,x,y1); gr.addColorStop(0,'rgba(40,0,70,0)'); gr.addColorStop(1,`rgba(70,10,120,${0.55*g*Math.sin(ph*Math.PI)})`);
    ctx.strokeStyle=gr; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(x,y1-len); ctx.lineTo(x,y1); ctx.stroke(); }
  ctx.restore();
}
// 😏 thanh "ARROGANCE" (điểm cao ngạo) dưới chân Arbiter
function _saDrawOver(){
  for(const f of fighters){ if(f.type!=='supremearbiter' || f.dead || saWin) continue;
    const g=_saG(f), w=f.size*1.7, h=5, x=f.x-w/2, y=f.y+f.size*1.12;
    // 「ゴゴゴゴ」 kiểu JoJo trôi quanh người (tự mãn từ 25% trở lên mới hiện, càng cao càng nhiều)
    if(g>0.25){ const n=Math.min(4,1+Math.floor((g-0.25)/0.19)), P=[[-1.5,-0.9],[1.45,-0.4],[-1.35,0.55],[1.5,0.95]];
      ctx.save(); ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
      for(let k=0;k<n;k++){ const ph=tick*0.05+k*1.7, sc=1+0.08*Math.sin(ph*2), fs=Math.round(f.size*0.42*sc);
        const gx=f.x+P[k][0]*f.size+Math.sin(ph)*3, gy=f.y+P[k][1]*f.size+Math.cos(ph*0.8)*2;
        ctx.globalAlpha=Math.min(1,(g-0.25)*3)*(0.75+0.25*Math.sin(ph*3));
        ctx.font=`900 ${fs}px "Hiragino Kaku Gothic Pro","Yu Gothic","Noto Sans JP","Meiryo",sans-serif`;
        ctx.save(); ctx.translate(gx,gy); ctx.rotate((k%2?0.18:-0.18)); ctx.transform(1,0,-0.2,1,0,0);
        ctx.lineWidth=fs*0.22; ctx.strokeStyle='#14001f'; ctx.strokeText('ゴゴゴ',0,0);
        ctx.fillStyle='#b26bff'; ctx.fillText('ゴゴゴ',0,0); ctx.restore(); }
      ctx.restore(); }
    ctx.save(); ctx.globalAlpha=0.92;
    ctx.fillStyle='rgba(10,8,20,0.75)'; ctx.fillRect(x-1,y-1,w+2,h+2);
    const gr=ctx.createLinearGradient(x,0,x+w,0); gr.addColorStop(0,'#ffd36b'); gr.addColorStop(1,'#ff8f3a');
    ctx.fillStyle=gr; ctx.fillRect(x,y,w*g,h);
    ctx.font='bold 7px "Press Start 2P",monospace'; ctx.textAlign='center'; ctx.textBaseline='top';
    ctx.lineWidth=2.5; ctx.strokeStyle='#000'; ctx.strokeText('ARROGANCE '+Math.round(g*100)+'%', f.x, y+h+2);
    ctx.fillStyle=f._saAbove?'#ffd36b':'#cfc6b8'; ctx.fillText('ARROGANCE '+Math.round(g*100)+'%', f.x, y+h+2);
    ctx.restore(); }
}
// ⚡ MÀN THẮNG
function _saFacePos(f){ const L=f._lastSprite; if(!L) return {x:f.x, y:f.y-f.size*0.7, r:f.size*0.5};
  const fl=(L.fl||L.flip)?-1:1; return {x:f.x+fl*(SA_FACE.x-0.5)*L.dw, y:f.y+(SA_FACE.y-0.5)*L.dh, r:L.dw*0.32}; }
function _saWinStart(f){ saWin={f, t:0}; saBolts=[]; }
function _saWinTick(){
  if(!saWin) return; const W0=saWin, f=W0.f; W0.t++;
  for(let i=saBolts.length-1;i>=0;i--) if(++saBolts[i].t>saBolts[i].T) saBolts.splice(i,1);
  if(W0.t===20){   // ⚡ ĐÚNG 1 tia sét   // sét đánh dọc SAU LƯNG (2 bên thân, không đè lên mặt)
    const L=f._lastSprite, hw=(L?L.dw:f.size)*0.5, side=Math.random()<0.5?-1:1, x=f.x+side*(hw*1.15+Math.random()*hw*1.6);
    const pts=[]; let yy=f.y-H*1.2, xx=x; while(yy<f.y+f.size*0.9){ pts.push({x:xx,y:yy}); yy+=8+Math.random()*16; xx+=(Math.random()-0.5)*14; } pts.push({x:xx,y:f.y+f.size*0.9});
    const br=[]; for(let k=0;k<2;k++){ const s0=pts[3+Math.floor(Math.random()*(pts.length-5))]; let bx=s0.x, by=s0.y; const B=[{x:bx,y:by}], dir=Math.random()<0.5?-1:1;
      for(let q=0;q<4;q++){ bx+=dir*(6+Math.random()*10); by+=8+Math.random()*12; B.push({x:bx,y:by}); } br.push(B); }
    saBolts.push({pts, br, t:0, T:18});
    playSample('thunder_big', 0.9);
  }
  if(W0.t===55) playSample('sa_pathetic',1.0);   // 🗣️ "Weak. Pathetic. Fool." đúng lúc chữ Pathetic. hiện
}
function _saWinDraw(){
  if(!saWin) return; const f=saWin.f, t=saWin.t, k=Math.min(1,t/40), F=_saFacePos(f);
  const flash=saBolts.reduce((m,b)=>Math.max(m,b.t<3?1-b.t/3:0),0);
  // xung quanh tối, CHỈ khuôn mặt sáng (quầng sáng mềm quanh mặt)
  const A=(0.86-0.3*flash)*k;
  const g=ctx.createRadialGradient(F.x,F.y,F.r*0.55,F.x,F.y,F.r*2.3);
  g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(0.45,`rgba(0,0,0,${A*0.45})`); g.addColorStop(1,`rgba(0,0,0,${A})`);
  ctx.save(); ctx.fillStyle=g; ctx.fillRect(-W,-H,W*3,H*3); ctx.restore();
  // ⚡ tia sét (vẽ SAU lớp tối → sáng rực giữa bóng tối)
  ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineJoin='round'; ctx.lineCap='round';
  for(const b of saBolts){ const a=1-b.t/b.T;
    const line=(P)=>{ ctx.beginPath(); P.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)); ctx.stroke(); };
    for(const [lw,col] of [[9,`rgba(120,150,255,${0.25*a})`],[4,`rgba(190,210,255,${0.6*a})`],[1.6,`rgba(255,255,255,${a})`]]){ ctx.lineWidth=lw; ctx.strokeStyle=col; line(b.pts); for(const B of b.br) line(B); } }
  ctx.restore();
}
// "Pathetic." — phụ đề trắng kiểu meme, toạ độ màn hình (vẽ sau khi tháo camera)
function _saWinText(){
  if(!saWin || saWin.t<55) return; const a=Math.min(1,(saWin.t-55)/18), vw=_viewW||W, vh=_viewH||H;
  ctx.save(); ctx.setTransform(_ARENA_SS,0,0,_ARENA_SS,0,0); ctx.globalAlpha=a;
  ctx.font=`600 ${Math.round(vw*0.085)}px "Arial","Helvetica",sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.lineWidth=Math.max(3,vw*0.012); ctx.strokeStyle='rgba(0,0,0,0.9)'; ctx.strokeText('Pathetic.', vw/2, vh*0.8);
  ctx.fillStyle='#f4f1ea'; ctx.fillText('Pathetic.', vw/2, vh*0.8);
  ctx.restore();
}
// 🐹 MÀN THẮNG CỦA SCARED HAMSTER (Solo 1vs1): camera áp sát, bóng tối vây kín chỉ chừa 1 vòng sáng quanh nó,
// từng cặp mắt lần lượt mở ra trong bóng tối và chớp chớp; nó run rẩy ôm thánh giá (HM_SCARED) + tiếng stalker.
let hmWin=null; const HM_WIN_Z=3;
function _hmWinStart(f,fr){ hmWin={f, fr:fr||null, t:0, eyes:[]}; playSample('hm_stalker',1.0); }
// 🐈‍⬛🐹 (anh 24/11) đội FRIEND + SCARED HAMSTER thắng 2vs2: cùng màn thắng của hamster, Friend đứng SÁT trước mặt nó nhìn chằm chằm (về phía giữa sàn)
function _hmWinFrPos(q){ const f=q.f, fr=q.fr; if(q.fx===undefined){ const side=q.x<W/2?1:-1; q.fx=q.x+side*(f.size+fr.size)*0.6; q.fy=q.y+f.size*0.12; } return [q.fx,q.fy]; }
function _hmWinTick(){
  if(!hmWin) return; const q=hmWin, f=q.f; q.t++;
  if(q.x===undefined){ q.x=f.x; q.y=f.y; } f.x=q.x; f.y=q.y; f.vx=0; f.vy=0;   // đứng chết trân tại chỗ
  if(q.fr && !q.fr.dead){ const fr=q.fr, P=_hmWinFrPos(q), k=Math.min(1,q.t/40); fr.x+=(P[0]-fr.x)*(0.08+0.5*k*k); fr.y+=(P[1]-fr.y)*(0.08+0.5*k*k); fr.vx=0; fr.vy=0; }   // Friend lừ lừ áp sát rồi đứng im
  if(q.t>=24 && q.t%11===0 && q.eyes.length<12){   // 👁️ mở thêm 1 cặp mắt ở chỗ tối còn trống trong khung hình
    const vw=_viewW||W, vh=_viewH||H, hw=vw/2/(_camZ||1)*0.9, hh=vh/2/(_camZ||1)*0.9, C=_hmWinL();
    for(let tr=0;tr<20;tr++){ const x=C.x+(Math.random()*2-1)*hw, y=C.y+(Math.random()*2-1)*hh;
      if(Math.hypot(x-C.x,y-C.y)<C.r*1.75) continue;   // chỉ mở trong vùng đã tối hẳn
      if(q.eyes.some(e=>Math.hypot(e.x-x,e.y-y)<e.r*7)) continue;
      q.eyes.push({x, y, r:2.4+Math.random()*2.6, red:Math.random()<0.35, t:0, nb:30+Math.random()*50, bt:-1}); break; } }
  for(const e of q.eyes){ e.t++; if(e.bt>=0){ if(++e.bt>=8) e.bt=-1; } else if(--e.nb<=0){ e.bt=0; e.nb=35+Math.random()*70; } }
}
function _hmWinC(f){ const L=f._lastSprite, h=L?L.dh:f.size*2; return {x:f.x, y:f.y-f.size*0.15, r:h*0.62}; }   // tâm + bán kính vòng sáng quanh hamster (theo chiều cao hình đang vẽ)
function _hmWinL(){ const q=hmWin, A=_hmWinC(q.f); if(!q.fr || q.fr.dead) return A; const B=_hmWinC(q.fr), d=Math.hypot(B.x-A.x,B.y-A.y);   // có Friend: vòng sáng ôm cả 2 (lệch về hamster)
  return {x:A.x+(B.x-A.x)*0.42, y:A.y+(B.y-A.y)*0.42, r:Math.max(A.r, d*0.5+Math.max(A.r,B.r)*0.7)}; }
function _hmWinDraw(){
  if(!hmWin) return; const f=hmWin.f, t=hmWin.t, k=Math.min(1,t/35), C=_hmWinL();
  const g=ctx.createRadialGradient(C.x,C.y,C.r*0.8,C.x,C.y,C.r*1.45);
  g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,`rgba(0,0,0,${0.97*k})`);
  ctx.save(); ctx.fillStyle=g; ctx.fillRect(-W,-H,W*3,H*3); ctx.restore();
  ctx.save();
  for(const e of hmWin.eyes){
    const op=Math.min(1,e.t/10)*(e.bt>=0?Math.abs(e.bt-4)/4:1); if(op<=0.02) continue;
    const ang=Math.atan2(C.y-e.y,C.x-e.x), lx=Math.cos(ang)*e.r*0.35, ly=Math.sin(ang)*e.r*0.25;
    ctx.fillStyle=e.red?'rgba(255,60,40,0.95)':'rgba(255,238,190,0.95)'; ctx.shadowColor=e.red?'#ff1a00':'#ffe9a8'; ctx.shadowBlur=8;
    for(const sd of [-1,1]){ ctx.beginPath(); ctx.ellipse(e.x+sd*e.r*1.35,e.y,e.r*0.8,Math.max(0.01,e.r*0.5*op),sd*0.18,0,Math.PI*2); ctx.fill(); }
    ctx.shadowBlur=0; ctx.fillStyle='#050203';
    if(op>0.4) for(const sd of [-1,1]){ ctx.beginPath(); ctx.ellipse(e.x+sd*e.r*1.35+lx,e.y+ly,e.r*0.16,e.r*0.42*op,0,0,Math.PI*2); ctx.fill(); }
  }
  ctx.restore();
}
