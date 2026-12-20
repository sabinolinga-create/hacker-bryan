const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "keepalive",
    version: "1.0",
    author: "Hacker Bryan",
    countDown: 5,
    role: 2,
    shortDescription: {
      en: "Maintenir la session Facebook active",
      fr: "Maintenir la session Facebook active"
    },
    longDescription: {
      en: "Ping périodiquement Facebook et sauvegarde le fbstate pour éviter les déconnexions",
      fr: "Ping périodiquement Facebook et sauvegarde le fbstate pour éviter les déconnexions"
    },
    category: "owner",
    guide: {
      en: "{pn}",
      fr: "{pn}"
    }
  },

  onLoad: function ({ api }) {
    if (global.keepAliveInterval) clearInterval(global.keepAliveInterval);

    global.keepAliveInterval = setInterval(async () => {
      try {
        await api.httpGet("https://facebook.com");
        if (typeof api.getAppState === "function") {
          const appState = api.getAppState();
          const accountPath = path.join(process.cwd(), "account.txt");
          await fs.writeFile(accountPath, JSON.stringify(appState, null, 2));
        }
      } catch (err) {}
    }, 20 * 60 * 1000);
  },

  onStart: async function ({ api, event }) {
    try {
      await api.httpGet("https://facebook.com");
      if (typeof api.getAppState === "function") {
        const appState = api.getAppState();
        const accountPath = path.join(process.cwd(), "account.txt");
        await fs.writeFile(accountPath, JSON.stringify(appState, null, 2));
      }
      return api.sendMessage("✅ Session https://facebook.com pingée et cookies sauvegardés.", event.threadID, event.messageID);
    } catch (e) {
      return api.sendMessage(`⚠️ Erreur lors du ping : ${e.message}`, event.threadID, event.messageID);
    }
  }
};
