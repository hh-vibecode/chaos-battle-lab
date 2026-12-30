// 🎲 (anh 30/12) 4 SÂN 1vs1: space · spacebox · noel · noelbox — máy quay không kèm --arena thì tự xen kẽ sân thường ↔ sân hộp đúng 50/50 (đổi luôn nền), theo lần quay gần nhất trong history.json.
//   4 sân chỉ khác HÌNH (cùng seed = cùng trận). Hết tháng 12 thì chỉ còn space ↔ spacebox. Xem sân kế tiếp: node tools/x/san-ke.js
const fs = require('fs'), path = require('path'), F = path.join(__dirname, '../leaderboard/history.json');
const VONG = ['space', 'noelbox', 'noel', 'spacebox'];
function sanKe(thang = new Date().getMonth()) {
  let cu = null; try { const L = JSON.parse(fs.readFileSync(F, 'utf8')).renders; for (let i = L.length - 1; i >= 0 && !cu; i--) if (VONG.includes(L[i].arena)) cu = L[i].arena; } catch (e) {}
  const moi = VONG[(VONG.indexOf(cu) + 1) % VONG.length];   // chưa ghi sân lần nào → space
  return thang === 11 ? moi : moi.replace('noel', 'space'); }
module.exports = { sanKe, VONG };
if (require.main === module) console.log(sanKe());
