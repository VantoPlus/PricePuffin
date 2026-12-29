# PricePuffin 0.9.2 · 用户指南

[← PricePuffin](../../docs/languages/README.zh.md)　·　[设置 Telegram 机器人](TELEGRAM.zh.md)

[English](GUIDE-0.9.2.md) · [Deutsch](GUIDE-0.9.2.de.md) · [Français](GUIDE-0.9.2.fr.md) · [Español](GUIDE-0.9.2.es.md) · [Português](GUIDE-0.9.2.pt.md) · [RU](GUIDE-0.9.2.ru.md) · **简体中文** · [한국어](GUIDE-0.9.2.ko.md) · [日本語](GUIDE-0.9.2.ja.md)

## 工作原理

在与机器人的私聊中添加链接并选择商品。你可以为每个来源单独设置币种、检查间隔和检查时段。

<picture>
  <source media="(max-width: 720px)" srcset="../images/guide/cycle-mobile.zh.svg">
  <img src="../images/guide/cycle.zh.svg" width="100%" alt="设置 → 检查价格 → 接收提醒 · 按计划自动检查">
</picture>

默认情况下，每次价格变动时机器人都会提醒你。设置目标价后，只有在满足目标价条件时才会收到提醒。所有价格变动仍会保存在历史记录中。

<p align="center">
  <img src="../images/PricePuffin.zh.gif" width="600" alt="Telegram 提醒示例 · SSD, BTC, ETH">
</p>

## 首次使用

在负责检查价格的电脑或 VPS 上下载 [Windows 版 PricePuffin](https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip)。保持设备开机并联网，关闭睡眠模式。你可以用手机管理机器人。

<picture>
  <source media="(max-width: 720px)" srcset="../images/guide/start-mobile.zh.svg">
  <img src="../images/guide/start.zh.svg" width="100%" alt="电脑或 VPS — 检查价格并保存历史记录 · Telegram — 出门在外也能用手机管理">
</picture>

只在安装程序中粘贴令牌。Windows 重启后，PricePuffin 会自动启动。向机器人发送 `/language` 即可选择简体中文。

## 安装

Windows 11 x64 · Windows Server 2022 x64 · Chrome / Edge

为所有用户安装 Chrome 或 Edge。保持电脑联网并关闭睡眠。安装包内含 Node.js、Playwright Core 和 Python，无需另装这些组件或 Excel，也不会修改 PATH。按上方说明设置机器人。首次使用时来源列表为空，默认语言为英语。

**[设置 Telegram 机器人](TELEGRAM.zh.md)**

## 首次检查

发送 `/coincodex`，核对比特币和以太币的美元价格。保存后每五分钟检查一次，取消则退出预览。报价在每次检查时更新。

发送 `/newpage`，输入名称、公开 HTTPS 地址、5 至 10080 分钟的间隔和币种。先试用自动识别。最多显示 20 条建议，其余商品可手动输入名称或唯一片段，每行一个，可分多条消息发送。点击检查，核对所有匹配后保存。返回可回到上一步，`/cancel` 会放弃输入。

## 价格识别

有些价格要等同一网站的嵌入页面加载完成后才会显示在主页面上。现在 PricePuffin 也能识别这类价格。

无货币符号时使用指定币种，币种不符则拒绝。保留 0 至 8 位小数，包括文本末尾的零，超出精度则跳过。仅格式变化不会提醒。若有多个金额或数字易与数量混淆，请分三行输入商品容器、名称和价格的 CSS 选择器。自动识别会跳过划线价格和有歧义的结果。不支持需要登录或验证码的网页。出现 HTTP 403 时请换用其他来源。

## 检查时段

用 `/pages` 选择来源，`/interval 15` 表示每 15 分钟一次。默认全天检查。`/hours 05:00-21:00` 包含开始时间，不含结束时间。17:00-02:00 可跨午夜，起止时间不能相同。选 24/7 可取消限制。`/timezone` 统一设置所有来源的时区，可复制系统时区、输入 UTC 偏移量或自动调整夏令时的 IANA 时区。检测失败时使用 UTC。修改时段会保留间隔和暂停状态。错过的检查不会补做，已开始的检查可以在时段结束后完成。

检查依次执行。包括 `/check` 和 `/checkall` 在内，同一地址每五分钟最多联网访问一次，期间可能使用带原始时间的本地快照。时段外仍可手动查询。`/test2` 会报告每次结果，在上次检查结束两分钟后重试。获得完整结果、达到 30 分钟或发送 `/normal` 后结束测试。

## 提醒和历史记录

首次记录后用 `/target` 设置最多八位小数的正数目标。初始价为 100 时，目标 90 在价格 ≤ 90 时触发，110 在 ≥ 110 时触发，100 仅在相等时触发。价格先离开再进入范围才会再次提醒。选择任意价格变动可清除目标。每件商品单独通知，即使归档后仍可用按钮查看该商品历史和原始页面。若送达确认丢失，可能收到重复提醒。

> **PricePuffin** · Tea　▼ $12.50 → $10.50 (−16.00%)

## 可用性

`/availability` 每页显示六条事件。缺失的价格不会记为零，其他商品照常检查。恢复后与上次有效价格比较。`/reminders 12` 表示十二小时后首次确认故障仍存在时提醒。可选 1 至 168 小时，默认 24，设为 0 可关闭重复提醒。连续七天找不到商品时会建议一次用 `/remove` 确认移除，最后一件则建议 `/pause`。不会自动删除。

整页失败时暂停单项判断。以十分钟间隔为例，重试等待时间依次为 10、10、20、40、80、160、320 分钟，之后为 360 分钟。页面恢复时，即使部分价格仍缺失也会通知。

## 价目表文件

用 `/newpage` 提交无跳转的 HTTPS 直链，允许查询参数。格式与限制见下方。只读取未加密工作簿的首张表，不重算公式。前两列填写商品和价格，或使用 Name 和 Price 表头，可选 Currency。Excel 列限 A–Z。要保留末尾的零，请使用文本。CSV 以逗号或分号分隔，TSV 以制表符分隔。支持 UTF-8 或 Windows-1251。

XLS · XLSX · CSV · TSV · JSON　≤ 5 MiB · ≤ 20 000　·　XLSX (ZIP → ≤ 24 MiB)

~~~json
[{"name":"Tea","price":12.50,"currency":"USD"}]
~~~

## 运行与安全

任务在开机时以 LOCAL SERVICE 身份运行，不必登录。每分钟可自动重启已退出的任务。以管理员身份再次运行 `Install.cmd` 查看状态。Windows DPAPI 在 `config.json` 中加密令牌并将其绑定到本机，管理员、SYSTEM 和 LOCAL SERVICE 可读取。请保护配置、备份和 data 文件夹。`data/prices.json` 保存历史、设置和通知队列。`languages.gz` 保存翻译与识别规则。

请仅使用公开链接。机器人回复时会省略查询参数和片段。删除页面不会清除已发送的 Telegram 消息或外部备份。

Windows · `C:\Program Files\PricePuffin`　·　`PricePuffin`　·　LOCAL SERVICE

## 从源码构建

源码不含 Windows 运行环境。在 Linux 上执行以下命令，并将 `PRICE_TEST_CHROMIUM` 设为 Chromium 路径。手动 GitHub 工作流只构建 ZIP，不发布。不要将密钥提交到 Git。安装程序验证 Python 压缩包的 SHA-256 并测试 XLS 和 XLSX。将 `tables.pyz` 作为 ZIP 打开可查看源码及 xlrd 许可证。各组件保留原许可证。

Linux · Node.js ≥ 22 · Python ≥ 3.10 · [GitHub Actions](../../.github/workflows/verify.yml)

~~~sh
npm ci --prefix src --ignore-scripts
npm --prefix src test
python3 src/package_windows.py
~~~

Windows x64 · Node.js 24.24.0 · NODE-LICENSE.txt · [CPython 3.14.11](https://www.python.org/ftp/python/3.14.11/python-3.14.11-embed-amd64.zip) · runtime314/LICENSE.txt · xlrd 2.0.1

[MIT](../../LICENSE) · © 2026 VantoPlus

## 品牌图片

[打开头像](../images/PricePuffin.png)　·　[PricePuffin-mark.png](../images/PricePuffin-mark.png)　·　[PricePuffin-cover.png](../images/PricePuffin-cover.png)

## 页面货币

每个页面选择一种货币。系统按此设置识别 $、¥ 和 ₩。保存前请核对货币代码。价格不会换算。

**推荐货币** · CN→CNY · TW→TWD · HK→HKD · MO→MOP · SG→SGD · MY→MYR · CA→CAD · AU→AUD · NZ→NZD · US→USD

**全部货币** · AMD, AOA, ARS, AUD, BRL, BYN, CAD, CHF, CLP, CNY, COP, CRC, CVE, DOP, EUR, GBP, GEL, HKD, INR, JPY, KGS, KPW, KRW, KZT, MAD, MDL, MOP, MXN, MYR, MZN, NZD, PEN, PHP, PLN, RUB, SGD, STN, THB, TJS, TWD, UAH, USD, UYU, UZS, XAF, XOF, ZAR

<a id="css-help"></a>

## 如何找到 CSS 选择器

选择器告诉机器人去哪里查找数据。请先尝试自动识别。如果找不到商品，请选择「设置价格识别」→「使用 CSS」。

1. 在电脑上用 Chrome 或 Edge 打开同一个公开网页。右键点击商品名称，选择「检查」。也可以按 Ctrl+Shift+C 再点击商品名称。「元素」面板会高亮显示对应的行。

2. 找到商品卡片。向上移动鼠标，依次悬停在缩进较少的行上，直到网页上只高亮一个商品，且包含名称和价格。如果看到 class="product featured"，可尝试 .product，即一个点加一个类名。

3. 用同样的方法检查卡片内的名称和现价。class="title" 对应 .title，class="price" 对应 .price。不要选划线原价、分期金额或运费。如果页面只有一个报价，可以试用 main 作为卡片。

```html
<article class="product featured">
  <h2 class="title">Tea</h2>
  <del>15.00 USD</del>
  <span class="price">12.50 USD</span>
</article>
```

4. 在「元素」面板按 Ctrl+F，分别搜索 .product、.product .title 和 .product .price。逐个查看匹配项，每张卡片应只有一个可见名称和一个现价。直接复制的长选择器可能只匹配第一张卡片。

5. 在 Telegram 中选择「使用 CSS」。按卡片、名称、价格的顺序分三行发送一条消息。第二、三行不要重复卡片选择器。请把示例中的类名换成网页实际使用的类名。

```text
.product
.title
.price
```

6. 选择商品并点击「检查」，核对名称、金额和币种后再点击「保存」。如果有误，请返回「设置价格识别」。列表为空时可尝试其他类名或更小的区块。CSS 无法解决 HTTP 403 或必须登录的问题。

**只发送选择器。请勿发送网页源码、Cookie、密码或令牌。**

<a id="tracking"></a>

## 管理跟踪页面

在**页面列表**中选择页面。**移除商品**会停止跟踪单个商品并保留历史记录。如果只剩一个商品，请暂停检查或归档页面。

归档会停止检查并保留价格。在**查看归档**中依次选择页面和商品，即可查看初始价格和变动记录，不会重新启动监控。点击**恢复页面**才会继续监控。

即使没有正在监控的页面，也可以通过 /settings 更改语言和时区。在 /pages 中选择页面来调整其设置。点击**测试通知**（/push），退出聊天并锁屏。机器人会在 15 秒后单独发送消息。如果没有提示，请允许 Telegram 在锁屏时显示通知，并开启此聊天的通知。

升级时请保持 0.9.0 或 0.9.1 运行，将 0.9.2 解压到单独的文件夹，以管理员身份运行 Install.cmd。安装程序会备份要替换的文件、设置和历史记录，然后重新启动原来的机器人。请勿分享备份。

点击**查看归档**，选择页面旁的**永久删除**并确认。要删除所有归档页面（包括其他屏幕上的页面），请选择**清空归档** → **永久删除全部**。

请核对页面名称或总数，并在 3 分钟内确认或点击**取消**。机器人会永久删除所选页面及其价格历史记录。正在跟踪的页面不受影响。

## 全部命令

| Telegram | 操作 |
|---|---|
| `/menu` | 主菜单 |
| `/language` | 选择语言 |
| `/timezone` | 时区 |
| `/test2` | 每 2 分钟测试一次 |
| `/normal` | 恢复正常计划 |
| `/status` | 查看所有页面的状态 |
| `/pages` | 选择页面 |
| `/newpage` | 添加页面 |
| `/coincodex` | CoinCodex · BTC + ETH · 5 min |
| `/settings` | 应用设置 |
| `/push` | 测试通知 |
| `/items` | 选择页面上的监控项目 |
| `/editpage` | 编辑页面和价格识别设置 |
| `/rename` | 重命名页面 |
| `/archive` | 归档页面 |
| `/restore` | 恢复已归档的页面 |
| `/checkall` | 检查所有未暂停的页面 |
| `/detail` | 查看所选页面的状态 |
| `/prices` | 查看最新价格 |
| `/check` | 立即检查当前页面 |
| `/availability` | 可用性记录 |
| `/reminders` | 提醒 |
| `/history` | 查看近期价格变化 |
| `/interval` | 更改检查间隔 |
| `/hours` | 扫描时段 |
| `/target` | 价格提醒 |
| `/add` | 添加监控项目 |
| `/remove` | 停止监控某个项目 |
| `/url` | 更改页面网址 |
| `/pause` | 暂停检查 |
| `/resume` | 恢复检查 |
| `/cancel` | 取消输入 |
| `/help` | 查看所有命令 |

[设置 Telegram 机器人](TELEGRAM.zh.md)　·　[← PricePuffin](../../docs/languages/README.zh.md)
