const os = require("os");

module.exports = {
  config: {
    name: "ping",
    version: "1.0",
    author: "HackerStyle",
    countDown: 5,
    role: 0,
    shortDescription: "Statut systeme",
    category: "systeme"
  },
  onStart: async function ({ message }) {
    const start = Date.now();
    await message.reply("⚡ [INIT] Scan des serveurs en cours...");
    const ping = Date.now() - start;
    const ramUsed = ((os.totalmem() - os.freemem()) / 1024 / 1024).toFixed(0);
    const totalRam = (os.totalmem() / 1024 / 1024).toFixed(0);

    message.reply(`╔════════════════════╗
  💻 SYSTEM STATUS : ONLINE
╚════════════════════╝
📡 Ping : ${ping} ms
🧠 RAM : ${ramUsed} MB / ${totalRam} MB
⚙️ Plateforme : Termux Android`);
  }
};
