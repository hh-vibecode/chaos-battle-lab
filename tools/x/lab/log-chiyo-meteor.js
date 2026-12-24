// ☄️ GHI thiên thạch Chiyo-chichi (chỉ ĐỌC — không đổi diễn biến). Dùng: sim.js / render-match … --inject tools/x/lab/log-chiyo-meteor.js --extra "__director()"
// Ra: meteor=<giây đâm> bat_dau=<giây> chiyo=<máu lúc bắt đầu> dich=<máu địch trước cú đâm>><sau cú đâm>   (không có thiên thạch → meteor=0)
(() => {
  const L = { s: 0, h: 0, hp: 0, a: 0, b: 0 }, foe = f => fighters.find(o => o.team !== f.team);
  const us = window._cyUltStart, im = window._cyImpact;
  window._cyUltStart = function (f, B) { L.s = __vt; L.hp = Math.round(f.hp); return us.apply(this, arguments); };
  window._cyImpact = function (f, B, U) { const e = foe(f); L.a = Math.round(e ? e.hp : 0); const r = im.apply(this, arguments); L.h = __vt; L.b = Math.round(e ? e.hp : 0); return r; };
  window.__director = () => L.h ? `meteor=${L.h.toFixed(2)} bat_dau=${L.s.toFixed(2)} chiyo=${L.hp} dich=${L.a}>${L.b}` : `meteor=0 bat_dau=${L.s ? L.s.toFixed(2) : 0}`;
})();
