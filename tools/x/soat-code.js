// 🔎 SOÁT CODE sau khi sửa (vài giây): node tools/x/soat-code.js
//   ① parts.json khớp thư mục js/game · ② cú pháp bản ghép + từng file js · ③ TÊN TRÙNG giữa các file (hàm / biến gốc khai 2 nơi → file nạp sau đè file trước,
//   lỗi ngầm kiểu Robbie Rotten × Rick Roll 22/12) · ④ meme nào thiếu câu Beluga (BL_VS). Có lỗi → thoát mã 1.
const fs = require('fs'), path = require('path'), vm = require('vm'), { gameParts, readGame } = require('./game-src.js');
const ROOT = path.resolve(__dirname, '../..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), bad = [];
const parts = gameParts(ROOT), dir = fs.readdirSync(path.join(ROOT, 'js/game')).filter(f => f.endsWith('.js')).sort();
for (const f of dir) if (!parts.includes(f)) bad.push(`js/game/${f} chưa có trong parts.json`);
for (const f of parts) if (!dir.includes(f)) bad.push(`parts.json ghi ${f} nhưng không có file`);
const syn = (n, s) => { try { new vm.Script(s, { filename: n }); } catch (e) { bad.push(`cú pháp ${n}: ${e.message} ${(e.stack || '').split('\n')[0]}`); } };
const G = readGame(ROOT); syn('game.js (bản ghép)', G);
const loaded = [...rd('index.html').matchAll(/<script src="(js\/[^"?/]+\.js)/g)].map(m => m[1]), own = {};
const names = (f, s) => { syn(f, s); for (const m of s.matchAll(/^(?:async )?(?:function\*?|class|const|let|var) +([A-Za-z_$][\w$]*)/gm)) (own[m[1]] = own[m[1]] || new Set()).add(f); };
for (const f of parts) names('js/game/' + f, rd('js/game/' + f)); for (const f of loaded) names(f, rd(f));
for (const n in own) if (own[n].size > 1) bad.push(`tên trùng ${n}: ${[...own[n]].join(' · ')}`);
const ctx = {}; const defs = [...G.slice(G.indexOf('const CHAR_DEFS')).split('\n').slice(0, 200).join('\n').matchAll(/^\s{2,}(\w+):\s*\{\s*key:/gm)].map(m => m[1]);
const bl = vm.runInNewContext('(' + /const BL_VS=(\{.*\});?/.exec(G)[1] + ')'); for (const k of defs) if (!bl[k] && !['trainingdummy', 'fanchar'].includes(k)) bad.push('thiếu câu Beluga BL_VS: ' + k);
console.log(bad.length ? '❌ ' + bad.join('\n❌ ') : `✅ code ổn: ${parts.length} mảnh game + ${loaded.length} file, ${Object.keys(own).length} tên gốc không trùng, ${defs.length} meme`); process.exit(bad.length ? 1 : 0);
