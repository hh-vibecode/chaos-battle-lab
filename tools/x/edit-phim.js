// ✂️ EDIT PHIM CHẠY NGẦM (anh 08/12: "không dùng CapCut, build công cụ đơn giản chạy ngầm, tính năng vừa đủ") — ffmpeg, không giao diện.
//   1 file kịch bản JSON (tools/x/edit/<id>.json) → 1 video: nối các phần đã xuất (film-video.js) · gọt đầu / đuôi chết · chuyển cảnh mượt
//   (xfade + trộn tiếng chồng) · lồng NHẠC NỀN theo đoạn (tự lùi khi có tiếng đánh) · cân âm lượng chuẩn YouTube (-14 LUFS).
//   Windows: ELECTRON_RUN_AS_NODE=1 "D:/Microsoft VS Code/Code.exe" tools/x/edit-phim.js tools/x/edit/fin1full.json [--no-upload] [--keep]
//   Mac: node tools/x/edit-phim.js tools/x/edit/fin1full.json
//   Phần nguồn lấy theo video/films.json (bản đang phát trên release), tải về bộ đệm 1 lần (theo mã băm). Nhạc: thư mục MUS (Windows D:/tools/fin-mus, Mac ~/tools/fin-mus).
//   Xong: đẩy lên release "films" đúng id kịch bản (film-release.js, giữ 2 bản) + ghi w/hgt/dur/fps vào films.json. ⚠️ Xuất lại 1 phần bằng film-video.js → chạy lại lệnh này.
// Kịch bản: { id, w, h, fps, parts:[{id, in, out, tr:{type:'fade'|'fadeblack'|'fadewhite'|…, d}}], music:[{src, from, a:[part,t], b:[part,t], vol, fi, fo}] }
//   t trong a/b = giây GỐC của phần đó (trước khi gọt). tr = chuyển cảnh VÀO phần đó từ phần trước.
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..'), args = process.argv.slice(2), has = k => args.includes(k);
const TL = JSON.parse(fs.readFileSync(path.resolve(args.find(a => !a.startsWith('--'))), 'utf8'));
const WIN = process.platform === 'win32', FF = WIN && fs.existsSync('D:/tools/ffmpeg/ffmpeg.exe') ? 'D:/tools/ffmpeg/ffmpeg.exe' : 'ffmpeg';
const CACHE = WIN ? 'D:/tools/tmp/edit-cache' : path.join(os.homedir(), 'tmp', 'edit-cache'), MUS = process.env.MUS || (WIN ? 'D:/tools/fin-mus' : path.join(os.homedir(), 'tools', 'fin-mus'));
fs.mkdirSync(CACHE, { recursive: true });
const films = JSON.parse(fs.readFileSync(path.join(ROOT, 'video', 'films.json'), 'utf8'));
(async () => {
  // 1) nguồn
  const src = [];
  for (const p of TL.parts) { const v = films[p.id]; if (!v || !v.file) throw new Error('films.json không có ' + p.id);
    const f = path.join(CACHE, `${p.id}-${v.h}.mp4`);
    if (!fs.existsSync(f)) { process.stdout.write(`⬇️  ${p.id}… `); const r = await fetch(v.file); if (!r.ok) throw new Error(p.id + ' tải lỗi ' + r.status); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); console.log('xong'); }
    src.push(f); }
  // 2) thời gian trên dòng phim: phần k bắt đầu ở S[k] (đã trừ chồng chuyển cảnh)
  const L = TL.parts.map(p => p.out - p.in), D = TL.parts.map((p, k) => k ? (p.tr ? p.tr.d : 0) : 0), S = [];
  let acc = 0; for (let k = 0; k < L.length; k++) { acc -= D[k]; S.push(acc); acc += L[k]; } const TOTAL = acc;
  const at = ([pid, t]) => { const k = TL.parts.findIndex(p => p.id === pid); if (k < 0) throw new Error('nhạc trỏ phần lạ ' + pid); return S[k] + (t - TL.parts[k].in); };
  // 3) đồ thị lọc
  const W = TL.w || 1280, H = TL.h || 720, FPS = TL.fps || 30, g = [], N = src.length;
  TL.parts.forEach((p, k) => {
    g.push(`[${k}:v]trim=${p.in}:${p.out},setpts=PTS-STARTPTS,fps=${FPS},scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2,setsar=1,format=yuv420p[v${k}]`);
    g.push(`[${k}:a]atrim=${p.in}:${p.out},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-16:TP=-2:LRA=15[a${k}]`); });   // cân từng phần trước (lệch tới 4 dB)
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
