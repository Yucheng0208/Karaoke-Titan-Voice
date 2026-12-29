[English](../README.md) | [繁體中文](README.zh-TW.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Français](README.fr.md) | **Deutsch** | [Português](README.pt.md) | [Tiếng Việt](README.vi.md)

# Singsationell (KTV)

Macht aus YouTube-Videos und eigenen Songs einen Karaoke-Raum, unter macOS, Windows und Linux. Ein selbst gebautes Projekt für den Unterricht und ein Open-Source-Beispiel, das Webvideo, Echtzeit-Audio und KI-Stimmtrennung verbindet. YouTube-Songs laufen in der App; nichts wird heruntergeladen.

## Funktionen

- **Songs**: Suche in der App. Zuerst eigene Dateien, dann offizielle Videos, dann der Rest. Auch Links lassen sich einfügen.
- **Wünsche vom Handy**: QR-Code scannen und die vierstellige PIN eingeben, um zu suchen, einzureihen, zu sortieren und zu überspringen. Ohne gemeinsames WLAN Computer und Handys mit dem Hotspot eines Handys verbinden. Zehn falsche PINs sperren ein Handy für 15 Minuten; am Computer lässt es sich entsperren. Handys senden auch Grüße, starten Effekte, zeigen das Video synchron und dienen als Mikrofon.
- **KI entfernt die Stimme** in Echtzeit: Original, Führung, Karaoke oder jede Stufe dazwischen.
- **Liedtexte** von LRCLIB, automatisch an den Gesang angepasst und von links nach rechts gefüllt; eigene Texte und Verschieben sind möglich.
- **Duette**: eigene Farben für Mann, Frau und beide.
- **Tonhöhe**: dein Ton neben der Originalmelodie, mit etwa drei Sekunden Vorschau.
- **Klang**: Tonart, Tempo, Equalizer, Echo und Hall; Mikrofon und Kopfhörer wählbar.
- **Spiele**: Song erraten (nach Sprache, Jahrzehnt oder Interpret, fünf Antworten und drei Hilfen) und Ton erraten, mit Handys und Computer zugleich.
- **Stimmung**: Effekte, Klänge, Vollbild, Pausenbilder, Applaus, Laufschrift und Farben.
- **Bild**: wählbare Qualität und Verbesserung schwacher Videos.

## Installation

1. Von der Releases-Seite laden: dmg für macOS (`arm64` für Apple silicon, `x64` für Intel), `setup.exe` für Windows, `AppImage` oder `deb` für Linux.
2. macOS blockiert den ersten Start: unter Systemeinstellungen > Datenschutz & Sicherheit > Dennoch öffnen erlauben. Unter Windows bei SmartScreen Weitere Informationen > Trotzdem ausführen wählen.
3. Mikrofon und lokales Netzwerk erlauben (für die Handys nötig).
4. Kopfhörer benutzen, sonst nimmt das Mikrofon die Musik auf.

## Dein Ordner

`KTV` im Video-Ordner (`~/Movies/KTV` unter macOS):

| | |
|---|---|
| `Songs` | eigene Songs (MP3, MP4, M4A, WAV, FLAC …); eine gleichnamige `.lrc`-Datei enthält den Text |
| `Ads` | Bilder oder Videos, während ein Song vorbereitet wird |
| `marquee.txt` | Laufschrift, eine Nachricht pro Zeile |
| andere Bilder oder Videos | Pausenbild |

## Im Browser, mit Docker

Dieses Projekt herunterladen und `192.168.1.23` durch die lokale IP-Adresse des Computers ersetzen:

```bash
mkdir -p KTV
```

```bash
KTV_ADDRESS=192.168.1.23 docker compose up -d --build
```

Dann <http://localhost:8080> in Chrome oder Edge öffnen. Songs, Werbung und `marquee.txt` kommen in den Ordner `KTV` neben `compose.yaml`.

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

Nur für privates Lernen, Unterricht und Forschung. Die App steht in keiner Verbindung zu YouTube, Google, KKBOX, LRCLIB oder einer Plattenfirma. Für Urheberrecht, Nutzungsbedingungen der verwendeten Seiten und alle Folgen von Missbrauch bist du selbst verantwortlich. Bereitgestellt wie besehen, ohne Gewähr. Der vollständige Text steht auf der Info-Seite der App.
