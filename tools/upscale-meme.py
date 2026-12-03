#!/usr/bin/env python3
"""🔍 PHÓNG NÉT ẢNH MEME (anh 03/12) — giữ NGUYÊN hình gốc, chỉ làm nét, từng con một, NHƯỜNG MÁY.
Dùng Real-ESRGAN chạy tại máy (~/tools/realesrgan, github.com/xinntao/Real-ESRGAN v0.2.5.0), không gửi ảnh đi đâu.
  python3 tools/upscale-meme.py duolingo huhcat      # đúng các con này
  python3 tools/upscale-meme.py --all                # mọi meme ảnh còn nhỏ (con đã có trong out/upscale thì bỏ qua)
Ảnh ra nằm ở out/upscale/<key>/ (KHÔNG đè ảnh trong game). Cỡ ra giữ đúng tỉ lệ ảnh gốc, cạnh dài tới ~1024."""
import glob, os, queue, subprocess, sys, tempfile, threading, time
import numpy as np
from PIL import Image, ImageChops, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOL = os.path.expanduser('~/tools/realesrgan')
OUT = os.path.join(ROOT, 'out', 'upscale')
opt = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
GPU, TILE = opt('--gpu', ''), opt('--tile', '256')   # --gpu 0/1: chọn card đồ hoạ
MODEL = opt('--model', 'realesrgan-x4plus')    # --model realesr-animevideov3-x4: nhanh, ổn định giữa các khung (ảnh động)
TO, TEX = int(opt('--to', '1024')), 0.85        # cạnh dài đích · trả lại bao nhiêu VÂN của ảnh gốc (lông, vải, hạt) mà AI làm phẳng mất


def bleed(im):
    """màu tràn ra vùng trong suốt → phóng xong mép không dính viền đen"""
    a = im.getchannel('A')
    lim = 8 if '--soft' in sys.argv else 200      # --soft: ảnh có phần MỜ DẦN (chân Crunchy Cat, Bruce Lee) → giữ màu gốc cả chỗ mờ
    hard = a.point(lambda v: 255 if v > lim else 0)
    base = Image.composite(im.convert('RGB'), Image.new('RGB', im.size), hard)
    out, cov = base.copy(), hard
    for r in (2, 4, 8, 16, 40):
        bl = np.asarray(base.filter(ImageFilter.GaussianBlur(r)), dtype=np.float32)
        bm = hard.filter(ImageFilter.GaussianBlur(r))
        m = np.asarray(bm, dtype=np.float32)[..., None]
        fill = Image.fromarray(np.clip(np.where(m > 3, bl * 255 / np.maximum(m, 1), 0), 0, 255).astype('uint8'))
        new = ImageChops.subtract(bm.point(lambda v: 255 if v > 3 else 0), cov)
        out.paste(fill, (0, 0), new)
        cov = ImageChops.lighter(cov, new)
    return out


def texture(hi, org, s):
    """đường nét lấy bản nét; chỗ nào ảnh gốc có vân mà bản nét phẳng đi thì trả vân về (không đụng viền đã nét)"""
    f = lambda im: np.asarray(im, dtype=np.float32)
    H, O = f(hi), f(org)
    bh, bo = H - f(hi.filter(ImageFilter.GaussianBlur(s))), O - f(org.filter(ImageFilter.GaussianBlur(s)))
    d = np.where(np.abs(bo) > np.abs(bh), bo - bh, 0) * TEX
    return Image.fromarray(np.clip(H + d, 0, 255).astype('uint8'))


def differs(a, b):
    """lệch màu trung bình so với ảnh gốc (chỉ phần thấy được) — lớn = ảnh hỏng"""
    a, b = [np.asarray(x.convert('RGBA').resize((64, 64), Image.BOX), dtype=np.float32) for x in (a, b)]
    m = a[..., 3] > 128
    return float(np.abs(a[..., :3] - b[..., :3])[m].mean()) if m.any() else 0.0


def edge(a, W, H, k):
    """mép: chỉ làm mịn chỗ mép CỨNG răng cưa; ria / lông mảnh và chỗ mờ dần thì giữ y ảnh gốc"""
    f = lambda im: np.asarray(im, dtype=np.float32)
    soft = a.resize((W, H), Image.BICUBIC)
    sharp = np.clip((f(soft.filter(ImageFilter.GaussianBlur(k * 0.45))) - 128) * min(2.6, k) + 128, 0, 255)
    hard = f(a.filter(ImageFilter.MaxFilter(5))) - f(a.filter(ImageFilter.MinFilter(5)))          # 255 = mép cứng
    thin = f(a) - f(a.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5)))          # phần mảnh bị bào mất
    w = np.clip((hard - 170) / 60, 0, 1)
    up = lambda m: f(Image.fromarray(m.astype('uint8')).resize((W, H), Image.BILINEAR))
    w, keep = up(w * 255) / 255, up(np.where(thin > 40, np.clip(thin, 0, 255), 0))
    return Image.fromarray(np.clip(np.maximum(f(soft) * (1 - w) + sharp * w, np.minimum(keep, f(soft))), 0, 255).astype('uint8'))


def upscale(src, dst, gpu=GPU):
    im = Image.open(src)
    if getattr(im, 'n_frames', 1) > 1:
        return 'ảnh động, bỏ qua'
    im = im.convert('RGBA')
    w, h = im.size
    k = min(4.0, TO / max(w, h))
    if k < (1.2 if '--img' in sys.argv else 1.8):             # ảnh gốc từ ~570px: đủ nét cả lúc máy zoom cận
        return 'đã đủ nét'
    W, H = round(w * k), round(h * k)
    rgb = bleed(im)
    with tempfile.TemporaryDirectory() as t:
        rgb.save(t + '/i.png')
        r = subprocess.run(['taskpolicy', '-b', TOOL + '/realesrgan-ncnn-vulkan', '-i', t + '/i.png', '-o', t + '/o.png',
                            '-n', MODEL.replace('-x4', '') if 'video' in MODEL else MODEL, '-s', '4', '-t', TILE, '-m', TOOL + '/models'] + (['-g', gpu] if gpu else []), capture_output=True, text=True)
        if '--log' in sys.argv:
            print([l for l in r.stderr.splitlines() if l.startswith('[')][:4], flush=True)
        if not os.path.exists(t + '/o.png'):
            raise RuntimeError((r.stderr or 'không ra ảnh')[-300:])
        hi = Image.open(t + '/o.png').convert('RGB').resize((W, H), Image.LANCZOS)
    hi = texture(hi, rgb.resize((W, H), Image.LANCZOS), 1.6 * k)
    al = edge(im.getchannel('A'), W, H, k)
    hi.putalpha(al)
    if differs(im, hi) > 9:
        raise RuntimeError('ảnh ra khác ảnh gốc, KHÔNG lưu')
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    hi.save(dst, quality=90, method=6)
    return f'{w}x{h} → {W}x{H}'


def main():
    every = '--all' in sys.argv
    keys = sorted(os.path.basename(os.path.dirname(f)) for f in glob.glob(ROOT + '/assets/avatars/*/avatarUrl.*')) if every \
        else [a for a in sys.argv[1:] if not a.startswith('--') and not a.isdigit()]
    end = time.time() + (int(sys.argv[sys.argv.index('--sec') + 1]) if '--sec' in sys.argv else 10 ** 9)   # --sec N: làm N giây rồi nghỉ, chạy lại là làm tiếp
    jobs = queue.Queue()
    if '--img' in sys.argv:                             # 🎞️ ẢNH ĐỘNG: --img boxingcat/BX_V [--n 4] → mọi khung của bộ đó, ra out/upscale-img/
        keys = sorted(f for x in opt('--img', '').split(',') for f in glob.glob(f'{ROOT}/assets/img/{x}*.webp'))[:int(opt('--n', '9999'))]
        for i, src in enumerate(keys, 1):
            dst = os.path.join(ROOT, 'out', 'upscale-img', opt('--tag', ''), os.path.relpath(src, ROOT + '/assets/img'))
            if not os.path.exists(dst):
                jobs.put((i, src.split('/')[-2], os.path.basename(src), src, dst))
        every = True
    for i, key in enumerate([] if '--img' in sys.argv else keys, 1):
        for src in sorted(glob.glob(f'{ROOT}/assets/avatars/{key}/*.*')):
            name = os.path.basename(src)
            dst = os.path.join(OUT, key, os.path.splitext(name)[0] + '.webp')
            if not name.startswith('thumb') and not (every and os.path.exists(dst)):
                jobs.put((i, key, name, src, dst))

    def work(gpu):
        while time.time() < end:
            try:
                i, key, name, src, dst = jobs.get_nowait()
            except queue.Empty:
                return
            t0 = time.time()
            try:
                msg = upscale(src, dst, gpu)
            except Exception as e:
                msg = f'❌ lỗi: {e}'
            if msg == 'đã đủ nét' and every:
                continue
            print(f'[{i}/{len(keys)}] {key} {"" if name.startswith("avatarUrl") else name + " "}· {msg} · {time.time() - t0:.0f}s', flush=True)

    ts = [threading.Thread(target=work, args=(g,)) for g in (['0', '0'] if '--x2' in sys.argv else [GPU])]   # --x2: 2 con cùng lúc trên card Radeon (⛔ KHÔNG dùng card Intel = --gpu 1: trả về ảnh ĐEN, 03/12)
    [t.start() for t in ts]
    [t.join() for t in ts]
    print('⏸️ nghỉ, chạy lại là làm tiếp' if jobs.qsize() else '✅ XONG HẾT')


if __name__ == '__main__':
    main()
