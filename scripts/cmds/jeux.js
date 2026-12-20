const { createCanvas } = require("@napi-rs/canvas");
const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const translate = require("translate-google");

function drawDiceImage(number) {
  const canvas = createCanvas(300, 300);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#111118";
  ctx.fillRect(0, 0, 300, 300);
  ctx.strokeStyle = "#8b5cf6";
  ctx.lineWidth = 8;
  ctx.strokeRect(20, 20, 260, 260);
  ctx.fillStyle = "#ffffff";
  const dot = (x, y) => { ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill(); };
  if (number % 2 === 1) dot(150, 150);
  if (number >= 2) { dot(90, 90); dot(210, 210); }
  if (number >= 4) { dot(210, 90); dot(90, 210); }
  if (number === 6) { dot(90, 150); dot(210, 150); }
  return canvas.toBuffer("image/png");
}

function drawTicTacToe(board) {
  const canvas = createCanvas(450, 450);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0f0f17";
  ctx.fillRect(0, 0, 450, 450);
  ctx.strokeStyle = "#8b5cf6";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(150, 20); ctx.lineTo(150, 430);
  ctx.moveTo(300, 20); ctx.lineTo(300, 430);
  ctx.moveTo(20, 150); ctx.lineTo(430, 150);
  ctx.moveTo(20, 300); ctx.lineTo(430, 300);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i < 9; i++) {
    const cx = (i % 3) * 150 + 75;
    const cy = Math.floor(i / 3) * 150 + 75;
    if (board[i] === "X") {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(cx - 40, cy - 40); ctx.lineTo(cx + 40, cy + 40);
      ctx.moveTo(cx + 40, cy - 40); ctx.lineTo(cx - 40, cy + 40);
      ctx.stroke();
    } else if (board[i] === "O") {
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#475569";
      ctx.font = "bold 36px sans-serif";
      ctx.fillText(String(i + 1), cx, cy);
    }
  }
  return canvas.toBuffer("image/png");
}

function checkWinner(b) {
  const wins = ["012", "345", "678", "036", "147", "258", "048", "246"];
  for (const w of wins) {
    const a = Number(w[0]), c = Number(w[1]), d = Number(w[2]);
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
  }
  return b.every(cell => cell !== null) ? "DRAW" : null;
}

module.exports = {
  config: {
    name: "jeux",
    aliases: ["game", "games", "play"],
    version: "3.1",
    author: "Hacker Bryan",
    countDown: 5,
    role: 0,
    shortDescription: { en: "Mini-jeux", fr: "Mini-jeux" },
    longDescription: { en: "Morpion, Quiz, Dé, PFC, Pile ou Face, Roulette", fr: "Morpion, Quiz, Dé, PFC, Pile ou Face, Roulette" },
    category: "game",
    guide: { en: "{pn} [morpion @joueur | quiz | de | pfc | pileface | roulette]", fr: "{pn} [morpion @joueur | quiz | de | pfc | pileface | roulette]" }
  },
