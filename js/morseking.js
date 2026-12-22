// 📡🟢 ===== MORSE CODE CAT — PHA "THE LORD" (anh 22/12: gọi là The Lord thôi) — khối MK_* / _mk* =====
// Còn ≤30% máu (1 lần / trận): thân mèo VỠ thành chất lỏng ma trận (kiểu Upgrade của Ben 10: đen bóng, vạch mạch xanh) lan phủ TOÀN BỘ sàn → sàn thành bảng mã Morse.
// Rồi 1 cái ĐẦU MÈO KHỔNG LỒ mọc ra từ MÉP SÀN kiểu Venom (cổ chất lỏng kéo dài, sợi nhớt), luân phiên cạnh TRÁI ↔ PHẢI (anh 22/12: bỏ trên / dưới vì khó xoay góc; mã vẫn để đủ 4 mép), bắt đầu từ phía mèo tan ra.
//   • Nhô 3s, lặn 1s rồi mọc ở cạnh kế. CHỈ nhận dame lúc đầu nhô lên.
//   • Mỗi lần nhô nói TRỌN 1 câu bắt quỳ / đầu hàng: mỗi chữ cái = 1 hàng Morse chạy từ chỗ nó sang mép đối diện, quét lần lượt hết 8 làn (như game piano). Địch chạm dấu nào ăn dame dấu đó 1 lần.
// Số TỰ ĐẶT: chấm 10 · gạch 20 (giữ như đòn cũ), 8 làn, dấu chạy hết sàn 1.25s, tan chảy 1.1s, thân trúng đòn to ×1.5, miễn khống chế / đẩy lùi suốt pha.
// Đồng hồ = bước logic (_egTps) → sim.js / render-match ra cùng trận. Phần VẼ không dùng Math.random. Trạng thái nằm hết trong f._mk (trận mới = Fighter mới → khỏi reset).
// Nạp TRƯỚC game.js → mọi thứ của game chỉ gọi BÊN TRONG hàm. Ảnh đầu: 3 khẩu hình của ĐÚNG ảnh gốc MC_* (GPT chỉ làm mượt gáy + nối cổ chất lỏng đen bóng MK_NECK; bản vẽ kiểu trùm game anh chê xa nguyên bản). Cổ = cắt lát MK_NECK uốn theo đường cong.
const MK = { HP: 0.3, MELT_S: 1.1, UP_S: 3, DOWN_S: 1, RISE_S: 0.34, SINK_S: 0.26, SAY_AT_S: 0.42, SAY_END_S: 2.75, CROSS_S: 1.25, LANES: 8, DOT: 10, DASH: 20, SIZE: 1.5, OUT: 22, REACH: 175, HS: 0.82,
  RATE: [-7, -5, -2, 0, 3, 5, 7, 10].map(n => Math.pow(2, n / 12)) };   // làn ↔ cao độ (ngũ cung thứ) → quét làn nghe thành câu nhạc
const MK_SENTS = ['KNEEL BEFORE THE LORD', 'BOW TO THE LORD', 'SURRENDER TO THE LORD', 'THE LORD WILL CLEANSE THIS WORLD', 'OBEY THE LORD OR DIE', 'ALL HAIL THE LORD', 'ON YOUR KNEES MORTAL', 'THE LORD WILL PURIFY YOU',
  'THE LORD HAS RISEN', 'BEG THE LORD FOR MERCY', 'THE PURGE BEGINS NOW', 'GIVE UP YOUR SOUL', 'THIS WORLD IS MINE', 'NO ONE ESCAPES THE LORD'];
const MK_IMG = {};
for (const k of ['CLOSED', 'HALF', 'OPEN', 'NECK']) { const im = new Image(); im._noMask = true; im.onload = () => { im._crop = { sx: 0, sy: 0, sw: im.naturalWidth, sh: im.naturalHeight }; }; im.src = 'assets/img/morsecat/MK_' + k + '.webp'; MK_IMG[k] = im; }
const MK_GOO = '#050b0c', MK_NEON = '#35f58a', MK_LITE = '#c9ffe0';

const _mkH = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const _mkS = s => Math.round(s * _egTps());
const _mkOk = im => !!(im && im.complete && im.naturalWidth > 0);
const _mkEO = x => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
const _mkBack = x => { x = Math.max(0, Math.min(1, x)) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; };
function _mkGone(f) { const B = f._mk; return !!B && !f.dead && B.st !== 'up'; }   // đang tan chảy / lặn trong sàn: không nhắm, không dính dame (gọi trong _sdGone)
// mép sàn thứ e (0 trên · 1 phải · 2 dưới · 3 trái): gốc, hướng RA NGOÀI, chiều dọc mép
const MK_E = [[0.5, 0, 0, -1], [1, 0.5, 1, 0], [0.5, 1, 0, 1], [0, 0.5, -1, 0]];
const _mkInset = () => _camActive() && !tbBattleCtx ? 0 : 130;   // chế độ không có máy quay (khung = đúng mặt sàn): kéo đầu vào trong cho khỏi khuất
function _mkRoot(e) { const q = MK_E[e]; return { x: q[0] * W, y: q[1] * H, nx: q[2], ny: q[3] }; }
function _mkXY(e, s, lat) { return e === 0 ? [lat, s] : e === 1 ? [W - s, lat] : e === 2 ? [lat, H - s] : [s, lat]; }
const _mkLat = (lane, s) => { const l = (lane + 0.5) * W / MK.LANES, k = 0.6 + 0.4 * _mkEO((s + 24) / 96); return W / 2 + (l - W / 2) * k; };   // dấu toả từ cổ mèo ra đúng làn của nó
const _mkFoeLeft = f => fighters.some(o => o.team !== f.team && !o.dead);

// ───────── TICK (trong _updateCore)
function _mkTick(f) {
  let B = f._mk;
  if (!B) { if (f.hp > 0 && f.hp <= f.maxHp * MK.HP && !f._nlHost && !f._smnOwner && !bossCtx && !f._isHardCC() && !_sdGone(f)) _mkStart(f); return; }
  _lcCCFree(f); f.vx = f.vy = 0; B.t++;
  if ((B.mT || 0) > 0) B.mT--;
  const win = !_mkFoeLeft(f);
  if (B.st === 'melt') { if (B.t >= _mkS(MK.MELT_S)) { B.st = 'down'; B.t = _mkS(MK.DOWN_S - 0.25); } }
  else if (B.st === 'down') { if (B.t === _mkS(MK.SINK_S) && !B.first) B.e = B.e === 1 ? 3 : 1; if (B.t >= _mkS(MK.DOWN_S)) _mkRise(f, B); }
  else if (win) { B.win = true; }   // thắng: đầu nhô hẳn lên, không lặn nữa
  else { if (B.li < B.let.length && B.t >= B.at + B.li * B.gap) _mkLetter(f, B); if (B.t >= _mkS(MK.UP_S)) { B.st = 'down'; B.t = 0; playSample('mk_rise', 0.35, 0.3, 0.75); } }
}
function _mkStart(f) {
  f._mk = { st: 'melt', t: 0, T0: tick, e: f.x < W / 2 ? 3 : 1, first: true, ox: f.x, oy: f.y, s0: f.size, fl: !!f._lastFacingLeft, notes: [], keys: new Array(MK.LANES).fill(0), bag: [], li: 0, let: [], fade: 0, seed: (f.x * 3 + f.y * 7) | 0, spk: [] };
  f._mc = { st: 'cd', t: 9999, code: '', letter: '', i: 0 }; f._mcMouthT = 0; f.size *= MK.SIZE; f.burn = 0;
  for (let i = projectiles.length - 1; i >= 0; i--) if (projectiles[i].owner === f && projectiles[i].isMorse) projectiles.splice(i, 1);
  playSample('mk_melt', 0.95); addShake(4, 14); }
function _mkRise(f, B) {
  B.st = 'up'; B.t = 0; B.first = false; B.li = 0;
  if (!B.bag.length) { B.bag = MK_SENTS.slice(); for (let k = B.bag.length - 1; k > 0; k--) { const r = Math.floor(Math.random() * (k + 1)); [B.bag[k], B.bag[r]] = [B.bag[r], B.bag[k]]; } if (B.bag[B.bag.length - 1] === B.sent) B.bag.unshift(B.bag.pop()); }
  B.sent = B.bag.pop(); B.lay = null; B.let = B.sent.replace(/ /g, '').split(''); B.at = _mkS(MK.SAY_AT_S); B.gap = (_mkS(MK.SAY_END_S) - B.at) / B.let.length;
  B.rev = !B.rev;   // lần quét sau bắt đầu từ phía bên kia
  playSample('mk_rise', 0.9); addShake(4, 10); }
const _mkNLen = c => c === '.' ? 1 : 28, MK_LW = 21, MK_NG = 9;
function _mkLetter(f, B) {
  const ch = B.let[B.li], code = MORSE[ch] || '.', n = MK.LANES, l0 = B.li % n, lane = B.rev ? n - 1 - l0 : l0; B.li++;
  let s = -20; for (const c of code) { const L = _mkNLen(c); B.notes.push({ e: B.e, lane, s, len: L, c, hit: [] }); s -= L + MK_LW + MK_NG; }
  const long = code[0] === '-'; B.m = long ? 'OPEN' : 'HALF'; B.mN = B.mT = Math.max(4, Math.round(B.gap * 0.75));
  playSample(long ? 'mk_dash' : 'mk_dot', 0.55, null, MK.RATE[lane]); }

// ───────── TICK cả sân: ghim vị trí SAU mọi lực, dấu Morse chạy + chạm địch
function _mkWorldTick() { for (const f of fighters) { const B = f._mk; if (!B) continue;
  if (f.dead) { B.fade++; if (B.notes.length) B.notes.length = 0; continue; }
  if (B.st === 'melt') { f.x = B.ox; f.y = B.oy; }
  else { const R = _mkRoot(B.e), o = B.win ? 60 : MK.OUT; let al = 0, bd = 1e9;   // đầu to gần bằng cạnh: chỗ trúng đòn trượt dọc mép theo địch gần nhất → địch đi sát mép chỗ nào cũng đánh được
    if (!B.win) for (const q of fighters) { if (q.team === f.team || q.dead) continue; const d = Math.hypot(q.x - R.x, q.y - R.y); if (d < bd) { bd = d; al = R.nx ? q.y - R.y : q.x - R.x; } }
    al = Math.max(-MK.REACH, Math.min(MK.REACH, al)); f.x = R.x + R.nx * o + (R.nx ? 0 : al); f.y = R.y + R.ny * o + (R.nx ? al : 0); }
  f.vx = f.vy = 0;
  for (let i = 0; i < B.keys.length; i++) B.keys[i] *= 0.9;
  if (B.win) { B.notes.length = 0; continue; }
  const v = W / _mkS(MK.CROSS_S), foes = [...fighters.filter(o => o.team !== f.team && !o.dead && !_sdGone(o)), ..._summonFoes(f.team)];
  for (let i = B.notes.length - 1; i >= 0; i--) { const q = B.notes[i], s0 = q.s; q.s += v;
    if (s0 < W - 14 && q.s >= W - 14) B.keys[q.lane] = 1;
    if (q.s - q.len > W + 12) { B.notes.splice(i, 1); continue; }
    if (q.s < 4) continue;
    for (const o of foes) { if (o.dead || q.hit.includes(o)) continue; const os = q.e === 0 ? o.y : q.e === 1 ? W - o.x : q.e === 2 ? H - o.y : o.x, ol = q.e % 2 ? o.y : o.x, r = (o.size || 20) * 0.72, m = Math.max(q.s - q.len, Math.min(q.s, os));
      if (Math.hypot(os - m, ol - _mkLat(q.lane, m)) < r + MK_LW / 2) { q.hit.push(o); q.ht = tick; o._mkHitT = tick; o.takeDamage(q.c === '.' ? MK.DOT : MK.DASH, f); _hitParticles(o.x, o.y, '#69f0ae', 4, false, true); } } } } }

// ───────── MÁY QUAY: đầu ở trên / dưới thì toàn sân, ở 2 bên thì lùi nhẹ + lệch về phía đầu
const MK_CAM = [[0.89, 0, -150], [0.71, 112, 0], [0.88, 0, 112], [0.71, -112, 0]];   // [zoom, lệch x, lệch y] theo mép
function _mkCam() { const f = fighters.find(o => o._mk && !o.dead && o._mk.st !== 'melt'); if (!f) return false;
  if (_camFocus) { if (!f._mk.win || f._mk.hx == null) return false; const n = MK_E[f._mk.e][2]; _camZ += (1.12 - _camZ) * 0.04; _camX += (W / 2 + n * 268 - _camX) * 0.06; _camY += (H / 2 - _camY) * 0.06; return true; }   // thắng: đẩy vào vừa trọn cái đầu
 
  const e = f._mk.e, C = MK_CAM[e], K = 0.075; _camZ += (C[0] - _camZ) * K; _camX += (W / 2 + C[1] - _camX) * K; _camY += (H / 2 + C[2] - _camY) * K; return true; }

// ───────── TRANH NỀN chất lỏng: vẽ sẵn 1 lần (đen bóng + vạch mạch + nút hàn)
const MK_PAD = 26; let _mkTex = null, _mkTr = null, _mkRows = null;
function _mkBuild() {
  const Z = 2.5, S = W + MK_PAD * 2, cv = document.createElement('canvas'); cv.width = cv.height = Math.round(S * Z); const c = cv.getContext('2d'); c.scale(Z, Z);
  const g = c.createRadialGradient(S / 2, S / 2, 20, S / 2, S / 2, S * 0.72); g.addColorStop(0, '#0b1917'); g.addColorStop(1, '#040809'); c.fillStyle = g; c.fillRect(0, 0, S, S);
  const D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], G = 14, N = Math.floor(S / G), used = new Set(); _mkTr = [];
  for (let i = 0; i < 150; i++) { let x = Math.floor(_mkH(i) * N), y = Math.floor(_mkH(i + 500) * N), d = Math.floor(_mkH(i + 900) * 4) * 2; const P = []; const n = 6 + Math.floor(_mkH(i + 77) * 14);
    for (let k = 0; k < n; k++) { if (used.has(x + ',' + y) || x < 0 || y < 0 || x > N || y > N) break; used.add(x + ',' + y); P.push([x * G, y * G]); if (_mkH(i * 31 + k) < 0.24) d = (d + (_mkH(i * 17 + k) < 0.5 ? 1 : 7)) % 8; x += D[d][0]; y += D[d][1]; }
    if (P.length > 3) _mkTr.push(P); }
  c.lineJoin = c.lineCap = 'round'; const line = P => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
  for (const P of _mkTr) { c.strokeStyle = 'rgba(40,240,130,0.05)'; c.lineWidth = 6; line(P); c.strokeStyle = 'rgba(40,225,125,0.26)'; c.lineWidth = 1.3; line(P);
    for (const p of [P[0], P[P.length - 1]]) { c.beginPath(); c.arc(p[0], p[1], 2.6, 0, 7); c.fillStyle = '#06110e'; c.fill(); c.strokeStyle = 'rgba(60,240,140,0.42)'; c.stroke(); } }
  _mkTex = cv;
  // 8 cột dấu Morse mờ trôi chậm (sàn = bảng mã)
  const r = document.createElement('canvas'); r.width = r.height = Math.round(W * 2); const d = r.getContext('2d'); d.scale(2, 2); d.fillStyle = '#39e88a'; const K = Object.values(MORSE), cw = W / MK.LANES;
  for (let l = 0; l < MK.LANES; l++) { let y = 4, i = l * 40; while (y < W - 24) { for (const ch of K[Math.floor(_mkH(i++) * K.length)]) { const h = ch === '.' ? 7 : 20; if (y + h > W - 6) break; d.beginPath(); d.roundRect((l + 0.5) * cw - 3.5, y, 7, h, 3.5); d.fill(); y += h + 6; } y += 14; } }
  _mkRows = r; }
// viền ngoài của khối chất lỏng: trùm nhẹ qua mép sàn, gợn
function _mkRimPath(c) { const n = 22, o = i => 7 + 5 * Math.sin(i * 2.4 + tick * 0.045) + 4 * Math.sin(i * 5.1 - tick * 0.03); c.beginPath(); const P = [];
  for (let i = 0; i < n; i++) P.push([W * i / n, -o(i)]); for (let i = 0; i < n; i++) P.push([W + o(i + 40), H * i / n]); for (let i = 0; i < n; i++) P.push([W - W * i / n, H + o(i + 80)]); for (let i = 0; i < n; i++) P.push([-o(i + 120), H - H * i / n]);
  const m = P.length; for (let i = 0; i <= m; i++) { const a = P[i % m], b = P[(i + 1) % m], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; i ? c.quadraticCurveTo(a[0], a[1], x, y) : c.moveTo(x, y); } c.closePath(); }
// mép đang lan: vũng nhớt có ngón
function _mkBlobPath(c, x, y, R, sd) { const n = 72, P = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r = R * (0.86 + 0.13 * Math.sin(a * 3 + sd) + 0.1 * Math.sin(a * 7 + sd * 2.3) + 0.17 * Math.pow(Math.max(0, Math.sin(a * 11 + sd * 1.7)), 3)); P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  c.beginPath(); for (let i = 0; i <= n; i++) { const a = P[i % n], b = P[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; i ? c.quadraticCurveTo(a[0], a[1], mx, my) : c.moveTo(mx, my); } c.closePath(); }
function _mkDrawFloor() { for (const f of fighters) if (f._mk && f._mk.fade < 44) _mkGooDraw(f, f._mk); }
function _mkGooDraw(f, B) {
  if (!_mkTex) _mkBuild();
  const far = Math.hypot(Math.max(B.ox, W - B.ox), Math.max(B.oy, H - B.oy)) * 1.5, k = B.st === 'melt' ? Math.max(0, (B.t / _mkS(MK.MELT_S) - 0.14) / 0.86) : 1, spread = B.st === 'melt', out = B.fade > 0;
  if (spread && k <= 0) return;
  const R0 = _mkRoot(B.e), bx = out ? R0.x : B.ox, by = out ? R0.y : B.oy, R = out ? W * 1.7 * Math.pow(1 - B.fade / 44, 1.4) : 26 + far * Math.pow(k, 1.35);
  ctx.save(); if (typeof _floorHoleClip === 'function') _floorHoleClip();
  _mkRimPath(ctx); ctx.save(); ctx.clip(); if (spread || out) { _mkBlobPath(ctx, bx, by, R, B.seed); ctx.save(); ctx.clip(); }
  ctx.drawImage(_mkTex, -MK_PAD, -MK_PAD, W + MK_PAD * 2, H + MK_PAD * 2);
  if (!out) { _mkFlowDraw(B, spread ? k : 1);
    // xung chạy dọc vạch mạch
    ctx.fillStyle = MK_LITE; for (let j = 0; j < 14; j++) { const T = 70, u = tick + j * 23, P = _mkTr[Math.floor(_mkH(j * 7 + Math.floor(u / T)) * _mkTr.length)], q = (u % T) / T * (P.length - 1), i = Math.floor(q), a = P[i], b = P[Math.min(P.length - 1, i + 1)];
      ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.arc(a[0] + (b[0] - a[0]) * (q - i) - MK_PAD, a[1] + (b[1] - a[1]) * (q - i) - MK_PAD, 2, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; if (!spread) { _mkSentDraw(B); _mkNotesDraw(B); _mkKeysDraw(B); } }
  if (spread || out) { ctx.restore(); _mkBlobPath(ctx, bx, by, R, B.seed); ctx.strokeStyle = 'rgba(53,245,138,0.25)'; ctx.lineWidth = 11; ctx.stroke(); ctx.strokeStyle = MK_LITE; ctx.lineWidth = 2.6; ctx.stroke(); }
  ctx.restore();
  if (!spread && !out) { _mkRimPath(ctx); ctx.strokeStyle = 'rgba(53,245,138,0.2)'; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = MK_NEON; ctx.lineWidth = 1.8; ctx.stroke(); }
  ctx.restore(); }
// hệ trục của mép e: y = khoảng cách từ mép đó vào sàn, x = dọc mép
function _mkAxis(e) { if (e === 1) ctx.transform(0, 1, -1, 0, W, 0); else if (e === 2) ctx.transform(1, 0, 0, -1, 0, H); else if (e === 3) ctx.transform(0, 1, 1, 0, 0, 0); }
function _mkFlowDraw(B, a) { const off = (tick * 0.55) % W, cw = W / MK.LANES; ctx.save(); _mkAxis(B.e); ctx.globalAlpha = 0.17 * a; ctx.drawImage(_mkRows, 0, off - W, W, W); ctx.drawImage(_mkRows, 0, off, W, W);
  ctx.globalAlpha = 0.16 * a; ctx.strokeStyle = MK_NEON; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 1; i < MK.LANES; i++) { ctx.moveTo(i * cw, 0); ctx.lineTo(i * cw, W); } ctx.stroke(); ctx.restore(); }
function _mkKeysDraw(B) { const cw = W / MK.LANES, h = 15; ctx.save(); _mkAxis(B.e);   // hàng phím ở mép đối diện, sáng lên khi dấu chạy tới
  for (let i = 0; i < MK.LANES; i++) { const k = B.keys[i]; ctx.globalAlpha = 0.3 + 0.7 * k; ctx.fillStyle = k > 0.05 ? MK_LITE : '#1c6b45'; ctx.beginPath(); ctx.roundRect(i * cw + 3, H - h - 2, cw - 6, h, 4); ctx.fill();
    if (k > 0.08) { ctx.globalAlpha = 0.35 * k; ctx.fillStyle = MK_NEON; ctx.fillRect(i * cw + 8, H - h - 2 - 46 * k, cw - 16, 46 * k); } } ctx.restore(); }
function _mkNotesDraw(B) { ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const seg = q => { ctx.beginPath(); const n = q.len > 2 ? 4 : 1; for (let i = 0; i <= n; i++) { const s = q.s - q.len * i / n, p = _mkXY(q.e, s, _mkLat(q.lane, s)); i ? ctx.lineTo(p[0], p[1] + 0.01) : ctx.moveTo(p[0], p[1]); } };
  for (const q of B.notes) { const hot = q.ht != null && tick - q.ht < 12; ctx.globalAlpha = q.hit.length && !hot ? 0.45 : 1; seg(q);
    ctx.strokeStyle = 'rgba(53,245,138,0.22)'; ctx.lineWidth = MK_LW + 11; ctx.stroke(); ctx.strokeStyle = hot ? '#ffffff' : MK_NEON; ctx.lineWidth = MK_LW; ctx.stroke(); ctx.strokeStyle = hot ? '#ffffff' : '#d6ffe7'; ctx.lineWidth = MK_LW * 0.42; ctx.stroke(); }
  ctx.restore(); }
function _mkSentDraw(B) { if (!B.sent || (B.st === 'down' && B.t > _mkS(0.45))) return;
  if (!B.lay) { const w = B.sent.split(' '), T = Math.max(...w.map(x => x.length), Math.ceil(B.sent.length / 3) + 1), L = []; for (const x of w) { if (L.length && (L[L.length - 1] + ' ' + x).length <= T) L[L.length - 1] += ' ' + x; else L.push(x); } B.lay = L; }
  const L = B.lay, mx = Math.max(...L.map(x => x.length)), ex = MK_E[B.e][2], fs = Math.min(52, W * (ex ? 0.72 : 0.86) / mx), lh = fs * 1.5; let n = 0; ctx.save(); ctx.font = `bold ${fs}px "Press Start 2P",monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const out = B.st === 'down' ? 1 - B.t / _mkS(0.45) : 1;
  L.forEach((ln, r) => { const y = H / 2 + (r - (L.length - 1) / 2) * lh; for (let i = 0; i < ln.length; i++) { if (ln[i] === ' ') continue; const on = n < B.li, last = n === B.li - 1; n++; ctx.globalAlpha = (on ? (last ? 0.95 : 0.6) : 0.1) * out; ctx.fillStyle = last ? '#ffffff' : '#7dffb4'; ctx.fillText(ln[i], W / 2 - ex * W * 0.1 + (i - (ln.length - 1) / 2) * fs, y); } });
  ctx.restore(); }

// ───────── THÂN: lúc chảy = mèo sụp xuống · pha sau = cổ chất lỏng + đầu khổng lồ mọc từ mép sàn
const _mkTint = {}; function _mkSil(k, col, blur) { const id = k + col + (blur || 0); if (_mkTint[id]) return _mkTint[id]; const im = MK_IMG[k], p = blur ? 40 : 0, cv = document.createElement('canvas'); cv.width = im.naturalWidth + p * 2; cv.height = im.naturalHeight + p * 2; const c = cv.getContext('2d');
  if (blur) { for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; c.drawImage(im, p + Math.cos(a) * blur, p + Math.sin(a) * blur); } } else c.drawImage(im, 0, 0);
  c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, cv.width, cv.height);
  if (blur) { const y1 = p + im.naturalHeight * 0.83, g = c.createLinearGradient(0, y1 - 60, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g; c.fillRect(0, y1 - 60, cv.width, cv.height); }   // viền tắt dần ở cổ: nối liền với cổ chất lỏng
  cv._p = p; return _mkTint[id] = cv; }
function _mkBar(f, x, y) { const B = f._mk; if (f._hpTrail === undefined || f._hpTrail < f.hp) f._hpTrail = f.hp; else if (f._hpTrail > f.hp) f._hpTrail -= Math.max(1.5, (f._hpTrail - f.hp) * 0.1);
  if (!B.bar) B.bar = { x, y }; B.bar.x += (x - B.bar.x) * 0.5; B.bar.y += (y - B.bar.y) * 0.5;
  const m = 2 * B.s0 * _visK(), hud = _duoHudOn(), h = Math.max(6, m * HPB_KH), n = Math.max(10, m * HPB_KN), bw = m * HPB_KW * 1.25; f._hbLast = { x: B.bar.x, hy: B.bar.y, bw, h, n }; f._hpTopY = B.bar.y - n;
  _hpBarPaint(B.bar.x, B.bar.y, bw, h, { hp: Math.max(0, f.hp), max: f.maxHp, trail: f._hpTrail, num: hud ? 0 : n, sh: 0, ncol: '#ffffff', col: (hud || ffa3Ctx) ? _teamColor(f.team) : _hpCol(f.hp / f.maxHp) }); }
function _mkDrawBody(f) { const B = f._mk; if (f.dead) return;
  if (B.st === 'melt') { const k = Math.min(1, B.t / _mkS(0.34)), im = MC_MOUTH.OPEN, s = B.s0 * 2.2, w = s * im.naturalWidth / im.naturalHeight; if (_mkOk(im) && k < 1) { const e = k * k; ctx.save(); ctx.translate(B.ox, B.oy + s / 2); ctx.scale((B.fl ? 1 : -1) * (1 + 0.75 * e), 1 - 0.94 * e); ctx.globalAlpha = 1 - 0.5 * e; ctx.drawImage(im, -w / 2, -s, w, s); ctx.restore(); }
    _mkBar(f, B.ox, B.oy - B.s0 - 24); return; }
  const R = _mkRoot(B.e), ins = _mkInset(), tr = _mkS(MK.RISE_S), ts = _mkS(MK.SINK_S), u = B.st === 'up' ? _mkBack(B.t / tr) : (B.first ? 0 : Math.max(0, 1 - Math.pow(B.t / ts, 1.6)));
  if (u <= 0.02) { _mkBar(f, R.x - R.nx * 50, R.y - R.ny * 34); return; }
  _mkHeadDraw(f, B, R, u, ins); }
// đường cổ theo mép (trên / phải / dưới): gốc, 2 điểm lái, điểm nối đầu — tính từ gốc mép, x đã nhân hướng nhìn
const MK_PATH = [[[0, 0], [0, -4], [0, -9], [0, -14]], [[0, 88], [50, 100], [104, 206], [104, 158]], [[4, 0], [4, 86], [4, 172], [4, 258]]], MK_BASE = [240, 158, 240];   // MK_BASE: nửa rộng tối đa ở gốc cổ · (anh 22/12) đầu SÁT mép, lộ đoạn nối ít thôi vì nó là 1 phần của sàn
const MK_NW = [[480, 299, 134], [522, 302, 119], [565, 302, 110], [608, 299, 107], [650, 296, 110], [693, 292, 117], [736, 289, 128], [778, 286, 140], [821, 284, 156], [864, 283, 173], [906, 282, 192], [949, 281, 211], [992, 277, 230], [1024, 276, 240]];   // [y ảnh, tâm x, nửa rộng] của cổ
function _mkNW(y) { let i = 1; while (i < MK_NW.length - 1 && MK_NW[i][0] < y) i++; const a = MK_NW[i - 1], b = MK_NW[i], k = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
function _mkHeadDraw(f, B, R, u, ins) {
  const side = R.nx !== 0, flip = R.nx < 0 || B.e === 2, dir = flip ? 1 : -1, Q = MK_PATH[side ? 1 : B.e], uu = Math.max(0.05, u), nk = MK_IMG.NECK, k = B.st === 'up' && (B.mT || 0) > 0 ? (B.m === 'OPEN' && (B.mT <= 2 || B.mT >= B.mN - 1) ? 'HALF' : B.m) : 'CLOSED', im = MK_IMG[k]; if (!_mkOk(im) || !_mkOk(nk)) return;
  const sx = side ? R.nx : dir, P = Q.map((q, i) => { const w = i / 3; return [R.x + sx * q[0] * (side || i ? uu : 1) + w * (4 * Math.sin(tick * 0.05)) - R.nx * ins * w, R.y + (side ? q[1] * (0.55 + 0.45 * uu) : q[1] * uu) + w * 4 * Math.cos(tick * 0.037) - R.ny * ins * w]; });
  const bz = (t, c) => { const a = 1 - t; return a * a * a * P[0][c] + 3 * a * a * t * P[1][c] + 3 * a * t * t * P[2][c] + t * t * t * P[3][c]; }, hs = MK.HS * (0.3 + 0.7 * Math.min(1.05, u)), N = 84, C = [];
  for (let i = 0; i <= N; i++) { const t = i / N, d = 0.012, x = bz(t, 0), y = bz(t, 1), t0 = Math.max(0, t - d), t1 = Math.min(1, t + d); let a = Math.atan2(bz(t1, 1) - bz(t0, 1), bz(t1, 0) - bz(t0, 0)); if (B.e === 0) a = -Math.PI / 2; if (B.e === 2) a = Math.PI / 2; const iy = 1024 - t * 524, w = _mkNW(iy); C.push([x, y, a, iy, w[0], B.e === 2 ? (112 + 150 * Math.pow(1 - t, 2.4)) * hs : (Math.min(w[1], MK_BASE[side ? 1 : B.e]) + (B.e === 0 ? 0 : 62 * Math.pow(Math.max(0, 1 - t / 0.16), 2))) * hs * (1 + 0.018 * Math.sin(t * 9 - tick * 0.11))]); }
  const J = C[N]; if (B.e === 2) for (let i = 1; i <= 8; i++) { const g = i / 8 * Math.PI / 2; C.push([J[0], J[1] + 62 * hs * Math.sin(g), J[2], 500 - i * 2, 299, Math.max(1, 112 * hs * Math.cos(g))]); } else C.push([J[0], J[1] - 34 * hs, J[2], 480, 299, 134 * hs * 0.96]); const M = C.length - 1;   // chui thêm 1 đoạn dưới đầu cho kín mối nối
  ctx.save(); ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); { const g = 9 + ins; if (R.nx > 0) ctx.rect(W - g, -W, W * 3, W * 3); else if (R.nx < 0) ctx.rect(g - W * 3, -W, W * 3, W * 3); else if (B.e === 2) ctx.rect(-W, H - g, W * 3, W * 3); else ctx.rect(-W, g - W * 3, W * 3, W * 3); } ctx.clip();   // gốc cổ dính liền mép sàn
  // giọt nhớt ở gốc cổ
  const L = [], RR = []; for (const c of C) { const nxx = -Math.sin(c[2]), nyy = Math.cos(c[2]); L.push([c[0] + nxx * c[5], c[1] + nyy * c[5]]); RR.push([c[0] - nxx * c[5], c[1] - nyy * c[5]]); }
  if (B.e !== 0) for (let i = 0; i < 4; i++) { const j = B.e === 2 ? [62, M - 3, M, M - 4][i] : [19, 32, 44, 58][i], a = L[j], b = RR[j], p = B.e === 2 ? (i % 2 ? a : b) : a[1] > b[1] ? a : b, len = [30, 52, 38, 24][i] * uu * (0.75 + 0.25 * Math.sin(tick * 0.045 + i * 2.1)), w = [8, 11, 9, 6][i], q = 3 * Math.sin(tick * 0.04 + i);
    const drip = lw => { ctx.beginPath(); ctx.moveTo(p[0], p[1] - 10); ctx.quadraticCurveTo(p[0], p[1] + len * 0.6, p[0] + q, p[1] + len); ctx.lineWidth = lw; ctx.stroke(); ctx.beginPath(); ctx.arc(p[0] + q, p[1] + len, lw * 0.72, 0, 7); ctx.fill(); }; ctx.strokeStyle = ctx.fillStyle = MK_NEON; drip(w + 3); ctx.strokeStyle = ctx.fillStyle = MK_GOO; drip(w); }
  // viền xanh quanh cổ rồi cổ (ảnh cắt lát uốn theo đường cong)
  ctx.beginPath(); L.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); for (let i = M; i >= 0; i--) ctx.lineTo(RR[i][0], RR[i][1]); ctx.closePath(); ctx.strokeStyle = 'rgba(53,245,138,0.22)'; ctx.lineWidth = 13; ctx.stroke(); ctx.strokeStyle = MK_NEON; ctx.lineWidth = 4.4; ctx.stroke(); ctx.fillStyle = MK_GOO; ctx.fill();
  const q = nk.naturalWidth / 530; for (let i = 0; i < N; i++) { const a = C[i], b = C[i + 1], ln = Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.abs(Math.atan2(Math.sin(b[2] - a[2]), Math.cos(b[2] - a[2]))) * a[5], y0 = Math.max(480, b[3]), wk = a[5] / (_mkNW(a[3])[1] || 1); ctx.save(); ctx.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); ctx.rotate((a[2] + b[2]) / 2 + Math.PI / 2); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(nk, 0, (y0 - 480) * q, nk.naturalWidth, Math.max(1, (a[3] - y0) * q), -a[4] * wk, -ln / 2 - 1.5, 530 * wk, ln + 3); ctx.restore(); }
  // gân mạch + xung sáng từ sàn chạy lên đầu
  for (let j = 0; j < 5; j++) { const o = (j - 2) * 0.36; ctx.beginPath(); for (let i = 0; i <= N - 10; i += 3) { const z = (o + 0.09 * ((i >> 4) % 2)) * C[i][5], x = C[i][0] - Math.sin(C[i][2]) * z, y = C[i][1] + Math.cos(C[i][2]) * z; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.strokeStyle = 'rgba(45,225,130,0.34)'; ctx.lineWidth = 1.8; ctx.stroke(); ctx.strokeStyle = MK_LITE; ctx.lineWidth = 3; ctx.setLineDash([9, 90]); ctx.lineDashOffset = -tick * 2.2 - j * 31; ctx.stroke(); ctx.setLineDash([]); }
  ctx.restore();
  // đầu: ảnh 500×520 (từ y 40), khớp với cổ tại (302, 505) của ảnh gốc 1024
  const iw = 500 * hs, ih = 520 * hs, ax = 302 * hs, ay = 465 * hs, rot = 0.03 * Math.sin(tick * 0.043) + (1 - Math.min(1, u)) * 0.45 + ((B.mT || 0) > 0 && B.m === 'OPEN' ? 0.018 : 0);
  ctx.translate(J[0], J[1]); ctx.scale(flip ? -1 : 1, 1); ctx.rotate(rot);
  const put = cv => { const p = (cv._p || 0) * iw / im.naturalWidth; ctx.drawImage(cv, -ax - p, -ay - p, iw + p * 2, ih + p * 2); };
  ctx.globalAlpha = 0.26; put(_mkSil(k, 'rgba(53,245,138,1)', 14)); ctx.globalAlpha = 1; put(_mkSil(k, MK_NEON, 5)); put(im);
  const cover = B.st === 'up' ? 1 - Math.max(0, Math.min(1, (B.t - _mkS(0.12)) / _mkS(0.3))) : Math.min(1, B.t / _mkS(0.18)); if (cover > 0) { ctx.globalAlpha = cover; put(_mkSil(k, '#050b0c')); ctx.globalAlpha = 1; }   // chất lỏng trùm mặt rồi rút đi
  if ((f._hitFl || 0) > 0 || f.flash > 0) { ctx.globalAlpha = 0.4; put(_mkSil(k, '#ff2a2a')); ctx.globalAlpha = 1; }
  // 👁️ mắt rực (anh: sáng hơn nữa): quầng xanh lớn + lõi trắng + vệt loá ngang, bừng lên theo từng chữ
  const say = (B.mT || 0) > 0 ? 1 : 0, gl = (0.82 + 0.18 * say + 0.07 * Math.sin(tick * 0.21)) * (1 - cover * 0.8); ctx.globalCompositeOperation = 'lighter';
  for (const [ex, ey, r] of [[218, 284, 1], [111, 238, 0.78]]) { const X = ex * hs - ax, Y = ey * hs - ay;
    for (const [rr, c0, al] of [[165, '45,240,125', 0.62], [84, '170,255,205', 0.8], [44, '255,255,255', 1]]) { const r2 = rr * r * hs * (1 + 0.16 * say), g = ctx.createRadialGradient(X, Y, 0, X, Y, r2); g.addColorStop(0, `rgba(${c0},${al * gl})`); g.addColorStop(0.45, `rgba(${c0},${al * gl * 0.36})`); g.addColorStop(1, `rgba(${c0},0)`); ctx.fillStyle = g; ctx.fillRect(X - r2, Y - r2, r2 * 2, r2 * 2); }
    ctx.save(); ctx.translate(X, Y); ctx.scale(1, 0.045); const l = 215 * r * hs * (0.8 + 0.4 * say), g = ctx.createRadialGradient(0, 0, 0, 0, 0, l); g.addColorStop(0, `rgba(230,255,240,${0.95 * gl})`); g.addColorStop(1, 'rgba(60,255,140,0)'); ctx.fillStyle = g; ctx.fillRect(-l, -l, l * 2, l * 2); ctx.restore(); }
  ctx.globalCompositeOperation = 'source-over'; f._lastSprite = { img: im, sx: 0, sy: 0, sw: im.naturalWidth, sh: im.naturalHeight, dw: iw, dh: ih, fl: flip, xf: ctx.getTransform() }; ctx.restore();
  B.hx = J[0] + (flip ? 1 : -1) * 52 * hs; B.hy = J[1] - 230 * hs; _mkBar(f, B.hx, J[1] - (ay - 22 * hs) - 14); }
