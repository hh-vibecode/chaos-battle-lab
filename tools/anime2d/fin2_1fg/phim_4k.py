# -*- coding: utf-8 -*-
"""CẢ PHIM Final 2 theo PHẦN, bản 4K (anh 19/12 khuya): 1 danh sách duy nhất cho hình (file này) lẫn tiếng (tieng_phim.py).
  python3 phim_4k.py            # làm hình 4K từng đoạn (ngắt thì chạy lại là tiếp) rồi nối thành out/fin2-4k/hinh-<phần>.mp4
Đoạn = (tên, loại, nguồn, khung đầu, số khung):  giay = vẽ thẳng 4K bằng code · ai = clip Kling 480p phóng Real-ESRGAN · cu = chép thẳng từ bản 4K nửa đầu đã làm 18/12."""
import os, sys, subprocess, time
H_ = os.path.dirname(os.path.abspath(__file__)); G = os.path.abspath(H_ + '/../../..'); sys.path[:0] = [H_, H_ + '/..']
import len_4k as L
import noi_6, noi_2b
O = G + '/out/fin2-1fg'; D4 = G + '/out/fin2-4k'; LAM = D4 + '/khuc'; NG = D4 + '/nguon'
CU = D4 + '/cu-hinh.mp4'; CU_T = D4 + '/cu-tieng.m4a'          # bản 4K nửa đầu + tiếng của nó
k = lambda t: int(round(t * 24))
def ai(thu, cat): return [(t.split('/')[-1], 'ai', f'{O}/{thu}{t}.mp4', k(a), k(b) - k(a)) for t, a, b in cat]
S = O + '/giay-sub'
PHAN = {
 1: [('1A', 'giay', 'canh_fin2_1a_giay', 0, 313, S + '/1a.mp4'), ('1B', 'giay', 'canh_fin2_1b_giay', 0, 410, S + '/1b.mp4'),
     ('1C', 'cu', CU, 720, 361), ('1D', 'cu', CU, 1081, 227), ('1E', 'cu', CU, 1308, 239), ('1F', 'cu', CU, 1547, 262), ('1G', 'cu', CU, 1809, 918)],
 2: [('2A', 'cu', CU, 2727, 205)] + ai('', noi_2b.CAT)[:-1] + [('2B-3c', 'ai', O + '/2b/2B-3c.mp4', 1, 166)] + [('2C', 'cu', CU, 3438, 462)],      # 2B-3c bỏ khung cuối: trùng khung mở 2C
 3: [('3A', 'cu', CU, 3900, 519), ('3B', 'cu', CU, 4419, 432), ('3B-bo-hoa', 'giay', 'canh_friend_bo_hoa', 0, 336, NG + '/g-3B-bo-hoa.mp4'), ('3B-cot-dien', 'giay', 'canh_friend_cot_dien', 0, 318, NG + '/g-3B-cot-dien.mp4')],
 4: [('4A-kich', 'giay', 'canh_fin2_4a_giay', 0, 288, NG + '/g-4a-giay.mp4'), ('4A-1', 'ai', NG + '/g-4A-1.mp4', 0, 193), ('4A-2', 'ai', NG + '/g-4A-2.mp4', 0, 121),
     ('4B-kich', 'giay', 'canh_fin2_4b_giay', 0, 400, NG + '/g-4b-giay.mp4'), ('4C-1', 'ai', NG + '/g-4C-1.mp4', 0, 145), ('4C-2', 'ai', NG + '/g-4C-2.mp4', 0, 169), ('4C-3', 'ai', NG + '/g-4C-3.mp4', 0, 121)],
 5: [('5A', 'giay', 'canh_fin2_5a_giay', 0, 480, S + '/5a.mp4')] + ai('5/', [('5B-1', 0, 7.95), ('5B-2', 0, 5), ('5B-3', 0, 3.95), ('5B-4', 0, 9.7), ('5B-5', 0, 8.95), ('5C-1', 0, 4.95), ('5C-2', 0, 8.4),
     ('5D-1', 0, 6.95), ('5D-2', 0, 6.55), ('5D-3', 1.6, 7.8), ('5D-4', .875, 7.6), ('5D-5', 0, 4)]),
 6: ai('6/', [c for c in noi_6.CAT if c[0][0] == '6' and c[0] != '6e-giay']) + [('6E-0', 'giay', 'canh_fin2_6e0_giay', 0, 527, S + '/6e0.mp4'), ('6E', 'giay', 'canh_fin2_6e_giay', 0, 132, O + '/6/6e-giay.mp4')],
 7: ai('ac/', [('AC', 0, 73 / 24)]),
}
def chay(*a): subprocess.run(a, check=True, timeout=1800)
def lam(q):     # nguồn cắt sẵn đúng khung (không mất nét) cho đoạn AI
    ds = []
    for c in PHAN[q]:
        ten, loai, ng, a, n = c[:5]
        if loai == 'cu':
            f = f'{LAM}/{ten}-00.mp4'; ds.append(dict(ten=ten, n=n, cu=f))
            if not os.path.exists(f):
                chay('ffmpeg', '-y', '-v', 'error', '-ss', f'{a/24:.6f}', '-i', CU, '-c', 'copy', '-frames:v', str(n), '-an', f + '.tam.mp4')
                if L.dem(f + '.tam.mp4') != n: raise SystemExit(f'{ten}: chép {L.dem(f + ".tam.mp4")}/{n} khung')
                os.replace(f + '.tam.mp4', f)
        elif loai == 'giay': ds.append(dict(ten=ten, n=n, giay=ng))
        else:
            f = f'{NG}/{ten}.mp4'; ds.append(dict(ten=ten, n=n, nguon=f, mau='bt709'))
            if not os.path.exists(f): chay('ffmpeg', '-y', '-v', 'error', '-i', ng, '-an', '-vf', f'trim=start_frame={a}:end_frame={a+n},setpts=PTS-STARTPTS', '-fps_mode', 'passthrough', '-c:v', 'libx264', '-qp', '0', '-preset', 'veryfast', '-colorspace', 'bt709', '-color_range', 'tv', f)
            if L.dem(f) != n: raise SystemExit(f'{ten}: nguồn {L.dem(f)} khung, cần {n}')
    return ds
if __name__ == '__main__':
    os.makedirs(LAM, exist_ok=True); os.makedirs(NG, exist_ok=True); V = {q: lam(q) for q in PHAN}; M = [c for q in PHAN for c in V[q] if not c.get('cu')]
    co = lambda c: sum(b - a for i, (a, b) in enumerate(L.khuc(c['n'])) if os.path.exists(f"{LAM}/{c['ten']}-{i:02d}.mp4"))
    tong = sum(c['n'] for c in M); xong0 = sum(map(co, M)); moi = {'ai': [0, 0.], 'giay': [0, 0.]}
    print({q: round(sum(c['n'] for c in V[q]) / 24, 2) for q in V}, 'cả phim', round(sum(c['n'] for q in V for c in V[q]) / 24, 2), 's · phải làm', tong - xong0, 'khung', flush=True)
    def bao(s, kh, giay):
        c = next(c for c in M if c['ten'] == s); m = moi['giay' if c.get('giay') else 'ai']; m[0] += kh; m[1] += giay
        con = {g: sum(c['n'] - co(c) for c in M if bool(c.get('giay')) == (g == 'giay')) for g in moi}; td = {'ai': 1.2, 'giay': 1.6}
        uoc = sum(con[g] * (moi[g][1] / moi[g][0] if moi[g][0] else td[g]) for g in moi) / 60
        print(f"{time.strftime('%H:%M')} {s} +{kh} ({giay:.0f}s) | còn {sum(con.values())}/{tong} khung ~{uoc:.0f} phút | RAM {L.ram()} MB", flush=True)
    for c in sorted(M, key=lambda c: bool(c.get('giay'))): (L.canh_giay if c.get('giay') else L.canh_ai)(c, LAM, c['n'], bao)
    for q in V:
        ds = f'{LAM}/ds-{q}.txt'; ra = f'{D4}/hinh-{q}.mp4'; n = sum(c['n'] for c in V[q])
        open(ds, 'w').write(''.join(f"file '{LAM}/{c['ten']}-{i:02d}.mp4'\n" for c in V[q] for i in range(1 if c.get('cu') else len(L.khuc(c['n'])))))
        chay('ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', ds, '-c', 'copy', '-bsf:v', 'setts=pts=round(PTS/512)*512:dts=round(DTS/512)*512,h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0', '-movflags', '+faststart', ra)
        print('✅' if L.dem(ra) == n else '❌', 'phần', q, L.dem(ra), '/', n, flush=True)
    print('XONG HẾT HÌNH', flush=True)
