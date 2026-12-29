// 🙈 (anh 29/12 "có thể không hiện cửa sổ ffmpeg khi quay không") Windows: MỌI chương trình phụ (ffmpeg, ffprobe, python, powershell, taskkill…) chạy ẨN, không bật cửa sổ đen.
//    Node mượn của VS Code không có console → chương trình con tự mở cửa sổ mới nếu không đặt windowsHide. File này đặt sẵn windowsHide cho cả tiến trình.
// Dùng: dòng ĐẦU TIÊN của mọi công cụ có gọi child_process → require('./x/an-cua-so.js')  (phải đứng TRƯỚC const { spawn } = require('child_process')).
if (process.platform === 'win32') {
  const cp = require('child_process');
  if (!cp.__anCuaSo) { cp.__anCuaSo = true;
    for (const k of ['spawn', 'spawnSync', 'execFile', 'execFileSync', 'exec', 'execSync', 'fork']) { const goc = cp[k];
      const moi = function (...a) { const i = a.findIndex((x, n) => n > 0 && x && typeof x === 'object' && !Array.isArray(x));
        if (i > 0) a[i] = { windowsHide: true, ...a[i] };
        else { let n = a.findIndex((x, j) => j > 0 && typeof x === 'function'); if (n < 0) n = a.length; while (n > 1 && a[n - 1] == null) { a.splice(n - 1, 1); n--; } a.splice(n, 0, { windowsHide: true }); }
        return goc.apply(this, a); };
      for (const s of Object.getOwnPropertySymbols(goc)) Object.defineProperty(moi, s, Object.getOwnPropertyDescriptor(goc, s));
      cp[k] = moi; } } }
