# retainpdf-relay：按页卖翻译的中转服务

方案和用户定的规则见 [按页卖翻译的订阅](../../docs/ops/planning/translation-subscription/20261127-按页卖翻译的订阅.md)。
桌面版照旧在用户电脑上翻译；选了「RetainPDF 订阅」时，OCR 和模型请求走这里、用我们的 key。

- **key 只在服务器的环境变量里**，库里只记变量名；邀请码、设备令牌、设备密钥、单的凭证只存 SHA-256。
- 客户端拿到的只有设备令牌和每单的凭证（只对这一单有效、带 token 上限、结算或超时就失效）。
- 转发时模型换成这一档配的（客户端选不了），上游的响应头不带回去，报错里像 key 的东西去掉。
- **没有管理接口**：后台操作都是服务器上的命令。

## 接口

| 方法 | 地址 | 鉴权 | 做什么 |
|---|---|---|---|
| `POST` | `/v1/devices/activate` | 无 | `{invite_code, device_name?, device_key?}` → `{device_token}`；一个邀请码只绑一台设备（`409`），同一把 `device_key` 再激活换发令牌，见下 |
| `GET` | `/v1/me` | 设备令牌 | 档位、本期到哪天、本期页额度、剩余 |
| `POST` | `/v1/orders` | 设备令牌 | 开单 `{mode: classic\|agent\|ocr, pages, job_ref?}`，预扣页额度：普通 1 页 1 个、agent 1 页 3 个、只做 OCR 每 3 页 1 个（向上取整，这种单只能调 GLM-OCR）；额度不够 `402`；同时最多 3 单 |
| `POST` | `/v1/orders/{id}/settle` | 设备令牌 | `{translated_pages}`：按 `min(预扣, 计费页 × 倍数)` 扣，计费页不超过中转看到的 OCR 页数 |
| `POST` | `/v1/orders/{id}/cancel` | 设备令牌 | 任务失败或取消：按这单已用 token 折成页扣（和超时同一个算法、不超过预扣），其余退回；没用 token 的全退（2026-12-04 起，以前全退）。单已经结掉的（`settle` 也一样）`409 order_closed`，`error.credits_charged` 是那时扣了多少 |
| `POST` | `/relay/anthropic/v1/messages` | 单的凭证（`x-api-key`） | 转到这一档的 Anthropic 连接 |
| `POST` | `/relay/openai/v1/chat/completions`、`/relay/openai/v1/responses` | 单的凭证（`Bearer`） | 转到这一档的 OpenAI 协议连接 |
| `POST` | `/relay/glm/api/paas/v4/layout_parsing` | 单的凭证（`Bearer`） | 转到 GLM-OCR；OCR 页数到了这单的页数就拒绝 |

翻译档用到这单的 token 上限（`页数 × 这一档每页上限`）就 `429 order_token_budget_exceeded`。
单开着超过 24 小时没结算，服务每 10 分钟按已用 token 折成页收掉、其余退回。

**激活能重试**（2026-12-24 起）：`device_key` 是客户端本机生成、本机保存的随机密钥（43–200 个字母、数字、`_`、`-`，不合规 `400`）。
绑着的设备就是这把密钥时换发新令牌、旧令牌当场作废，设备、额度、进行中的单都不变；密钥不同、没带密钥都是 `409`，不按设备名认。
后台解绑（`device-unbind`）以后按新绑定走，吊销的令牌不复活；还开着的单当场按用量结掉（同取消，2026-12-25 起，以前要等 24 小时），
旧电脑上还在跑的任务随之停下，所以换电脑前先让用户等任务跑完；不想让某人再用就停用账号。库里 `devices.device_key_hash` 一列，
老库打开时自动补上。取舍见 [邀请码激活可以重试](../../docs/ops/planning/translation-subscription/20261224-邀请码激活可以重试.md)。

## 后台命令

```bash
export RELAY_DB=/var/lib/retainpdf-relay/relay.sqlite
retainpdf-relay admin tier-set --tier classic --protocol anthropic --base-url https://api.anthropic.com/v1 \
  --model claude-haiku-5-5 --key-env RELAY_KEY_ANTHROPIC --per-page-tokens 65000
retainpdf-relay admin tier-set --tier agent --protocol anthropic --base-url https://api.anthropic.com/v1 \
  --model claude-haiku-5-5 --key-env RELAY_KEY_ANTHROPIC --per-page-tokens 80000
retainpdf-relay admin tier-set --tier ocr --protocol glm_ocr --base-url https://open.bigmodel.cn/api/paas/v4/layout_parsing \
  --model glm-ocr --key-env RELAY_KEY_ZHIPU
retainpdf-relay admin tier-show
retainpdf-relay admin invite-create --plan standard --note 内测-张三     # 邀请码只显示这一次
retainpdf-relay admin credits-grant --account acct_… --pages 200 --note 补偿
retainpdf-relay admin renew --account acct_… [--plan pro]
retainpdf-relay admin device-unbind acct_… / account-disable acct_…
retainpdf-relay admin accounts
retainpdf-relay admin usage --since 2026-12-01
```

档位：`basic` 400、`standard` 1200、`pro` 2400 页额度 / 30 天（¥9.9 / ¥29.9 / ¥59.9，统一单价）；`--months N` 连着建 N 期，每期各发一次，当期没用完清零。

## 管理页

`https://<域名>/admin`，电脑、手机都能用：开户（给出能直接发给用户的整段文字，邀请码只显示这一次）、改客户名字、续期、加额度、换电脑（解绑）、停用 / 恢复、按天看用量。
做的事和上面的命令一样。五个页签：

| 页签 | 看什么 |
|---|---|
| 总览 | 今天、7 天、30 天赚了多少（收入、API 费用）、译了多少、几次没译完；每天的收入和费用、页数、次数的柱状图；钱花在哪个模型、谁用得多；每档在用哪个模型、有没有备用；快到期、额度快用完、没激活的账户；最近的翻译；每天合计。开着时每 30 秒自己刷新 |
| 账户 | 剩余额度、到期、电脑、最近使用、正在翻几本；能按状态筛。「详情」里有每一次翻译、每天用量、发过的额度 |
| 翻译记录 | 每一次翻译的结果、页数、额度、用时、模型、发了多少请求；对方报错时写明是什么错（只记状态码，不记正文，也没有文件名） |
| 模型和 key | 见下面；最下面是每个模型的单价，能改 |
| 操作记录 | 在页面上做过什么、从哪个地址；命令行做的不在里面 |

**赚了多少**：收入 = 扣掉的额度 × ¥0.025；API 费用按各家标价算（`src/cost.rs`，页面上能改），每次请求当场算好存进 `usage.cost_micro`（微元），
改单价默认只影响以后的。没有单价的模型费用算不出来，总览上会说。只算 API，不含服务器、OCR 以外的开销；标价和账单可能有出入（活动价、免费额度、超长请求的加价都没算）。

「模型和 key」：各家的 key 分开放，每家一把；普通翻译、精翻、OCR 各有一个首选，后面能排备用（一档最多 5 家）。存之前都先真试一次，能用才换；马上生效，不用重启。

- **自动换备用**：一家不行，这一次请求当场换下一家，翻到一半也接得上；接口不同的（Anthropic 和其余几家）由 `src/convert.rs` 换写法，客户端看不出来。
  - 不认 key、没钱了（`src/keys.rs` 的 `key_problem`）：记下这把坏了，一直用备用。每 10 分钟自己再试一次，好了就换回来。
  - 限速（429、529）马上歇，按对方说的时间，没说从 20 秒起；别的出错（5xx、连不上、太慢）连着 3 次才歇，最长 5 分钟（`src/rest.rs`）。歇着时先走备用，到点换回来。
  - 有备用时一家最多等 100 秒（精翻 240 秒），赶在客户端自己放弃之前。请求本身不对（别的 4xx）不换。
  - 几家都不行时，优先回「太忙」这类等等就好的错（带 `Retry-After`），客户端会自己重试，不会整本停下。
  - 换不过来的只有多轮工具和 OpenAI Responses，客户端走订阅时都不用。坏没坏、歇没歇只记在内存里，重启后从头记。
- 开着的单一直先用开单时定下的那家（库里 `orders.route`），不行了才用这一档现在的首选和备用；后台改了主要影响新单。
- **key 只进不出**：页面上只有末尾 4 位，换 key 要再输一次管理密码。换过的存在库旁边的 `keys.json`（600），不进库，也不进每天的备份；没换过的照旧读
  `keys.env`。要退回 `keys.env` 里的：从 `keys.json` 删掉那一行再重启。
- **Anthropic 可以不放 key**（「免 key 连接」，`src/identity.rs`）：服务器用自己的私钥签一张身份证明，换几分钟就过期的短期凭证，快过期自动再换。
  页面上列着要照抄到 Claude Console（Workload identity → 自定义 OIDC、JWKS 内联）的内容，登记完把组织编号、规则编号填回来；开之前先真换一次、真试一次，
  开着时不用长期 key。私钥是库旁边的 `identity.pem`（600，没有就自动生成），编号存在 `federation.json`；两个都不进库和每天的备份。
  私钥丢了或换了，要把新公钥重新登记。换不来凭证时算这家坏了，照样换备用。
- **服务商只能从名单里选**（`src/keys.rs` 的 `PROVIDERS`），地址不能填：不然有人拿到密码，把地址改成自己的就能收走 key。名单外的用 `tier-set`（只改首选）。
- 千问、智谱的模型默认会思考，客户端走订阅时认不出背后是谁，由中转替它关掉。

- **没配密码就没有这个页面**（404）。密码用随机长串，服务器上只放它的 SHA-256：`relay.env` 里写 `RELAY_ADMIN_PASSWORD_SHA256=<64 位十六进制>`，
  改了要重启。生成：`openssl rand -hex 24` 得到密码，`printf %s '<密码>' | shasum -a 256` 得到要填的值。不要用自己想的短密码：SHA-256 挡不住猜短密码。
- 同一个地址连错 5 次锁 15 分钟（nginx 另外限每分钟 10 次）；登录管 7 天，服务重启后要重新登录。
- 每次操作记在库的 `admin_log` 表（做了什么、哪个账号、从哪个地址、什么时候），不记邀请码。
- nginx 一定要把 `X-Real-IP` 盖成真实地址（`deploy/nginx-site.conf` 里的 `/admin` 两段），锁哪个地址靠它。

## 跑起来

```bash
RELAY_DB=relay.sqlite RELAY_PUBLIC_URL=https://relay.example.com:8443 \
RELAY_KEY_ANTHROPIC=… RELAY_KEY_ZHIPU=… \
retainpdf-relay serve --listen 127.0.0.1:8790
```

## 部署

2026-12-25 部署了内测用的一台。文件在 [`deploy/`](deploy/)，照这个样子装（Ubuntu 22.04，已有 nginx 和 certbot）：

| 放到服务器哪里 | 是什么 |
|---|---|
| `/opt/retainpdf-relay/` | 程序 `retainpdf-relay`、`backup.py` |
| `/etc/retainpdf-relay/relay.env` | `RELAY_DB=/var/lib/retainpdf-relay/relay.sqlite`、`RELAY_LISTEN=127.0.0.1:8790`、`RELAY_PUBLIC_URL=https://<域名>`、`RUST_LOG=info`；要管理页再加 `RELAY_ADMIN_PASSWORD_SHA256` |
| `/etc/retainpdf-relay/keys.env` | `RELAY_KEY_ANTHROPIC=`、`RELAY_KEY_ZHIPU=`；`root:root` 600，目录 700。**只在服务器上填**，改了要 `systemctl restart retainpdf-relay` |
| `/etc/systemd/system/` | `retainpdf-relay.service`（专用系统用户、出错自动重启、内存上限 700 MB）、`retainpdf-relay-backup.service` 和 `.timer`（每天 04:20，留 14 份，在 `/var/lib/retainpdf-relay/backups`） |
| `/usr/local/sbin/retainpdf-relay-admin` | 后台命令，用中转自己的用户跑：`retainpdf-relay-admin accounts`。**不要用 root 直接跑程序改库**，文件归属会变 |
| `/etc/nginx/sites-available/retainpdf-relay` | `nginx-site.conf`，`RELAY_DOMAIN` 换成域名；激活接口每个 IP 每分钟 10 次 |

1. 编译（在开发机上，不占服务器）：装 `ziglang`、`cargo-zigbuild`（pip 装进单独的 venv 就行），
   `cargo zigbuild --locked --release -p retainpdf-relay --target x86_64-unknown-linux-gnu.2.35`（末尾是服务器的 glibc 版本，`ldd --version` 看）。
2. `useradd --system --no-create-home --shell /usr/sbin/nologin retainpdf-relay`，照上表放好文件，
   `systemctl daemon-reload && systemctl enable --now retainpdf-relay retainpdf-relay-backup.timer`。
3. 证书：nginx 站点先只放 80 端口那个 `server`，建 `/var/www/retainpdf-relay-acme`，重新加载后
   `certbot certonly --webroot -w /var/www/retainpdf-relay-acme -d <域名> --deploy-hook 'systemctl reload nginx'`，再换成完整的站点。续期是自动的。
4. 看：`curl https://<域名>/healthz` 回 `ok`；8790 从外面连不上。
5. 填 key、`tier-set` 三档、`invite-create`。

更新程序：传上去、`install` 换掉 `/opt/retainpdf-relay/retainpdf-relay`、`systemctl restart retainpdf-relay`；重启会断开正在转发的请求（客户端会重试）。

每个 key 单独给中转建，在服务商控制台设花费上限和告警。备份和库在同一块硬盘上，防得住改坏、防不住硬盘坏；正式收费前要往别处再存一份，
也最好换一台只跑中转的服务器。

## 测试

`cargo test -p retainpdf-relay`：算数（档位、倍数、结算、超时）、脱敏、用量解析；端到端（本机假上游）走激活、开单、转发、结算、
token 上限、取消、超时、key 不外泄、库里不存令牌原文；激活重试（同一把密钥、别的密钥、解绑、停用、并发、老库升级）；管理页（没配密码就没有、没登录都不行、连错会锁、开户到停用走一遍；多家的 key 和备用，先试再换、不泄露、不进库、坏了自动换；免 key 连接，登记错了不开、没过期不重换、作废了再换、能停用）。
