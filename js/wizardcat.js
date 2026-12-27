// 🧙 ===== WIZARD CAT — MA THUẬT NGUYÊN TỐ (anh 09/12) — khối WZ_* / _wz* =====
// Thiết kế + quyết định của anh: docs/notes/wizardcat.md. Nạp TRƯỚC game.js (boot.js chèn game.js sau) → mọi thứ của game
// (W, H, ctx, tick, fighters, playSample…) chỉ được gọi BÊN TRONG hàm.
//  • Phép nhỏ mỗi ~2.2s, nguyên tố NGẪU NHIÊN, mỗi nguyên tố 1 VÒNG PHÉP riêng (texture vòng phép kho Effekseer, nướng sẵn 3 lớp
//    bằng tools/x/wz-circles.py, code xoay ngược chiều + mở dần + loé):
//      Lửa  = 1 quả cầu lửa TO bay vào địch.     Nước = 3 TIA BĂNG bắn hình QUẠT, trúng thì chậm 25% (anh 11/12, thay hồi máu).
//      (anh 11/12) KHÔNG lồng giọng hô cho phép — chỉ tiếng hiệu ứng; riêng YOU SHALL NOT PASS giữ giọng.
//      Đất  = TỤ 1s: các mảnh đá bật khỏi sàn bay về ráp thành 1 khối đá to → bắn thẳng, dame + đẩy lùi.
//  • Mỗi phép nhỏ = 1 viên NGỌC dưới chân. Đủ 2 viên → 2 viên xoáy lên HOÀ thành 1 viên to → phép TO theo cặp:
//      Đất+Đất = YOU SHALL NOT PASS (vực không đáy từ chỗ Wizard ra tới mép sàn, chắn đường hết trận — 1 lần / trận)
//      Lửa+Lửa = EXPLOSION (Megumin)   Nước+Nước = sóng thần cuốn về mép, sóng lướt qua phe mình HỒI 100 (anh 11/12)   Lửa+Nước = BONG BÓNG SÔI (anh 10/12: nhốt địch, nhấc lên, sôi dần rồi nổ)
//      Lửa+Đất = thiên thạch            Nước+Đất = BÙN phủ cả sàn: địch đi + ra chiêu chậm 25%
// 💪 (anh 12/12) phép nhỏ +5% (lửa 95→100 · băng 20→21 · đá 115→121), rồi +5% TOÀN BỘ phép: nhỏ 105/22/127 · Explosion 300→315 · bong bóng 210→220 · thiên thạch 270→284 · sóng thần 200→210 · YSNP 220→231 · mưa đá 95→100
const WZ = { FIRST: 60, EVERY: 108, BIG_REST: 50,
  FIRE_WIND: 40, FIRE_DMG: 105, FIRE_SPD: 8, FIRE_R: 17,
  ICE_WIND: 36, ICE_DMG: 22, ICE_SPD: 10, ICE_FAN: 0.34, ICE_SLOW: 120,
  EARTH_WIND: 60, EARTH_DMG: 127, EARTH_SPD: 8.5, EARTH_KB: 11,
  FUSE_T: 42,
  EXP_LOCK: 70, EXP_HIT: 96, EXP_END: 135, EXP_DMG: 315, EXP_R: 115,
  BUB_GO: 22, BUB_FORM: 12, BUB_LIFT: 22, BUB_HOLD: 96, BUB_DMG: 220, BUB_END: 60,
  MET_LOCK: 46, MET_HIT: 80, MET_END: 120, MET_DMG: 284, MET_R: 95,
  WAVE_GO: 30, WAVE_T: 56, WAVE_END: 100, WAVE_DMG: 210, WAVE_HEAL: 100,
  MUD_GO: 30, MUD_GROW: 40, MUD_T: 360, MUD_END: 80, MUD_VULN: 1.2,
  YS_SHIELD: 300, YS_BREAK: 9,   // 💥→🕳️ (anh 12/12 "loé lên nổ rồi mới vỡ") sàn vỡ (hình vực + viền đứt) hiện SAU nhịp chưởng 9 tick — chỉ là hình, logic vực vẫn từ nhịp chưởng
  YS_ROOT: 40,   // 🌿 (anh 12/12) dây leo quấn địch từ tick 40 của lúc hô tới nhịp chưởng: KHOÁ DI CHUYỂN (vẫn đánh được)
    // 🛡️ (anh 12/12) khiên lúc hô YSNP
  YS_SLAM: 198, YS_WAVE: 5, YS_LAG: 0,   // 💥 (anh 12/12 "nổ effect và sụp CÙNG LÚC") cả đường nứt sụp ~0.08s ngay lúc chưởng (trước: sóng chạy 22 tick, vết nứt trễ 5)
  YS_OPEN: 40, YS_END: 250, YS_DMG: 231, YS_SZ: 120, YS_WHW: 58,
  BOULDERS_DMG: 100 };
const WZ_COL = { fire: [255, 110, 40], water: [60, 180, 255], earth: [175, 220, 70] };
const WZ_MIX = { 'fire+fire': [255, 70, 20], 'water+water': [40, 150, 255], 'earth+earth': [200, 170, 70], 'fire+water': [255, 225, 235], 'earth+fire': [255, 140, 40], 'earth+water': [150, 120, 70] };
const WZ_IMG = {};
for (const [k, s] of [['idle', 'WZ_IDLE'], ['cast', 'WZ_CAST'], ['rock', 'WZ_ROCK'],
  ...['fire', 'water', 'earth'].flatMap(e => ['o', 'm', 'i'].map(l => ['c_' + e + '_' + l, 'WZ_C_' + e + '_' + l]))]) {
  const im = new Image(); im._noMask = true; im.onload = () => { im._crop = { sx: 0, sy: 0, sw: im.naturalWidth, sh: im.naturalHeight }; }; im.src = 'assets/img/wizardcat/' + s + '.webp'; WZ_IMG[k] = im; }
const WZ_CAST_MUL = 757 / 640;   // khung niệm phép cao hơn (gậy giơ cao) → vẽ to hơn để THÂN bằng khung đứng
const WZ_EFK = [];   // (anh 10/12) bỏ nổ Effekseer mẫu
// ✨ (anh 10/12 "đừng xài lại vfx, làm nó khá đi") VFX TUNG PHÉP + VA CHẠM phép to = KHỐI 3D PHÁT SÁNG dựng bằng Blender
//   (tools/blender/wz_impact.py → fx_sheet.py, 7 cột, nền đen → vẽ cộng sáng). Ô = 3 đơn vị; gốc va chạm (mặt sàn) ở 75% chiều cao ô,
//   sheet tung phép (cast_*) tâm ở 52% ô (đầu gậy). 30 khung/giây → 2 nhịp game / khung. U = số px của 1 đơn vị Blender (× u).
const WZ_SH = { exp: { n: 26 }, met: { n: 22 }, spl: { n: 16 }, ysnp: { n: 22 },
  bub_c: { n: 16 }, bub_h: { n: 16 }, bpop: { n: 18 },
  cast_fire: { n: 14 }, cast_water: { n: 14 }, cast_earth: { n: 14 }, cast_steam: { n: 14 }, cast_mud: { n: 14 }, cast_gold: { n: 14 },
  // 🔥🧊 (anh 11/12 "skill mèo wizard vừa sửa xấu quá, làm lại hết bằng blender") PHÉP NHỎ = khối 3D tô cel dựng bằng tools/blender/wz_spell.py
  //   fb_fly / fb_hold / ice_fly LẶP 14 khung. Cả 5 sheet nền TRONG SUỐT (a: vẽ THƯỜNG — lửa ghép bằng fx_sheet.py --solid: cộng sáng làm đỏ/cam pha nền tím thành hồng bệch). Neo + cỡ: đầu wz_spell.py.
  fb_fly: { n: 14, a: 1 }, fb_hold: { n: 14, a: 1 }, fb_hit: { n: 16, a: 1 }, ice_fly: { n: 14, a: 1 }, ice_hit: { n: 14, a: 1 } };
for (const k in WZ_SH) { const im = new Image(); im._noMask = true; im.src = 'assets/img/wizardcat/WZ_FX_' + k + '.webp'; WZ_SH[k].im = im; }
const WZ_CAST_PAL = { 'fire+fire': 'fire', 'earth+fire': 'earth', 'water+water': 'water', 'fire+water': 'steam', 'earth+water': 'mud', 'earth+earth': 'gold' };
let wzShots = [], wzFx = [], wzMud = null, wzChasms = [], wzCraters = [], wzBubs = [];
function _wzReset() { for (const o of (typeof fighters !== 'undefined' ? fighters : [])) { if (o) { o._wzYsImm = false; o._wzShield = 0; o._wzArmN = 0; o._wzRoot = null; } } for (const b of wzBubs) if (b.o) b.o._wzBub = null; wzShots = []; wzFx = []; wzMud = null; wzChasms = []; wzCraters = []; wzBubs = []; }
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
// ⚠️ (12/12) LOGIC (điểm bắn phép) KHÔNG được đọc khung đã vẽ (_wzVis nhún theo ảnh + đổi theo độ phân giải; sim tắt vẽ) → cùng seed ra trận khác nhau
//    → lg=true: công thức CỐ ĐỊNH theo vị trí + cỡ (đo trên khung CAST thật: chân ≈ 0.8 × cỡ phía trước, 0.05 × cỡ dưới tâm). Phần VẼ vẫn bám khung thật.
function _wzPaw(f, lg) { if (lg) return { x: f.x + _wzFace(f) * f.size * 0.8, y: f.y + f.size * 0.05 }; const V = f._wzVis; if (V) return { x: V.x + (V.fl ? -1 : 1) * Math.abs(V.w) * 0.45, y: V.y + Math.abs(V.h) * 0.03 };
  return { x: f.x + _wzFace(f) * f.size * 0.9, y: f.y - f.size * 0.35 }; }
function _wzBusy(f) { const B = f._wz; return !!(B && (B.cast || B.fuse || B.big)); }

// ───────── TICK từng con (gọi trong _updateCore) ─────────
function _wzTick(f) { const B = _wzS(f); if (f.dead) { f._wzArmN = 0; return; }
  if (f._wzArmN > 0) _wzArmTick(f);   // 🪨 giáp đất YSNP: khiên mất bao nhiêu → rụng bấy nhiêu mảnh
  if (!B.efk && typeof EFK !== 'undefined') { B.efk = true; for (const n of WZ_EFK) EFK.want(n); }
  if (B.orbs.length) for (const o of B.orbs) o.t++;
  if (typeof _hardCC === 'function' && _hardCC(f)) return;   // bị khống chế cứng: mọi thứ đứng yên
  if (B.cast) { _wzCastStep(f, B); return; }
  if (B.fuse) { _wzFuseStep(f, B); return; }
  if (B.big) { _wzBigStep(f, B); return; }
  if (B.orbs.length >= 2) { B.fuse = { t: 0, a: B.orbs[0].el, b: B.orbs[1].el }; B.orbs = []; playSample('wz_charge', 0.55); return; }
  if (B.cd > 0) { B.cd--; return; }
  const e = _wzTarget(f); if (!e) return;
  const r = Math.random(), el = r < 1 / 3 ? 'fire' : r < 2 / 3 ? 'water' : 'earth';
  _wzCastStart(f, B, el, e); }

function _wzCastStart(f, B, el, e) {
  const T = el === 'fire' ? WZ.FIRE_WIND : el === 'water' ? WZ.ICE_WIND : WZ.EARTH_WIND;
  B.cast = { el, t: 0, T, e, shards: null }; B.cd = WZ.EVERY; f.vx = 0; f.vy = 0;
  if (e) f._lastFacingLeft = e.x < f.x;
  if (el === 'fire') playSample('burn_loop', 0.7, 0.55);   // 🔥 lửa bùng trong tay (anh 11/12: bỏ giọng "I cast Fireball", chỉ tiếng hiệu ứng)
  if (el === 'water') playSample('wz_heal', 0.55, 0.7);   // 🧊 nước xoáy tụ lại thành băng
  if (el === 'earth') { playSample('wz_charge', 0.7); B.cast.shards = _wzShards(f); }
}
function _wzCastStep(f, B) { const C = B.cast; C.t++; f.vx = 0; f.vy = 0;
  if (C.e && !_wzFoeOk(C.e, f)) C.e = _wzTarget(f);
  if (C.e) f._lastFacingLeft = C.e.x < f.x;
  const P = _wzPaw(f, true);
  if (C.t < C.T) return;
  if (C.el === 'fire' && C.e) { const a = Math.atan2(C.e.y - P.y, C.e.x - P.x), s = WZ.FIRE_SPD * _wzU();
    wzShots.push({ k: 'fire', f, x: P.x, y: P.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, e: C.e, t: 0, trail: [], r: WZ.FIRE_R * _wzU() }); playSample('se_whoosh_fast', 0.55, 0.4); }
  if (C.el === 'water' && C.e) { const a0 = Math.atan2(C.e.y - P.y, C.e.x - P.x), s = WZ.ICE_SPD * _wzU();   // 🧊 3 tia băng hình QUẠT (giữa ngắm thẳng địch)
    for (const da of [-WZ.ICE_FAN, 0, WZ.ICE_FAN]) { const a = a0 + da; wzShots.push({ k: 'ice', f, x: P.x, y: P.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, e: null, t: 0, trail: [], ph: da < 0 ? 5 : da > 0 ? 10 : 0 }); }
    playSample('se_whoosh_fast', 0.6, 0.4); playSample('wz_ice', 0.55, 0.35); }
  if (C.el === 'earth' && C.e) { const R = _wzRockAt(f, true), a = Math.atan2(C.e.y - R.y, C.e.x - R.x), s = WZ.EARTH_SPD * _wzU();
    wzShots.push({ k: 'rock', f, x: R.x, y: R.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, e: C.e, t: 0, r: R.r, rot: 0, trail: [], dmg: WZ.EARTH_DMG }); playSample('se_whoosh_fast', 0.6, 0.45);
    f.vx = -Math.cos(a) * 2.2 * _wzU(); }   // giật lùi nhẹ khi bắn
  B.orbs.push({ el: C.el, t: 0 }); B.cast = null; }

// 🪨 đá tụ: điểm khối đá + các MẢNH (Voronoi trên ảnh khối đá) bật lên từ sàn quanh Wizard rồi bay về ráp đúng chỗ
function _wzRockAt(f, lg) { const P = _wzPaw(f, lg); return { x: P.x + _wzFace(f) * f.size * 0.75, y: P.y - f.size * 0.25, r: f.size * 0.62 }; }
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

// 🪨 (anh 12/12 "shield bao quanh người kiểu King Cheems, bị đánh nứt dần và vỡ") VÒM KHIÊN ĐẤT bọc quanh thân lúc hô YSNP — chất riêng của Wizard:
//    vòm elip trong mờ màu hổ phách + vân ô đá Voronoi (pha lê đá) + viền sáng · khiên mất bao nhiêu → vết nứt lan bấy nhiêu · hết khiên / chưởng → VỠ tung 12 mảnh đá quanh người.
//    Lúc vỡ + chỗ mảnh văng tính ở TICK theo vị trí + cỡ (không đọc khung vẽ → không xáo seed); phần VẼ bám khung thật (_wzVis).
const WZ_ARM_N = 1;
function _wzArmTick(f) { const u = _wzU(); f._wzArmT = (f._wzArmT || 0) + 1; if ((f._wzShield || 0) > 0) return;
  f._wzArmN = 0; const gy = f.y + f.size * 0.9, rx = f.size * 1.05, ry = f.size * 1.2;   // 💥 VỠ
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2 + _wzH(k, f._wzArmT) * 0.4, ox = Math.cos(a), oy = Math.sin(a), sp = (1.6 + 1.8 * _wzH(k + 5, f._wzArmT)) * u;
    wzFx.push({ k: 'chunk', x: f.x + ox * rx, y: gy, z: Math.max(0, gy - (f.y + oy * ry)), vx: ox * sp, vy: (0.2 + 0.5 * _wzH(f._wzArmT, k)) * u, vz: (1.2 + 2 * _wzH(k, 9)) * u, i: k, rot: a, vr: (_wzH(k, 7) - 0.5) * 0.5, t: 0, T: 46, sz: f.size * 0.26 }); }
  playSample('ar_stone_break', 0.8, 0.6); }
function _wzArmorDraw(f) { const V = f._wzVis, u = _wzU(), cx = V ? V.x : f.x, cy = V ? V.y : f.y, hw = V ? Math.abs(V.w) / 2 : f.size, hh = V ? Math.abs(V.h) / 2 : f.size * 1.1;
  const kin = _wzEase(Math.min(1, (f._wzArmT || 0) / 12)), rx = Math.max(hw * 1.05, hh * 0.82) * (0.5 + 0.5 * kin), ry = hh * 0.98 * (0.5 + 0.5 * kin), c = 1 - Math.max(0, f._wzShield || 0) / WZ.YS_SHIELD, al = kin;
  const cells = _wzCellsBuild(), sd = 23;
  ctx.save(); ctx.globalAlpha *= al; ctx.translate(cx, cy);
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  const gr = ctx.createRadialGradient(0, -ry * 0.25, ry * 0.1, 0, 0, Math.max(rx, ry)); gr.addColorStop(0, 'rgba(255,230,150,0.06)'); gr.addColorStop(0.7, 'rgba(210,160,60,0.16)'); gr.addColorStop(1, 'rgba(170,110,30,0.38)');
  ctx.fillStyle = gr; ctx.fill(); ctx.save(); ctx.clip();
  if (cells) { ctx.strokeStyle = 'rgba(255,225,140,0.28)'; ctx.lineWidth = 1.2 * u; for (const C of cells) { if (!C.poly) continue; ctx.beginPath(); C.poly.forEach((p, j) => j ? ctx.lineTo(p[0] * rx, p[1] * ry) : ctx.moveTo(p[0] * rx, p[1] * ry)); ctx.closePath(); ctx.stroke(); } }   // vân ô đá (pha lê đá)
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';   // 🪨 vết NỨT: 7 đường toả từ các điểm trên vòm, đường thứ j hiện khi nứt > j/8, dài dần theo mức nứt
  for (let j = 0; j < 7; j++) { const th = j / 8; if (c <= th) continue; const kk = Math.min(1, (c - th) * 3), a0 = _wzH(j, sd) * Math.PI * 2;
    let px = Math.cos(a0) * rx * 0.85, py = Math.sin(a0) * ry * 0.85; const Q = [[px, py]];
    for (let q = 1; q <= 5; q++) { if (q / 5 > kk) break; const a = a0 + Math.PI + (_wzH(j * 5 + q, sd) - 0.5) * 1.3; px += Math.cos(a) * rx * 0.2; py += Math.sin(a) * ry * 0.2; Q.push([px, py]); }
    if (Q.length < 2) continue; ctx.beginPath(); Q.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = 'rgba(60,35,10,0.85)'; ctx.lineWidth = 2.6 * u; ctx.stroke(); ctx.strokeStyle = 'rgba(255,240,190,0.85)'; ctx.lineWidth = 1 * u; ctx.stroke(); }
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(120,75,20,0.85)'; ctx.lineWidth = 3.2 * u; ctx.stroke(); ctx.strokeStyle = 'rgba(255,215,120,0.9)'; ctx.lineWidth = 1.6 * u; ctx.stroke();   // viền vòm
  ctx.beginPath(); ctx.ellipse(-rx * 0.1, -ry * 0.1, rx * 0.78, ry * 0.8, 0, Math.PI * 1.08, Math.PI * 1.42); ctx.strokeStyle = 'rgba(255,250,220,0.6)'; ctx.lineWidth = 2.2 * u; ctx.stroke();   // vệt bóng sáng trên vòm
  ctx.restore(); }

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
  if (combo === 'fire+fire') { playSample('wz_charge', 0.8); _wzName(f, 'EXPLOSION!', '#ff7043'); }   // (anh 11/12) bỏ giọng Megumin, chỉ tiếng tụ phép
  if (combo === 'fire+water') { playSample('wz_sizzle', 0.5, 0.6); _wzName(f, 'BOILING BUBBLE', '#ff9eb5'); }
  if (combo === 'earth+fire') { playSample('wz_charge', 0.8); _wzName(f, 'METEOR', '#ffab40'); }
  if (combo === 'water+water') { playSample('wz_wave', 0.7, 1.0); _wzName(f, 'TSUNAMI', '#4fc3f7'); }
  if (combo === 'earth+water') { playSample('wz_mud', 0.8, 1.2); _wzName(f, 'MUD SWAMP', '#bcaaa4'); }
  if (combo === 'boulders') { playSample('wz_charge', 0.7); _wzName(f, 'ROCK BARRAGE', '#c5e1a5'); }
  if (combo === 'earth+earth') { B.ysnp = true; f._wzYsImm = true; f._wzShield = WZ.YS_SHIELD; f._wzArmN = WZ_ARM_N; f._wzArmT = 0; G.px = f.x; G.py = f.y; f.stun = 0;   // 🛡️ (anh 12/12) lúc HÔ: miễn khống chế + đẩy lùi, khiên 300 máu — mất khi chưởng xuống
    playSample('wz_ysnp', 1.0); playSample('wz_quake', 0.5, 2.0);
    const dx = G.tx - f.x, dy = G.ty - f.y, L = Math.hypot(dx, dy) || 1; G.dx = dx / L; G.dy = dy / L; G.x0 = f.x + G.dx * f.size * 1.15; G.y0 = f.y + f.size * 0.6 + G.dy * f.size * 0.6;
    const [x1, y1] = _wzRayEdge(G.x0, G.y0, G.dx, G.dy); G.x1 = x1; G.y1 = y1; G.L = Math.hypot(x1 - G.x0, y1 - G.y0); G.sd = tick; } }   // 📏 (anh 12/12) đường nứt CHỐT lúc bắt đầu hô — vết nứt sáng lan dần theo đường này
function _wzName(f, txt, col) { floatTexts.push(_ftFollow({ x: f.x, y: f.y - f.size - 30, text: txt, color: col, life: 70, big: true }, f)); }
function _wzBigEnd(f, B) { const G = B.big; if (G && G.re && G.re._wzRoot === f) G.re._wzRoot = null; B.big = null; B.cd = WZ.BIG_REST; _wzYsGuardOff(f); }
function _wzYsGuardOff(f) { f._wzYsImm = false; f._wzShield = 0; }

function _wzBigStep(f, B) { const G = B.big; G.t++; const t = G.t, u = _wzU();
  if (G.e && !_wzFoeOk(G.e, f)) G.e = _wzTarget(f);
  const live = G.e && _wzFoeOk(G.e, f);
  if (G.combo !== 'water+water') { f.vx = 0; f.vy = 0; }
  switch (G.combo) {
    case 'fire+fire': {   // 💥 EXPLOSION: vòng lửa 3 tầng trên đầu địch suốt câu hô → khoá → cầu lửa khổng lồ rơi → nổ
      if (live && t < WZ.EXP_LOCK) { G.tx = G.e.x; G.ty = G.e.y; }
      if (t === WZ.EXP_LOCK) playSample('burn_loop', 0.8, 0.45);   // lõi lửa bùng lên
      if (t === WZ.EXP_HIT - 9) { _wzRelease(f, G, [255, 150, 60]); playSample('se_whoosh_fast', 0.7, 0.4); }
      if (t === WZ.EXP_HIT - 9) { const S = _wzExpStack(G); wzFx.push({ k: 'beam', x: G.tx, y0: Math.min(G.ty - 30 * u, S.cy + S.sp * 2), y1: G.ty + 10 * u, t: 0, T: 16 }); }   // cột sáng giáng từ vòng phép xuống ngay trước khi nổ
      if (t === WZ.EXP_HIT) { _wzArea(f, G.tx, G.ty, WZ.EXP_R * u, WZ.EXP_DMG, 13);
        _wzSh('exp', G.tx, G.ty + 22 * u, 118 * u, { top: true });   // 💥 cột lưỡi lửa xoắn + ấn phép trên sàn (Blender)
        playSample('se_big_explode', 1.0, 1.6); addShake(22, 22); hitStopFrames = Math.max(hitStopFrames, 6); wzFx.push({ k: 'flash', t: 0, T: 8, c: [255, 220, 170], a: 0.3 });
        wzCraters.push({ x: G.tx, y: G.ty, r: WZ.EXP_R * u * 0.8, t: 0, T: 300, sd: tick, k: 'scorch' }); }
      if (t >= WZ.EXP_END) _wzBigEnd(f, B); break; }
    case 'fire+water': {   // 🫧 BONG BÓNG SÔI (anh 10/12, thay cột hơi): bọc địch trong bong bóng nước → nhấc lên lơ lửng (khống chế cứng) → nước sôi dần hồng đỏ → NỔ
      if (live && t < WZ.BUB_GO) { G.tx = G.e.x; G.ty = G.e.y; }
      if (t === WZ.BUB_GO) { _wzRelease(f, G, [255, 170, 200]);
        if (live) { const o = G.e, held = fighters.includes(o) && !_bmChan(o), sz = o.size || 24, L = o._lastSprite, ext = L && L.dw ? Math.max(Math.abs(L.dw), Math.abs(L.dh)) : sz * 2, dh = L && L.dh ? Math.abs(L.dh) : sz * 2,
          b = { f, o, t: 0, x: o.x, y: o.y, s: sz, held, R: ext * 0.6, cy0: o.y + sz * 0.95 - dh * 0.5 };   // cầu to theo CỠ ẢNH meme đang vẽ, tâm = giữa ảnh
          wzBubs.push(b); if (held) o._wzBub = b; playSample('wz_wave', 0.45, 0.5); } }
      if (t >= WZ.BUB_END) _wzBigEnd(f, B); break; }
    case 'earth+fire': {   // ☄️ thiên thạch: vòng phép mở trên trời → khoá → khối đá rực rơi chéo → nổ hình sao + hố cháy
      if (live && t < WZ.MET_LOCK) { G.tx = G.e.x; G.ty = G.e.y; }
      if (t === WZ.MET_LOCK) { G.side = G.tx < W / 2 ? 1 : -1; _wzRelease(f, G, [255, 160, 60]); playSample('se_whoosh_fast', 0.8, 0.6); }   // rơi chéo từ phía sân rộng hơn
      if (t === WZ.MET_HIT) { _wzArea(f, G.tx, G.ty, WZ.MET_R * u, WZ.MET_DMG, 14);
        _wzSh('met', G.tx, G.ty + 16 * u, 96 * u, { top: true });   // ☄️ loé trắng → vương miện mảnh dung nham + vết nứt sáng (Blender)
        playSample('wz_collapse', 0.9, 1.0); playSample('se_big_explode', 0.7, 1.0); addShake(22, 21); hitStopFrames = Math.max(hitStopFrames, 6);
        wzCraters.push({ x: G.tx, y: G.ty + 10 * u, r: WZ.MET_R * u * 0.95, t: 0, T: 360, sd: tick, k: 'lava' }); _wzChunkBurst(G.tx, G.ty, 16, 8 * u); }
      if (t >= WZ.MET_END) _wzBigEnd(f, B); break; }
    case 'water+water': {   // 🌊 sóng thần: bức sóng chạy ngang từ phía Wizard sang mép kia, cuốn địch theo
      if (t === 1) { G.dir = (G.tx >= f.x) ? 1 : -1; G.hit = new Set(); }
      if (t === WZ.WAVE_GO) { G.wx0 = f.x; G.healed = new Set(); _wzRelease(f, G, [90, 200, 255]); }
      if (t >= WZ.WAVE_GO && t <= WZ.WAVE_GO + WZ.WAVE_T) { const k = (t - WZ.WAVE_GO) / WZ.WAVE_T, x0 = G.wx0, xe = G.dir > 0 ? W + 20 * u : -20 * u;
        G.front = x0 + (xe - x0) * _wzEase(k);
        for (const o of fighters) { if (o.team !== f.team || o.dead || G.healed.has(o) || (G.front - o.x) * G.dir < -2) continue;   // 💧 (anh 11/12) sóng lướt qua phe mình: HỒI 100
          G.healed.add(o); const h0 = o.hp; o.hp = Math.min(o.maxHp, o.hp + WZ.WAVE_HEAL);
          if (o.hp > h0) { if (typeof _matchStats !== 'undefined' && _matchStats[o.team]) _matchStats[o.team].healed += o.hp - h0; _healFloat(o.x, o.y, o.size, Math.round(o.hp - h0), o); playSample('wz_heal', 0.6, 0.6); } }
        for (const o of _wzFoes(f)) { const ahead = (o.x - G.front) * G.dir;
          if (ahead < (o.size || 20) * 0.6 && ahead > -40 * u * 3) { if (!G.hit.has(o)) { G.hit.add(o); _wzHit(f, o, WZ.WAVE_DMG); playSample('wz_wave', 0.5, 0.6); addShake(12, 11); hitStopFrames = Math.max(hitStopFrames, 4);
              _wzSh('spl', o.x, o.y + (o.size || 20) * 0.85, 52 * u); }
            const nx = G.front + G.dir * (o.size || 20) * 0.7; if ((nx - o.x) * G.dir > 0) { o.x = Math.max(o.size || 20, Math.min(W - (o.size || 20), nx)); o.vx = G.dir * 4 * u; } } } }
      if (t === WZ.WAVE_GO + WZ.WAVE_T) addShake(10, 10);
      if (t >= WZ.WAVE_END) _wzBigEnd(f, B); break; }
    case 'earth+water': {   // 🟤 bùn phủ cả sàn
      if (t === WZ.MUD_GO) { _wzRelease(f, G, [190, 140, 90]); wzMud = { f, x: f.x, y: f.y + f.size * 0.9, t: 0, T: WZ.MUD_T, sd: tick }; addShake(10, 9);   // bùn TRÀO từ dưới chân ra cả sàn + từng bãi bùn văng tung toé
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + _wzH(i, tick) * 0.4, s = (3 + 4 * _wzH(tick, i)) * u; wzFx.push({ k: 'glob', x: f.x, y: f.y + f.size * 0.8, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6, z: 0, vz: (5 + 4 * _wzH(i, 3)) * u, t: 0, T: 60, r: (6 + 6 * _wzH(i, 5)) * u, sd: i }); } }
      if (t >= WZ.MUD_END) _wzBigEnd(f, B); break; }
    case 'boulders': {   // 3 khối đá liên tiếp (Đất+Đất lần 2)
      if (t === 1) G.shards = _wzShards(f);
      if (live && (t === 40 || t === 56 || t === 72)) { const R = _wzRockAt(f, true), a = Math.atan2(G.e.y - R.y, G.e.x - R.x), s = WZ.EARTH_SPD * u;
        wzShots.push({ k: 'rock', f, x: R.x, y: R.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, e: G.e, t: 0, r: R.r * 0.8, rot: 0, trail: [], dmg: WZ.BOULDERS_DMG }); playSample('se_whoosh_fast', 0.55, 0.4); }
      if (t >= 90) _wzBigEnd(f, B); break; }
    case 'earth+earth': {   // 🧙‍♂️ YOU SHALL NOT PASS (anh 09/12): hô → "PASS!" CHƯỞNG mạnh xuống sàn → sóng xung kích lao về phía địch (gây dame) → vết nứt lớn lan theo đúng đường sóng
      if (t < WZ.YS_SLAM && G.px != null) { f.x = G.px; f.y = G.py; f.stun = 0; }   // 🛡️ đang hô: đứng vững (không bị đẩy lùi / choáng)
      if (t === WZ.YS_SLAM) _wzYsGuardOff(f);
      if (t >= WZ.YS_ROOT && t < WZ.YS_SLAM && live && !G.re && !_bmChan(G.e)) { G.re = G.e; G.rx = G.e.x; G.ry = G.e.y; G.rt = t; G.e._wzRoot = f; }   // 🌿 dây leo tóm mục tiêu tại chỗ nó đang đứng
      if (t === WZ.YS_SLAM && G.re) { G.re._wzRoot = null; G.rEnd = t; }   // chưởng: dây đứt
      if (t === WZ.YS_SLAM) { f._lastFacingLeft = G.dx < 0;   // (anh 12/12) KHÔNG ngắm lại: nứt đúng đường đã lan lúc hô
        const x1 = G.x1, y1 = G.y1, L = G.L;
        const C = { x0: G.x0, y0: G.y0, x1, y1, L, dx: G.dx, dy: G.dy, sz: WZ.YS_SZ * u, hw: WZ.YS_SZ * u * 0.36, t: 0, f, sd: tick, hit: new Set() }; wzChasms.push(C);
        if (live) { C.hit.add(G.e); _wzHit(f, G.e, WZ.YS_DMG); G.e.vx = G.dx * 9 * u * 0.6; G.e.vy = G.dy * 9 * u * 0.6; }   // 🎯 (anh 12/12 "phạm vi nhận dame thì chắc chắn nhận") mục tiêu LUÔN ăn dame dù đã chạy khỏi đường nứt — đường nứt chỉ là hiệu ứng
        playSample('wz_collapse', 1.0, 1.4); playSample('se_quake', 0.7, 1.2); addShake(20, 21); hitStopFrames = Math.max(hitStopFrames, 6);
        _wzSh('ysnp', G.x0, G.y0, 84 * u, { flip: G.dx < 0, rot: Math.max(-0.5, Math.min(0.5, Math.atan2(G.dy, Math.abs(G.dx)))) * (G.dx < 0 ? -1 : 1) });   // tia nứt quạt theo hướng chưởng (nghiêng tối đa ~30°)
        _wzRelease(f, G, [255, 250, 225]);   // ✦ đầu gậy loé trắng (Gandalf)
        _wzChunkBurst(G.x0, G.y0, 12, 6 * u); }
      if (t >= WZ.YS_END) _wzBigEnd(f, B); break; }
  } }
// 💥 chồng 3 vòng Explosion: thường cách 42 đv; địch đứng sát mép trên thì THU khoảng cách để vòng dưới cùng + lõi lửa vẫn nằm TRÊN thanh máu địch (11/12: trước đè lên đầu)
function _wzExpStack(G) { const u = _wzU(), cy = Math.max(46 * u, G.ty - H * 0.32), sz = (G.e && G.e.size) || 24, bot = G.ty - sz * 1.5 - 28 * u;
  return { cy, sp: Math.max(14 * u, Math.min(42 * u, (bot - cy) / 2)) }; }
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
  for (const f of fighters) { const G = f._wz && f._wz.big; if (!G || G.combo !== 'earth+earth' || !G.re) continue; const e = G.re;   // 🌿 dây leo: ghim địch SAU khi mọi meme đã đi (không giật hình) — vẫn ra đòn bình thường
    if (f.dead || e.dead || e._wzRoot !== f) { if (e._wzRoot === f) e._wzRoot = null; continue; } e.x = G.rx; e.y = G.ry; e.vx = 0; e.vy = 0; }
  for (let i = wzShots.length - 1; i >= 0; i--) { const S = wzShots[i]; S.t++;
    if (S.e && _wzFoeOk(S.e, S.f) && S.t < 60) { const a = Math.atan2(S.e.y - S.y, S.e.x - S.x), s = Math.hypot(S.vx, S.vy), b = Math.atan2(S.vy, S.vx);
      let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; const tr = S.k === 'fire' ? 0.07 : 0.035, nb = b + Math.max(-tr, Math.min(tr, d)); S.vx = Math.cos(nb) * s; S.vy = Math.sin(nb) * s; }
    S.x += S.vx; S.y += S.vy; S.trail.push([S.x, S.y]); if (S.trail.length > 14) S.trail.shift(); if (S.k === 'rock') S.rot += 0.18 * Math.sign(S.vx || 1);
    let hit = null; for (const o of _wzFoes(S.f)) if (Math.hypot(o.x - S.x, o.y - S.y) < (o.size || 20) * 0.8 + (S.k === 'rock' ? S.r * 0.6 : S.k === 'fire' ? S.r * 0.7 : 8 * u)) { hit = o; break; }
    const out = S.x < -40 * u || S.x > W + 40 * u || S.y < -40 * u || S.y > H + 40 * u || S.t > 240;
    if (hit) { if (S.k === 'fire') { _wzHit(S.f, hit, WZ.FIRE_DMG); playSample('hit_mid', 0.7, 0.35); playSample('wz_sizzle', 0.35, 0.3); _wzSh('fb_hit', S.x, S.y, S.r * 1.8, { ay: 0.5 }); addShake(6, 6); }
      else if (S.k === 'ice') { _wzHit(S.f, hit, WZ.ICE_DMG); hit._slowTimer = Math.max(hit._slowTimer || 0, WZ.ICE_SLOW);   // 🧊 chậm 25% đi + ra chiêu (cơ chế chậm chung)
        playSample('wz_ice', 0.8, 0.35); addShake(4, 4); _wzSh('ice_hit', S.x, S.y, WZ_ICE_U * u, { ay: 0.5, rot: Math.atan2(S.vy, S.vx) }); }   // băng vỡ (Blender): mảnh văng ngược hướng bay
      else { _wzHit(S.f, hit, S.dmg); const a = Math.atan2(S.vy, S.vx); hit.vx = Math.cos(a) * WZ.EARTH_KB * u * 0.6; hit.vy = Math.sin(a) * WZ.EARTH_KB * u * 0.6; if (fighters.includes(hit)) hit.stun = Math.max(hit.stun || 0, 6);
        playSample('wz_rock', 0.9, 0.5); addShake(9, 9); hitStopFrames = Math.max(hitStopFrames, 3); _wzChunkBurst(S.x, S.y, 7, 4 * u); wzFx.push({ k: 'dust', x: S.x, y: S.y, t: 0, T: 26 }); }
      wzShots.splice(i, 1); continue; }
    if (out) wzShots.splice(i, 1); }
  for (let i = wzFx.length - 1; i >= 0; i--) { const q = wzFx[i]; q.t++;
    if (q.k === 'chunk') { q.x += q.vx; q.y += q.vy; q.z += q.vz; q.vz -= 0.55 * u; q.rot += q.vr; if (q.z < 0) { q.z = 0; q.vz *= -0.35; q.vx *= 0.6; q.vy *= 0.6; } }
    if (q.k === 'glob' && !q.land) { q.x += q.vx; q.y += q.vy; q.z += q.vz; q.vz -= 0.5 * u; if (q.z <= 0) { q.z = 0; q.land = q.t; } }   // bãi bùn rơi xuống → bẹt ra thành vũng
    if (q.t >= q.T) wzFx.splice(i, 1); }
  for (let i = wzBubs.length - 1; i >= 0; i--) { const b = wzBubs[i], o = b.o; b.t++;   // 🫧 bong bóng sôi: giữ chặt địch (đứng hình, không ra chiêu), sôi dần, tới giờ thì NỔ
    const gone = !o || o.dead || o.hp <= 0 || (typeof _sdGone === 'function' && _sdGone(o));
    if (!gone && b.held) { o.x = b.x; o.y = b.y; o.vx = 0; o.vy = 0; o.stun = Math.max(o.stun || 0, 2); }
    const T = WZ.BUB_FORM + WZ.BUB_HOLD;
    if (!gone && b.t > WZ.BUB_FORM && b.t < T && (T - b.t) % 24 === 0) playSample('wz_sizzle', 0.25 + 0.4 * _wzBubHeat(b), 0.4);
    if (gone || b.t >= T) { if (o && o._wzBub === b) o._wzBub = null; wzBubs.splice(i, 1);
      const cy = b.cy0 - _wzBubLiftOf(b);
      if (!gone) { _wzHit(b.f, o, WZ.BUB_DMG); playSample('wz_wave', 0.8, 0.7); playSample('wz_sizzle', 0.8, 0.8); addShake(14, 13); hitStopFrames = Math.max(hitStopFrames, 5); }
      _wzSh('bpop', b.x, cy, b.R / 0.92, { ay: 0.388, top: true }); } }   // 💦 vỡ toé nước + phụt hơi (Blender, metaball)
  if (wzMud) { const M = wzMud; M.t++;
    if (M.t > WZ.MUD_GROW) for (const o of fighters) if (o.team !== M.f.team && !o.dead) o._slowTimer = Math.max(o._slowTimer || 0, 2);   // chậm 25% đi + ra chiêu (cơ chế chậm chung của game)
    if (M.t >= M.T) wzMud = null; }
  for (let i = wzCraters.length - 1; i >= 0; i--) { const c = wzCraters[i]; c.t++; if (c.t >= c.T) wzCraters.splice(i, 1); }
  for (const C of wzChasms) { C.t++; _wzWaveStep(C); _wzChasmBlock(C); _wzChasmEdge(C); } }

// 🌊➡️🕳️ YSNP: SÓNG XUNG KÍCH chạy từ chỗ chưởng ra mép (YS_WAVE tick) — ai bị mặt sóng quét ăn dame + bật lùi theo hướng sóng;
//   VẾT NỨT bám sau sóng (trễ YS_LAG), mỗi đoạn sụt dần rộng ra (YS_OPEN) → vực không đáy, không đi qua được nữa (TƯỜNG)
function _wzWaveS(C) { return C.L * _wzEase(C.t / WZ.YS_WAVE); }
// 🧱 (anh 12/12 "phải xuyên qua cả vỡ cạnh chuẩn với vết luôn") vết nứt lan TỚI MÉP SÂN → khoét KHE HỞ xuyên qua viền (_gcEdgeGap), rộng đúng bề ngang vết nứt,
//    mảnh đá viền văng ra · 1 lần / vết nứt
function _wzChasmEdge(C) {   // (tiếng đá vỡ phát ở cuối hàm = đúng lúc sàn vỡ; KHÔNG thêm playSample / addShake: chúng gọi Math.random → xáo seed)
  if (C.edged || typeof _gcEdgeGap !== 'function' || _wzChasmLen(C) < C.L - 2 || C.t < WZ.YS_BREAK) return; C.edged = true;
  const N = typeof GC_EDGE_N !== 'undefined' ? GC_EDGE_N : 10, x = C.x1, y = C.y1, e = 2;
  const side = y <= e ? 't' : y >= H - e ? 'b' : x <= e ? 'l' : 'r', hz = side === 't' || side === 'b', Ls = hz ? W : H, a = hz ? x : y, seg = Ls / N;
  const cs = Math.max(0.35, Math.abs(hz ? C.dy : C.dx)), sp = C.hw * 0.75 / cs;   // khe viền HẸP hơn vết nứt (vết nứt vẽ tràn qua viền phủ lên) — đo dọc theo mép, cắt chéo thì dài ra
  C.ex = { side, a, sp: C.sz * 0.5 / cs, E: (side === 'b' ? 28 : 17) * _wzU() };   // cạnh dưới: phủ qua cả hàng dây đèn Noel dưới gờ   // vùng cho vết nứt vẽ TRÀN qua dải viền (_wzDrawFloor)
  _gcEdgeGap(side, a - sp, a + sp, C.sd, a - C.ex.sp * 0.8, a + C.ex.sp * 0.8);   // khoét KHE HỞ xuyên viền đúng bề ngang vết nứt
  playSample('ar_stone_break', 0.9); addShake(10, 12); }
// ⚡ (anh 12/12 "vết nứt làm CHUẨN effect t gửi, màu theo mày, VFX cố càng sát càng tốt") — mẫu: khe năng lượng phát sáng chạy thẳng,
//    rãnh chính sáng dày + điểm sáng rực chập chờn dọc rãnh, RẤT NHIỀU nhánh nứt dạng rễ / tia sét toả gần vuông góc, dài, chẻ nhánh con, đốm sáng (đom đóm) lơ lửng bay lên.
//    LÚC HÔ: mũi nứt lan dần tới mép (~0.3s trước nhịp chưởng), nhánh mọc khi mũi lan qua gốc · NHỊP CHƯỞNG: bùng sáng cả đường rồi tắt — cùng lúc vực sụp. Màu phép Đất (vàng-xanh). Không Math.random.
function _wzYsGeo(G) { if (G.ysg) return G.ysg; const u = _wzU(), sd = G.sd || 0, dx = G.dx, dy = G.dy, nx = -dy, ny = dx, L = G.L;
  const N = Math.max(6, Math.round(L / (9 * u))), M = [];
  for (let i = 0; i <= N; i++) { const d = L * i / N, j = (i === 0 || i === N) ? 0 : ((_wzH(i, sd) - 0.5) * 6 + (_wzH(Math.floor(i / 4), sd + 1) - 0.5) * 6) * u; M.push({ d, x: G.x0 + dx * d + nx * j, y: G.y0 + dy * d + ny * j }); }
  const B = [], jag = (x, y, a, len, n, k) => { const Q = [[x, y]]; for (let q = 1; q <= n; q++) { a += (_wzH(k + q * 1.7, sd) - 0.5) * 0.9; x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; Q.push([x, y]); } return Q; };
  for (let i = 1; i < N; i++) for (const sg of [1, -1]) { const k = i * 13 + (sg > 0 ? 0 : 7); if (_wzH(k, sd + 3) < 0.42) continue;   // ~58% điểm mỗi bên mọc nhánh
    const m = M[i], len = (16 + 56 * Math.pow(_wzH(k, sd + 5), 1.6)) * u, a0 = Math.atan2(ny * sg, nx * sg) + (_wzH(k, sd + 9) - 0.5) * 0.9, Q = jag(m.x, m.y, a0, len, 5, k);
    const sub = []; for (let c = 1; c <= 2; c++) { if (_wzH(k + c * 31, sd) < 0.45) continue; const qi = 1 + Math.floor(_wzH(k + c, sd + 2) * 3), [bx, by] = Q[qi];   // nhánh con chẻ ra
      sub.push(jag(bx, by, a0 + (c === 1 ? 0.75 : -0.75) * (0.6 + 0.6 * _wzH(k, c)), len * (0.3 + 0.3 * _wzH(k + c, 4)), 3, k + c * 50)); }
    B.push({ d: m.d, Q, sub, w: 0.6 + 0.8 * _wzH(k, 21), ph: _wzH(k, 33) }); }
  return G.ysg = { M, B }; }
// mode 'glow' = dải sáng rộng / điểm rực / đom đóm (vẽ vào lớp BLOOM) · 'core' = rãnh tối + nét lõi sắc (vẽ thẳng) · c = context vẽ
function _wzYsCrackDraw(f, G, c, mode) { c = c || ctx; mode = mode || 'all'; const u = _wzU(), t = G.t, T = WZ.YS_SLAM, sd = G.sd || 0, GL = mode !== 'core', CO = mode !== 'glow';
  const burst = t >= T ? Math.max(0, 1 - (t - T) / 24) : 0; if (t >= T && burst <= 0) return;
  const g = _wzYsGeo(G), p = t >= T ? 1 : _wzEase(Math.min(1, t / (T - 20))), len = G.L * p, ramp = Math.min(1, t / (T * 0.85)), tk = Math.floor(tick / 2);
  const line = (Q, w, col) => { if (Q.length < 2) return; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); Q.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  const part = (Q, k) => { const n = Math.max(1, Math.round((Q.length - 1) * k)); return Q.slice(0, n + 1); };
  const MP = []; for (const m of g.M) { if (m.d > len) { if (len > 0) MP.push([G.x0 + G.dx * len, G.y0 + G.dy * len]); break; } MP.push([m.x, m.y]); }
  if (MP.length < 2) return;
  const A = Math.min(1.6, (0.55 + 0.45 * ramp) * (0.85 + 0.15 * _wzH(tk, sd)) + burst * 1.3), W = (4 + 4 * ramp + burst * 11) * u;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  c.globalCompositeOperation = 'lighter';
  for (const b of g.B) { if (b.d > len) continue; const k = Math.min(1, (len - b.d) / (40 * u) + burst), fl = 0.6 + 0.4 * _wzH(tk + Math.floor(b.ph * 7), b.d), a = A * fl * b.w, Q = part(b.Q, k);   // NHÁNH nứt
    if (GL) line(Q, (5 + 3 * burst) * u * b.w, `rgba(90,230,30,${Math.min(0.8, 0.55 * a)})`);
    if (CO) { line(Q, 1.3 * u * b.w * (1 + burst), `rgba(190,255,110,${Math.min(1, 0.95 * a)})`); line(Q, 0.55 * u, `rgba(250,255,225,${Math.min(1, a)})`); }
    if (k > 0.6) for (const S of b.sub) { const Q2 = part(S, (k - 0.6) / 0.4); if (GL) line(Q2, 3.4 * u * b.w, `rgba(90,230,30,${Math.min(0.7, 0.45 * a)})`); if (CO) line(Q2, 0.8 * u, `rgba(220,255,160,${Math.min(1, 0.9 * a)})`); } }
  if (GL) { line(MP, W * 4.2, `rgba(60,200,20,${Math.min(0.6, 0.35 * A)})`); line(MP, W * 2, `rgba(110,245,35,${Math.min(1, 0.85 * A)})`); line(MP, W * 1.1, `rgba(190,255,110,${Math.min(1, A)})`);   // RÃNH CHÍNH (quầng)
    for (let i = 0; i < g.M.length; i += 5) { const m = g.M[i]; if (m.d > len) break; const pu = 0.5 + 0.5 * Math.sin(tick * 0.35 + i * 1.9), r = (4 + 5 * pu * ramp + burst * 9) * u;   // điểm rực chập chờn
      const gr = c.createRadialGradient(m.x, m.y, 0, m.x, m.y, r * 2.4); gr.addColorStop(0, `rgba(255,255,230,${Math.min(1, A)})`); gr.addColorStop(0.35, `rgba(150,255,60,${Math.min(0.8, 0.55 * A)})`); gr.addColorStop(1, 'rgba(60,180,10,0)');
      c.fillStyle = gr; c.fillRect(m.x - r * 2.4, m.y - r * 2.4, r * 4.8, r * 4.8); }
    for (let i = 0; i < 34; i++) { const cyc = 70, ph = ((tick + i * 17) % cyc) / cyc, gen = Math.floor((tick + i * 17) / cyc), d = _wzH(i, sd + gen) * len, side = (_wzH(i + 5, sd + gen) - 0.5) * 70 * u;   // đom đóm bay lên
      const x = G.x0 + G.dx * d - G.dy * side + Math.sin(ph * 6 + i) * 4 * u, y = G.y0 + G.dy * d + G.dx * side - ph * 34 * u, tw = 0.5 + 0.5 * Math.sin(tick * 0.4 + i * 2.3), r = (1.6 + 1.6 * _wzH(i, 7)) * u;
      c.fillStyle = `rgba(190,255,110,${Math.min(1, Math.sin(ph * Math.PI) * (0.5 + 0.5 * tw) * Math.min(1, A))})`; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); } }
  if (CO) { c.globalCompositeOperation = 'source-over'; line(MP, W * 0.75, `rgba(150,250,60,${Math.min(1, 0.9 * A)})`); c.globalCompositeOperation = 'lighter'; line(MP, W * 0.3, `rgba(240,255,215,${Math.min(1, A)})`); }   // RÃNH CHÍNH (lõi sắc, xanh → trắng)
  c.restore(); }
// ✨ (anh 12/12 "trông 2D code lắm, effect hơn đi") lớp sáng YSNP qua BLOOM GPU (VfxGL.fx.bloom — kawase nhiều lượt): vẽ dải sáng vào canvas phụ NỬA độ phân giải
//    (dùng lại mỗi khung) → bloom → phủ cộng sáng lên khung; nét lõi sắc vẽ thẳng lên trên. Không có WebGL2 → vẽ thẳng như cũ.
let _wzGlowCv = null;
function _wzYsGlowPass(drawGlow) { const V = window.VfxGL, cv = ctx.canvas;
  if (!(V && V.fx && V.fx.bloom)) { drawGlow(ctx); return; }
  const w = Math.max(2, Math.round(cv.width / 2)), h = Math.max(2, Math.round(cv.height / 2));
  if (!_wzGlowCv) _wzGlowCv = document.createElement('canvas'); if (_wzGlowCv.width !== w || _wzGlowCv.height !== h) { _wzGlowCv.width = w; _wzGlowCv.height = h; }
  const g = _wzGlowCv.getContext('2d'), T = ctx.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(T.a * w / cv.width, T.b * h / cv.height, T.c * w / cv.width, T.d * h / cv.height, T.e * w / cv.width, T.f * h / cv.height);
  drawGlow(g); let out = null; try { out = V.fx.bloom(_wzGlowCv, { threshold: 0.18, kernels: [3, 6, 10, 15], scale: 1.6 }); } catch (e) { out = null; }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const im = out || _wzGlowCv;
  ctx.globalAlpha = 0.95; ctx.drawImage(im, 0, 0, cv.width, cv.height);   // quầng phủ ĐÈ THƯỜNG → giữ sắc xanh (cộng sáng trên sàn tím bị bệt trắng)
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.drawImage(im, 0, 0, cv.width, cv.height); ctx.restore(); }   // + 1 phần cộng sáng cho rực
function _wzYsLight(f, G) { const b = G.t >= WZ.YS_SLAM && G.t < WZ.YS_SLAM + 28;   // vết nứt + cột sáng: lượt glow (bloom) rồi lượt lõi
  _wzYsGlowPass(c => { _wzYsCrackDraw(f, G, c, 'glow'); if (b) _wzYsBurstDraw(f, G, c, 'glow'); }); _wzYsCrackDraw(f, G, ctx, 'core'); if (b) _wzYsBurstDraw(f, G, ctx, 'core'); }
// 🌿 (anh 12/12 "dây leo quấn địch, khoá di chuyển, vẫn đánh được" · "không đè / lấn vào ảnh meme, đơn giản") kiểu TRÓI CHÂN quen thuộc:
//    VÒNG DÂY LEO nằm bẹt trên sàn ngay dưới chân (lớp sàn, dưới ảnh meme) + 6 chồi ngắn cuộn lên quanh mép vòng (thấp, ngoài viền ảnh) · nhịp chưởng → đứt, mờ ~0.3s. Không Math.random.
function _wzVineDraw(G) { const e = G.re, u = _wzU(); if (!e || (e.dead && G.rEnd == null)) return; const t = G.t;
  const grow = _wzEase(Math.min(1, (t - G.rt) / 18)), cut = G.rEnd != null ? Math.min(1, (t - G.rEnd) / 18) : 0; if (cut >= 1 || grow <= 0) return;
  const BV = e._bodyVis, sz = e.size, cx = BV ? BV.x : e.x, cy = BV ? BV.y + Math.abs(BV.h) / 2 - sz * 0.05 : e.y + sz, rx = (BV ? Math.abs(BV.w) * 0.55 : sz) * (0.6 + 0.4 * grow), ry = rx * 0.3;   // đặt theo ĐÁY khung ảnh thật
  const smooth = Q => { ctx.beginPath(); ctx.moveTo(Q[0][0], Q[0][1]); for (let q = 1; q < Q.length - 1; q++) ctx.quadraticCurveTo(Q[q][0], Q[q][1], (Q[q][0] + Q[q + 1][0]) / 2, (Q[q][1] + Q[q + 1][1]) / 2); ctx.lineTo(Q[Q.length - 1][0], Q[Q.length - 1][1]); };
  const vine = (Q, w) => { smooth(Q); ctx.strokeStyle = '#0e2a0c'; ctx.lineWidth = w * 1.6; ctx.stroke(); ctx.strokeStyle = '#2f8a2a'; ctx.lineWidth = w; ctx.stroke(); ctx.strokeStyle = '#86dd5e'; ctx.lineWidth = w * 0.3; ctx.stroke(); };
  ctx.save(); ctx.globalAlpha *= 1 - cut; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(20,50,12,0.35)'; ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.95, ry * 0.95, 0, 0, Math.PI * 2); ctx.fill();   // bóng đất dưới vòng
  for (let v = 0; v < 2; v++) { const P = []; for (let q = 0; q <= 24; q++) { const a = v * Math.PI + q / 24 * Math.PI * 2 * grow, r = 1 + 0.07 * Math.sin(a * 5 + v * 2); P.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]); } vine(P, 3.4 * u); }   // 2 sợi xoắn thành vòng
  for (let k = 0; k < 6; k++) { const a = (k + 0.5) / 6 * Math.PI * 2, bx = cx + Math.cos(a) * rx, by = cy + Math.sin(a) * ry, sg = Math.cos(a) >= 0 ? 1 : -1, h = sz * (0.32 + 0.12 * _wzH(k, G.rt)) * grow, Q = [[bx, by]];   // chồi ngắn cuộn lên
    for (let q = 1; q <= 6; q++) { const kk = q / 6, ang = -Math.PI / 2 + sg * (0.25 + kk * kk * 2.4); Q.push([Q[q - 1][0] + Math.cos(ang) * h / 5, Q[q - 1][1] + Math.sin(ang) * h / 5]); }
    vine(Q, 2.6 * u);
    if (grow > 0.6) { const [x, y] = Q[2], la = -Math.PI / 2 + sg * 1.3, Lf = 7 * u; ctx.save(); ctx.translate(x, y); ctx.rotate(la); ctx.fillStyle = '#3fa535'; ctx.strokeStyle = '#0e2a0c'; ctx.lineWidth = 1.3 * u;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Lf * 0.5, -Lf * 0.42, Lf * 1.15, 0); ctx.quadraticCurveTo(Lf * 0.5, Lf * 0.42, 0, 0); ctx.fill(); ctx.stroke(); ctx.restore(); } }
  ctx.restore(); }
// 💥 (anh 12/12 "cần nổ uy lực hơn, nổ nó phải LOÉ lên") NHỊP CHƯỞNG YSNP: loé trắng-xanh cả khung ~4 khung (lõi) + CỘT SÁNG phun lên dọc cả đường nứt (glow → bloom),
//    vọt cao rồi tắt trong ~0.45s — vẽ ĐÈ lên meme. Chỉ là hình (không đổi logic / hitstop → giữ seed). Không Math.random.
function _wzYsBurstDraw(f, G, c, mode) { c = c || ctx; mode = mode || 'all'; const u = _wzU(), d = G.t - WZ.YS_SLAM, g = _wzYsGeo(G), sd = G.sd || 0;
  c.save(); c.globalCompositeOperation = 'lighter';
  if (mode !== 'glow' && d < 5) { const a = d < 2 ? 0.7 : 0.7 * (1 - (d - 1) / 4); c.fillStyle = `rgba(200,255,150,${a})`; c.fillRect(-W, -H, W * 3, H * 3); }   // loé cả khung
  const k = d / 28, up = _wzEase(Math.min(1, d / 6)), fade = d < 8 ? 1 : Math.max(0, 1 - (d - 8) / 20);
  for (let i = 0; i < g.M.length; i += 3) { const m = g.M[i], h = (70 + 90 * _wzH(i, sd + 41)) * u * up * (1 + 0.3 * k), w = (9 + 8 * _wzH(i, sd + 43)) * u * (1 - 0.4 * k), x = m.x, y = m.y;   // cột sáng
    if (mode !== 'core') { const gr = c.createLinearGradient(0, y, 0, y - h); gr.addColorStop(0, `rgba(255,255,235,${0.95 * fade})`); gr.addColorStop(0.35, `rgba(150,255,60,${0.75 * fade})`); gr.addColorStop(1, 'rgba(60,180,10,0)');
      c.fillStyle = gr; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.5, y - h * 0.6, x, y - h); c.quadraticCurveTo(x + w * 0.5, y - h * 0.6, x + w, y); c.closePath(); c.fill();
      c.fillStyle = `rgba(255,255,240,${0.9 * fade})`; c.beginPath(); c.ellipse(x, y, w * 1.3, w * 0.45, 0, 0, Math.PI * 2); c.fill(); }   // chân cột loé
    if (mode !== 'glow') { c.fillStyle = `rgba(255,255,240,${0.85 * fade})`; c.beginPath(); c.moveTo(x - w * 0.22, y); c.quadraticCurveTo(x, y - h * 0.7, x, y - h * 0.85); c.quadraticCurveTo(x, y - h * 0.7, x + w * 0.22, y); c.closePath(); c.fill(); } }   // lõi cột trắng mảnh
  c.restore(); }
// ⚡ (12/12) Trollge tắt đèn phủ tối cả sân → vết nứt sáng + cột sáng + loé YSNP là NGUỒN SÁNG, vẽ lại đè lên lớp tối (gọi từ _tgDarkDraw)
function _wzGlowOverDark() { for (const f of fighters) { const G = f._wz && f._wz.big; if (!G || G.combo !== 'earth+earth' || !G.L || f.dead) continue;
  if (G.t < WZ.YS_SLAM + 28) _wzYsLight(f, G); } }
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

function _wzFloorClip() { const u = _wzU(), fr = (typeof FLOOR_R !== 'undefined' ? FLOOR_R : 0) * u; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(0, 0, W, H, fr); else ctx.rect(0, 0, W, H); }
// mặt sàn (trong lớp sàn, trước meme): bùn · vực · hố cháy · vòng phép nhỏ / lớn dưới chân
function _wzDrawFloor() { const u = _wzU();
  if (wzMud) _wzMudDraw(wzMud);
  for (const c of wzCraters) _wzCraterDraw(c);
  if (wzChasms.length) { ctx.save(); ctx.beginPath(); const fr = (typeof FLOOR_R !== 'undefined' ? FLOOR_R : 0) * u; if (ctx.roundRect) ctx.roundRect(0, 0, W, H, fr); else ctx.rect(0, 0, W, H);
    for (const C of wzChasms) { const X = C.ex; if (!X) continue; const a0 = X.a - X.sp, L2 = X.sp * 2, E = X.E;   // 🧱 vết nứt đã chạm mép: cho vẽ TRÀN qua dải viền ngay chỗ thoát ra (xuyên viền)
      if (X.side === 't') ctx.rect(a0, -E, L2, E + 1); else if (X.side === 'b') ctx.rect(a0, H - 1, L2, E + 1); else if (X.side === 'l') ctx.rect(-E, a0, E + 1, L2); else ctx.rect(W - 1, a0, E + 1, L2); }
    ctx.clip();
    for (const C of wzChasms) { _wzChasmDraw(C); _wzShockDraw(C); } ctx.restore(); }
  for (const f of fighters) { const G = f._wz && f._wz.big; if (G && G.combo === 'earth+earth' && G.L && !f.dead && G.t < WZ.YS_SLAM) _wzYsLight(f, G); }   // ⚡ lúc hô: vết nứt sáng (dưới meme) — từ nhịp chưởng vẽ ở lớp trên (_wzDrawOver)
  for (const f of fighters) { const G = f._wz && f._wz.big; if (G && G.combo === 'earth+earth' && G.re) _wzVineDraw(G); }   // 🌿 dây leo ở lớp SÀN — DƯỚI ảnh meme (anh 12/12: không đè vào ảnh meme)   // ⚡ vết nứt SÁNG lan dần lúc hô
  let dim = 0;   // 🌘 lấy đà: phép to cần hô (Explosion / thiên thạch / YSNP) → SÀN tối dần (meme + vòng phép vẫn sáng nổi), nổ xong sáng lại nhanh
  for (const f of fighters) { const G = f._wz && f._wz.big; if (!G || f.dead) continue;
    const H0 = G.combo === 'fire+fire' ? WZ.EXP_HIT : G.combo === 'earth+fire' ? WZ.MET_HIT : G.combo === 'earth+earth' ? WZ.YS_SLAM : 0; if (!H0) continue;
    dim = Math.max(dim, G.t < H0 ? 0.42 * _wzEase(G.t / Math.min(60, H0)) : 0.42 * Math.max(0, 1 - (G.t - H0) / 20)); }
  if (dim > 0.01) { ctx.save(); ctx.fillStyle = `rgba(10,4,18,${dim})`; _wzFloorClip(); ctx.fill(); ctx.restore(); }
  for (const q of wzFx) if (q.k === 'ring') _wzRingDraw(q);
  for (const f of fighters) { if (f.type !== 'wizardcat' || f.dead || !f._wz) continue; const B = f._wz, rot = tick * 0.035;
    if (B.cast) { const C = B.cast, k = C.t / C.T; _wzCircle(f.x, f.y + f.size * 0.95, f.size * (C.el === 'water' ? 1.9 : 1.6), C.el, Math.min(1, k * 2.5), rot, true, 1 - Math.max(0, (k - 0.85) / 0.15) * 0.6); }
    if (B.fuse) { const k = B.fuse.t / WZ.FUSE_T; _wzCircle(f.x, f.y + f.size * 0.95, f.size * 2.1, B.fuse.a, k, rot, true, 0.8); _wzCircle(f.x, f.y + f.size * 0.95, f.size * 1.6, B.fuse.b, k, -rot * 1.3, true, 0.8); }
    if (B.big) _wzBigFloor(f, B.big, rot); } }
function _wzBigFloor(f, G, rot) { const u = _wzU(), c = G.combo, [a, b] = c === 'boulders' ? ['earth', 'earth'] : c.split('+');
  const tgt = (r, kk, al) => { _wzCircle(G.tx, G.ty + 14 * u, r, a, kk, rot, true, al); if (b !== a) _wzCircle(G.tx, G.ty + 14 * u, r * 0.72, b, kk, -rot * 1.2, true, al); };
  if (c === 'fire+fire') tgt(WZ.EXP_R * u * 1.05, G.t / 50, G.t > WZ.EXP_HIT ? Math.max(0, 1 - (G.t - WZ.EXP_HIT) / 20) : 1);
  if (c === 'fire+water') tgt(70 * u, G.t / 20, G.t > WZ.BUB_GO ? Math.max(0, 1 - (G.t - WZ.BUB_GO) / 16) : 1);
  if (c === 'earth+fire') tgt(WZ.MET_R * u, G.t / 30, G.t > WZ.MET_HIT ? Math.max(0, 1 - (G.t - WZ.MET_HIT) / 20) : 1);
  if (c === 'water+water' || c === 'earth+water' || c === 'boulders') { const al = 1 - Math.max(0, (G.t - 40) / 30); if (al > 0) { _wzCircle(f.x, f.y + f.size * 0.95, f.size * 2.6, a, G.t / 25, rot, true, al); if (b !== a) _wzCircle(f.x, f.y + f.size * 0.95, f.size * 1.9, b, G.t / 25, -rot * 1.3, true, al); } }
  if (c === 'earth+earth') { const k = G.t / 40, al = G.t > WZ.YS_SLAM ? Math.max(0, 1 - (G.t - WZ.YS_SLAM) / 30) : 1;
    _wzCircle(f.x, f.y + f.size * 0.95, f.size * 2.8, 'earth', k, rot * 0.6, true, al); } }

// 🟤 BÙN (làm lại 10/12): trào từ chân Wizard ra cả sàn — mép bùn gợn có VIỀN MỰC + gờ sáng lúc đang lan; mặt bùn tô PHẲNG 2 tông + vệt bóng ướt + bọt vỡ (vẽ trên 2)
function _wzMudDraw(M) { const u = _wzU(), grow = _wzEase(M.t / WZ.MUD_GROW), fade = Math.min(1, (M.T - M.t) / 40), R = Math.hypot(W, H) * 1.4 * grow, tt = tick - tick % 2, sd = M.sd || 0;
  const edge = rr => { ctx.beginPath(); for (let i = 0; i <= 56; i++) { const an = i / 56 * Math.PI * 2, w = rr * (1 + 0.07 * Math.sin(an * 5 + sd) + 0.04 * Math.sin(an * 11 - tt * 0.05 + sd)), x = M.x + Math.cos(an) * w, y = M.y + Math.sin(an) * w * 0.8; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); };
  ctx.save(); _wzFloorClip(); ctx.clip(); edge(R); ctx.clip();
  ctx.globalAlpha = 0.8 * fade; ctx.fillStyle = '#6a4630'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#523522'; for (let i = 0; i < 16; i++) { const x = _wzH(i, 1 + sd) * W, y = _wzH(i, 2 + sd) * H, rx = (34 + _wzH(i, 3) * 60) * u; ctx.beginPath(); ctx.ellipse(x + Math.sin(tt * 0.01 + i) * 3 * u, y, rx, rx * 0.4, 0, 0, Math.PI * 2); ctx.fill(); }   // mảng bùn sẫm
  ctx.strokeStyle = 'rgba(245,215,180,0.55)'; ctx.lineCap = 'round'; ctx.lineWidth = 2.6 * u;   // vệt bóng ướt
  for (let i = 0; i < 14; i++) { const x = _wzH(i, 21 + sd) * W, y = _wzH(i, 22 + sd) * H, L2 = (14 + 22 * _wzH(i, 23)) * u, sh = Math.sin(tt * 0.02 + i) * 2 * u; ctx.beginPath(); ctx.moveTo(x - L2 + sh, y); ctx.quadraticCurveTo(x + sh, y - 5 * u, x + L2 + sh, y + u); ctx.stroke(); }
  ctx.globalAlpha = fade; ctx.lineWidth = 1.5 * u;   // bọt bùn phồng lên rồi vỡ thành vòng toé
  for (let i = 0; i < 14; i++) { const per = 70 + (i * 13) % 50, ph = ((tt + i * 37) % per) / per, cyc = Math.floor((tt + i * 37) / per), x = _wzH(i, 11 + cyc) * W, y = _wzH(i, 12 + cyc) * H;
    if (ph < 0.75) { const r = (3 + 7 * ph / 0.75) * u; ctx.fillStyle = '#7d5638'; ctx.strokeStyle = '#2e1c10'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.75, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,235,205,0.8)'; ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - r * 0.3, r * 0.28, r * 0.18, 0, 0, Math.PI * 2); ctx.fill(); }
    else { const k = (ph - 0.75) / 0.25, r = (10 + 10 * k) * u; ctx.strokeStyle = 'rgba(46,28,16,' + (0.8 * (1 - k)) + ')'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.45, 0, 0, Math.PI * 2); ctx.stroke(); } }
  ctx.restore();
  if (grow < 0.999) { ctx.save(); _wzFloorClip(); ctx.clip(); ctx.globalAlpha = fade; ctx.lineJoin = 'round'; edge(R); ctx.strokeStyle = '#2e1c10'; ctx.lineWidth = 9 * u; ctx.stroke(); edge(R - 5 * u); ctx.strokeStyle = '#9a7050'; ctx.lineWidth = 4 * u; ctx.stroke(); ctx.restore(); } }   // gờ bùn trào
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
function _wzChasmDraw(C) { const u = _wzU(), open = _wzChasmLen(C); if (open < 2 || C.t < WZ.YS_BREAK) return;
  const g = _wzCrackGeo(C), sz = g.sz, nx = g.nx, ny = g.ny, dx = C.dx, dy = C.dy, edge = open >= C.L - 1;
  for (const p of g.P) if (p.o < 0 && (p.d <= open || edge)) p.o = C.t;   // điểm nào sóng đi qua thì bắt đầu SỤT
  const V = g.P.filter(p => p.o >= 0); if (V.length < 2) return;
  const wf = p => { const k = Math.min(1, (C.t - p.o) / 8); return 0.08 + 0.92 * k * k * (3 - 2 * k); };   // mới nứt = khe mảnh → sụt rộng dần
  const A = V.map(p => [p.x + nx * p.ja * wf(p), p.y + ny * p.ja * wf(p)]), Bq = V.map(p => [p.x - nx * p.jb * wf(p), p.y - ny * p.jb * wf(p)]), Cc = V.map(p => [p.x, p.y]);
  C.hole = [...A, ...Bq.slice().reverse()];   // 🕳️ đa giác LỖ SÀN (khung sau lớp sàn chừa ra)
  const farA = ny < 0, U = farA ? A : Bq, UW = V.map(p => (farA ? p.ja : p.jb) * wf(p)), LO = farA ? Bq : A;
  const poly = () => { ctx.beginPath(); A.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); for (let i = Bq.length - 1; i >= 0; i--) ctx.lineTo(Bq[i][0], Bq[i][1]); ctx.closePath(); };
  const pl = (Q, lw, col) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); Q.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
  const hot = Math.max(0, 1 - C.t / 50);   // ánh phép vàng đất lúc mới nứt, tắt nhanh (rộng + lâu thì bệt trắng sữa trên sàn tím)
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (hot > 0) { ctx.globalCompositeOperation = 'lighter'; pl(Cc, sz * 0.55, `rgba(255,150,40,${0.2 * hot * hot})`); ctx.globalCompositeOperation = 'source-over'; }
  ctx.strokeStyle = 'rgba(18,10,6,0.25)'; ctx.lineWidth = sz * 0.14; poly(); ctx.stroke();   // bóng tối ôm mép
  // lòng vực: KHÔNG tô gì — đây là LỖ SÀN (đăng ký ở _floorHoleFns bên dưới), sàn không vẽ ở đó nên canvas nền thật tự lộ ra (anh 12/12)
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
    if (B.big) _wzBigDraw(f, B.big);
    if (B.big && B.big.combo === 'earth+earth' && B.big.L && B.big.t >= WZ.YS_SLAM && B.big.t < WZ.YS_SLAM + 28) _wzYsLight(f, B.big);   // 💥 nổ: loé + cột sáng (trên meme)   // 💥 nổ: loé + cột sáng phun dọc đường nứt (trên meme)
    if (f._wzArmN > 0) _wzArmorDraw(f);
  }
  for (const S of wzShots) { if (S.k === 'fire') _wzFireball(S.x, S.y, S.r, S.vx, S.vy, 0); else if (S.k === 'ice') _wzIce(S.x, S.y, Math.atan2(S.vy, S.vx), 1, 1, S.ph || 0, false); else _wzRock(S.x, S.y, S.r, S.rot, 1, S.trail); }
  for (const b of wzBubs) _wzBubDraw(b);
  if (wzMud) for (const o of fighters) if (o.team !== wzMud.f.team && !o.dead && o._wzMudLy) _wzMudRim(o);
  for (const q of wzFx) if (q.k !== 'ring') _wzFxDraw(q);
  if (wzBubs.length || wzFx.some(q => q.k === 'sh' && q.top) || fighters.some(f => f._wz && f._wz.big && !f.dead && f._wz.big.combo !== 'earth+water')) _wzHpTop(); }   // (11/12) vòng phép Explosion / sóng thần phủ lên đầu địch → thanh máu vẫn nổi trên
function _wzOrbsDraw(f, B) { const u = _wzU(), y = _footY(f) + 4 * u, n = B.orbs.length; if (!n) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  B.orbs.forEach((o, i) => { const x = f.x + (i - (n - 1) / 2) * 16 * u, pop = _wzEase(o.t / 10), bob = Math.sin(tick * 0.12 + i * 2) * 1.5 * u; _wzOrb(x, y + bob, 4.2 * u * (0.4 + 0.6 * pop), WZ_COL[o.el], 0.95); });
  ctx.restore(); }
function _wzCastDraw(f, C) { const u = _wzU(), k = C.t / C.T, P = _wzPaw(f);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.restore();
  if (C.el === 'fire') _wzFireball(P.x, P.y, (4 + (WZ.FIRE_R - 4) * _wzEase(k)) * u, 0, 0);   // cầu lửa lớn dần trong tay
  if (C.el === 'water' && C.e) { const a0 = Math.atan2(C.e.y - P.y, C.e.x - P.x), g = _wzEase(Math.min(1, k * 1.3));   // 3 mũi băng mọc dần ở tay, xoè sẵn hình quạt
    [-WZ.ICE_FAN, 0, WZ.ICE_FAN].forEach((da, j) => { const a = a0 + da; _wzIce(P.x + Math.cos(a) * 16 * u * g, P.y + Math.sin(a) * 16 * u * g, a, 0.3 + 0.7 * g, Math.min(1, k * 3), j * 5, true); }); }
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
// 🔥 cầu lửa (anh 11/12: bản vẽ code "xấu quá" → sheet Blender wz_spell.py): khối lửa cel 4 lớp (nhân trắng → vàng → cam → đỏ) + lưỡi lửa xoè quạt + tàn lửa.
//   Ô 3 đv, cầu bán kính ~0.5 đv → U = 2.5 × r (r = WZ.FIRE_R·u lúc bay ≈ nửa thân meme). Bay: tâm cầu ở (73%, 50%) ô, xoay theo hướng bay. Tụ: (50%, 70%), lửa bốc lên.
const WZ_FB_U = 2.5, WZ_ICE_U = 27;   // WZ_ICE_U × u = 1 đv Blender của mũi băng (mũi dài 1.6 đv ≈ 43u)
function _wzShF(s, i, x, y, U, ax, ay, rot, al, clipL) { const S = WZ_SH[s], im = S && S.im; if (!_wzOk(im) || al <= 0) return; const px = im.naturalWidth / 7, D = 3 * U;
  ctx.save(); if (!S.a) ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= Math.min(1, al); ctx.translate(x, y); if (rot) ctx.rotate(rot);
  if (clipL != null) { ctx.beginPath(); ctx.rect(clipL * U, -D, D * 2, D * 2); ctx.clip(); }   // chỉ lấy phần phía trước clipL đv (vd mũi băng còn trong tay: bỏ vệt gió)
  ctx.drawImage(im, (i % 7) * px, Math.floor(i / 7) * px, px, px, -D * ax, -D * ay, D, D); ctx.restore(); }
function _wzFireball(x, y, r, vx, vy, ph) { if (r < 1) return; const sp = Math.hypot(vx, vy), i = Math.floor(((ph || 0) + tick) / 2) % 14;
  if (sp > 0.1) _wzShF('fb_fly', i, x, y, r * WZ_FB_U, 0.733, 0.5, Math.atan2(vy, vx), 1);
  else _wzShF('fb_hold', i, x, y, r * WZ_FB_U, 0.5, 0.7, 0, 1); }   // đang tụ trong tay: lửa bốc lên
// 🧊 mũi băng (sheet Blender): tinh thể 6 mặt tô cel viền mực, xoay quanh trục + sương lấp lánh + vạch gió phía sau. inHand = chưa bắn (cắt bỏ phần đuôi gió)
function _wzIce(x, y, a, sc, al, ph, inHand) { const i = Math.floor(((ph || 0) + tick) / 2) % 14;
  _wzShF('ice_fly', i, x, y, WZ_ICE_U * _wzU() * sc, 0.5, 0.5, a, al, inHand ? -0.62 : null); }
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
  if (G.combo === 'fire+fire') { const S = _wzExpStack(G), cy = S.cy, k = Math.min(1, t / 40), al = t > WZ.EXP_HIT ? Math.max(0, 1 - (t - WZ.EXP_HIT) / 12) : 1;   // 3 vòng lửa đứng xếp tầng như Megumin (to, sát nổ thì đập nhịp)
    const pul = t > WZ.EXP_LOCK ? 1 + 0.06 * Math.sin((t - WZ.EXP_LOCK) * 0.9) * ((t - WZ.EXP_LOCK) / (WZ.EXP_HIT - WZ.EXP_LOCK)) : 1;
    for (let i = 0; i < 3; i++) _wzCircle(G.tx, cy + i * S.sp, (104 - i * 24) * u * pul, 'fire', Math.min(1, k * 1.4 - i * 0.2), tick * 0.04 * (i % 2 ? -1 : 1), true, al);
    if (t >= WZ.EXP_LOCK - 30 && t < WZ.EXP_HIT - 6) { const k2 = _wzEase((t - (WZ.EXP_LOCK - 30)) / (WZ.EXP_HIT - 6 - WZ.EXP_LOCK + 30)), y = cy + S.sp * 2;   // lõi lửa tụ ở vòng dưới cùng (cel: trắng / vàng / cam, viền mực)
      _wzCore(G.tx, y, (5 + 13 * k2) * u, t); } }
  if (G.combo === 'earth+fire') { const cy = Math.max(40 * _wzU(), G.ty - H * 0.42), k = Math.min(1, t / 30), al = t > WZ.MET_HIT ? Math.max(0, 1 - (t - WZ.MET_HIT) / 15) : 1;
    _wzCircle(G.tx, cy, 110 * u, 'earth', k, tick * 0.03, true, al); _wzCircle(G.tx, cy, 78 * u, 'fire', k, -tick * 0.05, true, al);
    if (t >= WZ.MET_LOCK && t < WZ.MET_HIT) { const k2 = Math.pow((t - WZ.MET_LOCK) / (WZ.MET_HIT - WZ.MET_LOCK), 1.7), sd = G.side || 1, x0 = G.tx + sd * 230 * u, y0 = -110 * u, x = x0 + (G.tx - x0) * k2, y = y0 + (G.ty - y0) * k2, r = 44 * u;   // ☄️ khối đá rực rơi chéo, TĂNG TỐC
      const dl = Math.hypot(G.tx - x0, G.ty - y0) || 1, dx = (G.tx - x0) / dl, dy = (G.ty - y0) / dl;
      ctx.save(); ctx.globalAlpha = 0.35 + 0.4 * k2; ctx.fillStyle = 'rgba(12,4,2,1)'; ctx.beginPath(); ctx.ellipse(G.tx, G.ty + 18 * u, r * (0.4 + 1.1 * k2), r * (0.15 + 0.4 * k2), 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();   // bóng đổ trên sàn to dần
      _wzFlame(x, y, dx, dy, (120 + 110 * k2) * u, r * 1.25, t);
      _wzRock(x, y, r, t * 0.15, 1, null);
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r * 0.92, 0, Math.PI * 2); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,110,30,0.55)';   // mặt đá đón gió bị nung đỏ
      ctx.beginPath(); ctx.arc(x + dx * r * 0.5, y + dy * r * 0.5, r * 0.85, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } }
  if (G.combo === 'water+water' && G.front != null) _wzWaveDraw(G);
  if (G.combo === 'boulders' && t < 40) _wzRockForm(f, G.shards, t / 40);
  if (G.combo === 'earth+earth' && t < WZ.YS_SLAM) { const k = Math.min(1, t / 30); ctx.save(); ctx.globalCompositeOperation = 'lighter'; _wzOrb(f.x, f.y - f.size * 2.3, (6 + 3 * Math.sin(t * 0.3)) * u * k, [255, 245, 200], 0.9, 0.4); ctx.restore(); } }
// 🌊 SÓNG THẦN (làm lại 10/12): bức sóng tô PHẲNG 3 tông xanh (nhìn xuyên thấy meme) + mép sóng VIỀN MỰC + hàng NGỌN SÓNG CUỘN trắng dọc mép + bọt + giọt văng — vẽ trên 2
// 🌊 SÓNG THẦN (làm lại 10/12): 3 dải xanh tô PHẲNG bám theo mép sóng gợn (nhìn xuyên thấy meme) + BỜM BỌT trắng răng cưa viền mực ở mép + giọt văng — khoanh trong sàn, vẽ trên 2
function _wzWaveDraw(G) { const u = _wzU(), x = G.front, d = G.dir, tt = tick - tick % 2, N = 40;
  const ex = (off, amp, ph) => { const P = []; for (let i = 0; i <= N; i++) { const y = H * i / N; P.push([x - d * off + d * (Math.sin(y * 0.024 + tt * 0.22 + ph) * amp + Math.sin(y * 0.059 - tt * 0.15 + ph) * amp * 0.5) * u, y]); } return P; };
  const strip = (A, B, col, a) => { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); A.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); for (let i = B.length - 1; i >= 0; i--) ctx.lineTo(B[i][0], B[i][1]); ctx.closePath(); ctx.fill(); };
  const back = Math.min(260 * u, Math.abs(x - G.wx0) + 40 * u), F0 = ex(0, 9, 0);
  ctx.save(); _wzFloorClip(); ctx.clip(); ctx.lineJoin = 'round';
  strip(F0, ex(back, 16, 2.1), '#1a56a6', 0.5); strip(F0, ex(Math.min(back, 100 * u), 13, 1.1), '#2d86d8', 0.62); strip(F0, ex(Math.min(back, 38 * u), 10, 0.4), '#79cff8', 0.8);
  const crest = F0.map(([px, py], i) => [px + d * (3 + 9 * Math.abs(Math.sin(i * 1.9 + Math.floor(tt / 4) * 0.7)) + 4 * _wzH(i, Math.floor(tt / 4))) * u, py]);   // bờm bọt răng cưa
  ctx.globalAlpha = 1; ctx.fillStyle = '#f4fcff'; ctx.beginPath(); crest.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); const IN = ex(13 * u, 9, 0); for (let i = IN.length - 1; i >= 0; i--) ctx.lineTo(IN[i][0], IN[i][1]); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(10,30,70,0.9)'; ctx.lineWidth = 2.2 * u; ctx.beginPath(); crest.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke();
  ctx.fillStyle = '#e9f8ff'; ctx.globalAlpha = 0.8;   // vệt bọt trôi phía sau
  for (let i = 0; i < 14; i++) { const y = _wzH(i, 41) * H, o = (30 + 70 * _wzH(i, 42)) * u, w = (8 + 14 * _wzH(i, 43)) * u; if (o > back) continue; const px = F0[Math.round(y / H * N)][0] - d * o; ctx.beginPath(); ctx.ellipse(px, y, w, w * 0.3, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.lineWidth = 1.2 * u; for (let i = 0; i < 14; i++) { const y = _wzH(i, 3) * H, s2 = ((tt * 0.06 + _wzH(i, 4)) % 1), r = (2 + 3 * (1 - s2)) * u, px = crest[Math.round(y / H * N)][0] + d * (8 + s2 * 36) * u;   // giọt văng phía trước
    ctx.globalAlpha = 1 - s2; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px, y - s2 * 18 * u, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  ctx.restore(); }
// 🫧 bong bóng sôi: sheet Blender LẶP (bub_c nguội xanh → bub_h sôi hồng, đổi dần), nở ra khi bọc, nhấc lên, rung mạnh dần trước khi nổ
function _wzBubHeat(b) { return Math.max(0, Math.min(1, (b.t - WZ.BUB_FORM - 16) / (WZ.BUB_HOLD - 30))); }
function _wzBubLiftOf(b) { if (!b.held) return 0; const k = _wzEase(Math.max(0, Math.min(1, (b.t - WZ.BUB_FORM) / WZ.BUB_LIFT))); return k * (b.s * 0.7 + Math.sin((b.t - WZ.BUB_FORM) * 0.09) * b.R * 0.07); }   // nhấc lên rồi TRÔI bồng bềnh lên xuống
function _wzBubLift(o) { const b = o && o._wzBub; return b ? _wzBubLiftOf(b) : 0; }   // game.js: đẩy thân lên khi vẽ
function _wzBubDraw(b) { const c = WZ_SH.bub_c.im, h = WZ_SH.bub_h.im; if (!_wzOk(c) || !_wzOk(h)) return;
  const u = _wzU(), heat = _wzBubHeat(b), fk = Math.min(1, b.t / WZ.BUB_FORM), grow = fk < 1 ? _wzEase(fk) * (1 + 0.12 * Math.sin(fk * Math.PI)) : 1,
    shk = heat > 0.55 ? Math.pow((heat - 0.55) / 0.45, 2) * 3.5 * u : 0, jx = (_wzH(tick, 3) - 0.5) * 2 * shk, jy = (_wzH(3, tick) - 0.5) * 2 * shk,
    D = 3 * b.R / 0.92 * grow, x = b.x + jx, y = b.cy0 - _wzBubLiftOf(b) + jy, px = c.naturalWidth / 7;   // cầu Blender: bán kính ≈ 0.92 đv
  const rr = D * 0.307;   // bán kính khối nước trên màn (0.92 / 3 ô)
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.85 * Math.min(1, fk * 1.5); ctx.fillStyle = '#6fb8ff'; ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill(); ctx.restore();   // NHUỘM XANH meme bên trong (meme trắng không bị cộng sáng trắng xoá)
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const fr = (im, sp, a) => { if (a <= 0.01) return; const i = Math.floor(tick / sp) % 16; ctx.globalAlpha = a; ctx.drawImage(im, (i % 7) * px, Math.floor(i / 7) * px, px, px, x - D / 2, y - D * 0.523, D, D); };
  fr(c, 2, 0.42 * (1 - heat)); fr(h, heat > 0.6 ? 1 : 2, 0.5 * heat);
  ctx.restore();
  if (b.held && b.t > WZ.BUB_FORM) { const k = Math.min(1, (b.t - WZ.BUB_FORM) / WZ.BUB_LIFT); ctx.save(); ctx.globalAlpha = 0.25 * k; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(b.x, b.y + b.s * 0.95, b.s * (0.9 - 0.2 * k), b.s * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } }   // bóng đổ trên sàn (đang lơ lửng)
function _wzMudSink(o) { const M = wzMud; if (!M || o.dead || o._wzBub || o.team === M.f.team || !fighters.includes(o)) return 0; return Math.max(0, Math.min(1, (M.t - WZ.MUD_GROW * 0.6) / 18)) * Math.min(1, (M.T - M.t) / 40); }   // 0..1 độ lún (lún dần khi bùn tới, ngoi lên khi bùn tan)
// 🟤 vành bùn ôm quanh chỗ thân lún: elip bùn viền mực + gờ sáng ướt + gợn bùn lan (phủ đúng mép cắt thân)
function _wzMudRim(o) { const u = _wzU(), k = _wzMudSink(o); if (k <= 0.001) return; const s = o._wzMudS || o.size, y = o._wzMudLy, x = o.x, rx = s * 1.05, ry = s * 0.3, tt = tick - tick % 2;
  ctx.save(); ctx.globalAlpha = Math.min(1, k * 2); ctx.lineWidth = 2 * u; ctx.strokeStyle = '#2e1c10';
  ctx.fillStyle = '#5e3f2a'; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const an = i / 20 * Math.PI * 2, w = 1 + 0.08 * Math.sin(an * 4 + tt * 0.15), px = x + Math.cos(an) * rx * w, py = y + Math.sin(an) * ry * w; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7d5638'; ctx.beginPath(); ctx.ellipse(x, y + ry * 0.15, rx * 0.72, ry * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(245,215,180,0.75)'; ctx.lineWidth = 2.2 * u; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(x, y, rx * 0.86, ry * 0.7, 0, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
  const ph = (tt * 0.02) % 1, r2 = rx * (1.1 + 0.25 * ph); ctx.strokeStyle = 'rgba(46,28,16,' + (0.5 * (1 - ph)) + ')'; ctx.lineWidth = 1.4 * u; ctx.beginPath(); ctx.ellipse(x, y, r2, r2 * 0.29, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore(); }
function _wzMudFeetOld(o) { const u = _wzU(), y = o.y + o.size * 0.95, a = Math.min(1, (wzMud.T - wzMud.t) / 40);
  ctx.save(); ctx.globalAlpha = 0.85 * a; ctx.fillStyle = '#4a3324'; ctx.beginPath(); ctx.ellipse(o.x, y, o.size * 0.95, o.size * 0.32, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(160,125,95,0.6)'; ctx.beginPath(); ctx.ellipse(o.x - o.size * 0.3, y - o.size * 0.08, o.size * 0.25, o.size * 0.07, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
function _wzFxDraw(q) { const u = _wzU(), k = q.t / q.T;
  if (q.k === 'dust') { ctx.save(); for (let i = 0; i < 7; i++) { const an = i * 0.9 + _wzH(i, q.y), d = (6 + 34 * _wzEase(k)) * u, r = (8 + 10 * k) * u; ctx.fillStyle = 'rgba(150,125,100,' + (0.45 * (1 - k)) + ')'; ctx.beginPath(); ctx.arc(q.x + Math.cos(an) * d, q.y + Math.sin(an) * d * 0.6, r, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
  if (q.k === 'sh') _wzShDraw(q);
  if (q.k === 'chunk') _wzShardDraw(q.i % WZ_SHARD_N, q.x, q.y - q.z, q.sz, q.rot, Math.min(1, (q.T - q.t) / 12));
  if (q.k === 'flash') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = _wzRgb(q.c, (q.a || 0.55) * (1 - k) * (1 - k)); ctx.fillRect(-W, -H, W * 3, H * 3); ctx.restore(); }
  if (q.k === 'beam') { const k1 = Math.min(1, q.t / 8), k2 = q.t > 9 ? (q.t - 9) / (q.T - 9) : 0, w = (3 + 20 * _wzEase(k1)) * u * (1 + 1.4 * k2), a = 1 - k2;   // ⚡ cột sáng Megumin: hẹp → phình, cel 2 tông
    if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#ff7a2a'; ctx.fillRect(q.x - w, q.y0, w * 2, q.y1 - q.y0); ctx.fillStyle = '#fff6dc'; ctx.fillRect(q.x - w * 0.45, q.y0, w * 0.9, q.y1 - q.y0); ctx.restore(); } }
  if (q.k === 'glob') { const a = q.land ? Math.max(0, 1 - (q.t - q.land) / 14) : 1, sq = q.land ? 1 + (q.t - q.land) * 0.08 : 1; if (a <= 0) return;   // bãi bùn văng: bay (viền mực) → bẹt ra
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#6e4a32'; ctx.strokeStyle = '#2e1c10'; ctx.lineWidth = 1.8 * u; ctx.beginPath(); ctx.ellipse(q.x, q.y - q.z, q.r * sq, q.r * (q.land ? 0.4 : 0.8) , 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,230,200,0.75)'; ctx.beginPath(); ctx.ellipse(q.x - q.r * 0.3, q.y - q.z - q.r * 0.25, q.r * 0.3, q.r * 0.15, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } }
// ✦ TUNG PHÉP TO: ấn phép ĐỨNG (sheet Blender cast_<nguyên tố>) bung ở đầu gậy; thân đẩy gậy tới (_wzPose)
function _wzTip(f) { const P = _wzPaw(f); return { x: P.x, y: P.y - f.size * 0.95 }; }
function _wzRelease(f, G, c) { const P = _wzTip(f);
  G.rel = G.t; addShake(7, 6);
  _wzSh('cast_' + (WZ_CAST_PAL[G.combo] || 'gold'), P.x, P.y, f.size * 1.3, { cast: true }); }
function _wzSh(s, x, y, U, o) { const fr = (o && o.fr) || 2; wzFx.push(Object.assign({ k: 'sh', s, x, y, U, t: 0, T: WZ_SH[s].n * fr, fr }, o || {})); }
function _wzShDraw(q) { const S = WZ_SH[q.s], im = S && S.im; if (!_wzOk(im)) return; const i = Math.floor(q.t / q.fr); if (i >= S.n) return;
  const px = im.naturalWidth / 7, D = 3 * q.U, ay = q.ay || (q.cast ? 0.523 : 0.75);
  ctx.save(); if (!S.a) ctx.globalCompositeOperation = 'lighter'; ctx.translate(q.x, q.y); if (q.rot) ctx.rotate(q.rot); if (q.flip) ctx.scale(-1, 1);   // S.a = sheet nền trong suốt → vẽ thường
  ctx.drawImage(im, (i % 7) * px, Math.floor(i / 7) * px, px, px, -D / 2, -D * ay, D, D); ctx.restore(); }
// 🔘 vòng sóng chấn trên MẶT SÀN (lớp sàn): phóng nhanh rồi chậm, dải màu nguyên tố + chỉ trắng
function _wzRingDraw(q) { const u = _wzU(), k = q.t / q.T, e = 1 - Math.pow(1 - k, 3), r = q.R * (0.15 + 0.85 * e), a = 1 - k;
  ctx.save(); ctx.lineWidth = q.R * 0.08 * (1 - k * 0.7); ctx.strokeStyle = _wzRgb(q.c, 0.8 * a); ctx.beginPath(); ctx.ellipse(q.x, q.y, r, r * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 2 * u; ctx.strokeStyle = 'rgba(255,255,255,' + a + ')'; ctx.beginPath(); ctx.ellipse(q.x, q.y, r * 0.96, r * 0.96 * 0.42, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
// 🔥 lõi lửa tụ (cel 4 tông phẳng, nhấp nháy trên 2)
function _wzCore(x, y, r, t) { const fl = 1 + 0.08 * Math.sin((t - t % 2) * 1.3); ctx.save();
  for (const [c, s] of [['rgba(60,15,5,0.9)', 1.18], ['#ff6a1a', 1], ['#ffc23a', 0.72], ['#fffbe6', 0.45]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r * s * fl, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore(); }
// ☄️ đuôi lửa thiên thạch: 4 lớp cel (đỏ viền mực → cam → vàng → trắng), mép răng cưa đổi trên 2
function _wzFlame(x, y, dx, dy, L, Wd, t) { const tt = t - t % 2, nx = -dy, ny = dx, N = 14, u = _wzU();
  const layer = (sc, col, ink) => { const pts = [], L2 = L * sc, W2 = Wd * sc;
    for (const side of [1, -1]) for (let j = 0; j <= N; j++) { const i = side > 0 ? j : N - j, s = i / N, w = W2 * Math.pow(1 - s, 0.8) * (1 + 0.3 * (_wzH(i * 2 + (side > 0 ? 0 : 1), Math.floor(tt / 2)) - 0.5)) * (i % 2 ? 0.82 : 1.1);
      pts.push([x - dx * L2 * s + nx * w * side, y - dy * L2 * s + ny * w * side]); }
    ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath(); ctx.fill(); if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = 2.2 * u; ctx.lineJoin = 'round'; ctx.stroke(); } };
  ctx.save(); layer(1, '#c4281a', 'rgba(40,8,4,0.9)'); layer(0.74, '#ff7a1c'); layer(0.48, '#ffd760'); layer(0.24, '#fffbe6'); ctx.restore(); }
// 🩸 vụ nổ / cột hơi phủ lên đầu meme → vẽ lại thanh máu + hồi chiêu NỔI trên (luật thanh máu không biến mất)
function _wzHpTop() { if (_duoHudOn()) return;
  for (const o of fighters) { const hb = o._hbLast; if (!hb || o.dead || o._dpGone || o._mwErased) continue;   // (đã bị Kamui hút đi / xoá khỏi trận: không vẽ thanh máu treo lơ lửng)
    _hpBarPaint(hb.x, hb.hy, hb.bw, hb.h, { hp: Math.max(0, o.hp), max: o.maxHp, trail: Math.max(o.hp, o._hpTrail || o.hp), num: hb.n, sh: o._wzShield || 0, ncol: (o._wzShield || 0) > 0 ? '#bbdefb' : '#ffffff', col: (typeof ffa3Ctx !== 'undefined' && ffa3Ctx) ? _teamColor(o.team) : _hpCol(Math.max(0, o.hp) / o.maxHp) });
    if (typeof _cdPaint === 'function') _cdPaint(o, hb.x - hb.bw / 2, hb.hy + hb.h + hb.h * 0.45, hb.bw); } }

// khung ảnh: niệm phép / hoà ngọc / phép to → khung giơ gậy
function _wzFrame(f) { return _wzBusy(f) && _wzOk(WZ_IMG.cast) ? WZ_IMG.cast : WZ_IMG.idle; }
// 🤸 động tác thân: lúc niệm hơi ngả ra sau rồi dồn tới khi phép bay ra (chân giữ trên sàn)
function _wzPose(f) { const B = f._wz; if (!B) return null; const fc = _wzFace(f);
  if (B.cast) { const k = B.cast.t / B.cast.T; const lean = k < 0.85 ? -0.06 * _wzEase(k / 0.85) : -0.06 + 0.14 * ((k - 0.85) / 0.15); return [1, 1 + 0.02 * Math.sin(k * Math.PI), 0, 0, lean * fc]; }
  if (B.big && B.big.combo !== 'earth+earth' && B.big.rel != null) { const d = B.big.t - B.big.rel, k = d < 3 ? d / 3 : Math.max(0, 1 - (d - 6) / 14);   // tung phép: dồn người, gậy đẩy tới 3 nhịp, giữ, hồi dần
    if (k > 0) return [1 + 0.04 * k, 1 - 0.05 * k, 0, 2 * k * _wzU(), 0.12 * k * fc]; }
  if (B.big && B.big.combo === 'earth+earth') { const t = B.big.t;   // lúc hô: ngả người lấy đà · "PASS!": CHƯỞNG — thân dồn xuống chúi tới (nhanh 4 nhịp), giữ rồi hồi dần
    if (t < WZ.YS_SLAM - 6) return [1, 1 + 0.03 * Math.min(1, t / 30), 0, 0, -0.07 * Math.min(1, t / 30) * fc];
    if (t < WZ.YS_SLAM) { const k = (t - (WZ.YS_SLAM - 6)) / 6; return [1, 1.03 + 0.03 * k, 0, -2 * k * _wzU(), (-0.07 - 0.04 * k) * fc]; }
    const d = t - WZ.YS_SLAM, k = d < 4 ? d / 4 : Math.max(0, 1 - (d - 10) / 18); return [1 + 0.07 * k, 1 - 0.12 * k, 0, 5 * k * _wzU(), (0.16 * k) * fc]; }
  return null; }

// 🕳️ (anh 12/12) vực YSNP = LỖ SÀN thật: lớp sàn + viền chừa đúng đa giác vực → canvas nền phía sau tự lộ ra (không tô nền giả)
function _wzFloorHoles() { let any = false; for (const C of wzChasms) { const P = C.hole; if (!P || P.length < 3) continue;   // gọi từ _floorHoleClip (js/game.js)
  ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); any = true; } return any; }
