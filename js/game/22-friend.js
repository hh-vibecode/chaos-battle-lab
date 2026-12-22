// ==================== 🐈‍⬛ FRIEND ====================
// • NUỐT ĐẠN (bị động): mỗi viên đạn của địch chạm vào có 20% bị nuốt — đạn biến mất, Friend hồi đúng số dame
//   viên đạn đó lẽ ra gây ra. Hoạt cảnh nuốt 3 khung.
// • LAO XUYÊN mỗi 2s (trùng lượt tắt đèn thì bỏ): hoá bóng đen lao xuyên qua địch rồi rút về, TẤT CẢ gói trong 0.3s. Gây 100, miễn nhiễm mọi
//   sát thương lúc đang lao. Điểm rút về = chỗ cũ CỘNG quãng nó lẽ ra đã tự đi trong 0.3s đó, và trả lại nguyên
//   vận tốc cũ → nhìn như nó vẫn đang đi bình thường, chỉ chớp một cái.
// • ĐÁNH DẤU địch còn ≤70% máu (hiện mắt + bật nhạc theme) → bỏ lướt, chỉ còn BÓNG ĐÊM mỗi 5s: cả sàn tối đen 1.5s
//   (trận đóng băng), chỉ thấy khuôn mặt mèo hiện ra ngoạm địch, 200 sát thương. Sáng lại thì mọi thứ đi tiếp
//   từ ĐÚNG vị trí trước lúc tối (vì cả trận đứng yên trong lúc đó).
const FR_MARK_HP=0.70;   // (cũ — không dùng nữa)
const FR_MARK_DMG=400;   // Friend gây ĐỦ 400 dame (cộng dồn) → đánh dấu địch gần nhất, chuyển hẳn sang tắt đèn cắn
const FR_CD=Math.round(2*60*GAME_SPEED*TIME_SCALE), FR_NIGHT_CD=Math.round(5*60*GAME_SPEED*TIME_SCALE), FR_DASH_T=18, FR_DASH_DMG=100, FR_SWALLOW_P=0.2;
// ↑ lướt 2s/lần (chưa đánh dấu); đã đánh dấu thì chỉ tắt đèn cắn, 5s THẬT/lần (tính từ lúc bắt đầu lượt này tới lượt sau)
const FR_BITE_HEAL=50;   // 🦷 mỗi cú cắn: +50 máu (anh 20/12: bỏ giảm hồi chiêu theo số lần cắn)
const FR_NIGHT_T=135, FR_NIGHT_DMG=200, FR_SWALLOW_T=18;   // bóng đêm 2.25s thật (135 frame)
// 🕐 các pha của bóng đêm tính theo GIÂY THẬT rồi quy ra tỉ lệ p (0→1):
//    0 → 0.15s tối dần · 0.15 → 0.75s Friend trườn tới sau lưng · 0.75 → 1.75s CHỒM NGOẠM (đúng 1s) · 1.75 → 2.25s lùi vào bóng tối
const FR_P_SNEAK0=0.15/2.25, FR_P_SNEAK1=0.75/2.25, FR_P_CHOMP1=1.75/2.25, FR_P_BITE=1.05/2.25;   // cú cắn gây dame ở giây 1.05
// 👁️ CHÂN THÂN của Friend — spritesheet user gửi (5×2 = 10 khung), đã cắt theo KHUNG CHUNG và căn 2 hàng về
// cùng mặt đất (hàng dưới vốn lệch 64px so với hàng trên) nên chạy liền không giật. Dải ngang 10 khung × 256×300.
const FR_TRUE_IMG=new Image(); FR_TRUE_IMG.src='assets/img/friend/FR_TRUE_IMG.webp';
const FR_TRUE_N=10, FR_TRUE_FW=208, FR_TRUE_FH=300, FR_TRUE_TPF=5;   // 5 tick/khung = 12 khung/giây
// 🧽 viền XANH LÁ (phông xanh sót lúc tách nền) đã khử: kéo kênh G về bằng max(R,B) + xoá pixel mép còn xanh đặc.
// 😶 vị trí + cỡ KHUÔN MẶT từng khung (tỉ lệ theo khung) — đo bằng cụm pixel sáng trên thân đen, để lúc tối lại chỉ soi đúng mặt
const FR_TRUE_FACES=[[0.289, 0.507, 0.327], [0.314, 0.498, 0.397], [0.311, 0.515, 0.19], [0.306, 0.504, 0.19], [0.304, 0.487, 0.193], [0.304, 0.451, 0.163], [0.377, 0.45, 0.167], [0.388, 0.445, 0.183], [0.384, 0.441, 0.183], [0.353, 0.435, 0.217]];   // (sheet mới 12bde2d4… — cắt theo đường ít pixel nhất vì các khung dính nhau)
// 🥚 EASTER EGG: cú ngoạm trong bóng đêm GIẾT CHẾT địch → bóng tối KHÔNG tan, sét đánh + loé sáng, chân thân hiện ra
// trong màn đêm và cứ thế chuyển động mãi. Không zoom thắng, không gì cả — hết cảnh là hết.
let frEgg=null;   // {owner,t}
let _frSongSfx=null;      // 🎵 nhạc theme Friend — chạy SUỐT tới hết trận (kể cả Friend chết / hết trận / cảnh chân thân),
                          //    chỉ tắt khi thoát ra menu hoặc vào trận mới (stopAllBattleMusic không truyền keepFr)
let _frThunderSfx=null;   // tiếng sét cảnh chân thân — tắt trong stopAllBattleMusic()
const FR_EGG_CHEW=40, FR_EGG_REVEAL=153;   // 0.67s sau cú ngoạm chết thì nhai nuốt (1.80s = 108 tick) → nhai xong +5 tick → sét
let _frBiteSilent=false;   // đang gây dame cú ngoạm bóng đêm / cú lướt → bỏ tiếng hit mặc định (2 cú này có tiếng riêng)
let frSeq=null;   // {owner,target,t} — chuỗi bóng đêm đang chạy (tick ở tầng loop, xem _frSeqTick)
// bản TÔ ĐEN của sprite (cùng khuôn sticker) — dáng bóng đêm lúc lao xuyên
// 🧊 ĐÓNG BĂNG giữ nguyên hình con meme (không biến thành tảng băng): cả thân phủ màu xanh trắng lạnh buốt, lốm đốm
// tuyết bám dày ở chỗ này chỗ kia (kiểu mặt người bị đóng băng trong ảnh mẫu), mép thân có thêm một lớp băng mỏng.
// Cả 2 lớp bake 1 lần/ảnh rồi dùng lại.
function _iceMask(img){
  if(img._iceTint) return img._iceTint;
  const src=_stickerMask(img);
  const c=document.createElement('canvas'); c.width=src.width; c.height=src.height;
  const g=c.getContext('2d'); g.drawImage(src,0,0);
  g.globalCompositeOperation='source-atop';
  // nền lạnh: xanh nhạt pha trắng, sáng dần lên phía trên
  const lg=g.createLinearGradient(0,0,0,c.height); lg.addColorStop(0,'#eef9ff'); lg.addColorStop(0.55,'#b9e2fb'); lg.addColorStop(1,'#8cc8ef');
  g.fillStyle=lg; g.globalAlpha=0.78; g.fillRect(0,0,c.width,c.height);
  // tuyết bám lốm đốm: nhiều đốm trắng to nhỏ, dày chỗ mỏng chỗ (chỉ nằm trên thân nhờ source-atop)
  const n=Math.round(c.width*c.height/140);
  for(let i=0;i<n;i++){
    const x=Math.random()*c.width, y=Math.random()*c.height, r=0.6+Math.random()*Math.max(1.5,c.width/90);
    g.globalAlpha=0.25+Math.random()*0.55; g.fillStyle=Math.random()<0.75?'#ffffff':'#dff3ff';
    g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill();
  }
  img._iceTint=c; return c;
}
// lớp băng mỏng bám quanh MÉP thân: nở bóng thân ra vài px theo 8 hướng rồi khoét đúng phần thân gốc → còn lại
// đúng một viền quanh hình, tô trắng xanh lởm chởm
function _iceRim(img){
  if(img._iceRim) return img._iceRim;
  const src=_stickerMask(img);
  const pad=Math.max(3, Math.round(Math.max(src.width,src.height)*0.022));
  const c=document.createElement('canvas'); c.width=src.width+pad*2; c.height=src.height+pad*2;
  const g=c.getContext('2d');
  for(let k=0;k<12;k++){ const a=k/12*Math.PI*2; g.drawImage(src, pad+Math.cos(a)*pad, pad+Math.sin(a)*pad); }
  g.globalCompositeOperation='source-in'; g.fillStyle='#e8f7ff'; g.fillRect(0,0,c.width,c.height);
  g.globalCompositeOperation='destination-out'; g.drawImage(src,pad,pad);
  // lởm chởm: khoét ngẫu nhiên vài chỗ cho viền không đều như băng thật
  const n=Math.round((c.width+c.height)*0.6);
  for(let i=0;i<n;i++){ g.beginPath(); g.arc(Math.random()*c.width, Math.random()*c.height, pad*(0.3+Math.random()*0.5), 0, Math.PI*2); g.fill(); }
  g.globalCompositeOperation='source-atop'; g.fillStyle='rgba(150,210,245,0.5)'; g.fillRect(0,c.height*0.55,c.width,c.height);
  img._iceRim={cv:c, pad}; return img._iceRim;
}
function _frDarkMask(img){
  if(img._frDark) return img._frDark;
  const src=_stickerMask(img);
  const c=document.createElement('canvas'); c.width=src.width; c.height=src.height;
  const g=c.getContext('2d'); g.drawImage(src,0,0);
  g.globalCompositeOperation='source-atop'; g.fillStyle='#07030d'; g.fillRect(0,0,c.width,c.height);
  img._frDark=c; return c;
}
// nuốt 1 viên đạn: hồi đúng số dame viên đạn đó
function _frSwallow(f, dmg){
  const amt=Math.max(0,Math.round(dmg||0));
  f.hp=Math.min(f.maxHp, f.hp+amt);
  _healFloat(f.x,f.y,f.size,amt,f); _healSfx(amt);
  f._frSwallowT=FR_SWALLOW_T;
  floatTexts.push({x:f.x,y:f.y-f.size-24,text:'😋 GULP',color:'#b388ff',life:36,big:true});
}
// chạy trong update() TRƯỚC khi xét choáng — lao xuyên/ rút về không được kẹt giữa chừng
function _frTick(f){
  if(f.dead) return;
  if((f._frSwallowT||0)>0) f._frSwallowT--;
  // ⏱️ HỒI CHIÊU TÍNH TỪ LÚC CHIÊU XONG: đang lướt thì đồng hồ lướt đứng yên; bóng đêm đóng băng cả trận nên đồng hồ cắn cũng đứng yên
  if(!frSeq){ if(f._frCD!==undefined && !((f._frDashT||0)>0)) f._frCD--; if(f._frNightCD!==undefined) f._frNightCD--; }
  // ── đang lao xuyên ──
  if((f._frDashT||0)>0){
    const el=FR_DASH_T-f._frDashT;                    // tick đã trôi qua
    const half=FR_DASH_T/2;
    // điểm "nhà" TRÔI THEO vận tốc cũ → rút về đúng chỗ nó lẽ ra đang đứng nếu không hề lao đi
    const hx=f._frHomeX+f._frVx*(el+1), hy=f._frHomeY+f._frVy*(el+1);
    let px,py;
    if(el<half){ const u=(el+1)/half; const e=u*u;            // lao ra: tăng tốc
      px=f._frHomeX+(f._frEndX-f._frHomeX)*e; py=f._frHomeY+(f._frEndY-f._frHomeY)*e; }
    else { const u=(el+1-half)/half; const e=1-(1-u)*(1-u);   // rút về: chậm dần vào đúng chỗ
      px=f._frEndX+(hx-f._frEndX)*e; py=f._frEndY+(hy-f._frEndY)*e; }
    f.x=px; f.y=py;
    (f._frTrail=f._frTrail||[]).push({x:px,y:py,t:tick});
    // xuyên qua mục tiêu: 100 dame, 1 lần mỗi lượt lao
    const t=f._frDashTarget;
    if(!f._frDashHit && t && !t.dead && Math.hypot(t.x-px,t.y-py) < t.size+f.size*0.6){
      f._frDashHit=true;
      // 💨 tiếng riêng lúc lướt đâm trúng — tắt tiếng hit mặc định của cú này cho khỏi chồng 2 tiếng
      playSample('fr_dash',1.0);
      _frBiteSilent=true;
      try{ t.takeDamage(FR_DASH_DMG, f); } finally { _frBiteSilent=false; }
      addShake(6,9);
    }
    f._frDashT--;
    if(f._frDashT<=0){ f.x=hx; f.y=hy; f.vx=f._frVx; f.vy=f._frVy; f._frCD=FR_CD; }   // trả nguyên vận tốc cũ → đi tiếp như thường; lướt XONG mới bắt đầu đếm 2s hồi
    return;
  }
  if(f._introLock>0) return;
  // ── đánh dấu địch dưới 50% máu ──
  // 👁️ gây đủ 400 dame → đánh dấu địch gần nhất (con bị dấu chết thì tự dấu con kế tiếp) — không còn xét máu đối thủ
  if((f._frDealt||0)>=FR_MARK_DMG && !fighters.some(o=>o._frMarked===f && !o.dead)){ const o=_sdFoe(f); if(o){ o._frMarked=f;
      f._frNightCD=Math.min(f._frNightCD??30, 30);   // vừa đánh dấu → ~0.5s sau là tắt đèn cắn luôn
      // 🎵 địch vừa bị đánh dấu → bật nhạc theme Friend (lặp, chạy tới hết trận). Nằm trong danh sách tắt chung.
      if(!f._frMusic){
        const _a=AUDIO_SAMPLES['fr_song']?.cloneNode();
        if(_a){ _a.loop=true; _a.volume=1; _registerBgMusic(_a,1); if(!_playLoud(_a,1.04)) _mixRoute(_a); _a.play().catch(()=>{}); f._frMusic=_a; _frSongSfx=_a; }
      }
      floatTexts.push({x:o.x,y:o.y-o.size-26,text:'👁️ MARKED',color:'#b388ff',life:60,big:true});
  } }
  // ⏱️ LỊCH CHIÊU:
  //   • chưa ai bị đánh dấu → chỉ LƯỚT XUYÊN, 2s/lần (lượt đầu đúng 1.5s kể từ vào trận)
  //   • có địch bị đánh dấu (còn ≤70% máu) → BỎ HẲN lướt, chỉ còn TẮT ĐÈN CẮN, 5s/lần (lượt đầu ~0.5s sau khi đánh dấu)
  if(f._frCD===undefined) f._frCD=Math.max(0, 90-(FIRST_ATTACK_CD.friend??60));
  if(frSeq) return;
  if(f._isHardCC()) return;   // 🎵💫 đang choáng / bị Rick Roll khoá nhảy: KHÔNG tung chiêu mới (chiêu đang dở ở trên vẫn chạy nốt)
  const marked=fighters.find(o=>o._frMarked===f && !o.dead);
  if(marked){
    if(f._frNightCD===undefined) f._frNightCD=30;
    if(f._frNightCD>0) return;
    // bóng đêm đóng băng cả trận (đồng hồ này đứng yên theo) → đặt ĐỦ 5s: bóng đêm tan xong mới bắt đầu đếm
    f._frNightCD=FR_NIGHT_CD;
    frSeq={owner:f, target:marked, t:FR_NIGHT_T, bit:false, fx0:f.x};   // fx0: chỗ Friend đứng lúc CHƯA tắt đèn
    battleFreezeTimer=Math.max(battleFreezeTimer, FR_NIGHT_T);
    return;
  }
  if(f._frCD>0) return;
  const e=_sdFoe(f); if(!e){ f._frCD=10; return; }
  f._frHomeX=f.x; f._frHomeY=f.y; f._frVx=f.vx; f._frVy=f.vy;
  const a=Math.atan2(e.y-f.y, e.x-f.x);
  const reach=Math.hypot(e.x-f.x,e.y-f.y)+e.size+f.size+30;          // lao QUA hẳn người địch
  f._frEndX=Math.max(f.size,Math.min(W-f.size, f.x+Math.cos(a)*reach));
  f._frEndY=Math.max(f.size,Math.min(H-f.size, f.y+Math.sin(a)*reach));
  f._frDashT=FR_DASH_T; f._frDashHit=false; f._frDashTarget=e; f._frTrail=[];
}
// 🦷 VẾT GẶM (kiểu meme con cá mặt trăng bị gặm): mỗi cú ngoạm trong bóng tối khoét 1 miếng tròn KHUYẾT vào mép thân
// phía sau lưng, mép răng lởm chởm, viền đỏ thẫm như thịt. Cắn nhiều phát thì các miếng lấn dần vào trong, 4-5 phát
// là mất cỡ nửa người. Toạ độ lưu theo KHUNG ẢNH (0..1 trong hộp crop) nên quay mặt kiểu gì vết vẫn dính đúng chỗ.
// 🩸 RĂNG FRIEND DÍNH MÁU: sau mỗi cú cắn, mọi ảnh của Friend (dáng thường + dáng cắn) có răng loang máu, máu nhỏ giọt từ chân
//    răng xuống, vài mảnh thịt nhỏ dính kẽ răng — càng cắn nhiều càng đẫm (lv 1..6). Răng = điểm ảnh TRẮNG nằm SÂU trong thân
//    (không phải viền sticker trắng ở mép). Dựng 1 lần cho mỗi ảnh × mỗi mức, rồi dùng lại.
function _frBloody(img,lv){
  if(!img || !img.complete || !(img.naturalWidth||img.width)) return img;
  const key='_frBl'+lv; if(img[key]) return img[key];
  const w=img.naturalWidth||img.width, h=img.naturalHeight||img.height, c=document.createElement('canvas'); c.width=w; c.height=h;
  const x=c.getContext('2d'); x.drawImage(img,0,0);
  let D; try{ D=x.getImageData(0,0,w,h); }catch(e){ return img; }
  const px=D.data, rr=Math.max(5,Math.round(w*0.055)), A=(xx,yy)=>(xx<0||yy<0||xx>=w||yy>=h)?0:px[(yy*w+xx)*4+3];
  const teeth=new Uint8Array(w*h); let z=lv*7919+w; const rnd=()=>{ z=(z*16807)%2147483647; return z/2147483647; };
  for(let yy=Math.round(h*0.35);yy<h;yy++) for(let xx=0;xx<w;xx++){ const i=(yy*w+xx)*4;   // răng chỉ ở nửa dưới mặt
    if(px[i+3]<200 || px[i]<190 || px[i+1]<190 || px[i+2]<190) continue;
    let deep=true; for(let k=0;k<8;k++){ const a=k*Math.PI/4; if(A(Math.round(xx+Math.cos(a)*rr),Math.round(yy+Math.sin(a)*rr))<200){ deep=false; break; } }
    if(deep) teeth[yy*w+xx]=1; }
  // loang máu trên răng: nhiễu đốm, độ phủ tăng theo lv; chân răng (phía dưới) đậm hơn
  const cell=Math.max(4,Math.round(w*0.03)), gw=Math.ceil(w/cell)+2, gh=Math.ceil(h/cell)+2, G=new Float32Array(gw*gh).map(()=>rnd());
  const nz=(xx,yy)=>{ const fx=xx/cell, fy=yy/cell, ix=fx|0, iy=fy|0, tx=fx-ix, ty=fy-iy, a=G[iy*gw+ix], b=G[iy*gw+ix+1], cc=G[(iy+1)*gw+ix], d=G[(iy+1)*gw+ix+1];
    return (a+(b-a)*tx)*(1-ty)+(cc+(d-cc)*tx)*ty; };
  const cov=0.1+0.1*lv, edges=[];
  for(let yy=0;yy<h;yy++) for(let xx=0;xx<w;xx++){ if(!teeth[yy*w+xx]) continue; const i=(yy*w+xx)*4;
    const below=yy+1<h && teeth[(yy+1)*w+xx], nearTip=!below || (yy+3<h && !teeth[(yy+3)*w+xx]);
    if(!below) edges.push([xx,yy]);
    const n=nz(xx,yy)+(nearTip?0.18:0);
    if(n>1-cov){ const k=Math.min(1,(n-(1-cov))*4)*0.9; px[i]=px[i]*(1-k)+150*k; px[i+1]=px[i+1]*(1-k)+8*k; px[i+2]=px[i+2]*(1-k)+20*k; } }
  x.putImageData(D,0,0);
  // giọt máu chảy từ chân răng xuống
  x.lineCap='round';
  for(const [ex,ey] of edges){ if(rnd()>0.035*lv) continue; const L=(4+rnd()*8)*lv*(w/700)*2, ww=Math.max(1.2,w*(0.004+rnd()*0.005)), r=ww*0.95, yb=ey+L;   // dòng máu thật: gốc phình, thân thon, đuôi giọt tròn có ánh bóng
    const gr=x.createLinearGradient(ex-ww*1.6,0,ex+ww*1.6,0); gr.addColorStop(0,'#4a0000'); gr.addColorStop(0.45,'#b01010'); gr.addColorStop(1,'#3d0000');
    x.fillStyle=gr; x.beginPath(); x.moveTo(ex-ww*1.9,ey); x.quadraticCurveTo(ex-ww*0.6,ey+Math.min(L,ww*1.6)*0.35,ex-ww*0.55,ey+Math.min(L,ww*3));
    x.lineTo(ex-ww*0.42,yb-r*0.6); x.arc(ex,yb,r,Math.PI*1.12,Math.PI*1.88,true); x.lineTo(ex+ww*0.55,ey+Math.min(L,ww*3)); x.quadraticCurveTo(ex+ww*0.6,ey+Math.min(L,ww*1.6)*0.35,ex+ww*1.9,ey); x.closePath(); x.fill();
    x.fillStyle='rgba(255,170,170,0.35)'; x.beginPath(); x.ellipse(ex-r*0.35,yb-r*0.3,r*0.28,r*0.42,-0.3,0,Math.PI*2); x.fill(); }
  // vụn thịt dính kẽ răng (từ lần cắn thứ 2)
  if(lv>=2){ const T=[]; for(let k=0;k<4000 && T.length<lv*2;k++){ const xx=(rnd()*w)|0, yy=(rnd()*h)|0; if(teeth[yy*w+xx]) T.push([xx,yy]); }
    for(const [mx,my] of T){ const r=w*(0.008+rnd()*0.01);
      x.fillStyle='#7a0f1a'; x.beginPath(); x.ellipse(mx,my,r*1.3,r,rnd()*3,0,Math.PI*2); x.fill();
      x.fillStyle='#c4485a'; x.beginPath(); x.ellipse(mx-r*0.3,my-r*0.25,r*0.6,r*0.4,rnd()*3,0,Math.PI*2); x.fill(); } }
  if(img._crop) c._crop=img._crop; if(img._noMask) c._noMask=img._noMask;
  return img[key]=c;
}
// 🩹 (anh 28/11) hồi sinh → trả lại ngoại hình nguyên vẹn: xoá mọi vết khoét (_biteHoles) + bản ảnh khuyết đã dựng sẵn
function _restoreLook(u){ if(!u) return; u._biteHoles=[]; if(u._biteCache) u._biteCache.clear(); }
function _frAddBite(u){
  if(!u || u.dead) return;
  const n=(u._biteHoles||(u._biteHoles=[])).length;
  if(n>=7) return;
  // phía LƯNG trong khung ảnh = phía ngược hướng mặt GỐC của ảnh — không đổi dù sprite đang lật hay không, nên mọi vết cắn luôn
  // nằm cùng 1 phía (trước đây tính theo hướng đang quay lúc bị cắn → vết lúc ở trước mặt lúc ở sau lưng, nhảy qua lại khi phát GIF)
  const side = (u.facingDefault==='left') ? 1 : -1;
  u._biteHoles.push({ x:0.5+side*(0.5-0.09*n)+(Math.random()-0.5)*0.04, y:0.3+Math.random()*0.42,
                      r:0.23+Math.random()*0.06, sd:Math.random()*99 });
}
function _bitePath(g,cx,cy,R,sd){
  g.beginPath();
  const N=26;
  for(let i=0;i<=N;i++){
    const a=i/N*Math.PI*2;
    const tooth=(i%2) ? -R*0.09 : 0;                                   // răng cưa nhỏ dọc mép cắn
    const rr=R*(1+0.07*Math.sin(a*5+sd)+0.05*Math.sin(a*9+sd*2))+tooth;
    const x=cx+Math.cos(a)*rr, y=cy+Math.sin(a)*rr;
    i?g.lineTo(x,y):g.moveTo(x,y);
  }
  g.closePath();
}
// 🔨 (anh 04/12) BỊ CHEEMS GÕ: mỗi cú gõ đầu LÕM sâu thêm ở GIỮA (như meme Cheems gõ chày: đỉnh đầu bị nện tụt xuống).
//    Bản ảnh biến dạng dựng 1 lần cho mỗi mức lõm (ép từng cột ảnh xuống theo đường cong chuông quanh giữa khung), viền + nháy đỏ dùng chung bản này.
const CH_DENT_MAX=12, CH_DENT_STEP=0.025;   // tối đa 12 nấc · mỗi nấc tụt 2.5% chiều cao khung ở chính giữa (max 30%)
function _chDentMask(u,base,img){
  const lv=Math.min(CH_DENT_MAX,u._chDent|0); if(lv<=0) return base;
  if(!u._chDentCache) u._chDentCache=new Map();
  const hit=u._chDentCache.get(img); if(hit && hit.lv===lv && hit.base===base) return hit.cv;
  const W0=base.width, H0=base.height, cv=document.createElement('canvas'); cv.width=W0; cv.height=H0; const g=cv.getContext('2d');
  const cr=img._crop||{sx:0,sy:0,sw:W0,sh:H0};
  const cells=((img._frames||1)>1) ? Array.from({length:img._frames},(_,k)=>{ const fw=W0/img._cols, fh=H0/img._rows; return {sx:(k%img._cols)*fw, sy:Math.floor(k/img._cols)*fh, sw:fw, sh:fh}; }) : [cr];
  if(cells.length===1 && (cr.sx>0||cr.sy>0||cr.sw<W0||cr.sh<H0)) g.drawImage(base,0,0);   // ngoài khung cắt giữ nguyên
  for(const c of cells){ const D=lv*CH_DENT_STEP*c.sh, sig=c.sw*0.16, cx=c.sx+c.sw/2, st=Math.max(1,Math.round(c.sw/160));
    g.clearRect(c.sx,c.sy,c.sw,c.sh);
    for(let x=c.sx; x<c.sx+c.sw; x+=st){ const w=Math.min(st,c.sx+c.sw-x), d=D*Math.exp(-(((x+w/2-cx)/sig)**2));
      g.drawImage(base, x,c.sy,w,c.sh, x,c.sy+d,w,c.sh-d); } }   // cột giữa bị ép xuống (đỉnh đầu tụt), chân giữ nguyên
  cv._noMask=true; cv._frames=img._frames; cv._cols=img._cols; cv._rows=img._rows;
  u._chDentCache.set(img,{lv,base,cv}); return cv;
}
// ảnh THÂN đang vẽ sau mọi vết: Friend gặm (khuyết) → Cheems gõ (lõm). raw=true: chưa vết nào thì trả ảnh gốc (cho viền / bóng)
function _bodyMask(u,img,raw){ const bit=(u._biteHoles&&u._biteHoles.length); if(!bit && !(u._chDent>0)) return raw?img:_stickerMask(img);
  return _chDentMask(u, bit?_biteMask(u,img):_stickerMask(img), img); }
// 💥 chữ BONK! mỗi cú Cheems gõ trúng — chày càng to chữ càng to
const chBonks=[];
function _chBonkDraw(){
  for(let i=chBonks.length-1;i>=0;i--){ const b=chBonks[i], a=tick-b.t0; if(a<0||a>36){ chBonks.splice(i,1); continue; }
    const u=a/36, pop=a<5?0.4+0.9*(a/5):a<9?1.3-0.3*((a-5)/4):1, fs=Math.round(b.fs*pop), y=b.y-u*b.fs*0.9;
    ctx.save(); ctx.globalAlpha=u<0.7?1:1-(u-0.7)/0.3; ctx.translate(b.x,y); ctx.rotate(b.rot);
    ctx.font=`900 ${fs}px Anton, Impact, sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
    ctx.lineWidth=fs*0.28; ctx.strokeStyle='#1a1a1a'; ctx.strokeText('BONK!',0,0);
    ctx.fillStyle='#ffd23f'; ctx.fillText('BONK!',0,0);
    ctx.lineWidth=Math.max(1,fs*0.05); ctx.strokeStyle='#fff6c8'; ctx.strokeText('BONK!',0,-fs*0.04);
    ctx.restore(); }
}
function _biteMask(u,img){
  const src=_stickerMask(img);
  if(!u._biteCache) u._biteCache=new Map();
  const hit=u._biteCache.get(img);
  if(hit && hit.n===u._biteHoles.length) return hit.cv;
  const cv=document.createElement('canvas'); cv.width=src.width; cv.height=src.height;
  const g=cv.getContext('2d'); g.drawImage(src,0,0);
  const cr=img._crop||{sx:0,sy:0,sw:src.width,sh:src.height};
  // 🎞️ ảnh động dạng sprite-sheet (vd GIF kêu than Depressed Cat): khoét đúng vết đó vào TỪNG khung → phát GIF vẫn còn vết cắn
  const cells=((img._frames||1)>1) ? Array.from({length:img._frames},(_,k)=>{ const fw=src.width/img._cols, fh=src.height/img._rows; return {sx:(k%img._cols)*fw, sy:Math.floor(k/img._cols)*fh, sw:fw, sh:fh}; }) : [cr];
  for(const h of u._biteHoles) for(const cr of cells){
    g.save(); g.beginPath(); g.rect(cr.sx,cr.sy,cr.sw,cr.sh); g.clip();   // chỉ khoét TRONG khung đó — không lấn sang mép khung bên cạnh của sprite-sheet (gây vết cắn nhảy 2 bên khi GIF chạy)
    const cx=cr.sx+h.x*cr.sw, cy=cr.sy+h.y*cr.sh, R=h.r*cr.sw;
    g.globalCompositeOperation='destination-out'; _bitePath(g,cx,cy,R,h.sd); g.fill();       // khoét miếng
    g.globalCompositeOperation='source-atop';                                                 // viền thịt đỏ thẫm quanh vết
    g.lineWidth=R*0.2; g.strokeStyle='rgba(110,10,14,0.85)'; _bitePath(g,cx,cy,R*1.04,h.sd); g.stroke();
    g.lineWidth=R*0.07; g.strokeStyle='rgba(200,40,40,0.7)'; _bitePath(g,cx,cy,R*1.01,h.sd); g.stroke();
    g.restore();
  }
  cv._noMask=true; cv._frames=img._frames; cv._cols=img._cols; cv._rows=img._rows;   // viền team cũng dựng theo hình ĐÃ KHUYẾT
  u._biteCache.set(img,{n:u._biteHoles.length, cv});
  return cv;
}
// chuỗi bóng đêm — tick ở tầng loop (updateShake) vì battleFreezeTimer đóng băng hết update() của fighters
function _frSeqTick(){
  if(frEgg){
    frEgg.t++;
    // 🥚 NHỊP CẢNH: vỡ mảnh (0) → 0.67s sau nhai nuốt (file riêng, to thêm 30%) → nhai xong thì sét + chân thân
    if(frEgg.t===FR_EGG_CHEW) playSample('fr_chew',1.3);
    if(frEgg.t===FR_EGG_REVEAL){   // ⚡ tiếng sét riêng (dài 6.6s) — giữ tham chiếu để thoát ra menu là tắt ngay
      const a=AUDIO_SAMPLES['thunder_big']?.cloneNode();
      if(a){ a.volume=0.9; _mixRoute(a); try{ a.play().catch(()=>{}); }catch(e){} _frThunderSfx=a; }
      addShake(16,22);
    }
    return;
  }
  if(!frSeq) return;
  const q=frSeq;
  if(!q.owner || q.owner.dead || !q.target){ frSeq=null; return; }
  q.t--;
  if(!q.bit && (1-q.t/FR_NIGHT_T)>=FR_P_BITE){       // giữa đoạn chồm: NGOẠM (gây dame)
    q.bit=true;
    // 🦷 tiếng cắn riêng đúng khung ngoạm — tắt tiếng hit mặc định của cú này cho khỏi 2 tiếng chồng nhau
    playSample('fr_bite',1.0);
    _frBiteSilent=true;
    { const _t=q.target, _h0=_t.hp, _l0=_t._fanLives;
      try{ if(!_t.dead) _t.takeDamage(FR_NIGHT_DMG, q.owner); } finally { _frBiteSilent=false; }
      // 🔢 (anh 28/11 "cắn mà không thấy gây dame") số dame thật của cú cắn — vẽ ĐÈ lên màn đen trong _frDrawNight (số dame thường bị màn đen che)
      q.bitLost = (_t._fanLives!==_l0 || _t.dead) ? Math.round(_h0) : Math.max(0, Math.round(_h0-_t.hp)); q.bitT0=q.t; }
    if(!q.target.dead) _frAddBite(q.target);   // 🦷 khoét 1 miếng vào thân (mép sau lưng)
    { const o=q.owner, h0=o.hp; o.hp=Math.min(o.maxHp, o.hp+FR_BITE_HEAL); _matchStats[o.team].healed+=Math.max(0,o.hp-h0);   // 🦷 cắn xong hồi 50 máu
      _healFloat(o.x,o.y,o.size,FR_BITE_HEAL,o);
      o._frBites=(o._frBites||0)+1; o._frNightCD=FR_NIGHT_CD; }   // ⏱️ (anh 20/12) cắn KHÔNG còn giảm hồi chiêu — luôn đều 5s/lần (bỏ cộng dồn 5s→4s→3s…)
    addShake(14,18);
    // 🥚 ngoạm CHẾT địch (chỉ ở Solo 1vs1) → vào thẳng cảnh chân thân, bóng tối giữ nguyên không tan
    if(q.target.dead && !fanCtx && !bossCtx && !tbBattleCtx && !rtBattleCtx && !ffa3Ctx && !duoCtx){
      frEgg={owner:q.owner, t:0}; frSeq=null;
      stopAllBattleMusic(true);        // tắt nhạc trận khác nhưng GIỮ nhạc theme Friend chạy tiếp
      return;
    }
  }
  if(q.t<=0) frSeq=null;
}
// vẽ: vệt bóng đêm lúc lao + dấu mắt mèo trên đầu địch bị đánh dấu (sau meme)
function _frDraw(){
  for(const f of fighters){
    if(!_FR_TYPES.has(f.type) || f.dead) continue;
    const img=avatarImgs[f.slotIdx];
    const tr=f._frTrail||[];
    if(tr.length && (f._frDashT||0)>0){
      for(let k=0;k<tr.length;k++){
        const pt=tr[k], a=0.1+0.35*(k/tr.length), d=f.size*2;
        ctx.save(); ctx.globalAlpha=a;
        if(img && img.complete && img.naturalWidth>0){
          const asp=img.naturalWidth/img.naturalHeight, w=asp>=1?d:d*asp, h=asp>=1?d/asp:d;
          ctx.drawImage(_frDarkMask(img), pt.x-w/2, pt.y-h/2, w, h);
        } else { ctx.fillStyle='#07030d'; ctx.beginPath(); ctx.arc(pt.x,pt.y,f.size,0,Math.PI*2); ctx.fill(); }
        ctx.restore();
      }
    }
  }
  // 👁️ dấu đánh dấu: 2 con mắt mèo tím sáng lơ lửng trên đầu địch
  for(const o of fighters){
    if(!o._frMarked || o.dead || o._frMarked.dead) continue;   // Friend chết rồi thì thôi đánh dấu
    const cx=o.x, cy=_footY2(o)+6, r=o.size*0.18, tm=Date.now()/1000, bl=0.75+0.25*Math.sin(tm*4);
    // 👀 con ngươi ĐẢO QUA LẠI: liếc sang 1 bên, đứng lại một nhịp rồi liếc sang bên kia (không lắc đều như con lắc)
    const _ph=(tm*0.55)%1, _lk=_ph<0.3 ? -1 : _ph<0.5 ? -1+2*((_ph-0.3)/0.2) : _ph<0.8 ? 1 : 1-2*((_ph-0.8)/0.2);
    const _look=_lk*r*0.38;
    // 😑 thỉnh thoảng chớp mắt (khoảng 3s/lần, nhắm trong ~0.12s)
    const _bk=(tm%3.1)<0.12 ? 0.12 : 1;
    _frEyePair(cx,cy,r,_bk,_look,0,bl,0.85);
  }
}
// 👁️ đôi mắt mèo tím sáng của Friend (dùng chung: dấu đánh dấu của Friend + mắt nhòm trong bóng tối trận Scared Hamster)
//    open = độ mở mí (0..1), lx/ly = con ngươi liếc, bl = độ sáng, bgA = độ đậm mảng tối sau mắt
function _frEyePair(cx,cy,r,open,lx,ly,bl,bgA,two){
  ctx.save();
  if(two){   // 👀 đúng kiểu mắt Friend: mắt trái VÀNG, mắt phải HỒNG, tròng tròn + con ngươi đen tròn
    ctx.fillStyle=`rgba(10,4,18,${bgA})`; ctx.beginPath(); ctx.ellipse(cx,cy,r*3,r*1.5,0,0,Math.PI*2); ctx.fill();
    for(const [s,c,gc] of [[-1,'255,224,0','#ffe000'],[1,'255,122,200','#ff7ac8']]){ const ex=cx+s*r*1.3, ry=Math.max(0.01,r*0.8*open);
      ctx.shadowColor=gc; ctx.shadowBlur=12; ctx.fillStyle=`rgba(${c},${bl})`; ctx.beginPath(); ctx.ellipse(ex,cy,r*0.8,ry,0,0,Math.PI*2); ctx.fill(); ctx.shadowBlur=0;
      if(open>0.35){ ctx.save(); ctx.beginPath(); ctx.ellipse(ex,cy,r*0.8,ry,0,0,Math.PI*2); ctx.clip(); ctx.fillStyle='#07030d'; ctx.beginPath(); ctx.arc(ex+lx,cy+ly,r*0.38,0,Math.PI*2); ctx.fill(); ctx.restore(); } }
    ctx.restore(); return; }
  ctx.fillStyle=`rgba(10,4,18,${bgA})`; ctx.beginPath(); ctx.ellipse(cx,cy,r*3,r*1.5,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle=`rgba(200,140,255,${bl})`; ctx.shadowColor='#b388ff'; ctx.shadowBlur=10;
  for(const s of [-1,1]){ ctx.beginPath(); ctx.ellipse(cx+s*r*1.3,cy,r*0.7,Math.max(0.01,r*0.95*open),0,0,Math.PI*2); ctx.fill(); }
  ctx.shadowBlur=0; ctx.fillStyle='#07030d';
  if(open>0.5) for(const s of [-1,1]){ ctx.beginPath(); ctx.ellipse(cx+s*r*1.3+lx,cy+ly,r*0.18,r*0.8*Math.min(1,open),0,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
}
// 🥚 CẢNH CHÂN THÂN: đen kịt, con mồi vỡ thành mảnh → tiếng nhai → tiếng nuốt → loé trắng + sét → chân thân hiện ra, chạy
// hoạt ảnh 10 khung lặp mãi. Không có gì khác trên màn.
function _frDrawEgg(){
  const q=frEgg, f=q.owner;
  // 📌 chân thân ĐỨNG YÊN một chỗ (chốt vị trí 1 lần) — chỉ chạy hoạt ảnh tại chỗ, không đi theo Friend nữa
  if(q.px===undefined){ q.px=f.x; q.py=f.y-f.size*0.5; }
  ctx.save(); ctx.fillStyle='#000'; ctx.fillRect(-W,-H,W*3,H*3); ctx.restore();
  // 💥 mảnh vỡ của con mồi hiện NỔI trên nền đen (vật lý của mảnh vẫn do loop() chạy như thường, ở đây chỉ vẽ lại lên trên)
  if(q.t<FR_EGG_REVEAL){
    for(const sh of deathShards){
      ctx.save(); ctx.globalAlpha=Math.min(1, sh.life/20);
      ctx.translate(sh.x,sh.y); ctx.rotate(sh.rot);
      if(sh.img) ctx.drawImage(sh.img, sh.sx,sh.sy,sh.sw,sh.sh, -sh.sw/2,-sh.sh/2, sh.sw,sh.sh);
      else { ctx.fillStyle=sh.color; ctx.fillRect(-sh.size/2,-sh.size/2,sh.size,sh.size); }
      ctx.restore();
    }
  }
  const T0=FR_EGG_REVEAL;                        // mốc sét đánh — SAU khi nhai nuốt xong
  if(q.t>=T0){
    const im=FR_TRUE_IMG;
    if(im.complete && im.naturalWidth>0){
      const k=Math.floor((q.t-T0)/FR_TRUE_TPF)%FR_TRUE_N;
      // cỡ: gốc 5.5×size → +30% → +100% nữa. ⚠️ trần cũ (80% chiều cao SÀN) chặn mất cả lần +30% trước, nên giờ trần
      // tính theo CẢ KHUNG NHÌN (sàn + phần trên/dưới sàn trong khung dọc) để to gấp đôi thật.
      const _vH=(_viewH||H), _vW=(_viewW||W), _oX=(_worldOX||0), _oY=(_worldOY||0);
      // ×2 ĐÚNG so với cỡ đang thấy trước đó (cỡ cũ đã bị trần 80% sàn chặn), trần mới = 95% khung nhìn
      const h=Math.min(_vH*0.95, Math.min(H*0.8, f.size*5.5*1.3)*2), w=h*FR_TRUE_FW/FR_TRUE_FH;
      // giữ trọn trong khung nhìn (toạ độ sàn: khung nhìn chạy từ -_worldOX..W+_worldOX, -_worldOY..H+_worldOY)
      // rộng hơn khung thì neo MÉP TRÁI vào mép khung (mặt nằm lệch trái ~27% thân nên luôn còn nguyên), mép phải bị cắt bớt
      const cx = (w>_vW) ? (-_oX+w/2) : Math.max(-_oX+w/2, Math.min(W+_oX-w/2, q.px));
      const cy=Math.max(-_oY+h/2, Math.min(H+_oY-h/2, q.py));
      const x0=cx-w/2, y0=cy-h/2;
      const _src=[k*FR_TRUE_FW,0,FR_TRUE_FW,FR_TRUE_FH];
      // ☀️ sau cú loé: HIỆN RÕ cả chân thân ~1.5s, rồi tối lại dần — lúc tối chỉ còn soi thấy KHUÔN MẶT
      const el=q.t-T0;
      const lit = el<90 ? Math.min(1, el/18) : Math.max(0, 1-(el-90)/20);
      const faceOnly = el<90 ? 0 : Math.min(1, (el-90)/20);
      if(lit>0){ ctx.save(); ctx.globalAlpha=lit; ctx.drawImage(im, ..._src, x0, y0, w, h); ctx.restore(); }
      if(faceOnly>0){
        const fc=FR_TRUE_FACES[k]||[0.27,0.46,0.22];
        const fx=x0+fc[0]*w, fy=y0+fc[1]*h, R=fc[2]*h*0.85;
        ctx.save(); ctx.globalAlpha=faceOnly;
        ctx.beginPath(); ctx.arc(fx,fy,R,0,Math.PI*2); ctx.clip();
        ctx.drawImage(im, ..._src, x0, y0, w, h);
        // mép vùng soi tối dần về đen cho mặt như nhô ra từ màn đêm, không bị cắt tròn cứng
        const g=ctx.createRadialGradient(fx,fy,R*0.45,fx,fy,R);
        g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,1)');
        ctx.fillStyle=g; ctx.fillRect(fx-R,fy-R,R*2,R*2);
        ctx.restore();
      }
    }
    // ⚡ loé trắng: trắng loá HẾT CỠ và GIỮ NGUYÊN 10 tick cho mắt kịp thấy, rồi mới tắt dần trong 20 tick —
    //    tổng 0.5s (bản cũ 0.2s và mờ đi ngay từ khung đầu nên chớp yếu, không đủ nhìn)
    const _fe=q.t-T0, fl = _fe<10 ? 1 : 1-(_fe-10)/20;
    if(fl>0){ ctx.save(); ctx.globalAlpha=fl; ctx.fillStyle='#fff'; ctx.fillRect(-W,-H,W*3,H*3); ctx.restore(); }
  }
}
// BÓNG ĐÊM phủ toàn sàn + khuôn mặt mèo ngoạm — vẽ trên CÙNG (sau mọi thứ) nên chỉ còn thấy mặt mèo
// 🎸 CAMEO ELECTRIC GUITAR CAT (trước là Piano Cat): nhạc của Friend chạy tới GIÂY 4 thì Guitar Cat hiện ra ở
// GÓC DƯỚI-TRÁI khung hình (ngoài sàn), gảy đàn theo 4 khung gảy đàn y như lúc nó chơi thật. Vẽ ở TOẠ ĐỘ MÀN HÌNH
// nên dính theo góc cam, không nằm trên sàn. CHỈ để trang trí — không va chạm, không dame, không gì hết.
// Ảnh lấy thẳng từ ô upload của Electric Guitar Cat (đúng thứ tự khung _egPool: Khung 1/2/3/4).
const FR_PIANO_AT=4;
let _frPianoImgs=null;
function _frPianoArt(){
  if(_frPianoImgs) return _frPianoImgs;
  const c=roster.find(x=>x && x.charKey==='electricguitarcat');
  const mk=u=>{ if(!u) return null; const i=new Image(); i.src=u; return i; };
  _frPianoImgs = c ? { frames:[mk(c.skill1AvatarUrl), mk(c.skill2AvatarUrl), mk(c.skill3AvatarUrl), mk(c.attackAvatarUrl)].filter(Boolean), ava:mk(c.avatarUrl) } : { frames:[], ava:null };
  return _frPianoImgs;
}
function _frDrawPianoCameo(){
  const f=fighters.find(x=>_FR_TYPES.has(x.type) && x._frMusic);
  if(!f) return;
  const a=f._frMusic;
  if(!f._frPianoOn && a.currentTime>=FR_PIANO_AT){ f._frPianoOn=true; f._frPianoT0=Date.now(); }
  if(!f._frPianoOn) return;
  if(a.paused && !isPaused) return;                 // nhạc tắt (Friend chết, cảnh chân thân...) → Guitar Cat cũng đi
  const art=_frPianoArt();
  const ok=im=>im && im.complete && im.naturalWidth>0;
  const fr=art.frames.filter(ok);
  const im = fr.length ? fr[Math.floor(Date.now()/130)%fr.length] : (ok(art.ava) ? art.ava : null);
  const vw=_viewW||W, vh=_viewH||H, sz=Math.min(vw,vh)*0.24;
  const fade=Math.min(1,(Date.now()-f._frPianoT0)/450);
  // 🚶 ĐI QUA ĐI LẠI dọc mép dưới khung, chạm mép thì quay đầu — vừa đi vừa gảy đàn, luôn nằm TRỌN trong khung.
  //    Đi hết bề ngang mất ~6s; nhún nhẹ theo bước chân.
  const _el=(Date.now()-f._frPianoT0)/1000;
  const _xmin=sz*0.5, _xmax=vw-sz*0.5, _span=Math.max(1,_xmax-_xmin);
  const _d=(_el*_span/6) % (_span*2);                 // quãng đã đi, gập đôi → đi rồi quay về
  const _goingRight = _d<_span;
  const x=_xmin + (_goingRight ? _d : _span*2-_d);
  const _bob=Math.abs(Math.sin(_el*Math.PI*2.4))*sz*0.035;
  const y=vh-sz*0.55 - _bob + (1-fade)*sz*0.35;         // trồi lên từ mép dưới lúc mới xuất hiện
  // 💡 sân đang tối (bóng đêm Friend / đêm Sus Dog) → rọi 1 luồng sáng dịu PHÍA SAU cho Guitar Cat không chìm vào nền đen
  { const dk=Math.max(_frDarkLevel(), _sdDarkLevel());
    if(dk>0.01){
      const g=ctx.createRadialGradient(x,y,sz*0.08,x,y,sz*0.78);
      g.addColorStop(0,`rgba(255,214,150,${0.55*dk*fade})`); g.addColorStop(0.55,`rgba(255,170,90,${0.22*dk*fade})`); g.addColorStop(1,'rgba(255,150,60,0)');
      ctx.save(); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,sz*0.78,0,Math.PI*2); ctx.fill(); ctx.restore();
    } }
  ctx.save(); ctx.globalAlpha=fade;
  // quay mặt theo hướng đang đi (ảnh gốc coi như nhìn sang PHẢI → đi sang trái thì lật)
  ctx.translate(x,y); if(!_goingRight) ctx.scale(-1,1);
  if(im){ const asp=im.naturalWidth/im.naturalHeight, w=asp>=1?sz:sz*asp, h=asp>=1?sz/asp:sz;
    ctx.drawImage(_stickerMask(im), 0,0,im.naturalWidth,im.naturalHeight, -w/2, -h/2, w, h); }
  else ctx.drawImage(_emojiSprite('🎸',200), -sz/2, -sz/2, sz, sz);
  ctx.restore();
}
// độ loé trắng lúc sét đánh (0..1) — cùng công thức với chỗ vẽ trong _frDrawEgg, để nền trang ngoài canvas loá theo
function _frFlashLevel(){
  if(!frEgg || frEgg.t<FR_EGG_REVEAL) return 0;
  const _fe=frEgg.t-FR_EGG_REVEAL; return Math.max(0, _fe<10 ? 1 : 1-(_fe-10)/20);
}
function _frDarkLevel(){
  if(frEgg) return 1;
  if(!frSeq) return 0;
  const p=1-frSeq.t/FR_NIGHT_T; return Math.min(1,p/0.12)*Math.min(1,(1-p)/0.12);
}
function _frDrawNight(){
  if(frEgg){ _frDrawEgg(); return; }
  if(!frSeq) return;
  const q=frSeq, p=1-q.t/FR_NIGHT_T;                     // 0 → 1
  const dark=Math.min(1,p/0.12)*Math.min(1,(1-p)/0.12);  // tối nhanh, sáng lại nhanh
  // ĐEN KỊT hoàn toàn — không nhìn thấy gì trên sàn ngoài khuôn mặt mèo đang gặm
  ctx.save(); ctx.globalAlpha=dark; ctx.fillStyle='#000';
  ctx.fillRect(-W,-H,W*3,H*3); ctx.restore();
  const t=q.target, f=q.owner, i=f.slotIdx;
  const frames=[skill4AvatarImgs[i], skill5AvatarImgs[i], rageAvatarImgs[i], rageAttackAvatarImgs[i]].filter(im=>im&&im.complete&&im.naturalWidth>0);
  const base=(avatarImgs[i] && avatarImgs[i].complete && avatarImgs[i].naturalWidth>0) ? avatarImgs[i] : null;
  // 🐈‍⬛ BÓNG ĐÊM MỚI: con bị cắn VẪN hiện rõ, đứng im giữa màn đen; Friend lặng lẽ LUỒN RA SAU LƯNG nó rồi ngoạm.
  //   (mốc thời gian xem FR_P_* — chồm ngoạm kéo dài đúng 1s)
  if(q.behind===undefined) q.behind = (q.fx0!==undefined ? (q.fx0 < t.x) : t._lastShouldFaceLeft) ? 1 : -1;   // sau lưng = ngược phía Friend đứng lúc chưa tắt đèn
  const B=q.behind, sz0=f.size*2.3;
  const hx=t.x+B*t.size*0.9, hy=t.y-t.size*0.05;                          // chỗ nấp sau lưng
  const ez=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);
  let fx, fy, fa, front=false, im=base, jit=0;
  if(p<FR_P_SNEAK1){ const k=ez((p-FR_P_SNEAK0)/(FR_P_SNEAK1-FR_P_SNEAK0)); fx=hx+B*t.size*1.9*(1-k); fy=hy; fa=k; }
  else if(p<FR_P_CHOMP1){
    const k=(p-FR_P_SNEAK1)/(FR_P_CHOMP1-FR_P_SNEAK1); front=true;
    fx=hx-B*t.size*0.55*Math.sin(Math.min(1,k*1.6)*Math.PI*0.5); fy=hy-t.size*0.15;
    fa=1; if(frames.length) im=frames[Math.min(frames.length-1, Math.floor(k*frames.length))];
    if(q.bit && p<FR_P_BITE+0.12) jit=(Math.random()-0.5)*t.size*0.12;   // giật mạnh ngay sau cú ngoạm
  } else { const k=ez((p-FR_P_CHOMP1)/(1-FR_P_CHOMP1)); fx=hx+B*t.size*1.9*k; fy=hy; fa=1-k; }
  const drawFriend=()=>{
    if(fa<=0.01) return;
    const sz=front ? sz0*1.5 : sz0;                                        // 🦷 các khung CẮN to thêm 50%
    ctx.save(); ctx.globalAlpha=fa*dark;
    if(im){ const asp=im.naturalWidth/im.naturalHeight, w=asp>=1?sz:sz*asp, h=asp>=1?sz/asp:sz;
      ctx.translate(fx+jit, fy+jit);
      const faceLeft = (t.x < fx);                                         // luôn quay mặt về phía con mồi
      if(faceLeft !== (f.facingDefault!=='right')) ctx.scale(-1,1);
      ctx.drawImage(_stickerMask((f._frBites||0)>0?_frBloody(im,Math.min(6,f._frBites)):im), -w/2, -h/2, w, h); }   // 🩸 răng dính máu theo số lần đã cắn
    else ctx.drawImage(_emojiSprite('🐈‍⬛',200), fx-sz/2, fy-sz/2, sz, sz);
    ctx.restore();
  };
  if(!front) drawFriend();              // đang nấp / đang lùi: nằm SAU con mồi
  if(!t.dead){ ctx.save(); ctx.globalAlpha=Math.max(0.001,dark); t.draw(); ctx.restore(); }   // con mồi vẫn hiện, đứng im trong bóng tối
  if(front) drawFriend();               // lúc ngoạm: chồm ra TRƯỚC, đè lên vai con mồi
  // 🔢 số dame cú cắn: cùng kiểu số dame của game (Press Start 2P, viền đen), to hơn, nảy lên rồi mờ dần theo màn đen
  if(q.bit && q.bitLost>0){ const k=(q.bitT0-q.t), rise=Math.min(26, k*1.6), fs=Math.round(14*1.6), al=Math.min(1,k/4)*dark;
    ctx.save(); ctx.globalAlpha=Math.max(0,Math.min(1,al)); ctx.font=`bold ${fs}px "Press Start 2P",monospace`; ctx.textAlign='center';
    ctx.lineWidth=5; ctx.strokeStyle='#000'; ctx.fillStyle='#ff1744'; const tx=t.x, ty=t.y-t.size-18-rise, s1=(k<6)?1+0.35*(1-k/6):1;
    ctx.translate(tx,ty); ctx.scale(s1,s1); ctx.strokeText('-'+q.bitLost,0,0); ctx.fillText('-'+q.bitLost,0,0); ctx.restore(); }
}
