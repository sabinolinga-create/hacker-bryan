module.exports = {
  config: {
    name: "ban",
    aliases: ["unban", "blockuser"],
    version: "1.0",
    author: "Custom",
    countDown: 3,
    role: 1,
    shortDescription: "Bannir ou débannir un membre du bot/groupe",
    category: "modération",
    guide: "{pn} @mention [raison] | .unban @mention"
  },
  onStart: async function ({ api, args, event, message, usersData, commandName }) {
    const targetID = event.messageReply?.senderID || Object.keys(event.mentions)[0];
    if (!targetID) {
      return message.reply("⚠️ Mentionnez un membre ou répondez à son message.");
    }
    if (targetID == api.getCurrentUserID()) {
      return message.reply("❌ Action impossible sur le bot lui-même.");
    }

    const name = await usersData.getName(targetID);
    const isUnban = commandName === "unban" || args[0]?.toLowerCase() === "off";

    if (isUnban) {
      await usersData.set(targetID, { banned: { status: false, reason: "" } });
      return message.reply(`✅ **${name}** a été débanni et peut de nouveau utiliser le bot.`);
    }

    const reason = args.filter(a => !a.startsWith("@")).join(" ") || "Non-respect des règles du groupe";
    await usersData.set(targetID, {
      banned: {
        status: true,
        reason,
        date: new Date().toLocaleDateString("fr-FR")
      }
    });

    try {
      await api.removeUserFromGroup(targetID, event.threadID);
      return message.reply(`🔨 **${name}** a été banni du bot et expulsé du groupe.\n📝 **Raison :** ${reason}`);
    } catch (e) {
      return message.reply(`🔨 **${name}** a été banni des commandes du bot.\n📝 **Raison :** ${reason}\n*(Note : mettez le bot admin pour qu'il puisse aussi expulser du groupe.)*`);
    }
  }
};
