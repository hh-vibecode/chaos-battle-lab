// 📺 (anh 17/12, anh CHO PHÉP can thiệp) Normal Larry vs Friend: CHỈ ép con Larry bốc đầu tiên = GIANT FRIEND
//    (lần biến thân thứ 1 ra Giant Friend). Mọi thứ khác (lúc bấm, kênh, đánh nhau) chạy tự nhiên — lọc seed như thường.
//    Dò:   node tools/x/sim.js normallarry --vs friend --n 10 --inject tools/x/lab/steer-nl-gf.js --extra "__director()"
//    Quay: render-match --inject tools/x/lab/steer-nl-gf.js (cùng seed, cùng --arena).
//    ⚠️ (17/12) sim.js chạy đồng hồ ảo rất nhanh → ảnh meme Larry hoá chưa nạp kịp → hoá NGAY (bỏ 1.5s bẹo hình), còn lúc quay
//    thì đã nạp → có bẹo → trận rẽ khác (dò: Larry thắng 32.5s, quay: Friend thắng 38.6s). Nên kịch bản NẠP XONG ảnh 2 con bốc
//    rồi mới trả về (sim.js + render-match đều chờ kịch bản, trận đứng yên lúc chờ) → dò và quay ra cùng 1 trận.
(async () => {
  const GF = 'friendeldritch';
  const loadSlot = k => new Promise(res => {
    const slot = NL_SLOT0 + NL_POOL.indexOf(k);
    const go = () => { let n = 0; _loadSlotImgs(slot, () => { if (++n === 13) { _applyNoMaskFlags(); res(); } }); };
    if (window.ASSETS) ASSETS.loadChar(k).then(go, go); else go();
  });
  const fix = N => {
    if (!N || !N.picks) return;
    if (N.picks[0] !== GF && _nlOk(GF)) N.picks = [GF, ...N.picks.filter(k => k !== GF)].slice(0, NL_PICKS);
    return Promise.all(N.picks.map(loadSlot));
  };
  const op = window._nlPick;
  window._nlPick = function (N) { op.apply(this, arguments); fix(N); };
  // sổ ghi (chỉ đọc): hoá con gì lúc nào, máu 2 bên
  const log = window.__nlDir = [];
  const ot = window._nlTransformNow;
  window._nlTransformNow = function (L, key) {
    const foe = fighters.find(o => o.team !== L.team && !o.dead);
    log.push(key.replace('friendeldritch', 'GF') + '@' + (tick / 60).toFixed(1) + ' L' + Math.round(L.hp) + '/F' + (foe ? Math.round(foe.hp) : '-'));
    return ot.apply(this, arguments);
  };
  window.__director = () => log.join(' · ') || '-';
  // Larry bốc sẵn ngay đầu trận (trước lúc kịch bản chạy) → sửa lượt bốc + CHỜ nạp xong ảnh (tối đa 20s thật)
  const L = fighters.find(f => f.type === 'normallarry');
  if (L) { const N = _nlSt(L); if (!N.picks) _nlPick(N); await Promise.race([fix(N), new Promise(r => setTimeout(r, 20000))]); }
  return 1;
})();
