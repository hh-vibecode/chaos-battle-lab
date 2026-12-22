
// ===================== GAME ENGINE =====================
const canvas = document.getElementById('arena');
const ctx = canvas.getContext('2d');
// ⭐ SUPERSAMPLING: buffer arena ×SS cho nét (record 1080p không còn mờ), nhưng gameplay vẫn dùng toạ độ LOGIC W×H.
let _ARENA_SS = 1.5;
let W, H; // toạ độ LOGIC — đổi được lúc runtime qua _setArenaSize()
const ARENA_NORMAL = {w:528, h:506, ss:1.5};   // 🔍 ss CHƠI TRỰC TIẾP (anh 03/12: giữ 1.5 cho nhẹ) — máy quay (render-match / duo / fan) tự đặt ss đúng điểm ảnh video (3K = 2.89)   // 480×460 +10% (giữ nguyên tỉ lệ 1.0435)
// 🥊 CHAOS BATTLE: sàn landscape rộng, cao hơn bản 16:9 gốc thêm 15% (395→454, GIỮ NGUYÊN chiều ngang 700) để đủ chỗ nhiều nhân vật cùng lúc
// 🏆 LAST ONE STANDING dùng ĐÚNG khung của 2vs2 (xem ARENA_DUO): cùng tỉ lệ 1.0435, cùng cỡ, cùng cách bố trí
// (bỏ hàng tên trên sàn + bỏ CTA dưới sàn, thông tin nhân vật dời hết ra 2 panel bên).
const ARENA_FFA3 = {w:815, h:781, ss:1.5}; // 🏆 LOS dùng ĐÚNG cỡ sàn của 2vs2 (xem ARENA_DUO) — 741×710 +10%
let bossCtx = null; // 👹 BOSS RAID: 16 meme (team 0) cùng phe đánh 1 EVIL GARY khổng lồ (team 1) đứng giữa sân 16:9 — máu/cơ chế mỗi meme y như đấu thật
const BOSS_HP = 10000, BOSS_DMG_MUL = 1.5, BOSS_SIZE_MUL = 3;
const ARENA_BOSS = {w:1280, h:720, ss:1.0};   // sàn 16:9 to (quay video offline thì vẽ ss 1.5 = 1920×1080)
const BOSS_KEYS = ['pianocat','electricguitarcat','bongocat','mosquitoviolin','samuraicheems','berserkcat','bibilabu','stalincat','feuerkatze','spidercat','uiacat','holycat','cheems','clappingcat','doge','chillguy'];   // các meme xuất hiện nhiều nhất trong Memes Assemble II
let fanCtx = null;  // ⭐ FAN BATTLE: 1 meme (team 0) đấu 3 meme (team 1), khung dọc y hệt 1vs1
const CROWD_ARENA_K=1.2, CROWD_SIZE_K=1.05;   // 🏟️ 2vs2 + đấu 4 (anh dặn 12/11): sân to hơn 20% so với 1vs1 (canvas giữ nguyên độ phân giải) · meme to thêm 5%
let ffa3Ctx = null; // truthy khi đang ở trận 3-Way Battle — tự xử lý thắng/thua riêng (không phải dead0/dead1 2 team như bình thường)
// 👥 2vs2: GIỮ NGUYÊN tỉ lệ sàn 1vs1 (480×460), chỉ phóng to đều 20%
// 👥 2vs2: 576x552 → 720x690 (+25% phạm vi sân, GIỮ NGUYÊN tỉ lệ 576/552 = 720/690 = 1.0435 nên khung hình không đổi dáng).
// Phần HIỂN THỊ cũng nới +25% ở CSS (#duoScreen --fa-h) → số pixel trên 1 đơn vị sân giữ nguyên, sân rộng thêm thật chứ
// không phải nhét nhiều sân hơn vào cùng chỗ cũ (làm vậy thì mọi thứ trông BÉ đi, ngược ý đồ).
// Bỏ khối tên → phần hiển thị sàn nhảy từ 887 lên 1053px. Phải nới world theo ĐÚNG cùng hệ số (770→914) thì tỉ lệ
// px/đơn-vị-sân mới giữ nguyên 1.152 — tức NHÂN VẬT VẼ RA Y HỆT CỠ CŨ, chỗ thêm được là chỗ để CHẠY, không phải phóng to.
// ss GIỮ NGUYÊN 1.5 (bằng mọi chế độ khác) → backing store 1371x1314, tức nét gấp 1.30 lần cỡ hiển thị thật, y như trước.
// ⚠️ Đánh đổi: số pixel phải vẽ mỗi frame tăng ~56% so với hồi sàn còn nhỏ. Fill-rate canvas mới là nút thắt của game này
// (không phải JS), nên NẾU thấy tụt fps ở 2vs2 thì hạ riêng con số ss này xuống (1.26 = đưa chi phí vẽ về đúng mức cũ,
// đổi lại độ nét còn ~1.09 lần cỡ hiển thị). Không cần đụng gì khác: ss chỉ là độ phân giải render, cỡ sàn/nhân vật giữ nguyên.
const ARENA_DUO = {w:815, h:781, ss:1.5};   // 741×710 +10%
// ⭐ COMMENTER BATTLE: cùng cỡ sàn 4-way nhưng VẼ ở độ phân giải nội bộ thấp hơn (1.5 → 1.25): 4 con + quân triệu hồi
//    cùng tung hiệu ứng nên nặng, mà nghẽn chính là số điểm ảnh phải tô mỗi khung → bớt ~31% điểm ảnh. Không đổi cỡ sàn
//    (đổi cỡ sàn là đổi luôn tốc chạy/tầm skill tương đối), canvas vẫn lớn hơn khung hiển thị nên gần như không mờ.
const ARENA_FAN = {w:945, h:675, ss:1.2};   // 🖥️ (anh 03/12: cân sàn + meme cho màn 16:9) 815×781 gần vuông → 945×675 (1.4:1, CÙNG diện tích nên mật độ / tốc chạy như cũ). render-fan tự nâng ss đúng bằng điểm ảnh video
let duoCtx = null; // truthy khi đang ở trận 2vs2 — team 0 = 2 người, team 1 = 2 người, thắng/thua tự xử lý riêng
// xanh dương/đỏ (y hệt màu cũ, không đổi 1vs1) + 6 màu nữa để sẵn (hiện chỉ dùng 4, dư ra phòng khi mở lại N linh hoạt tới 8)
// ⚠️ màu team 0 phải là xanh SÁNG (không phải xanh dương đậm #3f5eea như trước) — sàn đấu giờ chính là xanh dương
// đậm, viền team tối sẽ chìm hẳn vào nền, nhìn không ra đâu là viền nhân vật nữa
// 4 màu chính (P1→P4): XANH LÁ · ĐỎ · VÀNG · HỒNG — cố ý bỏ hẳn xanh dương vì sàn đấu nền xanh dương đậm,
// nhân vật viền xanh dương bị chìm hẳn vào nền. 4 màu này đều tương phản mạnh với nền sàn.
const FFA_TEAM_COLORS = ['#4fc3ff','#ff5252','#ffd426','#43e86b','#9b59b6','#1abc9c','#e67e22','#ec407a'];
function _teamColor(team){ return FFA_TEAM_COLORS[team] ?? '#ff5252'; }
// Bản ĐẬM của đúng dãy màu trên, dùng cho CHỮ đặt trên nền sáng (panel info 2 bên). Giữ nguyên tông màu để người xem
// vẫn ghép được tên ↔ nhân vật trên sàn, nhưng đủ tối để đọc được — mấy màu như #f1c40f (vàng) đặt thẳng lên nền be là mất hút.
const FFA_INK_COLORS  = ['#4fc3ff','#ff7676','#ffd426','#5ff08a','#6a1b9a','#00796b','#d84315','#ad1457'];
let _elRitT=0;                     // ⏳ đếm ngược NGHI LỄ HIẾN TẾ của Evil Larry (0 = không có)
let _elEye=null;                   // 👁️ KẾT KHÁC: hiến tế xong mà vẫn còn kẻ sống sót (bọn có skill bất tử)
                                   //    → một CON MẮT khổng lồ mở ra giữa sàn, nhìn chằm chằm vào kẻ đó
let _elSoul=null;                  // 🔢 (anh 21/12) con số khổng lồ = tổng số mạng đã hiến tế { t, from, to } (t âm = đang chờ) — xem EL_SOULS_BASE
let _elSeize=null, _elAnimF=0;     // 🐙 (anh 20/12) pha XÚC TU tóm nạn nhân trước cú 6666 (xem _elSeizeStart) · bộ đếm khung cho nến lập loè
let _elEyePend=null;               // ⏳ đã chốt sẽ mở mắt, nhưng ĐỢI nghi lễ xong + sàn sạch mới bắt đầu,
                                   //    tránh dồn hút mảnh vỡ + sao mờ + mở mắt vào cùng một lúc cho đỡ giật
const EL_RIT_MAX=260;   // ~4.3s: 3s đầu hút mảnh vỡ vào tâm sao, phần còn lại mờ dần trả sàn về 0
const EL_SPD=0.43;                 // ⚠️ KHÔNG phải 0.75. Meme thường KHÔNG BAO GIỜ chạy hết topSpeed — nó lang thang,
                                   // đổi hướng, ma sát, nảy tường nên quãng đường thật chỉ ~68% topSpeed (đo 4 con: 3.42 px/tick).
                                   // Larry đi THẲNG một mạch nên hệ số 0.75 hoá ra lại NHANH HƠN meme thường 32%.
                                   // 0.57 mới ra đúng 75% quãng đường thật.
let _elTrailCache=null;            // vệt vẽ Evil Larry — khai báo SỚM vì _setArenaSize() ở trên có xoá nó (tránh TDZ)
let _uiCache=null, _uiKey='', _uiOX=0, _uiOY=0, _uiBands=null; // chữ khung ngoài bake sẵn (xem _buildCamUI) — khai báo sớm tránh TDZ
let _skyCache=null, _floorCache=null;   // 🌌 nền trời + 🪨 sân đá lơ lửng (bake sẵn — xem _skyDraw/_floorDraw)
let bhFarEat=0;   // 🕳️ số viên đạn đã bay xa >180 rồi bị hố đen nuốt (thống kê cho tools/render-match.js --far)
let gcTitleBrk=null, gcEdgeBrk=[], _gcEdgeSeg={}, _gcEdgeBroken=null, _gcEdgeGaps=[];   // 🗿💥 Gigachad phá viền/tiêu đề (xem _gcBreakTick) — gcEdgeBrk: mảnh viền đang bay · _gcEdgeSeg: đoạn đã vỡ ('t3','l5','r0') · _gcEdgeBroken: viền bake đã khoét
let _edgeCache=null, _edgeM=0;     // cạnh sàn bake sẵn (xem _buildArenaEdge) — khai báo sớm cùng lý do TDZ như 2 cache dưới
let _bgCache=null, _wmCache=null; // khai báo sớm (dùng chung với _buildArenaBg()/_buildWatermark() định nghĩa xa hơn phía dưới) để _setArenaSize() gọi ngay được, không dính lỗi TDZ
let droolPuddles=[]; // Wet Cat: {x,y,r,team} — vệt nước dãi để lại dọc đường đi, VĨNH VIỄN (chỉ dùng để tính va chạm dame)
let alienUfos=[]; // Alien Cat: {owner,team,target,x,y,state:'in'|'hover'|'out',t,hoverX,hoverY} — đĩa bay bay vào bắt cóc địch mỗi 8s
let _drlBubbles=[]; // 🫧 bong bóng nổi lên từ vệt dãi — vẽ SỐNG mỗi frame (không bake) để vệt trông sinh động, có sự sống;
// số lượng bị chặn trần nên không ảnh hưởng hiệu năng dù vệt dài cỡ nào
let _drlTrailCache=null; // bitmap đã bake sẵn toàn bộ vệt dãi — mỗi vũng mới chỉ "đóng dấu" thêm 1 lần vào đây, mỗi frame chỉ blit 1 lần
// duy nhất (KHÔNG vẽ lại từng vũng riêng mỗi frame) — vệt dãi vĩnh viễn có thể lên tới hàng trăm vũng trong 1 trận dài,
// vẽ lại toàn bộ mỗi frame sẽ ăn fill-rate canvas rất nặng (xem ghi chú hiệu năng "chaos-battle-perf-profiling")
// ⚡ HIỆU NĂNG (đã đo bằng benchmark thật, đừng đổi lại): độ mềm của vệt CHỈ được tạo bằng shadowBlur bake
// sẵn vào cache lúc đóng dấu. Đã thử và LOẠI 2 cách khác vì đều chậm hơn hẳn:
//   • ctx.filter='blur(6px)' lúc blit mỗi frame → ~5.4ms/frame (≈1/3 ngân sách 60fps)
//   • bake ở độ phân giải thấp rồi phóng to → còn tệ hơn nữa khi máy không có GPU (nội suy chạy bằng CPU)
function _drlStampPuddle(p){
  // ⚠️ cache phải đúng bằng CỠ SÀN (W×H nhân _ARENA_SS), KHÔNG phải canvas.width/height. Ở chế độ 1vs1 có camera,
  // canvas là khung dọc to hơn sàn nhiều → lấy theo canvas thì lúc blit vào ô W×H cả tấm bị co lại, vệt nước
  // trôi hẳn sang chỗ khác so với bong bóng (đúng lỗi "nước 1 nơi, bong bóng 1 nơi").
  if(!_drlTrailCache){ _drlTrailCache=document.createElement('canvas');
    _drlTrailCache.width=Math.ceil(W*_ARENA_SS); _drlTrailCache.height=Math.ceil(H*_ARENA_SS); }
  const c=_drlTrailCache.getContext('2d');
  const px=(p.prevX===undefined)?p.x:p.prevX, py=(p.prevY===undefined)?p.y:p.prevY;
  // 🌫️ vệt SƯƠNG ĐỘC "vừa khói vừa nước đậm đặc".
  // ⚠️ MẤU CHỐT chống lộ mối nối: trong cache PHẢI vẽ ĐỤC HOÀN TOÀN (alpha = 1). Vệt được ghép từ hàng trăm đoạn
  // ngắn chồng mép nhau; nếu vẽ bằng màu trong suốt thì chỗ chồng cộng dồn alpha → hiện rõ từng khoanh/mối nối
  // (đúng cái lỗi user phàn nàn 2 lần). Vẽ đục thì hợp của các đoạn là 1 khối phẳng đều, không có chỗ đậm chỗ nhạt.
  // Độ TRONG SUỐT và độ MỀM được chuyển hết sang lúc blit (xem chỗ vẽ _drlTrailCache trong loop()).
  const _w=p.r*1.5;
  c.save(); c.scale(_ARENA_SS,_ARENA_SS);
  c.lineJoin='round'; c.lineCap='round';
  // ⚠️ CHỈ ĐƯỢC DÙNG ĐÚNG 1 MÀU + 1 BỀ RỘNG. Đã thử và thất bại 2 lần với kiểu nhiều dải màu đồng tâm:
  // vệt ghép từ hàng trăm đoạn ngắn chồng mép nhau, nên dải NGOÀI (sáng) của đoạn sau luôn đè lên lõi (tối)
  // của đoạn trước → hiện ra đúng cái chuỗi "khoanh/vảy cá" mà user phàn nàn. Một màu duy nhất, vẽ ĐỤC
  // (alpha=1, không cộng dồn) thì hợp của mọi đoạn là một dải phẳng tuyệt đối liền, không có mối nối nào.
  // Độ mềm: shadow CÙNG MÀU (chồng lên nhau cũng không đổi tông). Độ trong: globalAlpha lúc blit.
  // màu nước SÁNG hẳn + ngả cyan: sàn đấu là xanh dương royal (#2b5fbe, mép #1a3a80) nên tông xanh-đen cũ
  // gần như trùng luôn vào sàn, nhìn không ra vệt. Cyan khác HỆ MÀU với sàn nên nổi rõ ở mọi chỗ trên sàn.
  c.shadowColor='#3fd3ef'; c.shadowBlur=_w*0.55;
  c.strokeStyle='#3fd3ef';
  c.lineWidth=_w;
  c.beginPath(); c.moveTo(px,py); c.lineTo(p.x,p.y); c.stroke();
  c.restore();
}
// Team Battle sang vòng mới CHỈ giữ lại vệt dãi của đội THẮNG (droolPuddles=_tbKeepWin(...)) — bitmap cache lại gộp
// CẢ 2 đội nên phải dựng lại từ đầu đúng theo mảng đã lọc, không thì vệt của đội thua vẫn còn hiện dù đã hết dame thật
function _drlRebuildTrailCache(){
  _drlTrailCache=null; _drlBubbles=[];
  for(const p of droolPuddles) _drlStampPuddle(p);
}
// 🛸 vẽ đĩa bay Alien Cat — đĩa kim loại + vòm kính xanh lá + đèn viền nhấp nháy, và tia sóng âm hút (chỉ lúc đang "hover")
function _acDrawUfo(u){
  ctx.save();
  const _bob=Math.sin(Date.now()/260)*3;
  ctx.translate(u.x,u.y+_bob);
  const _S=1.4; // +40% size theo yêu cầu — áp cho THÂN ĐĨA (không áp cho chiều DÀI tia hút, vốn phải bám đúng khoảng cách thật tới mục tiêu)
  // tia hút — 1 vùng sáng hình nón kéo dài xuống đúng vị trí mục tiêu, có vài dải sáng trượt xuống liên tục cho có cảm giác đang hút
  if(u.state==='hover' && u.target){
    const _beamH=Math.max(20,(u.target.y+_bob*0)-(u.y+_bob)+u.target.size*0.3); // chiều DÀI giữ nguyên — phải khớp đúng khoảng cách thật
    const _BS=_S*1.6; // riêng độ RỘNG của tia phóng to hơn cả thân đĩa 1 chút nữa cho rõ, vì trước to đĩa lên rồi tia vẫn nhìn hơi mảnh so với đĩa mới
    const _beamW=30*_BS; // chiều RỘNG miệng tia thì to theo đĩa cho hợp tỉ lệ
    const _bg=ctx.createLinearGradient(0,10*_S,0,_beamH);
    _bg.addColorStop(0,'rgba(178,255,89,0.5)'); _bg.addColorStop(1,'rgba(178,255,89,0.03)');
    ctx.fillStyle=_bg;
    ctx.beginPath();
    ctx.moveTo(-9*_BS,8*_S); ctx.lineTo(9*_BS,8*_S); ctx.lineTo(_beamW/2,_beamH); ctx.lineTo(-_beamW/2,_beamH);
    ctx.closePath(); ctx.fill();
    for(let k=0;k<3;k++){
      const _bt=((Date.now()/420)+k/3)%1;
      const _by=8*_S+_bt*(_beamH-8*_S), _bw=9*_BS+(_beamW/2-9*_BS)*_bt;
      ctx.globalAlpha=0.55*(1-_bt);
      ctx.fillStyle='#eaffd6';
      ctx.beginPath(); ctx.ellipse(0,_by,_bw,3*_S,0,0,Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  // thân đĩa — gradient kim loại bạc/xám
  const _dg=ctx.createLinearGradient(0,-6*_S,0,10*_S);
  _dg.addColorStop(0,'#eceff1'); _dg.addColorStop(0.5,'#90a4ae'); _dg.addColorStop(1,'#546e7a');
  ctx.fillStyle=_dg; ctx.strokeStyle='#263238'; ctx.lineWidth=1.6;
  ctx.beginPath(); ctx.ellipse(0,4*_S,38*_S,11*_S,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
  // gờ giữa đĩa (đường viền nổi khối)
  ctx.strokeStyle='rgba(38,50,56,0.4)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.ellipse(0,4*_S,26*_S,7.5*_S,0,0,Math.PI*2); ctx.stroke();
  // vòm kính xanh lá (kiểu alien) phía trên
  const _domeG=ctx.createRadialGradient(-6*_S,-10*_S,2*_S,0,-6*_S,18*_S);
  _domeG.addColorStop(0,'rgba(210,255,225,0.95)'); _domeG.addColorStop(1,'rgba(76,175,80,0.6)');
  ctx.fillStyle=_domeG; ctx.strokeStyle='#2e7d32'; ctx.lineWidth=1.4;
  ctx.beginPath(); ctx.ellipse(0,-3*_S,18*_S,13*_S,0,Math.PI,Math.PI*2); ctx.fill(); ctx.stroke();
  // đèn quanh rìa đĩa, nhấp nháy luân phiên
  for(let k=0;k<7;k++){
    const _la=(k/7)*Math.PI*2 + Date.now()/300;
    const _lx=Math.cos(_la)*29*_S, _ly=4*_S+Math.sin(_la)*7.5*_S;
    ctx.fillStyle = Math.sin(Date.now()/150+k*1.3)>0 ? '#ffee58' : '#78909c';
    ctx.beginPath(); ctx.arc(_lx,_ly,2*_S,0,Math.PI*2); ctx.fill();
  }
  ctx.restore();
}
// 🎬 CAM-MODE dựng theo đúng cách video tham chiếu làm (đã đo 4 khung liên tiếp: tiêu đề + viền sàn + @handle
// dịch CÙNG hướng, CÙNG nhịp ⇒ tất cả nằm trong MỘT canvas lớn, camera pan qua canvas đó).
// Vì vậy canvas phải CAO HƠN sàn: sàn nằm giữa, chừa chỗ phía trên cho tiêu đề và phía dưới cho tên kênh.
// Toạ độ world giữ nguyên gốc (0,0)=góc trên-trái SÀN, nên toàn bộ code vẽ cũ không phải sửa gì.
let _viewW=0,_viewH=0,_worldOX=0,_worldOY=0;   // cỡ khung nhìn + offset đưa gốc world về đúng góc sàn
const CAM_VIEW_RATIO=16/9;                      // khung dọc 9:16 như video
// forceCam=true → dựng khung dọc của cam-mode NGAY CẢ KHI chưa có đủ 2 fighter (dùng cho màn chờ "PRESS TO START"
// của Solo: lúc đó fighters=[] nên _camActive() trả false, nhưng vẫn phải là khung/sàn mới thì mới khỏi lộ sàn cũ).
function _setArenaSize(w,h,ss,forceCam){
  _ARENA_SS = ss;
  try{ _arenaSync(); }catch(_e){}   // 🟣 1vs1 luôn sàn tím (lúc nạp file chưa có biến thì bỏ qua)
  // ⚠️ hàm này còn được gọi ở ĐẦU FILE (lúc khởi tạo) — khi đó rtBattleCtx/fighters... khai báo bằng let ở dưới
  // vẫn đang trong vùng chết tạm thời, gọi _camActive() sẽ ném lỗi. Bọc try/catch, lỗi thì coi như chưa bật cam.
  let _camWants=!!forceCam;
  if(!_camWants){ try { _camWants = _camActive(); } catch(_e) { _camWants=false; } }
  if(_camWants){
    // 📐 LỀ 2 BÊN CỦA KHUNG 9:16. Đây MỚI là thứ quyết định sàn to hay bé trong video — không phải CSS
    // max-height/max-width (canvas cam-mode luôn tự khít khung dọc). Hệ số 1.12 = sàn chỉ rộng 1/1.12 =
    // 89.3% bề ngang khung, thụt vào 2 bên mỗi bên ~5.4%. Solo 1vs1 để 1.0 → cạnh trái/phải của sàn CHẠM
    // KỊCH mép khung 9:16, đúng như mấy kênh cùng thể loại. LOS/2vs2/Commenter giữ 1.12 như cũ.
    let _camMargin=1.12;
    // ⚠️ KHÔNG để đúng 1.0: viền xám bao sàn (3 vòng, xem _buildArenaEdge) vẽ NGOÀI mép sàn tới 13u
    // (u=W/480) → lề 0 là viền 2 bên bị khuất mất. Chừa đúng 13u + 2u thở mỗi bên = 30u tổng → 1+30/480.
    const _SOLO_CAM_MARGIN = 1 + 30/480;   // = 1.0625 → viền trái/phải vừa khít mép khung 9:16
    try{ if(!(ffa3Ctx||duoCtx||fanCtx)) _camMargin=_SOLO_CAM_MARGIN; }catch(_e){ _camMargin=_SOLO_CAM_MARGIN; }
    try{ if(duoCtx||ffa3Ctx) _camMargin=1.12/1.05; }catch(_e){}   // 👥 2vs2 + 🏆 LOS: sàn chiếm rộng hơn 5% trong khung (≈1.067, vẫn ≥ lề tối thiểu 1.0625 nên viền không bị khuất)
    _viewW = w*_camMargin;
    _viewH = _viewW*CAM_VIEW_RATIO;
    canvas.width  = _viewW*ss;
    canvas.height = _viewH*ss;
    _worldOX = (_viewW-w)/2;
    _worldOY = (_viewH-h)/2;
  } else {
    _viewW=w; _viewH=h; _worldOX=0; _worldOY=0;
    canvas.width  = w*ss;
    canvas.height = h*ss;
  }
  // 🖥️ CỠ HIỂN THỊ: chỉ Solo 1vs1 mới kéo sàn lên 63vh cho bằng mấy kênh cùng thể loại. LOS/2vs2/Commenter
  // giữ nguyên 53vh (CSS) — ở mấy chế độ đó sàn 63vh chạm sát đáy màn, đội cả chữ dưới sàn ra ngoài khung.
  // (bọc try/catch vì hàm này còn chạy lúc khởi tạo file, mấy biến ctx chế độ khi đó chưa khai báo xong)
  // ⚠️ 1vs1 chạy ở CAM-MODE: khung nhìn là khổ DỌC 9:16 (_viewH = _viewW × CAM_VIEW_RATIO) trong khi mặt sàn
  // chỉ chiếm ~48% chiều cao khung đó, phần còn lại là khoảng trống cho camera. Nên nếu chặn canvas theo CHIỀU
  // CAO thì gần nửa mức chặn đổ vào chỗ trống, sàn hiện ra bé tẹo (đo: 63vh → sàn chỉ bằng 30% chiều cao màn,
  // trong khi 2vs2/LOS chiếm ~80% bề ngang). Để 95vh thì CHIỀU RỘNG thành cái chặn (max-width:100%), sàn nở tối
  // đa — đo được 85.6% bề ngang màn, ngang ngửa mấy mode kia.
  // ⚠️ ĐỪNG chỉnh CSS ở đây để mong sàn 1vs1 to ra — đã thử và VÔ TÁC DỤNG. Lúc đánh thật, 1vs1 chạy
  // CAM-MODE: canvas là khung dọc 9:16 tự khít màn, sàn nằm GIỮA khung đó. Sàn to hay bé do LỀ khung
  // (_viewW = w × hệ số) quyết định, xem đoạn tính _viewW ở trên.
  try{ canvas.style.maxHeight = (ffa3Ctx||duoCtx||fanCtx) ? '' : '95vh'; }catch(_e){ }
  W = w; H = h;
  ctx.scale(_ARENA_SS, _ARENA_SS); // đổi canvas.width/height tự reset transform → phải scale lại mỗi lần
  ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality='high'; // cũng bị reset theo transform, set lại luôn cho chắc
  _bgCache=null; _wmCache=null; // 2 cache nền/watermark đã bake sẵn theo độ phân giải CŨ → phải xoá để tự build lại đúng size mới
  _elTrailCache=null;              // vệt vẽ của Evil Larry bake theo pixel THẬT của canvas cũ → đổi cỡ sàn là phải bỏ
  _edgeCache=null; _uiCache=null;  // cạnh sàn + chữ bake theo cỡ + độ phân giải CŨ → phải xây lại
  _skyCache=null; _floorCache=null;   // nền trời + sân đá cũng bake theo cỡ cũ
  _drlTrailCache=null; _drlBubbles=[]; // đổi kích thước sàn thì cache vệt dãi (bake theo pixel THẬT của canvas CŨ) cũng phải bỏ, xây lại từ đầu
}
_setArenaSize(ARENA_NORMAL.w, ARENA_NORMAL.h, ARENA_NORMAL.ss);
function _clearArena(){
  ctx.clearRect(0,0,W,H);
}
ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality='high'; // thu nhỏ ảnh nhân vật SẠCH hơn ở mọi mức SS
// Emoji → render ra sprite offscreen 1 lần ở ĐỘ PHÂN GIẢI CAO, rồi drawImage thu nhỏ (nét như sticker, không mờ như fillText dưới scale)
const _emojiCache={};
// 💃 mũi tên vũ đạo Damdam Didi Cat — sprite mũi tên DÀY, BÓNG kiểu DDR/dance game thật (theo đúng ảnh mẫu user
// gửi): thân gradient sáng-tối (bóng gloss) + viền ngoài glow xanh cyan nhạt, KHÔNG còn kiểu pixel-art vuông
// cạnh nữa. Trỏ mặc định sang PHẢI, rotate ở nơi gọi theo _dddDirAng. idx (0-7) chọn màu thân theo hướng.
// Vẽ 1 lần rồi cache, không phải ảnh tải từ ngoài vào.
const _DDD_ARROW_SPR=[];
function _dddArrowSprite(idx){
  if(_DDD_ARROW_SPR[idx]) return _DDD_ARROW_SPR[idx];
  // [màu đậm(bóng dưới), màu sáng(bóng trên)] — pha giống ảnh mẫu: xám bạc / xanh dương / xanh lá / hồng / cam
  const _dddPal=[
    ['#c9880a','#ffe9a6'], // phải — cam vàng
    ['#0891a8','#a0f0ff'], // chéo dưới-phải — cyan
    ['#1e5fbf','#bfe0ff'], // xuống — xanh dương
    ['#7b1fa2','#e6c6ff'], // chéo dưới-trái — tím
    ['#c2185b','#ffc6de'], // trái — hồng đỏ
    ['#7b1fa2','#e6c6ff'], // chéo trên-trái — tím
    ['#2e7d32','#c8f5c8'], // lên — xanh lá
    ['#0891a8','#a0f0ff'], // chéo trên-phải — cyan
  ];
  const [dark, light] = _dddPal[idx%_dddPal.length];
  const S=64, cx=S/2, cy=S/2;
  const c=document.createElement('canvas'); c.width=S; c.height=S;
  const g=c.getContext('2d');
  function arrowPath(scale){
    const R=26*scale;
    g.beginPath();
    g.moveTo(cx+R, cy);                          // mũi nhọn
    g.lineTo(cx+R*0.05, cy-R*0.62);               // vai trên đầu mũi tên
    g.lineTo(cx+R*0.05, cy-R*0.30);
    g.arcTo(cx-R*0.85, cy-R*0.30, cx-R*0.85, cy, R*0.16*scale+2); // bo tròn góc thân trên-trái
    g.arcTo(cx-R*0.85, cy+R*0.30, cx+R*0.05, cy+R*0.30, R*0.16*scale+2); // bo tròn góc thân dưới-trái
    g.lineTo(cx+R*0.05, cy+R*0.30);
    g.lineTo(cx+R*0.05, cy+R*0.62);
    g.closePath();
  }
  // viền glow ngoài (xanh cyan nhạt, mờ dần ra ngoài) — đúng kiểu "quầng sáng" quanh mũi tên trong ảnh mẫu
  g.save();
  arrowPath(1);
  g.shadowColor='#8fe9ff'; g.shadowBlur=9;
  g.fillStyle='rgba(143,233,255,0.55)';
  g.fill();
  g.restore();
  // viền trắng-xanh mỏng sát thân (đường glow rõ nét)
  arrowPath(1);
  g.lineWidth=3; g.strokeStyle='#d6faff'; g.stroke();
  // thân chính: gradient bóng gloss sáng ở trên → đậm ở dưới
  arrowPath(0.92);
  const grad=g.createLinearGradient(0, cy-16, 0, cy+16);
  grad.addColorStop(0, light);
  grad.addColorStop(0.5, dark);
  grad.addColorStop(1, dark);
  g.fillStyle=grad;
  g.fill();
  g.lineWidth=1.4; g.strokeStyle='rgba(0,0,0,0.35)'; g.stroke();
  // dải highlight bóng loáng chạy dọc nửa trên thân (hiệu ứng "gloss" giống ảnh mẫu)
  g.save();
  arrowPath(0.92);
  g.clip();
  g.fillStyle='rgba(255,255,255,0.55)';
  g.beginPath();
  g.ellipse(cx-4, cy-9, 22, 6, 0, 0, Math.PI*2);
  g.fill();
  g.restore();
  _DDD_ARROW_SPR[idx]=c;
  return c;
}
// 🎵 nốt nhạc đơn vẽ bằng vector (không dùng emoji 🎵/🎶 vì emoji màu cố định sẵn, không tô lại màu theo ý
// được) — đầu nốt hình oval nghiêng + thân que + cờ nhỏ, tô ĐÚNG màu truyền vào. Dùng cho _spawnMusicNoteFx().
function _drawMusicNote(ctx, size, color){
  ctx.save();
  ctx.fillStyle=color; ctx.strokeStyle=color;
  ctx.save();
  ctx.rotate(-0.35);
  ctx.beginPath();
  ctx.ellipse(0, size*0.35, size*0.32, size*0.22, 0, 0, Math.PI*2);
  ctx.fill();
  ctx.restore();
  ctx.lineWidth=Math.max(1.2, size*0.12);
  ctx.beginPath();
  ctx.moveTo(size*0.30, size*0.30);
  ctx.lineTo(size*0.30, -size*0.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(size*0.30, -size*0.55);
  ctx.quadraticCurveTo(size*0.72, -size*0.4, size*0.5, -size*0.08);
  ctx.quadraticCurveTo(size*0.36, -size*0.28, size*0.30, -size*0.28);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
// 🎵 spawn 1 đợt hit vfx âm nhạc tại (x,y): vài CHẤM MÀU nhỏ + vài THANH NGẮN + vài nốt nhạc — dàn ĐỀU quanh
// tâm (góc chia đều + rung nhẹ ngẫu nhiên, không random góc hoàn toàn như trước) để BAO QUANH mục tiêu thay
// vì tụ hết về 1 phía; ít món hơn hẳn bản trước (dày quá) và thanh rút ngắn hẳn lại. KHÔNG có ngôi sao/gai
// chớp sáng giữa tâm — dùng chung cho mọi char tấn công bằng âm nhạc (xem musicNoteFx).
// ⚠️ size = size của MEME VỪA BỊ TRÚNG (truyền vào từ nơi gọi) — mọi khoảng cách đều tính THEO size để luôn
// nằm quanh RÌA THÂN (không tụ vào trong, không cần biết size cụ thể bao nhiêu).
const MUSIC_FX_COLORS=['#ec4899','#3b82f6','#f4c542'];
