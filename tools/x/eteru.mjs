// 🎆 KHO VFX CHO SKILL GAME (anh 23/12) — lấy hiệu ứng từ bộ Eteru-ThreeJS-VFX (SunneV, Apache-2.0, 4.930 mẫu), dựng NGẦM ra khung nền trong suốt.
//   (Node ≥ 22; Windows: ELECTRON_RUN_AS_NODE=1 "D:/Microsoft VS Code/Code.exe" tools/x/eteru.mjs …)
//   cai                                  → tải bộ nguồn về máy (D:\tools\eteru-vfx · Mac ~/tools/eteru-vfx) + nối three.js có sẵn, không cần npm
//   tim [từ khoá] [--type slash] [--element Fire] [--role attack] [--max 4] [--n 40]   → tìm mẫu (tên tiếng Anh)
//   chup <id,id,…> --out <a.png> [--khung 6] [--o 200]      → bảng ảnh: mỗi hàng 1 mẫu, đặt trên màu sàn game
//   phim <id,id,…> --out <thư mục> [--w 480] [--fps 30]     → <id>.mp4 xem thử trên màu sàn game + <id>.jpg
//   xuat <id> --out <đường dẫn không đuôi> [--w 384] [--fps 24] [--tu 0] [--den giây] [--cot 8] [--style cinematic] [--mau "#a,#b,#c"]
//                                        → <out>.webp (bảng khung NỀN TRONG SUỐT) + <out>.json (cỡ khung, số khung, nhịp) để nối vào skill
// Luật dùng: chỉ chiêu lớn / cutscene / đòn kết, mỗi meme 1 hiệu ứng riêng (CLAUDE.md). Ghi công: assets/vfx-kho/README.md khi bê vào game.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn, execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'

const WIN = process.platform === 'win32'
const DIR = process.env.ETERU_DIR || (WIN ? 'D:/tools/eteru-vfx' : path.join(os.homedir(), 'tools/eteru-vfx'))
const TMP = WIN ? 'D:/tools/tmp/eteru' : path.join(os.tmpdir(), 'eteru')
const FF = WIN ? 'D:/tools/ffmpeg/ffmpeg.exe' : 'ffmpeg'
const [cmd, ...rest] = process.argv.slice(2)
const opt = (k, d) => { const i = rest.indexOf('--' + k); return i < 0 ? d : rest[i + 1] }
const pos = rest.filter((v, i) => !v.startsWith('--') && !(i && rest[i - 1].startsWith('--')))
const SAN = opt('san', '#4a4682').match(/[0-9a-f]{2}/gi).map(h => parseInt(h, 16))   // màu sàn sân Space (ARENA_THEMES.space.flat)

function cai() {
  if (!fs.existsSync(DIR)) execFileSync('git', ['clone', '-q', '--depth', '1', 'https://github.com/SunneV/Eteru-ThreeJS-VFX.git', DIR], { stdio: 'inherit', windowsHide: true })
  const m = path.join(DIR, 'node_modules/three'); fs.mkdirSync(m, { recursive: true })
  for (const f of ['three.module.min.js', 'three.core.min.js']) fs.copyFileSync(path.join(DIR, 'vendor', f), path.join(m, f))
  fs.writeFileSync(path.join(m, 'package.json'), JSON.stringify({ name: 'three', version: '0.187.0', type: 'module', main: 'three.module.min.js', exports: { '.': './three.module.min.js' } }))
  const b = path.join(DIR, 'mcp/render/browser.mjs'), s = fs.readFileSync(b, 'utf8')   // luật 24/11: trình duyệt ngầm không được mở loa
  if (!s.includes('--disable-audio-output')) fs.writeFileSync(b, s.replace("'--mute-audio',", "'--mute-audio','--disable-audio-output',"))
  console.log('✅ bộ nguồn ở ' + DIR)
}
const imp = f => import(pathToFileURL(path.join(DIR, f)).href)
if (cmd !== 'cai' && !fs.existsSync(DIR)) { console.log('❌ chưa có bộ nguồn, chạy: eteru.mjs cai'); process.exit(2) }

// chạy ffmpeg, đổ khung thô vào ống
function ff(args) {
  const p = spawn(FF, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true })
  const done = new Promise((ok, no) => { p.on('error', no); p.on('close', c => c ? no(Error('ffmpeg lỗi ' + c)) : ok()) })
  return { w: b => new Promise(r => p.stdin.write(b, r)), end: () => { p.stdin.end(); return done } }
}
// đè khung trong suốt lên nền đục, tại ô (ox, oy)
function over(dst, W, f, ox, oy) {
  for (let y = 0; y < f.height; y++) for (let x = 0; x < f.width; x++) {
    const i = (y * f.width + x) * 4, j = ((oy + y) * W + ox + x) * 4, a = f.data[i + 3] / 255
    if (a) for (let c = 0; c < 3; c++) dst[j + c] = f.data[i + c] * a + dst[j + c] * (1 - a)
  }
}
const nen = (W, H) => { const b = Buffer.alloc(W * H * 4); for (let i = 0; i < b.length; i += 4) { b[i] = SAN[0]; b[i + 1] = SAN[1]; b[i + 2] = SAN[2]; b[i + 3] = 255 } return b }

let R
async function khoi() {   // mở bộ dựng ngầm (1 trình duyệt) + chốt RAM
  const { createRenderer } = await imp('mcp/render/browser.mjs')
  R = createRenderer({ root: DIR, profiles: TMP })
  createRequire(import.meta.url)('./ram-guard.js')({ name: 'eteru', onLow: () => R.kill() })
  return imp('src/api/index.js')
}
async function dung(A, id, times, w, them = {}, mau = null) {
  const { resolved, state } = await A.settings('fx:' + id, them)
  if (mau) { state.colors = mau; if (resolved.palette) resolved.palette = mau }   // bộ nguồn không nhận màu qua settings → gán thẳng
  const T = typeof times === 'function' ? times(state.duration / ((state.energy || 1) * (state.rate || 1))) : times
  return { T, frames: await R.render({ doc: resolved, settings: state, times: T, width: w, height: w, transparent: true }) }
}
const deu = (n, a = 0.06, b = 0.92) => d => Array.from({ length: n }, (_, i) => +(d * (a + (b - a) * i / (n - 1))).toFixed(3))
const ids = () => pos[0].split(',').map(Number)

async function main() {
  if (cmd === 'cai') return cai()
  if (cmd === 'tim') {
    const A = await imp('src/api/index.js'), f = {}
    for (const k of ['type', 'element', 'role', 'scale', 'collection', 'archetype', 'kind']) if (opt(k)) f[k] = opt(k)
    let all = [], c; do { const r = A.search(pos[0] || '', f, { limit: 200, cursor: c }); all.push(...r.items); c = r.next } while (c)
    all = all.filter(e => e.seconds <= +opt('max', 99)); console.log(all.length + ' mẫu')
    for (const e of all.slice(0, +opt('n', 40))) console.log([e.id, e.name, e.type, e.element, e.scale, e.seconds + 's', e.collection].join(' | '))
    return
  }
  const A = await khoi(), out = opt('out')
  if (!out) throw Error('thiếu --out')
  if (cmd === 'chup') {
    const L = ids(), n = +opt('khung', 6), o = +opt('o', 200), hai = +opt('doi', 1), rows = Math.ceil(L.length / hai), W = o * n * hai, H = o * rows, img = nen(W, H), nhan = []
    for (const [k, id] of L.entries()) {
      const ox = (k % hai) * o * n, oy = Math.floor(k / hai) * o
      try { const { frames } = await dung(A, id, deu(n), o); frames.forEach((f, i) => over(img, W, f, ox + i * o, oy)) } catch (e) { console.log('⚠️', id, e.message.slice(0, 120)) }
      nhan.push(`drawtext=fontfile='${WIN ? 'C\\:/Windows/Fonts/arialbd.ttf' : '/System/Library/Fonts/Supplemental/Arial Bold.ttf'}':text='${id}':x=${ox + 4}:y=${oy + 4}:fontsize=20:fontcolor=black:box=1:boxcolor=white@0.8`)
    }
    const p = ff(['-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-i', '-', '-vf', nhan.join(','), '-frames:v', '1', '-q:v', '3', out]); await p.w(img); await p.end()
  } else if (cmd === 'phim') {
    const w = +opt('w', 480), fps = +opt('fps', 30); fs.mkdirSync(out, { recursive: true })
    for (const id of ids()) {
      if (fs.existsSync(path.join(out, id + '.jpg'))) continue   // chạy lại là tiếp
      try {
        const { frames } = await dung(A, id, d => Array.from({ length: Math.round(Math.min(d, 8) * fps) }, (_, i) => +(i / fps).toFixed(4)), w)
        let best = 0, bi = 0   // ảnh bìa = khung phủ nhiều nhất
        const p = ff(['-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${w}`, '-r', String(fps), '-i', '-', '-c:v', 'libx264', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(out, id + '.mp4')])
        for (const [i, f] of frames.entries()) { let s = 0; for (let j = 3; j < f.data.length; j += 64) s += f.data[j]; if (s > best) { best = s; bi = i } const b = nen(w, w); over(b, w, f, 0, 0); await p.w(b) }
        await p.end()
        const b = nen(w, w); over(b, w, frames[bi], 0, 0); const q = ff(['-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${w}`, '-i', '-', '-vf', 'scale=240:-1', '-frames:v', '1', '-q:v', '4', path.join(out, id + '.jpg')]); await q.w(b); await q.end()
        console.log('✅', id, frames.length + ' khung')
      } catch (e) { console.log('⚠️', id, e.message.slice(0, 160)) }
    }
  } else if (cmd === 'xuat') {
    const id = ids()[0], w = +opt('w', 384), fps = +opt('fps', 24), cot = +opt('cot', 8), them = { style: opt('style', 'cinematic') }
    const mau = opt('mau') ? opt('mau').split(',') : null
    if (mau && (mau.length !== 3 || mau.some(m => !/^#[0-9a-f]{6}$/i.test(m)))) throw Error('--mau cần đúng 3 màu: "#đậm,#chính,#sáng"')
    const { T, frames } = await dung(A, id, d => { const a = +opt('tu', 0), b = Math.min(d, +opt('den', d)); return Array.from({ length: Math.round((b - a) * fps) }, (_, i) => +(a + i / fps).toFixed(4)) }, w, them, mau)
    // cắt sát: khung chung nhỏ nhất chứa mọi điểm có màu
    let x0 = w, y0 = w, x1 = 0, y1 = 0
    for (const f of frames) for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) if (f.data[(y * w + x) * 4 + 3] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
    if (x1 < x0) throw Error('hiệu ứng trống')
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1, hang = Math.ceil(frames.length / cot), W = cw * cot, H = ch * hang
    if (W > 8192 || H > 8192) throw Error(`bảng khung ${W}x${H} quá lớn, giảm --w / --fps hoặc cắt --tu --den`)
    const img = Buffer.alloc(W * H * 4)
    frames.forEach((f, i) => { const ox = (i % cot) * cw, oy = Math.floor(i / cot) * ch; for (let y = 0; y < ch; y++) Buffer.from(f.data.buffer, f.data.byteOffset + ((y + y0) * w + x0) * 4, cw * 4).copy(img, ((oy + y) * W + ox) * 4) })
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true })
    const p = ff(['-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-i', '-', '-frames:v', '1', '-c:v', 'libwebp', '-quality', '88', out + '.webp']); await p.w(img); await p.end()
    fs.writeFileSync(out + '.json', JSON.stringify({ nguon: 'Eteru-ThreeJS-VFX #' + id + ' (SunneV, Apache-2.0)', w: cw, h: ch, cot, n: T.length, fps, tamX: w / 2 - x0, tamY: w / 2 - y0 }))
    console.log(`✅ ${out}.webp ${W}x${H} · ${T.length} khung ${cw}x${ch} · ${(fs.statSync(out + '.webp').size / 1024).toFixed(0)} KB`)
  } else throw Error('lệnh: cai | tim | chup | phim | xuat')
}
main().then(() => R && R.close()).then(() => process.exit(0), async e => { console.log('❌', e.message); try { await R?.close() } catch {} process.exit(1) })
