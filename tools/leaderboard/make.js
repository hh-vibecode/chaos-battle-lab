require('../x/an-cua-so.js');   // 🙈 chương trình phụ chạy ẩn, không bật cửa sổ (Windows)
// 🏆 Leaderboard "Memes in the Multiverse" (anh dặn 18/11/2026) — tổng hợp Thắng / Thua / Hoà của từng meme từ các SHORT ĐÃ ĐĂNG trên kênh
//   node tools/leaderboard/make.js [--out <thư mục>] [--offline <shorts.json>]
// Cách tính:
//   - Chỉ đọc TIÊU ĐỀ Short trên kênh (yt-dlp --flat-playlist, không tải video) → chỉ video đã công khai (video đang lên lịch không hiện ra).
//   - Tính từ 01/11/2026 (Short đầu tiên: START_ID) tới mới nhất, BỎ tiêu đề có "lore". Mỗi lần chạy tính lại TỪ ĐẦU theo danh sách
//     → không cộng trùng, không sót tuần nào (1 video đếm 1 lần theo mã video, cùng tiêu đề đăng 2 lần cũng chỉ đếm 1).
//   - Ai thắng: render-match / render-duo chỉ ghi LỊCH SỬ (history.json). Thấy Short trên kênh → lần quay mới nhất cùng tên được đưa vào
//     results.json (khoá theo mã video, anh dặn 20/11). Short chưa có kết quả → KHÔNG tính,
//     ghi ra "Thieu ket qua.txt" cạnh ảnh để bổ sung.
//   - 2vs2: cả đội thắng đều +1 thắng. Last One Standing: con sống sót +1 thắng, các con khác +1 thua. Hoà (win rỗng): mọi con +1 hoà.
//   - Xếp hạng: nhiều trận thắng hơn đứng trên → bằng thì ít thua hơn → bằng hết thì cùng hạng.
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../..'), args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const CHANNEL = 'https://www.youtube.com/@meme-autobattler/shorts';
const START_ID = 'mijHGZlNGV0';   // "Gigachad vs Infinity Doge" — Short đầu tiên của 01/11/2026 (anh chỉ mốc)
const OUT_DIR = opt('--out', path.join(os.homedir(), 'Desktop/#Meme Battles/0. Leaderboard'));
const { load, norm, publish, latest, keyOf } = require('./record.js');

// tên trong tiêu đề → key meme: lấy defaultName trong CHAR_DEFS (phần trước " - ") + vài tên gọi tắt anh hay dùng
const G = require('../x/game-src.js').readGame(ROOT), DEFS = {};
for (const m of G.matchAll(/(\w+):\s*\{\s*key:'(\w+)',\s*defaultName:(?:'([^']*)'|"([^"]*)")/g)) DEFS[m[2]] = m[3] || m[4];   // (28/12) tên có dấu ' thì code để trong " (Crazy Dave Cat, Crazed Battle Cat) → trước bị bỏ sót
const short = n => n.split(' - ')[0].trim();
const BY_NAME = {}; for (const k in DEFS) BY_NAME[short(DEFS[k]).toLowerCase()] = k;
Object.assign(BY_NAME, { 'stalin': 'stalincat', 'drooling cat': 'droolingcat', 'jonin cheems': 'samuraicheems', 'joninn cheems': 'samuraicheems',
  'fine dog': 'finedog', 'skyrim guard': 'windguy', 'commeowder': 'commandercat', 'joseph catlin': 'stalincat', 'gojo cat': 'mewingcat', 'giant friend': 'friendeldritch', 'friend eldritch': 'friendeldritch', 'mosquito violin': 'mosquitoviolin', 'yelling woman': 'yellingwomen', 'crying cat': 'cryingcat', 'u i a cat': 'uiacat', 'chonky gut boi': 'chonkydog', 'looong cat': 'loooongcat' });
// ⚠️ (23/11 anh: "giant friend chưa thua trận nào") "Friend" trong tiêu đề = Friend THƯỜNG (`friend`, "Maybe Not A Friend"). Giant Friend (`friendeldritch`) cũng hay đặt tiêu đề "Friend"
//    → video nào là Giant Friend thì ghi đội cụ thể vào results.json: "teams":[["friendeldritch"],…] (make.js ưu tiên teams hơn tiêu đề). Soát bằng khung đầu trận (tên phụ dưới tên).
const NAME = { cryingcat: 'Crying Cat', friendeldritch: 'Giant Friend', finedog: 'Fine Dog', samuraicheems: 'Samurai Cheems', droolingcat: 'Drooling Cats', chonkydog: 'Chonky Gut Boi' };   // tên hiện trên bảng
const HIDE = new Set(['trainingdummy', 'fanchar']);   // không phải meme đấu thật
// avatar: đúng ảnh game dùng (_mcDefaultAvatars), không có thì assets/avatars/<key>/avatarUrl.*
const AVM = {}; for (const m of ((G.match(/const _mcDefaultAvatars=\{([^\n]*)/) || [])[1] || '').matchAll(/(\w+):\s*'([^']+)'/g)) AVM[m[1]] = m[2];
AVM.arabiccat = AVM.arabiccat || (G.match(/const AR_FR=\[\s*'([^']+)'/) || [])[1];
AVM.friendeldritch = 'assets/img/friendeldritch/FE_FORM_3.webp';   // (anh 14/12) Giant Friend trên bảng = ảnh DẠNG 3
const avatar = k => { if (AVM[k]) return AVM[k]; for (const f of ['avatarUrl.webp', 'avatarUrl.png', 'avatar_v2.webp', 'thumb.webp']) if (fs.existsSync(path.join(ROOT, 'assets/avatars', k, f))) return `assets/avatars/${k}/${f}`; return ''; };

function edgePath() { const c = process.platform === 'win32'
    ? ['C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe']
    : ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'];
  const p = c.find(f => fs.existsSync(f)); if (!p) throw new Error('không có playwright, cũng không thấy Edge / Chrome'); return p; }
function shorts() {
  const off = opt('--offline', null), YTW = 'D:\\tools\\yt-dlp\\yt-dlp.exe';   // 🪟 Windows: yt-dlp bản exe (không có python3)
  const raw = off ? fs.readFileSync(off, 'utf8') : process.platform === 'win32' && fs.existsSync(YTW)
    ? execFileSync(YTW, ['--flat-playlist', '-J', CHANNEL], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] })
    : execFileSync('python3', ['-m', 'yt_dlp', '--flat-playlist', '-J', CHANNEL], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] });
  return (JSON.parse(raw).entries || []).map(e => ({ id: e.id, title: e.title || '' }));
}
// "A & B vs C - Meme Battle" → [['a','b'],['c']] (null = tên lạ)
const teamsOf = title => title.replace(/^\(rematch\)\s*/i, '').replace(/[()]/g, '')   // (14/12) đội viết trong ngoặc: 'A vs (B & C & D) - Meme Battle 1vs3'
  .replace(/^[^:]*:\s*(?=.*\bvs\b)/i, '').replace(/\s+#.*$/, '').replace(/\s+-\s+.*$/, '')   // (29/11) bỏ tiền tố "High speed battle:", hashtag, mọi đuôi " - …"
  .split(/\s+vs\.?\s+/i).map(s => s.split(/\s*&\s*/).map(n => BY_NAME[n.trim().toLowerCase()] || null));

const BO = new Set(['wPA85790p6k']);   // Short anh bảo KHÔNG tính: Chillguy vs Depressed Cat 25/12 (anh 28/12 "bỏ")
(async () => {
  const all = shorts(), cut = all.findIndex(e => e.id === START_ID);
  if (cut < 0) throw new Error('không thấy Short mốc 01/11 (' + START_ID + ') trong danh sách kênh');
  const DB = load(), db = DB.matches, has = k => !!db[keyOf(DB, k)], st = {}, missing = [], seenId = new Set(), seenTitle = new Set(), list = []; let counted = 0;
  for (const e of all.slice(0, cut + 1)) {
    if (/lore|trailer/i.test(e.title) || BO.has(e.id) || seenId.has(e.id)) continue; seenId.add(e.id);
    let nt = norm(e.title);
    { const c = norm(e.title.replace(/^[^:]*:\s*(?=.*\bvs\b)/i, '').replace(/\s+#.*$/, '').replace(/\s+-\s+(?!Meme Battle\s*$).*$/i, ''));   // (29/11) tiêu đề có đuôi lạ (hashtag, "- The Meme Battle You Need…") → khớp sổ theo phần "A vs B"
      if (!has(nt) && !latest(nt) && (has(c) || latest(c))) nt = c; }
    if (seenTitle.has(nt)) { missing.push(`TRÙNG TIÊU ĐỀ (đếm 1 lần): ${e.title}  [${e.id}]`); continue; } seenTitle.add(nt);
    const r = publish(nt, e.id) || db[keyOf(DB, nt, e.id)], teams = r && r.teams || teamsOf(e.title);   // ✅ Short đã lên kênh → lấy lần quay trong history.json vào leaderboard (khoá theo mã video) · teams ghi tay > tiêu đề
    if (teams.length < 2 || teams.flat().some(k => !k)) { missing.push(`TÊN MEME LẠ: ${e.title}  [${e.id}]`); continue; }
    if (r && r.conflict) { missing.push(`CẦN HỎI ANH AI THẮNG (quay ${r.conflict} lần, người thắng khác nhau — anh bảo rồi ghi "win" + src:"anh" vào results.json): ${e.title}  [${e.id}]`); continue; }
    if (!r) { missing.push(`CHƯA CÓ KẾT QUẢ: ${e.title}  [${e.id}]`); continue; }
    const W = new Set(r.win || []);
    if (W.size && !teams.some(t => t.every(k => W.has(k)))) { missing.push(`KẾT QUẢ KHÔNG KHỚP TIÊU ĐỀ (thắng: ${[...W].join(',')}): ${e.title}  [${e.id}]`); continue; }
    counted++; list.push({ id: e.id, title: e.title, teams, win: [...W], src: r.src || null, seed: r.seed ?? null, at: r.at || null, pubAt: r.pubAt || null, chk: r.chk || null });
    for (const t of teams) for (const k of t) { const s = st[k] || (st[k] = { w: 0, l: 0, d: 0 }); if (!W.size) s.d++; else if (W.has(k)) s.w++; else s.l++; }
  }
  require('./bong.js').ghi(list, avatar);   // 🕶️ đội quân bóng của Sung Jin-Chad = meme đã thua hắn (js/sungjinchad-bong.js)
  // MỌI meme trong game (anh 18/11: "t có nhiều hơn 43 meme") — con chưa đấu trận nào đứng cuối, không xếp hạng
  for (const k in DEFS) if (!HIDE.has(k) && !st[k]) st[k] = { w: 0, l: 0, d: 0 };
  const played = s => s.w + s.l + s.d > 0;
  // (anh 28/12 "boxing xếp lên đầu") BẰNG ĐIỂM thì Boxing Cat đứng trước, còn lại theo ABC; số hạng không đổi
  const rows = Object.entries(st).map(([k, s]) => ({ key: k, name: NAME[k] || short(DEFS[k] || k), img: '../../' + avatar(k), ...s }))
    .sort((a, b) => played(b) - played(a) || b.w - a.w || a.l - b.l || b.d - a.d || (b.key === 'boxingcat') - (a.key === 'boxingcat') || a.name.localeCompare(b.name));
  let rk = 0; rows.forEach((x, i) => { const p = rows[i - 1]; if (!played(x)) { x.rk = null; return; } if (!p || p.w !== x.w || p.l !== x.l || p.d !== x.d) rk++; x.rk = rk; });   // (anh 03/12) bằng điểm = cùng số, hạng sau +1 (1,2,2,3), KHÔNG nhảy cóc theo số con (1,2,2,4)
  // ▲▼ (anh 14/12) lên / xuống hạng so tuần trước: xếp lại bảng BỎ các Short mới khoá trong 7 ngày gần nhất (pubAt) → mv = số hạng lên (+) / xuống (−) · 'new' = tuần này mới có trận đầu
  // mốc = BẢN TRƯỚC (lần quét gần nhất cách ≥4 ngày), KHÔNG đếm tròn 7 ngày: 28/12 đếm 7 ngày đã gộp nhầm 15 trận của bản 22/12
  const truoc = list.map(m => m.pubAt).filter(p => p && p <= new Date(Date.now() - 4 * 864e5).toISOString().slice(0, 10)).sort().pop() || '';
  { const o = {};
    for (const m of list) if (!(m.pubAt && m.pubAt > truoc)) { const W = new Set(m.win); for (const t of m.teams) for (const k of t) { const q = o[k] || (o[k] = { k, w: 0, l: 0, d: 0 }); if (!W.size) q.d++; else if (W.has(k)) q.w++; else q.l++; } }
    let r0 = 0; Object.values(o).sort((a, b) => b.w - a.w || a.l - b.l || b.d - a.d).forEach((x, i, A) => { const p = A[i - 1]; if (!p || p.w !== x.w || p.l !== x.l || p.d !== x.d) r0++; x.rk = r0; });
    for (const x of rows) x.mv = x.rk == null ? null : o[x.key] ? o[x.key].rk - x.rk : 'new'; }
  const d = new Date(), dd = String(d.getDate()).padStart(2, '0'), mm = String(d.getMonth() + 1).padStart(2, '0'), stamp = `${dd}-${mm}-${d.getFullYear()}`;
  fs.mkdirSync(OUT_DIR, { recursive: true });
  // 2 ảnh 9:16 (anh 18/11: dài quá → chia 2 bảng, không dồn nhỏ): ảnh 1 = bục top 3 + CUT-3 hạng kế · ảnh 2 = phần còn lại
  const CUT = Math.min(rows.length, 43), pngs = [];
  let PW = null; try { PW = require('playwright'); } catch (e) {}
  if (!PW) {   // 🪟 (23/11) máy KHÔNG có playwright (Windows): Edge / Chrome chạy ngầm tự chụp — dữ liệu nhúng thẳng vào bản sao board.html
    const html = fs.readFileSync(path.join(__dirname, 'board.html'), 'utf8'), exe = edgePath();
    for (const page of [1, 2]) {
      const LB = { period: 'SINCE 01/11/2026', updated: `${dd}/${mm}/${d.getFullYear()}`, matches: counted, rows, page, pages: 2, cut: CUT };
      const tmp = path.join(__dirname, `_lb-page${page}.html`), png = path.join(OUT_DIR, `Leaderboard ${stamp} (${page}-2).png`);
      fs.writeFileSync(tmp, html.replace('</body>', `<script>window.addEventListener('load',()=>document.fonts.ready.then(()=>window.renderLB(${JSON.stringify(LB)})));</script></body>`));
      const prof = path.join(fs.existsSync('D:/tools/tmp') ? 'D:/tools/tmp' : os.tmpdir(), 'lb-edge-profile'); try { fs.rmSync(png, { force: true }); } catch (e) {}   // ⛔ Windows: hồ sơ trình duyệt ở D, không ở C
      execFileSync(exe, ['--headless=new', '--disable-audio-output', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${prof}`, '--window-size=1080,1920', '--force-device-scale-factor=2', '--virtual-time-budget=8000', `--screenshot=${png}`, 'file:///' + tmp.replace(/\\/g, '/')], { stdio: 'ignore', timeout: 120000 });
      fs.rmSync(tmp, { force: true }); try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 }); } catch (e) {}   // dùng xong xoá hồ sơ tạm (Edge nhả file chậm → thử lại)
      if (!fs.existsSync(png)) throw new Error('Edge không chụp được ' + png); pngs.push(png); }
  } else {
  const br = await PW.chromium.launch({ args: ['--disable-audio-output'] }); const pg = await br.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 2 });
  for (const page of [1, 2]) {
    await pg.goto('file://' + path.join(__dirname, 'board.html')); await pg.evaluate(() => document.fonts.ready);
    await pg.evaluate(LB => window.renderLB(LB), { period: 'SINCE 01/11/2026', updated: `${dd}/${mm}/${d.getFullYear()}`, matches: counted, rows, page, pages: 2, cut: CUT });
    await pg.waitForTimeout(400);
    const png = path.join(OUT_DIR, `Leaderboard ${stamp} (${page}-2).png`); await pg.screenshot({ path: png }); pngs.push(png); }
  await br.close(); }
  // 📋 (anh 29/11) chi tiết để anh SOÁT: trận nào được tính, ai thắng, trận nào MỚI tính từ lần chạy trước (07/12: chuyển từ out/bao-cao-kenh sang out/leaderboard)
  try { const KD = path.join(ROOT, 'out', 'leaderboard'); fs.mkdirSync(KD, { recursive: true });
    const LF = path.join(KD, 'leaderboard-latest.json'), prev = (() => { try { return JSON.parse(fs.readFileSync(LF, 'utf8')); } catch (e) { return null; } })();
    const old = new Set(prev ? prev.matches.map(m => m.id) : []), nm = k => NAME[k] || short(DEFS[k] || k);
    const det = { updated: `${dd}/${mm}/${d.getFullYear()}`, at: d.toISOString(), prevAt: prev ? prev.at : null, truoc, counted, rows: rows.map(({ img, ...x }) => x),
      matches: list.map(m => ({ ...m, names: m.teams.map(t => t.map(nm)), winNames: m.win.map(nm), isNew: (!!prev && !old.has(m.id)) || (!!m.pubAt && m.pubAt > truoc) })), missing };
    fs.writeFileSync(LF, JSON.stringify(det, null, 1)); fs.writeFileSync(path.join(KD, `leaderboard-${stamp}.json`), JSON.stringify(det, null, 1)); }
  catch (e) { console.log('⚠️ không ghi được chi tiết leaderboard:', e.message); }
  const png = pngs.join('\n   ');
  const miss = path.join(OUT_DIR, 'Thieu ket qua.txt');
  if (missing.length) fs.writeFileSync(miss, `Leaderboard ${stamp} — ${missing.length} Short CHƯA được tính (bổ sung kết quả vào tools/leaderboard/results.json rồi chạy lại):\n\n` + missing.join('\n') + '\n');
  else if (fs.existsSync(miss)) fs.unlinkSync(miss);
  console.log(`🏆 ${png}\n   ${counted} trận · ${rows.length} meme${missing.length ? ` · ⚠️ ${missing.length} Short chưa tính → ${miss}` : ''}`);
})().catch(e => { console.error('❌ leaderboard:', e.message); process.exit(1); });
