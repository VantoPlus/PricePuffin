# PricePuffin · Create and customize your Telegram bot

[← PricePuffin](../../README.md)　·　[User guide](GUIDE-0.9.1.md)

**English** · [Deutsch](TELEGRAM.de.md) · [Français](TELEGRAM.fr.md) · [Español](TELEGRAM.es.md) · [Português](TELEGRAM.pt.md) · [RU](TELEGRAM.ru.md) · [简体中文](TELEGRAM.zh.md) · [한국어](TELEGRAM.ko.md) · [日本語](TELEGRAM.ja.md)

Use a separate bot for PricePuffin. Unzip the Windows package before you start.

1. Open [@BotFather](https://t.me/BotFather) in Telegram and send `/newbot`. Choose a display name, such as My PricePuffin, and a unique username ending in bot. Use 5–32 Latin letters, digits or underscores. If the username is taken, try another.
2. Copy the token. Paste it only into the local installer. Anyone with the token can control your bot. If exposed, revoke it in BotFather.
3. Send `/setuserpic` to BotFather, select your bot and send the square PricePuffin image below as a photo. Keep the puffin centered in the round crop.

[<img src="../images/PricePuffin.png" alt="PricePuffin" width="210">](../images/PricePuffin.png)

[Open the avatar · PNG · 1254 × 1254](../images/PricePuffin.png)　·　`docs\images\PricePuffin.png`

Open `/mybots` to edit the profile. Use `/setname` for the display name, `/setabouttext` for the short bio and `/setdescription` for the introductory message. You can use the examples below.

**Short bio** · `/setabouttext`

> Price alerts for the items I track.

**Introduction** · `/setdescription`

> I monitor public pages and price lists. I send alerts when prices change or reach your target.

## Connect the bot to Windows

Run `Install.cmd` as administrator. Accept the Windows time zone with Enter or specify another one. Paste the token with `Ctrl+V`. Within three minutes, open the link shown by the installer and press Start in your own bot. Alternatively, send the complete `/start` command with its code in that private chat. Keep the link and code private.

Wait for `PASS` and a greeting. PricePuffin links your private chat and registers its commands automatically. Switch languages with `/language`. If the code expires, rerun setup and use the new code.

**Telegram** · [@BotFather](https://t.me/BotFather)　·　[Telegram Docs](https://core.telegram.org/bots/features)

## Managing tracked pages

Archiving stops checks and keeps prices. In **View Archive**, tap a page and then an item to see the initial price and changes without resuming checks. Only **Restore page** restarts monitoring.

Open **Settings** (/settings) even with no active pages to change the language or time zone. For a specific page, select it under /pages. Tap **Test notification** (/push), leave the chat and lock the phone. After 15 seconds the bot sends a separate message. If no banner appears, allow Telegram notifications on the lock screen and unmute this chat.

[**Managing tracked pages** · **Delete Forever** · **Empty Archive**](GUIDE-0.9.1.md#tracking)

[How to find CSS selectors](GUIDE-0.9.1.md#css-help)

[User guide](GUIDE-0.9.1.md)　·　[← PricePuffin](../../README.md)
