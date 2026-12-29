![PricePuffin — Price alerts in Telegram by VantoPlus](../images/PricePuffin-cover.png)

<p align="center">
  <a href="https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip"><img src="https://img.shields.io/badge/PricePuffin%200.9.2%20%E3%83%80%E3%82%A6%E3%83%B3%E3%83%AD%E3%83%BC%E3%83%89-00796B?style=for-the-badge" alt="PricePuffin 0.9.2 ダウンロード"></a><br>
  <a href="https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip"><strong>Windows x64 · ZIP</strong></a>
</p>

<p align="center">
  <img alt="Windows x64" src="https://img.shields.io/badge/Windows-x64-102041">
  <img alt="Node.js included" src="https://img.shields.io/badge/Node.js-included-07796c">
  <img alt="9 languages" src="https://img.shields.io/badge/Languages-9-102041">
  <a href="../../LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-07796c"></a>
</p>

🌐 [English](../../README.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [简体中文](README.zh.md) · [한국어](README.ko.md) · **日&#8288;本&#8288;語**

# PricePuffin · 価格の変化を Telegram でお知らせ

**0.9.2 · プレビュー**　 [使い方](../guides/GUIDE-0.9.2.ja.md)　·　[Telegram ボットの設定方法](../guides/TELEGRAM.ja.md)　·　[MIT](../../LICENSE)

仕入れ先がウェブページや Excel ファイルで価格表を更新していませんか？ビットコインやイーサの価格を追っていますか？価格の変化を毎回手作業で確認するのは大変です。

公開リンクを登録し、価格を追跡する商品を指定すると、PricePuffin が最初の価格を送り、その後の変化をお知らせします。公開ウェブページにも対応しています。

### 通知の例

> **お茶 · 仕入れ先の価格表**  
> ▼ **$12.50 → $10.50**　(−16.00%)  
> 📈 価格履歴　 · 　↗ 元のページを開く

100 袋の購入で $200 の節約になります。取引条件は元のページでご確認ください。

`/coincodex` でビットコインとイーサの米ドル建て価格を確認できます。保存すると5分ごとにチェックします。

## リンクの登録から最初のレポートまで

1. ボットとの個別チャットで `/newpage` を送ります。名前と HTTPS リンクを入力し、確認間隔と通貨を選びます。
2. 候補は最大20件です。探している商品がなければ、商品名を直接入力してください。保存前に価格を確認してください。複雑なウェブページでは CSS セレクターを指定できます。
3. `/hours` で毎日の時間帯を設定します。例えば 05:00 から 21:00 まで 30 分ごとに仕入れ価格を確認したり、17:00 から翌日 02:00 まで夜間料金を追跡したりできます。

## いつ通知を受け取りますか？

`/target` で商品を選びます。最初に記録した価格が $100 の場合を見てみましょう。

| 設定 | 通知のタイミング |
| --- | --- |
| ↕ すべての変動 | 値上がりと値下がりのたびに通知します。初期設定です。 |
| **≤ $85** | 85 以下に下がったとき。いきなり 82 になっても通知します。 |
| **≥ $120** | 120 以上に上がったとき。 |
| **= $100** | ちょうど 100 に戻ったとき。 |

価格が目標範囲を外れてから再び範囲に入ると、もう一度通知します。確認した変動はすべて履歴に残ります。商品が見つからなくなったときや再び見つかったときは別途お知らせします。価格が不明な場合はゼロとして記録しません。

## 監視できるもの

📦 仕入れ価格　·　🏷️ 競合他社の価格　·　🖥️ ホスティングと定額サービス　·　🛒 個人の買い物　·　📈 価格履歴

## 確認時間と情報源

確認間隔は情報源ごとに 5 分から 7 日まで設定できます。初期設定は終日です。終了時刻は含みません。一時停止やアーカイブ後も履歴は残ります。インストール時には Windows のタイムゾーンが候補になります。`/timezone` で全情報源のタイムゾーンを変更できます。

**HTML　·　XLS　·　XLSX　·　CSV　·　TSV　·　JSON**

同じサイトの埋め込みページが読み込まれた後にメインページに表示される価格も、PricePuffin で検出できるようになりました。

ログインや CAPTCHA が不要な公開ページを利用してください。ファイルには拡張子付きでリダイレクトのない直接リンクが必要です。最初のシートの Name 列と Price 列を使います。JSON は name と price を持つオブジェクトの配列に対応しています。数式の再計算は行いません。

📄 XLS / XLSX / CSV / TSV / JSON　·　≤ 5 MiB　·　≤ 20 000 行

## 追跡ページの管理

アーカイブすると確認が停止し、価格は保存されます。**アーカイブを表示**でページと商品を順に選ぶと、監視を再開せずに初回価格と変動履歴を確認できます。再開するには**ページを復元**を押します。

監視中のページがなくても /settings で言語とタイムゾーンを変更できます。個別の設定は /pages でページを選択します。**テスト通知**（/push）を押し、チャットを閉じて端末をロックします。15 秒後にメッセージが届きます。表示されない場合は Telegram のロック画面通知とこのチャットの通知を有効にしてください。

0.9.0 または 0.9.1 を起動したまま、別のフォルダーに 0.9.2 を展開し、管理者として Install.cmd を実行します。置き換えるファイル、設定、履歴をバックアップしてから同じボットを再起動します。バックアップは共有しないでください。

[**追跡ページの管理** · **完全に削除** · **アーカイブを空にする**](../guides/GUIDE-0.9.2.ja.md#tracking)

[CSSセレクターの探し方](../guides/GUIDE-0.9.2.ja.md#css-help)

## Windows PC または VPS で実行

端末をスリープさせず、インターネット接続を維持してください。設定と履歴は端末に保存され、コマンドと通知は Telegram を経由します。

- Windows 11 x64 / Windows Server 2022 x64
- Google Chrome / Microsoft Edge
- [Telegram ボットの設定方法](../guides/TELEGRAM.ja.md)

**管理者として `Install.cmd` を実行します。Node.js と Python は同梱されています。どちらも別途インストールする必要はなく、Excel も不要です。**

[使い方 →](../guides/GUIDE-0.9.2.ja.md)

---

[English](../../README.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [简体中文](README.zh.md) · [한국어](README.ko.md) · **日&#8288;本&#8288;語**
