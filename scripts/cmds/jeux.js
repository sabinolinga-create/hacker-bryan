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
  onStart: async function ({ api, event, args, commandName, usersData }) {
    const { threadID, messageID, senderID, mentions } = event;
    const sub = args[0]?.toLowerCase();
    if (!sub) {
      return api.sendMessage("┏━━✦❘༻ 🎮 ༺❘✦━━┓\n   🕹️ 𝗦𝗔𝗟𝗟𝗘 𝗗𝗘 𝗝𝗘𝗨𝗫 🕹️\n┣━━━━━━━━━━━━━┫\n• .jeux morpion @ami\n• .jeux quiz\n• .jeux de\n• .jeux pfc <pierre|feuille|ciseaux>\n• .jeux pileface <pile|face>\n• .jeux roulette\n┗━━✦❘༻ 🖤 ༺❘✦━━┛", threadID, messageID);
    }
    if (sub === "morpion" || sub === "ttt") {
      const ids = Object.keys(mentions || {});
      if (!ids.length) return api.sendMessage("⚠️ Mentionne un joueur : .jeux morpion @Nom", threadID, messageID);
      if (ids[0] === senderID) return api.sendMessage("⚠️ Tu ne peux pas jouer contre toi-même.", threadID, messageID);
      const p1 = (await usersData.getName(senderID)) || "Joueur 1";
      const p2 = (await usersData.getName(ids[0])) || "Joueur 2";
      const board = Array(9).fill(null);
      const dir = path.join(__dirname, "cache");
      await fs.ensureDir(dir);
      const img = path.join(dir, `ttt_${Date.now()}.png`);
      await fs.writeFile(img, drawTicTacToe(board));
      return api.sendMessage({ body: `❌⭕ MORPION\n\n❌ ${p1}\n⭕ ${p2}\n\n👉 Tour de ${p1} (❌) ! Réponds (1-9).`, attachment: fs.createReadStream(img) }, threadID, (err, info) => {
        fs.unlink(img, () => {});
        if (!err) global.GoatBot.onReply.set(info.messageID, { commandName, type: "morpion", messageID: info.messageID, board, players: { X: senderID, O: ids[0] }, names: { X: p1, O: p2 }, turn: "X" });
      }, messageID);
    }
    if (sub === "de" || sub === "dice") {
      const roll = Math.floor(Math.random() * 6) + 1;
      const dir = path.join(__dirname, "cache");
      await fs.ensureDir(dir);
      const img = path.join(dir, `dice_${Date.now()}.png`);
      await fs.writeFile(img, drawDiceImage(roll));
      return api.sendMessage({ body: `🎲 Résultat : ${roll} !`, attachment: fs.createReadStream(img) }, threadID, () => fs.unlink(img, () => {}), messageID);
    }
    if (sub === "pfc") {
      const ch = ["pierre", "feuille", "ciseaux"];
      const u = args[1]?.toLowerCase();
      if (!ch.includes(u)) return api.sendMessage("⚠️ Choisis : pierre, feuille ou ciseaux.", threadID, messageID);
      const b = ch[Math.floor(Math.random() * 3)];
      const r = u === b ? "🤝 Égalité !" : ((u === "pierre" && b === "ciseaux") || (u === "feuille" && b === "pierre") || (u === "ciseaux" && b === "feuille")) ? "🏆 Gagné !" : "💀 Perdu !";
      return api.sendMessage(`Toi : ${u}\nBot : ${b}\n\n${r}`, threadID, messageID);
    }
    if (sub === "pileface") {
      const s = args[1]?.toLowerCase();
      if (s !== "pile" && s !== "face") return api.sendMessage("⚠️ Choisis : pile ou face.", threadID, messageID);
      const r = Math.random() < 0.5 ? "pile" : "face";
      return api.sendMessage(`🪙 Pièce : ${r.toUpperCase()} — ${s === r ? "🏆 Gagné !" : "💀 Perdu !"}`, threadID, messageID);
    }
    if (sub === "roulette") {
      return api.sendMessage(Math.floor(Math.random() * 6) === 0 ? "💥 PAN ! Tu as perdu..." : "🔫 Clic... Tu as survécu !", threadID, messageID);
    }
    if (sub === "quiz") {
      try {
        const res = await axios.get("https://opentdb.com");
        const q = res.data.results[0];
        const dec = (s) => s.replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, "&");
        const opts = q.incorrect_answers.map(dec).concat(dec(q.correct_answer)).sort(() => Math.random() - 0.5);
        const qFr = await translate(dec(q.question), { to: "fr" }).catch(() => dec(q.question));
        const oFr = await Promise.all(opts.map(o => translate(o, { to: "fr" }).catch(() => o)));
        const cFr = await translate(dec(q.correct_answer), { to: "fr" }).catch(() => dec(q.correct_answer));
        const cIdx = opts.indexOf(dec(q.correct_answer)) + 1;
        return api.sendMessage(`🧠 QUIZ\n\n❓ ${qFr}\n\n${oFr.map((o, i) => `${i + 1}. ${o}`).join("\n")}\n\n👉 Réponds (1-4) !`, threadID, (err, info) => {
          if (!err) global.GoatBot.onReply.set(info.messageID, { commandName, type: "quiz", messageID: info.messageID, correctIndex: cIdx, correctText: cFr });
        }, messageID);
      } catch (e) {
        return api.sendMessage("❌ Erreur quiz.", threadID, messageID);
      }
    }
  },

  onReply: async function ({ api, event, Reply, commandName }) {
    const { threadID, messageID, senderID, body } = event;
    if (Reply.type === "morpion") {
      if (senderID !== Reply.players[Reply.turn]) return;
      const pos = parseInt(body.trim()) - 1;
      if (isNaN(pos) || pos < 0 || pos > 8) return;
      if (Reply.board[pos] !== null) return api.sendMessage("⚠️ Case déjà prise !", threadID, messageID);
      Reply.board[pos] = Reply.turn;
      global.GoatBot.onReply.delete(Reply.messageID);
      const win = checkWinner(Reply.board);
      const dir = path.join(__dirname, "cache");
      await fs.ensureDir(dir);
      const img = path.join(dir, `ttt_${Date.now()}.png`);
      await fs.writeFile(img, drawTicTacToe(Reply.board));
      if (win) {
        return api.sendMessage({ body: win === "DRAW" ? "🤝 Match nul !" : `🏆 VICTOIRE DE ${Reply.names[win].toUpperCase()} !`, attachment: fs.createReadStream(img) }, threadID, () => fs.unlink(img, () => {}), messageID);
      }
      const next = Reply.turn === "X" ? "O" : "X";
      return api.sendMessage({ body: `👉 Tour de ${Reply.names[next]} (${next === "X" ? "❌" : "⭕"}) ! Réponds (1-9).`, attachment: fs.createReadStream(img) }, threadID, (err, info) => {
        fs.unlink(img, () => {});
        if (!err) global.GoatBot.onReply.set(info.messageID, { commandName, type: "morpion", messageID: info.messageID, board: Reply.board, players: Reply.players, names: Reply.names, turn: next });
      }, messageID);
    }
    if (Reply.type === "quiz") {
      const ans = parseInt(body.trim());
      if (isNaN(ans) || ans < 1 || ans > 4) return;
      global.GoatBot.onReply.delete(Reply.messageID);
      return api.sendMessage(ans === Reply.correctIndex ? `✅ Bonne réponse : ${Reply.correctText}` : `❌ Raté ! C'était : ${Reply.correctIndex}. ${Reply.correctText}`, threadID, messageID);
    }
  }
};
