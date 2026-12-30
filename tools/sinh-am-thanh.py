#!/usr/bin/env python3
"""Sinh bộ âm thanh của gói Flutter chung (goi/tsumind_game_kit/assets/am/*.wav): tổng hợp hoàn toàn bằng mã, không dùng mẫu thu
từ ngoài nên không vướng bản quyền. Chạy lại cho kết quả y hệt. Chỉ cần Python 3."""
import math
import random
import struct
import wave
from pathlib import Path

TS = 22050
DICH = Path(__file__).resolve().parent.parent / 'goi/tsumind_game_kit/assets/am'


def not_(f, dai, tat, hai=((1, 1.0), (2, 0.28), (3, 0.09)), vao=0.004, truot=0.0):
    """Một nốt kiểu đàn mộc cầm: hài âm cao tắt nhanh hơn. `truot`: số nửa cung trượt tới cuối nốt."""
    kq, pha = [], [0.0] * len(hai)
    for i in range(int(dai * TS)):
        t = i / TS
        x = 0.0
        for k, (b, a) in enumerate(hai):
            pha[k] += 2 * math.pi * f * b * pow(2, truot * t / dai / 12) / TS
            x += a * math.sin(pha[k]) * math.exp(-t * tat * pow(b, 0.7))
        kq.append(x * min(1, t / vao))
    return kq


def tron(*lop):
    """Trộn các lớp (giây bắt đầu, âm lượng, mẫu)."""
    n = max(int(b * TS) + len(m) for b, _, m in lop)
    kq = [0.0] * n
    for b, a, m in lop:
        d = int(b * TS)
        for i, x in enumerate(m):
            kq[d + i] += a * x
    return kq


def gio(dai, tan_so, hat):
    """Tiếng gió ngắn (vỗ cánh): nhiễu qua lọc thông thấp, phồng lên rồi xẹp."""
    r = random.Random(hat)
    kq, y, z = [], 0.0, 0.0
    n = int(dai * TS)
    for i in range(n):
        t = i / n
        a = min(1, 2 * math.pi * tan_so * (1.4 - 0.9 * t) / TS)
        y += a * (r.uniform(-1, 1) - y)
        z += a * (y - z)
        s = math.sin(math.pi * pow(t, 0.6))
        kq.append(z * s * s)
    return kq


def ghi(ten, m, dinh):
    he = dinh / max(abs(x) for x in m)
    n = len(m)
    cuoi = int(0.008 * TS)
    du = b''.join(struct.pack('<h', round(32767 * x * he * min(1, (n - i) / cuoi))) for i, x in enumerate(m))
    with wave.open(str(DICH / f'{ten}.wav'), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(TS)
        w.writeframes(du)
    print(f'{ten}.wav {len(du) + 44} byte')


C5, E5, G5, A5, C6, E6, G6 = 523.25, 659.25, 783.99, 880.0, 1046.5, 1318.5, 1568.0
DICH.mkdir(parents=True, exist_ok=True)
ghi('cham', not_(A5, 0.07, 60), 0.30)
ghi('dung', tron((0, 1, not_(C5, 0.30, 13)), (0.07, 1, not_(G5, 0.30, 12))), 0.55)
ghi('sai', tron((0, 1, not_(196, 0.16, 18, truot=-2)), (0.09, 0.9, not_(165, 0.2, 16, truot=-2))), 0.42)
ghi('thang', tron(*((i * 0.11, 1, not_(f, 0.55, 7)) for i, f in enumerate((C5, E5, G5))), (0.33, 1.1, not_(C6, 0.8, 5)), (0.33, 0.6, not_(E6, 0.8, 5))), 0.62)
ghi('nhat', tron((0, 1, not_(E6, 0.12, 22)), (0.06, 1, not_(G6, 0.3, 14))), 0.45)
ghi('canh', gio(0.15, 900, 7), 0.40)
ghi('va', tron((0, 1, not_(110, 0.3, 16, truot=-9)), (0, 0.9, gio(0.16, 1500, 3))), 0.70)
