// 🧩 Code game đã tách thành js/game/NN-<tên>.js (22/12/2026). Công cụ cần đọc nguyên code game thì gọi readGame(ROOT) thay vì đọc js/game.js.
//   node tools/x/game-src.js --map        → viết lại docs/notes/ban-do-code.md (file nào chứa gì)
//   node tools/x/game-src.js --line 31234 → dòng 31234 của bản ghép (số dòng trong báo lỗi trình duyệt "game.js:31234") nằm ở file nào
const fs = require('fs'), path = require('path');
const gameParts = root => JSON.parse(fs.readFileSync(path.join(root, 'js/game/parts.json'), 'utf8'));
const readGame = root => gameParts(root).map(f => fs.readFileSync(path.join(root, 'js/game', f), 'utf8')).join('');
module.exports = { gameParts, readGame };
if (require.main === module) {
  const ROOT = path.resolve(__dirname, '../..'), a = process.argv.slice(2), P = gameParts(ROOT).map(f => [f, fs.readFileSync(path.join(ROOT, 'js/game', f), 'utf8')]);
  if (a[0] === '--line') { let n = +a[1]; for (const [f, s] of P) { const c = s.split('\n').length - 1; if (n <= c) { console.log(`js/game/${f}:${n}`); break; } n -= c; } }
  if (a[0] === '--map') {
    let o = '# Bản đồ code game (tự sinh: `node tools/x/game-src.js --map`)\n\nCode game = các mảnh `js/game/*.js` ghép theo thứ tự `js/game/parts.json`. Meme mới làm file riêng `js/<meme>.js`.\n';
    for (const [f, s] of P) { const L = s.split('\n'); o += `\n## [${f}](../../js/game/${f}) — ${L.length - 1} dòng\n`;
      L.forEach((l, i) => { const m = /^\/\/ ?={3,}\s*(.+?)\s*=*\s*$/.exec(l) || /^\/\/ ?[─━]{3,}\s*(.+?)\s*[─━]*\s*$/.exec(l); if (m) o += `- ${i + 1}: ${m[1].slice(0, 130)}\n`; }); }
    fs.writeFileSync(path.join(ROOT, 'docs/notes/ban-do-code.md'), o); console.log('đã viết docs/notes/ban-do-code.md'); }
}
