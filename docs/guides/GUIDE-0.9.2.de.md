# PricePuffin 0.9.2 · Benutzerhandbuch

[← PricePuffin](../../docs/languages/README.de.md)　·　[Telegram-Bot einrichten](TELEGRAM.de.md)

[English](GUIDE-0.9.2.md) · **Deutsch** · [Français](GUIDE-0.9.2.fr.md) · [Español](GUIDE-0.9.2.es.md) · [Português](GUIDE-0.9.2.pt.md) · [RU](GUIDE-0.9.2.ru.md) · [简体中文](GUIDE-0.9.2.zh.md) · [한국어](GUIDE-0.9.2.ko.md) · [日本語](GUIDE-0.9.2.ja.md)

## So funktioniert es

Fügen Sie im privaten Chat mit dem Bot einen Link hinzu und wählen Sie die Produkte aus. Für jede Quelle können Sie Währung, Prüfintervall und Zeitfenster separat festlegen.

<picture>
  <source media="(max-width: 720px)" srcset="../images/guide/cycle-mobile.de.svg">
  <img src="../images/guide/cycle.de.svg" width="100%" alt="Einrichtung → Preisprüfung → Meldungen · Nach Zeitplan">
</picture>

Standardmäßig meldet der Bot jede Preisänderung. Wenn Sie einen Zielpreis festlegen, erhalten Sie nur dann eine Meldung, wenn die Bedingung erfüllt ist. Alle Änderungen bleiben im Preisverlauf sichtbar.

<p align="center">
  <img src="../images/PricePuffin.de.gif" width="600" alt="Beispiele für Telegram-Meldungen · SSD, BTC, ETH">
</p>

## Erste Schritte

Laden Sie [PricePuffin für Windows](https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip) auf den PC oder VPS herunter, der die Preise prüft. Lassen Sie ihn eingeschaltet und online. Deaktivieren Sie den Energiesparmodus. Den Bot können Sie vom Smartphone aus steuern.

<picture>
  <source media="(max-width: 720px)" srcset="../images/guide/start-mobile.de.svg">
  <img src="../images/guide/start.de.svg" width="100%" alt="PC oder VPS — Prüft Preise und speichert den Verlauf · Telegram — Unterwegs per Smartphone steuern">
</picture>

Fügen Sie den Token nur im Installationsprogramm ein. PricePuffin startet nach einem Windows-Neustart automatisch. Senden Sie dem Bot `/language`, um Deutsch auszuwählen.

## Installation

Windows 11 x64 · Windows Server 2022 x64 · Chrome / Edge

Installieren Sie Chrome oder Edge für alle Benutzer. Der Computer muss online und wach bleiben. Node.js, Playwright Core und Python sind enthalten. Eine separate Installation oder Excel ist nicht erforderlich. PATH bleibt unverändert. Richten Sie den Bot wie oben beschrieben ein. Die Quellenliste ist anfangs leer, die Sprache Englisch.

**[Telegram-Bot einrichten](TELEGRAM.de.md)**

## Erste Prüfung

Senden Sie `/coincodex`. Prüfen Sie die USD-Kurse von Bitcoin und Ether. Mit Speichern starten Sie Prüfungen alle fünf Minuten. Mit Abbrechen verlassen Sie die Vorschau. Die Kurse werden bei jeder Prüfung abgerufen.

Geben Sie mit `/newpage` einen Namen, eine öffentliche HTTPS-Adresse, ein Intervall von 5 bis 10 080 Minuten und die Währung ein. Versuchen Sie zuerst die automatische Erkennung. Es erscheinen bis zu 20 Vorschläge. Geben Sie weitere Namen oder eindeutige Teile zeilenweise ein, bei Bedarf in mehreren Nachrichten. Prüfen Sie die Treffer und speichern Sie sie. Zurück führt zum vorherigen Schritt, `/cancel` verwirft die Eingabe.

## Preiserkennung

PricePuffin kann jetzt auch Preise erkennen, die auf der Hauptseite erst erscheinen, wenn eine eingebettete Seite derselben Website geladen ist.

Ohne Symbol gilt die gewählte Währung. Andere Währungen werden abgelehnt. Die Anzeige übernimmt 0 bis 8 Nachkommastellen einschließlich Endnullen im Text. Genauere Werte werden verworfen. Eine reine Formatänderung löst keine Meldung aus. Bei mehreren Beträgen oder Mengen geben Sie drei CSS-Selektoren für Artikelblock, Name und Preis in getrennten Zeilen ein. Die automatische Erkennung überspringt durchgestrichene oder mehrdeutige Preise. Anmeldung und CAPTCHA werden nicht unterstützt. Bei HTTP 403 versuchen Sie eine andere Quelle.

## Zeitplan

Wählen Sie die Quelle mit `/pages`. Mit `/interval 15` prüfen Sie alle 15 Minuten. Standard ist 24/7. Bei `/hours 05:00-21:00` zählt der Anfang, das Ende nicht. 17:00-02:00 geht über Mitternacht. Gleiche Zeiten sind ungültig. Mit 24/7 setzen Sie das Fenster zurück. `/timezone` gilt für alle Quellen. Übernehmen Sie die Systemzone oder geben Sie einen UTC-Versatz bzw. eine IANA-Zone mit Zeitumstellung an. Ersatz ist UTC. Intervall und Pause bleiben erhalten. Ausgefallene Prüfungen werden nicht nachgeholt. Laufende können später enden.

Die Prüfungen laufen nacheinander. Auch bei `/check` und `/checkall` wird jede Adresse höchstens alle fünf Minuten abgerufen. Dazwischen kann ein lokaler Stand mit ursprünglicher Uhrzeit erscheinen. Manuelle Prüfungen sind außerhalb des Fensters möglich. `/test2` meldet jedes Ergebnis und prüft zwei Minuten nach Abschluss erneut. Der Test endet mit einer vollständigen Messung, nach 30 Minuten oder mit `/normal`.

## Meldungen und Verlauf

Öffnen Sie nach der ersten Messung `/target`. Geben Sie ein positives Ziel mit bis zu acht Nachkommastellen ein. Bei Startpreis 100 gilt für 90 der Bereich ≤ 90, für 110 der Bereich ≥ 110 und für 100 nur der exakte Wert. Eine weitere Meldung erfordert Verlassen und erneutes Erreichen des Bereichs. Wählen Sie jede Preisänderung, um das Ziel aufzuheben. Jeder Artikel hat eigene Meldungen mit Verlauf und Link zur Quelle, auch nach der Archivierung. Bei fehlender Empfangsbestätigung sind doppelte Meldungen möglich.

> **PricePuffin** · Tea　▼ $12.50 → $10.50 (−16.00%)

## Verfügbarkeit

`/availability` zeigt sechs Ereignisse pro Seite. Fehlende Preise zählen nicht als null. Andere Artikel bleiben aktiv. Nach Rückkehr gilt der letzte bekannte Preis als Vergleich. `/reminders 12` erinnert nach zwölf Stunden bei der nächsten bestätigten Störung. Möglich sind 1 bis 168 Stunden, Standard 24, 0 schaltet Wiederholungen aus. Nach sieben Tagen wird einmal `/remove` mit Bestätigung oder `/pause` für den letzten Artikel vorgeschlagen. Nichts wird automatisch gelöscht.

Bei Ausfall der ganzen Seite werden Einzelentscheidungen ausgesetzt. Bei zehn Minuten Intervall folgen Versuche nach 10, 10, 20, 40, 80, 160, 320 und anschließend 360 Minuten. Die Rückkehr der Seite wird auch bei fehlenden Einzelpreisen gemeldet.

## Preislisten

Für `/newpage` ist ein direkter HTTPS-Link ohne Weiterleitung nötig. Abfrageparameter sind erlaubt. Formate und Grenzen stehen unten. Es gilt das erste unverschlüsselte Blatt ohne Neuberechnung. Nutzen Sie die ersten beiden Spalten für Artikel und Preis oder die Überschriften Name und Price. Currency ist optional. Bleiben Sie in Excel bei A–Z. Als Text bleiben Endnullen erhalten. CSV nutzt Komma oder Semikolon, TSV Tabulatoren. Kodierung UTF-8 oder Windows-1251.

XLS · XLSX · CSV · TSV · JSON　≤ 5 MiB · ≤ 20 000　·　XLSX (ZIP → ≤ 24 MiB)

~~~json
[{"name":"Tea","price":12.50,"currency":"USD"}]
~~~

## Betrieb und Sicherheit

Die Aufgabe läuft beim Start als LOCAL SERVICE ohne Anmeldung. Ein Minutentakt startet sie bei Bedarf neu. `Install.cmd` als Administrator zeigt den Status. Windows DPAPI verschlüsselt das Token in `config.json` für diesen Computer, lesbar für Administratoren, SYSTEM und LOCAL SERVICE. Schützen Sie Konfiguration, Sicherungen und data. In `data/prices.json` stehen Verlauf, Einstellungen und Warteschlange. `languages.gz` enthält Übersetzungen und Erkennungsmuster.

Verwenden Sie nur öffentliche Links. Der Bot lässt Abfrageparameter und Fragmente in Antworten weg. Beim Löschen bleiben bereits gesendete Telegram-Nachrichten und externe Sicherungen erhalten.

Windows · `C:\Program Files\PricePuffin`　·　`PricePuffin`　·　LOCAL SERVICE

## Aus dem Quellcode erstellen

Der Quellcode enthält keine Windows-Laufzeiten. Verwenden Sie unter Linux die folgenden Befehle und setzen Sie `PRICE_TEST_CHROMIUM` auf den Chromium-Pfad. Die manuelle GitHub-Prüfung erstellt das ZIP ohne Veröffentlichung. Keine Geheimnisse in Git speichern. Die Installation prüft SHA-256 des Python-Archivs sowie XLS und XLSX. `tables.pyz` ist als ZIP lesbar und enthält den Quellcode und die xlrd-Lizenz. Komponenten behalten ihre Lizenzen.

Linux · Node.js ≥ 22 · Python ≥ 3.10 · [GitHub Actions](../../.github/workflows/verify.yml)

~~~sh
npm ci --prefix src --ignore-scripts
npm --prefix src test
python3 src/package_windows.py
~~~

Windows x64 · Node.js 24.24.0 · NODE-LICENSE.txt · [CPython 3.14.11](https://www.python.org/ftp/python/3.14.11/python-3.14.11-embed-amd64.zip) · runtime314/LICENSE.txt · xlrd 2.0.1

[MIT](../../LICENSE) · © 2026 VantoPlus

## Grafiken

[Profilbild öffnen](../images/PricePuffin.png)　·　[PricePuffin-mark.png](../images/PricePuffin-mark.png)　·　[PricePuffin-cover.png](../images/PricePuffin-cover.png)

## Seitenwährung

Wählen Sie eine Währung pro Seite. Für $, ¥ und ₩ gilt diese Auswahl. Prüfen Sie den Code vor dem Speichern. Es erfolgt keine Umrechnung.

**Empfohlene Währungen** · DE→EUR · AT→EUR · CH→CHF · LI→CHF · LU→EUR · BE→EUR · IT→EUR

**Alle Währungen** · AMD, AOA, ARS, AUD, BRL, BYN, CAD, CHF, CLP, CNY, COP, CRC, CVE, DOP, EUR, GBP, GEL, HKD, INR, JPY, KGS, KPW, KRW, KZT, MAD, MDL, MOP, MXN, MYR, MZN, NZD, PEN, PHP, PLN, RUB, SGD, STN, THB, TJS, TWD, UAH, USD, UYU, UZS, XAF, XOF, ZAR

<a id="css-help"></a>

## CSS-Selektoren finden

Ein Selektor zeigt dem Bot, wo er suchen soll. Versuchen Sie zuerst die automatische Erkennung. Fehlt ein Artikel, wählen Sie Preiserkennung → CSS verwenden.

1. Öffnen Sie dieselbe öffentliche Seite am Computer in Chrome oder Edge. Klicken Sie mit der rechten Maustaste auf den Artikelnamen und wählen Sie Untersuchen. Oder drücken Sie Strg+Umschalt+C (Ctrl+Shift+C) und klicken Sie auf den Namen. Unter Elemente ist die Zeile markiert.

2. Suchen Sie die Produktkarte. Fahren Sie mit der Maus über die weniger eingerückten Zeilen darüber, bis genau ein Artikel mit Name und Preis markiert ist. Bei class="product featured" versuchen Sie .product, also einen Punkt und eine Klasse.

3. Untersuchen Sie ebenso den Namen und den aktuellen Preis in der Karte. Für class="title" nehmen Sie .title, für class="price" nehmen Sie .price. Vermeiden Sie durchgestrichene Preise, Raten und Versand. Bei nur einem Angebot können Sie main als Karte testen.

```html
<article class="product featured">
  <h2 class="title">Tea</h2>
  <del>15.00 USD</del>
  <span class="price">12.50 USD</span>
</article>
```

4. Drücken Sie unter Elemente Strg+F. Suchen Sie nacheinander nach .product, .product .title und .product .price. Prüfen Sie die Treffer. Pro Karte sollte genau ein sichtbarer Name und ein aktueller Preis erscheinen. Lange kopierte Selektoren erfassen oft nur die erste Karte.

5. Wählen Sie in Telegram CSS verwenden. Senden Sie drei Zeilen in einer Nachricht in der Reihenfolge Karte, Name, Preis. Wiederholen Sie die Karte nicht in Zeile 2 und 3. Ersetzen Sie die Beispielklassen durch die Ihrer Seite.

```text
.product
.title
.price
```

6. Artikel auswählen, Prüfen antippen und Name, Betrag und Währung vor dem Speichern vergleichen. Bei Fehlern zurück zur Preiserkennung. Bei leerer Liste eine andere Klasse oder einen engeren Bereich testen. CSS hilft weder bei HTTP 403 noch bei einer Anmeldepflicht.

**Senden Sie nur Selektoren. Teilen Sie keinen Quelltext, keine Cookies, Passwörter oder Token.**

<a id="tracking"></a>

## Überwachung verwalten

Wählen Sie unter **Seiten** eine Seite. **Artikel entfernen** beendet die Überwachung eines Artikels und behält den Preisverlauf. Beim letzten Artikel können Sie die Seite pausieren oder archivieren.

Die Archivierung stoppt Prüfungen und erhält die Preise. Unter **Archiv öffnen** wählen Sie eine Seite und einen Artikel, um den Anfangspreis und Änderungen ohne neue Prüfung zu sehen. Erst **Seite wiederherstellen** startet die Überwachung erneut.

Unter **Einstellungen** (/settings) ändern Sie Sprache und Zeitzone auch ohne aktive Seiten. Eine einzelne Seite wählen Sie unter /pages. Tippen Sie auf **Testbenachrichtigung** (/push), verlassen Sie den Chat und sperren Sie das Telefon. Nach 15 Sekunden sendet der Bot eine Nachricht. Falls kein Hinweis erscheint, erlauben Sie Telegram auf dem Sperrbildschirm und aktivieren Sie Benachrichtigungen für diesen Chat.

Entpacken Sie 0.9.2 in einen separaten Ordner und starten Sie Install.cmd als Administrator, während 0.9.0 oder 0.9.1 läuft. Das Programm sichert die zu ersetzenden Dateien, Einstellungen und den Verlauf und startet denselben Bot neu. Halten Sie die Sicherung privat.

Wählen Sie unter **Archiv öffnen** neben der Seite **Endgültig löschen** und bestätigen Sie. Mit **Archiv leeren** → **Alles endgültig löschen** löschen Sie alle archivierten Seiten, auch die auf weiteren Bildschirmen.

Prüfen Sie den Namen oder die Gesamtzahl. Sie haben 3 Minuten Zeit für die Bestätigung oder für **Abbrechen**. Der Bot löscht die ausgewählten Seiten samt Preisverlauf endgültig. Aktive Seiten bleiben erhalten.

## Alle Befehle

| Telegram | Aktion |
|---|---|
| `/menu` | Hauptmenü |
| `/language` | Sprache wählen |
| `/timezone` | Zeitzone |
| `/test2` | Alle 2 Minuten testen |
| `/normal` | Normalen Zeitplan wiederherstellen |
| `/status` | Status aller Seiten anzeigen |
| `/pages` | Seite auswählen |
| `/newpage` | Seite hinzufügen |
| `/coincodex` | CoinCodex · BTC + ETH · 5 min |
| `/settings` | App-Einstellungen |
| `/push` | Testbenachrichtigung |
| `/items` | Artikel auf der Seite auswählen |
| `/editpage` | Seite und Preiserkennung bearbeiten |
| `/rename` | Seite umbenennen |
| `/archive` | Seite archivieren |
| `/restore` | Seite aus dem Archiv wiederherstellen |
| `/checkall` | Alle aktiven Seiten prüfen |
| `/detail` | Status der ausgewählten Seite anzeigen |
| `/prices` | Aktuelle Preise anzeigen |
| `/check` | Diese Seite jetzt prüfen |
| `/availability` | Verfügbarkeitsverlauf |
| `/reminders` | Erinnerungen |
| `/history` | Letzte Preisänderungen anzeigen |
| `/interval` | Prüfintervall ändern |
| `/hours` | Prüfzeitraum |
| `/target` | Preisalarme |
| `/add` | Artikel hinzufügen |
| `/remove` | Preisbeobachtung für einen Artikel beenden |
| `/url` | Seiten-URL ändern |
| `/pause` | Prüfungen pausieren |
| `/resume` | Prüfungen fortsetzen |
| `/cancel` | Eingabe abbrechen |
| `/help` | Alle Befehle anzeigen |

[Telegram-Bot einrichten](TELEGRAM.de.md)　·　[← PricePuffin](../../docs/languages/README.de.md)
