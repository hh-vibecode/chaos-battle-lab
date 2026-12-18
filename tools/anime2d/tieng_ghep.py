# -*- coding: utf-8 -*-
"""Ghép TIẾNG nhiều cảnh theo canh.json của len_4k.py: chỉnh to nhỏ ĐỀU từng cảnh (1 mức cố định / cảnh, không bóp động), đệm đúng số khung, vuốt 10ms chỗ nối.
  python3 tools/anime2d/tieng_ghep.py out/fin2-4k/canh.json out/fin2-4k/tieng.m4a [-16]"""
import sys, json, subprocess, re, os
from concurrent.futures import ThreadPoolExecutor
cf = json.load(open(sys.argv[1])); ra = sys.argv[2]; DICH = float(sys.argv[3]) if len(sys.argv) > 3 else -16.0; SR = 48000
def khung(c):
    return c.get('n') or int(re.sub(r'\D', '', subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', c['nguon']], capture_output=True, text=True).stdout))
def do_to(f):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary')[-1]
    I = float(re.search(r'I:\s+(-?[\d.]+)', e).group(1))
    if I < -60: raise SystemExit(f'{f}: CÂM — làm tiếng cho cảnh này trước (mẫu: fin2_1fg/tieng_1e.py)')
    return I, float(re.search(r'Peak:\s+(-?[\d.]+)', e).group(1))
def mot(c):
    n = khung(c); mau = round(n / 24 * SR); I, P = do_to(c['nguon']); g = DICH - I; t = f"{cf['lam']}/{c['ten']}.wav"
    d = n / 24
    # limiter chạy ở 4x mẫu để đỉnh thật (true peak) không vọt
    af = f"aresample={SR*4},aformat=channel_layouts=stereo,volume={g:.2f}dB,alimiter=limit=0.84:level=false:attack=2:release=60,aresample={SR},apad,atrim=end_sample={mau},afade=t=in:d=0.01,afade=t=out:st={d-0.01:.4f}:d=0.01"
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', c['nguon'], '-vn', '-af', af, '-c:a', 'pcm_s24le', t], check=True)
    I2, P2 = do_to(t); return f"{c['ten']}: {I:.1f} LUFS đỉnh {P:.1f} | {g:+.1f} dB -> {I2:.1f} LUFS đỉnh {P2:.1f} | {d:.3f}s", t, mau
os.makedirs(cf['lam'], exist_ok=True)
with ThreadPoolExecutor(4) as P: K = list(P.map(mot, cf['canh']))
print('\n'.join(k[0] for k in K)); ds = cf['lam'] + '/ds-tieng.txt'; open(ds, 'w').write(''.join(f"file '{os.path.abspath(k[1])}'\n" for k in K))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', ds, '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', ra], check=True)
print('tổng', sum(k[2] for k in K) / SR, 's', do_to(ra))
