// (anh 12/12) Wizard Cat: YOU SHALL NOT PASS ở CHIÊU LỚN THỨ 2 — chiêu lớn đầu để ngẫu nhiên (2 phép nhỏ đầu random; lỡ cả 2 ra Đất thì phép thứ 2 đổi Lửa để chiêu đầu KHÔNG phải YSNP),
//   phép nhỏ thứ 3 + 4 ép ĐẤT → lần hoà ngọc thứ 2 = YSNP. Phần đánh còn lại tự nhiên (luật 08/12 cho ép skill ngẫu nhiên).
(() => { const o = _wzCastStart; let n = 0, first = null; window._wzCastStart = _wzCastStart = function (f, B, el, e) {
  if (f.type === 'wizardcat') { if (n === 0) first = el; else if (n === 1 && first === 'earth' && el === 'earth') el = 'fire'; else if (n === 2 || n === 3) el = 'earth'; n++; }
  return o.call(this, f, B, el, e); }; })();
