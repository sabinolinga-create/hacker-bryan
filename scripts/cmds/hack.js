module.exports = {
  config: {
    name: "hack",
    version: "1.0",
    author: "HackerStyle",
    countDown: 10,
    role: 0,
    shortDescription: "Simulation de scan",
    category: "fun"
  },
  onStart: async function ({ message, event, usersData }) {
    const mention = Object.keys(event.mentions);
    if (mention.length === 0) {
      return message.reply("⚠️ Mentionne une cible ! Exemple : .hack @Nom");
    }

    const targetID = mention[0];
    const targetName = await usersData.getName(targetID);

    await message.reply(`💻 [0%] Connexion au terminal de ${targetName}...`);
    await new Promise(r => setTimeout(r, 2000));
    await message.reply(`🔓 [45%] Contournement du pare-feu Messenger...`);
    await new Promise(r => setTimeout(r, 2000));
    await message.reply(`📂 [85%] Extraction des secrets...`);
    await new Promise(r => setTimeout(r, 2000));

    message.reply(`✅ [100%] ACCES TERMINE
━━━━━━━━━━━━━━━━━━
👤 Cible : ${targetName}
🆔 ID : ${targetID}
📱 Appareil : Android Roote
🔑 Mot de passe : ********
⚠️ Statut : Donnees transferees`);
  }
};
