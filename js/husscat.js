// 🏋️ ===== HUSS HUSS HUSS CAT (anh 31/12/2026) — khối HS* / _hs* =====
// 1 con duy nhất lớn dần qua 3 phase, mỗi tiếng HUSS = 1 cái nâng tạ (REPS, đếm dưới chân). Bị choáng thì không tập được.
//   phase 1 còi: ẢNH GỐC từ clip meme (35 khung). HUSS x3 rồi vung tạ, tạ nặng hơn người nên tạ kéo nó xoay vòng bay vào địch rồi té.
//   phase 2 hơi đô: HUSS x3 rồi ném tạ, tạ nằm trên sàn, chạy lon ton đi nhặt lại, ai cản đường bị húc.
//   phase 3 lực sĩ + tạ thanh: nhạc HUSS HUSS HUSS PHONK (129.8 BPM), phách 1 2 3 nâng, phách 4 đập tạ xuống sàn.
//        ⭐ ĐIỂM NHẤN: nhấc bổng địch đặt lên đòn tạ làm TẠ, cuốn 3 cái (LIGHT WEIGHT BABY) kèm nhãn cân nặng rồi ném vào tường.
// Ảnh: phase 2 + 3 GPT vẽ theo hình anh duyệt (tools/x/husscat-khung.py cắt). Anh dặn "làm sao cho hài là đc", "để ý buff size là đc". Mọi con số là Claude TỰ ĐẶT.
const HS = { R2: 15, R3: 27, SC: [0, 1, 1.24, 1.56], VIS: 1.16, UP_S: 0.6, HP: 150,   // (anh 31/12) dame 3 phase 50 / 100 / 120, mỗi lần biến hình +150 máu (cả máu tối đa)
 
  DMG1: 50, SPIN_S: 0.36, FLOP_S: 0.26, SPIN_D: 270,
  DMG2: 100, BUMP: 30, FLY_SPD: 17, RUN_K: 1.75, LOST_S: 1.1,
  BPM: 129.8, DMG3: 120, SLAM_R: 2.35, CURL: 20, WALL: 140, THROW_SPD: 25, GRAB_CD_S: 4.6, GRAB_R: 2.0 };
const HS_BAR = [0.277, -0.18, -0.583, 0.365];   // độ cao đòn tạ (phần của chiều cao thân, từ tâm thân) ở 4 dáng: hạ · ngực · quá đầu · đập sàn
const HS_IMG = { A: [], B: [], E: [] };
(function () { const nap = (k, ten, m) => { const im = new Image(); im._hsk = m; im.src = 'assets/img/husscat/HC_' + ten + '.webp'; return im; };
  for (let i = 0; i < 35; i++) HS_IMG.A.push(nap('A', 'A' + String(i).padStart(2, '0'), 1.03)); for (let i = 0; i < 4; i++) { HS_IMG.B.push(nap('B', 'B' + i, 800 / 708)); HS_IMG.E.push(nap('E', 'E' + i, 1010 / 657)); } HS_IMG.TA = nap('T', 'TA', 1); })();
// 🏷️ cân nặng của địch lúc bị đem làm tạ (đùa)
const HS_KG = { doge: '7KG OF WOW', popcat: '2KG, MOSTLY MOUTH', huhcat: 'HUH? KG', maxwell: '0KG, HE IS FLAT', chillguy: 'TOO CHILL TO WEIGH', gigachad: '100KG OF JAWLINE', gigachadcat: '90KG OF JAWLINE', pianocat: 'PIANO NOT INCLUDED', lebronsunshine: '113KG OF SUNSHINE', chonkydog: 'ERROR: TOO CHONKY', cheems: '3KG OF CHEEMSBURGER', boxingcat: 'A PUNCHING BAG', germancat: '4KG OF GERMAN', sungjinchad: '1000 AURA = 0KG', droolingcat: '2 CATS, 1 REP', larry: 'NORMAL KG', normallarry: 'NORMAL KG', bruceleecat: 'BE WATER: 60KG', wizardcat: 'YOU SHALL NOT REP', unchillguy: 'NOT CHILL, 50KG', ricardo: '80KG OF FLEX', floppa: 'BIG FLOPPA, SMALL KG', crazydavecat: 'POT: 1KG, CAT: 3KG', willemdafoe: 'LOOKING UP: 70KG', battlecat: '75 CENTS' };
const HS_KG0 = ['WARM UP SET', 'LIGHT WEIGHT', '0.5KG', 'EMPTY BAR', 'KIDS SECTION'];
let hsTa = [], hsFx = [], hsSeq = 0;
function _hssReset() { hsTa = []; hsFx = []; hsSeq = 0; if (typeof fighters !== 'undefined') for (const f of fighters) if (f._hs) _hssMusOff(f._hs); }
const _hssT = s => Math.max(1, Math.round(s * _egTps())), _hssU = () => 60 / _egTps(), _hssNh = () => 3600 / HS.BPM;   // nhịp nhạc chạy theo giây thật như Sung Jin-Chad
const _hssOk = im => !!(im && im.complete && im.naturalWidth);
const _hssKo = () => typeof koWinner !== 'undefined' && !!koWinner;
const _hssH = f => f.size * 2 * HS.VIS * _visK();   // chiều cao thân đang vẽ
function _hssMusOff(B) { const a = B.mus; B.mus = null; if (a) try { a.pause(); } catch (e) {} }
function _hssFoe(f) { let e = null, bd = 1e9; for (const o of [...fighters.filter(o => o.team !== f.team && !o.dead && o.hp > 0 && !_sdGone(o)), ..._summonFoes(f.team)]) { const d = Math.hypot(o.x - f.x, o.y - f.y); if (d < bd) { bd = d; e = o; } } return e; }
function _hssTxt(o, s, col, big, T) { for (let i = hsFx.length - 1; i >= 0; i--) if (hsFx[i].k === 'txt' && hsFx[i].o === o && hsFx[i].big && big) hsFx.splice(i, 1); hsFx.push({ k: 'txt', o, s, col, big, t: 0, T: T || _hssT(1) }); }
function _hssRep(f, B) { B.reps++; B.pop = 7; hsFx.push({ k: 'huss', o: f, n: B.reps, t: 0, T: _hssT(0.55) }); }
function _hssSet(B, act) { B.act = act; B.t = 0; }
function _hssDmg(f, e, d) { e.takeDamage(d, f); }
// địch có tóm được không (Boxing Cat miễn khống chế, con khổng lồ… → ăn dame thẳng)
function _hssNo(e) { return !fighters.includes(e) || HR_IMMUNE.has(e.type) || _hardCC(e) || (typeof bossCtx !== 'undefined' && bossCtx) || (e.type === 'gigachad' && _gcBig(e)) || e._gt || e._tg || e._mk || _sdGone(e) || (e.size || 20) > 95; }
function _hssTha(f, B) { const e = B.e; B.e = null; if (e && e._hssHeld === f) e._hssHeld = null; }

function _hssTick(f) {
  const B = f._hs || (f._hs = { ph: 1, reps: 0, act: 'huss', t: 0, pop: 0, fr: 0, base: f.size, cdG: 0, sc: 1, up: 0, sq: 0 });
  if (f.dead) { _hssTha(f, B); _hssMusOff(B); return; }
  if ((f._introLock || 0) > 0 || f._entryTimer > 0) return;
  { const g = HS.SC[B.ph]; if (Math.abs(B.sc - g) > 0.002) { const c = B.sc; B.sc += (g - B.sc) * 0.12 * _hssU(); if (Math.abs(B.sc - g) <= 0.002) B.sc = g; f.size *= B.sc / c; } }
  if (B.pop > 0) B.pop--; if (B.sq > 0) B.sq--;
  if (_hssKo()) { _hssTha(f, B); if (B.act !== 'win') _hssSet(B, 'win'); if (B.mus) B.mus.loop = false; B.fr++; return; }
  if ((f.stun || 0) > 0 || f._isHardCC() || _hardCC(f)) { if (B.act === 'bench') { _hssTha(f, B); B.cdG = _hssT(2); }
    if (B.act !== 'fetch' && B.act !== 'cc') _hssSet(B, B.act === 'up' ? 'cc' : B.ph === 2 && hsTa.some(q => q.own === f) ? 'fetch' : 'cc'); B.bi = null; return; }
  if (B.act === 'cc') { _hssSet(B, 'huss'); if (B.ph === 3) B.act = 'lift'; }
  B.t++; B.fr++;
  // 💪 đủ số cái nâng → lên phase
  if (B.act !== 'up' && ((B.ph === 1 && B.reps >= HS.R2) || (B.ph === 2 && B.reps >= HS.R3)) && (B.act === 'huss' && B.t <= 1)) { B.ph++; f.maxHp += HS.HP; f.hp += HS.HP; floatTexts.push(_ftFollow({ x: f.x, y: f.y - f.size, text: '+' + HS.HP, color: '#69f0ae', life: 48, isDmg: true }, f)); _hssSet(B, 'up'); f.vx *= 0.2; f.vy *= 0.2; hsFx.push({ k: 'bui', x: f.x, y: f.y + f.size, s: f.size * 1.6, t: 0, T: _hssT(0.45), sd: ++hsSeq });
    if (B.ph === 2) { playSample('hss_clank', 0.9); _hssTxt(f, 'NEWBIE GAINS', '#ffe27a', true, _hssT(1.1)); addShake(4, 6); }
    else { hsTa = hsTa.filter(q => q.own !== f); playSample('hss_yeah', 1.0); playSample('hss_slam', 0.7); _hssTxt(f, 'LEG DAYS: 0', '#ff8f6b', true, _hssT(1.3)); addShake(9, 10); B.cdG = _hssT(1.6); } }
  if (B.act === 'up') { f.vx *= 0.6; f.vy *= 0.6; if (B.t >= _hssT(HS.UP_S)) { _hssSet(B, B.ph === 3 ? 'lift' : 'huss'); } return; }
  const e = _hssFoe(f); if (e && B.act !== 'spin') B.fl = e.x < f.x;
  if (B.ph === 3) { _hssLift(f, B, e); return; }
  if (B.act === 'huss') { if (B.t === 1) playSample('hss_huss', 0.95); if (B.t === 4 || B.t === 13 || B.t === 22) _hssRep(f, B); if (B.t >= 32 && e) _hssSet(B, B.ph === 1 ? 'spin' : 'nem'); return; }
  if (B.ph === 1) {
    if (B.act === 'spin') { const T = _hssT(HS.SPIN_S); if (B.t === 1) { B.a = e ? Math.atan2(e.y - f.y, e.x - f.x) : 0; B.dir = Math.cos(B.a) >= 0 ? 1 : -1; B.fl = B.dir < 0; B.sp = e ? Math.min(HS.SPIN_D, Math.hypot(e.x - f.x, e.y - f.y)) / T : 0; B.hit = false; playSample('se_whoosh_fast', 0.45, 0.4); }
      const m = f.size; f.x = Math.max(m, Math.min(W - m, f.x + Math.cos(B.a) * B.sp)); f.y = Math.max(m, Math.min(H - m, f.y + Math.sin(B.a) * B.sp)); f.vx = f.vy = 0;
      if (!B.hit) for (const o of [...fighters.filter(o => o.team !== f.team && !o.dead && !_sdGone(o)), ..._summonFoes(f.team)]) if (Math.hypot(o.x - f.x, o.y - f.y) < f.size * 1.35 + (o.size || 20)) { B.hit = true; _hssDmg(f, o, HS.DMG1); playSample('hss_clank', 0.9); addShake(4, 5); hsFx.push({ k: 'cham', x: (f.x + o.x) / 2, y: (f.y + o.y) / 2, s: f.size, t: 0, T: 9, sd: ++hsSeq }); B.t = Math.max(B.t, T - 3); break; }
      if (B.t >= T) { _hssSet(B, 'flop'); B.sq = 8; hsFx.push({ k: 'bui', x: f.x, y: f.y + f.size * 0.8, s: f.size * 0.8, t: 0, T: _hssT(0.3), sd: ++hsSeq }); } return; }
    if (B.act === 'flop') { f.vx *= 0.5; f.vy *= 0.5; if (B.t >= _hssT(HS.FLOP_S)) _hssSet(B, 'huss'); } return; }
  // phase 2
  if (B.act === 'nem') { f.vx *= 0.7; f.vy *= 0.7; const R = _hssT(0.17); if (B.t === R) { B.fl = !!e && e.x < f.x; const s = f.size, x = f.x + (B.fl ? -1 : 1) * s * 0.95, y = f.y - s * 0.7, a = e ? Math.atan2(e.y - y, e.x - x) : 0, v = HS.FLY_SPD * _hssU();
        hsTa.push({ own: f, team: f.team, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: s * 0.42, s, rot: 0, ph: 'fly', t: 0, hits: [] }); playSample('se_whoosh_fast', 0.6, 0.45); }
    if (B.t >= R + _hssT(0.14)) _hssSet(B, 'fetch'); return; }
  if (B.act === 'fetch') { const q = hsTa.find(q => q.own === f); if (!q) { f.vx *= 0.8; f.vy *= 0.8; if (B.t > _hssT(HS.LOST_S)) _hssSet(B, 'huss'); return; }
    B.fl = q.x < f.x; if (q.ph === 'san' && Math.hypot(q.x - f.x, q.y - f.y - f.size * 0.5) < f.size * 1.05) { hsTa.splice(hsTa.indexOf(q), 1); playSample('hss_clank', 0.45); B.sq = 6; _hssSet(B, 'huss'); return; }
    if (B.t > _hssT(2.6)) { hsTa.splice(hsTa.indexOf(q), 1); _hssSet(B, 'huss'); return; }   // bị chặn đường lâu quá: lấy quả khác
    B.bmp = B.bmp || new Map(); for (const o of [...fighters.filter(o => o.team !== f.team && !o.dead && !_sdGone(o)), ..._summonFoes(f.team)]) if (q.ph === 'san' && Math.hypot(o.x - f.x, o.y - f.y) < f.size + (o.size || 20) + 5 && tick - (B.bmp.get(o) ?? -999) > _hssT(0.9)) { B.bmp.set(o, tick); _hssDmg(f, o, HS.BUMP); playSample('hit_light', 0.4); } return; }
  _hssSet(B, 'huss'); }

// 🏋️ phase 3: mọi thứ theo phách nhạc. x = số phách (lẻ) từ lúc nhạc vào
function _hssLift(f, B, e) { if (B.cdG > 0) B.cdG--;
  if (B.m0 == null) { B.m0 = tick; const a = B.mus = playSample('hss_phonk', 0.6) || null; if (a) a.loop = true; }   // nhạc vào ở nhịp nâng đầu tiên (kể cả khi vừa bị choáng giữa lúc biến hình)
  const x = (tick - B.m0) / _hssNh(), b = Math.floor(x), moi = B.bi !== b; if (B.bi == null) B.b0 = b; B.bi = b;
  if (B.act === 'bench') { _hssBench(f, B, x, moi); return; }
  B.act = 'lift'; if (!moi) return; const p = b % 4;
  if (p !== 3 && B.cdG <= 0 && e && Math.hypot(e.x - f.x, e.y - f.y) < f.size * HS.GRAB_R + (e.size || 20) + 26 && !_hssNo(e) && !_ccChan(e)) { _hssSet(B, 'bench'); B.x0 = b; B.e = e; B.ex = e.x; B.ey = e.y; e._hssHeld = f; e.vx = e.vy = 0; B.c = 0; B.cdG = _hssT(HS.GRAB_CD_S); B.dir = f.x < W / 2 ? 1 : -1; playSample('hss_light', 1.0);
    _hssTxt(f, HS_KG[e.type] || HS_KG0[(e.type.length + e.type.charCodeAt(0)) % HS_KG0.length], '#ffe27a', true, _hssT(1.45)); return; }
  if (p === 3) { B.sq = 9; _hssSlam(f, B); return; }
  playSample('hss_h1', 0.5); _hssRep(f, B); }
function _hssSlam(f, B) { const R = f.size * HS.SLAM_R, y = f.y + f.size * 0.75; let n = 0;
  for (const o of fighters) if (o.team !== f.team && !o.dead && !_sdGone(o) && Math.hypot(o.x - f.x, o.y - f.y) < R + (o.size || 20)) { _hssDmg(f, o, HS.DMG3); n++; } _hitSummonsArea(f.team, f.x, f.y, R, HS.DMG3, f);
  playSample('hss_slam', n ? 1.0 : 0.7); addShake(n ? 11 : 7, 9); hsSeq++; const m = 30, px = Math.max(m, Math.min(W - m, f.x)), py = Math.max(m, Math.min(H - m, y)); _fdAdd('pit', px, py, f.size * 0.9, hsSeq * 977 + 13);
  hsFx.push({ k: 'bui', x: f.x, y, s: f.size * 1.5, t: 0, T: _hssT(0.4), sd: hsSeq }); if (n) hsFx.push({ k: 'cham', x: f.x, y, s: f.size * 1.3, t: 0, T: 10, sd: hsSeq }); }
// ⭐ địch làm tạ: nằm vắt ngang đòn, cuốn 3 cái trong ~2 phách rưỡi, giơ quá đầu rồi ném vào tường (cả màn ≤1.45s)
function _hssBench(f, B, x, moi) { const e = B.e, q = x - B.x0; f.vx = f.vy = 0;
  if (!e || e.dead || e.hp <= 0 || e._hssHeld !== f) { _hssTha(f, B); B.act = 'lift'; return; }
  const c = Math.floor((q - 0.35) / 0.72); if (q > 0.35 && c >= B.c && B.c < 3) { B.c++; playSample('hss_h1', 0.8); _hssRep(f, B); _hssDmg(f, e, HS.CURL); if (e.dead || e.hp <= 0) return; }
  if (q >= 3.05) { const d = B.dir; _hssTha(f, B); B.act = 'lift'; B.nemT = 10; e.x = Math.max(e.size, Math.min(W - e.size, f.x + d * f.size * 0.4)); e.y = Math.max(e.size, Math.min(H - e.size, f.y - f.size * 0.6)); playSample('se_whoosh_fast', 0.8, 0.45); addShake(6, 6);
    if (_ccChan(e)) { _hssDmg(f, e, HS.WALL); return; } e._hssFly = { own: f, d, t: 0, vy: ((e.y < H * 0.5 ? 1 : -1) * 0.12) }; } }
function _hssBarY(f, B) { const h = _hssH(f), q = (tick - B.m0) / _hssNh() - B.x0, L = (a, b, k) => a + (b - a) * k, ez = k => k * k * (3 - 2 * k), y0 = HS_BAR[0], y1 = HS_BAR[1], y2 = HS_BAR[2];
  if (q < 0.35) return h * y0; if (q < 2.51) { const k = ((q - 0.35) / 0.72) % 1; return h * (k < 0.55 ? y1 : y0); } return h * L(y1, y2, ez(Math.min(1, (q - 2.51) / 0.25))); }

function _hssWorldTick() {
  for (let i = hsFx.length - 1; i >= 0; i--) if (++hsFx[i].t >= hsFx[i].T || (hsFx[i].o && hsFx[i].o.dead)) hsFx.splice(i, 1);
  for (let i = hsTa.length - 1; i >= 0; i--) { const q = hsTa[i]; q.t++; if (!q.own || q.own.dead) { hsTa.splice(i, 1); continue; }
    if (q.ph === 'san') continue;
    q.x += q.vx; q.y += q.vy; q.rot += 0.42 * _hssU() * (q.vx < 0 ? -1 : 1); let roi = q.ph === 'nay' ? q.t > _hssT(0.24) : q.t > _hssT(1.1);
    if (q.ph === 'nay') { q.vx *= 0.93; q.vy *= 0.93; }
    if (q.x < q.r || q.x > W - q.r || q.y < q.r || q.y > H - q.r) { q.x = Math.max(q.r, Math.min(W - q.r, q.x)); q.y = Math.max(q.r, Math.min(H - q.r, q.y)); if (q.ph === 'fly') { q.vx *= -0.3; q.vy *= -0.3; q.ph = 'nay'; q.t = 0; playSample('hss_clank', 0.5); addShake(3, 4); } else roi = true; }
    if (q.ph === 'fly') for (const o of [...fighters.filter(o => o.team !== q.team && !o.dead && !_sdGone(o)), ..._summonFoes(q.team)]) if (Math.hypot(o.x - q.x, o.y - q.y) < q.r + (o.size || 20) * 0.9) { _hssDmg(q.own, o, HS.DMG2); if (fighters.includes(o) && !_hssNo(o)) { const a = Math.atan2(q.vy, q.vx), v = Math.max(6, Math.hypot(o.vx, o.vy)); o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v; o._lastAngle = a; o._hrM = 2.6; o._hrT = tick; }
        playSample('hss_clank', 1.0); addShake(7, 7); hsFx.push({ k: 'cham', x: q.x, y: q.y, s: q.s * 1.1, t: 0, T: 10, sd: ++hsSeq }); q.vx *= -0.32; q.vy *= -0.32; q.ph = 'nay'; q.t = 0; break; }
    if (roi) { q.ph = 'san'; q.vx = q.vy = 0; q.rot = ((hsSeq * 7) % 5 - 2) * 0.12; hsFx.push({ k: 'bui', x: q.x, y: q.y + q.r * 0.6, s: q.s * 0.7, t: 0, T: _hssT(0.28), sd: ++hsSeq }); playSample('hss_clank', 0.6); addShake(3, 4); } }
  for (const v of fighters) { const h = v._hssHeld; if (h) { const B = h._hs; if (v.dead || h.dead || !B || B.act !== 'bench' || B.e !== v) v._hssHeld = null;
      else { const k = Math.min(1, B.t / 6), ty = h.y + _hssBarY(h, B) - v.size * 0.55; v.x = B.ex + (h.x - B.ex) * k; v.y = B.ey + (ty - B.ey) * k; v.vx = v.vy = 0; v.stun = Math.max(v.stun || 0, 2); } }
    const F = v._hssFly; if (!F) continue; if (v.dead || v.hp <= 0) { v._hssFly = null; continue; }
    F.t++; v.vx = v.vy = 0; v.stun = Math.max(v.stun || 0, 3); const m = v.size * 0.95, sp = HS.THROW_SPD * _hssU(); v.x += F.d * sp; v.y = Math.max(m, Math.min(H - m, v.y + F.vy * sp));
    if (v.x < m || v.x > W - m || F.t > _hssT(0.6)) { v.x = Math.max(m, Math.min(W - m, v.x)); v._hssFly = null; _gcEdgeBreak(F.d < 0 ? 'l' : 'r', Math.max(0, Math.min(GC_EDGE_N - 1, Math.floor(v.y / H * GC_EDGE_N))), F.own); addShake(13, 11); playSample('se_wall_break', 0.7, 0.6);
      _hssDmg(F.own, v, HS.WALL); if (!v.dead && !_ccChan(v)) v.stun = Math.max(v.stun || 0, _hssT(0.3)); hsFx.push({ k: 'cham', x: v.x + F.d * m * 0.7, y: v.y, s: v.size * 1.5, t: 0, T: 11, sd: ++hsSeq }); } } }

// ───────── ĐI LẠI: 1 = tự lo vị trí / đứng tại chỗ
function _hssMove(f) { const B = f._hs; return !!B && !(f._entryTimer > 0) && (B.act === 'spin' || B.act === 'flop' || B.act === 'up' || B.act === 'nem' || B.act === 'bench' || (B.ph === 3 && B.sq > 0)); }
function _hssSteer(f) { const B = f._hs; if (!B || (f.stun || 0) > 0 || _hitMul(f) > 1.2 || f._entryTimer > 0) return; let gx, gy, k = 0.75; const q = B.act === 'fetch' && hsTa.find(q => q.own === f);
  if (q) { gx = q.x; gy = q.y - f.size * 0.5; k = q.ph === 'san' ? HS.RUN_K : 0.5; } else { const e = _hssFoe(f); if (!e) return; gx = e.x; gy = e.y; if (B.ph === 3) k = B.cdG <= 0 ? 1.6 : 1.0; else if (B.ph === 2 && Math.hypot(gx - f.x, gy - f.y) < f.size * 4) return; }
  const a = Math.atan2(gy - f.y, gx - f.x), v = (f.topSpeed || 5) * k; f.vx += (Math.cos(a) * v - f.vx) * 0.16; f.vy += (Math.sin(a) * v - f.vy) * 0.16; f._lastAngle = a; }

// ───────── KHUNG + DÁNG
function _hssFrame(f) { const B = f._hs; if (B && _hardCC(f) && _hssOk(B.imc)) return B.imc; let im;
  if (!B || B.ph === 1) { const n = 35, k = !B ? 0 : B.act === 'huss' || B.act === 'win' ? Math.floor(B.fr / 4 * _hssU()) % n : 6; im = HS_IMG.A[k]; }
  else if (B.ph === 2) im = HS_IMG.B[B.act === 'up' ? 1 : B.act === 'nem' ? (B.t < _hssT(0.17) ? 0 : 3) : B.act === 'fetch' ? 3 : B.act === 'win' ? [0, 1, 2, 1][Math.floor(B.fr / 9) % 4] : B.pop > 0 ? (B.reps % 2 ? 0 : 2) : 1];
  else { let k = 0; if (B.act === 'cc') k = 0; else if (B.act === 'up') k = B.t < _hssT(HS.UP_S * 0.45) ? 0 : 2; else if (B.act === 'win') k = Math.floor(B.fr / 10) % 2 ? 1 : 0;
    else if (B.act === 'bench') { const y = _hssBarY(f, B) / _hssH(f); k = y > 0.05 ? 0 : y > -0.35 ? 1 : 2; } else if (B.nemT > 0) k = 2; else if (B.m0 != null) { const x = (tick - B.m0) / _hssNh(), p = ((x % 4) + 4) % 4, u = p % 1; k = p >= 3 ? (u < 0.42 ? 3 : 0) : p > 2.45 ? 2 : u < 0.5 ? 1 : 0; }
    im = HS_IMG.E[k]; }
  if (!_hssOk(im)) im = HS_IMG.A[0]; if (B) B.imc = im; return _hssOk(im) ? im : null; }
function _hssPose(f) { const B = f._hs; if (!B) return null; if (_hardCC(f)) return B.last || null; return (B.last = _hssPose0(f, B)); }
function _hssPose0(f, B) { const s = f.size, c = B.fl ? -1 : 1; if (B.nemT > 0) B.nemT--;
  if (B.act === 'spin') { const k = Math.min(1, B.t / _hssT(HS.SPIN_S)); return [1.06, 0.96, 0, -s * 0.5 * Math.sin(k * Math.PI), B.dir * (k * Math.PI * 2)]; }   // tạ kéo cả người xoay 1 vòng
  if (B.act === 'flop') { const k = B.t / _hssT(HS.FLOP_S), r = k < 0.62 ? 1 : 1 - (k - 0.62) / 0.38; return [1 + 0.08 * r, 1 - 0.08 * r, 0, s * 0.42 * r, B.dir * 1.45 * r]; }   // nằm sấp vì tạ đè
  if (B.act === 'up') { const k = B.t / _hssT(HS.UP_S), w = Math.sin(k * 22) * Math.exp(-k * 3.2) * 0.16; return [1 + w, 1 - w * 0.8, 0, 0, 0]; }   // phồng lên như bơm hơi
  if (B.act === 'nem') { const R = _hssT(0.17), k = B.t < R ? -B.t / R : 1; return [1, 1, c * s * 0.14 * k, 0, c * 0.2 * k]; }
  if (B.act === 'fetch') return [1, 1, 0, -Math.abs(Math.sin(B.fr * 0.55)) * s * 0.12, c * 0.16 + Math.sin(B.fr * 0.55) * 0.07];   // chân ngắn chạy lon ton
  if (B.ph === 3 && B.act !== 'win') { const q = B.sq / 9; return [1 + 0.1 * q, 1 - 0.12 * q, 0, s * 0.12 * q, 0]; }
  const p = B.pop / 7; return [1 + 0.05 * p, 1 - 0.05 * p, 0, s * 0.04 * p, 0]; }
// 🏋️ địch đang bị làm tạ: nằm vắt ngang · bị ném: lộn vòng
function _hssHeldRot(o) { if (o._hssHeld) { const B = o._hssHeld._hs; return B ? (B.dir || 1) * Math.PI / 2 : 0; } return o._hssFly ? o._hssFly.d * (Math.PI / 2 + o._hssFly.t * 0.34) : 0; }

// ───────── VẼ
function _hssVeTa(q, y, a) { const im = HS_IMG.TA; if (!_hssOk(im)) return; const w = q.s * 1.35 * HS.VIS * _visK(), h = w * im.naturalHeight / im.naturalWidth; ctx.save(); ctx.translate(q.x, y); ctx.rotate(a); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
function _hssDrawUnder() { for (const q of hsTa) { ctx.save(); ctx.fillStyle = 'rgba(20,12,30,0.28)'; ctx.beginPath(); ctx.ellipse(q.x, q.y + q.r * (q.ph === 'san' ? 0.75 : 1.7), q.r * 1.15, q.r * 0.3, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); if (q.ph === 'san') _hssVeTa(q, q.y, q.rot); }
  for (const q of hsFx) if (q.k === 'bui') { const u = q.t / q.T; ctx.save(); ctx.globalAlpha = 0.5 * (1 - u); ctx.fillStyle = '#d9cfe6';   // bụi dạt 2 bên sát sàn
    for (let i = 0; i < 8; i++) { const d = i % 2 ? 1 : -1, h = _skH(q.sd * 13 + i), r = q.s * (0.1 + 0.1 * h) * (0.6 + u); ctx.beginPath(); ctx.ellipse(q.x + d * q.s * (0.25 + (0.5 + 0.6 * h) * (1 - Math.pow(1 - u, 2))), q.y - q.s * 0.12 * h * u, r, r * 0.7, 0, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); } }
function _hssChu(s, x, y, n, col, a) { ctx.globalAlpha = a; ctx.font = PXF(n); ctx.lineWidth = Math.max(3, n * 0.2); ctx.strokeStyle = '#1d1420'; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); }
function _hssDrawOver() { for (const q of hsTa) if (q.ph !== 'san') _hssVeTa(q, q.y, q.rot);
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const q of hsFx) { const u = q.t / q.T;
    if (q.k === 'cham') { ctx.save(); ctx.translate(q.x, q.y); ctx.globalAlpha = 1 - u * u; ctx.fillStyle = '#fff6d8'; const R = q.s * (0.5 + 0.45 * u); ctx.beginPath(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + q.sd, r = i % 2 ? R * 0.4 * (1 - u) : R * (0.8 + 0.3 * _skH(q.sd + i)); i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.restore(); }
    if (q.k === 'huss') { const f = q.o, s = f.size, d = [-1, 0, 1][q.n % 3], x = f.x + d * s * 1.15, y = f.y - _hssH(f) * 0.5 - s * (d ? 0.75 : 1.2) - u * s * 0.45; _hssChu('HUSS', Math.max(34, Math.min(W - 34, x)), y, Math.min(24, s * 0.42) * (u < 0.12 ? 1.35 - u * 2.9 : 1), '#ffffff', u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4); } }
  for (const q of hsFx) if (q.k === 'txt') { const u = q.t / q.T, f = q.o, n = 21, L = q.s.length * n * 0.66 / 2 + 8, x = Math.max(L, Math.min(W - L, f.x)); let y = _footY(f) + 32; if (y > H - 14) y = Math.max(16, f.y - _hssH(f) * 1.45 - 30); _hssChu(q.s, x, y, n * (u < 0.08 ? 1.4 - u * 5 : 1), q.col, u < 0.85 ? 1 : (1 - u) / 0.15); }
  if (!(typeof _hssKo === 'function' && _hssKo())) for (const f of fighters) if (f.type === 'husscat' && !f.dead && f._hs) { const B = f._hs; _hssChu('REPS ' + B.reps, f.x, _footY(f) + 8, 15 * (1 + 0.18 * B.pop / 7), B.ph === 3 ? '#ff8f6b' : B.ph === 2 ? '#ffe27a' : '#e9e2f5', 1); }
  ctx.restore(); }
