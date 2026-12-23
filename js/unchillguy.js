// 🐺 ===== UNCHILL GUY — "he's not chill anymore" (anh 22/12) — khối UC_* / _uc* =====
// = Chill Guy dạng CHAOS trong Final Part 2 (cảnh 2B). Form chuẩn anh chốt: tools/anime2d/ref/fin2/chaos_model.webp ("lấy ảnh 1 làm form"). Mọi khung mới lấy ảnh đó làm mẫu.
// Ảnh: GPT vẽ theo form đó (đứng rình · lao · đấm · đá · vồ · dậm gầm) + 2 dáng Chill Guy thường (đứng đút túi · nhấc chân). Mọi khung CÙNG 1 khổ, chân cùng đáy → đổi khung thân không nhảy.
// Tiếng: đòn / dậm lấy từ chính cảnh 2B của phim · 0.6s nhạc Chill Guy bị xước đĩa lúc mở trận.
// Bộ chiêu (anh: cận chiến + tốc độ, vào trận là Chill Guy chấn đất rồi biến thân; SỐ LÀ TỰ ĐẶT):
//   • 2 DẠNG (anh: "xài cái unchill guy m vẽ lúc đầu nữa cũng ok"): Chill Guy → UNCHILL (áo rách, khung UC_U_*) → còn ≤ nửa máu → CHAOS (khung UC_*).
//   • MỞ TRẬN 1.25s: Chill Guy đứng đút túi → nhấc chân, mặt vẫn tỉnh bơ → DẬM: nứt sàn, cả sàn rung (dame + choáng ngắn) → bóng đen mắt trắng → UNCHILL.
//   • ≤50% máu (1 lần): khựng 0.15s hoá bóng mực → DẬM lần 2, gầm → CHAOS: nhanh hơn nữa, dame ×1.25, đòn nào cũng ra vết cào.
//   • Dạng thường: đi lại như meme khác (nhanh hơn 30%), địch tới gần thì đấm liên tục. KHÔNG lao về địch (anh 23/12). CHAOS mới áp sát địch.
//   • HÚ mỗi UC.HOWL_S (CHỈ CHAOS, anh 23/12, thay tốc biến cũ): địch bị ghim + hoảng sợ → tan biến, 3 bóng mờ cào 75 mỗi nhát → hiện lại chỗ cũ.
//   • CRASHOUT mỗi UC.CRASH_S: chaos lao áp sát / dạng thường chỉ nổ khi địch đã trong tầm tay → tràng 9 đòn trong 0.6s, đá văng địch bay vào tường (trúng tường ăn thêm).
//   • Thắng trận: đút tay túi quần, chill trở lại.
// Đồng hồ = bước logic (_egTps()) → sim.js / render-match ra cùng trận. Phần VẼ không dùng Math.random.
// Nạp TRƯỚC game.js → mọi thứ của game chỉ gọi BÊN TRONG hàm.
const UC = { CHAOS_HP: 0.5, CHAOS_K: 1.35, CHAOS_SPD: 1.2, CHAOS_SIZE: 2 /* anh 23/12: dạng chaos to gấp đôi (cả hình lẫn vùng va chạm) */, GROW_S: 0.3, HOWL_S: 5, HOWL_T: 0.85, OUT_T: 0.17, CUT_T: 0.31, BACK_T: 0.35, CUT: 75 /* anh 23/12: hú + 3 nhát 75, trọn chiêu 2–2.5s */, INK_S: 0.16, CHILL_S: 0.55, KNEE_S: 0.24, ROAR_S: 0.46, QUAKE: 40, QUAKE_STUN_S: 0.4, SPD: 1.3,
  HIT: 16, HIT_S: 0.45, HOWL_FIRST_S: 1.1, CRASH_S: 8, CRASH_FIRST_S: 4,
  FLURRY_N: 9, FLURRY: 8, FLURRY_EVERY: 5, KICK: 35, WALL: 35, FLY_SPD: 15 };
const UC_VIS = 1.95;            // khung 960×700 → thân cao ~2 lần size
const UC_IMG = {};
for (const k of ['U_IDLE', 'U_DASH', 'U_PUNCH', 'U_KICK', 'U_UPPER', 'U_STOMP', 'U_STOMP_INK', 'U_IDLE_INK', 'CHILL', 'KNEE', 'KNEE_INK', 'ROAR_INK', 'IDLE', 'DASH', 'PUNCH', 'KICK', 'CLAW', 'ROAR']) {
  const im = new Image(); im._noMask = true; im._ucv = true; im.onload = () => { im._crop = { sx: 0, sy: 0, sw: im.naturalWidth, sh: im.naturalHeight }; };
  im.src = 'assets/img/unchillguy/UC_' + k + '.webp'; UC_IMG[k] = im; }
// 🖌️ hiệu ứng = NÉT CỌ MỰC dựng sẵn từng sợi (tools/x/uc-ink.py): mực đen, lõi trắng, mép đỏ như cảnh 2B
const UC_FXI = {}; for (const k of ['SLASH', 'LINE', 'SPLAT1', 'SPLAT2', 'SPLAT3', 'RING']) { const im = new Image(); im._noMask = true; im.src = 'assets/img/unchillguy/UC_FX_' + k + '.webp'; UC_FXI[k] = im; }
const UC_U = { IDLE: 'U_IDLE', DASH: 'U_DASH', PUNCH: 'U_PUNCH', KICK: 'U_KICK', CLAW: 'U_UPPER', ROAR: 'U_STOMP' };   // dáng của dạng áo rách ứng với từng dáng chaos
let ucFx = [];   // vạch mực · vệt cào · mực bắn · gai trắng dưới sàn · đá văng · chữ

const _ucOk = im => !!(im && im.complete && im.naturalWidth > 0);
const _ucU = () => W / 480;
const _ucT = s => Math.round(s * _egTps());
const _ucH = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function _ucS(f) { return f._uc || (f._uc = { ph: 'chill', form: 0, t: 0, howl: 0, crash: _ucT(UC.CRASH_FIRST_S), hit: 0, n: 0, act: null, pose: null, poseT: 0, inkT: 0, a: 0 }); }
function _ucFoeOk(o, f) { return o && o.team !== f.team && !o.dead && o.hp > 0 && !o._untarget && !(typeof _sdGone === 'function' && _sdGone(o)); }
function _ucFoes(f) { return [...fighters.filter(o => _ucFoeOk(o, f)), ...(typeof _summonFoes === 'function' ? _summonFoes(f.team) : [])]; }
function _ucTarget(f) { let e = null, bd = 1e9; for (const o of _ucFoes(f)) { const d = Math.hypot(o.x - f.x, o.y - f.y) + (fighters.includes(o) ? 0 : 300); if (d < bd) { bd = d; e = o; } } return e; }
function _ucBox(f) { const m = f.size * 1.05 + 3 * _ucU(); return { x0: m, x1: W - m, y0: m, y1: H - m }; }
function _ucClamp(f, x, y) { const b = _ucBox(f); return [Math.max(b.x0, Math.min(b.x1, x)), Math.max(b.y0, Math.min(b.y1, y))]; }
function _ucReach(f, e) { return f.size + (e.size || 20); }
function _ucDmg(f, e, d) { if (f._uc && f._uc.form) d = Math.round(d * UC.CHAOS_K); if (fighters.includes(e)) e.takeDamage(d, f); else if (typeof _summonTakeDamage === 'function') _summonTakeDamage(e, d, f); }
function _ucSoftStun(e, n) { if (fighters.includes(e) && !(typeof _ccImmune === 'function' && _ccImmune(e))) e.stun = Math.max(e.stun || 0, n); }
function _ucSet(B, pose, n) { B.pose = pose; B.poseT = n; }
function _ucFace(B, dx) { if (Math.abs(dx) > 0.5) B.fl = dx < 0; }

// ───────── TICK từng con (gọi trong _updateCore)
function _ucTick(f) { const B = _ucS(f);
  if (f.dead) { B.act = null; return; }
  if (f._entryTimer > 0) return;
  if (B.poseT > 0) B.poseT--; if (B.inkT > 0) B.inkT--;
  if (_ucGone(f)) f.stun = 0;   // đã tan thành mực: không còn thân để choáng
  const cc = (typeof _hardCC === 'function' && _hardCC(f)) || (f.stun || 0) > 0 || (typeof battleFreezeTimer !== 'undefined' && battleFreezeTimer > 0);
  if (B.ph === 'chaos' && !B.form && f.hp > 0 && f.hp <= f.maxHp * UC.CHAOS_HP && !cc && !(B.act && B.act.k === 'crash') && !(typeof koWinner !== 'undefined' && koWinner)) { B.ph = 'ink'; B.t = 0; B.act = null; B.pose = null; }   // nửa máu → chaos (đang CRASHOUT thì đánh nốt)
  if (B.ph !== 'chaos') { if (!cc) _ucOpen(f, B); return; }
  B.t++;
  if (cc) { if (typeof _hardCC === 'function' && _hardCC(f)) B.act = null; return; }
  if (B.howl > 0 && B.form) B.howl--; if (B.crash > 0) B.crash--; if (B.hit > 0) B.hit--;
  if (typeof koWinner !== 'undefined' && koWinner) { B.act = null; if (B.S0 && _ucWon(f)) { const foot = f.y + f.size; f.size = B.S0; f.y = foot - f.size; B.S0 = 0; } return; }   // thắng → Chill Guy, về cỡ cũ
  if (B.act) { (B.act.k === 'howl' ? _ucHowlStep : _ucCrashStep)(f, B); return; }
  const e = _ucTarget(f); if (!e) return;
  _ucFace(B, e.x - f.x);
  // ⛔ (anh 23/12) dạng thường KHÔNG được lao về địch, chỉ CHAOS mới lao: không tốc biến, không áp sát; CRASHOUT chỉ nổ khi địch đã ở trong tầm tay, đứng tại chỗ mà đánh
  if (!B.form && B.crash <= 0 && Math.hypot(e.x - f.x, e.y - f.y) - _ucReach(f, e) < MELEE_REACH) { B.crash = _ucT(UC.CRASH_S); B.act = { k: 'crash', ph: 'flurry', still: true, t: 0, e, n: 0, x0: f.x, y0: f.y }; ucFx.push({ k: 'say', f, text: 'CRASHOUT!', t: 0, T: _ucT(0.95), big: true }); return; }
  if (B.form && B.crash <= 0) { B.crash = _ucT(UC.CRASH_S); B.howl = Math.max(B.howl, _ucT(1.4)); B.act = { k: 'crash', ph: 'rush', t: 0, e, n: 0, x0: f.x, y0: f.y }; playSample('uc_dash', 0.8); return; }
  if (B.form && B.howl <= 0) { _ucHowl(f, B, e); return; }
  // cào cận chiến
  if (B.hit <= 0 && Math.hypot(e.x - f.x, e.y - f.y) - _ucReach(f, e) < MELEE_REACH) { B.hit = _ucT(UC.HIT_S); B.n++;
    _ucStrike(f, B, e, UC.HIT, B.n % 2 ? 'PUNCH' : 'CLAW', 9, false); }
}
// 1 đòn trúng: dáng + dame + mực bắn + tiếng
function _ucStrike(f, B, e, dmg, pose, hold, big) { const a = Math.atan2(e.y - f.y, e.x - f.x); B.a = a; _ucFace(B, e.x - f.x); _ucSet(B, pose, hold);
  _ucDmg(f, e, dmg); B.sn = (B.sn || 0) + 1; const s = e.size || 20;
  const cl = !!B.form; if (cl) ucFx.push({ k: 'slash', x: e.x, y: e.y, a: a + [0.45, -0.45, 0.95, -0.85][B.sn % 4], fy: B.sn % 2 ? 1 : -1, R: s * (big ? 2.3 : 1.7), t: 0, T: big ? 19 : 14 });   // 🐾 (anh 23/12) chaos: đòn NÀO cũng ra vết cào nhọn
  if (!cl || big) _ucSplat(e.x - Math.cos(a) * s * 0.35, e.y - Math.sin(a) * s * 0.35, a, s * (big ? 2.7 : 1.5), B.sn, big);
  playSample('uc_hit' + (1 + B.sn % 3), big ? 0.9 : 0.62); addShake(big ? 9 : 3, big ? 7 : 5); }

function _ucSplat(x, y, a, R, n, big) { ucFx.push({ k: 'splat', im: 'SPLAT' + (big ? 3 : 1 + n % 2), x, y, a, fy: n % 2 ? 1 : -1, R, t: 0, T: big ? 16 : 10, big }); }
// DẬM ĐẤT biến hình (dùng cho cả 2 lần)
function _ucStomp(f, B) {
  B.ph = 'roar'; B.t = 0; const s = f.size, gy = f.y + s * 0.85;
    _fdAdd('pit', f.x, gy, s * 1.25, (tick * 31 + 7) >>> 0); addShake(15, 13); playSample('uc_stomp', 1.0);
    ucFx.push({ k: 'spike', x: f.x, y: gy, t: 0, T: 15, sd: 3 }); ucFx.push({ k: 'ring', x: f.x, y: gy, R: s * 4.6, t: 0, T: 34 }); if (!B.form) ucFx.push({ k: 'say', f, text: "HE'S NOT CHILL ANYMORE", t: 0, T: _ucT(1.15) });
    for (let i = 0; i < 12; i++) { const a = -Math.PI * (0.06 + 0.88 * _ucH(i + 1)), v = (2.2 + 3.4 * _ucH(i + 30)) * _ucU(); ucFx.push({ k: 'rock', i, x: f.x + Math.cos(a) * s * 0.7, y: gy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: _ucH(i + 60) * 6, vr: (_ucH(i + 90) - 0.5) * 0.4, sz: (8 + 10 * _ucH(i + 12)) * _ucU(), t: 0, T: 40 }); }
    for (const o of _ucFoes(f)) { _ucDmg(f, o, UC.QUAKE); _ucSoftStun(o, _ucT(UC.QUAKE_STUN_S)); }
}
// 😎 → 🦶 → 🐺 mở trận · nửa máu: bóng mực → dậm lần 2
function _ucOpen(f, B) { B.t++; f.vx = f.vy = 0; const e = _ucTarget(f); if (e) _ucFace(B, e.x - f.x);
  if (B.ph === 'chill') { if (B.t === 1) playSample('uc_chill', 1.0); if (B.t >= _ucT(UC.CHILL_S)) { B.ph = 'knee'; B.t = 0; playSample('uc_scratch', 0.7); } return; }
  if (B.ph === 'knee') { if (B.t < _ucT(UC.KNEE_S)) return;
    _ucStomp(f, B); return; }
  if (B.ph === 'ink') { if (B.t >= _ucT(UC.INK_S)) { B.form = 1; B.S0 = f.size; f.topSpeed *= UC.CHAOS_SPD; B.howl = _ucT(UC.HOWL_FIRST_S); B.crash = Math.max(_ucT(3.8), Math.min(B.crash, _ucT(5))); _ucStomp(f, B); } return; }
  if (B.ph === 'roar' && B.form && B.t <= _ucT(UC.GROW_S)) { const k = B.t / _ucT(UC.GROW_S), c = k - 1, z = 1 + 2.2 * c * c * c + 1.2 * c * c;   // lớn vọt lên rồi khựng về đúng cỡ (vọt quá đà nhẹ), chân giữ nguyên chỗ
    const S = B.S0 * (1 + (UC.CHAOS_SIZE - 1) * z), foot = f.y + f.size; f.size = S; [f.x, f.y] = _ucClamp(f, f.x, foot - S); }
  if (B.ph === 'roar' && B.t >= _ucT(UC.ROAR_S)) { B.ph = 'chaos'; B.t = 0; if (!B.form) f.topSpeed *= UC.SPD; } }

// 🌕 HÚ → TAN BIẾN → 3 NHÁT CÀO (anh 23/12, chỉ CHAOS, mỗi 5s, trọn chiêu ~2.3s): ngửa cổ hú, địch bị GHIM tại chỗ + hoảng sợ → thân tan thành mực → 3 bóng mờ cắt qua địch từ 3 hướng, mỗi nhát đúng 75 dame → hiện lại ĐÚNG CHỖ CŨ.
// f.x, f.y không hề đổi suốt chiêu (thanh máu đứng yên); lúc đã tan thì không gì đánh trúng (_ucGone).
function _ucGone(f) { const A = f && f._uc && f._uc.act; return !!(A && A.k === 'howl' && (A.ph === 'cut' || (A.ph === 'out' && A.t > 4))); }
function _ucHowl(f, B, e) { B.howl = _ucT(UC.HOWL_S); B.crash = Math.max(B.crash, _ucT(UC.HOWL_T + UC.OUT_T + UC.CUT_T * 3 + UC.BACK_T + 0.5)); B.act = { k: 'howl', ph: 'howl', t: 0, e, n: 0 }; _ucFace(B, e.x - f.x); B.a = Math.atan2(e.y - f.y, e.x - f.x); B.pose = null; B.poseT = 0;
  playSample('uc_howl', 1.0); ucFx.push({ k: 'wail', f, t: 0, T: _ucT(UC.HOWL_T) });
  if (fighters.includes(e) && !(typeof _ccImmune === 'function' && _ccImmune(e))) e._ucFear = { own: f, x: e.x, y: e.y, t: 0 }; }
function _ucHowlStep(f, B) { const A = B.act, e = A.e; A.t++; f.vx = f.vy = 0; const go = ph => { A.ph = ph; A.t = 0; }, ok = _ucFoeOk(e, f);
  if (A.ph === 'howl') { if (A.t % 7 === 1) addShake(3, 4); if (!ok) { B.act = null; return; } if (A.t >= _ucT(UC.HOWL_T)) { go('out'); playSample('uc_dash', 0.7); } return; }
  if (A.ph === 'out') { if (A.t >= _ucT(UC.OUT_T)) go('cut'); return; }
  if (A.ph === 'cut') { const N = _ucT(UC.CUT_T); if (!ok && A.t === 1) { go('back'); return; }
    if (A.t === 1) { const a = [0.42, Math.PI - 0.55, -1.25][A.n % 3] * (B.fl ? -1 : 1) + (B.fl ? Math.PI : 0), R = (e.size || 20) * 1.2 + f.size * 1.9; A.a = a;   // bóng lao chéo qua người địch: trái → phải, phải → trái, dưới → trên
      ucFx.push({ k: 'ghost', x0: e.x - Math.cos(a) * R, y0: e.y - Math.sin(a) * R, x1: e.x + Math.cos(a) * R, y1: e.y + Math.sin(a) * R, a, s: f.size, n: A.n, t: 0, T: 17 }); playSample('uc_dash', 0.75); }
    if (A.t === 5 && ok) { const s = e.size || 20; B.sn = (B.sn || 0) + 1; ucFx.push({ k: 'slash', x: e.x, y: e.y, a: A.a + (A.n % 2 ? 0.5 : -0.5), fy: A.n % 2 ? 1 : -1, R: s * 2.15, t: 0, T: 20 }); _ucSplat(e.x, e.y, A.a, s * 1.9, B.sn, false);
      if (fighters.includes(e)) e.takeDamage(UC.CUT, f); else if (typeof _summonTakeDamage === 'function') _summonTakeDamage(e, UC.CUT, f); playSample('uc_hit' + (1 + A.n % 3), 0.9); addShake(9, 7); }   // đúng 75, không nhân dame chaos
    if (A.t >= N) { A.n++; go(A.n >= 3 ? 'back' : 'cut'); if (A.n >= 3 && e._ucFear) e._ucFear = null; } return; }
  if (A.t === 1 && e && e._ucFear) e._ucFear = null; if (e && ok) _ucFace(B, e.x - f.x);
  if (A.t >= _ucT(UC.BACK_T)) B.act = null; }

// 😤 CRASHOUT: áp sát → 9 đòn dồn dập → cú đá văng vào tường
function _ucCrashStep(f, B) { const A = B.act, e = A.e; A.t++; f.vx = f.vy = 0;
  if (!_ucFoeOk(e, f)) { B.act = null; return; }
  const want = _ucReach(f, e) * 0.86, bx = _ucBox(f);   // luôn áp vào BÊN CẠNH địch (trái / phải, bên nào còn chỗ) → nắm đấm vào đúng người, không bị địch che
  if (A.sd == null) A.sd = f.x >= e.x ? 1 : -1; if (e.x + A.sd * want > bx.x1 + 2) A.sd = -1; else if (e.x + A.sd * want < bx.x0 - 2) A.sd = 1;
  const px = e.x + A.sd * want, dx = px - f.x, dy = e.y - f.y, d = Math.hypot(dx, dy); B.a = Math.atan2(e.y - f.y, e.x - f.x); _ucFace(B, e.x - f.x);   // lúc lao cũng luôn chĩa vào địch (trước: theo chỗ đáp cạnh địch → gần tới nơi thì chúi lung tung)
  const go = sp => { if (A.still) return; const k = Math.min(sp * _ucU(), d); if (d < 0.5) return; const [x, y] = _ucClamp(f, f.x + dx / d * k, f.y + dy / d * k); f.x = x; f.y = y; };
  if (A.ph === 'rush') { _ucSet(B, 'DASH', 2); go(15);
    if (d <= 3 || A.t > _ucT(0.5)) { ucFx.push({ k: 'line', x0: A.x0, y0: A.y0, x1: f.x, y1: f.y, t: 0, T: 18, w: f.size * 0.16, sd: tick | 0 }); ucFx.push({ k: 'say', f, text: 'CRASHOUT!', t: 0, T: _ucT(0.95), big: true }); A.ph = 'flurry'; A.t = 0; } return; }
  if (A.ph === 'flurry') { go(9); _ucSoftStun(e, UC.FLURRY_EVERY + 5);
    if (A.t % UC.FLURRY_EVERY === 1) { _ucStrike(f, B, e, UC.FLURRY, ['PUNCH', 'CLAW', 'PUNCH', 'KICK'][A.n % 4], UC.FLURRY_EVERY + 1, false); e._hrM = 0; if (++A.n >= UC.FLURRY_N) { A.ph = 'wind'; A.t = 0; } } return; }
  if (A.ph === 'wind') { go(9); _ucSoftStun(e, 8); if (A.t === 5) _ucSet(B, 'IDLE', 6); if (A.t < 10) return;
    const a = B.a; _ucStrike(f, B, e, UC.KICK, 'KICK', 20, true); playSample('uc_fin', 1.0); B.inkT = 6; ucFx.push({ k: 'spike', x: e.x, y: e.y, t: 0, T: 11, sd: 9 });
    _ucLaunch(f, e, a); B.act = null; } }
// địch bị đá bay (khống chế cứng, tối đa ~0.5s) → đập tường
function _ucLaunch(f, e, a) { if (e.dead || e.hp <= 0) return;
  const imm = !fighters.includes(e) || (typeof _ccImmune === 'function' && _ccImmune(e)) || HR_IMMUNE.has(e.type) || (typeof _hardCC === 'function' && _hardCC(e)) || (typeof bossCtx !== 'undefined' && bossCtx) || (e.type === 'gigachad' && _gcBig(e)) || e._gt || e._tg;
  if (imm) { _ucDmg(f, e, UC.WALL); return; }   // con không đẩy được: ăn thẳng phần dame tường
  e._ucFly = { own: f, a, t: 0, dir: Math.cos(a) >= 0 ? 1 : -1 }; e.vx = e.vy = 0; }

// ───────── THẾ GIỚI (mỗi bước, trước _bounceFighters)
function _ucWorldTick() {
  for (let i = ucFx.length - 1; i >= 0; i--) { const q = ucFx[i]; if (q.k === 'rock') { q.x += q.vx; q.y += q.vy; q.vy += 0.28 * _ucU(); q.r += q.vr; } if (++q.t >= q.T) ucFx.splice(i, 1); }
  for (const v of fighters) { const F = v._ucFear; if (!F) continue; const A = F.own && F.own._uc && F.own._uc.act; F.t++;   // 😱 bị tiếng hú ghim: khống chế cứng tới hết nhát cào thứ 3
    if (v.dead || v.hp <= 0 || !F.own || F.own.dead || !A || A.k !== 'howl' || A.e !== v || F.t > _ucT(2.6)) { v._ucFear = null; continue; }
    v.x = F.x; v.y = F.y; v.vx = v.vy = 0; v.stun = Math.max(v.stun || 0, 2); }
  for (const v of fighters) { const F = v._ucFly; if (!F) continue; if (v.dead || v.hp <= 0) { v._ucFly = null; continue; }
    F.t++; v.vx = v.vy = 0; v.stun = Math.max(v.stun || 0, 4); const m = (v.size || 20) * 0.95, sp = UC.FLY_SPD * _ucU(); v.x += Math.cos(F.a) * sp; v.y += Math.sin(F.a) * sp;
    const L = v.x < m, R = v.x > W - m, T = v.y < m, Bt = v.y > H - m;
    if (L || R || T || Bt || F.t > _ucT(0.55)) { v.x = Math.max(m, Math.min(W - m, v.x)); v.y = Math.max(m, Math.min(H - m, v.y)); v._ucFly = null;
      if (L || R || T || Bt) { const side = L ? 'l' : R ? 'r' : T ? 't' : 'b', N = GC_EDGE_N, i = Math.max(0, Math.min(N - 1, Math.floor((L || R ? v.y / H : v.x / W) * N)));
        _gcEdgeBreak(side, i, F.own); addShake(11, 9); playSample('se_wall_break', 0.6, 0.6); _ucDmg(F.own, v, UC.WALL); _ucSoftStun(v, _ucT(0.35));
        _ucSplat(v.x + Math.cos(F.a) * m * 0.8, v.y + Math.sin(F.a) * m * 0.8, F.a + Math.PI, (v.size || 20) * 2.9, 3, true); } } } }

// game hỏi: đang tự lo vị trí? → bỏ qua đi lại thường
function _ucFront(f) { const B = f._uc; return !!(B && !f.dead && (B.act || B.poseT > 0 || B.ph === 'ink' || B.ph === 'roar')); }
function _ucMove(f) { const B = _ucS(f); if (f._entryTimer > 0) return false; return B.ph !== 'chaos' || !!B.act; }
// CHAOS: áp sát địch, không lượn vòng (dạng thường đi lại như meme khác)
function _ucSteer(f) { const B = f._uc, e = B && B.form && B.ph === 'chaos' ? _ucTarget(f) : null; if (!e || (f.stun || 0) > 0 || _hitMul(f) > 1.2) return;
  const a = Math.atan2(e.y - f.y, e.x - f.x), d = Math.hypot(e.x - f.x, e.y - f.y), v = (f.topSpeed || 3) * (d < _ucReach(f, e) * 1.05 ? 0.35 : 0.9); f.vx += (Math.cos(a) * v - f.vx) * 0.12; f.vy += (Math.sin(a) * v - f.vy) * 0.12; f._lastAngle = a; }

// ───────── KHUNG + DÁNG
function _ucWon(f) { if (typeof koWinner === 'undefined' || koWinner !== f) return false; const B = f._uc; if (!B.winT) B.winT = performance.now(); return performance.now() - B.winT > 550; }
function _ucKey(f) { const B = f._uc; if (!B || B.ph === 'chill') return 'CHILL'; if (B.ph === 'knee') return B.t > _ucT(UC.KNEE_S) - 4 ? 'KNEE_INK' : 'KNEE'; if (B.ph === 'ink') return 'U_IDLE_INK'; if (_ucWon(f)) return 'CHILL';
  const D = k => B.form ? k : UC_U[k]; if (B.ph === 'roar') return D('ROAR') + (B.t < 7 ? '_INK' : ''); return D(B.poseT > 0 && B.pose ? B.pose : 'IDLE'); }   // vừa biến: chớp bóng mực mắt trắng
function _ucFrame(f) { if (typeof _ukOn === 'function' && _ukOn(f)) return _ukFrame(f); if (_ucGone(f)) return UC_BLANK || (UC_BLANK = Object.assign(_rgCanvas(960, 700), { _ucv: true })); if (typeof _urOn === 'function' && _urOn(f)) return _urFrame(f); const im = UC_IMG[_ucKey(f)]; return _ucOk(im) ? im : UC_IMG.CHILL; }
let UC_BLANK = null;
function _ucTop(f) { const B = f._uc; if (!B || !B.form || _ucWon(f)) return 0.385; const R = B.crig; if (!R) return 0.405; if (R.tpT !== tick) { R.tpT = tick; const w = 0.405 + (R.oy || 0) / 700 + (B.act && B.act.k === 'howl' ? 0.035 : 0); R.tp = R.tp == null ? w : R.tp + (w - R.tp) * (w > R.tp ? 0.3 : 0.03); } return R.tp; }   // đỉnh thân (phần của chiều cao khung) → thanh máu (chaos vươn cao thì lên nhanh, xuống chậm cho khỏi giật)
// [scaleX, scaleY, offX, offY, rotation]
function _ucPose(f) { if (typeof _hardCC === 'function' && _hardCC(f)) return f._ucLast || null; return (f._ucLast = _ucPose0(f)); }
function _ucPose0(f) { const B = f._uc; if (!B) return null; const fc = B.fl ? -1 : 1, s = f.size, now = performance.now() / 1000;
  if (B.ph === 'chill') return [1, 1 + 0.012 * Math.sin(now * 5), 0, 0, 0];
  if (B.ph === 'knee') { const k = B.t / _ucT(UC.KNEE_S); return [1 - 0.03 * k, 1 + 0.05 * k, -fc * s * 0.05 * k, -s * 0.10 * k, -0.09 * fc * k]; }
  if (B.ph === 'ink') return [1, 1, (B.t % 4 < 2 ? 1 : -1) * s * 0.03, 0, 0];
  if (B.ph === 'roar') { const k = Math.exp(-B.t / 7); return [1 + 0.14 * k, 1 - 0.12 * k, B.t < 26 ? (B.t % 4 < 2 ? 1 : -1) * s * 0.025 : 0, s * 0.10 * k, 0]; }
  if (_ucWon(f)) return [1, 1 + 0.012 * Math.sin(now * 5), 0, 0, 0];
  if (typeof _urOn === 'function' && _urOn(f)) { const k = B.poseT > 0 && B.pose && B.pose !== 'IDLE' ? Math.min(1, B.poseT / 6) : 0; return [1, 1, Math.cos(B.a) * s * 0.18 * k, Math.sin(B.a) * s * 0.18 * k, _urTilt(B) * k]; }   // 🦴 gắn khớp: người tự nghiêng / vươn trong khung, ở đây chỉ dồn nhẹ về phía địch
  const oy = typeof _ukOn === 'function' && _ukOn(f) ? (_ukFrame(f), -((B.crig && B.crig.oy) || 0) * s * 2 * UC_VIS * (typeof _visK === 'function' ? _visK() : 1) / 960) : 0;   // rướn cao lúc hú: hình vẽ thấp xuống trong khung cho khỏi cụt mõm → kéo lên lại, chân đứng yên
  if (typeof _ukOn === 'function' && _ukOn(f) && B.pose !== 'DASH') { const k = B.poseT > 0 && B.pose && B.pose !== 'IDLE' ? Math.min(1, B.poseT / 6) : 0; return [1, 1, Math.cos(B.a) * s * 0.16 * k, Math.sin(B.a) * s * 0.16 * k + oy, _ukTilt(B) * k]; }
  const lean = (max, k = 1) => { let r = B.fl ? B.a - Math.PI : B.a; r = Math.atan2(Math.sin(r), Math.cos(r)); return Math.max(-max, Math.min(max, r)) * k; };
  if (B.poseT > 0 && B.pose === 'DASH') return [1.1, 0.92, 0, oy, lean(1.0)];
  if (B.poseT > 0 && B.pose !== 'IDLE') { const k = Math.min(1, B.poseT / 6); return [1 + 0.05 * k, 1 - 0.04 * k, Math.cos(B.a) * s * 0.22 * k, Math.sin(B.a) * s * 0.22 * k, lean(0.6, 0.8)]; }
  return [1, 1 + 0.018 * Math.sin(now * 9), 0, 0, 0]; }
// 🤕 địch đang bị đá bay: ngả người ra sau (góc cố định — khống chế cứng, thân đứng 1 khung)
// 😱 run lẩy bẩy vì hoảng (chỉ xê cả ảnh qua lại rất nhẹ, ảnh vẫn đứng 1 khung)
function _ucFearX(o) { return o._ucFear ? (o._ucFear.t % 4 < 2 ? 1 : -1) * (o.size || 20) * 0.022 : 0; }
function _ucFlyRot(o) { return o._ucFly ? o._ucFly.dir * 0.55 : 0; }

// ───────── VẼ: LỚP MẶT SÀN — gai trắng viền đỏ toả trên nền mực (khung chớp lúc dậm trong phim)
function _ucDrawFloor() { for (const q of ucFx) { if (q.k !== 'spike') continue; const k = q.t / q.T, u = _ucU(), al = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4, R = Math.hypot(W, H);
    ctx.save(); ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(0, 0, W, H, FLOOR_R * u); else ctx.rect(0, 0, W, H); ctx.clip(); ctx.globalAlpha *= al; ctx.fillStyle = '#0a090c'; ctx.fillRect(0, 0, W, H);
    const N = 15, st = Math.floor(q.t / 3); for (let pass = 0; pass < 2; pass++) { ctx.fillStyle = pass ? '#ffffff' : '#d3142a';
      for (let i = 0; i < N; i++) { const a = (i + 0.7 * _ucH(i * 3 + q.sd + st * 17)) / N * Math.PI * 2, L = R * (0.22 + 0.55 * _ucH(i * 7 + q.sd + st * 29)) * (0.55 + 0.6 * Math.min(1, k * 3)), hw = (0.035 + 0.05 * _ucH(i * 11 + q.sd + st)) * (pass ? 1 : 1.35), r1 = L * (pass ? 0.94 : 1.03);
        ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x + Math.cos(a - hw) * r1 * 0.55, q.y + Math.sin(a - hw) * r1 * 0.55); ctx.lineTo(q.x + Math.cos(a) * r1, q.y + Math.sin(a) * r1); ctx.lineTo(q.x + Math.cos(a + hw) * r1 * 0.55, q.y + Math.sin(a + hw) * r1 * 0.55); ctx.closePath(); ctx.fill(); } }
    ctx.restore(); } }
// LỚP DƯỚI meme: vạch lao mỏng như dao cạo (đuôi tan dần đuổi theo đầu) · nét mực toả quanh chỗ dậm
function _ucDrawUnder() {
  for (const q of ucFx) { const k = q.t / q.T;
    if (q.k === 'ring' && _ucOk(UC_FXI.RING)) { const im = UC_FXI.RING, z = q.R * (0.55 + 0.45 * (1 - Math.pow(1 - Math.min(1, k * 2.4), 3))), h = z * im.naturalHeight / im.naturalWidth; ctx.save(); ctx.globalAlpha *= k > 0.55 ? (1 - k) / 0.45 : 1; ctx.drawImage(im, q.x - z / 2, q.y - h / 2, z, h); ctx.restore(); }
    if (q.k === 'line' && _ucOk(UC_FXI.LINE)) { const im = UC_FXI.LINE, iw = im.naturalWidth, ih = im.naturalHeight, dx = q.x1 - q.x0, dy = q.y1 - q.y0, L = Math.hypot(dx, dy) || 1, tl = Math.max(0, Math.min(0.985, Math.pow(Math.max(0, (k - 0.25) / 0.75), 1.4))), hh = q.w * 4.6 * (1 - 0.45 * k);
      ctx.save(); ctx.translate(q.x0, q.y0); ctx.rotate(Math.atan2(dy, dx)); if (q.sd % 2) ctx.scale(1, -1); ctx.drawImage(im, iw * tl, 0, iw * (1 - tl), ih, L * tl, -hh / 2, L * (1 - tl), hh); ctx.restore(); } } }
// LỚP TRÊN meme: vệt vuốt · mực bắn theo hướng đòn · đá văng · chữ
function _ucDrawOver() { const u = _ucU();
  for (const q of ucFx) { const k = q.t / q.T;
    if (q.k === 'slash' && _ucOk(UC_FXI.SLASH)) { const im = UC_FXI.SLASH, n = im.naturalWidth, z = q.R * 2, h1 = Math.min(1, (q.t + 1) / 4), t0 = Math.max(0, (k - 0.5) / 0.5), y0 = t0 * t0;   // quét xuống trong 4 bước, rồi tan từ đầu nhát
      if (h1 > y0) { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.scale(1, q.fy); ctx.drawImage(im, 0, n * y0, n, n * (h1 - y0), -z * 0.47, -z / 2 + z * y0, z, z * (h1 - y0)); ctx.restore(); } }
    else if (q.k === 'splat' && _ucOk(UC_FXI[q.im])) { const im = UC_FXI[q.im], z = q.R * (0.62 + 0.38 * (1 - Math.pow(1 - Math.min(1, k * 2.2), 3))) * (480 / 330), cx = 150 / 480, th = k > 0.45 ? 1 - (k - 0.45) / 0.55 : 1;   // nở nhanh rồi co mảnh lại (không mờ dần kiểu khói)
      ctx.save(); ctx.translate(q.x + Math.cos(q.a) * q.R * 0.35 * (1 - th), q.y + Math.sin(q.a) * q.R * 0.35 * (1 - th)); ctx.rotate(q.a); ctx.scale(1, q.fy * Math.max(0.02, th)); ctx.globalAlpha *= Math.min(1, th * 2.2); ctx.drawImage(im, -z * cx, -z / 2, z, z); ctx.restore(); }
    else if (q.k === 'ghost') _ukGhostDraw(q);
    else if (q.k === 'wail' && _ucOk(UC_FXI.LINE)) { const V = q.f._bodyVis, R = q.f._uc.crig; if (!V || !R || !R.mo || !(q.f._uc.act && q.f._uc.act.k === 'howl')) continue; const fl = q.f._uc.fl ? -1 : 1, x = V.x + (R.mo[0] / 960 - 0.5) * V.w * fl, y = V.y + (R.mo[1] / 700 - 0.5) * V.h, st = Math.floor(q.t / 4), a0 = fl > 0 ? R.mo[2] : Math.PI - R.mo[2];   // tiếng hú: vạch mực nhọn bật ra khỏi miệng
      if (q.t < 9) continue; for (let i = 0; i < 5; i++) { const a = a0 + (i - 2) * 0.27 + (_ucH(i * 5 + st) - 0.5) * 0.12, r0 = q.f.size * (0.22 + 0.16 * _ucH(i + st * 3)), L = q.f.size * (0.42 + 0.42 * _ucH(i * 3 + st * 7)), h = L * 0.13; ctx.save(); ctx.translate(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.rotate(a); ctx.drawImage(UC_FXI.LINE, 0, -h / 2, L, h); ctx.restore(); } }
    else if (q.k === 'rock') _fdChunk('floor', q.i, q.x, q.y, q.sz, q.r, k > 0.75 ? (1 - k) / 0.25 : 1);
    else if (q.k === 'say' && q.f && !q.f.dead) { const f = q.f, pop = q.t < 5 ? 1.35 - 0.07 * q.t : 1, sz = (q.big ? 27 : 21) * u * pop; ctx.save(); ctx.font = `${Math.round(sz)}px Anton, Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const tw = ctx.measureText(q.text).width / 2 + 6 * u;
      const x = Math.max(tw, Math.min(W - tw, f.x)) + (_ucH(Math.floor(q.t / 3)) - 0.5) * 2.4 * u, y = Math.min(H - 14 * u, ((V => V ? V.y + Math.abs(V.h) * 0.36 : f.y + f.size * 1.5)(f._bodyVis)) + 14 * u) + (_ucH(Math.floor(q.t / 3) + 40) - 0.5) * 2 * u; ctx.globalAlpha *= k > 0.8 ? (1 - k) / 0.2 : 1;
      ctx.lineWidth = sz * 0.26; ctx.strokeStyle = '#0a090c'; ctx.strokeText(q.text, x, y); ctx.fillStyle = q.big ? '#ff2b3d' : '#ffffff'; ctx.fillText(q.text, x, y); ctx.restore(); } }
  for (const o of fighters) { const F = o._ucFear, V = o._bodyVis; if (!F || !V || o.dead) continue; const w = Math.abs(V.w), h = Math.abs(V.h), k = Math.min(1, F.t / 10), top = V.y - Math.min(h / 2, o._visHalf || h / 2), s = o.size || 20;   // 😱 hoảng sợ kiểu manga: vạch tối sầm trên trán + mồ hôi lạnh
    ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const q = (i + 0.5) / 9 * 2 - 1, x = V.x + q * Math.min(w * 0.26, s * 0.62), y0 = top + s * (0.10 + 0.26 * q * q), L = s * (0.34 + 0.30 * _ucH(i + 3)) * k; ctx.strokeStyle = 'rgba(38,22,84,0.78)'; ctx.lineWidth = s * 0.045; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + L); ctx.stroke(); }
    for (let i = 0; i < 4; i++) { const p = ((F.t + i * 9) % 34) / 34, sd = i % 2 ? 1 : -1, x = V.x + sd * s * (0.62 + 0.34 * p), y = top + s * (0.42 + 0.16 * i) - s * 0.30 * Math.sin(p * Math.PI) + s * 0.55 * p * p, r = s * 0.085 * (1 - 0.35 * p); ctx.globalAlpha = Math.min(1, (1 - p) * 3) * k; ctx.fillStyle = '#d9f3ff'; ctx.strokeStyle = '#101424'; ctx.lineWidth = s * 0.03; ctx.beginPath(); ctx.moveTo(x - sd * r * 0.4, y - r * 2.1); ctx.quadraticCurveTo(x + r * 1.25, y - r * 0.2, x, y + r); ctx.quadraticCurveTo(x - r * 1.25, y - r * 0.2, x - sd * r * 0.4, y - r * 2.1); ctx.fill(); ctx.stroke(); }
    ctx.restore(); } }
