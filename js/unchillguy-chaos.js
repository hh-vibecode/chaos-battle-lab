// 🐺🎞️ ===== UNCHILL GUY — CHAOS VẼ TỪNG KHUNG (khối UQ_* / _uk*) — anh 23/12: "làm png, m làm cho t nhiều khung ra là được, mỗi chuỗi ít nhất 20 frame", "24fps là đẹp" =====
// CHỈ LÀ PHẦN HÌNH (không đổi dame / nhịp / đường đi). THAY bộ khớp ghép mảnh (bị chê "lộn xộn"). Mỗi chuỗi = 1 tấm 6x4 = 24 khung vẽ liền cả con, GPT vẽ từ ảnh mẫu, cắt bằng tools/x/khung-tu-tam.py.
// rình (thở, lặp) · chạy (2 sải, lặp) · vồ (2 nhát: chém xuống rồi chém ngang) · hú · gầm · trúng đòn. Mặt quay phải, chân ở y 0.95 của ô.
const UQ = { ON: true, W: 960, H: 700, SS: 1.25, GY: 598, X: 470, O: 512, K: 0.98, FPS: 24, FOOT: 0.95 };   // K: 1 điểm ảnh của ô = bao nhiêu điểm trên khung 960x700 · FPS: 24 hình / giây
const UQ_IMG = {}, UQ_KEYS = ['RINH', 'CHAY', 'VO', 'HU', 'GAM', 'TRUNG'];
function _uqLoad() { _uqFxLoad(); for (const k of UQ_KEYS) if (!UQ_IMG[k]) { const im = new Image(); im._noMask = true; im.src = 'assets/img/unchillguy/UC_Q_' + k + '.webp'; UQ_IMG[k] = im; } }   // nạp lúc Unchill Guy vào trận (6 tấm ~4 MB, không bắt ai cũng phải tải)
let _uqRd = false; const _ukReady = () => { if (_uqRd) return true; _uqLoad(); for (const k of UQ_KEYS) if (!_ucOk(UQ_IMG[k])) return false; return (_uqRd = true); };
function _ukOn(f) { const B = f._uc; if (UQ.ON && B) _uqLoad(); return !!(UQ.ON && B && B.form && (B.ph === 'chaos' || B.ph === 'roar') && !_ucWon(f) && _ukReady()); }
// đỉnh đầu từng khung (điểm ảnh trong ô 512, công cụ in ra) → thanh máu luôn nằm trên đầu
const UQ_TOP = {
  RINH: [110, 108, 110, 108, 106, 106, 104, 99, 102, 102, 99, 101, 101, 101, 109, 108, 108, 109, 109, 108, 109, 109, 111, 108],
  CHAY: [120, 114, 112, 112, 105, 109, 115, 117, 118, 119, 119, 120, 109, 109, 109, 110, 108, 108, 108, 109, 109, 116, 117, 117],
  VO: [113, 119, 110, 119, 120, 114, 108, 113, 113, 112, 109, 102, 93, 96, 105, 107, 108, 120, 121, 121, 123, 120, 120, 121],
  HU: [114, 121, 132, 145, 134, 106, 102, 93, 88, 87, 82, 78, 77, 79, 80, 81, 82, 85, 87, 112, 118, 124, 125, 125],
  GAM: [152, 147, 142, 139, 130, 124, 122, 121, 122, 122, 122, 122, 122, 122, 122, 121, 122, 120, 123, 123, 124, 124, 124, 123],
  TRUNG: [115, 116, 119, 122, 114, 104, 106, 93, 91, 92, 97, 107, 108, 120, 127, 137, 147, 151, 130, 120, 121, 120, 120, 120] };
// VỒ: 20 khung có việc của tấm VO (bỏ 4 khung đứng cuối), mỗi nhát 10 khung = 0.42s ≈ đúng nhịp đánh 0.45s. Nhát 1 chạm ở vị trí 3, nhát 2 ở vị trí 13.
const UQ_SEQ = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], UQ_HIT = 3, UQ_HALF = 10;
const _uqMod = (a, n) => ((a % n) + n) % n;
const _uqNew = f => ({ k: 'RINH', i: 0, tk: null, px: f.x, py: f.y, run: 0, sw: 999, sn: f._uc.sn || 0, side: 0, top: null, cv: null, last: '' });
const _ukS = f => f._uc.crig || (f._uc.crig = _uqNew(f));

// chọn chuỗi + khung cho 1 nhịp game
function _uqStep(f, B, R, hurt) { const vx = f.x - R.px, vy = f.y - R.py, sp = Math.hypot(vx, vy) / _ucU(); R.px = f.x; R.py = f.y; R.run += ((sp > 0.7 ? 1 : 0) - R.run) * 0.18;
  const set = (k, i) => { if (R.k !== k) { R.k = k; R.i = i; } }, fpt = UQ.FPS / _egTps(), adv = (q = 1) => { R.i += fpt * q; }, A = B.act;
  if (B.ph === 'roar') { set('GAM', 0); adv(); if (R.i > 20) R.i = 20; return; }
  if (A && A.k === 'howl') { R.sn = B.sn; R.sw = 999; if (A.ph === 'cut') return; if (A.ph === 'back') { set('RINH', 0); R.k = 'RINH'; adv(); return; } if (R.k !== 'HU' || A.t <= 1 && A.ph === 'howl' && R.i > 4) { R.k = 'HU'; R.i = 1; } adv(); if (R.i > 19) R.i = 19; return; }
  // VỒ: có nhát mới → nhát đó đang ở đúng khung chạm; giữa 2 nhát chạy tiếp theo đồng hồ, tự kịp lấy đà cho nhát sau
  if (B.sn !== R.sn && B.ph === 'chaos') { R.sn = B.sn; R.side ^= 1; R.sw = 0; } else R.sw++;
  const crash = A && A.k === 'crash', T = _ucT(UC.HIT_S);
  if (crash && A.ph === 'rush') { R.k = 'VO'; R.i = 14; R.sn = B.sn; R.sw = 999; return; }                       // lao: vuốt vươn thẳng tới trước
  const sw = R.side ? 0 : UQ_HALF;                                                                 // nhát vừa rồi là nhát nào
  if (crash && A.ph !== 'wind') { const n = Math.min(2, Math.floor(R.sw * fpt * 1.2)); R.k = 'VO'; R.i = UQ_SEQ[_uqMod(sw + UQ_HIT + n, 20)]; return; }   // dồn dập 5 nhịp / cú: chỉ còn khung chạm + quét
  if (crash) { R.k = 'VO'; R.i = UQ_SEQ[_uqMod(sw + UQ_HALF + Math.min(2, Math.floor(R.sw * 0.25)), 20)]; return; }                                          // nén người trước cú kết
  const e = !hurt && B.ph === 'chaos' && B.hit > 0 ? _ucTarget(f) : null, near = e && Math.hypot(e.x - f.x, e.y - f.y) - _ucReach(f, e) < MELEE_REACH * 1.6;
  if (!hurt && (R.sw < T * 0.7 || (near && B.hit <= T * 0.6))) { const q = near ? UQ_HALF * (1 - B.hit / T) : R.sw * UQ_HALF / T; if (near || q < 6.5) { R.k = 'VO'; R.i = UQ_SEQ[_uqMod(sw + UQ_HIT + Math.floor(Math.min(q, UQ_HALF - 0.01)), 20)]; return; } }
  if (hurt) { if (R.k !== 'TRUNG' || R.i > 22) { R.k = 'TRUNG'; R.i = 1; } else adv(); return; }
  if (R.k === 'TRUNG' && R.i < 22) { adv(R.i < 9 ? 1.6 : 2.4); return; }                           // hết choáng: gượng dậy nốt cho liền, không nhảy dáng
  if (R.k === 'GAM' && R.i < 22) { adv(1.4); return; }
  if (R.run > 0.5) { set('CHAY', 0); adv(Math.max(0.85, Math.min(1.5, sp / 2.6))); R.i = _uqMod(R.i, 24); return; }
  set('RINH', 0); adv(); R.i = _uqMod(R.i, 24); }

const _uqCell = (g, k, i) => { const n = Math.max(0, Math.min(23, Math.floor(i))), O = UQ.O, w = O * UQ.K; g.drawImage(UQ_IMG[k], (n % 6) * O, Math.floor(n / 6) * O, O, O, UQ.X - w / 2, UQ.GY - w * UQ.FOOT, w, w); };
// 💥 HIỆU ỨNG MỰC VẼ TỪNG KHUNG (anh 23/12 "thêm effect nữa là auke") — 3 món: vệt vuốt theo tay · luồng tiếng hú · mực trào lúc biến hình. Cắt bằng tools/x/khung-hieu-ung.py.
const UQ_E = {}, UQ_EF = { VUT: [4, 12, 480], HU: [6, 24, 384], NO: [6, 24, 448] };   // tên: [số cột, số khung, cỡ ô]
function _uqFxLoad() { for (const k in UQ_EF) if (!UQ_E[k]) { const im = new Image(); im._noMask = true; im.src = 'assets/img/unchillguy/UC_E_' + k + '.webp'; UQ_E[k] = im; } }
function _uqFx(g, k, i, x, y, z) { const [C, N, O] = UQ_EF[k], im = UQ_E[k], n = Math.floor(i); if (n < 0 || n >= N || !_ucOk(im)) return false; g.drawImage(im, (n % C) * O, Math.floor(n / C) * O, O, O, x, y, z, z); return true; }
// khung vồ → khung vệt vuốt: tay còn sau đầu thì vệt mới nhú, tay chạm địch thì vệt đủ vòng, rồi rã dần
const UQ_VUT = { 3: 0, 4: 2, 5: 3, 6: 4, 7: 6, 8: 7, 9: 8, 10: 9, 13: 0, 14: 2, 15: 3, 16: 4, 17: 6, 18: 7, 19: 8, 20: 9 };
// vẽ ở LỚP DƯỚI thân (đầu + mặt luôn đè lên vệt, không bị viền trắng), xoay xuôi về phía trước mặt, nghiêng theo người
function _uqVut(f) { const B = f._uc, R = B && B.crig, V = f._bodyVis; if (!R || !V || f.dead || R.k !== 'VO' || B.ph !== 'chaos' || !_ukOn(f)) return; const v = UQ_VUT[Math.floor(R.i)]; if (v == null) return; const u = Math.abs(V.w) / UQ.W, z = UQ.O * UQ.K * 1.06 * u;
  ctx.save(); ctx.translate(V.x, V.y); ctx.scale(B.fl ? -1 : 1, 1); ctx.rotate(_ukAim(B) * 0.5); ctx.translate((UQ.X + 62 - UQ.W / 2) * u, (UQ.GY - UQ.O * UQ.K * 0.46 - UQ.H / 2) * u); ctx.rotate(0.42); _uqFx(ctx, 'VUT', v, -z / 2, -z / 2, z); ctx.restore(); }
function _ukAim(B) { const a = B.fl ? Math.PI - B.a : B.a, r = Math.atan2(Math.sin(a), Math.cos(a)); return Math.max(-0.6, Math.min(0.6, r)); }
const _ukTilt = B => _ukAim(B) * 0.5 * (B.fl ? -1 : 1);   // cả người nghiêng theo hướng địch lúc vồ

function _ukFrame(f) { const B = f._uc, R = _ukS(f), S = UQ.SS, WW = Math.round(UQ.W * S), HH = Math.round(UQ.H * S); if (!R.cv) { R.cv = _rgCanvas(WW, HH); R.c1 = _rgCanvas(WW, HH); }
  const hard = typeof _hardCC === 'function' && _hardCC(f), frz = hard || (f.stun || 0) > 0;
  if (R.tk === null || Math.abs(tick - R.tk) > 40) { R.tk = tick - 1; R.px = f.x; R.py = f.y; }
  const n = Math.min(4, tick - R.tk); if (n <= 0 && R.done) return R.cv; R.tk = tick;
  if (hard && R.done) { R.px = f.x; R.py = f.y; return R.cv; }   // ⛔ khống chế cứng: đứng đơ đúng khung lúc bị
  const X0 = R.px, Y0 = R.py; for (let i = 1; i <= Math.max(1, n); i++) _uqStep({ x: X0 + (f.x - X0) * i / Math.max(1, n), y: Y0 + (f.y - Y0) * i / Math.max(1, n), size: f.size, team: f.team }, B, R, frz);
  const A = B.act && B.act.k === 'howl' ? B.act : null, ds = !A ? 0 : A.ph === 'out' ? Math.min(1, A.t / _ucT(UC.OUT_T)) : A.ph === 'cut' ? 1 : A.ph === 'back' ? Math.max(0, 1 - A.t / _ucT(UC.BACK_T * 0.65)) : 0;
  const ink = B.ph === 'roar' && B.t < 7, key = R.k + Math.floor(R.i) + '|' + ds.toFixed(3) + (ink ? 'i' : ''); { const m = A && A.ph === 'howl' && R.i > 6; R.mo = [UQ.X + 86, UQ.GY - UQ.O * UQ.K * (UQ.FOOT - 0.22), m ? -0.5 : -0.2]; }
  if (key === R.last && R.done) return R.cv; R.last = key; R.done = true; R.cv._ucv = true;
  const g = R.cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, WW, HH); _rgDirty(R.cv); R.cv._noOl = ds > 0; if (ds >= 1) return R.cv;
  g.imageSmoothingQuality = 'high'; if (!ds) { g.setTransform(S, 0, 0, S, 0, 0); _uqCell(g, R.k, R.i); if (ink) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(4,3,8,0.86)'; g.fillRect(0, 0, UQ.W, UQ.H); g.globalCompositeOperation = 'source-over'; } return R.cv; }   // vừa biến: chớp bóng mực
  const g1 = R.c1.getContext('2d'); g1.setTransform(1, 0, 0, 1, 0, 0); g1.globalCompositeOperation = 'source-over'; g1.clearRect(0, 0, WW, HH); g1.setTransform(S, 0, 0, S, 0, 0); _uqCell(g1, R.k, R.i); g1.globalCompositeOperation = 'source-in'; g1.fillStyle = '#09070d'; g1.fillRect(0, 0, UQ.W, UQ.H);
  for (let i = 9; i >= 0; i--) { g.globalAlpha = Math.min(1, (1 - ds) * 1.5) * (i ? 0.26 * (1 - i / 11) : 0.75); g.drawImage(R.c1, -i * ds * 34 * S, -i * i * ds * 0.5 * S); }   // 🌫️ tan thành bóng đen, nhoè dài về sau rồi mất / tụ lại
  g.globalAlpha = Math.max(0, 1 - ds * 2.2); g.setTransform(S, 0, 0, S, 0, 0); _uqCell(g, R.k, R.i); g.globalAlpha = 1; return R.cv; }
// đỉnh đầu, đo từ GIỮA khung lên (phần của chiều cao khung) → chỗ đặt thanh máu (lên nhanh, xuống chậm cho khỏi giật)
function _ukTop(f) { const R = f._uc.crig; if (!R || !R.k) return 0.173; if (R.tpT !== tick) { R.tpT = tick; const t = UQ_TOP[R.k], y = t ? t[Math.max(0, Math.min(23, Math.floor(R.i)))] : 110, w = 0.525 - (UQ.GY - UQ.O * UQ.K * (UQ.FOOT - y / UQ.O)) / UQ.H; R.tp = R.tp == null ? w : R.tp + (w - R.tp) * (w > R.tp ? 0.3 : 0.05); } return R.tp; }

// 👤 BÓNG MỜ lúc cào siêu tốc: 3 khung vồ phủ đen, nhoè dọc theo hướng lao → chỉ thấy cái bóng vụt qua
const UK_GH = []; function _ukGhostImg(n) { if (UK_GH[n]) return UK_GH[n]; if (!_ukReady()) return null; const S = 0.9, w = UQ.W * S, h = UQ.H * S, a = _rgCanvas(w, h), g = a.getContext('2d'); g.scale(S, S); g.translate(UQ.X, UQ.GY - 200); g.rotate(0.12); g.translate(-UQ.X, -UQ.GY + 200); _uqCell(g, 'VO', [14, 5, 15][n]);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(8,6,12,0.66)'; g.fillRect(-200, -200, UQ.W + 400, UQ.H + 400); const c = _rgCanvas(w, h), q = c.getContext('2d'); for (let i = 13; i >= 0; i--) { q.globalAlpha = i ? 0.13 : 0.62; q.drawImage(a, -i * 17 * S, 0); } return (UK_GH[n] = c); }
function _ukGhostDraw(q) { const im = _ukGhostImg(q.n % 3); if (!im) return; const w = q.s * 2 * UC_VIS * (typeof _visK === 'function' ? _visK() : 1), h = w * UQ.H / UQ.W, sy = Math.cos(q.a) < 0 ? -1 : 1, fade = q.t <= 7 ? 1 : Math.max(0, 1 - (q.t - 7) / (q.T - 7));
  for (let i = 5; i >= 0; i--) { const k = Math.min(1, (q.t + 1) / 8) - i * 0.085; if (k < 0) continue; ctx.save(); ctx.translate(q.x0 + (q.x1 - q.x0) * k, q.y0 + (q.y1 - q.y0) * k); ctx.rotate(q.a); ctx.scale(1, sy); ctx.globalAlpha *= (i ? 0.30 * (1 - i / 6) : 0.80) * fade; ctx.drawImage(im, -w / 2, -h * 0.56, w, h); ctx.restore(); } }
