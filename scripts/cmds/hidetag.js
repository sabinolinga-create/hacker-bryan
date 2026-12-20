module.exports = {
  config: {
    name: "hidetag",
    aliases: ["htag", "ghosttag"],
    version: "1.0",
    author: "Custom",
    countDown: 5,
    role: 1,
    shortDescription: {
      en: "Mentionner tout le monde discrètement",
      fr: "Mentionner tout le monde discrètement"
    },
    longDescription: {
      en: "Envoie un message qui notifie tous les membres sans afficher leurs noms",
      fr: "Envoie un message qui notifie tous les membres sans afficher leurs noms"
    },
    category: "box chat",
    guide: {
      en: "{pn} <message>",
      fr: "{pn} <message>"
    }
  },

  onStart: async function ({ api, event, args }) {
    const { threadID, messageID, participantIDs } = event;
    const botID = api.getCurrentUserID();
    const members = participantIDs.filter(id => id !== botID);

    const text = args.join(" ");
    if (!text) {
      return api.sendMessage("⚠️ Écris un message après la commande (ex: `.hidetag Réunion maintenant`).", threadID, messageID);
    }

    const invisibleChar = "\u200B";
    const body = text + invisibleChar.repeat(members.length);
    const mentions = members.map((uid, i) => ({
      tag: invisibleChar,
      id: uid,
      fromIndex: text.length + i
    }));

    return api.sendMessage({ body, mentions }, threadID, messageID);
  }
};
