const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "dl",
    aliases: ["video", "download", "fbdl", "tt"],
    version: "1.0",
    author: "Custom",
    countDown: 5,
    role: 0,
    shortDescription: "Télécharger une vidéo via un lien (TikTok, FB, IG, YT)",
    category: "media",
    guide: "{pn} [lien] ou répondre à un message contenant un lien"
  },
  onStart: async function ({ args, event, message }) {
    const rawText = args.join(" ") || event.messageReply?.body || "";
    const urlMatch = rawText.match(/(https?:\/\/[^\s]+)/);

    if (!urlMatch) {
      return message.reply("⚠️ Envoyez un lien valide après `.dl` ou répondez à un message contenant un lien vidéo.");
    }

    const videoUrl = urlMatch[0];
    await message.reply("⏳ Téléchargement de la vidéo en cours...");

    try {
      const apiRes = await axios.post(
        "https://cobalt.tools",
        { url: videoUrl, videoQuality: "720" },
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json"
          },
          timeout: 25000
        }
      );

      const downloadLink = apiRes.data?.url;
      if (!downloadLink) {
        return message.reply("❌ Impossible d'extraire cette vidéo (lien privé ou non supporté).");
      }

      const tempPath = path.join(__dirname, "cache", `video_${Date.now()}.mp4`);
      await fs.ensureDir(path.dirname(tempPath));

      const writer = fs.createWriteStream(tempPath);
      const videoStream = await axios.get(downloadLink, { responseType: "stream", timeout: 40000 });
      videoStream.data.pipe(writer);

      await new Promise((resolve, reject) => {
        writer.on("finish", resolve);
        writer.on("error", reject);
      });

      const stats = await fs.stat(tempPath);
      if (stats.size > 25 * 1024 * 1024) {
        await fs.remove(tempPath);
        return message.reply("⚠️ La vidéo dépasse la limite de 25 Mo autorisée par Messenger.");
      }

      await message.reply({
        body: "✅ Vidéo téléchargée :",
        attachment: fs.createReadStream(tempPath)
      });

      await fs.remove(tempPath);
    } catch (err) {
      return message.reply("❌ Échec du téléchargement. Vérifiez que la vidéo est publique.");
    }
  }
};
