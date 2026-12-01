// ☁️ KHO VFX trên Cloudflare R2 (anh 01/12) — bucket RIÊNG TƯ `kho-vfx`, gói free 10 GB (Standard), băng thông tải về miễn phí.
//   node tools/x/r2.js ls [prefix]              -> liệt kê file + tổng dung lượng
//   node tools/x/r2.js put <file|thư mục> <key|prefix/>   -> tải lên (thư mục: cả cây, giữ đường dẫn con)
//   node tools/x/r2.js url <key> [giây=3600]   -> link xem TẠM (presigned) — không công khai bucket
//   node tools/x/r2.js du                       -> tổng dung lượng
//   node tools/x/r2.js rm <key>
// Khoá: Windows D:\tools\kho-vfx-r2.txt · Mac ~/.config/chaos-battle-lab/kho-vfx-r2.txt (dòng acc= / id= / secret=). KHÔNG in, KHÔNG commit.
// 🛑 Chặn an toàn: put tự dừng nếu kho sẽ vượt 5 GB (nửa mức miễn phí) — gói free chỉ 10 GB.
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const KF = [process.env.KHO_VFX_R2, 'D:/tools/kho-vfx-r2.txt', path.join(os.homedir(), '.config/chaos-battle-lab/kho-vfx-r2.txt')].find(f => f && fs.existsSync(f));
const K = KF ? Object.fromEntries(fs.readFileSync(KF, 'utf8').split(/\r?\n/).map(l => l.trim()).filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)])) : {};
if (!K.acc || !K.id || !K.secret) {   // máy chưa có khoá (vd Mac): lab vẫn chạy, chỉ không có link R2
  if (require.main === module) { console.log('❌ thiếu file khoá R2 hoặc thiếu acc / id / secret (D:\\tools\\kho-vfx-r2.txt · Mac ~/.config/chaos-battle-lab/kho-vfx-r2.txt)'); process.exit(2); }
  module.exports = { ok: false }; return;
}
const BUCKET = 'kho-vfx', HOST = `${K.acc}.r2.cloudflarestorage.com`, REGION = 'auto', LIMIT = 5 * 1024 ** 3;
const MIME = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.mp4': 'video/mp4', '.html': 'text/html', '.txt': 'text/plain' };
const sha = b => crypto.createHash('sha256').update(b).digest('hex'), hmac = (k, s) => crypto.createHmac('sha256', k).update(s).digest();
const enc = s => encodeURIComponent(s).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
const encKey = k => k.split('/').map(enc).join('/');
function sigKey(d) { return hmac(hmac(hmac(hmac('AWS4' + K.secret, d), REGION), 's3'), 'aws4_request'); }
function stamp() { const t = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z'); return [t, t.slice(0, 8)]; }
const canonQ = q => Object.keys(q).sort().map(k => enc(k) + '=' + enc(q[k])).join('&');
// 💸 (anh 01/12: "không để ý nó charge tiền thì chết") TỰ ĐẾM lượt gọi R2 theo tháng (UTC, như Cloudflare tính) — file cạnh file khoá, ngoài repo, MỖI MÁY 1 file.
//    Class A (miễn phí 1 triệu / tháng) = ghi + liệt kê · Class B (10 triệu / tháng) = đọc; 1 link xem video ≈ 3 lượt đọc (trình duyệt tải theo đoạn) → số ƯỚC TÍNH.
const UF = path.join(path.dirname(KF), 'kho-vfx-r2-usage.json'), FREE = { bytes: 10 * 1024 ** 3, a: 1e6, b: 1e7 };
const month = () => new Date().toISOString().slice(0, 7);
function count(k, n = 1) { let u = {}; try { u = JSON.parse(fs.readFileSync(UF, 'utf8')); } catch (e) {}
  const m = month(); u[m] = u[m] || { a: 0, b: 0 }; u[m][k] += n; try { fs.writeFileSync(UF, JSON.stringify(u)); } catch (e) {} }
function counted() { try { const u = JSON.parse(fs.readFileSync(UF, 'utf8')); return u[month()] || { a: 0, b: 0 }; } catch (e) { return { a: 0, b: 0 }; } }
async function req(method, key, q = {}, body = null, extra = {}) {
  if (method === 'PUT' || method === 'POST' || q['list-type']) count('a'); else if (method === 'GET' || method === 'HEAD') count('b');   // DELETE miễn phí
  const [t, d] = stamp(), ph = body ? sha(body) : sha(''), p = '/' + BUCKET + (key ? '/' + encKey(key) : '');
  const h = { host: HOST, 'x-amz-content-sha256': ph, 'x-amz-date': t, ...extra };
  const hk = Object.keys(h).map(x => x.toLowerCase()).sort(), sh = hk.join(';');
  const cr = [method, p, canonQ(q), hk.map(x => x + ':' + String(h[Object.keys(h).find(y => y.toLowerCase() === x)]).trim()).join('\n') + '\n', sh, ph].join('\n');
  const scope = `${d}/${REGION}/s3/aws4_request`, sts = ['AWS4-HMAC-SHA256', t, scope, sha(cr)].join('\n');
  const sig = crypto.createHmac('sha256', sigKey(d)).update(sts).digest('hex');
  const qs = canonQ(q), url = `https://${HOST}${p}${qs ? '?' + qs : ''}`;
  const r = await fetch(url, { method, headers: { ...h, Authorization: `AWS4-HMAC-SHA256 Credential=${K.id}/${scope}, SignedHeaders=${sh}, Signature=${sig}` }, body });
  if (!r.ok) { const tx = await r.text(); throw new Error(`${method} ${key || ''} → ${r.status} ${(tx.match(/<Code>([^<]+)/) || [])[1] || tx.slice(0, 120)}`); }
  return r;
}
function presign(key, sec = 3600) {
  count('b', 3);
  const [t, d] = stamp(), scope = `${d}/${REGION}/s3/aws4_request`, p = '/' + BUCKET + '/' + encKey(key);
  const q = { 'X-Amz-Algorithm': 'AWS4-HMAC-SHA256', 'X-Amz-Credential': `${K.id}/${scope}`, 'X-Amz-Date': t, 'X-Amz-Expires': String(sec), 'X-Amz-SignedHeaders': 'host' };
  const cr = ['GET', p, canonQ(q), `host:${HOST}\n`, 'host', 'UNSIGNED-PAYLOAD'].join('\n');
  const sig = crypto.createHmac('sha256', sigKey(d)).update(['AWS4-HMAC-SHA256', t, scope, sha(cr)].join('\n')).digest('hex');
  return `https://${HOST}${p}?${canonQ(q)}&X-Amz-Signature=${sig}`;
}
async function list(prefix = '') {
  const out = []; let tok = null;
  do { const q = { 'list-type': '2', prefix }; if (tok) q['continuation-token'] = tok;
    const x = await (await req('GET', '', q)).text();
    for (const m of x.matchAll(/<Contents>([\s\S]*?)<\/Contents>/g)) out.push({ key: (m[1].match(/<Key>([^<]*)/) || [])[1].replace(/&amp;/g, '&'), size: +(m[1].match(/<Size>(\d+)/) || [])[1] });
    tok = /<IsTruncated>true/.test(x) ? (x.match(/<NextContinuationToken>([^<]+)/) || [])[1] : null;
  } while (tok);
  return out;
}
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const mb = b => (b / 1024 / 1024).toFixed(1) + ' MB';
async function put(src, dst) {
  const files = fs.statSync(src).isDirectory() ? walk(src).map(f => [f, (dst.replace(/\/?$/, '/')) + path.relative(src, f).split(path.sep).join('/')]) : [[src, dst]];
  const add = files.reduce((s, [f]) => s + fs.statSync(f).size, 0), cur = (await list()).reduce((s, o) => s + o.size, 0);
  if (cur + add > LIMIT) { console.log(`🛑 kho đang ${mb(cur)} + ${mb(add)} sẽ vượt trần 5 GB — dừng.`); process.exit(3); }
  let i = 0, n = 0;
  const next = async () => { while (i < files.length) { const [f, k] = files[i++]; const b = fs.readFileSync(f);
    await req('PUT', k, {}, b, { 'content-type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream' }); if (++n % 50 === 0) console.log(`  ${n}/${files.length}`); } };
  await Promise.all(Array.from({ length: 6 }, next));
  console.log(`✅ tải lên ${files.length} file (${mb(add)}) → kho ${mb(cur + add)}`);
}
if (require.main === module) (async () => {
  const [cmd, a, b] = process.argv.slice(2);
  if (cmd === 'ls') { const l = await list(a || ''); for (const o of l) console.log(String(o.size).padStart(10), o.key); console.log(`${l.length} file · ${mb(l.reduce((s, o) => s + o.size, 0))}`); }
  else if (cmd === 'du') { const u = await usage(); console.log(`${u.files} file · ${mb(u.bytes)} / trần 5 GB (free 10 GB) · tháng ${u.month}: Class A ~${u.ops.a} / 1 triệu · Class B ~${u.ops.b} / 10 triệu (ước tính, máy này)`); }
  else if (cmd === 'put' && a && b) await put(a, b);
  else if (cmd === 'url' && a) console.log(presign(a, +(b || 3600)));
  else if (cmd === 'rm' && a) { await req('DELETE', a); console.log('đã xoá', a); }
  else console.log('usage: r2.js ls [prefix] | du | put <file|dir> <key|prefix/> | url <key> [sec] | rm <key>');
})().catch(e => { console.log('❌', e.message); process.exit(1); });
async function usage() {   // dung lượng (chính xác, đếm file trong bucket) + lượt gọi tháng này (ước tính, máy này)
  const l = await list(), bytes = l.reduce((s, o) => s + o.size, 0), by = {};
  for (const o of l) { const p = o.key.split('/')[0]; by[p] = (by[p] || 0) + o.size; }
  return { bytes, files: l.length, byPrefix: by, ops: counted(), month: month(), free: FREE, cap: LIMIT, at: Date.now() };
}
const rm = key => req('DELETE', key);
module.exports = { ok: true, list, presign, put, usage, rm };
