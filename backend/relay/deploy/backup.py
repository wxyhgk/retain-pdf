"""中转的库每天一份：`backup.py <库> <备份目录>`，留最近 14 份。用 SQLite 自己的备份，服务开着也是完整的一份。"""

import sqlite3
import sys
from datetime import datetime, timezone
from pathlib import Path

KEEP = 14


def main() -> None:
    source, folder = Path(sys.argv[1]), Path(sys.argv[2])
    folder.mkdir(mode=0o700, exist_ok=True)
    target = folder / f"relay-{datetime.now(timezone.utc):%Y%m%dT%H%M%SZ}.sqlite"
    reader = sqlite3.connect(f"{source.resolve().as_uri()}?mode=ro", uri=True)
    writer = sqlite3.connect(target)
    try:
        reader.backup(writer)
        # 备份是单独一个文件，不带 -wal
        writer.execute("PRAGMA journal_mode = DELETE")
        if writer.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
            raise SystemExit("backup is damaged")
    except BaseException:
        writer.close()
        target.unlink(missing_ok=True)
        raise
    finally:
        writer.close()
        reader.close()
    for old in sorted(folder.glob("relay-*.sqlite"))[:-KEEP]:
        old.unlink()
    print(f"saved {target.name}, {target.stat().st_size} bytes")


if __name__ == "__main__":
    main()
