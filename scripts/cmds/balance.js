module.exports = {
  config: {
    name: "balance",
    aliases: ["bal", "money", "solde"],
    version: "9.0-demon-lord",
    author: "MONSTEUR",
    countDown: 5,
    role: 0,
    shortDescription: { en: "Demon Lord Balance" },
    longDescription: { en: "Profil financier démoniaque" },
    category: "economy",
    guide: { en: "{pn} [@mention]" }
  },

  onStart: async function ({ message, event, usersData }) {
    try {
      const targetID =
        Object.keys(event.mentions || {})[0] ||
        event.senderID;

      const userData = await usersData.get(targetID);

      const name = userData.name || "Membre";
      const money = Number(userData.money) || 0;
      const exp = Number(userData.exp) || 0;

      const format = n => n.toLocaleString("fr-FR");

      let rank = "DÉMON DÉBUTANT";
      let status = "ÂME INFERNALE";

      if (exp >= 10000) {
        rank = "ROI DES DÉMONS";
        status = "SEIGNEUR ABSOLU";
      } else if (exp >= 5000) {
        rank = "DÉMON LÉGENDAIRE";
        status = "ÉLITE INFERNALE";
      } else if (exp >= 1000) {
        rank = "GUERRIER INFERNAL";
        status = "COMBATTANT";
      } else if (exp >= 500) {
        rank = "DÉMON ÉLITE";
        status = "ÉVEILLÉ";
      }

      const text = `
╔══════════════════════╗
       ☠️ 𝕯𝕰𝕸𝕺𝕹 𝕷𝕺𝕽𝕯 ☠️
╚══════════════════════╝

       🔥 PROFIL FINANCIER 🔥

♛ NOM : ${name}

━━━━━━━━━━━━━━━━━━━━

       💰 SOLDE DISPONIBLE

          ${format(money)} $

━━━━━━━━━━━━━━━━━━━━

⚡ EXPÉRIENCE : ${format(exp)}

👑 RANG :
   ${rank}

☠️ STATUT :
   ${status}

━━━━━━━━━━━━━━━━━━━━

   ⚔️ LE POUVOIR APPARTIENT
       AUX PLUS FORTS ⚔️

        𖤐 MONSTEUR 𖤐
`;

      return message.reply(text);

    } catch (err) {
      return message.reply(
        "☠️ ERREUR DEMON LORD : " + err.message
      );
    }
  }
};
