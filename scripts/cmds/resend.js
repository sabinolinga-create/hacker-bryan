const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "resend",
    version: "1.0",
    author: "Custom",
    countDown: 5,
    role: 1,
    shortDescription: {
      en: "Activer/désactiver l'anti-suppression",
      fr: "Activer/désactiver l'anti-suppression"
    },
    longDescription: {
      en: "Renvoie automatiquement les messages et photos supprimés dans le groupe",
      fr: "Renvoie automatiquement les messages et photos supprimés dans le groupe"
    },
    category: "box chat",
    guide: {
      en: "{pn} [on | off]",
      fr: "{pn} [on | off]"
    }
  },

  onLoad: function () {
    if (!global.resendLog) global.resendLog = new Map();
  },

  onStart: async function ({ api, event, args, threadsData }) {
    const { threadID, messageID } = event;
    const status = args[0]?.toLowerCase();

    if (status === "on") {
      await threadsData.set(threadID, true, "settings.resend");
      return api.sendMessage("✅ Anti-suppression (resend) activé pour ce groupe.", threadID, messageID);
    } else if (status === "off") {
      await threadsData.set(threadID, false, "settings.resend");
      return api.sendMessage("❌ Anti-suppression (resend) désactivé pour ce groupe.", threadID, messageID);
    } else {
      return api.sendMessage("Utilisation : .resend on ou .resend off", threadID, messageID);
    }
  },

  onChat: async function ({ api, event, threadsData, usersData }) {
    const { threadID, messageID, senderID, body, attachments, type } = event;
    if (senderID === api.getCurrentUserID()) return;

    const isEnabled = await threadsData.get(threadID, "settings.resend");
    if (!isEnabled) return;

    if (type !== "message_unsend") {
      global.resendLog.set(messageID, {
        body: body || "",
        attachments: attachments || [],
        senderID
      });
    }
  },

  onEvent: async function ({ api, event, threadsData, usersData }) {
    if (event.type !== "message_unsend") return;
    const { threadID, messageID, senderID } = event;
    if (senderID === api.getCurrentUserID()) return;

    const isEnabled = await threadsData.get(threadID, "settings.resend");
    if (!isEnabled) return;

    const savedMsg = global.resendLog.get(messageID);
    if (!savedMsg) return;

    const userName = await usersData.getName(senderID);
    let msgText = `👀 **${userName}** a supprimé un message :\n`;
    if (savedMsg.body) msgText += `\n💬 Contenu : ${savedMsg.body}`;

    const filesToSend = [];
    const cacheDir = path.join(__dirname, "cache");
    await fs.ensureDir(cacheDir);

    if (savedMsg.attachments.length > 0) {
      for (let i = 0; i < savedMsg.attachments.length; i++) {
        const att = savedMsg.attachments[i];
        if (!att.url) continue;
        const ext = att.type === "photo" ? "jpg" : att.type === "video" ? "mp4" : "bin";
        const filePath = path.join(cacheDir, `resend_${Date.now()}_${i}.${ext}`);
        try {
          const response = await axios.get(att.url, { responseType: "arraybuffer" });
          await fs.writeFile(filePath, Buffer.from(response.data));
          filesToSend.push(fs.createReadStream(filePath));
        } catch (e) {}
      }
    }

    await api.sendMessage({
      body: msgText,
      attachment: filesToSend
    }, threadID);

    global.resendLog.delete(messageID);
  }
};
