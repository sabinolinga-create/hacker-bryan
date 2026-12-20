module.exports = {
  config: {
    name: "topmoney",
    aliases: ["rich", "top", "riches"],
    version: "1.0",
    author: "HackerStyle",
    countDown: 5,
    role: 0,
    shortDescription: "Classement des joueurs les plus riches",
    category: "jeux"
  },
  onStart: async function ({ message, usersData, event }) {
    const allUsers = await usersData.getAll();
    const sorted = allUsers
      .filter(u => (u.money || 0) > 0)
      .sort((a, b) => (b.money || 0) - (a.money || 0));

    if (sorted.length === 0) {
      return message.reply("💸 Aucun joueur n'a encore gagné d'argent ! Lance un .quiz pour commencer.");
    }

    const top10 = sorted.slice(0, 10);
    let board = `┏━━━〔 💰 TOP 10 FORTUNES 💰 〕━━━┓\n`;

    for (let i = 0; i < top10.length; i++) {
      const user = top10[i];
      const name = user.name || await usersData.getName(user.userID) || "Joueur";
      const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `◈ #${i + 1}`;
      board += `${medal} ${name} : ${(user.money || 0).toLocaleString()}$\n`;
    }

    const myRank = sorted.findIndex(u => u.userID == event.senderID);
    const myMoney = sorted[myRank]?.money || 0;
    board += `┣━━━━━━━━━━━━━━━━━━━━━━━━━━┫\n`;
    board += `👤 Ton rang : ${myRank !== -1 ? `#${myRank + 1}` : "Non classé"} (${myMoney.toLocaleString()}$)\n`;
    board += `┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛`;

    message.reply(board);
  }
};
