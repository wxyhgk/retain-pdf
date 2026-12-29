"""测速工具的测试：导入路径、断网。"""
from contextlib import ExitStack
from pathlib import Path
import socket
import sys
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))


def _deny_network(*args, **kwargs):
    raise AssertionError("offline test attempted network access")


def pytest_configure(config):
    # 收集测试模块之前就断网，fixture 来不及。
    stack = ExitStack()
    config.add_cleanup(stack.close)
    for name in ("getaddrinfo", "gethostbyname", "gethostbyname_ex", "gethostbyaddr", "create_connection"):
        stack.enter_context(patch.object(socket, name, _deny_network))
    for name in ("connect", "connect_ex", "sendto"):
        stack.enter_context(patch.object(socket.socket, name, _deny_network))
