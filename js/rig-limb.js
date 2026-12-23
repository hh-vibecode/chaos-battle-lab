// 🦴 ===== BỘ KHỚP (anh 23/12: "trông png quá, có cách gì để nhân vật sinh động hơn") — dùng chung cho meme dáng người, khối _rg* =====
// Nhân vật = các MẢNH ẢNH (đầu, tai, thân, tay, chân, giày) vẽ lên 1 canvas khung. Tay / chân là 1 ảnh DUỖI THẲNG được UỐN theo đường cong vai → khuỷu → nắm tay
// (lưới tam giác, bo tròn chỗ gập) → không có mối ghép ở khớp như rối giấy. Code chỉ điều khiển dáng, KHÔNG vẽ bộ phận nào.
// Nạp TRƯỚC file nhân vật. Không dùng Math.random.
const _rgLerp = (a, b, k) => a + (b - a) * k;
const _rgAng = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
// khớp giữa của chi 2 đốt: từ (x0,y0) tới (x1,y1), dài L1 + L2, gập về phía sgn (+1 = bên phải hướng đi). Xa quá thì duỗi thẳng, đầu chi dừng ở tầm với
function _rgIK(x0, y0, x1, y1, L1, L2, sgn) { let dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1e-3; const m = (L1 + L2) * 0.999, lo = Math.abs(L1 - L2) + 1;
  if (d > m || d < lo) { const k = (d > m ? m : lo) / d; dx *= k; dy *= k; d = d > m ? m : lo; }
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)) * sgn;
  return [x0, y0, x0 + dx / d * a - dy / d * h, y0 + dy / d * a + dx / d * h, x0 + dx, y0 + dy]; }
// đường cong đi qua 3 khớp, bo tròn khuỷu bán kính ≥ rad → danh sách điểm cách đều + pháp tuyến. ext = đoạn thẳng nối thêm [đầu, cuối] (vai tròn, nắm tay)
function _rgPath(J, rad, ext, n) { const [x0, y0, x1, y1, x2, y2] = J, a = Math.atan2(y1 - y0, x1 - x0), b = Math.atan2(y2 - y1, x2 - x1), t = _rgAng(a, b), l1 = Math.hypot(x1 - x0, y1 - y0), l2 = Math.hypot(x2 - x1, y2 - y1),
    c = Math.min(rad * Math.tan(Math.min(1.45, Math.abs(t) / 2)) + 6, l1 * 0.92, l2 * 0.92), ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), P = [];
  P.push([x0 - ca * ext[0], y0 - sa * ext[0]], [x1 - ca * c, y1 - sa * c]);
  for (let i = 1; i < 20; i++) { const u = i / 20, v = 1 - u; P.push([v * v * (x1 - ca * c) + 2 * u * v * x1 + u * u * (x1 + cb * c), v * v * (y1 - sa * c) + 2 * u * v * y1 + u * u * (y1 + sb * c)]); }
  P.push([x1 + cb * c, y1 + sb * c], [x2 + cb * ext[1], y2 + sb * ext[1]]);
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const T = S[S.length - 1], out = []; let k = 0;
  for (let i = 0; i <= n; i++) { const s = T * i / n; while (k < P.length - 2 && S[k + 1] < s) k++; const w = (s - S[k]) / (S[k + 1] - S[k] || 1); out.push([_rgLerp(P[k][0], P[k + 1][0], w), _rgLerp(P[k][1], P[k + 1][1], w)]); }
  return out; }
// vẽ ảnh chi duỗi thẳng (ax 'x' = nằm ngang gốc bên trái · 'y' = đứng, gốc ở trên) uốn theo J. th = bề dày chi (px khung)
function _rgLimb(g, im, J, o) { return _rgStrip(g, im, _rgPath(J, o.th * 0.5, o.ext, o.n || 26), o); }
// vẽ ảnh thẳng uốn theo danh sách điểm Q cách đều (lưng, lọn bờm, chi nhiều đốt)
function _rgStrip(g, im, Q, o) { const n = Q.length - 1, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, hz = o.ax === 'x', LN = hz ? iw : ih, WD = hz ? ih : iw, hw = o.th / 2, c0 = o.c == null ? 0.5 : o.c, L = [], R = [], CA = [], CB = [], NX = [], NY = [];
  for (let i = 0; i <= n; i++) { const p = Q[Math.max(0, i - 1)], q = Q[Math.min(n, i + 1)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d, ny = (q[0] - p[0]) / d, t = i && i < n ? _rgAng(Math.atan2(Q[i][1] - p[1], Q[i][0] - p[0]), Math.atan2(q[1] - Q[i][1], q[0] - Q[i][0])) : 0, rr = Math.abs(t) > 1e-3 ? d / 2 / Math.abs(t) * 0.94 : 1e9, A = Math.min(2 * hw * c0, t < 0 ? rr : 1e9), B = Math.min(2 * hw * (1 - c0), t > 0 ? rr : 1e9); CA.push(A); CB.push(B); NX.push(nx); NY.push(ny); }
  // mép TRONG chỗ gập không vượt tâm cong (lưới không lật chéo); phần ảnh vượt quá thì CẮT BỎ chứ không ép lại → gối / khuỷu không vỡ vụn thành ô trắng
  const sm = (C, i) => Math.min(C[i], (C[Math.max(0, i - 1)] + C[i] * 2 + C[Math.min(n, i + 1)]) / 4), VL = [], VR = [], cc = hz ? c0 : 1 - c0;
  for (let i = 0; i <= n; i++) { const A = sm(CA, i), B = sm(CB, i); L.push([Q[i][0] - NX[i] * A, Q[i][1] - NY[i] * A]); R.push([Q[i][0] + NX[i] * B, Q[i][1] + NY[i] * B]); VL.push(WD * (cc - (hz ? A : B) / (2 * hw))); VR.push(WD * (cc + (hz ? B : A) / (2 * hw))); }   // L = mép TRÊN của chi khi nó chỉ sang phải
  if (!hz) { for (let i = 0; i <= n; i++) { const t = L[i]; L[i] = R[i]; R[i] = t; } }   // ảnh đứng: chi chỉ xuống dưới → mép trái ảnh nằm bên kia
  const tri = (sx0, sy0, sx1, sy1, sx2, sy2, A, B, C) => { const a1 = sx1 - sx0, b1 = sy1 - sy0, a2 = sx2 - sx0, b2 = sy2 - sy0, det = a1 * b2 - a2 * b1; if (!det) return;
    const e1x = B[0] - A[0], e1y = B[1] - A[1], e2x = C[0] - A[0], e2y = C[1] - A[1], ma = (e1x * b2 - e2x * b1) / det, mc = (e2x * a1 - e1x * a2) / det, mb = (e1y * b2 - e2y * b1) / det, md = (e2y * a1 - e1y * a2) / det,
      cx = (A[0] + B[0] + C[0]) / 3, cy = (A[1] + B[1] + C[1]) / 3, ex = p => { const x = p[0] - cx, y = p[1] - cy, l = Math.hypot(x, y) || 1; return [p[0] + x / l * 0.9, p[1] + y / l * 0.9]; }, p0 = ex(A), p1 = ex(B), p2 = ex(C);
    g.save(); g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.closePath(); g.clip(); g.transform(ma, mb, mc, md, A[0] - ma * sx0 - mc * sy0, A[1] - mb * sx0 - md * sy0); g.drawImage(im, 0, 0); g.restore(); };
  for (let i = 0; i < n; i++) { const u0 = LN * i / n, u1 = LN * (i + 1) / n;
    const l0 = VL[i], l1 = VL[i + 1], r0 = VR[i], r1 = VR[i + 1];
    if (hz) { tri(u0, l0, u1, l1, u1, r1, L[i], L[i + 1], R[i + 1]); tri(u0, l0, u1, r1, u0, r0, L[i], R[i + 1], R[i]); }
    else { tri(l0, u0, l1, u1, r1, u1, L[i], L[i + 1], R[i + 1]); tri(l0, u0, r1, u1, r0, u0, L[i], R[i + 1], R[i]); } }
  return Math.atan2(Q[n][1] - Q[n - 1][1], Q[n][0] - Q[n - 1][0]); }
// như _rgPath nhưng NHIỀU KHỚP: P = [[x,y],…], bo tròn từng góc bán kính ≈ rad
function _rgPathN(P, rad, ext, n) { const m = P.length, A = [], len = [], D = []; for (let i = 0; i < m - 1; i++) { len.push(Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) || 1e-3); A.push(Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0])); }
  D.push([P[0][0] - Math.cos(A[0]) * ext[0], P[0][1] - Math.sin(A[0]) * ext[0]]);
  for (let i = 1; i < m - 1; i++) { const t = Math.abs(_rgAng(A[i - 1], A[i])), c = Math.min(rad * Math.tan(Math.min(1.45, t / 2)) + 5, len[i - 1] * 0.48, len[i] * 0.48), x = P[i][0], y = P[i][1], ax = x - Math.cos(A[i - 1]) * c, ay = y - Math.sin(A[i - 1]) * c, bx = x + Math.cos(A[i]) * c, by = y + Math.sin(A[i]) * c;
    for (let k = 0; k <= 10; k++) { const u = k / 10, v = 1 - u; D.push([v * v * ax + 2 * u * v * x + u * u * bx, v * v * ay + 2 * u * v * y + u * u * by]); } }
  D.push([P[m - 1][0] + Math.cos(A[m - 2]) * ext[1], P[m - 1][1] + Math.sin(A[m - 2]) * ext[1]]); return _rgEven(D, n); }
// chia lại đường gấp khúc thành n đoạn dài bằng nhau
function _rgEven(P, n) { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = S[S.length - 1], out = []; let k = 0;
  for (let i = 0; i <= n; i++) { const s = T * i / n; while (k < P.length - 2 && S[k + 1] < s) k++; const w = (s - S[k]) / (S[k + 1] - S[k] || 1); out.push([_rgLerp(P[k][0], P[k + 1][0], w), _rgLerp(P[k][1], P[k + 1][1], w)]); } return out; }
// ảnh cứng xoay quanh chốt (px,py = phần của ảnh), w = bề ngang trên khung
function _rgPart(g, im, x, y, rot, px, py, w, sx, sy) { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, h = w * ih / iw; g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx || 1, sy || 1); g.drawImage(im, -px * w, -py * h, w, h); g.restore(); }
// lò xo giảm chấn: S = [giá trị, vận tốc]
function _rgSpring(S, tg, k, d) { S[1] = (S[1] + (tg - S[0]) * k) * d; S[0] += S[1]; return S[0]; }
// canvas khung dùng cho game (đánh dấu như ảnh đã tách nền) + xoá cache theo ảnh mỗi khi đổi dáng
function _rgCanvas(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv._noMask = true; cv.complete = true; cv.naturalWidth = w; cv.naturalHeight = h; cv._crop = { sx: 0, sy: 0, sw: w, sh: h }; return cv; }
function _rgDirty(cv) { for (const k of ['_olCache', '_sil', '_tintC', '_soulPale', '_slowTint', '_iceTint', '_wcXr', '_wcGl', '_scEvil', '_vbS']) delete cv[k]; }

// 🧍 ===== FORM TƯ THẾ CHUẨN (anh 23/12: "tay chân khòe v m, logic tư thế m cũng nên học và lưu lại để thành form") — luật + cách thêm dáng: skill `dang-nhan-vat` =====
// Mỗi dáng ghi bằng GÓC + TỈ LỆ (không bằng px) → nhân vật nào có khớp cũng dùng được. Mặt quay PHẢI. Góc rad: 0 = sang phải, 1.57 = xuống, 3.14 = ra sau, −1.57 = lên.
// h = hông cao mấy phần chân duỗi · lean = lưng nghiêng (+ = chúi tới) · arch = ưỡn (+ = ưỡn bụng / ngực ra trước), phần của lưng · head = góc mõm (− = ngửa lên) · x = hông lệch so với tâm, phần của chân
// bk / fr = chân sau / trước: [cổ chân cách hông mấy phần chân, nhấc, xoay bàn] · an / af = tay gần / tay xa: [góc bắp tay, góc cẳng tay, góc bàn]
const RG_FORM = {
  hu:     { h: 0.74, x: -0.13, lean: -0.02, arch: 0.13, head: -1.12, bk: [-0.68, 0, 0], fr: [0.22, 0, 0], an: [2.55, 2.10, 1.95], af: [2.05, 1.05, 0.55] },        // hú: chân sau đạp duỗi, gối trước gập, ưỡn ngực, 2 tay kéo ra sau, vuốt xoè
  hu_nen: { h: 0.60, x: -0.20, lean: 0.80, arch: -0.12, head: 0.30, feet: 'hu', an: [2.30, 1.10, 1.00], af: [1.70, 0.30, 0.20] },                              // lấy hơi: thu người trên đúng 2 bàn chân đó
  gam:    { h: 0.63, x: -0.10, lean: 0.62, arch: 0.05, head: -0.10, bk: [-0.77, 0, 0], fr: [0.44, 0, 0], an: [2.45, 0.45, 0.05], af: [1.25, -0.25, -0.45] },    // gầm: tấn rộng, đổ người tới, 2 vuốt thủ trước ngực
  lay_da: { h: 0.66, x: -0.36, lean: 0.10, arch: 0.08, head: 0.02, feet: 'cao', an: [3.05, -1.75, -0.95], af: [1.35, 0.05, -0.25] },                           // lấy đà: dồn về chân sau, tay đánh giơ sau đầu, tay kia thủ
  cao:    { h: 0.66, x: -0.06, lean: 0.92, arch: -0.10, head: -0.08, bk: [-0.76, 0, 0.05], fr: [0.38, 0, 0], an: [0.60, 0.72, 0.60], af: [2.95, 2.15, 1.85] },   // theo đà: dồn lên chân trước gập, chân sau duỗi, tay kia vung ra sau giữ thăng bằng
  trung:  { h: 0.74, x: -0.12, lean: -0.34, arch: -0.10, head: -0.34, bk: [-0.22, 0, 0], fr: [0.60, 0.10, -0.42], an: [0.42, 0.10, -0.10], af: [0.10, -0.20, -0.35] }, // trúng đòn: thân bật sau, tay văng TỚI trước, chân sau đỡ
};
// đổi form → toạ độ khung. K = bộ xương: LEG (đùi + cẳng) AK (cao cổ chân) AX (cổ chân lùi so với giày) UA FA · L lưng · hF hN gốc chân · sF sN gốc tay [phần lưng, lệch]. en / ef = chiều khuỷu tự suy từ góc
function _rgForm(n, K) { const c = K._f || (K._f = {}); if (c[n]) return c[n]; const F = RG_FORM[n], Q = F.feet ? _rgForm(F.feet, K) : null, T = K.LEG + K.AK, hx = F.x * K.LEG, hy = -F.h * T, dx = Math.sin(F.lean), dy = -Math.cos(F.lean);
  const ft = (b, o) => { const r = b[2]; return [hx + o[0] + b[0] * K.LEG + K.AX * Math.cos(r) - K.AK * Math.sin(r), -b[1] * T, r]; };
  const hand = (a, o) => { const x = hx + dx * K.L * o[0] + dy * o[1], y = hy + dy * K.L * o[0] - dx * o[1], ex = Math.cos(a[0]) * K.UA, ey = Math.sin(a[0]) * K.UA, wx = ex + Math.cos(a[1]) * K.FA, wy = ey + Math.sin(a[1]) * K.FA; return [[x + wx, y + wy, a[2]], wx * ey - wy * ex >= 0 ? 1 : -1]; };
  const N = hand(F.an, K.sN), R = hand(F.af, K.sF);
  return (c[n] = { neck: hy + dy * K.L, hx, hy, lean: F.lean, bend: F.arch * K.L, head: F.head, fn: Q ? Q.fn : ft(F.bk, K.hN), ff: Q ? Q.ff : ft(F.fr, K.hF), an: N[0], af: R[0], en: N[1], ef: R[1] }); }
