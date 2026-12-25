# PricePuffin · 创建并设置 Telegram 机器人

[← PricePuffin](../../docs/languages/README.zh.md)　·　[用户指南](GUIDE-0.9.1.zh.md)

[English](TELEGRAM.md) · [Deutsch](TELEGRAM.de.md) · [Français](TELEGRAM.fr.md) · [Español](TELEGRAM.es.md) · [Português](TELEGRAM.pt.md) · [RU](TELEGRAM.ru.md) · **简体中文** · [한국어](TELEGRAM.ko.md) · [日本語](TELEGRAM.ja.md)

解压 Windows 安装包，为 PricePuffin 单独创建一个机器人。

1. 在 Telegram 中打开 [@BotFather](https://t.me/BotFather)，发送 `/newbot`。设置显示名称，例如“我的 PricePuffin”，再设置以 bot 结尾的唯一用户名。用户名长度为 5–32 个字符，只能使用拉丁字母、数字和下划线。
2. 复制令牌，仅粘贴到本机安装程序中。持有令牌的人都能控制机器人。如果泄露，请在 BotFather 中撤销令牌。
3. 向 BotFather 发送 `/setuserpic`，选择自己的机器人，再以照片形式发送下方的 PricePuffin 方形图片。圆形裁剪时请让小鸟居中。

[<img src="../images/PricePuffin.png" alt="PricePuffin" width="210">](../images/PricePuffin.png)

[打开头像 · PNG · 1254 × 1254](../images/PricePuffin.png)　·　`docs\images\PricePuffin.png`

打开 `/mybots`。用 `/setname` 修改名称，`/setabouttext` 设置简短介绍，`/setdescription` 设置聊天前的说明。可以使用下方文案。

**简短介绍** · `/setabouttext`

> 关注商品的价格提醒。

**聊天说明** · `/setdescription`

> 我会查看公开网页和价目表，在价格变动或达到目标时通知你。

## 连接到 Windows

以管理员身份运行 `Install.cmd`。按 Enter 接受 Windows 时区，或另行指定。用 `Ctrl+V` 粘贴令牌。在三分钟内打开安装程序显示的链接，在自己的机器人中点击“开始”。也可以在与机器人的私聊中发送含验证码的完整 `/start` 命令。请勿分享链接或验证码。

等待 `PASS` 和欢迎消息。PricePuffin 会自动绑定私聊并注册命令。用 `/language` 选择中文。如果验证码过期，请重新运行安装程序并使用新验证码。

**Telegram** · [@BotFather](https://t.me/BotFather)　·　[Telegram Docs](https://core.telegram.org/bots/features)

## 管理跟踪页面

归档会停止检查并保留价格。在**查看归档**中依次选择页面和商品，即可查看初始价格和变动记录，不会重新启动监控。点击**恢复页面**才会继续监控。

即使没有正在监控的页面，也可以通过 /settings 更改语言和时区。在 /pages 中选择页面来调整其设置。点击**测试通知**（/push），退出聊天并锁屏。机器人会在 15 秒后单独发送消息。如果没有提示，请允许 Telegram 在锁屏时显示通知，并开启此聊天的通知。

[**管理跟踪页面** · **永久删除** · **清空归档**](GUIDE-0.9.1.zh.md#tracking)

[如何找到 CSS 选择器](GUIDE-0.9.1.zh.md#css-help)

[用户指南](GUIDE-0.9.1.zh.md)　·　[← PricePuffin](../../docs/languages/README.zh.md)
