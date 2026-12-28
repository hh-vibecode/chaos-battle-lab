// 🕶️ ===== SUNG JIN-CHAD — AURA FARMING (anh 28/12/2026) — khối SJ* / _sj* =====
// ẢNH GỐC = gif anh gửi (tenor 9784079221226254113 "mogger sung jin woo"): mặt nghiêng, tay chỉ quai hàm, CẰM NHỌN DÀI VÔ TẬN, mắt loé, lật trái phải theo nhịp.
//   Khung 10 / 52 tách nền → SJ_IDLE; SJ_NOJAW = cùng ảnh bỏ phần cằm nhọn (lúc MOG cằm do code vẽ, phóng dài ra đâm địch). Không vẽ dáng mới.
// Hắn không đấm phát nào: chỉ đứng tạo dáng, BÓNG CỦA CHÍNH ĐỐI THỦ đánh thay. Bộ chiêu anh chốt 28/12:
//   • AURA FARM: đứng yên QUAY MẶT CHỖ KHÁC, đổi dáng theo nhịp nhạc (sj_beat = nhạc meme aura farming, 130 BPM), aura nhảy dưới chân. Bị đánh lúc đang tạo dáng mà vẫn không nhìn → aura cộng GẤP ĐÔI.
//   • MOG: đủ 1000 aura → lật mặt về phía địch, mắt loé tím, cằm phóng dài đâm tới: địch đứng đơ + ăn dame, "-1000 AURA".
//   • ARISE: địch cứ mất 250 máu thì rơi lại 1 cái bóng → phẩy tay, bóng đứng dậy = bản đen tím của chính con đó, quay sang đánh nó.
//   • QUÊ: bị tóm / quật / hất ngã (khống chế cứng, hoặc 1 cú đánh gần ≥150) — choáng thường chỉ làm ngừng farm → "-9999 AURA", aura về 0, bóng tan hết (chỗ tạo lật kèo).
//   • ĐÒN KẾT: địch gần chết + còn bóng → quay lưng bỏ đi, đội quân bóng trồi lên nuốt địch sau lưng, không ngoái lại.
// Số dame / giây trong SJ là Claude TỰ ĐẶT. Bóng KHÔNG có máu, không ai đánh trúng được (không phải quân triệu hồi có máu) → chỉ mất khi hắn bị quê / chết.
// Đồng hồ = bước logic (_egTps() bước / giây thật) → sim.js / render-match ra cùng trận. KHÔNG dùng Math.random (băm theo số thứ tự).
// Nạp TRƯỚC game.js → mọi thứ của game chỉ gọi BÊN TRONG hàm.
const SJ = { AURA_MAX: 1000, START: 700, GAIN: 100, GAIN_S: 0.4, HIT: 100, HIT_CD_S: 0.9, BPM: 130, VIS: 1.2,
  MOG_S: 0.75, MOG_AT_S: 0.16, MOG_DMG: 125, MOG_STUN_S: 0.7, MOG_R: 1.6,
  LOSS: 250, MAX: 4, WAIT_S: 0.3, RISE_S: 0.45, BITE: 18, BITE_S: 1, SPD: 2.9,
  EMB_S: 1.3, EMB_CD_S: 4, EMB_DMG: 150,
  FIN_HP: 150, FIN_N: 7, FIN_RISE_S: 0.3, FIN_S: 1.15, FIN_CD_S: 6 };
const SJ_IMG = {};
for (const [k, s] of [['idle', 'SJ_IDLE'], ['nojaw', 'SJ_NOJAW']]) { const im = new Image(); im._noMask = true; im._sjv = true; im.onload = () => { im._crop = { sx: 0, sy: 0, sw: im.naturalWidth, sh: im.naturalHeight }; }; im.src = 'assets/img/sungjinchad/' + s + '.webp'; SJ_IMG[k] = im; }
const SJ_PT = { cam: [0.665, 0.55], ham: [0.381, 0.595], mui: [0.9625, 0.975], mat: [0.5625, 0.336], mat2: [0.65, 0.361] };   // điểm trên ảnh (tỉ lệ): cằm · góc hàm · mũi nhọn · 2 mắt
let sjSh = [];           // bóng: {f chủ, e nguồn, x, y, ph: wait|rise|fight|fin|out, t, i, cd, atk, snap}
let sjFx = [];           // chữ nảy + loé mắt
let sjLoss = new Map();  // địch → {hp lần trước, tổng đã mất}
let sjSeq = 0;
function _sjReset() { sjSh = []; sjFx = []; sjLoss = new Map(); sjSeq = 0; }

const _sjU = () => W / 480;
const _sjT = s => Math.round(s * _egTps());   // giây → bước logic
const _sjEz = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
const _sjH = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
function _sjS(f) { return f._sj || (f._sj = { aura: SJ.START, gain: 0, hitCd: 0, poseT: 0, pose: 0, mog: null, ar: 0, emb: 0, embCd: 0, ccWas: false, fin: null, finCd: 0, nMog: 0, nAr: 0, nEmb: 0, nFin: 0 }); }
const _sjKo = () => typeof koWinner !== 'undefined' && !!koWinner;
function _sjOk(o, f) { return !!o && o.team !== f.team && !o.dead && o.hp > 0 && !(typeof _sdGone === 'function' && _sdGone(o)); }
function _sjFoes(f) { return [...fighters.filter(o => _sjOk(o, f)), ...(typeof _summonFoes === 'function' ? _summonFoes(f.team) : [])]; }
function _sjNear(f, x, y) { let e = null, bd = 1e9; for (const o of _sjFoes(f)) { const d = Math.hypot(o.x - x, o.y - y) + (fighters.includes(o) ? 0 : 160); if (d < bd) { bd = d; e = o; } } return e; }
function _sjMain(f) { let e = null, bd = 1e9; for (const o of fighters) if (_sjOk(o, f) && !o._smnOwner) { const d = Math.hypot(o.x - f.x, o.y - f.y); if (d < bd) { bd = d; e = o; } } return e; }
function _sjMine(f) { return sjSh.filter(s => s.f === f && s.ph !== 'out'); }
function _sjTxt(o, txt, col, big, side) { sjFx.push({ k: 'txt', o, side, x: o.x, y: o.y, txt, col, big: !!big, t: 0, T: _sjT(big ? 1.1 : 0.7), sd: ++sjSeq }); }
// khống chế cứng = bị quê. The World của Jotaro / Larry tắt TV là cả thế giới đứng, hắn không "bị quật" → không tính
function _sjCc(f) { return ((typeof _hardCC === 'function' && _hardCC(f)) && !((f._jtStopT || 0) > 0) && !((f._nlPauseT || 0) > 0) && !((f._sjMogT || 0) > 0)); }

// ───────── TICK từng con (trong _updateCore; chạy cả lúc choáng)
function _sjTick(f) { const B = _sjS(f);
  if (f.dead) { _sjDrop(f); _sjFinStop(B); _sjMusOff(B); return; }
  if ((f._introLock || 0) > 0) return;
  if (B.embCd > 0) B.embCd--; if (B.finCd > 0) B.finCd--; if (B.hitCd > 0) B.hitCd--; if (B.ar > 0) B.ar--;
  const cc = _sjCc(f);
  if (cc && !B.ccWas && B.embCd <= 0 && !_sjKo()) _sjQue(f, B);
  B.ccWas = cc;
  if (cc || (f.stun || 0) > 0 || (f._jtStopT || 0) > 0 || (typeof battleFreezeTimer !== 'undefined' && battleFreezeTimer > 0)) return;
  if (B.emb > 0) { B.emb--; return; }   // đang phủi áo cho đỡ quê: chưa farm lại
  if (_sjKo()) { B.mog = null; return; }
  if (B.mus0 == null) { B.mus0 = tick; B.mus = playSample('sj_beat', 0.55); }   // nhạc vào ngay, bị quê thì tắt rồi vào lại từ đầu
  if (B.fin) { _sjFinStep(f, B); return; }
  const e = _sjMain(f); if (!e) return;
  // 🌑 đòn kết
  if (B.finCd <= 0 && e.hp <= SJ.FIN_HP && !B.mog && sjSh.some(s => s.f === f && s.ph === 'fight') && !(typeof _hardCC === 'function' && _hardCC(e) && !(e._sjMogT > 0))) { _sjFinStart(f, B, e); return; }
  if (B.mog) { _sjMogStep(f, B); return; }
  if (Math.abs(e.x - f.x) > f.size * 0.35) f._sjF = e.x > f.x;   // quay mặt ra chỗ khác (địch đi ngang qua đầu thì không lật liên tục)
  { const nh = 7200 / SJ.BPM, d = tick - B.mus0; B.pose = Math.floor(d / nh) % 4; B.poseT = d % nh; }   // 2 phách 1 dáng, bám đồng hồ thật của nhạc
  if (++B.gain >= _sjT(SJ.GAIN_S)) { B.gain = 0; _sjAura(f, B, SJ.GAIN); }
  if (B.aura >= SJ.AURA_MAX) { B.aura -= SJ.AURA_MAX; B.nMog++; B.mog = { t: 0, e, hit: false }; } }

function _sjMusOff(B) { B.mus0 = null; const a = B.mus; B.mus = null; if (a) try { a.pause(); } catch (e) {} }
function _sjAura(f, B, n) { B.aura = Math.min(SJ.AURA_MAX, B.aura + n); sjFx.push({ k: 'gain', o: f, n, t: 0, T: _sjT(0.55), sd: ++sjSeq }); }
// ăn đòn lúc đang tạo dáng, vẫn không nhìn → aura gấp đôi (gọi trong _takeDamageCore; dame cháy / độc không tính)
function _sjOnHit(f, dmg, dot, atk) { const B = _sjS(f);
  if (!dot && dmg >= SJ.EMB_DMG && atk && atk.takeDamage && B.embCd <= 0 && !_sjKo() && Math.hypot(atk.x - f.x, atk.y - f.y) - f.size - (atk.size || 20) <= MELEE_REACH + 20) { _sjQue(f, B); return; }   // cú đánh gần thật mạnh = bị hất ngã
  if (dot || !(dmg > 0) || B.hitCd > 0 || B.emb > 0 || B.mog || B.fin || _sjCc(f) || (f.stun || 0) > 0) return; B.hitCd = _sjT(SJ.HIT_CD_S); _sjAura(f, B, SJ.HIT * 2); }

// 👁️ MOG: quay đầu liếc → loé mắt → địch đơ
function _sjMogStep(f, B) { const M = B.mog; M.t++;
  if (!_sjOk(M.e, f)) M.e = _sjMain(f); const e = M.e; if (!e) { B.mog = null; return; }
  f._sjF = e.x < f.x;
  if (!M.hit && M.t >= _sjT(SJ.MOG_AT_S)) { M.hit = true;
    sjFx.push({ k: 'eye', o: f, e, t: 0, T: _sjT(0.4), sd: ++sjSeq });
    playSample('sj_mog', 0.9); playSample('sj_cam', 0.7);
    _sjHold(e, _sjT(SJ.MOG_STUN_S)); e.takeDamage(SJ.MOG_DMG, f); _sjTxt(e, '-1000 AURA', '#c79bff', true, e.x < f.x ? -1 : 1);
    if (typeof _hitSummonsArea === 'function') _hitSummonsArea(f.team, e.x, e.y, (e.size || 40) * SJ.MOG_R, SJ.MOG_DMG, f, e, _sjT(SJ.MOG_STUN_S));
    addShake(4, 5); }
  if (M.t >= _sjT(SJ.MOG_S)) B.mog = null; }
// giữ địch đứng đơ (Boxing Cat đang miễn khống chế: cửa chặn BM_SO tự lo)
function _sjHold(e, n) { e._sjMogT = Math.max(e._sjMogT || 0, n); if (e.stun !== undefined) e.stun = Math.max(e.stun || 0, n); }

// 😳 QUÊ
function _sjQue(f, B) { B.nEmb++; B.aura = 0; B.gain = 0; B.mog = null; B.emb = _sjT(SJ.EMB_S); B.embCd = _sjT(SJ.EMB_CD_S);
  _sjFinStop(B); _sjDrop(f); _sjMusOff(B); _sjTxt(f, '-9999 AURA', '#ff5a5a', true); playSample('sj_que', 0.8); }
function _sjDrop(f) { for (const s of sjSh) if (s.f === f && s.ph !== 'out') { s.ph = 'out'; s.t = 0; } }

// 🌑 ĐÒN KẾT: hắn bỏ đi, bóng nuốt địch
function _sjFinStart(f, B, e) { B.nFin++; const F = B.fin = { t: 0, e, bite: 0, hp0: e.hp, dir: e.x > f.x ? -1 : 1 };
  f._sjF = F.dir < 0; _sjHold(e, 6);
  let i = 0; for (const s of sjSh) if (s.f === f && s.ph !== 'out') { s.ph = 'fin'; s.t = _sjT(SJ.FIN_RISE_S); s.x0 = s.x; s.y0 = s.y; s.i = i++; s.e = e; }
  for (; i < SJ.FIN_N; i++) { const a = _sjFinA(i), R = _sjFinR(e); sjSh.push({ f, e, src: e, x: e.x + Math.cos(a) * R, y: e.y + Math.sin(a) * R * 0.8, ph: 'fin', t: 0, i, cd: 0, atk: 0, snap: null, sd: ++sjSeq, up: true }); }
  playSample('kn_boom_low', 0.9, 0.7); addShake(5, 7); }
const _sjFinA = i => i / SJ.FIN_N * Math.PI * 2 + 0.4, _sjFinR = e => (e.size || 40) * 2.5;
function _sjFinStep(f, B) { const F = B.fin, e = F.e, T = _sjT(SJ.FIN_S), r = _sjT(SJ.FIN_RISE_S); F.t++;
  if (!_sjOk(e, f)) { _sjFinStop(B); return; }
  _sjHold(e, 6); f._sjF = F.dir < 0;
  const m = f.size * 1.15; f.x = Math.max(m, Math.min(W - m, f.x + F.dir * 0.75 * _sjU()));   // đi thong thả, không ngoái lại
  const k = Math.max(0, (F.t - r) / (T - r)), n = Math.min(5, Math.floor(k * 6));
  while (F.bite < n && _sjOk(e, f)) { F.bite++; e.takeDamage(Math.max(1, Math.round(F.hp0 / 7)), f); playSample('hit_mid', 0.5, 0.2); }
  if (F.t >= T) { if (_sjOk(e, f)) { e.takeDamage(Math.ceil(e.hp) + 1, f); playSample('se_super_hit', 0.8, 0.6); addShake(7, 9); }   // đòn thường (không ép chết): con có mạng 2 / bất tử vẫn dùng được
    B.finCd = _sjT(SJ.FIN_CD_S); _sjFinStop(B); } }
function _sjFinStop(B) { if (!B.fin) return; const e = B.fin.e; B.fin = null; e._sjMogT = 0;
  for (const s of sjSh) if (s.ph === 'fin' && s.e === e) { s.ph = s.up ? 'out' : 'fight'; s.t = 0; } }

// ───────── đi lại: đứng yên tạo dáng; bị đòn mạnh đẩy thì vẫn trượt theo đà
function _sjMove(f) { return !(typeof _hitMul === 'function' && f._hrM > 1 && _hitMul(f) > 1.25) || !!(f._sj && f._sj.fin); }

// ───────── THẾ GIỚI (mỗi bước)
function _sjWorldTick() { const J = fighters.filter(f => f.type === 'sungjinchad' && !f.dead);
  for (const o of fighters) if ((o._sjMogT || 0) > 0) o._sjMogT--;
  for (let i = sjFx.length - 1; i >= 0; i--) if (++sjFx[i].t >= sjFx[i].T) sjFx.splice(i, 1);
  if (!J.length && !sjSh.length) return;
  // địch mất đủ 250 máu → rơi 1 cái bóng
  for (const f of J) { const B = _sjS(f); if (B.emb > 0 || B.fin || _sjKo()) continue;
    for (const o of fighters) { if (!_sjOk(o, f) || o._smnOwner) continue; let L = sjLoss.get(o); if (!L) { sjLoss.set(o, L = { hp: o.hp, sum: 0 }); }
      if (o.hp < L.hp) L.sum += L.hp - o.hp; L.hp = o.hp;
      if (L.sum >= SJ.LOSS) { L.sum -= SJ.LOSS; if (_sjMine(f).length < SJ.MAX) { B.nAr++; B.ar = _sjT(SJ.WAIT_S + SJ.RISE_S);
        sjSh.push({ f, e: o, src: o, x: o.x, y: o.y, ph: 'wait', t: 0, i: _sjMine(f).length, cd: 0, atk: 0, snap: null, sd: ++sjSeq }); } } } }
  const u = _sjU(), wT = _sjT(SJ.WAIT_S), rT = _sjT(SJ.RISE_S);
  for (let i = sjSh.length - 1; i >= 0; i--) { const s = sjSh[i], f = s.f; s.t++; if (s.atk > 0) s.atk--;
    if (s.ph === 'out') { if (s.t >= _sjT(0.4)) sjSh.splice(i, 1); continue; }
    if (f.dead) { s.ph = 'out'; s.t = 0; continue; }
    if (s.ph === 'wait') { if (s.t >= wT) { s.ph = 'rise'; s.t = 0; _sjTxt(f, 'ARISE', '#b07bff', true); playSample('sj_arise', 0.85); addShake(3, 5); } continue; }
    if (s.ph === 'rise') { if (s.t >= rT) { s.ph = 'fight'; s.t = 0; s.cd = _sjT(0.15); } continue; }
    if (s.ph === 'fin') { const e = s.e, F = f._sj && f._sj.fin; if (!F) { s.ph = 'out'; s.t = 0; continue; }
      const r = _sjT(SJ.FIN_RISE_S), k = Math.max(0, Math.min(1, (F.t - r) / (_sjT(SJ.FIN_S) - r))), a = _sjFinA(s.i), R = _sjFinR(e) * (1 - 0.8 * k * k), tx = e.x + Math.cos(a) * R, ty = e.y + Math.sin(a) * R * 0.8;
      s.x += (tx - s.x) * 0.25; s.y += (ty - s.y) * 0.25; s.fl = e.x < s.x; continue; }
    // đánh: vây quanh địch, tới nhịp thì chồm vào
    const e = _sjNear(f, s.x, s.y); if (!e || _sjKo()) continue; s.e = e;
    const n = Math.max(1, _sjMine(f).length), a = s.i / n * Math.PI * 2 + 0.6 + s.sd, R = (e.size || 20) + (s.src.size || 40) * 0.75, tx = Math.max(20 * u, Math.min(W - 20 * u, e.x + Math.cos(a) * R)), ty = Math.max(20 * u, Math.min(H - 20 * u, e.y + Math.sin(a) * R));
    const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy) || 1, v = Math.min(d, SJ.SPD * u); s.x += dx / d * v; s.y += dy / d * v; s.fl = e.x < s.x;
    if (s.cd > 0) { s.cd--; continue; }
    if (d < 14 * u) { s.cd = _sjT(SJ.BITE_S); s.atk = 14; e.takeDamage(SJ.BITE, f); playSample('hit_light', 0.45, 0.2); } } }

// ───────── KHUNG + DÁNG
function _sjFL(f) { if (f._sjF == null) { const e = _sjMain(f); f._sjF = e ? e.x > f.x : false; } return f._sjF; }   // ảnh gốc nhìn sang PHẢI → true = lật
const _sjImgOk = im => !!(im && im.complete && im.naturalWidth > 0);
function _sjFrame(f) { const n = f._sj && f._sj.mog && _sjImgOk(SJ_IMG.nojaw); return n ? SJ_IMG.nojaw : _sjImgOk(SJ_IMG.idle) ? SJ_IMG.idle : null; }
function _sjPose(f) { if (typeof _hardCC === 'function' && _hardCC(f)) return f._sjLast || null; return (f._sjLast = _sjPose0(f)); }   // khống chế cứng: đứng im đúng dáng
function _sjPose0(f) { const B = f._sj; if (!B) return null; const c = f._lastFacingLeft ? -1 : 1, s = f.size;
  if (B.emb > 0) { const k = B.emb / _sjT(SJ.EMB_S); return [1 + 0.05 * k, 1 - 0.1 * k, 0, s * 0.12 * k, 0.12 * k * c]; }
  if (B.fin) { const w = Math.sin(B.fin.t * 0.16); return [1, 1, 0, -Math.abs(w) * s * 0.05, 0.035 * w]; }
  if (B.mog) { const k = Math.min(1, B.mog.t / _sjT(SJ.MOG_AT_S)); const e = B.mog.e, T = _sjT(SJ.MOG_S), o = B.mog.t > T * 0.7 ? Math.max(0, (T - B.mog.t) / (T * 0.3)) : 1, g = e ? Math.atan2(e.y - f.y, Math.abs(e.x - f.x)) - 0.74 : 0;   // cằm gốc chúc xuống ~42° → ngửa / cúi cả đầu cho mũi cằm chĩa về địch
    return [1 + 0.05 * k, 1 + 0.05 * k, 0, -s * 0.04 * k, Math.max(-0.55, Math.min(0.35, g)) * k * o * c]; }
  if (B.ar > 0) { const k = Math.sin(Math.min(1, B.ar / _sjT(SJ.WAIT_S + SJ.RISE_S)) * Math.PI); return [1, 1 + 0.05 * k, 0, -s * 0.06 * k, -0.07 * k * c]; }
  const k = _sjEz(B.poseT / 7), to = [-0.07, 0.03, 0.09, -0.02], a = to[(B.pose + 3) % 4], b = to[B.pose], z = 0.07 * Math.exp(-B.poseT / 5);   // đúng phách: giật phóng nhẹ (như gif) rồi giữ dáng
  return [1 + z, 1 + z, 0, -s * z * 0.5, (a + (b - a) * k) * c]; }

// ───────── VẼ
const SJ_FS = `uniform sampler2D src; uniform float t,sd,al; void main(){
  float n=fbm(vec2(uv.x*6.+sd,uv.y*5.-t*2.)), m=fbm(vec2(uv.x*13.-sd,uv.y*9.-t*3.2)); vec2 w=vec2((n-.5)*.045,0.); vec4 c=texture2D(src,uv+w*.3);
  float mn=min(min(texture2D(src,uv+vec2(.014,0.)).a,texture2D(src,uv-vec2(.014,0.)).a),min(texture2D(src,uv+vec2(0.,.014)).a,texture2D(src,uv-vec2(0.,.014)).a)), rim=c.a*(1.-mn);
  float f=0.; for(int i=1;i<8;i++){ float s=float(i); f=max(f,texture2D(src,uv+w*s*.55-vec2(0.,s*.024)).a*(1.-s/8.)); } f*=smoothstep(.36,.62,n*.6+m*.4);
  float lu=dot(c.rgb,vec3(.3,.59,.11)); vec3 th=mix(vec3(.018,.006,.045),vec3(.27,.12,.55),smoothstep(.3,1.,lu)*.62)+vec3(.62,.30,1.)*rim;
  vec3 lua=mix(vec3(.05,.01,.12),vec3(.52,.22,1.),f*f); float a=max(c.a,f*.9); vec3 col=mix(lua,th,c.a); gl_FragColor=vec4(min(col,vec3(1.))*a*al,a*al); }`;
// chụp hình con địch lúc rơi bóng (từ đúng khung đang vẽ), chừa mép cho lửa bóng
function _sjSnap(s) { if (s.snap) return s.snap; const L = s.src && s.src._lastSprite; if (!L || !L.img || !(L.dw > 0) || !(L.dh > 0)) return null;
  const k = 260 / Math.max(L.dw, L.dh), w = L.dw * k, h = L.dh * k, p = 60, cv = document.createElement('canvas'); cv.width = Math.round(w + p * 2); cv.height = Math.round(h + p * 2);
  try { cv.getContext('2d').drawImage(L.img, L.sx, L.sy, L.sw, L.sh, p, p, w, h); } catch (e) { return null; }
  return (s.snap = { cv, w: cv.width / k, h: cv.height / k, body: L.dh, fl: !!(L.fl || L.flip) }); }
function _sjShadow(s) { const P = _sjSnap(s); if (!P) return; const u = _sjU(), wT = _sjT(SJ.WAIT_S), rT = _sjT(s.ph === 'fin' ? SJ.FIN_RISE_S : SJ.RISE_S);
  const up = s.ph === 'wait' ? 0 : (s.ph === 'rise' || (s.ph === 'fin' && s.up)) ? _sjEz(s.t / rT) : 1, al = s.ph === 'out' ? Math.max(0, 1 - s.t / _sjT(0.4)) : 1, fy = s.y + P.body * 0.48;
  const pool = s.ph === 'wait' ? _sjEz(s.t / wT) : s.ph === 'rise' || (s.ph === 'fin' && s.up && s.t < rT) ? 1 : 0.55;
  ctx.save(); ctx.globalAlpha = al * 0.85; ctx.fillStyle = '#0d0418'; ctx.strokeStyle = '#8a48ff'; ctx.lineWidth = 1.6 * u; ctx.beginPath(); ctx.ellipse(s.x, fy, P.body * 0.46 * pool, P.body * 0.13 * pool, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();   // vũng bóng dưới chân
  if (up <= 0) return;
  const im = typeof VfxGL !== 'undefined' && VfxGL.shader && VfxGL.init() ? VfxGL.shader('sj_BONG', SJ_FS, P.cv.width, P.cv.height, { t: tick / 60, sd: s.sd % 17, al: 1 }, P.cv) : null;
  const lg = s.atk > 0 ? Math.sin(s.atk / 14 * Math.PI) : 0, c = s.fl ? -1 : 1, ex = s.e ? s.e.x - s.x : 0, ey = s.e ? s.e.y - s.y : 0, ed = Math.hypot(ex, ey) || 1;
  ctx.save(); ctx.globalAlpha = al * 0.95;
  if (up < 1) { ctx.beginPath(); ctx.rect(s.x - P.w, fy - P.h * 1.4, P.w * 2, P.h * 1.4); ctx.clip(); }   // trồi lên khỏi sàn: phần dưới mặt sàn chưa hiện
  ctx.translate(s.x + ex / ed * lg * 13 * u, s.y + ey / ed * lg * 13 * u + (1 - up) * P.body); ctx.rotate(lg * 0.2 * c + Math.sin(tick * 0.07 + s.sd) * 0.03); if (s.fl) ctx.scale(-1, 1);
  if (im) ctx.drawImage(im, -P.w / 2, -P.h / 2, P.w, P.h); else { ctx.filter = 'brightness(0.18)'; ctx.drawImage(P.cv, -P.w / 2, -P.h / 2, P.w, P.h); }
  ctx.restore(); }
// điểm trên ảnh → toạ độ sân (đúng phép biến đổi lúc vẽ thân)
function _sjPts(f) { const S = f._sjXf; if (!S || !S.xf || !(S.dw > 0)) return null; const L = ctx.getTransform().inverse().multiply(S.xf); return { h: S.dh, p: k => L.transformPoint(new DOMPoint((SJ_PT[k][0] - 0.5) * S.dw, (SJ_PT[k][1] - 0.5) * S.dh)) }; }
// 🔪 CẰM: lúc MOG vẽ thay phần cằm của ảnh, phóng dài tới địch rồi rút về đúng chỗ cũ
function _sjJaw(f, B) { const M = B.mog; if (!M || !M.e || !f._sjXf || f._sjXf.img !== SJ_IMG.nojaw) return; const Q = _sjPts(f); if (!Q) return; const A = Q.p('cam'), C = Q.p('ham'), T0 = Q.p('mui'), at = _sjT(SJ.MOG_AT_S), T = _sjT(SJ.MOG_S);
  const k = M.t <= at ? Math.pow(M.t / at, 3) : M.t < T * 0.55 ? 1 : 1 - _sjEz((M.t - T * 0.55) / (T * 0.45)), e = M.e, dx = e.x - A.x, dy = e.y - A.y, d = Math.hypot(dx, dy) || 1, ov = (e.size || 40) * 0.45, tx = e.x + dx / d * ov, ty = e.y + dy / d * ov, x = T0.x + (tx - T0.x) * k, y = T0.y + (ty - T0.y) * k, u = _sjU();
  const g = ctx.createLinearGradient(C.x, C.y, x, y); g.addColorStop(0, '#8d8b86'); g.addColorStop(0.18, '#5a5957'); g.addColorStop(0.7, '#4a4a4c'); g.addColorStop(1, k > 0.3 ? '#a9b6ff' : '#45475a');
  ctx.save(); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(x, y); ctx.lineTo(C.x, C.y); ctx.closePath(); if (k > 0.05) { ctx.strokeStyle = `rgba(255,255,255,${0.9 * Math.min(1, k * 3)})`; ctx.lineWidth = 3.4 * u; ctx.stroke(); } ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#0c0c14'; ctx.lineWidth = Math.max(1, Q.h * 0.008); ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(x, y); ctx.lineTo(C.x, C.y); ctx.stroke(); ctx.restore(); }
function _sjDrawUnder() { for (const s of sjSh) if (!s.e || s.y <= s.e.y) _sjShadow(s); }
function _sjOutline(txt, x, y, fs, col) { ctx.font = `900 ${fs}px "Montserrat",Arial,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#12061f'; ctx.lineWidth = fs * 0.26; ctx.strokeText(txt, x, y); ctx.fillStyle = col; ctx.fillText(txt, x, y); }
function _sjDrawOver() { const J = fighters.filter(f => f.type === 'sungjinchad'); if (!J.length && !sjSh.length && !sjFx.length) return; const u = _sjU();
  for (const s of sjSh) if (s.e && s.y > s.e.y) _sjShadow(s);
  for (const f of J) { if (f.dead || !f._sj) continue; const B = f._sj; _sjJaw(f, B); const y = (typeof _footY2 === 'function' ? _footY2(f) : f.y + f.size * 1.3) + 8 * u, w = f.size * 1.5, h = 4.2 * u, k = Math.min(1, B.aura / SJ.AURA_MAX);
    ctx.save(); ctx.fillStyle = '#12061f'; ctx.fillRect(f.x - w / 2 - u, y - h / 2 - u, w + 2 * u, h + 2 * u); ctx.fillStyle = k >= 0.99 ? '#e6d2ff' : '#9a5bff'; ctx.fillRect(f.x - w / 2, y - h / 2, w * k, h);
    _sjOutline(`AURA ${Math.round(B.aura)}`, f.x, y + 10 * u, 9.5 * u, '#e9dcff'); ctx.restore(); }
  for (const q of sjFx) { const k = q.t / q.T, o = q.o; ctx.save();
    if (q.k === 'gain') { if (!o.dead) { ctx.globalAlpha = 1 - k * k; const sd = q.sd % 2 ? 1 : -1; _sjOutline('+' + q.n, o.x + sd * o.size * 0.95, (typeof _footY2 === 'function' ? _footY2(o) : o.y + o.size * 1.3) + (10 - 16 * _sjEz(k)) * u, (q.n > SJ.GAIN ? 15 : 10.5) * u, q.n > SJ.GAIN ? '#ffd86b' : '#c9a4ff'); } }
    else if (q.k === 'txt') { const pop = q.t < 5 ? 0.6 + 0.6 * q.t / 5 : 1.2 - 0.2 * Math.min(1, (q.t - 5) / 5), sz = o.size || 40, side = q.side && o.x + q.side * sz * 3.2 > 0 && o.x + q.side * sz * 3.2 < W ? q.side : (o.x > W / 2 ? -1 : 1); ctx.globalAlpha = k < 0.7 ? 1 : (1 - k) / 0.3;
      const fs = (q.big ? 19 : 13) * u * pop; ctx.font = `900 ${fs}px "Montserrat",Arial,sans-serif`; const hw = ctx.measureText(q.txt).width / 2 + 6 * u, x = Math.max(hw, Math.min(W - hw, o.x + side * (sz * 0.95 + hw * 0.7)));   // cạnh thân, không đè thanh máu
      _sjOutline(q.txt, x, o.y - sz * 0.1 - 10 * u * _sjEz(k), fs, q.col); }
    else if (q.k === 'eye') { const Q = o.dead ? null : _sjPts(o); if (Q) { const a = Math.pow(1 - k, 1.4), h = Q.h; ctx.globalCompositeOperation = 'lighter';
      for (const [m, z] of [['mat', 1], ['mat2', 0.55]]) { const p = Q.p(m), r = h * 0.3 * z * (0.6 + 0.6 * a), g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, `rgba(240,225,255,${a})`); g.addColorStop(0.2, `rgba(160,80,255,${0.8 * a})`); g.addColorStop(1, 'rgba(90,20,220,0)'); ctx.fillStyle = g; ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2); }
      const p = Q.p('mat'); ctx.fillStyle = `rgba(214,170,255,${a})`; ctx.beginPath(); ctx.ellipse(p.x, p.y, h * 0.75 * a, h * 0.014, 0, 0, Math.PI * 2); ctx.fill(); } }
    ctx.restore(); } }
