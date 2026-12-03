# last-letter-ladder

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/qx2314-sys/last-letter-ladder/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/qx2314-sys/last-letter-ladder/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Last-Letter Ladder — climb the word chain. Every word must start with the last letter of the one before it, **and be longer than it**. Three lives, a 20-second clock per turn, a cursed letter every third rung, a golden letter worth +25 every rung, and a summit when no word in the dictionary can continue the chain. A daily challenge gives everyone the same start word each day. A browser game: no install, no network, keyboard and mouse.

## How to play

1. A start word is given — e.g. ORANGE. Your first word starts with its last letter, **E**.
2. **Longer every time** — each new word must be LONGER than the last. 6 → 8 → 9 → 10…
3. **Real words only** — a 9,364-word dictionary decides. No repeats.
4. **Beat the clock** — 20 seconds a turn; a good climb adds +3s. A wrong word or a timeout costs a life. Three lives.
5. **Watch the twists** — every 3rd rung a cursed letter appears (your word must not hold it); every rung has a golden letter worth +25.
6. **The summit** — when no word can continue the chain, you reach the summit: +200 and the climb is complete.

Example climb: ORANGE → **ELEPHANT** → **TELESCOPE** → **EXPERIENCE** → **ELECTRICITY** → …

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html`. Everything the game loads lives under `game/`; it makes no network request. Screenshots of the game are in `screenshots/` (the first by name is the cover); `shots.json` maps each one to the `?shot=` scene that staged it through the real game logic.

## Layout

- `game/index.html` — the page skeleton (title, ladder, play panel, overlays)
- `game/src/style.css` — the paper-and-ink look
- `game/src/main.js` — bootstrap (`?shot=` scenes included)
- `game/src/game.js` — the rules as pure state: chain, lives, clock, scoring, summit
- `game/src/config.js` — tuning, start words, cursed/golden letter pools
- `game/src/words.js` — the 9,364-word dictionary (public-domain frequency list + hand-curated supplements)
- `game/src/random.js` — seeded random (daily challenge, staged scenes)
- `game/src/render.js` — state → DOM (ladder tiles, requirement card, timer, feedback)
- `game/src/input.js` — keyboard/mouse wiring and the turn clock
- `game/src/shots.js` — the four staged screenshot scenes, played through the real rules
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged from the kit

---

<sub>Entered on [make.fun](https://make.fun/?ref=fgckatac&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
