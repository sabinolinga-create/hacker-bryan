const axios = require("axios");
const activeGames = new Map();

const CATEGORIES = [
  "Culture Générale",
  "Football & Sport",
  "Manga & Anime",
  "Cinéma & Séries",
  "Musique & Rap",
  "Informatique & Hacker",
  "Histoire & Géographie",
  "Sciences & Espace",
  "Afrique & Cameroun",
  "Jeux Vidéo"
];

const FALLBACK_QUESTIONS = [
  { q: "Quel langage exécute Node.js ?", opts: ["A) Python", "B) JavaScript", "C) C++", "D) Java"], ans: "B" },
  { q: "Que signifie CPU ?", opts: ["A) Central Processing Unit", "B) Computer Personal Unit", "C) Central Power Utility", "D) Core Program User"], ans: "A" },
  { q: "Quelle est la capitale du Cameroun ?", opts: ["A) Douala", "B) Yaoundé", "C) Garoua", "D) Bafoussam"], ans: "B" },
  { q: "Combien de bits font 1 octet ?", opts: ["A) 4", "B) 16", "C) 8", "D) 32"], ans: "C" },
  { q: "Quel protocole sécurise le web ?", opts: ["A) HTTP", "B) FTP", "C) SMTP", "D) HTTPS"], ans: "D" },
  { q: "Quelle planète est la plus proche du Soleil ?", opts: ["A) Vénus", "B) Mars", "C) Mercure", "D) Terre"], ans: "C" },
  { q: "Quel outil clone un dépôt GitHub ?", opts: ["A) git clone", "B) npm install", "C) pm2 start", "D) curl get"], ans: "A" },
  { q: "En quelle année Facebook a-t-il été créé ?", opts: ["A) 2002", "B) 2004", "C) 2006", "D) 2008"], ans: "B" },
  { q: "Quel composant est la mémoire vive ?", opts: ["A) SSD", "B) GPU", "C) RAM", "D) PSU"], ans: "C" },
  { q: "Quel animal est la mascotte de Linux ?", opts: ["A) Un renard", "B) Un pingouin", "C) Un dragon", "D) Un chat"], ans: "B" }
];

function toBoldFont(text) {
  const normal = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const bold = Array.from("𝗔𝗕𝗖𝗗𝗘𝗙𝗚𝗛𝗜𝗝𝗞𝗟𝗠𝗡𝗢𝗣𝗤𝗥𝗦𝗧𝗨𝗩𝗪𝗫𝗬𝗭𝗮𝗯𝗰𝗱𝗲𝗳𝗴𝗵𝗶𝗷𝗸𝗹𝗺𝗻𝗼𝗽𝗾𝗿𝘀𝘁𝘂𝘃𝘄𝘅𝘆𝘇𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵");
  return String(text).split("").map(c => {
    const idx = normal.indexOf(c);
    return idx !== -1 ? bold[idx] : c;
  }).join("");
}

async function resolvePlayerName(uid, threadID, usersData, api) {
  try {
    const threadInfo = await api.getThreadInfo(threadID);
    if (threadInfo) {
      if (threadInfo.nicknames && threadInfo.nicknames[uid]) {
        return threadInfo.nicknames[uid];
      }
      if (Array.isArray(threadInfo.userInfo)) {
        const user = threadInfo.userInfo.find(u => String(u.id) === String(uid));
        if (user && user.name && !user.name.includes("Utilisateur Facebook")) {
          return user.name;
        }
      }
    }
  } catch (e) {}

  try {
    const info = await api.getUserInfo(uid);
    if (info && info[uid] && info[uid].name && !info[uid].name.includes("Utilisateur Facebook")) {
      return info[uid].name;
    }
  } catch (e) {}

  try {
    const dbName = await usersData.getName(uid);
    if (dbName && !dbName.includes("Utilisateur Facebook")) return dbName;
  } catch (e) {}

  return "Membre_" + String(uid).slice(-4);
}

async function generateAIQuestions(theme) {
  const seed = Math.floor(Math.random() * 999999);
  const prompt = `Génère 10 questions de quiz originales en français sur la catégorie "${theme}" (seed:${seed}). Réponds UNIQUEMENT avec un tableau JSON valide sans texte autour : [{"q":"Question ?","opts":["A) rep1","B) rep2","C) rep3","D) rep4"],"ans":"A"}]`;

  try {
    const res = await axios.get(`https://pollinations.ai{encodeURIComponent(prompt)}?model=openai&seed=${seed}`, { timeout: 14000 });
    const raw = typeof res.data === "string" ? res.data : JSON.stringify(res.data);
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (Array.isArray(parsed) && parsed.length >= 10 && parsed[0].q && parsed[0].opts && parsed[0].ans) {
        return parsed.slice(0, 10);
      }
    }
  } catch (e) {}
  return [...FALLBACK_QUESTIONS].sort(() => Math.random() - 0.5);
}

module.exports = {
  config: {
    name: "quiz",
    version: "4.0",
    author: "HackerStyle",
    countDown: 5,
    role: 0,
    shortDescription: "Quiz IA avec catégories, réactions et classement",
    category: "jeux"
  },

  onStart: async function ({ message, event, usersData, args, api, prefix }) {
    const threadID = event.threadID;
    if (activeGames.has(threadID)) {
      return message.reply(`⚠️ ${toBoldFont("UNE PARTIE EST DÉJÀ EN COURS DANS CE GROUPE !")}`);
    }

    const input = args.join(" ").trim();

    if (!input) {
      let catList = `┏━━━〔 🧠 ${toBoldFont("CYBER QUIZ IA")} 🧠 〕━━━┓\n`;
      catList += `┃ 📋 ${toBoldFont("CHOISIS UNE CATÉGORIE")} :\n┃\n`;
      CATEGORIES.forEach((c, idx) => {
        catList += `┃ ${idx + 1}. ${toBoldFont(c)}\n`;
      });
      catList += `┃\n┃ 👉 ${toBoldFont("LANCE AVEC")} : ${prefix}quiz <nom ou numéro>\n`;
      catList += `┃ ✍️ ${toBoldFont("PUIS LES MEMBRES TAPENT")} : join\n`;
      catList += `┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛`;
      return message.reply(catList);
    }

    let chosenTheme = input;
    const num = parseInt(input, 10);
    if (!isNaN(num) && num >= 1 && num <= CATEGORIES.length) {
      chosenTheme = CATEGORIES[num - 1];
    }

    const game = {
      phase: "join",
      players: new Map(),
      currentQ: 0,
      answered: new Set(),
      questions: []
    };
    activeGames.set(threadID, game);

    await message.reply(`┏━━━〔 🧠 ${toBoldFont("CYBER QUIZ IA")} 🧠 〕━━━┓
┃ 🎯 ${toBoldFont("CATÉGORIE")} : ${toBoldFont(chosenTheme.toUpperCase())}
┃ ⏱️ ${toBoldFont("INSCRIPTIONS")} : 30 SECONDES
┃ ✍️ ${toBoldFont("TAPEZ")} "join" ${toBoldFont("POUR PARTICIPER")} !
┃ 💰 ${toBoldFont("GAIN")} : 100 000$ / BONNE RÉPONSE
┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛`);

    const questionsPromise = generateAIQuestions(chosenTheme);

    setTimeout(async () => {
      try {
        if (!activeGames.has(threadID)) return;
        if (game.players.size === 0) {
          activeGames.delete(threadID);
          return message.reply(`❌ ${toBoldFont("AUCUN PARTICIPANT INSCRIT. PARTIE ANNULÉE.")}`);
        }

        game.questions = await questionsPromise;
        game.phase = "play";

        let list = "";
        for (const [, p] of game.players) {
          list += `◈ ${toBoldFont(p.name)}\n`;
        }

        await message.reply(`🔒 ${toBoldFont("INSCRIPTIONS FERMÉES")} (${game.players.size} ${toBoldFont("JOUEURS")}) :\n${list}\n🚀 ${toBoldFont("DÉBUT DES 10 QUESTIONS (15S / QUESTION)")} !`);

        for (let i = 0; i < game.questions.length; i++) {
          if (!activeGames.has(threadID)) return;
          game.currentQ = i;
          game.answered.clear();
          const item = game.questions[i];

          await message.reply(`📡 [${toBoldFont(`QUESTION ${i + 1}/10`)}]\n❓ ${toBoldFont(item.q)}\n\n${item.opts.join("\n")}\n\n👉 ${toBoldFont("RÉPONDS PAR A, B, C OU D !")}`);
          await new Promise(r => setTimeout(r, 15000));

          if (!activeGames.has(threadID)) return;
          const correctLetter = String(item.ans).trim().toUpperCase();
          await message.reply(`⏱️ ${toBoldFont("TEMPS ÉCOULÉ ! BONNE RÉPONSE")} : ✅ ${toBoldFont(correctLetter)}\n⏳ ${toBoldFont("PROCHAINE QUESTION DANS 5 SECONDES...")}`);
          await new Promise(r => setTimeout(r, 5000));
        }

        const ranking = Array.from(game.players.entries())
          .map(([uid, data]) => ({ uid, ...data }))
          .sort((a, b) => b.score - a.score);

        let board = `┏━━━〔 🏆 ${toBoldFont("CLASSEMENT FINAL")} 🏆 〕━━━┓\n`;
        for (let i = 0; i < ranking.length; i++) {
          const p = ranking[i];
          const gain = p.score * 100000;
          if (gain > 0) {
            const userData = await usersData.get(p.uid);
            await usersData.set(p.uid, { name: p.name, money: (userData.money || 0) + gain });
          }
          const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "👤";
          board += `${medal} #${i + 1} ${toBoldFont(p.name)} : ${p.score}/10 (+${gain.toLocaleString()}$)\n`;
        }
        board += `┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛`;

        activeGames.delete(threadID);
        await message.reply(board);
      } catch (err) {
        activeGames.delete(threadID);
        message.reply(`❌ ${toBoldFont("ERREUR TECHNIQUE, SESSION RÉINITIALISÉE.")}`);
      }
    }, 30000);
  },

  onChat: async function ({ event, usersData, message, api }) {
    const game = activeGames.get(event.threadID);
    if (!game || !event.body) return;

    const text = event.body.trim().toLowerCase();
    const senderID = event.senderID;

    if (game.phase === "join" && text === "join") {
      if (!game.players.has(senderID)) {
        const name = await resolvePlayerName(senderID, event.threadID, usersData, api);
        game.players.set(senderID, { name, score: 0 });
        message.reply(`✅ ${toBoldFont(name)} ${toBoldFont("A REJOINT LE TERMINAL DU QUIZ !")}`);
      }
      return;
    }

    if (game.phase === "play" && game.players.has(senderID)) {
      const choice = text.toUpperCase();
      if (["A", "B", "C", "D"].includes(choice) && !game.answered.has(senderID)) {
        game.answered.add(senderID);
        const correct = String(game.questions[game.currentQ].ans).trim().toUpperCase();
        if (choice === correct) {
          game.players.get(senderID).score += 1;
          api.setMessageReaction("✅", event.messageID, () => {}, true);
        } else {
          api.setMessageReaction("❌", event.messageID, () => {}, true);
        }
      }
    }
  }
};
