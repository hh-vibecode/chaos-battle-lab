// 🏋️ ===== HUSS HUSS HUSS CAT (anh 31/12/2026) — khối HS* / _hs* =====
// 1 con duy nhất lớn dần qua 3 phase, mỗi tiếng HUSS = 1 cái nâng tạ (REPS, đếm dưới chân). Bị choáng thì không tập được.
//   phase 1 còi (31/12: cả 3 phase vẽ lại cho nét, mỗi phase 4 dáng, cắt bằng tools/x/husscat-khung.py). HUSS x3 rồi vung tạ, tạ nặng hơn người nên tạ kéo nó xoay vòng bay vào địch rồi té.
//   phase 2 hơi đô: HUSS x3 rồi ném tạ kiểu BOOMERANG, tạ vòng về tay là tập tiếp.
//   phase 3 lực sĩ: nhạc HUSS HUSS HUSS PHONK (129.8 BPM), nâng 3 phách, phách 4 QUĂNG CẢ ĐÒN TẠ: trúng địch rồi cắm xuống sàn.
//   ⭐ xong lao tới lấy tạ, vớ được địch trên đường thì cầm địch lên làm tạ (đẩy vai 3 cái), ném vào tường, rồi đi lấy tạ tiếp.
const HS = { R2: 15, R3: 27, SC: [0, 1, 1.24, 1.56], VIS: 1.16, UP_S: 0.6, HP: 150,   // (anh 31/12) dame 3 phase 50 / 100 / 120, mỗi lần biến hình +150 máu (cả máu tối đa)
 
  DMG1: 50, SPIN_S: 0.36, FLOP_S: 0.26, SPIN_D: 270,
  DMG2: 100, BOOM_S: 0.95, BOOM_D: 270,
  BPM: 129.8, DMG3: 120, NEM_SPD: 21, LAY_K: 2.3, LAY_S: 3, BUMP: 30, CURL: 20, WALL: 100, THROW_SPD: 25,
  NANG: [0, 0.6, 1, 4] };   // 🏋️ (anh 31/12) độ nặng 3 phase: còi bị đánh văng xa · thường · lực sĩ chỉ nhích nhẹ, đụng ai người đó bật ra
const HS_BAR = [-0.166, -0.61];   // độ cao nắm tay (phần của chiều cao thân, từ tâm thân) ở dáng tay ngang ngực · giơ quá đầu
const HS_IMG = { A: [], B: [], E: [], G: [] };
(function () { const nap = (k, ten, m) => { const im = new Image(); im._hsk = m; im.src = 'assets/img/husscat/HC_' + ten + '.webp'; return im; };
  for (let i = 0; i < 4; i++) { HS_IMG.A.push(nap('A', 'A' + i, 1.03)); HS_IMG.B.push(nap('B', 'B' + i, 800 / 708)); HS_IMG.E.push(nap('E', 'E' + i, 1010 / 657)); HS_IMG.G.push(nap('G', 'G' + i, 1010 / 657)); } HS_IMG.TA = nap('T', 'TA', 1); HS_IMG.DON = nap('T', 'DON', 1); })();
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
function _hssRep(f, B) { B.reps++; B.pop = 7; let ben = B.reps % 2 ? 1 : -1; { const x = f.x + ben * (_hssH(f) * 0.3 + [0, 32, 40, 52][B.ph]); if (x < 30 || x > W - 30) ben = -ben; }
  for (let i = hsFx.length - 1; i >= 0; i--) if (hsFx[i].k === 'huss' && hsFx[i].o === f && hsFx[i].d === ben) hsFx.splice(i, 1);   // 1 bên chỉ 1 chữ, không chồng nhau
  hsFx.push({ k: 'huss', o: f, n: B.reps, ph: B.ph, d: ben, t: 0, T: _hssT(0.62) });
  const h = _hssH(f), c = B.fl ? -1 : 1; if (B.ph < 3) _hssHoi(f.x + c * h * 0.03, f.y - h * 0.24, c > 0 ? 0.12 : Math.PI - 0.12, h * (B.ph === 1 ? 0.55 : 0.8)); else for (const d of [-1, 1]) _hssHoi(f.x + d * h * 0.15, f.y - h * 0.40, d > 0 ? -0.35 : Math.PI + 0.35, h * 0.62); }
function _hssHoi(x, y, a, s) { hsFx.push({ k: 'hoi', x, y, a, s, t: 0, T: _hssT(0.5), sd: ++hsSeq % 40 }); }   // 💨 hơi thở HUSS: phase 1, 2 phì ra miệng · phase 3 xì 2 bên tai như nồi áp suất
function _hssSet(B, act) { B.act = act; B.t = 0; }
function _hssDmg(f, e, d) { e.takeDamage(d, f); }
// địch có tóm được không (Boxing Cat miễn khống chế, con khổng lồ… → ăn dame thẳng)
function _hssNo(e) { return !fighters.includes(e) || HR_IMMUNE.has(e.type) || _hardCC(e) || (typeof bossCtx !== 'undefined' && bossCtx) || (e.type === 'gigachad' && _gcBig(e)) || e._gt || e._tg || e._mk || _sdGone(e) || (e.size || 20) > 95; }
const _hssRoi = f => hsTa.find(q => q.own === f);   // quả tạ đang rời tay
function _hssTha(f, B) { const e = B.e; B.e = null; if (e && e._hssHeld === f) e._hssHeld = null; }

function _hssTick(f) {
  const B = f._hs || (f._hs = { ph: 1, reps: 0, act: 'huss', t: 0, pop: 0, fr: 0, base: f.size, sc: 1, up: 0, sq: 0 });
  if (f.dead) { _hssTha(f, B); _hssMusOff(B); return; }
  if ((f._introLock || 0) > 0 || f._entryTimer > 0) return;
  { const g = HS.SC[B.ph]; if (Math.abs(B.sc - g) > 0.002) { const c = B.sc; B.sc += (g - B.sc) * 0.12 * _hssU(); if (Math.abs(B.sc - g) <= 0.002) B.sc = g; f.size *= B.sc / c; } }
  if (B.pop > 0) B.pop--; if (B.sq > 0) B.sq--;
  if (_hssKo()) { _hssTha(f, B); if (B.act !== 'win') _hssSet(B, 'win'); if (B.mus) B.mus.loop = false; B.fr++; return; }
  if ((f.stun || 0) > 0 || f._isHardCC() || _hardCC(f)) { if (B.act === 'bench') _hssTha(f, B); if (B.act !== 'cc') _hssSet(B, 'cc'); B.bi = null; return; }
  if (B.act === 'cc') { _hssSet(B, B.ph === 3 ? (_hssRoi(f) ? 'lay' : 'lift') : 'huss'); B.ln = 0; }
  B.t++; B.fr++;
  // 💪 đủ số cái nâng → lên phase
  if (B.act !== 'up' && ((B.ph === 1 && B.reps >= HS.R2) || (B.ph === 2 && B.reps >= HS.R3)) && (B.act === 'huss' && B.t <= 1)) { B.ph++; f.maxHp += HS.HP; f.hp += HS.HP; _hssSet(B, 'up'); f.vx *= 0.2; f.vy *= 0.2; hsFx.push({ k: 'bui', x: f.x, y: f.y + f.size, s: f.size * 1.6, t: 0, T: _hssT(0.55), sd: ++hsSeq }, { k: 'dap', x: f.x, y: f.y + f.size * 0.9, s: f.size * (B.ph === 3 ? 5 : 3.4), t: 0, T: _hssT(0.5), sd: hsSeq }); { const h = _hssH(f); for (const d of [-1, 1]) _hssHoi(f.x + d * h * 0.17, f.y - h * 0.36, d > 0 ? -0.3 : Math.PI + 0.3, h * (B.ph === 3 ? 1.0 : 0.8)); }
    if (B.ph === 2) { playSample('hss_clank', 0.9); _hssTxt(f, 'NEWBIE GAINS', 2, true, _hssT(1.2)); addShake(4, 6); }
    else { hsTa = hsTa.filter(q => q.own !== f); playSample('hss_yeah', 1.0); playSample('hss_slam', 0.7); _hssTxt(f, 'LEG DAYS: 0', 3, true, _hssT(1.4)); addShake(9, 10); B.ln = 0; } }
  if (B.act === 'up') { f.vx *= 0.6; f.vy *= 0.6; if (B.t >= _hssT(HS.UP_S)) { _hssSet(B, B.ph === 3 ? 'lift' : 'huss'); } return; }
  const e = _hssFoe(f); if (e && B.act !== 'spin') B.fl = e.x < f.x;
  if (B.ph === 3) { _hssLift(f, B, e); return; }
  if (B.act === 'huss') { if (B.t === 1) B.ph === 1 ? playSample('hss_huss1', 0.8) : playSample('hss_huss', 0.95, null, 0.96);   // 🗣️ (anh 31/12) mỗi form 1 giọng: còi mỏng hụt hơi · đô vừa giọng gốc · lực sĩ trầm dày (hss_h3), quăng tạ gồng dài (hss_h3to)
    if (B.t === 4 || B.t === 13 || B.t === 22) _hssRep(f, B); if (B.t >= 32 && e) _hssSet(B, B.ph === 1 ? 'spin' : 'nem'); return; }
  if (B.ph === 1) {
    if (B.act === 'spin') { const T = _hssT(HS.SPIN_S); if (B.t === 1) { B.a = e ? Math.atan2(e.y - f.y, e.x - f.x) : 0; B.dir = Math.cos(B.a) >= 0 ? 1 : -1; B.fl = B.dir < 0; B.sp = e ? Math.min(HS.SPIN_D, Math.hypot(e.x - f.x, e.y - f.y)) / T : 0; B.hit = false; playSample('se_whoosh_fast', 0.45, 0.4); }
      const m = f.size; f.x = Math.max(m, Math.min(W - m, f.x + Math.cos(B.a) * B.sp)); f.y = Math.max(m, Math.min(H - m, f.y + Math.sin(B.a) * B.sp)); f.vx = f.vy = 0;
      if (!B.hit) for (const o of [...fighters.filter(o => o.team !== f.team && !o.dead && !_sdGone(o)), ..._summonFoes(f.team)]) if (Math.hypot(o.x - f.x, o.y - f.y) < f.size * 1.35 + (o.size || 20)) { B.hit = true; _hssDmg(f, o, HS.DMG1); playSample('hss_clank', 0.9); addShake(4, 5); hsFx.push({ k: 'cham', x: (f.x + o.x) / 2, y: (f.y + o.y) / 2, s: f.size, t: 0, T: _hssT(0.3), sd: ++hsSeq }); B.t = Math.max(B.t, T - 3); break; }
      if (B.t >= T) { _hssSet(B, 'flop'); B.sq = 8; hsFx.push({ k: 'bui', x: f.x, y: f.y + f.size * 0.8, s: f.size * 0.8, t: 0, T: _hssT(0.3), sd: ++hsSeq }); } return; }
    if (B.act === 'flop') { f.vx *= 0.5; f.vy *= 0.5; if (B.t >= _hssT(HS.FLOP_S)) _hssSet(B, 'huss'); } return; }
  // phase 2
  if (B.act === 'nem') { f.vx *= 0.7; f.vy *= 0.7; const R = _hssT(0.17); if (B.t === R) { B.fl = !!e && e.x < f.x; const s = f.size, d = B.fl ? -1 : 1, x = f.x + d * s * 0.95, y = f.y - s * 0.7; let gx = e ? e.x : x + d * 200, gy = e ? e.y : y; const D = Math.hypot(gx - x, gy - y) || 1, k = Math.min(1, HS.BOOM_D / D);
        hsTa.push({ own: f, team: f.team, x, y, x0: x, y0: y, gx: x + (gx - x) * k, gy: y + (gy - y) * k, e, ben: gy < H / 2 ? d : -d, r: s * 0.46, s, rot: 0, ph: 'boom', t: 0, T: _hssT(HS.BOOM_S), hits: new Set() }); playSample('se_whoosh_fast', 0.6, 0.45); }
    if (B.t >= R + _hssT(0.14)) _hssSet(B, 'cho'); return; }
  if (B.act === 'cho') { const q = _hssRoi(f); if (!q) { _hssSet(B, 'huss'); return; } B.fl = q.x < f.x; return; }   // đứng chờ tạ bay về tay
  _hssSet(B, 'huss'); }

// 🏋️ phase 3: mọi thứ theo phách nhạc. x = số phách (lẻ) từ lúc nhạc vào
function _hssLift(f, B, e) {
  if (B.m0 == null) { B.m0 = tick; const a = B.mus = playSample('hss_phonk', 0.6) || null; if (a) a.loop = true; }   // nhạc vào ở nhịp nâng đầu tiên (kể cả khi vừa bị choáng giữa lúc biến hình)
  const x = (tick - B.m0) / _hssNh(), b = Math.floor(x), moi = B.bi !== b; B.bi = b; if (B.nemT > 0) B.nemT--;
  if (B.act === 'bench') { _hssBench(f, B, x); return; }
  if (B.act === 'quang') { f.vx *= 0.6; f.vy *= 0.6; const R = _hssT(0.15); if (B.t === R) _hssQuang(f, B, e); if (B.t >= R + _hssT(0.16)) { _hssSet(B, 'lay'); B.da = false; } return; }
  if (B.act === 'lay') { _hssLay(f, B, x); return; }
  B.act = 'lift'; if (!moi) return; if ((B.ln || 0) >= 3) { if (e) { B.ln = 0; _hssSet(B, 'quang'); } return; }
  B.ln = (B.ln || 0) + 1; playSample('hss_h3', 0.85); _hssRep(f, B); }
// 🏋️ quăng cả đòn tạ
function _hssQuang(f, B, e) { const d = B.fl ? -1 : 1, s = f.size, x = f.x + d * s * 0.5, y = f.y - _hssH(f) * 0.42, a = e ? Math.atan2(e.y - y, e.x - x) : d > 0 ? 0 : Math.PI, v = HS.NEM_SPD * _hssU();
  hsTa.push({ don: 1, own: f, team: f.team, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: s * 0.75, s, rot: 0, ph: 'fly', t: 0 }); playSample('se_whoosh_fast', 0.9, 0.45); playSample('hss_h3to', 1.0); addShake(5, 6); }
// tạ sắp cắm xuống chỗ (gx, gy)
function _hssRoiXuong(q, gx, gy) { const m = q.s * 0.7, v = q.vx < 0 ? -1 : 1; q.ph = 'cam'; q.t = 0; q.T = _hssT(0.17); q.x0 = q.x; q.y0 = q.y; q.gx = Math.max(v > 0 ? q.s * 1.35 : m, Math.min(W - (v < 0 ? q.s * 1.35 : m), gx)); q.gy = Math.max(q.s * 2.1, Math.min(H - m * 0.4, gy)); q.r1 = v * 1.02; q.r0 = q.r1 - v * 2.2; }   // đòn tạ dựng nghiêng nằm trọn trong sân, không chọc lên tên trận
function _hssCam(q) { q.ph = 'san'; q.x = q.gx; q.y = q.gy; q.rot = q.r1; hsSeq++; playSample('hss_slam', 1.0); addShake(11, 9); _fdAdd('pit', q.x, q.y, q.s * 0.85, hsSeq * 977 + 13);
  hsFx.push({ k: 'bui', x: q.x, y: q.y, s: q.s * 1.3, t: 0, T: _hssT(0.55), sd: hsSeq }, { k: 'dap', x: q.x, y: q.y, s: q.s * 3.3, t: 0, T: _hssT(0.5), sd: hsSeq }); }
// 🏃 lao đi lấy tạ: đụng địch là cầm lên tập luôn (mỗi lần quăng tạ bắt được 1 lần)
function _hssLay(f, B, x) { const q = _hssRoi(f); if (!q || B.t > _hssT(HS.LAY_S)) { if (q) hsTa.splice(hsTa.indexOf(q), 1); B.act = 'lift'; B.ln = 0; return; }
  B.fl = q.x < f.x; if (q.ph !== 'san') return;
  B.bmp = B.bmp || new Map(); for (const o of [...fighters.filter(o => o.team !== f.team && !o.dead && o.hp > 0 && !_sdGone(o)), ..._summonFoes(f.team)]) { if (Math.hypot(o.x - f.x, o.y - f.y) > f.size * 1.15 + (o.size || 20) + 8) continue;
    if (!B.da && !_hssNo(o) && !_ccChan(o)) { B.da = true; _hssSet(B, 'bench'); B.x0 = x; B.e = o; B.ex = o.x; B.ey = o.y; o._hssHeld = f; o.vx = o.vy = 0; B.c = 0; B.dir = f.x < W / 2 ? 1 : -1; playSample('hss_light', 1.0); _hssTxt(f, (o.dogeBuffed && '700KG OF WOW') || HS_KG[o.type] || HS_KG0[(o.type.length + o.type.charCodeAt(0)) % HS_KG0.length], 0, true, _hssT(1.45)); return; }
    if (tick - (B.bmp.get(o) ?? -999) > _hssT(0.9)) { B.bmp.set(o, tick); _hssDmg(f, o, HS.BUMP); playSample('hit_light', 0.5); } }
  if (Math.hypot(q.x - f.x, q.y - f.y - f.size * 0.6) < f.size * 0.95) { hsTa.splice(hsTa.indexOf(q), 1); playSample('hss_clank', 0.9); addShake(4, 5); hsFx.push({ k: 'bui', x: q.x, y: q.y, s: f.size * 0.8, t: 0, T: _hssT(0.4), sd: ++hsSeq }); B.sq = 9; B.ln = 0; _hssSet(B, 'lift'); } }
// ⭐ địch làm tạ: nằm vắt ngang 2 nắm tay, đẩy vai 3 cái trong ~2 phách rưỡi rồi ném vào tường (cả màn ≤1.45s)
function _hssBench(f, B, x) { const e = B.e, q = x - B.x0; f.vx = f.vy = 0;
  if (!e || e.dead || e.hp <= 0 || e._hssHeld !== f) { _hssTha(f, B); _hssSet(B, 'lay'); return; }
  const c = Math.floor((q - 0.35) / 0.72); if (q > 0.35 && c >= B.c && B.c < 3) { B.c++; playSample('hss_h3', 1.0); _hssRep(f, B); _hssDmg(f, e, HS.CURL); if (e.dead || e.hp <= 0) return; }
  if (q >= 3.05) { const d = B.dir; _hssTha(f, B); _hssSet(B, 'lay'); B.nemT = _hssT(0.2); B.fl = d < 0; e.x = Math.max(e.size, Math.min(W - e.size, f.x + d * f.size * 0.4)); e.y = Math.max(e.size, Math.min(H - e.size, f.y - f.size * 0.6)); playSample('se_whoosh_fast', 0.8, 0.45); addShake(6, 6);
    if (_ccChan(e)) { _hssDmg(f, e, HS.WALL); return; } e._hssFly = { own: f, d, t: 0, vy: ((e.y < H * 0.5 ? 1 : -1) * 0.12) }; } }
function _hssBarY(f, B) { const h = _hssH(f), q = (tick - B.m0) / _hssNh() - B.x0, ez = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }; let v;
  if (q < 0.35) v = 0; else if (q < 2.51) { const k = ((q - 0.35) / 0.72) % 1; v = ez(k / 0.28) * (1 - ez((k - 0.62) / 0.3)); } else v = ez((q - 2.51) / 0.22); return h * (HS_BAR[0] + (HS_BAR[1] - HS_BAR[0]) * v); }

// tạ trúng địch: dame + văng theo hướng bay + tia lửa sắt
function _hssTrung(q, o, dame, a, luc) { _hssDmg(q.own, o, dame); if (fighters.includes(o) && !_hssNo(o)) { const v = Math.max(6, Math.hypot(o.vx, o.vy)); o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v; o._lastAngle = a; o._hrM = luc; o._hrT = tick; } playSample('hss_clank', 1.0); addShake(7, 7); hsFx.push({ k: 'cham', x: (q.x + o.x) / 2, y: (q.y + o.y) / 2, s: q.s * 1.1, t: 0, T: _hssT(0.34), sd: ++hsSeq }); }
function _hssWorldTick() {
  for (let i = hsFx.length - 1; i >= 0; i--) if (++hsFx[i].t >= hsFx[i].T || (hsFx[i].o && hsFx[i].o.dead)) hsFx.splice(i, 1);
  for (let i = hsTa.length - 1; i >= 0; i--) { const q = hsTa[i]; q.t++; if (!q.own || q.own.dead) { hsTa.splice(i, 1); continue; }
    if (q.ph === 'san') continue; (q.vet = q.vet || []).unshift([q.x, q.y, q.rot]); if (q.vet.length > 7) q.vet.pop();
    const foe = [...fighters.filter(o => o.team !== q.team && !o.dead && !_sdGone(o)), ..._summonFoes(q.team)];
    if (q.ph === 'boom') { const f = q.own, u = q.t / q.T; if (q.e && !q.e.dead && u < 0.42) { const D = Math.hypot(q.e.x - q.x0, q.e.y - q.y0) || 1, k = Math.min(1, HS.BOOM_D / D), z = 0.14 * _hssU(); q.gx += (q.x0 + (q.e.x - q.x0) * k - q.gx) * z; q.gy += (q.y0 + (q.e.y - q.y0) * k - q.gy) * z; }   // bám địch lúc bay ra
      const tx = f.x + (f._hs.fl ? -1 : 1) * f.size * 0.95, ty = f.y - f.size * 0.7, w = Math.max(0, (u - 0.5) * 2), bx = q.x0 + (tx - q.x0) * w * w, by = q.y0 + (ty - q.y0) * w * w, dx = q.gx - q.x0, dy = q.gy - q.y0, k = Math.sin(Math.PI * u) * 1.08, c = Math.sin(2 * Math.PI * u) * 0.26 * q.ben;
      q.x = Math.max(q.r, Math.min(W - q.r, bx + dx * k - dy * c)); q.y = Math.max(q.r, Math.min(H - q.r, by + dy * k + dx * c)); q.rot += 0.62 * _hssU() * (dx < 0 ? -1 : 1);
      for (const o of foe) if (!q.hits.has(o) && Math.hypot(o.x - q.x, o.y - q.y) < q.r + (o.size || 20) * 0.95) { q.hits.add(o); _hssTrung(q, o, HS.DMG2, Math.atan2(o.y - q.y0, o.x - q.x0), 2.6); }
      if (u >= 1) { hsTa.splice(i, 1); playSample('hss_clank', 0.5); f._hs.sq = 6; if (f._hs.act === 'cho') _hssSet(f._hs, 'huss'); } continue; }
    if (q.ph === 'cam') { const u = Math.min(1, q.t / q.T); q.x = q.x0 + (q.gx - q.x0) * u; q.y = q.y0 + (q.gy - q.y0) * u * u - Math.sin(Math.PI * u) * q.s * 0.7; q.rot = q.r0 + (q.r1 - q.r0) * u; if (u >= 1) _hssCam(q); continue; }
    q.x += q.vx; q.y += q.vy; q.rot += 0.34 * _hssU() * (q.vx < 0 ? -1 : 1); const v = Math.hypot(q.vx, q.vy) || 1; let tr = null; for (const o of foe) if (Math.hypot(o.x - q.x, o.y - q.y) < q.r + (o.size || 20) * 0.9) { tr = o; break; }
    if (tr) { _hssTrung(q, tr, HS.DMG3, Math.atan2(q.vy, q.vx), 1.9); addShake(9, 8); _hssRoiXuong(q, tr.x + q.vx / v * (tr.size || 20) * 2.6, tr.y + q.vy / v * (tr.size || 20) * 2.6 + (tr.size || 20) * 0.6); }
    else if (q.t > _hssT(0.75) || q.x < q.r || q.x > W - q.r || q.y < q.r || q.y > H - q.r) _hssRoiXuong(q, q.x, q.y + q.s * 0.5); }
  for (const v of fighters) { const h = v._hssHeld; if (h) { const B = h._hs; if (v.dead || h.dead || !B || B.act !== 'bench' || B.e !== v) v._hssHeld = null;
      else { const k = Math.min(1, B.t / 6), ty = h.y + _hssBarY(h, B) - v.size * 0.55; v.x = B.ex + (h.x - B.ex) * k; v.y = B.ey + (ty - B.ey) * k; v.vx = v.vy = 0; v.stun = Math.max(v.stun || 0, 2); } }
    const F = v._hssFly; if (!F) continue; if (v.dead || v.hp <= 0) { v._hssFly = null; continue; }
    F.t++; v.vx = v.vy = 0; v.stun = Math.max(v.stun || 0, 3); const m = v.size * 0.95, sp = HS.THROW_SPD * _hssU(); v.x += F.d * sp; v.y = Math.max(m, Math.min(H - m, v.y + F.vy * sp));
    if (v.x < m || v.x > W - m || F.t > _hssT(0.6)) { v.x = Math.max(m, Math.min(W - m, v.x)); v._hssFly = null; _gcEdgeBreak(F.d < 0 ? 'l' : 'r', Math.max(0, Math.min(GC_EDGE_N - 1, Math.floor(v.y / H * GC_EDGE_N))), F.own); addShake(13, 11); playSample('se_wall_break', 0.7, 0.6);
      _hssDmg(F.own, v, HS.WALL); if (!v.dead && !_ccChan(v)) v.stun = Math.max(v.stun || 0, _hssT(0.3)); hsFx.push({ k: 'cham', x: v.x + F.d * m * 0.7, y: v.y, s: v.size * 1.5, t: 0, T: _hssT(0.36), sd: ++hsSeq }); } } }

function _hssHuc(f, o) { playSample('hit_light', 0.55); addShake(4, 5); f._hs.sq = Math.max(f._hs.sq, 4); hsFx.push({ k: 'bui', x: (f.x + o.x) / 2, y: Math.max(f.y, o.y) + f.size * 0.5, s: f.size * 0.75, t: 0, T: _hssT(0.4), sd: ++hsSeq }); }   // thân lực sĩ hất địch
// ───────── ĐI LẠI: 1 = tự lo vị trí / đứng tại chỗ
function _hssMove(f) { const B = f._hs; return !!B && !(f._entryTimer > 0) && (B.act === 'spin' || B.act === 'flop' || B.act === 'up' || B.act === 'nem' || B.act === 'quang' || B.act === 'bench' || (B.ph === 3 && B.sq > 0)); }
function _hssSteer(f) { const B = f._hs; if (!B || (f.stun || 0) > 0 || _hitMul(f) > 1.2 || f._entryTimer > 0) return; let gx, gy, k = 0.75; const q = B.act === 'lay' && _hssRoi(f);
  if (q) { gx = q.x; gy = q.y - f.size * 0.6; k = q.ph === 'san' ? HS.LAY_K : 0.6; } else { const e = _hssFoe(f); if (!e) return; gx = e.x; gy = e.y; if (B.act === 'cho') k = 0.35; if (Math.hypot(gx - f.x, gy - f.y) < f.size * (B.ph === 3 ? 3 : 4) && B.ph > 1) return; }
  const a = Math.atan2(gy - f.y, gx - f.x), v = (f.topSpeed || 5) * k; f.vx += (Math.cos(a) * v - f.vx) * 0.16; f.vy += (Math.sin(a) * v - f.vy) * 0.16; f._lastAngle = a; }

// ───────── KHUNG + DÁNG
function _hssFrame(f) { const B = f._hs; if (B && _hardCC(f) && _hssOk(B.imc)) return B.imc; let im;
  if (!B || B.ph === 1) im = HS_IMG.A[!B ? 1 : B.act === 'win' ? [0, 1, 2, 1][Math.floor(B.fr / 9) % 4] : B.act === 'cc' || B.act === 'flop' ? 3 : B.act === 'spin' ? 0 : B.pop > 0 ? (B.reps % 2 ? 0 : 2) : 1];
  else if (B.ph === 2) im = HS_IMG.B[B.act === 'up' ? 1 : B.act === 'nem' ? (B.t < _hssT(0.17) ? 0 : 3) : B.act === 'cho' ? 3 : B.act === 'win' ? [0, 1, 2, 1][Math.floor(B.fr / 9) % 4] : B.pop > 0 ? (B.reps % 2 ? 0 : 2) : 1];
  else { let k = 0, kho = !!_hssRoi(f); if (B.act === 'cc') k = kho ? 1 : 0; else if (B.act === 'up') k = B.t < _hssT(HS.UP_S * 0.45) ? 0 : 2; else if (B.act === 'win') k = kho ? 1 + Math.floor(B.fr / 10) % 2 : Math.floor(B.fr / 10) % 2 ? 1 : 0;
    else if (B.act === 'bench') { kho = true; k = _hssBarY(f, B) / _hssH(f) > -0.38 ? 1 : 2; } else if (B.act === 'quang') { kho = B.t >= _hssT(0.15); k = kho ? 3 : 2; } else if (B.act === 'lay') { kho = true; k = B.nemT > 0 || B.t < 4 ? 3 : 0; }
    else if (B.m0 != null && B.ln) { const u = (((tick - B.m0) / _hssNh()) % 1 + 1) % 1; k = u < 0.5 ? 1 : B.ln >= 3 ? 2 : 0; }   // cái thứ 3 giơ quá đầu, sẵn sàng quăng
    im = (kho ? HS_IMG.G : HS_IMG.E)[k]; }
  if (!_hssOk(im)) im = HS_IMG.A[0]; if (B) B.imc = im; return _hssOk(im) ? im : null; }
function _hssPose(f) { const B = f._hs; if (!B) return null; if (_hardCC(f)) return B.last || null; return (B.last = _hssPose0(f, B)); }
function _hssPose0(f, B) { const s = f.size, c = B.fl ? -1 : 1;
  if (B.act === 'spin') { const k = Math.min(1, B.t / _hssT(HS.SPIN_S)); return [1.06, 0.96, 0, -s * 0.5 * Math.sin(k * Math.PI), B.dir * (k * Math.PI * 2)]; }   // tạ kéo cả người xoay 1 vòng
  if (B.act === 'flop') { const k = B.t / _hssT(HS.FLOP_S), r = k < 0.62 ? 1 : 1 - (k - 0.62) / 0.38; return [1 + 0.08 * r, 1 - 0.08 * r, 0, s * 0.42 * r, B.dir * 1.45 * r]; }   // nằm sấp vì tạ đè
  if (B.act === 'up') { const k = B.t / _hssT(HS.UP_S), w = Math.sin(k * 22) * Math.exp(-k * 3.2) * 0.16; return [1 + w, 1 - w * 0.8, 0, 0, 0]; }   // phồng lên như bơm hơi
  if (B.act === 'nem') { const R = _hssT(0.17), k = B.t < R ? -B.t / R : 1; return [1, 1, c * s * 0.14 * k, 0, c * 0.2 * k]; }
  if (B.act === 'quang') { const R = _hssT(0.15), k = B.t < R ? -B.t / R : 1; return [1, 1, c * s * 0.18 * k, k > 0 ? s * 0.06 : -s * 0.05, c * 0.2 * k]; }   // ngả ra lấy đà rồi quăng
  if (B.act === 'lay' && !(B.nemT > 0)) return [1, 1, 0, -Math.abs(Math.sin(B.fr * 0.42)) * s * 0.16, c * 0.12 + Math.sin(B.fr * 0.42) * 0.07];   // chân ngắn mà lao ầm ầm
  if (B.ph === 3 && B.act !== 'win') { const q = B.sq / 9; return [1 + 0.1 * q, 1 - 0.12 * q, 0, s * 0.12 * q, 0]; }
  const p = B.pop / 7, lac = B.ph === 1 ? (B.act === 'win' ? Math.sin(B.fr * 0.35) * 0.06 : (B.reps % 2 ? 1 : -1) * 0.09 * Math.sin(p * Math.PI)) : 0; return [1 + 0.05 * p, 1 - 0.05 * p, 0, s * 0.04 * p, lac]; }   // còi: nâng tạ bên nào lắc cả người theo bên đó
// 🏋️ địch đang bị làm tạ: nằm vắt ngang · bị ném: lộn vòng
function _hssHeldRot(o) { if (o._hssHeld) { const B = o._hssHeld._hs; return B ? (B.dir || 1) * Math.PI / 2 : 0; } return o._hssFly ? o._hssFly.d * (Math.PI / 2 + o._hssFly.t * 0.34) : 0; }

// ───────── VẼ
function _hssVeTa(q, y, a) { const im = q.don ? HS_IMG.DON : HS_IMG.TA; if (!_hssOk(im)) return; const w = q.s * (q.don ? 2.32 : 1.35) * HS.VIS * _visK(), h = w * im.naturalHeight / im.naturalWidth; ctx.save(); ctx.translate(q.x, y); ctx.rotate(a); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
// 🎆 HIỆU ỨNG THẬT bằng shader (anh 31/12 "nâng các vfx cho nó, chữ chiếc trông đơn giản quá"): hơi thở HUSS · sàn nảy khi đập tạ · bụi cuộn · tia lửa sắt
const HS_FS = {
  // 💨 hơi nóng phì ra: gốc ở mép trái, nở dần sang phải rồi rách tan
  HOI: `uniform float k,sd; void main(){ vec2 p=vec2(uv.x,(uv.y-.5)*2.); float e=1.-pow(1.-k,2.6), tam=.16+.80*e, rong=.07+p.x*(.34+.36*e); float n=fbm(vec2(p.x*3.6-k*2.4+sd,p.y*2.6+sd*1.7)), m=fbm(vec2(p.x*9.-k*5.,p.y*7.)+n*2.2+sd);
    float a=smoothstep(1.15,.35,abs(p.y)/rong+(n-.5)*1.5)*smoothstep(tam,tam*.62,p.x+(m-.5)*.26)*smoothstep(k*.75-.30,k*.75+.02,p.x+(n-.5)*.2); a*=smoothstep(k*1.05-.42,k*1.05-.02,n*.55+m*.45)*(1.-smoothstep(.7,1.,k))*smoothstep(1.,.9,uv.x)*smoothstep(1.,.85,abs(p.y));
    vec3 col=mix(vec3(.60,.63,.80),vec3(1.),smoothstep(.30,.68,m*.6+n*.4+p.y*.10)); a*=.92; gl_FragColor=vec4(col*a,a); }`,
  // 🏋️ đập tạ: mặt sàn thật bị hất lên thành 1 gờ sóng chạy ra (bẻ cong ảnh sàn), gờ bắt sáng + chân gờ đổ bóng
  DAP: `uniform sampler2D src; uniform vec2 res,c; uniform float R,k,sd,amp; void main(){ vec2 px=vec2(uv.x,1.-uv.y)*res, v=px-c; v.y*=1.55; float L=length(v)/R, g=atan(v.y,v.x), e=1.-pow(1.-k,2.); float lech=(fbm(vec2(cos(g),sin(g))*2.2+sd)-.5)*.16, x=(L-e*.92-lech)/.13, go=exp(-x*x)*(1.-k)*smoothstep(1.,.8,L), sau=exp(-pow((L-e*.92-lech+.20)/.10,2.))*(1.-k)*.45;
    vec2 q=(px+vec2(0.,1.)*amp*(go-sau))/res; vec3 col=texture2D(src,vec2(q.x,1.-q.y)).rgb; col=col*(1.-.45*exp(-pow(x+1.25,2.)*1.6)*(1.-k))+vec3(.95,.90,1.)*exp(-pow(x-.35,2.)*5.)*(1.-k)*.17; float a=smoothstep(1.,.93,L); gl_FragColor=vec4(col*a,a); }`,
  // 🌫️ bụi cuộn sát sàn, dạt ra 2 bên
  BUI: `uniform float k,sd; void main(){ vec2 p=vec2((uv.x-.5)*2.,uv.y); float e=1.-pow(1.-k,2.6), ax=abs(p.x), n=fbm(vec2(p.x*3.4-sign(p.x)*e*2.2+sd,p.y*3.-k*1.3+sd)), m=fbm(vec2(p.x*8.-sign(p.x)*e*4.,p.y*7.-k*2.)+n*1.8+sd); float mep=.18+.74*e, cao=(.16+.52*e)*smoothstep(mep+.06,mep-.30,ax)*(.35+.65*smoothstep(0.,.6,ax/mep));
    float a=smoothstep(cao+.10,cao-.14,p.y+(n-.5)*.42)*smoothstep(mep+.05,mep-.16,ax+(m-.5)*.2)*smoothstep(0.,.20,p.y+(m-.5)*.22+(n-.5)*.10); a*=smoothstep(k*.95-.45,k*.95,n*.5+m*.5)*(1.-smoothstep(.6,1.,k)); vec3 col=mix(vec3(.47,.43,.62),vec3(.95,.92,1.),smoothstep(.28,.70,m*.62+n*.30+p.y*.28)); a*=.88; gl_FragColor=vec4(col*a,a); }`,
  // 🔩 sắt va: chớp trắng cực ngắn + chùm tia lửa vàng cam bắn ra, rơi dần
  VA: `uniform float k,sd; void main(){ vec2 p=(uv-.5)*2.; float r=length(p)+1e-3, e=1.-pow(1.-k,2.8); vec3 col=vec3(0.); float al=0.; for(int j=0;j<3;j++){ float f=float(j); vec2 q=p+vec2(0.,e*e*(.10+.05*f)); float L=length(q)+1e-3, g=(atan(q.y,q.x)/6.2832+.5)*(11.+f*5.)+f*.37+sd*.13, id=floor(g), h=h21(vec2(id,f*7.+sd)), h2=h21(vec2(id+31.,f+sd)); float dau=e*(.38+.58*h), dai=(.10+.24*h2)*(1.-k*.75), u=(dau-L)/dai; if(h2<.22) continue;
      float rg=(.010+.012*h)*(1.-k*.6), d=abs(fract(g)-.5)/(11.+f*5.)*6.2832*L, t=step(0.,u)*step(u,1.)*(1.-u), s=smoothstep(rg,rg*.35,d/(.35+.65*(1.-clamp(u,0.,1.))))*t*(1.-smoothstep(.7,1.,k)); col+=mix(vec3(1.,.42,.06),vec3(1.,.97,.82),t*(1.-k*.7))*s; al=max(al,s); }
    float lo=exp(-r*r/(.028+.05*k))*pow(1.-k,3.2)*1.35, qu=exp(-r*r/.16)*pow(1.-k,4.)*.55; col+=vec3(1.,.97,.86)*lo+vec3(1.,.55,.16)*qu; al=clamp(max(al,max(lo,qu)),0.,1.)*smoothstep(1.,.86,r); gl_FragColor=vec4(min(col,vec3(1.))*al,al); }` };
let HS_CV = null; const _hssGl = () => typeof VfxGL !== 'undefined' && VfxGL.shader;
function _hssVfx(k, n, tl, U) { const T = ctx.getTransform(), w = Math.max(64, Math.min(900, Math.round(n * Math.hypot(T.a, T.b)))); return VfxGL.shader('hs_' + k, HS_FS[k], w, Math.max(32, Math.round(w * tl)), U); }
function _hssDap(q) { const cv = ctx.canvas, T = ctx.getTransform(), sc = Math.hypot(T.a, T.b) || 1, c = T.transformPoint(new DOMPoint(q.x, q.y)), R = Math.round(q.s * sc), x0 = Math.max(0, Math.round(c.x - R)), y0 = Math.max(0, Math.round(c.y - R * 0.66)), w = Math.min(cv.width, Math.round(c.x + R)) - x0, h = Math.min(cv.height, Math.round(c.y + R * 0.66)) - y0; if (w < 8 || h < 8) return;
  const s = HS_CV || (HS_CV = document.createElement('canvas')); s.width = w; s.height = h; s.getContext('2d').drawImage(cv, x0, y0, w, h, 0, 0, w, h); const im = VfxGL.shader('hs_DAP', HS_FS.DAP, w, h, { res: [w, h], c: [c.x - x0, c.y - y0], R, k: q.t / q.T, sd: q.sd % 40, amp: q.s * 0.10 * sc }, s); if (!im) return;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(im, x0, y0); ctx.restore(); }
// 🪨 đòn tạ cắm nghiêng xuống sàn: đầu dưới ngập trong hố
function _hssVeCam(q) { const im = HS_IMG.DON; if (!_hssOk(im)) return; const w = q.s * 2.32 * HS.VIS * _visK(), h = w * im.naturalHeight / im.naturalWidth, d = q.rot > 0 ? 1 : -1, s = q.s, k = q.cam = Math.min(1, (q.cam || 0) + 0.12), lac = Math.sin(k * 16) * (1 - k) * 0.09;
  ctx.save(); ctx.fillStyle = 'rgba(14,8,24,0.42)'; ctx.beginPath(); ctx.ellipse(q.x, q.y + s * 0.05, s * 0.55, s * 0.17, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(q.x - w, q.y - w * 1.2); ctx.lineTo(q.x + w, q.y - w * 1.2); ctx.lineTo(q.x + w, q.y); const N = 12; for (let i = 0; i <= N; i++) ctx.lineTo(q.x + s * (0.6 - 1.2 * i / N), q.y + (i % 2 ? 0.10 : -0.02) * s); ctx.lineTo(q.x - w, q.y); ctx.closePath(); ctx.clip();
  ctx.translate(q.x, q.y); ctx.rotate(q.rot + lac); ctx.drawImage(im, -w / 2 - d * w * 0.38, -h / 2, w, h); ctx.restore(); }
function _hssDrawUnder() { const G = _hssGl(); if (G) for (const q of hsFx) if (q.k === 'dap') _hssDap(q);   // vẽ trước nhân vật → chỉ mặt sàn nảy, người + thanh máu không méo
  for (const q of hsTa) if (q.ph !== 'san') { ctx.save(); ctx.fillStyle = 'rgba(20,12,30,0.28)'; ctx.beginPath(); ctx.ellipse(q.x, q.y + q.r * 1.7, q.r * 1.15, q.r * 0.3, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  if (G) for (const q of hsFx) if (q.k === 'bui') { const w = q.s * 4.4, h = w * 0.34, im = _hssVfx('BUI', w, 0.34, { k: q.t / q.T, sd: q.sd % 40 }); if (im) ctx.drawImage(im, q.x - w / 2, q.y - h * 0.86, w, h); }
  for (const q of hsTa) if (q.ph === 'san') _hssVeCam(q); }

// 🔤 CHỮ NỔI KHỐI: font số dame, mặt chữ 2 tông như kim loại, cạnh dày, viền tối. Mỗi chữ cái nướng sẵn 1 ảnh, bật ra từng chữ một
const HS_MAU = { 1: ['#ffffff', '#cfeaff', '#7fb9ee', '#a9d6fb', '#2d4d86'], 2: ['#fffbe0', '#ffe072', '#ff9d1c', '#ffc648', '#8a3a08'], 3: ['#fff3e6', '#ffb08a', '#f2351d', '#ff6d42', '#5e0a18'], 4: ['#f0ffe6', '#b6f7a0', '#3fcf5c', '#74e67d', '#0f5a2c'] }, HS_KY = new Map();
function _hssKy(ch, n, m) { const T = ctx.getTransform(), px = Math.max(8, Math.ceil(n * 0.66 * (Math.hypot(T.a, T.b) || 1) / 4) * 4), key = ch + m + '_' + px; let S = HS_KY.get(key); if (S) return S;
  const c = document.createElement('canvas'); c.width = c.height = Math.ceil(px * 2); const g = c.getContext('2d'), M = HS_MAU[m], x = px, y = px * 0.92, d = Math.max(1, px * 0.045); g.font = `${px}px "Press Start 2P",monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.strokeStyle = g.fillStyle = '#170d1c'; g.lineWidth = px * 0.34; for (let i = 0; i <= 5; i++) g.strokeText(ch, x, y + i * d);
  g.strokeStyle = g.fillStyle = M[4]; g.lineWidth = px * 0.07; for (let i = 5; i >= 1; i--) { g.strokeText(ch, x, y + i * d); g.fillText(ch, x, y + i * d); }
  const G = g.createLinearGradient(0, y - px * 0.5, 0, y + px * 0.5); G.addColorStop(0, M[0]); G.addColorStop(0.46, M[1]); G.addColorStop(0.5, M[2]); G.addColorStop(1, M[3]); g.fillStyle = G; g.fillText(ch, x, y);
  S = { c, k: 2 }; if (!document.fonts || document.fonts.check('12px "Press Start 2P"')) { if (HS_KY.size > 260) HS_KY.clear(); HS_KY.set(key, S); } return S; }
// s: chữ · n: cỡ · m: bộ màu · t: giây từ lúc hiện · o: { a, nhip (giây giữa 2 chữ cái), rung, xoay, cong }
function _hssNoi(s, x, y, n, m, t, o) { const em = n * 0.66, L = s.length; for (let i = 0; i < L; i++) { if (s[i] === ' ') continue; const v = (t - i * o.nhip) / 0.13; if (v <= 0) continue; const z = v < 1 ? 0.3 + 1.05 * Math.sin(v * 1.9) : 1 + 0.29 * Math.exp(-(v - 1) * 2.2) * Math.cos((v - 1) * 2.6) * 0.4, S = _hssKy(s[i], n, m), j = i - (L - 1) / 2, R = o.rung || 0;
    ctx.save(); ctx.globalAlpha = o.a * Math.min(1, v * 2); ctx.translate(x + j * em * 1.04 + R * n * 0.05 * Math.sin(tick * 1.9 + i * 2.1), y + (o.cong || 0) * j * j * n * 0.05 + R * n * 0.05 * Math.cos(tick * 2.3 + i * 1.7)); ctx.rotate((o.xoay || 0) + (i % 2 ? 1 : -1) * 0.05); ctx.scale(z, z); ctx.drawImage(S.c, -em, -em * 0.92, em * 2, em * 2); ctx.restore(); } }
// ⚖️ cân điện tử: số nhảy loạn rồi chốt
function _hssCan(q, x, y) { const u = q.t / q.T, t = q.t / _egTps(), n = 17, em = n * 0.66, w = q.s.length * em + 22, h = 27, z = t < 0.1 ? 0.6 + 4 * t : 1; let s = q.s; if (t < 0.34) s = s.replace(/[0-9]/g, (c, i) => '0123456789'[(Math.floor(tick / 2) * 7 + i * 3) % 10]);
  ctx.save(); ctx.translate(x, y); ctx.scale(z, z); ctx.globalAlpha = u < 0.86 ? 1 : (1 - u) / 0.14; const v = (a, b, c, d, r) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(a, b, c, d, r); else ctx.rect(a, b, c, d); };
  const G = ctx.createLinearGradient(0, -h / 2, 0, h / 2); G.addColorStop(0, '#f4f2f8'); G.addColorStop(0.5, '#a9a6b8'); G.addColorStop(1, '#6d6a7e'); v(-w / 2 - 5, -h / 2 - 4, w + 10, h + 8, 6); ctx.fillStyle = '#170d1c'; ctx.fill(); v(-w / 2 - 3, -h / 2 - 2, w + 6, h + 4, 5); ctx.fillStyle = G; ctx.fill(); v(-w / 2, -h / 2 + 1, w, h - 2, 3); ctx.fillStyle = '#0d1f14'; ctx.fill();
  ctx.font = PXF(n); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const mau = t < 0.34 ? '#ffd34d' : '#8dff6a'; const A = ctx.globalAlpha; ctx.globalAlpha = A * 0.2; ctx.strokeStyle = mau; ctx.lineWidth = 4; ctx.strokeText(s, 0, 1.5); ctx.globalAlpha = A; ctx.fillStyle = mau; ctx.fillText(s, 0, 1.5); ctx.restore(); }
// 🏋️ THANH BIẾN HÌNH dưới chân (anh 31/12 "gọn gàng dễ nhìn dễ hiểu, đến mốc biến hình thì phải theo dạng fill đầy"): hình đòn tạ, ruột nạp đầy dần theo số cái nâng tới lần biến hình kế.
//    Đầy = chớp sáng rồi biến hình, sang phase mới nạp lại từ 0 · phase 3 đầy sẵn, ghi MAX. Không số, không bánh nhiều màu.
const HS_NAP = [null, ['#4fa8ff', '#a9dcff'], ['#ff9d1c', '#ffe072'], ['#f2351d', '#ff8a5c']];
function _hssDon(f, B) { const up = B.act === 'up', ph = up ? B.ph - 1 : B.ph, k = up || ph === 3 ? 1 : ph === 1 ? B.reps / HS.R2 : (B.reps - HS.R2) / (HS.R3 - HS.R2), dich = Math.max(0, Math.min(1, k));
  if (B.napP !== ph) { B.napP = ph; if (ph < 3) B.nap = 0; } B.nap = (B.nap || 0) + (dich - (B.nap || 0)) * 0.25; if (dich - B.nap < 0.004) B.nap = dich;
  const w = f.size * HP_BAR_W, h = 9, C = HS_NAP[ph], day = dich >= 1 && ph < 3, z = 1 + 0.06 * B.pop / 7; ctx.save(); ctx.translate(f.x, _footY(f) + 11); ctx.scale(z, z);
  const v = (x, y, a, b, r) => { ctx.beginPath(); ctx.roundRect(x, y, a, b, r); ctx.fill(); }, tam = [[w / 2 + 2, 5, 21], [w / 2 + 8, 4, 14]];   // mỗi đầu 2 bánh sắt: to trong, nhỏ ngoài
  ctx.fillStyle = '#0a0c14'; v(-w / 2 - 15.5, -3, w + 31, 6, 2); for (const d of [-1, 1]) for (const [x, a, b] of tam) v(d > 0 ? x - 1.6 : -x - a - 1.6, -b / 2 - 1.6, a + 3.2, b + 3.2, 2.6);
  ctx.fillStyle = '#d9d6e4'; v(-w / 2 - 14, -1.5, w + 28, 3, 1.5); for (const d of [-1, 1]) for (const [x, a, b] of tam) v(d > 0 ? x : -x - a, -b / 2, a, b, 1.6);
  ctx.fillStyle = '#0a0c14'; v(-w / 2 - 1.6, -h / 2 - 1.6, w + 3.2, h + 3.2, 3); ctx.fillStyle = '#3b4054'; ctx.fillRect(-w / 2, -h / 2, w, h);
  const fw = w * B.nap; if (fw > 0.5) { const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, C[1]); g.addColorStop(0.5, C[0]); g.addColorStop(1, C[0]); ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, fw, h);
    if (B.pop > 0 && ph < 3 && !day) { ctx.fillStyle = `rgba(255,255,255,${0.75 * B.pop / 7})`; ctx.fillRect(-w / 2 + Math.max(0, fw - 7), -h / 2, Math.min(7, fw), h); }   // mép vừa nạp thêm loé trắng
    if (day) { ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.35 * Math.sin(tick * 0.55)})`; ctx.fillRect(-w / 2, -h / 2, w, h); } }   // đầy: chớp, sắp biến hình
  if (ph === 3) { ctx.font = PXF(8); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 2.6; ctx.strokeStyle = '#0a0c14'; ctx.strokeText('MAX', 0.5, 0.8); ctx.fillStyle = '#ffffff'; ctx.fillText('MAX', 0.5, 0.8); }
  ctx.restore(); }
function _hssDrawOver() { const G = _hssGl();
  for (const q of hsTa) if (q.ph !== 'san') { if (q.vet) for (let i = q.vet.length - 1; i > 0; i--) { const v = q.vet[i]; ctx.save(); ctx.globalAlpha = 0.34 * (1 - i / q.vet.length); _hssVeTa({ don: q.don, x: v[0], s: q.s * (1 - i * 0.03) }, v[1], v[2]); ctx.restore(); } _hssVeTa(q, q.y, q.rot); }   // vệt nhoè của tạ đang bay
  if (G) for (const q of hsFx) { const k = q.t / q.T;
    if (q.k === 'hoi') { const im = _hssVfx('HOI', q.s, 0.8, { k, sd: q.sd }); if (im) { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.drawImage(im, 0, -q.s * 0.4, q.s, q.s * 0.8); ctx.restore(); } }
    if (q.k === 'cham') { const z = q.s * 4.2, im = _hssVfx('VA', z, 1, { k, sd: q.sd % 40 }); if (im) ctx.drawImage(im, q.x - z / 2, q.y - z / 2, z, z); } }
  const ko = _hssKo(), P = _egTps(); if (!ko) for (const f of fighters) if (f.type === 'husscat' && !f.dead && f._hs) _hssDon(f, f._hs);
  for (const q of hsFx) if (q.k === 'huss') { const u = q.t / q.T, f = q.o, h = _hssH(f), n = [0, 21, 27, 35][q.ph], L = n * 0.66 * 2.1 + 3; let d = q.d, x = f.x + d * (h * 0.30 + L); if (x < L || x > W - L) { d = -d; x = f.x + d * (h * 0.30 + L); } x = Math.max(L, Math.min(W - L, x));   // 2 bên đầu, không đè thanh máu
    _hssNoi('HUSS', x + d * u * 7, Math.max(n, f.y - h * 0.42 - u * h * 0.16), n * (1 + 0.12 * u), q.ph, q.t / P, { a: u < 0.62 ? 1 : 1 - (u - 0.62) / 0.38, nhip: 0.028, rung: q.ph === 3 ? 1.5 : q.ph === 2 ? 0.7 : 0.3, xoay: d * 0.13, cong: 0.5 }); }
  for (const q of hsFx) if (q.k === 'txt') { const u = q.t / q.T, f = q.o, n = 27, L = q.s.length * n * 0.66 * 1.04 / 2 + 6, lm = q.col ? L : q.s.length * 17 * 0.66 / 2 + 18, x = Math.max(lm, Math.min(W - lm, f.x)); let y = _footY(f) + 42; if (y > H - (q.col ? 30 : 16)) y = f.y + _hssH(f) * (q.col ? 0.16 : 0.30);   // sát tường dưới → nằm ngang bụng
    if (q.col) { const z = Math.min(1, (W - 12) / (2 * L)); _hssNoi(q.s, z < 1 ? W / 2 : x, y, n * z, q.col, q.t / P, { a: u < 0.85 ? 1 : (1 - u) / 0.15, nhip: 0.022, rung: u < 0.35 ? 1.2 : 0, cong: 0 }); _hssNoi('+' + HS.HP + ' HP', z < 1 ? W / 2 : x, y + 21, 19, 4, q.t / P - 0.25, { a: u < 0.85 ? 1 : (1 - u) / 0.15, nhip: 0.02, cong: 0 }); } else _hssCan(q, x, y); } }
