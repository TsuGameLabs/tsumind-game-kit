#!/usr/bin/env python3
"""TMNC-EXCEPTION: tên tệp cũ giữ tạm (phiếu TM7 mục 4) - chuyển sang tools/chuan-hoa-tsumind.py. Gỡ ở TM11."""
import runpy, sys
from pathlib import Path

print('chuan-hoa-tsudev.py đã đổi tên: dùng tools/chuan-hoa-tsumind.py', file=sys.stderr)  # TMNC-EXCEPTION: tên cũ
runpy.run_path(str(Path(__file__).resolve().with_name('chuan-hoa-tsumind.py')), run_name='__main__')
