// ⚔️ (anh 07/12, anh CHO PHÉP can thiệp) Maxwell vs Duolingo: CHỈ ép lần xoay THỨ 2 của Maxwell ra EXCALIBUR.
//    Các lần xoay khác + phần đánh nhau chạy tự nhiên — lọc seed có cú hạ gục cuối là nhát chém Excalibur.
//    Dò:   node tools/x/sim.js maxwell --vs duolingo --n 10 --inject tools/x/lab/steer-mx-xc.js --extra "__director()"
//    Quay: render-match --inject tools/x/lab/steer-mx-xc.js (cùng seed, cùng --arena).
(() => {
  const op = window._mwPickItem;
  window._mwPickItem = function (f, pool) {
    if (f && f._mwRollN === 2 && pool.includes('excalibur')) return 'excalibur';
    return op.apply(this, arguments);
  };
  // sổ ghi (chỉ đọc): nhát chém lúc nào, trúng ai, có hạ gục không
  const log = window.__mxDir = { slash: null, kill: null };
  const oh = window._xcHit;
  window._xcHit = function (f) {
    const before = fighters.filter(o => o.team !== f.team && !o.dead).map(o => [o, o.hp]);
    const r = oh.apply(this, arguments);
    const t = (tick / 60).toFixed(2);
    log.slash = t + ' ' + before.map(([o, h]) => o.type + ' ' + Math.round(h) + '->' + Math.round(o.hp)).join(',');
    if (before.some(([o]) => o.hp <= 0 || o.dead) && !log.kill) log.kill = 'excalibur@' + t;
    return r;
  };
  window.__director = () => 'slash ' + (log.slash || '-') + ' | kill ' + (log.kill || '-');
})();
