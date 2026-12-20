module.exports = {
  config: {
    name: "antilink",
    version: "1.0",
    author: "Custom",
    countDown: 3,
    role: 1,
    shortDescription: "Activer/désactiver la suppression/expulsion sur envoi de lien",
    category: "modération",
    guide: "{pn} [on | off]"
  },
  onStart: async function ({ args, event, message, threadsData }) {
    const mode = args[0]?.toLowerCase();
    if (mode !== "on" && mode !== "off") {
      const current = await threadsData.get(event.threadID, "data.antilink");
      return message.reply(`🛡️ **Anti-Lien :** ${current ? "ACTIVÉ ✅" : "DÉSACTIVÉ ❌"}\n💡 Utilisation : \`.antilink on\` ou \`.antilink off\``);
    }
    const state = mode === "on";
    await threadsData.set(event.threadID, state, "data.antilink");
    return message.reply(`🛡️ **[ANTI-LIEN]** Protection des liens : ${state ? "ACTIVÉE ✅" : "DÉSACTIVÉE ❌"}`);
  },
  onChat: async function ({ api, event, message, threadsData, usersData }) {
    if (!event.body || !event.isGroup) return;
    const isEnabled = await threadsData.get(event.threadID, "data.antilink");
    if (!isEnabled) return;

    const hasLink = /(https?:\/\/[^\s]+|www\.[^\s]+|chat\.whatsapp\.com|t\.me\/)/i.test(event.body);
    if (!hasLink) return;

    const threadInfo = await api.getThreadInfo(event.threadID);
    const isAdmin = threadInfo.adminIDs.some(a => a.id == event.senderID);
    if (isAdmin || event.senderID == api.getCurrentUserID()) return;

    const name = await usersData.getName(event.senderID);
    try {
      await api.removeUserFromGroup(event.senderID, event.threadID);
      return message.reply(`🚫 **${name}** a été expulsé pour envoi de lien non autorisé.`);
    } catch (e) {
      return message.reply(`⚠️ **${name}**, les liens sont interdits ici ! *(Mettez le bot admin pour l'expulsion automatique.)*`);
    }
  }
};
