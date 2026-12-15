# mirror-harbor

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/LilFannn/mirror-harbor/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/LilFannn/mirror-harbor/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Mirror Harbor** — a spot-the-difference game for make.fun's [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400) bounty. Two near-identical pictures sit side by side; a handful of details have quietly changed. Find them all before the clock runs out.

Four hand-painted scenes, every pixel drawn in canvas code:

1. **Mirror Harbor** — dusk on the water: lighthouse stripes, a striped sail, a cat on the dock (8 differences, 3:00)
2. **Alpine Village** — snowy morning: a clock that lies, chimney smoke, a snowman's scarf (8 differences, 3:00)
3. **Desert Market** — noon at the stalls: awning colours, a camel's saddle blanket, lanterns (9 differences, 3:30)
4. **Forest Shrine** — night of fireflies: moon phase, an owl, a fox, a jumping fish (9 differences, 3:30)

How it plays:

- **Click either picture** where they differ — found spots get a green ring and a check on both pictures, and the big counter always shows how many remain.
- **Wrong clicks cost 5 seconds** and break your streak; streaks pay bonus points.
- **Three hints** per scene ring one hiding difference in amber (for −100 points).
- Finish for a **star rating** (speed, mistakes and hints all count), saved between visits with your best score. Run out of time and the game reveals what was still hiding.

Controls: mouse click to mark · H hint · P pause · R restart · arrows + Enter move a keyboard crosshair · Tab switches picture · M mute.

All art is drawn in canvas code, all sound is WebAudio — no assets, no network, no build step.

## Run it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server --directory game
# then open http://localhost:8000
```

Hand-in check (Node 22.18+):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
