require('./an-cua-so.js');   // 🙈 chương trình phụ chạy ẩn, không bật cửa sổ (Windows)
// ✂️ EDIT PHIM CHẠY NGẦM (anh 08/12: "không dùng CapCut, build công cụ đơn giản chạy ngầm, tính năng vừa đủ") — ffmpeg, không giao diện.
//   1 file kịch bản JSON (tools/x/edit/<id>.json) → 1 video: nối các phần đã xuất (film-video.js) · gọt đầu / đuôi chết · chuyển cảnh mượt
//   (xfade + trộn tiếng chồng) · lồng NHẠC NỀN theo đoạn (tự lùi khi có tiếng đánh) · cân âm lượng chuẩn YouTube (-14 LUFS).
//   Windows: ELECTRON_RUN_AS_NODE=1 "D:/Microsoft VS Code/Code.exe" tools/x/edit-phim.js tools/x/edit/fin1full.json [--no-upload] [--keep]
//   Mac: node tools/x/edit-phim.js tools/x/edit/fin1full.json
//   Bản 4K (anh 10/12): xuất từng phần 4K bằng render-cine vào 1 thư mục rồi: node tools/x/edit-phim.js tools/x/edit/fin1full4k.json --src <thư mục> --no-upload
//   Phần nguồn lấy theo video/films.json (bản đang phát trên release), tải về bộ đệm 1 lần (theo mã băm). Nhạc: thư mục MUS (Windows D:/tools/fin-mus, Mac ~/tools/fin-mus).
//   Xong: đẩy lên release "films" đúng id kịch bản (film-release.js, giữ 2 bản) + ghi w/hgt/dur/fps vào films.json. ⚠️ Xuất lại 1 phần bằng film-video.js → chạy lại lệnh này.
// Kịch bản: { id, w, h, fps, parts:[{id, in, out, skip:[[a,b],…], tr:{type:'fade'|'fadeblack'|'fadewhite'|…, d}}]   (skip = bỏ hẳn đoạn giữa phần, giây gốc — vd bỏ 1 shot thừa), music:[{src, from, a:[part,t], b:[part,t], vol, fi, fo}] }
//   t trong a/b = giây GỐC của phần đó (trước khi gọt). tr = chuyển cảnh VÀO phần đó từ phần trước.
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..'), args = process.argv.slice(2), has = k => args.includes(k);
const TL = JSON.parse(fs.readFileSync(path.resolve(args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--src')), 'utf8'));
const WIN = process.platform === 'win32', FF = WIN && fs.existsSync('D:/tools/ffmpeg/ffmpeg.exe') ? 'D:/tools/ffmpeg/ffmpeg.exe' : 'ffmpeg';
const CACHE = WIN ? 'D:/tools/tmp/edit-cache' : path.join(os.homedir(), 'tmp', 'edit-cache'), MUS = process.env.MUS || (WIN ? 'D:/tools/fin-mus' : path.join(os.homedir(), 'tools', 'fin-mus'));
fs.mkdirSync(CACHE, { recursive: true });
const films = JSON.parse(fs.readFileSync(path.join(ROOT, 'video', 'films.json'), 'utf8'));
(async () => {
  // 1) nguồn
  const src = [];
  const SRC = args.includes('--src') ? path.resolve(args[args.indexOf('--src') + 1]) : null;   // --src <thư mục>: lấy <id>.mp4 xuất sẵn ở máy (vd bản 4K render-cine) thay vì bản 720p trên release
  for (const p of TL.parts) { if (SRC && fs.existsSync(path.join(SRC, p.id + '.mp4'))) { src.push(path.join(SRC, p.id + '.mp4')); console.log('📁', p.id, '←', SRC); continue; }
    const v = films[p.id]; if (!v || !v.file) throw new Error('films.json không có ' + p.id);
    const f = path.join(CACHE, `${p.id}-${v.h}.mp4`);
    if (!fs.existsSync(f)) { process.stdout.write(`⬇️  ${p.id}… `); const r = await fetch(v.file); if (!r.ok) throw new Error(p.id + ' tải lỗi ' + r.status); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); console.log('xong'); }
    src.push(f); }
  // 2) thời gian trên dòng phim: phần k bắt đầu ở S[k] (đã trừ chồng chuyển cảnh)
  const RG = TL.parts.map(p => { const r = []; let c = p.in; for (const [a, b] of (p.skip || []).slice().sort((x, y) => x[0] - y[0])) { if (a > c) r.push([c, Math.min(a, p.out)]); c = Math.max(c, b); } if (p.out > c) r.push([c, p.out]); return r; });   // đoạn GIỮ của từng phần
  const L = RG.map(r => r.reduce((s, [a, b]) => s + b - a, 0)), D = TL.parts.map((p, k) => k ? (p.tr ? p.tr.d : 0) : 0), S = [];
  let acc = 0; for (let k = 0; k < L.length; k++) { acc -= D[k]; S.push(acc); acc += L[k]; } const TOTAL = acc;
  const at = ([pid, t]) => { const k = TL.parts.findIndex(p => p.id === pid); if (k < 0) throw new Error('nhạc trỏ phần lạ ' + pid); return S[k] + RG[k].reduce((s, [x, y]) => s + Math.max(0, Math.min(t, y) - x), 0); };
  // 3) đồ thị lọc
  const W = TL.w || 1280, H = TL.h || 720, FPS = TL.fps || 30, g = [], N = src.length;
  TL.parts.forEach((p, k) => {
    const r = RG[k], n = r.length, vf = `fps=${FPS},scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2,setsar=1,format=yuv420p`;
    if (n === 1) { g.push(`[${k}:v]trim=${r[0][0]}:${r[0][1]},setpts=PTS-STARTPTS,${vf}[v${k}]`); g.push(`[${k}:a]atrim=${r[0][0]}:${r[0][1]},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo[ar${k}]`); }
    else {   // có skip: cắt từng đoạn giữ rồi nối cứng (vệt tiếng 20 ms 2 mép cắt cho khỏi lụp bụp)
      g.push(`[${k}:v]split=${n}${r.map((_, i) => `[vs${k}_${i}]`).join('')}`); g.push(`[${k}:a]asplit=${n}${r.map((_, i) => `[as${k}_${i}]`).join('')}`);
      r.forEach(([a, b], i) => { g.push(`[vs${k}_${i}]trim=${a}:${b},setpts=PTS-STARTPTS,${vf}[vc${k}_${i}]`);
        g.push(`[as${k}_${i}]atrim=${a}:${b},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo${i ? ',afade=t=in:d=0.02' : ''}${i < n - 1 ? `,afade=t=out:st=${(b - a - 0.02).toFixed(3)}:d=0.02` : ''}[ac${k}_${i}]`); });
      g.push(`${r.map((_, i) => `[vc${k}_${i}]`).join('')}concat=n=${n}:v=1:a=0,settb=1/${FPS},setpts=N/${FPS}/TB[v${k}]`); g.push(`${r.map((_, i) => `[ac${k}_${i}]`).join('')}concat=n=${n}:v=0:a=1[ar${k}]`); }
    g.push(`[ar${k}]loudnorm=I=-16:TP=-2:LRA=15[a${k}]`); });   // cân từng phần trước (lệch tới 4 dB)
  let vl = 'v0', al = 'a0', len = L[0];
  for (let k = 1; k < N; k++) { const d = D[k], ty = (TL.parts[k].tr && TL.parts[k].tr.type) || 'fade';
    if (d > 0) { g.push(`[${vl}][v${k}]xfade=transition=${ty}:duration=${d}:offset=${(len - d).toFixed(3)}[vx${k}]`); g.push(`[${al}][a${k}]acrossfade=d=${d}:c1=tri:c2=tri[ax${k}]`); }
    else { g.push(`[${vl}][v${k}]concat=n=2:v=1:a=0[vx${k}]`); g.push(`[${al}][a${k}]concat=n=2:v=0:a=1[ax${k}]`); }
    vl = `vx${k}`; al = `ax${k}`; len += L[k] - d; }
  const mus = (TL.music || []), mi = [];
  mus.forEach((m, j) => { const a = at(m.a), b = at(m.b), dur = b - a, fi = m.fi ?? 1, fo = m.fo ?? 1.5;
    mi.push(`-ss`, String(m.from || 0), `-t`, String(dur.toFixed(3)), `-i`, path.join(MUS, m.src));
    g.push(`[${N + j}:a]aformat=sample_rates=48000:channel_layouts=stereo,asetpts=PTS-STARTPTS,afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, dur - fo).toFixed(3)}:d=${fo},volume=${m.vol ?? 0.3},adelay=${Math.round(a * 1000)}|${Math.round(a * 1000)},apad=whole_dur=${TOTAL.toFixed(3)}[m${j}]`); });
  let aout = al;
  if (mus.length) {
    g.push(`${mus.map((_, j) => `[m${j}]`).join('')}amix=inputs=${mus.length}:normalize=0:duration=longest[mm]`);
    g.push(`[${al}]asplit=2[fa][fs]`);
    g.push(`[mm][fs]sidechaincompress=threshold=0.04:ratio=5:attack=12:release=380:makeup=1[md]`);   // nhạc LÙI khi phim có tiếng (đánh, nổ, tiếng meme)
    g.push(`[fa][md]amix=inputs=2:normalize=0:duration=first[mx]`); aout = 'mx'; }
  g.push(`[${aout}]loudnorm=I=-14:TP=-1:LRA=11,aresample=48000[aout]`);
  const OUT = path.join(ROOT, 'out', TL.id + '.mp4'); fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const cmd = ['-y', '-v', 'error', '-stats', ...src.flatMap(f => ['-i', f]), ...mi, '-filter_complex', g.join(';'), '-map', `[${vl}]`, '-map', '[aout]',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', TOTAL.toFixed(3), OUT];
  console.log(`🎬 ${TL.id}: ${N} phần · ${mus.length} đoạn nhạc · dài ${TOTAL.toFixed(1)}s`);
  const r = spawnSync(FF, cmd, { stdio: 'inherit' }); if (r.status !== 0) throw new Error('ffmpeg lỗi ' + r.status);
  console.log('✅', path.relative(ROOT, OUT));
  if (has('--no-upload')) return;
  const V = path.join(ROOT, 'video', TL.id + '.mp4'); fs.copyFileSync(OUT, V);
  const url = await require('./film-release.js').publish(TL.id, V, { keep: false });
  const I = JSON.parse(fs.readFileSync(path.join(ROOT, 'video', 'films.json'), 'utf8')); Object.assign(I[TL.id], { w: W, hgt: H, dur: +TOTAL.toFixed(2), fps: FPS });
  fs.writeFileSync(path.join(ROOT, 'video', 'films.json'), JSON.stringify(I, null, 1) + '\n');
  if (!has('--keep')) fs.rmSync(OUT, { force: true });
  console.log('☁️ ', url);
})().catch(e => { console.error('❌', e.message); process.exit(1); });
