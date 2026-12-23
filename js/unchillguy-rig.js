// 🐺🦴 ===== UNCHILL GUY GẮN KHỚP — dạng áo rách (khối UR_* / _ur*) — anh duyệt làm thử 23/12: đứng thủ · chạy · đấm (thêm đá vì cùng bộ khớp) =====
// CHỈ LÀ PHẦN HÌNH: không đổi dame / nhịp / đường đi → seed cũ ra đúng trận cũ. Mảnh ảnh: assets/img/unchillguy/UC_R_*.webp (GPT vẽ theo đúng UC_U_IDLE, cắt bằng tools/x/rig-cat-manh.py).
// Toạ độ theo khung 960x700 của bộ UC_* (chân ở y 600, mặt quay phải) → đổi qua lại với các khung vẽ sẵn không nhảy cỡ.
const UR = { ON: false /* bản gắn khớp: chờ anh duyệt clip so sánh rồi bật */, W: 960, H: 700, GY: 598, X: 478, TH: 82, SH: 88, UA: 90, FA: 104 };
const UR_IMG = {}; for (const k of ['HEAD', 'HEAD2', 'EAR1', 'EAR2', 'TORSO', 'ARM', 'LEG', 'LEGN', 'SHOE']) { const im = new Image(); im._noMask = true; im.src = 'assets/img/unchillguy/UC_R_' + k + '.webp'; UR_IMG[k] = im; }
const _urReady = () => { for (const k in UR_IMG) if (!_ucOk(UR_IMG[k])) return false; return true; };
// dạng áo rách, đang đánh bình thường → dùng khớp (dậm / biến hình / vạch lướt vẫn khung vẽ sẵn)
function _urOn(f) { const B = f._uc; return !!(UR.ON && B && B.ph === 'chaos' && !B.form && !_ucWon(f) && !(B.poseT > 0 && B.pose === 'DASH') && _urReady()); }
function _urS(f) { const B = f._uc; return B.rig || (B.rig = { tk: null, ph: 0, run: 0, px: f.x, py: f.y, bob: 0, hx: 0, hy: -170, lean: 0.12, hr: 0, fn: [-105, 0, 0], ff: [105, 0, 0], an: [-18, 12], af: [95, 30], ea: [0, 0], eb: [0, 0], hs: [0, 0], ty: [0, 0], st: 1, mouth: 0, sn: -1, side: 0 }); }
// góc đánh so với mặt: tay lo phần −0.3…0.5 rad, phần dư cả người nghiêng theo (_urTilt) → nắm đấm chĩa đúng địch mà tay không che mặt
function _urRaw(B) { const a = B.fl ? Math.PI - B.a : B.a; return Math.atan2(Math.sin(a), Math.cos(a)); }
function _urAim(B) { return Math.max(-0.3, Math.min(0.5, _urRaw(B))); }
function _urTilt(B) { return Math.max(-0.75, Math.min(0.75, _urRaw(B) - _urAim(B))) * (B.fl ? -1 : 1); }
const _urMix = (a, b, k) => { for (let i = 0; i < a.length; i++) a[i] += (b[i] - a[i]) * k; };

// 1 nhịp (1/60 s): tính dáng muốn có rồi kéo dáng hiện tại về đó, tai / đầu theo quán tính
function _urStep(f, B, R) {
  const vx = f.x - R.px, vy = f.y - R.py; R.px = f.x; R.py = f.y; const sp = Math.min(12, Math.hypot(vx, vy)) / _ucU(), fwd = (B.fl ? -vx : vx) < -0.4 * Math.hypot(vx, vy) ? -1 : 1;
  const T = R.T = (R.T || 0) + 1, atk = B.poseT > 0 && B.pose && B.pose !== 'IDLE';
  R.run += ((sp > 0.9 && !atk && !B.act && !R.hurt ? Math.min(1, (sp - 0.5) / 1.6) : 0) - R.run) * 0.22; const w = R.run;
  R.ph += (0.10 + 0.075 * Math.min(5, sp)) * fwd * (w > 0.02 ? 1 : 0);
  // ── thế thủ: nhún kiểu võ sĩ, dồn trọng tâm qua lại, 2 nắm đấm lắc lệch pha
  const b = Math.sin(T * 0.17), b2 = Math.sin(T * 0.085), hop = Math.abs(Math.sin(T * 0.085 + 0.6));
  let hx = 6 * b2, hy = -124 - 18 * hop, lean = 0.16 + 0.04 * b2, hr = -0.03 * b, fn = [-142, 0, 0], ff = [116, 0, 0], an = [6 + 9 * Math.sin(T * 0.17 + 1), 47 + 10 * b], af = [142 + 12 * Math.sin(T * 0.17 + 2.4), 26 + 14 * Math.sin(T * 0.17 + 0.7)], k = 0.3, mouth = 0, st = 1;
  // ── chạy: chân guồng theo quãng đường, người chúi tới, tay đánh ngược chân
  if (w > 0.02) { const leg = p => { const c = Math.cos(p), s = Math.sin(p); return [c * 152 - 22, -Math.max(0, s) * 104 - (c < -0.5 ? 10 : 0), s > 0 ? 0.95 * s * (c < 0.2 ? 1 : 0.3) - 0.35 * Math.max(0, c) : 0.25 * Math.max(0, -c)]; };
    const P = -R.ph, m = (a, q) => { for (let i = 0; i < a.length; i++) a[i] = _rgLerp(a[i], q[i], w); }; void P;
    m(fn, leg(-R.ph)); m(ff, leg(-R.ph + Math.PI)); const s = Math.cos(R.ph);
    m(an, [-14 - 120 * s, 70 - 40 * s * s]); m(af, [46 + 125 * s, 66 - 40 * s * s]);
    hx = _rgLerp(hx, 0, w); hy = _rgLerp(hy, -146 - 30 * Math.abs(Math.sin(R.ph)), w); lean = _rgLerp(lean, 0.62, w); hr = _rgLerp(hr, -0.20 + 0.06 * Math.sin(R.ph * 2), w); k = _rgLerp(k, 0.62, w); }
  // ── bị đánh lùi: ngả người, hai tay văng, chân chống
  if (R.hurt || (!atk && !B.act && fwd < 0 && sp > 1.6)) { const q = R.hurt ? 1 : Math.min(1, (sp - 1.6) / 1.2); const fl = Math.sin(T * 0.42), fl2 = Math.sin(T * 0.42 + 1.9); mouth = q > 0.5 ? 1 : 0; hx = _rgLerp(hx, -6, q); hy = _rgLerp(hy, -116 - 6 * fl, q); lean = _rgLerp(lean, -0.62 + 0.05 * fl, q); hr = _rgLerp(hr, -0.05 + 0.07 * fl2, q); k = R.hurt ? 0.6 : 0.45; const z = (a, t) => { for (let i = 0; i < a.length; i++) a[i] = _rgLerp(a[i], t[i], q); }; z(fn, [-96, 0, 0]); z(ff, [150, -16 - 10 * fl, -0.55]); z(an, [-120, -22 + 40 * fl]); z(af, [172, -44 + 40 * fl2]); }
  // ── vừa lướt xuyên qua địch: tiếp đất thấp, chống chân phanh lại · sắp tung cú đá chốt CRASHOUT: co gối, ngả lấy đà
  if (!atk && B.act && !R.hurt) { const wind = B.act.ph === 'wind'; k = 0.7;
    if (wind) { hx = -24; hy = -150; lean = -0.26; hr = 0.12; fn = [-36, 0, 0]; ff = [62, -96, 0.35]; an = [-50, 40]; af = [70, 40]; } else { hx = -16; hy = -96; lean = 0.5; hr = -0.22; fn = [-168, 0, 0.12]; ff = [128, 0, -0.12]; an = [-120, 20]; af = [96, 78]; } }
  // ── lấy đà: sắp tới nhịp đòn mà địch trong tầm → rụt tay, xoắn người ra sau (chỉ hình)
  if (!atk && !B.act && B.hit > 0 && B.hit <= 9) { const e = _ucTarget(f); if (e && Math.hypot(e.x - f.x, e.y - f.y) - _ucReach(f, e) < MELEE_REACH * 1.6) { const nx = (B.n + 1) % 2; hx -= 26; hy += 14; lean -= 0.22; hr += 0.08; k = 0.42; if (nx) af = [10, 26]; else an = [-95, 52]; } }
  // ── ra đòn: tay vươn THẲNG về phía địch trong 1–2 nhịp, vươn quá tầm rồi co lại
  if (atk) { const aim = _urAim(B), c = Math.cos(aim), s = Math.sin(aim); if (R.sn !== B.sn) { R.sn = B.sn; R.side ^= 1; R.age = 0; R.hs[1] += 0.05; R.ty[1] -= 5; } R.age = (R.age || 0) + 1;
    const out = R.age <= 2 ? 1.16 : R.age <= 5 ? 1.06 : 0.98; k = 0.86; mouth = 1;
    if (B.pose === 'KICK') { hx = -30; hy = -160; lean = -0.34; hr = 0.14; { const ka = aim * 0.6 - 0.24; fn = [-34, 0, 0]; ff = [hx + 30 + Math.cos(ka) * 236 * out, hy + Math.sin(ka) * 236 * out, ka - Math.PI / 2 + 0.12]; }; an = [-6, 20]; af = [70, 34]; st = 1; R.kick = 1; }
    else { hx = 30 * c; hy = -122 + 16 * Math.max(0, s) - 14 * Math.max(0, -s); lean = 0.30 + 0.12 * s; hr = 0.10 * s - 0.06; fn = [-156, 0, 0.10]; ff = [122, 0, 0]; const L = (UR.UA + UR.FA) * 1.0; st = out;
      const cl = Math.cos(lean), sl = Math.sin(lean), W = (sx, d) => [sx + (c * cl + s * sl) * d, 6 + (s * cl - c * sl) * d];   // hướng đòn tính theo KHUNG (bù phần thân đang ngả)
      if (R.side) { af = W(62, L * out); an = [-78, 62]; } else { hx += 26; an = W(-62, L * (out + 0.08)); st = out + 0.08; af = [24, 50]; } } }
  else R.kick = 0;
  R.hx += (hx - R.hx) * k; R.hy += (hy - R.hy) * k; R.lean += (lean - R.lean) * k; R.hr += (hr - R.hr) * k * 0.8; R.st += (st - R.st) * 0.6; _urMix(R.fn, fn, k); _urMix(R.ff, ff, k); _urMix(R.an, an, k); _urMix(R.af, af, k); R.mouth = mouth;
  // ── quán tính: đầu gật, tai quật ngược hướng đi, thân nén / giãn
  const ax = (B.fl ? -vx : vx) / _ucU(), dy = R.hy - (R.oh ?? R.hy); R.oh = R.hy;
  _rgSpring(R.hs, 0, 0.16, 0.80); _rgSpring(R.ea, -0.085 * ax * (0.3 + w) + 0.035 * dy - R.hs[0] * 1.2, 0.20, 0.82); _rgSpring(R.eb, -0.10 * ax * (0.3 + w) + 0.045 * dy - R.hs[0] * 1.5, 0.15, 0.85); _rgSpring(R.ty, -dy * 0.9, 0.22, 0.74); }

function _urPaint(g, R) { const I = UR_IMG, G = UR.GY, X = UR.X, hx = X + R.hx, hy = G + R.hy;
  const ca = Math.cos(R.lean), sa = Math.sin(R.lean), loc = (x, y) => [hx + x * ca - y * sa, hy + x * sa + y * ca];   // toạ độ gắn vào thân (gốc = gấu áo, y âm = lên)
  const sq = Math.max(-0.12, Math.min(0.12, R.ty[0] * 0.006)), tH = 164 * (1 - sq);
  const sN = loc(-62, -tH * 0.72), sF = loc(62, -tH * 0.68), nk = loc(10, -tH * 0.80);
  const leg = (im, ox, ft) => { const h = loc(ox, 0), fx = X + ft[0], fy = G + ft[1], rot = ft[2], ax = fx - 16 * Math.cos(rot) + 50 * Math.sin(rot), ay = fy - 50 * Math.cos(rot) - 16 * Math.sin(rot);   // cổ chân từ bàn chân
    const J = _rgIK(h[0], h[1], ax, ay, UR.TH, UR.SH, -1); _rgPart(g, I.SHOE, J[4], J[5], rot, 0.30, 0.06, 126); _rgLimb(g, im, J, { ax: 'y', th: 77, ext: [36, 14] }); };
  const arm = (sh, h, st, el) => { const t = loc(h[0], -tH * 0.72 + h[1]), U = UR.UA * st, F = UR.FA * st, J = _rgIK(sh[0], sh[1], t[0], t[1], U, F, el); _rgLimb(g, I.ARM, J, { ax: 'x', th: 92, ext: [46, 38] }); };
  arm(sF, R.af, R.side ? R.st : 1, 1);
  leg(I.LEG, 30, R.ff); leg(I.LEGN, -30, R.fn);
  _rgPart(g, I.TORSO, hx, hy + 14, R.lean, 0.47, 1, 162, 1 + sq * 0.7, 1 - sq);
  const hr = R.lean * 0.35 + R.hr + R.hs[0], ch = Math.cos(hr), sh = Math.sin(hr), hl = (x, y) => [nk[0] + x * ch - y * sh, nk[1] + x * sh + y * ch], e1 = hl(-26, -146), e2 = hl(12, -150);
  _rgPart(g, I.EAR1, e1[0], e1[1], hr - 0.06 + R.ea[0], 0.72, 0.86, 57); _rgPart(g, I.EAR2, e2[0], e2[1], hr + R.eb[0], 0.5, 0.86, 49);
  const hd = R.mouth ? I.HEAD2 : I.HEAD; _rgPart(g, hd, nk[0], nk[1], hr, 0.30, R.mouth ? 0.86 : 0.95, 302);
  arm(sN, R.an, R.side ? 1 : R.st, 1); }

function _urFrame(f) { const B = f._uc, R = _urS(f); if (!R.cv) R.cv = _rgCanvas(UR.W, UR.H);
  const frz = (typeof _hardCC === 'function' && _hardCC(f)) || (f.stun || 0) > 0;
  if (R.tk === null || Math.abs(tick - R.tk) > 40) { R.tk = tick - 1; R.px = f.x; R.py = f.y; }
  const n = Math.min(4, tick - R.tk); if (n <= 0 && R.done) return R.cv; R.tk = tick;
  const hard = typeof _hardCC === 'function' && _hardCC(f); if (!frz) R.hurtN = 0;
  if (frz && R.done && (hard || (R.hurtN || 0) >= 8)) { R.px = f.x; R.py = f.y; return R.cv; }   // ⛔ khống chế cứng: đứng đơ ĐÚNG dáng lúc bị · choáng thường: giật ngả người 8 nhịp rồi đứng đơ
  R.hurt = frz && !hard; if (R.hurt) R.hurtN = (R.hurtN || 0) + n;
  const vx = (f.x - R.px) / Math.max(1, n), vy = (f.y - R.py) / Math.max(1, n), X = f.x, Y = f.y; for (let i = n; i > 0; i--) { const q = { x: X - vx * (i - 1), y: Y - vy * (i - 1), size: f.size, team: f.team }; _urStep(q, B, R); }
  const g = R.cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, UR.W, UR.H); g.imageSmoothingQuality = 'high'; _urPaint(g, R); _rgDirty(R.cv); R.cv._ucv = true; R.done = true; return R.cv; }
