// ♟️ ===== MITTENS — con mèo "ELO 1" của chess.com (anh 21/12) — khối MT_* / _mt* =====
// Meme: Mittens, bot cờ chess.com (01/2023): bé mèo mắt to buồn, xếp hạng ELO 1 nhưng hạ cả kiện tướng.
// Ảnh: ảnh anh gửi 21/12 (Real-CUGAN ×2, xoá nền trắng, cắt bán thân bo tròn). Dạng Đại kiện tướng = CÙNG ảnh, chỉ đổi mống mắt xanh → đỏ.
// Quân cờ: GPT vẽ 2 bộ (thường + NIGHTMARE), code lo hologram / chuyển động.
// Bộ chiêu (anh 21/12):
//   • Có Mittens trong trận → CẢ SÀN kẻ ô thành bàn cờ 8×8 (lớp mặt sàn, dưới meme).
//   • Trên đầu: danh hiệu "ELO 1". Còn ≤50% máu → đổi thành "GRANDMASTER" (1 lần / trận), mắt đỏ. Thân = "dehydrated Mittens" (video LEVY CHILL, người xem xin, anh 23/12: ELO 1 = dehydrated, GM = dehydrated mắt đỏ), quân cờ thức tỉnh dạng NIGHTMARE.
//   • Mỗi 3s 1 quân cờ HOLOGRAM hiện trên 1 ô trống: 50% tốt, còn lại mã / tượng / xe / hậu / vua (hiếm dần, dame tăng dần).
//   • Quân cờ ĐI XUYÊN QUA được khi đứng yên (không chặn ai), chỉ gây dame lúc di chuyển trúng — trúng thì bị đẩy lùi.
//   • Mỗi 3s mọi quân TỰ ĐI theo luật cờ, cự ly ngẫu nhiên (tốt, vua chỉ 1 ô; mã nhảy chữ L). Trước khi đi: Ô ĐỎ báo đúng các ô sẽ đi qua / tới.
//   • NIGHTMARE: địch đứng trong tầm đi đúng luật của quân nào → quân đó tự báo ô đỏ rồi lao tới tấn công (tốt ăn chéo).
// Số TỰ ĐẶT (anh không cho): bảng MT.PC (tỉ lệ + dame), báo ô 0.6s (nightmare 0.45s), trượt 0.25s, quân nightmare ×1.5 dame + hồi riêng 1s (1.6s ×1.3 thắng Huh 0/5),
//   tối đa 12 quân, tốt đi tới hàng cuối → phong HẬU (luật cờ). Mittens không có đòn đánh thường — mọi dame đến từ quân cờ.
// Đồng hồ = bước logic (72 / giây thật) → sim.js / render-match ra cùng trận. Phần VẼ không dùng Math.random.
// Nạp TRƯỚC game.js → mọi thứ của game chỉ gọi BÊN TRONG hàm.
const MT = { N: 8, SPAWN_S: 3, SPAWN_FIRST_S: 2, SPAWN_GM_S: 2, MOVE_S: 3, MOVE_FIRST_S: 3, WARN_S: 0.6, WARN_GM_S: 0.45, SLIDE_S: 0.25, SLIDE_GM_S: 0.16,
  GM_HP: 0.5, GM_K: 1.5, GM_CD_S: 2.0, GM_SCAN: 2, MAX: 12, RISE_T: 26,
  // quân: tỉ lệ (tổng 100) · dame — quân càng quan trọng càng hiếm, dame càng to
  PC: { P: { w: 50, dmg: 60 }, N: { w: 15, dmg: 90 }, B: { w: 15, dmg: 90 }, R: { w: 10, dmg: 110 }, Q: { w: 6, dmg: 150 }, K: { w: 4, dmg: 200 } } };   // (anh 21/12) mỗi quân +20
const MT_IMG = {};
const MT_VIS_MUL = 1.15;
for (const [k, s, d] of [['idle', 'MT_IDLE', 'mitten'], ['gm', 'MT_GM', 'mitten'], ...'PNBRQK'.split('').flatMap(c => [['H' + c, 'MT_H' + c, 'mitten'], ['X' + c, 'MT_X' + c, 'mitten']])]) {
  const im = new Image(); im._noMask = true; if (k === 'idle' || k === 'gm') im._mtv = true;
  im.onload = () => { im._crop = { sx: 0, sy: 0, sw: im.naturalWidth, sh: im.naturalHeight }; }; im.src = 'assets/img/' + d + '/' + s + '.webp'; MT_IMG[k] = im; }
let mtPieces = [];   // quân cờ trên bàn {c,r,t,own,night,x,y,plan,slide,cd,age,dir,id}
let mtFx = [];       // tia trúng · chớp đổi dạng · chữ phong hậu
let mtBoardA = 0;    // độ hiện của bàn cờ (0..1, mờ dần khi Mittens chết)

const _mtOk = im => !!(im && im.complete && im.naturalWidth > 0);
const _mtU = () => W / 480;
const _mtS2 = s => Math.round(s * _egTps());
const _mtCW = () => W / MT.N, _mtCH = () => H / MT.N;
const _mtCX = c => (c + 0.5) * _mtCW(), _mtCY = r => (r + 0.5) * _mtCH();
const _mtIn = (c, r) => c >= 0 && r >= 0 && c < MT.N && r < MT.N;
function _mtS(f) { return f._mt || (f._mt = { sp: _mtS2(MT.SPAWN_FIRST_S), mv: _mtS2(MT.MOVE_FIRST_S), gm: false, gmT: 0, scan: 0, nS: 0, nHit: 0 }); }
function _mtOn() { return fighters.some(f => f.type === 'mitten'); }
function _mtFoeOk(o, team) { return o && o.team !== team && !o.dead && o.hp > 0 && !(typeof _sdGone === 'function' && _sdGone(o)); }
function _mtFoes(team) { return [...fighters.filter(o => _mtFoeOk(o, team)), ...(typeof _summonFoes === 'function' ? _summonFoes(team) : [])]; }
// điểm ĐỨNG của 1 con trên bàn (gần chân, không phải tâm thân)
function _mtStand(o) { const s = o.size || 20; return { x: o.x, y: Math.max(0, Math.min(H - 1, o.y + s * 0.85)) }; }
function _mtSq(x, y) { return { c: Math.max(0, Math.min(MT.N - 1, Math.floor(x / _mtCW()))), r: Math.max(0, Math.min(MT.N - 1, Math.floor(y / _mtCH()))) }; }
const _mtAt = (c, r, skip) => mtPieces.find(p => p !== skip && !p.gone && p.c === c && p.r === r);

// ───────── luật đi của từng quân: danh sách đường đi [{path:[[c,r]...], dest:[c,r]}]
const MT_DIRS = { R: [[1, 0], [-1, 0], [0, 1], [0, -1]], B: [[1, 1], [1, -1], [-1, 1], [-1, -1]] };
MT_DIRS.Q = [...MT_DIRS.R, ...MT_DIRS.B]; MT_DIRS.K = MT_DIRS.Q;
const MT_KN = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
function _mtMoves(p, attack, busy) {   // attack: true = ô quân đó ĐÁNH được (tốt ăn chéo); busy(c,r) = ô bị quân khác giữ
  const out = [], t = p.t;
  if (t === 'N') { for (const [dc, dr] of MT_KN) { const c = p.c + dc, r = p.r + dr; if (_mtIn(c, r) && !busy(c, r)) { const a = Math.abs(dr) === 2, s1 = a ? Math.sign(dr) : Math.sign(dc);   // ô đỏ theo đường chữ L: 2 ô thẳng rồi rẽ 1 ô
      out.push({ path: a ? [[p.c, p.r + s1], [p.c, p.r + 2 * s1], [c, r]] : [[p.c + s1, p.r], [p.c + 2 * s1, p.r], [c, r]], dest: [c, r], jump: true }); } } return out; }
  if (t === 'P') { if (attack) { for (const dc of [-1, 1]) { const c = p.c + dc, r = p.r + p.dir; if (_mtIn(c, r) && !busy(c, r)) out.push({ path: [[c, r]], dest: [c, r] }); } }
    else { const r = p.r + p.dir; if (_mtIn(p.c, r) && !busy(p.c, r)) out.push({ path: [[p.c, r]], dest: [p.c, r] }); } return out; }
  const far = t === 'K' ? 1 : MT.N;
  for (const [dc, dr] of MT_DIRS[t]) { const path = []; for (let k = 1; k <= far; k++) { const c = p.c + dc * k, r = p.r + dr * k; if (!_mtIn(c, r) || busy(c, r)) break; path.push([c, r]); out.push({ path: path.slice(), dest: [c, r] }); } }
  return out; }
function _mtPick(f) { let x = Math.random() * 100; for (const [k, v] of Object.entries(MT.PC)) { if ((x -= v.w) < 0) return k; } return 'P'; }

// ───────── TICK từng Mittens (gọi trong _updateCore)
function _mtTick(f) { const B = _mtS(f);
  if (f.dead) return;
  if (B.gm) B.gmT++;
  // ♛ còn ≤50% máu → GRANDMASTER (1 lần / trận, kể cả lúc bị khống chế)
  if (!B.gm && f.hp > 0 && f.hp <= f.maxHp * MT.GM_HP) { B.gm = true; B.gmT = 0; playSample('mt_brilliant', 0.95); addShake(5, 10);
    let i = 0; for (const p of mtPieces) if (p.own === f && !p.gone) { p.wake = -(i++) * 4; } mtFx.push({ k: 'gm', f, t: 0, T: 50 }); B.sp = Math.min(B.sp, _mtS2(MT.SPAWN_GM_S)); }
  if (B.sp > 0 && !(typeof koWinner !== 'undefined' && koWinner)) B.sp--;   // (anh 21/12) quân đầu tiên đúng 2s sau khi vào trận → đồng hồ hiện quân chạy cả lúc khựng đầu trận
  if ((f._introLock || 0) > 0) return;
  if (typeof koWinner !== 'undefined' && koWinner) return;
  if (B.mv > 0 && !B.gm) B.mv--;
  // ♟️ mỗi 3s 1 quân hologram trên ô trống
  if (B.sp <= 0) { B.sp = _mtS2(B.gm ? MT.SPAWN_GM_S : MT.SPAWN_S); _mtSpawn(f, B); }   // (anh 21/12) GRANDMASTER: 2s 1 quân
  // 🔴 mỗi 3s cả bàn đi 1 nước: báo ô đỏ → trượt tới đúng các ô đó
  if (B.mv <= 0 && !B.gm) { B.mv = _mtS2(MT.MOVE_S); _mtPlanAll(f, B); }   // (anh 21/12) GRANDMASTER bỏ hẳn nhịp đi ngẫu nhiên: quân CHỈ đi khi lao vào địch
  // 👁️ NIGHTMARE: địch trong tầm đi đúng luật → quân đó tự lao tới đánh
  if (B.gm && ++B.scan >= MT.GM_SCAN) { B.scan = 0; _mtHunt(f, B); }
}
// (anh 21/12) quân cờ KHÔNG đè ô nhau: ô quân khác đang đứng + MỌI ô trên đường đỏ quân khác đã báo đều tính là bị chiếm (không dừng, không trượt xuyên)
function _mtBusyFn(self) { return (c, r) => mtPieces.some(p => p !== self && !p.gone && ((p.c === c && p.r === r) || (p.plan && p.plan.path.some(q => q[0] === c && q[1] === r)))); }
function _mtSpawn(f, B) {
  const mine = mtPieces.filter(p => p.own === f && !p.gone); if (mine.length >= MT.MAX) return;
  const busy = _mtBusyFn(null), under = new Set(fighters.filter(o => !o.dead).map(o => { const s = _mtStand(o), q = _mtSq(s.x, s.y); return q.c + ',' + q.r; }));
  const free = []; for (let c = 0; c < MT.N; c++) for (let r = 0; r < MT.N; r++) if (!busy(c, r) && !under.has(c + ',' + r)) free.push([c, r]);
  if (!free.length) return;
  const [c, r] = free[Math.floor(Math.random() * free.length)], t = _mtPick(f), e = _mtFoes(f.team)[0];
  let dir = e ? Math.sign(_mtSq(_mtStand(e).x, _mtStand(e).y).r - r) : 0; if (!dir) dir = r >= MT.N / 2 ? -1 : 1; if (!_mtIn(c, r + dir)) dir = -dir;
  mtPieces.push({ c, r, t, own: f, team: f.team, x: _mtCX(c), y: _mtCY(r), dir, plan: null, slide: null, cd: 0, age: 0, wake: B.gm ? 0 : null, id: B.nS++ });
  playSample('mt_spawn', 0.5); }
// nước đi ngẫu nhiên cho mọi quân đang rảnh (cự ly ngẫu nhiên)
function _mtPlanAll(f, B) { let any = false;
  for (const p of mtPieces) { if (p.own !== f || p.gone || p.plan || p.slide) continue;
    const mv = _mtMoves(p, false, _mtBusyFn(p)); if (!mv.length) continue;
    const m = mv[Math.floor(Math.random() * mv.length)]; p.plan = { ...m, warn: _mtS2(MT.WARN_S), slide: _mtS2(MT.SLIDE_S), k: 1 }; any = true; }
  if (any) playSample('mt_check', 0.35); }
// NIGHTMARE săn mồi: ô của địch nằm trong tầm đánh đúng luật
function _mtHunt(f, B) {
  // ô địch ĐANG đứng + ô địch SẮP tới (đoán theo vận tốc sau lúc báo ô + trượt — Grandmaster đi trước 1 nước)
  const ahead = _mtS2(MT.WARN_GM_S) + _mtS2(MT.SLIDE_GM_S);
  const foes = _mtFoes(f.team).map(o => { const s = _mtStand(o), vx = o.vx || 0, vy = o.vy || 0;
    return { q: _mtSq(s.x, s.y), qp: _mtSq(Math.max(0, Math.min(W - 1, s.x + vx * ahead)), Math.max(0, Math.min(H - 1, s.y + vy * ahead))) }; });
  if (!foes.length) return;
  const on = (m, k) => foes.some(F => F[k].c === m.dest[0] && F[k].r === m.dest[1]);
  for (const p of mtPieces) { if (p.own !== f || p.gone || p.plan || p.slide || p.cd > 0 || !(p.wake !== null && p.wake >= 12)) continue;
    const all = _mtMoves(p, true, _mtBusyFn(p));
    let mv = all.filter(m => on(m, 'qp')); if (!mv.length) mv = all.filter(m => on(m, 'q'));
    if (!mv.length) continue;
    let m = mv.reduce((a, b) => (a.path.length <= b.path.length ? a : b));
    // (anh 21/12) xe / tượng / hậu: lao HẾT đường thẳng theo hướng đi (tới mép bàn / quân chắn), ô đỏ tô cả đường
    if ('RBQ'.includes(p.t)) { const d0 = m.path[0]; m = all.filter(x => x.path[0][0] === d0[0] && x.path[0][1] === d0[1]).reduce((a, b) => (a.path.length >= b.path.length ? a : b)); }
    p.plan = { ...m, warn: _mtS2(MT.WARN_GM_S), slide: _mtS2(MT.SLIDE_GM_S) + Math.max(0, m.path.length - 2) * 2, k: MT.GM_K, hunt: true }; p.cd = _mtS2(MT.GM_CD_S); B.nHunt = (B.nHunt || 0) + 1;
    playSample('mt_check', 0.55); }
}
// đường đi (ô) → các con nằm trên đó bị trúng 1 lần
function _mtStrike(p) { const pl = p.lastPlan, f = p.own; if (!pl) return;
  const R = _mtCW() * 0.55, dmg = MT.PC[p.t].dmg * (pl.k || 1), hs = p.hitSet || (p.hitSet = new Set());
  let hit = false;
  for (const o of _mtFoes(p.team)) { if (hs.has(o)) continue; const s = _mtStand(o);
    if (Math.hypot(s.x - p.x, (s.y - p.y) * 1.1) > R + (o.size || 20) * 0.35) continue;
    hs.add(o); hit = true; o._mtHitT = tick; if (f && f._mt) { f._mt.nHit++; if (pl.hunt) f._mt.nHH = (f._mt.nHH || 0) + 1; }
    if (fighters.includes(o)) { o.takeDamage(dmg, f); if (typeof _hitReact === 'function') _hitReact(o, Math.max(dmg, 40), { x: p.x - (p.vx || 0) * 30, y: p.y - (p.vy || 0) * 30, size: 0, takeDamage: 1 }); }
    else if (typeof _summonTakeDamage === 'function') _summonTakeDamage(o, dmg, f);
    mtFx.push({ k: 'hit', x: s.x, y: o.y, t: 0, T: 16, n: p.wake !== null && p.wake >= 12 }); }
  if (hit) { p.hitAny = true; playSample('mt_capture', 0.9); addShake(p.t === 'K' || p.t === 'Q' ? 7 : 4, 8); } }
// tick thế giới: đếm báo ô → trượt → trúng; phong hậu; dọn quân khi Mittens chết
function _mtWorldTick() {
  _mtWinTick();
  const on = fighters.some(f => f.type === 'mitten' && !f.dead);
  mtBoardA = on ? Math.min(1, mtBoardA + 0.05) : Math.max(0, mtBoardA - 0.02);
  for (const p of mtPieces) {
    p.age++; if (p.wake !== null) p.wake++; if (p.cd > 0) p.cd--;
    if (!p.gone && (!p.own || p.own.dead)) { p.gone = 1; }
    if (p.gone) { p.gone++; continue; }
    if (typeof koWinner !== 'undefined' && koWinner) continue;
    if (p.plan && --p.plan.warn <= 0) { const pl = p.plan; p.plan = null; p.lastPlan = pl;
      const x1 = _mtCX(pl.dest[0]), y1 = _mtCY(pl.dest[1]), d = Math.hypot(x1 - p.x, y1 - p.y) || 1;
      p.vx = (x1 - p.x) / d; p.vy = (y1 - p.y) / d; p.slide = { x0: p.x, y0: p.y, x1, y1, t: 0, T: Math.max(4, pl.slide), jump: pl.jump }; p.c = pl.dest[0]; p.r = pl.dest[1]; p.hitSet = new Set(); p.hitAny = false; }
    if (p.slide) { const S = p.slide; S.t++; const k = Math.min(1, S.t / S.T), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      p.x = S.x0 + (S.x1 - S.x0) * e; p.y = S.y0 + (S.y1 - S.y0) * e; p.hop = S.jump ? Math.sin(k * Math.PI) * _mtCH() * 0.9 : 0;
      if (!S.jump || k >= 1) _mtStrike(p);   // quân trượt: chạm ai dọc đường là trúng · mã: chỉ lúc đáp
      if (k >= 1) { p.slide = null; p.hop = 0; if (!p.hitAny) playSample('mt_move', 0.4);
        if (p.t === 'P' && (p.r === 0 || p.r === MT.N - 1)) { p.t = 'Q'; p.promo = 0; playSample('mt_spawn', 0.8); mtFx.push({ k: 'promo', x: p.x, y: p.y, t: 0, T: 40 }); } } }
  }
  mtPieces = mtPieces.filter(p => !p.gone || p.gone < 30);
  for (const o of mtFx) o.t++; mtFx = mtFx.filter(o => o.t < o.T);
}
// 💬 THẮNG TRẬN (anh 23/12): "I conquer as Mittens." → "I mean, Meow". Đúng giọng bot gốc trên chess.com: nói 1 câu đe doạ (*ominously*) rồi chữa ngượng "... I mean, meow!".
//    Câu 1 mắt đỏ như GRANDMASTER, câu 2 mắt hiền lại. Bong bóng trắng kiểu khung chat bot chess.com. Chỉ hình + tiếng quân cờ, không giọng.
const MT_SAY = [{ s: 0.75, e: 2.15, txt: 'I conquer as Mittens.' }, { s: 2.35, e: 99, txt: 'I mean, Meow' }];
const _mtWinner = f => typeof koWinner !== 'undefined' && !!koWinner && f.type === 'mitten' && !f.dead;
function _mtSayNow(f) { if (!_mtWinner(f) || !f._mt) return null; const t = (f._mt.winT || 0) / _egTps(); return MT_SAY.find(q => t >= q.s && t < q.e) || null; }
function _mtWinTick() { for (const f of fighters) { if (!_mtWinner(f)) continue; const B = _mtS(f); B.winT = (B.winT || 0) + 1; for (const q of MT_SAY) if (B.winT === _mtS2(q.s)) playSample(q === MT_SAY[0] ? 'mt_check' : 'mt_move', 0.8); } }
function _mtSayDraw(f) { const q = _mtSayNow(f); if (q) _mtBubble(f, q.txt, Math.min(1, (f._mt.winT / _egTps() - q.s) / 0.14), 2.9); }
// up = mũi bong bóng cách thanh máu mấy lần cỡ số máu (chừa chỗ danh hiệu / đồng hồ trên đầu)
function _mtBubble(f, txt, k, up) { const hb = f._hbLast; if (!hb) return; const u = _mtU(), n = 13 * u, sc = 0.6 + 0.4 * (1 - Math.pow(1 - k, 3));
  ctx.save(); ctx.font = `800 ${n}px "Montserrat",Arial,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width + n * 1.5, h = n * 2, by = hb.hy - (hb.n || 12) * up - n * 0.6, x = Math.max(w / 2 + 6 * u, Math.min(W - w / 2 - 6 * u, f.x)), tx = Math.max(x - w / 2 + n, Math.min(x + w / 2 - n, f.x));   // by = mũi bong bóng, ngay trên danh hiệu
  ctx.translate(tx, by); ctx.scale(sc, sc); ctx.translate(-tx, -by); ctx.globalAlpha = k; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.roundRect(x - w / 2, by - n * 0.6 - h, w, h, n * 0.4); ctx.fill(); ctx.beginPath(); ctx.moveTo(tx - n * 0.55, by - n * 0.7); ctx.lineTo(tx, by); ctx.lineTo(tx + n * 0.55, by - n * 0.7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#262421'; ctx.fillText(txt, x, by - n * 0.6 - h / 2 + n * 0.04); ctx.restore(); }
function _mtFrame(f) { const q = _mtSayNow(f), gm = q ? q === MT_SAY[0] : f._mt && f._mt.gm; return (gm && _mtOk(MT_IMG.gm)) ? MT_IMG.gm : MT_IMG.idle; }

// ───────── VẼ: bàn cờ + ô đỏ + quân cờ (LỚP MẶT SÀN, dưới meme)
const _mtTint = {};
function _mtHolo(t) { if (_mtTint[t]) return _mtTint[t]; const im = MT_IMG['H' + t]; if (!_mtOk(im)) return null;
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d');
  g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply'; const gr = g.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, '#9ff6ff'); gr.addColorStop(1, '#2fb8ff'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0);
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,0.38)'; for (let y = 0; y < c.height; y += 5) g.fillRect(0, y, c.width, 2);
  return (_mtTint[t] = c); }
function _mtDrawFloor() { if (mtBoardA <= 0) return;
  const cw = _mtCW(), ch = _mtCH(), gm = fighters.some(f => f.type === 'mitten' && f._mt && f._mt.gm), u = _mtU();
  ctx.save(); if (typeof _floorHoleClip === 'function') _floorHoleClip();
  ctx.globalAlpha = mtBoardA;
  for (let c = 0; c < MT.N; c++) for (let r = 0; r < MT.N; r++) { const dark = (c + r) % 2 === 1;
    ctx.fillStyle = dark ? (gm ? 'rgba(40,0,8,0.34)' : 'rgba(18,14,40,0.26)') : (gm ? 'rgba(255,60,60,0.05)' : 'rgba(255,255,255,0.08)'); ctx.fillRect(c * cw, r * ch, cw, ch); }
  ctx.strokeStyle = gm ? 'rgba(255,40,40,0.28)' : 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1 * u; ctx.beginPath();
  for (let i = 0; i <= MT.N; i++) { ctx.moveTo(i * cw, 0); ctx.lineTo(i * cw, H); ctx.moveTo(0, i * ch); ctx.lineTo(W, i * ch); } ctx.stroke();
  // 🔴 ô báo trước nước đi
  const pulse = 0.75 + 0.25 * Math.sin(tick * 0.5);
  for (const p of mtPieces) { if (p.gone || !p.plan) continue; const pl = p.plan;
    pl.path.forEach(([c, r], i) => { const dest = i === pl.path.length - 1, a = 0.72 * pulse;   // (anh 21/12) mọi ô quân đi qua đỏ đậm như ô tới
      ctx.fillStyle = `rgba(255,30,40,${a})`; ctx.fillRect(c * cw + 2 * u, r * ch + 2 * u, cw - 4 * u, ch - 4 * u);
      if (dest) { ctx.strokeStyle = `rgba(255,150,150,${pulse})`; ctx.lineWidth = 3.5 * u; ctx.strokeRect(c * cw + 3 * u, r * ch + 3 * u, cw - 6 * u, ch - 6 * u); } }); }
  ctx.restore();
  // quân cờ (xếp theo chiều sâu)
  const L = mtPieces.slice().sort((a, b) => a.y - b.y);
  for (const p of L) _mtPieceDraw(p);
}
function _mtPieceDraw(p) {
  const u = _mtU(), cw = _mtCW(), night = p.wake !== null && p.wake >= 0, nk = night ? Math.min(1, p.wake / 12) : 0;
  const fade = p.gone ? Math.max(0, 1 - p.gone / 28) : 1, rise = Math.min(1, p.age / MT.RISE_T);
  const sc = cw * 0.82 / 110, bx = p.x, by = p.y + _mtCH() * 0.3 - (p.hop || 0);
  ctx.save(); ctx.globalAlpha = fade;
  // vệt trượt
  if (p.slide) { const S = p.slide; ctx.strokeStyle = night ? 'rgba(200,10,20,0.55)' : 'rgba(120,230,255,0.55)'; ctx.lineWidth = cw * 0.35; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(S.x0, S.y0 + _mtCH() * 0.1); ctx.lineTo(p.x, p.y + _mtCH() * 0.1); ctx.stroke(); }
  // đế chiếu sáng dưới chân
  ctx.fillStyle = night ? `rgba(160,0,20,${0.45 * nk + 0.2})` : 'rgba(90,220,255,0.35)';
  ctx.beginPath(); ctx.ellipse(bx, p.y + _mtCH() * 0.3, cw * 0.36, _mtCH() * 0.13, 0, 0, Math.PI * 2); ctx.fill();
  const holo = _mtHolo(p.t), nim = MT_IMG['X' + p.t];
  if (night && _mtOk(nim)) { const w = nim.naturalWidth * sc, h = nim.naturalHeight * sc;
    if (nk < 1 && holo) { ctx.globalAlpha = fade * (1 - nk); ctx.drawImage(holo, bx - holo.width * sc / 2, by - holo.height * sc, holo.width * sc, holo.height * sc); }
    ctx.globalAlpha = fade * nk; ctx.drawImage(nim, bx - w / 2, by - h, w, h);
    if (nk < 1) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fade * (1 - nk) * 0.8; ctx.fillStyle = '#ff2030'; ctx.beginPath(); ctx.ellipse(bx, by - h * 0.5, w * 0.7, h * 0.6, 0, 0, Math.PI * 2); ctx.fill(); }
  } else if (holo) { const w = holo.width * sc, h = holo.height * sc, fl = 0.78 + 0.12 * Math.sin(tick * 0.3 + p.id * 1.7) + (((tick + p.id * 7) % 53) < 2 ? -0.35 : 0);
    ctx.save(); ctx.beginPath(); ctx.rect(bx - w, by - h * rise - 2, w * 2, h * rise + 4); ctx.clip();
    ctx.globalAlpha = fade * fl; ctx.drawImage(holo, bx - w / 2, by - h, w, h);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fade * 0.25; ctx.drawImage(holo, bx - w / 2 + 1.5 * u, by - h, w, h); ctx.restore();
    if (rise < 1) { const y = by - h * rise; ctx.strokeStyle = 'rgba(200,250,255,0.95)'; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(bx - w * 0.6, y); ctx.lineTo(bx + w * 0.6, y); ctx.stroke(); } }
  ctx.restore(); }

// ───────── VẼ TRÊN MEME: danh hiệu trên đầu · trúng đòn · chớp đổi dạng · phong hậu
function _mtTitle(f) { const hb = f._hbLast; if (!hb || f.dead) return; const B = f._mt || {}, u = _mtU(), n = Math.max(10, (hb.n || 12) * 0.82);
  const y = hb.hy - (hb.n || 12) * 1.05 - n * 0.75, gm = !!B.gm, k = gm ? Math.min(1, (B.gmT || 0) / 14) : 0;
  ctx.save(); ctx.font = `900 ${n}px "Montserrat",Arial,sans-serif`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  if (!gm) { const s = 'ELO 1', w = ctx.measureText(s).width + n * 0.9; ctx.fillStyle = 'rgba(30,32,40,0.85)'; ctx.beginPath(); ctx.roundRect(f.x - w / 2, y - n * 0.62, w, n * 1.24, n * 0.3); ctx.fill();
    ctx.fillStyle = '#c9ccd6'; ctx.fillText(s, f.x - w / 2 + n * 0.45, y + n * 0.04); }
  else { const tg = 'GM', s = 'GRANDMASTER', tw = ctx.measureText(tg).width + n * 0.5, sw = ctx.measureText(s).width, w = tw + sw + n * 0.9, x0 = f.x - w / 2, sc = 1 + 0.5 * (1 - k);
    ctx.translate(f.x, y); ctx.scale(sc, sc); ctx.translate(-f.x, -y); ctx.globalAlpha = k;
    ctx.fillStyle = 'rgba(14,4,8,0.9)'; ctx.strokeStyle = 'rgba(255,30,50,0.9)'; ctx.lineWidth = 1.6 * u; ctx.beginPath(); ctx.roundRect(x0, y - n * 0.66, w, n * 1.32, n * 0.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b3121f'; ctx.beginPath(); ctx.roundRect(x0 + n * 0.2, y - n * 0.5, tw, n, n * 0.2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(tg, x0 + n * 0.45, y + n * 0.04); ctx.fillStyle = '#ffd34d'; ctx.fillText(s, x0 + tw + n * 0.5, y + n * 0.04); }
  ctx.restore(); }
function _mtDrawOver() {
  for (const f of fighters) if (f.type === 'mitten' && !f.dead) { _mtTitle(f); _mtSayDraw(f); }
  const u = _mtU();
  for (const o of mtFx) { const k = o.t / o.T;
    if (o.k === 'hit') { ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = o.n ? '#ff2a3a' : '#8ff0ff'; ctx.lineWidth = 3 * u * (1 - k) + 1;
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3, r0 = 8 * u + k * 10 * u, r1 = r0 + (18 - k * 8) * u; ctx.beginPath(); ctx.moveTo(o.x + Math.cos(a) * r0, o.y + Math.sin(a) * r0); ctx.lineTo(o.x + Math.cos(a) * r1, o.y + Math.sin(a) * r1); ctx.stroke(); }
      ctx.restore(); }
    else if (o.k === 'promo') { ctx.save(); ctx.globalAlpha = 1 - k; ctx.font = `900 ${14 * u}px "Montserrat",Arial,sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd34d'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3 * u;
      ctx.strokeText('PROMOTION!', o.x, o.y - 38 * u - k * 14 * u); ctx.fillText('PROMOTION!', o.x, o.y - 38 * u - k * 14 * u); ctx.restore(); }
    else if (o.k === 'gm' && o.f) { const f = o.f; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - k) * 0.7; const R = f.size * (1.2 + k * 2.2);
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, R); g.addColorStop(0, 'rgba(255,40,40,0)'); g.addColorStop(0.7, 'rgba(255,20,40,0.6)'); g.addColorStop(1, 'rgba(255,20,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, R, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } }
}
