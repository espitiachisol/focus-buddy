# Focus Buddy — notes for Claude Code

A calm, full-screen phone focus timer. Mochi, a watercolor hamster, sits on a cushion
reading under a green blanket while the user works. The phone is meant to be propped up
beside the user. Owner: Sol (frontend engineer; prefers Traditional Chinese, casual tone).

## Stack and commands
- Vite + React + TypeScript, no UI library. Lint: oxlint.
- `npm run dev -- --host` (test on phone over Wi-Fi), `npm run build`, `npm run lint`.
- Future: possibly wrap as an iOS app (Capacitor) and ship to the App Store.

## Product decisions (keep these unless Sol says otherwise)
- Minimal UI. Start screen: stats, duration presets, Start. Focus screen: only Mochi + countdown;
  tap reveals Pause / End (End needs two taps). Settings/other content never on the focus screen.
- All UI text in English.
- Portrait, full-bleed painting. No vignette or fading edges around the art.
- One animal only for now (the hamster).
- Mochi should feel like a real, slightly dim hamster: blank stare, long still pauses,
  small quick twitches, no human expressions. Mostly tiny movements, few big ones.
- Clips play at 8 fps for a hand-drawn feel.

## Clips (src/config/clips.ts)
- `idle`: weighted quiet loops (idle-main weight 6 is the default look).
- `events`: during focus, one plays after every idle clip (`IDLE_BETWEEN_EVENTS`, ~20 s on
  average), never the same twice in a row. Unbuffered events still play (phones may not preload).
- `breakStart`: plays once when a break begins.
- Every clip should begin and end on the key-art frame so clips crossfade (350 ms) cleanly.
  Clips that end off-pose: re-generate with first+last frame, or use `--boomerang` / `--trim`.
- New clip: `scripts/encode-clip.sh raw.mp4 <name> [--boomerang] [--trim N]` → add to clips.ts.
- Raw source videos and key art live one folder up (`~/Desktop/小倉鼠/`), not in the repo.
- Art/clips are AI-generated (Gemini image + Veo video) from the 9:16 key art.

## Code map
- `components/ClipPlayer.tsx` stacks all <video>s, rAF loop starts the next clip 350 ms before the end.
- `hooks/useCountdown.ts` wall-clock timer; `onDone` may return ms to chain focus → break.
- `hooks/useWakeLock.ts` keeps the screen on while running.
- `lib/storage.ts` localStorage stats (seeds, minutes today, last preset).
- `screens/HomeScreen.tsx`, `screens/FocusScreen.tsx` (remounted per session via `key`).

## Ideas not built yet
- More clips (stretch on breaks, nibbling a seed when fed).
- Spend sunflower seeds on things for Mochi's room.
- Ambient sounds. iOS packaging.
