// 🎬 (anh 30/11 chiều: "video kia lộ can thiệp quá — ít can thiệp nhất, hoặc tác động thì phải tính được QUÁN TÍNH, nảy tường cho chuẩn mà trông tự nhiên")
//    Bản 2 thay steer-bx.js (bản cũ XOAY góc nảy tới 35° → lộ). Bản này KHÔNG BAO GIỜ đổi hướng: góc nảy giữ đúng luật gương của game (góc tới = góc phản xạ).
//    Chỉ chỉnh ĐỘ MẠNH cú nảy của Boxing Cat trong ±MAX (mặc định 10%) — game vốn đã giảm tốc ×0.85 mỗi lần chạm tường + ma sát + tự đẩy lại khi chậm,
//    nên tốc độ sau nảy luôn thay đổi; lệch thêm vài % mắt không thấy. Đối thủ không bị đụng tới. Không dời vị trí, không thêm / bớt skill.
//    Mỗi lần Boxing nảy tường: thử 5 mức tốc, MÔ PHỎNG đúng vật lý game (ma sát 0.992 / khung, chậm < 0.55 tốc tối đa thì về 0.5, chạm tường lật gương ×0.85)
//    ~1.2s tới, so với TUYẾN SẮP TỚI của đối thủ (Evil Larry đi theo đường vẽ ngôi sao → đoán chính xác; meme khác: đi thẳng):
//    · đã dùng hết 2 lần lướt và chưa đủ 1000 → chọn mức giữ XA đối thủ · đủ 1000 → chọn mức tới GẦN · còn lại: không can thiệp.
(() => { window.__svN = 0; window.__svSum = 0;
  const MAX = window.__svMax || 0.10, o = window.__origSpk || (window.__origSpk = _spkWallHit);   // bọc ĐÚNG 1 lớp
  const opAt = (op, T) => { if (op._elPath && !op._elDone) { let i = op._elIdx || 0, x = op.x, y = op.y, left = (op.topSpeed * (op._elSpd || EL_SPD)) * T;
      while (left > 0 && op._elPath[i]) { const p = op._elPath[i], d = Math.hypot(p.x - x, p.y - y); if (d >= left) { x += (p.x - x) / d * left; y += (p.y - y) / d * left; left = 0; } else { x = p.x; y = p.y; left -= d; i++; } } return [x, y]; }
    return [op.x + (op.vx || 0) * T, op.y + (op.vy || 0) * T]; };
  // mô phỏng đường đi Boxing đúng luật game (bounceWalls + _friction + đẩy lại khi chậm), trả về điểm ở các khung mốc
  const path = (f, vx, vy, top, marks) => { let x = f.x, y = f.y, s = f.size; const out = [];
    for (let k = 1; k <= marks[marks.length - 1]; k++) {
      vx *= 0.992; vy *= 0.992; let sp = Math.hypot(vx, vy);
      if (sp < top * 0.55) { const a = Math.atan2(vy, vx); vx = Math.cos(a) * top * 0.5; vy = Math.sin(a) * top * 0.5; sp = top * 0.5; }
      if (sp > top) { vx = vx / sp * top; vy = vy / sp * top; }
      x += vx; y += vy;
      if (x - s < 0) { x = s; vx = Math.abs(vx) * 0.85; vy *= 0.85; } if (x + s > W) { x = W - s; vx = -Math.abs(vx) * 0.85; vy *= 0.85; }
      if (y - s < 0) { y = s; vy = Math.abs(vy) * 0.85; vx *= 0.85; } if (y + s > H) { y = H - s; vy = -Math.abs(vy) * 0.85; vx *= 0.85; }
      if (marks.includes(k)) out.push([x, y, k]); }
    return out; };
  _spkWallHit = function (f, w) { const r = o.apply(this, arguments);
    try { const bx = fighters.find(x => x.type === 'boxingcat'), op = fighters.find(x => x !== bx && !x.dead && x.team !== (bx && bx.team));
      if (!bx || !op || bx.dead || bxDeath || f !== bx) return r;
      const B = bx._bx || {}, ready = B.st === 'warm' && B.dmg >= BXD_DMG, avoid = !ready && (B.dodge || 0) >= 2;
      if (!ready && !avoid) return r;
      const top = f.topSpeed || 3, marks = [10, 20, 30, 40, 50, 60, 70]; let best = 1, bs = -1e18;
      for (const m of [1, 1 - MAX, 1 - MAX / 2, 1 + MAX / 2, 1 + MAX]) { let s = -Math.abs(m - 1) * 300;   // mức càng gần 1 càng ưu tiên
        for (const [x, y, k] of path(f, f.vx * m, f.vy * m, top, marks)) { const [ox, oy] = opAt(op, k), dd = Math.hypot(x - ox, y - oy) - f.size - op.size;
          s += ready ? -dd : Math.min(dd, 220) - (dd < MELEE_REACH + 6 ? 2000 : 0); }
        if (s > bs) { bs = s; best = m; } }
      if (best !== 1) { f.vx *= best; f.vy *= best; window.__svN++; window.__svSum += Math.abs(best - 1); }
    } catch (e) {}
    return r; };
})();
