// ==================== 😿🌑 DEPRESSED CAT — KẾT LIỄU 2 "CHIBAKU TENSEI" (anh 09/12) ====================
// Đủ 5 stack trầm cảm: 50% Shinra Tensei (cũ, game.js) · 50% Chibaku Tensei (file này) — chỉ khi còn ĐÚNG 1 địch (trận đông → Shinra).
// Ép chiêu khi quay: window.DP_FIN = 'cb' | 'ps'.
// Cảnh ~3.6s ngay trên sân 1vs1, cả trận đứng hình (battleFreezeTimer), mẫu: 2 GIF anh gửi + YouTube pnaQOmiIntI 0:54–1:08:
//  ① hoá dạng Pain, phóng LÕI HẤP DẪN (cầu đen viền sáng trắng) lên chỗ địch · chữ mực "Chibaku Tensei" + giọng hô
//  ② sàn NỨT thành mảng đa giác lan từ chân địch ra · địch bị HÚT lên lõi (khống chế cứng → đứng 1 khung)
//  ③ từng mảng sàn (cắt từ CHÍNH hình sàn đang vẽ) bứt lên — lộ bề dày đá — rồi bị hút vào, dán quanh lõi thành khối cầu, che dần địch (mảnh cuối che mặt)
//  ④ khối cầu ÉP CHẶT (nảy + rung) → địch bị nhốt, chết · thiên thạch treo lại tới hết trận; Depressed Cat đứng trên mảnh sàn sót lại giữa vũ trụ
// Đồng hồ: performance.now() (cùng kiểu Shinra — render-match dùng đồng hồ ảo).
const CB_T = { core: 420, crack0: 280, crackSpan: 620, pull0: 420, pull1: 1250, lift0: 700, liftSpan: 1350, fly: 640, seal: 2950, kill: 3200, end: 3650 };
let cbCine = null, cbAfter = null, _cbInkCv = null;
function _cbReset() { if (cbCine && cbCine.e) cbCine.e._cbHeld = false; cbCine = null; cbAfter = null; }
const _cbH = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const _cbE = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

function _dpPickFin() { const w = typeof window !== 'undefined' ? window.DP_FIN : null; if (w === 'cb' || w === 'ps') return w; return Math.random() < 0.5 ? 'cb' : 'ps'; }
function _dpFinGo(f) { if (f._dpFin === 'cb' && _cbStart(f)) return; _psStart(f); }

function _cbStart(f) { if (cbCine || psCine) return false;
  const foes = fighters.filter(o => o.team !== f.team && !o.dead); if (foes.length !== 1 || typeof d3 === 'undefined' || !d3.Delaunay) return false;
  const e = foes[0], u = W / 480, Rf = e.size * 1.75;
  const cs = { x: Math.max(Rf + 8 * u, Math.min(W - Rf - 8 * u, e.x)), y: Math.max(Rf + 6 * u, Math.min(H - Rf, e.y - e.size * 1.2)) };
  cbCine = { f, e, t0: performance.now(), x0: f.x, y0: f.y, ex0: e.x, ey0: e.y, cs, Rf, cells: null, snd: { lift: 0, arr: 0 }, sd: (tick * 7 + 3) % 97 };
  battleFreezeTimer = Math.max(battleFreezeTimer, 3);
  playPrioritySample('cb_chibaku', 1.25, 1, 1.4);
  return true; }

function _cbTick() { const q = cbCine; if (!q) { if (cbAfter) { cbAfter.t++; const F = cbAfter.f; if (F && !F.dead) { F.x = cbAfter.x0; F.y = cbAfter.y0; F.vx = F.vy = 0; } } return; }   // 🏝️ thắng xong vẫn đứng trên mảnh sàn sót lại (không đi lạc vào dưới khối thiên thạch)
  const ms = performance.now() - q.t0, f = q.f, e = q.e;
  if (!f || f.dead) { if (e) e._cbHeld = false; cbCine = null; battleFreezeTimer = 0; return; }
  battleFreezeTimer = Math.max(battleFreezeTimer, 3); f.x = q.x0; f.y = q.y0; f.vx = f.vy = 0;
  if (e && !e.dead) { const k = _cbE((ms - CB_T.pull0) / (CB_T.pull1 - CB_T.pull0)), wob = ms > CB_T.pull1 ? Math.sin(ms * 0.05) * 0.6 : 0;   // bị hút lên tâm lõi, giãy nhẹ (vị trí, KHÔNG đổi khung ảnh)
    e.vx = e.vy = 0; e.x = q.ex0 + (q.cs.x - q.ex0) * k + wob; e.y = q.ey0 + (q.cs.y - q.ey0) * k; if (ms >= CB_T.pull0) e._cbHeld = true; }
  if (!q.snd.crack && ms >= CB_T.crack0) { q.snd.crack = true; playSample('l2p_crack', 0.9, 0.9); playSample('se_quake', 0.55, 2.6); addShake(4, 160); }
  if (q.cells) { const nl = q.cells.filter(c => !c.keep && ms >= c.tl).length, na = q.cells.filter(c => !c.keep && ms >= c.ta).length;
    if (nl > q.snd.lift) { if (Math.floor(nl / 3) > Math.floor(q.snd.lift / 3)) playSample('ep3_rock', 0.4, 0.35); q.snd.lift = nl; }   // mảng bứt khỏi sàn: tiếng đá dồn như trống
    if (na > q.snd.arr) { if (Math.floor(na / 3) > Math.floor(q.snd.arr / 3)) playSample('se_rock_break', 0.45, 0.3); q.snd.arr = na; } }   // mảng đập vào khối cầu
  if (!q.snd.seal && ms >= CB_T.seal) { q.snd.seal = true; playSample('cine_deep_impact', 1.0); playSample('se_collapse', 0.7, 1.2); addShake(12, 12); }
  if (!q.killed && ms >= CB_T.kill) { q.killed = true;
    if (e && !e.dead) { e._mwErased = true; _stopFighterSfx(e); _forceKill(e, f); if (!e.dead) { e.hp = 0; e.dead = true; e._deathTick = tick; } }
    for (const arr of _hpSummonArrays()) for (const s2 of arr) if (s2 && !s2.dead && s2.team !== f.team) { s2.hp = 0; s2.dead = true; } }
  if (ms >= CB_T.end) { if (e) e._cbHeld = false; cbAfter = { f, cs: q.cs, Rf: q.Rf, cells: q.cells, t: 0, x0: q.x0, y0: q.y0 }; cbCine = null; battleFreezeTimer = 0; } }

// 📸 lần vẽ đầu: chụp sàn đang hiện (đúng mọi thứ trên mặt sàn) → chia mảng Voronoi → mỗi mảng 1 canvas riêng (chỉ giữ điểm ảnh SÀN: lọc bằng ảnh sàn gốc _floorCache)
function _cbSnap(q) { const u = W / 480, x0 = -16 * u, y0 = -16 * u, rw = W + 32 * u, rh = H + 64 * u;
  const M = ctx.getTransform(), sc = Math.hypot(M.a, M.b) || 1, P = M.transformPoint({ x: x0, y: y0 }), cw = Math.ceil(rw * sc), ch = Math.ceil(rh * sc);
  const snap = document.createElement('canvas'); snap.width = cw; snap.height = ch;
  try { snap.getContext('2d').drawImage(ctx.canvas, P.x, P.y, cw, ch, 0, 0, cw, ch); } catch (err) { q.cells = []; return; }
  if (!_floorCache) _floorCache = _floorBuild(); const F = _floorCache;
  const NC = 7, NR = 7, pts = [];
  for (let j = 0; j < NR; j++) for (let i = 0; i < NC; i++) pts.push([x0 + rw * (i + 0.5 + (_cbH(i + q.sd, j) - 0.5) * 0.75) / NC, y0 + rh * (j + 0.5 + (_cbH(j + 9, i + q.sd) - 0.5) * 0.75) / NR]);
  const vor = d3.Delaunay.from(pts).voronoi([x0, y0, x0 + rw, y0 + rh]), f = q.f, gx = q.ex0, gy = q.ey0 + q.e.size * 0.8, fx = f.x, fy = f.y + f.size * 0.85;
  const cells = []; let maxD = 1;
  pts.forEach((p, i) => { const poly = vor.cellPolygon(i); if (!poly) return; poly.pop();
    let A = 0, cx = 0, cy = 0; for (let k = 0; k < poly.length; k++) { const [ax, ay] = poly[k], [bx, by] = poly[(k + 1) % poly.length], cr = ax * by - bx * ay; A += cr; cx += (ax + bx) * cr; cy += (ay + by) * cr; }
    A /= 2; cx /= 6 * A; cy /= 6 * A; A = Math.abs(A);
    const xs = poly.map(v => v[0]), ys = poly.map(v => v[1]), bx0 = Math.min(...xs), by0 = Math.min(...ys), bw = Math.max(...xs) - bx0, bh = Math.max(...ys) - by0;
    const cv = document.createElement('canvas'); cv.width = Math.max(2, Math.ceil(bw * sc)); cv.height = Math.max(2, Math.ceil(bh * sc)); const g = cv.getContext('2d');
    g.scale(sc, sc); g.translate(-bx0, -by0); g.beginPath(); poly.forEach((v, k) => k ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.closePath(); g.clip();
    g.drawImage(snap, x0, y0, rw, rh); g.globalCompositeOperation = 'destination-in'; g.drawImage(F.c, -F.ML, -F.MT, W + F.ML * 2, H + F.MT + F.MB);
    let fill = 0, r = 0, gg = 0, b = 0, n = 0; try { const d = g.getImageData(0, 0, cv.width, cv.height).data; for (let k = 0; k < d.length; k += 32) { if (d[k + 3] > 200) { r += d[k]; gg += d[k + 1]; b += d[k + 2]; n++; } } fill = n / (d.length / 32); } catch (err) { fill = 1; n = 1; r = gg = b = 140; }
    if (fill < 0.12) return;   // mảng gần như không có sàn (lề trời) → bỏ
    const mix = (v, t) => Math.round((v / n) * 0.45 + t * 0.55), side = `rgb(${mix(r, 74) * 0.62 | 0},${mix(gg, 56) * 0.62 | 0},${mix(b, 46) * 0.62 | 0})`;
    const inside = (x, y) => { let c = false; for (let k = 0, l = poly.length - 1; k < poly.length; l = k++) { const [xi, yi] = poly[k], [xj, yj] = poly[l]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
    const keep = inside(fx, fy) || Math.hypot(cx - fx, cy - fy) < f.size * 0.9;   // 🏝️ mảng dưới chân Depressed Cat ở lại
    const d0 = Math.hypot(cx - gx, cy - gy); maxD = Math.max(maxD, d0);
    cells.push({ poly, cx, cy, bx0, by0, bw, bh, cv, side, keep, d0, L: Math.sqrt(A), r0: (_cbH(i, q.sd + 5) - 0.5) * 1.2, rF: (_cbH(i + 3, q.sd) - 0.5) * 3 }); });
  const N = cells.filter(c => !c.keep).length || 1, Lp = Math.sqrt(Math.PI * q.Rf * q.Rf * 2.6 / N);
  for (const c of cells) { const k = c.d0 / maxD; c.tc = CB_T.crack0 + k * CB_T.crackSpan; c.tl = CB_T.lift0 + k * CB_T.liftSpan + _cbH(c.cx, c.cy) * 90; c.ta = c.tl + CB_T.fly * (0.85 + 0.4 * k); c.ss = Math.min(0.9, Lp / c.L); }
  const fl = cells.filter(c => !c.keep).sort((a, b) => a.ta - b.ta);
  fl.forEach((c, j) => { const rr = q.Rf * 0.86 * Math.sqrt(1 - (j + 0.5) / fl.length), an = j * 2.39996 + q.sd; c.sx = Math.cos(an) * rr; c.sy = Math.sin(an) * rr; c.j = j; });   // ô trên khối cầu: mảng đến TRƯỚC dán VÀNH NGOÀI, mảng cuối che TÂM (mặt địch)
  const last = fl.length ? fl[fl.length - 1].ta : CB_T.seal; if (last > CB_T.seal - 60) { const s = (CB_T.seal - 60 - CB_T.lift0) / (last - CB_T.lift0); for (const c of fl) { c.tl = CB_T.lift0 + (c.tl - CB_T.lift0) * s; c.ta = CB_T.lift0 + (c.ta - CB_T.lift0) * s; } }   // mảng cuối đến ĐÚNG trước nhịp ép
  q.cells = cells; }

function _cbPoly(P, dx, dy) { dx = dx || 0; dy = dy || 0; P.forEach((v, k) => k ? ctx.lineTo(v[0] + dx, v[1] + dy) : ctx.moveTo(v[0] + dx, v[1] + dy)); ctx.closePath(); }
function _cbPlate(c, x, y, sc, rot, th) { const u = W / 480;   // 1 mảng sàn: mặt dưới đá (bề dày) + mặt trên = hình sàn thật
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.translate(-c.cx, -c.cy);
  if (th > 0.3) { ctx.fillStyle = c.side; ctx.beginPath(); _cbPoly(c.poly, 0, th / sc); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); _cbPoly(c.poly, 0, th / sc * 0.5); ctx.fill(); }
  ctx.drawImage(c.cv, c.bx0, c.by0, c.bw, c.bh);
  ctx.strokeStyle = 'rgba(20,12,18,0.7)'; ctx.lineWidth = 1.4 * u / sc; ctx.beginPath(); _cbPoly(c.poly); ctx.stroke();
  ctx.restore(); }

// LỚP DƯỚI (trước nhân vật): sàn đã bứt → vũ trụ · bề dày mảnh sàn sót lại · vết nứt lan · lõi hấp dẫn (sau lưng địch) · tối màn
function _cbDrawUnder() { const q = cbCine, A = cbAfter; if (!q && !A) return; const S = q || A, u = W / 480;
  if (q && !q.cells) _cbSnap(q); if (!S.cells) return;
  const ms = q ? performance.now() - q.t0 : 1e9, lifted = S.cells.filter(c => !c.keep && ms >= c.tl);
  if (lifted.length) { _skyRepaint(() => { ctx.beginPath(); for (const c of lifted) _cbPoly(c.poly); });
    ctx.save(); ctx.beginPath(); for (const c of lifted) _cbPoly(c.poly); ctx.clip();   // 🏝️ mảnh sàn sót lại: lộ bề dày đá phía dưới (chỉ vẽ phần lòi ra trên nền trời)
    for (const c of S.cells) if (c.keep) { ctx.fillStyle = c.side; ctx.beginPath(); _cbPoly(c.poly, 0, 16 * u); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); _cbPoly(c.poly, 0, 7 * u); ctx.fill(); }
    ctx.restore(); }
  if (q) { ctx.save(); ctx.lineJoin = 'round';   // vết nứt lan: viền mảng tối + chỉ sáng, mảng sắp bứt thì rung
    for (const c of S.cells) { if (ms < c.tc || (!c.keep && ms >= c.tl)) continue; const k = Math.min(1, (ms - c.tc) / 160);
      if (!c.keep && ms > c.tl - 160) { const j = (ms - (c.tl - 160)) / 160, ox = (_cbH(ms | 0, c.cx) - 0.5) * 2.2 * u * j, oy = -2 * u * j; _cbPlate(c, c.cx + ox, c.cy + oy, 1, 0, 3 * u * j); continue; }
      ctx.strokeStyle = `rgba(16,10,20,${0.85 * k})`; ctx.lineWidth = 2.4 * u; ctx.beginPath(); _cbPoly(c.poly); ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${0.22 * k})`; ctx.lineWidth = 0.9 * u; ctx.beginPath(); _cbPoly(c.poly, 0.9 * u, 0.9 * u); ctx.stroke(); }
    ctx.restore();
    const f = q.f, fl = f._lastFacingLeft ? -1 : 1, hx = f.x + fl * f.size * 0.5, hy = f.y - f.size * 0.4, kf = _cbE(ms / CB_T.core);   // 🌑 lõi hấp dẫn
    if (ms < CB_T.kill + 300) { const x = hx + (S.cs.x - hx) * kf, y = hy + (S.cs.y - hy) * kf - Math.sin(kf * Math.PI) * 30 * u, gr = ms < CB_T.core ? 6 * u : 6 * u + (S.Rf * 0.92 - 6 * u) * _cbE((ms - CB_T.core) / (CB_T.pull1 - CB_T.core)), fade = 1 - _cbE((ms - CB_T.kill) / 300);
      _cbCore(x, y, gr, fade, ms); }
    const dk = 0.34 * _cbE(ms / 450) * (1 - _cbE((ms - CB_T.kill) / 450)); if (dk > 0.01) _psFillScreen(`rgba(6,4,14,${dk})`); } }
function _cbCore(x, y, r, a, ms) { if (a <= 0.01) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';   // quầng trắng xanh bọc ngoài
  const g = ctx.createRadialGradient(x, y, r * 0.85, x, y, r * 1.9); g.addColorStop(0, `rgba(255,255,255,${0.95 * a})`); g.addColorStop(0.18, `rgba(210,225,255,${0.55 * a})`); g.addColorStop(1, 'rgba(160,180,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.9, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#050307'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();   // lõi đen đặc
  ctx.strokeStyle = 'rgba(120,90,200,0.35)'; ctx.lineWidth = Math.max(1, r * 0.05); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x, y, r * (0.55 + 0.15 * i), ms * 0.004 * (i % 2 ? -1 : 1) + i, ms * 0.004 * (i % 2 ? -1 : 1) + i + 1.6); ctx.stroke(); }   // xoáy hút mờ trong lõi
  ctx.restore(); }

// LỚP TRÊN (sau nhân vật): mảng đang bay · khối cầu đá · chữ mực
function _cbDraw() { const q = cbCine, A = cbAfter; if (!q && !A) return; const S = q || A; if (!S.cells) return;
  const ms = q ? performance.now() - q.t0 : 1e9, u = W / 480, cs = S.cs;
  for (const c of S.cells) { if (c.keep || ms < c.tl || ms >= c.ta) continue; const k = (ms - c.tl) / (c.ta - c.tl), kr = _cbE(k / 0.3), kf = Math.pow(Math.max(0, (k - 0.22) / 0.78), 1.7);   // bứt lên (thấy bề dày) → bị hút tăng tốc vào khối cầu
    const rx = c.cx, ry = c.cy - 26 * u * kr, tx = cs.x + c.sx, ty = cs.y + c.sy, sc = (1 + 0.1 * kr) * (1 - kf) + c.ss * kf;
    _cbPlate(c, rx + (tx - rx) * kf, ry + (ty - ry) * kf, sc, c.r0 * kr + (c.rF - c.r0) * kf, 9 * u * sc * (1 - kf * 0.6)); }
  _cbSphere(S, ms);
  if (q) { if (!_cbInkCv) _cbInkCv = _psInk(['Chibaku Tensei'], [160], true);   // 🖌️ chữ mực cùng kiểu Shinra, ở nửa khung không có khối cầu
    const V = _fxCoverRect(1.0), cy = cs.y > V[1] + V[3] / 2 ? V[1] + V[3] * 0.17 : V[1] + V[3] * 0.83, al = 1 - _cbE((ms - CB_T.kill) / 400);
    if (al > 0.01) { ctx.save(); ctx.globalAlpha = al; const pop = 1 + 0.3 * Math.max(0, 1 - (ms - 120) / 200); _psDrawInkBlock(_cbInkCv, V[0] + V[2] / 2, cy, V[3] * 0.1 * pop, [120], ms); ctx.restore(); }
    if (typeof _wzHpTop === "function") _wzHpTop(); } }   // 🩸 mảng sàn bay che thanh máu → vẽ lại nổi trên (dùng chung hàm của wizardcat.js)
function _cbSphere(S, ms) { const u = W / 480, cs = S.cs, Rf = S.Rf, st = S.cells.filter(c => !c.keep && ms >= c.ta).sort((a, b) => a.j - b.j); if (!st.length) return;
  const ps = ms - CB_T.seal, sp = ps < 0 ? 1 : ps < 160 ? 1 + 0.08 * Math.sin(ps / 160 * Math.PI / 2) : 1.08 - 0.08 * _cbE((ps - 160) / 260), bob = S.t ? Math.sin(S.t * 0.04) * 2 * u : 0;   // nhịp ÉP: phình 8% rồi nén về
  ctx.save(); ctx.translate(cs.x, cs.y + bob); ctx.scale(sp, sp); ctx.translate(-cs.x, -cs.y);
  const jag = []; for (let i = 0; i < 30; i++) { const an = i / 30 * Math.PI * 2, rr = Rf * (0.93 + 0.12 * _cbH(i, 11)); jag.push([cs.x + Math.cos(an) * rr, cs.y + Math.sin(an) * rr]); }
  ctx.save(); ctx.beginPath(); _cbPoly(jag); ctx.clip();
  for (const c of st) { const k = Math.min(1, (ms - c.ta) / 90), s = c.ss * (1.15 - 0.15 * k); _cbPlate(c, cs.x + c.sx, cs.y + c.sy, s, c.rF, 4 * u * s); }   // mảng vừa đập vào hơi to rồi nén xuống
  ctx.fillStyle = 'rgba(70,48,32,0.28)'; ctx.fillRect(cs.x - Rf * 1.2, cs.y - Rf * 1.2, Rf * 2.4, Rf * 2.4);   // phủ tông đá
  const g = ctx.createRadialGradient(cs.x - Rf * 0.35, cs.y - Rf * 0.4, Rf * 0.1, cs.x, cs.y, Rf * 1.1); g.addColorStop(0, 'rgba(255,240,220,0.14)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,4,14,0.72)');   // khối CẦU: sáng trên trái, tối dần ra mép
  ctx.fillStyle = g; ctx.fillRect(cs.x - Rf * 1.2, cs.y - Rf * 1.2, Rf * 2.4, Rf * 2.4); ctx.restore();
  ctx.strokeStyle = 'rgba(12,6,16,0.8)'; ctx.lineWidth = 2.2 * u; ctx.lineJoin = 'round'; ctx.beginPath(); _cbPoly(jag); ctx.stroke();
  if (ps > 0 && ps < 500) { const k = ps / 500; ctx.fillStyle = `rgba(150,125,100,${0.5 * (1 - k)})`;   // bụi đá phụt ra quanh mép lúc ép
    for (let i = 0; i < 14; i++) { const an = i / 14 * Math.PI * 2 + _cbH(i, 2), d = Rf * (1 + 0.5 * _cbE(k)), r = (5 + 9 * k) * u; ctx.beginPath(); ctx.arc(cs.x + Math.cos(an) * d, cs.y + Math.sin(an) * d, r, 0, Math.PI * 2); ctx.fill(); } }
  ctx.restore(); }
