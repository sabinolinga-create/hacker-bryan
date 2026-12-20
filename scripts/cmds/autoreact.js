const emojiData = require("unicode-emoji-json");
const allEmojis = Object.keys(emojiData);

module.exports = {
  config: {
    name: "autoreact",
    aliases: ["areact", "reactauto"],
    version: "2.0",
    author: "Custom",
    countDown: 3,
    role: 1,
    shortDescription: {
      en: "Activer/désactiver les réactions automatiques (tous les emojis)",
      fr: "Activer/désactiver les réactions automatiques (tous les emojis)"
    },
    longDescription: {
      en: "Réagit automatiquement à chaque message avec un emoji aléatoire parmi tous les emojis Unicode",
      fr: "Réagit automatiquement à chaque message avec un emoji aléatoire parmi tous les emojis Unicode"
    },
    category: "box chat",
    guide: {
      en: "{pn} [on | off]",
      fr: "{pn} [on | off]"
    }
  },

  onStart: async function ({ api, event, args, threadsData }) {
    const { threadID, messageID } = event;
    const sub = args[0]?.toLowerCase();

    if (sub === "on") {
      await threadsData.set(threadID, true, "settings.autoreact");
      return api.sendMessage(
        `🌐 **AutoReact activé** pour ce groupe (${allEmojis.length} emojis chargés !).`,
        threadID,
        messageID
      );
    }

    if (sub === "off") {
      await threadsData.set(threadID, false, "settings.autoreact");
      return api.sendMessage("🔌 **AutoReact désactivé** pour ce groupe.", threadID, messageID);
    }

    return api.sendMessage("Utilisation : `.autoreact on` ou `.autoreact off`", threadID, messageID);
  },

  onChat: async function ({ api, event, threadsData }) {
    const { threadID, messageID, senderID } = event;
    if (!messageID || senderID === api.getCurrentUserID()) return;

    const isEnabled = await threadsData.get(threadID, "settings.autoreact");
    if (!isEnabled) return;

    const randomEmoji = allEmojis[Math.floor(Math.random() * allEmojis.length)];

    try {
      if (typeof api.setMessageReactionMqtt === "function") {
        await api.setMessageReactionMqtt(randomEmoji, messageID, threadID);
      } else {
        await api.setMessageReaction(randomEmoji, messageID, true);
      }
    } catch (err) {
      try {
        api.setMessageReaction("🖤", messageID, () => {}, true);
      } catch (e) {}
    }
  }
};
