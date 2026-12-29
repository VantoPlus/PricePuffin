![PricePuffin — Price alerts in Telegram by VantoPlus](../images/PricePuffin-cover.png)

<p align="center">
  <a href="https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip"><img src="https://img.shields.io/badge/T%C3%A9l%C3%A9charger%20PricePuffin%200.9.2-00796B?style=for-the-badge" alt="Télécharger PricePuffin 0.9.2"></a><br>
  <a href="https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip"><strong>Windows x64 · ZIP</strong></a>
</p>

<p align="center">
  <img alt="Windows x64" src="https://img.shields.io/badge/Windows-x64-102041">
  <img alt="Node.js included" src="https://img.shields.io/badge/Node.js-included-07796c">
  <img alt="9 languages" src="https://img.shields.io/badge/Languages-9-102041">
  <a href="../../LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-07796c"></a>
</p>

🌐 [English](../../README.md) · [Deutsch](README.de.md) · **Français** · [Español](README.es.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [简体中文](README.zh.md) · [한국어](README.ko.md) · [日&#8288;本&#8288;語](README.ja.md)

# PricePuffin · Suivez les prix dans Telegram

**0.9.2 · Aperçu**　 [Guide](../guides/GUIDE-0.9.2.fr.md)　·　[Configurer le bot Telegram](../guides/TELEGRAM.fr.md)　·　[MIT](../../LICENSE)

Votre fournisseur met à jour ses tarifs sur une page web ou dans un fichier Excel ? Vous suivez le cours du bitcoin ou de l’ether ? Vous en avez assez de vérifier les prix à la main ?

Indiquez le lien public et les articles dont vous souhaitez suivre le prix. PricePuffin vous envoie les prix de départ puis signale les changements. Vous pouvez aussi suivre des pages web publiques.

### Exemple d’alerte

> **Thé · Tarif du fournisseur**  
> ▼ **$12.50 → $10.50**　(−16.00%)  
> 📈 Historique des prix　 · 　↗ Ouvrir la source

Pour 100 paquets, vous économisez $200. Consultez la source pour vérifier les conditions.

Essayez `/coincodex` pour voir les cours du bitcoin et de l’ether en dollars. Enregistrez pour les vérifier toutes les cinq minutes.

## Du lien au premier relevé

1. Envoyez `/newpage` dans la discussion privée avec le bot. Nommez la source, collez le lien HTTPS et choisissez la fréquence et la devise.
2. PricePuffin propose jusqu’à 20 articles. Si un article manque, saisissez son nom. Vérifiez les prix avant de valider. Vous pouvez préciser des sélecteurs CSS pour les pages complexes.
3. Avec `/hours`, vérifiez par exemple un tarif toutes les 30 minutes de 05:00 à 21:00 ou les offres de nuit de 17:00 à 02:00.

## Quand recevoir une alerte ?

Choisissez un article avec `/target`. Prenons un premier prix de $100.

| Réglage | Déclenchement |
| --- | --- |
| ↕ Tout changement | À chaque hausse ou baisse, par défaut. |
| **≤ $85** | Le prix tombe à 85 ou moins, même s’il passe directement à 82. |
| **≥ $120** | Le prix atteint ou dépasse 120. |
| **= $100** | Le prix revient exactement à 100. |

Une nouvelle alerte est envoyée quand le prix sort de la plage cible puis y revient. L’historique conserve toutes les variations observées. La disparition et le retour d’un article sont signalés séparément. Un prix manquant ne vaut jamais zéro.

## Que pouvez-vous suivre ?

📦 Achats professionnels　·　🏷️ Prix concurrents　·　🖥️ Hébergement et abonnements　·　🛒 Achats personnels　·　📈 Historique des prix

## Horaires et sources

Chaque source a son propre intervalle de 5 minutes à 7 jours. Par défaut, les contrôles ont lieu jour et nuit. L’heure de fin est exclue. Vous pouvez suspendre ou archiver une source sans perdre son historique. Le fuseau horaire Windows proposé à l’installation se règle avec `/timezone` pour toutes les sources.

**HTML　·　XLS　·　XLSX　·　CSV　·　TSV　·　JSON**

PricePuffin peut désormais détecter les prix qui apparaissent sur la page principale après le chargement d’une page intégrée du même site.

Utilisez des pages publiques sans connexion ni CAPTCHA et des liens directs avec extension sans redirection. Placez les colonnes Name et Price sur la première feuille. Pour JSON, utilisez un tableau d’objets avec les champs name et price. Les formules ne sont pas recalculées.

📄 XLS / XLSX / CSV / TSV / JSON　·　≤ 5 MiB　·　≤ 20 000 lignes

## Gestion du suivi

L’archivage arrête les contrôles et conserve les prix. Dans **Ouvrir les archives**, choisissez une page puis un article pour voir le prix initial et les changements sans relancer le suivi. Pour le reprendre, touchez **Restaurer la page**.

La commande /settings permet de régler la langue et le fuseau horaire même sans page active. Pour configurer une page, sélectionnez-la dans /pages. Touchez **Notification de test** (/push), quittez la discussion et verrouillez le téléphone. Le bot envoie un message après 15 secondes. Si rien ne s’affiche, autorisez les notifications de Telegram sur l’écran verrouillé et activez celles de cette discussion.

Pendant que 0.9.0 ou 0.9.1 fonctionne, extrayez 0.9.2 dans un dossier séparé et lancez Install.cmd en tant qu’administrateur. Le programme sauvegarde les fichiers remplacés, les paramètres et l’historique, puis relance le même bot. Ne partagez pas cette sauvegarde.

[**Gestion du suivi** · **Supprimer définitivement** · **Vider les archives**](../guides/GUIDE-0.9.2.fr.md#tracking)

[Trouver les sélecteurs CSS](../guides/GUIDE-0.9.2.fr.md#css-help)

## Sur votre PC ou VPS Windows

Gardez la machine connectée et hors veille. Les réglages et l’historique restent sur la machine. Les commandes et alertes passent par Telegram.

- Windows 11 x64 / Windows Server 2022 x64
- Google Chrome / Microsoft Edge
- [Configurer le bot Telegram](../guides/TELEGRAM.fr.md)

**Lancez `Install.cmd` en tant qu’administrateur. Node.js et Python sont inclus. Vous n’avez besoin d’installer ni ces outils ni Excel.**

[Guide →](../guides/GUIDE-0.9.2.fr.md)

---

[English](../../README.md) · [Deutsch](README.de.md) · **Français** · [Español](README.es.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [简体中文](README.zh.md) · [한국어](README.ko.md) · [日&#8288;本&#8288;語](README.ja.md)
