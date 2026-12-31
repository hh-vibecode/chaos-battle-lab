// 🟡 ===== CHIYO-CHICHI — "HELLO EVERYNYAN" (anh 12/12) — khối CY_* / _cy* =====
// Nguồn meme: cảnh mơ trong anime Azumanga Daioh (Short anh gửi KJJJplS8A6s).
// Bộ chiêu (anh chốt 12/12 tối · sửa 16/12):
//   • DI CHUYỂN NHƯ ĐANG BƠI: quạt tay vọt tới rồi lướt, gần cạnh thì lộn người đạp chân vào cạnh bơi hướng khác.
//   • 🍜 TAY MÌ (anh 16/12, thay ngư lôi "lỗi lắm" + cú tát sát người): địch vào tầm TRUNG → DỪNG LẠI tại chỗ, đứng thẳng nghiêng về phía địch,
//     co tay lấy đà → tay VƯƠN DÀI như SỢI MÌ (lượn sóng) quất trúng địch → rút về lượn sóng. Tay vươn VẼ RIÊNG bằng đa giác theo đường cong
//     (đúng màu + viền tay gốc, nằm DƯỚI thân → vai khuất sau người), tay kia vẫn là ảnh gốc (_cyNoodleUnder).
//   • Thỉnh thoảng (~6s) vừa bơi vừa nói "Hellooo everynyan… how are you?".
//   • I WISH I WERE A BIRD (còn ≤ 20% máu — gồm đúng 200, anh 20/12 khuya, 1 lần, gói ~5.4s): cận mặt + nhiều gương mặt "OH MY GOD!" bật quanh (+ tiếng) → phóng lên rất cao
//     → dừng trên đó ("…a bird!") → lao xuống như THIÊN THẠCH, gia tốc từ chậm tới nhanh → 300 dame + vỡ 1 mảng lớn ở sàn → còn đúng 1 MÁU.
// Hình (anh 12/12: "upscale toàn bộ, mờ thế"): vẽ lại TRUNG THÀNH bằng GPT từ clip (ve-anh-gpt) → thân + 2 tay RỜI (tách theo mép thân),
//   tay xoay quanh vai (bơi) → dựng 1 canvas tư thế mỗi khi góc tay đổi (xoá cache viền / tô màu theo ảnh).
// Đồng hồ = tick (khớp máy quay / sim.js). Nạp TRƯỚC game.js → mọi thứ của game chỉ gọi BÊN TRONG hàm.
const CY = { FIRST: 50,
  ND_R: 2, ND_DMG: 25, ND_CD: 12, ND_N: 10, ND_REST: 180, ND_W: 3, ND_E: 6, ND_H: 3, ND_B: 10,   // 🍜 tay mì (anh 16/12; anh 20/12 tầm 3.1 → 2, tốc 2.5 → 5 nhưng mỗi tràng 10 quật rồi nghỉ 3s): tầm với = 2 × size (mép tới mép) · 25 dame mỗi quật (anh 20/12, trước 20) · tốc 5 (12 tick / quật, 2 tay THAY NHAU) · 10 quật / tràng · nghỉ 180 tick sau khi tay cuối rút về · co lấy đà 3 · vươn 6 (trúng) · giữ 3 · rút 10
  BIG_CD: 360, BIG_FIRST: 120,   // mỗi ~6s: nói 'Hellooo everynyan… how are you?' trong lúc bơi
  ULT_K: 0.2, ULT_DMG: 300, U_CLOSE: 66, U_CROUCH: 4, U_UP: 132, U_TOP: 75, U_DOWN: 50,       // cận mặt 1.1s · ngồi · phóng lên 2.2s + dừng 1.25s (vừa bay vừa nói hết câu 'I wish I were a bird', nói xong mới rơi) · lao xuống 0.83s (= tiếng rơi Kaido) ≈ 5.4s
  SW_P: 72, SW_PWR: 22, SW_REC: 36, SW_THR: 0.028, SW_DRAG: 0.99, SW_KICK: 0.45, SW_TURN: 34, SW_VMAX: 0.7 };   // 🏊 (anh 20/12 khuya: "bơi chậm chậm chill chill, không lao vun vút" · chạm vật cản thì quay người lại bơi chậm rãi tiếp) sải chậm 1.2s, quạt nhẹ → tốc TB ≈ 0.5 × meme đi bộ (0.38–0.65, trần 0.7) · đạp nhẹ · lộn người chậm 0.57s. (trước: sải 0.8s, quạt 0.4, trần 1.25)
const CY_ND_T = CY.ND_W + CY.ND_E + CY.ND_H + CY.ND_B;   // 22 tick ≈ 0.37s / 1 tay
const CY_IMG = {};
for (const [k, s] of [['body', 'CY_BODY'], ['armL', 'CY_ARM_L'], ['armR', 'CY_ARM_R'], ['close', 'CY_CLOSE'], ['omg', 'CY_OMG']]) {
  const im = new Image(); im._noMask = true; im.src = 'assets/img/chiyochichi/' + s + '.webp'; CY_IMG[k] = im; }
// vai trái / phải trên ảnh thân (điểm ảnh) · pad = lề 2 bên canvas cho tay dang ra (tools: tách tay theo mép thân, xem docs/notes/memes.md)
const CY_RIG = { pad: 395, L: [89, 405], R: [533, 401], w: 626, h: 1100 };
// 🍜 tay gốc đo trên ảnh (điểm ảnh 1100 cao): vai → đầu ngón tay buông dọc thân · chỗ tay CHUI vào thân (khuất sau thân) · rộng 40 · viền nâu 8.5 · màu
const CY_ARMG = { L: { v: [-68, 375], in: [124, 442] }, R: { v: [72, 379], in: [500, 438] }, w: 40, ol: 8.5, fill: '#fddc5c', line: '#4f1f00', bow: 0.058 };
let cyFx = [];   // vật thể thế giới: vạch tát · mảnh sàn văng · bụi · loé

const _cyU = () => W / 480;
const _cyOk = im => !!(im && im.complete && im.naturalWidth);
const _cyEO = k => { k = Math.max(0, Math.min(1, k)); return 1 - (1 - k) * (1 - k); };
const _cyIO = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
function _cyS(f) { return f._cy || (f._cy = { cd: CY.FIRST, dcd: CY.BIG_FIRST, nw: 0, rest: 0, nds: [], nside: 'L', ult: null, ultDone: false, rot: 0, sw: 0, aL: 0.12, aR: 0.12, hiT: 0 }); }
function _cyFoeOk(o, f) { return o && o.team !== f.team && !o.dead && o.hp > 0 && !(typeof _sdGone === 'function' && _sdGone(o)); }
function _cyFoes(f) { return [...fighters.filter(o => _cyFoeOk(o, f)), ...(typeof _summonFoes === 'function' ? _summonFoes(f.team) : [])]; }
function _cyTarget(f) { let e = null, bd = 1e9; for (const o of _cyFoes(f)) { const d = Math.hypot(o.x - f.x, o.y - f.y) + (fighters.includes(o) ? 0 : 400); if (d < bd) { bd = d; e = o; } } return e; }
function _cyHit(f, o, dmg) { if (fighters.includes(o)) o.takeDamage(dmg, f); else _summonTakeDamage(o, dmg, f); }
function _cyKB(f, o, k) { const a = Math.atan2(o.y - f.y, o.x - f.x), u = _cyU(); o.vx = Math.cos(a) * k * u * 0.6; o.vy = Math.sin(a) * k * u * 0.6; if (fighters.includes(o)) o.stun = Math.max(o.stun || 0, 8); }
// đòn tay mì tầm xa hơn ngưỡng "đòn gần" của _hitReact → bị xếp nhầm đòn xa (chỉ khựng) → ép VĂNG LÙI theo dame như đòn gần (luật anh 15/12, mẫu _jyKnock)
function _cyKnock(u, a, dmg) {
  if (!u || u.dead || u.hp <= 0 || (typeof bossCtx !== 'undefined' && bossCtx) || _hardCC(u) || HR_IMMUNE.has(u.type) || (u._arKbT || 0) > 0) return;
  if ((u.type === 'gigachad' && typeof _gcBig === 'function' && _gcBig(u)) || (u.type === 'berserkcat' && u.hp < u.maxHp * BK_UNSTOP_HP)) return;
  const m = _hrNang(u, Math.min(HR_MAX, 1 + HR_K * dmg)); if (m <= _hitMul(u)) return;
  const sp = Math.max(Math.hypot(u.vx, u.vy), (u.topSpeed || 5) * _soloMoveMul() * 0.5);
  u.vx = Math.cos(a) * sp; u.vy = Math.sin(a) * sp; u._lastAngle = a; u._hrM = m; u._hrT = tick; }
function _cyReach(f, o) { return Math.hypot(o.x - f.x, o.y - f.y) - f.size - (o.size || 20); }
function _cyBusy(f) { const B = f._cy; return !!(B && ((B.nds && B.nds.length) || B.ult)); }   // (lộn người do _cySwim tự lo)
function _cyFlying(f) { const U = f._cy && f._cy.ult; return !!(U && U.t >= CY.U_CLOSE + CY.U_CROUCH && !U.hit); }
// lề sân cho TÂM thân: thân dài ~1.28 size mỗi phía (nằm ngang lúc bơi ngang) → gần chạm cạnh là lộn người đạp chân vào cạnh (anh 12/12)
function _cyBox(f) { const u = _cyU(), s = f.size; return { x0: s * 1.3 + 4 * u, x1: W - s * 1.3 - 4 * u, y0: s * 1.3 + 4 * u, y1: H - s * 1.3 - 4 * u }; }
function _cyClamp(f) { const b = _cyBox(f); if (f.x < b.x0) { f.x = b.x0; f.vx = Math.abs(f.vx || 0) * 0.3; } if (f.x > b.x1) { f.x = b.x1; f.vx = -Math.abs(f.vx || 0) * 0.3; }
  if (f.y < b.y0) { f.y = b.y0; f.vy = Math.abs(f.vy || 0) * 0.3; } if (f.y > b.y1) { f.y = b.y1; f.vy = -Math.abs(f.vy || 0) * 0.3; } }

// ───────── TICK từng con (gọi trong _updateCore — chạy cả lúc choáng). Trả true = đang tự lo vị trí → game bỏ qua đi lại / kẹp tường / đánh thường
function _cyTick(f) { const B = _cyS(f);
  if (f.dead) { f._cyAir = false; return false; }
  if (B.ult) { B.pair = 0; if (f.flash > 0) f.flash--; if (f._hitFl > 0) f._hitFl--; return _cyUltStep(f, B); }   // (game bỏ qua phần còn lại của update → tự giảm loé đỏ trúng đòn, không thì bị tô đỏ suốt cảnh bay)
  _cyClamp(f);
  if ((f._introLock || 0) > 0) return false;
  const hard = (typeof _hardCC === 'function' && _hardCC(f)) || (typeof battleFreezeTimer !== 'undefined' && battleFreezeTimer > 0), cc = hard || (f.stun || 0) > 0;
  if (!B.ultDone && f.hp > 0 && f.hp <= (f.maxHp || 1000) * CY.ULT_K + 1e-6 && !cc && !(typeof koWinner !== 'undefined' && koWinner) && _cyTarget(f)) { _cyUltStart(f, B); return true; }
  if (B.cd > 0) B.cd--; if (B.dcd > 0) B.dcd--; if (B.rest > 0) B.rest--;
  if (B.hiT > 0 && --B.hiT === 0) B.hiAu2 = playSample('cy_howareyou', 0.95);   // "…how are you?" nối sau "Hellooo everynyan"
  if (hard) return false;   // ⛔ khống chế CỨNG: tay mì đang vươn thì ĐỨNG IM (B.nd.t không chạy → hình không đổi), hết khống chế mới chạy tiếp
  if (cc) { for (const N of B.nds) N.miss = true; _cyNdStep(f, B); return false; }   // 💫 choáng thường: tay mì hỏng đòn (không dame), vẫn rút về chứ không đơ giữa chừng
  _cyNdStep(f, B);
  const e = _cyTarget(f); if (!e) return false;
  if (B.dcd <= 0) { B.dcd = CY.BIG_CD; if (f.hp > (f.maxHp || 1000) * (CY.ULT_K + 0.12)) { B.hiAu = playSample('cy_hello', 0.95); B.hiT = 162; } }   // gần ngưỡng chiêu cuối thì thôi nói (không lẫn vào cảnh thiên thạch)   // 🗣️ thỉnh thoảng vừa bơi vừa nói "Hellooo everynyan… how are you?"
  if (B.cd <= 0 && !(B.rest > 0) && !B.turn && (B.pair === 1 || (B.near && _cyReach(f, e) <= f.size * CY.ND_R * 0.95))) _cyNdStart(f, B, e);   // vào ĐÚNG tầm mới quất · luôn quất CẶP 2 tay (tay 1 → tay 2), đứng yên thì quất liên tục
  return false; }

// 🍜 TAY MÌ — logic (vẽ ở _cyNoodleUnder). Điểm chạm = mép địch phía Chiyo, kẹp trong tầm với; trúng rồi thì KHOÁ điểm chạm (địch văng đi, tay rút về từ chỗ đó)
function _cyNdAim(f, N) { const e = N.e; if (!e || e.dead || e.hp <= 0) return;
  const dx = e.x - f.x, dy = e.y - f.y, d = Math.hypot(dx, dy) || 1, er = (e.size || 20) * 0.55, lim = f.size * (1 + CY.ND_R) + er, dd = Math.min(d - er, lim);
  N.cx = f.x + dx / d * dd; N.cy = f.y + dy / d * dd; f._lastFacingLeft = dx < 0; }
function _cyNdStart(f, B, e) { const side = B.nside || 'L'; B.nside = side === 'L' ? 'R' : 'L';
  const arc = B.pair === 1 ? -1 : 1; B.pair = B.pair === 1 ? 0 : 1;   // 2 tay quất từ 2 HƯỚNG: tay 1 vòng PHÍA TRÊN, tay 2 vòng PHÍA DƯỚI
  const N = { side, arc, t: 0, e, hit: false, a0: (side === 'L' ? B.aL : B.aR) ?? 0.15 }; _cyNdAim(f, N); B.nds.push(N); B.cd = CY.ND_CD;
  if (++B.nw >= CY.ND_N) { B.nw = 0; B.rest = CY_ND_T + CY.ND_REST; }   // ⏸️ (anh 20/12) đủ 10 quật (5 cặp) → nghỉ 3s tính từ lúc tay cuối rút về
  playSample('cy_stretch', 0.5, 0.3); }
function _cyNdStep(f, B) { if (!B.nds.length) return; f.vx *= 0.6; f.vy *= 0.6;   // đứng lại tại chỗ
  for (const N of B.nds) { N.t++;
    if (!N.hit) _cyNdAim(f, N);
    if (N.t === CY.ND_W + CY.ND_E) { N.hit = true; const e = N.e;
      if (!N.miss && e && !e.dead && e.hp > 0 && !(typeof _sdGone === 'function' && _sdGone(e)) && _cyReach(f, e) <= f.size * CY.ND_R * 1.1) {
        const a = Math.atan2(e.y - f.y, e.x - f.x); _cyHit(f, e, CY.ND_DMG); if (fighters.includes(e)) _cyKnock(e, a, CY.ND_DMG);
        playSample('cy_whip', 0.6, 0.28); addShake(2, 4); cyFx.push({ k: 'slapfx', x: N.cx, y: N.cy, a, t: 0, T: 9 }); } } }
  B.nds = B.nds.filter(N => N.t < CY_ND_T); }

// 🏊 BƠI NHƯ TRONG HỒ (anh 12/12): ĐẦU HƯỚNG THEO CHIỀU BƠI (bơi xuống thì chúi đầu xuống). Mỗi sải: 2 tay duỗi qua đầu → QUẠT mạnh xuống 2 bên
//    → người VỌT tới 1 đoạn theo hướng đầu → thu tay → lướt trôi chậm dần (tay duỗi thẳng cho thuôn) → sải tiếp. Đổi hướng chủ yếu lúc lướt.
//    Gần tới cạnh: LỘN NGƯỜI quay đầu rồi 2 chân ĐẠP vào cạnh bật đi hướng khác. Vào tầm TRUNG với địch: thôi sải, đứng thẳng lên (tay mì).
const _cyAng = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
function _cySwim(f) { const B = _cyS(f), u = _cyU(), s = f.size;
  if (B.hd == null) B.hd = f.team ? Math.PI : 0;
  if (_cyBusy(f)) { f.vx *= 0.6; f.vy *= 0.6; f.x += f.vx; f.y += f.vy; _cyClamp(f); return; }
  const top = (f.topSpeed || 5) * (typeof _soloMoveMul === 'function' ? _soloMoveMul() : 1), b = _cyBox(f);
  const e = _cyTarget(f); let tx = W / 2 + Math.cos(tick * 0.01) * W * 0.25, ty = H / 2 + Math.sin(tick * 0.013) * H * 0.25, near = false;
  let edge = 0, ux = 0, uy = 0;
  if (e) { const d = Math.hypot(e.x - f.x, e.y - f.y) || 1; edge = d - s - (e.size || 20); ux = (e.x - f.x) / d; uy = (e.y - f.y) / d; tx = e.x; ty = e.y;
    near = edge <= s * CY.ND_R * (B.near ? 1.25 : 0.75); f._lastFacingLeft = e.x < f.x;
    if (B.rest > 0) { near = false; tx = f.x + (f.x - e.x) * 4; ty = f.y + (f.y - e.y) * 4; } }   // ⏸️ (anh 20/12 tối) đang hồi chiêu: mục tiêu = phía XA địch (đạp cạnh / lái đầu đều nghiêng ra xa)   // ⏸️ đang nghỉ 3s giữa 2 tràng tay mì: BƠI BÌNH THƯỜNG theo hướng đầu, tới cạnh thì lộn người đạp cạnh (anh 20/12: không lái ra giữa sân, không đứng im cạnh địch)   // vào tầm TRUNG thì đứng thẳng · có TRỄ: địch bị quất lùi ra 1 chút vẫn đứng (không lật người bơi lại)
  B.near = near;
  // ↩️ lộn người đạp cạnh
  if (B.turn) { const T = B.turn; T.t++; f.vx *= 0.82; f.vy *= 0.82;
    B.hd = T.a0 + _cyAng(T.a0, T.a1) * _cyEO(Math.min(1, T.t / (CY.SW_TURN * 0.55)));
    if (T.t === Math.round(CY.SW_TURN * 0.55)) { B.hd = T.a1; f.vx = Math.cos(T.a1) * top * CY.SW_KICK; f.vy = Math.sin(T.a1) * top * CY.SW_KICK; B.sw = CY.SW_REC; B.kick = 10;   // 🦶 đạp cạnh: bật đi
      _cyDust(f.x - Math.cos(T.a1) * s * 1.2, f.y - Math.sin(T.a1) * s * 1.2, 5, 0.8); }
    if (T.t >= CY.SW_TURN) B.turn = null;
    { const sp = Math.hypot(f.vx, f.vy), vm = top * CY.SW_VMAX; if (sp > vm) { f.vx *= vm / sp; f.vy *= vm / sp; } }   // cú đạp cũng không vượt trần tốc bơi
    f.x += f.vx; f.y += f.vy; _cyClamp(f); return; }
  const hx = Math.cos(B.hd), hy = Math.sin(B.hd);
  // sắp đâm cạnh theo hướng đầu → bắt đầu lộn người (hướng mới = dội khỏi cạnh, lệch về phía địch)
  const wall = (hx < -0.3 && f.x < b.x0 + s * 0.35) ? [1, 0] : (hx > 0.3 && f.x > b.x1 - s * 0.35) ? [-1, 0] : (hy < -0.3 && f.y < b.y0 + s * 0.35) ? [0, 1] : (hy > 0.3 && f.y > b.y1 - s * 0.35) ? [0, -1] : null;
  if (wall && !near) { const dt = hx * wall[0] + hy * wall[1], rx = hx - 2 * dt * wall[0], ry = hy - 2 * dt * wall[1], ta = Math.atan2(ty - f.y, tx - f.x);
    let a1 = Math.atan2(ry, rx); const toT = _cyAng(a1, ta); if (Math.cos(ta - Math.atan2(wall[1], wall[0])) > 0) a1 += toT * 0.6;   // địch ở phía trong sân → bẻ hướng về phía địch
    B.turn = { t: 0, a0: B.hd, a1 }; return; }
  // 🦶 chạm VẬT THỂ (meme khác, quân triệu hồi) theo hướng đầu → lộn người, đạp chân vào nó, bơi hướng khác (anh 20/12)
  if (!near) for (const o of [...fighters.filter(o => o !== f && !o.dead && o.hp > 0 && !(typeof _sdGone === 'function' && _sdGone(o))), ...(typeof _summonFoes === 'function' ? _summonFoes(f.team) : [])]) {
    const dx = f.x - o.x, dy = f.y - o.y, d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d, dt = hx * nx + hy * ny;
    if (d < s * 1.15 + (o.size || 20) && dt < -0.3) { B.turn = { t: 0, a0: B.hd, a1: Math.atan2(hy - 2 * dt * ny, hx - 2 * dt * nx) }; return; } }
  // lái đầu về phía muốn tới: chủ yếu lúc lướt, đang quạt tay thì lái ít
  const ph = (B.sw = (B.sw || 0) + 1) % CY.SW_P, want = Math.atan2(ty - f.y, tx - f.x);
  void want;   // 🏊 (anh 20/12) KHÔNG lái đầu: bơi thẳng theo hướng đang bơi, chỉ đổi hướng khi chạm cạnh / chạm vật thể (đạp chân bật đi) — như bơi lội thật
  if (B.rest > 0 && e) B.hd += Math.max(-1, Math.min(1, _cyAng(B.hd, want) / 0.6)) * (ph < CY.SW_PWR ? 0.02 : 0.045);   // ⏸️ (anh 20/12 tối) ĐANG HỒI CHIÊU: có XU HƯỚNG bơi xa khỏi địch (lái đầu dần ra xa, chủ yếu lúc lướt)
  if (near) { B.sw = CY.SW_REC; f.vx *= 0.88; f.vy *= 0.88; if (edge > s * CY.ND_R * 0.6) { f.vx += ux * top * 0.07; f.vy += uy * top * 0.07; } }   // vào tầm trung: thôi sải, ĐỨNG THẲNG · địch lùi xa thì lướt nhẹ tới (vẫn đứng)
  else if (ph < CY.SW_PWR) { const k = CY.SW_THR * top * Math.sin(Math.PI * ph / CY.SW_PWR); f.vx += Math.cos(B.hd) * k; f.vy += Math.sin(B.hd) * k; }   // 💦 quạt tay: vọt tới theo hướng đầu
  f.vx *= CY.SW_DRAG; f.vy *= CY.SW_DRAG;
  { const sp = Math.hypot(f.vx, f.vy); if (sp > 0.01) { const va = Math.atan2(f.vy, f.vx), na = va + _cyAng(va, B.hd) * 0.08; f.vx = Math.cos(na) * sp; f.vy = Math.sin(na) * sp; } }   // nước ghì thân trôi theo hướng đầu
  { const sp = Math.hypot(f.vx, f.vy), vm = top * CY.SW_VMAX; if (sp > vm) { f.vx *= vm / sp; f.vy *= vm / sp; } }   // 🏊 (anh 20/12) tốc bơi NGANG meme đi bộ thường: chặn trần cú vọt (trung bình ≈ tốc meme thường)
  if (B.kick > 0) B.kick--;
  f.x += f.vx; f.y += f.vy; _cyClamp(f); }
// góc tay bơi (rad, 0 = buông dọc thân, π = duỗi thẳng qua đầu): lướt = duỗi qua đầu · quạt = quét mạnh xuống 2 bên · thu tay = đưa lên lại
function _cySwimArm(B) { if (B.near) return 0.15; if (B.turn) return 1.6; const ph = (B.sw || 0) % CY.SW_P;
  if (ph < CY.SW_PWR) return 2.75 - 2.6 * _cyEO(ph / CY.SW_PWR);
  if (ph < CY.SW_REC) return 0.15 + 2.6 * Math.sin((ph - CY.SW_PWR) / (CY.SW_REC - CY.SW_PWR) * Math.PI / 2);
  return 2.75; }

// ☄️ I WISH I WERE A BIRD
function _cyUltStart(f, B) { B.ult = { t: 0, x0: f.x, y0: f.y, rise: 0, sx: 0, sy: 0, e: _cyTarget(f), brk: false, hit: false };
  B.ultDone = true; B.nds = []; B.turn = null; B.hiT = 0; for (const a of [B.hiAu, B.hiAu2]) { try { if (a) a.pause(); } catch (e) {} } f._cyAir = true; f.vx = 0; f.vy = 0; playSample('cy_omg', 1.0); }   // 🔇 ngắt câu Hello đang nói dở — không lẫn vào chiêu thiên thạch (anh 12/12)
function _cyUltStep(f, B) { const U = B.ult; U.t++; const t = U.t, u = _cyU(); f.vx = 0; f.vy = 0;
  const T1 = CY.U_CLOSE, T2 = T1 + CY.U_CROUCH, T3 = T2 + CY.U_UP, T4 = T3 + CY.U_TOP, T5 = T4 + CY.U_DOWN;
  if (U.hit) { B.rot *= 0.75; if (t >= U.end) { B.ult = null; B.rot = 0; return false; } return true; }
  f._cyAir = true;
  if (t === T2) { const vh = ((typeof _viewH !== 'undefined' && _viewH) || H) / Math.max(0.5, (typeof _camZ !== 'undefined' && _camZ) || 1);
    U.rise = U.y0 + vh * 3.4; playSample('se_whoosh_fast', 0.7, 0.45); playSample('cy_bird', 1.0); addShake(5, 7); _cyDust(f.x, f.y + f.size, 6, 1.2); }   // "I wish I were a bird!" nói trong lúc bay lên + dừng (giọng hết ~3.45s = đúng lúc bắt đầu rơi)
  if (t > T2 && t <= T3) { const k = (t - T2) / CY.U_UP; f.y = U.y0 - U.rise * (1 - Math.pow(1 - k, 2.2));   // phóng vút rồi chậm dần tới đỉnh (rất cao)
    if (!U.brk && f.y < f.size * 0.2) { U.brk = true;   // 💥 xuyên viền trên sân
      const N = (typeof GC_EDGE_N !== 'undefined' ? GC_EDGE_N : 10), i0 = Math.max(0, Math.min(N - 1, Math.floor(f.x / (W / N))));
      if (typeof _gcEdgeBreak === 'function') for (const i of [i0 - 1, i0, i0 + 1]) if (i >= 0 && i < N) _gcEdgeBreak('t', i, f, i !== i0);
      for (let j = 0; j < 9; j++) cyFx.push({ k: 'chunk', i: j + 3, x: f.x + (_skH(j * 3.1 + 1) - 0.5) * f.size * 1.6, y: 0, vx: (_skH(j * 5.3 + 2) - 0.5) * 7 * u, vy: -(4 + _skH(j * 7.7 + 3) * 6) * u, g: 0.32 * u, rot: _skH(j) * 6, vr: (_skH(j * 2.2) - 0.5) * 0.4, sz: (10 + _skH(j * 9.1) * 12) * u, t: 0, T: 60 });
      addShake(8, 10); } }
  if (t > T3 && t <= T4) { const k = (t - T3) / CY.U_TOP; B.rot = Math.PI * _cyEO(Math.max(0, (k - 0.55) / 0.45)); f.y = U.y0 - U.rise + Math.sin(k * Math.PI) * f.size * 0.15; }   // dừng trên đỉnh 0.75s: lật đầu chúi xuống
  if (t === T4) { U.sx = f.x; U.sy = f.y; playSample('cy_skyfall', 1.0); }   // 🔊 tiếng rơi từ trên cao (anh gửi 12/12, tách từ 'Kaido jumps from the sky', đã lọc tạp âm) — dài đúng 0.83s = cú lao, hết đúng lúc đâm
  if (t > T4 && t <= T5) { const e = (U.e && !U.e.dead) ? U.e : _cyTarget(f); if (e) { U.e = e; U.tx = e.x; U.ty = e.y - f.size * 0.2; }
    const tx = U.tx ?? U.x0, ty = U.ty ?? U.y0, k = Math.pow((t - T4) / CY.U_DOWN, 2.6);   // lao xuống: gia tốc từ chậm tới rất nhanh
    f.x = U.sx + (tx - U.sx) * k; f.y = U.sy + (ty - U.sy) * k;
    let ph = Math.atan2(tx - U.sx, -(ty - U.sy)); if (ph < 0) ph += Math.PI * 2; B.rot = Math.PI + (ph - Math.PI) * Math.min(1, (t - T4) / 6); }
  if (t === T5) _cyImpact(f, B, U);
  return true; }
function _cyImpact(f, B, U) { const u = _cyU(); U.hit = true; U.end = U.t + 14; f._cyAir = false;
  const bx = _cyBox(f); f.x = Math.max(bx.x0, Math.min(bx.x1, f.x)); f.y = Math.max(bx.y0, Math.min(bx.y1, f.y));
  const R = f.size * 2.4;
  for (const o of _cyFoes(f)) { if (Math.hypot(o.x - f.x, o.y - f.y) < R + (o.size || 20)) { _lcProjHit = o.type === 'loooongcat'; try { _cyHit(f, o, CY.ULT_DMG); } finally { _lcProjHit = false; }   // ☄️ (anh 24/12) rơi từ TRÊN TRỜI xuống → thân rắn Long Cat nằm dưới sàn KHÔNG đỡ được (các đòn khác vẫn bị thân chặn)
    _cyKB(f, o, 18); if (fighters.includes(o)) o.stun = Math.max(o.stun || 0, 24); } }
  f.hp = 1;   // 🩸 đâm xong còn đúng 1 máu (anh 12/12)
  const fy = f.y + f.size * 0.9, sd = 6 * ((U.t * 7 + Math.round(f.x)) % 97) + ((Math.round(f.y) & 1) ? 3 : 5);
  if (typeof _fdAdd === 'function') _fdAdd('pit', f.x, fy, W * 0.17, sd, FD_LON);   // 🪨 vỡ 1 MẢNG LỚN: pit Blender to (pit_41 / pit_72)
  for (let j = 0; j < 14; j++) { const a = _skH(j * 4.3 + U.t) * Math.PI * 2, v = (3 + _skH(j * 6.1 + 5) * 5) * u;
    cyFx.push({ k: 'chunk', i: j, x: f.x + Math.cos(a) * f.size * 0.6, y: fy + Math.sin(a) * f.size * 0.3, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.5 - (4 + _skH(j * 8.8) * 5) * u, g: 0.34 * u, rot: _skH(j * 1.7) * 6, vr: (_skH(j * 3.9) - 0.5) * 0.5, sz: (11 + _skH(j * 2.6) * 15) * u, t: 0, T: 54, floor: fy + Math.sin(a) * f.size * 0.6 }); }
  _cyDust(f.x, fy, 12, 1.8); cyFx.push({ k: 'flash', t: 0, T: 9 });
  addShake(16, 22); playSample('cy_skyslam', 1.0); playSample('se_rock_break', 0.45, 0.5); }   // 🔊 tiếng va chạm khi rơi từ trên cao (cùng file anh gửi)
function _cyDust(x, y, n, s) { const u = _cyU(); for (let j = 0; j < n; j++) { const a = (j / n) * Math.PI * 2 + _skH(j + x) * 0.5; cyFx.push({ k: 'dust', x, y, vx: Math.cos(a) * (1.2 + _skH(j * 3 + y)) * s * u, vy: Math.sin(a) * 0.45 * (1.2 + _skH(j * 5 + x)) * s * u, r: (8 + _skH(j * 7) * 6) * s * u, t: 0, T: 30 + (j % 3) * 6 }); } }

// ───────── THẾ GIỚI (mỗi tick trước _bounceFighters)
function _cyWorldTick() {
  for (let i = cyFx.length - 1; i >= 0; i--) { const p = cyFx[i]; p.t++;
    if (p.k === 'chunk') { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.rot += p.vr; if (p.floor != null && p.y > p.floor && p.vy > 0) { p.y = p.floor; p.vy *= -0.25; p.vx *= 0.6; p.vr *= 0.5; } }
    else if (p.k === 'dust') { p.x += p.vx; p.y += p.vy; p.vx *= 0.92; p.vy *= 0.92; }
    if (p.t >= p.T) cyFx.splice(i, 1); } }

// ───────── HÌNH: canvas tư thế (thân + 2 tay xoay quanh vai), dựng lại khi góc tay đổi
const CY_CV_H = 700;   // chiều cao canvas tư thế (điểm ảnh)
function _cyArms(f) { const B = f._cy; if (!B) return [0.12, 0.12];
  if (typeof _hardCC === 'function' && _hardCC(f)) return [B.aL, B.aR];   // ⛔ khống chế cứng: tay đứng im
  let aL, aR; const ez = (c, g) => (c ?? 0.15) + (g - (c ?? 0.15)) * 0.35;
  if (B.ult) { const T2 = CY.U_CLOSE + CY.U_CROUCH, T3 = T2 + CY.U_UP; aL = aR = (B.ult.t > T2 && B.ult.t <= T3) ? 0.3 : B.ult.t > T3 ? ((B.rot || 0) > 0.8 ? 2.7 : 0.55 + 0.35 * Math.sin(B.ult.t * 0.2)) : 0.12; }   // trên đỉnh: phẩy tay lơ lửng lúc nói · lật đầu: giơ tay quá đầu (lặn)   // phóng lên: tay khép · trên đỉnh + lao xuống: tay giơ quá đầu (lặn)
  else if (B.nds.length) { const on = B.nds.map(N => N.side).join('');   // 🍜 tay đang vươn vẽ riêng (_cyNoodleUnder) · tay RẢNH dang nhẹ ra (thế thủ) cho tay mì từ sau lưng vươn qua không trùng chỗ
    aL = B.fL = ez(B.fL, on.includes('R') ? 0.7 : 0.15); aR = B.fR = ez(B.fR, on.includes('L') ? 0.7 : 0.15); }
  else { const g = _cySwimArm(B); if (B.near) { aL = B.fL = ez(B.fL, g); aR = B.fR = ez(B.fR, g); } else { aL = aR = g; B.fL = B.fR = g; } }   // đứng giữa 2 cú quất: tay hạ về mượt
  B.aL = aL; B.aR = aR; return [aL, aR]; }
function _cyFrame(f) { const B = _cyS(f), [aL, aR] = _cyArms(f), bd = CY_IMG.body;
  if (!_cyOk(bd) || !_cyOk(CY_IMG.armL) || !_cyOk(CY_IMG.armR)) return bd;
  const q = a => Math.round(a / 0.06) * 0.06, hid = B.ult ? '' : B.nds.map(N => N.side).join(''), key = q(aL) + '|' + q(aR) + '|' + hid, P = CY_RIG.pad, sc = CY_CV_H / bd.naturalHeight;
  let cv = B.cv;
  if (!cv) { cv = B.cv = document.createElement('canvas'); cv.width = Math.round((bd.naturalWidth + P * 2) * sc); cv.height = CY_CV_H;
    cv._noMask = true; cv.complete = true; cv.naturalWidth = cv.width; cv.naturalHeight = cv.height; cv._crop = { sx: 0, sy: 0, sw: cv.width, sh: cv.height }; cv._byH = 1; B.cvKey = ''; }
  if (B.cvKey === key) return cv;
  B.cvKey = key; for (const k of ['_olCache', '_sil', '_tintC', '_soulPale', '_slowTint', '_iceTint', '_wcXr', '_wcGl', '_scEvil', '_vbS']) delete cv[k];   // cache theo ảnh → dựng lại theo dáng mới
  const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(sc, 0, 0, sc, P * sc, 0);
  const arm = (im, sh, a, sgn) => { g.save(); g.translate(sh[0], sh[1]); g.rotate(sgn * q(a)); g.drawImage(im, -sh[0], -sh[1]); g.restore(); };   // ảnh tay cùng khổ ảnh thân → xoay quanh vai
  if (!hid.includes('R')) arm(CY_IMG.armR, CY_RIG.R, aR, -1); if (!hid.includes('L')) arm(CY_IMG.armL, CY_RIG.L, aL, 1);   // tay vẽ trước, thân đè lên chỗ vai → chỗ nối kín
  g.drawImage(bd, 0, 0);
  return cv; }
// [scaleX, scaleY, offX, offY, rot]
function _cyPose(f) { const B = f._cy, s = f.size; if (!B) return null;
  const frz = typeof _hardCC === 'function' && _hardCC(f);
  const ph = (B.sw || 0) % CY.SW_P, push = ph < CY.SW_PWR ? Math.sin(Math.PI * ph / CY.SW_PWR) : 0;
  // 🏊 thân xoay ĐẦU THEO HƯỚNG BƠI (đầu ảnh = phía trên → góc xoay = hướng + 90°) · đứng thẳng khi tát / lướt vả / sát địch · mượt dần
  if (!frz) { const up = B.nds.length || B.near, tg = up ? 0 : (B.hd ?? 0) + Math.PI / 2; B.prot = (B.prot ?? tg) + _cyAng(B.prot ?? tg, tg) * (B.turn ? 0.4 : B.nds.length ? 0.3 : 0.2); }
  let sx = 1 - 0.06 * push, sy = 1 + 0.08 * push, ox = 0, oy = 0, rot = B.prot || 0;   // quạt tay: thân thuôn dài ra
  if ((B.kick || 0) > 0) { const k = B.kick / 10; sx = 1 + 0.1 * k; sy = 1 - 0.14 * k; }   // đạp cạnh: thân dồn lại rồi bật
  if (frz) { sx = 1; sy = 1; }
  if (!B.ult) for (const N of B.nds) { if (N.cx == null) continue; const ev = _cyNdEnv(N.t), fl = !!(f._lastSprite && f._lastSprite.fl), aim = Math.atan2(N.cy - f.y, N.cx - f.x);   // 🍜 tay nào quất thì thân NGHIÊNG NHẸ về bên tay đó (bên trái / phải THẬT trên màn, tính cả lật ảnh) + nhún nhẹ về phía địch
    rot += (N.side === 'L' ? -1 : 1) * (fl ? -1 : 1) * 0.13 * ev; ox += Math.cos(aim) * s * 0.08 * ev; oy += Math.sin(aim) * s * 0.05 * ev; }
  const U = B.ult;
  if (U) { const T1 = CY.U_CLOSE, T2 = T1 + CY.U_CROUCH, T3 = T2 + CY.U_UP;
    oy = 0; rot = B.rot || 0;
    if (U.t > T1 && U.t <= T2) { const k = (U.t - T1) / CY.U_CROUCH; sx = 1 + 0.12 * k; sy = 1 - 0.16 * k; }
    else if (U.t > T2 && U.t <= T3) { const k = 1 - (U.t - T2) / CY.U_UP; sx = 1 - 0.14 * k; sy = 1 + 0.2 * k; }   // phóng: kéo dài thân, chậm dần thì tròn lại
    else if (U.hit && U.t <= U.end) { const k = (U.end - U.t) / 14; sx = 1 + 0.22 * k; sy = 1 - 0.25 * k; } }
  return [sx, sy, ox, oy, rot]; }

// 🍜 độ "nhún" thân theo nhịp tay mì: co lấy đà (−0.35) → quất (1) → giữ → rút tay về 0
function _cyNdEnv(t) { const W1 = CY.ND_W, E1 = W1 + CY.ND_E, H1 = E1 + CY.ND_H;
  if (t <= W1) return -0.35 * _cyEO(t / W1); if (t <= E1) return -0.35 + 1.35 * _cyEO((t - W1) / CY.ND_E); if (t <= H1) return 1; return 1 - _cyIO((t - H1) / CY.ND_B); }
// 🍜 VẼ TAY MÌ — gọi trong lượt vẽ thân, NGAY TRƯỚC khi vẽ ảnh thân (ctx = phép biến đổi thật của thân: dời / nhún / xoay / lật) → tay nằm DƯỚI thân,
//   chỗ vai chui vào thân bị thân che kín. Vẽ trong toạ độ ẢNH GỐC (1100 cao) → đúng cỡ tay gốc ở mọi cỡ / lật / nghiêng.
//   Tay = đa giác bám đường cong: viền ngoài (viền trắng / màu đội như sticker) → viền nâu → ruột vàng, đầu tay tròn. Hình chỉ phụ thuộc N.t → bị khống chế là đứng im.
function _cyNoodleUnder(f, img, dw, dh) { const B = f._cy; if (!B || B.ult || f.dead || !B.nds.length || !f._cyWxf || !img || !img.width) return;
  for (const N of B.nds) if (N.cx != null) _cyNoodle1(f, N, img, dw, dh); }
function _cyNoodle1(f, N, img, dw, dh) {
  const P = CY_RIG.pad, sc = CY_CV_H / CY_RIG.h, kx = sc * dw / img.width, ky = sc * dh / img.height;
  ctx.save(); ctx.transform(kx, 0, 0, ky, -dw / 2 + P * kx, -dh / 2);
  let Mi; try { Mi = ctx.getTransform().inverse(); } catch (e) { ctx.restore(); return; }
  const toI = (x, y) => { const d = f._cyWxf.transformPoint(new DOMPoint(x, y)); return Mi.transformPoint(d); };
  const G = CY_ARMG, A = G[N.side], S0 = CY_RIG[N.side], sg = N.side === 'L' ? 1 : -1, T = toI(N.cx, N.cy), t = N.t;
  const W1 = CY.ND_W, E1 = W1 + CY.ND_E, H1 = E1 + CY.ND_H;
  const L0 = Math.hypot(A.v[0], A.v[1]), restAng = a => { a *= sg; return Math.atan2(A.v[0] * Math.sin(a) + A.v[1] * Math.cos(a), A.v[0] * Math.cos(a) - A.v[1] * Math.sin(a)); };   // góc tay gốc khi xoay a quanh vai (như canvas)
  const aT = Math.atan2(T.y - S0[1], T.x - S0[0]), D = Math.max(L0 * 0.8, Math.hypot(T.x - S0[0], T.y - S0[1]));
  const lerpA = (a, b, k) => a + _cyAng(a, b) * k, a0 = restAng(N.a0), a1 = restAng(0.15), aW = lerpA(a0, aT, 0.35);
  let ang, len, amp, arc;
  if (t <= W1) { const k = _cyEO(t / W1); ang = lerpA(a0, aT, 0.35 * k); len = L0 * (1 - 0.15 * k); amp = 0; arc = 0.2 * k; }                       // co tay lấy đà, hướng dần về địch
  else if (t <= E1) { const k = (t - W1) / CY.ND_E, e = 1 - Math.pow(1 - k, 3); ang = lerpA(aW, aT, _cyEO(k * 1.6)); len = L0 * 0.85 + (D * 1.06 - L0 * 0.85) * e; amp = 0.06 * (1 - k) + 0.02; arc = 0.2 + 0.12 * Math.sin(Math.PI * Math.min(1, k * 1.4)) - 0.27 * k; }   // quất VÒNG CUNG (trên / dưới) rồi duỗi thẳng lúc chạm   // VƯƠN vút (vượt 6%) · sóng mì chạy dọc tay
  else if (t <= H1) { const k = (t - E1) / CY.ND_H; ang = aT; len = D * (1.06 - 0.06 * _cyEO(k)); amp = 0.04 * (1 - k); arc = 0.05 * (1 - k); }                     // nảy lại đúng điểm chạm
  else { const k = (t - H1) / CY.ND_B; ang = lerpA(aT, a1, _cyIO((k - 0.35) / 0.65)); len = D + (L0 - D) * _cyIO(k); amp = 0.1 * Math.sin(Math.PI * k); arc = -0.08 * Math.sin(Math.PI * k); }   // RÚT về lượn sóng → buông dọc thân
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy * sg, ny = dx * sg;   // pháp tuyến hướng RA NGOÀI thân khi buông (tay L / R ngược nhau)
  const up0 = toI(f.x, f.y), up1 = toI(f.x, f.y - 10), arcS = ((up1.x - up0.x) * nx + (up1.y - up0.y) * ny) >= 0 ? 1 : -1;   // phía "TRÊN màn hình" so với tay
  const n = Math.max(14, Math.min(48, Math.round(len / 22))), bow = G.bow * Math.min(1, L0 / len) * len + arc * (N.arc || 1) * arcS * len, wv = amp * len, ph = t * 0.95;
  const C = [[A.in[0], A.in[1]]];   // bắt đầu TRONG thân (khuất)
  for (let i = 0; i <= n; i++) { const s = i / n, sn = Math.sin(Math.PI * s), lat = bow * sn + wv * sn * Math.sin(Math.PI * 2 * 1.25 * s - ph);
    C.push([S0[0] + dx * len * s + nx * lat, S0[1] + dy * len * s + ny * lat]); }
  const wMid = G.w * Math.max(0.85, Math.min(1, Math.sqrt(L0 / len)));   // kéo dài thì thon lại (mì căng)
  const wAt = i => i === 0 ? wMid : wMid * (0.42 + 0.58 * _cyIO(Math.min(1, ((i - 1) / n) * len / 70)));   // chỗ vai thuôn nhọn như tay gốc
  const tube = (extra) => { const Lp = [], Rp = [];
    for (let i = 0; i < C.length; i++) { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1, hw = Math.max(0.5, wAt(i) / 2 + extra);
      Lp.push([C[i][0] - ty / tl * hw, C[i][1] + tx / tl * hw]); Rp.push([C[i][0] + ty / tl * hw, C[i][1] - tx / tl * hw]); }
    const e = C[C.length - 1], p = C[C.length - 2], ta = Math.atan2(e[1] - p[1], e[0] - p[0]), r = wAt(C.length - 1) / 2 + extra;
    ctx.beginPath(); ctx.moveTo(Lp[0][0], Lp[0][1]); for (const q of Lp) ctx.lineTo(q[0], q[1]);
    ctx.arc(e[0], e[1], r, ta + Math.PI / 2, ta - Math.PI / 2, true);   // đầu tay tròn
    for (let i = Rp.length - 1; i >= 0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]); ctx.closePath(); ctx.fill(); };
  const solo = typeof MEME_RIM_SOLO !== 'undefined' && MEME_RIM_SOLO && !((typeof duoCtx !== 'undefined' && duoCtx) || (typeof ffa3Ctx !== 'undefined' && ffa3Ctx));
  const mir = typeof _rimMirror === 'function' && _rimMirror(f);   // 🪞 2 Chiyo đấu nhau: viền tay mì cùng màu đội với viền thân
  const rim = (solo ? (mir ? Math.max(2, f.size * 0.06) : Math.max(1, f.size * 0.022)) : Math.max(1.2, f.size * 0.036) * 2.4) / kx;   // viền sticker (đơn vị ảnh)
  ctx.fillStyle = solo && !mir ? 'rgba(255,255,255,0.92)' : (typeof _teamColor === 'function' ? _teamColor(f.team) : '#fff'); tube(rim);
  ctx.fillStyle = G.line; tube(0);
  ctx.fillStyle = G.fill; tube(-G.ol);
  ctx.restore(); }

// ───────── VẼ vỏ lửa thiên thạch (gọi trong lượt vẽ của chính Chiyo-chichi, trước thân — vẽ ở lượt "dưới meme" chung bị trễ 1 nhịp lúc lao nhanh)
function _cyDrawUnder() {}
function _cyMeteorDraw(f) { f._cyWxf = ctx.getTransform();   // 🍜 phép biến đổi THẾ GIỚI của khung này (tay mì đổi toạ độ sân → toạ độ ảnh thân)
  const B = f._cy, U = B && B.ult; if (!U || f.dead) return;
  const T3 = CY.U_CLOSE + CY.U_CROUCH + CY.U_UP, T4 = T3 + CY.U_TOP, T5 = T4 + CY.U_DOWN;
  let a = 0; if (U.t > T4 - 14 && U.t <= T5) a = Math.min(1, (U.t - (T4 - 14)) / 14); else if (U.hit) a = Math.max(0, 1 - (U.t - T5) / 5);   // lửa bùng cuối lúc dừng trên đỉnh
  if (a <= 0) return;
  // 🔥 (anh 20/12 khuya: "tia lửa mượt hơn, không gãy" — sheet lửa nhọn đổi khung giật, nhìn gãy) VỎ LỬA VẼ BẰNG CODE: 1 khối lửa giọt nước liền mạch
  //    (đầu tròn ôm đầu Chiyo → đuôi thon dài), mép gợn sóng CHẠY TRÔI về sau theo tick (mượt từng nhịp, không đổi khung), 3 lớp đỏ → cam → vàng trắng + vài đốm lửa bay ngược.
  const s = f.size, r0 = B.rot || 0, dir = r0 - Math.PI / 2, ph = tick;
  const kd = U.t > T4 ? Math.min(1, (U.t - T4) / CY.U_DOWN) : 0, Lt = s * (3.4 + 3.6 * Math.min(1, kd * 1.4)) * (0.55 + 0.45 * a);   // lao càng nhanh đuôi càng dài
  const cx = f.x + Math.sin(r0) * s * 0.55, cy = f.y - Math.cos(r0) * s * 0.55, R = s * 0.92;
  const flame = (sc, ls, sh) => { const r = R * sc, L = Lt * ls, n = 28;   // sc = độ to lớp · ls = độ dài lớp · sh = lệch pha gợn
    const half = (t, sg) => r * Math.pow(1 - t, 0.85) * (1 + 0.14 * Math.sin(t * 8.5 - ph * 0.32 + sh + sg * 1.7) + 0.07 * Math.sin(t * 19 - ph * 0.55 + sh * 2 + sg));
    ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false);   // đầu tròn phía trước
    for (let i = 0; i <= n; i++) { const t = i / n; ctx.lineTo(-L * t, half(t, 1)); }
    for (let i = n; i >= 0; i--) { const t = i / n; ctx.lineTo(-L * t, -half(t, -1)); }
    ctx.closePath(); return L; };
  ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy); ctx.rotate(dir);
  for (const [sc, ls, sh, c0, c1, al] of [[1, 1, 0, '#ff3d17', 'rgba(255,61,23,0)', 0.88], [0.74, 0.78, 2.1, '#ff9416', 'rgba(255,148,22,0)', 0.95], [0.48, 0.52, 4.3, '#fff1a6', 'rgba(255,241,166,0)', 1]]) {
    const L = Lt * ls, g = ctx.createLinearGradient(0, 0, -L, 0); g.addColorStop(0, c0); g.addColorStop(0.55, c0); g.addColorStop(1, c1);
    ctx.globalAlpha = a * al; ctx.fillStyle = g; flame(sc, ls, sh); ctx.fill(); }
  ctx.globalAlpha = a * 0.9; ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.ellipse(-R * 0.05, 0, R * 0.42, R * 0.3, 0, 0, Math.PI * 2); ctx.fill();   // lõi trắng nóng ở đầu
  ctx.fillStyle = '#ffd35a';   // đốm lửa trôi ngược về đuôi (vị trí băm theo số thứ tự + tick, không Math.random)
  for (let j = 0; j < 12; j++) { const sp = 0.018 + 0.014 * _skH(j * 2.3 + 1), t = ((ph * sp + _skH(j * 4.1 + 7)) % 1), x = -Lt * (0.15 + 0.95 * t), y = (_skH(j * 6.7 + 3) - 0.5) * R * 1.8 * (1 - t * 0.5);
    ctx.globalAlpha = a * (1 - t) * 0.9; ctx.beginPath(); ctx.arc(x, y, s * (0.07 + 0.05 * _skH(j * 9.3)) * (1 - t * 0.6), 0, Math.PI * 2); ctx.fill(); }
  ctx.restore(); }

// ───────── VẼ trên meme: vạch tát · mảnh sàn · bụi
function _cyDrawOver() { const u = _cyU();
  for (const p of cyFx) {
    if (p.k === 'slapfx') { const k = p.t / p.T, r = (14 + 26 * k) * u; ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#fff6c8'; ctx.lineCap = 'round'; ctx.lineWidth = 5 * u * (1 - k) + 1;
      for (let j = -2; j <= 2; j++) { const a = p.a + j * 0.32; ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a) * r * 0.4, p.y + Math.sin(a) * r * 0.4); ctx.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); ctx.stroke(); } ctx.restore(); }   // vạch nhấn toả theo hướng vả
    else if (p.k === 'chunk') { const al = Math.min(1, (p.T - p.t) / 14); if (typeof _fdChunk === 'function') _fdChunk('floor', p.i, p.x, p.y, p.sz, p.rot, al); }
    else if (p.k === 'dust') { const k = p.t / p.T; ctx.save(); ctx.globalAlpha = 0.5 * (1 - k); ctx.fillStyle = '#d9d2e8'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.7 + 0.8 * k), 0, Math.PI * 2); ctx.fill(); ctx.restore(); } } }

// ───────── MÀN HÌNH: vạch tốc độ trên nền trời · loé lúc đâm · cận mặt + gương mặt OMG (vẽ SAU CÙNG, phủ kín, không gì của trận)
let _cyStreakY = 0, _cyCamPrev = null;
function _cyUltOf() { for (const f of fighters) if (f._cy && f._cy.ult && !f.dead) return f; return null; }
function _cyCam() { const f = _cyUltOf(); if (!f || !_cyFlying(f)) { _cyCamPrev = null; return false; }
  const U = f._cy.ult, down = U.t > CY.U_CLOSE + CY.U_CROUCH + CY.U_UP + CY.U_TOP, k = down ? 0.55 : 0.3;
  _camX += (f.x - _camX) * k * 0.6; _camY += (f.y + (down ? -f.size * 0.6 : f.size * 0.8) - _camY) * k;
  if (_cyCamPrev != null) _cyStreakY += (_cyCamPrev - _camY) * _camZ; _cyCamPrev = _camY; return true; }
function _cySkyStreaks(w, h) { const f = _cyUltOf(); if (!f || !_cyFlying(f) || _cyCamPrev == null) return;
  const U = f._cy.ult, T2 = CY.U_CLOSE + CY.U_CROUCH, T3 = T2 + CY.U_UP, T4 = T3 + CY.U_TOP;
  const v = U.t <= T3 ? 1 - Math.pow((U.t - T2) / CY.U_UP, 1.5) : U.t <= T4 ? 0 : Math.pow((U.t - T4) / CY.U_DOWN, 1.2);   // vạch theo tốc độ: dày lúc vút · tắt lúc dừng · dày dần lúc lao
  const a = Math.min(1, (U.t - T2) / 6) * Math.max(0, Math.min(1, v * 1.4)); if (a <= 0.02) return;
  ctx.save(); ctx.strokeStyle = '#e8f0ff'; ctx.lineCap = 'round';
  for (let j = 0; j < 34; j++) { const x = _skH(j * 3.7 + 1) * w, len = (0.05 + 0.14 * _skH(j * 5.1 + 2)) * h * (0.4 + 0.6 * v), y = ((_skH(j * 7.3 + 3) * h * 1.4 + _cyStreakY * (0.6 + 0.6 * _skH(j * 2.9))) % (h * 1.4) + h * 1.4) % (h * 1.4) - h * 0.2;
    ctx.globalAlpha = a * (0.18 + 0.3 * _skH(j * 9.9)); ctx.lineWidth = (1 + 2 * _skH(j * 4.4)) * (w / 720); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + len); ctx.stroke(); }
  ctx.restore(); }
// gương mặt OMG bật quanh màn cận mặt: vị trí cố định theo bảng (né khuôn mặt giữa màn), bật lần lượt, rung nhẹ
const CY_OMG_POS = [[0.15, 0.10, 0.30, -0.18], [0.86, 0.09, 0.28, 0.16], [0.50, 0.05, 0.22, 0.04], [0.12, 0.76, 0.28, 0.12], [0.88, 0.74, 0.30, -0.1], [0.20, 0.92, 0.30, 0.2], [0.80, 0.93, 0.29, -0.2]];   // né khuôn mặt Chiyo-chichi giữa màn (mắt ~y 0.3–0.45)
function _cyScreen() { const cw = ctx.canvas.width, ch = ctx.canvas.height;
  for (const p of cyFx) if (p.k === 'flash') { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.55 * (1 - p.t / p.T); ctx.fillStyle = '#fff6dc'; ctx.fillRect(0, 0, cw, ch); ctx.restore(); }
  const f = _cyUltOf(); if (!f) return; const U = f._cy.ult; if (U.t > CY.U_CLOSE || !_cyOk(CY_IMG.close)) return;
  const im = CY_IMG.close, k = U.t / CY.U_CLOSE, z = 1 + 0.07 * k, s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight) * z, dw = im.naturalWidth * s, dh = im.naturalHeight * s;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#e6eaec'; ctx.fillRect(0, 0, cw, ch);
  ctx.drawImage(im, (cw - dw) / 2, ch - dh, dw, dh);
  if (_cyOk(CY_IMG.omg)) { const o = CY_IMG.omg;   // 😱 nhiều gương mặt "OH MY GOD!" bật quanh (cùng lúc tiếng hét)
    CY_OMG_POS.forEach(([px, py, sz, r], j) => { const d = U.t - (3 + j * 3); if (d < 0) return;
      const pop = d < 5 ? 0.5 + 0.5 * d / 5 + 0.15 * Math.sin(d * 1.3) : 1, jit = (_skH(U.t * 1.7 + j) - 0.5) * cw * 0.006, R = cw * sz * pop, x = px * cw + jit, y = py * ch + jit;
      ctx.save(); ctx.translate(x, y); ctx.rotate(r);
      ctx.fillStyle = '#ffe6ea'; ctx.strokeStyle = '#111'; ctx.lineWidth = R * 0.05; ctx.beginPath(); ctx.arc(0, 0, R * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.clip(); const ow = R * 0.98, oh = ow * o.naturalHeight / o.naturalWidth; ctx.drawImage(o, -ow / 2, -oh * 0.42, ow, oh); ctx.restore();
      ctx.beginPath(); ctx.arc(0, 0, R * 0.5, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }); }
  const fs = Math.round(cw * 0.085), al = Math.min(1, U.t / 6);
  ctx.globalAlpha = al; ctx.font = `${fs}px Anton, Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = fs * 0.16; ctx.strokeStyle = '#111'; ctx.fillStyle = '#ffd23a';
  for (const [s1, yy] of [['I WISH I WERE', 0.63], ['A BIRD.', 0.72]]) { ctx.strokeText(s1, cw / 2, ch * yy); ctx.fillText(s1, cw / 2, ch * yy); }
  ctx.restore(); }
function _cyStop(f) { if (f) f._cyAir = false; }
