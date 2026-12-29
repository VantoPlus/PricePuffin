# PricePuffin 0.9.2 · Installation and Telegram commands

[← PricePuffin](../../README.md)　·　[Telegram bot setup](TELEGRAM.md)

**English** · [Deutsch](GUIDE-0.9.2.de.md) · [Français](GUIDE-0.9.2.fr.md) · [Español](GUIDE-0.9.2.es.md) · [Português](GUIDE-0.9.2.pt.md) · [RU](GUIDE-0.9.2.ru.md) · [简体中文](GUIDE-0.9.2.zh.md) · [한국어](GUIDE-0.9.2.ko.md) · [日本語](GUIDE-0.9.2.ja.md)

## Example alert

> 📄 Hosting plans  
> **PricePuffin · Price change**  
> example.com · monthly billing  
> ▼ Standard VPS **$25.00 → $20.00** (−20.00%)  
> 2026-12-20 14:30:00 UTC  
>
> **Price history**　 · 　**Open page**

The history button stays linked to this specific item, even after you switch pages or archive the listing. The other button takes you directly to the monitored page. This example uses illustrative prices.

## How it works

<picture>
  <source media="(max-width: 720px)" srcset="../images/guide/cycle-mobile.en.svg">
  <img src="../images/guide/cycle.en.svg" width="100%" alt="Set up → Price checks → Alerts · On a schedule">
</picture>

Each source has its own interval, currency and item list. Setup starts with no sources.

By default, each price change triggers an alert. With a target price, the bot alerts you only when the target condition is met. History records every change.

<p align="center">
  <img src="../images/PricePuffin.gif" width="600" alt="Telegram alerts · SSD, BTC, ETH">
</p>

## Getting started

Download [PricePuffin for Windows](https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip) on the PC or VPS that will check prices. Keep it online and awake. You can manage the bot from your phone.

<picture>
  <source media="(max-width: 720px)" srcset="../images/guide/start-mobile.en.svg">
  <img src="../images/guide/start.en.svg" width="100%" alt="PC or VPS — Checks prices and saves history · Telegram — Manage checks on the go">
</picture>

Paste the token only into the installer. PricePuffin starts automatically when Windows restarts. Send `/language` to your bot to change languages.

## Price detection

PricePuffin can now detect prices that appear on the main page after an embedded page from the same site loads.

Choose the currency for each source. A price without a currency symbol uses this setting. A conflicting explicit currency is rejected. For unmarked values, use CSS to select just the price cell if auto-detection cannot distinguish it from quantities. PricePuffin preserves zero to eight decimal places, including trailing zeros in text. Extra digits are rejected. A formatting change alone does not trigger an alert. Spreadsheet numbers may omit display-only zeros. Use text cells to preserve them.

Auto-detect infers CSS selectors on single-product pages for each scan. It skips struck-through prices and rejects competing amounts. HTTP 403 stops the setup wizard before parsing and offers a different URL. No browser cookies are imported.


## Install on Windows

[Telegram bot setup](TELEGRAM.md)

A fresh installation uses `C:\Program Files\PricePuffin` and the scheduled task `PricePuffin`.

1. Use Windows 11 x64 or Windows Server 2022 x64 with Chrome or Edge installed for all users. Keep the computer online and awake. Setup includes Node.js 24.24.0 for Windows x64, Playwright Core and Python. It does not change PATH or install a system runtime. The scheduled task uses the private node.exe inside the installation folder. See NODE-LICENSE.txt for bundled Node.js notices.
2. Use `/newbot` in Telegram's @BotFather to create a dedicated bot. Keep the token private. To set the avatar, use `/setuserpic`, choose the bot and upload [PricePuffin.png](../images/PricePuffin.png) as a photo.
3. Extract the entire archive. Right-click `Install.cmd` and choose **Run as administrator**. Use **Paste** or Ctrl+V in the token window. The token is masked, so keep the screen private.
4. Within three minutes, open the displayed link and tap **Start**. Alternatively, send the exact `/start` command with its code to the bot privately. Setup detects your chat ID.
5. Wait for **PASS** and the welcome message. Use /newpage to add your first source.

## Manage pages in Telegram

For a live example, tap **CoinCodex · BTC + ETH · 5 min** or send /coincodex. PricePuffin reads the public table, shows the current USD prices for Bitcoin and Ethereum and waits for confirmation. Tap Save to start checks every five minutes. Cancel leaves the source unsaved. These are periodic observations, not streaming quotes.

Use `/language` to choose English, Russian, German, Spanish, French, Portuguese, Chinese, Japanese or Korean. New installations default to English. Upgrades keep the saved language.

- Use /timezone to choose the system time zone, a UTC offset or an IANA name.
- Use `/test2` for the selected page to see each result, including repeated failures. The next check and the test end time are displayed separately. The two-minute interval starts when the previous check finishes. The normal schedule returns after a complete reading, after 30 minutes or when you send `/normal`.
- Use `/newpage` to enter a name, public HTTPS URL, interval and currency. Try automatic price detection first. For custom layouts, enter CSS selectors for the product container, name and price on separate lines.
- Select from the first 20 suggestions. Add other names or unique fragments manually, one per line across as many messages as needed. Tap **Check**, review every match and tap **Save**.
- Use `/pages` to select a page, `/items` to change its list and `/interval 15` to check every 15 minutes. Valid intervals range from 5 to 10080 minutes.
- Use `/prices` to read saved prices, `/check` to request a check of the selected page and `/checkall` to check every active page.
- Use `/status` for an overview, `/detail` for the selected page, `/pause` and `/resume` for its schedule, and `/help` for all commands.

Each price change gets a separate alert. **Price history** shows that item's starting price and subsequent changes in the selected time zone. **Open page** opens the URL recorded with the alert.

## Availability

Select a page with `/pages`, then open **Settings**.

- `/availability` opens the separate availability log. It shows six events at a time in your selected time zone.
- `/reminders` shows this page’s reminder interval and shortcuts. Use `/reminders 12` for 12 hours, choose 1–168 hours or use `/reminders 0` to disable recurring reminders. The default is 24 hours. A reminder is sent at the first check that confirms the problem after the interval.
- If a product disappears or its price becomes unreadable, other products keep their normal schedule. Each recovery includes the current price. Changes are compared with the last successful reading.
- After seven days without a match, a one-time suggestion offers removal through `/remove` with confirmation, or `/pause` for the last item. This suggestion is independent of recurring reminders. Nothing is removed automatically.
- A failed page check, including a page-wide extraction failure, suspends item decisions until the page can be read again. With a ten-minute schedule, successive retries wait 10, 10, 20, 40, 80, 160, 320 and then 360 minutes. Page recovery is reported even when individual prices are still missing.

## Timing and limitations

PricePuffin runs one browser check at a time. Busy schedules can delay checks. Outside test mode, each normalized URL permits one live visit every five minutes, including manual checks and retries. During this window, PricePuffin can reuse a local snapshot from `data` offline. Results retain the original visit time.

Pages requiring login or CAPTCHA are unsupported. Confirm that each visible item has one unambiguous price in the selected currency. A missing price is never recorded as zero. Telegram delivery retries can produce duplicates if a confirmation is lost.

## Operations and support

The scheduled task runs as LOCAL SERVICE at startup without an RDP session. A one-minute trigger restarts it if it exits. Rerun `Install.cmd` as administrator to view status.

Windows DPAPI encrypts the token in `config.json` for this computer. Administrators, SYSTEM and LOCAL SERVICE can read it. Keep configuration, backups and snapshots private. The compressed file `languages.gz` contains translations and price recognition patterns.

Use public links only. The bot omits query strings and fragments from replies. Deleting a page cannot erase messages already sent to Telegram or external backups.

Keep data/prices.json private. It stores history, settings and queued alerts.

## Source and license

For a ready-to-run installation, use the Windows package. The source checkout does not contain the Windows runtimes. For development, install Node.js 22+ and Python 3.10+ on Linux, run `npm --prefix src install --ignore-scripts` and then `npm --prefix src test`. Set `PRICE_TEST_CHROMIUM` to the Chromium executable for browser tests. Run `python3 src/package_windows.py` to assemble the kit locally. The [manual workflow](../../.github/workflows/verify.yml) checks the sources and assembles a package without publishing a release. Keep live settings and credentials outside Git.

The original source is available under the [MIT license](../../LICENSE). Copyright © 2026 VantoPlus. Playwright Core retains its own license and notices in the installation kit.

## Brand assets

| Telegram avatar | Transparent mark | Repository cover |
|:---:|:---:|:---:|
| <img src="../images/PricePuffin.png" width="100" alt="PricePuffin avatar"> | <img src="../images/PricePuffin-mark.png" width="100" alt="Puffin mark"> | <img src="../images/PricePuffin-cover.png" width="200" alt="Social preview"> |
| [Square PNG](../images/PricePuffin.png) | [Transparent PNG](../images/PricePuffin-mark.png) | [Wide PNG](../images/PricePuffin-cover.png) |

Use `/menu` to open the main menu. Back returns to the parent screen or previous setup step. Cancel discards unfinished setup.

## Time zone and scan hours in 0.9.2

On first setup press Enter to accept the detected Windows zone, or enter an IANA name or UTC offset. Detection falls back to UTC. Updates keep the saved chat zone. In Telegram, /timezone → Use system time zone copies the current host zone. Named zones follow seasonal time changes.

Each monitored page starts with 24/7 checks. Choose Scan hours in page settings. Tap a preset or send HH:MM-HH:MM in 24-hour time. For pages you can also send /hours 05:00-21:00. The first minute is included and the end is excluded. 17:00-02:00 continues after midnight. Equal endpoints are invalid. Choose 24/7 to clear the restriction.

Hours use the chat zone. A change of zone applies to all schedules. Changing hours keeps the interval and pause state. Overdue automatic checks wait for the next opening without replaying missed visits. Manual checks and setup previews remain available subject to the existing rate limits. A scan already in progress can finish after closing.

## Direct price files

Use /newpage with a public HTTPS link whose path ends in .xls, .xlsx, .csv, .tsv or .json. Query parameters are allowed. Use a direct response without redirects. Maximum file size is 5 MiB, with up to 20,000 rows. For XLSX the total unpacked size must be at most 24 MiB. The first worksheet is used. Do not rely on formulas being recalculated. Use saved values. Encrypted workbooks are unsupported.

Use the first two columns for item and price, or a header with Name and Price. An optional Currency column can carry a three-letter code. For Excel, keep these fields within A–Z. The currency selected in Telegram applies to bare numbers. CSV uses commas or semicolons. TSV uses tabs. Text files can be UTF-8 or Windows-1251. JSON example: [{"name":"Tea","price":12.50,"currency":"USD"}].

Windows x64 setup includes the official embedded CPython 3.14.11 runtime in python-runtime.zip. Setup verifies the SHA-256 digest, extracts the runtime inside the application folder and tests XLS and XLSX before switching versions. No Python installation, PATH changes, Excel, pip or extra download is required. The license is included in the runtime folder as LICENSE.txt. Source: https://www.python.org/ftp/python/3.14.11/python-3.14.11-embed-amd64.zip

The ZIP application tables.pyz includes the Python source and xlrd 2.0.1 with its license. Extract it as a ZIP to inspect the source.


## Per-item alerts

Open Settings → Price alerts or /target after the first recorded price. Choose an item. Enter a positive target with up to eight decimal places, or select Any price change to restore the default. A target above the first recorded price triggers at or above it, a lower target triggers at or below it, and an equal target triggers on an exact match. If already reached, the settings confirmation says so. A new alert requires leaving the range and entering it again. History keeps every detected change. Availability messages, manual reports and test summaries remain separate.

## Page currency

Choose one currency per page. Shared symbols such as $, ¥ and ₩ use that choice. Check the code before saving. Prices are not converted.

**Suggested currencies** · US→USD · GB→GBP · CA→CAD · AU→AUD · NZ→NZD · IE→EUR · IN→INR · SG→SGD · ZA→ZAR · PH→PHP

**All currencies** · AMD, AOA, ARS, AUD, BRL, BYN, CAD, CHF, CLP, CNY, COP, CRC, CVE, DOP, EUR, GBP, GEL, HKD, INR, JPY, KGS, KPW, KRW, KZT, MAD, MDL, MOP, MXN, MYR, MZN, NZD, PEN, PHP, PLN, RUB, SGD, STN, THB, TJS, TWD, UAH, USD, UYU, UZS, XAF, XOF, ZAR

<a id="css-help"></a>

## How to find CSS selectors

A selector tells the bot where to look. Try automatic detection first. If it misses a product, choose Price detection → Use CSS.

1. Open the same public page in Chrome or Edge on a computer. Right-click the product name and choose Inspect. Or press Ctrl+Shift+C and click the name. In Elements, the matching line is highlighted.

2. Find the card. Move up through the less indented lines and hover over each one. Stop when exactly one product, including its name and price, lights up. For class="product featured", try .product. Use the dot and just one class.

3. Find the name and current price inside that card the same way. For class="title" use .title. For class="price" use .price. Avoid crossed-out prices, instalments and shipping. On a single product page, try main if it contains only one offer.

```html
<article class="product featured">
  <h2 class="title">Tea</h2>
  <del>15.00 USD</del>
  <span class="price">12.50 USD</span>
</article>
```

4. In Elements, press Ctrl+F and test .product, then .product .title and .product .price. Step through the matches. Each card should contain one visible name and one current price. Avoid long paths from Copy selector that point only to the first card.

5. In Telegram choose Use CSS. Send your three selectors together, one per line, in card, name, price order. Do not repeat the card on lines 2 and 3. Replace this example with the classes from your site.

```text
.product
.title
.price
```

6. Select an item, tap Check and compare the name, amount and currency with the site before Save. If they differ, return to Price detection. For no results, try a narrower card or another class. CSS cannot fix HTTP 403 or a login requirement.

**Send only selectors. Do not send page source, cookies, passwords or tokens.**

<a id="tracking"></a>

## Managing tracked pages

Under **Pages**, select a page. **Remove Item** stops tracking one item and keeps its history. For the last item, pause or archive the page.

Archiving stops checks and keeps prices. In **View Archive**, tap a page and then an item to see the initial price and changes without resuming checks. Only **Restore page** restarts monitoring.

Open **Settings** (/settings) even with no active pages to change the language or time zone. For a specific page, select it under /pages. Tap **Test notification** (/push), leave the chat and lock the phone. After 15 seconds the bot sends a separate message. If no banner appears, allow Telegram notifications on the lock screen and unmute this chat.

To upgrade a running 0.9.0 or 0.9.1 installation, extract 0.9.2 into a separate folder and run Install.cmd as administrator. Setup backs up the application files it replaces, settings and history, then restarts the same bot. Keep the backup private.

In **View Archive**, choose **Delete Forever** next to a page, then confirm. To delete every archived page, including those on other screens, choose **Empty Archive** → **Delete All Forever**.

Check the page name or total count. You have 3 minutes to confirm or choose **Cancel**. Deletion permanently removes the selected pages and their price history from the bot. Active pages are unaffected.

## Command reference

| Telegram | Action |
|---|---|
| `/menu` | Main menu |
| `/language` | Choose a language |
| `/timezone` | Time zone |
| `/test2` | Test every 2 minutes |
| `/normal` | Restore normal schedule |
| `/status` | Show the status of all pages |
| `/pages` | Select a page |
| `/newpage` | Add a page |
| `/coincodex` | CoinCodex · BTC + ETH · 5 min |
| `/settings` | App settings |
| `/push` | Test notification |
| `/items` | Choose items on the page |
| `/editpage` | Edit the page and price detection settings |
| `/rename` | Rename a page |
| `/archive` | Archive a page |
| `/restore` | Restore an archived page |
| `/checkall` | Check all active pages |
| `/detail` | Show the selected page’s status |
| `/prices` | Show the latest prices |
| `/check` | Check this page now |
| `/availability` | Availability log |
| `/reminders` | Reminders |
| `/history` | Show recent price changes |
| `/interval` | Change the check interval |
| `/hours` | Scan hours |
| `/target` | Price alerts |
| `/add` | Add an item |
| `/remove` | Stop tracking an item |
| `/url` | Change the page URL |
| `/pause` | Pause checks |
| `/resume` | Resume checks |
| `/cancel` | Cancel input |
| `/help` | Show all commands |

[Telegram bot setup](TELEGRAM.md)　·　[← PricePuffin](../../README.md)
