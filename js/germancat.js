// ===================== 🎤🐈 GERMAN CAT — MÍT TINH + DUYỆT BINH (anh 28/12) =====================
// Cơ chế cũ giữ nguyên: phát biểu 240 nhịp (bị choáng là đứt bài), nghỉ 120 nhịp, −25% dame lúc nói, xong bài ra 2 lính (30 máu, 40 dame / viên), chủ chết lính mất.
// Phần nhìn mới: bục trồi lên, 2 cột loa treo cờ xương cá, đèn pha, khán giả mèo · lính lên từ hầm TRONG LÚC nói, hết bài dậm chân rồi bắn loạt đầu cùng lúc.
// Bài thứ 3 (rồi cứ 3 bài đọc trọn): hầm lớn đưa lên 1 XE TĂNG BÌA CÁC TÔNG thay 2 lính, 500 máu, chạy + bắn tới khi bị phá thì bẹp dúm. Lính + xe tăng là vật cản như meme, không ai đi xuyên.
// f._gcm = { ph:'on'|'out', t, t2, x, base (mặt sàn dưới bục), lm (độ nâng tối đa), sl (chỗ 2 lính), ml (chỗ 2 cột loa), tank, tx, dir, bk, bt }
const GCM = { T: 240, OUT: 26, LIFT: 64, PODW: 88, PODH: 75, MAST: 148, TANK_MOI: 3, TANK_DMG: 200, TANK_R: 70, TANKW: 112, SOLK: 1.2, TANK_CHAY: 130, TANK_TOC: 1.9, TANK_HP: 500, TANK_NAP: 200, TANK_B: 38 };
const GCM_IMG = {}; for (const [k, p] of [['POD', 'img/germancat/POD'], ['HORN', 'img/germancat/HORN'], ['FLAG', 'img/germancat/FLAG'], ['TANK', 'img/germancat/TANK'], ['BARREL', 'img/germancat/BARREL'], ['TANK_X', 'img/germancat/TANK_X'], ['HELMET', 'img/germancat/HELMET'], ['CROWD', 'img/germancat/CROWD'], ['SOL', 'avatars/germancat/skill1AvatarUrl']]) { const im = new Image(); im._noMask = true; im.src = `assets/${p}.webp`; GCM_IMG[k] = im; }
// 🎬 (anh 28/12 "con trong game bị méo, kiếm gif đi") KHUNG NÓI THẬT của chính clip German Cat gốc: 70 khung, 20 hình / giây, miệng khớp từng chữ với germancat_speech.
const GCM_NOI = []; for (let i = 0; i < 70; i++) { const im = new Image(); im.src = `assets/img/germancat/noi/${String(i).padStart(2, '0')}.webp`; GCM_NOI.push(im); }
function _gcmNoi(f) { const im = GCM_NOI[Math.min(69, Math.floor(f._gcm.t / 72 * 20))]; return im.complete && im.naturalWidth ? im : null; }
let gcmFx = [];
const _gcmSnd = new WeakMap();   // tiếng bài phát biểu đang đọc (để ngoài f: Larry tua ngược chụp cả f)
// độ to THẬT của germancat_speech mỗi 0.05s (đo bằng ffmpeg) → mèo nhấp nhô đúng giọng; GCM_BEAT = [nhịp, độ mạnh] lúc gằn giọng
const GCM_ENV = [.38, .87, .79, .86, .65, .68, .45, .37, .40, .64, .73, .69, .63, .58, .65, .58, .55, .75, .61, .65, .63, .71, .59, .60, .71, .79, .98, 1, .97, .83, .66, .52, .47, .35, .29, .28, .28, .37, .28, .35, .54, .33, .27, .26, .43, .47, .55, .41, .81, .76, .71, .79, .83, .71, .91, .80, .89, .56, .90, .73, .74, .67, .61, .59, .53, .44, .30, .42];
const GCM_BEAT = [[34, .6], [61, .65], [95, 1], [173, .75], [195, .75], [209, .85]];
const _gcmC = (v, a, b) => Math.max(a, Math.min(b, v)), _gcmE = x => { x = _gcmC(x, 0, 1); return 1 - (1 - x) * (1 - x) * (1 - x); }, _gcmBack = x => { x = _gcmC(x, 0, 1) - 1; return 1 + 2.2 * x * x * x + 1.2 * x * x; };
const _gcmOk = k => GCM_IMG[k].complete && GCM_IMG[k].naturalWidth > 0;
const _gcmFoe = f => { let e = null, d = 1e9; for (const o of fighters) { if (o.dead || o.team === f.team) continue; const q = Math.hypot(o.x - f.x, o.y - f.y); if (q < d) { d = q; e = o; } } return e; };

function _gcmOpen(f) {
  const x = f.x, e = _gcmFoe(f), dir = e && e.x < x ? -1 : 1, g = f._gcm = { ph: 'on', t: 0, t2: 0, x, lm: _gcmC(f.y - 96, 6, GCM.LIFT), bk: 0, bt: -99, tank: ((f._gcmN || 0) + 1) % GCM.TANK_MOI === 0 && !germanSoldiers.some(u => u._tank && u.owner === f && u.hp > 0), dir };
  g.base = f.y - g.lm + 38 + GCM.PODH;
  const a = 74, b = 132; g.sl = x - a < 30 ? [x + a, x + b] : x + a > W - 30 ? [x - b, x - a] : [x - a, x + a];
  g.ml = [_gcmC(x - 114, 34, W - 34), _gcmC(x + 114, 34, W - 34)];
  if (x + dir * 124 < 62 || x + dir * 124 > W - 62) g.dir = -dir; g.tx = x + g.dir * 124;
  return g;
}
function _gcmTick(f) {
  let g = f._gcm;
  if (f.germanSpeechTimer > 0) {
    if (!g || g.ph !== 'on') g = _gcmOpen(f);
    f.germanSpeechTimer--; g.t = GCM.T - f.germanSpeechTimer;
    f.vx *= 0.85; f.vy *= 0.85;            // giảm dần chứ không xoá hẳn — vẫn bị đẩy lùi / choáng bình thường nếu đang ăn đòn
    f.stun = Math.max(f.stun, 2);          // tự khoá chân, không đè mất choáng thật (lớn hơn)
    f.attackAvatarTimer = 4;
    if (g.t === 3) playSample('se_step_in', 0.35);
    if (g.t === 200) playSample('gcm_reload', g.tank ? 0.3 : 0.5);
    if (g.t === 232) playSample('gcm_cheer', 0.42);
    for (const [n, k] of GCM_BEAT) if (g.t === n) { g.bk = k; g.bt = n; addShake(1.5 + 2.5 * k, 7); g.ml.forEach((m, i) => gcmFx.push({ k: 'loa', x: m, y: g.base - GCM.MAST * 0.86, dir: i ? 1 : -1, t: 0, T: 30, m: k })); }
    if (f.germanSpeechTimer === 0) { f._gcmN = (f._gcmN || 0) + 1; g.ph = 'out'; g.t2 = 0; if (g.tank) { _gcmTankSpawn(f, g); f._lastAngle = (g.dir > 0 ? Math.PI : 0) + (Math.random() - 0.5) * 0.9; f.vx = Math.cos(f._lastAngle) * 4; f.vy = Math.sin(f._lastAngle) * 4; }   // nhảy khỏi bục về phía ngược lại, chừa xe tăng
      else g.sl.forEach(x => _gcmSpawn(f, x, g.base - 27)); }
    return;
  }
  if (g) {
    if (g.ph === 'on') { g.ph = 'out'; g.t2 = 0; g.dut = true; const s = _gcmSnd.get(f); if (s) { try { s.pause(); } catch (e) {} } }   // 💫 bị choáng giữa bài: đứt tiếng, lính tụt lại xuống hầm
    if (++g.t2 >= GCM.OUT) f._gcm = null;
  }
  if (!f._isHardCC()) {   // ⚠️ đang bị khống chế cứng thì không mở màn bài phát biểu mới
    if (--f.germanSpeechCD <= 0) { f.germanSpeechTimer = GCM.T; f.germanSpeechCD = 120; _gcmSnd.set(f, playSample('germancat_speech', 0.68, 4)); }
  }
}
function _gcmSpawn(f, x, y) {
  const a = Math.random() * Math.PI * 2;
  germanSoldiers.push({ team: f.team, owner: f, x, y: _gcmC(y, 23, H - 23), hp: 30, maxHp: 30, cooldown: 0, vx: 0, vy: 0, size: 23, _bodyR: 27, flash: 0, dead: false, animTick: 0, _lastAngle: a, _vertBounceCount: 0, _gcV: 22,
    burn: 0, _maxwellSlowTimer: 0, _droolSlowTimer: 0, stun: 0, _slammed: false, type: 'germansoldier',
    takeDamage(dmg, attacker, isHuh, isBurn, dotIcon, hitFx) { _summonTakeDamage(this, dmg, attacker, isHuh, isBurn, dotIcon, hitFx); } });
}
// 🥾 vừa ra trận: đứng nghiêm → dậm chân → hết đếm thì cả 2 bắn loạt đầu cùng lúc (_gcVol: phát này với tới cả sân)
function _gcmMarch(s) {
  s.vx = 0; s.vy = 0; s._gcV--;
  if (s._gcV === 11) { gcmFx.push({ k: 'bui', x: s.x, y: s.y + 26, t: 0, T: 22 }); addShake(4, 7); if (tick !== _gcmStT) { _gcmStT = tick; playSample('se_step_in', 0.7); } }
  if (s._gcV <= 0) { s._gcVol = true; s.vx = Math.cos(s._lastAngle) * 4.5; s.vy = Math.sin(s._lastAngle) * 4.5; }
}
let _gcmStT = -1, _gcmShT = -1;
function _gcmFired(s, e) {
  s._gcF = tick; const r = e.x > s.x ? 1 : -1;
  if (s._gcVol) { s._gcVol = false; if (tick !== _gcmShT) { _gcmShT = tick; playSample('gunshot', 0.6); addShake(4, 7); } } else playSample('pewpew', 0.4);
  gcmFx.push({ k: 'vo', x: s.x, y: s.y + 4, z: 8, vx: -r * (1 + _gkH(tick + s.x)), vz: 2.6 + _gkH(tick * 1.7 + s.y), r: 0, t: 0, T: 40 });
}
function _gcmHelmet(s) { gcmFx.push({ k: 'mu', x: s.x, y: s.y + 20, z: 30, vx: (s._facingRight === false ? 1 : -1) * 1.5, vz: 3.2, r: 0, t: 0, T: 120, fl: s._facingRight === false }); }

function _gcmWorldTick() {
  for (const u of germanSoldiers) if (u._tank && !u.dead && u.hp > 0) _gcmTankTick(u);
  for (let i = gcmFx.length - 1; i >= 0; i--) {
    const q = gcmFx[i]; q.t++;
    if (q.k === 'vo' || q.k === 'mu' || q.k === 'bia') {   // vỏ đạn · mũ sắt · mảnh bìa: rơi, nảy, lăn rồi nằm lại
      const n = q.k === 'mu' ? 0.45 : 0.35; q.z += q.vz; q.vz -= 0.32; q.x += q.vx; if (q.vy) q.y += q.vy; q.r += q.vx * (q.k === 'mu' ? 0.045 : 0.2);
      if (q.z <= 0) { q.z = 0; q.vz = Math.abs(q.vz) > 1 ? Math.abs(q.vz) * n : 0; q.vx *= 0.8; if (q.vy) q.vy *= 0.6; }
      if (q.x < 6 || q.x > W - 6) { q.x = _gcmC(q.x, 6, W - 6); q.vx *= -0.5; }
    }
    if (q.k === 'tank') _gcmWreckTick(q);
    if (q.k === 'dan' && _gcmShell(q)) { gcmFx.splice(i, 1); continue; }
    if (q.T && q.t >= q.T) gcmFx.splice(i, 1);
  }
}
// 📦 xe tăng bìa: 0–18 chĩa nòng · 18 bắn + giật lùi · 38–48 bẹp · nằm đó rồi mờ
// 🧱 vật cản: lính + xe tăng đang trồi khỏi hầm, xe tăng đang chạy / bắn = thân cứng như 1 meme (_bounceFighters gọi). Bẹp rồi thì thôi chặn.
function _gcmTankBody(out, x, y, k, team) { for (const s of [-1, 1]) out.push({ x: x + s * 24 * k, y: y - 38 * k, size: 34 * k, vx: 0, vy: 0, team, hp: 0, dead: false, _gcmFix: true }); }
function _gcmBodies(out) {
  for (const f of fighters) { const g = f._gcm; if (!g || f.dead || g.ph !== 'on') continue; const up = _gcmE((g.t - 60) / 95); if (up < 0.15) continue;
    if (g.tank) _gcmTankBody(out, g.tx, g.base, up, f.team); else for (const x of g.sl) out.push({ x, y: g.base - 27, size: 27 * up, vx: 0, vy: 0, team: f.team, hp: 0, dead: false, _gcmFix: true }); }
  for (const u of germanSoldiers) if (u._tank && !u.dead && u.hp > 0) _gcmTankBody(out, u.x, u.y + GCM.TANK_B, 1, u.team);
}
// 📦🪖 xe tăng bìa = 1 QUÂN TRIỆU HỒI CÓ MÁU (anh 28/12 "xe tăng nhiều máu lên"): nằm chung germanSoldiers (ăn mọi dame / cháy / choáng), u.x,u.y = giữa thân.
//    Chạy tới gần địch → chĩa nòng → bắn → nạp đạn (vẫn chạy) → bắn tiếp, tới khi bị phá thì bẹp dúm.
function _gcmTankSpawn(f, g) {
  germanSoldiers.push({ _tank: true, team: f.team, owner: f, f, x: g.tx, y: g.base - GCM.TANK_B, hp: GCM.TANK_HP, maxHp: GCM.TANK_HP, size: 40, vx: 0, vy: 0, cooldown: 0, flash: 0, dead: false, animTick: 0, burn: 0, stun: 0, type: 'germansoldier',
    dir: g.dir, dv: g.dir, a: 0, v: 0, qd: 0, go: 0, nap: 24, aim: 0, shot: 99,
    takeDamage(dmg, attacker, isHuh, isBurn, dotIcon, hitFx) { _summonTakeDamage(this, dmg, attacker, isHuh, isBurn, dotIcon, hitFx); } });
}
function _gcmTankDrive(u, e) {   // gặp meme / lính chắn đầu xe thì đứng chờ, không ủi xuyên
  const dx = e.x - u.x, dy = e.y - 8 - u.y, d = Math.hypot(dx, dy) || 1; u.go++;
  if (++u.qd > 30 && Math.abs(dx) > 46 && (dx > 0 ? 1 : -1) !== u.dir) { u.dir = -u.dir; u.qd = 0; }
  u.dv += (u.dir - u.dv) * 0.18; let ux = dx / d, uy = dy / d * 0.75; if (ux * u.dir < 0) ux = 0;
  let chan = d < 165; for (const o of [...fighters, ...germanSoldiers]) { if (o === u || o.dead || (o.hp !== undefined && o.hp <= 0)) continue; const ox = o.x - u.x, oy = o.y - u.y; if (ox * ux + oy * uy > 0 && Math.abs(ox) < 62 + o.size && Math.abs(oy) < 38 + o.size) chan = true; }
  u.v += ((chan ? 0 : GCM.TANK_TOC) - u.v) * 0.14;
  u.x = _gcmC(u.x + ux * u.v, 62, W - 62); u.y = _gcmC(u.y + uy * u.v, 62, H - 44);
  if (u.v > 0.7 && u.go % 9 === 0) gcmFx.push({ k: 'bui', x: u.x - u.dir * 48, y: u.y + GCM.TANK_B, t: 0, T: 20 });
}
function _gcmTankTick(u) {
  u.animTick++; u.shot++; u.vx = u.vy = 0; if (u.flash > 0) u.flash--;
  if (u.burn > 0 && --u.burn % 20 === 0) { _dmgSoldier(u, 10, '#4ade80', undefined, undefined, true); if (u.hp <= 0) return; }
  if (u.stun > 0) { u.stun--; u.v = 0; return; }
  const e = _gcmFoe(u); if (!e) return;
  if (u.nap > 0) { u.nap--; _gcmTankDrive(u, e); if (u.nap > 0) return; u.aim = 18; u.dv = u.dir; }
  const m = _gcmMuzzle(u), a = _gcmC(Math.atan2(e.y - m[3], (e.x - m[2]) * u.dir), -0.95, 0.3); u.a += (a - u.a) * 0.3; u.v *= 0.8;
  if (--u.aim > 0) return;
  const n = _gcmMuzzle(u); u.shot = 0; u.nap = GCM.TANK_NAP; playSample('gcm_tank', 0.8); addShake(9, 12);
  gcmFx.push({ k: 'dan', f: u.owner, team: u.team, e, x: n[0], y: n[1], a: Math.atan2(e.y - n[1], e.x - n[0]), t: 0 }, { k: 'loe', x: n[0], y: n[1], a: Math.atan2(Math.sin(u.a), Math.cos(u.a) * u.dir), t: 0, T: 16 });
}
function _gcmTankDie(u) { gcmFx.push({ k: 'tank', f: u.owner, team: u.team, x: u.x, y: u.y + GCM.TANK_B, dir: u.dir, a: u.a, t: 36 }); }
function _gcmWreckTick(q) {   // 38–46 bẹp dúm · nằm đó rồi mờ
  if (q.t === 38) { playSample('gcm_crumple', 1); gcmFx.push({ k: 'bui', x: q.x, y: q.y, t: 0, T: 26, to: 1 }); for (let i = 0; i < 7; i++) _gcmScrap(q.x + (i - 3) * 12, q.y - 6, i); }
  if (q.t >= 170) q.T = 1;
}
function _gcmTankUnitDraw(u) {
  const gi = u.shot < 40 ? Math.exp(-u.shot / 5) * Math.min(1, (u.shot + 1) / 2) : 0, r = Math.min(1, u.v / 1.5), dv = Math.abs(u.dv) < 0.12 ? 0.12 * (u.dv < 0 ? -1 : 1) : u.dv, by = u.y + GCM.TANK_B, p = _gcmC(u.hp / u.maxHp, 0, 1);
  ctx.save(); ctx.translate(u.x, by - Math.abs(Math.sin(u.go * 0.55)) * 2.2 * r); ctx.rotate(Math.sin(u.go * 0.27) * 0.022 * r + (u.flash > 6 ? Math.sin(u.flash * 2) * 0.03 : 0)); _gcmTankPic(u.owner, dv, u.a, 1, gi); ctx.restore();
  const w = 64, x = u.x - w / 2, y = by - 124; ctx.save(); ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.roundRect(x, y, w, 8, 3); ctx.fill(); ctx.fillStyle = p > 0.5 ? '#4caf50' : p > 0.25 ? '#ffa726' : '#f44336'; ctx.beginPath(); ctx.roundRect(x, y, w * p, 8, 3); ctx.fill();
  ctx.font = '8px "Press Start 2P",monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.lineWidth = 2.5; ctx.fillStyle = '#fff'; ctx.strokeText(Math.ceil(u.hp), u.x, y + 4); ctx.fillText(Math.ceil(u.hp), u.x, y + 4); ctx.restore();
}
function _gcmMuzzle(q) { const k = GCM.TANKW / 532, px = q.x + q.dir * (308 - 266) * k, py = q.y + GCM.TANK_B - (444 - 178) * k, L = 316 * k; return [px + q.dir * Math.cos(q.a) * L, py + Math.sin(q.a) * L, px, py]; }
function _gcmScrap(x, y, i) { const h = n => _gkH(tick * 0.37 + i * 7.1 + n); gcmFx.push({ k: 'bia', x, y, z: 6, vx: (h(1) - 0.5) * 7, vy: (h(4) - 0.5) * 2, vz: 2.5 + h(2) * 4, r: h(3) * 6, s: 4 + h(5) * 6, t: 0, T: 70 }); }
function _gcmShell(q) {
  const e = q.e; if (e && !e.dead) { let d = Math.atan2(e.y - q.y, e.x - q.x) - q.a; d = Math.atan2(Math.sin(d), Math.cos(d)); q.a += _gcmC(d, -0.09, 0.09); }
  q.x += Math.cos(q.a) * 12; q.y += Math.sin(q.a) * 12;
  const hit = e && !e.dead && Math.hypot(e.x - q.x, e.y - q.y) < e.size + 12; if (!hit && q.t < 90 && q.x > 0 && q.x < W && q.y > 0 && q.y < H) return false;
  const x = hit ? (q.x + e.x) / 2 : _gcmC(q.x, 0, W), y = hit ? (q.y + e.y) / 2 : _gcmC(q.y, 0, H);
  gcmFx.push({ k: 'no', x, y, t: 0, T: 34, sd: (tick % 97) + 1 }); for (let i = 0; i < 9; i++) _gcmScrap(x, y + 14, i + 20);
  if (typeof _fdAdd === 'function' && !bxIsle) _fdAdd('pit', x, _gcmC(y + 20, 0, H), 30, tick * 31 + 7);
  playSample('se_big_explode', 0.5, 1.3); addShake(12, 16);
  for (const o of fighters) if (!o.dead && o.team !== q.team && (o === e ? hit : Math.hypot(o.x - x, o.y - y) < GCM.TANK_R + o.size)) { o.takeDamage(GCM.TANK_DMG, q.f); if (!o.dead && !_hardCC(o)) { const a = Math.atan2(o.y - y, o.x - x) || q.a; o.vx += Math.cos(q.a) * 7; o.vy += Math.sin(q.a) * 7; } }
  _hitSummonsArea(q.team, x, y, GCM.TANK_R, GCM.TANK_DMG, q.f); return true;
}

// ───── dáng con mèo trên bục ─────
function _gcmK(g) { return g.ph === 'on' ? _gcmBack(g.t / 17) : 1 - _gcmE(g.t2 / 15); }   // 0 = chưa có gì, 1 = sân khấu dựng xong
function _gcmLift(f) { const g = f._gcm; if (!g) return 0; const k = _gcmK(g); return g.lm * k + (g.ph === 'out' ? Math.sin(Math.min(1, g.t2 / 15) * Math.PI) * 14 : 0); }   // hết bài: nhảy khỏi bục
function _gcmPose(f) {
  const g = f._gcm; if (!g) return null; const L = _gcmLift(f); if (g.ph !== 'on') return [1, 1, 0, -L, 0];
  const e = GCM_ENV[Math.floor(g.t / 72 / 0.05)] || 0.4, d = g.t - g.bt, b = d < 0 ? 0 : g.bk * Math.exp(-d / 5) * (d < 2 ? 0.7 : 1), foe = _gcmFoe(f), dir = foe && foe.x < f.x ? -1 : 1, o = _gcmE((g.t - 222) / 12);
  // ⛔ KHÔNG co giãn thân (anh chê méo): miệng + đầu đã cử động thật trong khung hình, thân chỉ nhún theo giọng, dằn xuống lúc đập bục, chồm tới lúc ra lệnh
  return [1, 1, -dir * 7 + dir * 8 * o, -L + 9 - 3 * (e - 0.5) + 5 * b, dir * (0.05 * b + 0.12 * o)];
}
function _gcmPod(f) {
  const g = f._gcm; if (!g || !_gcmOk('POD')) return; const k = _gcmK(g); if (k <= 0.01) return;
  const d = g.t - g.bt, r = g.ph === 'on' && d >= 0 && d < 8 ? Math.sin(d * 2.4) * 2 * g.bk * (1 - d / 8) : 0, top = g.base - GCM.PODH * k, w = GCM.PODW;
  ctx.save(); ctx.beginPath(); ctx.rect(f.x - w, top - 20, w * 2, g.base - top + 20); ctx.clip(); ctx.drawImage(GCM_IMG.POD, f.x - w / 2 + r, top, w, GCM.PODH); ctx.restore();
}

// ───── vẽ ─────
const _gcmEach = fn => { for (const f of fighters) if (f._gcm && !f.dead) fn(f, f._gcm); };
const _gcmA = g => g.ph === 'on' ? _gcmE(g.t / 18) : 1 - _gcmE(g.t2 / (GCM.OUT - 2));
function _gcmDrawFloor() {
  _gcmEach((f, g) => {
    const a = _gcmA(g), y = g.base - 6; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    const q = ctx.createRadialGradient(f.x, y, 40, f.x, y, 330); q.addColorStop(0, 'rgba(8,6,20,0)'); q.addColorStop(0.3, `rgba(8,6,20,${0.34 * a})`); q.addColorStop(1, `rgba(8,6,20,${0.68 * a})`); ctx.fillStyle = q; ctx.fillRect(0, 0, W, H);   // sân tối, chừa quầng quanh bục
    ctx.translate(f.x, y); ctx.scale(1, 0.32); const v = ctx.createRadialGradient(0, 0, 0, 0, 0, 125); v.addColorStop(0, `rgba(255,240,196,${0.6 * a})`); v.addColorStop(0.7, `rgba(255,232,176,${0.26 * a})`); v.addColorStop(1, 'rgba(255,232,176,0)'); ctx.fillStyle = v; ctx.beginPath(); ctx.arc(0, 0, 125, 0, 7); ctx.fill(); ctx.restore();
  });
}
function _gcmBeams(f, g, a) {
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
  for (const s of [-1, 1]) { const sw = Math.sin(g.t * 0.045 + s) * 10 * (1 - _gcmE((g.t - 80) / 40)) + s * 60 * (1 - a), tx = f.x + sw, ty = g.base - 4, sx = f.x + s * 190, sy = g.base - 400;
    const q = ctx.createLinearGradient(sx, sy, tx, ty); q.addColorStop(0, `rgba(255,244,210,${0.4 * a})`); q.addColorStop(1, `rgba(255,236,186,${0.1 * a})`); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(sx + 9, sy); ctx.lineTo(tx + 60, ty); ctx.quadraticCurveTo(tx, ty + 26, tx - 60, ty); ctx.lineTo(sx - 9, sy); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function _gcmMast(g, x, i) {
  const k = g.ph === 'on' ? _gcmBack((g.t - 4 - i * 4) / 18) : 1 - _gcmE(g.t2 / 20); if (k <= 0.01 || !_gcmOk('HORN')) return;
  const h = GCM.MAST, w = h * GCM_IMG.HORN.naturalWidth / GCM_IMG.HORN.naturalHeight, y = g.base - 8 - h * k, d = g.t - g.bt, b = d >= 0 && d < 9 ? g.bk * (1 - d / 9) : 0;
  ctx.save(); ctx.beginPath(); ctx.rect(x - 90, y - 30, 180, g.base - 8 - y + 30); ctx.clip();
  ctx.save(); ctx.translate(x + Math.sin(d * 2.7) * 1.6 * b, y + h * 0.14); ctx.scale(1 + 0.12 * b, 1 + 0.05 * b); ctx.drawImage(GCM_IMG.HORN, -w / 2, -h * 0.14, w, h); ctx.restore();
  if (_gcmOk('FLAG')) { const im = GCM_IMG.FLAG, fw = 52, fh = fw * im.naturalHeight / im.naturalWidth, n = 12, sh = im.naturalHeight / n; for (let j = 0; j < n; j++) ctx.drawImage(im, 0, j * sh, im.naturalWidth, sh, x - fw / 2 + Math.sin(g.t * 0.11 + i * 2 - j * 0.42) * (0.2 + j * 0.24), y + h * 0.27 + j * fh / n, fw, fh / n + 0.6); }   // cờ phất nhẹ, càng xuống dưới càng lay
  ctx.restore();
}
// 🕳️ nắp hầm trên sàn: 2 cánh bật sang hai bên · ve(): vẽ thứ đang được nâng lên (đã cắt theo mép trước miệng hầm)
function _gcmHatch(x, y, w, open, ve) {
  if (open <= 0.01) return; const h = w * 0.27; ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#5b606b'; ctx.beginPath(); ctx.roundRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 4); ctx.fill(); const q = ctx.createLinearGradient(0, -h / 2, 0, h / 2); q.addColorStop(0, '#05040a'); q.addColorStop(1, '#1d1a26'); ctx.fillStyle = q; ctx.fillRect(-w / 2, -h / 2, w, h);
  for (const s of [-1, 1]) { const a = open * 2.3, c = Math.cos(a) * w / 2, l = Math.sin(a) * w * 0.3; ctx.fillStyle = a > 1.57 ? '#7d838f' : '#9aa0ab'; ctx.strokeStyle = '#33363e'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(s * w / 2, -h / 2); ctx.lineTo(s * (w / 2 - c), -h / 2 - l); ctx.lineTo(s * (w / 2 - c), h / 2 - l); ctx.lineTo(s * w / 2, h / 2); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  if (ve) { ctx.beginPath(); ctx.rect(-w * 2, -300, w * 4, 300 + h * 0.36); ctx.clip(); ve(); } ctx.restore();
}
const _gcmSolIm = f => skill1AvatarImgs[f.slotIdx] || (_gcmOk('SOL') ? GCM_IMG.SOL : null);
function _gcmSolPic(im, sz) { const c = im._crop, sw = c ? c.sw : im.naturalWidth, sh = c ? c.sh : im.naturalHeight, a = sw / sh, w = a >= 1 ? sz * 2 : sz * 2 * a, h = a >= 1 ? sz * 2 / a : sz * 2; ctx.drawImage(im, c ? c.sx : 0, c ? c.sy : 0, sw, sh, -w / 2, -h / 2, w, h); return [w, h]; }
function _gcmDrawUnder() {
  _gcmEach((f, g) => {
    const a = _gcmA(g), on = g.ph === 'on'; g.ml.forEach((x, i) => _gcmMast(g, x, i)); _gcmBeams(f, g, a);
    // 🐈 khán giả: bóng đen thật của các meme mèo, đứng sát mép dưới sân, hết bài thì nhảy tưng
    if (_gcmOk('CROWD')) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); const w = W / 6.4; for (let i = 0; i < 9; i++) { const ho = !on || g.t > 226, j = Math.abs(Math.sin((g.t + g.t2) * (ho ? 0.3 : 0.1) + i * 1.9)) * (ho ? 13 : 4), d = g.t - g.bt; ctx.drawImage(GCM_IMG.CROWD, (i * 3 % 7) * 160, 0, 160, 130, (i - 0.35) * w * 0.78, H - 44 * a - j - (d >= 0 && d < 8 ? 4 * Math.sin(d / 8 * Math.PI) : 0), w, w * 130 / 160); } ctx.restore(); }
    const op = on ? _gcmE((g.t - 40) / 16) : 1 - _gcmE(g.t2 / 16), up = on ? _gcmE((g.t - 60) / 95) : g.dut ? Math.max(0, _gcmE((g.t - 60) / 95) - g.t2 / 9) : 0, foe = _gcmFoe(f);
    if (g.tank) _gcmHatch(g.tx, g.base - 4, 126, op, up > 0 ? () => { ctx.translate(0, (1 - up) * 104 + 4); _gcmTankPic(f, g.dir, 0, 1, 0); } : null);
    else for (const x of g.sl) _gcmHatch(x, g.base - 2, 56, op, up > 0 ? () => { const im = _gcmSolIm(f); if (!im) return; ctx.translate(0, -25 + (1 - up) * 62); if (foe && foe.x < x) ctx.scale(-1, 1); _gcmSolPic(im, 23 * GCM.SOLK); } : null);
  });
  for (const q of gcmFx) {
    if (q.k === 'tank' && q.t >= 46) _gcmTankDraw(q);   // đã bẹp: nằm trên sàn, dưới chân meme
    if (q.k === 'mu' && _gcmOk('HELMET')) { const im = GCM_IMG.HELMET, w = 36, h = w * im.naturalHeight / im.naturalWidth; ctx.save(); ctx.globalAlpha = _gcmC((q.T - q.t) / 25, 0, 1); ctx.translate(q.x, q.y - q.z); ctx.rotate(q.r); if (q.fl) ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
    if (q.k === 'bui') { const k = q.t / q.T, n = q.to ? 9 : 5; for (let i = 0; i < n; i++) { const s = (i / (n - 1) - 0.5) * 2; VfxGL.puff(ctx, q.x + s * (q.to ? 62 : 18) * (0.5 + _gcmE(k)), q.y - 3 - _gkH(i * 3.3) * 10 * k, (q.to ? 17 : 9) * (0.6 + k), 0.5 * (1 - k), '205,196,214'); } }
  }
}
// gốc toạ độ = giữa đáy xe. a = góc nòng, ep = độ bẹp (1 = nguyên), gi = giật lùi 0..1
function _gcmTankPic(f, dir, a, ep, gi) {
  if (!_gcmOk('TANK') || !_gcmOk('BARREL')) return; const k = GCM.TANKW / 532, im = _gcmSolIm(f); ctx.save(); ctx.scale(dir * k * (2 - ep), k * ep); ctx.translate(-266 - gi * 60, -444); ctx.rotate(-gi * 0.03);
  ctx.drawImage(GCM_IMG.TANK, 0, 0); if (im) { ctx.save(); ctx.beginPath(); ctx.rect(-100, -300, 700, 427); ctx.clip(); ctx.translate(190, 74 + gi * 26); _gcmSolPic(im, 108); ctx.restore(); }   // 🪖 mèo thò đầu khỏi nắp tháp pháo
  ctx.translate(308, 178); ctx.rotate(a); ctx.drawImage(GCM_IMG.BARREL, -26 - gi * 40, -42); ctx.restore();
}
function _gcmTankDraw(q) {   // xác xe
  ctx.save(); ctx.translate(q.x, q.y);
  if (q.t < 46) { const p = _gcmC((q.t - 38) / 8, 0, 1); _gcmTankPic(q.f, q.dir, q.a + p * 0.5, 1 - 0.62 * p * p, 0); }
  else if (_gcmOk('TANK_X')) { const im = GCM_IMG.TANK_X, w = 136, h = w * im.naturalHeight / im.naturalWidth, d = q.t - 46, e = 1 - 0.18 * Math.exp(-d / 4) * Math.cos(d * 0.8); ctx.globalAlpha = _gcmC((170 - q.t) / 30, 0, 1); ctx.scale(q.dir * (2 - e), e); ctx.drawImage(im, -w / 2, -h + 4, w, h); }
  ctx.restore();
}
// 🪖 lính ngoài trận: nghiêng cả thân + súng về phía địch, bắn thì giật lùi, loé lửa đầu nòng
function _gcmSolDraw(s, im, e) {
  const sz = s.size * GCM.SOLK, fl = s._facingRight === false ? -1 : 1, d = s._gcF === undefined ? 99 : tick - s._gcF, k = d >= 0 && d < 8 ? 1 - d / 8 : 0; let r = 0, up = 0, sq = 1;
  if ((s._gcV || 0) > 0) { const p = 22 - s._gcV; if (p < 11) up = Math.sin(p / 11 * Math.PI) * 13; else sq = 1 - 0.16 * Math.exp(-(p - 11) / 3); }
  else if (e) r = _gcmC(Math.atan2(e.y - s.y, (e.x - s.x) * fl || 1), -0.5, 0.5);
  s._gcR = (s._gcR || 0) + (r - (s._gcR || 0)) * 0.25; ctx.save(); ctx.translate(s.x, s.y - up); ctx.scale(fl, 1); ctx.rotate(s._gcR - k * 0.14); ctx.translate(-k * 5, sz * (1 - sq)); ctx.scale(2 - sq, sq);
  if (!im && _gcmOk('SOL')) im = GCM_IMG.SOL; if (im) { const [w, h] = _gcmSolPic(im, sz); if (d >= 0 && d < 4) _gcmFlash(w * 0.28, h * 0.32, 12 - d * 2, 0); } ctx.restore();
}
function _gcmFlash(x, y, R, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); for (const [c, m] of [['#ff8a1f', 1], ['#ffe27a', 0.66], ['#ffffff', 0.34]]) { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < 10; i++) { const t = i / 10 * Math.PI * 2, l = (i % 2 ? 0.36 : i === 0 ? 1.9 : 0.85) * R * m; ctx.lineTo(Math.cos(t) * l + R * 0.3, Math.sin(t) * l); } ctx.closePath(); ctx.fill(); } ctx.restore(); }

const GCM_FS = {
  // 📢 sóng loa: hình quạt từ họng loa phía NGOÀI (không quét qua mặt mèo), bẻ méo mọi thứ phía sau, chừa thanh máu
  LOA: `uniform sampler2D src; uniform vec2 res,c; uniform float R,p,amp,dir; uniform vec4 b0,b1; float hop(vec2 q,vec4 b){ vec2 d=abs(q-b.xy)-b.zw; return smoothstep(0.,R*.05,length(max(d,0.))+min(max(d.x,d.y),0.)); }
    void main(){ vec2 px=vec2(uv.x,1.-uv.y)*res, v=px-c; float L=length(v)/R+1e-4; vec2 n=v/(L*R); float co=smoothstep(.70,.93,n.x*dir), dau=.2+p*.95;
    float env=smoothstep(dau,dau-.05,L)*smoothstep(dau-.58,dau-.2,L)*smoothstep(.24,.33,L)*smoothstep(1.,.62,L)*co*hop(px,b0)*hop(px,b1)*(1.-p*p*.7), ph=(L-dau)*6.2832/.15, s=sin(ph);
    vec2 q=(px-n*s*amp*env)/res; vec3 col=texture2D(src,vec2(q.x,1.-q.y)).rgb; float sang=pow(max(0.,cos(ph)),5.)*env, toi=pow(max(0.,-cos(ph)),2.)*env; col=col*(1.-toi*.4)+vec3(1.,.93,.72)*sang*.46; float a=smoothstep(1.,.95,L); gl_FragColor=vec4(col*a,a); }`,
  // 💥 đạn tăng nổ: lõi lửa cuộn nở nhanh rồi hoá khói nâu bụi bìa
  NO: `uniform float k,sd; void main(){ vec2 p=(uv-.5)*2.; float r=length(p), n=fbm(p*2.6+vec2(sd,-k*1.6)), m=fbm(p*6.+vec2(-sd,k*2.4)), R=.30+.62*(1.-pow(1.-k,4.)); float d=r-R*(.55+n*.75+m*.18), a=smoothstep(.05,-.10,d); float nong=clamp(1.25-k*2.6-r*.55/R+m*.55,0.,1.);
    vec3 khoi=mix(vec3(.16,.12,.11),vec3(.52,.42,.34),m*.8+n*.3), lua=mix(vec3(.86,.20,.03),vec3(1.,.93,.62),smoothstep(.35,.95,nong)); vec3 col=mix(khoi,lua,smoothstep(.06,.4,nong)); a*=1.-smoothstep(.45,1.,k+(1.-m)*.18); a*=smoothstep(1.,.85,r); gl_FragColor=vec4(col*a,a); }` };
let GCM_CV = null;
function _gcmLoa(q) {
  if (typeof VfxGL === 'undefined' || !VfxGL.shader) return; const cv = ctx.canvas, T = ctx.getTransform(), sc = Math.hypot(T.a, T.b) || 1, c = T.transformPoint(new DOMPoint(q.x, q.y)), R = Math.round((110 + 60 * q.m) * sc), x0 = Math.max(0, Math.round(c.x - R)), y0 = Math.max(0, Math.round(c.y - R * 0.75)), w = Math.min(cv.width, Math.round(c.x + R)) - x0, h = Math.min(cv.height, Math.round(c.y + R * 0.75)) - y0; if (w < 8 || h < 8) return;
  const s = GCM_CV || (GCM_CV = document.createElement('canvas')); s.width = w; s.height = h; s.getContext('2d').drawImage(cv, x0, y0, w, h, 0, 0, w, h);
  const xa = [-9999, -9999, 1, 1], b = fighters.filter(f => !f.dead && f._hpTopY != null).slice(0, 2).map(f => { const t = T.transformPoint(new DOMPoint(f.x, f._hpTopY + 14)); return [t.x - x0, t.y - y0, 46 * sc, 18 * sc]; });
  const im = VfxGL.shader('gcm_LOA', GCM_FS.LOA, w, h, { res: [w, h], c: [c.x - x0, c.y - y0], R, p: q.t / q.T, dir: q.dir, amp: 4.5 * q.m * sc, b0: b[0] || xa, b1: b[1] || xa }, s); if (!im) return;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(im, x0, y0); ctx.restore();
}
function _gcmDrawOver() {
  for (const q of gcmFx) if (q.k === 'tank' && q.t < 46) _gcmTankDraw(q);   // lúc chĩa nòng + bắn: vẽ nổi, không ai che
  for (const q of gcmFx) {
    if (q.k === 'vo') { ctx.save(); ctx.globalAlpha = _gcmC((q.T - q.t) / 10, 0, 1); ctx.translate(q.x, q.y + 14 - q.z); ctx.rotate(q.r); ctx.fillStyle = '#d9a441'; ctx.fillRect(-3, -1.2, 6, 2.4); ctx.restore(); }
    if (q.k === 'bia') { ctx.save(); ctx.globalAlpha = _gcmC((q.T - q.t) / 15, 0, 1); ctx.translate(q.x, q.y - q.z); ctx.rotate(q.r); ctx.fillStyle = '#b98a5e'; ctx.fillRect(-q.s / 2, -q.s / 3, q.s, q.s * 0.66); ctx.fillStyle = '#8d6540'; ctx.fillRect(-q.s / 2, q.s * 0.2, q.s, q.s * 0.14); ctx.restore(); }
    if (q.k === 'loe') { const k = q.t / q.T; for (let i = 0; i < 5; i++) VfxGL.puff(ctx, q.x + Math.cos(q.a) * (8 + i * 11 * _gcmE(k)), q.y + Math.sin(q.a) * (8 + i * 11 * _gcmE(k)) - k * 8, 9 + 12 * k, 0.6 * (1 - k), '214,206,196'); if (q.t < 6) _gcmFlash(q.x, q.y, 26 - q.t * 3, q.a); }
    if (q.k === 'dan') { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); const g = ctx.createLinearGradient(-58, 0, 0, 0); g.addColorStop(0, 'rgba(255,190,90,0)'); g.addColorStop(1, 'rgba(255,214,130,0.85)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-58, 0); ctx.lineTo(0, -8); ctx.lineTo(0, 8); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#23222a'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-10, -9); ctx.lineTo(3, -9); ctx.quadraticCurveTo(15, -5, 18, 0); ctx.quadraticCurveTo(15, 5, 3, 9); ctx.lineTo(-10, 9); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d9a441'; ctx.fillRect(-7, -9, 4, 18); ctx.restore(); }
    if (q.k === 'no') { const z = 185, T = ctx.getTransform(), n = Math.round(_gcmC(z * Math.hypot(T.a, T.b), 64, 900)), im = VfxGL.shader && VfxGL.shader('gcm_NO', GCM_FS.NO, n, n, { k: q.t / q.T, sd: q.sd }); if (im) ctx.drawImage(im, q.x - z / 2, q.y - z / 2, z, z); }
  }
  for (const q of gcmFx) if (q.k === 'loa') _gcmLoa(q);
}
