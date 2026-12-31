[English](../README.md) | [繁體中文](README.zh-TW.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | **Français** | [Deutsch](README.de.md) | [Português](README.pt.md) | [Tiếng Việt](README.vi.md)

<p align="center"><img src="../src/ui/logo.png" width="180" alt="EnChanté"></p>

# EnChanté (KTV)

Transforme les vidéos YouTube et vos propres chansons en salle de karaoké, sous macOS, Windows et Linux. C’est un projet personnel destiné à l’enseignement et un exemple open source mêlant vidéo web, audio en temps réel et séparation de la voix par IA. Les chansons YouTube sont lues dans l’application ; rien n’est téléchargé.

## Fonctions

- **Chansons** : recherche dans l’application. Vos fichiers d’abord, puis les clips officiels, puis le reste. Vous pouvez aussi coller un lien.
- **Demandes par téléphone** : scannez le QR code et saisissez le code PIN à quatre chiffres pour chercher, ajouter, réordonner et passer des chansons. Sans Wi-Fi commun, connectez l’ordinateur et les téléphones au partage de connexion d’un téléphone. Dix codes erronés bloquent le téléphone 15 minutes ; l’ordinateur peut le débloquer. Le téléphone envoie aussi des messages, lance des effets et sert de micro.
- **Suppression de la voix par IA** en temps réel : original, guide, karaoké ou tout réglage intermédiaire.
- **Paroles** de LRCLIB, calées automatiquement sur la voix et colorées de gauche à droite ; langue et version au choix ; vous pouvez coller les vôtres (même sans minutage), les décaler ou les couper avec **Sous-titres**.
- **Duos** : des couleurs pour homme, femme et ensemble.
- **Justesse** : votre note face à la mélodie originale, avec environ trois secondes d’avance.
- **Son** : tonalité, vitesse, égaliseur, écho et réverbération ; micro et casque au choix.
- **Jeux** : devine la chanson (par langue, époque ou artiste, cinq choix et trois aides) et devine la note, sur téléphones et ordinateur ensemble.
- **Ambiance** : effets, sons, plein écran, images d’attente, applaudissements, messages et couleurs.
- **Image** : qualité au choix et amélioration des vidéos de basse qualité.

## Installation

1. Téléchargez depuis la page [Releases](https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest) : dmg pour macOS (`arm64` pour Apple silicon, `x64` pour Intel), `setup.exe` pour Windows, `AppImage` ou `deb` pour Linux.
2. macOS bloque la première ouverture : autorisez-la dans Réglages Système > Confidentialité et sécurité > Ouvrir quand même. Sous Windows, si SmartScreen apparaît, choisissez Informations complémentaires > Exécuter quand même.
3. Autorisez le micro et le réseau local (nécessaire pour les téléphones).
4. Utilisez un casque, sinon le micro capte la musique.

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

Réservé à l’étude personnelle, à l’enseignement et à la recherche. L’application n’est liée ni à YouTube, Google, KKBOX, LRCLIB, ni à une maison de disques. Vous êtes responsable des droits d’auteur, des conditions des sites utilisés et de toutes les conséquences d’un mauvais usage. Fournie en l’état, sans garantie. Le texte complet figure dans la page d’informations de l’application.

## Licence

[GNU General Public License v3](../LICENSE)
