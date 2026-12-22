// 🎺 ===== ROBBIE ROTTEN — "WE ARE NUMBER ONE" (anh 10/12) — khối ROB_* / _rob* =====
// Anh: "con này có cơ chế tấn công giống sound meme bài hát của nó", "lấy mấy phần signature".
// Robbie đánh THEO LỜI BÀI: 1 bản medley 26.6s (rr_song) cắt từ 4 đoạn signature của video gốc LazyTown
// (điệu kèn mở bài + "We are Number One" · "Now look at the net… Go! Throw it on him, not me!" ·
//  "…slip and slide on this banana peel… What are you doing?!" · "We are Number One" cuối bài), phát lặp suốt trận.
// Mốc đòn = mốc CHỮ trong bài (giây trong medley, đã bắt đúng điểm bật âm) → tiếng meme rơi đúng điểm chạm.
// Đồng hồ = performance.now() (trong máy quay / sim.js là đồng hồ ảo, khớp với tiếng), KHÔNG đếm tick (tick đứng khi khựng / chậm).
// Ghi chú thiết kế: docs/notes/memes.md mục Robbie Rotten. Nạp TRƯỚC game.js → mọi thứ của game chỉ gọi BÊN TRONG hàm.
const ROB = { LEN: 26.6, BEAT: 60 / 161.5,            // medley 26.6s · nhịp bài ~161.5 BPM
  KICK: 40, KICK_KB: 6, KICK_R: 2.7,                    // đá theo phách (mỗi 2 phách), tầm = size × KICK_R
  W1: 20, ONE: 110, ONE_KB: 14,                          // "we / are / number" mỗi chữ 1 đòn · "ONE" đánh văng
  NET: 80, NET_BACK: 0.3,                               // lưới chụp: dame lúc rơi · 30% trận lưới chụp NHẦM Robbie (đúng video)
  SLIP: 70, WALL: 50,                                   // trượt chuối: dame lúc ngã · đập tường
  FIN_W: 25, FIN_ONE: 170, FIN_KB: 18 };                // điệp khúc cuối
// ⏱️ mốc chữ (giây trong medley — đo onset trên rr_song)
const ROB_T = { we1: 3.03, are1: 3.17, num1: 3.33, one1: 3.58,
  netIn: 4.53, go: 10.62, land: 11.37, notme: 13.05, netOut: 13.35,
  banana: 14.9, deal: 15.75, slip: 17.29, slide: 17.66, peel: 19.27, slipOut: 20.1,
  oops: 20.45, what: 22.66,
  we2: 23.95, are2: 24.19, num2: 24.35, one2: 24.70 };
const ROB_IMG = {};
for (const [k, s] of [['point', 'RR_POINT'], ['sing', 'RR_SING'], ['smirk', 'RR_SMIRK'], ['laugh', 'RR_LAUGH'], ['banana', 'RR_BANANA'], ['trio', 'RR_TRIO'], ['peel', 'RR_PEEL']]) {
  const im = new Image(); im._noMask = true; im.onload = () => { im._crop = { sx: 0, sy: 0, sw: im.naturalWidth, sh: im.naturalHeight }; }; im.src = 'assets/img/robbierotten/' + s + '.webp'; ROB_IMG[k] = im; }
const ROB_WIDE = { laugh: 587 / 525, banana: 1.2 };   // khung rộng hơn khung đứng → vẽ theo bề NGANG để thân bằng nhau
let robFx = [];   // vật thể thế giới: lưới bay / lưới chụp / vỏ chuối / chữ lời bài

const _robU = () => W / 480;
const _robOk = im => !!(im && im.complete && im.naturalWidth);
function _robS(f) { return f._rob || (f._rob = { t0: null, loopN: -1, done: {}, kickB: -1, pose: null, poseT: 0, trio: null, lunge: null, back: false, nx: 0 }); }
function _robSongT(B) { return B.t0 == null ? -1 : ((performance.now() - B.t0) / 1000) % ROB.LEN; }
function _robFoeOk(o, f) { return o && o.team !== f.team && !o.dead && o.hp > 0 && !(typeof _sdGone === 'function' && _sdGone(o)); }
function _robFoes(f) { return [...fighters.filter(o => _robFoeOk(o, f)), ...(typeof _summonFoes === 'function' ? _summonFoes(f.team) : [])]; }
function _robTarget(f) { let e = null, bd = 1e9; for (const o of _robFoes(f)) { const d = Math.hypot(o.x - f.x, o.y - f.y) + (fighters.includes(o) ? 0 : 400); if (d < bd) { bd = d; e = o; } } return e; }
function _robHit(f, o, dmg) { if (fighters.includes(o)) o.takeDamage(dmg, f); else _summonTakeDamage(o, dmg, f); }
function _robKB(f, o, k) { const a = Math.atan2(o.y - f.y, o.x - f.x), u = _robU(); o.vx = Math.cos(a) * k * u * 0.6; o.vy = Math.sin(a) * k * u * 0.6; if (fighters.includes(o)) o.stun = Math.max(o.stun || 0, 6); }
function _robFace(f, o) { if (o) f._lastFacingLeft = o.x < f.x; }
function _robBusy(f) { const B = f._rob; return !!(B && (B.lunge || (B.pose && B.pose.lock))); }
function _robWord(x, y, text, big, col) { robFx.push({ k: 'word', x, y, text, big: !!big, col: col || '#ffe14d', t: 0, T: big ? 34 : 22 }); }
function _robPoseSet(B, img, ms, lock) { B.pose = { img, until: performance.now() + ms, lock: !!lock }; }

// ───────── TICK từng con (gọi trong _updateCore) ─────────
function _robTick(f) { const B = _robS(f);
  if (f.dead) { _robStop(f); return; }
  if (B.t0 == null) { if ((f._introLock || 0) > 0) return; const tw = fighters.find(o => o !== f && o.type === 'robbierotten' && !o.dead && o._rob && o._rob.t0 != null); B.t0 = tw ? tw._rob.t0 : performance.now(); if (!tw) _robMusicStart(f); }   // 🎵 vào trận là bật bài
  const st = _robSongT(B), n = Math.floor((performance.now() - B.t0) / 1000 / ROB.LEN);
  if (n !== B.loopN) { B.loopN = n; B.done = {}; B.kickB = -1; }   // hết medley → bài lặp lại từ đầu, đòn cũng lặp lại
  if (B.pose && performance.now() > B.pose.until) B.pose = null;
  B.nx = _robNextGap(st) * 60;   // thanh hồi chiêu: còn bao lâu tới đòn lời bài kế tiếp
  const cc = (typeof _hardCC === 'function' && _hardCC(f)) || (typeof battleFreezeTimer !== 'undefined' && battleFreezeTimer > 0);
  const at = k => { if (B.done[k] || st < ROB_T[k]) return false; B.done[k] = true; return st < ROB_T[k] + 0.35 && !cc; };   // lỡ nhịp (đang bị khống chế / khựng) = bỏ đòn đó
  const e = _robTarget(f), u = _robU();
  if (B.lunge) _robLungeStep(f, B);
  // ① "WE ARE NUMBER ONE" (mở bài) · ④ điệp khúc cuối — bộ 3 tay sai bật ra sau lưng, mỗi chữ 1 đòn, "ONE" đánh văng
  for (const [w, a, nn, o1, fin] of [['we1', 'are1', 'num1', 'one1', false], ['we2', 'are2', 'num2', 'one2', true]]) {
    if (at(w) && e) { B.trio = { t: performance.now(), until: performance.now() + (fin ? 1500 : 1200), mode: 'cheer' }; _robLungeTo(f, B, e); _robWordHit(f, e, 'WE', fin ? ROB.FIN_W : ROB.W1, ROB_IMG.point); }
    if (at(a) && e) _robWordHit(f, e, 'ARE', fin ? ROB.FIN_W : ROB.W1, ROB_IMG.sing);
    if (at(nn) && e) _robWordHit(f, e, 'NUMBER', fin ? ROB.FIN_W : ROB.W1, ROB_IMG.smirk);
    if (at(o1) && e) { _robWordHit(f, e, 'ONE!', fin ? ROB.FIN_ONE : ROB.ONE, ROB_IMG.point, fin ? ROB.FIN_KB : ROB.ONE_KB); addShake(fin ? 9 : 6, 10); playSample('se_punch_heavy', 0.8, 0.35); }
  }
  // ② LƯỚI: "Now look at the net…" tay sai ôm lưới đứng sau → "Go!" ném → lưới rơi chụp (30% chụp NHẦM Robbie: "Throw it on him, not me!")
  if (at('netIn')) B.trio = { t: performance.now(), until: performance.now() + (ROB_T.go - ROB_T.netIn + 0.5) * 1000, mode: 'net' };
  if (at('go')) { const back = Math.random() < ROB.NET_BACK, tg = back ? f : e;
    if (tg) { const T0 = _robTrioPos(f); robFx.push({ k: 'netfly', x0: T0.x, y0: T0.y - f.size * 0.6, tg, own: f, back, t0: performance.now(), T: (ROB_T.land - ROB_T.go) * 1000 }); playSample('se_whoosh_fast', 0.7, 0.5); } }
  // ③ VỎ CHUỐI: Robbie giơ vỏ chuối → "here's the deal" ném xuống chân địch → "SLIP" địch trượt ngã, "SLIDE" trượt dài, đập tường
  if (at('banana')) _robPoseSet(B, ROB_IMG.banana, (ROB_T.deal - ROB_T.banana) * 1000 + 120, false);
  if (at('deal') && e) { robFx.push({ k: 'peelfly', x0: f.x, y0: f.y - f.size * 0.3, tg: e, own: f, t0: performance.now(), T: 420 }); playSample('se_swing_kick', 0.5, 0.3); _robFace(f, e); }
  if (at('slip')) for (const q of robFx) if (q.k === 'peel' && q.own === f && !q.used) { const v = q.tg; if (v && !v.dead && fighters.includes(v) && !_hardCC(v)) _robSlipStart(f, v, q); q.used = true; }
  if (at('peel')) _robPoseSet(B, ROB_IMG.laugh, 800, false);   // "…banana PEEL!" — Robbie cười khoái chí
  // tay sai tự trượt chuối ("What are you doing?!") — chỉ là cảnh hài, không dame
  if (at('oops')) B.trio = { t: performance.now(), until: performance.now() + 1400, mode: 'oops' };
  if (at('what')) _robPoseSet(B, ROB_IMG.sing, 700, false);
  // 🦵 đá theo PHÁCH (mỗi 2 phách) khi địch trong tầm và không đang diễn đòn lời bài
  const kb = Math.floor(st / (ROB.BEAT * 2));
  if (kb !== B.kickB) { B.kickB = kb;
    if (!cc && !B.lunge && e && !(B.pose && B.pose.lock) && Math.hypot(e.x - f.x, e.y - f.y) < (f.size + (e.size || f.size)) * ROB.KICK_R * 0.55) {
      _robFace(f, e); _robHit(f, e, ROB.KICK); _robKB(f, e, ROB.KICK_KB); playSample('se_kick', 0.45, 0.25); B.kick = performance.now(); B.ang = Math.atan2(e.y - f.y, e.x - f.x); } }
}
// "We / are / number / one": mỗi chữ = 1 đòn gần + chữ nảy lên
function _robWordHit(f, e, word, dmg, img, kb) { const B = f._rob; _robFace(f, e); _robHit(f, e, dmg); if (kb) _robKB(f, e, kb); else if (fighters.includes(e)) e.stun = Math.max(e.stun || 0, 8);
  _robPoseSet(B, img, 180, true); B.kick = performance.now(); B.ang = Math.atan2(e.y - f.y, e.x - f.x); if (!kb) playSample('se_kick', 0.4, 0.2);
  const lo = e.y > f.y ? e : f; _robWord(lo.x, Math.min(H - 14 * _robU(), lo.y + (lo.size || 40) * 1.55), word, word === 'ONE!'); }
// lao tới sát địch trong ~8 nhịp (thân dồn người tới — _robPose)
function _robLungeTo(f, B, e) { B.lunge = { e, t: 0 }; }
function _robLungeStep(f, B) { const L = B.lunge, e = L.e; L.t++;
  if (!e || e.dead || L.t > 10) { B.lunge = null; return; }
  const dx = e.x - f.x, dy = e.y - f.y, d = Math.hypot(dx, dy), reach = (f.size + (e.size || f.size)) * 0.9;
  if (d > reach) { const k = Math.min(1, (d - reach) / d) * 0.35; f.x += dx * k; f.y += dy * k; f.vx = f.vy = 0; } else B.lunge = null; _robFace(f, e); }
// chỗ đứng của tay sai: sau lưng Robbie; sát tường không đủ chỗ thì sang bên kia, luôn nằm trong sân
function _robTrioPos(f) { const fc = f._lastFacingLeft ? -1 : 1, hw = f.size * 1.45, d = f.size * 1.7; let x = f.x - fc * d; if (x < hw || x > W - hw) x = f.x + fc * d;
  return { x: Math.max(hw, Math.min(W - hw, x)), y: Math.max(f.size * 1.5, Math.min(H - f.size, f.y)) }; }
// bước theo phách: bẻ dần hướng đi về phía địch, đầu phách bước dài rồi chậm lại
function _robSteer(f) { const B = f._rob, e = B && B.t0 != null ? _robTarget(f) : null; if (!e || (f.stun || 0) > 0) return;
  const a = Math.atan2(e.y - f.y, e.x - f.x), d = Math.hypot(e.x - f.x, e.y - f.y), near = (f.size + (e.size || f.size)) * 1.05, p = (_robSongT(B) / ROB.BEAT) % 1, v = (f.topSpeed || 3) * (d < near ? 0.3 : 0.75 + 0.5 * (1 - p));
  f.vx += (Math.cos(a) * v - f.vx) * 0.14; f.vy += (Math.sin(a) * v - f.vy) * 0.14; f._lastAngle = a; }
function _robNextGap(st) { let g = ROB.LEN - st + ROB_T.we1; for (const k of ['we1', 'go', 'deal', 'slip', 'we2']) { const d = ROB_T[k] - st; if (d > 0 && d < g) g = d; } return g; }

// ───────── nạn nhân: lưới chụp / trượt chuối (khống chế CỨNG — _hardCC) ─────────
function _robNetStart(f, v) { v._robNet = { own: f, until: performance.now() + (ROB_T.netOut - ROB_T.land) * 1000 }; v.vx = v.vy = 0;
  if (v !== f) { _robHit(f, v, ROB.NET); } playSample('se_punch_heavy', 0.5, 0.25); addShake(4, 6);
  if (v === f) _robWord(f.x, Math.min(H - 14 * _robU(), f.y + f.size * 1.6), 'NOT ME!', true, '#ff6b6b'); }
function _robSlipStart(f, v, q) { const dir = v.x >= f.x ? 1 : -1, u = _robU();
  v._robSlip = { own: f, t0: performance.now(), dir, vx: dir * 9 * u, until: performance.now() + (ROB_T.slipOut - ROB_T.slip) * 1000, wall: false };
  v.vx = v.vy = 0; _robHit(f, v, ROB.SLIP); playSample('se_punch_heavy', 0.55, 0.3); addShake(5, 8); q.gone = true; }
function _robVictims(f) { const now = performance.now(), u = _robU();
  for (const v of fighters) {
    const N = v._robNet; if (N && N.own === f) { if (now >= N.until || v.dead) v._robNet = null; else { v.vx = v.vy = 0; v.stun = Math.max(v.stun || 0, 3); } }
    const S = v._robSlip; if (S && S.own === f) {
      if (now >= S.until || v.dead) { v._robSlip = null; continue; }
      v.stun = Math.max(v.stun || 0, 3); v.vy = 0;
      const k = (now - S.t0) / 1000; if (k > 0.25 && Math.abs(S.vx) > 0.3 * u) { v.x += S.vx; S.vx *= 0.93; }   // "SLIDE": nằm trượt dài trên sàn
      const m = (v.size || 40) * 0.6; if (!S.wall && (v.x < m || v.x > W - m)) { S.wall = true; v.x = Math.max(m, Math.min(W - m, v.x)); S.vx = 0; _robHit(f, v, ROB.WALL); addShake(7, 10); playSample('se_punch_heavy', 0.7, 0.3); }
      v.x = Math.max(m, Math.min(W - m, v.x)); v.vx = 0; } } }
// 🤕 tư thế khi trượt chuối: chân hất lên → nằm ngang (gọi trong lúc vẽ thân — game.js): [góc xoay, dời xuống]
function _robSlipPose(o) { const S = o._robSlip; if (!S) return null; const k = Math.min(1, (performance.now() - S.t0) / 160); return [-S.dir * Math.PI / 2 * k, o.size * 0.3 * k]; }

// ───────── thế giới: lưới bay / lưới chụp / vỏ chuối / chữ (gọi trong vòng tick thế giới) ─────────
function _robWorldTick() { const now = performance.now();
  for (const f of fighters) if (f.type === 'robbierotten' && f._rob) { if (f.dead) _robStop(f); else _robVictims(f); }
  for (let i = robFx.length - 1; i >= 0; i--) if (robFx[i].own && robFx[i].own.dead) robFx.splice(i, 1);
  for (let i = robFx.length - 1; i >= 0; i--) { const q = robFx[i];
    if (q.k === 'word') { if (++q.t >= q.T) robFx.splice(i, 1); continue; }
    if (q.k === 'netfly') { if (now - q.t0 >= q.T) { robFx.splice(i, 1); const v = q.tg; if (v && !v.dead && (fighters.includes(v))) { _robNetStart(q.own, v); robFx.push({ k: 'net', v, own: q.own, t0: now }); } } continue; }
    if (q.k === 'net') { if (!q.v._robNet) robFx.splice(i, 1); continue; }
    if (q.k === 'peelfly') { if (now - q.t0 >= q.T) { robFx.splice(i, 1); const v = q.tg; if (v && !v.dead) robFx.push({ k: 'peel', x: v.x, y: v.y + (v.size || 40) * 0.8, tg: v, own: q.own, t0: now, rot: (Math.random() - 0.5) * 0.6 }); } continue; }
    if (q.k === 'peel') { const v = q.tg; if (v && !v.dead && !q.gone) { q.x += (v.x - q.x) * 0.12; q.y += (v.y + (v.size || 40) * 0.8 - q.y) * 0.12; }   // vỏ chuối "chạy" theo chân địch tới đúng chữ SLIP
      if (q.gone) { q.vx = (q.vx || (q.tg && q.tg._robSlip ? q.tg._robSlip.dir * 7 * _robU() : 0)); q.x += q.vx; q.vx *= 0.9; q.fade = (q.fade || 1) - 0.03; if (q.fade <= 0) robFx.splice(i, 1); }
      else if (now - q.t0 > 6000) robFx.splice(i, 1); continue; } } }

function _robMusicStart(f) { if (f._robMusic) return; const a = AUDIO_SAMPLES['rr_song'] && AUDIO_SAMPLES['rr_song'].cloneNode(); if (!a) return;
  a.loop = true; a.volume = 0.85; f._robMusic = a; try { _registerBgMusic(a, 0.85); _mixRoute(a); } catch (err) {} a.play().catch(() => {}); }
function _robStop(f) { if (f._robMusic) { try { f._robMusic.pause(); } catch (err) {} f._robMusic = null; }
  for (const v of fighters) { if (v._robNet && v._robNet.own === f) v._robNet = null; if (v._robSlip && v._robSlip.own === f) v._robSlip = null; } }

// ───────── VẼ ─────────
// khung thân: đang diễn lời bài thì theo đòn · còn lại đổi 3 khung hát THEO PHÁCH (nhún theo nhạc)
function _robFrame(f) { const B = f._rob; if (B && B.pose && _robOk(B.pose.img)) return B.pose.img;
  if (!B || B.t0 == null) return ROB_IMG.point; const b = Math.floor(_robSongT(B) / ROB.BEAT) % 4; return [ROB_IMG.point, ROB_IMG.sing, ROB_IMG.point, ROB_IMG.smirk][b]; }
function _robWide(img) { return img === ROB_IMG.laugh ? ROB_WIDE.laugh : img === ROB_IMG.banana ? ROB_WIDE.banana : 1; }
// động tác thân: nhún theo phách · đá thì dồn người tới · lao tới thì chúi người
function _robPose(f) { const B = f._rob; if (!B || B.t0 == null) return null; const fc = f._lastFacingLeft ? -1 : 1, now = performance.now();
  if (B.lunge) return [1.04, 0.97, 0, 0, 0.16 * fc];
  const dk = B.kick ? (now - B.kick) / 1000 : 9; if (dk < 0.16) { const k = dk < 0.05 ? dk / 0.05 : 1 - (dk - 0.05) / 0.11; const a = B.ang == null ? (fc < 0 ? Math.PI : 0) : B.ang; return [1 + 0.05 * k, 1 - 0.04 * k, Math.cos(a) * f.size * 0.42 * k, Math.sin(a) * f.size * 0.42 * k, fc * (0.14 + 0.22 * Math.sin(a)) * k]; }
  const p = (_robSongT(B) / ROB.BEAT) % 1, bob = Math.pow(1 - p, 3); return [1, 1 - 0.035 * bob, 0, f.size * 0.04 * bob, 0]; }

// LỚP DƯỚI meme: bộ 3 tay sai
function _robDrawUnder() { const now = performance.now();
  for (const f of fighters) { if (f.type !== 'robbierotten' || f.dead || !f._rob) continue; const T = f._rob.trio; if (!T || now > T.until + 250 || !_robOk(ROB_IMG.trio)) continue;
    const P = _robTrioPos(f), age = (now - T.t) / 1000, out = Math.max(0, (now - T.until) / 250), pop = Math.min(1, age / 0.12) * (1 - out);
    const h = f.size * 2.3 * (0.6 + 0.4 * pop), w = h * ROB_IMG.trio.naturalWidth / ROB_IMG.trio.naturalHeight, fc = f._lastFacingLeft ? -1 : 1;
    let rot = 0, dy = 0; if (T.mode === 'cheer') dy = -Math.abs(Math.sin(age * Math.PI / ROB.BEAT)) * f.size * 0.12;   // nhảy theo phách
    if (T.mode === 'oops') { const k = Math.min(1, Math.max(0, (age - 0.15) / 0.18)); rot = -fc * k * 1.35; dy = k * h * 0.28; }   // trượt chuối ngã ngửa
    ctx.save(); ctx.globalAlpha *= Math.max(0, pop); ctx.translate(P.x, P.y + f.size * 0.95 + dy); ctx.rotate(rot); ctx.drawImage(ROB_IMG.trio, -w / 2, -h, w, h);
    if (T.mode === 'net' && now < T.until - 350) _robNetMesh(-w * 0.42, -h * 0.62, w * 0.84, h * 0.42, 0.9, now / 1000);   // ôm lưới căng trước người
    ctx.restore(); } }
// LỚP TRÊN meme: lưới · vỏ chuối · chữ lời bài
function _robDrawOver() { const u = _robU(), now = performance.now();
  for (const q of robFx) {
    if (q.k === 'netfly') { const v = q.tg, k = Math.min(1, (now - q.t0) / q.T), x = q.x0 + (v.x - q.x0) * k, y = q.y0 + (v.y - v.size * 0.4 - q.y0) * k - Math.sin(k * Math.PI) * 90 * u, s = (v.size || 40) * (1.4 + 0.8 * k);
      ctx.save(); ctx.translate(x, y); ctx.rotate((1 - k) * 1.6); _robNetMesh(-s, -s * 0.7, s * 2, s * 1.4, 1, now / 1000); ctx.restore(); }
    if (q.k === 'net') { const v = q.v, s = (v.size || 40); ctx.save(); ctx.translate(v.x, v.y); _robNetMesh(-s * 1.15, -s * 1.25, s * 2.3, s * 2.3, 1, 0, true); ctx.restore(); }
    if ((q.k === 'peelfly' || q.k === 'peel') && _robOk(ROB_IMG.peel)) { let x = q.x, y = q.y, r = q.rot || 0, a = q.fade == null ? 1 : Math.max(0, q.fade);
      if (q.k === 'peelfly') { const v = q.tg, k = Math.min(1, (now - q.t0) / q.T); x = q.x0 + (v.x - q.x0) * k; y = q.y0 + (v.y + v.size * 0.8 - q.y0) * k - Math.sin(k * Math.PI) * 70 * u; r = k * 6; }
      const pw = 34 * u, ph = pw * ROB_IMG.peel.naturalHeight / ROB_IMG.peel.naturalWidth; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(r); ctx.drawImage(ROB_IMG.peel, -pw / 2, -ph / 2, pw, ph); ctx.restore(); }
    if (q.k === 'word') { const k = q.t / q.T, pop = q.t < 4 ? 0.6 + 0.4 * q.t / 4 + 0.25 * (1 - q.t / 4) : 1, a = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1, sz = (q.big ? 34 : 24) * u * pop;
      ctx.save(); ctx.globalAlpha *= a; ctx.font = `${Math.round(sz)}px Anton, Impact, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      ctx.lineWidth = sz * 0.22; ctx.strokeStyle = '#2a0f22'; ctx.strokeText(q.text, q.x, q.y - k * 14 * u); ctx.fillStyle = q.col; ctx.fillText(q.text, q.x, q.y - k * 14 * u); ctx.restore(); } } }
// 🕸️ lưới thừng: mắt lưới hình thoi, nét thừng nâu nhạt + viền tối (phẳng, rõ) · drape = trùm xuống người (mép dưới rủ)
function _robNetMesh(x, y, w, h, a, t, drape) { const N = 6, S = 24, u = _robU(); ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = ctx.lineJoin = 'round';
  const P = (fx, fy) => { let px = x + fx * w, py = y + fy * h; if (drape) { px += (fx - 0.5) * w * 0.3 * (fy - 0.35); py += Math.sin(fx * Math.PI) * h * (0.10 * fy - 0.10 * (1 - fy)); } else py += Math.sin(fx * Math.PI) * h * 0.12 + Math.sin(t * 6 + fx * 5) * h * 0.02; return [px, py]; };
  const line = (x0, y0, x1, y1) => { for (let i = 0; i <= S; i++) { const k = i / S, q = P(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } };
  const path = () => { ctx.beginPath(); for (let i = -N + 1; i < N; i++) { const k = i / N, lo = Math.max(0, k), hi = Math.min(1, 1 + k); line(lo, lo - k, hi, hi - k); line(1 - lo, lo - k, 1 - hi, hi - k); } };
  const rim = () => { ctx.beginPath(); line(0, 0, 1, 0); line(1, 0, 1, 1); line(1, 1, 0, 1); line(0, 1, 0, 0); };
  for (const [col, lw] of [['rgba(40,25,15,0.9)', 3 * u], ['#e2c98f', 1.5 * u]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; path(); ctx.stroke(); ctx.lineWidth = lw * 1.6; rim(); ctx.stroke(); }
  ctx.restore(); }
