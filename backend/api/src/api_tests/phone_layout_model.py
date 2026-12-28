"""手机版接口测试用的假模型服务：OpenAI Chat 流式接口，只在本机，不花钱。

起来以后在标准输出写一行地址。试看图的请求真的去看那张图；带工具的第一次请求写一份排版源码并编译，再问就说做完了。
参数是选的几页（书里的页码），排版源码照它们读 ``pages/page-NNN.json``。
"""
import base64
import json
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import fitz

NAMES = ", ".join(f'"page-{int(page):03d}"' for page in sys.argv[1:])
SOURCE = f"""#set page(width: 300pt, height: 500pt, margin: 16pt)
#set text(size: 14pt)
#for name in ({NAMES},) {{
  for b in json("pages/" + name + ".json").blocks {{ par(b.at("translation", default: b.source)) }}
}}
"""
DRAFT = [("write_file", {"path": "main.typ", "content": SOURCE}), ("render", {"path": "main.typ"})]


def read_number(data: str) -> str:
    """每一格和「同一个数字写四遍」的图比，像素最接近的就是它。"""
    def cells(pixmap):
        for index in range(4):
            left = round(40 + 96 * 0.556 * index) + 4
            yield b"".join(pixmap.samples[y * pixmap.stride + left * pixmap.n:y * pixmap.stride + (left + 44) * pixmap.n]
                           for y in range(pixmap.height))

    samples = {}
    for digit in "23456789":
        with fitz.open() as document:
            page = document.new_page(width=320, height=160)
            page.insert_text((40, 110), digit * 4, fontsize=96)
            samples[digit] = list(cells(page.get_pixmap(colorspace=fitz.csGRAY, alpha=False)))
    picture = cells(fitz.Pixmap(fitz.csGRAY, fitz.Pixmap(base64.b64decode(data))))
    return "".join(min(samples, key=lambda digit: sum(abs(a - b) for a, b in zip(samples[digit][index], cell)))
                   for index, cell in enumerate(picture))


def answer(body: dict):
    if body.get("tools"):
        return "排好了。" if any(message["role"] == "tool" for message in body["messages"]) else DRAFT
    content = body["messages"][-1]["content"]
    return "好" if isinstance(content, str) else read_number(content[1]["image_url"]["url"].split(",", 1)[1])


class Handler(BaseHTTPRequestHandler):
    def do_POST(self) -> None:  # noqa: N802
        turn = answer(json.loads(self.rfile.read(int(self.headers["Content-Length"]))))
        if isinstance(turn, str):
            choice = {"delta": {"content": turn}, "finish_reason": "stop"}
        else:
            choice = {"finish_reason": "tool_calls", "delta": {"tool_calls": [
                {"index": index, "id": f"call-{index}", "function": {"name": name, "arguments": json.dumps(arguments)}}
                for index, (name, arguments) in enumerate(turn)]}}
        chunks = [{"choices": [choice]}, {"choices": [], "usage": {"prompt_tokens": 1000, "completion_tokens": 50}}]
        data = "".join(f"data: {json.dumps(chunk)}\n\n" for chunk in chunks).encode() + b"data: [DONE]\n\n"
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args) -> None: ...


server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
print(f"http://127.0.0.1:{server.server_port}/v1", flush=True)
server.serve_forever()
