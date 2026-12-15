// ==================== ⚔️ JONINN CHEEMS — BỘ CHIÊU KIỂU YASUO (anh 14/12) ====================
// Hình: Cheems nón rơm + ÁO CHOÀNG xanh đậm (ảnh gốc, chỉ thêm áo choàng) + katana rút ra bằng code (_smKatana trong game.js).
// • Q: vệt kiếm → ĐÂM 1 đường thẳng (trúng mọi thứ trên đường). Mỗi Q +1 cộng dồn; đủ 2 → kiếm PHÁT SÁNG (gió quấn lưỡi).
// • Q thứ 3 (kiếm sáng): LỐC XOÁY bay thẳng, cuốn địch tung lên rồi rơi xuống, CHOÁNG 1s (khống chế cứng) + "HASAGI".
// • Mỗi 7s: kẻ 1 đường kiếm dựng TƯỜNG GIÓ trước mặt, chặn MỌI viên đạn / vật bay của địch xuyên qua (3s).
// • Kết liễu: địch (meme thật) còn ≤150 máu → LƯỚT ra sau lưng địch, nói nhanh "Omae wa mou shindeiru", tra kiếm "cạch"
//   → địch đứt ĐÔI theo đường chém chéo, mảng SÀN nó đứng cũng bị xẻ đôi (lỗ sàn thật, _floorHoleFns).
// Đồng hồ theo tick (60/s). Phần vẽ không dùng Math.random (băm theo tick).
const JY = {
  Q_DMG: 60, Q_CD: 46, Q_REACH: 2.4,        // dame Q · hồi (tick) · tầm đâm thêm = MELEE_REACH × Q_REACH
  T_DMG: 90, T_SPD: 8, T_DIST: 0.62,         // lốc: dame · tốc độ (px/tick) · quãng bay = W × T_DIST
  T_AIR: 34, T_STUN: 60,                     // bị cuốn tung lên (tick) · choáng sau khi rơi xuống 1s
  WW_CD: 420, WW_T: 180, WW_LEN: 3.6,        // tường gió: hồi 7s · đứng 3s · dài = size × WW_LEN
  EXEC_HP: 150, EX_DASH: 8, EX_CUT: 74,      // kết liễu: ngưỡng máu · lướt (tick) · lúc chém đôi (sau khi "omae" vừa dứt)
};
let jyFx = [], jyTor = [], jyWalls = [], jyCuts = [], jyHalves = [], jyEx = null;
function _jyReset() { jyFx = []; jyTor = []; jyWalls = []; jyCuts = []; jyHalves = []; jyEx = null; }
function _jyH(n) { n = (n ^ 61) ^ (n >>> 16); n = (n + (n << 3)) >>> 0; n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d) >>> 0; n ^= n >>> 15; return (n >>> 0) / 4294967296; }
function _jyS(f) { return f._jy || (f._jy = { q: 0, ww: 150 }); }
function _jyFoe(f, u) { return u && u !== f && !u.dead && u.team !== f.team && !u._untarget; }
function _jySegD(px, py, x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, k = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L2)); return Math.hypot(px - x0 - dx * k, py - y0 - dy * k); }
function _jyCross(ax, ay, bx, by, cx, cy, dx, dy) { const d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx); if (Math.abs(d) < 1e-9) return false; const u = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d, v = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d; return u >= 0 && u <= 1 && v >= 0 && v <= 1; }

// ---------- mỗi nhịp của Joninn (thay hẳn _smTick cũ) ----------
function _jyTick(f) {
  const S = _jyS(f);
  if ((f._smSwingT || 0) > 0) f._smSwingT--;
  if ((f._jyStabT || 0) > 0) f._jyStabT--;
  if (S.ww > 0) S.ww--;
  if (jyEx && jyEx.f === f) { _jyExecTick(f); return true; }
  if (f.dead || (typeof _hardCC === 'function' && _hardCC(f)) || (f.stun || 0) > 0) return true;
  if ((typeof _arIsChick === 'function' && _arIsChick(f)) || (typeof _arIsStone === 'function' && _arIsStone(f))) return true;
  const e = f.enemy;
  if (e && !e.dead && fighters.includes(e) && e.hp > 0 && e.hp <= JY.EXEC_HP && !e._jyCutDone) { _jyExecStart(f, e); return true; }
  if (S.ww <= 0) _jyWallTry(f);
  return true;
}
// ---------- Q (gọi từ _smAttack mỗi nhịp có địch) ----------
function _jyAttack(f, e, dist) {
  if (!e || e.dead || (jyEx && jyEx.f === f) || f.cooldown > 0) return true;
  const S = _jyS(f), reach = f.size + e.size + MELEE_REACH * JY.Q_REACH;
  if (S.q >= 2) { if (dist <= W * 0.5) { _jyTornado(f, e); S.q = 0; f.cooldown = JY.Q_CD; } return true; }
  if (dist > reach) return true;
  _jyStab(f, e, reach); S.q++; f.cooldown = JY.Q_CD;
  return true;
}
function _jyStab(f, e, reach) {
  const a = Math.atan2(e.y - f.y, e.x - f.x), L = reach + e.size * 0.3, x1 = f.x + Math.cos(a) * L, y1 = f.y + Math.sin(a) * L, w = f.size * 0.42;
  for (const u of fighters) if (_jyFoe(f, u) && _jySegD(u.x, u.y, f.x, f.y, x1, y1) <= u.size * 0.85 + w) u.takeDamage(JY.Q_DMG, f);
  for (const u of _summonFoes(f.team)) if (_jySegD(u.x, u.y, f.x, f.y, x1, y1) <= (u.size || 20) + w) _summonTakeDamage(u, JY.Q_DMG, f);
  f._jyStabT = 12; f.attackAvatarTimer = 12;
  jyFx.push({ k: 'thrust', x0: f.x, y0: f.y, a, L, s: f.size, t: 0, T: 14 });
  playSample('jy_q', 1.0, 0.6);
  if (_jyS(f).q + 1 >= 2) jyFx.push({ k: 'charge', f, t: 0, T: 18 });   // vừa đủ 2 → gió cuộn quanh lưỡi
}
function _jyTornado(f, e) {
  const a = Math.atan2(e.y - f.y, e.x - f.x), D = W * JY.T_DIST;
  jyTor.push({ x: f.x + Math.cos(a) * f.size * 0.6, y: f.y + Math.sin(a) * f.size * 0.6, vx: Math.cos(a) * JY.T_SPD, vy: Math.sin(a) * JY.T_SPD, left: D, R: f.size * 0.95, team: f.team, owner: f, t: 0, hit: new Set(), sd: (tick * 131) >>> 0 });
  f._smSwingT = 14; f._smSide = -(f._smSide || 1); f.attackAvatarTimer = 14;
  playSample('jy_hasagi', 1.0); playSample('jy_tornado', 0.85, 1.2);
}
// ---------- lốc + bị cuốn tung ----------
function _jyAirLift(u) { const A = u._jyAir; if (!A || A.t >= A.air) return 0; const k = A.t / A.air; return 4 * k * (1 - k) * (u.size || 40) * 2.2; }
function _jyWorldTick() {
  for (let i = jyTor.length - 1; i >= 0; i--) {
    const T = jyTor[i]; T.t++; T.x += T.vx; T.y += T.vy; T.left -= JY.T_SPD;
    const o = T.owner;
    for (const u of fighters) {
      if (u.dead || u.team === T.team || T.hit.has(u) || u._untarget || Math.hypot(u.x - T.x, u.y - T.y) > T.R + u.size * 0.6) continue;
      T.hit.add(u); u.takeDamage(JY.T_DMG, o);
      if (!u.dead && !(typeof _ccImmune === 'function' && _ccImmune(u))) { u._jyAir = { t: 0, air: JY.T_AIR, T: JY.T_AIR + JY.T_STUN }; u.stun = Math.max(u.stun || 0, JY.T_AIR + JY.T_STUN); u.vx = 0; u.vy = 0; }
    }
    for (const u of _summonFoes(T.team)) { if (T.hit.has(u) || Math.hypot(u.x - T.x, u.y - T.y) > T.R + (u.size || 20)) continue; T.hit.add(u); _summonTakeDamage(u, JY.T_DMG, o); }
    if (T.left <= 0 || T.x < -T.R || T.x > W + T.R || T.y < -T.R || T.y > H + T.R) { T.fade = (T.fade || 0) + 1; if (T.fade > 12) jyTor.splice(i, 1); }
  }
  for (const u of fighters) {
    const A = u._jyAir; if (!A) continue; if (u.dead) { u._jyAir = null; continue; }
    A.t++; u.vx = 0; u.vy = 0;
    if (A.t === A.air) { addShake(6, 8); spawnParticles(u.x, u.y + u.size * 0.7, '#cfd8dc', 8, false, false); playSample('hit_heavy', 0.7, 0.4); }   // rơi phịch xuống
    if (A.t >= A.T) u._jyAir = null;
  }
  for (const Wl of jyWalls) { Wl.t++; _jyWallBlock(Wl); }
  if (jyWalls.length) jyWalls = jyWalls.filter(w => w.t < JY.WW_T);
  for (const C of jyCuts) C.t++;
}
// ---------- tường gió ----------
function _jyShots(fn) {   // duyệt mọi đạn / vật bay: mảng projectiles chung + các hệ đạn riêng (CV_SYS của Catvader)
  for (let i = projectiles.length - 1; i >= 0; i--) { const p = projectiles[i]; if (fn(p, p.x, p.y, p.team, projectiles, p.size || 4) === 'del') projectiles.splice(i, 1); }
  if (typeof CV_SYS === 'undefined') return;
  for (const S of CV_SYS) { let A; try { A = S.arr(); } catch (e) { continue; } if (!A) continue;
    for (let i = A.length - 1; i >= 0; i--) { const o = A[i]; if (!o || (S.ok && !S.ok(o))) continue; const tm = S.team ? S.team(o) : o.team; if (tm === undefined) continue;
      const P = S.pos ? S.pos(o) : o; if (fn(o, P.x, P.y, tm, A, S.r ? S.r(o) : 6) === 'del') A.splice(i, 1); } }
}
function _jyWallTry(f) {   // có đạn địch đang bay tới gần → dựng tường gió chắn giữa
  let best = null, bd = W * 0.5;
  _jyShots((o, x, y, tm) => { if (tm === f.team) return; const d = Math.hypot(x - f.x, y - f.y); if (d < bd && d > f.size * 1.2) { bd = d; best = { x, y }; } });
  if (!best) return;
  const S = _jyS(f), a = Math.atan2(best.y - f.y, best.x - f.x), cx = f.x + Math.cos(a) * f.size * 1.7, cy = f.y + Math.sin(a) * f.size * 1.7, L = f.size * JY.WW_LEN / 2, px = -Math.sin(a), py = Math.cos(a);
  jyWalls.push({ team: f.team, x0: cx - px * L, y0: cy - py * L, x1: cx + px * L, y1: cy + py * L, a, s: f.size, t: 0, prev: new WeakMap() });
  S.ww = JY.WW_CD; f._smSwingT = 14; f._smSide = -(f._smSide || 1); f.attackAvatarTimer = 14;
  playSample('jy_wall', 1.0, 1.2); playSample('sm_schwing', 0.6, 0.5);
}
function _jyWallBlock(Wl) {
  if (Wl.t < 4) return;   // vệt kiếm kẻ xong mới thành tường
  _jyShots((o, x, y, tm, arr, r) => {
    if (tm === Wl.team) return;
    const pv = Wl.prev.get(o); Wl.prev.set(o, [x, y]);
    const near = _jySegD(x, y, Wl.x0, Wl.y0, Wl.x1, Wl.y1) <= r + Wl.s * 0.18, cross = pv && _jyCross(pv[0], pv[1], x, y, Wl.x0, Wl.y0, Wl.x1, Wl.y1);
    if (!near && !cross) return;
    spawnParticles(x, y, '#e0f7fa', 6, false, false); jyFx.push({ k: 'puff', x, y, t: 0, T: 16 });
    return 'del';
  });
}
// ---------- kết liễu ----------
function _jyExecStart(f, e) {
  const dir = e.x >= f.x ? 1 : -1, go = e.size + f.size + 34;
  // lướt XUYÊN QUA địch theo đúng hướng lao (cả ngang lẫn dọc); địch sát tường / góc → xoay dần hướng tới khi đáp được cách địch đủ xa (không đứng chồng lên nó)
  const base = Math.atan2(e.y - f.y, e.x - f.x), cl = (v, m) => Math.max(f.size, Math.min(m - f.size, v));
  let x1 = cl(e.x + dir * go, W), y1 = cl(e.y, H), best = -1;
  for (const da of [0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5, 2.0, -2.0, 2.6, -2.6]) {
    const a = base + da, cx = cl(e.x + Math.cos(a) * go, W), cy = cl(e.y + Math.sin(a) * go, H), d = Math.hypot(cx - e.x, cy - e.y);
    if (d >= go * 0.85) { x1 = cx; y1 = cy; best = 1; break; }
    if (d > best) { best = d; x1 = cx; y1 = cy; }
  }
  const a = Math.PI / 2;   // ⚔️ (anh 15/12) chém DỌC: đôi nửa người trái / phải + xẻ dọc cả sàn
  jyEx = { f, e, t: 0, x0: f.x, y0: f.y, x1, y1, ex: e.x, ey: e.y, a };
  f._jyExPose = true; f._jyFaceAway = false; f.vx = f.vy = 0; f._jyStabT = 0; f._smSwingT = 0;
  smFx.push({ k: 'ribbon', x0: f.x, y0: f.y, x1, y1, t: 0, T: JY.EX_DASH + 26, s: f.size });   // dải lụa lướt (của chính Joninn)
  playSample('sm_schwing', 1.0); playSample('jy_omae_fast', 1.0);
}
function _jyExecTick(f) {
  const X = jyEx, e = X.e; X.t++;
  f.vx = 0; f.vy = 0;
  if (e && !e.dead) { e.x = X.ex; e.y = X.ey; e.vx = 0; e.vy = 0; e.stun = Math.max(e.stun || 0, 4); }
  if (X.t <= JY.EX_DASH) { const u = X.t / JY.EX_DASH, k = 1 - Math.pow(1 - u, 3), px = f.x, py = f.y; f.x = X.x0 + (X.x1 - X.x0) * k; f.y = X.y0 + (X.y1 - X.y0) * k;
    if (f._lastSprite && X.t % 2 === 0) smFx.push({ k: 'ghost', x: px, y: py, sp: f._lastSprite, t: 0, T: 14 });
    if (X.t === JY.EX_DASH) { f._jyFaceAway = true; addShake(5, 8); } return; }
  if (X.t === JY.EX_CUT - 6) { f._jyExPose = false; playSample('bk_clang', 0.7, 0.4); }   // tra kiếm "cạch"
  if (X.t === JY.EX_CUT) {
    if (e && !e.dead) {
      e._jyCut = { a: X.a }; e._jyCutDone = true;
      jyCuts.push({ x: e.x, yc: e.y + e.size * 0.75, t: 0, sd: (tick * 7919) >>> 0 });   // 🪨 (anh 15/12) sàn bị xẻ DỌC suốt từ mép trên xuống hết mặt trước → sân tách làm đôi
      jyFx.push({ k: 'slash', x: e.x, y: e.y - e.size * 0.2, a: X.a, L: e.size * 3.4, t: 0, T: 12 });
      addShake(12, 16); playSample('ninja_slash', 1.0); playSample('se_rock_break', 0.8, 0.8);
      _smExecKill = true; try { _forceKill(e, f); } finally { _smExecKill = false; }
      if (!e.dead) e._jyCut = null;   // biến hình / bất tử của con khác: để nó tự xử
    }
  }
  if (X.t >= JY.EX_CUT + 24 || f.dead) { f._jyFaceAway = false; f._jyExPose = false; f.cooldown = JY.Q_CD; jyEx = null; }
}
// địch chết vì nhát kết liễu → 2 NỬA DỌC tách ra đổ 2 bên (gọi từ _fighterDeathFx)
function _jyHalvesStart(f, L) {
  jyHalves.push({ L: { img: L.img, sx: L.sx, sy: L.sy, sw: L.sw, sh: L.sh, dw: L.dw, dh: L.dh, fl: (L.fl !== undefined ? L.fl : L.flip) }, x: f.x, y: f.y, a: f._jyCut.a, t: 0, size: f.size, color: f.color });
}
// ---------- vẽ ----------
function _jyCutGeo(C) {   // khe dọc: lan từ chỗ chém lên + xuống (8 nhịp), rộng dần (14 nhịp), mép răng cưa đá vỡ
  const u = W / 480, top = -40 * u, bot = H + 70 * u, k = 1 - Math.pow(1 - Math.min(1, C.t / 8), 3), w = (1 - Math.pow(1 - Math.min(1, C.t / 14), 3)) * 9 * u + 1;
  const y0 = C.yc - (C.yc - top) * k, y1 = C.yc + (bot - C.yc) * k, n = Math.max(2, Math.ceil((y1 - y0) / (14 * u))), Lp = [], Rp = [];
  for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n, tip = Math.min(1, Math.min(y - y0, y1 - y) / (30 * u) + (k >= 1 ? 1 : 0)), zz = (_jyH(C.sd + i) - 0.5) * 6 * u;
    Lp.push([C.x - w * tip + zz - (_jyH(C.sd + i + 99) * 2.5 * u), y]); Rp.push([C.x + w * tip + zz + (_jyH(C.sd + i + 199) * 2.5 * u), y]); }
  return { Lp, Rp, y0, y1, w };
}
function _jyFloorHoles() {   // khe sàn bị xẻ (lỗ thật — canvas nền lộ ra, KHÔNG tô nền giả)
  let any = false;
  for (const C of jyCuts) { const G = _jyCutGeo(C), P = G.Lp.concat(G.Rp.slice().reverse());
    ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); any = true; }
  return any;
}
function _jyDrawUnder() {   // mặt sàn: mép khe xẻ (nét tối mỏng ôm 2 bờ) — nằm TRÊN lớp sàn
  for (const C of jyCuts) { const G = _jyCutGeo(C);
    ctx.save(); ctx.strokeStyle = 'rgba(20,16,30,0.6)'; ctx.lineWidth = Math.max(1.5, W / 480 * 1.6); ctx.lineJoin = 'round';
    for (const S of [G.Lp, G.Rp]) { ctx.beginPath(); S.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }
    ctx.restore(); }
}
function _jyTorDraw(T) {   // 🌪️ lốc: phễu gió xoáy (các vòng elip nét trắng-xanh, rộng dần lên trên), nghiêng theo hướng bay
  const fade = T.fade ? Math.max(0, 1 - T.fade / 12) : Math.min(1, T.t / 4), R = T.R, Hh = R * 2.6, baseY = T.y + R * 0.55;
  ctx.save(); ctx.globalAlpha = fade; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const u = i / 8, y = baseY - Hh * u, rx = R * (0.28 + 0.85 * u), ry = rx * 0.28, sway = Math.sin(T.t * 0.35 + i * 0.9) * R * 0.12 * u, ph = T.t * 0.5 + i * 1.3;
    ctx.strokeStyle = i % 2 ? 'rgba(225,245,254,0.85)' : 'rgba(128,222,234,0.7)'; ctx.lineWidth = Math.max(1.5, R * (0.07 - 0.03 * u));
    ctx.beginPath(); ctx.ellipse(T.x + sway, y, rx, ry, 0, ph % (Math.PI * 2), ph % (Math.PI * 2) + Math.PI * 1.35); ctx.stroke();
  }
  for (let j = 0; j < 6; j++) {   // lá / bụi cuốn quanh
    const th = T.t * 0.4 + j * 1.05, u = (j / 6 + T.t * 0.02) % 1, x = T.x + Math.cos(th) * R * (0.3 + 0.8 * u), y = baseY - Hh * u + Math.sin(th) * R * 0.15;
    ctx.fillStyle = j % 2 ? '#b2ebf2' : '#ffffff'; ctx.beginPath(); ctx.arc(x, y, Math.max(1.5, R * 0.05), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function _jyWallDraw(Wl) {   // 🌬️ tường gió: dải gió dựng đứng dọc vệt kiếm, các sợi gió chạy lên
  const t = Wl.t, k = t < 4 ? 0 : Math.min(1, (t - 4) / 8) * Math.min(1, (JY.WW_T - t) / 20), Hh = Wl.s * 1.9;
  ctx.save(); ctx.lineCap = 'round';
  if (t < 10) { const a = 1 - t / 10, u = Math.min(1, t / 4); ctx.globalAlpha = a; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2, Wl.s * 0.08);   // vệt kiếm kẻ ngang
    ctx.beginPath(); ctx.moveTo(Wl.x0, Wl.y0); ctx.lineTo(Wl.x0 + (Wl.x1 - Wl.x0) * u, Wl.y0 + (Wl.y1 - Wl.y0) * u); ctx.stroke(); }
  if (k > 0) {
    ctx.globalAlpha = 0.22 * k; ctx.fillStyle = '#b2ebf2';
    ctx.beginPath(); ctx.moveTo(Wl.x0, Wl.y0); ctx.lineTo(Wl.x1, Wl.y1); ctx.lineTo(Wl.x1, Wl.y1 - Hh); ctx.lineTo(Wl.x0, Wl.y0 - Hh); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 9; i++) {
      const u = (i + 0.5) / 9, bx = Wl.x0 + (Wl.x1 - Wl.x0) * u, by = Wl.y0 + (Wl.y1 - Wl.y0) * u, ph = ((t * 0.045 + _jyH(i * 7)) % 1), y0 = by - Hh * ph, len = Hh * 0.35;
      ctx.globalAlpha = 0.75 * k * Math.sin(ph * Math.PI); ctx.strokeStyle = i % 2 ? '#ffffff' : '#80deea'; ctx.lineWidth = Math.max(1.2, Wl.s * 0.045);
      ctx.beginPath(); ctx.moveTo(bx, y0); ctx.quadraticCurveTo(bx + Math.sin(t * 0.3 + i) * Wl.s * 0.12, y0 - len / 2, bx, y0 - len); ctx.stroke();
    }
  }
  ctx.restore();
}
function _jyHalfDraw(Hf) {   // (anh 15/12) chém DỌC: nửa trái / phải tách ra, đổ nghiêng ra 2 bên quanh chân, nằm ~1.4s rồi vỡ mảnh
  const { img, sx, sy, sw, sh, dw, dh, fl } = Hf.L, t = ++Hf.t;
  const sep = Math.min(1, Math.max(0, (t - 3) / 22)), e = sep * sep * (3 - 2 * sep), gap = dw * 0.07 * e, rot = 0.3 * e * e;
  const half = (c, side, ox, oy, r) => {   // side -1 = nửa trái, +1 = nửa phải (theo màn hình)
    c.save(); c.translate(ox + side * gap, oy + dh / 2); c.rotate(side * r); c.translate(0, -dh / 2);   // xoay quanh CHÂN của nửa đó
    c.beginPath(); c.rect(side < 0 ? -dw : 0, -dh, dw, dh * 2); c.clip();
    if (fl) c.scale(-1, 1); c.drawImage(img, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh); c.restore(); };
  if (t >= 88) {
    const S = Math.ceil(Math.max(dw, dh) * 1.7);
    for (const sd of [-1, 1]) { const cv = document.createElement('canvas'); cv.width = cv.height = S; cv._noMask = true; half(cv.getContext('2d'), sd, S / 2, S / 2, rot); _spawnDeathShards(Hf.x + sd * gap, Hf.y, Hf.size, Hf.color, { img: cv, sx: 0, sy: 0, sw: S, sh: S, dw: S, dh: S }); }
    playSample('death_break', 0.6); Hf.gone = true; return;
  }
  ctx.save(); ctx.translate(Hf.x, Hf.y); half(ctx, -1, 0, 0, rot); half(ctx, 1, 0, 0, rot);
  if (t < 10) { ctx.globalAlpha = 1 - t / 10; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2, dw * 0.025); ctx.beginPath(); ctx.moveTo(0, -dh * 0.6); ctx.lineTo(0, dh * 0.55); ctx.stroke(); }   // đường chém còn loé trên thân
  ctx.restore();
}
function _jyDrawOver() {
  for (const T of jyTor) _jyTorDraw(T);
  for (const Wl of jyWalls) _jyWallDraw(Wl);
  for (const Hf of jyHalves) _jyHalfDraw(Hf);
  if (jyHalves.length) jyHalves = jyHalves.filter(h => !h.gone);
  for (const q of jyFx) {
    q.t++; const u = q.t / q.T;
    ctx.save(); ctx.lineCap = 'round';
    if (q.k === 'thrust') {   // vệt kiếm đâm thẳng: lõi trắng + viền xanh, quét ra rồi mờ dần từ đuôi
      const head = Math.min(1, q.t / 3), tail = Math.max(0, (q.t - 3) / (q.T - 3)), x0 = q.x0 + Math.cos(q.a) * q.L * tail, y0 = q.y0 + Math.sin(q.a) * q.L * tail, x1 = q.x0 + Math.cos(q.a) * q.L * head, y1 = q.y0 + Math.sin(q.a) * q.L * head;
      ctx.globalAlpha = 1 - tail * 0.6; ctx.strokeStyle = 'rgba(128,222,234,0.75)'; ctx.lineWidth = q.s * 0.22; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = q.s * 0.08; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    } else if (q.k === 'slash') {   // nhát chém đôi: 1 vạch trắng mảnh xuyên qua địch + sàn
      const dx = Math.cos(q.a), dy = Math.sin(q.a);
      ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2, q.L * 0.03 * (1 - u));
      ctx.beginPath(); ctx.moveTo(q.x - dx * q.L / 2, q.y - dy * q.L / 2); ctx.lineTo(q.x + dx * q.L / 2, q.y + dy * q.L / 2); ctx.stroke();
    } else if (q.k === 'puff') {   // đạn tan vào tường gió
      ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#e0f7fa'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q.x, q.y, 4 + 14 * u, 0, Math.PI * 2); ctx.stroke();
    } else if (q.k === 'charge' && q.f && !q.f.dead) {   // vừa đủ 2 Q: vòng gió cuộn quanh Cheems
      ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#80deea'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(q.f.x, q.f.y + q.f.size * 0.3, q.f.size * (0.8 + 0.5 * u), q.f.size * (0.25 + 0.15 * u), 0, u * 6, u * 6 + Math.PI * 1.4); ctx.stroke();
    }
    ctx.restore();
  }
  if (jyFx.length) jyFx = jyFx.filter(q => q.t < q.T);
  for (const f of fighters) {   // 2 vạch cộng dồn Q dưới chân (luật: số đếm / stack nằm DƯỚI CHÂN)
    if (f.type !== 'samuraicheems' || f.dead || !f._jy) continue;
    const y = _footY(f) + 6, q = f._jy.q;
    for (let i = 0; i < 2; i++) { const x = f.x + (i - 0.5) * 14; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = i < q ? (q >= 2 ? '#80deea' : '#e0f7fa') : 'rgba(255,255,255,0.18)'; ctx.fillRect(-3.5, -3.5, 7, 7); ctx.restore(); }
  }
}
// kiếm sáng (đủ 2 Q): vầng gió quấn quanh lưỡi — gọi trong _smKatana trước khi vẽ lưỡi
function _jyBladeGlow(P, b0, B, tw) {
  const pulse = 0.75 + 0.25 * Math.sin(tick * 0.4);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const [w, c] of [[tw * 3.2, 'rgba(77,208,225,0.25)'], [tw * 1.8, 'rgba(178,235,242,0.45)']]) { ctx.strokeStyle = c; ctx.lineWidth = w * pulse; ctx.beginPath(); ctx.moveTo(...P(b0, 0)); ctx.lineTo(...P(b0 + B, B * 0.03)); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = Math.max(1, tw * 0.25);   // sợi gió xoắn quanh lưỡi
  ctx.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20, q = P(b0 + B * u, Math.sin(u * 18 - tick * 0.5) * tw * 0.9); i ? ctx.lineTo(...q) : ctx.moveTo(...q); } ctx.stroke();
  ctx.restore();
}
