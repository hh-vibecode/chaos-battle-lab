// 🎬 can thiệp KHÉO cho trận Boxing Cat thấy mốc 1000 (anh 30/11: "chỉ can thiệp vào thuật toán nảy tường; trận bình thường nhất có thể; skill Boxing chỉ có 2 lần lướt —
//    KHÔNG cho né thêm; cho nó di chuyển bình thường khác tuyến của đối thủ"). Dùng được với mọi đối thủ 1vs1.
//    CHỈ lệch GÓC NẢY TƯỜNG CỦA BOXING CAT tối đa 25° (game tính hướng nảy xong → xoay nhẹ vector vận tốc, giữ nguyên tốc độ). Đối thủ không bị đụng tới.
//    Không dời vị trí, không thêm / bớt skill. Mỗi lần Boxing nảy tường: chấm 11 góc trong ±25° theo đường đi ~1s tới, so với TUYẾN SẮP TỚI của đối thủ
//    (Evil Larry đi theo đường vẽ ngôi sao → đoán chính xác; meme khác: đi thẳng theo vận tốc), góc càng nhỏ càng ưu tiên:
//    · đã dùng hết 2 lần lướt (lần chạm tiếp sẽ đấm sớm) và chưa đủ 1000 → chọn góc XA tuyến đối thủ
//    · đủ 1000 → chọn góc GẦN đối thủ → chạm tự nhiên → DEATH PUNCH
//    · có Clapping Cat (chông + bóng chông): luôn tránh lăn vào bẫy
(() => { window.__stRot = 0; window.__stN = 0;
  const MAX = (window.__stMax || 25) * Math.PI / 180, o = window.__origSpk || (window.__origSpk = _spkWallHit);   // bọc ĐÚNG 1 lớp
  const opAt = (op, T) => { if (op._elPath && !op._elDone) { let i = op._elIdx || 0, x = op.x, y = op.y, left = (op.topSpeed * (op._elSpd || EL_SPD)) * T;   // đi dọc đường vẽ sao
      while (left > 0 && op._elPath[i]) { const p = op._elPath[i], d = Math.hypot(p.x - x, p.y - y); if (d >= left) { x += (p.x - x) / d * left; y += (p.y - y) / d * left; left = 0; } else { x = p.x; y = p.y; left -= d; i++; } } return [x, y]; }
    return [op.x + (op.vx || 0) * T, op.y + (op.vy || 0) * T]; };
  _spkWallHit = function (f, w) { const r = o.apply(this, arguments);
    try { const bx = fighters.find(x => x.type === 'boxingcat'), op = fighters.find(x => x !== bx && !x.dead && x.team !== (bx && bx.team));
      if (!bx || !op || bx.dead || bxDeath || f !== bx) return r;
      const B = bx._bx || {}, ready = B.st === 'warm' && B.dmg >= BXD_DMG, avoid = !ready && (B.dodge || 0) >= 2, trap = _spkActive();
      if (!ready && !avoid && !trap) return r;
      const sp = Math.hypot(f.vx, f.vy); if (sp < 0.5) return r;
      const ball = trap ? _clpBall() : null, a0 = Math.atan2(f.vy, f.vx); let best = 0, bs = -1e18;
      for (let k = -5; k <= 5; k++) { const da = k / 5 * MAX, a = a0 + da; let s = -Math.abs(da) * 60, ok = true;
        for (const T of [12, 24, 36, 48, 60]) { const fx = f.x + Math.cos(a) * sp * T, fy = f.y + Math.sin(a) * sp * T, m = f.size + 4;
          if (fx < m || fx > W - m || fy < m || fy > H - m) { if (T <= 24) { ok = false; break; } else continue; }
          if (trap) { s -= Math.max(0, f.size + 110 - (H - fy)) * 3; if (ball) s -= Math.max(0, f.size + ball.R + 70 - Math.hypot(fx - (ball.x + ball.vx * T), fy - (ball.y + ball.vy * T))) * 3; }
          if (ready || avoid) { const [ox, oy] = opAt(op, T), dd = Math.hypot(fx - ox, fy - oy); s += ready ? -dd : Math.min(dd, 360); } }
        if (ok && s > bs) { bs = s; best = da; } }
      if (best) { const a = a0 + best; f.vx = Math.cos(a) * sp; f.vy = Math.sin(a) * sp; window.__stRot += Math.abs(best); window.__stN++; }
    } catch (e) {}
    return r; };
})();
