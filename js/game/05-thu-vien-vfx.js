
// ===================== DEBUFF VFX (dùng chung toàn bộ char) =====================
const DEBUFF_TYPES = [
  { key:'poison', label:'Độc',        emoji:'☠️', color:'#76ff03' },
  { key:'stun',   label:'Choáng/Stun',emoji:'💫', color:'#f59e0b' },
  { key:'freeze', label:'Đóng băng',  emoji:'❄️', color:'#40c4ff' },
  { key:'slow',   label:'Làm chậm',   emoji:'🐌', color:'#ffcc80' },
  { key:'bleed',  label:'Chảy máu',   emoji:'🩸', color:'#e53935' },
  { key:'burn',   label:'Cháy',       emoji:'🔥', color:'#ff7043' },
];
let debuffVfx = {};        // key -> dataURL
const debuffVfxImgs = {};  // key -> Image (đã nhận diện lưới)
function loadDebuffVfx(){
  try{ const raw=storeGet('cbs_debuff_vfx'); if(raw) debuffVfx=JSON.parse(raw)||{}; }catch(e){ debuffVfx={}; }
  for(const t of DEBUFF_TYPES){
    const url=debuffVfx[t.key];
    if(url){
      const img=new Image();
      img.onload=()=>{ const det=_detectVfxGrid(img); if(det){img._cols=det.cols;img._rows=det.rows;img._frames=det.frames;} else {img._cols=Math.max(1,Math.round(img.naturalWidth/(img.naturalHeight||1)));img._rows=1;img._frames=img._cols;} img._additive=_isVfxDarkBg(img); debuffVfxImgs[t.key]=img; };
      img.src=url;
    } else { debuffVfxImgs[t.key]=null; }
  }
}
// vẽ 1 sprite-sheet lặp theo thời gian (đồng bộ) tại (x,y)
// ❄️ VFX SLOW (vẽ tay, thay hẳn VFX cũ): NHIỀU bông tuyết li ti bám quanh người con bị làm chậm — hình bông tuyết
// 6 cánh có nhánh (theo mẫu VFX cũ). Bông tuyết bake sẵn 1 ảnh (có quầng sáng xanh), mỗi con dính slow chỉ vẽ lại
// ảnh đó ~16 lần ở các điểm cố định quanh mép thân (theo seed riêng nên nhìn như tuyết BÁM, không chạy lung tung),
// mỗi bông tự xoay chậm + lấp lánh + trôi nhẹ.
let _snowSpriteCv=null;
function _snowSprite(){
  if(_snowSpriteCv) return _snowSpriteCv;
  const S=64, c=document.createElement('canvas'); c.width=c.height=S;
  const g=c.getContext('2d'); g.translate(S/2,S/2);
  g.lineCap='round'; g.shadowColor='#7fd8ff'; g.shadowBlur=6;
  for(const [col,lw] of [['rgba(150,220,255,0.9)',4.2],['#ffffff',2.2]]){
    g.strokeStyle=col; g.lineWidth=lw;
    for(let i=0;i<6;i++){
      g.save(); g.rotate(i*Math.PI/3);
      g.beginPath(); g.moveTo(0,0); g.lineTo(0,-24); g.stroke();                              // cánh chính
      for(const [y,l] of [[-9,6],[-16,5]]){                                                   // 2 cặp nhánh chữ V
        g.beginPath(); g.moveTo(0,y); g.lineTo(-l,y-l); g.moveTo(0,y); g.lineTo(l,y-l); g.stroke();
      }
      g.restore();
    }
  }
  g.shadowBlur=0; g.fillStyle='#ffffff'; g.beginPath(); g.arc(0,0,3,0,Math.PI*2); g.fill();  // tâm
  _snowSpriteCv=c; return c;
}
// ai đang dính BẤT KỲ kiểu làm chậm nào (dùng chung cho bông tuyết + lớp xanh lam nhẹ trên người)
function _isSlowedU(u){ return (u._iceSlowTimer||0)>0 || (u._slowTimer||0)>0 || (u._maxwellSlowTimer||0)>0 || (u._droolSlowTimer||0)>0 || (u._cvSlowTimer||0)>0 || (u._pakistanSlowTimer||0)>0 || (u._sgSlowTimer||0)>0 || (u._mlemStacks||0)>0; }
// 🧊 bản tô xanh lam của avatar (cache 1 lần/ảnh) — phủ RẤT NHẸ lên người lúc bị làm chậm
function _slowTint(img){
  if(img._slowTint) return img._slowTint;
  const src=_stickerMask(img);
  const c=document.createElement('canvas'); c.width=src.width; c.height=src.height;
  const g=c.getContext('2d'); g.drawImage(src,0,0);
  g.globalCompositeOperation='source-atop'; g.fillStyle='#6fb8ff'; g.fillRect(0,0,c.width,c.height);
  img._slowTint=c; return c;
}
// ❄️ bông tuyết BÁM trên người: mỗi bông nằm yên 1 chỗ ngẫu nhiên trên/quanh thân (không xoay, không trôi),
// tự hiện lên – lấp lánh ngẫu nhiên – tắt đi, rồi mọc lại ở chỗ ngẫu nhiên khác. Toạ độ tính theo người nên bám theo khi di chuyển.
// ❄️ chùm bông tuyết bung ra 1 lần (vd trúng bóng tuyết) — bông tuyết cùng hình với VFX slow
let snowBursts=[];
function _snowBurst(x,y,size){
  for(let i=0;i<9;i++){ const a=Math.random()*Math.PI*2, sp=0.8+Math.random()*1.8;
    snowBursts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,d:size*(0.12+Math.random()*0.14),t:0,life:22+Math.random()*14,rot:Math.random()*6.28,vr:(Math.random()-0.5)*0.2}); }
}
function _drawSnowBursts(){
  if(!snowBursts.length) return;
  const sp=_snowSprite(); ctx.save();
  for(let i=snowBursts.length-1;i>=0;i--){
    const q=snowBursts[i]; q.t++; if(q.t>=q.life){ snowBursts.splice(i,1); continue; }
    q.x+=q.vx; q.y+=q.vy; q.vx*=0.9; q.vy*=0.9; q.rot+=q.vr;
    ctx.globalAlpha=1-q.t/q.life;
    ctx.save(); ctx.translate(q.x,q.y); ctx.rotate(q.rot); ctx.drawImage(sp,-q.d/2,-q.d/2,q.d,q.d); ctx.restore();
  }
  ctx.restore();
}
// 🌧️ TRẦM CẢM: mây mưa riêng trên đầu — ai nhìn cũng hiểu "đang buồn". Càng nhiều stack mây càng đen, mưa càng
// nặng hạt; từ stack 3 thỉnh thoảng loé sét trong mây. Toàn hình khối + nét vẽ, không gradient → rẻ.
function _drawDepressCloud(u,aO,stO){
  const s=u.size, st=Math.min(4,stO!=null?stO:(u._emotionalStacks||0)), tm=Date.now()/1000;
  const a=aO!=null?aO:Math.min(1,(u._depressDebuffTimer||0)/20);                       // hiện lên / tan đi nhẹ nhàng
  const cx=u.x+Math.sin(tm*1.3)*s*0.05, cy=u.y-s*1.62+Math.sin(tm*2)*s*0.03, w=s*0.95;
  const shade=[118,100,84,70,58][st];                                     // mây đen dần theo stack
  ctx.save();
  // 💧 mưa: vệt mảnh rơi từ đáy mây xuống tới đỉnh đầu
  const nDrop=8+st*4, top=cy+w*0.28, bot=u.y-s*0.55;
  ctx.strokeStyle=`rgba(120,170,230,${0.75*a})`; ctx.lineWidth=Math.max(1,s*0.028); ctx.lineCap='round';
  ctx.beginPath();
  for(let i=0;i<nDrop;i++){
    const fx=cx+((i+0.5)/nDrop-0.5)*w*1.5, sp=0.9+((i*37)%10)/10;
    const k=((tm*1.6*sp)+(i*0.37))%1, y=top+(bot-top)*k, len=s*0.14;
    ctx.moveTo(fx-len*0.12,y); ctx.lineTo(fx,y+len);
  }
  ctx.globalAlpha=1; ctx.stroke();
  // ☁️ thân mây: 5 khối tròn chồng lên nhau + lớp bóng dưới đáy
  ctx.globalAlpha=0.94*a;
  const puff=(x,y,r,c)=>{ ctx.fillStyle=c; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); };
  const c1=`rgb(${shade},${shade+8},${shade+20})`, c2=`rgb(${shade-18},${shade-12},${shade})`;
  puff(cx-w*0.42,cy+w*0.08,w*0.3,c2); puff(cx+w*0.44,cy+w*0.09,w*0.28,c2);
  puff(cx-w*0.18,cy-w*0.1,w*0.38,c1); puff(cx+w*0.2,cy-w*0.06,w*0.34,c1); puff(cx,cy+w*0.1,w*0.36,c1);
  ctx.fillStyle=c2; ctx.fillRect(cx-w*0.62,cy+w*0.08,w*1.24,w*0.26);   // đáy mây phẳng
  // ⚡ sét loé trong mây (từ stack 3)
  if(st>=3 && Math.sin(tm*7.3)>0.93){
    ctx.strokeStyle='rgba(255,245,170,0.95)'; ctx.lineWidth=Math.max(1.2,s*0.04);
    ctx.beginPath(); ctx.moveTo(cx+w*0.05,cy+w*0.1); ctx.lineTo(cx-w*0.08,cy+w*0.3); ctx.lineTo(cx+w*0.06,cy+w*0.3); ctx.lineTo(cx-w*0.1,cy+w*0.55); ctx.stroke();
  }
  ctx.restore();
}
// 🔋 thanh stack trầm cảm: CỤC PIN "năng lượng sống" 5 vạch dưới chân — mỗi stack tụt 1 vạch. Pin đổi màu theo
// mức còn lại (xanh → vàng → cam → đỏ); còn đúng 1 vạch (sắp nổ EMOTIONAL DAMAGE) thì vạch đỏ nhấp nháy + pin run.
function _drawTearMeter(u,stO){
  const st=Math.min(5,stO!=null?stO:(u._emotionalStacks||0)), left=5-st, s=u.size, tm=Date.now()/1000;
  const bw=s*1.0, bh=s*0.36, x0=u.x-bw/2, y0=u.y+s+s*0.18, warn=left<=1;
  const jx=warn?Math.sin(tm*40)*s*0.015:0, jy=warn?Math.cos(tm*37)*s*0.012:0;
  const col = left>=4 ? '#4caf50' : left===3 ? '#fdd835' : left===2 ? '#ff9800' : '#f44336';
  ctx.save(); ctx.translate(jx,jy);
  const r=bh*0.22, lw=Math.max(1.5,s*0.04);
  // vỏ pin
  ctx.fillStyle='rgba(15,18,24,0.72)';
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0,y0,bw,bh,r) : ctx.rect(x0,y0,bw,bh); ctx.fill();
  ctx.lineWidth=lw; ctx.strokeStyle='rgba(235,240,245,0.95)'; ctx.stroke();
  ctx.fillStyle='rgba(235,240,245,0.95)'; ctx.fillRect(x0+bw, y0+bh*0.3, bw*0.07, bh*0.4);   // núm pin
  // 5 vạch: còn lại bao nhiêu thì tô bấy nhiêu (từ trái sang)
  const pad=bw*0.06, gap=bw*0.03, cw=(bw-pad*2-gap*4)/5, ch=bh-pad*1.6;
  for(let i=0;i<5;i++){
    const on=i<left;
    if(on && warn && Math.sin(tm*12)<0) continue;                      // vạch cuối nhấp nháy
    ctx.fillStyle= on ? col : 'rgba(255,255,255,0.08)';
    ctx.fillRect(x0+pad+i*(cw+gap), y0+pad*0.8, cw, ch);
  }
  ctx.restore();
}
// 🌫️ người đang trầm cảm: ám một lớp xám xanh u ám nhẹ (cache 1 lần/ảnh)
// 👻 bị Giám Ngục hút hồn: bản TÁI NHỢT (mất 60% màu + sáng lên chút) dựng sẵn 1 lần — phủ lên sprite thay cho ctx.filter (nặng)
function _soulPale(img){
  if(img._soulPale) return img._soulPale;
  const src=_stickerMask(img);
  const c=document.createElement('canvas'); c.width=src.width; c.height=src.height;
  const g=c.getContext('2d'); g.drawImage(src,0,0);
  g.globalCompositeOperation='saturation'; g.fillStyle='rgba(128,128,128,0.6)'; g.fillRect(0,0,c.width,c.height);
  g.globalCompositeOperation='screen'; g.fillStyle='rgb(22,22,22)'; g.fillRect(0,0,c.width,c.height);
  g.globalCompositeOperation='destination-in'; g.drawImage(src,0,0);
  img._soulPale=c; return c;
}
function _gloomTint(img){
  if(img._gloomTint) return img._gloomTint;
  const src=_stickerMask(img);
  const c=document.createElement('canvas'); c.width=src.width; c.height=src.height;
  const g=c.getContext('2d'); g.drawImage(src,0,0);
  g.globalCompositeOperation='source-atop'; g.fillStyle='#3d4a5c'; g.fillRect(0,0,c.width,c.height);
  img._gloomTint=c; return c;
}
function _drawSlowFrost(u){
  const sp=_snowSprite(), s=u.size;
  if(!u._snowF) u._snowF=[];
  const F=u._snowF;
  const spawn=q=>{ const a=Math.random()*Math.PI*2, r=Math.sqrt(Math.random())*s*1.05;
    q.dx=Math.cos(a)*r; q.dy=Math.sin(a)*r*1.05; q.d=s*(0.11+Math.random()*0.14);
    q.t=0; q.life=45+Math.random()*70; q.tw=0.08+Math.random()*0.14; q.ph=Math.random()*6.28; q.rot=Math.random()*Math.PI; return q; };
  while(F.length<16){ const q=spawn({}); q.t=Math.random()*q.life; F.push(q); }   // lần đầu: rải đều tuổi cho khỏi hiện cùng lúc
  ctx.save();
  for(const q of F){
    q.t++; if(q.t>=q.life) spawn(q);
    const k=q.t/q.life, fade=Math.min(1,k*6)*Math.min(1,(1-k)*6);              // hiện lên / tắt đi nhanh
    const tw=0.45+0.55*Math.max(0,Math.sin(q.t*q.tw+q.ph));                     // lấp lánh ngẫu nhiên từng bông
    ctx.globalAlpha=fade*tw;
    ctx.save(); ctx.translate(u.x+q.dx, u.y+q.dy); ctx.rotate(q.rot);
    ctx.drawImage(sp,-q.d/2,-q.d/2,q.d,q.d);
    ctx.restore();
  }
  ctx.restore();
}
function _drawDebuffFX(img, x, y, sizePx){
  if(!img||!img.complete||!img.naturalWidth) return;
  const cols=img._cols||1, rows=img._rows||1, frames=img._frames||(cols*rows);
  const fw=img.naturalWidth/cols, fh=img.naturalHeight/rows;
  const fr=Math.floor(Date.now()/55) % frames; // ~18fps loop
  const sx=(fr%cols)*fw, sy=Math.floor(fr/cols)*fh;
  const sc=sizePx/fw, dW=fw*sc, dH=fh*sc;
  ctx.save(); ctx.translate(x,y);
  if(img._additive) ctx.globalCompositeOperation='lighter';
  ctx.drawImage(img, sx,sy, fw,fh, -dW/2,-dH/2, dW,dH);
  ctx.restore();
}
// loadDebuffVfx() — dời vào _boot()

// ===================== 🎬 VFX LIBRARY (thư viện hiệu ứng, preview chạy thật) =====================
let vfxLibrary = [];        // [{id, name, url, grid:'', additive:null|true|false}]
const vfxLibImgs = {};      // id -> Image (đã gắn _cols/_rows/_frames/_additive)
const _vfxLibState = {};    // id -> {frame, ft, t} trạng thái animation preview
let _vfxLibRAF = null;
function saveVfxLib(){ _vfxNameCacheClear(); try{ storeSet('cbs_vfx_library', JSON.stringify(vfxLibrary)); }catch(e){} }
function _buildVfxLibImg(e){
  const img = new Image();
  img.onload = ()=>{
    let cols, rows, frames;
    const g = (e.grid||'').trim().toLowerCase().replace('×','x');
    const m = g.match(/^(\d+)(?:x(\d+))?$/);
    if(m){ cols=+m[1]; rows=m[2]?+m[2]:1; frames=cols*rows; }
    else {
      const det=_detectVfxGrid(img);
      if(det){ cols=det.cols; rows=det.rows; frames=det.frames; }
      else { cols=Math.max(1,Math.round(img.naturalWidth/(img.naturalHeight||1))); rows=1; frames=cols; }
    }
    img._cols=cols; img._rows=rows; img._frames=frames;
    img._additiveAuto=_isVfxDarkBg(img);
    img._additive=(e.additive==null)?img._additiveAuto:!!e.additive;
    img._flip=(e.flip==null)?true:!!e.flip; // hướng sprite khi bay theo vận tốc: true=lật 180° (mặc định, khớp VFX cũ), false=giữ nguyên hướng gốc
    _vfxLibState[e.id]={frame:0,ft:0,t:0};
    const meta=document.getElementById('vfxmeta_'+e.id);
    if(meta) meta.textContent=cols+'×'+rows+' · '+frames+'f · '+(img._additive?'✨ glow':'normal');
    // 🩹 VFX nền đen kiểu glow nhưng KHÔNG có alpha trong suốt thật (ảnh đục hoàn toàn) → tự vá: alpha = độ sáng
    // (đây là nguyên nhân gây "viền vuông đen" khi vẽ VFX loại này lên nền sáng — vá 1 lần, tự áp dụng lại mỗi lần mở game)
    if(img._additiveAuto && _isVfxFullyOpaque(img)){
      _fixOpaqueVfxAlpha(img, (fixed)=>{
        fixed._cols=cols; fixed._rows=rows; fixed._frames=frames;
        fixed._additiveAuto=true; fixed._additive=(e.additive==null)?true:!!e.additive;
        fixed._flip=img._flip;
        vfxLibImgs[e.id]=fixed; // thay ảnh đang dùng bằng bản đã vá alpha
        _vfxLibState[e.id]={frame:0,ft:0,t:0};
      });
    }
  };
  img.src=e.url;
  vfxLibImgs[e.id]=img;
}
// dò xem ảnh có ĐỤC HOÀN TOÀN không (alpha~255 khắp nơi) — dấu hiệu ảnh "nền đen" không có transparency thật,
// chỉ trông giống trong suốt vì màu quá tối, sẽ lộ viền vuông khi vẽ additive/normal lên nền sáng
function _isVfxFullyOpaque(img){
  try{
    const w=img.naturalWidth, h=img.naturalHeight;
    const cv=document.createElement('canvas'); cv.width=w; cv.height=h;
    const c=cv.getContext('2d'); c.drawImage(img,0,0);
    const d=c.getImageData(0,0,w,h).data;
    const stepX=Math.max(1,Math.floor(w/60)), stepY=Math.max(1,Math.floor(h/60));
    let checked=0, opaque=0;
    for(let y=0;y<h;y+=stepY){ for(let x=0;x<w;x+=stepX){ checked++; if(d[(y*w+x)*4+3]>=250) opaque++; } }
    return checked>0 && (opaque/checked)>0.97;
  }catch(e){ return false; }
}
// vá: chuyển ảnh "nền đen đục" thành có alpha thật = độ sáng (RGB giữ nguyên) — kỹ thuật chuẩn cho VFX glow
function _fixOpaqueVfxAlpha(img, cb){
  try{
    const w=img.naturalWidth, h=img.naturalHeight;
    const cv=document.createElement('canvas'); cv.width=w; cv.height=h;
    const c=cv.getContext('2d'); c.drawImage(img,0,0);
    const imgData=c.getImageData(0,0,w,h);
    const d=imgData.data;
    for(let i=0;i<d.length;i+=4){ d[i+3]=Math.max(d[i],d[i+1],d[i+2]); }
    c.putImageData(imgData,0,0);
    const fixed=new Image();
    fixed.onload=()=>cb(fixed);
    fixed.src=cv.toDataURL('image/png');
  }catch(e){ /* lỗi (VD ảnh dính CORS) → bỏ qua, giữ nguyên ảnh gốc */ }
}
function loadVfxLib(){
  _vfxNameCacheClear(); // kho vừa được nạp/seed lại → bỏ toàn bộ ánh xạ tên→id cũ
  try{ const raw=storeGet('cbs_vfx_library'); if(raw) vfxLibrary=JSON.parse(raw)||[]; }catch(e){ vfxLibrary=[]; }
  _fanAvatarsLoad();   // 🖼️ ảnh đại diện các nhân vật fan (m tự upload, xem fanPickAvatar)
  vfxLibrary.forEach(_buildVfxLibImg);
  // 🌱 danh sach ID cac VFX auto-seed DA tung duoc them - dung de KHONG tu them lai neu ban da xoa no di (ton trong viec xoa thu cong),
  // chi seed dung 1 LAN DUY NHAT cho moi ID, khong phai "moi lan load neu thieu ten"
  let _vfxSeedDone={};
  try{ const _vsd=storeGet('cbs_vfx_seed_done'); if(_vsd) _vfxSeedDone=JSON.parse(_vsd)||{}; }catch(e){ _vfxSeedDone={}; }
  // 🧨 auto-seed "TNT Explosion" vào kho VFX của MỌI trình duyệt (chỉ 1 lần, idempotent theo tên) — để bạn thấy/đổi tên/tái sử dụng được trong kho như VFX tự upload,
  // đồng thời TNT của Maxwell hoạt động ngay không cần tự tay upload lại
  if(!_vfxSeedDone['vfx_tnt_explosion_default']){
    if(!vfxLibrary.some(v=>(v.name||'').trim().toLowerCase()==='tnt explosion')){
    const _tntEntry={ id:'vfx_tnt_explosion_default', name:'TNT Explosion', url:MAXWELL_TNT_EXPLOSION_VFX_IMG.src, grid:'6x5', additive:null };
    vfxLibrary.push(_tntEntry);
    _buildVfxLibImg(_tntEntry);
    saveVfxLib();
    }
    _vfxSeedDone['vfx_tnt_explosion_default']=true;
  }
  // 🗡️ auto-seed bộ VFX "VividMotion Combat Arcana Vol.1" (Sonicwind Slash Sword / Thunder Rapier Thrust / Void Sythe) — idempotent theo tên
  if(!_vfxSeedDone['vfx_vma_sonic_wind_slash']){
    if(!vfxLibrary.some(v=>(v.name||'').trim().toLowerCase()==='sonic wind slash')){
    const _e_vfx_vma_sonic_wind_slash={ id:'vfx_vma_sonic_wind_slash', name:'Sonic Wind Slash', url:'assets/vfx/vfx_vma_sonic_wind_slash.webp', grid:'10x2', additive:null };
    vfxLibrary.push(_e_vfx_vma_sonic_wind_slash); _buildVfxLibImg(_e_vfx_vma_sonic_wind_slash);
    }
    _vfxSeedDone['vfx_vma_sonic_wind_slash']=true;
  }
  if(!_vfxSeedDone['vfx_vma_sonic_blade_beam']){
    if(!vfxLibrary.some(v=>(v.name||'').trim().toLowerCase()==='sonic blade beam')){
    const _e_vfx_vma_sonic_blade_beam={ id:'vfx_vma_sonic_blade_beam', name:'Sonic Blade Beam', url:'assets/vfx/vfx_vma_sonic_blade_beam.webp', grid:'10x2', additive:null };
    vfxLibrary.push(_e_vfx_vma_sonic_blade_beam); _buildVfxLibImg(_e_vfx_vma_sonic_blade_beam);
    }
    _vfxSeedDone['vfx_vma_sonic_blade_beam']=true;
  }
  if(!_vfxSeedDone['vfx_vma_sonic_impact_burst']){
    if(!vfxLibrary.some(v=>(v.name||'').trim().toLowerCase()==='sonic impact burst')){
    const _e_vfx_vma_sonic_impact_burst={ id:'vfx_vma_sonic_impact_burst', name:'Sonic Impact Burst', url:'assets/vfx/vfx_vma_sonic_impact_burst.webp', grid:'8x2', additive:null };
    vfxLibrary.push(_e_vfx_vma_sonic_impact_burst); _buildVfxLibImg(_e_vfx_vma_sonic_impact_burst);
    }
    _vfxSeedDone['vfx_vma_sonic_impact_burst']=true;
  }
  // 🗡️ auto-seed "Slash 3" (Pixel Art Animations - Slashes, 128x128, color5) — 9 khung xếp 1 hàng ngang
  if(!_vfxSeedDone['vfx_slash3_color5']){
    if(!vfxLibrary.some(v=>(v.name||'').trim().toLowerCase()==='slash 3')){
    const _e_vfx_slash3={ id:'vfx_slash3_color5', name:'Slash 3', url:'assets/vfx/vfx_slash3_color5.webp', grid:'9x1', additive:null };
    vfxLibrary.push(_e_vfx_slash3); _buildVfxLibImg(_e_vfx_slash3);
    }
    _vfxSeedDone['vfx_slash3_color5']=true;
  }
  if(!_vfxSeedDone['vfx_vma_thunder_rapier_thrust']){
    if(!vfxLibrary.some(v=>(v.name||'').trim().toLowerCase()==='thunder rapier thrust')){
    const _e_vfx_vma_thunder_rapier_thrust={ id:'vfx_vma_thunder_rapier_thrust', name:'Thunder Rapier Thrust', url:'assets/vfx/vfx_vma_thunder_rapier_thrust.webp', grid:'10x2', additive:null };
    vfxLibrary.push(_e_vfx_vma_thunder_rapier_thrust); _buildVfxLibImg(_e_vfx_vma_thunder_rapier_thrust);
    }
    _vfxSeedDone['vfx_vma_thunder_rapier_thrust']=true;
  }
  if(!_vfxSeedDone['vfx_vma_thunder_static_pop']){
    if(!vfxLibrary.some(v=>(v.name||'').trim().toLowerCase()==='thunder static pop')){
    const _e_vfx_vma_thunder_static_pop={ id:'vfx_vma_thunder_static_pop', name:'Thunder Static Pop', url:'assets/vfx/vfx_vma_thunder_static_pop.webp', grid:'8x2', additive:null };
    vfxLibrary.push(_e_vfx_vma_thunder_static_pop); _buildVfxLibImg(_e_vfx_vma_thunder_static_pop);
    }
    _vfxSeedDone['vfx_vma_thunder_static_pop']=true;
  }
  if(!_vfxSeedDone['vfx_vma_voltaic_needle']){
    if(!vfxLibrary.some(v=>(v.name||'').trim().toLowerCase()==='voltaic needle')){
    const _e_vfx_vma_voltaic_needle={ id:'vfx_vma_voltaic_needle', name:'Voltaic Needle', url:'assets/vfx/vfx_vma_voltaic_needle.webp', grid:'8x2', additive:null };
    vfxLibrary.push(_e_vfx_vma_voltaic_needle); _buildVfxLibImg(_e_vfx_vma_voltaic_needle);
    }
    _vfxSeedDone['vfx_vma_voltaic_needle']=true;
  }
  if(!_vfxSeedDone['vfx_vma_void_reaper_scythe']){
    if(!vfxLibrary.some(v=>(v.name||'').trim().toLowerCase()==='void reaper scythe')){
    const _e_vfx_vma_void_reaper_scythe={ id:'vfx_vma_void_reaper_scythe', name:'Void Reaper Scythe', url:'assets/vfx/vfx_vma_void_reaper_scythe.webp', grid:'6x4', additive:null };
    vfxLibrary.push(_e_vfx_vma_void_reaper_scythe); _buildVfxLibImg(_e_vfx_vma_void_reaper_scythe);
    }
    _vfxSeedDone['vfx_vma_void_reaper_scythe']=true;
  }
  if(!_vfxSeedDone['vfx_vma_null_singularity']){
    if(!vfxLibrary.some(v=>(v.name||'').trim().toLowerCase()==='null singularity')){
    const _e_vfx_vma_null_singularity={ id:'vfx_vma_null_singularity', name:'Null Singularity', url:'assets/vfx/vfx_vma_null_singularity.webp', grid:'10x3', additive:null };
    vfxLibrary.push(_e_vfx_vma_null_singularity); _buildVfxLibImg(_e_vfx_vma_null_singularity);
    }
    _vfxSeedDone['vfx_vma_null_singularity']=true;
  }
  if(!_vfxSeedDone['vfx_vma_void_event_collapse']){
    if(!vfxLibrary.some(v=>(v.name||'').trim().toLowerCase()==='void event collapse')){
    const _e_vfx_vma_void_event_collapse={ id:'vfx_vma_void_event_collapse', name:'Void Event Collapse', url:'assets/vfx/vfx_vma_void_event_collapse.webp', grid:'4x6', additive:null };
    vfxLibrary.push(_e_vfx_vma_void_event_collapse); _buildVfxLibImg(_e_vfx_vma_void_event_collapse);
    }
    _vfxSeedDone['vfx_vma_void_event_collapse']=true;
  }
  // 🦠 auto-seed bộ VFX "Coronavirus Classic" (ghép từ coronavirus_spriteanimation/classic) — idempotent theo tên
  if(!_vfxSeedDone['vfx_corona_hit']){
    if(!vfxLibrary.some(v=>(v.name||'').trim().toLowerCase()==='coronavirus hit')){
    const _e_vfx_corona_hit={ id:'vfx_corona_hit', name:'Coronavirus Hit', url:'assets/vfx/vfx_corona_hit.webp', grid:'5x2', additive:null };
    vfxLibrary.push(_e_vfx_corona_hit); _buildVfxLibImg(_e_vfx_corona_hit);
    }
    _vfxSeedDone['vfx_corona_hit']=true;
  }
  if(!_vfxSeedDone['vfx_corona_pulse']){
    if(!vfxLibrary.some(v=>(v.name||'').trim().toLowerCase()==='coronavirus pulse')){
    const _e_vfx_corona_pulse={ id:'vfx_corona_pulse', name:'Coronavirus Pulse', url:'assets/vfx/vfx_corona_pulse.webp', grid:'7x1', additive:null };
    vfxLibrary.push(_e_vfx_corona_pulse); _buildVfxLibImg(_e_vfx_corona_pulse);
    }
    _vfxSeedDone['vfx_corona_pulse']=true;
  }
  // dọn các pose corona không dùng đã lỡ seed trước đây (chỉ giữ Hit + Pulse — 2 cái duy nhất được code gọi tới)
  const _corRemoveNames=['coronavirus attack','coronavirus death','coronavirus idle','coronavirus idle alt'];
  vfxLibrary = vfxLibrary.filter(v=>!_corRemoveNames.includes((v.name||'').trim().toLowerCase()));
  saveVfxLib();
  storeSet('cbs_vfx_seed_done', JSON.stringify(_vfxSeedDone));
  saveVfxLib();
}
let _vfxLibReturnScreen='selectScreen';
function openVfxLib(returnScreen){
  if(window.PLAY_ONLY) return;   // 🔒 bản online chỉ để chơi
  _vfxLibReturnScreen = returnScreen || 'selectScreen';
  document.getElementById(_vfxLibReturnScreen).classList.remove('active');
  document.getElementById('vfxLibScreen').classList.add('active');
  renderVfxLib();
  if(!_vfxLibRAF) _vfxLibRAF=requestAnimationFrame(_vfxLibTick);
}
function closeVfxLib(){
  if(_vfxLibRAF){ cancelAnimationFrame(_vfxLibRAF); _vfxLibRAF=null; }
  document.getElementById('vfxLibScreen').classList.remove('active');
  document.getElementById(_vfxLibReturnScreen).classList.add('active');
}


// 🎞️ GIF → spritesheet: tự đọc thẳng nhị phân file GIF (GIF87a/89a) + tự giải nén LZW để lấy
// ĐÚNG từng khung gốc — không phụ thuộc trình duyệt có chịu chạy animation cho ảnh ẩn hay không
// (cách cũ dựa vào browser tự phát rồi "chụp" lại canvas, không ổn định nên đổi qua parse tay).
function _lzwDecodeGif(bytes, minCodeSize, pixelCount){
  const clearCode = 1<<minCodeSize, eoiCode = clearCode+1;
  let codeSize, dict, nextCode;
  function resetDict(){
    dict=[]; for(let i=0;i<clearCode;i++) dict[i]=[i];
    nextCode=clearCode+2; codeSize=minCodeSize+1;
  }
  resetDict();
  const out=[];
  let bitBuf=0, bitCnt=0, bp=0, prev=null;
  function readCode(){
    while(bitCnt<codeSize){
      if(bp>=bytes.length) return eoiCode;
      bitBuf|=bytes[bp++]<<bitCnt; bitCnt+=8;
    }
    const c=bitBuf&((1<<codeSize)-1); bitBuf>>=codeSize; bitCnt-=codeSize; return c;
  }
  while(out.length<pixelCount){
    const code=readCode();
    if(code===clearCode){ resetDict(); prev=null; continue; }
    if(code===eoiCode) break;
    let entry;
    if(dict[code]) entry=dict[code];
    else if(code===nextCode && prev) entry=prev.concat([prev[0]]);
    else break; // code hỏng/không hợp lệ → dừng an toàn
    for(let k=0;k<entry.length;k++) out.push(entry[k]);
    if(prev){
      dict[nextCode]=prev.concat([entry[0]]); nextCode++;
      if(nextCode===(1<<codeSize) && codeSize<12) codeSize++;
    }
    prev=entry;
  }
  return out;
}
function _deinterlaceGif(indices, width, height){
  const out=new Array(width*height);
  const passes=[[0,8],[4,8],[2,4],[1,2]];
  let srcRow=0;
  for(const [start,step] of passes){
    for(let row=start; row<height; row+=step){
      const so=srcRow*width, doo=row*width;
      for(let x=0;x<width;x++) out[doo+x]=indices[so+x];
      srcRow++;
    }
  }
  return out;
}
function _parseGifBuffer(buffer){
  const data=new Uint8Array(buffer);
  let p=0;
  const sig=String.fromCharCode(data[0],data[1],data[2],data[3],data[4],data[5]);
  if(sig!=='GIF87a' && sig!=='GIF89a') throw new Error('không phải file GIF hợp lệ');
  p=6;
  const width=data[p]|(data[p+1]<<8); p+=2;
  const height=data[p]|(data[p+1]<<8); p+=2;
  const packed=data[p++];
  const gctFlag=(packed&0x80)!==0, gctSize=2<<(packed&0x07);
  p++; // background color index (không dùng)
  p++; // pixel aspect ratio (không dùng)
  let gct=null;
  if(gctFlag){ gct=[]; for(let i=0;i<gctSize;i++){ gct.push([data[p],data[p+1],data[p+2]]); p+=3; } }
  const frames=[];
  let transIdx=-1, disposal=0, delay=10;
  while(p<data.length){
    const blockType=data[p++];
    if(blockType===0x21){ // extension
      const label=data[p++];
      if(label===0xF9){
        p++; // block size = 4
        const pk=data[p++];
        disposal=(pk>>2)&0x07;
        const transFlag=(pk&0x01)!==0;
        delay=(data[p]|(data[p+1]<<8))*10; p+=2;
        const ti=data[p++]; transIdx=transFlag?ti:-1;
        p++; // block terminator
      } else {
        let size; while((size=data[p++])!==0){ p+=size; }
      }
    } else if(blockType===0x2C){ // image descriptor
      const left=data[p]|(data[p+1]<<8); p+=2;
      const top=data[p]|(data[p+1]<<8); p+=2;
      const w=data[p]|(data[p+1]<<8); p+=2;
      const h=data[p]|(data[p+1]<<8); p+=2;
      const pk=data[p++];
      const lctFlag=(pk&0x80)!==0, interlace=(pk&0x40)!==0, lctSize=2<<(pk&0x07);
      let lct=null;
      if(lctFlag){ lct=[]; for(let i=0;i<lctSize;i++){ lct.push([data[p],data[p+1],data[p+2]]); p+=3; } }
      const minCodeSize=data[p++];
      const lzwBytes=[];
      let size;
      while((size=data[p++])!==0){ for(let i=0;i<size;i++) lzwBytes.push(data[p+i]); p+=size; }
      let indices=_lzwDecodeGif(lzwBytes, minCodeSize, w*h);
      if(interlace) indices=_deinterlaceGif(indices, w, h);
      frames.push({left,top,width:w,height:h,colorTable:lct||gct,transparentIndex:transIdx,disposal,delay,indices});
      transIdx=-1; disposal=0; delay=10;
    } else if(blockType===0x3B || blockType===undefined){ break; } // trailer / hết file
    else { break; } // block lạ → dừng an toàn thay vì loop vô hạn
  }
  if(!frames.length) throw new Error('GIF không có khung hình nào');
  return {width,height,frames};
}
function _renderGifFrames(gif){
  const {width,height,frames}=gif;
  const acc=document.createElement('canvas'); acc.width=width; acc.height=height;
  const actx=acc.getContext('2d');
  const out=[];
  let prevDisposal=0, prevRect=null, prevSnapshot=null;
  for(const f of frames){
    if(prevRect){
      if(prevDisposal===2) actx.clearRect(prevRect.left,prevRect.top,prevRect.width,prevRect.height);
      else if(prevDisposal===3 && prevSnapshot) actx.putImageData(prevSnapshot,prevRect.left,prevRect.top);
    }
    const needSnap=f.disposal===3;
    const beforeSnap=needSnap?actx.getImageData(f.left,f.top,f.width,f.height):null;
    const colorTable=f.colorTable||[[0,0,0]];
    const frameImgData=actx.createImageData(f.width,f.height);
    for(let i=0;i<f.indices.length;i++){
      const ci=f.indices[i];
      if(ci===f.transparentIndex) continue; // để trong suốt (giữ nguyên pixel nền cũ)
      const col=colorTable[ci]||[0,0,0];
      frameImgData.data[i*4]=col[0]; frameImgData.data[i*4+1]=col[1]; frameImgData.data[i*4+2]=col[2]; frameImgData.data[i*4+3]=255;
    }
    // putImageData ghi đè cả pixel alpha=0 → phải vẽ qua 1 canvas tạm rồi drawImage để tôn trọng trong suốt
    const frameCanvas=document.createElement('canvas'); frameCanvas.width=f.width; frameCanvas.height=f.height;
    frameCanvas.getContext('2d').putImageData(frameImgData,0,0);
    actx.drawImage(frameCanvas,f.left,f.top);
    const snapCanvas=document.createElement('canvas'); snapCanvas.width=width; snapCanvas.height=height;
    snapCanvas.getContext('2d').drawImage(acc,0,0);
    out.push({canvas:snapCanvas});
    prevDisposal=f.disposal; prevRect={left:f.left,top:f.top,width:f.width,height:f.height}; prevSnapshot=beforeSnap;
  }
  return out;
}
function _gifFileToSpriteSheet(file, onDone, onError){
  const reader=new FileReader();
  reader.onload=(e)=>{
    try{
      const gif=_parseGifBuffer(e.target.result);
      const rendered=_renderGifFrames(gif);
      const n=Math.max(1,rendered.length);
      const fw=gif.width, fh=gif.height;
      const cols=Math.ceil(Math.sqrt(n)), rows=Math.ceil(n/cols);
      const sheet=document.createElement('canvas'); sheet.width=cols*fw; sheet.height=rows*fh;
      const sctx=sheet.getContext('2d');
      rendered.forEach((fr,i)=>{ sctx.drawImage(fr.canvas,(i%cols)*fw,Math.floor(i/cols)*fh); });
      onDone(sheet.toDataURL('image/png'), cols, rows, n);
    }catch(err){ onError&&onError(err.message||String(err)); }
  };
  reader.onerror=()=>{ onError&&onError('Không đọc được file GIF'); };
  reader.readAsArrayBuffer(file);
}
function onVfxLibFiles(ev){
  const files=[...(ev.target.files||[])];
  const _cntEl=document.getElementById('vfxLibCount');
  files.forEach(f=>{
    const isGif = f.type==='image/gif' || /\.gif$/i.test(f.name);
    const _nm=f.name.replace(/\.[^.]+$/,'').slice(0,24)||'VFX';
    if(isGif){
      if(_cntEl) _cntEl.textContent='⏳ Đang xử lý GIF "'+_nm+'"... (đợi gif chạy hết 1 vòng)';
      _gifFileToSpriteSheet(f, (dataUrl,cols,rows,n)=>{
        const entry={ id:'vfx_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),
          name:_nm, url:dataUrl, grid:cols+'x'+rows, additive:null };
        vfxLibrary.push(entry); _buildVfxLibImg(entry); saveVfxLib(); renderVfxLib();
      }, (err)=>{ alert('Không xử lý được GIF "'+_nm+'": '+err); renderVfxLib(); });
    } else {
      const r=new FileReader();
      r.onload=(e)=>{
        const entry={ id:'vfx_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),
          name:_nm, url:e.target.result, grid:'', additive:null };
        vfxLibrary.push(entry); _buildVfxLibImg(entry); saveVfxLib(); renderVfxLib();
      };
      r.readAsDataURL(f);
    }
  });
  ev.target.value='';
}
function deleteVfx(id){
  const e=vfxLibrary.find(x=>x.id===id);
  if(!confirm('Xoá VFX "'+(e?e.name:'')+'" khỏi thư viện?')) return;
  vfxLibrary=vfxLibrary.filter(x=>x.id!==id);
  delete vfxLibImgs[id]; delete _vfxLibState[id];
  saveVfxLib(); renderVfxLib();
}
function renameVfx(id,val){ const e=vfxLibrary.find(x=>x.id===id); if(e){ e.name=val.slice(0,24); saveVfxLib(); } }
function setVfxGrid(id,val){ const e=vfxLibrary.find(x=>x.id===id); if(e){ e.grid=val.trim(); _buildVfxLibImg(e); saveVfxLib(); } }
function cycleVfxAdditive(id){
  const e=vfxLibrary.find(x=>x.id===id); if(!e) return;
  // bỏ Auto: chỉ 2 trạng thái — glow(true) / normal(false)
  e.additive = (e.additive===false) ? true : false;
  _buildVfxLibImg(e); saveVfxLib(); renderVfxLib();
}
function cycleVfxFlip(id){
  const e=vfxLibrary.find(x=>x.id===id); if(!e) return;
  // hướng sprite khi đạn bay theo vận tốc — bật (mặc định) = lật 180°, tắt = giữ nguyên hướng gốc của ảnh
  e.flip = (e.flip===false) ? true : false;
  _buildVfxLibImg(e); saveVfxLib(); renderVfxLib();
}

// ===================== 🔧 XỬ LÝ SPRITE SHEET LƯỚI KHÔNG ĐỀU (an toàn: cần người nhập số frame/hàng, không tự đoán mù) =====================
// dò các HÀNG có nội dung (alpha>10) trong toàn ảnh
function _vfxDetectRowRanges(d,w,h){
  const rowHas=new Array(h).fill(false);
  for(let y=0;y<h;y++){ for(let x=0;x<w;x++){ if(d[(y*w+x)*4+3]>10){ rowHas[y]=true; break; } } }
  const ranges=[]; let start=-1;
  for(let y=0;y<h;y++){ if(rowHas[y]&&start===-1) start=y; if(!rowHas[y]&&start!==-1){ ranges.push([start,y-1]); start=-1; } }
  if(start!==-1) ranges.push([start,h-1]);
  return ranges;
}
// dò các CỘT có nội dung trong khoảng [y0,y1] của 1 hàng
function _vfxDetectColRanges(d,w,y0,y1){
  const colHas=new Array(w).fill(false);
  for(let y=y0;y<=y1;y++){ for(let x=0;x<w;x++){ if(d[(y*w+x)*4+3]>10) colHas[x]=true; } }
  const ranges=[]; let start=-1;
  for(let x=0;x<w;x++){ if(colHas[x]&&start===-1) start=x; if(!colHas[x]&&start!==-1){ ranges.push([start,x-1]); start=-1; } }
  if(start!==-1) ranges.push([start,w-1]);
  return ranges;
}
// gộp các range cách nhau <= tol (khe hở nhỏ do viền mờ/anti-alias, không phải khoảng trống thật giữa 2 frame)
function _vfxMergeClose(ranges,tol){
  const merged=[];
  for(const r of ranges){
    if(merged.length && r[0]-merged[merged.length-1][1]<=tol) merged[merged.length-1][1]=r[1];
    else merged.push([r[0],r[1]]);
  }
  return merged;
}
// chỉnh số range về ĐÚNG targetCount: thiếu thì tách range rộng nhất làm đôi, dư thì gộp range hẹp nhất vào hàng xóm gần nhất
function _vfxSplitToCount(ranges,targetCount){
  ranges=ranges.map(r=>[r[0],r[1]]);
  while(ranges.length<targetCount){
    let bi=0,bw=-1;
    ranges.forEach((r,i)=>{ const w=r[1]-r[0]; if(w>bw){bw=w;bi=i;} });
    const [a,b]=ranges[bi], mid=Math.floor((a+b)/2);
    ranges.splice(bi,1,[a,mid],[mid+1,b]);
  }
  while(ranges.length>targetCount){
    let si=0,sw=Infinity;
    ranges.forEach((r,i)=>{ const w=r[1]-r[0]; if(w<sw){sw=w;si=i;} });
    if(si>0 && (si===ranges.length-1 || (ranges[si][0]-ranges[si-1][1])<=(ranges[si+1][0]-ranges[si][1]))){ ranges[si-1][1]=ranges[si][1]; ranges.splice(si,1); }
    else { ranges[si][1]=ranges[si+1][1]; ranges.splice(si+1,1); }
  }
  return ranges;
}
function processIrregularVfx(id, rowCountsStr){
  const e=vfxLibrary.find(x=>x.id===id); if(!e) return;
  const rowCounts=String(rowCountsStr||'').split(',').map(s=>parseInt(s.trim(),10)).filter(n=>n>0);
  if(!rowCounts.length){ alert('Nhập số frame mỗi hàng trước, ví dụ: 6,4,4'); return; }
  const img=vfxLibImgs[id];
  if(!img || !img.complete || !img.naturalWidth){ alert('Ảnh chưa load xong, thử lại sau 1s'); return; }
  const w=img.naturalWidth, h=img.naturalHeight;
  const srcCv=document.createElement('canvas'); srcCv.width=w; srcCv.height=h;
  const srcCx=srcCv.getContext('2d'); srcCx.drawImage(img,0,0);
  let d; try{ d=srcCx.getImageData(0,0,w,h).data; }catch(err){ alert('Không đọc được ảnh (lỗi CORS?)'); return; }
  let rowRanges=_vfxMergeClose(_vfxDetectRowRanges(d,w,h), 10);
  if(rowRanges.length!==rowCounts.length){
    alert('Dò được '+rowRanges.length+' hàng có nội dung, nhưng m nhập '+rowCounts.length+' hàng. Kiểm tra lại số nhập (cách nhau bởi dấu phẩy, đúng số hàng thật trong ảnh) rồi thử lại.');
    return;
  }
  const frames=[];
  rowRanges.forEach(([y0,y1],ri)=>{
    let cols=_vfxMergeClose(_vfxDetectColRanges(d,w,y0,y1), 12);
    cols=_vfxSplitToCount(cols, rowCounts[ri]);
    cols.forEach(([x0,x1])=>frames.push({x0,y0,x1,y1}));
  });
  const total=frames.length;
  let bestCols=total, bestRows=1;
  for(let c=Math.ceil(Math.sqrt(total)); c<=total; c++){ if(total%c===0){ bestCols=c; bestRows=total/c; break; } }
  const ext=frames.map(fr=>({fw:fr.x1-fr.x0+1, fh:fr.y1-fr.y0+1, fr}));
  const maxW=Math.max(...ext.map(f=>f.fw)), maxH=Math.max(...ext.map(f=>f.fh));
  const outCv=document.createElement('canvas'); outCv.width=maxW*bestCols; outCv.height=maxH*bestRows;
  const outCx=outCv.getContext('2d');
  ext.forEach((f,i)=>{
    const col=i%bestCols, row=(i/bestCols)|0;
    const dx=col*maxW+Math.floor((maxW-f.fw)/2), dy=row*maxH+(maxH-f.fh); // canh giữa ngang, canh ĐÁY dọc
    outCx.drawImage(srcCv, f.fr.x0,f.fr.y0,f.fw,f.fh, dx,dy,f.fw,f.fh);
  });
  e.url=outCv.toDataURL('image/png');
  e.grid=bestCols+'x'+bestRows;
  _buildVfxLibImg(e); saveVfxLib(); renderVfxLib();
  alert('Đã xử lý xong: '+total+' frame → lưới đều '+bestCols+'×'+bestRows+'.');
}
function renderVfxLib(){
  const grid=document.getElementById('vfxLibGrid'); if(!grid) return;
  grid.innerHTML='';
  document.getElementById('vfxLibEmpty').style.display = vfxLibrary.length ? 'none' : 'block';
  document.getElementById('vfxLibCount').textContent = vfxLibrary.length ? (vfxLibrary.length+' hiệu ứng') : '';
  vfxLibrary.forEach(e=>{
    const card=document.createElement('div');
    card.style.cssText='width:158px;background:#fff;border:1.5px solid #e0e0e8;border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:7px;box-shadow:0 2px 8px rgba(0,0,0,0.06);';
    // preview canvas (nền tối kiểu arena để thấy đúng glow)
    const cv=document.createElement('canvas'); cv.width=136; cv.height=136; cv.id='vfxcv_'+e.id;
    cv.style.cssText='width:136px;height:136px;border-radius:10px;background:#10101c;display:block;';
    card.appendChild(cv);
    // name input (tối giản: chỉ còn tên + xoá, các "setting" khác (glow/hướng bay/xử lý lưới) đã bỏ khỏi UI vì đằng nào cũng nhờ xử lý sẵn)
    const nin=document.createElement('input'); nin.type='text'; nin.value=e.name;
    nin.style.cssText='width:100%;box-sizing:border-box;padding:5px 7px;border:1.5px solid #d5d5dd;border-radius:8px;font-size:0.74rem;font-weight:600;color:#333;';
    nin.addEventListener('input',ev=>renameVfx(e.id,ev.target.value));
    card.appendChild(nin);
    // delete
    const del=document.createElement('button'); del.textContent='🗑 Xóa';
    del.style.cssText='padding:4px;border:none;border-radius:8px;background:#fde8e8;color:#d32f2f;font-size:0.68rem;cursor:pointer;';
    del.onclick=()=>deleteVfx(e.id);
    card.appendChild(del);
    grid.appendChild(card);
  });
}
function _vfxLibTick(){
  for(const e of vfxLibrary){
    const cv=document.getElementById('vfxcv_'+e.id); if(!cv) continue;
    const cx=cv.getContext('2d');
    cx.globalCompositeOperation='source-over'; cx.globalAlpha=1;
    cx.fillStyle='#10101c'; cx.fillRect(0,0,cv.width,cv.height);
    const img=vfxLibImgs[e.id];
    if(!img||!img.complete||!img.naturalWidth||!img._cols) continue;
    const cols=img._cols, rows=img._rows, frames=img._frames;
    const fw=Math.round(img.naturalWidth/cols), fh=Math.round(img.naturalHeight/rows);
    const st=_vfxLibState[e.id]||(_vfxLibState[e.id]={frame:0,ft:0,t:0});
    const scale=(Math.min(cv.width,cv.height)*0.84)/Math.max(fw,fh);
    cx.save();
    if(img._additive) cx.globalCompositeOperation='lighter';
    cx.translate(cv.width/2,cv.height/2);
    if(frames<=1){
      st.t=(st.t+1)%90;
      const p=st.t/90, a=p<0.22?p/0.22:1-(p-0.22)/0.78, sc=scale*(0.72+p*0.5);
      cx.globalAlpha=Math.max(0,a);
      cx.drawImage(img,-fw*sc/2,-fh*sc/2,fw*sc,fh*sc);
    } else {
      st.ft++; if(st.ft>=4){ st.ft=0; st.frame=(st.frame+1)%frames; }
      const sx=(st.frame%cols)*fw, sy=Math.floor(st.frame/cols)*fh;
      cx.drawImage(img,sx,sy,fw,fh,-fw*scale/2,-fh*scale/2,fw*scale,fh*scale);
    }
    cx.restore();
  }
  _vfxLibRAF=requestAnimationFrame(_vfxLibTick);
}
// 💾 KHỞI ĐỘNG: nạp IndexedDB (migrate từ localStorage nếu cần) rồi mới dựng UI.
// Toàn bộ load này trước đây chạy top-level; nay chờ initStore() xong vài ms.
window._gameBootP=(async function _boot(){   // bộ nạp (js/boot.js) chờ promise này xong mới tắt màn hình tải
  try{ await initStore(); }catch(e){ console.warn('initStore lỗi, dùng fallback localStorage', e); }
  loadRoster();
  renderRoster();
  loadCharStats();
  loadUpdateNotes();
  loadDebuffVfx();
  loadVfxLib();
  rtLoadSeason();
  rtLoadBlocked();
})();

// khối tên+skill dưới arena (#bottomCtaWrap) + HUD tên đội Team Battle (#tbRosterBar) phải LUÔN đúng bằng chiều rộng THẬT của arena (arena co giãn theo màn hình)
// — set trực tiếp bằng JS thay vì đoán max-width bằng CSS, để 2 lề trái/phải luôn khớp chính xác dù màn hình/tỉ lệ nào
(function _setupBottomCtaWidthSync(){
  const _aw=document.querySelector('.arena-wrap'), _bc=document.getElementById('bottomCtaWrap'), _tb=document.getElementById('tbRosterBar');
  if(!_aw) return;
  const _sync=()=>{
    const w=_aw.getBoundingClientRect().width;
    if(w>0){ if(_bc) _bc.style.width=w+'px'; if(_tb) _tb.style.width=w+'px'; }
  };
  new ResizeObserver(_sync).observe(_aw);
  _sync();
})();
