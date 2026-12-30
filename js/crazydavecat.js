// 🍳 ===== CRAZY DAVE CAT — "Lord, I'm 1 in disguise" (anh 23/12) — khối CDV_* / _cdv* =====
// Mèo đội nồi (ẢNH GỐC anh gửi, chỉ tách nền + làm nét). Cơ chế anh tả, giống Battle Cat: nhặt MẶT TRỜI → mua CÂY, mỗi cây 1 lần / trận.
//   • Mặt trời rơi mỗi 2s, 1 mặt trời = 50. Nhặt đủ 2 lượt thì lượt sau rơi GẤP ĐÔI: 1, 1, 2, 2, 4, 4, 8 (trần 8).
//   • 7 cây PvZ GỐC (anh 23/12 "xài cây gốc đi m", thay bộ tự vẽ): yam = Potato Mine · durian = Wall-nut · okra = Peashooter · radish = Snow Pea · lotus = Gatling Pea · dragon = Winter Melon · nuke = Doom-shroom (khoá k giữ tên cũ).
//     Ảnh = hoạt cảnh thật PvZ2 (dữ liệu DragonBones của trang almanac Gzh0821/pvzg_site) dựng thành lưới khung bằng tools/x/pvz/.
//   • NẤM NỔ 750 dame cả sân, sàn vỡ chỉ còn mảng giữa ~60% diện tích tới hết trận.
// Đồng hồ = bước logic (_egTps()). Phần VẼ không dùng Math.random. Nạp TRƯỚC game.js → đồ của game chỉ gọi BÊN TRONG hàm.
const CDV = { SUN_S: 2, SUN_FIRST_S: 0.8, SUN_VAL: 50, WAVE_MAX: 8, FALL_S: 0.42, MAGNET_S: 0.7, BUY_S: 0.45, TOSS_S: 0.26,
  BONK: 12, BONK_S: 0.9, SLOW_S: 1.5,
  YAM_ARM_S: 3, YAM: 200, YAM_STUN_S: 1, OKRA: 24, OKRA_S: 0.95, ICE: 20, ICE_S: 1.15, LOTUS: 13, LOTUS_N: 6, LOTUS_S: 1.5, LOTUS_GAP: 4, FRUIT: 90, FRUIT_S: 2, FRUIT_AIR_S: 0.5,
  FUSE_S: 1.2, NUKE: 750, ISLE: 0.60 };
const CDV_PLANTS = [   // theo thứ tự mua · c = ô đầu của cây (cũng là hình thẻ) · v = phóng ô cho thân cao bằng nhau · sz = cỡ so với Dave
  { k: 'yam', name: 'POTATO MINE', price: 25, hp: 200, sz: 0.62, c: 62, v: 1.15 },
  { k: 'durian', name: 'WALL-NUT', price: 75, hp: 500, sz: 0.95, c: 49, v: 1.03 },
  { k: 'okra', name: 'PEASHOOTER', price: 100, hp: 200, sz: 0.72, c: 0, v: 1.47 },
  { k: 'radish', name: 'SNOW PEA', price: 175, hp: 200, sz: 0.72, c: 12, v: 1.46 },
  { k: 'lotus', name: 'GATLING PEA', price: 450, hp: 200, sz: 0.88, c: 24, v: 1.18 },
  { k: 'dragon', name: 'WINTER MELON', price: 500, hp: 200, sz: 0.84, c: 36, v: 2.0 },
  { k: 'nuke', name: 'DOOM-SHROOM', price: 1600, hp: 200, sz: 0.95, c: 68, v: 1.5 } ];
const CDV_GAP = 0.6;   // khe hở tối thiểu giữa 2 cây (× cỡ Dave)
const CDV_K = Object.fromEntries(CDV_PLANTS.map(p => [p.k, p]));
const CDV_IMG = new Image(); CDV_IMG._noMask = true; CDV_IMG.src = 'assets/img/crazydavecat/CDV_PLANTS.webp'; CDV_IMG._frames = 86;   // lưới 8 cột, ô 320, chân cách đáy ô 6 · _frames để viền dán nhớ riêng từng ô
const CDV_MOC = 24, CDV_CELL = 320, CDV_COLS = 8, CDV_ICE_C = 78, CDV_MEL_C = 79, CDV_SUN_C = 80;
// 🎞️ ô ảnh theo việc cây đang làm (chỉ hình, đọc đồng hồ của cây, không đụng luật): đậu = 6 ô đứng + 3 ô hít + 3 ô phụt · dưa = 6 đứng + 3 ngả + 4 quật · óc chó = 3 nấc nứt × 3 · khoai = 1 vùi (chỉ quả đầu đỏ thò lên khỏi ụ đất, như PvZ gốc) + 8 mọc lên + 6 đứng (ô vùi / mọc dựng bằng tools/x/khoai-moc.py) · nấm = 10 ô phồng
function _cdvFr(c, D) { const n = (m, d) => (c.born / d | 0) % m, k = c.kind, a = c.act, w = c.cd > 0 && !_cdvOver() ? c.cd : 99;
  if (k === 'durian') return D.c + (c.hp > c.maxHp * 0.66 ? 0 : c.hp > c.maxHp * 0.33 ? 3 : 6) + n(3, 26);
  if (k === 'yam') { const g = c.born - _cdvT(CDV.YAM_ARM_S) + CDV_MOC; return g < 0 ? 58 : g < CDV_MOC ? [59, 60, 61, 81, 82, 83, 84, 85][g / 3 | 0] : 62 + n(6, 9); }
  if (k === 'nuke') return D.c + Math.min(9, c.born / _cdvT(CDV.FUSE_S) * 10 | 0);
  if (k === 'dragon') return a > 0 ? D.c + 9 + Math.min(3, (14 - a) / 3.5 | 0) : w <= 18 ? D.c + 8 - Math.min(2, w / 6.1 | 0) : D.c + n(6, 12);
  if (k === 'lotus' && a > 0) return D.c + 9 + (c.burst % 3);
  return a > 0 ? D.c + 9 + Math.min(2, (10 - a) / 3.4 | 0) : w <= 12 ? D.c + 8 - Math.min(2, w / 4.1 | 0) : D.c + n(6, 12); }
let cdvPlants = [], cdvBury = [], cdvSuns = [], cdvLobs = [], cdvFx = [], cdvToss = [], cdvIsle = null;
function _cdvReset() { cdvPlants = []; cdvBury = []; cdvSuns = []; cdvLobs = []; cdvFx = []; cdvToss = []; cdvIsle = null; }

const _cdvU = () => W / 480;
const _cdvT = s => Math.round(s * _egTps());
const _cdvH = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const _cdvImgOk = () => CDV_IMG.complete && CDV_IMG.naturalWidth > 0;
function _cdvS(f) { return f._cdv || (f._cdv = { sunT: _cdvT(CDV.SUN_FIRST_S), wave: 0, picked: 0, left: {}, bank: 0, used: 0, buy: 0, bonk: 0, pop: 0, sq: 0, log: '' }); }
function _cdvFoes(team) { const out = []; for (const o of fighters) if (o.team !== team && !o.dead && o.hp > 0 && !_sdGone(o)) out.push(o); for (const u of _summonFoes(team)) out.push(u); return out; }
function _cdvHit(o, d, src) { if (!o || o.dead || o.hp <= 0) return; if (fighters.includes(o)) o.takeDamage(d, src); else _summonTakeDamage(o, d, src); }
function _cdvOver() { return typeof koWinner !== 'undefined' && !!koWinner; }
// mảng sân luôn còn lại sau khi nấm nổ → cây CHỈ trồng trong đây ngay từ đầu (không cây nào rơi theo sàn)
function _cdvBox(m) { const b = cdvIsle ? cdvIsle.B : _cdvIsleBox(); return { x0: b.x0 + m, x1: b.x1 - m, y0: b.y0 + m, y1: b.y1 - m }; }
function _cdvIn(b, x, y) { return [b.x0 > b.x1 ? (b.x0 + b.x1) / 2 : Math.max(b.x0, Math.min(b.x1, x)), b.y0 > b.y1 ? (b.y0 + b.y1) / 2 : Math.max(b.y0, Math.min(b.y1, y))]; }

// ───────── DAVE (mỗi tick, trong _updateCore)
function _cdvCC(f) { return (f.stun || 0) > 0 || (typeof _hardCC === 'function' && _hardCC(f)); }
function _cdvTick(f) { const S = _cdvS(f); if (f.dead || f._entryTimer > 0) return;
  if (S.pop > 0) S.pop--; if (S.sq > 0) S.sq--; if (S.buy > 0) S.buy--; if (S.bonk > 0) S.bonk--;
  if (_cdvOver()) return;
  if (--S.sunT <= 0) { S.sunT = _cdvT(CDV.SUN_S); _cdvWave(f, S); }
  if (_cdvCC(f)) return;
  const nx = CDV_PLANTS.findIndex((p, i) => !(S.used & (1 << i)));
  if (nx >= 0 && S.buy <= 0 && S.bank >= CDV_PLANTS[nx].price) _cdvBuy(f, S, nx);
  if (S.bonk <= 0) for (const o of _cdvFoes(f.team)) { if (Math.hypot(o.x - f.x, o.y - f.y) >= f.size + (o.size || 20) + MELEE_REACH) continue;   // 🍳 chạm địch: gõ nồi
    S.bonk = _cdvT(CDV.BONK_S); S.sq = 10; S.ba = Math.atan2(o.y - f.y, o.x - f.x); _cdvHit(o, CDV.BONK, f); playSample('cdv_pot', 0.6); addShake(3, 4);
    cdvFx.push({ k: 'star', x: o.x - Math.cos(S.ba) * (o.size || 20) * 0.7, y: o.y - Math.sin(S.ba) * (o.size || 20) * 0.7, s: (o.size || 20) * 0.7, t: 0, T: 10, sd: tick % 97 }); break; } }
// ☀️ 1 lượt mặt trời: 2^(số lượt đã nhặt / 2) cái; nhiều hơn 4 thì gộp vào 4 hình to hơn cho gọn màn
function _cdvWave(f, S) { const n = Math.min(CDV.WAVE_MAX, Math.pow(2, Math.floor(S.picked / 2))), m = Math.min(4, n), id = ++S.wave, b = _cdvBox(14 * _cdvU()); S.left[id] = m; S.log += (S.log ? ',' : '') + n;
  const a0 = Math.random() * 6.283; for (let i = 0; i < m; i++) { const a = a0 + i / m * 6.283, r = f.size * (1.7 + 0.5 * (i % 2)), [x, y] = _cdvIn(b, f.x + Math.cos(a) * r, f.y + Math.sin(a) * r);
    cdvSuns.push({ f, id, x, y, ty: y, t: -i * 3, val: n * CDV.SUN_VAL / m, mul: n / m, fly: 0 }); } }
function _cdvBuy(f, S, i) { const D = CDV_PLANTS[i]; S.bank -= D.price; S.used |= 1 << i; S.buy = _cdvT(CDV.BUY_S); S.sq = 10; S.pop = 0;
  const [x, y] = _cdvSpot(f, D); cdvToss.push({ f, D, x0: f.x, y0: f.y, x, y, t: 0, T: _cdvT(CDV.TOSS_S) }); }
// 🌱 chỗ trồng: mìn chặn đường địch · óc chó đứng giữa · nấm giữa sân · cây bắn lùi sau lưng Dave
// (anh 23/12) các cây KHÔNG dính vào nhau: quét lưới cả mảng sân, chỉ lấy ô cách mọi cây khác ≥ CDV_GAP, chọn ô gần chỗ muốn trồng nhất
function _cdvSpot(f, D) { const e = _findClosestEnemy(f.team, f.x, f.y), sz = f.size * D.sz, b = _cdvBox(sz * 1.05), dx = e ? e.x - f.x : 1, dy = e ? e.y - f.y : 0, d = Math.hypot(dx, dy) || 1, need = f.size * CDV_GAP, N = 16;
  const w = D.k === 'nuke' ? [W / 2, H / 2] : D.k === 'yam' ? [f.x + dx * 0.55, f.y + dy * 0.55] : D.k === 'durian' ? [f.x + dx * 0.4, f.y + dy * 0.4] : [f.x - dx / d * f.size * 2, f.y - dy / d * f.size * 2];
  const near = [...cdvBury.map(c => [c.hx, c.hy, c.size]), ...cdvPlants.filter(c => !c.dead).map(c => [c.hx, c.hy, c.size]), ...cdvToss.map(q => [q.x, q.y, q.f.size * q.D.sz])], live = fighters.filter(o => !o.dead);
  let best = null, bs = -1e9; const ox = Math.random(), oy = Math.random();
  for (let i = -1; i < N * N; i++) { const [x, y] = i < 0 ? _cdvIn(b, w[0], w[1]) : [b.x0 + (b.x1 - b.x0) * ((i % N) + ox) / N, b.y0 + (b.y1 - b.y0) * ((i / N | 0) + oy) / N];
    let gap = 1e9; for (const [px, py, ps] of near) gap = Math.min(gap, Math.hypot(px - x, py - y) - ps - sz);
    let body = 1e9; for (const o of live) body = Math.min(body, Math.hypot(o.x - x, o.y - y) - o.size - sz);   // không mọc trúng người đang đứng
    const s = Math.min(0, gap - need) * 1000 + Math.min(0, body - 6) * 20 - Math.hypot(x - w[0], y - w[1]); if (s > bs) { bs = s; best = [x, y]; } }
  return best; }
// chạy tới mặt trời gần nhất (gọi trong moveLogic, chỉ bẻ hướng — vẫn nảy tường như meme thường)
function _cdvSteer(f) { let q = null, bd = 1e9; for (const s of cdvSuns) { if (s.f !== f || s.fly || s.t < 0) continue; const d = Math.hypot(s.x - f.x, s.ty - f.y); if (d < bd) { bd = d; q = s; } }
  if (!q || (f.stun || 0) > 0 || _hitMul(f) > 1.2) return; const a = Math.atan2(q.ty - f.y, q.x - f.x), v = (f.topSpeed || 3); f.vx += (Math.cos(a) * v - f.vx) * 0.12; f.vy += (Math.sin(a) * v - f.vy) * 0.12; f._lastAngle = a; }

// ───────── THẾ GIỚI (mỗi bước)
function _cdvWorldTick() {
  if (cdvIsle) cdvIsle.t++;
  for (let i = cdvSuns.length - 1; i >= 0; i--) { const s = cdvSuns[i], f = s.f; if (!f || f.dead) { cdvSuns.splice(i, 1); continue; } s.t++; if (s.t < _cdvT(CDV.FALL_S)) continue;
    const d = Math.hypot(f.x - s.x, f.y - s.y), cc = _cdvCC(f);
    if (!cc && s.t > _cdvT(CDV.FALL_S + CDV.MAGNET_S)) s.fly = 1;
    if (s.fly) { const v = Math.min(d, (9 + s.t * 0.05) * _cdvU()); s.x += (f.x - s.x) / (d || 1) * v; s.y += (f.y - s.y) / (d || 1) * v; s.ty = s.y; }
    if (cc || d > f.size + 8 * _cdvU()) continue;
    const S = _cdvS(f); S.bank += s.val; S.pop = 14; S.sq = Math.max(S.sq, 6); playSample('cdv_sun', 0.5, null, 1 + 0.05 * Math.min(6, S.picked)); cdvFx.push({ k: 'plus', x: s.x, y: s.y, v: s.val, t: 0, T: 26 }); cdvSuns.splice(i, 1);
    if (--S.left[s.id] <= 0) { delete S.left[s.id]; S.picked++; } }
  for (let i = cdvToss.length - 1; i >= 0; i--) { const q = cdvToss[i]; if (++q.t < q.T) continue; cdvToss.splice(i, 1); if (!q.f.dead) _cdvPlant(q); }
  for (let i = cdvLobs.length - 1; i >= 0; i--) { const q = cdvLobs[i]; if (q._cvHeld || q._cvForced) { cdvLobs.splice(i, 1); continue; } if (++q.t < q.T) { const k = q.t / q.T; q.x = q.x0 + (q.x1 - q.x0) * k; q.y = q.y0 + (q.y1 - q.y0) * k; continue; } cdvLobs.splice(i, 1); _cdvLand(q); }
  for (let i = cdvBury.length - 1; i >= 0; i--) { const c = cdvBury[i]; if (!c.owner || c.owner.dead) { cdvBury.splice(i, 1); continue; } ++c.born; if (c.born === _cdvT(CDV.YAM_ARM_S) - CDV_MOC + 6) cdvFx.push({ k: 'dirt', x: c.x, y: c.y + c.size * 0.8, s: c.size, t: 0, T: 18, sd: tick % 97 }); if (c.born < _cdvT(CDV.YAM_ARM_S)) continue; cdvBury.splice(i, 1); cdvPlants.push(c); playSample('cdv_plant', 0.7, null, 1.25); }
  for (let i = cdvPlants.length - 1; i >= 0; i--) { const c = cdvPlants[i]; if (c.dead || c.hp <= 0 || !c.owner || c.owner.dead) { if (!c.gone) { cdvFx.push({ k: 'dirt', x: c.x, y: c.y + c.size * 0.6, s: c.size, t: 0, T: 18, sd: i * 7 + (tick % 91) }); playSample('cdv_plant', 0.45, null, 0.7); } c.dead = true; cdvPlants.splice(i, 1); continue; } _cdvPlantTick(c); }
  for (let i = cdvFx.length - 1; i >= 0; i--) if (++cdvFx[i].t >= cdvFx[i].T) cdvFx.splice(i, 1);
  if (cdvIsle) _cdvIsleClamp(); }
function _cdvPlant(q) { const f = q.f, D = q.D, sz = f.size * D.sz;
  // 🥔 (anh 23/12) mìn khoai: 3s đầu còn VÙI dưới đất = không máu, không ai đánh / đụng được (nằm ở cdvBury, ngoài mọi danh sách quân) → mọc lên mới thành cây 200 máu
  (D.k === 'yam' ? cdvBury : cdvPlants).push({ id: 'cdv_' + tick + '_' + D.k, team: f.team, owner: f, kind: D.k, type: 'cdv' + D.k, x: q.x, y: q.y, hx: q.x, hy: q.y, hp: D.hp, maxHp: D.hp, size: sz, vx: 0, vy: 0, flash: 0, dead: false, stun: 0, born: 0, cd: _cdvT(0.35), act: 0, a: 0, _cdvPlant: true,
    takeDamage(dmg, attacker, isHuh, isBurn, dotIcon, hitFx) { _summonTakeDamage(this, dmg, attacker, isHuh, isBurn, dotIcon, hitFx); if (dmg > 0 && !isBurn) this.sq = 8; } });
  cdvFx.push({ k: 'dirt', x: q.x, y: q.y + sz * 0.8, s: sz, t: 0, T: 18, sd: tick % 97 }); playSample('cdv_plant', 0.7);
  floatTexts.push({ x: q.x, y: q.y - sz * 1.75, text: D.name, color: D.k === 'nuke' ? '#b56bff' : '#ffffff', life: 46, big: true });
  if (D.k === 'nuke') { playSample('vine_boom', 0.8, 0.5); playSample('cdv_fuse', 0.7); addShake(4, 2); } }
function _cdvPlantTick(c) { c.born++; c.flash = Math.max(0, c.flash - 1); if (c.sq > 0) c.sq--; if (c.act > 0) c.act--;
  if ((c.poisonTimer || 0) > 0) { c.poisonTimer--; c.poisonTickCD = Math.max(0, (c.poisonTickCD || 0) - 1); if (c.poisonTickCD <= 0) { c.takeDamage(6 * (c.poisonStacks || 1), c._poisonSrc || null, false, true, '💀', null); c.poisonTickCD = 60; } if (c.poisonTimer <= 0) c.poisonStacks = 0; }
  c.stun = Math.max(0, (c.stun || 0) - 1); if (c.hp <= 0) return;
  let slow = _soulSlowMul(c) * _saSlowMul(c); for (const k of ['_slowTimer', '_iceSlowTimer', '_maxwellSlowTimer', '_droolSlowTimer', '_cvSlowTimer', '_pakistanSlowTimer', '_sgSlowTimer', '_depressDebuffTimer', '_ldSawSlowT']) { if (c[k] > 0) { slow *= 0.75; c[k]--; } }
  c.x = c.hx; c.y = c.hy; c.vx = c.vy = 0;   // (anh 23/12) vật cản tại chỗ: không gì đẩy / hút đi được
  if (c.kind === 'nuke') { if (!_cdvOver() && c.born >= _cdvT(CDV.FUSE_S)) _cdvBoom(c); return; }
  if (c.stun > 0 || _cdvOver()) return;
  if (c.kind === 'yam') { for (const o of _cdvFoes(c.team)) if (Math.hypot(o.x - c.x, o.y - c.y) < c.size + (o.size || 20) + MELEE_REACH) { _cdvYam(c); return; } return; }
  if (c.kind === 'durian') { _cdvPull(c); return; }
  const o = _findClosestEnemy(c.team, c.x, c.y); if (!o) return; c.a = Math.atan2(o.y - c.y, o.x - c.x); c.cd -= slow;
  if (c.burst > 0) { if (--c.gap <= 0) { c.gap = CDV.LOTUS_GAP; c.burst--; _cdvSeed(c, 'lotus', CDV.LOTUS, (c.burst % 3 - 1) * 0.045); } return; }
  if (c.cd > 0) return;
  if (c.kind === 'okra') { c.cd = _cdvT(CDV.OKRA_S); _cdvSeed(c, 'okra', CDV.OKRA, 0); }
  else if (c.kind === 'radish') { c.cd = _cdvT(CDV.ICE_S); _cdvSeed(c, 'ice', CDV.ICE, 0); }
  else if (c.kind === 'lotus') { c.cd = _cdvT(CDV.LOTUS_S); c.burst = CDV.LOTUS_N; c.gap = 1; }
  else if (c.kind === 'dragon') { c.cd = _cdvT(CDV.FRUIT_S); c.act = 14; const T = _cdvT(CDV.FRUIT_AIR_S), ld = T * 0.6; const [x1, y1] = [Math.max(0, Math.min(W, o.x + (o.vx || 0) * ld)), Math.max(0, Math.min(H, o.y + (o.vy || 0) * ld))];
    cdvLobs.push({ team: c.team, owner: c.owner, x0: c.x, y0: c.y - c.size, x: c.x, y: c.y - c.size, x1, y1, vx: (x1 - c.x) / T, vy: (y1 - c.y) / T, t: 0, T, h: 70 * _cdvU(), r: c.size * 0.42, dmg: CDV.FRUIT }); playSample('cdv_shot', 0.5, null, 0.6); } }
// hạt giống bắn ra: dùng mảng đạn CHUNG của game (hố đen, gạt đạn, thân Long Cat… đều tác động như đạn thường)
function _cdvSeed(c, k, dmg, sp) { const a = c.a + sp, u = _cdvU(), v = (k === 'lotus' ? 11 : 9) * u, d = c.size * 0.95; c.act = k === 'lotus' ? 7 : 10;
  projectiles.push({ x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d * 0.7 - c.size * 0.12, vx: Math.cos(a) * v, vy: Math.sin(a) * v, team: c.team, dmg, size: (k === 'lotus' ? 5 : 7) * u, life: 110, _my: c.size * 0.42, isCdv: k, owner: { team: c.team, x: c.x, y: c.y, type: 'crazydavecat', owner: c.owner } });
  playSample('cdv_shot', k === 'lotus' ? 0.28 : 0.42, null, k === 'ice' ? 1.35 : k === 'lotus' ? 1.15 : 1); }
function _cdvSeedHit(p, o) { cdvFx.push({ k: 'splat', c: p.isCdv, x: p.x, y: p.y, a: Math.atan2(p.vy, p.vx), s: p.size, t: 0, T: 10, sd: (tick + p.life) % 97 }); if (p.isCdv === 'ice') { o._iceSlowTimer = Math.max(o._iceSlowTimer || 0, _cdvT(CDV.SLOW_S)); playSample('cdv_ice', 0.4); } else playSample('cdv_hit', p.isCdv === 'lotus' ? 0.3 : 0.45); }
function _cdvLand(q) { const R = 46 * _cdvU(); cdvFx.push({ k: 'ice', x: q.x1, y: q.y1, s: R, t: 0, T: 18, sd: tick % 97 }); playSample('cdv_ice', 0.75, null, 0.75); playSample('cdv_yam', 0.25); addShake(4, 3);
  for (const o of _cdvFoes(q.team)) if (Math.hypot(o.x - q.x1, o.y - q.y1) < R + (o.size || 20)) { _cdvHit(o, q.dmg, { team: q.team, x: q.x1, y: q.y1, type: 'crazydavecat', owner: q.owner }); o._iceSlowTimer = Math.max(o._iceSlowTimer || 0, _cdvT(CDV.SLOW_S)); } }
function _cdvYam(c) { const R = c.size * 2.3; c.gone = c.dead = true; cdvFx.push({ k: 'yam', x: c.x, y: c.y, s: R, t: 0, T: 20, sd: tick % 97 }); _fdAdd('pit', c.x, c.y + c.size * 0.4, c.size * 1.1, tick * 13 + 5); playSample('cdv_yam', 0.95); floatTexts.push({ x: c.x, y: c.y - c.size * 1.6, text: 'SPUDOW!', color: '#ffd23f', life: 46, big: true }); addShake(9, 6);
  for (const o of _cdvFoes(c.team)) if (Math.hypot(o.x - c.x, o.y - c.y) < R + (o.size || 20)) { _cdvHit(o, CDV.YAM, { team: c.team, x: c.x, y: c.y, type: 'crazydavecat', owner: c.owner }); if (!(typeof _ccChan === 'function' && _ccChan(o)) && o.hp > 0) o.stun = Math.max(o.stun || 0, _cdvT(CDV.YAM_STUN_S)); } }   // choáng 1s, không đẩy lùi
// 🛡️ sầu riêng: địch ngắm nó trước (_btcTauntK) và bị kéo bước về phía nó
function _cdvPull(c) { for (const o of fighters) { if (o.team === c.team || o.dead || (o.stun || 0) > 0 || o._entryTimer > 0 || _NO_BOUNCE.has(o.type) || HR_IMMUNE.has(o.type) || _hardCC(o) || o._mk || o._cdgPhase || _hitMul(o) > 1.2) continue;
    const d = Math.hypot(c.x - o.x, c.y - o.y); if (d < c.size + o.size + 6) continue; const v = (o.topSpeed || 3) * 0.9; o.vx += ((c.x - o.x) / d * v - o.vx) * 0.05; o.vy += ((c.y - o.y) / d * v - o.vy) * 0.05; } }
// ☢️ NẤM NỔ: 750 dame mọi địch trên sân (kể cả quân triệu hồi) + sàn vỡ còn mảng giữa
function _cdvBoom(c) { const f = c.owner, foes = _cdvFoes(c.team); c.gone = c.dead = true; cdvFx.push({ k: 'cloud', x: c.x, y: c.y + c.size * 0.6, t: 0, T: _cdvT(1.25), sd: tick % 97 }); playSample('cdv_nuke', 1.0); addShake(20, 16);
  if (!cdvIsle && !bxIsle && !_rfOn()) _cdvIsleMake();
  for (const o of foes) _cdvHit(o, CDV.NUKE, f); }
// 🐱 địch ngắm sầu riêng: khoảng cách coi như gần gấp 50 lần
const CDV_TAUNT = 0.02, CDV_VIS = 1.3;   // CDV_VIS: phóng ảnh Dave (cán nồi chiếm 1/3 bề ngang)

// ───────── 🏝️ SÀN CÒN 60%: sàn ngoài mảng KHÔNG được vẽ (luật lỗ sàn 12/12), nền thật tự lộ ra
function _cdvIsleBox() { const wide = typeof fighters !== 'undefined' && fighters.some(f => f.type === 'morsecat' && !f.dead), kx = wide ? 1 : Math.sqrt(CDV.ISLE) * 1.0, ky = wide ? CDV.ISLE : Math.sqrt(CDV.ISLE), hw = W * kx / 2 * 0.975, hh = H * ky / 2 * 0.975;   // Morse Cat: đầu THE LORD mọc từ cạnh trái / phải → giữ đủ bề ngang
  return { x0: W / 2 - hw, x1: W / 2 + hw, y0: H / 2 - hh, y1: H / 2 + hh, wide }; }
function _cdvIsleMake() { const B = _cdvIsleBox(), u = _cdvU(), sd = tick % 997, N = 36, raw = [], area = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const bw = (B.x1 - B.x0) / 2, bh = (B.y1 - B.y0) / 2; for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * 6.2832, c = Math.cos(a), s = Math.sin(a), k = Math.pow(Math.pow(Math.abs(c), 7) + Math.pow(Math.abs(s), 7), -1 / 7), j = 1 + 0.035 * (_cdvH(sd + i * 3.1) - 0.5) + (i % 2 ? 0.012 : -0.012); raw.push([c * k * bw * j, s * k * bh * j]); }
  const X = x => B.wide ? Math.max(-W / 2, Math.min(W / 2, x * 1.03)) : x, A0 = area(raw.map(([x, y]) => [X(x), y])), q = W * H * CDV.ISLE / A0, qx = B.wide ? 1 : Math.sqrt(q), qy = B.wide ? q : qx, P = raw.map(([x, y]) => [W / 2 + X(x) * qx, H / 2 + y * qy]);   // chỉnh cho diện tích đúng 60%
  // vành sàn ngoài mảng → 2 lớp mảnh vỡ, cắt từ CHÍNH mặt sân + viền
  const M = 46 * u, O = P.map(([x, y]) => { const dx = x - W / 2, dy = y - H / 2, k = Math.min((W / 2 + M) / Math.max(1e-6, Math.abs(dx)), (H / 2 + M) / Math.max(1e-6, Math.abs(dy))); return [W / 2 + dx * k, H / 2 + dy * k]; });
  const Q = P.map((p, i) => { const k = 0.38 + 0.3 * _cdvH(sd + i * 5.7); return [p[0] + (O[i][0] - p[0]) * k, p[1] + (O[i][1] - p[1]) * k]; }), sh = [];
  for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = O[i], b = O[j], cor = Math.abs(a[0] - b[0]) > 1 && Math.abs(a[1] - b[1]) > 1 ? [[a[0] < W / 2 && b[0] < W / 2 || Math.min(a[0], b[0]) < 0 ? -M : W + M, Math.min(a[1], b[1]) < 0 ? -M : H + M]] : [];
    sh.push({ P: [P[i], P[j], Q[j], Q[i]], in: 1 }); sh.push({ P: [Q[i], Q[j], b, ...cor, a], in: 0 }); }
  if (!_floorCache || _floorCache.th !== ARENA_THEME) _floorCache = _floorBuild(); if (!_edgeCache) _buildArenaEdge(); const F = _floorCache, SS = _ARENA_SS;
  sh.forEach((s, i) => { const xs = s.P.map(p => p[0]), ys = s.P.map(p => p[1]); s.bx = Math.min(...xs); s.by = Math.min(...ys); s.bw = Math.max(...xs) - s.bx; s.bh = Math.max(...ys) - s.by; s.cx = s.bx + s.bw / 2; s.cy = s.by + s.bh / 2;
    s.dl = Math.round(5 + (s.in ? 0 : 5) + _cdvH(sd + i * 2.3) * 9); s.vr = (_cdvH(sd + i * 7.9) - 0.5) * 0.09;
    const c = document.createElement('canvas'); c.width = Math.ceil(s.bw * SS) + 2; c.height = Math.ceil(s.bh * SS) + 2; const g = c.getContext('2d'); g.scale(SS, SS); g.translate(-s.bx, -s.by); g.beginPath(); s.P.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.clip();
    g.drawImage(F.c, -F.ML, -F.MT, W + F.ML * 2, H + F.MT + F.MB); if (_edgeCache) g.drawImage(_edgeCache, -_edgeM, -_edgeM, W + _edgeM * 2, H + _edgeM * 2); g.strokeStyle = 'rgba(20,12,30,0.75)'; g.lineWidth = 2 * u; g.stroke(); s.c = c; });
  cdvIsle = { t: 0, P, B, sh, area: area(P) / (W * H) }; for (const f of fighters) if (f.type === 'loooongcat' && !f.dead && f._lcTrail) _cdvLcFit(f, true); }
// 🐱 Loooong Cat đang bò theo đường vẽ sẵn khắp sân: ép cả đường + thân vào mảng còn lại (đổi đúng lúc màn trắng, không thấy nhảy)
function _cdvLcFit(f, body) { const B = cdvIsle.B, kx = (B.x1 - B.x0) / W, ky = (B.y1 - B.y0) / H, m = p => { p.x = W / 2 + (p.x - W / 2) * kx; p.y = H / 2 + (p.y - H / 2) * ky; };
  if (f._lcPath) f._lcPath.forEach(m); if (f._lcCols) f._lcCols = f._lcCols.map(x => W / 2 + (x - W / 2) * kx); if (body) { f._lcTrail.forEach(m); m(f); } }
const _cdvIsleOn = () => !!cdvIsle && !bxIsle && !_sxUt() && !_rfOn();
function _cdvPath(P) { P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }
// gọi trong mọi chỗ vẽ sàn / viền / vết sàn: chỉ phần sàn CÒN LẠI (mảng giữa + mảnh chưa rơi) mới hiện
function _cdvFloorClip() { const I = cdvIsle; if (!_cdvIsleOn()) return false; ctx.beginPath(); _cdvPath(I.P); if (I.sh) for (const s of I.sh) if (I.t < s.dl) _cdvPath(s.P); ctx.clip(); return true; }
// dưới sàn: mảnh đang rơi + bề dày mảng còn lại
function _cdvFloorUnder() { const I = cdvIsle; if (!_cdvIsleOn()) return; const u = _cdvU(), AT = _AT(); if (I.sh) { let live = false;
    for (const s of I.sh) { const t = I.t - s.dl; if (t < 0) { live = true; continue; } const z = 0.0011 * t * t + 0.004 * t, sc = 1 / (1 + z * 1.7), al = Math.min(1, (sc - 0.18) / 0.35); if (al <= 0.01) continue; live = true;
      ctx.save(); ctx.translate(s.cx + (s.cx - W / 2) * 0.004 * t, s.cy + (s.cy - H / 2) * 0.004 * t + z * 46 * u); ctx.rotate(s.vr * t * 0.5); ctx.scale(sc, sc); ctx.globalAlpha = al; ctx.drawImage(s.c, s.bx - s.cx, s.by - s.cy, s.c.width / _ARENA_SS, s.c.height / _ARENA_SS); ctx.restore(); }
    if (!live) I.sh = null; }
  ctx.save(); ctx.beginPath(); ctx.rect(-W * 4, -H * 4, W * 9, H * 9); _cdvPath(I.P); ctx.clip('evenodd');   // chỉ phần thò ra dưới mép (lỗ sàn của meme khác vẫn thấy nền thật)
  for (const [d, c] of [[13, AT.rockD], [7, AT.rockL]]) { ctx.translate(0, d * u); ctx.beginPath(); _cdvPath(I.P); ctx.fillStyle = c; ctx.fill(); ctx.translate(0, -d * u); } ctx.restore(); }
function _cdvFloorRim() { const I = cdvIsle; if (!_cdvIsleOn()) return; ctx.save(); ctx.lineJoin = 'round'; ctx.beginPath(); _cdvPath(I.P); ctx.strokeStyle = 'rgba(20,12,30,0.85)'; ctx.lineWidth = 2.4 * _cdvU(); ctx.stroke(); ctx.restore(); }
// 🧱 mép mảng còn lại = tường mới: meme, quân triệu hồi, đạn đều ở trong
function _cdvIsleClamp() { const I = cdvIsle, B = I.B, D = 0.85, step = I.t < 26 ? 13 * _cdvU() : 1e9, hx = (B.x1 - B.x0) / 2, hy = (B.y1 - B.y0) / 2;
  const fix = u => { const s = u.size || 20, sx = Math.min(s, hx), sy = Math.min(s, hy); let x = Math.max(B.x0 + sx, Math.min(B.x1 - sx, u.x)), y = Math.max(B.y0 + sy, Math.min(B.y1 - sy, u.y));
    if (x !== u.x) { const d = x - u.x; if ((u.vx || 0) * d < 0) u.vx = -u.vx * D; u.x += Math.max(-step, Math.min(step, d)); u._lastAngle = Math.atan2(u.vy || 0, u.vx || 0); }
    if (y !== u.y) { const d = y - u.y; if ((u.vy || 0) * d < 0) u.vy = -u.vy * D; u.y += Math.max(-step, Math.min(step, d)); u._lastAngle = Math.atan2(u.vy || 0, u.vx || 0); } };
  for (const f of fighters) if (!f.dead && !f._mk && !f._jtFly) fix(f);
  for (const A of _hpSummonArrays()) for (const u of A) if (u && !u.dead && u.hp > 0) fix(u);
  for (const p of projectiles) if (!p._cvHeld && (p.x < B.x0 - 14 || p.x > B.x1 + 14 || p.y < B.y0 - 14 || p.y > B.y1 + 14)) p.life = Math.min(p.life, 1);   // đạn bay ra khỏi mảng sàn: tắt
  for (const A of [apples, knifeBoomerangs]) for (const u of A) if (u && u.vx !== undefined) { if (u.x < B.x0) { u.x = B.x0; u.vx = Math.abs(u.vx); } else if (u.x > B.x1) { u.x = B.x1; u.vx = -Math.abs(u.vx); } if (u.y < B.y0) { u.y = B.y0; u.vy = Math.abs(u.vy); } else if (u.y > B.y1) { u.y = B.y1; u.vy = -Math.abs(u.vy); } } }

// ───────── VẼ
function _cdvCell(c, x, y, w, h) { ctx.drawImage(CDV_IMG, (c % CDV_COLS) * CDV_CELL, (c / CDV_COLS | 0) * CDV_CELL, CDV_CELL, CDV_CELL, x, y, w === undefined ? CDV_CELL : w, h === undefined ? w : h); }
// Dave: nhún lúc nhặt / gõ nồi (gọi trong draw của Fighter) → [scaleX, scaleY, offX, offY, rot]
function _cdvPose(f) { const S = f._cdv; if (!S) return null; if (_hardCC(f)) return S.pz || null; const k = S.sq > 0 ? Math.sin(S.sq / 10 * Math.PI) : 0, b = S.bonk > _cdvT(CDV.BONK_S) - 10 && S.ba != null ? k : 0; return (S.pz = [1 + 0.09 * k, 1 - 0.09 * k, b * Math.cos(S.ba || 0) * f.size * 0.3, b * Math.sin(S.ba || 0) * f.size * 0.25, b * 0.22 * (Math.cos(S.ba || 0) < 0 ? -1 : 1)]); }
function _cdvDrawPlants() { if (!(cdvPlants.length + cdvBury.length) || !_cdvImgOk()) return; const u = _cdvU();
  for (const c of cdvPlants.concat(cdvBury).sort((a, b) => a.y - b.y)) { const D = CDV_K[c.kind], hard = c.stun > 0; const foot = c.y + c.size, h0 = c.size * 2.35;
    if (!hard) c._fr = null; const fr = hard ? (c._fr ??= _cdvFr(c, D)) : _cdvFr(c, D);   // bị khống chế cứng: đứng đúng 1 khung
    if (!cdvBury.includes(c)) { c.hpBarDy = c.size * 0.3; _drawUnitHpBar(c); }
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(c.x, foot, c.size * 0.8, c.size * 0.17, 0, 0, 6.283); ctx.fill();
    const g = Math.min(1, c.born / 9), pop = g < 1 ? 1 - Math.pow(1 - g, 3) + 0.25 * Math.sin(g * Math.PI) : 1, sq = c.sq > 0 ? Math.sin(c.sq / 8 * Math.PI) * 0.12 : 0, L = Math.cos(c.a) < 0 ? -1 : 1;
    let ox = 0, oy = 0, rot = 0, sx = 1 + sq, sy = 1 - sq;   // nhún đã có trong hoạt cảnh
    if (c.kind === 'nuke') { const k = Math.min(1, c.born / _cdvT(CDV.FUSE_S)); ox = (c.born % 4 < 2 ? 1 : -1) * c.size * 0.05 * k; rot = 0; }
    else if (c.act > 0 && !hard) { const k = c.act / (c.kind === 'dragon' ? 14 : 10), f = c.kind === 'dragon' ? -1 : 1; ox = -Math.cos(c.a) * c.size * 0.12 * k * f; oy = -Math.sin(c.a) * c.size * 0.06 * k * f; let r = L < 0 ? c.a - Math.PI : c.a; r = Math.atan2(Math.sin(r), Math.cos(r)); rot = Math.max(-0.42, Math.min(0.42, r)) * 0.8; }   // giật lùi + nghiêng thân theo hướng bắn
    ctx.translate(c.x + ox, foot + oy); ctx.rotate(rot); ctx.scale(L * sx * pop, sy * pop); if (c.flash > 0 && !_lowTier(c)) ctx.filter = 'brightness(1.8)';
    const Z = h0 * D.v; ctx.translate(0, -Z / 2 + Z * 6 / CDV_CELL); _drawStickerOutline(CDV_IMG, (fr % CDV_COLS) * CDV_CELL, (fr / CDV_COLS | 0) * CDV_CELL, CDV_CELL, CDV_CELL, Z, Z, Math.max(1.2, c.size * 0.04), _teamColor(c.team)); _cdvCell(fr, -Z / 2, -Z / 2, Z); ctx.restore();
    if (hard && debuffVfxImgs.stun) _drawDebuffFX(debuffVfxImgs.stun, c.x, c.y - c.size * 0.8, c.size * 1.8); } }
// lớp DƯỚI meme: đám mây nấm (không che thanh máu / meme) · vệt băng trên sàn
function _cdvDrawUnder() { const u = _cdvU(); for (const q of cdvFx) { const k = q.t / q.T;
    if (q.k === 'ice') { ctx.save(); ctx.globalAlpha = 0.5 * (1 - k); ctx.fillStyle = '#c9f2ff'; ctx.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, r = q.s * (i % 2 ? 0.72 : 1.05) * Math.min(1, 0.5 + k * 3); ctx.lineTo(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * 0.62); } ctx.fill(); ctx.restore(); }
    if (q.k === 'cloud') _cdvCloud(q, k, u); } }
function _cdvCloud(q, k, u) { const e = 1 - Math.pow(1 - Math.min(1, k * 2.6), 3), al = k > 0.7 ? (1 - k) / 0.3 : 1, hh = 140 * u * e, R = 96 * u * (0.35 + 0.65 * e), x = q.x, y = q.y - 14 * u * Math.max(0, k - 0.4), h = i => _cdvH(q.sd + i), S = [], C = [];
  for (let i = 0; i < 12; i++) S.push([(h(i) - 0.5) * 9 * u, -hh * i / 11, (20 - 6 * Math.sin(i / 11 * Math.PI)) * u * (0.6 + 0.4 * e)]);   // thân thắt eo
  for (let i = -4; i <= 4; i++) S.push([i * 13 * u * e, (h(i + 30) - 0.6) * 5 * u, (17 - Math.abs(i) * 2) * u]);                         // chân bụi
  for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; C.push([-Math.cos(a) * R * 0.8, -hh - Math.sin(a) * R * 0.34, R * (0.3 + 0.07 * h(i * 3) + 0.09 * Math.sin(a))]); }
  C.push([0, -hh - R * 0.16, R * 0.42], [-R * 0.4, -hh - R * 0.12, R * 0.34], [R * 0.4, -hh - R * 0.12, R * 0.34]);   // mũ nấm liền khối
  ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); const lay = (L, c, g, dx, dy) => { ctx.fillStyle = c; ctx.beginPath(); for (const [a, b, r] of L) { const z = r + g; if (z > 0.6) { ctx.moveTo(a + dx + z, b + dy); ctx.arc(a + dx, b + dy, z, 0, 6.283); } } ctx.fill(); };
  const A = S.concat(C); lay(A, '#17131c', 4 * u, 0, 0); lay(A, '#3a3342', 0, 0, 0); lay(C, '#5a5066', -6 * u, -3 * u, -5 * u);   // khói phẳng: viền, thân, mặt sáng
  lay(C.map(([a, b, r]) => [a * 0.72, -hh - R * 0.02, r * 0.42]), '#b56bff', 0, 0, 0); lay(C.map(([a, b, r]) => [a * 0.55, -hh + R * 0.02, r * 0.24]), '#f1c9ff', 0, 0, 0);   // bụng mũ rực tím
  ctx.restore(); }
const CDV_COL = { okra: ['#74d10f', '#d9ff7a'], ice: ['#5fdcf0', '#ffffff'], lotus: ['#74d10f', '#d9ff7a'] };
function _cdvDrawSeed(p) { const [a, b] = CDV_COL[p.isCdv] || CDV_COL.okra, s = p.size; ctx.save(); ctx.translate(p.x, p.y - (p._my || 0) * Math.max(0, 1 - (110 - p.life) / 16));   // bay ra từ đúng miệng cây rồi hạ về đường đạn thật
  ctx.rotate(Math.atan2(p.vy, p.vx)); ctx.lineWidth = Math.max(1.2, s * 0.32); ctx.strokeStyle = '#15121a'; ctx.fillStyle = a;
  if (p.isCdv === 'ice' && _cdvImgOk()) { _cdvCell(CDV_ICE_C, -s * 1.9, -s * 1.6, s * 3.2); ctx.restore(); return; }
  ctx.beginPath(); ctx.arc(0, 0, s, 0, 6.283); ctx.stroke(); ctx.fill(); ctx.fillStyle = b; ctx.beginPath(); ctx.ellipse(s * 0.25, -s * 0.28, s * 0.42, s * 0.2, 0, 0, 6.283); ctx.fill(); ctx.restore(); }
function _cdvStar(x, y, R, r, n, rot) { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i / n * Math.PI, z = i % 2 ? r : R; ctx.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z); } ctx.closePath(); }
function _cdvDrawOver() { const u = _cdvU(), ok = _cdvImgOk();
  for (const q of cdvToss) { const k = q.t / q.T, x = q.x0 + (q.x - q.x0) * k, y = q.y0 + (q.y - q.y0) * k - Math.sin(k * Math.PI) * 46 * u; ctx.save(); ctx.translate(x, y); ctx.rotate(k * 9); ctx.fillStyle = '#8a5a34'; ctx.strokeStyle = '#15121a'; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.ellipse(0, 0, 7 * u, 4.6 * u, 0, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.restore(); }   // hạt giống ném ra
  if (ok) for (const s of cdvSuns) { if (s.t < 0) continue; const T = _cdvT(CDV.FALL_S), k = Math.min(1, s.t / T), y = s.fly ? s.y : s.ty - (1 - k * k) * 210 * u, land = s.t - T, b = land >= 0 && land < 9 ? 1 + 0.22 * Math.sin(land / 9 * Math.PI) : 1, z = (s.fly ? 27 : 32) * u * Math.min(1.5, 0.85 + 0.2 * s.mul);
    if (!s.fly) { ctx.fillStyle = `rgba(0,0,0,${0.2 * k})`; ctx.beginPath(); ctx.ellipse(s.x, s.ty + z * 0.5, z * 0.4 * k, z * 0.11 * k, 0, 0, 6.283); ctx.fill(); }
    ctx.save(); ctx.translate(s.x, y); ctx.scale(b, 2 - b); ctx.rotate(Math.sin(s.t * 0.07 + s.x) * 0.16); _cdvCell(CDV_SUN_C, -z / 2, -z / 2, z); ctx.restore(); }
  for (const q of cdvLobs) { const k = q.t / q.T, y = q.y - Math.sin(k * Math.PI) * q.h, s = q.r; ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(q.x, q.y0 + (q.y1 - q.y0) * k + s, s * 0.8, s * 0.25, 0, 0, 6.283); ctx.fill();
    ctx.save(); ctx.translate(q.x, y); ctx.rotate(q.t * 0.22); if (ok) _cdvCell(CDV_MEL_C, -s * 1.5, -s * 1.5, s * 3); ctx.restore(); }
  for (const q of cdvFx) { const k = q.t / q.T; ctx.save(); ctx.lineJoin = 'round';
    if (q.k === 'dirt') { for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.08 + 0.84 * _cdvH(q.sd + i)), v = q.s * (0.8 + 0.9 * _cdvH(q.sd + i * 5)), r = q.s * 0.14 * (1 - k); ctx.fillStyle = i % 3 ? '#7a4a28' : '#a86b3c'; ctx.beginPath(); ctx.arc(q.x + Math.cos(a) * v * k * 1.3, q.y + Math.sin(a) * v * k * 1.5 + q.s * 1.5 * k * k, Math.max(0.1, r), 0, 6.283); ctx.fill(); } }
    else if (q.k === 'splat') { const [a, b] = CDV_COL[q.c]; for (let i = 0; i < 5; i++) { const an = q.a + Math.PI + (i - 2) * 0.5, d = q.s * (0.6 + 3.2 * k * (0.6 + 0.6 * _cdvH(q.sd + i))); ctx.fillStyle = i % 2 ? b : a; ctx.beginPath(); ctx.arc(q.x + Math.cos(an) * d, q.y + Math.sin(an) * d, Math.max(0.1, q.s * 0.42 * (1 - k)), 0, 6.283); ctx.fill(); } }
    else if (q.k === 'star') { const z = q.s * (0.5 + 0.8 * Math.min(1, k * 2.5)) * (k > 0.6 ? (1 - k) / 0.4 : 1); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#15121a'; ctx.lineWidth = 2 * u; if (z > 1) { _cdvStar(q.x, q.y, z, z * 0.45, 6, q.sd); ctx.stroke(); ctx.fill(); } }
    else if (q.k === 'yam') { const z = q.s * (0.35 + 0.65 * (1 - Math.pow(1 - Math.min(1, k * 2.2), 3))), o = k > 0.45 ? 1 - (k - 0.45) / 0.55 : 1, r0 = _cdvH(q.sd) * 6; for (const [c, m] of [['#15121a', 1.07], ['#e2561c', 1], ['#ffb02e', 0.72], ['#fff6c9', 0.4]]) { ctx.fillStyle = c; const R = z * m * o; if (R > 1) { _cdvStar(q.x, q.y, R, R * 0.66, 11, r0 + m); ctx.fill(); } } }
    else if (q.k === 'ice') { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + q.sd, d = q.s * (0.25 + 0.95 * (1 - Math.pow(1 - k, 2))), r = q.s * 0.24 * (1 - k); ctx.save(); ctx.translate(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d * 0.8); ctx.rotate(a); ctx.fillStyle = i % 2 ? '#ffffff' : '#7fdcff'; ctx.strokeStyle = '#1f4a78'; ctx.lineWidth = 1.4 * u; ctx.beginPath(); ctx.moveTo(r * 1.7, 0); ctx.lineTo(0, r * 0.6); ctx.lineTo(-r, 0); ctx.lineTo(0, -r * 0.6); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); } }
    else if (q.k === 'plus') { const fs = 13 * u; ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1; ctx.font = PXF(fs); ctx.textAlign = 'center'; ctx.lineWidth = fs * 0.3; ctx.strokeStyle = '#15121a'; ctx.fillStyle = '#ffd93b'; ctx.strokeText('+' + q.v, q.x, q.y - 26 * u * k); ctx.fillText('+' + q.v, q.x, q.y - 26 * u * k); }
    else if (q.k === 'cloud' && q.t < 8) { ctx.fillStyle = q.t < 4 ? '#ffffff' : '#0b0810'; ctx.fillRect(-W, -H, W * 3, H * 3); if (q.t >= 4) { ctx.fillStyle = '#b56bff'; _cdvStar(q.x, q.y, W * 0.95, W * 0.13, 13, q.sd); ctx.fill(); ctx.fillStyle = '#ffffff'; _cdvStar(q.x, q.y, W * 0.5, W * 0.09, 13, q.sd); ctx.fill(); } }   // 2 khung chớp: trắng → đen gai tím
    ctx.restore(); }
  for (const f of fighters) if (f.type === 'crazydavecat' && !f.dead) _cdvBankDraw(f); }
// ☀️ số mặt trời đang có — DƯỚI CHÂN (trên đầu chỉ có thanh máu)
function _cdvBankDraw(f) { const S = _cdvS(f), u = _cdvU(), p = S.pop > 0 ? 1 + 0.25 * Math.sin(S.pop / 14 * Math.PI) : 1, fs = 14 * u * p, y = _footY(f) + 7 * u, t = String(S.bank); ctx.save(); ctx.font = PXF(fs); ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round'; const w = ctx.measureText(t).width, z = fs * 1.35, x = f.x - (w + z) / 2;
  if (_cdvImgOk()) _cdvCell(CDV_SUN_C, x, y - z / 2, z); ctx.lineWidth = fs * 0.3; ctx.strokeStyle = '#15121a'; ctx.strokeText(t, x + z * 1.05, y); ctx.fillStyle = '#ffd93b'; ctx.fillText(t, x + z * 1.05, y); ctx.restore(); }
// 🏪 hàng thẻ hạt giống dưới sàn: đang để dành = đổ vàng dần · đủ tiền = sáng · còn sống = viền xanh · hết = dấu X
function _cdvShopDraw() { const f = fighters.find(o => o.type === 'crazydavecat' && !o.dead); if (!f || !_cdvImgOk()) return; const S = _cdvS(f), u = _cdvU(), gp = 5 * u, two = picks.some((_, i) => (getSlotChar(i) || {}).charKey === 'battlecat'), cw0 = (W - gp * 6) / 7, cw = cw0 * (two ? 0.72 : 1), ch = cw * 1.28, X0 = (W - cw * 7 - gp * 6) / 2, y = H + W * 0.055 + (two ? cw0 * 1.28 + 5 * u : 0), nx = CDV_PLANTS.findIndex((p, i) => !(S.used & (1 << i)));
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  CDV_PLANTS.forEach((D, i) => { const x = X0 + i * (cw + gp), used = !!(S.used & (1 << i)), live = used && (cdvPlants.concat(cdvBury).some(c => c.owner === f && c.kind === D.k && !c.dead) || cdvToss.some(q => q.f === f && q.D === D)), gone = used && !live, cur = i === nx, box = () => { ctx.beginPath(); ctx.roundRect(x, y, cw, ch, 7 * u); };
    box(); ctx.fillStyle = live ? '#d9f2c4' : used ? '#2b3046' : cur ? '#5a4524' : '#2f3a2c'; ctx.fill();
    if (cur) { ctx.save(); ctx.clip(); const k = Math.min(1, S.bank / D.price); ctx.fillStyle = '#e0a21a'; ctx.fillRect(x, y + ch * (1 - k), cw, ch * k); ctx.restore(); }
    box(); ctx.lineWidth = (cur || live ? 3 : 1.6) * u; ctx.strokeStyle = live ? '#5fd04a' : cur ? '#ffe27a' : '#15121a'; ctx.stroke();
    const a = cw * 0.84 * (D.k === 'dragon' ? 1.62 : D.v); ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, cw, ch, 7 * u); ctx.clip(); ctx.globalAlpha = live || cur ? 1 : 0.55; _cdvCell(D.c, x + (cw - a) / 2 + (D.k === 'dragon' ? cw * 0.1 : 0), y + cw * 0.96 - a, a); ctx.restore();
    const fs = cw * 0.235; ctx.font = PXF(fs.toFixed(1)); ctx.lineWidth = fs * 0.3; ctx.strokeStyle = '#15121a'; ctx.strokeText(D.price, x + cw / 2, y + ch - fs * 0.72); ctx.fillStyle = used ? '#cfd6ea' : '#ffd93b'; ctx.fillText(D.price, x + cw / 2, y + ch - fs * 0.72);
    if (gone) { box(); ctx.fillStyle = 'rgba(10,12,22,0.5)'; ctx.fill(); ctx.lineWidth = 3.5 * u; ctx.strokeStyle = '#ef5350'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + cw * 0.22, y + ch * 0.22); ctx.lineTo(x + cw * 0.78, y + ch * 0.78); ctx.moveTo(x + cw * 0.78, y + ch * 0.22); ctx.lineTo(x + cw * 0.22, y + ch * 0.78); ctx.stroke(); } });
  ctx.restore(); }
