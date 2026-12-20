module.exports = {
  config: {
    name: "tagall",
    aliases: ["all", "everyone"],
    version: "1.1",
    author: "Custom",
    countDown: 5,
    role: 1,
    shortDescription: {
      en: "Mentionner tous les membres avec une liste",
      fr: "Mentionner tous les membres avec une liste"
    },
    longDescription: {
      en: "Affiche une liste numérotée de tous les membres du groupe avec leurs vrais noms",
      fr: "Affiche une liste numérotée de tous les membres du groupe avec leurs vrais noms"
    },
    category: "box chat",
    guide: {
      en: "{pn} [message]",
      fr: "{pn} [message]"
    }
  },

  onStart: async function ({ api, event, args, usersData }) {
    const { threadID, messageID, participantIDs } = event;
    const botID = api.getCurrentUserID();
    const members = participantIDs.filter(id => id !== botID);

    if (members.length === 0) {
      return api.sendMessage("Aucun membre à mentionner.", threadID, messageID);
    }

    let userInfo = {};
    try {
      const threadInfo = await api.getThreadInfo(threadID);
      if (threadInfo && threadInfo.userInfo) {
        for (const u of threadInfo.userInfo) {
          userInfo[u.id] = u.name;
        }
      }
    } catch (e) {}

    const missingIDs = members.filter(id => !userInfo[id]);
    if (missingIDs.length > 0) {
      try {
        const fetched = await api.getUserInfo(missingIDs);
        for (const id in fetched) {
          if (fetched[id]?.name) {
            userInfo[id] = fetched[id].name;
          }
        }
      } catch (e) {}
    }

    const customMsg = args.join(" ") || "📢 Appel général !";
    let body = `${customMsg}\n\n📋 Liste des membres (${members.length}) :\n`;
    const mentions = [];

    for (let i = 0; i < members.length; i++) {
      const uid = members[i];
      let name = userInfo[uid];
      if (!name) {
        name = await usersData.getName(uid);
      }
      if (!name || name === "Utilisateur Facebook") {
        name = `Membre_${i + 1}`;
      }

      const tag = `@${name}`;
      const startIndex = body.length + `${i + 1}. `.length;

      body += `${i + 1}. ${tag}\n`;
      mentions.push({
        tag: tag,
        id: uid,
        fromIndex: startIndex
      });
    }

    return api.sendMessage({ body, mentions }, threadID, messageID);
  }
};
