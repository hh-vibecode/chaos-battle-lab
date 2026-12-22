#!/usr/bin/env python3
# Ghép clip các đoạn thành 1 video cảnh (anh 18/12 "làm từng cái rồi ghép lại thành 1G"):
#   - mỗi clip cắt về đúng số giây của đoạn: đoạn có đoạn SAU nối tiếp → cắt đúng khung đã lấy làm khung đầu đoạn sau (noi_cat trong sổ kling), lấy ngược về trước;
#     đoạn thường → lấy các giây CUỐI (Kling hay đứng yên lúc đầu, hành động dồn về cuối)
#   - nhịp hình theo cột "nhịp": 12 → on 2s, 8 → on 3s, "24 → 8" → giây cuối on 3s (giữ tiếng gốc, không đụng)
#   - nối lại, giữ tiếng của từng clip → Desktop + Lab (mục video)
#   python3 ghep.py f2-1g [f2-1f]
import json, os, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))   # Mac + Windows; D = ROOT + '/out/fin2-1fg'; LAB = next((x for x in [os.path.join(ROOT, '..', d, 'lab', 'studio.js') for d in ('meme-anime-lab', '#meme-anime-lab')] if os.path.exists(x)), 'meme-anime-lab/lab/studio.js')
DESK = os.path.expanduser('~/Desktop/#Meme Battles')
CAT = {'1F-1': (0.0, 2.0), '1G-2': (0.2, 2.2)}   # cắt tay: 1F-1 bỏ khúc cuối ngả manga đen trắng (clip thử key đen trắng)
LOG = json.load(open(ROOT + '/out/kling-log.json'))
def dur(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
def noi_cat(clip_after):
    r = [x for x in LOG if x.get('out', '').endswith(os.path.basename(clip_after)) and x.get('noi_cat') is not None and x.get('trang_thai') == 'xong']
    return r[-1]['noi_cat'] if r else None
for canh in sys.argv[1:]:
    K = json.load(open(f'{D}/kh_{canh}.json')); parts = []; tmp = f'{D}/ghep/{canh}'; os.makedirs(tmp, exist_ok=True)
    for i, s in enumerate(K):
        so = s['so']; f = f"{D}/clip/{so.lower()}.mp4"
        if not os.path.exists(f): sys.exit(f'❌ thiếu clip {so}')
        L = dur(f); g = float(s['giay'])
        if so in CAT: a, b = CAT[so]
        else:
            nx = K[i + 1] if i + 1 < len(K) else None
            b = (noi_cat(f"{D}/clip/{nx['so'].lower()}.mp4") if nx and nx.get('noi') else None) or L
            a = max(0.0, b - g)
        n = s.get('nhip', ''); vf = 'scale=848:480,setsar=1'
        if '24 → 8' in n: vf += f",fps=24,select='if(lt(t\\,{b - a - 1:.3f})\\,1\\,not(mod(n\\,3)))',fps=24"
        elif '12 hình' in n: vf += ',fps=12,fps=24'
        elif '8 hình' in n: vf += ',fps=8,fps=24'
        else: vf += ',fps=24'
        o = f'{tmp}/{i:02d}.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', f, '-vf', vf, '-af', 'aresample=48000,aformat=channel_layouts=stereo',
                        '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', o], check=True)
        parts.append(o); print(f'{so}: {a:.2f}–{b:.2f}s ({b - a:.2f}s) · {n}')
    lst = f'{tmp}/list.txt'; open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
    so0 = K[0]['so'][:2]; out = f'{D}/ghep/Final 2 - canh {so0} (ghep nhap 480p).mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-movflags', '+faststart', out], check=True)
    print(f'✅ {out} ({dur(out):.2f}s)')
    subprocess.run(['node', LAB, 'dua', canh, 'video', out, '--ten', 'Video cả cảnh (ghép nháp 480p)', '--ghi', f'{len(parts)} đoạn ghép, giữ tiếng từng clip'], cwd=ROOT, capture_output=True)
    print('↑ Lab', canh, 'video')

# 🎞️ FULL 1E → 1F → 1G ra Desktop, rồi XOÁ clip lẻ trên Desktop (anh 18/12 "xong full thì xoá hết mấy cái lẻ tẻ")
import glob
E = f'{D}/clip/1e-goc.mp4'; e2 = f'{D}/ghep/1e.mp4'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-to', '9.950', '-i', E, '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-vf', 'scale=848:480,setsar=1,fps=24', '-map', '0:v', '-map', '1:a', '-shortest',
                '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', e2], check=True)
parts = [e2] + [f'{D}/ghep/Final 2 - canh {x} (ghep nhap 480p).mp4' for x in ('1F', '1G')]
if all(os.path.exists(x) for x in parts):
    lst = f'{D}/ghep/full.txt'; open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
    full = f'{DESK}/Final 2 - canh 1E-1G full (ghep nhap 480p).mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-movflags', '+faststart', full], check=True)
    print(f'✅ FULL {full} ({dur(full):.2f}s)')
    subprocess.run(['node', LAB, 'dua', 'f2-1g', 'video', full, '--ten', 'Full 1E → 1G (ghép nháp 480p)', '--ghi', '1E + 1F + 1G nối liền'], cwd=ROOT, capture_output=True)
    for f in glob.glob(f'{DESK}/Final 2 - canh 1[FG]-*.mp4'): os.remove(f)
    print('🧹 đã xoá clip lẻ 1F / 1G trên Desktop')
