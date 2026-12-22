// 👕 Xuất mẫu in áo HTML → PNG nền trong suốt: NODE_PATH=<playwright> node tools/pod/xuat.js <mau.html> <ra.png> [rộng cao] [--src <thư mục nguon>] [--trang = bản cho áo trắng]   (mặc định 4500×5400 = 15×18 inch, 300 dpi)
// Trang đặt window.ok=1 khi font + ảnh đã nạp xong. PNG ghi kèm 300 dpi.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), A = process.argv.slice(2), si = A.indexOf('--src'), SRC = si >= 0 ? path.resolve(A.splice(si, 2)[1]) : '', TR = A.includes('--trang') && A.splice(A.indexOf('--trang'), 1), [H, O, W = 4500, T = 5400] = A;
(async () => { const b = await chromium.launch({ args: ['--disable-audio-output', '--allow-file-access-from-files'] });
  try { const p = await b.newPage({ viewport: { width: +W, height: +T } }); p.on('pageerror', e => console.log('⚠️', e.message)); p.on('requestfailed', r => console.log('⚠️ thiếu', r.url()));
    await p.goto('file://' + path.resolve(H) + '?src=' + encodeURIComponent(SRC) + (TR ? '&ao=trang' : '')); await p.waitForFunction('window.ok', null, { timeout: 60000 }); await p.screenshot({ path: O, omitBackground: true });
  } finally { await b.close(); }
  const s = fs.readFileSync(O), d = Buffer.alloc(21), z = require('zlib'); d.writeUInt32BE(9, 0); d.write('pHYs', 4); d.writeUInt32BE(11811, 8); d.writeUInt32BE(11811, 12); d[16] = 1; d.writeUInt32BE(z.crc32(d.subarray(4, 17)), 17);
  fs.writeFileSync(O, Buffer.concat([s.subarray(0, 33), d, s.subarray(33)])); console.log(O); })();
