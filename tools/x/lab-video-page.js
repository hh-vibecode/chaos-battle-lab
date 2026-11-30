// 🧪 Phần chạy TRONG TRANG GAME của tools/x/lab-video.js (quay clip VFX Lab — anh 30/11: "chia ra từng video giống phần phim").
// Driver đã nạp tools/x/sim-inject.js (đồng hồ ẢO, random có seed) → gọi window.__lvRun(o):
//   o = {a, b (2 meme), warm (giây chạy trước khi ép), force (JS ép trạng thái), stop (JS trả true = dừng quay), max (giây), w, h, fps, vkbps, akbps, up}
// Quay TỪ lúc ép (force) tới khi stop đúng / quá max. Hình: canvas game → khung w×h (cắt giữa, giữ tỉ lệ) → H.264. Tiếng: ghi mọi playSample
//   (giờ phát, độ to, đoạn bắt đầu currentTime, lúc dừng, lặp) rồi trộn offline (OfflineAudioContext) → AAC. Tiến độ: window.__lv = {phase, i, n, err, done, info}.
(function () {
  const RT = { setTimeout: window.setTimeout.bind(window) };
  const sleep = ms => new Promise(r => RT.setTimeout(r, ms));
  const load = src => new Promise((r, j) => { const s = document.createElement('script'); s.src = src; s.onload = r; s.onerror = () => j(new Error('không tải được ' + src)); document.body.appendChild(s); });
  const step = n => { for (let k = 0; k < n; k++) {
    __tm.sort((a, b) => a.at - b.at || a.id - b.id);
    while (__tm.length && __tm[0].at <= __vt) { const t = __tm.shift(); if (t.rep) __tm.push({ ...t, at: t.at + t.rep }); try { t.fn(...t.a); } catch (e) {} }
    const q = [...__raf.values()]; __raf.clear(); for (const cb of q) { try { cb(performance.now()); } catch (e) { (window.__lvErr || (window.__lvErr = [])).push(String(e && e.message || e).slice(0, 200)); } }
    __vt += 1 / 60; } };
  async function pickVideo(W, H, fps, bps) {
    // khung 3K cần H.264 mức 5.x
    for (const codec of (W * H > 2228224 ? ['avc1.640034', 'avc1.640033', 'avc1.4d0034'] : ['avc1.640028', 'avc1.4d0028', 'avc1.42e028'])) for (const hw of ['prefer-software', 'no-preference', 'prefer-hardware']) {
      const c = { codec, width: W, height: H, bitrate: bps, framerate: fps, latencyMode: 'quality', hardwareAcceleration: hw, avc: { format: 'avc' } };
      try { if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch (e) {} }
    return null; }
  async function pickAudio(bps) {
    for (const [codec, mux] of [['mp4a.40.2', 'aac'], ['opus', 'opus']]) { const c = { codec, sampleRate: 48000, numberOfChannels: 2, bitrate: bps };
      try { if ((await AudioEncoder.isConfigSupported(c)).supported) return [c, mux]; } catch (e) {} }
    return [null, null]; }
  // 🔊 ghi tiếng: playSample trả về phần tử Audio → nhớ {giờ, độ to, đoạn bắt đầu, lúc dừng, lặp}
  const LOG = [];
  function hookAudio() {
    const P = HTMLMediaElement.prototype, CT = Object.getOwnPropertyDescriptor(P, 'currentTime'), PA = P.pause;
    Object.defineProperty(P, 'currentTime', { configurable: true, get() { return CT.get.call(this); },
      set(x) { const e = this.__lv; if (e && e.end == null && Math.abs(__vt - e.t) < 0.05) e.off = +x || 0; try { CT.set.call(this, x); } catch (er) {} } });
    P.pause = function () { const e = this.__lv; if (e && e.end == null) e.end = __vt; return PA.call(this); };
    const _ps = playSample;
    playSample = function (key, volume = 1, duration = null, rateMul = 1) {
      const el = _ps.apply(this, arguments); if (!el) return el;
      const loud = volume > 1 ? volume : (typeof _LOUD !== 'undefined' && _LOUD[key]) || 1;
      const e = { key, src: el.src, t: __vt, g: Math.min(1, volume) * loud, off: 0, end: null, rate: el.playbackRate || 1, el }; el.__lv = e; LOG.push(e); return el; };
  }
  async function mix(t0, dur) {
    const SR = 48000, ac = new OfflineAudioContext(2, Math.ceil(dur * SR), SR), cache = {}, miss = [];
    const buf = url => cache[url] || (cache[url] = fetch(url).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).catch(() => null));
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -1; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12; lim.connect(ac.destination);
    let n = 0;
    for (const e of LOG) { const end = (e.end == null ? t0 + dur : e.end) - t0; let R = e.t - t0, off = e.off; if (end <= 0 || R >= dur) continue;
      const b = await buf(e.src); if (!b) { miss.push(e.key); continue; }
      const loop = !!(e.el && e.el.loop);
      if (R < 0) { off += -R * e.rate; R = 0; }   // tiếng bắt đầu trước lúc quay (nhạc nền): vào giữa bài
      if (loop) off = off % b.duration; else if (off >= b.duration) continue;
      const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = e.rate; s.loop = loop; g.gain.value = e.g; s.connect(g); g.connect(lim);
      s.start(R, off); s.stop(Math.min(dur, end)); n++; }
    return { out: await ac.startRendering(), n, miss }; }

  window.__lvRun = async (o) => {
    const st = window.__lv = { phase: 'vào trận', i: 0, n: 0, err: null, done: false, info: null };
    try {
      if (!window.Mp4Muxer) await load('tools/x/vendor/mp4-muxer.js');
      if (!window.VideoEncoder || !window.AudioEncoder) throw new Error('trình duyệt không có WebCodecs');
      __sim.setup(); hookAudio();
      const idx = k => roster.findIndex(c => c.charKey === k); if (idx(o.a) < 0 || idx(o.b) < 0) throw new Error('không thấy meme ' + o.a + ' / ' + o.b);
      picks = [idx(o.a), idx(o.b)];
      document.querySelectorAll('.screen').forEach(el => el.classList.remove('active')); document.getElementById('selectScreen').classList.add('active');
      if (o.cw && typeof ARENA_NORMAL !== 'undefined') ARENA_NORMAL.ss = (o.cw + 0.4) / (ARENA_NORMAL.w * (1 + 30 / 480));   // canvas game rộng ĐÚNG cw điểm ảnh (y như render-match) → 3K nét thật
      if (o.seed) __sim.seed(o.seed);
      goToBattle();
      if (o.seed) { for (let i = 0; i < 40; i++) { step(6); await sleep(15); } __sim.seed(o.seed); }   // y hệt sim.js / S.run → cùng seed ra cùng trận
      else for (let i = 0; i < 80; i++) { step(4); await sleep(20); }   // ảnh / tiếng của 2 meme tải về (giờ thật) trong lúc màn giới thiệu chạy
      startGame('instant');
      if (!o.seed) for (let i = 0, N = Math.round((o.warm || 1) * 60); i < N; i++) { step(1); if (i % 20 === 0) await sleep(0); }
      if (o.force) (0, eval)(o.force);
      const fps = o.fps || 30, W = o.w || 720, H = o.h || 1280, t0 = __vt, maxN = Math.ceil((o.max || 15) * fps);
      const [acfg, amux] = await pickAudio((o.akbps || 128) * 1000); if (!acfg) throw new Error('không nén được tiếng');
      const vcfg = await pickVideo(W, H, fps, (o.vkbps || 3500) * 1000); if (!vcfg) throw new Error('không nén được H.264 ' + W + 'x' + H);
      // ② hình trước (tiếng cần biết độ dài) → giữ khung đã nén trong bộ nhớ, ghép vào muxer sau
      st.phase = 'quay hình'; st.n = maxN;
      const vchunks = []; let encErr = null;
      const venc = new VideoEncoder({ output: (c, m) => vchunks.push([c, m]), error: e => { encErr = String(e); } }); venc.configure(vcfg);
      const fc = document.createElement('canvas'); fc.width = W; fc.height = H; const fg = fc.getContext('2d');
      let i = 0;
      for (; i < maxN; i++) {
        const cv = ctx.canvas, k = Math.max(W / cv.width, H / cv.height), dw = cv.width * k, dh = cv.height * k;
        fg.fillStyle = '#000'; fg.fillRect(0, 0, W, H); fg.drawImage(cv, (W - dw) / 2, (H - dh) / 2, dw, dh);
        const vf = new VideoFrame(fc, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) });
        venc.encode(vf, { keyFrame: i % (fps * 2) === 0 }); vf.close(); st.i = i + 1;
        while (venc.encodeQueueSize > 6) await sleep(2);
        if (encErr) throw new Error(encErr);
        step(Math.floor((i + 1) * 60 / fps) - Math.floor(i * 60 / fps)); if (i % 3 === 2) await sleep(0);   // 60 nhịp game / giây ảo → 50 hình: đếm nhịp chính xác (không chậm hình)
        if (o.stop) { let s = false; try { s = (0, eval)(o.stop); } catch (e) {} if (s) { i++; break; } }
      }
      await venc.flush(); venc.close(); if (encErr) throw new Error(encErr);
      const N = i, dur = N / fps;
      st.phase = 'trộn tiếng'; const mx = await mix(t0, dur);
      const target = new Mp4Muxer.ArrayBufferTarget();
      const muxer = new Mp4Muxer.Muxer({ target, video: { codec: 'avc', width: W, height: H, frameRate: fps }, audio: { codec: amux, numberOfChannels: 2, sampleRate: 48000 }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
      for (const [c, m] of vchunks) muxer.addVideoChunk(c, m);
      const aenc = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: e => { encErr = String(e); } }); aenc.configure(acfg);
      { const ab = mx.out, L = ab.length, CH = 4800, c0 = ab.getChannelData(0), c1 = ab.getChannelData(1);
        for (let p = 0; p < L; p += CH) { const n = Math.min(CH, L - p), d = new Float32Array(n * 2); d.set(c0.subarray(p, p + n), 0); d.set(c1.subarray(p, p + n), n);
          const ad = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(p * 1e6 / 48000), data: d }); aenc.encode(ad); ad.close();
          if (aenc.encodeQueueSize > 20) await sleep(1); } }
      await aenc.flush(); aenc.close(); if (encErr) throw new Error(encErr);
      muxer.finalize();
      const bytes = target.buffer;
      st.phase = 'gửi file';
      const r = await fetch(o.up, { method: 'POST', body: bytes }); if (!r.ok) throw new Error('gửi file lỗi ' + r.status);
      st.info = { w: W, h: H, fps, dur: +dur.toFixed(2), frames: N, bytes: bytes.byteLength, vcodec: vcfg.codec + ' ' + vcfg.hardwareAcceleration, acodec: acfg.codec, sfx: mx.n, miss: mx.miss, errs: (window.__lvErr || []).slice(0, 5) };
      st.phase = 'xong'; st.done = true;
    } catch (e) { st.err = String(e && e.stack || e); st.done = true; }
    return true; };
})();
