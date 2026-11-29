// 📈 GHI DÒNG THỜI GIAN trận (chỉ ĐỌC — không đổi diễn biến) cho công cụ edit Short (tools/x/short-open.py).
// Dùng: render-match … --inject tools/x/tl-inject.js  → render-match tự lưu <video>.tl.json
// Mỗi khung vẽ: t (giây ảo), cam zoom, từng meme: vị trí trên MÀN (0..1 theo bề ngang / bề cao khung quay), bán kính (theo bề ngang), máu.
(() => {
  const T = window.__tl = [];
  const cu = window._camUpdate;
  window._camUpdate = function (...a) { const r = cu.apply(this, a);
    try { const vw = _viewW || W, vh = _viewH || H, z = _camZ || 1, solo = _camModeSolo();
      const cx = solo ? _camX : vw / 2, cy = solo ? _camY : vh / 2, zz = solo ? z : 1;
      T.push({ t: +__vt.toFixed(4), z: +zz.toFixed(3), f: fighters.map(f => ({ k: f.type, tm: f.team, hp: Math.round(f.hp), mx: Math.round(f.maxHp), d: f.dead ? 1 : 0,
        x: +(0.5 + (f.x - cx) * zz / vw).toFixed(4), y: +(0.5 + (f.y - cy) * zz / vh).toFixed(4), r: +((f.size || 20) * zz / vw).toFixed(4) })) }); } catch (e) {}
    return r; };
})();
