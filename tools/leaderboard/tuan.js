require('../x/an-cua-so.js');   // 🙈 chương trình phụ chạy ẩn, không bật cửa sổ (Windows)
// 📋 BÁO CÁO LEADERBOARD TUẦN (anh 14/12/2026: "lưu thành khuôn, t hỏi là biết trình bày đủ luôn") — chạy make.js rồi in bản trình bày sẵn
//   node tools/leaderboard/tuan.js [--ngay N] [--khong-chay]     (--khong-chay: chỉ in lại từ lần chạy make.js gần nhất)
// "Tuần này" = Short được khoá vào bảng (pubAt) SAU bản leaderboard trước (make.js tính `truoc`); --ngay N = đếm N ngày gần nhất thay vì so bản trước. Hạng TRƯỚC tính lại từ chính results.json (bỏ trận mới) → máy nào chạy cũng ra giống nhau.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../..'), args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const { loadHistory, load } = require('./record.js');
if (!args.includes('--khong-chay')) process.stdout.write(execFileSync(process.execPath, [path.join(__dirname, 'make.js')], { encoding: 'utf8', env: process.env }));
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'out/leaderboard/leaderboard-latest.json'), 'utf8')), N = +opt('--ngay', 0);
const day = d => new Date(d).toISOString().slice(0, 10), from = N ? day(Date.now() - N * 864e5) : D.truoc || '', isNew = m => !!m.pubAt && m.pubAt > from;
const cap = t => String(t).toLowerCase().replace(/\s+-\s.*$/, '').split(/\s+vs\.?\s+/).map(s => s.split('&').map(x => x.replace(/[^a-z0-9]+/g, '')).sort().join('&')).sort().join(' vs ');   // cùng cặp đấu = cùng khoá, kể cả đảo tên / có đuôi 1vs3
const nm = {}; for (const r of D.rows) nm[r.key] = r.name;
function bang(list) { const st = {};
  for (const m of list) { const W = new Set(m.win); for (const t of m.teams) for (const k of t) { const s = st[k] || (st[k] = { key: k, w: 0, l: 0, d: 0 }); if (!W.size) s.d++; else if (W.has(k)) s.w++; else s.l++; } }
  const R = Object.values(st).sort((a, b) => b.w - a.w || a.l - b.l || b.d - a.d || (b.key === 'boxingcat') - (a.key === 'boxingcat') || String(nm[a.key]).localeCompare(String(nm[b.key]))); let rk = 0;
  R.forEach((x, i) => { const p = R[i - 1]; if (!p || p.w !== x.w || p.l !== x.l || p.d !== x.d) rk++; x.rk = rk; }); return R; }
const moi = D.matches.filter(isNew).sort((a, b) => D.matches.indexOf(b) - D.matches.indexOf(a)), cu = D.matches.filter(m => !isNew(m)), B0 = bang(cu), B1 = bang(D.matches), O = Object.fromEntries(B0.map(r => [r.key, r]));
const sc = r => `${r.w}-${r.l}${r.d ? `-${r.d}` : ''}`, T = t => t.map(k => nm[k] || k).join(' & '), out = [];
const mv = r => { const o = O[r.key]; return !o ? 'mới' : o.rk > r.rk ? `lên ${o.rk - r.rk}` : o.rk < r.rk ? `xuống ${r.rk - o.rk}` : 'giữ'; };
out.push(`\n## Leaderboard ${D.updated}: ${cu.length} → ${D.matches.length} trận (+${moi.length}, so bản ${from})`);
out.push('\n### Trận mới tính tuần này', '| # | Trận | Thắng |', '|---|---|---|');
moi.forEach((m, i) => out.push(`| ${i + 1} | ${m.teams.map(T).join(' vs ')} | ${m.win.length ? T(m.win) : 'HOÀ'} |`));
out.push('\n### Top 10 hạng (cùng thành tích = cùng hạng)', '| Hạng | Meme | Thắng-Thua | So tuần trước |', '|---|---|---|---|');
for (const r of B1.filter(r => r.rk <= 10 && r.w > 0)) if (r.rk <= 5 || moi.some(m => m.teams.flat().includes(r.key))) out.push(`| ${r.rk} | ${nm[r.key]} | ${sc(r)} | ${mv(r)} |`);
const trong = new Set(moi.flatMap(m => m.teams.flat())), doi = B1.filter(r => trong.has(r.key));
out.push('\n### Meme có trận tuần này', ...doi.map(r => `- ${nm[r.key]}: ${O[r.key] ? sc(O[r.key]) : 'chưa đấu'} → ${sc(r)} (hạng ${O[r.key] ? O[r.key].rk : '–'} → ${r.rk})`));
const nghi = moi.filter(m => m.src !== 'anh' && !m.chk && new Set(loadHistory().renders.filter(e => cap(e.title) === cap(m.title.replace(/[()]/g, ''))).map(e => [...(e.win || [])].sort().join(','))).size > 1);
out.push('\n### Nên soát bằng video thật (cùng cặp đấu từng quay ra người thắng khác nhau)', ...(nghi.length ? nghi.map(m => `- ${m.title} → đang ghi ${T(m.win)} thắng: https://www.youtube.com/shorts/${m.id}`) : ['- không có']));
const bt = B1.filter(r => r.w >= 2 && !r.l && !r.d); out.push('\n### Bất bại (từ 2 trận thắng)', '- ' + (bt.map(r => `${nm[r.key]} ${sc(r)}`).join(' · ') || 'không có'));
const gd = B1.filter(r => trong.has(r.key) && !O[r.key]); out.push('\n### Lần đầu lên bảng', '- ' + (gd.map(r => `${nm[r.key]} ${sc(r)}`).join(' · ') || 'không có'));
out.push('\n### Chưa tính được (phải xử lý / hỏi anh)', ...(D.missing.length ? D.missing.map(x => '- ' + x) : ['- không có']));
const P = new Set(Object.values(load().matches).filter(m => m.pub).map(m => cap(m.title)).concat(D.matches.map(m => cap(m.title.replace(/[()]/g, ''))))), cho = {}; for (const e of loadHistory().renders) if (e.at >= day(Date.now() - 10 * 864e5) && / vs /i.test(e.title) && !P.has(cap(e.title))) { const k = cap(e.title); (cho[k] || (cho[k] = [])).push(e); }
out.push('\n### Đã quay 10 ngày gần đây, chưa thấy trên kênh (chỉ để biết, chưa tính)', ...(Object.values(cho).map(L => { const e = L[L.length - 1], w = new Set(L.map(x => [...x.win].sort().join(','))); return `- ${e.title.replace(/ - Meme Battle.*$/, '')}: ${e.win.map(k => nm[k] || k).join(' & ') || 'hoà'} thắng (quay ${e.at.slice(8, 10)}/${e.at.slice(5, 7)}${w.size > 1 ? ', ⚠️ các lần quay ra người thắng KHÁC nhau → khi đăng phải hỏi anh' : ''})`; })));
const s = out.join('\n') + '\n'; fs.writeFileSync(path.join(ROOT, 'out/leaderboard/tuan-nay.md'), s); console.log(s);
