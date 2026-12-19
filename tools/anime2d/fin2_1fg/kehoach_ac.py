# AFTER CREDIT 15s sau THE END (anh 19/12 khuya, sửa lần 2): chiều không gian xa xôi · Supreme Cat + Bread Cat + Flower Cat + The Void ĐỨNG YÊN ở xa nhìn 3 cổng → zoom sát từng cổng, trước cổng KHÔNG có mèo.
# Cổng trắng: 3 đầu rồng xương (của Sans) cố trồi ra, húc vào xích, xích còn giữ · cổng đỏ: đã mở, thấy thế giới có biểu tượng tam giác 1 mắt · cổng vàng: còn khoá, bị đập liên tục.
# Chạy: kehoach_ac.py [--thu] [--anh …] · clip khi anh gật: chay6.py AC-1,AC-2,AC-3,AC-4 --kh kehoach_ac
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kehoach_4 as k4
k4.D = D = os.path.join(k4.O, 'ac'); os.makedirs(D, exist_ok=True)
LOOK = ("2D hand-drawn Japanese TV anime, epic cosmic mystery, 16:9, flat cel shading, bold ink outlines, deep black-violet space; only three accent lights: bone-white, blood red, gold. "
        "SCALE IS EVERYTHING: planets are small as pebbles, galaxies small as dust. Huge things move VERY slowly and heavily, small things drift; every colossal movement bends the starlight, pushes dust and planets away, and its effect arrives late, rolling toward us. Vast dark empty space, long camera moves, crisp clean lineart, same designs in every shot.")
MEO = ["- THE FOUR CATS, always seen from BEHIND, side by side, calm, completely still like statues, they never turn around, never use any power: a cream Siamese loaf with dark ears; an orange tabby sitting upright with a thin golden halo; a striped tabby with one pink flower on his head; a flat pitch-black cat."]
KHONG = " No cats, no animals, no people in this shot."
P = {
 'f2-7/1': dict(so='AC-1', ten='Nơi tận cùng mọi chiều không gian: bốn thực thể đứng yên nhìn ba cánh cổng (0–4s)', dau='ac/e1.png', cuoi='ac/e2d.png', look=LOOK, lock=MEO,
  map="three gates far away: LEFT bone-white, MIDDLE blood red, RIGHT gold. The cats are in front at the bottom, backs to us.",
  nhip=[
   (0.0, 1.6, "Im lặng tuyệt đối. Vũ trụ tối thăm thẳm, thiên hà trôi như hạt bụi, hành tinh nhỏ như sỏi lướt qua máy. Tít xa là 3 vệt sáng mảnh như sợi chỉ.", "Trôi về phía trước, chậm", "exactly @image_1: total emptiness, galaxies drift like dust, tiny planets slide past the lens; far away three hair-thin threads of light. CAMERA: gliding forward, slow."),
   (1.6, 2.8, "Máy lao qua hàng nghìn thiên hà; 3 sợi chỉ lớn dần thành 3 cánh cổng cao vô tận.", "Lao vút tới rồi phanh dần", "the camera falls forward through thousands of galaxies stretched into streaks; the three threads grow into three gates so tall that their ends are out of sight. CAMERA: accelerating, then braking."),
   (2.8, 4.0, "Bốn cái bóng hiện ra ở tiền cảnh, quay lưng lại: Bread Cat, Supreme Cat, Flower Cat, The Void. Không con nào nhúc nhích, chỉ nhìn 3 cổng.", "Hạ xuống sau lưng 4 con, dừng hẳn", "the camera sinks behind four calm cats on a dark ridge, backs to us, watching the three gates without moving, only their fur stirs in a faint wind, ending exactly on @image_2. CAMERA: settles and stops.")],
  snd="SOUND: deep silent space hum; a long rising rush of wind from 1.6s; at 2.8s it drops to a low vast drone, far away dull thuds and chains creaking."),
 'f2-7/2': dict(so='AC-2', ten='Cổng trắng: ba đầu rồng xương húc vào xích (4–8s)', dau='ac/e2d.png', cuoi='ac/e3e.png', look=LOOK, lock=MEO + ["- THE THREE BONE DRAGONS: three gigantic white dragon skulls, curved horn spikes on crown and cheeks, dark slit down the forehead, black sockets with a small square white light, melted dripping fangs. Always exactly three, on long dark bone necks that fade back into the black abyss inside the gate.", "- THE CHAINS: colossal dark iron chains across the gate, whose torn edges blaze bone-white and violet. They crack and stretch but they HOLD."],
  map="we fly from behind the cats into the LEFT, bone-white gate; from 1.0s on the cats are out of the picture and never come back.",
  nhip=[
   (0.0, 1.0, "Từ sau lưng 4 con, máy vọt qua đầu chúng, lao thẳng vào cổng trắng bên trái.", "Zoom lao tới, một mạch", "start exactly on @image_1: the cats stay still; the camera shoots over their heads straight into the LEFT white gate, they leave the frame at the bottom. CAMERA: one fast continuous zoom forward."),
   (1.0, 2.0, "Đầu rồng giữa trồi ra từ vực tối, húc RẦM vào xích. Xích căng cong, bụi sao văng ra.", "Phanh lại sát cổng, rung nặng", "the middle skull grinds out of the black abyss and RAMS the chains: they bulge toward us, a ring of star dust is thrown out a moment later. CAMERA: brakes close to the gate, heavy shake."),
   (2.0, 3.0, "Hai đầu còn lại chen ra hai bên, húc tiếp, nanh cắn vào mắt xích. Một hành tinh bé xíu vỡ vụn giữa răng.", "Đứng yên, rung theo từng cú", "the other two skulls push out on both sides of it, ram and bite the chains, one tiny planet crumbles between fangs, two links crack with sparks. CAMERA: locked, shaking with each blow."),
   (3.0, 4.0, "Cả ba cùng ghì tới, mắt vuông trắng bật sáng. Xích rít lên, nhưng vẫn giữ.", "Đẩy chậm vào", "all three strain forward together, their square eye lights SWITCH ON, the chains scream but hold, ending exactly on @image_2. CAMERA: slow push in.")],
  snd="SOUND: a rush of wind for 1s; a gigantic bone-on-iron slam at 1.2s, two more at 2.1s and 2.6s, colossal chains rattling and groaning; a deep triple dragon growl and an electric hum at 3.2s."),
 'f2-7/3': dict(so='AC-3', ten='Cổng đỏ: đã mở toang, thế giới bên trong (8–11s)', dau='ac/e4b.png', look=LOOK, lock=["- THE RED SYMBOL: a flat red glowing triangle with one slit-pupil eye, exactly as in @image_1; it never changes shape." + KHONG],
  map="the open red gate fills the centre, the symbol hangs above its world.",
  nhip=[
   (0.0, 1.6, "Không còn sợi xích nào. Máy trôi qua mép cổng vào trong: núi vỡ lơ lửng, thành phố lộn ngược, biển đen gợn sóng.", "Zoom chậm xuyên qua cổng", "start exactly on @image_1: not one chain left; the camera drifts through the ragged red edges toward the other world, broken mountains and upside-down cities float past, the black sea ripples. CAMERA: steady slow zoom in."),
   (1.6, 3.0, "Biểu tượng tam giác rực lên như mặt trời. Con mắt đảo một vòng rồi nhìn thẳng vào máy.", "Zoom sát vào con mắt", "the symbol flares up like a sun, red light washes over everything; its single eye looks left, then snaps straight at us. CAMERA: closer and closer to the eye.")],
  snd="SOUND: everything suddenly quiet, a far distorted wind from another world; one low burning ignition at 1.6s, a short deep reversed hit when the eye looks at us at 2.5s."),
 'f2-7/4': dict(so='AC-4', ten='Cổng vàng: vẫn khoá, có thứ gì đó đang đập cửa (11–15s)', dau='ac/e5c.png', look=LOOK, lock=["- THE LOCK: one giant ancient golden padlock held by colossal golden chains, exactly as in @image_1. What is behind it is never shown." + KHONG],
  map="the chained golden gate fills the centre, the padlock in the middle.",
  nhip=[
   (0.0, 1.3, "THÌNH. Cả mạng xích phồng ra, bụi vàng rơi như mưa, vòng sóng chạy qua bầu sao rồi mới tới máy. Không thấy thứ gì bên trong.", "Rộng, đứng yên, rung một nhịp", "start exactly on @image_1: BOOM, the whole net of chains and the lock bulge toward us and fall back, golden dust rains down, a ring ripples through the stars and reaches the lens a moment later. CAMERA: one deep shake."),
   (1.3, 2.4, "THÌNH, THÌNH, dồn dập hơn. Mấy hành tinh gần đó nứt đôi.", "Zoom dần vào ổ khoá", "BOOM, BOOM, harder and faster: the chains jump, small planets nearby crack in half. CAMERA: zooming toward the lock, shaken by each blow."),
   (2.4, 4.0, "Im lặng. Cận ổ khoá: một đường nứt mảnh chạy dọc, ánh sáng rò ra. THÌNH, đen màn hình.", "Sát ổ khoá, rồi tắt phụt", "sudden silence, the lock fills the frame: one thin crack runs slowly down it and white light leaks out; a last BOOM at 3.6s and the picture cuts to pure black until the end. CAMERA: still, then black.")],
  snd="SOUND: one gigantic deep door-pounding boom at 0.2s, two more at 1.4s and 1.9s with rattling colossal chains; dead silence at 2.4s, a tiny glassy crack; one last enormous boom at 3.6s, cut off dead."),
}
if __name__ == '__main__': k4.P = P; k4.chay()
