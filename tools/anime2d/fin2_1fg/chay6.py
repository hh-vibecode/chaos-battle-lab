# -*- coding: utf-8 -*-
# Chạy tuần tự các clip Kling phần 6 (anh 19/12: "làm full phần 6 đi"). Mỗi lúc 1 clip; lỗi → dừng.
import os, sys, subprocess, importlib, time, io, contextlib
G = '/Users/hoanghai/Projects/chaos-battle-lab'; L = '/Users/hoanghai/Projects/meme-anime-lab'
sys.path.insert(0, G + '/tools/anime2d/fin2_1fg'); os.chdir(G)
O = G + '/out/fin2-1fg'
KH = sys.argv[sys.argv.index('--kh') + 1] if '--kh' in sys.argv else 'kehoach_6'; TM = KH.split('_')[1]      # --kh kehoach_2b = chạy cảnh khác, clip ra thư mục <TM>/
if '--kh' in sys.argv: i = sys.argv.index('--kh'); del sys.argv[i:i + 2]
THU_TU = sys.argv[1].split(',')
CHO_PID = int(sys.argv[2]) if len(sys.argv) > 2 else 0   # pid vẽ khung GPT (chờ file khung có mặt)

def nap():
    sys.argv = ['x', '--thu']
    with contextlib.redirect_stdout(io.StringIO()):
        if KH in sys.modules: return importlib.reload(sys.modules[KH])
        return importlib.import_module(KH)

def song(pid):
    try: os.kill(pid, 0); return True
    except OSError: return False

for so in THU_TU:
    k = nap(); key, p = next((a, b) for a, b in k.P.items() if b['so'] == so)
    canh, duoi = key.split('/'); out = f'{O}/{TM}/{so}.mp4'
    if os.path.exists(out): print(so, 'đã có, bỏ qua', flush=True); continue
    if not p.get('noi') and p['dau']:
        while not os.path.exists(f"{O}/{p['dau']}"):
            if CHO_PID and not song(CHO_PID): print('THIẾU khung', p['dau'], '→ DỪNG', flush=True); sys.exit(1)
            time.sleep(10)
        k = nap(); p = k.P[key]
    giay = p['nhip'][-1][1]; dur = str(int(round(giay)))
    cmd = ['node', 'tools/x/kling.js', '--prompt-file', f'{O}/{TM}/{so}.en.txt', '--dur', dur, '--out', out, '--thang', '30', '--go']
    if p.get('noi'): cmd[2:2] = ['--noi-tu', f"{O}/{TM}/{p['noi']}.mp4"]
    elif p['dau']: cmd[2:2] = ['--start', f"{O}/{p['dau']}"]
    if p.get('cuoi') and not p.get('noi'): cmd[2:2] = ['--end', f"{O}/{p['cuoi']}"]
    print(time.strftime('%H:%M'), 'CHẠY', so, dur + 's', ' '.join(cmd[2:6]), flush=True)
    r = subprocess.run(cmd, capture_output=True, text=True)
    print(r.stdout[-600:], r.stderr[-600:], flush=True)
    if r.returncode or not os.path.exists(out): print('LỖI', so, '→ DỪNG', flush=True); sys.exit(1)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-sseof', '-0.05', '-i', out, '-frames:v', '1', f'{O}/{TM}/{so}_kcuoi.png'])
    usd = f'{round(giay * 0.049 + 1e-9, 2)}'
    r2 = subprocess.run(['node', 'lab/studio.js', 'dua', canh, 'doan-' + duoi, out, '--ten', 'Clip ' + so, '--ghi', 'Kling 4.5 · nháp 480p', '--usd', usd], cwd=L, capture_output=True, text=True)
    print('lab:', (r2.stdout + r2.stderr).strip()[-120:], flush=True)
    subprocess.run(['python3', f'tools/anime2d/fin2_1fg/{KH}.py'], capture_output=True)   # gắn clip vào phân đoạn trên Lab (19/12: quên → anh không thấy clip)
    subprocess.run(['node', 'tools/x/r2.js', 'put', out, f'fin2-1fg/{TM}/{so}.mp4'], capture_output=True)
    print(time.strftime('%H:%M'), 'XONG', so, flush=True)
print('HẾT', flush=True)
