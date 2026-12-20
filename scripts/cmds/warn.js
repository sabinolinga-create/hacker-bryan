module.exports = {
  config: {
    name: "warn",
    aliases: ["avertir", "resetwarn"],
    version: "1.0",
    author: "Custom",
    countDown: 3,
    role: 1,
    shortDescription: "Avertir un membre (expulsion automatique à 3 warns)",
    category: "modération",
    guide: "{pn} @mention [raison] | .resetwarn @mention"
  },
  onStart: async function ({ api, args, event, message, threadsData, usersData, commandName }) {
    const targetID = event.messageReply?.senderID || Object.keys(event.mentions)[0];
    if (!targetID) return message.reply("⚠️ Mentionnez un membre ou répondez à son message.");

    const name = await usersData.getName(targetID);
    const warns = (await threadsData.get(event.threadID, `data.warns.${targetID}`)) || [];

    if (commandName === "resetwarn" || args[0]?.toLowerCase() === "reset") {
      await threadsData.set(event.threadID, [], `data.warns.${targetID}`);
      return message.reply(`✅ Les avertissements de **${name}** ont été remis à zéro.`);
    }

    const reason = args.filter(a => !a.startsWith("@")).join(" ") || "Comportement inapproprié";
    warns.push(reason);
    await threadsData.set(event.threadID, warns, `data.warns.${targetID}`);

    if (warns.length >= 3) {
      await threadsData.set(event.threadID, [], `data.warns.${targetID}`);
      try {
        await api.removeUserFromGroup(targetID, event.threadID);
        return message.reply(`🚨 **${name}** a atteint **3/3 avertissements** et a été expulsé du groupe !`);
      } catch (e) {
        return message.reply(`🚨 **${name}** a atteint **3/3 avertissements** ! *(Mettez le bot admin pour l'expulser.)*`);
      }
    }

    return message.reply(`⚠️ **Avertissement (${warns.length}/3)** pour **${name}**\n📝 **Raison :** ${reason}`);
  }
};
