// 🥊🔴 BOXING CAT — MIỄN KHỐNG CHẾ (anh 27/12: "sau cú đấm 500st, boxing cat từ đó sẽ miễn nhiễm mọi loại hiệu ứng cc, kể cả đóng băng time, và khi dính cc lúc đó thì mắt nó sẽ đỏ lên") — khối BM* / _bm*
//   • Tung trúng 1 cú ≥500 dame (_bxPunch → _bmBat) → f._bxImm = true tới hết trận.
//   • Chặn NGAY LÚC GẮN: mọi trường khống chế trên người Boxing được thay bằng cửa chặn (setter) → chiêu nào ghi choáng / đóng băng / tóm / chậm vào cũng không dính, và mắt đỏ lên.
//     Khống chế MỚI thêm sau này: thêm tên trường vào BM_SO (số) hoặc BM_VAT (đang bị ai giữ); chiêu tự kéo vị trí địch (không nhìn trường) → hỏi _bmChan(e) lúc bắt đầu tóm.
//   • Chiêu tóm: không giữ được nhưng VẪN ăn dame. Đẩy lùi do trúng đòn vẫn có (không phải khống chế).
//   • The World của Jotaro: Boxing vẫn đi, vẫn tích, vẫn né; đấm trúng Jotaro lúc thời gian dừng → thời gian chạy lại rồi mới ăn đòn. Kèo ĐỌ TAY (js/boxing-jotaro.js) giữ nguyên: lúc đó cửa chặn mở.
//   • KHÔNG chặn: chiêu XOÁ SỔ (Evil Larry hiến tế, Chibaku…) và cảnh phủ kín màn — đó là đòn chết, không phải khống chế.
const BM = { DMG: 500, GIU: 48, TAT: 20, NGHI: 70 };   // mắt đỏ giữ 0.8s sau lần dính cuối, tắt dần 0.33s · cách ≥ NGHI mới loé + kêu lại
const BM_SO = ['stun', '_wdSo', '_jtStopT', '_nlPauseT', '_nlMuteT', '_nlRewT', '_mlemFreezeT', '_mwlTrance', '_tfSpitT', '_flatT', '_fkCough', '_cnCookT', '_confuseTimer', '_rrDanceT', '_slipTimer', '_arStoneT', '_arChickT',
  '_slowTimer', '_iceSlowTimer', '_maxwellSlowTimer', '_droolSlowTimer', '_cvSlowTimer', '_ldSawSlowT', '_pakistanSlowTimer', '_sgSlowTimer', '_depressDebuffTimer', '_soulSlow'];
const BM_VAT = ['_xcPin', '_tgHeld', '_gkHeld', '_hssHeld', '_hssFly', '_gkStuck', '_gkFly', '_tfSwallowed', '_stvFly', '_wzBub', '_wzRoot', '_ucFly', '_ucFear', '_robNet', '_robSlip', '_jyAir', '_swKen', '_mmHeld', '_snHeld', '_acHeld', '_pdSprawl'];
const BM_IM = new Set(['_depressDebuffTimer', '_soulSlow']);   // hào quang chậm phủ cả trận: vẫn miễn nhưng không làm mắt đỏ mãi
// 👁️ tâm 2 mắt đo trên từng khung BX_V_01..25 (tỉ lệ ảnh, 27/12) · khung 12, 13 tay che kín mặt → không vẽ
const BM_MAT = [[[0.262, 0.331], [0.375, 0.328]], [[0.318, 0.345], [0.43, 0.343]], [[0.347, 0.342], [0.461, 0.345]], [[0.377, 0.34], [0.491, 0.342]], [[0.407, 0.334], [0.52, 0.338]],
  [[0.456, 0.331], [0.563, 0.331]], [[0.605, 0.336]], [[0.505, 0.327], [0.601, 0.33]], [[0.463, 0.315], [0.563, 0.324]], [[0.358, 0.323], [0.474, 0.314]],
  [[0.2, 0.372], [0.311, 0.347]], [], [], [[0.266, 0.331]], [[0.293, 0.318], [0.398, 0.305]],
  [[0.293, 0.315], [0.401, 0.306]], [[0.3, 0.313], [0.409, 0.305]], [[0.313, 0.319], [0.42, 0.312]], [[0.34, 0.352], [0.443, 0.351]], [[0.539, 0.394], [0.609, 0.388]],
  [[0.108, 0.396], [0.205, 0.388]], [[0.147, 0.367], [0.25, 0.344]], [[0.203, 0.337], [0.305, 0.319]], [[0.2, 0.338], [0.304, 0.317]], [[0.166, 0.4], [0.266, 0.402]]];

function _bmOn(f) { return !!(f && f._bxImm && f.type === 'boxingcat' && !f.dead); }
const _bmTha = () => !!((typeof jtStop !== 'undefined' && jtStop && jtStop.bj) || (typeof bjDuel !== 'undefined' && bjDuel));   // đang vào kèo đọ tay: để cảnh đó cầm Boxing
function _bmDo(f) { if (tick - (f._bmT ?? -999) > BM.NGHI) { f._bmT0 = tick; playSample('bx_tink', 0.7); } f._bmT = tick; }   // 🔴 có chiêu vừa định khống chế
function _bmChan(f) { if (!_bmOn(f) || _bmTha()) return false; _bmDo(f); return true; }   // chiêu hỏi lúc bắt đầu tóm / khống chế: true = không dính (kèm mắt đỏ)
function _bmBat(f) { if (!f || f.dead) return; f._bxImm = true;
  const cua = (k, so) => { const d = Object.getOwnPropertyDescriptor(f, k); if (d && d.set) { f[k] = so ? 0 : null; return; }
    let v = so ? 0 : null; Object.defineProperty(f, k, { enumerable: true, configurable: true, get() { return v; }, set(n) {
      if (!_bmOn(f) || _bmTha() || !n || (so && (!(n > 0) || n < v || n > 9000 && k === '_nlPauseT'))) { v = n; return; }   // gỡ / đếm lùi / cảnh Larry tắt TV: cho qua
      v = so ? 0 : null; if (!BM_IM.has(k) && !(k === 'stun' && n < 6)) _bmDo(f); } }); };   // choáng 2–5 bước là chiêu khác tự giữ nhịp, không tính là 1 lần dính
  for (const k of BM_SO) cua(k, true); for (const k of BM_VAT) cua(k, false); }

// ───────── gọi từ Jotaro
function _bmXa(f, e) { return _bmOn(e) && !_bmTha() && _jtReach(f, e) > MELEE_REACH * JT.ORA_REACH * 1.5; }   // Boxing đã né khỏi tầm Stand trong lúc thời gian dừng
function _bmPhaTW(f, u) { if (_bmOn(f) && typeof jtStop !== 'undefined' && jtStop && jtStop.f === u && jtStop.t >= 0 && !jtStop.bj) _jtResume(); }   // đấm trúng Jotaro lúc thời gian dừng → phá The World
function _bmCard(f) { return !!(f._bxImm && typeof jtStop !== 'undefined' && jtStop && jtStop.ult && jtStop.t >= JT.U_C0 && jtStop.t < JT.U_D0 + 5 && _bmOn(f)); }   // cutscene phủ kín màn: đứng chờ, không đánh sau màn

// ───────── 🔴 MẮT ĐỎ (vẽ sau lớp xám của The World nên vẫn rực)
function _bmRed(f) { if (!_bmOn(f) || f._bmT == null) return 0; const d = tick - f._bmT; return d < 0 ? 0 : d <= BM.GIU ? 1 : Math.max(0, 1 - (d - BM.GIU) / BM.TAT); }
function _bmDraw() { if (_bmTha() || (typeof bxDeath !== 'undefined' && bxDeath)) return;
  for (const f of fighters) { const a = _bmRed(f), q = f._lastSprite; if (a <= 0 || !f._bxXf || !q) continue; const M = BM_MAT[BX_FR.indexOf(q.img)]; if (!M || !M.length) continue;
    const L = ctx.getTransform().inverse().multiply(f._bxXf), h = f._bxDH, P = M.map(([u, v]) => _bxHoldPt(L, f, u, v)), k = tick - f._bmT0, len = Math.min(1, (k + 1) / 4) * a, loe = Math.exp(-Math.max(0, k) / 8), dap = 0.9 + 0.1 * Math.sin(k * 0.35);
    ctx.save();
    { const m = { x: P.reduce((s, p) => s + p.x, 0) / P.length, y: P.reduce((s, p) => s + p.y, 0) / P.length }, r = h * 0.2, g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, r); g.addColorStop(0, `rgba(40,0,6,${0.5 * len})`); g.addColorStop(0.55, `rgba(40,0,6,${0.3 * len})`); g.addColorStop(1, 'rgba(40,0,6,0)'); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = g; ctx.fillRect(m.x - r, m.y - r, r * 2, r * 2); }   // mặt chìm tối để mắt nổi
    for (const p of P) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = len; ctx.fillStyle = '#e80d08'; ctx.beginPath(); ctx.ellipse(p.x, p.y, h * 0.03, h * 0.027, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'lighter'; const r = h * (0.11 + 0.14 * loe) * dap * len + 0.01, g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, 'rgba(255,225,205,1)'); g.addColorStop(0.1, 'rgba(255,110,80,0.95)'); g.addColorStop(0.34, 'rgba(255,24,12,0.6)'); g.addColorStop(1, 'rgba(200,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
      for (const [l, w, c] of [[0.13 + 0.75 * loe, 0.011, 'rgba(255,30,15,0.8)'], [0.08 + 0.5 * loe, 0.004, 'rgba(255,225,210,0.95)']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(p.x, p.y, h * l * len, h * w, 0, 0, Math.PI * 2); ctx.fill(); } }   // vệt loé ngang, dài lúc vừa đỏ
    ctx.restore(); } }
