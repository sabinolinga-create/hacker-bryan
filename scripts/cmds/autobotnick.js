module.exports = {
  config: {
    name: "autobotnick",
    version: "1.0",
    author: "Bryan",
    countDown: 5,
    role: 0,
    shortDescription: "Change le pseudo du bot automatiquement",
    longDescription: "Met automatiquement le pseudo ḾŐŃŚTÉŰŔ☠︎☣︎𓆙♛✄ au bot",
    category: "system",
    guide: "{pn}"
  },

  onStart: async function ({ api, event, message }) {
    const nick = "ḾŐŃŚTÉŰŔ☠︎☣︎𓆙♛✄";
    const botID = api.getCurrentUserID();
    try {
      if (typeof api.changeNickname === "function") {
        await api.changeNickname(nick, event.threadID, botID);
        return message.reply("✅ Pseudo mis à jour : " + nick);
      } else {
        return message.reply("⚠️ Votre librairie (ws3-fca) ne supporte pas le changement de pseudo automatique.");
      }
    } catch (e) {
      return message.reply("❌ Impossible de changer le pseudo : " + e.message);
    }
  },

  onChat: async function ({ api, event, threadsData }) {
    const nick = "ḾŐŃŚTÉŰŔ☠︎☣︎𓆙♛✄";
    const botID = api.getCurrentUserID();
    const threadData = await threadsData.get(event.threadID);
    if (threadData && !threadData.data?.botNickSet) {
      if (typeof api.changeNickname === "function") {
        api.changeNickname(nick, event.threadID, botID).catch(() => {});
        await threadsData.set(event.threadID, true, "data.botNickSet");
      }
    }
  }
};