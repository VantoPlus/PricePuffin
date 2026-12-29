# PricePuffin 0.9.2 · Guide d’utilisation

[← PricePuffin](../../docs/languages/README.fr.md)　·　[Configurer le bot Telegram](TELEGRAM.fr.md)

[English](GUIDE-0.9.2.md) · [Deutsch](GUIDE-0.9.2.de.md) · **Français** · [Español](GUIDE-0.9.2.es.md) · [Português](GUIDE-0.9.2.pt.md) · [RU](GUIDE-0.9.2.ru.md) · [简体中文](GUIDE-0.9.2.zh.md) · [한국어](GUIDE-0.9.2.ko.md) · [日本語](GUIDE-0.9.2.ja.md)

## Comment ça marche ?

Dans la conversation privée avec le bot, ajoutez un lien et choisissez les articles à suivre. Pour chaque source, vous pouvez définir la devise, la fréquence et les plages horaires de vérification.

<picture>
  <source media="(max-width: 720px)" srcset="../images/guide/cycle-mobile.fr.svg">
  <img src="../images/guide/cycle.fr.svg" width="100%" alt="Configuration → Relevé des prix → Alertes · Selon vos horaires">
</picture>

Par défaut, le bot signale chaque changement de prix. Si vous fixez un prix cible, vous ne recevez une alerte que lorsque la condition est remplie. L’historique conserve toutes les variations.

<p align="center">
  <img src="../images/PricePuffin.fr.gif" width="600" alt="Exemples d’alertes Telegram · SSD, BTC, ETH">
</p>

## Première utilisation

Téléchargez [PricePuffin pour Windows](https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip) sur le PC ou le VPS qui vérifiera les prix. Laissez-le allumé et connecté à Internet et désactivez la mise en veille. Vous pouvez piloter le bot depuis votre téléphone.

<picture>
  <source media="(max-width: 720px)" srcset="../images/guide/start-mobile.fr.svg">
  <img src="../images/guide/start.fr.svg" width="100%" alt="PC ou VPS — Vérifie les prix et conserve l’historique · Telegram — Gardez la main depuis votre mobile">
</picture>

Collez le jeton uniquement dans le programme d’installation. PricePuffin se lance automatiquement au redémarrage de Windows. Envoyez `/language` au bot pour choisir le français.

## Installation

Windows 11 x64 · Windows Server 2022 x64 · Chrome / Edge

Installez Chrome ou Edge pour tous les utilisateurs. Gardez l’ordinateur connecté et désactivez la veille. Le paquet inclut Node.js, Playwright Core et Python. Aucune installation séparée ni Excel ne sont nécessaires. PATH reste inchangé. Configurez le bot comme indiqué plus haut. La liste est vide au départ et la langue initiale est l’anglais.

**[Configurer le bot Telegram](TELEGRAM.fr.md)**

## Premier relevé

Envoyez `/coincodex`. Vérifiez les cours du bitcoin et de l’ether en USD. Enregistrez pour les relever toutes les cinq minutes ou annulez pour quitter. Les cours sont relevés à chaque consultation.

Avec `/newpage` indiquez un nom, une adresse HTTPS publique, un intervalle de 5 à 10 080 minutes et la devise. Essayez la détection automatique. Le bot propose jusqu’à 20 articles. Saisissez les autres noms ou fragments distinctifs à raison d’un par ligne, en plusieurs messages si nécessaire. Vérifiez chaque résultat et enregistrez. Retour revient à l’étape précédente et `/cancel` annule la saisie.

## Détection des prix

PricePuffin peut désormais détecter les prix qui apparaissent sur la page principale après le chargement d’une page intégrée du même site.

Sans symbole, la devise choisie s’applique. Toute autre devise indiquée est refusée. Les prix conservent de 0 à 8 décimales, y compris les zéros finaux du texte. Les valeurs plus précises sont ignorées. Un simple changement de format ne déclenche aucune alerte. En présence de plusieurs montants ou quantités, indiquez sur trois lignes les sélecteurs CSS du bloc produit, du nom et du prix. La détection automatique écarte les prix barrés et les résultats ambigus. Les pages avec connexion ou CAPTCHA ne sont pas prises en charge. En cas de HTTP 403, essayez une autre source.

## Horaires

Sélectionnez la source avec `/pages`. Utilisez `/interval 15` pour vérifier toutes les 15 minutes. Par défaut, le suivi est permanent. `/hours 05:00-21:00` inclut le début et exclut la fin. 17:00-02:00 passe minuit. Les deux heures doivent différer. Choisissez 24/7 pour supprimer la limite. `/timezone` définit le fuseau commun. Copiez celui du système ou indiquez un décalage UTC ou une zone IANA avec changements saisonniers. En cas d’échec, UTC est utilisé. L’intervalle et la pause sont conservés. Les passages manqués ne sont pas rejoués. Une vérification commencée peut finir après la fermeture.

Les vérifications se suivent. Une même adresse est chargée au plus une fois toutes les cinq minutes, même avec `/check` et `/checkall`. Entre deux visites, une copie locale horodatée peut servir. Les contrôles manuels restent possibles hors plage. `/test2` signale chaque résultat et recommence deux minutes après la fin du relevé. Le test cesse après un relevé complet, au bout de 30 minutes ou avec `/normal`.

## Alertes et historique

Ouvrez `/target` après le premier relevé. Indiquez une cible positive avec huit décimales au maximum. Pour un prix initial de 100, la cible 90 s’applique à ≤ 90, la cible 110 à ≥ 110 et la cible 100 à la valeur exacte. Le prix doit sortir de la plage puis y revenir pour déclencher une autre alerte. Réactivez tous les changements pour retirer la cible. Chaque article a ses alertes avec historique et lien d’origine, même après archivage. Une confirmation de livraison perdue peut entraîner un doublon.

> **PricePuffin** · Tea　▼ $12.50 → $10.50 (−16.00%)

## Disponibilité

`/availability` affiche six événements par page. Un prix manquant ne vaut jamais zéro. Les autres articles restent suivis. Au retour, le prix est comparé au dernier prix connu. `/reminders 12` rappelle le problème au premier contrôle qui le confirme après douze heures. Choisissez de 1 à 168 heures, 24 par défaut, ou 0 pour désactiver les rappels. Après sept jours, une seule proposition de retrait avec confirmation via `/remove` ou de pause via `/pause` pour le dernier article apparaît. Aucune suppression automatique.

En cas de panne de toute la page, les décisions par article sont suspendues. Pour un intervalle de dix minutes, les délais successifs sont de 10, 10, 20, 40, 80, 160, 320 puis 360 minutes. Le retour de la page est signalé même si certains prix manquent encore.

## Fichiers de prix

Utilisez `/newpage` avec un lien HTTPS direct sans redirection. Les paramètres sont admis. Formats et limites figurent ci-dessous. Seule la première feuille non chiffrée est lue, sans recalcul des formules. Placez article et prix dans les deux premières colonnes ou utilisez Name et Price, avec Currency en option. Sous Excel, restez entre A et Z. Conservez les zéros finaux au format texte. CSV accepte la virgule ou le point-virgule, TSV la tabulation. Encodage UTF-8 ou Windows-1251.

XLS · XLSX · CSV · TSV · JSON　≤ 5 MiB · ≤ 20 000　·　XLSX (ZIP → ≤ 24 MiB)

~~~json
[{"name":"Tea","price":12.50,"currency":"USD"}]
~~~

## Fonctionnement et sécurité

La tâche démarre sous LOCAL SERVICE sans ouverture de session. Une relance est prévue chaque minute si nécessaire. Relancez `Install.cmd` en administrateur pour consulter son état. Windows DPAPI chiffre le jeton dans `config.json` pour cet ordinateur, accessible aux administrateurs, à SYSTEM et à LOCAL SERVICE. Protégez la configuration, les sauvegardes et data. Le fichier `data/prices.json` conserve historique, réglages et alertes en attente. `languages.gz` contient les traductions et les règles de détection.

Utilisez uniquement des liens publics. Le bot omet les paramètres de requête et les fragments dans ses réponses. La suppression conserve les messages déjà envoyés sur Telegram et les sauvegardes externes.

Windows · `C:\Program Files\PricePuffin`　·　`PricePuffin`　·　LOCAL SERVICE

## Création du paquet

Les sources ne contiennent pas les environnements Windows. Sous Linux, utilisez les commandes ci-dessous et indiquez le chemin de Chromium dans `PRICE_TEST_CHROMIUM`. Le flux manuel GitHub produit le ZIP sans le publier. Gardez les secrets hors de Git. L’installation vérifie le SHA-256 de l’archive Python et teste XLS et XLSX. Ouvrez `tables.pyz` comme ZIP pour lire les sources et la licence de xlrd. Les licences des composants sont conservées.

Linux · Node.js ≥ 22 · Python ≥ 3.10 · [GitHub Actions](../../.github/workflows/verify.yml)

~~~sh
npm ci --prefix src --ignore-scripts
npm --prefix src test
python3 src/package_windows.py
~~~

Windows x64 · Node.js 24.24.0 · NODE-LICENSE.txt · [CPython 3.14.11](https://www.python.org/ftp/python/3.14.11/python-3.14.11-embed-amd64.zip) · runtime314/LICENSE.txt · xlrd 2.0.1

[MIT](../../LICENSE) · © 2026 VantoPlus

## Images

[Ouvrir l’avatar](../images/PricePuffin.png)　·　[PricePuffin-mark.png](../images/PricePuffin-mark.png)　·　[PricePuffin-cover.png](../images/PricePuffin-cover.png)

## Devise de la page

Choisissez une devise par page. Ce choix détermine le sens de $, ¥ et ₩. Vérifiez le code avant de sauvegarder. Aucun taux de change ne s’applique.

**Devises suggérées** · FR→EUR · BE→EUR · CH→CHF · CA→CAD · LU→EUR · MC→EUR · SN→XOF · CI→XOF · CM→XAF · MA→MAD

**Toutes les devises** · AMD, AOA, ARS, AUD, BRL, BYN, CAD, CHF, CLP, CNY, COP, CRC, CVE, DOP, EUR, GBP, GEL, HKD, INR, JPY, KGS, KPW, KRW, KZT, MAD, MDL, MOP, MXN, MYR, MZN, NZD, PEN, PHP, PLN, RUB, SGD, STN, THB, TJS, TWD, UAH, USD, UYU, UZS, XAF, XOF, ZAR

<a id="css-help"></a>

## Trouver les sélecteurs CSS

Un sélecteur indique au bot où chercher. Essayez la détection automatique. Si un article manque, choisissez Détection des prix → Utiliser CSS.

1. Sur ordinateur, ouvrez la même page publique dans Chrome ou Edge. Faites un clic droit sur le nom du produit et choisissez Inspecter. Vous pouvez aussi appuyer sur Ctrl+Shift+C puis cliquer sur le nom. La ligne apparaît en surbrillance dans Éléments.

2. Repérez la fiche produit. Survolez les lignes moins décalées vers la droite en remontant jusqu’à ce qu’un seul produit soit surligné avec son nom et son prix. Pour class="product featured", essayez .product, un point suivi d’une seule classe.

3. Inspectez de même le nom et le prix actuel dans la fiche. Pour class="title", utilisez .title et pour class="price", .price. Évitez le prix barré, les mensualités et la livraison. Sur une page avec une seule offre, essayez main comme fiche.

```html
<article class="product featured">
  <h2 class="title">Tea</h2>
  <del>15.00 USD</del>
  <span class="price">12.50 USD</span>
</article>
```

4. Dans Éléments, appuyez sur Ctrl+F. Recherchez successivement .product, .product .title et .product .price. Parcourez les résultats. Chaque fiche doit avoir un seul nom visible et un seul prix actuel. Un long sélecteur copié peut ne viser que la première fiche.

5. Dans Telegram, choisissez Utiliser CSS. Envoyez trois lignes en un seul message dans l’ordre fiche, nom, prix. Ne répétez pas la fiche aux lignes 2 et 3. Remplacez les classes de cet exemple par celles du site.

```text
.product
.title
.price
```

6. Choisissez un article, touchez Vérifier et comparez le nom, le montant et la devise avant de toucher Enregistrer. En cas d’erreur, revenez à Détection des prix. Si la liste est vide, essayez une autre classe ou un bloc plus précis. CSS ne résout ni une erreur HTTP 403 ni une obligation de connexion.

**Envoyez seulement les sélecteurs. Gardez privés le code de la page, les cookies, les mots de passe et les jetons.**

<a id="tracking"></a>

## Gestion du suivi

Dans **Pages**, sélectionnez une page. **Retirer l’article** arrête le suivi d’un article et conserve son historique. Pour le dernier article, suspendez les contrôles ou archivez la page.

L’archivage arrête les contrôles et conserve les prix. Dans **Ouvrir les archives**, choisissez une page puis un article pour voir le prix initial et les changements sans relancer le suivi. Pour le reprendre, touchez **Restaurer la page**.

La commande /settings permet de régler la langue et le fuseau horaire même sans page active. Pour configurer une page, sélectionnez-la dans /pages. Touchez **Notification de test** (/push), quittez la discussion et verrouillez le téléphone. Le bot envoie un message après 15 secondes. Si rien ne s’affiche, autorisez les notifications de Telegram sur l’écran verrouillé et activez celles de cette discussion.

Pendant que 0.9.0 ou 0.9.1 fonctionne, extrayez 0.9.2 dans un dossier séparé et lancez Install.cmd en tant qu’administrateur. Le programme sauvegarde les fichiers remplacés, les paramètres et l’historique, puis relance le même bot. Ne partagez pas cette sauvegarde.

Dans **Ouvrir les archives**, choisissez **Supprimer définitivement** à côté de la page et confirmez. Pour supprimer toutes les pages archivées, y compris celles des autres écrans, choisissez **Vider les archives** → **Tout supprimer définitivement**.

Vérifiez le nom ou le nombre total de pages. Vous avez 3 minutes pour confirmer ou choisir **Annuler**. Le bot supprime définitivement les pages sélectionnées et leur historique de prix. Les pages actives sont conservées.

## Toutes les commandes

| Telegram | Action |
|---|---|
| `/menu` | Menu principal |
| `/language` | Choisir une langue |
| `/timezone` | Fuseau horaire |
| `/test2` | Tester toutes les 2 minutes |
| `/normal` | Rétablir le rythme normal |
| `/status` | Afficher l’état de toutes les pages |
| `/pages` | Sélectionnez une page |
| `/newpage` | Ajouter une page |
| `/coincodex` | CoinCodex · BTC + ETH · 5 min |
| `/settings` | Paramètres de l’application |
| `/push` | Notification de test |
| `/items` | Choisir les articles sur la page |
| `/editpage` | Modifier la page et la détection des prix |
| `/rename` | Renommer une page |
| `/archive` | Archiver une page |
| `/restore` | Restaurer une page archivée |
| `/checkall` | Vérifier toutes les pages actives |
| `/detail` | Afficher l’état de la page sélectionnée |
| `/prices` | Afficher les derniers prix relevés |
| `/check` | Vérifier cette page maintenant |
| `/availability` | Journal de disponibilité |
| `/reminders` | Rappels |
| `/history` | Afficher les dernières variations de prix |
| `/interval` | Modifier la fréquence des vérifications |
| `/hours` | Plage de vérification |
| `/target` | Alertes de prix |
| `/add` | Ajouter un article |
| `/remove` | Arrêter de suivre un article |
| `/url` | Modifier l’URL de la page |
| `/pause` | Suspendre les vérifications |
| `/resume` | Reprendre les vérifications |
| `/cancel` | Annuler la saisie |
| `/help` | Afficher toutes les commandes |

[Configurer le bot Telegram](TELEGRAM.fr.md)　·　[← PricePuffin](../../docs/languages/README.fr.md)
