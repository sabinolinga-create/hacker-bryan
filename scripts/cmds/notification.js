const { getStreamsFromAttachment } = global.utils;

module.exports = {
  config: {
    name: "notification",
    aliases: ["notify", "noti"],
    version: "2.0",
    author: "Hacker Bryan",
    countDown: 5,
    role: 2,
    shortDescription: {
      en: "Envoyer une annonce hacker à tous les groupes",
      fr: "Envoyer une annonce hacker à tous les groupes"
    },
    longDescription: {
      en: "Diffuse un message stylisé aux groupes du bot",
      fr: "Diffuse un message stylisé aux groupes du bot"
    },
    category: "owner",
    guide: {
      en: "{pn} <message>",
      fr: "{pn} <message>"
    }
  },

  onStart: async function ({ api, event, args, threadsData }) {
    const { threadID, messageID, messageReply } = event;
    const text = args.join(" ");

    if (!text && (!messageReply || !messageReply.attachments?.length)) {
      return api.sendMessage("⚠️ [SYS_ERR] : Entre un message après `.noti`.", threadID, messageID);
    }

    const allThreads = await threadsData.getAll();
    const groupThreads = allThreads.filter(t => t.isGroup && t.threadID !== threadID);

    if (groupThreads.length === 0) {
      return api.sendMessage("📭 Aucun autre groupe enregistré.", threadID, messageID);
    }

    const attachments = [];
    if (messageReply?.attachments?.length > 0) {
      try {
        const streams = await getStreamsFromAttachment(messageReply.attachments);
        attachments.push(...streams);
      } catch (e) {}
    }

    const hackerMsg = [
      `┏━━━✦❘༻ 💀 ༺❘✦━━━┓`,
      `    ⚡ 𝗕𝗥𝗢𝗔𝗗𝗖𝗔𝗦𝗧 ⚡`,
      `┣━━━━━━━━━━━━━━━┫`,
      ``,
      `${text || ""}`,
      ``,
      `┗━━━✦❘༻ 🖤 ༺❘✦━━━┛`
    ].join("\n");

    let success = 0;
    let failed = 0;

    for (const group of groupThreads) {
      try {
        await api.sendMessage({
          body: hackerMsg,
          attachment: attachments.length > 0 ? attachments : undefined
        }, group.threadID);
        success++;
      } catch (err) {
        failed++;
      }
    }

    const report = `📡 [TERMINÉ] : Envoyé à ${success}/${groupThreads.length} groupes${failed > 0 ? ` (⚠️ ${failed} échec)` : ""}.`;
    return api.sendMessage(report, threadID, messageID);
  }
};
