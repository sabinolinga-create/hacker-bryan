const { execFile } = require("child_process");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "play",
    aliases: ["music", "song", "mp3", "sing"],
    version: "1.0",
    author: "Custom",
    countDown: 5,
    role: 0,
    shortDescription: "Télécharger une musique en MP3",
    category: "media",
    guide: "{pn} [titre de la musique ou lien]"
  },
  onStart: async function ({ api, args, event, message }) {
    const query = args.join(" ");
    if (!query) {
      return message.reply("🎵 Écrivez le titre d'une chanson ou collez un lien.\n💡 Exemple : `.play Dadju Reine`");
    }

    api.setMessageReaction("⏳", event.messageID, () => {}, true);

    const cacheDir = path.join(__dirname, "cache");
    await fs.ensureDir(cacheDir);
    const id = Date.now();
    const outTemplate = path.join(cacheDir, `audio_${id}.%(ext)s`);
    const finalMp3 = path.join(cacheDir, `audio_${id}.mp3`);

    const searchTarget = query.startsWith("http") ? query : `ytsearch1:${query}`;

    execFile(
      "yt-dlp",
      [
        "-x",
        "--audio-format", "mp3",
        "--audio-quality", "128K",
        "--max-filesize", "25M",
        "--no-playlist",
        "--print", "after_move:title",
        "-o", outTemplate,
        searchTarget
      ],
      { timeout: 60000 },
      async (error, stdout) => {
        if (error || !(await fs.pathExists(finalMp3))) {
          if (await fs.pathExists(finalMp3)) await fs.remove(finalMp3);
          api.setMessageReaction("❌", event.messageID, () => {}, true);
          return message.reply("❌ Impossible de trouver ou télécharger cette musique.");
        }

        const title = stdout.trim().split("\n").pop() || query;

        try {
          await message.reply({
            body: `🎶 **${title}**`,
            attachment: fs.createReadStream(finalMp3)
          });
          api.setMessageReaction("✅", event.messageID, () => {}, true);
        } finally {
          await fs.remove(finalMp3);
        }
      }
    );
  }
};
