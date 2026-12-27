"""示例：真项目在这里读自己的日志、数据库，转成 README 里的格式，打印出来。"""

import json

print(json.dumps({
    "flow": [
        {"id": "order", "name": "下单", "ok": 40, "failed": 0, "endpoints": ["POST /orders"], "modules": ["shop"]},
        {"id": "pay", "name": "付款", "ok": 37, "failed": 3, "after": ["order"], "endpoints": ["POST /orders/{id}/pay"], "modules": ["pay"]},
        {"id": "ship", "name": "发货", "ok": 37, "failed": 0, "after": ["pay"]},
    ],
    "endpoints": [
        {"method": "GET", "path": "/orders", "calls": 900, "measured": 900, "errors": 2, "slow": 31, "callers": ["网页"], "code": "shop/orders.py"},
        {"method": "POST", "path": "/orders/{id}/pay", "calls": 40, "measured": 40, "errors": 3, "slow": 5, "module": "pay"},
    ],
    "runs": [
        {"id": "A-1002", "title": "两本书", "kind": "订单", "status": "failed", "started_at": "2026-12-01T08:00:00Z", "seconds": 34,
         "error": {"code": "card_declined", "message": "银行拒绝了这张卡"},
         "steps": [{"name": "下单", "status": "ok", "seconds": 1, "flow": "order"}, {"name": "付款", "status": "failed", "seconds": 33, "flow": "pay"}]},
        {"id": "A-1001", "title": "一支笔", "kind": "订单", "status": "ok", "started_at": "2026-12-01T07:00:00Z", "seconds": 5},
    ],
    "modules": [
        {"id": "shop", "name": "商品和订单", "code": "shop/", "uses": ["pay"]},
        {"id": "pay", "name": "付款", "code": "pay/"},
    ],
}, ensure_ascii=False))
