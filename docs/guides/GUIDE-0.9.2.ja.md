# PricePuffin 0.9.2 · 利用ガイド

[← PricePuffin](../../docs/languages/README.ja.md)　·　[Telegram ボットの設定方法](TELEGRAM.ja.md)

[English](GUIDE-0.9.2.md) · [Deutsch](GUIDE-0.9.2.de.md) · [Français](GUIDE-0.9.2.fr.md) · [Español](GUIDE-0.9.2.es.md) · [Português](GUIDE-0.9.2.pt.md) · [RU](GUIDE-0.9.2.ru.md) · [简体中文](GUIDE-0.9.2.zh.md) · [한국어](GUIDE-0.9.2.ko.md) · **日本語**

## 仕組み

ボットとの個別チャットでリンクを追加し、商品を選びます。情報源ごとに通貨、確認間隔、確認する時間帯を設定できます。

<picture>
  <source media="(max-width: 720px)" srcset="../images/guide/cycle-mobile.ja.svg">
  <img src="../images/guide/cycle.ja.svg" width="100%" alt="設定 → 価格の確認 → 通知 · 指定した間隔で実行">
</picture>

初期設定では価格が変わるたびにボットから通知が届きます。目標価格を設定すると、条件を満たしたときだけ通知が届きます。すべての価格変動は履歴に残ります。

<p align="center">
  <img src="../images/PricePuffin.ja.gif" width="600" alt="Telegram の通知例 · SSD, BTC, ETH">
</p>

## 初めて使う方へ

価格を確認する PC または VPS に [Windows 版 PricePuffin](https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip) をダウンロードします。電源とインターネット接続を維持し、スリープを無効にしてください。ボットの操作はスマートフォンからもできます。

<picture>
  <source media="(max-width: 720px)" srcset="../images/guide/start-mobile.ja.svg">
  <img src="../images/guide/start.ja.svg" width="100%" alt="PC または VPS — 価格の確認と履歴の保存 · Telegram — 外出先からスマホで操作">
</picture>

トークンはインストーラーにだけ貼り付けてください。Windows の再起動時に PricePuffin が自動で起動します。ボットに `/language` を送ると日本語を選べます。

## インストール

Windows 11 x64 · Windows Server 2022 x64 · Chrome / Edge

Chrome または Edge をすべてのユーザー向けにインストールします。パソコンをオンラインに保ち、スリープを無効にします。Node.js、Playwright Core、Python は同梱され、個別の導入や Excel は不要です。PATH は変わりません。上の案内に従ってボットを設定します。初期状態では登録先はなく、表示言語は英語です。

**[Telegram ボットの設定方法](TELEGRAM.ja.md)**

## 最初の確認

`/coincodex` を送り、ビットコインとイーサの米ドル価格を確認します。保存すると5分ごとに確認し、キャンセルすると登録せずに終了します。価格は確認時に取得します。

`/newpage` で名前、公開 HTTPS リンク、5～10080 分の間隔、通貨を指定します。まず自動検出を試します。候補は最大20件です。ほかの名前や一意に特定できる文字列を1行に1件ずつ入力します。複数のメッセージに分けられます。照合結果を確認して保存します。戻るボタンで前の手順に戻り、`/cancel` で入力を破棄します。

## 価格の検出

同じサイトの埋め込みページが読み込まれた後にメインページに表示される価格も、PricePuffin で検出できるようになりました。

記号がない価格には指定通貨を使用し、通貨が異なる価格は除外します。小数点以下は0～8桁で、文字列末尾のゼロを保持します。これを超える値は除外します。書式だけの変更では通知しません。金額が複数ある場合や数量との区別が難しい場合は、商品枠、名前、価格の CSS セレクターを3行に分けて入力します。自動検出では取り消し線のある価格と曖昧な結果を除外します。ログインや CAPTCHA が必要なページは対象外です。HTTP 403 の場合は別のリンクを試してください。

## スケジュール

`/pages` で対象を選び、`/interval 15` で15分間隔にします。初期値は終日です。`/hours 05:00-21:00` は開始を含み、終了を含みません。17:00-02:00 は日付をまたぎます。開始と終了は別の時刻にします。24/7 で制限を解除します。`/timezone` は全対象に共通です。システム設定のコピー、UTC 時差、夏時間に対応する IANA 名を選べます。検出できない場合は UTC です。時間帯を変えても間隔と一時停止は維持されます。見送った確認は再実行しません。実行中の処理は終了時刻を過ぎても完了できます。

確認は順番に行います。`/check` や `/checkall` でも同じ URL へのアクセスは5分に1回までです。その間は元の時刻付きの保存データを使うことがあります。時間外の手動確認も可能です。`/test2` は毎回結果を通知し、前回の終了から2分後に再確認します。全件取得、30分経過、または `/normal` でテストを終えます。

## 通知と履歴

初回の記録後に `/target` を開き、小数点以下8桁までの正の目標価格を入力します。初値が100なら目標90は90以下、110は110以上、100は完全一致で通知します。再通知には一度範囲を外れてから戻る必要があります。すべての変更を選ぶと目標を解除できます。商品ごとに通知し、アーカイブ後も履歴と元ページを開けます。配信確認が失われると通知が重複する場合があります。

> **PricePuffin** · Tea　▼ $12.50 → $10.50 (−16.00%)

## 取得状況

`/availability` は6件ずつ表示します。不明な価格をゼロとして記録せず、ほかの商品は確認を続けます。復旧時は最後の有効な価格と比較します。`/reminders 12` は12時間後に問題が続いていると確認した時点で通知します。1～168時間、初期値24、0で繰り返しを停止します。7日間見つからない場合、確認付きの `/remove` または最後の商品なら `/pause` を一度提案します。自動削除はしません。

ページ全体の障害時は個別の判定を中断します。10分間隔なら再試行までの時間は10、10、20、40、80、160、320分、その後は360分です。未取得の価格が残っていてもページの復旧を通知します。

## 価格表ファイル

`/newpage` に転送のない HTTPS 直リンクを入力します。クエリは使用可能です。形式と上限は下記のとおりです。暗号化されていないブックの最初のシートを読み、数式は再計算しません。先頭2列に商品と価格を置くか、Name と Price の見出しを使います。Currency は任意です。Excel は A～Z 列を使用し、末尾のゼロを保つには文字列にします。CSV はコンマかセミコロン、TSV はタブ区切りです。UTF-8 と Windows-1251 に対応します。

XLS · XLSX · CSV · TSV · JSON　≤ 5 MiB · ≤ 20 000　·　XLSX (ZIP → ≤ 24 MiB)

~~~json
[{"name":"Tea","price":12.50,"currency":"USD"}]
~~~

## 運用と安全対策

起動時に LOCAL SERVICE でタスクを実行します。ログインは不要で、終了時は毎分再起動を試みます。管理者として `Install.cmd` を再実行すると状態が分かります。Windows DPAPI がこのコンピューター専用に `config.json` のトークンを暗号化します。管理者、SYSTEM、LOCAL SERVICE が読めます。設定、バックアップ、data を非公開にしてください。`data/prices.json` は履歴、設定、送信待ち通知を保持します。`languages.gz` には翻訳と検出規則が入っています。

公開リンクのみを使用してください。返信ではクエリとフラグメントが省略されます。ページを削除しても送信済みの Telegram メッセージや外部バックアップは残ります。

Windows · `C:\Program Files\PricePuffin`　·　`PricePuffin`　·　LOCAL SERVICE

## ソースからのビルド

ソースに Windows ランタイムは含まれません。Linux で以下のコマンドを使い、`PRICE_TEST_CHROMIUM` に Chromium のパスを設定します。手動の GitHub ワークフローは公開せず ZIP を作ります。秘密情報は Git に入れません。インストール時に Python アーカイブの SHA-256 と XLS・XLSX の読み込みを確認します。`tables.pyz` を ZIP として開くとソースと xlrd ライセンスを読めます。各部品のライセンスは維持されます。

Linux · Node.js ≥ 22 · Python ≥ 3.10 · [GitHub Actions](../../.github/workflows/verify.yml)

~~~sh
npm ci --prefix src --ignore-scripts
npm --prefix src test
python3 src/package_windows.py
~~~

Windows x64 · Node.js 24.24.0 · NODE-LICENSE.txt · [CPython 3.14.11](https://www.python.org/ftp/python/3.14.11/python-3.14.11-embed-amd64.zip) · runtime314/LICENSE.txt · xlrd 2.0.1

[MIT](../../LICENSE) · © 2026 VantoPlus

## 画像

[画像を開く](../images/PricePuffin.png)　·　[PricePuffin-mark.png](../images/PricePuffin-mark.png)　·　[PricePuffin-cover.png](../images/PricePuffin-cover.png)

## ページの通貨

ページごとに通貨を選びます。$、¥、₩ は選んだ通貨として扱います。保存前にコードを確認してください。通貨の換算は行いません。

**おすすめの通貨** · JP→JPY · BR→BRL · US→USD · CA→CAD · AU→AUD · NZ→NZD · PE→PEN · SG→SGD · TH→THB · TW→TWD

**すべての通貨** · AMD, AOA, ARS, AUD, BRL, BYN, CAD, CHF, CLP, CNY, COP, CRC, CVE, DOP, EUR, GBP, GEL, HKD, INR, JPY, KGS, KPW, KRW, KZT, MAD, MDL, MOP, MXN, MYR, MZN, NZD, PEN, PHP, PLN, RUB, SGD, STN, THB, TJS, TWD, UAH, USD, UYU, UZS, XAF, XOF, ZAR

<a id="css-help"></a>

## CSSセレクターの探し方

セレクターは情報の場所をボットに伝える目印です。まず自動検出を試し、商品が見つからない場合は「価格の検出設定」→「CSSを指定」を選びます。

1. パソコンの Chrome または Edge で同じ公開ページを開きます。商品名を右クリックして「検証」を選びます。Ctrl+Shift+C を押して商品名をクリックしても構いません。「要素」パネルで該当する行が強調されます。

2. 商品カードを探します。上に向かって字下げの浅い行にマウスを合わせ、商品ひとつの名前と価格だけが一緒に強調される行を見つけます。class="product featured" なら、ドットとクラス名ひとつを組み合わせた .product を試します。

3. カード内の商品名と現在価格も同様に調べます。class="title" なら .title、class="price" なら .price を使います。取り消し線付きの旧価格、分割払いの金額、送料は避けてください。販売対象がひとつだけのページでは main も試せます。

```html
<article class="product featured">
  <h2 class="title">Tea</h2>
  <del>15.00 USD</del>
  <span class="price">12.50 USD</span>
</article>
```

4. 「要素」パネルで Ctrl+F を押し、.product、.product .title、.product .price を個別に検索します。一致した箇所を順に確認し、カードごとに表示中の商品名と現在価格がひとつずつあることを確かめます。コピーした長いセレクターは最初のカードにしか一致しない場合があります。

5. Telegram で「CSSを指定」を選び、カード、商品名、価格の順に3行をひとつのメッセージで送ります。2行目と3行目にはカードの指定を繰り返しません。例のクラス名は実際のサイトに合わせて置き換えてください。

```text
.product
.title
.price
```

6. 商品を選び「確認する」を押します。名前、金額、通貨をサイトと照合してから「保存」を押します。違う場合は「価格の検出設定」に戻ります。一覧が空なら別のクラスや狭い範囲を試します。HTTP 403 やログインが必要な場合は CSS では解決できません。

**セレクターだけを送ってください。ページのソース、Cookie、パスワード、トークンは送らないでください。**

<a id="tracking"></a>

## 追跡ページの管理

**ページ一覧**でページを選びます。**項目を削除**で個別の追跡を停止し、履歴を残せます。最後の項目の場合は確認を一時停止するか、ページをアーカイブしてください。

アーカイブすると確認が停止し、価格は保存されます。**アーカイブを表示**でページと商品を順に選ぶと、監視を再開せずに初回価格と変動履歴を確認できます。再開するには**ページを復元**を押します。

監視中のページがなくても /settings で言語とタイムゾーンを変更できます。個別の設定は /pages でページを選択します。**テスト通知**（/push）を押し、チャットを閉じて端末をロックします。15 秒後にメッセージが届きます。表示されない場合は Telegram のロック画面通知とこのチャットの通知を有効にしてください。

0.9.0 または 0.9.1 を起動したまま、別のフォルダーに 0.9.2 を展開し、管理者として Install.cmd を実行します。置き換えるファイル、設定、履歴をバックアップしてから同じボットを再起動します。バックアップは共有しないでください。

**アーカイブを表示**で対象ページの横にある**完全に削除**を押して確定します。他の画面も含めてアーカイブ内の全ページを削除するには、**アーカイブを空にする** → **すべて完全に削除**を選びます。

ページ名または総数を確認し、3分以内に確定するか**キャンセル**を押します。選択したページと価格履歴はボットから完全に削除されます。追跡中のページには影響しません。

## コマンド一覧

| Telegram | 機能 |
|---|---|
| `/menu` | メインメニュー |
| `/language` | 言語を選択 |
| `/timezone` | タイムゾーン |
| `/test2` | 2分ごとにテスト |
| `/normal` | 通常の間隔に戻す |
| `/status` | 全ページの状況を確認 |
| `/pages` | ページを選択してください |
| `/newpage` | ページを追加 |
| `/coincodex` | CoinCodex · BTC + ETH · 5 min |
| `/settings` | アプリ設定 |
| `/push` | テスト通知 |
| `/items` | ページ内の監視項目を選択 |
| `/editpage` | ページと価格の検出方法を編集 |
| `/rename` | ページ名を変更 |
| `/archive` | ページをアーカイブ |
| `/restore` | アーカイブしたページを復元 |
| `/checkall` | 監視中の全ページを確認 |
| `/detail` | 選択中のページの状況を表示 |
| `/prices` | 最新の価格を表示 |
| `/check` | このページを今すぐ確認 |
| `/availability` | 稼働履歴 |
| `/reminders` | リマインダー |
| `/history` | 最近の価格変動を表示 |
| `/interval` | 確認間隔を変更 |
| `/hours` | スキャン時間帯 |
| `/target` | 価格通知 |
| `/add` | 監視項目を追加 |
| `/remove` | 項目の監視を終了 |
| `/url` | ページのURLを変更 |
| `/pause` | 確認を一時停止 |
| `/resume` | 確認を再開 |
| `/cancel` | 入力をキャンセル |
| `/help` | すべてのコマンドを表示 |

[Telegram ボットの設定方法](TELEGRAM.ja.md)　·　[← PricePuffin](../../docs/languages/README.ja.md)
