# PricePuffin · Telegram ボットの作成とプロフィール設定

[← PricePuffin](../../docs/languages/README.ja.md)　·　[利用ガイド](GUIDE-0.9.1.ja.md)

[English](TELEGRAM.md) · [Deutsch](TELEGRAM.de.md) · [Français](TELEGRAM.fr.md) · [Español](TELEGRAM.es.md) · [Português](TELEGRAM.pt.md) · [RU](TELEGRAM.ru.md) · [简体中文](TELEGRAM.zh.md) · [한국어](TELEGRAM.ko.md) · **日本語**

Windows 用パッケージを展開し、PricePuffin 専用のボットを作成します。

1. Telegram で [@BotFather](https://t.me/BotFather) を開き、`/newbot` を送ります。「私の PricePuffin」などの表示名と、末尾が bot の一意のユーザー名を指定します。英字、数字、アンダースコアを使い、5～32 文字にします。
2. トークンをコピーし、ローカルのインストーラーにだけ貼り付けます。トークンを知っている人はボットを操作できます。漏えいした場合は BotFather で無効にしてください。
3. BotFather に `/setuserpic` を送り、ボットを選び、下の PricePuffin の正方形の画像を写真として送ります。丸く切り抜くときは鳥を中央に合わせます。

[<img src="../images/PricePuffin.png" alt="PricePuffin" width="210">](../images/PricePuffin.png)

[画像を開く · PNG · 1254 × 1254](../images/PricePuffin.png)　·　`docs\images\PricePuffin.png`

`/mybots` を開きます。`/setname` で名前、`/setabouttext` で短い紹介、`/setdescription` でチャット開始前の説明を設定できます。以下は文例です。

**短い紹介** · `/setabouttext`

> 追跡中の商品の価格通知

**説明** · `/setdescription`

> 公開ウェブページや価格表を確認し、価格が変わったときや目標価格に達したときにお知らせします。

## Windows への接続

`Install.cmd` を管理者として実行します。Enter で Windows のタイムゾーンを使うか、別のタイムゾーンを指定します。`Ctrl+V` でトークンを貼り付けます。3 分以内に表示されたリンクを開き、自分のボットで「開始」を押します。ボットとの個人チャットにコード付きの `/start` コマンド全体を送っても構いません。リンクとコードは秘密にしてください。

`PASS` と歓迎メッセージを確認します。PricePuffin が個人チャットを関連付け、コマンドを自動登録します。`/language` で日本語を選びます。コードが期限切れの場合は再度インストーラーを起動して新しいコードを使います。

**Telegram** · [@BotFather](https://t.me/BotFather)　·　[Telegram Docs](https://core.telegram.org/bots/features)

## 追跡ページの管理

アーカイブすると確認が停止し、価格は保存されます。**アーカイブを表示**でページと商品を順に選ぶと、監視を再開せずに初回価格と変動履歴を確認できます。再開するには**ページを復元**を押します。

監視中のページがなくても /settings で言語とタイムゾーンを変更できます。個別の設定は /pages でページを選択します。**テスト通知**（/push）を押し、チャットを閉じて端末をロックします。15 秒後にメッセージが届きます。表示されない場合は Telegram のロック画面通知とこのチャットの通知を有効にしてください。

[**追跡ページの管理** · **完全に削除** · **アーカイブを空にする**](GUIDE-0.9.1.ja.md#tracking)

[CSSセレクターの探し方](GUIDE-0.9.1.ja.md#css-help)

[利用ガイド](GUIDE-0.9.1.ja.md)　·　[← PricePuffin](../../docs/languages/README.ja.md)
