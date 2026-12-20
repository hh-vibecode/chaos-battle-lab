# -*- coding: utf-8 -*-
"""TRAILER 4K Final Part 2 (anh 20/12: "trailer 4k tầm 25–30s, cắt + edit nhạc hay, KHÔNG SPOIL"; "xài nhạc anime, mỗi bài 4–5s thôi";
"ghép sao cháy là được"; "lấy mấy đoạn cao trào").
  python3 trailer.py      → Desktop/Meme Battles/Final 2 - TRAILER 4K.mp4
6 khối = 6 đoạn ĐỈNH của 6 bài nhạc anime (vào đúng phách mạnh), mỗi khối 4–5 cảnh cắt theo phách, đầu khối loé trắng,
hết khối 6 cắt đen → BOOM + chữ FINAL PART 2. KHÔNG dùng: Boxing Cat, Chill chết, Gigachad tro / sống lại, mọi cảnh kết, after credit.
Giờ cảnh = giờ trong CẢ PHIM (bản sửa 5A 20/12); tự đổi sang file 4K từng phần."""
import os, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
G = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../..')
DT = os.path.expanduser('~/Desktop/Meme Battles/Final 2 - BAN CUOI 4K')
TEN = ['Phan 1', 'Phan 2', 'Phan 3', 'Phan 4', 'Phan 5', 'Phan 6', 'Phan 7 (after credit)']
KH = [2730, 1406, 1605, 1437, 2385, 4044, 73]; MOC = np.cumsum([0] + KH)          # mốc khung đầu từng phần
TMP = G + '/out/trailer-f2'; RA = os.path.expanduser('~/Desktop/Meme Battles/Final 2 - TRAILER 4K.mp4')
AU = G + '/assets/audio/'; FONT = os.path.expanduser('~/Projects/meme-anime-lab/lab/fonts/Anton-Regular.ttf')
W, H, FPS = 3840, 2160, 24
# (bài nhạc, giây vào = phách mạnh, [(giờ cảnh trong phim, số giây)])
KHOI = [
  ('pain_theme.mp3',   6.72,  [(60.0, 1.5), (65.0, 1.3), (282.45, 1.8)]),                                   # bóng Friend · mắt loé · nụ cười
  ('mus_girei.m4a',  120.15,  [(29.5, 1.2), (31.0, .8), (36.0, .8), (253.0, .8), (254.5, .8)]),             # Chill đấm Pain
  ('mus_kokuten.m4a', 61.17,  [(77.5, 1.3), (79.0, 1.3), (92.5, .65), (93.5, 1.3)]),                         # Gigachad Titan
  ('mus_kusari.m4a', 104.56,  [(319.2, 1.0), (333.5, 1.0), (337.5, .5), (342.0, 1.0), (354.5, 1.0)]),       # Banana chạy · Clap · Ninja ấn · phong ấn · Doge haki
  ('mus_jjk_toji.m4a', 147.48, [(365.0, .871), (356.6, .871), (370.2, .871), (182.0, .871), (383.0, .871)]),  # Doge đen · nắm đấm haki · Rinnegan · nổ · biển lửa (bỏ 369: có thần mèo Xiêm trên mây = spoil)
  ('mus_senya.m4a',   88.01,  [(125.5, .418), (127.5, .836), (110.5, .418), (414.5, .836), (417.0, .836), (437.0, .418), (438.5, .836)]),   # dồn từng phách → cùng gào
]
TITLE_S = 2.8
# 🎌 (anh 20/12 "làm trông như trailer anime") chữ PV đè lên cảnh: chữ trắng giãn cách, gạch mảnh 2 bên, hiện / tắt nhanh — KHÔNG kể cốt truyện
CHU = {(0, 0): 'THE LAST WAR', (2, 1): 'EVERY LEGEND RISES', (3, 0): 'ONE LAST CHANCE'}
def chu_png(txt, ra):
    if os.path.exists(ra): return ra
    f = ImageFont.truetype(FONT, 190); im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im); sp = 34
    w = sum(d.textlength(c, font=f) for c in txt) + sp * (len(txt) - 1); x = (W - w) / 2; y = H * .70
    bong = Image.new('RGBA', (W, H)); db = ImageDraw.Draw(bong); xx = x
    for c in txt: db.text((xx, y), c, font=f, fill=(0, 0, 0, 230)); xx += d.textlength(c, font=f) + sp
    im.alpha_composite(bong.filter(ImageFilter.GaussianBlur(22)))
    for c in txt: d.text((x, y), c, font=f, fill=(246, 242, 236, 255)); x += d.textlength(c, font=f) + sp
    gy = y + 120; L = 260; g = 70
    for x0, x1 in (((W - w) / 2 - g - L, (W - w) / 2 - g), ((W + w) / 2 + g, (W + w) / 2 + g + L)): d.rectangle([x0, gy - 4, x1, gy + 4], fill=(200, 24, 32, 255))
    im.save(ra); return ra
def chay(*a): subprocess.run(a, check=True, timeout=1800)
def phan(t):
    f = round(t * FPS); q = int(np.searchsorted(MOC, f, side='right') - 1); return q, (f - MOC[q]) / FPS
def cat(i, t, n, flash, chu=None):
    ra = f'{TMP}/c{i:02d}.mp4'
    if os.path.exists(ra) and os.path.exists(ra[:-4] + '.wav'): return ra
    q, s = phan(t); src = f'{DT}/{TEN[q]} - 4K - chi hinh (khong tieng).mp4'
    vf = 'setsar=1' + (',fade=t=in:st=0:d=0.17:color=white' if flash else '')
    if chu:
        png = chu_png(chu, f'{TMP}/chu{i:02d}.png'); d = n / FPS
        chay('ffmpeg', '-v', 'error', '-y', '-ss', f'{s:.4f}', '-i', src, '-loop', '1', '-i', png, '-filter_complex',
             f'[0:v]{vf}[v];[1:v]format=rgba,fade=t=in:st=0.08:d=0.12:alpha=1,fade=t=out:st={d - 0.22:.3f}:d=0.15:alpha=1[c];[v][c]overlay=0:0:shortest=1',
             '-frames:v', str(n), '-r', '24', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-an', ra)
    else: chay('ffmpeg', '-v', 'error', '-y', '-ss', f'{s:.4f}', '-i', src, '-frames:v', str(n), '-vf', vf, '-r', '24', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-an', ra)
    q2, s2 = phan(t); a = f'{G}/out/fin2-4k/tieng-{q2 + 1}.wav'                  # tiếng của chính cảnh (để nhỏ dưới nhạc)
    chay('ffmpeg', '-v', 'error', '-y', '-ss', f'{s2:.4f}', '-t', f'{n / FPS:.4f}', '-i', a, '-ac', '2', '-ar', '48000', '-af', f'apad=whole_dur={n / FPS:.4f},afade=t=out:st={max(0, n / FPS - .03):.4f}:d=0.03', ra[:-4] + '.wav')
    return ra
def title():
    ra = f'{TMP}/title.mp4'
    if os.path.exists(ra): return ra
    n = round(TITLE_S * FPS); F1 = ImageFont.truetype(FONT, 470); F2 = ImageFont.truetype(FONT, 160); F3 = ImageFont.truetype(FONT, 92)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '24', '-i', '-', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', ra], stdin=subprocess.PIPE)
    base = Image.new('RGB', (W, H)); d = ImageDraw.Draw(base)
    def ctext(y, s, f, fill, sp=0):
        w = sum(d.textlength(c, font=f) for c in s) + sp * (len(s) - 1); x = (W - w) / 2
        for c in s: d.text((x, y), c, font=f, fill=fill); x += d.textlength(c, font=f) + sp
    ctext(H * .17, 'MEME LORE', F3, (170, 160, 150), 44); ctext(H * .25, 'FINAL', F1, (240, 234, 224), 40)
    d.rectangle([W * .5 - 520, H * .555, W * .5 + 520, H * .555 + 8], fill=(200, 24, 32)); ctext(H * .58, 'PART  2', F2, (214, 28, 36), 60)
    ctext(H * .83, 'COMING SOON', F3, (150, 140, 132), 50)
    glow = base.filter(ImageFilter.GaussianBlur(28)); A0 = np.asarray(base).astype(np.float32); GL = np.asarray(glow).astype(np.float32)
    for k in range(n):
        t = k / FPS; z = 1 + .10 * np.exp(-t * 7) + .02 * t                                      # đập vào rồi trôi chậm
        im = base.resize((round(W * z), round(H * z)), Image.BILINEAR); x0, y0 = (im.width - W) // 2, (im.height - H) // 2
        a = np.asarray(im.crop((x0, y0, x0 + W, y0 + H))).astype(np.float32); a += GL * (.9 * np.exp(-t * 4))
        if t < .12: a = a + (255 - a) * (1 - t / .12)                                               # loé trắng lúc BOOM
        if t > TITLE_S - .5: a *= max(0, (TITLE_S - t) / .5)                                       # tắt dần cuối
        p.stdin.write(a.clip(0, 255).astype(np.uint8).tobytes())
    p.stdin.close(); p.wait(); return ra
if __name__ == '__main__':
    os.makedirs(TMP, exist_ok=True); ds, nhac, hieu, t0, i = [], [], [], 0.0, 0
    for bai, vao, canh in KHOI:
        nk = 0
        for j, (t, d) in enumerate(canh):
            n = round(d * FPS); ds.append(cat(i, t, n, j == 0, CHU.get((len(nhac), j)))); nk += n; i += 1
        nhac.append((bai, vao, nk / FPS, t0)); hieu.append(t0); t0 += nk / FPS
        print(bai, f'{nk / FPS:.2f}s', flush=True)
    ds.append(title()); T = t0 + TITLE_S
    open(f'{TMP}/ds.txt', 'w').write(''.join(f"file '{c}'\n" for c in ds))
    chay('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{TMP}/ds.txt', '-c', 'copy', f'{TMP}/hinh.mp4')
    # tiếng: nhạc ghép đúng mốc khối + tiếng cảnh (nhỏ) + cú đập đầu khối + BOOM chữ
    ins, fl = [], []
    for k, (bai, vao, dai, at) in enumerate(nhac):
        ins += ['-ss', f'{vao:.3f}', '-t', f'{dai + .02:.3f}', '-i', AU + bai]
        fl.append(f'[{k}:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.012,afade=t=out:st={dai - .04:.3f}:d=0.04,volume=1.0,adelay={int(at * 1000)}|{int(at * 1000)}[m{k}]')
    m = len(nhac); ins += ['-f', 'concat', '-safe', '0', '-i', f'{TMP}/dsa.txt']
    open(f'{TMP}/dsa.txt', 'w').write(''.join(f"file '{c[:-4]}.wav'\n" for c in ds[:-1]))
    fl.append(f'[{m}:a]volume=0.35[fx]')
    ins += ['-i', AU + 'cine_impact_jr1.mp3', '-i', AU + 'ep3_end_boom.mp3']
    fl += [f'[{m + 1}:a]aresample=48000,aformat=channel_layouts=stereo,asplit={len(hieu) - 1}' + ''.join(f'[h{k}]' for k in range(1, len(hieu)))]
    for k in range(1, len(hieu)): fl.append(f'[h{k}]atrim=0:1.2,afade=t=out:st=0.8:d=0.4,volume=0.45,adelay={int(hieu[k] * 1000)}|{int(hieu[k] * 1000)}[hh{k}]')
    fl.append(f'[{m + 2}:a]aresample=48000,aformat=channel_layouts=stereo,volume=1.1,adelay={int(t0 * 1000)}|{int(t0 * 1000)}[boom]')
    tat = ''.join(f'[m{k}]' for k in range(m)) + '[fx]' + ''.join(f'[hh{k}]' for k in range(1, len(hieu))) + '[boom]'
    fl.append(f'{tat}amix=inputs={m + 1 + len(hieu) - 1 + 1}:normalize=0,atrim=0:{T:.3f},loudnorm=I=-14:TP=-1.5:LRA=11[a]')
    chay('ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fl), '-map', '[a]', '-ar', '48000', f'{TMP}/tieng.wav')
    chay('ffmpeg', '-v', 'error', '-y', '-i', f'{TMP}/hinh.mp4', '-i', f'{TMP}/tieng.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium',
         '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart', RA)
    print('XONG', RA, f'{T:.2f}s', flush=True)
