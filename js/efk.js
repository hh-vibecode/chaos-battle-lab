// 🎆 EFFEKSEER (anh 08/12: "ưu tiên công cụ đẹp hơn, cái nào đơn giản mới dùng code")
// Hiệu ứng hạt dựng bằng EDITOR Effekseer (runtime web MIT, mẫu CC-0 — xem assets/efk/README.md).
// Chạy trên 1 canvas WebGL RIÊNG cỡ đúng sân (W×H, toạ độ thế giới), nền đen → cộng sáng ('lighter') vào khung game
// ngay trong lúc vẽ → máy quay / rung màn áp lên như mọi thứ khác. Chỉ nạp runtime (1.5MB) khi có meme cần.
// Nhịp: Effekseer chạy 60 khung/s = 1 nhịp game (tick) → quay đồng hồ ảo vẫn khớp.
// Dùng:  EFK.want('maxwell/BloodLance')            → nạp trước (gọi sớm vài giây)
//        const h=EFK.play('maxwell/BloodLance',x,y,{scale,rot,color:[r,g,b,a],speed}) → h.move(x,y) · EFK.stop(h)
//        EFK.draw()  — gọi trong pass vẽ thế giới (sau meme), tự bỏ qua khi không có hiệu ứng nào sống
const EFK = (() => {
  let st = 0, cv = null, gl = null, cx = null, last = -1;
  const effs = {}, live = [];
  function boot() {
    if (st) return; st = 1;
    const s = document.createElement('script'); s.src = 'js/lib/effekseer.min.js';
    s.onload = () => effekseer.initRuntime('js/lib/effekseer.wasm', () => {
      try {
        cv = document.createElement('canvas'); cv.width = 4; cv.height = 4;
        gl = cv.getContext('webgl', { alpha: false, antialias: true, preserveDrawingBuffer: false });
        cx = effekseer.createContext(); cx.init(gl, { instanceMaxCount: 400, squareMaxCount: 6000 }); st = 2;
        for (const k in effs) load(k);
      } catch (e) { st = -1; console.warn('EFK init', e); }
    }, () => { st = -1; });
    s.onerror = () => { st = -1; };
    document.head.appendChild(s);
  }
  function load(name) {
    const o = effs[name]; if (!o || o.e || st !== 2) return;
    o.e = cx.loadEffect('assets/efk/' + name + '.efk', 1, () => { o.ok = true; }, (r, p) => { o.bad = true; console.warn('EFK load', name, r, p); });
  }
  function want(name) { effs[name] = effs[name] || {}; boot(); load(name); }
  // máy quay / chụp (tools/x/match-core.js STEP) hỏi: còn hiệu ứng đang nạp? → chờ (đồng hồ ảo chạy nhanh hơn mạng). Quá ~3000 lần hỏi thì bỏ, không treo.
  let waits = 0;
  function pending() { if (st === -1 || waits > 3000) return false; const p = st === 1 || Object.values(effs).some(o => !o.ok && !o.bad); if (p) waits++; return p; }
  function ready(name) { return st === 2 && effs[name] && effs[name].ok; }
  function play(name, x, y, o) {
    o = o || {}; if (!ready(name)) return null;
    if (!live.length || last < 0 || tick < last) last = tick;   // đếm nhịp từ lúc phát (kể cả khi trang không vẽ mỗi nhịp)
    const h = cx.play(effs[name].e, x, -y, 0); if (!h) return null;
    const s = o.scale || 1; h.setScale(s, s, s);
    if (o.rot) h.setRotation(0, 0, -o.rot);
    if (o.color) h.setAllColor(o.color[0], o.color[1], o.color[2], o.color[3] === undefined ? 255 : o.color[3]);
    if (o.speed) h.setSpeed(o.speed);
    const L = { h, age: 0, move(nx, ny) { h.setLocation(nx, -ny, 0); } };
    live.push(L); return L;
  }
  function stop(L) { if (L && L.h) { try { L.h.stop(); } catch (e) {} } }
  function draw() {
    if (st !== 2) return;
    if (tick < last) { cx.stopAll(); live.length = 0; }   // trận mới (tick về 0)
    let dt = tick - last; if (dt <= 0) dt = 1;   // trận đã đứng (hạ gục xong) → vẫn chạy tiếp theo từng hình vẽ
    last = tick;
    if (!live.length) return;
    cx.update(dt);   // cập nhật TRƯỚC rồi mới bỏ hiệu ứng đã hết (hiệu ứng vừa play chưa 'exists' tới lần cập nhật đầu)
    for (let i = live.length - 1; i >= 0; i--) if (live[i].age++ > 0 && !live[i].h.exists) live.splice(i, 1);
    if (!live.length) return;
    const m = ctx.getTransform(), k = Math.max(1, Math.min(4, Math.hypot(m.a, m.b) || 1)), cw = Math.round(W * k), ch = Math.round(H * k);   // vẽ theo ĐỘ PHÂN GIẢI THẬT của khung (video 3K) — không phóng ảnh nhỏ lên cho mờ
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    gl.viewport(0, 0, cw, ch); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    cx.setProjectionOrthographic(W, H, 1, 4000); cx.setCameraLookAt(W / 2, -H / 2, 2000, W / 2, -H / 2, 0, 0, 1, 0);
    cx.draw();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1; ctx.drawImage(cv, 0, 0, W, H); ctx.restore();
  }
  const dbg = () => ({ effs: Object.fromEntries(Object.entries(effs).map(([k, o]) => [k, { ok: o.ok, bad: o.bad, il: o.e && o.e.isLoaded, np: o.e && o.e.nativeptr }])), st, live: live.length, last, tick, cw: cv && cv.width, ch: cv && cv.height, ex: live.map(L => L.h.exists) });
  return { want, ready, pending, play, stop, draw, dbg };
})();
