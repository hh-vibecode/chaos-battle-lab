// 🎬 KLING 4.5 qua fal.ai (anh 17/12) — Claude tự tạo clip AI. Câu lệnh viết theo skill `kling-prompt`.
// ⛔ TỐN TIỀN THẬT: không có --go thì CHỈ in giá. HỎI ANH + báo số tiền trước MỖI lần thêm --go.
//   node tools/x/kling.js --check                                   -> thử key + xem giá hiện tại (miễn phí)
//   node tools/x/kling.js --start a.png [--end b.png] --prompt "…" | --prompt-file p.txt --dur 12 --out out/kling/x.mp4 [--go]
//        mặc định NHÁP 480p; --hd = 1080p thẳng
//   node tools/x/kling.js --refs a.png,b.png,… --prompt-file p.txt --dur 12 --out x.mp4 [--v4] [--go]   -> KLING 4 nhận ẢNH MẪU (tối đa 10, trong câu lệnh gọi @Image1, @Image2…), AI tự chọn góc máy.
//        mặc định bản Flash 720p $0.094/s (3–20s); --v4 = Kling 4 đầy đủ 720p $0.157/s (3–30s). Không có nháp 480p, không có lượt free.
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
  let model, input, dur, res;
  if (has('from-draft')) {
    const id = opt('from-draft') || die('thiếu draft_id'), old = readLog().find(x => x.draft_id === id);
    dur = +(opt('dur') || (old && old.dur) || die('nháp không có trong sổ → thêm --dur để tính giá'));
    model = D2V; res = '1080p'; input = { draft_id: id };
  } else {
    const prompt = opt('prompt-file') ? fs.readFileSync(opt('prompt-file'), 'utf8').trim() : opt('prompt');
    if (!prompt) die('thiếu --prompt hoặc --prompt-file');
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
    prompt: input.prompt || null, start: opt('start'), end: opt('end'), tu_nhap: input.draft_id || null };
  saveLog(row); console.log('đã gửi, mã ' + q.request_id);
  await waitAndSave(row, out);
})().catch(e => { console.log('❌ ' + e.message); process.exit(1); });
