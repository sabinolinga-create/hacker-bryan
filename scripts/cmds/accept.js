module.exports = {
  config: {
    name: "accept",
    aliases: ["acp"],
    version: "1.3",
    author: "Custom",
    countDown: 5,
    role: 2,
    shortDescription: {
      en: "Accepter les invitations d'amis du bot",
      fr: "Accepter les invitations d'amis du bot"
    },
    longDescription: {
      en: "Liste et accepte les demandes d'amis reçues sur le compte du bot",
      fr: "Liste et accepte les demandes d'amis reçues sur le compte du bot"
    },
    category: "owner",
    guide: {
      en: "{pn} [numéro | all]",
      fr: "{pn} [numéro | all]"
    }
  },

  onStart: async function ({ api, event, args }) {
    const botID = api.getCurrentUserID();
    const form = {
      av: botID,
      fb_api_req_friendly_name: "FriendingCometFriendRequestsRootQueryRelayPreloader",
      fb_api_caller_class: "RelayModern",
      doc_id: "4499164963466303",
      variables: JSON.stringify({ input: { scale: 3 } })
    };

    try {
      const res = await api.httpPost("https://facebook.com", form);
      const cleanRes = typeof res === "string"
        ? res.replace(/^for\s*\(\s*;\s*;\s*\)\s*;/, "")
        : JSON.stringify(res);
      const data = JSON.parse(cleanRes);
      const listRequest = data?.data?.viewer?.friending_possibilities?.edges || [];

      if (listRequest.length === 0) {
        return api.sendMessage("📭 Aucune demande d'ami en attente sur le compte du bot.", event.threadID, event.messageID);
      }

      if (args[0] === "all") {
        let count = 0;
        for (const req of listRequest) {
          await api.handleFriendRequest(req.node.id, true);
          count++;
        }
        return api.sendMessage(`✅ ${count} invitation(s) acceptée(s) sur le compte du bot.`, event.threadID, event.messageID);
      }

      if (args[0] && !isNaN(args[0])) {
        const index = parseInt(args[0]) - 1;
        if (!listRequest[index]) {
          return api.sendMessage("⚠️ Numéro invalide.", event.threadID, event.messageID);
        }
        const target = listRequest[index].node;
        await api.handleFriendRequest(target.id, true);
        return api.sendMessage(`✅ Invitation de ${target.name} acceptée sur le compte du bot.`, event.threadID, event.messageID);
      }

      let msg = "📋 Demandes d'amis reçues par le bot :\n\n";
      listRequest.forEach((req, i) => {
        msg += `${i + 1}. ${req.node.name} (ID: ${req.node.id})\n`;
      });
      msg += `\n👉 Tape "${global.GoatBot.config.prefix}accept <numéro>" ou "${global.GoatBot.config.prefix}accept all" pour tout confirmer.`;

      return api.sendMessage(msg, event.threadID, event.messageID);
    } catch (err) {
      return api.sendMessage(`❌ Erreur : ${err.message}`, event.threadID, event.messageID);
    }
  }
};
