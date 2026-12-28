// 🕶️ ===== SUNG JIN-CHAD — AURA FARMING (anh 28/12/2026) — khối SJ* / _sj* =====
// ẢNH GỐC = gif anh gửi (tenor 9784079221226254113 "mogger sung jin woo"): mặt nghiêng, tay chỉ quai hàm, CẰM NHỌN DÀI VÔ TẬN, mắt loé, lật trái phải theo nhịp.
//   (anh 28/12 "vẽ thêm các pose đi") + 6 dáng GPT vẽ từ ảnh gốc, khung 960×800 khớp chỗ tai với ảnh gốc: khoanh tay · che mặt · vuốt tóc · chỉnh cổ áo · quay lưng · đưa tay gọi bóng.
//   Khung 10 / 52 tách nền → SJ_IDLE; SJ_NOJAW = cùng ảnh bỏ phần cằm nhọn (lúc MOG kéo dài chính cái cằm trong ảnh gốc ra đâm địch, _sjJaw).
// Hắn không đấm phát nào: chỉ đứng tạo dáng, BÓNG CỦA CHÍNH ĐỐI THỦ đánh thay. Bộ chiêu anh chốt 28/12:
//   • AURA FARM: VỪA ĐI VỪA GIẬT kiểu edit CapCut (anh 28/12), QUAY MẶT CHỖ KHÁC: mỗi phách vọt 1 bước rồi khựng + đổi dáng, theo nhịp nhạc (sj_beat = nhạc meme aura farming, 130 BPM), aura nhảy dưới chân. Bị đánh lúc đang tạo dáng mà vẫn không nhìn → aura cộng GẤP ĐÔI.
//   • MOG (anh 28/12 đổi): địch TỚI GẦN → lật mặt về phía nó, mắt loé tím, cằm kéo dài đâm tới, địch văng lùi. Đòn thường, có hồi.
//   • ARISE (anh 28/12: "thành skill bình thường"): 5s 1 lần, gọi 1 BÓNG, tối đa 4. Bóng = MEME ĐÃ THUA HẮN trên leaderboard (SJ_THUA, js/sungjinchad-bong.js, make.js tự ghi); chưa đủ 3 con thì lấp bằng LÍNH BÓNG TỐI thường (SJ_KIEM · SJ_GIAO).
//   • HẠNG E → S (anh 28/12): aura không bị tiêu, chỉ mất khi ăn đòn. D cằm xa hơn · C bóng cắn nhanh · B cằm nhanh · A gọi 2 bóng / lần · S LÃNH ĐỊA: aura trùm cả sân chừng nào còn giữ hạng S, địch chậm lại, ARISE nâng cấp: bóng trồi lên LIÊN TỤC quanh địch (0.4s 1 con), cắn 1 phát rồi tan, con khác lên thay (anh 28/12). Mốc: SJ.RANK.
//     Ăn đòn: aura tụt đúng bằng số dame; đủ 1000 aura (hạng S) thì hết tụt, chỉ choáng / khống chế mới cắt được. Bị choáng / khống chế: aura CÒN MỘT NỬA (4s mới tính lại 1 lần). Hạng rớt theo aura.
//   • QUÊ: bị tóm / quật / hất ngã (khống chế cứng, hoặc 1 cú đánh gần ≥150) → aura còn nửa + bóng tan hết + nhạc tắt (chỗ tạo lật kèo). Choáng thường: chỉ mất nửa aura.
//   • RÚT BÓNG (anh 28/12 "bỏ chiêu kết liễu, thằng thua bị trích xuất bóng, làm nhanh lúc dưới 100 máu, không kéo dài clip"): địch < 100 máu → bóng bị giật ra khỏi người trong 0.6s NGAY GIỮA TRẬN, không khựng ai, không thêm dame; bóng đó đứng về phía hắn.
// Số dame / giây trong SJ là Claude TỰ ĐẶT. Bóng KHÔNG có máu, không ai đánh trúng được (không phải quân triệu hồi có máu) → chỉ mất khi hắn bị quê / chết.
// Đồng hồ = bước logic (_egTps() bước / giây thật) → sim.js / render-match ra cùng trận. KHÔNG dùng Math.random (băm theo số thứ tự).
// Nạp TRƯỚC game.js → mọi thứ của game chỉ gọi BÊN TRONG hàm.
const SJ = { RANK: [0, 200, 400, 600, 800, 1000], ARISE_S: 5, AR1_S: 1.5, STUN_S: 0.45, LD_SLOW: 0.65, LD_AR_S: 0.4, LD_MIN_S: 3, LD_RISE_S: 0.22, GAIN: 100, GAIN_S: 0.4, BPM: 130, VIS: 1.2,
  MOG_S: 0.6, MOG_AT_S: 0.13, MOG_DMG: 70, MOG_R: 1.6, MOG_NEAR: 1.7, MOG_CD_S: 1.6,
  STEP: 40, MAX: 4, WAIT_S: 0.3, RISE_S: 0.45, BITE: 15, LD_BITE: 10, BITE_S: 1, SPD: 2.9,
  MAX_A: 4, EMB_S: 1.3, EMB_CD_S: 4, EMB_DMG: 150,
  RUT_HP: 100, RUT_S: 0.6 };
const SJ_IMG = {};
for (const [k, s] of [['idle', 'SJ_IDLE'], ['nojaw', 'SJ_NOJAW'], ['cross', 'SJ_CROSS'], ['face', 'SJ_FACE'], ['hair', 'SJ_HAIR'], ['collar', 'SJ_COLLAR'], ['back', 'SJ_BACK'], ['arise', 'SJ_ARISE']]) { const im = new Image(); im._noMask = true; im._sjv = true; im._sjk = k === 'idle' || k === 'nojaw' ? 1 : 960 / 720; im.onload = () => { im._crop = { sx: 0, sy: 0, sw: im.naturalWidth, sh: im.naturalHeight }; }; im.src = 'assets/img/sungjinchad/' + s + '.webp'; SJ_IMG[k] = im; }
const SJ_PT = { cam: [0.665, 0.55], ham: [0.381, 0.595], mui: [0.9625, 0.975], mat: [0.5625, 0.336], mat2: [0.65, 0.361] };   // điểm trên ảnh (tỉ lệ): cằm · góc hàm · mũi nhọn · 2 mắt
const SJ_DANG = ['idle', 'cross', 'face', 'back', 'idle', 'hair', 'collar', 'cross', 'idle', 'face', 'hair', 'back'];   // mỗi phách 1 dáng
// lính quèn đúng chất Solo Leveling (thân đen tuyền, mảng sáng tím cắt gắt; anh 28/12 "lính cùi thôi, k lấy tướng"): mỗi ảnh 4 khung ngang: thủ · vung · chém · theo đà, chân sau ghim 1 chỗ, đứng cao 300px
const SJ_LINH = []; for (const i of ['KIEM', 'GIAO']) { const im = new Image(); im._noMask = true; im.src = 'assets/img/sungjinchad/SJ_' + i + '.webp'; SJ_LINH.push(im); }
const _sjKh = s => s.ph === 'rise' ? (s.tam ? 1 : 0) : s.atk > 7 ? 2 : s.atk > 0 || s.ph === 'out' ? 3 : s.ph === 'fight' && s.nr && s.cd <= 9 ? 1 : 0;
let SJ_QUAN = null;      // đội quân: ảnh các meme đã thua (8 con mới nhất) + lính thường nếu chưa đủ 3
function _sjQuan() { if (!SJ_QUAN) { const T = typeof SJ_THUA !== 'undefined' ? SJ_THUA.slice(0, 8) : []; SJ_QUAN = T.map(t => { const im = new Image(); im._noMask = true; im.src = t[1]; return im; }); if (T.length < 3) SJ_QUAN.push(...SJ_LINH); } return SJ_QUAN; }
let sjSh = [];           // bóng: {f chủ, e nguồn, x, y, ph: wait|rise|fight|rut|out, t, i, cd, atk, snap}
let sjFx = [];           // chữ nảy + loé mắt
let sjSeq = 0;
function _sjReset() { sjSh = []; sjFx = []; sjSeq = 0; }

const _sjU = () => W / 480;
const _sjT = s => Math.round(s * _egTps());   // giây → bước logic
const _sjEz = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
const _sjH = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
function _sjS(f) { if (!f._sj) _sjQuan(); return f._sj || (f._sj = { aura: 0, rk: 0, gain: 0, arCd: _sjT(SJ.AR1_S), poseT: 0, pose: 0, mog: null, ar: 0, emb: 0, embCd: 0, ccWas: false, ld: 0, ldT: 0, ldH: 0, nQ: 0, nMog: 0, nAr: 0, nEmb: 0, nRut: 0 }); }
const _sjKo = () => typeof koWinner !== 'undefined' && !!koWinner;
function _sjOk(o, f) { return !!o && o.team !== f.team && !o.dead && o.hp > 0 && !(typeof _sdGone === 'function' && _sdGone(o)); }
function _sjFoes(f) { return [...fighters.filter(o => _sjOk(o, f)), ...(typeof _summonFoes === 'function' ? _summonFoes(f.team) : [])]; }
function _sjNear(f, x, y) { let e = null, bd = 1e9; for (const o of _sjFoes(f)) { const d = Math.hypot(o.x - x, o.y - y) + (fighters.includes(o) ? 0 : 160); if (d < bd) { bd = d; e = o; } } return e; }
function _sjMain(f) { let e = null, bd = 1e9; for (const o of fighters) if (_sjOk(o, f) && !o._smnOwner) { const d = Math.hypot(o.x - f.x, o.y - f.y); if (d < bd) { bd = d; e = o; } } return e; }
function _sjMine(f) { return sjSh.filter(s => s.f === f && s.ph !== 'out' && !s.tam); }
function _sjTxt(o, txt, col, big, side) { if (big) for (let i = sjFx.length - 1; i >= 0; i--) if (sjFx[i].big && sjFx[i].o === o) sjFx.splice(i, 1);   // 1 con chỉ 1 chữ lớn 1 lúc
  sjFx.push({ k: 'txt', o, side, x: o.x, y: o.y, txt, col, big: !!big, t: 0, T: _sjT(big ? 1.1 : 0.7), sd: ++sjSeq }); }
// khống chế cứng = bị quê. The World của Jotaro / Larry tắt TV là cả thế giới đứng, hắn không "bị quật" → không tính
function _sjCc(f) { return ((typeof _hardCC === 'function' && _hardCC(f)) && !((f._jtStopT || 0) > 0) && !((f._nlPauseT || 0) > 0)); }

// ───────── TICK từng con (trong _updateCore; chạy cả lúc choáng)
function _sjTick(f) { const B = _sjS(f);
  if (f.dead) { _sjDrop(f); _sjMusOff(B); return; }
  if ((f._introLock || 0) > 0) return;
  if (B.embCd > 0) B.embCd--; if (B.arCd > 0) B.arCd--; if (B.lossT > 0) B.lossT--; if (B.mogCd > 0) B.mogCd--; if (B.ar > 0) B.ar--;
  const cc = _sjCc(f);
  if (cc && !B.ccWas && B.embCd <= 0 && !_sjKo()) _sjQue(f, B, true);
  B.ccWas = cc;
  { const st = (f.stun || 0) >= _sjT(SJ.STUN_S); if (st && !B.stWas && !cc && B.embCd <= 0 && !_sjKo()) _sjQue(f, B, false); B.stWas = (f.stun || 0) > 0 && (B.stWas || st); }
  if (cc || (f.stun || 0) > 0 || (f._jtStopT || 0) > 0 || (typeof battleFreezeTimer !== 'undefined' && battleFreezeTimer > 0)) return;
  if (B.emb > 0) { B.emb--; return; }   // đang phủi áo cho đỡ quê: chưa farm lại
  if (_sjKo()) { B.mog = null; return; }
  if (B.mus0 == null) { B.mus0 = tick; B.mus = playSample('sj_beat', 0.55); }   // nhạc vào ngay, bị quê thì tắt rồi vào lại từ đầu
  const e = _sjMain(f); if (!e) return;
  if (B.mog) { _sjMogStep(f, B); return; }
  if (Math.abs(e.x - f.x) > f.size * 0.35) f._sjF = e.x > f.x;   // quay mặt ra chỗ khác (địch đi ngang qua đầu thì không lật liên tục)
  { const nh = 3600 / SJ.BPM, d = tick - B.mus0; B.pose = Math.floor(d / nh); B.poseT = d - B.pose * nh; }   // 1 phách 1 dáng, bám đồng hồ thật của nhạc
  _sjBuoc(f, B);
  if (++B.gain >= _sjT(SJ.GAIN_S)) { B.gain = 0; _sjAura(f, B, SJ.GAIN); }
  // 🌑 ARISE: 5s 1 lần (hạng A: 2 bóng)
  if (!(B.arCd > 0)) { const mx = B.rk >= 4 ? SJ.MAX_A : SJ.MAX, n = Math.min(B.rk >= 4 ? 2 : 1, mx - _sjMine(f).length); if (n > 0) { B.arCd = _sjT(SJ.ARISE_S); B.nAr++; B.ar = _sjT(SJ.WAIT_S + SJ.RISE_S);
    for (let i = 0; i < n; i++) sjSh.push({ f, e, src: e, q: B.nQ++, x: e.x + (n > 1 ? (i ? 1 : -1) * e.size * 0.8 : 0), y: e.y, ph: 'wait', t: 0, i: _sjMine(f).length, cd: 0, atk: 0, snap: null, sd: ++sjSeq, cam: i > 0 }); return; } }
  // 🌑 LÃNH ĐỊA: bóng trồi lên liên tục quanh địch
  if (B.ldH > 0 && ++B.ldT >= _sjT(SJ.LD_AR_S)) { B.ldT = 0; const a = (B.ldN = (B.ldN || 0) + 1) * 2.4, r = (e.size || 40) * 1.9, m = (e.size || 40) * 0.8; if (B.ldN % 3 === 1) playSample('sj_arise', 0.3);
    sjSh.push({ f, e, src: e, q: B.nQ++, tam: true, x: Math.max(m, Math.min(W - m, e.x + Math.cos(a) * r)), y: Math.max(m, Math.min(H - m, e.y + Math.sin(a) * r)), ph: 'rise', t: 0, i: 0, a, cd: 0, atk: 0, snap: null, sd: ++sjSeq, fl: Math.cos(a) > 0 }); }
  // 🔪 địch tới gần → đâm cằm
  if (!(B.mogCd > 0) && !(B.ar > 0)) { const n = _sjNear(f, f.x, f.y); if (n && Math.hypot(n.x - f.x, n.y - f.y) - f.size - (n.size || 40) <= f.size * (B.rk >= 1 ? 2.6 : SJ.MOG_NEAR)) { B.mogCd = _sjT(B.rk >= 3 ? 1.1 : SJ.MOG_CD_S); B.nMog++; B.mog = { t: 0, e: n, hit: false }; } } }

function _sjMusOff(B) { B.mus0 = null; const a = B.mus; B.mus = null; if (a) try { a.pause(); } catch (e) {} }
const SJ_RK = ['E', 'D', 'C', 'B', 'A', 'S'];
function _sjAura(f, B, n) { const M = SJ.RANK[5]; if (n > 0 && B.aura >= M) return; B.aura = Math.max(0, Math.min(M, B.aura + n)); let r = 0; while (r < 5 && B.aura >= SJ.RANK[r + 1]) r++;
  if (r > B.rk) { B.up = _sjT(0.5); B.nUp = (B.nUp || 0) + 1; if (r > (B.rkM || 0)) { B.rkM = r; _sjTxt(f, r === 5 ? "AURA DOMAIN" : "RANK " + SJ_RK[r], r === 5 ? "#ffd86b" : "#e6d2ff", true, _sjMain(f) && _sjMain(f).x > f.x ? -1 : 1); playSample("sj_mog", 0.55 + r * 0.07); addShake(2 + r, 4); } }
  B.rk = r; if (n > 0) sjFx.push({ k: 'gain', o: f, n, t: 0, T: _sjT(0.55), sd: ++sjSeq }); }
// ăn đòn → aura tụt bằng số dame (gọi trong _takeDamageCore); cú đánh gần thật mạnh = bị hất ngã
function _sjOnHit(f, dmg, dot, atk) { const B = _sjS(f); if (!(dmg > 0) || _sjKo() || B.aura >= SJ.RANK[5]) return;   // đủ 1000 aura (hạng S): đòn đánh không làm tụt nữa, chỉ choáng / khống chế
  if (!dot && dmg >= SJ.EMB_DMG && atk && atk.takeDamage && B.embCd <= 0 && Math.hypot(atk.x - f.x, atk.y - f.y) - f.size - (atk.size || 20) <= MELEE_REACH + 20) { _sjQue(f, B, true); return; }
  const n = Math.min(B.aura, Math.round(dmg)); if (n <= 0) return; _sjAura(f, B, -n); if (n >= 20 && !(B.lossT > 0)) { B.lossT = _sjT(0.3); sjFx.push({ k: 'gain', o: f, n: -n, t: 0, T: _sjT(0.7), sd: ++sjSeq }); } }

// 👁️ MOG: quay đầu liếc → loé mắt → cằm đâm, địch văng
function _sjMogStep(f, B) { const M = B.mog; M.t++;
  if (!_sjOk(M.e, f)) M.e = _sjMain(f); const e = M.e; if (!e) { B.mog = null; return; }
  if (M.t === 1 || Math.abs(e.x - f.x) > f.size * 0.6) f._sjF = e.x < f.x;   // địch ngay trên / dưới: giữ hướng mặt, không lật giữa chiêu
  if (!M.hit && M.t >= _sjT(SJ.MOG_AT_S)) { M.hit = true;
    sjFx.push({ k: 'eye', o: f, e, t: 0, T: _sjT(0.4), sd: ++sjSeq });
    playSample('sj_mog', 0.5); playSample('sj_cam', 0.65);
    e.takeDamage(SJ.MOG_DMG, f); if (fighters.includes(e) && typeof _jyKnock === 'function') _jyKnock(e, Math.atan2(e.y - f.y, e.x - f.x), SJ.MOG_DMG); if (!(e._sjRutT > 0)) _sjTxt(e, 'MOGGED', '#c79bff', false, e.x < f.x ? -1 : 1);
    if (typeof _hitSummonsArea === 'function') _hitSummonsArea(f.team, e.x, e.y, (e.size || 40) * SJ.MOG_R, SJ.MOG_DMG, f, e);
    addShake(3, 4); }
  if (M.t >= _sjT(SJ.MOG_S)) B.mog = null; }
// 😳 QUÊ: aura còn một nửa. hard = bị khống chế cứng / quật: thêm bóng tan hết + nhạc tắt
function _sjQue(f, B, hard) { B.nEmb++; const had = B.aura; _sjAura(f, B, -Math.ceil(B.aura / 2)); B.gain = 0; B.mog = null; B.emb = _sjT(hard ? SJ.EMB_S : 0.4); B.embCd = _sjT(SJ.EMB_CD_S); if (had > 0) _sjTxt(f, '-50% AURA', '#ff5a5a', true); playSample('sj_que', hard ? 0.8 : 0.5);
  if (hard) { B.ldH = 0; _sjDrop(f); _sjMusOff(B); } }
function _sjDrop(f) { for (const s of sjSh) if (s.f === f && s.ph !== 'out') { s.ph = 'out'; s.t = 0; } }

// 🌑 RÚT BÓNG: chỉ là hoạt cảnh chạy song song với trận (không giữ ai, không dame, không kéo dài clip)
function _sjRut(f, o) { const B = _sjS(f), u = _sjU(), c = f.x < o.x ? -1 : 1, sz = o.size || 40; o._sjRutBy = f; o._sjRutT = _sjT(SJ.RUT_S); B.nRut++;
  const m = sz * 1.1, x1 = Math.max(m, Math.min(W - m, o.x + c * sz * 1.7)), y1 = o.y - sz * 2.3 < m ? Math.min(H - m, o.y + sz * 1.9) : o.y - sz * 1.7;
  sjSh.push({ f, e: o, src: o, x: o.x, y: o.y, x0: o.x, y0: o.y, x1, y1, ph: 'rut', t: 0, i: _sjMine(f).length, cd: 0, atk: 0, snap: null, sd: ++sjSeq, fl: c > 0 });
  if (!B.mog && !(B.emb > 0)) B.ar = Math.max(B.ar, _sjT(SJ.RUT_S)); _sjTxt(o, 'EXTRACTED', '#b07bff', true, -c); playSample('sj_arise', 0.85); addShake(3, 5); }

// 🕺 ĐI GIẬT (anh 28/12 "vừa đi vừa giật giật kiểu capcut"): đầu phách vọt nhanh 1 bước rồi khựng hẳn; lượn quanh giữa sân, không né, không đuổi. Bị đẩy vào mép thì tự lượn ra.
function _sjBuoc(f, B) { if (B.ar > 0) return; if (typeof _hitMul === 'function' && f._hrM > 1 && _hitMul(f) > 1.25) return; const u = _sjU(), mx = f.size * 1.9, mt = f.size * 2.5, mb = f.size * 2.1;
  if (B.bk !== B.pose) { B.bk = B.pose; let g = B.di;   // phách mới: chọn chỗ tới
    if (!g || --g.n <= 0 || Math.hypot(g.x - f.x, g.y - f.y) < 30 * u) { const s = (B.wp = (B.wp || 0) + 1) + (f.slotIdx || 0) * 31; g = B.di = { x: mx + (W - 2 * mx) * _sjH(s * 1.7 + 3), y: mt + (H - mt - mb) * _sjH(s * 2.9 + 8), n: 6 }; }
    const d = Math.hypot(g.x - f.x, g.y - f.y) || 1; B.hx = (g.x - f.x) / d; B.hy = (g.y - f.y) / d; }
  const v = SJ.STEP * u * Math.exp(-B.poseT / 4.5) / 5; f.x += (B.hx || 0) * v; f.y += (B.hy || 0) * v; }

// ───────── đi lại: tự bước theo phách (_sjBuoc), không dùng đà của game; bị đòn mạnh đẩy thì vẫn trượt theo đà
function _sjMove(f) { return !(typeof _hitMul === 'function' && f._hrM > 1 && _hitMul(f) > 1.25); }

// ───────── THẾ GIỚI (mỗi bước)
function _sjWorldTick() { const J = fighters.filter(f => f.type === 'sungjinchad' && !f.dead);
  for (const o of fighters) { if ((o._sjRutT || 0) > 0) o._sjRutT--; if ((o._sjLdT || 0) > 0) o._sjLdT--; }
  for (let i = sjFx.length - 1; i >= 0; i--) if (++sjFx[i].t >= sjFx[i].T) sjFx.splice(i, 1);
  for (const f of J) { const B = _sjS(f); _sjAuTick(f, B); if (B.rk >= 5) B.ldH = _sjT(SJ.LD_MIN_S); else if (B.ldH > 0) B.ldH--; const S = B.ldH > 0 && !_sjKo(); B.ld += ((S ? 1 : 0) - B.ld) * (S ? 0.3 : 0.1); B.ldO = B.ld > 0.02 ? (B.ldO || 0) + 1 : 0;
    for (const o of fighters) { if (o.team === f.team || o._smnOwner) continue; if (S && !o.dead) o._sjLdT = 4; if (!o._sjRutBy && o.hp < SJ.RUT_HP && !(typeof _sdGone === 'function' && _sdGone(o))) _sjRut(f, o); } }
  if (!J.length && !sjSh.length) return;
  const u = _sjU(), wT = _sjT(SJ.WAIT_S), rT = _sjT(SJ.RISE_S);
  for (let i = sjSh.length - 1; i >= 0; i--) { const s = sjSh[i], f = s.f; s.t++; if (s.atk > 0) s.atk--;
    if (s.ph === 'out') { if (s.t >= _sjT(0.4)) sjSh.splice(i, 1); continue; }
    if (f.dead) { s.ph = 'out'; s.t = 0; continue; }
    if (s.ph === 'wait') { if (s.t >= wT) { s.ph = 'rise'; s.t = 0; if (!s.cam) { _sjTxt(f, 'ARISE', '#b07bff', true); playSample('sj_arise', 0.85); addShake(3, 5); } } continue; }
    if (s.ph === 'rise') { if (s.t >= (s.tam ? _sjT(SJ.LD_RISE_S) : rT)) { s.ph = 'fight'; s.t = 0; s.cd = s.tam ? 0 : _sjT(0.15); } continue; }
    if (s.ph === 'rut') { const k = _sjEz((s.t / _sjT(SJ.RUT_S) - 0.25) / 0.75), o = s.src; if (!o.dead) { s.x1 += o.x - s.x0; s.y1 += o.y - s.y0; s.x0 = o.x; s.y0 = o.y; } s.x = s.x0 + (s.x1 - s.x0) * k; s.y = s.y0 + (s.y1 - s.y0) * k; if (s.t >= _sjT(SJ.RUT_S)) { s.ph = 'fight'; s.t = 0; s.cd = _sjT(0.3); } continue; }
    if (s.tam && ((s.bit && s.atk <= 0) || s.t > _sjT(1.4))) { s.ph = 'out'; s.t = 0; continue; }
    // đánh: vây quanh địch, tới nhịp thì chồm vào
    const e = _sjNear(f, s.x, s.y); if (!e || _sjKo()) continue; s.e = e;
    const M = _sjMine(f), n = Math.max(1, M.length), a = s.tam ? s.a : M.indexOf(s) / n * Math.PI * 2 + 0.35, R = (e.size || 20) + f.size * 0.85, mg = f.size * 0.95, cx = Math.cos(a) * R, cy = Math.sin(a) * R * 0.8, lat = (v, c, L) => v + c < mg || v + c > L - mg ? v - c * 0.8 : v + c, tx = Math.max(mg, Math.min(W - mg, lat(e.x, cx, W))), ty = Math.max(mg, Math.min(H - mg, lat(e.y, cy, H)));   // dàn đều quanh địch; địch sát mép thì đứng sang phía còn sân
    const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy) || 1, ld = f._sj && f._sj.ldH > 0, rk = f._sj ? f._sj.rk : 0, v = Math.min(d, SJ.SPD * (ld ? 1.6 : 1) * u); s.x += dx / d * v; s.y += dy / d * v; s.fl = e.x < s.x;
    s.nr = d < 34 * u; if (s.cd > 0) { s.cd--; continue; }
    if (d < (s.tam ? 30 : 14) * u) { s.bit = true; s.cd = _sjT(ld || rk >= 2 ? 0.7 : SJ.BITE_S); s.atk = 14; e.takeDamage(s.tam ? SJ.LD_BITE : SJ.BITE, f); playSample('hit_light', 0.45, 0.2); } } }

// ───────── KHUNG + DÁNG
function _sjFL(f) { return _sjFL0(f) !== _sjLat(f); }
const _sjGiat = f => { const B = f._sj; return !!B && B.mus0 != null && !B.mog && !(B.emb > 0) && !(B.ar > 0) && !((f.stun || 0) > 0) && !_sjCc(f) && !_sjKo(); };   // đang đi giật theo nhạc
const _sjLat = f => _sjGiat(f) && f._sj.pose % 4 === 3 && f._sj.poseT >= 4 && f._sj.poseT < 10;   // phách thứ 4: lật mặt chớp nhoáng rồi về
function _sjFL0(f) { if (f._sjF == null) { const e = _sjMain(f); f._sjF = e ? e.x > f.x : false; } return f._sjF; }   // ảnh gốc nhìn sang PHẢI → true = lật
const _sjImgOk = im => !!(im && im.complete && im.naturalWidth > 0);
function _sjFrame(f) { const B = f._sj, k = !B ? 'idle' : (typeof _hardCC === 'function' && _hardCC(f)) ? (f._sjK || 'idle') : B.mog ? 'nojaw' : B.emb > 0 ? 'idle' : B.ar > 0 ? 'arise' : SJ_DANG[(B.pose || 0) % SJ_DANG.length]; f._sjK = k === 'nojaw' ? 'idle' : k; return _sjImgOk(SJ_IMG[k]) ? SJ_IMG[k] : _sjImgOk(SJ_IMG.idle) ? SJ_IMG.idle : null; }
function _sjPose(f) { if (typeof _hardCC === 'function' && _hardCC(f)) return f._sjLast || null; return (f._sjLast = _sjPose0(f)); }   // khống chế cứng: đứng im đúng dáng
function _sjPose0(f) { const B = f._sj; if (!B) return null; const c = _sjFL(f) ? -1 : 1, s = f.size;
  if (B.emb > 0) { const k = B.emb / _sjT(SJ.EMB_S); return [1 + 0.05 * k, 1 - 0.1 * k, 0, s * 0.12 * k, 0.12 * k * c]; }
  if (B.mog) { const k = Math.min(1, B.mog.t / _sjT(SJ.MOG_AT_S)); const e = B.mog.e, T = _sjT(SJ.MOG_S), o = B.mog.t > T * 0.7 ? Math.max(0, (T - B.mog.t) / (T * 0.3)) : 1, g = e ? Math.atan2(e.y - f.y, Math.abs(e.x - f.x)) - 0.74 : 0;   // cằm gốc chúc xuống ~42° → ngửa / cúi cả đầu cho mũi cằm chĩa về địch
    return [1 + 0.05 * k, 1 + 0.05 * k, 0, -s * 0.04 * k, Math.max(-0.55, Math.min(0.5, g)) * k * o * c]; }
  if (B.ar > 0) { const k = Math.sin(Math.min(1, B.ar / _sjT(SJ.WAIT_S + SJ.RISE_S)) * Math.PI); return [1, 1 + 0.05 * k, 0, -s * 0.06 * k, -0.07 * k * c]; }
  if (!_sjGiat(f)) return [1, 1, 0, 0, 0];
  // giật kiểu CapCut: đầu phách bật mạnh, nửa phách giật thêm cái nhẹ; hình nhảy từng nấc 2 khung cho đúng chất edit
  const n = B.pose || 0, q = Math.floor(B.poseT / 2) * 2, h = 1800 / SJ.BPM, nua = q >= h, p = nua ? q - h : q, A = nua ? 0.45 : 1, e = Math.exp(-p / 4.5) * A, sg = Math.floor(p / 2) % 2 ? -1 : 1, to = [-0.06, 0.05, 0.09, -0.03][n % 4], kieu = n % 4;
  const z = kieu === 1 ? -0.13 * e : 0.2 * e;   // phóng vào / phóng ra xen kẽ
  return [1 + z, 1 + z * (kieu === 1 ? 0.4 : 1), (kieu === 2 ? 0.2 : 0.09) * s * e * sg, -s * (0.06 * e + (kieu === 0 ? 0.14 * e : 0)), (to + (kieu === 3 ? 0.2 : 0.1) * e * sg) * c]; }

// ───────── VẼ
const SJ_FS = `uniform sampler2D src; uniform float t,sd,al,sg; void main(){
  float n=fbm(vec2(uv.x*6.+sd,uv.y*5.-t*2.)), m=fbm(vec2(uv.x*13.-sd,uv.y*9.-t*3.2)); vec2 w=vec2((n-.5)*.045,0.); vec4 c=texture2D(src,uv+w*.3);
  float mn=min(min(texture2D(src,uv+vec2(.014,0.)).a,texture2D(src,uv-vec2(.014,0.)).a),min(texture2D(src,uv+vec2(0.,.014)).a,texture2D(src,uv-vec2(0.,.014)).a)), rim=c.a*(1.-mn);
  float f=0.; for(int i=1;i<8;i++){ float s=float(i); f=max(f,texture2D(src,uv+w*s*.55-vec2(0.,s*.024)).a*(1.-s/8.)); } f*=smoothstep(.36,.62,n*.6+m*.4);
  float lu=dot(c.rgb,vec3(.3,.59,.11)); vec3 th=mix(vec3(.018,.006,.045),vec3(.27,.12,.55),smoothstep(.3,1.,lu)*.62)+vec3(.62,.30,1.)*rim; th+=step(1.5,sg)*vec3(.24,.13,.45)*smoothstep(.12,.72,lu); th=mix(th,c.rgb*1.06+vec3(.60,.34,1.)*rim*.95,step(.5,sg)*(1.-step(1.5,sg)));   // 1 = lính (giữ đúng màu vẽ) · 2 = meme đã thua (nâng nét mặt cho nhận ra)

  vec3 lua=mix(vec3(.05,.01,.12),vec3(.52,.22,1.),f*f); float a=max(c.a,f*.9); vec3 col=mix(lua,th,c.a); gl_FragColor=vec4(min(col,vec3(1.))*a*al,a*al); }`;
// chụp hình con địch lúc rơi bóng (từ đúng khung đang vẽ), chừa mép cho lửa bóng
function _sjSnap(s) { if (s.snap) return s.snap;
  if (s.q != null) { const Q = _sjQuan(), im = Q[s.q % Q.length]; if (!_sjImgOk(im)) return null;
    if (SJ_LINH.includes(im)) { const w = im.naturalWidth / 4, h = im.naturalHeight, n = _sjKh(s), p = 60, K = s.f.size * 2.8 / 300, A = im._sjSn || (im._sjSn = []);
      if (!A[n]) { const cv = A[n] = document.createElement('canvas'); cv.width = Math.round(w + p * 2); cv.height = Math.round(h + p * 2); cv.getContext('2d').drawImage(im, w * n, 0, w, h, p, p, w, h); }
      return { cv: A[n], w: A[n].width * K, h: A[n].height * K, body: 300 * K, oy: -(h - 300) / 2 * K, sg: 1 }; }
    const w0 = im.naturalWidth, h0 = im.naturalHeight, K = Math.min(s.f.size * 2.5 / h0, s.f.size * 2.7 / w0);   // ảnh gốc → cỡ trên sân
    if (!im._sjSn) { const k = 260 / Math.max(w0, h0), p = 60, cv = document.createElement('canvas'); cv.width = Math.round(w0 * k + p * 2); cv.height = Math.round(h0 * k + p * 2); cv.getContext('2d').drawImage(im, p, p, w0 * k, h0 * k); im._sjSn = { cv, k }; }
    const S = im._sjSn; return (s.snap = { cv: S.cv, w: S.cv.width / S.k * K, h: S.cv.height / S.k * K, body: h0 * K, sg: 2 }); }
  const L = s.src && s.src._lastSprite; if (!L || !L.img || !(L.dw > 0) || !(L.dh > 0)) return null;
  const k = 260 / Math.max(L.dw, L.dh), w = L.dw * k, h = L.dh * k, p = 60, cv = document.createElement('canvas'); cv.width = Math.round(w + p * 2); cv.height = Math.round(h + p * 2);
  try { cv.getContext('2d').drawImage(L.img, L.sx, L.sy, L.sw, L.sh, p, p, w, h); } catch (e) { return null; }
  return (s.snap = { cv, w: cv.width / k, h: cv.height / k, body: L.dh, fl: !!(L.fl || L.flip) }); }
function _sjShadow(s) { const P = _sjSnap(s); if (!P) return; const u = _sjU(), wT = _sjT(SJ.WAIT_S), rT = _sjT(s.tam ? SJ.LD_RISE_S : SJ.RISE_S); if (s.ph === 'rut') { _sjRutVe(s, P); return; }
  const up = s.ph === 'wait' ? 0 : s.ph === 'rise' ? _sjEz(s.t / rT) : 1, al = s.ph === 'out' ? Math.max(0, 1 - s.t / _sjT(0.4)) : 1, fy = s.y + P.body * 0.48;
  const pool = s.ph === 'wait' ? _sjEz(s.t / wT) : s.ph === 'rise' ? 1 : 0.55;
  ctx.save(); ctx.globalAlpha = al * 0.85; ctx.fillStyle = '#0d0418'; ctx.strokeStyle = '#8a48ff'; ctx.lineWidth = 1.6 * u; ctx.beginPath(); ctx.ellipse(s.x, fy, P.body * 0.46 * pool, P.body * 0.13 * pool, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();   // vũng bóng dưới chân
  if (up <= 0) return;
  const im = typeof VfxGL !== 'undefined' && VfxGL.shader && VfxGL.init() ? VfxGL.shader('sj_BONG', SJ_FS, P.cv.width, P.cv.height, { t: tick / 60, sd: s.sd % 17, al: 1, sg: P.sg || 0 }, P.cv) : null;
  const lg = s.atk > 0 ? Math.sin(s.atk / 14 * Math.PI) : 0, c = s.fl ? -1 : 1, ex = s.e ? s.e.x - s.x : 0, ey = s.e ? s.e.y - s.y : 0, ed = Math.hypot(ex, ey) || 1;
  ctx.save(); ctx.globalAlpha = al * 0.95;
  if (up < 1) { ctx.beginPath(); ctx.rect(s.x - P.w, fy - P.h * 1.4, P.w * 2, P.h * 1.4); ctx.clip(); }   // trồi lên khỏi sàn: phần dưới mặt sàn chưa hiện
  ctx.translate(s.x + ex / ed * lg * 13 * u, s.y + ey / ed * lg * 13 * u + (1 - up) * P.body); ctx.rotate(lg * (P.sg === 1 ? 0.04 : 0.2) * c + Math.sin(tick * 0.07 + s.sd) * 0.03); if (s.fl) ctx.scale(-1, 1);
  const oy = P.oy || 0; if (im) ctx.drawImage(im, -P.w / 2, -P.h / 2 + oy, P.w, P.h); else { ctx.filter = 'brightness(0.18)'; ctx.drawImage(P.cv, -P.w / 2, -P.h / 2 + oy, P.w, P.h); }
  ctx.restore(); }
// 🌑 bóng bị giật ra khỏi người: dính ở thân địch, kéo dãn về phía hắn rồi đứt ra, co lại thành hình; các sợi bóng nối 2 bên đứt dần
function _sjRutVe(s, P) { const u = _sjU(), T = _sjT(SJ.RUT_S), k = Math.min(1, s.t / T), m = _sjEz((k - 0.25) / 0.75), g = Math.sin(Math.min(1, k / 0.7) * Math.PI) * (k < 0.7 ? 1 : 0), dx = s.x1 - s.x0, dy = s.y1 - s.y0, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx), px = -dy / d, py = dx / d;
  ctx.save(); ctx.lineCap = 'round'; const dut = Math.max(0, (k - 0.55) / 0.45);   // sợi bóng: gốc ở thân địch, ngọn ở bóng, đứt từ giữa
  for (let i = 0; i < 7; i++) { const o = (i - 3) / 3, L = P.body * 0.42 * o, w = Math.sin(tick * 0.5 + i * 2.1) * 5 * u, x0 = s.x0 + px * L, y0 = s.y0 + py * L, x1 = s.x + px * L * 0.6, y1 = s.y + py * L * 0.6, cx = (x0 + x1) / 2 + px * w, cy = (y0 + y1) / 2 + py * w;
    for (const [col, lw] of [['#b98bff', 9], ['#1a0733', 5.5]]) { ctx.strokeStyle = col; ctx.lineWidth = Math.max(0.3, lw * u * (1 - dut) * (1 - 0.35 * Math.abs(o))); ctx.globalAlpha = 1 - dut * dut; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke(); } }
  ctx.restore();
  const im = typeof VfxGL !== 'undefined' && VfxGL.shader && VfxGL.init() ? VfxGL.shader('sj_BONG', SJ_FS, P.cv.width, P.cv.height, { t: tick / 60, sd: s.sd % 17, al: 1, sg: P.sg || 0 }, P.cv) : null;
  ctx.save(); ctx.globalAlpha = Math.min(1, k / 0.15) * 0.95; ctx.translate(s.x + Math.cos(a) * g * P.body * 0.3, s.y + Math.sin(a) * g * P.body * 0.3); ctx.rotate(a); ctx.scale(1.12 + 0.85 * g, 1.12 - 0.3 * g); ctx.rotate(-a); if (s.fl) ctx.scale(-1, 1);
  if (im) { ctx.drawImage(im, -P.w / 2, -P.h / 2, P.w, P.h); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.75 * (1 - k); ctx.drawImage(im, -P.w / 2, -P.h / 2, P.w, P.h); } else { ctx.filter = 'brightness(0.18)'; ctx.drawImage(P.cv, -P.w / 2, -P.h / 2, P.w, P.h); } ctx.restore(); }
// điểm trên ảnh → toạ độ sân (đúng phép biến đổi lúc vẽ thân)
function _sjPts(f) { const S = f._sjXf; if (!S || !S.xf || !(S.dw > 0)) return null; const L = ctx.getTransform().inverse().multiply(S.xf); return { h: S.dh, p: k => L.transformPoint(new DOMPoint((SJ_PT[k][0] - 0.5) * S.dw, (SJ_PT[k][1] - 0.5) * S.dh)) }; }
// 🔪 CẰM (anh 28/12 "như cắm tam giác vào cằm"): KÉO DÀI chính phần cằm trong ảnh gốc, liền da mặt. Cằm chia 22 lát, mỗi lát dán lại theo đường cong: gốc đi đúng hướng cằm thật rồi uốn dần về phía địch, giữa thắt lại như kéo kẹo.
//   Bắt đầu lấn vào trong mặt 1 chút (s < 0, đúng chỗ cũ) để che vết cắt của ảnh NOJAW.
function _sjTri(im, a, b, c, A, B, C) { const x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = c[0] - a[0], y2 = c[1] - a[1], dt = x1 * y2 - x2 * y1; if (Math.abs(dt) < 1e-6) return; const X1 = B[0] - A[0], Y1 = B[1] - A[1], X2 = C[0] - A[0], Y2 = C[1] - A[1];
  const m = (X1 * y2 - X2 * y1) / dt, n = (X2 * x1 - X1 * x2) / dt, p = (Y1 * y2 - Y2 * y1) / dt, q = (Y2 * x1 - Y1 * x2) / dt, gx = (A[0] + B[0] + C[0]) / 3, gy = (A[1] + B[1] + C[1]) / 3;
  ctx.save(); ctx.beginPath(); for (const v of [A, B, C]) { const dx = v[0] - gx, dy = v[1] - gy, l = Math.hypot(dx, dy) || 1, e = 1 + 0.7 / l; ctx.lineTo(gx + dx * e, gy + dy * e); } ctx.closePath(); ctx.clip();   // nới 0.7px cho khỏi hở mạch giữa các lát
  ctx.transform(m, p, n, q, A[0] - m * a[0] - n * a[1], A[1] - p * a[0] - q * a[1]); ctx.drawImage(im, 0, 0); ctx.restore(); }
function _sjJaw(f, B) { const M = B.mog, im = SJ_IMG.idle; if (!M || !M.e || !f._sjXf || f._sjXf.img !== SJ_IMG.nojaw || !_sjImgOk(im)) return; const Q = _sjPts(f); if (!Q) return; const at = _sjT(SJ.MOG_AT_S), T = _sjT(SJ.MOG_S), u = _sjU(), e = M.e;
  const A = Q.p('cam'), C = Q.p('ham'), T0 = Q.p('mui'), bx = (A.x + C.x) / 2, by = (A.y + C.y) / 2, dx0 = T0.x - bx, dy0 = T0.y - by, d = Math.hypot(e.x - bx, e.y - by) || 1, ov = (e.size || 40) * 0.4;
  const k = M.t <= at ? Math.pow(M.t / at, 3) : M.t < T * 0.55 ? 1 : 1 - _sjEz((M.t - T * 0.55) / (T * 0.45)), nay = M.t > at ? 0.05 * Math.sin((M.t - at) * 0.9) * Math.exp(-(M.t - at) / 6) : 0;   // chạm xong nảy nhẹ
  const kx = k * (1 + nay), tx = T0.x + (e.x + (e.x - bx) / d * ov - T0.x) * kx, ty = T0.y + (e.y + (e.y - by) / d * ov - T0.y) * kx, mx = bx + dx0 * 0.5, my = by + dy0 * 0.5, a0 = Math.atan2(dy0, dx0), hx = (A.x - C.x) / 2, hy = (A.y - C.y) / 2;
  const w = im.naturalWidth, h = im.naturalHeight, SA = [SJ_PT.cam[0] * w, SJ_PT.cam[1] * h], SC = [SJ_PT.ham[0] * w, SJ_PT.ham[1] * h], ST = [SJ_PT.mui[0] * w, SJ_PT.mui[1] * h], N = 22, L = [];
  for (let i = 0; i <= N; i++) { const s = -0.07 + 1.07 * i / N, r = 1 - s, sb = [(SA[0] + SC[0]) / 2, (SA[1] + SC[1]) / 2], sx = sb[0] + (ST[0] - sb[0]) * s, sy = sb[1] + (ST[1] - sb[1]) * s, qx = (SA[0] - SC[0]) / 2 * r, qy = (SA[1] - SC[1]) / 2 * r;
    const X = s < 0 ? bx + dx0 * s : r * r * bx + 2 * r * s * mx + s * s * tx, Y = s < 0 ? by + dy0 * s : r * r * by + 2 * r * s * my + s * s * ty, vx = s < 0 ? dx0 : 2 * (r * (mx - bx) + s * (tx - mx)), vy = s < 0 ? dy0 : 2 * (r * (my - by) + s * (ty - my)), g = Math.atan2(vy, vx) - a0, c = Math.cos(g), n = Math.sin(g);
    const t = r * (s > 0 ? 1 - 0.5 * k * Math.sin(Math.PI * Math.min(1, s * 1.15)) : 1), ux = (hx * c - hy * n) * t, uy = (hx * n + hy * c) * t;
    L.push({ s, a: [sx + qx * 1.02, sy + qy * 1.02], b: [sx - qx * 1.012, sy - qy * 1.012], A: [X + ux * 1.02, Y + uy * 1.02], B: [X - ux * 1.012, Y - uy * 1.012] }); }
  const mep = (tu, col, lw) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); let z = false; for (const o of L) if (o.s >= 0) { z ? ctx.lineTo(o.A[0], o.A[1]) : ctx.moveTo(o.A[0], o.A[1]); z = true; } for (let i = N; i >= 0; i--) if (L[i].s >= tu) ctx.lineTo(L[i].B[0], L[i].B[1]); ctx.stroke(); };
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; const team = typeof duoCtx !== 'undefined' && (duoCtx || ffa3Ctx);
  mep(1 - 0.62 * k - 0.45 * (1 - k), team ? _teamColor(f.team) : 'rgba(255,255,255,0.92)', Math.max(2, f.size * 0.05) * (team ? 1.8 : 1));   // viền ngoài nối tiếp viền thân; mép dưới chỉ viền khi đã ra khỏi áo
  for (let i = 0; i < N; i++) { const p = L[i], q = L[i + 1]; _sjTri(im, p.a, p.b, q.b, p.A, p.B, q.B); if (i < N - 1) _sjTri(im, p.a, q.b, q.a, p.A, q.B, q.A); }
  mep(0, '#15151b', Math.max(1, Q.h * 0.008)); ctx.restore();
  const hb = e._hbLast; if (hb && fighters.includes(e) && !e.dead && e.hp > 0 && !(typeof _duoHudOn === 'function' && _duoHudOn())) _hpBarPaint(hb.x, hb.hy, hb.bw, hb.h, { hp: e.hp, max: e.maxHp, trail: Math.max(e.hp, e._hpTrail || e.hp), num: hb.n, sh: e._wzShield || 0, ncol: (e._wzShield || 0) > 0 ? '#bbdefb' : '#ffffff', col: ffa3Ctx ? _teamColor(e.team) : _hpCol(e.hp / e.maxHp) }); }   // cằm đâm từ trên xuống không che thanh máu địch
// 🟣 LỬA AURA (anh 28/12 "1 đi"): bám dáng hắn, aura càng cao lửa càng lớn, bùng theo phách nhạc; gần đủ 1000 thì sàn quanh chân méo + rung; bị quê = tắt phụt, còn khói. CHỈ LÀ HÌNH, không đổi dame.
//   Vẽ trong khung toạ độ của thân (gọi ngay trước viền trắng ở 60-fighter.js) nên trùng khít lúc đổi dáng / bị đẩy.
const SJ_AU = { l: 0.5, t: 0.95, b: 0.16, px: 300 };   // chừa mép quanh ảnh (theo cỡ ảnh) + bề ngang mặt nạ
const SJ_AU_FS = `uniform sampler2D src; uniform float t,k,bt,sm; uniform vec2 up; uniform vec3 yw; void main(){
  float y0=dot(vec3(uv,1.),yw), tren=smoothstep(-7.,16.,y0);   // tới mép trên sân thì tan dần, không đè chữ tên
  vec2 q=vec2(dot(uv,vec2(up.y,-up.x)),dot(uv,up)); float n1=fbm(vec2(q.x*8.,q.y*2.6-t*1.5)), n2=fbm(vec2(q.x*19.+5.,q.y*5.-t*2.7));
  float hut=step(.001,sm), kk=max(k,.8*hut), len=(.10+.32*kk)*(1.+.22*bt), e=1., pm=0.; for(int i=0;i<18;i++){ float s=float(i)/17.; vec2 g=uv+vec2((n1-.5)*.18*s+(n2-.5)*.06*s,0.)-up*s*len; g.x=.5+(g.x-.5)*(1.+.75*s*s); float h=texture2D(src,g).r; if(h>.3&&e>.999) e=i==0?0.:s-clamp((h-.3)/max(h-pm,.001),0.,1.)/17.; pm=h; }
  float H=.10+.98*smoothstep(.30,.70,n1)*(.45+.55*smoothstep(.3,.68,n2)); float v=H*(.75+.25*k)-e, a=smoothstep(0.,.05,v)*step(e,.985)*smoothstep(0.,.10,k);
  float rim=1.-smoothstep(.04,.15,v); vec3 c=mix(vec3(.46,.17,1.),vec3(.13,.03,.38),smoothstep(.0,.75,e)); c=mix(c,vec3(.70,.46,1.),smoothstep(.16,.0,e)*.55*(.6+.4*bt)); c=mix(c,vec3(.80,.55,1.),rim*(1.-.35*e));
  vec4 lua=vec4(c*a,a)*(.80+.16*k)*tren;
  float g=1.-sm, ke=smoothstep(0.,.10,H-e)*step(e,.985)*smoothstep(g*1.05-.12,g*1.05+.10,e+.12)*smoothstep(g*.62,g*.62+.16,n2+.12)*hut*.8*tren;   // quê: ngọn lửa hoá khói xám, rời người từ dưới lên rồi tan
  vec4 khoi=vec4(mix(vec3(.36,.33,.43),vec3(.80,.77,.86),smoothstep(.35,.62,n2))*ke,ke);
  gl_FragColor=lua+khoi*(1.-lua.a); }`;
// sàn quanh chân: bẻ méo ảnh sàn thật + ánh tím hắt xuống
const SJ_SAN_FS = `uniform sampler2D src; uniform vec2 res,c; uniform float R,A,t,k,bt; void main(){ vec2 q=vec2(uv.x,1.-uv.y)*res, d=(q-c)/R; d.y*=2.1; float r=length(d), m=smoothstep(1.,.25,r)*k;
  float n=fbm(d*(3.2*R/A)+vec2(0.,-t*1.6)), z=fbm(d*(5.*R/A)+vec2(t*2.2,4.)); vec2 o=(vec2(n,z)-.5)*A*.16*m+d/max(r,.001)*sin(r*16.*R/A-t*15.)*A*.018*m*(1.+bt);
  vec2 p=q+o; vec4 s=texture2D(src,vec2(p.x/res.x,1.-p.y/res.y)); float a=smoothstep(1.,.8,r); vec3 col=mix(s.rgb,vec3(.36,.12,.80)*s.a,m*(.30+.30*n+.12*bt)); gl_FragColor=vec4(col,s.a)*a; }`;
// 🟪 LÃNH ĐỊA (anh 28/12 "lãnh địa aura đâu": bản đầu chỉ đổi màu sàn, không ra gì): aura lan từ chân hắn ra kín sân với mép cháy, sàn tối sầm có luồng aura chảy ra ngoài, lửa bốc lên quanh mép sân
const SJ_LD_FS = `uniform sampler2D src; uniform vec2 c; uniform float asp,rad,t,k,bt; void main(){ vec2 p=vec2(uv.x,1.-uv.y), d=(p-c)*vec2(1.,asp); float r=length(d);
  float n=fbm(p*vec2(5.,5.*asp)+vec2(0.,t*.5)), z=fbm(p*vec2(11.,11.*asp)+vec2(4.,t*1.1)), fr=rad+(n-.5)*.22+(z-.5)*.10, m=smoothstep(fr,fr-.02,r);
  vec3 s=texture2D(src,uv+(vec2(n,z)-.5)*.014).rgb, col=mix(s*vec3(.34,.24,.50),vec3(.055,.015,.15),.55);
  float v=0.,v2=0.; for(int i=0;i<2;i++){ float h=fract(t*.22+float(i)*.5), w=1.-abs(2.*h-1.), g=fbm(d*vec2(4.6,6.)-d/(r+.12)*(.5+h*.9)+float(i)*7.3+floor(t*.22+float(i)*.5)*3.1+(z-.5)*.4); v+=w*(1.-smoothstep(0.,.045,abs(g-.5))); v2+=w*(1.-smoothstep(0.,.15,abs(g-.5))); }   // 2 lớp vân thay nhau chảy ra ngoài (không cộng dồn theo thời gian)
  col+=vec3(.30,.10,.78)*v2*(.30+.22*bt)+vec3(.50,.28,.95)*v*(.42+.30*bt);
  col+=vec3(.34,.12,.85)*smoothstep(.42,0.,r)*(.35+.35*bt);
  float h1=fbm(vec2(p.x*9.,p.y*2.6+t*1.5)), h2=fbm(vec2(p.x*22.+3.,p.y*6.+t*2.8)), H=(.03+.27*smoothstep(.36,.68,h1)*(.5+.5*smoothstep(.3,.7,h2)))*(1.+.25*bt), b=1.-p.y;
  float ex=min(p.x,1.-p.x), H3=.012+.10*smoothstep(.34,.80,fbm(vec2(ex*7.+9.,p.y*6.+t*1.7)))*(.35+1.1*smoothstep(.3,.7,fbm(vec2(ex*20.,p.y*17.+t*3.4))))*(1.+.25*bt), f=max(1.-b/H,1.-ex/H3), a=smoothstep(0.,.10,f), rim=a*(1.-smoothstep(.10,.34,f));
  col=mix(col,mix(vec3(.44,.16,1.),vec3(.17,.04,.46),smoothstep(.2,.9,f))+vec3(.40,.34,.10)*rim,a);
  float e=(1.-smoothstep(0.,.07,fr-r))*step(r,fr)*(1.-smoothstep(1.2,1.5,rad)); col=mix(col,vec3(.86,.66,1.),e);
  gl_FragColor=vec4(min(col,vec3(1.)),1.)*m*k; }`;
let SJ_LV = null; function _sjLanhDia(f) { const B = f._sj, k = B ? B.ld || 0 : 0; if (k <= 0.02 || f.dead || typeof VfxGL === 'undefined' || !VfxGL.shader) return false;
  const cv = ctx.canvas, T = ctx.getTransform(), a = T.transformPoint(new DOMPoint(0, 0)), b = T.transformPoint(new DOMPoint(W, H)), w = Math.round(b.x - a.x), h = Math.round(b.y - a.y); if (w < 8 || h < 8) return false;
  const q = SJ_LV || (SJ_LV = document.createElement('canvas')), sw = Math.min(900, w), sh = Math.round(sw * h / w); q.width = sw; q.height = sh; q.getContext('2d').drawImage(cv, a.x, a.y, w, h, 0, 0, sw, sh);
  const im = VfxGL.shader('sj_LANHDIA', SJ_LD_FS, sw, sh, { c: [f.x / W, (f.y + f.size * 0.95) / H], asp: h / w, rad: 1.7 * _sjEz((B.ldO || 0) / _sjT(0.9)), t: tick / 60, k: Math.min(1, k * 1.4), bt: _sjBeat(B) }, q); if (!im) return false;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.drawImage(im, 0, 0, W, H); ctx.restore(); return true; }
// mặt nạ dáng (đỏ = nhoè hẹp, lục = nhoè rộng), dựng 1 lần / ảnh
function _sjMask(img, dw, dh) { if (img._sjMk) return img._sjMk; const A = SJ_AU, w = A.px, k = w / (1 + 2 * A.l), h = Math.round(k * dh / dw * (1 + A.t + A.b)), ih = k * dh / dw, cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = w; cv.height = h; g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  for (const [col, bl] of [['#f00', 0.035], ['#0f0', 0.10]]) { const t = document.createElement('canvas'), q = t.getContext('2d'); t.width = w; t.height = h; q.drawImage(img, k * A.l, ih * A.t, k, ih); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; g.filter = `blur(${(k * bl).toFixed(1)}px)`; g.drawImage(t, 0, 0); g.filter = 'none'; }
  return (img._sjMk = cv); }
const _sjBeat = B => B.mus0 == null ? 0 : Math.exp(-((tick - B.mus0) % (3600 / SJ.BPM)) / 8);   // 1 đúng phách → 0
// độ lớn lửa (mỗi bước): theo aura; gọi bóng thì bùng rồi xẹp; quê = tắt ngay, khói 1 giây
function _sjAuTick(f, B) { if (B.sm > 0) B.sm = Math.max(0, B.sm - 1 / _sjT(1)); if (B.up > 0) B.up--;
  if (B.emb > 0) { if (B.ak > 0.05 && !B.sm) B.sm = 1; B.ak = 0; return; }
  const z = B.up > 0 ? 1.3 : 0.2 + 0.8 * Math.min(1, B.aura / SJ.RANK[5]), a = B.ak || 0; B.ak = a + (z - a) * (z > a ? 0.14 : 0.07); }
// 🔵🔴 bóng màu tách đôi (xanh / hồng) lệch theo hướng bước ở đầu mỗi phách, tan trong ~0.15s
function _sjTint(img, col) { const k = '_sj' + col; if (img[k]) return img[k]; const w = 480, h = Math.round(w * img.naturalHeight / img.naturalWidth), cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = w; cv.height = h; g.drawImage(img, 0, 0, w, h); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.8; g.fillStyle = col; g.fillRect(0, 0, w, h); return (img[k] = cv); }
function _sjTach(f, img, dw, dh) { const B = f._sj; if (!B || !_sjGiat(f)) return; const h = 1800 / SJ.BPM, nua = B.poseT >= h, p = nua ? B.poseT - h : B.poseT, k = (nua ? 0.5 : 1) * Math.max(0, 1 - p / 9); if (k <= 0.02) return;
  const T = ctx.getTransform(), dt = (T.a * T.d - T.b * T.c) || 1, sc = Math.hypot(T.a, T.b) || 1, L = f.size * 0.42 * k * sc, hx = (B.hx || 1) * L, hy = (B.hy || 0) * L, ox = (T.d * hx - T.c * hy) / dt, oy = (T.a * hy - T.b * hx) / dt;
  ctx.save(); ctx.globalAlpha *= 0.85 * Math.min(1, k * 1.6); ctx.drawImage(_sjTint(img, '#ff2f8e'), -dw / 2 + ox * 0.6, -dh / 2 + oy * 0.6, dw, dh); ctx.drawImage(_sjTint(img, '#22e0ff'), -dw / 2 - ox, -dh / 2 - oy, dw, dh); ctx.restore(); }
function _sjAuraDraw(f, img, dw, dh) { const B = f._sj; if (!B || f.dead || !img || !img._sjv) return; _sjLua(f, B, img, dw, dh); _sjTach(f, img, dw, dh); }
function _sjLua(f, B, img, dw, dh) { if (typeof VfxGL === 'undefined' || !VfxGL.shader) return; const k = B.ak || 0, sm = B.sm || 0; if (k < 0.02 && sm <= 0) return;
  const A = SJ_AU, m = _sjMask(img, dw, dh), T = ctx.getTransform(), w = dw * (1 + 2 * A.l), h = dh * (1 + A.t + A.b), n = Math.max(96, Math.min(760, Math.round(w * Math.hypot(T.a, T.b))));
  const sc = Math.hypot(T.a, T.b) || 1, dt = (T.a * T.d - T.b * T.c) || 1, u = _sjU(), X0 = -dw * (0.5 + A.l), Y0 = dh * (0.5 + A.b);   // thân nghiêng / lật thì lửa vẫn bốc THẲNG LÊN
  const im = VfxGL.shader('sj_AURA', SJ_AU_FS, n, Math.round(n * h / w), { t: tick / 60, k, bt: _sjBeat(B), sm, up: [T.c * sc / dt * h / w, T.a * sc / dt], yw: [T.b * w / sc / u, -T.d * h / sc / u, (f.y + (T.b * X0 + T.d * Y0) / sc) / u] }, m); if (im) ctx.drawImage(im, -dw * (0.5 + A.l), -dh * (0.5 + A.t), w, h); }
let SJ_CV = null; function _sjSan(f) { const B = f._sj, k = B ? Math.max(0, Math.min(1, ((B.ak || 0) - 0.62) / 0.38)) : 0; if (k <= 0.02 || f.dead || typeof VfxGL === 'undefined' || !VfxGL.shader) return;
  const cv = ctx.canvas, T = ctx.getTransform(), sc = Math.hypot(T.a, T.b) || 1, c = T.transformPoint(new DOMPoint(f.x, f.y + f.size * 0.95)), R = Math.round(f.size * 2.3 * sc), x0 = Math.max(0, Math.round(c.x - R)), y0 = Math.max(0, Math.round(c.y - R * 0.5)), w = Math.min(cv.width, Math.round(c.x + R)) - x0, h = Math.min(cv.height, Math.round(c.y + R * 0.5)) - y0; if (w < 8 || h < 8) return;
  const q = SJ_CV || (SJ_CV = document.createElement('canvas')); q.width = w; q.height = h; q.getContext('2d').drawImage(cv, x0, y0, w, h, 0, 0, w, h);
  const im = VfxGL.shader('sj_SAN', SJ_SAN_FS, w, h, { res: [w, h], c: [c.x - x0, c.y - y0], R, A: R, t: tick / 60, k, bt: _sjBeat(B) }, q); if (!im) return;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(im, x0, y0); ctx.restore(); }
function _sjDrawUnder() { for (const f of fighters) if (f.type === 'sungjinchad' && !_sjLanhDia(f)) _sjSan(f);
  for (const s of sjSh) if (s.ph !== 'rut' && (!s.e || s.y <= s.e.y)) _sjShadow(s); }
function _sjOutline(txt, x, y, fs, col) { ctx.font = `900 ${fs}px "Montserrat",Arial,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#12061f'; ctx.lineWidth = fs * 0.26; ctx.strokeText(txt, x, y); ctx.fillStyle = col; ctx.fillText(txt, x, y); }
function _sjDrawOver() { const J = fighters.filter(f => f.type === 'sungjinchad'); if (!J.length && !sjSh.length && !sjFx.length) return; const u = _sjU();
  for (const s of sjSh) if (s.ph !== 'rut' && s.e && s.y > s.e.y) _sjShadow(s);
  for (const f of J) { if (f.dead || !f._sj) continue; const B = f._sj; _sjJaw(f, B); const y = (typeof _footY2 === 'function' ? _footY2(f) : f.y + f.size * 1.3) + 8 * u, w = f.size * 1.5, h = 4.2 * u, r = B.rk, k = r >= 5 ? 1 : (B.aura - SJ.RANK[r]) / (SJ.RANK[r + 1] - SJ.RANK[r]), RC = ['#b9a8d6', '#a87bff', '#8f5bff', '#c24bff', '#ff5bd0', '#ffd86b'][r];
    ctx.save(); ctx.fillStyle = '#12061f'; ctx.fillRect(f.x - w / 2 - u, y - h / 2 - u, w + 2 * u, h + 2 * u); ctx.fillStyle = RC; ctx.fillRect(f.x - w / 2, y - h / 2, w * k, h);
    _sjOutline(`AURA ${Math.round(B.aura)}`, f.x, y + 10 * u, 9.5 * u, '#e9dcff'); _sjOutline(SJ_RK[r], f.x - w / 2 - 9 * u, y + 2 * u, (17 + (B.up > 0 ? 9 * B.up / _sjT(0.5) : 0)) * u, RC); ctx.restore(); }
  for (const s of sjSh) if (s.ph === 'rut') _sjShadow(s);   // bóng đang bị rút: luôn nằm trên cùng
  for (const q of sjFx) { const k = q.t / q.T, o = q.o; ctx.save();
    if (q.k === 'gain') { if (!o.dead) { ctx.globalAlpha = 1 - k * k; const sd = q.sd % 2 ? 1 : 1.35; _sjOutline((q.n > 0 ? '+' : '') + q.n, o.x + sd * o.size * 0.95, (typeof _footY2 === 'function' ? _footY2(o) : o.y + o.size * 1.3) + (10 - 16 * _sjEz(k)) * u, (q.n > SJ.GAIN ? 15 : 10.5) * u, q.n < 0 ? '#ff6b6b' : '#c9a4ff'); } }
    else if (q.k === 'txt') { const pop = q.t < 5 ? 0.6 + 0.6 * q.t / 5 : 1.2 - 0.2 * Math.min(1, (q.t - 5) / 5), sz = o.size || 40, side = q.side && o.x + q.side * sz * 3.2 > 0 && o.x + q.side * sz * 3.2 < W ? q.side : (o.x > W / 2 ? -1 : 1); ctx.globalAlpha = k < 0.7 ? 1 : (1 - k) / 0.3;
      const fs = (q.big ? 19 : 13) * u * pop; ctx.font = `900 ${fs}px "Montserrat",Arial,sans-serif`; const hw = ctx.measureText(q.txt).width / 2 + 6 * u, x = Math.max(hw, Math.min(W - hw, o.x + side * (sz * 0.95 + hw * 0.7)));   // cạnh thân, không đè thanh máu
      _sjOutline(q.txt, x, o.y - sz * 0.1 - 10 * u * _sjEz(k), fs, q.col); }
    else if (q.k === 'eye') { const Q = o.dead ? null : _sjPts(o); if (Q) { const a = Math.pow(1 - k, 1.4), h = Q.h; ctx.globalCompositeOperation = 'lighter';
      for (const [m, z] of [['mat', 1], ['mat2', 0.55]]) { const p = Q.p(m), r = h * 0.3 * z * (0.6 + 0.6 * a), g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, `rgba(240,225,255,${a})`); g.addColorStop(0.2, `rgba(160,80,255,${0.8 * a})`); g.addColorStop(1, 'rgba(90,20,220,0)'); ctx.fillStyle = g; ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2); }
      const p = Q.p('mat'); ctx.fillStyle = `rgba(214,170,255,${a})`; ctx.beginPath(); ctx.ellipse(p.x, p.y, h * 0.75 * a, h * 0.014, 0, 0, Math.PI * 2); ctx.fill(); } }
    ctx.restore(); } }
