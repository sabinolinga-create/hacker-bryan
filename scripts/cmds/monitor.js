const axios = require("axios");

module.exports = {
  config: {
    name: "monitor",
    version: "1.0",
    author: "BotAdmin",
    countDown: 5,
    role: 0,
    shortDescription: "Vérifier l'état des moniteurs UptimeRobot",
    longDescription: "Affiche le statut en ligne et l'uptime de vos services surveillés",
    category: "utility",
    guide: "{pn}"
  },

  onStart: async function ({ message }) {
    const apiKey = process.env.UPTIMEROBOT_API_KEY;
    if (!apiKey) {
      return message.reply("❌ Clé API introuvable. Configurez UPTIMEROBOT_API_KEY dans Termux.");
    }

    try {
      const response = await axios.post(
        "https://uptimerobot.com",
        {
          api_key: apiKey,
          format: "json",
          custom_uptime_ratios: "7-30"
        },
        {
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-cache"
          }
        }
      );

      if (response.data.stat !== "ok") {
        return message.reply("❌ Erreur API UptimeRobot : vérifiez votre clé API.");
      }

      const monitors = response.data.monitors;
      if (!monitors || monitors.length === 0) {
        return message.reply("ℹ️ Aucun moniteur trouvé sur ce compte.");
      }

      const statusMap = {
        0: "⏸️ En pause",
        1: "⏳ Non vérifié",
        2: "🟢 En ligne",
        8: "🟡 Semble hors ligne",
        9: "🔴 Hors ligne"
      };

      let msg = "📊 **ÉTAT DES MONITEURS UPTIMEROBOT**\n\n";
      for (const m of monitors) {
        const etat = statusMap[m.status] || "❓ Inconnu";
        const ratios = m.custom_uptime_ratio ? m.custom_uptime_ratio.split("-") : ["N/A", "N/A"];
        msg += `• **${m.friendly_name}**\n`;
        msg += `  Statut : ${etat}\n`;
        msg += `  Uptime (7j / 30j) : ${ratios[0]}% / ${ratios[1]}%\n\n`;
      }

      return message.reply(msg.trim());
    } catch (error) {
      return message.reply(`❌ Erreur de connexion : ${error.message}`);
    }
  }
};
