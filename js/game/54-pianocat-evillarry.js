// ===== 🎹 PIANO CAT: chơi Rush E + phân tích cao độ (FFT) để bắn nốt =====
// 🎸 Electric Guitar Cat dùng CHUNG engine phân tích nhạc của Piano Cat (FFT bắt onset + cao độ), chỉ khác
// danh sách bài + thứ bắn ra. Danh sách guitar hiện TRỐNG → tự lùi về dùng nhạc piano cho cơ chế vẫn chạy đúng;
// khi có file guitar thì chỉ cần nhúng vào AUDIO_SAMPLES rồi thêm key vào đây, không phải sửa gì thêm.
const GUITAR_SONGS = ['guitar_jojo','guitar_aot','guitar_s1','guitar_unravel','guitar_deltarune','guitar_bluebird','piano_megalovania','guitar_yousayrun'];   // guitar_bluebird = Blue Bird (Naruto Shippuden OP3) cover
// 😈 vệt vẽ của Evil Larry — cùng CƠ CHẾ với vệt dãi Wet Cat (đóng dấu từng đoạn ngắn vào 1 bitmap cache rồi
// mỗi frame chỉ blit 1 lần), nhưng KHÁC hẳn về hình thức: Wet Cat là dải cyan mềm nhoè; đây là nét MÁU KHÔ
// đỏ thẫm, mảnh và sắc hơn, có lõi đỏ tươi.
// ⚠️ Cùng bài học của Wet Cat: trong cache phải vẽ ĐỤC HOÀN TOÀN (alpha=1) và CHỈ 1 màu 1 bề rộng cho mỗi lớp —
// vệt ghép từ hàng trăm đoạn chồng mép nhau, vẽ trong suốt là chỗ chồng cộng dồn alpha thành từng khoanh.
function _elStamp(f){
  if(!_elTrailCache){ _elTrailCache=document.createElement('canvas');
    _elTrailCache.width=Math.ceil(W*_ARENA_SS); _elTrailCache.height=Math.ceil(H*_ARENA_SS); }
  const c=_elTrailCache.getContext('2d');
  const px=(f._elPrevX===undefined)?f.x:f._elPrevX, py=(f._elPrevY===undefined)?f.y:f._elPrevY;
  const _w=Math.max(6, f.size*0.62);
  c.save(); c.scale(_ARENA_SS,_ARENA_SS);
  c.lineJoin='round'; c.lineCap='round';
  c.shadowColor='#5b0000'; c.shadowBlur=_w*0.42;      // rìa se lại, không nhoè mềm như Wet Cat
  c.strokeStyle='#5b0000'; c.lineWidth=_w;
  c.beginPath(); c.moveTo(px,py); c.lineTo(f.x,f.y); c.stroke();
  c.shadowBlur=0;
  c.strokeStyle='#c62828'; c.lineWidth=_w*0.42;       // lõi đỏ tươi chạy giữa nét
  c.beginPath(); c.moveTo(px,py); c.lineTo(f.x,f.y); c.stroke();
  c.restore();
  f._elPrevX=f.x; f._elPrevY=f.y;
}
// 😈 Dạng MẮT ĐỎ của Evil Larry — avatar thường sẽ chuyển dần sang dạng này theo tiến độ vẽ ngôi sao.
// Toạ độ 2 con mắt đo TRỰC TIẾP từ ảnh (lọc pixel đỏ rồi lấy trọng tâm 2 cụm trái/phải), theo tỉ lệ cỡ ảnh.
const EVILLARRY_RED_IMG=new Image();
EVILLARRY_RED_IMG.src='assets/img/evillarry/EVILLARRY_RED_IMG.webp';
const _EL_EYE_L={x:0.407,y:0.219}, _EL_EYE_R={x:0.680,y:0.232};
// 😈 EVIL LARRY — NGÔI SAO QUỶ vẽ trên sàn. Đường vẽ = 5 nét sao (vẽ 1 nét liền: 0→2→4→1→3→0) rồi tới vòng tròn
// bao quanh. Larry chỉ đi dọc đường này, không đánh ai; đi hết đường là nghi lễ hoàn tất.
function _elBuildPath(sz){
  // ôm SÁT cả sàn: dùng ellipse theo đúng tỉ lệ sàn, chỉ chừa đúng bán kính thân Larry + 4px —
  // chừa ít hơn thì bounceWalls() sẽ đẩy ngược lại, Larry không bao giờ tới được điểm nằm ngoài mép.
  const cx=W/2, cy=H/2, m=(sz||44)+4;
  const rx=Math.max(20, W/2-m), ry=Math.max(20, H/2-m);
  const V=[];
  for(let i=0;i<5;i++){ const a=Math.PI/2 + i*(Math.PI*2/5); V.push({x:cx+Math.cos(a)*rx, y:cy+Math.sin(a)*ry}); }
  const path=[];
  for(const i of [0,2,4,1,3,0]) path.push(V[i]);      // ngôi sao 1 nét liền
  const N=44;                                          // vòng bao quanh
  for(let i=0;i<=N;i++){ const a=Math.PI/2 + (i/N)*Math.PI*2; path.push({x:cx+Math.cos(a)*rx, y:cy+Math.sin(a)*ry}); }
  return path;
}
// ===== 🕯️🐙 EVIL LARRY — NGHI LỄ HIẾN TẾ (anh 20/12: "nâng cấp vfx evil larry, tham khảo hiệu ứng hiến tế trong Cult of the Lamb") =====
// Chỉ lấy TINH THẦN (vòng phép đỏ–đen, nến, thứ gì đó dưới đất lôi lễ vật xuống), hình tự vẽ bằng code, nét phẳng viền đỏ:
//  ① đi qua đỉnh sao nào → NẾN ĐEN ở đỉnh đó bén lửa (5 nến)      ② vòng bao quanh: KHẮC CHỮ CỔ vào vệt máu (2 chữ / khe giữa 2 đỉnh)
//  ③ vẽ xong: cả trận ĐỨNG HÌNH, dưới chân MỖI nạn nhân (kể cả Larry) mở HỐ ĐỎ, XÚC TU ĐEN trồi lên quấn chặt (0.73s)
//  ③ vẽ xong: cả trận ĐỨNG HÌNH, dưới chân MỖI kẻ địch mở HỐ xoáy, 1 XÚC TU CHÍNH trồi lên quấn hông NHẤC BỔNG lên, xúc tu phụ ngoe nguẩy
//  ④ GIẬT TUỘT XUỐNG = 6666 (Larry KHÔNG còn tự chết) · mảnh vỡ bị lôi vào hố · xúc tu rút về · hố khép lại khi sao mờ
// Không Math.random — lắc lư / lập loè băm theo số thứ tự (luật hiệu ứng nền).
// ⏱️ (anh 20/12 tối, video mẫu Cult of the Lamb "Sacrifice Ritual" 44–51s) xúc tu TRỒI → NHẤC BỔNG nạn nhân lên → lơ lửng giãy → GIẬT TUỘT xuống hố
// 🎲 (anh 21/12 "hiến tế đa dạng animation hơn để t chọn") mỗi KIỂU HIẾN TẾ 1 bảng nhịp (khung, 60/giây):
//   'keo' = xúc tu trồi → nhấc bổng → lơ lửng giãy → GIẬT TUỘT xuống hố (kiểu 20/12)
//   'xe'  = xúc tu trồi TRÓI ngang hông nhấc lên → 2 xúc tu từ 2 MÉP MÀN thò vào, 1 nắm ĐẦU 1 nắm ĐUÔI → kéo căng → XÉ ĐÔI meme
//           → KHỰNG giữ 2 nửa → lôi cả 2 nửa + xúc tu tụt xuống hố, biến mất
const EL_SAC={
  keo:{ BURST:8, LIFT:30, YANK:64, HIT:72, END:72 },
  xe: { BURST:8, LIFT:30, IN:32, GRAB:50, TEAR:66, SINK:98, END:128, HIT:66 },
};
// 🗿 (anh 26/12) nạn nhân KHỔNG LỒ trong kiểu 'xe' (Gigachad Titan…): 4 xúc tu từ 4 góc cuốn CỔ · 2 TAY · CHÂN → kéo căng nứt da lộ thịt → xé tan 4 mảnh → lôi mất khỏi màn.
//   Có meme cỡ thường chung đội thì con đó bị xé đôi TRƯỚC (nhịp 'xe'), con khổng lồ tiếp liền sau (EL_BIG_T2)
const EL_BIG_T1={ BURST:8, LIFT:30, IN:32, GRAB:52, TEAR:80, SINK:98, END:126, HIT:80 }, EL_BIG_T2={ BURST:8, LIFT:30, IN:62, GRAB:82, TEAR:110, SINK:128, END:156, HIT:110 };
const EL_SAC_MODES=Object.keys(EL_SAC);
// chọn kiểu cho từng video: URL ?elsac=xe · window.EL_SAC_MODE='xe' (kịch bản --inject) · không chọn → băm theo nhịp trận (KHÔNG Math.random → seed đã lọc giữ nguyên)
function _elSacMode(){ let m=null; try{ m=new URLSearchParams(location.search).get('elsac'); }catch(e){}
  if(!EL_SAC[m]) m=window.EL_SAC_MODE; return EL_SAC[m] ? m : EL_SAC_MODES[Math.floor(_elH(tick*0.37+5)*EL_SAC_MODES.length)]; }
// 🔢 (anh 21/12) CON SỐ KHỔNG LỒ hiện lên sau hiến tế = TỔNG số mạng Larry đã hiến tế QUA CÁC VIDEO (cộng cả nạn nhân trận này, chỉ đếm meme, không đếm quân triệu hồi).
//   EL_SOULS_BASE = số mạng của các video Larry đã quay TRƯỚC. Quay xong 1 video Larry thắng → CỘNG số nạn nhân trận đó vào đây (sổ: docs/notes/memes.md mục Evil Larry).
//   Quay lại video cũ: ?elsouls=N hoặc window.EL_SOULS=N (kịch bản --inject) để ra đúng số lúc đó.
const EL_SOULS_BASE=4;   // sổ: 21/12 base 1 · 21/12 +1 Chill Guy (video Evil Larry vs Chill Guy seed 2) → 2 · 27/12 +2 Gigacat + Gigachad (2vs2 seed 10) → 4
function _elSoulsBase(){ let n=NaN; try{ n=parseInt(new URLSearchParams(location.search).get('elsouls'),10); }catch(e){}
  if(!(n>=0) && window.EL_SOULS>=0) n=+window.EL_SOULS; return n>=0 ? n : EL_SOULS_BASE; }
// xúc tu PHỤ quanh miệng hố (5 cái sau lưng): a = góc chân trên miệng hố · L = dài (× cỡ nạn nhân) · lean = ngả ra ngoài · turn = uốn
// (anh 21/12 "xúc tu to hơn") dài + dày gần gấp đôi bản 20/12, thêm 2 cái
const EL_TENTS=[
  { a:Math.PI+0.25,   L:2.9, lean:0.80, turn:1.0 },
  { a:Math.PI+0.80,   L:3.3, lean:0.45, turn:0.9 },
  { a:Math.PI*1.5,    L:2.6, lean:0.12, turn:0.7 },
  { a:Math.PI*2-0.80, L:3.3, lean:0.45, turn:0.9 },
  { a:Math.PI*2-0.25, L:2.9, lean:0.80, turn:1.0 },
];
const EL_PIT=1.35;   // miệng hố to hơn bản 20/12 (× v.s*1.3)
const EL_GLYPH_AT=(()=>{ const S=new Set(); for(let k=0;k<5;k++){ S.add(Math.round(8.8*k+2.9)); S.add(Math.round(8.8*k+5.9)); } return S; })();   // điểm vòng (0..44) nằm GIỮA 2 đỉnh sao, né đầu nhọn + nến
function _elH(n){ const s=Math.sin(n*12.9898+78.233)*43758.5453; return s-Math.floor(s); }
// 🔣 1 chữ cổ (tự chế: thân dọc + đầu + chân + ngạnh, băm theo vị trí) đóng dấu vào bitmap vệt — cùng 2 lớp màu nét máu.
function _elGlyph(f, idx){
  if(!_elTrailCache || !f._elPath) return;
  const p=f._elPath[idx]; if(!p) return;
  const cx=W/2, cy=H/2, k=0.84, gx=cx+(p.x-cx)*k, gy=cy+(p.y-cy)*k;
  const s=Math.max(9, f.size*0.40), h=(n)=>_elH(idx*7.31+n);
  const c=_elTrailCache.getContext('2d');
  const path=()=>{ c.beginPath();
    c.moveTo(0,-s); c.lineTo(0,s);
    const t=(h(1)*3)|0;
    if(t===0){ c.moveTo(-s*0.6,-s*0.4); c.lineTo(s*0.6,-s*0.4); }
    else if(t===1){ c.moveTo(-s*0.55,-s*0.8); c.lineTo(0,-s*0.2); c.lineTo(s*0.55,-s*0.8); }
    else { c.moveTo(s*0.42,-s*0.45); c.arc(0,-s*0.45,s*0.42,0,Math.PI*2); }
    const b=(h(2)*3)|0;
    if(b===0){ c.moveTo(-s*0.5,s*0.45); c.lineTo(s*0.5,s*0.45); }
    else if(b===1){ c.moveTo(0,s*0.25); c.lineTo(s*0.6,s*0.75); }
    else { c.moveTo(-s*0.5,s*0.95); c.lineTo(0,s*0.45); c.lineTo(s*0.5,s*0.95); }
    if(h(3)<0.5){ c.moveTo(-s*0.75,s*0.05); c.lineTo(-s*0.3,s*0.05); } else { c.moveTo(s*0.3,-s*0.05); c.lineTo(s*0.75,-s*0.05); }
  };
  c.save(); c.scale(_ARENA_SS,_ARENA_SS); c.translate(gx,gy); c.rotate(Math.atan2(p.y-cy,p.x-cx)+Math.PI/2);
  c.lineJoin='round'; c.lineCap='round';
  path(); c.strokeStyle='#5b0000'; c.lineWidth=Math.max(3,s*0.30); c.stroke();
  path(); c.strokeStyle='#c62828'; c.lineWidth=Math.max(1.3,s*0.12); c.stroke();
  c.restore();
}
// 🕯️ 5 nến đen ở 5 đỉnh sao. fade: mờ theo sao cuối nghi lễ · flare: lửa bốc cao lúc xúc tu trồi.
function _elCandles(lf, fade, flare){
  const P=lf._elPath; if(!P || fade<=0.01) return;
  const s=Math.max(1.1, lf.size/40*1.45), cx=W/2, cy=H/2;   // nến to hơn chút cho thấy trên điện thoại
  if(!lf._elLitAt) lf._elLitAt=[];
  ctx.save(); ctx.globalAlpha=fade;
  for(let j=0;j<5;j++){
    const p=P[j]; if(!p) continue;
    const x=cx+(p.x-cx)*0.90, y=cy+(p.y-cy)*0.90+8*s;
    const lit=lf._elDone || (lf._elIdx||0)>j;
    if(lit && lf._elLitAt[j]==null) lf._elLitAt[j]=_elAnimF;
    const ign=lit ? Math.min(1,(_elAnimF-lf._elLitAt[j])/8) : 0;               // bén lửa trong 8 khung
    const pop=ign<1 ? 1+Math.sin(ign*Math.PI)*0.6 : 1;                          // phụt cao 1 nhịp lúc vừa bén
    const fl=0.88+0.09*Math.sin(_elAnimF*0.31+j*1.7)+0.06*Math.sin(_elAnimF*0.83+j*2.3);
    if(lit){   // vũng sáng đỏ hắt xuống sàn tối
      const R=s*(26+flare*22)*fl*ign;
      if(R>1){ const g=ctx.createRadialGradient(x,y,0,x,y,R);
        g.addColorStop(0,'rgba(255,70,35,0.42)'); g.addColorStop(1,'rgba(110,0,0,0)');
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,R,0,Math.PI*2); ctx.fill(); }
    }
    const cw=7.5*s, ch=17*s;
    ctx.fillStyle='#14060a'; ctx.strokeStyle='#8e0b0b'; ctx.lineWidth=1.6;
    ctx.beginPath(); ctx.ellipse(x,y,cw*0.5,cw*0.22,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(x-cw/2,y-ch,cw,ch); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x-cw/2,y); ctx.lineTo(x-cw/2,y-ch); ctx.moveTo(x+cw/2,y); ctx.lineTo(x+cw/2,y-ch); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x,y-ch,cw*0.5,cw*0.22,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#8e0b0b'; ctx.beginPath(); ctx.ellipse(x-cw*0.22,y-ch+cw*0.55,cw*0.11,cw*0.4,0,0,Math.PI*2); ctx.fill();   // giọt sáp chảy
    if(lit && ign>0){
      const fh=s*11*(1+flare*0.9)*fl*pop*ign, fw=s*3.4*(1+flare*0.3), sw=Math.sin(_elAnimF*0.27+j*3.1)*s*1.6, by=y-ch-1;
      const fire=(k,col)=>{ ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x-fw*k,by);
        ctx.quadraticCurveTo(x-fw*k*1.05,by-fh*k*0.55,x+sw*k,by-fh*k); ctx.quadraticCurveTo(x+fw*k*1.05,by-fh*k*0.55,x+fw*k,by);
        ctx.quadraticCurveTo(x,by+fw*k*0.5,x-fw*k,by); ctx.fill(); };
      fire(1,'#e3261b'); fire(0.55,'#ffb43c');
    }
  }
  ctx.restore();
}
// 🐙 bắt đầu pha xúc tu: chốt nạn nhân = CHỈ PHE ĐỊCH (anh 20/12 tối: "Evil Larry không còn chết nữa") — quân triệu hồi địch TRƯỚC, meme địch SAU
function _elSeizeStart(by){
  const vic=[..._summonFoes(by.team), ...fighters.filter(f=>!f.dead && f.team!==by.team)];
  const mode=_elSacMode(), T=EL_SAC[mode];
  _elSeize={ t:0, by, flash:0, mode, T, ritT:null, vic:vic.map((u,i)=>{ const sz=Math.max(16,u.size||28);
    const lift=Math.max(sz*0.8, Math.min(sz*3.0, H*0.34, u.y-sz*1.4));   // (anh 21/12) nhấc CAO hơn (tới ×3 cỡ meme) nhưng không lọt qua mép trên sàn
    return { u, x0:u.x, y0:u.y, x:u.x, y:u.y+sz*1.0, s:sz, lift, seed:i*37+11, meme:fighters.includes(u), T }; }) };   // x,y = tâm hố (ngay dưới chân)
  if(mode==='xe'){ const V=_elSeize.vic; for(const v of V) v.big=_elBigOf(v.u); const two=V.some(v=>v.meme && !v.big);
    for(const v of V) if(v.big){ v.T=two?EL_BIG_T2:EL_BIG_T1; v.lift=0; if(v.big.titan) v.s*=0.8; v.y=v.big.by-v.s*1.3*EL_PIT*0.42*1.25; if(v.big.titan) v.u._elHide=true; }
    if(V.some(v=>v.big)){ const TT=V.map(v=>v.T).reduce((a,b)=>b.END>a.END?b:a); _elSeize.T={...T, END:TT.END, TEAR:TT.TEAR, HIT:TT.TEAR}; } }
  const T1=_elSeize.T;
  for(const v of vic){ v._elSeized=true; v.flash=0; v._hitFl=0; }   // khống chế cứng → ảnh đứng 1 khung (_hardCC)
  playSample('l2p_tentacle',0.85,T1.HIT/60+0.15);   // xúc tu trồi (tiếng riêng, chưa meme nào dùng) — ngắt ngay sau cú giật / cú xé
  playSample('l2p_rumble',0.6,T1.END/60+0.3);       // 😰 (anh 21/12 "áp lực hơn") đất gầm trầm suốt pha xúc tu
  battleFreezeTimer=Math.max(battleFreezeTimer,2);
}
// 💥 (kiểu 'keo') GIẬT XUỐNG: 6666 sát thương chuẩn cho mọi nạn nhân + mở pha hút mảnh vỡ
function _elSacrifice(S){
  _elRitT=EL_RIT_MAX;
  addShake(20,30); koZoom=Math.max(koZoom,1);
  arenaShock=Math.max(arenaShock||0,1);
  S.flash=3;   // ⬛⬜ khung âm bản lúc lôi tuột xuống
  for(const v of S.vic){ v.u.x=v.x0; v.u.y=v.y0; spawnParticles(v.x,v.y,'#b71c1c',10,false,true); spawnParticles(v.x,v.y,'#000000',6,false,true); }
  floatTexts.push({x:W/2,y:H/2,text:'6666',color:'#b71c1c',life:90,huge:true});
  playSample('larry_hit',1.0);   // 💥 tiếng nổ lúc cả sàn vỡ tan
  for(const v of S.vic){ const u=v.u; u._elSeized=false; if(!u.dead && u.hp>0) u.takeDamage(6666, S.by, false, false, '', null, false, true); }
  _elRitStart(S,62);   // con số khổng lồ đợi chữ 6666 tan gần hết (6666 sống 90 khung)
}
// 🩸 (kiểu 'xe') XÉ ĐÔI: chụp khung ảnh đang hiện của nạn nhân → 6666 → chết thì KHÔNG vỡ mảnh (_elTorn), 2 nửa do _elXeDraw vẽ
function _elTear(S,T){
  const last=T.TEAR>=S.T.TEAR;   // còn con khổng lồ xé sau thì chữ 6666 lần này tắt sớm
  S.flash=3; addShake(22,30); koZoom=Math.max(koZoom,1); arenaShock=Math.max(arenaShock||0,1);
  playSample('cine_flesh',1.0); playSample('larry_hit',1.0);
  floatTexts.push({x:W/2,y:H/2,text:'6666',color:'#b71c1c',life:last?90:40,huge:true});
  for(const v of S.vic){ if(v.T!==T) continue; const u=v.u, L=v.big ? v.big.L : u._lastSprite; v.tx=u.x; v.ty=u.y;
    if(L && L.img && (L.img.naturalWidth||L.img.width)) v.L={ img:L.img, sx:L.sx, sy:L.sy, sw:L.sw, sh:L.sh, dw:L.dw, dh:L.dh, fl:(L.fl!==undefined?L.fl:L.flip) };
    u._elTorn=!!v.L; u._elSeized=false;
    if(u.type==='chillguy'){ u._cgInvT=0; u._cgSaveUsed=true; }   // 😎 …nhưng vẫn bị xé đôi: cú xé phá bất tử, không cho thoát chết lần nữa
    { const n0=floatTexts.length; if(!u.dead && u.hp>0) u.takeDamage(6666, S.by, false, false, '', null, false, true); if(v.big) for(let i=n0;i<floatTexts.length;i++) if(floatTexts[i].isDmg) floatTexts[i].text='6666'; }   // Titan giảm 35% dame: vẫn hiện đúng số hiến tế 6666, không hiện số lẻ 4333
    if((u.dead || u.hp<=0) && v.L){ v.torn=true; if(v.big) for(const [a,b] of [[-0.2,-0.12],[0.22,-0.12],[-0.05,0],[0.1,0.02]]) spawnParticles(v.big.cx(u)+a*L.dw,v.big.cy(u)+b*L.dh,'#a31212',12,false,true); spawnParticles(u.x,u.y,'#b71c1c',16,false,true); spawnParticles(u.x,u.y,'#000000',8,false,true); }
    else { u._elTorn=false; u._elHide=false; v.free=true; u.x=v.x0; u.y=v.y0; }   // sống sót (bất tử…) / không chụp được ảnh: rơi về chỗ cũ, phần còn lại như kiểu thường
  }
}
// 😎 (anh 21/12) kiểu 'xe': Chill Guy bị xúc tu nhấc bổng → bung bất tử của nó (y như lúc thoát chết: lửa đỏ, "NOT TODAY.", sét)
//    — chỉ để người xem tưởng nó thoát, tới cú xé vẫn chết (xem _elTear). Đã dùng bất tử trong trận rồi thì thôi.
function _elCgPop(S){
  for(const v of S.vic){ const u=v.u; if(u.type!=='chillguy' || u.dead || u._cgSaveUsed) continue;
    u._cgSaveUsed=true; u._cgInvT=120;
    addShake(14,18); koZoom=Math.max(koZoom,0.85); S.flash=3;   // ⬛⬜ chớp âm bản: lửa đỏ bất tử chìm trên nền nghi lễ đỏ, cần 1 nhịp sáng để đọc ra "nổ"
    spawnParticles(u.x,u.y,'#ff5252',22,false,true); spawnParticles(u.x,u.y,'#ffffff',30,false,true);
    u._cgSay={ text:'NOT TODAY.', life:70, maxLife:70, red:true };
    playSample('holy_thunder',0.9);
  }
}
// sau cú hiến tế: mở pha hút mảnh vỡ + sao mờ · hẹn CON SỐ KHỔNG LỒ · ai còn sống thì con mắt mở ra nhìn
function _elRitStart(S,soulDelay){
  _elRitT=EL_RIT_MAX; S.ritT=S.t;
  const dead=S.vic.filter(v=>v.meme && (v.u.dead || v.u.hp<=0)).length;
  if(dead>0){ const b0=_elSoulsBase(); _elSoul={ t:-soulDelay, from:b0, to:b0+dead }; }   // số cũ → đếm lên số mới
  // 👁️ 6666 dame chuẩn mà VẪN còn kẻ đứng dậy (Chill Guy thoát chết, khiên King Cheems...) → thế lực tà ác không nhận
  // được lễ vật, nên tự nó mở mắt ra giữa sàn nhìn thẳng vào kẻ dám sống sót. Chỉ là màn kết, KHÔNG gây dame.
  const _elSurv=S.vic.map(v=>v.u).filter(u=>fighters.includes(u) && !u.dead);
  if(_elSurv.length) _elEyePend={ target:_elSurv[0] };
}
// độ NHẤC (0..1) của nạn nhân theo khung: trồi → bê bổng lên → lơ lửng giãy → (keo) giật tuột xuống · (xe) giữ trên cao tới lúc xé
function _elLiftK(S,T){
  const t=S.t;
  if(t<T.BURST) return 0;
  if(t<T.LIFT) return _elEaseBack((t-T.BURST)/(T.LIFT-T.BURST))*1.0;
  if(S.mode==='xe') return 1+0.04*Math.sin((t-T.LIFT)*0.35);
  if(t<T.YANK) return 1+0.05*Math.sin((t-T.LIFT)*0.35);
  if(t<T.HIT){ const k=(t-T.YANK)/(T.HIT-T.YANK); return Math.max(0,1-k*k*1.05); }
  return 0;
}
// ⏱️ chạy MỖI KHUNG (lớp vẽ sàn) — giữ trận đứng hình tới hết pha xúc tu, dời nạn nhân theo xúc tu
function _elSeizeTick(){
  const S=_elSeize; if(!S) return;
  if(S.flash>0) S.flash--;
  const T0=S.T, t=S.t, xe=S.mode==='xe';
  if(t<T0.END){
    battleFreezeTimer=Math.max(battleFreezeTimer,2);
    for(const v of S.vic){ if(v.torn || v.free) continue; const T=v.T;
      const k=_elLiftK(S,T), sw=(t>=T.LIFT && t<(xe?T.GRAB:T.YANK)) ? Math.sin((t-T.LIFT)*0.16) : 0;
      const strain=(xe && t>=T.GRAB && t<T.TEAR) ? (t-T.GRAB)/(T.TEAR-T.GRAB) : 0, a=v.big?0.03:0.14;   // kéo căng: rung mạnh dần · con khổng lồ gần như không lắc
      v.u.vx=0; v.u.vy=0; v.u.flash=0; v.u._hitFl=0; v.u.x=v.x0+sw*v.s*a+(strain>0 ? (_elH(t*3.1+v.seed)-0.5)*v.s*(v.big?0.09:0.18)*strain : 0); v.u.y=v.y0-v.lift*k; }
    if(t===T0.BURST){ S.flash=3; addShake(10,16); }                   // ⬛⬜ khung âm bản lúc xúc tu trồi
    if(!xe && t===T0.YANK) playSample('l2p_whoosh',0.7,0.5);           // vút xuống
    if(xe){
      if(t===T0.LIFT) _elCgPop(S);                                     // 😎 (anh 21/12) Chill Guy nổ bất tử ngay lúc bị nhấc bổng…
      for(const T of new Set(S.vic.map(v=>v.T))){ const big=T===EL_BIG_T1||T===EL_BIG_T2;
        if(t===T.IN) playSample('l2p_whoosh',0.6,0.45);                 // xúc tu lao vào từ mép màn
        if(t===T.GRAB){ addShake(big?12:8,10); if(big) for(const v of S.vic) if(v.big && v.T===T){ if(v.big.titan) playSample('gigachad_roar',0.7,1.1); } }   // tóm chặt (Titan gầm)
        if(t>T.GRAB && t<T.TEAR && t%3===0) addShake((big?3:2)+5*(t-T.GRAB)/(T.TEAR-T.GRAB),4);
        if(t===T.TEAR) _elTear(S,T);
        if(t===T.SINK) playSample('l2p_whoosh',0.7,0.5); }              // lôi tuột xuống hố / kéo mất khỏi màn
    }
  }
  S.t++;
  if(!xe && S.t===T0.HIT) _elSacrifice(S);
  if(xe && S.t===T0.END) _elRitStart(S,0);
}
function _elEaseBack(k){ const c=1.9; k=Math.max(0,Math.min(1,k)); return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2); }
// độ mở hố: mở 10 khung đầu, khép khi sao mờ (62%→92% nghi lễ)
function _elPitOpen(S){
  let o=Math.min(1,S.t/10); o=1-Math.pow(1-o,3);
  if(S.ritT!=null && _elRitT>0){ const rp=1-_elRitT/EL_RIT_MAX; if(rp>0.62) o*=Math.max(0,1-(rp-0.62)/0.3); }
  return o;
}
// 1 dải xúc tu theo dãy điểm [x,y,góc] · w(i) bề ngang · suck: mặt có giác hút (+1 / -1, 0 = không) · edge: màu viền (null = không viền)
function _elStrip(pts, Wd, suck, fill, edge, i0){
  const N=pts.length-1, L1=[], R1=[]; i0=i0||0;
  for(let i=i0;i<=N;i++){ const th=pts[i][2], w=Wd(i), nx=-Math.sin(th), ny=Math.cos(th);
    L1.push([pts[i][0]+nx*w, pts[i][1]+ny*w]); R1.push([pts[i][0]-nx*w, pts[i][1]-ny*w]); }
  if(L1.length<2) return;
  const tip=pts[N], tw=Wd(N);
  ctx.beginPath(); ctx.moveTo(L1[0][0],L1[0][1]);
  for(let i=1;i<L1.length;i++) ctx.lineTo(L1[i][0],L1[i][1]);
  ctx.arc(tip[0],tip[1],tw,tip[2]+Math.PI/2,tip[2]-Math.PI/2,true);   // đầu TRÒN
  for(let i=R1.length-1;i>=0;i--) ctx.lineTo(R1[i][0],R1[i][1]);
  ctx.closePath(); ctx.fillStyle=fill; ctx.fill();
  if(edge!==null){ ctx.lineJoin='round'; ctx.strokeStyle=edge||'#c62828'; ctx.lineWidth=2.4; ctx.stroke(); }
  if(!suck) return;
  ctx.fillStyle='#ff5a4a';
  const inner=suck>0 ? R1 : L1;
  for(let j=2;j<inner.length-2;j+=2){ const i=i0+j, sx=inner[j][0]*0.72+pts[i][0]*0.28, sy=inner[j][1]*0.72+pts[i][1]*0.28;
    ctx.beginPath(); ctx.arc(sx,sy,Math.max(1.1,Math.min(Wd(i)*0.2,4.5)),0,Math.PI*2); ctx.fill(); }
}
// 😰 (anh 21/12 "hiến tế trông áp lực hơn") BÓNG XÚC TU KHỔNG LỒ ngoe nguẩy từ 4 mép sân (lớp nền, dưới meme) — như video mẫu, sau lưng nghi lễ có thứ gì rất to đang trườn
const EL_DREAD=[ [0,0.78,-0.55,0.62], [0,0.30,-0.25,0.50], [1,0.70,0.55,0.60], [1,0.22,0.30,0.48] ];   // [mép 0 trái / 1 phải, y (× cao), góc vươn, dài (× rộng)]
function _elDread(k){
  if(k<=0.01) return;
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip();
  for(let i=0;i<EL_DREAD.length;i++){ const [side,fy,ang,fl]=EL_DREAD[i], sg=side?-1:1, ph=_elAnimF*0.045+i*1.7;
    const L=W*fl*(0.35+0.65*k), N=16, seg=L/N, th0=(side?Math.PI:0)+ang;   // ang âm = chếch lên (trái) · dương = chếch lên (phải, quanh π)
    const pts=[]; let x=side?W+W*0.04:-W*0.04, y=H*fy; pts.push([x,y,th0]);
    for(let j=1;j<=N;j++){ const q=j/N, th=th0+sg*0.5*Math.sin(q*Math.PI*1.6-ph)*q-sg*0.9*Math.pow(q,2); x+=Math.cos(th)*seg; y+=Math.sin(th)*seg; pts.push([x,y,th]); }
    const w0=W*0.055; _elStrip(pts, j=>w0*Math.pow(1-j/N,0.7)+1, 0, `rgba(48,4,22,${0.75*k})`, `rgba(120,10,30,${0.5*k})`);
  }
  ctx.restore();
}
// 🩸 1 NỬA meme bị xé (toạ độ thân: tâm 0,0) — top: nửa trên (đầu) / dưới (đuôi), mép xé răng cưa theo seed + viền máu
function _elHalf(L, x, y, rot, sc, top, seed){
  const { img, sx, sy, sw, sh, dw, dh, fl }=L, N=10, pts=[];
  for(let i=0;i<=N;i++) pts.push([-dw*0.62+dw*1.24*i/N, (i%2 ? 1 : -1)*dh*0.045+(_elH(seed+i*1.7)-0.5)*dh*0.12]);
  ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(sc,sc);
  ctx.save(); ctx.beginPath();
  if(top){ ctx.moveTo(-dw,-dh); ctx.lineTo(dw,-dh); ctx.lineTo(dw,pts[N][1]); for(let i=N;i>=0;i--) ctx.lineTo(pts[i][0],pts[i][1]); ctx.lineTo(-dw,pts[0][1]); }
  else    { ctx.moveTo(-dw,dh);  ctx.lineTo(dw,dh);  ctx.lineTo(dw,pts[N][1]); for(let i=N;i>=0;i--) ctx.lineTo(pts[i][0],pts[i][1]); ctx.lineTo(-dw,pts[0][1]); }
  ctx.closePath(); ctx.clip();
  if(fl) ctx.scale(-1,1); ctx.drawImage(img, sx, sy, sw, sh, -dw/2, -dh/2, dw, dh); ctx.restore();
  // mép xé: chỉ trong bề ngang thân (đường răng cưa đậm đỏ thẫm + lõi đỏ) — vẽ trong vùng ảnh có hình (source-atop không dùng được vì canvas chung → vẽ mảnh, gọn)
  ctx.lineJoin='round'; ctx.lineCap='round';
  for(const [lw,col] of [[Math.max(3,dw*0.05),'#3d0000'],[Math.max(1.4,dw*0.022),'#c62828']]){ ctx.strokeStyle=col; ctx.lineWidth=lw;
    ctx.beginPath(); for(let i=1;i<N;i++){ const p=pts[i]; i===1?ctx.moveTo(p[0],p[1]):ctx.lineTo(p[0],p[1]); } ctx.stroke(); }
  ctx.restore();
}
// 🐙 (kiểu 'xe') 2 xúc tu từ 2 mép màn + 2 nửa meme — lớp trước (đè lên meme)
function _elXeDraw(S, v){
  const T=v.T, t=S.t, u=v.u, s=v.s; if(v.big) return _elBigDraw(S,v);
  if(t<T.IN || v.free) return;
  const Lr=v.L || u._lastSprite, dh=(Lr && Lr.dh) || s*2;
  const cv=_fxCoverRect(1.05), eL=cv[0]-s*0.6, eR=cv[0]+cv[2]+s*0.6;
  // tâm + góc 2 nửa
  let cTop, cBot, rT=0, rB=0, sc=1, sinkK=0;
  if(!v.torn){ cTop=cBot=[u.x,u.y]; }
  else {
    const e0=Math.min(1,(t-T.TEAR)/6), e=1-Math.pow(1-e0,3)+0.12*Math.sin(e0*Math.PI);   // giật toạc ra trong 6 khung, hơi nảy quá
    const tr=(_elH(t*2.3+v.seed)-0.5)*s*0.05;                                              // khựng: run nhẹ
    cTop=[v.tx-s*1.15*e+tr, v.ty-s*0.45*e]; cBot=[v.tx+s*1.15*e-tr, v.ty+s*0.28*e]; rT=-0.5*e; rB=0.42*e;
    if(t>=T.SINK){ sinkK=Math.min(1,(t-T.SINK)/(T.END-T.SINK)); const q=sinkK*sinkK, px=v.x, py=v.y+s*1.5;
      cTop=[cTop[0]+(px-s*0.25-cTop[0])*q, cTop[1]+(py-cTop[1])*q]; cBot=[cBot[0]+(px+s*0.25-cBot[0])*q, cBot[1]+(py-cBot[1])*q];
      rT-=0.9*q; rB+=0.9*q; sc=1-0.45*q; }
  }
  // chỗ nắm: đầu (nửa trên) ↔ xúc tu trái · đuôi (nửa dưới) ↔ xúc tu phải
  const at=(c,r,ly)=>[c[0]-Math.sin(r)*ly*sc, c[1]+Math.cos(r)*ly*sc];
  const gH=at(cTop,rT,-dh*0.34), gT=at(cBot,rB,dh*0.36);
  const pull=(t>=T.GRAB && t<T.TEAR) ? (t-T.GRAB)/(T.TEAR-T.GRAB) : 0;
  if(pull>0){ gH[0]-=s*0.1*pull; gH[1]-=s*0.05*pull; gT[0]+=s*0.1*pull; gT[1]+=s*0.05*pull; }
  // vùng "trên miệng hố": lúc lôi xuống, phần nào tụt qua miệng hố thì mất (như rơi vào hố)
  const clipPit=()=>{ const rx=s*1.3*EL_PIT*_elPitOpen(S), ry=rx*0.42; ctx.beginPath(); ctx.rect(cv[0]-W,cv[1]-H,cv[2]+W*2,(v.y-(cv[1]-H))); ctx.ellipse(v.x,v.y,Math.max(1,rx),Math.max(1,ry),0,0,Math.PI*2); ctx.clip('nonzero'); };
  ctx.save(); if(t>=T.SINK) clipPit();
  if(v.torn){ _elHalf(v.L, cTop[0], cTop[1], rT, sc, true, v.seed); _elHalf(v.L, cBot[0], cBot[1], rB, sc, false, v.seed+50);
    if(t<T.SINK){ ctx.fillStyle='#8e0000';   // giọt máu rơi từ 2 mép xé lúc khựng
      for(let i=0;i<6;i++){ const ph=((t-T.TEAR)+i*5)%16/16, c=i%2?cTop:cBot, x=c[0]+(_elH(v.seed+i*3.3)-0.5)*s*0.9, y=c[1]+(i%2?dh*0.05:-dh*0.05)+ph*s*0.9;
        ctx.globalAlpha=1-ph; ctx.beginPath(); ctx.arc(x,y,Math.max(1.2,s*0.045),0,Math.PI*2); ctx.fill(); } ctx.globalAlpha=1; } }
  // 2 xúc tu: từ mép màn trườn vào (IN→GRAB), quấn vòng chỗ nắm; lúc lôi xuống thì phần gốc trượt theo vào hố
  const reach=Math.min(1,(t-T.IN)/(T.GRAB-T.IN)), rE=1-Math.pow(1-reach,3);
  for(const [side,G,ey] of [[-1,gH,u.y-s*1.7],[1,gT,u.y+s*0.7]]){
    const E=[side<0?eL:eR, v.torn ? (side<0?v.ty-s*1.7:v.ty+s*0.7) : ey], N=22, ph=_elAnimF*0.16+(side>0?2:0);
    const tipX=E[0]+(G[0]-E[0])*rE, tipY=E[1]+(G[1]-E[1])*rE, dx=tipX-E[0], dy=tipY-E[1], dl=Math.hypot(dx,dy)||1, nx=-dy/dl, ny=dx/dl;
    const pts=[];
    for(let i=0;i<=N;i++){ const q=i/N, sag=Math.sin(q*Math.PI)*s*0.55*side, wig=Math.sin(q*Math.PI*2.6-ph)*s*0.22*(1-q*0.7)*(0.5+0.5*(1-rE*0.6));
      pts.push([E[0]+dx*q+nx*(sag+wig), E[1]+dy*q+ny*(sag+wig), 0]); }
    if(t>=T.GRAB){ const a0=Math.atan2(dy,dx), r=s*0.26*sc;   // đầu xúc tu QUẤN 1 vòng quanh chỗ nắm
      for(let j=1;j<=9;j++){ const a=a0-side*(Math.PI*0.5+j/9*Math.PI*1.5); pts.push([G[0]+Math.cos(a)*r, G[1]+Math.sin(a)*r*0.8, 0]); } }
    const M=pts.length-1;
    for(let i=0;i<=M;i++){ const a=pts[Math.min(M,i+1)], b=pts[Math.max(0,i-1)]; pts[i][2]=Math.atan2(a[1]-b[1],a[0]-b[0]); }
    const i0=Math.min(M-2, Math.floor(sinkK*M));   // lôi xuống: gốc trượt dần về phía đầu (đuôi xúc tu chui theo vào hố)
    _elStrip(pts, i=>s*0.46*Math.pow(1-i/M,0.5)*(t>=T.GRAB?1:0.85)+1.6, side, '#16060c', '#c62828', i0);
  }
  ctx.restore();
}
// 🗿 (anh 26/12) CON KHỔNG LỒ: Gigachad Titan (ảnh vẽ riêng 792×910, có sẵn lớp THỊT cùng khung) hoặc meme nào đang vẽ cao quá 45% sân
function _elBigOf(u){
  if(!fighters.includes(u)) return null;
  if(u._gt && typeof GT_IMG!=='undefined' && GT_IMG.SKIN.naturalWidth){ _gtHome(u._gt); u._gt.atk=null; const o=_gtOrigin(u), k=o.s, dh=GT_SPR.H*k, ox=o.x+GT_SPR.W*k/2-u.x, oy=o.y+dh/2-u.y;
    return { titan:true, L:{ img:GT_IMG.SKIN, sx:0, sy:0, sw:GT_IMG.SKIN.naturalWidth, sh:GT_IMG.SKIN.naturalHeight, dw:GT_SPR.W*k, dh, fl:false }, cx:f=>f.x+ox, cy:f=>f.y+oy, by:_gtBase(u), hip:_gtBase(u)-u.y-dh*0.17 }; }
  const L=u._lastSprite; if(!L || !L.img || !(L.dh>H*0.45)) return null;
  return { L:{ img:L.img, sx:L.sx, sy:L.sy, sw:L.sw, sh:L.sh, dw:L.dw, dh:L.dh, fl:(L.fl!==undefined?L.fl:L.flip) }, cx:f=>f.x, cy:f=>f.y, by:u.y+L.dh*0.45, hip:L.dh*0.26 };
}
// 4 mảnh theo tỉ lệ khung ảnh: g = chỗ xúc tu cuốn · hw = nửa bề ngang chỗ đó · d = hướng bị giật · e = góc màn xúc tu thò vào [bên, cao × H] · r = xoay
const EL_BIG_P=[
  { k:'CO',   g:[0.435,0.275], hw:0.085, d:[-0.38,-0.92], e:[-1,-0.10], r:-0.34 },
  { k:'TRAI', g:[0.085,0.665], hw:0.085, d:[-0.95,0.18],  e:[-1,0.86],  r:0.42 },
  { k:'PHAI', g:[0.862,0.610], hw:0.085, d:[0.95,-0.22],  e:[1,0.10],   r:-0.40 },
  { k:'CHAN', g:[0.490,0.850], hw:0.225, d:[0.42,0.80],   e:[1,1.02],   r:0.26 },
];
const EL_BIG_CUT={ L:[[0.215,-0.1],[0.232,0.35],[0.245,1.1]], R:[[0.70,-0.1],[0.755,0.5],[0.722,0.76],[0.725,1.1]], N:[[-0.1,0.475],[0.45,0.455],[1.1,0.49]] };   // 3 đường xé: vai trái · vai phải · ngang bụng
function _elCutLine(P,seed,off,horiz){   // đường xé răng cưa (băm) · off = dời ra theo phương vuông góc
  const o=[]; for(let i=0;i<P.length-1;i++) for(let j=0;j<9;j++){ const q=j/9, n=i*9+j, z=(n%2?1:-1)*0.010+(_elH(seed+n*1.7)-0.5)*0.030+off; o.push([P[i][0]+(P[i+1][0]-P[i][0])*q+(horiz?0:z), P[i][1]+(P[i+1][1]-P[i][1])*q+(horiz?z:0)]); }
  o.push(P[P.length-1]); return o; }
function _elBigCut(v){   // dựng sẵn 4 mảnh 1 lần: lớp THỊT rộng hơn ở mép xé, da phủ lên trên
  const B=v.big, L=B.L, kk=Math.min(2,900/L.dh), w=Math.ceil(L.dw*kk), h=Math.ceil(L.dh*kk), m=Math.round(h*0.04);
  if(B.titan && GT_IMG.MUSCLE.naturalWidth){ const c=document.createElement('canvas'), g=c.getContext('2d'), M=GT_LAYER.MUSCLE, q=w/GT_SPR.W; c.width=w; c.height=h; g.drawImage(GT_IMG.MUSCLE,M[0]*q,M[1]*q,M[2]*q,M[3]*q); g.globalCompositeOperation='source-atop'; g.fillStyle='rgba(120,0,12,0.42)'; g.fillRect(0,0,w,h); g.globalCompositeOperation='destination-in'; g.drawImage(L.img,L.sx,L.sy,L.sw,L.sh,0,0,w,h); B.mus=c; }   // lớp cơ, chỉ trong bóng thân (không lòi viền cam ra ngoài)
  const tam=(P,thit)=>{
    const c=document.createElement('canvas'); c.width=w+m*2; c.height=h+m*2; const g=c.getContext('2d'); g.translate(m,m);
    const half=(cut,sg,horiz,off,seed)=>{ const l=_elCutLine(EL_BIG_CUT[cut],seed,sg*-off,horiz); g.beginPath(); l.forEach(([x,y],i)=>i?g.lineTo(x*w,y*h):g.moveTo(x*w,y*h));
      if(horiz){ g.lineTo(1.3*w,(sg>0?1.3:-0.3)*h); g.lineTo(-0.3*w,(sg>0?1.3:-0.3)*h); } else { g.lineTo((sg>0?1.3:-0.3)*w,1.3*h); g.lineTo((sg>0?1.3:-0.3)*w,-0.3*h); } g.closePath(); g.clip(); };
    const clip=(off,sd)=>{ if(P.k==='TRAI') half('L',-1,false,off,v.seed+sd); else if(P.k==='PHAI') half('R',1,false,off,v.seed+9+sd); else { half('L',1,false,off,v.seed+sd); half('R',-1,false,off,v.seed+9+sd); half('N',P.k==='CO'?-1:1,true,off,v.seed+21+sd); } };
    const anh=()=>{ g.save(); if(L.fl){ g.translate(w,0); g.scale(-1,1); } g.drawImage(L.img,L.sx,L.sy,L.sw,L.sh,0,0,w,h); g.restore(); };
    if(!thit){ clip(0,0); anh(); return c; }
    clip(0.030,40);   // thịt đỏ thò ra ngoài mép da
    if(B.mus) g.drawImage(B.mus,0,0); else { anh(); g.globalCompositeOperation='source-atop'; g.fillStyle='#7d0c10'; g.fillRect(-m,-m,w+2*m,h+2*m); }
    return c; };
  B.kk=kk; B.m=m; B.pc=EL_BIG_P.map(P=>[tam(P,true),tam(P,false)]);
}
// 1 xúc tu to từ mép màn E tới chỗ nắm G (đang vươn rE 0..1) rồi CUỐN 2 vòng quanh khúc thân (chỉ vẽ nửa vòng phía trước) — ax = góc trục khúc thân
function _elBigArm(E,G,side,rE,wd,hw,rot,wrap,seed){
  const N=24, ph=_elAnimF*0.15+seed, rx=Math.cos(rot), ry=Math.sin(rot), sx=E[0]<G[0]?-1:1, W1=[G[0]+rx*hw*sx, G[1]+ry*hw*sx];   // tới MÉP khúc thân phía gốc xúc tu
  const tx=E[0]+(W1[0]-E[0])*rE, ty=E[1]+(W1[1]-E[1])*rE, dx=tx-E[0], dy=ty-E[1], dl=Math.hypot(dx,dy)||1, nx=-dy/dl, ny=dx/dl, pts=[];
  for(let i=0;i<=N;i++){ const q=i/N, b=Math.sin(q*Math.PI)*dl*0.10*side+Math.sin(q*Math.PI*2.4-ph)*wd*0.7*Math.sin(q*Math.PI); pts.push([E[0]+dx*q+nx*b, E[1]+dy*q+ny*b, 0]); }
  for(let i=0;i<=N;i++){ const a=pts[Math.min(N,i+1)], b=pts[Math.max(0,i-1)]; pts[i][2]=Math.atan2(a[1]-b[1],a[0]-b[0]); }
  _elStrip(pts, i=>wd*(1-0.42*i/N)*(rE<1?1-0.75*Math.pow(i/N,3):1)+1.5, side, '#16060c');
  for(let r=0;r<2;r++){ const k=Math.max(0,Math.min(1,wrap*2-r)); if(k<=0) continue; const w=wd*(0.56-0.12*r), off=(r-0.4)*w*2.05, cx=G[0]-ry*off, cy=G[1]+rx*off, A=[], M=14;
    for(let i=0;i<=M;i++){ const a=Math.PI*(r%2?1-i/M*k:i/M*k), c=(sx>0?1:-1)*Math.cos(a)*(hw+w*0.25), z=Math.sin(a)*w*0.75; A.push([cx+rx*c-ry*z, cy+ry*c+rx*z, 0]); }
    for(let i=0;i<=M;i++){ const a=A[Math.min(M,i+1)], b=A[Math.max(0,i-1)]; A[i][2]=Math.atan2(a[1]-b[1],a[0]-b[0]); }
    _elStrip(A, i=>w*(r===1?1-0.35*i/M:1), r%2?-1:1, '#16060c'); }
}
// than=true: chỉ vẽ THÂN đang bị kéo căng (gọi từ _gtDraw = đúng thứ tự lớp meme, con cỡ thường đứng trước vẫn nằm trên) · còn lại (lớp trước): xúc tu, và cả 4 mảnh khi đã xé
function _elBigBody(u){ const S=_elSeize, v=S && S.vic.find(v=>v.u===u && v.big); if(v) _elBigDraw(S,v,true); }
function _elBigDraw(S,v,than){
  const T=v.T, t=S.t, u=v.u, B=v.big, L=B.L; if((t<T.IN && !u._elHide) || v.free) return; if(!B.pc) _elBigCut(v);
  const cv=_fxCoverRect(1.05), wd=H*0.052, CX=v.torn?v.tcx:(v.tcx=B.cx(u)), CY=v.torn?v.tcy:(v.tcy=B.cy(u));
  if(v.torn && t>=T.END) return;
  const st=t<T.GRAB?0:Math.min(1,(t-T.GRAB)/(T.TEAR-T.GRAB)), rE=1-Math.pow(1-Math.max(0,Math.min(1,(t-T.IN)/(T.GRAB-T.IN-4))),3), wrap=Math.max(0,Math.min(1,(t-(T.GRAB-6))/10));
  const e0=v.torn?Math.min(1,(t-T.TEAR)/7):0, e=v.torn?1-Math.pow(1-e0,3)+0.10*Math.sin(e0*Math.PI):0, q0=v.torn&&t>=T.SINK?Math.min(1,(t-T.SINK)/(T.END-T.SINK-2)):0, q=q0*q0*(1.6-0.6*q0);
  const veThan=v.torn || (B.titan && u._elHide), P=EL_BIG_P.map((p,i)=>{ const E=[p.e[0]<0?cv[0]-wd*2:cv[0]+cv[2]+wd*2, H*p.e[1]], gx=(p.g[0]-0.5)*L.dw, gy=(p.g[1]-0.5)*L.dh;
    const tr=v.torn&&!q0?(_elH(t*2.3+i*9+v.seed)-0.5)*H*0.006:0, off=H*(veThan?0.020*st*st*(v.torn?1:1)+0.115*e:0), r=p.r*(0.05*st*st*(veThan?1:0)+0.62*e+0.9*q);
    let x=CX+gx+p.d[0]*off+tr, y=CY+gy+p.d[1]*off; const ex=E[0]+p.e[0]*L.dw*0.75, ey=E[1]; x+=(ex-x)*q; y+=(ey-y)*q; return { p, E, G:[x,y], gx, gy, r }; });
  ctx.save();
  if(veThan && (than || v.torn)){ ctx.save(); if(!v.torn){ const rx=v.s*1.3*EL_PIT*Math.max(0.35,_elPitOpen(S)); ctx.beginPath(); ctx.rect(CX-W*2,CY-H*2,W*4,v.y-CY+H*2); ctx.rect(CX-W*2,v.y-1,v.x-rx-CX+W*2,H*2); ctx.rect(v.x+rx,v.y-1,W*2,H*2); ctx.ellipse(v.x,v.y,rx,rx*0.42,0,0,Math.PI*2); ctx.clip('nonzero'); }   // chân chìm trong miệng hố
    if(!v.torn && B.mus) ctx.drawImage(B.mus,CX-L.dw/2,CY-L.dh/2,L.dw,L.dh);   // da nứt ra thấy lớp cơ bên dưới
    if(st<=0 && !v.torn) ctx.drawImage(L.img,L.sx,L.sy,L.sw,L.sh,CX-L.dw/2,CY-L.dh/2,L.dw,L.dh);   // chưa kéo: thân lành
    else for(const lop of [0,1]) for(const i of [3,1,2,0]){ const o=P[i], K=1/B.kk, C=B.pc[i][lop]; ctx.save(); ctx.translate(o.G[0],o.G[1]); ctx.rotate(o.r); ctx.drawImage(C,-o.gx-L.dw/2-B.m*K,-o.gy-L.dh/2-B.m*K,C.width*K,C.height*K); ctx.restore(); }   // thịt của cả 4 mảnh trước, da sau
    ctx.restore();
    if(!v.torn){ const rx=v.s*1.3*EL_PIT*_elPitOpen(S); ctx.strokeStyle='#e0251b'; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(v.x,v.y,rx+1.5,rx*0.42+1,0,0,Math.PI); ctx.stroke(); }   // vành hố phía trước đè lên chân
    if(v.torn){   // 🩸 máu kéo giọt từ mép xé + ♨️ hơi nóng Titan bốc ra
      const g=t-T.TEAR; for(const o of P) for(let j=0;j<9;j++){ const a=_elH(v.seed+j*3.7+o.gx), ph=((g+j*4)%22)/22, ix=(o.p.k==='TRAI'?0.13:o.p.k==='PHAI'?-0.12:(a-0.5)*0.42)*L.dw, iy=(o.p.k==='CO'?0.19:o.p.k==='CHAN'?-0.36:(-0.42+0.3*a))*L.dh, c=Math.cos(o.r), z=Math.sin(o.r), x=o.G[0]+ix*c-iy*z, y=o.G[1]+ix*z+iy*c;
        ctx.globalAlpha=(1-ph)*(1-q0); ctx.fillStyle=j%3?'#8e0000':'#c41c1c'; ctx.beginPath(); ctx.ellipse(x+(a-0.5)*H*0.02,y+ph*ph*H*0.16,H*0.0035*(1+a),H*0.0075*(1+a),0,0,Math.PI*2); ctx.fill(); }
      ctx.globalAlpha=1; } }
  if(t>=T.IN && !than) P.forEach((o,i)=>_elBigArm(o.E,o.G,(i%2?1:-1),rE,wd,o.p.hw*L.dw,o.r,wrap,i*2.1));
  ctx.restore();
}
// 🔢 CON SỐ KHỔNG LỒ = tổng số mạng đã hiến tế (anh 21/12) — số CŨ đập xuống giữa sân → đứng 0.6s → (anh 21/12 "phải có chuyển động biến từ số 1 => 2")
//    bùng lửa, số cũ cháy trôi lên tan đi, số MỚI trồi lên thay chỗ (kiểu bộ đếm cuộn), nhiều nạn nhân thì nhảy lần lượt từng số → đứng ~1.6s rồi mờ
// 🔥 (anh 21/12 "số phải rực lửa kiểu hell hơn" + "font hell đi") font Metal Mania (OFL, assets/fonts/MetalMania.ttf, viền sần như cháy xém),
//    lõi số NÓNG CHẢY (vàng trắng dưới → cam → đỏ thẫm trên, lập loè), lửa shader VfxGL bám đúng hình con số bốc lên + khói đen, tàn lửa bay.
const EL_SOUL_HOLD0=42, EL_SOUL_STEP=22, EL_SOUL_ROLL=9, EL_SOUL_HOLD1=100;   // khung: đứng số cũ · mỗi bước đếm · độ dài cú cuộn · đứng số cuối (gồm 30 khung mờ)
let _elFontReq=false; const _elSoulImgs={};
function _elFontLoad(){ if(_elFontReq) return; _elFontReq=true;
  try{ const ff=new FontFace('MetalMania','url(assets/fonts/MetalMania.ttf)'); ff.load().then(f=>document.fonts.add(f)).catch(()=>{}); }catch(e){} }
function _elSoulCanvas(txt, fs, ft){   // ảnh con số (cũng là khuôn cho lửa shader) — mỗi số 1 canvas riêng, tạo lại khi đổi cỡ / font vừa nạp xong
  const ready=document.fonts && document.fonts.check(`${Math.round(fs)}px MetalMania`), key=txt+'|'+Math.round(fs)+'|'+ready;
  let C=_elSoulImgs[txt]; if(!C || C._key!==key){ C=document.createElement('canvas'); C._key=key; C._font=`${Math.round(fs)}px ${ready?'MetalMania':'"Arial Black"'}, "Arial Black", sans-serif`;
    const g=C.getContext('2d'); g.font=C._font; const w=Math.ceil(g.measureText(txt).width+fs*0.3); C.width=w; C.height=Math.ceil(fs*1.25);
    const ks=Object.keys(_elSoulImgs); if(ks.length>6) delete _elSoulImgs[ks[0]]; _elSoulImgs[txt]=C; }
  const g=C.getContext('2d'), w=C.width, h=C.height; g.clearRect(0,0,w,h); g.font=C._font; g.textAlign='center'; g.textBaseline='middle'; g.lineJoin='round';
  g.lineWidth=fs*0.07; g.strokeStyle='#1a0000'; g.strokeText(txt,w/2,h*0.54);   // viền than cháy
  const fl=0.5+0.5*Math.sin(ft*9.1)*Math.sin(ft*5.3+1);                          // lập loè
  const lg=g.createLinearGradient(0,h*0.12,0,h*0.92);
  lg.addColorStop(0,'#5a0000'); lg.addColorStop(0.32,'#c61a05'); lg.addColorStop(0.6-0.06*fl,'#ff6a00'); lg.addColorStop(0.84,'#ffc21a'); lg.addColorStop(1,'#fff6c8');
  g.fillStyle=lg; g.fillText(txt,w/2,h*0.54);
  return C;
}
// vẽ 1 con số rực lửa tại (0, dy) trong hệ đã dời về tâm sân · a = độ hiện · fire = độ lửa · sk = co giãn riêng
function _elSoulNum(txt, fs, ft, dy, a, fire, sk){
  if(a<=0.01) return; const C=_elSoulCanvas(txt,fs,ft), cw=C.width, ch=C.height;
  ctx.save(); ctx.translate(0,dy); ctx.scale(sk,sk); ctx.globalAlpha*=a;
  if(fire>0.02 && window.VfxGL && VfxGL.drawAura){ const o={x:0,y:ch/2,w:cw,h:ch,t:ft,sx:0,sy:0,sw:cw,sh:ch};
    VfxGL.drawAura(ctx,C,{...o,preset:'haki',k:0.8*fire,seed:11,rise:0.3,speed:1.3});                                       // khói đen viền đỏ cuộn sau lưng
    VfxGL.drawAura(ctx,C,{...o,preset:'fire',k:1.15*fire,seed:7,rise:0.34,speed:2.3,c1:'#ff5a00',c2:'#9a0000'}); }          // lửa cam đỏ bốc lên
  ctx.drawImage(C,-cw/2,-ch/2);
  if(fire>0.02 && window.VfxGL && VfxGL.drawAura) VfxGL.drawAura(ctx,C,{x:0,y:ch/2,w:cw,h:ch,t:ft+3.7,sx:0,sy:0,sw:cw,sh:ch,preset:'fire',k:0.22*fire,seed:23,rise:0.18,speed:2.8,c1:'#ffb300',c2:'#ff3d00'});   // lưỡi lửa mỏng liếm qua mặt số
  ctx.restore();
}
function _elSoulDraw(){
  const Z=_elSoul; if(!Z) return; Z.t++; if(Z.t<=0) return;
  const steps=Math.max(0,Z.to-Z.from), t0=EL_SOUL_HOLD0, tEnd=t0+steps*EL_SOUL_STEP, LIFE=tEnd+EL_SOUL_HOLD1, t=Z.t;
  if(t>LIFE){ _elSoul=null; return; }
  if(t===7){ addShake(14,18); playSample('larry_hit',0.6); }   // số cũ đập xuống
  const k=Math.min(1,t/7), sc=t<7 ? 2.6-1.6*(1-Math.pow(1-k,3)) : 1+0.015*Math.sin(t*0.6), al=t<5 ? t/5 : (t>LIFE-30 ? (LIFE-t)/30 : 1);
  // đang ở bước đếm nào: cur = số đang đứng · u = tiến độ cú cuộn (0..1, ≥1 = xong)
  let cur=Z.from, u=1, st=-1;
  if(t>=t0 && steps>0){ st=Math.min(steps-1,Math.floor((t-t0)/EL_SOUL_STEP)); const tt=t-t0-st*EL_SOUL_STEP; cur=Z.from+st; u=Math.min(1,tt/EL_SOUL_ROLL);
    if(tt===0){ addShake(12,14); playSample('larry_hit',0.55); }   // mỗi lần cộng 1 mạng: bùng lửa + rung
    if(u>=1){ cur=Z.from+st+1; } }
  const maxTxt=String(Math.max(Z.from,Z.to)), fs=Math.min(H*0.42, W*0.95/Math.max(1,maxTxt.length*0.62)), ft=_elAnimF/60, lit=Math.min(1,t/10);
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip();   // lửa không trùm ra ngoài sân (tiêu đề, CTA)
  ctx.translate(W/2,H/2); ctx.scale(sc,sc); ctx.globalAlpha=al;
  const burst=(st>=0 && u<1) ? Math.sin(u*Math.PI) : 0;
  const g=ctx.createRadialGradient(0,0,0,0,0,fs*1.05); g.addColorStop(0,`rgba(255,${80+120*burst|0},0,${0.42+0.4*burst})`); g.addColorStop(0.5,'rgba(150,0,0,0.25)'); g.addColorStop(1,'rgba(80,0,0,0)');
  ctx.fillStyle=g; ctx.fillRect(-fs*1.1,-fs*1.1,fs*2.2,fs*2.2);   // quầng nóng sau số (bùng sáng lúc đếm)
  if(st>=0 && u<1){   // 🔄 CUỘN: số cũ cháy trôi lên + co + tan · số mới trồi từ dưới lên, lửa bùng theo
    const e=1-Math.pow(1-u,3);
    _elSoulNum(String(Z.from+st), fs, ft, -e*fs*0.75, 1-e, lit*(1-e), 1+0.25*e);
    _elSoulNum(String(Z.from+st+1), fs, ft+1.3, (1-e)*fs*0.75, e, lit*(0.4+0.6*e), 0.8+0.2*e+0.12*Math.sin(e*Math.PI));
  } else _elSoulNum(String(cur), fs, ft, 0, 1, lit, 1);
  if(burst>0){ ctx.globalCompositeOperation='lighter';   // ánh loé trắng cam ngay lúc đổi số
    const fg=ctx.createRadialGradient(0,0,0,0,0,fs*0.8); fg.addColorStop(0,`rgba(255,240,200,${0.55*burst})`); fg.addColorStop(1,'rgba(255,120,0,0)'); ctx.fillStyle=fg; ctx.fillRect(-fs,-fs,fs*2,fs*2); }
  ctx.globalCompositeOperation='lighter';   // tàn lửa bay lên (dày hơn lúc đổi số)
  const nE=Math.round(26+30*burst);
  for(let i=0;i<nE;i++){ const P=50+_elH(i*3.1)*30, ph=((t+_elH(i*7.7)*P)%P)/P, x=(_elH(i*1.3)-0.5)*fs*0.9+Math.sin(ph*6+i)*fs*0.05, y=fs*0.35-ph*fs*0.8, r=1.2+2.4*_elH(i*5.9);
    ctx.globalAlpha=al*lit*Math.sin(ph*Math.PI)*0.9; ctx.fillStyle=i%3?'#ffb03a':'#ff5a1a'; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
}
function _elVien(t,hitT,press,all){   // 😰 viền sân tối đỏ khép vào, đập theo NHỊP TIM (nhanh dần tới cú hiến tế) · all = phủ cả khung nhìn (có con khổng lồ tràn khỏi sân), vẽ DƯỚI nó cho rõ mặt
  if(press<=0.01) return; const bpm=90+70*Math.min(1,t/Math.max(1,hitT)), ph=(_elAnimF/60*bpm/60)%1, beat=Math.exp(-ph*6);
  ctx.save(); const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.3,W/2,H/2,Math.hypot(W,H)*0.58);
  vg.addColorStop(0,'rgba(90,0,0,0)'); vg.addColorStop(1,`rgba(70,0,8,${(0.5+0.3*beat)*press*(all?0.7:1)})`); ctx.fillStyle=vg; if(all){ const c=_fxCoverRect(1.1); ctx.fillRect(c[0],c[1],c[2],c[3]); } else ctx.fillRect(0,0,W,H); ctx.restore(); }
// 🐙 vẽ hố + xúc tu. front=false: bóng xúc tu khổng lồ + hố + xúc tu phụ + THÂN xúc tu chính + nửa vòng quấn phía sau (dưới meme)
//                   front=true : nửa vòng quấn PHÍA TRƯỚC ngang hông + đầu xúc tu cuộn (đè lên meme) + (xe) 2 xúc tu mép màn + 2 nửa
//                                + viền màn đỏ đập theo nhịp tim + khung âm bản + con số khổng lồ
function _elTentDraw(front){
  const S=_elSeize; if(!S){ if(front) _elSoulDraw(); return; }
  const t=S.t, T=S.T, xe=S.mode==='xe', open=_elPitOpen(S), hitT=xe?T.TEAR:T.HIT;
  const upOf = hitT => t<T.BURST ? 0 : (t<hitT ? Math.min(1,(t-T.BURST)/6) : Math.max(0, 1-(t-hitT)/(xe?20:14)));   // trồi vọt 6 khung · rút (keo 14 / xe 20 khung)
  const press = t<T.BURST ? 0.5*t/T.BURST : (t<T.END ? 1 : Math.max(0,1-(t-T.END)/40));   // độ "áp lực" của cảnh
  ctx.save();
  if(!front){ _elDread(press); if(S.vic.some(v=>v.big)) _elVien(t,hitT,press,true); }
  for(const v of [...S.vic].sort((a,b)=>(b.big?1:0)-(a.big?1:0))){   // con khổng lồ vẽ trước, con cỡ thường đè lên
    const rx=v.s*1.3*EL_PIT*open, ry=rx*0.42;
    if(!front && rx>0.5){   // HỐ: vũng xoáy tối trong vành đỏ
      const g=ctx.createRadialGradient(v.x,v.y,0,v.x,v.y,rx*2.1);   // ánh đỏ hắt lên từ lòng hố
      g.addColorStop(0,'rgba(210,25,15,0.45)'); g.addColorStop(1,'rgba(90,0,0,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(v.x,v.y,rx*2.1,ry*2.1,0,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#e0251b'; ctx.beginPath(); ctx.ellipse(v.x,v.y,rx+3,ry+2,0,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#000000'; ctx.beginPath(); ctx.ellipse(v.x,v.y,rx,ry,0,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle='#5b0000'; ctx.lineWidth=1.5;                              // 2 vòng xoáy quay chậm trong lòng hố
      for(let r=0;r<2;r++){ const a0=_elAnimF*0.05*(r?-1:1)+r*2;
        ctx.beginPath(); ctx.ellipse(v.x,v.y,rx*(0.72-r*0.3),ry*(0.72-r*0.3),0,a0,a0+Math.PI*1.2); ctx.stroke(); }
    }
    if(front && xe) _elXeDraw(S,v);
    const up=upOf(xe?v.T.TEAR:hitT); if(up<=0.01) continue;
    const u=v.u, s=v.s, held=!(xe && (v.torn || t>=v.T.TEAR));
    if(!front){
      // xúc tu PHỤ: 5 cái, ngoe nguẩy quanh miệng hố (không chạm nạn nhân) — (anh 21/12) to gần gấp đôi
      for(let k=0;k<EL_TENTS.length;k++){
        const Tn=EL_TENTS[k], hj=_elH(v.seed+k), ang=Tn.a+(hj-0.5)*0.35, side=Math.cos(ang)>=0 ? 1 : -1;
        const bx=v.x+Math.cos(ang)*rx*0.62, by=v.y+Math.sin(ang)*ry*0.62;
        const L=s*Tn.L*(0.9+0.2*_elH(v.seed+k+11))*up, N=14, seg=L/N, th0=-Math.PI/2+side*Tn.lean, ph=_elAnimF*0.19+k*1.9+hj*6;
        const pts=[]; let x=bx, y=by; pts.push([x,y,th0]);
        for(let i=1;i<=N;i++){ const q=i/N, th=th0+side*Tn.turn*Math.pow(q,1.6)+0.55*Math.sin(q*Math.PI*1.7-ph)*q; x+=Math.cos(th)*seg; y+=Math.sin(th)*seg; pts.push([x,y,th]); }
        const w0=s*0.30*(0.6+0.4*up); _elStrip(pts, i=>w0*Math.pow(1-i/N,0.6)+1.0, -side, '#0b0306');
      }
    }
    // xúc tu CHÍNH: thân TO (anh 21/12, ~1.75× bản cũ) từ lòng hố vọt lên ôm ngang hông nạn nhân, lắc theo nạn nhân
    const hy=(held?u.y:(v.ty||u.y))+(v.big?v.big.hip:s*0.28), hx=held?u.x:(v.tx||u.x);   // chỗ quấn = ngang hông
    const topY=v.y+(hy-v.y)*up, N=20, ph=_elAnimF*0.12+v.seed;
    const wrx=v.big?v.big.L.dw*0.235:s*0.74, wry=v.big?wrx*0.26:s*0.28, ww=s*(v.big?0.26:0.32);                          // vòng quấn (elip quanh hông) + bề dày
    if(!front){
      const pts=[];
      for(let i=0;i<=N;i++){ const q=i/N, y=v.y+(topY-v.y)*q, x=v.x+(hx-v.x)*q*q+Math.sin(q*Math.PI*1.4+ph)*s*0.36*(1-q)*q*2.2; pts.push([x,y,0]); }
      for(let i=0;i<=N;i++){ const a=pts[Math.min(N,i+1)], b=pts[Math.max(0,i-1)]; pts[i][2]=Math.atan2(a[1]-b[1],a[0]-b[0]); }
      _elStrip(pts, i=>s*(0.70-0.24*i/N)*(0.7+0.3*up)+1.5, 1, '#16060c');
      if(held && up>0.6){ ctx.lineCap='round'; ctx.strokeStyle='#16060c'; ctx.lineWidth=ww*2;   // nửa vòng quấn phía SAU lưng
        ctx.beginPath(); ctx.ellipse(hx,hy,wrx,wry,0,Math.PI,Math.PI*2); ctx.stroke();
        ctx.strokeStyle='#c62828'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.ellipse(hx,hy,wrx+ww,wry+ww,0,Math.PI,Math.PI*2); ctx.stroke(); }
    } else if(held && up>0.6){
      // nửa vòng quấn PHÍA TRƯỚC (thấy rõ đang ôm bụng) + đầu xúc tu cuộn lên trước ngực
      ctx.lineCap='round'; ctx.strokeStyle='#c62828'; ctx.lineWidth=ww*2+4.8;
      ctx.beginPath(); ctx.ellipse(hx,hy,wrx,wry,0,0.05,Math.PI-0.05); ctx.stroke();
      ctx.strokeStyle='#16060c'; ctx.lineWidth=ww*2;
      ctx.beginPath(); ctx.ellipse(hx,hy,wrx,wry,0,0.05,Math.PI-0.05); ctx.stroke();
      ctx.fillStyle='#ff5a4a';
      for(let j=1;j<7;j++){ const a=j/7*Math.PI; ctx.beginPath(); ctx.arc(hx+Math.cos(a)*wrx, hy+Math.sin(a)*wry-ww*0.45, Math.max(1.1,ww*0.22),0,Math.PI*2); ctx.fill(); }
      const pts=[]; const N2=13; let x=hx+wrx, y=hy, th=-Math.PI*0.55;   // đầu xúc tu: từ mép phải hông cuộn ngược lên ngực
      for(let i=0;i<=N2;i++){ pts.push([x,y,th]); th-=0.24+0.05*Math.sin(_elAnimF*0.2); x+=Math.cos(th)*s*0.12; y+=Math.sin(th)*s*0.12; }
      _elStrip(pts, i=>ww*(1-i/N2*0.75)+0.8, 1, '#16060c');
    }
  }
  ctx.restore();
  if(front){
    if(!S.vic.some(v=>v.big)) _elVien(t,hitT,press);
    if(S.flash>0){   // ⬛⬜ KHUNG ÂM BẢN (như video mẫu: khung đen trắng lúc trồi + lúc lôi xuống / xé) — đảo màu cả khung
      ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalCompositeOperation='difference'; ctx.fillStyle='#ffffff';
      ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);
      ctx.globalCompositeOperation='saturation'; ctx.fillStyle='#808080'; ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height); ctx.restore();
    }
    _elSoulDraw();
  }
}
// 🦟 Mosquito Violin: hiện dùng chính bản thu violin của nó làm bài kéo đàn. Muốn thay bài khác thì chỉ cần
// nhúng file vào AUDIO_SAMPLES rồi đổi key ở đây, không phải sửa gì thêm.
const MOSQUITO_SONGS = ['violin_sad','violin_1','violin_2','violin_3','violin_4','violin_5'];   // violin_5 = He's a Pirate (bản caribean.mp3 user gửi, thay bản Taylor Davis cũ)
const BONGO_SONGS = ['tribe_1','tribe_2','tribe_3'];   // 🥁 3 bài trống bộ lạc — random 1 bài, hết bài tự sang bài khác (dùng chung engine _startPiano/_playPianoSong)
const BONGO_PREP_KEYS = ['bongo_prep1','bongo_prep2','bongo_prep3','bongo_prep4'];  // 🥁 4 nhịp khởi động, XẾP THEO ĐỘ DÀI FILE TĂNG DẦN (ffprobe: 0.58s→0.79s→0.92s→1.08s — đã bỏ sound roll-low 1.48s)
// 🥁 giãn cách GIỮA 4 nhịp khởi động (3 khoảng, tính bằng tick) — khởi động CHẬM lúc đầu (giãn cách bắt buộc
// tối thiểu 0.75s) rồi DÀI DẦN, gay cấn nhất (1.5s) ngay trước nhịp cuối cùng. Sau nhịp cuối nghỉ thêm 2s rồi mới bốc nhạc thật.
const BONGO_PREP_GAPS = [45, 54, 90];   // 0.75s → 0.9s → 1.5s
const BONGO_PREP_POST_GAP = 120;        // 2s nghỉ sau nhịp khởi động cuối
const BONGO_RING_COLOR = '#3a3a3a';   // vòng sóng âm màu xám đen cố định, không dùng nhiều màu nữa
// 🥁 vòng sóng âm MỎNG+MỜ (tối ưu, không shadowBlur để đỡ tốn fill-rate) lan quanh Bongo Cat, gây dame MỌI
// địch (kể cả quân triệu hồi) trong tầm — càng gần dame càng cao (80 sát nhất → 30 ở rìa tầm 190). Dùng
// CHUNG cho cả nhịp khởi động (tay không) lẫn nhịp thật (bắt onset bài tribe) — khởi động cũng gây dame.
function _bongoAoe(f){
  bongoRings.push({x:f.x,y:f.y,life:20,maxLife:20,color:BONGO_RING_COLOR});
  const _bongoR=190;
  const _bongoDmg=(d)=>Math.round(60-(60-25)*Math.min(1,d/_bongoR));
  for(const f2 of fighters){
    if(f2.team===f.team||f2.dead) continue;
    const _bd=Math.hypot(f2.x-f.x,f2.y-f.y);
    if(_bd<_bongoR){ f2.takeDamage(_bongoDmg(_bd),f); _spawnMusicNoteFx(f2.x,f2.y,f2.size); }
  }
  for(const _arr of _hpSummonArrays()){
    for(const s2 of _arr){
      if(s2.team===f.team||s2.dead||s2.hp<=0) continue;
      const _bd=Math.hypot(s2.x-f.x,s2.y-f.y);
      if(_bd<_bongoR){ s2.takeDamage(_bongoDmg(_bd),f); _spawnMusicNoteFx(s2.x,s2.y,s2.size); }
    }
  }
  f.actionState='attack'; f.actionTimer=12; f.attackAvatarTimer=12;
}
// 🥁 1 nhịp trống THẬT (gọi mỗi khi bắt được onset của bài tribe đang chơi).
function _bongoTap(f){
  _bongoAoe(f);
}
function _songsFor(f){
  if(f && window.__songOnly && window.__songOnly[f.type]) return [window.__songOnly[f.type]];   // 🎸 (anh 01/12) render-match --song: video chỉ chơi đúng 1 bài anh chọn
  // ⚠️ Electric Guitar Cat CHỈ chơi bài riêng của nó — TUYỆT ĐỐI không bao giờ lùi về nhạc piano,
  // kể cả khi danh sách guitar rỗng (lúc đó thà không có nhạc còn hơn phát nhầm tiếng piano).
  if(f && f.type==='mosquitoviolin') return MOSQUITO_SONGS;
  if(f && f.type==='electricguitarcat') return GUITAR_SONGS;
  if(f && f.type==='bongocat') return BONGO_SONGS;
  if(f && f.type==='violinbee') return f._vbPhase==='song' ? VB_SONGS.song : VB_SONGS.warm;   // 🐝 khởi động ↔ Bumblebee
  return PIANO_SONGS;
}
const PIANO_SONGS = ['piano_rush','piano_stilldre','piano_thousandmiles','piano_takeonme','piano_giorno','piano_megalovania','piano_halloween'];
// tinh chỉnh bắn nốt THEO TỪNG BÀI: mult = độ nhạy onset (cao=ít nốt hơn), gap = giãn cách tối thiểu (frame)
const PIANO_CFG = {
  piano_rush:         { mult:1.55, gap:4 }, // dồn dập
  piano_stilldre:     { mult:1.42, gap:6 }, // groove chậm, nảy
  piano_thousandmiles:{ mult:1.40, gap:6 }, // nhẹ, thưa
  piano_takeonme:     { mult:1.48, gap:5 }, // Take On Me (a-ha) — synth pop
  piano_giorno:       { mult:1.45, gap:6, rate:1.15 }, // Giorno's Theme (Golden Wind) — cổ điển, dồn nhịp dần về sau; phát nhanh hơn 15% so với gốc
  piano_halloween:    { mult:1.40, gap:6 }, // 🎃 (anh 30/12 "nhạc phim kinh dị ai cũng biết, piano cover") Halloween — John Carpenter
  piano_megalovania:  { mult:1.5, gap:6 }, // Megalovania metal cover — nhịp rất dày
  guitar_aot:         { mult:1.45, gap:5 }, // 🎸 Guren no Yumiya (AoT) — guitar cover
  guitar_s1:          { mult:1.45, gap:5 },
  guitar_unravel:     { mult:1.48, gap:5 }, // metal cover — dồn dập hơn, để nhạy thấp hơn chút
  guitar_deltarune:   { mult:1.45, gap:5 },
  guitar_yousayrun:   { mult:1.45, gap:5 }, // 🎸 (anh 01/12) You Say Run — metal guitar cover
  guitar_bluebird:    { mult:1.45, gap:5 }, // Blue Bird (Naruto Shippuden OP3) — guitar cover // Deltarune - Lightners Live (Raise Up Your Bat!)
  violin_sad:         { mult:1.42, gap:7 }, // 🦟 5 bài violin — nhịp thưa hơn cho đỡ dồn dập
  violin_1:           { mult:1.42, gap:7 },
  violin_2:           { mult:1.42, gap:7 },
  violin_3:           { mult:1.42, gap:7 },
  violin_4:           { mult:1.42, gap:7 },
  violin_5:           { mult:1.42, gap:7 }, // He's a Pirate (Pirates of the Caribbean) — Taylor Davis cover
  vb_warmup:          { mult:1.3, gap:18, rate:6.45/6 }, // khởi động CÒN 6s (anh dặn 10/11): file cắt còn 6.45s (vb_warmup6, dừng đúng quãng lặng 6.4s) phát ×1.075 · vào trận 1s là kéo luôn → xong ở giây 7 // 🐝 khởi động violin — mỗi nốt gọi 1 ong, giãn ≥0.33s cho luồng sáng không dồn cục
  vb_bumblebee:       { mult:1.45, gap:6 }, // 🐝 Flight of the Bumblebee — dồn dập, mỗi nhịp thả 1 ong
  tribe_1:            { mult:1.5, gap:5 },  // 🥁 tribal fast — dồn dập
  tribe_2:            { mult:1.48, gap:6 }, // 🥁 tribal bongos/congas/darbouk
  tribe_3:            { mult:1.45, gap:6 }, // 🥁 tribal hand drums loop
};
function _startPiano(f){
  if(f._pianoAudio) return;
  { const _sg=_songsFor(f); _playPianoSong(f, _sg[(Math.random()*_sg.length)|0]); } // random 1 bài mỗi trận
}
// 🔊 tăng/giảm volume RIÊNG cho từng bài (element.volume bị giới hạn cứng ở 1.0 nên bài nào cần TO HƠN mức nền
// 0.9 phải khuếch đại qua GainNode thật, không thể set volume>1 trực tiếp lên thẻ audio).
const SONG_VOLUME_MUL = { guitar_deltarune: 1.2 };
function _playPianoSong(f, key){
  const a = AUDIO_SAMPLES[key]?.cloneNode();
  if(!a){ f._pianoAudio='fail'; return; }
  // 🎸 Electric Guitar Cat chỉ có ĐÚNG 1 bài → cho LOOP thẳng, hết là tự phát lại.
  // 🎹 Piano Cat có nhiều bài → KHÔNG loop, để sự kiện 'ended' bắn sang bài khác.
  // LOOP chỉ khi char đó có ĐÚNG 1 bài. Nhiều bài thì phải tắt loop, không thì sự kiện 'ended' không bao giờ
  // bắn ra và nó kẹt mãi ở bài đầu tiên.
  a.loop = (_songsFor(f).length<=1) && f.type!=='violinbee'; a.volume=0.9;   // 🐝 Violin Bee cần sự kiện 'ended' để đổi khởi động ↔ Bumblebee
  try{
    if(AC.state==='suspended') AC.resume();
    _ensureMix();
    const src=AC.createMediaElementSource(a);
    const an=AC.createAnalyser(); _auReg(a, src, an); an.fftSize=2048; an.smoothingTimeConstant=0.2; // ít mượt → nhạy onset (bắt nhịp)
    const _volMul=SONG_VOLUME_MUL[key];
    if(typeof _rfOn==='function' && _rfOn()){ const _z=AC.createGain(); _auReg(a,_z); _z.gain.value=0; src.connect(an); an.connect(_z); _z.connect(AC.destination); }   // 👁️ Friend Raid: nhạc theme meme khác TẮT (vẫn bắt nhịp để skill chạy)
    else if(SND_NORMALIZE && SND_LUFS[key]){
      // 🎚️ nhạc nền chuẩn hoá -14 LUFS (bỏ SONG_VOLUME_MUL riêng từng bài) — gắn SAU analyser nên bắt nhịp y như cũ
      src.connect(an); _sndConnect(an, _sndNormGain(a), a);
    } else if(_volMul){
      const _g=AC.createGain(); _auReg(a, _g); _g.gain.value=_volMul;
      src.connect(an); an.connect(_g); _g.connect(_mixGain||AC.destination);
    } else {
      src.connect(an); an.connect(_mixGain||AC.destination); // tap phân tích + nghe được + ghi được
    }
    a._routed=true;
    a.addEventListener('ended', ()=>{
      _auRelease(a);   // 🔌 bài vừa hết → gỡ nút của bài cũ trước khi sang bài mới
      if(f.dead || f._pianoAudio!==a) return; // đã chết / đã đổi → thôi
      if(f.type==='violinbee'){ _vbSongEnded(f, key); _playPianoSong(f, _songsFor(f)[0]); return; }   // 🐝 khởi động xong → Bumblebee; hết Bumblebee → khởi động lại
      const _sg=_songsFor(f); let next; do { next=_sg[(Math.random()*_sg.length)|0]; } while(_sg.length>1 && next===key);
      // 🦟 Mosquito Violin: kéo xong 1 bài thì NGHỈ 1s rồi mới vào bài kế (các char khác vào bài mới ngay)
      const _gap = (f.type==='mosquitoviolin') ? 1000 : 0;
      if(_gap){
        f._pianoAudio=null; f._mvWaiting=true;   // cờ này chặn doAbility gọi lại _startPiano trong lúc đang nghỉ
        // GIỮ id hẹn giờ: thoát ra menu giữa lúc đang nghỉ mà không huỷ thì 1s sau nó vẫn tự bật bài mới lên
        f._mvGapTimer=setTimeout(()=>{ f._mvGapTimer=null; f._mvWaiting=false; if(!f.dead && !f._pianoAudio) _playPianoSong(f, next); }, _gap);
      }
      else _playPianoSong(f, next); // đàn xong → bài khác
    });
    f._pianoAudio=a; f._pianoAn=an; f._pianoBuf=new Uint8Array(an.frequencyBinCount); f._pianoSong=key; f._pianoNoAn=false;
    f._noteCD=0; f._pianoPrev=null; f._pianoFluxAvg=0; // reset trạng thái phân tích cho bài mới
    a.play().catch(()=>{});
  }catch(e){
    // ⚠️ LỖI CŨ Ở ĐÂY: nhánh này gán _pianoAudio nhưng KHÔNG hề tạo được _pianoAn/_pianoBuf, mà TOÀN BỘ sát
    // thương của 4 con nhạc (Piano/Guitar/Violin/Bongo) chỉ bắn khi analyser dò được nhịp. Kết quả: nhạc vẫn
    // kêu, muỗi vẫn nối được dây, nhưng VĨNH VIỄN không ra một điểm dame nào — mà _startPiano() lại return
    // sớm khi đã có _pianoAudio nên không bao giờ tự phục hồi. Gặp thật khi AudioContext quá tải sau nhiều
    // trận liên tiếp (createMediaElementSource ném InvalidStateError).
    // Giờ: vẫn phát nhạc, nhưng bật cờ để chuyển sang NHỊP DỰ PHÒNG chạy bằng đồng hồ game (xem doAbility).
    try{ a.play(); }catch(_){}
    f._pianoAudio=a; f._pianoAn=null; f._pianoBuf=null; f._pianoSong=key; f._noteCD=0; f._pianoNoAn=true;
  }
}
// 🐝 ===== VIOLIN BEE (khối VB_* / _vb*) =====
// Kéo đàn → AURA KHUÔNG NHẠC (5 dòng kẻ vàng phát sáng, uốn lượn, mang nốt nhạc to rõ) toả từ cây đàn ra mọi hướng, bay XUYÊN hết canvas rồi
//   mờ mất (anh dặn 4/11: phải rõ khuông + nốt, không phải tia sáng). Khởi động (vb_warmup ~10s): mỗi nốt bắt được → 1 dải khuông + gọi 1 ong con
//   BAY TỪ NGOÀI KHUNG HÌNH vào đứng chờ sát mép ngoài sân (VB_N ô chia đều theo chu vi, điền xen kẽ). Hết bài còn thiếu thì gọi nốt cho đủ.
// Hết khởi động → Flight of the Bumblebee (vb_bumblebee): vòng sáng ra hiệu, mỗi nhịp thả 1 con đang chờ (thứ tự xen kẽ → ùa vào từ mọi
//   phía), ong con bay tốc 2 (meme thường 5) tới địch gần nhất, chạm địch thì CHÍCH THEO NHỊP. Hết bài → khởi động lại, gọi ong bù ô trống.
// Ong con = ĐÒN TẤN CÔNG (anh chốt 4/11): KHÔNG có máu, không bị nhắm / đánh trúng, bay xuyên mọi thứ → KHÔNG nằm trong _hpSummonArrays.
//   Không chết → cả đàn đánh tới hết trận; khởi động lại chỉ gọi bù khi chưa đủ VB_N con. Chủ chết thì tan.
const VB_FR=[1,2,3,4,5,6].map(n=>{ const im=new Image(); im._noMask=true;   // 6 khung kéo đàn, cùng khổ + thân trùng tâm → lật theo nhịp không giật
  im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.src='assets/img/violinbee/VB_'+n+'.png'; return im; });
const VB_BEE_FR=[1,2,3,4,5].map(n=>{ const im=new Image(); im.src='assets/img/violinbee/VB_BEE'+n+'.png'; return im; });   // ong con: 4 khung bay + khung 5 chích (quay mặt PHẢI, tâm thân 0.52/0.59)
const VB_VIS_MUL=1.55;   // khung chừa chỗ cho cánh → phóng phần HÌNH cho thân bằng cỡ meme khác (hitbox giữ nguyên)
const VB_BOW_FPS=11, VB_BOW_FPS_WARM=8;   // 🎻 Flight of the Bumblebee ~11 nốt/giây → 11 khung/giây · khởi động chậm hơn → 8 khung/giây
const VB_N=22, VB_STING=15, VB_STING_CD=60, VB_BEE_SPD=1.5, VB_HOLD_T=18, VB_IN_FROM=320, VB_IN_SPD=7;   // tốc ong 1.5 (anh hạ 4/11, trước 2) · chích xong khựng 0.3s (anh đổi 4/11, trước 0.5s)   // chích 10 dame (anh chốt 4/11), mỗi con tối đa 1 phát/giây, chỉ chích đúng nhịp
const VB_STAFF_L=260, VB_STAFF_SP=5.5, VB_STAFF_MAX=12;   // dải khuông nhạc: dài · tốc bay (đơn vị W/480) · tối đa cùng lúc
const VB_BEE_BASE=2, VB_WING_YCUT=0.55;   // ong con: 1 ảnh thân (VB_BEE3) + cánh tách ra vỗ bằng code · cánh chỉ tính ở phần trên tỉ lệ này (dưới là đuôi lông trắng)
const VB_SONGS={warm:['vb_warmup'], song:['vb_bumblebee']};
let vbBees=[], vbFx=[], _vbLoop=null;
const _vbU=()=>W/480;
function _vbSlot(i){   // ô thứ i trên vành chữ nhật NGOÀI mép sân, chia đều theo chu vi (từ góc trên-trái, theo chiều kim đồng hồ)
  const m=24*_vbU(), ms=4*_vbU(), w=W+2*ms, h=H+2*m; let d=(i+0.5)/VB_N*2*(w+h);   // 2 mép trái/phải: khung hình chỉ chừa rất ít lề → đứng ngay trên viền (ms), không thì bị cắt nửa con
  if(d<w) return [-ms+d,-m]; d-=w; if(d<h) return [W+ms,-m+d]; d-=h; if(d<w) return [W+ms-d,H+m]; d-=w; return [-ms,H+m-d];
}
const _vbOrder=k=>(k*7)%VB_N;   // điền / thả xen kẽ (7 và 22 nguyên tố cùng nhau) → rải đều, ùa ra từ đủ mọi phía
function _vbReset(){ vbBees=[]; vbFx=[]; if(_vbLoop){ try{ _vbLoop.pause(); }catch(e){} _vbLoop=null; } }
function _vbAlive(f){ let n=0; for(const b of vbBees) if(b.owner===f) n++; return n; }
function _vbFreeSlot(f){   // ô trống kế tiếp theo thứ tự xen kẽ (ô có ong đang chờ / đang bay tới thì bỏ qua)
  const used=new Set(); for(const b of vbBees) if(b.owner===f && (b.st==='edge' || b.st==='arrive')) used.add(b.slot);
  for(let k=0;k<VB_N;k++){ const kk=((f._vbFill||0)+k)%VB_N, s=_vbOrder(kk); if(!used.has(s)){ f._vbFill=kk+1; return s; } }
  return -1;
}
// 1 nốt → 1 ong con BAY TỪ NGOÀI KHUNG HÌNH vào ô của nó sát mép ngoài sân (xuất phát xa ra ngoài theo hướng tâm sân → ô)
function _vbCall(f, delay){
  if(_vbAlive(f)>=VB_N) return; const slot=_vbFreeSlot(f); if(slot<0) return;
  const [hx,hy]=_vbSlot(slot), u=_vbU(), dx=hx-W/2, dy=hy-H/2, d=Math.hypot(dx,dy)||1, sz=Math.max(9,f.size*0.3);
  const side=(Math.random()-0.5)*160*u, x=hx+dx/d*VB_IN_FROM*u-dy/d*side, y=hy+dy/d*VB_IN_FROM*u+dx/d*side;
  f._vbSeq=(f._vbSeq||0)+1;
  vbBees.push({ team:f.team, owner:f, x, y, size:sz, st:'arrive', wait:delay||0, slot, ord:f._vbSeq, hx, hy, born:0, cd:0, atk:0, seed:Math.random()*9, dirX:(hx>=x?1:-1) });   // ĐÒN TẤN CÔNG: không máu, không bị đánh, bay xuyên
  if(!delay) playSample('vb_buzz', 0.3, 0.7);
}
// 🎼 1 dải AURA KHUÔNG NHẠC toả từ cây đàn ra 1 hướng (lần lượt xoay theo góc vàng → rải đều khắp các phía), bay xuyên hết canvas rồi tắt
function _vbStaff(f){
  if(vbFx.filter(q=>q.k==='staff').length>=VB_STAFF_MAX) return;
  const u=_vbU(); f._vbStaffA=(f._vbStaffA??Math.random()*6.3)+2.39996;
  const L=VB_STAFF_L*u, sp=VB_STAFF_SP*u, T=Math.ceil((Math.hypot(W,H)+L)/sp), SYM=['♪','♫','♩','♬'];
  const notes=[]; for(let k=0;k<4;k++) notes.push({p:0.12+k*0.21+Math.random()*0.06, j:Math.floor(Math.random()*5)-2, sym:SYM[(Math.random()*4)|0], big:Math.random()<0.35?1:0, wob:Math.random()*6});
  vbFx.push({k:'staff', x0:f.x, y0:f.y-f.size*0.15, a:f._vbStaffA, t:0, T, L, sp, seed:Math.random()*9, notes});
}
// 🎻 1 nhịp nhạc thật (khởi động hoặc Bumblebee)
function _vbBeat(f){
  f._vbIdx=(f._vbIdx||0)+1;   // lật khung kéo đàn theo nhịp
  if(f._vbPhase!=='song'){ _vbStaff(f); _vbCall(f); }
  else {   // ra hiệu: mỗi nhịp thả con đang chờ lâu nhất (cũng là thứ tự xen kẽ quanh sân)
    vbFx.push({k:'ring', f, t:0, T:32, a:Math.random()*Math.PI*2});   // Bumblebee: sóng âm + nốt quanh cây đàn (VFX cũ anh chốt) — khuông nhạc CHỈ để gọi ong lúc khởi động
    let pick=null; for(const b of vbBees) if(b.owner===f && b.st==='edge' && b.born>8 && (!pick || b.ord<pick.ord)) pick=b;
    if(pick){ pick.st='rush'; pick.atk=0; }
  }
  const u=_vbU();
  for(const b of vbBees){   // chích THEO NHỊP: con nào đang bám địch thì chích
    if(b.owner!==f || b.st!=='rush' || b.cd>0) continue;
    const t=b.tgt; if(!t || t.dead || !(t.hp>0)) continue;
    if(Math.hypot(t.x-b.x,t.y-b.y) < b.size*1.1+(t.size||20)+2*u){   // phải CHẠM thân thật mới chích (bản đầu tầm ~83px → chưa đuổi kịp vẫn chích được)
      if(_smCanParry(t)){ _smParryFx(t,b.x,b.y); b.st='back'; b.by=t; b.team=t.team; continue; }   // ⚔️ ong = ĐẠN: Cheems chém bật → lao ngược về chích Violin Bee
      t.takeDamage(VB_STING, f); b.cd=VB_STING_CD; b.atk=12; b.hold=VB_HOLD_T;   // chích xong KHỰNG 0.3s (anh dặn) → địch có lúc thoát ra
      vbFx.push({k:'sting', x:b.x+(t.x-b.x)*0.6, y:b.y+(t.y-b.y)*0.6, t:0, T:14, a:Math.atan2(t.y-b.y,t.x-b.x)});
      if(tick-(f._vbStingSnd||-99)>=5){ f._vbStingSnd=tick; playSample('vb_sting', 0.5); }
    }
  }
}
// 🎼 hết 1 bài: khởi động xong → gọi nốt cho đủ đàn + ra hiệu tấn công; hết Bumblebee → khởi động lại
// 🕳️ hố đen The Void hút ong con (= đạn): càng gần càng kéo mạnh + xoáy vòng, vào tới lõi thì bị nuốt
function _vbSuck(x,y,team,PR,EAT){
  for(let i=vbBees.length-1;i>=0;i--){ const b=vbBees[i]; if(b.team===team || b.st==='edge' || b.st==='arrive') continue;
    const dx=x-b.x, dy=y-b.y, d=Math.hypot(dx,dy)||1; if(d>PR) continue;
    const k=1-d/PR, sp=Math.min(d,1.2+k*k*8); b.x+=dx/d*sp-dy/d*sp*0.45*k; b.y+=dy/d*sp+dx/d*sp*0.45*k; b.mv=sp; b.dirX=dx>=0?1:-1;
    if(d<EAT){ spawnParticles(b.x,b.y,'#9c27b0',5); vbBees.splice(i,1); } }
}
function _vbSongEnded(f, key){
  if(key==='vb_warmup'){
    for(let k=0; _vbAlive(f)<VB_N && k<VB_N; k++) _vbCall(f, k*4);   // còn thiếu → bay vào nốt, nối đuôi nhau
    f._vbPhase='song'; vbFx.push({k:'signal', f, t:0, T:46}); playSample('vb_rush', 0.8); addShake(3,8);
  } else f._vbPhase='warm';
}
function _vbWorldTick(){
  for(let i=vbFx.length-1;i>=0;i--){ const q=vbFx[i]; q.t++; if(q.t>=q.T) vbFx.splice(i,1); }
  const u=_vbU(), sp=VB_BEE_SPD*MOVE_MULT*_soloMoveMul(); let rushN=0;
  for(let i=vbBees.length-1;i>=0;i--){ const b=vbBees[i];
    if(!b.owner || b.owner.dead){ spawnParticles(b.x,b.y,'#ffc107',6,false,true); vbBees.splice(i,1); continue; }   // chủ đàn gục → cả đàn tan
    b.born++; b.cd=Math.max(0,b.cd-1); b.atk=Math.max(0,b.atk-1);
    if(b.st==='arrive'){   // bay từ ngoài khung hình vào ô chờ (giật ngang kiểu ong), tới nơi thì đứng chờ
      if(b.wait>0){ b.wait--; if(b.wait===0) playSample('vb_buzz', 0.3, 0.7); b.born=0; continue; }
      if(--b.dartT<=0 || b.dartT!==b.dartT){ b.dartT=10+Math.floor(Math.random()*14); b.dz=(Math.random()*2-1)*2.2; } b.dw=(b.dw||0)+((b.dz||0)-(b.dw||0))*0.3;
      const dx=b.hx-b.x, dy=b.hy-b.y, d=Math.hypot(dx,dy)||1, v=Math.min(d,VB_IN_SPD*u), w2=Math.min(1,d/(60*u))*b.dw;
      b.x+=dx/d*v-dy/d*w2; b.y+=dy/d*v+dx/d*w2; b.dirX=dx>=0?1:-1; b.mv=v*0.4;
      if(d<3*u){ b.st='edge'; b.born=0; } continue; }
    if(b.st==='edge'){ b.x+=(b.hx-b.x)*0.08; b.y+=(b.hy-b.y)*0.08; b.dirX=(W/2>=b.x)?1:-1; b.mv=0; continue; }   // lơ lửng chờ tại ô
    rushN++;
    if(b.st==='back'){   // ⚔️ bị Cheems chém bật: lao thẳng (nhanh gấp 5) về chích chính Violin Bee, dame tính cho Cheems, rồi tan
      const o=b.owner, dx=o.x-b.x, dy=o.y-b.y, d=Math.hypot(dx,dy)||1; b.x+=dx/d*Math.min(d,sp*5); b.y+=dy/d*Math.min(d,sp*5); b.dirX=dx>=0?1:-1; b.mv=sp*5; b.atk=12;
      if(d<o.size+b.size){ o.takeDamage(VB_STING, b.by); vbFx.push({k:'sting', x:b.x, y:b.y, t:0, T:14, a:Math.atan2(dy,dx)}); playSample('vb_sting', 0.5); vbBees.splice(i,1); }
      continue; }
    if((b.hold||0)>0){ b.hold--; b.mv=(b.mv||0)*0.8; continue; }   // vừa chích: khựng tại chỗ (vẫn rung cánh, không bay theo)
    const t=_findClosestEnemy(b.team,b.x,b.y); b.tgt=t; if(!t) continue;
    // 🐝 bay kiểu ong: không lượn sin đều mà GIẬT ĐỔI HƯỚNG ngang từng quãng ngắn (0.2–0.45s)
    if(--b.dartT<=0 || b.dartT!==b.dartT){ b.dartT=12+Math.floor(Math.random()*16); b.dz=(Math.random()*2-1)*1.1; }
    b.dw=(b.dw||0)+((b.dz||0)-(b.dw||0))*0.3;
    const dx=t.x-b.x, dy=t.y-b.y, wob=b.dw, x0=b.x, y0=b.y;
    // 🐝 mỗi con 1 chỗ riêng trên VÒNG VÂY quanh địch (2 lớp xen kẽ, vòng xoay chậm) → đàn ong bủa vây chứ không dồn 1 cục
    const rr=(t.size||20)+b.size*(b.ord%2?0.9:0.3), ang=b.seed*0.7+b.born*0.012*(b.ord%2?1:-1);
    const px=t.x+Math.cos(ang)*rr-b.x, py=t.y+Math.sin(ang)*rr-b.y, pd=Math.hypot(px,py)||1;
    // ⚠️ tốc 2 là TỔNG quãng bay mỗi tick: hướng tới chỗ vây + giật ngang + tách đàn cộng lại rồi mới cắt về đúng tốc (trước đây cộng dồn → ong nhanh hơn tốc đặt, bám dai)
    let mx=px/pd*Math.min(sp,pd)-py/pd*wob*0.6, my=py/pd*Math.min(sp,pd)+px/pd*wob*0.6;
    for(const o of vbBees){ if(o===b || o.st!=='rush') continue; const ex=b.x-o.x, ey=b.y-o.y, e=Math.hypot(ex,ey); if(e>0 && e<b.size*1.4){ mx+=ex/e*0.35; my+=ey/e*0.35; } }   // tách đàn, không chồng 1 chỗ
    const ml=Math.hypot(mx,my); if(ml>sp){ mx=mx/ml*sp; my=my/ml*sp; } b.x+=mx; b.y+=my;
    b.dirX=dx>=0?1:-1; b.mv=(b.mv||0)*0.8+Math.hypot(b.x-x0,b.y-y0)*0.2;   // đà bay (để chúi đầu)
    if(b.inside){ b.x=Math.max(b.size,Math.min(W-b.size,b.x)); b.y=Math.max(b.size,Math.min(H-b.size,b.y)); }
    else if(b.x>b.size && b.x<W-b.size && b.y>b.size && b.y<H-b.size) b.inside=true;
  }
  // 🔊 đàn ong vo ve liên tục khi có ong đang lao vào đánh — càng đông càng to
  if(rushN>0){
    if(!_vbLoop){ _vbLoop=playSample('vb_swarm', 0.3); if(_vbLoop){ _vbLoop.loop=true; try{ _longSfx.add(_vbLoop); }catch(e){} } }
    if(_vbLoop) _vbLoop.volume=Math.min(0.6, 0.16+rushN*0.02);
  } else if(_vbLoop){ try{ _vbLoop.pause(); _longSfx.delete(_vbLoop); }catch(e){} _vbLoop=null; }
}
// 🎼 1 dải AURA KHUÔNG NHẠC: 5 dòng kẻ song song uốn lượn (giãn dần khi bay xa), sáng vàng — đuôi mờ, đầu sáng trắng;
//    nốt nhạc to rõ nằm TRÊN dòng kẻ, chạy theo dải. Bay xuyên hết canvas, 0.5s cuối mờ dần.
function _vbDrawStaff(q,u){
  const sH=q.t*q.sp, sT=Math.max(0,sH-q.L), ca=Math.cos(q.a), sa=Math.sin(q.a), nx=-sa, ny=ca;
  const fade=Math.min(1,q.t/10)*Math.min(1,(q.T-q.t)/30);
  const at=(s,j)=>{ const wv=Math.sin(s/(55*u)+q.seed+q.t*0.05)*(8*u+s*0.06), g=j*5.4*u*(1+s/(700*u)); return [q.x0+ca*s+nx*(wv+g), q.y0+sa*s+ny*(wv+g)]; };
  const [tx,ty]=at(sT,0), [hx,hy]=at(sH,0), gr=ctx.createLinearGradient(tx,ty,hx,hy);
  gr.addColorStop(0,'rgba(255,120,10,0)'); gr.addColorStop(0.25,'rgba(255,150,30,0.75)'); gr.addColorStop(0.75,'rgba(255,200,70,1)'); gr.addColorStop(1,'rgba(255,240,180,1)');   // vàng rực như ảnh mẫu
  const N=28;
  for(let j=-2;j<=2;j++){ ctx.beginPath(); for(let k=0;k<=N;k++){ const [x,y]=at(sT+(sH-sT)*k/N,j); k?ctx.lineTo(x,y):ctx.moveTo(x,y); }
    ctx.strokeStyle=gr; ctx.globalAlpha=fade*0.14; ctx.lineWidth=15*u; ctx.stroke();   // quầng rộng
    ctx.globalAlpha=fade*0.45; ctx.lineWidth=6*u; ctx.stroke();                         // quầng sáng
    ctx.globalAlpha=fade; ctx.lineWidth=1.9*u; ctx.stroke(); }                          // nét kẻ khuông rõ
  ctx.textAlign='center'; ctx.textBaseline='middle';
  for(const n of q.notes){ const s=sH-q.L*n.p; if(s<sT+4*u || s<12*u) continue;
    const [x,y]=at(s,n.j), sz=(21+n.big*9)*u*(1+s/(900*u)), al=fade*Math.min(1,(s-sT)/(q.L*0.25)), ry=y-sz*0.32+Math.sin(q.t*0.12+n.wob)*2*u;
    ctx.globalAlpha=al*0.35; ctx.font='bold '+Math.round(sz*1.9)+'px serif'; ctx.fillStyle='rgba(255,110,10,1)'; ctx.fillText(n.sym,x,ry);   // quầng cam rộng
    ctx.globalAlpha=al*0.7; ctx.font='bold '+Math.round(sz*1.35)+'px serif'; ctx.fillStyle='rgba(255,170,40,1)'; ctx.fillText(n.sym,x,ry);   // quầng vàng
    ctx.globalAlpha=al; ctx.font='bold '+Math.round(sz)+'px serif'; ctx.fillStyle='#ffe9a6'; ctx.fillText(n.sym,x,ry); }        // nốt vàng rõ
  const g2=ctx.createRadialGradient(hx,hy,0,hx,hy,16*u); g2.addColorStop(0,'rgba(255,245,210,0.9)'); g2.addColorStop(1,'rgba(255,160,30,0)');
  ctx.globalAlpha=fade; ctx.fillStyle=g2; ctx.beginPath(); ctx.arc(hx,hy,16*u,0,Math.PI*2); ctx.fill();   // đầu dải loé sáng
}
// ✨ aura khuông nhạc, vòng ra hiệu, chích; rồi tới đàn ong
function _vbDraw(){
  if(!vbBees.length && !vbFx.length) return;
  const u=_vbU(), NOTE=['♪','♫','♬'];
  ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round'; ctx.lineJoin='round';
  const note=(x,y,sz,a,i)=>{ ctx.globalAlpha=a; ctx.font='bold '+Math.round(sz)+'px serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillStyle='rgba(255,170,40,0.55)'; ctx.fillText(NOTE[i%3],x+1*u,y+1*u); ctx.fillStyle='#fff3c4'; ctx.fillText(NOTE[i%3],x,y); };
  for(const q of vbFx){
    if(q.k==='staff') _vbDrawStaff(q,u);
    else if(q.k==='ring'){ const f=q.f; if(!f) continue; const p=q.t/q.T, cx=f.x, cy=f.y-f.size*0.2;
      for(let j=0;j<3;j++){ const r=f.size*(0.7+p*2.4)+j*7*u; ctx.globalAlpha=(1-p)*(0.75-j*0.2); ctx.lineWidth=(3.2-j*0.8)*u; ctx.strokeStyle=j?'rgba(255,180,50,1)':'#fff1bf';
        for(const sd of [0,Math.PI]){ ctx.beginPath(); ctx.arc(cx,cy,r,q.a+sd-0.55,q.a+sd+0.55); ctx.stroke(); } }
      note(cx+Math.cos(q.a)*f.size*(0.9+p*1.8), cy+Math.sin(q.a)*f.size*(0.9+p*1.8)-p*14*u, 14*u, 1-p, q.t+(q.a*3|0)); }
else if(q.k==='signal'){ const f=q.f; if(!f) continue; const p=q.t/q.T, R=Math.hypot(W,H)*Math.pow(p,0.7);
      for(const [lw,c,a] of [[16,'rgba(255,150,30,1)',0.25],[5,'rgba(255,210,90,1)',0.6],[1.6,'#fff6dc',1]]){ ctx.globalAlpha=(1-p)*a; ctx.lineWidth=lw*u; ctx.strokeStyle=c; ctx.beginPath(); ctx.arc(f.x,f.y,R,0,Math.PI*2); ctx.stroke(); }
    } else if(q.k==='sting'){ const p=q.t/q.T; ctx.globalAlpha=1-p; ctx.strokeStyle='#fff4c9'; ctx.lineWidth=1.6*u;
      for(let j=0;j<5;j++){ const a=q.a+Math.PI+(j-2)*0.45, r0=3*u+p*6*u, r1=r0+7*u*(1-p*0.5); ctx.beginPath(); ctx.moveTo(q.x+Math.cos(a)*r0,q.y+Math.sin(a)*r0); ctx.lineTo(q.x+Math.cos(a)*r1,q.y+Math.sin(a)*r1); ctx.stroke(); }
    }
  }
  ctx.restore();
  for(const b of vbBees){
    const fr=b.atk>0 ? VB_BEE_FR[4] : VB_BEE_FR[VB_BEE_BASE], S=(fr.complete && fr.naturalWidth) ? _vbSplit(fr) : null;
    // 🐝 lơ lửng như ong thật: rung thân tần số cao (vài px) + nhún chậm; bay thì chúi đầu theo đà
    const jx=(Math.sin(b.born*1.7+b.seed)*0.9+Math.sin(b.born*3.3+b.seed*2)*0.5)*u, jy=(Math.sin(b.born*2.3+b.seed*3)*0.9+Math.sin(b.born*0.11+b.seed)*(b.st==='edge'?2.5:1.2))*u;
    if(b.st==='arrive' && b.wait>0) continue;   // chưa tới lượt bay vào
    const pop=b.st==='arrive'?1:Math.min(1,0.85+b.born/60), h=b.size*3.4;
    if(b.inside){ ctx.save(); ctx.globalAlpha=0.22*pop; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(b.x,b.y+b.size*1.9,b.size*0.85,b.size*0.28,0,0,Math.PI*2); ctx.fill(); ctx.restore(); }   // bóng dưới sàn (đang bay cao hơn sàn)
    ctx.save(); ctx.translate(b.x+jx,b.y+jy); if(b.dirX<0) ctx.scale(-1,1); ctx.scale(pop,pop);
    ctx.rotate(b.atk>0 ? 0.3*Math.sin(b.atk/12*Math.PI) : Math.min(0.22,(b.mv||0)*0.12));   // chúi kim xuống lúc chích / chúi đầu khi bay tới
    if(S){ const w=h*S.w/S.h, k=h/S.h, ox=-w*0.52, oy=-h*0.59, pvx=ox+S.pv[0]*k, pvy=oy+S.pv[1]*k;
      // 🪽 cánh vỗ ~200 lần/giây ngoài đời → trên màn hình là 1 vệt nhoè: vài bóng cánh mờ quét quanh gốc cánh + 1 cánh rõ đổi pha mỗi khung
      const ph=b.born*2.2+b.seed, wingAt=(a,sy,al)=>{ ctx.save(); ctx.globalAlpha=al*pop; ctx.translate(pvx,pvy); ctx.rotate(a); ctx.scale(1,sy); ctx.translate(-pvx,-pvy); ctx.drawImage(S.wing,ox,oy,w,h); ctx.restore(); };
      wingAt(-0.55+Math.sin(ph*1.3)*0.12,0.75,0.22); wingAt(0.3+Math.cos(ph*1.7)*0.12,0.6,0.22);
      ctx.drawImage(S.body,ox,oy,w,h);
      wingAt(Math.sin(ph)*0.45-0.1, 0.62+0.38*Math.abs(Math.cos(ph)), 0.75);
    } else { ctx.fillStyle='#f2b705'; ctx.beginPath(); ctx.arc(0,0,b.size,0,Math.PI*2); ctx.fill(); }
    ctx.restore();
  }
}
// 🪽 tách CÁNH khỏi thân ảnh ong con (1 lần / ảnh). Bước 1: điểm ảnh bán trong suốt / sáng nhạt ít màu ở phần trên = màng cánh.
//    Bước 2: ĐÓNG HÌNH (nở 2px rồi co 2px) để lấp cả GÂN CÁNH màu tối — không thì gân ở lại trên thân thành bóng cánh đứng yên.
//    Bước 3: chỉ giữ mảng liền khối lớn nhất (+ mảng cánh sau ngang tầm) → bỏ râu, lông đuôi trắng. Gốc cánh = điểm cánh gần tâm thân nhất.
function _vbSplit(im){
  if(im._vbS) return im._vbS;
  const w=im.naturalWidth, h=im.naturalHeight, N=w*h, mk=()=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; };
  const src=mk(), g=src.getContext('2d'); g.drawImage(im,0,0); let d;
  try{ d=g.getImageData(0,0,w,h); }catch(e){ return im._vbS={w,h,body:im,wing:mk(),pv:[w*0.5,h*0.45]}; }
  const D=d.data, yCut=h*VB_WING_YCUT, cand=new Uint8Array(N);
  for(let i=0;i<N;i++){ const o=i*4, a=D[o+3]; if(!a || (i/w|0)>=yCut) continue; const mx=Math.max(D[o],D[o+1],D[o+2]), mn=Math.min(D[o],D[o+1],D[o+2]);
    if(a<235 || (mn>135 && mx-mn<60)) cand[i]=1; }
  const morph=(m,grow,R)=>{ const out=new Uint8Array(N); for(let y=0;y<h;y++) for(let x=0;x<w;x++){ let hit=!grow;
      for(let j=-R;j<=R && hit!==grow;j++) for(let k=-R;k<=R;k++){ const yy=y+j, xx=x+k; const v=(yy<0||yy>=h||xx<0||xx>=w)?0:m[yy*w+xx]; if(grow?v:!v){ hit=grow; break; } }
      out[y*w+x]=hit?1:0; } return out; };
  const closed=morph(morph(cand,true,2),false,2); for(let i=0;i<N;i++) if(!D[i*4+3]) closed[i]=0;
  const lab=new Int32Array(N), comps=[]; let id=0;
  for(let i=0;i<N;i++){ if(!closed[i] || lab[i]) continue; id++; const st=[i]; lab[i]=id; let n=0, top=h;
    while(st.length){ const p=st.pop(); n++; const py=p/w|0, px=p%w; if(py<top) top=py;
      for(const q of [px>0?p-1:-1, px<w-1?p+1:-1, py>0?p-w:-1, py<h-1?p+w:-1]) if(q>=0 && closed[q] && !lab[q]){ lab[q]=id; st.push(q); } }
    comps.push({id,n,top}); }
  const L=comps.reduce((a,c)=>(!a||c.n>a.n)?c:a,null), keep=new Set(comps.filter(c=>L && c.n>=L.n*0.12 && c.top<=L.top+h*0.12).map(c=>c.id));
  const body=mk(), wing=mk(), bd=new ImageData(w,h), wd=new ImageData(w,h), cx=w*0.52, cy=h*0.59; let best=1e9, pv=[w*0.5,h*0.45];
  for(let i=0;i<N;i++){ const o=i*4; if(!D[o+3]) continue; const isW=keep.has(lab[i]), T=isW?wd:bd; T.data[o]=D[o]; T.data[o+1]=D[o+1]; T.data[o+2]=D[o+2]; T.data[o+3]=D[o+3];
    if(isW && D[o+3]>60){ const x=i%w, y=i/w|0, dd=(x-cx)**2+(y-cy)**2; if(dd<best){ best=dd; pv=[x,y]; } } }
  body.getContext('2d').putImageData(bd,0,0); wing.getContext('2d').putImageData(wd,0,0);
  return im._vbS={w,h,body,wing,pv};
}
function _stopPiano(f){
  if(f && f._pianoAudio && f._pianoAudio!=='fail'){ try{ f._pianoAudio.pause(); f._pianoAudio.currentTime=0; }catch(e){} _auRelease(f._pianoAudio); }   // 🔌 gỡ nút bài nhạc
  if(f){ f._pianoAudio=null; f._pianoAn=null; f._pianoBuf=null; }
}
// 😎 CHILL GUY: câu thoại ngẫu nhiên mỗi lần ăn đòn — càng ăn đòn càng tỏ ra không hề hấn gì
const CHILLGUY_LINES=['just chill','didn\'t feel it','nice try','that tickles','i\'m good','no worries','all vibes','still chill','k','meh','yeah ok','anyway...','cool cool cool','my bad?','you done?'];
const _NOTE_SYMS=['♪','♫','♩','♬','♭','♯'];
// 🎸 sóng âm guitar — bắn theo ĐÚNG nhịp/cao độ bài hát (cùng engine với nốt piano), nhưng thay vì gây dame thuần
// thì ĐẨY LÙI NHẸ địch: liên tục bị hẩy ra nên rất khó áp sát Electric Guitar Cat.
function _shootSonicWave(f, freq){
  const e = (f.enemy && !f.enemy.dead) ? f.enemy : (fighters.find(x=>x.team!==f.team && !x.dead) || f.enemy);
  const midi = freq>0 ? Math.round(12*Math.log2(freq/440))+69 : 69;
  const idx=((midi%12)+12)%12, hue=idx/12*360;
  const _base = e ? Math.atan2(e.y-f.y, e.x-f.x) : (f._lastAngle||(f.team===0?0:Math.PI));
  const ang=_base + (Math.random()-0.5)*0.22;
  const spd=7.4;
  projectiles.push({ x:f.x+Math.cos(ang)*f.size*0.6, y:f.y-f.size*0.1+Math.sin(ang)*f.size*0.6,
    vx:Math.cos(ang)*spd, vy:Math.sin(ang)*spd,
    team:f.team, owner:f, dmg:12, size:30, life:120, isSonicWave:true,   /* (anh 01/12) 12 dame / nốt (trước 15) */
    waveColor:'hsl('+hue+',95%,62%)', waveAng:ang, waveT:0 });
  f.actionState='attack'; f.actionTimer=8;
}
function _shootNote(f, freq){
  // 🎯 tự tìm mục tiêu GẦN NHẤT tính cả đơn vị triệu hồi (dùng chung _findClosestEnemy, không lệ thuộc f.enemy
  // nữa) — kết hợp bám cứng _homingTarget (cơ chế homing chung của hệ projectile, xem loop()) nên KHÔNG BAO
  // GIỜ MISS, chỉ cần còn mục tiêu sống là bám riết theo tới khi trúng.
  const e = _findClosestEnemy(f.team, f.x, f.y);
  const midi = freq>0 ? Math.round(12*Math.log2(freq/440))+69 : 69;
  const idx=((midi%12)+12)%12, hue=idx/12*360;
  // 🎵 bắn ra từ 1 điểm NGẪU NHIÊN quanh người, phóng thẳng theo hướng LY TÂM (không nhắm thẳng địch ngay từ
  // đầu) — cộng với bám cứng homing ở trên tạo cảm giác nốt nhạc lượn 1 vòng cung rồi mới bẻ lái trúng đích,
  // thay vì bắn thẳng 1 đường như trước.
  const _spawnAng = Math.random()*Math.PI*2;
  const spd=6.8;
  projectiles.push({ x:f.x+Math.cos(_spawnAng)*f.size*0.9, y:f.y-f.size*0.1+Math.sin(_spawnAng)*f.size*0.9,
    vx:Math.cos(_spawnAng)*spd, vy:Math.sin(_spawnAng)*spd,
    team:f.team, owner:f, dmg:15, size:15, life:130, isNote:true,
    noteColor:'hsl('+hue+',92%,63%)', noteSym:_NOTE_SYMS[idx%_NOTE_SYMS.length],
    noteSpin:(Math.random()-0.5)*0.22, noteBob:Math.random()*Math.PI*2,
    _homingTarget: e||null });
  f.actionState='attack'; f.actionTimer=8;
  f._pianoAtk=!f._pianoAtk; f.attackAvatarTimer = f._pianoAtk ? 24 : 0; // mỗi nốt LẬT qua lại: avatar thường ↔ avatar tấn công (như đang đánh đàn)
}
// 🔮 tiếng chơi phép (Larry & các con caster): ngẫu nhiên 1 trong 2
function _playSpellSound(v){ playSample(Math.random()<0.5?'spell_1':'spell_2', v||0.9); }
// ☠️ ĐỘC: cộng stack độc (6 dmg/s mỗi stack, tối đa 5 stack = tối đa 30 dmg/s, kéo dài 5s) — dùng chung cho mọi nguồn độc
function _applyPoison(e, n, source){
  if(!e || e.dead) return;
  e.poisonStacks = Math.min(5, (e.poisonStacks||0) + (n||1));
  e.poisonTimer  = 300; // 5s, làm mới mỗi lần dính
  if(e.poisonTickCD<=0) e.poisonTickCD = 60;
  // 🩹 ghi lại NGUỒN gây độc (Fighter thật hoặc placeholder {team,x,y}) để mỗi tick dame độc sau này tính đúng DEALT
  // cho đúng người — nếu dính lại từ nguồn khác thì cập nhật theo nguồn MỚI NHẤT (đúng người vừa refresh timer)
  if(source!==undefined) e._poisonSrc = source;
}
// 😾 GRUMPY CAT: cộng nộ, đủ 100 thì vào RAGE
function _grumpyRage(f, amt){
  if(!f || f._rageActive || f.dead) return;
  f._rage=Math.min(100,(f._rage||0)+amt);
  if(f._rage>=100){
    f._rageActive=true; addShake(9,13);
    _hitParticles(f.x,f.y,'#ff1744',26,false,true);
    floatTexts.push({x:f.x,y:f.y-f.size-16,text:'RAGE!!!',color:'#ff1744',life:75,huge:true});
  }
}
// 🌸 Flower Cat: bông hoa chạm đúng chủ nhân → kích hoạt Siêu Việt (không gian bóp méo/nứt vỡ toàn màn hình + 350 dame lên địch)
// 🌸✨ Flower Cat: bắt đầu chuỗi Siêu Việt 2s — CHỈ khởi động timer + nhạc, phần còn lại (zoom/spotlight/nứt vỡ/sét/dame) do _flowerSeqTick() xử lý mỗi frame
// (không gọi hết trong 1 lần như trước, vì cần diễn ra tuần tự đúng nhịp cùng sound 2s)
function _flowerStartTranscend(fc){   // (anh 15/12) chuỗi mới: hoa nở + bùng cánh hoa — js/flowery.js
  if(!fc || fc.dead || flowerSeqT>0) return;
  _fcBloomStart(fc);
}
function _flowerSeqTick(){ _fcBloomTick(); }
// 🕷️ SPIDER CAT: phần vẽ (tơ, vệt tốc độ) nằm ở js/spidercat.js (sét tím kiểu Savitar bỏ 26/12); 2 hàm đo tốc độ dưới đây vẫn dùng
function _spK(f){ const v=Math.hypot(f.vx||0,f.vy||0); return Math.max(0,Math.min(1,(v-5)/14)); }   // (dùng cho dáng chúi người)
function _spRatio(f){ return (f.topSpeed||0)/(5*MOVE_MULT); }   // tốc độ so với 1 meme thường
// 📡 bíp Morse thật: [tên, độ dài (khung 60fps)] — mỗi lần gõ chọn ngẫu nhiên 1 kiểu cho đỡ lặp; miệng mở đúng bằng độ dài tiếng
const MC_SND={'.':[['morse_dot1',6],['morse_dot2',10],['morse_dot3',10]], '-':[['morse_dash1',26],['morse_dash2',22],['morse_dash3',25],['morse_dash4',18]]};
// 📡 sau 3 chữ cái lẻ khởi động → gõ từng TỪ của 1 câu gợi ý (lore meme), ghép lại thành câu hoàn chỉnh
const MC_SENTS_OLD=[['SUS','CAT','IS','IMPOSTER'],['FRIEND','WILL','KILL','ALL'],['EVIL','WILL','RISING'],['GARY','IS','NOT','DEAD'],['THE','VOID','IS','HUNGRY'],['DOGE','HAS','HAKI'],['TRUST','NO','CAT'],['RUN','FROM','CHONKY'],['STALIN','WILL','RETURN'],
  ['CATVADER','IS','YOUR','FATHER'],['NEVER','SKIP','MEWING','DAY'],['GIGACHAD','NEVER','BLINKS'],['BOXING','CAT','IS','WARMING','UP'],['HOLY','CAT','SEES','ALL'],['LARRY','DRAWS','DEMONS'],['DONT','FEED','THE','VOID'],['CHEEMS','WANTS','BURGER'],['POPCAT','NEVER','SLEEPS'],['THIS','IS','NOT','FINE'],['NYAN','CAT','IS','A','SPY'],['BELUGA','IS','WATCHING'],['DUOLINGO','KNOWS','WHERE','YOU','LIVE'],['PAIN','IS','COMING'],['SEND','HELP'],
  /* 🎬 fact về các tập phim Meme Lore (anh thêm 30/10) */ ['PAIN','WAS','DEPRESSED','CAT'],['THIS','WORLD','SHALL','KNOW','PAIN'],['STALIN','FOUGHT','EVIL','GARY'],['MEMES','ASSEMBLED','ONCE'],['GARY','FELL','INTO','THE','DARK'],['FIVE','FRIENDS','WERE','SEALED'],['SUPREME','HAS','THE','HIGH','GROUND'],['GRUMPY','CALLED','HIM','MASTER'],['GRUMPY','DID','NOT','DIE'],['HE','LEFT','YOU','TO','BURN'],['GRUMPY','IS','CATVADER','NOW'],['MEOWCATSUKI','IS','REAL'],['MEOWCATSUKI','WILL','DESTROY','THE','UNIVERSE'],['FRIEND','IS','FREE']];
// 📡 anh 24/11: Morse Cat NHỚ câu đã gõ (localStorage 'cbs_mc_said', video: tools/x/morse-said.json qua render-match) → trận sau không lặp; gõ hết mọi câu mới quay vòng.
//    Chưa có trí nhớ thì coi như câu CŨ (MC_SENTS_OLD — Stalin, Friend, Doge… đã gõ trong các video trước) đã nói rồi → câu MỚI ra trước.
const MC_SENTS_NEW=[['GOJO','WAS','CUT','IN','HALF'],['CATVADER','WAS','BEHIND','HIM'],['CHILL','GUY','IS','NOT','CHILL'],['PAIN','SUMMONED','DEMONS'],['AKATSUKI','IS','HERE'],
  ['THE','GUARDIANS','HAVE','LANDED'],['GOJO','IS','NOT','COMING','BACK'],['NINJA','FOUGHT','BERSERK'],['THE','SKY','TURNED','RED'],
  ['SANS','HAS','ONE','HP'],['CATEXE','IS','A','VIRUS'],['SNOOZE','CAT','DREAMS','OF','HELL'],['CAPYBARA','IS','TWO','CAPYBARAS'],['DUOLINGO','TOOK','YOUR','STREAK'],['LEBRON','STOLE','THE','SUN']];
const MC_SENTS=MC_SENTS_OLD.concat(MC_SENTS_NEW), _mcKey=w=>w.join(' ');
function _mcSaidGet(){ let raw=null; try{ raw=localStorage.getItem('cbs_mc_said'); }catch(e){} if(raw==null) return new Set(MC_SENTS_OLD.map(_mcKey)); try{ return new Set(JSON.parse(raw)); }catch(e){ return new Set(); } }
function _mcSaidPut(S){ try{ localStorage.setItem('cbs_mc_said',JSON.stringify([...S])); }catch(e){} }
function _mcFreshBag(){ const S=_mcSaidGet(); let a=MC_SENTS.filter(w=>!S.has(_mcKey(w))); if(!a.length){ _mcSaidPut(new Set()); a=MC_SENTS.slice(); } return a; }   // hết câu chưa nói → xoá trí nhớ, quay vòng
function _mcMarkSaid(w){ if(!w) return; const S=_mcSaidGet(); S.add(_mcKey(w)); _mcSaidPut(S); }
const MORSE={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..'}, MORSE_KEYS=Object.keys(MORSE);
// 📡 bảng gõ Morse trên đầu Morse Code Cat: chữ cái đang gõ + các dấu đã gõ (dấu nào đã bắn đi thì biến khỏi bảng)
function _mcDrawHud(f){ const MC=f._mc; if(!MC) return;
  // (không hiện câu đang ghép — người xem tự để ý từng từ để ghép lại câu)
  if(MC.st==='cd' || !MC.code) return;
  const n=MC.st==='type'?MC.i:MC.code.length, from=0, syms=MC.code.slice(from,n);
  const x=f.x, y=_footY(f)+18, w=Math.max(46,22+MC.code.length*12), h=40;
  ctx.save(); ctx.fillStyle='rgba(8,22,14,0.86)'; ctx.strokeStyle='#66bb6a'; ctx.lineWidth=2; ctx.beginPath(); ctx.roundRect(x-w/2,y-h/2,w,h,8); ctx.fill(); ctx.stroke();
  ctx.font='900 16px "Courier New",monospace'; ctx.textAlign='center'; ctx.textBaseline='middle'; { const W=MC.letter, nd=MC.st==='type'?(MC.bnd||[]).filter(b=>b<=MC.i).length:W.length, cw=11, lx=x-(W.length-1)*cw/2; for(let k=0;k<W.length;k++){ ctx.fillStyle=k<nd?'#b9f6ca':k===nd?'#ffffff':'rgba(185,246,202,0.35)'; ctx.fillText(W[k],lx+k*cw,y-8); } }   // cả từ: chữ đã gõ sáng · đang gõ trắng · chưa gõ mờ
  ctx.shadowColor='#69f0ae'; ctx.shadowBlur=6; ctx.fillStyle='#e8fff0';
  let cx=x-((MC.code.length-1)*12)/2+from*12; for(const c of syms){ if(c==='.'){ ctx.beginPath(); ctx.arc(cx,y+9,2.6,0,Math.PI*2); ctx.fill(); } else { ctx.beginPath(); ctx.roundRect(cx-5,y+7,10,4,2); ctx.fill(); } cx+=12; }
  ctx.restore(); }
// ═══════════════════ 🌸 FLOWER CAT — KHAI SÁNG VŨ TRỤ (chỉ phần vẽ, thời gian/dame giữ nguyên) ═══════════════════
//   meme: con mèo cầm hoa được KHAI SÁNG → cả sân hoá vũ trụ (tinh vân, thiên hà xoắn, sao lao vút kiểu warp),
//   mèo toả hào quang, sóng não lan ra → mốc nứt vỡ: ký hiệu ∞ khổng lồ vẽ bằng ánh sáng + đường hầm vô cực thu vào tâm
//   → lúc gây dame: mọi thứ bị hút vào rồi NỔ trắng, mỗi kẻ địch bị cột sáng vũ trụ giáng xuống → vũ trụ tan dần.
let _flSpr=null, flCos=null;
function _flBuildSprites(){
  const P=document.createElement('canvas'); P.width=64; P.height=96; const g=P.getContext('2d');
  g.translate(32,93);
  const path=()=>{ g.beginPath(); g.moveTo(0,0); g.bezierCurveTo(-31,-24,-30,-72,-10,-88); g.quadraticCurveTo(-4,-82,0,-77); g.quadraticCurveTo(4,-82,10,-88); g.bezierCurveTo(30,-72,31,-24,0,0); g.closePath(); };
  const gr=g.createLinearGradient(0,0,0,-90); gr.addColorStop(0,'#fffafc'); gr.addColorStop(0.4,'#ffd3e6'); gr.addColorStop(0.85,'#ff8ec3'); gr.addColorStop(1,'#ff6fae');
  path(); g.fillStyle=gr; g.fill();
  g.save(); path(); g.clip();
  const sg=g.createLinearGradient(-30,0,30,0); sg.addColorStop(0,'rgba(200,60,130,0.22)'); sg.addColorStop(0.3,'rgba(255,255,255,0)'); sg.addColorStop(0.7,'rgba(255,255,255,0)'); sg.addColorStop(1,'rgba(200,60,130,0.22)');
  g.fillStyle=sg; g.fillRect(-32,-92,64,96);
  g.strokeStyle='rgba(225,90,150,0.28)'; g.lineWidth=1; for(const dx of [-9,0,9]){ g.beginPath(); g.moveTo(0,-6); g.quadraticCurveTo(dx*0.6,-40,dx,-70); g.stroke(); }
  g.restore();
  path(); g.lineWidth=1.2; g.strokeStyle='rgba(200,70,135,0.45)'; g.stroke();
  const F=document.createElement('canvas'); F.width=F.height=256; const f=F.getContext('2d'); f.translate(128,128);
  const petal=(a,sc,al)=>{ f.save(); f.rotate(a); f.globalAlpha=al; f.drawImage(P,-32*sc,-93*sc,64*sc,96*sc); f.restore(); };
  for(let k=0;k<5;k++) petal(k*Math.PI*2/5,1.28,1);
  f.save(); f.filter='brightness(1.12) saturate(0.8)'; for(let k=0;k<5;k++) petal(k*Math.PI*2/5+Math.PI/5,0.82,0.95); f.restore();
  const cg=f.createRadialGradient(-4,-4,2,0,0,24); cg.addColorStop(0,'#fffde7'); cg.addColorStop(0.45,'#ffd54f'); cg.addColorStop(1,'#f57f17');
  f.fillStyle=cg; f.beginPath(); f.arc(0,0,22,0,Math.PI*2); f.fill();
  f.strokeStyle='rgba(255,193,7,0.85)'; f.lineWidth=2; f.lineCap='round';
  for(let k=0;k<14;k++){ const a=k/14*Math.PI*2, r1=30+((k*7)%3)*4; f.beginPath(); f.moveTo(Math.cos(a)*14,Math.sin(a)*14); f.lineTo(Math.cos(a)*r1,Math.sin(a)*r1); f.stroke();
    f.fillStyle='#fff59d'; f.beginPath(); f.arc(Math.cos(a)*r1,Math.sin(a)*r1,3.2,0,Math.PI*2); f.fill(); }
  _flSpr=F;
}
function _flGlow(x,y,r,a,c){ if(a<=0.01||r<=0.5) return; const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(${c},${a})`); g.addColorStop(0.55,`rgba(${c},${a*0.4})`); g.addColorStop(1,`rgba(${c},0)`); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }
// 🌸 bông hoa đang nảy trên sàn (vẽ thật, có quầng sáng + lấp lánh)
function _flDrawFlower(fl){
  if(!_flSpr) _flBuildSprites();
  const t=performance.now()/1000, S=fl.size;
  ctx.save(); ctx.globalCompositeOperation='lighter'; _flGlow(fl.x,fl.y,S*1.9,0.32+0.1*Math.sin(t*3),'255,150,205'); ctx.restore();
  ctx.save(); ctx.translate(fl.x,fl.y); ctx.rotate(fl.rot*0.35); const br=1+0.05*Math.sin(t*3.2); ctx.scale(br,br);
  ctx.drawImage(_flSpr,-S*1.25,-S*1.25,S*2.5,S*2.5); ctx.restore();
  if(Math.random()<0.25){ const a=Math.random()*Math.PI*2, d=S*(0.9+Math.random()*0.6); ctx.save(); ctx.globalCompositeOperation='lighter'; _arStar(fl.x+Math.cos(a)*d, fl.y+Math.sin(a)*d, 2+Math.random()*2.5, 'rgba(255,240,250,0.9)'); ctx.restore(); }
}
// 🌸 (anh 15/12) cảnh vũ trụ / ∞ cũ đã bỏ — vẽ hoa nở mới ở js/flowery.js
function _flCosBG(){ _fcBloomBG(); }
function _flCosFG(){ _fcBloomFG(); }
// ═══════════════════ 🐕 DOGE — VFX BIẾN HÌNH + DẠNG BUFF (chỉ phần vẽ, chỉ số giữ nguyên) ═══════════════════
//   • biến hình: rung + hạt vàng hút vào → thân PHỒNG dần kiểu bơm cơ (nảy quá đà) → nổ vàng: chớp, 2 vòng sóng, cột sáng,
//     tia sáng xoay, nứt nền, bụi, chữ Comic Sans "wow / such strong…" bắn ra
//   • dạng buff: thở phồng ngực, thỉnh thoảng gồng cơ, bước đi nặng nề có bụi, hào quang vàng bốc lửa
//   • đòn búa: ngả người lấy đà → bổ xuống (thân bẹp) → chỗ trúng: chớp + sao truyện tranh + "BONK!" + sóng + nứt đất + bụi
//   • hết buff: xì hơi thu nhỏ lại + khói
const DG_MORPH=70, DG_DEFLATE=30;
const DG_WORDS=['wow','such strong','very buff','much power','so swole','many gains','amaze','very muscle'];
const DG_COLS=['#ff4081','#00e5ff','#ffea00','#76ff03','#ff9100','#e040fb'];
// 🖤 HAKI VŨ TRANG (từ LẦN BIẾN HÌNH THỨ 2): trận đóng băng 1s, 2 tay hoá đen bóng · dạng buff chỉ ĐẤM (không búa), 145 dame
//   Ảnh: tô lại ĐÚNG 2 tay (vai → nắm đấm) kiểu tay haki Luffy (đen tuyền + mảng bóng xám xanh viền sắc + dải viền mép) — bản gốc: rageAvatarUrl + CINE_DOGE_P1/P5
//   P1 = đấm móc (mặt nhìn theo nắm đấm) · P5 = đấm ngang (mặt nhìn theo nắm đấm) → lật sao cho mặt + nắm đấm luôn hướng về địch (xem _dogeBuffMirror)
//   Ảnh dựng ở ×2 độ phân giải gốc (mép mịn) · phần người ửng CAM ĐỎ nhẹ kiểu Luffy bật Gear 2 · DG_GEAR_IDLE = ửng da nhưng tay chưa haki (để haki LAN dần)
const DG_HAKI={ idle:new Image(), p1:new Image(), p5:new Image(), gear:new Image() };
for(const [k,f] of [['idle','DG_HAKI_IDLE'],['p1','DG_HAKI_P1'],['p5','DG_HAKI_P5'],['gear','DG_GEAR_IDLE']]){ const im=DG_HAKI[k]; im.onload=()=>{ im._crop=computeCropBox(im); }; im.src='assets/img/doge/'+f+'.webp'; }
const DG_HAKI_DMG=145, DG_HAKI_FREEZE=60, DG_HAKI_WIPE=1.0;   // 120 + 25 · đóng băng 1s lúc bật haki · haki chạy từ tay lên vai trong 1s
const DG_HAKI_WORDS=['wow haki','such buff','too hard','very black','much armament','so shiny','amaze haki','many dark'];
// 🖤 lớp "chỉ 2 tay haki" (ảnh haki trừ đi ảnh buff gốc) + bản sáng của nó (vệt bóng chạy theo mép haki đang lan)
function _dgHakiArms(){ if(DG_HAKI._arms) return DG_HAKI._arms; const w=DG_HAKI.idle.naturalWidth, h=DG_HAKI.idle.naturalHeight;
  const mk=()=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; };
  const A=mk(), ax=A.getContext('2d'); ax.drawImage(DG_HAKI.idle,0,0,w,h); const R=mk(), rx=R.getContext('2d'); rx.drawImage(DG_HAKI.gear,0,0,w,h);
  try{ const ad=ax.getImageData(0,0,w,h), rd=rx.getImageData(0,0,w,h).data, d=ad.data;
    for(let k=0;k<d.length;k+=4){ const df=Math.abs(d[k]-rd[k])+Math.abs(d[k+1]-rd[k+1])+Math.abs(d[k+2]-rd[k+2]); d[k+3]=Math.round(d[k+3]*Math.min(1,Math.max(0,(df-30)/60))); }
    ax.putImageData(ad,0,0); }catch(e){}
  const Lt=mk(), lx=Lt.getContext('2d'); lx.drawImage(A,0,0); lx.globalCompositeOperation='source-in'; lx.fillStyle='#d8deff'; lx.fillRect(0,0,w,h);
  return DG_HAKI._arms={A,Lt}; }
const _dgHakiFront=p=>0.88-0.66*_dgSS(p);   // mép haki đang lan (tỉ lệ theo chiều cao ảnh): nắm đấm 0.88 → vai 0.22
// 🖤 khung đang thức tỉnh: ảnh buff gốc + haki LAN TỪ DƯỚI LÊN (nắm đấm → vai) theo p 0→1, mép lan có vệt sáng
function _dgHakiWipe(f,rage,p){ const w=DG_HAKI.idle.naturalWidth, h=DG_HAKI.idle.naturalHeight, M=_dgHakiArms();
  let C=f._dgWipeCv; if(!C||C.width!==w){ C=f._dgWipeCv=document.createElement('canvas'); C.width=w; C.height=h; C.naturalWidth=w; C.naturalHeight=h; C.complete=true; C._dgWipe=true; C._noMask=true; }
  C._crop=DG_HAKI.idle._crop; const x=C.getContext('2d'); x.clearRect(0,0,w,h); x.drawImage(rage,0,0,w,h);
  if(DG_HAKI.gear.naturalWidth){ x.globalAlpha=Math.min(1,p*1.6); x.drawImage(DG_HAKI.gear,0,0,w,h); x.globalAlpha=1; }   // da ửng dần
  const front=h*_dgHakiFront(p), band=h*0.025;
  x.save(); x.beginPath(); x.rect(0,front,w,h-front); x.clip(); x.drawImage(M.A,0,0); x.restore();
  x.save(); x.beginPath(); x.rect(0,front-band*0.3,w,band); x.clip(); x.globalAlpha=0.9; x.drawImage(M.Lt,0,0); x.restore();
  return C; }
let dogeFx=[];
function _dgFx(o){ dogeFx.push(Object.assign({t:0},o)); }
function _dgFace(f){ const e=f.enemy; return e ? (e.x>=f.x?1:-1) : 1; }
// gọi lúc biến hình / hết buff / vung búa
function _dgOnTransform(f){ f._dgMorph=DG_MORPH; _dgFx({k:'morph', f, T:DG_MORPH+40}); }
function _dgOnRevert(f){ f._dgDeflate=DG_DEFLATE; _dgFx({k:'poof', x:f.x, y:f.y, r:f.size*1.4, T:30, b:Array.from({length:12},()=>[Math.random()*Math.PI*2,0.4+Math.random()*0.6,0.35+Math.random()*0.4])}); }
const _dgSS=(x)=>{ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); };                       // smoothstep: vào/ra êm
const _dgOut=(x)=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);                                     // ease-out
const _dgElastic=(x)=>{ x=Math.max(0,Math.min(1,x)); return 1-Math.exp(-5*x)*Math.cos(x*9); };   // nảy đàn hồi nhẹ rồi êm
// 🎞️ biến đổi thân mỗi frame (cộng vào offX/offY/rotation/scaleX/scaleY của draw()) — mọi đường cong đều LIỀN, không nhảy cóc
function _dogeAnim(f){
  const o={ox:0,oy:0,rot:0,sx:1,sy:1}, fc=_dgFace(f), t=performance.now()/1000+(f._dgPh||(f._dgPh=Math.random()*10));
  if(f.dogeBuffed){
    // 🫁 thở: ngực phồng ngang, hơi lún dọc · cứ ~3.2s gồng cơ 1 nhịp mềm
    const br=Math.sin(t*2.4); o.sx*=1+0.03*br; o.sy*=1-0.02*br;
    const fl=(t%3.2)/0.7; if(fl<1){ const p=Math.pow(Math.sin(fl*Math.PI),2); o.sx*=1+0.05*p; o.sy*=1-0.025*p; }
    // 🦶 bước đi nặng: nhún êm (sin²) + lắc nhẹ, mỗi bước chạm đất tung bụi
    const spd=Math.hypot(f.vx||0,f.vy||0); f._dgMv=(f._dgMv||0)+((spd>0.6?1:0)-(f._dgMv||0))*0.12;   // vào/ra trạng thái đi từ từ
    f._dgStep=(f._dgStep||0)+(0.11+spd*0.025)*f._dgMv; const ph=f._dgStep, mv=f._dgMv;
    o.oy-=Math.pow(Math.sin(ph),2)*f.size*0.06*mv; o.rot+=Math.sin(ph)*0.05*mv;
    const st=Math.floor(ph/Math.PI); if(st!==f._dgLastStep){ f._dgLastStep=st; if(mv>0.5) spawnParticles(f.x+(Math.random()-0.5)*f.size*0.6, f.y+f.size*0.85, '#d7c4a3', 2, false, false); }
    // 🖤 lấy đà cú đấm haki: ngả ra sau (êm) → tung tới (nhanh, ra êm) → hồi về (êm)
    if((f._dgAtk||0)>0){ const a=1-f._dgAtk/28;
      let lean, push, sq;
      if(a<0.3){ const k=_dgSS(a/0.3); lean=-0.18*k; push=0; sq=-0.5*k; }
      else if(a<0.5){ const k=_dgOut((a-0.3)/0.2); lean=-0.18+0.5*k; push=k; sq=-0.5+1.5*k; }
      else { const k=_dgSS((a-0.5)/0.5), r=1-k; lean=0.32*r; push=r; sq=r; }
      o.rot+=lean*fc; o.ox+=fc*f.size*0.16*push; o.sx*=1+0.1*Math.max(0,sq)-0.03*Math.max(0,-sq); o.sy*=1-0.08*Math.max(0,sq)+0.05*Math.max(0,-sq); }
  }
  // 💪 phồng to lúc biến hình: từ cỡ cũ (1/1.5) bơm lên 3 nhịp êm rồi nảy đàn hồi về đúng cỡ
  if((f._dgMorph||0)>0){ const p=1-f._dgMorph/DG_MORPH;
    const grow=_dgElastic(p/0.85), pump=Math.pow(Math.sin(Math.min(1,p/0.45)*Math.PI*3),2)*0.04*(1-_dgSS(p/0.45));
    const s=0.667+0.333*grow; o.sx*=s*(1+pump); o.sy*=s*(1-pump*0.6);
    if(p<0.45){ const w=0.025*_dgSS(p/0.3)*(1-_dgSS((p-0.3)/0.15)); o.rot+=Math.sin(t*38)*w; o.ox+=Math.sin(t*31)*f.size*w*1.2; } }   // run rẩy tụ lực — dao động mượt, không giật ngẫu nhiên
  // 🎈 xì hơi lúc hết buff: từ cỡ to (1.5) xẹp mềm về
  if((f._dgDeflate||0)>0){ const p=1-f._dgDeflate/DG_DEFLATE, s=1+0.5*(1-_dgElastic(p)), wob=0.06*Math.sin(p*Math.PI*4)*(1-p); o.sx*=s*(1+wob); o.sy*=s*(1-wob); }
  return o; }
// 🖤 hiệu ứng haki (anh dặn làm ĐƠN GIẢN, trọng tâm là 2 tay hoá đen): lúc thức tỉnh tối nền thoáng qua · chỗ trúng đấm: chớp trắng + 1 vòng đỏ mảnh + 2 tia sét haki CHÉO (kiểu manga)
// ⚡ SÉT HAKI (ảnh mẫu anh gửi 29/10): GÃY GÓC gắt, MẢNH + DÀI, thon nhọn 2 đầu · màu như anime: lõi ĐEN + viền ĐỎ + quầng đỏ nhẹ
//    _dgBolt vẽ 1 tia và trả các khớp gãy (để mọc tia nhỏ bám vào) · _dgBoltSet = 1 tia chính + 2–3 tia nhỏ mọc từ khớp
function _dgBoltShape(x0,y0,ang,len,wmax,seed,small){ const H=(n)=>{ const v=Math.sin(seed*91.7+n*12.9898)*43758.5453; return v-Math.floor(v); };
  const n=small?2:3, pts=[[x0,y0]]; let x=x0, y=y0;   // ít khúc, gãy dứt khoát (không xoăn)
  for(let i=0;i<n;i++){ const a=ang+(i%2?1:-1)*(small?0.12+0.2*H(i+2):0.18+0.22*H(i+2)), L=len/n*(0.75+0.5*H(i+9)); x+=Math.cos(a)*L; y+=Math.sin(a)*L; pts.push([x,y]); }
  const N=pts.length, Lf=[], Rt=[];
  for(let i=0;i<N;i++){ const p=pts[i], q=pts[Math.min(N-1,i+1)], o=pts[Math.max(0,i-1)], dx=q[0]-o[0], dy=q[1]-o[1], dl=Math.hypot(dx,dy)||1, u=i/(N-1);
    const w=wmax*Math.min(1,u*5)*Math.pow(1-u,0.85)*(0.7+0.6*H(i+20)); Lf.push([p[0]-dy/dl*w,p[1]+dx/dl*w]); Rt.push([p[0]+dy/dl*w,p[1]-dx/dl*w]); }
  const path=()=>{ ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]); Lf.forEach(p=>ctx.lineTo(p[0],p[1])); ctx.lineTo(pts[N-1][0],pts[N-1][1]); for(let i=N-1;i>=0;i--) ctx.lineTo(Rt[i][0],Rt[i][1]); ctx.closePath(); };
  return {pts,path,H}; }
function _dgBolt(x0,y0,ang,len,wmax,seed,small){ const B=_dgBoltShape(x0,y0,ang,len,wmax,seed,small);
  ctx.save(); ctx.lineJoin='round';
  ctx.strokeStyle='rgba(255,20,40,0.28)'; ctx.lineWidth=wmax*1.6+2.5; B.path(); ctx.stroke();   // quầng đỏ
  ctx.strokeStyle='#e8102c'; ctx.lineWidth=wmax*0.7+1.2; B.path(); ctx.stroke();                  // viền đỏ
  ctx.fillStyle='#07060a'; B.path(); ctx.fill(); ctx.restore();                                                                      // lõi đen
  return B; }
function _dgBoltSet(x0,y0,ang,len,wmax,seed){ if(window.VfxGL&&VfxGL.boltSet){ VfxGL.boltSet(ctx,x0,y0,ang,len,wmax,seed); return; }   // bản chung trong vfx-gl.js (dưới đây: dự phòng)
  const B=_dgBolt(x0,y0,ang,len,wmax,seed), P=B.pts;
  for(let i=1;i<P.length-1;i++){   // 2–3 tia nhỏ bám vào khớp gãy, toả chéo khỏi tia chính
    const sd=seed*3+i, ba=ang+(B.H(i+90)<0.5?1:-1)*(0.5+0.45*B.H(i+95)); _dgBolt(P[i][0],P[i][1],ba,len*(0.32+0.16*B.H(i+99)),wmax*0.45,sd,true);
    if(B.H(i+70)<0.6) _dgBolt(P[i][0],P[i][1],ang+(B.H(i+90)<0.5?-1:1)*(0.4+0.3*B.H(i+75)),len*(0.22+0.1*B.H(i+77)),wmax*0.35,sd+7,true); } }
function _dgHakiFxDraw(F){ const t=F.t;
  if(F.k==='hakion'){ const f=F.f; if(!f) return; const T=DG_HAKI_FREEZE, fade=t<T?1:Math.max(0,1-(t-T)/20);   // ⚠️ không để âm: globalAlpha âm bị bỏ qua → lớp tối thành ĐEN ĐẶC   // nền tối thoáng qua lúc trận đứng hình — trọng tâm là 2 tay hoá đen (nháy ở chỗ chọn ảnh)
    ctx.globalAlpha=0.3*fade*Math.min(1,t/8); ctx.fillStyle='#05030a'; ctx.fillRect(-W,-H,W*3,H*3); ctx.globalAlpha=1;
    const x=f.x, y=f.y, s=f.size, Ls=f._lastSprite, dw=Ls?Ls.dw:s*2, dh=Ls?Ls.dh:s*2.6, el=(performance.now()-(f._dgHakiOn||0))/1000;
    // ♨️ HƠI NƯỚC kiểu Luffy bật Gear 2: bùng ra khắp người (trắng hồng), bốc lên, nở to rồi tan — dày nhất lúc vừa bật
    for(let b=0;b<=Math.min(t,80);b+=2){ const age=t-b; if(age>46) continue; const k=age/46, dens=b<50?1:0.45;
      for(let q=0;q<3;q++){ const h1=((b*37+q*61)%97)/97, h2=((b*53+q*29)%89)/89, side=h1<0.5?-1:1;
        const x0=x+(h1-0.5)*dw*0.85, y0=y-dh*0.42+h2*dh*0.8, px=x0+side*dw*0.1*_dgOut(k)+Math.sin(b*1.7+age*0.12)*dw*0.025, py=y0-dh*0.32*_dgOut(k), rr=dw*(0.06+0.13*_dgOut(k));
        _dgPuff(px,py,rr,0.42*(1-k)*dens,k<0.35?'255,250,250':'255,226,230'); } }
    // 💬 chữ Comic Sans kiểu doge bật ra (cùng kiểu chữ lần biến hình 1, nội dung haki)
    if(!F.words) F.words=DG_HAKI_WORDS.slice().sort(()=>Math.random()-0.5).slice(0,5).map((w,q)=>({w, a:-Math.PI/2+(q-2)*0.62+(Math.random()-0.5)*0.3, c:DG_COLS[q%DG_COLS.length], r:(Math.random()-0.5)*0.4, d:6+q*5}));
    const L=F.T;
    for(const W2 of F.words){ const uu=t-W2.d; if(uu<=0) continue; const pop=_dgElastic(uu/22), d=s*(1.0+1.6*_dgOut(uu/26)), al=1-_dgSS((uu-(L-W2.d-24))/20); if(al<=0) continue;
      ctx.save(); ctx.globalAlpha=al; ctx.translate(x+Math.cos(W2.a)*d*1.2, y+Math.sin(W2.a)*d*0.8-uu*0.25); ctx.rotate(W2.r+Math.sin(uu*0.08)*0.05); ctx.scale(pop,pop);
      ctx.font=`bold ${Math.round(s*0.42)}px "Comic Sans MS","Comic Sans",cursive`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
      ctx.shadowColor='rgba(0,0,0,0.35)'; ctx.shadowBlur=6; ctx.lineWidth=2.4; ctx.strokeStyle='rgba(0,0,0,0.85)'; ctx.strokeText(W2.w,0,0); ctx.shadowBlur=0; ctx.fillStyle=W2.c; ctx.fillText(W2.w,0,0); ctx.restore(); }
    return; }
  // hpunch
  const u=t/F.T, x=F.x, y=F.y, s=F.s;
  if(t<5){ ctx.globalAlpha=1-t/5; _dgGlow(x,y,s*1.2,0.85,'255,255,255'); ctx.globalAlpha=1; }   // đơn giản: chớp trắng + 1 vòng đỏ mảnh
  { const R=s*(0.35+1.2*_dgOut(u)); ctx.globalAlpha=(1-u)*0.85; ctx.strokeStyle='#c4001f'; ctx.lineWidth=s*0.04*(1-u)+0.8; ctx.beginPath(); ctx.ellipse(x,y,R,R*0.75,0,0,Math.PI*2); ctx.stroke(); }
  if(t<12){ ctx.globalAlpha=1-t/12; const fr=Math.floor(t/4), sd=F.sd||(F.sd=Math.random()*99);
    // ⚡ 2 tia sét CHÍNH chéo như ảnh mẫu (từ chỗ trúng, ngược về phía người đấm — 1 chéo lên, 1 chéo xuống) + mỗi tia 2–3 tia nhỏ bám vào
    const bk=F.a+Math.PI, sg=Math.cos(bk)>=0?1:-1;
    _dgBoltSet(x,y,bk-sg*0.55,s*2.3,s*0.12,fr*5+sd); _dgBoltSet(x,y+s*0.1,bk+sg*1.15,s*1.9,s*0.1,fr*5+sd+2); }
  ctx.globalAlpha=1; }
// đếm lùi các timer hoạt ảnh (gọi trong update — đứng yên lúc đóng băng trận)
function _dogeTick(f){ for(const k of ['_dgMorph','_dgDeflate','_dgAtk']) if(f[k]>0) f[k]--; }
// 🔥 hào quang vàng dạng buff (vẽ SAU lưng thân)
function _dogeAura(f,s){
  const t=performance.now()/1000;
  if(f._dgHaki){   // ♨️ dạng haki: không hào quang vàng — hơi nước Gear 2 bốc nhẹ quanh người (sau lưng thân)
    for(let k=0;k<7;k++){ const ph=(t*0.55+k/7)%1, xo=(((k*0.618)%1)-0.5)*s*1.5+Math.sin(t*1.7+k)*s*0.08, yy=f.y+s*0.5-ph*s*2.1, r=s*(0.22+0.3*ph);
      _dgPuff(f.x+xo,yy,r,0.22*Math.sin(ph*Math.PI),'255,232,236'); }
    return; }

  ctx.save(); ctx.globalCompositeOperation='lighter';
  const g=ctx.createRadialGradient(f.x,f.y,s*0.5,f.x,f.y,s*1.45), pu=0.6+0.25*Math.sin(t*4.5);
  g.addColorStop(0,`rgba(255,215,64,${0.08*pu})`); g.addColorStop(0.65,`rgba(255,180,0,${0.3*pu})`); g.addColorStop(1,'rgba(255,140,0,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(f.x,f.y,s*1.45,0,Math.PI*2); ctx.fill();
  for(let k=0;k<8;k++){ const ph=(t*0.8+k*0.125)%1, xo=(((k*0.618)%1)-0.5)*s*1.3+Math.sin(t*2+k)*s*0.06;   // 🔥 luồng sáng mềm bốc lên từ dưới chân, tan dần
    const yy=f.y+s*0.6-ph*s*1.9, r=s*(0.32+0.18*Math.sin(k*1.7))*(1-ph*0.4), al=0.22*Math.sin(ph*Math.PI);
    ctx.save(); ctx.translate(f.x+xo,yy); ctx.scale(0.65,1.25); _dgGlow(0,0,r,al,'255,205,70'); ctx.restore(); }
  ctx.restore();
  if(Math.random()<0.25) particles.push({x:f.x+(Math.random()-0.5)*s*1.4, y:f.y+s*0.5, vx:(Math.random()-0.5)*0.4, vy:-(0.8+Math.random()*1.2), color:Math.random()<0.5?'#ffd740':'#fff3b0', gravity:-0.01, life:24+Math.random()*14, maxLife:38, size:1.2+Math.random()*1.6}); }
// ☁️ cụm bụi/khói mềm (gradient tròn, không viền)
function _dgPuff(x,y,r,a,c){ if(a<=0.01||r<=0.5) return; const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(${c},${a})`); g.addColorStop(0.6,`rgba(${c},${a*0.45})`); g.addColorStop(1,`rgba(${c},0)`); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }
// ✨ đốm sáng mềm
function _dgGlow(x,y,r,a,c){ _dgPuff(x,y,r,a,c||'255,225,140'); }
// 💫 vòng sóng mềm: nét mảnh + quầng sáng toả ra hai bên
function _dgRing(x,y,rx,ry,a,w,c){ if(a<=0.01) return; ctx.save(); ctx.globalCompositeOperation='lighter';
  for(const [lw,al] of [[w*3.6,0.14],[w*1.8,0.28],[w*0.7,0.5]]){ ctx.strokeStyle=`rgba(${c},${a*al})`; ctx.lineWidth=Math.max(0.6,lw); ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); ctx.stroke(); }
  ctx.restore(); }
function _dogeFxDraw(){
  for(let i=dogeFx.length-1;i>=0;i--){ const F=dogeFx[i]; F.t++;
    if(F.t>F.T || (F.f && F.f.dead && F.k==='morph')){ dogeFx.splice(i,1); continue; }
    ctx.save();
    if(F.k==='hakion' || F.k==='hpunch'){ _dgHakiFxDraw(F); ctx.restore(); continue; }
    if(F.k==='morph'){
      const f=F.f, x=f.x, y=f.y, s=f.size, t=F.t, B=20;   // B = khoảnh khắc bung
      if(t<B){   // ⚡ tụ lực: đốm sáng mềm xoáy vào + quầng vàng lớn dần
        const k=_dgSS(t/B); ctx.globalCompositeOperation='lighter';
        _dgGlow(x,y,s*(1.5+0.5*k),0.08+0.14*k,'255,200,90');   // quầng nền nhẹ — không làm trắng bệch thân
        for(let q=0;q<12;q++){ const a=q*0.524+t*0.09+k*1.5, d=s*(2.3-1.8*k)*(0.75+0.25*((q*0.37)%1)); _dgGlow(x+Math.cos(a)*d, y+Math.sin(a)*d*0.85, s*0.11*(0.7+0.5*k), 0.55, '255,200,90'); }
        _dgRing(x,y,s*(2.1-1.2*k),s*(2.1-1.2*k),0.2+0.3*k,1.2+1*k,'255,200,100');
      } else {
        const u=t-B, L=F.T-B;
        if(u===0){ const _hi=getLibVfxImg('Effect_SmallHit_1_516x46'), _bl=getLibVfxImg('blast');   // 💥 sprite VFX thật: bung nổ vàng + bụi tung quanh chân
          if(_hi) playVFX(_hi,x,y,0,s*5.2,null,{durFrames:30});
          if(_bl) playVFX(_bl,x,y+s*0.55,0,s*5.5,null,{durFrames:24});
          F.dust=Array.from({length:10},(_,q)=>[q/10*Math.PI*2+Math.random()*0.4, 0.7+Math.random()*0.5, 0.35+Math.random()*0.25]);
          F.words=DG_WORDS.slice().sort(()=>Math.random()-0.5).slice(0,5).map((w,q)=>({w, a:-Math.PI/2+(q-2)*0.62+(Math.random()-0.5)*0.3, c:DG_COLS[q%DG_COLS.length], r:(Math.random()-0.5)*0.4, d:q*2}));
          for(let q=0;q<14;q++) particles.push({x:x+(Math.random()-0.5)*s*1.4, y:y+(Math.random()-0.3)*s, vx:(Math.random()-0.5)*1.2, vy:-(0.6+Math.random()*1.6), color:Math.random()<0.5?'#ffe082':'#fff8e1', gravity:-0.01, life:40+Math.random()*20, maxLife:60, size:1.4+Math.random()*1.8}); }
        // ☁️ bụi tung ra sát đất (vẽ dưới cùng)
        for(const [a,sp,r] of (F.dust||[])){ const k=_dgOut(u/40), d=s*(0.6+1.8*k)*sp; _dgPuff(x+Math.cos(a)*d, y+s*0.6+Math.sin(a)*d*0.35-k*s*0.15, s*r*(0.6+1.1*k), 0.55*(1-_dgSS(u/50)), '225,210,185'); }
        ctx.globalCompositeOperation='lighter';
        const env=Math.sin(Math.PI*Math.min(1,u/48));   // bao biên êm: sáng lên rồi tắt dần
        // 🌟 chớp sáng mềm
        _dgGlow(x,y,s*(1.6+2.2*_dgOut(u/16)),0.9*Math.pow(1-Math.min(1,u/18),2),'255,248,220');
        // 🌟 tia sáng: dải tam giác gradient tắt dần ra mép, xoay chậm
        ctx.save(); ctx.translate(x,y); ctx.rotate(u*0.012);
        for(let q=0;q<10;q++){ const aa=q*Math.PI/5+((q*0.37)%1)*0.3, len=s*(2.6+1.4*((q*0.61)%1))*(0.6+0.4*_dgOut(u/20)), wd=0.07+0.04*((q*0.53)%1);
          const g=ctx.createLinearGradient(0,0,Math.cos(aa)*len,Math.sin(aa)*len); g.addColorStop(0,`rgba(255,230,140,${0.32*env})`); g.addColorStop(1,'rgba(255,200,80,0)');
          ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(aa-wd)*len,Math.sin(aa-wd)*len); ctx.lineTo(Math.cos(aa+wd)*len,Math.sin(aa+wd)*len); ctx.closePath(); ctx.fill(); }
        ctx.restore();
        // 🕯️ cột sáng: elip mờ kéo dọc (không còn khối chữ nhật cạnh cứng)
        ctx.save(); ctx.translate(x,y-s*2.2); ctx.scale(0.28,1); _dgGlow(0,0,s*3.4,0.5*env,'255,240,190'); ctx.restore();
        // 💫 2 vòng sóng mềm lan ra sát đất
        for(const [dl,c] of [[0,'255,225,130'],[8,'255,170,60']]){ const v=(u-dl)/30; if(v<=0||v>=1) continue; const R=s*(0.8+3.2*_dgOut(v));
          _dgRing(x,y+s*0.45,R,R*0.42,Math.pow(1-v,1.5),s*0.07*(1-v)+1,c); }
        // 🌕 vệt sáng hắt xuống nền (thay cho vết nứt)
        ctx.save(); ctx.translate(x,y+s*0.6); ctx.scale(1,0.38); _dgGlow(0,0,s*2.4,0.35*env,'255,200,90'); ctx.restore();
        ctx.globalCompositeOperation='source-over';
        // 🐕 chữ meme Doge: bật ra đàn hồi, trôi nhẹ lên, mờ dần êm
        if(F.words) for(const W2 of F.words){ const uu=u-W2.d; if(uu<=0) continue;
          const pop=_dgElastic(uu/22), d=s*(1.2+2.0*_dgOut(uu/26)), al=1-_dgSS((uu-(L-30))/26);
          if(al<=0) continue;
          ctx.save(); ctx.globalAlpha=al; ctx.translate(x+Math.cos(W2.a)*d*1.2, y+Math.sin(W2.a)*d*0.8-uu*0.25); ctx.rotate(W2.r+Math.sin(uu*0.08)*0.05); ctx.scale(pop,pop);
          ctx.font=`bold ${Math.round(s*0.42)}px "Comic Sans MS","Comic Sans",cursive`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
          ctx.shadowColor='rgba(0,0,0,0.35)'; ctx.shadowBlur=6; ctx.lineWidth=2.4; ctx.strokeStyle='rgba(0,0,0,0.85)'; ctx.strokeText(W2.w,0,0); ctx.shadowBlur=0; ctx.fillStyle=W2.c; ctx.fillText(W2.w,0,0); ctx.restore(); }
      }
    } else if(F.k==='poof'){
      const p=F.t/F.T, k=_dgOut(p);
      for(const [a,sp,r] of F.b){ const d=F.r*(0.3+0.9*k)*sp; _dgPuff(F.x+Math.cos(a)*d, F.y+Math.sin(a)*d*0.7-k*F.r*0.4, F.r*r*(0.5+0.8*k), 0.6*(1-_dgSS(p)), p<0.2?'255,224,130':'232,226,214'); }
    }
    ctx.restore(); } }
// ═══════════════════ 📮 SUS CAT — VFX QUÂN TRIỆU HỒI (vẽ tay bằng code, thay cho ảnh PNG đứng im) ═══════════════════
// Mỗi con Among Us được vẽ từ các khối: chân (bước luân phiên thật) → ba lô → thân (bóng đổ + ánh sáng) → kính.
// Crew: kính xanh. Imposter: kính ĐỎ + quầng đỏ âm ỉ + vũ khí riêng (dao / súng / đèn bom nhấp nháy).
// Imposter chui lên từ ỐNG THÔNG GIÓ (vent) và chui xuống lại khi xong việc; Crew xuất hiện kiểu "pop" rồi tan thành khói.
// ⚠️ Chỉ là PHẦN VẼ — logic/dame/thời gian của skill giữ nguyên 100%.
const SUS_LOOK={
  crew_red:  {c:'#e0302a', d:'#8a1712'},
  crew_blue: {c:'#2c5fe6', d:'#14308c'},
  crew_green:{c:'#22a548', d:'#0e5e25'},
  imp_melee: {c:'#9446c2', d:'#53216f', imp:1, w:'knife'},
  imp_black: {c:'#40404c', d:'#17171d', imp:1, w:'bomb'},
  imp_red:   {c:'#c8231e', d:'#6e0f0c', imp:1, w:'gun'},
  imp_tongue:{c:'#f57c00', d:'#8a3f00', imp:1},              // 👅 đòn giết bằng LƯỠI kinh điển của Among Us
  imp_sab:   {c:'#f6c90e', d:'#8c6d00', imp:1, w:'knife'},   // 💡 phá điện (Sabotage Lights) rồi đâm trong bóng tối
};
const SUS_TONGUE_R=140, SUS_TONGUE_DMG=140, SUS_SAB_DMG=120, SUS_SAB_T=180;
// 💡 SABOTAGE LIGHTS: cả sân tối om, chỉ còn vòng sáng nhỏ quanh kẻ địch (như tầm nhìn crewmate khi mất điện), địch chậm 25%,
//    mắt đỏ imposter vàng loé trong bóng tối · đâm xong / hết 3s → đèn bật lại
let susDark=null;
function _susSabStart(ss){ if(!ss) return; susDark={owner:ss, team:ss.team, t:0, endT:null}; }
function _susDarkDraw(){
  const D=susDark; if(!D) return; D.t++;
  if(!D.endT && (D.t>=SUS_SAB_T || !susSummons.includes(D.owner) || D.owner._done)) D.endT=D.t;
  const a=Math.min(1,D.t/12)*(D.endT?Math.max(0,1-(D.t-D.endT)/15):1);
  if(D.endT && a<=0){ susDark=null; return; }
  const vic=fighters.filter(f=>f.team!==D.team && !f.dead);
  if(!D.endT && battleFreezeTimer<=0) for(const f of vic) f._slowTimer=Math.max(f._slowTimer||0,2);   // chậm 25% suốt lúc tối
  const cv=_fxCoverRect(), tm=performance.now()/1000;
  ctx.save();
  ctx.fillStyle=`rgba(3,5,12,${0.86*a})`; ctx.beginPath(); ctx.rect(cv[0],cv[1],cv[2],cv[3]);
  for(const f of vic){ const r=f.size*2.1; ctx.moveTo(f.x+r,f.y); ctx.arc(f.x,f.y,r,0,Math.PI*2,true); }
  ctx.fill('evenodd');
  for(const f of vic){ const r=f.size*2.1, g=ctx.createRadialGradient(f.x,f.y,r*0.45,f.x,f.y,r); g.addColorStop(0,'rgba(3,5,12,0)'); g.addColorStop(1,`rgba(3,5,12,${0.86*a})`);
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(f.x,f.y,r,0,Math.PI*2); ctx.fill(); }
  const O=D.owner; if(O && susSummons.includes(O)){ const h=O.size*2.2; ctx.globalCompositeOperation='lighter';   // 👁️ mắt đỏ imposter trong bóng tối
    const ex=O.x+(O._face||1)*h*0.12, ey=O.y-h*0.25, g=ctx.createRadialGradient(ex,ey,0,ex,ey,h*0.35); g.addColorStop(0,`rgba(255,40,30,${0.9*a})`); g.addColorStop(1,'rgba(255,0,0,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(ex,ey,h*0.35,0,Math.PI*2); ctx.fill(); ctx.globalCompositeOperation='source-over'; }
  const fl=0.55+0.45*Math.sin(tm*10);   // 🚨 viền đỏ báo động + chữ cảnh báo
  const eg=ctx.createRadialGradient(cv[0]+cv[2]/2,cv[1]+cv[3]/2,Math.min(cv[2],cv[3])*0.35,cv[0]+cv[2]/2,cv[1]+cv[3]/2,Math.max(cv[2],cv[3])*0.7);
  eg.addColorStop(0,'rgba(255,0,0,0)'); eg.addColorStop(1,`rgba(220,0,0,${0.35*fl*a})`); ctx.fillStyle=eg; ctx.fillRect(cv[0],cv[1],cv[2],cv[3]);
  ctx.globalAlpha=a; _susTitle('⚠ LIGHTS SABOTAGED',W/2,H*0.08,Math.round(H*0.05),fl>0.5?'#ff5252':'#ffffff','#000','system-ui,Arial,sans-serif','rgba(255,0,0,0.8)');
  ctx.restore(); }
// 👅 vẽ đầu há răng + lưỡi phóng của imposter lưỡi
function _susDrawTongue(ss){
  if(!ss._tPh) return; const h=ss.size*2.2, u=h/100, face=ss._face||1, mx=ss.x+face*6*u, my=ss.y-36*u;
  const open=ss._tPh==='wind'?Math.min(1,ss._tT/12):1;
  ctx.save(); ctx.translate(mx,my);   // miệng há trên đỉnh đầu, viền răng trắng
  ctx.fillStyle='#3a0008'; ctx.beginPath(); ctx.ellipse(0,0,20*u*open+1,12*u*open+1,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#fffbe6'; for(let k=0;k<10;k++){ const a=k/10*Math.PI*2, rx=20*u*open, ry=12*u*open; const x0=Math.cos(a)*rx, y0=Math.sin(a)*ry; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x0*0.65+Math.cos(a+0.3)*2,y0*0.65+Math.sin(a+0.3)*2); ctx.lineTo(Math.cos(a+0.3)*rx,Math.sin(a+0.3)*ry); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  if((ss._tPh==='shoot'||ss._tPh==='ret') && ss._tLen>4){
    const a=ss._tA||0, L=ss._tLen, tx=mx+Math.cos(a)*L, ty=my+Math.sin(a)*L, nx=-Math.sin(a), ny=Math.cos(a), bend=Math.sin(L*0.04)*8*u;
    ctx.save(); ctx.lineCap='round';
    for(const [lw,c] of [[9*u+3,'#4a0010'],[7*u+1.5,'#e91e63'],[2.5*u,'#ff80ab']]){ ctx.strokeStyle=c; ctx.lineWidth=lw; ctx.beginPath(); ctx.moveTo(mx,my); ctx.quadraticCurveTo(mx+Math.cos(a)*L*0.5+nx*bend, my+Math.sin(a)*L*0.5+ny*bend, tx, ty); ctx.stroke(); }
    ctx.fillStyle='#fff3e0'; ctx.strokeStyle='#4a0010'; ctx.lineWidth=1.5;   // mũi nhọn như mũi giáo
    ctx.beginPath(); ctx.moveTo(tx+Math.cos(a)*12*u,ty+Math.sin(a)*12*u); ctx.lineTo(tx+nx*6*u,ty+ny*6*u); ctx.lineTo(tx-nx*6*u,ty-ny*6*u); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore(); }
}
let susFx=[];
function _susFx(o){ susFx.push(Object.assign({t:0},o)); }
// vẽ 1 con Among Us. (x,y)=tâm thân · h=chiều cao cả con · face=±1 · ph=nhịp bước · mv=đang đi (0..1)
// o: {aim (góc world, cho súng), recoil, knife (0..1 vung dao), blink (đèn bom), sx, sy}
function _susCrew(x,y,h,type,face,ph,mv,o){
  const L=SUS_LOOK[type]||SUS_LOOK.crew_red, u=h/100; o=o||{};
  const sw=Math.sin(ph)*mv, bob=-Math.abs(Math.sin(ph))*4*u*mv;
  ctx.save(); ctx.translate(x,y+bob); ctx.scale(face*(o.sx||1),(o.sy||1));
  ctx.rotate(Math.sin(ph)*0.06*mv);
  const OL=Math.max(1.2,4.2*u); ctx.lineJoin='round'; ctx.lineCap='round'; ctx.strokeStyle='#0d0d12'; ctx.lineWidth=OL;
  const RR=(x0,y0,w,hh,r)=>{ ctx.beginPath(); ctx.roundRect(x0,y0,w,hh,r); };
  // 🦵 2 chân bước luân phiên: chân sau tối màu hơn
  const leg=(lx,k,col)=>{ const lift=Math.max(0,k)*8*u, fw=k*7*u; RR(lx+fw-10*u, 6*u-lift*0.3, 20*u, 26*u-lift, [3*u,3*u,8*u,8*u]); ctx.fillStyle=col; ctx.fill(); ctx.stroke(); };
  leg(-12*u, -sw, L.d);
  // 🎒 ba lô
  RR(-41*u,-30*u,19*u,38*u,8*u); ctx.fillStyle=L.d; ctx.fill(); ctx.stroke();
  leg(12*u, sw, L.c);
  // 🫘 thân
  RR(-27*u,-50*u,54*u,66*u,[27*u,27*u,12*u,12*u]); ctx.fillStyle=L.c; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle=L.d; ctx.globalAlpha=0.85; ctx.beginPath(); ctx.ellipse(-20*u,16*u,30*u,24*u,0.3,0,Math.PI*2); ctx.fill();   // bóng lưng-dưới
  ctx.globalAlpha=0.28; ctx.fillStyle='#fff'; ctx.beginPath(); ctx.ellipse(-8*u,-38*u,9*u,6*u,-0.5,0,Math.PI*2); ctx.fill();   // bóng sáng đỉnh đầu
  ctx.restore();
  RR(-27*u,-50*u,54*u,66*u,[27*u,27*u,12*u,12*u]); ctx.stroke();
  // 🥽 kính
  const vg=ctx.createLinearGradient(0,-36*u,0,-12*u);
  if(L.imp){ vg.addColorStop(0,'#ffc2b8'); vg.addColorStop(0.45,'#e0443a'); vg.addColorStop(1,'#5c0b0b'); }
  else { vg.addColorStop(0,'#e4fbff'); vg.addColorStop(0.45,'#8fd3ea'); vg.addColorStop(1,'#3a7d9c'); }
  RR(-3*u,-36*u,37*u,21*u,10*u); ctx.fillStyle=vg; ctx.fill(); ctx.stroke();
  RR(14*u,-32.5*u,14*u,5.5*u,2.7*u); ctx.fillStyle='rgba(255,255,255,0.9)'; ctx.fill();
  if(L.imp){ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.35+0.25*Math.sin(performance.now()/160);
    RR(-3*u,-36*u,37*u,21*u,10*u); ctx.fillStyle='#ff3b30'; ctx.fill(); ctx.restore(); }
  // 🔪 dao
  if(L.w==='knife'){ const k=o.knife||0; ctx.save(); ctx.translate(24*u,2*u); ctx.rotate(-0.9+k*1.5);
    ctx.fillStyle='#4e342e'; RR(-3*u,-3*u,13*u,6*u,2*u); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#9e9e9e'; RR(9*u,-5*u,3*u,10*u,1*u); ctx.fill();
    const bg=ctx.createLinearGradient(12*u,-4*u,12*u,4*u); bg.addColorStop(0,'#ffffff'); bg.addColorStop(1,'#9aa3ad');
    ctx.fillStyle=bg; ctx.beginPath(); ctx.moveTo(12*u,-4*u); ctx.lineTo(40*u,-1*u); ctx.lineTo(12*u,4*u); ctx.closePath(); ctx.fill(); ctx.lineWidth=OL*0.6; ctx.stroke();
    ctx.restore(); }
  // 🚨 đèn bom trên đầu (imposter đen) — nhấp nháy nhanh dần khi lại gần mục tiêu
  if(L.w==='bomb'){ ctx.save(); const on=o.blink?1:0.25;
    RR(-8*u,-60*u,16*u,11*u,[8*u,8*u,2*u,2*u]); ctx.fillStyle=`rgba(255,${on>0.5?60:20},40,${0.6+0.4*on})`; ctx.fill(); ctx.stroke();
    if(on>0.5){ ctx.globalCompositeOperation='lighter'; const gg=ctx.createRadialGradient(0,-55*u,0,0,-55*u,30*u); gg.addColorStop(0,'rgba(255,80,60,0.8)'); gg.addColorStop(1,'rgba(255,0,0,0)'); ctx.fillStyle=gg; ctx.beginPath(); ctx.arc(0,-55*u,30*u,0,Math.PI*2); ctx.fill(); }
    ctx.restore(); }
  ctx.restore();
  // 🔫 súng (vẽ ở hệ world để ngắm đúng góc)
  if(L.w==='gun' && o.aim!=null){ const hx=x+face*20*u, hy=y+bob-2*u;
    ctx.save(); ctx.translate(hx,hy); ctx.rotate(o.aim); ctx.translate(-(o.recoil||0)*u,0); if(Math.cos(o.aim)<0) ctx.scale(1,-1);
    ctx.strokeStyle='#0d0d12'; ctx.lineWidth=OL*0.7; ctx.lineJoin='round';
    ctx.fillStyle='#2b2d33'; ctx.beginPath(); ctx.roundRect(2*u,9*u,9*u,-14*u,2*u); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#4a4e57'; ctx.beginPath(); ctx.roundRect(0,-6*u,32*u,10*u,2.5*u); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#8a909b'; ctx.fillRect(4*u,-5*u,22*u,2.5*u);
    ctx.restore(); }
}
// điểm đầu nòng súng (world) — cho chớp lửa + vệt đạn
function _susMuzzle(ss,aim){ const h=ss.size*2.2, u=h/100, face=Math.cos(aim)>=0?1:-1; return [ss.x+face*20*u+Math.cos(aim)*32*u, ss.y-2*u+Math.sin(aim)*32*u]; }
// gọi lúc vừa triệu hồi
function _susSpawnFx(ss){
  const L=SUS_LOOK[ss.type], h=ss.size*2.2;
  if(L && L.imp) _susFx({k:'vent', x:ss.x, y:ss.y+h*0.3, w:h*0.7, T:34});
  else _susFx({k:'pop', x:ss.x, y:ss.y, r:h*0.55, c:(L||SUS_LOOK.crew_red).c, T:18});
}
// gọi ngay trước khi summon bị xoá khỏi mảng
function _susDespawn(ss){
  if(!ss || ss._gone) return; ss._gone=true;
  const L=SUS_LOOK[ss.type]||SUS_LOOK.crew_red, h=ss.size*2.2;
  if(ss._ventPushed) return;                                  // đã chui xuống vent từ trước
  if(ss.type==='imp_black' && ss._done) return;               // đã nổ tung
  if(L.imp) _susFx({k:'vent', x:ss.x, y:ss.y+h*0.3, w:h*0.7, T:30, who:{type:ss.type, h, face:ss._face||1}});   // imposter chui xuống vent
  else _susFx({k:'poof', x:ss.x, y:ss.y, r:h*0.5, c:L.c, T:26, b:Array.from({length:8},()=>[Math.random()*Math.PI*2, 0.3+Math.random()*0.7, 0.5+Math.random()*0.6])});
}
// vẽ 1 summon (thay cho drawImage PNG cũ)
function _susDrawSummon(ss,tg){
  const L=SUS_LOOK[ss.type]; if(!L) return;
  const h=ss.size*2.2, u=h/100;
  ss._spT=(ss._spT||0)+1; const sp=ss._spT;
  const spd=Math.hypot(ss.vx||0,ss.vy||0), mv=Math.min(1,spd/1.5);
  ss._ph=(ss._ph||0)+0.12+0.1*spd;
  const face=tg ? (tg.x>=ss.x?1:-1) : ((ss.vx||0)>=0?1:-1); ss._face=face;
  // imposter đỏ bắn xong → đứng 8 frame rồi chui xuống vent (life còn 30 lúc bắn viên cuối)
  if(ss.type==='imp_red' && ss._fired && ss.life<=22){
    if(!ss._ventPushed){ ss._ventPushed=true; _susFx({k:'vent', x:ss.x, y:ss.y+h*0.3, w:h*0.7, T:30, who:{type:ss.type, h, face}}); }
    return; }
  let sc=1, dy=0;
  if(sp<16){ const k=sp/16; sc=k<0.7 ? 0.35+k/0.7*0.8 : 1.15-(k-0.7)/0.3*0.15; if(L.imp) dy=-Math.sin(Math.PI*k)*h*0.4; }   // bật ra khỏi vent / pop
  const a=Math.min(1,ss.life/12);
  ctx.save(); ctx.globalAlpha=a;
  // bóng đổ
  ctx.fillStyle='rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(ss.x,ss.y+h*0.31,h*0.28*sc,h*0.07*sc,0,0,Math.PI*2); ctx.fill();
  // quầng đỏ âm ỉ của imposter
  if(L.imp){ ctx.save(); ctx.globalCompositeOperation='lighter'; const R=h*0.75, g=ctx.createRadialGradient(ss.x,ss.y,h*0.15,ss.x,ss.y,R);
    g.addColorStop(0,`rgba(255,40,30,${0.16+0.08*Math.sin(performance.now()/200+ss.x)})`); g.addColorStop(1,'rgba(255,0,0,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(ss.x,ss.y,R,0,Math.PI*2); ctx.fill(); ctx.restore(); }
  const o={};
  if(ss.type==='imp_red' && tg){ o.aim=Math.atan2(tg.y-ss.y,tg.x-ss.x); o.recoil=ss._recoil||0; ss._recoil=Math.max(0,(ss._recoil||0)-1.2);
    if(ss._inRange && !ss._fired){   // 🎯 tia ngắm laser trong lúc khựng lại ngắm
      const [mx,my]=_susMuzzle(ss,o.aim), k=Math.min(1,(ss._waitTimer||0)/20), fl=ss._waitDone?1:(0.55+0.45*Math.sin(performance.now()/40));
      ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=`rgba(255,40,40,${0.55*k*fl})`; ctx.lineWidth=1.6; ctx.setLineDash([6,4]); ctx.lineDashOffset=-performance.now()/30;
      ctx.beginPath(); ctx.moveTo(mx,my); ctx.lineTo(mx+(tg.x-mx)*k,my+(tg.y-my)*k); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle=`rgba(255,60,60,${0.8*k*fl})`; ctx.lineWidth=1.4; const cr=tg.size*0.55*(1.4-0.4*k);   // vòng tâm ngắm trên mục tiêu
      ctx.beginPath(); ctx.arc(tg.x,tg.y,cr,0,Math.PI*2); ctx.stroke();
      for(let q=0;q<4;q++){ const aa=q*Math.PI/2; ctx.beginPath(); ctx.moveTo(tg.x+Math.cos(aa)*cr*0.6,tg.y+Math.sin(aa)*cr*0.6); ctx.lineTo(tg.x+Math.cos(aa)*cr*1.3,tg.y+Math.sin(aa)*cr*1.3); ctx.stroke(); }
      ctx.restore(); } }
  if(ss.type==='imp_melee' && tg){ const d=Math.hypot(tg.x-ss.x,tg.y-ss.y); o.knife=Math.max(0,Math.min(1,1-(d-(ss.size+tg.size))/70)); }
  if(ss.type==='imp_black' && tg){ const d=Math.hypot(tg.x-ss.x,tg.y-ss.y), per=Math.max(4,Math.min(30,d/10)); o.blink=Math.floor(sp/per)%2===0;
    if(o.blink && Math.random()<0.4) spawnParticles(ss.x,ss.y-h*0.55,'#ffab40',1,true,false); }
  if(ss.type==='imp_tongue' && ss._tPh==='wind') o.sy=1+0.06*Math.sin(ss._tT*1.2);   // run rẩy lấy đà
  _susCrew(ss.x, ss.y+dy, h*sc, ss.type, face, ss._ph, mv, o);
  if(ss.type==='imp_tongue') _susDrawTongue(ss);
  ctx.restore();
}
// 💥 hiệu ứng phụ: vent, pop, khói, chớp nòng, vệt đạn, nhát dao, vụ nổ, cú đấm crew
function _susFxDraw(layer){
  for(let i=susFx.length-1;i>=0;i--){ const f=susFx[i];
    const under=(f.k==='vent'||f.k==='poofU');
    if((layer==='under')!==under) continue;
    f.t++; if(f.t>f.T){ susFx.splice(i,1); continue; }
    const t=f.t, p=t/f.T;
    ctx.save();
    if(f.k==='vent'){
      const w=f.w, hh=w*0.42, open=Math.min(1,t/5)*Math.min(1,(f.T-t)/6);
      if(t===2) spawnParticles(f.x,f.y,'#9e9e9e',6,false,false);
      // lỗ + viền kim loại
      ctx.fillStyle='#0c0d10'; ctx.strokeStyle='#5d6470'; ctx.lineWidth=Math.max(1.5,w*0.06);
      ctx.beginPath(); ctx.roundRect(f.x-w/2,f.y-hh/2,w,hh,hh*0.25); ctx.fill(); ctx.stroke();
      // con imposter chui xuống (clip phía trên miệng vent)
      if(f.who && t>=3){ const k=Math.min(1,(t-3)/16), H2=f.who.h;
        ctx.save(); ctx.beginPath(); ctx.rect(f.x-H2,f.y-H2*2,H2*2,H2*2); ctx.clip();
        _susCrew(f.x, f.y-H2*0.3+k*H2*1.0, H2, f.who.type, f.who.face, 0, 0, {});
        ctx.restore(); }
      // nắp vent: đóng = nằm đè lên lỗ · mở = dựng đứng phía trên mép sau
      const lh=hh*(1-open)+hh*0.55*open, ly=f.y-hh/2-hh*0.55*open;
      const lg=ctx.createLinearGradient(0,ly,0,ly+lh); lg.addColorStop(0,'#aeb4bf'); lg.addColorStop(1,'#6e7581');
      ctx.fillStyle=lg; ctx.strokeStyle='#30343b'; ctx.lineWidth=Math.max(1.2,w*0.045);
      if(open<0.98){ ctx.beginPath(); ctx.roundRect(f.x-w/2,ly,w,Math.max(2,lh),hh*0.2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle='rgba(30,33,40,0.85)'; ctx.lineWidth=Math.max(1,w*0.03);
        for(let s=1;s<5;s++){ const yy=ly+lh*s/5; ctx.beginPath(); ctx.moveTo(f.x-w*0.4,yy); ctx.lineTo(f.x+w*0.4,yy); ctx.stroke(); } }
    } else if(f.k==='pop'){
      const e=1-Math.pow(1-p,3);
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=Math.max(0,1-p*1.6); ctx.fillStyle='#ffffff'; ctx.beginPath(); ctx.arc(f.x,f.y,f.r*0.6*e,0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=1-p; ctx.strokeStyle=f.c; ctx.lineWidth=4*(1-p)+1; ctx.beginPath(); ctx.arc(f.x,f.y,f.r*(0.4+e*0.9),0,Math.PI*2); ctx.stroke();
      ctx.fillStyle='#fff'; for(let s=0;s<6;s++){ const a=s*1.047+0.3, d=f.r*(0.5+e*0.9); _arStar(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,3*(1-p)+1,'rgba(255,255,255,0.95)'); }
    } else if(f.k==='poof'){
      for(const [a,s,r] of f.b){ const d=f.r*(0.2+p*0.9)*s, rr=f.r*r*(0.4+p*0.7);
        ctx.globalAlpha=(1-p)*0.85; ctx.fillStyle=p<0.25?f.c:'#cfd3da'; ctx.beginPath(); ctx.arc(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d-p*f.r*0.5,rr,0,Math.PI*2); ctx.fill(); }
    } else if(f.k==='muzzle'){
      ctx.globalCompositeOperation='lighter'; ctx.translate(f.x,f.y); ctx.rotate(f.a);
      const s=f.s*(1-p*0.5); ctx.globalAlpha=1-p;
      const g=ctx.createRadialGradient(0,0,0,0,0,s*1.6); g.addColorStop(0,'rgba(255,250,210,1)'); g.addColorStop(0.4,'rgba(255,170,40,0.8)'); g.addColorStop(1,'rgba(255,60,0,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,s*1.6,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#fff6c8'; ctx.beginPath(); ctx.moveTo(0,-s*0.35); ctx.lineTo(s*2.4,0); ctx.lineTo(0,s*0.35); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(s*0.2,0); ctx.lineTo(s*1.1,-s*0.9); ctx.lineTo(s*0.6,0); ctx.lineTo(s*1.1,s*0.9); ctx.closePath(); ctx.fill();
    } else if(f.k==='tracer'){
      const P=f.p; if(!projectiles.includes(P)){ f.t=f.T+1; ctx.restore(); continue; }
      ctx.globalCompositeOperation='lighter'; const L=4.5, x0=P.x-P.vx*L, y0=P.y-P.vy*L;
      const g=ctx.createLinearGradient(x0,y0,P.x,P.y); g.addColorStop(0,'rgba(255,40,30,0)'); g.addColorStop(1,'rgba(255,90,60,0.95)');
      ctx.strokeStyle=g; ctx.lineCap='round'; ctx.lineWidth=7; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(P.x,P.y); ctx.stroke();
      ctx.strokeStyle='rgba(255,240,220,0.95)'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(P.x-P.vx*1.6,P.y-P.vy*1.6); ctx.lineTo(P.x,P.y); ctx.stroke();
    } else if(f.k==='slash'){
      // 🔪 nhát dao Among Us: 2 vệt chém hình lưỡi liềm quét qua + máu bắn + vòng đỏ loé
      ctx.translate(f.x,f.y);
      const sw=Math.min(1,t/6);
      for(const [off,rot,sc] of [[0,0,1],[1,Math.PI*0.55,0.8]]){ const q=Math.max(0,Math.min(1,(t-off*3)/6)); if(q<=0) continue;
        const fade=t<10?1:Math.max(0,1-(t-10)/(f.T-10));
        ctx.save(); ctx.rotate(f.a+rot-0.8); const R=f.s*sc;
        const a0=-1.25, a1=a0+2.5*q;
        ctx.globalAlpha=fade; ctx.globalCompositeOperation='lighter';
        ctx.strokeStyle='rgba(255,40,40,0.75)'; ctx.lineWidth=R*0.16; ctx.lineCap='round'; ctx.beginPath(); ctx.arc(0,0,R,a0,a1); ctx.stroke();
        ctx.strokeStyle='rgba(255,235,235,0.98)'; ctx.lineWidth=R*0.055; ctx.beginPath(); ctx.arc(0,0,R,a0+0.1,a1); ctx.stroke();
        ctx.restore(); }
      if(t<8){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=1-t/8; ctx.strokeStyle='#ff2a2a'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(0,0,f.s*(0.5+t/8*0.9),0,Math.PI*2); ctx.stroke(); }
      ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1;
      for(const d of f.b){ d[0]+=d[2]; d[1]+=d[3]; d[3]+=0.35; d[2]*=0.97;
        if(t<f.T-4){ ctx.fillStyle=d[5]; ctx.beginPath(); ctx.ellipse(d[0],d[1],d[4]*1.3,d[4]*0.9,Math.atan2(d[3],d[2]),0,Math.PI*2); ctx.fill(); } }
    } else if(f.k==='boom'){
      // 💥 imposter đen tự nổ: chớp trắng → cầu lửa nhiều lớp → vòng sóng xung kích → tia lửa → khói đen bốc lên
      const R=f.R, e=1-Math.pow(1-Math.min(1,t/14),3);
      if(t<5){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=1-t/5; ctx.fillStyle='#fffbe6'; ctx.beginPath(); ctx.arc(f.x,f.y,R*(0.6+t*0.15),0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1; }
      ctx.globalCompositeOperation='source-over';
      for(const s of f.sm){ const st=Math.max(0,t-8), k=st/(f.T-8); if(st<=0) continue;   // khói (dưới lửa)
        ctx.globalAlpha=Math.max(0,0.75*(1-k)); ctx.fillStyle=s[3]; ctx.beginPath(); ctx.arc(f.x+Math.cos(s[0])*R*s[1]*(0.5+k*0.8), f.y+Math.sin(s[0])*R*s[1]*(0.5+k*0.8)-k*R*0.9, R*s[2]*(0.5+k*0.9),0,Math.PI*2); ctx.fill(); }
      ctx.globalAlpha=1;
      const fk=Math.max(0,1-Math.max(0,t-10)/(f.T*0.55));
      if(fk>0){ ctx.globalCompositeOperation='lighter';
        for(const b of f.fb){ const rr=R*b[2]*(0.35+e*0.75), bx=f.x+Math.cos(b[0])*R*b[1]*e, by=f.y+Math.sin(b[0])*R*b[1]*e-Math.max(0,t-8)*0.6;
          const g=ctx.createRadialGradient(bx,by,0,bx,by,rr); g.addColorStop(0,`rgba(255,250,200,${fk})`); g.addColorStop(0.35,`rgba(255,190,50,${0.95*fk})`); g.addColorStop(0.7,`rgba(240,80,20,${0.7*fk})`); g.addColorStop(1,'rgba(120,20,0,0)');
          ctx.fillStyle=g; ctx.beginPath(); ctx.arc(bx,by,rr,0,Math.PI*2); ctx.fill(); } }
      if(t<22){ const k=t/22; ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=1-k; ctx.strokeStyle='rgba(255,220,150,0.9)'; ctx.lineWidth=R*0.12*(1-k)+1;
        ctx.beginPath(); ctx.ellipse(f.x,f.y,R*(0.3+k*1.5),R*(0.3+k*1.5)*0.82,0,0,Math.PI*2); ctx.stroke(); }
      if(t<18){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=1-t/18; ctx.strokeStyle='#ffd27a'; ctx.lineCap='round'; ctx.lineWidth=2;
        for(const s of f.sp){ const d0=R*(0.2+t/18*s[1]*1.3), d1=d0+R*0.25; ctx.beginPath(); ctx.moveTo(f.x+Math.cos(s[0])*d0,f.y+Math.sin(s[0])*d0); ctx.lineTo(f.x+Math.cos(s[0])*d1,f.y+Math.sin(s[0])*d1); ctx.stroke(); } }
    } else if(f.k==='pow'){
      // 👊 crew đấm trúng: sao truyện tranh vàng-trắng + viền đen
      const e=Math.min(1,t/4), s=f.s*(0.6+0.5*e)*(t>8?1-(t-8)/(f.T-8)*0.4:1); ctx.globalAlpha=t>8?Math.max(0,1-(t-8)/(f.T-8)):1;
      ctx.translate(f.x,f.y); ctx.rotate(f.a);
      ctx.beginPath(); for(let q=0;q<20;q++){ const rr=q%2?s*0.5:s*(0.95+0.1*((q*7)%3)); const aa=q/20*Math.PI*2; q?ctx.lineTo(Math.cos(aa)*rr,Math.sin(aa)*rr):ctx.moveTo(Math.cos(aa)*rr,Math.sin(aa)*rr); }
      ctx.closePath(); ctx.fillStyle='#ffe14d'; ctx.fill(); ctx.lineWidth=2.5; ctx.strokeStyle='#1a1a1a'; ctx.stroke();
      ctx.beginPath(); for(let q=0;q<16;q++){ const rr=q%2?s*0.25:s*0.5; const aa=q/16*Math.PI*2+0.2; q?ctx.lineTo(Math.cos(aa)*rr,Math.sin(aa)*rr):ctx.moveTo(Math.cos(aa)*rr,Math.sin(aa)*rr); }
      ctx.closePath(); ctx.fillStyle='#ffffff'; ctx.fill();
    }
    ctx.restore(); } }
function _susSlashFx(x,y,a,s){
  _susFx({k:'slash', x, y, a, s, T:26, b:Array.from({length:16},()=>{ const aa=a+(Math.random()-0.5)*1.8, sp=2+Math.random()*5.5; return [x,y,Math.cos(aa)*sp,Math.sin(aa)*sp-2.5,1.4+Math.random()*2.6,Math.random()<0.5?'#c40d0d':'#8a0505']; })}); }
function _susBoomFx(x,y,R){
  _susFx({k:'boom', x, y, R, T:58,
    fb:Array.from({length:11},(_,i)=>[i/11*Math.PI*2+Math.random()*0.5, i===0?0:0.25+Math.random()*0.45, 0.45+Math.random()*0.35]),
    sm:Array.from({length:10},()=>[Math.random()*Math.PI*2, 0.3+Math.random()*0.6, 0.25+Math.random()*0.25, Math.random()<0.5?'#2b2b30':'#4a4a52']),
    sp:Array.from({length:16},()=>[Math.random()*Math.PI*2, 0.6+Math.random()*0.8])}); }
// ═══════════════════ 📮 SUS CAT — EMERGENCY MEETING + BỎ PHIẾU 50/50 ═══════════════════
// Địch tụt xuống ≤200 máu → cắt ngang trận bằng 1 chuỗi hoạt cảnh GÓI GỌN TRONG SÀN (vẽ ở world space rồi clip
// đúng khung sàn, y hệt con mắt địa ngục của Evil Larry — không tràn ra ngoài sàn):
//   1) EMERGENCY MEETING 2s  →  2) vòng quay 50/50 "<địch> có phải IMPOSTER?" 2.5s
//   3a) TRÚNG → cảnh ngoài vũ trụ 2.5s: địch bị đáp bay lơ lửng + chữ gõ từng ký tự → chết luôn
//   3b) TRẬT → đóng lại NGAY, không chữ nghĩa gì, trận đấu đánh tiếp bình thường
// ⚠️ Timer tick Ở TẦNG loop() (updateShake) CHỨ KHÔNG trong update() của Fighter — cùng lý do với _flowerSeqTick():
// cả chuỗi tự đóng băng trận bằng battleFreezeTimer nên timer đặt trong update() sẽ không bao giờ chạy tiếp được.
const SUS_VOTE_HP=200;   // ngưỡng máu địch để triệu tập cuộc họp
const SUS_MEET_T=120;    // 2s banner EMERGENCY MEETING
const SUS_SPIN_T=150;    // 2.5s vòng quay 50/50
const SUS_EJECT_T=150;   // 2.5s cảnh ngoài vũ trụ (chữ gõ xong gọn trong khoảng này)
let susVoteT=0, susVotePhase=null, susVoteCat=null, susVoteTarget=null;
let susVoteResult=false, susVoteRot=0, susVoteStars=[], susVoteSlashes=[], susVoteTypedN=0;
// 🎰 dùng CHUNG tiếng vòng quay của Commenter Battle (fan_roulette, dài 3.72s — đoạn 3.5s→3.7s là tiếng kim chốt
// lại). Vòng của Sus Cat chỉ 2.5s (SUS_SPIN_T) nên phải đẩy tốc độ phát lên 3500/2500 = 1.4 thì tiếng kim mới
// rơi ĐÚNG khoảnh khắc bánh xe đứng hẳn — y hệt cách FAN_SPIN_RATE căn cho vòng quay 3s bên kia.
let _susSpinSfx=null;
function _susPlaySpinSfx(){
  _susStopSpinSfx();
  _susSpinSfx = AUDIO_SAMPLES['fan_roulette']?.cloneNode() || null;
  if(_susSpinSfx){ _susSpinSfx.volume=0.9; _susSpinSfx.playbackRate=3500/(SUS_SPIN_T/60*1000); _mixRoute(_susSpinSfx); _susSpinSfx.play().catch(()=>{}); }
}
function _susStopSpinSfx(){
  if(_susSpinSfx){ try{ _susSpinSfx.pause(); _susSpinSfx.currentTime=0; }catch(e){} _susSpinSfx=null; }
}
function _susVoteStart(sc, tg){
  if(susVoteT>0 || !sc || sc.dead || !tg || tg.dead) return;
  sc._susVoteUsed=true;
  susVoteCat=sc; susVoteTarget=tg;
  susVotePhase='meeting'; susVoteT=SUS_MEET_T;
  susVoteResult=Math.random()<0.5;   // 50/50 chốt NGAY từ đầu, vòng quay chỉ diễn lại đúng kết quả này
  susVoteRot=0; susVoteTypedN=0;
  // hình dạng vệt sơn đỏ + nền sao: bốc random ĐÚNG 1 LẦN rồi giữ nguyên, không đổi mỗi frame
  // nét cọ: chạy NGANG hết bề ngang sàn, hơi chếch + cong nhẹ, mảnh và thon nhọn 2 đầu (xem _susDrawMeeting)
  // ít nét nhưng DÀY DẶN và CÙNG MỘT HƯỚNG chếch (quẹt dứt khoát), thay vì nhiều nét mảnh đan chéo loạn như vết xước
  susVoteSlashes=Array.from({length:9},(_,i)=>({
    y:(i+0.5)/9*1.24-0.12+(Math.random()-0.5)*0.045, // vị trí dọc, phủ tràn cả ngoài mép trên/dưới
    w:0.026+Math.random()*0.085,                     // bề dày tối đa (theo H) — dày mỏng xen kẽ
    sk:0.12+Math.random()*0.16,                      // đều chếch xuống phải, chỉ lệch nhẹ giữa các nét
    bow:(Math.random()-0.5)*0.05,                    // cong rất nhẹ
    dark:Math.random()<0.42 }));
  susVoteStars=Array.from({length:150},()=>({ x:Math.random(), y:Math.random(), r:0.9+Math.random()*2.6, ph:Math.random()*Math.PI*2 }));
  playSample('sus_meeting',0.95);
  addShake(10,16);
}
function _susVoteEnd(){
  susVoteT=0; susVotePhase=null; susVoteCat=null; susVoteTarget=null; susVoteTypedN=0;
}
function _susVoteName(){ const t=susVoteTarget; return t ? _nameParts(t.name||'').main.toUpperCase() : ''; }
// 😏 CÚ TWIST: con bị vote văng ra ngoài vũ trụ LẠI KHÔNG phải imposter, và bảng kết quả phũ thẳng mặt:
// "ALL IMPOSTERS REMAIN" — vote trượt sạch, thằng còn đứng lại trên sàn (chính SUS CAT) mới là imposter thật.
function _susVoteLines(){ return [_susVoteName()+' WAS NOT THE IMPOSTER.', 'ALL IMPOSTERS REMAIN.']; }
function _susVoteTick(){
  if(susVoteT<=0) return;
  // chủ nhân/mục tiêu biến mất giữa chừng (bị đòn khác kết liễu, thoát trận...) → huỷ chuỗi, trả trận về bình thường
  if(!susVoteCat || susVoteCat.dead || !susVoteTarget || susVoteTarget.dead){ _susVoteEnd(); return; }
  battleFreezeTimer=Math.max(battleFreezeTimer,2);   // giữ đóng băng suốt chuỗi, khỏi phải tính trước tổng thời lượng
  susVoteT--;
  if(susVotePhase==='spin'){
    // quay CHẬM DẦN rồi dừng ĐÚNG ô đã chốt: tính thẳng từ tiến độ (ease-out cubic) thay vì mô phỏng ma sát —
    // mô phỏng thì không cách nào đảm bảo dừng đúng ô, dễ ra hình ảnh lệch hẳn với kết quả thật.
    const _p=1-(susVoteT/SUS_SPIN_T), _ease=1-Math.pow(1-_p,3);
    susVoteRot=(susVoteResult?-Math.PI:0)+(1-_ease)*Math.PI*2*5;
  }
  if(susVotePhase==='eject'){
    // gõ chữ đều tay, xong hẳn ở ~72% thời lượng cảnh để còn kịp đọc trước khi tắt
    const _all=_susVoteLines().join('\n').length;
    susVoteTypedN=Math.floor(((SUS_EJECT_T-susVoteT)/(SUS_EJECT_T*0.72))*_all);
  }
  if(susVoteT>0) return;
  if(susVotePhase==='meeting'){ susVotePhase='spin'; susVoteT=SUS_SPIN_T; _susPlaySpinSfx(); }
  else if(susVotePhase==='spin'){
    if(susVoteResult){
      susVotePhase='eject'; susVoteT=SUS_EJECT_T; susVoteTypedN=0;
      playSample('sus_typing',0.7,2.1,1.3);   // đẩy nhanh 1.3x cho khớp nhịp gõ chữ, tự cắt đúng lúc gõ xong
    } else {
      _susVoteEnd();   // quay vào ô KHÔNG → tắt hẳn, vào đánh tiếp ngay, không hiện thêm chữ nghĩa gì
    }
  }
  else if(susVotePhase==='eject'){
    const _tg=susVoteTarget, _sc=susVoteCat;
    _susVoteEnd();
    _susEject(_tg,_sc);   // bị đáp ra ngoài vũ trụ = thua thẳng, xuyên mọi skill bất tử/cứu mạng
  }
  else _susVoteEnd();
}
// ── mấy hàm vẽ dùng chung cho cả 4 cảnh ──
function _susText(txt,x,y,px,fill,stroke,fam){
  ctx.font='bold '+px+'px '+(fam||'Impact,"Arial Black",sans-serif');
  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
  if(stroke){ ctx.lineWidth=Math.max(2,px*0.17); ctx.strokeStyle=stroke; ctx.strokeText(txt,x,y); }
  ctx.fillStyle=fill; ctx.fillText(txt,x,y);
}
function _susFitPx(txt,maxW,base,fam){
  let s=base;
  for(;s>6;s--){ ctx.font='bold '+s+'px '+(fam||'Impact,"Arial Black",sans-serif'); if(ctx.measureText(txt).width<=maxW) break; }
  return s;
}
// vẽ 1 meme (ảnh đại diện đã upload, thiếu thì rơi về emoji) tại toạ độ/cỡ/góc bất kỳ
function _susMemeSprite(f,x,y,size,rot,alpha){
  if(!f) return;
  const img=avatarImgs[f.slotIdx];
  ctx.save();
  ctx.globalAlpha=(alpha==null?1:alpha);
  ctx.translate(x,y); if(rot) ctx.rotate(rot);
  if(img && img.complete && img.naturalWidth>0){
    const cr=img._crop;
    const sx=cr?cr.sx:0, sy=cr?cr.sy:0, sw=cr?cr.sw:img.naturalWidth, sh=cr?cr.sh:img.naturalHeight;
    const asp=sw/sh, dw=asp>=1?size:size*asp, dh=asp>=1?size/asp:size;
    ctx.drawImage(img,sx,sy,sw,sh,-dw/2,-dh/2,dw,dh);
  } else {
    ctx.font=Math.round(size*0.86)+'px serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(f.emoji||'❓',0,0);
  }
  ctx.restore();
}
// ── 🌌 nền vũ trụ dùng chung cho vòng quay + cảnh đá ra ngoài: tinh vân + sao 3 lớp (scroll>0 = sao trôi ngang thành vệt) ──
function _susSpace(alpha, scroll){
  ctx.save(); ctx.globalAlpha=alpha;
  const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#05040f'); g.addColorStop(1,'#0b0820'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation='lighter';
  for(const [nx,ny,nr,c] of [[0.22,0.3,0.55,'90,40,160'],[0.82,0.72,0.5,'20,90,150'],[0.6,0.15,0.35,'150,30,90']]){
    const ng=ctx.createRadialGradient(nx*W,ny*H,0,nx*W,ny*H,nr*W); ng.addColorStop(0,`rgba(${c},0.32)`); ng.addColorStop(1,`rgba(${c},0)`); ctx.fillStyle=ng; ctx.fillRect(0,0,W,H); }
  const now=performance.now()/1000;
  for(const s of susVoteStars){
    const sp=0.03+s.r*0.06, x=(((s.x-(scroll||0)*sp)%1)+1)%1*W, y=s.y*H, tw=0.45+0.55*Math.abs(Math.sin(now*1.4+s.ph));
    ctx.globalAlpha=alpha*tw;
    if(scroll>0){ const len=sp*W*0.09*(s.r/2); const sg=ctx.createLinearGradient(x,y,x+len,y); sg.addColorStop(0,'rgba(255,255,255,0.95)'); sg.addColorStop(1,'rgba(255,255,255,0)');
      ctx.strokeStyle=sg; ctx.lineWidth=Math.max(0.8,s.r*0.7); ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+len,y); ctx.stroke(); }
    else { ctx.fillStyle=s.r>2.6?'#ffe9c4':'#ffffff'; ctx.beginPath(); ctx.arc(x,y,s.r*0.75,0,Math.PI*2); ctx.fill();
      if(s.r>2.8){ _arStar(x,y,s.r*2.2*tw,'rgba(255,255,255,0.8)'); } }
  }
  ctx.restore(); }
// chữ có viền + bóng đổ
function _susTitle(txt,x,y,px,fill,stroke,fam,glow){
  ctx.save(); if(glow){ ctx.shadowColor=glow; ctx.shadowBlur=px*0.5; }
  _susText(txt,x,y,px,fill,stroke,fam); ctx.restore(); }
function _susDrawMeeting(){
  const p=1-(susVoteT/SUS_MEET_T), now=performance.now()/1000;
  const cx=W/2, cy=H*0.40, diag=Math.hypot(W,H);
  const inK=Math.min(1,p/0.12), inE=1-Math.pow(1-inK,3);
  ctx.save();
  ctx.beginPath(); ctx.arc(cx,cy,diag*inE+1,0,Math.PI*2); ctx.clip();   // mở ra thành vòng tròn từ chỗ nút họp
  // 🔴 nền đỏ báo động + tia nắng xoay
  const g=ctx.createRadialGradient(cx,cy,0,cx,cy,diag*0.62); g.addColorStop(0,'#ff6a45'); g.addColorStop(0.32,'#d8261c'); g.addColorStop(1,'#3d0404');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  ctx.save(); ctx.translate(cx,cy); ctx.rotate(now*0.4); ctx.fillStyle='rgba(255,220,180,0.12)';
  for(let k=0;k<16;k++){ const a=k*Math.PI*2/16; ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,diag,a,a+Math.PI/16); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  // vệt tốc độ trắng chạy ngang
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let k=0;k<14;k++){ const yy=((k*0.137+0.05)%1)*H, len=W*(0.12+((k*0.31)%1)*0.25), x=((now*(1.2+(k%4)*0.5)+k*0.27)%1.4-0.2)*W*1.2;
    ctx.globalAlpha=0.18+0.12*((k*0.7)%1); ctx.fillStyle='#fff'; ctx.fillRect(W-x,yy,len,Math.max(1.2,H*0.006)); }
  ctx.restore();
  // 🚨 đèn quay báo động 2 góc trên
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(const [sx,dir] of [[W*0.06,1],[W*0.94,-1]]){ const a=Math.PI/2+Math.sin(now*5)*0.9*dir;
    const bg=ctx.createRadialGradient(sx,0,0,sx,0,H*0.9); bg.addColorStop(0,'rgba(255,90,60,0.55)'); bg.addColorStop(1,'rgba(255,0,0,0)');
    ctx.fillStyle=bg; ctx.beginPath(); ctx.moveTo(sx,0); ctx.arc(sx,0,H*0.9,a-0.22,a+0.22); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#ff3b2f'; ctx.beginPath(); ctx.arc(sx,0,W*0.035,0,Math.PI); ctx.fill(); }
  ctx.restore();
  // 🔘 bàn + nút họp khẩn trong vòm kính: bị đập xuống ở p≈0.06–0.13 → sóng xung kích
  const tx=cx, ty=H*0.47, tw=W*0.34, press=(p>0.06&&p<0.14)?Math.sin((p-0.06)/0.08*Math.PI):0;
  for(let k=0;k<3;k++){ const q=(p-0.1-k*0.07)/0.35; if(q<=0||q>=1) continue;
    ctx.strokeStyle=`rgba(255,240,200,${0.7*(1-q)})`; ctx.lineWidth=W*0.012*(1-q)+1; ctx.beginPath(); ctx.ellipse(tx,ty,W*0.9*q,W*0.9*q*0.45,0,0,Math.PI*2); ctx.stroke(); }
  ctx.save();
  ctx.fillStyle='rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(tx,ty+H*0.075,tw*0.62,H*0.03,0,0,Math.PI*2); ctx.fill();
  const tg=ctx.createLinearGradient(0,ty-H*0.04,0,ty+H*0.07); tg.addColorStop(0,'#8fa6c9'); tg.addColorStop(1,'#3d5274');
  ctx.fillStyle=tg; ctx.strokeStyle='#1d2a40'; ctx.lineWidth=Math.max(1.5,W*0.006);
  ctx.beginPath(); ctx.moveTo(tx-tw/2,ty+H*0.06); ctx.lineTo(tx-tw*0.36,ty-H*0.035); ctx.lineTo(tx+tw*0.36,ty-H*0.035); ctx.lineTo(tx+tw/2,ty+H*0.06); ctx.closePath(); ctx.fill(); ctx.stroke();
  const by=ty-H*0.035, br=tw*0.17, bh=H*0.05*(1-press*0.55);
  ctx.fillStyle='#7a1010'; ctx.beginPath(); ctx.ellipse(tx,by,br*1.05,br*0.32,0,0,Math.PI*2); ctx.fill();
  const rg=ctx.createRadialGradient(tx-br*0.3,by-bh*0.7,1,tx,by-bh*0.3,br*1.1); rg.addColorStop(0,'#ff9a8a'); rg.addColorStop(0.4,'#e52b22'); rg.addColorStop(1,'#7a0c0c');
  ctx.fillStyle=rg; ctx.beginPath(); ctx.ellipse(tx,by,br,bh,0,Math.PI,0); ctx.ellipse(tx,by,br,br*0.3,0,0,Math.PI); ctx.fill(); ctx.strokeStyle='#3a0505'; ctx.stroke();
  ctx.fillStyle='rgba(200,230,255,0.18)'; ctx.strokeStyle='rgba(230,245,255,0.6)'; ctx.lineWidth=1.2;   // vòm kính
  ctx.beginPath(); ctx.ellipse(tx,by,br*1.35,H*0.085,0,Math.PI,0); ctx.fill(); ctx.stroke();
  ctx.restore();
  // 😾 Sus Cat đập bàn: rơi từ trên xuống, rung + vạch hét toả ra
  const drop=Math.min(1,p/0.07), mx=tx-tw*0.05, my=ty-H*0.2+(1-drop)*(-H*0.4)+(p>0.07?Math.sin(now*40)*H*0.004:0), ms=H*0.3;
  if(p>0.07){ ctx.save(); ctx.strokeStyle='rgba(255,255,255,0.9)'; ctx.lineCap='round'; ctx.lineWidth=Math.max(2,W*0.008);
    for(let k=0;k<9;k++){ if(((k+Math.floor(now*14))%3)===0) continue; const a=-Math.PI*0.95+k*Math.PI*0.95/8*1.0, r0=ms*0.6, r1=ms*(0.74+0.08*Math.sin(now*30+k));
      ctx.beginPath(); ctx.moveTo(mx+Math.cos(a)*r0,my+Math.sin(a)*r0); ctx.lineTo(mx+Math.cos(a)*r1,my+Math.sin(a)*r1); ctx.stroke(); }
    ctx.restore(); }
  _susMemeSprite(susVoteCat, mx, my, ms, -0.12+0.06*Math.sin(now*22), 1);
  // 📢 EMERGENCY / MEETING: đập xuống từ to → vừa, nảy nhẹ, lệch màu đỏ/xanh lúc vừa đập
  const tq=Math.max(0,Math.min(1,(p-0.1)/0.1)), sc=tq<1 ? 2.6-1.75*(1-Math.pow(1-tq,3)) : 0.85+0.03*Math.sin(now*9), ta=tq>0?1:0;
  if(ta){ const ty2=H*0.76, px=_susFitPx('EMERGENCY',W*0.88,Math.round(H*0.135));
    ctx.save(); ctx.translate(W/2,ty2); ctx.scale(sc,sc); ctx.rotate(-0.035);
    const ch=Math.max(0,1-(p-0.2)/0.15);
    if(ch>0){ ctx.globalAlpha=0.7*ch; const o=px*0.08*ch;
      _susText('EMERGENCY',-o,-px*0.55,px,'#00e5ff',null); _susText('MEETING',-o,px*0.55,px,'#00e5ff',null);
      _susText('EMERGENCY',o,-px*0.55,px,'#ff1744',null); _susText('MEETING',o,px*0.55,px,'#ff1744',null); ctx.globalAlpha=1; }
    ctx.shadowColor='rgba(0,0,0,0.6)'; ctx.shadowOffsetY=px*0.08; ctx.shadowBlur=0;
    _susText('EMERGENCY',0,-px*0.55,px,'#ffffff','#2a0000');
    _susText('MEETING',0,px*0.55,px,'#ffe14d','#2a0000');
    ctx.restore(); }
  // nháy đỏ báo động phủ toàn cảnh + chớp trắng lúc đập nút
  ctx.fillStyle=`rgba(255,0,0,${0.10+0.10*Math.sin(now*14)})`; ctx.fillRect(0,0,W,H);
  if(p>0.08 && p<0.16){ ctx.fillStyle=`rgba(255,255,255,${0.55*(1-(p-0.08)/0.08)})`; ctx.fillRect(0,0,W,H); }
  // 🌑 cuối cảnh: sập tối dần sang vũ trụ của vòng quay
  if(p>0.86){ ctx.fillStyle=`rgba(5,4,15,${(p-0.86)/0.14})`; ctx.fillRect(0,0,W,H); }
  ctx.restore();
}
function _susDrawStars(alpha){ _susSpace(alpha,0); }
function _susDrawSpin(){
  const p=1-(susVoteT/SUS_SPIN_T), now=performance.now()/1000;
  _susSpace(1,0);
  const _q='IS '+_susVoteName()+' THE IMPOSTER?';
  const _qpx=_susFitPx(_q,W*0.9,Math.round(H*0.062),'system-ui,Arial,sans-serif');
  _susTitle(_q,W/2,H*0.13,_qpx,'#ffffff','#000','system-ui,Arial,sans-serif','rgba(255,80,80,0.8)');
  const cx=W/2, cy=H*0.53, r=Math.min(W,H)*0.23;
  // ✨ quầng sáng sau bánh xe
  ctx.save(); ctx.globalCompositeOperation='lighter'; const hg=ctx.createRadialGradient(cx,cy,r*0.8,cx,cy,r*1.8); hg.addColorStop(0,'rgba(255,200,90,0.28)'); hg.addColorStop(1,'rgba(255,120,0,0)'); ctx.fillStyle=hg; ctx.beginPath(); ctx.arc(cx,cy,r*1.8,0,Math.PI*2); ctx.fill(); ctx.restore();
  // vành kim loại vàng
  ctx.save(); const rg=ctx.createLinearGradient(cx-r*1.2,cy-r*1.2,cx+r*1.2,cy+r*1.2); rg.addColorStop(0,'#fff4c2'); rg.addColorStop(0.35,'#e0a92a'); rg.addColorStop(0.7,'#8a5a06'); rg.addColorStop(1,'#f5d06a');
  ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(cx,cy,r*1.16,0,Math.PI*2); ctx.fill(); ctx.strokeStyle='#4a2f00'; ctx.lineWidth=2; ctx.stroke(); ctx.restore();
  // đĩa quay: 2 nửa YES đỏ / NO xanh (hình học GIỮ NGUYÊN như cũ để dừng đúng ô)
  ctx.save(); ctx.translate(cx,cy); ctx.rotate(susVoteRot);
  for(let h=0;h<2;h++){
    const sg=ctx.createRadialGradient(0,0,r*0.1,0,0,r);
    if(h===0){ sg.addColorStop(0,'#ff7a6b'); sg.addColorStop(0.6,'#d32f2f'); sg.addColorStop(1,'#7f1010'); } else { sg.addColorStop(0,'#7cc4ff'); sg.addColorStop(0.6,'#1e6fd0'); sg.addColorStop(1,'#0b3578'); }
    ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,r,h*Math.PI,(h+1)*Math.PI); ctx.closePath(); ctx.fillStyle=sg; ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,0.12)'; ctx.lineWidth=1; for(let k=1;k<8;k++){ const a=h*Math.PI+k*Math.PI/8; ctx.beginPath(); ctx.moveTo(Math.cos(a)*r*0.25,Math.sin(a)*r*0.25); ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r); ctx.stroke(); }
    const la=h*Math.PI+Math.PI/2; ctx.save(); ctx.translate(Math.cos(la)*r*0.58,Math.sin(la)*r*0.58); ctx.rotate(-susVoteRot);
    _susTitle(h===0?'YES':'NO',0,0,Math.round(r*0.3),'#ffffff','#00000099','system-ui,Arial,sans-serif','rgba(0,0,0,0.6)'); ctx.restore(); }
  ctx.strokeStyle='#fff'; ctx.lineWidth=Math.max(2,r*0.03); ctx.beginPath(); ctx.moveTo(-r,0); ctx.lineTo(r,0); ctx.stroke();
  // 16 bóng đèn chạy vòng trên vành (cũng là các chốt gõ kim)
  for(let k=0;k<16;k++){ const a=k*Math.PI/8, on=((k+Math.floor(now*10))%2)===0, bx=Math.cos(a)*r*1.08, by=Math.sin(a)*r*1.08;
    ctx.fillStyle=on?'#fffbe0':'#8a6a20'; ctx.beginPath(); ctx.arc(bx,by,r*0.045,0,Math.PI*2); ctx.fill();
    if(on){ ctx.save(); ctx.globalCompositeOperation='lighter'; const lg=ctx.createRadialGradient(bx,by,0,bx,by,r*0.12); lg.addColorStop(0,'rgba(255,240,170,0.9)'); lg.addColorStop(1,'rgba(255,200,60,0)'); ctx.fillStyle=lg; ctx.beginPath(); ctx.arc(bx,by,r*0.12,0,Math.PI*2); ctx.fill(); ctx.restore(); } }
  ctx.restore();
  // bóng kính phủ (đứng yên, không quay theo đĩa)
  ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.clip();
  const gl=ctx.createLinearGradient(0,cy-r,0,cy); gl.addColorStop(0,'rgba(255,255,255,0.32)'); gl.addColorStop(1,'rgba(255,255,255,0)'); ctx.fillStyle=gl; ctx.beginPath(); ctx.ellipse(cx,cy-r*0.45,r*0.85,r*0.55,0,0,Math.PI*2); ctx.fill();
  ctx.restore();
  // trục giữa: đế kim loại + 1 con imposter tí hon
  ctx.save(); const hb=ctx.createRadialGradient(cx-r*0.05,cy-r*0.05,1,cx,cy,r*0.22); hb.addColorStop(0,'#5a5f6b'); hb.addColorStop(1,'#15171c'); ctx.fillStyle=hb; ctx.beginPath(); ctx.arc(cx,cy,r*0.22,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#e0a92a'; ctx.lineWidth=Math.max(2,r*0.035); ctx.stroke(); ctx.restore();
  _susCrew(cx,cy+r*0.02,r*0.33,'imp_red',1,now*6,0.6,{});
  // 📍 kim chỉ: rung bật mỗi lần chốt (bóng đèn) quét qua
  const seg=Math.PI/8, fr=((susVoteRot%seg)+seg)%seg/seg, flap=p<0.97?-0.45*Math.max(0,1-fr*3):0;
  ctx.save(); ctx.translate(cx,cy-r*1.2); ctx.rotate(flap);
  ctx.shadowColor='rgba(0,0,0,0.5)'; ctx.shadowBlur=6; ctx.shadowOffsetY=3;
  const pg=ctx.createLinearGradient(-r*0.13,0,r*0.13,0); pg.addColorStop(0,'#fff1b0'); pg.addColorStop(0.5,'#f2b51c'); pg.addColorStop(1,'#9a6a00');
  ctx.fillStyle=pg; ctx.strokeStyle='#3a2500'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(0,r*0.3); ctx.lineTo(-r*0.13,-r*0.02); ctx.arc(0,-r*0.02,r*0.13,Math.PI,0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.shadowBlur=0; ctx.fillStyle='#ff3b30'; ctx.beginPath(); ctx.arc(0,-r*0.02,r*0.05,0,Math.PI*2); ctx.fill();
  ctx.restore();
  // 🪪 thẻ 2 bên: kẻ bị nghi (trái, viền đỏ) — Sus Cat tố cáo (phải, viền xanh)
  const cw=Math.min(W,H)*0.22, chh=cw*1.32;
  for(const [who,x,col,lab] of [[susVoteTarget,W*0.14,'#ff5252','SUSPECT'],[susVoteCat,W*0.86,'#40c4ff','ACCUSER']]){
    ctx.save(); ctx.translate(x,cy); ctx.rotate(Math.sin(now*2+x)*0.03);
    ctx.shadowColor=col; ctx.shadowBlur=14; ctx.fillStyle='rgba(20,22,40,0.9)'; ctx.strokeStyle=col; ctx.lineWidth=3;
    ctx.beginPath(); ctx.roundRect(-cw/2,-chh/2,cw,chh,cw*0.12); ctx.fill(); ctx.stroke(); ctx.shadowBlur=0;
    ctx.restore();
    _susMemeSprite(who, x, cy-chh*0.08, cw*0.82, 0, 1);
    _susText(lab, x, cy+chh*0.38, Math.round(cw*0.14), col, '#000', 'system-ui,Arial,sans-serif'); }
  // 🟥 kết quả: chỉ khi TRÚNG ô YES
  if(p>0.86 && susVoteResult){
    const k=(p-0.86)/0.14;
    ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=Math.max(0,0.6-k*0.8); ctx.fillStyle='#ff1a1a'; ctx.fillRect(0,0,W,H); ctx.restore();
    ctx.save(); ctx.translate(W/2,H*0.88); ctx.rotate(now*0.8); ctx.fillStyle='rgba(255,60,40,0.35)';
    for(let q=0;q<12;q++){ const a=q*Math.PI/6; ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,W*0.4,a,a+Math.PI/14); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    const fl=(Math.floor(now*9)%2)===0, s=1+0.5*Math.max(0,1-k*4);
    const rpx=_susFitPx('IMPOSTER!',W*0.86,Math.round(H*0.09));
    ctx.save(); ctx.translate(W/2,H*0.88); ctx.scale(s,s);
    _susTitle('IMPOSTER!',0,0,rpx,fl?'#ff5252':'#ffffff','#000',null,'#ff1744'); ctx.restore(); }
}
function _susDrawEject(){
  const p=1-(susVoteT/SUS_EJECT_T), tm=(SUS_EJECT_T-susVoteT)/60;
  _susSpace(1, tm);   // sao trôi ngang thành vệt = đang bay vút trong không gian
  // 🪐 hành tinh xa xa
  ctx.save(); const px=W*(0.86-p*0.08), py=H*0.84, pr=Math.min(W,H)*0.16;
  const pg=ctx.createRadialGradient(px-pr*0.4,py-pr*0.4,pr*0.1,px,py,pr); pg.addColorStop(0,'#7b6cff'); pg.addColorStop(0.6,'#3a2a8a'); pg.addColorStop(1,'#120a30');
  ctx.fillStyle=pg; ctx.beginPath(); ctx.arc(px,py,pr,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='rgba(180,170,255,0.45)'; ctx.lineWidth=pr*0.06; ctx.beginPath(); ctx.ellipse(px,py,pr*1.6,pr*0.35,-0.3,0,Math.PI*2); ctx.stroke();
  ctx.restore();
  // meme bị đáp: trôi từ trái sang phải, xoay lộn vòng, nhỏ dần + vệt bóng mờ phía sau
  const ex=W*(-0.1+1.2*p), ey=H*(0.55+0.1*Math.sin(p*3.1)), es=Math.min(W,H)*0.22*(1-p*0.4);
  for(let k=3;k>=1;k--) _susMemeSprite(susVoteTarget, ex-k*W*0.025, ey, es, (p-k*0.012)*7, 0.12*(4-k));
  _susMemeSprite(susVoteTarget, ex, ey, es, p*7, 1);
  // chữ gõ từng ký tự + con trỏ nhấp nháy
  const lines=_susVoteLines(); let left=susVoteTypedN;
  const fpx=_susFitPx(lines[0],W*0.86,Math.round(H*0.058),'system-ui,Arial,sans-serif');
  let lastI=0, lastN=0;
  for(let i=0;i<lines.length;i++){ const n=Math.max(0,Math.min(lines[i].length,left)); left-=lines[i].length+1;
    if(n<=0) continue; lastI=i; lastN=n;
    _susTitle(lines[i].slice(0,n),W/2,H*(0.28+i*0.1),fpx,'#ffffff','#000','system-ui,Arial,sans-serif','rgba(120,180,255,0.7)'); }
  if(Math.floor(performance.now()/260)%2===0){ ctx.font='bold '+fpx+'px system-ui,Arial,sans-serif'; const full=lines[lastI], wN=ctx.measureText(full.slice(0,lastN)).width;
    ctx.fillStyle='#ffffff'; ctx.fillRect(W/2+wN/2+2, H*(0.28+lastI*0.1)-fpx*0.45, Math.max(2,fpx*0.1), fpx*0.9); }
}
// vẽ ở WORLD SPACE nhưng clip đúng khung sàn → cả chuỗi gói gọn trong sàn đấu, không tràn ra ngoài
function _susVoteDraw(){
  if(susVoteT<=0 || !susVotePhase) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip();
  if(susVotePhase==='meeting') _susDrawMeeting();
  else if(susVotePhase==='spin') _susDrawSpin();
  else if(susVotePhase==='eject') _susDrawEject();
  ctx.restore();
}
let holyBeams=[]; // Holy Cat divine beams
let depressedOverlays=[]; // Depressed Cat map-wide effect
let rainbowTrails=[]; // Nyan Cat finished trails
let cars=[]; // Driver Cat
let lightningBolts=[]; // Loooong Cat attack lightning
let animId=null, tick=0;
let isPaused=false;
let _activeLoopFn=null; // 🕹️ hàm loop đang chạy (loop/introLoop/fightScreen) — để Pause/Resume đúng chỗ kể cả đang ở màn VS/FIGHT
let _flyingCatTheme=null;
let _burnLoop=null; // 🔥 tiếng cháy lặp khi có char đang burn
let _narutoIntroAudio=null;
let screenShake={x:0,y:0,dur:0,str:0};
let afterImages=[];
let slowMoTimer=0; // for KO slow-mo
let hitStopFrames=0, hitStopCD=0; // micro hit-stop cho đòn nặng
let koZoom=0;        // zoom-punch lúc kết liễu
// 🎥 CAMERA BÁM 2 NHÂN VẬT — CHỈ dùng ở Solo 1vs1. Luôn giữ CẢ HAI trong khung, tâm khung là ĐIỂM GIỮA của 2 con.
// Càng đứng gần nhau thì zoom càng sát; giãn ra thì tự lùi lại. Không bao giờ zoom nhỏ hơn 1 (không lộ ngoài sàn),
// và tâm camera luôn bị ghì trong lòng sàn nên không bao giờ thấy vùng trống ngoài mép.
let _camX=0,_camY=0,_camZ=1,_camInit=false;
const PAPER_BG='#2b2752';   /* 30/10: sân đá tím kiểu TFT (màu giữa sân) — trước là xanh #4574c6 */ // 🎨 màu nền + sàn dùng CHUNG cho mọi chế độ (nền và sàn trùng nhau nên không lộ ô vuông)
const CAM_HANDLE='@meme-autobattler'; // tên kênh — giờ là watermark mờ giữa sàn
let _camFocus=null;   // 🏆 cuối trận: con thắng — camera chỉ việc từ từ áp sát nó (xem _camUpdate)
const CAM_FOCUS_Z=1.83; // độ zoom khi đã áp sát hẳn (đã giảm 15% theo yêu cầu)
function _camReset(){ _camX=W/2; _camY=H/2; _camZ=1; _camInit=false; _camFocus=null; }
// đang ở Solo 1vs1 (kể cả lúc chưa vào trận, fighters còn rỗng) — dùng cho màn chờ "PRESS TO START"
function _camModeSolo(){
  // ⭐ Commenter Battle KHÔNG còn dùng khung dọc quay video nữa — sàn mở rộng ngang 16:9 như 4-way,
  //    info 2 bên hiện qua panel riêng (xem #fanSidePanelLeft/Right), không cần camera zoom video dọc.
  // ⭐ 2vs2 VÀ 3-Way/4-Way (LAST ONE STANDING) NGƯỢC LẠI — user yêu cầu thu về ĐÚNG khung dọc 9:16 y hệt
  //    Solo 1vs1 (bỏ info panel, chỉ còn CTA), nên duoCtx/ffa3Ctx được PHÉP dùng camera dọc này
  //    (xem duoStart()/ffa3Start()/_camPaintWorldUI() cho phần riêng của mỗi chế độ).
  return !rtBattleCtx && !fanCtx && !bossCtx;   // 👹 Boss Raid: sàn 16:9, không khung dọc · 👥 (anh 06/12) Team Battle 3vs3 giờ cũng khung dọc 9:16 như 1vs1 (quay Short)
}
// ⭐ Fan Battle (1 đấu 3) dùng CHUNG khung dọc + sàn của 1vs1, chỉ khác là có 4 người trên sàn; 2vs2 cũng vậy
// (4 người, xem trên) → điều kiện phải nới từ "đúng 2" thành "từ 2 trở lên". Các chế độ đông người khác
// (4-Way ngang, giải đấu, team battle) đã bị _camModeSolo() loại sẵn nên không đụng tới.
function _camActive(){
  return _camModeSolo() && fighters.length>=2;
}
// ⭐ 1 đấu 3 thì sàn vẫn cỡ 1vs1 mà đông gấp đôi → thu nhỏ meme lại cho vừa. Mọi VFX đều tính theo
// this.size nên chúng tự co theo, không phải chỉnh riêng chỗ nào.
// ⭐ San Commenter Battle to bằng 4-way (ARENA_FFA3) nên không cần thu nhỏ để "vừa chỗ" như trước nữa —
//    0.8 ở đây là theo yêu cầu riêng (giảm 20% cho cân với sàn cũng thu nhỏ), không liên quan lý do cũ.
// ⭐ sân vừa co lại còn 0.8x hiển thị (64vh→51.2vh) — mà #arena là 1 tấm canvas DUY NHẤT vẽ chung cả sàn LẪN
// nhân vật, CSS max-height thu nhỏ là thu nhỏ luôn TOÀN BỘ ảnh render (kể cả người), không tách riêng được
// "chỉ sân bé lại, người giữ nguyên" ở tầng CSS. Phải bù NGƯỢC lại đúng 1/0.8=1.25 vào kích thước LOGIC của
// nhân vật để sau khi bị màn hình thu nhỏ 0.8x thì cỡ hiển thị cuối cùng quay về ĐÚNG như trước lúc thu sân
// (0.96 × 1.25 = 1.2) — kết quả ròng: "giảm sân thì giảm sân thôi", người không hề nhỏ đi theo yêu cầu.
// 🔆 hệ số cỡ CHUNG cho mọi meme — đổi đúng 2 số này là đổi cả roster.
// SOLO 1vs1: meme cỡ trung vị cao bằng ~24.7% chiều cao sàn (def.size trung vị 44 × 1.2 × 1.241 = 65.5 →
// khung vẽ cao 131 / sàn cao 506 ≈ 24.7%). Đổi cỡ sàn HOẶC lề khung cam thì phải tính lại hệ số này.
// ⚠️ 2026-09-17: bỏ lề 2 bên khung cam-mode (1.12 → 1.0) nên cùng một canvas, tỉ lệ world→màn hình TO LÊN
// đúng 12%. Nếu giữ nguyên 1.39 thì meme cũng tự phình 12% theo — mà yêu cầu là "sàn to lên, meme giữ
// nguyên". Nên chia ngược lại đúng 1.12: 1.39/1.12 = 1.241 → cỡ meme HIỆN TRÊN MÀN không đổi một pixel,
// chỉ có sàn nở ra. (Quy ra tỉ lệ: meme cao ~24.7% chiều cao sàn, trước là 27.7% — vì sàn to hơn.)
// (cập nhật: lề khung chốt lại 1.0625 để lộ viền 2 bên → hệ số = 1.39 × 1.0625/1.12 = 1.319, meme trên màn vẫn y cũ)
// (2026-09-18: giảm tiếp 10% toàn bộ meme — CHỈ chế độ 1vs1: 1.319×0.9 = 1.187)
// (2026-09-18: tăng lại 15% — CHỈ 1vs1: 1.187×1.15 = 1.365; rồi giảm 5%: 1.365×0.95 = 1.297)
// (2026-09-22: giảm tiếp 5% — CHỈ 1vs1: 1.297×0.95 = 1.232)
const SLIM_ASP=0.8, SLIM_K=1.1;   // ảnh hẹp ngang → hình to thêm 10%
const MEME_SIZE_MUL = 1.17;         // Solo 1vs1 (1.232 → 1.17: giảm tiếp 5%)
const MEME_SIZE_MUL_OTHER = 1.15;   // LOS / 2vs2 / Commenter — giữ nguyên mức +15% như trước, chưa đụng tới, chưa đụng tới
// 🏃 TỐC DI CHUYỂN riêng chế độ 1vs1: meme + sàn to lên nhìn như đi chậm đi (tốc tính theo đơn vị sàn, sàn logic
// vẫn 528 nên mỗi giây đi được ít "thân người" hơn) → nâng tốc gốc 5 → 5.8 = ×1.16. Nhân vào effectiveTop (trần tốc
// cuối cùng trong moveLogic) nên ăn cho MỌI meme kể cả mấy con tự đặt lại topSpeed (Grumpy, Bibilabu...).
// LOS/2vs2/Commenter giữ nguyên ×1.
const SOLO_MOVE_MUL = 5.8/5;   // chốt 5.8 (thử 5.5 rồi 6 trước đó)
// ⭐ COMMENTER BATTLE: sàn rộng 815 (gấp ~1.54 sàn 1vs1) mà tốc chạy lại ×1 → đi hết sân mất gần gấp đôi, nhìn lờ đờ
//    như lag. Nhân ×1.5 (nhanh hơn 1vs1 ~30%) cho vừa cỡ sân. Chỉ tốc CHẠY — tốc đạn/thời gian skill giữ nguyên.
const FAN_MOVE_MUL = 1.5;
// ⚡ (anh 26/11: "nhịp trận hơi chậm" → áp MỌI chế độ, từ các trận quay sau) NHỊP TRẬN: meme to thêm 10% + chạy nhanh thêm 10%.
const PACE_K = 1.1;
// 📏 (anh 29/11, video Shorts) meme NHỎ đi 10% — TỐC GIỮ NGUYÊN (PACE_K vẫn nhân vào tốc chạy).
//    Chỉ chế độ quay Shorts (1vs1, 2vs2, LAST ONE STANDING); Commenter / Boss Raid giữ cỡ cũ.
// 📏 (anh 03/12: "giảm hết đi cho bằng Spenn") 0.9 → 0.76: meme cao trung vị ~22% sàn như kênh Spenn (trước 26%).
const SHORTS_SIZE_K = 0.79;   // (03/12 tối, đo lại 8 video Spenn từng khung: nhân vật cao trung vị 23.4% sàn; mình 22.5% → +4%) · anh 04/12: giữ, không revert
// 🔍 phóng riêng phần HÌNH meme ở chế độ quay Shorts (vùng va chạm giữ nguyên → seed không đổi). (anh 03/12: "cho bằng Spenn hết đi") meme cao ~165px trên khung 720×1280 như Spenn
const SHORTS_VIS_K = 1.045*1.05;   // (anh 04/12) phóng hình mọi meme thêm 5% (chỉ phần HÌNH, seed không đổi)
function _visK(){ return (fanCtx||bossCtx) ? 1 : SHORTS_VIS_K; }
function _paceK(){ return PACE_K; }
function _soloMoveMul(){ return ((fanCtx||bossCtx) ? FAN_MOVE_MUL : (ffa3Ctx||duoCtx) ? 1 : SOLO_MOVE_MUL) * PACE_K; }
function _memeScale(){
  const _mul = (ffa3Ctx||duoCtx||fanCtx||bossCtx) ? MEME_SIZE_MUL_OTHER : MEME_SIZE_MUL;
  return (fanCtx ? 1.1 : bossCtx ? 0.8 : SHORTS_SIZE_K) * _mul * _paceK();
}
// Cỡ nhân vật commenter: vẫn thu theo tỉ lệ chung của chế độ, nhưng nhân thêm 2.5 lần — nó là NHÂN VẬT CHÍNH
// của video, để bằng cỡ 3 con meme kia thì nhìn chìm nghỉm.
// ⚠️ Trước đây quả bóng vẽ bán kính s*0.5 trong khi va chạm lấy nguyên `size` làm bán kính → bóng nhìn
//    chỉ bằng NỬA vùng đánh thật (đo: vẽ 43.2 / va chạm 86.4). Nay vẽ đúng bằng `size`, nên hệ số này
//    hạ một nửa để CỠ NHÌN THẤY trên màn giữ y như cũ, chỉ khác là vùng va chạm giờ khớp với hình.
const FAN_SIZE_MUL = 1.0;   // 1.25 → 1.0: giảm 20% cỡ commenter theo yêu cầu
function _memeScaleFan(){ return _memeScale() * FAN_SIZE_MUL; }   // luôn ăn theo _memeScale() để đồng bộ với size meme
// 🌸 Loá luôn phần NỀN NGOÀI CANVAS. Canvas chỉ cao 92vh nên quanh nó vẫn còn một viền nền xanh của trang;
// lúc Flower Cat làm trắng cả khung hình mà viền đó vẫn xanh thì lộ ngay ranh giới "hiệu ứng chỉ ăn trong canvas".
let _pageFlashCur=-1;
// dk = mức TỐI ban đêm của Sus Dog (0..1) — nền trang ngoài canvas phải tối theo, không thì lộ ranh giới
// "lớp tối chỉ ăn trong canvas" y như lý do phải loá nền trang ở trên. Tối trước, loá trắng đè sau.
let _pageDarkCur=-1;
function _camPageFlash(a, dk, black){
  a=Math.max(0,Math.min(1,a||0)); dk=Math.max(0,Math.min(1,dk||0));
  if(Math.abs(a-_pageFlashCur)<0.02 && Math.abs(dk-_pageDarkCur)<0.02 && !!black===!!_camPageFlash._blk) return;   // chỉ ghi lại style khi đổi đáng kể
  _camPageFlash._blk=!!black;
  _pageFlashCur=a; _pageDarkCur=dk;
  const el=document.getElementById('battleScreen');
  if(!el) return;
  if(a<=0.01 && dk<=0.01){ el.style.background=''; return; }
  const _k=dk;                                                   // độ tối THỰC (người gọi đã nhân sẵn theo lớp phủ của mình)
  const _to = black ? [0,0,0] : [5,10,36];                       // bóng đêm Friend: ĐEN TUYỀN; đêm Sus Dog: xanh đêm
  const base=[0x45,0x74,0xc6].map((c,i)=>c+(_to[i]-c)*_k);
  const _mix=(c1,c2)=>Math.round(c1+(c2-c1)*a);
  el.style.background=`rgb(${_mix(base[0],255)},${_mix(base[1],253)},${_mix(base[2],247)})`;
}
// ❤️ THANH MÁU DÙNG CHUNG cho MỌI đơn vị triệu hồi / phân thân (lính, hiệp sĩ, tượng, dao, mèo khóc, clone doge...).
// Vẽ y hệt thanh máu của Fighter (cùng màu nền, cùng 3 nấc màu, cùng vệt vàng tụt dần, cùng ánh sáng, cùng viền,
// cùng font số) — CHỈ co giãn theo cỡ thân. Trước đây mỗi loại tự vẽ một kiểu: cao 5px/6px khác nhau, màu
// #4caf50/#ff9800/#f44336 khác hẳn Fighter, chữ chỗ có viền chỗ đổ bóng, tượng thì không có số.
// ⚡ Thân YẾU (máu tối đa ≤250) bỏ 2 thứ đắt nhất khi vẽ: nháy trắng (ctx.filter) và quầng sáng của viền team
// (ctx.shadowBlur). Đo được: mỗi lệnh đó buộc trình duyệt tạo 1 lớp vẽ riêng, nhân theo số thân — 8 thân đã
// 1443ms/frame, đẩy chúng ra ngoài khung nhìn còn 317ms, mà thu nhỏ còn 1px thì KHÔNG đổi gì
// → chi phí nằm ở lệnh đổi trạng thái, không phải diện tích vẽ. Viền màu team vẫn còn, chỉ mất phần toả sáng.
function _lowTier(u){ return (u && (u.maxHp||0)<=250); }
// 🔤 (anh 30/12 "tất cả text đồng bộ với font của số dame, tránh xài font nguyên bản của m"; "chỗ nào font mặc định m hay dùng mới thay, còn font khác rồi thì thôi") CHỮ TRONG TRẬN = font số dame. n = cỡ chữ kiểu cũ (Montserrat), tự thu lại vì chữ pixel rộng hơn.
function PXF(n){ return `${Math.max(5,n*0.66).toFixed(1)}px "Press Start 2P",monospace`; }
// 🩸 (anh 03/12: "thanh máu mình khó nhìn quá") KIỂU MỚI: SỐ MÁU to trắng viền đen nằm TRÊN, thanh dày màu phẳng viền đen đậm ở dưới. Vẽ chung cho meme + quân triệu hồi + cảnh Gary (_hpBarPaint).
const HP_BAR_W=1.5, HPB_H=9, HPB_NUM=17;   // bề ngang = ×cỡ meme (~14% bề ngang video) · thanh cao 9 · số cao 17
// 👾 (anh 04/12, thử) thanh máu kiểu GAME PIXEL — chọn bằng ?hpstyle=pixel | pixelseg (mặc định giữ kiểu hiện tại). Khối vuông, góc khuyết 1 ô, viền đen, 3 tông phẳng, số font pixel bóng cứng.
const HPB_STYLE=(()=>{ try{ return new URLSearchParams(location.search).get('hpstyle')||'pixel'; }catch(e){ return 'pixel'; } })();   // (anh 04/12) chốt PIXEL LIỀN làm mặc định · ?hpstyle=round = kiểu tròn cũ
// 📏 (anh 04/12) cỡ thanh máu THEO CON MEME như @CatMemeArena (đo: rộng 0.65 · dày 0.10 · số cao 0.10 × chiều cao meme)
const HPB_KW=0.65, HPB_KH=0.10, HPB_KN=0.16;
const _PXC=p=>p>0.55?['#2f9e44','#5fd35a','#b6f59a']:p>0.28?['#c77d0a','#f5b630','#ffe28a']:['#b3261e','#ef4b44','#ff9d8f'];
function _hpBarPixel(cx,hy,bw,h,o){
  // 🎯 (anh 04/12: "số trên đầu trông không đều") khớp LƯỚI ĐIỂM ẢNH thật: ô pixel = số nguyên điểm ảnh màn hình, toạ độ bắt vào lưới → mọi ô / mọi nét chữ đều nhau
  const T=ctx.getTransform(), K=Math.hypot(T.a,T.b)||1, qd=Math.max(1,Math.round(h/5*K)), q=qd/K;
  const sx=v=>(Math.round(v*T.a+T.e)-T.e)/T.a, sy=v=>(Math.round(v*T.d+T.f)-T.f)/T.d;
  const n=Math.max(4,Math.round(bw/q)), x0=sx(cx-n*q/2), y0=sy(hy), R=(i,j,w,hh,c)=>{ ctx.fillStyle=c; ctx.fillRect(x0+i*q,y0+j*q,w*q,hh*q); };
  const pct=Math.max(0,Math.min(1,o.hp/o.max)), tr=Math.max(0,Math.min(1,(o.trail??o.hp)/o.max)), f=Math.round(n*pct), t=Math.round(n*tr), P=_PXC(pct), seg=HPB_STYLE==='pixelseg';
  R(0,-1,n,1,'#0b0b12'); R(0,5,n,1,'#0b0b12'); R(-1,0,1,5,'#0b0b12'); R(n,0,1,5,'#0b0b12');   // viền đen, góc khuyết
  R(0,0,n,5,'#262838'); R(0,4,n,1,'#1a1b26');
  if(t>f) R(0,0,t,5,'#fff1a8');
  if(f>0){ if(seg){ for(let i=0;i<f;i+=3){ const w=Math.min(2,f-i); R(i,0,w,5,P[1]); R(i,0,w,1,P[2]); R(i,4,w,1,P[0]); } }
    else { R(0,0,f,5,o.col?o.col:P[1]); R(0,0,f,1,o.col?'rgba(255,255,255,0.45)':P[2]); R(0,4,f,1,o.col?'rgba(0,0,0,0.3)':P[0]); } }
  { const s=Math.round(n*Math.max(0,Math.min(1,(o.sh||0)/o.max))); if(s>0){ const st=Math.min(f,n-s); R(st,0,s,5,'#42a5f5'); R(st,0,s,1,'#bbdefb'); R(st,4,s,1,'#1565c0'); } }   // 🛡️ (anh 12/12) KHIÊN = đoạn XANH nối ngay sau máu (đầy máu thì phủ phần cuối thanh), co lại khi bị đánh
  if(!o.num) return;
  const fd=Math.max(8,duoCtx?Math.round(ctx.canvas.width*0.02/8)*8:0,Math.round(o.num*0.62*K/8)*8) /* 👥 (27/12) 2vs2: máy lùi xa (Titan…) số máu vẫn giữ cỡ đọc được */, fs=fd/K, u=(fd/8)/K, t2=String(Math.ceil(o.hp+(o.sh||0)));   // số = máu + khiên   // Press Start 2P vẽ trên lưới 8 ô → cỡ chữ = bội số 8 điểm ảnh, 1 ô chữ = fd/8 điểm ảnh
  ctx.font=`${fs}px "Press Start 2P",monospace`; ctx.textAlign='left'; ctx.textBaseline='alphabetic';
  const w2=Math.round(ctx.measureText(t2).width*K/(fd/8))*(fd/8)/K, tx=sx(cx-w2/2), ty=sy(y0-q*1.6);
  ctx.fillStyle='#0b0b12'; for(const [dx,dy] of [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1],[1,2],[2,2]]) ctx.fillText(t2,tx+dx*u,ty+dy*u);   // viền đúng 1 ô chữ quanh mọi phía + bóng 1 ô
  ctx.fillStyle=o.ncol||'#ffffff'; ctx.fillText(t2,tx,ty); }
function _hpBarPaint(cx,hy,bw,h,o){ if(_dlvBar){ const M=_dlvBar; if(M==='an') return; _dlvBar=null; ctx.save(); ctx.setTransform(M); try{ return _hpBarPaint(cx,hy,bw,h,o); } finally{ ctx.restore(); _dlvBar=M; } }   // 🦈 thân bị lắc, thanh máu đứng yên
  if(HPB_STYLE==='pixel'||HPB_STYLE==='pixelseg') return _hpBarPixel(cx,hy,bw,h,o);   // hy = mép trên thanh · o: hp, max, trail, col, num (cỡ chữ, 0 = không số), ncol, shield (0..1)
  const bx=cx-bw/2, e=Math.max(1.3,h*0.24), rr=h*0.28, seg=(x,w,c)=>{ if(w>0.4){ ctx.fillStyle=c; ctx.beginPath(); ctx.roundRect(x,hy,w,h,Math.min(rr,w/2)); ctx.fill(); } };
  const fw=bw*Math.max(0,Math.min(1,o.hp/o.max)), tw=bw*Math.max(0,Math.min(1,(o.trail??o.hp)/o.max)), sw=bw*(o.shield||0);
  ctx.fillStyle='#0a0c14'; ctx.beginPath(); ctx.roundRect(bx-e,hy-e,bw+sw+e*2,h+e*2,rr+e); ctx.fill();
  seg(bx,bw,'#3b4054'); if(tw>fw+0.5) seg(bx,tw,'#ffe08a'); seg(bx,fw,o.col); if(sw) seg(bx+bw,sw,'#2196f3');
  ctx.fillStyle='rgba(0,0,0,0.18)'; ctx.fillRect(bx+rr*0.5,hy+h*0.64,Math.max(0,fw-rr),h*0.36);   // nửa dưới đậm hơn 1 tông
  if(!o.num) return;
  ctx.font=PXF(o.num); ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
  ctx.strokeStyle='#0a0c14'; ctx.lineWidth=o.num*0.32; const ty=hy-e-o.num*0.45, t=String(Math.ceil(o.hp+(o.sh||0))); ctx.strokeText(t,cx,ty); ctx.fillStyle=o.ncol||'#ffffff'; ctx.fillText(t,cx,ty); }
// 👣 (anh 03/12: "trên chỉ có thanh máu thôi, thanh nộ các thứ cho hết xuống dưới chân") MỌI thanh nộ / số đếm / icon trạng thái vẽ từ _footY(f) trở xuống; dấu do ĐỊCH gắn lên (karma, chảo, mắt Friend…) dùng _footY2 để không đè lên thanh riêng của con đó.
// ⏱️ (anh 03/12) THANH HỒI CHIÊU ngay DƯỚI thanh máu, không chữ: đầy (vàng) = dùng được chiêu. Con nhiều chiêu → chia đoạn (Gigacat hoá Giga: 2 nửa = 2 chiêu). Trên đầu CHỈ có thanh máu + thanh này.
//    CD_OF: meme → các đồng hồ ĐẾM LÙI hồi chiêu của nó ('_gk.cdG' = f._gk.cdG). Meme mới có chiêu hồi → thêm vào đây. Độ dài mỗi lượt tự nhớ (lúc đồng hồ nhảy lên), đoạn nào chưa từng chạy thì chưa hiện.
const CD_OF={ husscat:f=>(f._hs&&f._hs.ph===3)?['_hs.cdG']:[], willemdafoe:['_wd.cd'], crazydavecat:['_cdv.sunT'], unchillguy:f=>(f._uc&&f._uc.ph==='chaos')?(f._uc.form?['_uc.howl','_uc.crash']:['_uc.crash']):[], robbierotten:['_rob.nx'], mitten:f=>(f._mt&&f._mt.gm)?['_mt.sp']:['_mt.sp','_mt.mv'],   // ♟️ GRANDMASTER không còn nhịp đi 3s → chỉ còn thanh hiện quân
  lasercat:['_lz.rem'], floppa:['_fp.cd','_fp.food'], samuraicheems:['cooldown','_jy.ww'], jotarocat:['_jt.tw'], chiyochichi:['_cy.rest'], wizardcat:['_wz.cd'], normallarry:['_nl.rem'], shieldcat:['_shc.scrCd'], steve:f=>f._stv && f._stv.ax>=0 ? ['_stv.digCd','_stv.chopCd'] : ['_stv.digCd'], ricardo:['ricardoDanceCooldown'], huhcat:['cooldown'], popcat:['cooldown'], beluga:['belugaChatCD'], screamcat:['screamCooldown'], thevoid:['voidBlackHoleCD'], germancat:['germanSpeechCD'], uiacat:['oiiaIdleTimer'], bananacat:['_cryCD'], suscat:['_susCD'],
  depressedcat:['sadLamentCD'], drivercat:['driverCarCD'], snoozecat:['snoozeCD'], hecker:['_heckerCycleCD'], commandercat:['_cm.shotCD'], holycat:['_holyCD'], knifecat:['_knifeCD'], batcat:['_brCD','_grappleCD'], bibilabu:['_bb.mcd','_bb.cd'], applecat:['_appleCD'], catvader:['_cvRangedCD'],
  kingcheems:['_kcLaserCD','_kcHealCD'], kermit:['_kmWaveCD'], yellingwomen:['_ywCD'], pakistanguy:['_pgCD'], flowercat:['_flowerCD'], loadingcat:['_loadPhaseTimer'], mewingcat:['_mewCD'], coughcat:['_coughCD'], rubikcat:['_rbChargeTimer'], capybara:['_cbChargeCD'], aliencat:['_acUfoCD'],
  calmdog:['_cdTimer'], cryingcat:['_ccBeamCD'], scareddog:['_sdGhostCD'], infinitydoge:['_idSplitT'], slapcat:['_slapCD'], windguy:['_wgEventCD'], rickroll:['_rrNextAt'], stalincat:['_slHammerCD'], vampirecat:['_vampDodgeCD'], bongocat:['_bongoPrepCD'], trollface:['_tfCD'], dawae:['_dawaeCD'],
  friend:['_frCD','_frNightCD'], berserkcat:['cooldown','_bkg.cd'], scootercat:['_scCD'], cornelius:['_cnCD'], chonkydog:['_cdgCD'], clappingcat:['_clapCD'], doorbellchud:['_dcBellCD'], alottadameguy:['_ldSprayCD'], summonercat:['_smn.cd'], evilgary:['_egAbsCD','_egCD'], meowl:['_mwl.cd','_mwl.songCd'], sans:['_sx.gb'],
  gigachadcat:f=>_gkGiga(f) ? ['_gk.cdG','_gk.cdS'] : [], poordog:['_pd.evCd'], ninjacat:['_njKunaiCD'], saiyanmarmot:['_mm.cd'], droolingcat:['_dlFinCD'], duolingo:['_duo.shot','_duo.frz'], breadcat:['_bc.cd'],
  lebronsunshine:['_lbSpCD'], friendeldritch:['_feRoarCD'], angrycat:['_ac.cd'], arabiccat:['_arCD'] };
const GAUGE_H=5, _hpBarY=f=>Math.max(6,f.y-((f._feBomb&&f._feBomb.S0)||f.size)-21-(CD_OF[f.type]?8:0)-(f._hssHeld?40:0)), _gaugeY=f=>_footY(f)-2;   // _gaugeY: thanh nộ / stack dưới chân
function _cdPaint(f,x,y,w){ let L=CD_OF[f.type]; if(!L) return; if(_dlvBar){ const M=_dlvBar; if(M==='an') return; _dlvBar=null; ctx.save(); ctx.setTransform(M); try{ return _cdPaint(f,x,y,w); } finally{ ctx.restore(); _dlvBar=M; } } if(typeof L==='function') L=L(f);
  const M=f._cdMem||(f._cdMem={}), S=[];
  for(const k of L){ const d=k.indexOf('.'), o=d<0?f:f[k.slice(0,d)], v=o?o[d<0?k:k.slice(d+1)]:undefined; if(typeof v!=='number') continue;
    const m=M[k]||(M[k]={l:0,x:0}); if(v>m.l+3) m.x=v; m.l=v; if(m.x>0) S.push(Math.max(0,Math.min(1,1-v/m.x))); }
  if(!S.length) return; const g=2.6, sw=(w-g*(S.length-1))/S.length, h=4.2;
  S.forEach((k,i)=>{ const sx=x+i*(sw+g); ctx.fillStyle='#0a0c14'; ctx.beginPath(); ctx.roundRect(sx-1.6,y-1.6,sw+3.2,h+3.2,2.4); ctx.fill(); ctx.fillStyle='#3b4054'; ctx.fillRect(sx,y,sw,h);
    if(k>0){ ctx.fillStyle=k>=0.999?'#ffe14d':'#7db4ff'; ctx.fillRect(sx,y,sw*k,h); } }); }
function _gaugePaint(f,k,c0,c1,flash){ const w=f.size*HP_BAR_W, x=f.x-w/2, y=_gaugeY(f), fw=w*Math.max(0,Math.min(1,k));
  ctx.fillStyle='#0a0c14'; ctx.beginPath(); ctx.roundRect(x-1.6,y-1.6,w+3.2,GAUGE_H+3.2,3); ctx.fill(); ctx.fillStyle='#3b4054'; ctx.fillRect(x,y,w,GAUGE_H); if(fw<=0) return;
  const g=ctx.createLinearGradient(x,0,x+w,0); g.addColorStop(0,c0); g.addColorStop(1,c1); ctx.fillStyle=g; ctx.fillRect(x,y,fw,GAUGE_H);
  if(flash>0){ ctx.fillStyle=`rgba(255,255,255,${flash})`; ctx.fillRect(x,y,fw,GAUGE_H); } }
const FOOT_OWN=new Set(['husscat','lasercat','steve','wizardcat','doge','grumpycat','mewingcat','chillguy','angrycat','smartguy','hecker','boxingcat','ricardo','calmdog','battlecat','crazydavecat','crazedbattlecat','morsecat','rubikcat','supremearbiter','sans','drivercat','gigachad']);
const _footY=f=>f.y+f.size*1.28+6, _footY2=f=>_footY(f)+(f.type==='screamcat'?34:FOOT_OWN.has(f.type)?22:0);   // Scream Cat: số dame to dưới chân → dấu địch gắn (karma…) lùi thêm
const _hpCol=p=>p>0.55?'#3ecf5a':p>0.28?'#ffab2e':'#ff4d4d';
function _drawUnitHpBar(u){
  _arPin(u);   // 🗿 quân triệu hồi đang là tượng: ghim lại đúng chỗ trước khi vẽ
  const sz=u.size;
  const k=Math.max(0.55, Math.min(1, sz/50));       // hệ số thu nhỏ theo cỡ avatar
  if(u._hpTrail===undefined) u._hpTrail=u.hp;
  if(u._hpTrail>u.hp) u._hpTrail-=Math.max(1.5,(u._hpTrail-u.hp)*0.10);
  if(u._hpTrail<u.hp) u._hpTrail=u.hp;
  ctx.save(); _hpBarPaint(u.x, Math.max(6,u.y-sz-19*k-(u.hpBarDy||0)), sz*HP_BAR_W*0.9, Math.max(4.5,HPB_H*0.85*k), {hp:u.hp, max:u.maxHp, trail:u._hpTrail, col:_hpCol(u.hp/u.maxHp), num:HPB_NUM*0.9*k});
  ctx.restore();
}
// 🖼️ Ô CHỮ NHẬT PHỦ KÍN CẢ KHUNG NHÌN (toạ độ world). Mọi hiệu ứng "loá cả màn hình" (chớp trắng Flower Cat,
// vùng sáng bừng, chấn động sàn...) phải tô theo ô này, KHÔNG phải tô 0,0,W,H. Từ lúc 1vs1 có camera, canvas
// rộng hơn sàn rất nhiều: tô đúng W×H thì thấy rõ một MẢNG CHỮ NHẬT sáng nằm giữa nền xanh, lộ ngay là hiệu ứng
// chỉ tác động một vùng. Nhân rộng 1.9× để lúc đang zoom/xoay (flowerZoom) 4 mép vẫn không bao giờ lọt vào khung.
function _fxCoverRect(mul){
  const m=mul||1.9;   // 1.9 cho hiệu ứng vẽ trong lúc đang zoom/xoay; hiệu ứng không xoay thì truyền ~1.05 cho rẻ
  const z=_camZ||1;
  const hw=((_viewW||W)/(2*z))*m, hh=((_viewH||H)/(2*z))*m;
  let cx=W/2, cy=H/2;
  try { if(_camActive()){ cx=_camX; cy=_camY; } } catch(_e){}
  return [cx-hw, cy-hh, hw*2, hh*2];
}
// 🖼️ cạnh sàn kiểu CŨ (bản CSS .arena-wrap trước đây), vẽ trong world nên trượt theo camera.
// ⚡ BAKE 1 LẦN ra bitmap rồi mỗi frame chỉ blit: cạnh sàn đứng yên trong world, mà stroke rounded-rect
// kèm shadowBlur=32 mỗi frame là một trong những thứ đắt nhất của cả vòng vẽ (đo được ~2.6ms/frame cho
// nhóm shadowBlur). Bitmap giữ NGUYÊN từng pixel nên nhìn không khác gì bản vẽ trực tiếp.
function _buildArenaEdge(){
  const u=W/480;
  _edgeM=Math.ceil(48*u);                                   // chừa lề cho vòng ngoài cùng + bóng đổ
  const cw=Math.ceil((W+_edgeM*2)*_ARENA_SS), ch=Math.ceil((H+_edgeM*2)*_ARENA_SS);
  _edgeCache=document.createElement('canvas'); _edgeCache.width=cw; _edgeCache.height=ch;
  const g=_edgeCache.getContext('2d');
  g.scale(_ARENA_SS,_ARENA_SS);
  g.translate(_edgeM,_edgeM);                               // gốc = góc trên-trái SÀN, y hệt hệ world
  const AT=_AT(), RG=AT.ring; const rings=[ {o:1.5*u, w:3*u, c:RG[0]}, {o:4.8*u, w:2.6*u, c:RG[1]}, {o:8.6*u, w:4.4*u, c:RG[2]}, {o:12.2*u, w:1.6*u, c:RG[3], glow:true} ];   // 🏟️ màu theo sân   // 🖼️ viền NẠM: khe tối · vạch sáng lavender · dải đá tím · đường phát sáng tím-xanh ngoài cùng
  g.lineJoin='round';
  rings.forEach((r,i)=>{
    g.beginPath();
    const rad=FLOOR_R*u+r.o;   // bo góc khớp mặt sân
    if(g.roundRect) g.roundRect(-r.o,-r.o, W+r.o*2, H+r.o*2, rad);
    else g.rect(-r.o,-r.o, W+r.o*2, H+r.o*2);
    g.lineWidth=r.w; g.strokeStyle=r.c;
    if(r.glow){ g.shadowColor=RG[4]; g.shadowBlur=14*u; }   // đường ngoài cùng phát sáng → tấm sân như tách khỏi nền trời
    g.stroke();
    g.shadowColor='transparent'; g.shadowBlur=0; g.shadowOffsetY=0;
  });
  // 💠 hạt đá quý hình thoi ở 4 góc + giữa mỗi cạnh (nằm trên dải đá tím)
  const o=8.6*u, P=[[-o,-o],[W+o,-o],[-o,H+o],[W+o,H+o],[W/2,-o],[W/2,H+o],[-o,H/2],[W+o,H/2]];
  P.forEach(([x,y],i)=>{ const r=(i<4?6.5:4.5)*u; g.save(); g.translate(x,y); g.shadowColor=AT.crysGlow; g.shadowBlur=10*u;
    const gr=g.createLinearGradient(-r,-r,r,r); gr.addColorStop(0,AT.crys[0]); gr.addColorStop(0.5,AT.crys[1]); gr.addColorStop(1,AT.crys[2]); g.fillStyle=gr;
    g.beginPath(); g.moveTo(0,-r); g.lineTo(r,0); g.lineTo(0,r); g.lineTo(-r,0); g.closePath(); g.fill(); g.shadowBlur=0; g.strokeStyle='#1a1436'; g.lineWidth=1*u; g.stroke(); g.restore(); });
}
function _camDrawArenaEdge(){ ctx.save(); _floorHoleClip(); try{ _camDrawArenaEdge0(); } finally { ctx.restore(); } _cdvFloorRim(); }   // 🕳️ viền cũng là sàn: lỗ sàn xuyên qua viền
function _camDrawArenaEdge0(){
  if(bxIsle) return;   // 🏝️ rào viền đã biến mất cùng sân
  if(_sxUt()) return;   // 💀 Undertale: viền đá ẩn, khung trắng vẽ trong _floorDraw
  if(_rfOn()) return;   // 👁️ Friend Raid: sân tròn, viền vẽ trong _rfFloor
  if(!_edgeCache) _buildArenaEdge();
  const M=_edgeM, S=_ARENA_SS, t=M+Math.ceil(40*(W/480)); // dày dải = lề ngoài + phần bóng loang vào trong
  const dh=H+M*2, dw=W+M*2;
  if((Object.keys(_gcEdgeSeg).length || _gcEdgeGaps.length) && (!_gcEdgeBroken || _gcEdgeBroken.src!==_edgeCache)) _gcEdgeRebake();
  const src=(_gcEdgeBroken && _gcEdgeBroken.src===_edgeCache && (Object.keys(_gcEdgeSeg).length || _gcEdgeGaps.length)) ? _gcEdgeBroken.c : _edgeCache;   // 🗿💥 viền đã bị Gigachad phá
  const blit=(x,y,w,h)=>ctx.drawImage(src,(x+M)*S,(y+M)*S,w*S,h*S, x,y,w,h);
  blit(-M,-M, dw, t);                 // dải trên
  blit(-M, H+M-t, dw, t);             // dải dưới
  blit(-M, -M+t, t, dh-t*2);          // dải trái
  blit(W+M-t, -M+t, t, dh-t*2);       // dải phải
  if(gcEdgeBrk.length) _gcEdgeShardsDraw();
}
