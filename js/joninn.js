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
  T_AIR: 64, T_STUN: 60,                     // bị cuốn tung lên (tick) · choáng sau khi rơi xuống 1s
  WW_CD: 420, WW_T: 180, WW_LEN: 3.6,        // tường gió: hồi 7s · đứng 3s · dài = size × WW_LEN
  EXEC_HP: 150, MARK_T: 30, EX_DASH: 8, EX_SH0: 16, EX_SH1: 67, EX_CUT: 76,   // EX_SH0→EX_SH1: kiếm trượt từ từ vào vỏ, "cạch" đúng lúc nói dứt câu · kết liễu: ngưỡng máu · lướt (tick) · lúc chém đôi (sau khi "omae" vừa dứt)
};
let jyFx = [], jyTor = [], jyWalls = [], jyCuts = [], jyHalves = [], jyEx = null;
function _jyReset() { jyFx = []; jyTor = []; jyWalls = []; jyCuts = []; jyHalves = []; jyEx = null; jyZ = null; _jyMusStop(); }
function _jyH(n) { n = (n ^ 61) ^ (n >>> 16); n = (n + (n << 3)) >>> 0; n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d) >>> 0; n ^= n >>> 15; return (n >>> 0) / 4294967296; }
function _jyS(f) { return f._jy || (f._jy = { q: 0, ww: 150 }); }
function _jyFoe(f, u) { return u && u !== f && !u.dead && u.team !== f.team && !u._untarget; }
function _jySegD(px, py, x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, k = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L2)); return Math.hypot(px - x0 - dx * k, py - y0 - dy * k); }
function _jyCross(ax, ay, bx, by, cx, cy, dx, dy) { const d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx); if (Math.abs(d) < 1e-9) return false; const u = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d, v = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d; return u >= 0 && u <= 1 && v >= 0 && v <= 1; }

// ---------- ☠️ (anh 15/12 "lúc địch vào ngưỡng máu tử lên nhạc, có hình kiếm trên đầu") ----------
// Địch vừa tụt xuống ngưỡng kết liễu → nhạc Zoro "King of Hell" + thanh katana treo trên đầu địch. Giữ MARK_T nhịp cho người xem kịp thấy rồi mới lướt
// (trong lúc đó Joninn không đâm thường, khỏi giết mất trước khi kết liễu). Địch hồi máu lên lại / Joninn chết → mất dấu, tắt nhạc.
let _jyMus = null;
function _jyMusStop() { if (_jyMus) { try { _jyMus.pause(); } catch (e) {} _jyMus = null; } }
function _jyMarkTick(f, e) {
  const ok = !f.dead && e && !e.dead && e.hp > 0 && e.hp <= JY.EXEC_HP && !e._jyCutDone && fighters.includes(e) && e.team !== f.team;
  if (f._jyMk && (!ok || f._jyMk.e !== e)) { const o = f._jyMk.e; f._jyMk = null; if (f.dead || (o && !o.dead && !ok)) _jyMusStop(); }
  if (ok && !f._jyMk) { f._jyMk = { e, t: 0 }; if (!_jyMus || _jyMus.ended) _jyMus = playSample('jy_koh', 0.9); }
  if (f._jyMk) f._jyMk.t++;
}
function _jyMarkDraw(f) {   // biểu tượng katana bản to dựng đứng, mũi chĩa xuống đầu địch: rơi phập xuống 6 nhịp rồi treo nhún nhẹ
  const M = f._jyMk, e = M && M.e; if (!e || e.dead || f.dead) return;
  const u = Math.min(1, M.t / 6), S = e.size, top = (e._hpTopY != null ? e._hpTopY : e.y - S * 1.5);
  const tip = top - 4 - (1 - u * u) * S * 1.6 + (u >= 1 ? Math.sin((M.t - 6) * 0.13) * 1.6 - 1.6 : 0);
  const B = S * 1.0, w = S * 0.12, gy = -B, ol = Math.max(2, S * 0.07);   // B: dài lưỡi · w: nửa bề ngang lưỡi · gy: chỗ chắn kiếm
  const blade = () => { ctx.beginPath(); ctx.moveTo(w * 0.5, 0); ctx.quadraticCurveTo(w * 1.7, -B * 0.5, w, gy); ctx.lineTo(-w, gy); ctx.quadraticCurveTo(-w * 0.25, -B * 0.5, -w * 0.75, -B * 0.16); ctx.closePath(); };
  const guard = () => { ctx.beginPath(); ctx.roundRect(-S * 0.27, gy - S * 0.1, S * 0.54, S * 0.12, S * 0.05); }, grip = () => { ctx.beginPath(); ctx.roundRect(-w * 0.85, gy - S * 0.5, w * 1.7, S * 0.42, S * 0.05); };
  ctx.save(); ctx.globalAlpha = Math.min(1, M.t / 3); ctx.translate(e.x, tip); ctx.lineJoin = 'round';
  ctx.strokeStyle = '#05070c'; ctx.lineWidth = ol * 2; for (const d of [grip, blade, guard]) { d(); ctx.stroke(); }
  grip(); ctx.fillStyle = '#16323a'; ctx.fill();
  ctx.strokeStyle = '#e8fffb'; ctx.lineWidth = Math.max(1, S * 0.04); for (let n = 0; n < 3; n++) { const y = gy - S * (0.18 + n * 0.12); ctx.beginPath(); ctx.moveTo(-w * 0.8, y); ctx.lineTo(w * 0.8, y - S * 0.07); ctx.stroke(); }
  blade(); ctx.fillStyle = '#f4ffff'; ctx.fill();
  ctx.save(); blade(); ctx.clip(); ctx.fillStyle = '#1dcdbe'; ctx.beginPath(); ctx.moveTo(w * 0.45, 0); ctx.quadraticCurveTo(w * 0.75, -B * 0.5, w * 0.25, gy); ctx.lineTo(w * 3, gy); ctx.lineTo(w * 3, 0); ctx.fill(); ctx.restore();   // sống kiếm xanh ngọc
  guard(); ctx.fillStyle = '#ffc93c'; ctx.fill(); ctx.restore();
  if (M.t >= 6 && M.t < 15) { const r = S * 0.6 * Math.sin(Math.PI * (M.t - 5) / 10), y = tip;   // mũi kiếm loé 1 chấm sao lúc dừng
    ctx.save(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(e.x - r, y); ctx.quadraticCurveTo(e.x, y, e.x, y - r); ctx.quadraticCurveTo(e.x, y, e.x + r, y); ctx.quadraticCurveTo(e.x, y, e.x, y + r); ctx.quadraticCurveTo(e.x, y, e.x - r, y); ctx.fill(); ctx.restore(); }
}

// ---------- mỗi nhịp của Joninn (thay hẳn _smTick cũ) ----------
function _jyTick(f) {
  const S = _jyS(f);
  if ((f._smSwingT || 0) > 0) f._smSwingT--;
  if ((f._jyStabT || 0) > 0) f._jyStabT--;
  if ((f._jyLeanT || 0) > 0) f._jyLeanT--;
  if (S.ww > 0) S.ww--;
  _jyMarkTick(f, jyEx && jyEx.f === f ? jyEx.e : f.enemy);
  if (jyEx && jyEx.f === f) { _jyExecTick(f); return true; }
  if (f.dead || (typeof _hardCC === 'function' && _hardCC(f)) || (f.stun || 0) > 0) return true;
  if ((typeof _arIsChick === 'function' && _arIsChick(f)) || (typeof _arIsStone === 'function' && _arIsStone(f))) return true;
  const e = f.enemy;
  if (f._jyMk && f._jyMk.e === e && f._jyMk.t >= JY.MARK_T) { const L = _jyExecPath(f, e); if (L) { _jyExecStart(f, e, L); return true; } }   // (anh 15/12) đủ ngưỡng máu + PHÍA SAU địch còn chỗ trống mới lướt; chưa có chỗ thì đánh tiếp
  if (S.ww <= 0) _jyWallTry(f);
  return true;
}
// ---------- Q (gọi từ _smAttack mỗi nhịp có địch) ----------
function _jyAttack(f, e, dist) {
  if (!e || e.dead || (jyEx && jyEx.f === f) || f.cooldown > 0 || (f._jyMk && f._jyMk.t < JY.MARK_T)) return true;
  const S = _jyS(f), reach = f.size + e.size + MELEE_REACH * JY.Q_REACH;
  if (S.q >= 2) { if (dist <= W * 0.5) { _jyTornado(f, e); S.q = 0; f.cooldown = JY.Q_CD; } return true; }
  if (dist > reach) return true;
  _jyStab(f, e, reach); S.q++; f.cooldown = JY.Q_CD;
  return true;
}
function _jyStab(f, e, reach) {
  const a = Math.atan2(e.y - f.y, e.x - f.x), L = reach + e.size * 0.3, x1 = f.x + Math.cos(a) * L, y1 = f.y + Math.sin(a) * L, w = f.size * 0.42;
  for (const u of fighters) if (_jyFoe(f, u) && _jySegD(u.x, u.y, f.x, f.y, x1, y1) <= u.size * 0.85 + w) { u.takeDamage(JY.Q_DMG, f); _jyKnock(u, a, JY.Q_DMG); }
  for (const u of _summonFoes(f.team)) if (_jySegD(u.x, u.y, f.x, f.y, x1, y1) <= (u.size || 20) + w) _summonTakeDamage(u, JY.Q_DMG, f);
  f._jyStabT = 12; f.attackAvatarTimer = 12; f._jyAimA = a; f._jyLeanT = 14;   // (anh 15/12) thân nghiêng + kiếm chĩa ĐÚNG hướng địch
  jyFx.push({ k: 'thrust', x0: f.x, y0: f.y, a, L, s: f.size, t: 0, T: 14 });
  playSample('jy_q', 1.0, 0.6);
  if (_jyS(f).q + 1 >= 2) jyFx.push({ k: 'charge', f, t: 0, T: 18 });   // vừa đủ 2 → gió cuộn quanh lưỡi
}
function _jyTornado(f, e) {
  const a = Math.atan2(e.y - f.y, e.x - f.x), D = W * JY.T_DIST;
  jyTor.push({ x: f.x + Math.cos(a) * f.size * 0.6, y: f.y + Math.sin(a) * f.size * 0.6, vx: Math.cos(a) * JY.T_SPD, vy: Math.sin(a) * JY.T_SPD, left: D, R: f.size * 0.95, team: f.team, owner: f, t: 0, hit: new Set(), sd: (tick * 131) >>> 0 });
  f._jyStabT = 12; f._smSwingT = 0; f.attackAvatarTimer = 14; f._jyAimA = a; f._jyLeanT = 16;   // tung lốc = đâm kiếm về phía địch, thân nghiêng theo
  playSample('jy_hasagi', 1.0); playSample('jy_tornado', 0.85, 1.2);
}
// ---------- lốc + bị cuốn tung ----------
// 🌪️ (anh 15/12) bị lốc cuốn: vọt lên 14 nhịp → LƠ LỬNG XOAY TÍT 34 nhịp → rơi phịch 16 nhịp (rồi choáng nốt T_STUN)
const JY_UP = 14, JY_FALL = 16;
function _jyAirLift(u) { const A = u._jyAir; if (!A || A.t >= A.air) return 0; const Hm = (u.size || 40) * 2.3, t = A.t;
  if (t < JY_UP) { const k = t / JY_UP; return Hm * (1 - (1 - k) * (1 - k)); }
  if (t < A.air - JY_FALL) return Hm * (1 + 0.08 * (t - JY_UP) / (A.air - JY_FALL - JY_UP));   // trôi lên rất nhẹ trong lốc (không nhún)
  const k = (t - (A.air - JY_FALL)) / JY_FALL; return Hm * 1.08 * (1 - k * k); }
function _jyAirSpin(u) { const A = u._jyAir; if (!A || A.t >= A.air) return 0; const k = Math.min(1, A.t / (A.air - 4)), e = 1 - Math.pow(1 - k, 2.2);   // ~2.5 vòng, chậm dần, đáp xuống đúng thẳng đứng
  return (u._jyAirDir || 1) * e * Math.PI * 5; }
function _jyWorldTick() {
  if (_jyMus && !fighters.some(u => u.type === 'samuraicheems' && !u.dead)) _jyMusStop();   // Joninn gục → tắt nhạc
  for (let i = jyTor.length - 1; i >= 0; i--) {
    const T = jyTor[i]; T.t++; T.x += T.vx; T.y += T.vy; T.left -= JY.T_SPD;
    const o = T.owner;
    for (const u of fighters) {
      if (T.fade || u.dead || u.team === T.team || T.hit.has(u) || u._untarget || Math.hypot(u.x - T.x, u.y - T.y) > T.R + u.size * 0.6) continue;
      T.hit.add(u); u.takeDamage(JY.T_DMG, o);
      if (!u.dead && !(typeof _ccChan === 'function' && _ccChan(u))) { u._jyAir = { t: 0, air: JY.T_AIR, T: JY.T_AIR + JY.T_STUN }; u._jyAirDir = T.vx >= 0 ? 1 : -1; u.stun = Math.max(u.stun || 0, JY.T_AIR + JY.T_STUN); u.vx = 0; u.vy = 0; }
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
  S.ww = JY.WW_CD; f._jyAimA = a; f._jyLeanT = 14; f._smSwingT = 14; f._smSide = -(f._smSide || 1); f.attackAvatarTimer = 14;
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
// (anh 15/12) lướt XUYÊN QUA người địch theo đúng hướng Joninn → địch (ở dưới thì lướt lên, ở bên phải thì lướt sang trái…).
//   Điểm đáp ở phía bên kia địch, cách đủ xa; chỉ được lệch hướng chút ít (≤0.25 rad) — vẫn phải đi qua người địch. Không có chỗ → null (chưa kết liễu).
function _jyExecPath(f, e) {
  const go = e.size + f.size + 34, m = f.size + 4, base = Math.atan2(e.y - f.y, e.x - f.x);
  for (const da of [0, 0.12, -0.12, 0.25, -0.25]) {
    const a = base + da, x1 = e.x + Math.cos(a) * go, y1 = e.y + Math.sin(a) * go;
    if (x1 >= m && x1 <= W - m && y1 >= m && y1 <= H - m) return { x1, y1 };
  }
  return null;
}
function _jyExecStart(f, e, L) {
  const x1 = L.x1, y1 = L.y1;
  const a = Math.atan2(y1 - f.y, x1 - f.x);   // ⚔️ (anh 15/12 "cắt chuẩn theo nhát chém lướt qua") đường chém = ĐÚNG hướng lướt: thân địch + sàn bị xẻ dọc theo đường này
  jyEx = { f, e, t: 0, x0: f.x, y0: f.y, x1, y1, ex: e.x, ey: e.y, a };
  _jyZStart(jyEx);   // khung tối + vệt neon
  f._jyExPose = true; f._jyExIn = false; f._jyFaceAway = false; f.vx = f.vy = 0; f._jyStabT = 0; f._smSwingT = 0;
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
  if (X.t === JY.EX_SH0) playSample('jy_sheath', 0.9);   // 🗡️ (anh 15/12 "vừa nói vừa tra kiếm vào vỏ, có tiếng tra kiếm") "xoẹt" trượt vỏ 0.85s rồi "cạch" (tiếng tra kiếm One Piece) đúng EX_SH1
  if (X.t === JY.EX_SH1) { f._jyExPose = false; f._jyExIn = true; }   // kiếm vào hết vỏ → về ảnh gốc (chuôi nằm trong vỏ)
  if (X.t === JY.EX_CUT - 5) playSample('zoro_blade', 1.0);   // ⚔️ (anh 15/12) tiếng chém Zoro (myinstants rononoa zoro): "omae wa mou shindeiru" vừa dứt (~1.15s) là tới — tiếng nghe từ 0.08s → phát sớm 5 nhịp, rơi ĐÚNG nhát xẻ đôi
  if (X.t === JY.EX_CUT) {
    if (e && !e.dead) {
      e._jyCut = { a: X.a }; e._jyCutDone = true;
      jyCuts.push({ x: e.x, y: e.y + e.size * 0.6, a: X.a, t: 0, sd: (tick * 7919) >>> 0 });   // 🪨 sàn bị xẻ theo ĐÚNG đường lướt, chạy suốt từ mép sân này sang mép kia (qua chân địch) → sân tách làm đôi
      _jyZCut(); hitStopFrames = Math.max(hitStopFrames, JZ_INK);   // ⚔️ tranh mực + lưỡi chém khổng lồ (khựng hình 0.1s)
      addShake(20, 26); playSample('se_rock_break', 0.5, 0.6);   // sàn nứt (nhỏ, nằm dưới tiếng Zoro)
      _smExecKill = true; try { _forceKill(e, f); } finally { _smExecKill = false; }
      if (!e.dead) e._jyCut = null;   // biến hình / bất tử của con khác: để nó tự xử
    }
  }
  if (X.t >= JY.EX_CUT + 24 || f.dead) { f._jyFaceAway = false; f._jyExPose = false; f._jyExIn = false; f.cooldown = JY.Q_CD; jyEx = null; }
}
// địch chết vì nhát kết liễu → 2 NỬA tách theo đúng đường chém, ~1s sau tan biến (gọi từ _fighterDeathFx)
function _jyHalvesStart(f, L) {
  jyHalves.push({ L: { img: L.img, sx: L.sx, sy: L.sy, sw: L.sw, sh: L.sh, dw: L.dw, dh: L.dh, fl: (L.fl !== undefined ? L.fl : L.flip) }, x: f.x, y: f.y, a: f._jyCut.a, t: -14, size: f.size, color: f.color });   // t âm: chờ lưỡi chém qua rồi 2 nửa mới tách (nhìn rõ)
}
// ---------- ⚔️ HIỆU ỨNG NHÁT KẾT LIỄU (anh 15/12 "effect slash lực hơn, tham khảo Zoro OP") ----------
// Nhịp học từ đoạn Zoro chém King (Shishi Sonson): lướt xong cả khung TỐI ĐEN + 1 vệt neon nằm dưới chân địch, giữ yên trong lúc nói "omae…"
//   → trên người địch hiện 1 sợi sáng mảnh phình dần → đúng tiếng chém: 2 khung tranh mực (trắng rồi đen) → LƯỠI CHÉM khổng lồ xé ngang cả màn
//   + ánh sáng phụt ra từ vết chém + mảnh sáng văng → tối tan dần, khe sàn còn sáng. Màu gió xanh ngọc của Joninn. Chỉ để VẼ, không đổi luật chơi, không Math.random.
// Trước nhát chém chạy theo jyEx.t (nhịp trận), sau nhát chém chạy theo c (nhịp vẽ — vẫn chạy lúc khựng hình).
const JZ_INK = 6;   // 2 khung tranh mực, mỗi khung 3 nhịp (= số nhịp khựng hình lúc chém)
let jyZ = null;
function _jyZStart(X) { const e = X.e; jyZ = { X, f: X.f, e, a: X.a, x: e.x, y: e.y, s: e.size, c: -1, sd: (tick * 7919) >>> 0, eL: null, fL: null }; }
function _jyZCut() { const Z = jyZ; if (!Z) return; Z.c = 0; Z.eL = Z.e._lastSprite; Z.fL = Z.f._lastSprite; Z.x = Z.e.x; Z.y = Z.e.y; }
function _jyZLens(x, y, a, L, w, col, al) {   // lưỡi sáng 2 đầu nhọn, dài L, dày w
  if (w < 0.3 || al <= 0) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, al); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-L / 2, 0);
  ctx.quadraticCurveTo(-L * 0.12, -w / 2, L * 0.08, -w / 2); ctx.quadraticCurveTo(L * 0.3, -w / 2, L / 2, 0); ctx.quadraticCurveTo(L * 0.3, w / 2, L * 0.08, w / 2); ctx.quadraticCurveTo(-L * 0.12, w / 2, -L / 2, 0); ctx.fill(); ctx.restore();
}
function _jyZUnder() {   // dưới nhân vật: khung tối + vệt neon trên sàn
  const Z = jyZ; if (!Z) return;
  if (Z.c < 0 && jyEx !== Z.X) { jyZ = null; return; }
  if (Z.c >= 0 && ++Z.c > 64) { jyZ = null; return; }
  const T = Z.X.t, c = Z.c, s = Z.s, cv = _fxCoverRect(1.15), D = Math.hypot(cv[2], cv[3]), fy = Z.y + s * 0.6;
  const dk = c < 0 ? Math.max(0, Math.min(1, (T - 3) / 6)) : c < 22 ? 1 : Math.max(0, 1 - (c - 22) / 30);
  ctx.save(); ctx.globalAlpha = 0.88 * dk; ctx.fillStyle = '#02060b'; ctx.fillRect(cv[0], cv[1], cv[2], cv[3]); ctx.restore();
  // ánh xanh ngọc hắt 2 bên vệt neon
  const gl = c < 0 ? dk * 0.42 : 0.75 * Math.max(0, 1 - c / 44), gh = s * (c < 0 ? 1.7 : 3);
  ctx.save(); ctx.translate(Z.x, fy); ctx.rotate(Z.a); const g = ctx.createLinearGradient(0, -gh, 0, gh);
  g.addColorStop(0, 'rgba(29,205,190,0)'); g.addColorStop(0.5, 'rgba(29,205,190,1)'); g.addColorStop(1, 'rgba(29,205,190,0)'); ctx.globalAlpha = gl; ctx.fillStyle = g; ctx.fillRect(-D, -gh, D * 2, gh * 2); ctx.restore();
  // vệt neon: phóng dọc đường lướt rồi nằm yên, mảnh dần; lúc chém bừng lên theo khe sàn
  const k = Math.min(1, T / 7), w = c < 0 ? s * (T < 12 ? 0.34 - 0.018 * T : 0.12) * (0.88 + 0.12 * _jyH(Z.sd + (T >> 1))) : s * 0.42 * Math.pow(Math.max(0, 1 - c / 46), 2);
  const L = D * 2 * k, ox = Math.cos(Z.a) * D * (k - 1) * 0.5, oy = Math.sin(Z.a) * D * (k - 1) * 0.5;
  _jyZLens(Z.x + ox, fy + oy, Z.a, L, w * 2.4, '#19b8a8', 0.6); _jyZLens(Z.x + ox, fy + oy, Z.a, L, w, '#e8fffb', 1);
}
function _jyZSil(L, u, x, y, col) {   // bóng đặc của nhân vật trong khung tranh mực
  if (!L || !L.img) return; const m = _tintMask(L.img, col); if (!m) return;
  ctx.save(); ctx.translate(x, y); if (L.fl !== undefined ? L.fl : L.flip) ctx.scale(-1, 1); ctx.drawImage(m, L.sx, L.sy, L.sw, L.sh, -L.dw / 2, -L.dh / 2, L.dw, L.dh); ctx.restore();
}
function _jyZOver() {   // trên nhân vật: sợi sáng trên người địch → tranh mực → lưỡi chém khổng lồ + sáng phụt + mảnh sáng
  const Z = jyZ; if (!Z) return;
  const s = Z.s, a = Z.a, c = Z.c, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
  if (c < 0) {
    const k = (Z.X.t - 44) / (JY.EX_CUT - 44); if (k <= 0) return;
    const w = 1.5 + s * 0.34 * k * k * k, L = s * (1.6 + 1.6 * Math.min(1, k * 1.6));
    _jyZLens(Z.x, Z.y, a, L * 1.08, w * 2.6, '#22d3c0', 0.55); _jyZLens(Z.x, Z.y, a, L, w, '#f2fffd', 1); return;
  }
  const cv = _fxCoverRect(1.15), D = Math.hypot(cv[2], cv[3]);
  if (c <= JZ_INK) {   // 🖋️ 2 khung tranh mực: trắng (bóng đen) → đen (bóng trắng)
    const A = c <= JZ_INK / 2, bg = A ? '#ffffff' : '#04080c', fg = A ? '#05070a' : '#f4fffd';
    ctx.save(); ctx.fillStyle = bg; ctx.fillRect(cv[0], cv[1], cv[2], cv[3]);
    ctx.fillStyle = fg; ctx.beginPath();   // nét mực toả từ chỗ chém ra mép màn (dồn dọc 2 bên đường chém, chừa giữa)
    for (let i = 0; i < 74; i++) { const h = _jyH(Z.sd + i * 3 + (A ? 0 : 500)), h2 = _jyH(Z.sd + i * 5 + 77), an = i / 74 * 6.283 + (h - 0.5) * 0.1, r0 = s * (1.9 + 2.2 * h2), r1 = D * (0.5 + 0.4 * h), ww = (0.006 + 0.016 * h2) * (A ? 1 : 0.7);
      ctx.moveTo(Z.x + Math.cos(an) * r0, Z.y + Math.sin(an) * r0); ctx.lineTo(Z.x + Math.cos(an - ww) * r1, Z.y + Math.sin(an - ww) * r1); ctx.lineTo(Z.x + Math.cos(an + ww) * r1, Z.y + Math.sin(an + ww) * r1); ctx.closePath(); }
    ctx.fill(); ctx.restore();
    _jyZSil(Z.fL, Z.f, Z.f.x, Z.f.y, fg); _jyZSil(Z.eL, Z.e, Z.x, Z.y, fg);
    _jyZLens(Z.x, Z.y, a, D * 1.3, s * (A ? 0.3 : 0.6), A ? '#05070a' : '#18c9b6', 1); _jyZLens(Z.x, Z.y, a, D * 1.3, s * (A ? 0.16 : 0.36), '#ffffff', 1);
    return;
  }
  const t = c - JZ_INK;
  // 💥 sáng phụt 2 bên vết chém: gai nhọn cao ở chỗ địch, thấp dần ra 2 đầu (1 đường vẽ cho cả loạt)
  const env = t < 4 ? 0.55 + 0.45 * t / 4 : Math.max(0, 1 - (t - 4) / 17);
  if (env > 0) for (const [m, col, al] of [[1, '#1ccbb8', 0.75], [0.62, '#b9fff3', 0.9], [0.34, '#ffffff', 1]]) {
    ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = col; ctx.beginPath();
    for (let i = 0; i < 34; i++) { const h = _jyH(Z.sd + i * 11), h2 = _jyH(Z.sd + i * 23 + (t >> 1)), sd = i % 2 ? 1 : -1, d = (i / 33 - 0.5) * D * 0.95, q = d / (s * 3.2), hh = s * (0.35 + 3.4 * Math.exp(-q * q)) * (0.45 + 0.55 * h) * (0.8 + 0.2 * h2) * env * m, b = s * (0.16 + 0.2 * h) * m * env, ln = d * 0.12 + s * 0.35 * (h - 0.5);
      const X = Z.x + dx * d, Y = Z.y + dy * d; ctx.moveTo(X - dx * b, Y - dy * b); ctx.lineTo(X + dx * ln + nx * sd * hh, Y + dy * ln + ny * sd * hh); ctx.lineTo(X + dx * b, Y + dy * b); ctx.closePath(); }
    ctx.fill(); ctx.restore();
  }
  // ⚔️ lưỡi chém khổng lồ xé ngang cả màn: dày → mảnh → mất, kèm 4 vệt song song
  const bl = Math.pow(Math.max(0, 1 - t / 24), 1.6);
  if (bl > 0) {
    _jyZLens(Z.x, Z.y, a, D * 1.35, s * 1.25 * bl, '#15b5a5', 0.8); _jyZLens(Z.x, Z.y, a, D * 1.32, s * 0.85 * bl, '#a8fff0', 0.95); _jyZLens(Z.x, Z.y, a, D * 1.3, s * 0.5 * bl, '#ffffff', 1);
    for (let i = 0; i < 4; i++) { const o = [-1.15, -0.75, 0.8, 1.3][i] * s * (0.8 + 0.02 * t), l = (_jyH(Z.sd + i + 900) - 0.5) * D * 0.4 + t * s * 0.12; _jyZLens(Z.x + nx * o + dx * l, Z.y + ny * o + dy * l, a, D * (0.35 + 0.2 * _jyH(Z.sd + i)), s * 0.09 * bl, '#e8fffb', 0.9); }
  }
  // 🔹 mảnh sáng trắng viền ngọc văng 2 bên
  const al = t < 26 ? 1 : Math.max(0, 1 - (t - 26) / 22); if (al <= 0) return;
  ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = '#f4fffd'; ctx.strokeStyle = '#1fd6c2'; ctx.lineWidth = Math.max(1.5, s * 0.06); ctx.lineJoin = 'miter'; ctx.beginPath();
  for (let i = 0; i < 30; i++) { const h = _jyH(Z.sd + 300 + i * 7), h2 = _jyH(Z.sd + 400 + i * 13), h3 = _jyH(Z.sd + 600 + i * 19), sd = i % 2 ? 1 : -1, go = 1 - Math.pow(0.9, t + 1), d = (h - 0.5) * s * 5, p = sd * s * (0.6 + 5.2 * h2) * go, X = Z.x + dx * (d + d * 0.8 * go) + nx * p, Y = Z.y + dy * (d + d * 0.8 * go) + ny * p + t * t * 0.02;
    const r = s * (0.1 + 0.34 * h3 * h3) * (1 - t / 60), an = h * 6.283 + t * (h2 - 0.5) * 0.25;
    for (const [j, aa, rr] of [[0, 0, 1.5], [1, 1.9, 0.7], [2, 3.3, 1.2], [3, 4.6, 0.6]]) { const px = X + Math.cos(an + aa) * r * rr, py = Y + Math.sin(an + aa) * r * rr; j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); }
  ctx.stroke(); ctx.fill(); ctx.restore();
}
// ---------- vẽ ----------
function _jyCutGeo(C) {   // khe xẻ theo đường lướt (góc C.a): lan từ chỗ chém ra 2 đầu (8 nhịp) tới hết mép sân, rộng dần (14 nhịp), mép răng cưa đá vỡ
  const u = W / 480, dx = Math.cos(C.a), dy = Math.sin(C.a), nx = -dy, ny = dx, X0 = -40 * u, X1 = W + 40 * u, Y0 = -40 * u, Y1 = H + 70 * u;
  let s0 = -1e9, s1 = 1e9;   // đoạn của đường thẳng nằm trong khung sân (kể cả viền + mặt trước)
  for (const [p, d, lo, hi] of [[C.x, dx, X0, X1], [C.y, dy, Y0, Y1]]) { if (Math.abs(d) < 1e-6) continue; const a = (lo - p) / d, b = (hi - p) / d; s0 = Math.max(s0, Math.min(a, b)); s1 = Math.min(s1, Math.max(a, b)); }
  if (!(s1 > s0)) { s0 = -1; s1 = 1; }
  const k = 1 - Math.pow(1 - Math.min(1, C.t / 8), 3), w = (1 - Math.pow(1 - Math.min(1, C.t / 14), 3)) * 9 * u + 1, a0 = s0 * k, a1 = s1 * k;
  const n = Math.max(2, Math.ceil((a1 - a0) / (14 * u))), Lp = [], Rp = [];
  for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n, tip = k >= 1 ? 1 : Math.min(1, Math.min(t - a0, a1 - t) / (30 * u)), zz = (_jyH(C.sd + i) - 0.5) * 6 * u, px = C.x + dx * t + nx * zz, py = C.y + dy * t + ny * zz;
    const wl = w * tip + _jyH(C.sd + i + 99) * 2.5 * u, wr = w * tip + _jyH(C.sd + i + 199) * 2.5 * u; Lp.push([px - nx * wl, py - ny * wl]); Rp.push([px + nx * wr, py + ny * wr]); }
  return { Lp, Rp };
}
function _jyFloorHoles() {   // khe sàn bị xẻ (lỗ thật — canvas nền lộ ra, KHÔNG tô nền giả)
  let any = false;
  for (const C of jyCuts) { const G = _jyCutGeo(C), P = G.Lp.concat(G.Rp.slice().reverse());
    ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); any = true; }
  return any;
}
function _jyDrawUnder() { _jyZUnder();   // mặt sàn: mép khe xẻ (nét tối mỏng ôm 2 bờ) — nằm TRÊN lớp sàn
  for (const C of jyCuts) { const G = _jyCutGeo(C);
    ctx.save(); ctx.strokeStyle = 'rgba(20,16,30,0.6)'; ctx.lineWidth = Math.max(1.5, W / 480 * 1.6); ctx.lineJoin = 'round';
    for (const S of [G.Lp, G.Rp]) { ctx.beginPath(); S.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }
    ctx.restore(); }
}
function _jyTorDraw(T) {   // 🌪️ (anh 15/12 "giống lốc LoL") phễu gió trong mờ: chân hẹp cuốn bụi, đỉnh loe, các dải gió XOẮN quấn quanh thân xoay nhanh (dải trước sáng, dải sau mờ)
  const fade = T.fade ? Math.max(0, 1 - T.fade / 12) : Math.min(1, T.t / 4), R = T.R, Hh = R * 3.0, baseY = T.y + R * 0.55, N = 22, sp = T.t * 0.55;
  const cx = u => T.x + Math.sin(T.t * 0.22 + u * 3.2) * R * 0.16 * u, rx = u => R * (0.2 + 0.92 * Math.pow(u, 1.25)), yy = u => baseY - Hh * u;
  ctx.save(); ctx.globalAlpha = fade; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // bụi cuộn dưới chân
  ctx.fillStyle = 'rgba(207,216,220,0.28)'; ctx.beginPath(); ctx.ellipse(T.x, baseY, R * 0.95, R * 0.26, 0, 0, Math.PI * 2); ctx.fill();
  const back = new Path2D(), front = new Path2D();
  for (let k = 0; k < 6; k++) {   // dải gió xoắn: chia đoạn trước / sau thân
    const ph = k * Math.PI / 3 + sp;
    for (let i = 0; i < N; i++) {
      const u0 = i / N, u1 = (i + 1) / N, a0 = ph + u0 * 7.5, a1 = ph + u1 * 7.5, P = Math.sin((a0 + a1) / 2) > 0 ? front : back;
      P.moveTo(cx(u0) + Math.cos(a0) * rx(u0), yy(u0) + Math.sin(a0) * rx(u0) * 0.28); P.lineTo(cx(u1) + Math.cos(a1) * rx(u1), yy(u1) + Math.sin(a1) * rx(u1) * 0.28);
    }
  }
  ctx.strokeStyle = 'rgba(128,222,234,0.32)'; ctx.lineWidth = Math.max(1.2, R * 0.05); ctx.stroke(back);
  // thân phễu trong mờ
  const g = ctx.createLinearGradient(0, baseY, 0, baseY - Hh); g.addColorStop(0, 'rgba(178,235,242,0.42)'); g.addColorStop(0.6, 'rgba(200,240,250,0.2)'); g.addColorStop(1, 'rgba(225,245,254,0.05)');
  ctx.fillStyle = g; ctx.beginPath();
  for (let i = 0; i <= N; i++) { const u = i / N; ctx.lineTo(cx(u) - rx(u), yy(u)); }
  for (let i = N; i >= 0; i--) { const u = i / N; ctx.lineTo(cx(u) + rx(u), yy(u)); }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = Math.max(1.5, R * 0.07); ctx.stroke(front);
  // vành đỉnh loe xoay
  ctx.strokeStyle = 'rgba(225,245,254,0.55)'; ctx.lineWidth = Math.max(1.2, R * 0.045);
  ctx.beginPath(); ctx.ellipse(cx(1), yy(1), rx(1), rx(1) * 0.28, 0, sp % (Math.PI * 2), sp % (Math.PI * 2) + Math.PI * 1.2); ctx.stroke();
  // vài vụn bụi / lá cuốn lên theo phễu
  ctx.fillStyle = '#eceff1';
  for (let j = 0; j < 5; j++) { const u = (j / 5 + T.t * 0.025) % 1, a = sp * 1.3 + j * 2.1 + u * 7.5;
    if (Math.sin(a) < 0) continue; ctx.beginPath(); ctx.arc(cx(u) + Math.cos(a) * rx(u) * 1.05, yy(u) + Math.sin(a) * rx(u) * 0.3, Math.max(1.5, R * 0.045), 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function _jyWallDraw(Wl) {   // 🌬️ (anh 15/12 "tường gió xấu, muốn đúng là gió bốc lên") KHÔNG còn tấm phẳng: các LUỒNG GIÓ mảnh bốc lên từ vạch kiếm trên sàn,
  //    lên cao thì lắc mạnh + cuộn móc ở đỉnh rồi tan; chân cuộn bụi; thân chỉ phủ mờ rất nhẹ. Tường cong phồng về phía đạn, mọc từ giữa ra.
  const t = Wl.t, S = Wl.s, Hh = S * 2.1, bul = S * 0.5, nx = Math.cos(Wl.a), ny = Math.sin(Wl.a);
  const grow = 1 - Math.pow(1 - Math.min(1, Math.max(0, t - 2) / 8), 3), die = Math.min(1, (JY.WW_T - t) / 26), k = grow * die;
  const pt = u => { const v = 0.5 + (u - 0.5) * grow, b = bul * 4 * v * (1 - v); return [Wl.x0 + (Wl.x1 - Wl.x0) * v + nx * b, Wl.y0 + (Wl.y1 - Wl.y0) * v + ny * b]; };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (t < 12) { const a = 1 - t / 12, u = Math.min(1, t / 4); ctx.globalAlpha = a; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2, S * 0.09);   // vệt kiếm vạch trên sàn
    ctx.beginPath(); ctx.moveTo(Wl.x0, Wl.y0); ctx.lineTo(Wl.x0 + (Wl.x1 - Wl.x0) * u, Wl.y0 + (Wl.y1 - Wl.y0) * u); ctx.stroke(); }
  if (k > 0) {
    // thân không khí: phủ mờ rất nhẹ, tan dần lên trên
    const N = 14, base = []; for (let i = 0; i <= N; i++) base.push(pt(i / N));
    const by = (base[0][1] + base[N][1]) / 2, g = ctx.createLinearGradient(0, by, 0, by - Hh * 0.9);
    g.addColorStop(0, 'rgba(178,235,242,0.09)'); g.addColorStop(1, 'rgba(178,235,242,0)');
    ctx.globalAlpha = k; ctx.fillStyle = g; ctx.beginPath(); base.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    for (let i = N; i >= 0; i--) ctx.lineTo(base[i][0], base[i][1] - Hh * 0.9 * Math.sin(Math.PI * (0.15 + 0.7 * i / N))); ctx.closePath(); ctx.fill();
    // luồng gió bốc lên: mỗi luồng dài, uốn lượn, càng cao càng ngả sang 1 bên; đuôi mờ → đầu sáng; thêm dải gió rộng mờ phía sau cho ra khối gió
    const soft = new Path2D(), tailP = new Path2D(), headP = new Path2D(), cyan = new Path2D(), M = 18;
    for (let i = 0; i < M; i++) {
      const hs = _jyH(i * 31 + 3), u = (i + 0.15 + 0.7 * hs) / M, p = pt(u), edge = Math.sin(Math.PI * u), sp = 0.034 + 0.02 * _jyH(i * 17 + 9);
      const ph = (t * sp + _jyH(i * 13 + 5)) % 1, H = Hh * (0.6 + 0.4 * edge), head = ph * H * 1.25, len = H * (0.55 + 0.2 * hs), tail = Math.max(0, head - len), top = Math.min(head, H);
      if (top - tail < 3) continue;
      const lean = (i % 2 ? 1 : -1) * S * (0.25 + 0.2 * hs), w0 = t * 0.16 + i * 1.9, amp = S * 0.09, n = 10, X = h => p[0] + Math.sin(w0 + h / S * 3.1) * amp * (0.3 + h / H) + lean * Math.pow(h / H, 2.2);
      const line = (Pth, h0, h1) => { for (let q = 0; q <= n; q++) { const h = h0 + (h1 - h0) * q / n; q ? Pth.lineTo(X(h), p[1] - h) : Pth.moveTo(X(h), p[1] - h); } };
      const mid = tail + (top - tail) * 0.45;
      line(i % 4 === 0 ? soft : tailP, tail, mid); line(i % 3 === 0 ? cyan : headP, mid, top);
      if (i % 4 === 0) line(soft, mid, top);
    }
    ctx.globalAlpha = 0.22 * k; ctx.strokeStyle = '#b2ebf2'; ctx.lineWidth = Math.max(3, S * 0.2); ctx.stroke(soft);   // dải gió rộng mờ
    ctx.globalAlpha = 0.38 * k; ctx.strokeStyle = '#e0f7fa'; ctx.lineWidth = Math.max(1, S * 0.035); ctx.stroke(tailP);   // đuôi luồng: mờ
    ctx.globalAlpha = 0.95 * k; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.4, S * 0.05); ctx.stroke(headP);   // đầu luồng: sáng
    ctx.strokeStyle = '#4dd0e1'; ctx.lineWidth = Math.max(1.2, S * 0.045); ctx.stroke(cyan);
    // bụi cuộn dưới chân
    ctx.fillStyle = 'rgba(236,239,241,0.5)';
    for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, p = pt(u), ph = (t * 0.05 + _jyH(i * 5 + 1)) % 1; ctx.globalAlpha = k * 0.6 * Math.sin(Math.PI * ph);
      ctx.beginPath(); ctx.ellipse(p[0] + Math.sin(t * 0.1 + i) * S * 0.1, p[1] - ph * S * 0.25, S * (0.06 + 0.08 * ph), S * (0.03 + 0.04 * ph), 0, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}
function _jyHalfDraw(Hf) {   // (anh 15/12) 2 nửa tách ra 2 bên ĐÚNG đường chém (góc Hf.a), nửa phía trên trượt khỏi đường cắt, rồi ~1s sau TAN BIẾN luôn
  const { img, sx, sy, sw, sh, dw, dh, fl } = Hf.L, t = ++Hf.t, dx = Math.cos(Hf.a), dy = Math.sin(Hf.a), nx = -dy, ny = dx, R = Math.max(dw, dh) * 1.2;
  const sep = Math.min(1, Math.max(0, (t - 3) / 18)), e = sep * sep * (3 - 2 * sep), gap = Math.max(dw, dh) * 0.1 * e, fade = t < 44 ? 1 : Math.max(0, 1 - (t - 44) / 16);
  if (t === 44) for (const sd of [-1, 1]) spawnParticles(Hf.x + nx * sd * gap * 2, Hf.y + ny * sd * gap * 2, Hf.color || '#ffffff', 10, false, false);   // tan thành bụi
  if (fade <= 0) { Hf.gone = true; return; }
  ctx.save(); ctx.globalAlpha *= fade;
  for (const sd of [-1, 1]) {
    const top = ny * sd < -0.25, slide = top ? Math.max(dw, dh) * 0.26 * e : 0;   // nửa phía TRÊN trượt hẳn khỏi đường cắt theo hướng nhát chém rồi nghiêng đổ (cắt ngang / chéo nhìn rõ)
    const rot = top ? 0.3 * e * e * Math.sign(dx || 1) : (Math.abs(dy) > 0.7 ? sd * 0.22 * e * e : 0);
    ctx.save(); ctx.translate(Hf.x + nx * sd * gap + dx * slide, Hf.y + ny * sd * gap + dy * slide); ctx.rotate(rot);
    ctx.beginPath(); ctx.moveTo(dx * R, dy * R); ctx.lineTo(dx * R + nx * R * sd, dy * R + ny * R * sd); ctx.lineTo(-dx * R + nx * R * sd, -dy * R + ny * R * sd); ctx.lineTo(-dx * R, -dy * R); ctx.closePath(); ctx.clip();
    if (fl) ctx.scale(-1, 1); ctx.drawImage(img, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh); ctx.restore();
  }
  if (t < 10) { ctx.globalAlpha = Math.min(1, 1 - t / 10); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2, dw * 0.025); ctx.beginPath(); ctx.moveTo(Hf.x - dx * R * 0.55, Hf.y - dy * R * 0.55); ctx.lineTo(Hf.x + dx * R * 0.55, Hf.y + dy * R * 0.55); ctx.stroke(); }   // đường chém còn loé trên thân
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
    if (q.k === 'thrust') {   // ⚔️ (anh 15/12 nâng cấp, kiểu Q Yasuo LoL) mũi gió nhọn hình ngọn giáo: phóng ra 3 nhịp, lõi trắng viền xanh, vệt gió song song, loé sao ở mũi
      const head = 1 - Math.pow(1 - Math.min(1, q.t / 3), 2), tail = Math.max(0, (q.t - 3) / (q.T - 3)), ca = Math.cos(q.a), sa = Math.sin(q.a), nx = -sa, ny = ca;
      const b0 = q.L * (0.08 + 0.55 * tail), b1 = q.L * head, w = q.s * 0.3 * (1 - tail * 0.7), X = d => q.x0 + ca * d, Y = d => q.y0 + sa * d;
      if (b1 > b0) {
        const spear = (ww, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(X(b0) + nx * ww * 0.35, Y(b0) + ny * ww * 0.35); ctx.quadraticCurveTo(X((b0 + b1) / 2) + nx * ww, Y((b0 + b1) / 2) + ny * ww, X(b1), Y(b1));
          ctx.quadraticCurveTo(X((b0 + b1) / 2) - nx * ww, Y((b0 + b1) / 2) - ny * ww, X(b0) - nx * ww * 0.35, Y(b0) - ny * ww * 0.35); ctx.closePath(); ctx.fill(); };
        ctx.globalAlpha = 1 - tail * 0.85; spear(w, 'rgba(77,208,225,0.55)'); spear(w * 0.45, 'rgba(255,255,255,0.95)');
        ctx.strokeStyle = 'rgba(225,245,254,0.9)'; ctx.lineWidth = Math.max(1, q.s * 0.035);   // 4 vệt gió song song vọt lên trước
        for (const [o, k] of [[-1.25, 0.85], [-0.7, 1.05], [0.7, 1.0], [1.25, 0.8]]) { const d1 = b1 * k, d0 = Math.max(b0, d1 - q.L * 0.35); ctx.beginPath(); ctx.moveTo(X(d0) + nx * w * o, Y(d0) + ny * w * o); ctx.lineTo(X(d1) + nx * w * o, Y(d1) + ny * w * o); ctx.stroke(); }
      }
      if (q.t >= 2 && q.t <= 7) { const r = q.s * 0.42 * (1 - Math.abs(q.t - 4) / 4), x = X(q.L), y = Y(q.L);   // sao 4 cánh loé ở mũi
        ctx.globalAlpha = 1; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.fill(); }
    } else if (q.k === 'puff') {   // đạn tan vào tường gió
      ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#e0f7fa'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q.x, q.y, 4 + 14 * u, 0, Math.PI * 2); ctx.stroke();
    } else if (q.k === 'charge' && q.f && !q.f.dead) {   // vừa đủ 2 Q: vòng gió cuộn quanh Cheems
      ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#80deea'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(q.f.x, q.f.y + q.f.size * 0.3, q.f.size * (0.8 + 0.5 * u), q.f.size * (0.25 + 0.15 * u), 0, u * 6, u * 6 + Math.PI * 1.4); ctx.stroke();
    }
    ctx.restore();
  }
  if (jyFx.length) jyFx = jyFx.filter(q => q.t < q.T);
  for (const f of fighters) if (f._jyMk) _jyMarkDraw(f);
  _jyZOver();
  for (const f of fighters) {   // 2 vạch cộng dồn Q dưới chân (luật: số đếm / stack nằm DƯỚI CHÂN)
    if (f.type !== 'samuraicheems' || f.dead || !f._jy) continue;
    const y = _footY(f) + 6, q = f._jy.q;
    for (let i = 0; i < 2; i++) { const x = f.x + (i - 0.5) * 14; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = i < q ? (q >= 2 ? '#80deea' : '#e0f7fa') : 'rgba(255,255,255,0.18)'; ctx.fillRect(-3.5, -3.5, 7, 7); ctx.restore(); }
  }
}
// 🗡️ tra kiếm lúc nói "omae…" (gọi trong _smDrawSword, toạ độ ảnh avatar 640×609): CHỈ thanh kiếm chuyển động, thân đứng yên.
//   Miệng vỏ đo trên ảnh = (343,378), chuôi lúc nằm gọn trong vỏ = tâm (285,349), hướng 0.42 rad. Phần lưỡi đã qua miệng vỏ thì cắt bỏ (nằm trong vỏ).
function _jySheathDraw(f, L, k) {
  const t = jyEx.t, A = 0.42, ca = Math.cos(A), sa = Math.sin(A), OUT = 300;
  const u = Math.max(0, Math.min(1, (t - JY.EX_SH0) / (JY.EX_SH1 - JY.EX_SH0)));
  const d = u < 0.86 ? OUT * (1 - 0.8 * (u / 0.86)) : OUT * 0.2 * (1 - Math.pow((u - 0.86) / 0.14, 2));   // trượt đều chậm, đoạn cuối đẩy nhanh "cạch"
  const c = SM_BLADE * 0.045 * Math.pow(Math.min(1, d / SM_BLADE), 2);   // bù độ cong lưỡi để chỗ lưỡi chui vào luôn đúng miệng vỏ
  let gx = 285 - ca * d + sa * c, gy = 349 - sa * d - ca * c, a = A;
  const m = Math.max(0, Math.min(1, (t - JY.EX_DASH) / (JY.EX_SH0 - JY.EX_DASH))), e = m * m * (3 - 2 * m);   // từ thế lướt đưa kiếm về miệng vỏ
  if (e < 1) { gx = 300 + (gx - 300) * e; gy = 360 + (gy - 360) * e; a = 0.75 + (A - 0.75) * e; }
  const g = L(gx, gy), M = L(343, 378), R = 1200 * k;
  ctx.save();
  if (e > 0.6) { ctx.beginPath(); ctx.moveTo(M[0] - sa * R, M[1] + ca * R); ctx.lineTo(M[0] + sa * R, M[1] - ca * R); ctx.lineTo(M[0] + sa * R - ca * R, M[1] - ca * R - sa * R); ctx.lineTo(M[0] - sa * R - ca * R, M[1] + ca * R - sa * R); ctx.closePath(); ctx.clip(); }
  _smKatana(g[0], g[1], a, k, false); ctx.restore();
}
function _jyShGlint(f, sp) {
  const t = jyEx.t - JY.EX_SH1; if (t > 9) return;
  const rs = (sp.nw || SM_AV_W) / SM_AV_W, x = -sp.dw / 2 + (330 * rs - sp.sx) * sp.dw / sp.sw, y = -sp.dh / 2 + (368 * rs - sp.sy) * sp.dh / sp.sh, r = f.size * 0.75 * Math.sin(Math.PI * (t + 1) / 11);
  ctx.save(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.fill(); ctx.restore();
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

// (anh 15/12) lúc đâm / tung lốc / dựng tường: CẢ THÂN nghiêng về phía mục tiêu (tối đa ~0.45 rad), nhún vào rồi trả về — gọi trong lúc vẽ thân (game.js)
function _jyLeanRot(f, faceL) {
  const T = f._jyLeanT || 0; if (T <= 0 || f._jyAimA === undefined) { f._jyLeanR = 0; return 0; }
  const fw = faceL ? Math.PI : 0; let d = f._jyAimA - fw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
  d = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, d));
  const u = 1 - T / 14, env = u < 0.25 ? u / 0.25 : Math.max(0, 1 - (u - 0.25) / 0.75);
  return (f._jyLeanR = Math.max(-0.45, Math.min(0.45, d * 0.55)) * env);
}
// góc kiếm trong toạ độ ẢNH sao cho ngoài sân kiếm chĩa đúng góc a (bù phần thân đang nghiêng + lật ảnh)
function _jySwordLocal(f, a) { const b = a - (f._jyLeanR || 0), sx = f._lastFacingLeft ? -1 : 1; return Math.atan2(Math.sin(b), sx * Math.cos(b)); }

// 💥 (anh 15/12 "cơ chế đánh bị lùi của t đâu") Q tầm dài nên _hitReact hay xếp vào "đòn xa" (chỉ khựng) → ép phản ứng ĐÒN GẦN: văng lùi theo dame, đúng hướng mũi kiếm (luật 03/12, cùng hằng số HR_*)
function _jyKnock(u, a, dmg) {
  if (!u || u.dead || u.hp <= 0 || (typeof bossCtx !== 'undefined' && bossCtx) || _hardCC(u) || HR_IMMUNE.has(u.type) || (u._arKbT || 0) > 0) return;
  if ((u.type === 'gigachad' && typeof _gcBig === 'function' && _gcBig(u)) || (u.type === 'berserkcat' && u.hp < u.maxHp * BK_UNSTOP_HP)) return;
  const m = _hrNang(u, Math.min(HR_MAX, 1 + HR_K * dmg)); if (m <= _hitMul(u)) return;
  const sp = Math.max(Math.hypot(u.vx, u.vy), (u.topSpeed || 5) * _soloMoveMul() * 0.5);
  u.vx = Math.cos(a) * sp; u.vy = Math.sin(a) * sp; u._lastAngle = a; u._hrM = m; u._hrT = tick;
}
