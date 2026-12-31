<p align="center"><img src="images/banner.svg" width="100%" alt="Karaoke Titan Voice"></p>

<h1 align="center">Singsationell (KTV)</h1>

<p align="center"><b>Aus YouTube und deinen Songs wird ein Karaokeraum</b></p>

<p align="center">
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest"><img src="images/badges/download.svg" height="34" alt="Download"></a>
  <a href="https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest"><img src="images/badges/platforms.svg" height="34" alt="macOS, Windows, Linux"></a>
  <a href="#im-browser-mit-docker"><img src="images/badges/docker.svg" height="34" alt="Docker"></a>
  <a href="../LICENSE"><img src="images/badges/license.svg" height="34" alt="GPL v3"></a>
</p>

<p align="center"><a href="#funktionen">Funktionen</a> · <a href="#installation">Installation</a> · <a href="#bedienung">Bedienung</a> · <a href="#im-browser-mit-docker">Im Browser, mit Docker</a> · <a href="#haftungsausschluss">Haftungsausschluss</a></p>

<p align="center">
  <a href="../README.md"><img src="images/languages/en.svg" width="150" alt="English: Singcerely"></a>
  <a href="README.zh-TW.md"><img src="images/languages/zh-TW.svg" width="150" alt="繁體中文: 歌神上聲"></a>
  <a href="README.zh-CN.md"><img src="images/languages/zh-CN.svg" width="150" alt="简体中文: 麦霸天下"></a>
  <a href="README.ja.md"><img src="images/languages/ja.svg" width="150" alt="日本語: 歌らオケ"></a>
  <a href="README.ko.md"><img src="images/languages/ko.svg" width="150" alt="한국어: 노래방구석"></a>
  <br>
  <a href="README.es.md"><img src="images/languages/es.svg" width="150" alt="Español: Encantados"></a>
  <a href="README.fr.md"><img src="images/languages/fr.svg" width="150" alt="Français: EnChanté"></a>
  <a href="README.de.md"><img src="images/languages/de-on.svg" width="150" alt="Deutsch: Singsationell"></a>
  <a href="README.pt.md"><img src="images/languages/pt.svg" width="150" alt="Português: Cantástico"></a>
  <a href="README.vi.md"><img src="images/languages/vi.svg" width="150" alt="Tiếng Việt: Hay Hát"></a>
</p>

---

Macht aus YouTube-Videos und eigenen Songs einen Karaoke-Raum, unter macOS, Windows und Linux. Ein selbst gebautes Projekt für den Unterricht und ein Open-Source-Beispiel, das Webvideo, Echtzeit-Audio und KI-Stimmtrennung verbindet. YouTube-Songs laufen in der App; nichts wird heruntergeladen.

<table>
<tr>
<td width="41%"><img src="images/preparing.png" alt="Warteschirm mit QR-Code"></td>
<td width="41%"><img src="images/game.png" alt="Song erraten"></td>
<td width="18%"><img src="images/phone.png" alt="Effekte vom Handy"></td>
</tr>
<tr>
<td align="center"><sub>Warteschirm mit QR-Code</sub></td>
<td align="center"><sub>Song erraten</sub></td>
<td align="center"><sub>Effekte vom Handy</sub></td>
</tr>
</table>

## Funktionen

<table>
<tr>
<td width="50%" valign="top"><img src="images/icons/magnifying-glass.svg" width="24" height="24" alt=""> <b>Songs</b><br>Suche in der App. Zuerst eigene Dateien, dann offizielle Videos, dann der Rest. Auch Links lassen sich einfügen.</td>
<td width="50%" valign="top"><img src="images/icons/mobile-screen.svg" width="24" height="24" alt=""> <b>Wünsche vom Handy</b><br>QR-Code scannen und die vierstellige PIN eingeben, um zu suchen, einzureihen, zu sortieren und zu überspringen. Ohne gemeinsames WLAN Computer und Handys mit dem Hotspot eines Handys verbinden. Zehn falsche PINs sperren ein Handy für 15 Minuten; am Computer lässt es sich entsperren. Handys senden auch Grüße, starten Effekte, dienen als Mikrofon.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/wand-magic-sparkles.svg" width="24" height="24" alt=""> <b>KI entfernt die Stimme</b><br>In Echtzeit: Original, Führung, Karaoke oder jede Stufe dazwischen.</td>
<td width="50%" valign="top"><img src="images/icons/closed-captioning.svg" width="24" height="24" alt=""> <b>Liedtexte</b><br>Von LRCLIB, automatisch an den Gesang angepasst und von links nach rechts gefüllt; Sprache und Version sind wählbar, eigene Texte (auch ohne Zeiten) und Verschieben möglich, <b>Untertitel</b> schaltet sie ein und aus.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/user-group.svg" width="24" height="24" alt=""> <b>Duette</b><br>Eigene Farben für Mann, Frau und beide.</td>
<td width="50%" valign="top"><img src="images/icons/music.svg" width="24" height="24" alt=""> <b>Tonhöhe</b><br>Dein Ton neben der Originalmelodie, mit etwa drei Sekunden Vorschau.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/sliders.svg" width="24" height="24" alt=""> <b>Klang</b><br>Tonart, Tempo, Equalizer, Echo und Hall; Mikrofon und Kopfhörer wählbar.</td>
<td width="50%" valign="top"><img src="images/icons/gamepad.svg" width="24" height="24" alt=""> <b>Spiele</b><br>Song erraten (nach Sprache, Jahrzehnt oder Interpret, fünf Antworten und drei Hilfen) und Ton erraten, mit Handys und Computer zugleich.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="images/icons/champagne-glasses.svg" width="24" height="24" alt=""> <b>Stimmung</b><br>Effekte, Klänge, Vollbild, Pausenbilder, Applaus, Laufschrift und Farben.</td>
<td width="50%" valign="top"><img src="images/icons/film.svg" width="24" height="24" alt=""> <b>Bild</b><br>Wählbare Qualität und Verbesserung schwacher Videos.</td>
</tr>
</table>

## Installation

1. Von der [Releases](https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest)-Seite laden: dmg für macOS (`arm64` für Apple silicon, `x64` für Intel), `setup.exe` für Windows, `AppImage` oder `deb` für Linux.
2. macOS blockiert den ersten Start: unter Systemeinstellungen > Datenschutz & Sicherheit > Dennoch öffnen erlauben. Unter Windows bei SmartScreen Weitere Informationen > Trotzdem ausführen wählen.
3. Mikrofon und lokales Netzwerk erlauben (für die Handys nötig).

> [!TIP]
> Kopfhörer benutzen, sonst nimmt das Mikrofon die Musik auf.

## Bedienung

1. **Song wählen.** Titel, Interpret oder Link oben eingeben und **Suchen** drücken. Bei einem Treffer setzt **Hinzufügen** den Song ans Ende, **Als Nächstes** direkt als nächsten. Der erste Song startet von selbst.
2. **Vom Handy wünschen.** Den QR-Code unten rechts scannen und die vierstellige PIN darunter eingeben. Ist ein Handy gesperrt, am Computer auf den QR-Code klicken und **Entsperren** drücken. Sonst zeigt ein Klick den Code einige Sekunden lang groß.
3. **Singen.** **Mikrofon** einschalten, dann **Original**, **Begleitstimme** oder **Karaoke** wählen. **Tonart** und **Tempo** mit − und + ändern.
4. **Reihenfolge.** **Neustart** beginnt von vorn, **Weiter** springt zum nächsten Song. Unter **Warteliste** die Rastertaste ziehen, um umzusortieren, oder Songs löschen.
5. **Text.** Unter **Songtext** mit **Timing des Textes** verschieben, eigenen Text einfügen oder Zeilen antippen, um sie im Duett aufzuteilen. **Untertitel** blendet ihn ein und aus; passt er nicht, **Sprache des Songtexts** oder **Version des Songtexts** ändern.
6. **Klang.** Unter **Klang** Mikrofon und Kopfhörer wählen sowie Lautstärke, Echo und Hall einstellen.
7. **Spiele.** **Spiele** drücken, **Song erraten** oder **Ton erraten** wählen, dann **Starten**. Handys machen über denselben QR-Code mit; **Spiel verlassen** führt zurück zum Singen.
8. **Stimmung.** **Stimmung** und **Applaus** für die Party, **Vollbild** für das große Bild.
9. **Einstellungen.** Unter **Einstellungen** stehen Sprache, Videoqualität, Laufschrift und Farben. **Ordner öffnen** öffnet den Ordner für eigene Songs und Bilder.

## Dein Ordner

`KTV` im Video-Ordner (`~/Movies/KTV` unter macOS):

| | |
|---|---|
| `Songs` | eigene Songs (MP3, MP4, M4A, WAV, FLAC …); eine gleichnamige `.lrc`-Datei enthält den Text |
| `Ads` | Bilder oder Videos, während ein Song vorbereitet wird |
| `marquee.txt` | Laufschrift, eine Nachricht pro Zeile |
| andere Bilder oder Videos | Pausenbild |

## Im Browser, mit Docker

1. [Docker Desktop](https://www.docker.com/products/docker-desktop/) installieren und starten.
2. Das Projekt herunterladen:

   ```bash
   git clone https://github.com/Yucheng0208/Karaoke-Titan-Voice.git
   ```

   ```bash
   cd Karaoke-Titan-Voice
   ```

3. In diesem Ordner eine Textdatei namens `.env` mit der lokalen IP-Adresse des Computers anlegen (macOS: Systemeinstellungen > WLAN > Details; Windows: `ipconfig`):

   ```text
   KTV_ADDRESS=192.168.1.23
   ```

4. Den Ordner für Songs anlegen, dann bauen und starten. Beim ersten Mal dauert es einige Minuten:

   ```bash
   mkdir KTV
   ```

   ```bash
   docker compose up -d --build
   ```

5. <http://localhost:8080> in Chrome oder Edge öffnen und auf Starten drücken. Songs, Werbung und `marquee.txt` kommen in den Ordner `KTV`.

Beenden:

```bash
docker compose down
```

Auf die neueste Version aktualisieren:

```bash
git pull
```

```bash
docker compose up -d --build
```

Bei Problemen die Meldungen ansehen:

```bash
docker compose logs
```

- Eigene Songs: alles wie in der App, auch die KI-Stimmentfernung.
- YouTube-Songs laufen im eingebetteten YouTube-Player, mit Warteschlange, Text, Handys und Spielen. Browser geben den Ton nicht frei, daher gibt es keine Stimmentfernung, Tonartänderung oder Tonhöhenlinie. Werbung ist möglich, und manche Videos erlauben kein Einbetten. Die Desktop-App hat diese Grenzen nicht.
- Der Karaoke-Bildschirm öffnet sich nur auf dem Computer selbst. Für andere Computer `127.0.0.1:` in `compose.yaml` entfernen, `KTV_PASSWORD` setzen und `https://<IP>:8081` öffnen; wegen des selbst erstellten Zertifikats warnt der Browser einmal.

## Grenzen

- Nach Start oder Sprung dauert es 4,5 Sekunden.
- Chor und starker Hall können bleiben.
- Die App hängt vom Aufbau der YouTube-Seiten ab, der sich ändern kann.
- Instrumentalversionen haben keine Stimme, daher keine Melodievorschau, kein Einzählen und keine automatische Textanpassung.

Funktionsweise und Entwicklung: [englische Fassung](../README.md#how-it-works).

## Haftungsausschluss

> [!IMPORTANT]
> Nur für privates Lernen, Unterricht und Forschung. Die App steht in keiner Verbindung zu YouTube, Google, KKBOX, LRCLIB oder einer Plattenfirma. Für Urheberrecht, Nutzungsbedingungen der verwendeten Seiten und alle Folgen von Missbrauch bist du selbst verantwortlich. Bereitgestellt wie besehen, ohne Gewähr. Der vollständige Text steht auf der Info-Seite der App.

## Lizenz

[GNU General Public License v3](../LICENSE)
