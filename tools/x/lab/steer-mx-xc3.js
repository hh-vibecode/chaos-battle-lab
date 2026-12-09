// ⚔️ (anh 09/12, anh CHO PHÉP can thiệp) Maxwell vs Steve: CHỈ ép lần xoay THỨ 3 của Maxwell ra EXCALIBUR (lượt 1–2 không ra Excalibur).
//    Các lần xoay khác + phần đánh nhau chạy tự nhiên — lọc seed Maxwell thắng (ưu tiên hạ gục bằng nhát chém Excalibur).
//    Dò:   node tools/x/sim.js maxwell --vs steve --n 10 --inject tools/x/lab/steer-mx-xc3.js --extra "__director()"
//    Quay: gộp file này + tools/x/tl-inject.js rồi render-match --inject <file gộp> (cùng seed, cùng --arena).
(() => {
  const N = 3;
  const log = window.__mxDir = { rolls: [], slash: null, kill: null };
  const op = window._mwPickItem;
  window._mwPickItem = function (f, pool) {
    let r;
    if (f && f._mwRollN === N && pool.includes('excalibur')) r = 'excalibur';
    else { const p = (f && f._mwRollN < N) ? pool.filter(k => k !== 'excalibur') : pool; r = op.call(this, f, p.length ? p : pool); }
    log.rolls.push(r + '@' + (tick / 60).toFixed(1));
    return r;
  };
  const oh = window._xcHit;
  window._xcHit = function (f) {
    const before = fighters.filter(o => o.team !== f.team && !o.dead).map(o => [o, o.hp]);
    const r = oh.apply(this, arguments);
    const t = (tick / 60).toFixed(2);
    log.slash = t + ' ' + before.map(([o, h]) => o.type + ' ' + Math.round(h) + '->' + Math.round(o.hp)).join(',');
    if (before.some(([o]) => o.hp <= 0 || o.dead) && !log.kill) log.kill = 'excalibur@' + t;
    return r;
  };
  window.__director = () => 'rolls ' + log.rolls.join(',') + ' | slash ' + (log.slash || '-') + ' | kill ' + (log.kill || '-');
})();
