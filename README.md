# KTV

A macOS app that turns YouTube videos into a karaoke room. Videos stream from
YouTube inside the app; nothing is downloaded, and ads play as usual.

## Features

- Search YouTube or paste a link; clicking a result queues the song while the current one keeps playing
- Song queue: play next, remove, skip, restart; the queue is kept between launches
- Vocals: original, guide vocal, or instrumental (real-time vocal removal)
- Left / right channel pick, for karaoke videos with the vocal on one side
- Key ±12 semitones and speed 50–150%, reset for each song
- Microphone with echo and reverb
- Live intonation strip while the microphone is on: your note, and whether it is in tune, high or low
- Full-screen stage (Esc to leave)

## Install

1. Open the latest **Build** run under the repository's Actions tab and download `KTV-dmg`.
2. Open the `arm64` dmg on Apple silicon, or `x64` on Intel, and drag KTV to Applications.
3. The app is not notarized by Apple, so macOS blocks the first launch. Allow it under
   System Settings > Privacy & Security > Open Anyway.

Use headphones, or keep the microphone away from the speakers, to avoid feedback.

## Limits

- Vocal removal cancels sound panned to the centre. It works best on studio stereo mixes;
  mono videos lose most of the music, and vocal reverb or wide harmonies remain audible.
  Searching for an instrumental version gives the best result.
- The reference melody is estimated from the video's centre channel. When none is clear, as in most
  instrumental videos, your note is compared with the nearest semitone instead. A lead instrument
  in the centre can be mistaken for the vocal. Octaves are ignored. Use headphones, or the
  microphone will pick up the music.
- The app depends on the layout of YouTube's watch page, which may change.

## Development

```bash
npm install
npm start          # run the app
npm test           # DSP and queue tests
npm run test:app   # end-to-end test against a stand-in page (needs ffmpeg)
npm run dist       # build the dmg files (macOS only)
```
