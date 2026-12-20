module.exports = {
  config: {
    name: "ship",
    aliases: ["love", "couple"],
    version: "1.0",
    author: "Custom",
    countDown: 5,
    role: 0,
    shortDescription: "Tester la compatibilité entre deux membres",
    category: "fun",
    guide: "{pn} @membre1 @membre2"
  },
  onStart: async function ({ event, message, usersData }) {
    const mentions = Object.keys(event.mentions);
    let id1 = event.senderID;
    let id2 = mentions[0];

    if (mentions.length >= 2) {
      id1 = mentions[0];
      id2 = mentions[1];
    }
    if (!id2) return message.reply("💘 Mentionnez au moins une personne ! Exemple : .ship @nom");

    const name1 = await usersData.getName(id1);
    const name2 = await usersData.getName(id2);
    const score = Math.floor(Math.random() * 101);
    const bar = "❤️".repeat(Math.floor(score / 20)) + "🖤".repeat(5 - Math.floor(score / 20));

    return message.reply(`💘 **Test de compatibilité**\n${name1} + ${name2}\n\nScore : **${score}%**\n${bar}`);
  }
};
