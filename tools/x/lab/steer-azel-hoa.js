// (anh duyet 29/12) CHI video Azel vs Azel: 2 nhat chem cham CUNG 1 khung hinh thi tinh ca hai, game khong doi. Khong co no thi cap nay KHONG THE hoa. San noel: seed 2, 4, 10 ra hoa (da quay seed 4).
(() => { let s = _azWorldTick.toString().replace('e.owner.dead ||', '(e.owner.dead && !window.__azSong.has(e.owner)) ||');
  if (!s.includes('__azSong')) throw new Error('khong thay cho sua trong _azWorldTick');
  const g = (0, eval)('(' + s + ')'); window._azWorldTick = function () { window.__azSong = new Set(fighters.filter(f => !f.dead)); return g(); }; })();
