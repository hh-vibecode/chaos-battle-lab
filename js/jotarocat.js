// ⭐ ===== JOTARO CAT — STAR PLATINUM (anh 14/12) — khối JT_* / _jt* =====
// Meme: mèo trắng đứng 2 chân đội mũ Jotaro + Stand mèo tím tóc đen băng đô vàng đứng sau lưng (ảnh anh gửi 14/12, vẽ lại trung thành bằng GPT).
// Bộ chiêu (anh mô tả 14/12):
//   • ORA: địch lại gần → Stand đánh cận chiến: tay Star Platinum (nét anime JoJo) phóng ra đấm 3 cú + tiếng "ORA!" + tiếng đấm JoJo.
//     Stand lúc lơ lửng GIỮ NGUYÊN là Stand mèo (không đổi mặt); chỉ lúc đấm mới mọc TAY hiệu ứng Star Platinum (anh 14/12).
//   • THE WORLD mỗi 6s: dừng thời gian chuẩn anime (quả cầu lan ra, trong cầu ĐẢO MÀU → cầu co về → thế giới đứng yên xám tím,
//     chỉ Jotaro + Stand còn màu) → LƯỚT KIỂU NAOYA (nhảy cóc từng khung 24 hình/giây, mỗi khung để lại 1 tấm khung phim đứng im)
//     ra sau lưng địch → Stand đấm mạnh, mặt địch LÚN vào theo nắm đấm (giữ nguyên vết lún tới lúc thời gian chạy lại) → thời gian chạy lại → địch bay.
//   • Lần THE WORLD thứ 3 (rồi 6, 9…): dừng thời gian → "Yare yare daze" trong thế giới đứng yên → nhạc Jotaro's Theme vào đúng lúc lướt
//     → ORA ORA liên thanh 1 ô nhịp (đấm theo nốt móc kép 140 BPM) → cú ORA cuối đúng phách mạnh → tổng 300 → thời gian chạy lại.
//     Địch hết máu → bị đấm văng xuyên viền sân bay ra ngoài.
// Máu tụt NGAY lúc trúng (luật nhịp dồn dập); trong lúc dừng thời gian địch giữ 1 máu, chết thật lúc thời gian chạy lại (bay ra ngoài sân).
// Đồng hồ = tick (khớp máy quay / sim.js). Nạp TRƯỚC game.js → mọi thứ của game chỉ gọi BÊN TRONG hàm.
const JT = { FIRST: 40, CALL: 50,   // hô "Star Platinum: The World!" (giọng Jotaro, KHÔNG phải ZA WARUDO của DIO) — vế 'The World' ở 0.77s → quả cầu lan ra ngay sau đó
  ORA_CD: 56, ORA_T: 24, ORA_ARMS: [4, 10, 16], ORA_DMG: 20, ORA_KB: 4, ORA_REACH: 3.2,   // 3 cú / combo · hồi 0.93s · Stand với xa ~3.2 tầm cận chiến
  TW_CD: 360, TW_FIRST: 240, TW_DMG: 120, TW_KB: 30,                                  // The World mỗi 6s · cú đấm 120
  // The World thường (tick): cầu lan 0–12 · co về 12–20 · lướt Naoya 22–36 · đấm 44 (tay bung từ 41) · tiếng chạy lại 52 · màu về 64–72
  T_OUT: 12, T_IN: 20, T_D0: 22, T_D1: 36, T_HIT: 44, T_RS: 50, T_END: 72,
  // chiêu cuối: yare 18 · nhạc 78 (file cắt từ 0.70s: nhạc vào mạnh ở +0.30s = tick 96) · lướt 96–110 · ORA 16 cú móc kép từ 110 (phách) · cú cuối 213 (phách mạnh) · chạy lại 252
  U_YARE: 18, U_MUS: 78, U_D0: 96, U_D1: 110, U_R0: 110, U_STEP: 3600 / 140 / 4, U_N: 16, U_FIN: 213, U_RS: 228, U_END: 252,
  U_DMG: 15, U_FIN_DMG: 60, U_KB: 44, FLY_SPD: 30, HOPS: 6 };
const JT_IMG = {};
for (const [k, s] of [['stand', 'JT_STAND'], ['arm', 'JT_ARM']]) { const im = new Image(); im._noMask = true; im.src = 'assets/img/jotarocat/' + s + '.webp'; JT_IMG[k] = im; }
let jtFx = [];      // khung phim Naoya · tay Star Platinum · vết lún · tia va chạm · bóng bay
let jtStop = null;  // thời gian đang dừng: { f, t, ult, e, dest, x0, y0 }

const _jtU = () => W / 480;
const _jtOk = im => !!(im && im.complete && im.naturalWidth);
const _jtEO = k => { k = Math.max(0, Math.min(1, k)); return 1 - (1 - k) * (1 - k); };
function _jtS(f) { return f._jt || (f._jt = { cd: JT.FIRST, tw: JT.TW_FIRST, n: 0, ora: null, sx: null, sy: null, atk: 0 }); }
function _jtFoeOk(o, f) { return o && o.team !== f.team && !o.dead && o.hp > 0 && !(typeof _sdGone === 'function' && _sdGone(o)); }
function _jtFoes(f) { return [...fighters.filter(o => _jtFoeOk(o, f)), ...(typeof _summonFoes === 'function' ? _summonFoes(f.team) : [])]; }
function _jtTarget(f, onlyFighters) { let e = null, bd = 1e9; for (const o of _jtFoes(f)) { const isF = fighters.includes(o); if (onlyFighters && !isF) continue; const d = Math.hypot(o.x - f.x, o.y - f.y) + (isF ? 0 : 400); if (d < bd) { bd = d; e = o; } } return e; }
function _jtReach(f, o) { return Math.hypot(o.x - f.x, o.y - f.y) - f.size - (o.size || 20); }
function _jtFace(f, e) { return e ? (e.x >= f.x ? 1 : -1) : (f._lastFacingLeft ? -1 : 1); }
// gây dame; cap = trong lúc dừng thời gian: không cho chết ngay, giữ 1 máu → chết lúc thời gian chạy lại (bị đấm bay ra ngoài sân)
function _jtHit(f, o, dmg, cap) {
  if (!fighters.includes(o)) { if (typeof _summonTakeDamage === 'function') _summonTakeDamage(o, dmg, f); return; }
  if (cap) { if (o._jtKill) return; if (dmg >= o.hp) { o._jtKill = true; dmg = Math.max(0, Math.ceil(o.hp) - 1); } if (dmg <= 0) return; }
  o.takeDamage(dmg, f); }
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
  if (!e || e.dead || (fighters.includes(e) && e.hp <= 0)) { B.ora = null; return; }
  f._lastFacingLeft = e.x < f.x;
  const i = JT.ORA_ARMS.indexOf(O.t);
  if (i >= 0) { const u = _jtU(), j = (O.t * 7 + i * 13) % 17 / 17;
    jtFx.push({ k: 'arm', f, e, dx: (j - 0.5) * e.size * 0.5, dy: (((O.t * 3 + i * 5) % 11) / 11 - 0.55) * e.size * 0.6, ro: (j - 0.5) * 0.5, t: 0, T: 7, hitAt: 3, dmg: JT.ORA_DMG, small: true }); }
  if (O.t >= JT.ORA_T) B.ora = null; }

// ⏱️ THE WORLD bắt đầu
function _jtStart(f, B, e) { B.n++; B.tw = JT.TW_CD; B.ora = null;
  const ult = B.n % 3 === 0;
  jtStop = { f, t: -JT.CALL, ult, e, x0: f.x, y0: f.y, dest: null, hop: 0 };   // t < 0: đang hô, thời gian chưa dừng
  f.vx = 0; f.vy = 0; f._lastFacingLeft = e.x < f.x;
  playSample('jt_spcall', 1.0, ult ? null : (JT.CALL + JT.T_RS + 2) / 60);   // thường: cắt đuôi tiếng 'thế giới đứng yên' lúc thời gian sắp chạy lại
}
function _jtFreezeAll(S) { for (const o of fighters) { if (o === S.f || o.dead) continue; if (!o._jtStopT) { o._jtPin = { x: o.x, y: o.y }; } o._jtStopT = 9999; o.stun = Math.max(o.stun || 0, 2); } }
function _jtDest(S) { const f = S.f, e = S.e, b = _jtBox(f); let side = e.x >= f.x ? 1 : -1;
  let dx = e.x + side * (e.size + f.size * 1.2);
  if (dx < b.x0 || dx > b.x1) { side = -side; dx = e.x + side * (e.size + f.size * 1.2); }   // sau lưng địch hết chỗ (sát viền) → vòng ra phía kia
  return { x: Math.max(b.x0, Math.min(b.x1, dx)), y: Math.max(b.y0, Math.min(b.y1, e.y + f.size * 0.05)) }; }
// thân Jotaro lúc lướt: NHẢY CÓC từng khung (Naoya, 24 hình/giây ≈ 2.5 tick / khung), mỗi khung để lại 1 tấm khung phim đứng im
function _jtDash(S, t0, t1) { const f = S.f; if (S.t === t0) { S.dest = _jtDest(S); S.sx0 = f.x; S.sy0 = f.y; S.hop = 0; }
  if (S.t <= t0 || S.t > t1 || !S.dest) return;
  const want = Math.min(JT.HOPS, Math.floor((S.t - t0) / ((t1 - t0) / JT.HOPS)));
  while (S.hop < want) { S.hop++;
    jtFx.push({ k: 'frame', f, x: f.x, y: f.y, t: 0, T: 24 });   // khung phim đứng im ~0.25s rồi tắt dần (không giữ suốt chiêu — rối)
    const k = S.hop / JT.HOPS, ke = k < 1 ? 1 - Math.pow(1 - k, 1.6) : 1;
    f.x = S.sx0 + (S.dest.x - S.sx0) * ke; f.y = S.sy0 + (S.dest.y - S.sy0) * ke + Math.sin(k * Math.PI) * -f.size * 0.25; }
  if (S.hop >= JT.HOPS) { f.x = S.dest.x; f.y = S.dest.y; f._lastFacingLeft = S.e.x < f.x; } }

// ───────── THẾ GIỚI (mỗi tick sau _bounceFighters)
function _jtWorldTick() {
  const S = jtStop;
  if (S && S.t >= 0 && (!S.e || S.e.dead) && !S.e?._jtKill) { const n = _jtTarget(S.f, true); if (n) S.e = n; else _jtResume(); }   // địch đổi / chết giữa chừng
  if (jtStop) { const S = jtStop; S.t++; const f = S.f, e = S.e, t = S.t, u = _jtU();
    if (t === 0) addShake(6, 10);
    if (t === 3) _jtFreezeAll(S);
    if (t > 3) for (const o of fighters) if (o._jtStopT && o._jtPin && !o._jtFly) { o.x = o._jtPin.x; o.y = o._jtPin.y; o.vx = 0; o.vy = 0; o.stun = Math.max(o.stun || 0, 2); }
    if (!S.ult) {
      _jtDash(S, JT.T_D0, JT.T_D1);
      if (t === JT.T_HIT - 3 && e && !e.dead) jtFx.push({ k: 'arm', f, e, dx: 0, dy: -e.size * 0.15, ro: 0, t: 0, T: JT.T_END - JT.T_HIT + 3, hitAt: 3, big: true, hold: true });
      if (t === JT.T_HIT && e && !e.dead) { _jtHit(f, e, JT.TW_DMG, true); _jtKB(S, e, JT.TW_KB); playSample('jt_punch', 1.0, 0.45); playSample('se_super_hit', 0.55, 0.4); addShake(10, 12); }
      if (t === JT.T_RS) playSample('jt_resume', 0.95);
      if (t >= JT.T_END) _jtResume();
    } else {
      if (t === JT.U_YARE) playSample('jt_yare', 1.0);
      if (t === JT.U_MUS) playSample('jt_theme', 1.0);
      _jtDash(S, JT.U_D0, JT.U_D1);
      if (t === JT.U_R0) playSample('jt_oraora', 1.0, (JT.U_FIN - JT.U_R0) / 60 + 0.02);
      if (t >= JT.U_R0 && t < JT.U_FIN && e && !e.dead) {   // tay liên thanh: mỗi tick 1 tay (dame tính theo nốt móc kép bên dưới)
        const h = k => _skH(t * 3.7 + k * 9.1);
        jtFx.push({ k: 'arm', f, e, dx: (h(1) - 0.5) * e.size * 1.2, dy: (h(2) - 0.6) * e.size * 1.2, ro: (h(3) - 0.5) * 1.1, t: 0, T: 6, hitAt: 3, rush: true, al: 0.5 + 0.5 * h(4) }); }
      for (let k = 0; k < JT.U_N; k++) if (t === Math.floor(JT.U_R0 + 3 + k * JT.U_STEP) && e && !e.dead) {   // 💥 16 cú trúng đúng nốt móc kép
        _jtHit(f, e, JT.U_DMG, true); playSample('jt_punch', 0.42, 0.16);
        const h = q => _skH(k * 5.3 + q * 2.9);
        jtFx.push({ k: 'dent', e, x: e.x + (h(1) - 0.5) * e.size * 0.9, y: e.y + (h(2) - 0.6) * e.size * 0.9, t: 0, T: 12, s: 0.75 });
        jtFx.push({ k: 'spark', x: e.x + (h(1) - 0.5) * e.size * 0.9, y: e.y + (h(2) - 0.6) * e.size * 0.9, a: h(3) * 6.28, t: 0, T: 6, s: 0.7 });
        addShake(3, 4); }
      if (t === JT.U_FIN - 3 && e && !e.dead) jtFx.push({ k: 'arm', f, e, dx: 0, dy: -e.size * 0.15, ro: 0, t: 0, T: JT.U_END - JT.U_FIN + 3, hitAt: 3, big: true, hold: true });
      if (t === JT.U_FIN && e && !e.dead) { _jtHit(f, e, JT.U_FIN_DMG, true); _jtKB(S, e, JT.U_KB); playSample('jt_orafin', 1.0); playSample('jt_punch', 1.0, 0.5); playSample('se_super_hit', 0.6, 0.4); addShake(14, 16); }
      if (t === JT.U_RS) playSample('jt_resume', 0.95);
      if (t >= JT.U_END) _jtResume();
    } }
  // địch bị đấm bay ra ngoài sân (chết lúc thời gian chạy lại)
  for (const o of fighters) { const F = o._jtFly; if (!F) continue; F.t++; const u = _jtU();
    F.x += F.vx; F.y += F.vy; o.x = F.x; o.y = F.y; o.vx = 0; o.vy = 0; o.stun = Math.max(o.stun || 0, 2);
    if (F.t % 2 === 0) jtFx.push({ k: 'ghost', o, x: F.x, y: F.y, t: 0, T: 10 });
    const out = o.x < 0 ? 'l' : o.x > W ? 'r' : o.y < 0 ? 't' : o.y > H ? 'b' : null;
    if (out && !F.br) { F.br = true; const N = typeof GC_EDGE_N !== 'undefined' ? GC_EDGE_N : 10, hz = out === 't' || out === 'b', L = hz ? W : H, al = hz ? o.x : o.y, i0 = Math.max(0, Math.min(N - 1, Math.floor(al / (L / N))));
      if (typeof _gcEdgeBreak === 'function') for (const i of [i0 - 1, i0, i0 + 1]) if (i >= 0 && i < N) _gcEdgeBreak(out, i, F.src || o, i !== i0);
      addShake(14, 16); playSample('se_wall_break', 0.9, 0.6); }
    if (F.t > 34 || Math.hypot(o.x - W / 2, o.y - H / 2) > Math.max(W, H) * 1.05) { o._jtFly = null; o._jtKill = false; if (!o.dead) { if (typeof _susEject === 'function') _susEject(o, F.src); else o.takeDamage(o.hp + 1, F.src); } } }
  for (const f of fighters) if (f.type === 'jotarocat' && !f.dead) _jtStandStep(f);
  for (let i = jtFx.length - 1; i >= 0; i--) { const p = jtFx[i];
    if (p.hold && jtStop && !p.rel) { p.t = Math.min(p.t + 1, p.k === 'frame' || p.k === 'dent' ? 3 : (p.hitAt || 0) + 1); _jtArmHit(p); continue; }   // thời gian đang dừng: khung phim / vết lún / tay cú cuối đứng im
    p.t++; if (p.k === 'arm') _jtArmHit(p);
    if (p.t >= p.T) jtFx.splice(i, 1); } }
// tay chạm địch: cú thường gây dame + vết lún nhỏ; tay liên thanh chỉ để nhìn (dame theo nhịp nhạc); cú lớn: vết lún to giữ tới lúc chạy lại
function _jtArmHit(p) { if (p.k !== 'arm' || p.done || p.t < p.hitAt) return; p.done = true; const e = p.e; if (!e || e.dead) return;
  const hx = e.x + p.dx, hy = e.y + p.dy;
  if (p.small) { _jtHit(p.f, e, p.dmg, false); _jtKBs(p.f, e, JT.ORA_KB); playSample('jt_punch', 0.45, 0.22); jtFx.push({ k: 'dent', e, x: hx, y: hy, t: 0, T: 9, s: 0.6 }); jtFx.push({ k: 'spark', x: hx, y: hy, a: Math.atan2(hy - p.f.y, hx - p.f.x), t: 0, T: 6, s: 0.6 }); }
  if (p.big) { jtFx.push({ k: 'dent', e, x: hx, y: hy, t: 0, T: 12, s: 1.25, hold: true }); jtFx.push({ k: 'spark', x: hx, y: hy, a: Math.atan2(hy - p.f.y, hx - p.f.x), t: 0, T: 9, s: 1.5 }); }
  if (p.rush && p.t === p.hitAt) jtFx.push({ k: 'spark', x: hx, y: hy, a: Math.atan2(hy - p.f.y, hx - p.f.x), t: 0, T: 4, s: 0.45 }); }
function _jtKBs(f, o, k) { const a = Math.atan2(o.y - f.y, o.x - f.x), u = _jtU(); o.vx = Math.cos(a) * k * u * 0.6; o.vy = Math.sin(a) * k * u * 0.6; if (fighters.includes(o)) o.stun = Math.max(o.stun || 0, 6); }
function _jtKB(S, o, k) { if (!fighters.includes(o)) return; const a = Math.atan2(o.y - S.f.y, o.x - S.f.x); o._jtKBv = { a, k }; }   // lực đấm dồn lại — thời gian chạy lại mới bay
// ▶️ thời gian chạy lại
function _jtResume() { const S = jtStop; if (!S) return; jtStop = null; const u = _jtU();
  for (const p of jtFx) if (p.hold) { p.rel = true; p.T = p.t + (p.k === 'frame' ? 10 : p.k === 'dent' ? 7 : 5); }
  jtFx.push({ k: 'flash', t: 0, T: 8, f: S.f });
  for (const o of fighters) { if (!o._jtStopT) continue; o._jtStopT = 0; o._jtPin = null;
    const K = o._jtKBv; o._jtKBv = null;
    if (o._jtKill && !o.dead) { const a = K ? K.a : Math.atan2(o.y - S.f.y, o.x - S.f.x), sp = JT.FLY_SPD * u;   // 💀 hết máu: đấm văng xuyên viền sân bay ra ngoài
      o._jtFly = { x: o.x, y: o.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, br: false, src: S.f }; playSample('se_whoosh_fast', 0.8, 0.5); continue; }
    if (K) { o.vx = Math.cos(K.a) * K.k * u * 0.6; o.vy = Math.sin(K.a) * K.k * u * 0.6; o.stun = Math.max(o.stun || 0, 20); addShake(8, 10); } else o.stun = 0; } }
function _jtStop(f) { if (jtStop && jtStop.f === f) _jtResume(); }

// ───────── STAND: lơ lửng sau vai (Stand mèo giữ nguyên) · lúc đấm lướt lên trước, sát phía địch
function _jtStandStep(f) { const B = _jtS(f), e = (jtStop && jtStop.f === f) ? jtStop.e : (B.ora ? B.ora.e : _jtTarget(f)), face = _jtFace(f, e);
  const atk = !!(B.ora || (jtStop && jtStop.f === f && (jtStop.t < 0 || jtStop.t >= (jtStop.ult ? JT.U_D1 : JT.T_D1))));   // lúc hô: Stand bước lên trước
  const tx = f.x + face * f.size * (atk ? 0.55 : -0.75), ty = f.y - f.size * (atk ? 0.32 : 0.5);
  if (B.sx == null || (jtStop && jtStop.f === f && jtStop.hop > 0 && !atk)) { B.sx = tx; B.sy = ty; }   // lướt Naoya: Stand nhảy cùng khung
  const k = atk ? 0.45 : 0.18; B.sx += (tx - B.sx) * k; B.sy += (ty - B.sy) * k; B.face = face; }
function _jtStandH(f) { const S = f._lastSprite; return (S && S.dh ? S.dh : f.size * 2.4) * 1.06; }
function _jtStandDraw(f) { const B = f._jt; if (!B || B.sx == null || f.dead || !_jtOk(JT_IMG.stand)) return; const im = JT_IMG.stand, h = _jtStandH(f), w = h * im.naturalWidth / im.naturalHeight;
  const frz = jtStop && jtStop.f !== f;
  const bob = frz ? 0 : Math.sin(tick * 0.07) * f.size * 0.05;
  ctx.save(); ctx.globalAlpha = 0.9; ctx.translate(B.sx, B.sy + bob); if (B.face < 0) ctx.scale(-1, 1);
  ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
function _jtDrawUnder() { for (const f of fighters) if (f.type === 'jotarocat') _jtStandDraw(f); }

// ───────── VẼ tay Star Platinum: từ ngực Stand vươn tới điểm đấm trên người địch (nắm đấm lún vào thân 1 chút)
function _jtArmDraw(p) { const f = p.f, e = p.e, B = f._jt; if (!B || B.sx == null || !e || !_jtOk(JT_IMG.arm)) return;
  const im = JT_IMG.arm, h = _jtStandH(f), th = h * (p.big ? 0.32 : p.rush ? 0.27 : 0.23), face = B.face || 1;
  const rx = B.sx + face * h * 0.06, ry = B.sy - h * 0.02 + (p.ro || 0) * h * 0.35;
  const hx = e.x + p.dx, hy = e.y + p.dy, a = Math.atan2(hy - ry, hx - rx), D = Math.hypot(hx - rx, hy - ry) + e.size * 0.12;
  const ext = p.t < p.hitAt ? _jtEO(p.t / p.hitAt) : p.hold && !p.rel ? 1 : Math.max(0, 1 - (p.t - p.hitAt) / Math.max(1, p.T - p.hitAt));
  if (ext <= 0.02) return;
  const nat = th * im.naturalWidth / im.naturalHeight, L = D * (0.3 + 0.7 * ext), Ld = Math.max(nat, L);   // nắm đấm ở khoảng L tính từ gốc · tay ngắn hơn ảnh thì phần vai thụt ra sau gốc (vai mờ dần nên không lộ mép)
  ctx.save(); ctx.globalAlpha = p.al || 1; ctx.translate(rx, ry); ctx.rotate(a); if (Math.cos(a) < 0) ctx.scale(1, -1);
  ctx.drawImage(im, L - Ld, -th / 2, Ld, th);
  ctx.restore(); }
// 🫸 VẾT LÚN kiểu JoJo: thân địch bị nắm đấm ấn lõm vào (các vòng ảnh co dần về tâm cú đấm) + lòng chảo tối
function _jtDentDraw(d) { const o = d.e, S = o && o._lastSprite; if (!S || !S.img || !S.dw || o.dead || typeof _bxdLocal !== 'function') return;
  const k = d.t < 2 ? d.t / 2 : (d.hold && !d.rel) ? 1 : Math.max(0, 1 - (d.t - 2) / Math.max(1, d.T - 2)); if (k <= 0.01) return;
  const L = _bxdLocal(o); let p; try { p = L.inverse().transformPoint(new DOMPoint(d.x, d.y)); } catch (_) { return; }
  const R = Math.min(S.dw, S.dh) * 0.3 * d.s, n = 8;
  ctx.save(); ctx.transform(L.a, L.b, L.c, L.d, L.e, L.f);
  for (let i = 0; i < n; i++) { const rf = 1 - i / n, sc = 1 - 0.5 * k * Math.pow(1 - rf, 0.8) - 0.04 * k;
    ctx.save(); ctx.beginPath(); ctx.arc(p.x, p.y, R * rf, 0, Math.PI * 2); ctx.clip(); ctx.translate(p.x, p.y); ctx.scale(sc, sc); ctx.translate(-p.x, -p.y);
    try { ctx.drawImage(S.img, S.sx, S.sy, S.sw, S.sh, -S.dw / 2, -S.dh / 2, S.dw, S.dh); } catch (_) {} ctx.restore(); }
  const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R * 0.7); g.addColorStop(0, `rgba(40,10,50,${0.5 * k})`); g.addColorStop(0.55, `rgba(40,10,50,${0.18 * k})`); g.addColorStop(1, 'rgba(40,10,50,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, R * 0.7, 0, Math.PI * 2); ctx.fill();
  ctx.restore(); }
function _jtSparkDraw(p) { const u = _jtU(), k = p.t / p.T, r = (10 + 26 * Math.sqrt(k)) * u * p.s;
  ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.translate(p.x, p.y); ctx.rotate(p.a);
  ctx.fillStyle = '#fffbe8'; ctx.strokeStyle = '#1a1020'; ctx.lineWidth = 1.6 * u * p.s; ctx.lineJoin = 'miter';
  ctx.beginPath(); for (let j = 0; j < 8; j++) { const aa = j / 8 * Math.PI * 2, rr = j % 2 ? r * 0.28 : (j % 4 ? r * 0.75 : r); ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore(); }
// khung phim Naoya: tấm khung chữ nhật viền trắng chứa đúng hình Jotaro ở khung đó
function _jtFrameDraw(p) { const f = p.f, S = f._lastSprite; if (!S || !S.img || !S.dw || typeof _bxdLocal !== 'function') return;
  const L = _bxdLocal(f), dx = p.x - f.x, dy = p.y - f.y, k = Math.min(1, p.t / 2, (p.T - p.t) / 9); if (k <= 0) return;
  const u = _jtU(), w = S.dw * 1.12, h = S.dh * 1.06;
  ctx.save(); ctx.translate(dx, dy); ctx.transform(L.a, L.b, L.c, L.d, L.e, L.f);
  ctx.globalAlpha = 0.85 * k; ctx.fillStyle = 'rgba(235,240,255,0.16)'; ctx.fillRect(-w / 2, -h / 2, w, h);
  try { ctx.globalAlpha = 0.7 * k; ctx.drawImage(S.img, S.sx, S.sy, S.sw, S.sh, -S.dw / 2, -S.dh / 2, S.dw, S.dh); } catch (_) {}
  ctx.globalAlpha = 0.95 * k; ctx.strokeStyle = '#f4f6ff'; ctx.lineWidth = 2.2 * u / Math.max(0.3, Math.hypot(L.a, L.b)); ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.restore(); }
function _jtGhostDraw(p) { const o = p.o, S = o && o._lastSprite; if (!S || !S.img || !S.dw) return; ctx.save(); ctx.globalAlpha = 0.35 * (1 - p.t / p.T); ctx.translate(p.x, p.y); if (S.fl || S.flip) ctx.scale(-1, 1);
  try { ctx.drawImage(S.img, S.sx, S.sy, S.sw, S.sh, -S.dw / 2, -S.dh / 2, S.dw, S.dh); } catch (_) {} ctx.restore(); }
// mức "thế giới đứng yên" 0..1 và bán kính quả cầu đảo màu (anime: cầu lan ra → co về → thế giới xám)
function _jtStopLook(S) { if (S.t < 0) return null; const t = S.t, endT = S.ult ? JT.U_END : JT.T_END, D = Math.hypot(W, H) * 1.25;
  let inv = 0, R = 0, grey = 0;
  if (t <= JT.T_OUT) { inv = 1; R = D * _jtEO(t / JT.T_OUT); }
  else if (t <= JT.T_IN) { inv = 1; R = D * (1 - _jtEO((t - JT.T_OUT) / (JT.T_IN - JT.T_OUT))); grey = 1; }
  else grey = 1;
  if (t > endT - 8) grey = Math.max(0, (endT - t) / 8);
  return { inv, R, grey }; }
function _jtRedrawBody(f) { const S = f._lastSprite; if (!S || !S.img || !S.dw || typeof _bxdLocal !== 'function') return; const L = _bxdLocal(f); ctx.save(); ctx.transform(L.a, L.b, L.c, L.d, L.e, L.f);
  try { ctx.drawImage(S.img, S.sx, S.sy, S.sw, S.sh, -S.dw / 2, -S.dh / 2, S.dw, S.dh); } catch (_) {} ctx.restore(); }
function _jtDrawOver() {
  for (const p of jtFx) if (p.k === 'dent') _jtDentDraw(p);
  const S = jtStop, cw = ctx.canvas.width, ch = ctx.canvas.height;
  let look = null; if (S) look = _jtStopLook(S);
  for (const p of jtFx) if (p.k === 'flash') { const g = 1 - p.t / p.T; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = g; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, cw, ch); ctx.restore(); }   // màu trở về dần
  if (look && look.grey > 0) {   // 🩶 thế giới đứng yên: rút màu + phủ tím nhạt
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = look.grey; ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, cw, ch);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#cfc4e6'; ctx.fillRect(0, 0, cw, ch); ctx.restore(); }
  if (look && look.inv) {   // 🔮 quả cầu đảo màu âm bản
    ctx.save(); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(S.f.x, S.f.y - S.f.size * 0.2, Math.max(1, look.R), 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.8; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3 * _jtU(); ctx.stroke(); ctx.restore(); }
  for (const p of jtFx) if (p.k === 'frame') _jtFrameDraw(p);
  for (const p of jtFx) if (p.k === 'ghost') _jtGhostDraw(p);
  if (S && look && (look.grey > 0 || look.inv)) { _jtStandDraw(S.f); _jtRedrawBody(S.f); }   // Jotaro + Stand còn màu giữa thế giới đứng yên
  for (const p of jtFx) if (p.k === 'arm') _jtArmDraw(p);
  for (const p of jtFx) if (p.k === 'spark') _jtSparkDraw(p);
  if (S && look && (look.grey > 0 || look.inv) && !(typeof duoCtx !== 'undefined' && duoCtx)) for (const o of fighters) {   // luật: thanh máu không biến mất → vẽ lại nổi trên
    const hb = o._hbLast; if (!hb || o.dead) continue;
    _hpBarPaint(hb.x, hb.hy, hb.bw, hb.h, { hp: Math.max(0, o.hp), max: o.maxHp, trail: Math.max(o.hp, o._hpTrail || o.hp), num: hb.n, sh: o._wzShield || 0, ncol: (o._wzShield || 0) > 0 ? '#bbdefb' : '#ffffff', col: (typeof ffa3Ctx !== 'undefined' && ffa3Ctx) ? _teamColor(o.team) : _hpCol(Math.max(0, o.hp) / o.maxHp) });
    if (typeof _cdPaint === 'function') _cdPaint(o, hb.x - hb.bw / 2, hb.hy + hb.h + hb.h * 0.45, hb.bw); } }
