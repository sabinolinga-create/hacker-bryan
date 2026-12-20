module.exports = {
  config: {
    name: "info",
    aliases: ["userinfo", "profil"],
    version: "1.0",
    author: "Custom",
    countDown: 5,
    role: 0,
    shortDescription: "Afficher les infos d'un utilisateur",
    category: "info",
    guide: "{pn} [@mention ou répondre]"
  },
  onStart: async function ({ api, event, message }) {
    const targetID = event.messageReply?.senderID || Object.keys(event.mentions)[0] || event.senderID;
    try {
      const info = await api.getUserInfo(targetID);
      const user = info[targetID];
      const gender = user.gender === 2 ? "Homme" : user.gender === 1 ? "Femme" : "Non précisé";
      const text = `👤 **PROFIL UTILISATEUR**\n` +
                   `• **Nom :** ${user.name}\n` +
                   `• **ID :** ${targetID}\n` +
                   `• **Genre :** ${gender}\n` +
                   `• **Lien :** ${user.profileUrl || `https://facebook.com{targetID}`}`;
      return message.reply(text);
    } catch (e) {
      return message.reply("❌ Impossible de récupérer les informations de cet utilisateur.");
    }
  }
};
