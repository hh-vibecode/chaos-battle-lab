# -*- coding: utf-8 -*-
"""Lên 4K (3840x2160, 24 hình/giây) rồi ghép nhiều cảnh — CHỈ Mac. Bị ngắt thì chạy lại đúng lệnh là tiếp từ khúc đang dở.
  python3 tools/anime2d/len_4k.py out/fin2-4k/canh.json            # làm hết + ghép hình
canh.json = {"lam": "<thư mục làm>", "ra": "<hình ghép>.mp4", "canh": [{"ten","nguon","mau":"bt709|bt601","giay":"<module>" nếu là cảnh giấy}]}
- Cảnh GIẤY: vẽ lại thẳng ở 4K bằng code (AI phóng làm mất hạt giấy). Cảnh AI / phim 1080p: Real-ESRGAN bản nhẹ (realesr-animevideov3).
- Mọi khúc cùng thông số nén + nhãn màu bt709 → ghép chép thẳng, không nén lại."""
import sys, os, json, subprocess, shutil, time, re
from concurrent.futures import ThreadPoolExecutor
DAY = os.path.dirname(os.path.abspath(__file__)); RS = os.path.expanduser('~/tools/realesrgan'); KHUC = 96
W, H = 3840, 2160
NEN = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-g', '48', '-colorspace', 'bt709', '-color_primaries', 'bt709',
       '-color_trc', 'bt709', '-color_range', 'tv', '-r', '24', '-video_track_timescale', '12288', '-an']
RA709 = 'out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1'

def dem(f):
    o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f], capture_output=True, text=True, timeout=120).stdout
    return int(re.sub(r'\D', '', o) or 0)
def ram():   # MB còn dùng được
    o = subprocess.run(['vm_stat'], capture_output=True, text=True).stdout; g = lambda k: int(re.search(k + r':\s+(\d+)', o).group(1))
    return (g('Pages free') + g('Pages inactive') + g('Pages speculative') + g('Pages purgeable')) * int(re.search(r'page size of (\d+)', o).group(1)) // 2**20
def cho_ram(san=2500):
    for i in range(60):
        if ram() > san: return
        print(f'  RAM còn {ram()} MB, chờ', flush=True); time.sleep(20)
    raise SystemExit('RAM thấp quá lâu, dừng')
def khuc(n): return [(a, min(a + KHUC, n)) for a in range(0, n, KHUC)]

def nen_png(d, n, ra):
    t = ra + '.tam.mp4'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', '24', '-i', f'{d}/%04d.png', '-vf', f'scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos:{RA709},crop={W}:{H}', *NEN, t], check=True, timeout=900)
    if dem(t) != n: raise RuntimeError(f'{ra}: thiếu khung {dem(t)}/{n}')
    os.replace(t, ra); shutil.rmtree(d)

def canh_ai(c, lam, n, xong):
    s = c['ten']; con = [(i, a, b) for i, (a, b) in enumerate(khuc(n)) if not os.path.exists(f'{lam}/{s}-{i:02d}.mp4')]
    if not con: return
    goc = f'{lam}/_{s}'; shutil.rmtree(goc, ignore_errors=True); os.makedirs(goc + '/g')
    w = int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width', '-of', 'csv=p=0', c['nguon']], capture_output=True, text=True).stdout.strip().strip(','))
    phong = '2' if w >= 1900 else '4'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', c['nguon'], '-vf', f"scale=in_color_matrix={c['mau']}:in_range=tv:flags=accurate_rnd+full_chroma_int,format=rgb24,fps=24", '-fps_mode', 'passthrough', '-start_number', '0', f'{goc}/g/%05d.png'], check=True, timeout=600)
    if len(os.listdir(goc + '/g')) != n: raise SystemExit(f'{s}: tách ra {len(os.listdir(goc+"/g"))} khung, cần {n}')
    with ThreadPoolExecutor(1) as P:          # vừa phóng khúc sau (GPU) vừa nén khúc trước (CPU); tối đa 2 khúc trên ổ
        cho = None
        for i, a, b in con:
            cho_ram(); v, r = f'{goc}/v{i}', f'{goc}/r{i}'; t0 = time.time()
            for lan in (1, 2):
                for d in (v, r): shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
                day = {k for x, y in c.get('day', []) for k in range(x, y + 1)}      # 'day': [[đầu, cuối]] = cú máy chi tiết li ti (thành phố xa): bản nhẹ ra vân mê cung → realesrgan-x4plus
                try:
                    for mo_hinh, K in (('realesr-animevideov3', [k for k in range(a, b) if k not in day]), ('realesrgan-x4plus', [k for k in range(a, b) if k in day])):
                        if not K: continue
                        shutil.rmtree(v); os.makedirs(v)
                        for k in K: os.link(f'{goc}/g/{k:05d}.png', f'{v}/{k-a:04d}.png')
                        subprocess.run(['./realesrgan-ncnn-vulkan', '-i', os.path.abspath(v), '-o', os.path.abspath(r), '-n', mo_hinh, '-s', '4' if 'x4' in mo_hinh else phong, '-f', 'png'], cwd=RS, check=True, timeout=2400, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                except (subprocess.CalledProcessError, subprocess.TimeoutExpired) as e: print('  phóng lỗi:', type(e).__name__, flush=True)
                if len(os.listdir(r)) == b - a: break
            else: raise SystemExit(f'{s} khúc {i}: phóng hỏng 2 lần')
            shutil.rmtree(v)
            if cho: cho.result()
            cho = P.submit(nen_png, r, b - a, f'{lam}/{s}-{i:02d}.mp4'); xong(s, b - a, time.time() - t0)
        if cho: cho.result()
    shutil.rmtree(goc)

_M = None
def _mo(mod):
    global _M; sys.argv = ['x']; sys.path.insert(0, DAY); import importlib; _M = importlib.import_module(mod)
def _ve(f): return _M.frame(f).convert('RGB').tobytes()
def canh_giay(c, lam, n, xong):
    s = c['ten']; con = [(i, a, b) for i, (a, b) in enumerate(khuc(n)) if not os.path.exists(f'{lam}/{s}-{i:02d}.mp4')]
    if not con: return
    from multiprocessing import Pool
    os.environ['A2D_4K'] = '1'
    with Pool(int(os.environ.get('LUONG', 5)), initializer=_mo, initargs=(c['giay'],)) as P:
        for i, a, b in con:
            cho_ram(); t0 = time.time(); ra = f'{lam}/{s}-{i:02d}.mp4'; t = ra + '.tam.mp4'
            p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '24', '-i', '-', '-vf', f'scale={RA709}', *NEN, t], stdin=subprocess.PIPE)
            for x in P.imap(_ve, range(a, b), chunksize=1):
                if len(x) != W * H * 3: raise SystemExit('khung giấy không phải 4K')
                p.stdin.write(x)
            p.stdin.close()
            if p.wait() or dem(t) != b - a: raise SystemExit(f'{ra} hỏng')
            os.replace(t, ra); xong(s, b - a, time.time() - t0)

if __name__ == '__main__':
    cf = json.load(open(sys.argv[1])); lam = cf['lam']; os.makedirs(lam, exist_ok=True); C = cf['canh']
    for c in C:     # 'n' ghi sẵn khi nguồn hụt khung ở chỗ nối (fps=24 tự bù khung cho khớp tiếng)
        c['n'] = c.get('n') or dem(c['nguon'])
    tong = sum(c['n'] for c in C); co = sum(b - a for c in C for i, (a, b) in enumerate(khuc(c['n'])) if os.path.exists(f"{lam}/{c['ten']}-{i:02d}.mp4")); dau = time.time(); moi = 0
    def xong(s, k, giay):
        global moi; moi += k; tl = time.time() - dau
        print(f"{time.strftime('%H:%M')} {s} +{k} khung {giay:.0f}s | {co+moi}/{tong} | còn ~{tl/moi*(tong-co-moi)/60:.0f} phút | RAM trống {ram()} MB", flush=True)
    for c in C: (canh_giay if c.get('giay') else canh_ai)(c, lam, c['n'], xong)
    ds = lam + '/ds.txt'; open(ds, 'w').write(''.join(f"file '{os.path.abspath(lam)}/{c['ten']}-{i:02d}.mp4'\n" for c in C for i in range(len(khuc(c['n'])))))
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', ds, '-c', 'copy', '-bsf:v', 'setts=pts=round(PTS/512)*512:dts=round(DTS/512)*512,h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0', '-movflags', '+faststart', cf['ra']], check=True, timeout=900)
    print('XONG HÌNH', cf['ra'], dem(cf['ra']), '/', tong, flush=True)
