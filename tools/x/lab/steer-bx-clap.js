(() => { let bx = null, cl = null, t0 = null; window.__stMet = 0; window.__stLog = [];
  const find = () => { bx = fighters.find(o => o.type === 'boxingcat'); cl = fighters.find(o => o.type === 'clappingcat'); };
  const oTrap = _clpTrapSoon; _clpTrapSoon = function (u) { if (!bx) find(); if (bx && !bxDeath && !(bx._bx && bx._bx.dmg >= BXD_DMG)) return false; return oTrap.apply(this, arguments); };
  const ot = _bxTick; _bxTick = function (f) { const r = ot.apply(this, arguments); if (!bx || !cl) find(); if (f === bx) steer(); return r; };
  const away = (f, x, y, R, k) => { const dx = f.x - x, dy = f.y - y, d = Math.hypot(dx, dy) || 1; if (d < R) { const s = Math.min(k, (R - d) * 0.2); f.x += dx / d * s; f.y += dy / d * s; } };
  function steer() { if (!bx || !cl || bxDeath || bx.dead || cl.dead) return; if (t0 == null) t0 = tick; const B = bx._bx || {}; const ready = B.st === 'warm' && B.dmg >= BXD_DMG;
    const dx = cl.x - bx.x, dy = cl.y - bx.y, d = Math.hypot(dx, dy) || 1, touch = bx.size + cl.size + MELEE_REACH;
    if ((B.dodge || 0) >= 1 && !window.__stMet) { window.__stMet = 1; __stLog.push('met@' + ((tick - t0) / 60).toFixed(1)); }
    const b = _clpBall();
    for (const f of [bx, cl]) { if (b) away(f, b.x, b.y, f.size + b.R + 55, 5); if (H - f.y < f.size + 75) f.y -= 3; if (f.x < f.size + 30) f.x += 2; if (W - f.x < f.size + 30) f.x -= 2; if (f.y < f.size + 30) f.y += 2; }
    if (ready) { const k = Math.min(3, d * 0.03); bx.x += dx / d * k; bx.y += dy / d * k; return; }
    if (!window.__stMet && tick - t0 > 150) return;
    const keep = touch + 110; if (d < keep) { const k = Math.min(6, (keep - d) * 0.15); bx.x -= dx / d * k; bx.y -= dy / d * k; cl.x += dx / d * k * 0.6; cl.y += dy / d * k * 0.6; }
  }
})();
