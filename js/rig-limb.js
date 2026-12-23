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
function _rgLimb(g, im, J, o) { const n = o.n || 26, Q = _rgPath(J, o.th * 0.5, o.ext, n), iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, hz = o.ax === 'x', LN = hz ? iw : ih, WD = hz ? ih : iw, hw = o.th / 2, c0 = o.c == null ? 0.5 : o.c, L = [], R = [];
  for (let i = 0; i <= n; i++) { const p = Q[Math.max(0, i - 1)], q = Q[Math.min(n, i + 1)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d, ny = (q[0] - p[0]) / d, A = 2 * hw * c0, B = 2 * hw * (1 - c0);
    L.push([Q[i][0] - nx * A, Q[i][1] - ny * A]); R.push([Q[i][0] + nx * B, Q[i][1] + ny * B]); }   // L = mép TRÊN của chi khi nó chỉ sang phải
  if (!hz) { for (let i = 0; i <= n; i++) { const t = L[i]; L[i] = R[i]; R[i] = t; } }   // ảnh đứng: chi chỉ xuống dưới → mép trái ảnh nằm bên kia
  const tri = (sx0, sy0, sx1, sy1, sx2, sy2, A, B, C) => { const a1 = sx1 - sx0, b1 = sy1 - sy0, a2 = sx2 - sx0, b2 = sy2 - sy0, det = a1 * b2 - a2 * b1; if (!det) return;
    const e1x = B[0] - A[0], e1y = B[1] - A[1], e2x = C[0] - A[0], e2y = C[1] - A[1], ma = (e1x * b2 - e2x * b1) / det, mc = (e2x * a1 - e1x * a2) / det, mb = (e1y * b2 - e2y * b1) / det, md = (e2y * a1 - e1y * a2) / det,
      cx = (A[0] + B[0] + C[0]) / 3, cy = (A[1] + B[1] + C[1]) / 3, ex = p => { const x = p[0] - cx, y = p[1] - cy, l = Math.hypot(x, y) || 1; return [p[0] + x / l * 0.9, p[1] + y / l * 0.9]; }, p0 = ex(A), p1 = ex(B), p2 = ex(C);
    g.save(); g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.closePath(); g.clip(); g.transform(ma, mb, mc, md, A[0] - ma * sx0 - mc * sy0, A[1] - mb * sx0 - md * sy0); g.drawImage(im, 0, 0); g.restore(); };
  for (let i = 0; i < n; i++) { const u0 = LN * i / n, u1 = LN * (i + 1) / n;
    if (hz) { tri(u0, 0, u1, 0, u1, WD, L[i], L[i + 1], R[i + 1]); tri(u0, 0, u1, WD, u0, WD, L[i], R[i + 1], R[i]); }
    else { tri(0, u0, 0, u1, WD, u1, L[i], L[i + 1], R[i + 1]); tri(0, u0, WD, u1, WD, u0, L[i], R[i + 1], R[i]); } }
  return Math.atan2(Q[n][1] - Q[n - 1][1], Q[n][0] - Q[n - 1][0]); }
// ảnh cứng xoay quanh chốt (px,py = phần của ảnh), w = bề ngang trên khung
function _rgPart(g, im, x, y, rot, px, py, w, sx, sy) { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, h = w * ih / iw; g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx || 1, sy || 1); g.drawImage(im, -px * w, -py * h, w, h); g.restore(); }
// lò xo giảm chấn: S = [giá trị, vận tốc]
function _rgSpring(S, tg, k, d) { S[1] = (S[1] + (tg - S[0]) * k) * d; S[0] += S[1]; return S[0]; }
// canvas khung dùng cho game (đánh dấu như ảnh đã tách nền) + xoá cache theo ảnh mỗi khi đổi dáng
function _rgCanvas(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv._noMask = true; cv.complete = true; cv.naturalWidth = w; cv.naturalHeight = h; cv._crop = { sx: 0, sy: 0, sw: w, sh: h }; return cv; }
function _rgDirty(cv) { for (const k of ['_olCache', '_sil', '_tintC', '_soulPale', '_slowTint', '_iceTint', '_wcXr', '_wcGl', '_scEvil', '_vbS']) delete cv[k]; }
