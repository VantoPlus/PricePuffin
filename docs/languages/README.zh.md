![PricePuffin — Price alerts in Telegram by VantoPlus](../images/PricePuffin-cover.png)

<p align="center">
  <a href="https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip"><img src="https://img.shields.io/badge/%E4%B8%8B%E8%BD%BD%20PricePuffin%200.9.2-00796B?style=for-the-badge" alt="下载 PricePuffin 0.9.2"></a><br>
  <a href="https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip"><strong>Windows x64 · ZIP</strong></a>
</p>

<p align="center">
  <img alt="Windows x64" src="https://img.shields.io/badge/Windows-x64-102041">
  <img alt="Node.js included" src="https://img.shields.io/badge/Node.js-included-07796c">
  <img alt="9 languages" src="https://img.shields.io/badge/Languages-9-102041">
  <a href="../../LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-07796c"></a>
</p>

🌐 [English](../../README.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Русский](README.ru.md) · **简体中文** · [한국어](README.ko.md) · [日&#8288;本&#8288;語](README.ja.md)

# PricePuffin · 在 Telegram 接收价格变动提醒

**0.9.2 · 预览**　 [使用指南](../guides/GUIDE-0.9.2.zh.md)　·　[设置 Telegram 机器人](../guides/TELEGRAM.zh.md)　·　[MIT](../../LICENSE)

供应商经常更新网页或 Excel 文件中的报价单？也在关注比特币或以太币的价格吗？不想再手动核对价格变动？

提供公开链接，指定要跟踪价格的商品。PricePuffin 会先发来初始价格，之后在价格变动时通知你。公开网页也能跟踪。

### 提醒示例

> **茶叶 · 供应商报价单**  
> ▼ **$12.50 → $10.50**　(−16.00%)  
> 📈 价格历史　 · 　↗ 打开来源

购买 100 包可节省 $200。打开原始链接即可核对优惠条件。

发送 `/coincodex` 查看比特币和以太币的美元价格。保存后，系统会每五分钟检查一次。

## 从添加链接到收到首份报告

1. 在与机器人的私聊中发送 `/newpage`，输入来源名称和 HTTPS 链接，选择检查间隔和币种。
2. 最多显示 20 个候选商品。如果没有你想跟踪的商品，请手动输入名称。保存前核对价格。对于布局复杂的网页，可以指定 CSS 选择器。
3. 用 `/hours` 设置每日时段。例如在 05:00 到 21:00 每隔 30 分钟查看供应商报价，或在 17:00 到次日 02:00 跟踪夜间费率。

## 什么时候提醒你？

用 `/target` 选择商品。假设首次记录的价格是 $100。

| 设置 | 提醒条件 |
| --- | --- |
| ↕ 任何变动 | 每次涨价或降价都提醒。这是默认设置。 |
| **≤ $85** | 降到 85 或更低，即使直接降到 82 也会提醒。 |
| **≥ $120** | 涨到 120 或更高。 |
| **= $100** | 价格恰好回到 100。 |

只有价格离开目标区间后再次进入，才会重复提醒。所有检测到的变动都会保留在历史记录中。商品消失或重新出现时会另行通知。缺失的价格不会被记为零。

## 可以跟踪什么

📦 采购成本　·　🏷️ 竞品价格　·　🖥️ 主机和订阅费用　·　🛒 个人购物　·　📈 历史价格

## 检查时间与数据来源

每个来源可单独设置 5 分钟到 7 天的检查间隔，默认全天运行。结束时间不包含在检查时段内。暂停或归档来源不会删除历史记录。安装时默认建议使用 Windows 时区，可用 `/timezone` 统一修改所有来源的时区。

**HTML　·　XLS　·　XLSX　·　CSV　·　TSV　·　JSON**

有些价格要等同一网站的嵌入页面加载完成后才会显示在主页面上。现在 PricePuffin 也能识别这类价格。

网页需公开访问，无需登录或验证码。文件链接应带扩展名，且不能重定向。表格读取第一个工作表，列名可用 Name 和 Price。JSON 采用包含 name 和 price 字段的对象数组。程序不会重新计算公式。

📄 XLS / XLSX / CSV / TSV / JSON　·　≤ 5 MiB　·　≤ 20 000 行

## 管理跟踪页面

归档会停止检查并保留价格。在**查看归档**中依次选择页面和商品，即可查看初始价格和变动记录，不会重新启动监控。点击**恢复页面**才会继续监控。

即使没有正在监控的页面，也可以通过 /settings 更改语言和时区。在 /pages 中选择页面来调整其设置。点击**测试通知**（/push），退出聊天并锁屏。机器人会在 15 秒后单独发送消息。如果没有提示，请允许 Telegram 在锁屏时显示通知，并开启此聊天的通知。

升级时请保持 0.9.0 或 0.9.1 运行，将 0.9.2 解压到单独的文件夹，以管理员身份运行 Install.cmd。安装程序会备份要替换的文件、设置和历史记录，然后重新启动原来的机器人。请勿分享备份。

[**管理跟踪页面** · **永久删除** · **清空归档**](../guides/GUIDE-0.9.2.zh.md#tracking)

[如何找到 CSS 选择器](../guides/GUIDE-0.9.2.zh.md#css-help)

## 在 Windows 电脑或 VPS 上运行

请保持电脑联网并关闭睡眠模式。设置和历史记录保存在本机，命令和提醒通过 Telegram 传送。

- Windows 11 x64 / Windows Server 2022 x64
- Google Chrome / Microsoft Edge
- [设置 Telegram 机器人](../guides/TELEGRAM.zh.md)

**以管理员身份运行 `Install.cmd`。安装包已包含 Node.js 和 Python，无需另行安装这两项或 Microsoft Excel。**

[使用指南 →](../guides/GUIDE-0.9.2.zh.md)

---

[English](../../README.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Русский](README.ru.md) · **简体中文** · [한국어](README.ko.md) · [日&#8288;本&#8288;語](README.ja.md)
