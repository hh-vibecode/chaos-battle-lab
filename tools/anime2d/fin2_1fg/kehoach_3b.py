# Cảnh 3B "Bông hoa của Flower Cat" — anh 18/12 tối bỏ bản dựng code ("nhìn code chán lắm") → 2 clip HappyWan LƯỢT FREE (480p, 10s, web fal Generate),
# ảnh đầu = khung của bản code (Chill ảnh gốc, Depressed anime bị thương). Dựng xong hạ nhịp on 2s / on 3s (anh: "1/2 1/3" = fps).
#   3B-A  Chill giơ tay → hoa trên đầu Flower Cat rơi vào lòng bàn tay (10s)
#   3B-B  Chill thả hoa lên trán Depressed → hoa tan vào trán → mắt mở to (10s); trắng xoá nối 3C làm lúc dựng
import json, os, sys, subprocess
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
D = os.path.join(ROOT, 'out', 'fin2-1fg', '3b'); CANH = 'f2-3b'

# Anh 18/12 tối: cảnh 1/2–1/3 làm ĐƠN GIẢN, NGÔ NGHÊ, GIỮ NGUYÊN BẢN MEME → 1 góc máy, 1–2 việc / clip, mọi meme có sẵn trong ảnh đầu. Câu lệnh NGẮN.
STYLE = ("Simple, naive, limited-animation cartoon, like a cheap funny hand-made 2D cutout animation. Keep every character EXACTLY as drawn in the first frame: same faces, same shapes, same colours, same textures, never redraw or restyle them. "
         "One single continuous shot, locked camera, no cuts, no zoom. Only the few movements described below; everything else stays still.\n\n")
END = ("\n\nSound effects only. No music, no voice, no dialogue, no singing.\n"
       "Avoid: camera shake, speed lines, lightning, explosions, extra effects, extra characters, extra limbs, changing faces, 3D look, text.")
VI_STYLE = ("Hoạt hình đơn giản, ngô nghê, ít cử động, như cắt giấy làm tay. GIỮ Y NGUYÊN mọi nhân vật trong ảnh đầu (mặt, dáng, màu), không vẽ lại. 1 cảnh liền, máy đứng yên, không cắt, không phóng. Chỉ có mấy cử động dưới đây.\n\n")
VI_END = "\n\nChỉ tiếng hiệu ứng, không nhạc, không giọng.\nTránh: rung máy, vạch tốc độ, sét, nổ, thêm hiệu ứng, thêm nhân vật, thừa tay chân, đổi mặt, 3D, chữ."
PH = {}
PH['3B-A'] = dict(ten='Chill giơ tay → hoa trên đầu Flower Cat rơi vào tay', dau='dau-3b-a2',
  en="""The dog-headed man on the right calmly takes one hand out of his pocket and raises it, open palm up. The big cat floating in the sky looks at him and blinks once. The pink flower on the sky cat's head comes loose, floats slowly down, swaying left and right, and lands in the man's open palm. He looks at the flower with the same relaxed smile. The cat lying on the ground on the left only breathes slowly.

Sound: light wind, a small soft chime when the flower comes loose, a tiny sparkle when it lands in his hand.""",
  vi="""Chill (phải) bình thản rút 1 tay khỏi túi, giơ lên, ngửa lòng bàn tay. Flower Cat trên trời nhìn Chill, chớp mắt 1 cái. Bông hoa trên đầu nó rời ra, chao qua chao lại rơi chậm xuống, đáp vào lòng bàn tay Chill. Chill nhìn hoa, vẫn cười nhẹ. Depressed nằm bên trái chỉ thở nhẹ.

Tiếng: gió nhẹ, chuông nhỏ lúc hoa rời ra, lấp lánh nhỏ lúc hoa vào tay.""")
PH['3B-B'] = dict(ten='Chill thả hoa → hoa đáp lên trán Depressed, tan vào → mắt mở to', dau='dau-3b-b2',
  en="""The dog-headed man, bending over, opens his fingers and lets go of the pink flower. The flower sways slowly down and lands on the forehead of the cat lying on the ground. It glows softly, then sinks into his forehead and disappears. One second of stillness. Then the cat's sleepy purple eyes open wide in surprise, and he stays like that, staring up. The man keeps the same relaxed smile and does not move.

Sound: light wind, a soft chime when the flower lands, a warm shimmer as it sinks in, silence, then one small funny pop when the eyes open.""",
  vi="""Chill đang cúi người, mở ngón tay thả bông hoa. Hoa chao chậm xuống, đáp lên trán Depressed đang nằm. Hoa sáng dịu rồi thấm vào trán, biến mất. Lặng 1 giây. Rồi đôi mắt tím lim dim của nó mở to ngạc nhiên, giữ nguyên, nhìn lên trời. Chill vẫn cười nhẹ, đứng yên.

Tiếng: gió nhẹ, chuông nhỏ lúc hoa đáp, ngân ấm lúc hoa thấm vào, lặng, rồi 1 tiếng "pop" nhỏ ngộ nghĩnh lúc mắt mở.""")

kh = []
for k, p in PH.items():
    en = STYLE + p['en'] + END + '\n'; vi = VI_STYLE + p['vi'] + VI_END + '\n'
    print(k, len(en), 'ký tự')
    open(f'{D}/{k}.en.txt', 'w', encoding='utf-8').write(en); open(f'{D}/{k}.vi.txt', 'w', encoding='utf-8').write(vi)
    row = {'so': k, 'ten': p['ten'], 'giay': 10, 'nhip': 'kể chuyện: 1/2 (12 hình/giây)', 'keys': [p['dau']],
           'model': 'HappyWan · LƯỢT FREE · 480p · chỉ ảnh đầu', 'usd': 0, 'cau': vi, 'cau_en': en, 'tt': 'cho', 'ghi': 'Lượt free trên web fal (Generate), Claude bấm qua extension Chrome.'}
    if os.path.exists(f'{D}/{k}.mp4'): row['video'] = f'clip-{k.lower()}'
    kh.append(row)
KH = os.path.join(ROOT, 'out', 'fin2-1fg', 'kh_f2-3b.json')
json.dump(kh, open(KH, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
NODE = [r'D:\Microsoft VS Code\Code.exe'] if os.name == 'nt' else ['node']
r = subprocess.run(NODE + ['lab/studio.js', 'kehoach', CANH, KH], cwd=os.path.join(ROOT, '..', 'meme-anime-lab'),
                   env={**os.environ, 'ELECTRON_RUN_AS_NODE': '1'}, capture_output=True, text=True, encoding='utf-8', errors='replace')
print('Lab:', (r.stdout + r.stderr).strip().splitlines()[-1:] or r.returncode)
