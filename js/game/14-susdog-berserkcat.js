// ==================== 🐶🌙 SUS DOG — MA SÓI ====================
// Vào trận CHƯA có ngày/đêm; 2s sau trời tối lần đầu, hết đêm đầu mới bắt đầu chu kỳ NGÀY 5s → ĐÊM ≤2.5s, lặp tới hết trận. Mỗi pha có ĐÚNG 1 sự kiện, luôn rơi vào giây thứ 2 của pha:
//  • ĐÊM: màn tối lại (vẫn thấy meme), trăng mọc, Sus Dog vẫn đi lại, bắn… như thường (07/12). 0.5s sau MA SÓI lao
//    vào từ ngoài màn, VỒ LƯỚT THẲNG qua địch gây 200 rồi chạy tuốt ra khỏi màn.
//  • NGÀY: mặt trời mọc, giây thứ 2 một DÂN LÀNG ngẫu nhiên xuất hiện cạnh Sus Dog ban buff:
//    Bác sĩ (hồi 100) · Bảo vệ (chặn 2 đòn) · Phù thuỷ 10% (lọ xanh = bất tử 3s lúc sắp chết kiểu Chill Guy,
//    lọ đỏ = địch trúng độc 20/s tới hết trận) · Xạ thủ (ném súng, Sus Dog bắn 3 viên × 50) · Thần tình yêu
//    (2 mũi tên nối Sus Dog với địch 5s — Sus Dog ăn bao nhiêu dame, địch ăn y bấy nhiêu).
// Chu kỳ đếm trong update() (_sdCycle) — chạy CẢ LÚC CHOÁNG, đúng luật "choáng chỉ khoá con meme".
const SD_DAY_T=300, SD_EVENT_AT=120;   // ☀️ ban ngày 300 tick (như cũ)
// (anh 07/12) ĐÊM GỌN ~2.5s: Sus Dog KHÔNG ngủ / không lẩn vào bóng tối nữa — vẫn đi lại, bắn súng… bình thường (tránh khựng lúc đang cầm vũ khí);
//    trời tối + sói hú → mắt sói rình ở mép → SD_WOLF_AT_S sói lao ra từ mép gần địch, vồ lướt qua → trời sáng đúng mốc SD_NIGHT_S (cả đêm = 2.5s).
const SD_WOLF_AT_S=0.8, SD_WOLF_EYES_S=0.35, SD_NIGHT_S=2.5;   // giây THẬT (quy theo _egTps)
const SD_ROLES=[   // w = trọng số random: phù thuỷ 10%, 4 vai còn lại chia đều 90%. slot = ô ảnh upload (trống → emoji)
  {k:'doctor', art:'doctor', em:'🧑‍⚕️', name:'DOCTOR', col:'#69f0ae', w:22.5, slot:()=>skill2AvatarImgs},
  {k:'guard', art:'guard',  em:'💂',   name:'GUARD',  col:'#90caf9', w:22.5, slot:()=>skill3AvatarImgs},
  {k:'witch', art:'witch',  em:'🧙‍♀️', name:'WITCH',  col:'#ce93d8', w:10,   slot:()=>skill4AvatarImgs},
  {k:'hunter', art:'hunter', em:'🤠',   name:'HUNTER', col:'#ffcc80', w:22.5, slot:()=>skill5AvatarImgs},
  {k:'cupid',  art:'cupid', em:'👼',   name:'CUPID',  col:'#f48fb1', w:22.5, slot:()=>rageAvatarImgs},
];
// ảnh upload của 1 ô (đã nạp xong) — không có thì trả null để vẽ emoji thay
function _sdSlotImg(arr, f, def){
  const im=arr && arr[f.slotIdx]; if(im && im.complete && im.naturalWidth>0) return im;
  const d=def && SD_ART[def]; return (d && d.complete && d.naturalWidth>0) ? d : null;
}
// vẽ ảnh upload (giữ tỉ lệ, cạnh dài = sz) hoặc emoji nếu ô trống; tâm tại gốc toạ độ hiện tại
function _sdDrawArt(im, em, sz){
  if(im){ const a=im.naturalWidth/im.naturalHeight, w=a>=1?sz:sz*a, h=a>=1?sz/a:sz;
    ctx.drawImage(_stickerMask(im), 0,0,im.naturalWidth,im.naturalHeight, -w/2,-h/2, w,h); }
  else ctx.drawImage(_emojiSprite(em,200), -sz/2,-sz/2, sz, sz);
}

// ==================== 😾⚔️ BERSERK CAT ====================
// Cứ mất 3% máu = +1 CỘNG DỒN. Mỗi cộng dồn: -1% sát thương nhận vào, +3% sát thương gây ra, -1% tốc di chuyển,
// +1% tốc đánh, kiếm dài thêm 2% (chỉ hình).
// Đánh bằng thanh ĐẠI KIẾM vác sau lưng: vung 1 đường vòng cung từ sau gáy bổ về phía địch. 100 dame gốc,
// 0.6 đòn/s, tầm với ×1.2 cận chiến thường (dài ra theo cỡ kiếm), trúng là địch lùi tí ti.
// ⚠️ hồi chiêu toàn game chỉ trừ 0.85/tick (luật chung -15% tốc đánh) → muốn ĐÚNG 0.6 đòn/s thực (100 tick)
// thì đặt 100×0.85 = 85. Đo trong trận: 85 → nhát vung cách nhau đúng 100 tick.
const BK_SWING_T=16, BK_ATK_CD=85;
function _bkStacks(f){ return Math.floor(((f.maxHp-Math.max(0,f.hp))/f.maxHp*100+1e-9)/3); }
// tầm chém = ×1.2 tầm cận chiến thường, và dài ra ĐÚNG theo cỡ kiếm (+1% mỗi 3% máu mất)
const BK_UNSTOP_HP=0.30;   // 😾 dưới 30% máu: miễn mọi đẩy lùi + choáng
function _bkReach(f){ return MELEE_REACH*1.2*(1+_bkStacks(f)/100); }
// nhát nào trúng cũng đẩy địch lùi TÍ TI cho có cảm giác chém (cú húc Capybara là 21).
// ⚠️ phải ĐẶT THẲNG vận tốc, không được cộng thêm: moveLogic() tự reset mọi vận tốc < 55% tốc tối đa về hướng cũ,
// nên cộng 1 lực nhỏ vào vận tốc đang lao tới là bị xoá sạch (đo được: cộng 2.5 → địch không lùi chút nào).
const BK_KNOCK=4.5;
function _bkLost(f){ return Math.max(0,Math.min(1,1-f.hp/f.maxHp)); }
// bản phủ ĐỎ của sprite (cùng khuôn sticker) — bake 1 lần mỗi ảnh
function _bkRedMask(img){
  if(img._bkRed) return img._bkRed;
  const src=_stickerMask(img);
  const c=document.createElement('canvas'); c.width=src.width; c.height=src.height;
  const g=c.getContext('2d'); g.drawImage(src,0,0);
  g.globalCompositeOperation='source-atop'; g.fillStyle='#ff1a1a'; g.fillRect(0,0,c.width,c.height);
  img._bkRed=c; return c;
}
// thanh đại kiếm: gốc toạ độ = chỗ tay cầm (ngay trên chắn kiếm), ang = hướng từ chuôi tới mũi
// ⚔️ ẢNH KIẾM do user cung cấp (sworkkrr.png, thu về 447×449). Đo bằng PCA trên pixel: kiếm nằm CHÉO, chuôi+núm ở
// góc DƯỚI-TRÁI, mũi ở góc TRÊN-PHẢI, trục chuôi→mũi nghiêng -45.5°. Chỗ tay cầm (giữa đoạn chuôi nâu sẫm) ở
// (16.4%, 83.7%) ảnh; chiều dài cả thanh dọc trục = 1239/894 bề ngang ảnh.
const BK_SWORD_IMG=new Image(); BK_SWORD_IMG.src='assets/img/berserkcat/BK_SWORD_IMG.webp';
const BK_SWORD_GRIP={x:0.164, y:0.837}, BK_SWORD_ANG=Math.atan2(44-840, 842-61), BK_SWORD_LEN_W=1239/894;
function _bkDrawSword(hx,hy,ang,L,d){
  const im=BK_SWORD_IMG;
  if(im.complete && im.naturalWidth>0){
    const w=L/BK_SWORD_LEN_W, h=w*im.naturalHeight/im.naturalWidth;
    ctx.save(); ctx.translate(hx,hy); ctx.rotate(ang);
    if(d<0) ctx.scale(1,-1);                          // vung sang trái: lật qua trục kiếm cho mặt kiếm không bị ngửa ngược
    ctx.rotate(-BK_SWORD_ANG);
    ctx.drawImage(im, -BK_SWORD_GRIP.x*w, -BK_SWORD_GRIP.y*h, w, h);
    ctx.restore();
    return;
  }
  _bkDrawSwordVec(hx,hy,ang,L);
}
// (dự phòng lúc ảnh chưa nạp xong) kiếm vẽ bằng nét
function _bkDrawSwordVec(hx,hy,ang,L){
  const w=L*0.14;
  ctx.save(); ctx.translate(hx,hy); ctx.rotate(ang);
  ctx.lineJoin='round';
  // chuôi + núm
  ctx.fillStyle='#3e2723'; ctx.fillRect(-L*0.2, -w*0.2, L*0.2, w*0.4);
  ctx.beginPath(); ctx.arc(-L*0.21, 0, w*0.3, 0, Math.PI*2); ctx.fill();
  // lưỡi — sắt xám thô, sống sẫm, mũi vát
  ctx.beginPath();
  ctx.moveTo(w*0.2, -w*0.5); ctx.lineTo(L*0.9, -w*0.5); ctx.lineTo(L, 0); ctx.lineTo(L*0.9, w*0.5); ctx.lineTo(w*0.2, w*0.5); ctx.closePath();
  ctx.fillStyle='#8a9299'; ctx.fill();
  ctx.lineWidth=Math.max(1.2,w*0.12); ctx.strokeStyle='#1c1c1c'; ctx.stroke();
  ctx.fillStyle='#cfd8dc'; ctx.fillRect(w*0.3, -w*0.5, L*0.58, w*0.16);          // ánh sáng mép lưỡi
  ctx.fillStyle='#5f676d'; ctx.fillRect(w*0.3, -w*0.06, L*0.6, w*0.12);         // rãnh giữa lưỡi
  // chắn kiếm
  ctx.fillStyle='#2b2b2b'; ctx.fillRect(0, -w*1.05, w*0.32, w*2.1);
  ctx.restore();
}
// vẽ kiếm lúc đang VUNG (vẽ sau meme, nằm trên thân) — ngoài lúc chém thì không có kiếm
function _bkDrawSwords(back){
  for(const f of fighters){
    if(f.type!=='berserkcat' || f.dead) continue;
    // ⚠️ nhát chém KẾT LIỄU: địch chết thì khối đếm lùi trong doAbility không chạy nữa (hết mục tiêu) → nhát
    // chém kẹt giữa chừng, kiếm + vệt chém đứng hình mãi trên màn. Hết địch sống thì tự vung nốt cho xong ở đây.
    if((f._bkSwingT||0)>0 && !battleFreezeTimer && !fighters.some(o=>o.team!==f.team && !o.dead)) f._bkSwingT--;
    const s=f.size, L=s*2.0*(1+2*_bkStacks(f)/100);   // mỗi 3% máu mất = kiếm DÀI thêm 2% (chỉ là hình, cả vệt chém theo cùng)
    const swinging=(f._bkSwingT||0)>0;
    if(!back && swinging){   // kiếm CHỈ xuất hiện lúc chém (không còn vác sau lưng)
      const d=f._bkDir||1, aim=f._bkAim||0;
      const a0=aim-d*2.4, a1=aim+d*0.8;
      const pr=1-f._bkSwingT/BK_SWING_T, e=1-Math.pow(1-pr,3);     // vung nhanh, chậm dần cuối nhát
      const a=a0+(a1-a0)*e;
      const px=f.x+d*s*0.1, py=f.y-s*0.1;
      // vệt chém vòng cung theo đúng quãng lưỡi kiếm vừa quét qua
      const lo=Math.min(a0,a), hi=Math.max(a0,a);
      ctx.save(); ctx.globalAlpha=0.38*(1-pr*0.6);
      ctx.fillStyle='#ff3030';
      ctx.beginPath(); ctx.arc(px,py,L*1.02,lo,hi); ctx.arc(px,py,L*0.55,hi,lo,true); ctx.closePath(); ctx.fill();
      ctx.globalAlpha=0.55*(1-pr*0.6); ctx.strokeStyle='#ffffff'; ctx.lineWidth=Math.max(1.5,s*0.05);
      ctx.beginPath(); ctx.arc(px,py,L*0.98,lo,hi); ctx.stroke();
      ctx.restore();
      _bkDrawSword(px,py,a,L,d);
    }
  }
}

// 😺👄 POP CAT (anh 23/12: "trông nên remake, mechanic vẫn cũ") — đạn = CHÍNH CÁI MỒM của nó (cắt từ ảnh há mồm gốc) bay tới địch, vừa bay vừa há ngậm "pop pop".
//    Bắn càng nhanh mồm càng to (cả mồm trên mặt lẫn mồm bay) · số POP đếm dưới chân kiểu popcat.click · bắn quá đà = TRẬT QUAI HÀM 1s (mồm kẹt há to). Không Math.random.
const POP_IMG={}; for(const k of ['MOUTH','HOLE']){ const im=new Image(); im._noMask=true; im.src='assets/img/popcat/POP_'+k+'.webp'; POP_IMG[k]=im; }
const POP_SPD_K=1.10;                                         // +10% tốc đánh mỗi phát (anh 23/12, trước 8%)
let popRingFx=[];                                             // mồm vừa trúng đích
const _popHeat=f=>Math.max(0,Math.min(1,((f.popcatCooldownMin||0.75)-0.75)/4.25));   // 0 = mới vào trận · 1 = kịch trần 5 phát/s
// mồm bay: há – ngậm theo nhịp, mới phụt khỏi mồm thì nở ra; sát mép sàn thì teo lại
function _popMouthDraw(p){ const im=POP_IMG.MOUTH; if(!im.naturalWidth) return; const t=p._t||0, fade=p._fade===undefined?1:p._fade, ph=(t+(p._n||0)*3)%12, cl=ph<3?Math.sin(ph/3*Math.PI):0;
  const w=(p._w||36)*Math.min(1,0.5+t/8)*Math.sqrt(fade), h=w*im.naturalHeight/im.naturalWidth*(1-0.45*cl);
  ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(Math.max(-0.5,Math.min(0.5,Math.atan2(p.vy,Math.abs(p.vx))))*(p.vx<0?-1:1)*0.6+((p._n||0)%2?0.1:-0.1)); ctx.drawImage(im,-w*(1+0.12*cl)/2,-h/2,w*(1+0.12*cl),h); ctx.restore(); }
function _popMouthHit(p){ popRingFx.push({x:p.x,y:p.y,w:p._w||36,n:0,max:13}); }
function _popRingFxDraw(){
  for(let i=popRingFx.length-1;i>=0;i--){ const f=popRingFx[i]; if(++f.n>=f.max){ popRingFx.splice(i,1); continue; }
    const q=f.n/f.max, im=POP_IMG.MOUTH;
    if(f.n<=5 && im.naturalWidth){ const w=f.w*(1+0.7*Math.sin(f.n/5*Math.PI/2)), h=w*im.naturalHeight/im.naturalWidth; ctx.drawImage(im,f.x-w/2,f.y-h/2,w,h); continue; }   // chạm địch: há toác
    ctx.save(); ctx.globalAlpha*=1-q; const r=f.w*(0.7+0.55*q); ctx.lineWidth=f.w*0.26*(1-q); ctx.strokeStyle='#a3242b'; ctx.beginPath(); ctx.ellipse(f.x,f.y,r,r*0.9,0,0,Math.PI*2); ctx.stroke(); ctx.restore(); }   // rồi POP: 1 vòng đỏ phẳng
  for(const f of fighters) if(f.type==='popcat' && !f.dead && f._popN) _popCountDraw(f); }
// 👣 số POP dưới chân: nảy mỗi phát, nóng dần trắng → vàng → đỏ
function _popCountDraw(f){ if(stalinCharges.length) return; const k=_popHeat(f), age=tick-(f._popLastN||0), b=age<8?1+0.35*(1-age/8):1, u=W/480, fs=(13+7*k)*u*b, y=_footY(f)+7*u, txt=f._popN+' POP';
  ctx.save(); ctx.font=`900 ${fs}px Anton, Impact, sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round'; ctx.lineWidth=fs*0.26; ctx.strokeStyle='#1a0d0d'; ctx.strokeText(txt,f.x,y); ctx.fillStyle=k<0.3?'#ffffff':k<0.65?'#ffd23f':'#ff4a3d'; ctx.fillText(txt,f.x,y); ctx.restore(); }
// 😮 ảnh há mồm theo độ nóng: mồm gốc phóng to dần (5 nấc, dựng 1 lần), cắt theo thân nên không tràn ra ngoài mặt
function _popFace(f,im){ const lv=(f._popCoughT||0)>0?4:Math.round(_popHeat(f)*4), hole=POP_IMG.HOLE; if(!lv || !im.naturalWidth || !hole.naturalWidth || im.naturalWidth!==1024) return im;
  const C=im._popLv||(im._popLv=[]); if(C[lv]) return C[lv];
  const cv=_rgCanvas(im.naturalWidth,im.naturalHeight), g=cv.getContext('2d'), k=1+0.13*lv; g.drawImage(im,0,0); g.globalCompositeOperation='source-atop'; const h=388*k, w=h*hole.naturalWidth/hole.naturalHeight; g.drawImage(hole,688-26*(k-1)-w/2,419+150*(k-1)-h/2,w,h);
  if(im._crop) cv._crop=im._crop; return C[lv]=cv; }
