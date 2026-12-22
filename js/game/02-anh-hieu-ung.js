
// ===================== IDLE ANIMATIONS =====================
// ===== Custom effect images (Doge fire burst, Giga Chad crack) =====
const FIRE_BURST_IMG = new Image();
FIRE_BURST_IMG.src = 'assets/img/critical/FIRE_BURST_IMG.webp';
const CRACK_EFFECT_IMG = new Image();
CRACK_EFFECT_IMG.src = 'assets/img/critical/CRACK_EFFECT_IMG.webp';

const POISON_PUDDLE_IMG = new Image();
const VS_INTRO_BG = new Image();
VS_INTRO_BG.src = 'assets/ui/VS_INTRO_BG.jpg';
const VOID_BLACKHOLE_IMG = new Image();
VOID_BLACKHOLE_IMG._cols=4; VOID_BLACKHOLE_IMG._rows=3; VOID_BLACKHOLE_IMG._frames=11; // 🕳️ sprite-sheet hố đen The Void (từ GIF, đã chroma-key bỏ nền xanh navy, giữ nguyên lõi đen)
VOID_BLACKHOLE_IMG.src = 'assets/img/thevoid/VOID_BLACKHOLE_IMG.webp';
const GAME_LOGO_IMG = new Image();
GAME_LOGO_IMG.src = 'assets/ui/GAME_LOGO_IMG.webp';
POISON_PUDDLE_IMG.src = 'assets/img/critical/POISON_PUDDLE_IMG.webp';

const POP_O_VFX_IMG = new Image(); POP_O_VFX_IMG._cols=4; POP_O_VFX_IMG._rows=3; POP_O_VFX_IMG._frames=8; // lưới thật 4x3 (12 ô), chỉ 8 ô đầu (2 hàng) có nội dung, hàng 3 trống
POP_O_VFX_IMG.src = 'assets/img/popcat/POP_O_VFX_IMG.webp';
const HOLY_LIGHTNING_VFX_IMG = new Image(); HOLY_LIGHTNING_VFX_IMG._cols=5; HOLY_LIGHTNING_VFX_IMG._rows=4; HOLY_LIGHTNING_VFX_IMG._frames=20; // sét Holy Cat — tách từ GIF hoạt hình gốc (20 frame thật, KHÔNG phải lưới tĩnh), nền đã trừ bằng min-theo-thời-gian để lấy alpha thật, không còn viền vuông
HOLY_LIGHTNING_VFX_IMG.src = 'assets/img/holycat/HOLY_LIGHTNING_VFX_IMG.webp';
const STALIN_HAMMER_IMG = new Image(); STALIN_HAMMER_IMG.src='assets/img/stalincat/STALIN_HAMMER_IMG.webp'; // ☭ búa Stalin Cat (Mjolnir-style, user cung cấp) — cán chéo xuống dưới-trái, đầu búa trên-phải
const STALIN_SICKLE_IMG = new Image(); STALIN_SICKLE_IMG.src='assets/img/stalincat/STALIN_SICKLE_IMG.webp'; // ☭ liềm Stalin Cat (user cung cấp) — lưỡi cong trên-trái, cán thẳng dưới-phải
const STALIN_CROSS_IMG = new Image(); STALIN_CROSS_IMG.src='assets/img/stalincat/STALIN_CROSS_IMG.webp'; // ☭ búa+liềm bắt chéo (user cung cấp) — hiện lúc liềm chạm búa, nạp sáng 2s trước khi nổ
const CHEEMS_MALLET_IMG = new Image(); // chày Cheems — đã xoay sẵn cho đứng thẳng (đầu to lên trên, cán cầm ở dưới) + crop sát, ảnh gốc người dùng đưa vốn nằm chéo 45°; dùng làm mặc định, nếu char có upload riêng ở pose slot thì ưu tiên ảnh đó
CHEEMS_MALLET_IMG.src = 'assets/img/cheems/CHEEMS_MALLET_IMG.webp';const MAXWELL_DIAMOND_SWORD_IMG = new Image();
const ALIENCAT_AVATAR_IMG = new Image(); // avatar Mr. Folk (ảnh người dùng cung cấp) — đã cắt bbox + thu nhỏ
ALIENCAT_AVATAR_IMG.src = 'assets/img/aliencat/ALIENCAT_AVATAR_IMG.webp';
const CHILLGUY_AVATAR_IMG = new Image(); // avatar mặc định Chill Guy (user cung cấp) — dáng đứng full-body, đã cắt bbox + nén nhỏ lại
const UIACAT_AVATAR_IMG = new Image(); // avatar mặc định U I A Cat (user cung cấp)
UIACAT_AVATAR_IMG.src='assets/img/uiacat/UIACAT_AVATAR_IMG.webp';
CHILLGUY_AVATAR_IMG.src = 'assets/img/chillguy/CHILLGUY_AVATAR_IMG.webp';
// 🐕 CALM DOG: 5 form ngẩng đầu tăng dần tới hú (do người dùng cung cấp, đã tách sẵn từ 1 sprite sheet ngang bằng phát hiện
// vùng alpha>10 liên tục theo cột, KHÔNG cắt lố vào phần đầu) — mỗi 6s (30s/5 form) chuyển 1 form, form cuối là lúc phát nổ.
// 🐶 SCARED DOG: GIF gốc (51 khung, 100ms/khung) đã tách thành sprite-sheet 8 cột × 7 hàng — GIỮ ĐỦ 51 khung
// để tốc độ rung khớp bản gốc (game phát cố định 90ms/khung, xem nhánh _frames>1 trong draw()).
// Cắt theo bbox HỢP NHẤT của mọi khung (không cắt riêng từng khung) nên hình không bị giật/nhảy giữa các khung.
const SCAREDDOG_IMG = new Image(); SCAREDDOG_IMG._cols=8; SCAREDDOG_IMG._rows=7; SCAREDDOG_IMG._frames=51;
SCAREDDOG_IMG.src = 'assets/img/scareddog/SCAREDDOG_IMG.webp';
// 😿 Depressed Cat KÊU THAN: GIF tách từ video phông xanh user gửi (đã tách nền) — đúng đoạn 3.04s khớp với tiếng sad_cat_cry, 15 khung/s
const DEPRESSED_CRY_IMG = new Image(); DEPRESSED_CRY_IMG._cols=8; DEPRESSED_CRY_IMG._rows=6; DEPRESSED_CRY_IMG._frames=46;
DEPRESSED_CRY_IMG.src = 'assets/img/depressedcat/DEPRESSED_CRY_IMG.webp';
const DP_CRY_MS=3037;
const DP_PAIN_IMG = new Image(); DP_PAIN_IMG.src = 'assets/img/depressedcat/DP_PAIN_IMG.webp';   // 😿☁️ dạng Pain (ảnh user gửi: áo khoác dài Akatsuki + mắt Rinnegan, KHÔNG vẽ thêm áo) — lúc tung Shinra Tensei và lúc THẮNG
const DEPRESSED_LINES=['meow... sad','don\'t attack me','huhu...','why me...','please stop...','i\'m already sad','leave me alone...','*sniff*'];
const CALMDOG_FORM_IMGS = [1,2,3,4,5].map(()=>new Image());
CALMDOG_FORM_IMGS.forEach(im=>{ im.onload=()=>{ im._crop=computeCropBox(im); }; });
const DAMDAMDIDI_AVATAR_IMG = new Image();
DAMDAMDIDI_AVATAR_IMG.onload=()=>{ DAMDAMDIDI_AVATAR_IMG._crop=computeCropBox(DAMDAMDIDI_AVATAR_IMG); };
DAMDAMDIDI_AVATAR_IMG.src = 'assets/img/damdamdidi/DAMDAMDIDI_AVATAR_IMG.webp';
const DAMDAMDIDI_DANCE_IMG = new Image(); DAMDAMDIDI_DANCE_IMG._cols=10; DAMDAMDIDI_DANCE_IMG._rows=9; DAMDAMDIDI_DANCE_IMG._frames=86; // 💃 sprite-sheet nhảy tách từ GIF gốc (257 khung, lấy mỗi khung thứ 3 = 86 khung, đã crop khít theo union bbox toàn bộ animation để KHỚP SIZE với avatar tĩnh — xem doAbility()/draw() nhánh damdamdidi
DAMDAMDIDI_DANCE_IMG.src = 'assets/img/damdamdidi/DAMDAMDIDI_DANCE_IMG.webp';
CALMDOG_FORM_IMGS[0].src = 'assets/img/calmdog/CALMDOG_FORM_IMGS_0.webp';
CALMDOG_FORM_IMGS[1].src = 'assets/img/calmdog/CALMDOG_FORM_IMGS_1.webp';
CALMDOG_FORM_IMGS[2].src = 'assets/img/calmdog/CALMDOG_FORM_IMGS_2.webp';
CALMDOG_FORM_IMGS[3].src = 'assets/img/calmdog/CALMDOG_FORM_IMGS_3.webp';
CALMDOG_FORM_IMGS[4].src = 'assets/img/calmdog/CALMDOG_FORM_IMGS_4.webp';
MAXWELL_DIAMOND_SWORD_IMG.src = 'assets/img/maxwell/MAXWELL_DIAMOND_SWORD_IMG.webp';const MAXWELL_TNT_EXPLOSION_VFX_IMG = new Image();
MAXWELL_TNT_EXPLOSION_VFX_IMG.src = 'assets/img/maxwell/MAXWELL_TNT_EXPLOSION_VFX_IMG.webp';const DOGE_KNIGHT_IMG = new Image();
DOGE_KNIGHT_IMG.src = 'assets/img/kingcheems/DOGE_KNIGHT_IMG.webp';

// 🕺 RICK ROLL: avatar tinh (da cat sat) + sprite-sheet 36 khung dieu nhay tach tu GIF goc (nen den da ke trong suot,
// bo lop mo 77pc cua ban goc de mau khop avatar). CA HAI dung tu CUNG mot ti le do bang khop hinh bong (IoU 0.88) nen
// than Rick to y het nhau. Nhung avatar bi computeCropBox() cat sat con o sprite phai chua le cho dong tac lac,
// 🕺 RICK ROLL: avatar chinh (cat sat theo bbox noi dung tu anh goc nguoi dung cung cap, giu do phan giai
// cao ~409x520, khong ha thap chat luong).
const RICKROLL_AVATAR_IMG = new Image(); RICKROLL_AVATAR_IMG.src='assets/img/rickroll/RICKROLL_AVATAR_IMG.webp';
const SCREAMING_MARMOT_SCREAM_IMG = new Image(); SCREAMING_MARMOT_SCREAM_IMG._cols=9; SCREAMING_MARMOT_SCREAM_IMG._rows=3; SCREAMING_MARMOT_SCREAM_IMG._frames=27;
SCREAMING_MARMOT_SCREAM_IMG.src = 'assets/img/screamcat/SCREAMING_MARMOT_SCREAM_IMG.webp';
// 📡 Morse Code Cat: 3 khẩu hình (user gửi) — ngậm · hé (dấu chấm) · há to (dấu gạch); cùng khung, thân trùng khít, chỉ miệng đổi
const MC_MOUTH={}; ['CLOSED','HALF','OPEN'].forEach(k=>{ const im=new Image(); im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.src='assets/img/morsecat/MC_'+k+'.webp'; MC_MOUTH[k]=im; });
const SMARTGUY_THINK_IMG = new Image(); SMARTGUY_THINK_IMG._cols=5; SMARTGUY_THINK_IMG._rows=3; SMARTGUY_THINK_IMG._frames=15;
SMARTGUY_THINK_IMG.src = 'assets/img/smartguy/SMARTGUY_THINK_IMG.webp';const MEWING_STONE_2_IMG = new Image(); MEWING_STONE_2_IMG.src='assets/img/mewingcat/MEWING_STONE_2_IMG.webp';
const MEWING_STONE_1_IMG = new Image(); MEWING_STONE_1_IMG.src='assets/img/mewingcat/MEWING_STONE_1_IMG.webp';
const MEWING_STONE_3_IMG = new Image(); MEWING_STONE_3_IMG.src='assets/img/mewingcat/MEWING_STONE_3_IMG.webp';
// 🕳️ NỀN ĐỘNG HỐ ĐEN cho chế độ hoạt cảnh — gif 498x288/93 khung ép thành 1 sprite sheet 8x12
// (giữ ĐỦ mọi khung, vòng lặp đúng 4.65s = 20fps). Dùng sheet thay vì nhúng thẳng
// gif vì gif animate theo đồng hồ của trình duyệt: tua timeline hay dừng lại sẽ ra khung khác nhau,
// không quay/dựng lại được. Sheet thì khung nào ứng với tick nào là cố định.
const BLACKHOLE_IMG = new Image(); BLACKHOLE_IMG.src='assets/img/rubikcat/BLACKHOLE_IMG.jpg';
const BH_FW=498, BH_FH=288, BH_COLS=8, BH_N=93, BH_LOOP_TICKS=279;   // 4.65s x 60fps

MAXWELL_TNT_EXPLOSION_VFX_IMG.onload = ()=>{ MAXWELL_TNT_EXPLOSION_VFX_IMG._cols=6; MAXWELL_TNT_EXPLOSION_VFX_IMG._rows=5; MAXWELL_TNT_EXPLOSION_VFX_IMG._frames=30; };

const MAXWELL_WOODEN_SWORD_IMG = new Image();
MAXWELL_WOODEN_SWORD_IMG.src = 'assets/img/maxwell/MAXWELL_WOODEN_SWORD_IMG.webp';
const MAXWELL_LAVA_BUCKET_IMG = new Image();
MAXWELL_LAVA_BUCKET_IMG.src = 'assets/img/maxwell/MAXWELL_LAVA_BUCKET_IMG.webp';
const MAXWELL_STEAK_IMG = new Image();
MAXWELL_STEAK_IMG.src = 'assets/img/maxwell/MAXWELL_STEAK_IMG.webp';
const MAXWELL_TNT_IMG = new Image();
const MECH_CRATE_IMG = new Image();
MECH_CRATE_IMG.src = 'assets/img/mechaniccat/MECH_CRATE_IMG.webp';
const MECH_PARACHUTE_IMG = new Image();
MECH_PARACHUTE_IMG.src = 'assets/img/mechaniccat/MECH_PARACHUTE_IMG.webp';
const MECH_T1_BASE_IMG = new Image();
MECH_T1_BASE_IMG.src = 'assets/img/mechaniccat/MECH_T1_BASE_IMG.webp';
const MECH_T1_TOP_IMG = new Image();
MECH_T1_TOP_IMG.src = 'assets/img/mechaniccat/MECH_T1_TOP_IMG.webp';
const MECH_T2_BASE_IMG = new Image();
MECH_T2_BASE_IMG.src = 'assets/img/mechaniccat/MECH_T2_BASE_IMG.webp';
const MECH_T2_TOP_IMG = new Image();
MECH_T2_TOP_IMG.src = 'assets/img/mechaniccat/MECH_T2_TOP_IMG.webp';
const MECH_T3_BASE_IMG = new Image();
MECH_T3_BASE_IMG.src = 'assets/img/mechaniccat/MECH_T3_BASE_IMG.webp';
const MECH_T3_TOP_IMG = new Image();
MECH_T3_TOP_IMG.src = 'assets/img/mechaniccat/MECH_T3_TOP_IMG.webp';
const MECH_T4_BASE_IMG = new Image();
MECH_T4_BASE_IMG.src = 'assets/img/mechaniccat/MECH_T4_BASE_IMG.webp';
const MECH_T4_TOP_IMG = new Image();
MECH_T4_TOP_IMG.src = 'assets/img/mechaniccat/MECH_T4_TOP_IMG.webp';
const MECH_T5_BASE_IMG = new Image();
MECH_T5_BASE_IMG.src = 'assets/img/mechaniccat/MECH_T5_BASE_IMG.webp';
const MECH_T5_TOP_IMG = new Image();
MECH_T5_TOP_IMG.src = 'assets/img/mechaniccat/MECH_T5_TOP_IMG.webp';
// Điểm lắp ghép Base<->Top của 5 ụ súng Mechanic Cat, đo trực tiếp từ pixel gốc (điểm cao nhất của thân / điểm thấp nhất của đầu súng)
// để đầu súng luôn khớp sát vào đúng module nhô ra của thân, không có khoảng trống — xem [[adding-a-chaos-battle-character]]
const MC_BASE_MOUNT = {1:{x:0.4978,y:0.0095}, 2:{x:0.4981,y:0.0099}, 3:{x:0.7207,y:0.0103}, 4:{x:0.4985,y:0.0129}, 5:{x:0.8494,y:0.009}};
const MC_TOP_MOUNT  = {1:{x:0.7851,y:0.9771}, 2:{x:0.6752,y:0.9712}, 3:{x:0.7087,y:0.9639}, 4:{x:0.6972,y:0.979},  5:{x:0.8542,y:0.9638}};
const MC_BASE_H = 46*1.2; // +20% theo yêu cầu
const MC_TOP_H = 30*1.1*0.9; // +10% rồi -10% theo yêu cầu lần lượt
// 📡 bán kính vùng "rada" quanh hòm — ĐỊCH (hoặc vật triệu hồi của địch) đi vào đúng vùng vẽ này là hòm tự lắp súng ngay,
// KHÔNG còn cần Mechanic Cat tự thân đi tới hòm nữa. Vùng hiển thị (vẽ) và vùng kích hoạt (check va chạm) LUÔN dùng
// chung đúng 1 con số này để không bao giờ lệch nhau giữa cái mắt thấy và cái thực sự kích hoạt.
const MC_RADAR_R = 38*1.2*1.9*1.1;
// khẩu 4: ảnh base vốn RỘNG BẢN hơn hẳn 3 khẩu kia (tỉ lệ ~2.2:1 so với ~1.1-1.3:1), nòng ngắn tương ứng nên hay bị thân súng "nuốt" mất,
// nhìn như lắp ngược/thiếu nòng — phóng to riêng phần Top (nòng) của khẩu 4 để luôn thò rõ ra khỏi thân, cân đối lại với 3 khẩu còn lại
const MC_TOP_H_MUL = {4:1.4};
// 🎯 Vector THẬT từ khớp xoay (MC_TOP_MOUNT) tới đúng đầu nòng, đo trực tiếp bằng pixel-scan (tìm cột trong suốt=0 đầu tiên từ trái).
// Trước đây tính sai: coi đầu nòng nằm NGANG HÀNG với khớp xoay (chỉ trừ khoảng cách theo trục X), nhưng ảnh gốc vẽ nòng CHÉO hẳn lên trên
// (đo được lệch tới ~60-70% chiều cao ảnh) → đạn/hiệu ứng chớp nòng bắn ra bị lệch hẳn lên trên/xuống dưới so với đầu nòng vẽ trên màn hình.
const MC_MUZZLE_OFFSET = {1:{dx:-0.7812,dy:-0.5992}, 3:{dx:-0.7010,dy:-0.5723}, 4:{dx:-0.6922,dy:-0.6923}, 5:{dx:-0.8476,dy:-0.6776}};
// tính đúng toạ độ đầu nòng THẬT ngoài màn hình: lấy vector cục bộ (trong hệ toạ độ ảnh gốc chưa xoay) rồi xoay đúng bằng góc đã xoay lúc vẽ (_drawAng+PI)
function _mcMuzzlePoint(turretType, mt, drawAng, topW, topH, mirrored){
  const off = MC_MUZZLE_OFFSET[turretType] || {dx:-0.75, dy:-0.6};
  // góc dưới-trái (mirrored): ảnh nòng vẽ lật NỘI DUNG quanh khớp xoay + xoay góc "_drawAng" (không +180°, xem draw()) —
  // vector cục bộ tới đầu nòng cũng phải đảo dấu trục X (đối xứng qua khớp xoay) để khớp đúng nội dung đã lật
  const localDx = (mirrored?-off.dx:off.dx)*topW, localDy = off.dy*topH;
  const th = mirrored ? drawAng : drawAng+Math.PI; // đúng góc xoay thật sự dùng lúc vẽ Top (xem ctx.rotate(...) trong draw())
  const c=Math.cos(th), s=Math.sin(th);
  return { x: mt.x + localDx*c - localDy*s, y: mt.y + localDx*s + localDy*c };
}
// 📡 hiệu ứng rada quanh hòm ĐANG CHỜ kích hoạt — vòng tròn viền + sóng lan toả + cánh quét xoay liên tục.
// Bán kính LUÔN truyền đúng bằng MC_RADAR_R (hằng số dùng CHUNG với chỗ check va chạm thật) — vùng hiển thị và vùng
// kích hoạt thật vì vậy không bao giờ lệch nhau, người xem thấy vòng tròn tới đâu là biết chính xác vùng kích hoạt tới đó.
function _mcDrawRadarSweep(cx, cy, r){
  const t=Date.now();
  ctx.save();
  ctx.translate(cx,cy);
  ctx.strokeStyle='rgba(0,229,255,0.4)'; ctx.lineWidth=1.2;
  ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2); ctx.stroke();
  for(let i=0;i<2;i++){
    const p=((t/1400 + i*0.5) % 1);
    ctx.beginPath(); ctx.arc(0,0,r*p,0,Math.PI*2);
    ctx.strokeStyle=`rgba(0,229,255,${0.45*(1-p)})`; ctx.lineWidth=1.5;
    ctx.stroke();
  }
  const ang=(t/850)%(Math.PI*2);
  let sweep=null;
  try{ sweep=ctx.createConicGradient(ang,0,0); }catch(e){}
  if(sweep){
    sweep.addColorStop(0,'rgba(120,245,255,0.4)');
    sweep.addColorStop(0.17,'rgba(0,229,255,0)');
    sweep.addColorStop(1,'rgba(0,229,255,0)');
    ctx.fillStyle=sweep;
    ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,r,0,Math.PI*2); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
// 📦 hòm chế tạo ụ súng vẽ VECTOR (thay cho ảnh PNG cũ trông xấu) — khối lập phương giả 3D (3 mặt: trên/trái/phải),
// viền kim loại góc, đinh tán, biểu tượng 🔧 phát sáng ở giữa để rõ ràng "đây là hòm ĐỂ CHẾ TẠO ra ụ súng"
function _mcDrawCrate(cx, cy, sz, glowAmt){
  const half=sz/2, topH=sz*0.34;
  ctx.save();
  ctx.translate(cx,cy);
  if(glowAmt>0){ ctx.shadowColor='#90caf9'; ctx.shadowBlur=10*glowAmt; }
  ctx.lineJoin='round'; ctx.strokeStyle='#3e2723'; ctx.lineWidth=Math.max(1,sz*0.045);
  // mặt trên (sáng nhất) — hình thoi
  ctx.fillStyle='#a1887f';
  ctx.beginPath(); ctx.moveTo(0,-half); ctx.lineTo(half,-half+topH*0.55); ctx.lineTo(0,-half+topH); ctx.lineTo(-half,-half+topH*0.55); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // mặt trái (tối vừa)
  ctx.fillStyle='#795548';
  ctx.beginPath(); ctx.moveTo(-half,-half+topH*0.55); ctx.lineTo(0,-half+topH); ctx.lineTo(0,half); ctx.lineTo(-half,half-topH*0.55); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // vệt gỗ chéo trang trí trên mặt trái
  ctx.strokeStyle='rgba(62,39,35,0.4)'; ctx.lineWidth=Math.max(1,sz*0.025);
  ctx.beginPath(); ctx.moveTo(-half*0.75,-half*0.15); ctx.lineTo(-half*0.2,half*0.55); ctx.stroke();
  // mặt phải (tối nhất)
  ctx.strokeStyle='#3e2723'; ctx.lineWidth=Math.max(1,sz*0.045);
  ctx.fillStyle='#5d4037';
  ctx.beginPath(); ctx.moveTo(half,-half+topH*0.55); ctx.lineTo(0,-half+topH); ctx.lineTo(0,half); ctx.lineTo(half,half-topH*0.55); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle='rgba(0,0,0,0.35)'; ctx.lineWidth=Math.max(1,sz*0.025);
  ctx.beginPath(); ctx.moveTo(half*0.2,-half*0.1); ctx.lineTo(half*0.7,half*0.5); ctx.stroke();
  // 4 đinh tán kim loại ở góc mặt trên
  ctx.fillStyle='#cfd8dc';
  [[0,-half+2],[half*0.62,-half+topH*0.55],[0,-half+topH-2],[-half*0.62,-half+topH*0.55]].forEach(([px,py])=>{
    ctx.beginPath(); ctx.arc(px,py,Math.max(0.8,sz*0.035),0,Math.PI*2); ctx.fill();
  });
  // biểu tượng cờ lê 🔧 phát sáng giữa hòm — dấu hiệu "hòm chế tạo ụ súng"
  ctx.save();
  ctx.shadowColor='#fff59d'; ctx.shadowBlur=6+4*Math.max(0,glowAmt);
  ctx.font=`${Math.round(sz*0.42)}px serif`;
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText('🔧',0,half*0.08);
  ctx.restore();
  ctx.restore();
}
const MC_BASE_IMGS = {1:MECH_T1_BASE_IMG,2:MECH_T2_BASE_IMG,3:MECH_T3_BASE_IMG,4:MECH_T4_BASE_IMG,5:MECH_T5_BASE_IMG};
const MC_TOP_IMGS  = {1:MECH_T1_TOP_IMG, 2:MECH_T2_TOP_IMG, 3:MECH_T3_TOP_IMG, 4:MECH_T4_TOP_IMG, 5:MECH_T5_TOP_IMG};
function _mcMount(turretType, crateX, crateY, baseImg, atTop){
  const m = MC_BASE_MOUNT[turretType]||{x:0.5,y:0.02};
  const bw = (baseImg && baseImg.naturalWidth) ? MC_BASE_H*(baseImg.naturalWidth/baseImg.naturalHeight) : MC_BASE_H;
  const baseTop = crateY - MC_BASE_H*0.72;
  let my = baseTop+m.y*MC_BASE_H;
  // gắn ở 2 góc TRÊN arena: thân bị lật dọc để nép sát cạnh trên (xem chỗ vẽ Base), khớp xoay của nòng súng cũng phải lật theo đúng vị trí mới, không thì nòng gắn sai chỗ trên thân
  if(atTop) my = 2*crateY - my;
  return {x: crateX-bw/2+m.x*bw, y: my, baseW: bw};
}
// 🎨 "nâng đồ hoạ đỡ 2D": tô sẵn 1 lớp gradient sáng-trên/tối-dưới lên sprite súng (source-atop trên canvas riêng, không lem ra ngoài) để trông có khối hơn — cache theo type+kích thước, chỉ dựng 1 lần
const _mcShadeCache={};
function _mcShaded(img, w, h, cacheKey){
  if(!img || !img.complete || !img.naturalWidth) return img;
  const _cw=Math.max(1,Math.round(w)), _ch=Math.max(1,Math.round(h));
  const _key=cacheKey+'_'+_cw+'x'+_ch;
  const _cached=_mcShadeCache[_key];
  if(_cached) return _cached;
  const _oc=document.createElement('canvas');
  _oc.width=_cw; _oc.height=_ch;
  const _octx=_oc.getContext('2d');
  _octx.drawImage(img,0,0,_cw,_ch);
  _octx.globalCompositeOperation='source-atop';
  const _g=_octx.createLinearGradient(0,0,0,_ch);
  _g.addColorStop(0,'rgba(255,255,255,0.24)');
  _g.addColorStop(0.45,'rgba(255,255,255,0.02)');
  _g.addColorStop(1,'rgba(0,0,0,0.3)');
  _octx.fillStyle=_g;
  _octx.fillRect(0,0,_cw,_ch);
  _mcShadeCache[_key]=_oc;
  return _oc;
}
// 🔫 MINIGUN cho kho vũ khí Maxwell (ảnh user cung cấp, đã cắt sát nền) — ảnh NGANG, nòng chĩa sang PHẢI sẵn,
// nên vẽ kiểu pivot-ở-tâm giống cây cung chứ không phải kiểu chuôi-ở-đáy như kiếm.
// 🔥 VFX LỬA cho Fine Dog — sprite-sheet 5x5 = 25 khung, nguồn CC0 của Luca Pixel trên OpenGameArt
// (https://opengameart.org/content/animated-flame-fire-sprite-sheet). Ảnh gốc là lửa trên NỀN ĐEN đục;
// đã ke nền thành trong suốt bằng cách lấy ĐỘ SÁNG làm alpha nên rìa lửa mềm tự nhiên, không lộ khối đen.
const FD_FIRE_IMG = new Image(); FD_FIRE_IMG._cols=5; FD_FIRE_IMG._rows=5; FD_FIRE_IMG._frames=25;
FD_FIRE_IMG.src='assets/img/finedog/FD_FIRE_IMG.webp';
const MAXWELL_MINIGUN_IMG = new Image(); MAXWELL_MINIGUN_IMG.src='assets/img/maxwell/MAXWELL_MINIGUN_IMG.webp';
// 🌬️ THE UNKNOWN GUY — ảnh do user cung cấp cho các sự kiện ngẫu nhiên (rồng/gà/vật rơi/lốc xoáy, xem _wgTick()).
// Rồng bay ngang: 5 khung vỗ cánh rời (không phải 1 sprite-sheet), lật vòng như bầy UIA nhỏ.
const WG_DRAGON1_IMG = new Image(); WG_DRAGON1_IMG.src='assets/img/windguy/WG_DRAGON1_IMG.webp';
const WG_DRAGON2_IMG = new Image(); WG_DRAGON2_IMG.src='assets/img/windguy/WG_DRAGON2_IMG.webp';
const WG_DRAGON3_IMG = new Image(); WG_DRAGON3_IMG.src='assets/img/windguy/WG_DRAGON3_IMG.webp';
const WG_DRAGON4_IMG = new Image(); WG_DRAGON4_IMG.src='assets/img/windguy/WG_DRAGON4_IMG.webp';
const WG_DRAGON5_IMG = new Image(); WG_DRAGON5_IMG.src='assets/img/windguy/WG_DRAGON5_IMG.webp';
const WG_CHICK1_IMG = new Image(); WG_CHICK1_IMG.src='assets/img/windguy/WG_CHICK1_IMG.webp';
const WG_CHICK2_IMG = new Image(); WG_CHICK2_IMG.src='assets/img/windguy/WG_CHICK2_IMG.webp';
const WG_CHICK3_IMG = new Image(); WG_CHICK3_IMG.src='assets/img/windguy/WG_CHICK3_IMG.webp';
const WG_CHICK4_IMG = new Image(); WG_CHICK4_IMG.src='assets/img/windguy/WG_CHICK4_IMG.webp';
const WG_CHICK5_IMG = new Image(); WG_CHICK5_IMG.src='assets/img/windguy/WG_CHICK5_IMG.webp';
const WG_ITEM_AXE_IMG = new Image(); WG_ITEM_AXE_IMG.src='assets/img/windguy/WG_ITEM_AXE_IMG.webp';
const WG_ITEM_COW_IMG = new Image(); WG_ITEM_COW_IMG.src='assets/img/windguy/WG_ITEM_COW_IMG.webp';
const WG_ITEM_DILDOBLK_IMG = new Image(); WG_ITEM_DILDOBLK_IMG.src='assets/img/windguy/WG_ITEM_DILDOBLK_IMG.webp';
const WG_ITEM_DILDO_IMG = new Image(); WG_ITEM_DILDO_IMG.src='assets/img/windguy/WG_ITEM_DILDO_IMG.webp';
const WG_ITEM_SWORD_IMG = new Image(); WG_ITEM_SWORD_IMG.src='assets/img/windguy/WG_ITEM_SWORD_IMG.webp';
const WG_ITEM_TRUCK_IMG = new Image(); WG_ITEM_TRUCK_IMG.src='assets/img/windguy/WG_ITEM_TRUCK_IMG.webp';
// 🌪️ LỐC XOÁY — spritesheet do user cung cấp, đã resize xuống 320x320/khung (gốc 1048x1048) để giảm
// dung lượng nhúng; hiển thị trong game cũng chỉ ~320px nên không mất nét. Lưới 5 cột x 12 hàng = 60 khung:
// khung 0-19 = pha TÍCH TỤ LỚN DẦN (phát 1 lần lúc lốc vừa xuất hiện), khung 20-59 = vòng lặp lúc đang hút/xoay
// (xem _wgTornadoTick()); lúc có người chết, phát NGƯỢC lại 19→0 làm hiệu ứng thu bé rồi biến mất.
// 🐔🧟 CHICKEN JOCKEY — 5 khung đi bộ, ảnh gốc quay đầu sang TRÁI (gà thường thì quay PHẢI, xem WG_CHICKEN_IMGS)
const WG_JOCKEY1_IMG = new Image(); WG_JOCKEY1_IMG.src='assets/img/windguy/WG_JOCKEY1_IMG.webp';
const WG_JOCKEY2_IMG = new Image(); WG_JOCKEY2_IMG.src='assets/img/windguy/WG_JOCKEY2_IMG.webp';
const WG_JOCKEY3_IMG = new Image(); WG_JOCKEY3_IMG.src='assets/img/windguy/WG_JOCKEY3_IMG.webp';
const WG_JOCKEY4_IMG = new Image(); WG_JOCKEY4_IMG.src='assets/img/windguy/WG_JOCKEY4_IMG.webp';
const WG_JOCKEY5_IMG = new Image(); WG_JOCKEY5_IMG.src='assets/img/windguy/WG_JOCKEY5_IMG.webp';
const WG_ITEM_HEALING_IMG = new Image(); WG_ITEM_HEALING_IMG.src='assets/img/windguy/WG_ITEM_HEALING_IMG.webp';
const WG_TORNADO_IMG = new Image(); WG_TORNADO_IMG._cols=5; WG_TORNADO_IMG._rows=12;
WG_TORNADO_IMG.src='assets/img/windguy/WG_TORNADO_IMG.webp';
const MAXWELL_LIGHTSABER_IMG = new Image(); MAXWELL_LIGHTSABER_IMG.src = 'assets/img/maxwell/MAXWELL_LIGHTSABER_IMG.webp';   // ⚔️ lightsaber xanh (vẽ bằng code: chuôi + lưỡi sáng, phát sáng thêm lúc vẽ)
const MAXWELL_LEVIATHAN_IMG = new Image(); MAXWELL_LEVIATHAN_IMG.src = 'assets/img/maxwell/MAXWELL_LEVIATHAN_IMG.webp';   // 🪓❄️ rìu Leviathan (God of War) — ảnh user gửi, đã xoay đứng: đầu rìu trên, lưỡi bên PHẢI, cán chĩa xuống
// 🪓 RÌU LEVIATHAN: ném bám theo địch → GĂM vào người → 1s sau tự bay ngược về tay (như búa Thor) → ném tiếp.
//    Trúng lần lẻ: 100 + chậm 2s · lần chẵn: 150 + ĐÓNG BĂNG 1s (dùng khối băng của Mlem Cat). Đếm lại mỗi lần roll ra rìu.
const LV_CATCH_CD=60;   // rìu về tay → nghỉ 1s rồi mới ném tiếp
const LV_SLOW_DMG=100, LV_FREEZE_DMG=150, LV_SLOW_T=120, LV_FREEZE_T=60, LV_STUCK_T=60, LV_SPEED=10;
function _lvThrow(f,e){
  const hx=f.x+(e.x>=f.x?1:-1)*f.size*0.8, hy=f.y-f.size*0.2;
  f._lvAxe={st:'fly', x:hx, y:hy, tgt:e, a:Math.atan2(e.y-hy,e.x-hx), spin:0, t:0, trail:[], c:0};
  playSample('wg_axe_whoosh',0.7);
}
function _lvTick(f){
  const A=f._lvAxe; if(!A) return;
  if(f.dead){ f._lvAxe=null; return; }
  A.t++; A.c++; A.trail.push([A.x,A.y,A.spin]); if(A.trail.length>6) A.trail.shift();
  if(A.st==='fly'){
    const e=A.tgt;
    if(!e || e.dead || !(e.hp>0) || A.t>90){ A.st='ret'; A.t=0; return; }
    const dx=e.x-A.x, dy=e.y-A.y, d=Math.hypot(dx,dy)||1;
    A.a=Math.atan2(dy,dx); A.x+=dx/d*LV_SPEED; A.y+=dy/d*LV_SPEED; A.spin+=0.55;
    if(d < (e.size||20)*0.85){
      f._lvHitN=(f._lvHitN||0)+1; const frz=f._lvHitN%2===0;
      e.takeDamage(frz?LV_FREEZE_DMG:LV_SLOW_DMG, f);
      if(frz){ e.stun=Math.max(e.stun||0,LV_FREEZE_T); e._mlemFreezeT=LV_FREEZE_T; e._iceSeed=Math.random()*99; playSample('mlem_freeze',1.0); addShake(7,10);
        spawnParticles(e.x,e.y,'#e1f5fe',18,false,true); spawnParticles(e.x,e.y,'#4fc3f7',12,false,true); }
      else { e._maxwellSlowTimer=Math.max(e._maxwellSlowTimer||0,LV_SLOW_T); addShake(5,8); spawnParticles(e.x,e.y,'#b3e5fc',10,false,true); }
      playSample('wg_blade_impact',0.8);
      A.st='stuck'; A.t=0; A.ox=-Math.cos(A.a)*(e.size||20)*0.45; A.oy=-Math.sin(A.a)*(e.size||20)*0.45; A.frz=frz;
    }
  } else if(A.st==='stuck'){
    const e=A.tgt;
    if(e && !e.dead){ A.x=e.x+A.ox; A.y=e.y+A.oy; }
    if(A.t>=LV_STUCK_T || !e || e.dead){ A.st='ret'; A.t=0; playSample('wg_axe_whoosh',0.7); if(e&&!e.dead) spawnParticles(A.x,A.y,'#b3e5fc',6,false,true); }
  } else {   // 'ret' — bay ngược về tay, càng lúc càng nhanh
    const hx=f.x, hy=f.y-f.size*0.2, dx=hx-A.x, dy=hy-A.y, d=Math.hypot(dx,dy)||1, sp=Math.min(18,8+A.t*0.6);
    A.a=Math.atan2(dy,dx); A.x+=dx/d*sp; A.y+=dy/d*sp; A.spin-=0.6;
    if(d<f.size*0.9 || A.t>120){ f._mwAtkCD=LV_CATCH_CD;   // ⏱️ về tới tay phải chờ 1s mới ném tiếp (đỡ spam)
      f._lvAxe=null; addShake(3,5); playSample('bk_clang',0.6); spawnParticles(hx,hy,'#e1f5fe',8,false,true); }
  }
}
function _lvDraw(f){
  const A=f._lvAxe, im=MAXWELL_LEVIATHAN_IMG; if(!A || !im.naturalWidth) return;
  const h=f.size*1.7, w=h*im.naturalWidth/im.naturalHeight;
  const one=(x,y,rot,al)=>{ ctx.save(); ctx.globalAlpha=al; ctx.translate(x,y); ctx.rotate(rot); ctx.drawImage(im,-w*0.55,-h*0.3,w,h); ctx.restore(); };
  if(A.st!=='stuck'){
    ctx.save(); ctx.globalCompositeOperation='lighter';   // ❄️ vệt băng sau rìu
    A.trail.forEach((q,k)=>{ const g=ctx.createRadialGradient(q[0],q[1],0,q[0],q[1],h*0.5); g.addColorStop(0,`rgba(140,210,255,${0.06*(k+1)})`); g.addColorStop(1,'rgba(100,180,255,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(q[0],q[1],h*0.5,0,Math.PI*2); ctx.fill(); });
    ctx.restore();
    A.trail.forEach((q,k)=>{ if(k<A.trail.length-1) one(q[0],q[1],q[2],0.08*(k+1)); });
    one(A.x,A.y,A.spin,1);
  } else {   // găm vào người: lưỡi chém vào phía trước, cán chĩa ra sau, rung nhẹ lúc mới găm
    const wob=A.t<10?Math.sin(A.t*1.6)*0.25*(1-A.t/10):0;
    ctx.save(); ctx.translate(A.x,A.y); ctx.rotate(A.a+wob); if(Math.cos(A.a)<0) ctx.scale(1,-1);   // mép lưỡi (bên phải ảnh) bổ vào người, cán thõng xuống
    if(A.frz){ ctx.globalCompositeOperation='lighter'; const g=ctx.createRadialGradient(0,0,0,0,0,h*0.6); g.addColorStop(0,'rgba(180,230,255,0.5)'); g.addColorStop(1,'rgba(120,200,255,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,h*0.6,0,Math.PI*2); ctx.fill(); ctx.globalCompositeOperation='source-over'; }
    ctx.drawImage(im,-w*0.8,-h*0.13,w,h); ctx.restore();   // đặt mép lưỡi (≈95% bề ngang, 13% chiều cao ảnh) lún vào thân
  }
}
const MAXWELL_DEATHNOTE_IMG = new Image(); MAXWELL_DEATHNOTE_IMG.src = 'assets/img/maxwell/MAXWELL_DEATHNOTE_IMG.webp';   // 📓 sổ Death Note (bìa đen chữ gothic)
try{ const _dnFont=new FontFace('DNScript','url(assets/fonts/PinyonScript.ttf)'); _dnFont.load().then(ff=>document.fonts.add(ff)).catch(()=>{}); }catch(e){}   // ✒️ chữ viết tay uốn lượn (Pinyon Script, OFL)
// 📓 DEATH NOTE: mở sổ → tên meme địch được VIẾT dần trên đầu nó trong 2s (chữ uốn lượn phát sáng đỏ, ngòi bút + tia lửa
//    chạy theo nét) → viết xong: cười ác + chớp đỏ → địch bị ghi tên VĨNH VIỄN: mất 25 máu mỗi giây tới hết trận,
//    trên đầu lơ lửng cuốn sổ đen toả quầng đỏ. Mỗi địch chỉ bị ghi 1 lần (ghi hết rồi thì không roll ra sổ nữa).
const DN_WRITE_T=120, DN_DMG=25;
function _dnTargets(f){ return fighters.filter(u=>u.team!==f.team && !u.dead && !u._dnMark); }
function _dnName(u){ return _nameParts(u.name||'').main || (u.name||'???'); }
function _dnStart(f){
  const pool=_dnTargets(f); if(!pool.length) return false;
  const e=f.enemy, tg=(e && pool.includes(e)) ? e : pool.sort((a,b)=>Math.hypot(a.x-f.x,a.y-f.y)-Math.hypot(b.x-f.x,b.y-f.y))[0];
  f._dnW={tgt:tg, t:0, sp:[]};
  _dnSfxStop(f); const a=AUDIO_SAMPLES['dn_theme']; if(a){ try{ const c=a.cloneNode(); c.volume=1; _mixRoute(c); c.play().catch(()=>{}); f._dnSfx=c; }catch(e){} }   // 🎵 rút được sổ → nhạc Death Note
  return true; }
function _dnSfxStop(f){ if(f && f._dnSfx){ _stopLoopAudio(f._dnSfx); f._dnSfx=null; } }
function _dnEnd(f){ _dnSfxStop(f); f._dnW=null; f._mwItem=null; f._mwPhase='postuse_wait'; f._mwPostUseTimer=30; }
function _dnTick(f){
  const W2=f._dnW; if(!W2) return;
  const tg=W2.tgt; if(!tg || tg.dead){ _dnEnd(f); return; }
  W2.t++;
  if(W2.t>=DN_WRITE_T){   // ✒️ viết xong → ghi tên vĩnh viễn
    tg._dnMark={src:f, t0:performance.now(), name:_dnName(tg)}; tg._dnT=0;
    addShake(6,12); spawnParticles(tg.x,tg.y,'#b71c1c',16,false,true);
    floatTexts.push({x:tg.x,y:tg.y-tg.size-30,text:'📓 NAME WRITTEN',color:'#ff1744',life:60,big:true});
    _dnEnd(f); }
}
// toạ độ dòng chữ trên đầu địch
function _dnTextPos(u){ return [u.x, u.y-u.size*1.1-58]; }
function _dnDrawText(txt,x,y,px,k,al,flash){
  ctx.save(); ctx.font=`${px}px DNScript, "Apple Chancery", cursive`; ctx.textAlign='left'; ctx.textBaseline='middle';
  const w=ctx.measureText(txt).width, x0=x-w/2;
  ctx.translate(x,y); ctx.rotate(-0.06); ctx.translate(-x,-y);
  ctx.beginPath(); ctx.rect(x0-px, y-px*1.6, (w+px*1.2)*k+px*0.4, px*3.2); ctx.clip();   // lộ dần từ trái sang phải = đang viết
  ctx.globalAlpha=al;
  ctx.shadowColor=flash?'#ffffff':'#ff1744'; ctx.shadowBlur=px*(flash?0.9:0.5);
  ctx.lineJoin='round'; ctx.lineWidth=Math.max(2,px*0.13); ctx.strokeStyle='#1a0000'; ctx.strokeText(txt,x0,y);
  const g=ctx.createLinearGradient(0,y-px*0.6,0,y+px*0.6); g.addColorStop(0,flash?'#ffffff':'#ff8a80'); g.addColorStop(0.5,'#ff1744'); g.addColorStop(1,'#7f0000');
  ctx.fillStyle=g; ctx.fillText(txt,x0,y);
  // nét gạch dưới uốn lượn (swash) chạy theo chữ
  ctx.shadowBlur=px*0.35; ctx.strokeStyle='rgba(255,40,60,0.85)'; ctx.lineWidth=Math.max(1.2,px*0.06); ctx.beginPath();
  for(let i=0;i<=30;i++){ const u=i/30, xx=x0-px*0.3+(w+px*0.6)*u, yy=y+px*0.62+Math.sin(u*Math.PI*3)*px*0.12-Math.sin(u*Math.PI)*px*0.1; i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy); }
  ctx.stroke(); ctx.restore();
  return [x0+w*k, y]; }
// ✒️ đang viết (trên đầu Maxwell): chữ hiện dần + ngòi bút lông vũ ở đầu nét + tia lửa đỏ
function _dnDrawWriting(f){
  const W2=f._dnW, tg=W2&&W2.tgt; if(!tg || tg.dead) return;
  const k=Math.min(1,W2.t/(DN_WRITE_T*0.92)), [x,y]=_dnTextPos(f), name=_dnName(tg), px=Math.max(22,Math.min(40,f.size*0.85));   // ✒️ chữ hiện trên đầu MAXWELL (người đang viết)
  // vòng phù chú mờ xoay sau chữ
  ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.translate(x,y); ctx.rotate(performance.now()/900); ctx.strokeStyle=`rgba(255,30,60,${0.18+0.1*Math.sin(W2.t*0.2)})`; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.arc(0,0,px*1.7,0,Math.PI*2); ctx.stroke(); ctx.beginPath(); ctx.arc(0,0,px*1.45,0,Math.PI*2); ctx.stroke();
  for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; ctx.beginPath(); ctx.moveTo(Math.cos(a)*px*1.45,Math.sin(a)*px*1.45); ctx.lineTo(Math.cos(a+0.2)*px*1.7,Math.sin(a+0.2)*px*1.7); ctx.stroke(); }
  ctx.restore();
  const [tx,ty]=_dnDrawText(name,x,y,px,k,1,false);
  if(k<1){
    const bob=Math.sin(W2.t*0.9)*px*0.18;
    if(Math.random()<0.6) particles.push({x:tx,y:ty+bob,vx:(Math.random()-0.5)*1.2,vy:-(0.3+Math.random()*1),color:Math.random()<0.5?'#ff1744':'#ffcdd2',gravity:0.02,life:18,maxLife:18,size:1.2+Math.random()*1.5});
    ctx.save(); ctx.translate(tx,ty+bob); ctx.rotate(-0.7);   // 🪶 bút lông vũ
    ctx.fillStyle='#f5f5f5'; ctx.strokeStyle='#212121'; ctx.lineWidth=1.2;
    ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(px*0.25,-px*0.6,px*0.12,-px*1.5); ctx.quadraticCurveTo(-px*0.3,-px*0.7,0,0); ctx.fill(); ctx.stroke();
    ctx.strokeStyle='#9e9e9e'; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(px*0.1,-px*1.4); ctx.stroke();
    ctx.fillStyle='#ff1744'; ctx.beginPath(); ctx.arc(0,0,2.2,0,Math.PI*2); ctx.fill();
    ctx.restore(); }
}
// 📓 dấu bị ghi tên: lúc vừa viết xong tên loé trắng rồi bay lên tan · sau đó cuốn sổ đen nhỏ lơ lửng toả quầng đỏ trên đầu
function _dnDrawMark(u){
  const M=u._dnMark, age=performance.now()-M.t0, [x,y]=_dnTextPos(u), px=Math.max(22,Math.min(40,u.size*0.85));
  if(age<700 && M.src && !M.src.dead){ const q=age/700, [sx,sy]=_dnTextPos(M.src), spx=Math.max(22,Math.min(40,M.src.size*0.85)); _dnDrawText(M.name,sx,sy-q*spx*0.8,spx*(1+0.15*Math.sin(q*Math.PI)),1,1-q,q<0.35); }   // viết xong: tên trên đầu Maxwell loé trắng rồi tan
  const im=MAXWELL_DEATHNOTE_IMG; if(!im.naturalWidth) return;
  const a=Math.min(1,age/400), bh=Math.max(16,u.size*0.5), bw=bh*im.naturalWidth/im.naturalHeight, by=y+px*0.15+Math.sin(performance.now()/350)*3;
  ctx.save(); ctx.globalAlpha=a;
  ctx.globalCompositeOperation='lighter'; const g=ctx.createRadialGradient(x,by,0,x,by,bh*1.1); g.addColorStop(0,`rgba(255,20,40,${0.45+0.2*Math.sin(performance.now()/200)})`); g.addColorStop(1,'rgba(255,0,0,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,by,bh*1.1,0,Math.PI*2); ctx.fill(); ctx.globalCompositeOperation='source-over';
  ctx.translate(x,by); ctx.rotate(Math.sin(performance.now()/500)*0.12); ctx.drawImage(im,-bw/2,-bh/2,bw,bh);
  ctx.restore();
  if(Math.random()<0.04) particles.push({x:x+(Math.random()-0.5)*bw*0.6,y:by+bh*0.5,vx:0,vy:0.6,color:'#b71c1c',gravity:0.05,life:26,maxLife:26,size:1.6});   // giọt mực đỏ nhỏ xuống
}
// 🔫 tiếng minigun Maxwell: file mc_sfx_machinegun vốn đã là 1 TRÀNG liên thanh 1.5s — phát chồng 1 bản mỗi viên (0.15s/viên)
//    làm ~10 bản đè nhau, to gấp mấy lần tiếng thường. Giờ chỉ giữ ĐÚNG 1 bản lặp suốt lúc đang bắn, ngừng bắn 0.25s là tắt.
function _mgSfxKeep(f){ f._mgLast=performance.now(); f._mgLastTick=tick;
  if(!f._mgSfx){ const a=AUDIO_SAMPLES['mc_sfx_machinegun']; if(a){ try{ const c=a.cloneNode(); c.loop=true; c.volume=0.6; _mixRoute(c); c.play().catch(()=>{}); f._mgSfx=c; }catch(e){} } } }
// ngừng bắn >16 nhịp game (hoặc trận đứng yên >0.7s) → tắt
function _mgSfxCheck(f){ if(f._mgSfx && (f.dead || tick-(f._mgLastTick||0)>16 || performance.now()-(f._mgLast||0)>700)){ _stopLoopAudio(f._mgSfx); f._mgSfx=null; } }
const MAXWELL_BOW_IMG = new Image();
MAXWELL_BOW_IMG.src = 'assets/img/maxwell/MAXWELL_BOW_IMG.webp';
MAXWELL_TNT_IMG.src = 'assets/img/maxwell/MAXWELL_TNT_IMG.webp';
const YELLINGWOMEN_ATTACK_IMG = new Image();
YELLINGWOMEN_ATTACK_IMG.src = 'assets/img/yellingwomen/YELLINGWOMEN_ATTACK_IMG.webp';

const STUN_VFX_IMG = new Image(); STUN_VFX_IMG._cols=6; STUN_VFX_IMG._rows=4; STUN_VFX_IMG._frames=24; // VFX sao choáng (stun) dùng chung cho MỌI nhân vật — tách từ GIF hoạt hình gốc (24 frame thật), nền đã trừ bằng min-theo-thời-gian để lấy alpha thật, không còn viền đen
STUN_VFX_IMG.src = 'assets/img/critical/STUN_VFX_IMG.webp';
const MYSTERY_BOX_IMG = new Image();
MYSTERY_BOX_IMG.onload = ()=>{ _rmWhite(MYSTERY_BOX_IMG, 30); };
MYSTERY_BOX_IMG.src = 'assets/img/rickroll/MYSTERY_BOX_IMG.webp';

const BANANA_PEEL_IMG = new Image();
BANANA_PEEL_IMG.src = 'assets/img/bananacat/BANANA_PEEL_IMG.webp';

const SUS_CREW_RED_IMG = new Image();
SUS_CREW_RED_IMG.src = 'assets/img/suscat/SUS_CREW_RED_IMG.webp';
const SUS_CREW_BLUE_IMG = new Image();
SUS_CREW_BLUE_IMG.src = 'assets/img/suscat/SUS_CREW_BLUE_IMG.webp';
const SUS_CREW_GREEN_IMG = new Image();
SUS_CREW_GREEN_IMG.src = 'assets/img/suscat/SUS_CREW_GREEN_IMG.webp';
const SUS_IMP_MELEE_IMG = new Image();
SUS_IMP_MELEE_IMG.src = 'assets/img/suscat/SUS_IMP_MELEE_IMG.webp';
const VAMP_BITE_VFX_IMG = new Image();
VAMP_BITE_VFX_IMG.onload=()=>{ VAMP_BITE_VFX_IMG._cols=4; VAMP_BITE_VFX_IMG._rows=2; VAMP_BITE_VFX_IMG._frames=8; };
VAMP_BITE_VFX_IMG.src='assets/img/vampirecat/VAMP_BITE_VFX_IMG.webp';
const VAMP_SWARM_VFX_IMG = new Image();
VAMP_SWARM_VFX_IMG.onload=()=>{ VAMP_SWARM_VFX_IMG._cols=5; VAMP_SWARM_VFX_IMG._rows=2; VAMP_SWARM_VFX_IMG._frames=10; };
VAMP_SWARM_VFX_IMG.src='assets/img/vampirecat/VAMP_SWARM_VFX_IMG.webp';
const SWORD_EFFECT_IMG = new Image();
SWORD_EFFECT_IMG.src = 'assets/img/critical/SWORD_EFFECT_IMG.webp';
const KITCHEN_KNIFE_IMG = new Image();
KITCHEN_KNIFE_IMG.src = 'assets/img/knifecat/KITCHEN_KNIFE_IMG.webp';
const SUS_IMP_BLACK_IMG = new Image();
SUS_IMP_BLACK_IMG.src = 'assets/img/suscat/SUS_IMP_BLACK_IMG.webp';
const SUS_IMP_RED_IMG = new Image();
SUS_IMP_RED_IMG.src = 'assets/img/suscat/SUS_IMP_RED_IMG.png';

const SUS_EXPLOSION_IMG = new Image();

const DEPRESSED_EFFECT_IMG = new Image();
DEPRESSED_EFFECT_IMG.src = 'assets/img/depressedcat/DEPRESSED_EFFECT_IMG.webp';SUS_EXPLOSION_IMG.src = 'assets/img/suscat/SUS_EXPLOSION_IMG.webp';
const ANXIETY_IMG = new Image();
ANXIETY_IMG.onload = ()=>{ _rmWhite(ANXIETY_IMG, 30); };
ANXIETY_IMG.src = 'assets/img/depressedcat/ANXIETY_IMG.webp';
const HOLY_LIGHT_IMG = new Image();
const HOLY_LIGHTNING_IMG = new Image();
HOLY_LIGHTNING_IMG.src = 'assets/img/holycat/HOLY_LIGHTNING_IMG.png';
HOLY_LIGHT_IMG.src = 'assets/img/holycat/HOLY_LIGHT_IMG.webp';
function _rmWhite(img,thr){
  const oc=document.createElement('canvas');
  oc.width=img.naturalWidth;oc.height=img.naturalHeight;
  const ox=oc.getContext('2d');ox.drawImage(img,0,0);
  const id=ox.getImageData(0,0,oc.width,oc.height),d=id.data;
  for(let i=0;i<d.length;i+=4){if(d[i]>thr&&d[i+1]>thr&&d[i+2]>thr)d[i+3]=0;}
  ox.putImageData(id,0,0);img._proc=oc;
}
[SUS_CREW_RED_IMG,SUS_CREW_BLUE_IMG,SUS_CREW_GREEN_IMG,SUS_IMP_BLACK_IMG,SUS_IMP_RED_IMG].forEach(im=>{ im.addEventListener('load',()=>_rmWhite(im,230)); });
SUS_IMP_MELEE_IMG.addEventListener('load',()=>_rmWhite(SUS_IMP_MELEE_IMG,245));const IDLE_ANIMS = [
  { key:'none',    label:'None',    fn:(t,s)=>({ox:0,oy:0,sx:1,sy:1,r:0}) },
  { key:'bounce',  label:'Bounce',  fn:(t,s)=>({ox:0,oy:Math.sin(t/18)*6,sx:1,sy:1,r:0}) },
  { key:'float',   label:'Float',   fn:(t,s)=>({ox:0,oy:Math.sin(t/28)*4,sx:1,sy:1,r:0}) },
  { key:'pulse',   label:'Pulse',   fn:(t,s)=>{ const p=1+Math.sin(t/20)*0.08; return {ox:0,oy:0,sx:p,sy:p,r:0}; }},
  { key:'breathe', label:'Breathe', fn:(t,s)=>{ const p=1+Math.sin(t/40)*0.06; return {ox:0,oy:0,sx:p,sy:1/p,r:0}; }},
  { key:'sway',    label:'Sway',    fn:(t,s)=>({ox:0,oy:0,sx:1,sy:1,r:Math.sin(t/25)*0.12}) },
  { key:'wobble',  label:'Wobble',  fn:(t,s)=>({ox:Math.sin(t/12)*3,oy:0,sx:1,sy:1,r:Math.sin(t/12)*0.06}) },
  { key:'spin',    label:'Spin',    fn:(t,s)=>({ox:0,oy:0,sx:1,sy:1,r:t*0.04}) },
  { key:'jelly',   label:'Jelly',   fn:(t,s)=>{ const p=1+Math.sin(t/14)*0.12; return {ox:0,oy:0,sx:p,sy:2-p,r:0}; }},
  { key:'vibrate', label:'Vibrate', fn:(t,s)=>({ox:(Math.random()-0.5)*4,oy:(Math.random()-0.5)*4,sx:1,sy:1,r:0}) },
  { key:'lean',    label:'Lean',    fn:(t,s)=>({ox:0,oy:0,sx:1,sy:1,r:Math.sin(t/35)*0.18}) },
  { key:'dizzy',   label:'Dizzy',   fn:(t,s)=>({ox:Math.cos(t/15)*5,oy:Math.sin(t/15)*3,sx:1,sy:1,r:Math.sin(t/20)*0.15}) },
];

let selectedAnimKey = 'bounce';
let selectedFacing = 'right'; // default: image faces right

function setFacing(dir){
  selectedFacing = dir;
  document.getElementById('facingLeftBtn').style.cssText='flex:1;padding:6px;border-radius:6px;cursor:pointer;font-size:0.65rem;'+(dir==='left'?'border:2px solid #f0c040;background:#1a1500;color:#f0c040;':'border:2px solid #2a2a40;background:#0a0a18;color:#888;');
  document.getElementById('facingRightBtn').style.cssText='flex:1;padding:6px;border-radius:6px;cursor:pointer;font-size:0.65rem;'+(dir==='right'?'border:2px solid #f0c040;background:#1a1500;color:#f0c040;':'border:2px solid #2a2a40;background:#0a0a18;color:#888;');
  document.getElementById('facingLeftBtn').textContent='← Nhìn Trái'+(dir==='left'?' ✓':'');
  document.getElementById('facingRightBtn').textContent='→ Nhìn Phải'+(dir==='right'?' ✓':'');
}
let animPreviewFrames = {};

function buildAnimPicker(){
  const grid = document.getElementById('animGrid');
  if(!grid) return;
  grid.innerHTML='';
  IDLE_ANIMS.forEach(anim=>{
    const tile = document.createElement('div');
    tile.className='anim-tile'+(selectedAnimKey===anim.key?' selected':'');
    tile.dataset.key=anim.key;

    // mini canvas preview
    const cv=document.createElement('canvas');
    cv.width=48; cv.height=48;
    tile.appendChild(cv);

    const lbl=document.createElement('span');
    lbl.textContent=anim.label;
    tile.appendChild(lbl);

    tile.onclick=()=>{
      selectedAnimKey=anim.key;
      document.querySelectorAll('.anim-tile').forEach(t=>t.classList.remove('selected'));
      tile.classList.add('selected');
    };
    grid.appendChild(tile);

    // animate preview
    let tf=0;
    function previewLoop(){
      if(!document.body.contains(cv) || cv.offsetParent===null) return; // gỡ khỏi DOM hoặc modal ẨN → dừng hẳn (mở lại buildAnimPicker dựng mới)
      tf++;
      const c=cv.getContext('2d');
      c.clearRect(0,0,48,48);
      const {ox,oy,sx,sy,r}=anim.fn(tf,20);
      c.save();
      c.translate(24+ox,24+oy); c.rotate(r); c.scale(sx,sy);
      c.font='28px serif'; c.textAlign='center'; c.textBaseline='middle';
      c.fillText('😊',0,0);
      c.restore();
      requestAnimationFrame(previewLoop);
    }
    previewLoop();
  });
}


let GAME_SPEED = 1.2/1.1; // tổng GAME_SPEED×TIME_SCALE = +20% tốc độ toàn game (giảm từ +32%) — đỡ tốn CPU vì bớt số tick logic chạy mỗi frame
const TIME_SCALE = 1.1;              // toàn bộ timing (tốc đánh/CD/anim...) nhanh 1.1×
const MOVE_MULT  = 1.3 / TIME_SCALE * 0.85; // tốc DI CHUYỂN net = 1.3× (bù lại phần time scale), giảm thêm 15% tốc di chuyển toàn bộ nhân vật
// 🗿 GIGACHAD: ngưỡng size (tỉ lệ so với size gốc lúc spawn) để chuyển sang "Gigachad To" — 1 hằng số DUY NHẤT
// dùng ở mọi chỗ (avatar swap, -25% dame nhận, miễn đẩy lùi, hiệu ứng chuyển dạng) để đổi 1 lần là đồng bộ hết.
const GIGACHAD_BIG_MUL = 1.50;   // hitbox dạng Titan (× size gốc)
function _gcBig(f){ return !!(f && f.type==='gigachad' && f._gt); }   // 🗿 (anh 14/12) dạng to = đã hoá TITAN (js/gigatitan.js) — không còn to dần theo size
// 😎 CHILL GUY: số tick bay từ lúc phóng (đã lùi lấy đà) tới lúc chạm mặt địch — tính RA TỐC ĐỘ bay theo
// công thức size*2.6/CG_KICK_TRAVEL_F nên luôn mất ĐÚNG chừng này thời gian dù nhân vật to nhỏ khác nhau.
// Cũ là tốc cố định 10px/tick (~14 tick, ~0.24s) — nhanh quá không kịp nhìn cú đá, nên kéo dài thêm ~0.5s (30 tick).
const CG_KICK_TRAVEL_F = 44; // ~0.73s bay, chậm hơn bản cũ đúng ~30 tick (0.5s)
const _FR_TYPES=new Set(['friend']);   // bộ chiêu Friend (lướt xuyên, nuốt đạn, đánh dấu + cắn) — Friend Eldritch KHÔNG dùng (anh dặn 11/11: bỏ skill cũ)
const _FR_LOOK=new Set(['friend','friendeldritch']);   // phần NHÌN dùng chung: chọn ảnh, vỡ mảnh kiểu Friend khi chết
