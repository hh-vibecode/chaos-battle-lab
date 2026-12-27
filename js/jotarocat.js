// ⭐ ===== JOTARO CAT — STAR PLATINUM (anh 14/12) — khối JT_* / _jt* =====
// Meme: mèo trắng đứng 2 chân đội mũ Jotaro + Stand mèo tím tóc đen băng đô vàng đứng sau lưng (ảnh anh gửi 14/12, vẽ lại trung thành bằng GPT).
// Bộ chiêu (anh mô tả 14/12):
//   • ORA: địch lại gần → Stand đánh cận chiến: tay Star Platinum (nét anime JoJo) phóng ra đấm 3 cú + tiếng "ORA!" + tiếng đấm JoJo.
//     Stand lúc lơ lửng GIỮ NGUYÊN là Stand mèo (không đổi mặt); chỉ lúc đấm mới mọc TAY hiệu ứng Star Platinum (anh 14/12).
//     (anh 14/12 tối) Stand chỉ có NỬA NGƯỜI, thân dưới tan dần: 2 dáng — ưỡn ngực gồng tay sau lưng Jotaro · lao tới lúc đấm.
//   • THE WORLD (lần đầu 2.5s, rồi cứ 5.5s một lần — anh 25/12, trước là 6s): dừng thời gian chuẩn anime (quả cầu lan ra, trong cầu ĐẢO MÀU → cầu co về → thế giới đứng yên xám tím,
//     chỉ Jotaro + Stand còn màu) → LƯỚT KIỂU NAOYA (nhảy cóc từng khung 24 hình/giây, mỗi bước để lại 1 ẢO ẢNH, KHÔNG khung / ô vuông — như bản Sans anh duyệt 20/11)
//     ra sau lưng địch → Stand đấm mạnh, mặt địch LÚN vào theo nắm đấm (giữ nguyên vết lún tới lúc thời gian chạy lại) → thời gian chạy lại → địch bay.
//   • Lần THE WORLD thứ 3 (rồi 6, 9…): dừng thời gian → "Yare yare daze" trong thế giới đứng yên → nhạc Jotaro's Theme vào đúng lúc lướt
//     → ORA ORA liên thanh 1 ô nhịp (đấm theo nốt móc kép 140 BPM) → cú ORA cuối đúng phách mạnh → tổng 300 → thời gian chạy lại.
//     Địch hết máu → bị đấm văng xuyên viền sân bay ra ngoài, MÁY LÙI RỘNG cho thấy cả sân + chỗ vỡ + con đang bay.
// Máu tụt NGAY lúc trúng (luật nhịp dồn dập); trong lúc dừng thời gian địch giữ 1 máu, chết thật lúc thời gian chạy lại (bay ra ngoài sân).
// Đồng hồ = tick (khớp máy quay / sim.js). Nạp TRƯỚC game.js → mọi thứ của game chỉ gọi BÊN TRONG hàm.
// ⚠️ S.t đếm 60 / giây THẬT (theo tick), còn các đếm khác (tw, cd, jtFx) theo bước logic 72 / giây (GAME_SPEED × TIME_SCALE = 1.2).
const JT = { FIRST: 40, CALL: 47,   // hô "Star Platinum: The World!" (giọng Jotaro, KHÔNG phải ZA WARUDO của DIO) — vế 'The World' ở 0.77s → quả cầu lan ra ngay sau đó · (anh 15/12 khuya 'jotaro nói nhanh quá, chỉnh speed về chuẩn') BỎ bản tăng tốc 1.41×, file + mốc về tốc độ gốc
  ORA_CD: 100, ORA_T: 66, ORA_ARMS: [6, 22, 40], ORA_DMG: [50, 50, 50], ORA_STAY: 9, ORA_KB: 4, ORA_FKB: 12, ORA_REACH: 3.2,   // (anh 14/12 'nhanh quá, cú chốt phải có độ trễ') 2 cú dẫn → cú 3 CHỐT: tay ghim trên người địch 9 bước rồi địch mới bật ra · hồi 1.2s · Stand với xa ~3.2 tầm cận chiến
  TW_CD: 232, TW_FIRST: 141, TW_DMG: 200, TW_KB: 34, ULT_HP: 200,   // (anh 14/12 tối) mọi The World 200 · chiêu cuối CHỈ khi địch dưới 200 máu                                  // (anh 25/12) lần ĐẦU ở 2.5s từ lúc vào trận · rồi cứ 5.5s một lần TÍNH CẢ lúc dùng chiêu (2.3s dùng + 3.2s hồi, 72 bước / giây) · cú đấm 200
  // The World thường (tick, tính từ chữ 'The World' trong câu hô ~0.78s) — (anh 14/12 tối) HIỆU ỨNG ĐÓNG BĂNG CHẠY CÙNG TIẾNG: cầu lan 0–50 (hết giọng) · co về 50–148 (tiếng đóng băng tới hết file)
  //   → HẾT tiếng mới TELE (biến mất → hiện ngay, tiếng tele_anime, anh 14/12 tối: bỏ lướt ảo ảnh cũ) ra TRƯỚC MẶT địch 150 · Stand bung · ĐẤM MẠNH 160 → thời gian chạy lại NGAY, địch bị đẩy văng
  T_OUT: 30, T_IN: 64, T_D0: 80, T_D1: 80, T_HIT: 88, T_RS: 88, T_END: 89,   // (anh 18/12 'lâu quá') giọng hết ~46 · cầu lan 0–30, co về 30–64 (xong trước) · tiếng đóng băng CẮT còn 0.5s sau giọng (file 2.05s, tắt dần) · tele 80 · ĐẤM 88 = 0.7s sau khi nói xong
  // chiêu cuối (anh 14/12 tối: KHÔNG hô nữa — chạm mũ thì 'Yare yare daze', rồi ORA ORA liên tục 2–3s tới hết nhịp, cú ORA cuối TO, tay to hơn thường, đấm văng):
  //   🎬 CUTSCENE 20–116 (cắt 1 nghiêng người CHẠM MŨ 20 → yare 26 · cắt 2 cận mặt 70 · Stand trồi lên 86 giữ 0.5s) · nhạc 60 (file đã cắt đầu)
  //   nhạc đo lại 14/12: 139.7 BPM, nhấn mạnh ở +44 (= âm bản 105), +173, +354 (phách đầu ô nhịp) tính từ lúc nhạc phát
  //   → TELE sau lưng địch 212 · ORA liên thanh 233–398 (2.75s, từ nhấn +173; 13 cú dame theo nốt móc đơn) · 398–414 Stand rút tay gồng, im tiếng · cú cuối 414 (+354) · đứng hình 0.65s · chạy lại 476
  U_YARE: 26, U_MUS: 60, U_C0: 20, U_C1: 70, U_STAR: 77, U_RISE: 86, U_D0: 116, U_D1: 123, U_R0: 144, U_STEP: 3600 / 139.7 / 4, U_N: 13, U_RE: 309, U_FIN: 325, U_RS: 364, U_END: 387,
  // (anh 18/12) yare xong → Stand hiện 1 LẦN trong 1 khung 86–116 (0.5s), BỎ cắt 3 + khung âm bản nhấp nháy · nhạc jt_theme đã cắt bỏ 1.48s đầu → nhấn +173 / +354 cũ giờ ở +84 / +265 = ORA 144 / cú cuối 325
  U_DMG: 10, U_FIN_DMG: 70, U_KB: 70, FLY_SPD: 28, FLY_OUT: 0.2, FLY_T: 50, FLY_SPIN: 0.17, HOPS: 15,   // chiêu cuối tổng 13×10 + 70 = 200 · bay ra ngoài (anh 18/12): VỤT NHANH ×2 tốc cũ, lộn vòng, vẫn khống chế cứng (không chiêu, ảnh động đứng 1 khung), PHÁ VỠ viền rồi bay tiếp không khựng, qua mép sân 0.2 bề ngang là xong
  BJ_OUT: 26, BJ_IN: 46, BJ_L0: 28, BJ_L1: 46, BJ_MAT: 50, BJ_PHA: 62, BJ_END: 80,   // ⚔️ (anh 25/12 'phải phủ effect The World, xong lướt tới rồi mới chạy cảnh pose') vào ĐỌ TAY: cầu phủ kín sân, thời gian dừng → LƯỚT tới trước mặt Boxing (tick 28–46) → 👁️ (anh 25/12 'jojo lướt tới ở cuối mà vẫn thấy mắt Boxing loé đỏ, kiểu nó thoát khỏi đóng băng') mắt Boxing LOÉ ĐỎ giữa thế giới xám (50), màu tràn ra lại từ người nó (62) → cảnh đọ tay
  CAM_Z: 0.6, CAM_AFTER: 30 };   // máy lùi lúc địch bay ra ngoài · giữ thêm 0.5s sau khi vỡ
const JT_IMG = {};
for (const [k, s] of [['stand', 'JT_STAND'], ['atk', 'JT_STAND_ATK'], ['arm', 'JT_ARM'], ['cs', 'JT_CINE_SIDE'], ['cf', 'JT_CINE_FRONT'], ['cg', 'JT_CINE_STAND']]) { const im = new Image(); im._noMask = true; im.src = 'assets/img/jotarocat/' + s + '.webp'; JT_IMG[k] = im; }
let jtFx = [];      // ảo ảnh lướt · tay Star Platinum · vết lún · tia va chạm · bóng bay
let jtStop = null;  // thời gian đang dừng: { f, t, ult, e, dest, x0, y0 }

const _jtU = () => W / 480;
const _jtOk = im => !!(im && im.complete && im.naturalWidth);
const _jtKY = (e, y) => Math.max(y, e.y - e.size * 0.8);   // chữ ORA không lên tới thanh máu trên đầu (anh: VFX không che thanh máu)
const _jtEO = k => { k = Math.max(0, Math.min(1, k)); return 1 - (1 - k) * (1 - k); };
function _jtS(f) { return f._jt || (f._jt = { cd: JT.FIRST, tw: JT.TW_FIRST, n: 0, ora: null, sx: null, sy: null, atk: 0 }); }
function _jtFoeOk(o, f) { return o && o.team !== f.team && !o.dead && o.hp > 0 && !o._jtFly && !(typeof _sdGone === 'function' && _sdGone(o)); }
function _jtFoes(f) { return [...fighters.filter(o => _jtFoeOk(o, f)), ...(typeof _summonFoes === 'function' ? _summonFoes(f.team) : [])]; }
function _jtTarget(f, onlyFighters) { let e = null, bd = 1e9; for (const o of _jtFoes(f)) { const isF = fighters.includes(o); if (onlyFighters && !isF) continue; const d = Math.hypot(o.x - f.x, o.y - f.y) + (isF ? 0 : 400); if (d < bd) { bd = d; e = o; } } return e; }
function _jtReach(f, o) { return Math.hypot(o.x - f.x, o.y - f.y) - f.size - (o.size || 20); }
function _jtFace(f, e) { return e ? (e.x >= f.x ? 1 : -1) : (f._lastFacingLeft ? -1 : 1); }
// gây dame; cap = trong lúc dừng thời gian: không cho chết ngay, giữ 1 máu → chết lúc thời gian chạy lại (bị đấm bay ra ngoài sân)
function _jtHit(f, o, dmg, cap) {
  if (!fighters.includes(o)) { if (typeof _summonTakeDamage === 'function') _summonTakeDamage(o, dmg, f); return; }
  const S = jtStop, sum = cap && S && S.ult, n0 = floatTexts.length;
  if (sum) S.sum = (S.sum || 0) + dmg;
  if (cap && !o._jtKill && dmg >= o.hp) { o._jtKill = true; dmg = Math.max(0, Math.ceil(o.hp) - 1); } else if (cap && o._jtKill) dmg = 0;
  if (dmg > 0) o.takeDamage(dmg, f);
  if (sum) { for (let i = floatTexts.length - 1; i >= n0; i--) if (floatTexts[i].isDmg && floatTexts[i].follow === o) floatTexts.splice(i, 1);   // 🔢 liên thanh: 1 số cộng dồn lên 300, không chồng 16 số lên nhau
    let T = S.ft; if (!T || !floatTexts.includes(T)) { T = S.ft = _ftFollow({ x: o.x, y: o.y, text: '', color: '#ffd23f', life: 60, isDmg: true, huge: true }, o); T.fox = 0; floatTexts.push(T); }
    T.text = '' + S.sum; T.life = 60; T._ml = 64; } }
function _jtBox(f) { const u = _jtU(), m = f.size * 1.15 + 4 * u; return { x0: m, x1: W - m, y0: m, y1: H - m }; }

// ───────── TICK từng con (trong _updateCore). Trả true = đang tự lo vị trí (The World) → game bỏ qua đi lại / đánh thường
function _jtTick(f) { const B = _jtS(f);
  if (f.dead) { if (jtStop && jtStop.f === f) _jtResume(); return false; }
  if (jtStop && jtStop.f === f) { f.vx = 0; f.vy = 0; return true; }
  if ((f._introLock || 0) > 0) return false;
  if (B.cd > 0) B.cd--; if (B.tw > 0) B.tw--;
  const cc = (typeof _hardCC === 'function' && _hardCC(f)) || (f.stun || 0) > 0 || (typeof battleFreezeTimer !== 'undefined' && battleFreezeTimer > 0);
  if (cc) { B.ora = null; return false; }
  if (B.ora) { _jtOraStep(f, B); f.vx *= 0.5; f.vy *= 0.5; }
  const ko = typeof koWinner !== 'undefined' && koWinner;
  if (B.tw <= 0 && !B.ora && !jtStop && !ko) { const e = _jtTarget(f, true); if (e) { _jtStart(f, B, e); return true; } }
  if (!B.ora && B.cd <= 0) { const e = _jtTarget(f); if (e && _jtReach(f, e) < MELEE_REACH * JT.ORA_REACH) { B.ora = { t: 0, e }; B.cd = JT.ORA_CD; playSample('jt_ora', 0.85); } }
  return false; }

// 👊 ORA thường: 3 tay Star Platinum phóng ra từ Stand
function _jtOraStep(f, B) { const O = B.ora; O.t++; const e = O.e;
  if (!e || e.dead || (fighters.includes(e) && e.hp <= 0) || _jtReach(f, e) > MELEE_REACH * JT.ORA_REACH * 1.5) { B.ora = null; return; }   // địch bị hất ra xa giữa combo → thôi, không vươn tay dài qua cả sân
  f._lastFacingLeft = e.x < f.x;
  const i = JT.ORA_ARMS.indexOf(O.t);
  if (i >= 0) { const u = _jtU(), j = (O.t * 7 + i * 13) % 17 / 17;
    jtFx.push({ k: 'arm', f, e, dx: (j - 0.5) * e.size * 0.5, dy: (((O.t * 3 + i * 5) % 11) / 11 - 0.55) * e.size * 0.6, ro: (j - 0.5) * 0.5, t: 0, hitAt: 4, ...(i === 2 ? { stay: JT.ORA_STAY, T: 4 + JT.ORA_STAY + 7, fin: true, dx: 0, dy: -e.size * 0.15, ro: 0 } : { stay: 2, T: 12 }), dmg: JT.ORA_DMG[i], small: true }); }
  if (O.t >= JT.ORA_T) B.ora = null; }

// ⏱️ THE WORLD bắt đầu
function _jtStart(f, B, e) { if (typeof bjDuel !== 'undefined' && bjDuel) return;
  B.n++; B.tw = JT.TW_CD; B.ora = null;
  const bj = typeof _bjDu === 'function' && _bjDu(e, f);   // ⚔️ (anh 25/12) kèo với Boxing Cat: Jotaro HÔ "Star Platinum: The World!" xong mới vào ĐỌ TAY
  const ult = !bj && fighters.includes(e) && e.hp < JT.ULT_HP;   // (anh 14/12 tối) chiêu cuối CHỈ khi địch dưới 200 máu (tổng 200 → chắc chắn hạ gục)
  jtStop = { f, t: ult ? 0 : -JT.CALL, ult, e, x0: f.x, y0: f.y, dest: null, hop: 0, bj };   // t < 0: đang hô, thời gian chưa dừng · chiêu cuối KHÔNG hô (anh 14/12 tối) → dừng ngay
  f.vx = 0; f.vy = 0; f._lastFacingLeft = e.x < f.x;
  if (!ult) jtStop.snd = playSample('jt_spcall', 1.0);   // câu hô + tiếng đóng băng (hết file = lúc tele)
}
function _jtFreezeAll(S) { for (const o of fighters) { if (o === S.f || o.dead || _bmChan(o)) continue; if (!o._jtStopT) { o._jtPin = { x: o.x, y: o.y }; } o._jtStopT = 9999; o.stun = Math.max(o.stun || 0, 2); } }
// đạn đang bay cũng đứng giữa không trung (giữ hướng, không hết hạn), thời gian chạy lại thì bay tiếp
function _jtFreezeShots() { for (const p of projectiles) { if (!p._jtV) p._jtV = { x: p.x, y: p.y, vx: p.vx || 0, vy: p.vy || 0 }; const V = p._jtV; p.x = V.x; p.y = V.y; p.vx = V.vx * 1e-4; p.vy = V.vy * 1e-4; if (p.life > 0) p.life++; } }
function _jtFreeShots() { for (const p of projectiles) if (p._jtV) { p.vx = p._jtV.vx; p.vy = p._jtV.vy; p._jtV = null; } }
// (anh 14/12 tối) lướt tới SAU LƯNG hoặc TRƯỚC MẶT địch — ưu tiên sau lưng (phía địch quay lưng lại) nếu còn chỗ, sát viền thì đứng trước mặt
function _jtDest(S) { const f = S.f, e = S.e, b = _jtBox(f); const gap = e.size + f.size * 0.6 + _jtDh(f) * 0.6;
  const back = e._lastFacingLeft != null ? (e._lastFacingLeft ? 1 : -1) : (e.x >= f.x ? 1 : -1);   // địch nhìn trái → lưng ở bên phải
  let side = S.ult ? back : (f.x >= e.x ? 1 : -1), dx = e.x + side * gap;   // The World thường: tele ra TRƯỚC MẶT (phía Jotaro) · chiêu cuối: sau lưng
  if (dx < b.x0 || dx > b.x1) { side = -side; dx = e.x + side * gap; }
  S.cross = Math.sign(dx - e.x) !== Math.sign(f.x - e.x);   // đích ở phía bên kia địch → lướt vòng qua thân; cùng phía → lướt thẳng tới trước mặt
  return { x: Math.max(b.x0, Math.min(b.x1, dx)), y: Math.max(b.y0, Math.min(b.y1, e.y + f.size * 0.05)) }; }
// ⚡ TELE (anh 14/12 tối: 'bỏ di hình cũ, xài tele + sound tele cho nhanh'): biến mất ở chỗ cũ (1 bóng mờ tắt nhanh) → hiện NGAY ở đích, tiếng tele_anime
function _jtTele(S, at) { const f = S.f; if (S.t !== at) return;
  const x0 = f.x, y0 = f.y; S.dest = _jtDest(S); S.pts = null; S.hop = JT.HOPS;
  jtFx.push({ k: 'frame', f, x: x0, y: y0, dx: S.dest.x - x0, dy: S.dest.y - y0, fl: !!f._lastFacingLeft, i: 6, t: 0, T: 8 });
  f.x = S.dest.x; f.y = S.dest.y; f._lastFacingLeft = S.e.x < f.x; if (f._jt) f._jt.sx = null;   // Stand hiện cùng chỗ mới, không trôi ngang sân
  playSample('tele_anime', 0.85); }

// ⚔️ LƯỚT trong thời gian dừng (chỉ lúc vào đọ tay với Boxing Cat): trượt thật trên sân, để lại bóng mờ
function _jtLuot(S, t) { const f = S.f; if (!S.dest) { S.dest = _jtDest(S); S.l0 = { x: f.x, y: f.y }; f._lastFacingLeft = S.e.x < f.x; playSample('se_whoosh_fast', 0.8, 0.45); }
  const k = (t - JT.BJ_L0) / (JT.BJ_L1 - JT.BJ_L0), q = k * k * (3 - 2 * k), x0 = f.x, y0 = f.y; f.x = S.l0.x + (S.dest.x - S.l0.x) * q; f.y = S.l0.y + (S.dest.y - S.l0.y) * q;
  if (t % 2 === 0) jtFx.push({ k: 'frame', f, x: x0, y: y0, dx: f.x - x0, dy: f.y - y0, fl: !!f._lastFacingLeft, i: 6, t: 0, T: 12 });
  if (t === JT.BJ_L1) f._lastFacingLeft = S.e.x < f.x; }

// ───────── THẾ GIỚI (mỗi tick sau _bounceFighters)
function _jtWorldTick() {
  const S = jtStop;
  if (S && S.t >= 0 && (!S.e || S.e.dead) && !S.e?._jtKill) { const n = _jtTarget(S.f, true); if (n) S.e = n; else _jtResume(); }   // địch đổi / chết giữa chừng
  if (jtStop) { const S = jtStop, nw = S.tk !== tick; if (nw) { S.tk = tick; S.t++; } const f = S.f, e = S.e, t = S.t, u = _jtU();
    if (S.bj && t === 0 && nw && !_bjDu(e, f)) S.bj = false;   // hô xong mà hết đủ điều kiện → đánh The World như thường
    if (S.bj && t >= JT.BJ_END) { if (S.snd) { try { S.snd.pause(); _longSfx.delete(S.snd); } catch (e) {} } _jtResume(); _bjMo(e, f); return; }   // ⚔️ cầu The World phủ xong, đã lướt tới → ĐỌ TAY
    if (S.bj && nw && t >= JT.BJ_L0 && t <= JT.BJ_L1) _jtLuot(S, t);
    if (S.bj && nw && t === JT.BJ_MAT) { playSample('bx_tink', 0.9); playSample('cine_deep_impact', 0.7, 0.8); } if (S.bj && nw && t === JT.BJ_PHA) { playSample('se_glass', 0.45, 0.6); addShake(6, 10); }
    if (t === 0) addShake(6, 10);
    if (t === 3) _jtFreezeAll(S);
    if (t > 3 && !S.bj) { for (const o of fighters) if (o !== f) _bmChan(o); if (S.ult && t >= JT.U_R0 && t < JT.U_FIN && _bmXa(f, e)) { _jtResume(); return; } }   // 🥊 (anh 27/12) Boxing Cat miễn khống chế: vẫn cử động, mắt đỏ suốt lúc thời gian dừng · né khỏi tầm Stand → chiêu cuối hụt
    if (t > 3) for (const o of fighters) if (o._jtStopT && o._jtPin && !o._jtFly) { o.x = o._jtPin.x; o.y = o._jtPin.y; o.vx = 0; o.vy = 0; o.stun = Math.max(o.stun || 0, 2); }
    if (t >= 3) { _jtFreezeShots(); const P = S.pins || (S.pins = new Map()); for (const o of [...(typeof _summonFoes === 'function' ? _summonFoes(f.team) : []), ...(typeof uiaClones !== 'undefined' ? uiaClones : [])]) { if (!o || fighters.includes(o)) continue; const q = P.get(o); if (!q) P.set(o, { x: o.x, y: o.y }); else { o.x = q.x; o.y = q.y; if (o.vx) o.vx = 0; if (o.vy) o.vy = 0; } } }   // quân + phân thân cũng đứng yên tại chỗ
    if (!nw) { /* ⏱️ game chạy 1.2 bước / tick → chỉ đếm theo TICK (60 / giây thật) cho khớp nhạc + tiếng */ }
    else if (S.bj) { /* ⚔️ không tele, không đấm: lướt ở _jtLuot rồi vào đọ tay */ }
    else if (!S.ult) {
      _jtTele(S, JT.T_D0);
      if (t === JT.T_HIT - 3 && e && !e.dead && !_bmXa(f, e)) jtFx.push({ k: 'arm', f, e, dx: 0, dy: -e.size * 0.15, ro: 0, t: 0, T: JT.T_END - JT.T_HIT + 3, hitAt: 3, big: true, hold: true });
      if (t === JT.T_HIT && e && !e.dead && !_bmXa(f, e)) { { const sd = e.x >= f.x ? 1 : -1; jtFx.push({ k: 'kana', x: Math.max(W * 0.14, Math.min(W * 0.86, e.x + sd * e.size * 2.3)), y: _jtKY(e, e.y - e.size * 0.5), a: -0.14, t: 0, T: 34, s: 1.4, inv: false, w: 'オラァ!' }); } _jtHit(f, e, JT.TW_DMG, true); _jtKB(S, e, JT.TW_KB); playSample('jt_punch', 1.0); addShake(10, 12); }   // (anh 14/12 tối) đúng tiếng Jotaro punch, đấm xong thời gian chạy lại luôn
      if (t >= JT.T_END) _jtResume();
    } else {
      if (t === JT.U_YARE) playSample('jt_yare', 1.0);
      if (t === JT.U_MUS) playSample('jt_theme', 1.0);
      if (t === JT.U_C0) playSample('ep3_whoosh', 0.45, 0.5); if (t === JT.U_C1) playSample('se_whoosh_fast', 0.5, 0.3); if (t === JT.U_STAR) playSample('ep3_shine', 0.35, 0.6); if (t === JT.U_RISE) playSample('cine_deep_impact', 0.8, 1.0);
      _jtTele(S, JT.U_D1);
      if (t === JT.U_R0) playSample('jt_oraora', 1.0, 2.0);   // file 2.1s < 2.75s liên thanh → nối lần 2 tới lúc rút tay
      if (t === JT.U_R0 + 120) playSample('jt_oraora', 1.0, (JT.U_RE - JT.U_R0 - 120) / 60 + 0.02);
      if (t === JT.U_RE + 4) playSample('se_whoosh_fast', 0.4, 0.3);   // rút tay gồng trước cú chốt
      if (t >= JT.U_R0 && t < JT.U_RE - 3 && t % 2 === 1 && e && !e.dead) {   // tay liên thanh: 2 tick 1 tay (dame tính theo nốt móc kép bên dưới)
        const h = k => _skH(t * 3.7 + k * 9.1);
        jtFx.push({ k: 'arm', f, e, dx: (h(1) - 0.5) * e.size * 1.2, dy: (h(2) - 0.45) * e.size * 1.2, ro: (h(3) - 0.5) * 1.1, t: 0, T: 10, hitAt: 4, rush: true, sh: ((t - 1) / 2) % 2 ? -1 : 1, al: 0.5 + 0.5 * h(4) }); }   // (anh 15/12) ĐẤM 2 TAY: luân phiên vai gần / vai xa của Stand
      for (let k = 0; k < JT.U_N; k++) if (t === Math.floor(JT.U_R0 + 3 + k * JT.U_STEP * 2) && e && !e.dead) {   // 💥 13 cú trúng đúng nốt móc đơn
        if (k === 0) S.hp0 = e.hp;   // (anh 15/12) máu địch tụt ĐỀU qua 13 cú liên thanh về đúng 1 → cú ORA cuối mới hạ gục + hất văng ra ngoài
        _jtHit(f, e, Math.max(0, e.hp - (1 + Math.round((S.hp0 - 1) * (1 - (k + 1) / JT.U_N)))), true); playSample('jt_punch', 0.45, 0.3);
        const h = q => _skH(k * 5.3 + q * 2.9);
        jtFx.push({ k: 'dent', e, x: e.x + (h(1) - 0.5) * e.size * 0.9, y: e.y + (h(2) - 0.6) * e.size * 0.9, t: 0, T: 12, s: 0.75 });
        jtFx.push({ k: 'spark', x: e.x + (h(1) - 0.5) * e.size * 0.9, y: e.y + (h(2) - 0.6) * e.size * 0.9, a: h(3) * 6.28, t: 0, T: 7, s: 0.95 + 0.35 * h(4), blue: k % 2 === 1, sd: k * 17 });
        { const a = k * 2.4 + 0.7, r = e.size * (1.75 + 0.5 * h(5)); jtFx.push({ k: 'kana', x: Math.max(W * 0.07, Math.min(W * 0.93, e.x + (e.x >= f.x ? 1 : -1) * Math.abs(Math.cos(a)) * r * 1.1)), y: _jtKY(e, e.y + Math.sin(a) * r), a: (h(6) - 0.5) * 0.6, t: 0, T: 13, s: 0.85 + 0.35 * h(7), inv: k % 4 === 2, w: 'オラ' }); }   // chữ オラ bật quanh kiểu game đối kháng
        addShake(3, 4); }
      if (t === JT.U_FIN - 3 && e && !e.dead) jtFx.push({ k: 'arm', f, e, dx: 0, dy: -e.size * 0.15, ro: 0, t: 0, T: JT.U_END - JT.U_FIN + 3, hitAt: 3, big: true, huge: true, hold: true });   // tay TO hơn thường (anh 14/12 tối)
      if (t === JT.U_FIN && e && !e.dead) { for (let i = jtFx.length - 1; i >= 0; i--) if (jtFx[i].k === 'kana') jtFx.splice(i, 1); jtFx.push({ k: 'kana', x: e.x, y: Math.max(H * 0.1, e.y - e.size * 3.9), a: -0.14, t: 0, T: 30, s: 1.7, inv: false, w: 'ドゴォ' }); _jtHit(f, e, JT.U_FIN_DMG, true); _jtKB(S, e, JT.U_KB); playSample('jt_orafin', 1.0); playSample('jt_punch', 1.0); addShake(14, 16); }
      if (t === JT.U_RS) playSample('jt_resume', 0.95);
      if (t >= JT.U_END) _jtResume();
    } }
  // địch bị đấm bay ra ngoài sân (chết lúc thời gian chạy lại)
  for (const o of fighters) { const F = o._jtFly; if (!F) continue; F.t++; const u = _jtU();
    F.x += F.vx; F.y += F.vy; F.rot += F.sp; o.x = F.x; o.y = F.y; o.vx = 0; o.vy = 0; o.stun = Math.max(o.stun || 0, 2);
    jtFx.push({ k: 'ghost', o, x: F.x, y: F.y, r: F.rot, t: 0, T: 7 });   // (anh 18/12) văng NHANH NHƯ ĐẠN, PHÁ VỠ viền sân rồi bay tiếp luôn (không khựng, không giảm tốc): bóng mờ mỗi tick thành vệt
    const out = o.x < 0 ? 'l' : o.x > W ? 'r' : o.y < 0 ? 't' : o.y > H ? 'b' : null;
    if (out && !F.br) { F.br = true; const N = typeof GC_EDGE_N !== 'undefined' ? GC_EDGE_N : 10, hz = out === 't' || out === 'b', L = hz ? W : H, al = hz ? o.x : o.y, i0 = Math.max(0, Math.min(N - 1, Math.floor(al / (L / N))));
      if (typeof _gcEdgeBreak === 'function') for (const i of [i0 - 1, i0, i0 + 1]) if (i >= 0 && i < N) _gcEdgeBreak(out, i, F.src || o, i !== i0);
      addShake(14, 16); playSample('se_wall_break', 0.9, 0.6); }
    if (F.t > JT.FLY_T || o.x < -W * JT.FLY_OUT || o.x > W * (1 + JT.FLY_OUT) || o.y < -W * JT.FLY_OUT || o.y > H + W * JT.FLY_OUT) { o._jtFlyEnd = tick; o._jtFly = null; o._jtKill = false; if (!o.dead) { if (typeof _susEject === 'function') _susEject(o, F.src); else o.takeDamage(o.hp + 1, F.src); } } }
  for (const f of fighters) if (f.type === 'jotarocat' && !f.dead) _jtStandStep(f);
  for (let i = jtFx.length - 1; i >= 0; i--) { const p = jtFx[i];
    if (p.hold && jtStop && !p.rel) { p.t = Math.min(p.t + 1, p.k === 'frame' || p.k === 'dent' ? 3 : (p.hitAt || 0) + 1); _jtArmHit(p); continue; }   // thời gian đang dừng: khung phim / vết lún / tay cú cuối đứng im
    p.t++; if (p.k === 'arm') _jtArmHit(p);
    if (p.lock) { const e = p.e;   // 👊 cú chốt combo: nắm đấm ghim trên người địch vài bước (khựng) rồi địch mới bật ra
      if (!e || e.dead || jtStop || p.f.dead) p.lock = false;
      else if (p.t < p.hitAt + p.stay && !_bmOn(e)) { e.vx = 0; e.vy = 0; if (fighters.includes(e)) e.stun = Math.max(e.stun || 0, 2); }
      else { p.lock = false; _jtKBs(p.f, e, JT.ORA_FKB); } }
    if (p.t >= p.T) jtFx.splice(i, 1); } }
// tay chạm địch: cú thường gây dame + vết lún nhỏ; tay liên thanh chỉ để nhìn (dame theo nhịp nhạc); cú lớn: vết lún to giữ tới lúc chạy lại
function _jtArmHit(p) { if (p.k !== 'arm' || p.done || p.t < p.hitAt) return; p.done = true; const e = p.e; if (!e || e.dead) return;
  const hx = e.x + p.dx, hy = e.y + p.dy;
  if (p.small) { if (_jtReach(p.f, e) > MELEE_REACH * JT.ORA_REACH * 1.5) return; const F = p.fin; _jtHit(p.f, e, p.dmg, false); if (F) p.lock = true; else _jtKBs(p.f, e, JT.ORA_KB); playSample('jt_punch', F ? 0.85 : 0.5, F ? null : 0.35); if (F) addShake(5, 7);
    jtFx.push({ k: 'dent', e, x: hx, y: hy, t: 0, T: F ? JT.ORA_STAY + 6 : 10, s: F ? 0.95 : 0.6 });
    { const sd = e.x >= p.f.x ? 1 : -1, j = (tick % 3) - 1;   // (anh 14/12 tối) chữ ORA kiểu JoJo bật lên mỗi cú
      jtFx.push({ k: 'kana', x: Math.max(W * 0.1, Math.min(W * 0.9, e.x + sd * e.size * (F ? 2.0 : 1.6) + j * e.size * 0.3)), y: _jtKY(e, e.y - e.size * (F ? 0.6 : 0.3) + j * e.size * 0.35), a: (F ? -0.16 : 0.1 * j), t: 0, T: F ? 26 : 16, s: F ? 1.25 : 0.8, inv: !!(tick % 2), w: F ? 'オラァ!' : 'オラ' }); } jtFx.push({ k: 'spark', x: hx, y: hy, a: Math.atan2(hy - p.f.y, hx - p.f.x), t: 0, T: F ? 14 : 9, s: F ? 1.45 : 0.9, sd: tick }); }
  if (p.big) { jtFx.push({ k: 'dent', e, x: hx, y: hy, t: 0, T: 12, s: 1.25, hold: true }); jtFx.push({ k: 'spark', x: hx, y: hy, a: Math.atan2(hy - p.f.y, hx - p.f.x), t: 0, T: 16, s: 2.1, big: true, sd: 5 }); jtFx.push({ k: 'neg', t: 0, T: 5 }); } }
function _jtKBs(f, o, k) { const a = Math.atan2(o.y - f.y, o.x - f.x), u = _jtU(); o.vx = Math.cos(a) * k * u * 0.6; o.vy = Math.sin(a) * k * u * 0.6; if (fighters.includes(o)) o.stun = Math.max(o.stun || 0, 6); }
function _jtKB(S, o, k) { if (!fighters.includes(o)) return; const a = Math.atan2(o.y - S.f.y, o.x - S.f.x); o._jtKBv = { a, k }; }   // lực đấm dồn lại — thời gian chạy lại mới bay
// ▶️ thời gian chạy lại
function _jtResume() { const S = jtStop; if (!S) return; jtStop = null; if (!S.ult && S.t >= JT.T_HIT && typeof _bjHen === 'function') _bjHen(S.e, S.f);   // ⚔️ (anh 25/12 'trận ngắn lại') cú The World vừa đẩy Boxing xuống ngưỡng tử → đọ tay luôn
  _jtFreeShots(); const u = _jtU();
  for (const p of jtFx) if (p.hold) { p.rel = true; p.T = p.t + (p.k === 'frame' ? 10 : p.k === 'dent' ? 7 : 5); }
  if (!S.bj && S.t >= 0 && S.t < (S.ult ? JT.U_END : JT.T_END) - 8) jtFx.push({ k: 'flash', t: 0, T: 8, f: S.f });   // chỉ khi bị ngắt giữa chừng (bình thường màu đã về dần trong 8 tick cuối)
  for (const o of fighters) { if (!o._jtStopT && !(_bmOn(o) && (o._jtKill || o._jtKBv))) continue; o._jtStopT = 0; o._jtPin = null;
    const K = o._jtKBv; o._jtKBv = null;
    if (o._jtKill && !o.dead) { const a = K ? K.a : Math.atan2(o.y - S.f.y, o.x - S.f.x), sp = JT.FLY_SPD * u;   // 💀 hết máu: đấm văng xuyên viền sân bay ra ngoài
      o._jtFly = { x: o.x, y: o.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, br: false, rot: 0, sp: JT.FLY_SPIN * (Math.cos(a) < 0 ? -1 : 1), src: S.f }; playSample('se_whoosh_fast', 0.8, 0.5); continue; }
    if (K) { o.vx = Math.cos(K.a) * K.k * u * 0.6; o.vy = Math.sin(K.a) * K.k * u * 0.6; o.stun = Math.max(o.stun || 0, 20); addShake(8, 10); } else o.stun = 0; } }
function _jtStop(f) { if (jtStop && jtStop.f === f) _jtResume(); }

// ───────── STAND NỬA NGƯỜI, TO hơn Jotaro, nhô CHÉO LÊN sau vai như trang truyện (ảnh mẫu anh gửi 14/12): ưỡn ngực gồng tay · lúc đấm đổi sang dáng LAO TỚI, nhô ra trước Jotaro về phía địch, thân dưới tan vào người Jotaro
const _jtDh = f => { const S = f._lastSprite; return S && S.dh ? S.dh : f.size * 2.4; };
function _jtAtk(f) { const B = f._jt; if (!B) return false; if (B.ora) return true; const S = jtStop; if (!S || S.f !== f) return false; return S.t >= (S.ult ? JT.U_R0 - 4 : JT.T_HIT - 7); }
function _jtStandStep(f) { const B = _jtS(f), mine = jtStop && jtStop.f === f, e = mine ? jtStop.e : (B.ora ? B.ora.e : _jtTarget(f)), dash = mine && jtStop.pts && jtStop.hop < JT.HOPS, face = dash ? (f._lastFacingLeft ? -1 : 1) : _jtFace(f, e);
  const atk = _jtAtk(f) || ((B.a || 0) > 0 && !mine && B.pose === 'atk'), call = mine && jtStop.t < 0, wind = mine && jtStop.ult && jtStop.t >= JT.U_RE && jtStop.t < JT.U_FIN - 3, D = _jtDh(f), y = e ? Math.max(-0.12, Math.min(0.12, (e.y - f.y) / D * 0.4)) : 0;
  const mx = D * 0.24, tx = Math.max(mx, Math.min(W - mx, f.x + face * D * (wind ? 0.08 : atk ? 0.4 : call ? -0.46 : -0.5))), ty = f.y + D * (atk ? -0.42 + y : call ? -0.68 : -0.55);
  // 👤 CHỈ HIỆN KHI TẤN CÔNG (anh 14/12): trồi ra từ người Jotaro ~0.1s → đánh xong giữ 0.15s rồi rút về người, tan mất
  const on = !!B.ora || mine; if (on) B.hold = 9; else if (B.hold > 0) B.hold--; const out = !on && !(B.hold > 0);
  B.a = Math.max(0, Math.min(1, (B.a || 0) + (out ? -1 / 10 : atk ? 1 / 4 : 1 / 9))); if (B.a <= 0) { B.sx = f.x; B.sy = f.y; B.pose = atk ? 'atk' : 'stand'; B.face = face; B.ln = 0; B.st = 0; return; }
  if (out) { B.sx += (f.x - B.sx) * 0.2; B.sy += (f.y - B.sy) * 0.2; return; }
  if (B.sx == null || dash || (B.face !== face && B.a > 0.9)) { B.sx = tx; B.sy = ty; }   // lướt Naoya: Stand nhảy cùng bước · quay mặt: sang bên kia luôn, không trôi ngang qua người
  const k = wind ? 0.22 : atk ? 0.5 : 0.2; B.sx += (tx - B.sx) * k; B.sy += (ty - B.sy) * k; B.face = face; B.pose = atk ? 'atk' : 'stand';
  const ln = call ? -0.09 : dash ? 0.2 : wind ? -0.08 : atk ? 0.12 : 0; B.ln = (B.ln || 0) + (face * ln - (B.ln || 0)) * 0.35; B.st = (B.st || 0) + ((call ? 1 : 0) - (B.st || 0)) * 0.25; }   // thân Jotaro: ưỡn ra lúc hô · chúi tới lúc lướt / đấm
function _jtPose(f) { const B = f._jt; return B ? [1 - 0.02 * (B.st || 0), 1 + 0.05 * (B.st || 0), 0, -0.04 * f.size * (B.st || 0), B.ln || 0] : null; }
function _jtStandH(f) { const B = f._jt; return _jtDh(f) * (B && B.pose === 'atk' ? 1.12 : 1.35); }
function _jtStandDraw(f) { const B = f._jt; if (!B || B.sx == null || f.dead || !(B.a > 0)) return; const im = JT_IMG[B.pose === 'atk' ? 'atk' : 'stand']; if (!_jtOk(im)) return; const z = 0.55 + 0.45 * _jtEO(B.a), h = _jtStandH(f) * z, w = h * im.naturalWidth / im.naturalHeight;
  const frz = jtStop && jtStop.f !== f;
  const bob = frz ? 0 : Math.sin(tick * 0.07) * f.size * 0.05, rush = B.pose === 'atk' && jtStop && jtStop.f === f && jtStop.ult && jtStop.t < JT.U_RE ? Math.sin(tick * 1.9) * f.size * 0.03 : 0;
  ctx.save(); ctx.globalAlpha = 0.95 * B.a; ctx.imageSmoothingEnabled = true; ctx.translate(B.sx + rush, B.sy + bob); if (B.face < 0) ctx.scale(-1, 1);
  ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
// 🎥 địch bị đấm văng ra ngoài: máy LÙI RỘNG (bắt đầu từ lúc còn đứng hình sau cú cuối) thấy cả sân + chỗ viền vỡ + con đang bay; giữ thêm 0.5s rồi mới về con thắng
function _jtCam() { let o = fighters.find(x => x._jtFly), a = null; const S = jtStop;
  if (o) a = Math.atan2(o._jtFly.vy, o._jtFly.vx);
  else if (S && S.e && S.e._jtKill && S.t >= (S.ult ? JT.U_FIN + 20 : JT.T_HIT + 14)) { o = S.e; a = o._jtKBv ? o._jtKBv.a : Math.atan2(o.y - S.f.y, o.x - S.f.x); }
  else { o = fighters.find(x => x._jtFlyEnd != null && tick - x._jtFlyEnd >= 0 && tick - x._jtFlyEnd < JT.CAM_AFTER); if (o) a = Math.atan2(o.y - H / 2, o.x - W / 2); }
  if (!o) return false;
  _camZ += (JT.CAM_Z - _camZ) * 0.16; _camX += (W / 2 + Math.cos(a) * W * 0.2 - _camX) * 0.16; _camY += (H / 2 + Math.sin(a) * H * 0.16 - _camY) * 0.16; return true; }
function _jtDrawUnder() { for (const f of fighters) if (f.type === 'jotarocat' && !(jtStop && jtStop.f === f && jtStop.t >= 0 && jtStop.t < (jtStop.ult ? JT.U_END : JT.T_END) - 2)) _jtStandDraw(f); }   // đang dừng thời gian: Stand vẽ 1 lần ở _jtDrawOver (vẽ cả ở đây là sót bóng xám của nhịp trước)

// ───────── VẼ tay Star Platinum: từ ngực Stand vươn tới điểm đấm trên người địch (nắm đấm lún vào thân 1 chút)
function _jtArmDraw(p) { const f = p.f, e = p.e, B = f._jt; if (!B || B.sx == null || !e || !_jtOk(JT_IMG.arm)) return;
  const im = JT_IMG.arm, h = _jtStandH(f), th = h * (p.huge ? 0.46 : p.big ? 0.27 : p.rush ? 0.22 : 0.2), face = B.face || 1;
  let rx = B.sx + face * h * (p.big ? 0.12 : 0.02 + 0.2 * Math.abs(p.ro || 0)), ry = B.sy + h * 0.2 + (p.ro || 0) * h * 0.14;   // gốc tay = ngực / vai Stand dáng lao tới
  if (p.sh) { rx = B.sx + face * h * (p.sh > 0 ? 0.3 : -0.26); ry = B.sy + h * (p.sh > 0 ? 0.07 : -0.04); }   // 🤜🤛 liên thanh 2 tay: vai gần (giáp vai phải ảnh ATK) / vai xa (giáp vai trái)
  const hx = e.x + p.dx, hy = e.y + p.dy, a = Math.atan2(hy - ry, hx - rx), D = Math.min(Math.hypot(hx - rx, hy - ry) + e.size * 0.12, h * (p.huge ? 1.5 : 1.15));   // tay không dài quá ~1 thân Stand (cú cuối to: 1.5)
  const ext = p.t < p.hitAt ? _jtEO(p.t / p.hitAt) : (p.hold && !p.rel) || p.t < p.hitAt + (p.stay || 0) ? 1 : Math.max(0, 1 - (p.t - p.hitAt - (p.stay || 0)) / Math.max(1, p.T - p.hitAt - (p.stay || 0)));
  if (ext <= 0.02) return;
  const nat = th * im.naturalWidth / im.naturalHeight, L = D * (0.3 + 0.7 * ext), Ld = Math.max(nat, L);   // nắm đấm ở khoảng L tính từ gốc · tay ngắn hơn ảnh thì phần vai thụt ra sau gốc (vai mờ dần nên không lộ mép)
  ctx.save(); ctx.globalAlpha = p.al || 1; ctx.translate(rx, ry); ctx.rotate(a); if (Math.cos(a) < 0) ctx.scale(1, -1);
  ctx.drawImage(im, L - Ld, -th / 2, Ld, th);
  ctx.restore(); }
function _jtL(o) { const S = o._lastSprite; return S && S.jm ? ctx.getTransform().inverse().multiply(S.jm) : _bxdLocal(o); }   // phép biến đổi thật lúc vẽ thân (nghiêng, nhún, lật)
// 🫸 VẾT LÚN kiểu JoJo: thân địch bị nắm đấm ấn lõm vào (các vòng ảnh co dần về tâm cú đấm) + lòng chảo tối
function _jtDentDraw(d) { const o = d.e, S = o && o._lastSprite; if (!S || !S.img || !S.dw || o.dead || typeof _bxdLocal !== 'function') return;
  const k = d.t < 2 ? d.t / 2 : (d.hold && !d.rel) ? 1 : Math.max(0, 1 - (d.t - 2) / Math.max(1, d.T - 2)); if (k <= 0.01) return;
  const L = _jtL(o); let p; try { p = L.inverse().transformPoint(new DOMPoint(d.x, d.y)); } catch (_) { return; }
  const R = Math.min(S.dw, S.dh) * 0.3 * d.s, n = 8;
  ctx.save(); ctx.transform(L.a, L.b, L.c, L.d, L.e, L.f);
  for (let i = 0; i < n; i++) { const rf = 1 - i / n, sc = 1 - 0.5 * k * Math.pow(1 - rf, 0.8) - 0.04 * k;
    ctx.save(); ctx.beginPath(); ctx.arc(p.x, p.y, R * rf, 0, Math.PI * 2); ctx.clip(); ctx.translate(p.x, p.y); ctx.scale(sc, sc); ctx.translate(-p.x, -p.y);
    try { ctx.drawImage(S.img, S.sx, S.sy, S.sw, S.sh, -S.dw / 2, -S.dh / 2, S.dw, S.dh); } catch (_) {} ctx.restore(); }
  const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R * 0.7); g.addColorStop(0, `rgba(40,10,50,${0.5 * k})`); g.addColorStop(0.55, `rgba(40,10,50,${0.18 * k})`); g.addColorStop(1, 'rgba(40,10,50,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, R * 0.7, 0, Math.PI * 2); ctx.fill();
  ctx.restore(); }
// 💥 CÚ TRÚNG kiểu game đối kháng JoJo (anh 14/12 — soi ASB R + Heritage for the Future): chùm gai vàng cam lõi trắng + kim nhọn dài + vòng mảnh vàng + tàn lửa; liên thanh đan xen chùm XANH; cú lớn thêm vệt MỰC ĐEN văng + thế giới âm bản 5 tick
const JT_PAL = [['#ff7d1a', '#ffdf3d', '#fffdf0'], ['#2b57ff', '#7fd4ff', '#ffffff']];
function _jtSpikes(r, n, base, sd) { ctx.beginPath(); for (let j = 0; j < n; j++) { const a = (j + 0.6 * (_skH(sd + j * 3.1) - 0.5)) / n * 6.2832, h = _skH(sd + j * 7.7), R = r * (0.5 + 0.5 * h * h + (j % 4 === 0 ? 0.25 : 0)); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); const b = (j + 0.5) / n * 6.2832, q = r * base * (0.8 + 0.4 * _skH(sd + j * 1.9)); ctx.lineTo(Math.cos(b) * q, Math.sin(b) * q); } ctx.closePath(); }
function _jtNeedles(r0, r1, n, w, sd) { ctx.beginPath(); for (let j = 0; j < n; j++) { const a = _skH(sd + j * 5.3) * 6.2832, R = r1 * (0.55 + 0.45 * _skH(sd + j * 2.3)), c = Math.cos(a), s = Math.sin(a), m = r0 + (R - r0) * 0.35; ctx.moveTo(c * r0, s * r0); ctx.lineTo(c * m - s * w, s * m + c * w); ctx.lineTo(c * R, s * R); ctx.lineTo(c * m + s * w, s * m - c * w); ctx.closePath(); } }
function _jtInk(r, sd) { ctx.beginPath(); for (let j = 0; j < 11; j++) { const a = (j + _skH(sd + j) * 0.8) / 11 * 6.2832, R = r * (0.6 + 0.6 * _skH(sd + j * 4.1)), w = r * (0.05 + 0.07 * _skH(sd + j * 6.7)), c = Math.cos(a), s = Math.sin(a);
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(c * R * 0.5 - s * w * 2, s * R * 0.5 + c * w * 2, c * R, s * R); ctx.quadraticCurveTo(c * R * 0.5 + s * w * 2, s * R * 0.5 - c * w * 2, 0, 0);
    if (j % 3) continue; const d = R * (1.04 + 0.1 * _skH(sd + j * 8.3)), q = w * 0.4; ctx.moveTo(c * d + q, s * d); ctx.arc(c * d, s * d, q, 0, 6.2832); } }
function _jtSparkDraw(p) { const u = _jtU(), k = p.t / p.T, st = Math.floor(p.t / 2), sd = (p.sd || 0) * 1.37 + p.x * 0.013 + st * 11.3, C = JT_PAL[p.blue ? 1 : 0], r = 34 * u * p.s * (p.t < 1 ? 0.62 : 0.9 + 0.35 * k);
  const th = k < 0.45 ? 1 : 1 - (k - 0.45) / 0.55;   // nửa sau: lõi rỗng dần, gai mảnh đi rồi tắt (không mờ kiểu sương)
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a || 0); ctx.lineJoin = 'miter';
  ctx.fillStyle = C[1]; _jtNeedles(r * (0.2 + 1.1 * k), r * (p.big ? 2.4 : 2), p.big ? 11 : 7, r * 0.035 * (0.4 + th), sd + 3); ctx.fill();
  if (th > 0.05) { const hole = r * 0.95 * (1 - th), R = p.big ? 20 : 14;
    const cut = hole > r * 0.05; if (cut) { ctx.save(); ctx.beginPath(); ctx.rect(-r * 4, -r * 4, r * 8, r * 8); ctx.arc(0, 0, hole, 0, 6.2832, true); ctx.clip(); }
    if (p.big) { ctx.fillStyle = '#0b0710'; ctx.globalAlpha = Math.min(1, th * 1.5); _jtInk(r * (1.15 + 0.35 * _jtEO(k * 2)), p.sd || 0); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.fillStyle = C[0]; _jtSpikes(r * 1.12, R, 0.52, sd); ctx.fill(); ctx.fillStyle = C[1]; _jtSpikes(r * 0.92, R, 0.46, sd); ctx.fill(); ctx.fillStyle = C[2]; _jtSpikes(r * 0.66, R, 0.4, sd); ctx.fill();
    if (cut) ctx.restore(); }
  ctx.strokeStyle = C[1]; ctx.globalAlpha = 1 - k; ctx.lineWidth = (p.big ? 2.2 : 1.3) * u; ctx.beginPath(); ctx.arc(0, 0, r * (0.9 + 1.1 * _jtEO(k)), 0, 6.2832); ctx.stroke();
  ctx.globalAlpha = 1; ctx.fillStyle = C[0]; const n = p.big ? 16 : 7; ctx.beginPath(); for (let j = 0; j < n; j++) { const a = _skH((p.sd || 0) + j * 4.4) * 6.2832, d = r * (0.7 + 1.7 * _jtEO(k) * (0.5 + 0.5 * _skH(j * 2.2 + 1))), q = r * 0.06 * (1 - k) * (0.6 + _skH(j * 3.3)); ctx.rect(Math.cos(a) * d - q, Math.sin(a) * d - q, q * 2, q * 2); } ctx.fill();   // tàn lửa
  ctx.restore(); }
// オラ / ドゴォ: chữ truyện tranh nghiêng, viền dày (đen viền trắng · trắng viền đen đan xen)
function _jtKanaDraw(p) { const u = _jtU(), z = p.t < 3 ? 1.5 - 0.5 * p.t / 3 : 1, k = p.t / p.T, fs = 34 * u * p.s * z; ctx.save(); ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.transform(1, 0, -0.18, 1, 0, 0);
  ctx.font = `900 ${fs}px "Hiragino Kaku Gothic StdN","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","Meiryo",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const A = p.inv ? '#ffffff' : '#120a1c', B = p.inv ? '#120a1c' : '#ffffff';
  ctx.strokeStyle = B; ctx.lineWidth = fs * 0.26; ctx.strokeText(p.w, 0, 0); ctx.strokeStyle = A; ctx.lineWidth = fs * 0.07; ctx.strokeText(p.w, 0, 0); ctx.fillStyle = A; ctx.fillText(p.w, 0, 0); ctx.restore(); }
// vạch tốc độ toả từ chỗ đấm ra mép khung (chỉ lúc liên thanh + cú cuối), nằm dưới nhân vật
function _jtRushLines(S) { if (!S.ult || S.t < JT.U_R0 || (S.t > JT.U_RE && S.t < JT.U_FIN - 1) || S.t > JT.U_FIN + 16 || !S.e) return; const M = ctx.getTransform(), c = M.transformPoint(new DOMPoint(S.e.x, S.e.y)), cw = ctx.canvas.width, ch = ctx.canvas.height, sc = Math.hypot(M.a, M.b), R = Math.hypot(cw, ch), sd = Math.floor(S.t / 2) * 3.7;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.setTransform(1, 0, 0, 1, c.x, c.y); for (const [col, n, o] of [['rgba(16,8,30,0.55)', 26, 0], ['rgba(255,255,255,0.8)', 22, 40]]) { ctx.fillStyle = col; ctx.beginPath(); for (let j = 0; j < n; j++) { const a = _skH(sd + o + j * 1.7) * 6.2832, r0 = S.e.size * sc * (3 + 2.2 * _skH(sd + o + j * 2.9)), w = 0.006 + 0.014 * _skH(sd + o + j * 5.1); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a - w) * R, Math.sin(a - w) * R); ctx.lineTo(Math.cos(a + w) * R, Math.sin(a + w) * R); ctx.closePath(); } ctx.fill(); } ctx.restore(); }
// 👻 ảo ảnh từng bước lướt (kiểu Naoya): chỉ hình Jotaro mờ dần, KHÔNG khung / ô vuông (anh 14/12); bước cũ mờ hơn, vệt nhoè nhẹ theo hướng đi
function _jtFrameDraw(p) { const S = p.f._lastSprite; if (!S || !S.img || !S.dw) return; const k = Math.min(1, (p.T - p.t) / 8); if (k <= 0) return;
  const L = Math.hypot(p.dx, p.dy) || 1, o = 5 * _jtU(), al = (0.26 + 0.026 * p.i) * k;
  for (const [q, m] of [[-1, 0.3], [0, 1]]) { ctx.save(); ctx.globalAlpha = al * m; ctx.translate(p.x + p.dx / L * o * q, p.y + p.dy / L * o * q); if (p.fl) ctx.scale(-1, 1); ctx.rotate(0.2);
    try { ctx.drawImage(S.img, S.sx, S.sy, S.sw, S.sh, -S.dw / 2, -S.dh / 2, S.dw, S.dh); } catch (_) {} ctx.restore(); } }
function _jtPathDraw(S) { if (!S.pts || S.hop >= JT.HOPS) return; const u = _jtU(); ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.2 * u; ctx.setLineDash([4 * u, 5 * u]); ctx.beginPath(); S.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); ctx.restore(); }
function _jtGhostDraw(p) { const o = p.o, S = o && o._lastSprite; if (!S || !S.img || !S.dw) return; ctx.save(); ctx.globalAlpha = 0.35 * (1 - p.t / p.T); ctx.translate(p.x, p.y); ctx.rotate(p.r || 0); if (S.fl || S.flip) ctx.scale(-1, 1);
  try { ctx.drawImage(S.img, S.sx, S.sy, S.sw, S.sh, -S.dw / 2, -S.dh / 2, S.dw, S.dh); } catch (_) {} ctx.restore(); }
// mức "thế giới đứng yên" 0..1 và bán kính quả cầu đảo màu (anime: cầu lan ra → co về → thế giới xám)
function _jtStopLook(S) { if (S.t < 0) return null; const t = S.t, endT = S.ult ? JT.U_END : JT.T_END, D = Math.hypot(W, H) * 1.25;
  let inv = 0, R = 0, grey = 0;
  const t1 = S.bj ? JT.BJ_OUT : JT.T_OUT, t2 = S.bj ? JT.BJ_IN : JT.T_IN;
  if (t <= t1) { inv = 1; R = D * _jtEO(t / t1); }
  else if (t <= t2) { inv = 1; R = D * (1 - _jtEO((t - t1) / (t2 - t1))); grey = 1; }
  else grey = 1;
  if (S.ult && t > endT - 8) grey = Math.max(0, (endT - t) / 8);   // thường: màu về theo cú đấm (flash ở _jtResume)
  return { inv, R, grey }; }
function _jtRedrawBody(f) { const S = f._lastSprite; if (!S || !S.img || !S.dw || typeof _bxdLocal !== 'function') return; const L = _jtL(f); ctx.save(); ctx.transform(L.a, L.b, L.c, L.d, L.e, L.f);
  try { ctx.drawImage(S.img, S.sx, S.sy, S.sw, S.sh, -S.dw / 2, -S.dh / 2, S.dw, S.dh); } catch (_) {} ctx.restore(); }
// 👁️ Boxing Cat THOÁT đóng băng: thân còn xám mà 2 mắt đã loé đỏ → vòng màu bung ra từ người nó (toạ độ mắt đo trên BX_V_18)
const JT_BXFR = 17, JT_BXMAT = [[0.310, 0.321], [0.422, 0.3135]], _jtPhaR = S => S.e.size * 9 * Math.pow(Math.max(0, S.t - JT.BJ_PHA) / (JT.BJ_END - JT.BJ_PHA), 1.6);
function _jtMatDo(S) { const e = S.e, q = e._lastSprite; if (!q || !q.dw || q.img !== BX_FR[JT_BXFR]) return; const L = _jtL(e), h = q.dh, k = S.t - JT.BJ_MAT, len = Math.min(1, Math.max(0, k + 1) / 3), loe = Math.exp(-Math.max(0, k) / 7), dap = 0.88 + 0.12 * Math.sin(k * 0.9);
  if (S.t >= JT.BJ_PHA) { const R = _jtPhaR(S), a = Math.max(0, 1 - (S.t - JT.BJ_PHA) / (JT.BJ_END - JT.BJ_PHA)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(e.x, e.y, R * 0.8, e.x, e.y, R * 1.05 + 1); g.addColorStop(0, 'rgba(255,40,20,0)'); g.addColorStop(0.75, `rgba(255,50,25,${0.55 * a})`); g.addColorStop(0.85, `rgba(255,210,190,${0.9 * a})`); g.addColorStop(1, 'rgba(255,40,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(e.x, e.y, R * 1.05 + 1, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  ctx.save(); const P = JT_BXMAT.map(([u, v]) => L.transformPoint(new DOMPoint((u - 0.5) * q.dw, (v - 0.5) * h)));
  { const m = { x: (P[0].x + P[1].x) / 2, y: (P[0].y + P[1].y) / 2 }, r = h * 0.24, g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, r); g.addColorStop(0, `rgba(40,0,6,${0.62 * len})`); g.addColorStop(0.55, `rgba(40,0,6,${0.4 * len})`); g.addColorStop(1, 'rgba(40,0,6,0)'); ctx.fillStyle = g; ctx.globalCompositeOperation = 'multiply'; ctx.fillRect(m.x - r, m.y - r, r * 2, r * 2); }   // mặt chìm tối để mắt nổi
  for (const p of P) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = len; ctx.fillStyle = '#e80d08'; ctx.beginPath(); ctx.ellipse(p.x, p.y, h * 0.030, h * 0.027, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'lighter'; const r = h * (0.13 + 0.16 * loe) * dap * len, g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r + 0.01); g.addColorStop(0, 'rgba(255,235,220,1)'); g.addColorStop(0.10, 'rgba(255,120,90,0.95)'); g.addColorStop(0.32, 'rgba(255,24,12,0.6)'); g.addColorStop(1, 'rgba(200,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
    for (const [l, w, c] of [[0.30 + 1.3 * loe, 0.016, 'rgba(255,30,15,0.8)'], [0.20 + 0.9 * loe, 0.006, 'rgba(255,225,210,0.95)']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(p.x, p.y, h * l * len, h * w, 0, 0, Math.PI * 2); ctx.fill(); } }   // vệt loé ngang
  ctx.restore(); }
function _jtDrawOver() {
  for (const p of jtFx) if (p.k === 'dent') _jtDentDraw(p);
  const S = jtStop, cw = ctx.canvas.width, ch = ctx.canvas.height;
  let look = null; if (S) look = _jtStopLook(S);
  for (const p of jtFx) if (p.k === 'flash') { const g = 1 - p.t / p.T; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = g; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, cw, ch); ctx.restore(); }   // màu trở về dần
  if (look && look.grey > 0) {   // 🩶 thế giới đứng yên: rút màu + phủ tím nhạt
    ctx.save(); if (S.bj && S.t >= JT.BJ_PHA) { const c = _jtPhaR(S); ctx.beginPath(); ctx.rect(-W * 4, -H * 4, W * 9, H * 9); ctx.moveTo(S.e.x + c, S.e.y); ctx.arc(S.e.x, S.e.y, c, 0, Math.PI * 2, true); ctx.clip('evenodd'); }   // ⚔️ Boxing phá đóng băng: quanh nó màu trở lại
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = look.grey; ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, cw, ch);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#cfc4e6'; ctx.fillRect(0, 0, cw, ch); ctx.restore(); }
  if (look && look.inv) {   // 🔮 quả cầu đảo màu âm bản
    ctx.save(); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(S.f.x, S.f.y - S.f.size * 0.2, Math.max(1, look.R), 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.8; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3 * _jtU(); ctx.stroke(); ctx.restore(); }
  if (S) { _jtPathDraw(S); _jtRushLines(S); }
  for (const p of jtFx) if (p.k === 'frame') _jtFrameDraw(p);
  for (const p of jtFx) if (p.k === 'ghost') _jtGhostDraw(p);
  for (const p of jtFx) if (p.k === 'arm' && p.sh < 0) _jtArmDraw(p);   // 🤛 tay VAI XA nằm SAU thân Stand (anh 15/12: liên thanh 2 tay)
  if (S && look && (look.grey > 0 || look.inv)) { _jtStandDraw(S.f); _jtRedrawBody(S.f); }   // Jotaro + Stand còn màu giữa thế giới đứng yên
  for (const p of jtFx) if (p.k === 'arm' && !(p.sh < 0)) _jtArmDraw(p);
  if (jtFx.some(p => p.k === 'neg')) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, cw, ch); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cw, ch); ctx.globalCompositeOperation = 'color-burn'; ctx.fillStyle = '#8a8a8a'; ctx.fillRect(0, 0, cw, ch); ctx.restore(); }   // ⬛ cú lớn: thế giới âm bản đen trắng chớp 5 tick (kiểu ASB R)
  for (const p of jtFx) if (p.k === 'spark') _jtSparkDraw(p);
  for (const p of jtFx) if (p.k === 'kana') _jtKanaDraw(p);
  if (S && S.bj && S.t >= JT.BJ_MAT - 1) _jtMatDo(S); else if (!S && bjDuel && !bjDuel.sd && performance.now() - bjDuel.t0 < BJ.trang + 40) _jtMatDo({ e: bjDuel.b, f: bjDuel.j, t: JT.BJ_END });   // mắt đỏ giữ tới lúc loé sang khung pose
  if (S && look && (look.grey > 0 || look.inv) && !_duoHudOn()) for (const o of fighters) {   // luật: thanh máu không biến mất → vẽ lại nổi trên
    const hb = o._hbLast; if (!hb || o.dead) continue;
    _hpBarPaint(hb.x, hb.hy, hb.bw, hb.h, { hp: Math.max(0, o.hp), max: o.maxHp, trail: Math.max(o.hp, o._hpTrail || o.hp), num: hb.n, sh: o._wzShield || 0, ncol: (o._wzShield || 0) > 0 ? '#bbdefb' : '#ffffff', col: (typeof ffa3Ctx !== 'undefined' && ffa3Ctx) ? _teamColor(o.team) : _hpCol(Math.max(0, o.hp) / o.maxHp) });
    if (typeof _cdPaint === 'function') _cdPaint(o, hb.x - hb.bw / 2, hb.hy + hb.h + hb.h * 0.45, hb.bw); } }

// 🎬 ───────── CUTSCENE CHIÊU KẾT LIỄU (anh 14/12, theo giây 12–15 video Golden Spirit anh gửi) — phủ KÍN màn, không thanh máu / chữ trận, vẽ ở lớp màn hình sau cùng
//   cắt 1: nền đen → Jotaro Cat nghiêng người chạm vành mũ, vạch tốc độ tím toả dần + sao 4 cánh · cắt 2: cận mặt, 1 mắt dưới bóng mũ, sao loé to → Stand mèo trồi lên sau lưng, lửa trắng tím
//   → khung ÂM BẢN đúng cú vào nhạc → máy vọt lên mặt Stand, nháy theo nốt móc đơn → loé trắng về sân, lướt + ORA ORA. Meme đứng yên, chỉ nền / hiệu ứng động.
let _jtCB = null;   // ảnh đã nướng sẵn: nhuộm tông cảnh + bóng hồng / xanh viền lệch màu (làm 1 lần)
function _jtCBake() { if (_jtCB) return _jtCB; if (!['cs', 'cf', 'cg'].every(k => _jtOk(JT_IMG[k]))) return null; const O = {};
  for (const k of ['cs', 'cf', 'cg']) { const im = JT_IMG[k], w = im.naturalWidth, h = im.naturalHeight, mk = (q, fn) => { const c = document.createElement('canvas'); c.width = Math.round(w * q); c.height = Math.round(h * q); const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-atop'; fn(g, c.width, c.height); return c; };
    O[k] = mk(1, (g, w, h) => { g.fillStyle = k === 'cg' ? 'rgba(40,20,120,0.12)' : 'rgba(66,44,150,0.2)'; g.fillRect(0, 0, w, h); const a = g.createLinearGradient(0, h * 0.45, 0, h); a.addColorStop(0, 'rgba(22,8,60,0)'); a.addColorStop(1, `rgba(22,8,60,${k === 'cg' ? 0.45 : 0.6})`); g.fillStyle = a; g.fillRect(0, 0, w, h); });
    O[k + 'r'] = mk(0.4, (g, w, h) => { g.fillStyle = '#ff2fb4'; g.fillRect(0, 0, w, h); }); O[k + 'b'] = mk(0.4, (g, w, h) => { g.fillStyle = '#35d6ff'; g.fillRect(0, 0, w, h); }); }
  return _jtCB = O; }
function _jtCImg(k, x, y, w, sp, bl) { const c = _jtCB[k], h = w * c.height / c.width; if (sp > 0) { ctx.globalAlpha = 0.75; ctx.drawImage(_jtCB[k + 'r'], x - sp, y, w, h); ctx.drawImage(_jtCB[k + 'b'], x + sp, y, w, h); ctx.globalAlpha = 1; }
  if (bl) { for (let i = 6; i > 0; i--) { ctx.globalAlpha = 0.16; ctx.drawImage(c, x, y - bl * i / 6, w, h); ctx.drawImage(c, x, y + bl * i / 6, w, h); } ctx.globalAlpha = 0.75; }   // nhoè dọc lúc máy vọt lên
  ctx.drawImage(c, x, y, w, h); ctx.globalAlpha = 1; }
function _jtCLines(cx, cy, sd, al) { const R = Math.hypot(ctx.canvas.width, ctx.canvas.height), q = R / 1469;   // vạch tốc độ: đen dày → tím → trắng mảnh
  ctx.save(); ctx.translate(cx, cy); ctx.globalAlpha = al; for (const [col, n, w0, w1, r0, o] of [['#07030f', 64, 0.012, 0.05, 0.13, 0], ['#4a2fd6', 34, 0.008, 0.03, 0.14, 100], ['#a592ff', 24, 0.004, 0.014, 0.15, 200], ['#ffffff', 15, 0.004, 0.018, 0.16, 300]]) { ctx.fillStyle = col; ctx.beginPath();
    for (let j = 0; j < n; j++) { const a = _skH(sd + o + j * 1.31) * 6.2832, w = w0 + (w1 - w0) * _skH(sd + o + j * 2.7), r = R * (r0 + 0.22 * _skH(sd + o + j * 4.9)); ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(Math.cos(a - w) * R, Math.sin(a - w) * R); ctx.lineTo(Math.cos(a + w) * R, Math.sin(a + w) * R); ctx.closePath(); } ctx.fill(); } ctx.restore(); return q; }
function _jtCBg(cx, cy, al) { const cw = ctx.canvas.width, ch = ctx.canvas.height; ctx.fillStyle = '#05020b'; ctx.fillRect(0, 0, cw, ch); if (al <= 0) return; const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, ch * 0.72); g.addColorStop(0, '#a48cff'); g.addColorStop(0.3, '#6a45f0'); g.addColorStop(0.65, '#2c1799'); g.addColorStop(1, '#0a0424'); ctx.globalAlpha = al; ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); ctx.globalAlpha = 1; }
function _jtCStar(x, y, r, col) { const g = ctx.createRadialGradient(x, y, 0, x, y, r * 0.75); g.addColorStop(0, col); g.addColorStop(1, 'rgba(120,80,255,0)'); ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r * 0.62, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r * 0.62, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); ctx.restore(); }
function _jtCFire(cx, cy, r, sd) { ctx.save(); ctx.translate(cx, cy); const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.25); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, 'rgba(255,255,255,0.95)'); g.addColorStop(0.75, 'rgba(236,150,255,0.65)'); g.addColorStop(1, 'rgba(122,53,255,0)');
  const T = []; for (let j = 0; j < 34; j++) { const h = q => _skH(sd + j * 3.17 + q * 1.71); T.push([j / 34 * 6.2832 + (h(1) - 0.5) * 0.3, 0.95 + 0.75 * h(2) * h(2) + 0.15 * h(3), 0.07 + 0.1 * h(4), (h(5) - 0.5) * 0.5]); }   // lửa hào quang trắng viền tím: từng lưỡi nhọn cong, đổi dáng mỗi 3 tick
  for (const [col, m, wm] of [['#5a22e6', 1.22, 1.5], ['#d873ff', 1.1, 1.2], ['#ffffff', 1, 0.85]]) { ctx.fillStyle = col; ctx.beginPath(); for (const [a, l, w, bd] of T) { const b0 = r * 0.45, R = r * l * m, aw = w * wm; ctx.moveTo(Math.cos(a - aw) * b0, Math.sin(a - aw) * b0); ctx.quadraticCurveTo(Math.cos(a - aw + bd * 0.3) * R * 0.72, Math.sin(a - aw + bd * 0.3) * R * 0.72, Math.cos(a + bd) * R, Math.sin(a + bd) * R); ctx.quadraticCurveTo(Math.cos(a + aw + bd * 0.3) * R * 0.66, Math.sin(a + aw + bd * 0.3) * R * 0.66, Math.cos(a + aw) * b0, Math.sin(a + aw) * b0); ctx.closePath(); } ctx.fill(); }
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.25, 0, 6.2832); ctx.fill(); ctx.restore(); }
function _jtCZoom(cx, cy, k, n = 4) { const c = ctx.canvas, cw = c.width, ch = c.height; for (let i = 1; i <= n; i++) { const z = 1 + k * i; ctx.globalAlpha = 0.34; ctx.drawImage(c, cx - cx * z, cy - cy * z, cw * z, ch * z); } ctx.globalAlpha = 1; }
// 🗯️ (anh 14/12 tối) chữ 'Yare yare daze' kiểu JoJo đúng lúc nói: やれやれだぜ to (nét manga JoJo, viền đen trắng, vàng → hồng, nghiêng) + YARE YARE DAZE nhỏ
function _jtYareText(t, cw, ch, q) { const d = t - JT.U_YARE; if (d < 2 || d > 80) return; const k = d > 72 ? (80 - d) / 8 : 1, z = d < 6 ? 1.35 - 0.35 * (d - 2) / 4 : 1;
  const fs = Math.min(74 * q, cw / 7.2); ctx.save(); ctx.globalAlpha = k; ctx.translate(cw * 0.5, ch * 0.1); ctx.rotate(-0.08); ctx.transform(1, 0, -0.2, 1, 0, 0); ctx.scale(z, z);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = `900 ${fs}px "Hiragino Kaku Gothic StdN","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","Meiryo",sans-serif`;
  const g = ctx.createLinearGradient(0, -fs * 0.5, 0, fs * 0.5); g.addColorStop(0, '#fff27a'); g.addColorStop(0.55, '#ffb13d'); g.addColorStop(1, '#ff4fb0');
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = fs * 0.3; ctx.strokeText('やれやれだぜ', 0, 0); ctx.strokeStyle = '#120a1c'; ctx.lineWidth = fs * 0.12; ctx.strokeText('やれやれだぜ', 0, 0); ctx.fillStyle = g; ctx.fillText('やれやれだぜ', 0, 0);
  const f2 = fs * 0.42; ctx.font = `italic 900 ${f2}px Georgia,"Times New Roman",serif`; ctx.strokeStyle = '#120a1c'; ctx.lineWidth = f2 * 0.28; ctx.strokeText('YARE YARE DAZE', 0, fs * 0.92); ctx.fillStyle = '#ffffff'; ctx.fillText('YARE YARE DAZE', 0, fs * 0.92);
  ctx.restore(); }
function _jtScreen() { const S = jtStop; if (!S || !S.ult || S.t < JT.U_C0 || S.t >= JT.U_D0 + 5) { if (S && S.ult && S.t < JT.U_C0) _jtCBake(); return; }
  const cw = ctx.canvas.width, ch = ctx.canvas.height, t = S.t; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  if (t >= JT.U_D0) { ctx.globalAlpha = 1 - (t - JT.U_D0) / 5; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cw, ch); ctx.restore(); return; }   // loé trắng → về sân
  if (!_jtCBake()) { ctx.restore(); return; }
  const q = cw / 720, on3 = Math.floor(t / 3), M = Math.max(cw, ch * 9 / 16);   // màn ngang (16:9): phóng theo chiều cao
  if (t < JT.U_C1) { const d = t - JT.U_C0, op = _jtEO((d - 3) / 10), cx = cw * 0.5, cy = ch * 0.42;   // ── CẮT 1
    _jtCBg(cx, cy, op); if (d > 3) _jtCLines(cx, cy, on3 * 9.7, Math.min(1, op * 1.3));
    if (d > 14) for (const [x, y, r, d0, c] of [[0.86, 0.33, 92, 15, '#b99bff'], [0.13, 0.2, 54, 21, '#ff8fe0'], [0.8, 0.14, 40, 28, '#ffc46b'], [0.9, 0.52, 46, 34, '#ff8fe0']]) { const e = d - d0; if (e >= 0 && e < 11) _jtCStar(x * cw, y * ch, r * q * Math.sin(3.1416 * (e + 1) / 12) * 1.25, c); }
    const im = _jtCB.cs, h = ch * 0.93, w = h * im.width / im.height; _jtCImg('cs', cx - w * 0.5, ch * 1.03 - h, w, d < 5 ? (5 - d) * 3 * q : 1.6 * q, 0); if (d < 4) _jtCZoom(cx, cy, 0.02 * (4 - d), 3); }
  else { const d = t - JT.U_C1, cx = cw * 0.5, cy = ch * 0.5, rise = _jtEO((t - JT.U_RISE) / 9);   // ── CẮT 2: cận mặt → Stand trồi lên sau lưng, giữ tới lúc loé trắng (anh 18/12: 1 khung 0.5s, không âm bản)
    _jtCBg(cx, cy, 1); _jtCLines(cx, cy, on3 * 7.3 + 50, 1); if (t >= JT.U_RISE) _jtCFire(cx, ch * 0.3, cw * (0.35 + 0.3 * rise), on3 * 3.1);
    if (t >= JT.U_RISE) { const w = M * 1.62, y0 = ch * 0.4, y1 = -ch * 0.015; _jtCImg('cg', cx - w * 0.505, y0 + (y1 - y0) * rise, w, 3 * q, rise < 1 ? ch * 0.03 * (1 - rise) : 0); }
    const e = t - JT.U_STAR; if (e >= 0 && e < 12) _jtCStar(cw * 0.84, ch * 0.3, 330 * q * Math.sin(3.1416 * (e + 1) / 13), '#e6d4ff');
    if (d > 2 && e < 18) for (const [x, y, r, d0] of [[0.14, 0.16, 60, 2], [0.5, 0.1, 40, 7]]) { const g = d - d0; if (g >= 0 && g < 11) _jtCStar(x * cw, y * ch, r * q * Math.sin(3.1416 * (g + 1) / 12) * 1.2, '#9fe0ff'); }
    const w = M * 1.04; _jtCImg('cf', cx - w * 0.5, ch * 0.37, w, d < 5 ? (6 - d) * 3 * q : 2 * q, 0);
    if (d < 4) _jtCZoom(cx, ch * 0.6, 0.02 * (4 - d), 3); }
  _jtYareText(t, cw, ch, q);
  ctx.restore(); }
