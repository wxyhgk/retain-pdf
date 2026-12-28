from __future__ import annotations

import sys
from pathlib import Path

# 测试直接 `from devtools... import`，把 backend 放上 sys.path。
BACKEND_ROOT = Path(__file__).resolve().parents[2]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))
