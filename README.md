# Memory Match

A small memory card game that runs entirely in the browser. Flip two cards
at a time and match every pair in as few moves as you can.

No build step, no dependencies, no account — it works offline and from a
plain `file://` path.

## How to run

Open `index.html` in any modern browser.

## How to play

- Three levels: Easy (6 pairs), Normal (8 pairs), Hard (12 pairs)
- Click / tap a card to flip it, or Tab to it and press Enter or Space
- A miss flips both cards back after a short pause; a match stays face up
- Moves, pairs found and time are tracked live, and your best result
  (fewest moves, then fastest time) per level is kept in `localStorage`
- Finish for a grade from S (near-perfect memory) to D

## Files

- `index.html` — page and HUD
- `style.css` — all styling
- `game-logic.js` — deck, rules and grading; pure logic, no DOM
- `game.js` — browser wiring: rendering, timer, best scores
- `test/game-logic.test.js` — unit tests for the logic

## Tests

```sh
node --test test/game-logic.test.js
```

## License

MIT — see `LICENSE`.
