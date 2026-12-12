"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { Game, createDeck, shuffle, LEVELS } = require("../game-logic.js");

// Seeded rng so decks are reproducible.
function rng(seed) { let s = seed; return () => { s = (s * 1103515245 + 12345) % 2 ** 31; return s / 2 ** 31; }; }

test("deck has exactly two of each symbol", () => {
  for (const { pairs } of Object.values(LEVELS)) {
    const deck = createDeck(pairs, rng(42));
    assert.equal(deck.length, pairs * 2);
    const counts = {};
    for (const c of deck) counts[c.symbol] = (counts[c.symbol] || 0) + 1;
    assert.deepEqual(Object.values(counts), Array(pairs).fill(2));
  }
});

test("deck rejects out-of-range pair counts", () => {
  assert.throws(() => createDeck(0), RangeError);
  assert.throws(() => createDeck(99), RangeError);
});

test("shuffle is a permutation and deterministic with a seeded rng", () => {
  const a = shuffle([1, 2, 3, 4, 5], rng(7));
  assert.deepEqual(a.slice().sort(), [1, 2, 3, 4, 5]);
  assert.deepEqual(a, shuffle([1, 2, 3, 4, 5], rng(7)));
});

test("matching a pair counts one move and keeps cards up", () => {
  const g = new Game("easy", rng(1));
  const bySymbol = {};
  g.cards.forEach((c) => (bySymbol[c.symbol] ||= []).push(c.id));
  const [a, b] = Object.values(bySymbol)[0];
  assert.equal(g.flip(a, 1000).result, "first");
  assert.equal(g.flip(b, 1100).result, "match");
  assert.equal(g.moves, 1);
  assert.equal(g.matchedPairs, 1);
  assert.ok(g.cards[a].matched && g.cards[b].matched);
});

test("a miss counts a move, blocks a third flip, and closes cleanly", () => {
  const g = new Game("normal", rng(2));
  const a = g.cards[0];
  const b = g.cards.find((c) => c.symbol !== a.symbol);
  const c = g.cards.find((x) => x.id !== a.id && x.id !== b.id);
  g.flip(a.id, 0);
  assert.equal(g.flip(b.id, 10).result, "miss");
  assert.equal(g.flip(c.id, 20).result, "ignored");
  g.closeMiss();
  assert.ok(!g.cards[a.id].faceUp && !g.cards[b.id].faceUp);
  assert.equal(g.flip(c.id, 30).result, "first");
});

test("flipping the same or a matched card is ignored", () => {
  const g = new Game("easy", rng(3));
  assert.equal(g.flip(0, 0).result, "first");
  assert.equal(g.flip(0, 1).result, "ignored");
  assert.equal(g.flip(999, 1).result, "ignored");
});

test("a perfect game wins with grade S and a frozen clock", () => {
  const g = new Game("easy", rng(4));
  const bySymbol = {};
  g.cards.forEach((c) => (bySymbol[c.symbol] ||= []).push(c.id));
  let last;
  Object.values(bySymbol).forEach(([a, b], i) => { g.flip(a, i * 100); last = g.flip(b, i * 100 + 50); });
  assert.equal(last.result, "won");
  assert.equal(g.moves, g.pairs);
  assert.equal(g.grade(), "S");
  assert.equal(g.elapsedMs(999999), g.finishedAt - g.startedAt);
  assert.equal(g.flip(0, 999999).result, "ignored");
});

test("unknown level throws", () => assert.throws(() => new Game("impossible"), RangeError));
