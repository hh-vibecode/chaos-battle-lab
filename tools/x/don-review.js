require('./an-cua-so.js');   // 🙈 chương trình phụ chạy ẩn, không bật cửa sổ (Windows)
// 🧹 HẸN GIỜ XOÁ ẢNH DUYỆT (anh 07/12: "để hẹn giờ đi, 1 ngày sau phát hành hãy xoá cho t có time xem") — Windows + Mac.
//   node tools/x/don-review.js --hen <key> [--gio 24]   gắn hạn xoá out/review/<key>/ (mặc định 24h nữa) + (Windows) hẹn tác vụ tự chạy dọn đúng lúc đó
//   node tools/x/don-review.js                         xoá các thư mục out/review/* ĐÃ GẮN HẠN mà hạn đã qua (thư mục chưa gắn hạn: không đụng)
//   node tools/x/don-review.js --ls                    liệt kê thư mục + hạn xoá
// Hạn ghi trong out/review/<key>/.han-xoa (giờ ISO). Windows: 1 tác vụ "cbl-don-review" (của user, không cần admin) — hẹn lại thì dời tới hạn MỚI NHẤT,
// lúc chạy xoá hết các thư mục đã quá hạn; máy tắt đúng giờ thì chạy bù khi bật (StartWhenAvailable). Mac: chạy lệnh không tham số ở đầu phiên.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../..'), REV = path.join(ROOT, 'out', 'review'), args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const han = d => { try { return new Date(fs.readFileSync(path.join(REV, d, '.han-xoa'), 'utf8').trim()); } catch (e) { return null; } };
const dirs = () => fs.existsSync(REV) ? fs.readdirSync(REV).filter(d => fs.statSync(path.join(REV, d)).isDirectory()) : [];
const fmt = t => t.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false });

if (args.includes('--hen')) {
  const key = opt('--hen'), dir = path.join(REV, key || ''); if (!key || !fs.existsSync(dir)) { console.log('không có thư mục', dir); process.exit(2); }
  const at = new Date(Date.now() + (+opt('--gio', 24)) * 3600e3); fs.writeFileSync(path.join(dir, '.han-xoa'), at.toISOString());
  console.log(`🕒 out/review/${key}: hẹn xoá lúc ${fmt(at)}`);
  if (process.platform === 'win32') {
    const last = new Date(Math.max(...dirs().map(han).filter(Boolean).map(Number)));   // tác vụ chạy ở hạn MUỘN NHẤT (lúc đó xoá hết thư mục đã quá hạn)
    const ps1 = path.join(ROOT, 'tools', 'node.ps1'), js = path.join(__dirname, 'don-review.js');
    const cmd = `$a=New-ScheduledTaskAction -Execute 'powershell.exe' -Argument '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "${ps1}" "${js}"' -WorkingDirectory '${ROOT}';`
      + `$t=New-ScheduledTaskTrigger -Once -At ([datetime]::Parse('${last.toISOString()}').ToLocalTime());`
      + `$s=New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries;`
      + `Register-ScheduledTask -TaskName 'cbl-don-review' -Action $a -Trigger $t -Settings $s -Force | Out-Null`;
    try { execFileSync('powershell', ['-NoProfile', '-Command', cmd], { stdio: 'inherit' }); console.log(`   tác vụ Windows "cbl-don-review" chạy lúc ${fmt(last)}`); }
    catch (e) { console.log('   ⚠️ không hẹn được tác vụ Windows — chạy tay `don-review.js` sau hạn', e.message.slice(0, 160)); }
  }
} else if (args.includes('--ls')) {
  for (const d of dirs()) { const h = han(d); console.log(d.padEnd(22), h ? 'xoá lúc ' + fmt(h) + (h < new Date() ? ' (đã quá hạn)' : '') : '(chưa gắn hạn — không tự xoá)'); }
} else {
  const now = new Date(); let n = 0;
  for (const d of dirs()) { const h = han(d); if (!h || h > now) continue; fs.rmSync(path.join(REV, d), { recursive: true, force: true }); console.log('🗑️ đã xoá out/review/' + d); n++; }
  if (!n) console.log('không có thư mục ảnh duyệt nào quá hạn');
}
