module.exports = {
  config: {
    name: "kick",
    aliases: ["expulser", "virer"],
    version: "1.0",
    author: "Custom",
    countDown: 3,
    role: 1,
    shortDescription: "Expulser un membre du groupe",
    category: "groupe",
    guide: "{pn} @mention ou répondre à un message"
  },
  onStart: async function ({ api, event, message }) {
    const targetID = event.messageReply?.senderID || Object.keys(event.mentions)[0];
    if (!targetID) return message.reply("⚠️ Mentionnez un membre ou répondez à son message.");
    if (targetID == api.getCurrentUserID()) return message.reply("❌ Je ne peux pas m'expulser moi-même.");

    try {
      await api.removeUserFromGroup(targetID, event.threadID);
    } catch (e) {
      return message.reply("❌ Impossible d'expulser ce membre (vérifiez que je suis admin du groupe).");
    }
  }
};
