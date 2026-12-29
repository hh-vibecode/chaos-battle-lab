require('./an-cua-so.js');   // 🙈 chương trình phụ chạy ẩn, không bật cửa sổ (Windows)
// 🎯 LÕI GIẢ LẬP TRẬN DÙNG CHUNG (03/12/2026) — render-match.js (quay + --sim) và tools/x/sim.js (dò seed nhanh) chạy CÙNG 1 đoạn mã này
//   → cùng seed ra cùng trận ở cả 2 công cụ. Trước đây sim.js có bản riêng (không giả lập tiếng, chạy nhiều trận trên 1 trang, khác khổ khung)
//   nên ra trận khác máy quay (Meowl, meme nhạc). SỬA Ở ĐÂY = sửa cho cả 2; đừng chép lại vào từng công cụ.
// Các hàm PAGE_* / STEP / RESULT chạy TRONG TRANG (playwright: pg.evaluate(fn, arg) · CDP thô: `(${fn})(${JSON.stringify(arg)})`) — không dùng biến ngoài.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');

const MIME = { '.wasm': 'application/wasm', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.mp4': 'video/mp4', '.webm': 'video/webm' };

// ⏱️ độ dài THẬT của mọi file tiếng (ffprobe, lưu cache tools/.audio-dur.json) — để tiếng trong trang chạy theo đồng hồ ảo, hết bài đúng lúc
function audioDurations(ROOT) {
  const cf = path.join(ROOT, 'tools', '.audio-dur.json'); let c = {}; try { c = JSON.parse(fs.readFileSync(cf, 'utf8')); } catch (e) {}
  const dir = path.join(ROOT, 'assets/audio'), out = {}; let dirty = false;
  for (const f of fs.readdirSync(dir)) { if (!/\.(mp3|ogg|wav)$/.test(f)) continue; const fp = path.join(dir, f), m = fs.statSync(fp).mtimeMs, k = 'assets/audio/' + f;
    if (!c[k] || c[k].m !== m) { let d = 0; try { d = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fp]).toString().trim(); } catch (e) {} c[k] = { m, d }; dirty = true; }
    out['/' + k] = c[k].d; }
  if (dirty) fs.writeFileSync(cf, JSON.stringify(c)); return out;
}

// 📡 Morse Cat nhớ câu đã gõ giữa các VIDEO (anh 24/11): trang nào cũng nạp cùng 1 trí nhớ (chạy thử = quay thật)
const MC_SAID_F = path.join(__dirname, 'morse-said.json');
const mcSaid = () => fs.existsSync(MC_SAID_F) ? fs.readFileSync(MC_SAID_F, 'utf8') : null;

// khung 9:16 trên màn 1920×1080 rộng ~559px CSS → dpr cho ra đúng cw pixel
const VIEW = cw => ({ width: 1920, height: 1080, deviceScaleFactor: cw / 559 });

// chọn 2 meme (hoặc 2vs2 / Last One Standing) → màn chờ trận
const PAGE_PICK = ({ A, B, cw, DUO, TA, TB, FFA, TEAM }) => { const n = k => roster.findIndex(c => c.charKey === k);
    ARENA_NORMAL.ss = (cw + 0.4) / (ARENA_NORMAL.w * (1 + 30 / 480));   // canvas cam-mode Solo rộng đúng cw pixel
    if (FFA) { const idx = FFA.map(n); if (idx.some(i => i < 0)) throw new Error('không thấy nhân vật: ' + FFA.join(','));
      window.__ffaIdx = idx; _ffa3PickedIdxs = idx.slice(); ffa3Start(); return; }   // 🏆 LAST ONE STANDING: màn PRESS TO START
    if (DUO) { const idx = [...TA, ...TB].map(n); if (idx.some(i => i < 0)) throw new Error('không thấy nhân vật: ' + [...TA, ...TB].join(','));
      window.__duoIdx = idx; _duoTeamA = TA.length; _duoPickedIdxs = idx.slice(); duoStart(); /* ⚖️ đội lệch 1vs2 / 2vs1: _duoTeamA = số người đội trái */ return; }   // 👥 2vs2: màn PRESS TO START của duo
    if (n(A) < 0 || n(B) < 0) throw new Error('không thấy nhân vật ' + A + ' / ' + B);
    picks = [n(A), n(B)];
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active')); document.getElementById('selectScreen').classList.add('active');
    goToBattle();
    if (TEAM) { const idx = TEAM.map(t => t.map(n)); if (idx.flat().some(i => i < 0)) throw new Error('không thấy nhân vật: ' + TEAM.flat().join(','));   // 👥 TEAM BATTLE 3vs3 (anh 06/12): thua thì con kế ra, con thắng giữ máu
      tbState = { names: ['Team 1', 'Team 2'], rosters: idx.map(t => t.map(i => ({ rosterIdx: i, name: roster[i].name, avatarUrl: roster[i].avatarUrl, charKey: roster[i].charKey }))), activeIdx: [0, 0] };
      tbBattleCtx = {}; window.__team = true; picks = [idx[0][0], idx[1][0]]; } };

// 🎼 giải mã sẵn nhạc của 4 con nhạc (Mosquito/Piano/Guitar/Bongo) để máy dò nhịp đọc được phổ theo đồng hồ ảo
const PAGE_MUSIC = async ({ DURS }) => {
    window.__DURS = DURS; window.__pcm = {};
    const MUS = new Set(['mosquitoviolin', 'pianocat', 'electricguitarcat', 'bongocat']);
    if ((window.__duoIdx || window.__ffaIdx || picks).some(i => MUS.has(roster[i] && roster[i].charKey))) { const keys = [...MOSQUITO_SONGS, ...PIANO_SONGS, ...GUITAR_SONGS, ...BONGO_SONGS];
      for (const k of keys) { const a = AUDIO_SAMPLES[k]; if (!a) continue; const u = new URL(a.src, location.href).pathname; try { const buf = await (await fetch(u)).arrayBuffer(); const ab = await AC.decodeAudioData(buf); const d = new Float32Array(ab.length); for (let c = 0; c < ab.numberOfChannels; c++) { const x = ab.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] += x[i] / ab.numberOfChannels; } __pcm[u] = { d, sr: ab.sampleRate }; } catch (e) {} } }
  };

// đồng hồ ảo + random có seed + tiếng chạy theo đồng hồ ảo → bấm START
const PAGE_START = seed => {
    let s = seed >>> 0; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    window.__vt = 0; const p0 = performance.now(), d0 = Date.now(); performance.now = () => p0 + __vt * 1000; Date.now = () => d0 + Math.round(__vt * 1000);
    window.__raf = new Map(); let rid = 0; window.requestAnimationFrame = cb => { __raf.set(++rid, cb); return rid; }; window.cancelAnimationFrame = i => { __raf.delete(i); };
    window.__tm = []; let tid = 1e6;
    window.setTimeout = (fn, ms, ...a) => { const id = ++tid; __tm.push({ id, at: __vt + (+ms || 0) / 1000, fn, a }); return id; };
    window.setInterval = (fn, ms, ...a) => { const id = ++tid; __tm.push({ id, at: __vt + Math.max(16, +ms || 0) / 1000, fn, a, rep: Math.max(16, +ms || 0) / 1000 }); return id; };
    window.clearTimeout = window.clearInterval = id => { const i = __tm.findIndex(t => t.id === id); if (i >= 0) __tm.splice(i, 1); };
    const rev = {}; for (const k in AUDIO_SAMPLES) { try { rev[new URL(AUDIO_SAMPLES[k].src, location.href).pathname] = k; } catch (e) {} }
    // 🎵 TIẾNG CHẠY THEO ĐỒNG HỒ ẢO: không phát thật (giờ thật chạy nhanh hơn hình ~4× → bài hết sớm, bài sau chồng lên).
    //    Vị trí phát / paused / ended / currentTime đều tính theo __vt; hết bài thì tự bắn sự kiện 'ended' đúng lúc (xem STEP).
    window.__aud = []; window.__vplay = new Set(); let aid = 0, nextLoud = 1; const P = HTMLMediaElement.prototype;
    const pathOf = el => { try { return new URL(el.currentSrc || el.src, location.href).pathname; } catch (e) { return ''; } };
    const durOf = el => { const d = __DURS[pathOf(el)]; return d > 0 ? d : (isFinite(el.duration) ? el.duration : 0); };
    const CT = Object.getOwnPropertyDescriptor(P, 'currentTime'), PA = Object.getOwnPropertyDescriptor(P, 'paused'), EN = Object.getOwnPropertyDescriptor(P, 'ended');
    window.__vpos = el => { const v = el.__v; if (!v) return CT.get.call(el); if (!v.on) return v.p0; let p = v.p0 + (__vt - v.t0) * (el.playbackRate || 1); const d = durOf(el); if (el.loop && d > 0) p %= d; else if (d > 0) p = Math.min(p, d); return p; };
    Object.defineProperty(P, 'currentTime', { configurable: true, get() { return __vpos(this); }, set(x) { if (this.__v) { this.__v.p0 = +x || 0; this.__v.t0 = __vt; this.__v.end = false; } else { try { CT.set.call(this, x); } catch (e) {} } } });
    Object.defineProperty(P, 'paused', { configurable: true, get() { return this.__v ? !this.__v.on : PA.get.call(this); } });
    Object.defineProperty(P, 'ended', { configurable: true, get() { return this.__v ? !!this.__v.end : EN.get.call(this); } });
    const _ps = playSample; playSample = function (key, volume = 1) { nextLoud = volume > 1 ? volume : ((typeof _LOUD !== 'undefined' && _LOUD[key]) || 1); try { return _ps.apply(this, arguments); } finally { nextLoud = 1; } };
    // 🔊 (11/12) giọng ưu tiên (playPrioritySample: hô tên chiêu…) cũng mang hệ số >1 — trước đây máy quay bỏ mất (clone.volume kẹp 1) → giọng hô trong video bé hơn trong game
    if (typeof playPrioritySample === 'function') { const _pp = playPrioritySample; playPrioritySample = function (key, volume = 1) { nextLoud = volume > 1 ? volume : 1; try { return _pp.apply(this, arguments); } finally { nextLoud = 1; } }; }
    // 🔉 (12/12) tiếng ưu tiên DÌM các tiếng khác (_duckMix trong game) → ghi mốc dìm để máy trộn tiếng làm y vậy
    if (typeof _duckMix === 'function') { const _dm = _duckMix; _duckMix = function (sec) { __aud.push({ ev: 'duck', t: __vt, dur: +sec || 0 }); return _dm.apply(this, arguments); }; }
    P.play = function () { try { if (!this.__id) this.__id = ++aid; const p = pathOf(this), k = rev[p] || null;
      const p0 = this.__v ? (this.__v.end ? 0 : __vpos(this)) : (CT.get.call(this) || 0);
      this.__v = { on: true, p0, t0: __vt, end: false }; __vplay.add(this);
      let mus = false; try { mus = _sndMusicPlaying(); } catch (e) {}
      __aud.push({ id: this.__id, ev: 'play', t: __vt, path: p, key: k, vol: this.volume, rate: this.playbackRate || 1, loop: !!this.loop, ct: p0, loud: nextLoud, duck: mus && !SND_NO_DUCK.has(k) ? SND_SFX_DUCK : 1 }); } catch (e) {}
      return Promise.resolve(); };
    P.pause = function () { try { if (this.__v && this.__v.on) { this.__v.p0 = __vpos(this); this.__v.on = false; __vplay.delete(this); __aud.push({ id: this.__id, ev: 'pause', t: __vt }); } } catch (e) {} };
    window.__vEnded = () => { for (const el of [...__vplay]) { const v = el.__v; if (!v || !v.on || el.loop) continue; const d = durOf(el); if (d > 0 && __vpos(el) >= d - 1e-6) { v.p0 = d; v.on = false; v.end = true; __vplay.delete(el); __aud.push({ id: el.__id, ev: 'pause', t: __vt }); try { el.dispatchEvent(new Event('ended')); } catch (e) {} } } };
    // 🎼 máy dò nhịp (AnalyserNode) của 4 con nhạc: tính phổ THẲNG từ file nhạc đã giải mã, đúng vị trí ảo đang phát
    const oCM = AudioContext.prototype.createMediaElementSource; AudioContext.prototype.createMediaElementSource = function (el) { const n = oCM.call(this, el); n.__el = el; return n; };
    const oCo = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...r) { if (this.__el && d instanceof AnalyserNode) d.__el = this.__el; return oCo.call(this, d, ...r); };
    const fftRe = n => { const re = new Float64Array(n), im = new Float64Array(n); return { re, im }; };
    function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
      for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const ur = re[i + k], ui = im[i + k], xr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, xi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr; re[i + k] = ur + xr; im[i + k] = ui + xi; re[i + k + len / 2] = ur - xr; im[i + k + len / 2] = ui - xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } }
    AnalyserNode.prototype.getByteFrequencyData = function (arr) { const el = this.__el, pcm = el && __pcm[pathOf(el)]; if (!pcm || !el.__v || !el.__v.on) { arr.fill(0); return; }
      const N = this.fftSize, sr = pcm.sr, end = Math.floor(__vpos(el) * sr), { re, im } = this.__f || (this.__f = fftRe(N)), sm = this.__sm || (this.__sm = new Float64Array(N / 2)), g = el.volume;
      for (let i = 0; i < N; i++) { const k = end - N + i, w = 0.42 - 0.5 * Math.cos(2 * Math.PI * i / N) + 0.08 * Math.cos(4 * Math.PI * i / N); re[i] = (k >= 0 && k < pcm.d.length ? pcm.d[k] * g : 0) * w; im[i] = 0; }
      fft(re, im); const tau = this.smoothingTimeConstant, mn = this.minDecibels, mx = this.maxDecibels;
      for (let i = 0; i < arr.length && i < N / 2; i++) { const mag = Math.hypot(re[i], im[i]) / N; sm[i] = tau * sm[i] + (1 - tau) * mag; const db = 20 * Math.log10(sm[i] || 1e-12); arr[i] = Math.max(0, Math.min(255, Math.round(255 * (db - mn) / (mx - mn)))); } };
    if (window.__team) { const _la = loadAvatars; window.__loading = 0; loadAvatars = cb => { __loading++; _la(() => { __loading--; cb(); }); }; }   // 👥 thay quân: nạp ảnh xong mới chạy tiếp đồng hồ ảo (STEP chờ) → cùng seed ra cùng trận
    if (window.__ffaIdx) ffa3ActuallyStart(); else if (window.__duoIdx) duoActuallyStart(); else startGame('instant');   // = bấm ▶ START
    if (window.__team) tbWatchForMatchEnd();
  };

// chạy n khung (60 tick/s); true = trận đã xong (koTimer tới stopAt) hoặc vòng lặp game dừng
const STEP = ({ n, FPS, stopAt, DOMAIN }) => {
  for (let k = 0; k < n; k++) {
    if (DOMAIN != null) { const st = fighters.find(f => f.type === 'stalincat');   // ☭ liềm lượn dần về phía búa → domain mở đúng giây DOMAIN (chép từ render-duo)
      if (st && !st._slDomainUsed && __vt >= DOMAIN - 1.3 && __vt < DOMAIN + 2) { const ap = apples.find(a => a._stalinSickle && a.owner === st);
        if (ap && st._slHammerState !== 'held') { const dx = st._slHammerX - ap.x, dy = st._slHammerY - ap.y, d = Math.hypot(dx, dy) || 1;
          const sp = Math.hypot(ap.vx, ap.vy) || 4, left = Math.max(0.08, DOMAIN - __vt) * 60 * GAME_SPEED * TIME_SCALE;
          const v = Math.min(9, Math.max(sp, d / left)), turn = __vt >= DOMAIN - 0.35 ? 1 : 0.18; ap.vx += (dx / d * v - ap.vx) * turn; ap.vy += (dy / d * v - ap.vy) * turn; } }
      if (st && st._slDomainUsed && window.__dom == null) window.__dom = __vt; }
    if (window.__loading) return null;   // 👥 Team Battle đang nạp ảnh quân mới → chờ (null = chưa chạy khung nào, gọi lại sau)
    if (typeof EFK !== 'undefined' && EFK.pending()) return null;   // 🎆 hiệu ứng Effekseer đang nạp → chờ nạp xong (không thì video thiếu hiệu ứng)
    __vEnded();
    __tm.sort((a, b) => a.at - b.at || a.id - b.id);
    while (__tm.length && __tm[0].at <= __vt) { const t = __tm.shift(); if (t.rep) __tm.push({ ...t, at: t.at + t.rep }); try { t.fn(...t.a); } catch (e) {} }
    const q = [...__raf.values()]; __raf.clear(); for (const cb of q) cb(performance.now());
    __vt += 1 / FPS;
    if (window.__loading) return null;   // 👥 vừa bắt đầu nạp quân mới trong khung này → chưa xét hết trận
    const tbMid = window.__team && tbState && (() => { const d0 = fighters.filter(f => f.team === 0).every(f => f.dead), lt = d0 ? 0 : 1; return tbState.activeIdx[lt] + 1 < tbState.rosters[lt].length; })();   // 👥 quân giữa chừng ngã: chưa hết trận
    if (!__raf.size || (!tbMid && (loop._koTimer || 0) >= stopAt)) return true;
  }
  return false;
};

const RESULT = () => ({ t: __vt, tb: window.__team ? tbState.activeIdx.slice() : undefined, win: window.__team ? (() => { const a = fighters.some(f => f.team === 0 && !f.dead), b = fighters.some(f => f.team === 1 && !f.dead); return a && !b ? 'a' : b && !a ? 'b' : null; })() : koWinner ? (window.__ffaIdx ? koWinner.type : window.__duoIdx ? (koWinner.team === 0 ? 'a' : 'b') : (koWinner.slotIdx === 0 ? 'a' : 'b')) : null, over: !!loop._koTimer, dom: window.__dom == null ? null : window.__dom,
  wk: koWinner ? (() => { const T = window.__ffaIdx ? [koWinner] : fighters.filter(f => f.team === koWinner.team); return T.reduce((s, f) => s + Math.max(0, f.dead ? 0 : f.hp), 0) / T.reduce((s, f) => s + f.maxHp, 0); })() : null,
  hp: fighters.map(f => [f.type, Math.max(0, Math.round(f.hp)), f.maxHp]), far: typeof bhFarEat !== 'undefined' ? bhFarEat : 0, dir: typeof __director === 'function' ? __director() : '' });

// máy chủ tĩnh cổng ngẫu nhiên (không để tiến trình ngầm sau khi xong)
function serveRoot(ROOT) {
  const http = require('http');
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])).replace(/[\\/]$/, '/index.html');   // [\\/]: tren Windows path.join de lai dau \ cuoi
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
  return new Promise(res => srv.listen(0, '127.0.0.1', () => res(srv)));
}

// ⚡ tắt phần NHÌN lúc dò seed (sim.js 1vs1 + render-match --sim 2vs2; 29/12: vẽ dồn 240 khung / nhịp làm tràn bộ nhớ, tab sập)
const VFX_OFF = `if(window.VfxGL){ const V=VfxGL; V.shader=()=>null; V.drawAura=(c,img,o)=>{ if(img&&o&&o.dyn==null&&!img._vfxId) img._vfxId=Math.random().toString(36).slice(2); return true; };
    if(V.fx) for(const k of ['shockwave','motionBlur','twist','adjust']) if(V.fx[k]) V.fx[k]=()=>null; }
    if(typeof _rgCanvas==='function'){ const c=Object.assign(_rgCanvas(960,700),{_ucv:true}); if(typeof _ukFrame==='function') _ukFrame=()=>c; if(typeof _urFrame==='function') _urFrame=()=>c; }`;
const DRAW_OFF = `for(const k of ['drawImage','fill','stroke','fillRect','strokeRect','fillText','strokeText','putImageData']) ctx[k]=()=>{}; ${VFX_OFF} 1`;
module.exports = { VFX_OFF, DRAW_OFF, MIME, audioDurations, MC_SAID_F, mcSaid, VIEW, PAGE_PICK, PAGE_MUSIC, PAGE_START, STEP, RESULT, serveRoot };
