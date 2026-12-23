// 🐺🦴 ===== UNCHILL GUY — CHAOS GẮN KHỚP (khối UK_* / _uk*) — anh 23/12: "t muốn n cũng linh hoạt và trông n real hơn" =====
// CHỈ LÀ PHẦN HÌNH (không đổi dame / nhịp / đường đi). Mảnh ảnh assets/img/unchillguy/UC_K_*.webp: GPT vẽ rời từng bộ phận theo ĐÚNG mẫu phim chaos_model.webp, cắt bằng tools/x/chaos-cat-manh.py.
// Lưng = 1 ảnh uốn theo xương sống · tay 3 đốt (bắp, cẳng, bàn vuốt) · chân 2 đốt + giày · bờm = nhiều lọn, mỗi lọn 1 chuỗi đốt có quán tính, bay ngược hướng chạy.
// Dáng: rình (1 tay chống đất, thở) · phi 4 chân · vồ cào trái / phải / hai tay · lao · gầm · trúng đòn. Toạ độ theo khung 960x700 của bộ UC_*, chân ở y 598, mặt quay phải.
const UK = { ON: true, W: 960, H: 700, SS: 1.6, GY: 598, X: 470, L: 205, TH: 138, SH: 132, UA: 138, FA: 134, HD: 86 };
const UK_IMG = {}; for (const k of ['TORSO', 'ARM', 'HEAD', 'HEAD2', 'CAP', 'LEG', 'LEGN', 'SHORTS', 'SHOE', 'EAR', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6']) { const im = new Image(); im._noMask = true; im.src = 'assets/img/unchillguy/UC_K_' + k + '.webp'; UK_IMG[k] = im; }
let _ukRd = false; const _ukReady = () => { if (_ukRd) return true; for (const k in UK_IMG) if (!_ucOk(UK_IMG[k])) return false; return (_ukRd = true); };
function _ukOn(f) { const B = f._uc; return !!(UK.ON && B && B.form && (B.ph === 'chaos' || (B.ph === 'roar' && B.t >= 7)) && !_ucWon(f) && _ukReady()); }
// lọn bờm: chỗ mọc so với gáy (x, y theo đầu) · hướng nghỉ · dài · dày · ảnh · lớp (0 sau lưng, 1 trước gáy)
const UK_MANE = [[-6, -76, -2.20, 205, 66, 1, 0], [-30, -74, -2.48, 262, 76, 2, 0], [-56, -62, -2.72, 305, 84, 3, 0], [-80, -44, -2.94, 330, 88, 4, 0], [-96, -20, 3.13, 330, 88, 5, 0], [-104, 8, 2.93, 300, 84, 6, 0], [-98, 34, 2.72, 250, 76, 1, 0],
  [8, -64, -2.40, 170, 56, 4, 1], [-18, -56, -2.70, 220, 66, 5, 1], [-44, -40, -2.95, 248, 72, 6, 1], [-62, -18, 3.10, 250, 72, 2, 1], [-70, 8, 2.84, 220, 66, 3, 1]];
const UK_K = { LEG: UK.TH + UK.SH, AK: 58, AX: 22, UA: UK.UA, FA: UK.FA, L: UK.L, hF: [26, 2], hN: [-26, -6], sF: [0.72, -66], sN: [0.74, 70] }, _ukF = n => _rgForm(n, UK_K), _ukHr = F => F.head - F.lean * 0.30 + 0.25;   // 🧍 dáng lấy từ bảng form chung RG_FORM
const UK_SEG = 6;
const _ukH = n => { const x = Math.sin(n * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const _ukMix = (a, b, k) => { for (let i = 0; i < a.length; i++) a[i] += (b[i] - a[i]) * k; };
function _ukNew(f) { return { tk: null, T: 0, ph: 0, run: 0, px: f.x, py: f.y, hx: -48, hy: -172, lean: 0.86, bend: 0, hr: 0, fn: [-300, 0, 0], ff: [48, 0, 0], an: [-190, -150, 1.6], af: [240, -52, 0.5], jaw: 0, en: 1, ef: -1, oy: 0, sn: -1, side: 0, age: 99, br: [0, 0], hs: [0, 0], ea: [0, 0], eb: [0, 0],
  mv: [0, 0], hair: UK_MANE.map(m => ({ a: Array(UK_SEG).fill(m[2]), v: Array(UK_SEG).fill(0) })) }; }
const _ukS = f => f._uc.crig || (f._uc.crig = _ukNew(f));

function _ukStep(f, B, R) {
  const vx = f.x - R.px, vy = f.y - R.py; R.px = f.x; R.py = f.y; const u = _ucU(), fx = (B.fl ? -vx : vx) / u, sp = Math.min(14, Math.hypot(vx, vy) / u), T = ++R.T, atk = B.ph === 'chaos' && B.poseT > 0 && B.pose && B.pose !== 'IDLE' && B.pose !== 'DASH', dash = B.poseT > 0 && B.pose === 'DASH', back = fx < -0.45 * sp;
  R.run += ((sp > 0.7 && !atk && !dash && !R.hurt && !back && B.ph === 'chaos' ? Math.min(1, sp / 2.0) : 0) - R.run) * 0.14; const w = R.run;
  // ── RÌNH: 1 tay chống đất, lưng phập phồng thở, dồn vai qua lại, đầu dò theo địch
  const b = Math.sin(T * 0.085), b2 = Math.sin(T * 0.041 + 0.8), tw = Math.sin(T * 0.19);
  let hx = -48 + 7 * b2, hy = -172 - 5 * b, lean = 0.86 + 0.035 * b + 0.03 * b2, bend = -15 - 5 * b, hr = -0.02 - 0.05 * b + 0.05 * b2, fn = [-292, 0, 0], ff = [50, 0, 0], an = [-178 + 8 * b2, -146 - 9 * b, 1.75 + 0.08 * tw], af = [236, -50, 0.55], k = 0.2, jaw = 0, en = 1, ef = -1, oy = 0; const form = (F, q) => { hx = _rgLerp(hx, F.hx, q); hy = _rgLerp(hy, F.hy, q); lean = _rgLerp(lean, F.lean, q); bend = _rgLerp(bend, F.bend, q); hr = _rgLerp(hr, _ukHr(F), q); fn = F.fn.slice(); ff = F.ff.slice(); an = F.an.slice(); af = F.af.slice(); en = F.en; ef = F.ef; oy = up(F); }, up = F => Math.max(0, Math.min(88, 245 - UK.GY - F.neck));   // dáng rướn cao: vẽ thấp xuống trong khung cho khỏi cụt mõm / bờm (_ucPose0 kéo lên lại)
  // ── PHI 4 CHÂN: tay trước và chân sau đạp ngược nhịp, lưng gập duỗi theo sải
  if (w > 0.02) { R.ph += (0.10 + 0.042 * Math.min(7, sp)); const P = R.ph, leg = (p, cx, A, H) => { const c = Math.cos(p), s = Math.sin(p); return [cx + A * c, -Math.max(0, s) * H, s > 0 ? 0.9 * s : -0.12 * c]; };
    const hand = (p, cx, A, H) => { const c = Math.cos(p), s = Math.max(0, Math.sin(p)); return [cx + A * c, -48 - s * H, 0.55 + 1.3 * s * (c < 0.3 ? 1 : 0.35)]; }, fl = Math.sin(P + 0.5);
    const m = (a, q) => { for (let i = 0; i < a.length; i++) a[i] = _rgLerp(a[i], q[i], w); };
    m(fn, leg(-P, -190, 168, 66)); m(ff, leg(-P - 0.95, -120, 168, 66)); m(an, hand(-P + Math.PI + 0.35, 168, 122, 86)); m(af, hand(-P + Math.PI - 0.25, 232, 118, 86));
    hx = _rgLerp(hx, -112 + 10 * fl, w); hy = _rgLerp(hy, -204 - 16 * Math.sin(P * 1 + 1.2), w); lean = _rgLerp(lean, 1.20 + 0.15 * fl, w); bend = _rgLerp(bend, -8 - 26 * fl, w); hr = _rgLerp(hr, -0.12 - 0.12 * fl, w); k = _rgLerp(k, 0.5, w); }
  // ── LAO (tốc biến / CRASHOUT): bật dài người, hai vuốt vươn trước, chân duỗi sau
  if (dash) { hx = -110; hy = -190; lean = 1.36; bend = 10; hr = -0.16; fn = [-372, -92, 1.0]; ff = [-320, -140, 1.1]; an = [262, -205, 0.1]; af = [330, -150, 0.25]; k = 0.75; jaw = 1; }
  // ── bị đánh lùi
  if (R.hurt || (!atk && !dash && back && sp > 1.8)) { const q = R.hurt ? 1 : 0.8, j = Math.sin(T * 0.5); form(_ukF('trung'), q); an[1] += 8 * j; af[1] -= 8 * j; hr += 0.05 * j; k = 0.5; jaw = 1; }
  // ── lấy đà: rụt vai, giơ vuốt ra sau đầu trước khi vồ (chỉ hình)
  if (!atk && !B.act && !dash && B.ph === 'chaos' && B.hit > 0 && B.hit <= 11) { const e = _ucTarget(f); if (e && Math.hypot(e.x - f.x, e.y - f.y) - _ucReach(f, e) < MELEE_REACH * 1.6) { form(_ukF('lay_da'), 1); k = 0.4; if (!R.side) { const t = an; an = [t[0] - 60, t[1], t[2]]; } else { const t = an, d = 96; an = [af[0] - d, af[1], af[2]]; af = [t[0] + d, t[1], t[2]]; en = 1; ef = _ukF('lay_da').en; } } }
  // ── VỒ CÀO: vuốt quét 1 cung từ trên xuống qua người địch, thân xoắn theo, rồi rê thêm một đoạn
  if (atk) { if (R.sn !== B.sn) { R.sn = B.sn; R.side ^= 1; R.age = 0; R.hs[1] += 0.045; } R.age++; const q = Math.min(1, R.age / 5), z = 1 - (1 - q) * (1 - q), aim = _ukAim(B), big = B.pose === 'KICK', hi = [230, -400, -0.75], lo = [300, -118, 0.85], c = Math.sin(Math.PI * z) * 92;
    const y0 = 90 * Math.sin(aim), arc = [_rgLerp(hi[0], lo[0], z) + c, _rgLerp(hi[1], lo[1], z) + y0, _rgLerp(hi[2], lo[2], z)]; k = 0.8; jaw = 1;
    { const A0 = _ukF('lay_da'), A1 = _ukF('cao'), l = (u, v) => _rgLerp(u, v, z); hx = l(A0.hx, A1.hx); hy = l(A0.hy, A1.hy); lean = l(A0.lean + 0.25, A1.lean) + 0.15 * Math.sin(aim); bend = l(A0.bend, A1.bend); hr = l(_ukHr(A0), _ukHr(A1)); oy = l(up(A0), up(A1)); fn = A1.fn.slice(); ff = A1.ff.slice();   // hông đi từ chân sau lên chân trước, 2 bàn chân ghim yên
      if (big) { an = [arc[0] - 34, arc[1] - 22, arc[2]]; af = arc.slice(); } else if (R.side) { af = arc; an = A1.af.slice(); an[0] -= 40; en = A1.ef; } else { an = [arc[0] - 26, arc[1], arc[2]]; af = [A1.af[0] - 20, A1.af[1] + 30, A1.af[2]]; ef = A1.ef; } } }
  // ── GẦM lúc biến: vươn cao, dang vuốt, há mồm, rung cả người
  if (B.ph === 'roar') { const q = Math.min(1, B.t / 12), j = Math.sin(T * 1.7) * 4; form(_ukF('gam'), 1); hx += j; lean += 0.33 * (1 - q); hr += 0.4 * (1 - q); an[1] += j; af[1] -= j; k = 0.45; jaw = 1; }
  // ── HÚ: nén người hít 1 nhịp rồi vươn thẳng dậy, ngửa cổ lên trời, vuốt xoè hai bên
  const A = B.act && B.act.k === 'howl' ? B.act : null; if (A && A.ph !== 'cut') { const q = A.ph === 'howl' ? A.t : 99, j = Math.sin(T * 1.3) * 3; if (q < 9) { form(_ukF('hu_nen'), 1); k = 0.35; } else { form(_ukF('hu'), 1); hr += 0.03 * Math.sin(T * 0.6); an[1] += j; af[1] -= j; k = 0.34; jaw = 1; } }
  R.hx += (hx - R.hx) * k; R.hy += (hy - R.hy) * k; R.lean += (lean - R.lean) * k; R.bend += (bend - R.bend) * k; R.hr += (hr - R.hr) * k * 0.8; _ukMix(R.fn, fn, k); _ukMix(R.ff, ff, k); _ukMix(R.an, an, k); _ukMix(R.af, af, k); R.en += (en - R.en) * k; R.ef += (ef - R.ef) * k; R.oy += (oy - R.oy) * k; R.jaw = jaw; R.b = b;
  // ── quán tính: đầu, tai, bờm
  const dv = [fx - R.mv[0], vy / u - R.mv[1]]; R.mv[0] += dv[0] * 0.35; R.mv[1] += dv[1] * 0.35;
  _rgSpring(R.hs, -0.012 * dv[0], 0.14, 0.80); _rgSpring(R.ea, -0.05 * R.mv[0] - R.hs[0] * 2 + (T % 210 < 5 ? 0.35 : 0), 0.2, 0.8); _rgSpring(R.eb, -0.06 * R.mv[0] - R.hs[0] * 2.4 + (T % 290 < 5 ? 0.3 : 0), 0.16, 0.83);
  const head = Math.max(-0.30, R.lean * 0.30 - 0.25 + R.hr), wx = -R.mv[0] * 0.30, wy = -R.mv[1] * 0.30, gust = 0.75 + 0.35 * Math.sin(T * 0.023);
  for (let i = 0; i < UK_MANE.length; i++) { const M = UK_MANE[i], H = R.hair[i], ph = _ukH(i) * 6.28, s1 = 0.055 + 0.03 * _ukH(i + 40) + 0.012 * Math.min(6, sp);
    for (let j = 0; j < UK_SEG; j++) { const q = (j + 1) / UK_SEG, base = M[2] + head * (1 - q * 0.75), gx = Math.cos(base) + (wx - 0.10) * q * 1.5, gy = Math.sin(base) + (wy + 0.10) * q * 1.5; let tg = Math.atan2(gy, gx) + gust * (0.07 + 0.19 * q) * Math.sin(T * s1 - j * 0.8 + ph);
      if (j) tg = H.a[j - 1] + Math.max(-0.62, Math.min(0.62, _rgAng(H.a[j - 1], tg)));   // đốt sau không gập gắt so với đốt trước
      H.v[j] = (H.v[j] + _rgAng(H.a[j], tg) * (0.15 - 0.085 * q)) * (0.80 + 0.06 * q); H.a[j] += H.v[j]; } } }
function _ukAim(B) { const a = B.fl ? Math.PI - B.a : B.a, r = Math.atan2(Math.sin(a), Math.cos(a)); return Math.max(-0.6, Math.min(0.6, r)); }
function _ukTilt(B) { const a = B.fl ? Math.PI - B.a : B.a, r = Math.atan2(Math.sin(a), Math.cos(a)); return Math.max(-0.6, Math.min(0.6, r - _ukAim(B) * 0.4)) * (B.fl ? -1 : 1); }

function _ukPaint(g, R) { const I = UK_IMG, X = UK.X, G = UK.GY + (R.oy || 0), hx = X + R.hx, hy = G + R.hy, dx = Math.sin(R.lean), dy = -Math.cos(R.lean), nx = dy, ny = -dx, L = UK.L * (1 + 0.012 * R.b);   // d = xương sống đi lên, n = phía lưng
  const at = (l, s) => [hx + dx * L * l + nx * s, hy + dy * L * l + ny * s], neck = at(1, 0), mid = at(0.5, -R.bend);
  const hr = R.lean * 0.30 - 0.25 + R.hr + R.hs[0], ch = Math.cos(hr), sh = Math.sin(hr), nk = at(0.99, 6), hl = (x, y) => [nk[0] + x * ch - y * sh, nk[1] + x * sh + y * ch];
  const lock = i => { const M = UK_MANE[i], H = R.hair[i], P = [hl(M[0], M[1])], s = M[3] / UK_SEG; for (let j = 0; j < UK_SEG; j++) { const p = P[j]; P.push([p[0] + Math.cos(H.a[j]) * s, p[1] + Math.sin(H.a[j]) * s]); }
    const C = []; for (let j = 0; j < P.length - 1; j++) { const p0 = P[Math.max(0, j - 1)], p1 = P[j], p2 = P[j + 1], p3 = P[Math.min(P.length - 1, j + 2)]; for (let q = 0; q < 4; q++) { const t = q / 4, t2 = t * t, t3 = t2 * t, c = d => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t3); C.push([c(0), c(1)]); } } C.push(P[P.length - 1]);
    _rgStrip(g, I['M' + M[5]], _rgEven(C, 13), { ax: 'x', th: M[4], c: 0.5 }); };
  const arm = (S, h) => { const J = _rgIK(S[0], S[1], X + h[0], G + h[1], UK.UA, UK.FA, S === sF ? (R.ef ?? -1) : (R.en ?? 1)), a = h[2]; _rgStrip(g, I.ARM, _rgPathN([[J[0], J[1]], [J[2], J[3]], [J[4], J[5]], [J[4] + Math.cos(a) * UK.HD, J[5] + Math.sin(a) * UK.HD]], 40, [46, 0], 26), { ax: 'x', th: 122 }); };
  const leg = (im, ox, oy, ft) => { const h = [hx + ox, hy + oy], r = ft[2], ax = X + ft[0] - 22 * Math.cos(r) + 58 * Math.sin(r), ay = G + ft[1] - 58 * Math.cos(r) - 22 * Math.sin(r), J = _rgIK(h[0], h[1], ax, ay, UK.TH, UK.SH, -1);
    _rgStrip(g, im, _rgPathN([[J[0], J[1]], [J[2], J[3]], [J[4], J[5]], [J[4] - 30 * Math.sin(r), J[5] + 30 * Math.cos(r)]], 58, [44, 0], 26), { ax: 'y', th: 152 }); _rgPart(g, I.SHOE, J[4], J[5], r, 0.32, 0.24, 148); };
  const sF = at(0.72, -66), sN = at(0.74, 70);
  for (let i = 0; i < UK_MANE.length; i++) if (!UK_MANE[i][6]) lock(i);
  arm(sF, R.af); leg(I.LEG, 26, 2, R.ff); leg(I.LEGN, -26, -6, R.fn);
  _rgStrip(g, I.TORSO, _rgEven([at(1.06, 0), at(0.8, -R.bend * 0.5), mid, at(0.25, -R.bend * 0.6), at(-0.06, 0)], 12), { ax: 'y', th: 226 * (1 + 0.014 * R.b) });
  _rgPart(g, I.SHORTS, hx, hy, R.lean * 0.38, 0.5, 0.36, 206);
  arm(sN, R.an);
  { const m = hl(96, -8); R.mo = [m[0], m[1], hr + 0.12]; }   // miệng (toạ độ khung) → vạch tiếng hú
  const e1 = hl(-20, -74), e2 = hl(16, -82);
  _rgPart(g, I.CAP, nk[0], nk[1], hr, 0.66, 0.62, 262); for (let i = 0; i < UK_MANE.length; i++) if (UK_MANE[i][6]) lock(i);
  _rgPart(g, I.EAR, e2[0], e2[1], hr - 0.50 + R.eb[0], 0.5, 0.94, 40); _rgPart(g, R.jaw ? I.HEAD2 : I.HEAD, nk[0], nk[1], hr, 0.30, 0.66, 232); _rgPart(g, I.EAR, e1[0], e1[1], hr - 0.86 + R.ea[0], 0.5, 0.94, 46); }

function _ukFrame(f) { const B = f._uc, R = _ukS(f), S = UK.SS, WW = Math.round(UK.W * S), HH = Math.round(UK.H * S); if (!R.cv) { R.cv = _rgCanvas(WW, HH); R.c0 = _rgCanvas(WW, HH); R.c1 = _rgCanvas(WW, HH); }
  const hard = typeof _hardCC === 'function' && _hardCC(f), frz = hard || (f.stun || 0) > 0;
  if (R.tk === null || Math.abs(tick - R.tk) > 40) { R.tk = tick - 1; R.px = f.x; R.py = f.y; }
  const n = Math.min(4, tick - R.tk); if (n <= 0 && R.done) return R.cv; R.tk = tick; if (!frz) R.hurtN = 0;
  if (frz && R.done && (hard || (R.hurtN || 0) >= 8)) { R.px = f.x; R.py = f.y; return R.cv; }   // ⛔ khống chế cứng: đứng đơ đúng dáng lúc bị (cả bờm)
  R.hurt = frz && !hard; if (R.hurt) R.hurtN = (R.hurtN || 0) + n;
  const vx = (f.x - R.px) / Math.max(1, n), vy = (f.y - R.py) / Math.max(1, n); for (let i = n; i > 0; i--) _ukStep({ x: f.x - vx * (i - 1), y: f.y - vy * (i - 1), size: f.size, team: f.team }, B, R);
  const A = B.act && B.act.k === 'howl' ? B.act : null, ds = !A ? 0 : A.ph === 'out' ? Math.min(1, A.t / _ucT(UC.OUT_T)) : A.ph === 'cut' ? 1 : A.ph === 'back' ? Math.max(0, 1 - A.t / _ucT(UC.BACK_T * 0.65)) : 0;
  if (ds >= 1) { R.cv.getContext('2d').clearRect(0, 0, WW, HH); _rgDirty(R.cv); R.cv._ucv = true; R.done = true; return R.cv; }
  const g0 = R.c0.getContext('2d'); g0.setTransform(1, 0, 0, 1, 0, 0); g0.clearRect(0, 0, WW, HH); g0.setTransform(S, 0, 0, S, 0, 0); g0.imageSmoothingQuality = 'high'; _ukPaint(g0, R);
  const g1 = R.c1.getContext('2d'); g1.globalCompositeOperation = 'copy'; g1.drawImage(R.c0, 0, 0); g1.globalCompositeOperation = 'source-in'; g1.fillStyle = '#c4122a'; g1.fillRect(0, 0, WW, HH); g1.globalCompositeOperation = 'source-over';
  const g = R.cv.getContext('2d'), r = 3 * S; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, WW, HH);
  if (ds > 0) { g1.globalCompositeOperation = 'source-in'; g1.fillStyle = '#09070d'; g1.fillRect(0, 0, WW, HH); g1.globalCompositeOperation = 'source-over';   // 🌫️ tan thành bóng đen, nhoè dài về sau rồi mất / tụ lại
    for (let i = 9; i >= 0; i--) { g.globalAlpha = Math.min(1, (1 - ds) * 1.5) * (i ? 0.26 * (1 - i / 11) : 0.75); g.drawImage(R.c1, -i * ds * 34 * S, -i * i * ds * 0.5 * S); } g.globalAlpha = Math.max(0, 1 - ds * 2.2); g.drawImage(R.c0, 0, 0); g.globalAlpha = 1; _rgDirty(R.cv); R.cv._ucv = true; R.cv._noOl = true; R.done = true; return R.cv; }
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.drawImage(R.c1, Math.cos(a) * r, Math.sin(a) * r); } g.drawImage(R.c0, 0, 0);   // mép đỏ quanh cả người như trong phim
  _rgDirty(R.cv); R.cv._ucv = true; R.cv._noOl = false; R.done = true; return R.cv; }

// 👤 BÓNG MỜ lúc cào siêu tốc: 3 dáng vồ dựng sẵn 1 lần, phủ đen, nhoè dọc theo hướng lao → chỉ thấy cái bóng vụt qua
const UK_GH = []; function _ukGhostImg(n) { if (UK_GH[n]) return UK_GH[n]; if (!_ukReady()) return null; const S = 0.9, w = UK.W * S, h = UK.H * S, R = _ukNew({ x: 0, y: 0 }), P = [{ an: [150, -390, -0.7], af: [336, -250, 0.1] }, { an: [330, -150, 0.6], af: [250, -330, -0.3] }, { an: [300, -290, -0.2], af: [330, -190, 0.3] }][n];
  Object.assign(R, { hx: -120, hy: -190, lean: 1.28, bend: 4, hr: -0.2, fn: [-376, -96, 1.0], ff: [-300, -150, 1.0], jaw: 1, b: 0 }, P); R.hair.forEach((H, i) => { for (let j = 0; j < UK_SEG; j++) H.a[j] = Math.PI + (_ukH(i) - 0.5) * 0.5 + 0.12 * Math.sin(j + i); });
  const a = _rgCanvas(w, h), g = a.getContext('2d'); g.scale(S, S); _ukPaint(g, R); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(8,6,12,0.66)'; g.fillRect(0, 0, UK.W, UK.H);
  const c = _rgCanvas(w, h), q = c.getContext('2d'); for (let i = 13; i >= 0; i--) { q.globalAlpha = i ? 0.13 : 0.62; q.drawImage(a, -i * 17 * S, 0); } return (UK_GH[n] = c); }
function _ukGhostDraw(q) { const im = _ukGhostImg(q.n % 3); if (!im) return; const w = q.s * 2 * UC_VIS * (typeof _visK === 'function' ? _visK() : 1), h = w * UK.H / UK.W, sy = Math.cos(q.a) < 0 ? -1 : 1, fade = q.t <= 7 ? 1 : Math.max(0, 1 - (q.t - 7) / (q.T - 7));
  for (let i = 5; i >= 0; i--) { const k = Math.min(1, (q.t + 1) / 8) - i * 0.085; if (k < 0) continue; ctx.save(); ctx.translate(q.x0 + (q.x1 - q.x0) * k, q.y0 + (q.y1 - q.y0) * k); ctx.rotate(q.a); ctx.scale(1, sy); ctx.globalAlpha *= (i ? 0.30 * (1 - i / 6) : 0.80) * fade; ctx.drawImage(im, -w / 2, -h * 0.56, w, h); ctx.restore(); } }
