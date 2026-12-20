# Cảnh 6B-00 (anh 20/12 tối, thêm TRƯỚC 6B-0): Guitar Cat + Boxing Cat trong phòng tập, Kamui mở. Câu lệnh nằm trong kehoach_6.py ('f2-6b00/1');
# file này chỉ đẩy RIÊNG cảnh đó lên Lab (các cảnh cũ đã duyệt hết và đã dọn khỏi Lab 20/12, chạy kehoach_6.py cả bộ sẽ báo "chưa có cảnh").
# Chạy: python3 tools/anime2d/fin2_1fg/kehoach_6b00.py [--thu] [--anh 6B-00] [--clip 6B-00]
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kehoach_6 as k6
k6.k4.P = {k: v for k, v in k6.P.items() if k.startswith('f2-6b00/')}
if __name__ == '__main__': k6.k4.chay()
