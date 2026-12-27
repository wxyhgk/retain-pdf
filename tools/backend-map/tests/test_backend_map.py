"""后端地图的通用部分：配置、格式检查、OpenAPI、网页服务。"""

import http.client
import importlib.util
import json
import re
import sys
import threading
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]


def load(name: str, file: str):
    spec = importlib.util.spec_from_file_location(name, ROOT / file)
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


source = load("source", "source.py")
app = load("backend_map_app", "__main__.py")


def project(tmp_path, config: dict):
    (tmp_path / "backend-map.json").write_text(json.dumps(config), encoding="utf-8")
    return source.Project(tmp_path)


def test_the_example_loads_and_the_command_adds_to_openapi():
    data = source.Project(ROOT / "example").load()
    by_key = {(row["method"], row["path"]): row for row in data["endpoints"]}
    assert len(by_key) == 3
    listed = by_key["GET", "/orders"]
    assert (listed["summary"], listed["group"], listed["calls"]) == ("订单列表", "订单", 900)
    assert [len(data[section]) for section in ("flow", "runs", "modules")] == [3, 2, 2]


def test_openapi_alone_is_enough(tmp_path):
    (tmp_path / "api.json").write_text(json.dumps({"paths": {"/a": {"parameters": [], "get": {"description": "第一行\n第二行"}}}}), encoding="utf-8")
    data = project(tmp_path, {"openapi": "api.json"}).load()
    assert data["endpoints"] == [{"method": "GET", "path": "/a", "summary": "第一行", "group": ""}]
    assert data["flow"] == data["runs"] == data["modules"] == []


@pytest.mark.parametrize(("data", "says"), [
    ({"flow": [{"id": "a"}]}, r"flow\[0\] 缺 name"),
    ({"flow": [{"id": "a", "name": "A", "after": ["b"]}]}, "指向不存在的 b"),
    ({"endpoints": [{"method": "GET", "path": "/", "calls": "9"}]}, "calls 要是数字"),
    ({"runs": [{"id": "1", "status": "done"}]}, "status 只能是"),
    ({"runs": [{"id": "1", "status": "ok", "steps": [{"name": "s"}]}]}, r"steps\[0\] 缺 status"),
    ({"modules": [{"id": "a", "name": "A", "use": []}]}, "不认识的字段 use"),
    ({"tasks": []}, "不认识的字段：tasks"),
    ({"format": 2}, "只认 1"),
])
def test_wrong_data_says_where(data, says):
    with pytest.raises(source.MapError, match=says):
        source.checked(data)


def test_a_failing_command_shows_its_own_message(tmp_path):
    (tmp_path / "bad.py").write_text("import sys; sys.exit('库打不开')", encoding="utf-8")
    (tmp_path / "chatty.py").write_text("print('hello')", encoding="utf-8")
    with pytest.raises(source.MapError, match="库打不开"):
        project(tmp_path, {"command": ["python3", "bad.py"]}).load()
    with pytest.raises(source.MapError, match="不是 JSON"):
        project(tmp_path, {"command": ["python3", "chatty.py"]}).load()
    with pytest.raises(source.MapError, match="至少一个"):
        project(tmp_path, {"name": "x"})


def test_the_page_is_served_to_this_computer_only():
    server = app.bind(source.Project(ROOT / "example"), 0)
    threading.Thread(target=server.serve_forever, daemon=True).start()

    def get(path, host="127.0.0.1"):
        connection = http.client.HTTPConnection("127.0.0.1", server.server_address[1], timeout=30)
        connection.request("GET", path, headers={"Host": host})
        response = connection.getresponse()
        return response.status, response.read().decode()

    try:
        assert server.server_address[0] == "127.0.0.1"
        assert get("/")[0] == 200
        assert json.loads(get("/project")[1]) == {"name": "示例：网店", "datasets": [{"id": "default", "name": "默认"}]}
        assert len(json.loads(get("/data")[1])["flow"]) == 3
        status, body = get("/data?dataset=nope")
        assert (status, "nope" in body) == (500, True)
        assert get("/data", host="evil.example")[0] == 403
        assert get("/../source.py")[0] == 404
    finally:
        server.shutdown()
        server.server_close()


def test_the_page_never_turns_data_into_markup_and_loads_nothing_from_outside():
    page = (ROOT / "page.html").read_text(encoding="utf-8")
    assert not re.search(r"innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(", page)
    assert not re.search(r"""(?:src|href)=|@import|https?://(?!www\.w3\.org/2000/svg)""", page)


def test_this_folder_knows_no_particular_project():
    host = "retain" + "pdf"
    for path in ROOT.rglob("*"):
        if path.is_file() and "__pycache__" not in path.parts:
            assert host not in path.read_text(encoding="utf-8").lower().replace("-", ""), path
