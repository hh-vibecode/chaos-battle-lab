require('./an-cua-so.js');   // 🙈 chương trình phụ chạy ẩn, không bật cửa sổ (Windows)
// 🛑 CHỐT CHẶN RAM (anh 30/11: "đến ngưỡng nhất định phải dừng, ngốn RAM quá hỏng máy" — máy Windows báo "paging file is too small" khi trang ghép cảnh giữ 36 khung lớn).
// Công cụ nào mở trình duyệt ngầm / việc nặng thì gọi: require('./ram-guard.js')({ name:'lab-video', onLow: () => { killBrowser(); } })
//   • lúc bắt đầu: RAM trống < ngưỡng → từ chối chạy (thoát mã 3)
//   • đang chạy: mỗi 3s đo RAM trống (os.freemem); Windows thêm mỗi 15s đo BỘ NHỚ ẢO trống (commit — chính cái hết làm "paging file is too small")
//     → dưới ngưỡng: gọi onLow (tắt trình duyệt của CHÍNH công cụ) rồi thoát mã 3, in rõ lý do
// Ngưỡng: RAM trống 2500 MB (RAM_MIN_MB) — hoặc NGÂN SÁCH budgetMB (xem dưới) · bộ nhớ ảo trống 3000 MB (VMEM_MIN_MB). Chỉ đọc số đo, không đụng tiến trình của ai khác.
const os = require('os'), { execFile } = require('child_process');
module.exports = function ramGuard(o) {
  o = o || {}; const VMIN = +(process.env.VMEM_MIN_MB || o.vminMB || 3000), name = o.name || 'công cụ';
  // 🍎 Mac: os.freemem() chỉ đếm trang TRỐNG HẲN (macOS luôn để ~1–2 GB) → báo thiếu oan. Đo như Activity Monitor: free + inactive + speculative (vm_stat, lấy lại được ngay).
  const macAvailMB = () => { try { const s = require('child_process').execFileSync('vm_stat', { encoding: 'utf8', timeout: 3000 }), ps = +(s.match(/page size of (\d+)/) || [0, 4096])[1];
    const pg = k => +((s.match(new RegExp('Pages ' + k + ':\\s+(\\d+)')) || [0, 0])[1]); return Math.round((pg('free') + pg('inactive') + pg('speculative')) * ps / 1048576); } catch (e) { return null; } };
  const freeMB = () => (process.platform === 'darwin' && macAvailMB()) || Math.round(os.freemem() / 1048576);
  // 💰 NGÂN SÁCH (anh 03/12: "t cho m ngưỡng 5gb, thoải mái hơn"): o.budgetMB = công cụ được ăn tối đa bấy nhiêu MB tính từ lúc bắt đầu
  //    → dừng khi RAM trống tụt quá (lúc đầu − ngân sách), nhưng KHÔNG dưới sàn cứng 800 MB; chốt bộ nhớ ảo 3000 MB giữ nguyên (cái gây "paging file is too small").
  //    Đang dùng: sim.js + render-match (dò seed / quay trận). Công cụ khác giữ ngưỡng cũ 2500 MB trống.
  const BUDGET = +(process.env.RAM_BUDGET_MB || o.budgetMB || 0), F0 = freeMB();
  const MIN = +(process.env.RAM_MIN_MB || (BUDGET ? Math.max(800, F0 - BUDGET) : (o.minMB || 2500)));
  let done = false;
  const stop = why => { if (done) return; done = true; console.log(`\n🛑 ${name}: DỪNG — ${why}. Đóng bớt app rồi chạy lại (anh 30/11: thà chậm còn hơn hỏng máy).`); try { o.onLow && o.onLow(); } catch (e) {} process.exit(3); };
  const vmem = cb => { if (process.platform !== 'win32') return cb(null);
    execFile('powershell', ['-NoProfile', '-Command', '(Get-CimInstance Win32_OperatingSystem).FreeVirtualMemory'], { windowsHide: true, timeout: 10000 }, (e, out) => cb(e ? null : Math.round(+String(out).trim() / 1024))); };
  if (freeMB() < MIN) stop(`RAM trống chỉ còn ${freeMB()} MB (< ${MIN} MB), chưa chạy gì`);
  vmem(v => { if (v != null && v < VMIN) stop(`bộ nhớ ảo trống chỉ còn ${v} MB (< ${VMIN} MB), chưa chạy gì`); });
  const t = setInterval(() => { const f = freeMB(); if (f < MIN) stop(`RAM trống chỉ còn ${f} MB (< ${MIN} MB)`); }, 3000); t.unref && t.unref();
  const tv = setInterval(() => vmem(v => { if (v != null && v < VMIN) stop(`bộ nhớ ảo trống chỉ còn ${v} MB (< ${VMIN} MB)`); }), BUDGET ? 5000 : 15000); tv.unref && tv.unref();   // có ngân sách (RAM trống được xuống thấp) → đo bộ nhớ ảo dày hơn
  return { freeMB, stopTimer: () => { clearInterval(t); clearInterval(tv); } };
};
