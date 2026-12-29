require('./an-cua-so.js');   // 🙈 chương trình phụ chạy ẩn, không bật cửa sổ (Windows)
// 🎬 KLING 4.5 qua fal.ai (anh 17/12) — Claude tự tạo clip AI. Câu lệnh viết theo skill `kling-prompt`.
// ⛔ TỐN TIỀN THẬT: không có --go thì CHỈ in giá. HỎI ANH + báo số tiền trước MỖI lần thêm --go.
//   node tools/x/kling.js --check                                   -> thử key + xem giá hiện tại (miễn phí)
//   node tools/x/kling.js --start a.png [--end b.png] --prompt "…" | --prompt-file p.txt --dur 12 --out out/kling/x.mp4 [--go]
//        mặc định NHÁP 480p; --hd = 1080p thẳng
//   node tools/x/kling.js --refs a.png,b.png,… --prompt-file p.txt --dur 12 --out x.mp4 [--v4] [--go]   -> KLING 4 nhận ẢNH MẪU (tối đa 10, trong câu lệnh gọi @Image1, @Image2…), AI tự chọn góc máy.
//        mặc định bản Flash 720p $0.094/s (3–20s); --v4 = Kling 4 đầy đủ 720p $0.157/s (3–30s). Không có nháp 480p, không có lượt free.
//   node tools/x/kling.js --noi-tu truoc.mp4 --end b.png --prompt "…" --dur 4 --out out/kling/y.mp4 [--go]   -> (anh 18/12) NỐI TIẾP cảnh trước:
//        máy soi 0.8s cuối clip trước, lấy khung RÕ NÉT nhất (ưu tiên khung muộn), phóng nét Real-ESRGAN anime → làm khung đầu (lưu <out>-dau.png, xem được trước khi tốn tiền),
//        [--noi-tai 8.5] = lấy khung quanh giây đó thay vì cuối clip (anh 18/12: lấy khung cuối CÓ NHÂN VẬT, không lấy khung trắng xoá / khói)
//        tự thêm câu "nối tiếp trực tiếp cảnh trước" vào đầu câu lệnh, in GIÂY CẮT clip trước để lúc ghép khớp đúng khung. Kling 4.5 trên fal KHÔNG có nút kéo dài video → nối bằng khung cuối.
//   node tools/x/kling.js --from-draft <draft_id> --out x.mp4 [--go] -> nâng nháp lên 1080p (số giây lấy trong sổ, hoặc --dur)
//   node tools/x/kling.js --resume <request_id> --out x.mp4         -> lấy lại clip ĐÃ TRẢ TIỀN (mất mạng / tắt máy giữa chừng), không tạo mới
//   node tools/x/kling.js --log                                     -> sổ các lần tạo + tổng tiền
// 💰 Giám sát chi phí (anh 17/12): mỗi lần chạy đều in ĐÃ TIÊU THÁNG NÀY / $20 (gói Starter). Chặn: quá $3 / lần (--max <số tiền>) ·
//    quá $20 / tháng (--thang <mức mới>) · đang có clip chưa xong (mỗi lúc CHỈ 1 clip; --resume cho xong, hoặc --bo <request_id> nếu clip đó hỏng).
// 🎁 Lượt FREE (HappyWan / Nano Banana 3) KHÔNG dùng được qua API, chỉ bấm trên web Playground / Sandbox (fal.ai/docs/documentation/model-apis/sandbox).
// Khoá: Windows D:\tools\fal-key.txt · Mac ~/.config/chaos-battle-lab/fal-key.txt (1 dòng). KHÔNG in, KHÔNG commit.
// Sổ: out/kling-log.json (gitignore, riêng từng máy) — ghi NGAY lúc gửi, trước khi chờ kết quả.
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..', '..'), LOG = path.join(ROOT, 'out', 'kling-log.json');
const I2V = 'kling/v4.5-preview/image-to-video', D2V = 'kling/v4.5-preview/draft-to-video';
const R2V = { 'flash 720p': 'kling/v4/flash/reference-to-video', 'v4 720p': 'kling/v4/reference-to-video' };
const USD = { '480p': 0.049, '1080p': 0.197, 'flash 720p': 0.094, 'v4 720p': 0.157 };   // $/giây, fal.ai 17/12/2026 — soát lại bằng --check
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };

const argv = process.argv.slice(2), has = k => argv.includes('--' + k);
const opt = k => { const i = argv.indexOf('--' + k); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : null; };
const die = m => { console.log('❌ ' + m); process.exit(2); };
const money = n => '$' + n.toFixed(2), sleep = ms => new Promise(r => setTimeout(r, ms));
const gioVN = t => new Date(t + 7 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');

const readLog = () => { try { return JSON.parse(fs.readFileSync(LOG, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return []; throw e; } };
function saveLog(row) {
  const all = readLog(), i = all.findIndex(x => x.request_id === row.request_id);
  if (i >= 0) all[i] = { ...all[i], ...row }; else all.push(row);
  fs.mkdirSync(path.dirname(LOG), { recursive: true }); fs.writeFileSync(LOG, JSON.stringify(all, null, 1));
}

const NGAN_SACH = 20;   // $ / tháng = credit gói Starter
const thangNay = () => { const m = gioVN(Date.now()).slice(0, 7); return readLog().filter(x => x.ngay.startsWith(m)).reduce((t, x) => t + x.usd, 0); };
const baoTien = () => console.log(`💰 đã tiêu tháng này (theo sổ máy này): ${money(thangNay())} / ${money(NGAN_SACH)}`);

function key() {
  const f = ['D:/tools/fal-key.txt', path.join(os.homedir(), '.config/chaos-battle-lab/fal-key.txt')].find(x => fs.existsSync(x));
  const k = f && fs.readFileSync(f, 'utf8').trim();
  return k || die('thiếu file khoá fal (D:\\tools\\fal-key.txt · Mac ~/.config/chaos-battle-lab/fal-key.txt)');
}
async function call(url, method = 'GET', body = null) {
  const r = await fetch(url, { method, headers: { Authorization: 'Key ' + key(), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body) });
  const tx = await r.text();
  if (!r.ok) { const e = new Error(`${r.status} ${tx.slice(0, 500)}`); e.status = r.status; throw e; }
  return JSON.parse(tx);
}

function image(f) {
  const mime = MIME[path.extname(f).toLowerCase()];
  if (!fs.existsSync(f)) die('không thấy ảnh ' + f);
  if (!mime) die('ảnh phải là png / jpg / webp: ' + f);
  const b = fs.readFileSync(f);
  if (b.length > 20 * 1024 ** 2) die('ảnh quá 20 MB, nén lại: ' + f);
  return `data:${mime};base64,${b.toString('base64')}`;
}

// 🔗 NỐI TIẾP: khung cuối rõ nét của clip trước → ảnh đầu clip mới
const { execFileSync } = require('child_process');
const winFF = n => `D:/tools/ffmpeg/${n}.exe`, FF = fs.existsSync(winFF('ffmpeg')) ? winFF('ffmpeg') : 'ffmpeg', FP = fs.existsSync(winFF('ffprobe')) ? winFF('ffprobe') : 'ffprobe';
const ESR = ['D:/tools/realesrgan/realesrgan-ncnn-vulkan.exe', path.join(os.homedir(), 'tools/realesrgan/realesrgan-ncnn-vulkan')].find(x => fs.existsSync(x));
function khungNoi(clip, outPng, at) {
  if (!fs.existsSync(clip)) die('không thấy clip trước ' + clip);
  const pr = JSON.parse(execFileSync(FP, ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height,r_frame_rate,nb_frames:format=duration', '-of', 'json', clip]).toString());
  const st = pr.streams[0], [a, b] = st.r_frame_rate.split('/').map(Number), fps = a / (b || 1), dur = +pr.format.duration;
  const win = at != null ? 0.5 : Math.min(0.8, dur), t0 = at != null ? Math.max(0, Math.min(dur - 0.05, at) - 0.25) : Math.max(0, dur - win), W = 480, H = Math.round(W * st.height / st.width / 2) * 2;
  const raw = execFileSync(FF, ['-v', 'error', '-ss', t0.toFixed(3), '-t', win.toFixed(3), '-i', clip, '-vf', `scale=${W}:${H},format=gray`, '-f', 'rawvideo', '-'], { maxBuffer: 256 * 1024 ** 2 });
  const n = Math.floor(raw.length / (W * H)); if (!n) die('không đọc được khung cuối của ' + clip);
  const sc = [];   // độ nét = phương sai Laplacian (khung nhoè chuyển động → thấp)
  for (let k = 0; k < n; k++) { const o = k * W * H; let s = 0, s2 = 0, c = 0;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = o + y * W + x, l = 4 * raw[i] - raw[i - 1] - raw[i + 1] - raw[i - W] - raw[i + W]; s += l; s2 += l * l; c++; }
    sc.push(s2 / c - (s / c) ** 2); }
  const mx = Math.max(...sc); let k = n - 1; if (at != null) k = sc.indexOf(mx); else while (sc[k] < mx * 0.85) k--;   // khung MUỘN nhất mà vẫn nét ≥ 85% khung nét nhất · --noi-tai: khung nét nhất quanh mốc anh / Claude chọn (có nhân vật)
  const t = t0 + k / fps, bo = n - 1 - k;
  const tmp = outPng.replace(/\.png$/, '-goc.png');
  execFileSync(FF, ['-v', 'error', '-y', '-ss', t.toFixed(3), '-i', clip, '-frames:v', '1', tmp]);
  let src = tmp, esr = '';
  if (ESR && st.width < 1280) { const up = outPng.replace(/\.png$/, '-x4.png');
    execFileSync(ESR, ['-i', tmp, '-o', up, '-n', 'realesrgan-x4plus-anime', '-s', '4'], { cwd: path.dirname(ESR), stdio: 'ignore' }); src = up; esr = ' · phóng nét Real-ESRGAN anime ×4'; }
  else if (st.width < 1280) esr = ' · ⚠️ máy không có Real-ESRGAN → chỉ phóng thường';
  execFileSync(FF, ['-v', 'error', '-y', '-i', src, '-vf', 'scale=1920:-2:flags=lanczos', outPng]);
  for (const f of [tmp, outPng.replace(/\.png$/, '-x4.png')]) if (f !== outPng && fs.existsSync(f)) fs.unlinkSync(f);
  console.log(`🔗 nối từ ${path.basename(clip)} (${st.width}×${st.height}, ${dur.toFixed(2)}s): khung ${t.toFixed(3)}s · độ nét ${Math.round(sc[k])} / cao nhất ${Math.round(mx)}${esr}`);
  console.log(`   khung đầu → ${outPng}`);
  console.log(bo ? `   ✂️ lúc ghép: CẮT clip trước tại ${t.toFixed(3)}s (bỏ ${bo} khung cuối nhoè) để nối khít` : '   ✂️ lúc ghép: dùng clip trước tới hết (khung cuối đã nét)');
  return { t: +t.toFixed(3), bo };
}

async function waitAndSave(row, out) {
  // Địa chỉ hỏi trạng thái do fal trả về lúc gửi; không có thì ghép theo mã model
  const base = `https://queue.fal.run/${row.model}/requests/${row.request_id}`;
  const statusUrl = row.status_url || base + '/status', resultUrl = row.response_url || base;
  const t0 = Date.now(); let last = '', loi = 0;
  for (;;) {
    let s;
    try { s = await call(statusUrl); loi = 0; } catch (e) {
      if ((e.status && e.status < 500 && e.status !== 429) || ++loi > 10) throw e;   // lỗi mạng thoáng qua thì chờ tiếp
      await sleep(10000); continue;
    }
    if (s.status !== last) { console.log(`… ${s.status} (${Math.round((Date.now() - t0) / 1000)}s)`); last = s.status; }
    if (s.status === 'COMPLETED') break;
    if (Date.now() - t0 > 40 * 60e3) die(`chờ quá 40 phút. Lấy lại sau: --resume ${row.request_id}`);
    await sleep(8000);
  }
  const r = await call(resultUrl);
  if (!r.video || !r.video.url) die('không có video trong kết quả: ' + JSON.stringify(r).slice(0, 400));
  const v = await fetch(r.video.url); if (!v.ok) throw new Error('tải video lỗi ' + v.status);
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, Buffer.from(await v.arrayBuffer()));
  saveLog({ request_id: row.request_id, trang_thai: 'xong', out, video_url: r.video.url, ...(r.draft_id ? { draft_id: r.draft_id, het_han: r.draft_expires_at ? gioVN(r.draft_expires_at) : null } : {}) });
  console.log(`✅ ${out} (${(fs.statSync(out).size / 1048576).toFixed(1)} MB)`); baoTien();
  if (r.draft_id) console.log(`   nâng 1080p: --from-draft ${r.draft_id}${r.draft_expires_at ? ' · hết hạn ' + gioVN(r.draft_expires_at) + ' giờ VN' : ''}`);
}

(async () => {
  if (has('log')) {
    const all = readLog(); let sum = 0;
    for (const x of all) { sum += x.usd; console.log(`${x.ngay} · ${x.res} ${x.dur}s · ${money(x.usd)} · ${x.trang_thai} · ${x.out || ''} · req ${x.request_id}${x.draft_id ? ' · draft ' + x.draft_id + ' (hạn ' + x.het_han + ')' : ''}`); }
    return console.log(`Tổng ${all.length} lần, ước tính ${money(sum)} (lần lỗi cũng cộng; số thật xem trên fal.ai)`);
  }
  if (has('check')) {
    const r = await call(`https://api.fal.ai/v1/models/pricing?endpoint_id=${encodeURIComponent(I2V)}`);
    return console.log('✅ key dùng được. Giá fal trả về: ' + JSON.stringify(r.prices || r));
  }
  if (has('bo')) {
    const id = opt('bo'); if (!readLog().some(x => x.request_id === id)) die('không thấy request này trong sổ');
    saveLog({ request_id: id, trang_thai: 'bỏ' }); return baoTien();
  }
  const out = opt('out') || die('thiếu --out');
  if (has('resume')) {
    const id = opt('resume') || die('thiếu request_id');
    return waitAndSave(readLog().find(x => x.request_id === id) || die('không thấy request này trong sổ out/kling-log.json'), out);
  }
  let model, input, dur, res, noi = null;
  if (has('from-draft')) {
    const id = opt('from-draft') || die('thiếu draft_id'), old = readLog().find(x => x.draft_id === id);
    dur = +(opt('dur') || (old && old.dur) || die('nháp không có trong sổ → thêm --dur để tính giá'));
    model = D2V; res = '1080p'; input = { draft_id: id };
  } else {
    let prompt = opt('prompt-file') ? fs.readFileSync(opt('prompt-file'), 'utf8').trim() : opt('prompt');
    if (!prompt) die('thiếu --prompt hoặc --prompt-file');
    if (has('noi-tu')) {
      if (opt('start') || opt('refs')) die('--noi-tu tự lấy khung đầu từ clip trước → bỏ --start / --refs');
      const png = path.resolve(out).replace(/\.mp4$/i, '') + '-dau.png'; fs.mkdirSync(path.dirname(png), { recursive: true });
      noi = { clip: opt('noi-tu') || die('thiếu đường dẫn clip trước sau --noi-tu'), png, ...khungNoi(opt('noi-tu'), png, opt('noi-tai') != null ? +opt('noi-tai') : null) };
      argv.push('--start', png);
      if (!opt('end')) console.log('   ⚠️ chưa có --end: nên nạp key cuối có ĐỦ nhân vật để Kling không tự bịa');
      if (!/continuation/i.test(prompt)) prompt = 'This is the direct continuation of the previous shot. @image_1 is the LAST FRAME of that shot: start from exactly this moment, with the same characters, same place, same light and same camera, no cut at the start.\n\n' + prompt;
      if (prompt.length > 5000) die(`câu lệnh (đã thêm câu nối) ${prompt.length} ký tự, quá 5000`);
    }
    if (prompt.length > 5000) die(`câu lệnh ${prompt.length} ký tự, quá 5000`);
    const refs = opt('refs') ? opt('refs').split(',') : null; if (refs && (refs.length > 10 || opt('start') || opt('end'))) die('--refs: tối đa 10 ảnh, không đi cùng --start / --end');
    if (!refs && !opt('start') && !opt('end')) die('thiếu --start (Kling không biết mặt meme → luôn phải có khung đầu)');
    dur = +(opt('dur') || die('thiếu --dur (3–45 giây)'));
    const dmax = !refs ? 45 : has('v4') ? 30 : 20; if (!Number.isInteger(dur) || dur < 3 || dur > dmax) die('--dur phải là số nguyên 3–' + dmax);
    if (refs) { res = has('v4') ? 'v4 720p' : 'flash 720p'; model = R2V[res]; input = { prompt, duration: dur, resolution: '720p', aspect_ratio: opt('ratio') || '16:9', image_urls: refs.map(image) }; }
    else { model = I2V; res = has('hd') ? '1080p' : '480p'; input = { prompt, duration: dur, resolution: res }; }
    if (opt('start')) input.start_image_url = image(opt('start'));
    if (opt('end')) input.end_image_url = image(opt('end'));
  }
  const usd = dur * USD[res], max = +(opt('max') || 3);
  console.log(`💵 ${has('from-draft') ? 'nâng nháp' : 'tạo mới'} · ${res} · ${dur}s = ${money(usd)}`);
  if (usd > max) die(`quá mức chặn ${money(max)} / lần → anh đồng ý thì thêm --max ${Math.ceil(usd)}`);
  baoTien();
  const tran = +(opt('thang') || NGAN_SACH);
  if (thangNay() + usd > tran) die(`clip này làm tháng này vượt ${money(tran)} → hỏi anh trước, đồng ý thì thêm --thang <mức mới>`);
  const dangChay = readLog().find(x => x.trang_thai === 'đang chạy');
  if (dangChay) die(`đang có clip chưa xong (${dangChay.request_id}) → --resume lấy về trước, mỗi lúc chỉ 1 clip`);
  if (!has('go')) return console.log('   CHƯA tạo gì, chưa tốn tiền. Anh đồng ý rồi thì thêm --go.');

  const q = await call(`https://queue.fal.run/${model}`, 'POST', input);   // không tự gửi lại khi lỗi: tránh trả tiền 2 lần
  const row = { request_id: q.request_id, ngay: gioVN(Date.now()), model, res, dur, usd, trang_thai: 'đang chạy', out, status_url: q.status_url, response_url: q.response_url,
    prompt: input.prompt || null, start: opt('start'), end: opt('end'), tu_nhap: input.draft_id || null, ...(noi ? { noi_tu: noi.clip, noi_cat: noi.t } : {}) };
  saveLog(row); console.log('đã gửi, mã ' + q.request_id);
  await waitAndSave(row, out);
})().catch(e => { console.log('❌ ' + e.message); process.exit(1); });
