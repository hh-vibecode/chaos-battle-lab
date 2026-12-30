// 🕶️ ===== SUNG JIN-CHAD — AURA FARMING (anh 28/12/2026) — khối SJ* / _sj* =====
// ẢNH GỐC = gif anh gửi (tenor 9784079221226254113 "mogger sung jin woo"): mặt nghiêng, tay chỉ quai hàm, CẰM NHỌN DÀI VÔ TẬN, mắt loé, lật trái phải theo nhịp.
//   (anh 28/12 "vẽ thêm các pose đi") + 6 dáng GPT vẽ từ ảnh gốc, khung 960×800 khớp chỗ tai với ảnh gốc: khoanh tay · che mặt · vuốt tóc · chỉnh cổ áo · quay lưng · đưa tay gọi bóng.
//   Khung 10 tách nền → SJ_IDLE.
// Hắn không đấm phát nào: chỉ đứng tạo dáng, BÓNG CỦA CHÍNH ĐỐI THỦ đánh thay. Bộ chiêu anh chốt 28/12:
//   • AURA FARM: VỪA ĐI VỪA GIẬT kiểu edit CapCut (anh 28/12), QUAY MẶT CHỖ KHÁC: mỗi ô 4 phách nhạc = 2 phách giật (vọt 1 bước, đổi dáng) + 2 phách đi liền mạch, theo nhịp nhạc (sj_beat = NO ERA AMOR, 103.2 BPM). MỖI CÚ GIẬT +67 aura (GAIN), không giật thì không tăng.
//   • (anh 28/12 "bỏ tấn công bằng cằm đi, thế mới cân được") KHÔNG có đòn nào của chính hắn: mọi dame do bóng gây ra.
//   • ARISE (anh 28/12: "thành skill bình thường"): 5s 1 lần, gọi 1 BÓNG, tối đa 4. Bóng = MEME ĐÃ THUA HẮN trên leaderboard (SJ_THUA, js/sungjinchad-bong.js, make.js tự ghi); chưa đủ 3 con thì lấp bằng LÍNH BÓNG TỐI thường (SJ_KIEM · SJ_GIAO · SJ_CUNG bắn tên từ xa).
//   • HẠNG E → S (anh 28/12): aura không bị tiêu, chỉ mất khi bị choáng. D bóng chạy nhanh · C bóng đánh nhanh · B Arise 3.5s · A gọi 2 bóng / lần · S LÃNH ĐỊA: aura trùm cả sân chừng nào còn giữ hạng S, KHÔNG làm chậm địch (anh 29/12), ARISE nâng cấp: lính mọc lên LIÊN TỤC từ xa (0.4s 1 con), lao tới chém 1 phát rồi tan (anh 29/12). Mốc: SJ.RANK.
//     Bóng lãnh địa đánh ngang bóng thường; có lãnh địa thì MỌI bóng mạnh hơn + đánh nhanh hơn (LD_BITE, LD_BITE_S). (anh 29/12) Ăn đòn KHÔNG tụt aura; chỉ choáng / khống chế mới mất 200 (4s mới tính lại 1 lần).
//   • QUÊ: bị tóm / quật / hất ngã (khống chế cứng) → −200 aura + lãnh địa vỡ + bóng tan hết + nhạc tắt (chỗ tạo lật kèo). Choáng thường: −200 aura + lãnh địa vỡ.
//   • 🔵 TƯỚNG của lãnh địa (anh 30/12): lãnh địa mở là đại kiếm rơi từ trời, hiệp sĩ tụ bóng quỳ sau kiếm rồi đứng dậy chém; lãnh địa mất là tan ngay (_sjTuong).
//   • RÚT BÓNG (anh 28/12 "bỏ chiêu kết liễu, thằng thua bị trích xuất bóng, làm nhanh lúc dưới 100 máu, không kéo dài clip"): địch < 100 máu → bóng bị giật ra khỏi người trong 0.6s NGAY GIỮA TRẬN, không khựng ai, không thêm dame; bóng đó đứng về phía hắn.
// Số dame / giây trong SJ là Claude TỰ ĐẶT. (anh 29/12) LÍNH BÓNG CÓ MÁU + ĐI LẠI NHƯ 1 MEME THƯỜNG (chạy thẳng, nảy tường, chạm địch thì đánh rồi bật ra), KHÔNG bám địch; chỉ khi LÃNH ĐỊA mở mới đeo bám. Là quân triệu hồi có máu (_hpSummonArrays): ăn mọi dame + hiệu ứng. Riêng bóng trồi lên cắn 1 phát rồi tan của lãnh địa (tam) không có máu.
// Đồng hồ = bước logic (_egTps() bước / giây thật) → sim.js / render-match ra cùng trận. KHÔNG dùng Math.random (băm theo số thứ tự).
// Nạp TRƯỚC game.js → mọi thứ của game chỉ gọi BÊN TRONG hàm.
const SJ = { RANK: [0, 200, 400, 600, 800, 1000], ARISE_S: 5, ARISE_B_S: 3.5, AR1_S: 1.5, STUN_S: 0.45, STUN_CH_S: 0.25, QUE: 200, LD_AR_S: 0.4, LD_MIN_S: 3, LD_RISE_S: 0.22, LD_XA: 0.42, LD_LAO: 15, GAIN: 67, WALK: 2.1, BPM: 96 * 60 / 55.8241875, O: 4, G: 2, VIS: 1.2,
  STEP: 40, MAX: 4, WAIT_S: 0.3, RISE_S: 0.45, BITE: 20, LD_BITE: 25, BITE_S: 1, LD_BITE_S: 0.5, SPD: 2.9,
  MAX_A: 4, EMB_S: 1.3, EMB_CD_S: 4,
  RUT_NO_S: 0.16, RUT_S: 0.52,   // 🌑 con thua: mảnh vỡ văng ra · cả hoạt cảnh (văng + tụ thành bóng)
  LD_MO_S: 0.24, HUT_P: 2, NO_S: 0.95,   // 💥 lãnh địa bung · số phách hút vào trước cú nổ · độ dài cú nổ
  T_ON: true, T_K: 3.3, T_KIEM: 1.02, T_D: 45, T_CD_S: 1.3, T_VUNG_S: 0.3, T_ATK_S: 0.85, T_V: 0.85, T_CHO_S: 0.45, T_ROI_S: 0.28, T_LEN_S: 1.65, T_TAN_S: 0.35,   // 🔵 tướng: cỡ thân (× cỡ hắn) · kiếm dài (× thân) · dame · nhịp chém · lấy đà · cả nhát · tốc · chờ cú nổ · kiếm rơi · cả cảnh xuất hiện · tan
  L_HP: 100, L_SZ: 0.68, L_K: 1.95, L_TOP: 0.95, L_TOP_D: 1.2, L_HOLD: 8,   // lính bóng: máu · thân (× cỡ hắn) · tốc (× meme thường) · hạng D trở lên nhanh hơn · số bước khựng lúc ra đòn
  BD: 360, CUNG_S: 2, CUNG_C_S: 1.5, CUNG_LD_S: 1, CUNG_NHAM_S: 0.28, TEN_V: 17 };   // cỡ thân trong tranh lính · 🏹 lính cung: nhịp bắn (thường / hạng C+ / có lãnh địa) · thời gian giương cung · tốc mũi tên
const SJ_IMG = {};
for (const [k, s] of [['idle', 'SJ_IDLE'], ['cross', 'SJ_CROSS'], ['face', 'SJ_FACE'], ['hair', 'SJ_HAIR'], ['collar', 'SJ_COLLAR'], ['back', 'SJ_BACK'], ['arise', 'SJ_ARISE']]) { const im = new Image(); im._noMask = true; im._sjv = true; im._sjk = k === 'idle' ? 1 : 960 / 720; im.onload = () => { im._crop = { sx: 0, sy: 0, sw: im.naturalWidth, sh: im.naturalHeight }; }; im.src = 'assets/img/sungjinchad/' + s + '.webp'; SJ_IMG[k] = im; }
const SJ_DANG = ['idle', 'cross', 'face', 'back', 'idle', 'hair', 'collar', 'cross', 'idle', 'face', 'hair', 'back'];   // mỗi cú giật 1 dáng
// lính quèn đúng chất Solo Leveling (thân đen tuyền, mảng sáng tím cắt gắt; anh 28/12 "lính cùi thôi, k lấy tướng"): mỗi ảnh 4 khung ngang: thủ · vung · chém · theo đà, chân sau ghim 1 chỗ, đứng cao 300px
const SJ_LINH = []; for (const i of ['KIEM', 'GIAO', 'CUNG']) { const im = new Image(); im._noMask = true; im.src = 'assets/img/sungjinchad/SJ_' + i + '.webp'; SJ_LINH.push(im); }
const _sjKh = s => s.ph === 'rise' || (s.tam && s.ph === 'fight' && !s.bit) ? (s.tam ? 1 : 0) : s.atk > 7 ? 2 : s.atk > 0 || s.ph === 'out' ? 3 : s.ph === 'fight' && s.nr && s.cd <= (s.cg ? _sjT(SJ.CUNG_NHAM_S) : 9) ? 1 : 0;
let SJ_QUAN = null;      // đội quân: ảnh các meme đã thua (8 con mới nhất) + lính thường nếu chưa đủ 3
function _sjQuan() { if (!SJ_QUAN) { const T = typeof SJ_THUA !== 'undefined' ? SJ_THUA.slice(0, 8) : []; SJ_QUAN = T.map(t => { const im = new Image(); im._noMask = true; im.src = t[1]; return im; }); if (T.length < 3) SJ_QUAN.push(...SJ_LINH); } return SJ_QUAN; }
let sjSh = [];           // bóng: {f chủ, e nguồn, x, y, ph: wait|rise|fight|rut|out, t, i, cd, atk, snap}
let sjFx = [];           // chữ nảy + loé mắt
let sjSeq = 0;
let sjVo = [];   // lãnh địa đang vỡ
let sjTen = [];  // 🏹 mũi tên lính cung
function _sjReset() { sjSh = []; sjTen = []; sjVo = []; sjFx = []; sjSeq = 0; }

const _sjU = () => W / 480;
const _sjT = s => Math.round(s * _egTps());   // giây → bước logic
const _sjEz = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
const _sjH = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
function _sjS(f) { if (!f._sj) _sjQuan(); return f._sj || (f._sj = { aura: 0, rk: 0, arCd: _sjT(SJ.AR1_S), poseT: 0, pose: 0, ar: 0, emb: 0, embCd: 0, ccWas: false, ld: 0, ldT: 0, ldH: 0, nQ: 0, nAr: 0, nEmb: 0, nRut: 0 }); }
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
  if (B.drop && B.mus && !_sjKo() && B.nho !== B.aura < SJ.RANK[5]) _sjPhat(B, B.aura < SJ.RANK[5], B.mus.currentTime);   // 🔉 đã qua drop: tụt aura = nhạc nhỏ + mất bass, đủ lại 1000 = bung bass
  if (B.embCd > 0) B.embCd--; if (B.arCd > 0) B.arCd--; if (B.ar > 0) B.ar--;
  const cc = _sjCc(f);
  if (cc && !B.ccWas && B.embCd <= 0 && !_sjKo()) _sjQue(f, B, true);
  B.ccWas = cc;
  B.stN = B.rk >= 5 && (f.stun || 0) > 0 && !((f._jtStopT || 0) > 0) && !((f._nlPauseT || 0) > 0) ? (B.stN || 0) + 1 : 0;   // (anh 29/12 "lúc choáng là mất nửa điểm aura chứ") choáng ngắn NỐI NHAU (Berserk gầm), chỉ tính lúc lãnh địa đang mở (không thì lãnh địa chẳng bao giờ kịp mở), cũng là choáng
  { const st = (f.stun || 0) >= _sjT(SJ.STUN_S) || B.stN >= _sjT(SJ.STUN_CH_S); if (st && !B.stWas && !cc && B.embCd <= 0 && !_sjKo()) _sjQue(f, B, false); B.stWas = (f.stun || 0) > 0 && (B.stWas || st); }
  if (cc || (f.stun || 0) > 0 || (f._jtStopT || 0) > 0 || (typeof battleFreezeTimer !== 'undefined' && battleFreezeTimer > 0)) { B.lech = true; return; }
  if (B.emb > 0) { B.emb--; return; }   // đang phủi áo cho đỡ quê: chưa farm lại
  if (_sjKo()) { if (B.mus) B.mus.loop = false; return; }
  if (B.mus0 == null) { B.mus0 = tick; B.lech = true; } if (B.lech) { B.lech = false; B.bu = false; _sjNhac(B); }   // nhạc vào ngay; vừa hết choáng thì căn lại cho drop rơi đúng lúc đủ 1000
  const e = _sjMain(f); if (!e) return;
  if (Math.abs(e.x - f.x) > f.size * 0.35) f._sjF = e.x > f.x;   // quay mặt ra chỗ khác (địch đi ngang qua đầu thì không lật liên tục)
  { const nh = 3600 / SJ.BPM, d = Math.max(0, tick - B.mus0 - 0.09 * nh), b = Math.floor(d / nh), i = b % SJ.O, o = Math.floor(b / SJ.O); B.gi = i < SJ.G; B.pose = o * SJ.G + (B.gi ? i : SJ.G - 1); B.poseT = d - (B.gi ? b : o * SJ.O + SJ.G - 1) * nh; B.di4 = d / nh; }   // ô 4 phách: GIẬT · GIẬT · đi · đi. Nhạc dựng cho phách rơi trễ 0.09 phách so với đầu file. pose = số cú giật, poseT = khung từ cú giật gần nhất
  _sjBuoc(f, B);
  // 🌑 ARISE: 5s 1 lần (hạng A: 2 bóng), chỉ gọi trong đoạn đi để không nuốt mất cú giật
  if (!(B.arCd > 0) && !B.gi && B.poseT < 1.9 * 3600 / SJ.BPM) { const mx = B.rk >= 4 ? SJ.MAX_A : SJ.MAX, n = Math.min(B.rk >= 4 ? 2 : 1, mx - _sjMine(f).length); if (n > 0) { B.arCd = _sjT(B.rk >= 3 ? SJ.ARISE_B_S : SJ.ARISE_S); B.nAr++; B.ar = _sjT(SJ.WAIT_S + SJ.RISE_S);
    for (let i = 0; i < n; i++) sjSh.push(_sjLinh(f, { e, src: e, q: B.nQ++, x: e.x + (n > 1 ? (i ? 1 : -1) * e.size * 0.8 : 0), y: e.y, ph: 'wait', cam: i > 0 })); return; } }
  // 🌑 LÃNH ĐỊA: bóng trồi lên liên tục quanh địch
  // (anh 29/12 "lính bóng tối của lãnh địa mọc lên sẽ lao từ xa tới tấn công r biến mất"): mọc cách địch ~0.42 bề ngang sân, bên nào chật thì sang bên đối diện
  if (B.ldH > 0 && ++B.ldT >= _sjT(SJ.LD_AR_S)) { B.ldT = 0; const a0 = (B.ldN = (B.ldN || 0) + 1) * 2.4, m = f.size * 1.1, R = W * SJ.LD_XA; if (B.ldN % 3 === 1) playSample('sj_arise', 0.3);
    let bx = e.x, by = e.y, bd = -1; for (const q of [0, Math.PI, 1.57, -1.57]) { const x = Math.max(m, Math.min(W - m, e.x + Math.cos(a0 + q) * R)), y = Math.max(m, Math.min(H - m, e.y + Math.sin(a0 + q) * R)), d = Math.hypot(x - e.x, y - e.y); if (d > bd + 1) { bd = d; bx = x; by = y; } if (d > R * 0.85) break; }
    sjSh.push(_sjLinh(f, { e, src: e, q: B.nQ++, tam: true, x: bx, y: by, ph: 'rise', fl: bx > e.x })); }
}

// 🎵 NHẠC = NO ERA AMOR (Super Slowed) – DJ Asul, ĐÃ BỎ GIỌNG HÁT (anh 30/12 "cut lời nhé, t thích beat thôi, hết thì loop lại, ít nhất 40s"; trước là GOAT, PASSO BEM SOLTO). Luật giữ nguyên: "k chỉnh nhạc, nó mất hay", "1k đúng lúc drop". 1 file chạy liền mạch: 28 phách nền + 128 phách drop (90.7s).
//    Nhịp giật = nhịp thật của bài (SJ.BPM), ô SJ.O phách có SJ.G cú giật đầu ô, mỗi cú +67 aura → cú thứ 15 = đủ 1000 = đúng phách 28 = bài tự vào DROP (giây 16.3).
//    (anh 30/12 "đoạn drop lặp đi lặp lại, khi bị tụt aura chỉ cần giảm sound với bass đi") ĐÃ QUA DROP thì bài chạy liền mạch, KHÔNG BAO GIỜ tua lại: tụt aura → đổi sang sj_beat_nho (cùng bài, cùng vị trí, nhỏ hơn ~7 dB, bỏ bass), đủ lại 1000 → đổi về sj_beat.
//    CHƯA tới drop mà bị choáng: nhạc cũng chỉ nhỏ đi, hồi lại thì tính còn mấy cú giật nữa mới đủ 1000 rồi tua bài tới chỗ mà drop rơi ĐÚNG cú giật đó. Cắt lại file: tools/x/nhac-sungjinchad.py
const SJ_DROP = 28;   // drop ở phách thứ 28 của file
function _sjNhac(B) { if (B.drop && B.mus) return; const nh = 3600 / SJ.BPM, x = Math.max(-0.09, (tick - B.mus0) / nh - 0.09); let pos = SJ_DROP;
  if (B.aura >= SJ.RANK[5]) { if (B.mus) return; }
  else { let n = Math.ceil((SJ.RANK[5] - B.aura) / SJ.GAIN), b = Math.max(0, Math.floor(x)); if (!(b % SJ.O < SJ.G && (x - b) * nh < 8 && B.bk !== Math.floor(b / SJ.O) * SJ.G + b % SJ.O)) b++; for (;; b++) if (b % SJ.O < SJ.G && --n <= 0) break; pos = SJ_DROP + x - b; }
  const p = Math.max(0, (pos + 0.09) * nh / 60); if (B.mus && !B.nho && Math.abs(B.mus.currentTime - p) < 0.06) return;
  _sjPhat(B, false, p); }
// phát bài từ giây p: nho = bản nhỏ không bass
function _sjPhat(B, nho, p) {
  if (B.mus) try { B.mus.pause(); } catch (e) {}
  B.nho = nho; const a = B.mus = playSample(nho ? 'sj_beat_nho' : 'sj_beat', 0.55) || null; if (a) try { a.pause(); a.loop = true; if (p > 0) a.currentTime = p; a.play().catch(() => {}); } catch (e) {} }
function _sjMusOff(B) { B.mus0 = null; B.bk = -1; const a = B.mus; B.mus = null; if (a) try { a.pause(); } catch (e) {} }
const SJ_RK = ['E', 'D', 'C', 'B', 'A', 'S'];
function _sjAura(f, B, n) { const M = SJ.RANK[5]; if (n > 0 && B.aura >= M) return; B.aura = Math.max(0, Math.min(M, B.aura + n)); let r = 0; while (r < 5 && B.aura >= SJ.RANK[r + 1]) r++;
  if (r > B.rk) { B.up = _sjT(0.5); B.nUp = (B.nUp || 0) + 1; if (r > (B.rkM || 0)) { B.rkM = r; _sjTxt(f, r === 5 ? "AURA DOMAIN" : "RANK " + SJ_RK[r], r === 5 ? "#ffd86b" : "#e6d2ff", true, _sjMain(f) && _sjMain(f).x > f.x ? -1 : 1); playSample("sj_mog", 0.55 + r * 0.07); addShake(2 + r, 4); } }
  if (r === 5 && B.rk < 5) { B.noT = 0; B.noTo = !B.drop; B.noC = _sjLdC0(f); B.hut = 0; playSample('kn_boom_low', B.noTo ? 0.6 : 0.35, 0.7); addShake(B.noTo ? 15 : 8, B.noTo ? 12 : 6); }   // 💥 đủ 1000: bóng nổ tung từ chân hắn
  B.rk = r; if (r >= 5) B.drop = true;
  if (n > 0) sjFx.push({ k: 'gain', o: f, n, t: 0, T: _sjT(0.55), sd: ++sjSeq }); }
// (anh 29/12 "từ h k giảm aura nữa trừ khi ăn stun") ăn đòn KHÔNG làm tụt aura nữa; chỉ choáng / khống chế (_sjQue)

// 😳 QUÊ: mất 200 aura + lãnh địa vỡ ngay. hard = bị khống chế cứng / quật: thêm bóng tan hết + nhạc tắt
function _sjQue(f, B, hard) { B.nEmb++; const had = B.aura; const mat = Math.min(B.aura, SJ.QUE); _sjAura(f, B, -mat);   // (anh 29/12) choáng giờ chỉ giảm 200 aura, không còn mất nửa
  B.emb = _sjT(hard ? SJ.EMB_S : 0.4); B.embCd = _sjT(SJ.EMB_CD_S); if (had > 0) _sjTxt(f, `-${Math.round(mat)} AURA`, '#ff5a5a', true); playSample('sj_que', hard ? 0.8 : 0.5);
  B.ldH = 0;   // (anh 29/12 "choáng cái vỡ sân") choáng kiểu nào lãnh địa cũng vỡ NGAY
  if (!B.drop) { const a = B.mus; if (a && !B.nho && a.currentTime < (SJ_DROP - 4) * 60 / SJ.BPM) _sjPhat(B, true, a.currentTime); else if (a) _sjMusOff(B); B.mus0 = null; B.bk = -1; }   // sát drop quá thì tắt hẳn, kẻo drop vang lên lúc đang choáng
  if (hard) _sjDrop(f); }
function _sjDrop(f) { for (const s of sjSh) if (s.f === f && s.ph !== 'out') { s.ph = 'out'; s.t = 0; s.hp = 0; } }
// 🗡️ LÍNH BÓNG = 1 MEME: hp = 0 tới lúc đứng dậy xong (chưa ai nhắm được), đứng dậy là có đủ máu
const _sjCung = q => { const Q = _sjQuan(); return q != null && Q[q % Q.length] === SJ_LINH[2]; };
function _sjLinh(f, o) { return Object.assign({ cg: _sjCung(o.q) }, { f, owner: f, team: f.team, type: 'sjbong', size: f.size * SJ.L_SZ, hp: 0, maxHp: SJ.L_HP, vx: 0, vy: 0, stun: 0, flash: 0, dead: false, cd: 0, atk: 0, t: 0, snap: null, sd: ++sjSeq,
  takeDamage(dmg, attacker, isHuh, isBurn, dotIcon, hitFx) { if (this.ph === 'fight' && !this.tam) _summonTakeDamage(this, dmg, attacker, isHuh, isBurn, dotIcon, hitFx); } }, o); }
function _sjDay(s, cd) { s.ph = 'fight'; s.t = 0; s.cd = cd; if (s.tam) return; s.hp = s._hpTrail = s.maxHp; const a = _sjH(s.sd * 3.7) * Math.PI * 2, v = 5 * MOVE_MULT * SJ.L_TOP; s._la = a; s.vx = Math.cos(a) * v; s.vy = Math.sin(a) * v; }
function _sjBat(s, o, top) { const a = Math.atan2(s.y - o.y, s.x - o.x) + (_sjH(s.sd * 7.1 + s.t) - 0.5) * 0.9; s._la = a; s.vx = Math.cos(a) * top; s.vy = Math.sin(a) * top; }   // đánh xong bật ngược ra như meme thường
function _sjDi(s, f) { const B = f._sj, ld = !!B && B.ldH > 0, rk = B ? B.rk : 0;
  if (s.flash > 0) s.flash--;
  if ((s.poisonTimer || 0) > 0) { s.poisonTimer--; s.poisonTickCD = Math.max(0, (s.poisonTickCD || 0) - 1); if (s.poisonTickCD <= 0) { s.takeDamage(6 * (s.poisonStacks || 1), s._poisonSrc || null, false, true, '💀', null); s.poisonTickCD = 60; } if (s.poisonTimer <= 0) s.poisonStacks = 0; }
  if (s.hp <= 0) return;
  let slow = _soulSlowMul(s) * _saSlowMul(s); for (const k of ['_slowTimer', '_iceSlowTimer', '_maxwellSlowTimer', '_droolSlowTimer', '_cvSlowTimer', '_pakistanSlowTimer', '_sgSlowTimer', '_depressDebuffTimer', '_ldSawSlowT']) if ((s[k] || 0) > 0) { s[k]--; slow *= k === '_depressDebuffTimer' ? 0.8 : k === '_ldSawSlowT' ? LD_SLOW : 0.75; }
  const top = 5 * MOVE_MULT * SJ.L_TOP * (rk >= 1 ? SJ.L_TOP_D : 1) * slow;
  if ((s.stun || 0) > 0) { s.stun--; s.vx *= 0.85; s.vy *= 0.85; }
  else { s.wt = (s.wt || 0) + 1; if (s.atk > 0) s.atk--; if (s.cd > 0) s.cd--;
    let o = null, bd = 1e9; for (const u of _sjFoes(f)) { const d = Math.hypot(u.x - s.x, u.y - s.y) - s.size - (u.size || 20); if (d < bd) { bd = d; o = u; } }   // gần nhất tính từ mép thân
    const cham = !!o && bd <= MELEE_REACH; s.nr = !!o && (s.cg || bd <= MELEE_REACH * 3); if (o) s.fl = o.x < s.x;
    if (s.hold > 0) { s.vx *= 0.5; s.vy *= 0.5; if (--s.hold === 0 && s.e) _sjBat(s, s.e, top); }
    // 🏹 lính cung: đi lại như lính thường, tới nhịp thì dừng giương cung rồi bắn 1 mũi tên vào địch gần nhất (dame ngang 1 nhát chém)
    else if (s.cg && o && s.cd <= _sjT(SJ.CUNG_NHAM_S) && !_sjKo()) { s.e = o; s.vx *= 0.75; s.vy *= 0.75; if (s.cd <= 0) { s.cd = _sjT(ld ? SJ.CUNG_LD_S : rk >= 2 ? SJ.CUNG_C_S : SJ.CUNG_S); s.atk = 14; s.hold = SJ.L_HOLD; _sjBan(s, o, f, ld ? SJ.LD_BITE : SJ.BITE); } }
    else if (!s.cg && cham && s.cd <= 0 && !_sjKo()) { s.e = o; s.cd = _sjT(ld ? SJ.LD_BITE_S : rk >= 2 ? 0.7 : SJ.BITE_S); s.atk = 14; if (!ld) s.hold = SJ.L_HOLD; o.takeDamage(ld ? SJ.LD_BITE : SJ.BITE, f); playSample('hit_light', 0.45, 0.2); }
    else if (ld && !s.cg && !_sjKo()) { const e = _sjNear(f, s.x, s.y); if (e) { s.e = e; const dx = e.x - s.x, dy = e.y - s.y, d = Math.hypot(dx, dy) || 1, gan = d - s.size - (e.size || 20) < MELEE_REACH * 0.6; s.vx += ((gan ? 0 : dx / d * top) - s.vx) * 0.2; s.vy += ((gan ? 0 : dy / d * top) - s.vy) * 0.2; s._la = Math.atan2(dy, dx); } }   // 🟣 lãnh địa: đeo bám địch
    else { if (o) s.e = o; if ((s._vb || 0) > 2) { s._la += (_sjH(s.t + s.sd) < 0.5 ? 1 : -1) * 0.5; const v = Math.hypot(s.vx, s.vy); s.vx = Math.cos(s._la) * v; s.vy = Math.sin(s._la) * v; s._vb = 0; }
      const v = Math.hypot(s.vx, s.vy); if (v > 0.05) s._la = Math.atan2(s.vy, s.vx); if (v < top * 0.7) { s.vx += Math.cos(s._la) * top * 0.12; s.vy += Math.sin(s._la) * top * 0.12; } } }
  { const v = Math.hypot(s.vx, s.vy), m = top * 1.5; if (v > m) { s.vx *= m / v; s.vy *= m / v; } else if (v > top) { s.vx *= 0.96; s.vy *= 0.96; } }
  s.x += s.vx; s.y += s.vy; const r = s.size, doc = Math.abs(s.vx) < Math.abs(s.vy) * 0.6;
  if (s.x < r) { s.x = r; s.vx = Math.abs(s.vx); s._vb = 0; } else if (s.x > W - r) { s.x = W - r; s.vx = -Math.abs(s.vx); s._vb = 0; }
  if (s.y < r) { s.y = r; s.vy = Math.abs(s.vy); s._vb = doc ? (s._vb || 0) + 1 : 0; } else if (s.y > H - r) { s.y = H - r; s.vy = -Math.abs(s.vy); s._vb = doc ? (s._vb || 0) + 1 : 0; } }

// 🌑 RÚT BÓNG (anh 30/12 "chết tan vỡ rồi mới biến thành bóng", "vỡ tan rồi tụ thành bóng", "tránh kéo dài"): địch CHẾT, vỡ mảnh như thường → chính các mảnh đó hoá đen, bị hút ngược về đúng chỗ thành hình cái bóng. Gọn ~0.5s, không giữ trận lại.
function _sjRut(f, o) { const sz = o.size || 40, m = sz * 1.1; o._sjRutBy = f; _sjS(f).nRut++;
  sjSh.push(_sjLinh(f, { e: o, src: o, x: Math.max(m, Math.min(W - m, o.x)), y: Math.max(m, Math.min(H - m, o.y)), ph: 'rut', fl: f.x < o.x, mv: [] })); }
function _sjRutTick(s) { const f = s.f, o = s.src, sz = o.size || 40;
  if (s.t <= 3) for (let i = deathShards.length - 1; i >= 0; i--) { const d = deathShards[i]; if (d.life < 50 || Math.hypot(d.x - o.x, d.y - o.y) > sz * 3) continue; deathShards.splice(i, 1); s.mv.push({ d, x: d.x, y: d.y, t0: s.t, tre: _sjH(s.sd + s.mv.length * 1.37) }); }   // giành lấy mảnh vỡ của nó
  if (s.t === _sjT(SJ.RUT_NO_S)) { const B = _sjS(f); if (!(B.emb > 0)) B.ar = Math.max(B.ar, _sjT(SJ.RUT_S)); _sjTxt(o, 'EXTRACTED', '#b07bff', true, f.x < o.x ? 1 : -1); playSample('sj_arise', 0.85); }
  if (s.t >= _sjT(SJ.RUT_S)) { s.mv = null; addShake(3, 5); _sjDay(s, _sjT(0.3)); } }

// 🕺 VỪA ĐI VỪA GIẬT (anh 28/12 "giật nhanh quá, không có thời gian đi, vừa đi vừa capcut cho cân"): cứ 4 phách nhạc = 2 cú GIẬT đổi dáng đúng cụm bass + vỗ tay (vọt 1 bước, khựng chớp nhoáng) + 2 phách ĐI liền mạch, giữ 1 dáng.
//    (anh 29/12 "k đi như các meme bt mà cứ hướng về địch") ĐƯỜNG ĐI = MEME THƯỜNG: đi thẳng 1 hướng, chạm tường / chạm thân con khác thì nảy ra, bị đánh văng thì đi tiếp theo hướng văng. Không điểm hẹn, không lượn giữa sân, không đuổi.
function _sjBuoc(f, B) {
  if (B.bk !== B.pose) { const nay = B.gi && B.poseT < 8, n = B.bu && B.bk >= 0 ? B.pose - B.bk : nay ? 1 : 0; B.bk = B.pose; if (nay) B.ar = 0; if (n > 0) _sjAura(f, B, SJ.GAIN * n); } B.bu = true;   // cả trận khựng (địch biến hình, cutscene) mà nhạc vẫn chạy → cộng bù cú giật rơi vào lúc đó cho aura khỏi trễ drop; bị choáng thì không bù
     // ✨ mỗi cú giật = +GAIN aura (anh 28/12 "mỗi lần giật giật thì tăng aura, thay vì theo giây")
  if (typeof _hitMul === 'function' && f._hrM > 1 && _hitMul(f) > 1.25) { const v = Math.hypot(f.vx, f.vy); if (v > 1) { B.hx = f.vx / v; B.hy = f.vy / v; } return; }
  const u = _sjU(), r = f.size;
  if (B.hx == null) { const a = Math.random() * Math.PI * 2; B.hx = Math.cos(a); B.hy = Math.sin(a); }   // hướng đầu trận: theo seed
  for (const o of [...fighters, ..._summonFoes(f.team), ...sjSh]) { if (o === f || o.dead || !(o.hp > 0) || (typeof _sdGone === 'function' && _sdGone(o))) continue; const dx = o.x - f.x, dy = o.y - f.y, d = Math.hypot(dx, dy) || 1; if (d > r + (o._bodyR || o.size || 20) + 2) continue;
    const n = (B.hx * dx + B.hy * dy) / d; if (n > 0) { B.hx -= 2 * n * dx / d; B.hy -= 2 * n * dy / d; } }   // chạm thân: nảy ra
  const v = ((B.ar > 0 ? 0 : SJ.STEP * Math.exp(-B.poseT / 4.5) / 5) + SJ.WALK * Math.max(0, Math.min(1, (B.poseT - 7) / 9))) * u * _soulSlowMul(f); f.x += B.hx * v; f.y += B.hy * v;
  let w = 0; if (f.x < r) { f.x = r; B.hx = Math.abs(B.hx); w = 1; } else if (f.x > W - r) { f.x = W - r; B.hx = -Math.abs(B.hx); w = 1; }
  if (f.y < r) { f.y = r; B.hy = Math.abs(B.hy); w = 2; } else if (f.y > H - r) { f.y = H - r; B.hy = -Math.abs(B.hy); w = 2; }
  if (w) { playSample('wall_bump', WALL_SND_VOL);
    if (Math.min(Math.abs(B.hx), Math.abs(B.hy)) < 0.3) { const a = Math.atan2(B.hy, B.hx), k = _sjH((B.wp = (B.wp || 0) + 1) * 3.3 + f.x + f.y) < 0.5 ? 1 : -1; let b = a + k * 0.5; if (w === 1 ? Math.cos(b) * B.hx < 0 : Math.sin(b) * B.hy < 0) b = a - k * 0.5; B.hx = Math.cos(b); B.hy = Math.sin(b); } } }   // gần như dọc / ngang: bẻ góc cho khỏi kẹt nảy 1 đường

// ───────── đi lại: tự bước theo phách (_sjBuoc), không dùng đà của game; bị đòn mạnh đẩy thì vẫn trượt theo đà
function _sjMove(f) { return !(typeof _hitMul === 'function' && f._hrM > 1 && _hitMul(f) > 1.25); }

// ───────── THẾ GIỚI (mỗi bước)
function _sjWorldTick() { for (let i = sjVo.length - 1; i >= 0; i--) if (++sjVo[i].t >= sjVo[i].T) sjVo.splice(i, 1);
  for (const f of fighters) if (f.type === 'sungjinchad' && f.dead && f._sj && f._sj.tg) _sjTuong(f, f._sj, false);
  for (const f of fighters) if (f.type === 'sungjinchad' && f.dead && f._sj && f._sj.ldS) { f._sj.ldS = false; _sjVoMo(f, f._sj); }   // chết giữa lãnh địa: vỡ theo
  const J = fighters.filter(f => f.type === 'sungjinchad' && !f.dead);
  for (let i = sjFx.length - 1; i >= 0; i--) if (++sjFx[i].t >= sjFx[i].T) sjFx.splice(i, 1);
  for (const f of J) { const B = _sjS(f); _sjAuTick(f, B); if (B.rk >= 5) B.ldH = _sjT(SJ.LD_MIN_S); else if (B.ldH > 0) B.ldH--; const S = B.ldH > 0 && !_sjKo(); if (B.ldS && !S && !_sjKo()) _sjVoMo(f, B); B.ldS = S; _sjTuong(f, B, S); B.ld += ((S ? 1 : 0) - B.ld) * (S ? 0.3 : 0.1); B.ldO = B.ld > 0.02 ? (B.ldO || 0) + 1 : 0; if (!B.ldO) B.ldC = null; else if (!B.ldC) B.ldC = _sjLdC(f);
    for (const o of fighters) { if (o.team === f.team || o._smnOwner) continue; if (o.dead && !o._sjRutBy && !o._fellAway && !(typeof _sdGone === 'function' && _sdGone(o))) _sjRut(f, o); } }
  _sjTenTick(); if (!J.length && !sjSh.length) return;
  const u = _sjU(), wT = _sjT(SJ.WAIT_S), rT = _sjT(SJ.RISE_S);
  for (let i = sjSh.length - 1; i >= 0; i--) { const s = sjSh[i], f = s.f; s.t++; if (s.tam && s.atk > 0) s.atk--;
    if (s.ph === 'out') { if (s.t >= _sjT(0.4)) sjSh.splice(i, 1); continue; }
    if (f.dead) { s.ph = 'out'; s.t = 0; s.hp = 0; continue; }
    if (s.ph === 'fight' && !s.tam && (s.dead || s.hp <= 0)) { s.ph = 'out'; s.t = 0; s.hp = 0; spawnParticles(s.x, s.y, '#15151f', 12, false, false); continue; }
    if (s.ph === 'wait') { if (s.t >= wT) { s.ph = 'rise'; s.t = 0; if (!s.cam) { _sjTxt(f, 'ARISE', '#b07bff', true); playSample('sj_arise', 0.85); addShake(3, 5); } } continue; }
    if (s.ph === 'rise') { if (s.t >= (s.tam ? _sjT(SJ.LD_RISE_S) : rT)) _sjDay(s, s.tam ? 0 : _sjT(0.15)); continue; }
    if (s.ph === 'rut') { _sjRutTick(s); continue; }
    if (s.tam && ((s.bit && s.atk <= 0) || s.t > _sjT(1.4))) { s.ph = 'out'; s.t = 0; continue; }
    if (!s.tam) { _sjDi(s, f); continue; }
    // 🟣 lính lãnh địa: lao thẳng từ xa tới, chém 1 phát, trượt qua rồi tan. Không máu, không là vật cản, KHÔNG đụng tới đường đi của địch
    if (s.bit) { s.x += s.vx; s.y += s.vy; s.vx *= 0.82; s.vy *= 0.82; continue; }
    const e = _sjNear(f, s.x, s.y); if (!e || _sjKo()) continue; s.e = e; if (s.cg) { s.fl = e.x < s.x; if (s.t >= _sjT(SJ.CUNG_NHAM_S)) { s.bit = true; s.atk = 14; _sjBan(s, e, f, 0); } continue; }   // 🏹 cung: đứng xa bắn 1 mũi rồi tan
    const dx = e.x - s.x, dy = e.y - s.y, d = Math.hypot(dx, dy) || 1, v = SJ.LD_LAO * u * Math.min(1, 0.25 + s.t / 10);
    s.vx = dx / d * v; s.vy = dy / d * v; s.fl = dx < 0; if (d > (e.size || 20) + f.size * 0.45 + v) { s.x += s.vx; s.y += s.vy; continue; }
    s.bit = true; s.atk = 14; _sjChem(e, f); } }
// 🏹 mũi tên bóng: bay thẳng, bẻ hướng rất nhẹ theo địch, trúng con đầu tiên. dm = 0 → tên của lính lãnh địa (không làm địch khựng)
function _sjBan(s, e, f, dm) { const c = e.x < s.x ? -1 : 1, b = f.size * SJ.L_K, x = s.x + c * b * 0.5, y = s.y - b * 0.37; s.fl = c < 0; sjTen.push({ f, e, dm, x, y, a: Math.atan2(e.y - y, e.x - x), t: 0 }); playSample('se_whoosh_fast', 0.22, 0.25); }
function _sjTenTick() { const v = SJ.TEN_V * _sjU(); for (let i = sjTen.length - 1; i >= 0; i--) { const q = sjTen[i], e = q.e; q.t++;
    if (e && !e.dead && e.hp > 0) { let d = Math.atan2(e.y - q.y, e.x - q.x) - q.a; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < 1.2) q.a += Math.max(-0.05, Math.min(0.05, d)); }
    q.x += Math.cos(q.a) * v; q.y += Math.sin(q.a) * v; let tr = null; if (!_sjKo()) for (const o of _sjFoes(q.f)) if (Math.hypot(o.x - q.x, o.y - q.y) < (o.size || 20) * 0.8 + v * 0.5) { tr = o; break; }
    if (tr) { if (q.dm) { tr.takeDamage(q.dm, q.f); playSample('hit_light', 0.45, 0.2); } else _sjChem(tr, q.f); }
    if (tr || q.x < -40 || q.x > W + 40 || q.y < -40 || q.y > H + 40) sjTen.splice(i, 1); } }
function _sjTenVe() { const u = _sjU(); for (const q of sjTen) { const L = 34 * u; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.lineCap = 'round';
    const g = ctx.createLinearGradient(-L * 3.2, 0, -L * 0.5, 0); g.addColorStop(0, 'rgba(6,6,12,0)'); g.addColorStop(1, 'rgba(6,6,12,0.7)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-L * 3.2 * Math.min(1, q.t / 5), 0); ctx.lineTo(-L * 0.5, -3.4 * u); ctx.lineTo(-L * 0.5, 3.4 * u); ctx.fill();   // vệt khói đen
    for (const [c, w] of [['rgba(205,218,240,0.8)', 3.4], ['#08080d', 2]]) { ctx.strokeStyle = c; ctx.lineWidth = w * u; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(-4 * u, 0); ctx.moveTo(-L, 0); ctx.lineTo(-L - 5 * u, -4 * u); ctx.moveTo(-L, 0); ctx.lineTo(-L - 5 * u, 4 * u); ctx.stroke(); }
    ctx.fillStyle = '#e6eefc'; ctx.strokeStyle = '#08080d'; ctx.lineWidth = 0.8 * u; ctx.beginPath(); ctx.moveTo(8 * u, 0); ctx.lineTo(-6 * u, -4 * u); ctx.lineTo(-3 * u, 0); ctx.lineTo(-6 * u, 4 * u); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } }
// chém mà địch không khựng / văng / đổi hướng: trả lại nguyên đà cũ nếu cú này vừa gây phản ứng trúng đòn
function _sjChem(e, f) { const K = ['vx', 'vy', '_lastAngle', '_hrM', '_hrSlowT'], c = K.map(k => e[k]), t = e._hrT; e._hrT = -1; e.takeDamage(SJ.LD_BITE, f); if (e._hrT !== -1) K.forEach((k, i) => { e[k] = c[i]; }); e._hrT = t; playSample('hit_light', 0.45, 0.2); }

// ───────── KHUNG + DÁNG
function _sjFL(f) { return _sjFL0(f) !== _sjLat(f); }
const _sjGiat = f => { const B = f._sj; return !!B && B.mus0 != null && !(B.emb > 0) && !(B.ar > 0) && !((f.stun || 0) > 0) && !_sjCc(f) && !_sjKo(); };   // đang đi giật theo nhạc
const _sjLat = f => _sjGiat(f) && f._sj.pose % 4 === 3 && f._sj.poseT >= 4 && f._sj.poseT < 10;   // cú giật thứ 4: lật mặt chớp nhoáng rồi về
function _sjFL0(f) { if (f._sjF == null) { const e = _sjMain(f); f._sjF = e ? e.x > f.x : false; } return f._sjF; }   // ảnh gốc nhìn sang PHẢI → true = lật
const _sjImgOk = im => !!(im && im.complete && im.naturalWidth > 0);
function _sjFrame(f) { const B = f._sj, k = !B ? 'idle' : (typeof _hardCC === 'function' && _hardCC(f)) ? (f._sjK || 'idle') : B.emb > 0 ? 'idle' : B.ar > 0 ? 'arise' : SJ_DANG[(B.pose || 0) % SJ_DANG.length]; f._sjK = k; return _sjImgOk(SJ_IMG[k]) ? SJ_IMG[k] : _sjImgOk(SJ_IMG.idle) ? SJ_IMG.idle : null; }
function _sjPose(f) { if (typeof _hardCC === 'function' && _hardCC(f)) return f._sjLast || null; return (f._sjLast = _sjPose0(f)); }   // khống chế cứng: đứng im đúng dáng
function _sjPose0(f) { const B = f._sj; if (!B) return null; const c = _sjFL(f) ? -1 : 1, s = f.size;
  if (B.emb > 0) { const k = B.emb / _sjT(SJ.EMB_S); return [1 + 0.05 * k, 1 - 0.1 * k, 0, s * 0.12 * k, 0.12 * k * c]; }
  if (B.ar > 0) { const k = Math.sin(Math.min(1, B.ar / _sjT(SJ.WAIT_S + SJ.RISE_S)) * Math.PI); return [1, 1 + 0.05 * k, 0, -s * 0.06 * k, -0.07 * k * c]; }
  if (!_sjGiat(f)) return [1, 1, 0, 0, 0];
  // giật kiểu CapCut: bật mạnh rồi tắt, hình nhảy từng nấc 2 khung cho đúng chất edit; giữa các cú giật thì nhún + lắc theo bước đi
  const n = B.pose || 0, q = Math.floor(B.poseT / 2) * 2, p = q, e = Math.exp(-p / 4.5), di = Math.max(0, Math.min(1, (B.poseT - 7) / 9)), sb = Math.sin((B.di4 || 0) * Math.PI) * di, sg = Math.floor(p / 2) % 2 ? -1 : 1, to = [-0.06, 0.05, 0.09, -0.03][n % 4], kieu = n % 4;
  const z = kieu === 1 ? -0.13 * e : 0.2 * e;   // phóng vào / phóng ra xen kẽ
  return [1 + z, 1 + z * (kieu === 1 ? 0.4 : 1), (kieu === 2 ? 0.2 : 0.09) * s * e * sg, -s * (0.06 * e + (kieu === 0 ? 0.14 * e : 0) + 0.1 * Math.abs(sb)), (to + (kieu === 3 ? 0.2 : 0.1) * e * sg) * c + 0.055 * sb]; }

// ───────── VẼ
const SJ_FS = `uniform sampler2D src; uniform float t,sd,al,sg,ar,ta; uniform vec2 px; void main(){ float ux=uv.x*ar;   // ar: khung lính rộng hơn khung meme → khói / viền vẫn đúng cỡ
  float n=fbm(vec2(ux*6.+sd,uv.y*5.-t*2.)), m=fbm(vec2(ux*13.-sd,uv.y*9.-t*3.2)); vec2 w=vec2((n-.5)*.045/ar,0.); vec4 c=texture2D(src,uv+w*.3); float cat=mix(.12,.84,ta), tn=ta>.001?smoothstep(cat-.07,cat+.07,n*.55+m*.45):1.; c*=tn;
  float mn=min(min(texture2D(src,uv+vec2(.014,0.)).a,texture2D(src,uv-vec2(.014,0.)).a),min(texture2D(src,uv+vec2(0.,.014)).a,texture2D(src,uv-vec2(0.,.014)).a)), rim=c.a*(1.-mn);
  float f=0.; for(int i=1;i<22;i++){ float s=float(i)/3.; f=max(f,texture2D(src,uv+w*s*.55-vec2(0.,s*.024)).a*(1.-s/8.)); } f*=smoothstep(mix(.36,.27,step(.5,sg)*(1.-step(1.5,sg))),.62,n*.6+m*.4);
  // (anh 29/12 "lính bóng tối màu đen như trong truyện, không tím"): thân đen tuyền, nét sáng trắng lạnh mảnh ở viền + chỗ bắt sáng, khói đen bốc lên
  float lu=dot(c.rgb,vec3(.3,.59,.11)), L=step(.5,sg)*(1.-step(1.5,sg)); vec3 bg=vec3(.80,.88,1.), th=vec3(.012,.013,.020)+bg*(.30*smoothstep(.25,1.,lu)+.24*step(1.5,sg)*smoothstep(.22,.9,lu))+bg*rim*.62;
  float mL=min(min(texture2D(src,uv+w*.3+vec2(px.x,0.)).a,texture2D(src,uv+w*.3-vec2(px.x,0.)).a),min(texture2D(src,uv+w*.3+vec2(0.,px.y)).a,texture2D(src,uv+w*.3-vec2(0.,px.y)).a)); th=mix(th,c.rgb+bg*c.a*(1.-mL)*(.58+.40*n),L);   // 1 = lính (tranh đã đen sẵn, chỉ mắt + vũ khí sáng: tools/x/linh-bong-den.py; viền mảnh) · 2 = meme đã thua (giữ nét mặt cho nhận ra)
  f*=mix(1.,tn,.75); float a=max(c.a,f*.82); vec3 col=mix(vec3(.010,.011,.018)+bg*.10*f*(1.-f),th,c.a); gl_FragColor=vec4(min(col,vec3(1.))*a*al,a*al); }`;
// (anh 29/12 "bóng gì đây má, xài form nguyên bản hoặc biến hình nguyên bản ấy") bóng bị rút = ẢNH GỐC của meme (đang biến hình thì ảnh ĐỨNG của dạng đó), không lấy dáng đang ra đòn
function _sjGoc(o, L) { const i = o.slotIdx, av = typeof avatarImgs !== 'undefined' ? avatarImgs[i] : null, rg = typeof rageAvatarImgs !== 'undefined' ? rageAvatarImgs[i] : null;
  if (L.img === av || (rg && L.img === rg)) return L;
  const gk = o.type === 'gigachadcat' && typeof _gkGiga === 'function' && _gkGiga(o) ? GK_FR[0] : null, im = gk || av; if (!_sjImgOk(im)) return L;
  const c = im._crop || { sx: 0, sy: 0, sw: im.naturalWidth, sh: im.naturalHeight }, sz = o.size || 40, K = gk && L.sh > 0 && GK_FR.includes(L.img) ? L.dh / L.sh : Math.min(sz * 2.5 / c.sh, sz * 2.7 / c.sw);
  return { img: im, sx: c.sx, sy: c.sy, sw: c.sw, sh: c.sh, dw: c.sw * K, dh: c.sh * K, fl: false }; }
// chụp hình con địch lúc rơi bóng (từ đúng khung đang vẽ), chừa mép cho lửa bóng
function _sjSnap(s) { if (s.snap) return s.snap;
  if (s.q != null) { const Q = _sjQuan(), im = Q[s.q % Q.length]; if (!_sjImgOk(im)) return null;
    if (SJ_LINH.includes(im)) { const w = im.naturalWidth / 4, h = im.naturalHeight, n = _sjKh(s), p = 60, K = s.f.size * SJ.L_K / SJ.BD, A = im._sjSn || (im._sjSn = []);
      if (!A[n]) { const cv = A[n] = document.createElement('canvas'); cv.width = Math.round(w + p * 2); cv.height = Math.round(h + p * 2); cv.getContext('2d').drawImage(im, w * n, 0, w, h, p, p, w, h); }
      return { cv: A[n], w: A[n].width * K, h: A[n].height * K, body: SJ.BD * K, oy: -(h - SJ.BD) / 2 * K, sg: 1 }; }
    const w0 = im.naturalWidth, h0 = im.naturalHeight, K = Math.min(s.f.size * SJ.L_K * 0.9 / h0, s.f.size * SJ.L_K * 0.97 / w0);   // ảnh gốc → cỡ trên sân
    if (!im._sjSn) { const k = 260 / Math.max(w0, h0), p = 60, cv = document.createElement('canvas'); cv.width = Math.round(w0 * k + p * 2); cv.height = Math.round(h0 * k + p * 2); cv.getContext('2d').drawImage(im, p, p, w0 * k, h0 * k); im._sjSn = { cv, k }; }
    const S = im._sjSn; return (s.snap = { cv: S.cv, w: S.cv.width / S.k * K, h: S.cv.height / S.k * K, body: h0 * K, sg: 2 }); }
  let L = s.src && s.src._lastSprite; if (!L || !L.img || !(L.dw > 0) || !(L.dh > 0)) return null; L = _sjGoc(s.src, L);
  const k = 260 / Math.max(L.dw, L.dh), w = L.dw * k, h = L.dh * k, p = 60, cv = document.createElement('canvas'); cv.width = Math.round(w + p * 2); cv.height = Math.round(h + p * 2);
  try { cv.getContext('2d').drawImage(L.img, L.sx, L.sy, L.sw, L.sh, p, p, w, h); } catch (e) { return null; }
  return (s.snap = { cv, w: cv.width / k, h: cv.height / k, body: L.dh, sg: 2, fl: !!(L.fl || L.flip) }); }
// 🦴 LÍNH CỬ ĐỘNG THẬT (anh 30/12 "lính t thấy vẫn bị cứng, làm cho n sinh động hơn"): tranh vẫn 4 dáng, code tách rời 2 chân + thân + áo choàng rồi cho chạy theo quãng đường đi thật:
//    chân guồng bước (bàn chân bám sàn, co gối lúc đưa lên) · thân nhún + chúi tới · áo choàng lượn sóng · vặn người lấy đà rồi bổ theo đà · trúng đòn bật ngửa · quay mặt xoay qua chứ không lật phắt · chết tan thành khói. CHỈ LÀ HÌNH.
//    Toạ độ đo trên tranh: gốc = giữa 2 bàn chân, y tính từ sàn lên. d = vùng cắt chân (kéo tới hông, nằm dưới giáp váy), x = vùng khoét khỏi thân, g = góc chân lúc đứng (tới trước là dương), L = dài chân.
const SJ_KH = { q: 0.62, hx: 20, hy: 165, B: 0.62, c: [
  { d: [[-175, -6], [-175, 85], [-112, 92], [-100, 130], [-30, 176], [25, 176], [10, 110], [-12, 70], [-60, -6]], x: [[-175, -6], [-175, 85], [-112, 92], [-95, 126], [-50, 120], [-15, 110], [-12, 70], [-60, -6]], g: -0.73, L: 215 },
  { d: [[50, -6], [48, 110], [5, 176], [60, 190], [110, 162], [165, 145], [185, -6]], x: [[50, -6], [50, 120], [92, 142], [165, 142], [185, -6]], g: 0.47, L: 187 }] };
let SJ_RC = null;
function _sjBuocVe(s, body) { const v = s._sjBv || (s._sjBv = { tk: tick, x: s.x, y: s.y, ph: s.sd * 1.7, rn: 0, fx: s.fl ? -1 : 1, tw: s.sd * 31, ng: 0 }), dt = Math.min(4, tick - v.tk); if (dt <= 0) return v; v.tk = tick;
  const sp = Math.hypot(s.x - v.x, s.y - v.y) / dt, dung = (s.stun || 0) > 0; v.x = s.x; v.y = s.y; if (dung) return v; v.tw += dt; const c = s.fl ? -1 : 1; v.fx += Math.max(-0.3 * dt, Math.min(0.3 * dt, c - v.fx));
  if (sp < body) { v.ph += sp * dt * Math.PI / (0.8 * body); v.rn += ((sp > body * 0.008 && !(s.hold > 0) && !(s.atk > 0) ? 1 : 0) - v.rn) * Math.min(1, 0.22 * dt); }
  const n = s._sjKn || 0, ng = (s.flash > 0 ? -0.16 : 0) + (n === 1 ? -0.15 : n === 2 ? 0.13 : n === 3 ? 0.07 : 0) + 0.10 * v.rn; v.ng += (ng - v.ng) * Math.min(1, (n === 2 ? 0.55 : 0.25) * dt); return v; }
function _sjRoi(s, im, n, cv0, v, chim) { const K = SJ_KH, q = K.q, w = im.naturalWidth / 4, h = im.naturalHeight, p = 60, X = x => p + w / 2 + x, Y = y => p + h - y, cw = Math.round(cv0.width * q), ch = Math.round(cv0.height * q), A = im._sjPt || (im._sjPt = []);
  const da = (g, d) => { g.beginPath(); d.forEach((o, i) => i ? g.lineTo(X(o[0] + (n === 1 && o[0] > 40 ? 22 : 0)), Y(o[1])) : g.moveTo(X(o[0] + (n === 1 && o[0] > 40 ? 22 : 0)), Y(o[1]))); g.closePath(); }, moi = f => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = cw; c.height = ch; g.setTransform(q, 0, 0, q, 0, 0); f(g); return c; };
  const M = A[n] || (A[n] = { t: moi(g => { g.drawImage(cv0, 0, 0); if (n < 2) { g.globalCompositeOperation = 'destination-out'; for (const c of K.c) { da(g, c.x); g.fill(); } } }), c: n < 2 ? K.c.map(c => moi(g => { da(g, c.d); g.clip(); g.drawImage(cv0, 0, 0); })) : null });
  const o = SJ_RC || (SJ_RC = document.createElement('canvas')), g = o.getContext('2d'); if (o.width !== cw || o.height !== ch) { o.width = cw; o.height = ch; } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch);
  const hx = X(K.hx) * q, hy = Y(K.hy) * q, r = v.rn, bob = (-9 * Math.abs(Math.sin(v.ph)) * r + 2.2 * Math.sin(v.tw * 0.06) * (1 - r)) * q;
  if (M.c && !chim) M.c.forEach((c, i) => { const k = K.c[i], a = v.ph + i * Math.PI, th = K.B * Math.sin(a), sc = 1 + (K.hy / (k.L * Math.cos(th)) * (1 - 0.27 * Math.max(0, Math.cos(a))) - 1) * r; g.save(); g.translate(hx, hy + bob * 0.6); g.rotate(-(th - k.g) * r); g.rotate(-k.g); g.scale(1, sc); g.rotate(k.g); g.translate(-hx, -hy); g.drawImage(c, 0, 0); g.restore(); });
  g.save(); g.translate(hx, hy + bob); g.rotate(v.ng + 0.018 * Math.sin(v.tw * 0.045)); g.translate(-hx, -hy);
  const x0 = Math.round(X(-55) * q), y0 = Math.round(Y(312) * q); g.drawImage(M.t, x0, 0, cw - x0, ch, x0, 0, cw - x0, ch); g.drawImage(M.t, 0, 0, x0, y0, 0, 0, x0, y0);
  for (let x = x0; x > 0; x -= 7) { const a = Math.max(0, x - 7), b = x - a, z = (x0 - x) / (230 * q), dy = (Math.pow(z, 1.2) * (15 + 10 * r) * Math.sin(z * 5.2 - v.tw * (0.11 + 0.07 * r)) - 16 * r * z) * q; g.drawImage(M.t, a, y0, b + 1, ch - y0, a, y0 + dy, b + 1, ch - y0); }   // áo choàng: sóng chạy từ vai ra đuôi
  g.restore(); if (chim) _sjTan(o, Y(168) * q, Y(70) * q, 0, X(n < 2 ? 95 : 190) * q); return o; }
// 🗡️ vệt lưỡi: cung sáng mảnh theo đường bổ (kiếm, đại đao) hoặc 1 tia thẳng (giáo). Vẽ trong khung đã lật theo mặt
function _sjVet(b, k, kieu, mau) { if (k <= 0 || k >= 1) return; ctx.save(); ctx.lineCap = 'round'; const al = 1 - k * k;
  if (kieu === 'giao') { const L = 1.2 * b * _sjEz(k * 2), g = ctx.createLinearGradient(0, 0, L, 0); g.addColorStop(0, `rgba(${mau},0)`); g.addColorStop(1, `rgba(${mau},${0.85 * al})`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(b * 0.1, -b * 0.06); ctx.lineTo(L, -b * 0.06 - b * 0.03 * al); ctx.lineTo(L + b * 0.1, -b * 0.06); ctx.lineTo(L, -b * 0.06 + b * 0.03 * al); ctx.closePath(); ctx.fill(); }
  else { const R = b * 0.72, a1 = -2.1 + 2.75 * _sjEz(k * 1.9), a0 = Math.max(-2.1, a1 - 1.9 * (1 - k * 0.7)), N = 14; for (let i = 0; i < N; i++) { const u = (i + 1) / N, p = a0 + (a1 - a0) * i / N, q = a0 + (a1 - a0) * (i + 1.15) / N; ctx.strokeStyle = `rgba(${mau},${(0.75 * u * u * al).toFixed(3)})`; ctx.lineWidth = b * 0.13 * u * al; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(b * 0.05, -b * 0.12, R, p, q); ctx.stroke(); } }
  ctx.restore(); }
// 🔵 TƯỚNG của lãnh địa (anh 30/12 gửi form hiệp sĩ giáp đen chùm lông đỏ: "cho n animation xuất hiện khác bình thường, mất domain n biến mất luôn, còn domain thì còn"). KHÔNG có máu, đuổi địch, 2 kiểu chém thay nhau, trúng mọi địch trong tầm.
//    Xuất hiện: đại kiếm từ trời rơi cắm phập xuống sàn → bóng tối tụ quanh kiếm thành hiệp sĩ đang quỳ → ngẩng đầu, đứng dậy rút kiếm (lính thường chỉ trồi từ vũng bóng).
//    Thân = 4 chuỗi khung GPT vẽ (LEN 24 · CHAY 24 · CHEM 22 · CHEM2 23), cắt bằng tools/x/tuong-bong.py. ⚔️ KIẾM LÀ LỚP RIÊNG (anh: "kiếm bé quá, vẽ tư thế xong m làm kiếm cho n"): SJ_TG_P = [x, y chắn tay, góc] từng khung; code vẽ kiếm to (T_KIEM × thân) + aura lửa xanh phủ kín (SJ_KF_FS) + vệt chém (SJ_VC_FS).
const SJ_TG_P = {LEN:[[272,166,90],[335,191,88],[345,201,90],[345,197,90],[343,177,89],[348,184,89],[350,176,90],[342,171,88],[350,181,90],[345,176,89],[357,167,90],[354,167,90],[347,160,90],[345,161,88],[346,165,89],[347,164,89],[351,157,84],[305,249,42],[303,248,41],[301,252,42],[301,255,40],[328,277,40],[300,257,40],[324,274,39]],CHAY:[[168,290,150],[171,287,150],[173,285,151],[178,288,150],[179,279,151],[180,283,151],[182,277,147],[180,276,146],[179,276,147],[171,274,145],[178,278,146],[175,286,144],[176,289,149],[169,287,149],[162,292,151],[176,290,150],[166,289,151],[180,287,150],[184,278,150],[183,279,149],[177,276,149],[177,287,149],[177,287,149],[177,283,150]],CHEM:[[292,287,31],[299,285,27],[271,193,-33],[279,218,-35],[262,167,-38],[211,133,-155],[171,135,-153],[186,123,-151],[214,124,-147],[205,113,-96],[267,125,-40],[303,221,-2],[300,292,36],[303,321,25],[305,321,25],[312,332,23],[296,335,21],[306,324,24],[288,277,25],[298,273,27],[294,257,23],[287,281,31]],CHEM2:[[291,277,30],[290,277,30],[81,266,149],[122,275,153],[89,301,162],[109,294,145],[240,321,48],[248,328,35],[244,322,36],[299,227,1],[318,246,-40],[281,167,-43],[267,155,-50],[264,128,-41],[264,130,-40],[291,197,41],[282,230,38],[292,268,25],[300,281,28],[301,281,30],[311,286,29],[302,288,28],[293,281,30]]};
const SJ_TG = {}; for (const k of ['LEN', 'CHAY', 'CHEM', 'CHEM2', 'KIEM']) { const im = new Image(); im._noMask = true; im.src = 'assets/img/sungjinchad/SJ_TG_' + k + '.webp'; SJ_TG[k] = im; }
const SJ_TO = 420, SJ_TX = 236, SJ_TY = 408, SJ_TBD = 330;   // ô khung · giữa thân · chân chạm sàn · thân cao (px trong tranh)
function _sjTuong(f, B, S) { if (!SJ.T_ON) return; let g = B.tg;
  if (S && (!g || g.ph === 'tan')) { const e = _sjMain(f), b = f.size * SJ.T_K, c = f.x < W / 2 ? 1 : -1, m = b * 0.75, x = Math.max(m, Math.min(W - m, f.x + c * b * 0.85)); g = B.tg = { x, y: Math.max(b * 0.6, Math.min(H - b * 0.55, f.y)), size: f.size * 1.3, ph: 'cho', t: 0, cd: 0, atk: 0, n: 0, lean: 0, fl: e ? e.x < x : c < 0, sd: ++sjSeq, flash: 0 }; }
  if (!g) return; g.t++;
  if (g.ph !== 'tan' && (f.dead || !S)) { if (g.ph === 'cho') { B.tg = null; return; } g.ph = 'tan'; g.t = 0; }   // lãnh địa mất là tan ngay
  if (g.ph === 'tan') { if (g.t > _sjT(SJ.T_TAN_S)) B.tg = null; return; }
  if (g.ph === 'cho') { if (g.t >= _sjT(SJ.T_CHO_S)) { g.ph = 'len'; g.t = 0; playSample('se_whoosh_fast', 0.45, 0.4); } return; }   // đợi cú nổ 1000 aura tan bớt
  if (g.ph === 'len') { if (g.t === _sjT(SJ.T_ROI_S)) { const K = f.size * SJ.T_K / SJ_TBD, kx = g.x + (g.fl ? -1 : 1) * (347 - SJ_TX) * K, ky = g.y + f.size * SJ.T_K * 0.48; g.kx = kx; playSample('kn_boom_low', 0.5, 0.8); playSample('se_sword_clash', 0.35, 0.6); addShake(8, 5); spawnParticles(kx, ky, '#4aa8ff', 10, false, false); }
    if (g.t >= _sjT(SJ.T_LEN_S)) { g.ph = 'danh'; g.t = 0; } return; }
  if (_sjKo()) { if (g.atk > 0) g.atk--; return; } const e = _sjNear(f, g.x, g.y); if (g.cd > 0) g.cd--;
  const b = f.size * SJ.T_K, v0 = 5 * MOVE_MULT * SJ.T_V, di = (tx, ty, v) => { const dx = tx - g.x, dy = ty - g.y, d = Math.hypot(dx, dy); if (d > 1) { const s = Math.min(v, d) / d; g.x += dx * s; g.y += dy * s; } g.x = Math.max(b * 0.3, Math.min(W - b * 0.3, g.x)); g.y = Math.max(b * 0.5, Math.min(H - b * 0.5, g.y)); };
  const cho = o => { let s = g.x < o.x ? -1 : 1; if (o.x + s * b * 0.75 < b * 0.3 || o.x + s * b * 0.75 > W - b * 0.3) s = -s; return [o.x + s * b * 0.75, o.y]; };   // đứng ngang bên cạnh địch, vừa tầm lưỡi kiếm
  if (g.atk > 0) { const q = _sjT(SJ.T_ATK_S) - --g.atk, V = _sjT(SJ.T_VUNG_S); if (e && q < V) { if (Math.abs(e.x - g.x) > f.size * 0.4) g.fl = e.x < g.x; const [tx, ty] = cho(e); di(tx, ty, v0 * 0.75); g.leanT = Math.max(-0.3, Math.min(0.3, Math.atan2(e.y - g.y, Math.abs(e.x - g.x) + b * 0.25) * 0.6)); }
    g.lean += ((q < V + 10 ? g.leanT || 0 : 0) - g.lean) * 0.2;
    if (q === V) { let tr = false; const c = g.fl ? -1 : 1; for (const o of _sjFoes(f)) { const dx = (o.x - g.x) * c, dy = o.y - g.y, r = o.size || 20; if (dx > -b * 0.25 - r && dx < b * 1.3 + r && Math.abs(dy) < b * 0.6 + r) { o.takeDamage(SJ.T_D, f); tr = true; } } if (tr) { playSample('hit_light', 0.7, 0.25); addShake(5, 3); } } return; }
  g.lean *= 0.8; if (!e) return; if (Math.abs(e.x - g.x) > f.size * 0.4) g.fl = e.x < g.x;
  const [tx, ty] = cho(e), dx = Math.abs(e.x - g.x), dy = Math.abs(e.y - g.y), r = e.size || 20;
  if (g.cd <= 0 && dx < b * 1.05 + r && dy < b * 0.45 + r) { g.atk = _sjT(SJ.T_ATK_S); g.cd = _sjT(SJ.T_CD_S); g.n++; playSample('se_katana_b', 0.5, 0.7); return; }
  di(tx, ty, v0); }
// khung đang vẽ: [chuỗi, số khung]
function _sjTgKh(g, v) { const s = g.t / _egTps(), nh = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
  if (g.ph === 'len') { const q = s - SJ.T_ROI_S; return ['LEN', q < 0 ? 0 : Math.floor(q < 0.5 ? nh(1, 6, q / 0.5) : q < 0.72 ? nh(6, 10, (q - 0.5) / 0.22) : nh(10, 23.9, (q - 0.72) / (SJ.T_LEN_S - SJ.T_ROI_S - 0.72)))]; }
  if (g.atk > 0) { const q = (_sjT(SJ.T_ATK_S) - g.atk) / _egTps(), k = g.n % 2 ? 'CHEM' : 'CHEM2', N = SJ_TG_P[k].length, h = k === 'CHEM' ? 11 : 9; return [k, Math.min(N - 1, Math.floor(q < SJ.T_VUNG_S ? nh(1, h, q / SJ.T_VUNG_S) : q < SJ.T_VUNG_S + 0.1 ? nh(h, h + 3, (q - SJ.T_VUNG_S) / 0.1) : nh(h + 3, N, (q - SJ.T_VUNG_S - 0.1) / (SJ.T_ATK_S - SJ.T_VUNG_S - 0.1))))]; }
  if (g.ph === 'danh' && v.rn > 0.35) return ['CHAY', Math.floor(((v.ph / (Math.PI * 2)) % 1) * 24)];
  const z = Math.floor(v.tw / 6) % 10; return ['LEN', 18 + (z < 6 ? z : 10 - z)]; }
// thân: viền sáng xanh ôm giáp cho nổi trên sàn tối, khói đen ánh xanh bốc nhẹ; ta = tan / tụ bằng nhiễu, mép đang cháy xanh
const SJ_TB_FS = `uniform sampler2D src; uniform float t,sd,ta; uniform vec2 px; void main(){ float n=fbm(vec2(uv.x*5.+sd,uv.y*5.-t*1.6)), m=fbm(vec2(uv.x*13.-sd,uv.y*11.-t*2.8)); vec4 c=texture2D(src,uv); float z=n*.55+m*.45, cat=mix(.10,.86,ta), tn=ta>.001?smoothstep(cat-.05,cat+.05,z):1., chay=ta>.001?(1.-smoothstep(0.,.11,abs(z-cat)))*c.a:0.;
  float mn=1., f=0.; for(int i=0;i<8;i++){ float a=float(i)*.785; mn=min(mn,texture2D(src,uv+vec2(cos(a),sin(a))*px).a); } float rim=c.a*(1.-mn); for(int i=1;i<14;i++){ float s=float(i)/13.; f=max(f,texture2D(src,uv+vec2((n-.5)*.10*s,0.)-vec2(0.,s*.13)).a*(1.-s)); } f*=smoothstep(.36,.66,z);
  float xanh=smoothstep(.12,.45,c.b-c.r); vec3 k=c.rgb*1.18+vec3(.05,.22,.55)*xanh*(.5+.5*sin(t*3.+uv.y*9.))*c.a+vec3(.22,.56,1.)*rim*(.75+.5*n)+vec3(.35,.75,1.)*chay*1.4; float a=max(c.a*tn,max(f*.75*mix(1.,tn,.6),chay*.9)); vec3 col=mix(vec3(.02,.05,.16)*f,k,c.a*max(tn,chay)); gl_FragColor=vec4(min(col,vec3(1.))*mix(1.,tn,.4*step(.001,ta)),1.)*vec4(vec3(1.),a); gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(a)); }`;
// ⚔️ aura kiếm: lửa xanh phủ kín lưỡi, ngọn lửa tạt theo d (bay lên + ngược chiều vung)
const SJ_KF_FS = `uniform sampler2D src; uniform float t,sd,ar,ta; uniform vec2 d; void main(){ vec2 p=vec2(uv.x*ar,uv.y); float n=fbm(p*5.5-d*t*2.6+sd), m=fbm(p*13.-d*t*4.6-sd), dl=length(d)+.001; vec2 q=vec2(-d.y,d.x)*(n-.5)*.34;
  float f=0.,h=0.; for(int i=0;i<22;i++){ float s=float(i)/21.; f=max(f,texture2D(src,uv-(d*.30*s+q*s)/vec2(ar,1.)).a*(1.-s)); float a=float(i)*2.4; h+=texture2D(src,uv-vec2(cos(a),sin(a))*(.018+.052*s)/vec2(ar,1.)).a; } h/=22.;
  vec4 c=texture2D(src,uv); float cat=mix(-.2,.9,ta), tn=smoothstep(cat-.1,cat+.1,n*.55+m*.45); float fire=smoothstep(.20,.80,f*1.05+(n*.62+m*.38-.5)*1.15)*step(.004,f), vien=h*(.55+.6*n);
  float lick=smoothstep(.47,.70,fbm(vec2(p.x*4.-t*2.4,p.y*9.+sd)))*c.a;   // vân lửa chạy dọc mặt lưỡi
  float e=clamp(max(fire,vien),0.,1.); vec3 col=mix(vec3(.03,.06,.42),vec3(.08,.40,1.),smoothstep(.12,.55,e)); col=mix(col,vec3(.70,.93,1.),smoothstep(.62,1.,e));
  float A=max(e*.92,vien*.8); vec3 k=c.rgb*1.12+vec3(.10,.46,1.)*lick*.62+vec3(.55,.80,1.)*pow(lick,3.)*.45; vec3 o=mix(col*A,min(k,vec3(1.))*1.,c.a*(1.-.28*fire*lick)); float al=max(A,c.a); gl_FragColor=vec4(min(o,vec3(al)),al)*tn; }`;
// 🌙 vệt chém: r = độ mới, g = dọc lưỡi (0 gốc → 1 mũi); rìa ngoài sáng trắng xanh, đuôi bị lửa ăn mòn
const SJ_VC_FS = `uniform sampler2D src; uniform float t,sd; void main(){ vec4 c=texture2D(src,uv); if(c.a<.02){ gl_FragColor=vec4(0.); return; } float v=c.r/c.a, g=c.g/c.a, n=fbm(uv*9.+vec2(sd,-t*2.)), m=fbm(uv*22.-vec2(t*3.,sd));
  float day=mix(.97,.56,v*v)-(n-.5)*.34-(m-.5)*.16, a=smoothstep(day,day+.16,g)*smoothstep(1.,.95,g)*smoothstep(0.,.25,v)*c.a, loi=smoothstep(.80,.96,g+(m-.5)*.10)*smoothstep(.15,.7,v);   // lưỡi liềm: mới thì dày, cũ thì mỏng dần ra mép ngoài
  vec3 col=mix(vec3(.05,.14,.78),vec3(.22,.62,1.),smoothstep(day,1.,g)); col=mix(col,vec3(.90,.98,1.),loi); a*=.62+.38*loi; gl_FragColor=vec4(col*a,a); }`;
let SJ_TC = null, SJ_KC = null, SJ_VC = null; const _sjGoc2 = d => Math.atan2(Math.sin(d), Math.cos(d));
function _sjTuongVe(f) { const g = f._sj && f._sj.tg; if (!g || g.ph === 'cho' || !_sjImgOk(SJ_TG.KIEM) || !_sjImgOk(SJ_TG.LEN) || typeof VfxGL === 'undefined' || !VfxGL.shader || !VfxGL.init()) return;
  const u = _sjU(), b = f.size * SJ.T_K, K = b / SJ_TBD, v = _sjBuocVe(g, b), [ten, j] = _sjTgKh(g, v), im = _sjImgOk(SJ_TG[ten]) ? SJ_TG[ten] : SJ_TG.LEN, P = SJ_TG_P[ten][j], s = g.t / _egTps(), fy = g.y + b * 0.48, cam = ten === 'LEN' && j < 17, roi = g.ph === 'len' && s < SJ.T_ROI_S, LK = SJ_TBD * SJ.T_KIEM, dt = Math.min(4, tick - (g.vk == null ? tick - 1 : g.vk));
  const ta = g.ph === 'tan' ? Math.min(1, g.t / _sjT(SJ.T_TAN_S)) : g.ph === 'len' ? Math.max(0, 1 - (s - SJ.T_ROI_S) / 0.42) : 0, c = v.fx < 0 ? -1 : 1, ox = cam ? 347 - P[0] : 0;   // kiếm cắm yên 1 chỗ, thân theo kiếm
  // chỗ kiếm (khung tranh, gốc = giữa 2 chân)
  let kx = P[0] + ox - SJ_TX, ky = (cam ? 176 : P[1]) - SJ_TY, th = (cam ? (j === 16 ? 86 : 90) : P[2]) * Math.PI / 180;
  if (roi) ky -= (fy + b * 0.6) / K * (1 - Math.pow(s / SJ.T_ROI_S, 1.7));
  if (!cam) { const mx = Math.asin(Math.max(-1, Math.min(1, (18 - ky) / LK))), sn = Math.sin(th); if (sn > 0 && th > mx && th < Math.PI - mx) th = Math.cos(th) >= 0 ? mx : Math.PI - mx; }   // mũi kiếm không chìm quá sàn
  // tốc độ mũi kiếm → lửa tạt ngược
  if (dt > 0) { const tx = kx + Math.cos(th) * LK * 0.7, ty = ky + Math.sin(th) * LK * 0.7, wx = (g.x - (g.vx0 == null ? g.x : g.vx0)) * c / K, wy = (g.y - (g.vy0 == null ? g.y : g.vy0)) / K, nx = g.vtx == null || g.vc !== c ? 0 : (tx - g.vtx + wx) / dt, ny = g.vtx == null || g.vc !== c ? 0 : (ty - g.vty + wy) / dt, k = 0.35;
    g.lx = (g.lx || 0) + (nx - (g.lx || 0)) * k; g.ly = (g.ly || 0) + (ny - (g.ly || 0)) * k; g.vtx = tx; g.vty = ty; g.vx0 = g.x; g.vy0 = g.y;
    const V = g.vet || (g.vet = []); if (g.vc !== c) V.length = 0; g.vc = c; const qc = (_sjT(SJ.T_ATK_S) - g.atk) / _egTps(), chem = g.atk > 0 && g.ph === 'danh' && qc > SJ.T_VUNG_S - 0.07 && qc < SJ.T_VUNG_S + 0.09, p = V[V.length - 1];
    if (chem) { if (p) { const da = _sjGoc2(th - p.a), N = Math.max(1, Math.ceil(Math.abs(da) / 0.05)); for (let i = 1; i <= N; i++) V.push({ x: p.x + (kx - p.x) * i / N, y: p.y + (ky - p.y) * i / N, a: p.a + da * i / N, t: p.t + (tick - p.t) * i / N }); } else V.push({ x: kx, y: ky, a: th, t: tick }); }
    while (V.length && tick - V[0].t > _sjT(0.2)) V.shift(); g.vk = tick; }
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  { const k = roi ? 0.5 * s / SJ.T_ROI_S : 1, x = roi || (cam && ta > 0.5) ? g.x + c * kx * K : g.x; ctx.save(); ctx.globalAlpha = 0.7 * k * (1 - (g.ph === 'tan' ? ta : 0)); ctx.fillStyle = '#04050c'; ctx.beginPath(); ctx.ellipse(x, fy, b * 0.42 * k, b * 0.10 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }   // bóng dưới chân
  ctx.translate(g.x, fy); ctx.scale((Math.abs(v.fx) < 0.2 ? 0.2 * c : v.fx) * K, K); ctx.rotate(g.lean || 0);
  if (!roi && ta < 1) { const p = 50, n = SJ_TO + p * 2, o = SJ_TC || (SJ_TC = document.createElement('canvas')); if (o.width !== n) o.width = o.height = n; const q = o.getContext('2d'); q.clearRect(0, 0, n, n); q.drawImage(im, j % 6 * SJ_TO, Math.floor(j / 6) * SJ_TO, SJ_TO, SJ_TO, p, p, SJ_TO, SJ_TO);
    const k = ten === 'LEN' && g.ph !== 'len' ? 1 + 0.008 * Math.sin(v.tw * 0.07) : 1, bn = VfxGL.shader('sj_TB', SJ_TB_FS, n, n, { t: tick / 60, ta, sd: g.sd % 17, px: [2.6 / n, 2.6 / n] }, o); ctx.drawImage(bn, -SJ_TX - p + ox, (-SJ_TY - p) * k, n, n * k); }
  _sjVetVe(g, LK);
  // kiếm
  { const Kk = LK / 838, w = 640, h = 340, M = 170, q = w / (920 + M * 2), o = SJ_KC || (SJ_KC = document.createElement('canvas')); if (o.width !== w) { o.width = w; o.height = h; const z = o.getContext('2d'); z.drawImage(SJ_TG.KIEM, M * q, h / 2 - 150 * q, 920 * q, 300 * q); }
    let dx = -(g.lx || 0) * 0.030, dy = -0.62 - (g.ly || 0) * 0.030, dl = Math.hypot(dx, dy); if (dl > 1.35) { dx *= 1.35 / dl; dy *= 1.35 / dl; } const co = Math.cos(th), sn = Math.sin(th), X = dx * co + dy * sn, Y = -dx * sn + dy * co;
    const a = VfxGL.shader('sj_KF', SJ_KF_FS, w, h, { t: tick / 60, sd: g.sd % 13, ar: w / h, ta: g.ph === 'tan' ? ta : 0, d: [X, -Y] }, o); if (cam) { ctx.beginPath(); ctx.rect(-2000, -4000, 4000, 4004); ctx.clip(); }   // cắm: phần dưới sàn khuất
    ctx.translate(kx, ky); ctx.rotate(th); ctx.scale(Kk, Kk); ctx.drawImage(a, -60 - M, -h / 2 / q, w / q, h / q); }
  ctx.restore(); }
function _sjVetVe(g, LK) { const V = g.vet; if (!V || V.length < 3) return; const R = LK * 1.5, n = 480, q = n / (R * 2), o = SJ_VC || (SJ_VC = document.createElement('canvas')); if (o.width !== n) o.width = o.height = n; const z = o.getContext('2d'), cy = -SJ_TBD * 0.5; z.setTransform(1, 0, 0, 1, 0, 0); z.clearRect(0, 0, n, n); z.setTransform(q, 0, 0, q, n / 2, n / 2 - cy * q);
  const T = _sjT(0.2), r0 = LK * 0.35, r1 = LK * 1.05; for (let i = 1; i < V.length; i++) { const A = V[i - 1], B = V[i], k = Math.round(255 * Math.max(0, 1 - (tick - B.t) / T) * Math.min(1, i / 9)), a1 = B.a + (B.a > A.a ? 0.015 : -0.015), G = z.createRadialGradient(B.x, B.y, r0, B.x, B.y, r1); G.addColorStop(0, `rgb(${k},0,0)`); G.addColorStop(1, `rgb(${k},255,0)`); z.fillStyle = G;
    z.beginPath(); z.moveTo(A.x + Math.cos(A.a) * r0, A.y + Math.sin(A.a) * r0); z.lineTo(A.x + Math.cos(A.a) * r1, A.y + Math.sin(A.a) * r1); z.lineTo(B.x + Math.cos(a1) * r1, B.y + Math.sin(a1) * r1); z.lineTo(B.x + Math.cos(a1) * r0, B.y + Math.sin(a1) * r0); z.fill(); }
  const a = VfxGL.shader('sj_VC', SJ_VC_FS, n, n, { t: tick / 60, sd: g.sd % 11 + g.n }, o); if (a) ctx.drawImage(a, -R, cy - R, R * 2, R * 2); }
// 🌊 trong lãnh địa: lính không có chân, từ hông trở xuống là bóng đặc chảy thẳng vào mặt biển, lướt đi thì đuôi bóng kéo lê theo sau
function _sjLk(s) { const B = s.f._sj, to = B && B.ld > 0.3 ? 1 : 0; if (s.lk == null || s.lkT == null) s.lk = to; else s.lk += (to - s.lk) * Math.min(1, 0.16 * Math.max(0, tick - s.lkT)); s.lkT = tick; return s.lk; }
function _sjTan(cv, y0, y1, x0, x1) { const g = cv.getContext('2d'), G = g.createLinearGradient(0, y0, 0, y1); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(1, '#000'); g.fillStyle = G; g.fillRect(x0, y0, x1 - x0, cv.height - y0); g.restore(); }
function _sjGocBong(s, x, fy, K, hw, rt, lk) { if (hw <= 1) return; if (!_hardCC || !_hardCC(s)) s.gt = tick; const t = (s.gt || 0) * 0.07 + s.sd, d = s._gd || (s._gd = { x: 0, y: 0 }), v = 7; d.x += (Math.max(-90 * K, Math.min(90 * K, -s.vx * v)) - d.x) * 0.12; d.y += (Math.max(-30 * K, Math.min(30 * K, -s.vy * v * 0.5)) - d.y) * 0.12;
  const rb = 128 * K, bx = x + d.x, by = fy + d.y, ty = fy - hw; ctx.save(); ctx.globalAlpha *= lk;
  { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(3,3,7,1)'); g.addColorStop(0.62, 'rgba(3,3,7,0.92)'); g.addColorStop(1, 'rgba(3,3,7,0)'); ctx.save(); ctx.translate(bx, by); ctx.scale(rb * 1.25, rb * 0.42); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  const canh = c => { const w1 = Math.sin(t + c) * 9 * K, w2 = Math.sin(t * 1.3 + c * 2) * 12 * K; return [[x + c * rt, ty], [x + c * rt * 0.78 + w1 + d.x * 0.15, ty + hw * 0.45], [bx + c * rb * 0.34 + w2 - d.x * 0.35, by - hw * 0.10], [bx + c * rb, by + 4 * K]]; }, L = canh(-1), R = canh(1), g = ctx.createLinearGradient(0, ty, 0, by);
  g.addColorStop(0, 'rgba(5,5,10,0)'); g.addColorStop(0.22, 'rgba(5,5,10,1)'); g.addColorStop(1, 'rgba(3,3,7,1)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(...L[0]); ctx.bezierCurveTo(...L[1], ...L[2], ...L[3]); ctx.quadraticCurveTo(bx, by + 16 * K, ...R[3]); ctx.bezierCurveTo(...R[2], ...R[1], ...R[0]); ctx.closePath(); ctx.fill();
  const G = ctx.createLinearGradient(0, ty, 0, by); G.addColorStop(0, 'rgba(205,218,255,0)'); G.addColorStop(0.3, 'rgba(205,218,255,0.75)'); G.addColorStop(1, 'rgba(205,218,255,0.12)'); ctx.strokeStyle = G; ctx.lineWidth = 3.4 * K; for (const q of [L, R]) { ctx.beginPath(); ctx.moveTo(...q[0]); ctx.bezierCurveTo(...q[1], ...q[2], ...q[3]); ctx.stroke(); }
  ctx.lineWidth = 2 * K; ctx.globalAlpha *= 0.4; for (let i = -1; i <= 1; i++) { const a = i * 0.45 + Math.sin(t * 0.8 + i * 2) * 0.12; ctx.beginPath(); ctx.moveTo(x + rt * a, ty + hw * 0.3); ctx.bezierCurveTo(x + rt * a, ty + hw * 0.6, bx + rb * a * 0.5, by - hw * 0.2, bx + rb * a * 1.1, by); ctx.stroke(); }
  ctx.restore(); }
function _sjShadow(s) { const P = _sjSnap(s); if (!P) return; const u = _sjU(), wT = _sjT(SJ.WAIT_S), rT = _sjT(s.tam ? SJ.LD_RISE_S : SJ.RISE_S); if (s.ph === 'rut') { _sjRutVe(s, P); return; }
  const up = s.ph === 'wait' ? 0 : s.ph === 'rise' ? _sjEz(s.t / rT) : 1, al = s.ph === 'out' ? Math.min(1, Math.max(0, 1 - s.t / _sjT(0.4)) * 2.2) : 1, fy = s.y + P.body * 0.48;
  const pool = _sjLk(s) > 0.5 && s.ph !== 'wait' ? 0 : s.ph === 'wait' ? _sjEz(s.t / wT) : s.ph === 'rise' ? 1 : 0.55;
  ctx.save(); ctx.globalAlpha = al * 0.85; ctx.fillStyle = '#050508'; ctx.strokeStyle = 'rgba(190,205,235,0.55)'; ctx.lineWidth = 1.1 * u; ctx.beginPath(); ctx.ellipse(s.x, fy, P.body * 0.46 * pool, P.body * 0.13 * pool, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();   // vũng bóng dưới chân
  const lk = _sjLk(s), kd = P.body / SJ.BD, ch = lk > 0.5; if (up <= 0) return; if (lk > 0.02) { ctx.save(); ctx.globalAlpha = al; _sjGocBong(s, s.x, fy, kd, (P.sg === 1 ? 150 : 120) * kd * up, (P.sg === 1 ? 62 : 84) * kd, lk); ctx.restore(); }
  if (P.sg === 2 && P.cv0 == null) { P.cv0 = P.cv; const c = P.cvL = document.createElement('canvas'); c.width = P.cv.width; c.height = P.cv.height; c.getContext('2d').drawImage(P.cv, 0, 0); _sjTan(c, c.height - 60 - (c.height - 120) * 0.36, c.height - 60 - (c.height - 120) * 0.08, 0, c.width); } if (P.sg === 2) P.cv = ch ? P.cvL : P.cv0;
  if (P.sg === 1) { s._sjKn = _sjKh(s); const v = _sjBuocVe(s, P.body), I = _sjQuan()[s.q % _sjQuan().length]; P.cv = _sjRoi(s, I, s._sjKn, P.cv, v, ch); }
  const im = typeof VfxGL !== 'undefined' && VfxGL.shader && VfxGL.init() ? VfxGL.shader('sj_BONG', SJ_FS, P.cv.width, P.cv.height, { t: tick / 60, ta: s.ph === 'out' ? Math.min(1, s.t / _sjT(0.4)) : 0, sd: s.sd % 17, al: 1, sg: P.sg || 0, ar: P.sg === 1 ? P.cv.width / P.cv.height / 1.5 : 1, px: [2.4 / P.cv.width, 2.4 / P.cv.height] }, P.cv) : null;
  const lg = s.atk > 0 ? Math.sin(s.atk / 14 * Math.PI) : 0, c = s.fl ? -1 : 1, ex = s.e ? s.e.x - s.x : 0, ey = s.e ? s.e.y - s.y : 0, ed = Math.hypot(ex, ey) || 1;
  ctx.save(); ctx.globalAlpha = al * 0.95;
  if (up < 1) { ctx.beginPath(); ctx.rect(s.x - P.w, fy - P.h * 1.4, P.w * 2, P.h * 1.4); ctx.clip(); }   // trồi lên khỏi sàn: phần dưới mặt sàn chưa hiện
  ctx.translate(s.x + ex / ed * lg * 13 * u, s.y + ey / ed * lg * 13 * u + (1 - up) * P.body + (P.sg === 1 ? lk * 34 * kd : 0)); ctx.rotate((s.cg && s.e && (s.atk > 0 || _sjKh(s) === 1) ? Math.max(-0.4, Math.min(0.4, Math.atan2(ey, Math.abs(ex) + 1) * 0.6)) * c : 0) + lg * (P.sg === 1 ? 0.04 : 0.2) * c + (P.sg === 1 ? 0 : Math.sin((s.tam ? tick : s.wt || 0) * 0.07 + s.sd) * 0.03)); if (s.flash > 0 && !_lowTier(s)) ctx.filter = 'brightness(2.2)'; { const x = P.sg === 1 ? s._sjBv.fx : c; ctx.scale(Math.abs(x) < 0.18 ? (x < 0 ? -0.18 : 0.18) : x, 1); }
  const oy = P.oy || 0, vl = s.tam && s.ph === 'fight' ? Math.hypot(s.vx, s.vy) : 0; if (im && vl > 3 * u) for (const k of [2, 1]) { ctx.save(); ctx.globalAlpha = al * 0.2 / k; ctx.translate(-s.vx * c * k * 1.7, -s.vy * k * 1.7); ctx.drawImage(im, -P.w / 2, -P.h / 2 + oy, P.w, P.h); ctx.restore(); }   // vệt lao
  if (im) ctx.drawImage(im, -P.w / 2, -P.h / 2 + oy, P.w, P.h); else { ctx.filter = 'brightness(0.18)'; ctx.drawImage(P.cv, -P.w / 2, -P.h / 2 + oy, P.w, P.h); }
  if (P.sg === 1 && s.atk > 0 && !s.cg) _sjVet(P.body, (15 - s.atk) / 13, _sjQuan()[s.q % _sjQuan().length] === SJ_LINH[1] ? 'giao' : 'kiem', '214,226,255');
  ctx.restore();
  if (s.ph === 'fight' && !s.tam && s.hp > 0) { s.hpBarDy = P.body * 0.5 - s.size; _drawUnitHpBar(s); if (s.stun > 0 && debuffVfxImgs.stun) _drawDebuffFX(debuffVfxImgs.stun, s.x, s.y - P.body * 0.42, s.size * 1.7); } }
// 🌑 mảnh vỡ văng ra → hoá đen → hút về đúng ô của nó trên hình cái bóng, khép kín lại thì bóng hiện lên
function _sjMoDen(im) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c._noMask = true; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(8,8,15,0.86)'; g.fillRect(0, 0, c.width, c.height); return c; }
function _sjRutVe(s, P) { const N = _sjT(SJ.RUT_NO_S), T = _sjT(SJ.RUT_S), hien = Math.max(0, Math.min(1, (s.t / T - 0.72) / 0.28)), den = Math.max(0, Math.min(1, (s.t / N - 0.35) / 0.9));
  if (s.mv) for (const q of s.mv) { const d = q.d, a = s.t - q.t0, r = 9 * (1 - Math.exp(-a / 9)), h = Math.max(0, Math.min(1, (s.t - N - q.tre * N * 0.45) / (T * 0.88 - N * 1.45))), e = h * h * (3 - 2 * h) * h, im = d.img, K = im ? P.body / im.height : 1;
    const x0 = q.x + d.vx * r * 1.25, y0 = q.y + d.vy * r * 1.25, xt = s.x + (im ? (d.sx + d.sw / 2 - im.width / 2) * K : 0), yt = s.y + (im ? (d.sy + d.sh / 2 - im.height / 2) * K : 0), px = -(yt - y0) * 0.35 * Math.sin(e * Math.PI), py = (xt - x0) * 0.35 * Math.sin(e * Math.PI), z = (im ? 1 + (K - 1) * e : 1 - e) * (1 - 0.25 * Math.sin(h * Math.PI));
    ctx.save(); ctx.globalAlpha = 1 - hien; ctx.translate(x0 + (xt - x0) * e + px, y0 + (yt - y0) * e + py); ctx.rotate(d.rotSpeed * r * 1.6 * (1 - e)); ctx.scale(z, z);
    if (im) { const bk = s.den && s.den.g === im ? s.den : (s.den = { g: im, c: _sjMoDen(im) }); if (den < 1) ctx.drawImage(im, d.sx, d.sy, d.sw, d.sh, -d.sw / 2, -d.sh / 2, d.sw, d.sh); ctx.globalAlpha *= den; if (den > 0) ctx.drawImage(bk.c, d.sx, d.sy, d.sw, d.sh, -d.sw / 2, -d.sh / 2, d.sw, d.sh); }
    else { ctx.fillStyle = den > 0.5 ? '#0a0a12' : d.color; ctx.fillRect(-d.size / 2, -d.size / 2, d.size, d.size); } ctx.restore(); }
  const co = s.mv && s.mv.length ? hien : Math.max(0, Math.min(1, (s.t - N) / (T - N))); if (co <= 0) return;   // con nào không vỡ mảnh (bị chém đôi, tan tro…) thì bóng chỉ hiện dần
  const im = typeof VfxGL !== 'undefined' && VfxGL.shader && VfxGL.init() ? VfxGL.shader('sj_BONG', SJ_FS, P.cv.width, P.cv.height, { t: tick / 60, ta: 0, sd: s.sd % 17, al: 1, sg: P.sg || 0, ar: 1, px: [2.4 / P.cv.width, 2.4 / P.cv.height] }, P.cv) : null;
  ctx.save(); ctx.globalAlpha = co * 0.95; ctx.translate(s.x, s.y); { const z = 1 + 0.1 * (1 - co); ctx.scale(s.fl ? -z : z, z); }
  if (im) { ctx.drawImage(im, -P.w / 2, -P.h / 2, P.w, P.h); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 * Math.sin(co * Math.PI); ctx.drawImage(im, -P.w / 2, -P.h / 2, P.w, P.h); } else { ctx.filter = 'brightness(0.18)'; ctx.drawImage(P.cv, -P.w / 2, -P.h / 2, P.w, P.h); } ctx.restore(); }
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
// ⬛ LÃNH ĐỊA = BIỂN BÓNG (anh 30/12 "domain vẫn khó chịu, có cái nào wow mà hắc ám hơn", "lính mọc từ đây lên, nối thẳng với lãnh địa"): sàn thành mặt nước đen bóng như lụa, sóng chậm, gợn vòng quanh chân từng con; dưới đáy một cặp mắt khổng lồ mở ra nhìn lên.
//    Tâm khoá ở chỗ hắn mở (B.ldC). ⛔ Không vân tím chảy, không lửa tím quanh mép (anh chê 29/12): chỉ đen + ánh lạnh.
const SJ_LD_FS = `uniform sampler2D src; uniform vec4 nh; uniform vec2 c,g,e0,e1,e2,e3,e4,e5; uniform vec2 nd; uniform float asp,rad,t,k,bt,mo; float hh(float n){ return fract(sin(n*12.9898)*43758.5453); }
  float hi(vec2 i){ return fract(sin(mod(i.x*127.+i.y*311.,1021.))*43758.5453); }   // băm trên SỐ NGUYÊN: fbm chung bị card đồ hoạ Mac làm tròn lệch giữa 2 ô → viền gãy vuông
  float vi(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(hi(i),hi(i+vec2(1.,0.)),f.x),mix(hi(i+vec2(0.,1.)),hi(i+vec2(1.,1.)),f.x),f.y); }
  float bfm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*vi(p); p=p*2.03+vec2(17.1,9.2); a*=.5; } return s; }
  float b2(vec2 p){ return .62*vi(p)+.28*vi(p*2.1+vec2(7.3,3.1))+.10*vi(p*4.3+vec2(1.7,8.2)); }
  float gon(vec2 q,vec2 e){ vec2 d=(q-vec2(e.x,e.y*asp))*vec2(1.,2.1); float r=length(d); return sin(r*95.-t*9.)*exp(-r*11.)*smoothstep(.015,.07,r)*step(-1.,e.x); }
  float cao(vec2 q){ vec2 w=vec2(b2(q*1.7+vec2(t*.10,2.)),b2(q*1.7+vec2(5.2,-t*.08))); return b2(q*2.3+w*2.1+vec2(0.,t*.09))*.20+(gon(q,e0)+gon(q,e1)+gon(q,e2)+gon(q,e3)+gon(q,e4)+gon(q,e5))*.0060; }
  float sang(vec2 q,vec2 e){ vec2 d=(q-vec2(e.x,e.y*asp))*vec2(1.,1.5); return exp(-dot(d,d)*46.)*step(-1.,e.x); }
  vec3 mat(vec2 v,float sd,vec2 E){ vec2 w=vec2(v.x*sd,v.y); w=vec2(.956*w.x+.292*w.y,-.292*w.x+.956*w.y); float l=min(abs(w.x)/.145,1.), mi=.043*max(mo,.02), y=w.y/mi, d=(1.-l*l)*(1.-.45*step(y,0.))-abs(y), I=smoothstep(0.,.10,d);   // khoé trong thấp hơn khoé ngoài: mắt dữ
    vec2 n=(nd-E)*vec2(.055,.012); vec2 o=v-n; float tr=length(o/vec2(.034,.034)), khe=smoothstep(1.,.55,length(o/vec2(.0085,.040)));   // tròng + khe đồng tử liếc theo địch
    vec3 c=mix(vec3(.20,.14,.52),vec3(.62,.66,1.),smoothstep(.05,.75,d)); c=mix(c,vec3(.95,.97,1.),smoothstep(1.25,.35,tr)*.9); c*=1.-.97*khe; return c*I*(.85+.25*bt)+vec3(.34,.26,.95)*exp(-max(-d,0.)*2.6)*(1.-I)*.36*smoothstep(1.,.6,abs(w.x)/.19); }
void main(){ vec2 p=vec2(uv.x,1.-uv.y), q=vec2(p.x,p.y*asp), d=(p-c)*vec2(1.,asp); float r=length(d);
  float n=bfm(p*vec2(5.,5.*asp)+vec2(0.,t*.10)), z=bfm(q*11.+vec2(4.,t*.22)), fr=rad+(n-.5)*.24+(z-.5)*.10, m=smoothstep(fr,fr-.015,r);
  vec2 dg=(p-g)*vec2(1.,asp); float rg=length(dg)+1e-4, go=exp(-pow((rg-.06-(1.-bt)*.5)/.05,2.))*bt;   // cú bass: 1 gợn sóng lớn chạy từ chân hắn ra
  float E=.006, h0=cao(q), hx=cao(q+vec2(E,0.))-h0, hy=cao(q+vec2(0.,E))-h0; vec3 N=normalize(vec3(-hx/E-dg.x/rg*go*.9,-hy/E-dg.y/rg*go*.9,.62));
  float sp=pow(max(dot(N,normalize(vec3(-.42,-.62,.72))),0.),22.), sq=pow(max(dot(N,normalize(vec3(.55,.35,.80))),0.),30.), fz=1.-N.z;
  float gi=smoothstep(.62,.10,length((q-vec2(.5,asp*.5))*vec2(1.,.95))), mu=b2(q*1.3+vec2(t*.05,9.)+N.xy*.25);
  vec3 col=mix(vec3(.020,.018,.034),vec3(.108,.102,.196),gi*(.36+.95*smoothstep(.25,.75,mu)));   // đáy biển hắt ánh chàm lạnh ở giữa, càng ra mép càng tối → bóng đen nổi lên trên
  float muc=bfm(q*2.6+N.xy*.5+vec2(-t*.06,t*.04)); col*=mix(.22,1.12,smoothstep(.36,.60,muc)); col+=vec3(.60,.66,.86)*pow(sp,2.4)*.55*smoothstep(.40,.62,muc)+vec3(.26,.22,.50)*sq*.12;   // từng mảng mực đen trôi, chỗ hở mới bắt ánh lạnh
  col+=vec3(.105,.098,.200)*min(1.2,sang(q,e0)+sang(q,e1)+sang(q,e2)+sang(q,e3)+sang(q,e4)+sang(q,e5));   // nước quanh chân từng con hắt sáng lên → bóng đen của lính nổi rõ
  vec2 qe=q+N.xy*.016, M=vec2(.5,asp*.46); vec2 A=M-vec2(.205,0.), Z=M+vec2(.205,0.); vec3 ma=mat(qe-A,1.,A)+mat(qe-Z,-1.,Z); float al=min(1.,max(ma.r,max(ma.g,ma.b))*1.1);   // cặp mắt dưới đáy, khúc xạ theo sóng
  col=col*(1.-al*mo*.6)+ma*mo*.80;
  float e=min(min(p.x,1.-p.x),min(q.y,asp-q.y)), H=.020+.085*smoothstep(.34,.74,bfm(q*5.+vec2(7.,t*.28)))*(.55+.45*z), b=smoothstep(H+.03,H-.01,e); col*=1.-.60*smoothstep(.20,0.,e); col=mix(col,vec3(.006,.005,.011),b);
  for(int i=0;i<16;i++){ float f=float(i), a=hh(f+1.), w=mod(f,4.), o=.024+.016*hh(f+9.), u1=(floor(f/4.)+.2+.6*a)/4.; vec2 V=w<1.?vec2(u1,o):w<2.?vec2(1.-o-.012,u1*asp):w<3.?vec2(u1,asp-o):vec2(o+.012,u1*asp);
    float bl=smoothstep(0.,.06,abs(fract(t*.13+hh(f+20.))-.5)-.03)*smoothstep(.0,.35,rad-1.-.3*a); vec2 v=q-V; v.x=abs(v.x)-.0125; v.y+=v.x*.38; float y=length(v/vec2(.0105,.0042*max(bl,.05))); col+=vec3(.82,.90,1.)*bl*(smoothstep(1.,.55,y)+.16*exp(-y*.55)); }   // mắt đạo quân bóng, chớp chậm lệch nhau
  float l=(1.-smoothstep(0.,.045,fr-r))*step(r,fr)*(1.-smoothstep(1.2,1.5,rad)); col=mix(col,vec3(.86,.84,1.),l*.85);
  gl_FragColor=vec4(min(col,vec3(1.)),1.)*m*k; }`;
let SJ_LV = null; const _sjLdC0 = f => [f.x / W, (f.y + f.size * 0.95) / H], _sjLdC = f => (f._sj && f._sj.ldC) || _sjLdC0(f), _sjLdR = B => 1.7 * _sjEz((B.ldO || 0) / _sjT(SJ.LD_MO_S));
function _sjLdAnh(c, rad, k, bt, g) { if (typeof VfxGL === 'undefined' || !VfxGL.shader) return null;
  const cv = ctx.canvas, T = ctx.getTransform(), a = T.transformPoint(new DOMPoint(0, 0)), b = T.transformPoint(new DOMPoint(W, H)), w = Math.round(b.x - a.x), h = Math.round(b.y - a.y); if (w < 8 || h < 8) return null;
  const q = SJ_LV || (SJ_LV = document.createElement('canvas')), sw = Math.min(900, w), sh = Math.round(sw * h / w); q.width = sw; q.height = sh; q.getContext('2d').drawImage(cv, a.x, a.y, w, h, 0, 0, sw, sh);
  return VfxGL.shader('sj_LANHDIA', SJ_LD_FS, sw, sh, { c, nh: _sjNhin(a, w, h, cv), g: g || c, asp: h / w, rad, t: tick / 60, k, bt: g ? bt : 0, mo: Math.max(0, Math.min(1, (rad - 0.9) / 0.75)), nd: _sjNhinDich(h / w), ..._sjGon() }, q); }
function _sjBien() { let k = 0; for (const f of fighters) if (f.type === 'sungjinchad' && !f.dead && f._sj) k = Math.max(k, f._sj.ld || 0); return Math.min(1, k * 1.4); }   // biển bóng dâng tới đâu thì vết nứt sàn chìm tới đó (_fdDraw)
function _sjNhinDich(asp) { const J = fighters.find(o => o.type === 'sungjinchad' && !o.dead), e = J && _sjMain(J); return e ? [e.x / W, e.y / H * asp] : [0.5, asp]; }
function _sjGon() { const A = [...fighters.filter(o => !o.dead).slice(0, 3).map(o => [o.x / W, (typeof _footY2 === 'function' ? _footY2(o) - o.size * 0.25 : o.y + o.size) / H]), ...sjSh.filter(s => s.ph === 'fight').slice(0, 3).map(s => [s.x / W, (s.y + s.size * 1.2) / H])], U = {}; for (let i = 0; i < 6; i++) U['e' + i] = A[i] || [-9, -9]; return U; }   // chỗ nào có con đứng thì mặt nước gợn vòng
function _sjLanhDia(f) { const B = f._sj, k = B ? B.ld || 0 : 0; if (k <= 0.02 || f.dead) return false;
  const im = _sjLdAnh(_sjLdC(f), _sjLdR(B), Math.min(1, k * 1.4), _sjBeat(B) / 1.8, _sjLdC0(f)); if (!im) return false;
  ctx.save(); ctx.beginPath(); if (_s3On()) { const K = _s3Khung(0.4); ctx.rect(K[0], K[1], K[2] - K[0], K[3] - K[1]); } else ctx.rect(0, 0, W, H); ctx.clip(); ctx.drawImage(im, 0, 0, W, H); ctx.restore(); return true; }   // 📦 sân hộp: biển bóng đựng trong lòng chảo, tường vẫn thấy
// 💥 ĐỦ 1000 AURA = DROP (anh 30/12 "cần có cái gì đó effect bùng nổ cùng vs pha drop thay vì nhạt nhoà"): HÚT VÀO (2 phách) → NỔ (bóng phủ kín sân 0.24s, mặt sóng bẻ méo sàn + viền + địch, cột aura phụt lên) → sau đó chỉ đập đúng cú bass.
//    CHỈ LÀ HÌNH, không khựng trận nên nhạc không lệch. Lần sau (mất aura rồi đủ lại) nổ nhỏ hơn: B.noTo = false.
const SJ_HUT_FS = `uniform sampler2D src; uniform vec4 nh; uniform vec2 c; uniform float asp,t,k; void main(){ vec2 p=vec2(uv.x,1.-uv.y), d=(p-c)*vec2(1.,asp); float r=length(d)+1e-4; vec2 n=d/r, e=d*vec2(1.,2.2);
  vec2 q=p+n/vec2(1.,asp)*k*k*.055*smoothstep(0.,.18,r)*smoothstep(0.,.16,min(min(p.x,1.-p.x),min(p.y,1.-p.y))); q=clamp(q,nh.xy,nh.zw); vec3 s=texture2D(src,vec2(q.x,1.-q.y)).rgb; s*=1.-.50*k*smoothstep(.05,.75,r);
  float v=fbm(n*7.+vec2(r*1.6+t*3.2,t*.7)), w=fbm(n*15.+vec2(t*.5,r*2.4+t*4.6)), soi=smoothstep(.50,.66,v*.62+w*.38)*smoothstep(.02,.14,r)*smoothstep(1.15,.25,r);   // sợi bóng chạy dọc sàn về chân hắn
  s=mix(s,vec3(.012,.010,.022),soi*k*.85); float vung=length(e), H=.05+.12*k+.03*(v-.5); s=mix(s,vec3(.010,.008,.018),smoothstep(H,H-.03,vung)*k); s+=vec3(.55,.36,1.)*exp(-pow((vung-H)/.010,2.))*k*.7;
  gl_FragColor=vec4(s,1.)*smoothstep(0.,.15,k); }`;
const SJ_NO_FS = `uniform sampler2D src; uniform vec4 nh; uniform vec2 c; uniform float asp,s,m; uniform vec4 b0,b1; float hop(vec2 p,vec4 b){ vec2 d=abs(p-b.xy)-b.zw; return smoothstep(0.,.025,length(max(d,0.))+min(max(d.x,d.y),0.)); }
void main(){ vec2 p=vec2(uv.x,1.-uv.y), d=(p-c)*vec2(1.,asp); float r=length(d)+1e-4; vec2 n=d/r; float gi=hop(p,b0)*hop(p,b1), env=1.-smoothstep(.16,.62,s), F=1.75*(1.-exp(-s*7.5));
  float g=fbm(n*2.6+vec2(3.,s*2.)), h=fbm(n*8.+vec2(s*3.,7.)), fr=F*(.80+.34*g+.16*h), x=r-fr;   // mặt sóng lởm chởm theo hướng, không phải vòng tròn
  float mep=exp(-pow(x/.10,2.))*env*gi*m; vec2 o=n/vec2(1.,asp)*mep*.085; vec2 ch=n*mep*.010; vec2 a=clamp(p-o,nh.xy+vec2(abs(ch.x),0.),nh.zw-vec2(abs(ch.x),0.)); vec3 col=vec3(texture2D(src,vec2(a.x+ch.x,1.-a.y)).r,texture2D(src,vec2(a.x,1.-a.y)).g,texture2D(src,vec2(a.x-ch.x,1.-a.y)).b);
  float soi=fbm(n*11.+vec2(r*2.-s*9.,s*2.)), day=.16+.30*soi, tuong=smoothstep(.004,-.03,x)*smoothstep(-day*1.5,-day*.35,x)*(.55+.75*soi)*env*gi; col=mix(col,vec3(.012,.010,.024),clamp(tuong*1.15,0.,.96)*m);   // tường bóng đặc chạy ngay sau mặt sóng
  col+=vec3(.66,.42,1.)*exp(-pow(x/.016,2.))*env*gi*m*1.15; col+=vec3(.40,.20,.95)*exp(-pow((x+.03)/.055,2.))*env*gi*m*.45;
  float loe=exp(-s*15.)*m; col*=1.-.55*loe*smoothstep(.05,.5,r)*gi; col+=vec3(.86,.72,1.)*exp(-r*r/(.012+s*.35))*loe*1.25*gi; gl_FragColor=vec4(min(col,vec3(1.)),1.); }`;
const SJ_COT_FS = `uniform float s,t,m,tren; void main(){ float x=(uv.x-.5)*2., y=uv.y, H=1.35*(1.-exp(-s*13.)), con=1.-smoothstep(.28,.85,s), n=fbm(vec2(x*2.6,y*3.2-t*5.5)), z=fbm(vec2(x*7.+4.,y*6.-t*9.));
  float w=(.20+.42*exp(-s*7.))*(1.-.30*y)*m+(n-.5)*.30+(z-.5)*.12, a=smoothstep(w,w-.13,abs(x))*smoothstep(H,H-.30,y+(n-.5)*.35)*con*smoothstep(1.,1.-tren,y); float loi=smoothstep(w*.62,0.,abs(x))*(.55+.45*z);
  vec3 col=mix(vec3(.30,.08,.86),vec3(.62,.34,1.),smoothstep(0.,.5,loi)); col=mix(col,vec3(.97,.92,1.),smoothstep(.45,.95,loi)*(1.-smoothstep(.05,.5,s))); float A=a*(.62+.36*loi); gl_FragColor=vec4(col*A,A); }`;
function _sjHut(f) { const B = f._sj, k = B ? B.hut || 0 : 0; if (k <= 0.02 || f.dead) return; const im = _sjChup('sj_HUT', SJ_HUT_FS, 0, { c: _sjLdC0(f), t: tick / 60, k }); if (!im) return; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.drawImage(im, 0, 0, W, H); ctx.restore(); }
function _sjCot(f) { const B = f._sj; if (!B || B.noT == null || f.dead || typeof VfxGL === 'undefined' || !VfxGL.shader) return; const u = _sjU(), fy = f.y + f.size * 1.05, h = Math.min(fy, 300 * u), w = f.size * 4.2, sc = Math.hypot(ctx.getTransform().a, ctx.getTransform().b) || 1, n = Math.max(64, Math.min(420, Math.round(w * sc)));
  const im = VfxGL.shader('sj_COT', SJ_COT_FS, n, Math.max(32, Math.min(900, Math.round(n * h / w))), { s: B.noT / _egTps(), t: tick / 60, m: B.noTo ? 1 : 0.6, tren: 0.18 }); if (!im) return; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.drawImage(im, f.x - w / 2, fy - h, w, h); ctx.restore(); }
function _sjNoVe(f) { const B = f._sj; if (!B || B.noT == null || f.dead) return; const u = _sjU(), m = 11 * u, s = B.noT / _egTps(); if (s > 0.64) return; const Y = W + 2 * m, Z = H + 2 * m, xa = [-9, -9, 0.01, 0.01];
  const hop = fighters.filter(o => !o.dead && o._hpTopY != null).slice(0, 2).map(o => [(o.x + m) / Y, (o._hpTopY + 13 * u + m) / Z, 27 * u / Y, 13 * u / Z]);   // thanh máu luôn đọc được
  const im = _sjChup('sj_NO', SJ_NO_FS, m, { c: [(B.noC[0] * W + m) / Y, (B.noC[1] * H + m) / Z], s, m: B.noTo ? 1 : 0.6, b0: hop[0] || xa, b1: hop[1] || xa }); if (im) ctx.drawImage(im, -m, -m, Y, Z); }
// chụp khung sân (nới mép m) → chạy shader
function _sjChup(ten, fs, m, U) { if (typeof VfxGL === 'undefined' || !VfxGL.shader) return null; const cv = ctx.canvas, T = ctx.getTransform(), a = T.transformPoint(new DOMPoint(-m, -m)), b = T.transformPoint(new DOMPoint(W + m, H + m)), w = Math.round(b.x - a.x), h = Math.round(b.y - a.y); if (w < 8 || h < 8) return null;
  const q = SJ_LV || (SJ_LV = document.createElement('canvas')), sw = Math.min(m ? 1400 : 900, w), sh = Math.round(sw * h / w); q.width = sw; q.height = sh; q.getContext('2d').drawImage(cv, a.x, a.y, w, h, 0, 0, sw, sh); return VfxGL.shader(ten, fs, sw, sh, Object.assign({ asp: h / w, nh: _sjNhin(a, w, h, cv) }, U), q); }
const _sjNhin = (a, w, h, cv) => [Math.max(0, -a.x / w) + 0.004, Math.max(0, -a.y / h) + 0.004, Math.min(1, (cv.width - a.x) / w) - 0.004, Math.min(1, (cv.height - a.y) / h) - 0.004];   // phần sân nằm trong khung hình (máy trượt làm sân thò ra ngoài): méo hình không được lấy điểm ảnh ngoài đó, kẻo ra dải đen
// 💥 LÃNH ĐỊA VỠ (anh 29/12 "lúc domain bị phá, transition cho đẹp"): khung aura cuối đông lại như mặt kính → vết nứt sáng chạy từ chân hắn ra → từng mảnh lật, rơi, tan, lộ dần sàn thật bên dưới
const SJ_VO = { NUT: 0.16, LAN: 0.34, ROI: 0.62 };   // giây: nứt chạy hết sân · mảnh trong tới mảnh ngoài bong lệch nhau · 1 mảnh rơi
function _sjVoMo(f, B) { const c = _sjLdC(f), x = c[0] * W, y = c[1] * H, sd = ++sjSeq, R = Math.max(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y)) * 1.12;
  const v = { c, x, y, R, rad: _sjLdR(B), im: null, t: 0, T: _sjT(SJ_VO.NUT + SJ_VO.LAN + SJ_VO.ROI + 0.08), m: [] }; B.ld = 0; B.ldO = 0;
  const N = 11, V = [0, 0.09, 0.2, 0.35, 0.55, 0.78, 1], h = i => _sjH(sd * 13.7 + i * 1.37), P = V.map((r, i) => Array.from({ length: N }, (_, j) => { const a = (j + (i % 2) * 0.5 + (h(i * 31 + j) - 0.5) * 0.62) / N * Math.PI * 2, q = R * (r + (i && i < 6 ? (h(i * 57 + j + 9) - 0.5) * 0.10 : 0)); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }));
  const nut = p => { const o = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], X = a[0] + b[0], Y = a[1] + b[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = a[0] + a[1] * 1.7 > b[0] + b[1] * 1.7 ? 1 : -1, k = (_sjH(X * 0.013 + Y * 0.029) - 0.5) * 0.17 * s, z = 0.5 + (_sjH(X * 0.031 + Y * 0.017) - 0.5) * 0.4 * s; o.push(a); if (l > W * 0.06) o.push([a[0] + (b[0] - a[0]) * z - (b[1] - a[1]) * k, a[1] + (b[1] - a[1]) * z + (b[0] - a[0]) * k]); }); return o; };   // cạnh gãy khúc, 2 mảnh kề nhau chung đúng 1 đường gãy
  const add = p => { if (p.every(q => q[0] < 0) || p.every(q => q[0] > W) || p.every(q => q[1] < 0) || p.every(q => q[1] > H)) return; const n = v.m.length, mx = p.reduce((s, q) => s + q[0], 0) / p.length, my = p.reduce((s, q) => s + q[1], 0) / p.length, r = Math.hypot(mx - x, my - y);
    v.m.push({ p, g: nut(p), x: mx, y: my, r: r / R, d: _sjT(SJ_VO.NUT * 0.75 + SJ_VO.LAN * (0.8 * r / R + 0.2 * h(n + 300))), a: Math.atan2(my - y, mx - x), h1: h(n + 500), h2: h(n + 700) }); };
  for (let i = 0; i < 6; i++) for (let j = 0; j < N; j++) { const k = (j + 1) % N, a = P[i][j], b = P[i][k], A = P[i + 1][j], C = P[i + 1][k]; if (!i) add([[x, y], A, C]); else if (i % 2) { add([a, P[i + 1][k], A]); add([a, b, P[i + 1][k]]); } else { add([a, b, A]); add([b, C, A]); } }
  sjVo.push(v); playSample('se_glass', 0.6, 0.95); addShake(7, 12); }
function _sjVoVe() { for (const v of sjVo) { const u = _sjU(), t = v.t, tn = _sjT(SJ_VO.NUT), tr = _sjT(SJ_VO.ROI);
    if (!v.im) { const im = _sjLdAnh(v.c, v.rad, 1, 1); if (!im) continue; const q = v.im = document.createElement('canvas'); q.width = im.width; q.height = im.height; q.getContext('2d').drawImage(im, 0, 0); }
    const kx = v.im.width / W, ky = v.im.height / H, fr = v.R * 1.1 * _sjEz(Math.min(1, t / tn));
    const duong = (g, p) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); };
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.lineJoin = 'round';
    ctx.save(); ctx.beginPath(); for (const m of v.m) if (t < m.d) { m.g.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); } ctx.clip(); ctx.drawImage(v.im, 0, 0, W, H); ctx.fillStyle = `rgba(8,2,22,${0.32 * Math.min(1, t / tn)})`; ctx.fillRect(0, 0, W, H); ctx.restore();   // mảnh còn dính
    ctx.save(); ctx.beginPath(); ctx.arc(v.x, v.y, Math.max(1, fr), 0, Math.PI * 2); ctx.clip();
    for (const L of [['rgba(140,70,255,0.42)', 4.2], ['#f3e6ff', 1]]) { ctx.strokeStyle = L[0]; for (const m of v.m) { if (t >= m.d) continue; const g = (0.35 + 1.5 * m.h1 * m.h1 + 2.2 * Math.max(0, 1 - m.r * 2.6)) * u; ctx.lineWidth = g * L[1]; duong(ctx, m.g); ctx.stroke(); } } ctx.restore();   // vết nứt
    for (const m of v.m) { if (t < m.d) continue; const q = Math.min(1, (t - m.d) / tr); if (q >= 1) continue; const e = _sjEz(q), go = (26 + 60 * m.h1) * u * e, dx = Math.cos(m.a) * go, dy = Math.sin(m.a) * go * 0.8 + 90 * u * q * q - 16 * u * Math.sin(Math.min(1, q * 2) * Math.PI), S = 1 + 0.10 * Math.sin(Math.min(1, q * 3) * Math.PI) - 0.55 * q * q, fl = Math.cos(q * (2 + 3.2 * m.h2)), al = q < 0.45 ? 1 : 1 - (q - 0.45) / 0.55;
      ctx.save(); ctx.globalAlpha = al; ctx.translate(m.x + dx, m.y + dy); ctx.rotate((m.h1 - 0.5) * 2.2 * q); ctx.scale(S, S * (Math.abs(fl) < 0.12 ? 0.12 : fl)); ctx.translate(-m.x, -m.y); duong(ctx, m.g); ctx.save(); ctx.clip();
      const X = m.g.map(z => z[0]), Y = m.g.map(z => z[1]), x0 = Math.max(0, Math.min(...X)), y0 = Math.max(0, Math.min(...Y)), w = Math.min(W, Math.max(...X)) - x0, h = Math.min(H, Math.max(...Y)) - y0; if (w > 0 && h > 0) ctx.drawImage(v.im, x0 * kx, y0 * ky, w * kx, h * ky, x0, y0, w, h);
      const sg = Math.max(0, 1 - Math.abs(q * 5 - 0.5 - m.h2 * 1.5)); if (sg > 0) { const G = ctx.createLinearGradient(x0, y0, x0 + w, y0 + h); G.addColorStop(0.15, 'rgba(226,200,255,0)'); G.addColorStop(0.5, 'rgba(240,226,255,0.7)'); G.addColorStop(0.85, 'rgba(226,200,255,0)'); ctx.globalAlpha = al * sg; ctx.fillStyle = G; ctx.fillRect(x0, y0, w, h); }   // lật ngang ánh sáng thì loé 1 cái
      ctx.restore(); ctx.strokeStyle = '#c79bff'; ctx.lineWidth = 1.8 * u; ctx.stroke(); ctx.restore(); }
    ctx.restore(); } }
// mặt nạ dáng (đỏ = nhoè hẹp, lục = nhoè rộng), dựng 1 lần / ảnh
function _sjMask(img, dw, dh) { if (img._sjMk) return img._sjMk; const A = SJ_AU, w = A.px, k = w / (1 + 2 * A.l), h = Math.round(k * dh / dw * (1 + A.t + A.b)), ih = k * dh / dw, cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = w; cv.height = h; g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  for (const [col, bl] of [['#f00', 0.035], ['#0f0', 0.10]]) { const t = document.createElement('canvas'), q = t.getContext('2d'); t.width = w; t.height = h; q.drawImage(img, k * A.l, ih * A.t, k, ih); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; g.filter = `blur(${(k * bl).toFixed(1)}px)`; g.drawImage(t, 0, 0); g.filter = 'none'; }
  return (img._sjMk = cv); }
// nhịp đập của lửa + sàn: trước drop đập nhẹ mọi phách; SAU DROP chỉ đập đúng cú giật (= cú bass) và đập mạnh, 2 phách đi thì lặng (anh 30/12 "nó cứ bụi đều đều")
const _sjBeat = B => B.mus0 == null ? 0 : B.drop ? (B.gi ? 1.8 * Math.exp(-(B.poseT || 0) / 8) : 0) : 0.6 * Math.exp(-((tick - B.mus0) % (3600 / SJ.BPM)) / 8);
// độ lớn lửa (mỗi bước): theo aura; gọi bóng thì bùng rồi xẹp; quê = tắt ngay, khói 1 giây
function _sjAuTick(f, B) { if (B.noT != null && ++B.noT > _sjT(SJ.NO_S)) B.noT = null;
  // 🌀 lấy đà: 2 phách đi ngay trước cú giật làm đủ 1000 → bóng + lửa bị hút ngược về chân (0 → 1)
  { const cho = B.aura < SJ.RANK[5] && B.aura >= SJ.RANK[5] - SJ.GAIN && !B.gi && _sjGiat(f) ? 1 - (SJ.O - (B.di4 || 0) % SJ.O) / SJ.HUT_P : 0; B.hut = cho > 0 ? Math.min(1, cho) : Math.max(0, (B.hut || 0) - 0.12); }
  if (B.sm > 0) B.sm = Math.max(0, B.sm - 1 / _sjT(1)); if (B.up > 0) B.up--;
  if (B.emb > 0) { if (B.ak > 0.05 && !B.sm) B.sm = 1; B.ak = 0; return; }
  const z = B.noT != null && B.noT < _sjT(0.4) ? (B.noTo ? 2.1 : 1.6) : B.hut > 0 ? 0.95 - 0.8 * B.hut : B.up > 0 ? 1.3 : 0.2 + 0.8 * Math.min(1, B.aura / SJ.RANK[5]), a = B.ak || 0; B.ak = a + (z - a) * (B.noT != null && z > a ? 0.5 : z > a || B.hut > 0 ? 0.14 : 0.07); }
// 🔵🔴 bóng màu tách đôi (xanh / hồng) lệch theo hướng bước ở đầu mỗi phách, tan trong ~0.15s
function _sjTint(img, col) { const k = '_sj' + col; if (img[k]) return img[k]; const w = 480, h = Math.round(w * img.naturalHeight / img.naturalWidth), cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = w; cv.height = h; g.drawImage(img, 0, 0, w, h); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.8; g.fillStyle = col; g.fillRect(0, 0, w, h); return (img[k] = cv); }
function _sjTach(f, img, dw, dh) { const B = f._sj; if (!B || !_sjGiat(f)) return; const k = Math.max(0, 1 - B.poseT / 9); if (k <= 0.02) return;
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
function _sjDrawUnder() { for (const f of fighters) if (f.type === 'sungjinchad' && !_sjLanhDia(f)) { _sjSan(f); _sjHut(f); }
  if (sjVo.length) _sjVoVe();
  for (const f of fighters) if (f.type === 'sungjinchad') _sjCot(f);
  for (const s of sjSh) if (s.ph !== 'rut' && (!s.e || s.y <= s.e.y)) _sjShadow(s);
  for (const f of fighters) if (_sjTgSau(f)) _sjTuongVe(f); }
const _sjTgSau = f => { const g = f.type === 'sungjinchad' && f._sj && f._sj.tg, e = g && _sjMain(f); return !!g && (!e || g.y <= e.y); };   // tướng đứng sau địch (vẽ trước) hay đứng trước
function _sjOutline(txt, x, y, fs, col) { ctx.font = PXF(fs); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#12061f'; ctx.lineWidth = fs * 0.26; ctx.strokeText(txt, x, y); ctx.fillStyle = col; ctx.fillText(txt, x, y); }
function _sjDrawOver() { const J = fighters.filter(f => f.type === 'sungjinchad'); if (!J.length && !sjSh.length && !sjFx.length) return; const u = _sjU();
  for (const s of sjSh) if (s.ph !== 'rut' && s.e && s.y > s.e.y) _sjShadow(s);
  for (const f of J) if (f._sj && f._sj.tg && !_sjTgSau(f)) _sjTuongVe(f);
  for (const f of J) { if (f.dead || !f._sj) continue; const B = f._sj; const y = (typeof _footY2 === 'function' ? _footY2(f) : f.y + f.size * 1.3) + 8 * u, w = f.size * 1.5, h = 4.2 * u, r = B.rk, k = r >= 5 ? 1 : (B.aura - SJ.RANK[r]) / (SJ.RANK[r + 1] - SJ.RANK[r]), RC = ['#b9a8d6', '#a87bff', '#8f5bff', '#c24bff', '#ff5bd0', '#ffd86b'][r];
    ctx.save(); ctx.fillStyle = '#12061f'; ctx.fillRect(f.x - w / 2 - u, y - h / 2 - u, w + 2 * u, h + 2 * u); ctx.fillStyle = RC; ctx.fillRect(f.x - w / 2, y - h / 2, w * k, h);
    _sjOutline(`AURA ${Math.round(B.aura)}`, f.x, y + 10 * u, 9.5 * u, '#e9dcff'); _sjOutline(SJ_RK[r], f.x - w / 2 - 9 * u, y + 2 * u, (17 + (B.up > 0 ? 9 * B.up / _sjT(0.5) : 0)) * u, RC); ctx.restore(); }
  for (const f of J) _sjNoVe(f);
  _sjTenVe();
  for (const s of sjSh) if (s.ph === 'rut') _sjShadow(s);   // bóng đang bị rút: luôn nằm trên cùng
  for (const q of sjFx) { const k = q.t / q.T, o = q.o; ctx.save();
    if (q.k === 'gain') { if (!o.dead) { ctx.globalAlpha = 1 - k * k; const sd = q.sd % 2 ? 1 : 1.35; _sjOutline((q.n > 0 ? '+' : '') + q.n, o.x + sd * o.size * 0.95, (typeof _footY2 === 'function' ? _footY2(o) : o.y + o.size * 1.3) + (10 - 16 * _sjEz(k)) * u, (q.n > SJ.GAIN ? 15 : 10.5) * u, q.n < 0 ? '#ff6b6b' : '#c9a4ff'); } }
    else if (q.k === 'txt') { const pop = q.t < 5 ? 0.6 + 0.6 * q.t / 5 : 1.2 - 0.2 * Math.min(1, (q.t - 5) / 5), sz = o.size || 40, side = q.side && o.x + q.side * sz * 3.2 > 0 && o.x + q.side * sz * 3.2 < W ? q.side : (o.x > W / 2 ? -1 : 1); ctx.globalAlpha = k < 0.7 ? 1 : (1 - k) / 0.3;
      const fs = (q.big ? 19 : 13) * u * pop; ctx.font = PXF(fs); const hw = ctx.measureText(q.txt).width / 2 + 6 * u, x = Math.max(hw, Math.min(W - hw, o.x + side * (sz * 0.95 + hw * 0.7)));   // cạnh thân, không đè thanh máu
      _sjOutline(q.txt, x, o.y - sz * 0.1 - 10 * u * _sjEz(k), fs, q.col); }
    ctx.restore(); } }
