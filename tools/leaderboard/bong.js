// 🕶️ ĐỘI QUÂN BÓNG của Sung Jin-Chad (anh 28/12): bóng = các meme ĐÃ THUA hắn trên leaderboard (Short đã đăng). make.js gọi mỗi lần quét → ghi js/sungjinchad-bong.js, mới thua đứng đầu.
//   Danh sách trống / dưới 3 con → game dùng lính bóng tối thường lấp chỗ. Chỉ là HÌNH, không đổi sức mạnh → seed cũ quay lại vẫn ra đúng trận.
const fs = require('fs'), path = require('path');
const DAU = ['gigachadcat', 'doge'];   // (anh 29/12) "doge là con thua đầu tiên nên có bóng": luôn có trong đội, kể cả khi Short chưa lên kênh; đứng cuối vì là con cũ nhất · + Gigacat (anh bảo cho vào)
const thua = list => { const o = []; for (const m of list) if (m.win.includes('sungjinchad')) for (const t of m.teams) if (!t.includes('sungjinchad')) for (const k of t) if (!o.includes(k)) o.push(k); const M = o.filter(k => !DAU.includes(k)).slice(0, 8 - DAU.length); return [...M, ...DAU]; };   // game lấy 8 con đầu → chừa chỗ cho DAU
function ghi(list, avatar, out = path.resolve(__dirname, '../../js/sungjinchad-bong.js')) { const T = thua(list).map(k => [k, avatar(k)]).filter(x => x[1]);
  const s = '// 🕶️ TỰ SINH bởi tools/leaderboard/bong.js — đừng sửa tay. Meme đã thua Sung Jin-Chad trên leaderboard (mới nhất trước).\nconst SJ_THUA = ' + JSON.stringify(T) + ';\n';
  if (!fs.existsSync(out) || fs.readFileSync(out, 'utf8').replace(/\r/g, '') !== s) fs.writeFileSync(out, s); return T; }
module.exports = { thua, ghi };
