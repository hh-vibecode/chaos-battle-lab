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
let cbCine = null, cbAfter = null, _cbInkCv = null, _cbRockCv = null;
function _cbReset() { if (cbCine && cbCine.e) { cbCine.e._cbHeld = false; cbCine.e._cbLay = null; } cbCine = null; cbAfter = null; }
const _cbH = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const _cbE = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const _cbC = k => Math.max(0, Math.min(1, k));

function _dpPickFin() { const w = typeof window !== 'undefined' ? window.DP_FIN : null; if (w === 'cb' || w === 'ps') return w; return Math.random() < 0.5 ? 'cb' : 'ps'; }
function _dpFinGo(f) { if (f._dpFin === 'cb' && _cbStart(f)) return; _psStart(f); }

function _cbStart(f) { if (cbCine || psCine) return false;
  const foes = fighters.filter(o => o.team !== f.team && !o.dead); if (foes.length !== 1 || typeof d3 === 'undefined' || !d3.Delaunay) return false;
  const e = foes[0], R = W * CB_R, side = f.x >= W / 2 ? 1 : -1;
  const cs = { x: W / 2 - side * W * 0.1, y: H * 0.52 }, fl = { x: W / 2 + side * W * 0.36, y: H * 0.2 };   // khối cầu lệch về phía địch · Depressed Cat bay lên góc trên phía mình (không bị khối cầu che)
  cbCine = { f, e, t0: performance.now(), x0: f.x, y0: f.y, fl, ex0: e.x, ey0: e.y, cs, R, cells: null, snd: {}, sd: (tick * 7 + 3) % 97, nLift: 0, nArr: 0,
    tHitE: CB_T.burst + Math.hypot(e.x - fl.x, e.y - fl.y) / CB_T.ringV };
  battleFreezeTimer = Math.max(battleFreezeTimer, 3);
  return true; }
function _cbClearWx() { try { dpWx.cloud = 0; dpWx.rain = 0; dpWx.storm = 0; dpWx.bolt = null; dpWx.flash = null; dpRainK = 0; dpRipples.length = 0; } catch (err) {} }   // ☁️ aura thổi tan sạch mây mưa (giữ tan tới hết trận)

function _cbTick() { const q = cbCine, T = CB_T;
  if (!q) { if (cbAfter) { _cbClearWx(); const F = cbAfter.f; if (F && !F.dead) { F.x = cbAfter.fl.x; F.y = cbAfter.fl.y; F.vx = F.vy = 0; } } return; }   // thắng xong vẫn lơ lửng tại chỗ
  const ms = performance.now() - q.t0, f = q.f, e = q.e;
  if (!f || f.dead) { if (e) { e._cbHeld = false; e._cbLay = null; } cbCine = null; battleFreezeTimer = 0; return; }
  battleFreezeTimer = Math.max(battleFreezeTimer, 3);
  const kr = _cbE((ms - T.rise0) / (T.rise1 - T.rise0)); f.x = q.x0 + (q.fl.x - q.x0) * kr; f.y = q.y0 + (q.fl.y - q.y0) * kr; f.vx = f.vy = 0;   // 🕊️ bay lên lơ lửng
  if (!q.snd.eye && ms >= T.open0) { q.snd.eye = 1; playSample('dp_rinnegan', 0.9, 1.1); }
  if (!q.snd.rise && ms >= T.rise0) { q.snd.rise = 1; playSample('se_aura', 0.7, 0.6); }
  if (!q.burst && ms >= T.burst) { q.burst = true; playSample('se_shockwave', 1.0, 1.2); playSample('l2p_crack', 0.9, 0.9); playSample('se_quake', 0.55, 1.6); addShake(8, 18); }
  if (q.burst) _cbClearWx();
  if (e && !e.dead) { e.vx = e.vy = 0;
    if (!e._cbLay && q.burst && ms >= q.tHitE) { e._cbLay = { t0: ms, dir: e.x >= q.fl.x ? 1 : -1 }; e._cbHeld = true; playSample('hit_heavy', 0.7, 0.4); addShake(5, 8); }   // 💥 bị chấn nằm ngang xuống đất
    const kg = _cbE((ms - T.grab0) / (T.grab1 - T.grab0)); e.x = q.ex0 + (q.cs.x - q.ex0) * kg; e.y = q.ey0 + (q.cs.y - e.size * 0.25 - q.ey0) * kg; }   // bị hút vào lõi (vẫn nằm ngang, 1 khung)
  if (!q.snd.text && ms >= T.text) { q.snd.text = 1; playPrioritySample('cb_chibaku', 1.25, 1, 1.4); }
  if (!q.snd.core && ms >= T.core0) { q.snd.core = 1; playSample('se_charge', 0.5, 0.6); }
  if (q.cells) { let nl = 0, na = 0; for (const c of q.cells) if (c.plate) { if (ms >= c.tl) nl++; if (ms >= c.ta) na++; }
    if (nl > q.nLift) { if (Math.floor(nl / 3) > Math.floor(q.nLift / 3)) playSample('ep3_rock', 0.4, 0.35); q.nLift = nl; }   // mảng bị kéo lên: tiếng đá dồn như trống
    if (na > q.nArr) { if (Math.floor(na / 3) > Math.floor(q.nArr / 3)) playSample('se_rock_break', 0.45, 0.3); q.nArr = na; } }   // mảng đập vào khối cầu
  if (!q.snd.seal && ms >= T.seal) { q.snd.seal = 1; playSample('cine_deep_impact', 1.0); playSample('se_collapse', 0.7, 1.2); addShake(12, 12); }
  if (!q.killed && ms >= T.kill) { q.killed = true;
    if (e && !e.dead) { e._mwErased = true; _stopFighterSfx(e); _forceKill(e, f); if (!e.dead) { e.hp = 0; e.dead = true; e._deathTick = tick; } }
    for (const arr of _hpSummonArrays()) for (const s2 of arr) if (s2 && !s2.dead && s2.team !== f.team) { s2.hp = 0; s2.dead = true; } }
  if (ms >= T.end) { if (e) e._cbHeld = false; cbAfter = { f, fl: q.fl, cs: q.cs, R: q.R, cells: q.cells, rect: q.rect, tbMax: q.tbMax, t0: q.t0 }; cbCine = null; battleFreezeTimer = 0; } }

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
    let fill = 0; try { const dd = g.getImageData(0, 0, cv.width, cv.height).data; let n = 0, t = 0; for (let k = 3; k < dd.length; k += 32) { t++; if (dd[k] > 200) n++; } fill = n / Math.max(1, t); } catch (err) { fill = 1; }
    const dx = cx - bo.x, dy = cy - bo.y, dl = Math.hypot(dx, dy) || 1, c = { poly, cx, cy, bx0, by0, bw, bh, tb: CB_T.burst + dl / CB_T.ringV, plate: fill >= 0.12, ux: dx / dl, uy: dy / dl };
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
  const fl = cells.filter(c => c.plate).sort((a, b) => a.ord - b.ord), N = fl.length || 1, span = CB_T.pull1 - CB_T.pull0 - 120;
  fl.forEach((c, j) => { c.ta = CB_T.pull0 + 120 + span * Math.pow((j + 1) / N, 0.75); c.tl = c.ta - (420 + 200 * _cbH(j, 3));
    if (c.under) { c.tl = Math.max(c.tl, CB_T.grab1 - 150); c.ta = Math.max(c.ta, c.tl + 380); }
    const H0 = _cbHover(c, c.tl), an = Math.atan2(H0.y - q.cs.y, H0.x - q.cs.x) + (_cbH(j, 9) - 0.5) * 0.8, rr = q.R * (0.5 + 0.42 * _cbH(j, 11));
    c.tx = q.cs.x + Math.cos(an) * rr; c.ty = q.cs.y + Math.sin(an) * rr; c.arc = (_cbH(j, 12) - 0.5) * 80 * u; });
  q.cells = cells; q.tbMax = Math.max(...cells.map(c => c.tb)); }
function _cbPolyG(g, P, dx, dy) { dx = dx || 0; dy = dy || 0; P.forEach((v, k) => k ? g.lineTo(v[0] + dx, v[1] + dy) : g.moveTo(v[0] + dx, v[1] + dy)); g.closePath(); }
function _cbPoly(P, dx, dy) { _cbPolyG(ctx, P, dx, dy); }
// trạng thái 1 mảng: vỡ ra trôi lơ lửng (đẩy theo sóng aura, xoay, lật dần) → bị kéo tăng tốc vào khối cầu, nhỏ dần rồi nhập vào
function _cbHover(c, ms) { const d = Math.max(0, ms - c.tb), e1 = 1 - Math.exp(-d / 300);
  return { x: c.cx + c.ux * (c.V * e1 + d * 0.004), y: c.cy + c.uy * (c.V * e1 + d * 0.004) - c.lift * e1, rot: c.r0 * e1 + c.rs * d, phi: c.ph * e1 + c.ps * d, s: 1, a: 1 }; }
function _cbState(c, ms) { if (ms < c.tb || ms >= c.ta) return null; if (ms < c.tl) return _cbHover(c, ms);
  const H0 = _cbHover(c, c.tl), k = (ms - c.tl) / (c.ta - c.tl), kf = Math.pow(k, 1.8), nx = -(c.ty - H0.y), ny = c.tx - H0.x, nl = Math.hypot(nx, ny) || 1, ar = Math.sin(k * Math.PI) * c.arc;
  return { x: H0.x + (c.tx - H0.x) * kf + nx / nl * ar, y: H0.y + (c.ty - H0.y) * kf + ny / nl * ar, rot: H0.rot + kf * 1.2 * Math.sign(c.r0 || 1), phi: H0.phi + kf * 2.4, s: 1 - 0.6 * kf, a: k > 0.85 ? 1 - (k - 0.85) / 0.15 : 1 }; }
function _cbPlate(c, S) { const u = W / 480, cp = Math.cos(S.phi), sp = Math.sin(S.phi), th = 11 * u * S.s;   // 1 mảng: bề dày đá (lộ theo độ lật) + mặt trên (sàn) / mặt dưới (đất đá)
  ctx.save(); if (S.a < 1) ctx.globalAlpha *= S.a; ctx.translate(S.x, S.y); ctx.rotate(S.rot);
  if (Math.abs(sp) > 0.04) { ctx.save(); ctx.translate(0, th * sp); ctx.scale(S.s, S.s * cp); ctx.translate(-c.cx, -c.cy); ctx.fillStyle = c.side; ctx.beginPath(); _cbPoly(c.poly); ctx.fill(); ctx.restore(); }
  if (Math.abs(cp) > 0.02) { ctx.scale(S.s, S.s * cp); ctx.translate(-c.cx, -c.cy); ctx.drawImage(cp >= 0 ? c.cv : c.cu, c.bx0, c.by0, c.bw, c.bh); }
  ctx.restore(); }

// 🌌 chỗ sàn đã vỡ: vẽ lại TRỜI + lớp tối y như ngoài sân (không sáng hơn), rồi vẽ lại tiêu đề + CTA
function _cbVoid(pathFn) { ctx.save(); ctx.beginPath(); pathFn(); ctx.clip(); ctx.setTransform(_ARENA_SS, 0, 0, _ARENA_SS, 0, 0); const vw = _viewW || W, vh = _viewH || H; _skyDraw(vw, vh); _skyLeanDim(vw, vh); ctx.restore(); }
function _cbBands() { if (!_uiCache || !_uiBands || !(typeof _camActive === 'function' && _camActive())) return; const S = _ARENA_SS;
  _uiBands.forEach((b, i) => { if (i === 1 || (i === 0 && gcTitleBrk)) return; ctx.drawImage(_uiCache, (b.x + _uiOX) * S, (b.y + _uiOY) * S, b.w * S, b.h * S, b.x, b.y, b.w, b.h); }); }
function _cbDark(S, ms) { const T = CB_T; return cbCine ? 0.3 * _cbE((ms - T.burst) / 250) : 0.3 * (1 - _cbE((ms - T.end) / 600)); }

// LỚP DƯỚI (trước nhân vật): nền tối chỗ sàn mất · mảng trôi lơ lửng · lõi đen · khối cầu
function _cbDrawUnder() { const q = cbCine, A = cbAfter; if (!q && !A) return; const S = q || A;
  if (q && !q.cells) { if (performance.now() - q.t0 < CB_T.burst - 60) return; _cbSnap(q); } if (!S.cells) return;
  const ms = performance.now() - S.t0, R0 = S.rect;
  if (ms >= CB_T.burst) {
    if (ms > S.tbMax) _cbVoid(() => ctx.rect(R0[0], R0[1], R0[2], R0[3])); else _cbVoid(() => { for (const c of S.cells) if (ms >= c.tb) _cbPoly(c.poly); });
    const dk = _cbDark(S, ms); if (dk > 0.01) _psFillScreen(`rgba(5,4,12,${dk})`);
    _cbBands();
    for (const c of S.cells) if (c.plate && ms < c.tl) { const st = _cbState(c, ms); if (st) _cbPlate(c, st); } }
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
function _cbSheet(img, i, x, y, D) { const px = img.naturalWidth / CB_SH.cols, c = i % CB_SH.cols, r = (i / CB_SH.cols) | 0; ctx.drawImage(img, c * px, r * px, px, px, x - D / 2, y - D / 2, D, D); }
function _cbSphere(S, ms, a0) { const T = CB_T; if (ms < T.core1 || !CB_BUILD.naturalWidth || !CB_LOOP.naturalWidth || a0 <= 0.01) return;
  const ps = ms - T.seal, sp = ps < 0 ? 1 : ps < 140 ? 1 + 0.06 * Math.sin(ps / 140 * Math.PI / 2) : 1.06 - 0.06 * _cbE((ps - 140) / 260), D = S.R * 4 * sp, x = S.cs.x, y = S.cs.y;
  ctx.save(); const base = ctx.globalAlpha * a0, ain = _cbC((ms - T.core1) / 160);
  if (ps < 220) { const p = Math.pow(_cbC((ms - T.pull0 - 120) / (T.pull1 - T.pull0 - 120)), 1 / 0.75), fi = p * (CB_SH.n - 1), i0 = Math.floor(fi), fr = fi - i0;
    ctx.globalAlpha = base * ain; _cbSheet(CB_BUILD, i0, x, y, D);
    if (fr > 0.02 && i0 < CB_SH.n - 1) { ctx.globalAlpha = base * ain * fr; _cbSheet(CB_BUILD, i0 + 1, x, y, D); } }
  if (ps >= 0) { ctx.globalAlpha = base * _cbC(ps / 220); _cbSheet(CB_LOOP, Math.floor(ps / 83) % CB_SH.n, x, y, D); }
  ctx.restore(); }

// LỚP TRÊN (sau nhân vật): khối cầu phủ dần lên địch · mảng đang bị kéo bay · sóng aura · chữ mực · cảnh mắt
function _cbDraw() { const q = cbCine, A = cbAfter; if (!q && !A) return; const S = q || A, ms = performance.now() - S.t0, T = CB_T, u = W / 480;
  if (S.cells) {
    if (q && ms >= T.grab1 - 100) { const cov = _cbC((ms - T.grab1) / (T.seal - T.grab1)) * 0.9 + (ms >= T.seal ? 0.1 : 0);   // đá phủ kín dần lên người địch trong lõi
      if (cov > 0.01) { ctx.save(); ctx.beginPath(); ctx.arc(S.cs.x, S.cs.y, S.R * 0.97, 0, Math.PI * 2); ctx.clip(); _cbSphere(S, ms, cov); ctx.restore(); } }
    for (const c of S.cells) if (c.plate && ms >= c.tl) { const st = _cbState(c, ms); if (st) _cbPlate(c, st); } }
  if (q) {
    if (ms >= T.burst && ms < T.burst + 500) { const d = ms - T.burst, r = d * T.ringV, a = 1 - d / 500, o = q.fl;   // 💨 aura toả 1 lần: 1 vành sáng quét ra (sàn vỡ đúng lúc vành đi qua)
      ctx.save(); const g = ctx.createRadialGradient(o.x, o.y, Math.max(0, r - 70 * u), o.x, o.y, r + 16 * u); g.addColorStop(0, 'rgba(200,185,255,0)'); g.addColorStop(0.75, `rgba(225,215,255,${0.55 * a})`); g.addColorStop(0.9, `rgba(255,255,255,${0.8 * a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, o.y, r + 16 * u, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      if (d < 180) _psFillScreen(`rgba(235,228,255,${0.42 * (1 - d / 180)})`); }
    if (!_cbInkCv) _cbInkCv = _psInk(['Chibaku Tensei'], [160], true);   // 🖌️ chữ mực (sau khi sàn vỡ + địch nằm xuống), ở nửa khung không có khối cầu
    const V = _fxCoverRect(1.0), cy = S.cs.y > V[1] + V[3] / 2 ? V[1] + V[3] * 0.17 : V[1] + V[3] * 0.83, dt = ms - T.text, al = 1 - _cbE((ms - T.textOut) / 300);
    if (dt > 0 && al > 0.01) { ctx.save(); ctx.globalAlpha = al; const pop = 1 + 0.3 * Math.max(0, 1 - (dt - 120) / 200); _psDrawInkBlock(_cbInkCv, V[0] + V[2] / 2, cy, V[3] * 0.1 * pop, [0], dt); ctx.restore(); }
  }
  if (typeof _wzHpTop === 'function' && !(q && ms < T.eye)) _wzHpTop(); }   // 🩸 thanh máu luôn nổi trên cùng (dùng chung hàm của wizardcat.js)

// 👁️ CUTSCENE cắt nhanh ~0.5s (anh 10/12: "lấy mắt trong phim", cutscene KHÔNG có gì của trận): phủ KÍN màn (toạ độ màn hình, gọi SAU CÙNG
//    trong game.js — sau thanh máu, chữ, CTA), nền tối, cặp mắt RINNEGAN vẽ đúng kiểu phim Final 1 (rinnegan() trong js/film-fin1.js:
//    tròng tím nhạt viền tím đậm, 3 vòng đồng tâm, đồng tử, điểm sáng, quầng tím) — mí mở dần hình hạnh nhân, mắt sụp buồn kiểu Pain
function _cbEyeScreen() { const q = cbCine; if (!q) return; const ms = performance.now() - q.t0; if (ms >= CB_T.eye) return;
  const cw = ctx.canvas.width, ch = ctx.canvas.height, o = _cbE((ms - CB_T.open0) / (CB_T.open1 - CB_T.open0)), z = 1 + 0.06 * ms / CB_T.eye, r = cw * 0.105 * z, TAU = Math.PI * 2;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#040208'; ctx.fillRect(0, 0, cw, ch);
  if (o > 0.001) for (const [sx, tilt] of [[-1, -0.13], [1, 0.13]]) { const x = cw / 2 + sx * cw * 0.235 * z, y = ch * 0.47, a = r * 1.55, h = r * 1.05 * o, fl = 0.92 + 0.08 * Math.sin(ms * 0.05);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const bg = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2); bg.addColorStop(0, `rgba(150,90,255,${0.45 * o * fl})`); bg.addColorStop(1, 'rgba(150,90,255,0)');
    ctx.fillStyle = bg; ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4); ctx.restore();   // quầng tím mờ quanh mắt (sáng giữa bóng tối)
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
    const lid = () => { ctx.beginPath(); ctx.moveTo(-a, 0); ctx.quadraticCurveTo(0, -h * 2, a, 0); ctx.quadraticCurveTo(0, h * 1.6, -a, 0); ctx.closePath(); };   // mí trên cong hơn mí dưới
    ctx.save(); lid(); ctx.clip();
    const sg = ctx.createLinearGradient(0, -h, 0, h); sg.addColorStop(0, '#7a62c4'); sg.addColorStop(1, '#bba8f0'); ctx.fillStyle = sg; ctx.fillRect(-a, -h * 1.1, a * 2, h * 2.2);   // lòng trắng tím nhạt
    const ix = sx * r * 0.06, iy = r * 0.05, gr = ctx.createRadialGradient(ix - r * 0.2, iy - r * 0.25, r * 0.1, ix, iy, r); gr.addColorStop(0, '#efe6ff'); gr.addColorStop(0.55, '#c7b0ff'); gr.addColorStop(1, '#8a63e6');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(ix, iy, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#2a1450'; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.arc(ix, iy, r, 0, TAU); ctx.stroke();   // viền tròng
    ctx.strokeStyle = '#1a0a33'; ctx.lineWidth = r * 0.085; for (const k of [0.74, 0.5, 0.28]) { ctx.beginPath(); ctx.arc(ix, iy, r * k, 0, TAU); ctx.stroke(); }   // 3 vòng đồng tâm
    ctx.fillStyle = '#120624'; ctx.beginPath(); ctx.arc(ix, iy, r * 0.11, 0, TAU); ctx.fill();   // đồng tử
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(ix - r * 0.38, iy - r * 0.42, r * 0.13, 0, TAU); ctx.fill();   // điểm sáng phản chiếu
    const sh = ctx.createLinearGradient(0, -h, 0, 0); sh.addColorStop(0, 'rgba(10,4,20,0.65)'); sh.addColorStop(1, 'rgba(10,4,20,0)'); ctx.fillStyle = sh; ctx.fillRect(-a, -h * 1.1, a * 2, h * 1.1);   // bóng mí trên đổ xuống (mắt sụp buồn)
    ctx.restore();
    ctx.strokeStyle = '#05020a'; ctx.lineJoin = 'round'; ctx.lineWidth = r * 0.14; lid(); ctx.stroke();   // viền mí
    ctx.restore(); }
  ctx.restore(); }
