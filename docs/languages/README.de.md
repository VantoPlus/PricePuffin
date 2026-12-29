![PricePuffin — Price alerts in Telegram by VantoPlus](../images/PricePuffin-cover.png)

<p align="center">
  <a href="https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip"><img src="https://img.shields.io/badge/PricePuffin%200.9.2%20Herunterladen-00796B?style=for-the-badge" alt="PricePuffin 0.9.2 Herunterladen"></a><br>
  <a href="https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip"><strong>Windows x64 · ZIP</strong></a>
</p>

<p align="center">
  <img alt="Windows x64" src="https://img.shields.io/badge/Windows-x64-102041">
  <img alt="Node.js included" src="https://img.shields.io/badge/Node.js-included-07796c">
  <img alt="9 languages" src="https://img.shields.io/badge/Languages-9-102041">
  <a href="../../LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-07796c"></a>
</p>

🌐 [English](../../README.md) · **Deutsch** · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [简体中文](README.zh.md) · [한국어](README.ko.md) · [日&#8288;本&#8288;語](README.ja.md)

# PricePuffin · Preisänderungen direkt in Telegram

**0.9.2 · Vorschau**　 [Anleitung](../guides/GUIDE-0.9.2.de.md)　·　[Telegram-Bot einrichten](../guides/TELEGRAM.de.md)　·　[MIT](../../LICENSE)

Aktualisiert Ihr Lieferant seine Preisliste auf einer Webseite oder in einer Excel-Datei? Verfolgen Sie den Kurs von Bitcoin oder Ether? Möchten Sie Änderungen automatisch verfolgen?

Geben Sie einen öffentlichen Link an und legen Sie fest, welche Artikel Sie verfolgen möchten. PricePuffin meldet die Ausgangspreise und informiert Sie über Änderungen. Das funktioniert auch mit öffentlichen Webseiten.

### Beispielmeldung

> **Tee · Preisliste des Lieferanten**  
> ▼ **$12.50 → $10.50**　(−16.00%)  
> 📈 Preisverlauf　 · 　↗ Quelle öffnen

Bei 100 Packungen sparen Sie $200. Prüfen Sie die Konditionen direkt beim Anbieter.

Mit `/coincodex` sehen Sie die Kurse von Bitcoin und Ether in USD. Nach dem Speichern werden sie alle fünf Minuten geprüft.

## Vom Link zum ersten Bericht

1. Senden Sie `/newpage` im privaten Bot-Chat. Geben Sie einen Namen und den HTTPS-Link ein. Wählen Sie Intervall und Währung.
2. PricePuffin schlägt bis zu 20 Artikel vor. Fehlt ein Artikel, geben Sie seinen Namen ein. Prüfen Sie vor dem Speichern die Preise. Für komplexe Webseiten können Sie CSS-Selektoren angeben.
3. Legen Sie mit `/hours` die Zeiten fest, etwa alle 30 Minuten von 05:00 bis 21:00 Uhr oder für Nachttarife von 17:00 bis 02:00 Uhr.

## Wann möchten Sie benachrichtigt werden?

Wählen Sie mit `/target` einen Artikel. In diesem Beispiel beträgt der erste erfasste Preis $100.

| Einstellung | Benachrichtigung |
| --- | --- |
| ↕ Jede Änderung | Bei jeder Erhöhung oder Senkung. Das ist die Voreinstellung. |
| **≤ $85** | Der Preis sinkt auf 85 oder darunter, auch direkt auf 82. |
| **≥ $120** | Der Preis steigt auf mindestens 120. |
| **= $100** | Der Preis kehrt auf genau 100 zurück. |

Eine weitere Meldung erfolgt erst, wenn der Preis den Zielbereich verlässt und wieder erreicht. Der Verlauf enthält alle erfassten Änderungen. Fehlende und wieder verfügbare Artikel werden gesondert gemeldet. Fehlende Preise zählen nie als null.

## Was Sie verfolgen können

📦 Einkauf　·　🏷️ Wettbewerbspreise　·　🖥️ Hosting und Abos　·　🛒 Private Einkäufe　·　📈 Preisverlauf

## Zeitplan und Quellen

Jede Quelle hat ein eigenes Intervall von 5 Minuten bis 7 Tagen. Standardmäßig laufen Prüfungen rund um die Uhr. Die Endzeit ist ausgeschlossen. Pausieren oder archivieren Sie Quellen ohne Verlust des Verlaufs. Die vorgeschlagene Windows-Zeitzone ändern Sie für alle Quellen mit `/timezone`.

**HTML　·　XLS　·　XLSX　·　CSV　·　TSV　·　JSON**

PricePuffin kann jetzt auch Preise erkennen, die auf der Hauptseite erst erscheinen, wenn eine eingebettete Seite derselben Website geladen ist.

Öffentliche Seiten dürfen keine Anmeldung oder CAPTCHA erfordern. Dateilinks benötigen eine passende Endung und dürfen nicht umleiten. Verwenden Sie das erste Tabellenblatt mit den Spalten Name und Price. JSON erwartet ein Array mit den Feldern name und price. Formeln werden nicht neu berechnet.

📄 XLS / XLSX / CSV / TSV / JSON　·　≤ 5 MiB　·　≤ 20 000 Zeilen

## Überwachung verwalten

Die Archivierung stoppt Prüfungen und erhält die Preise. Unter **Archiv öffnen** wählen Sie eine Seite und einen Artikel, um den Anfangspreis und Änderungen ohne neue Prüfung zu sehen. Erst **Seite wiederherstellen** startet die Überwachung erneut.

Unter **Einstellungen** (/settings) ändern Sie Sprache und Zeitzone auch ohne aktive Seiten. Eine einzelne Seite wählen Sie unter /pages. Tippen Sie auf **Testbenachrichtigung** (/push), verlassen Sie den Chat und sperren Sie das Telefon. Nach 15 Sekunden sendet der Bot eine Nachricht. Falls kein Hinweis erscheint, erlauben Sie Telegram auf dem Sperrbildschirm und aktivieren Sie Benachrichtigungen für diesen Chat.

Entpacken Sie 0.9.2 in einen separaten Ordner und starten Sie Install.cmd als Administrator, während 0.9.0 oder 0.9.1 läuft. Das Programm sichert die zu ersetzenden Dateien, Einstellungen und den Verlauf und startet denselben Bot neu. Halten Sie die Sicherung privat.

[**Überwachung verwalten** · **Endgültig löschen** · **Archiv leeren**](../guides/GUIDE-0.9.2.de.md#tracking)

[CSS-Selektoren finden](../guides/GUIDE-0.9.2.de.md#css-help)

## Auf Ihrem Windows-PC oder VPS

Lassen Sie den Rechner online und deaktivieren Sie den Ruhezustand. Einstellungen und Verlauf bleiben lokal. Befehle und Meldungen laufen über Telegram.

- Windows 11 x64 / Windows Server 2022 x64
- Google Chrome / Microsoft Edge
- [Telegram-Bot einrichten](../guides/TELEGRAM.de.md)

**Starten Sie `Install.cmd` als Administrator. Node.js und Python sind enthalten. Sie müssen weder diese Programme noch Excel installieren.**

[Anleitung →](../guides/GUIDE-0.9.2.de.md)

---

[English](../../README.md) · **Deutsch** · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [简体中文](README.zh.md) · [한국어](README.ko.md) · [日&#8288;本&#8288;語](README.ja.md)
