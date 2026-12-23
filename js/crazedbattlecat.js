// ⏱️ ===== CRAZED BATTLE CAT (key crazedbattlecat) — "He doesn't have time" (anh 23/12) — khối CBC_* / _cbc* =====
// CƠ CHẾ (SỐ LÀ TỰ ĐẶT trừ nhịp 5 giây anh chốt):
//   • 1 CỔNG ở nền ngay dưới sân (ngoài sàn). Cứ 5 giây 1 bàn tay thò ra, thả 1 quân xuống sàn rồi rút về. Tay không gây dame.
//   • Quân thả SAU luôn mạnh hơn quân thả TRƯỚC (bảng CBC_T); hết bậc thì thả tiếp con mạnh nhất, +15% mỗi lần, trần ×1.6.
//   • Quân dùng chung lõi btcCats của Battle Cat (cờ cz): có máu, nảy tường, sau 5s tiến hoá (+200 máu, hồi đầy, +30% dame). Không xu, không bảng giá.
//   • ĐỒNG HỒ đếm lên cạnh cổng, mỗi mốc thả quân số đổi hẳn 1 bậc (CBC_LV). Không có đòn giết thẳng / đứng hình trận.
// Đồng hồ = bước logic (_btcWorldTick), trận đứng hình thì số cũng đứng. Phần VẼ không dùng Math.random.
// Nạp TRƯỚC js/game → mọi thứ của game chỉ gọi BÊN TRONG hàm.
const CBC = { FIRST_S: 1.5, EVERY_S: 5, REACH_S: 0.42, HOLD_S: 0.62, LAND_S: 0.82, BACK_S: 1.05, BITE: 50, BITE_S: 0.7, BITE_KB: 4, GROW: 0.15, GROW_MAX: 1.6, LVMAX: 5 };
// bậc quân: hp · dmg · sz (× cỡ chủ) · top (tốc độ) · cd (s) · T = độ dài đòn (s) · hit = mốc trúng (s) · R = tầm (× cỡ quân)
const CBC_T = {
  block: { k: 'block', name: 'CRAZED TANK CAT', up: 'MANIC ERASER CAT',  hp: 100, dmg: 18,  sz: 0.95, top: 0.6,  cd: 0.8, T: 0.30, hit: 0.10, R: 0,   col: '#7d9b6a' },
  rush:  { k: 'rush',  name: 'CRAZED COW CAT', up: 'MANIC LION CAT',   hp: 140, dmg: 45,  sz: 0.85, top: 1.45, cd: 1.1, T: 0.36, hit: 0.08, R: 0,   col: '#b98a5e' },
  bomb:  { k: 'bomb',  name: 'CRAZED UFO CAT', up: 'MANIC FLYING CAT',   hp: 200, dmg: 65,  sz: 1.05, top: 0.8,  cd: 1.9, T: 0.50, hit: 0.22, R: 5.0, col: '#c25b4e' },
  spit:  { k: 'spit',  name: 'CRAZED DRAGON CAT', up: 'MANIC KING DRAGON CAT',  hp: 280, dmg: 95,  sz: 1.3,  top: 0.75, cd: 2.2, T: 0.80, hit: 0.28, R: 4.2, col: '#d98a4a' },
  slam:  { k: 'slam',  name: 'CRAZED TITAN CAT', up: 'MANIC JAMIERA CAT',  hp: 380, dmg: 140, sz: 1.6,  top: 0.65, cd: 2.4, T: 0.85, hit: 0.48, R: 1.35, col: '#5f86a3' } };
const CBC_ORDER = [['block'], ['rush'], ['bomb'], ['spit'], ['slam']];   // mỗi bậc có thể thêm con cùng sức, bốc theo seed
// HÌNH + HOẠT CẢNH GỐC của game The Battle Cats (anh 23/12 chốt dùng), dựng bằng tools/x/battlecats/ từ battlecatsinfo id 92, 95, 96, 98, 99. Mỗi quân [Crazed, Manic]:
//   walk / atk = lưới khung (n = số khung, c = số cột) · hit = khung trúng · h / ah = cao ô đi / ô đánh (× cỡ quân) · ft = chân cách tâm · vis = cao thân. Ảnh quay mặt TRÁI, assets/img/crazedbattlecat/<FILE>.webp
const CBC_ART = { units: {
  block: [{ walk: 'TANK_W', wn: 12, wc: 8, atk: 'TANK_A', an: 12, ac: 8, hit: 5, h: 2.708, ah: 3.016, ft: 1.127, vis: 2.532 },
    { walk: 'TANK_2_W', wn: 12, wc: 8, atk: 'TANK_2_A', an: 12, ac: 8, hit: 5, h: 2.747, ah: 3.329, ft: 1.13, vis: 2.566 }],
  rush: [{ walk: 'COW_W', wn: 12, wc: 8, atk: 'COW_A', an: 10, ac: 8, hit: 6, h: 2.64, ah: 2.815, ft: 1.125, vis: 2.471 },
    { walk: 'COW_2_W', wn: 12, wc: 8, atk: 'COW_2_A', an: 10, ac: 8, hit: 6, h: 3.163, ah: 3.276, ft: 1.15, vis: 2.975 }],
  bomb: [{ walk: 'UFO_W', wn: 12, wc: 8, atk: 'UFO_A', an: 11, ac: 8, hit: 5, h: 3.94, ah: 4.213, ft: 1.186, vis: 3.711 },
    { walk: 'UFO_2_W', wn: 12, wc: 8, atk: 'UFO_2_A', an: 11, ac: 8, hit: 5, h: 3.76, ah: 3.878, ft: 1.177, vis: 3.543 }],
  spit: [{ walk: 'DRAGON_W', wn: 12, wc: 8, atk: 'DRAGON_A', an: 14, ac: 8, hit: 5, h: 2.93, ah: 2.93, ft: 1.138, vis: 2.76 },
    { walk: 'DRAGON_2_W', wn: 12, wc: 8, atk: 'DRAGON_2_A', an: 14, ac: 8, hit: 5, h: 3.093, ah: 3.093, ft: 1.161, vis: 2.9 }],
  slam: [{ walk: 'TITAN_W', wn: 12, wc: 8, atk: 'TITAN_A', an: 16, ac: 8, hit: 7, h: 2.904, ah: 3.511, ft: 1.277, vis: 2.6 },
    { walk: 'TITAN_2_W', wn: 12, wc: 8, atk: 'TITAN_2_A', an: 16, ac: 8, hit: 7, h: 2.99, ah: 3.561, ft: 1.254, vis: 2.709 }],
  },
  boom: [{ f: 'BOOM', n: 16, c: 8, box: [-319, -181, 69, 32] }, { f: 'BOOM_2', n: 16, c: 8, box: [-274, -127, 95, 5] }],   // vụ nổ của UFO · box = khung bao theo đơn vị gốc, gốc (0,0) = chân quân
  fire: [{ f: 'FIRE', n: 16, c: 8, box: [-395, -393, -108, 32] }, { f: 'FIRE_2', n: 16, c: 8, box: [-468, -528, -18, 55] }],   // lửa của rồng (miệng ở mép phải)
  portal: 'PORTAL', hand: ['BILL_OPEN', 'BILL_HOLD', 'BILL_OPEN'] };   // tay Bill Cipher cắt từ tập phim S1E19
// 5 bậc đồng hồ: cỡ chữ (×u) · màu · viền · nảy mỗi giây · rung · méo · nét nứt
const CBC_LV = [
  { fs: 24, c: '#d5d8e0', o: '#23252e', b: 0,    sh: 0,   ds: 0,   ck: 0 },
  { fs: 29, c: '#ffe08a', o: '#2b2208', b: 0.10, sh: 0,   ds: 0,   ck: 0 },
  { fs: 35, c: '#ff8f33', o: '#2e1204', b: 0.14, sh: 0.5, ds: 0,   ck: 2 },
  { fs: 42, c: '#ea1f35', o: '#1d0206', b: 0.16, sh: 1.6, ds: 2.2, ck: 3 },
  { fs: 48, c: '#ff1230', o: '#0d0003', b: 0.20, sh: 2.4, ds: 2.6, ck: 3 } ];
let cbcG = null, cbcFx = [];
const _cbcS = s => Math.round(s * BTC_TPS);
const _cbcU = () => W / 480;
const _cbcLoad = (n, k) => { const im = new Image(); im._noMask = true; im.onload = () => { im._crop = { sx: 0, sy: 0, sw: im.naturalWidth, sh: im.naturalHeight }; if (k) im._frames = k; }; im.src = 'assets/img/crazedbattlecat/' + n + '.webp'; return im; };
for (const k in CBC_ART.units) for (const a of CBC_ART.units[k] || []) { a.wi = _cbcLoad(a.walk, a.wn); a.ai = _cbcLoad(a.atk, a.an); }
for (const k of ['boom', 'fire']) for (const a of CBC_ART[k]) a.im = _cbcLoad(a.f, a.n);
const CBC_PORTAL_IMG = CBC_ART.portal && _cbcLoad(CBC_ART.portal), CBC_HAND_IMG = CBC_ART.hand && CBC_ART.hand.map(n => _cbcLoad(n));
const _cbcOwners = () => fighters.filter(f => f.type === 'crazedbattlecat' && !f.dead && f.hp > 0);
const _cbcHas = () => fighters.some(f => f.type === 'crazedbattlecat');
function _cbcReset() { cbcG = null; cbcFx = []; }

// ───────── CON CHÍNH: chỉ cắn khi chạm (như Battle Cat), không đánh thường
function _cbcTick(f) { const B = f._cbc || (f._cbc = { bite: 0, sq: 0, lg: null }); if (f.dead) return;
  if (B.sq > 0) B.sq--; if (B.lg && ++B.lg.t > 14) B.lg = null;
  if (--B.bite > 0 || (f.stun || 0) > 0 || _hardCC(f)) return;
  let hit = false;
  for (const o of _btcFoes(f.team)) { if (Math.hypot(o.x - f.x, o.y - f.y) >= f.size + (o.size || 20) + MELEE_REACH) continue;
    const a = Math.atan2(o.y - f.y, o.x - f.x); _btcHit(o, CBC.BITE, f); _btcPush(o, a, CBC.BITE_KB); _btcBiteFx(o, f); B.lg = { t: 0, a }; hit = true; }
  if (hit) { B.bite = _cbcS(CBC.BITE_S); B.sq = 12; _btcBiteSnd(0.7); addShake(3, 5); } }
// thân dồn theo cú cắn → [sx, sy, dx, dy]
function _cbcPose(f) { const B = f._cbc; if (!B) return null; const s = B.sq > 0 ? Math.sin(Math.min(1, B.sq / 16) * Math.PI) * 0.1 : 0, k = B.lg ? Math.sin(Math.min(1, B.lg.t / 14) * Math.PI) * f.size * 0.45 : 0;
  return [1 + s, 1 - s, B.lg ? Math.cos(B.lg.a) * k : 0, B.lg ? Math.sin(B.lg.a) * k : 0]; }

// ───────── ĐỒNG HỒ + CỔNG + TAY (1 bộ dùng chung cho mọi con cùng loại trong trận; mỗi con còn sống 1 tay)
const _cbcDropT = n => _cbcS(CBC.FIRST_S + CBC.EVERY_S * n);   // mốc thứ n (từ 0)
function _cbcWorldTick() {
  for (let i = cbcFx.length - 1; i >= 0; i--) { const q = cbcFx[i]; if (q.k === 'lob' && q.t + 1 >= q.T) _cbcBoom(q); if (++q.t >= q.T) cbcFx.splice(i, 1); }
  if (!cbcG) { if (!_cbcHas()) return; cbcG = { t: 0, n: 0, mt: -999, hands: [], end: 0 };
    const f = _cbcOwners()[0]; if (f) ucFx.push({ k: 'say', f, text: "HE DOESN'T HAVE TIME", t: 0, T: _cbcS(1.3) }); }
  const G = cbcG, own = _cbcOwners();
  if (G.end || !own.length || koWinner) { G.end++; G.hands = []; return; }   // chủ chết / hết trận: số đứng lại rồi biến mất cùng cổng
  G.t++;
  const nx = _cbcDropT(G.n), left = nx - G.t;
  if (left > 0 && left <= _cbcS(1) && left % _cbcS(0.25) === 0) playSample('hit_light', 0.16 + 0.03 * G.n, 0.07, 1.7);   // giây cuối: tích tắc rất ngắn, dồn 4 nhịp
  if (left <= 0) { G.n++; G.mt = G.t; const lv = Math.min(CBC.LVMAX, G.n);
    playSample('hit_heavy', 0.4 + 0.08 * lv, 0.28, 1.05 - 0.09 * lv); addShake(2 + lv * 1.4, 5 + lv);   // tiếng trầm 1 phát, nặng dần
    for (const f of own) { const T = CBC_ORDER[Math.min(G.n, CBC_ORDER.length) - 1], D = CBC_T[T[T.length > 1 ? Math.floor(Math.random() * T.length) : 0]], mul = Math.min(CBC.GROW_MAX, 1 + CBC.GROW * Math.max(0, G.n - CBC_ORDER.length)), p = _cbcSpot(f, f.size * D.sz);
      G.hands.push({ f, D, mul, sz: f.size * D.sz, x: p[0], y: p[1], t: 0, done: false }); } }
  for (let i = G.hands.length - 1; i >= 0; i--) { const h = G.hands[i]; h.t++;
    if (!h.done && (h.f.dead || h.f.hp <= 0)) { G.hands.splice(i, 1); continue; }
    if (!h.done && h.t >= _cbcS(CBC.LAND_S)) { h.done = true; _cbcLand(h); }
    if (h.t >= _cbcS(CBC.BACK_S)) G.hands.splice(i, 1); } }
// chỗ thả: gần địch, luôn trên sàn còn nguyên; không có chỗ → ngay chân chủ
function _cbcInPoly(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }
function _cbcGround(x, y) { if (bxIsle && !_cbcInPoly(bxIsle.P, x - bxIsle.x, y - bxIsle.y)) return false;
  for (const C of wzChasms) if (C.hole && C.hole.length > 2 && _cbcInPoly(C.hole, x, y)) return false;
  for (const C of jyCuts) { const G = _jyCutGeo(C); if (_cbcInPoly(G.Lp.concat(G.Rp.slice().reverse()), x, y)) return false; }
  return true; }
function _cbcSpot(f, sz) { const e = _findClosestEnemy(f.team, f.x, f.y) || f, a0 = Math.random() * Math.PI * 2;
  for (let i = 0; i < 8; i++) { const a = a0 + i * Math.PI / 4, d = (e.size || 40) + sz * 1.5, x = Math.max(sz, Math.min(W - sz, e.x + Math.cos(a) * d)), y = Math.max(H * 0.35, Math.min(Math.min(H * 0.78, H - sz), e.y + Math.sin(a) * d));
    if (_cbcGround(x, y) && _cbcGround(x, y + sz * 0.6) && Math.hypot(x - e.x, y - e.y) > (e.size || 40) + sz * 0.7) return [x, y]; }
  return [Math.max(sz, Math.min(W - sz, f.x)), Math.max(sz, Math.min(H - sz, f.y))]; }
function _cbcLand(h) { const f = h.f, D = h.D, e = _findClosestEnemy(f.team, h.x, h.y), a = e ? Math.atan2(e.y - h.y, e.x - h.x) : 0, v = 5 * MOVE_MULT * D.top, hp = Math.round(D.hp * h.mul);
  btcCats.push({ cz: true, id: 'cbc_' + tick + '_' + btcCats.length, team: f.team, owner: f, kind: D.k, type: 'cbc' + D.k, x: h.x, y: h.y, hp, maxHp: hp, baseHp: hp, mul: h.mul, size: h.sz, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
    flash: 0, dead: false, stun: 0, _atkCD: _cbcS(0.2), _lastAngle: a, _facingRight: !!(e && e.x > h.x), born: 0, sq: 14, ph: 0, lv: 0, aw: BTC_AW_T,
    takeDamage(dmg, attacker, isHuh, isBurn, dotIcon, hitFx) { _summonTakeDamage(this, dmg, attacker, isHuh, isBurn, dotIcon, hitFx); } });
  cbcFx.push({ k: 'dust', x: h.x, y: h.y + h.sz, s: h.sz, t: 0, T: 18, sd: tick % 97 }); playSample('hit_heavy', 0.45, 0.22, 1.15); addShake(3, 6);
  floatTexts.push({ x: h.x, y: h.y - h.sz - 30, text: D.name, color: '#ff5a5a', life: 50, big: true }); }
function _cbcAwaken(c) { c.lv = 1; c.maxHp = c.baseHp + BTC_AW_HP; c.hp = c.maxHp; c._hpTrail = c.hp; c.sq = 14; c.ac = null;
  cbcFx.push({ k: 'snap', x: c.x, y: c.y, s: c.size, t: 0, T: 14, sd: tick % 97 }); addShake(5, 8); playSample('btc_meow', 0.5, null, 0.8);
  floatTexts.push({ x: c.x, y: c.y - c.size * 2 - 30, text: '⬆ ' + CBC_T[c.kind].up, color: '#ffd54f', life: 60, big: true }); }

// ───────── ĐÒN CỦA QUÂN (gọi mỗi bước từ _btcWorldTick khi không bị khống chế)
const _cbcDmg = c => Math.max(1, Math.round(CBC_T[c.kind].dmg * (c.mul || 1) * _btcDm(c)));
const _cbcSrc = c => ({ team: c.team, x: c.x, y: c.y });
function _cbcArea(c, x, y, R, d, kb) { let n = 0; for (const o of _btcFoes(c.team)) { const dx = o.x - x, dy = o.y - y; if (Math.hypot(dx, dy) > R + (o.size || 20)) continue; n++; _btcHit(o, d, _cbcSrc(c)); if (fighters.includes(o)) _btcPush(o, Math.atan2(dy, dx), kb); } return n; }
function _cbcAct(c, top) { const D = CBC_T[c.kind], A = c.ac;
  if (!A) { if (c._atkCD > 0) return; const o = _btcNear(c, D.R ? c.size * D.R : c.size + MELEE_REACH); if (!o) return;
    c.ac = { t: 0, o, a: Math.atan2(o.y - c.y, o.x - c.x), n: 0 }; return; }
  A.t++; c.vx *= 0.6; c.vy *= 0.6; const o = A.o, ok = o && !o.dead && o.hp > 0, hit = _cbcS(D.hit), d = _cbcDmg(c);
  if (ok) { if (A.t < hit) A.a = Math.atan2(o.y - c.y, o.x - c.x); c._facingRight = o.x > c.x; }
  const near = ok && Math.hypot(o.x - c.x, o.y - c.y) < (c.size + (o.size || 20) + MELEE_REACH) * 1.3;
  const spark = (big) => cbcFx.push({ k: 'hit', x: o.x - Math.cos(A.a) * (o.size || 20) * 0.6, y: o.y - Math.sin(A.a) * (o.size || 20) * 0.6, a: A.a, s: c.size * (big ? 0.9 : 0.55), t: 0, T: big ? 14 : 10 });
  if (c.kind === 'block') { if (A.t === hit && near) { _btcHit(o, d, _cbcSrc(c)); _btcPush(o, A.a, 5); spark(false); playSample('se_punch_heavy', 0.45, 0.25); addShake(3, 5); } }
  else if (c.kind === 'rush') { const g = _cbcS(0.09); if (A.n < 3 && A.t >= hit + A.n * g) { A.n++; if (near) { _btcHit(o, Math.max(1, Math.round(d / 3)), _cbcSrc(c)); _btcPush(o, A.a, A.n === 3 ? 8 : 1.5); spark(A.n === 3); playSample('se_punch_high', 0.42, 0.18, 1 + 0.08 * A.n); } } }
  else if (c.kind === 'bomb') { if (A.t === hit && ok) { cbcFx.push({ k: 'lob', c, d, x0: c.x, y0: c.y - c.size * 0.8, x: o.x, y: o.y + (o.size || 20) * 0.5, s: c.size, t: 0, T: _cbcS(0.42) }); playSample('se_whoosh_fast', 0.35, 0.25, 0.8); } }
  else if (c.kind === 'spit') { const g = _cbcS(0.13); if (A.n < 3 && A.t >= hit + A.n * g) { const L = c.size * D.R * 1.15; if (!A.n) { cbcFx.push({ k: 'jet', c, a: A.a, L, s: c.size, t: 0, T: _cbcS(0.46) }); playSample('se_whoosh_fast', 0.5, 0.4, 0.55); addShake(4, 8); } A.n++;
      for (const u of _btcFoes(c.team)) { const dx = u.x - c.x, dy = u.y - c.y, al = dx * Math.cos(A.a) + dy * Math.sin(A.a), pr = Math.abs(-dx * Math.sin(A.a) + dy * Math.cos(A.a)); if (al > 0 && al < L + (u.size || 20) && pr < c.size * 0.3 + al * 0.16 + (u.size || 20) * 0.7) { _btcHit(u, Math.max(1, Math.round(d / 3)), _cbcSrc(c)); if (fighters.includes(u)) _btcPush(u, A.a, A.n === 3 ? 7 : 2); playSample('se_punch_high', 0.35, 0.16, 0.8); } } } }
  else if (c.kind === 'slam') { if (A.t === hit) { const n = _cbcArea(c, c.x, c.y, c.size * 1.7, d, 13); cbcFx.push({ k: 'slam', x: c.x, y: c.y + c.size * 0.95, s: c.size, t: 0, T: 26, sd: tick % 97 }); playSample('hit_heavy', n ? 0.8 : 0.55, 0.4, 0.85); addShake(n ? 12 : 7, n ? 15 : 9); c.sq = 12; } }
  if (A.t >= _cbcS(D.T)) { c.ac = null; c._atkCD = _cbcS(D.cd); c._tgt = o; _btcBounce(c, top); } }
function _cbcBoom(q) { const n = _cbcArea(q.c, q.x, q.y, q.s * 1.15, q.d, 9); cbcFx.push({ k: 'boom', x: q.x, y: q.y, s: q.s, lv: q.c.lv ? 1 : 0, fl: q.x > q.x0 ? -1 : 1, t: 0, T: 32, sd: tick % 97 }); playSample('hit_heavy', n ? 0.7 : 0.45, 0.35, 1.0); addShake(n ? 7 : 4, 9); }

// ───────── VẼ QUÂN: ảnh trong CBC_ART nếu có, không thì HÌNH TẠM (khối bo góc + chữ số bậc)
// khung: đang khống chế = đứng nguyên khung cũ; đang đánh = khung trúng rơi đúng bước gây dame
function _cbcFrame(c, a) { if ((c.stun || 0) > 0 && c.af) return c.af; const D = CBC_T[c.kind], A = c.ac; let r;
  if (A) { const h = _cbcS(D.hit), T = _cbcS(D.T), i = A.t <= h ? A.t / h * a.hit : a.hit + (A.t - h) / Math.max(1, T - h) * (a.an - 1 - a.hit); r = ['a', Math.max(0, Math.min(a.an - 1, Math.floor(i)))]; }
  else r = ['w', Math.floor(c.born / 60 * GAME_SPEED * 12) % a.wn]; return (c.af = r); }
// dáng tạm: lấy đà → bung → về. Đứng yên khi bị khống chế
function _cbcTmpPose(c) { if ((c.stun || 0) > 0 && c._tp) return c._tp; const D = CBC_T[c.kind], A = c.ac; let sx = 1, sy = 1, r = 0, lx = 0, by = Math.abs(Math.sin(c.born * 0.16)) * 0.07;
  if (A) { by = 0; const h = _cbcS(D.hit), k = A.t < h ? A.t / h : 0, q = A.t >= h ? Math.max(0, 1 - (A.t - h) / Math.max(1, _cbcS(D.T) - h)) : 0; sx = 1 + 0.10 * k - 0.06 * q; sy = 1 - 0.14 * k + 0.12 * q; r = 0.16 * k - 0.30 * q; lx = -0.12 * k + 0.35 * q; }
  return (c._tp = [sx, sy, r, lx, by]); }
function _cbcBody(D, lv, s, pose, ol) { const [sx, sy, r, lx, by] = pose, w = s * (D.k === 'block' ? 1.9 : D.k === 'rush' ? 1.35 : 1.6), h = s * (D.k === 'spit' ? 2.4 : D.k === 'block' ? 1.8 : 2.0), n = CBC_ORDER.findIndex(t => t.includes(D.k)) + 1;   // gốc = chân, mặt quay TRÁI
  ctx.save(); ctx.translate(-lx * s, -by * s); ctx.rotate(-r); ctx.scale(sx, sy); ctx.lineJoin = 'round';
  const body = () => { ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, s * 0.42); };
  if (ol) { body(); ctx.lineWidth = s * 0.26; ctx.strokeStyle = ol; ctx.stroke(); }
  body(); ctx.fillStyle = D.col; ctx.fill(); ctx.lineWidth = s * 0.09; ctx.strokeStyle = '#141018'; ctx.stroke();
  if (lv) { ctx.save(); body(); ctx.clip(); ctx.fillStyle = '#a3142a'; ctx.fillRect(-w, -h, w * 2, h * 0.24); ctx.restore(); }   // tiến hoá: đỉnh đầu nhuốm đỏ
  ctx.fillStyle = '#fff'; for (const x of [-0.30, 0.02]) { ctx.beginPath(); ctx.arc(x * w, -h * 0.66, s * (lv ? 0.19 : 0.15), 0, 7); ctx.fill(); } ctx.fillStyle = lv ? '#d0122b' : '#141018'; for (const x of [-0.33, -0.01]) { ctx.beginPath(); ctx.arc(x * w, -h * 0.66, s * 0.07, 0, 7); ctx.fill(); }
  ctx.font = `900 ${Math.round(s * 0.62)}px "Montserrat",Arial,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(20,16,24,0.55)'; ctx.translate(0, -h * 0.27); if (ctx.getTransform().a < 0) ctx.scale(-1, 1); ctx.fillText(n, 0, 0);
  ctx.restore(); }
function _cbcDrawUnit(c) { const D = CBC_T[c.kind], arts = CBC_ART.units[c.kind], a = arts && (arts[c.lv ? 1 : 0] || arts[0]), hard = (c.stun || 0) > 0, foot = c.size * (a ? a.ft : 1), S0 = c.size, Y0 = c.y, vis = c.size * (a ? a.vis : D.k === 'spit' ? 2.4 : 2);
  ctx.save(); if (c.flash > 0 && !_lowTier(c)) ctx.filter = 'brightness(2.2)';
  c.size = Math.min(S0, c.owner.size * 0.85); c.y = Math.max(c.size + 24, Y0 + foot - vis + c.size - 4); _drawUnitHpBar(c); if (c.aw > 0) _btcAwDraw(c); c.size = S0; c.y = Y0;
  const pop = Math.min(1, 0.6 + c.born / 8), sq = c.sq > 0 ? Math.sin(c.sq / 14 * Math.PI) * 0.16 : 0;
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(c.x, c.y + foot, c.size * 0.8, c.size * 0.16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(c.x, c.y + foot); ctx.scale((c._facingRight ? -1 : 1) * pop * (1 + sq), pop * (1 - sq));
  _cbcSprite(D, a, c.lv, c.size, a ? _cbcFrame(c, a) : null, a ? null : _cbcTmpPose(c), _teamColor(c.team));
  ctx.restore(); ctx.restore();
  if (hard && debuffVfxImgs.stun) _drawDebuffFX(debuffVfxImgs.stun, c.x, c.y - c.size * 0.8, c.size * 1.8); }
function _cbcSprite(D, a, lv, s, fr, pose, ol) { const im = a && (fr[0] === 'a' ? a.ai : a.wi); if (!im || !im._crop) { _cbcBody(D, lv, s, pose || [1, 1, 0, 0, 0], ol); return; }
  const n = fr[0] === 'a' ? a.ac : a.wc, N = fr[0] === 'a' ? a.an : a.wn, w0 = im.naturalWidth / n, h0 = im.naturalHeight / Math.ceil(N / n), h = s * (fr[0] === 'a' ? a.ah : a.h), w = h * w0 / h0, sx = (fr[1] % n) * w0, sy = Math.floor(fr[1] / n) * h0;
  ctx.save(); ctx.translate(0, -h / 2); if (ol) _drawStickerOutline(im, sx, sy, w0, h0, w, h, Math.max(1.2, s * 0.036) * ((duoCtx || ffa3Ctx) ? 2.4 : 1), ol); ctx.drawImage(im, sx, sy, w0, h0, -w / 2, -h / 2, w, h); ctx.restore(); }

// ───────── VẼ CỔNG + ĐỒNG HỒ (nền, sau sàn) · TAY (trên meme)
// chỗ đặt: ngay dưới dòng CTA; có bảng giá của Battle Cat thì lùi xuống + nhỏ lại. x trượt chậm hơn sân (nằm xa phía sau)
function _cbcGeo() { const u = W / 528, shop = fighters.some(f => f.type === 'battlecat'), k = (shop ? 0.62 : 1) * u, hw = 78 * k, hh = 90 * k, solo = !(duoCtx || ffa3Ctx || fanCtx);
  return { x: W * 0.30 + (solo ? (_camX - W / 2) * 0.45 : 0), y: H + W * (shop ? 0.32 : 0.135) + hh, hw, hh, k, u }; }
const _cbcOpenK = () => { const G = cbcG; return !G ? 0 : G.end ? Math.max(0, 1 - G.end / _cbcS(0.5)) : 1 - Math.pow(1 - Math.min(1, G.t / _cbcS(0.45)), 3); };
// giữ máy đủ thấp để luôn thấy cổng (1vs1 + 2vs2)
function _cbcCamY(y) { if (!cbcG || cbcG.end || fanCtx || bossCtx) return y; if (duoCtx || ffa3Ctx) return Math.max(H * 0.52, y); const shop = fighters.some(f => f.type === 'battlecat'); return Math.max(H * (shop ? 0.62 : 0.53), Math.min(H * 0.66, y)); }
function _cbcRift(g, k, st) { const P = [], n = 22; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2, j = (i % 2 ? 0.86 : 1.02) + (_btcH(i * 3.1 + st) - 0.5) * 0.10; P.push([Math.cos(a) * g.hw * k * j, Math.sin(a) * g.hh * k * j]); } return P; }
function _cbcDrawPortal() { const k = _cbcOpenK(); if (k <= 0.01) return; const G = cbcG, g = _cbcGeo(), lv = Math.max(1, Math.min(CBC.LVMAX, G.n)), since = G.t - G.mt, hot = since < 14 ? 1 - since / 14 : 0, st = Math.floor(G.t / 5);
  ctx.save(); ctx.translate(g.x, g.y); const P = _cbcRift(g, k, st), path = () => { ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };
  if (CBC_PORTAL_IMG && CBC_PORTAL_IMG._crop) { const z = k * (1 + 0.015 * Math.sin(G.t * 0.07) + 0.07 * hot) * 1.12, h = g.hh * 2 * z, w = h * CBC_PORTAL_IMG.naturalWidth / CBC_PORTAL_IMG.naturalHeight; ctx.drawImage(CBC_PORTAL_IMG, -w / 2, -h / 2, w, h); if (hot > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= hot * 0.6; ctx.drawImage(CBC_PORTAL_IMG, -w / 2, -h / 2, w, h); } ctx.restore(); _cbcDrawClock(g, k); return; }
  { ctx.save(); path(); ctx.clip(); ctx.fillStyle = '#4a0512'; ctx.fillRect(-g.hw * 1.3, -g.hh * 1.3, g.hw * 2.6, g.hh * 2.6);   // hình tạm: trời đỏ + dải mây phẳng trôi
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#8c0f22' : '#260209'; const y = -g.hh + g.hh * 2 * (i + 0.5) / 6, dx = ((G.t * (0.25 + 0.1 * i) + i * 60) % 120 - 60) * g.k; ctx.beginPath(); ctx.ellipse(dx, y, g.hw * 1.05, g.hh * 0.085, 0, 0, 7); ctx.fill(); }
    ctx.restore(); }
  path(); ctx.lineJoin = 'miter'; ctx.lineWidth = (4 + lv * 1.3 + hot * 5) * g.k; ctx.strokeStyle = '#1a0206'; ctx.stroke(); ctx.lineWidth = (1.8 + lv * 0.7 + hot * 4) * g.k; ctx.strokeStyle = hot > 0.5 || (lv === 5 && G.t % _cbcS(1) < 5) ? '#ffd7cf' : '#ff2f45'; ctx.stroke();
  ctx.restore(); _cbcDrawClock(g, k); }
// 1 bậc đồng hồ tại (x,y) — tách riêng để soát 5 bậc cạnh nhau
function _cbcClockAt(txt, x, y, lv, u, o) { const L = CBC_LV[lv - 1], fs = Math.round(L.fs * u * (o.z || 1)), q = Math.floor(o.t / 3), jx = (_btcH(q) - 0.5) * 2 * L.sh * u, jy = (_btcH(q + 50) - 0.5) * 2 * L.sh * u;
  ctx.save(); ctx.translate(x + jx, y + jy); ctx.font = fs + 'px "Press Start 2P",monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const w = ctx.measureText(txt).width;
  const N = L.ds ? 4 : 1; for (let i = 0; i < N; i++) { ctx.save(); if (N > 1) { ctx.beginPath(); ctx.rect(-w, -fs + fs * 2 * i / N, w * 2, fs * 2 / N + 0.5); ctx.clip(); ctx.translate((_btcH(q * 7 + i) - 0.5) * 2 * L.ds * u, 0); }   // méo: 4 lát chữ trượt lệch nhau
    if (lv === 5) { ctx.lineWidth = fs * 0.46; ctx.strokeStyle = '#ff1230'; ctx.strokeText(txt, 0, 0); } ctx.lineWidth = fs * 0.32; ctx.strokeStyle = L.o; ctx.strokeText(txt, 0, 0); ctx.fillStyle = L.c; ctx.fillText(txt, 0, 0); ctx.restore(); }
  ctx.strokeStyle = L.o; ctx.lineWidth = Math.max(1.2, fs * 0.055); for (let i = 0; i < L.ck; i++) { let px = w * (-0.38 + 0.76 * (i + 0.5) / L.ck), py = -fs * 0.55; ctx.beginPath(); ctx.moveTo(px, py); for (let j = 1; j < 5; j++) { px += (_btcH(i * 9 + j) - 0.5) * fs * 0.42; py += fs * 0.26; ctx.lineTo(px, py); } ctx.stroke(); }   // vết nứt
  ctx.restore(); }
function _cbcDrawClock(g, k) { const G = cbcG, lv = Math.max(1, Math.min(CBC.LVMAX, G.n)), L = CBC_LV[lv - 1], s = G.t / BTC_TPS, fr = s % 1, left = (_cbcDropT(G.n) - G.t) / BTC_TPS, since = (G.t - G.mt) / BTC_TPS;
  let z = 1 + L.b * Math.max(0, 1 - fr * 4); if (left < 1) z += 0.16 * Math.max(0, 1 - (left * 4 % 1) * 2.2); if (since < 0.45) z += 0.75 * Math.pow(1 - since / 0.45, 2);   // nảy mỗi giây · giây cuối nảy dồn · đúng mốc phóng to rồi về cỡ mới
  const u = g.u * (g.k / g.u < 0.8 ? 0.8 : 1), x = Math.min(g.x + g.hw + 128 * u, ((duoCtx || ffa3Ctx || fanCtx) ? W * 0.86 : _camX + (_viewW || W) * 0.5 / _camZ - 98 * u));
  ctx.save(); ctx.globalAlpha *= k; _cbcClockAt(Math.floor(s / 60) + ':' + String(Math.floor(s) % 60).padStart(2, '0'), x, g.y, lv, u, { t: G.t, z }); ctx.restore(); }
// cánh tay: 1 đường cong từ cổng vòng lên trên sân rồi chĩa xuống chỗ thả
function _cbcArm(h, g) { const T = [h.x, h.y - h.sz * 2.5], s = T[0] > W / 2 ? -1 : 1, C1 = [g.x - s * 40 * g.u, H * 0.72], C2 = [T[0] + s * 30 * g.u, Math.max(-60, T[1] - 170 * g.u)], t = h.t / BTC_TPS, R = CBC.REACH_S, k = t < R ? 1 - Math.pow(1 - t / R, 3) : t < CBC.LAND_S - 0.08 ? 1 : 1 - Math.pow(Math.min(1, (t - CBC.LAND_S + 0.08) / (CBC.BACK_S - CBC.LAND_S + 0.08)), 2), P = [];
  for (let i = 0; i <= 26; i++) { const q = i / 26 * k, v = 1 - q; P.push([v * v * v * g.x + 3 * v * v * q * C1[0] + 3 * v * q * q * C2[0] + q * q * q * T[0], v * v * v * g.y + 3 * v * v * q * C1[1] + 3 * v * q * q * C2[1] + q * q * q * T[1]]); }
  return { P, t }; }
function _cbcDrawHands() { if (!cbcG || !cbcG.hands.length) return; const g = _cbcGeo();
  for (const h of cbcG.hands) { const { P, t } = _cbcArm(h, g), n = P.length - 1, e = P[n], p = P[n - 1], d = Math.hypot(e[0] - p[0], e[1] - p[1]), a = d > 0.01 ? Math.atan2(e[1] - p[1], e[0] - p[0]) - Math.PI / 2 : 0, s = 26 * g.u, open = t > CBC.HOLD_S;
    ctx.save(); ctx.lineCap = 'round'; for (const [c, ex] of [['rgba(255,232,150,0.35)', 7], ['#ffe896', 2.5], ['#100e12', 0]]) { ctx.strokeStyle = c; for (let i = 1; i <= n; i++) { ctx.lineWidth = (7 + 5 * i / n + ex) * g.u; ctx.beginPath(); ctx.moveTo(P[i - 1][0], P[i - 1][1]); ctx.lineTo(P[i][0], P[i][1]); ctx.stroke(); } }
    // quân: đang nắm thì giãy theo tay, buông thì rơi xuống chỗ đáp
    if (!h.done) { const f = Math.max(0, (t - CBC.HOLD_S) / (CBC.LAND_S - CBC.HOLD_S)), top = e[1] + h.sz * 2.35, y = f > 0 ? top + (h.y + h.sz - top) * f * f : top, w = f > 0 ? 0 : Math.sin(h.t * 1.1) * 0.22, arts = CBC_ART.units[h.D.k]; ctx.save(); ctx.translate(e[0], y - h.sz * 2); ctx.rotate(w); ctx.translate(0, h.sz * 2); _cbcSprite(h.D, arts && arts[0], 0, h.sz, ['w', 0], [1 - 0.08 * f, 1 + 0.12 * f, 0, 0, 0], _teamColor(h.f.team)); ctx.restore(); }
    ctx.translate(e[0], e[1]); ctx.rotate(a); const im = CBC_HAND_IMG && CBC_HAND_IMG[open ? 2 : t < 0.12 ? 0 : 1];
    if (im && im._crop) { const z = 12 * g.u / (im === CBC_HAND_IMG[1] ? 36 : 53), w = im.naturalWidth * z, hh = im.naturalHeight * z; ctx.drawImage(im, -w / 2, -s * 0.15, w, hh); }
    else { const sp = open ? 0.75 : 0.28; ctx.lineJoin = 'round';   // hình tạm: mu bàn tay + 3 móng
      for (const [c, ex] of [['#c4182e', 5], ['#17131c', 0]]) { ctx.strokeStyle = ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, s * 0.35, s * 0.52 + ex * 0.5 * g.u, 0, 7); ctx.fill(); ctx.lineWidth = s * 0.30 + ex * g.u; for (const j of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(j * s * 0.3, s * 0.6); ctx.lineTo(j * s * (0.35 + sp), s * 1.15); ctx.lineTo(j * s * (open ? 1.25 : 0.32), s * 1.7); ctx.stroke(); } } }
    ctx.restore(); }
  if (_camActive() && _uiCache && _uiBands[2]) { const b = _uiBands[2], S = _ARENA_SS; ctx.drawImage(_uiCache, (b.x + _uiOX) * S, (b.y + _uiOY) * S, b.w * S, b.h * S, b.x, b.y, b.w, b.h); } }   // dòng CTA nằm trên cánh tay
// 1 ô hiệu ứng gốc: (ax, ay) = điểm neo theo đơn vị gốc, đặt trúng gốc toạ độ hiện tại
function _cbcFxCell(A, i, z, ax, ay) { const im = A.im; if (!im || !im._crop) return; const w0 = im.naturalWidth / A.c, h0 = im.naturalHeight / Math.ceil(A.n / A.c); ctx.drawImage(im, (i % A.c) * w0, Math.floor(i / A.c) * h0, w0, h0, (A.box[0] - ax) * z, (A.box[1] - ay) * z, (A.box[2] - A.box[0]) * z, (A.box[3] - A.box[1]) * z); }
function _cbcDrawOver() {
  for (const q of cbcFx) { const k = q.t / q.T; ctx.save();
    if (q.k === 'hit' || q.k === 'snap') { const n = q.k === 'snap' ? 9 : 5, R = q.s * (0.5 + 0.9 * Math.sqrt(k)) * (q.k === 'snap' ? 1.5 : 1); ctx.lineCap = 'round'; for (const [c, w] of [['#17070b', 0.20], ['#ff2f45', 0.10]]) { ctx.strokeStyle = c; ctx.lineWidth = Math.max(0.5, q.s * w * (1 - k)); for (let j = 0; j < n; j++) { const a = q.k === 'snap' ? j / n * Math.PI * 2 + _btcH(q.sd + j) * 0.5 : q.a + (j - 2) * 0.5; ctx.beginPath(); ctx.moveTo(q.x + Math.cos(a) * R * 0.45, q.y + Math.sin(a) * R * 0.45); ctx.lineTo(q.x + Math.cos(a) * R, q.y + Math.sin(a) * R); ctx.stroke(); } } }
    else if (q.k === 'dust') { const B = 1; ctx.fillStyle = '#4b3b52'; for (let j = 0; j < 8; j++) { const sd = j % 2 ? 1 : -1, d = q.s * B * (0.4 + 1.1 * Math.sqrt(k)) * (0.6 + 0.5 * _btcH(q.sd + j)); ctx.globalAlpha = 0.6 * (1 - k); ctx.beginPath(); ctx.ellipse(q.x + sd * d, q.y - q.s * 0.35 * k * _btcH(j * 3 + q.sd), q.s * 0.26 * B * (0.6 + k * 0.5), q.s * 0.15 * B, 0, 0, 7); ctx.fill(); } }
    else if (q.k === 'lob') { const x = q.x0 + (q.x - q.x0) * k, y = q.y0 + (q.y - q.y0) * k - Math.sin(k * Math.PI) * q.s * 1.8, r = q.s * 0.36; ctx.translate(x, y); ctx.rotate(k * 7); ctx.fillStyle = '#17131c'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.lineWidth = r * 0.28; ctx.strokeStyle = '#ff2f45'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.4, -r * 1.7); ctx.stroke(); }
    else if (q.k === 'boom') { const A = CBC_ART.boom[q.lv], z = q.s / 34, cx = q.lv ? -115 : -140; ctx.translate(q.x, q.y); ctx.scale(q.fl, 1); _cbcFxCell(A, Math.min(A.n - 1, Math.floor(k * A.n)), z, cx, 0); }   // vụ nổ gốc, tâm đặt đúng chỗ bom rơi
    else if (q.k === 'jet' && !q.c.dead && q.c.hp > 0) { const A = CBC_ART.fire[q.c.lv ? 1 : 0], L = A.box[2] - A.box[0], z = q.L / (L * 0.78), my = q.c.lv ? -46 : -40, fl = Math.cos(q.a) > 0 ? -1 : 1, r = fl > 0 ? q.a - Math.PI : q.a;   // lửa gốc phun từ miệng, xoay theo hướng địch
      ctx.translate(q.c.x + Math.cos(q.a) * q.s * 1.1, q.c.y + q.s * 0.25); ctx.rotate(r); ctx.scale(fl, 1); _cbcFxCell(A, Math.min(A.n - 1, Math.floor(k * A.n)), z, A.box[2], my); }
    ctx.restore(); }
  _cbcDrawHands(); }
