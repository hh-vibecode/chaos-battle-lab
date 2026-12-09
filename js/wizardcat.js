// 🧙 ===== WIZARD CAT — MA THUẬT NGUYÊN TỐ (anh 09/12) — khối WZ_* / _wz* =====
// Thiết kế + quyết định của anh: docs/notes/wizardcat.md. Nạp TRƯỚC game.js (boot.js chèn game.js sau) → mọi thứ của game
// (W, H, ctx, tick, fighters, playSample…) chỉ được gọi BÊN TRONG hàm.
//  • Phép nhỏ mỗi ~2.2s, nguyên tố NGẪU NHIÊN, mỗi nguyên tố 1 VÒNG PHÉP riêng (texture vòng phép kho Effekseer, nướng sẵn 3 lớp
//    bằng tools/x/wz-circles.py, code xoay ngược chiều + mở dần + loé):
//      Lửa  = "I cast Fireball" → 1 quả cầu lửa bay vào địch.     Nước = HỒI MÁU (vòng dưới chân mình, nước dâng quanh người).
//      Đất  = TỤ 1s: các mảnh đá bật khỏi sàn bay về ráp thành 1 khối đá to → bắn thẳng, dame + đẩy lùi.
//  • Mỗi phép nhỏ = 1 viên NGỌC dưới chân. Đủ 2 viên → 2 viên xoáy lên HOÀ thành 1 viên to → phép TO theo cặp:
//      Đất+Đất = YOU SHALL NOT PASS (vực không đáy từ chỗ Wizard ra tới mép sàn, chắn đường hết trận — 1 lần / trận)
//      Lửa+Lửa = EXPLOSION (Megumin)   Nước+Nước = sóng thần cuốn về mép   Lửa+Nước = cột hơi sôi + BỎNG HƠI (ửng hồng, hơi trắng, xèo xèo — không lửa)
//      Lửa+Đất = thiên thạch            Nước+Đất = BÙN phủ cả sàn: địch đi + ra chiêu chậm 25%
const WZ = { FIRST: 60, EVERY: 108, BIG_REST: 50,
  FIRE_WIND: 40, FIRE_DMG: 95, FIRE_SPD: 8,
  HEAL_WIND: 40, HEAL: 70,
  EARTH_WIND: 60, EARTH_DMG: 115, EARTH_SPD: 8.5, EARTH_KB: 11,
  FUSE_T: 42,
  EXP_LOCK: 112, EXP_HIT: 138, EXP_END: 175, EXP_DMG: 300, EXP_R: 115,
  STM_HIT: 44, STM_END: 110, STM_DMG: 120, SCALD_T: 180, SCALD_EVERY: 30, SCALD_DMG: 20,
  MET_LOCK: 46, MET_HIT: 80, MET_END: 120, MET_DMG: 270, MET_R: 95,
  WAVE_GO: 30, WAVE_T: 56, WAVE_END: 100, WAVE_DMG: 190,
  MUD_GO: 30, MUD_GROW: 40, MUD_T: 360, MUD_END: 80,
  YS_SLAM: 198, YS_WAVE: 22, YS_LAG: 5, YS_OPEN: 40, YS_END: 250, YS_DMG: 220, YS_SZ: 120, YS_WHW: 58,
  BOULDERS_DMG: 95 };
const WZ_COL = { fire: [255, 110, 40], water: [60, 180, 255], earth: [175, 220, 70] };
const WZ_MIX = { 'fire+fire': [255, 70, 20], 'water+water': [40, 150, 255], 'earth+earth': [200, 170, 70], 'fire+water': [255, 225, 235], 'earth+fire': [255, 140, 40], 'earth+water': [150, 120, 70] };
const WZ_IMG = {};
for (const [k, s] of [['idle', 'WZ_IDLE'], ['cast', 'WZ_CAST'], ['rock', 'WZ_ROCK'],
  ...['fire', 'water', 'earth'].flatMap(e => ['o', 'm', 'i'].map(l => ['c_' + e + '_' + l, 'WZ_C_' + e + '_' + l]))]) {
  const im = new Image(); im._noMask = true; im.onload = () => { im._crop = { sx: 0, sy: 0, sw: im.naturalWidth, sh: im.naturalHeight }; }; im.src = 'assets/img/wizardcat/' + s + '.webp'; WZ_IMG[k] = im; }
const WZ_CAST_MUL = 757 / 640;   // khung niệm phép cao hơn (gậy giơ cao) → vẽ to hơn để THÂN bằng khung đứng
const WZ_EFK = ['wizardcat/Explosion', 'wizardcat/MeteorBurst'];
let wzShots = [], wzFx = [], wzMud = null, wzChasms = [], wzCraters = [];
function _wzReset() { wzShots = []; wzFx = []; wzMud = null; wzChasms = []; wzCraters = []; }
const _wzOk = im => !!(im && im.complete && im.naturalWidth > 0);
const _wzH = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };   // băm (không đụng Math.random của trận)
const _wzU = () => W / 480;
const _wzRgb = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const _wzEase = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
function _wzS(f) { return f._wz || (f._wz = { cd: WZ.FIRST, cast: null, orbs: [], fuse: null, big: null, ysnp: false, efk: false }); }
function _wzFoeOk(o, f) { return o && o.team !== f.team && !o.dead && o.hp > 0 && !(typeof _sdGone === 'function' && _sdGone(o)); }
function _wzFoes(f) { return [...fighters.filter(o => _wzFoeOk(o, f)), ...(typeof _summonFoes === 'function' ? _summonFoes(f.team) : [])]; }
function _wzTarget(f) { let e = null, bd = 1e9; for (const o of _wzFoes(f)) { const d = Math.hypot(o.x - f.x, o.y - f.y) + (fighters.includes(o) ? 0 : 400); if (d < bd) { bd = d; e = o; } } return e; }
function _wzHit(f, o, dmg) { if (fighters.includes(o)) o.takeDamage(dmg, f); else _summonTakeDamage(o, dmg, f); }
function _wzFace(f) { return f._lastFacingLeft ? -1 : 1; }
// ✋ điểm phép ra = bàn chân đang đưa ra (khung CAST: chân phải ảnh) — đo trên khung đã vẽ (_wzVis), chưa có thì ước theo size
function _wzPaw(f) { const V = f._wzVis; if (V) return { x: V.x + (V.fl ? -1 : 1) * Math.abs(V.w) * 0.45, y: V.y + Math.abs(V.h) * 0.03 };
  return { x: f.x + _wzFace(f) * f.size * 0.9, y: f.y - f.size * 0.35 }; }
function _wzBusy(f) { const B = f._wz; return !!(B && (B.cast || B.fuse || B.big)); }

// ───────── TICK từng con (gọi trong _updateCore) ─────────
function _wzTick(f) { const B = _wzS(f); if (f.dead) return;
  if (!B.efk && typeof EFK !== 'undefined') { B.efk = true; for (const n of WZ_EFK) EFK.want(n); }
  if (B.orbs.length) for (const o of B.orbs) o.t++;
  if (typeof _hardCC === 'function' && _hardCC(f)) return;   // bị khống chế cứng: mọi thứ đứng yên
  if (B.cast) { _wzCastStep(f, B); return; }
  if (B.fuse) { _wzFuseStep(f, B); return; }
  if (B.big) { _wzBigStep(f, B); return; }
  if (B.orbs.length >= 2) { B.fuse = { t: 0, a: B.orbs[0].el, b: B.orbs[1].el }; B.orbs = []; playSample('wz_charge', 0.55); return; }
  if (B.cd > 0) { B.cd--; return; }
  const e = _wzTarget(f); if (!e && !(f.hp < f.maxHp)) return;
  const r = Math.random(), el = r < 1 / 3 ? 'fire' : r < 2 / 3 ? 'water' : 'earth';
  _wzCastStart(f, B, (!e && el !== 'water') ? 'water' : el, e); }

function _wzCastStart(f, B, el, e) {
  const T = el === 'fire' ? WZ.FIRE_WIND : el === 'water' ? WZ.HEAL_WIND : WZ.EARTH_WIND;
  B.cast = { el, t: 0, T, e, shards: null }; B.cd = WZ.EVERY; f.vx = 0; f.vy = 0;
  if (e) f._lastFacingLeft = e.x < f.x;
  if (el === 'fire') playSample('wz_icast', 0.95);
  if (el === 'earth') { playSample('wz_charge', 0.7); B.cast.shards = _wzShards(f); }
}
function _wzCastStep(f, B) { const C = B.cast; C.t++; f.vx = 0; f.vy = 0;
  if (C.e && !_wzFoeOk(C.e, f)) C.e = _wzTarget(f);
  if (C.e) f._lastFacingLeft = C.e.x < f.x;
  const P = _wzPaw(f);
  if (C.el === 'water' && C.t === 10) playSample('wz_heal', 0.85);
  if (C.el === 'water' && C.t === 22) { const h0 = f.hp; f.hp = Math.min(f.maxHp, f.hp + WZ.HEAL);
    if (f.hp > h0) { if (typeof _matchStats !== 'undefined' && _matchStats[f.team]) _matchStats[f.team].healed += f.hp - h0; _healFloat(f.x, f.y, f.size, Math.round(f.hp - h0), f); } }
  if (C.t < C.T) return;
  if (C.el === 'fire' && C.e) { const a = Math.atan2(C.e.y - P.y, C.e.x - P.x), s = WZ.FIRE_SPD * _wzU();
    wzShots.push({ k: 'fire', f, x: P.x, y: P.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, e: C.e, t: 0, trail: [] }); playSample('se_whoosh_fast', 0.45, 0.4); }
  if (C.el === 'earth' && C.e) { const R = _wzRockAt(f), a = Math.atan2(C.e.y - R.y, C.e.x - R.x), s = WZ.EARTH_SPD * _wzU();
    wzShots.push({ k: 'rock', f, x: R.x, y: R.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, e: C.e, t: 0, r: R.r, rot: 0, trail: [], dmg: WZ.EARTH_DMG }); playSample('se_whoosh_fast', 0.6, 0.45);
    f.vx = -Math.cos(a) * 2.2 * _wzU(); }   // giật lùi nhẹ khi bắn
  B.orbs.push({ el: C.el, t: 0 }); B.cast = null; }

// 🪨 đá tụ: điểm khối đá + các MẢNH (Voronoi trên ảnh khối đá) bật lên từ sàn quanh Wizard rồi bay về ráp đúng chỗ
function _wzRockAt(f) { const P = _wzPaw(f); return { x: P.x + _wzFace(f) * f.size * 0.75, y: P.y - f.size * 0.25, r: f.size * 0.62 }; }
const WZ_SHARD_N = 13;
let _wzCells = null;
function _wzCellsBuild() { if (_wzCells) return _wzCells; if (!(window.d3 && d3.Delaunay)) return null;
  const pts = []; for (let i = 0; i < WZ_SHARD_N; i++) { const a = i * 2.399963, rr = Math.sqrt((i + 0.5) / WZ_SHARD_N) * 0.95; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
  const vor = d3.Delaunay.from(pts).voronoi([-1.05, -1.05, 1.05, 1.05]);
  _wzCells = pts.map((p, i) => ({ c: p, poly: vor.cellPolygon(i) })); return _wzCells; }
function _wzShards(f) { const out = [];
  for (let i = 0; i < WZ_SHARD_N; i++) { const a = _wzH(i, tick) * Math.PI * 2, d = f.size * (1.2 + _wzH(tick, i) * 1.6);
    out.push({ i, x0: f.x + Math.cos(a) * d, y0: f.y + f.size * 0.9 + Math.sin(a) * d * 0.45, r0: (_wzH(i * 3, tick) - 0.5) * 6, delay: Math.floor(_wzH(i, 7) * 14) }); }
  return out; }

// ───────── HOÀ NGỌC → PHÉP TO ─────────
function _wzCombo(a, b) { return [a, b].sort().join('+'); }
function _wzFuseStep(f, B) { const F = B.fuse; F.t++; f.vx = 0; f.vy = 0;
  if (F.t === WZ.FUSE_T - 6) playSample('se_teleport', 0.5, 0.5);
  if (F.t < WZ.FUSE_T) return;
  let combo = _wzCombo(F.a, F.b); B.fuse = null;
  if (combo === 'earth+earth' && B.ysnp) combo = 'boulders';   // YOU SHALL NOT PASS 1 lần / trận (anh chưa chốt → em tạm đặt), lần 2 = 3 khối đá
  _wzBigStart(f, B, combo); }
function _wzBigStart(f, B, combo) { const e = _wzTarget(f);
  const G = { combo, t: 0, e, tx: e ? e.x : W / 2, ty: e ? e.y : H / 2, done: false };
  if (e) f._lastFacingLeft = e.x < f.x;
  B.big = G; f.vx = 0; f.vy = 0;
  if (combo === 'fire+fire') { playSample('wz_explosion', 1.0); _wzName(f, 'EXPLOSION!', '#ff7043'); }
  if (combo === 'fire+water') { playSample('wz_sizzle', 0.6, 0.8); _wzName(f, 'STEAM BURST', '#ffd6e0'); }
  if (combo === 'earth+fire') { playSample('wz_charge', 0.8); _wzName(f, 'METEOR', '#ffab40'); }
  if (combo === 'water+water') { playSample('wz_wave', 0.7, 1.0); _wzName(f, 'TSUNAMI', '#4fc3f7'); }
  if (combo === 'earth+water') { playSample('wz_mud', 0.8, 1.2); _wzName(f, 'MUD SWAMP', '#bcaaa4'); }
  if (combo === 'boulders') { playSample('wz_charge', 0.7); _wzName(f, 'ROCK BARRAGE', '#c5e1a5'); }
  if (combo === 'earth+earth') { B.ysnp = true; playSample('wz_ysnp', 1.0); playSample('wz_quake', 0.5, 2.0);
    const dx = G.tx - f.x, dy = G.ty - f.y, L = Math.hypot(dx, dy) || 1; G.dx = dx / L; G.dy = dy / L; G.x0 = f.x + G.dx * f.size * 1.15; G.y0 = f.y + f.size * 0.6 + G.dy * f.size * 0.6; } }
function _wzName(f, txt, col) { floatTexts.push(_ftFollow({ x: f.x, y: f.y - f.size - 30, text: txt, color: col, life: 70, big: true }, f)); }
function _wzBigEnd(f, B) { B.big = null; B.cd = WZ.BIG_REST; }

function _wzBigStep(f, B) { const G = B.big; G.t++; const t = G.t, u = _wzU();
  if (G.e && !_wzFoeOk(G.e, f)) G.e = _wzTarget(f);
  const live = G.e && _wzFoeOk(G.e, f);
  if (G.combo !== 'water+water') { f.vx = 0; f.vy = 0; }
  switch (G.combo) {
    case 'fire+fire': {   // 💥 EXPLOSION: vòng lửa 3 tầng trên đầu địch suốt câu hô → khoá → cầu lửa khổng lồ rơi → nổ
      if (live && t < WZ.EXP_LOCK) { G.tx = G.e.x; G.ty = G.e.y; }
      if (t === WZ.EXP_HIT) { _wzArea(f, G.tx, G.ty, WZ.EXP_R * u, WZ.EXP_DMG, 13);
        if (typeof EFK !== 'undefined') EFK.play('wizardcat/Explosion', G.tx, G.ty, { scale: 34 * u });
        playSample('se_big_explode', 1.0, 1.6); addShake(22, 22); hitStopFrames = Math.max(hitStopFrames, 6); wzFx.push({ k: 'flash', t: 0, T: 16, c: [255, 200, 120] });
        wzCraters.push({ x: G.tx, y: G.ty, r: WZ.EXP_R * u * 0.8, t: 0, T: 300, sd: tick, k: 'scorch' }); }
      if (t >= WZ.EXP_END) _wzBigEnd(f, B); break; }
    case 'fire+water': {   // ♨️ CỘT HƠI SÔI phụt lên từ sàn (vẽ code — bản Effekseer ToonWater ra khối chữ nhật xanh, bỏ) + bỏng hơi
      if (live && t < WZ.STM_HIT - 8) { G.tx = G.e.x; G.ty = G.e.y; }
      if (t === WZ.STM_HIT - 4) wzFx.push({ k: 'jet', x: G.tx, y: G.ty + 16 * u, t: 0, T: 58 });
      if (t === WZ.STM_HIT) { const hit = _wzArea(f, G.tx, G.ty, 52 * u, WZ.STM_DMG, 4); playSample('wz_sizzle', 0.8, 1.2); addShake(8, 8);
        for (const o of hit) o._wzScald = { t: WZ.SCALD_T, f }; for (let i = 0; i < 10; i++) wzFx.push({ k: 'steam', x: G.tx + (_wzH(i, t) - 0.5) * 60 * u, y: G.ty, t: -i * 2, T: 70, sd: i }); }
      if (t >= WZ.STM_END) _wzBigEnd(f, B); break; }
    case 'earth+fire': {   // ☄️ thiên thạch: vòng phép mở trên trời → khoá → khối đá rực rơi chéo → nổ hình sao + hố cháy
      if (live && t < WZ.MET_LOCK) { G.tx = G.e.x; G.ty = G.e.y; }
      if (t === WZ.MET_LOCK) { G.mx0 = G.tx - _wzFace(f) * -1 * 140 * u; G.my0 = G.ty - H * 0.55; playSample('se_whoosh_fast', 0.8, 0.6); }
      if (t === WZ.MET_HIT) { _wzArea(f, G.tx, G.ty, WZ.MET_R * u, WZ.MET_DMG, 12);
        if (typeof EFK !== 'undefined') EFK.play('wizardcat/MeteorBurst', G.tx, G.ty, { scale: 30 * u });
        playSample('wz_collapse', 0.9, 1.0); playSample('se_big_explode', 0.7, 1.0); addShake(20, 20); hitStopFrames = Math.max(hitStopFrames, 5);
        wzCraters.push({ x: G.tx, y: G.ty, r: WZ.MET_R * u * 0.7, t: 0, T: 360, sd: tick, k: 'lava' }); _wzChunkBurst(G.tx, G.ty, 10, 6 * u); }
      if (t >= WZ.MET_END) _wzBigEnd(f, B); break; }
    case 'water+water': {   // 🌊 sóng thần: bức sóng chạy ngang từ phía Wizard sang mép kia, cuốn địch theo
      if (t === 1) { G.dir = (G.tx >= f.x) ? 1 : -1; G.hit = new Set(); }
      if (t === WZ.WAVE_GO) G.wx0 = f.x;
      if (t >= WZ.WAVE_GO && t <= WZ.WAVE_GO + WZ.WAVE_T) { const k = (t - WZ.WAVE_GO) / WZ.WAVE_T, x0 = G.wx0, xe = G.dir > 0 ? W + 20 * u : -20 * u;
        G.front = x0 + (xe - x0) * _wzEase(k);
        for (const o of _wzFoes(f)) { const ahead = (o.x - G.front) * G.dir;
          if (ahead < (o.size || 20) * 0.6 && ahead > -40 * u * 3) { if (!G.hit.has(o)) { G.hit.add(o); _wzHit(f, o, WZ.WAVE_DMG); playSample('wz_wave', 0.5, 0.6); }
            const nx = G.front + G.dir * (o.size || 20) * 0.7; if ((nx - o.x) * G.dir > 0) { o.x = Math.max(o.size || 20, Math.min(W - (o.size || 20), nx)); o.vx = G.dir * 4 * u; } } } }
      if (t === WZ.WAVE_GO + WZ.WAVE_T) addShake(10, 10);
      if (t >= WZ.WAVE_END) _wzBigEnd(f, B); break; }
    case 'earth+water': {   // 🟤 bùn phủ cả sàn
      if (t === WZ.MUD_GO) { wzMud = { f, x: f.x, y: f.y, t: 0, T: WZ.MUD_T }; addShake(6, 6); }
      if (t >= WZ.MUD_END) _wzBigEnd(f, B); break; }
    case 'boulders': {   // 3 khối đá liên tiếp (Đất+Đất lần 2)
      if (t === 1) G.shards = _wzShards(f);
      if (live && (t === 40 || t === 56 || t === 72)) { const R = _wzRockAt(f), a = Math.atan2(G.e.y - R.y, G.e.x - R.x), s = WZ.EARTH_SPD * u;
        wzShots.push({ k: 'rock', f, x: R.x, y: R.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, e: G.e, t: 0, r: R.r * 0.8, rot: 0, trail: [], dmg: WZ.BOULDERS_DMG }); playSample('se_whoosh_fast', 0.55, 0.4); }
      if (t >= 90) _wzBigEnd(f, B); break; }
    case 'earth+earth': {   // 🧙‍♂️ YOU SHALL NOT PASS (anh 09/12): hô → "PASS!" CHƯỞNG mạnh xuống sàn → sóng xung kích lao về phía địch (gây dame) → vết nứt lớn lan theo đúng đường sóng
      if (t === WZ.YS_SLAM) { if (live) { const ddx = G.e.x - f.x, ddy = G.e.y - f.y, LL = Math.hypot(ddx, ddy) || 1; G.dx = ddx / LL; G.dy = ddy / LL; f._lastFacingLeft = G.e.x < f.x;   // ngắm lại ĐÚNG lúc chưởng (địch đã đi trong lúc hô)
          G.x0 = f.x + G.dx * f.size * 1.15; G.y0 = f.y + f.size * 0.6 + G.dy * f.size * 0.6; }
        const [x1, y1] = _wzRayEdge(G.x0, G.y0, G.dx, G.dy), L = Math.hypot(x1 - G.x0, y1 - G.y0);
        const C = { x0: G.x0, y0: G.y0, x1, y1, L, dx: G.dx, dy: G.dy, sz: WZ.YS_SZ * u, hw: WZ.YS_SZ * u * 0.36, t: 0, f, sd: tick, hit: new Set() }; wzChasms.push(C);
        playSample('wz_collapse', 1.0, 1.4); playSample('se_quake', 0.7, 1.2); addShake(20, 21); hitStopFrames = Math.max(hitStopFrames, 6);
        wzFx.push({ k: 'dust', x: G.x0, y: G.y0, t: 0, T: 30 }); _wzChunkBurst(G.x0, G.y0, 8, 5 * u); }
      if (t >= WZ.YS_END) _wzBigEnd(f, B); break; }
  } }
function _wzArea(f, x, y, R, dmg, kb) { const out = [];
  for (const o of _wzFoes(f)) { const d = Math.hypot(o.x - x, o.y - y); if (d > R + (o.size || 20) * 0.6) continue; _wzHit(f, o, dmg); out.push(o);
    if (kb) { const a = Math.atan2(o.y - y, o.x - x) || 0; o.vx = Math.cos(a) * kb * _wzU() * 0.6; o.vy = Math.sin(a) * kb * _wzU() * 0.6; } }
  return out; }
function _wzRayEdge(x, y, dx, dy) { let tt = 1e9;
  if (dx > 1e-6) tt = Math.min(tt, (W - x) / dx); if (dx < -1e-6) tt = Math.min(tt, -x / dx);
  if (dy > 1e-6) tt = Math.min(tt, (H - y) / dy); if (dy < -1e-6) tt = Math.min(tt, -y / dy);
  return [x + dx * tt, y + dy * tt]; }
function _wzChunkBurst(x, y, n, v) { for (let i = 0; i < n; i++) { const a = _wzH(i, tick) * Math.PI * 2, s = v * (0.5 + _wzH(tick, i));
  wzFx.push({ k: 'chunk', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6, z: 0, vz: s * 1.4, i: (tick + i) % 10, rot: 0, vr: (_wzH(i, 3) - 0.5) * 0.4, t: 0, T: 50, sz: (14 + _wzH(i, 9) * 16) * _wzU() }); } }

// ───────── TICK THẾ GIỚI (sau _bbWorldTick) ─────────
function _wzWorldTick() { const u = _wzU();
  for (let i = wzShots.length - 1; i >= 0; i--) { const S = wzShots[i]; S.t++;
    if (S.e && _wzFoeOk(S.e, S.f) && S.t < 60) { const a = Math.atan2(S.e.y - S.y, S.e.x - S.x), s = Math.hypot(S.vx, S.vy), b = Math.atan2(S.vy, S.vx);
      let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; const tr = S.k === 'fire' ? 0.07 : 0.035, nb = b + Math.max(-tr, Math.min(tr, d)); S.vx = Math.cos(nb) * s; S.vy = Math.sin(nb) * s; }
    S.x += S.vx; S.y += S.vy; S.trail.push([S.x, S.y]); if (S.trail.length > 14) S.trail.shift(); if (S.k === 'rock') S.rot += 0.18 * Math.sign(S.vx || 1);
    let hit = null; for (const o of _wzFoes(S.f)) if (Math.hypot(o.x - S.x, o.y - S.y) < (o.size || 20) * 0.8 + (S.k === 'rock' ? S.r * 0.6 : 10 * u)) { hit = o; break; }
    const out = S.x < -40 * u || S.x > W + 40 * u || S.y < -40 * u || S.y > H + 40 * u || S.t > 240;
    if (hit) { if (S.k === 'fire') { _wzHit(S.f, hit, WZ.FIRE_DMG); playSample('hit_mid', 0.7, 0.35); wzFx.push({ k: 'pop', x: S.x, y: S.y, t: 0, T: 22 }); addShake(5, 8); }
      else { _wzHit(S.f, hit, S.dmg); const a = Math.atan2(S.vy, S.vx); hit.vx = Math.cos(a) * WZ.EARTH_KB * u * 0.6; hit.vy = Math.sin(a) * WZ.EARTH_KB * u * 0.6; if (fighters.includes(hit)) hit.stun = Math.max(hit.stun || 0, 6);
        playSample('wz_rock', 0.9, 0.5); addShake(9, 9); hitStopFrames = Math.max(hitStopFrames, 3); _wzChunkBurst(S.x, S.y, 7, 4 * u); wzFx.push({ k: 'dust', x: S.x, y: S.y, t: 0, T: 26 }); }
      wzShots.splice(i, 1); continue; }
    if (out) wzShots.splice(i, 1); }
  for (let i = wzFx.length - 1; i >= 0; i--) { const q = wzFx[i]; q.t++;
    if (q.k === 'chunk') { q.x += q.vx; q.y += q.vy; q.z += q.vz; q.vz -= 0.55 * u; q.rot += q.vr; if (q.z < 0) { q.z = 0; q.vz *= -0.35; q.vx *= 0.6; q.vy *= 0.6; } }
    if (q.t >= q.T) wzFx.splice(i, 1); }
  for (const o of fighters) if (o._wzScald) { const S = o._wzScald; S.t--;
    if (S.t % WZ.SCALD_EVERY === 0 && !o.dead) { o.takeDamage(WZ.SCALD_DMG, S.f, false, false, '', null, true); playSample('wz_sizzle', 0.35, 0.35); }
    if (S.t <= 0 || o.dead) o._wzScald = null; }
  if (wzMud) { const M = wzMud; M.t++;
    if (M.t > WZ.MUD_GROW) for (const o of fighters) if (o.team !== M.f.team && !o.dead) o._slowTimer = Math.max(o._slowTimer || 0, 2);   // chậm 25% đi + ra chiêu (cơ chế chậm chung của game)
    if (M.t >= M.T) wzMud = null; }
  for (let i = wzCraters.length - 1; i >= 0; i--) { const c = wzCraters[i]; c.t++; if (c.t >= c.T) wzCraters.splice(i, 1); }
  for (const C of wzChasms) { C.t++; _wzWaveStep(C); _wzChasmBlock(C); } }

// 🌊➡️🕳️ YSNP: SÓNG XUNG KÍCH chạy từ chỗ chưởng ra mép (YS_WAVE tick) — ai bị mặt sóng quét ăn dame + bật lùi theo hướng sóng;
//   VẾT NỨT bám sau sóng (trễ YS_LAG), mỗi đoạn sụt dần rộng ra (YS_OPEN) → vực không đáy, không đi qua được nữa (TƯỜNG)
function _wzWaveS(C) { return C.L * _wzEase(C.t / WZ.YS_WAVE); }
function _wzChasmLen(C) { return C.L * _wzEase((C.t - WZ.YS_LAG) / WZ.YS_WAVE); }
function _wzWaveStep(C) { if (C.t > WZ.YS_WAVE + 2) return; const u = _wzU(), s = _wzWaveS(C), dx = C.dx, dy = C.dy;
  for (const o of _wzFoes(C.f)) { if (C.hit.has(o)) continue; const px = o.x - C.x0, py = o.y - C.y0, al = px * dx + py * dy, pp = Math.abs(px * -dy + py * dx), r = (o.size || 20) * 0.6;
    if (al > s + r || al < -r || pp > WZ.YS_WHW * u + r) continue;
    C.hit.add(o); _wzHit(C.f, o, WZ.YS_DMG); o.vx = dx * 9 * u * 0.6; o.vy = dy * 9 * u * 0.6; hitStopFrames = Math.max(hitStopFrames, 4); playSample('wz_rock', 0.8, 0.5); _wzChunkBurst(o.x, o.y + (o.size || 20) * 0.8, 5, 4 * u); }
  if (C.t % 2 === 0) { const span = Math.min(1.1, Math.max(0.3, WZ.YS_WHW * u * 1.1 / Math.max(1, s)));   // đá vụn + bụi bật lên ở mặt sóng
    for (let i = 0; i < 2; i++) { const an = Math.atan2(dy, dx) + (_wzH(C.t, i + C.sd) - 0.5) * span * 2, x = C.x0 + Math.cos(an) * s, y = C.y0 + Math.sin(an) * s * 0.8, v = (2 + 3 * _wzH(i, C.t)) * u;
      wzFx.push({ k: 'chunk', x, y, vx: dx * v, vy: dy * v * 0.6, z: 0, vz: (4 + 3 * _wzH(C.t, i * 7)) * u, i: (C.t + i) % 10, rot: 0, vr: (_wzH(i, C.t) - 0.5) * 0.5, t: 0, T: 40, sz: (8 + 10 * _wzH(i * 3, C.t)) * u }); }
    if (C.t % 4 === 0) wzFx.push({ k: 'dust', x: C.x0 + dx * s, y: C.y0 + dy * s, t: 0, T: 24 }); } }
function _wzChasmBlock(C) { const dx = C.dx, dy = C.dy, open = _wzChasmLen(C), u = _wzU(); if (open <= 0) return;
  for (const o of fighters) { if (o.dead) continue; const px = o.x - C.x0, py = o.y - C.y0, along = px * dx + py * dy, perp = px * -dy + py * dx, rad = C.hw + (o.size || 20) * 0.55;
    if (along < -rad * 0.3 || along > open + rad * 0.3 || Math.abs(perp) >= rad) { o._wzSide = Math.sign(perp) || o._wzSide || 1; continue; }
    const side = o._wzSide || Math.sign(perp) || 1;
    o.x = C.x0 + dx * along + -dy * side * rad; o.y = C.y0 + dy * along + dx * side * rad;
    const vp = o.vx * -dy + o.vy * dx; if (vp * side < 0) { o.vx -= -dy * vp * 1.6; o.vy -= dx * vp * 1.6; }
    o.x = Math.max(o.size, Math.min(W - o.size, o.x)); o.y = Math.max(o.size, Math.min(H - o.size, o.y)); } }

// ───────── VẼ ─────────
// vòng phép 1 nguyên tố (3 lớp xoay ngược chiều), nằm trên sàn (elip) hoặc đứng (flat=false)
function _wzCircle(x, y, r, el, k, rot, flat, alpha) { const L = ['o', 'm', 'i'].map(l => WZ_IMG['c_' + el + '_' + l]); if (!L.every(_wzOk) || k <= 0) return;
  const ry = flat === false ? 1 : 0.42, a = (alpha == null ? 1 : alpha) * Math.min(1, k * 1.6);
  ctx.save(); ctx.translate(x, y); ctx.scale(1, ry); ctx.globalCompositeOperation = 'lighter';
  const rr = r * (0.35 + 0.65 * _wzEase(k));
  [[L[0], rot * 0.5, 1], [L[1], -rot * 0.8, 1], [L[2], rot * 1.5, 1]].forEach(([im, ro, s], j) => { ctx.save(); ctx.rotate(ro); ctx.globalAlpha = a * (j === 2 ? Math.min(1, k * 2.2 - 0.6) : 1); if (ctx.globalAlpha > 0) ctx.drawImage(im, -rr * s, -rr * s, rr * 2 * s, rr * 2 * s); ctx.restore(); });
  ctx.restore(); }
function _wzOrb(x, y, r, c, a, core) { const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2);
  g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(core || 0.22, _wzRgb(c, a)); g.addColorStop(0.55, _wzRgb(c, a * 0.35)); g.addColorStop(1, _wzRgb(c, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, Math.PI * 2); ctx.fill(); }

// mặt sàn (trong lớp sàn, trước meme): bùn · vực · hố cháy · vòng phép nhỏ / lớn dưới chân
function _wzDrawFloor() { const u = _wzU();
  if (wzMud) _wzMudDraw(wzMud);
  for (const c of wzCraters) _wzCraterDraw(c);
  if (wzChasms.length) { ctx.save(); ctx.beginPath(); const fr = (typeof FLOOR_R !== 'undefined' ? FLOOR_R : 0) * u; if (ctx.roundRect) ctx.roundRect(0, 0, W, H, fr); else ctx.rect(0, 0, W, H); ctx.clip();
    for (const C of wzChasms) { _wzChasmDraw(C); _wzShockDraw(C); } ctx.restore(); }
  for (const f of fighters) { if (f.type !== 'wizardcat' || f.dead || !f._wz) continue; const B = f._wz, rot = tick * 0.035;
    if (B.cast) { const C = B.cast, k = C.t / C.T; _wzCircle(f.x, f.y + f.size * 0.95, f.size * (C.el === 'water' ? 1.9 : 1.6), C.el, Math.min(1, k * 2.5), rot, true, 1 - Math.max(0, (k - 0.85) / 0.15) * 0.6); }
    if (B.fuse) { const k = B.fuse.t / WZ.FUSE_T; _wzCircle(f.x, f.y + f.size * 0.95, f.size * 2.1, B.fuse.a, k, rot, true, 0.8); _wzCircle(f.x, f.y + f.size * 0.95, f.size * 1.6, B.fuse.b, k, -rot * 1.3, true, 0.8); }
    if (B.big) _wzBigFloor(f, B.big, rot); } }
function _wzBigFloor(f, G, rot) { const u = _wzU(), c = G.combo, [a, b] = c === 'boulders' ? ['earth', 'earth'] : c.split('+');
  const tgt = (r, kk, al) => { _wzCircle(G.tx, G.ty + 14 * u, r, a, kk, rot, true, al); if (b !== a) _wzCircle(G.tx, G.ty + 14 * u, r * 0.72, b, kk, -rot * 1.2, true, al); };
  if (c === 'fire+fire') tgt(WZ.EXP_R * u * 1.05, G.t / 50, G.t > WZ.EXP_HIT ? Math.max(0, 1 - (G.t - WZ.EXP_HIT) / 20) : 1);
  if (c === 'fire+water') tgt(70 * u, G.t / 25, G.t > WZ.STM_HIT ? Math.max(0, 1 - (G.t - WZ.STM_HIT) / 20) : 1);
  if (c === 'earth+fire') tgt(WZ.MET_R * u, G.t / 30, G.t > WZ.MET_HIT ? Math.max(0, 1 - (G.t - WZ.MET_HIT) / 20) : 1);
  if (c === 'water+water' || c === 'earth+water' || c === 'boulders') { const al = 1 - Math.max(0, (G.t - 40) / 30); if (al > 0) { _wzCircle(f.x, f.y + f.size * 0.95, f.size * 2.6, a, G.t / 25, rot, true, al); if (b !== a) _wzCircle(f.x, f.y + f.size * 0.95, f.size * 1.9, b, G.t / 25, -rot * 1.3, true, al); } }
  if (c === 'earth+earth') { const k = G.t / 40, al = G.t > WZ.YS_SLAM ? Math.max(0, 1 - (G.t - WZ.YS_SLAM) / 30) : 1;
    _wzCircle(f.x, f.y + f.size * 0.95, f.size * 2.8, 'earth', k, rot * 0.6, true, al); } }

function _wzMudDraw(M) { const u = _wzU(), grow = _wzEase(M.t / WZ.MUD_GROW), fade = Math.min(1, (M.T - M.t) / 40), R = Math.hypot(W, H) * grow;
  ctx.save(); ctx.beginPath(); ctx.arc(M.x, M.y, R, 0, Math.PI * 2); ctx.clip();
  ctx.globalAlpha = 0.86 * fade; ctx.fillStyle = '#5b4231'; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.5 * fade;   // vân bùn: vệt sẫm + vệt bóng ướt (băm cố định, trôi chậm)
  for (let i = 0; i < 26; i++) { const x = _wzH(i, 1) * W, y = _wzH(i, 2) * H, rx = (30 + _wzH(i, 3) * 60) * u, ry = rx * 0.38;
    ctx.fillStyle = i % 3 ? 'rgba(40,26,16,0.55)' : 'rgba(150,115,85,0.35)'; ctx.beginPath(); ctx.ellipse(x + Math.sin(tick * 0.01 + i) * 4 * u, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = fade;   // bọt bùn nổi lên rồi vỡ
  for (let i = 0; i < 18; i++) { const per = 70 + (i * 13) % 50, ph = ((tick + i * 37) % per) / per, x = _wzH(i, 11 + Math.floor((tick + i * 37) / per)) * W, y = _wzH(i, 12 + Math.floor((tick + i * 37) / per)) * H, r = (3 + 6 * ph) * u;
    if (ph < 0.85) { ctx.strokeStyle = `rgba(170,135,100,${0.7 * (1 - ph)})`; ctx.lineWidth = 1.4 * u; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = 'rgba(230,210,180,0.35)'; ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.25, r * 0.25, r * 0.15, 0, 0, Math.PI * 2); ctx.fill(); } }
  if (M.t < WZ.MUD_GROW + 6) { ctx.globalAlpha = 0.7 * fade; ctx.strokeStyle = '#3e2a1c'; ctx.lineWidth = 6 * u; ctx.beginPath(); ctx.arc(M.x, M.y, R - 3 * u, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore(); }
function _wzCraterDraw(c) { const u = _wzU(), a = Math.min(1, (c.T - c.t) / 60), r = c.r;
  ctx.save(); ctx.translate(c.x, c.y); ctx.scale(1, 0.5);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(20,10,8,${0.85 * a})`); g.addColorStop(0.7, `rgba(45,25,15,${0.6 * a})`); g.addColorStop(1, 'rgba(45,25,15,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  if (c.k === 'lava' || c.k === 'scorch') { ctx.globalCompositeOperation = 'lighter'; const hot = Math.max(0, 1 - c.t / (c.k === 'lava' ? 220 : 120)) * a;
    for (let i = 0; i < 9; i++) { const an = _wzH(i, c.sd) * Math.PI * 2, L = r * (0.55 + _wzH(c.sd, i) * 0.5); ctx.strokeStyle = `rgba(255,${120 + 60 * hot | 0},40,${0.85 * hot})`; ctx.lineWidth = (3 - i * 0.15) * u * 2; ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(an) * L * 0.5 + (_wzH(i, 5) - 0.5) * 8 * u, Math.sin(an) * L * 0.5); ctx.lineTo(Math.cos(an) * L, Math.sin(an) * L); ctx.stroke(); }
    const g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.45); g2.addColorStop(0, `rgba(255,170,60,${0.8 * hot})`); g2.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore(); }
// 🕳️ VẾT NỨT kiểu vết xẻ Excalibur của Maxwell (anh 09/12: "vết chém của maxwell excalibur ấy, nhưng cho to ra") — mép răng cưa thon 2 đầu, lộ thành vực phía xa,
//   nứt nhánh toả 2 bên; chất ĐÁ ĐẤT + đáy ĐEN không thấy đáy (không dung nham). Vẽ đường dài quá mép sàn để đuôi thon nằm ngoài sàn (bị cắt) → vực rộng tới tận mép.
function _wzCrackGeo(C) { if (C.g) return C.g; const sz = C.sz, Lx = C.L / 0.8, dx = C.dx, dy = C.dy, nx = -dy, ny = dx, sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const n = Math.max(16, Math.round(Lx / (sz * 0.12))), P = [];
  for (let i = 0; i <= n; i++) { const q = i / n, j = (i === 0 || i === n) ? 0 : (_wzH(C.sd, i * 1.7) * 2 - 1) * sz * 0.06, x = C.x0 + dx * Lx * q + nx * j, y = C.y0 + dy * Lx * q + ny * j;
    const w = sz * 0.42 * (0.22 + 0.78 * sm(q / 0.16)) * (1 - 0.85 * sm((q - 0.82) / 0.18)), ja = w * (0.62 + 0.5 * _wzH(C.sd, i * 3.1)) * (i % 2 ? 1.12 : 0.9), jb = w * (0.62 + 0.5 * _wzH(C.sd, i * 5.3)) * (i % 2 ? 0.9 : 1.12);
    P.push({ x, y, d: Lx * q, ja, jb, o: -1 }); }
  const br = [];
  for (let i = 2; i < n - 1; i += 2) for (const sd of [1, -1]) { if (_wzH(C.sd + sd, i * 7.7) < 0.3) continue; const ln = sz * (0.3 + 0.6 * _wzH(C.sd + sd, i * 2.9)), tw = (_wzH(C.sd + sd, i * 4.1) * 2 - 1) * 0.6;
    br.push({ i, sd, ln, tw }); }
  return C.g = { P, br, n, nx, ny, sz }; }
function _wzChasmDraw(C) { const u = _wzU(), open = _wzChasmLen(C); if (open < 2) return;
  const g = _wzCrackGeo(C), sz = g.sz, nx = g.nx, ny = g.ny, dx = C.dx, dy = C.dy, edge = open >= C.L - 1;
  for (const p of g.P) if (p.o < 0 && (p.d <= open || edge)) p.o = C.t;   // điểm nào sóng đi qua thì bắt đầu SỤT
  const V = g.P.filter(p => p.o >= 0); if (V.length < 2) return;
  const wf = p => { const k = Math.min(1, (C.t - p.o) / 16); return 0.08 + 0.92 * k * k * (3 - 2 * k); };   // mới nứt = khe mảnh → sụt rộng dần
  const A = V.map(p => [p.x + nx * p.ja * wf(p), p.y + ny * p.ja * wf(p)]), Bq = V.map(p => [p.x - nx * p.jb * wf(p), p.y - ny * p.jb * wf(p)]), Cc = V.map(p => [p.x, p.y]);
  const farA = ny < 0, U = farA ? A : Bq, UW = V.map(p => (farA ? p.ja : p.jb) * wf(p)), LO = farA ? Bq : A;
  const poly = () => { ctx.beginPath(); A.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); for (let i = Bq.length - 1; i >= 0; i--) ctx.lineTo(Bq[i][0], Bq[i][1]); ctx.closePath(); };
  const pl = (Q, lw, col) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); Q.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
  const hot = Math.max(0, 1 - C.t / 50);   // ánh phép vàng đất lúc mới nứt, tắt nhanh (rộng + lâu thì bệt trắng sữa trên sàn tím)
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (hot > 0) { ctx.globalCompositeOperation = 'lighter'; pl(Cc, sz * 0.55, `rgba(255,150,40,${0.2 * hot * hot})`); ctx.globalCompositeOperation = 'source-over'; }
  ctx.strokeStyle = 'rgba(18,10,6,0.25)'; ctx.lineWidth = sz * 0.14; poly(); ctx.stroke();   // bóng tối ôm mép
  ctx.fillStyle = '#040205'; poly(); ctx.fill();   // lòng vực
  ctx.save(); poly(); ctx.clip();
  const wall = (f, col) => { ctx.fillStyle = col; ctx.beginPath(); U.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); for (let i = U.length - 1; i >= 0; i--) ctx.lineTo(U[i][0], U[i][1] + UW[i] * f); ctx.closePath(); ctx.fill(); };
  wall(1.35, '#21170f'); wall(0.7, '#3d2d1f'); wall(0.32, '#5e4733'); wall(0.1, '#86694c');   // THÀNH VỰC phía xa: đá đất tối dần xuống sâu
  ctx.strokeStyle = 'rgba(8,4,2,0.55)'; ctx.lineWidth = 1.6 * u; for (let i = 1; i < U.length - 1; i++) { const [x, y] = U[i], w = UW[i]; ctx.beginPath(); ctx.moveTo(x, y + w * 0.08); ctx.lineTo(x + w * 0.12 * (i % 2 ? 1 : -1), y + w * 1.0); ctx.stroke(); }   // vân đá dọc thành
  if (hot > 0) { ctx.globalCompositeOperation = 'lighter'; const D = Cc.map(([x, y], i) => [x, y + UW[i] * 0.55]); pl(D, sz * 0.18, `rgba(255,190,90,${0.35 * hot})`); ctx.globalCompositeOperation = 'source-over'; }   // tia phép le lói tận sâu
  for (let i = 0; i < 18; i++) { const per = 50, ph = ((tick * 0.8 + i * 23) % per) / per, s = _wzH(i, C.sd + Math.floor((tick * 0.8 + i * 23) / per)) * Math.min(open, C.L), x = C.x0 + dx * s, y = C.y0 + dy * s + ph * sz * 0.4;   // sỏi rơi mất hút
    ctx.fillStyle = `rgba(140,110,85,${(1 - ph) * 0.85})`; const r = (1.6 + 1.4 * _wzH(i, 5)) * u; ctx.fillRect(x - r / 2, y - r / 2, r, r); }
  ctx.restore();
  pl(LO, 2 * u, 'rgba(255,240,215,0.28)');   // mép gần bắt sáng
  pl(U, 2.6 * u, 'rgba(14,8,4,0.75)');      // mép xa sậm
  ctx.strokeStyle = 'rgba(22,14,8,0.8)'; for (const b of g.br) { const p = g.P[b.i]; if (p.o < 0 || wf(p) < 0.55) continue; const k = Math.min(1, (wf(p) - 0.55) / 0.45), w = (b.sd > 0 ? p.ja : p.jb) * wf(p);   // nứt nhánh toả 2 bên
    const ox = nx * b.sd, oy = ny * b.sd, ex = p.x + ox * w, ey = p.y + oy * w, ln = b.ln * k, mx = ex + (ox + dx * b.tw) * ln * 0.5, my = ey + (oy + dy * b.tw) * ln * 0.5, tx = ex + (ox - dx * b.tw * 0.4) * ln, ty = ey + (oy - dy * b.tw * 0.4) * ln;
    ctx.lineWidth = 3.2 * u; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(mx, my); ctx.stroke(); ctx.lineWidth = 1.6 * u; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(tx, ty); ctx.stroke(); }
  ctx.restore(); }
// 🔊 SÓNG XUNG KÍCH: cung sóng chạy từ chỗ chưởng về phía địch — vệt sàn tối gợn sau lưng + mép sáng vàng đất + 2 cung dư âm
function _wzShockDraw(C) { if (C.t > WZ.YS_WAVE + 10) return; const u = _wzU(), s = _wzWaveS(C), a0 = Math.atan2(C.dy, C.dx), al = Math.min(1, C.t / 3) * (1 - Math.max(0, (C.t - WZ.YS_WAVE) / 10));
  if (s < 4 * u || al <= 0) return;
  const arc = (r, span) => { ctx.beginPath(); for (let i = 0; i <= 20; i++) { const an = a0 + (i / 10 - 1) * span, x = C.x0 + Math.cos(an) * r, y = C.y0 + Math.sin(an) * r * 0.8; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } };
  const spanOf = r => Math.min(1.1, Math.max(0.28, WZ.YS_WHW * u * 1.15 / Math.max(1, r)));
  ctx.save(); ctx.lineCap = 'round';
  arc(s - 10 * u, spanOf(s)); ctx.strokeStyle = `rgba(30,18,10,${0.35 * al})`; ctx.lineWidth = 16 * u; ctx.stroke();   // sàn bị nén gợn tối sau mặt sóng
  ctx.globalCompositeOperation = 'lighter';
  for (const [back, a2] of [[44, 0.25], [22, 0.45]]) { const r = s - back * u; if (r > 6 * u) { arc(r, spanOf(r)); ctx.strokeStyle = `rgba(255,200,110,${a2 * al})`; ctx.lineWidth = 4 * u; ctx.stroke(); } }   // dư âm
  arc(s, spanOf(s)); ctx.strokeStyle = `rgba(255,170,70,${0.35 * al})`; ctx.lineWidth = 18 * u; ctx.stroke();
  ctx.strokeStyle = `rgba(255,225,150,${0.8 * al})`; ctx.lineWidth = 6 * u; ctx.stroke(); ctx.strokeStyle = `rgba(255,255,240,${al})`; ctx.lineWidth = 2 * u; ctx.stroke();
  ctx.restore(); }

// trên meme: ngọc dưới chân · hoà ngọc · cầu lửa / khối đá đang tụ / bay · nước hồi máu · thiên thạch · sóng thần · hơi bỏng · bùn ở chân địch · loé
function _wzDrawOver() { const u = _wzU();
  for (const f of fighters) { if (f.type !== 'wizardcat' || f.dead || !f._wz) continue; const B = f._wz;
    _wzOrbsDraw(f, B);
    if (B.cast) _wzCastDraw(f, B.cast);
    if (B.fuse) _wzFuseDraw(f, B.fuse);
    if (B.big) _wzBigDraw(f, B.big); }
  for (const S of wzShots) { if (S.k === 'fire') _wzFireball(S.x, S.y, 9 * u, S.trail, 1); else _wzRock(S.x, S.y, S.r, S.rot, 1, S.trail); }
  for (const o of fighters) if (o._wzScald && !o.dead) _wzScaldDraw(o);
  if (wzMud && wzMud.t > WZ.MUD_GROW) for (const o of fighters) if (o.team !== wzMud.f.team && !o.dead) _wzMudFeet(o);
  for (const q of wzFx) _wzFxDraw(q); }
function _wzOrbsDraw(f, B) { const u = _wzU(), y = _footY(f) + 4 * u, n = B.orbs.length; if (!n) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  B.orbs.forEach((o, i) => { const x = f.x + (i - (n - 1) / 2) * 16 * u, pop = _wzEase(o.t / 10), bob = Math.sin(tick * 0.12 + i * 2) * 1.5 * u; _wzOrb(x, y + bob, 4.2 * u * (0.4 + 0.6 * pop), WZ_COL[o.el], 0.95); });
  ctx.restore(); }
function _wzCastDraw(f, C) { const u = _wzU(), k = C.t / C.T, P = _wzPaw(f);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (C.el === 'fire') { const r = (3 + 7 * _wzEase(k)) * u; _wzFireball(P.x, P.y, r, null, Math.min(1, k * 3)); }
  if (C.el === 'water') { const h = f.size * 2.4, base = f.y + f.size * 0.95;   // nước dâng xoắn quanh người
    for (let j = 0; j < 3; j++) { ctx.beginPath(); for (let i = 0; i <= 24; i++) { const s = i / 24, ang = s * 7 + tick * 0.18 + j * 2.1, rr = f.size * (1.15 - s * 0.35), yy = base - h * s * Math.min(1, k * 1.6);
        const x = f.x + Math.cos(ang) * rr, y = yy + Math.sin(ang) * rr * 0.32; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = `rgba(90,200,255,${0.55 * (1 - Math.max(0, k - 0.75) * 4)})`; ctx.lineWidth = (5 - j) * u; ctx.stroke(); }
    for (let i = 0; i < 10; i++) { const s = ((tick * 0.03 + _wzH(i, 1)) % 1), x = f.x + (_wzH(i, 2) - 0.5) * f.size * 2, y = base - s * f.size * 2.6; _wzOrb(x, y, 1.6 * u, [120, 220, 255], 0.6 * (1 - s)); } }
  ctx.restore();
  if (C.el === 'earth') _wzRockForm(f, C.shards, k); }
// 🪨 ráp đá: mỗi mảnh (ô Voronoi của ảnh khối đá) bay từ sàn về đúng chỗ của nó, xoay dần về 0; ráp xong đường nối loé rune
function _wzRockForm(f, shards, k) { const cells = _wzCellsBuild(), im = WZ_IMG.rock; if (!cells || !_wzOk(im) || !shards) return;
  const R = _wzRockAt(f), u = _wzU(), T = WZ.EARTH_WIND, t = k * T;
  for (const s of shards) { const c = cells[s.i]; if (!c || !c.poly) continue; const kk = _wzEase((t - s.delay) / (T * 0.7 - s.delay)); if (kk <= 0) { continue; }
    const tx = R.x + c.c[0] * R.r, ty = R.y + c.c[1] * R.r, lift = Math.sin(kk * Math.PI) * 30 * u;
    const x = s.x0 + (tx - s.x0) * kk, y = s.y0 + (ty - s.y0) * kk - lift, rot = s.r0 * (1 - kk), sc = 0.7 + 0.3 * kk;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.translate(-c.c[0] * R.r, -c.c[1] * R.r);
    ctx.beginPath(); c.poly.forEach((p, i) => i ? ctx.lineTo(p[0] * R.r, p[1] * R.r) : ctx.moveTo(p[0] * R.r, p[1] * R.r)); ctx.closePath(); ctx.clip();
    ctx.drawImage(im, -R.r, -R.r, R.r * 2, R.r * 2); ctx.restore(); }
  if (k > 0.72) { const g = Math.sin(Math.min(1, (k - 0.72) / 0.28) * Math.PI);   // đường nối loé vàng lục
    ctx.save(); ctx.translate(R.x, R.y); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(200,255,120,${0.9 * g})`; ctx.lineWidth = 1.6 * u;
    for (const c of cells) { if (!c.poly) continue; ctx.beginPath(); c.poly.forEach((p, i) => { const q = [Math.max(-1, Math.min(1, p[0])) * R.r * 0.98, Math.max(-1, Math.min(1, p[1])) * R.r * 0.98]; i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); }
    ctx.restore(); } }
// 1 mảnh đá văng = 1 ô Voronoi của ảnh khối đá (cùng chất với đá ráp)
function _wzShardDraw(i, x, y, sz, rot, a) { const cells = _wzCellsBuild(), im = WZ_IMG.rock; if (!cells || !_wzOk(im)) return; const c = cells[i]; if (!c || !c.poly) return; const R = sz * 1.6;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.translate(-c.c[0] * R, -c.c[1] * R);
  ctx.beginPath(); c.poly.forEach((p, j) => j ? ctx.lineTo(p[0] * R, p[1] * R) : ctx.moveTo(p[0] * R, p[1] * R)); ctx.closePath(); ctx.clip(); ctx.drawImage(im, -R, -R, R * 2, R * 2); ctx.restore(); }
function _wzFireball(x, y, r, trail, a) { const u = _wzU(); ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (trail && trail.length > 1) for (let i = 0; i < trail.length; i++) { const s = i / trail.length, p = trail[i]; _wzOrb(p[0], p[1], r * (0.25 + 0.6 * s), [255, 90 + 60 * s | 0, 30], 0.35 * s * a, 0.1); }
  const fl = 1 + Math.sin(tick * 0.9) * 0.08; _wzOrb(x, y, r * fl, [255, 120, 30], a, 0.3); _wzOrb(x, y, r * 0.55, [255, 220, 140], a, 0.5);
  for (let i = 0; i < 5; i++) { const an = tick * 0.4 + i * 1.26, d = r * (0.9 + 0.3 * Math.sin(tick * 0.7 + i)); _wzOrb(x + Math.cos(an) * d, y + Math.sin(an) * d * 0.7, r * 0.22, [255, 150, 50], 0.6 * a, 0.2); }
  ctx.restore(); }
function _wzRock(x, y, r, rot, a, trail) { const im = WZ_IMG.rock, u = _wzU(); if (!_wzOk(im)) return;
  if (trail) { ctx.save(); ctx.globalAlpha = 0.25 * a; for (let i = 0; i < trail.length; i += 3) { const s = i / trail.length; ctx.fillStyle = 'rgba(150,120,90,0.6)'; ctx.beginPath(); ctx.arc(trail[i][0], trail[i][1], r * 0.5 * s, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(im, -r, -r, r * 2, r * 2); ctx.restore(); }
function _wzFuseDraw(f, F) { const u = _wzU(), k = F.t / WZ.FUSE_T, top = f.y - f.size * 2.2, foot = _footY(f) + 4 * u;
  const yy = foot + (top - foot) * _wzEase(k * 1.2), sp = (1 - k) * 18 * u, an = k * Math.PI * 4;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (k < 0.8) { _wzOrb(f.x + Math.cos(an) * sp, yy + Math.sin(an) * sp * 0.5, 5 * u, WZ_COL[F.a], 1); _wzOrb(f.x - Math.cos(an) * sp, yy - Math.sin(an) * sp * 0.5, 5 * u, WZ_COL[F.b], 1); }
  if (k > 0.6) { const kk = (k - 0.6) / 0.4; _wzOrb(f.x, yy, (5 + 6 * kk) * u, WZ_MIX[_wzCombo(F.a, F.b)], Math.min(1, kk * 2), 0.3); }
  ctx.restore(); }
function _wzBigDraw(f, G) { const u = _wzU(), t = G.t, mix = WZ_MIX[G.combo] || WZ_COL.earth;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (t < 24) { const k = t / 24, sx = f.x, sy = f.y - f.size * 2.2, ex = G.combo === 'fire+fire' || G.combo === 'earth+fire' || G.combo === 'fire+water' ? G.tx : f.x, ey = G.combo === 'fire+fire' || G.combo === 'earth+fire' ? G.ty - H * 0.3 : G.combo === 'fire+water' ? G.ty : f.y - f.size * 2.2;   // viên ngọc to bay tới chỗ phép
    _wzOrb(sx + (ex - sx) * _wzEase(k), sy + (ey - sy) * _wzEase(k), 11 * u * (1 - k * 0.5), mix, 1 - k * 0.6, 0.3); }
  ctx.restore();
  if (G.combo === 'fire+fire') { const cy = G.ty - H * 0.3, k = Math.min(1, t / 40), al = t > WZ.EXP_HIT ? Math.max(0, 1 - (t - WZ.EXP_HIT) / 15) : 1;   // 3 vòng lửa đứng xếp tầng như Megumin
    for (let i = 0; i < 3; i++) _wzCircle(G.tx, cy + i * 34 * u, (60 - i * 12) * u, 'fire', Math.min(1, k * 1.4 - i * 0.2), tick * 0.04 * (i % 2 ? -1 : 1), true, al);
    if (t >= WZ.EXP_LOCK - 26 && t < WZ.EXP_HIT) { const k2 = _wzEase((t - (WZ.EXP_LOCK - 26)) / (WZ.EXP_HIT - WZ.EXP_LOCK + 26)), x = G.tx, y = cy + 70 * u + (G.ty - cy - 70 * u) * Math.pow(k2, 2.2); _wzFireball(x, y, (16 + 10 * k2) * u, null, 1); } }
  if (G.combo === 'earth+fire') { const cy = G.ty - H * 0.42, k = Math.min(1, t / 30), al = t > WZ.MET_HIT ? Math.max(0, 1 - (t - WZ.MET_HIT) / 15) : 1;
    _wzCircle(G.tx, cy, 80 * u, 'earth', k, tick * 0.03, true, al); _wzCircle(G.tx, cy, 58 * u, 'fire', k, -tick * 0.05, true, al);
    if (t >= WZ.MET_LOCK && t < WZ.MET_HIT) { const k2 = (t - WZ.MET_LOCK) / (WZ.MET_HIT - WZ.MET_LOCK), x = G.tx + (1 - k2) * 60 * u, y = cy + (G.ty - cy) * Math.pow(k2, 1.6), r = 26 * u;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 1; i <= 8; i++) { const s = i / 8; _wzOrb(x + s * 30 * u * (1 - k2 * 0.3), y - s * 60 * u, r * (1 - s * 0.7), [255, 120 - s * 60 | 0, 30], 0.55 * (1 - s), 0.2); } _wzOrb(x, y, r * 1.3, [255, 140, 40], 0.9, 0.3); ctx.restore();
      _wzRock(x, y, r, t * 0.12, 1, null); } }
  if (G.combo === 'water+water' && G.front != null) _wzWaveDraw(G);
  if (G.combo === 'boulders' && t < 40) _wzRockForm(f, G.shards, t / 40);
  if (G.combo === 'earth+earth' && t < WZ.YS_SLAM) { const k = Math.min(1, t / 30); ctx.save(); ctx.globalCompositeOperation = 'lighter'; _wzOrb(f.x, f.y - f.size * 2.3, (6 + 3 * Math.sin(t * 0.3)) * u * k, [255, 245, 200], 0.9, 0.4); ctx.restore(); } }
function _wzWaveDraw(G) { const u = _wzU(), x = G.front, d = G.dir, w = 70 * u;
  ctx.save();
  const g = ctx.createLinearGradient(x - d * w * 2.2, 0, x, 0); g.addColorStop(0, 'rgba(20,90,170,0)'); g.addColorStop(0.6, 'rgba(30,120,210,0.65)'); g.addColorStop(1, 'rgba(120,210,255,0.9)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - d * w * 2.2, 0); const N = 30;
  for (let i = 0; i <= N; i++) { const y = H * i / N, wob = Math.sin(y * 0.03 + tick * 0.25) * 8 * u + Math.sin(y * 0.071 - tick * 0.17) * 5 * u; ctx.lineTo(x + d * wob, y); } ctx.lineTo(x - d * w * 2.2, H); ctx.closePath(); ctx.fill();
  ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(235,250,255,0.9)'; ctx.lineWidth = 5 * u; ctx.beginPath();   // bọt đầu sóng
  for (let i = 0; i <= N; i++) { const y = H * i / N, wob = Math.sin(y * 0.03 + tick * 0.25) * 8 * u + Math.sin(y * 0.071 - tick * 0.17) * 5 * u; i ? ctx.lineTo(x + d * wob, y) : ctx.moveTo(x + d * wob, y); } ctx.stroke();
  for (let i = 0; i < 26; i++) { const y = _wzH(i, 3) * H, s = ((tick * 0.08 + _wzH(i, 4)) % 1); _wzOrb(x + d * (6 + s * 30) * u, y - s * 20 * u, (1.5 + 2 * (1 - s)) * u, [200, 240, 255], 0.7 * (1 - s), 0.4); }
  ctx.restore(); }
function _wzScaldDraw(o) { const u = _wzU(), S = o._wzScald, p = 0.5 + 0.5 * Math.sin(tick * 0.35), a = Math.min(1, S.t / 30);   // ♨️ bỏng hơi: ửng hồng + hơi trắng bốc lên (KHÔNG lửa)
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.size * 1.3); g.addColorStop(0, `rgba(255,120,150,${0.28 * p * a})`); g.addColorStop(1, 'rgba(255,120,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, o.y, o.size * 1.3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.save(); for (let i = 0; i < 6; i++) { const ph = ((tick * 0.018 + _wzH(i, o.size)) % 1), x = o.x + (_wzH(i, 7) - 0.5) * o.size * 1.4 + Math.sin(ph * 6 + i) * 5 * u, y = o.y - o.size * 0.2 - ph * o.size * 2.2, r = (5 + 10 * ph) * u;
    const g2 = ctx.createRadialGradient(x, y, 0, x, y, r); g2.addColorStop(0, `rgba(255,255,255,${0.45 * (1 - ph) * a})`); g2.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore(); }
function _wzMudFeet(o) { const u = _wzU(), y = o.y + o.size * 0.95, a = Math.min(1, (wzMud.T - wzMud.t) / 40);
  ctx.save(); ctx.globalAlpha = 0.85 * a; ctx.fillStyle = '#4a3324'; ctx.beginPath(); ctx.ellipse(o.x, y, o.size * 0.95, o.size * 0.32, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(160,125,95,0.6)'; ctx.beginPath(); ctx.ellipse(o.x - o.size * 0.3, y - o.size * 0.08, o.size * 0.25, o.size * 0.07, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
function _wzFxDraw(q) { const u = _wzU(), k = q.t / q.T;
  if (q.k === 'pop') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; _wzOrb(q.x, q.y, (8 + 16 * _wzEase(k)) * u, [255, 130, 40], 1 - k, 0.25);
    for (let i = 0; i < 8; i++) { const an = i * 0.785 + _wzH(i, q.x), d = (6 + 30 * _wzEase(k)) * u; _wzOrb(q.x + Math.cos(an) * d, q.y + Math.sin(an) * d * 0.8 - k * 10 * u, 2.2 * u, [255, 180, 80], 1 - k, 0.3); } ctx.restore(); }
  if (q.k === 'dust') { ctx.save(); for (let i = 0; i < 7; i++) { const an = i * 0.9 + _wzH(i, q.y), d = (6 + 34 * _wzEase(k)) * u, r = (8 + 10 * k) * u; ctx.fillStyle = `rgba(150,125,100,${0.45 * (1 - k)})`; ctx.beginPath(); ctx.arc(q.x + Math.cos(an) * d, q.y + Math.sin(an) * d * 0.6, r, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
  if (q.k === 'jet') { const up = _wzEase(q.t / 9), fade = q.t < 14 ? 1 : Math.max(0, 1 - (q.t - 14) / (q.T - 14)), Hh = 200 * u * up;   // luồng hơi trắng phụt thẳng lên: lõi đặc dưới chân, nở + loang dần lên đỉnh, đỉnh cuộn tản
    ctx.save(); for (let i = 0; i < 16; i++) { const s = i / 15, rise = (q.t * 0.04 + s) % 1, yy = q.y - Hh * s - rise * 8 * u, w = (10 + 26 * s + 10 * q.t / q.T) * u, x = q.x + Math.sin(s * 6 + q.t * 0.25 + i) * 4 * u * (0.3 + s);
      const a = 0.62 * fade * (1 - s * 0.55), g = ctx.createRadialGradient(x, yy, 0, x, yy, w); g.addColorStop(0, `rgba(255,252,250,${a})`); g.addColorStop(0.55, `rgba(250,238,240,${a * 0.55})`); g.addColorStop(1, 'rgba(245,230,235,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, yy, w, w * 0.8, 0, 0, Math.PI * 2); ctx.fill(); }
    const rr = (22 + 30 * up) * u; ctx.globalAlpha = 0.7 * fade; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3 * u * (1 - q.t / q.T); ctx.beginPath(); ctx.ellipse(q.x, q.y, rr, rr * 0.36, 0, 0, Math.PI * 2); ctx.stroke();   // vòng nước bắn quanh chân cột
    ctx.restore(); }
  if (q.k === 'steam' && q.t > 0) { const ph = q.t / q.T, x = q.x + Math.sin(ph * 5 + q.sd) * 10 * u, y = q.y - ph * 160 * u, r = (12 + 30 * ph) * u; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,250,252,${0.55 * (1 - ph)})`); g.addColorStop(1, 'rgba(255,240,245,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  if (q.k === 'chunk') _wzShardDraw(q.i % WZ_SHARD_N, q.x, q.y - q.z, q.sz, q.rot, Math.min(1, (q.T - q.t) / 12));
  if (q.k === 'flash') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = _wzRgb(q.c, (q.a || 0.55) * (1 - k) * (1 - k)); ctx.fillRect(-W, -H, W * 3, H * 3); ctx.restore(); } }

// khung ảnh: niệm phép / hoà ngọc / phép to → khung giơ gậy
function _wzFrame(f) { return _wzBusy(f) && _wzOk(WZ_IMG.cast) ? WZ_IMG.cast : WZ_IMG.idle; }
// 🤸 động tác thân: lúc niệm hơi ngả ra sau rồi dồn tới khi phép bay ra (chân giữ trên sàn)
function _wzPose(f) { const B = f._wz; if (!B) return null; const fc = _wzFace(f);
  if (B.cast) { const k = B.cast.t / B.cast.T; const lean = k < 0.85 ? -0.06 * _wzEase(k / 0.85) : -0.06 + 0.14 * ((k - 0.85) / 0.15); return [1, 1 + 0.02 * Math.sin(k * Math.PI), 0, 0, lean * fc]; }
  if (B.big && B.big.combo === 'earth+earth') { const t = B.big.t;   // lúc hô: ngả người lấy đà · "PASS!": CHƯỞNG — thân dồn xuống chúi tới (nhanh 4 nhịp), giữ rồi hồi dần
    if (t < WZ.YS_SLAM - 6) return [1, 1 + 0.03 * Math.min(1, t / 30), 0, 0, -0.07 * Math.min(1, t / 30) * fc];
    if (t < WZ.YS_SLAM) { const k = (t - (WZ.YS_SLAM - 6)) / 6; return [1, 1.03 + 0.03 * k, 0, -2 * k * _wzU(), (-0.07 - 0.04 * k) * fc]; }
    const d = t - WZ.YS_SLAM, k = d < 4 ? d / 4 : Math.max(0, 1 - (d - 10) / 18); return [1 + 0.07 * k, 1 - 0.12 * k, 0, 5 * k * _wzU(), (0.16 * k) * fc]; }
  return null; }
