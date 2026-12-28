"""pytest 插件：跑翻译的 Python 测试时，把喂给请求层的回答、报错记下来，给 `compare.py --extra` 用。

用法：CAPTURE_TO=<文件> PYTHONPATH=…:<本目录> pytest -p capture_test_inputs backend/pipeline/devtools/tests/translation
"""
import functools
import json
import os
import sys

import retainpdf_translation.llm.providers.deepseek.client as client
from retainpdf_translation.llm import result_payload
from retainpdf_translation.llm.shared import response_parsing
from retainpdf_translation.llm.shared import structured_output
from retainpdf_translation.llm.shared import structured_parsers


def reply(args, kwargs):
    response = args[0] if args else kwargs["response"]
    headers = [[str(k), str(v)] for k, v in dict(getattr(response, "headers", None) or {}).items() if k.lower() in ("content-type", "retry-after")]
    return ["reply", response.status_code, headers, str(getattr(response, "url", "") or ""), response.text]


def text(args, kwargs):
    values = [*args, *kwargs.values()]
    return ["text", values[0], values[1] if len(values) > 1 and isinstance(values[1], str) else ""]


TARGETS = {
    client._raise_for_status_with_context: reply,
    response_parsing.extract_json_text: text,
    response_parsing.extract_single_item_translation_text: text,
    response_parsing.unwrap_translation_shell: text,
    structured_output.parse_structured_json: text,
    structured_parsers.parse_domain_context_response: text,
    structured_parsers.parse_continuation_review_response: text,
    structured_parsers.parse_garbled_reconstruction_response: text,
    result_payload.text_preview: text,
}
seen = set()


def wrap(function, request):
    @functools.wraps(function)
    def wrapped(*args, **kwargs):
        try:
            line = json.dumps(request(args, kwargs))
        except (TypeError, ValueError, AttributeError, KeyError, IndexError):
            line = ""
        if line and line not in seen and isinstance(json.loads(line)[-1 if line.startswith('["reply') else 1], str):
            seen.add(line)
            with open(os.environ["CAPTURE_TO"], "a", encoding="utf-8") as out:
                out.write(line + "\n")
        return function(*args, **kwargs)

    return wrapped


wrapped = {function: wrap(function, request) for function, request in TARGETS.items()}
for module in [module for name, module in sys.modules.items() if name.startswith("retainpdf_translation")]:
    for name, value in list(vars(module).items()):
        if callable(value) and getattr(value, "__hash__", None) and value in wrapped:
            setattr(module, name, wrapped[value])
