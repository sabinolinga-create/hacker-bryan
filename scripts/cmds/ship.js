module.exports = {
  config: {
    name: "ship",
    aliases: ["love", "match", "couple"],
    version: "2.0",
    author: "Hacker Bryan",
    countDown: 5,
    role: 0,
    shortDescription: {
      en: "Calculer le taux d'amour entre deux personnes",
      fr: "Calculer le taux d'amour entre deux personnes"
    },
    longDescription: {
      en: "Calcule la compatibilité amoureuse via mention, réponse ou texte",
      fr: "Calcule la compatibilité amoureuse via mention, réponse ou texte"
    },
    category: "fun",
    guide: {
      en: "{pn} [@nom | répondre à un message | nom1 & nom2]",
      fr: "{pn} [@nom | répondre à un message | nom1 & nom2]"
    }
  },

  onStart: async function ({ api, event, args, usersData }) {
    const { threadID, messageID, senderID, mentions, messageReply } = event;
    const mentionIDs = Object.keys(mentions || {});

    let name1 = (await usersData.getName(senderID)) || "Toi";
    let name2 = "";

    if (mentionIDs.length >= 2) {
      name1 = mentions[mentionIDs[0]].replace(/^@/, "");
      name2 = mentions[mentionIDs[1]].replace(/^@/, "");
    } else if (mentionIDs.length === 1) {
      name2 = mentions[mentionIDs[0]].replace(/^@/, "");
    } else if (messageReply && messageReply.senderID) {
      name2 = (await usersData.getName(messageReply.senderID)) || "Cette personne";
    } else if (args.length > 0) {
      const fullText = args.join(" ").replace(/@/g, "").trim();
      if (fullText.includes("&") || fullText.toLowerCase().includes(" et ")) {
        const parts = fullText.split(/&|\bet\b/i).map(s => s.trim()).filter(Boolean);
        name1 = parts[0] || name1;
        name2 = parts[1] || "";
      } else {
        name2 = fullText;
      }
    }

    if (!name2) {
      return api.sendMessage(
        "💘 Mentionne quelqu'un, réponds à son message ou écris son nom !\nExemple : `.ship @Baddie Cloé`",
        threadID,
        messageID
      );
    }

    const percent = Math.floor(Math.random() * 101);
    const filled = Math.round(percent / 10);
    const bar = "❤️".repeat(filled) + "🖤".repeat(10 - filled);

    const half1 = name1.slice(0, Math.ceil(name1.length / 2));
    const half2 = name2.slice(Math.floor(name2.length / 2));
    const shipName = half1 + half2;

    let comment = "";
    if (percent >= 85) comment = "💍 Âmes sœurs ! Le mariage est pour bientôt.";
    else if (percent >= 65) comment = "🔥 Très forte alchimie entre vous deux !";
    else if (percent >= 40) comment = "💫 Il y a du potentiel, tente ta chance.";
    else if (percent >= 20) comment = "😅 C'est compliqué, restez amis pour l'instant.";
    else comment = "💀 Fuis tant qu'il est encore temps...";

    const result = [
      `┏━━✦❘༻ 💘 ༺❘✦━━┓`,
      `    💞 𝗟𝗢𝗩𝗘 𝗠𝗔𝗧𝗖𝗛 💞`,
      `┣━━━━━━━━━━━━━┫`,
      `👤 ${name1}`,
      `❤️ ${name2}`,
      ``,
      `🧬 Nom de couple : **${shipName}**`,
      `📊 Compatibilité : **${percent}%**`,
      `${bar}`,
      ``,
      `💬 ${comment}`,
      `┗━━✦❘༻ 🖤 ༺❘✦━━┛`
    ].join("\n");

    return api.sendMessage(result, threadID, messageID);
  }
};
