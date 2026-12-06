# BLACKWATER WATCH

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/yuumu2/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/yuumu2/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

[View the competition on make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

You are Keeper Maren. Three ships are drifting toward the reef, the fog bell has been sabotaged, and someone in the station knows who cut it. You have twelve tide-turns to bring the ships in, restore the bell, and make your case.

## Play

Run `node serve.ts` with Node 22.18+ and open http://127.0.0.1:8080. The game runs from static files and plays offline.

- Choose LOOK, USE, TALK, or ECHO, then click a target. The number keys **1–4** select the verbs. Doors and ladders always move you between rooms.
- Click an inventory object to select it. Click a second compatible object to combine them.
- ECHO records at a sound source and plays the current recording elsewhere. Click the waveform or press **R** to cycle recordings. The bell and helmet can record and broadcast through the Horn together. Shift-click a source to record locally.
- Click **CENSUS** or press **C** for ship signals, oil flares, and accusations. **Esc** returns to the room.
- Right-click a winch, firebox, or strongbox to spend oil, or hover over it and press **O**. Each flask left at dawn scores 50 points.

Successful world actions move the tide. Inspecting, talking, navigating, picking up loose items, and assembling items are free.

The cellar floods at tide four if the pump is idle. Check the Census as the ships approach the reef. At tide eight the fog thickens unless the bell is restored or the firebox has burned oil.

## Repository

| Path | Purpose |
| --- | --- |
| `game/index.html` and `game/src/main.js` | Static canvas entry and rendering loop |
| `game/src/{state,score,tide,echo,inventory,puzzles,input}.js` | Rules, recording and playback, puzzle replay, and input |
| `game/src/data/` | Rooms, character memory, and fleet |
| `game/src/render/` | Painted scenes, sprites, instrument HUD, census, and debrief |
| `serve.ts`, `shots.json`, `screenshots/` | Local server, Chromium capture, and four game frames |
| `main.ts` | Deterministic replay check and make.fun dossier packaging |

Run `node main.ts --replay` to verify the full watch. Run `CHROMIUM=/path/to/chromium node serve.ts --capture` to capture the four frames, then `MAKEFUN_OUTPUT_DIR=/tmp/blackwater-output node main.ts` to build the hand-in.
