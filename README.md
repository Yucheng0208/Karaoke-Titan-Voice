**English** | [繁體中文](docs/README.zh-TW.md) | [简体中文](docs/README.zh-CN.md) | [日本語](docs/README.ja.md) | [한국어](docs/README.ko.md) | [Español](docs/README.es.md) | [Français](docs/README.fr.md) | [Deutsch](docs/README.de.md) | [Português](docs/README.pt.md) | [Tiếng Việt](docs/README.vi.md)

<p align="center"><img src="src/ui/logo.png" width="180" alt="Singcerely"></p>

# KTV

An app for macOS, Windows and Linux that turns YouTube videos and your own songs into a karaoke room. It is a self-made project for
teaching and as an open-source example of combining web video, real-time audio and AI
vocal separation. YouTube songs stream inside the app; nothing is downloaded.

## Features

- **Songs**: search inside the app with official music videos first, or paste a link. Links to other sites open as a page, with the same effects where the site allows it.
- **Your own songs**: put MP3, MP4, M4A, WAV, FLAC and other files in the `Songs` folder of the KTV folder. They come first in searches, and a `.lrc` file of the same name holds the lyrics.
- **Phone requests**: scan the QR code, or type the address, then the four-digit PIN on the screen, to search, queue, reorder and skip. Without a shared Wi-Fi, connect the computer and the phones to one phone's hotspot. Ten wrong PINs lock a phone for 15 minutes unless the host unlocks it. Guests can also send greetings that float over the picture and set off effects.
- **AI vocal removal** in real time, with original, guide and karaoke modes or any amount in between
- **Lyrics** from [LRCLIB](https://lrclib.net), lined up automatically with the singing; choose the language (Traditional or Simplified Chinese, original or romanized) and the version, paste your own (plain text is timed automatically), or turn them off with **Captions**
- **Intonation**: your note against the original melody, with a "now" line and about three seconds of preview
- **Countdown dots** before the singing starts
- **Sound**: key, speed, equalizer, microphone tone, echo and reverb, and a choice of microphone and headphones
- **Duets**: male, female and joint lines in their own colours, filled from left to right as they are sung. Marks such as `男：` or `(Female)` in the lyrics are read, and you can set them by tapping lines
- **Phones as microphones**: sing through a phone's browser on the same Wi-Fi
- **Games**, apart from singing: guess the song (by language and decade, by singer, or from your own files; five choices, with three kinds of help) and guess the note. Phones and the computer play at the same time, and faster answers score more
- **Show**: party effects, full screen, warm-up videos or pictures, applause, scrolling messages, custom colours.
- **Picture**: choice of quality, and repair of low-quality video (sharpening, less noise and fewer blocks)
- **Ten languages**, following the system language

## Install

1. Download from the [Releases](https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest) page:
   - macOS: the dmg, `arm64` for Apple silicon, `x64` for Intel. Drag KTV to Applications.
   - Windows 10 or later (64-bit): `setup.exe`.
   - Linux (64-bit): the `AppImage`, or the `deb` for Debian and Ubuntu.
2. The app is not signed by a registered developer, so the system warns at the first launch. On macOS, allow it under
   System Settings > Privacy & Security > Open Anyway. On Windows, choose More info > Run anyway.
3. Allow the microphone and incoming network connections (for phones) when asked.

Use headphones, or the microphone will pick up the music.

## How to use

1. **Choose a song.** Type a title, a singer or a link in the box at the top and press **Search**. On a result, press **Add** to put it last in the queue or **Play next** to sing it next. The first song starts by itself.
2. **Request from a phone.** Scan the QR code at the bottom right and type the four-digit PIN below it. If a phone gets locked, click the QR code on the computer and press **Unlock**. Otherwise a click on the code shows it large for a few seconds.
3. **Sing.** Press **Microphone**, then choose **Original**, **Guide** or **Karaoke**. Change **Key** and **Speed** with − and +.
4. **Run the queue.** **Restart** starts the song again and **Skip** skips it. Under **Up next**, drag the grid button to reorder songs, or delete them.
5. **Lyrics.** Under **Lyrics**, shift them with **Lyrics timing**, paste your own, or tap lines to give them to the duet parts. The **Captions** button turns them on and off; **Lyrics language** and **Lyrics version** choose another script, language or source when the words are wrong.
6. **Sound.** Under **Sound**, choose the microphone and the headphones, and set volume, echo and reverb.
7. **Games.** Press **Games**, choose **Guess the song** or **Guess the note**, then **Start**. Phones join with the same QR code; **Leave game** goes back to singing.
8. **Mood.** **Effects** and **Applause** for the party, **Full screen** for the big picture.
9. **Settings.** **Settings** holds the language, video quality, scrolling messages and colours. **Open folder** there opens the folder for your own songs and pictures.

## Your folder

`KTV` in the videos folder (`~/Movies/KTV` on macOS):

| | |
|---|---|
| `Songs` | your own songs: MP3, MP4, M4A, WAV, FLAC and others; a `.lrc` file of the same name holds the lyrics |
| `Ads` | pictures or videos shown while a song is prepared |
| `marquee.txt` | scrolling messages, one per line |
| other pictures or videos | shown while nobody sings |

## In a browser, with Docker

1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) and start it.
2. Get the project:

   ```bash
   git clone https://github.com/Yucheng0208/Karaoke-Titan-Voice.git
   ```

   ```bash
   cd Karaoke-Titan-Voice
   ```

3. Create a text file named `.env` in that folder, with the address of your computer on the local network (macOS: System Settings > Wi-Fi > Details; Windows: `ipconfig`):

   ```text
   KTV_ADDRESS=192.168.1.23
   ```

4. Make the folder for your songs, then build and start. The first time takes a few minutes:

   ```bash
   mkdir KTV
   ```

   ```bash
   docker compose up -d --build
   ```

5. Open <http://localhost:8080> in Chrome or Edge and press the start button. Songs, advertisements and `marquee.txt` go in the `KTV` folder.

Stop:

```bash
docker compose down
```

Update to the newest version:

```bash
git pull
```

```bash
docker compose up -d --build
```

If something does not work, look at the messages:

```bash
docker compose logs
```

- Your own songs have everything the app has, AI vocal removal included.
- YouTube songs play in YouTube's own embedded player, with queue, lyrics, phones and games. Browsers do not let other pages at its sound, so there is no vocal removal, key change or melody for them; YouTube may show ads, and some videos do not allow embedding. The desktop app has none of these limits.
- The karaoke screen opens only on the computer itself. To open it from others, remove `127.0.0.1:` in `compose.yaml`, set `KTV_PASSWORD`, and use `https://<address>:8081`; the browser warns once about the self-made certificate.
- Without Docker: `npm install`, then `npm run web`.

## How it works

The page plays the song normally. Its sound is routed through an AudioWorklet that plays it
4.5 seconds late, which gives the [Spleeter](https://github.com/deezer/spleeter) model, run with
ONNX Runtime in a separate process, time to separate the vocal. The picture is held back by the
same amount. The early look at the vocal also drives the melody preview, the countdown and the
lyrics alignment. If the model cannot keep up, centre cancellation takes over.

| Path | Purpose |
|---|---|
| `src/main` | App logic: queue, search, lyrics, own songs, games, phone server |
| `src/preload/stage.js` | Runs in the song's page: sound routing, delayed picture, overlay |
| `src/dsp` | AudioWorklet: delay, vocal mix, key change, pitch detection |
| `src/ai` | Streaming vocal separation |
| `src/web` | Web version: stands in for Electron |
| `src/ui`, `src/remote` | App interface and phone page |

## Limits

- After starting or jumping in a song there is a 4.5 second wait.
- Backing vocals and strong vocal reverb may remain.
- The app depends on the layout of YouTube's pages, which may change.
- Instrumental versions have no vocal, so there is no melody preview, countdown or automatic lyrics alignment.

## Development

```bash
npm install
npm start                      # downloads the models (35 MB) once, then runs the app
npm test                       # DSP, separation, lyrics, queue and phone server tests
KTV_NO_AI=1 npm run test:app   # end-to-end test against a stand-in page (needs ffmpeg)
KTV_NO_AI=1 KTV_GAME=1 npm run test:app   # the guessing games
npm run test:app               # end-to-end test of the AI separation
npm run test:web               # end-to-end test of the web version (needs ffmpeg and playwright)
npm run dist                   # builds the installers for the system it runs on
```

## Disclaimer

For personal study, teaching and research only. The app is not affiliated with YouTube, Google,
KKBOX, LRCLIB or any record company. You are responsible for copyright, for the terms of the
sites you use, and for all consequences of misuse. Provided as is, without warranty. The full
text is on the app's About page.

The sounds are CC0 recordings: cheering from Freesound (138114 by snakebarney, 149465
by Clagnut, 221567 and 221568 by AlaskaRobotics), the rest from the npm packages
`game-sound-effects` (OpenGameArt) and `@fastmotion/sfx` (Wyzowl). The booing is synthesized;
the drum, cymbals and tambourine are played with the FluidR3 GM soundfont (MIT, Frank Wen).

Third-party components: Electron, ONNX Runtime and Spleeter (MIT), Font Awesome Free (icons
CC BY 4.0, fonts SIL OFL 1.1, code MIT), qrcode, pngjs, selfsigned and ws
(MIT), opencc-js (MIT and Apache-2.0).

## License

[GNU General Public License v3](LICENSE)
