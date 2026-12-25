# PricePuffin · Telegram-Bot erstellen und gestalten

[← PricePuffin](../../docs/languages/README.de.md)　·　[Benutzerhandbuch](GUIDE-0.9.1.de.md)

[English](TELEGRAM.md) · **Deutsch** · [Français](TELEGRAM.fr.md) · [Español](TELEGRAM.es.md) · [Português](TELEGRAM.pt.md) · [RU](TELEGRAM.ru.md) · [简体中文](TELEGRAM.zh.md) · [한국어](TELEGRAM.ko.md) · [日本語](TELEGRAM.ja.md)

Entpacken Sie das Windows-Paket und verwenden Sie einen eigenen Bot für PricePuffin.

1. Öffnen Sie [@BotFather](https://t.me/BotFather) in Telegram und senden Sie `/newbot`. Wählen Sie einen Anzeigenamen wie „Mein PricePuffin“ und einen eindeutigen Benutzernamen mit der Endung bot. Er muss 5–32 Zeichen lang sein. Erlaubt sind lateinische Buchstaben, Ziffern und Unterstriche.
2. Kopieren Sie den Token ausschließlich in das lokale Installationsprogramm. Wer ihn kennt, kann Ihren Bot steuern. Widerrufen Sie einen offengelegten Token in BotFather.
3. Senden Sie `/setuserpic` an BotFather. Wählen Sie Ihren Bot und senden Sie das quadratische PricePuffin-Bild unten als Foto. Zentrieren Sie den Vogel im runden Ausschnitt.

[<img src="../images/PricePuffin.png" alt="PricePuffin" width="210">](../images/PricePuffin.png)

[Profilbild öffnen · PNG · 1254 × 1254](../images/PricePuffin.png)　·　`docs\images\PricePuffin.png`

Öffnen Sie `/mybots`. Mit `/setname` ändern Sie den Namen, mit `/setabouttext` den Profiltext und mit `/setdescription` die Einführung. Vorschläge finden Sie unten.

**Profiltext** · `/setabouttext`

> Preismeldungen für meine Artikel.

**Einführung** · `/setdescription`

> Ich prüfe öffentliche Webseiten und Preislisten und melde Änderungen oder das Erreichen Ihres Zielpreises.

## Mit Windows verbinden

Starten Sie `Install.cmd` als Administrator. Übernehmen Sie die Windows-Zeitzone mit Enter oder geben Sie eine andere an. Fügen Sie den Token mit `Strg+V` ein. Öffnen Sie innerhalb von drei Minuten den angezeigten Link und klicken Sie bei Ihrem Bot auf Start. Alternativ senden Sie ihm privat den vollständigen Befehl `/start` mit Code. Halten Sie Link und Code geheim.

Warten Sie auf `PASS` und die Begrüßung. PricePuffin verknüpft den privaten Chat und registriert die Befehle automatisch. Stellen Sie mit `/language` Deutsch ein. Ist der Code abgelaufen, starten Sie die Installation erneut und verwenden Sie den neuen Code.

**Telegram** · [@BotFather](https://t.me/BotFather)　·　[Telegram Docs](https://core.telegram.org/bots/features)

## Überwachung verwalten

Die Archivierung stoppt Prüfungen und erhält die Preise. Unter **Archiv öffnen** wählen Sie eine Seite und einen Artikel, um den Anfangspreis und Änderungen ohne neue Prüfung zu sehen. Erst **Seite wiederherstellen** startet die Überwachung erneut.

Unter **Einstellungen** (/settings) ändern Sie Sprache und Zeitzone auch ohne aktive Seiten. Eine einzelne Seite wählen Sie unter /pages. Tippen Sie auf **Testbenachrichtigung** (/push), verlassen Sie den Chat und sperren Sie das Telefon. Nach 15 Sekunden sendet der Bot eine Nachricht. Falls kein Hinweis erscheint, erlauben Sie Telegram auf dem Sperrbildschirm und aktivieren Sie Benachrichtigungen für diesen Chat.

[**Überwachung verwalten** · **Endgültig löschen** · **Archiv leeren**](GUIDE-0.9.1.de.md#tracking)

[CSS-Selektoren finden](GUIDE-0.9.1.de.md#css-help)

[Benutzerhandbuch](GUIDE-0.9.1.de.md)　·　[← PricePuffin](../../docs/languages/README.de.md)
