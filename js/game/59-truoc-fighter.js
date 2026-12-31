
// ===== Gán VFX từ KHO (VFX Library) cho nhân vật theo TÊN =====
// vfx  = hiệu ứng skill chính (Evil Larry: Evil Mode). vfx2 = hiệu ứng đòn thường.
// Đặt tên trong VFX Library cho khớp (không phân biệt hoa thường).
const CHAR_VFX = {
};
// Char đã có TIẾNG ĐÁNH riêng → KHÔNG phát tiếng hit mặc định (minecraft/punch/jojo) khi nó gây dame
// 💥 Char TỰ CÓ hiệu ứng riêng lúc gây dame (playVFX riêng ngay tại chỗ đánh) HOẶC gây hiệu ứng lên địch
// (thiêu đốt / độc) → KHÔNG vẽ thêm impact mặc định nữa, tránh 2 hiệu ứng chồng lên nhau che mất đòn riêng.
// Cùng khuôn mẫu với CHARS_OWN_SOUND ngay bên dưới.
const CHARS_OWN_HIT_VFX = new Set(['husscat','willemdafoe','sungjinchad','lasercat','crazydavecat','unchillguy','mitten','floppa','jotarocat','normallarry','wizardcat','shieldcat','steve','epicsaxguy', 'loadingcat',   // 🏹 Loading Cat: dư âm đỏ riêng (_laHitFx)

  'bibilabu','drivercat','grumpycat','loooongcat','catvader','chillguy','capybara','holycat','evillarry','infinitydoge',
  'feuerkatze','coughcat','rubikcat','mosquitoviolin','pianocat','electricguitarcat','damdamdidi','bongocat',
  'vampirecat','mlemcat','violinbee','bruceleecat']);   // 🥋 Bruce Lee: mực thuỷ mặc riêng (_kfDrawOver)
// 🎵 các char có NHẠC NỀN DÀI (phát liên tục, không phải SFX ngắn 1 phát) — dùng để tự lặn nhạc Damdam khi
// đụng độ char khác cũng đang phát nhạc dài, tránh 2 bài chồng lên nhau. KHÔNG đụng tới SFX ngắn (Yelling
// Women, hit sound...) vì mấy cái đó không nằm trong nhánh check này.
const MUSIC_LOOP_CHARS = new Set(['pianocat','electricguitarcat','mosquitoviolin','damdamdidi','violinbee']);
const CHARS_OWN_SOUND = new Set(['husscat','willemdafoe','sungjinchad','lasercat','crazydavecat','crazedbattlecat','unchillguy','robbierotten','mitten','floppa','jotarocat','normallarry','wizardcat','shieldcat','steve','bruceleecat','gigachadcat','meowl','battlecat','angrycat','loooongcat','duolingo','azel','poordog','ninjacat','morsecat','alottadameguy','cornelius','epicsaxguy','yuki','infinitydoge','mosquitoviolin','popcat','holycat','screamcat','flyingcat','beluga','thevoid','huhcat','applecat','cheems','pakistanguy','spidercat',
  'feuerkatze','uiacat','loooongcat','catvader','kingcheems','kermit','mewingcat','smartguy','hecker','evillarry','suscat','flowercat','depressedcat','damdamdidi','pianocat','electricguitarcat','bongocat',
  'vampirecat','mlemcat','violinbee','bruceleecat']);   // 🥋 Bruce Lee: mực thuỷ mặc riêng (_kfDrawOver)
// tìm Image trong kho theo tên hiển thị (đã có _cols/_rows/_frames/_additive sẵn)
// ⚡ CACHE tra cứu theo TÊN: hàm này bị gọi mỗi frame trong nhiều nhánh vẽ (aura choáng/khiên/hố đen/mũi tên...),
// mà bản gốc quét tuyến tính cả kho + tạo chuỗi trim()/toLowerCase() mới mỗi lần → tốn CPU + rác GC vô ích.
// Chỉ cache ÁNH XẠ tên→id (không cache Image), nên ảnh load xong sau đó vẫn tự nhận đúng ở lần gọi kế tiếp.
// Cache bị xoá ở saveVfxLib()/loadVfxLib() — mọi thao tác thêm/xoá/đổi tên/đổi lưới của người dùng đều đi qua saveVfxLib().
let _vfxNameCache = new Map();
function _vfxNameCacheClear(){ _vfxNameCache.clear(); }
function getLibVfxImg(name){
  if(!name) return null;
  const key=String(name).trim().toLowerCase();
  let id=_vfxNameCache.get(key);
  if(id===undefined){
    let e=vfxLibrary.find(x=>(x.name||'').trim().toLowerCase()===key);
    if(!e) e=vfxLibrary.find(x=>(x.name||'').trim().toLowerCase().includes(key)); // khớp một phần (tên kho dài hơn)
    id = e ? e.id : null; // null = đã tra và CHẮC CHẮN không có → khỏi quét lại mỗi frame
    _vfxNameCache.set(key, id);
  }
  return id ? (vfxLibImgs[id]||null) : null;
}

// Gán lưới sprite-sheet (GIF động đã tách khung) vào 1 Image đã load — trả true nếu chuỗi lưới hợp lệ
function _applyImgGrid(img, gridStr){
  const g=(gridStr||'').trim().toLowerCase().replace('×','x');
  const m=g.match(/^(\d+)(?:x(\d+))?$/);
  if(!m) return false;
  img._cols=+m[1]; img._rows=m[2]?+m[2]:1; img._frames=img._cols*img._rows;
  // ✂️ bỏ các ô TRỐNG ở cuối lưới: GIF ít khung hơn số ô (vd Maxwell 46 khung trong lưới 7×7) → mấy ô thừa trong suốt
  //    làm nhân vật BIẾN MẤT 1 nhịp mỗi vòng lặp
  try{ const iw=img.naturalWidth, ih=img.naturalHeight, cv=document.createElement('canvas'); cv.width=iw; cv.height=ih;
    const g2=cv.getContext('2d'); g2.drawImage(img,0,0); const d=g2.getImageData(0,0,iw,ih).data, fw=Math.floor(iw/img._cols), fh=Math.floor(ih/img._rows);
    let last=-1;
    for(let idx=0; idx<img._cols*img._rows; idx++){ const cc=idx%img._cols, rr=(idx/img._cols)|0; let has=false;
      for(let y=rr*fh; y<(rr+1)*fh && !has; y+=4){ const row=y*iw; for(let x=cc*fw; x<(cc+1)*fw; x+=4){ if(d[(row+x)*4+3]>20){ has=true; break; } } }
      if(has) last=idx; }
    if(last>=0) img._frames=last+1;
  }catch(e){}
  return true;
}
// 🚫 Char có CHI TIẾT MẢNH (chân muỗi, cần đàn...) → bỏ qua bước mask sticker cho MỌI ảnh của nó.
// Lý do: _stickerMask() làm erosion bán kính 4 rồi chỉ giữ mảng liền lớn nhất → mấy sợi mảnh 2-3px bị cắn đứt
// và xoá sạch (đúng lỗi Electric Guitar Cat mất nửa cây đàn, và muỗi mất hết chân).
// 🕺 rickroll: ảnh CẮT TỪ PHIM THẬT nên rìa mềm/khử răng cưa, rất nhiều pixel bán trong suốt. Pipeline mask
// mặc định (ngưỡng alpha ≥215 + erosion r=4 + chỉ giữ mảng lớn nhất) ăn mòn hẳn vào trong so với đường bao
// thật ⇒ viền team vẽ theo hình đã bị teo, nhìn như nắn méo cả avatar. Cho dùng THẲNG alpha gốc: viền bám
// đúng đường bao thật của ảnh, chỉ là viền thêm vào chứ không đụng gì tới hình.
const CHARS_NO_STICKER_MASK = new Set(['shieldcat','mosquitoviolin','rickroll','windguy','scootercat','doorbellchud','samuraicheems','alottadameguy','arabiccat']);   // 🛵🔔 ảnh đã tách nền sạch — mask gọt 4px mép + bỏ mảng rời làm khuyết gương xe/ngón tay/tay cầm xích // 🌬️ The Unknown Guy: avatar có mũi tên xuyên đầu — chi tiết mảnh, mask mặc định (erosion + chỉ giữ mảng lớn nhất) ăn mất mũi tên vì nó tách rời/mỏng hơn bán kính ăn mòn
const _ALL_AVATAR_ARRAYS = () => [avatarImgs, rageAvatarImgs, mouthAvatarImgs, attackAvatarImgs, buffAvatarImgs,
                                  rageAttackAvatarImgs, skill1AvatarImgs, skill2AvatarImgs, skill3AvatarImgs,
                                  skill4AvatarImgs, skill5AvatarImgs];
function _applyNoMaskFlags(){
  for(const i of [...Array.from({length:picks.length},(_,k)=>k), ...Object.keys(_slotCharOverride).map(Number)]){
    const c=getSlotChar(i);
    if(!c || !CHARS_NO_STICKER_MASK.has(c.charKey)) continue;
    for(const arr of _ALL_AVATAR_ARRAYS()){ const im=arr[i]; if(im){ im._noMask=true; im._sil=null; } }
  }
}
function loadAvatars(cb){
  let loaded=0;
  const _slots=[...Array.from({length:picks.length},(_,i)=>i), ..._smnPoolSlots(), ..._nlPoolSlots()];   // 📖 + ô phụ: meme Summoner Cat có thể gọi ra (nạp sẵn ảnh)
  const total=13*_slots.length; // 13 loại ảnh × số slot đang chơi
  function done(){ loaded++; if(loaded===total){ _applyNoMaskFlags(); cb(); } }
  _slots.forEach(i=>_loadSlotImgs(i,done));
}
// nạp 13 loại ảnh của 1 ô (gọi done() đúng 13 lần) — tách ra từ loadAvatars (07/12) để Larry nạp ảnh meme hoá thân giữa trận
function _loadSlotImgs(i,done){
    const char=getSlotChar(i);
    if(char && char.avatarUrl){
      const img=new Image();
      img.onload=()=>{ img._crop=computeCropBox(img); avatarImgs[i]=img; done(); };
      img.onerror=()=>{ avatarImgs[i]=null; done(); };
      img.src=char.avatarUrl;
    } else { avatarImgs[i]=null; done(); }
    if(char && char.rageAvatarUrl){
      const img=new Image();
      img.onload=()=>{ if(!(char.rageAvatarUrlGrid && _applyImgGrid(img,char.rageAvatarUrlGrid))) img._crop=computeCropBox(img); rageAvatarImgs[i]=img; done(); };
      img.onerror=()=>{ rageAvatarImgs[i]=null; done(); };
      img.src=char.rageAvatarUrl;
    } else { rageAvatarImgs[i]=null; done(); }
    if(char && char.mouthAvatarUrl){
      const img=new Image();
      img.onload=()=>{ if(!(char.mouthAvatarUrlGrid && _applyImgGrid(img,char.mouthAvatarUrlGrid))) img._crop=computeCropBox(img); mouthAvatarImgs[i]=img; done(); };
      img.onerror=()=>{ mouthAvatarImgs[i]=null; done(); };
      img.src=char.mouthAvatarUrl;
    } else { mouthAvatarImgs[i]=null; done(); }
    if(char && char.attackAvatarUrl){
      const img=new Image();
      img.onload=()=>{ if(!(char.attackAvatarUrlGrid && _applyImgGrid(img,char.attackAvatarUrlGrid))) img._crop=computeCropBox(img); attackAvatarImgs[i]=img; done(); };
      img.onerror=()=>{ attackAvatarImgs[i]=null; done(); };
      img.src=char.attackAvatarUrl;
    } else { attackAvatarImgs[i]=null; done(); }
    if(char && char.buffAvatarUrl){
      const img=new Image();
      img.onload=()=>{ img._crop=computeCropBox(img); buffAvatarImgs[i]=img; done(); };
      img.onerror=()=>{ buffAvatarImgs[i]=null; done(); };
      img.src=char.buffAvatarUrl;
    } else { buffAvatarImgs[i]=null; done(); }
    if(char && char.rageAttackAvatarUrl){
      const img=new Image();
      img.onload=()=>{ if(!(char.rageAttackAvatarUrlGrid && _applyImgGrid(img,char.rageAttackAvatarUrlGrid))) img._crop=computeCropBox(img); rageAttackAvatarImgs[i]=img; done(); };
      img.onerror=()=>{ rageAttackAvatarImgs[i]=null; done(); };
      img.src=char.rageAttackAvatarUrl;
    } else { rageAttackAvatarImgs[i]=null; done(); }
    if(char && char.skill1AvatarUrl){
      const img=new Image();
      img.onload=()=>{ if(!(char.skill1AvatarUrlGrid && _applyImgGrid(img,char.skill1AvatarUrlGrid))) img._crop=computeCropBox(img); skill1AvatarImgs[i]=img; done(); };
      img.onerror=()=>{ skill1AvatarImgs[i]=null; done(); };
      img.src=char.skill1AvatarUrl;
    } else { skill1AvatarImgs[i]=null; done(); }
    if(char && char.skill2AvatarUrl){
      const img=new Image();
      img.onload=()=>{ if(!(char.skill2AvatarUrlGrid && _applyImgGrid(img,char.skill2AvatarUrlGrid))) img._crop=computeCropBox(img); skill2AvatarImgs[i]=img; done(); };
      img.onerror=()=>{ skill2AvatarImgs[i]=null; done(); };
      img.src=char.skill2AvatarUrl;
    } else { skill2AvatarImgs[i]=null; done(); }
    if(char && char.skill3AvatarUrl){
      const img=new Image();
      img.onload=()=>{ if(!(char.skill3AvatarUrlGrid && _applyImgGrid(img,char.skill3AvatarUrlGrid))) img._crop=computeCropBox(img); skill3AvatarImgs[i]=img; done(); };
      img.onerror=()=>{ skill3AvatarImgs[i]=null; done(); };
      img.src=char.skill3AvatarUrl;
    } else { skill3AvatarImgs[i]=null; done(); }
    if(char && char.skill4AvatarUrl){
      const img=new Image();
      img.onload=()=>{ if(!(char.skill4AvatarUrlGrid && _applyImgGrid(img,char.skill4AvatarUrlGrid))) img._crop=computeCropBox(img); skill4AvatarImgs[i]=img; done(); };
      img.onerror=()=>{ skill4AvatarImgs[i]=null; done(); };
      img.src=char.skill4AvatarUrl;
    } else { skill4AvatarImgs[i]=null; done(); }
    if(char && char.skill5AvatarUrl){
      const img=new Image();
      img.onload=()=>{ if(!(char.skill5AvatarUrlGrid && _applyImgGrid(img,char.skill5AvatarUrlGrid))) img._crop=computeCropBox(img); skill5AvatarImgs[i]=img; done(); };
      img.onerror=()=>{ skill5AvatarImgs[i]=null; done(); };
      img.src=char.skill5AvatarUrl;
    } else { skill5AvatarImgs[i]=null; done(); }
    // VFX chính (skill) — lấy từ KHO theo CHAR_VFX, fallback ảnh upload cũ nếu có
    const _cv = char ? CHAR_VFX[char.charKey] : null;
    if(_cv && _cv.vfx){
      vfxImgs[i]=getLibVfxImg(_cv.vfx); done();
    } else if(char && char.vfxUrl){
      const img=new Image();
      const _grid=(char.vfxGrid||'').toLowerCase().match(/(\d+)\s*[x*×]\s*(\d+)/);
      img.onload=()=>{
        if(_grid){ img._cols=+_grid[1]; img._rows=+_grid[2]; img._frames=img._cols*img._rows; }
        else {
          const det=_detectVfxGrid(img);
          if(det){ img._cols=det.cols; img._rows=det.rows; img._frames=det.frames; }
          else { const fh=img.naturalHeight||1; img._cols=Math.max(1,Math.round(img.naturalWidth/fh)); img._rows=1; img._frames=img._cols; }
        }
        img._additive=_isVfxDarkBg(img);
        vfxImgs[i]=img; done();
      };
      img.onerror=()=>{ vfxImgs[i]=null; done(); };
      img.src=char.vfxUrl;
    } else { vfxImgs[i]=null; done(); }
    // VFX đòn thường — lấy từ KHO theo CHAR_VFX, fallback ảnh upload cũ
    if(_cv && _cv.vfx2){
      vfxImgs2[i]=getLibVfxImg(_cv.vfx2); done();
    } else if(char && char.vfxUrl2){
      const img=new Image();
      img.onload=()=>{
        const det=_detectVfxGrid(img);
        if(det){ img._cols=det.cols; img._rows=det.rows; img._frames=det.frames; }
        else { const fh=img.naturalHeight||1; img._cols=Math.max(1,Math.round(img.naturalWidth/fh)); img._rows=1; img._frames=img._cols; }
        img._additive=_isVfxDarkBg(img);
        vfxImgs2[i]=img; done();
      };
      img.onerror=()=>{ vfxImgs2[i]=null; done(); };
      img.src=char.vfxUrl2;
    } else { vfxImgs2[i]=null; done(); }
}

// tên có dạng "Tên - Biệt hiệu" → tách tên chính (trên) + biệt hiệu (dưới), bỏ dấu gạch
function _nameParts(nm){
  const s=String(nm);
  const i=s.indexOf(' - ');
  if(i>=0) return { main:s.slice(0,i).trim(), title:s.slice(i+3).trim() };
  // (anh 16/12) gạch nối TRẦN là 1 phần của tên (vd "Chiyo-chichi") → KHÔNG tách xuống dòng; biệt hiệu luôn có dạng " - "
  return { main:s, title:'' };
}
function updateVsLabel(){
  const c0=getSlotChar(0), c1=getSlotChar(1);
  const el=document.getElementById('vsLabel');
  const _nm=(c,def)=>{ if(!c) return {main:def,title:''}; const p=_nameParts(c.name); return p; };
  const p0=_nm(c0,'P1'), p1=_nm(c1,'P2');
  const _sp=p=>p.main+(p.title?'<span class="title-line">'+p.title+'</span>':'');
  if(el) el.innerHTML=`<span class="n1">${_sp(p0)}</span><span class="sep">⚔️</span><span class="n2">${_sp(p1)}</span>`;
}
// tên + mô tả ngắn cơ chế 2 nhân vật, hiện dưới arena thay cho CTA Like&Sub cũ (sau 5s vào trận)
function updateMechInfo(){
  const c0=getSlotChar(0), c1=getSlotChar(1);
  const el=document.getElementById('mechInfoWrap');
  if(!el) return;
  const _row=(c,side)=>{
    if(!c) return '<div class="mech-col '+side+'"></div>';
    const nm=_nameParts(c.name).main;
    const sk=CHAR_BLURB_SHORT[c.charKey]||CHAR_BLURB_SHORT._default||'';
    return `<div class="mech-col ${side}"><div class="mech-name">${nm}</div><div class="mech-desc">${sk}</div></div>`;
  };
  el.innerHTML = _row(c0,'p1') + _row(c1,'p2');
}

// ===== Random Tournament: 2 panel 2 bên console (tên giải+season bên trái, info meme→CTA like/sub bên phải) =====
function _rtRenderSideMechInfo(){
  const c0=getSlotChar(0), c1=getSlotChar(1);
  const el=document.getElementById('rtSideMechInfo');
  if(!el) return;
  const _row=(c,side)=>{
    if(!c) return '';
    const nm=_nameParts(c.name).main;
    const sk=CHAR_BLURB_SHORT[c.charKey]||CHAR_BLURB_SHORT._default||'';
    return `<div class="rt-side-mech-row ${side}"><div class="rt-side-mech-name">${nm}</div><div class="rt-side-mech-desc">${sk}</div></div>`;
  };
  el.innerHTML = _row(c0,'p1') + _row(c1,'p2');
}
function _rtShowSidePanels(){
  const left=document.getElementById('rtSidePanelLeft'), right=document.getElementById('rtSidePanelRight');
  if(!left || !right) return;
  const seasonTxt=document.getElementById('rtSidePanelSeasonTxt');
  const _size=(rtState&&rtState.size)||rtPickSize||8;
  const _season=(rtState&&rtState.season)||rtSeason||1;
  if(seasonTxt) seasonTxt.innerHTML=_size+'-PLAYER<br>SEASON '+_season;
  _rtRenderSideMechInfo();
  document.getElementById('rtSideMechInfo').style.display='block';
  left.style.display='block'; right.style.display='block';
}
function _rtHideSidePanels(){
  const left=document.getElementById('rtSidePanelLeft'), right=document.getElementById('rtSidePanelRight');
  if(left) left.style.display='none';
  if(right) right.style.display='none';
}

// Sticker outline: viền trắng quanh ảnh cutout → mèo photo thành "sticker" đồng bộ
const _outCanvas=document.createElement('canvas'); _outCanvas.width=420; _outCanvas.height=420;
const _outCtx=_outCanvas.getContext('2d');
// Tạo bản "mask đặc" của ảnh: xoá pixel bán trong suốt (rìa feather/vệt mờ) → viền không tô quanh chúng
function _stickerMask(img){
  // 🚫 ảnh nào bật cờ _noMask thì DÙNG THẲNG ảnh gốc, không qua xử lý mask ở đây. Cần cho:
  //   • GIF ĐỘNG: hàm này bake ra 1 canvas TĨNH từ khung đầu → ảnh sẽ đứng hình, mất hẳn animation.
  //   • ảnh có chi tiết MẢNH (cần đàn guitar, cán vũ khí...): bước erosion r=4 + "chỉ giữ mảng liền lớn nhất"
  //     bên dưới sẽ cắn đứt rồi xoá luôn phần mảnh đó (đúng lỗi mất nửa cây đàn của Electric Guitar Cat).
  // ⚠️ nhận diện GIF phải dựa vào CHÍNH ảnh đang vẽ, không dựa vào cờ gắn sẵn ở hằng số nguồn:
  // loadAvatars() tạo `new Image()` MỚI từ data-URL, nên mọi thuộc tính gắn trên object gốc đều KHÔNG theo sang.
  if(img._noMask===undefined){
    const _sr=img.src||'';
    img._noMask = _sr.startsWith('data:image/gif') || /\.gif(\?|#|$)/i.test(_sr);
  }
  if(img._noMask) return img;
  if(img._sil) return img._sil;
  const w=img.naturalWidth, h=img.naturalHeight;
  if(!img.complete || !w || !h) return img; // chưa load xong → dùng tạm ảnh gốc, frame sau thử lại
  try{
    const cv=document.createElement('canvas'); cv.width=w; cv.height=h;
    const c=cv.getContext('2d'); c.drawImage(img,0,0);
    const id=c.getImageData(0,0,w,h), d=id.data;
    const N=w*h;
    // 1) ngưỡng alpha: pixel mờ < 150 → coi như trống
    const A=new Uint8Array(N);
    for(let i=0;i<N;i++) A[i]= d[i*4+3]>=215 ? 1 : 0; // chỉ giữ pixel ĐẶC HẲN → loại vùng bán trong suốt (chân/mặt sàn nhạt dính khi cutout)
    // 2) erosion bán kính r: pixel nào có hàng xóm trống trong vùng → bỏ → xoá sợi mảnh (ria mép/feather dọc)
    const r=4, B=new Uint8Array(N);
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){
      let keep=1;
      for(let dy=-r;dy<=r&&keep;dy++) for(let dx=-r;dx<=r;dx++){
        const nx=x+dx, ny=y+dy;
        if(nx<0||ny<0||nx>=w||ny>=h||!A[ny*w+nx]){ keep=0; break; }
      }
      B[y*w+x]=keep;
    }
    // 3) chỉ giữ mảng liên thông LỚN NHẤT (thân chính) → loại đốm rời rạc xa thân (vd dây buộc tóc/phụ kiện)
    //    kẻo viền dập riêng cho đốm đó thành mấy "bong bóng" trắng lơ lửng cạnh đầu
    // ⚠️ BỎ QUA bước này với sprite-sheet nhiều khung (GIF động đã tách) — mỗi khung là 1 mảng liên thông RIÊNG BIỆT,
    //    lọc "chỉ giữ 1 mảng lớn nhất" ở đây sẽ xoá sạch toàn bộ khung hình khác, chỉ còn đúng 1 khung
    if(!((img._frames||1)>1)){
      const label=new Int32Array(N).fill(-1);
      const sizes=[]; const stack=new Int32Array(N);
      for(let i=0;i<N;i++){
        if(!B[i]||label[i]!==-1) continue;
        const lbl=sizes.length;
        let sp=0; stack[sp++]=i; label[i]=lbl; let count=0;
        while(sp>0){
          const idx=stack[--sp]; count++;
          const cx=idx%w, cy=(idx/w)|0;
          if(cx>0){ const ni=idx-1; if(B[ni]&&label[ni]===-1){ label[ni]=lbl; stack[sp++]=ni; } }
          if(cx<w-1){ const ni=idx+1; if(B[ni]&&label[ni]===-1){ label[ni]=lbl; stack[sp++]=ni; } }
          if(cy>0){ const ni=idx-w; if(B[ni]&&label[ni]===-1){ label[ni]=lbl; stack[sp++]=ni; } }
          if(cy<h-1){ const ni=idx+w; if(B[ni]&&label[ni]===-1){ label[ni]=lbl; stack[sp++]=ni; } }
        }
        sizes.push(count);
      }
      if(sizes.length>1){
        let bestLbl=0, bestSize=sizes[0];
        for(let l=1;l<sizes.length;l++) if(sizes[l]>bestSize){ bestSize=sizes[l]; bestLbl=l; }
        for(let i=0;i<N;i++) if(B[i] && label[i]!==bestLbl) B[i]=0;
      }
    }
    for(let i=0;i<N;i++) if(!B[i]) d[i*4+3]=0;
    c.putImageData(id,0,0);
    img._sil=cv;
  }catch(e){ img._sil=img; }
  return img._sil;
}
// 🪞 (anh 23/12 "2 con giống nhau thì viền khác nhau") 1vs1 mà 2 bên CÙNG 1 meme → viền màu đội (xanh / đỏ, khớp màu tên phía trên) cho dễ phân biệt. Chỉ là phần vẽ, không đụng luật.
function _rimMirror(f){ return !(duoCtx||ffa3Ctx) && fighters.some(o=>o!==f && o.type===f.type && o.team!==f.team); }
const MEME_RIM_SOLO=true;   // 🧊 (anh 04/12) 1vs1: viền trắng mảnh thay viền màu đội · false = viền màu đội cũ
function _drawStickerOutline(img, sx,sy,sw,sh, dw,dh, ow, color){ if(img&&img._noOl) return;   // khung bóng mờ (đang tan biến) không có viền
  ow=(ow||4)*0.85; color=color||'#ffffff';   // viền mỏng đi 15% cho MỌI meme (yêu cầu 29/10)
  // ⚡ CACHE viền: dw/dh ổn định mỗi frame (jelly áp qua ctx.scale) → dựng viền 1 lần rồi mỗi frame chỉ 1 drawImage.
  // 🔍 DỰNG Ở ĐỘ PHÂN GIẢI THẬT (29/10, anh chê viền vỡ/không mịn): trước dựng ở cỡ LOGIC (dw×dh) rồi ctx phóng lên theo độ phân giải
  //    canvas (2K = ×2.6…) với smoothing TẮT → mép thành bậc thang. Giờ nhân thêm hệ số phóng hiện tại K của ctx (làm tròn 0.25 để cache ổn định),
  //    dập viền ở cỡ thật rồi vẽ thu về đúng khung logic → mép mịn ở mọi độ phân giải.
  const _T=ctx.getTransform(), K=Math.min(6,Math.max(1,Math.round(Math.hypot(_T.a,_T.b)*4)/4));
  const cw=Math.ceil(dw)+ow*2, ch=Math.ceil(dh)+ow*2;
  // sprite-sheet nhiều khung (GIF động) → PHẢI thêm sx,sy vào key, không thì viền bị đóng băng ở đúng khung đầu tiên lúc cache
  const key=cw+'x'+ch+'@'+Math.round(ow)+color+'k'+K+((img._frames||1)>1?'#'+sx+'_'+sy:'');
  img._olCache=img._olCache||{};
  let oc=img._olCache[key];
  if(!oc){
    const CW=Math.ceil(cw*K), CH=Math.ceil(ch*K), OW=ow*K;
    const tmp=document.createElement('canvas'); tmp.width=CW; tmp.height=CH;
    const t=tmp.getContext('2d');
    t.imageSmoothingEnabled=true; t.imageSmoothingQuality='high';   // mask phóng mượt (đã ở cỡ thật nên không còn bậc thang)
    t.drawImage(_stickerMask(img), sx,sy,sw,sh, OW,OW, dw*K,dh*K);
    t.globalCompositeOperation='source-in'; t.fillStyle=color; t.fillRect(0,0,CW,CH); // silhouette tô 1 màu
    oc=document.createElement('canvas'); oc.width=CW; oc.height=CH;
    const o=oc.getContext('2d');
    const steps=Math.max(24,Math.min(64,Math.round(OW*6)));   // viền dày ở cỡ thật → dập nhiều hướng hơn cho tròn đều
    for(let k=0;k<steps;k++){ const a=k/steps*Math.PI*2; o.drawImage(tmp, Math.cos(a)*OW, Math.sin(a)*OW); }
    // khử răng cưa còn sót: alpha các lần dập cộng dồn → ép lại thành mép sắc nhưng mịn (đường cong alpha ngắn)
    try{ const id=o.getImageData(0,0,CW,CH), d=id.data; for(let i=3;i<d.length;i+=4){ const v=d[i]; d[i]=v<40?0:v>140?255:Math.round((v-40)*2.55); } o.putImageData(id,0,0); }catch(e){}
    img._olCache[key]=oc;
    const ks=Object.keys(img._olCache); if(ks.length>32) delete img._olCache[ks[0]]; // chặn phình cache (nâng lên 32 để đủ chỗ cache hết khung của sprite-sheet GIF động)
  }
  ctx.drawImage(oc, -dw/2-ow, -dh/2-ow, cw, ch);   // canvas viền to gấp K → vẽ thu về đúng khung logic, smoothing bật (mịn)
}

// ⚡ SPRITE GLOW dựng sẵn cho hạt tròn (lửa/độc): ctx.shadowBlur là lệnh ĐẮT NHẤT của canvas và trước đây
// mỗi hạt đều bật shadow riêng → ~10 lệnh vẽ có shadow mỗi frame chỉ riêng particle. Nay bake quầng sáng vào
// 1 canvas nhỏ (1 lần/màu+cỡ) rồi mỗi frame chỉ drawImage — nhìn y hệt, rẻ hơn nhiều lần.
const _glowDiscCache={};
function _glowDisc(color, r, blurMul){
  const rq=Math.max(0.5, Math.round(r*2)/2);           // gom cỡ về bước 0.5px → giới hạn số biến thể
  const key=color+'|'+rq+'|'+blurMul;
  let cv=_glowDiscCache[key];
  if(cv) return cv;
  const blur=rq*blurMul, pad=Math.ceil(blur)+2, side=Math.ceil(rq*2+pad*2);
  cv=document.createElement('canvas'); cv.width=side; cv.height=side;
  const c=cv.getContext('2d');
  c.shadowColor=color; c.shadowBlur=blur;
  c.fillStyle=color;
  c.beginPath(); c.arc(side/2, side/2, rq, 0, Math.PI*2); c.fill();
  c.shadowBlur=0;
  cv._half=side/2;
  _glowDiscCache[key]=cv;
  const ks=Object.keys(_glowDiscCache); if(ks.length>240) delete _glowDiscCache[ks[0]]; // chặn phình cache
  return cv;
}
// 🛡️ TRẦN AN TOÀN cho mảng hạt — dùng CHUNG cho toàn game, không riêng nhân vật nào.
// Trước đây KHÔNG có giới hạn nào: đo Spider Cat 60s thấy 38.776 hạt còn sống và vẫn tăng, mỗi frame phải
// update + vẽ ngần ấy object → tụt fps thảm hại. Vượt trần thì bỏ hạt CŨ NHẤT (chúng cũng sắp tắt),
// hạt mới luôn được giữ. Ở mức ~1200 hạt thì màn hình đã dày đặc, thêm nữa mắt không phân biệt được.
const _PARTICLE_CAP = 1200;
// 🚫 HẠT VĂNG RA LÚC TRÚNG ĐÒN — ĐÃ TẮT theo yêu cầu (đỡ rối mắt + đỡ tốn fps).
// Mọi chỗ rắc hạt lên NGƯỜI BỊ ĐÁNH đều gọi qua đây thay vì spawnParticles, nên muốn bật lại
// thì chỉ cần sửa DUY NHẤT hàm này thành: return spawnParticles.apply(null, arguments);
// (Hạt hào quang/vệt riêng của từng nhân vật — gọi tại this.x — KHÔNG đi qua đây, vẫn chạy bình thường.)
function _hitParticles(){ /* đã tắt */ }
function spawnParticles(x,y,color,count=8,isFire=false,isSpark=false){
  const _over = particles.length + count - _PARTICLE_CAP;
  if(_over > 0) particles.splice(0, _over);
  for(let i=0;i<count;i++){
    const a=Math.random()*Math.PI*2;
    const spd=isFire?Math.random()*2.5+0.5:isSpark?Math.random()*6+2:Math.random()*3+1;
    const vx=isFire?(Math.random()-0.5)*2:Math.cos(a)*spd;
    const vy=isFire?-(Math.random()*3+1):isSpark?-(Math.random()*4+1):Math.sin(a)*spd;
    particles.push({
      x,y,vx,vy,color,isFire,isSpark,
      gravity:isSpark?0.18:0,
      life:isFire?30+Math.random()*25:isSpark?20+Math.random()*15:25+Math.random()*20,
      maxLife:isFire?55:isSpark?35:45,
      size:isFire?Math.random()*4+2:isSpark?Math.random()*2+1:Math.random()*2.5+1
    });
  }
}

function spawnPoisonParticles(x,y,count=8){
  const colors=['#4ade80','#86efac','#7c3aed','#a855f7','#bbf7d0'];
  for(let i=0;i<count;i++){
    const a=Math.random()*Math.PI*2;
    const spd=Math.random()*1.8+0.3;
    particles.push({
      x:x+(Math.random()-0.5)*20,
      y:y+(Math.random()-0.5)*20,
      vx:(Math.random()-0.5)*spd,
      vy:-(Math.random()*1.5+0.5), // nổi lên
      color:colors[Math.floor(Math.random()*colors.length)],
      isPoison:true, isFire:false, isSpark:false,
      gravity:-0.04, // tiếp tục bay lên
      life:40+Math.random()*30,
      maxLife:70,
      size:8+Math.random()*10 // blob to
    });
  }
}

// 💥 (anh 03/12) PHẢN ỨNG TRÚNG ĐÒN — đo từng khung 8 Short kênh Spenn:
//    • đòn GẦN: quay hướng ra xa kẻ đánh, tốc chạy vọt lên THEO DAME (50 → ×1.8 · 100 → ×2.65 · từ 133 trở lên ×3.2) rồi tụt dần 5% mỗi khung về tốc thường (~0.6s)
//    • đòn XA (đạn, tia): khựng nhẹ còn 35% tốc rồi lấy lại đà cũng 5% mỗi khung; tối thiểu 0.7s mới khựng lại lần nữa
//    Chỉ nhân vào bước chạy THƯỜNG (cuối moveLogic) → chiêu lướt / bay / bám tường riêng của từng meme không bị đụng. Không dùng Math.random.
const HR_K=0.0165, HR_MAX=3.2, HR_DECAY=0.95, HR_MIN=25, HR_SLOW=0.35, HR_SLOW_CD=42;
const HR_IMMUNE=new Set(['trainingdummy','evillarry','loooongcat','angrycat']);   // 🛡️ (anh 03/12: "con có cơ chế đặc biệt vẫn phải giữ") miễn đẩy lùi cả trận: Larry đi đường ngôi sao · Long Cat thân tường · Angry Cat bám tường (Gigachad khổng lồ / Berserk <30% / Chonky 5% ở dưới)
// 🏋️ (anh 31/12 "áp full nhé") ĐỘ NẶNG theo dạng biến hình: 1 = như mọi meme · nhẹ hơn thì trúng đòn văng xa hơn · nặng thì chỉ nhích, từ 2 trở lên thân đụng địch là địch bị hất.
//    Số ≈ (to gấp mấy lần)³, trần 5. Meme biến hình mới → thêm 1 dòng ở đây. Đã có luật riêng nên không kê: Chonky (cột cứng), Berserk <30% máu, THE LORD, Trollge (bò tường)
const NANG={
  husscat: f=>f._hs ? HS.NANG[f._hs.ph] : 1,
  gigachad: f=>_gcBig(f) ? 5 : 1,                          // Titan (vốn đã miễn đẩy lùi, giờ đi tới đâu hất tới đó)
  gigachadcat: f=>_gkGiga(f) ? 4 : 1,                      // Gigacat hoá Gigachad
  unchillguy: f=>f._uc && f._uc.form===1 ? 5 : 1,          // CHAOS to gấp đôi
  friendeldritch: ()=>5,                                   // Giant Friend to gấp đôi từ đầu trận
  doge: f=>f.dogeBuffed ? 3 : 1,                           // Buff Doge
  trollface: f=>f._tfNightmare && !f._tg ? 4 : 1,          // dạng nhện
  mechaniccat: f=>f._gd && f._gd.on ? 4 : 1,               // Gundam (sắt)
  grumpycat: f=>f._rageActive ? 1.8 : 1,                   // RAGE to ×1.3
  vampirecat: f=>f._vampBatForm ? 1.5 : 1,                 // Dơi Khổng Lồ ×1.2
  floppa: f=>f._fp ? Math.min(4,Math.pow(1+FP.FOOD_GROW,3*(f._fp.nE||0))) : 1,   // mỗi bát ăn to thêm 10%
  yuki: f=>Math.min(4,Math.pow(1+YK_FISH_GROW,3*(f._ykFishN||0))),               // mỗi con cá to thêm 3%
};
function _doNang(f){ const g=NANG[f.type]; return g ? g(f) : 1; }
function _hrNang(f,m){ const w=_doNang(f); return w===1 ? m : Math.min(w<1 ? 4 : HR_MAX, 1+(m-1)/w); }
function _nangHat(f1,f2,nx,ny){ const w1=_doNang(f1), w2=_doNang(f2); if(w1===w2) return;   // con nặng gấp ≥2 lần chạm thân → con nhẹ bật ra
  const o=w1>w2 ? f2 : f1, c=w1>w2 ? f1 : f2, d=w1>w2 ? 1 : -1; if(Math.max(w1,w2)/Math.min(w1,w2)<2 || !fighters.includes(o) || !fighters.includes(c) || o.team===c.team || HR_IMMUNE.has(o.type) || _hardCC(o) || _hardCC(c) || c.stun>0 || (o.type==='gigachad' && _gcBig(o)) || (o.type==='chonkydog' && o._cdgPhase) || tick-(o._nangT??-999)<42 || _hitMul(o)>1.6 || o._tfVictim || (c._uc && c._uc.act) || (o._arKbT||0)>0 || o._screamPushed || (o._dawaeExecT||0)>0 || o._njGen || o._mmHeld) return;   // đang bị chiêu khác cầm / đẩy, hoặc đang ngậm mồi: để chiêu đó lo
  o._nangT=tick; const v=Math.max(Math.hypot(o.vx,o.vy),(o.topSpeed||5)*_soloMoveMul()*0.6); o.vx=nx*d*v; o.vy=ny*d*v; o._lastAngle=Math.atan2(ny*d,nx*d); o._hrM=2.4; o._hrT=tick; if(c._hs) _hssHuc(c,o); else { playSample('hit_light',0.55); addShake(4,5); spawnParticles((c.x+o.x)/2,Math.max(c.y,o.y)+o.size*0.5,'#cfc6d8',5); } }
function _hitReact(f,dmg,atk){
  if(!(dmg>=HR_MIN) || !atk || atk===f || atk.x===undefined || f.dead || f.hp<=0 || bossCtx || f._mk || _hardCC(f) || _arIsStone(f) || (f._arKbT||0)>0 || f._screamPushed || HR_IMMUNE.has(f.type) || f._snHeld || f._tfSwallowed || (f._dawaeExecT||0)>0 || f._njGen || f._mmHeld || f._acHeld) return;   // đang bị chiêu khác cầm: để chiêu đó lo
  if((f.type==='gigachad' && _gcBig(f)) || (f.type==='berserkcat' && f.hp<f.maxHp*BK_UNSTOP_HP)) return;   // miễn đẩy lùi như mọi đòn khác
  const dx=f.x-atk.x, dy=f.y-atk.y, d=Math.hypot(dx,dy), near=atk.takeDamage && d-f.size-(atk.size||20)<=MELEE_REACH+20;   // đạn bay truyền attacker giả {team,x,y} → đòn xa
  if(!near){ if(tick-(f._hrSlowT??-999)<HR_SLOW_CD || _hitMul(f)>1) return; f._hrSlowT=tick; { const w=_doNang(f); f._hrM=w>1 ? 1-(1-HR_SLOW)/w : HR_SLOW; } f._hrT=tick; return; }
  let m=Math.min(HR_MAX,1+HR_K*dmg); if(f.type==='chonkydog' && !f._cdgPhase) m=1+(m-1)*0.05; m=_hrNang(f,m);
  if(m<=_hitMul(f)) return;   // đang văng mạnh hơn: giữ nguyên
  const a=d>1?Math.atan2(dy,dx):(f._lastAngle||0), sp=Math.max(Math.hypot(f.vx,f.vy),(f.topSpeed||5)*_soloMoveMul()*0.5);
  f.vx=Math.cos(a)*sp; f.vy=Math.sin(a)*sp; f._lastAngle=a; f._hrM=m; f._hrT=tick; }
function _hitMul(f){ if(!f._hrM) return 1; const m=1+(f._hrM-1)*Math.pow(HR_DECAY,Math.max(0,tick-f._hrT)); if(Math.abs(m-1)<0.03){ f._hrM=0; return 1; } return m; }
