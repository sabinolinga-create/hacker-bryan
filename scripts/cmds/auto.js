module.exports = {
  config: {
    name: "auto",
    aliases: ["autotyping", "autoread"],
    version: "1.1",
    author: "Custom",
    countDown: 5,
    role: 2,
    shortDescription: {
      en: "Activer autotyping ou autoread",
      fr: "Activer autotyping ou autoread"
    },
    longDescription: {
      en: "Active/désactive l'écriture automatique et la lecture automatique",
      fr: "Active/désactive l'écriture automatique et la lecture automatique"
    },
    category: "owner",
    guide: {
      en: "{pn} [typing | read] [on | off]",
      fr: "{pn} [typing | read] [on | off]"
    }
  },

  onLoad: function () {
    if (!global.autoSettings) {
      global.autoSettings = { typing: false, read: false };
    }
  },

  onStart: async function ({ api, event, args }) {
    const type = args[0]?.toLowerCase();
    const state = args[1]?.toLowerCase();

    if (!["typing", "read"].includes(type) || !["on", "off"].includes(state)) {
      return api.sendMessage("Utilisation :\n.auto typing on/off\n.auto read on/off", event.threadID, event.messageID);
    }

    global.autoSettings[type] = (state === "on");

    if (type === "typing" && state === "on") {
      try {
        api.sendTypingIndicator(event.threadID, true);
      } catch (e) {}
    }

    return api.sendMessage(`✅ Mode **auto${type}** : ${state.toUpperCase()}`, event.threadID, event.messageID);
  },

  onChat: async function ({ api, event }) {
    if (event.senderID === api.getCurrentUserID()) return;

    if (global.autoSettings?.read) {
      try {
        api.markAsRead(event.threadID);
      } catch (e) {}
    }

    if (global.autoSettings?.typing) {
      try {
        api.sendTypingIndicator(event.threadID, true);
      } catch (e) {}
    }
  }
};
