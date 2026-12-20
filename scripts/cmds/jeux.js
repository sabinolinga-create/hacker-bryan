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
  const dots = {
    1: [[150, 150]],
    2: [[90, 90], [210, 210]],
    3: [[90, 90], [150, 150], [210, 210]],
    4: [[90, 90], [210, 90], [90, 210], [210, 210]],
    5: [[90, 90], [210, 90], [150, 150], [90, 210], [210, 210]],
    6: [[90, 80], [210, 80], [90, 150], [210, 150], [90, 220], [210, 220]]
  };

  for (const [x, y] of dots[number]) {
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
  }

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
  ctx.moveTo(150, 20);
  ctx.lineTo(150, 430);
  ctx.moveTo(300, 20);
  ctx.lineTo(300, 430);
  ctx.moveTo(20, 150);
  ctx.lineTo(430, 150);
  ctx.moveTo(20, 300);
  ctx.lineTo(430, 300);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < 9; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const cx = col * 150 + 75;
    const cy = row * 150 + 75;
    const cell = board[i];

    if (cell === "X") {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(cx - 40, cy - 40);
      ctx.lineTo(cx + 40, cy + 40);
      ctx.moveTo(cx + 40, cy - 40);
      ctx.lineTo(cx - 40, cy + 40);
      ctx.stroke();
    } else if (cell === "O") {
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

function checkWinner(board) {
  const lines = [, [3, 4, 5], [6, 7, 8],
, [1, 4, 7], [2, 5, 8],
, [2, 4, 6]
  ];
  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  if (board.every(cell => cell !== null)) return "DRAW";
  return null;
}

module.exports = {
  config: {
    name: "jeux",
    aliases: ["game", "games", "play"],
    version: "2.0",
    author: "Custom",
    countDown: 5,
    role: 0,
    shortDescription: {
      en: "Menu des mini-jeux (texte et image)",
      fr: "Menu des mini-jeux (texte et image)"
    },
    longDescription: {
      en: "Joue au Morpion en image, Quiz, Dé, Pierre-Feuille-Ciseaux, Pile ou Face et Roulette",
      fr: "Joue au Morpion en image, Quiz, Dé, Pierre-Feuille-Ciseaux, Pile ou Face et Roulette"
    },
    category: "game",
    guide: {
      en: "{pn} [morpion @joueur | quiz | de | pfc | pileface | roulette]",
      fr: "{pn} [morpion @joueur | quiz | de | pfc | pileface | roulette]"
    }
  },

  onStart: async function ({ api, event, args, commandName, usersData }) {
    const { threadID, messageID, senderID, mentions } = event;
    const sub = args[0]?.toLowerCase();

    if (!sub) {
      const menu = [
        "┏━━✦❘༻ 🎮 ༺❘✦━━┓",
        "   🕹️ 𝗦𝗔𝗟𝗟𝗘 𝗗𝗘 𝗝𝗘𝗨𝗫 🕹️",
        "┣━━━━━━━━━━━━━┫",
        "• `.jeux morpion @ami` (Image 2J)",
        "• `.jeux quiz` (Question culture)",
        "• `.jeux de` (Dé en image)",
        "• `.jeux pfc <pierre|feuille|ciseaux>`",
        "• `.jeux pileface <pile|face>`",
        "• `.jeux roulette` (Roulette russe)",
        "┗━━✦❘༻ 🖤 ༺❘✦━━┛"
      ].join("\n");
      return api.sendMessage(menu, threadID, messageID);
    }

    if (sub === "morpion" || sub === "ttt") {
      const mentionIDs = Object.keys(mentions || {});
      if (mentionIDs.length === 0) {
        return api.sendMessage("⚠️ Mentionne un joueur à défier ! Exemple : `.jeux morpion @Nom`", threadID, messageID);
      }
      const opponentID = mentionIDs[0];
      if (opponentID === senderID) {
        return api.sendMessage("⚠️ Tu ne peux pas jouer contre toi-même.", threadID, messageID);
      }

      const p1Name = await usersData.getName(senderID) || "Joueur 1";
      const p2Name = await usersData.getName(opponentID) || "Joueur 2";
      const board = Array(9).fill(null);

      const cacheDir = path.join(__dirname, "cache");
      await fs.ensureDir(cacheDir);
      const imgPath = path.join(cacheDir, `ttt_${Date.now()}.png`);
      await fs.writeFile(imgPath, drawTicTacToe(board));

      const body = `❌⭕ **MORPION (TIC-TAC-TOE)**\n\n❌ ${p1Name}\n⭕ ${p2Name}\n\n👉 C'est au tour de **${p1Name} (❌)** ! Réponds à ce message avec un chiffre entre **1 et 9**.`;

      return api.sendMessage(
        { body, attachment: fs.createReadStream(imgPath) },
        threadID,
        (err, info) => {
          fs.unlink(imgPath, () => {});
          if (!err) {
            global.GoatBot.onReply.set(info.messageID, {
              commandName,
              type: "morpion",
              messageID: info.messageID,
              board,
              players: { X: senderID, O: opponentID },
              names: { X: p1Name, O: p2Name },
              turn: "X"
            });
          }
        },
        messageID
      );
    }

    if (sub === "de" || sub === "dice") {
      const roll = Math.floor(Math.random() * 6) + 1;
      const imgBuffer = drawDiceImage(roll);
      const cacheDir = path.join(__dirname, "cache");
      await fs.ensureDir(cacheDir);
      const imgPath = path.join(cacheDir, `dice_${Date.now()}.png`);
      await fs.writeFile(imgPath, imgBuffer);

      return api.sendMessage(
        {
          body: `🎲 Tu as obtenu le chiffre **${roll}** !`,
          attachment: fs.createReadStream(imgPath)
        },
        threadID,
        () => fs.unlink(imgPath, () => {}),
        messageID
      );
    }

    if (sub === "pfc") {
      const choices = ["pierre", "feuille", "ciseaux"];
      const userChoice = args[1]?.toLowerCase();
      if (!choices.includes(userChoice)) {
        return api.sendMessage("⚠️ Choisis : `.jeux pfc pierre`, `feuille` ou `ciseaux`.", threadID, messageID);
      }
      const botChoice = choices[Math.floor(Math.random() * 3)];
      let result = "🤝 Égalité !";
      if (
        (userChoice === "pierre" && botChoice === "ciseaux") ||
        (userChoice === "feuille" && botChoice === "pierre") ||
        (userChoice === "ciseaux" && botChoice === "feuille")
      ) {
        result = "🏆 Tu as gagné !";
      } else if (userChoice !== botChoice) {
        result = "💀 Le bot a gagné !";
      }
      return api.sendMessage(`Toi : **${userChoice}**\nBot : **${botChoice}**\n\n${result}`, threadID, messageID);
    }

    if (sub === "pileface") {
      const side = args[1]?.toLowerCase();
      if (!["pile", "face"].includes(side)) {
        return api.sendMessage("⚠️ Choisis : `.jeux pileface pile` ou `face`.", threadID, messageID);
      }
      const result = Math.random() < 0.5 ? "pile" : "face";
      const win = side === result ? "🏆 Gagné !" : "💀 Perdu !";
      return api.sendMessage(`🪙 La pièce tombe sur **${result.toUpperCase()}** — ${win}`, threadID, messageID);
    }

    if (sub === "roulette") {
      const boom = Math.floor(Math.random() * 6) === 0;
      const msg = boom
        ? "💥 **PAN !** Tu as perdu à la roulette russe..."
        : "🔫 *Clic...* Tu as survécu !";
      return api.sendMessage(msg, threadID, messageID);
    }

    if (sub === "quiz") {
      try {
        const res = await axios.get("https://opentdb.com");
        const q = res.data.results[0];
        const decode = (str) => str.replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, "&");
        const questionEn = decode(q.question);
        const correctEn = decode(q.correct_answer);
        const allOptionsEn = [...q.incorrect_answers.map(decode), correctEn].sort(() => Math.random() - 0.5);

        const questionFr = await translate(questionEn, { to: "fr" }).catch(() => questionEn);
        const optionsFr = await Promise.all(
          allOptionsEn.map(opt => translate(opt, { to: "fr" }).catch(() => opt))
        );
        const correctFr = await translate(correctEn, { to: "fr" }).catch(() => correctEn);
        const correctIndex = allOptionsEn.indexOf(correctEn) + 1;

        let body = `🧠 **QUIZ CULTURE GÉNÉRALE**\n\n❓ ${questionFr}\n\n`;
        optionsFr.forEach((opt, idx) => {
          body += `${idx + 1}. ${opt}\n`;
        });
        body += `\n👉 Réponds à ce message avec le numéro (**1**, **2**, **3** ou **4**) !`;

        return api.sendMessage(body, threadID, (err, info) => {
          if (!err) {
            global.GoatBot.onReply.set(info.messageID, {
              commandName,
              type: "quiz",
              messageID: info.messageID,
              author: senderID,
              correctIndex,
              correctText: correctFr
            });
          }
        }, messageID);
      } catch (e) {
        return api.sendMessage("❌ Impossible de récupérer une question pour le moment.", threadID, messageID);
      }
    }
  },

  onReply: async function ({ api, event, Reply, commandName }) {
    const { threadID, messageID, senderID, body } = event;

    if (Reply.type === "morpion") {
      const expectedPlayer = Reply.players[Reply.turn];
      if (senderID !== expectedPlayer) return;

      const pos = parseInt(body.trim()) - 1;
      if (isNaN(pos) || pos < 0 || pos > 8) return;
Reply.board[pos] = Reply.turn;
global.GoatBot.onReply.delete(Reply.messageID);
const winner = checkWinner(Reply.board);
const cacheDir = path.join(__dirname, "cache");
await fs.ensureDir(cacheDir);
const imgPath = path.join(cacheDir, ttt_${Date.now()}.png);
await fs.writeFile(imgPath, drawTicTacToe(Reply.board));
if (winner) {
const endMsg = winner === "DRAW"
? "🤝 Match nul ! Aucun gagnant."
: 🏆 VICTOIRE DE ${Reply.names[winner].toUpperCase()} (${winner === "X" ? "❌" : "⭕"}) !;
return api.sendMessage(
{ body: endMsg, attachment: fs.createReadStream(imgPath) },
threadID,
() => fs.unlink(imgPath, () => {}),
messageID
);
}
const nextTurn = Reply.turn === "X" ? "O" : "X";
const nextMsg = 👉 Au tour de ${Reply.names[nextTurn]} (${nextTurn === "X" ? "❌" : "⭕"}) ! Réponds avec un chiffre (1-9).;
return api.sendMessage(
{ body: nextMsg, attachment: fs.createReadStream(imgPath) },
threadID,
(err, info) => {
fs.unlink(imgPath, () => {});
if (!err) {
global.GoatBot.onReply.set(info.messageID, {
commandName,
type: "morpion",
messageID: info.messageID,
board: Reply.board,
players: Reply.players,
names: Reply.names,
turn: nextTurn
});
}
},
messageID
);
}

if (Reply.type === "quiz") {
const answer = parseInt(body.trim());
if (isNaN(answer) || answer < 1 || answer > 4) return;
global.GoatBot.onReply.delete(Reply.messageID);
if (answer === Reply.correctIndex) {
return api.sendMessage(✅ Bonne réponse ! C'était bien : ${Reply.correctText}, threadID, messageID);
} else {
return api.sendMessage(❌ Raté ! La bonne réponse était ${Reply.correctIndex}. ${Reply.correctText}, threadID, messageID);
}
}
}
};
