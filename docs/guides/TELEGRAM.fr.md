# PricePuffin · Créer et personnaliser son bot Telegram

[← PricePuffin](../../docs/languages/README.fr.md)　·　[Guide d’utilisation](GUIDE-0.9.1.fr.md)

[English](TELEGRAM.md) · [Deutsch](TELEGRAM.de.md) · **Français** · [Español](TELEGRAM.es.md) · [Português](TELEGRAM.pt.md) · [RU](TELEGRAM.ru.md) · [简体中文](TELEGRAM.zh.md) · [한국어](TELEGRAM.ko.md) · [日本語](TELEGRAM.ja.md)

Décompressez le paquet Windows. Utilisez un bot dédié à PricePuffin.

1. Ouvrez [@BotFather](https://t.me/BotFather) dans Telegram et envoyez `/newbot`. Choisissez un nom comme « Mon PricePuffin » et un identifiant unique se terminant par bot. Utilisez 5 à 32 caractères parmi les lettres latines, les chiffres et le tiret bas.
2. Copiez le jeton uniquement dans le programme d’installation local. Quiconque le possède peut contrôler le bot. En cas de fuite, révoquez-le dans BotFather.
3. Envoyez `/setuserpic` à BotFather, sélectionnez votre bot et envoyez l’image carrée PricePuffin ci-dessous comme photo. Centrez l’oiseau dans le cercle.

[<img src="../images/PricePuffin.png" alt="PricePuffin" width="210">](../images/PricePuffin.png)

[Ouvrir l’avatar · PNG · 1254 × 1254](../images/PricePuffin.png)　·　`docs\images\PricePuffin.png`

Ouvrez `/mybots`. Utilisez `/setname` pour le nom, `/setabouttext` pour la courte présentation et `/setdescription` pour le message d’introduction. Voici deux suggestions.

**Présentation courte** · `/setabouttext`

> Alertes de prix pour les articles que je suis.

**Introduction** · `/setdescription`

> Je consulte des pages et tarifs publics. Je vous préviens si un prix change ou atteint votre objectif.

## Connexion à Windows

Lancez `Install.cmd` en tant qu’administrateur. Validez le fuseau horaire Windows avec Entrée ou indiquez-en un autre. Collez le jeton avec `Ctrl+V`. Dans les trois minutes, ouvrez le lien affiché et appuyez sur Démarrer dans votre bot. Vous pouvez aussi lui envoyer en privé la commande `/start` complète avec le code. Gardez le lien et le code secrets.

Attendez `PASS` et le message de bienvenue. PricePuffin associe votre conversation privée et enregistre les commandes. Passez au français avec `/language`. Si le code a expiré, relancez l’installation et utilisez le nouveau code.

**Telegram** · [@BotFather](https://t.me/BotFather)　·　[Telegram Docs](https://core.telegram.org/bots/features)

## Gestion du suivi

L’archivage arrête les contrôles et conserve les prix. Dans **Ouvrir les archives**, choisissez une page puis un article pour voir le prix initial et les changements sans relancer le suivi. Pour le reprendre, touchez **Restaurer la page**.

La commande /settings permet de régler la langue et le fuseau horaire même sans page active. Pour configurer une page, sélectionnez-la dans /pages. Touchez **Notification de test** (/push), quittez la discussion et verrouillez le téléphone. Le bot envoie un message après 15 secondes. Si rien ne s’affiche, autorisez les notifications de Telegram sur l’écran verrouillé et activez celles de cette discussion.

[**Gestion du suivi** · **Supprimer définitivement** · **Vider les archives**](GUIDE-0.9.1.fr.md#tracking)

[Trouver les sélecteurs CSS](GUIDE-0.9.1.fr.md#css-help)

[Guide d’utilisation](GUIDE-0.9.1.fr.md)　·　[← PricePuffin](../../docs/languages/README.fr.md)
