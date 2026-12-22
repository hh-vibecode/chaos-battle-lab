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

// 😺💨 POP CAT — VÒNG KHÓI chữ O kiểu thổi vape, dựng từ cụm khói nhiễu thật (_gpPuff, cùng bộ khói cảnh Gary bị nhập):
//    2 lớp (bóng xám phía dưới + khói trắng), cụm khói xoay nhẹ quanh vòng, mép gợn như khói thật. Bay càng xa vòng càng
//    TO và mỏng dần; sát mép sàn thì loang rộng ra, mờ dần rồi tan biến. Trúng đích thì bung ra tan thành khói tại chỗ.
let popRingFx=[];
// ☁️ mẫu MÂY KHÓI ĐẶC cho Pop Cat (khói vape: lõi gần như đục, mép mềm, vân nhẹ) — khác khói tơi lốm đốm của _gpSmoke
const _popCloudCv=[];
function _popCloudSprite(v){
  v=((v%4)+4)%4; if(_popCloudCv[v]) return _popCloudCv[v];
  const N=96, c=document.createElement('canvas'); c.width=c.height=N; const g=c.getContext('2d'), id=g.createImageData(N,N), D=id.data;
  const hs=(i,j)=>{ let n=Math.imul(i,374761393)^Math.imul(j,668265263)^Math.imul(v*131+7,1442695041); n=Math.imul(n^(n>>>13),1274126177); n^=n>>>16; return (n>>>0)/4294967296; };
  const vn=(x,y)=>{ const xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi, u=xf*xf*(3-2*xf), w=yf*yf*(3-2*yf);
    const a=hs(xi,yi), b=hs(xi+1,yi), cc=hs(xi,yi+1), d=hs(xi+1,yi+1); return a+(b-a)*u+(cc-a)*w+(a-b-cc+d)*u*w; };
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){
    const nx=x/N*2-1, ny=y/N*2-1, n=0.6*vn(nx*3+5,ny*3+2)+0.4*vn(nx*7+1,ny*7+9), r=Math.hypot(nx,ny)/(0.78+0.22*n);
    const fall=Math.max(0,1-r*r), a=Math.pow(fall,0.9)*(0.7+0.3*n);
    const k=(y*N+x)*4, sh=Math.round(196+26*n);   // xám bạc, vân nhẹ (không trắng tinh)
    D[k]=sh; D[k+1]=sh+3; D[k+2]=Math.min(255,sh+11); D[k+3]=Math.round(Math.min(1,a)*255);
  }
  g.putImageData(id,0,0); return _popCloudCv[v]=c;
}
function _popCloud(v,x,y,r,rot,a){
  if(!(a>0.004) || !(r>0.3)) return;
  ctx.save(); ctx.globalAlpha*=Math.min(1,a); ctx.translate(x,y); ctx.rotate(rot); ctx.drawImage(_popCloudSprite(v),-r,-r,r*2,r*2); ctx.restore();
}
function _popRingState(p){
  const tr=Math.hypot(p.x-(p.spawnX??p.x), p.y-(p.spawnY??p.y)), fade=(p._fade===undefined?1:p._fade), spread=1-fade;
  // vòng KHÔNG to dần nữa: mỗi vòng 1 cỡ riêng chốt lúc bắn (p._sz, chênh nhau 10–40%), ĐẶC suốt đường bay;
  // chỉ khi sát mép sàn mới loang ra, mờ dần rồi tan. Mới phụt khỏi mồm thì nở nhanh từ 60% → đủ cỡ trong ~0.1s.
  // bay xa thì TO dần, tối đa +50% so với cỡ lúc bắn (đạt mức đó sau ~400px); viền khói MỎNG dần khi vòng to ra
  const base=(p._sz||14), g=Math.min(1,tr/400), pop=Math.min(1,0.6+tr/40), r=base*pop*(1+0.5*g)*(1+0.35*spread);
  return { r, th:(base*0.38+1.5)*(1-0.4*g)*(1+spread*0.5), a:fade, spread, dir:Math.atan2(p.vy,p.vx) };
}
// vòng khói nhìn NGANG (như ảnh mẫu): quay vuông góc hướng bay → dẹt theo hướng bay, 2 thuỳ trên/dưới đặc nhất
function _popRingDraw(x,y,st,seed,t){
  const {r,th,a,spread,dir}=st; if(a<=0.01) return;
  const rx=r*0.72, ry=r;
  ctx.save(); ctx.translate(x,y); ctx.rotate(dir); ctx.lineCap='round';
  const ring=(lw,col,al)=>{ ctx.globalAlpha=al; ctx.strokeStyle=col; ctx.lineWidth=lw; ctx.beginPath(); ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2); ctx.stroke(); };
  // (lỗ giữa để TRỐNG — phủ khói mờ vào thì vòng trông như bị lấp đầy, mất chữ O)
  // 🎨 xám bạc ngả xanh nhẹ như khói vape thật — KHÔNG trắng tinh (trắng tinh nhìn như vẽ, giả)
  ring(th*1.45,'rgb(190,196,207)',0.22*a);          // quầng khói bao ngoài
  ring(th*1.15,'rgb(203,208,218)',0.45*a);
  ring(th,'rgb(212,216,225)',0.72*a*(1-spread*0.5)); // thân vòng
  ring(th*0.5,'rgb(228,231,237)',0.55*a*(1-spread)); // lõi sáng hơn chút
  for(const sy of [-1,1]){                          // 2 thuỳ trên/dưới dày đặc nhất
    const R=th*0.85, g=ctx.createRadialGradient(0,sy*ry,0,0,sy*ry,R);
    g.addColorStop(0,`rgba(230,233,239,${0.4*a*(1-spread*0.6)})`); g.addColorStop(1,'rgba(230,233,239,0)');
    ctx.globalAlpha=1; ctx.fillStyle=g; ctx.fillRect(-R,sy*ry-R,R*2,R*2);
  }
  // khói tơi bám quanh vòng (nhiều hơn khi đang tan)
  for(let i=0;i<16;i++){   // mép cuộn như mây đặc
    const an=i/16*Math.PI*2+t*0.03+seed, w=1+0.1*Math.sin(i*2.3+t*0.07+seed)+spread*0.25*Math.sin(i*1.7+seed);
    _popCloud(i+((seed*7)|0),Math.cos(an)*rx*w*1.08,Math.sin(an)*ry*w*1.08,th*(0.6+spread*0.8),an+t*0.01,a*(0.55-0.3*spread));
  }
  ctx.restore();
}
function _popRingBurst(p){ popRingFx.push({k:'burst',x:p.x,y:p.y,st:_popRingState(p),seed:p._seed||0,t:p._t||0,n:0,max:22}); }
// khói vương ở MỒM Pop Cat mỗi lần phả vòng: vài cụm khói bám theo miệng, trôi ra trước + bay lên, tan dần
function _popMouthSmoke(f,ang){ popRingFx.push({k:'mouth',owner:f,ang,n:0,max:44,seed:Math.random()*6.28}); }
function _popRingFxDraw(){
  for(let i=popRingFx.length-1;i>=0;i--){ const f=popRingFx[i]; f.n++;
    const q=f.n/f.max; if(q>=1 || (f.owner&&f.owner.dead)){ popRingFx.splice(i,1); continue; }
    if(f.k==='wisp'){ f.x+=f.vx; f.y+=f.vy; f.vx*=0.95; f.vy*=0.95;
      _popCloud((f.seed*3)|0, f.x, f.y, f.r*(1+1.8*q), f.seed+q*0.8, f.a*Math.pow(1-q,1.6)*(q<0.1?q/0.1:1)); continue; }
    if(f.k==='burst'){ const st=Object.assign({},f.st,{r:f.st.r*(1+0.15*q),a:f.st.a*Math.pow(1-q,1.3),spread:0});   // trúng địch: giữ NGUYÊN dáng vòng, chỉ nhạt dần rồi tan
      _popRingDraw(f.x,f.y,st,f.seed,f.t+f.n); continue; }
    const o=f.owner, mx=o.x+Math.cos(f.ang)*o.size*0.48, my=o.y+Math.sin(f.ang)*o.size*0.48-o.size*0.08;
    // 😮‍💨 thở khói kiểu VAPE: từng cụm phụt THẲNG ra trước theo hướng bắn, có QUÁN TÍNH (lao nhanh rồi chậm dần),
    //    vừa trôi vừa loang rộng + tơi ra 2 bên, chỉ hơi bốc nhẹ lên ở cuối — không phải cột khói đám cháy bay thẳng lên
    const ca=Math.cos(f.ang), sa=Math.sin(f.ang);
    for(let k=0;k<10;k++){
      const del=k*1.2, qk=Math.max(0,(f.n-del)/(f.max-del)); if(qk<=0) continue;
      const sp=0.6+0.6*_gpH(k*7+f.seed*10), D=o.size*(0.8+1.0*sp);
      const dist=D*(1-Math.pow(1-qk,3)), side=Math.sin(k*2.3+f.seed)*o.size*0.3*qk;
      const px=mx+ca*dist-sa*side, py=my+sa*dist+ca*side-o.size*0.12*qk*qk;
      _popCloud(k+((f.seed*3)|0),px,py,o.size*(0.08+0.26*qk)*(0.8+0.4*sp),k+qk*1.5,0.55*Math.pow(1-qk,1.3)*(qk<0.06?qk/0.06:1));
    }
  }
}
