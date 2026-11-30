// 🎬 can thiệp KHÉO cho trận Boxing Cat thấy mốc 1000 (anh 30/11: "chỉ can thiệp vào thuật toán nảy tường, không điều hướng đi; trận bình thường nhất có thể,
//    2 con di chuyển xài skill bình thường, miễn có đòn 1k dame"). Dùng được với MỌI đối thủ 1vs1.
//    CHỈ lệch GÓC NẢY TƯỜNG tối đa 20° (game tính hướng nảy xong → xoay nhẹ vector vận tốc, giữ nguyên tốc độ). Không dời vị trí, không tắt skill nào.
//    Mỗi lần nảy chấm 9 góc trong ±20° theo đường đi ~0.75s tới (góc càng nhỏ càng được ưu tiên):
//    · 2 lần gặp đầu (anh 30/11: "cho 2 lần gặp để Evil Larry xài skill"): không đụng — Boxing Cat lướt né 2 lần tự nhiên
//    · sau đó tới khi tích đủ 1000: chọn góc cho 2 con XA nhau · đủ 1000: chọn góc cho 2 con GẦN nhau → chạm tự nhiên → DEATH PUNCH
//    · chưa đủ 1000 mà chạm lần 3: Boxing Cat lướt né thêm (thay vì đấm sớm) — xem __stBlink
//    · có Clapping Cat (chông + bóng chông): luôn tránh lăn vào bẫy
(() => { window.__stLog = []; window.__stRot = 0; window.__stN = 0; window.__stMet = 0;
  // 💨 chưa đủ 1000 mà tới lần đấm (lần chạm thứ 3) → Boxing Cat LƯỚT NÉ thêm (skill có sẵn của nó) thay vì tung đấm sớm; đủ 1000 thì đấm như thường → DEATH PUNCH
  window.__stBlink = 0; { const P = window.__origBxPunch || (window.__origBxPunch = _bxPunch); _bxPunch = function (f, u) { if (f._bx && f._bx.dmg < BXD_DMG && fighters.includes(u)) { _bxBlink(f); window.__stBlink++; return; } return P.apply(this, arguments); }; }
  const MAX = 20 * Math.PI / 180, o = window.__origSpk || (window.__origSpk = _spkWallHit);   // bọc ĐÚNG 1 lớp (chạy nhiều trận trên cùng trang không chồng lớp)
  _spkWallHit = function (f, w) { const r = o.apply(this, arguments);
    try { const bx = fighters.find(x => x.type === 'boxingcat'), op = fighters.find(x => x !== bx && !x.dead && x.team !== (bx && bx.team));
      if (!bx || !op || bx.dead || bxDeath || (f !== bx && f !== op)) return r;
      const B = bx._bx || {}; if ((B.dodge || 0) >= (window.__stMeet || 2) && !window.__stMet) { window.__stMet = 1; __stLog.push('met@' + (tick / 60).toFixed(1)); }
      const trap = _spkActive(); if (!window.__stMet && !trap) return r;
      const ready = B.st === 'warm' && B.dmg >= BXD_DMG, other = f === bx ? op : bx, sp = Math.hypot(f.vx, f.vy); if (sp < 0.5) return r;
      const ball = trap ? _clpBall() : null, a0 = Math.atan2(f.vy, f.vx); let best = 0, bs = -1e18;
      for (let k = -4; k <= 4; k++) { const da = k / 4 * MAX, a = a0 + da; let s = -Math.abs(da) * 40, ok = true;
        for (const T of [15, 30, 45]) { const fx = f.x + Math.cos(a) * sp * T, fy = f.y + Math.sin(a) * sp * T, m = f.size + 4;
          if (fx < m || fx > W - m || fy < m || fy > H - m) { ok = false; break; }
          if (trap) { s -= Math.max(0, f.size + 110 - (H - fy)) * 3; if (ball) s -= Math.max(0, f.size + ball.R + 70 - Math.hypot(fx - (ball.x + ball.vx * T), fy - (ball.y + ball.vy * T))) * 3; }
          if (window.__stMet) { const dd = Math.hypot(fx - (other.x + other.vx * T), fy - (other.y + other.vy * T)); s += ready ? -dd : Math.min(dd, 420); } }
        if (ok && s > bs) { bs = s; best = da; } }
      if (best) { const a = a0 + best; f.vx = Math.cos(a) * sp; f.vy = Math.sin(a) * sp; window.__stRot += Math.abs(best); window.__stN++; }
    } catch (e) {}
    return r; };
})();
