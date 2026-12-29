![PricePuffin — Price alerts in Telegram by VantoPlus](docs/images/PricePuffin-cover.png)

<p align="center">
  <a href="https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip"><img src="https://img.shields.io/badge/Download%20PricePuffin%200.9.2-00796B?style=for-the-badge" alt="Download PricePuffin 0.9.2"></a><br>
  <a href="https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip"><strong>Windows x64 · ZIP</strong></a>
</p>

<p align="center">
  <img alt="Windows x64" src="https://img.shields.io/badge/Windows-x64-102041">
  <img alt="Node.js included" src="https://img.shields.io/badge/Node.js-included-07796c">
  <img alt="9 languages" src="https://img.shields.io/badge/Languages-9-102041">
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-07796c"></a>
</p>

🌐 **English** · [Deutsch](docs/languages/README.de.md) · [Français](docs/languages/README.fr.md) · [Español](docs/languages/README.es.md) · [Português](docs/languages/README.pt.md) · [Русский](docs/languages/README.ru.md) · [简体中文](docs/languages/README.zh.md) · [한국어](docs/languages/README.ko.md) · [日&#8288;本&#8288;語](docs/languages/README.ja.md)

# PricePuffin · Get price changes in Telegram

**0.9.2 · Public Preview**　 [User guide](docs/guides/GUIDE-0.9.2.md)　·　[Telegram bot setup](docs/guides/TELEGRAM.md)　·　[MIT](LICENSE)

Does your supplier regularly update a price list on a web page or in an Excel file? Do you track the price of Bitcoin or Ether? Tired of checking for price changes by hand?

Give PricePuffin a public link and specify which items to track. Get the starting prices in Telegram, then receive alerts for every change or only when a price reaches your target.

### Example alert

> **Tea · Supplier price list**  
> ▼ **$12.50 → $10.50**　(−16.00%)  
> 📈 Price history　 · 　↗ Open source

At 100 packs, that drop saves $200. Open the source to confirm the offer.

Try `/coincodex` to preview Bitcoin and Ether prices in USD. Save to check every five minutes.

## From link to first report

1. Send `/newpage` in your private bot chat. Give the source a name, paste its HTTPS link and choose an interval and currency.
2. PricePuffin suggests up to 20 items. If an item is missing, type its name. Check the matches and prices before saving. For custom web layouts you can provide CSS selectors.
3. Open `/hours` to set a daily window. Check a supplier every 30 minutes from 05:00 to 21:00 or track overnight rates from 17:00 to 02:00.

## Choose what triggers an alert

Open `/target` and select an item. With a first recorded price of $100, these are your options.

| Setting | When you get an alert |
| --- | --- |
| ↕ Any change | Every increase or decrease. This is the default. |
| **≤ $85** | The price falls to 85 or below, even if it jumps straight to 82. |
| **≥ $120** | The price rises to 120 or higher. |
| **= $100** | The price returns to exactly 100. |

A target alert repeats only after the price leaves the range and comes back. History keeps every observed change. Missing items and recovery are reported separately. A missing price never becomes zero.

## What you can monitor

📦 Purchasing　·　🏷️ Competitor prices　·　🖥️ Hosting and subscriptions　·　🛒 Personal shopping　·　📈 Price history

## Schedules and sources

Each source has its own interval from 5 minutes to 7 days. Checks run around the clock by default. The end time is excluded. You can pause or archive a source without losing history. Setup suggests the Windows time zone. Change it for all sources with `/timezone`.

**HTML　·　XLS　·　XLSX　·　CSV　·　TSV　·　JSON**

PricePuffin can now detect prices that appear on the main page after an embedded page from the same site loads.

Use public pages without login or CAPTCHA. Direct file links must end in a supported extension and return the file without redirects. Use the first worksheet with Name and Price columns. JSON accepts an array of objects with name and price. Formulas are not recalculated.

📄 XLS / XLSX / CSV / TSV / JSON　·　≤ 5 MiB　·　≤ 20 000 rows

## Managing tracked pages

Archiving stops checks and keeps prices. In **View Archive**, tap a page and then an item to see the initial price and changes without resuming checks. Only **Restore page** restarts monitoring.

Open **Settings** (/settings) even with no active pages to change the language or time zone. For a specific page, select it under /pages. Tap **Test notification** (/push), leave the chat and lock the phone. After 15 seconds the bot sends a separate message. If no banner appears, allow Telegram notifications on the lock screen and unmute this chat.

To upgrade a running 0.9.0 or 0.9.1 installation, extract 0.9.2 into a separate folder and run Install.cmd as administrator. Setup backs up the application files it replaces, settings and history, then restarts the same bot. Keep the backup private.

[**Managing tracked pages** · **Delete Forever** · **Empty Archive**](docs/guides/GUIDE-0.9.2.md#tracking)

[How to find CSS selectors](docs/guides/GUIDE-0.9.2.md#css-help)

## Run it on your Windows PC or VPS

Keep your computer online and awake. Settings and history stay on it. Commands and alerts travel through Telegram.

- Windows 11 x64 / Windows Server 2022 x64
- Google Chrome / Microsoft Edge
- [Telegram bot setup](docs/guides/TELEGRAM.md)

**Run `Install.cmd` as administrator. The kit includes Node.js and Python. You don’t need to install either one or Microsoft Excel.**

[User guide →](docs/guides/GUIDE-0.9.2.md)

---

**English** · [Deutsch](docs/languages/README.de.md) · [Français](docs/languages/README.fr.md) · [Español](docs/languages/README.es.md) · [Português](docs/languages/README.pt.md) · [Русский](docs/languages/README.ru.md) · [简体中文](docs/languages/README.zh.md) · [한국어](docs/languages/README.ko.md) · [日&#8288;本&#8288;語](docs/languages/README.ja.md)
