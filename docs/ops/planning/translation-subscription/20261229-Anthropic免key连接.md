# Anthropic 免 key 连接

2026-12-29。线上那把 Anthropic 的长期 key 被 Anthropic 以「可能泄露」停用，没查到从哪漏的。用户要改用官方的
[工作负载身份联合](https://platform.claude.com/docs/en/manage-claude/workload-identity-federation)。

## 怎么做

- 服务器在华为云，不在官方向导列的几家里，走「自定义 OIDC」：中转自己当颁发者，私钥只在服务器上，公钥用「内联」方式贴进 Claude Console，
  不用另开公钥地址，也不用搭登录服务。
- 中转每次签一张 10 分钟的身份证明（ES256，`jti` 不重复），向 `POST /v1/oauth/token` 换短期凭证，离过期 2 分钟就换新的；同时来的请求等同一次。
- 规则钉死主体 `retainpdf-relay` 和受众 `https://api.anthropic.com`，权限只给 `workspace:inference`（只能调模型）。
- 开着时不用长期 key；换不来凭证当作这家坏了，走已有的备用。

## 防得住什么

- 防得住：key 被贴进聊天、存进设置文件、误传公开仓库。短期凭证几分钟到一小时就作废。
- 防不住：有人拿到服务器 root，能用那把私钥。只管 Anthropic，其他几家照旧用 key。

## 没做

- 自动轮换私钥。要换：删掉 `identity.pem` 重启，再把新公钥登记一次。
- 签名用 `ring`：它本来就跟着 rustls 编进来，没有多带新包。
