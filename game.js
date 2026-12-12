"use strict";
const { Game, LEVELS } = window.MemoryMatch;
const $ = (id) => document.getElementById(id);
const board = $("board");
let game, timer = null, lock = false;

const fmt = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
const bestKey = (level) => `memory-match-best-${level}`;

function renderBest() {
  const raw = localStorage.getItem(bestKey(game.level));
  $("best").textContent = raw ? `${JSON.parse(raw).moves} moves · ${fmt(JSON.parse(raw).ms)}` : "—";
}
function renderStats() {
  $("moves").textContent = game.moves;
  $("pairs").textContent = `${game.matchedPairs} / ${game.pairs}`;
  $("time").textContent = fmt(game.elapsedMs());
}
function renderCard(card) {
  const el = board.children[card.id];
  el.textContent = card.faceUp || card.matched ? card.symbol : "";
  el.className = "card" + (card.matched ? " matched" : card.faceUp ? " up" : "");
  el.setAttribute("aria-label", card.matched ? `Matched ${card.symbol}` : card.faceUp ? card.symbol : "Face-down card");
  el.disabled = card.matched;
}

function start(level) {
  clearInterval(timer); timer = null; lock = false;
  game = new Game(level);
  board.className = `board cols-${LEVELS[level].cols}`;
  board.innerHTML = "";
  for (const card of game.cards) {
    const el = document.createElement("button");
    el.type = "button";
    el.addEventListener("click", () => flip(card.id));
    board.appendChild(el);
    renderCard(card);
  }
  document.querySelectorAll("[data-level]").forEach((b) => b.classList.toggle("active", b.dataset.level === level));
  $("message").textContent = "";
  renderStats(); renderBest();
}

function flip(id) {
  if (lock) return;
  const r = game.flip(id);
  if (r.result === "ignored") return;
  if (!timer) timer = setInterval(renderStats, 250);
  game.cards.forEach(renderCard); renderStats();
  if (r.result === "miss") {
    lock = true;
    setTimeout(() => { game.closeMiss(); game.cards.forEach(renderCard); lock = false; }, 700);
  }
  if (r.result === "won") {
    clearInterval(timer); timer = null; renderStats();
    const ms = game.elapsedMs();
    const prev = JSON.parse(localStorage.getItem(bestKey(game.level)) || "null");
    const isBest = !prev || game.moves < prev.moves || (game.moves === prev.moves && ms < prev.ms);
    if (isBest) localStorage.setItem(bestKey(game.level), JSON.stringify({ moves: game.moves, ms }));
    renderBest();
    $("message").textContent = `Done in ${game.moves} moves and ${fmt(ms)} — grade ${game.grade()}${isBest ? ". New best for this level." : "."}`;
  }
}

document.querySelectorAll("[data-level]").forEach((b) => b.addEventListener("click", () => start(b.dataset.level)));
$("restart").addEventListener("click", () => start(game.level));
start("normal");
