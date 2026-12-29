[English](../README.md) | [繁體中文](README.zh-TW.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | **Français** | [Deutsch](README.de.md) | [Português](README.pt.md) | [Tiếng Việt](README.vi.md)

# EnChanté (KTV)

Transforme les vidéos YouTube et vos propres chansons en salle de karaoké, sous macOS, Windows et Linux. C’est un projet personnel destiné à l’enseignement et un exemple open source mêlant vidéo web, audio en temps réel et séparation de la voix par IA. Les chansons YouTube sont lues dans l’application ; rien n’est téléchargé.

## Fonctions

- **Chansons** : recherche dans l’application. Vos fichiers d’abord, puis les clips officiels, puis le reste. Vous pouvez aussi coller un lien.
- **Demandes par téléphone** : scannez le QR code et saisissez le code PIN à quatre chiffres pour chercher, ajouter, réordonner et passer des chansons. Sans Wi-Fi commun, connectez l’ordinateur et les téléphones au partage de connexion d’un téléphone. Dix codes erronés bloquent le téléphone 15 minutes ; l’ordinateur peut le débloquer. Le téléphone envoie aussi des messages, lance des effets, affiche le clip synchronisé et sert de micro.
- **Suppression de la voix par IA** en temps réel : original, guide, karaoké ou tout réglage intermédiaire.
- **Paroles** de LRCLIB, calées automatiquement sur la voix et colorées de gauche à droite ; vous pouvez coller les vôtres ou les décaler.
- **Duos** : des couleurs pour homme, femme et ensemble.
- **Justesse** : votre note face à la mélodie originale, avec environ trois secondes d’avance.
- **Son** : tonalité, vitesse, égaliseur, écho et réverbération ; micro et casque au choix.
- **Jeux** : devine la chanson (par langue, époque ou artiste, cinq choix et trois aides) et devine la note, sur téléphones et ordinateur ensemble.
- **Ambiance** : effets, sons, plein écran, images d’attente, applaudissements, messages et couleurs.
- **Image** : qualité au choix et amélioration des vidéos de basse qualité.

## Installation

1. Téléchargez depuis la page Releases : dmg pour macOS (`arm64` pour Apple silicon, `x64` pour Intel), `setup.exe` pour Windows, `AppImage` ou `deb` pour Linux.
2. macOS bloque la première ouverture : autorisez-la dans Réglages Système > Confidentialité et sécurité > Ouvrir quand même. Sous Windows, si SmartScreen apparaît, choisissez Informations complémentaires > Exécuter quand même.
3. Autorisez le micro et le réseau local (nécessaire pour les téléphones).
4. Utilisez un casque, sinon le micro capte la musique.

## Votre dossier

`KTV` dans le dossier des vidéos (`~/Movies/KTV` sous macOS) :

| | |
|---|---|
| `Songs` | vos chansons (MP3, MP4, M4A, WAV, FLAC…) ; un `.lrc` du même nom contient les paroles |
| `Ads` | images ou vidéos affichées pendant la préparation d’une chanson |
| `marquee.txt` | messages défilants, un par ligne |
| autres images ou vidéos | écran d’attente |

## Dans le navigateur, avec Docker

Récupérez ce projet et remplacez `192.168.1.23` par l’adresse IP locale de votre ordinateur :

```bash
mkdir -p KTV
```

```bash
KTV_ADDRESS=192.168.1.23 docker compose up -d --build
```

Ouvrez <http://localhost:8080> dans Chrome ou Edge. Les chansons, les publicités et `marquee.txt` vont dans le dossier `KTV`, à côté de `compose.yaml`.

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
