# AFTER CREDIT 3s sau THE END (anh 19/12 khuya, chốt lần 3): CHỈ 1 khung e2d (4 con quay lưng nhìn 3 cổng), làm cho chuyển động sinh động. Không zoom từng cổng, không clip khác.
# Khung cận từng cổng đã vẽ (e3e rồng, e4b đỏ, e5c vàng) để dành. Chạy: kehoach_ac.py [--thu] [--anh AC] · chay6.py AC --kh kehoach_ac
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kehoach_4 as k4
k4.D = D = os.path.join(k4.O, 'ac'); os.makedirs(D, exist_ok=True)
LOOK = ("2D hand-drawn Japanese TV anime, epic cosmic mystery, 16:9, flat cel shading, bold ink outlines, crisp clean lineart, deep black-violet space; accent lights only bone-white/violet, blood red, gold. "
        "ONE single continuous shot, NO cuts, the composition of @image_1 stays the same the whole time: four cats at the bottom, three gates behind. Everything far away is alive and colossal: huge things move heavily, planets and dust drift, light from the gates flickers over the ridge and over the cats' fur.")
P = {
 'f2-7/1': dict(so='AC', ten='Bốn vị thần đứng yên nhìn ba cánh cổng, cả ba cổng cùng rung chuyển (0–3s)', dau='ac/e2d.png', look=LOOK,
  lock=["- THE FOUR CATS, seen only from BEHIND, side by side, calm as statues: a cream loaf with dark ears; an orange tabby with a thin golden halo; a striped tabby with one pink flower on his head; a flat pitch-black cat. They never turn around, never stand up, never show their faces. Only an ear twitches, fur and flower stir in the wind, the halo glimmers.",
        "- LEFT GATE: exactly three white bone dragon skulls on bone necks, held back by dark iron chains that never break.", "- MIDDLE GATE: an open red world with the flat red one-eyed triangle symbol; it never changes shape, only its eye moves.", "- RIGHT GATE: a golden rift locked by golden chains and one big round padlock; nothing is seen behind it."],
  map="LEFT violet gate, MIDDLE red gate, RIGHT gold gate; cats at the bottom centre, backs to us.",
  nhip=[
   (0.0, 1.0, "Ba đầu rồng húc RẦM vào xích, xích căng phồng, tia lửa văng, sét tím chạy quanh viền cổng. 4 con ngồi yên, chỉ lông và bông hoa lay trong gió.", "Tiến tới rất chậm từ sau lưng 4 con", "exactly @image_1, instantly moving: the three bone dragons thrash and RAM the chains, the chains bulge and spark, violet lightning races around the torn edge; the red sea rolls, floating cities drift; wind stirs the cats' fur. CAMERA: one very slow push forward from behind the cats."),
   (1.0, 2.0, "Cổng vàng bị đập THÌNH từ bên trong: ổ khoá nảy lên, cả mạng xích giật, bụi vàng rơi, vòng sóng lan qua bầu sao.", "Vẫn tiến chậm, rung một nhịp", "something unseen POUNDS the golden gate from inside: the padlock jumps, all golden chains jerk, gold dust rains down, a ring ripples across the stars and over the ridge a moment later, pebbles hop. The dragons keep biting the chains. CAMERA: same slow push, one deep shake."),
   (2.0, 3.0, "Con mắt tam giác đỏ đảo xuống, nhìn thẳng vào 4 con, cả cổng rực lên, ánh đỏ phủ khắp. Supreme Cat chỉ khẽ vẫy tai.", "Dừng dần", "the eye of the red symbol rolls down and stares straight at the four cats, the red gate flares like a sun and its light floods the ridge; the cats do not move, the orange one only flicks one ear. CAMERA: the push slows to a stop.")],
  snd="SOUND: vast low space drone and wind; a gigantic bone-on-iron slam with rattling chains at 0.3s; one colossal deep door-pounding boom at 1.2s; a low burning swell and a deep reversed hit at 2.3s."),
}
if __name__ == '__main__': k4.P = P; k4.chay()
