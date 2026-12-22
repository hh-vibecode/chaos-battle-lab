// ===================== 🎷 EPIC SAX GUY =====================
// Chu kỳ: trước mỗi lần thổi 1s có 1 con Squirtle TỪ TỪ chui lên khỏi sàn ở chỗ ngẫu nhiên (không đè lên con nào
// đã có, không bao giờ biến mất, không giới hạn số con) → cả bọn cùng thổi sax hết bài → nghỉ lấy hơi 2s → lặp lại.
// Lúc đang thổi: Epic Sax Guy chỉ còn 80% tốc chạy và chịu ít hơn 35% sát thương.
// Mỗi nhịp thổi, MỖI con Squirtle nện ra một luồng sóng âm gợn vòng đồng tâm trên mặt sàn, địch đứng trong vùng
// ăn 20→40 dame tuỳ khoảng cách (sát chân Squirtle là ăn đủ 40).
const ESG_SAX_VOL=0.9*1.3;     // nhạc sax: 0.9 → +30% = 1.17 (>1 nên phải khuếch đại qua gain node)
// ⏱️ MỌI mốc thời gian ở đây tính theo GIÂY THẬT: game chạy 60×GAME_SPEED×TIME_SCALE ≈ 72 tick mỗi giây thật
// (không phải 60) — tính nhầm 60 thì bài sax bị cắt cụt, nhịp sóng âm nhanh hơn nhạc.
const ESG_TPS=60*GAME_SPEED*TIME_SCALE;
const ESG_SAX_RATE=1.1;        // 🎷 nhạc sax phát nhanh ×1.1 (nhịp + độ dài bài co lại theo)
const ESG_BREATH_T=Math.round(1.0*ESG_TPS);   // 1s thật lấy hơi (3 khung thở chạy gọn trong đó, tiếng thở tăng tốc cho vừa)
const ESG_BREATH_RATE=1.4;                    // tiếng thở gốc dài 1.4s → phát nhanh ×1.4 cho khít đúng 1s
const ESG_PRE_T=Math.round(1.0*ESG_TPS);      // 1s thật: Squirtle nhô lên trước khi vào bài
const ESG_PLAY_T=Math.round(4*ESG_TPS);       // dài mặc định 1 lần thổi khi chưa có file nhạc (4s)
const ESG_BEAT=0.464/ESG_SAX_RATE*ESG_TPS;    // 1 nhịp nhạc (bài ~129 BPM = 0.464s, đã chia tốc phát) tính ra tick — số lẻ
// 🎷 GIF thổi sax của user đã cắt sẵn thành sprite sheet (mỗi 3 khung gốc lấy 1). Canvas không tự chạy được GIF
// nên phải tự lật khung. Cả vòng GIF ép vừa ĐÚNG 14 nhịp nhạc (6.5s) — nhanh hơn tốc gốc một chút cho khớp nhịp.
const ESG_SAX_IMG=new Image(); ESG_SAX_IMG.src='assets/img/epicsaxguy/ESG_SAX_IMG.webp';
// ESG_SAX_BEATS: đo trên chính GIF — động tác nhún lặp lại mỗi ~6 khung ⇒ 1 cú nhún = 1 nhịp nhạc ⇒ cả vòng 64 khung = 64/6 nhịp
const ESG_SAX_COLS=10, ESG_SAX_ROWS=7, ESG_SAX_N=64, ESG_SAX_BEATS=64/6;
// 🐢 GIF Squirtle thổi sax của user, cũng cắt sẵn thành sheet, cả vòng chạy vừa 12 nhịp nhạc cho khớp với ông chủ
const ESG_SQ_IMG=new Image(); ESG_SQ_IMG.src='assets/img/epicsaxguy/ESG_SQ_IMG.webp';
const ESG_SQ_COLS=10, ESG_SQ_ROWS=5, ESG_SQ_N=43, ESG_SQ_BEATS=12;
ESG_SAX_IMG._cols=ESG_SAX_COLS; ESG_SAX_IMG._rows=ESG_SAX_ROWS; ESG_SAX_IMG._frames=ESG_SAX_N;
// ⚠️ ảnh user gửi ĐÃ xoá nền sẵn → phải chặn _stickerMask: hàm đó erosion r=4 rồi chỉ giữ mảng liền lớn nhất,
// nên nó cắn đứt cây kèn rời ra và viền sáng quanh người (đúng lỗi mất nửa cây đàn của Electric Guitar Cat).
ESG_SAX_IMG._noMask=true; ESG_SQ_IMG._noMask=true;   // dùng luôn đường vẽ sprite-sheet sẵn có của engine
const ESG_R=143;               // bán kính vùng dư âm quanh mỗi Squirtle (130 → 143: nới 10%)
const ESG_DMG_NEAR=46, ESG_DMG_FAR=23;   // 20-40 → +15%
const ESG_SHOW_WAVE_VFX=true;    // hình sóng âm của Squirtle (bản nhẹ: 2 vòng nét mảnh, không tô mảng)
let saxSquirtles=[];           // {x,y,owner,team,rise} — mọc rồi là ở lại tới hết trận
let saxWaves=[];               // vòng gợn sóng âm: {x,y,t}
let esgNotes=[];               // ♪ nốt nhạc bật ra chỗ địch ăn dame: {x,y,vx,vy,t,big}
// 🎨 CÂN MÀU giữa các bộ ảnh: 3 ảnh THỞ user up lệch màu so với GIF thổi sax → đổi qua lại nhìn "nhảy màu". Đo trung bình +
// độ lệch chuẩn từng kênh R,G,B trên phần có hình của ảnh THAM CHIẾU (GIF), rồi kéo ảnh cần chỉnh về đúng các chỉ số đó
// (chuyển màu kiểu Reinhard, làm trong RGB). Tính 1 lần cho mỗi bộ ảnh tham chiếu, trả về canvas đã chỉnh để vẽ thay.
// thống kê tông màu trên phần có hình: độ sáng (trung bình + độ lệch = tương phản) và độ đậm màu trung bình
function _pxStats(list){
  let n=0, sL=0, sL2=0, sS=0;
  for(const im of list){
    const w=im.naturalWidth||im.width, h=im.naturalHeight||im.height; if(!w||!h) continue;
    const sc=Math.min(1, 240/Math.max(w,h)), cw=Math.max(1,Math.round(w*sc)), ch=Math.max(1,Math.round(h*sc));
    const c=document.createElement('canvas'); c.width=cw; c.height=ch; const g=c.getContext('2d'); g.drawImage(im,0,0,cw,ch);
    let d; try{ d=g.getImageData(0,0,cw,ch).data; }catch(e){ continue; }
    for(let i=0;i<d.length;i+=4){ if(d[i+3]<200) continue;
      const r=d[i],gg=d[i+1],bb=d[i+2], L=0.299*r+0.587*gg+0.114*bb, mx=Math.max(r,gg,bb), mn=Math.min(r,gg,bb);
      n++; sL+=L; sL2+=L*L; sS+=(mx-mn); }
  }
  if(n<50) return null;
  const mL=sL/n; return { mL, sdL:Math.sqrt(Math.max(1,sL2/n-mL*mL)), mC:Math.max(1,sS/n) };
}
// kéo ảnh về CÙNG TÔNG với ảnh tham chiếu: khớp độ sáng + tương phản (trên kênh sáng) và độ đậm màu (co/giãn phần
// màu quanh mức xám). Không dịch sắc độ nên áo trắng vẫn trắng, găng đỏ vẫn đỏ — chỉ bớt rực / bớt gắt.
function _esgColorMatched(sheet, refs){
  refs=refs.filter(im=>im && im.complete && im.naturalWidth>0);
  if(!sheet || !refs.length || !(sheet.complete && sheet.naturalWidth)) return sheet;
  const key=refs.map(im=>(im.src||'').length+':'+(im.src||'').slice(-24)).join('|');
  if(!sheet._ccMap) sheet._ccMap=new Map();
  if(sheet._ccMap.has(key)) return sheet._ccMap.get(key);
  const R=_pxStats(refs), T=_pxStats([sheet]);
  if(!R || !T){ sheet._ccMap.set(key,sheet); return sheet; }
  const kL=Math.max(0.6,Math.min(1.4,R.sdL/T.sdL));          // tương phản
  const kC=Math.max(0.45,Math.min(1.3,R.mC/T.mC));           // độ đậm màu
  const cv=document.createElement('canvas'); cv.width=sheet.naturalWidth; cv.height=sheet.naturalHeight;
  const g=cv.getContext('2d'); g.drawImage(sheet,0,0);
  const id=g.getImageData(0,0,cv.width,cv.height), d=id.data;
  for(let i=0;i<d.length;i+=4){ if(d[i+3]<8) continue;
    const r=d[i],gg=d[i+1],bb=d[i+2], L=0.299*r+0.587*gg+0.114*bb;
    const L2=(L-T.mL)*kL+R.mL;
    let o0=L2+(r-L)*kC, o1=L2+(gg-L)*kC, o2=L2+(bb-L)*kC;
    d[i]=o0<0?0:o0>255?255:o0; d[i+1]=o1<0?0:o1>255?255:o1; d[i+2]=o2<0?0:o2>255?255:o2; }
  g.putImageData(id,0,0);
  // cho canvas "giả làm" ảnh gốc: đường vẽ của engine đọc các thuộc tính này
  cv.naturalWidth=cv.width; cv.naturalHeight=cv.height; cv.complete=true;
  cv._cols=sheet._cols; cv._rows=sheet._rows; cv._frames=sheet._frames; cv._ccOf=sheet;
  if(sheet._noMask) cv._noMask=true;
  if(sheet._crop===undefined && !((sheet._frames||1)>1)) sheet._crop=computeCropBox(sheet)||null;
  cv._crop=sheet._crop;
  sheet._ccMap.set(key,cv); return cv;
}
function _esgSquirtleR(f){ return (f?f.size:40)/3*1.44; }   // 1/3 một con meme thường, rồi +20% hai lần (1.2×1.2)
// chỗ mọc ngẫu nhiên, không trùng chỗ mấy con đã có
function _esgSpawnSpot(f){
  const r=_esgSquirtleR(f), pad=Math.max(r+18, W*0.16);   // chừa lề ~16% sàn: hạn chế mọc sát tường
  let best=null, bestD=-1;
  for(let k=0;k<40;k++){
    const x=pad+Math.random()*(W-pad*2), y=pad+Math.random()*(H-pad*2);
    let d=Infinity;
    for(const s of saxSquirtles) d=Math.min(d, Math.hypot(s.x-x, s.y-y));
    if(d===Infinity) return {x,y};
    if(d>r*3) return {x,y};                 // đủ xa mọi con cũ → lấy luôn
    if(d>bestD){ bestD=d; best={x,y}; }     // không thì giữ chỗ xa nhất tìm được
  }
  return best||{x:W/2,y:H/2};
}
function _esgTick(f){
  if(f.dead) return;
  if(f._esgPhase===undefined){ f._esgPhase='pre'; f._esgT=ESG_PRE_T; f._esgBeat=0; }
  // 💫 dính choáng thật → cả Sax Guy lẫn đàn rùa NGỪNG thổi: nhạc tạm dừng, không nện sóng, không mọc rùa,
  // mọi đồng hồ đứng yên. Hết choáng thì bài chạy tiếp đúng chỗ dở.
  if(f._isHardCC()){
    if(f._esgMusic && !f._esgMusic.paused){ try{ f._esgMusic.pause(); }catch(e){} f._esgCcPaused=true; }
    f._esgStunned=true;
    return;
  }
  if(f._esgStunned){
    f._esgStunned=false;
    if(f._esgCcPaused && f._esgMusic) f._esgMusic.play().catch(()=>{});
    f._esgCcPaused=false;
  }
  if(f._esgPhase==='pre'){
    if(f._esgT===ESG_PRE_T){                 // đầu pha: cắm 1 con Squirtle mới, nó nhô lên dần trong 1s
      const sp=_esgSpawnSpot(f);
      saxSquirtles.push({ x:sp.x, y:sp.y, owner:f, team:f.team, rise:0, sd:Math.random()*99 });
    }
    f._esgT--;
    if(f._esgT<=0){
      f._esgPhase='play'; f._esgBeat=0;
      const a=AUDIO_SAMPLES['sax_song']?.cloneNode();
      if(a){ _esgRouteSax(a); a.playbackRate=ESG_SAX_RATE; a.play().catch(()=>{}); f._esgMusic=a; f._esgPulseN=-1;
        const _d=(isFinite(AUDIO_SAMPLES['sax_song'].duration)&&AUDIO_SAMPLES['sax_song'].duration>0) ? AUDIO_SAMPLES['sax_song'].duration : 4;
        f._esgT=Math.max(60, Math.round(_d/ESG_SAX_RATE*ESG_TPS)); }   // độ dài bài THẬT (đã tăng tốc) đổi ra tick
      else f._esgT=ESG_PLAY_T;
    }
  } else if(f._esgPhase==='play'){
    f._esgT--;
    if(f._esgMusic && f._esgMusic.ended) f._esgT=0;
    else _esgEnsureMusic(f,false);
    { const _n=Math.floor((f._esgBeat++)/ESG_BEAT);         // 🎵 mỗi nhịp: mọi Squirtle cùng nện 1 luồng sóng âm
      if(_n!==f._esgPulseN){ f._esgPulseN=_n; _esgPulse(f); } }
    if(f._esgT<=0){ f._esgPhase='breath'; f._esgT=ESG_BREATH_T; _esgStopMusic(f);
      const _br=AUDIO_SAMPLES['sax_breath']?.cloneNode();                      // 😮‍💨 thở hổn hển — tăng tốc vừa khít 1s lấy hơi
      if(_br){ _br.volume=1; _mixRoute(_br); _br.playbackRate=ESG_BREATH_RATE; _br.play().catch(()=>{}); } }   // 😮‍💨 thở hổn hển lúc lấy hơi
  } else {
    f._esgT--;
    if(f._esgT<=0){ f._esgPhase='pre'; f._esgT=ESG_PRE_T; }
  }
  for(const s of saxSquirtles){ if(s.rise<1) s.rise=Math.min(1, s.rise+1/ESG_PRE_T); }
}
// âm lượng >1 → khuếch đại qua gain node (_playLoud), không được thì chịu mức tối đa 1.0
function _esgRouteSax(a){ a.volume=Math.min(1,ESG_SAX_VOL); if(!(ESG_SAX_VOL>1 && _playLoud(a,ESG_SAX_VOL))) _mixRoute(a); }
// 🛟 CANH NHẠC: đang ở pha thổi mà bài sax bị dừng (không phải hết bài) hoặc bị chiêu khác xoá mất (vd dính
// Rick Roll → _stopFighterSfx) thì tự phát lại ĐÚNG đoạn đang dở — trước đây hết choáng là câm luôn tới hết lượt.
function _esgEnsureMusic(f, loop){
  const src=AUDIO_SAMPLES['sax_song']; if(!src) return;
  let a=f._esgMusic;
  if(a && a.ended && !loop) return;                 // hết bài thật → để pha thổi tự kết thúc như thường
  if(!a){
    a=src.cloneNode(); a.loop=!!loop; _esgRouteSax(a); a.playbackRate=ESG_SAX_RATE;
    const dur=(isFinite(src.duration)&&src.duration>0)?src.duration:7.25;
    const pos=((f._esgBeat||0)/ESG_TPS*ESG_SAX_RATE)%dur;   // _esgBeat = số tick đã thổi từ đầu bài → giây trong bài
    try{ a.currentTime=pos; }catch(e){}
    f._esgMusic=a; f._esgLastTime=pos;
  }
  if(a.paused) a.play().catch(()=>{});
}
function _esgStopMusic(f){ if(f._esgMusic){ try{ f._esgMusic.pause(); f._esgMusic.currentTime=0; }catch(e){} f._esgMusic=null; } }
// 🌊 1 nhịp sóng âm: mỗi Squirtle bung 1 vùng dư âm, địch trong vùng ăn 20→40 dame tuỳ cự ly tới chính con đó
function _esgPulse(f){
  for(const s of saxSquirtles){
    if(s.owner!==f || s.rise<1) continue;
    saxWaves.push({ x:s.x, y:s.y, t:0, bars:Array.from({length:16},()=>0.35+Math.random()*0.65), rot:Math.random()*Math.PI });
    s.pulse=1;          // 🐢 nện nhịp: rùa nảy người lên một nhịp (chỉ là phép nhân lúc vẽ, không tốn gì)
    const _dmgAt=d=>Math.round(ESG_DMG_FAR + (ESG_DMG_NEAR-ESG_DMG_FAR)*(1-Math.min(1,d/ESG_R)));
    for(const _arr of _hpSummonArrays()) for(const u of _arr){     // ⚠️ summon trước, fighter sau (quy tắc chung của mọi AOE)
      if(u.dead||u.hp<=0||u.team===s.team) continue;
      const d=Math.hypot(u.x-s.x,u.y-s.y); if(d>ESG_R+(u.size||0)*0.5) continue;
      _summonTakeDamage(u, _dmgAt(d), f, false, false, null, true);
    }
    for(const o of fighters){
      if(o.dead||o.team===s.team) continue;
      const d=Math.hypot(o.x-s.x,o.y-s.y); if(d>ESG_R+o.size*0.5) continue;
      o.takeDamage(_dmgAt(d), f);
      esgNotes.push({ x:o.x+(Math.random()-0.5)*o.size, y:o.y-o.size*0.6, vy:-(0.9+Math.random()*0.5),
        vx:(Math.random()-0.5)*0.7, t:0, sd:Math.random()*99, big:d<ESG_R*0.45 });   // ♪ bay lên chỗ vừa trúng
    }
  }
}
// 🐢 Squirtle: chui lên từ dưới sàn (cắt phần còn nằm dưới mặt đất) — có ảnh upload thì dùng ảnh, chưa có thì vẽ tạm
function _esgDrawSquirtles(){
  for(const s of saxSquirtles){
    const f=s.owner, i=f?f.slotIdx:0, r=_esgSquirtleR(f);
    const _still=(i!==undefined && rageAvatarImgs[i] && rageAvatarImgs[i].complete && rageAvatarImgs[i].naturalWidth) ? rageAvatarImgs[i] : null;
    const _playing=!!(f && f._esgPhase==='play' && !f._esgStunned);   // ông chủ đang choáng → rùa cũng ngừng thổi
    // đang thổi → GIF nhún theo nhịp; đứng yên → ảnh tĩnh user up vào ô "Squirtle (đứng yên)"
    const im = (_playing && ESG_SQ_IMG.complete && ESG_SQ_IMG.naturalWidth) ? ESG_SQ_IMG
             : _still ? _still
             : (ESG_SQ_IMG.complete && ESG_SQ_IMG.naturalWidth) ? ESG_SQ_IMG : null;
    if(s.pulse>0) s.pulse=Math.max(0, s.pulse-0.09);
    const _pk=Math.sin(s.pulse*Math.PI)*0.16;                    // nện nhịp: phình lên rồi về, đỉnh +16%
    const h=r*2*(1+_pk), bob=(f && f._esgPhase==='play' && !f._esgStunned) ? Math.sin((Date.now()/120)+s.sd)*r*0.12 : 0;
    ctx.save();
    ctx.beginPath(); ctx.rect(s.x-r*2, s.y-h*2, r*4, h*2+r*0.35); ctx.clip();   // chỉ thấy phần đã nhô khỏi mặt sàn
    const top=s.y+ (1-s.rise)*h - h + bob;
    if(im===ESG_SQ_IMG){
      const _fw=ESG_SQ_IMG.naturalWidth/ESG_SQ_COLS, _fh=ESG_SQ_IMG.naturalHeight/ESG_SQ_ROWS;
      const _k=(f && f._esgPhase==='play' && !f._esgStunned)
        ? Math.floor((f._esgBeat||0)/(ESG_BEAT*ESG_SQ_BEATS/ESG_SQ_N))%ESG_SQ_N : 0;   // lật khung theo đúng nhịp nhạc
      const w=h*_fw/_fh;
      ctx.drawImage(ESG_SQ_IMG, (_k%ESG_SQ_COLS)*_fw, Math.floor(_k/ESG_SQ_COLS)*_fh, _fw,_fh, s.x-w/2, top, w, h);
    } else if(im){
      // ⚠️ ảnh tĩnh user up thường có viền trống quanh con vật, trong khi mỗi ô của GIF đã cắt sát người → vẽ
      // thẳng cả tấm thì lúc đứng yên nhìn BÉ hơn hẳn lúc thổi kèn. Cắt đúng phần có hình rồi mới vẽ cho bằng nhau.
      if(im._crop===undefined) im._crop=computeCropBox(im)||null;
      const _c=im._crop, _cw=_c?_c.sw:im.naturalWidth, _ch=_c?_c.sh:im.naturalHeight;
      const _cx=_c?_c.sx:0, _cy=_c?_c.sy:0;
      // 🫁 đứng yên thì thở nhẹ: phình/xẹp rất khẽ quanh chân cho đỡ cứng như ảnh dán
      const _br=Math.sin(Date.now()/620 + s.sd), _sy=1+_br*0.035, _sx2=1-_br*0.018;
      const w=h*_cw/_ch, _hh=h*_sy, _ww=w*_sx2;
      ctx.drawImage(im, _cx,_cy,_cw,_ch, s.x-_ww/2, top+h-_hh, _ww, _hh);
    }
    else {
      ctx.translate(s.x, top+h*0.5);
      ctx.fillStyle='#4fc3f7'; ctx.beginPath(); ctx.ellipse(0,0,r*0.78,r*0.62,0,0,Math.PI*2); ctx.fill();   // thân
      ctx.fillStyle='#ffb74d'; ctx.beginPath(); ctx.ellipse(0,r*0.05,r*0.5,r*0.36,0,0,Math.PI*2); ctx.fill(); // mai bụng
      ctx.fillStyle='#4fc3f7'; ctx.beginPath(); ctx.arc(-r*0.62,-r*0.42,r*0.34,0,Math.PI*2); ctx.fill();      // đầu
      ctx.fillStyle='#d4a017'; ctx.fillRect(-r*0.2,-r*0.75,r*0.16,r*0.95);                                    // kèn sax
      ctx.beginPath(); ctx.arc(-r*0.12,r*0.2,r*0.24,Math.PI*0.9,Math.PI*2.1); ctx.fill();
    }
    ctx.restore();
  }
}
// 🌊 sóng âm lúc gây dame — kiểu "EQUALIZER": 16 cột nhạc xếp thành vòng quanh Squirtle, bung ra theo nhịp như
// thanh sóng nhạc rồi tan, cộng 1 vòng mảnh đánh dấu đúng mép vùng dame. Toàn nét vẽ (stroke) — không tô mảng,
// không gradient, không shadow → rẻ như 2 vòng tròn cũ.
function _esgDrawWaves(){
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  ctx.lineCap='round';
  for(let i=saxWaves.length-1;i>=0;i--){
    const w=saxWaves[i]; w.t++;
    const k=w.t/24; if(k>=1){ saxWaves.splice(i,1); continue; }
    const ek=1-Math.pow(1-k,3);                              // bung nhanh rồi chậm lại
    const a=1-k;
    // 🎚️ 16 cột equalizer: gốc cột trôi ra xa dần, độ dài mỗi cột theo "âm lượng" ngẫu nhiên của nhịp đó.
    // 🚀 GỘP nét: cột vàng 1 path, cột xanh 1 path, chấm sáng đầu cột 1 path → 3 lệnh vẽ thay vì 32
    const r0=ESG_R*(0.18+0.62*ek);
    ctx.lineWidth=Math.max(1.5, ESG_R*0.045*(1-k*0.5));
    ctx.globalAlpha=a*0.85;
    const pY=new Path2D(), pC=new Path2D(), pD=new Path2D(), dr=Math.max(1.2,ESG_R*0.02*(1-k*0.5));
    for(let j=0;j<16;j++){
      const ang=w.rot+j/16*Math.PI*2, ca=Math.cos(ang), sa=Math.sin(ang)*0.42;   // dẹt theo phối cảnh mặt sàn
      const len=ESG_R*0.26*w.bars[j]*(1-k*0.4), pp=(j%2)?pY:pC;
      pp.moveTo(w.x+ca*r0, w.y+sa*r0); pp.lineTo(w.x+ca*(r0+len), w.y+sa*(r0+len));
      const ex=w.x+ca*(r0+len), ey=w.y+sa*(r0+len); pD.moveTo(ex+dr,ey); pD.arc(ex,ey,dr,0,Math.PI*2);
    }
    ctx.strokeStyle='#ffd54f'; ctx.stroke(pY);
    ctx.strokeStyle='#4dd0e1'; ctx.stroke(pC);
    ctx.globalAlpha=a*0.9; ctx.fillStyle='#ffffff'; ctx.fill(pD);          // ✨ chấm sáng ở đỉnh mỗi cột
    // 💥 nhịp nện: 1 quầng sáng dẹt loé dưới chân rùa đúng lúc phát sóng
    if(k<0.35){ const q=k/0.35;
      ctx.globalAlpha=0.3*(1-q); ctx.fillStyle='#ffd54f';
      ctx.beginPath(); ctx.ellipse(w.x, w.y+ESG_R*0.03, ESG_R*0.28*(1+q*0.8), ESG_R*0.11*(1+q*0.8), 0, 0, Math.PI*2); ctx.fill(); }
    // 🔊 vòng cung "((( )))" bắn ra 2 bên như sóng loa
    ctx.lineWidth=Math.max(1.2, ESG_R*0.022);
    for(let m=0;m<3;m++){
      const kk=k*1.25-m*0.18; if(kk<=0||kk>=1) continue;
      const rr=ESG_R*(0.2+0.55*kk);
      ctx.globalAlpha=(1-kk)*0.75; ctx.strokeStyle= m===1 ? '#80deea' : '#e0f7fa';
      ctx.beginPath();
      ctx.ellipse(w.x, w.y-ESG_R*0.12, rr, rr*0.7, 0, -0.55, 0.55);
      ctx.moveTo(w.x+Math.cos(Math.PI-0.55)*rr, w.y-ESG_R*0.12+Math.sin(Math.PI-0.55)*rr*0.7);
      ctx.ellipse(w.x, w.y-ESG_R*0.12, rr, rr*0.7, 0, Math.PI-0.55, Math.PI+0.55);
      ctx.stroke();
    }
    // vòng mảnh ở ĐÚNG mép vùng dame (cho biết đứng đâu thì dính)
    ctx.globalAlpha=a*0.45; ctx.lineWidth=1.5; ctx.strokeStyle='#ffe082';
    ctx.beginPath(); ctx.ellipse(w.x, w.y, ESG_R*ek, ESG_R*ek*0.42, 0, 0, Math.PI*2); ctx.stroke();
  }
  ctx.restore();
  // ♪ nốt nhạc: chỉ là fillText, bay lên rồi mờ dần
  if(esgNotes.length){
    ctx.save(); ctx.textAlign='center'; ctx.textBaseline='middle';
    for(let i=esgNotes.length-1;i>=0;i--){
      const q=esgNotes[i]; q.t++;
      const k=q.t/40; if(k>=1){ esgNotes.splice(i,1); continue; }
      q.x+=q.vx+Math.sin((q.t+q.sd)/9)*0.35; q.y+=q.vy; q.vy*=0.985;
      ctx.globalAlpha=(1-k)*0.95;
      ctx.fillStyle=q.big?'#ffd54f':'#fff3c4';
      ctx.font=`${Math.round((q.big?15:11)*(W/480))}px serif`;
      ctx.fillText((q.sd|0)%2 ? '♪' : '♫', q.x, q.y);
    }
    ctx.restore();
  }
}
