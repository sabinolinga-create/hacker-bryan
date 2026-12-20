const { execFile } = require("child_process");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "autodl",
    aliases: ["autodownload"],
    version: "2.0",
    author: "Custom",
    countDown: 3,
    role: 1,
    shortDescription: "Activer/désactiver le téléchargement automatique des liens vidéo",
    category: "media",
    guide: "{pn} [on | off]"
  },
  onStart: async function ({ args, event, message, threadsData }) {
    const mode = args[0]?.toLowerCase();
    if (mode !== "on" && mode !== "off") {
      const current = await threadsData.get(event.threadID, "data.autodl");
      return message.reply(
        `📥 **Auto-Downloader :** ${current ? "ACTIVÉ ✅" : "DÉSACTIVÉ ❌"}\n` +
        `💡 Utilisation : \`.autodl on\` ou \`.autodl off\``
      );
    }

    const state = mode === "on";
    await threadsData.set(event.threadID, state, "data.autodl");
    return message.reply(
      `📥 **[AUTO-DOWNLOADER]**\nTéléchargement automatique : ${state ? "ACTIVÉ ✅" : "DÉSACTIVÉ ❌"}`
    );
  },

  onChat: async function ({ api, event, message, threadsData }) {
    if (!event.body) return;

    const isEnabled = await threadsData.get(event.threadID, "data.autodl");
    if (!isEnabled) return;

    // Détecte les liens TikTok, Facebook, Instagram, YouTube, X/Twitter
    const urlRegex = /(https?:\/\/(?:www\.|vm\.|vt\.|m\.|fb\.|web\.)?(?:tiktok\.com|facebook\.com|fb\.watch|instagram\.com|youtu\.be|youtube\.com|x\.com|twitter\.com)[^\s]+)/i;
    const match = event.body.match(urlRegex);
    if (!match) return;

    const videoUrl = match[0];

    // Met l'emoji ⏳ sur le message du lien pour montrer que ça télécharge
    api.setMessageReaction("⏳", event.messageID, () => {}, true);

    const cacheDir = path.join(__dirname, "cache");
    await fs.ensureDir(cacheDir);
    const tempPath = path.join(cacheDir, `autodl_${Date.now()}.mp4`);

    execFile(
      "yt-dlp",
      [
        "-f", "best[ext=mp4][filesize<25M]/best[ext=mp4]/best",
        "--max-filesize", "25M",
        "--no-playlist",
        "-o", tempPath,
        videoUrl
      ],
      { timeout: 60000 },
      async (error) => {
        if (error || !(await fs.pathExists(tempPath))) {
          if (await fs.pathExists(tempPath)) await fs.remove(tempPath);
          // Met ❌ si échec
          return api.setMessageReaction("❌", event.messageID, () => {}, true);
        }

        try {
          await message.reply({
            body: "✅ Vidéo téléchargée :",
            attachment: fs.createReadStream(tempPath)
          });
          // Met l'emoji ✅ sur le lien une fois la vidéo sortie
          api.setMessageReaction("✅", event.messageID, () => {}, true);
        } catch (err) {
          api.setMessageReaction("❌", event.messageID, () => {}, true);
        } finally {
          await fs.remove(tempPath);
        }
      }
    );
  }
};
