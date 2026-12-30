// ---- vẽ cưa máy (đơn vị px khung ảnh; gốc = tay cầm sau, +x = chĩa ra trước, +y = xuống)

// ===================== 🟣 MEWING CAT — HOLLOW PURPLE (kiểu Gojo) =====================
// Lần THỨ 2 ra đủ 4 tư thế: DỪNG THỜI GIAN 1.5s (ảnh Gojo Cat) — cầu XANH + cầu ĐỎ hiện 2 bên, xoáy quanh tay, sét nổ,
// hợp nhất thành cầu TÍM → bắn thẳng về phía địch, bay xuyên khỏi màn hình. ĐI QUA ĐÂU XOÁ SỔ TỚI ĐÓ: mọi meme (cả đồng
// minh), mọi quân triệu hồi 2 phe, đạn đang bay — và khoét 1 RÃNH HƯ VÔ xuyên qua sân, chữ, mọi thứ (giữ tới hết trận).
// Chỉ trừ chính Mewing Cat. Meme bị xoá biến mất ngay (bụi tím); chết được chốt lúc cảnh kết thúc để màn KO không chen ngang.
const MW_T={blueIn:400, redIn:1150, appear:750, conv0:1900, conv:1600, merge:3500, grow:600};   // ⏱️ nhịp HỢP NHẤT chậm rãi (ms)
const MW_STOP_MS=4300, MW_SPEED=0.25, MW_AFTER_MS=700;   // dừng thời gian 1.5s · cầu tím trôi RẤT CHẬM 0.25px/ms (~3s xuyên màn) · dư âm 0.7s
const MW_GOJO_AT=2850;   // 🔊 gojo.mp3 (1.7s, to nhất ở ~1.45s) bắt đầu giữa lúc 2 cầu dồn vào → cú nổ của tiếng rơi đúng lúc BẮN
let _mwTravelSfx=null;   // 🔊 tiếng cầu tím càn quét (loop tới khi cầu đi hết)
function _mwTravelStop(){ if(_mwTravelSfx){ _stopLoopAudio(_mwTravelSfx); _mwTravelSfx=null; } }
// 🔊 tiếng loop đi qua bus ƯU TIÊN (không bị lặn theo các tiếng khác) — gain riêng để còn vặn nhỏ dần lúc tắt
function _mwTravelStart(){ _mwTravelStop(); const a=AUDIO_SAMPLES['mw_gojo_travel']; if(!a) return;
  try{ _ensurePriorityGain(); const c=a.cloneNode(); c.loop=true; c.volume=1; if(AC.state==='suspended') AC.resume();
    if(_priorityGain){ const s=AC.createMediaElementSource(c), gn=AC.createGain(); gn.gain.value=MW_SND_VOL*_sndNormGain(c);
      s.connect(gn); gn.connect(_priorityGain); _auReg(c, s, gn); c._routed=true; c._srcNode=s; c._gainNode=gn; c._mwG=gn.gain.value; }
    else _mixRoute(c);
    c.play().catch(()=>{}); _mwTravelSfx=c; }catch(e){} }
// ==================== 😿 DEPRESSED CAT — KẾT LIỄU "SHINRA TENSEI" (kiểu Pain, Naruto Shippuden tập 162) ====================
// Đủ 5 stack Depression → cảnh ~7s (bằng Hollow Purple), cả trận đứng hình:
//  ① Depressed Cat ĐỨNG YÊN tại chỗ, màn tối dần (tâm vụ nổ = giữa sàn) · ② cận mặt: thân hoá BÓNG ĐEN, đôi mắt RINNEGAN tím sáng, chữ mực
//  "This world / shall know / pain." · ③ kéo ra toàn cảnh, hào quang TRẮNG bừng sau lưng bóng đen, "Shinra Tensei" ·
//  ④ chớp trắng loá + quả cầu lực đẩy nở ra từ tâm: sàn, viền, chữ tên vỡ thành từng tảng văng ngổn ngang, địch bị ép nát vụn ·
//  ⑤ bụi lắng xuống: giữa sàn là HỐ SÂU (tâm chấn đổ nát, mép đất lởm chởm toả tia), chỉ còn Depressed Cat ở tâm hố.
//  Sàn đã bị càn + hố + đống đổ nát giữ nguyên tới hết trận.
const PS_T={rise:1000, eye:1000, voice:2400, st:2500, pull:2350, blast:4350, waveDur:1750, settle:6100, end:7050};   // ms — tổng 7.05s (chuẩn Hollow Purple) · blast = voice + 1.95s (tiếng nổ trong file) · vòng sóng quét 1.75s = tới nhịp nổ thứ 2 của tiếng
const PS_WT=[1100,1380,1660,1940,2230];   // ms: 5 chữ "This / world / shall / know / pain." hiện lần lượt, mỗi chữ 1 tiếng vine boom nhỏ
const PS_LINES=['This world','shall know','pain.'];
const PS_WORDS=[['This','world'],['shall','know'],['pain.']];
let _psWordCv=null;
function _psWordCanvases(){ if(!_psWordCv) _psWordCv=PS_WORDS.map(line=>line.map(w=>_psInk([w],[150],false))); return _psWordCv; }
// ✍️ hiện TỪNG CHỮ: bật ra nhỏ dần về cỡ thật + quầng sáng mờ thoáng qua (nhấn nhẹ, không chói). t0s/ms cùng đơn vị (ms)
function _psDrawWords(c2d,cx,top,Hh,t0s,ms){
  const L=_psWordCanvases(), lh=Hh/L.length; let idx=0;
  L.forEach((line,li)=>{ const ws=line.map(cv=>{ const k=lh/cv._rowH; return {cv, w:cv._rows[0].tw*k}; }), gap=lh*0.1;
    let x=cx-(ws.reduce((a,b)=>a+b.w,0)+gap*(ws.length-1))/2;
    for(const o of ws){ const t=ms-t0s[idx++];
      if(t>=0){ const pop=1+0.18*Math.max(0,1-t/140), cy=top+lh*(li+0.5), r=o.cv._rows[0];
        c2d.save(); c2d.globalAlpha*=Math.min(1,t/60); c2d.translate(x+o.w/2,cy);
        if(t<240){ const gl=c2d.createRadialGradient(0,0,0,0,0,o.w*0.6); gl.addColorStop(0,`rgba(230,215,255,${0.16*(1-t/240)})`); gl.addColorStop(1,'rgba(230,215,255,0)'); c2d.fillStyle=gl; c2d.fillRect(-o.w*0.6,-o.w*0.6,o.w*1.2,o.w*1.2); }
        c2d.scale(pop,pop); c2d.drawImage(o.cv,(o.cv.width-r.tw)/2,0,r.tw,o.cv._rowH,-o.w/2,-lh/2,o.w,lh); c2d.restore(); }
      x+=o.w+gap; } });
}
const DP_EYES=[[0.463,0.299],[0.702,0.268]];   // 2 mắt trên ảnh dạng Pain DP_PAIN_IMG (tỉ lệ khung, đo theo điểm ảnh tròng mắt tím)
let psCine=null, psWipe=null, psShards=[], psDust=[], psCrater=null;
function _psStart(f){
  if(psCine) return;
  psCine={f, t0:performance.now(), x0:f.x, y0:f.y, cx:W/2, cy:H/2, R:0, hitSet:new Set(), sil:0};   // tâm vụ nổ = GIỮA sàn (nó vẫn đứng yên tại chỗ tung chiêu)
  if(typeof _cgdMark==='function') _cgdMark(psCine);   // ⚔️ kèo định mệnh Chill Guy (js/chilldp.js)
  battleFreezeTimer=Math.max(battleFreezeTimer,3);
  playSample('ultimate_charge_2',1.0);
}
let _psInkCv=null, _psStCv=null;
function _psInk(words, sizes, red){   // chữ mực trắng ngà viền đen dày (cùng font cọ với Joninn), dựng sẵn 1 lần
  const Wc=1100, rowH=Math.max(...sizes)*1.25, Hc=Math.round(rowH*words.length), c=document.createElement('canvas'); c.width=Wc; c.height=Hc; const x=c.getContext('2d');
  c._rows=[]; c._rowH=rowH;
  words.forEach((wd,i)=>{ const fs=sizes[i], cy=rowH*(i+0.5);
    x.save(); x.translate(Wc/2,cy); x.rotate((i%2?1:-1)*0.035);
    x.font=`${fs}px SMBrush,"Brush Script MT","Segoe Script",cursive`; x.textAlign='center'; x.textBaseline='middle'; x.lineJoin='round';
    x.shadowColor='rgba(0,0,0,0.85)'; x.shadowBlur=18; x.lineWidth=fs*0.16; x.strokeStyle='#0a0a0a'; x.strokeText(wd,0,0);
    x.shadowBlur=0; x.fillStyle='#f6f1e6'; x.fillText(wd,0,0);
    x.globalCompositeOperation='source-atop'; x.fillStyle=red?'rgba(200,20,30,0.55)':'rgba(120,60,200,0.18)'; x.fillRect(-Wc/2,red?-fs*0.1:fs*0.08,Wc,fs*0.6);
    const tw=x.measureText(wd).width; x.restore(); c._rows.push({cy, tw:Math.min(Wc,tw+fs*0.5)}); });
  return c;
}
function _psInkCanvases(){ if(!_psInkCv){ _psInkCv=_psInk(PS_LINES,[150,150,170],false); _psStCv=_psInk(['Shinra Tensei'],[200],true); } }
try{ document.fonts && document.fonts.ready.then(()=>{ _psInkCv=null; _psStCv=null; _psWordCv=null; }); }catch(e){}
function _psDrawInkBlock(cv,cx,cy,Hh,t0s,ms){   // quét cọ lộ dần từng dòng từ trái sang phải
  const k=Hh/cv.height, Wd=cv.width*k;
  for(let i=0;i<cv._rows.length;i++){ const ti=ms-t0s[i]; if(ti<=0) break; const r=cv._rows[i], prog=Math.min(1,ti/320);
    const sx=(cv.width-r.tw)/2, sw=r.tw*prog;
    ctx.drawImage(cv, sx, i*cv._rowH, sw, cv._rowH, cx-Wd/2+sx*k, cy-Hh/2+i*cv._rowH*k, sw*k, cv._rowH*k); }
}
// 🌧️ THỜI TIẾT THEO NẤC KÊU THAN CỦA DEPRESSED CAT (nấc = stack trầm cảm cao nhất trên kẻ địch, giữ nguyên tới khi đổi):
//    nấc 1 → MÂY ĐEN kéo đến phủ phần trên sàn, chớp loé bên trong mây · nấc 2 → mưa nhỏ · nấc 3 → mưa to ·
//    nấc 3 → mưa to + SÉT đánh từ mây xuống sàn (tiếng sét kêu hết mới đánh tia tiếp) · nấc 4 → mưa rất to. Sàn ướt ánh như mặt hồ, giọt rơi nở gợn sóng. Thuần hình ảnh.
let dpRainK=0, dpRipples=[], dpWx={cloud:0, rain:0, storm:0, nextBolt:0, bolt:null, nextFlash:0, flash:null};
function _dpWxLevel(){ let lv=0;
  for(const d of fighters){ if(d.type!=='depressedcat' || d.dead) continue;
    lv=Math.max(lv,1);   // mây bắt đầu kéo đến ngay khi meme xuất hiện = ~1s TRƯỚC tiếng kêu đầu tiên
    for(const o of fighters) if(o.team!==d.team && !o.dead) lv=Math.max(lv, Math.min(4,o._emotionalStacks||0)); }
  return lv; }
const DP_CLOUD_A=new Image(); DP_CLOUD_A.src='assets/img/depressedcat/DP_CLOUD_A.webp';   // ☁️ khối mây giông treo (lớp trước, đen) — tự sinh bằng nhiễu fractal, nối liền 2 đầu
const DP_CLOUD_B=new Image(); DP_CLOUD_B.src='assets/img/depressedcat/DP_CLOUD_B.webp';   // ☁️ lớp sau (xám hơn)
function _dpRainUnder(){
  const lv=psCine?0:_dpWxLevel(), W0=dpWx;
  const now=performance.now(), dt=Math.min(0.1,(now-(W0.lastT||now))/1000); W0.lastT=now;
  const go=(cur,tg,rate)=>cur+Math.sign(tg-cur)*Math.min(Math.abs(tg-cur),rate*dt);   // tiến CHẬM, đều theo thời gian thật
  const rc=psCine?0.5:0.1;   // mây kéo vào ~0.1/s (mỗi nấc ≈ 1 nhịp kêu than 4–5s); Shinra Tensei nổ thì tan nhanh hơn
  W0.cloud=go(W0.cloud,[0,0.45,0.65,0.85,1][lv],rc); W0.rain=go(W0.rain,[0,0,0.35,0.7,1][lv],psCine?0.6:0.12); W0.storm=(lv>=3 && W0.cloud>0.8)?1:0;   // sét từ nấc 3
  dpRainK=W0.rain;
  if(W0.cloud<0.01 && !dpRipples.length) return;
  const C=_fxCoverRect(1.1);
  if(dpRainK>0.01){ ctx.save(); ctx.fillStyle=`rgba(30,60,110,${0.18*dpRainK})`; ctx.fillRect(C[0],C[1],C[2],C[3]); ctx.restore(); }   // sàn ướt ánh xanh mặt hồ
  if(W0.cloud>0.01){ ctx.save(); ctx.fillStyle=`rgba(10,12,24,${0.18*W0.cloud})`; ctx.fillRect(C[0],C[1],C[2],C[3]); ctx.restore(); }   // trời tối sầm lại
  for(let k=0;k<6;k++) if(Math.random()<dpRainK*0.9) dpRipples.push({x:-W*0.3+Math.random()*W*1.6, y:Math.random()*H*1.3, t:0, T:40+Math.random()*25, r:8+Math.random()*14});
  ctx.save(); ctx.lineWidth=1.2;
  for(let i=dpRipples.length-1;i>=0;i--){ const q=dpRipples[i]; if(++q.t>q.T){ dpRipples.splice(i,1); continue; }
    const u=q.t/q.T, a=(1-u)*0.55;
    for(const [kr,ka] of [[1,1],[0.6,0.6]]){ const R=q.r*(0.15+0.85*Math.sqrt(u))*kr; if(R<=0.5) continue;
      ctx.strokeStyle=`rgba(200,225,255,${a*ka})`; ctx.beginPath(); ctx.ellipse(q.x,q.y,R,R*0.45,0,0,Math.PI*2); ctx.stroke(); }
    if(q.t<4){ ctx.fillStyle=`rgba(230,240,255,${0.7*(1-q.t/4)})`; ctx.beginPath(); ctx.arc(q.x,q.y,1.4,0,Math.PI*2); ctx.fill(); } }
  ctx.restore();
}
let _dpRainSfx=null;
function _dpRainSound(){   // 🌧️ tiếng mưa: mưa nhỏ → chậm + nhỏ; mưa nặng dần → tốc độ + âm lượng hồi dần lên đủ
  const K=dpRainK;
  if(K<0.03){ if(_dpRainSfx){ _stopLoopAudio(_dpRainSfx); _dpRainSfx=null; } return; }
  if(!_dpRainSfx){ const a=AUDIO_SAMPLES['dp_rain']; if(!a) return;
    try{ const c=a.cloneNode(); c.loop=true; c.volume=0; _mixRoute(c); c.play().catch(()=>{}); _dpRainSfx=c; }catch(e){ return; } }
  try{ _dpRainSfx.volume=Math.min(1,0.15+0.85*K); _dpRainSfx.playbackRate=0.75+0.25*K; }catch(e){}
}
function _dpRainOver(){
  _dpRainSound();
  const W0=dpWx; if(W0.cloud<0.01 && dpRainK<0.01) return;
  const C=[-W*0.8,-1150,W*2.6,H+1550], tm=performance.now()/1000, cloudBot=-560+(560-28)*Math.min(1,W0.cloud);   // 📌 CỐ ĐỊNH theo sân (không theo camera): đáy mây trôi xuống dần, dừng cách mép trên sàn ~28
  if(dpRainK>0.01){   // 💧 mưa: rơi từ đáy mây xuống — càng nặng hạt càng dày, dài, xiên
    const N=Math.round(620*dpRainK), L=10+18*dpRainK, sl=0.12+0.2*dpRainK, top=Math.max(C[1],cloudBot-30), hh=C[1]+C[3]-top;
    ctx.save(); ctx.strokeStyle=`rgba(190,215,250,${0.35+0.3*dpRainK})`; ctx.lineWidth=0.8+0.6*dpRainK; ctx.lineCap='round'; ctx.beginPath();
    for(let i=0;i<N;i++){ const h1=Math.abs((Math.sin(i*127.1)*43758.5)%1), h2=Math.abs((Math.sin(i*311.7)*24634.6)%1), sp=1+h2*0.6;
      const x=C[0]+h1*C[2], y=top+((tm*sp*(1.4+dpRainK)+h2)%1)*hh; ctx.moveTo(x,y); ctx.lineTo(x-L*sl,y+L); }
    ctx.stroke(); ctx.restore(); }
  // ☁️ dải mây đen phủ phần trên sàn đấu, trôi chậm
  if(W0.cloud>0.01 && DP_CLOUD_A.naturalWidth && DP_CLOUD_B.naturalWidth){   // ☁️ MÂY GIÔNG: khối mây đen như khói đặc treo kín phía trên sàn, mép dưới trĩu thành cụm có viền sáng + sương xám bên dưới
    const bw=C[2], ih=bw*0.5*DP_CLOUD_A.naturalHeight/DP_CLOUD_A.naturalWidth*2, cb=cloudBot, top=C[1];
    ctx.save(); ctx.globalAlpha=Math.min(1,0.35+W0.cloud);
    const lay=(im,y,spd)=>{ const off=((tm*spd)%bw+bw)%bw; for(let k=-1;k<=1;k++) ctx.drawImage(im, C[0]-off+k*bw, y, bw, ih); };
    const yB=cb-ih*0.42, yA=cb-ih*0.5;   // ảnh mây: mép dưới lồi lõm nằm ~47% chiều cao ảnh → đặt sao cho mép đó trùng đáy mây
    ctx.fillStyle='rgb(12,12,17)'; ctx.fillRect(C[0],top,C[2],Math.max(0,yA+ih*0.2-top));   // phần trời phía trên ảnh: đen đặc
    lay(DP_CLOUD_B, yB, 7);   // lớp sau (xám hơn) trôi chậm, trĩu thấp hơn chút
    // ⚡ THỈNH THOẢNG chớp loé bên trong mây: cứ 1.5–4s một lần, mỗi lần nháy đúp nhanh (~0.35s) ở chỗ ngẫu nhiên
    { const now=performance.now(); if(!W0.nextFlash) W0.nextFlash=now+800+Math.random()*1500;
      if(now>=W0.nextFlash){ W0.flash={t0:now, x:W*(0.05+Math.random()*0.9)}; W0.nextFlash=now+1500+Math.random()*2500; } }
    const ft=W0.flash?(performance.now()-W0.flash.t0)/1000:9, fk=ft<0.35 ? (ft<0.08?1:ft<0.14?0.35:ft<0.24?0.9:Math.max(0,1-(ft-0.24)/0.11)) : 0;
    if(fk>0.02){ const a=fk, fx=W0.flash.x, fy=cb-60;
      ctx.globalCompositeOperation='lighter'; const lg=ctx.createRadialGradient(fx,fy,0,fx,fy,170); lg.addColorStop(0,`rgba(210,210,255,${0.6*a})`); lg.addColorStop(0.5,`rgba(160,160,255,${0.22*a})`); lg.addColorStop(1,'rgba(150,150,255,0)');
      ctx.fillStyle=lg; ctx.beginPath(); ctx.arc(fx,fy,170,0,Math.PI*2); ctx.fill(); ctx.globalCompositeOperation='source-over'; }
    lay(DP_CLOUD_A, yA, 12);   // lớp trước (đen) trôi nhanh hơn
    if(fk>0.02){ ctx.globalAlpha=0.35*fk; ctx.globalCompositeOperation='lighter'; lay(DP_CLOUD_A, yA, 12); ctx.globalCompositeOperation='source-over'; }
    ctx.restore(); }
  // 🌩️ từ nấc 3: sét đánh từ mây xuống sàn + tiếng sét (đánh tia mới khi tiếng sét trước đã kêu hết)
  if(W0.storm>0.5){ const now=performance.now();
    if(!W0.nextBolt) W0.nextBolt=now+600;
    if(now>=W0.nextBolt){ W0.nextBolt=now+6600+Math.random()*1200;   // tiếng sét (6.5s) kêu HẾT mới đánh tia tiếp
      const x0=W*(0.1+Math.random()*0.8), x1=x0+(Math.random()-0.5)*80, y1=H*(0.35+Math.random()*0.55), pts=[[x0,cloudBot-10]];
      let x=x0; for(let y=cloudBot-10;y<y1;y+=14+Math.random()*16){ x+=(Math.random()-0.5)*26+(x1-x0)*0.08; pts.push([x,y]); } pts.push([x1,y1]);
      W0.bolt={pts, t0:now}; playSample('thunder_big',0.7); addShake(3,10); }
    if(W0.bolt && now-W0.bolt.t0<260){ const u=(now-W0.bolt.t0)/260, a=1-u, P=W0.bolt.pts;
      ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineJoin='round'; ctx.lineCap='round';
      for(const [lw,c] of [[9,`rgba(150,170,255,${0.3*a})`],[3.5,`rgba(200,215,255,${0.75*a})`],[1.5,`rgba(255,255,255,${a})`]]){ ctx.lineWidth=lw; ctx.strokeStyle=c; ctx.beginPath(); P.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.stroke(); }
      const e=P[P.length-1], lg=ctx.createRadialGradient(e[0],e[1],0,e[0],e[1],50); lg.addColorStop(0,`rgba(220,230,255,${0.6*a})`); lg.addColorStop(1,'rgba(200,210,255,0)'); ctx.fillStyle=lg; ctx.beginPath(); ctx.arc(e[0],e[1],50,0,Math.PI*2); ctx.fill();
      ctx.restore();
      if(u<0.25) _psFillScreen(`rgba(200,210,255,${0.12*(1-u/0.25)})`); }
  } else dpWx.nextBolt=0;
}
function _psFillScreen(col){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle=col; ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height); ctx.restore(); }   // phủ CẢ màn (không theo khung thế giới → không lộ cạnh vuông lúc camera đang zoom)
function _psMaxR(cx,cy){ const C=_fxCoverRect(1.15); let m=0; for(const [x,y] of [[C[0],C[1]],[C[0]+C[2],C[1]],[C[0],C[1]+C[3]],[C[0]+C[2],C[1]+C[3]]]) m=Math.max(m,Math.hypot(x-cx,y-cy)); return m; }
const _psSS=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// 🎥 camera: bay lên → cận mặt → kéo ra toàn cảnh
function _psCam(){
  const q=psCine, ms=performance.now()-q.t0, f=q.f;
  if(ms<PS_T.pull){ const E=_psEyesW(f), ex=E?(E[0][0]+E[1][0])/2:f.x, ey=E?(E[0][1]+E[1][1])/2:f.y-f.size*0.2, z=ms<PS_T.eye?1.6:3.4;
    return {x:ex, y:ey, z, k:ms<PS_T.eye?0.06:0.09}; }
  return {x:W/2, y:H/2, z:0.9, k:0.07};   // kéo ra toàn cảnh, lùi thêm chút cho thấy trọn bụi + hố
}
function _psEyesW(f){ const L=f && f._lastSprite; if(!L || !L.dw) return null; const fl=(L.fl||L.flip)?-1:1;
  return DP_EYES.map(([u,v])=>[f.x+fl*(u-0.5)*L.dw, f.y+(v-0.5)*L.dh]); }
function _psTick(){
  const q=psCine; if(!q) return;
  const now=performance.now(), ms=now-q.t0, f=q.f;
  if(!f || f.dead){ psCine=null; battleFreezeTimer=0; return; }
  if(typeof _cgdPsTick==='function' && _cgdPsTick(q,now)) return;   // ⚔️🖤 Chill Guy: khung nộ đen (đóng băng cả trận + sóng) · lướt ra chắn · còn 1 máu
  battleFreezeTimer=Math.max(battleFreezeTimer,3);
  f.x=q.x0; f.y=q.y0; f.vx=0; f.vy=0;   // 🧍 đứng yên tại chỗ tung chiêu
  q.sil = ms<PS_T.eye ? _psSS((ms-400)/800) : ms<PS_T.settle ? 1 : 1-_psSS((ms-PS_T.settle)/900);   // độ "bóng đen"
  q.wd=q.wd||0; while(q.wd<PS_WT.length && ms>=PS_WT[q.wd]){ q.wd++; playPrioritySample('vine_boom',1.3,1,0.35); }   // 💥 mỗi chữ hiện 1 tiếng vine boom TO, át hết tiếng khác (tiếng bom imposter đen)
  if(!q.sndV && ms>=PS_T.voice){ q.sndV=true; playPrioritySample('ps_shinra',1.15,1,4.2); }   // 🗣️ "Shinra Tensei!" → tiếng nổ tự vang đúng lúc sóng bung (voice + 1.95s)
  if(!q.sndSt && ms>=PS_T.st){ q.sndSt=true; addShake(3,20); }
  if(ms>=PS_T.blast){
    if(!q.blast){ q.blast=true; q.maxR=_psMaxR(q.cx,q.cy); psWipe={cx:q.cx, cy:q.cy, R:0};
      addShake(5,80);   // (tiếng nổ nằm sẵn trong ps_shinra)
    }
    const u=Math.min(1,(ms-PS_T.blast)/PS_T.waveDur), e=1-Math.pow(1-u,1.7);   // bụi tuôn ra đều dần (không bung 1 phát)
    if(!q.jets){ q.jets=Array.from({length:130},(_,i)=>({a:i/130*Math.PI*2+(Math.random()-0.5)*0.05, s:0.72+Math.random()*0.5, w:0.7+Math.random()*0.6, sh:Math.random()<0.4}));   // 🌪️ các luồng bụi toả tròn
      q.specks=Array.from({length:170},()=>({a:Math.random()*Math.PI*2, v:0.5+Math.random()*0.9, r:0.8+Math.random()*2})); }
    if(!q.hit2 && ms>=PS_T.blast+PS_T.waveDur){ q.hit2=true; addShake(4,30); }   // nhịp nổ thứ 2 của tiếng

    q.R=q.maxR*e; psWipe.R=Math.max(psWipe.R,q.R);
    for(let i=projectiles.length-1;i>=0;i--){ const p=projectiles[i]; if(Math.hypot(p.x-q.cx,p.y-q.cy)<q.R) projectiles.splice(i,1); }
    if(!psCrater && u>0.15) psCrater=_psMakeCrater(Math.min(W,H)*0.47);
    if(u>=1 && !q.killed){ q.killed=true;
      for(const u2 of fighters){ if(u2.team===f.team || u2.dead || (typeof _cgdSpare==='function' && _cgdSpare(q,u2))) continue; u2._mwErased=true; _stopFighterSfx(u2); _forceKill(u2,f); if(!u2.dead){ _dlGiet(u2,f); u2.hp=0; u2.dead=true; u2._deathTick=tick; } }
      for(const arr of _hpSummonArrays()) for(const s2 of arr){ if(s2 && !s2.dead){ _dlGiet(s2,f,true); s2.hp=0; s2.dead=true; } } }
  }
  for(let i=psShards.length-1;i>=0;i--){ const d=psShards[i]; d.t++;   // 🧱 tảng vỡ văng ra theo hướng sóng, xoay, chậm dần rồi nằm im
    d.x+=d.vx; d.y+=d.vy; d.vx*=d.fr; d.vy*=d.fr; d.rot+=d.vr; d.vr*=0.92;
    if(d.t>30){ d.z=Math.min(0.95,(d.z||0)+0.011); d.y+=d.z*2.2; d.rot+=0.01; } }   // 🌌 không còn sàn đỡ: tảng vỡ rơi dần xuống vũ trụ
  for(let i=psDust.length-1;i>=0;i--){ const d=psDust[i]; d.t++; d.x+=d.vx; d.y+=d.vy; d.vx*=0.96; d.vy*=0.96; d.r+=0.6; if(d.t>=d.T) psDust.splice(i,1); }
  if(ms>=PS_T.end){ psCine=null; battleFreezeTimer=0; if(q.cgd && typeof _cgdClashStart==='function'){ _cgdClashStart(q); return; } psAfter={f, x:q.x0, y:q.y0, t:0}; }   // ⚔️ kèo Chill Guy: hết Shinra → 2 con lao vào nhau
}
// 🌀 SAU SHINRA TENSEI (anh dặn 31/10): sàn đã tan, Depressed Cat LƠ LỬNG giữa vũ trụ ~1s (máy quay đang zoom vào con thắng)
//    → cổng KAMUI mở ngay chỗ nó, xoáy nó vào (nhỏ dần + xoay) rồi đóng lại — biến mất hẳn. Dùng lại xoáy Kamui của Ninja Cat (_njKamuiAt).
const PS_FLOAT_T=60, PS_KAMUI_T=80, PS_SUCK0=0.12, PS_SUCK1=0.62;   // tick: lơ lửng · cả cổng Kamui · khoảng (tỉ lệ) bị hút vào
let psAfter=null;
function _psAfterTick(){ const A=psAfter; if(!A) return; const f=A.f; if(!f || f.dead){ psAfter=null; return; }
  A.t++; f.x=A.x; f.y=A.y; f.vx=0; f.vy=0; f._dpFloat=true;
  if(A.t===PS_FLOAT_T){ _njKamuiAt(f.x,f.y,f.size*1.5,PS_KAMUI_T,1); playSample('ep3_kamui',1.0); }
  if(A.t>PS_FLOAT_T){ const u=(A.t-PS_FLOAT_T)/PS_KAMUI_T; f._dpSuck=Math.max(0,Math.min(1,(u-PS_SUCK0)/(PS_SUCK1-PS_SUCK0))); if(f._dpSuck>=1) f._dpGone=true; }
  if(A.t>PS_FLOAT_T+PS_KAMUI_T) psAfter=null; }
// 🕳️ hố tâm chấn (vẽ sẵn 1 lần): mép đất lởm chởm toả tia + dải sẫm có vệt cào + lòng hố đất nâu nứt toác
function _psMakeCrater(R){
  const S=2, D=Math.ceil(R*1.3*2*S), c=document.createElement('canvas'); c.width=c.height=D; const x=c.getContext('2d'), O=D/2;
  let z=7; const rnd=()=>{ z=(z*16807)%2147483647; return z/2147483647; };
  x.translate(O,O); x.scale(S,S);
  const N=64, star=[]; for(let i=0;i<N;i++){ const a=i/N*Math.PI*2+(rnd()-0.5)*0.05, tip=i%2===0;
    star.push([a, tip ? R*(0.98+rnd()*0.28) : R*(0.74+rnd()*0.1)]); }
  const path=(k)=>{ x.beginPath(); star.forEach(([a,r],i)=>{ const rr=r*k; i?x.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):x.moveTo(Math.cos(a)*rr,Math.sin(a)*rr); }); x.closePath(); };
  path(1); x.fillStyle='#d2b183'; x.fill();                                         // đất cát bị thổi bay (sáng)
  path(0.86); x.fillStyle='#b38f60'; x.fill();
  let g=x.createRadialGradient(0,0,R*0.36,0,0,R*0.82); g.addColorStop(0,'rgba(80,58,34,0.75)'); g.addColorStop(1,'rgba(120,92,60,0)');   // dải sẫm trong vành
  x.fillStyle=g; x.beginPath(); x.arc(0,0,R*0.82,0,Math.PI*2); x.fill();
  x.lineCap='round';
  for(let i=0;i<150;i++){ const a=rnd()*Math.PI*2, r0=R*(0.4+rnd()*0.2), r1=r0+R*(0.15+rnd()*0.45);   // vệt cào toả ra
    x.strokeStyle=`rgba(${60+rnd()*30|0},${42+rnd()*20|0},${25},${0.25+rnd()*0.4})`; x.lineWidth=0.6+rnd()*1.8;
    x.beginPath(); x.moveTo(Math.cos(a)*r0,Math.sin(a)*r0); x.lineTo(Math.cos(a+(rnd()-0.5)*0.03)*r1,Math.sin(a)*r1); x.stroke(); }
  const P=R*0.4;   // lòng hố
  g=x.createRadialGradient(0,0,0,0,0,P); g.addColorStop(0,'#a8763f'); g.addColorStop(0.6,'#8a5a2c'); g.addColorStop(1,'#5a3a1c');
  x.fillStyle=g; x.beginPath(); x.arc(0,0,P,0,Math.PI*2); x.fill();
  for(let i=0;i<260;i++){ const a=rnd()*Math.PI*2, r=Math.sqrt(rnd())*P*0.95, w=2+rnd()*7;   // đất vụn lổn nhổn
    x.fillStyle=rnd()<0.5?`rgba(60,36,16,${0.25+rnd()*0.35})`:`rgba(200,150,90,${0.2+rnd()*0.3})`;
    x.beginPath(); x.ellipse(Math.cos(a)*r,Math.sin(a)*r,w,w*(0.4+rnd()*0.5),a,0,Math.PI*2); x.fill(); }
  for(let i=0;i<26;i++){ const a=rnd()*Math.PI*2; let rr=P*0.1, aa=a; x.strokeStyle='rgba(40,22,8,0.55)'; x.lineWidth=0.8+rnd(); x.beginPath(); x.moveTo(Math.cos(aa)*rr,Math.sin(aa)*rr);   // vết nứt
    while(rr<P*0.98){ rr+=4+rnd()*8; aa+=(rnd()-0.5)*0.25; x.lineTo(Math.cos(aa)*rr,Math.sin(aa)*rr); } x.stroke(); }
  x.strokeStyle='rgba(50,30,12,0.7)'; x.lineWidth=3; x.beginPath(); x.arc(0,0,P,0,Math.PI*2); x.stroke();   // mép hố sẫm
  for(let i=0;i<90;i++){ const a=rnd()*Math.PI*2, r=R*(0.45+rnd()*0.75); x.fillStyle=`rgba(40,28,16,${0.4+rnd()*0.4})`; x.beginPath(); x.arc(Math.cos(a)*r,Math.sin(a)*r,0.8+rnd()*2.2,0,Math.PI*2); x.fill(); }   // đá văng lấm tấm
  return {cv:c, R:R*1.3, S};
}
// cắt 1 tảng đa giác từ CHÍNH khung hình tại (x,y) → văng ra xa tâm sóng
function _psCut(x,y,sz,cx,cy,sp0,fr,keep){
  if(psShards.length>560) return;
  const M=ctx.getTransform(), cv=ctx.canvas, sc=Math.hypot(M.a,M.b)||1, P=M.transformPoint({x,y}), ds=Math.max(4,Math.round(sz*sc));
  const c=document.createElement('canvas'); c.width=c.height=ds;
  try{ c.getContext('2d').drawImage(cv, P.x-ds/2, P.y-ds/2, ds, ds, 0,0,ds,ds); }catch(e){ return; }
  if(!keep){ try{ const d=c.getContext('2d').getImageData(0,0,ds,ds).data; let n=0,m=0,m2=0;   // mảnh chỉ toàn nền trơn (1 màu) → bỏ, chỉ giữ tảng có chi tiết (viền sàn, chữ, thân meme)
      for(let i=0;i<d.length;i+=16){ const v=d[i]*0.3+d[i+1]*0.59+d[i+2]*0.11; m+=v; m2+=v*v; n++; }
      m/=n; if(m2/n-m*m<120 && Math.random()<0.88) return; }catch(e){} }
  const a=Math.atan2(y-cy,x-cx)+(Math.random()-0.5)*0.45, sp=sp0*(0.6+Math.random()*0.8), m=4+((Math.random()*3)|0), poly=[];
  for(let k=0;k<m;k++){ const aa=k/m*Math.PI*2+Math.random()*0.55, rr=0.34+Math.random()*0.16; poly.push([Math.cos(aa)*rr,Math.sin(aa)*rr]); }
  psShards.push({img:c, x, y, s:sz, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, rot:(Math.random()-0.5)*0.3, vr:(Math.random()-0.5)*0.5, t:0, fr:fr||0.9, poly});
}
// LỚP DƯỚI (sau sàn + chữ, trước nhân vật): màn tối · hào quang trắng sau lưng · sàn bị càn · hố · đống đổ nát
function _psDrawUnder(){
  const q=psCine, C=_fxCoverRect(1.3);
  if(q){ const ms=performance.now()-q.t0, f=q.f;
    const dk=ms<PS_T.blast ? _psSS(ms/900)*0.82 : 0.82*(1-_psSS((ms-PS_T.blast)/700));
    if(dk>0.01) _psFillScreen(`rgba(6,4,14,${dk})`);
    if(ms>=PS_T.pull-200 && ms<PS_T.blast){   // ☀️ hào quang TRẮNG bừng lên sau lưng bóng đen (như ảnh mẫu Pain dang tay)
      const u=_psSS((ms-PS_T.pull+200)/(PS_T.blast-PS_T.pull)), R=f.size*(1.5+5*u);
      ctx.save(); ctx.globalCompositeOperation='lighter';
      const g=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,R); g.addColorStop(0,`rgba(255,255,255,${0.95*u})`); g.addColorStop(0.35,`rgba(235,230,255,${0.6*u})`); g.addColorStop(1,'rgba(200,190,255,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(f.x,f.y,R,0,Math.PI*2); ctx.fill();
      for(let k=0;k<18;k++){ const a=k/18*Math.PI*2+ms*0.0004, L=R*(1.1+0.5*Math.sin(k*2.3+ms*0.006)), w=0.05;   // tia sáng toả
        const gl=ctx.createLinearGradient(f.x,f.y,f.x+Math.cos(a)*L,f.y+Math.sin(a)*L); gl.addColorStop(0,`rgba(255,255,255,${0.5*u})`); gl.addColorStop(1,'rgba(255,255,255,0)');
        ctx.fillStyle=gl; ctx.beginPath(); ctx.moveTo(f.x,f.y); ctx.lineTo(f.x+Math.cos(a-w)*L,f.y+Math.sin(a-w)*L); ctx.lineTo(f.x+Math.cos(a+w)*L,f.y+Math.sin(a+w)*L); ctx.closePath(); ctx.fill(); }
      ctx.restore(); }
  }
  // 🌌 (anh dặn 31/10) sóng càn quét tới đâu SÀN TAN tới đó — chỉ còn VŨ TRỤ (mặt sân, viền, khối đảo đá, chữ đều mất); không còn hố đất
  if(psWipe && psWipe.R>0) _skyRepaint(typeof _cgdWipePath==='function' ? _cgdWipePath : ()=>{ ctx.beginPath(); ctx.arc(psWipe.cx,psWipe.cy,psWipe.R,0,Math.PI*2); });   // ⚔️ kèo Chill Guy: chừa mảng sân sau vòng chắn aura đen
  for(const d of psShards){
    const z=d.z||0; if(z>=0.9) continue;
    ctx.save(); ctx.translate(d.x,d.y); ctx.rotate(d.rot); ctx.scale(1-z,1-z); ctx.globalAlpha=Math.max(0,1-z*1.1);   // rơi xuống vũ trụ: nhỏ dần + mờ dần
    ctx.beginPath(); d.poly.forEach((p,i)=>i?ctx.lineTo(p[0]*d.s*2,p[1]*d.s*2):ctx.moveTo(p[0]*d.s*2,p[1]*d.s*2)); ctx.closePath();
    ctx.save(); ctx.clip(); ctx.drawImage(d.img,-d.s/2,-d.s/2,d.s,d.s); ctx.fillStyle='rgba(60,40,20,0.12)'; ctx.fillRect(-d.s/2,-d.s/2,d.s,d.s); ctx.restore();
    ctx.lineWidth=1; ctx.strokeStyle='rgba(25,18,10,0.6)'; ctx.stroke(); ctx.restore(); }
  if(typeof _cgdUnder==='function') _cgdUnder();   // ⚔️🖤 Chill Guy: vòng chắn aura đen trên sàn + aura quanh thân
}
// LỚP TRÊN CÙNG: cắt tảng ở mép sóng · mắt Rinnegan · chữ · vòng lực đẩy · chớp trắng · tia tốc độ · bụi
function _psDraw(){
  const q=psCine; if(!q && !psDust.length) return;
  if(!q){ _psDrawDust(); return; }
  const ms=performance.now()-q.t0, f=q.f, C=_fxCoverRect(1.3);
  if(q.blast && q.R<q.maxR){
    if(q.R>Math.min(W,H)*0.34 && ms>PS_T.blast+250) for(let k=0;k<26;k++){ const a=Math.random()*Math.PI*2, rr=q.R+6+Math.random()*22,   // (chỉ từ lúc sóng ra tới vùng viền/chữ — giữa sàn để lộ hố)
      x=q.cx+Math.cos(a)*rr, y=q.cy+Math.sin(a)*rr;   // 🧱 tảng sàn/viền/chữ vỡ ra
      if(x<C[0]||x>C[0]+C[2]||y<C[1]||y>C[1]+C[3]) continue;
      if(Math.hypot(x-f.x,y-f.y)<f.size*1.3) continue;
      if(typeof _cgdSafe==='function' && _cgdSafe(x,y)) continue;   // ⚔️ mảng sân được Chill Guy che: không vỡ
      if(fighters.some(o=>o!==f && !o.dead && !o._mwErased && Math.hypot(x-o.x,y-o.y)<o.size*1.2)) continue;   // không cắt dính người địch (địch có kiểu vỡ riêng)
      _psCut(x,y,14+Math.random()*24,q.cx,q.cy,3+Math.random()*4,0.88); }
    for(const u of fighters){ if(u===f || u.team===f.team || u.dead || u._mwErased || q.hitSet.has(u)) continue;   // ☠️ địch bị ép nát vụn tại chỗ
      if(Math.hypot(u.x-q.cx,u.y-q.cy) < q.R+u.size*0.5){ q.hitSet.add(u);
        if(_FR_LOOK.has(u.type) && u._lastSprite && u._lastSprite.img){ _frShatter(u,u._lastSprite,q.cx,q.cy,2.5); u._mwErased=true; playSample('death_break',1.1); continue; }   // 🐈‍⬛ Friend: vỡ thành mảnh to nằm lại (để cổng hắc ám vơ về sau cảnh thắng)
        for(let k=0;k<26;k++) _psCut(u.x+(Math.random()-0.5)*u.size*1.4, u.y+(Math.random()-0.5)*u.size*1.4, u.size*(0.22+Math.random()*0.22), q.cx, q.cy, 1.2+Math.random()*2, 0.85, true);
        u._mwErased=true; playSample('death_break',1.1); } }
    for(const arr of _hpSummonArrays()) for(const s2 of arr){ if(!s2 || s2.dead || q.hitSet.has(s2)) continue;
      if(Math.hypot(s2.x-q.cx,s2.y-q.cy) < q.R+(s2.size||20)*0.5){ q.hitSet.add(s2); for(let k=0;k<8;k++) _psCut(s2.x+(Math.random()-0.5)*(s2.size||20), s2.y+(Math.random()-0.5)*(s2.size||20), (s2.size||20)*0.4, q.cx, q.cy, 1.5, 0.85, true); _dlGiet(s2,f,true); s2.hp=0; s2.dead=true; } }
  }
  // 👁️ RINNEGAN: vòng tròn đồng tâm tím sáng trên đôi mắt của bóng đen
  if(q.sil>0.05 && ms<PS_T.settle){ const E=_psEyesW(f), L=f._lastSprite;
    if(E && L){ const r=L.dw*0.055, a=q.sil;
      ctx.save();
      for(const [ex,ey] of E){
        ctx.globalCompositeOperation='lighter'; let g=ctx.createRadialGradient(ex,ey,0,ex,ey,r*3); g.addColorStop(0,`rgba(190,150,255,${0.6*a})`); g.addColorStop(1,'rgba(150,90,255,0)');
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(ex,ey,r*3,0,Math.PI*2); ctx.fill();
        ctx.globalCompositeOperation='source-over';
        g=ctx.createRadialGradient(ex,ey,0,ex,ey,r); g.addColorStop(0,`rgba(235,225,255,${a})`); g.addColorStop(1,`rgba(170,140,230,${a})`);
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(ex,ey,r,0,Math.PI*2); ctx.fill();
        ctx.strokeStyle=`rgba(60,30,110,${0.85*a})`; ctx.lineWidth=Math.max(0.4,r*0.07);
        for(const k of [0.32,0.55,0.78]){ ctx.beginPath(); ctx.arc(ex,ey,r*k,0,Math.PI*2); ctx.stroke(); }
        ctx.fillStyle=`rgba(30,10,60,${a})`; ctx.beginPath(); ctx.arc(ex,ey,r*0.12,0,Math.PI*2); ctx.fill(); }
      ctx.restore(); } }
  // 🖌️ chữ mực — ở NỬA khung hình không có Depressed Cat; sóng quét tới đâu chữ mất tới đó
  { const V=_fxCoverRect(1.0), cx=V[0]+V[2]/2, fy=f.y, top=fy>V[1]+V[3]/2 ? V[1]+V[3]*0.06 : V[1]+V[3]*0.56;
    _psInkCanvases(); ctx.save();
    if(psWipe && psWipe.R>0){ ctx.beginPath(); ctx.rect(C[0],C[1],C[2],C[3]); ctx.arc(psWipe.cx,psWipe.cy,psWipe.R,0,Math.PI*2,true); ctx.clip(); }
    const Hh=V[3]*0.26, fadeL=ms<PS_T.pull?1:Math.max(0,1-(ms-PS_T.pull)/350);   // 3 dòng đầu mờ đi khi kéo ra toàn cảnh
    if(fadeL>0){ ctx.globalAlpha=fadeL; _psDrawWords(ctx, cx, top, Hh, PS_WT, ms); ctx.globalAlpha=1; }
    if(ms>=PS_T.st){ const Hs=V[3]*0.12, pop=1+0.3*Math.max(0,1-(ms-PS_T.st)/200); _psDrawInkBlock(_psStCv, cx, V[1]+V[3]*(fy>V[1]+V[3]/2?0.2:0.8), Hs*pop, [PS_T.st], ms); }
    ctx.restore(); }
  if(q.blast){ const bt=ms-PS_T.blast, R=q.R, u=Math.min(1,bt/PS_T.waveDur);
    ctx.save();
    if(bt<260){ const k=1-bt/260; ctx.globalCompositeOperation='lighter';   // ✴️ loé ở TÂM chấn lúc bung (không chớp cả màn)
      const g0=ctx.createRadialGradient(q.cx,q.cy,0,q.cx,q.cy,90+bt*0.5); g0.addColorStop(0,`rgba(255,255,255,${0.9*k})`); g0.addColorStop(1,'rgba(220,210,255,0)');
      ctx.fillStyle=g0; ctx.beginPath(); ctx.arc(q.cx,q.cy,90+bt*0.5,0,Math.PI*2); ctx.fill(); ctx.globalCompositeOperation='source-over'; }
    ctx.save(); if(typeof _cgdClipOut==='function') _cgdClipOut(); _psDrawDustJets(q,bt,u); ctx.restore();   // (⚔️ bụi không tràn qua vòng chắn của Chill Guy)   // 🌪️ BỤI ĐẤT tuôn ra thành luồng toả tròn từ tâm, càn phẳng mọi thứ (như ảnh mẫu), lắng dần để lộ hố
    ctx.restore(); }
  _psDrawDust();
}
// sprite bụi (vệt mềm dài) vẽ sẵn 1 lần: bản sáng + bản phía tối
let _psDustSpr=null;
function _psDustSprites(){ if(_psDustSpr) return _psDustSpr; _psDustSpr=[['244,233,208','226,206,168'],['200,180,146','160,138,104']].map(([c1,c2])=>{
  const c=document.createElement('canvas'); c.width=160; c.height=64; const x=c.getContext('2d'); x.translate(80,32); x.scale(1,0.4);
  const g=x.createRadialGradient(0,0,0,0,0,80); g.addColorStop(0,`rgba(${c1},0.95)`); g.addColorStop(0.5,`rgba(${c2},0.6)`); g.addColorStop(1,`rgba(${c2},0)`);
  x.fillStyle=g; x.beginPath(); x.arc(0,0,80,0,Math.PI*2); x.fill(); return c; }); return _psDustSpr; }
function _psDrawDustJets(q,bt,u){
  const S=_psDustSprites(), D=q.R, settle=Math.max(0,(bt-PS_T.waveDur)/700);   // settle: sau khi tuôn hết thì bụi tan dần (từ trong ra)
  if(settle>=1.4) return;
  ctx.save();
  const core=Math.max(0,1-u*1.4)*0.85;   // 💥 cột bụi dày ở tâm lúc mới bùng (tan nhanh để lộ hố)
  if(core>0.02){ const g=ctx.createRadialGradient(q.cx,q.cy,0,q.cx,q.cy,D*0.6+30); g.addColorStop(0,`rgba(236,222,192,${core})`); g.addColorStop(1,'rgba(220,200,160,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(q.cx,q.cy,D*0.6+30,0,Math.PI*2); ctx.fill(); }
  for(const j of q.jets){ const df=D*j.s, ca=Math.cos(j.a), sa=Math.sin(j.a);
    for(const fr of [0.42,0.6,0.76,0.9,1.0]){ const al=Math.max(0, Math.min(1,(1.15-fr)*1.4) - Math.max(0,settle-(fr-0.4)*0.6)) * (fr>0.95?0.85:1);   // luồng ngoài đậm, trong tan trước
      if(al<=0.02) continue; const d=df*fr, L=Math.max(10,df*0.42*fr), Wd=Math.max(8,df*0.2*fr*j.w);
      ctx.save(); ctx.globalAlpha=al; ctx.translate(q.cx+ca*d, q.cy+sa*d); ctx.rotate(j.a); ctx.drawImage(S[(j.sh&&fr<0.9)?1:0], -L*0.6, -Wd/2, L, Wd); ctx.restore(); } }
  const sp=Math.min(1,bt/1400);   // 🪨 đá vụn li ti bắn tung ra xa
  ctx.fillStyle='rgba(60,45,30,0.85)';
  for(const k of q.specks){ const d=D*(0.3+k.v*0.9)*(0.4+0.6*sp), a=Math.max(0,1-settle); if(a<=0) break; ctx.globalAlpha=a; ctx.beginPath(); ctx.arc(q.cx+Math.cos(k.a)*d, q.cy+Math.sin(k.a)*d, k.r, 0, Math.PI*2); ctx.fill(); }
  ctx.restore();
}
function _psDrawDust(){
  if(!psDust.length) return;
  ctx.save();
  for(const d of psDust){ const a=Math.sin(Math.PI*Math.min(1,d.t/d.T))*0.32; if(a<=0.01) continue;
    const g=ctx.createRadialGradient(d.x,d.y,0,d.x,d.y,d.r); g.addColorStop(0,`rgba(205,175,130,${a})`); g.addColorStop(1,'rgba(205,175,130,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(d.x,d.y,d.r,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
}
const MW_SND_VOL=1.6;   // 🔊 2 tiếng Gojo to hơn mức chuẩn + mọi tiếng khác lặn xuống trong lúc phát (user: "bé quá k nghe thấy gì")
let mwHole=null; frRem=null; dpRainK=0; dpRipples=[]; dpWx={cloud:0, rain:0, storm:0, nextBolt:0, bolt:null, nextFlash:0, flash:null}; psCine=null; psAfter=null; psWipe=null; psShards=[]; psDust=[]; psCrater=null;   // 🕳️ lỗ khoét xuyên sàn/viền sàn/chữ theo đường cầu tím đi qua (giữ tới hết trận)
// 🕳️ RÃNH CÀY (anh dặn 10/11: "cày nham nhở, phá vỡ phần nó đi qua ở sàn, lộ canvas viền sao ở sau"): đường cầu tím chia sẵn thành
//   mảnh đá Voronoi (d3) — mép rãnh lởm chởm theo từng mảnh + bề rộng phình/thắt; cầu tới đâu mảnh VỠ RƠI xuống vũ trụ tới đó
//   (cắt từ CHÍNH mặt sân, văng nhẹ ra 2 bên), lộ bầu trời sao; vết nứt toả ra 2 mép loé tím rồi sẫm lại; thành đá dày ở mép xa (_flHoleShade).
//   Giữ tới hết trận. Không dùng Math.random (băm _skH) → không xáo chuỗi random có seed của trận.
function _mwHoleBuild(T){
  const R=T.R, ca=Math.cos(T.ang), sa=Math.sin(T.ang), nx=-sa, ny=ca, sd=Math.floor(T.x*13.7+T.y*7.3+T.ang*977), h=k=>_skH(sd+k*1.618);
  let Lmax=0; for(;Lmax<20000;Lmax+=10){ const x=T.x+ca*Lmax, y=T.y+sa*Lmax; if(x<-W*0.7||x>W*1.7||y<-H*0.7||y>H*1.7) break; }
  const wid=a=>R*(1+0.2*Math.sin(a/R*1.3+h(1)*6.3)+0.12*Math.sin(a/R*3.9+h(2)*6.3));   // rãnh phình / thắt dọc đường
  const pts=[], meta=[], sp=R*0.36; let k=10;
  for(let a=-R*1.6;a<Lmax+R*1.2;a+=sp*0.87){ for(let n=-R*2;n<=R*2.001;n+=sp){
    const add=(aa,nn)=>{ k++; const ja=aa+(h(k)-0.5)*sp*0.8, jn=nn+(h(k+5e4)-0.5)*sp*0.8; pts.push([T.x+ca*ja+nx*jn, T.y+sa*ja+ny*jn]); meta.push([ja,jn,k]); };
    add(a,n); if(Math.abs(Math.abs(n)-R)<R*0.45) add(a+sp*0.43,n+sp*0.5);   // mép rãnh: mảnh nhỏ dày hơn → răng cưa lởm chởm
  } }
  const xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]), vor=d3.Delaunay.from(pts).voronoi([Math.min(...xs)-R,Math.min(...ys)-R,Math.max(...xs)+R,Math.max(...ys)+R]);
  T.cells=[]; T.cracks=[]; const inF=(x,y)=>x>=0 && x<=W && y>=0 && y<=H;
  meta.forEach(([a,n,kk],i)=>{ const d=a<0?Math.hypot(a,n):Math.abs(n); if(d>wid(Math.max(0,a))*(0.82+0.36*h(kk+9e4))) return;
    const poly=vor.cellPolygon(i); if(!poly) return; const P=poly.slice(0,-1); if(P.length<3) return;   // rãnh đi XUYÊN ra ngoài sàn: cạnh sàn + chữ tên nằm trên đường cầu bị khoét vỡ theo (anh dặn 10/11)
    const px=P.map(p=>p[0]), py=P.map(p=>p[1]), bx=Math.min(...px), by=Math.min(...py), side=n<0?-1:1;
    T.cells.push({P, bx, by, bw:Math.max(...px)-bx, bh:Math.max(...py)-by, cx:pts[i][0], cy:pts[i][1], al:a, t0:null, dl:Math.abs(n)/R*4+h(kk+7e4)*2,
      vz:0.012+0.012*h(kk+1e5), r:0, vr:(h(kk+2e5)-0.5)*0.14, dx:(nx*side*(0.6+0.8*h(kk+3e5))+ca*0.3), dy:(ny*side*(0.6+0.8*h(kk+3e5))+sa*0.3)}); });
  for(let a=0,j=0;a<Lmax;a+=R*(0.45+0.5*h(j+4e5)),j++) for(const side of [-1,1]){   // ⚡ vết nứt toả ra từ mép rãnh
    if(h(j*2+(side>0)+5e5)<0.3) continue; const L=R*(0.45+0.9*h(j*2+(side>0)+6e5));
    let x=T.x+ca*a+nx*side*wid(a)*0.92, y=T.y+sa*a+ny*side*wid(a)*0.92, dir=Math.atan2(ny*side,nx*side)+(h(j+7e5)-0.5)*1.4; const P=[[x,y]];
    if(!inF(x,y)) continue;   // mép rãnh nằm ngoài sàn → không nứt
    for(let m=0;m<5;m++){ dir+=(h(j*7+m+8e5)-0.5)*0.9; x+=Math.cos(dir)*L/5; y+=Math.sin(dir)*L/5; if(!inF(x,y)) break; P.push([x,y]); }   // nứt tới mép sàn thì dừng
    if(P.length<2) continue;
    const br=[]; if(P.length>3 && h(j+9e5)<0.55){ const b=P[2]; let bd=dir+(h(j+9.5e5)<0.5?-1:1)*0.8, bxx=b[0], byy=b[1]; br.push([bxx,byy]); for(let m=0;m<3;m++){ bd+=(h(j*5+m+1e6)-0.5)*0.8; bxx+=Math.cos(bd)*L/7; byy+=Math.sin(bd)*L/7; if(!inF(bxx,byy)) break; br.push([bxx,byy]); } }
    T.cracks.push({al:a, P, br:br.length>1?br:[]}); }
}
// 🚧 chỗ thủng KHÔNG đi vào được (anh dặn 10/11): meme tới sát mép rãnh thì dội lại như chạm tường
function _mwInHole(x,y){ const T=mwHole; if(!T || !T.cells) return false; const front=T.len+T.R*0.55;
  for(const s of T.cells){ if(s.al>=front || x<s.bx || x>s.bx+s.bw || y<s.by || y>s.by+s.bh) continue; const P=s.P; let ins=false;
    for(let i=0,j=P.length-1;i<P.length;j=i++){ if((P[i][1]>y)!==(P[j][1]>y) && x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0]) ins=!ins; } if(ins) return true; }
  return false; }
function _mwHoleBlock(f){ if(!mwHole || !mwHole.cells) return; const r=f.size*0.45;
  const hit=_mwInHole(f.x,f.y) || _mwInHole(f.x+r,f.y) || _mwInHole(f.x-r,f.y) || _mwInHole(f.x,f.y+r) || _mwInHole(f.x,f.y-r);
  if(!hit){ f._mwOkX=f.x; f._mwOkY=f.y; return; }
  if(f._mwOkX==null) return;   // chưa có chỗ đứng hợp lệ (vd đang bị hất qua) → không ghim bừa
  f.x=f._mwOkX; f.y=f._mwOkY; f.vx=-f.vx*0.85; f.vy=-f.vy*0.85; f._vertBounceCount=0; }
function _mwCrackPath(P,k){ const n=Math.max(1,Math.ceil((P.length-1)*k)); ctx.moveTo(P[0][0],P[0][1]); for(let i=1;i<=n && i<P.length;i++) ctx.lineTo(P[i][0],P[i][1]); }
function _mwDrawHole(){
  const T=mwHole; if(!T || T.len<=0) return;
  if(!T.cells && window.d3 && d3.Delaunay) _mwHoleBuild(T);
  if(!T.cells) return _mwDrawHoleSmooth();
  const u=W/480, front=T.len+T.R*0.55, open=[];
  for(const s of T.cells) if(s.al<front) open.push(s);
  // 1) nứt trên mặt sân quanh rãnh: loé tím lúc vừa toác rồi sẫm lại thành vết nứt tối
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
  for(const c of T.cracks){ if(c.al>front) continue; const g=(front-c.al)/T.R, k=Math.min(1,g/0.9), glow=Math.max(0,1-g/5);
    ctx.beginPath(); _mwCrackPath(c.P,k); if(c.br.length && k>0.5) _mwCrackPath(c.br,(k-0.5)*2);
    ctx.strokeStyle='rgba(12,6,28,0.8)'; ctx.lineWidth=1.8*u; ctx.stroke();
    if(glow>0){ ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=`rgba(200,150,255,${(0.85*glow).toFixed(3)})`; ctx.lineWidth=1.1*u; ctx.shadowColor='rgba(170,100,255,0.9)'; ctx.shadowBlur=7*u; ctx.stroke(); ctx.shadowBlur=0; ctx.globalCompositeOperation='source-over'; } }
  ctx.restore();
  if(!open.length) return;
  // 2) lỗ xuyên sàn: gộp mọi mảnh đã vỡ → 1 lần tô trời (1 path → không lộ đường ráp giữa các mảnh) + chiều sâu vực
  _skyRepaint(()=>{ ctx.beginPath(); for(const s of open){ s.P.forEach((p,j)=>j?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); } });
  const EM=14*u; ctx.save(); ctx.beginPath(); ctx.rect(-EM,-EM,W+EM*2,H+EM*2); ctx.clip();   // thành đá + mép cắt sáng CHỈ trong sàn (ngoài sàn là trời trống, không có thành đá)
  if(T.shade && T.shadeN===open.length) ctx.drawImage(T.shade[0],T.shade[1],T.shade[2],T.shade[3],T.shade[4]);
  else { const r=_flHoleShade(open,u,true); if(r){ const c=T.shadeC||(T.shadeC=document.createElement('canvas')); c.width=r[0].width; c.height=r[0].height; c.getContext('2d').drawImage(r[0],0,0); T.shade=[c,r[1],r[2],r[3],r[4]]; T.shadeN=open.length; } }
  ctx.restore();
  // 3) mảnh đá vỡ: cắt từ chính mặt sân, toác ra rồi RƠI xuống vũ trụ (nhỏ dần theo chiều sâu, xoay, tối dần, văng nhẹ ra 2 bên)
  if(!_floorCache) _floorCache=_floorBuild(); const F=_floorCache, S=_ARENA_SS;
  const now=performance.now();   // ⏱️ tính theo ĐỒNG HỒ (như cầu tím) chứ không đếm khung → máy chậm / xuất video vẫn khớp nhịp cầu
  for(const s of open){ if(s.gone) continue; if(s.t0==null) s.t0=now; const t=(now-s.t0)/16.667, tt=t-s.dl;   // t, tt: đơn vị "khung 60fps"
    if(!s.c){ const P=_flClip(s.P,-F.ML,-F.MT,W+F.ML,H+F.MB); if(P.length<3){ s.gone=true; continue; } s.on=s.cx>=0 && s.cx<=W && s.cy>=0 && s.cy<=H;   // mảnh trên mặt sân (ngoài sân = chỉ có trời → không viền)
      const c=document.createElement('canvas'); c.width=Math.ceil(s.bw*S)+2; c.height=Math.ceil(s.bh*S)+2; const g=c.getContext('2d'); g.scale(S,S); g.translate(-s.bx,-s.by);
      g.beginPath(); P.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.closePath(); g.clip(); g.drawImage(F.c,-F.ML,-F.MT,W+F.ML*2,H+F.MT+F.MB);
      if(s.on){ g.strokeStyle='rgba(16,8,34,0.45)'; g.lineWidth=1.4*u; g.stroke(); } s.c=c; }   // mép mảnh sẫm nhẹ (không viền sáng → không thành lưới)
    const m=Math.max(0,tt), z=s.vz*m+0.0025*m*m, sc=1/(1+z*1.6), fade=1-Math.min(1,z/6); if(sc<0.06 || fade<=0){ s.gone=true; s.c=null; continue; }
    const x=s.cx+s.dx*m*u, y=s.cy+z*38*u+s.dy*m*u, dark=Math.min(0.7,z*0.4), w=s.c.width/S, hh=s.c.height/S;
    ctx.save(); ctx.translate(x,y); ctx.rotate(s.vr*m); ctx.scale(sc,sc);
    if(m>0){ ctx.globalAlpha=Math.min(1,sc*1.5)*0.9*fade; ctx.filter=`brightness(${(0.35*(1-dark)).toFixed(3)})`; ctx.drawImage(s.c,s.bx-s.cx,s.by-s.cy+5*u,w,hh); }   // bề dày mảnh (mặt dưới tối)
    ctx.filter=`brightness(${(1-dark).toFixed(3)})`; ctx.globalAlpha=Math.min(1,sc*1.5)*fade; ctx.drawImage(s.c,s.bx-s.cx,s.by-s.cy,w,hh); ctx.filter='none';
    if(t<10 && s.on){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=1-t/10; ctx.strokeStyle='rgba(225,190,255,1)'; ctx.lineWidth=1.5*u; ctx.beginPath(); s.P.forEach((p,j)=>j?ctx.lineTo(p[0]-s.cx,p[1]-s.cy):ctx.moveTo(p[0]-s.cx,p[1]-s.cy)); ctx.closePath(); ctx.stroke(); }   // ⚡ mép vỡ loé tím lúc vừa toác
    ctx.restore(); }
}
// (kiểu cũ — chỉ dùng khi thiếu d3): rãnh trơn tô trời theo đường cầu
function _mwDrawHoleSmooth(){
  const T=mwHole; if(!T || T.len<=0) return;
  const cx=Math.cos(T.ang), cy=Math.sin(T.ang), nx=-cy, ny=cx, step=8, N=Math.max(2,Math.ceil(T.len/step));
  const w=(i,sd)=>T.R*(1+0.16*(T.seed[(i*2+sd)%T.seed.length]-0.5));
  const P=(d,dn,dc,r)=>[T.x+cx*d+(nx*dn+cx*dc)*r, T.y+cy*d+(ny*dn+cy*dc)*r];
  ctx.save(); ctx.beginPath();   /* 🕳️ khoét XUYÊN tấm sân đá → lộ bầu trời vũ trụ bên dưới (trước là tô màu nền phẳng) */
  for(let i=0;i<=N;i++){ const p=P(Math.min(T.len,i*step),1,0,w(i,0)); ctx.lineTo(p[0],p[1]); }                         // mép trái, chạy tới
  for(let k=1;k<8;k++){ const t=k*Math.PI/8, p=P(T.len,Math.cos(t),Math.sin(t),w(N+k,1)); ctx.lineTo(p[0],p[1]); }        // đầu tròn phía trước
  for(let i=N;i>=0;i--){ const p=P(Math.min(T.len,i*step),-1,0,w(i,1)); ctx.lineTo(p[0],p[1]); }                         // mép phải, chạy về
  for(let k=1;k<8;k++){ const t=k*Math.PI/8, p=P(0,-Math.cos(t),-Math.sin(t),w(k,0)); ctx.lineTo(p[0],p[1]); }           // đầu tròn phía sau
  ctx.closePath(); ctx.clip(); _skyFillClipped(); ctx.restore(); }
let mwShards=[];   // 🪟 mảnh vỡ CẮT TỪ CHÍNH KHUNG HÌNH (sân/chữ/meme) — bung ra rồi bị hút xoáy vào cầu tím
const MEW_GOJO_IMG=new Image(); MEW_GOJO_IMG.onload=()=>{ MEW_GOJO_IMG._crop={sx:0,sy:0,sw:MEW_GOJO_IMG.naturalWidth,sh:MEW_GOJO_IMG.naturalHeight}; };
MEW_GOJO_IMG.src='assets/img/mewingcat/MEW_GOJO_IMG.webp';   // 🧿 Gojo Cat (ảnh user gửi) — dáng lúc cast
let mwPurple=null;   // cảnh đang chạy
let mwBits=[];       // bụi tím / mảnh vỡ / hạt năng lượng
function _mwPurpleStart(f){
  const e=_sdFoe(f); if(!e) return;
  f._mwGojo=true;
  if(f._mewMusic){ _stopLoopAudio(f._mewMusic); f._mewMusic=null; }   // 🔇 tắt nhạc mewing (gọi tượng) suốt chiêu
  mwPurple={f, e, t0:performance.now(), ang:Math.atan2(e.y-f.y,e.x-f.x), R:f.size*1.45, fired:false, done:false, kill:[]};
  mwPurple.hush=_mwHush(f);   // 🔇 mọi tiếng của meme khác dừng hẳn — chỉ còn Mewing Cat
  battleFreezeTimer=Math.max(battleFreezeTimer,3);
  playSample('ultimate_charge_2',1.0); addShake(4,8);
}
// 🔇 Gojo Cat cast (anh dặn 10/11): TẠM DỪNG mọi tiếng lặp / nhạc của meme khác (nhạc meme âm nhạc, clip Azel… — hình của chúng chạy theo
//   tiếng nên cũng đứng hình; thời gian trận thì battleFreezeTimer đã dừng). Hết cảnh: meme còn sống phát tiếp đúng chỗ dở, meme bị xoá thì thôi.
const _mwGlobalLoops=()=>[_flyingCatTheme,_burnLoop,_narutoIntroAudio,_fkGasSfx,_fkAnthemSfx,_egBgm,_saSfx,_dpRainSfx,_wcRainSfx,_dlPourSfx,_duoLzSfx,_hmBoxSfx,_hmCrawlSfx,_hlSfx];
function _mwHush(f){ const out=[], add=(a,o,k)=>{ if(a instanceof HTMLMediaElement && !a.paused && !a.ended){ try{ a.pause(); a._mwHush=true; out.push([a,o,k]); }catch(e){} } };
  for(const u of fighters){ if(u===f) continue; for(const k in u){ const a=u[k]; if(a instanceof HTMLMediaElement) add(a,u,k); } }
  _mwGlobalLoops().forEach(a=>add(a,null,null));
  return out; }
function _mwUnhush(q){ const G=_mwGlobalLoops(); for(const [a,o,k] of (q.hush||[])){ a._mwHush=false;
    if(o ? (o.dead || o._mwErased || o[k]!==a) : !G.includes(a)) continue;   // chủ đã bị xoá / tiếng đã bị thay → không bật lại
    try{ a.play().catch(()=>{}); }catch(e){} } q.hush=null; }
function _mwFinger(q){ const f=q.f, L=f._lastSprite; if(!L || L.img!==MEW_GOJO_IMG) return _mwHand(q);
  const fl=(L.fl!==undefined?L.fl:L.flip); return [f.x+(fl?-1:1)*(0.47-0.5)*L.dw, f.y+(0.63-0.5)*L.dh]; }
function _mwHand(q){ const f=q.f; return [f.x+Math.cos(q.ang)*f.size*1.15, f.y+Math.sin(q.ang)*f.size*1.15-f.size*0.08]; }
function _mwDust(x,y,s,n){ for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, sp=1+Math.random()*5;
  mwBits.push({k:'dust',x:x+(Math.random()-0.5)*s,y:y+(Math.random()-0.5)*s,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-1,r:1.5+Math.random()*3.5,t:0,T:40+Math.random()*30,c:Math.random()<0.5?'#d48bff':(Math.random()<0.5?'#ffffff':'#7c3aed')}); } }
function _mwPurpleTick(){
  const q=mwPurple; if(!q) return;
  const now=performance.now(), ms=now-q.t0, f=q.f;
  if(!f || f.dead){ _mwUnhush(q); mwPurple=null; if(f) f._mwGojo=false; battleFreezeTimer=0; _mwTravelStop(); return; }
  battleFreezeTimer=Math.max(battleFreezeTimer,3);   // ⏸️ thời gian đứng yên suốt cảnh
  const [hx,hy]=_mwHand(q);
  if(!q.fired && ms<MW_STOP_MS && Math.random()<0.6){ const a=Math.random()*Math.PI*2, d=f.size*(2+Math.random()*3);   // hạt năng lượng lơ lửng bị hút về tay
    mwBits.push({k:'mote',x:hx+Math.cos(a)*d,y:hy+Math.sin(a)*d,tx:hx,ty:hy,t:0,T:50,c:Math.random()<0.5?'#b388ff':'#e1bee7'}); }
  if(!q.blueSnd && ms>=MW_T.blueIn){ q.blueSnd=true; playSample('spell_1',0.8); }
  if(!q.redSnd && ms>=MW_T.redIn){ q.redSnd=true; playSample('spell_2',0.8); }
  if(!q.gojoSnd && ms>=MW_GOJO_AT){ q.gojoSnd=true; playPrioritySample('mw_gojo',MW_SND_VOL,1,1.8); }   // 🔊 dung hợp + bắn (bus ưu tiên, các tiếng khác lặn xuống)
  if(!q.merged && ms>=MW_T.merge){ q.merged=true; addShake(5,30); }
  if(!q.fired && ms>=MW_STOP_MS){   // 💥 BẮN
    q.fired=true; q.fireT=now; q.sx=hx+Math.cos(q.ang)*q.R*1.05; q.sy=hy+Math.sin(q.ang)*q.R*1.05;   // xuất phát trước mặt, không che mèo
    [q.fx,q.fy]=_mwFinger(q);   // điểm sáng ở đầu ngón tay — nở bung từ đây
    _mwTravelStart();   // 🔊 tiếng càn quét loop suốt đường bay
    mwHole={x:q.sx, y:q.sy, ang:q.ang, len:0, R:q.R*1.05, seed:Array.from({length:400},()=>Math.random())};   // 🕳️ bắt đầu khoét sàn
    addShake(5,60);   // rung ≤5: không kích hoạt chớp trắng hình chữ nhật của khung sân
  }
  if(q.fired && !q.done){
    const L=(now-q.fireT)*MW_SPEED; q.len=L; mwHole.len=L; if(_mwTravelSfx) _duckMix(0.4);   // các tiếng khác lặn xuống suốt lúc cầu bay
    const cx=Math.cos(q.ang), cy=Math.sin(q.ang), ox=q.sx+cx*L, oy=q.sy+cy*L;
    const hit=(x,y,r)=>{ const px=x-q.sx, py=y-q.sy, along=Math.max(0,Math.min(L,px*cx+py*cy)); return Math.hypot(px-cx*along, py-cy*along) < q.R*1.05+r; };
    for(const u of fighters){ if(u===f || u.dead || u._mwErased) continue;          // ☠️ meme (cả đồng minh) trên đường bay → xoá
      if(!u._mwHit && hit(u.x,u.y,u.size*0.55)){ u._mwHit=true; q.kill.push(u); q.shatter=(q.shatter||[]).concat([u]); _mwDust(u.x,u.y,u.size*1.2,40); addShake(5,24); playSample('death_break',0.9); } }
    for(const arr of _hpSummonArrays()) for(const u of arr){ if(!u || u.dead || !(u.hp>0)) continue;   // quân triệu hồi 2 phe — KỂ CẢ tượng của chính Mewing Cat
      const dx=ox-u.x, dy=oy-u.y, d=Math.hypot(dx,dy)||1, PR=q.R*4.5;
      if(d<PR){ const k=1-d/PR, pull=1.5+k*k*9;   // 🌪️ lại gần cầu là bị cuốn vào: kéo về tâm + xoáy vòng
        u.x+=dx/d*pull+(-dy/d)*pull*0.6; u.y+=dy/d*pull+(dx/d)*pull*0.6; }
      if(hit(u.x,u.y,(u.size||20)*0.55) || d<q.R*0.9){ q.shatterAt=(q.shatterAt||[]).concat([[u.x,u.y,(u.size||20)]]); _dlGiet(u,f,true); u.hp=0; u.dead=true; _mwDust(u.x,u.y,(u.size||20)*1.2,18); } }
    for(let i=projectiles.length-1;i>=0;i--){ const p=projectiles[i]; if(hit(p.x,p.y,p.size||4)) projectiles.splice(i,1); }   // đạn đang bay
    const C=_fxCoverRect(1.25), m=q.R*2;
    if(ox<C[0]-m || ox>C[0]+C[2]+m || oy<C[1]-m || oy>C[1]+C[3]+m){ q.done=true; q.endT=now; }
  }
  if(q.done && _mwTravelSfx){ const k=1-(now-q.endT)/400; if(k<=0) _mwTravelStop(); else if(_mwTravelSfx._gainNode) _mwTravelSfx._gainNode.gain.value=_mwTravelSfx._mwG*k; else _mwTravelSfx.volume=k; }   // 🔉 cầu ra khỏi màn → tiếng nhỏ dần 0.4s rồi tắt
  if(q.done && now-q.endT>=MW_AFTER_MS){
    _mwTravelStop();   // ✅ kết thúc: thời gian chạy lại, chốt chết các meme đã bị xoá
    battleFreezeTimer=0; mwPurple=null; mwShards=[];
    for(const u of q.kill){ _stopFighterSfx(u); _forceKill(u,f); if(!u.dead){ _dlGiet(u,f); u.hp=0; u.dead=true; u._deathTick=tick; } }
    _mwUnhush(q);   // 🔊 meme còn sống phát tiếp
    f._mwGojo=!fighters.some(u=>u!==f && u.team!==f.team && !u.dead);   // 🏆 thắng bằng Hollow Purple → giữ luôn dáng Gojo
  }
  { const o=mwPurple && mwPurple.fired && !mwPurple.done ? [mwPurple.sx+Math.cos(mwPurple.ang)*mwPurple.len, mwPurple.sy+Math.sin(mwPurple.ang)*mwPurple.len] : null;
    for(let i=mwShards.length-1;i>=0;i--){ const d=mwShards[i]; d.t++;
      if(d.t<d.burst || !o){ d.x+=d.vx; d.y+=d.vy; d.vx*=0.93; d.vy*=0.93; d.rot+=d.vr; }        // bung ra, xoay
      else { const dx=o[0]-d.x, dy=o[1]-d.y, dist=Math.hypot(dx,dy)||1, pull=0.5+d.t*0.035;   // bị hút xoáy vào cầu
        d.vx=d.vx*0.9+dx/dist*pull+(-dy/dist)*pull*0.9; d.vy=d.vy*0.9+dy/dist*pull+(dx/dist)*pull*0.9; d.x+=d.vx; d.y+=d.vy; d.rot+=d.vr*1.6;
        if(dist<mwPurple.R*0.55){ d.dead=true; } }
      if(d.dead || d.t>=d.T){ mwShards.splice(i,1); } } }
  for(let i=mwBits.length-1;i>=0;i--){ const b=mwBits[i]; b.t++;
    if(b.k==='dust' && (!mwPurple || mwPurple.done)) b.T=Math.min(b.T,b.t+10);   // cầu đi khỏi → bụi còn sót tan nhanh, không đọng lại
    if(b.k==='mote'){ b.x+=(b.tx-b.x)*0.07; b.y+=(b.ty-b.y)*0.07; }
    else if(b.k==='dust' && mwPurple && mwPurple.fired && !mwPurple.done){ const q2=mwPurple, ox=q2.sx+Math.cos(q2.ang)*q2.len, oy=q2.sy+Math.sin(q2.ang)*q2.len, dx=ox-b.x, dy=oy-b.y, d=Math.hypot(dx,dy)||1, pull=0.6+b.t*0.06;   // 🌪️ bụi tan rã bị CUỐN vào cầu tím (không đọng lại chỗ meme vừa bị xoá)
      b.vx=b.vx*0.88+dx/d*pull+(-dy/d)*pull*0.8; b.vy=b.vy*0.88+dy/d*pull+(dx/d)*pull*0.8; b.x+=b.vx; b.y+=b.vy; if(d<q2.R*0.5) b.t=b.T; }
    else { b.x+=b.vx; b.y+=b.vy; b.vx*=0.95; b.vy*=0.95; if(b.k==='chunk'){ b.vy+=0.12; b.rot+=b.vr; } }
    if(b.t>=b.T) mwBits.splice(i,1); }
}
// cầu năng lượng (xanh/đỏ/tím): quầng sáng → vòng xoáy → dải tối → lõi trắng loá → tia sao 4 cánh
function _mwOrb(x,y,r,pal,spin,a){
  const tm=performance.now()/1000;
  ctx.save(); ctx.globalAlpha=a; ctx.globalCompositeOperation='lighter';
  let g=ctx.createRadialGradient(x,y,0,x,y,r*2.8); g.addColorStop(0,`rgba(${pal[0]},0.55)`); g.addColorStop(0.35,`rgba(${pal[1]},0.25)`); g.addColorStop(1,`rgba(${pal[1]},0)`);
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r*2.8,0,Math.PI*2); ctx.fill();
  ctx.lineCap='round';
  for(let i=0;i<5;i++){ const st=spin+i*1.26+tm*(2+i*0.4), rr=r*(0.55+i*0.11);   // vòng xoáy năng lượng
    ctx.strokeStyle=`rgba(${pal[i%2?0:1]},${0.75-i*0.1})`; ctx.lineWidth=Math.max(1.2,r*(0.12-i*0.015)); ctx.beginPath(); ctx.arc(x,y,rr,st,st+Math.PI*(0.9+0.25*Math.sin(tm*3+i))); ctx.stroke(); }
  ctx.strokeStyle=`rgba(${pal[0]},0.95)`; ctx.lineWidth=Math.max(1.5,r*0.09); ctx.shadowColor=`rgb(${pal[0]})`; ctx.shadowBlur=r*0.6; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.stroke(); ctx.shadowBlur=0;
  g=ctx.createRadialGradient(x,y,0,x,y,r*0.62); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(0.45,`rgba(${pal[2]},0.95)`); g.addColorStop(1,`rgba(${pal[0]},0)`);
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r*0.62,0,Math.PI*2); ctx.fill();
  const fl=r*(1.6+0.25*Math.sin(tm*9)); ctx.fillStyle='rgba(255,255,255,0.85)';   // tia sao 4 cánh
  for(const [dx,dy] of [[1,0],[0,1]]){ ctx.beginPath(); ctx.moveTo(x-dx*fl,y-dy*fl); ctx.lineTo(x+dy*r*0.08,y+dx*r*0.08); ctx.lineTo(x+dx*fl,y+dy*fl); ctx.lineTo(x-dy*r*0.08,y-dx*r*0.08); ctx.closePath(); ctx.fill(); }
  ctx.restore(); }
// 🪟 cắt n mảnh hình đa giác từ CHÍNH canvas tại vùng (x,y,size) (toạ độ world) → mảnh bung ra rồi bị hút vào cầu
function _mwCutShards(x,y,sz,n,ox,oy){
  if(mwShards.length>420) return;
  const M=ctx.getTransform(), cv=ctx.canvas, sc=Math.hypot(M.a,M.b)||1;
  for(let i=0;i<n;i++){
    const s=n>1 ? sz*(0.28+Math.random()*0.22) : sz, px=n>1 ? x+(Math.random()-0.5)*sz*1.2 : x, py=n>1 ? y+(Math.random()-0.5)*sz*1.2 : y;
    const P=M.transformPoint({x:px,y:py}), ds=Math.max(4,Math.round(s*sc));
    const c=document.createElement('canvas'); c.width=c.height=ds;
    try{ c.getContext('2d').drawImage(cv, P.x-ds/2, P.y-ds/2, ds, ds, 0,0,ds,ds); }catch(e){ continue; }
    const a=Math.atan2(py-oy,px-ox)+(Math.random()-0.5)*0.8, sp=1+Math.random()*3.5, poly=[]; const m=3+((Math.random()*3)|0);
    for(let k=0;k<m;k++){ const aa=k/m*Math.PI*2+Math.random()*0.6, rr=0.35+Math.random()*0.15; poly.push([Math.cos(aa)*rr,Math.sin(aa)*rr]); }
    mwShards.push({img:c, x:px, y:py, s, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp-0.6, rot:0, vr:(Math.random()-0.5)*0.25, t:0, burst:10+Math.random()*16, T:220, poly}); } }
function _mwDrawShards(){
  for(const d of mwShards){ const o=mwPurple&&mwPurple.fired ? [mwPurple.sx+Math.cos(mwPurple.ang)*mwPurple.len, mwPurple.sy+Math.sin(mwPurple.ang)*mwPurple.len] : [d.x,d.y];
    const dist=Math.hypot(o[0]-d.x,o[1]-d.y), k=Math.max(0.15,Math.min(1,dist/(mwPurple?mwPurple.R*2:60)));   // càng gần cầu càng teo lại
    ctx.save(); ctx.translate(d.x,d.y); ctx.rotate(d.rot); ctx.scale(k,k);
    ctx.beginPath(); d.poly.forEach((p,i)=>i?ctx.lineTo(p[0]*d.s*2,p[1]*d.s*2):ctx.moveTo(p[0]*d.s*2,p[1]*d.s*2)); ctx.closePath();
    ctx.save(); ctx.clip(); ctx.drawImage(d.img,-d.s/2,-d.s/2,d.s,d.s); ctx.restore();
    ctx.lineWidth=1; ctx.strokeStyle=`rgba(220,170,255,${0.85*k})`; ctx.stroke();   // mép mảnh vỡ ánh tím
    ctx.restore(); } }
// 🌀 bóp méo không gian: chụp vùng quanh (x,y) bán kính r từ chính canvas, vẽ lại thành 9 vành đồng tâm — vành càng trong càng
//    xoắn mạnh + phóng to (kéo cảnh vật vào tâm như hố trọng lực); thêm lớp tím phủ nhẹ ở vành giữa cho cảm giác không gian bị nén
let _mwWarpCv=null;
function _mwWarp(x,y,r,tm){
  const M=ctx.getTransform(), cv=ctx.canvas, sc=Math.hypot(M.a,M.b)||1, P=M.transformPoint({x,y}), dr=Math.round(r*sc), D=dr*2;
  if(D<8) return;
  if(!_mwWarpCv) _mwWarpCv=document.createElement('canvas');
  if(_mwWarpCv.width!==D){ _mwWarpCv.width=D; _mwWarpCv.height=D; }
  const g=_mwWarpCv.getContext('2d'); g.clearRect(0,0,D,D);
  try{ g.drawImage(cv, P.x-dr, P.y-dr, D, D, 0,0, D,D); }catch(e){ return; }
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.translate(P.x,P.y);
  const N=9;
  for(let i=0;i<N;i++){ const ro=dr*(1-i/N), ri=dr*(1-(i+1)/N), u=i/(N-1);   // u: 0 = vành ngoài → 1 = sát tâm
    ctx.save(); ctx.beginPath(); ctx.arc(0,0,ro,0,Math.PI*2); ctx.arc(0,0,Math.max(0,ri),0,Math.PI*2,true); ctx.clip();
    ctx.rotate((0.18+u*u*1.9)*Math.sin(tm*0.9+u)+u*u*1.4); const z=1+u*u*0.9; ctx.scale(z,z);
    ctx.drawImage(_mwWarpCv,-dr,-dr,D,D);
    ctx.restore(); }
  const g2=ctx.createRadialGradient(0,0,dr*0.35,0,0,dr); g2.addColorStop(0,'rgba(80,0,160,0.25)'); g2.addColorStop(0.6,'rgba(120,40,255,0.12)'); g2.addColorStop(1,'rgba(120,40,255,0)');
  ctx.fillStyle=g2; ctx.beginPath(); ctx.arc(0,0,dr,0,Math.PI*2); ctx.fill();
  ctx.restore(); }
function _mwBolt(x1,y1,x2,y2,col,w,a){ const pts=_genLightPts(x1,y1,x2,y2,Array.from({length:24},()=>Math.random()),4,0);
  ctx.save(); ctx.globalAlpha=a; ctx.globalCompositeOperation='lighter'; ctx.lineJoin='round'; ctx.lineCap='round';
  for(const [lw,c] of [[w*3,`rgba(${col},0.25)`],[w,'rgba(255,255,255,0.95)']]){ ctx.lineWidth=lw; ctx.strokeStyle=c; ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.stroke(); }
  ctx.restore(); }
// 🔮 KHỐI PLASMA (giống ảnh mẫu Hollow Purple): thân cầu màu đậm mép sẫm, plasma cuộn xoáy hỗn loạn bên trong, hạt sáng lấm tấm,
//    lõi loá MÉO MÓ (không tròn đều), mép lởm chởm phát sáng. Cầu XANH / ĐỎ dùng đúng màu của nó (không loá trắng như nhau).
const MW_PLASMA={ blue:{core:'215,235,255', light:'90,170,255', mid:'25,80,255', dark:'5,15,110', coreK:0.18},
                  red:{core:'255,220,210', light:'255,110,90', mid:'225,15,35', dark:'100,0,10', coreK:0.18},
                  purple:{core:'255,248,255', light:'225,160,255', mid:'150,55,255', dark:'35,0,80', coreK:0.42} };
function _mwPlasma(x,y,r,key,seed,a){
  const P=MW_PLASMA[key], tm=performance.now()/1000, sd=seed||0;
  ctx.save(); ctx.globalAlpha=a;
  ctx.globalCompositeOperation='lighter';
  let g=ctx.createRadialGradient(x,y,r*0.4,x,y,r*2.3); g.addColorStop(0,`rgba(${P.mid},0.45)`); g.addColorStop(0.5,`rgba(${P.mid},0.14)`); g.addColorStop(1,`rgba(${P.mid},0)`);
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r*2.3,0,Math.PI*2); ctx.fill();   // quầng màu
  ctx.globalCompositeOperation='source-over';
  const rim=a2=>r*(1+0.06*Math.sin(a2*5+tm*3+sd)+0.04*Math.sin(a2*11-tm*4));   // mép lởm chởm
  const blob=()=>{ ctx.beginPath(); for(let i=0;i<=48;i++){ const a2=i/48*Math.PI*2, rr=rim(a2); i?ctx.lineTo(x+Math.cos(a2)*rr,y+Math.sin(a2)*rr):ctx.moveTo(x+Math.cos(a2)*rr,y+Math.sin(a2)*rr); } ctx.closePath(); };
  g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(${P.light},0.95)`); g.addColorStop(0.55,`rgba(${P.mid},0.92)`); g.addColorStop(0.9,`rgba(${P.dark},0.9)`); g.addColorStop(1,`rgba(${P.dark},0.55)`);
  blob(); ctx.fillStyle=g; ctx.fill();   // thân cầu
  ctx.save(); blob(); ctx.clip(); ctx.globalCompositeOperation='lighter';
  for(let i=0;i<16;i++){ const dir=i%2?1:-1, ang=sd+i*2.399+tm*(0.5+(i%5)*0.22)*dir, d=r*(0.12+0.72*((i*0.618)%1)), br=r*(0.2+0.12*Math.sin(tm*2+i));   // plasma cuộn xoáy
    const bx=x+Math.cos(ang)*d, by=y+Math.sin(ang)*d; const bg=ctx.createRadialGradient(bx,by,0,bx,by,br); bg.addColorStop(0,`rgba(${i%3?P.light:P.core},0.32)`); bg.addColorStop(1,`rgba(${P.light},0)`);
    ctx.fillStyle=bg; ctx.beginPath(); ctx.arc(bx,by,br,0,Math.PI*2); ctx.fill(); }
  ctx.lineCap='round';
  for(let i=0;i<7;i++){ const st=sd+i*0.9+tm*(1.4+i*0.25)*(i%2?1:-1), rr=r*(0.3+i*0.09);   // dải xoáy
    ctx.strokeStyle=`rgba(${P.light},${0.38-i*0.03})`; ctx.lineWidth=Math.max(1,r*0.05); ctx.beginPath(); ctx.arc(x,y,rr,st,st+1.6+0.6*Math.sin(tm+i)); ctx.stroke(); }
  for(let i=0;i<34;i++){ const ang=sd*3+i*2.17+tm*(0.25+(i%4)*0.1), d=r*Math.sqrt(((i*0.381)%1))*0.92, tw=0.35+0.65*Math.abs(Math.sin(tm*4+i*1.7));   // hạt sáng lấm tấm
    ctx.fillStyle=`rgba(255,255,255,${0.85*tw})`; ctx.beginPath(); ctx.arc(x+Math.cos(ang)*d, y+Math.sin(ang)*d, Math.max(0.8,r*0.022*(1+(i%3))), 0, Math.PI*2); ctx.fill(); }
  for(let k=0;k<4;k++){ const ox=x+Math.sin(tm*3.1+k*1.7+sd)*r*0.1, oy=y+Math.cos(tm*2.7+k*2.3)*r*0.08, cr=r*P.coreK*(0.8+0.3*Math.sin(tm*5+k));   // lõi loá méo mó
    const cg=ctx.createRadialGradient(ox,oy,0,ox,oy,cr); cg.addColorStop(0,`rgba(${P.core},0.9)`); cg.addColorStop(1,`rgba(${P.core},0)`); ctx.fillStyle=cg; ctx.beginPath(); ctx.arc(ox,oy,cr,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
  ctx.globalCompositeOperation='lighter'; ctx.shadowColor=`rgb(${P.light})`; ctx.shadowBlur=r*0.4;   // viền sáng lởm chởm
  blob(); ctx.strokeStyle=`rgba(${P.light},0.55)`; ctx.lineWidth=Math.max(1.2,r*0.04); ctx.stroke(); ctx.shadowBlur=0;
  ctx.restore(); }
// 🪐 CẦU XANH / ĐỎ kiểu HÀNH TINH (theo ảnh mẫu): khối cầu đặc, dải mây xoáy như hành tinh khí trôi chậm, mặt sáng phía
//    trên-trái + tối dần về mép (limb), viền khí quyển phát sáng. Đỏ hồng (Reversal) bên trái, xanh ngọc (Lapse) bên phải.
const MW_PLANET={ blue:{light:'214,250,255', base:'111,214,234', mid:'63,170,205', dark:'24,84,128', glow:'130,230,255', bands:['255,255,255','40,130,180','190,245,255','80,190,220']},
                  red:{light:'255,214,224', base:'232,101,126', mid:'201,64,94', dark:'110,24,50', glow:'255,140,170', bands:['255,235,240','170,40,70','255,170,190','220,90,120']} };
function _mwPlanet(x,y,r,key,a){
  const P=MW_PLANET[key], tm=performance.now()/1000;
  ctx.save(); ctx.globalAlpha=a;
  ctx.globalCompositeOperation='lighter';
  let g=ctx.createRadialGradient(x,y,r*0.9,x,y,r*1.6); g.addColorStop(0,`rgba(${P.glow},0.35)`); g.addColorStop(1,`rgba(${P.glow},0)`);
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r*1.6,0,Math.PI*2); ctx.fill();   // quầng khí quyển
  ctx.globalCompositeOperation='source-over';
  g=ctx.createRadialGradient(x-r*0.35,y-r*0.35,r*0.1,x,y,r); g.addColorStop(0,`rgb(${P.light})`); g.addColorStop(0.45,`rgb(${P.base})`); g.addColorStop(0.85,`rgb(${P.mid})`); g.addColorStop(1,`rgb(${P.dark})`);
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();   // thân hành tinh
  ctx.save(); ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.clip();
  ctx.translate(x,y); ctx.rotate(-0.35); ctx.lineCap='round';
  for(let i=0;i<11;i++){ const by=(i/10-0.5)*1.9*r, w=r*(0.06+0.1*((i*0.53)%1)), c=P.bands[i%4];   // dải mây xoáy trôi
    ctx.strokeStyle=`rgba(${c},${0.18+0.14*((i*0.71)%1)})`; ctx.lineWidth=w; ctx.beginPath();
    for(let k=0;k<=24;k++){ const bx=-r*1.1+k/24*r*2.2, yy=by+Math.sin(bx/r*2.6+tm*0.9+i*1.3)*r*0.07+Math.sin(bx/r*6.1-tm*0.6+i)*r*0.025; k?ctx.lineTo(bx,yy):ctx.moveTo(bx,yy); }
    ctx.stroke(); }
  for(let i=0;i<3;i++){ const sx=Math.sin(tm*0.4+i*2.1)*r*0.45, sy=(i-1)*r*0.42;   // xoáy bão nhỏ trên mặt
    ctx.strokeStyle=`rgba(${P.bands[2]},0.35)`; ctx.lineWidth=r*0.035; ctx.beginPath(); ctx.ellipse(sx,sy,r*0.16,r*0.07,0,tm+i,tm+i+4.2); ctx.stroke(); }
  ctx.restore();
  g=ctx.createRadialGradient(x-r*0.3,y-r*0.3,r*0.5,x,y,r); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(0.75,'rgba(0,0,10,0.12)'); g.addColorStop(1,'rgba(0,0,20,0.45)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();   // tối dần về mép
  ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=`rgba(${P.glow},0.6)`; ctx.lineWidth=Math.max(1,r*0.035); ctx.beginPath(); ctx.arc(x,y,r*0.995,Math.PI*0.75,Math.PI*1.75); ctx.stroke();   // viền sáng phía được chiếu
  ctx.restore(); }
// 🌌 phông VŨ TRỤ lúc dừng thời gian: sao lấp lánh + tinh vân hồng (phía cầu đỏ) / xanh (phía cầu xanh), chừa vùng quanh mèo
const _mwFr=x=>{ const v=Math.sin(x)*43758.5453; return v-Math.floor(v); };
const _MW_STARS=Array.from({length:90},(_,i)=>({u:_mwFr(i*12.9898+1.1), v:_mwFr(i*78.233+4.7), r:0.6+_mwFr(i*3.7)*1.3, ph:i*1.3}));   // rải ngẫu nhiên đều (không thành hàng)
function _mwCosmos(f,C,k,bx,by,rx,ry){
  const tm=performance.now()/1000;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(const [x,y,c] of [[rx,ry,'230,80,130'],[bx,by,'60,180,255']]){ const R2=f.size*4; const g=ctx.createRadialGradient(x,y,0,x,y,R2); g.addColorStop(0,`rgba(${c},${0.22*k})`); g.addColorStop(0.5,`rgba(${c},${0.08*k})`); g.addColorStop(1,`rgba(${c},0)`); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,R2,0,Math.PI*2); ctx.fill(); }
  for(const st of _MW_STARS){ const x=C[0]+st.u*C[2], y=C[1]+st.v*C[3]; if(Math.hypot(x-f.x,y-f.y)<f.size*1.4) continue;
    const tw=0.4+0.6*Math.abs(Math.sin(tm*1.6+st.ph)); ctx.fillStyle=`rgba(235,235,255,${0.8*tw*k})`; ctx.beginPath(); ctx.arc(x,y,st.r,0,Math.PI*2); ctx.fill(); }
  ctx.restore(); }
const MW_PAL={ blue:['120,200,255','30,90,255','190,230,255'], red:['255,120,110','220,0,30','255,200,190'], purple:['215,140,255','120,30,255','240,210,255'] };
// ⚡ tia sét phân nhánh (lõi trắng + quầng tím) từ (x1,y1) tới (x2,y2)
function _mwBigBolt(x1,y1,x2,y2,w,a){
  const pts=_genLightPts(x1,y1,x2,y2,Array.from({length:48},()=>Math.random()),5,0);
  const br=[]; for(let b=0;b<3;b++){ const p=pts[Math.floor(pts.length*(0.25+Math.random()*0.5))]; const L=Math.hypot(x2-x1,y2-y1)*(0.2+Math.random()*0.25), ang=Math.atan2(y2-y1,x2-x1)+(Math.random()-0.5)*1.6;
    br.push(_genLightPts(p[0],p[1],p[0]+Math.cos(ang)*L,p[1]+Math.sin(ang)*L,Array.from({length:24},()=>Math.random()),3,0)); }
  ctx.save(); ctx.globalAlpha=a; ctx.globalCompositeOperation='lighter'; ctx.lineJoin='round'; ctx.lineCap='round';
  for(const [lw,c] of [[w*5,'rgba(150,60,255,0.18)'],[w*2.2,'rgba(200,140,255,0.55)'],[w*0.9,'rgba(255,255,255,0.95)']]){
    ctx.lineWidth=lw; ctx.strokeStyle=c; ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.stroke();
    ctx.lineWidth=lw*0.55; for(const B of br){ ctx.beginPath(); B.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.stroke(); } }
  ctx.restore(); }
