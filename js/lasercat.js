// 🔴 ===== OMEGA CAT (key lasercat; anh 26/12 đổi tên từ Laser Cat) (anh 24/12) — khối LZ_* / _lz* =====
// Meme: gif mèo tuxedo béo đứng 2 chân, mắt rực đỏ rồi bắn 2 tia (tenor 26030753 "fat cat laser eyes / cyclops").
// Chiêu theo OMEGA BEAM của Darkseid (Apokolips, DC): 2 tia đỏ từ MẮT chạy SONG SONG cùng 1 đường (anh 26/12, ảnh mẫu): phóng ra 1 bên → quặt ngược vòng SAU LƯNG → bẻ góc → lao thẳng dài tới địch. Đoạn thẳng, nét sạch, KHÔNG rung như sét, KHÔNG đan chéo soi gương.
//   • ĐÒN THƯỜNG = OMEGA BEAM: nạp CHARGE_S → bắn 2 tia. Mỗi loạt = +1 NẤC NHIỆT (B.heat, tối đa HEAT_MAX), không bao giờ mất nấc.
//   • BỊ ĐỊCH ĐÁNH (đòn thật, không tính cháy / độc) → mắt nguội: mất phần đang nạp. Nấc càng cao càng KHÓ NGUỘI (nấc 0 mất hết · nấc 4 chỉ mất 20%) và mắt càng đỏ.
//   • Đủ 5 nấc → OPTIC BLAST kiểu Cyclops: gồng → 1 luồng tia to quét loạn nửa sân phía địch, lướt qua ai người đó ăn dame nặng. Xong thì mắt nguội về nấc 0.
// Đồng hồ = bước logic (_egTps() / giây). Logic KHÔNG đọc gì từ phần vẽ, phần vẽ không dùng Math.random.
// Nạp TRƯỚC game.js → mọi thứ của game chỉ gọi BÊN TRONG hàm.
const LZ = { CHARGE_S: 1.2, DMG: 45, HEAT_MAX: 5, U_WIND: 0.5, U_S: 2.0, U_DMG: 120, U_GAP: 0.3, U_AMP: 1.36, U_HW: 21,   // U_* = OPTIC BLAST: gồng · quét (giây) · dame mỗi lần lướt qua · 1 mục tiêu cách nhau tối thiểu · góc quét mỗi bên (rad, ~78° → nửa sân) · nửa bề rộng tia
   FLY_S: 0.3, GAP_S: 0.1, HOLD_S: 0.28, FADE_S: 0.2, LV: 10, VIS: 1.1, HALF: 5.5, DY: 0.28,   // DY = hạ hình xuống (× size) cho thanh máu không đè lên mắt · VIS = hình to thêm 10% (anh 26/12, vùng ăn đòn giữ nguyên) · DMG = mỗi tia (1 loạt 2 tia) · GAP = tia 2 tới sau tia 1 · HALF = nửa khoảng cách 2 tia (đơn vị sân)
  EYE: [[0.424, 0.138], [0.571, 0.143]], EYE_R: 0.027 };   // tâm 2 mắt + bán kính mắt, theo tỉ lệ ảnh LZ_IDLE
const LZ_IMG = { idle: new Image() };
LZ_IMG.idle._noMask = true; LZ_IMG.idle.onload = () => { const im = LZ_IMG.idle; im._crop = { sx: 0, sy: 0, sw: im.naturalWidth, sh: im.naturalHeight }; }; LZ_IMG.idle.src = 'assets/img/lasercat/LZ_IDLE.webp';
let lzBeams = [];   // loạt tia đang bay: { f, e, tia:[{pts, hit}], t }
let lzHits = [];    // đốm nóng chảy chỗ tia chạm
let lzBurn = [];   // vệt nóng chảy trên viền sân nơi OPTIC BLAST quét qua
let LZ_FR = null;   // khung mắt sáng dần (dựng 1 lần)

const _lzT = s => Math.round(s * _egTps());
const _lzU = () => W / 480;
const _lzR = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };   // số giả ngẫu nhiên theo số thứ tự (không xáo seed)
function _lzS(f) { return f._lz || (f._lz = { rem: _lzT(LZ.CHARGE_S), n: 0, shot: 0, off: 0, ang: 0, au: null, heat: 0, cool: 0, U: null }); }
function _lzOk(o, f) { return o && o.team !== f.team && !o.dead && o.hp > 0 && !(typeof _sdGone === 'function' && _sdGone(o)); }
function _lzTarget(f) { let e = null, bd = 1e9; const L = [...fighters.filter(o => _lzOk(o, f)), ...(typeof _summonFoes === 'function' ? _summonFoes(f.team).filter(o => _lzOk(o, f)) : [])];
  for (const o of L) { const d = Math.hypot(o.x - f.x, o.y - f.y); if (d < bd) { bd = d; e = o; } } return e; }
function _lzStopCharge(B) { if (B.au) { try { B.au.pause(); } catch (e) {} B.au = null; } }

// ───────── TICK (gọi trong _updateCore, chạy cả lúc choáng → tự kiểm khống chế)
function _lzTick(f) { const B = _lzS(f);
  if (f.dead) { _lzStopCharge(B); return; }
  { const u = _lzU(), y0 = f.size + 27 * u, y1 = H - f.size - 43 * u; if (f.y < y0) { f.y = y0; f.vy = Math.abs(f.vy || 0); } else if (f.y > y1) { f.y = y1; f.vy = -Math.abs(f.vy || 0); } }   // thân cao: chừa chỗ trên đầu cho thanh máu (mắt luôn thấy) + chân + 5 con mắt đếm nấc không thò ra ngoài sân
  if ((f._introLock || 0) > 0) return;
  const cc = (typeof _hardCC === 'function' && _hardCC(f)) || (f.stun || 0) > 0 || (typeof battleFreezeTimer !== 'undefined' && battleFreezeTimer > 0);
  if (B.U) { _lzUltTick(f, B, cc); return; }
  if (cc) return;   // bị khống chế: ngừng nạp, hết thì nạp tiếp (đòn gây ra khống chế đã tự bắt nạp lại từ đầu)
  if (B.shot > 0) B.shot--; if (B.off > 0) B.off--;
  const e = _lzTarget(f), ko = typeof koWinner !== 'undefined' && koWinner;
  if (e) { B.ang = Math.atan2(e.y - f.y, e.x - f.x); }
  if (!e || ko) { _lzStopCharge(B); return; }
  if (--B.rem === _lzT(0.9) && B.n % 2 === 0) B.au = playSample('lz_charge', 0.4);   // tiếng nạp dâng lên (cách loạt mới kêu cho đỡ lặp)
  if (B.rem <= 0) { if (B.heat >= LZ.HEAT_MAX) _lzUltStart(f, B, e); else _lzFire(f, B, e); } }

// 💢 bị địch đánh trúng (gọi từ takeDamage) → mất phần đang nạp; nấc nhiệt càng cao mất càng ít (khó nguội). Đang quét OPTIC BLAST thì không ngắt được
function _lzHurt(f) { const B = _lzS(f), M = _lzT(LZ.CHARGE_S); if (B.U || B.heat >= LZ.HEAT_MAX) return; const c = 1 - B.heat * 0.2; B.off = 14; B.cool = c; if (c > 0.5) _lzStopCharge(B); B.rem = Math.min(M, Math.round(B.rem + (M - B.rem) * c)); }

// 🔥 OPTIC BLAST (kiểu Cyclops): đứng yên gồng → quét loạn quanh hướng địch. Góc quét theo mốc cố định, lật chiều theo số lần → không dùng số ngẫu nhiên
const LZ_SW = [[0, -0.55], [0.13, 1], [0.32, -1], [0.47, 0.55], [0.58, -0.45], [0.77, 1], [1, -0.95]];
function _lzUltStart(f, B, e) { f._lastFacingLeft = e.x < f.x; B.U = { t: 0, base: Math.atan2(e.y - f.y, e.x - f.x), dir: B.n % 2 ? 1 : -1, x: f.x, y: f.y, hit: new Map(), ang: 0, w: 0, off: false, au: null }; B.U.ang = _lzUltAng(B.U, 0); B.shot = 0; B.off = 0; _lzStopCharge(B); playSample('lz_charge', 0.8); }
function _lzUltAng(U, k) { let i = 1; while (i < LZ_SW.length - 1 && k > LZ_SW[i][0]) i++; const [a, x] = LZ_SW[i - 1], [b, y] = LZ_SW[i]; let q = Math.max(0, Math.min(1, (k - a) / (b - a))); q = q * q * (3 - 2 * q); return U.base + U.dir * LZ.U_AMP * (x + (y - x) * q); }
function _lzUltEnd(f, B) { const U = B.U; if (U && U.au) { try { U.au.pause(); } catch (e) {} } B.U = null; B.heat = 0; B.cool = 0; B.rem = _lzT(LZ.CHARGE_S); }
function _lzRay(x, y, a) { const c = Math.cos(a), q = Math.sin(a), tx = c > 1e-6 ? (W - x) / c : c < -1e-6 ? -x / c : 1e9, ty = q > 1e-6 ? (H - y) / q : q < -1e-6 ? -y / q : 1e9; return Math.max(0, Math.min(tx, ty)); }   // khoảng tới viền sân
function _lzUltTick(f, B, cc) { const U = B.U, wd = _lzT(LZ.U_WIND), T = _lzT(LZ.U_S); U.off = !!cc; if (cc) return;   // bị khống chế: tắt tia, hết thì quét tiếp
  if (typeof koWinner !== 'undefined' && koWinner || !_lzTarget(f)) { _lzUltEnd(f, B); return; }
  if (Math.hypot(f.x - U.x, f.y - U.y) > f.size) { U.x = f.x; U.y = f.y; } f.x = U.x; f.y = U.y; f.vx *= 0.5; f.vy *= 0.5;   // đứng trụ lúc xả (bị chiêu khác bê đi thì theo chỗ mới)
  U.t++; if (U.t < wd) return;
  if (U.t === wd) { U.au = playSample('lz_optic', 1); addShake(9, 14); }
  const k = (U.t - wd) / T; if (k >= 1) { _lzUltEnd(f, B); return; }
  U.ang = _lzUltAng(U, k); U.w = Math.min(1, (U.t - wd) / 5, (1 - k) * T / 8); if (U.t % 10 === 0) addShake(4, 10);
  const x0 = f.x, y0 = f.y - f.size * 0.58, L = _lzRay(x0, y0, U.ang), c = Math.cos(U.ang), q = Math.sin(U.ang), hw = LZ.U_HW * _lzU();
  for (const o of [...fighters, ...(typeof _summonFoes === 'function' ? _summonFoes(f.team) : [])]) { if (!_lzOk(o, f) || (U.hit.get(o) || -1e9) > U.t - _lzT(LZ.U_GAP)) continue;
    const dx = o.x - x0, dy = o.y - y0, al = Math.max(0, Math.min(L, dx * c + dy * q)); if (Math.hypot(dx - c * al, dy - q * al) > hw + (o.size || 20) * 0.7) continue;
    U.hit.set(o, U.t); if (fighters.includes(o)) o.takeDamage(LZ.U_DMG, f); else if (typeof _summonTakeDamage === 'function') _summonTakeDamage(o, LZ.U_DMG, f);
    lzHits.push({ e: o, dx: 0, dy: 0, t: 0, T: _lzT(0.4), sd: U.t % 13, big: 1 }); playSample('hit_heavy', 0.45, 0.3); addShake(7, 9); }
  lzBurn.push({ x: x0 + c * L, y: y0 + q * L, t: 0, id: U }); }

function _lzFire(f, B, e) { B.rem = _lzT(LZ.CHARGE_S); B.shot = _lzT(LZ.FLY_S + LZ.GAP_S + LZ.HOLD_S); B.au = null; f._lastFacingLeft = e.x < f.x; const n = B.n++; B.heat = Math.min(LZ.HEAT_MAX, B.heat + 1); B.heatT = tick;
  lzBeams.push({ f, e, t: 0, seed: n * 7 + f.team * 3 + 1, fx: f.x, fy: f.y, pts: _lzPath(f, e, n), tia: [-1, 1].map(s => ({ s, hit: false })) });
  playSample('lz_beam', 0.75); }

// ⚡ đường TRỤC chung của 2 tia (không kể mắt ở đầu + địch ở cuối): [ra 1 bên, góc vát] → [quặt về bên kia người, góc vát] → (địch ở xa: thêm 1 khúc chữ Z, _lzZ). Ngang = theo màn hình như ảnh mẫu, không xoay theo hướng địch
function _lzPath(f, e, n) { const u = _lzU(), x0 = f.x, y0 = f.y - f.size * 0.58, dx = e.x - x0, dy = e.y - y0, d = Math.max(1, Math.hypot(dx, dy)), m = 12 * u, z = f.size / 46 * Math.max(0.62, Math.min(1.1, d / (200 * u))) * u * (0.94 + 0.12 * _lzR(n * 5 + 1));
  const room = s => (s > 0 ? W - m - x0 : x0 - m); let h = Math.abs(dx) > d * 0.35 ? Math.sign(dx) : (n % 2 ? -1 : 1); if (room(h) < 60 * u && room(-h) > room(h)) h = -h;   // phóng ra phía địch; địch ngay trên / dưới thì đổi bên từng loạt; sát tường thì phóng bên còn trống
  const v = dy < -d * 0.12 ? -1 : 1, ka = Math.min(1, room(h) / (114 * z)), kb = Math.min(1, room(-h) / (94 * z));   // v: vòng xuống (qua ngực) · địch ở trên cao thì vòng qua đầu
  const P = [[h * 96 * z * ka, -15 * v * z], [h * 114 * z * ka, 10 * v * z], [-h * 78 * z * kb, 50 * v * z], [-h * 94 * z * kb, 76 * v * z]].map(([x, y]) => [x0 + x, y0 + y]);
  return P.map(([x, y]) => [Math.max(m, Math.min(W - m, x)), Math.max(m, Math.min(H - m, y))]); }
// khúc chữ Z giữa đường tới địch: tính lại mỗi khung theo chỗ địch đang đứng (địch chạy thì Z giãn theo, không bị dồn nhọn); địch gần thì thẳng luôn
function _lzZ(q, r, ex0, ey0, h) { const u = _lzU(), ex = ex0 - q[0], ey = ey0 - q[1], L = Math.hypot(ex, ey), wx = q[0] - r[0], wy = q[1] - r[1], c = (wx * ex + wy * ey) / ((L * Math.hypot(wx, wy)) || 1), a = 19 * u * Math.max(0, Math.min(1, (L - 150 * u) / (50 * u))) * Math.max(0, Math.min(1, (c + 0.9) / 0.35));   /* c: địch vọt ngược chiều góc cuối → bỏ Z, khỏi rối */ if (a <= 0.5 * u) return []; const nx = -ey / L * h, ny = ex / L * h;
  return [[q[0] + ex * 0.54 - nx * a, q[1] + ey * 0.54 - ny * a], [q[0] + ex * 0.46 + nx * a, q[1] + ey * 0.46 + ny * a]]; }

// ───────── THẾ GIỚI (mỗi bước, sau _bounceFighters)
function _lzWorldTick() {
  for (let i = lzBeams.length - 1; i >= 0; i--) { const b = lzBeams[i]; b.t++;
    if (b.e && !b.e.dead) { b.ex = b.e.x; b.ey = b.e.y; }
    b.tia.forEach((r, j) => { if (r.hit || b.t < _lzT(LZ.FLY_S + j * LZ.GAP_S)) return; r.hit = true; const e = b.e;
      if (!_lzOk(e, b.f) || b.f.dead) return;
      if (fighters.includes(e)) e.takeDamage(LZ.DMG, b.f); else if (typeof _summonTakeDamage === 'function') _summonTakeDamage(e, LZ.DMG, b.f);
      const q = b.pts[b.pts.length - 1], a = Math.atan2(e.y - q[1], e.x - q[0]), o = r.s * LZ.HALF * _lzU(); lzHits.push({ e, dx: -Math.sin(a) * o, dy: Math.cos(a) * o, t: 0, T: _lzT(0.35), sd: b.seed + j });
      playSample('hit_mid', 0.5, 0.2); addShake(3, 6); });
    if (b.t >= _lzT(LZ.FLY_S + LZ.GAP_S + LZ.HOLD_S + LZ.FADE_S)) lzBeams.splice(i, 1); }
  for (let i = lzHits.length - 1; i >= 0; i--) if (++lzHits[i].t >= lzHits[i].T) lzHits.splice(i, 1);
  for (let i = lzBurn.length - 1; i >= 0; i--) if (++lzBurn[i].t >= _lzT(1.1)) lzBurn.splice(i, 1); }
function _lzReset() { lzBeams = []; lzHits = []; lzBurn = []; }

// ───────── KHUNG + DÁNG
// mắt sáng dần: mức 0 = ảnh gốc, mức cao = 2 mắt rực đỏ lõi trắng (như gif)
function _lzFrames() { if (LZ_FR) return LZ_FR; const im = LZ_IMG.idle, w = im.naturalWidth, h = im.naturalHeight, L = [im];
  for (let i = 1; i <= LZ.LV; i++) { const k = i / LZ.LV, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    g.globalCompositeOperation = 'source-atop';   // ánh đỏ chỉ hắt lên lông mèo, không tràn ra ngoài thân
    for (const [ex, ey] of LZ.EYE) { const x = ex * w, y = ey * h, r = LZ.EYE_R * w; const spot = (R, st) => { const G = g.createRadialGradient(x, y, 0, x, y, R); for (const [p, col] of st) G.addColorStop(p, col); g.fillStyle = G; g.fillRect(x - R, y - R, R * 2, R * 2); };
      spot(r * (2.2 + 3.6 * k), [[0, `rgba(255,20,60,${0.75 * k})`], [0.4, `rgba(230,10,50,${0.4 * k})`], [1, 'rgba(200,0,40,0)']]);
      spot(r * (0.9 + 0.9 * k), [[0, `rgba(255,${Math.round(40 + 215 * k * k)},${Math.round(60 + 185 * k * k)},${Math.min(1, 0.3 + k)})`], [0.55, `rgba(255,${Math.round(30 + 190 * k * k)},${Math.round(60 + 160 * k * k)},${Math.min(1, 0.2 + k)})`], [1, 'rgba(255,20,70,0)']]); }
    c._noMask = true; c._crop = { sx: 0, sy: 0, sw: w, sh: h }; c.naturalWidth = w; c.naturalHeight = h; c.complete = true; L.push(c); }
  return (LZ_FR = L); }
// mức sáng mắt: đang nạp thì dâng lên, nấc nhiệt càng cao thì mức THẤP NHẤT càng đỏ → bị đánh cũng không tắt hẳn
function _lzLevel(f) { const B = f._lz; if (!B) return 0; if (B.shot > 0 || B.U) return 1; const lo = B.heat * 0.17, k = Math.max(0, Math.min(1, 1 - B.rem / _lzT(LZ.CHARGE_S))); if (B.off > 0) return lo * 0.75; return Math.min(1, lo + (0.85 - lo * 0.6) * k); }
function _lzFrame(f) { return _lzFrames()[Math.round(_lzLevel(f) * LZ.LV)]; }
// [scaleX, scaleY, offX, offY, rotation] — nạp: gồng người lại · bắn: giật lùi rồi chúi về phía địch · bị đánh: rụt người
function _lzPose(f) { if (typeof _hardCC === 'function' && _hardCC(f)) return f._lzLast || null; return (f._lzLast = _lzPose1(f)); }
function _lzPose1(f) { const p = _lzPose0(f) || [1, 1, 0, 0, 0]; return [p[0], p[1], p[2], p[3] + f.size * LZ.DY, p[4]]; }
function _lzPose0(f) { const B = f._lz; if (!B) return null; const s = f.size, c = Math.cos(B.ang), q = Math.sin(B.ang);
  if (B.U) { const U = B.U, wd = _lzT(LZ.U_WIND), uc = Math.cos(U.ang), uq = Math.sin(U.ang); if (U.t < wd) { const k = Math.min(1, U.t / wd * 1.4), g = 1 - (1 - k) * (1 - k); return [1 + 0.08 * g, 1 - 0.09 * g, -uc * s * 0.1 * g, s * 0.06 * g, -uc * 0.13 * g]; }   // gồng: ngả người lấy đà
    return [1 + 0.04 * U.w, 1 - 0.04 * U.w, -uc * s * 0.16 * U.w, -uq * s * 0.1 * U.w, uc * 0.16 * U.w]; }   // xả: thân vặn theo hướng tia, bị sức tia đẩy ngược
  if (B.shot > 0) { const T = _lzT(LZ.FLY_S + LZ.GAP_S + LZ.HOLD_S), k = 1 - B.shot / T, back = k < 0.18 ? k / 0.18 : Math.max(0, 1 - (k - 0.18) / 0.45);
    return [1 + 0.05 * back, 1 - 0.05 * back, -c * s * 0.14 * back, -q * s * 0.08 * back, c * 0.13 * Math.min(1, k * 6) * Math.min(1, B.shot / 8)]; }
  if (B.off > 0) { const k = Math.sin(B.off / 14 * Math.PI) * (B.cool || 1); return [1 + 0.05 * k, 1 - 0.06 * k, 0, 0, 0]; }
  const k = Math.max(0, 1 - B.rem / _lzT(0.5)); return k > 0 ? [1 + 0.04 * k, 1 - 0.05 * k, 0, 0, -c * 0.05 * k] : null; }

// ───────── VẼ TIA — shader: khoảng cách tới các đoạn thẳng → lõi trắng hồng mảnh, viền đỏ, quầng đỏ mềm; nét THẲNG, chỉ sáng tối chạy nhẹ dọc tia
const LZ_NS = 14;   // tối đa 14 đoạn (2 tia × 7)
const LZ_FS = `uniform vec2 res; uniform float k,t,al,n; ${Array.from({ length: LZ_NS }, (_, i) => `uniform vec4 s${i};`).join('')}
  float sg(vec2 p,vec4 s){ vec2 q=s.zw-s.xy; float L=dot(q,q); if(L<.0001) return length(p-s.xy); return length(p-s.xy-q*clamp(dot(p-s.xy,q)/L,0.,1.)); }
  void main(){ vec2 p=vec2(uv.x,1.-uv.y)*res/k; float d=1e4;
    ${Array.from({ length: LZ_NS }, (_, i) => `if(n>${i}.5) d=min(d,sg(p,s${i}));`).join(' ')}
    float w=1.75*(.9+.2*vn(p*.09-t*7.))*al;
    float core=1.-smoothstep(w*.4,w*.95,d), rim=1.-smoothstep(w*1.1,w*2.,d), glow=exp(-d/(5.2*al+.01))*.6;
    vec3 c=mix(vec3(.95,.03,.1),vec3(1.,.17,.24),rim); c=mix(c,vec3(1.,.93,.92),core);
    float a=clamp(max(max(core,rim*.97),glow),0.,1.)*min(1.,al*1.6); gl_FragColor=vec4(c*a,a); }`;
const LZ_HOT = `uniform float k,sd; void main(){ vec2 p=(uv-.5)*2.; float r=length(p), n=fbm(p*2.6+sd*3.1), R=mix(.25,.62,1.-pow(1.-k,3.))*(.75+.5*n);
    float body=1.-smoothstep(R*.55,R,r), hot=(1.-smoothstep(0.,R*.75,r))*(1.-k); vec3 c=mix(vec3(.85,.02,.12),vec3(1.,.3,.3),body); c=mix(c,vec3(1.,.95,.9),hot);
    float a=max(body*.9,exp(-r*4.)*.6)*(1.-smoothstep(.35,1.,k))*(1.-smoothstep(.8,1.,r)); gl_FragColor=vec4(c*a,a); }`;
// 👁️ _lzXf = phép biến đổi THẬT lúc vẽ thân (js/game/60-fighter.js ghi; KHÔNG dùng _lastSprite.xf: cuối draw() nó bị ghi đè, mất xf → tia từng lệch khỏi mắt)
function _lzEyes(f) { const S = f._lzXf; if (S) { const I = ctx.getTransform().inverse(); return LZ.EYE.map(([x, y]) => { const p = I.transformPoint(S.m.transformPoint(new DOMPoint((x - 0.5) * S.dw, (y - 0.5) * S.dh))); return [p.x, p.y]; }); }
  return [[f.x - f.size * 0.15, f.y - f.size * 0.6], [f.x + f.size * 0.15, f.y - f.size * 0.6]]; }
// 2 đường song song quanh trục (nối góc kiểu vát chéo → 2 tia luôn cách đều, góc lồng nhau như ảnh mẫu). Trả [tia -1, tia +1]
function _lzPair(b) { const ey = _lzEyes(b.f), mx = b.f.x - b.fx, my = b.f.y - b.fy, hw = LZ.HALF * _lzU();
  const V = b.pts.map(([x, y]) => [x + mx, y + my]), h0 = Math.sign((V[0][0] - V[3][0]) * (V[3][1] - V[0][1])) || 1;   // vòng quanh người đi theo người
  const C = [[(ey[0][0] + ey[1][0]) / 2, (ey[0][1] + ey[1][1]) / 2], ...V, ..._lzZ(V[3], V[2], b.ex, b.ey, h0), [b.ex, b.ey]];
  const N = []; for (let i = 0; i < C.length - 1; i++) { const x = C[i + 1][0] - C[i][0], y = C[i + 1][1] - C[i][1], L = Math.hypot(x, y) || 1; N.push([-y / L, x / L]); }
  const off = C.map((_, i) => { const a = N[Math.max(0, i - 1)], c = N[Math.min(N.length - 1, i)]; let x = a[0] + c[0], y = a[1] + c[1]; const L = Math.hypot(x, y) || 1; x /= L; y /= L; const k = Math.min(2.2, 1 / Math.max(0.2, x * c[0] + y * c[1])); return [x * k * hw, y * k * hw]; });
  const R = [-1, 1].map(s => C.map(([x, y], i) => [x + off[i][0] * s, y + off[i][1] * s]));
  const h = Math.sign(C[1][0] - C[0][0]) || 1, far = (ey[0][0] - ey[1][0]) * h < 0 ? 0 : 1, up = Math.sign(C[1][1] - C[0][1]) || -1, out = (R[0][1][1] - R[1][1][1]) * up > 0 ? 0 : 1;   // mắt xa đi đường ngoài, mắt gần đường trong → không bắt chéo trước mặt
  R[out][0] = ey[far]; R[1 - out][0] = ey[1 - far]; return R; }
// các đoạn đang thấy của 1 tia: giữ phần [a, b] theo tỉ lệ chiều dài; đoạn số 2 (quặt về) = nằm SAU lưng
function _lzSegs(P, a, b, back) { const L = [0], o = []; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = L[L.length - 1] || 1, A = a * T, B = b * T;
  for (let i = 1; i < P.length; i++) { if ((i === 3) !== back || L[i] <= A || L[i - 1] >= B) continue; const l = (L[i] - L[i - 1]) || 1, at = s => { const k = Math.max(0, Math.min(1, (s - L[i - 1]) / l)); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k]; }; o.push([...at(A), ...at(B)]); }
  return o; }
function _lzDrawBeam(b, back) { if (!b.f || b.ex === undefined) return; const fd = _lzT(LZ.FLY_S), end = _lzT(LZ.FLY_S + LZ.GAP_S + LZ.HOLD_S), fk = Math.max(0, (b.t - end) / _lzT(LZ.FADE_S));
  const S = _lzPair(b).flatMap((P, j) => _lzSegs(P, fk * fk, Math.min(1, b.t / (fd + j * _lzT(LZ.GAP_S))), back)).slice(0, LZ_NS); if (!S.length) return;   // 2 tia phóng cùng lúc, tia sau chậm dần → tới địch đúng lúc ăn dame
  const pad = 26; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [ax, ay, bx, by] of S) { x0 = Math.min(x0, ax, bx); y0 = Math.min(y0, ay, by); x1 = Math.max(x1, ax, bx); y1 = Math.max(y1, ay, by); } x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
  const al = 1 - fk * 0.75, T = ctx.getTransform(), sc = Math.hypot(T.a, T.b) || 1, w = x1 - x0, h = y1 - y0, k = Math.min(sc, 1500 / Math.max(w, h));
  if (typeof VfxGL !== 'undefined' && VfxGL.shader && VfxGL.init()) { const U = { res: [Math.round(w * k), Math.round(h * k)], k, t: b.seed * 1.7 + b.t * 0.03, al, n: S.length };
    for (let i = 0; i < LZ_NS; i++) { const q = S[i] || [0, 0, 0, 0]; U['s' + i] = [q[0] - x0, q[1] - y0, q[2] - x0, q[3] - y0]; }
    const im = VfxGL.shader('lz_BEAM', LZ_FS, U.res[0], U.res[1], U); if (im) { ctx.drawImage(im, x0, y0, w, h); return; } }
  ctx.save(); ctx.lineCap = 'round'; for (const [lw, col] of [[6.5, 'rgba(238,10,40,0.5)'], [3.8, '#ff2a40'], [1.6, '#fff0ee']]) { ctx.lineWidth = lw * al; ctx.strokeStyle = col; ctx.beginPath(); for (const [ax, ay, bx, by] of S) { ctx.moveTo(ax, ay); ctx.lineTo(bx, by); } ctx.stroke(); } ctx.restore(); }
// 🔥 shader OPTIC BLAST: (anh 26/12) tia TO PHỦ TRÙM CẢ 2 MẮT ngay từ gốc rồi đi THẲNG (không thắt nhỏ ở mắt), lõi trắng nóng, thân đỏ cuộn chảy về phía trước, mép rách như lửa (theo gif Cyclops)
const LZ_UFS = `uniform vec2 res; uniform float k,t,w,hw,e,pad,len; void main(){ vec2 p=vec2(uv.x,1.-uv.y)*res/k; p.x-=pad; p.y-=res.y/k*.5; float x=max(p.x,0.), s=.35+.65*smoothstep(0.,40.,x);   // e = lùi gốc ra sau mắt xa để trùm cả 2 mắt
    float W=hw*(.9+.1*smoothstep(0.,45.,x))*w;
    float n=fbm(vec2(x*.022-t*7.,p.y*.075+3.))-.5, m=fbm(vec2(x*.05-t*13.,p.y*.16-9.))-.5; float d=length(vec2(min(p.x+e,0.),p.y))/max(W,.01); d+=(n*.75+m*.4)*s;
    float st=vn(vec2(x*.018-t*16.,p.y*.42)); float core=1.-smoothstep(.34,.62,d+.12*st), hot=1.-smoothstep(.55,.9,d), body=1.-smoothstep(.92,1.08,d), glow=exp(-max(d-1.,0.)*2.6)*.5*w;
    vec3 col=mix(vec3(.72,0.,.05),vec3(1.,.06,.12),body); col=mix(col,vec3(1.,.36,.3),hot); col+=vec3(.22,.05,0.)*st*body; col=mix(col,vec3(1.,.97,.93),core);
    float a=clamp(max(body,glow),0.,1.)*(1.-smoothstep(.7,1.,-p.x/pad)); a*=smoothstep(0.,6.,res.y/k*.5-abs(p.y)); gl_FragColor=vec4(min(col,1.)*a,a); }`;
function _lzDrawUlt(f) { const B = f._lz, U = B && B.U, wd = _lzT(LZ.U_WIND); if (!U || U.off || U.t < wd || f.dead || U.w <= 0) return; const ey = _lzEyes(f), x0 = (ey[0][0] + ey[1][0]) / 2, y0 = (ey[0][1] + ey[1][1]) / 2, u = _lzU(), c = Math.cos(U.ang), q = Math.sin(U.ang);
  const L = _lzRay(x0, y0, U.ang), hw = LZ.U_HW * u, pad = 34 * u, w = L + pad + hw * 2.5, h = hw * 5.4, e = Math.abs((ey[1][0] - ey[0][0]) * c + (ey[1][1] - ey[0][1]) * q) / 2, T = ctx.getTransform(), sc = Math.hypot(T.a, T.b) || 1, k = Math.min(sc, 1300 / w);
  ctx.save(); ctx.beginPath(); ctx.rect(-5 * u, -5 * u, W + 10 * u, H + 10 * u); ctx.clip();
  const im = typeof VfxGL !== 'undefined' && VfxGL.shader && VfxGL.init() ? VfxGL.shader('lz_OPTIC', LZ_UFS, Math.round(w * k), Math.round(h * k), { res: [Math.round(w * k), Math.round(h * k)], k, t: U.t / 60, w: U.w, hw, e, pad, len: L }) : null;
  ctx.translate(x0, y0); ctx.rotate(U.ang); if (im) ctx.drawImage(im, -pad, -h / 2, w, h); else for (const [m, col] of [[1, '#ff1030'], [0.55, '#fff4ee']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -3 * m); ctx.lineTo(L + hw * 2, -hw * 1.2 * m * U.w); ctx.lineTo(L + hw * 2, hw * 1.2 * m * U.w); ctx.lineTo(0, 3 * m); ctx.fill(); }
  ctx.restore();
  const z = hw * 5.5, n = Math.max(48, Math.min(512, Math.round(z * sc))), hi = im ? VfxGL.shader('lz_HOT', LZ_HOT, n, n, { k: 0.12 + 0.1 * (U.t % 3), sd: U.t % 7 }) : null; if (hi) ctx.drawImage(hi, x0 + c * L - z / 2, y0 + q * L - z / 2, z, z); }   // chỗ tia đập vào viền sân
// viền sân bị nung: vàng trắng → đỏ → tắt dần
function _lzDrawBurn() { if (lzBurn.length < 2) return; ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; const u = _lzU(), T = _lzT(1.1);
  for (let i = 1; i < lzBurn.length; i++) { const a = lzBurn[i - 1], b = lzBurn[i]; if (a.id !== b.id) continue; const k = b.t / T, g = 1 - k; const P = [[a.x, a.y]]; if (Math.abs(a.x - b.x) > 1 && Math.abs(a.y - b.y) > 1) P.push([(a.x < 1 || b.x < 1) ? 0 : W, (a.y < 1 || b.y < 1) ? 0 : H]); P.push([b.x, b.y]);   // qua góc sân thì đi theo viền
    for (const [lw, col] of [[11 * u, `rgba(255,20,40,${0.35 * g})`], [4.5 * u, `rgba(255,${Math.round(40 + 190 * g * g)},${Math.round(30 + 150 * g * g * g)},${g})`]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); P.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); } }
  ctx.restore(); }
// 👁️ mắt theo nấc nhiệt: quầng đỏ rộng dần, từ nấc 4 loé ngang nối 2 mắt thành 1 vạch như kính Cyclops
function _lzDrawEyes(f) { const B = f._lz; if (!B || f.dead || !f._lzXf) return; const lv = B.U ? 5.5 : B.heat + 0.8 * _lzLevel(f) - (B.off > 0 ? 0.7 : 0); if (lv < 1) return; const u = f.size / 46 * _lzU(), ey = _lzEyes(f), k = Math.min(1.1, lv / 5), pu = 0.88 + 0.12 * Math.sin(tick * (0.12 + 0.05 * lv));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const spot = (x, y, r, a, sx) => { ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(255,${Math.round(60 + 120 * k)},${Math.round(70 + 90 * k)},${a})`); g.addColorStop(0.35, `rgba(255,20,40,${a * 0.6})`); g.addColorStop(1, 'rgba(200,0,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); };
  for (const [x, y] of ey) spot(x, y, (3 + 8 * k) * u * pu, 0.35 + 0.5 * k, 1.25);
  if (lv > 3.6) { const b = Math.min(1, (lv - 3.6) / 1.4); spot((ey[0][0] + ey[1][0]) / 2, (ey[0][1] + ey[1][1]) / 2, 4.6 * u * pu, 0.9 * b, 2.2 + 3.4 * b); }
  ctx.restore(); }
// 👁️👁️👁️👁️👁️ (anh 26/12 "thêm mốc nấc skill để mn theo dõi") 5 con mắt dưới chân = 5 nấc nhiệt: bắn 1 loạt sáng 1 con · đủ 5 thì cả hàng rực + nhịp · xả OPTIC BLAST thì tắt dần theo thời gian còn lại
function _lzDrawPips(f) { const B = f._lz; if (!B || f.dead || (typeof koWinner !== 'undefined' && koWinner)) return; const u = f.size / 46, N = LZ.HEAT_MAX, gap = 21 * u, rw = 8.7 * u, rh = 5.8 * u, y = f.y + f.size * 1.8, U = B.U, full = B.heat >= N, wd = _lzT(LZ.U_WIND);
  const on = U && U.t > wd ? N * (1 - (U.t - wd) / _lzT(LZ.U_S)) : B.heat, eye = (x, w, h) => { ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y - h * 1.9, x + w, y); ctx.quadraticCurveTo(x, y + h * 1.9, x - w, y); ctx.closePath(); };
  ctx.save(); ctx.lineJoin = 'round';
  for (let i = 0; i < N; i++) { const lit = Math.max(0, Math.min(1, on - i)), age = tick - (B.heatT ?? -99), pop = !U && i === B.heat - 1 && age >= 0 && age < 12 ? 1 + 0.55 * (1 - age / 12) : 1, k = pop * (full ? 1.08 + 0.08 * Math.sin(tick * 0.3) : 1), x = f.x + (i - (N - 1) / 2) * gap, w = rw * k, h = rh * k;
    if (lit > 0.05) { const g = ctx.createRadialGradient(x, y, 0, x, y, w * 1.9); g.addColorStop(0, `rgba(255,30,50,${(full ? 0.75 : 0.45) * lit})`); g.addColorStop(1, 'rgba(255,0,30,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, w * 1.9, 0, Math.PI * 2); ctx.fill(); }
    eye(x, w, h); ctx.lineWidth = 3.4 * u; ctx.strokeStyle = '#0b0b12'; ctx.stroke(); ctx.fillStyle = '#34323f'; ctx.fill();
    if (lit > 0.05) { ctx.globalAlpha = lit; ctx.fillStyle = '#ff1c38'; ctx.fill(); ctx.fillStyle = full ? '#fff4ee' : '#ffb9b4'; ctx.beginPath(); ctx.ellipse(x, y, w * (full ? 0.42 : 0.26), h * 0.72, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
    else { ctx.fillStyle = '#15141c'; ctx.beginPath(); ctx.ellipse(x, y, w * 0.2, h * 0.66, 0, 0, Math.PI * 2); ctx.fill(); } }
  ctx.restore(); }
function _lzDrawUnder() { const U = fighters.find(f => f.type === 'lasercat' && !f.dead && f._lz && f._lz.U); if (U) { const z = U._lz.U, a = 0.42 * Math.min(1, z.t / _lzT(LZ.U_WIND)) * (z.t > _lzT(LZ.U_WIND + LZ.U_S) - 8 ? 0.5 : 1); ctx.save(); ctx.fillStyle = `rgba(18,0,14,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }   // sân tối đi cho tia nổi
  _lzDrawBurn(); for (const b of lzBeams) _lzDrawBeam(b, true); }   // đoạn vòng sau lưng (gọi trước khi vẽ nhân vật)
function _lzDrawOver() { const C = fighters.filter(f => f.type === 'lasercat'); for (const f of C) { _lzDrawEyes(f); _lzDrawPips(f); } for (const f of C) _lzDrawUlt(f); if (!lzBeams.length && !lzHits.length) return;
  for (const b of lzBeams) _lzDrawBeam(b, false);
  if (typeof VfxGL === 'undefined' || !VfxGL.shader || !VfxGL.init()) return; const T = ctx.getTransform(), sc = Math.hypot(T.a, T.b) || 1;
  for (const q of lzHits) { const z = (q.e.size || 20) * (q.big ? 2.6 : 1.5), n = Math.max(48, Math.min(512, Math.round(z * sc))), im = VfxGL.shader('lz_HOT', LZ_HOT, n, n, { k: q.t / q.T, sd: q.sd % 13 }); if (im) ctx.drawImage(im, q.e.x + q.dx - z / 2, q.e.y + q.dy - z / 2, z, z); } }
