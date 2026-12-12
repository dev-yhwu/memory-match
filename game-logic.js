"use strict";
// Pure game logic for Memory Match — no DOM, so it can be unit-tested in Node
// and reused in the browser (loaded as a plain script, exposes window.MemoryMatch).

const SYMBOLS = ["●", "▲", "■", "◆", "★", "✚", "⬟", "⬢", "♥", "♠", "♣", "☀", "☾", "⚑", "✿", "⚡", "♞", "⚓"];

const LEVELS = {
  easy: { pairs: 6, cols: 4 },
  normal: { pairs: 8, cols: 4 },
  hard: { pairs: 12, cols: 6 },
};

// Deterministic shuffle when a rng is supplied (tests); Math.random otherwise.
function shuffle(arr, rng) {
  const rand = rng || Math.random;
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function createDeck(pairs, rng) {
  if (!Number.isInteger(pairs) || pairs < 1 || pairs > SYMBOLS.length) {
    throw new RangeError(`pairs must be 1..${SYMBOLS.length}`);
  }
  const picked = SYMBOLS.slice(0, pairs);
  return shuffle(picked.concat(picked), rng).map((symbol, id) => ({
    id, symbol, faceUp: false, matched: false,
  }));
}

class Game {
  constructor(level = "normal", rng) {
    if (!LEVELS[level]) throw new RangeError(`unknown level: ${level}`);
    this.level = level;
    this.cards = createDeck(LEVELS[level].pairs, rng);
    this.moves = 0;
    this.matchedPairs = 0;
    this.open = []; // ids currently face up, unmatched (0, 1 or 2)
    this.startedAt = null;
    this.finishedAt = null;
  }
  get pairs() { return LEVELS[this.level].pairs; }
  get won() { return this.matchedPairs === this.pairs; }

  // Flip a card. Returns {result: "first"|"match"|"miss"|"ignored"|"won", ...}
  flip(id, now = Date.now()) {
    const card = this.cards[id];
    if (!card || card.faceUp || card.matched || this.open.length === 2 || this.won) {
      return { result: "ignored" };
    }
    if (this.startedAt === null) this.startedAt = now;
    card.faceUp = true;
    this.open.push(id);
    if (this.open.length === 1) return { result: "first", id };
    this.moves++;
    const [a, b] = this.open.map((i) => this.cards[i]);
    if (a.symbol === b.symbol) {
      a.matched = b.matched = true;
      this.open = [];
      this.matchedPairs++;
      if (this.won) { this.finishedAt = now; return { result: "won", moves: this.moves }; }
      return { result: "match", ids: [a.id, b.id] };
    }
    return { result: "miss", ids: [a.id, b.id] };
  }

  // Turn the two missed cards back down (called after a short delay in the UI).
  closeMiss() {
    for (const id of this.open) this.cards[id].faceUp = false;
    this.open = [];
  }

  elapsedMs(now = Date.now()) {
    if (this.startedAt === null) return 0;
    return (this.finishedAt ?? now) - this.startedAt;
  }

  // Fewer moves is better; perfect play is `pairs` moves.
  grade() {
    if (!this.won) return null;
    const ratio = this.moves / this.pairs;
    if (ratio <= 1.5) return "S";
    if (ratio <= 2) return "A";
    if (ratio <= 2.75) return "B";
    if (ratio <= 3.5) return "C";
    return "D";
  }
}

const api = { SYMBOLS, LEVELS, shuffle, createDeck, Game };
if (typeof module !== "undefined" && module.exports) module.exports = api;
if (typeof window !== "undefined") window.MemoryMatch = api;
