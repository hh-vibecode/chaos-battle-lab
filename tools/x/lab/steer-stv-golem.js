// ⛏️ (anh 05/12 tối, anh CHO PHÉP can thiệp) Steve vs Cornelius: CHỈ ép thứ tự khối Steve đào ra để chế đúng 3 món theo thứ tự
//    3 sắt → Iron Golem · gỗ + đá + sắt → Bật lửa · 3 đá → Chicken Jockey (pha cuối). Hết hàng chờ thì đào ngẫu nhiên như thường.
//    Phần đánh nhau còn lại chạy tự nhiên — lọc seed có cú hạ gục cuối là của Chicken Jockey.
//    Dò: node tools/x/sim.js steve --vs cornelius --n 20 --inject tools/x/lab/steer-stv-golem.js --extra "__director()"
//    Quay: gộp file này + tools/x/tl-inject.js thành 1 file rồi render-match --inject <file gộp> (cùng seed).
(() => {
  const Q = [2, 2, 2, 0, 1, 2, 1, 1, 1];   // chỉ số STV_BLK: 0 gỗ · 1 đá · 2 sắt
  const orig = window._stvBlockRoll;
  window._stvBlockRoll = function () { return Q.length ? Q.shift() : orig.apply(this, arguments); };
  // sổ ghi (chỉ đọc): chế gì lúc nào · ai ra cú hạ gục cuối
  const log = window.__stvDir = { crafts: [], kill: null };
  const oa = window._stvApply;
  window._stvApply = function (f, S, R) { log.crafts.push(R.k + '@' + (tick / 60).toFixed(1)); return oa.apply(this, arguments); };
  const om = window._stvMinionHit;
  window._stvMinionHit = function (k, e) { const h0 = e && e.hp; const r = om.apply(this, arguments);
    if (e && h0 > 0 && e.hp <= 0 && !log.kill) log.kill = (k.stvKind || 'minion') + '@' + (tick / 60).toFixed(2); return r; };
  window.__director = () => log.crafts.join(',') + ' | kill ' + (log.kill || '-');
})();
