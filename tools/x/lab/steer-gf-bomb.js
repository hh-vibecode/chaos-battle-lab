// 💣 (anh 09/12 "xuất video friend final form bắt đầu tụ") Giant Friend: ở giây 4.9 ép lên FORM CUỐI + tụ bom vĩ thú ngay (giống lúc chụp soát) — chỉ để quay video xem thử.
//    Quay: render-match "out/x.mp4" --a friendeldritch --b popcat --seed 3 --inject tools/x/lab/steer-gf-bomb.js
(() => {
  const o = window._feTick;
  window._feTick = function (f) {
    if (f && !f._dirGF && typeof tick !== 'undefined' && tick >= 294) { f._feN = 2; f._feRoarCD = 1; f._feRoar = 0; f._dirGF = 1; }
    return o.apply(this, arguments);
  };
})();
