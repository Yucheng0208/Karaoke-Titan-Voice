<p align="center"><img src="images/banner.svg" width="100%" alt="Karaoke Titan Voice"></p>

<h1 align="center">EnChanté (KTV)</h1>

<p align="center"><b>YouTube et vos chansons, version karaoké</b></p>

<p align="center">
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest"><img src="images/badges/download.svg" height="34" alt="Download"></a>
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest"><img src="images/badges/platforms.svg" height="34" alt="macOS, Windows, Linux"></a>
  <a href="#dans-le-navigateur-avec-docker"><img src="images/badges/docker.svg" height="34" alt="Docker"></a>
  <a href="../LICENSE"><img src="images/badges/license.svg" height="34" alt="GPL v3"></a>
</p>

<p align="center"><a href="#fonctions">Fonctions</a> · <a href="#installation">Installation</a> · <a href="#mode-demploi">Mode d’emploi</a> · <a href="#dans-le-navigateur-avec-docker">Dans le navigateur, avec Docker</a> · <a href="#avertissement">Avertissement</a></p>

<p align="center">
  <a href="../README.md"><img src="images/languages/en.svg" width="150" alt="English: Singcerely"></a>
  <a href="README.zh-TW.md"><img src="images/languages/zh-TW.svg" width="150" alt="繁體中文: 歌神上聲"></a>
  <a href="README.zh-CN.md"><img src="images/languages/zh-CN.svg" width="150" alt="简体中文: 麦霸天下"></a>
  <a href="README.ja.md"><img src="images/languages/ja.svg" width="150" alt="日本語: 歌らオケ"></a>
  <a href="README.ko.md"><img src="images/languages/ko.svg" width="150" alt="한국어: 노래방구석"></a>
  <br>
  <a href="README.es.md"><img src="images/languages/es.svg" width="150" alt="Español: Encantados"></a>
  <a href="README.fr.md"><img src="images/languages/fr-on.svg" width="150" alt="Français: EnChanté"></a>
  <a href="README.de.md"><img src="images/languages/de.svg" width="150" alt="Deutsch: Singsationell"></a>
  <a href="README.pt.md"><img src="images/languages/pt.svg" width="150" alt="Português: Cantástico"></a>
  <a href="README.vi.md"><img src="images/languages/vi.svg" width="150" alt="Tiếng Việt: Hay Hát"></a>
</p>

---

Transforme les vidéos YouTube et vos propres chansons en salle de karaoké, sous macOS, Windows et Linux. C’est un projet personnel destiné à l’enseignement et un exemple open source mêlant vidéo web, audio en temps réel et séparation de la voix par IA. Les chansons YouTube sont lues dans l’application ; rien n’est téléchargé.

<table>
<tr>
<td width="41%"><img src="images/preparing.png" alt="Écran d’attente et QR code"></td>
<td width="41%"><img src="images/game.png" alt="Devine la chanson"></td>
<td width="18%"><img src="images/phone.png" alt="Effets depuis le téléphone"></td>
</tr>
<tr>
<td align="center"><sub>Écran d’attente et QR code</sub></td>
<td align="center"><sub>Devine la chanson</sub></td>
<td align="center"><sub>Effets depuis le téléphone</sub></td>
</tr>
</table>

## Fonctions

<table>
<tr>
<td width="50%" valign="top"><img src="images/icons/magnifying-glass.svg" width="24" height="24" alt=""> <b>Chansons</b><br>Recherche dans l’application. Vos fichiers d’abord, puis les clips officiels, puis le reste. Vous pouvez aussi coller un lien.</td>
<td width="50%" valign="top"><img src="images/icons/mobile-screen.svg" width="24" height="24" alt=""> <b>Demandes par téléphone</b><br>Scannez le QR code et saisissez le code PIN à quatre chiffres pour chercher, ajouter, réordonner et passer des chansons. Sans Wi-Fi commun, connectez l’ordinateur et les téléphones au partage de connexion d’un téléphone. Dix codes erronés bloquent le téléphone 15 minutes ; l’ordinateur peut le débloquer. Le téléphone envoie aussi des messages, lance des effets et sert de micro.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/wand-magic-sparkles.svg" width="24" height="24" alt=""> <b>Suppression de la voix par IA</b><br>En temps réel : original, guide, karaoké ou tout réglage intermédiaire.</td>
<td width="50%" valign="top"><img src="images/icons/closed-captioning.svg" width="24" height="24" alt=""> <b>Paroles</b><br>De LRCLIB, calées automatiquement sur la voix et colorées de gauche à droite ; langue et version au choix ; vous pouvez coller les vôtres (même sans minutage), les décaler ou les couper avec <b>Sous-titres</b>.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/user-group.svg" width="24" height="24" alt=""> <b>Duos</b><br>Des couleurs pour homme, femme et ensemble.</td>
<td width="50%" valign="top"><img src="images/icons/music.svg" width="24" height="24" alt=""> <b>Justesse</b><br>Votre note face à la mélodie originale, avec environ trois secondes d’avance.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/sliders.svg" width="24" height="24" alt=""> <b>Son</b><br>Tonalité, vitesse, égaliseur, écho et réverbération ; micro et casque au choix.</td>
<td width="50%" valign="top"><img src="images/icons/gamepad.svg" width="24" height="24" alt=""> <b>Jeux</b><br>Devine la chanson (par langue, époque ou artiste, cinq choix et trois aides) et devine la note, sur téléphones et ordinateur ensemble.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/champagne-glasses.svg" width="24" height="24" alt=""> <b>Ambiance</b><br>Effets, sons, plein écran, images d’attente, applaudissements, messages et couleurs.</td>
<td width="50%" valign="top"><img src="images/icons/film.svg" width="24" height="24" alt=""> <b>Image</b><br>Qualité au choix et amélioration des vidéos de basse qualité.</td>
</tr>
</table>

## Installation

1. Téléchargez depuis la page [Releases](https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest) : dmg pour macOS (`arm64` pour Apple silicon, `x64` pour Intel), `setup.exe` pour Windows, `AppImage` ou `deb` pour Linux.
2. macOS bloque la première ouverture : autorisez-la dans Réglages Système > Confidentialité et sécurité > Ouvrir quand même. Sous Windows, si SmartScreen apparaît, choisissez Informations complémentaires > Exécuter quand même.
3. Autorisez le micro et le réseau local (nécessaire pour les téléphones).

> [!TIP]
> Utilisez un casque, sinon le micro capte la musique.

## Mode d’emploi

1. **Choisir une chanson.** Saisissez un titre, un artiste ou un lien dans le champ du haut, puis **Rechercher**. Sur un résultat, **Ajouter** la place en fin de liste et **En suivant** juste après. La première démarre toute seule.
2. **Demander depuis un téléphone.** Scannez le QR code en bas à droite et saisissez le PIN à quatre chiffres affiché dessous. Si un téléphone est bloqué, cliquez sur le QR code de l’ordinateur puis sur **Débloquer**. Sinon, un clic l’affiche en grand quelques secondes.
3. **Chanter.** Activez **Micro**, puis choisissez **Original**, **Guide** ou **Karaoké**. Réglez **Tonalité** et **Tempo** avec − et +.
4. **Ordre.** **Reprendre** repart du début, **Passer** passe à la suivante. Dans **À suivre**, faites glisser le bouton en grille pour changer l’ordre, ou supprimez des chansons.
5. **Paroles.** Dans **Paroles**, décalez-les avec **Calage des paroles**, collez les vôtres ou touchez les lignes pour répartir le duo. **Sous-titres** les affiche ou les masque ; si elles sont fausses, changez **Langue des paroles** ou **Version des paroles**.
6. **Son.** Dans **Son**, choisissez le micro et le casque, puis réglez volume, écho et réverbération.
7. **Jeux.** Cliquez sur **Jeux**, choisissez **Devine la chanson** ou **Devine la note**, puis **Commencer**. Les téléphones rejoignent avec le même QR code ; **Quitter le jeu** revient au chant.
8. **Ambiance.** **Ambiance** et **Applaudir** pour la fête, **Plein écran** pour voir en grand.
9. **Réglages.** **Réglages** contient la langue, la qualité vidéo, les messages défilants et les couleurs. **Ouvrir le dossier** ouvre le dossier de vos chansons et images.

## Votre dossier

`KTV` dans le dossier des vidéos (`~/Movies/KTV` sous macOS) :

| | |
|---|---|
| `Songs` | vos chansons (MP3, MP4, M4A, WAV, FLAC…) ; un `.lrc` du même nom contient les paroles |
| `Ads` | images ou vidéos affichées pendant la préparation d’une chanson |
| `marquee.txt` | messages défilants, un par ligne |
| autres images ou vidéos | écran d’attente |

## Dans le navigateur, avec Docker

1. Installez [Docker Desktop](https://www.docker.com/products/docker-desktop/) et lancez-le.
2. Récupérez le projet :

   ```bash
   git clone https://github.com/Yucheng0208/Karaoke-Titan-Voice.git
   ```

   ```bash
   cd Karaoke-Titan-Voice
   ```

3. Créez dans ce dossier un fichier texte nommé `.env` avec l’adresse IP locale de votre ordinateur (macOS : Réglages Système > Wi-Fi > Détails ; Windows : `ipconfig`) :

   ```text
   KTV_ADDRESS=192.168.1.23
   ```

4. Créez le dossier des chansons, puis construisez et démarrez. La première fois prend quelques minutes :

   ```bash
   mkdir KTV
   ```

   ```bash
   docker compose up -d --build
   ```

5. Ouvrez <http://localhost:8080> dans Chrome ou Edge et cliquez sur le bouton de démarrage. Chansons, publicités et `marquee.txt` vont dans le dossier `KTV`.

Arrêter :

```bash
docker compose down
```

Mettre à jour :

```bash
git pull
```

```bash
docker compose up -d --build
```

En cas de problème, consultez les messages :

```bash
docker compose logs
```

- Vos chansons : tout ce que propose l’application, y compris la suppression de la voix par IA.
- Chansons YouTube : elles passent dans le lecteur intégré de YouTube, avec file d’attente, paroles, téléphones et jeux. Le navigateur ne donne pas accès à leur son : pas de suppression de la voix, de changement de tonalité ni de ligne de justesse. Des publicités peuvent apparaître et certaines vidéos refusent l’intégration. L’application de bureau n’a pas ces limites.
- L’écran de karaoké ne s’ouvre que sur l’ordinateur lui-même. Pour l’ouvrir ailleurs, retirez `127.0.0.1:` dans `compose.yaml`, définissez `KTV_PASSWORD` et ouvrez `https://<IP>:8081` ; le navigateur avertit une fois à cause du certificat fait maison.

## Limites

- Après un départ ou un saut, il faut attendre 4,5 secondes.
- Des chœurs et une forte réverbération peuvent rester.
- L’application dépend de la mise en page de YouTube, qui peut changer.
- Les versions instrumentales n’ont pas de voix : pas d’aperçu de la mélodie, de décompte ni de calage automatique.

Fonctionnement et développement : [version anglaise](../README.md#how-it-works).

## Avertissement

> [!IMPORTANT]
> Réservé à l’étude personnelle, à l’enseignement et à la recherche. L’application n’est liée ni à YouTube, Google, KKBOX, LRCLIB, ni à une maison de disques. Vous êtes responsable des droits d’auteur, des conditions des sites utilisés et de toutes les conséquences d’un mauvais usage. Fournie en l’état, sans garantie. Le texte complet figure dans la page d’informations de l’application.

## Licence

[GNU General Public License v3](../LICENSE)
