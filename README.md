# Focus Buddy

A calm focus timer for your phone. Prop it up beside you and Mochi, a watercolor hamster,
sits on a cushion reading under a blanket while you work. Press start and the screen shows
only Mochi and a countdown.

- Full-screen, portrait-first, almost no UI
- Mochi is a set of short hand-painted video clips at 8 fps: quiet idle loops most of the time,
  with a small moment (a yawn, a page turn, a sleepy blink) mixed in every 18–38 seconds
- Focus → break → back to start; each finished focus session earns a sunflower seed
- Keeps the screen awake while the timer runs (where the browser allows it)

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the build
```

To try it on your phone, run `npm run dev -- --host` and open the Network URL on a phone
connected to the same Wi-Fi.

## Project layout

```
public/
  clips/              Mochi's video clips (8 fps, no audio)
  poster.webp         first frame, shown before the video loads
src/
  config/
    clips.ts          which clips exist, idle weights, event timing
    durations.ts      focus / break presets
  components/
    ClipPlayer.tsx    stacks the clips and crossfades between them
  screens/
    HomeScreen.tsx    duration picker + start
    FocusScreen.tsx   Mochi + countdown, tap for pause / end
  hooks/
    useCountdown.ts   wall-clock timer (survives throttled tabs)
    useWakeLock.ts    keep the screen on
  lib/                storage, chime, formatting, fullscreen
scripts/
  encode-clip.sh      raw video → app clip
```

## Adding a clip

1. Generate the video from the key art, using it as both the first and the last frame,
   so the clip ends where it starts.
2. Encode it:

   ```bash
   scripts/encode-clip.sh path/to/raw.mp4 event-stretch
   # motions that go and come back (eyes closing, head turning) can use --boomerang
   # a clip with a bad ending can be cut with --trim 7.5
   ```

3. Add the name to `src/config/clips.ts`, under `idle` (with a weight) or `events`.

Requires `ffmpeg` (`brew install ffmpeg`).

## Clip list

| File | Type | Source |
| --- | --- | --- |
| idle-main | idle, weight 6 | 待機1 |
| idle-doze | idle, weight 2 | 待機2 閉眼偷睡 (boomerang) |
| idle-blink | idle, weight 2 | 待機3 小扎眼 |
| event-yawn | event | 小事件1 打哈欠 |
| event-page-turn | event | 小事件2 翻書 |
| event-look-away | event | 小事件3 分心轉頭 |
| event-nose-itch | event | 小事件4 鼻子癢扎眼 |
| event-slow-blink | event | 小事件5 慢慢閉眼 |
| break-book-down | break start | 休息時間 放回書 |

Artwork and clips are AI-generated drafts.

## Ideas

- More clips: stretching on breaks, nibbling a seed when fed
- Spend sunflower seeds on things for Mochi's room
- Ambient sounds (rain, café)
- Wrap as an iOS app with Capacitor
