// ==================== 😿🌑 DEPRESSED CAT — KẾT LIỄU 2 "CHIBAKU TENSEI" (anh 09/12, làm lại 10/12) ====================
// Đủ 5 stack trầm cảm: 50% Shinra Tensei (cũ, game.js) · 50% Chibaku Tensei (file này) — chỉ khi còn ĐÚNG 1 địch (trận đông → Shinra).
// Ép chiêu khi quay: window.DP_FIN = 'cb' | 'ps'.   Mẫu: YouTube rKPZFRAOfIo (khối cầu to, bụi quanh, thỉnh thoảng đá rơi).
// Trình tự (anh 10/12):
//  ① cắt nhanh ~0.5s: màn tối, CẶP MẮT RINNEGAN mở ra (cắt từ ảnh Pain) — không cutscene dài
//  ② Depressed Cat (dạng Pain) bay lên LƠ LỬNG ở góc trên · toả 1 LẦN aura → sóng quét vỡ TAN HẾT sàn (mảng bay ra, lật lộ mặt dưới
//     là ĐẤT ĐÁ), mây mưa tan sạch, địch bị chấn NẰM NGANG xuống đất (khống chế cứng → đứng 1 khung). Nền chỗ sàn mất = trời TỐI như ngoài sân.
//  ③ SAU ĐÓ mới hiện chữ mực "Chibaku Tensei" + giọng hô · lõi đen bay tới, hút địch vào giữa
//  ④ từng mảng sàn bị kéo lên lấp vào → khối cầu ĐÁ RẤT TO (bán kính 1/3 bề ngang sân, dựng sẵn bằng Blender: tools/blender/cb_sphere.py)
//  ⑤ ép chặt → địch chết · khối cầu treo lại tới hết trận: vành bụi quanh + đá vụn rơi (khung lặp Blender)
// Đồng hồ: performance.now() (cùng kiểu Shinra — render-match dùng đồng hồ ảo).
const CB_T = { eye: 520, open0: 70, open1: 230, rise0: 520, rise1: 800, burst: 820, ringV: 2.4, text: 1300, textOut: 3000, core0: 1450, core1: 1750, grab0: 1600, grab1: 2000, pull0: 1850, pull1: 3700, seal: 3850, kill: 4050, end: 4550 };
const CB_R = 0.33;   // bán kính khối cầu / bề ngang sân (quả đá phong ấn phải RẤT to so với sàn)
const CB_SH = { n: 24, cols: 7 };
const CB_BUILD = new Image(); CB_BUILD.src = 'assets/img/depressedcat/CB_BUILD.webp';   // 24 khung: lõi đen → mảng đá bay vào thành khối cầu (RGBA, vẽ thường)
const CB_LOOP = new Image(); CB_LOOP.src = 'assets/img/depressedcat/CB_LOOP.webp';     // 24 khung lặp: vành bụi + đá vụn rơi
// 🧩 (anh 11/12 "đá vào phần nào phải che luôn phần đấy, lắp chuẩn") khối cầu ghép theo CỤM: mỗi mảng sàn bay tới ĐÚNG chỗ 1 cụm trên cầu, tới nơi cụm Blender hiện ra khớp chỗ đó.
//   CB_BUILDF = cùng 24 khung nhưng CHỈ vỏ nửa trước → vẽ ĐÈ lên địch: cụm tới đâu che địch tới đó (không mờ dần cả quả như trước).
//   CB_GRP = [khung hiện, x, y, bán kính (đơn vị = bán kính cầu, y xuống), nửa trước?] — cb_sphere.py --mode build xuất ra cb_build_groups.json
const CB_BUILDF = new Image(); CB_BUILDF.src = 'assets/img/depressedcat/CB_BUILDF.webp';
const CB_GRP = /*GRP*/[[2,0.582,-0.742,0.324,0],[2,-0.441,-0.31,0.418,0],[3,-0.517,-0.835,0.13,1],[3,0.574,-0.658,0.412,1],[4,0.543,0.475,0.222,1],[4,0.165,-0.078,0.354,0],[5,-0.09,-0.965,0.13,0],[5,0.364,0.084,0.376,1],[6,0.715,-0.158,0.13,1],[6,-0.434,0.342,0.13,1],[7,0.882,-0.172,0.361,0],[7,-0.067,0.185,0.423,1],[8,0.95,-0.126,0.353,1],[8,0.147,-0.861,0.228,0],[9,0.807,0.22,0.13,1],[9,0.2,-0.499,0.363,1],[10,-0.648,0.084,0.471,0],[10,-0.503,-0.338,0.439,1],[11,-0.751,-0.61,0.213,1],[11,0.281,0.77,0.378,1],[12,-0.396,0.876,0.207,0],[12,-0.846,-0.425,0.13,1],[13,0.799,-0.367,0.13,1],[13,0.622,-0.011,0.259,0],[14,-0.412,-0.798,0.291,0],[14,-0.166,-0.745,0.274,1],[15,0.516,0.437,0.415,0],[15,-0.805,0.477,0.448,1],[16,0.155,0.93,0.427,0],[16,-0.712,0.673,0.13,0],[17,0.857,0.403,0.322,0],[17,-0.258,-0.913,0.218,1],[18,-0.943,-0.138,0.382,0],[18,0.167,-0.952,0.215,1],[19,-0.001,0.696,0.395,0],[19,-0.356,0.716,0.484,1],[20,-0.591,0.543,0.331,0],[20,-0.805,-0.073,0.339,1],[21,0.454,-0.516,0.416,0],[22,-0.25,-0.59,0.224,0]];
// ⚔️ KÈO ĐỊNH MỆNH Depressed × Giant Friend (anh 10/12, docs/notes/keo-dinh-menh.md): gặp Giant Friend thì kết liễu LUÔN là Chibaku, phong ấn TO hơn thường (~75% bề ngang màn, không tràn màn),
//   nhốt xong KHÔNG kết trận ngay: Giant Friend GẦM trong phong ấn (sóng đỏ gợn nước bóp méo) → phong ấn nứt rực đỏ → 8 đuôi xúc tu đâm xuyên vươn ra → mảng trước vỡ
//   lộ NỬA MẶT dạng 3 (mắt vàng + hàm răng) → KAMUI hút cả Depressed Cat lẫn phong ấn đi → hết trận (Depressed thắng). Khung Blender: cb_sphere.py --mode gf → CB_GF.webp (6 cột, ô = 6 × bán kính).
const CB_GFI = new Image(); CB_GFI.src = 'assets/img/depressedcat/CB_GF.webp';
const CB_GFT = { roar: 4850, trem: 1300, fr: 100, loop0: 14, loopN: 10, kamui: 7850, kT: 1330, gone: 9250, end: 9450 };   // (anh 10/12) nhốt xong YÊN ~1s → chấn động 1.3s (gầm, sóng đỏ, khối cầu rung) → XONG chấn mới đâm đuôi (+ Pain theme)   // ms · fr = ms/khung sheet · 14 khung đầu chạy 1 lần, 10 khung sau lặp
const CB_R_GF = 0.45;   // (anh 10/12 "đừng to quá vượt màn") phong ấn ~75% bề ngang màn (máy lùi 0.84); chóp đuôi xúc tu được thò ra mép
let cbCine = null, cbAfter = null, _cbInkCv = null, _cbRockCv = null;
// 🔇 (anh 10/12) từ lúc CHẤN (aura toả) cả trận câm, CHỈ còn tiếng của chiêu này: playSample chặn mọi tiếng không phát qua _cbSnd
var cbHush = false, cbSndOn = false;
function _cbSnd(k, v, d, r) { cbSndOn = true; try { return playSample(k, v, d, r); } finally { cbSndOn = false; } }
function _cbDo(fn) { cbSndOn = true; try { return fn(); } finally { cbSndOn = false; } }
function _cbReset() { if (cbCine && cbCine.e) { cbCine.e._cbHeld = false; cbCine.e._cbLay = null; cbCine.e._cbHide = false; } cbCine = null; cbAfter = null; cbHush = false; cbSndOn = false; }
const _cbH = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const _cbE = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const _cbC = k => Math.max(0, Math.min(1, k));

function _dpPickFin(f) { const w = typeof window !== 'undefined' ? window.DP_FIN : null; if (w === 'cb' || w === 'ps') return w;
  if (f && fighters.some(o => o.type === 'friendeldritch' && o.team !== f.team && !o.dead)) return 'cb';   // ⚔️ kèo định mệnh: gặp Giant Friend luôn Chibaku
  // if (f && fighters.some(o => o.type === 'chillguy' && o.team !== f.team && !o.dead)) return 'ps';   // (TẮT anh 20/12 tối)   // ⚔️ kèo định mệnh (anh 20/12): gặp Chill Guy luôn Shinra (js/chilldp.js)
  return Math.random() < 0.5 ? 'cb' : 'ps'; }
function _dpFinGo(f) { if (f._dpFin === 'cb' && _cbStart(f)) return; _psStart(f); }

function _cbStart(f) { if (cbCine || psCine) return false;
  const foes = fighters.filter(o => o.team !== f.team && !o.dead); if (foes.length !== 1 || typeof d3 === 'undefined' || !d3.Delaunay) return false;
  const e = foes[0], gf = e.type === 'friendeldritch', R = W * (gf ? CB_R_GF : CB_R), side = f.x >= W / 2 ? 1 : -1;
  const cs = gf ? { x: W / 2, y: H * 0.62 } : { x: W / 2 - side * W * 0.1, y: H * 0.52 }, fl = gf ? { x: W / 2 + side * W * 0.36, y: H * 0.2 } : { x: W / 2 + side * W * 0.36, y: H * 0.2 };   // kèo Giant Friend: cầu giữa, Depressed lên góc trên (ngoài vòng cầu)   // khối cầu lệch về phía địch · Depressed Cat bay lên góc trên phía mình (không bị khối cầu che)
  cbCine = { f, e, gf, t0: performance.now(), x0: f.x, y0: f.y, fl, ex0: e.x, ey0: e.y, cs, R, cells: null, snd: {}, sd: (tick * 7 + 3) % 97, nLift: 0, nArr: 0,
    tHitE: CB_T.burst + Math.hypot(e.x - fl.x, e.y - fl.y) / CB_T.ringV };
  if (gf && e._feBomb) { if (e._feBomb.S0) e.size = e._feBomb.S0; e._feBomb = null; }   // (anh 10/12) Giant Friend đang tụ bom → huỷ ngay (không còn tay thò ra ngoài phong ấn)
  battleFreezeTimer = Math.max(battleFreezeTimer, 3);
  return true; }
function _cbClearWx() { try { dpWx.cloud = 0; dpWx.rain = 0; dpWx.storm = 0; dpWx.bolt = null; dpWx.flash = null; dpRainK = 0; dpRipples.length = 0; } catch (err) {} }   // ☁️ aura thổi tan sạch mây mưa (giữ tan tới hết trận)

function _cbTick() { const q = cbCine, T = CB_T;
  if (!q) { if (cbAfter) { _cbClearWx(); const F = cbAfter.f; if (F && !F.dead) { F.x = cbAfter.fl.x; F.y = cbAfter.fl.y; F.vx = F.vy = 0; if (cbAfter.gone) { F._dpGone = true; F._dpSuck = 1; } } } return; }   // thắng xong vẫn lơ lửng tại chỗ
  const ms = performance.now() - q.t0, f = q.f, e = q.e;
  if (!f || f.dead) { if (e) { e._cbHeld = false; e._cbLay = null; } cbCine = null; battleFreezeTimer = 0; return; }
  battleFreezeTimer = Math.max(battleFreezeTimer, 3);
  if (typeof feClaws !== 'undefined') for (let k = feClaws.length - 1; k >= 0; k--) if (feClaws[k].owner !== f) feClaws.splice(k, 1);   // 🖐️ (anh 11/12 "lỗi tay") tay bóng tối góc sân của địch: xoá MỖI nhịp (địch cập nhật sau Depressed trong cùng nhịp vẫn kịp vồ → tay kẹt lơ lửng tới hết video)
  const kr = _cbE((ms - T.rise0) / (T.rise1 - T.rise0)); f.x = q.x0 + (q.fl.x - q.x0) * kr; f.y = q.y0 + (q.fl.y - q.y0) * kr; f.vx = f.vy = 0;   // 🕊️ bay lên lơ lửng
  if (!q.snd.eye && ms >= T.open0) { q.snd.eye = 1; _cbSnd('dp_rinnegan', 0.9, 1.1); }
  if (!q.snd.rise && ms >= T.rise0) { q.snd.rise = 1; _cbSnd('se_aura', 0.7, 0.6); }
  if (!q.burst && ms >= T.burst) { q.burst = true; cbHush = true; for (const o of fighters) if (o !== f) _stopFighterSfx(o); _cbSnd('se_shockwave', 1.0, 1.2); _cbSnd('l2p_crack', 0.9, 0.9); _cbSnd('se_quake', 0.55, 1.6); addShake(8, 18); }   // 🔇 chấn: tắt hết tiếng khác
  if (q.burst) _cbClearWx();
  if (e && !e.dead) { e.vx = e.vy = 0;
    if (!e._cbHeld && q.burst && ms >= q.tHitE) { e._cbHeld = true; _cbSnd('hit_heavy', 0.7, 0.4); addShake(5, 8); }   // 💥 bị chấn: đứng hình 1 khung (anh 10/12: KHÔNG xoay nằm ngang nữa)
    const kg = _cbE((ms - T.grab0) / (T.grab1 - T.grab0)); e.x = q.ex0 + (q.cs.x - q.ex0) * kg; e.y = q.ey0 + (q.cs.y - e.size * 0.25 - q.ey0) * kg; }   // bị hút vào lõi (đứng 1 khung)
  if (!q.snd.text && ms >= T.text) { q.snd.text = 1; _cbDo(() => playPrioritySample('cb_chibaku', 2.4, 1, 1.6))   /* 🔊 (anh 11/12 "tiếng hô bé") 1.25 → 2.4 */; }
  if (!q.snd.core && ms >= T.core0) { q.snd.core = 1; _cbSnd('se_charge', 0.5, 0.6); }
  if (q.cells) { let nl = 0, na = 0; for (const c of q.cells) if (c.plate) { if (ms >= c.tl) nl++; if (ms >= c.ta) na++; }
    if (nl > q.nLift) { if (Math.floor(nl / 3) > Math.floor(q.nLift / 3)) _cbSnd('ep3_rock', 0.4, 0.35); q.nLift = nl; }   // mảng bị kéo lên: tiếng đá dồn như trống
    if (na > q.nArr) { for (let k = q.nArr + 1; k <= na; k++) { if (k % 2 === 0) _cbSnd(k % 4 === 0 ? 'cb_clack2' : 'cb_clack1', 1.5, 0.35); if (k % 6 === 0) { _cbSnd('se_rock_break', 0.35, 0.3); addShake(3, 5); } } q.nArr = na; } }   // 🪨 mảng đá đập vào khối cầu: tiếng ĐÁ VA ĐÁ dồn dập (anh 10/12)
  if (!q.snd.seal && ms >= T.seal) { q.snd.seal = 1; _cbSnd('cine_deep_impact', 1.0); _cbSnd('se_collapse', 0.7, 1.2); addShake(12, 12); if (q.gf && e) e._cbHide = true; }
  if (q.gf) { _cbGfTick(q, ms); return; }
  if (!q.killed && ms >= T.kill) { q.killed = true;
    if (e && !e.dead) { e._mwErased = true; _stopFighterSfx(e); _forceKill(e, f); if (!e.dead) { _dlGiet(e, f); e.hp = 0; e.dead = true; e._deathTick = tick; } }
    for (const arr of _hpSummonArrays()) for (const s2 of arr) if (s2 && !s2.dead && s2.team !== f.team) { _dlGiet(s2, f, true); s2.hp = 0; s2.dead = true; } }
  if (ms >= T.end) { if (e) e._cbHeld = false; cbAfter = { f, fl: q.fl, cs: q.cs, R: q.R, cells: q.cells, rect: q.rect, tbMax: q.tbMax, t0: q.t0 }; cbCine = null; battleFreezeTimer = 0; } }
// ⚔️ kèo Giant Friend: gầm trong phong ấn → nứt → đuôi đâm ra → lộ nửa mặt → Kamui hút cả 2 đi → hết trận
function _cbRoarSnd(v) { _cbSnd(AUDIO_SAMPLES.fr_titan_roar ? 'fr_titan_roar' : 'fe_roar', v); }   // 🔊 (anh 11/12 "tăng lên, bằng sound gầm cũ") gầm trong phong ấn = tiếng gầm CŨ fr_titan_roar, to (đo bản thử: gầm cũ chỉ −19 LUFS so với −9 lúc đánh)
function _cbGfTick(q, ms) { const G = CB_GFT, f = q.f, e = q.e, at = (k, t) => { if (!q.snd[k] && ms >= t) { q.snd[k] = 1; return true; } return false; };
  const T5 = G.roar + G.trem, fe = n => T5 + (n - 5) * G.fr;   // khung 5 của sheet = đuôi đâm xuyên (sau khi chấn động xong)
  if (at('roar', G.roar)) { _cbRoarSnd(2.8); addShake(10, 30); }   // ① chấn động: gầm trong phong ấn
  for (let i = 0; i < 7; i++) if (at('wv' + i, G.roar + i * 190)) { feWaves.push({ x: q.cs.x, y: q.cs.y, t: 0, T: 50, R0: q.R * 0.9, tier: 2, sd: tick, str: 1.4 }); if (i % 2) { _cbSnd('se_quake', 0.35, 0.5); addShake(7, 10); } }   // sóng âm ĐỎ gợn nước liên hồi + rung
  if (at('ten', T5)) { _cbSnd('cb_tentacle', 1.0); _cbSnd('se_rock_break', 0.8, 0.6); _cbSnd('cb_pain_theme', 0.85); addShake(12, 14); }   // ② đuôi đâm xuyên + Pain theme
  if (at('ten2', fe(8))) { _cbSnd('cb_tentacle', 0.75); _cbSnd('se_collapse', 0.5, 1.0); addShake(6, 10); }
  if (at('eye', fe(11))) { _cbSnd('se_rock_break', 0.8, 0.5); _cbSnd('cine_deep_impact', 0.7); addShake(8, 10); }   // ③ mảng trước vỡ: lộ nửa mặt
  if (at('kam', G.kamui)) { _cbDo(() => { _njKamuiAt(f.x, f.y, f.size * 1.5, 80, 1); _njKamuiAt(q.cs.x, q.cs.y, q.R * 0.8, 80, -1); }); _cbSnd('ep3_kamui', 1.0); }   // 🌀 Kamui hút cả Depressed lẫn phong ấn
  if (ms > G.kamui) { const u = (ms - G.kamui) / G.kT, p = _cbC((u - 0.12) / 0.5); f._dpSuck = p; q.sk = p; if (p >= 1) f._dpGone = true; }
  if (!q.killed && ms >= G.gone) { q.killed = true;
    if (e && !e.dead) { e._mwErased = true; _stopFighterSfx(e); _forceKill(e, f); if (!e.dead) { _dlGiet(e, f); e.hp = 0; e.dead = true; e._deathTick = tick; } }
    for (const arr of _hpSummonArrays()) for (const s2 of arr) if (s2 && !s2.dead && s2.team !== f.team) { _dlGiet(s2, f, true); s2.hp = 0; s2.dead = true; } }
  if (ms >= G.end) { if (e) e._cbHeld = false; cbAfter = { f, gf: true, gone: true, fl: q.fl, cs: q.cs, R: q.R, cells: q.cells, rect: q.rect, tbMax: q.tbMax, t0: q.t0 }; cbCine = null; battleFreezeTimer = 0; } }

// 🤕 tư thế nằm ngang (gọi trong lúc vẽ thân — game.js): [góc xoay, dời xuống]
function _cbLayPose(o) { const L = o._cbLay; if (!L) return null; const k = cbCine ? _cbE((performance.now() - cbCine.t0 - L.t0) / 130) : 1; return [L.dir * Math.PI / 2 * k, o.size * 0.25 * k]; }

// 🪨 vân đá mặt dưới mảng sàn (dựng 1 lần, lặp liền mép)
function _cbRock() { if (_cbRockCv) return _cbRockCv; const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), d = im.data;
  const vn = (x, y, s) => { const L = N / s, X = Math.floor(x / s), Y = Math.floor(y / s), fx = x / s - X, fy = y / s - Y, h = (a, b) => _cbH(((a % L) + L) % L + s * 3.1, ((b % L) + L) % L + s * 7.7);
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return (h(X, Y) * (1 - sx) + h(X + 1, Y) * sx) * (1 - sy) + (h(X, Y + 1) * (1 - sx) + h(X + 1, Y + 1) * sx) * sy; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = vn(x, y, 32) * 0.5 + vn(x, y, 16) * 0.3 + vn(x, y, 4) * 0.2; const sp = _cbH(x + 0.5, y + 0.5);
    if (sp > 0.975) v -= 0.25; else if (sp < 0.02) v += 0.15; v = Math.max(0, Math.min(1, v));
    const i = (y * N + x) * 4; d[i] = 50 + 80 * v; d[i + 1] = 43 + 71 * v; d[i + 2] = 38 + 62 * v; d[i + 3] = 255; }
  g.putImageData(im, 0, 0); return (_cbRockCv = c); }

// 📸 ngay trước lúc vỡ: chia CẢ đảo sàn (mặt sàn + đáy đá) thành mảng Voronoi · mỗi mảng 2 ảnh: mặt trên = ảnh sàn gốc, mặt dưới = đất đá
function _cbSnap(q) { const u = W / 480;
  if (!_floorCache) _floorCache = _floorBuild(); const F = _floorCache, em = (typeof _edgeM !== 'undefined' ? _edgeM : 0) + 4;
  const x0 = -Math.max(F.ML, em), y0 = -Math.max(F.MT, em), rw = W - 2 * x0, rh = H + F.MB - y0 + 4; q.rect = [x0, y0, rw, rh];
  const M = ctx.getTransform(), sc = Math.min(2, Math.hypot(M.a, M.b) || 1), rock = _cbRock();
  const NC = 7, NR = 8, pts = [];
  for (let j = 0; j < NR; j++) for (let i = 0; i < NC; i++) pts.push([x0 + rw * (i + 0.5 + (_cbH(i + q.sd, j) - 0.5) * 0.75) / NC, y0 + rh * (j + 0.5 + (_cbH(j + 9, i + q.sd) - 0.5) * 0.75) / NR]);
  const vor = d3.Delaunay.from(pts).voronoi([x0, y0, x0 + rw, y0 + rh]), bo = q.fl, ef = { x: q.ex0, y: q.ey0 + q.e.size * 0.9 };
  const inside = (P, x, y) => { let c = false; for (let k = 0, l = P.length - 1; k < P.length; l = k++) { const [xi, yi] = P[k], [xj, yj] = P[l]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const cells = [];
  pts.forEach((p, i) => { const poly = vor.cellPolygon(i); if (!poly) return; poly.pop();
    let A = 0, cx = 0, cy = 0; for (let k = 0; k < poly.length; k++) { const [ax, ay] = poly[k], [bx, by] = poly[(k + 1) % poly.length], cr = ax * by - bx * ay; A += cr; cx += (ax + bx) * cr; cy += (ay + by) * cr; }
    A /= 2; cx /= 6 * A; cy /= 6 * A;
    const xs = poly.map(v => v[0]), ys = poly.map(v => v[1]), bx0 = Math.min(...xs), by0 = Math.min(...ys), bw = Math.max(...xs) - bx0, bh = Math.max(...ys) - by0;
    const mk = () => { const cv = document.createElement('canvas'); cv.width = Math.max(2, Math.ceil(bw * sc)); cv.height = Math.max(2, Math.ceil(bh * sc)); const g = cv.getContext('2d');
      g.scale(sc, sc); g.translate(-bx0, -by0); g.beginPath(); _cbPolyG(g, poly); g.save(); g.clip(); return [cv, g]; };
    const [cv, g] = mk(); g.drawImage(F.c, -F.ML, -F.MT, W + F.ML * 2, H + F.MT + F.MB);
    if (typeof fdMarks !== 'undefined' && typeof _fdBake === 'function') for (const p of fdMarks) { const d = _fdBake(p); if (d) g.drawImage(d.c, d.x0, d.y0, d.dw, d.dh); }   // 🕳️ (11/12) hố vỡ sàn có sẵn (DEATH PUNCH…) nằm TRÊN mảng → bay theo mảng
    let fill = 0; try { const dd = g.getImageData(0, 0, cv.width, cv.height).data; let n = 0, t = 0; for (let k = 3; k < dd.length; k += 32) { t++; if (dd[k] > 200) n++; } fill = n / Math.max(1, t); } catch (err) { fill = 1; }
    const dx = cx - bo.x, dy = cy - bo.y, dl = Math.hypot(dx, dy) || 1, c = { poly, cx, cy, bx0, by0, bw, bh, tb: CB_T.burst + dl / CB_T.ringV, plate: fill >= 0.12, ux: dx / dl, uy: dy / dl, pr: Math.sqrt(Math.abs(A) / Math.PI) };
    g.restore();
    if (c.plate) { g.strokeStyle = 'rgba(20,12,18,0.75)'; g.lineWidth = 1.6 * u; g.lineJoin = 'round'; g.beginPath(); _cbPolyG(g, poly); g.stroke();
      const [cu, gu] = mk(); gu.fillStyle = gu.createPattern(rock, 'repeat'); gu.fillRect(bx0, by0, bw, bh);   // mặt dưới: đất đá
      gu.strokeStyle = 'rgba(0,0,0,0.5)'; gu.lineWidth = 7 * u; gu.beginPath(); _cbPolyG(gu, poly); gu.stroke();   // mép tối dần
      gu.strokeStyle = 'rgba(190,175,160,0.35)'; gu.lineWidth = 1.6 * u; gu.beginPath(); _cbPolyG(gu, poly, 1.2 * u, 1.2 * u); gu.stroke(); gu.restore();
      gu.strokeStyle = 'rgba(14,10,10,0.8)'; gu.lineWidth = 1.6 * u; gu.beginPath(); _cbPolyG(gu, poly); gu.stroke();
      c.cv = cv; c.cu = cu; c.side = 'rgb(56,47,41)';
      const h = k => _cbH(i + k * 13.7, q.sd + k);
      c.under = inside(poly, ef.x, ef.y);   // mảng dưới chân địch: gần như đứng yên (địch nằm trên nó)
      // đa số mảng lật hẳn (c.ph ≈ 2.1–3.6 rad) → lộ mặt dưới ĐẤT ĐÁ
      c.V = c.under ? 4 * u : (34 + 60 * h(1)) * u; c.lift = c.under ? 0 : (8 + 26 * h(2)) * u; c.r0 = c.under ? 0 : (h(3) - 0.5) * 1.6; c.rs = (h(4) - 0.5) * 0.0016;
      c.ph = c.under ? 0 : h(5) < 0.18 ? 0.5 : 2.1 + 1.5 * h(8); c.ps = c.under ? 0 : (h(6) - 0.5) * 0.004; c.ord = c.under ? -1 : h(7); }
    cells.push(c); });
  const fl = cells.filter(c => c.plate).sort((a, b) => (a.under ? 2 : a.ord) - (b.under ? 2 : b.ord)), N = fl.length || 1, span = CB_T.pull1 - CB_T.pull0 - 120;
  const tOf = fr => CB_T.pull0 + 120 + span * Math.pow(Math.max(0, fr) / (CB_SH.n - 1), 0.75);   // khung sheet dựng → ms (ngược công thức trong _cbSphere)
  const G = CB_GRP, fr = G.filter(g => g[4]), bk = G.filter(g => !g[4]), even = (A, n) => n >= A.length ? A.slice() : Array.from({ length: n }, (_, i) => A[Math.floor((i + 0.5) * A.length / n)]);
  const pick = even(fr, N).concat(even(bk, Math.max(0, N - fr.length))); while (G.length && pick.length < N) pick.push(G[pick.length % G.length]); pick.sort((a, b) => a[0] - b[0]);   // ưu tiên cụm NỬA TRƯỚC (che địch)
  fl.forEach((c, j) => { const g = pick[j];
    if (g) { c.ta = tOf(g[0]); c.ta0 = tOf(g[0] - 1); c.front = !!g[4]; c.tx = q.cs.x + g[1] * q.R; c.ty = q.cs.y + g[2] * q.R; c.sEnd = Math.max(0.12, Math.min(1.3, g[3] * q.R / Math.max(1, c.pr))); }
    else { c.ta = CB_T.pull0 + 120 + span * Math.pow((j + 1) / N, 0.75); c.ta0 = c.ta - 80; c.front = true; c.tx = q.cs.x; c.ty = q.cs.y; c.sEnd = 0.4; }
    c.tl = c.ta - (420 + 200 * _cbH(j, 3));
    if (c.under) { c.tl = Math.max(c.tl, CB_T.grab1 - 150); c.ta = Math.max(c.ta, c.tl + 380); c.ta0 = Math.min(c.ta0, c.ta - 60); }
    c.arc = (_cbH(j, 12) - 0.5) * 80 * u; });
  if (typeof fdMarks !== 'undefined') fdMarks.length = 0;   // sàn vỡ hết → hố cũ không còn treo lơ lửng (có lúc vẽ đè lên khối cầu)
  q.cells = cells; q.tbMax = Math.max(...cells.map(c => c.tb)); }
function _cbPolyG(g, P, dx, dy) { dx = dx || 0; dy = dy || 0; P.forEach((v, k) => k ? g.lineTo(v[0] + dx, v[1] + dy) : g.moveTo(v[0] + dx, v[1] + dy)); g.closePath(); }
function _cbPoly(P, dx, dy) { _cbPolyG(ctx, P, dx, dy); }
// trạng thái 1 mảng: vỡ ra trôi lơ lửng (đẩy theo sóng aura, xoay, lật dần) → bị kéo tăng tốc vào khối cầu, nhỏ dần rồi nhập vào
function _cbHover(c, ms) { const d = Math.max(0, ms - c.tb), e1 = 1 - Math.exp(-d / 300);
  return { x: c.cx + c.ux * (c.V * e1 + d * 0.004), y: c.cy + c.uy * (c.V * e1 + d * 0.004) - c.lift * e1, rot: c.r0 * e1 + c.rs * d, phi: c.ph * e1 + c.ps * d, s: 1, a: 1 }; }
function _cbState(c, ms) { if (ms < c.tb || ms >= c.ta) return null; if (ms < c.tl) return _cbHover(c, ms);
  const H0 = _cbHover(c, c.tl), k = (ms - c.tl) / (c.ta - c.tl), kf = 1 - Math.pow(1 - k, 2.4), nx = -(c.ty - H0.y), ny = c.tx - H0.x, nl = Math.hypot(nx, ny) || 1, ar = Math.sin(k * Math.PI) * c.arc;   // (anh 10/12) bay vào NHANH → CHẬM dần
  const pe = (2 * Math.round((H0.phi + 2.4 - Math.PI) / (2 * Math.PI)) + 1) * Math.PI;   // tới nơi: lật NGỬA MẶT ĐÁ (khớp màu cụm đá Blender), không đứng cạnh
  return { x: H0.x + (c.tx - H0.x) * kf + nx / nl * ar, y: H0.y + (c.ty - H0.y) * kf + ny / nl * ar, rot: H0.rot + kf * 1.2 * Math.sign(c.r0 || 1), phi: H0.phi + (pe - H0.phi) * kf, s: 1 - (1 - c.sEnd) * kf, a: ms > c.ta0 ? 1 - (ms - c.ta0) / Math.max(1, c.ta - c.ta0) : 1 }; }   // mờ đúng lúc cụm hiện ra (1 khung sheet)
function _cbPlate(c, S) { const u = W / 480, cp = Math.cos(S.phi), sp = Math.sin(S.phi), th = 11 * u * S.s;   // 1 mảng: bề dày đá (lộ theo độ lật) + mặt trên (sàn) / mặt dưới (đất đá)
  ctx.save(); if (S.a < 1) ctx.globalAlpha *= S.a; ctx.translate(S.x, S.y); ctx.rotate(S.rot);
  if (Math.abs(sp) > 0.04) { ctx.save(); ctx.translate(0, th * sp); ctx.scale(S.s, S.s * cp); ctx.translate(-c.cx, -c.cy); ctx.fillStyle = c.side; ctx.beginPath(); _cbPoly(c.poly); ctx.fill(); ctx.restore(); }
  if (Math.abs(cp) > 0.02) { ctx.scale(S.s, S.s * cp); ctx.translate(-c.cx, -c.cy); ctx.drawImage(cp >= 0 ? c.cv : c.cu, c.bx0, c.by0, c.bw, c.bh); }
  ctx.restore(); }

// 🌌 chỗ sàn đã vỡ: vẽ lại TRỜI + lớp tối y như ngoài sân (không sáng hơn), rồi vẽ lại tiêu đề + CTA
function _cbVoid(pathFn) { ctx.save(); ctx.beginPath(); pathFn(); ctx.clip(); ctx.setTransform(_ARENA_SS, 0, 0, _ARENA_SS, 0, 0); const vw = _viewW || W, vh = _viewH || H; _skyDraw(vw, vh); _skyLeanDim(vw, vh); ctx.restore(); }
function _cbBands(al) { if (al <= 0.01 || !_uiCache || !_uiBands || !(typeof _camActive === 'function' && _camActive())) return; const S = _ARENA_SS; ctx.save(); ctx.globalAlpha = al;
  _uiBands.forEach((b, i) => { if (i === 1 || (i === 0 && gcTitleBrk)) return; ctx.drawImage(_uiCache, (b.x + _uiOX) * S, (b.y + _uiOY) * S, b.w * S, b.h * S, b.x, b.y, b.w, b.h); }); ctx.restore(); }
const _cbTextK = ms => _cbE((ms - CB_T.text + 60) / 200) * (1 - _cbE((ms - CB_T.textOut) / 300));   // lúc chữ hiện: cả khung tối thêm như Shinra, tiêu đề + CTA chìm theo
function _cbDark(S, ms) { const T = CB_T; return cbCine ? 0.3 * _cbE((ms - T.burst) / 250) + 0.3 * _cbTextK(ms) : 0.3 * (1 - _cbE((ms - T.end) / 600)); }

// LỚP DƯỚI (trước nhân vật): nền tối chỗ sàn mất · mảng trôi lơ lửng · lõi đen · khối cầu
function _cbDrawUnder() { const q = cbCine, A = cbAfter; if (!q && !A) return; const S = q || A;
  if (q && !q.cells) { if (performance.now() - q.t0 < CB_T.burst - 60) return; _cbSnap(q); } if (!S.cells) return;
  const ms = performance.now() - S.t0, R0 = S.rect;
  if (ms >= CB_T.burst) {
    if (ms > S.tbMax) _cbVoid(() => ctx.rect(R0[0], R0[1], R0[2], R0[3])); else _cbVoid(() => { for (const c of S.cells) if (ms >= c.tb) _cbPoly(c.poly); });
    const dk = _cbDark(S, ms); if (dk > 0.01) _psFillScreen(`rgba(5,4,12,${dk})`);
    _cbBands(q ? 1 - _cbTextK(ms) : 1);
    for (const c of S.cells) if (c.plate && (ms < c.tl || !c.front)) { const st = _cbState(c, ms); if (st) _cbPlate(c, st); } }   // mảng bay vào cụm NỬA SAU: vẽ dưới (sau lưng địch + vỏ)
  if (q) { const f = q.f, fl = f._lastFacingLeft ? -1 : 1, hx = f.x + fl * f.size * 0.5, hy = f.y - f.size * 0.4, kf = _cbE((ms - CB_T.core0) / (CB_T.core1 - CB_T.core0)), u = W / 480;   // 🌑 lõi đen bay từ tay tới tâm
    if (ms >= CB_T.core0 && ms < CB_T.core1 + 160) { const x = hx + (S.cs.x - hx) * kf, y = hy + (S.cs.y - hy) * kf - Math.sin(kf * Math.PI) * 30 * u;
      _cbCore(x, y, 6 * u + (S.R * 0.34 - 6 * u) * kf, 1 - _cbC((ms - CB_T.core1) / 160)); } }
  _cbSphere(S, ms, 1); }
function _cbCore(x, y, r, a) { if (a <= 0.01) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';   // quầng trắng xanh bọc ngoài
  const g = ctx.createRadialGradient(x, y, r * 0.85, x, y, r * 1.9); g.addColorStop(0, `rgba(255,255,255,${0.9 * a})`); g.addColorStop(0.18, `rgba(210,225,255,${0.5 * a})`); g.addColorStop(1, 'rgba(160,180,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.9, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#050307'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
// 🪨 khối cầu Blender: khung dựng theo số mảng đã tới → ép (phình 6%) → khung lặp (bụi + đá rơi). a0 = độ đậm (lớp trên dùng để phủ dần lên địch)
function _cbSheet(img, i, x, y, D, cols) { cols = cols || CB_SH.cols; const px = img.naturalWidth / cols, c = i % cols, r = (i / cols) | 0; ctx.drawImage(img, c * px, r * px, px, px, x - D / 2, y - D / 2, D, D); }
function _cbSphere(S, ms, a0) { const T = CB_T; if (S.gone || ms < T.core1 || !CB_BUILD.naturalWidth || !CB_LOOP.naturalWidth || a0 <= 0.01) return;
  if (S.gf && ms >= CB_GFT.roar && CB_GFI.naturalWidth) { const G = CB_GFT, d = ms - G.roar, n = d < G.trem ? Math.min(4.99, d / G.trem * 5) : 5 + (d - G.trem) / G.fr, gi = n < G.loop0 ? Math.floor(n) : G.loop0 + Math.floor(n - G.loop0) % G.loopN, sk = S.sk || 0;   // chấn động: khung 0–4 (nứt rực) chạy chậm suốt 1.3s   // ⚔️ phong ấn vỡ (khung Blender gf)
    if (sk >= 1) return; ctx.save(); const jt = d < G.trem ? S.R * 0.035 * (0.4 + 0.6 * d / G.trem) : 0; ctx.translate(S.cs.x + (_cbH(Math.floor(ms / 33), 1) - 0.5) * 2 * jt, S.cs.y + (_cbH(Math.floor(ms / 33), 2) - 0.5) * 2 * jt);   // khối cầu RUNG bần bật lúc chấn động ctx.rotate(-sk * sk * 7); ctx.scale(1 - sk, 1 - sk); ctx.globalAlpha *= a0;   // bị Kamui hút: nhỏ dần + xoáy vào tâm
    _cbSheet(CB_GFI, gi, 0, 0, S.R * 6, 6); ctx.restore(); if (d > 120) return; }
  const ps = ms - T.seal, sp = ps < 0 ? 1 : ps < 140 ? 1 + 0.06 * Math.sin(ps / 140 * Math.PI / 2) : 1.06 - 0.06 * _cbE((ps - 140) / 260), D = S.R * 4 * sp, x = S.cs.x, y = S.cs.y;
  ctx.save(); const base = ctx.globalAlpha * a0, ain = _cbC((ms - T.core1) / 160);
  if (ps < 220) { const p = Math.pow(_cbC((ms - T.pull0 - 120) / (T.pull1 - T.pull0 - 120)), 1 / 0.75), fi = p * (CB_SH.n - 1), i0 = Math.floor(fi), fr = fi - i0;
    ctx.globalAlpha = base * ain; _cbSheet(CB_BUILD, i0, x, y, D);
    if (fr > 0.02 && i0 < CB_SH.n - 1) { ctx.globalAlpha = base * ain * fr; _cbSheet(CB_BUILD, i0 + 1, x, y, D); } }
  if (ps >= 0) { ctx.globalAlpha = base * _cbC(ps / 220); _cbSheet(CB_LOOP, Math.floor(ps / 83) % CB_SH.n, x, y, D); }
  ctx.restore(); }

function _cbSphereFront(S, ms) { const T = CB_T; if (!CB_BUILDF.naturalWidth) return; const D = S.R * 4, p = Math.pow(_cbC((ms - T.pull0 - 120) / (T.pull1 - T.pull0 - 120)), 1 / 0.75), fi = p * (CB_SH.n - 1), i0 = Math.floor(fi), fr = fi - i0;
  ctx.save(); _cbSheet(CB_BUILDF, i0, S.cs.x, S.cs.y, D); if (fr > 0.02 && i0 < CB_SH.n - 1) { ctx.globalAlpha *= fr; _cbSheet(CB_BUILDF, i0 + 1, S.cs.x, S.cs.y, D); } ctx.restore(); }
// LỚP TRÊN (sau nhân vật): khối cầu phủ dần lên địch · mảng đang bị kéo bay · sóng aura · chữ mực · cảnh mắt
function _cbDraw() { const q = cbCine, A = cbAfter; if (!q && !A) return; const S = q || A, ms = performance.now() - S.t0, T = CB_T, u = W / 480;
  if (S.cells) {
    if (q && ms >= T.core1 && !(q.gf && ms >= T.seal)) {   // 🧩 vỏ NỬA TRƯỚC đè lên địch: cụm đá tới đâu che địch tới đó (kín hẳn lúc ép)
      if (ms < T.seal) _cbSphereFront(S, ms); else { ctx.save(); ctx.beginPath(); ctx.arc(S.cs.x, S.cs.y, S.R * 0.97, 0, Math.PI * 2); ctx.clip(); _cbSphere(S, ms, 1); ctx.restore(); } }
    for (const c of S.cells) if (c.plate && c.front && ms >= c.tl) { const st = _cbState(c, ms); if (st) _cbPlate(c, st); } }
  if (q) {
    if (ms >= T.burst && ms < T.burst + 500) { const d = ms - T.burst, r = d * T.ringV, a = 1 - d / 500, o = q.fl;   // 💨 aura toả 1 lần: 1 vành sáng quét ra (sàn vỡ đúng lúc vành đi qua)
      ctx.save(); const g = ctx.createRadialGradient(o.x, o.y, Math.max(0, r - 70 * u), o.x, o.y, r + 16 * u); g.addColorStop(0, 'rgba(200,185,255,0)'); g.addColorStop(0.75, `rgba(225,215,255,${0.55 * a})`); g.addColorStop(0.9, `rgba(255,255,255,${0.8 * a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, o.y, r + 16 * u, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      if (d < 180) _psFillScreen(`rgba(235,228,255,${0.42 * (1 - d / 180)})`); }
    if (!_cbInkCv) _cbInkCv = _psInk(['Chibaku Tensei'], [170], true);   // 🖌️ chữ mực (sau khi sàn vỡ + địch nằm xuống) — GIỐNG Shinra: to, ở phần dưới khung, nền + tiêu đề + CTA tối đi cho chữ nổi, không bị đè
    const V = _fxCoverRect(1.0), cy = q.fl.y > V[1] + V[3] / 2 ? V[1] + V[3] * 0.2 : V[1] + V[3] * 0.8, dt = ms - T.text, al = 1 - _cbE((ms - T.textOut) / 300);
    if (dt > 0 && al > 0.01) { ctx.save(); ctx.globalAlpha = al; const pop = 1 + 0.3 * Math.max(0, 1 - (dt - 120) / 200); _psDrawInkBlock(_cbInkCv, V[0] + V[2] / 2, cy, V[3] * 0.11 * pop, [0], dt); ctx.restore(); }
  }
  if (typeof _wzHpTop === 'function' && !(q && ms < T.eye)) _wzHpTop(); }   // 🩸 thanh máu luôn nổi trên cùng (dùng chung hàm của wizardcat.js)

// 👁️ CUTSCENE cắt nhanh ~0.5s (anh 10/12): phủ KÍN màn (toạ độ màn hình, gọi SAU CÙNG trong game.js — không thanh máu / chữ / thứ gì của trận),
//    nền đen, cặp mắt RINNEGAN theo FORM MẪU anh gửi 10/12 (anime cel phẳng): hạnh nhân xếch — góc trong thấp, đuôi nhọn vút lên · tô tím nhạt phẳng ·
//    dải bóng tím đậm dưới mí trên · nhiều vòng đen dày đồng tâm cắt theo mép mắt · đĩa giữa tím đậm hơn + đồng tử đen · KHÔNG viền, KHÔNG quầng sáng.
//    Toạ độ đo trên ảnh mẫu 738×369 (con ngươi ở 368,183); mắt bên trái màn = lật gương.
const CB_EYE = { L: [75, 315], R: [672, 72], up: [[180, 140], [420, 20]], lo: [[650, 300], [330, 320]], c: [368, 183], rings: [78, 118, 160, 205, 252, 300, 350, 400, 450], disc: 38, pup: 9, w: 597 };
function _cbEyeScreen() { const q = cbCine; if (!q) return; const ms = performance.now() - q.t0; if (ms >= CB_T.eye) return;
  const cw = ctx.canvas.width, ch = ctx.canvas.height, E = CB_EYE, o = _cbE((ms - CB_T.open0) / (CB_T.open1 - CB_T.open0)), z = 1 + 0.05 * ms / CB_T.eye, TAU = Math.PI * 2;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cw, ch);
  if (o > 0.001) { const k = cw * 0.36 / E.w * z, my = (E.L[1] + E.R[1]) / 2 + 10;
    const shape = (dy1, dy2) => { ctx.beginPath(); ctx.moveTo(E.L[0], E.L[1]); ctx.bezierCurveTo(E.up[0][0], E.up[0][1] + dy1, E.up[1][0], E.up[1][1] + dy2, E.R[0], E.R[1]);
      ctx.bezierCurveTo(E.lo[0][0], E.lo[0][1], E.lo[1][0], E.lo[1][1], E.L[0], E.L[1]); ctx.closePath(); };
    for (const sx of [-1, 1]) { ctx.save(); ctx.translate(cw / 2 + sx * cw * 0.23 * z, ch * 0.47); ctx.scale(sx * k, k); ctx.translate(-E.c[0], -E.c[1]);
      ctx.save(); ctx.translate(0, my); ctx.scale(1, o); ctx.translate(0, -my); shape(0, 0); ctx.restore(); ctx.clip();   // mí mở: hình mắt giãn dọc từ đường nối 2 khoé
      ctx.fillStyle = '#8e7a9f'; ctx.fillRect(0, -40, 740, 420);   // dải bóng mí trên
      ctx.fillStyle = '#c3b6d3'; shape(14, 46); ctx.fill();         // lòng mắt tím nhạt (chừa dải bóng)
      ctx.fillStyle = '#a899c0'; ctx.beginPath(); ctx.arc(E.c[0], E.c[1], E.disc, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#000'; ctx.lineWidth = 4.5; for (const r of [E.disc, ...E.rings]) { ctx.beginPath(); ctx.arc(E.c[0], E.c[1], r, 0, TAU); ctx.stroke(); }
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(E.c[0], E.c[1], E.pup, 0, TAU); ctx.fill();
      ctx.restore(); } }
  ctx.restore(); }
